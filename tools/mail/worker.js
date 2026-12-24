// Mail van de app vanuit de postbus van de vereniging (Cloudflare Worker, gratis pakket), via Microsoft Graph.
//   /bevestig    e-mailadres bevestigen (nieuw account)          -> naar het adres van het account zelf
//   /wachtwoord  nieuw wachtwoord kiezen                         -> alleen naar een adres dat een account heeft
//   /uitnodig    speler-, ouder- of trainerlink mailen           -> alleen door een trainer van dat team, met een bestaande link
//   /vervalt     een training gaat niet door (of toch wel)       -> ouders met akkoord van dat team, alleen door een trainer van dat team
// Tegen misbruik: de teksten staan hier vast. Een verzoek kan nooit eigen tekst, een eigen link of een eigen afzender meegeven, en op elke
// soort zit een maximum per dag. Of iemand trainer van een team is, bepaalt Firestore met het inlogbewijs van de vrager (firestore.rules).
// Instellen: zie README.md in deze map. Lukt bevestigen of wachtwoord hier niet, dan verstuurt de app de gewone mail van Firebase (suggestie.js).
const APP = 'https://bruggink64.github.io', APPURL = APP + '/VolleybalWoudenbergAPP/';
const PROJECT = 'vv-woudenberg-trainersapp';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY'; // openbare websleutel, staat ook in de app
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const IT = 'https://identitytoolkit.googleapis.com/v1/';
// hoogstens zoveel per dag, voor iedereen samen: bevestigen, wachtwoord, uitnodigen, mails aan ouders
const PER_DAG = 300, WW_DAG = 100, UIT_DAG = 100, OUDER_DAG = 400;
const OUDERS = 40; // per training; het gratis pakket staat 50 verzoeken naar buiten toe per aanroep

const fout = (status, wat) => Object.assign(new Error(wat), { status });
const b64 = x => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

async function post(naam, url, body, headers) {
  const r = await fetch(url, { method: 'POST', headers, body });
  const j = await r.json().catch(() => ({}));
  // alleen de foutcode in het logboek, geen adressen of sleutels
  if (!r.ok) throw Object.assign(fout(502, naam + ' antwoordt ' + r.status), { bij: (j.error && (j.error.status || j.error.code || j.error)) || '', info: String((j.error && j.error.message) || '') });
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

// alle mails zien er zo uit: alinea's (gewone tekst), eventueel een knop met link, en een afsluiter
export function mailtekst(regels, knop, link, eind) {
  const l = link && esc(link), p = t => '<p>' + esc(t) + '</p>';
  return '<div style="font-family:Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;max-width:520px"><p>Hallo,</p>' + regels.map(p).join('')
    + (l ? '<p><a href="' + l + '" style="display:inline-block;background:#facc15;color:#111;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:8px">' + esc(knop) + '</a></p>'
      + '<p>Werkt de knop niet? Kopieer dan deze link naar je browser:<br><a href="' + l + '" style="word-break:break-all">' + l + '</a></p>' : '')
    + p(eind) + '<p>Groeten,<br>Volleybal Woudenberg</p></div>';
}
const stuur = async (env, aan, onderwerp, html) => post('Microsoft', 'https://graph.microsoft.com/v1.0/users/' + encodeURIComponent(env.MAILVAN) + '/sendMail',
  JSON.stringify({ saveToSentItems: false, message: { subject: onderwerp, body: { contentType: 'HTML', content: html }, toRecipients: [{ emailAddress: { address: aan } }] } }),
  { ...JS, Authorization: 'Bearer ' + await microsoft(env) });

// ---------- rem ----------
// regels = [[sleutel, maximum, seconden bewaren, aantal erbij (1)]]. KV ziet een nieuwe waarde soms pas na een minuut; daarom ook in het
// geheugen van deze Worker onthouden (net). Is een maximum bereikt, dan telt er niets en komt er 429 met vol = welke regel.
const net = new Map(), TWEEDAGEN = 172800;
async function tel(env, regels) {
  const kv = await Promise.all(regels.map(r => env.REM.get(r[0]))), nu = Date.now();
  if (net.size > 2000) net.clear();
  const n = regels.map((r, i) => { const g = net.get(r[0]); return Math.max(+kv[i] || 0, g && g.tot > nu ? g.n : 0) + (r[3] || 1); });
  const vol = regels.findIndex((r, i) => n[i] > r[1]);
  if (vol >= 0) throw Object.assign(fout(429, 'te vaak'), { vol });
  regels.forEach((r, i) => net.set(r[0], { n: n[i], tot: nu + r[2] * 1000 }));
  await Promise.all(regels.map((r, i) => env.REM.put(r[0], String(n[i]), { expirationTtl: r[2] })));
}
const telTerug = (env, k) => { net.delete(k); return env.REM.delete(k); };
const dag = () => new Date().toISOString().slice(0, 10);
// e-mailadressen en internetadressen staan alleen onherkenbaar (als hash) en hooguit twee dagen in de teller
const hash = async t => b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))).slice(0, 22);

// ---------- wie vraagt dit, en mag dat ----------
// Google controleert het inlogbewijs; naam en adres komen van Google en nooit uit het verzoek zelf
async function wie(idToken) {
  if (typeof idToken !== 'string' || idToken.length > 4096) throw fout(400, 'geen inlogbewijs');
  let u;
  try { u = ((await post('Controle', IT + 'accounts:lookup?key=' + KEY, JSON.stringify({ idToken }), JS)).users || [])[0]; }
  catch (e) { throw fout(401, 'inlogbewijs ongeldig'); }
  if (!u || !u.email || u.disabled) throw fout(401, 'inlogbewijs ongeldig');
  return u;
}
// lezen als de vrager zelf, dus met de rechten uit firestore.rules; null = bestaat niet
async function lees(idToken, pad) {
  const r = await fetch(FS + '/' + pad, { headers: { Authorization: 'Bearer ' + idToken } });
  if (r.status === 404) return null;
  if (r.status === 401 || r.status === 403) throw fout(403, 'mag niet');
  if (!r.ok) throw fout(502, 'Firestore antwoordt ' + r.status);
  return (await r.json()).fields || {};
}
// teamdata/<team> is alleen leesbaar voor de trainers van dat team en de beheerder: lukt lezen (of bestaat het nog niet), dan mag het
const alsTrainer = (idToken, team) => lees(idToken, 'teamdata/' + team + '?mask.fieldPaths=naam');
const tekst = f => (f && (f.stringValue ?? f.timestampValue)) || '';
const lijstUit = f => { try { const a = JSON.parse(tekst(f) || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x === 'object') : []; } catch (e) { return []; } };
// zelfde als teamId in spelers.js. Een teamnaam die niet bij het team-id past komt niet in een mail: zo kan er geen eigen tekst in staan
const teamId = n => String(n || '').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g, '').replace(/[^a-z0-9]/g, '').slice(0, 30);
const teamNaam = (naam, id) => /^[A-Za-z0-9 ]{1,30}$/.test(naam) && teamId(naam) === id ? naam : id.toUpperCase();

// Firebase maakt de link; null = er is geen account met dit adres
async function fbLink(env, requestType, email) {
  let j;
  try { j = await post('Firebase', IT + 'projects/' + PROJECT + '/accounts:sendOobCode', JSON.stringify({ requestType, email, returnOobLink: true, continueUrl: APPURL }), { ...JS, Authorization: 'Bearer ' + await google(env) }); }
  catch (e) { if (/EMAIL_NOT_FOUND|USER_NOT_FOUND/.test(e.info || '')) return null; throw e; }
  if (!j.oobLink && requestType === 'PASSWORD_RESET') return null; // zo antwoordt Firebase echt bij een onbekend adres (bescherming tegen adressen raden)
  if (!j.oobLink) throw fout(502, 'Firebase gaf geen link');
  const link = new URL(j.oobLink); link.searchParams.set('lang', 'nl');
  return link.href;
}

// ---------- de vier mails ----------
async function bevestig({ idToken }, env) {
  const u = await wie(idToken);
  if (u.emailVerified) return { ok: true, al: true };
  const kM = 'm:' + u.localId; // per account hoogstens één mail per minuut en 5 per dag
  await tel(env, [[kM, 1, 60], ['d:' + dag() + ':' + u.localId, 5, TWEEDAGEN], ['a:' + dag(), PER_DAG, TWEEDAGEN]]);
  try {
    const link = await fbLink(env, 'VERIFY_EMAIL', u.email);
    if (!link) throw fout(502, 'account niet gevonden');
    await stuur(env, u.email, 'Bevestig je e-mailadres voor de app van Volleybal Woudenberg',
      mailtekst(['Je hebt een account gemaakt in de app van Volleybal Woudenberg. Bevestig dat dit jouw e-mailadres is, dan kun je je aanmelden bij je team.'], 'E-mailadres bevestigen', link, 'Heb je geen account gemaakt? Dan hoef je niets te doen.'));
  } catch (e) { await telTerug(env, kM); throw e; } // niet verstuurd: meteen opnieuw proberen mag
  return { ok: true, van: env.MAILVAN };
}

const ADRES = /^[^\s@<>"',;:()\\[\]]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/i;
const adres = e => { if (typeof e !== 'string' || e.length > 120 || !ADRES.test(e.trim())) throw fout(400, 'geen e-mailadres'); return e.trim().toLowerCase(); };

async function wachtwoord({ email }, env, req) {
  const aan = adres(email), h = await hash(aan), ip = await hash(req.headers.get('CF-Connecting-IP') || '-'), kM = 'wm:' + h;
  try { await tel(env, [['wa:' + dag(), WW_DAG, TWEEDAGEN], [kM, 1, 60], ['wd:' + dag() + ':' + h, 5, TWEEDAGEN], ['wi:' + dag() + ':' + ip, 20, TWEEDAGEN]]); }
  catch (e) { if (e.vol === 0) throw fout(503, 'dagmaximum wachtwoordmail'); throw e; } // dan verstuurt de app hem via Firebase
  try {
    const link = await fbLink(env, 'PASSWORD_RESET', aan);
    if (link) await stuur(env, aan, 'Kies een nieuw wachtwoord voor de app van Volleybal Woudenberg',
      mailtekst(['Je wilt een nieuw wachtwoord voor de app van Volleybal Woudenberg. Kies het met de knop hieronder.'], 'Nieuw wachtwoord kiezen', link, 'Heb je dit niet gevraagd? Dan hoef je niets te doen; je wachtwoord blijft hetzelfde.'));
  } catch (e) { await telTerug(env, kM); throw e; }
  return { ok: true, van: env.MAILVAN }; // ook zonder account: het antwoord verklapt niet of een adres bekend is
}

const LINKS = { speler: ['spelerlinks', 30], trainer: ['uitnodigingen', 14] }; // verzameling en geldigheid in dagen, zie firestore.rules
async function uitnodig({ idToken, soort, code, email }, env) {
  const L = Object.hasOwn(LINKS, soort) && LINKS[soort], aan = adres(email);
  if (!L || !/^[A-Za-z0-9]{16,32}$/.test(code)) throw fout(400, 'geen uitnodiging');
  const u = await wie(idToken), d = await lees(idToken, L[0] + '/' + code), id = d && tekst(d.teamid);
  if (!d || !/^[a-z0-9]{1,30}$/.test(id) || !(Date.parse(tekst(d.tijd)) > Date.now() - L[1] * 864e5)) throw fout(410, 'link werkt niet meer');
  await alsTrainer(idToken, id);
  const h = await hash(aan), kM = 'um:' + soort + code + ':' + h;
  await tel(env, [[kM, 1, 86400], ['ud:' + dag() + ':' + u.localId, 25, TWEEDAGEN], ['uo:' + dag() + ':' + h, 3, TWEEDAGEN], ['ua:' + dag(), UIT_DAG, TWEEDAGEN]]);
  const team = teamNaam(tekst(d.team), id), rol = soort === 'trainer' ? 'trainer' : tekst(d.rol) === 'ouder' ? 'ouder' : 'speler';
  const link = APPURL + (soort === 'trainer' ? '#uitnodiging=' + code + '&t=' + encodeURIComponent(team) : '#speler=' + code + '&t=' + encodeURIComponent(team) + '&r=' + rol);
  const wat = { trainer: 'Je bent uitgenodigd als trainer van ' + team + '. In de app zie je je spelers, de trainingen en de oefeningen.',
    speler: 'Je bent uitgenodigd als speler van ' + team + '. In de app zie je het programma en de stand, en meld je je aan of af voor een training.',
    ouder: 'Je bent uitgenodigd als ouder bij ' + team + '. In de app zie je het programma en geef je op wanneer je kunt rijden of wassen.' }[rol];
  try {
    await stuur(env, aan, 'Uitnodiging voor ' + team + ' in de app van Volleybal Woudenberg',
      mailtekst([wat, 'Open de link en log in met Google of met je e-mailadres. De link is persoonlijk voor dit team: stuur hem niet door.'], 'Uitnodiging openen', link, 'Ken je dit team niet? Dan is deze mail niet voor jou en hoef je niets te doen.'));
  } catch (e) { await telTerug(env, kM); throw e; }
  return { ok: true, van: env.MAILVAN };
}

// redenen die een trainer kan kiezen (rooster.js VERVALT); een onbekende reden komt niet in de mail
const REDEN = { zaal: 'De zaal is niet beschikbaar.', trainer: 'De trainer is verhinderd.', weinig: 'Er zijn te weinig spelers.', vakantie: 'Het is vakantie.' };
const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const nlKlok = ms => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(ms).replace(/\D/g, '');
async function vervalt({ idToken, team, ev, toch }, env) {
  const m = typeof ev === 'string' && /^t(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(ev);
  if (!m || typeof team !== 'string' || !/^[a-z0-9]{1,30}$/.test(team)) throw fout(400, 'geen training');
  toch = toch === true;
  const u = await wie(idToken);
  await alsTrainer(idToken, team);
  // het moet een echte, komende trainingstijd van dit team zijn, die in de app op vervallen staat (of juist niet meer)
  const info = await lees(idToken, 'spelersinfo/' + team) || {}, wd = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])).getUTCDay(), u2 = m[4] + ':' + m[5];
  const b = lijstUit(info.prik).find(x => x.v === ev), k = ev.slice(1);
  if (k <= nlKlok(Date.now()) || k > nlKlok(Date.now() + 16 * 864e5) || !lijstUit(info.tt).some(x => +x.d === wd && x.u === u2) || !b === !toch) throw fout(409, 'klopt niet met de app');
  const k1 = 'v1:' + team + ':' + ev, k2 = 'v2:' + team + ':' + ev;
  if (toch && !net.has(k1) && !await env.REM.get(k1)) return { ok: true, aantal: 0 }; // er ging geen mail over vervallen uit
  // ouders met akkoord van dit team; hun adres komt uit hun account en gaat niet terug naar de app
  const q = await post('Firestore', FS + ':runQuery', JSON.stringify({ structuredQuery: { from: [{ collectionId: 'teamspeler' }], where: { fieldFilter: { field: { fieldPath: 'team' }, op: 'EQUAL', value: { stringValue: team } } }, limit: 200 } }), { ...JS, Authorization: 'Bearer ' + idToken });
  const uids = [...new Set((Array.isArray(q) ? q : []).map(r => r.document && r.document.fields).filter(f => f && tekst(f.status) === 'ok' && tekst(f.rol) === 'ouder').map(f => tekst(f.uid)).filter(Boolean))];
  if (!uids.length) return { ok: true, aantal: 0 };
  const acc = (await post('Adressen', IT + 'projects/' + PROJECT + '/accounts:lookup', JSON.stringify({ localId: uids }), { ...JS, Authorization: 'Bearer ' + await google(env) })).users || [];
  const alle = [...new Set(acc.filter(a => a.email && a.emailVerified && !a.disabled).map(a => a.email))], naar = alle.slice(0, OUDERS);
  if (!naar.length) return { ok: true, aantal: 0 };
  const eigen = toch ? k2 : k1; // per training hoogstens één mail dat hij vervalt en één dat hij toch doorgaat
  try { await tel(env, [[eigen, 1, 20 * 86400], ['vd:' + dag() + ':' + u.localId, 10, TWEEDAGEN], ['va:' + dag(), OUDER_DAG, TWEEDAGEN, naar.length]]); }
  catch (e) { if (e.vol === 0) return { ok: true, al: true, aantal: 0 }; throw e; }
  const nm = teamNaam(tekst(info.naam), team), wanneer = DAGEN[wd] + ' ' + +m[3] + ' ' + MAAND[m[2] - 1] + ' om ' + u2;
  const kop = 'Training ' + nm + ' van ' + wanneer + (toch ? ' gaat toch door' : ' gaat niet door'), reden = !toch && Object.hasOwn(REDEN, b.r) ? [REDEN[b.r]] : [];
  const html = mailtekst([(toch ? 'Goed nieuws: de' : 'De') + ' training van ' + nm + ' op ' + wanneer + (toch ? ' gaat toch door.' : ' gaat niet door.'), ...reden], 'Open de app', APPURL + '#mijn', 'Je krijgt deze mail omdat je in de app als ouder bij ' + nm + ' staat.');
  let ok = 0, mis = alle.length - naar.length, laatste;
  await microsoft(env); // één keer inloggen, daarna met drie tegelijk versturen
  const rij = naar.slice();
  await Promise.all([1, 2, 3].map(async () => { while (rij.length) { const a = rij.shift(); try { await stuur(env, a, kop, html); ok++; } catch (e) { mis++; laatste = e; } } }));
  if (!ok) { await telTerug(env, eigen); throw laatste; }
  if (laatste) console.error('ouders: ' + mis + ' niet gelukt, ' + laatste.message, laatste.bij || '');
  return { ok: true, aantal: ok, mis };
}

const ROUTES = { '/bevestig': bevestig, '/wachtwoord': wachtwoord, '/uitnodig': uitnodig, '/vervalt': vervalt };
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const uit = (status, j) => new Response(JSON.stringify(j), { status, headers: { ...cors, ...JS } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const pad = new URL(req.url).pathname, doe = Object.hasOwn(ROUTES, pad) && ROUTES[pad];
    if (req.method !== 'POST' || !doe) return new Response('Dit is de mailhulp van de VolleybalApp.');
    if (req.headers.get('Origin') !== APP) return uit(403, { fout: 'niet uit de app' });
    try {
      const t = await req.text(); let j = null;
      if (t.length < 8192) try { j = JSON.parse(t); } catch (e) {}
      return uit(200, await doe(j && typeof j === 'object' ? j : {}, env, req));
    }
    catch (e) {
      if (!e.status || e.status >= 500) console.error(e.message, e.bij || '');
      return uit(e.status || 500, { fout: e.status && e.status < 500 ? e.message : 'versturen lukt niet' });
    }
  },
};
