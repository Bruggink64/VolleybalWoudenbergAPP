# Correcties op Jeugd & Senioren-oefeningen

Eén JSON-bestand per groep, sleutel = id van de oefening. `python3 tools/senioren-bron.py` past ze toe na de bronteksten, `fix-animaties.py` en `duidelijk-2811.py`. **Een correctie hier gaat dus boven de brontekst**: pas je later zo'n oefening aan, doe dat dan hier.

```json
{"n20": {
  "waarom": "korte reden",
  "stappen": {"2": "Nieuwe tekst van stap 2."},
  "p": {"SV": [[335,375]], "A": [[165,580],[165,560],[165,560],[165,580]],
        "PN1": {"kl":"W","pos":[200,400]}, "X": {"naam":"B2"}, "Y": null},
  "bal": [[1,2],[1,2],[1,2],[1,2],[1,2]],
  "vast": true
}}
```

- Tekst: `t`, `opzet`, `doel`, `variatie`, `aandacht` (hele lijst), `stappen` (per nummer, of de hele lijst van 4).
- `p`: alleen de spelers die veranderen. Lijst = nieuwe plekken (1, 4 of 7), object = `pos`/`kl`/`naam`, `null` = weghalen. Kleuren `kl`: Y eigen team, SV, LIB, OPP overkant, TR trainer, BL blok, W materiaal.
- `bal`: 5 of 6 punten, altijd de hele lijst. `eb`: extra ballen (7 plekken per bal).
- `vast`, `allen`, `vs`, `door`, `baan`, `need`: gaan boven de vaste lijsten; `null` haalt een vlag weg.
