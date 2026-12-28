# Automatische back-up naar Google Drive

Elke nacht tussen 4 en 5 uur maakt een Google Apps Script een kopie van de database van Woudenberg en van Keistad, in de map
**VolleybalApp back-ups** in de Google Drive van de beheerder. Gratis, en er is geen pc, sleutel of GitHub bij nodig.

- Eén bestand per club per dag, bijvoorbeeld `woudenberg-2026-12-31.json`. Na 30 dagen gaat het vanzelf weg.
- Er staan namen van kinderen en e-mailadressen in. Deel de map met niemand en zet nooit een kopie in deze (openbare) repo.
- Niet in de kopie: trainingen en spelervolgkaarten die een trainer alleen voor zichzelf bewaarde, en wachtwoorden.
- Gaat het mis, dan stuurt Google een mail over een mislukte uitvoering. Zijn er opeens veel minder gegevens, dan komt die mail ook
  en wordt er niets opgeruimd.

## Instellen (eenmalig)
1. Nieuw project op script.google.com, met het account dat eigenaar is van beide Firebase-projecten.
2. `Code.gs` en `appsscript.json` uit deze map erin zetten (het manifest zichtbaar maken bij Projectinstellingen).
3. Functie `instellen` uitvoeren en toestemming geven. Dat maakt de nachtelijke taak en meteen de eerste kopie.

## Terugzetten
Vul in `Code.gs` bij `TERUG` het bestand in en eventueel welke verzamelingen. Voer `terugzetten` uit. Met `PROEF: true` telt hij alleen
wat er mist. Met `PROEF: false` zet hij dat terug. Wat er nog is, wordt nooit overschreven of gewist.

Verandert `LIJST` in `kopie.js`, pas dan ook `Code.gs` aan (de test bewaakt dat) en zet de nieuwe code in het script bij Google.

Uitzetten: verwijder in het script bij Activeringen (de wekker) de taak `backup`.
