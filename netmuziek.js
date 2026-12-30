// netmuziek.js – avontuurlijke muziek onder Net-duik (december 2026, alleen Woudenberg).
// Eigen compositie voor deze app (noten en instrumenten: tools/netmuziek-maken.js), dus geen rechten of kosten.
// netduik.mp3 (ruim 400 kB) wordt pas opgehaald als iemand het spel opent met de muziek aan; daarna bewaart sw.js hem voor zonder internet.
// spel.js bepaalt wanneer: aan zolang je vliegt, uit bij pauze, netfout of sluiten. Elk potje begint bij het volgende stuk van acht maten.
(function(){
'use strict';
const OPSLAG='vvw.spelmuziek',DUUR=24*4*60/112,STUK=DUUR/3,RAND=.25,HARD=.3; // DUUR en RAND horen bij tools/netmuziek-maken.js
let uit=false;try{uit=localStorage.getItem(OPSLAG)==='uit';}catch(e){}
let klaar=null,laden=false,bron=null,ver=null,wil=null,deel=0;
async function maak(ac){
 if(klaar||laden||uit||!ac)return;laden=true;
 try{const r=await fetch('netduik.mp3');if(!r.ok)throw new Error(r.status);const a=await r.arrayBuffer();
  klaar=await new Promise((ja,nee)=>{const p=ac.decodeAudioData(a,ja,nee);if(p&&p.catch)p.catch(nee);});}
 catch(e){} // geen internet: dan zonder muziek, bij het volgende potje opnieuw proberen
 laden=false;if(klaar&&wil)speel(wil);
}
function speel(ac){
 if(uit||bron||!ac)return;wil=ac;if(!klaar){maak(ac);return;}
 const t=ac.currentTime;ver=ac.createGain();ver.gain.setValueAtTime(0,t);ver.gain.linearRampToValueAtTime(HARD,t+.12);ver.connect(ac.destination);
 bron=ac.createBufferSource();bron.buffer=klaar;bron.loop=true;bron.loopStart=RAND;bron.loopEnd=RAND+DUUR;bron.connect(ver);bron.start(t,RAND+deel*STUK);deel=(deel+1)%3;
}
function stil(){
 const b=bron,g=ver,ac=wil;wil=bron=ver=null;if(!b)return;const t=ac.currentTime;
 g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.3);b.onended=()=>g.disconnect();b.stop(t+.35);
}
window.vvwNetmuziek={maak,speel,stil,uit:()=>uit,zet(v){uit=!!v;try{localStorage.setItem(OPSLAG,uit?'uit':'aan');}catch(e){}if(uit)stil();},staat:()=>({klaar:!!klaar,speelt:!!bron})};
})();
