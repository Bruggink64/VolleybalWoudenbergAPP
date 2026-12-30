// Clubnieuws op maandag (december 2026): één melding over de afgelopen week voor wie "Clubnieuws op maandag" aan heeft (push.js, '!nieuws' in teams).
// Draait als tweede stap van .github/workflows/push-wedstrijd.yml: de wekker (tools/planner/worker.js) start die elke dag om 8 en 19 uur.
// Alleen op maandag tussen 8 en 21 uur, en één keer per week (pushstatus/nieuws). Is er niet gespeeld, dan gaat er niets uit.
import './verzender.mjs';
import webpush from 'web-push';
import { stuurNaar, wilNieuws, nieuwsTijd, nieuwsTekst, datum } from './push-hulp.mjs';
const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const FS = 'https://firestore.googleapis.com/v1/projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com', APP = 'https://bruggink64.github.io/VolleybalWoudenbergAPP/';
const FEED = 'https://api.nevobo.nl/export/vereniging/CKL8Z3K/resultaten.rss';
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
const PRIV = schoon(process.env.PUSH_VAPID_PRIVATE), PUBLIEK = schoon(process.env.PUSH_VAPID_PUBLIC), WW = process.env.PUSH_WACHTWOORD, PROEF = process.env.PROEF === '1';
const nu = Date.now();
if (!PRIV || !WW || !PUBLIEK) { console.log('Geheimen ontbreken: geen clubnieuws verstuurd.'); process.exit(0); }
if (!PROEF && !nieuwsTijd(nu)) { console.log('Geen maandag tussen 8 en 21 uur: geen clubnieuws.'); process.exit(0); }

const rs = await fetch(FEED); if (!rs.ok) { console.log('Uitslagen ophalen lukt niet: HTTP ' + rs.status); process.exit(1); }
const ent = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (x, n) => { const m = new RegExp('<' + n + '[^>]*>([\\s\\S]*?)</' + n + '>').exec(x); return m ? ent(m[1]) : ''; };
const R = [...(await rs.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
  const p = /^(.+?)\s+-\s+(.+?),\s*Uitslag:\s*(\d+)-(\d+)/.exec(tag(m[1], 'title')), t = Date.parse(tag(m[1], 'pubDate'));
  return p && !isNaN(t) ? { t, a: p[1].trim(), b: p[2].trim(), sa: +p[3], sb: +p[4] } : null;
}).filter(Boolean);
const N = nieuwsTekst(R, nu);
console.log('Clubnieuws: ' + (N ? N.titel + ' | ' + N.tekst : 'niet gespeeld, dus geen melding'));
if (!N) process.exit(0);

const li = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: WW, returnSecureToken: true }) })).json();
if (!li.idToken) { console.log('Inloggen meldingen-account lukt niet'); process.exit(1); }
const H = { Authorization: 'Bearer ' + li.idToken, 'Content-Type': 'application/json' };
const st = await (await fetch(FS + '/pushstatus/nieuws', { headers: H })).json();
if (st.error && st.error.code !== 404) { console.log('Status lezen lukt niet: ' + st.error.message); process.exit(1); }
if (!PROEF && st.fields?.gezien?.stringValue === datum(nu)) { console.log('Al verstuurd.'); process.exit(0); }

const abo = []; let pt = '';
do { const j = await (await fetch(FS + '/pushabo?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), { headers: H })).json();
  if (j.error) { console.log('Abonnementen lezen lukt niet: ' + j.error.message); process.exit(1); }
  (j.documents || []).forEach(d => { if (wilNieuws((d.fields?.teams?.arrayValue?.values || []).map(v => v.stringValue || ''))) abo.push({ id: d.name.split('/').pop(), sub: d.fields?.sub?.stringValue || '' }); });
  pt = j.nextPageToken || ''; } while (pt);
console.log('Toestellen met clubnieuws aan: ' + abo.length);
if (PROEF) process.exit(0);
webpush.setVapidDetails(APP, PUBLIEK, PRIV);
let ok = 0, weg = 0, fout = 0;
for (const a of abo) { const r = await stuurNaar(webpush, a.sub, { ...N, url: APP, tag: 'nieuws' }, 12 * 3600);
  if (r === true) ok++; else if (r === 'weg') { await fetch(FS + '/pushabo/' + a.id, { method: 'DELETE', headers: H }); weg++; } else fout++; }
console.log('Verstuurd: ' + ok + ', verlopen opgeruimd: ' + weg + ', mislukt: ' + fout);
if (ok > 0 || fout === 0) {
  const b = await fetch(FS + '/pushstatus/nieuws', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { gezien: { stringValue: datum(nu) }, tijd: { timestampValue: new Date(nu).toISOString() } } }) });
  if (!b.ok) { console.log('Bewaren lukt niet: HTTP ' + b.status); process.exitCode = 1; }
}
