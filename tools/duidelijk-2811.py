# 28-11-2026: animaties duidelijker gemaakt (thread "Maak animaties duidelijker bij oefeningen").
# Wordt door senioren-bron.py uitgevoerd na fix-animaties.py (exec), dus _byid, OPP enz. zijn beschikbaar.

# Spelers aan de overkant (tegenstander) in de kleur van de overkant, niet in de eigen teamkleur.
for _i in ('s5', 's6', 's17', 's19'):
    for _p in _byid(_i)['p']:
        if re.match(r'^O\d$', _p[0]):
            _p[1] = OPP

# n200: de bal gaat in stap 1 over het net naar een speler aan de overkant (bleef eerst op het net hangen).
_byid('n200')['bal'][1] = [330, 170]
