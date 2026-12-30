# Nieuwtjes voor "Wat is nieuw"

Verander je iets aan de app, zet dan één bestand in deze map: `nieuw/<onderwerp>.txt`, bijvoorbeeld `nieuw/clubscherm-tv.txt`.
**Kom niet aan `versie.json`** en zet geen versienummer in de titel van de pull request.

```
groot
Clubscherm voor de tv in de kantine: Meer > Clubscherm voor de tv.
```

- Eerste regel: `groot` (iets nieuws, 1.86.0 wordt 1.87.0) of `klein` (reparatie, 1.86.0 wordt 1.86.1).
- Daarna: elke regel is één punt in "Wat is nieuw", in gewone taal voor trainers, spelers en ouders. Bij `klein` mag dit leeg blijven.
- Alleen iets in `tools/` of `.github/` veranderd? Dan is geen bestand nodig.

Na het samenvoegen controleert `.github/workflows/publiceren.yml` alles nog eens, zet het nieuwtje in `versie.json`, telt het nummer op, haalt het
bestand hier weg en zet code en nummer samen online. Dat duurt een paar minuten; zijn de controles rood, dan gaat er niets online. Zo kunnen meerdere pull requests tegelijk klaar zijn zonder te botsen op het nummer.
