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
const css='html.vvw-sp #t_gen,html.vvw-sp #t_sen,html.vvw-sp #nlMijnSub,html.vvw-sp #nlMijn,'
 +'html.vvw-sp .hm-snel [data-v="gen"],html.vvw-sp .hm-snel [data-v="sen"],html.vvw-sp .hm-snel [data-v="mijntr"],html.vvw-sp .hm-snel [data-v="mijnoef"],'
 +'html.vvw-sp [data-v="leerlijn"],html.vvw-sp .hm-llk{display:none!important}';
try{const st=document.createElement('style');st.id='vvwSpCss';st.textContent=css;(document.head||document.documentElement).appendChild(st);}catch(e){}
const open=()=>['gen','sen','leerlijn','mijntr','mijnoef'].find(k=>{const e=document.getElementById('v_'+k);return e&&e.style.display!=='none';});
function check(){const sp=VVW.speler(),r=document.documentElement;if(!r||!r.classList)return;
 if(r.classList.contains('vvw-sp')!==sp){r.classList.toggle('vvw-sp',sp);const h=document.getElementById('v_home');if(h&&h.style.display!=='none'&&window.vvwHomeTeken)try{window.vvwHomeTeken();}catch(e){}}
 // staat er nog een trainingspagina open (link bij het starten, of net uitgelogd als trainer en verder als speler)
 if(sp&&typeof window.setView==='function'&&window.setView!==window.__tijdelijkView){const v=open();if(v)window.setView(v);}}
VVW.rolCheck=check;check();
if(typeof addEventListener==='function'){addEventListener('storage',check);addEventListener('hashchange',check);addEventListener('focus',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});}
if(typeof setInterval==='function')setInterval(check,1500); // rol of team verandert na inloggen, 'Wie ben je?' of afmelden: een paar losse localStorage-lezingen
})();
