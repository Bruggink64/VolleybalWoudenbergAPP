# Wekker voor de meldingen (Cloudflare)

`worker.js` start elk kwartier (7:00-23:00) de meldingen-taken op GitHub. Zonder deze wekker werken ze ook, maar dan soms uren later.

1. GitHub-sleutel: github.com/settings/personal-access-tokens/new. Alleen deze repository, bij Repository permissions alleen **Actions: Read and write**. Zet de vervaldatum in je agenda.
2. Cloudflare (gratis account): maak een Worker, vervang de voorbeeldcode door `worker.js` en publiceer.
3. Bij de instellingen van de Worker: geheim `GH_TOKEN` met de sleutel, en een cron trigger `*/15 * * * *`.

Controleren: na een kwartier staan bij Actions runs met `workflow_dispatch`. Sleutel verlopen: de Worker geeft "GitHub antwoordt 401".
Zet de sleutel nooit in de code of in een bericht.
