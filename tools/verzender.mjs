// Wie verstuurt de meldingen? tools/verzender.json: "cloudflare" (tools/bezorger/, sinds v2.0) of "github" (de oude taken tools/push-*.mjs).
// De oude taken stoppen meteen zolang Cloudflare het doet. Terug: zet "github" in het bestand; bezorger.yml zet de Worker dan op alleen kijken
// en de oude taken gaan verder waar hij was (pushstatus).
import { readFileSync } from 'node:fs';
export const GITHUB = JSON.parse(readFileSync(new URL('./verzender.json', import.meta.url), 'utf8')).via === 'github';
if (!GITHUB && !process.env.PROEF?.includes('1') && /push-\w+\.mjs$/.test(process.argv[1] || '')) { console.log('Cloudflare verstuurt de meldingen (tools/verzender.json): niets te doen.'); process.exit(0); }
