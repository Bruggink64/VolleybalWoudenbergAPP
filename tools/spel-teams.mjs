// Teamscores en recordmelding van het minispel Net-duik (december 2026). Draait elk uur via .github/workflows/spel-teams.yml.
// 1. Leest alle scores (spelscores) en rekent per team uit: totaal (som van de beste scores ooit), weektotaal (som van de beste scores
//    van deze week, een week begint elke maandag 00:00 UTC), aantal spelers en het teamrecord. Schrijft dat naar spelteams/<team>.
// 2. Is het teamrecord hoger dan de vorige keer (en bestond het team al, dus niet bij de eerste meting), dan krijgt elk apparaat dat in
//    pushspel dat team volgt één lichte melding. Alleen de voornaam van de recordhouder gaat mee, nooit een e-mail.
// Zelfde account en geheimen als tools/push-wedstrijd.mjs. Zonder de geheimen doet de taak niets. PROEF=1: alleen tonen, niets schrijven of sturen.
import webpush from 'web-push';
import { stuurNaar } from './push-hulp.mjs';
import { GITHUB } from './verzender.mjs';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const ROOT = 'projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const FS = 'https://firestore.googleapis.com/v1/' + ROOT;
const APPSLEUTEL = 'BE8cDM-_8_U_7GdVPNiNZHdyRiXRxMQN7eDxSiXLHmJK-sYoIwpMJvRqJ2OP8N2CgUrAJfQk5hRcMBvddPmhps0'; // zelfde als in push.js
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com';
const APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/';
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const PUBLIEK = schoon(process.env.PUSH_VAPID_PUBLIC), PRIV = schoon(process.env.PUSH_VAPID_PRIVATE), WW = process.env.PUSH_WACHTWOORD;
const PROEF = process.env.PROEF === '1';
if (!PRIV || !WW || !PUBLIEK) { console.log('Geheimen PUSH_VAPID_PRIVATE, PUSH_VAPID_PUBLIC en/of PUSH_WACHTWOORD ontbreken: niets gedaan.'); process.exit(0); }
if (PUBLIEK !== APPSLEUTEL) console.log('LET OP: PUSH_VAPID_PUBLIC is niet gelijk aan de sleutel in push.js; meldingen zullen mislukken.');

const li = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet: ' + JSON.stringify(li.error || li).slice(0, 200)); process.exit(1); }
const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
webpush.setVapidDetails(APP, PUBLIEK, PRIV);
const s = v => ({ stringValue: String(v) }), n = v => ({ integerValue: String(v) });
const get = (d, k) => { const f = (d.fields || {})[k]; return f ? (f.stringValue ?? f.integerValue ?? '') : ''; };
const lijst = async pad => { const uit = []; let pt = ''; do {
  const r = await fetch(FS + '/' + pad + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H }), j = await r.json();
  if (j.error) throw new Error(pad + ': ' + j.error.message); uit.push(...(j.documents || [])); pt = j.nextPageToken || ''; } while (pt); return uit; };
const WK = Math.floor((Date.now() - 345600000) / 604800000); // zelfde som als spelWeek() in tools/firestore.rules

// 1. teamscores
const scores = await lijst('spelscores'), namen = {};
(await lijst('teamspeler')).forEach(d => { const t = get(d, 'team'), nm = get(d, 'teamnaam'); if (t && nm && !namen[t]) namen[t] = nm; });
const T = {};
scores.forEach(d => { const t = get(d, 'team'), sc = +get(d, 'score') || 0, ws = +get(d, 'wk') === WK ? +get(d, 'wscore') || 0 : 0; if (!t || sc < 1) return;
  const x = T[t] = T[t] || { team: t, naam: namen[t] || t.toUpperCase(), totaal: 0, aantal: 0, wtotaal: 0, waantal: 0, rec: 0, recnaam: '' };
  x.totaal += sc; x.aantal++; if (ws > 0) { x.wtotaal += ws; x.waantal++; }
  if (sc > x.rec) { x.rec = sc; x.recnaam = get(d, 'naam'); } });
const oud = {}; (await lijst('spelteams')).forEach(d => { oud[d.name.split('/').pop()] = d; });
console.log('Scores: ' + scores.length + ', teams: ' + Object.keys(T).length);

// 2. schrijven en records bepalen
const records = [];
for (const t of Object.keys(T)) {
  const x = T[t], o = oud[t];
  if (o && x.rec > (+get(o, 'rec') || 0)) records.push(x);
  const gelijk = o && +get(o, 'totaal') === x.totaal && +get(o, 'aantal') === x.aantal && +get(o, 'wtotaal') === x.wtotaal && +get(o, 'waantal') === x.waantal && +get(o, 'rec') === x.rec && +get(o, 'wk') === WK && get(o, 'naam') === x.naam && get(o, 'recnaam') === x.recnaam;
  if (gelijk) continue;
  if (PROEF) { console.log('PROEF zou schrijven: ' + t + ' totaal ' + x.totaal + ' (' + x.aantal + '), week ' + x.wtotaal + ', record ' + x.rec); continue; }
  const r = await fetch(FS + '/spelteams/' + t, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { team: s(t), naam: s(x.naam), totaal: n(x.totaal), aantal: n(x.aantal), wtotaal: n(x.wtotaal), waantal: n(x.waantal), rec: n(x.rec), recnaam: s(x.recnaam), wk: n(WK), tijd: { timestampValue: new Date().toISOString() } } }) });
  if (!r.ok) console.log('Schrijven mislukt (' + t + '): ' + r.status + ' ' + (await r.text()).slice(0, 150));
}
// oude top-3 van 1.41.0 opruimen (Home leest nu spelclub)
if (oud._top && !PROEF) await fetch(FS + '/spelteams/_top', { method: 'DELETE', headers: H });
// teams zonder scores meer (bijv. na wissen): teamscore weghalen
for (const t of Object.keys(oud)) if (t !== '_top' && !T[t] && !PROEF) await fetch(FS + '/spelteams/' + t, { method: 'DELETE', headers: H });

// 3. melding bij een nieuw teamrecord
console.log('Nieuwe teamrecords: ' + records.length);
if (!records.length || !GITHUB) process.exit(0); // de melding zelf stuurt Cloudflare (tools/bezorger/bronnen.mjs, record)
const abo = (await lijst('pushspel')).map(d => ({ id: d.name.split('/').pop(), sub: get(d, 'sub'), teams: ((d.fields?.teams?.arrayValue?.values) || []).map(v => v.stringValue) }));
let ok = 0, weg = 0, fout = 0;
for (const a of abo) {
  const R = records.filter(x => a.teams.includes(x.team)); if (!R.length) continue;
  const x = R[0], data = { titel: 'Nieuw teamrecord bij ' + x.naam + '!', tekst: x.recnaam + ' haalde ' + x.rec + ' punten bij Net-duik. Kun jij dat verbreken?', tag: 'spelrecord', url: './' };
  if (PROEF) { console.log('PROEF zou melden aan ' + a.id.slice(0, 6) + ': ' + data.titel); continue; }
  const r = await stuurNaar(webpush, a.sub, data, 3600, { urgency: 'normal' });
  if (r === true) ok++; else if (r === 'weg') { await fetch(FS + '/pushspel/' + a.id, { method: 'DELETE', headers: H }); weg++; } else fout++;
}
console.log('Verstuurd: ' + ok + ', verlopen opgeruimd: ' + weg + ', mislukt: ' + fout);
