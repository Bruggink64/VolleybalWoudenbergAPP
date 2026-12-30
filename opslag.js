// Lokale gegevens op dit apparaat (localStorage) veilig houden bij een nieuwe versie (v2.0, fase 1). Laadt vóór alles wat gegevens leest.
// - vvw.schema: het nummer van de indeling. Verandert een versie de indeling, zet dan een omzetting onderaan OMZET: {naar, sleutels, doe(L)}.
//   Volgorde: eerst een kopie van de sleutels (vvw.kopie.<nummer>), dan omzetten. Lukt één van beide niet, dan blijft alles zoals het was
//   en probeert de app het de volgende keer opnieuw. Een nieuwere indeling (na terugdraaien van een versie) blijft staan.
// - Omzettingen vullen alleen aan: een oudere versie moet de gegevens kunnen blijven lezen.
// - Onleesbare gegevens gaan opzij naar vvw.kapot.<sleutel> in plaats van dat de app er met een lege lijst overheen schrijft.
(function(){
'use strict';
const SCHEMA='vvw.schema',KAPOT='vvw.kapot.',KOPIE='vvw.kopie.',BASIS='vvw.account.basis';
// eigen lijsten die ook in het account staan (account.js): moeten een lijst zijn
const LIJSTEN=['vvw.trainingen','vvw.senioren.bewaard','vvw.favteams','vvw.eigen','vvw.senioren.opbouw','vvw.mijnteam'];
const OMZET=[
 {naar:1,sleutels:[],doe(){}} // beginstand: de indeling van versie 1.109
];
const sleutels=L=>{const r=[];for(let i=0;i<L.length;i++){const k=L.key(i);if(k)r.push(k);}return r;};

function kapotOpzij(L){
 const weg=[];
 for(const k of sleutels(L)){
  if(!/^vvw[._]/.test(k)||k.startsWith(KAPOT)||k.startsWith(KOPIE))continue;
  const v=L.getItem(k),lijst=LIJSTEN.includes(k);if(!v||(!lijst&&!/^[[{]/.test(v)))continue;
  let goed=true;try{const j=JSON.parse(v);if(lijst&&j!==null&&!Array.isArray(j))goed=false;}catch(e){goed=false;}
  if(goed)continue;
  // eerst opzij, dan pas weg; is de opslag vol, dan blijft het staan. Staat er al iets opzij, dan dat niet overschrijven.
  try{let n=KAPOT+k,i=2;while(L.getItem(n)!==null&&L.getItem(n)!==v)n=KAPOT+k+'.'+i++;
   L.setItem(n,v);if(L.getItem(n)!==v)continue;L.removeItem(k);weg.push(k);}catch(e){}
 }
 // zonder de basis voegt account.js samen: anders lijkt de lijst hier weggegooid en verdwijnt hij ook online
 if(weg.some(k=>LIJSTEN.includes(k)))try{L.removeItem(BASIS);}catch(e){}
 return weg;
}
function zetOm(L,lijst){
 const ruw=L.getItem(SCHEMA);let nu=/^\d+$/.test(ruw||'')?+ruw:0;
 for(const m of lijst.slice().sort((a,b)=>a.naar-b.naar)){
  if(m.naar<=nu)continue;
  const oud={};m.sleutels.forEach(k=>{oud[k]=L.getItem(k);});
  if(m.sleutels.length)try{const s=JSON.stringify(oud);L.setItem(KOPIE+m.naar,s);if(L.getItem(KOPIE+m.naar)!==s)return nu;}catch(e){try{L.removeItem(KOPIE+m.naar);}catch(x){}return nu;}
  try{m.doe(L);L.setItem(SCHEMA,String(m.naar));nu=m.naar;}
  catch(e){for(const k in oud)try{if(oud[k]===null)L.removeItem(k);else L.setItem(k,oud[k]);}catch(x){}
   if(window.vvwFout)vvwFout(e);return nu;}
 }
 return nu;
}
window.VVW=window.VVW||{};
VVW.opslag={kapotOpzij,zetOm};
try{const L=window.localStorage;kapotOpzij(L);zetOm(L,OMZET);}catch(e){} // geen opslag (privévenster): de app werkt gewoon verder
})();
