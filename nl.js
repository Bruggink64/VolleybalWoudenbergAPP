// nl.js – "next level" ontwerp (december 2026), hoort bij nl.css.
// - rondje rechtsboven met een menu: instellingen (weergave, account) en hulp (idee of suggestie, beheer alleen beheerder, wat is nieuw, rondleiding)
// - knop Mijn in het dock met keuzebalk Team | Trainingen | Oefeningen (mijn.js)
// - onderbalk van 7 naar 5 knoppen: 5-1, Verdediging en Aanval samen onder "Systeem", met een keuzebalk bovenin
// - donker is de standaard (keuze staat in vvw.thema: light, dark of auto)
// Verandert niets aan de trainingslogica; de oude knoppen blijven bestaan (verborgen) en worden aangeroepen.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const P={user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',sys:'M4 4h16v16H4zM12 4v16M4 12h3M17 12h3',
 thema:'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',acc:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
 leer:'M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6',idee:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
 trn:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',oef:'M4 4h16v16H4zM4 12h16M8 8h.01M16 16h.01',nieuw:'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',beheer:'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4',tour:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z'};
const LS={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};

// ---------- thema ----------
const THK='vvw.thema';
function thema(){const t=LS.get(THK);return t==='light'||t==='auto'?t:'dark';}
function zetThema(t){LS.set(THK,t);const r=document.documentElement;if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t);
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=(t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme:light)').matches))?'#f3f3ef':'#0a0b0d';
 document.querySelectorAll('.nl-tgl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));
 try{window.dispatchEvent(new CustomEvent('vvwthema',{detail:t}));}catch(e){}}

// ---------- menu ----------
let menu=null,terug=null;
function bouwMenu(){
 menu=document.createElement('div');menu.className='nl-menu noprint';menu.id='nlMenu';
 menu.innerHTML='<div class="nl-pan" role="dialog" aria-modal="true" aria-labelledby="nlMenuT"><div class="nl-grab"></div><h2 id="nlMenuT">Menu</h2>'
  +'<div class="nl-mh">Instellingen</div><div class="nl-mi" style="cursor:default">'+svg(P.thema)+'Weergave<div class="nl-tgl" role="group" aria-label="Weergave"><button type="button" data-t="auto">Auto</button><button type="button" data-t="light">Licht</button><button type="button" data-t="dark">Donker</button></div></div>'
  +'<button type="button" class="nl-mi" data-a="acc">'+svg(P.acc)+'Account en favoriete teams<small>op Home</small></button>'
  +'<div class="nl-mh">Hulp</div>'
  +'<button type="button" class="nl-mi" data-a="idee">'+svg(P.idee)+'Idee of suggestie</button>'
  +'<button type="button" class="nl-mi" data-a="beheer" hidden>'+svg(P.beheer)+'<span data-bhl>Beheer</span><small data-bhs>suggesties, trainers, club</small></button>'
  +'<button type="button" class="nl-mi" data-a="nieuw">'+svg(P.nieuw)+'Wat is nieuw</button>'
  +'<button type="button" class="nl-mi" data-a="tour">'+svg(P.tour)+'Rondleiding<small>waar staat alles?</small></button></div>';
 document.body.appendChild(menu);
 menu.addEventListener('click',e=>{
  if(e.target===menu){dicht();return;}
  const t=e.target.closest('[data-t]');if(t){const f=()=>zetThema(t.dataset.t);if(window.vvwWissel)vvwWissel(f,e.clientX,e.clientY);else f();return;}
  const a=e.target.closest('[data-a]');if(!a)return;const w=a.dataset.a;dicht();
  if(w==='acc'){naar('home');setTimeout(()=>{const x=$('hm_acc')||$('hm_fav');if(x)x.scrollIntoView({behavior:'smooth',block:'center'});},400);}
  else if(w==='trn'){naar('mijntr');scrollTo(0,0);}
  else if(w==='oef'){naar('mijnoef');scrollTo(0,0);}
  else if(w==='leer')naar('leerlijn');
  else if(w==='idee'){const s=document.querySelector('header .sugg');if(s)s.click();}
  else if(w==='beheer'){if(isBeheerder()){if(window.vvwBeheer)window.vvwBeheer();}else if(window.vvwTeamBeheer)window.vvwTeamBeheer();}
  else if(w==='tour'){if(window.vvwRondleiding)window.vvwRondleiding();}
  else if(w==='nieuw'){const n=document.querySelector('[data-p="nieuw"]')||$('vvwNieuw');if(n)n.click();else{naar('home');}}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('on'))dicht();});
 zetThema(thema());
}
// Beheer alleen tonen als je op dit apparaat als beheerder bent ingelogd (zelfde kenmerk als het belletje in de kop, suggestie.js/account.js)
// trainer met een team (account.js): krijgt Teambeheer (teambeheer.js) met alleen zijn eigen team(s)
function isTrainer(){if(LS.get('vvw.rol')!=='trainer')return false;try{const a=JSON.parse(LS.get('vvw.teams.toegewezen')||'[]');return Array.isArray(a)&&a.length>0;}catch(e){return false;}}
function isBeheerder(){return LS.get('sgAdmin')==='1'||LS.get('vvw.rol')==='beheerder';}
function open(){if(!menu)bouwMenu();const tn=menu.querySelector('#nlTrN');if(tn){const n=window.mijnTrAantal?mijnTrAantal():0;tn.textContent=n?n+' bewaard':'Mini’s en Jeugd & Senioren';}const on=menu.querySelector('#nlOeN');if(on){const n=window.mijnOefAantal?mijnOefAantal():0;on.textContent=n?n+' gemaakt':'zelf gemaakt';}const bh=menu.querySelector('[data-a="beheer"]');if(bh){const ba=isBeheerder(),tr=!ba&&isTrainer();bh.hidden=!ba&&!tr;bh.querySelector('[data-bhl]').textContent=ba?'Beheer':'Teambeheer';bh.querySelector('[data-bhs]').textContent=ba?'mensen, teams, suggesties, club':'spelers akkoord, trainers uitnodigen';}terug=document.activeElement;menu.classList.add('on');menu.querySelectorAll('.nl-tgl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===thema())));
 setTimeout(()=>{const f=menu.querySelector('.nl-tgl [aria-pressed="true"]');if(f)f.focus();},60);}
function dicht(){if(!menu)return;menu.classList.remove('on');if(terug&&terug.focus)terug.focus();}
function naar(v){if(typeof window.setView==='function')window.setView(v);}

// ---------- kop: rondje rechtsboven ----------
function kop(){const hd=document.querySelector('header');if(!hd||hd.querySelector('.nl-av'))return;
 const b=document.createElement('button');b.type='button';b.className='nl-av noprint';b.setAttribute('aria-label','Menu');b.setAttribute('aria-haspopup','dialog');
 b.innerHTML=svg(P.user);b.onclick=open;hd.appendChild(b);}

// ---------- Systeem: één knop in de onderbalk, keuzebalk bovenin ----------
const SYS=[['rot','5-1'],['def','Verdediging'],['aanval','Aanval']];
function sysKnop(){const sen=$('t_sen');if(!sen||$('t_sys'))return;
 const b=document.createElement('button');b.id='t_sys';b.type='button';b.title='Systeem';
 b.innerHTML='<span class="ic">'+svg(P.sys)+'</span><span class="long">Systeem</span><span class="short">Systeem</span>';
 b.onclick=()=>naar(LS.get('vvw.nl.sys')||'rot');sen.after(b);
 // labels die in het dock passen
 const s=sen.querySelector('.short');if(s)s.textContent='Jeugd/Sen.';
 const m=$('t_mijn');if(m){const k=m.querySelector('.short'),l=m.querySelector('.long');if(k)k.textContent='Mijn';if(l)l.textContent='Mijn';}
 // aan/uit volgt de verborgen knoppen
 const sync=()=>{sysBalk();const on=SYS.some(([k])=>{const t=$('t_'+k);return t&&t.className==='on';});b.className=on?'on':'';
  SYS.forEach(([k])=>{const t=$('t_'+k);if(t&&t.className==='on')LS.set('vvw.nl.sys',k);});
  document.querySelectorAll('.nl-sys button').forEach(x=>{const t=$('t_'+x.dataset.v);x.toggleAttribute('aria-current',false);if(t&&t.className==='on')x.setAttribute('aria-current','page');});};
 const mo=new MutationObserver(sync);SYS.forEach(([k])=>{const t=$('t_'+k);if(t)mo.observe(t,{attributes:true,attributeFilter:['class']});});sync();}
function sysBalk(){SYS.forEach(([k])=>{const v=$('v_'+k);if(!v||v.querySelector(':scope>.nl-sys'))return;
 const n=document.createElement('nav');n.className='nl-sys noprint';n.setAttribute('aria-label','Systeem');
 n.innerHTML=SYS.map(([x,l])=>'<button type="button" data-v="'+x+'"'+(x===k?' aria-current="page"':'')+'>'+l+'</button>').join('');
 n.onclick=e=>{const b=e.target.closest('button');if(b)naar(b.dataset.v);};v.insertBefore(n,v.firstChild);});}

// ---------- Mijn: één knop in het dock, keuzebalk Team | Trainingen | Oefeningen bovenin (december 2026) ----------
const MIJN=[['mijn','Team'],['mijntr','Trainingen'],['mijnoef','Oefeningen']];
function mijnKnop(){const m=$('t_mijn');if(!m||m.dataset.nlm)return;m.dataset.nlm=1;
 const k=m.querySelector('.short'),l=m.querySelector('.long');if(k)k.textContent='Mijn';if(l)l.textContent='Mijn';m.title='Mijn: team, trainingen en oefeningen';
 m.removeAttribute('onclick');m.onclick=()=>{const v=LS.get('vvw.nl.mijn')||'mijn',sp=window.VVW&&VVW.speler&&VVW.speler();naar(!sp&&MIJN.some(([x])=>x===v)?v:'mijn');scrollTo(0,0);};
 // pc (zijbalk): Team, Trainingen en Oefeningen als vaste subknoppen onder Mijn
 if(!$('nlMijnSub')){const d=document.createElement('div');d.id='nlMijnSub';d.className='nl-sub noprint';d.setAttribute('role','group');d.setAttribute('aria-label','Mijn');
  d.innerHTML=MIJN.map(([x,l])=>'<button type="button" data-v="'+x+'">'+l+'</button>').join('');
  d.onclick=e=>{const b=e.target.closest('button');if(b){naar(b.dataset.v);scrollTo(0,0);}};m.after(d);}
 // setView zet alleen t_mijn aan bij Mijn team; bij Trainingen en Oefeningen ook
 const sync=()=>{const v=MIJN.find(([x])=>{const e=$('v_'+x);return e&&e.style.display!=='none';});
  // alleen speler: geen Trainingen en Oefeningen (util.js VVW.speler); trainers en wie beide is zien alles
  const sp=!!(window.VVW&&VVW.speler&&VVW.speler());m.title=sp?'Mijn team':'Mijn: team, trainingen en oefeningen';
  document.querySelectorAll('.nl-mijn button,#nlMijnSub button').forEach(x=>{x.hidden=sp;}); // speler: alleen Mijn team, dus geen keuzebalk
  if(v){if(m.className!=='on')m.className='on';LS.set('vvw.nl.mijn',v[0]);}
  const nb=$('nlMijn');if(nb)nb.hidden=!v||sp;
  document.querySelectorAll('.nl-mijn button,#nlMijnSub button').forEach(x=>{x.toggleAttribute('aria-current',false);if(v&&x.dataset.v===v[0])x.setAttribute('aria-current','page');});};
 const mo=new MutationObserver(sync);MIJN.forEach(([x])=>{const e=$('v_'+x);if(e)mo.observe(e,{attributes:true,attributeFilter:['style']});});mo.observe(m,{attributes:true,attributeFilter:['class']});window.vvwMijnBalk=sync;sync();}
function mijnBalk(){if($('nlMijn'))return;const v=$('v_mijn');if(!v)return;
 // één balk vóór de drie weergaven: mijn.js tekent de weergaven telkens opnieuw, dus de balk staat erbuiten
 const n=document.createElement('nav');n.id='nlMijn';n.className='nl-sys nl-mijn noprint';n.setAttribute('aria-label','Mijn');n.hidden=true;
 n.innerHTML=MIJN.map(([x,l])=>'<button type="button" data-v="'+x+'">'+l+'</button>').join('');
 n.onclick=e=>{const b=e.target.closest('button');if(b){naar(b.dataset.v);scrollTo(0,0);}};v.parentNode.insertBefore(n,v);}

// ---------- snelle aanraking in het dock en de keuzebalken op telefoon ----------
// Op touchschermen wacht een gewone 'click' tot je vinger weer loslaat (en valt weg bij 2px schuiven).
// Met pointerdown op het dock schakelt het tabblad direct op het moment van aanraken.
function snelleDock(){
 // Een tik schakelt direct bij het loslaten (pointerup), niet bij het aanraken: begint je vinger op de balk om te scrollen,
 // dan stuurt de browser pointercancel en gebeurt er niets. (Eerder: pointerdown, waardoor scrollen vanaf het dock je
 // ongemerkt naar Systeem of een ander tabblad stuurde.)
 const snel=el=>{
  if(!el||el.dataset.nlFast)return;el.dataset.nlFast='1';
  let laatst=0,x0=0,y0=0,knop=null;
  el.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||e.button)return;
   knop=e.target.closest('button');x0=e.clientX;y0=e.clientY;
  },{passive:true});
  el.addEventListener('pointercancel',()=>{knop=null;},{passive:true});
  el.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'||!knop)return;
   const b=knop;knop=null;
   if(b.disabled||Math.hypot(e.clientX-x0,e.clientY-y0)>8)return;
   // direct zichtbaar (klein werk), het zware tabblad-opbouwen pas in het volgende beeld: de knop voelt zo meteen aan,
   // ook als je snel achter elkaar tikt of een tabblad voor het eerst opent
   laatst=Date.now();b.classList.add('nl-tik');
   requestAnimationFrame(()=>setTimeout(()=>{b.classList.remove('nl-tik');b.click();laatst=Date.now();},0));
  },{passive:true});
  el.addEventListener('click',e=>{
   if(e.isTrusted&&Date.now()-laatst<450){e.stopImmediatePropagation();e.preventDefault();}
  },true);
 };
 snel(document.querySelector('header .tabs'));
 document.querySelectorAll('.nl-sys').forEach(snel);
}

function init(){kop();sysKnop();sysBalk();mijnBalk();mijnKnop();snelleDock();if(!menu)bouwMenu();}
// ontwerp.js zet de iconen in de knoppen; daarna pas ons werk
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,0));else setTimeout(init,0);
// aanval.js en de rest laden later en kunnen de weergaven opnieuw vullen
new MutationObserver(()=>{if(!$('t_sys')||!document.querySelector('.nl-av'))init();else{sysBalk();mijnBalk();mijnKnop();snelleDock();}}).observe(document.body,{childList:true});
window.vvwMenu={open,dicht,zetThema};
})();
