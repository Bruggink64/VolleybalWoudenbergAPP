// Test van het rekenwerk van de seizoenswissel (seizoen.js): wie gaat waarheen, wat wordt gewist en gemaakt, en kan het terug.
// Draait bij elke pull request (.github/workflows/controle.yml). Lokaal: node tools/test-seizoen.mjs
import assert from 'node:assert/strict';
await import('../seizoen.js');
const { plan, omgekeerd, stappen, zoals, zonderNamen } = globalThis.vvwSeizoenReken;
const sp = (team, naam, uid, o = {}) => ({ id: team.toLowerCase().replace(/ /g, '') + '_' + uid, team: team.toLowerCase().replace(/ /g, ''), teamnaam: team, naam, uid, status: 'ok', rol: 'speler', kind: '', nr: '', ...o });
const ou = (team, naam, uid, kind, o = {}) => sp(team, naam, uid, { rol: 'ouder', kind, ...o });
const c = (t = {}, p = {}) => ({ t, p, extra: [] });
const D = (s, tr = []) => ({ sp: s, tr, ik: 'baas' });
const van = (P, uid) => P.L.find(p => p.uid === uid), kort = L => L.map(x => x.team + ':' + x.rol + (x.kind ? ':' + x.kind : '')).sort();
// voert de stappen uit zoals Firestore dat zou doen; maken over een bestaand document heen mag niet
function speel(p, live) {
  const s = stappen(p, live), M = new Map(live.map(x => [x.team, x]));
  s.wis.concat(s.dub).forEach(t => { assert(M.has(t), 'wist iets dat er niet is: ' + t); M.delete(t); });
  s.zet.forEach(x => { assert(!M.has(x.team), 'overschrijft ' + x.team); M.set(x.team, { ...x, status: 'ok' }); });
  return [...M.values()];
}
let n = 0; const test = (naam, f) => { f(); n++; console.log('OK   ' + naam); };

test('niets gekozen: niemand verandert', () => assert.equal(plan(D([sp('MB 1', 'Sam', 'a')]), c()).L.length, 0));
test('heel team schuift door, ook als het nieuwe team zelf doorschuift', () => {
  const P = plan(D([sp('MC 1', 'Sam', 'a', { nr: '7' }), sp('MB 1', 'Eva', 'b')]), c({ mc1: 'MB 1', mb1: 'MA 1' }));
  assert.deepEqual([kort(van(P, 'a').naar), kort(van(P, 'b').naar)], [['mb1:speler'], ['ma1:speler']]);
  assert.equal(van(P, 'a').naar[0].nr, '7');
});
test('persoon wijkt af van het team, en kan blijven', () => {
  const P = plan(D([sp('MB 1', 'Sam', 'a'), sp('MB 1', 'Eva', 'b'), sp('MB 1', 'Isa', 'd')]), c({ mb1: 'MA 1' }, { mb1_b: 'MB 2', mb1_d: '=' }));
  assert.equal(van(P, 'b').naar[0].team, 'mb2'); assert.equal(van(P, 'd'), undefined);
});
test('ouder volgt het eigen kind, niet het team', () => {
  const P = plan(D([sp('MB 1', 'Anna', 'k'), ou('MB 1', 'Olga', 'o', 'Anna')]), c({ mb1: 'MA 1' }, { mb1_k: 'MB 2' }));
  assert.equal(van(P, 'o').naar[0].team, 'mb2');
});
test('ouder van een kind dat naar de senioren gaat, stopt', () => {
  const p = van(plan(D([ou('MA 1', 'Olga', 'o', 'Anna')]), c({ ma1: 'DS 3' })), 'o');
  assert.equal(p.naar.length, 0); assert.equal(p.stappen[0].senior, 'DS 3');
});
test('ouder met twee kinderen die doorschuiven: niets kwijt en niets overschreven', () => {
  const live = [ou('MC 1', 'Olga', 'o', 'Anna'), ou('MB 1', 'Olga', 'o', 'Bram')], p = van(plan(D(live), c({ mc1: 'MB 1', mb1: 'MA 1' })), 'o');
  const na = speel(p, live); assert.deepEqual(kort(na), ['ma1:ouder:Bram', 'mb1:ouder:Anna']);
  assert.deepEqual(kort(speel(omgekeerd([p])[0], na)), ['mb1:ouder:Bram', 'mc1:ouder:Anna']);
});
test('twee kinderen in hetzelfde nieuwe team: samen in één aanmelding', () => {
  const live = [ou('L4 1', 'Olga', 'o', 'Anna'), ou('L5 1', 'Olga', 'o', 'Bram')], p = van(plan(D(live), c({ l41: 'L5 1' })), 'o');
  assert.deepEqual(kort(speel(p, live)), ['l51:ouder:Anna en Bram']);
});
test('speler en ouder in hetzelfde team: tegenhouden', () => assert.equal(plan(D([sp('MA 1', 'Kim', 'a'), ou('MB 1', 'Kim', 'a', 'Anna')]), c({ mb1: 'MA 1' })).fouten.length, 1));
test('trainer gaat niet vanzelf mee', () => assert.equal(plan(D([sp('MB 1', 'Sam', 'a')], [{ id: 't', naam: 'Tom', officieel: true, teams: ['MB 1'] }]), c({ mb1: 'MA 1' })).L.length, 1));
test('trainer wisselt één team; zonder team geen officiële trainer meer, de beheerder wel', () => {
  const tr = [{ id: 't', naam: 'Tom', officieel: true, teams: ['MB 1', 'DS 3'] }, { id: 'u', naam: 'Uma', officieel: true, teams: ['MB 1'] }, { id: 'baas', naam: 'B', officieel: true, teams: ['MB 1'] }];
  const P = plan(D([], tr), c({}, { 'T|t|mb1': 'MA 1', 'T|u|mb1': '-', 'T|baas|mb1': '-' }));
  assert.deepEqual(van(P, 't').rolNaar, { off: true, teams: ['MA 1', 'DS 3'] });
  assert.equal(van(P, 'u').rolNaar.off, false); assert.equal(van(P, 'baas').rolNaar.off, true);
});
test('aanmelding die nog wacht telt niet mee, maar staat ook niet in de weg', () => {
  const live = [sp('MB 1', 'Sam', 'a'), sp('MA 1', 'Sam', 'a', { status: 'nieuw' })], p = van(plan(D(live), c({ mb1: 'MA 1' })), 'a');
  assert.equal(p.van.length, 1); assert.deepEqual(kort(speel(p, live)), ['ma1:speler']);
});
test('nog een keer uitvoeren verandert niets (verder na een onderbreking)', () => {
  const live = [sp('MB 1', 'Sam', 'a')], p = van(plan(D(live), c({ mb1: 'MA 1' })), 'a'), na = speel(p, live);
  assert.deepEqual(stappen(p, na), { wis: [], dub: [], zet: [] }); assert(zoals(p.naar, na)); assert(!zoals(p.van, na));
});
test('onderbroken tussen wissen en maken: alsnog compleet', () => {
  const live = [ou('MC 1', 'Olga', 'o', 'Anna'), ou('MB 1', 'Olga', 'o', 'Bram')], p = van(plan(D(live), c({ mc1: 'MB 1', mb1: 'MA 1' })), 'o');
  assert.deepEqual(kort(speel(p, [])), ['ma1:ouder:Bram', 'mb1:ouder:Anna']);
});
test('spelerslijst: vertrokken namen eruit, een naamgenoot blijft', () => assert.deepEqual(zonderNamen(['Sam', 'Eva', 'Tim'], ['sam', 'Eva'], ['Eva']), ['Eva', 'Tim']));
console.log(n + ' tests goed');
