// Club-Toto: punten tellen en ranglijst maken (1.59, december 2026). Draait elk uur in .github/workflows/spel-teams.yml.
// Waarom hier en niet in de app: voorspellingen zijn privé (alleen de eigenaar en deze taak lezen ze, zie toto in
// tools/firestore.rules), zodat niemand andermans voorspelling kan overnemen en er per bezoeker geen honderden documenten
// gelezen hoeven te worden. De ranglijst (alleen voornaam, team en punten) staat daarna in één document per seizoen.
// 1. Haalt de uitslagen van de club op (Nevobo-RSS, zelfde bron als de homepagina).
// 2. Leest alle voorspellingen (toto) met het meldingen-account. Voor elke voorspelling zonder punten waarvan de uitslag bekend is:
//    p = 3 (exacte setstand), 1 (juiste winnaar) of 0. Alleen het veld p wordt geschreven.
// 3. Schrijft totostand/<seizoen>: week (deze week, maandag 00:00 Europe/Amsterdam), vorige (vorige week) en seizoen,
//    elk een JSON-lijst [{n: voornaam, t: team, p: punten, e: aantal exact, a: aantal gespeelde voorspellingen}], hoogste eerst.
// Geheim: PUSH_WACHTWOORD (zelfde account als de andere meldingen-taken). Zonder geheim of zonder de nieuwe regels doet de taak niets
// (en faalt hij niet). PROEF=1: alleen tonen, niets schrijven.
// Testen tegen de emulator: FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 AUTH_EMULATOR_HOST=127.0.0.1:9099 TOTO_FEED=<bestand of url>.
import fs from 'fs';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const ROOT = 'projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const EMU = process.env.FIRESTORE_EMULATOR_HOST, AEMU = process.env.AUTH_EMULATOR_HOST;
const FS = (EMU ? 'http://' + EMU + '/v1/' : 'https://firestore.googleapis.com/v1/') + ROOT;
const AUTH = AEMU ? 'http://' + AEMU + '/identitytoolkit.googleapis.com/v1/' : 'https://identitytoolkit.googleapis.com/v1/';
const EMAIL = process.env.TOTO_EMAIL || 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com';
const FEED = process.env.TOTO_FEED || 'https://api.nevobo.nl/export/vereniging/CKL8Z3K/resultaten.rss';
const WW = process.env.PUSH_WACHTWOORD, PROEF = process.env.PROEF === '1';
const TZ = { timeZone: 'Europe/Amsterdam' };
const teamId = n => String(n || '').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g, '').replace(/[^a-z0-9]/g, '').slice(0, 30);
const teamVan = s => { const m = /woudenberg\s+(.+)$/i.exec(s); return m ? m[1].trim() : s.trim(); };
const ent = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const tag = (x, n) => { const m = new RegExp('<' + n + '[^>]*>([\\s\\S]*?)</' + n + '>').exec(x); return m ? ent(m[1]) : ''; };
// zelfde weken en seizoen als club.js
const ymdA = ms => new Date(ms).toLocaleDateString('sv-SE', TZ);
const wkVan = ms => { const d = ymdA(ms).split('-').map(Number); return Math.floor((Date.UTC(d[0], d[1] - 1, d[2]) - 345600000) / 604800000); };
const seizoenVan = ms => { const d = ymdA(ms).split('-').map(Number); return d[1] >= 7 ? d[0] + '-' + (d[0] + 1) : (d[0] - 1) + '-' + d[0]; };
const maandag = wk => new Date(wk * 604800000 + 345600000).toISOString().slice(0, 10);
export function punten(v, sa, sb) {
  const p = String(v || '').split('-').map(Number); if (p.length !== 2) return 0;
  if (p[0] === sa && p[1] === sb) return 3;
  return sa !== sb && Math.sign(p[0] - p[1]) === Math.sign(sa - sb) ? 1 : 0;
}
if (process.argv[1] && process.argv[1].endsWith('toto.mjs')) await hoofd();

async function hoofd() {
  if (!WW) { console.log('Geheim PUSH_WACHTWOORD ontbreekt: Club-Toto niet bijgewerkt.'); return; }
  // 1. uitslagen
  let xml = '';
  try { xml = /^https?:/.test(FEED) ? await (await fetch(FEED)).text() : fs.readFileSync(FEED, 'utf8'); } catch (e) { console.log('Uitslagen ophalen lukt niet: ' + e.message); return; }
  const U = {};
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const it = m[1], t = Date.parse(tag(it, 'pubDate')), p = /^(.+?)\s+-\s+(.+?),\s*Uitslag:\s*(\d+)-(\d+)/.exec(tag(it, 'title'));
    if (!p || isNaN(t)) continue;
    const a = p[1].trim(), b = p[2].trim(), sa = +p[3], sb = +p[4];
    for (const kant of [a, b]) if (/woudenberg/i.test(kant)) U[teamId(teamVan(kant)) + '_' + t] = { sa, sb };
  }
  console.log('Uitslagen in de feed: ' + Object.keys(U).length);
  // 2. inloggen en voorspellingen lezen
  const li = await (await fetch(AUTH + 'accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
  if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet: ' + JSON.stringify(li.error || li).slice(0, 200)); return; }
  const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
  const docs = []; let pt = '';
  do {
    const r = await fetch(FS + '/toto?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H }), j = await r.json();
    if (j.error) { console.log('Voorspellingen lezen lukt niet (' + j.error.status + '): staan de nieuwe regels al in de console? Niets gedaan.'); return; }
    docs.push(...(j.documents || [])); pt = j.nextPageToken || '';
  } while (pt);
  const g = (d, k) => { const f = (d.fields || {})[k]; return f ? (f.stringValue ?? (f.integerValue != null ? +f.integerValue : f.timestampValue ?? '')) : ''; };
  let gezet = 0;
  const V = docs.map(d => ({ id: d.name.split('/').pop(), team: g(d, 'team'), w: g(d, 'w'), uid: g(d, 'uid'), naam: g(d, 'naam'), mtn: g(d, 'mtn'), v: g(d, 'v'), p: g(d, 'p') }));
  for (const x of V) {
    if (x.p !== '' || !x.team || !x.w) continue;
    const u = U[x.team + '_' + x.w]; if (!u) continue;
    x.p = punten(x.v, u.sa, u.sb);
    if (PROEF) { console.log('PROEF zou punten zetten: ' + x.team + ' ' + x.v + ' -> ' + x.p); continue; }
    const r = await fetch(FS + '/toto/' + x.id + '?updateMask.fieldPaths=p', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { p: { integerValue: String(x.p) } } }) });
    if (r.ok) gezet++; else { console.log('Punten zetten mislukt (' + x.team + '): ' + r.status); x.p = ''; }
  }
  console.log('Voorspellingen: ' + V.length + ', nieuwe punten: ' + gezet);
  // 3. ranglijst per seizoen (alleen het lopende seizoen en, als er nog voorspellingen van zijn, het vorige)
  const nu = Date.now(), wkNu = wkVan(nu), sznNu = seizoenVan(nu);
  const lijst = L => {
    const m = {};
    for (const x of L) {
      if (x.p === '') continue;
      // per persoon (uid); naam en team van de nieuwste voorspelling
      const o = m[x.uid] = m[x.uid] || { n: x.naam, t: x.mtn, p: 0, e: 0, a: 0, l: 0 };
      o.p += +x.p; o.e += +x.p === 3 ? 1 : 0; o.a++;
      if (+x.w >= o.l) { o.l = +x.w; o.n = x.naam || o.n; o.t = x.mtn || o.t; }
    }
    return Object.values(m).map(({ n, t, p, e, a }) => ({ n, t, p, e, a })).sort((a, b) => b.p - a.p || b.e - a.e || a.a - b.a || String(a.n).localeCompare(String(b.n), 'nl')).slice(0, 60);
  };
  const perSzn = {};
  for (const x of V) { const t = +x.w; if (!t) continue; (perSzn[seizoenVan(t)] = perSzn[seizoenVan(t)] || []).push(Object.assign({ t }, x)); }
  if (!perSzn[sznNu]) perSzn[sznNu] = [];
  for (const szn of Object.keys(perSzn)) {
    if (szn !== sznNu && szn < sznNu && !perSzn[szn].some(x => x.p === '')) continue; // oud seizoen staat al vast
    const L = perSzn[szn], week = lijst(L.filter(x => wkVan(x.t) === wkNu)), vorige = lijst(L.filter(x => wkVan(x.t) === wkNu - 1)), seizoen = lijst(L);
    const fields = { szn: { stringValue: szn }, wk: { stringValue: maandag(wkNu) }, week: { stringValue: JSON.stringify(week) }, vorige: { stringValue: JSON.stringify(vorige) }, seizoen: { stringValue: JSON.stringify(seizoen) }, tijd: { timestampValue: new Date().toISOString() } };
    if (PROEF) { console.log('PROEF zou ranglijst ' + szn + ' schrijven: ' + seizoen.length + ' deelnemers, deze week ' + week.length); continue; }
    const r = await fetch(FS + '/totostand/' + szn, { method: 'PATCH', headers: H, body: JSON.stringify({ fields }) });
    console.log('Ranglijst ' + szn + ': ' + (r.ok ? seizoen.length + ' deelnemers' : 'schrijven mislukt (' + r.status + ')'));
  }
}
