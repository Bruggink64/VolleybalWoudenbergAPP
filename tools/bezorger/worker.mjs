// Cloudflare Worker "meldingen-bezorger" (gratis pakket). Controleert wie er vraagt en geeft het door aan de verzender (bezorger.mjs).
// Uitrollen: .github/workflows/bezorger.yml. Uitleg: README.md in deze map.
import { Bezorger } from './bezorger.mjs';
import { goedSub } from './toestel.mjs';
const SITE = 'https://bruggink64.github.io', KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY', FS = 'https://firestore.googleapis.com/v1/projects/vv-woudenberg-trainersapp/databases/(default)/documents';

export class Post {
  constructor(ctx, env) { this.b = new Bezorger({ env, sql: (q, ...w) => ctx.storage.sql.exec(q, ...w).toArray(), wek: ms => ctx.storage.setAlarm(ms) }); }
  alarm() { return this.b.ronde(); }
  async fetch(req) { const { pad, o } = await req.json(); try { const [s, j] = await this.b.vraag(pad, o); return Response.json(j, { status: s }); } catch (e) { console.error(pad + ': ' + e.message); return Response.json({ fout: 'even niet gelukt' }, { status: 502 }); } }
}
// inlogbewijs -> account-id, gecontroleerd door Google; null = ongeldig
export async function wie(idToken, haal = fetch, auth = 'https://identitytoolkit.googleapis.com/v1/') {
  if (typeof idToken !== 'string' || !idToken || idToken.length > 4096) return null;
  const r = await haal(auth + 'accounts:lookup?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
  if (r.status >= 500 || r.status === 429) throw new Error('inlogcontrole: ' + r.status); const u = r.ok && ((await r.json()).users || [])[0]; return u && !u.disabled ? u.localId : null;
}
// is dit de beheerder, of een tweede? Dat laten we de regels van Firestore zelf beantwoorden, met het bewijs van de gebruiker
export async function beheerder(uid, tok, haal = fetch, fs = FS) {
  const [a, b] = await Promise.all(['pushbeheer/', 'beheerders/'].map(p => haal(fs + '/' + p + uid, { headers: { Authorization: 'Bearer ' + tok } }))); await Promise.all([a, b].map(r => r.body?.cancel()));
  return { beheer: a.status === 200 || a.status === 404, res: b.status === 200 };
}
export async function verzoek(pad, j, { haal, auth, fs } = {}) { // -> [status, fout] of het verzoek voor de verzender
  if (pad === '/vervang') return { oud: j.oud, sub: j.sub };
  const id = await wie(j.toestel, haal, auth); if (!id) return [401, 'inlogbewijs ongeldig', 'toestel'];
  if (pad === '/nu') return { id, wat: Array.isArray(j.wat) ? j.wat.slice(0, 10).map(String) : null };
  if (pad !== '/toestel') return { id, ep: typeof j.ep === 'string' ? j.ep : '' };
  if (j.sub && !goedSub(j.sub)) return [400, 'abonnement klopt niet'];
  let acc = ''; if (j.account) { acc = await wie(j.account, haal, auth); if (!acc) return [401, 'inlogbewijs ongeldig']; }
  const B = acc && Array.isArray(j.soorten) && j.soorten.includes('beheer') ? await beheerder(acc, j.account, haal, fs) : {};
  return { id, acc, ...B, sub: j.sub || null, soorten: j.soorten, teams: j.teams, uit: j.uit, uitslag: j.uitslag, akk: j.akk, sug: j.sug, spel: j.spel };
}
const naar = async (env, pad, o) => env.POST_DO.get(env.POST_DO.idFromName('club')).fetch('https://do/', { method: 'POST', body: JSON.stringify({ pad, o }) });
export default {
  scheduled: (e, env, ctx) => { ctx.waitUntil(naar(env, '/wek', {})); },
  async fetch(req, env) {
    const pad = new URL(req.url).pathname, van = req.headers.get('Origin'), h = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store' };
    const uit = (s, j) => Response.json(j, { status: s, headers: h });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (pad === '/stand') { // aantallen voor de controle na het uitrollen, met de sleutel van het meldingen-account
      const g = new TextEncoder(), a = await crypto.subtle.digest('SHA-256', g.encode(req.headers.get('X-Sleutel') || '')), b = await crypto.subtle.digest('SHA-256', g.encode(env.PUSH_WACHTWOORD));
      return crypto.subtle.timingSafeEqual(a, b) ? naar(env, '/stand', {}) : uit(403, { fout: 'nee' }); }
    if (!['/nu', '/toestel', '/status', '/test', '/vervang'].includes(pad)) return new Response('De verzender van de meldingen van de VolleybalApp.');
    if (req.method !== 'POST' || van !== SITE) return uit(403, { fout: 'niet uit de app' });
    if (+req.headers.get('Content-Length') > 20000) return uit(413, { fout: 'te groot' });
    let j; try { j = JSON.parse(await req.text()); } catch (e) { } if (!j || typeof j !== 'object') return uit(400, { fout: 'klopt niet' });
    try { const o = await verzoek(pad, j); if (Array.isArray(o)) return uit(o[0], { fout: o[1], wie: o[2] }); const r = await naar(env, pad, o); return uit(r.status, await r.json()); }
    catch (e) { console.error(pad + ': ' + e.message); return uit(502, { fout: 'even niet gelukt' }); }
  },
};
