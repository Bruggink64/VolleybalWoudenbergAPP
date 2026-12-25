// rondleiding.js – rondleiding door de hele app, per soort bezoeker (gast, speler/ouder, trainer, beheerder) (december 2026), met driver.js (open source, MIT, jsDelivr).
// - Start één keer per rol vanzelf op Home na het aanmelden (zie kijkEens); iedereen kan hem starten via Meer > Rondleiding.
// - driver.js laadt pas als de rondleiding start (ongeveer 30 kB), dus de app wordt er niet trager van.
// - Wijst alleen knoppen aan die op dit scherm te zien zijn (telefoon: onderbalk, computer: zijbalk).
(function(){
'use strict';
const VER='1.10.2';
const JS='https://cdn.jsdelivr.net/npm/driver.js@'+VER+'/dist/driver.js.iife.js';
const CSS='https://cdn.jsdelivr.net/npm/driver.js@'+VER+'/dist/driver.css';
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
const STIJL='svg.driver-overlay{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;background:none!important;margin:0!important}'
 +'svg.driver-overlay path{fill:#000!important;stroke:none!important}'
 +'.driver-popover.vvw-tour{background:var(--card,#16181d);color:var(--ink,#f3f3ef);border-radius:16px;padding:18px 18px 14px;max-width:320px;box-shadow:0 18px 50px #0008;font-family:inherit}'
 +'.vvw-tour .driver-popover-title{font:800 20px/1.15 "Barlow Condensed",Inter,sans-serif;text-transform:uppercase;letter-spacing:.01em}'
 +'.vvw-tour .driver-popover-description{font-size:15px;line-height:1.5;color:inherit;opacity:.9;margin-top:6px}'
 +'.vvw-tour .driver-popover-progress-text{font-size:14px;color:inherit;opacity:.7}'
 +'.vvw-tour .driver-popover-footer button{min-height:40px;padding:0 14px;border-radius:10px;font:600 14px Inter,sans-serif;text-shadow:none;border:1px solid #8886;background:transparent;color:inherit}'
 +'.vvw-tour .driver-popover-footer .driver-popover-next-btn{background:#ffd100;border-color:#ffd100;color:#111}'
 +'.vvw-tour .driver-popover-close-btn{color:inherit;width:36px;height:36px;font-size:22px}'
 +'.vvw-tour .driver-popover-arrow{border-color:var(--card,#16181d)}'
 +'.vvw-tour .driver-popover-arrow-none{display:none}';
function stijl(){if(document.getElementById('vvwTourCss'))return;const s=document.createElement('style');s.id='vvwTourCss';s.textContent=STIJL;document.head.appendChild(s);}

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
  {v:'home',t:'Welkom bij VV Woudenberg',x:'Even laten zien wat deze app allemaal kan. Duurt een paar minuten en je kunt altijd stoppen met het kruisje.'},
  {v:'home',el:'#t_home',t:'Home',x:'Het programma en de uitslagen van jouw team (Nevobo), de stand, wie er vandaag in De Camp speelt en Club-Toto. Tik op een wedstrijd voor de route, een prognose en de live stand. Met de knop Indelen zet je blokken aan of uit.'}];
 if(tr){S.push(
  {v:'gen',el:'#nlTrn',t:'Trainen: Mini’s',x:'Trainingen voor de mini’s, level 1 tot en met 5, met animaties van elke oefening. Kies een level en je krijgt een training van een uur; wissel oefeningen of kies ze zelf.'},
  {v:'sen',el:'#nlTrn',t:'Trainen: Jeugd & Senioren',x:'Een training van 90 minuten op één veld, van 2e klasse tot en met 2e divisie. Je ziet elke oefening animatie voor animatie in 2D of 3D. Zelf een oefening tekenen en delen kan ook.'},
  {v:'rot',el:'#nlTrn',t:'Trainen: Tactiek',x:'De 5-1 rotaties, verdediging en aanval van de club in 3D. Draai het veld met je vinger en kies het standpunt dat jij wilt. Tik op een speler en je kijkt door zijn of haar ogen mee.'},
  {v:'mijn',el:'#t_mijn',t:'Mijn team',x:'Jouw team, in vier groepen: Overzicht (eerstvolgende training, aanwezigheid, prikbord), Spelers (ook kaarten en leerdoelen), Wedstrijd (opstelling, tegenstander) en Trainingen. Spelers en ouders melden zich aan en jij geeft akkoord, of je deelt een uitnodigingslink: dan horen ze er meteen bij.'},
  {v:'mijntr',el:'#nlMijn,#nlMijnSub',t:'Mijn trainingen',x:'Hier staan je bewaarde trainingen. Online bewaren kan met je account, dan heb je ze op elk apparaat.'},
  {v:'mijnoef',el:'#nlMijn,#nlMijnSub',t:'Mijn oefeningen',x:'Je eigen oefeningen. Maak er een met het tekenbord en deel hem met een link of met de club.'});}
 else S.push(
  {v:'rot',el:'#t_trainen',t:'Tactiek',x:'De 5-1 rotaties, verdediging en aanval van de club in 3D. Draai het veld met je vinger, of tik op een speler en kijk door zijn of haar ogen mee.'},
  {v:'mijn',el:'#t_mijn',t:'Mijn team',x:'Bovenaan staat je eerstvolgende training of wedstrijd: geef meteen aan of je er bent. Ouders zien daar de wedstrijdpas. Programma, stand en tegenstander staan bij Wedstrijden, en Rijden & wassen bij Team.'});
 S.push({v:'meer',el:'#t_meer',t:'Meer',x:'Alles wat de app kan op een rij. Verder licht of donker, meldingen aan (bijvoorbeeld om je opkomst in te vullen), een idee insturen, de privacyverklaring en wat er nieuw is.'});
 if(n==='beheerder')S.push({v:'meer',el:'#v_meer',t:'Clubbeheer',x:'Als beheerder zie je hier Clubbeheer: suggesties goedkeuren, mensen en teams beheren en oefeningen van de club goedkeuren.'});
 else if(n==='trainer')S.push({v:'meer',el:'#v_meer',t:'Teambeheer',x:'Bij Teambeheer geef je spelers en ouders akkoord en nodig je andere trainers van je team uit.'});
 if(n==='gast')S.push({v:'meer',el:'.acc-kop',t:'Inloggen',x:'Log in met Google of e-mail om je bewaarde trainingen en favoriete teams op al je apparaten te hebben, of om je aan te melden bij je team.'});
 S.push({v:'home',t:'Klaar',x:'Veel plezier! Wil je dit nog eens zien? Dat kan altijd bij Meer > Rondleiding. Een idee of iets dat niet goed werkt? Laat het weten via Meer > Suggestie insturen.'});
 return S;
}

const wacht=ms=>new Promise(r=>setTimeout(r,ms));
async function naar(v){if(typeof window.setView==='function'){window.setView(v);await wacht(350);if(window.scrollTo)window.scrollTo(0,0);}}

function start(n){
 n=typeof n==='string'?n:niveau();
 if(window.vvwRondleidingBezig)return Promise.resolve();
 window.vvwRondleidingBezig=true; // stappen.js opent 'Training maken' dan niet vanzelf over de rondleiding heen
 return laad().then(()=>{
  stijl();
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
