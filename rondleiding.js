// rondleiding.js – korte rondleiding voor nieuwe trainers (december 2026), met driver.js (open source, MIT, jsDelivr).
// - Start één keer vanzelf op Home bij iemand die de app voor het eerst opent (nog niets van de app in localStorage).
//   Wie de app al gebruikte krijgt hem niet vanzelf; iedereen kan hem starten via Menu > Rondleiding.
// - driver.js laadt pas als de rondleiding start (ongeveer 30 kB), dus de app wordt er niet trager van.
// - Wijst alleen knoppen aan die op dit scherm te zien zijn (telefoon: onderbalk, computer: zijbalk).
(function(){
'use strict';
const VER='1.10.2';
const JS='https://cdn.jsdelivr.net/npm/driver.js@'+VER+'/dist/driver.js.iife.js';
const CSS='https://cdn.jsdelivr.net/npm/driver.js@'+VER+'/dist/driver.css';
const KEY='vvw.rondleiding';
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

function stappen(){
 const S=[
  {popover:{title:'Welkom',description:'Dit is de trainersapp van VV Woudenberg. In een minuut zie je waar alles staat.'}},
  {el:'#t_gen',title:'Mini’s',text:'Trainingen voor de mini’s, level 1 tot en met 5. Elke oefening heeft een animatie die je stap voor stap kunt bekijken.'},
  {el:'#t_sen',title:'Jeugd & Senioren',text:'Een training van 90 minuten op één veld. Kies per onderdeel een oefening, verschuif ze met het greepje en bewaar je training. Kies bovenin Stap voor stap, Kant-en-klaar of Zelf samenstellen.'},
  {el:'#t_sys',title:'Systeem',text:'De 5-1 rotaties, verdediging en de aanvalscodes van de club, in 3D. Draai het veld met je vinger.'},
  {el:'#t_mijn',title:'Mijn',text:'Alles van jezelf op één plek: je team, je bewaarde trainingen en je eigen oefeningen. Bovenin kies je Team, Trainingen of Oefeningen.'},
  {el:'.nl-av',title:'Menu',text:'Instellingen (licht of donker, je account) en hulp: een plek voor ideeën, wat is nieuw en deze rondleiding.'},
  {popover:{title:'Klaar',description:'Veel plezier met trainen! Een idee of iets dat niet goed werkt? Laat het weten via Menu > Idee of suggestie.'}}
 ];
 return S.map(s=>{if(s.popover)return s;const el=zichtbaar(s.el);return el?{element:el,popover:{title:s.title,description:s.text}}:null;}).filter(Boolean);
}

function start(){
 LS.set(KEY,'1');
 return laad().then(()=>{
  stijl();
  if(typeof window.setView==='function')window.setView('home');
  const d=window.driver.js.driver({
   steps:stappen(),showProgress:true,allowClose:true,smoothScroll:true,popoverClass:'vvw-tour',
   overlayOpacity:.6,stagePadding:6,stageRadius:12,
   nextBtnText:'Volgende',prevBtnText:'Vorige',doneBtnText:'Klaar',progressText:'{{current}} van {{total}}'
  });
  d.drive();
 }).catch(()=>{/* geen internet: dan geen rondleiding */});
}
window.vvwRondleiding=start;

// eerste keer vanzelf, alleen voor echt nieuwe gebruikers en niet tijdens automatische controles
function nieuw(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k!==KEY&&/^(vvw|sg)/.test(k)&&k!=='vvw.thema')return false;}return true;}catch(e){return false;}}
function vanzelf(){
 if(navigator.webdriver||LS.get(KEY)||!nieuw())return;
 if(location.hash&&location.hash.length>1)return; // geopend via een gedeelde link: niet storen
 setTimeout(()=>{
  const home=document.getElementById('v_home');
  if(document.querySelector('dialog[open]')||(home&&home.offsetParent===null)||LS.get(KEY))return;
  start();
 },2500);
}
if(document.readyState==='complete')vanzelf();else window.addEventListener('load',vanzelf);
})();
