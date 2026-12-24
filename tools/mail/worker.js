// Bevestigingsmail vanuit de postbus van de vereniging (Cloudflare Worker, gratis pakket). De app stuurt het inlogbewijs van een
// nieuw account; deze Worker laat Firebase de bevestigingslink maken en verstuurt die via Microsoft Graph.
// Instellen: zie README.md in deze map. Lukt het hier niet, dan verstuurt de app de gewone mail van Firebase (suggestie.js).
const APP = 'https://bruggink64.github.io', APPURL = APP + '/VolleybalWoudenbergAPP/';
const PROJECT = 'vv-woudenberg-trainersapp';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY'; // openbare websleutel, staat ook in de app
const PER_DAG = 300; // hoogstens zoveel mails per dag, voor iedereen samen

const fout = (status, wat) => Object.assign(new Error(wat), { status });
const b64 = x => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

async function post(naam, url, body, headers) {
  const r = await fetch(url, { method: 'POST', headers, body });
  const j = await r.json().catch(() => ({}));
  // alleen de foutcode in het logboek, geen adressen of sleutels
  if (!r.ok) throw Object.assign(fout(502, naam + ' antwoordt ' + r.status), { bij: (j.error && (j.error.status || j.error.code || j.error)) || '' });
  return j;
}
const JS = { 'Content-Type': 'application/json' }, FORM = { 'Content-Type': 'application/x-www-form-urlencoded' };

// toegangssleutels zijn een uur geldig: bewaren zolang deze Worker in het geheugen staat
const bewaard = {};
async function sleutel(naam, haal) {
  if (bewaard[naam] && bewaard[naam].tot > Date.now()) return bewaard[naam].t;
  const j = await haal();
  bewaard[naam] = { t: j.access_token, tot: Date.now() + ((j.expires_in || 3600) - 300) * 1000 };
  return j.access_token;
}
const google = env => sleutel('google', async () => {
  const sa = JSON.parse(env.FIREBASE_SA), nu = Math.floor(Date.now() / 1000);
  const deel = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: sa.client_email, aud: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/identitytoolkit', iat: nu, exp: nu + 3600 }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const jwt = deel + '.' + b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(deel)));
  return post('Google-inlog', 'https://oauth2.googleapis.com/token', new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }).toString(), FORM);
});
const microsoft = env => sleutel('microsoft', () => post('Microsoft-inlog', 'https://login.microsoftonline.com/' + env.MS_TENANT + '/oauth2/v2.0/token',
  new URLSearchParams({ client_id: env.MS_CLIENT, client_secret: env.MS_SECRET, scope: 'https://graph.microsoft.com/.default', grant_type: 'client_credentials' }).toString(), FORM));

export function mailtekst(link) {
  const l = esc(link);
  return '<div style="font-family:Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;max-width:520px">'
    + '<p>Hallo,</p><p>Je hebt een account gemaakt in de app van Volleybal Woudenberg. Bevestig dat dit jouw e-mailadres is, dan kun je je aanmelden bij je team.</p>'
    + '<p><a href="' + l + '" style="display:inline-block;background:#facc15;color:#111;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:8px">E-mailadres bevestigen</a></p>'
    + '<p>Werkt de knop niet? Kopieer dan deze link naar je browser:<br><a href="' + l + '" style="word-break:break-all">' + l + '</a></p>'
    + '<p>Heb je geen account gemaakt? Dan hoef je niets te doen.</p><p>Groeten,<br>Volleybal Woudenberg</p></div>';
}

// KV ziet een nieuwe waarde soms pas na een minuut; daarom ook in het geheugen van deze Worker onthouden
const net = new Map();

async function bevestig(req, env) {
  const { idToken } = await req.json().catch(() => ({}));
  if (typeof idToken !== 'string' || idToken.length > 4096) throw fout(400, 'geen inlogbewijs');
  // Google controleert het inlogbewijs; het adres komt van Google en nooit van de afzender van dit verzoek
  let u;
  try { u = ((await post('Controle', 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + KEY, JSON.stringify({ idToken }), JS)).users || [])[0]; }
  catch (e) { throw fout(401, 'inlogbewijs ongeldig'); }
  if (!u || !u.email || u.disabled) throw fout(401, 'inlogbewijs ongeldig');
  if (u.emailVerified) return { ok: true, al: true };
  // rem: per account hoogstens één mail per minuut en 5 per dag, en een maximum voor iedereen samen
  const dag = new Date().toISOString().slice(0, 10), kM = 'm:' + u.localId, kD = 'd:' + dag + ':' + u.localId, kA = 'a:' + dag;
  const [m, d, a] = await Promise.all([kM, kD, kA].map(k => env.REM.get(k)));
  if (net.size > 1000) net.clear();
  if (m || net.get(u.localId) > Date.now() || +d >= 5 || +a >= PER_DAG) throw fout(429, 'te vaak');
  net.set(u.localId, Date.now() + 60000);
  await Promise.all([env.REM.put(kM, '1', { expirationTtl: 60 }), env.REM.put(kD, String(+d + 1), { expirationTtl: 172800 }), env.REM.put(kA, String(+a + 1), { expirationTtl: 172800 })]);
  try {
    const [g, ms] = await Promise.all([google(env), microsoft(env)]);
    const { oobLink } = await post('Firebase', 'https://identitytoolkit.googleapis.com/v1/projects/' + PROJECT + '/accounts:sendOobCode',
      JSON.stringify({ requestType: 'VERIFY_EMAIL', email: u.email, returnOobLink: true, continueUrl: APPURL }), { ...JS, Authorization: 'Bearer ' + g });
    if (!oobLink) throw fout(502, 'Firebase gaf geen link');
    const link = new URL(oobLink); link.searchParams.set('lang', 'nl');
    await post('Microsoft', 'https://graph.microsoft.com/v1.0/users/' + encodeURIComponent(env.MAILVAN) + '/sendMail', JSON.stringify({ saveToSentItems: false,
      message: { subject: 'Bevestig je e-mailadres voor de app van Volleybal Woudenberg', body: { contentType: 'HTML', content: mailtekst(link.href) }, toRecipients: [{ emailAddress: { address: u.email } }] } }),
      { ...JS, Authorization: 'Bearer ' + ms });
  } catch (e) {
    net.delete(u.localId); await env.REM.delete(kM); // niet verstuurd: meteen opnieuw proberen mag
    throw e;
  }
  return { ok: true, van: env.MAILVAN };
}

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const uit = (status, j) => new Response(JSON.stringify(j), { status, headers: { ...cors, ...JS } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST' || new URL(req.url).pathname !== '/bevestig') return new Response('Dit is de mailhulp van de VolleybalApp.');
    if (req.headers.get('Origin') !== APP) return uit(403, { fout: 'niet uit de app' });
    try { return uit(200, await bevestig(req, env)); }
    catch (e) {
      if (!e.status || e.status >= 500) console.error(e.message, e.bij || '');
      return uit(e.status || 500, { fout: e.status === 429 ? 'te vaak' : 'versturen lukt niet' });
    }
  },
};
