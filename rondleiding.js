// rondleiding.js – rondleiding door de hele app, per soort bezoeker (gast, speler/ouder, trainer, beheerder) (december 2026), met driver.js (open source, MIT, jsDelivr).
// - Start één keer vanzelf op Home bij iemand die de app voor het eerst opent (nog niets van de app in localStorage).
//   Wie de app al gebruikte krijgt hem niet vanzelf; iedereen kan hem starten via Menu > Rondleiding.
// - driver.js laadt pas als de rondleiding start (ongeveer 30 kB), dus de app wordt er niet trager van.
// - Wijst alleen knoppen aan die op dit scherm te zien zijn (telefoon: onderbalk, computer: zijbalk).
(function(){
'use strict';
const VER='1.10.2';
const JS='https://cdn.jsdelivr.net/npm/driver.js@'+VER+'/dist/driver.js.iife.js';
const CSS='https://cdn.jsdelivr.net/npm/driver.js@'+VER+'/dist/driver.css';
const KEY='vvw.rondleiding',KEY2='vvw.rondleiding2';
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
 +'.vvw-tour .driver-popover-progress-text{font-size:13px;color:inherit;opacity:.7}'
 +'.vvw-tour .driver-popover-footer button{min-height:40px;padding:0 14px;border-radius:10px;font:600 14px Inter,sans-serif;text-shadow:none;border:1px solid #8886;background:transparent;color:inherit}'
 +'.vvw-tour .driver-popover-footer .driver-popover-next-btn{background:#ffd100;border-color:#ffd100;color:#111}'
 +'.vvw-tour .driver-popover-close-btn{color:inherit;width:36px;height:36px;font-size:22px}'
 +'.vvw-tour .driver-popover-arrow{border-color:var(--card,#16181d)}'
 +'.vvw-tour .driver-popover-arrow-none{display:none}';
function stijl(){if(document.getElementById('vvwTourCss'))return;const s=document.createElement('style');s.id='vvwTourCss';s.textContent=STIJL;document.head.appendChild(s);}

const zichtbaar=sel=>{const el=document.querySelector(sel);if(!el)return null;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'?el:null;};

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
  {v:'rot',el:'#nlTrn',t:'Trainen: Tactiek',x:'De 5-1 rotaties, verdediging en aanval van de club in 3D. Draai het veld met je vinger en kies het standpunt dat jij wilt.'},
  {v:'mijn',el:'#t_mijn',t:'Mijn team',x:'Jouw team: tegenstander, leerdoelen, opstelling per set, kaarten, spelers, trainingstijden en de automatische opkomstmelding. Spelers en ouders melden zich aan bij jouw team, jij geeft ze akkoord.'},
  {v:'mijntr',el:'#nlMijn',t:'Mijn trainingen',x:'Hier staan je bewaarde trainingen. Online bewaren kan met je account, dan heb je ze op elk apparaat.'},
  {v:'mijnoef',el:'#nlMijn',t:'Mijn oefeningen',x:'Je eigen oefeningen. Maak er een met het tekenbord en deel hem met een link of met de club.'});}
 else S.push(
  {v:'rot',el:'#t_trainen',t:'Tactiek',x:'De 5-1 rotaties, verdediging en aanval van de club in 3D. Draai het veld met je vinger.'},
  {v:'mijn',el:'#t_mijn',t:'Mijn team',x:'Alles over jouw team: programma, stand, de tegenstander, en je geeft aan of je er bij een training bent. Ouders vinden hier ook Rijden & wassen.'});
 S.push({v:'meer',el:'#t_meer',t:'Meer',x:'Licht of donker, meldingen aan (bijvoorbeeld om je opkomst in te vullen), Club-Toto, een idee insturen, de privacyverklaring en wat er nieuw is.'});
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
 const done=LSJ.get();done[n]=1;LSJ.zet(done);LS.set(KEY,'1');
 return laad().then(()=>{
  stijl();
  const L=lijst(n);
  const steps=L.map((s,i)=>({element:s.el?kijk(s.el):undefined,popover:{title:s.t,description:s.x,
   onNextClick:async()=>{const nx=L[i+1];if(nx&&nx.v!==s.v)await naar(nx.v);d.moveNext();},
   onPrevClick:async()=>{const pv=L[i-1];if(pv&&pv.v!==s.v)await naar(pv.v);d.movePrevious();}}}));
  const d=window.driver.js.driver({
   steps,showProgress:true,allowClose:true,smoothScroll:true,popoverClass:'vvw-tour',
   overlayOpacity:.6,stagePadding:6,stageRadius:12,
   nextBtnText:'Volgende',prevBtnText:'Vorige',doneBtnText:'Klaar',progressText:'{{current}} van {{total}}'
  });
  return naar(L[0].v).then(()=>d.drive());
 }).catch(()=>{/* geen internet: dan geen rondleiding */});
}
window.vvwRondleiding=start;

// vanzelf: één keer per soort bezoeker op dit apparaat (gast, speler/ouder, trainer, beheerder), dus ook nadat iemand
// zich heeft aangemeld en akkoord is. Wie de app al gebruikte vóór deze versie krijgt hem niet vanzelf.
function nieuw(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k!==KEY&&k!==KEY2&&/^(vvw|sg)/.test(k)&&k!=='vvw.thema')return false;}return true;}catch(e){return false;}}
function beginstand(){
 if(LS.get(KEY2)!==null)return;
 const d={};
 if(LS.get(KEY))d.gast=1;
 if(LS.get('vvw.rol')||LS.get('vvw.account.naam')||LS.get('vvw.spelerteam')){d.gast=d.speler=d.trainer=d.beheerder=1;} // bestaande gebruiker: niet storen
 else if(!nieuw())d.gast=1;
 LSJ.zet(d);
}
function vanzelf(){
 if(navigator.webdriver)return;
 beginstand();
 const kijkEens=()=>{
  if(location.hash&&location.hash.length>1)return;
  const n=niveau(),done=LSJ.get();if(done[n])return;
  const home=document.getElementById('v_home');
  if(document.querySelector('dialog[open]')||(home&&home.offsetParent===null)||document.querySelector('.driver-popover'))return;
  start(n);
 };
 setTimeout(kijkEens,2500);
 setInterval(kijkEens,6000);
}
if(document.readyState==='complete')vanzelf();else window.addEventListener('load',vanzelf);
})();
