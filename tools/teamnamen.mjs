// Namenlijst per team (december 2026), voor teamgenoten in de app: bij Team, de MVP-stem en de thuis-challenge.
// Teamgenoten mogen elkaars aanmelding (teamspeler) niet lezen, want daar staan ook rol, account-id en de naam van een ouder in.
// Deze lijst (teamnamen/<team-id>) bevat alleen wat de app laat zien. Aangeroepen door tools/push-beheer.mjs: na een seintje uit
// de app (nieuwe aanmelding of akkoord) meteen, en verder hooguit eens per uur (weggehaald, ander rugnummer).
const tekst = f => (f && f.stringValue) || '';

// alle aanmeldingen -> { team: JSON }. Alleen met akkoord; van een ouder de naam van het kind, zonder te zeggen van wie.
export function namenPerTeam(docs) {
  const T = {};
  for (const d of docs) {
    const f = d.fields || {}, team = tekst(f.team); if (tekst(f.status) !== 'ok' || !/^[a-z0-9]{1,30}$/.test(team)) continue;
    const ouder = tekst(f.rol) === 'ouder', n = tekst(ouder ? f.kind : f.naam).trim(); if (!n) continue;
    const x = { n }; if (ouder) x.k = 1; else if (tekst(f.nr)) x.nr = tekst(f.nr);
    (T[team] = T[team] || []).push(x);
  }
  for (const t in T) T[t] = JSON.stringify(T[t].sort((a, b) => a.n.localeCompare(b.n, 'nl') || (a.k || 0) - (b.k || 0) || String(a.nr || '').localeCompare(String(b.nr || ''))).slice(0, 100));
  return T;
}

// Geeft het aantal gewijzigde teams, of null als er niets te doen was.
export async function teamnamen({ FS, H, lijst, nu = Date.now(), uur = 55 * 60e3, haal = fetch }) {
  const stand = await haal(FS + '/pushstatus/teamnamen', { headers: H }), sj = await stand.json();
  if (!stand.ok && stand.status !== 404) throw new Error('stand lezen: HTTP ' + stand.status);
  const vorige = Date.parse(sj.fields?.tijd?.timestampValue || '') || 0;
  if (nu - vorige < uur) { // is er sinds de vorige keer iemand bij gekomen? (1 leesactie)
    const r = await haal(FS + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'teamspeler' }], limit: 1,
      where: { fieldFilter: { field: { fieldPath: 'tijd' }, op: 'GREATER_THAN', value: { timestampValue: new Date(vorige - 2 * 60e3).toISOString() } } } } }) }), j = await r.json();
    if (!Array.isArray(j)) throw new Error('nieuwe leden zoeken: HTTP ' + r.status);
    if (!j.some(x => x.document)) return null;
  }
  const proef = await haal(FS + '/teamnamen?pageSize=1', { headers: H });
  if (proef.status === 403) { console.log('Teamnamen: de regels hiervoor staan nog niet aan.'); return null; }
  const oud = Object.fromEntries((await lijst('teamnamen')).map(d => [d.name.split('/').pop(), tekst(d.fields?.l)])), T = namenPerTeam(await lijst('teamspeler'));
  let n = 0;
  const doe = async (pad, o) => { const r = await haal(FS + '/' + pad, { headers: H, ...o }); if (!r.ok) throw new Error(pad + ': HTTP ' + r.status); };
  const tijd = { timestampValue: new Date(nu).toISOString() };
  for (const t in T) if (oud[t] !== T[t]) { await doe('teamnamen/' + t, { method: 'PATCH', body: JSON.stringify({ fields: { l: { stringValue: T[t] }, tijd } }) }); n++; }
  for (const t in oud) if (!T[t]) { await doe('teamnamen/' + t, { method: 'DELETE' }); n++; }
  await doe('pushstatus/teamnamen', { method: 'PATCH', body: JSON.stringify({ fields: { gezien: { stringValue: '' }, tijd } }) });
  return n;
}
