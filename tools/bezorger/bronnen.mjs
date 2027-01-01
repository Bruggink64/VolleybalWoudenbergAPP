// Alle soorten meldingen (v2.0, fase 2): wat is er nieuw, en welk toestel krijgt het? Draait in de verzender (bezorger.mjs).
// Elke bron krijgt o: db (Firestore), haal (fetch met teller), nu, gezien(naam)/bewaar(naam, waarde) (wat al gemeld is), toestellen(), leden()
// en meld(toestel, sleutel, data, geldig in seconden). Er wordt pas iets verstuurd en bewaard als de hele bron zonder fout klaar is.
// Een sleutel hoort bij één gebeurtenis: hetzelfde toestel krijgt dezelfde sleutel nooit twee keer.
// In het logboek en in fouten nooit namen of teksten.
import '../../dagvragen.js';
import '../../duelstand.js';
import '../../kansreken.js';
import { wachtVan, isNacht, uurNu, datum, TZ, wedAanDeBeurt, wedSleutel, VANAF, nieuwsTijd, nieuwsTekst, kansTijd, kansStand, kansBericht, perDag, duelBerichten, liveBerichten, LIVE } from '../push-hulp.mjs';
import { teamnamen } from '../teamnamen.mjs';
import { naam as id, teamsBij } from './toestel.mjs';

export const APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/';
const NEVOBO = 'https://api.nevobo.nl', CLUB = 'CKL8Z3K', REPO = 'Bruggink64/VolleybalWoudenbergAPP';
const v = f => f ? (f.stringValue ?? f.timestampValue ?? '') : '';
const getal = f => +(f?.integerValue ?? f?.doubleValue ?? 0);
const json = (s, anders) => { try { return JSON.parse(s) ?? anders; } catch (e) { return anders; } };
const hash = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.codePointAt(0), 16777619); return (a >>> 0).toString(36); };
const teamId = n => String(n || '').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g, '').replace(/[^a-z0-9]/g, '').slice(0, 30);
const teamVan = s => (/woudenberg\s+(.+)$/i.exec(s) || ['', ''])[1].trim();
const gelijk = (veld, w) => ({ fieldFilter: { field: { fieldPath: veld }, op: 'EQUAL', value: typeof w === 'boolean' ? { booleanValue: w } : { stringValue: w } } });
const na = (veld, ms) => ({ fieldFilter: { field: { fieldPath: veld }, op: 'GREATER_THAN', value: { timestampValue: new Date(ms).toISOString() } } });
const eersten = (n, een, meer) => n.length === 1 ? een(n[0]) : meer(n.length);

const teamlijst = o => teamnamen({ FS: o.db.url, H: null, lijst: o.db.lijst, nu: o.nu, haal: o.db.haal });

async function voorstellen(o) {
  try {
    const r = await o.haal('https://api.github.com/repos/' + REPO + '/pulls?state=open&per_page=50', { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'vvw-bezorger' } });
    if (!r.ok) { o.log('voorstellen: GitHub ' + r.status); return null; }
    return (await r.json()).map(p => ({ sid: (/<!--\s*suggestie:\s*([\w-]+)\s*-->/.exec(p.body || '') || [])[1], sha: p.head.sha.slice(0, 8) })).filter(x => x.sid);
  } catch (e) { if (e.vol) throw e; o.log('voorstellen: ' + e.message); return null; }
}

// beheerder en trainers: suggesties, verzoeken, aanmeldingen, accounts, gedeelde oefeningen, voorstellen
async function beheer(o) {
  const { db, nu } = o, T = await o.toestellen(), abo = T.filter(t => t.soorten.includes('beheer'));
  const [sug, club, aanm, spl, rollen, V, bh] = await Promise.all([db.vraag('suggesties', gelijk('status', 'nieuw')), db.vraag('cluboefeningen', gelijk('status', 'nieuw')), db.lijst('aanmeldingen'),
    db.vraag('teamspeler', gelijk('status', 'nieuw')), db.lijst('rollen'), voorstellen(o), db.veel([...new Set(abo.filter(t => t.res).map(t => 'beheerders/' + t.acc))])]);
  const oud = json(o.gezien('beheer'), null), gezien = new Set(oud || []), M = new Map();
  const naar = abo.filter(t => !t.res || bh.get('beheerders/' + t.acc)), beh = new Set(naar.map(t => t.acc)), off = new Set(rollen.filter(d => d.fields?.officieel?.booleanValue === true).map(id));
  sug.forEach(d => M.set('s:' + id(d), { soort: 's', t: v(d.fields?.oefening) || 'Algemeen' }));
  club.forEach(d => M.set('c:' + id(d), { soort: 'c', t: v(d.fields?.naam) }));
  spl.forEach(d => { const f = d.fields || {}, ouder = v(f.rol) === 'ouder';
    M.set('p:' + id(d), { soort: 'p', team: v(f.team), teamnaam: v(f.teamnaam) || v(f.team), t: (v(f.naam) || 'iemand') + (ouder && v(f.kind) ? ' (ouder van ' + v(f.kind) + ')' : '') }); });
  if (V) { const S = await db.veel([...new Set(V.map(x => 'suggesties/' + x.sid))]);
    for (const x of V) { const f = S.get('suggesties/' + x.sid)?.fields; if (f && ['goedgekeurd', 'aanpassen'].includes(v(f.status))) M.set('v:' + x.sid + ':' + x.sha, { soort: 'v', t: v(f.oefening) || 'Algemeen' }); } }
  else gezien.forEach(k => { if (k.startsWith('v:')) M.set(k, { soort: 'v' }); }); // GitHub gaf geen antwoord: onthouden wat al gemeld is
  aanm.forEach(d => { const f = d.fields || {}, u = id(d), code = v(f.code), wie = v(f.naam) || v(f.email) || 'iemand', tv = v(f.trainer);
    // net ingelogd met een uitnodiging: eerst een half uur de tijd om hem af te ronden
    if (code && !off.has(u) && !beh.has(u) && !(Date.parse(v(f.tijd)) > nu - 30 * 60e3 && !gezien.has('u:' + u + ':' + code.slice(0, 8)))) M.set('u:' + u + ':' + code.slice(0, 8), { soort: 'u', t: wie });
    M.set('a:' + u, { soort: 'a', t: wie });
    if (tv) M.set('t:' + u + ':' + o.sha(tv), { soort: 't', t: wie + ' (' + [].concat(json(tv, tv)).join(', ') + ')' }); });
  o.bewaar('beheer', JSON.stringify([...M.keys()].slice(-1500)));
  if (!oud) return; // eerste keer: alles wat er al is, telt als gezien
  const nieuw = [...M].filter(([k]) => !gezien.has(k)); if (!nieuw.length) return;
  const per = s => nieuw.filter(([, x]) => x.soort === s).map(([, x]) => x), delen = [];
  for (const [s, een, meer] of [['v', x => 'Voorstel klaar om te bekijken: ' + x.t, n => n + ' voorstellen klaar om te bekijken'], ['s', x => 'Nieuwe suggestie: ' + x.t, n => n + ' nieuwe suggesties'],
    ['t', x => 'Trainer-verzoek van ' + x.t, n => n + ' trainer-verzoeken'], ['p', x => 'Aanmelding wacht op akkoord: ' + x.t + ' bij ' + x.teamnaam, n => n + ' aanmeldingen van spelers of ouders wachten op akkoord'],
    ['c', x => 'Oefening gedeeld met de club: ' + x.t, n => n + ' oefeningen gedeeld met de club'], ['u', x => 'Uitnodiging niet afgerond: ' + x.t, n => n + ' uitnodigingen niet afgerond'], ['a', x => 'Nieuw account: ' + x.t, n => n + ' nieuwe accounts']]) {
    const L = per(s); if (L.length) delen.push(eersten(L, een, meer)); }
  const k = 'beheer-' + hash(nieuw.map(([s]) => s).join());
  for (const t of naar) o.meld(t, k, { titel: 'VolleybalApp: er is iets nieuw', tekst: delen.join(' · ').slice(0, 220), url: APP + '#beheer', tag: k }, 12 * 3600);
  // trainers: alleen aanmeldingen bij hun eigen teams, uit hun rol van dit moment. Een beheerder kreeg het hierboven al
  const P = per('p'), mijn = new Map(rollen.filter(d => off.has(id(d))).map(d => [id(d), new Set((d.fields?.teams?.arrayValue?.values || []).map(x => x.stringValue))]));
  if (P.length) for (const t of T) { if (!t.soorten.includes('trainer') || beh.has(t.acc)) continue;
    const E = P.filter(x => mijn.get(t.acc)?.has(x.team)); if (!E.length) continue;
    o.meld(t, k, { titel: 'Aanmelding voor ' + [...new Set(E.map(x => x.teamnaam))].join(', '), tekst: eersten(E, x => x.t + ' wacht op jouw akkoord', n => n + ' aanmeldingen wachten op jouw akkoord').slice(0, 200), url: APP + '#teambeheer', tag: 'aanmelding-' + hash(k) }, 12 * 3600); }
}

// inzender: je suggestie staat live
async function inzenders(o) {
  const T = (await o.toestellen()).filter(t => t.sug.length && t.soorten.includes('sug')), S = await o.db.veel([...new Set(T.flatMap(t => t.sug.map(s => 'suggesties/' + s)))]);
  for (const t of T) { const rest = [];
    for (const s of t.sug) { const f = S.get('suggesties/' + s)?.fields, stat = v(f?.status);
      if (stat === 'verwerkt') o.meld(t, 'sug-' + s, { titel: 'Je suggestie staat live!', tekst: v(f.oefening) ? '"' + v(f.oefening).slice(0, 60) + '" is nu live in de app. Bedankt!' : 'Je suggestie is nu live in de app. Bedankt!', url: APP, tag: 'sug-' + s }, 3 * 86400);
      else if (f && stat !== 'afgewezen') rest.push(s); }
    if (rest.length !== t.sug.length) o.zetSug(t, rest); }
}

// akkoord (of niet) op je eigen aanmelding als speler, ouder of trainer
async function akkoord(o) {
  const W = (await o.toestellen()).filter(t => /^[A-Za-z0-9]{1,128}$/.test(t.acc)).flatMap(t => wachtVan(t.akk).map(w => ({ t, ...w, pad: w.trainer ? 'rollen/' + t.acc : 'teamspeler/' + w.team + '_' + t.acc })));
  const oud = json(o.gezien('akkoord'), []), D = await o.db.veel([...new Set(W.map(w => w.pad))]), houd = [];
  for (const { t, team, trainer, pad } of W) {
    const f = D.get(pad)?.fields || {}, basis = t.id + ':' + team + (trainer ? '?t' : '') + ':'; let status = '', wat = team.toUpperCase();
    if (trainer) { const i = (f.teams?.arrayValue?.values || []).findIndex(x => x.stringValue === team); if (f.officieel?.booleanValue === true && i >= 0) { status = 'ok'; wat = json(v(f.teamnamen), [])[i] || wat; } }
    else { status = v(f.status); wat = v(f.teamnaam) || wat; }
    if (status !== 'ok' && status !== 'nee') { continue; }
    houd.push(basis + status); if (oud.includes(basis + status)) continue;
    o.meld(t, 'akkoord-' + basis + status + ':' + datum(o.nu), status === 'ok' ? { titel: 'Je hoort bij ' + wat + '!', tekst: (trainer ? 'De beheerder heeft je trainer gemaakt.' : 'Er is akkoord op je aanmelding.') + ' Tik om je team te openen.', url: APP + '#mijn', tag: 'akkoord-' + team }
      : { titel: 'Je aanmelding bij ' + wat, tekst: 'Er is geen akkoord gegeven. Klopt dat niet? Vraag het je trainer.', url: APP + '#mijn', tag: 'akkoord-' + team }, 86400);
  }
  o.bewaar('akkoord', JSON.stringify(houd));
}

// prikbord en aangeboden rij- en wasbeurten
async function teams(o) {
  const [info, ruil] = await Promise.all([o.db.lijst('spelersinfo'), o.db.vraag('teamhulp', gelijk('ruil', true))]), namen = {}, M = new Map(), vandaag = datum(o.nu);
  const dag = w => { const d = new Date(w + 'T12:00:00Z'); return isNaN(d) ? w : d.toLocaleDateString('nl-NL', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }); };
  info.forEach(d => { const team = id(d), wie = namen[team] = v(d.fields?.naam) || team.toUpperCase(), P = json(v(d.fields?.prik), []);
    (Array.isArray(P) ? P : []).forEach(x => { if (x && x.i && x.m && x.t > o.nu - 2 * 864e5) M.set('p:' + team + ':' + x.i, { team, soort: 'prik', titel: 'Bericht voor ' + wie, tekst: String(x.x || '').slice(0, 180), tag: 'prik-' + team + '-' + x.i }); }); });
  ruil.forEach(d => { const f = d.fields || {}, team = v(f.team), w = v(f.w), rij = v(f.soort) === 'rij'; if (!team || !w || w < vandaag) return;
    M.set('r:' + id(d) + ':' + o.sha(v(f.tijd)), { team, soort: 'rij', titel: (rij ? 'Rijden' : 'Wassen') + ' bij ' + (namen[team] || team.toUpperCase()) + ' aangeboden',
      tekst: (v(f.naam) || 'Iemand') + ' kan ' + dag(w) + ' niet ' + (rij ? 'rijden' : 'wassen') + '. Kun jij het overnemen? Kijk bij Mijn.', tag: 'ruil-' + id(d) }); });
  const oud = json(o.gezien('teams'), null), nieuw = [...M].filter(([k]) => oud && !oud.includes(k));
  if (nieuw.length) { const T = await o.toestellen(), leden = await o.leden();
    for (const t of T) { const V = nieuw.filter(([, x]) => teamsBij(t, x.soort, leden).includes(x.team));
      // na de nacht kunnen er veel klaarstaan: dan één melding
      if (V.length > 3) { const k = 'team-' + hash(V.map(x => x[0]).join()); o.meld(t, k, { titel: 'Nieuws van je team', tekst: V.map(([, x]) => x.titel).join(' · ').slice(0, 200), url: APP + '#mijn', tag: k }, 12 * 3600); }
      else for (const [k, x] of V) o.meld(t, k, { titel: x.titel, tekst: x.tekst, url: APP + '#mijn', tag: x.tag }, 12 * 3600); } }
  o.bewaar('teams', JSON.stringify([...M.keys()].slice(-1500)));
}

// compliment van een teamgenoot: zonder naam of tekst, op een vergrendeld scherm kan iedereen meelezen
async function compliment(o) {
  const D = await o.db.vraag('compliment', na('tijd', o.nu - 2 * 864e5)), oud = json(o.gezien('compliment'), []), N = D.filter(d => !oud.includes(id(d)));
  if (N.length) for (const t of await o.toestellen()) { if (!t.acc || !t.soorten.includes('cmp')) continue;
    const L = N.filter(d => v(d.fields?.naar) === t.acc); if (!L.length) continue; const k = 'compliment-' + hash(L.map(id).join());
    o.meld(t, k, { titel: L.length === 1 ? 'Je kreeg een compliment' : 'Je kreeg ' + L.length + ' complimenten', tekst: 'Van ' + (L.length === 1 ? 'een teamgenoot' : 'je teamgenoten') + ', na de training. Tik om te lezen.', url: APP + '#mijn', tag: k }, 86400); }
  o.bewaar('compliment', JSON.stringify(D.map(id)));
}

// uitnodiging voor een live duel: geldt tien minuten
async function live(o) {
  const L = await o.db.vraag('liveduel', na('tijd', o.nu - LIVE)); if (!L.length) return;
  const { B, gezien } = liveBerichten(L.map(d => ({ a: v(d.fields?.a), b: v(d.fields?.b), an: v(d.fields?.an), t: Date.parse(v(d.fields?.tijd)) })), json(o.gezien('live'), []), o.nu); if (!B.length) return;
  for (const t of await o.toestellen()) if (t.acc && t.soorten.includes('duel')) for (const b of B) if (b.uid === t.acc) o.meld(t, b.sleutel, { titel: b.titel, tekst: b.tekst, url: APP + '#mijn', tag: 'live-' + hash(b.sleutel) }, b.ttl);
  o.bewaar('live', JSON.stringify(gezien.concat(B.map(b => b.sleutel))));
}

// Net-duik-duel: wie aan zet is. Kreeg het toestel vandaag al iets leuks, dan de volgende ochtend
async function duel(o) {
  const L = await o.db.vraag('duel', na('tijd', o.nu - 48 * 36e5)); if (!L.length) return;
  const B = duelBerichten(globalThis.vvwDuelstand, L.map(d => { const f = d.fields || {}; return { id: id(d), a: v(f.a), b: v(f.b), an: v(f.an), bn: v(f.bn), s: (f.s?.arrayValue?.values || []).map(getal), pa: getal(f.pa), pb: getal(f.pb), t: Date.parse(v(f.tijd)) }; }), o.nu);
  const oud = json(o.gezien('duel'), []), klaar = [], P = perDag(o.gezien('perdag'), o.nu), T = (await o.toestellen()).filter(t => t.acc && t.soorten.includes('duel'));
  for (const b of B) { if (oud.includes(b.sleutel)) { klaar.push(b.sleutel); continue; } let over = false;
    for (const t of T) if (t.acc === b.uid) { if (!P.mag(t.id)) { over = true; continue; }
      if (o.meld(t, 'duel-' + b.sleutel, { titel: b.titel, tekst: b.tekst, url: APP + '#mijn', tag: 'duel-' + hash(b.sleutel.split(':')[0]) }, 12 * 3600)) P.kreeg(t.id); }
    if (!over) klaar.push(b.sleutel); }
  o.bewaar('perdag', P.json()); o.bewaar('duel', JSON.stringify(klaar));
}

// Wie van ons?: om 16:00 de stemmen van de vorige ronde tellen, alleen de uitslag bewaren en de stemmen wissen
async function wvo(o) {
  const Q = globalThis.vvwDagvragen, ronde = Q.ronde(o.nu); if (uurNu(o.nu) < 16 || json(o.gezien('wvo'), [])[0] === ronde) return;
  const [S, NL, IL] = await Promise.all([o.db.vraag('wvo', { fieldFilter: { field: { fieldPath: 'd' }, op: 'LESS_THAN', value: { stringValue: ronde } } }, 2000), o.db.lijst('teamnamen'), o.db.lijst('wvoteam')]), vorige = Q.erbij(ronde, -1);
  const namen = {}, inst = {}, uit = {}; NL.forEach(d => { namen[id(d)] = json(v(d.fields?.l), []).filter(a => !a.k).map(a => a.n); }); IL.forEach(d => { inst[id(d)] = d.fields?.aan?.booleanValue; });
  const doet = t => Q.magTeam(t, inst[t]) && new Set(namen[t] || []).size >= Q.MIN, W = [];
  for (const t of new Set(S.map(d => v(d.fields?.team)))) { const r = Q.telling(S.filter(d => v(d.fields?.team) === t && v(d.fields?.d) === vorige).map(d => ({ s: v(d.fields?.s), q: v(d.fields?.q) })), namen[t] || []); if (!r) continue; uit[t] = r;
    W.push({ pad: 'wvouitslag/' + t + '_' + vorige, fields: { team: { stringValue: t }, d: { stringValue: vorige }, q: { stringValue: r.q }, s: { stringValue: r.s }, n: { integerValue: String(r.n) }, tijd: { timestampValue: new Date(o.nu).toISOString() } } }); }
  if (!o.proef) { await o.db.schrijf(W); for (let i = 0; i < S.length; i += 200) await o.db.schrijf(S.slice(i, i + 200).map(d => ({ wis: 'wvo/' + id(d) }))); }
  const P = perDag(o.gezien('perdag'), o.nu), leden = await o.leden();
  for (const x of await o.toestellen()) { const t = teamsBij(x, 'wvo', leden).filter(doet).sort((a, b) => !!uit[b] - !!uit[a])[0]; if (!t || !P.mag(x.id)) continue;
    if (o.meld(x, 'wvo-' + ronde, { titel: uit[t] ? 'Het team heeft gekozen' : 'Wie van ons?', tekst: uit[t] ? Q.tekst(uit[t].q) + ' Het is bekend, en er is een nieuwe vraag.' : Q.voor(ronde)[1], url: APP + '#mijn', tag: 'wvo-' + ronde }, 6 * 3600)) P.kreeg(x.id); }
  o.bewaar('perdag', P.json()); o.bewaar('wvo', JSON.stringify([ronde]));
}

// "Kom je naar de training?", zo lang van tevoren als de trainer instelde. Tijden in Nederlandse tijd, ook rond de klokwissel
const delen = ms => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(new Date(ms)).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }, DAGEN = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
const wand = (j, m, d, u, mi) => { const doel = Date.UTC(j, m - 1, d, u, mi); let t = doel; for (let i = 0; i < 2; i++) { const p = delen(t); t -= Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - doel; } return t; };
const klok = t => new Date(t).toLocaleTimeString('nl-NL', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export function trainingen(info, nu) {
  const M = new Map(), dag = Array.from({ length: 5 }, (_, i) => delen(nu + i * 864e5));
  for (const d of info) { const team = id(d), T = json(v(d.fields?.tt), []), P0 = json(v(d.fields?.prik), []), P = Array.isArray(P0) ? P0 : []; if (!Array.isArray(T)) continue;
    const vervalt = new Set(P.map(x => x && x.v).filter(Boolean)); // staat op het prikbord als "gaat niet door"
    const vrij = d => P.some(x => x && x.vt && x.vt <= d && d <= x.vm); // een hele periode zonder training (vakantie)
    for (const x of T) { const w = +x?.o; if (!(Number.isInteger(w) && w >= 60 && w <= 4320) || !/^\d\d:\d\d$/.test(x.u || '') || !(x.d >= 0 && x.d <= 6)) continue;
      for (const p of dag) { if (WD[p.weekday] !== x.d) continue; const ev = 't' + p.year + p.month + p.day + x.u.replace(':', ''), start = wand(+p.year, +p.month, +p.day, ...x.u.split(':').map(Number));
        if (nu < start - w * 60e3 || nu >= start || vervalt.has(ev) || vrij(p.year + '-' + p.month + '-' + p.day)) continue;
        M.set(team + ':' + ev + ':' + w, { team, ev, start, naam: v(d.fields?.naam) || team.toUpperCase(), plek: [x.z, x.v].filter(Boolean).join(' · '), dag: datum(start) === datum(nu) ? 'Vandaag' : DAGEN[x.d] }); } } }
  return M;
}
async function opkomst(o) {
  const M = trainingen(await o.db.lijst('spelersinfo'), o.nu), oud = json(o.gezien('opkomst'), []), N = [...M].filter(([k]) => !oud.includes(k)); if (!N.length) return;
  const T = await o.toestellen(), leden = await o.leden(), wil = T.flatMap(t => { const mijn = teamsBij(t, 'opk', leden); return N.filter(([, e]) => mijn.includes(e.team)).map(([k, e]) => ({ t, k, e, pad: 'aanwezig/' + e.team + '_' + e.ev + '_' + t.acc })); });
  const al = await o.db.veel([...new Set(wil.filter(x => x.t.acc).map(x => x.pad))]);
  for (const { t, k, e, pad } of wil) { if (t.acc && al.get(pad)) continue; // al ingevuld
    const url = APP + '#opkomst=' + e.team + '.' + e.ev;
    o.meld(t, 'opkomst-' + k, { titel: 'Kom je naar de training?', tekst: e.dag + ' ' + klok(e.start) + ' · ' + e.naam + (e.plek ? ' · ' + e.plek : '') + '. Tik om te antwoorden.', url, tag: 'opkomst-' + e.team + '-' + e.ev,
      acties: [{ actie: 'ja', titel: 'Ja, ik kom', url: url + '.ja' }, { actie: 'nee', titel: 'Nee', url: url + '.nee' }] }, Math.max(60, Math.round((e.start - o.nu) / 1000))); }
  o.bewaar('opkomst', JSON.stringify([...new Set([...oud, ...N.map(x => x[0])])].slice(-300)));
}

// programma en uitslagen van de Nevobo
const ent = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (x, n) => { const m = new RegExp('<' + n + '[^>]*>([\\s\\S]*?)</' + n + '>').exec(x); return m ? ent(m[1]) : ''; };
async function rss(o, soort) { const r = await o.haal(NEVOBO + '/export/vereniging/' + CLUB + '/' + soort + '.rss'); if (!r.ok) throw new Error('Nevobo ' + r.status); return [...(await r.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1]); }
export function programma(items) {
  return items.map(it => { const t = Date.parse(tag(it, 'pubDate')), titel = tag(it, 'title'), p = /^[^:]+:\d\d:\s*(.+?)\s+-\s+(.+)$/.exec(titel) || /^(.+?)\s+-\s+(.+)$/.exec(titel); if (!p || isNaN(t)) return null;
    const a = p[1].trim(), b = p[2].replace(/,\s*Uitslag:.*$/, '').trim(), loc = /Speellocatie:\s*(.+)$/m.exec(tag(it, 'description')), L = loc ? loc[1].split(',').map(x => x.trim()) : [], pc = /\d{4}\s?[A-Z]{2}\s+(.+)$/.exec(L[L.length - 1] || ''), ons = /woudenberg/i.test(a) ? a : b;
    return { t, a, b, team: teamVan(ons) || ons, zaal: L[0] || '', plaats: pc ? pc[1].trim() : '' }; }).filter(Boolean);
}
// wie een team volgt zonder erbij te horen (opa, oma), komt op de supporterspagina uit in plaats van bij Mijn
const supporter = team => APP + 'supporter.html#' + team.toLowerCase().replace(/\s+/g, '-');
const volgt = (t, k, leden) => (t.uitslag || []).includes(k) && !leden.get(t.acc)?.has(k);
// de avond ervoor vanaf 17:30, en 's ochtends vanaf 8:00 wat gemist is. Eén keer per dagdeel het programma ophalen is genoeg
async function wedstrijd(o) {
  const u = uurNu(o.nu), deel = u >= VANAF ? 'avond' : u >= 8 && u < 13 ? 'ochtend' : ''; if (!deel) return; const nu = datum(o.nu) + deel; if (o.gezien('wedstrijd-deel') === nu) return;
  const oud = json(o.gezien('wedstrijd'), []), W = wedAanDeBeurt(programma(await rss(o, 'programma')), o.nu, new Set(oud), teamId);
  if (W.length) { const T = await o.toestellen(), leden = await o.leden();
    for (const t of T) { const mijn = teamsBij(t, 'wed', leden); for (const w of W) { if (!mijn.includes(teamId(w.team))) continue;
      const thuis = /woudenberg/i.test(w.plaats), teg = /woudenberg/i.test(w.a) ? w.b : w.a;
      o.meld(t, 'wed-' + w.t + teamId(w.team), { titel: (datum(w.t) === datum(o.nu) ? 'Vandaag: ' : 'Morgen: ') + w.team + ' tegen ' + (/woudenberg/i.test(teg) ? 'Woudenberg ' + teamVan(teg) : teg), tekst: klok(w.t) + ' · ' + (thuis ? 'thuis' : 'uit') + (w.zaal ? ' · ' + w.zaal + (w.plaats && !thuis ? ', ' + w.plaats : '') : ''),
        url: volgt(t, teamId(w.team), leden) ? supporter(w.team) : APP + '#mijn', tag: 'wedstrijd-' + teamId(w.team) + '-' + w.t }, Math.min(16 * 3600, Math.round((w.t - o.nu) / 1000))); } }
    o.bewaar('wedstrijd', JSON.stringify([...new Set(oud.concat(W.map(w => wedSleutel(w, teamId))))].slice(-200))); }
  o.bewaar('wedstrijd-deel', nu);
}
// de uitslag, voor teams die iemand volgt. De Nevobo heeft hem meestal binnen een half uur
export function uitslagen(items) {
  return items.flatMap(it => { const p = /^(.+?)\s+-\s+(.+?),\s*Uitslag:\s*(\d+)-(\d+)/.exec(tag(it, 'title')), t = Date.parse(tag(it, 'pubDate')); if (!p || isNaN(t) || !(+p[3] + +p[4])) return [];
    return [[p[1], p[2], +p[3], +p[4]], [p[2], p[1], +p[4], +p[3]]].filter(x => /woudenberg\s/i.test(x[0])).map(([a, b, wij, zij]) => ({ t, team: teamVan(a.trim()), teg: /woudenberg\s/i.test(b) ? 'Woudenberg ' + teamVan(b.trim()) : b.trim(), wij, zij })); });
}
async function uitslag(o) {
  if (uurNu(o.nu) < 8) return; const T = (await o.toestellen()).filter(t => (t.uitslag || []).length && t.soorten.includes('wed')); if (!T.length) return o.bewaar('uitslag', '');
  const oud = json(o.gezien('uitslag'), null), sl = u => u.t + ':' + teamId(u.team) + ':' + teamId(u.teg), L = uitslagen(await rss(o, 'resultaten')).filter(u => u.t > o.nu - 4 * 864e5);
  // eerste keer: alles wat er al is, telt als gezien. Een uitslag die pas na dagen wordt ingevuld, is geen nieuws meer
  const N = oud ? L.filter(u => !oud.includes(sl(u)) && u.t > o.nu - 36 * 36e5) : [], per = new Map(); N.forEach(u => { const k = teamId(u.team); per.set(k, (per.get(k) || []).concat(u)); });
  if (per.size) { const leden = await o.leden();
    for (const t of T) for (const k of teamsBij(t, 'wed', leden)) { const U = t.uitslag.includes(k) && per.get(k); if (!U) continue; const u = U[0], wat = x => x.wij > x.zij ? 'won' : x.wij < x.zij ? 'verloor' : 'speelde gelijk';
      o.meld(t, 'uitslag-' + k + '-' + hash(U.map(sl).join()), { ...(U.length === 1 ? { titel: u.team + ' ' + wat(u) + ': ' + u.wij + '-' + u.zij, tekst: 'Tegen ' + u.teg + '. Tik voor de stand.' } : { titel: 'Uitslagen van ' + u.team, tekst: U.map(x => x.wij + '-' + x.zij + ' tegen ' + x.teg).join(' · ').slice(0, 200) }),
        url: volgt(t, k, leden) ? supporter(u.team) : APP + '#mijn', tag: 'uitslag-' + k + '-' + datum(u.t) }, 12 * 3600); } }
  o.bewaar('uitslag', JSON.stringify([...new Set([...(oud || []).filter(x => +x.split(':')[0] > o.nu - 4 * 864e5), ...L.map(sl)])]));
}
async function nieuws(o) {
  if (!nieuwsTijd(o.nu) || o.gezien('nieuws') === datum(o.nu)) return;
  const N = nieuwsTekst((await rss(o, 'resultaten')).map(it => { const p = /^(.+?)\s+-\s+(.+?),\s*Uitslag:\s*(\d+)-(\d+)/.exec(tag(it, 'title')), t = Date.parse(tag(it, 'pubDate')); return p && !isNaN(t) ? { t, a: p[1].trim(), b: p[2].trim(), sa: +p[3], sb: +p[4] } : null; }).filter(Boolean), o.nu);
  if (N) for (const t of await o.toestellen()) if (t.soorten.includes('nieuws')) o.meld(t, 'nieuws-' + datum(o.nu), { ...N, url: APP, tag: 'nieuws-' + datum(o.nu) }, 12 * 3600);
  o.bewaar('nieuws', datum(o.nu));
}

// De kans van je team, één keer in de ochtend. Per poule veel ophaalwerk, dus in stappen: eerst de lijst, dan per ronde één team, dan versturen
async function alle(o, pad) { const uit = []; let url = NEVOBO + pad; for (let i = 0; url && i < 40; i++) { const r = await o.haal(url, { headers: { Accept: 'application/ld+json' } }); if (!r.ok) throw new Error('Nevobo ' + r.status); const d = await r.json(); uit.push(...(d['hydra:member'] || [])); const n = d['hydra:view']?.['hydra:next']; url = n ? NEVOBO + n : null; } return uit; }
async function kans(o) {
  if (!kansTijd(o.nu)) return; const K = globalThis.vvwKansReken, vandaag = datum(o.nu), oud = json(o.gezien('kans'), {}); if (oud.dag === vandaag) return;
  let W = json(o.gezien('kans-werk'), null);
  if (!W || W.dag !== vandaag) { const T = await o.toestellen(), leden = await o.leden(), wil = new Set(T.flatMap(t => teamsBij(t, 'kans', leden))), [j, m] = vandaag.split('-').map(Number), jaar = m >= 7 ? j : j - 1, teams = {};
    if (!wil.size) return o.bewaar('kans', JSON.stringify({ ...oud, dag: vandaag }));
    for (const e of await alle(o, '/competitie/pouleindelingen?vereniging=/relatiebeheer/verenigingen/ckl8z3k&seizoen=/seizoenen/' + jaar + '-' + (jaar + 1))) { const team = teamVan(e.omschrijving || ''); if (!team || K.mini(team) || /beker/i.test(e.poule) || !wil.has(teamId(team))) continue; (teams[team] = teams[team] || []).push({ id: e['@id'], poule: e.poule }); }
    W = { dag: vandaag, doen: Object.entries(teams), t: { ...(oud.t || {}) }, B: {} }; o.bewaar('kans-werk', JSON.stringify(W)); return o.weer(); }
  if (W.doen.length) { const [team, L] = W.doen.shift(); let x = L[0];
    // na de winterstop zit een team in twee poules: de poule die het laatst is bijgewerkt telt
    if (L.length > 1) { const D = await Promise.all(L.map(async p => { const r = await o.haal(NEVOBO + p.poule, { headers: { Accept: 'application/ld+json' } }); return r.ok ? Date.parse((await r.json()).laatsteUpdate || '') || 0 : 0; })); D.forEach((d, i) => { if (d >= D[L.indexOf(x)]) x = L[i]; }); }
    const q = 'poule[]=' + encodeURIComponent(x.poule), lid = await alle(o, '/competitie/pouleindelingen?' + q), wed = await alle(o, '/competitie/wedstrijden?' + q);
    const r = K.reken({ leden: K.ledenVan(lid), wed: K.wedVan(wed), mij: x.id, nu: o.nu, poule: x.poule }), k = teamId(team), was = (oud.t || {})[k];
    if (r.st === 'ok') { const b = kansBericht(K, team, r, was), s = kansStand(r); if (b) W.B[k] = b; if (b || !was || was.s !== s.s || was.tot !== s.tot) W.t[k] = s; }
    o.bewaar('kans-werk', JSON.stringify(W)); return o.weer(); }
  const P = perDag(o.gezien('perdag'), o.nu), leden = Object.keys(W.B).length ? await o.leden() : new Map();
  if (Object.keys(W.B).length) for (const t of await o.toestellen()) { const [k, b] = teamsBij(t, 'kans', leden).filter(x => W.B[x]).map(x => [x, W.B[x]]).sort((x, y) => y[1].d - x[1].d)[0] || []; if (!b || !P.mag(t.id)) continue;
    if (o.meld(t, 'kans-' + vandaag, { titel: b.titel, tekst: b.tekst, url: APP + '#mijn', tag: 'kans-' + k }, 12 * 3600)) P.kreeg(t.id); }
  o.bewaar('perdag', P.json()); o.bewaar('kans', JSON.stringify({ dag: vandaag, t: W.t })); o.bewaar('kans-werk', '');
}

// Nieuw teamrecord bij Net-duik. De scores telt GitHub elk uur op (tools/spel-teams.mjs)
async function record(o) {
  const D = await o.db.lijst('spelteams'), oud = json(o.gezien('record'), null), nu = {}; D.forEach(d => { nu[id(d)] = getal(d.fields?.rec); });
  const R = oud ? D.filter(d => oud[id(d)] != null && nu[id(d)] > oud[id(d)]) : [];
  if (R.length) for (const t of await o.toestellen()) for (const d of R) if (t.soorten.includes('spel') && t.spel.includes(id(d))) o.meld(t, 'record-' + id(d) + '-' + nu[id(d)], { titel: 'Nieuw teamrecord bij ' + v(d.fields?.naam) + '!', tekst: v(d.fields?.recnaam) + ' haalde ' + nu[id(d)] + ' punten bij Net-duik. Kun jij dat verbreken?', url: APP, tag: 'record-' + id(d) }, 3600, 'normal');
  o.bewaar('record', JSON.stringify(nu));
}

// Volgorde = voorrang. elke = minuten tussen twee controles als er geen seintje komt; bij = wijziging in de app waarna hij meteen kijkt
export const BRONNEN = {
  live: { doe: live, elke: 15, bij: ['liveduel'] }, teams: { doe: teams, elke: 15, bij: ['spelersinfo', 'teamhulp'] }, akkoord: { doe: akkoord, elke: 15, bij: ['teamspeler', 'rollen'] },
  beheer: { doe: beheer, elke: 15, bij: ['teamspeler', 'rollen', 'aanmeldingen', 'suggesties', 'cluboefeningen'] }, compliment: { doe: compliment, elke: 15, bij: ['compliment'] }, duel: { doe: duel, elke: 15, bij: ['duel'] },
  opkomst: { doe: opkomst, elke: 5, bij: ['spelersinfo'] }, inzenders: { doe: inzenders, elke: 15, bij: ['suggesties'] }, wedstrijd: { doe: wedstrijd, elke: 5 }, uitslag: { doe: uitslag, elke: 10 }, nieuws: { doe: nieuws, elke: 15 }, wvo: { doe: wvo, elke: 5 },
  kans: { doe: kans, elke: 15 }, record: { doe: record, elke: 60 }, namen: { doe: teamlijst, elke: 60, bij: ['teamspeler'], schrijft: true },
};
export const nacht = isNacht;
