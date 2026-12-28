// Automatische back-up van de database naar Google Drive (Google Apps Script, gratis). Draait in het Google-account van de beheerder,
// dus er is geen sleutel en er komt niets langs GitHub. Uitleg en instellen: README.md in deze map. Test: tools/test-back-up.mjs.
// - Elke nacht per club één bestand in de map 'VolleybalApp back-ups', in dezelfde vorm als de knop bij Beheer > Back-up (kopie.js).
// - Het script kan in Drive alleen bij bestanden die het zelf maakte (recht drive.file), niet bij de rest.
// - Mislukt een club, dan gaat de andere gewoon door en stuurt Google een mail over de mislukte uitvoering.
const CLUBS = [
  { naam: 'woudenberg', project: 'vv-woudenberg-trainersapp' },
  { naam: 'keistad', project: 'keistad-volleybalapp' },
];
// Zelfde lijst als LIJST in kopie.js (de test bewaakt dat). Bewust niet: trainersopslag en spelervolg. De app belooft trainers
// dat alleen zijzelf die kunnen openen.
const LIJST = ['aanmeldingen', 'rollen', 'teamspeler', 'teamdata', 'spelersinfo', 'teamhulp', 'aanwezig', 'focus', 'cluboefeningen',
  'suggesties', 'suggestienamen', 'leerlijn', 'uitnodigingen', 'spelerlinks', 'spelscores', 'ouderscores', 'spelteams', 'spelclub',
  'mvp', 'challenge', 'totostand', 'beheerders', 'beheerlog', 'verwijderd'];
const DAGEN = 30; // zo lang blijft een kopie staan
const MAP = 'VolleybalApp back-ups';
const API = 'https://firestore.googleapis.com/v1/';

// ---------- eenmalig: kies deze functie en druk op Uitvoeren. Nog een keer mag gerust. ----------
function instellen() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'backup').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('backup').timeBased().everyDays(1).atHour(4).inTimezone('Europe/Amsterdam').create();
  backup();
}

// ---------- elke nacht ----------
function backup() {
  const fouten = [];
  CLUBS.forEach(club => { try { bewaar(club); } catch (e) { fouten.push(club.naam + ': ' + e.message); } });
  if (fouten.length) throw new Error('Back-up niet in orde. ' + fouten.join(' | '));
}

function bewaar(club) {
  const V = {}; let n = 0;
  LIJST.forEach(col => { V[col] = lees(club, col); n += V[col].length; });
  if (!n) throw new Error('de database gaf niets terug, er is geen kopie gemaakt');
  const nu = new Date(), naam = club.naam + '-' + Utilities.formatDate(nu, 'Europe/Amsterdam', 'yyyy-MM-dd') + '.json';
  const tekst = JSON.stringify({ app: 'VolleybalApp', soort: 'kopie', club: club.naam, tijd: nu.toISOString(), aantal: n, verzamelingen: V });
  const map = mapId(), oud = kopieen(club, map), vorige = oud[0];
  const f = Drive.Files.create({ name: naam, parents: [map], mimeType: 'application/json', appProperties: { aantal: String(n) } }, Utilities.newBlob(tekst, 'application/json', naam));
  // teruglezen: pas als het bestand in Drive klopt, mag er iets ouds weg
  if (JSON.parse(leesBestand(f.id)).aantal !== n) throw new Error('de kopie in Drive klopt niet');
  console.log(naam + ': ' + n + ' gegevens');
  // veel minder dan de vorige keer: misschien is er iets gewist. Dan niets opruimen en een seintje geven.
  const was = vorige ? Number((vorige.appProperties || {}).aantal) || 0 : 0;
  if (n < was / 2) throw new Error('er zijn nog maar ' + n + ' gegevens, de vorige keer ' + was + '. De kopie is gemaakt en er is niets opgeruimd');
  oud.filter(x => x.name === naam).forEach(x => Drive.Files.remove(x.id)); // tweede keer op één dag
  const grens = Utilities.formatDate(new Date(nu.getTime() - DAGEN * 864e5), 'Europe/Amsterdam', 'yyyy-MM-dd');
  oud.filter(x => x.name !== naam && x.name.slice(club.naam.length + 1, -5) < grens).forEach(x => Drive.Files.remove(x.id));
}

// ---------- terugzetten: alleen wat er niet meer is ----------
// Overschrijft en wist nooit iets. Vul in, voer uit met PROEF true (telt alleen), kijk in het logboek, en zet PROEF dan op false.
const TERUG = { bestand: 'woudenberg-2026-12-31.json', verzamelingen: [], PROEF: true }; // verzamelingen leeg = alles
function terugzetten() {
  const club = CLUBS.filter(c => TERUG.bestand.indexOf(c.naam + '-') === 0)[0];
  if (!club) throw new Error('onbekende club in ' + TERUG.bestand);
  const f = kopieen(club, mapId()).filter(x => x.name === TERUG.bestand)[0];
  if (!f) throw new Error(TERUG.bestand + ' staat niet in de map');
  const V = JSON.parse(leesBestand(f.id)).verzamelingen, uit = {};
  Object.keys(V).filter(c => !TERUG.verzamelingen.length || TERUG.verzamelingen.indexOf(c) >= 0).forEach(col => {
    const er = {}; lees(club, col).forEach(d => { er[d.id] = 1; });
    const weg = V[col].filter(d => !er[d.id]); if (!weg.length) return;
    uit[col] = weg.length; if (TERUG.PROEF) return;
    for (let i = 0; i < weg.length; i += 200) {
      const r = vraag(club, ':batchWrite', { writes: weg.slice(i, i + 200).map(d => ({
        update: { name: wortel(club) + '/' + col + '/' + d.id, fields: d.velden }, currentDocument: { exists: false } })) });
      const mis = (r.status || []).filter(s => s.code).length;
      if (mis) throw new Error(col + ': ' + mis + ' gegevens niet teruggezet');
    }
  });
  console.log((TERUG.PROEF ? 'Proef, niets veranderd. Terug te zetten: ' : 'Teruggezet: ') + (JSON.stringify(uit) === '{}' ? 'niets, alles is er nog' : JSON.stringify(uit)));
  return uit;
}

// ---------- hulp ----------
function wortel(club) { return 'projects/' + club.project + '/databases/(default)/documents'; }
function vraag(club, pad, body) {
  const o = { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': club.project } };
  if (body) { o.method = 'post'; o.contentType = 'application/json'; o.payload = JSON.stringify(body); }
  for (let poging = 1; ; poging++) {
    const r = UrlFetchApp.fetch(API + wortel(club) + pad, o), c = r.getResponseCode();
    if (c === 200) return JSON.parse(r.getContentText());
    if (poging < 3 && (c === 429 || c >= 500)) { Utilities.sleep(3000 * poging); continue; }
    let m = ''; try { m = JSON.parse(r.getContentText()).error.message; } catch (e) {}
    throw new Error('Firestore antwoordt ' + c + ' ' + m.slice(0, 200));
  }
}
function lees(club, col) {
  const L = []; let pt = '';
  do {
    const j = vraag(club, '/' + col + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''));
    (j.documents || []).forEach(d => L.push({ id: d.name.split('/').pop(), velden: d.fields || {} }));
    pt = j.nextPageToken || '';
  } while (pt);
  return L;
}
// de map is van dit script; weggegooid of nog niet gemaakt = een nieuwe
function mapId() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('map');
  if (id) { try { if (!Drive.Files.get(id, { fields: 'id,trashed' }).trashed) return id; } catch (e) { if (!/not found/i.test(e.message)) throw e; } }
  const m = Drive.Files.create({ name: MAP, mimeType: 'application/vnd.google-apps.folder' });
  P.setProperty('map', m.id); return m.id;
}
// kopieën van deze club, nieuwste eerst
function kopieen(club, map) {
  const L = []; let pt;
  do {
    const r = Drive.Files.list({ q: "'" + map + "' in parents and trashed = false", pageSize: 200, pageToken: pt, fields: 'nextPageToken,files(id,name,appProperties)' });
    L.push.apply(L, r.files || []); pt = r.nextPageToken;
  } while (pt);
  return L.filter(f => new RegExp('^' + club.naam + '-\\d{4}-\\d\\d-\\d\\d\\.json$').test(f.name)).sort((a, b) => (a.name < b.name ? 1 : -1));
}
function leesBestand(id) {
  const r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media', { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
  if (r.getResponseCode() !== 200) throw new Error('Drive antwoordt ' + r.getResponseCode() + ' bij het teruglezen');
  return r.getContentText('UTF-8');
}
