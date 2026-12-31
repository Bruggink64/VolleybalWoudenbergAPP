// rondleiding.js – rondleiding door de hele app, per soort bezoeker (gast, speler/ouder, trainer, beheerder) (december 2026), met driver.js (open source, MIT, bieb/).
// - Start één keer per rol vanzelf op Home na het aanmelden (zie kijkEens); iedereen kan hem starten via Meer > Rondleiding.
// - driver.js laadt pas als de rondleiding start (ongeveer 30 kB), dus de app wordt er niet trager van.
// - Wijst alleen knoppen aan die op dit scherm te zien zijn (telefoon: onderbalk, computer: zijbalk).
(function(){
'use strict';
const VER='1.10.2';
const JS='bieb/driver-'+VER+'.js';
const CSS='bieb/driver-'+VER+'.css';
const KEY2='vvw.rondleiding2'; // {speler:1,trainer:1,...}: al gezien op dit apparaat
const LS={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};

let laden=null;
function laad(){
 if(window.driver&&window.driver.js)return Promise.resolve();
 if(laden)return laden;
 laden=new Promise((res,rej)=>{
  const l=document.createElement('link');l.rel='stylesheet';l.href=CSS;document.head.appendChild(l);
  const s=document.createElement('script');s.src=JS;s.async=true;s.onload=res;s.onerror=()=>{laden=null;s.remove();rej(new Error('driver.js'));};document.head.appendChild(s);
 });
 return laden;
}

// eigen uiterlijk in de stijl van de app (donker of licht volgt het thema)
// de app geeft svg's elders een eigen maat en kleur; het donkere vlak van driver.js moet het hele scherm bedekken

// eerste zichtbare: telefoon en computer hebben soms elk een eigen balk (#nlMijn en #nlMijnSub)
const zichtbaar=sel=>[...document.querySelectorAll(sel)].find(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';})||null;

const kijk=sel=>()=>zichtbaar(sel)||undefined;
const isSp=()=>!!(window.VVW&&VVW.speler&&VVW.speler());
const LSJ={get(){try{return JSON.parse(localStorage.getItem(KEY2)||'{}')||{};}catch(e){return {};}},zet(o){LS.set(KEY2,JSON.stringify(o));}};
const ingelogd=()=>!!(window.vvwAcc&&vvwAcc.aan&&vvwAcc.aan());
// wie kijkt er: beheerder, trainer (ziet trainingen), speler of ouder, of gast (niet ingelogd)
function niveau(){
 if(LS.get('vvw.rol')==='beheerder'||LS.get('sgAdmin')==='1')return 'beheerder';
 if(!ingelogd())return 'gast';
 return LS.get('vvw.rol')||!isSp()?'trainer':'speler';
}

// stap: v=scherm om eerst naar toe te gaan, el=wat aangewezen wordt, n=voor wie (leeg = iedereen)
function lijst(n){
 const tr=n==='trainer'||n==='beheerder'||(n==='gast'&&!isSp());
 const S=[
  {v:'home',t:'Welkom bij VV Woudenberg',x:'We laten kort zien waar alles staat. Stoppen kan altijd met het kruisje.'},
  {v:'home',el:'#t_home',t:'Home',x:'Bovenaan staat je volgende wedstrijd. Daaronder het programma, de uitslagen en de stand. Tik op een wedstrijd voor de route en de live stand.'}];
 if(tr){S.push(
  {v:'gen',el:'#nlTrn',t:'Trainen: Mini’s',x:'Kies een level van 1 tot en met 5 en je hebt een training van een uur, met animaties.'},
  {v:'sen',el:'#nlTrn',t:'Trainen: Jeugd & Senioren',x:'Een training van 90 minuten op één veld. Je ziet elke oefening in 2D of 3D.'},
  {v:'rot',el:'#nlTrn',t:'Trainen: Tactiek',x:'De 5-1 rotaties, verdediging en aanval in 3D. Draai het veld met je vinger, of tik op een speler.'},
  {v:'mijn',el:'#t_mijn',t:'Mijn',x:'Je team: wie er komt, een bericht aan het team, spelers, opstelling en je bewaarde trainingen en oefeningen.'});}
 else S.push(
  {v:'rot',el:'#t_trainen',t:'Tactiek',x:'De 5-1 rotaties, verdediging en aanval in 3D. Draai het veld met je vinger, of tik op een speler.'},
  {v:'mijn',el:'#t_mijn',t:'Mijn',x:'Je team: geef aan of je op de training komt. Ouders zien hier de vertrektijd, rijden en wassen.'});
 S.push({v:'meer',el:'#t_meer',t:'Meer',x:'Zet meldingen aan, kies licht of donker en zoek op wat de app nog meer kan.'});
 if(n==='beheerder')S.push({v:'meer',el:'#v_meer',t:'Clubbeheer',x:'Hier keur je suggesties en oefeningen goed en beheer je mensen en teams.'});
 else if(n==='trainer')S.push({v:'meer',el:'#v_meer',t:'Teambeheer',x:'Hier geef je spelers en ouders akkoord en nodig je andere trainers uit.'});
 if(n==='gast')S.push({v:'meer',el:'.acc-kop',t:'Inloggen',x:'Log in om je aan te melden bij je team en alles op al je apparaten te hebben.'});
 S.push({v:'home',t:'Klaar',x:'Veel plezier! Nog eens zien kan bij Meer, Rondleiding. Een idee? Tik op het lampje bovenaan.'});
 return S;
}

const wacht=ms=>new Promise(r=>setTimeout(r,ms));
async function naar(v){if(typeof window.setView==='function'){window.setView(v);await wacht(350);if(window.scrollTo)window.scrollTo(0,0);}}

function start(n){
 n=typeof n==='string'?n:niveau();
 if(window.vvwRondleidingBezig)return Promise.resolve();
 window.vvwRondleidingBezig=true; // stappen.js opent 'Training maken' dan niet vanzelf over de rondleiding heen
 return laad().then(()=>{
  const done=LSJ.get();done[n]=1;LSJ.zet(done);
  const L=lijst(n);
  const steps=L.map((s,i)=>({element:s.el?kijk(s.el):undefined,popover:{title:s.t,description:s.x,
   onNextClick:async()=>{const nx=L[i+1];if(nx&&nx.v!==s.v)await naar(nx.v);if(d.isActive())d.moveNext();},
   onPrevClick:async()=>{const pv=L[i-1];if(pv&&pv.v!==s.v)await naar(pv.v);if(d.isActive())d.movePrevious();}}}));
  const d=window.driver.js.driver({
   steps,showProgress:true,allowClose:true,smoothScroll:true,popoverClass:'vvw-tour',
   onDestroyed:()=>{window.vvwRondleidingBezig=false;},
   overlayOpacity:.6,stagePadding:6,stageRadius:12,
   nextBtnText:'Volgende',prevBtnText:'Vorige',doneBtnText:'Klaar',progressText:'{{current}} van {{total}}'
  });
  return naar(L[0].v).then(()=>d.drive());
 }).catch(()=>{window.vvwRondleidingBezig=false;/* geen internet: dan geen rondleiding */});
}
window.vvwRondleiding=start;
start.isGezien=()=>!!LSJ.get()[niveau()];
start.gezien=()=>{const d=LSJ.get();d[niveau()]=1;LSJ.zet(d);}; // overgeslagen in de onboarding (onboard.js): niet alsnog vanzelf starten

// vanzelf: één keer per rol op dit apparaat (speler/ouder, trainer, beheerder), op Home nadat iemand een account heeft.
// Een gast krijgt hem niet vanzelf: die ziet eerst de kaart 'Maak een gratis account' (account.js) en kan hem starten via
// Meer > Rondleiding. Wie vóór deze versie al was ingelogd, krijgt hem ook niet vanzelf.
function beginstand(){
 if(LS.get(KEY2)!==null)return;
 const oud=LS.get('vvw.rol')||LS.get('vvw.account')||LS.get('vvw.account.naam')||LS.get('vvw.spelerteam')||LS.get('sgAdmin')==='1';
 LSJ.zet(oud?{speler:1,trainer:1,beheerder:1}:{});
}
// na het inloggen eerst de rol afwachten en 'Wie ben je?' (wieben.js) laten invullen: vvw.wieben[uid] staat er zodra dat is getoond
function klaarMetAanmelden(){
 if(LS.get('vvw.rol')||LS.get('sgAdmin')==='1')return true;
 const u=window.vvwAcc&&vvwAcc.gebruiker&&vvwAcc.gebruiker();if(!u)return false;
 try{return !!(JSON.parse(LS.get('vvw.wieben')||'{}')||{})[u.uid];}catch(e){return false;}
}
let klok=0;
function kijkEens(){
 if(!ingelogd()||!klaarMetAanmelden()||window.vvwRondleidingBezig)return;
 const n=niveau();if(LSJ.get()[n])return;
 const home=document.getElementById('v_home');
 if(document.hidden||!home||home.offsetParent===null||document.querySelector('dialog[open],.acc-dlg,.driver-popover'))return;
 if(++pogingen>3){clearInterval(klok);return;} // geen internet: niet blijven proberen
 start(n);
}
let pogingen=0;
function vanzelf(){
 if(navigator.webdriver)return;
 beginstand();klok=setInterval(kijkEens,3000);
}
if(document.readyState==='complete')vanzelf();else window.addEventListener('load',vanzelf);
})();
