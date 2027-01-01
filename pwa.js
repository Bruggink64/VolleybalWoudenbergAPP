// De app als echte app op de telefoon (december 2026, versie 1.0):
// - meldt de service worker aan (sw.js): offline werken in de zaal
// - blokje "Zet de app op je beginscherm" onderaan Home (Android/Chrome: met één tik; iPhone: korte uitleg)
// - nieuwe versie: bij het openen meteen; staat de app al open, dan een melding "Nieuwe versie staat klaar"
// - onderaan Home: versienummer met "Wat is nieuw"
(function(){
'use strict';
if(window.top!==window)return; // niet in de proefversie op de beheerpagina
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const LS={get:k=>VVW.lsGet(k,null),set:(k,v)=>VVW.lsSet(k,v)};

// ---------- service worker ----------
// Een nieuwe versie wordt op de achtergrond compleet binnengehaald (sw.js) en wacht dan. Wisselen gebeurt nooit terwijl je bezig bent:
// alleen bij het openen (of als je na een half uur weg weer terugkomt), na een tik op de melding, of als de app dicht is geweest.
const swOk='serviceWorker' in navigator&&location.protocol!=='file:';
const MIJN=window.VVW_BOUW?VVW_BOUW.id:'';
let reg=null,wacht=null; // wacht = de nieuwe versie die compleet klaarstaat
const vraagSw=(w,type,ms)=>new Promise(ok=>{const t=setTimeout(()=>ok(null),ms||3000),k=new MessageChannel();k.port1.onmessage=e=>{clearTimeout(t);ok(e.data||null);};
 try{w.postMessage({type},[k.port2]);}catch(e){clearTimeout(t);ok(null);}});
// Openen: de app start altijd meteen uit de opslag en zoekt ondertussen. Alleen als er echt een nieuwe versie is, komt er kort een scherm
// "Nieuwe versie laden" en wisselt hij vanzelf. Heb je al iets aangeraakt, kwam je binnen via een link, of duurt het te lang (slecht
// bereik), dan werk je gewoon door en komt de melding.
const OPENEN=10000,MAXWACHT=6000,AUTO='vvw.autowissel';
const bezig=()=>{const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))||!!document.querySelector('dialog[open]')
 ||(document.getElementById('hall')||{style:{}}).style.display==='block'||!!document.getElementById('clubtv');};
let openTot=0,scherm=null,schermKlok=0;
function opent(){openTot=Date.now()+OPENEN;}
const netOpen=()=>Date.now()<openTot&&!window.vvwAangeraakt&&!bezig();
function toonLaden(){
 if(scherm)return;
 scherm=document.createElement('div');scherm.id='vvwLaden';scherm.className='noprint';scherm.setAttribute('role','status');
 scherm.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#0b0e14;color:#fff;font:600 17px Inter,system-ui,sans-serif';
 scherm.innerHTML='<img src="icon-192.png" alt="" width="84" height="84" style="border-radius:20px"><span>Nieuwe versie laden&hellip;</span>';
 document.body.appendChild(scherm);
 schermKlok=setTimeout(()=>{openTot=0;geenLaden();},MAXWACHT);
}
function geenLaden(){clearTimeout(schermKlok);if(scherm)scherm.remove();scherm=null;}
// vanzelf wisselen hoogstens één keer per versie: start die niet, dan valt de app terug en mag hij niet blijven wisselen
function magVanzelf(id){try{if(sessionStorage.getItem(AUTO)===id)return false;sessionStorage.setItem(AUTO,id);return sessionStorage.getItem(AUTO)===id;}catch(e){return false;}}
let gezien=null,bezigHerlaad=false;
async function staatKlaar(w){
 if(w===gezien||bezigHerlaad)return;gezien=w; // hoogstens één keer per versie
 const a=await vraagSw(w,'vvw-wie');
 // dezelfde versie als deze pagina (kwam al binnen via de service worker van voor v2.0): stil overnemen
 if(a&&a.id&&a.id===MIJN){geenLaden();w.postMessage({type:'vvw-wissel'});return;}
 wacht=w;
 if((scherm||netOpen())&&a&&a.id&&magVanzelf(a.id)){toonLaden();clearTimeout(schermKlok);herlaad(window.vvwStartTab,true);return;}
 geenLaden();melding();
}
function volg(r){
 if(reg===r)return; // al bezig sinds het openen
 reg=r;if(r.waiting&&r.active)staatKlaar(r.waiting);
 const kijk=()=>{const w=r.installing;if(!w)return;
  // met heel traag internet niet laten wachten: dan komt straks de melding
  if(r.active&&netOpen()&&!/2g/.test((navigator.connection||{}).effectiveType||''))toonLaden();
  w.addEventListener('statechange',()=>{if(w.state==='installed'&&r.active&&r.active!==w)staatKlaar(w);else if(w.state==='redundant')geenLaden();});};
 r.addEventListener('updatefound',kijk);kijk();
}
// één zoekactie tegelijk: twee vlak na elkaar halen dezelfde versie dubbel binnen, en dan loopt het wisselen in de war
let zoekt=null;
const zoek=()=>{if(zoekt)return zoekt;if(!reg||reg.installing||bezigHerlaad)return Promise.resolve();
 return zoekt=reg.update().catch(()=>{}).then(()=>{zoekt=null;});};
if(swOk){
 // de eerste keer (nog geen service worker) is de pagina al de nieuwste; een link (training, uitnodiging, opkomst) eerst laten afmaken
 if(navigator.serviceWorker.controller&&!window.vvwStartLink){opent();
  // meteen zoeken: uit zichzelf wacht de browser daar een seconde of langer mee
  navigator.serviceWorker.getRegistration().then(r=>{if(r&&r.active){volg(r);zoek();}}).catch(()=>{});}
 const meld=()=>{if(!reg)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(volg).catch(()=>{});
  // 3D en foto's voor in de zaal, als het rustig is (niet met databesparing aan)
  setTimeout(()=>{const c=navigator.serviceWorker.controller;if(c&&!(navigator.connection&&navigator.connection.saveData))c.postMessage({type:'vvw-extra'});},15000);};
 if(document.readyState==='complete')meld();else window.addEventListener('load',meld);
 // in een ander tabblad is gewisseld: deze pagina werkt gewoon door, maar is nu de oude versie
 navigator.serviceWorker.addEventListener('controllerchange',async()=>{const c=navigator.serviceWorker.controller;if(bezigHerlaad||!c||!MIJN)return;
  const a=await vraagSw(c,'vvw-wie');if(a&&a.id&&a.id!==MIJN)melding();});
}
const waar=()=>{const e=[...document.querySelectorAll('[id^="v_"]')].find(x=>x.style.display!=='none');return e&&e.id!=='v_home'?{v:e.id.slice(2)}:{};};
// wisselen naar de versie die klaarstaat en herladen, op hetzelfde tabblad. tab: waar je naartoe opende (#mijn uit een melding)
// Pas herladen als de nieuwe service worker echt aan de beurt is: de browser wacht tot de oude klaar is met zijn werk. Eerder herladen kan
// blijven hangen of toch de oude versie geven. Duurt dat te lang: vanzelf (bij het openen) gaat niet door, na een tik op de melding wel.
async function herlaad(tab,vanzelf){
 if(bezigHerlaad)return;bezigHerlaad=true;
 const w=wacht||(reg&&reg.waiting),om=()=>!w||w.state==='activating'||w.state==='activated';
 if(!om())await new Promise(ok=>{const vraag=()=>w.postMessage({type:'vvw-wissel'}),i=setInterval(vraag,500),klaar=()=>{clearTimeout(t);clearInterval(i);ok();},t=setTimeout(klaar,vanzelf?3000:8000);
  navigator.serviceWorker.addEventListener('controllerchange',klaar,{once:true});vraag();});
 if(vanzelf&&!om()){bezigHerlaad=false;openTot=0;geenLaden();melding();return;}
 // staat deze pagina er na het herladen nog steeds, dan hangt het: nog eens
 setTimeout(()=>location.reload(),5000);
 if(VVW.herstart)VVW.herstart(tab?{v:tab}:waar());else location.reload();
}

// ---------- versie en "Nieuwe versie beschikbaar" ----------
let V=null;           // versie.json zoals bij het openen van de app
let gemeld=false;
async function haalVersie(bewaard){const r=await fetch('versie.json'+(bewaard?'?bewaard':''),{cache:'no-store'});if(!r.ok)throw new Error(r.status);return r.json();}
function melding(){
 if(gemeld||$('vvwNieuw'))return;gemeld=true;
 const d=document.createElement('button');d.type='button';d.id='vvwNieuw';d.className='noprint';
 d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--nav-h,0px) + 16px);z-index:9998;background:#1d2433;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 15px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:calc(100vw - 24px)';
 d.innerHTML='Nieuwe versie staat klaar. <u>Vernieuwen</u>';
 d.onclick=()=>{d.innerHTML='Nieuwe versie laden&hellip;';herlaad();};document.body.appendChild(d);
}
async function controleer(){
 // V = de versie van de code die nu draait, niet de nieuwste online
 if(!V){try{V=await haalVersie(true);if(window.VVW_BOUW&&VVW_BOUW.v)V=Object.assign({},V,{versie:VVW_BOUW.v});home();try{window.dispatchEvent(new Event('vvwversie'));}catch(e){}}catch(e){}}
 if(!navigator.onLine)return;
 // met service worker: laat hem zoeken; de melding komt pas als alles binnen is. Zonder: alleen het nummer vergelijken.
 if(swOk&&navigator.serviceWorker.controller){zoek();return;}
 try{const n=await haalVersie();if(V&&n.versie!==V.versie)melding();}catch(e){}
}
controleer();
window.vvwVersie={controleer};
// terug in de app (telefoon uit de zak, ander tabblad) of elk half uur: even kijken. Was je een half uur weg, dan telt dat als opnieuw
// openen (behalve als je nog iets aan het invullen was of een venster open had).
let laatst=Date.now(),weg=0;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){weg=Date.now();return;}
 if(weg&&Date.now()-weg>30*60e3&&!bezig()){if(wacht){herlaad('',true);return;}window.vvwAangeraakt=false;window.vvwStartTab='';opent();}
 if(Date.now()-laatst>5*60e3){laatst=Date.now();controleer();}});
setInterval(()=>{if(!document.hidden){laatst=Date.now();controleer();}},30*60e3);

// ---------- op het beginscherm zetten ----------
let prompt=null;
const losseApp=()=>window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iPhone=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;home();if(window.vvwOnboarding)vvwOnboarding.ververs();});
window.addEventListener('appinstalled',()=>{prompt=null;LS.set('vvw.pwa.weg',String(Date.now()+3650*864e5));home();if(window.vvwOnboarding)vvwOnboarding.ververs();});

// uitleg per toestel (ook voor onboard.js)
function instUitleg(){
 const ua=navigator.userAgent,android=/android/i.test(ua),windows=/windows/i.test(ua),inApp=/FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger/i.test(ua);
 const edge=/edg\//i.test(ua),ff=/firefox|fxios/i.test(ua),mac=/Macintosh/.test(ua)&&!iPhone;
 let uitleg;
 const dl='Dan opent hij als een gewone app met een eigen icoon, en werkt hij ook zonder internet in de zaal.';
 if(prompt){uitleg=dl+' Op '+(iPhone?'iPhone':android?'Android':windows?'Windows':'je apparaat')+' gaat dat met één tik.';}
 else if(inApp)uitleg='Open deze pagina eerst in je gewone browser (Chrome of Safari, via het menu met de drie puntjes of <b>Open in browser</b>). Daarna kun je de app installeren.';
 else if(iPhone)uitleg='Tik onderin (of rechtsboven) op <b>Deel</b> (vierkantje met pijl omhoog), scroll en kies <b>Zet op beginscherm</b>, daarna <b>Voeg toe</b>. '+dl;
 else if(android)uitleg=ff?'Tik op het menu <b>⋮</b> en kies <b>Installeren</b>. ':'Tik op het menu <b>⋮</b> en kies <b>App installeren</b> (of <b>Toevoegen aan startscherm</b>). ';
 else if(windows&&(edge||/chrome/i.test(ua)))uitleg='Klik rechts in de adresbalk op het icoon <b>App installeren</b>, of open het menu <b>⋮</b> en kies <b>'+(edge?'Apps &gt; Deze site als app installeren':'Opslaan en delen &gt; Installeren')+'</b>. '+dl;
 else if(mac)uitleg='Kies in Safari <b>Bestand &gt; Zet in Dock</b>, of installeer de app via het menu van Chrome of Edge. '+dl;
 else uitleg='Open het menu van je browser en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>. '+dl;
 if(android&&!prompt)uitleg+=dl;
 return uitleg;
}
async function instVraag(){if(!prompt)return;prompt.prompt();try{await prompt.userChoice;}catch(e){}prompt=null;home();}
window.vvwInstall={los:losseApp,kan:()=>!!prompt,uitleg:instUitleg,vraag:instVraag};

// ---------- blokjes onderaan Home ----------
// home.js tekent Home steeds opnieuw; daarom kijkt dit of het blok er nog staat
function blok(){
 // "Niet nu" verbergt het blokje 14 dagen (daarna vragen we het nog eens); oude waarde '1' telt als verborgen sinds nu-14d
 let w=LS.get('vvw.pwa.weg');if(w==='1'){w=String(Date.now()-13*864e5);LS.set('vvw.pwa.weg',w);}
 const verborgen=w&&Date.now()-Number(w)<14*864e5;
 let h='';
 if(!losseApp()&&!verborgen){
  const uitleg=instUitleg(),knop=prompt?'<button type="button" data-p="in" class="vvw-pwa-ok">Installeer als app</button>':'';
  h+='<div class="vvw-pwa"><div><b>Zet de app op je beginscherm</b><span>'+uitleg+'</span></div>'+knop+'<button type="button" data-p="weg" title="14 dagen niet meer tonen">Niet nu</button></div>';
 }
 return h;
}
const versieRegel=()=>'<p class="note vvw-versie">Versie '+esc(V?V.versie:'1.0')+' · <button type="button" data-p="nieuw" class="linkbtn">Wat is nieuw</button></p>';
// nieuwe Home (home2.js): deze twee staan daar op Meer
const nieuw=()=>!!(window.vvwHome2&&vvwHome2.aan());
function home(){
 const v=$('v_home');if(!v)return;
 let el=$('vvwPwa'),ins=$('vvwInst');
 if(nieuw()){[el,ins].forEach(x=>{if(x)x.remove();});return;}
 if(!el){el=document.createElement('div');el.id='vvwPwa';el.className='noprint';}
 if(!ins){ins=document.createElement('div');ins.id='vvwInst';ins.className='noprint';}
 el.innerHTML=versieRegel();
 const h=blok();if(ins.innerHTML!==h)ins.innerHTML=h;
 if(!h){if(ins.parentNode)ins.remove();}
 else{const top=v.querySelector(':scope>.nl-top');const na=top?top.nextSibling:null;
  if(ins.parentNode!==v||(top&&ins.previousSibling!==top)||(!top&&v.firstChild!==ins))v.insertBefore(ins,top?na:v.firstChild);}
 if(el.parentNode!==v||v.lastElementChild!==el)v.appendChild(el);
 [el,ins].forEach(x=>x.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{const a=b.dataset.p;
  if(a==='in')instVraag();
  else if(a==='weg'){LS.set('vvw.pwa.weg',String(Date.now()));home();}
  else if(a==='nieuw')watNieuw();}));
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
const v=$('v_home');
if(v)new MutationObserver(()=>{const el=$('vvwPwa'),ins=$('vvwInst'),top=v.querySelector(':scope>.nl-top');if(nieuw()){if(el||ins)home();return;}if(!el||el.parentNode!==v||v.lastElementChild!==el||(blok()&&(!ins||ins.parentNode!==v||(top&&ins.previousSibling!==top))))home();}).observe(v,{childList:true});
home();
})();
