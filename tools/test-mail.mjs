// Test van de mailhulp zonder internet: node tools/test-mail.mjs (draait mee in .github/workflows/controle.yml)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateKeyPairSync, createVerify } from 'node:crypto';
const bron = readFileSync(new URL('./mail/worker.js', import.meta.url), 'utf8');
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
let teller = 0, stuk = '', gebruiker, log;
const antwoord = (s, j) => new Response(j === null ? null : JSON.stringify(j), { status: s });
globalThis.fetch = async (url, o) => {
  log.push([url, o]);
  if (stuk && url.includes(stuk)) return antwoord(500, { error: { status: 'KAPOT' } });
  if (url.includes('accounts:lookup')) return JSON.parse(o.body).idToken === 'goed' ? antwoord(200, { users: [gebruiker] }) : antwoord(400, {});
  if (url.includes('oauth2.googleapis.com')) {
    const [h, p, s] = new URLSearchParams(o.body).get('assertion').split('.');
    assert.ok(createVerify('RSA-SHA256').update(h + '.' + p).verify(publicKey, s, 'base64url'), 'handtekening klopt');
    return antwoord(200, { access_token: 'g', expires_in: 3600 });
  }
  if (url.includes('login.microsoftonline.com/tenant1/')) return antwoord(200, { access_token: 'ms', expires_in: 3600 });
  if (url.includes('sendOobCode')) return antwoord(200, { oobLink: 'https://x.firebaseapp.com/__/auth/action?mode=verifyEmail&oobCode=abc&lang=en' });
  if (url.includes('graph.microsoft.com')) return antwoord(202, null);
  throw new Error('onverwacht adres ' + url);
};
const kv = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => void m.set(k, v), delete: async k => void m.delete(k) }; };
async function vers() { // nieuwe Worker met lege opslag
  const mod = await import('data:text/javascript,' + encodeURIComponent(bron + '\nexport { net };//' + teller++)), w = mod.default;
  gebruiker = { localId: 'u1', email: 'jan@test.nl', emailVerified: false }; stuk = ''; log = [];
  const env = { REM: kv(), MAILVAN: 'app@club.nl', MS_TENANT: 'tenant1', MS_CLIENT: 'c', MS_SECRET: 's', FIREBASE_SA: JSON.stringify({ client_email: 'sa@x', private_key: privateKey }) };
  return { env, net: mod.net, vraag: async (body = { idToken: 'goed' }, origin = 'https://bruggink64.github.io') => {
    const r = await w.fetch(new Request('https://w.dev/bevestig', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify(body) }), env);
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
console.log('✓ mailhulp: juiste ontvanger, rem, misbruik en storing');
