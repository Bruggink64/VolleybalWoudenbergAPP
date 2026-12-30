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
console.log('Bezorger in orde.');
