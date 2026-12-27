# Meedenker (Cloudflare Workers AI)

`worker.js` helpt leden om van een idee een duidelijke suggestie te maken (`meedenk.js` in de app). Keuze Yannick 27-12-2026: gratis AI van Cloudflare.
Dezelfde Worker maakt ook het AI-voorstel bij Eigen oefening maken (`hulp.js`, alleen voor trainers; veld `oefening`).
Gemini mag niet: Google verbiedt de Gemini API in apps die ook jongeren onder de 18 gebruiken, ook met een betaald abonnement.

1. Cloudflare (gratis pakket, account met ook `volleybalapp-mail`): maak een Worker `volleybalapp-meedenker`, vervang de voorbeeldcode door `worker.js`.
2. Koppel bij Bindings **Workers AI** met de naam `AI`. Er zijn geen sleutels of geheimen nodig. Daarna Deploy.
3. Test: `node tools/test-meedenker.mjs`. Wijzig je `worker.js`, plak hem dan ook in Cloudflare en kies Deploy.

- Kosten: gratis tot 10.000 neurons per dag (elke nacht om 0:00 UTC opnieuw), gedeeld met andere Workers in dit account. Op het gratis pakket geeft
  Cloudflare daarna een fout en geen rekening; de app wijst dan naar het gewone formulier. Zet het account dus niet op Workers Paid zonder hier eerst naar te kijken.
- Privacy: er wordt niets opgeslagen of gelogd, en Cloudflare gebruikt de berichten niet voor training (developers.cloudflare.com/workers-ai/platform/data-usage). Zet geen AI Gateway met logboek aan.
- Nieuw onderdeel in de app? Werk `APPKENNIS` bij, anders zegt de meedenker niet dat het al bestaat.
