// Test van de meldingen-taken zonder internet: node tools/test-push.mjs (draait mee in .github/workflows/controle.yml)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stuurNaar, teamsVan, wachtVan, wilNieuws, nieuwsTijd, nieuwsTekst, wedAanDeBeurt, isNacht, complimentenVoor } from './push-hulp.mjs';
const id = x => x.toLowerCase().replace(/\W/g, ''), at = s => Date.parse(s), gezien = new Set();
const W = [{ t: at('2026-12-19T14:00+01:00'), team: 'DS 1' }, { t: at('2026-12-20T13:00+01:00'), team: 'HS 1' }];
const beurt = (s, g = gezien) => wedAanDeBeurt(W, at(s), g, id).map(w => w.team).join();
assert.equal(beurt('2026-12-18T17:00+01:00'), '', 'voor 17:30 nog niet');
assert.equal(beurt('2026-12-18T18:24+01:00'), 'DS 1', 'de avond ervoor');
assert.equal(beurt('2026-12-18T23:10+01:00'), '', 'niet laat op de avond');
assert.equal(beurt('2026-12-19T00:22+01:00'), '', 'na middernacht: niet in de nacht, en niet de wedstrijd van een dag later');
assert.equal(beurt('2026-12-19T08:37+01:00'), 'DS 1', 'gemist: de ochtend zelf');
assert.equal(beurt('2026-12-19T08:37+01:00', new Set(['2026-12-19:ds1'])), '', 'niet dubbel');
assert.equal(beurt('2026-12-19T13:45+01:00'), '', 'niet vlak voor of na het begin');
assert.equal(beurt('2026-12-19T19:00+01:00'), 'HS 1');
assert.ok(isNacht(at('2026-07-01T23:30+02:00')) && !isNacht(at('2026-07-01T22:30+02:00')), 'zomertijd');
assert.deepEqual(teamsVan(['ds1', 'mb1~'], 'wed'), ['ds1']); assert.deepEqual(teamsVan(['ds1', 'mb1~']), ['ds1', 'mb1']);
assert.deepEqual(teamsVan(['ds1', 'hs3?', 'mb1?t']), ['ds1'], 'wachten op akkoord: nog geen berichten van het team');
assert.deepEqual(wachtVan(['ds1', 'mb1~', 'hs3?', 'mb1?t', '../x?']), [{ team: 'hs3', trainer: false }, { team: 'mb1', trainer: true }]);
// clubnieuws op maandag
assert.deepEqual([teamsVan(['ds1', '!nieuws']), wilNieuws(['ds1', '!nieuws']), wilNieuws(['ds1']), wachtVan(['!nieuws'])], [['ds1'], true, false, []]);
assert.deepEqual(['2026-12-21T07:59+01:00', '2026-12-21T08:01+01:00', '2026-12-21T21:00+01:00', '2026-12-22T09:00+01:00'].map(s => nieuwsTijd(at(s))), [false, true, false, false]);
const U = (t, a, b, sa, sb) => ({ t: at(t), a, b, sa, sb }), ma = at('2026-12-21T08:05+01:00');
assert.deepEqual(nieuwsTekst([U('2026-12-19T14:00+01:00', 'Woudenberg DS 3', 'VC X DS 4', 4, 0), U('2026-12-19T15:00+01:00', 'Club Z MB 1', 'Woudenberg MB 1', 1, 3), U('2026-12-19T16:00+01:00', 'Woudenberg HS 2', 'Spirit HS 3', 0, 4),
  U('2026-12-19T09:00+01:00', 'Woudenberg L5 1', 'Y L5 1', 2, 1), U('2026-12-12T09:00+01:00', 'Woudenberg DS 1', 'Y DS 1', 4, 0)], ma),
  { titel: 'Woudenberg won 2 van de 3 wedstrijden', tekst: 'Dames 3 won met 4-0 van VC X DS 4. Meiden B 1 won met 3-1 van Club Z MB 1. Lees de rest op Home.' });
assert.equal(nieuwsTekst([U('2026-12-12T09:00+01:00', 'Woudenberg DS 1', 'Y DS 1', 4, 0)], ma), null, 'niet gespeeld: geen melding');
const a = e => ({ endpoint: e, keys: { p256dh: 'x', auth: 'y' }, t: 1 });
const nep = codes => { const n = []; return { n, async sendNotification(s, b, o) { n.push(s.endpoint); assert.equal(o.urgency, 'high'); assert.ok(!('t' in s)); const c = codes[s.endpoint].shift(); if (c) throw Object.assign(new Error('x'), { statusCode: c }); } }; };
const stuur = async (sub, codes) => { const w = nep(codes); return [await stuurNaar(w, JSON.stringify(sub), {}, 60, { wacht: 1 }), w.n.join()]; };
assert.deepEqual(await stuur(a('a'), { a: [0] }), [true, 'a'], 'oude vorm: één abonnement');
assert.deepEqual(await stuur([a('a'), a('b')], { a: [410], b: [0] }), [true, 'a,b'], 'telefoon verlopen, pc krijgt hem');
assert.deepEqual(await stuur([a('a'), a('b')], { a: [410], b: [404] }), ['weg', 'a,b']);
assert.deepEqual(await stuur(a('a'), { a: [503, 0] }), [true, 'a,a'], 'storing: opnieuw');
assert.deepEqual(await stuur(a('a'), { a: [500, 500, 500] }), [false, 'a,a,a']);
assert.deepEqual(await stuur(a('a'), { a: [400] }), [false, 'a'], 'fout verzoek: niet herhalen');
// wekker op Cloudflare (tools/planner/worker.js)
const { taken, default: worker } = await import('data:text/javascript,' + encodeURIComponent(readFileSync(new URL('./planner/worker.js', import.meta.url), 'utf8')));
const namen = s => taken(at(s)).map(x => x[0].slice(5, -4)).join();
assert.equal(namen('2026-12-18T23:00+01:00'), ''); assert.equal(namen('2026-12-18T12:15+01:00'), 'beheer,opkomst');
assert.equal(namen('2026-12-18T17:30+01:00'), 'beheer,opkomst,wedstrijd'); assert.equal(namen('2026-07-01T17:30+02:00'), 'beheer,opkomst,wedstrijd');
const echt = globalThis.fetch, post = []; let loopt = 'completed', code = 200;
globalThis.fetch = async (u, o) => { if (o.method === 'POST') post.push([u.split('/').at(-2), JSON.parse(o.body).inputs]); return { ok: code === 200, status: code, json: async () => ({ workflow_runs: [{ status: loopt }] }) }; };
const tik = () => worker.scheduled({ scheduledTime: at('2026-12-18T12:15+01:00') }, { GH_TOKEN: 'x' });
await tik(); assert.deepEqual(post, [['push-beheer.yml', { proef: '0' }], ['push-opkomst.yml', { proef: '0', wacht: '0' }]]);
loopt = 'in_progress'; await tik(); assert.equal(post.length, 2, 'loopt al: niet nog eens');
code = 401; await assert.rejects(tik(), /niet alles gestart/); globalThis.fetch = echt;
// seintje uit de app (POST /nu): start push-beheer meteen, met controles tegen misbruik
let acc = { localId: 'u1' }, runs = [], start = 0; const nuEcht = Date.now; Date.now = () => at('2026-12-18T12:15+01:00');
globalThis.fetch = async (u, o) => u.includes('accounts:lookup') ? { ok: !!acc, json: async () => ({ users: [acc] }) }
  : o.method === 'POST' ? (start++, assert.match(u, /push-beheer\.yml/), { ok: true }) : { ok: true, json: async () => ({ workflow_runs: runs }) };
const sein = async (body = { idToken: 'x' }, origin = 'https://bruggink64.github.io', method = 'POST') => { const r = await worker.fetch(new Request('https://w.dev/nu', { method, headers: { Origin: origin }, body: method === 'POST' ? JSON.stringify(body) : undefined }), { GH_TOKEN: 'x' }); return r.status + ' ' + (r.status === 204 ? '' : (await r.json()).status); };
const run = (status, s) => ({ status, created_at: new Date(Date.now() - s * 1000).toISOString() });
assert.equal(await sein(), '200 gestart'); assert.equal(start, 1);
runs = [run('in_progress', 9)]; assert.equal(await sein(), '200 gestart', 'bezig: achter in de rij');
runs = [run('pending', 2), run('in_progress', 9)]; assert.equal(await sein(), '200 staat al klaar');
runs = [1, 9, 20, 30, 40].map(s => run('completed', s)); assert.equal(await sein(), '429 te druk');
runs = []; assert.equal(await sein({ idToken: 'x' }, 'https://elders.nl'), '403 niet uit de app'); assert.equal(await sein({}), '400 geen inlogbewijs');
assert.equal(await sein(null, undefined, 'OPTIONS'), '204 '); acc = null; assert.equal(await sein(), '401 inlogbewijs ongeldig');
acc = { localId: 'u2' }; for (let i = 0; i < 20; i++) await sein(); assert.equal(await sein(), '429 te vaak');
acc = { localId: 'u3' }; Date.now = () => at('2026-12-18T23:30+01:00'); start = 0; assert.equal(await sein(), '200 nacht'); assert.equal(start, 0);
Date.now = nuEcht; globalThis.fetch = echt;
// welke wijzigingen in de app geven een seintje (suggestie.js)
const bron = readFileSync(new URL('../suggestie.js', import.meta.url), 'utf8'), fn = bron.slice(bron.indexOf('function geeftMelding('), bron.indexOf('let accNu=0;'));
const maak = nieuw => new Function('versAccount', fn + 'return geeftMelding;')(() => nieuw), gm = maak(false), D = 'https://firestore.googleapis.com/v1/projects/p/databases/(default)/documents';
const sv = x => ({ stringValue: x }), w = (pad, fields, method = 'PATCH') => gm(D + '/' + pad + '?key=k', { method, body: JSON.stringify({ fields }) });
assert.ok(w('teamspeler/ds1_u', { team: sv('ds1'), status: sv('nieuw') })); assert.ok(w('teamspeler/ds1_u', { status: sv('ok') })); assert.ok(!w('teamspeler/ds1_u', { nr: sv('7') })); assert.ok(w('teamspeler/ds1_u', { status: sv('nee') }));
assert.ok(w('rollen/u', { officieel: { booleanValue: true } })); assert.ok(!w('rollen/u', { officieel: { booleanValue: false } }));
assert.ok(w('aanmeldingen/u', { trainer: sv('["DS 1"]') })); assert.ok(!w('aanmeldingen/u', { naam: sv('Jan') })); assert.ok(maak(true)(D + '/aanmeldingen/u?key=k', { method: 'PATCH', body: '{}' }));
assert.ok(w('spelersinfo/ds1', { prik: sv(JSON.stringify([{ i: 'a', m: 1 }])) })); assert.ok(!w('spelersinfo/ds1', { prik: sv(JSON.stringify([{ i: 'a', m: 0 }])) })); assert.ok(!w('spelersinfo/ds1', { tt: sv('[]') }));
assert.ok(w('teamhulp/x', { ruil: { booleanValue: true } })); assert.ok(!w('teamhulp/x', { ruil: { booleanValue: false } })); assert.ok(w('suggesties/x', { status: sv('verwerkt') }));
assert.ok(!w('aanwezig/x', { status: sv('nieuw') })); assert.ok(!gm(D + '/teamspeler/x', { method: 'DELETE' })); assert.ok(!gm(D + '/teamspeler/x')); assert.ok(!gm(D + ':runQuery?key=k', { method: 'POST', body: '{"trainer":1}' }));
// complimenten: alleen de toestellen van de ontvanger die de melding aan hebben, en een seintje zodra er een gegeven is
const cd = (n, naar) => ({ name: 'x/' + n, fields: { naar: sv(naar) } }), cv = complimentenVoor([cd('a', 'u1'), cd('b', 'u1'), cd('c', 'u2')], [{ d: 1, acc: 'u1', keuze: ['cmp'] }, { d: 2, acc: 'u1', keuze: ['opk'] }, { d: 3, acc: '', keuze: ['cmp'] }, { d: 4, acc: 'u3', keuze: ['cmp'] }]);
assert.deepEqual(cv.map(x => [x.d, x.L.length]), [[1, 2]]); assert.ok(w('compliment/ds1_t202701051900_u', { z: sv('pass') })); assert.ok(!w('komt/ds1_t202701051900_u', { naam: sv('Sam') }));
console.log('Meldingen-taken: alle tests goed');
