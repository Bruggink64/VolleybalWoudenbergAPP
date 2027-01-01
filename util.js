// Gedeelde hulpfuncties voor alle onderdelen van de app (december 2026, versie 1.0).
// Laadt als eerste script. Elk bestand haalt ze hier op (const esc=VVW.esc) in plaats van een eigen kopie.
(function(){
'use strict';
const T={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
window.VVW=Object.assign(window.VVW||{},{
 // tekst veilig in HTML zetten (ook in attributen tussen ' of ")
 esc:s=>String(s==null?'':s).replace(/[&<>"']/g,c=>T[c]),
 // veilig lezen/schrijven in localStorage
 lsGet:(k,d='')=>{try{const v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}},
 lsSet:(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));return true;}catch(e){return false;}},
 get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},
 put:(k,v)=>{try{if(v===undefined||v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}},
 // alleen speler (december 2026): wel een team als speler (Mijn team, vvw.spelerteam), geen trainer of beheerder en
 // niets eigens als trainer op dit apparaat (trainingen, oefeningen, eigen team). Dan geen Trainingen en Oefeningen onder Mijn.
 // (1.30.0) ook ingelogde spelers en ouders die Mijn team nog niet geopend hebben: hun aanmeldingen staan in vvw.mijnaanm (spelers.js)
 speler:()=>{try{const L=localStorage;
  const n=k=>{try{const a=JSON.parse(L.getItem(k)||'[]');return Array.isArray(a)?a.length:0;}catch(e){return 0;}};
  // (1.30.1, keuze Yannick) ook wie niet is ingelogd: geen rol = geen trainingen, behalve als er al eigen trainingen,
  // oefeningen of een eigen team op dit apparaat staan (trainers die zonder inlog werkten raken niets kwijt)
  if(L.getItem('vvw.rol')||L.getItem('sgAdmin')==='1')return false;
  return !(n('vvw.trainingen')+n('vvw.senioren.bewaard')+n('vvw.eigen')+n('vvw.mijnteam'));}catch(e){return false;}}
});
})();
// ---------- opslaanknoppen (december 2026, 1.81.0) ----------
// Een opslaanknop laat zelf zien wat er gebeurt: Bezig…, daarna ✓ Opgeslagen, Op dit apparaat (online lukte niet) of Niet gelukt.
// De knop wordt aangewezen met een selector, want na het opslaan tekenen de meeste schermen zichzelf opnieuw: zolang de stand
// loopt, zet een MutationObserver hem ook op de nieuwe knop. Geen knop? Een leeg <span> met een eigen data-attribuut mag ook.
//   await VVW.opslaan('#knop',async()=>{...})   werk mislukt (gooit een fout): Niet gelukt, en de fout gaat door naar de aanroeper;
//                                               werk geeft false: Op dit apparaat; al het andere: Opgeslagen (pas als het werk klaar is)
//   VVW.knopStand('#knop','ok')                 alleen de stand tonen
//   VVW.attr(id)                                waarde veilig in een selector: '[data-x="'+VVW.attr(id)+'"]'
(function(){
'use strict';
const TEKST={bezig:'Bezig\u2026',ok:'\u2713 Opgeslagen',lokaal:'Op dit apparaat',fout:'Niet gelukt'},DUUR={ok:2500,lokaal:4000,fout:4000};
const actief=new Map(); // selector -> {st,klok}
let kijk=null;
function zet(e,st){
 if(e._vk&&e._vk.st===st)return;
 if(!e._vk){e._vk={html:e.innerHTML,mw:e.style.minWidth};if(e.offsetWidth&&e.tagName==='BUTTON')e.style.minWidth=Math.ceil(e.getBoundingClientRect().width)+'px';e.setAttribute('aria-live','polite');}
 e._vk.st=st;e.classList.add('vk');['bezig','ok','lokaal','fout'].forEach(k=>e.classList.toggle('vk-'+k,k===st));
 e.textContent=TEKST[st];if('disabled' in e)e.disabled=st==='bezig';
}
function terug(e){const o=e._vk;if(!o)return;delete e._vk;e.innerHTML=o.html;e.style.minWidth=o.mw;e.removeAttribute('aria-live');e.classList.remove('vk','vk-bezig','vk-ok','vk-lokaal','vk-fout');if('disabled' in e)e.disabled=false;}
const alle=()=>actief.forEach((a,sel)=>document.querySelectorAll(sel).forEach(e=>zet(e,a.st)));
// alleen het scherm of venster waar de knop in staat, en alleen zolang er een stand loopt
function volgKnop(sel){if(!kijk)kijk=new MutationObserver(alle);
 document.querySelectorAll(sel).forEach(e=>{const w=e.closest('dialog,[id^="v_"]')||e.closest('body>*');if(w)kijk.observe(w,{childList:true,subtree:true});});}
VVW.knopStand=(sel,st)=>{
 const a=actief.get(sel);if(a)clearTimeout(a.klok);
 const n={st,klok:0};actief.set(sel,n);
 if(DUUR[st])n.klok=setTimeout(()=>{actief.delete(sel);document.querySelectorAll(sel).forEach(terug);if(!actief.size&&kijk){kijk.disconnect();kijk=null;}},DUUR[st]);
 volgKnop(sel);
 alle();};
VVW.opslaan=async(sel,werk)=>{
 VVW.knopStand(sel,'bezig');
 try{const r=await werk();VVW.knopStand(sel,r===false?'lokaal':'ok');return r;}
 catch(e){VVW.knopStand(sel,'fout');if(window.vvwFout)vvwFout(e);throw e;}};
VVW.attr=v=>String(v).replace(/["\\]/g,'\\$&');
VVW.wacht=ms=>new Promise(r=>setTimeout(r,ms));
// staat het al op dit apparaat: wachten tot het ook in het account (account.js) en bij het gedeelde team (team.js) staat.
// false = dat lukte niet of duurt te lang (account.js en team.js proberen het later vanzelf opnieuw)
VVW.online=()=>Promise.race([(async()=>{
 const a=window.vvwAcc?await vvwAcc.bewaard():null,t=window.vvwTeam&&vvwTeam.nu?await vvwTeam.nu():null;
 return a!==false&&t!==false;})().catch(()=>false),VVW.wacht(20000).then(()=>false)]);
})();
// Geen trainer (VVW.speler: speler, ouder of niet ingelogd zonder eigen trainingen): geen trainingen (december 2026, 1.30.0/1.30.1). Mini's, Jeugd & Senioren, Leerlijn,
// Mijn trainingen en Mijn oefeningen zijn weg uit de onderbalk, Home en het menu, en ook een link (#jstr=, #eigen=,
// mini-training, Terug-knop) opent ze niet: setView (app.js) stuurt door naar Home of Mijn team.
// Wie ook trainer of beheerder is (vvw.rol/sgAdmin) ziet alles. Systeem (5-1, Verdediging, Aanval) blijft voor iedereen.
(function(){
'use strict';
const WEG={gen:'home',sen:'home',leerlijn:'home',mijntr:'mijn',mijnoef:'mijn'};
// MutationObserver-hulp (1.50): true als alle wijzigingen binnen een animatie vallen (een svg, of een vak met data-anim
// zoals de 2D-rotaties, verdediging en aanval die elk beeldje opnieuw getekend worden). Observers die op de hele pagina
// letten (ontwerp, suggestieknoppen, teamkeuze) hoeven dan niets te doen: dat scheelt tientallen keren per seconde werk.
VVW.alleenAnim=ms=>{for(const m of ms){let t=m.target;if(t.nodeType!==1)t=t.parentElement;if(!t||!t.closest||!t.closest('svg,[data-anim]'))return false;}return true;};
VVW.trainingWeg=v=>Object.prototype.hasOwnProperty.call(WEG,v)&&VVW.speler()?WEG[v]:'';
const open=()=>['gen','sen','leerlijn','mijntr','mijnoef'].find(k=>{const e=document.getElementById('v_'+k);return e&&e.style.display!=='none';});
function check(){const sp=VVW.speler(),r=document.documentElement;if(!r||!r.classList)return;
 if(r.classList.contains('vvw-sp')!==sp){r.classList.toggle('vvw-sp',sp);const h=document.getElementById('v_home');if(h&&h.style.display!=='none'&&window.vvwHomeTeken)try{window.vvwHomeTeken();}catch(e){}}
 // staat er nog een trainingspagina open (link bij het starten, of net uitgelogd als trainer en verder als speler)
 if(sp&&typeof window.setView==='function'&&window.setView!==window.__tijdelijkView){const v=open();if(v)window.setView(v);}}
VVW.rolCheck=check;check();
if(typeof addEventListener==='function'){addEventListener('storage',check);addEventListener('hashchange',check);addEventListener('focus',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});}
// verandert de rol of het team tijdens het gebruik, dan roept schermen.js VVW.rolCheck aan
})();
// Proef met de nieuwe 3D-stijl: #3d=nieuw of #3d=oud achter het adres onthoudt de keuze op dit toestel (3d.js). Hier, omdat 3d.js pas later laadt.
VVW.stijl3d=k=>{try{localStorage.setItem('vw3dstijl',k);localStorage.removeItem('vw3dtraag');localStorage.removeItem('vw3dspiegel');}catch(e){}};
{const lees=()=>{const k=/^#3d=(nieuw|oud)$/.exec(location.hash);if(!k)return false;VVW.stijl3d(k[1]);history.replaceState(null,'',location.pathname+location.search);return true;};
 if(typeof addEventListener==='function'){lees();addEventListener('hashchange',()=>{if(lees())location.reload();});}}
