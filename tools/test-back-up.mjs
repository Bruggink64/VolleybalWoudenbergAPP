// Test van tools/back-up/Code.gs met een nagemaakte database en Drive. Draait bij elke pull request. Lokaal: node tools/test-back-up.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const lees = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const WB = 'vv-woudenberg-trainersapp', KS = 'keistad-volleybalapp';

function wereld(dag = '2027-01-31') {
  const W = { nu: Date.parse(dag + 'T03:10:00Z'), db: { [WB]: {}, [KS]: {} }, F: new Map(), props: {}, trig: [], stuk: null, log: [], nr: 0 };
  const antw = (c, j) => ({ getResponseCode: () => c, getContentText: () => (typeof j === 'string' ? j : JSON.stringify(j)) });
  class Datum extends Date { constructor(...a) { super(...(a.length ? a : [W.nu])); } }
  const ctx = {
    Date: Datum, console: { log: x => W.log.push(x) },
    Utilities: { sleep() {}, newBlob: t => t, formatDate: d => new Date(+d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => W.props[k] || null, setProperty: (k, v) => { W.props[k] = v; } }) },
    ScriptApp: { getOAuthToken: () => 'tok', getProjectTriggers: () => [...W.trig], deleteTrigger: t => W.trig.splice(W.trig.indexOf(t), 1),
      newTrigger: f => { const t = { getHandlerFunction: () => f, timeBased: () => t, everyDays: () => t, atHour: () => t, inTimezone: () => t, create: () => { W.trig.push(t); } }; return t; } },
    Drive: { Files: {
      create: (m, blob) => { const id = 'f' + ++W.nr; W.F.set(id, { id, ...m, blob }); return { id }; },
      get: id => { if (!W.F.has(id)) throw new Error('File not found'); return W.F.get(id); },
      remove: id => { assert(W.F.delete(id)); },
      list: ({ q }) => ({ files: [...W.F.values()].filter(f => q.startsWith("'" + (f.parents || [])[0] + "'")) }) } },
    UrlFetchApp: { fetch: (url, o) => {
      assert.equal(o.headers.Authorization, 'Bearer tok');
      const m = /files\/(\w+)\?alt=media/.exec(url); if (m) return antw(200, W.F.get(m[1]).blob);
      const [, p, rest] = /projects\/([^/]+)\/databases\/\(default\)\/documents(.*)$/.exec(url);
      assert.equal(o.headers['x-goog-user-project'], p);
      if (W.stuk === p) return antw(403, { error: { message: 'geen toegang' } });
      const D = W.db[p];
      if (rest === ':batchWrite') return antw(200, { status: JSON.parse(o.payload).writes.map(w => {
        const [col, id] = w.update.name.split('/').slice(-2); if ((D[col] = D[col] || {})[id]) return { code: 6 };
        assert.equal(w.currentDocument.exists, false); D[col][id] = w.update.fields; return {}; }) });
      const u = new URL('http://x' + rest), col = u.pathname.slice(1), van = +(u.searchParams.get('pageToken') || 0), alle = Object.entries(D[col] || {});
      return antw(200, { documents: alle.slice(van, van + 300).map(([id, fields]) => ({ name: 'x/' + col + '/' + id, fields })), ...(van + 300 < alle.length ? { nextPageToken: String(van + 300) } : {}) });
    } },
  };
  vm.createContext(ctx);
  vm.runInContext(lees('./back-up/Code.gs') + '\n;globalThis.X={LIJST,TERUG,CLUBS};', ctx);
  W.ctx = ctx; W.namen = () => [...W.F.values()].filter(f => f.parents).map(f => f.name).sort();
  return W;
}
const vul = (W, n = 700) => { for (const p of [WB, KS]) { W.db[p].teamspeler = Object.fromEntries(Array.from({ length: n }, (_, i) => ['mb1_u' + i, { naam: { stringValue: 'Zoë ' + i }, nr: { integerValue: String(i) } }])); W.db[p].rollen = { u1: { teams: { arrayValue: { values: [{ stringValue: 'mb1' }] } } } }; W.db[p].trainersopslag = { u1: {} }; } };
let k = 0; const test = (naam, f) => { f(); k++; console.log('OK   ' + naam); };

test('zelfde lijst als de knop in de app', () => {
  const app = [...lees('../kopie.js').match(/const LIJST=(\[\[[\s\S]*?\]\]);/)[1].matchAll(/\['(\w+)',/g)].map(m => m[1]);
  assert.deepEqual([...wereld().ctx.X.LIJST], app);
});
test('instellen: één nachtelijke taak, ook na twee keer, en meteen een volledige kopie per club', () => {
  const W = wereld(); vul(W); W.ctx.instellen(); W.ctx.instellen();
  assert.equal(W.trig.length, 1);
  assert.deepEqual(W.namen(), ['keistad-2027-01-31.json', 'woudenberg-2027-01-31.json']);
  const j = JSON.parse([...W.F.values()].find(f => f.name.startsWith('woud')).blob);
  assert.equal(j.aantal, 701); assert.equal(j.verzamelingen.teamspeler.length, 700); assert(!('trainersopslag' in j.verzamelingen));
});
test('na 30 dagen opgeruimd, bestanden van een ander blijven staan', () => {
  const W = wereld('2027-01-01'); vul(W); W.ctx.instellen();
  const map = W.props.map; W.F.set('eigen', { id: 'eigen', name: 'notitie.txt', parents: [map] });
  for (let d = 1; d <= 40; d++) { W.nu += 864e5; W.ctx.backup(); }
  assert.equal(W.namen().filter(n => n.startsWith('woud')).length, 31); assert(W.F.has('eigen'));
});
test('één club stuk: de andere gaat door, de taak meldt een fout en ruimt daar niets op', () => {
  const W = wereld('2027-01-01'); vul(W); W.ctx.backup(); W.stuk = WB; W.nu += 60 * 864e5;
  assert.throws(() => W.ctx.backup(), /woudenberg: Firestore antwoordt 403 geen toegang$/);
  assert.deepEqual(W.namen(), ['keistad-2027-03-02.json', 'woudenberg-2027-01-01.json']);
});
test('lege database: geen kopie, wel een fout', () => { const W = wereld(); assert.throws(() => W.ctx.backup(), /niets terug/); assert.deepEqual(W.namen(), []); });
test('plots de helft weg: kopie gemaakt, niets opgeruimd, wel een seintje', () => {
  const W = wereld('2027-01-01'); vul(W); W.ctx.backup(); W.nu += 45 * 864e5; W.db[WB].teamspeler = {};
  assert.throws(() => W.ctx.backup(), /nog maar 1 gegevens, de vorige keer 701/);
  assert.equal(W.namen().filter(n => n.startsWith('woud')).length, 2);
});
test('terugzetten: proef verandert niets, echt zet alleen terug wat weg is en overschrijft niets', () => {
  const W = wereld(); vul(W); W.ctx.backup(); const D = W.db[WB], was = structuredClone(D);
  for (let i = 0; i < 450; i++) delete D.teamspeler['mb1_u' + i]; D.teamspeler.mb1_u500 = { naam: { stringValue: 'Nieuw' } };
  const T = W.ctx.X.TERUG; T.bestand = 'woudenberg-2027-01-31.json';
  assert.equal(W.ctx.terugzetten().teamspeler, 450); assert.equal(Object.keys(D.teamspeler).length, 250);
  T.PROEF = false; W.ctx.terugzetten();
  assert.equal(Object.keys(D.teamspeler).length, 700); assert.deepEqual(JSON.parse(JSON.stringify(D.teamspeler.mb1_u3)), was.teamspeler.mb1_u3);
  assert.equal(D.teamspeler.mb1_u500.naam.stringValue, 'Nieuw');
});
console.log(k + ' tests goed');
