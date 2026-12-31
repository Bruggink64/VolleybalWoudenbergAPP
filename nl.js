// nl.js – "next level" ontwerp (december 2026), de stijlen staan in app.css.
// - (1.54) onderbalk en pc-zijbalk met 4 knoppen: Home | Trainen | Mijn | Meer. Trainen heeft bovenin de schakelaar
//   Mini's | Jeugd & Sen | Tactiek; Tactiek is het oude Systeem (5-1, Verdediging, Aanval met hun eigen keuzebalk).
//   Het menu achter het rondje rechtsboven is weg: alles daaruit staat op de pagina Meer (meer.js).
// - knop Mijn in het dock met keuzebalk Team | Trainingen | Oefeningen (mijn.js)
// - donker is de standaard (keuze staat in vvw.thema: light, dark of auto)
// Verandert niets aan de trainingslogica; de oude knoppen blijven bestaan (verborgen) en worden aangeroepen.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const P={sys:'M4 4h16v16H4zM12 4v16M4 12h3M17 12h3'};
const LS={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};

// ---------- thema ----------
const THK='vvw.thema';
function thema(){const t=LS.get(THK);return t==='light'||t==='auto'?t:'dark';}
function zetThema(t){LS.set(THK,t);const r=document.documentElement;if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t);
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=(t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme:light)').matches))?'#f3f3ef':'#0a0b0d';
 document.querySelectorAll('.nl-tgl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));
 try{window.dispatchEvent(new CustomEvent('vvwthema',{detail:t}));}catch(e){}}

// ---------- Meer (1.54): het oude menu achter het rondje rechtsboven is opgegaan in het tabblad Meer (meer.js) ----------
// Rechtsboven staan nu alleen de inlogknop/avatar (account.js) en de themaknop (index.html).
function naar(v){if(typeof window.setView==='function')window.setView(v);}
// Meldingen-schakelaars op de pagina Meer. Bestaat al vóór meer.js laadt, zodat elk script er een melding in kan hangen,
// ongeacht de laadvolgorde. Uitleg en voorbeeld: zie het begin van meer.js.
window.vvwMeer=window.vvwMeer||{meldingen:[]};
if(!Array.isArray(window.vvwMeer.meldingen))window.vvwMeer.meldingen=[];

// ---------- Systeem: één knop in de onderbalk, keuzebalk bovenin ----------
const SYS=[['rot','5-1'],['def','Verdediging'],['aanval','Aanval'],['gf','Goed/fout']];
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
  document.querySelectorAll('.nl-sys:not(.nl-trn):not(.nl-mijn) button').forEach(x=>{const t=$('t_'+x.dataset.v);x.toggleAttribute('aria-current',false);if(t&&t.className==='on')x.setAttribute('aria-current','page');});VVW.sein('keuze');};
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
  // nieuwe Mijn (mijn2.js): geen tweede keuzebalk; Trainingen en Oefeningen staan onder het tabblad Trainingen
  const m2=!!v&&v[0]==='mijn'&&document.documentElement.classList.contains('v2')&&!!document.querySelector('#v_mijn .m2'),kh=document.querySelector('header');
  if(kh){kh.classList.toggle('kop-mijn',m2);const h1=kh.querySelector('h1');if(m2&&h1&&h1.textContent!=='Mijn')h1.textContent='Mijn';}
  const nb=$('nlMijn');if(nb)nb.hidden=!v||sp||m2;
  document.querySelectorAll('.nl-mijn button,#nlMijnSub button').forEach(x=>{x.toggleAttribute('aria-current',false);if(v&&x.dataset.v===v[0])x.setAttribute('aria-current','page');});VVW.sein('keuze');};
 const mo=new MutationObserver(sync);MIJN.forEach(([x])=>{const e=$('v_'+x);if(e)mo.observe(e,{attributes:true,attributeFilter:['style']});});mo.observe(m,{attributes:true,attributeFilter:['class']});window.vvwMijnBalk=sync;sync();}
function mijnBalk(){if($('nlMijn'))return;const v=$('v_mijn');if(!v)return;
 // één balk vóór de drie weergaven: mijn.js tekent de weergaven telkens opnieuw, dus de balk staat erbuiten
 const n=document.createElement('nav');n.id='nlMijn';n.className='nl-sys nl-mijn noprint';n.setAttribute('aria-label','Mijn');n.hidden=true;
 n.innerHTML=MIJN.map(([x,l])=>'<button type="button" data-v="'+x+'">'+l+'</button>').join('');
 n.onclick=e=>{const b=e.target.closest('button');if(b){naar(b.dataset.v);scrollTo(0,0);}};v.parentNode.insertBefore(n,v);}

// ---------- onderbalk 1.54: Home | Trainen | Mijn | Meer (pc-zijbalk dezelfde 4) ----------
// De oude knoppen (t_gen, t_sen, t_sys, t_rot, t_def, t_aanval) blijven bestaan maar verborgen: setView (app.js) zet daar
// nog steeds 'on', en deel-links en setView-namen werken zoals altijd. Trainen is 'on' bij Mini's, Jeugd & Senioren,
// Tactiek (5-1, Verdediging, Aanval) en Leerlijn; Meer bij Meer en Privacyverklaring.
// Trainen heeft bovenaan een schakelaar Mini's | Jeugd & Sen | Tactiek (#nlTrn); de laatste keuze staat in vvw.nl.trn.
// Wie geen trainer is (VVW.speler) ziet alleen Tactiek: de knop heet dan Tactiek en de schakelaar is weg (util.js).
const ICO_TRN='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M4.6 9c4.2 1 7.6 3.6 9.8 7.8M12 3c.8 4.4-.2 8.7-3 12.2M19.4 9c-3.8 1.5-7.4 1.7-11 .4"/></svg>';
const ICO_MEER='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
const TRN=[['gen','Mini’s'],['sen','Jeugd & Sen'],['tactiek','Tactiek']];
const TACTIEK=['rot','def','aanval','gf'],TRNV=['gen','sen','rot','def','aanval','gf','leerlijn'];
const zicht=k=>{const e=$('v_'+k);return !!e&&e.style.display!=='none';};
const isSpeler=()=>!!(window.VVW&&VVW.speler&&VVW.speler());
function trainenNaar(k){
 // k: 'gen' | 'sen' | 'tactiek' (of 'minis'/'jeugd' als bijnaam); zonder k de laatste keuze
 k={minis:'gen',jeugd:'sen'}[k]||k;
 if(isSpeler())k='tactiek';else if(!k)k=LS.get('vvw.nl.trn')||'gen';
 naar(k==='tactiek'?(TACTIEK.includes(LS.get('vvw.nl.sys'))?LS.get('vvw.nl.sys'):'rot'):k);scrollTo(0,0);}
function dockKnop(id,ico,lang,kort,na,klik){
 if($(id))return $(id);const ref=$(na);if(!ref)return null;
 const b=document.createElement('button');b.id=id;b.type='button';
 b.innerHTML='<span class="ic">'+ico+'</span><span class="long">'+lang+'</span><span class="short">'+kort+'</span>';
 b.onclick=klik;ref.after(b);return b;}
function nieuwDock(){
 const lbl='<span class="nl-tr-t">Trainen</span><span class="nl-tr-s">Tactiek</span>';
 const tr=dockKnop('t_trainen',ICO_TRN,lbl,lbl,'t_home',()=>trainenNaar());
 const mr=dockKnop('t_meer',ICO_MEER,'Meer','Meer',$('nlMijnSub')?'nlMijnSub':'t_mijn',()=>{naar('meer');scrollTo(0,0);});
 if(tr)tr.title='Trainen';if(mr)mr.title='Meer: instellingen, meldingen, club en app';
 if(!tr||!mr||tr.dataset.nlo)return;tr.dataset.nlo=1;
 // volgt de weergaven (style van v_*); schrijft alleen op t_trainen, t_meer en #nlTrn (die volgt niemand met een observer van ons)
 const mo=new MutationObserver(navSync);
 TRNV.concat(['meer','privacy','historie']).forEach(k=>{const e=$('v_'+k);if(e)mo.observe(e,{attributes:true,attributeFilter:['style']});});
 navSync();}
function trnBalk(){if($('nlTrn'))return;const v=$('v_gen');if(!v)return;
 // één balk vóór de trainingsweergaven (zelfde aanpak als #nlMijn): de weergaven tekenen zichzelf telkens opnieuw
 const n=document.createElement('nav');n.id='nlTrn';n.className='nl-sys nl-trn noprint';n.setAttribute('aria-label','Trainen');n.hidden=true;
 n.innerHTML=TRN.map(([x,l])=>'<button type="button" data-v="'+x+'">'+l+'</button>').join('');
 n.onclick=e=>{const b=e.target.closest('button');if(b)trainenNaar(b.dataset.v);};v.parentNode.insertBefore(n,v);}
function navSync(){
 const tr=$('t_trainen'),mr=$('t_meer');if(!tr)return;
 const v=TRNV.find(zicht),meer=zicht('meer')||zicht('privacy')||zicht('historie');
 const k=v==='gen'||v==='sen'?v:TACTIEK.includes(v)?'tactiek':'';
 if(k)LS.set('vvw.nl.trn',k);
 const zet=(b,on)=>{const c=on?'on':'';if(b&&b.className!==c)b.className=c;};
 zet(tr,!!v);if(mr&&(zicht('privacy')||zicht('historie')))zet(mr,meer);
 // Leerlijn hoort bij Trainen maar is geen van de drie keuzes: dan geen schakelaar (anders blijft de schuivende markering
 // van beweging.js op de vorige keuze staan)
 const n=$('nlTrn');if(n){const h=!k||isSpeler();if(n.hidden!==h)n.hidden=h;
  n.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===k;if(b.hasAttribute('aria-current')===on)return;if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});VVW.sein('keuze');}}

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

function init(){sysKnop();sysBalk();trnBalk();mijnBalk();mijnKnop();nieuwDock();snelleDock();zetThema(thema());}
// ontwerp.js zet de iconen in de knoppen; daarna pas ons werk
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,0));else setTimeout(init,0);
// aanval.js en de rest laden later en kunnen de weergaven opnieuw vullen
VVW.bij('geladen',()=>{if(!$('t_sys')||!$('t_trainen'))init();else{sysBalk();trnBalk();mijnBalk();mijnKnop();snelleDock();}});
// open: vroeger het menu rechtsboven; dat staat nu op de pagina Meer
window.vvwMenu={open:()=>{naar('meer');scrollTo(0,0);},dicht(){},zetThema};
window.vvwNav={trainen:trainenNaar,sync:navSync};
})();
