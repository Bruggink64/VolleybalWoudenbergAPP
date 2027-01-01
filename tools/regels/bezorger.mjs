// De verzender van de meldingen (tools/bezorger/) tegen een nagemaakte database met de echte regels: elke soort komt één keer aan, ook na een storing,
// na een teamwissel klopt het vanzelf, en wie nog een oud abonnement heeft (pushabo enz.) raakt niets kwijt.
import { DatabaseSync } from 'node:sqlite';
import { Bezorger } from '../bezorger/bezorger.mjs';
import { verzoek } from '../bezorger/worker.mjs';
import { b64, van64 } from '../bezorger/webpush.mjs';
const te = new TextEncoder(), S = crypto.subtle, EC = { name: 'ECDH', namedCurve: 'P-256' };
const hkdf = async (zout, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: zout, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
// een nagemaakte telefoon: maakt een abonnement en kan ontvangen berichten lezen
async function telefoon(naam) {
  const p = await S.generateKey(EC, true, ['deriveBits']), pub = new Uint8Array(await S.exportKey('raw', p.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
  return { naam, sub: { endpoint: 'https://push.voorbeeld.nl/' + naam, keys: { p256dh: b64(pub), auth: b64(auth) } }, post: [], codes: [],
    async lees(b) { b = new Uint8Array(b); const zout = b.slice(0, 16), as = b.slice(21, 86), g = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', as, EC, false, []) }, p.privateKey, 256));
      const ikm = await hkdf(auth, g, new Uint8Array([...te.encode('WebPush: info\0'), ...pub, ...as]), 32), cek = await hkdf(zout, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(zout, ikm, te.encode('Content-Encoding: nonce\0'), 12);
      const t = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv }, await S.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), b.slice(86))); return JSON.parse(new TextDecoder().decode(t.slice(0, -1))); } };
}
export default async function ({ t, sign, H, FS, ROOT, AU, EIG, str, adm2 }) {
  const B = FS + ROOT, zet = async (pad, fields) => { const r = await fetch(B + '/' + pad, { method: 'PATCH', headers: EIG, body: JSON.stringify({ fields }) }); if (!r.ok) throw new Error(pad + ' ' + r.status); };
  const weg = pad => fetch(B + '/' + pad, { method: 'DELETE', headers: EIG }), leeg = async v => { const j = await (await fetch(B + '/' + v + '?pageSize=300', { headers: EIG })).json(); for (const d of j.documents || []) await weg(v + '/' + d.name.split('/').pop()); };
  const lees = async pad => { const r = await fetch(B + '/' + pad, { headers: EIG }); return r.ok ? (await r.json()).fields || {} : null; };
  const L = a => ({ arrayValue: { values: a.map(str) } }), ts = ms => ({ timestampValue: new Date(ms).toISOString() });
  for (const v of ['pushabo', 'pushbeheer', 'pushtrainer', 'pushsug', 'pushspel', 'pushstatus', 'pushtoestel', 'duel', 'liveduel', 'compliment', 'spelteams', 'wvo', 'teamhulp']) await leeg(v);
  // tijd: woensdag 6 januari 2027, 12:02 Nederlandse tijd
  let nu = Date.parse('2027-01-06T12:02:00+01:00'); const acc = async m => { const a = await sign({ email: m, password: 'geheim123', returnSecureToken: true }); return a.localId ? a : sign({ email: m, password: 'geheim123', returnSecureToken: true }, 'accounts:signInWithPassword'); };
  const [sp, tr] = await Promise.all(['bzsp@test.nl', 'bztr@test.nl'].map(acc)), dev = {}; for (const n of ['oud', 'nieuw', 'trainer', 'baas', 'gast']) dev[n] = { ...await telefoon(n), an: await sign({ returnSecureToken: true }) };
  const tel = Object.values(dev), P = await S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']), J = await S.exportKey('jwk', P.privateKey);
  const env = { AAN: '1', PUSH_EMAIL: 'push@test.nl', PUSH_WACHTWOORD: 'geheim123', PUSH_VAPID_PRIVATE: J.d, PUSH_VAPID_PUBLIC: b64(new Uint8Array([4, ...van64(J.x), ...van64(J.y)])) };
  let rss = '', keer = 0, meeste = 0, log = []; const haal = async (u, o = {}) => { u = String(u); keer++;
    if (u.startsWith('https://push.voorbeeld.nl/')) { const d = tel.find(x => x.sub.endpoint === u), c = d?.codes.shift(); if (!d) return new Response('', { status: 410 }); if (c) return new Response('', { status: c }); d.post.push({ ...await d.lees(o.body), ttl: +o.headers.TTL }); return new Response('', { status: 201 }); }
    if (u.includes('api.nevobo.nl/export')) return new Response(rss); if (u.includes('api.nevobo.nl') || u.includes('api.github.com')) return new Response('{}', { status: 503 }); return fetch(u, o); };
  const db = new DatabaseSync(':memory:'), maak = () => new Bezorger({ sql: (q, ...w) => { const s = db.prepare(q); return /^\s*SELECT/i.test(q) ? s.all(...w) : (s.run(...w), []); }, wek: () => {}, env, haal, klok: () => nu, log: x => log.push(x), basis: { fs: FS, auth: AU } });
  let b = maak(); const klaar = async () => { for (let i = 0; i < 60; i++) { keer = 0; await b.ronde(); meeste = Math.max(meeste, keer); if (!db.prepare('SELECT 1 FROM taak WHERE na<=? UNION SELECT 1 FROM rij WHERE na<=?').all(nu, nu).length) return; } throw new Error('komt niet klaar: ' + JSON.stringify(db.prepare('SELECT * FROM taak WHERE na<=?').all(nu))); };
  const app = async (pad, d, o = {}) => { const v = await verzoek(pad, { toestel: d.an.idToken, ...o }, { haal: fetch, auth: AU, fs: B }); return Array.isArray(v) ? [v[0], { fout: v[1] }] : b.vraag(pad, v); };
  const wis = () => tel.forEach(d => { d.post = []; }), wat = d => d.post.map(x => x.titel).join(' | '), sein = async (...w) => { await b.vraag('/nu', { id: 'x' + nu, wat: w }); await klaar(); };

  // ---- beginstand: een oud abonnement, en berichten die GitHub al gemeld heeft
  await zet('teamspeler/bz1_' + sp.localId, { team: str('bz1'), teamnaam: str('BZ 1'), naam: str('Sam'), uid: str(sp.localId), status: str('ok'), rol: str('speler'), tijd: ts(nu) });
  await zet('rollen/' + tr.localId, { officieel: { booleanValue: true }, naam: str('Tom'), teams: L(['bz1']), teamnamen: str('["BZ 1"]'), tijd: ts(nu) });
  const prik = (...i) => zet('spelersinfo/bz1', { naam: str('BZ 1'), prik: str(JSON.stringify(i.map(k => ({ i: k, x: 'Bericht ' + k, t: nu, m: 1 })))), tt: str(JSON.stringify([{ d: 3, u: '20:00', m: 90, z: 'De Camp', v: '2', o: 480 }])) });
  await prik('oud1'); await zet('pushstatus/teams', { gezien: str('["p:bz1:oud1"]'), tijd: ts(nu) }); await zet('pushstatus/opkomst', { gezien: str('["bz1:t202701062000:480"]'), tijd: ts(nu) });
  for (const x of ['beheer', 'duel']) await zet('pushstatus/' + x, { gezien: str('[]'), tijd: ts(nu) });
  await zet('pushabo/' + dev.oud.an.localId, { sub: str(JSON.stringify(dev.oud.sub)), teams: L(['bz1', '!nieuws']), keuze: L(['wed', 'prik', 'opk', 'duel', 'cmp']), acc: str(sp.localId), tijd: ts(nu) });
  await klaar(); t('bezorger: wat GitHub al meldde, komt niet nog eens', tel.filter(d => d.post.some(x => /Bericht voor|training/.test(x.titel))).length, 0); wis();

  // ---- aanmelden van toestellen
  let r = await app('/toestel', dev.nieuw, { account: sp.idToken, sub: dev.nieuw.sub, soorten: ['wed', 'prik', 'opk', 'cmp', 'duel', 'kans', 'beheer', 'raar'], teams: ['bz1', 'bz9'], uit: [] });
  t('bezorger: toestel van een speler', r[0] + ' ' + r[1].soorten?.join(), '200 wed,prik,opk,cmp,duel,kans'); // beheer valt af: geen beheerder
  t('bezorger: eigen team staat niet in het document', (await lees('pushtoestel/' + dev.nieuw.an.localId)).volg.arrayValue.values.map(x => x.stringValue).join(), 'bz9');
  r = await app('/toestel', dev.gast, { sub: dev.gast.sub, soorten: ['wed', 'prik', 'nieuws', 'spel', 'trainer'], teams: ['bz1'], spel: ['bz1'] }); t('bezorger: zonder account geen teamberichten', r[1].soorten?.join(), 'wed,nieuws,spel');
  r = await app('/toestel', dev.trainer, { account: tr.idToken, sub: dev.trainer.sub, soorten: ['prik', 'trainer'] }); t('bezorger: trainer', r[1].soorten?.join(), 'prik,trainer');
  r = await app('/toestel', dev.baas, { account: adm2.idToken, sub: dev.baas.sub, soorten: ['beheer'] }); t('bezorger: beheerder', r[1].soorten?.join(), 'beheer');
  t('bezorger: vals inlogbewijs', (await app('/toestel', { an: { idToken: 'nep' } }, { sub: dev.gast.sub, soorten: ['wed'] }))[0], 401);
  t('bezorger: abonnement met onzin', (await app('/toestel', dev.gast, { sub: { endpoint: 'http://10.0.0.1/', keys: dev.gast.sub.keys }, soorten: ['wed'] }))[0], 400);
  for (const [n, tok] of [['toestel zelf', dev.nieuw.an.idToken], ['account', sp.idToken], ['beheerder', adm2.idToken]]) t('pushtoestel: ' + n + ' leest en schrijft niet zelf', (await fetch(B + '/pushtoestel/' + dev.nieuw.an.localId, { headers: H(tok) })).status + ' ' + (await fetch(B + '/pushtoestel/' + dev.nieuw.an.localId, { method: 'PATCH', headers: H(tok), body: JSON.stringify({ fields: { acc: str('x') } }) })).status, '403 403');
  r = await app('/test', dev.gast, { ep: dev.gast.sub.endpoint }); t('bezorger: testmelding', r[1].status + wat(dev.gast), '201Testmelding');
  r = await app('/status', dev.gast, { ep: dev.gast.sub.endpoint }); t('bezorger: status kent het toestel', r[1].bekend && r[1].laatst === nu && !r[1].account, true); t('bezorger: status met een ander adres', (await app('/status', dev.gast, { ep: 'https://x.nl/1' }))[1].bekend, false); wis();

  // ---- prikbord: iedereen van het team één keer, met een storing ertussen
  dev.nieuw.codes = [503]; await prik('oud1', 'p2'); await sein('spelersinfo');
  t('bezorger: bericht bij oud toestel en trainer', wat(dev.oud) + ' / ' + wat(dev.trainer) + ' / ' + wat(dev.gast), 'Bericht voor BZ 1 / Bericht voor BZ 1 / '); t('bezorger: storing, nog niets', wat(dev.nieuw), '');
  nu += 11e3; await klaar(); t('bezorger: na de storing alsnog, één keer', dev.nieuw.post.map(x => x.tekst + x.tag).join(), 'Bericht p2prik-bz1-p2');
  b = maak(); await sein('spelersinfo'); nu += 16 * 60e3; await klaar(); t('bezorger: nooit dubbel, ook na een herstart', tel.map(d => d.post.length).join(), '1,1,1,0,0'); wis();

  // ---- de andere soorten die meteen gaan
  await zet('compliment/bz1_t1_x', { team: str('bz1'), naar: str(sp.localId), tijd: ts(nu) }); await sein('compliment'); t('bezorger: compliment', wat(dev.oud) + wat(dev.nieuw) + wat(dev.trainer), 'Je kreeg een complimentJe kreeg een compliment'); wis();
  await zet('liveduel/l1', { a: str('q'), b: str(sp.localId), an: str('Kim'), tijd: ts(nu) }); await sein('liveduel'); t('bezorger: live duel', wat(dev.nieuw) + ' ' + (dev.nieuw.post[0]?.ttl <= 600), 'Kim daagt je live uit true'); wis();
  await zet('duel/d1', { a: str('q'), b: str(sp.localId), an: str('Kim'), bn: str('Sam'), s: { arrayValue: { values: [{ integerValue: '12' }] } }, pa: { integerValue: '0' }, pb: { integerValue: '0' }, tijd: ts(nu) }); await sein('duel'); t('bezorger: duel', wat(dev.nieuw), 'Kim daagt je uit'); wis();
  await zet('teamhulp/h1', { team: str('bz1'), w: str('2027-01-09'), soort: str('rij'), naam: str('Olga'), ruil: { booleanValue: true }, tijd: ts(nu) }); await app('/toestel', dev.trainer, { account: tr.idToken, sub: dev.trainer.sub, soorten: ['prik', 'rij', 'trainer'] }); await sein('teamhulp'); t('bezorger: rijbeurt aangeboden', dev.trainer.post[0]?.tekst, 'Olga kan zaterdag 9 januari niet rijden. Kun jij het overnemen? Kijk bij Mijn.'); wis();
  await zet('teamspeler/bz1_nieuw1', { team: str('bz1'), teamnaam: str('BZ 1'), naam: str('Noa'), uid: str('nieuw1'), status: str('nieuw'), rol: str('ouder'), kind: str('Bo'), tijd: ts(nu) }); await sein('teamspeler');
  t('bezorger: aanmelding bij beheerder en trainer', dev.baas.post[0]?.tekst + ' / ' + dev.trainer.post[0]?.tekst, 'Aanmelding wacht op akkoord: Noa (ouder van Bo) bij BZ 1 / Noa (ouder van Bo) wacht op jouw akkoord'); wis();
  await app('/toestel', dev.gast, { account: tr.idToken, sub: dev.gast.sub, soorten: ['sug', 'spel', 'nieuws'], akk: ['bz2?'], sug: 'bzsug1', spel: ['bz1'] }); await zet('teamspeler/bz2_' + tr.localId, { team: str('bz2'), teamnaam: str('BZ 2'), naam: str('Tom'), uid: str(tr.localId), status: str('nieuw'), tijd: ts(nu) }); await sein('teamspeler'); wis();
  await zet('teamspeler/bz2_' + tr.localId, { team: str('bz2'), teamnaam: str('BZ 2'), naam: str('Tom'), uid: str(tr.localId), status: str('ok'), tijd: ts(nu) }); await sein('teamspeler'); t('bezorger: akkoord op je aanmelding', wat(dev.gast), 'Je hoort bij BZ 2!'); wis();
  await zet('suggesties/bzsug1', { oefening: str('Blokken'), status: str('goedgekeurd') }); await sein('suggesties'); await zet('suggesties/bzsug1', { oefening: str('Blokken'), status: str('verwerkt') }); await sein('suggesties'); t('bezorger: suggestie live', wat(dev.gast) + ((await lees('pushtoestel/' + dev.gast.an.localId)).sug.arrayValue.values || []).length, 'Je suggestie staat live!0'); wis();
  for (const n of [40, 41]) { await zet('spelteams/bz1', { team: str('bz1'), naam: str('BZ 1'), rec: { integerValue: String(n) }, recnaam: str('Sam'), tijd: ts(nu) }); nu += 61 * 60e3; await klaar(); } t('bezorger: teamrecord', dev.gast.post.map(x => x.tekst).join(), 'Sam haalde 41 punten bij Net-duik. Kun jij dat verbreken?'); wis();

  // Wie van ons?: om 16:00 telt hij, wist de stemmen en meldt het
  const uit = globalThis.vvwDagvragen, vr = uit.L[0][0]; await zet('teamnamen/ds8', { l: str(JSON.stringify(['An', 'Bo', 'Cas', 'Do', 'Sam'].map(n => ({ n })))), tijd: ts(nu) });
  await zet('teamspeler/ds8_' + sp.localId, { team: str('ds8'), teamnaam: str('DS 8'), naam: str('Sam'), uid: str(sp.localId), status: str('ok'), rol: str('speler'), tijd: ts(nu) });
  for (const [i, s] of ['Bo', 'Bo', 'An'].entries()) await zet('wvo/w' + i, { team: str('ds8'), d: str(uit.erbij(uit.ronde(Date.parse('2027-01-07T16:01:00+01:00')), -1)), q: str(vr), s: str(s) });
  await app('/toestel', dev.nieuw, { account: sp.idToken, sub: dev.nieuw.sub, soorten: ['wed', 'prik', 'opk', 'cmp', 'duel', 'kans', 'wvo'], teams: ['bz1', 'bz9'], uit: [] }); wis();
  nu = Date.parse('2027-01-07T16:01:00+01:00'); await klaar(); t('bezorger: Wie van ons?', dev.nieuw.post.filter(x => /^wvo/.test(x.tag)).map(x => x.titel).join(), 'Het team heeft gekozen');
  t('bezorger: uitslag bewaard, stemmen gewist', (await lees('wvouitslag/ds8_' + uit.erbij(uit.ronde(nu), -1)))?.s.stringValue + (await lees('wvo/w0')), 'Bonull'); await leeg('wvouitslag'); await weg('teamspeler/ds8_' + sp.localId); await weg('teamnamen/ds8'); wis();

  // ---- op tijd: opkomst, wedstrijd morgen, clubnieuws, 's nachts stil
  nu = Date.parse('2027-01-13T12:01:00+01:00'); await zet('aanwezig/bz1_t202701132000_' + sp.localId, { uid: str(sp.localId), team: str('bz1') }); await klaar(); t('bezorger: opkomst al ingevuld', dev.nieuw.post.filter(x => /training/.test(x.titel)).length, 0); await weg('aanwezig/bz1_t202701132000_' + sp.localId);
  nu = Date.parse('2027-01-20T11:59:00+01:00'); await klaar(); t('bezorger: opkomst niet te vroeg', dev.nieuw.post.filter(x => /training/.test(x.titel)).length, 0); nu += 2 * 60e3; await klaar();
  t('bezorger: opkomst', dev.nieuw.post.filter(x => /training/.test(x.titel)).map(x => x.tekst + x.acties.length).join(), 'Vandaag 20:00 · BZ 1 · De Camp · 2. Tik om te antwoorden.2'); wis();
  rss = '<item><title>23 jan 14:00: Woudenberg BZ 1 - VC Test DS 2</title><pubDate>Sat, 23 Jan 2027 14:00:00 +0100</pubDate><description>Speellocatie: De Camp, Weg 1, 3931AA WOUDENBERG</description></item>';
  nu = Date.parse('2027-01-22T17:31:00+01:00'); await klaar(); const wed = d => d.post.filter(x => /^Morgen/.test(x.titel)).map(x => x.titel + ' ' + x.tekst).join(' + '); t('bezorger: wedstrijd morgen', wed(dev.nieuw), 'Morgen: BZ 1 tegen VC Test DS 2 14:00 · thuis · De Camp'); t('bezorger: wedstrijd morgen, oud toestel', wed(dev.oud), wed(dev.nieuw)); wis();
  nu = Date.parse('2027-01-23T08:06:00+01:00'); await klaar(); t('bezorger: wedstrijd niet nog eens', dev.nieuw.post.filter(x => /BZ 1 tegen/.test(x.titel)).length, 0); wis();
  await prik('p3'); nu = Date.parse('2027-01-23T23:30:00+01:00'); await prik('p3'); await sein('spelersinfo'); t('bezorger: s nachts stil', wat(dev.nieuw), ''); nu = Date.parse('2027-01-24T07:01:00+01:00'); await klaar(); t('bezorger: s ochtends alsnog', dev.nieuw.post.filter(x => /Bericht/.test(x.titel)).length, 1); wis();
  rss = '<item><title>Woudenberg DS 1 - VC Test DS 2, Uitslag: 4-0</title><pubDate>Sat, 23 Jan 2027 14:00:00 +0100</pubDate></item>'; nu = Date.parse('2027-01-25T08:16:00+01:00'); await klaar(); t('bezorger: clubnieuws op maandag', [dev.oud, dev.gast, dev.nieuw].map(d => d.post.filter(x => /won 1 van de 1/.test(x.titel)).length).join(), '1,1,0'); wis();

  // ---- een supporter zonder account volgt een team: wedstrijd en uitslag, met de supporterspagina achter de tik. Wie alleen de wedstrijdmelding heeft, krijgt geen uitslag
  const item = (a, b, s, wanneer) => `<item><title><![CDATA[${a} - ${b}${s ? ', Uitslag: ' + s : ''}]]></title><pubDate>${wanneer}</pubDate></item>`, UU = d => d.post.filter(x => /^uitslag/.test(x.tag)).map(x => x.titel + ' | ' + x.tekst + ' | ' + x.url.split('/').pop()).sort().join(' + '); // gesorteerd: de bezorger verstuurt zes berichten tegelijk, de volgorde ligt niet vast
  const opa = { ...await telefoon('opa'), an: await sign({ returnSecureToken: true }) }; tel.push(opa);
  rss = item('Woudenberg MB 7', 'VC Test MB 2', '3-1', 'Sat, 30 Jan 2027 10:00:00 +0100'); nu = Date.parse('2027-01-30T12:31:00+01:00');
  r = await app('/toestel', opa, { sub: opa.sub, soorten: ['wed', 'prik', 'rij', 'opk'], teams: ['mb7', 'l52'], uitslag: ['mb7', 'l52', 'hs9'] }); t('bezorger: supporter krijgt alleen de wedstrijdmelding, geen teamberichten', r[1].soorten?.join(), 'wed');
  t('bezorger: uitslag staat bij het gevolgde team', (await lees('pushtoestel/' + opa.an.localId)).volg.arrayValue.values.map(x => x.stringValue).join(), 'mb7+,l52+');
  await app('/toestel', dev.gast, { sub: dev.gast.sub, soorten: ['wed'], teams: ['mb7'] }); await klaar(); t('bezorger: een uitslag van voor het volgen telt als gezien', UU(opa), '');
  rss += item('SV Test MB 1', 'Vallei Woudenberg MB 7', '3-1', 'Sat, 30 Jan 2027 12:00:00 +0100') + item('Woudenberg L5 2', 'Surf L5 1', '2-0', 'Sat, 30 Jan 2027 12:00:00 +0100') + item('Woudenberg L5 1', 'Woudenberg L5 2', '1-1', 'Sat, 30 Jan 2027 12:20:00 +0100') + item('Woudenberg DS 9', 'Surf DS 1', '4-0', 'Sat, 30 Jan 2027 12:00:00 +0100');
  nu += 10 * 60e3; await klaar(); t('bezorger: uitslag voor de supporter', UU(opa), 'MB 7 verloor: 1-3 | Tegen SV Test MB 1. Tik voor de stand. | supporter.html#mb-7 + Uitslagen van L5 2 | 2-0 tegen Surf L5 1 · 1-1 tegen Woudenberg L5 1 | supporter.html#l5-2');
  t('bezorger: alleen wedstrijdmelding is geen uitslag', UU(dev.gast), ''); wis(); b = maak(); nu += 30 * 60e3; await klaar(); t('bezorger: uitslag niet nog eens', UU(opa), '');
  rss = item('5 feb 14:00: Woudenberg MB 7', 'VC Test MB 2', '', 'Sat, 06 Feb 2027 14:00:00 +0100'); nu = Date.parse('2027-02-05T17:31:00+01:00'); await klaar(); t('bezorger: wedstrijd morgen opent de supporterspagina', opa.post.map(x => x.titel + ' ' + x.url.split('/').pop()).join(), 'Morgen: MB 7 tegen VC Test MB 2 supporter.html#mb-7');
  await app('/toestel', opa, { sub: opa.sub, soorten: [], teams: [] }); await app('/toestel', dev.gast, { sub: dev.gast.sub, soorten: ['nieuws'], teams: [] }); await klaar(); wis(); rss = '';

  // ---- wie weg is bij een team krijgt niets meer; nieuw team vanzelf wel
  await weg('teamspeler/bz1_' + sp.localId); await zet('teamspeler/bz3_' + sp.localId, { team: str('bz3'), teamnaam: str('BZ 3'), naam: str('Sam'), uid: str(sp.localId), status: str('ok'), rol: str('speler'), tijd: ts(nu) });
  await prik('p4'); await zet('spelersinfo/bz3', { naam: str('BZ 3'), prik: str(JSON.stringify([{ i: 'q1', x: 'Hoi', t: nu, m: 1 }])) }); await sein('spelersinfo'); t('bezorger: na een teamwissel', wat(dev.nieuw), 'Bericht voor BZ 3'); wis();
  // ---- oud toestel opent de nieuwe app en zet alles uit: het oude document telt niet meer. Uitloggen: geen teamberichten
  await app('/toestel', dev.oud, { account: sp.idToken, sub: dev.oud.sub, soorten: [] }); await app('/toestel', dev.nieuw, { sub: dev.nieuw.sub, soorten: ['prik', 'wed'], teams: [] }); await zet('spelersinfo/bz3', { naam: str('BZ 3'), prik: str(JSON.stringify([{ i: 'q2', x: 'Hoi', t: nu, m: 1 }])) }); await prik('p5'); await sein('spelersinfo');
  t('bezorger: uitgezet en uitgelogd is stil, trainer niet', wat(dev.oud) + '/' + wat(dev.nieuw) + '/' + wat(dev.trainer), '//Bericht voor BZ 1'); wis();
  // ---- nieuw adres terwijl de app dicht was, en een adres dat niet meer bestaat
  const n2 = await telefoon('trainer2'); tel.push(n2); t('bezorger: nieuw adres zonder bewijs', (await b.vraag('/vervang', await verzoek('/vervang', { oud: { endpoint: dev.trainer.sub.endpoint, auth: 'fout' }, sub: n2.sub })))[0], 404);
  await b.vraag('/vervang', await verzoek('/vervang', { oud: { endpoint: dev.trainer.sub.endpoint, auth: dev.trainer.sub.keys.auth }, sub: n2.sub })); await prik('p6'); await sein('spelersinfo'); t('bezorger: nieuw adres werkt meteen', wat(dev.trainer) + '/' + wat(n2), '/Bericht voor BZ 1'); wis();
  n2.codes = [410]; await prik('p7'); await sein('spelersinfo'); nu += 6e3; await klaar(); t('bezorger: vervallen adres opgeruimd, keuzes blijven', (await lees('pushtoestel/' + dev.trainer.an.localId)).sub.stringValue + (await lees('pushtoestel/' + dev.trainer.an.localId)).soorten.arrayValue.values.length, '3');
  nu += 2 * 60e3; await klaar(); t('bezorger: stand ook in pushstatus (terug naar GitHub kan)', JSON.parse((await lees('pushstatus/teams')).gezien.stringValue).includes('p:bz1:p7'), true);
  t('bezorger: nooit meer dan 44 keer naar buiten per ronde', meeste <= 44, true);
  const Z = (await b.vraag('/stand', {}))[1]; const fout = Z.taken.filter(x => x.fout && x.naam !== 'kans'); t('bezorger: geen fouten in de bronnen', fout.map(x => x.naam + ' ' + x.fout).join(), '');
  if (process.env.UITLEG) console.log(JSON.stringify(Z), log, meeste);
  for (const v of ['pushabo', 'pushstatus', 'pushtoestel', 'duel', 'liveduel', 'compliment', 'spelteams', 'teamhulp']) await leeg(v);
  for (const x of ['teamspeler/bz1_nieuw1', 'teamspeler/bz3_' + sp.localId, 'teamspeler/bz2_' + tr.localId, 'rollen/' + tr.localId, 'spelersinfo/bz1', 'spelersinfo/bz3', 'suggesties/bzsug1']) await weg(x);
}
