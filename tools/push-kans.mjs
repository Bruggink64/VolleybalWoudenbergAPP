// De kans van je team verandert (december 2026): een berichtje in de ochtend als de uitslagen in de poule de kans op de titel (of op uit de
// onderste twee blijven, of een plek hoger) flink veranderden. Voor wie het aanzette op Mijn of bij Meer (push.js zetKans, '!kans' in teams).
// Draait als derde stap van .github/workflows/push-wedstrijd.yml, alleen tussen 8 en 12 uur en één keer per dag. Het rekenwerk is hetzelfde
// als in de app (kansreken.js). De vorige stand per team staat in pushstatus/kans. Hooguit één bericht per toestel per dag: het grootste verschil.
import './verzender.mjs';
import webpush from 'web-push';
import '../kansreken.js';
import { stuurNaar, teamsVan, wilKans, kansTijd, kansStand, kansBericht, perDag, datum } from './push-hulp.mjs';
const K = globalThis.vvwKansReken;
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const FS = 'https://firestore.googleapis.com/v1/projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com', APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/', NEVOBO = 'https://api.nevobo.nl';
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const PRIV = schoon(process.env.PUSH_VAPID_PRIVATE), PUBLIEK = schoon(process.env.PUSH_VAPID_PUBLIC), WW = process.env.PUSH_WACHTWOORD, PROEF = process.env.PROEF === '1';
const teamId = n => String(n || '').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g, '').replace(/[^a-z0-9]/g, '').slice(0, 30);
const teamVan = s => (/woudenberg\s+(.+)$/i.exec(s) || ['', ''])[1].trim();
const nu = Date.now();
if (!PRIV || !WW || !PUBLIEK) { console.log('Geheimen ontbreken: geen bericht over de kans.'); process.exit(0); }
if (!PROEF && !kansTijd(nu)) { console.log('Niet tussen 8 en 12 uur: geen bericht over de kans.'); process.exit(0); }

const li = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet'); process.exit(1); }
const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
const st = await (await fetch(FS + '/pushstatus/kans', { headers: H })).json();
if (st.error && st.error.code !== 404) { console.log('Status lezen lukt niet: ' + st.error.message); process.exit(1); }
let oud = {}; try { oud = JSON.parse(st.fields?.gezien?.stringValue || '{}'); } catch (e) {}
if (!PROEF && oud.dag === datum(nu)) { console.log('Vandaag al gekeken.'); process.exit(0); }

const abo = []; let pt = '';
do { const j = await (await fetch(FS + '/pushabo?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H })).json();
  if (j.error) { console.log('Abonnementen lezen lukt niet: ' + j.error.message); process.exit(1); }
  (j.documents || []).forEach(d => { const L = (d.fields?.teams?.arrayValue?.values || []).map(v => v.stringValue || ''); if (wilKans(L)) abo.push({ id: d.name.split('/').pop(), sub: d.fields?.sub?.stringValue || '', teams: teamsVan(L) }); });
  pt = j.nextPageToken || ''; } while (pt);
console.log('Toestellen die de kans volgen: ' + abo.length);
if (!abo.length && !PROEF) process.exit(0);

// de Nevobo geeft de hele poule, met het programma van de concurrenten
async function alle(pad) {
  const uit = []; let url = NEVOBO + pad;
  for (let i = 0; url && i < 40; i++) { const r = await fetch(url, { headers: { Accept: 'application/ld+json' } }); if (!r.ok) throw new Error('Nevobo HTTP ' + r.status);
    const d = await r.json(); uit.push(...(d['hydra:member'] || [])); const n = d['hydra:view']?.['hydra:next']; url = n ? NEVOBO + n : null; }
  return uit;
}
const [j, m] = datum(nu).split('-').map(Number), jaar = m >= 7 ? j : j - 1, wil = new Set(abo.flatMap(a => a.teams)), teams = {};
for (const e of await alle('/competitie/pouleindelingen?vereniging=/relatiebeheer/verenigingen/ckl8z3k&seizoen=/seizoenen/' + jaar + '-' + (jaar + 1))) {
  const team = teamVan(e.omschrijving || ''); if (!team || K.mini(team) || /beker/i.test(e.poule) || (!PROEF && !wil.has(teamId(team)))) continue;
  // na de winterstop zit een team in twee poules: net als in de app telt de poule die het laatst is bijgewerkt
  const i = await (await fetch(NEVOBO + e.poule, { headers: { Accept: 'application/ld+json' } })).json().catch(() => ({})), bij = Date.parse(i.laatsteUpdate || '') || 0;
  if (!teams[team] || bij >= teams[team].bij) teams[team] = { id: e['@id'], poule: e.poule, bij };
}
const nieuw = { dag: datum(nu), t: { ...(oud.t || {}) } }, B = {};
for (const [team, x] of Object.entries(teams)) {
  const q = 'poule[]=' + encodeURIComponent(x.poule), leden = await alle('/competitie/pouleindelingen?' + q), wed = await alle('/competitie/wedstrijden?' + q);
  const r = K.reken({ leden: K.ledenVan(leden), wed: K.wedVan(wed), mij: x.id, nu, poule: x.poule }), id = teamId(team), was = (oud.t || {})[id];
  if (r.st !== 'ok') { console.log(team + ': ' + r.st); continue; }
  const b = kansBericht(K, team, r, was), s = kansStand(r); if (b) B[id] = b;
  // onthoud wat er het laatst gemeld is; kleine verschuivingen tellen zo op tot ze de moeite waard zijn
  if (b || !was || was.s !== s.s || was.tot !== s.tot) nieuw.t[id] = s;
  console.log(team + ': ' + r.kans + '% ' + K.doel(r) + (b ? ' | ' + b.titel + ' | ' + b.tekst : ''));
}
if (PROEF) process.exit(0);
// eerst bewaren, dan versturen: gaat er iets mis, dan komt er liever een dag niets dan twee keer hetzelfde
const w = await fetch(FS + '/pushstatus/kans', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: JSON.stringify(nieuw) }, tijd: { timestampValue: new Date(nu).toISOString() } } }) });
if (!w.ok) { console.log('Bewaren lukt niet: HTTP ' + w.status); process.exit(1); }
webpush.setVapidDetails(APP, PUBLIEK, PRIV);
// samen met Wie van ons? en het duel (push-beheer.mjs) hooguit één melding per toestel per dag
const pd = await (await fetch(FS + '/pushstatus/perdag', { headers: H })).json(), P = perDag(pd.fields?.gezien?.stringValue, nu);
let ok = 0, weg = 0, fout = 0;
for (const a of abo) {
  const b = a.teams.map(t => B[t]).filter(Boolean).sort((x, y) => y.d - x.d)[0]; if (!b || !P.mag(a.id)) continue;
  const r = await stuurNaar(webpush, a.sub, { titel: b.titel, tekst: b.tekst, url: APP + '#mijn', tag: 'kans' }, 12 * 3600);
  if (r === true) { ok++; P.kreeg(a.id); } else if (r === 'weg') { await fetch(FS + '/pushabo/' + a.id, { method: 'DELETE', headers: H }); weg++; } else fout++;
}
if (ok) await fetch(FS + '/pushstatus/perdag', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: P.json() }, tijd: { timestampValue: new Date(nu).toISOString() } } }) });
console.log('Verstuurd: ' + ok + ', verlopen opgeruimd: ' + weg + ', mislukt: ' + fout);
