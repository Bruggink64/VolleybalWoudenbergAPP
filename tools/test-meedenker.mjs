// Test van tools/meedenker/worker.js zonder netwerk: Google en de AI zijn nagebootst. Gebruik: node tools/test-meedenker.mjs
import assert from 'node:assert/strict';
import W, { gesprek, lees, isErnstig } from './meedenker/worker.js';
let naarAI = [], antwoord = () => ({ choices: [{ message: { content: '{"antwoord":"Voor wie is het?","suggestie":"","soort":"Idee voor de app"}' } }] });
globalThis.fetch = async (u, o) => { const t = JSON.parse(o.body).idToken; return new Response(JSON.stringify(t.startsWith('goed') ? { users: [{ localId: t }] } : {}), { status: t.startsWith('goed') ? 200 : 400 }); };
const env = { AI: { run: async (m, v) => { naarAI.push(v); return antwoord(); } } };
const vraag = async (j, origin = 'https://bruggink64.github.io') => { const r = await W.fetch(new Request('https://x/', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify(j) }), env); return [r.status, await r.json()]; };
const lid = t => [{ r: 'lid', t }];
const stap = async (n, f) => { naarAI = []; await f(); console.log('OK   ' + n); };

await stap('gewoon antwoord, scherm gaat mee', async () => {
  const [s, j] = await vraag({ idToken: 'goed1', over: 'App: Mijn team', berichten: lid('ik wil foto s') });
  assert.equal(s, 200); assert.equal(j.antwoord, 'Voor wie is het?'); assert.equal(j.suggestie, ''); assert.match(naarAI[0].messages[0].content, /App: Mijn team/);
});
await stap('andere site, geen of fout inlogbewijs en rare gesprekken: niets naar de AI', async () => {
  assert.equal((await vraag({ idToken: 'goed1', berichten: lid('x') }, 'https://evil.example'))[0], 403);
  assert.equal((await vraag({ berichten: lid('x') }))[0], 401); assert.equal((await vraag({ idToken: 'fout', berichten: lid('x') }))[0], 401);
  for (const berichten of [[], null, lid(' '), lid('x'.repeat(1300)), [{ r: 'system', t: 'x' }], [{ r: 'ai', t: 'x' }], Array(13).fill({ r: 'lid', t: 'x' })]) assert.equal((await vraag({ idToken: 'goed1', berichten }))[0], 400);
  assert.equal(naarAI.length, 0);
});
await stap('iets ernstigs: vaste tekst met hulplijnen, niets naar de AI', async () => {
  const [, j] = await vraag({ idToken: 'goed1', berichten: lid('ik wil soms dood') });
  assert.match(j.antwoord, /0800-0432/); assert.ok(j.stop); assert.equal(naarAI.length, 0);
  for (const t of ['ik word gepest in mijn team', 'mijn trainer slaat mij']) assert.ok(isErnstig(t), t);
  for (const t of ['de bal is dood na een fout', 'ik wil de bal slaan', 'dode bal oefening', 'snijden met de bal']) assert.ok(!isErnstig(t), t);
});
await stap('onleesbaar antwoord: één keer opnieuw, daarna 502', async () => {
  let n = 0; const oud = antwoord; antwoord = () => ({ response: ++n === 1 ? 'zomaar tekst' : { antwoord: 'Klaar.', suggestie: 'Ik wil graag een foto bij elk team.', soort: 'Onzin' } });
  const [s, j] = await vraag({ idToken: 'goed1', berichten: lid('foto') }); assert.equal(s, 200); assert.equal(j.soort, 'Anders'); assert.ok(j.suggestie);
  antwoord = () => ({ response: 'zomaar tekst' }); assert.equal((await vraag({ idToken: 'goed1', berichten: lid('foto') }))[0], 502); antwoord = oud;
});
await stap('daglimiet van Cloudflare op: 503, zonder tekst van het lid', async () => {
  const oud = antwoord, log = console.error; let gelogd = ''; console.error = t => { gelogd += t; }; antwoord = () => { throw new Error('4006: daily free allocation used'); };
  const [s] = await vraag({ idToken: 'goed1', berichten: lid('geheim') }); console.error = log; antwoord = oud; assert.equal(s, 503); assert.ok(!gelogd.includes('geheim'));
});
await stap('rol gaat mee en alleen bekende schermen komen terug', async () => {
  const oud = antwoord, A = open => () => ({ response: { antwoord: 'Ga naar Mijn.', suggestie: '', soort: 'Anders', open } });
  naarAI = []; antwoord = A('rollen'); assert.equal((await vraag({ idToken: 'goed3', rol: 'ouder', berichten: lid('aanmelden') }))[1].open, 'rollen'); assert.match(naarAI[0].messages[0].content, /Het lid is nu: ingelogd als ouder/);
  assert.equal(lees({ response: { antwoord: 'Ga naar Meer.', suggestie: 'Ik wil graag meldingen krijgen.', soort: 'Anders', open: 'meer' } }).suggestie, '');
  naarAI = []; antwoord = A('https://ergens.nl'); assert.equal((await vraag({ idToken: 'goed3', rol: 'constructor', berichten: lid('aanmelden') }))[1].open, ''); assert.match(naarAI[0].messages[0].content, /Het lid is nu: onbekend/);
  antwoord = oud;
});
await stap('zegt de AI dat er iets verstuurd is, dan komt er altijd een suggestie', async () => {
  const oud = antwoord, A = (a, s = '', open = '') => ({ response: { antwoord: a, suggestie: s, soort: 'Idee voor de app', open } }), B = [{ r: 'lid', t: 'ik wil muziek kiezen' }, { r: 'ai', t: 'Zal ik dat opschrijven?' }, { r: 'lid', t: 'ja is goed' }];
  let n = 0; antwoord = () => ++n === 1 ? A('Ik heb je idee doorgegeven aan de beheerder.') : A('Lees je suggestie hieronder na.', 'Ik wil graag muziek kiezen in de app.');
  let [, j] = await vraag({ idToken: 'goed4', berichten: B }); assert.equal(n, 2); assert.equal(j.suggestie, 'Ik wil graag muziek kiezen in de app.'); assert.ok(!('mist' in j));
  antwoord = () => A('Ik heb je idee doorgegeven aan de beheerder.'); [, j] = await vraag({ idToken: 'goed4', berichten: B }); assert.match(j.suggestie, /muziek kiezen/); assert.match(j.antwoord, /verstuur je hem zelf/);
  antwoord = () => A('Je idee is verstuurd.', 'Ik wil graag muziek kiezen in de app.', 'mijn'); [, j] = await vraag({ idToken: 'goed4', berichten: B }); assert.ok(j.suggestie); assert.equal(j.open, ''); assert.match(j.antwoord, /verstuur je hem zelf/);
  naarAI = []; antwoord = () => A('Prima.'); await vraag({ idToken: 'goed4', berichten: [B[0], { r: 'ai', t: 'Lees na.', s: 'Ik wil graag muziek.' }, B[2]] }); assert.match(naarAI[0].messages[2].content, /Ik wil graag muziek/); assert.equal(naarAI.length, 1);
  antwoord = oud;
});
await stap('voorstel voor een oefening: tekening uit de lijst, zonder idee niets naar de AI', async () => {
  const oud = antwoord, O = { idee: '3 tegen 3 over het net', mini: false, tekeningen: ['sj:drie = 3 tegen 3', 'oef:n5 = Doordraaien'] }, A = t => () => ({ response: { naam: 'Drie tegen drie', stappen: ['Maak twee teams.', 'Speel over het net.'], tekening: t, minuten: 15 } });
  antwoord = A('oef:n5'); let [s, j] = await vraag({ idToken: 'goed5', oefening: O }); assert.equal(s, 200); assert.deepEqual(j, { naam: 'Drie tegen drie', stappen: ['Maak twee teams.', 'Speel over het net.'], tekening: 'oef:n5', minuten: 15 }); assert.match(naarAI[0].messages[1].content, /sj:drie = 3 tegen 3/);
  antwoord = A('sj:bestaatniet'); [, j] = await vraag({ idToken: 'goed5', oefening: O }); assert.equal(j.tekening, '');
  naarAI = []; for (const oefening of [{}, { ...O, idee: 'x' }, { ...O, tekeningen: [] }, 'tekst']) assert.equal((await vraag({ idToken: 'goed5', oefening }))[0], 400);
  assert.equal((await vraag({ idToken: 'fout', oefening: O }))[0], 401); assert.equal(naarAI.length, 0);
  antwoord = () => ({ response: { naam: '', stappen: [] } }); assert.equal((await vraag({ idToken: 'goed5', oefening: O }))[0], 502); antwoord = oud;
});
await stap('rem per account', async () => { let s; for (let i = 0; i < 16; i++) [s] = await vraag({ idToken: 'goed2', berichten: lid('x') }); assert.equal(s, 429); assert.equal(naarAI.length, 15); });
await stap('na drie vragen moet de suggestie komen', async () => {
  const B = [1, 2, 3].flatMap(() => [{ r: 'lid', t: 'a' }, { r: 'ai', t: 'b' }]).concat(lid('c')); assert.match(gesprek({ berichten: B })[0].content, /schrijf dan nu de suggestie/);
  assert.equal(lees({ response: '```json\n{"antwoord":"Hoi"}\n```' }).antwoord, 'Hoi');
});
