// tools/lighthouse-samenvatting.js – zet de Lighthouse-cijfers als tabel in de samenvatting van de GitHub-taak (snelheid.yml).
'use strict';
let m=[],l={};
try{m=JSON.parse(process.env.MANIFEST||'[]');}catch(e){}
try{l=JSON.parse(process.env.LINKS||'{}');}catch(e){}
const r=m.find(x=>x.isRepresentativeRun)||m[0];
if(!r||!r.summary){console.log('### Snelheid\nGeen meting gevonden (zie de log van de taak).');process.exit(0);}
const s=r.summary,c=v=>v==null?'-':Math.round(v*100);
const kl=v=>v==null?'':v>=.9?' 🟢':v>=.5?' 🟠':' 🔴';
console.log('### Snelheid (Lighthouse, nagebootste trage telefoon)\n');
console.log('| Onderdeel | Cijfer |\n|---|---|');
[['Snelheid','performance'],['Toegankelijkheid','accessibility'],['Goede gewoontes','best-practices'],['Vindbaarheid','seo']]
 .forEach(([n,k])=>console.log('| '+n+' | '+c(s[k])+kl(s[k])+' |'));
const link=Object.values(l)[0];
if(link)console.log('\n[Volledig rapport bekijken]('+link+') (7 dagen beschikbaar)');
console.log('\nToegankelijkheid onder 95 en goede gewoontes of vindbaarheid onder 90 houden de wijziging tegen. Snelheid is ter informatie: dat cijfer schommelt per meting; de grens daarvoor is het gewicht van de app (tools/test-bouw.mjs).');
