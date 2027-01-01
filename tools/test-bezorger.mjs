// Test van de bezorger (tools/bezorger, Cloudflare) zonder internet: node tools/test-bezorger.mjs
import assert from 'node:assert/strict';
import { versleutel, afzender, b64, van64 } from './bezorger/webpush.mjs';
// het voorbeeld uit RFC 8291, bijlage A: zelfde invoer moet exact dezelfde bytes geven
const as = van64('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8'), jwk = { kty: 'EC', crv: 'P-256', x: b64(as.slice(1, 33)), y: b64(as.slice(33)) }, EC = { name: 'ECDH', namedCurve: 'P-256' };
const paar = { publicKey: await crypto.subtle.importKey('jwk', jwk, EC, true, []), privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' }, EC, false, ['deriveBits']) };
assert.equal(b64(await versleutel('When I grow up, I want to be a watermelon', { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' }, { paar, zout: van64('DGv6ra1nlYgDCS1FRnbzlw') })),
  'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
// de ondertekening klopt met de openbare sleutel, en wordt per pushdienst hergebruikt
const v = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), publiek = b64(await crypto.subtle.exportKey('raw', v.publicKey));
const kop = afzender({ publiek, geheim: (await crypto.subtle.exportKey('jwk', v.privateKey)).d, contact: 'https://example.com' }), k1 = await kop('https://web.push.apple.com/abc', 0);
const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec(k1), [h, p, s] = t.split('.'), claims = JSON.parse(new TextDecoder().decode(van64(p)));
assert.deepEqual([k, claims], [publiek, { aud: 'https://web.push.apple.com', exp: 43200, sub: 'https://example.com' }]);
assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, v.publicKey, van64(s), new TextEncoder().encode(h + '.' + p)));
assert.equal(await kop('https://web.push.apple.com/xyz', 3600e3), k1); assert.notEqual(await kop('https://fcm.googleapis.com/a', 0), k1); assert.notEqual(await kop('https://web.push.apple.com/xyz', 11.5 * 3600e3), k1);
// de service worker: kiest de browser zelf een nieuw adres, dan geeft hij dat door met het bewijs van het oude adres
{
  const { readFileSync } = await import('node:fs'), vm = await import('node:vm'), luister = {}, kast = new Map(), gestuurd = [];
  const kaal = { open: async () => ({ match: async k => kast.has(String(k)) ? new Response(kast.get(String(k))) : undefined, put: async (k, r) => { kast.set(String(k), await r.text()); }, keys: async () => [], delete: async () => true }), keys: async () => [], match: async () => undefined, delete: async () => true };
  let gelukt = true, genomen = null; const nieuw = n => ({ toJSON: () => ({ endpoint: 'https://push.voorbeeld.nl/' + n, keys: { p256dh: 'p' + n, auth: 'a' + n } }) });
  const self = { registration: { scope: 'https://voorbeeld.nl/app/', pushManager: { subscribe: async o => { genomen = o; return nieuw('zelf'); } } }, addEventListener: (n, f) => { luister[n] = f; }, location: new URL('https://voorbeeld.nl/app/sw.js'), clients: {}, skipWaiting() {} };
  vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), { self, caches: kaal, fetch: async (u, o) => { gestuurd.push([String(u), JSON.parse(o.body)]); return new Response('{}', { status: gelukt ? 200 : 500 }); }, Response, Request, URL, Headers, atob, Uint8Array, console, setTimeout, clearTimeout, location: self.location, clients: {} });
  const wissel = async e => { let w; luister.pushsubscriptionchange({ ...e, waitUntil: p => { w = p; } }); await w; };
  const K = 'https://voorbeeld.nl/app/__adres', begin = JSON.stringify({ endpoint: 'https://push.voorbeeld.nl/oud', auth: 'aoud', sleutel: publiek, naar: 'https://verzender.nl/vervang' });
  await wissel({}); assert.equal(gestuurd.length, 0); // nooit meldingen aangezet: niets doen
  kast.set(K, begin); await wissel({ newSubscription: nieuw('een') });
  assert.deepEqual(gestuurd.pop(), ['https://verzender.nl/vervang', { oud: { endpoint: 'https://push.voorbeeld.nl/oud', auth: 'aoud' }, sub: nieuw('een').toJSON() }]);
  assert.equal(JSON.parse(kast.get(K)).auth, 'aeen'); assert.equal(genomen, null);
  gelukt = false; await wissel({}); assert.equal(genomen.userVisibleOnly, true); assert.equal(b64(genomen.applicationServerKey), publiek);
  assert.equal(JSON.parse(kast.get(K)).auth, 'aeen'); // doorgeven mislukt: het oude bewijs blijft, zodat de volgende keer weer lukt
}
// opkomstmelding: geen melding voor een training in een periode zonder training (vakantie, rooster.js), wel erna
{
  const { trainingen } = await import('./bezorger/bronnen.mjs'), tv = s => ({ stringValue: s }), nu = Date.parse('2027-01-08T10:00:00+01:00');
  const info = prik => [{ name: 'x/spelersinfo/ma1', fields: { naam: tv('MA 1'), tt: tv(JSON.stringify([{ d: 5, u: '19:00', m: 90, o: 720 }])), prik: tv(JSON.stringify(prik)) } }];
  const per = (vt, vm) => trainingen(info([{ i: 'a', x: 'vakantie', vt, vm }]), nu).size;
  assert.equal(trainingen(info([]), nu).size, 1);
  assert.deepEqual([per('2027-01-08', '2027-01-17'), per('2027-01-01', '2027-01-08'), per('2027-01-09', '2027-01-17'), per('2026-12-20', '2027-01-07')], [0, 0, 1, 1]);
  assert.equal(trainingen(info([{ i: 'a', x: 'x', v: 't202701081900' }]), nu).size, 0);
}
console.log('Bezorger in orde.');
