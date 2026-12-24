# Correcties per oefening uit tools/correcties/*.json. Wordt door senioren-bron.py uitgevoerd (exec), dus sen, OPP, enz. zijn beschikbaar.
# Opbouw van een correctie: zie tools/correcties/LEESMIJ.md.
_KL = {'Y': Y, 'SV': SV, 'LIB': LIB, 'OPP': OPP, 'TR': TR, 'BL': BL, 'W': W}
_VLAG = ('vast', 'allen', 'vs', 'door', 'baan')
_CORR = {}
for _f in sorted((pathlib.Path(__file__).resolve().parent / 'correcties').glob('*.json')):
    for _i, _c in json.loads(_f.read_text()).items():
        assert _i not in _CORR, 'oefening %s staat in twee correctiebestanden' % _i
        _CORR[_i] = _c

def _pos(v):
    v = [v] if isinstance(v[0], (int, float)) else v
    v = [list(q) for q in v]
    return v * 4 if len(v) == 1 else v

def _worp(d, eb):
    """Extra bal die verder gaat zonder dat een speler meeloopt is een worp: derde waarde 1 op het eindpunt (boog in 3D)."""
    def bij(q, k):
        return {r[0] for r in d['p'] if abs(r[2][min(k, len(r[2]) - 1)][0] - q[0]) < 32 and abs(r[2][min(k, len(r[2]) - 1)][1] - q[1]) < 32}
    uit = []
    for t in eb:
        t = [list(q) for q in t]
        for k in range(1, len(t)):
            a, c = t[k - 1], t[k]
            if len(c) == 2 and abs(a[0] - c[0]) + abs(a[1] - c[1]) > 30 and not (bij(a, k - 1) & bij(c, k)): c.append(1)
        uit.append(t)
    return uit

for _i, _c in _CORR.items():
    d = _byid(_i)
    _on = set(_c) - {'waarom', 't', 'opzet', 'doel', 'stappen', 'aandacht', 'variatie', 'p', 'bal', 'eb', 'need', 'pvolgorde', *_VLAG}
    assert not _on, '%s: onbekend veld %s' % (_i, _on)
    for _k in ('t', 'opzet', 'doel', 'aandacht', 'variatie'):
        if _k in _c: d[_k] = _c[_k]
    if isinstance(_c.get('stappen'), list): d['stappen'] = _c['stappen']
    elif 'stappen' in _c:
        for _n, _s in _c['stappen'].items(): d['stappen'][int(_n) - 1] = _s
    assert len(d['stappen']) == 4, _i + ': vier stappen nodig'
    for _n, _q in _c.get('p', {}).items():
        _oud = next((r for r in d['p'] if r[0] == _n), None)
        if _q is None:
            d['p'] = [r for r in d['p'] if r[0] != _n]
            continue
        if isinstance(_q, list): _q = {'pos': _q}
        if _oud is None and _q.get('naam'):  # s-oefening die al eerder is hernoemd
            _oud = next((r for r in d['p'] if r[0] == _q['naam']), None)
        if _oud is None:
            _oud = [_n, _KL[_q.get('kl', 'Y')], _pos(_q['pos'])]
            d['p'].append(_oud)
        if 'pos' in _q: _oud[2] = _pos(_q['pos'])
        if 'kl' in _q: _oud[1] = _KL[_q['kl']]
        if 'naam' in _q: _oud[0] = _q['naam']
        assert len(_oud[2]) in (4, 7), '%s %s: 4 of 7 plekken' % (_i, _n)
    assert len({r[0] for r in d['p']}) == len(d['p']), _i + ': dubbele naam'
    if 'bal' in _c: d['bal'] = [list(b) for b in _c['bal']]
    assert len(d['bal']) in (5, 6), _i + ': bal heeft 5 of 6 punten'
    if 'eb' in _c:
        if _c['eb']: d['eb'] = _worp(d, _c['eb'])
        else: d.pop('eb', None)
    if 'need' in _c: d['needx'] = _c['need']
    d.pop('zb', None)
    if len(set(map(tuple, d['bal']))) == 1: d['zb'] = True

def correcties_vlaggen():
    """vast, allen, vs, door en baan gaan boven de vaste lijsten in senioren-bron.py; null haalt de vlag weg."""
    for i, c in _CORR.items():
        d = _byid(i)
        for k in _VLAG:
            if k not in c: continue
            if c[k] in (None, False): d.pop(k, None)
            else: d[k] = c[k]
        namen = {r[0] for r in d['p']}
        assert all(n in namen for n in d.get('door') or []), i + ': door noemt een onbekende speler'
