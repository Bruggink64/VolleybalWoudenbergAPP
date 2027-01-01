// Eén model per toestel (v2.0, fase 2). Een toestel in Firestore: pushtoestel/<anoniem account van het toestel>, alleen geschreven door de
// verzender (bezorger.mjs), want die controleert het inlogbewijs. Velden: sub (abonnement), acc (account, '' = niet ingelogd), soorten,
// volg (openbare teams die iemand volgt zonder lid te zijn; met een + erachter ook de uitslag), uit (teams zonder wedstrijdmelding), akk (wacht op akkoord), sug (suggesties
// waarvan de inzender bericht wil), spel (teams voor het Net-duik-record), res (1 = tweede beheerder), tijd.
// Teams van een lid staan er niet in: die komen bij het versturen uit rollen en teamspeler. Zo klopt het vanzelf na een wissel.
// De vijf oude verzamelingen (pushabo, pushbeheer, pushtrainer, pushsug, pushspel) worden naar hetzelfde model omgezet zolang niet iedereen over is.
import { teamsVan, wachtVan } from '../push-hulp.mjs';

export const SOORTEN = ['wed', 'prik', 'rij', 'opk', 'cmp', 'wvo', 'duel', 'nieuws', 'kans', 'beheer', 'trainer', 'sug', 'spel', 'akk'];
export const OUD = ['pushabo', 'pushbeheer', 'pushtrainer', 'pushsug', 'pushspel'];
const tekst = f => (f && (f.stringValue ?? f.timestampValue)) || '';
const rij = f => (f?.arrayValue?.values || []).map(x => x.stringValue || '');
export const naam = d => d.name.split('/').pop();
export const subs = s => { let L; try { L = JSON.parse(s); } catch (e) { return []; } return (Array.isArray(L) ? L : [L]).filter(x => goedSub(x)).map(({ endpoint, keys }) => ({ endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } })); };
export function goedSub(x) {
  if (!x || typeof x.endpoint !== 'string' || x.endpoint.length > 1000 || typeof x.keys?.p256dh !== 'string' || typeof x.keys?.auth !== 'string') return false;
  if (!/^[\w-]{80,100}=*$/.test(x.keys.p256dh) || !/^[\w-]{16,32}=*$/.test(x.keys.auth)) return false;
  try { const u = new URL(x.endpoint); return u.protocol === 'https:' && /\.[a-z]+$/.test(u.hostname); } catch (e) { return false; }
}

// oud document -> toestellen. Bij de oude documenten staan de teams in het abonnement zelf (teams, wedTeams).
export function vanOud(verz, d) {
  const f = d.fields || {}, id = naam(d), S = subs(tekst(f.sub)), leeg = { bron: verz, acc: '', soorten: [], teams: [], uit: [], akk: [], sug: [], spel: [] };
  if (verz === 'pushbeheer' || verz === 'pushtrainer') return S.map(sub => ({ ...leeg, id, sub, acc: id, soorten: [verz.slice(4)] }));
  if (!S.length) return []; const t = { ...leeg, id, sub: S[0] };
  if (verz === 'pushsug') return [{ ...t, soorten: ['sug'], sug: rij(f.ids) }];
  if (verz === 'pushspel') return [{ ...t, soorten: ['spel'], spel: rij(f.teams) }];
  const L = rij(f.teams), teams = teamsVan(L);
  return [{ ...t, acc: tekst(f.acc), soorten: (f.keuze ? rij(f.keuze) : ['wed']).concat(L.includes('!nieuws') ? 'nieuws' : [], L.includes('!kans') ? 'kans' : []),
    teams, uit: L.filter(x => x.endsWith('~')).map(x => x.slice(0, -1)), akk: L.filter(x => wachtVan([x]).length) }];
}

export function vanNieuw(d) {
  const f = d.fields || {}, S = subs(tekst(f.sub));
  return { bron: 'pushtoestel', id: naam(d), sub: S[0] || null, acc: tekst(f.acc), res: tekst(f.res) === '1', soorten: rij(f.soorten), teams: rij(f.volg).map(x => x.replace('+', '')), uitslag: rij(f.volg).filter(x => x.endsWith('+')).map(x => x.slice(0, -1)), uit: rij(f.uit), akk: rij(f.akk), sug: rij(f.sug), spel: rij(f.spel) };
}
const st = s => ({ stringValue: String(s) }), lijst = L => ({ arrayValue: { values: (L || []).map(st) } });
export const velden = (t, nu) => ({ sub: st(t.sub ? JSON.stringify(t.sub) : ''), acc: st(t.acc || ''), res: st(t.res ? '1' : ''), soorten: lijst(t.soorten), volg: lijst(t.teams.map(x => (t.uitslag || []).includes(x) ? x + '+' : x)), uit: lijst(t.uit), akk: lijst(t.akk),
  sug: lijst(t.sug), spel: lijst(t.spel), tijd: { timestampValue: new Date(nu).toISOString() } });

// Alle toestellen door elkaar. Een toestel met een nieuw document telt alleen nog zo; zijn oude documenten (zelfde toestel of zelfde adres)
// doen dan niet meer mee, ook als alles uit staat. Wie de nieuwe app nog niet opende, houdt zo gewoon zijn oude meldingen.
export function samen(L) {
  const N = L.filter(t => t.bron === 'pushtoestel'), id = new Set(N.map(t => t.id)), ep = new Set(N.filter(t => t.sub).map(t => t.sub.endpoint));
  return N.filter(t => t.sub).concat(L.filter(t => t.bron !== 'pushtoestel' && t.sub && !id.has(t.id) && !ep.has(t.sub.endpoint)));
}

// Wat de app opgeeft -> toestel. R = teams waar dit account nu lid van is. Fout = tekst, anders het toestel.
const TEAM = /^[a-z0-9]{1,30}$/, SID = /^[\w-]{1,60}$/;
const team = (L, n, re = TEAM) => [...new Set((Array.isArray(L) ? L : []).filter(x => typeof x === 'string' && re.test(x)))].slice(0, n);
export function uitApp(o, { id, acc, res, beheer, R, was }) {
  const wil = new Set(team(o.soorten, 20, /^[a-z]{2,8}$/).filter(x => SOORTEN.includes(x)));
  if (!acc) ['prik', 'rij', 'opk', 'cmp', 'wvo', 'duel', 'beheer', 'trainer'].forEach(x => wil.delete(x)); // hoort bij een account
  if (!beheer) wil.delete('beheer');
  const teams = team(o.teams, 10), uitslag = wil.has('wed') ? team(o.uitslag, 10).filter(x => teams.includes(x)) : [], sug = [...new Set([...(was?.sug || []), ...team([o.sug], 1, SID)])].slice(-10);
  return { bron: 'pushtoestel', id, sub: o.sub ? { endpoint: o.sub.endpoint, keys: { p256dh: o.sub.keys.p256dh, auth: o.sub.keys.auth } } : null, acc, res: !!res,
    soorten: SOORTEN.filter(x => wil.has(x)), teams: teams.filter(x => !R.has(x) || uitslag.includes(x)), uitslag, uit: team(o.uit, 10), akk: acc ? team(o.akk, 8, /^[a-z0-9]{1,30}\?t?$/) : [],
    sug: wil.has('sug') ? sug : [], spel: team(o.spel, 5) };
}

// leden: account -> teams, uit teamspeler (met akkoord) en rollen (officiële trainer)
export function ledenLijst(spelers, rollen) {
  const M = new Map(), erbij = (u, t) => { if (!M.has(u)) M.set(u, new Set()); M.get(u).add(t); };
  for (const d of spelers) if (tekst(d.fields?.status) === 'ok') erbij(tekst(d.fields.uid), tekst(d.fields.team));
  for (const d of rollen) if (d.fields?.officieel?.booleanValue === true) for (const t of rij(d.fields.teams)) erbij(naam(d), t);
  return M;
}
// Teams waarvoor dit toestel deze soort krijgt. Berichten van het team: alleen als dit account nu lid is.
export function teamsBij(t, soort, leden) {
  if (!t.soorten.includes(soort)) return [];
  const mijn = t.bron === 'pushtoestel' ? [...(leden.get(t.acc) || [])] : t.teams;
  if (['prik', 'rij', 'opk', 'wvo'].includes(soort)) return mijn;
  const alle = [...new Set([...mijn, ...t.teams])];
  return soort === 'wed' ? alle.filter(x => !t.uit.includes(x)) : alle;
}
