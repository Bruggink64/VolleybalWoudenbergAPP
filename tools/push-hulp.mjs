// Gedeeld door de meldingen-taken (push-wedstrijd, push-opkomst, push-beheer, spel-teams). Getest met tools/test-push.mjs.
export const TZ = 'Europe/Amsterdam';
export const datum = ms => new Date(ms).toLocaleDateString('sv-SE', { timeZone: TZ }); // jjjj-mm-dd, Nederlandse tijd
export const uurNu = ms => { const [u, m] = new Date(ms).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).split(':'); return (+u % 24) + +m / 60; };
export const isNacht = ms => { const u = uurNu(ms); return u >= 23 || u < 7; }; // dan geen meldingen naar spelers en ouders

// Teams van een abonnement in pushabo. '<team>~' = dit team hoort erbij, maar zonder de wedstrijdmelding (push.js).
export const teamsVan = (lijst, soort) => lijst.filter(x => !/[?!]/.test(x)).filter(x => soort !== 'wed' || !x.endsWith('~')).map(x => x.replace(/~$/, ''));

// '!nieuws' = wil op maandag het clubnieuws (push.js zetNieuws, push-nieuws.mjs)
export const wilNieuws = lijst => lijst.includes('!nieuws');

// '!kans' = wil het horen als de kans van zijn team verandert (push.js zetKans, push-kans.mjs)
export const wilKans = lijst => lijst.includes('!kans');

// Wachten op akkoord: '<team>?' = als speler of ouder aangemeld, '<team>?t' = gevraagd om trainer te worden (push.js akkoordAan).
export const wachtVan = lijst => lijst.map(x => /^([a-z0-9]{1,30})\?(t?)$/.exec(x)).filter(Boolean).map(m => ({ team: m[1], trainer: !!m[2] }));

const slaap = ms => new Promise(k => setTimeout(k, ms));
// Stuurt naar alle apparaten in sub (JSON van één abonnement, of een lijst: pushbeheer en pushtrainer).
// true = bij minstens één apparaat gelukt, 'weg' = alle abonnementen verlopen, false = mislukt.
// Hoge urgentie: anders houdt Android de melding vast zolang de telefoon stil ligt. Een storing bij Google of Apple
// (429, 5xx, geen verbinding) wordt nog twee keer geprobeerd.
export async function stuurNaar(webpush, sub, data, ttl, { urgency = 'high', wacht = 2000 } = {}) {
  let L; try { L = JSON.parse(sub); } catch (e) { return 'weg'; }
  L = (Array.isArray(L) ? L : [L]).filter(x => x && x.endpoint);
  let ok = 0, weg = 0;
  for (const { endpoint, keys } of L) for (let poging = 1; ; poging++) {
    try { await webpush.sendNotification({ endpoint, keys }, JSON.stringify(data), { TTL: ttl, urgency, timeout: 15000 }); ok++; break; }
    catch (e) {
      const c = e.statusCode; if (c === 404 || c === 410) { weg++; break; }
      if (poging < 3 && (!c || c === 429 || c >= 500)) { await slaap(wacht * poging); continue; }
      console.log('Versturen mislukt: ' + (c || e.message)); break;
    }
  }
  return ok ? true : weg === L.length ? 'weg' : false;
}

// Wedstrijdmelding: welke wedstrijden zijn nu aan de beurt? De avond ervoor vanaf 17:30. Start GitHub de taak te laat (na 23:00, of
// pas de volgende dag), dan komt hij de volgende ochtend vanaf 8:00 alsnog, met "Vandaag". W = [{t, team}], sleutel = datum + team.
export const VANAF = 17.5;
export const wedSleutel = (w, id) => datum(w.t) + ':' + id(w.team);
export function wedAanDeBeurt(W, nu, gezien, id) {
  const u = uurNu(nu), vandaag = datum(nu), morgen = datum(nu + 864e5);
  if (u < 8 || u >= 23) return [];
  return W.filter(w => { const d = datum(w.t);
    return ((d === morgen && u >= VANAF) || (d === vandaag && w.t > nu + 30 * 60e3)) && !gezien.has(wedSleutel(w, id)); });
}

// Clubnieuws op maandag (push-nieuws.mjs). R = uitslagen [{t, a, b, sa, sb}] met de namen van de Nevobo. Mini's (L1 t/m L5) tellen niet mee.
// Alleen teams en uitslagen, nooit namen. null = er is niets te melden (niet gespeeld): dan gaat er ook geen melding uit.
export const nieuwsTijd = ms => new Date(ms).toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short' }) === 'Mon' && uurNu(ms) >= 8 && uurNu(ms) < 21;
const TEAMS = { DS: 'Dames', HS: 'Heren', MA: 'Meiden A', MB: 'Meiden B', MC: 'Meiden C', MD: 'Meiden D', JA: 'Jongens A', JB: 'Jongens B', JC: 'Jongens C', JD: 'Jongens D' };
export function nieuwsTekst(R, nu) {
  const wb = s => /woudenberg\s+(.+)$/i.exec(s), L = [];
  for (const w of R) {
    const a = wb(w.a), b = wb(w.b); if (!(w.t > nu - 7 * 864e5 && w.t <= nu) || !!a === !!b) continue;
    const team = (a || b)[1].trim(); if (/^L\d/i.test(team)) continue;
    const ons = a ? w.sa : w.sb, zij = a ? w.sb : w.sa, m = /^([A-Z]{2})\s*(\d+)$/.exec(team);
    L.push({ naam: m && TEAMS[m[1]] ? TEAMS[m[1]] + ' ' + m[2] : team, teg: a ? w.b : w.a, ons, zij });
  }
  if (!L.length) return null;
  const W = L.filter(x => x.ons > x.zij).sort((x, y) => (y.ons - y.zij) - (x.ons - x.zij)), n = W.length;
  const titel = n ? 'Woudenberg won ' + n + ' van de ' + L.length + (L.length === 1 ? ' wedstrijd' : ' wedstrijden') : 'Het clubnieuws van deze week';
  const tekst = n ? W.slice(0, 2).map(x => x.naam + ' won met ' + x.ons + '-' + x.zij + ' van ' + x.teg).join('. ') + '. Lees de rest op Home.' : 'Bekijk de uitslagen en de nieuwe stand op Home.';
  return { titel, tekst: tekst.slice(0, 220) };
}

// Complimenten (push-beheer.mjs): per apparaat de nieuwe complimenten voor het account van dat apparaat, als die melding aanstaat.
// docs = Firestore-documenten uit compliment, abo = [{d, acc, keuze}]
export const complimentenVoor = (docs, abo) => abo.filter(a => a.acc && a.keuze.includes('cmp'))
  .map(a => ({ d: a.d, L: docs.filter(x => x.fields?.naar?.stringValue === a.acc) })).filter(x => x.L.length);

// De kans van een team (push-kans.mjs). r = uitkomst van kansreken.js, was = wat er de vorige keer bewaard is {s, tot, p}.
// Alleen in de ochtend, en pas bij vijf procentpunt verschil met de vorige melding. Een ander doel (titel uit zicht) is geen nieuws.
export const kansTijd = ms => uurNu(ms) >= 8 && uurNu(ms) < 12;
export const kansStand = r => ({ s: r.zeker ? 'zeker' : r.soort, tot: r.tot, p: r.kans });
export function kansBericht(K, team, r, was) {
  const nu = kansStand(r), naam = K.teamNaam(team); if (!was) return null;
  if (nu.s === 'zeker') return was.s === 'zeker' ? null : { titel: naam + ' wordt kampioen!', tekst: 'Niemand in de poule kan ' + naam + ' nog inhalen.', d: 100 };
  const d = nu.p - was.p; if (was.s !== nu.s || was.tot !== nu.tot || Math.abs(d) < 5) return null;
  const reden = r.reden && Math.sign(r.kans - r.van) === Math.sign(d) ? ' ' + K.redenTekst(r.reden, naam, true) : '';
  return { titel: naam + ': ' + nu.p + '% ' + K.doel(r), tekst: ('Dat was ' + was.p + '%.' + reden + ' Kijk op Mijn wat er nog kan gebeuren.').slice(0, 220), d: Math.abs(d) };
}

// Hooguit één melding per toestel per dag voor alles wat leuk is maar kan wachten: de kans van je team, Wie van ons? en het duel.
// pushstatus/perdag bewaart de dag en de toestellen (eerste 10 tekens van het id) die vandaag al iets kregen.
export const perDag = (tekst, nu) => { let o = null; try { o = JSON.parse(tekst || 'null'); } catch (e) {}
  const S = new Set(o && o.dag === datum(nu) ? o.l : []), k = id => String(id).slice(0, 10);
  return { mag: id => !S.has(k(id)), kreeg: id => S.add(k(id)), json: () => JSON.stringify({ dag: datum(nu), l: [...S] }) }; };

// Duels waarin iemand aan zet is, of die net beslist zijn: [{sleutel, uid (wie het moet horen), titel, tekst}]. D = duelstand.js, L = [{id, a, b, an, bn, s, pa, pb, t}]
export function duelBerichten(D, L, nu) {
  return L.map(d => {
    const x = D.stand(d, nu), n = x.n; if (x.telaat && !x.klaar) return null;
    // beslist: de speler die het laatste potje niet afmaakte, weet het nog niet
    const wie = x.klaar ? (D.wie(n - 1) === 'a' ? 'b' : 'a') : x.zet, ander = d[(wie === 'a' ? 'b' : 'a') + 'n'], mij = d['p' + wie], zij = d['p' + (wie === 'a' ? 'b' : 'a')];
    const uren = Math.max(1, Math.round((x.tot - nu) / 36e5));
    return { sleutel: d.id + ':' + d.t + ':' + n, uid: d[wie], ...(x.klaar ? { titel: 'Het duel is beslist', tekst: (x.wint === wie ? 'Je won van ' + ander + ' met ' : ander + ' won met ') + Math.max(mij, zij) + '-' + Math.min(mij, zij) + '. Revanche?' }
      : n === 1 ? { titel: ander + ' daagt je uit', tekst: ander + ' haalde ' + d.s[0] + ' in Net-duik. Je hebt nog ' + uren + ' uur om dat te verslaan.' }
        : { titel: 'Jij bent aan zet', tekst: (x.beat != null ? ander + ' haalde ' + x.beat + ' in Net-duik. ' : 'Jij begint het volgende potje tegen ' + ander + '. ') + 'Je hebt nog ' + uren + ' uur.' }) };
  }).filter(Boolean);
}

// Uitnodigingen voor een live duel (live.js): meteen melden, want hij geldt tien minuten. Los van de ene melding per dag, maar hooguit één per
// tien minuten van dezelfde uitdager aan dezelfde speler. L = [{a, b, an, t}], gezien = ['a>b|tijd']. Geeft {B: berichten, gezien: wat nog telt}
export const LIVE = 10 * 60e3;
export function liveBerichten(L, gezien, nu) {
  const G = gezien.filter(x => nu - +String(x).split('|')[1] < LIVE), had = new Set(G.map(x => x.split('|')[0]));
  return { gezien: G, B: L.filter(d => nu - d.t < LIVE && !had.has(d.a + '>' + d.b)).map(d => ({ sleutel: d.a + '>' + d.b + '|' + nu, uid: d.b, titel: d.an + ' daagt je live uit',
    tekst: 'Speel nu samen Net-duik. Open de app, ' + d.an + ' wacht op je.', ttl: Math.max(30, Math.round((LIVE - (nu - d.t)) / 1000)) })) };
}
