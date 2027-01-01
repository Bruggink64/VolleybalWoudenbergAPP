# De nieuwe 3D-stijl

Zaal, spelers en bewegingen van de 3D-animaties. `node 3d/bouw.mjs` maakt hier één bestand van, `bieb/zaal3d-<code>.js`, en zet die naam in `3d.js`.
Na elke wijziging in deze map dus opnieuw draaien en het nieuwe bestand mee opslaan. De code in de naam verandert mee, want de app bewaart `bieb/` voor altijd.

- `nieuw.js`: bouwt een animatie op (spelers, ballen, materiaal, hulplijnen) en werkt elk beeld bij. Ingang: `build(model, renderer, {mooi})`.
- `beweging.js`: `plan(model)` rekent vooraf uit wie wat wanneer doet; `houding()` geeft de stand van één speler op een tijdstip.
- `regie.js`: maakt van de balpunten en de stappentekst van een oefening een kloppende balbaan met contacten: vangen, gooien, passen, bovenhands, serveren, slaan, blokken.
- `mini.js`: leest de animatie van een mini-oefening in één keer uit de tekening.
- `speler.js`, `figuur.json`: het figuur met 29 botten. `figuur.mjs` maakt dat uit de vrije MakeHuman-basis (CC0, zie `licenties/`).
- `zaal.js`, `spullen.js`: zaal, velden, netten, publiek en materiaal.

Klopt een contact niet (gooien waar geserveerd wordt)? Kijk eerst of de stappentekst het woord noemt; de woorden staan bovenin `regie.js` bij `R`.

## Aan, uit en terugval
- `STANDAARD` in `3d.js`: staat de nieuwe stijl voor iedereen aan?
- Per toestel: Meer > Nieuwe 3D-animaties (alleen voor beheerders), of open de app met `#3d=nieuw` of `#3d=oud` achter het adres (bewaard in `vw3dstijl`, gelezen door `util.js`).
- Zonder videokaart (`zonderKaart()`, zoals de controles op GitHub) begint de app meteen met de oude 3D, tenzij iemand de nieuwe zelf kiest.
- Te traag is: 2,5 seconde lang meer dan 60% van de beelden later dan 70 ms (`teTraag()` in `3d.js`). In het grote venster gaat eerst de spiegelvloer uit (`vw3dspiegel`).
- Lukt het laden niet, is het toestel te traag of raakt WebGL steeds kwijt, dan komt de oude 3D-tekening terug (twee weken, `vw3dtraag`) en daarna pas 2D.

De split step doet alleen wie gaat verdedigen, vlak voordat de tegenstander slaat (wens van Yannick): niet bij de service, de set of het blok.

## Kijken en doen wat er staat
- Kijken (`beweging.js`, "waar kijkt deze speler naar"): de eigen bal vanaf het moment dat een ander hem gaat spelen, anders vooruit bij het lopen of de bal van het eigen groepje. Nooit de bal van een ander. Blok en verdediging kijken vlak voor de slag naar de aanvaller.
- Doen (`regie.js`, `doet()`): is een speler onderwerp van de zin ("A passt", "B, die vangt"), dan gaat die zin voor op wat uit de tekening volgt.
- Houdingen (`stand.js`): knielen, zitten, liggen, opdrukhouding, diep zakken, duiken en springen komen uit de tekst van de stap. Alleen wie onderwerp van de zin is krijgt de houding, en lopen of springen heft hem op. Bij twijfel gebeurt er niets. `RAAK` zegt op welke hoogte de bal dan geraakt wordt, `POSE` hoe het lichaam ligt of zit.
- Niet gemaakt: radslag, handstand, koprol, tikspelletjes en looproutes die de tekening zelf niet laat zien.
