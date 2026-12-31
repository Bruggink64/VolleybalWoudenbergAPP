// Test van "Wie van ons?" (dagvragen.js), het Net-duik-duel (duelstand.js) en de meldingen daarbij, zonder internet: node tools/test-dagvraag.mjs
import assert from 'node:assert/strict';
import '../dagvragen.js';
import '../duelstand.js';
import { perDag, duelBerichten } from './push-hulp.mjs';
const Q = globalThis.vvwDagvragen, D = globalThis.vvwDuelstand, at = s => Date.parse(s);
assert.deepEqual(['2027-01-12T15:59+01:00', '2027-01-12T16:00+01:00', '2027-01-13T00:05+01:00', '2027-07-01T15:59+02:00', '2027-07-01T16:00+02:00', '2027-01-01T09:00+01:00'].map(s => Q.ronde(at(s))), ['20270111', '20270112', '20270112', '20270630', '20270701', '20261231']);
assert.equal(new Set(Q.L.map(x => x[0])).size, Q.L.length, 'elk nummer één keer'); assert.equal(new Set(Q.L.map(x => x[1])).size, Q.L.length); assert.ok(Q.L.every(([q, t]) => /^v\d+$/.test(q) && /^Wie .{8,70}\?$/.test(t)));
{ const w = new Set(); let d = '20270101'; for (let i = 0; i < Q.L.length; i++) { w.add(Q.voor(d)[0]); d = Q.erbij(d, 1); } assert.equal(w.size, Q.L.length, 'geen herhaling voor de lijst op is'); }
assert.deepEqual([['ds1', null], ['ds1', false], ['mb1', null], ['mb1', false], ['mb1', true], ['l41', null], ['n51', null], ['l41', true], ['cmv61', true]].map(x => Q.magTeam(...x)), [true, false, true, false, true, false, false, false, false], 'standaard aan bij senioren en jeugd, uitzetten blijft uit, minis nooit');
const N = ['Bram', 'Lars', 'Tim', 'Ada', 'Bo'], st = (...l) => l.map(s => ({ s, q: 'v1' }));
assert.deepEqual(Q.telling(st('Bram', 'Bram', 'Lars'), N), { s: 'Bram', n: 3, q: 'v1' }); assert.equal(Q.telling(st('Bram', 'Bram'), N), null, 'te weinig stemmen');
assert.equal(Q.telling(st('Bram', 'Bram', 'Iets lelijks'), N), null, 'alleen namen uit het team'); assert.equal(Q.telling(st('Bram', 'Lars', 'Tim'), N).s, 'Bram, Lars en Tim'); assert.equal(Q.telling(st('Bram', 'Lars', 'Tim', 'Ada'), N).s, '');
// duel: a opent, b maakt af en opent, a maakt af en opent
assert.equal([0, 1, 2, 3, 4, 5, 6, 7].map(D.wie).join(''), 'abbaabba');
let d = { id: 'ds3_a', a: 'ua', b: 'ub', an: 'Ada', bn: 'Bo', s: [30], pa: 0, pb: 0, t: at('2027-01-12T10:00+01:00') }; const nu = at('2027-01-12T12:00+01:00');
const zet = x => { d = { ...d, ...D.erbij(d, x) }; return [D.stand(d, nu).zet, d.pa, d.pb].join(); };
assert.equal(D.stand(d, nu).beat, 30); assert.deepEqual([31, 12, 12, 40, 0].map(zet), ['b,0,1', 'a,0,1', 'a,0,1', 'b,0,1', 'b,1,1']);
assert.deepEqual([10, 20].map(zet), ['a,1,1', 'a,2,1']); assert.deepEqual([50, 3].map(zet), ['b,2,1', ',3,1']); assert.equal(D.stand(d, nu).wint, 'a');
const B = (x, t = nu) => duelBerichten(D, [{ id: 'q', a: 'ua', b: 'ub', an: 'Ada', bn: 'Bo', pa: 0, pb: 0, t: at('2027-01-12T10:00+01:00'), ...x }], t)[0];
assert.deepEqual([B({ s: [30] }).uid, B({ s: [30] }).titel, B({ s: [30] }).tekst], ['ub', 'Ada daagt je uit', 'Ada haalde 30 in Net-duik. Je hebt nog 46 uur om dat te verslaan.']);
assert.deepEqual([B({ s: [30, 31, 12], pb: 1 }).uid, B({ s: [30, 31, 12], pb: 1 }).tekst], ['ua', 'Bo haalde 12 in Net-duik. Je hebt nog 46 uur.']); assert.equal(B({ s: [30, 31], pb: 1 }).uid, 'ub', 'zelf nog het volgende potje openen');
assert.deepEqual([B({ s: d.s, pa: 3, pb: 1 }).uid, B({ s: d.s, pa: 3, pb: 1 }).tekst], ['ua', 'Je won van Bo met 3-1. Revanche?']); assert.equal(B({ s: [30] }, nu + 49 * 36e5), undefined, 'te laat');
const P = perDag('', nu); assert.ok(P.mag('abcdefghijkl')); P.kreeg('abcdefghijkl'); assert.ok(!perDag(P.json(), nu + 6 * 36e5).mag('abcdefghijkl')); assert.ok(perDag(P.json(), nu + 24 * 36e5).mag('abcdefghijkl'));
console.log('Wie van ons? en duel: alle tests goed');
