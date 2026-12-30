// Webpush versleutelen en ondertekenen met alleen WebCrypto (Cloudflare Workers en Node 20), zonder pakketten.
// Inhoud: RFC 8291 + RFC 8188 (aes128gcm). Afzender: VAPID, RFC 8292. Getest met het voorbeeld uit RFC 8291 (tools/test-bezorger.mjs).
const te = new TextEncoder();
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const van64 = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const plak = (...d) => { const u = new Uint8Array(d.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of d) { u.set(x, i); i += x.length; } return u; };
const EC = { name: 'ECDH', namedCurve: 'P-256' };
async function hkdf(zout, sleutel, info, n) {
  const k = await crypto.subtle.importKey('raw', sleutel, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: zout, info }, k, n * 8));
}

// tekst (hooguit 3993 bytes) versleuteld voor één toestel. vast = {paar, zout}: alleen voor de test.
export async function versleutel(tekst, { p256dh, auth }, vast) {
  const ua = van64(p256dh), paar = vast?.paar || await crypto.subtle.generateKey(EC, true, ['deriveBits']), zout = vast?.zout || crypto.getRandomValues(new Uint8Array(16));
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', paar.publicKey));
  const geheim = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, paar.privateKey, 256));
  const ikm = await hkdf(van64(auth), geheim, plak(te.encode('WebPush: info\0'), ua, as), 32);
  const [cek, nonce] = await Promise.all([hkdf(zout, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), hkdf(zout, ikm, te.encode('Content-Encoding: nonce\0'), 12)]);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const inhoud = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, plak(te.encode(tekst), new Uint8Array([2]))));
  return plak(zout, new Uint8Array([0, 0, 16, 0, 65]), as, inhoud); // blokgrootte 4096, sleutel van 65 bytes
}

// De ondertekening geldt per pushdienst (Google, Apple, Mozilla) en wordt een paar uur hergebruikt: Apple weigert te vaak wisselen.
export function afzender({ publiek, geheim, contact }) {
  const p = van64(publiek), oud = new Map(); let sleutel;
  return async (endpoint, nu = Date.now()) => {
    const aud = new URL(endpoint).origin, o = oud.get(aud); if (o && o.tot > nu + 3600e3) return o.kop;
    sleutel ??= crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33, 65)), d: geheim }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const tot = nu + 12 * 3600e3, deel = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud, exp: Math.floor(tot / 1000), sub: contact })));
    const kop = 'vapid t=' + deel + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, await sleutel, te.encode(deel))) + ', k=' + publiek;
    oud.set(aud, { tot, kop }); return kop;
  };
}
