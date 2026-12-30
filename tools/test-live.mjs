// Test van het live duel (live.js) zonder internet: de bal van de ander, de stroom en de meldingen. node tools/test-live.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { liveBerichten } from './push-hulp.mjs';
const w = {}; vm.runInNewContext(fs.readFileSync(new URL('../live.js', import.meta.url), 'utf8'), { window: w });
const { plekVan, tikken, zet, traag, eens } = w.vvwLive, K = { GRAV: 1260, FLAP: -425, MAXV: 580, STAP: 240, HR: 14.5, PH: 508 }, plat = x => JSON.parse(JSON.stringify(x));
const E = tikken({ 0: '0,229,0,0', 1: '100,215,1,0', 10: '300,400,4,1', 2: '180,200,1,0' });
assert.deepEqual(plat(E.map(e => e.n)), [0, 100, 180, 300]);
assert.deepEqual(tikken(['0,229,0,0', null, 'stuk']).length, 1);
assert.equal(plekVan([], 50, K), null);
assert.equal(plekVan(E, 0, K).y, 229);
assert.ok(plekVan(E, 40, K).y < 229 && plekVan(E.slice(0, 1), 160, K).y > plekVan(E.slice(0, 1), 90, K).y); // eerst omhoog, dan vallen
assert.equal(plekVan(E, 100, K).y, 215); // op een tik precies wat de ander doorgaf
assert.deepEqual(plat(plekVan(E, 900, K)), { stap: 300, y: 400, af: true });
assert.deepEqual(plat(plekVan(E.slice(0, 1), 5000, K)), { stap: 5000, y: 229, af: true }); // niets meer gehoord: niet op de vloer blijven liggen
const T = traag(); assert.equal(T.op(10), 60); T.bij(200); assert.equal(T.op(20), 230); for (let i = 0; i < 8; i++) T.bij(20); assert.equal(T.op(120), 220); assert.equal(T.op(9000), 60); T.bij(5000); assert.equal(T.op(9001), 960);
let D = zet(null, '/', { b: 'x', in: { a: 1 } }); D = zet(D, '/p/1/a/0', '0,1,0,0'); D = zet(D, '/', { 'k/a': 1, 'k/b': 2 }, true);
assert.deepEqual(plat(D), { b: 'x', in: { a: 1 }, p: { 1: { a: { 0: '0,1,0,0' } } }, k: { a: 1, b: 2 } });
assert.equal(zet(D, '/', null), null);
const nu = 1e12, L = [{ a: 'x', b: 'y', an: 'Ada', t: nu - 60e3 }, { a: 'z', b: 'y', an: 'Cas', t: nu - 11 * 60e3 }];
const r = liveBerichten(L, [], nu); assert.equal(r.B.length, 1); assert.equal(r.B[0].uid, 'y'); assert.equal(r.B[0].ttl, 540);
assert.equal(liveBerichten(L, [r.B[0].sleutel], nu + 60e3).B.length, 0); // opnieuw uitnodigen binnen tien minuten: geen tweede melding
assert.deepEqual(liveBerichten([], [r.B[0].sleutel], nu + 11 * 60e3).gezien, []);
assert.deepEqual([eens([3, 1], [1, 1], false), eens([0, 0], [2, 5], true), eens([2, 1], [1, 2], true), eens([2, 1], [1, 2], false)], [[3, 1], [2, 5], [2, 1], [1, 2]]); // langste telling, anders die van de uitdager
console.log('Live duel: alle tests goed');
