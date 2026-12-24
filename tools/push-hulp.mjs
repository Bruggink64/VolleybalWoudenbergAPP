// Gedeeld door de meldingen-taken (push-wedstrijd, push-opkomst, push-beheer, spel-teams). Getest met tools/test-push.mjs.
export const TZ = 'Europe/Amsterdam';
export const datum = ms => new Date(ms).toLocaleDateString('sv-SE', { timeZone: TZ }); // jjjj-mm-dd, Nederlandse tijd
export const uurNu = ms => { const [u, m] = new Date(ms).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).split(':'); return (+u % 24) + +m / 60; };
export const isNacht = ms => { const u = uurNu(ms); return u >= 23 || u < 7; }; // dan geen meldingen naar spelers en ouders

// Teams van een abonnement in pushabo. '<team>~' = dit team hoort erbij, maar zonder de wedstrijdmelding (push.js).
export const teamsVan = (lijst, soort) => lijst.filter(x => !x.includes('?')).filter(x => soort !== 'wed' || !x.endsWith('~')).map(x => x.replace(/~$/, ''));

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
