// Wekker voor de meldingen (Cloudflare Worker, gratis pakket). GitHub start geplande taken maar eens per 3 tot 9 uur; deze Worker
// geeft GitHub elk kwartier een seintje om ze te starten. Versturen doen de taken zelf (tools/push-*.mjs), hier staan geen gegevens.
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

async function start(env, [bestand, extra]) {
  const url = 'https://api.github.com/repos/' + REPO + '/actions/workflows/' + bestand;
  const headers = { Authorization: 'Bearer ' + env.GH_TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'vvw-planner' };
  // loopt of wacht hij al, dan niet nog een keer
  const r = await fetch(url + '/runs?per_page=5', { headers });
  if (!r.ok) throw new Error(bestand + ': GitHub antwoordt ' + r.status + (r.status === 401 ? ' (sleutel verlopen of ongeldig)' : ''));
  if ((await r.json()).workflow_runs.some(x => x.status !== 'completed')) return bestand + ': loopt al';
  const s = await fetch(url + '/dispatches', { method: 'POST', headers, body: JSON.stringify({ ref: 'main', inputs: { proef: '0', ...extra } }) });
  if (!s.ok) throw new Error(bestand + ': starten geeft ' + s.status);
  return bestand + ': gestart';
}

export default {
  async scheduled(event, env) {
    const uit = await Promise.allSettled(taken(event.scheduledTime).map(t => start(env, t)));
    uit.forEach(x => console.log(x.value || x.reason.message));
    // een fout telt als mislukt, dan staat hij rood in Cloudflare
    if (uit.some(x => x.status === 'rejected')) throw new Error('niet alles gestart, zie de regels hierboven');
  },
  // het webadres van de Worker doet niets
  fetch: () => new Response('Dit is de wekker voor de meldingen van de VolleybalApp.'),
};
