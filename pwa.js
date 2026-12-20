// De app als echte app op de telefoon (december 2026, versie 1.0):
// - meldt de service worker aan (sw.js): offline werken in de zaal
// - blokje "Zet de app op je beginscherm" onderaan Home (Android/Chrome: met één tik; iPhone: korte uitleg)
// - melding "Nieuwe versie beschikbaar" als versie.json online een ander nummer heeft dan toen de app opende;
//   kom je na meer dan een minuut terug in de app, dan vernieuwt hij bij een nieuwe versie vanzelf
// - onderaan Home: versienummer met "Wat is nieuw"
(function(){
'use strict';
if(window.top!==window)return; // niet in de proefversie op de beheerpagina
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const LS={get:k=>VVW.lsGet(k,null),set:(k,v)=>VVW.lsSet(k,v)};

// ---------- service worker ----------
const swOk='serviceWorker' in navigator&&location.protocol!=='file:';
if(swOk){
 window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});
  // sinds 1.50 komt de app uit de opslag op de telefoon; even na het openen op de achtergrond kijken of er iets nieuws is
  setTimeout(()=>swVervers(false),4000);});
 // de service worker heeft nieuwe bestanden binnen: kijken of er een nieuwe versie is (melding of vanzelf vernieuwen)
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='vvw-bijgewerkt')controleer();});
}
// vraag de service worker om de bestanden te verversen; klaar = alles binnen (of na 12 s opgeven)
function swVervers(nu){return new Promise(res=>{const c=swOk&&navigator.serviceWorker.controller;if(!c)return res(false);
 const t=setTimeout(()=>res(false),12000);const k=new MessageChannel();k.port1.onmessage=e=>{clearTimeout(t);res(!!(e.data&&e.data.nieuw));};
 try{c.postMessage({type:'vvw-ververs',nu:!!nu},[k.port2]);}catch(e){clearTimeout(t);res(false);}});}
// eerst de nieuwe bestanden binnenhalen, dan pas herladen (anders laadt de app weer de oude uit de opslag)
async function herlaad(){await swVervers(true);location.reload();}

// ---------- versie en "Nieuwe versie beschikbaar" ----------
let V=null;           // versie.json zoals bij het openen van de app
let gemeld=false;
async function haalVersie(bewaard){const r=await fetch('versie.json'+(bewaard?'?bewaard':''),{cache:'no-store'});if(!r.ok)throw new Error(r.status);return r.json();}
function melding(){
 if(gemeld||$('vvwNieuw'))return;gemeld=true;
 const d=document.createElement('button');d.type='button';d.id='vvwNieuw';d.className='noprint';
 d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--nav-h,0px) + 16px);z-index:9998;background:#1d2433;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 15px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:calc(100vw - 24px)';
 d.innerHTML='Nieuwe versie beschikbaar. <u>Tik om te vernieuwen</u>';
 d.onclick=()=>{d.innerHTML='Nieuwe versie laden&hellip;';herlaad();};document.body.appendChild(d);
}
async function controleer(){
 // V = de versie van de code die nu draait (uit de opslag van de service worker), niet de nieuwste online
 if(!V){try{V=await haalVersie(true);home();try{window.dispatchEvent(new Event('vvwversie'));}catch(e){}}catch(e){}}
 if(!navigator.onLine)return;
 try{const n=await haalVersie();if(!V){V=n;home();return;}if(n.versie!==V.versie||JSON.stringify(n.nieuw)!==JSON.stringify(V.nieuw))melding();}catch(e){}
}
controleer();
window.vvwVersie={controleer};
// terug in de app (telefoon uit de zak, ander tabblad) of elk half uur: even kijken
let laatst=Date.now();
// Terug in de app na een tijd weg (telefoon uit de zak): staat er een nieuwe versie klaar, dan vernieuwt de app vanzelf
// (behalve als je net iets aan het typen bent of een venster open hebt). Zo draait niemand dagen op oude code.
let weg=0;
const bezig=()=>{const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))||!!document.querySelector('dialog[open]');};
async function zelfVernieuwen(){if(!navigator.onLine||!V||bezig())return false;
 try{const n=await haalVersie();if(n.versie!==V.versie){await herlaad();return true;}}catch(e){}return false;}
document.addEventListener('visibilitychange',async()=>{
 if(document.hidden){weg=Date.now();return;}
 if(weg&&Date.now()-weg>60e3&&await zelfVernieuwen())return;
 if(Date.now()-laatst>5*60e3){laatst=Date.now();controleer();}});
setInterval(()=>{if(!document.hidden){laatst=Date.now();controleer();}},30*60e3);

// ---------- op het beginscherm zetten ----------
let prompt=null;
const losseApp=()=>window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iPhone=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;home();});
window.addEventListener('appinstalled',()=>{prompt=null;LS.set('vvw.pwa.weg','1');home();});

// ---------- blokjes onderaan Home ----------
// home.js tekent Home steeds opnieuw; daarom kijkt dit of het blok er nog staat
function blok(){
 const weg=LS.get('vvw.pwa.weg')==='1';
 let h='';
 if(!losseApp()&&!weg&&(prompt||iPhone)){
  h+='<div class="vvw-pwa"><div><b>Zet de app op je beginscherm</b><span>'+(prompt?'Dan opent hij als een gewone app met een eigen icoon, en werkt hij ook zonder internet in de zaal.'
   :'Tik onderin Safari op <b>Deel</b> (vierkantje met pijl omhoog) en kies <b>Zet op beginscherm</b>. Dan opent hij als een gewone app en werkt hij ook zonder internet in de zaal.')+'</span></div>'
   +(prompt?'<button type="button" data-p="in" class="vvw-pwa-ok">Zet op beginscherm</button>':'')+'<button type="button" data-p="weg" title="Niet meer tonen">Niet nu</button></div>';
 }
 h+='<p class="note vvw-versie">Versie '+esc(V?V.versie:'1.0')+' · <button type="button" data-p="nieuw" class="linkbtn">Wat is nieuw</button></p>';
 return h;
}
function home(){
 const v=$('v_home');if(!v)return;
 let el=$('vvwPwa');
 if(!el){el=document.createElement('div');el.id='vvwPwa';el.className='noprint';}
 el.innerHTML=blok();
 if(el.parentNode!==v||v.lastElementChild!==el)v.appendChild(el);
 el.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{const a=b.dataset.p;
  if(a==='in'&&prompt){prompt.prompt();try{await prompt.userChoice;}catch(e){}prompt=null;home();}
  else if(a==='weg'){LS.set('vvw.pwa.weg','1');home();}
  else if(a==='nieuw')watNieuw();});
}
// (1.54) ook voor de pagina Meer (meer.js): versie en Wat is nieuw
window.vvwAppVersie=()=>V;window.vvwWatNieuw=()=>watNieuw();
function watNieuw(){
 let d=$('vvwNieuwDlg');
 if(!d){d=document.createElement('dialog');d.id='vvwNieuwDlg';d.className='noprint';d.setAttribute('aria-label','Wat is nieuw');document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.dataset.x!=null)d.close();});}
 const n=V&&Array.isArray(V.nieuw)?V.nieuw:[];
 d.innerHTML='<div class="vvw-nd"><h2>Wat is nieuw in versie '+esc(V?V.versie:'1.0')+'</h2>'+(n.length?'<ul>'+n.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p>Geen internet: probeer het later opnieuw.</p>')
  +'<button type="button" data-x>Sluiten</button></div>';
 try{d.showModal();}catch(e){d.setAttribute('open','');}
}
const css=document.createElement('style');
css.textContent='.vvw-pwa{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:var(--card,#fff);border-radius:var(--r,16px);box-shadow:var(--shadow);padding:12px 14px;margin:14px 0 0;border-left:5px solid var(--acc,#ffd100)}'
 +'.vvw-pwa>div{flex:1 1 100%;min-width:0}.vvw-pwa b{display:block;font:800 16px var(--disp,inherit)}.vvw-pwa span{display:block;font-size:13.5px;color:var(--mut,#555)}.vvw-pwa span b{display:inline;font:inherit;font-weight:700}'
 +'.vvw-pwa button{flex:1 1 140px;min-height:42px;border-radius:12px;font-weight:700;padding:8px 14px}.vvw-pwa-ok{background:var(--blue,#1d4ed8)!important;color:#fff!important;border-color:var(--blue,#1d4ed8)!important}'
 +'.vvw-versie{text-align:center;margin:14px 0 4px}.vvw-versie .linkbtn{background:none;border:0;padding:0;min-height:0;color:inherit;text-decoration:underline;font:inherit;cursor:pointer}'
 +'#vvwNieuwDlg{border:0;border-radius:22px;padding:0;width:min(560px,calc(100vw - 24px));background:var(--card,#fff);color:var(--ink,#111)}#vvwNieuwDlg::backdrop{background:rgba(0,0,0,.5)}'
 +'.vvw-nd{padding:18px 20px}.vvw-nd h2{margin:0 0 10px;font:800 20px var(--disp,inherit)}.vvw-nd li{margin:0 0 8px}.vvw-nd button{width:100%;min-height:44px;border-radius:12px;font-weight:700;margin-top:8px}';
document.head.appendChild(css);
const v=$('v_home');
if(v)new MutationObserver(()=>{const el=$('vvwPwa');if(!el||el.parentNode!==v||v.lastElementChild!==el)home();}).observe(v,{childList:true});
home();
})();
