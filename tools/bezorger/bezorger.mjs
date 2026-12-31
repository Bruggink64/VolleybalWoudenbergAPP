// De verzender van alle meldingen (v2.0, fase 2). Draait in één Durable Object op Cloudflare (worker.mjs), gratis pakket. Getest met tools/test-bezorger.mjs.
// - Een seintje uit de app of de klok laat een bron (bronnen.mjs) kijken wat er nieuw is. De app kan dus zelf geen melding verzinnen.
// - Wat verstuurd moet worden, komt in één keer met "dit is gemeld" in de wachtrij. Valt er iets uit, dan gaat er niets verloren.
// - klaar(adres, sleutel) is uniek: een toestel krijgt dezelfde melding nooit twee keer.
// - Storing bij Google of Apple: opnieuw proberen, steeds later, tot de melding niet meer geldt. Abonnement weg (404/410): opruimen.
// - Eén aanroep mag hooguit 50 keer naar buiten (gemeten). Daarom telt haal() mee en gaat de rest verder in een volgende ronde.
import { createHash } from 'node:crypto';
import { versleutel, afzender } from './webpush.mjs';
import { BRONNEN, APP, nacht } from './bronnen.mjs';
import { OUD, vanOud, vanNieuw, velden, samen, uitApp, goedSub, ledenLijst } from './toestel.mjs';

const KEY = 'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY'; // openbare websleutel, staat ook in de app
const EMAIL = 'meldingen@vv-woudenberg-trainersapp.firebaseapp.com';
const MAX = 44, RUIM = 18; // zoveel keer naar buiten per ronde; een nieuwe bron begint alleen als er nog genoeg over is
const WACHT = [10, 30, 120, 600, 1800, 3600]; // seconden tot de volgende poging
const SPIEGEL = ['beheer', 'akkoord', 'teams', 'compliment', 'live', 'duel', 'wvo', 'perdag', 'opkomst', 'wedstrijd', 'nieuws', 'kans']; // ook in pushstatus, zodat de oude taken het zo weer kunnen overnemen
const MIN = 60e3;
// sleutels opschonen: spaties, enters en een per ongeluk meegeplakte naam ("PUSH_VAPID_PRIVATE: ...") eraf
const schoon = v => String(v || '').replace(/^\s*PUSH_[A-Z_]+\s*[:=]\s*/, '').replace(/\s+/g, '');
class Vol extends Error { constructor() { super('ronde vol'); this.vol = true; } }

export class Bezorger {
  // sql(vraag, ...waarden) -> rijen; wek(ms) zet de wekker; env: AAN, PUSH_*; haal = fetch
  constructor({ sql, wek, env, haal = (...a) => fetch(...a), klok = Date.now, log = console.log, basis = {} }) {
    Object.assign(this, { sql, wek, env, klok, log, buiten: haal, n: 0, bezig: false, tel: new Map() });
    this.fs = (basis.fs || 'https://firestore.googleapis.com/v1/') + 'projects/vv-woudenberg-trainersapp/databases/(default)/documents';
    this.auth = basis.auth || 'https://identitytoolkit.googleapis.com/v1/';
    this.kop = afzender({ publiek: schoon(env.PUSH_VAPID_PUBLIC), geheim: schoon(env.PUSH_VAPID_PRIVATE), contact: APP });
    for (const q of ['waarde(k TEXT PRIMARY KEY, v TEXT)', 'toestel(k TEXT PRIMARY KEY, bron TEXT, id TEXT, ep TEXT, j TEXT)', 'laatst(ep TEXT PRIMARY KEY, ok INTEGER)', 'taak(naam TEXT PRIMARY KEY, na INTEGER, mis INTEGER DEFAULT 0, ok INTEGER, fout TEXT)',
      'rij(n INTEGER PRIMARY KEY AUTOINCREMENT, ep TEXT, sub TEXT, data TEXT, bron TEXT, urg TEXT, tot INTEGER, na INTEGER, poging INTEGER DEFAULT 0)', 'klaar(ep TEXT, sleutel TEXT, t INTEGER, PRIMARY KEY(ep, sleutel))', 'weg(k TEXT PRIMARY KEY, ep TEXT)',
      'telling(dag TEXT, bron TEXT, wat TEXT, n INTEGER, PRIMARY KEY(dag, bron, wat))']) sql('CREATE TABLE IF NOT EXISTS ' + q);
    for (const naam of [...Object.keys(BRONNEN), 'opruim', 'spiegel']) sql('INSERT OR IGNORE INTO taak(naam, na) VALUES(?, 0)', naam);
  }
  get aan() { return this.env.AAN === '1'; }
  lees(k) { return this.sql('SELECT v FROM waarde WHERE k=?', k)[0]?.v ?? null; }
  zet(k, v) { this.sql('INSERT INTO waarde(k, v) VALUES(?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, String(v)); }
  telOp(bron, wat, n = 1) { if (n) this.sql('INSERT INTO telling VALUES(?, ?, ?, ?) ON CONFLICT(dag, bron, wat) DO UPDATE SET n=n+excluded.n', new Date(this.klok()).toISOString().slice(0, 10), bron, wat, n); }

  // ---------- naar buiten ----------
  async haal(url, o = {}, vrij) { if (!vrij) { if (this.n >= MAX) throw new Vol(); this.n++; } return this.buiten(url, { signal: AbortSignal.timeout(15000), ...o }); }
  async inlog() {
    if (this.tok && this.tok.tot > this.klok()) return this.tok.t;
    return (this.logt ??= (async () => { try {
      const r = await this.haal(this.auth + 'accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: this.env.PUSH_EMAIL || EMAIL, password: this.env.PUSH_WACHTWOORD, returnSecureToken: true }) }), j = await r.json();
      if (!j.idToken) throw new Error('inloggen meldingen-account: ' + (j.error?.message || r.status)); this.tok = { t: j.idToken, tot: this.klok() + 50 * MIN }; return j.idToken;
    } finally { this.logt = null; } })());
  }
  async fire(pad, o = {}, vrij) { const doe = async () => this.haal(this.fs + pad, { ...o, headers: { ...(o.headers || {}), Authorization: 'Bearer ' + await this.inlog(), 'Content-Type': 'application/json' } }, vrij);
    let r = await doe(); if (r.status === 401) { this.tok = null; r = await doe(); } return r; }
  // vrij: voor een vraag van de Worker, die heeft zijn eigen vijftig
  db(vrij) {
    const fire = (pad, o) => this.fire(pad, o, vrij), root = 'projects/' + this.fs.split('/projects/')[1], goed = async (r, wat) => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error(wat + ': ' + r.status); return j; };
    const db = { url: this.fs, haal: (u, o) => u.startsWith(this.fs) ? fire(u.slice(this.fs.length), o) : this.haal(u, o),
      lijst: async verz => { const uit = []; let pt = ''; do { const j = await goed(await fire('/' + verz + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '')), verz); uit.push(...(j.documents || [])); pt = j.nextPageToken || ''; } while (pt); return uit; },
      vraag: async (verz, where, limit = 300) => (await goed(await fire(':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery: { from: [{ collectionId: verz }], where, limit } }) }), verz)).filter(x => x.document).map(x => x.document),
      veel: async paden => { const M = new Map(); for (let i = 0; i < paden.length; i += 200) for (const x of await goed(await fire(':batchGet', { method: 'POST', body: JSON.stringify({ documents: paden.slice(i, i + 200).map(p => root + '/' + p) }) }), paden[0].split('/')[0])) M.set((x.found?.name || x.missing || '').slice(root.length + 1), x.found || null); return M; },
      een: async pad => { const r = await fire('/' + pad); return r.status === 404 ? (await r.body?.cancel(), null) : goed(r, pad.split('/')[0]); },
      // alles of niets: [{pad, fields, masker?} of {wis: pad}]
      schrijf: async W => { if (W.length) await goed(await fire(':commit', { method: 'POST', body: JSON.stringify({ writes: W.map(w => w.wis ? { delete: root + '/' + w.wis } : { update: { name: root + '/' + w.pad, fields: w.fields }, ...(w.masker ? { updateMask: { fieldPaths: w.masker }, currentDocument: { exists: true } } : {}) }) }) }), 'schrijven ' + (W[0].wis || W[0].pad).split('/')[0]); } };
    return db;
  }

  // ---------- toestellen ----------
  bewaarToestel(t, i = 0) { this.sql('INSERT OR REPLACE INTO toestel VALUES(?, ?, ?, ?, ?)', t.bron + '/' + t.id + '/' + i, t.bron, t.id, t.sub?.endpoint || '', JSON.stringify(t)); }
  alleToestellen(waar = '', ...w) { return this.sql('SELECT j FROM toestel ' + waar, ...w).map(r => JSON.parse(r.j)); }
  async laadToestellen(db) {
    const nu = this.klok(), oud = +this.lees('oudGeladen') || 0, nieuw = +this.lees('nieuwGeladen') || 0; if (nu - oud < 60 * MIN) return;
    const dood = new Set(this.sql("SELECT ep FROM klaar WHERE sleutel='dood'").map(r => r.ep)), L = await Promise.all(OUD.map(v => db.lijst(v))), N = this.aan && nu - nieuw > 864e5 ? await db.lijst('pushtoestel') : null;
    // vanaf hier geen await: dit telt als één wijziging
    this.sql("DELETE FROM toestel WHERE bron<>'pushtoestel'");
    OUD.forEach((v, i) => L[i].forEach(d => vanOud(v, d).forEach((t, k) => { if (!dood.has(t.sub.endpoint)) this.bewaarToestel(t, k); })));
    if (N) { for (const d of N) if (!this.sql('SELECT 1 FROM toestel WHERE k=?', 'pushtoestel/' + d.name.split('/').pop() + '/0').length) this.bewaarToestel(vanNieuw(d)); this.zet('nieuwGeladen', nu); }
    this.zet('oudGeladen', nu);
  }
  ledenVan = async (db, acc) => { if (!acc) return new Set(); const [rol, sp] = await Promise.all([db.een('rollen/' + acc), db.vraag('teamspeler', { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: acc } } }, 50)]); return ledenLijst(sp, rol ? [rol] : []).get(acc) || new Set(); };

  // ---------- rondes ----------
  // wat gemeld is overnemen van de taken op GitHub, zodat er bij de overstap niets dubbel komt en niets wegvalt
  async overnemen(db) {
    const stand = this.aan ? 'aan' : 'proef'; if (this.lees('stand') === stand) return;
    const D = await db.veel(SPIEGEL.map(n => 'pushstatus/' + n));
    this.sql("DELETE FROM waarde WHERE k LIKE 'g:%'"); this.sql('DELETE FROM waarde WHERE k=?', 'oudGeladen');
    for (const n of SPIEGEL) { const x = D.get('pushstatus/' + n)?.fields?.gezien?.stringValue; if (x != null) this.zet('g:' + n, x); }
    this.zet('stand', stand);
  }
  async bron(naam) {
    const B = BRONNEN[naam], db = this.db(), nu = this.klok(); let L = null, M = null, weer = false; const uit = [], had = new Set(), wijzig = new Map(), na = [];
    await this.overnemen(db); if (B.schrijft && !this.aan) return false;
    await B.doe({ db, nu, proef: !this.aan, haal: (...a) => this.haal(...a), log: x => this.log(naam + ': ' + x), sha: s => createHash('sha1').update(String(s)).digest('hex').slice(0, 8),
      gezien: k => wijzig.has(k) ? wijzig.get(k) : this.lees('g:' + k), bewaar: (k, v) => { if (this.lees('g:' + k) !== v) wijzig.set(k, v); }, weer: () => { weer = true; },
      toestellen: () => L ??= this.laadToestellen(db).then(() => samen(this.alleToestellen())),
      leden: () => M ??= Promise.all([db.lijst('teamspeler'), db.lijst('rollen')]).then(([a, b]) => ledenLijst(a, b)),
      zetSug: (t, ids) => na.push([t, ids]),
      meld: (t, sleutel, data, ttl, urg = 'high') => { const k = t.sub.endpoint + ' ' + sleutel; if (had.has(k) || this.sql('SELECT 1 FROM klaar WHERE ep=? AND sleutel=?', t.sub.endpoint, sleutel).length) return false; had.add(k); uit.push([t, sleutel, data, ttl, urg]); return true; } });
    // zonder await: alles of niets
    for (const [k, v] of wijzig) { this.zet('g:' + k, v); if (SPIEGEL.includes(k)) this.zet('s:' + k, 1); }
    if (!this.aan) { this.telOp(naam, 'zou', uit.length); return weer; }
    for (const [t, sleutel, data, ttl, urg] of uit) this.inRij(t, sleutel, data, ttl, urg, naam);
    if ([...wijzig.keys()].some(k => SPIEGEL.includes(k))) this.sql("UPDATE taak SET na=min(na, ?) WHERE naam='spiegel'", nu + MIN);
    for (const [t, ids] of na) { const n = { ...t, sug: ids };
      if (t.bron === 'pushtoestel') { this.bewaarToestel(n); await db.schrijf([{ pad: 'pushtoestel/' + t.id, fields: { sug: velden(n, nu).sug }, masker: ['sug'] }]); }
      else { if (ids.length) this.bewaarToestel(n); else this.sql('DELETE FROM toestel WHERE k=?', t.bron + '/' + t.id + '/0'); await db.schrijf([ids.length ? { pad: 'pushsug/' + t.id, fields: { ids: velden(n, nu).sug }, masker: ['ids'] } : { wis: 'pushsug/' + t.id }]); } }
    return weer;
  }
  inRij(t, sleutel, data, ttl, urg, bron) {
    const nu = this.klok(); if (this.sql('SELECT 1 FROM klaar WHERE ep=? AND sleutel=?', t.sub.endpoint, sleutel).length) return;
    this.sql('INSERT INTO klaar VALUES(?, ?, ?)', t.sub.endpoint, sleutel, nu);
    this.sql('INSERT INTO rij(ep, sub, data, bron, urg, tot, na) VALUES(?, ?, ?, ?, ?, ?, ?)', t.sub.endpoint, JSON.stringify(t.sub), JSON.stringify(data), bron, urg, nu + ttl * 1000, nu);
  }
  async opruim() { // abonnementen die niet meer bestaan ook uit Firestore; eerst kijken of het toestel intussen geen nieuw heeft
    const db = this.db();
    for (const { k, ep } of this.sql('SELECT k, ep FROM weg LIMIT 10')) { const [bron, id] = k.split('/');
      if (bron === 'pushtoestel') { const t = this.alleToestellen('WHERE k=?', k)[0]; if (t && !t.sub && this.aan) await db.schrijf([{ pad: 'pushtoestel/' + id, fields: { sub: { stringValue: '' } }, masker: ['sub'] }]).catch(e => { if (!/: (404|409)/.test(e.message)) throw e; }); }
      else { const d = await db.een(bron + '/' + id), S = d ? vanOud(bron, d) : [], dood = x => this.sql("SELECT 1 FROM klaar WHERE ep=? AND sleutel='dood'", x).length;
        if (d && S.every(t => t.sub.endpoint === ep || dood(t.sub.endpoint))) await db.schrijf([{ wis: bron + '/' + id }]); }
      this.sql('DELETE FROM weg WHERE k=?', k); }
    if (this.sql('SELECT 1 FROM weg LIMIT 1').length) return true;
    const nu = this.klok(); this.sql("DELETE FROM klaar WHERE t<? AND sleutel<>'dood'", nu - 10 * 864e5); this.sql('DELETE FROM klaar WHERE t<?', nu - 120 * 864e5); this.sql('DELETE FROM telling WHERE dag<?', new Date(nu - 60 * 864e5).toISOString().slice(0, 10));
  }
  async spiegel() { if (!this.aan) return; const K = this.sql("SELECT k FROM waarde WHERE k LIKE 's:%'").map(r => r.k.slice(2)); if (!K.length) return;
    const V = K.map(k => [k, this.lees('g:' + k)]);
    await this.db().schrijf(V.map(([k, v]) => ({ pad: 'pushstatus/' + k, fields: { gezien: { stringValue: v }, tijd: { timestampValue: new Date(this.klok()).toISOString() } } })));
    for (const [k, v] of V) if (this.lees('g:' + k) === v) this.sql('DELETE FROM waarde WHERE k=?', 's:' + k); }

  async post(sub, data, ttl, urg = 'high', vrij) { // -> HTTP-status, 0 = geen verbinding
    try { const r = await this.haal(sub.endpoint, { method: 'POST', redirect: 'manual', body: await versleutel(JSON.stringify(data), sub.keys), headers: { TTL: String(Math.max(0, Math.round(ttl))), Urgency: urg, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: await this.kop(sub.endpoint, this.klok()) } }, vrij);
      await r.body?.cancel(); return [r.status, +r.headers.get('retry-after') || 0]; } catch (e) { if (e.vol) throw e; return [e.name === 'OperationError' || e.name === 'DataError' ? 400 : 0, 0]; }
  }
  dood(ep) { const nu = this.klok(); this.sql("INSERT OR REPLACE INTO klaar VALUES(?, 'dood', ?)", ep, nu); this.sql('DELETE FROM rij WHERE ep=?', ep);
    for (const { k, j } of this.sql('SELECT k, j FROM toestel WHERE ep=?', ep)) { const t = JSON.parse(j); this.sql('INSERT OR REPLACE INTO weg VALUES(?, ?)', k, ep);
      if (t.bron === 'pushtoestel') this.bewaarToestel({ ...t, sub: null }); else this.sql('DELETE FROM toestel WHERE k=?', k); }
    this.sql("UPDATE taak SET na=min(na, ?) WHERE naam='opruim'", nu + 5000); }
  async verstuur(R) {
    for (let i = 0; i < R.length; i += 6) await Promise.all(R.slice(i, i + 6).map(async r => { const nu = this.klok();
      if (r.tot <= nu) { this.sql('DELETE FROM rij WHERE n=?', r.n); this.telOp(r.bron, 'te laat'); return; }
      this.sql('UPDATE rij SET na=?, poging=poging+1 WHERE n=?', nu + 2 * MIN, r.n); // valt deze ronde om, dan pas later opnieuw
      const [s, wacht] = await this.post(JSON.parse(r.sub), JSON.parse(r.data), (r.tot - nu) / 1000, r.urg);
      if (s >= 200 && s < 300) { this.sql('DELETE FROM rij WHERE n=?', r.n); this.sql('INSERT OR REPLACE INTO laatst VALUES(?, ?)', r.ep, nu); this.telOp(r.bron, 'ok'); }
      else if (s === 404 || s === 410) { this.dood(r.ep); this.telOp(r.bron, 'weg'); }
      else if (s === 400 || s === 413) { this.sql('DELETE FROM rij WHERE n=?', r.n); this.telOp(r.bron, 'fout ' + s); }
      else { this.telOp(r.bron, 'later ' + s); this.sql('UPDATE rij SET na=? WHERE n=?', nu + 1000 * Math.max(Math.min(wacht, 3600), WACHT[Math.min(r.poging, WACHT.length - 1)]), r.n); } }));
  }
  ochtend(nu) { let t = nu; while (nacht(t)) t = (Math.floor(t / (5 * MIN)) + 1) * 5 * MIN; return t; }
  async ronde() {
    if (this.bezig) return; this.bezig = true; this.n = 0;
    try { for (;;) { const nu = this.klok();
      if (this.aan && nacht(nu)) { const t = this.ochtend(nu); this.sql('UPDATE rij SET na=? WHERE na<?', t, t); this.sql('UPDATE taak SET na=? WHERE na<?', t, t); break; } // 's nachts geen meldingen; kijkt hij alleen, dan mag het
      if (this.n >= MAX) break;
      const R = this.sql('SELECT * FROM rij WHERE na<=? ORDER BY n LIMIT ?', nu, MAX - this.n); if (R.length) { await this.verstuur(R); continue; }
      const T = this.sql('SELECT * FROM taak WHERE na<=?', nu), orde = [...Object.keys(BRONNEN), 'opruim', 'spiegel'], t = T.sort((a, b) => orde.indexOf(a.naam) - orde.indexOf(b.naam))[0];
      if (!t || this.n > RUIM) break;
      const stap = (BRONNEN[t.naam]?.elke || 60) * MIN, vers = this.n === 0; this.sql('UPDATE taak SET na=? WHERE naam=?', (Math.floor(nu / stap) + 1) * stap, t.naam);
      try { const weer = BRONNEN[t.naam] ? await this.bron(t.naam) : await this[t.naam](); this.sql('UPDATE taak SET mis=0, ok=?, fout=NULL WHERE naam=?', this.klok(), t.naam); if (weer) { this.sql('UPDATE taak SET na=0 WHERE naam=?', t.naam); break; } }
      catch (e) { if (e.vol && !vers) { this.sql('UPDATE taak SET na=0 WHERE naam=?', t.naam); break; }
        this.log(t.naam + ' mislukt: ' + e.message); this.telOp(t.naam, 'mislukt'); this.sql('UPDATE taak SET mis=mis+1, fout=?, na=min(na, ?) WHERE naam=?', String(e.message).slice(0, 120), nu + MIN * 2 ** Math.min(t.mis, 6), t.naam); if (e.vol) break; } } }
    finally { this.bezig = false; this.n = 0; this.plan(); }
  }
  plan() { const m = this.sql('SELECT min(m) AS m FROM (SELECT min(na) AS m FROM rij UNION ALL SELECT min(na) FROM taak)')[0]?.m; this.wek(Math.max(m ?? 0, this.klok() + 1)); }

  // ---------- vragen van de Worker (al gecontroleerd wie het is) ----------
  magNog(k, n, ms) { const nu = this.klok(); if (this.tel.size > 2000) this.tel.clear(); const L = (this.tel.get(k) || []).filter(t => t > nu - ms); if (L.length >= n) return false; this.tel.set(k, L.concat(nu)); return true; }
  async vraag(pad, o) {
    const nu = this.klok(), id = o.id;
    if (pad === '/wek') { this.zet('cron', nu); this.plan(); return [200, {}]; }
    if (pad === '/nu') {
      if (!this.magNog('nu:' + id, 40, 60 * MIN)) return [429, { fout: 'te vaak' }];
      const wat = Array.isArray(o.wat) ? o.wat : null; for (const [k, b] of Object.entries(BRONNEN)) if (b.bij && (!wat || b.bij.some(x => wat.includes(x)))) this.sql('UPDATE taak SET na=0 WHERE naam=?', k);
      this.plan(); return [200, { status: nacht(nu) ? 'nacht' : 'gestart' }];
    }
    if (pad === '/toestel') {
      if (!this.magNog('t:' + id, 60, 60 * MIN)) return [429, { fout: 'te vaak' }];
      if (o.sub && !goedSub(o.sub)) return [400, { fout: 'abonnement klopt niet' }];
      const db = this.db(true), k = 'pushtoestel/' + id, R = await this.ledenVan(db, o.acc);
      const doc = this.alleToestellen('WHERE k=?', k + '/0').length ? null : await db.een(k), oudSug = !doc && !this.alleToestellen('WHERE k=?', k + '/0').length ? await db.een('pushsug/' + id) : null;
      const was = this.alleToestellen('WHERE k=?', k + '/0')[0] || (doc ? vanNieuw(doc) : oudSug ? vanOud('pushsug', oudSug)[0] : null), t = uitApp(o, { id, acc: o.acc, res: o.res, beheer: o.beheer, R, was });
      const gelijk = was?.bron === 'pushtoestel' && JSON.stringify(velden(was, 0)) === JSON.stringify(velden(t, 0)) && nu - (+this.lees('t:' + id) || 0) < 7 * 864e5;
      if (!gelijk) { await db.schrijf([{ pad: k, fields: velden(t, nu) }]); this.zet('t:' + id, nu); }
      if (t.sub) { this.sql("DELETE FROM klaar WHERE ep=? AND sleutel='dood'", t.sub.endpoint); for (const x of this.alleToestellen("WHERE ep=? AND bron='pushtoestel' AND id<>?", t.sub.endpoint, id)) { this.bewaarToestel({ ...x, sub: null }); this.sql('INSERT OR REPLACE INTO weg VALUES(?, ?)', 'pushtoestel/' + x.id + '/0', t.sub.endpoint); } }
      this.bewaarToestel(t); return [200, { soorten: t.soorten, account: !!t.acc, lid: [...R], sug: t.sug.length }];
    }
    const t = this.alleToestellen('WHERE k=?', 'pushtoestel/' + id + '/0')[0], bekend = !!t?.sub && (!o.ep || t.sub.endpoint === o.ep);
    if (pad === '/status') return [200, { bekend, account: !!t?.acc, soorten: t?.soorten || [], laatst: bekend ? this.sql('SELECT ok FROM laatst WHERE ep=?', t.sub.endpoint)[0]?.ok || 0 : 0, werkt: nu - (+this.lees('cron') || 0) < 20 * MIN, aan: this.aan }];
    if (pad === '/test') {
      if (!bekend) return [404, { fout: 'onbekend toestel' }]; if (!this.magNog('test:' + id, 6, 10 * MIN)) return [429, { fout: 'te vaak' }];
      const [s] = await this.post(t.sub, { titel: 'Testmelding', tekst: 'Gelukt! Meldingen komen aan op dit toestel.', url: APP + '#meer', tag: 'test-' + nu }, 300, 'high', true);
      if (s >= 200 && s < 300) this.sql('INSERT OR REPLACE INTO laatst VALUES(?, ?)', t.sub.endpoint, nu); if (s === 404 || s === 410) { this.dood(t.sub.endpoint); this.plan(); }
      this.telOp('test', s >= 200 && s < 300 ? 'ok' : 'fout ' + s); return [200, { status: s }];
    }
    if (pad === '/vervang') { // de browser gaf dit toestel een nieuw adres terwijl de app dicht was (sw.js). Bewijs: het oude adres met de geheime code
      if (!goedSub(o.sub) || typeof o.oud?.endpoint !== 'string' || typeof o.oud?.auth !== 'string') return [400, { fout: 'klopt niet' }];
      const L = this.alleToestellen("WHERE ep=? AND bron='pushtoestel'", o.oud.endpoint).filter(x => x.sub.keys.auth === o.oud.auth); if (!L.length) return [404, { fout: 'onbekend' }];
      for (const x of L) { const n = { ...x, sub: { endpoint: o.sub.endpoint, keys: { p256dh: o.sub.keys.p256dh, auth: o.sub.keys.auth } } }; await this.db(true).schrijf([{ pad: 'pushtoestel/' + x.id, fields: velden(n, nu) }]); this.bewaarToestel(n); }
      this.sql('UPDATE rij SET ep=?, sub=? WHERE ep=?', o.sub.endpoint, JSON.stringify({ endpoint: o.sub.endpoint, keys: o.sub.keys }), o.oud.endpoint); return [200, {}];
    }
    if (pad === '/stand') { const L = samen(this.alleToestellen()), per = f => L.reduce((m, x) => { for (const k of [].concat(f(x))) m[k] = (m[k] || 0) + 1; return m; }, {});
      return [200, { aan: this.aan, cron: this.lees('cron'), rij: this.sql('SELECT count(*) AS n FROM rij')[0].n, weg: this.sql('SELECT count(*) AS n FROM weg')[0].n, bron: per(x => x.bron), soort: per(x => x.soorten), dienst: per(x => new URL(x.sub.endpoint).hostname.split('.').slice(-2).join('.')),
        taken: this.sql('SELECT naam, ok, mis, fout FROM taak'), telling: this.sql('SELECT * FROM telling WHERE dag>=? ORDER BY dag, bron', new Date(nu - 2 * 864e5).toISOString().slice(0, 10)) }]; }
    return [404, { fout: 'onbekend' }];
  }
}
