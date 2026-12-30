// Melding de avond vóór een wedstrijd (december 2026). Draait via .github/workflows/push-wedstrijd.yml.
// 1. Haalt het programma van de club op (Nevobo-RSS, zelfde bron als de homepagina).
// 2. Logt in met het vaste meldingen-account (geheim PUSH_WACHTWOORD; in de regels herkend aan PUSH_UID) en leest de abonnementen (pushabo).
// 3. Stuurt elk apparaat dat een team volgt een melding (webpush met de geheime sleutel PUSH_VAPID_PRIVATE).
//    Verlopen abonnementen (404/410) worden opgeruimd. Wat al verstuurd is staat in pushstatus/wedstrijd, zodat niets dubbel gaat.
// GitHub start geplande taken vaak uren te laat, ook na middernacht. Daarom staan er meer starttijden in het schema: te vroeg = wachten tot
// 17:30, gemist = de volgende ochtend alsnog (zie wedAanDeBeurt in push-hulp.mjs).
// Zonder de geheimen doet de taak niets (en meldt dat in het logboek).
import './verzender.mjs';
import webpush from 'web-push';
import { stuurNaar, teamsVan, wedAanDeBeurt, wedSleutel, datum, uurNu, VANAF } from './push-hulp.mjs';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const ROOT = 'projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const FS = 'https://firestore.googleapis.com/v1/' + ROOT;
const PUBLIEK = String(process.env.PUSH_VAPID_PUBLIC || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const APPSLEUTEL = 'BE8cDM-_8_U_7GdVPNiNZHdyRiXRxMQN7eDxSiXLHmJK-sYoIwpMJvRqJ2OP8N2CgUrAJfQk5hRcMBvddPmhps0'; // zelfde als in push.js
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com';
const APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/';
const FEED = 'https://api.nevobo.nl/export/vereniging/CKL8Z3K/programma.rss';
// sleutels opschonen: spaties, enters en een per ongeluk meegeplakte naam ("PUSH_VAPID_PRIVATE: ...") eraf
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const PRIV = schoon(process.env.PUSH_VAPID_PRIVATE), WW = process.env.PUSH_WACHTWOORD, PROEF = process.env.PROEF === '1';
const TZ = { timeZone: 'Europe/Amsterdam' };
const teamId = n => String(n || '').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g, '').replace(/[^a-z0-9]/g, '').slice(0, 30);
const teamVan = s => { const m = /woudenberg\s+(.+)$/i.exec(s); return m ? m[1].trim() : s.trim(); };
const kort = s => /woudenberg/i.test(s) ? 'Woudenberg ' + teamVan(s) : s;
const ent = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const tag = (x, n) => { const m = new RegExp('<' + n + '[^>]*>([\\s\\S]*?)</' + n + '>').exec(x); return m ? ent(m[1]) : ''; };

if (!PRIV || !WW || !PUBLIEK) { console.log('Geheimen PUSH_VAPID_PRIVATE en/of PUSH_WACHTWOORD ontbreken: geen meldingen verstuurd.'); process.exit(0); }

// te vroeg gestart: wachten tot de avond (hooguit een paar uur)
if (!PROEF) { const u = uurNu(Date.now()); if (u >= VANAF - 3 && u < VANAF) { const ms = (VANAF - u) * 3600e3 + 30e3; console.log('Wacht ' + Math.round(ms / 60e3) + ' min tot de avond'); await new Promise(k => setTimeout(k, ms)); } }

// 1. programma
const rs = await fetch(FEED); if (!rs.ok) { console.log('Programma ophalen lukt niet: HTTP ' + rs.status); process.exit(1); }
const xml = await rs.text();
const nu = Date.now();
let W = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
  const it = m[1], t = Date.parse(tag(it, 'pubDate')), titel = tag(it, 'title'), ds = tag(it, 'description');
  const p = /^[^:]+:\d\d:\s*(.+?)\s+-\s+(.+)$/.exec(titel) || /^(.+?)\s+-\s+(.+)$/.exec(titel); if (!p || isNaN(t)) return null;
  const a = p[1].trim(), b = p[2].replace(/,\s*Uitslag:.*$/, '').trim(), loc = /Speellocatie:\s*(.+)$/m.exec(ds);
  const delen = loc ? loc[1].split(',').map(x => x.trim()) : [], pc = delen.length ? /\d{4}\s?[A-Z]{2}\s+(.+)$/.exec(delen[delen.length - 1]) : null;
  const ons = /woudenberg/i.test(a) ? a : b;
  return { t, a, b, team: teamVan(ons), zaal: delen[0] || '', plaats: pc ? pc[1].trim() : '' };
}).filter(w => w && w.t > nu && w.t < nu + 8 * 864e5);
// proefrun: de komende 7 dagen, zodat inloggen en abonnementen ook getest worden
if (!PROEF) W = wedAanDeBeurt(W, nu, new Set(), teamId);
console.log((PROEF ? 'PROEF, wedstrijden komende 7 dagen: ' : 'Wedstrijden aan de beurt: ') + W.length);
if (!W.length) process.exit(0);

// 2. inloggen en abonnementen lezen
const li = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet: ' + JSON.stringify(li.error || li).slice(0, 200)); process.exit(1); }
const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
const st = await (await fetch(FS + '/pushstatus/wedstrijd', { headers: H })).json();
if (st.error && st.error.code !== 404) { console.log('Status lezen lukt niet: ' + st.error.message); process.exit(1); } // anders zou alles dubbel gaan
let gezien = []; try { gezien = JSON.parse(st.fields?.gezien?.stringValue || '[]'); } catch (e) {}
if (!PROEF) W = W.filter(w => !gezien.includes(wedSleutel(w, teamId)));
if (!W.length) { console.log('Alles is al verstuurd.'); process.exit(0); }
const perTeam = {}; W.forEach(w => (perTeam[teamId(w.team)] = perTeam[teamId(w.team)] || []).push(w));
const abo = []; let pt = '';
do { const j = await (await fetch(FS + '/pushabo?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H })).json();
  if (j.error) { console.log('Abonnementen lezen lukt niet: ' + j.error.message); process.exit(1); }
  (j.documents || []).forEach(d => abo.push({ id: d.name.split('/').pop(), sub: d.fields?.sub?.stringValue || '', teams: teamsVan((d.fields?.teams?.arrayValue?.values || []).map(v => v.stringValue), 'wed'),
    keuze: d.fields?.keuze ? (d.fields.keuze.arrayValue?.values || []).map(v => v.stringValue) : null }));
  pt = j.nextPageToken || ''; } while (pt);
console.log('Inloggen meldingen-account gelukt. Abonnementen: ' + abo.length);

// 3. versturen
if (PUBLIEK !== APPSLEUTEL) console.log('LET OP: PUSH_VAPID_PUBLIC is niet gelijk aan de sleutel in push.js; meldingen zullen mislukken.');
console.log('Lengte private key: ' + PRIV.length + ' (hoort 43 te zijn)');
webpush.setVapidDetails(APP, PUBLIEK, PRIV);
const uur = t => new Date(t).toLocaleTimeString('nl-NL', { ...TZ, hour: '2-digit', minute: '2-digit' });
let ok = 0, weg = 0, fout = 0;
for (const a of abo) {
  // meldingenkeuze (1.54, push.js): zonder keuze alleen deze melding; met keuze alleen als 'wed' erin staat
  if (a.keuze && !a.keuze.includes('wed')) continue;
  const L = a.teams.flatMap(id => perTeam[id] || []).sort((x, y) => x.t - y.t); if (!L.length) continue;
  const w = L[0], thuis = /woudenberg/i.test(w.plaats), teg = /woudenberg/i.test(w.a) ? w.b : w.a;
  const data = { titel: (datum(w.t) === datum(nu) ? 'Vandaag: ' : PROEF && datum(w.t) !== datum(nu + 864e5) ? datum(w.t) + ': ' : 'Morgen: ') + w.team + ' tegen ' + kort(teg), tekst: uur(w.t) + ' · ' + (thuis ? 'thuis' : 'uit') + (w.zaal ? ' · ' + w.zaal + (w.plaats && !thuis ? ', ' + w.plaats : '') : '') + (L.length > 1 ? ' (+' + (L.length - 1) + ' andere wedstrijd)' : ''), url: APP + '#mijn', tag: 'wedstrijd-' + datum(w.t) };
  if (PROEF) { console.log('PROEF zou sturen naar apparaat ' + a.id.slice(0, 6) + ': ' + data.titel); continue; }
  const r = await stuurNaar(webpush, a.sub, data, 6 * 3600);
  if (r === true) ok++; else if (r === 'weg') { await fetch(FS + '/pushabo/' + a.id, { method: 'DELETE', headers: H }); weg++; } else fout++;
}
console.log('Verstuurd: ' + ok + ', verlopen opgeruimd: ' + weg + ', mislukt: ' + fout);
// bewaren wat verstuurd is; mislukte alles, dan probeert de volgende start het opnieuw
if (!PROEF && (ok > 0 || fout === 0)) {
  const b = await fetch(FS + '/pushstatus/wedstrijd', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: JSON.stringify([...new Set(gezien.concat(W.map(w => wedSleutel(w, teamId))))].slice(-200)) }, tijd: { timestampValue: new Date().toISOString() } } }) });
  if (!b.ok) { console.log('Bewaren wat verstuurd is lukt niet: HTTP ' + b.status); process.exitCode = 1; }
}
