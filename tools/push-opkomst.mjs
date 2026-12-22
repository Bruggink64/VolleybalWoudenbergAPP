// Melding "Kom je naar de training?" (december 2026). Draait elk kwartier via .github/workflows/push-opkomst.yml.
// De trainer stelt bij Mijn > Trainingstijden per training in hoe lang van tevoren spelers (en ouders) een melding krijgen om hun
// opkomst in te vullen (spelersinfo/<team>, veld tt, per training o = minuten van tevoren, 0 = uit). Deze taak kijkt voor de komende
// trainingen of dat moment is aangebroken en stuurt dan een webpush naar de apparaten in pushabo die dat team volgen en de melding
// 'opk' aan hebben en die training nog niet hebben ingevuld (aanwezig/<team>_<ev>_<account>, account staat als acc in pushabo). Wat al verstuurd is staat in pushstatus/opkomst (zodat niets dubbel gaat). Tijden worden in Nederlandse tijd
// uitgerekend, dus zomer- en wintertijd gaan vanzelf goed. Een taak die later start dan gepland stuurt nog tot 3 uur na het moment
// (en nooit na het begin van de training); wie een melding instelt voor een moment dat al ruim voorbij is, krijgt hem dus niet nu.
// Zonder de geheimen doet de taak niets. Met PROEF=1 wordt alleen getoond wat er verstuurd zou worden.
import webpush from 'web-push';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const FS = 'https://firestore.googleapis.com/v1/projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const APPSLEUTEL = 'BE8cDM-_8_U_7GdVPNiNZHdyRiXRxMQN7eDxSiXLHmJK-sYoIwpMJvRqJ2OP8N2CgUrAJfQk5hRcMBvddPmhps0'; // zelfde als in push.js
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com';
const APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/';
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const PUBLIEK = schoon(process.env.PUSH_VAPID_PUBLIC), PRIV = schoon(process.env.PUSH_VAPID_PRIVATE), WW = process.env.PUSH_WACHTWOORD;
const PROEF = process.env.PROEF === '1';
const TZ = 'Europe/Amsterdam', TOEGESTAAN = [60, 180, 720, 1440, 2880], GRACE = 3 * 3600e3;
if (!PRIV || !WW || !PUBLIEK) { console.log('Geheimen PUSH_VAPID_PRIVATE, PUSH_VAPID_PUBLIC en/of PUSH_WACHTWOORD ontbreken: niets verstuurd.'); process.exit(0); }

// Nederlandse wandkloktijd (jaar, maand, dag, uur, minuut) -> milliseconden; werkt over zomer- en wintertijd heen
const delen = ms => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' })
  .formatToParts(new Date(ms)).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const wand = (j, m, d, u, mi) => { let t = Date.UTC(j, m - 1, d, u, mi);
  for (let i = 0; i < 2; i++) { const p = delen(t), g = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute); t -= g - Date.UTC(j, m - 1, d, u, mi); } return t; };
const dagNaam = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];

const li = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet: ' + JSON.stringify(li.error || li).slice(0, 200)); process.exit(1); }
const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
const v = f => f ? (f.stringValue ?? f.timestampValue ?? '') : '';
const id = d => d.name.split('/').pop();
const lijst = async pad => { const uit = []; let pt = ''; do {
  const j = await (await fetch(FS + '/' + pad + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H })).json();
  if (j.error) throw new Error(pad + ': ' + j.error.message); uit.push(...(j.documents || [])); pt = j.nextPageToken || ''; } while (pt); return uit; };

const nu = Date.now(), nuP = delen(nu);
const [info, st] = await Promise.all([lijst('spelersinfo'), fetch(FS + '/pushstatus/opkomst', { headers: H }).then(r => r.json())]);
let gezien = new Set(); try { gezien = new Set(JSON.parse(v(st.fields?.gezien) || '[]')); } catch (e) {}

// welke meldingen zijn nu aan de beurt?
const aanDeBeurt = new Map(); // sleutel -> {team, naam, start, zaal, veld}
for (const d of info) {
  const team = id(d); let T = []; try { T = JSON.parse(v(d.fields?.tt) || '[]'); } catch (e) {} if (!Array.isArray(T)) continue;
  for (const x of T) {
    const o = +x?.o; if (!TOEGESTAAN.includes(o) || !/^\d\d:\d\d$/.test(x.u || '') || !(x.d >= 0 && x.d <= 6)) continue;
    const [u, mi] = x.u.split(':').map(Number);
    for (let i = 0; i <= 4; i++) { // vandaag t/m 4 dagen vooruit (2 dagen van tevoren + ruimte)
      const dp = delen(nu + i * 864e5); if (WD[dp.weekday] !== x.d) continue;
      const start = wand(+dp.year, +dp.month, +dp.day, u, mi), moment = start - o * 60e3;
      if (nu < moment || nu - moment > GRACE || nu >= start) continue;
      aanDeBeurt.set(team + ':t' + dp.year + dp.month + dp.day + x.u.replace(':', '') + ':' + o, { team, ev: 't' + dp.year + dp.month + dp.day + x.u.replace(':', ''), naam: v(d.fields?.naam) || team.toUpperCase(), start, zaal: String(x.z || ''), veld: String(x.v || ''), dag: x.d });
    }
  }
}
const nieuw = [...aanDeBeurt].filter(([k]) => !gezien.has(k));
console.log('Opkomstmelding: ' + aanDeBeurt.size + ' aan de beurt, nog niet verstuurd: ' + nieuw.length + (PROEF ? ' (PROEF)' : ''));
if (!nieuw.length) process.exit(0);

if (PUBLIEK !== APPSLEUTEL) console.log('LET OP: PUSH_VAPID_PUBLIC is niet gelijk aan de sleutel in push.js; meldingen zullen mislukken.');
webpush.setVapidDetails(APP, PUBLIEK, PRIV);
const abo = await lijst('pushabo');
const uur = ms => new Date(ms).toLocaleTimeString('nl-NL', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const ingevuld = new Map();
const heeftIngevuld = async (team, ev, acc) => { const k = team + '_' + ev + '_' + acc; if (!ingevuld.has(k)) { const r = await fetch(FS + '/aanwezig/' + encodeURIComponent(k), { headers: H }); ingevuld.set(k, r.status === 200); if (r.status !== 200 && r.status !== 404) console.log('Aanwezig lezen mislukt: HTTP ' + r.status + ' (dan krijgt de speler de melding)'); } return ingevuld.get(k); };
let ok = 0, weg = 0, fout = 0, klaar = true;
for (const d of abo) {
  const f = d.fields || {}, teams = (f.teams?.arrayValue?.values || []).map(x => x.stringValue);
  const keuze = f.keuze ? (f.keuze.arrayValue?.values || []).map(x => x.stringValue) : ['wed'];
  if (!keuze.includes('opk')) continue;
  const acc = v(f.acc);
  let voor = nieuw.filter(([, x]) => teams.includes(x.team)).map(([, x]) => x);
  // wie deze training al heeft ingevuld (aanwezig ja of nee) krijgt geen melding; zonder bekend account (oud abonnement) wel
  if (acc) { const rest = []; for (const x of voor) if (!(await heeftIngevuld(x.team, x.ev, acc))) rest.push(x); voor = rest; }
  voor.sort((a, b) => a.start - b.start); if (!voor.length) continue;
  const e = voor[0], dagTxt = delen(e.start).day === nuP.day && delen(e.start).month === nuP.month ? 'Vandaag' : dagNaam[e.dag][0].toUpperCase() + dagNaam[e.dag].slice(1);
  const data = { titel: 'Kom je naar de training?', tekst: dagTxt + ' ' + uur(e.start) + ' · ' + e.naam + (e.zaal ? ' · ' + e.zaal : '') + (e.veld ? ' · ' + e.veld : '') + (voor.length > 1 ? ' (+' + (voor.length - 1) + ' andere)' : '') + '. Laat het even weten in de app.', url: APP + '#mijn', tag: 'opkomst-' + e.team };
  if (PROEF) { console.log('PROEF zou apparaat ' + id(d).slice(0, 6) + ' melden: ' + data.titel + ' - ' + data.tekst); continue; }
  try { await webpush.sendNotification(JSON.parse(v(f.sub)), JSON.stringify(data), { TTL: 3 * 3600 }); ok++; }
  catch (er) { if (er.statusCode === 404 || er.statusCode === 410) { await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); weg++; } else { fout++; console.log('Versturen mislukt (' + id(d).slice(0, 6) + '): ' + (er.statusCode || er.message)); } }
}
console.log('Verstuurd: ' + ok + ', verlopen opgeruimd: ' + weg + ', mislukt: ' + fout);
if (ok === 0 && fout > 0) klaar = false; // alles mislukt: volgende keer opnieuw proberen (binnen het uur van uitstel)
if (!PROEF && klaar) {
  const houd = [...new Set([...gezien, ...nieuw.map(([k]) => k)])].slice(-300);
  await fetch(FS + '/pushstatus/opkomst', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: JSON.stringify(houd) }, tijd: { timestampValue: new Date().toISOString() } } }) });
}
