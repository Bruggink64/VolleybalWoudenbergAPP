// Test van de mailhulp zonder internet: node tools/test-mail.mjs (draait mee in .github/workflows/controle.yml)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateKeyPairSync, createVerify } from 'node:crypto';
const bron = readFileSync(new URL('./mail/worker.js', import.meta.url), 'utf8');
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
let teller = 0, stuk = '', gebruiker, log, docs, accounts;
const antwoord = (s, j) => new Response(j === null ? null : JSON.stringify(j), { status: s });
globalThis.fetch = async (url, o) => {
  log.push([url, o]);
  if (stuk && url.includes(stuk)) return antwoord(500, { error: { status: 'KAPOT' } });
  if (url.includes('firestore.googleapis.com')) {
    // Firestore beslist met het inlogbewijs van de vrager: teamdata alleen voor de trainer van mb1
    assert.equal(o.headers.Authorization, 'Bearer goed', 'altijd als de vrager zelf');
    if (url.endsWith(':runQuery')) return antwoord(200, docs.leden.map(f => ({ document: { fields: velden(f) } })));
    const pad = url.split('/documents/')[1].split('?')[0];
    if (pad.startsWith('teamdata/') && !(gebruiker.trainer || []).includes(pad.slice(9))) return antwoord(403, {});
    return docs[pad] ? antwoord(200, { fields: velden(docs[pad]) }) : antwoord(404, {});
  }
  if (url.includes('/projects/') && url.includes('accounts:lookup')) { assert.equal(o.headers.Authorization, 'Bearer g'); return antwoord(200, { users: JSON.parse(o.body).localId.map(i => accounts[i]).filter(Boolean) }); }
  if (url.includes('accounts:lookup')) return JSON.parse(o.body).idToken === 'goed' ? antwoord(200, { users: [gebruiker] }) : antwoord(400, {});
  if (url.includes('oauth2.googleapis.com')) {
    const [h, p, s] = new URLSearchParams(o.body).get('assertion').split('.');
    assert.ok(createVerify('RSA-SHA256').update(h + '.' + p).verify(publicKey, s, 'base64url'), 'handtekening klopt');
    return antwoord(200, { access_token: 'g', expires_in: 3600 });
  }
  if (url.includes('login.microsoftonline.com/tenant1/')) return antwoord(200, { access_token: 'ms', expires_in: 3600 });
  if (url.includes('sendOobCode') && JSON.parse(o.body).email === 'onbekend@test.nl') return antwoord(400, { error: { code: 400, message: 'EMAIL_NOT_FOUND' } });
  if (url.includes('sendOobCode') && JSON.parse(o.body).email === 'zonderlink@test.nl') return antwoord(200, { kind: 'x', email: 'zonderlink@test.nl' });
  if (url.includes('sendOobCode')) return antwoord(200, { oobLink: 'https://x.firebaseapp.com/__/auth/action?mode=verifyEmail&oobCode=abc&lang=en' });
  if (url.includes('graph.microsoft.com')) return antwoord(202, null);
  throw new Error('onverwacht adres ' + url);
};
const velden = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { stringValue: v }]));
const kv = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => void m.set(k, v), delete: async k => void m.delete(k) }; };
async function vers() { // nieuwe Worker met lege opslag
  const mod = await import('data:text/javascript,' + encodeURIComponent(bron + '\nexport { net };//' + teller++)), w = mod.default;
  gebruiker = { localId: 'u1', email: 'jan@test.nl', emailVerified: false }; stuk = ''; log = [];
  const env = { REM: kv(), MAILVAN: 'app@club.nl', MS_TENANT: 'tenant1', MS_CLIENT: 'c', MS_SECRET: 's', FIREBASE_SA: JSON.stringify({ client_email: 'sa@x', private_key: privateKey }) };
  return { env, net: mod.net, vraag: async (body = { idToken: 'goed' }, origin = 'https://bruggink64.github.io', pad = '/bevestig', ip = '1.1.1.1') => {
    const r = await w.fetch(new Request('https://w.dev' + pad, { method: 'POST', headers: { Origin: origin, 'CF-Connecting-IP': ip }, body: JSON.stringify(body) }), env);
    return [r.status, await r.json()]; } };
}
const mails = () => log.filter(x => x[0].includes('graph.microsoft.com'));
console.error = () => {};
let t = await vers();
assert.deepEqual(await t.vraag({ idToken: 'goed', email: 'ander@test.nl' }), [200, { ok: true, van: 'app@club.nl' }]);
const b = JSON.parse(mails()[0][1].body);
assert.equal(b.message.toRecipients[0].emailAddress.address, 'jan@test.nl', 'nooit naar een meegestuurd adres');
assert.ok(mails()[0][0].includes('/users/app%40club.nl/') && b.message.body.content.includes('lang=nl') && !b.message.body.content.includes('lang=en'));
assert.equal(JSON.parse(log.find(x => x[0].includes('sendOobCode'))[1].body).requestType, 'VERIFY_EMAIL');
assert.equal((await t.vraag())[0], 429, 'niet twee keer binnen een minuut'); assert.equal(mails().length, 1);
for (let i = 0; i < 4; i++) { t.net.clear(); t.env.REM.m.delete('m:u1'); assert.equal((await t.vraag())[0], 200); }
t.net.clear(); t.env.REM.m.delete('m:u1'); assert.equal((await t.vraag())[0], 429, 'hoogstens 5 per dag');
t = await vers(); assert.equal((await t.vraag({ idToken: 'fout' }))[0], 401); assert.equal((await t.vraag({}))[0], 400);
assert.equal((await t.vraag(undefined, 'https://evil.example'))[0], 403); assert.equal(mails().length, 0);
gebruiker.emailVerified = true; assert.deepEqual(await t.vraag(), [200, { ok: true, al: true }]); assert.equal(mails().length, 0);
t = await vers(); t.env.REM.m.set('a:' + new Date().toISOString().slice(0, 10), '300'); assert.equal((await t.vraag())[0], 429, 'maximum voor iedereen samen');
t = await vers(); stuk = 'graph.microsoft.com'; assert.deepEqual(await t.vraag(), [502, { fout: 'versturen lukt niet' }]);
stuk = ''; assert.equal((await t.vraag())[0], 200, 'na een storing meteen opnieuw');

// ---------- wachtwoord vergeten ----------
const APP = 'https://bruggink64.github.io', naarWie = () => mails().map(x => JSON.parse(x[1].body).message.toRecipients[0].emailAddress.address), html = i => JSON.parse(mails()[i][1].body).message.body.content;
const ww = (t, email, ip) => t.vraag({ email }, APP, '/wachtwoord', ip);
t = await vers();
assert.deepEqual(await ww(t, ' Jan@Test.nl '), [200, { ok: true, van: 'app@club.nl' }]);
assert.deepEqual(naarWie(), ['jan@test.nl']); assert.equal(JSON.parse(log.find(x => x[0].includes('sendOobCode'))[1].body).requestType, 'PASSWORD_RESET');
assert.equal((await ww(t, 'JAN@test.nl'))[0], 429, 'zelfde adres niet twee keer binnen een minuut');
assert.deepEqual(await ww(t, 'onbekend@test.nl'), [200, { ok: true, van: 'app@club.nl' }], 'verklapt niet of een adres bekend is'); assert.equal(mails().length, 1, 'geen mail naar een adres zonder account');
assert.deepEqual(await ww(t, 'zonderlink@test.nl', '3.3.3.3'), [200, { ok: true, van: 'app@club.nl' }], 'antwoord zonder link = onbekend adres'); assert.equal(mails().length, 1);
for (const e of ['', 'x', 'a@b', 'a@b.nl,c@d.nl', 'a@b.nl;c@d.nl', 'A <a@b.nl>', 'a b@c.nl', 'a@b.nl\nBcc: c@d.nl', ['a@b.nl'], null, 'a'.repeat(200) + '@b.nl']) assert.equal((await ww(t, e))[0], 400, 'geen geldig adres: ' + e);
for (let i = 0; i < 18; i++) assert.equal((await ww(t, 'p' + i + '@test.nl'))[0], 200);
assert.equal((await ww(t, 'q@test.nl'))[0], 429, 'hoogstens 20 per internetadres'); assert.equal((await ww(t, 'q@test.nl', '2.2.2.2'))[0], 200);
assert.ok(![...t.env.REM.m.keys()].some(k => /@|1\.1/.test(k)), 'geen adressen in de teller');
t = await vers(); t.env.REM.m.set('wa:' + new Date().toISOString().slice(0, 10), '100'); assert.equal((await ww(t, 'jan@test.nl'))[0], 503, 'dagmaximum: de app gaat door via Firebase');
t = await vers(); stuk = 'sendOobCode'; assert.equal((await ww(t, 'jan@test.nl'))[0], 502); stuk = ''; assert.equal((await ww(t, 'jan@test.nl'))[0], 200);

// ---------- uitnodigen ----------
const C = 'abcdefghijkmnpqrstuv', nuIso = new Date().toISOString(), oudIso = new Date(Date.now() - 31 * 864e5).toISOString();
const uit = (t, o) => t.vraag({ idToken: 'goed', soort: 'speler', code: C, email: 'opa@test.nl', ...o }, APP, '/uitnodig');
const metTeam = async () => { const t = await vers(); gebruiker = { localId: 'tr', email: 'tr@test.nl', emailVerified: true, trainer: ['mb1'] };
  docs = { leden: [], ['spelerlinks/' + C]: { team: 'MB 1', teamid: 'mb1', rol: 'ouder', tijd: nuIso }, ['uitnodigingen/' + C]: { team: 'MB 1', teamid: 'mb1', tijd: nuIso } }; accounts = {}; return t; };
t = await metTeam();
assert.equal((await uit(t, { tekst: '<b>reclame</b>', link: 'https://evil.example', team: 'evil' }))[0], 200);
assert.deepEqual(naarWie(), ['opa@test.nl']); assert.ok(html(0).includes('ouder bij MB 1') && html(0).includes('speler=' + C + '&#38;t=MB%201&#38;r=ouder') && !/evil|reclame/.test(html(0)));
assert.equal((await uit(t))[0], 429, 'zelfde link niet twee keer naar hetzelfde adres');
assert.equal((await uit(t, { soort: 'trainer' }))[0], 200); assert.ok(html(1).includes('#uitnodiging=' + C));
for (const o of [{ soort: 'constructor' }, { soort: '' }, { code: '../rollen/x' }, { code: '' }, { email: 'a@b.nl,c@d.nl' }]) assert.equal((await uit(t, o))[0], 400);
assert.equal((await uit(t, { idToken: 'fout' }))[0], 401);
docs['spelerlinks/' + C].team = 'Win geld evil.example'; assert.equal((await uit(t, { email: 'b@test.nl' }))[0], 200); assert.ok(html(2).includes('MB1') && !/geld|evil/.test(html(2)), 'eigen tekst in de teamnaam komt niet in de mail');
docs['spelerlinks/' + C].tijd = oudIso; assert.equal((await uit(t, { email: 'c@test.nl' }))[0], 410);
delete docs['spelerlinks/' + C]; assert.equal((await uit(t, { email: 'c@test.nl' }))[0], 410, 'ingetrokken link');
t = await metTeam(); gebruiker.trainer = ['ds3']; assert.equal((await uit(t))[0], 403, 'alleen trainers van dat team'); assert.equal(mails().length, 0);
t = await metTeam(); for (let i = 0; i < 25; i++) assert.equal((await uit(t, { email: 'n' + i + '@test.nl' }))[0], 200);
assert.equal((await uit(t, { email: 'n26@test.nl' }))[0], 429, 'hoogstens 25 per trainer per dag');

// ---------- training vervalt ----------
const kl = new Date(Date.now() + 3 * 864e5), dl = kl.toISOString().slice(0, 10), ev = 't' + dl.replace(/-/g, '') + '1900', wd = new Date(dl + 'T00:00:00Z').getUTCDay();
const vv = (t, o) => t.vraag({ idToken: 'goed', team: 'mb1', ev, ...o }, APP, '/vervalt');
const metOuders = async () => { const t = await metTeam(); docs['spelersinfo/mb1'] = { naam: 'MB 1', tt: JSON.stringify([{ d: wd, u: '19:00' }]), prik: JSON.stringify([{ i: 'a', x: '<script>eigen tekst</script>', v: ev, r: 'zaal' }]) };
  docs.leden = [['o1', 'ouder', 'ok'], ['o2', 'ouder', 'ok'], ['o3', 'ouder', 'nieuw'], ['s1', 'speler', 'ok'], ['o4', 'ouder', 'ok']].map(([uid, rol, status]) => ({ uid, rol, status, team: 'mb1' }));
  accounts = Object.fromEntries(['o1', 'o2', 'o3', 's1', 'o4'].map(i => [i, { localId: i, email: i + '@test.nl', emailVerified: i !== 'o4' }])); return t; };
t = await metOuders();
assert.deepEqual(await vv(t, { tekst: 'reclame', email: 'x@y.nl' }), [200, { ok: true, aantal: 2, mis: 0 }], 'zonder adressen in het antwoord');
assert.deepEqual(naarWie().sort(), ['o1@test.nl', 'o2@test.nl'], 'alleen ouders met akkoord en een bevestigd adres, ieder een eigen mail');
assert.ok(html(0).includes('om 19:00 gaat niet door') && html(0).includes('De zaal is niet beschikbaar.') && !/eigen tekst|reclame|script/.test(html(0)));
assert.deepEqual(await vv(t), [200, { ok: true, al: true, aantal: 0 }], 'niet dubbel');
assert.equal((await vv(t, { toch: true }))[0], 409, 'staat nog op vervallen');
docs['spelersinfo/mb1'].prik = '[]'; assert.equal((await vv(t, { toch: true }))[1].aantal, 2); assert.ok(html(2).includes('gaat toch door')); assert.equal((await vv(t, { toch: true }))[1].al, true);
assert.equal((await vv(t))[0], 409, 'staat niet op vervallen'); assert.equal(mails().length, 4);
t = await metOuders(); docs['spelersinfo/mb1'].prik = '[]'; assert.deepEqual(await vv(t, { toch: true }), [200, { ok: true, aantal: 0 }], 'geen "toch door" zonder eerdere mail');
t = await metOuders(); gebruiker.trainer = []; assert.equal((await vv(t))[0], 403, 'een speler of ouder mag dit niet');
t = await metOuders(); for (const o of [{ ev: 't202001011900' }, { ev: ev.slice(0, 9) + '2000' }, { ev: 't209901011900' }]) assert.equal((await vv(t, o))[0], 409); assert.equal((await vv(t, { ev: 'x' }))[0], 400); assert.equal((await vv(t, { team: '../x' }))[0], 400); assert.equal(mails().length, 0);
t = await metOuders(); stuk = 'graph.microsoft.com'; assert.equal((await vv(t))[0], 502); stuk = ''; assert.equal((await vv(t))[1].aantal, 2, 'na een storing opnieuw');
t = await metOuders(); docs.leden = Array.from({ length: 60 }, (_, i) => ({ uid: 'p' + i, rol: 'ouder', status: 'ok' })); accounts = Object.fromEntries(docs.leden.map(l => [l.uid, { email: l.uid + '@test.nl', emailVerified: true }]));
assert.deepEqual(await vv(t), [200, { ok: true, aantal: 40, mis: 20 }]); assert.ok(log.length <= 50, 'binnen het gratis pakket: ' + log.length);
console.log('✓ mailhulp: juiste ontvanger, rem, misbruik en storing');
