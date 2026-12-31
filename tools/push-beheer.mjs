// Pushmeldingen voor de beheerder en de inzenders van suggesties (december 2026). Draait via .github/workflows/push-beheer.yml.
// 1. Beheerder: kijkt wat er nieuw is (suggestie, trainer-verzoek, nieuw account, met de club gedeelde oefening) en stuurt dat naar de
//    apparaten die in pushbeheer staan (Beheer > Overzicht > Meldingen > Toestaan). Wat al gemeld is, staat in pushstatus/beheer.
// 2. Inzender: als een suggestie van een apparaat in pushsug op Verwerkt (live) staat, krijgt dat apparaat één melding.
// 3. Speler, ouder of nieuwe trainer: één melding zodra de aanmelding is beoordeeld (knop in akkoord.js). 4. Teams: prikbord en ruilen.
// 5. Speler: een teamgenoot gaf een compliment na de training. 6. Wie van ons?: tellen om 16:00. 7. Duel: jij bent aan zet. 8. Live duel: kom nu spelen.
// Zelfde account en geheimen als tools/push-wedstrijd.mjs. Zonder de geheimen doet de taak niets.
import './verzender.mjs';
import webpush from 'web-push';
import { createHash } from 'node:crypto';
import '../dagvragen.js';
import '../duelstand.js';
import { stuurNaar, teamsVan, wachtVan, isNacht, uurNu, complimentenVoor, perDag, duelBerichten, liveBerichten, LIVE } from './push-hulp.mjs';
import { teamnamen } from './teamnamen.mjs';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const ROOT = 'projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const FS = 'https://firestore.googleapis.com/v1/' + ROOT;
const APPSLEUTEL = 'BE8cDM-_8_U_7GdVPNiNZHdyRiXRxMQN7eDxSiXLHmJK-sYoIwpMJvRqJ2OP8N2CgUrAJfQk5hRcMBvddPmhps0'; // zelfde als in push.js
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com';
const APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/';
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const PUBLIEK = schoon(process.env.PUSH_VAPID_PUBLIC), PRIV = schoon(process.env.PUSH_VAPID_PRIVATE), WW = process.env.PUSH_WACHTWOORD;
const PROEF = process.env.PROEF === '1';
if (!PRIV || !WW || !PUBLIEK) { console.log('Geheimen PUSH_VAPID_PRIVATE, PUSH_VAPID_PUBLIC en/of PUSH_WACHTWOORD ontbreken: niets verstuurd.'); process.exit(0); }
if (PUBLIEK !== APPSLEUTEL) console.log('LET OP: PUSH_VAPID_PUBLIC is niet gelijk aan de sleutel in push.js; meldingen zullen mislukken.');

const li = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet: ' + JSON.stringify(li.error || li).slice(0, 200)); process.exit(1); }
const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
webpush.setVapidDetails(APP, PUBLIEK, PRIV);

const v = f => f ? (f.stringValue ?? f.timestampValue ?? '') : '';
const id = d => d.name.split('/').pop();
const lijst = async pad => { const uit = []; let pt = ''; do {
  const r = await fetch(FS + '/' + pad + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H }), j = await r.json();
  if (j.error) throw new Error(pad + ': ' + j.error.message); uit.push(...(j.documents || [])); pt = j.nextPageToken || ''; } while (pt); return uit; };
// query: alleen documenten met een veld-voorwaarde (scheelt leesacties in de gratis database)
const vraag = async (verz, waar, limit = 300) => { const r = await fetch(FS.replace(/\/documents$/, '') + '/documents:runQuery', { method: 'POST', headers: H,
  body: JSON.stringify({ structuredQuery: { from: [{ collectionId: verz }], where: waar, limit } }) }), j = await r.json();
  if (!Array.isArray(j)) throw new Error(verz + ': ' + JSON.stringify(j).slice(0, 200)); return j.filter(x => x.document).map(x => x.document); };
const gelijk = (veld, w) => ({ fieldFilter: { field: { fieldPath: veld }, op: 'EQUAL', value: { stringValue: w } } });
const hash = s => createHash('sha1').update(String(s)).digest('hex').slice(0, 8);
const stuur = (sub, data, ttl) => stuurNaar(webpush, sub, data, ttl);
// wat gemeld is bewaren; lukt dat niet, dan zichtbaar maken (rode run), want dan komt dezelfde melding steeds opnieuw
const bewaar = async (naam, sleutels) => { const r = await fetch(FS + '/pushstatus/' + naam, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: JSON.stringify(sleutels.slice(-1500)) }, tijd: { timestampValue: new Date().toISOString() } } }) });
  if (!r.ok) throw new Error('pushstatus/' + naam + ' bewaren: HTTP ' + r.status); };
// elk deel apart: een fout in het ene deel houdt de andere meldingen niet tegen (de run wordt wel rood)
const deel = async (naam, f) => { try { await f(); } catch (e) { console.log(naam + ' mislukt: ' + e.message); process.exitCode = 1; } };

// TEST=1 (handmatig te starten): alleen een testmelding naar de apparaten van de beheerder, langs dezelfde weg als de echte
if (process.env.TEST === '1') {
  const uit = []; for (const d of await lijst('pushbeheer')) uit.push(await stuur(v(d.fields?.sub), { titel: 'Testmelding', tekst: 'Deze melding kwam via de echte weg. Zie je hem, dan werken de meldingen op dit toestel.', url: APP + '#meer', tag: 'test' }, 3600));
  console.log('Testmelding, resultaat per account: ' + (uit.join(', ') || 'geen apparaten')); process.exit(0);
}

// voorstellen van Claude: open pull requests met '<!-- suggestie: id -->' in de beschrijving (zie suggestie.js, Voorstel klaar)
async function openVoorstellen() {
  try {
    const h = { Accept: 'application/vnd.github+json', 'User-Agent': 'vvw-push-beheer', ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}) };
    const r = await fetch('https://api.github.com/repos/' + (process.env.GITHUB_REPOSITORY || 'Bruggink64/VolleybalWoudenbergAPP') + '/pulls?state=open&per_page=50', { headers: h });
    if (!r.ok) { console.log('Voorstellen ophalen lukt niet: HTTP ' + r.status); return null; }
    return (await r.json()).map(p => ({ sid: (/<!--\s*suggestie:\s*([\w-]+)\s*-->/.exec(p.body || '') || [])[1], sha: p.head.sha.slice(0, 8), nr: p.number })).filter(x => x.sid);
  } catch (e) { console.log('Voorstellen ophalen lukt niet: ' + e.message); return null; }
}

// ---------- 0. namenlijst per team voor teamgenoten (tools/teamnamen.mjs) ----------
if (!PROEF) await deel('Teamnamen', async () => { const n = await teamnamen({ FS, H, lijst }); if (n !== null) console.log('Teamnamen: ' + n + ' bijgewerkt'); });

// ---------- 1. beheerder ----------
await deel('Beheer', async () => {
  const [sug, club, aanm, abo, st, spl, tra, rollen, voorstellen] = await Promise.all([
    vraag('suggesties', gelijk('status', 'nieuw')), vraag('cluboefeningen', gelijk('status', 'nieuw')), lijst('aanmeldingen'), lijst('pushbeheer'),
    fetch(FS + '/pushstatus/beheer', { headers: H }).then(r => r.json()),
    vraag('teamspeler', gelijk('status', 'nieuw')), lijst('pushtrainer'), lijst('rollen'), openVoorstellen()]);
  const nu = new Map(); // sleutel -> beschrijving
  sug.forEach(d => nu.set('s:' + id(d), { soort: 's', t: v(d.fields?.oefening) || 'Algemeen' }));
  club.forEach(d => nu.set('c:' + id(d), { soort: 'c', t: v(d.fields?.naam) }));
  // aanmeldingen van spelers en ouders die akkoord van een trainer of de beheerder nodig hebben (status nieuw)
  spl.forEach(d => { const f = d.fields || {}, ouder = v(f.rol) === 'ouder';
    nu.set('p:' + id(d), { soort: 'p', ouder, team: v(f.team), teamnaam: v(f.teamnaam) || v(f.team), t: (v(f.naam) || 'iemand') + (ouder && v(f.kind) ? ' (ouder van ' + v(f.kind) + ')' : '') }); });
  // voorstel klaar: een open pull request voor een goedgekeurde suggestie wacht op Live zetten of Aanpassing doorgeven
  if (voorstellen) for (const x of voorstellen) {
    const rs = await fetch(FS + '/suggesties/' + encodeURIComponent(x.sid), { headers: H }); if (!rs.ok) continue;
    const f = (await rs.json()).fields || {}, stat = v(f.status); if (stat !== 'goedgekeurd' && stat !== 'aanpassen') continue;
    nu.set('v:' + x.sid + ':' + x.sha, { soort: 'v', t: v(f.oefening) || 'Algemeen' });
  }
  // uitnodiging niet afgerond: ingelogd met een uitnodigingslink maar nog geen trainer (beheerders zelf tellen niet mee)
  const off = new Set(rollen.filter(d => d.fields?.officieel?.booleanValue === true).map(id)), beh = new Set(abo.map(id));
  aanm.forEach(d => { const f = d.fields || {}, u = id(d), code = v(f.code); if (code && !off.has(u) && !beh.has(u)) nu.set('u:' + u + ':' + code.slice(0, 8), { soort: 'u', t: v(f.naam) || v(f.email) || 'iemand', bezig: Date.parse(v(f.tijd)) > Date.now() - 30 * 60e3 }); });
  aanm.forEach(d => { const u = id(d), f = d.fields || {}, naam = v(f.naam) || v(f.email) || 'iemand';
    nu.set('a:' + u, { soort: 'a', t: naam });
    const tv = v(f.trainer); if (tv) { let teams = tv; try { teams = JSON.parse(tv).join(', '); } catch (e) {} nu.set('t:' + u + ':' + hash(tv), { soort: 't', t: naam + ' (' + teams + ')' }); } });
  const eerste = !st.fields?.gezien; // eerste keer: alles wat er al is telt als gezien, anders volgt een lawine
  let gezien = new Set(); try { gezien = new Set(JSON.parse(v(st.fields?.gezien) || '[]')); } catch (e) {}
  // net ingelogd met een uitnodiging: een half uur de tijd om hem af te ronden, anders komt de melding terwijl iemand nog bezig is
  for (const [k, x] of nu) if (x.bezig && !gezien.has(k)) nu.delete(k);
  const nieuw = eerste ? [] : [...nu].filter(([k]) => !gezien.has(k));
  console.log('Beheer: ' + nu.size + ' openstaand/bekend, nieuw: ' + nieuw.length + (eerste ? ' (eerste run: alles als gezien gemarkeerd)' : '') + ', apparaten: ' + abo.length);
  let klaar = true;
  if (nieuw.length && abo.length) {
    const per = s => nieuw.filter(([, x]) => x.soort === s).map(([, x]) => x.t);
    const S = per('s'), T = per('t'), A = per('a'), C = per('c'), P = per('p'), V = per('v'), U = per('u'), delen = [];
    if (V.length) delen.push(V.length === 1 ? 'Voorstel klaar om te bekijken: ' + V[0] : V.length + ' voorstellen klaar om te bekijken');
    if (S.length) delen.push(S.length === 1 ? 'Nieuwe suggestie: ' + S[0] : S.length + ' nieuwe suggesties');
    if (T.length) delen.push(T.length === 1 ? 'Trainer-verzoek van ' + T[0] : T.length + ' trainer-verzoeken');
    if (P.length) delen.push(P.length === 1 ? 'Aanmelding wacht op akkoord: ' + P[0] + ' bij ' + nieuw.find(([, x]) => x.soort === 'p')[1].teamnaam : P.length + ' aanmeldingen van spelers of ouders wachten op akkoord');
    if (C.length) delen.push(C.length === 1 ? 'Oefening gedeeld met de club: ' + C[0] : C.length + ' oefeningen gedeeld met de club');
    if (U.length) delen.push(U.length === 1 ? 'Uitnodiging niet afgerond: ' + U[0] : U.length + ' uitnodigingen niet afgerond');
    if (A.length) delen.push(A.length === 1 ? 'Nieuw account: ' + A[0] : A.length + ' nieuwe accounts');
    const data = { titel: 'VolleybalApp: er is iets nieuw', tekst: delen.join(' · ').slice(0, 220), url: APP + '#beheer', tag: 'beheer' };
    if (PROEF) console.log('PROEF zou sturen: ' + data.tekst);
    else { let ok = 0, fout = 0;
      for (const d of abo) { const r = await stuur(v(d.fields?.sub), data, 12 * 3600);
        if (r === true) ok++; else if (r === 'weg') await fetch(FS + '/pushbeheer/' + id(d), { method: 'DELETE', headers: H }); else fout++; }
      console.log('Beheer verstuurd: ' + ok + ', mislukt: ' + fout);
      klaar = ok > 0 || fout === 0; } // alleen opnieuw proberen als alles mislukte
  }
  // trainers: een melding voor nieuwe aanmeldingen van spelers en ouders bij hun eigen team(s). De teams komen uit rollen/<uid>
  // (officiële trainer, door de beheerder of een uitnodiging), niet uit het abonnement zelf. Beheerders met een beheer-abonnement krijgen het al hierboven.
  const nieuwP = nieuw.filter(([, x]) => x.soort === 'p').map(([, x]) => x);
  if (nieuwP.length && tra.length) {
    const beheerUid = new Set(abo.map(id)); let ok = 0, fout = 0;
    for (const d of tra) {
      if (beheerUid.has(id(d))) continue;
      const r = await fetch(FS + '/rollen/' + id(d), { headers: H }), j = await r.json();
      if (!r.ok) continue;
      const mijn = new Set((j.fields?.teams?.arrayValue?.values || []).map(x => x.stringValue));
      if (j.fields?.officieel?.booleanValue !== true) continue;
      const eigen = nieuwP.filter(x => mijn.has(x.team)); if (!eigen.length) continue;
      const teams = [...new Set(eigen.map(x => x.teamnaam))].join(', ');
      const data = { titel: 'Aanmelding voor ' + teams, tekst: (eigen.length === 1 ? eigen[0].t + ' wacht op jouw akkoord' : eigen.length + ' aanmeldingen wachten op jouw akkoord').slice(0, 200), url: APP + '#teambeheer', tag: 'aanmelding' };
      if (PROEF) { console.log('PROEF zou trainer melden: ' + data.titel + ' - ' + data.tekst); continue; }
      const res = await stuur(v(d.fields?.sub), data, 12 * 3600);
      if (res === true) ok++; else if (res === 'weg') await fetch(FS + '/pushtrainer/' + id(d), { method: 'DELETE', headers: H }); else fout++;
    }
    console.log('Trainers verstuurd: ' + ok + ', mislukt: ' + fout);
  }
  // wat bekend is bewaren; alleen sleutels van nu (afgehandelde suggesties verdwijnen vanzelf), accounts blijven staan zolang ze bestaan
  if (!PROEF && klaar) await bewaar('beheer', [...nu.keys()]);
});

// ---------- 2. inzenders van suggesties ----------
await deel('Inzenders', async () => {
  const abo = await lijst('pushsug'); let ok = 0, weg = 0;
  for (const d of abo) {
    const sub = v(d.fields?.sub), ids = (d.fields?.ids?.arrayValue?.values || []).map(x => x.stringValue), rest = [], klaar = [];
    const tijd = Date.parse(v(d.fields?.tijd));
    if (!isNaN(tijd) && Date.now() - tijd > 120 * 864e5) { if (!PROEF) await fetch(FS + '/pushsug/' + id(d), { method: 'DELETE', headers: H }); weg++; continue; }
    for (const sid of ids) {
      const r = await fetch(FS + '/suggesties/' + encodeURIComponent(sid), { headers: H });
      if (r.status === 404) continue; // verwijderd: niet meer volgen
      const j = await r.json(), status = v(j.fields?.status);
      if (status === 'verwerkt') klaar.push({ sid, t: v(j.fields?.oefening) }); else if (status === 'afgewezen') continue; else rest.push(sid);
    }
    let gelukt = true, weggehaald = false;
    for (const k of klaar) {
      const data = { titel: 'Je suggestie staat live!', tekst: (k.t ? '"' + k.t.slice(0, 60) + '" is nu live in de app. Bedankt!' : 'Je suggestie is nu live in de app. Bedankt!'), url: APP, tag: 'sug-' + k.sid };
      if (PROEF) { console.log('PROEF zou inzender melden: ' + data.tekst); continue; }
      const res = await stuur(sub, data, 3 * 864e5);
      if (res === 'weg') { weggehaald = true; break; } if (res !== true) { gelukt = false; rest.push(k.sid); } else ok++;
    }
    if (PROEF) continue;
    if (weggehaald || !rest.length) { await fetch(FS + '/pushsug/' + id(d), { method: 'DELETE', headers: H }); weg++; }
    else if (rest.length !== ids.length || !gelukt) await fetch(FS + '/pushsug/' + id(d) + '?updateMask.fieldPaths=ids', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { ids: { arrayValue: { values: rest.map(x => ({ stringValue: x })) } } } }) });
  }
  console.log('Inzenders: ' + abo.length + ' apparaten, verstuurd: ' + ok + ', opgeruimd: ' + weg);
});

// ---------- 3. akkoord op je aanmelding (akkoord.js, push.js akkoordAan) ----------
// Een apparaat dat wacht heeft '<team>?' (speler, ouder) of '<team>?t' (trainer) in teams, met het account in acc. Per wachtend
// apparaat lezen we alleen de eigen aanmelding of rol. Wat al gemeld is: pushstatus/akkoord; de app haalt het wachten weg zodra
// iemand hem opent. 's Nachts niet, net als bij de teams.
let aboNu; const pushabo = () => aboNu ??= lijst('pushabo');
if (!isNacht(Date.now()) || PROEF) await deel('Akkoord', async () => {
  const wie = (await pushabo()).map(d => ({ d, acc: v(d.fields?.acc), W: wachtVan((d.fields?.teams?.arrayValue?.values || []).map(x => x.stringValue || '')) }))
    .filter(x => x.W.length && /^[A-Za-z0-9]{1,128}$/.test(x.acc));
  const st = await fetch(FS + '/pushstatus/akkoord', { headers: H }).then(r => r.json());
  let gezien = []; try { gezien = JSON.parse(v(st.fields?.gezien) || '[]'); } catch (e) {}
  const lees = async pad => { const r = await fetch(FS + '/' + pad, { headers: H }); if (r.status === 404) return {}; if (!r.ok) throw new Error(pad.split('/')[0] + ': HTTP ' + r.status); return (await r.json()).fields || {}; };
  const houd = []; let ok = 0, fout = 0;
  for (const { d, acc, W } of wie) for (const { team, trainer } of W) {
    const basis = id(d) + ':' + team + (trainer ? '?t' : '') + ':';
    if (gezien.includes(basis + 'ok')) { houd.push(basis + 'ok'); continue; }
    let status = '', naam = team.toUpperCase();
    if (trainer) { const f = await lees('rollen/' + acc), i = (f.teams?.arrayValue?.values || []).findIndex(x => x.stringValue === team);
      if (f.officieel?.booleanValue === true && i >= 0) { status = 'ok'; try { naam = JSON.parse(v(f.teamnamen))[i] || naam; } catch (e) {} } }
    else { const f = await lees('teamspeler/' + team + '_' + acc); status = v(f.status); naam = v(f.teamnaam) || naam; }
    if (status !== 'ok' && status !== 'nee') continue;
    if (gezien.includes(basis + status)) { houd.push(basis + status); continue; }
    const data = status === 'ok' ? { titel: 'Je hoort bij ' + naam + '!', tekst: (trainer ? 'De beheerder heeft je trainer gemaakt.' : 'Er is akkoord op je aanmelding.') + ' Tik om je team te openen.', url: APP + '#mijn', tag: 'akkoord-' + team }
      : { titel: 'Je aanmelding bij ' + naam, tekst: 'Er is geen akkoord gegeven. Klopt dat niet? Vraag het je trainer.', url: APP + '#mijn', tag: 'akkoord-' + team };
    if (PROEF) { console.log('PROEF zou apparaat ' + id(d).slice(0, 6) + ' melden: ' + data.titel); continue; }
    const r = await stuur(v(d.fields?.sub), data, 24 * 3600);
    if (r === true) { ok++; houd.push(basis + status); }
    else if (r === 'weg') { await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); break; }
    else fout++; // volgende keer opnieuw
  }
  console.log('Akkoord: ' + wie.length + ' apparaten wachten, verstuurd: ' + ok + ', mislukt: ' + fout);
  if (!PROEF && JSON.stringify(houd) !== JSON.stringify(gezien)) await bewaar('akkoord', houd);
});

// ---------- 4. teams: prikbord en aangeboden rij- en wasbeurten (1.54, rooster.js) ----------
// Prikbord: een trainer plaatst bij Mijn een bericht met "Pushmelding sturen" aan (spelersinfo/<team>, veld prik, m = melding).
// Rij- en wasbeurt: een ouder biedt zijn beurt aan (teamhulp, ruil = true); een andere ouder kan hem overnemen.
// Alleen naar apparaten in pushabo die dat team volgen en die melding aan hebben (keuze prik of rij). Wat al gemeld is: pushstatus/teams.
// 's Nachts (23:00-7:00) niet: de eerste start daarna haalt het in.
if (!isNacht(Date.now()) || PROEF) await deel('Teams', async () => {
  const [info, ruil, abo, st] = await Promise.all([lijst('spelersinfo'),
    vraag('teamhulp', { fieldFilter: { field: { fieldPath: 'ruil' }, op: 'EQUAL', value: { booleanValue: true } } }),
    pushabo(), fetch(FS + '/pushstatus/teams', { headers: H }).then(r => r.json())]);
  const TZ = { timeZone: 'Europe/Amsterdam' }, vandaag = new Date().toLocaleDateString('sv-SE', TZ), grens = Date.now() - 2 * 864e5;
  const dag = w => { const d = new Date(w + 'T12:00:00Z'); return isNaN(d) ? w : d.toLocaleDateString('nl-NL', { ...TZ, weekday: 'long', day: 'numeric', month: 'long' }); };
  const namen = {}, nu = new Map();
  info.forEach(d => { const team = id(d), naam = v(d.fields?.naam) || team.toUpperCase(); namen[team] = naam;
    let P = []; try { P = JSON.parse(v(d.fields?.prik) || '[]'); } catch (e) {}
    (Array.isArray(P) ? P : []).forEach(x => { if (!x || !x.i || !x.m || !(x.t > grens)) return;
      nu.set('p:' + team + ':' + x.i, { team, soort: 'prik', titel: 'Bericht voor ' + naam, tekst: String(x.x || '').slice(0, 180) }); }); });
  ruil.forEach(d => { const f = d.fields || {}, team = v(f.team), w = v(f.w), rij = v(f.soort) === 'rij'; if (!team || !w || w < vandaag) return;
    nu.set('r:' + id(d) + ':' + hash(v(f.tijd)), { team, soort: 'rij', titel: (rij ? 'Rijden' : 'Wassen') + ' bij ' + (namen[team] || team.toUpperCase()) + ' aangeboden',
      tekst: (v(f.naam) || 'Iemand') + ' kan ' + dag(w) + ' niet ' + (rij ? 'rijden' : 'wassen') + '. Kun jij het overnemen? Kijk bij Mijn.' }); });
  const eerste = !st.fields?.gezien;
  let gezien = new Set(); try { gezien = new Set(JSON.parse(v(st.fields?.gezien) || '[]')); } catch (e) {}
  const nieuw = eerste ? [] : [...nu].filter(([k]) => !gezien.has(k)).map(([, x]) => x);
  console.log('Teams: ' + nu.size + ' berichten/aanbiedingen, nieuw: ' + nieuw.length + (eerste ? ' (eerste run: alles als gezien gemarkeerd)' : ''));
  let ok = 0, fout = 0, weg = 0, klaar = true;
  if (nieuw.length) for (const d of abo) {
    const f = d.fields || {}, teams = teamsVan((f.teams?.arrayValue?.values || []).map(x => x.stringValue));
    const keuze = f.keuze ? (f.keuze.arrayValue?.values || []).map(x => x.stringValue) : ['wed'];
    const voor = nieuw.filter(x => teams.includes(x.team) && keuze.includes(x.soort)); if (!voor.length) continue;
    const data = voor.length === 1 ? { titel: voor[0].titel, tekst: voor[0].tekst, url: APP + '#mijn', tag: 'team-' + voor[0].soort }
      : { titel: 'Nieuws van je team', tekst: voor.map(x => x.titel).join(' · ').slice(0, 200), url: APP + '#mijn', tag: 'team' };
    if (PROEF) { console.log('PROEF zou apparaat ' + id(d).slice(0, 6) + ' melden: ' + data.titel + ' - ' + data.tekst); continue; }
    const r = await stuur(v(f.sub), data, 12 * 3600);
    if (r === true) ok++; else if (r === 'weg') { await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); weg++; } else fout++;
  }
  if (nieuw.length) { console.log('Teams verstuurd: ' + ok + ', verlopen opgeruimd: ' + weg + ', mislukt: ' + fout); klaar = ok > 0 || fout === 0; }
  if (!PROEF && klaar) await bewaar('teams', [...nu.keys()]);
});

// ---------- 5. complimenten na de training (december 2026, teamgenoot.js) ----------
// Een speler gaf een teamgenoot een compliment (compliment/<team>_<ev>_<gever>). Alleen de toestellen van de ontvanger (acc in pushabo) die
// Complimenten aan hebben (keuze cmp) krijgen een melding, zonder naam of tekst: op een vergrendeld scherm kan iedereen meelezen.
// Hooguit twee dagen terug, en 's nachts niet: de eerste start daarna haalt het in. Wat al gemeld is: pushstatus/compliment.
if (!isNacht(Date.now()) || PROEF) await deel('Complimenten', async () => {
  let docs; try { docs = await vraag('compliment', { fieldFilter: { field: { fieldPath: 'tijd' }, op: 'GREATER_THAN', value: { timestampValue: new Date(Date.now() - 2 * 864e5).toISOString() } } }); }
  catch (e) { if (/PERMISSION_DENIED/.test(e.message)) { console.log('Complimenten: de regels hiervoor staan nog niet aan.'); return; } throw e; }
  if (!docs.length) { console.log('Complimenten: geen'); return; }
  const st = await fetch(FS + '/pushstatus/compliment', { headers: H }); if (!st.ok && st.status !== 404) throw new Error('pushstatus/compliment lezen: HTTP ' + st.status);
  let gezien = []; try { gezien = JSON.parse(v((await st.json()).fields?.gezien) || '[]'); } catch (e) {}
  const P = complimentenVoor(docs.filter(d => !gezien.includes(id(d))), (await pushabo()).map(d => ({ d, acc: v(d.fields?.acc), keuze: (d.fields?.keuze?.arrayValue?.values || []).map(x => x.stringValue) })));
  const mis = new Set(); let ok = 0, fout = 0;
  for (const { d, L } of P) {
    const data = { titel: L.length === 1 ? 'Je kreeg een compliment' : 'Je kreeg ' + L.length + ' complimenten', tekst: 'Van ' + (L.length === 1 ? 'een teamgenoot' : 'je teamgenoten') + ', na de training. Tik om te lezen.', url: APP + '#mijn', tag: 'compliment' };
    if (PROEF) { console.log('PROEF zou apparaat ' + id(d).slice(0, 6) + ' melden: ' + data.titel); continue; }
    const r = await stuur(v(d.fields?.sub), data, 24 * 3600);
    if (r === true) ok++; else if (r === 'weg') await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); else { fout++; L.forEach(x => mis.add(id(x))); }
  }
  console.log('Complimenten: ' + docs.length + ' in twee dagen, verstuurd: ' + ok + ', mislukt: ' + fout);
  // mislukt: volgende keer opnieuw; de rest is klaar, ook als de ontvanger de melding niet aan heeft
  const nu = docs.map(id).filter(x => !mis.has(x));
  if (!PROEF && JSON.stringify(nu) !== JSON.stringify(gezien)) await bewaar('compliment', nu);
});

// ---------- 6 en 7: hooguit één melding per toestel per dag (samen met tools/push-kans.mjs) ----------
const status = async naam => { const r = await fetch(FS + '/pushstatus/' + naam, { headers: H }); if (!r.ok && r.status !== 404) throw new Error('pushstatus/' + naam + ' lezen: HTTP ' + r.status); return r.ok ? v((await r.json()).fields?.gezien) : ''; };
let dagboek = null; const perdag = async () => dagboek || (dagboek = perDag(await status('perdag'), Date.now()));
const bewaarDag = async () => { const r = await fetch(FS + '/pushstatus/perdag', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: dagboek.json() }, tijd: { timestampValue: new Date().toISOString() } } }) }); if (!r.ok) throw new Error('pushstatus/perdag bewaren: HTTP ' + r.status); };
const keuzeVan = d => (d.fields?.keuze?.arrayValue?.values || []).map(x => x.stringValue);
const wacht = e => { if (/PERMISSION_DENIED/.test(e.message)) return true; throw e; };

// ---------- 6. Wie van ons? (december 2026, dagvraag.js) ----------
// Om 16:00 begint een nieuwe ronde. Dan telt deze taak de stemmen van de vorige, bewaart per team alleen wie het werd en hoeveel spelers
// stemden, en wist alle stemmen. In het logboek komen nooit namen: dat is openbaar op GitHub.
const Q = globalThis.vvwDagvragen, ronde = Q.ronde(Date.now());
if (PROEF || (uurNu(Date.now()) >= 16 && !isNacht(Date.now()))) await deel('Wie van ons?', async () => {
  if (!PROEF && JSON.parse((await status('wvo')) || '[]')[0] === ronde) return;
  let S; try { S = await vraag('wvo', { fieldFilter: { field: { fieldPath: 'd' }, op: 'LESS_THAN', value: { stringValue: ronde } } }, 2000); } catch (e) { if (wacht(e)) { console.log('Wie van ons?: de regels hiervoor staan nog niet aan.'); return; } }
  const [NL, IL] = await Promise.all([lijst('teamnamen'), lijst('wvoteam')]), vorige = Q.erbij(ronde, -1);
  const namen = {}, inst = {}, uit = {}; NL.forEach(d => { try { namen[id(d)] = JSON.parse(v(d.fields?.l)).filter(a => !a.k).map(a => a.n); } catch (e) {} }); IL.forEach(d => { inst[id(d)] = d.fields?.aan?.booleanValue; });
  const doet = t => Q.magTeam(t, inst[t]) && new Set(namen[t] || []).size >= Q.MIN;
  for (const t of new Set(S.map(d => v(d.fields?.team)))) {
    const r = Q.telling(S.filter(d => v(d.fields?.team) === t && v(d.fields?.d) === vorige).map(d => ({ s: v(d.fields?.s), q: v(d.fields?.q) })), namen[t] || []); if (!r) continue;
    uit[t] = r; if (PROEF) continue;
    const w = await fetch(FS + '/wvouitslag/' + t + '_' + vorige, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { team: { stringValue: t }, d: { stringValue: vorige }, q: { stringValue: r.q }, s: { stringValue: r.s }, n: { integerValue: String(r.n) }, tijd: { timestampValue: new Date().toISOString() } } }) });
    if (!w.ok) throw new Error('uitslag bewaren: HTTP ' + w.status);
  }
  console.log('Wie van ons?: ' + S.length + ' stemmen, uitslag voor ' + Object.keys(uit).length + ' teams');
  if (PROEF) return;
  for (const d of S) await fetch(FS + '/wvo/' + id(d), { method: 'DELETE', headers: H });
  await bewaar('wvo', [ronde]); // eerst bewaren: gaat er daarna iets mis, dan komt er liever een dag geen melding dan twee keer dezelfde
  const P = await perdag(), vr = Q.voor(ronde)[1]; let ok = 0, fout = 0;
  for (const d of await pushabo()) {
    if (!keuzeVan(d).includes('wvo') || !P.mag(id(d))) continue;
    const t = teamsVan((d.fields?.teams?.arrayValue?.values || []).map(x => x.stringValue || '')).filter(doet).sort((a, b) => !!uit[b] - !!uit[a])[0]; if (!t) continue;
    const r = await stuur(v(d.fields?.sub), { titel: uit[t] ? 'Het team heeft gekozen' : 'Wie van ons?', tekst: uit[t] ? Q.tekst(uit[t].q) + ' Het is bekend, en er is een nieuwe vraag.' : vr, url: APP + '#mijn', tag: 'wvo' }, 6 * 3600);
    if (r === true) { ok++; P.kreeg(id(d)); } else if (r === 'weg') await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); else fout++;
  }
  if (ok) await bewaarDag(); console.log('Wie van ons? verstuurd: ' + ok + ', mislukt: ' + fout);
});

// ---------- 7. Net-duik-duel (december 2026, duel.js) ----------
// Wie aan zet is, krijgt één melding per beurt. Kreeg het toestel vandaag al iets, dan komt hij de volgende ochtend: er is 48 uur de tijd.
if (PROEF || !isNacht(Date.now())) await deel('Duel', async () => {
  let L; try { L = await vraag('duel', { fieldFilter: { field: { fieldPath: 'tijd' }, op: 'GREATER_THAN', value: { timestampValue: new Date(Date.now() - 48 * 36e5).toISOString() } } }); } catch (e) { if (wacht(e)) { console.log('Duel: de regels hiervoor staan nog niet aan.'); return; } }
  if (!L.length) { console.log('Duel: geen'); return; }
  const g = f => +(f?.integerValue || 0), D = L.map(d => { const f = d.fields || {}; return { id: id(d), a: v(f.a), b: v(f.b), an: v(f.an), bn: v(f.bn), s: (f.s?.arrayValue?.values || []).map(g), pa: g(f.pa), pb: g(f.pb), t: Date.parse(v(f.tijd)) }; });
  let gezien = []; try { gezien = JSON.parse((await status('duel')) || '[]'); } catch (e) {}
  const B = duelBerichten(globalThis.vvwDuelstand, D, Date.now()), abo = (await pushabo()).filter(d => keuzeVan(d).includes('duel')), P = await perdag(), klaar = [];
  let ok = 0, fout = 0, later = 0;
  for (const b of B) {
    if (gezien.includes(b.sleutel)) { klaar.push(b.sleutel); continue; }
    let over = false;
    for (const d of abo.filter(d => v(d.fields?.acc) === b.uid)) {
      if (!P.mag(id(d))) { over = true; later++; continue; } if (PROEF) { ok++; continue; }
      const r = await stuur(v(d.fields?.sub), { titel: b.titel, tekst: b.tekst, url: APP + '#mijn', tag: 'duel' }, 12 * 3600);
      if (r === true) { ok++; P.kreeg(id(d)); } else if (r === 'weg') await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); else { fout++; over = true; }
    }
    if (!over) klaar.push(b.sleutel);
  }
  console.log((PROEF ? 'PROEF ' : '') + 'Duel: ' + L.length + ' bezig, verstuurd: ' + ok + ', mislukt: ' + fout + ', morgen: ' + later); if (PROEF) return;
  if (ok) await bewaarDag(); if (JSON.stringify(klaar) !== JSON.stringify(gezien)) await bewaar('duel', klaar);
});

// ---------- 8. live Net-duik-duel (december 2026, live.js) ----------
if (PROEF || !isNacht(Date.now())) await deel('Live duel', async () => {
  let L; try { L = await vraag('liveduel', { fieldFilter: { field: { fieldPath: 'tijd' }, op: 'GREATER_THAN', value: { timestampValue: new Date(Date.now() - LIVE).toISOString() } } }); } catch (e) { if (wacht(e)) { console.log('Live duel: de regels hiervoor staan nog niet aan.'); return; } }
  if (!L.length) { console.log('Live duel: geen'); return; }
  let oud = []; try { oud = JSON.parse((await status('live')) || '[]'); } catch (e) {}
  const { B, gezien } = liveBerichten(L.map(d => ({ a: v(d.fields?.a), b: v(d.fields?.b), an: v(d.fields?.an), t: Date.parse(v(d.fields?.tijd)) })), oud, Date.now());
  if (!PROEF && B.length) await bewaar('live', gezien.concat(B.map(b => b.sleutel))); // eerst bewaren: liever één melding te weinig dan steeds dezelfde
  let ok = 0, fout = 0;
  for (const b of B) for (const d of (await pushabo()).filter(d => keuzeVan(d).includes('duel') && v(d.fields?.acc) === b.uid)) {
    if (PROEF) { ok++; continue; }
    const r = await stuur(v(d.fields?.sub), { titel: b.titel, tekst: b.tekst, url: APP + '#mijn', tag: 'live' }, b.ttl);
    if (r === true) ok++; else if (r === 'weg') await fetch(FS + '/pushabo/' + id(d), { method: 'DELETE', headers: H }); else fout++;
  }
  console.log((PROEF ? 'PROEF ' : '') + 'Live duel: ' + L.length + ' uitnodigingen, verstuurd: ' + ok + ', mislukt: ' + fout);
});
