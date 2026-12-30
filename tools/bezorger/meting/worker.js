// Tijdelijk (v2.0, fase 2): meet op Cloudflare zelf hoeveel meldingen er in één keer versleuteld kunnen worden op het gratis pakket.
// Verstuurt niets en leest niets. meting.yml plaatst hem, meet, en haalt hem meteen weer weg.
import { DurableObject } from 'cloudflare:workers';
import { versleutel, afzender, b64 } from '../webpush.mjs';
async function reken(n) {
  const p = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), v = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const k = { p256dh: b64(await crypto.subtle.exportKey('raw', p.publicKey)), auth: b64(crypto.getRandomValues(new Uint8Array(16))) };
  const a = afzender({ publiek: b64(await crypto.subtle.exportKey('raw', v.publicKey)), geheim: (await crypto.subtle.exportKey('jwk', v.privateKey)).d, contact: 'https://example.com' });
  for (let i = 0; i < n; i++) { await versleutel(JSON.stringify({ titel: 'Kom je naar de training?', tekst: 'x'.repeat(180), i }), k); await a('https://fcm.googleapis.com/x'); }
  return 'ok ' + n;
}
async function haal(n) { let ok = 0; for (let i = 0; i < n; i++) try { await (await fetch('https://example.com/?' + i, { method: 'HEAD' })).body?.cancel(); ok++; } catch (e) { return ok + ' gelukt, daarna: ' + e.message; } return ok + ' gelukt'; }
export class Meter extends DurableObject { reken(n) { return reken(n); } haal(n) { return haal(n); } }
export default { async fetch(q, env) {
  const u = new URL(q.url), n = Math.min(4000, +u.searchParams.get('n') || 0), doe = u.searchParams.get('doe') === 'haal' ? 'haal' : 'reken';
  try { return new Response(u.pathname === '/do' ? await env.METER.get(env.METER.idFromName('m'))[doe](n) : await (doe === 'haal' ? haal(n) : reken(n))); }
  catch (e) { return new Response('fout: ' + e.message, { status: 500 }); }
} };
