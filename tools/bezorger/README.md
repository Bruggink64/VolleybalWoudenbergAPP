# Verzender van de meldingen (Cloudflare)

Verstuurt alle pushmeldingen, zonder GitHub ertussen. Gratis pakket: een Worker met één Durable Object (een klein geheugen met een wekker).

- `worker.mjs`: het adres waar de app mee praat. Controleert het inlogbewijs bij Google en geeft de vraag door.
- `bezorger.mjs`: wachtrij, opnieuw proberen, nooit dubbel, toestellen bijhouden.
- `bronnen.mjs`: alle soorten meldingen. Nieuwe soort? Voeg hem hier toe, met een eigen `tag` en in `BRONNEN` wanneer hij kijkt.
- `toestel.mjs`: één model per toestel (`pushtoestel`), en het omzetten van de vijf oude verzamelingen.
- `webpush.mjs`: versleutelen en ondertekenen.

Uitrollen gaat vanzelf bij een wijziging op main (`.github/workflows/bezorger.yml`). Het logboek laat aan het eind aantallen zien.
Testen: `node tools/test-bezorger.mjs` (versleutelen) en `tools/regels/bezorger.mjs` (alles, met de echte regels in de emulator).

**Terug naar GitHub:** zet in `tools/verzender.json` `"via": "github"`. De Worker kijkt dan alleen nog, de oude taken (`tools/push-*.mjs`) gaan verder waar hij was.
**Nooit** de sleutel `PUSH_VAPID_*` vervangen: dan is elk abonnement in één keer weg.
