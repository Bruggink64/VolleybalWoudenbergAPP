// Test van het rekenwerk achter "Worden we kampioen?" (kansreken.js) en de melding daarover, zonder internet: node tools/test-kans.mjs
import assert from 'node:assert/strict';
import '../kansreken.js';
import { kansBericht, kansTijd, wilKans, teamsVan } from './push-hulp.mjs';
const K = globalThis.vvwKansReken, nu = Date.parse('2027-01-12T09:00+01:00'), DAG = 864e5;
assert.deepEqual([[4, 0], [3, 1], [3, 2], [2, 3], [1, 3], [0, 4]].map(([x, y]) => K.punten(x, y)), [5, 4, 3, 2, 1, 0]);
// poule van 8, elk team speelt twee keer tegen elk ander; een lager nummer is sterker. n = aantal gespeelde wedstrijden
function poule(n, laatste) {
  const w = []; let i = 0;
  for (let r = 0; r < 14; r++) for (let k = 0; k < 4; k++) { const rij = [0, ...Array.from({ length: 7 }, (_, x) => 1 + (x + r) % 7)], a = rij[k], b = rij[7 - k], thuis = r % 2 ? b : a, uit = r % 2 ? a : b, g = i++ < n;
    w.push({ a: 't' + thuis, b: 't' + uit, t: g ? nu - (n - i + 9) * DAG : nu + (i - n) * DAG, ...(g ? (Math.abs(a - b) < 2 ? (thuis < uit ? { x: 3, y: 2 } : { x: 2, y: 3 }) : thuis < uit ? { x: 4, y: 0 } : { x: 1, y: 3 }) : {}) }); }
  if (laatste) w[n - 1].t = nu - DAG;
  const L = Array.from({ length: 8 }, (_, i) => ({ id: 't' + i, naam: 'Club ' + i + ' HS ' + (i + 1), punten: 0, gespeeld: 0 }));
  w.filter(x => x.x != null).forEach(x => { const f = id => L[+id.slice(1)]; f(x.a).punten += K.punten(x.x, x.y); f(x.b).punten += K.punten(x.y, x.x); f(x.a).gespeeld++; f(x.b).gespeeld++; });
  L.slice().sort((a, b) => b.punten - a.punten).forEach((l, i) => { l.plek = i + 1; });
  return { leden: L, wed: w, nu, poule: '/poule/test' };
}
const R = (n, i, extra) => K.reken({ ...poule(n, extra), mij: 't' + i });
assert.equal(R(8, 0).st, 'vroeg', 'na twee wedstrijden per team nog geen getal'); assert.equal(R(56, 0).st, 'niets', 'alles gespeeld'); assert.equal(K.reken({ ...poule(30), mij: 'onbekend' }).st, 'niets');
const a = R(30, 0), b = R(30, 0); assert.deepEqual(a, b, 'zelfde uitslagen, zelfde getal'); assert.equal(a.soort, 'titel'); assert.ok(a.kans > 40 && a.kans < 100, 'koploper ' + a.kans); assert.equal(a.van, null, 'geen wedstrijd deze week');
const titels = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const r = R(30, i); return r.soort === 'titel' ? r.kans : 0; }), som = titels.reduce((x, y) => x + y); assert.ok(som > 85 && som < 105, 'de titelkansen van alle teams samen zijn 100%: ' + titels);
const laag = R(30, 7); assert.notEqual(laag.soort, 'titel', 'hekkensluiter heeft een dichterbij doel');
const win = a.eigen.ons === 'a' ? '1-' : '0-', verl = a.eigen.ons === 'a' ? '0-' : '1-'; assert.ok(a.als[win] > a.als[verl], 'winst helpt: ' + JSON.stringify(a.als));
const v = R(30, 0, true); assert.ok(v.van != null, 'met een wedstrijd deze week staat er een verschil');
// strafpunten van de Nevobo blijven staan; een poule met een andere telling (mini's) rekenen we niet
const p = poule(30); p.leden[0].punten -= 25; assert.ok((r => r.soort !== 'titel' || r.kans < a.kans)(K.reken({ ...p, mij: 't0' })), 'strafpunten tellen mee');
const q = poule(30); q.leden.forEach(l => { l.punten *= 2; }); assert.equal(K.reken({ ...q, mij: 't0' }).st, 'niets', 'andere puntentelling');
// niemand kan de koploper nog inhalen
const z = poule(52); z.leden[0].punten += 60; assert.ok(K.reken({ ...z, mij: 't0' }).zeker);
assert.equal(K.redenTekst({ a: 'O.M.S. HS 3', b: 'Scylla HS 4', x: 3, y: 1, pa: 4, pb: 2 }), 'Scylla HS 4 verloor met 1-3 van O.M.S. HS 3.');
assert.equal(K.redenTekst({ a: 'Gemini HS 4', b: 'Woudenberg HS 3', x: 1, y: 3, ons: 'b' }, 'Jullie'), 'Jullie wonnen met 3-1 van Gemini HS 4.');
assert.equal(K.redenTekst({ a: 'Woudenberg HS 3', b: 'Gemini HS 4', x: 1, y: 3, ons: 'a' }, 'Heren 3', true), 'Heren 3 verloor met 1-3 van Gemini HS 4.');
assert.deepEqual(['DS 1', 'MB 2', 'XC 1'].map(K.teamNaam), ['Dames 1', 'Meiden B 2', 'XC 1']); assert.ok(K.mini('L4 1') && !K.mini('MC 1'));
// melding
const r = { soort: 'titel', tot: 1, kans: 77, van: 71, reden: { a: 'O.M.S. HS 3', b: 'Scylla HS 4', x: 3, y: 1, pa: 4, pb: 2, ons: '' } }, B = was => kansBericht(K, 'HS 3', r, was);
assert.deepEqual(B({ s: 'titel', tot: 1, p: 71 }), { titel: 'Heren 3: 77% kans op de titel', tekst: 'Dat was 71%. Scylla HS 4 verloor met 1-3 van O.M.S. HS 3. Kijk op Mijn wat er nog kan gebeuren.', d: 6 });
assert.equal(B({ s: 'titel', tot: 1, p: 74 }), null, 'klein verschil'); assert.equal(B(undefined), null, 'eerste keer'); assert.equal(B({ s: 'blijf', tot: 7, p: 40 }), null, 'ander doel');
assert.ok(!/Scylla/.test(B({ s: 'titel', tot: 1, p: 84 }).tekst), 'reden past niet bij een daling');
assert.equal(kansBericht(K, 'HS 3', { ...r, zeker: true }, { s: 'titel', tot: 1, p: 99 }).titel, 'Heren 3 wordt kampioen!'); assert.equal(kansBericht(K, 'HS 3', { ...r, zeker: true }, { s: 'zeker', tot: 1, p: 99 }), null);
assert.deepEqual(['07:59', '08:05', '12:00'].map(u => kansTijd(Date.parse('2027-01-12T' + u + '+01:00'))), [false, true, false]);
assert.deepEqual([wilKans(['hs3~', '!kans']), wilKans(['hs3', '!nieuws']), teamsVan(['hs3~', '!kans', '!nieuws'])], [true, false, ['hs3']]);
console.log('Kans van je team: alle tests goed');
