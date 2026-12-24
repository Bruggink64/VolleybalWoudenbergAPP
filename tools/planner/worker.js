// Wekker voor de meldingen (Cloudflare Worker, gratis pakket). GitHub start geplande taken maar eens per 3 tot 9 uur; deze Worker
// geeft GitHub elk kwartier een seintje om ze te starten. Versturen doen de taken zelf (tools/push-*.mjs), hier staan geen gegevens.
// Daarnaast geeft de app zelf een seintje (POST /nu) als iemand iets doet waar een melding bij hoort: dan start push-beheer meteen.
// Instellen: zie README.md in deze map. Nodig: cron */15 * * * * en het geheim GH_TOKEN (GitHub-sleutel, alleen Actions van deze repo).
const REPO = 'Bruggink64/VolleybalWoudenbergAPP';

// Welke taken op dit moment (Nederlandse tijd, ook in de zomer)? 's Nachts niets.
export function taken(ms) {
  const [u, m] = new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
  if (u < 7 || u >= 23) return [];
  const L = [['push-beheer.yml', {}], ['push-opkomst.yml', { wacht: '0' }]];
  // de avond voor een wedstrijd; 19 uur en 8 uur zijn een vangnet (de taak stuurt niets dubbel)
  if ((u === 17 && m >= 30 && m < 45) || ((u === 19 || u === 8) && m < 15)) L.push(['push-wedstrijd.yml', {}]);
  return L;
}

const kop = env => ({ Authorization: 'Bearer ' + env.GH_TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'vvw-planner' });

async function start(env, [bestand, extra]) {
  const url = 'https://api.github.com/repos/' + REPO + '/actions/workflows/' + bestand;
  const headers = kop(env);
  // loopt of wacht hij al, dan niet nog een keer
  const r = await fetch(url + '/runs?per_page=5', { headers });
  if (!r.ok) throw new Error(bestand + ': GitHub antwoordt ' + r.status + (r.status === 401 ? ' (sleutel verlopen of ongeldig)' : ''));
  if ((await r.json()).workflow_runs.some(x => x.status !== 'completed')) return bestand + ': loopt al';
  const s = await fetch(url + '/dispatches', { method: 'POST', headers, body: JSON.stringify({ ref: 'main', inputs: { proef: '0', ...extra } }) });
  if (!s.ok) throw new Error(bestand + ': starten geeft ' + s.status);
  return bestand + ': gestart';
}

// Seintje uit de app. Het start alleen de taak; wat er gemeld wordt, haalt die taak zelf uit de database. Iemand die dit adres
// misbruikt kan dus geen melding verzinnen, en de grenzen hieronder houden het aantal starts laag. Lukt het niet: het kwartier vangt het op.
const APP = 'https://bruggink64.github.io', KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY'; // openbare websleutel, staat ook in de app
const PER_UUR = 20, keer = new Map(); // seintjes per account, in het geheugen van deze Worker
async function seintje(req, env, nu = Date.now()) {
  const { idToken } = await req.json().catch(() => ({}));
  if (typeof idToken !== 'string' || !idToken || idToken.length > 4096) return [400, 'geen inlogbewijs'];
  const g = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
  const u = g.ok && ((await g.json()).users || [])[0];
  if (!u || u.disabled) return [401, 'inlogbewijs ongeldig'];
  if (!taken(nu).length) return [200, 'nacht'];
  if (keer.size > 1000) keer.clear();
  const L = (keer.get(u.localId) || []).filter(t => t > nu - 3600e3);
  if (L.length >= PER_UUR) return [429, 'te vaak'];
  keer.set(u.localId, L.concat(nu));
  const url = 'https://api.github.com/repos/' + REPO + '/actions/workflows/push-beheer.yml', headers = kop(env);
  const r = await fetch(url + '/runs?per_page=5', { headers });
  if (!r.ok) throw new Error('seintje: GitHub antwoordt ' + r.status);
  const runs = (await r.json()).workflow_runs;
  // een run die nog moet beginnen, neemt deze wijziging vanzelf mee; een run die al bezig is niet, dan komt er een achter in de rij
  if (runs.some(x => x.status !== 'completed' && x.status !== 'in_progress')) return [200, 'staat al klaar'];
  if (runs.length >= 5 && Date.parse(runs[4].created_at) > nu - 60e3) return [429, 'te druk'];
  const s = await fetch(url + '/dispatches', { method: 'POST', headers, body: JSON.stringify({ ref: 'main', inputs: { proef: '0' } }) });
  if (!s.ok) throw new Error('seintje: starten geeft ' + s.status);
  return [200, 'gestart'];
}

export default {
  async scheduled(event, env) {
    const uit = await Promise.allSettled(taken(event.scheduledTime).map(t => start(env, t)));
    uit.forEach(x => console.log(x.value || x.reason.message));
    // een fout telt als mislukt, dan staat hij rood in Cloudflare
    if (uit.some(x => x.status === 'rejected')) throw new Error('niet alles gestart, zie de regels hierboven');
  },
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/nu') return new Response('Dit is de wekker voor de meldingen van de VolleybalApp.');
    const h = { 'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', 'Content-Type': 'application/json', Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    let uit;
    if (req.method !== 'POST' || req.headers.get('Origin') !== APP) uit = [403, 'niet uit de app'];
    else try { uit = await seintje(req, env); } catch (e) { console.error(e.message); uit = [502, 'starten lukt niet']; }
    return new Response(JSON.stringify({ status: uit[1] }), { status: uit[0], headers: h });
  },
};
