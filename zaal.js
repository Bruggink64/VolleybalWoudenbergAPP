// Zaalweergave (december 2026, versie 1.54): één scherm voor de training in de zaal, voor Mini's en Jeugd & Senioren.
// Volledig scherm, donker, grote letters: "Oefening 2 van 7", thema, naam, een grote aftelklok per oefening (minuten uit de training),
// korte uitleg, de 2D-animatie en de knoppen Vorige / Pauzeer / Volgende. Het scherm blijft aan (wake lock) waar de browser dat kan.
// Vervangt de oude zaalmodus van app.js (mini's) en stappen.js (senZaal); die sturen nu door naar window.vvwZaal.open.
//
// vvwZaal.open(training):
//   {s:'m'} of {s:'s'}               de open training van Mini's of Jeugd & Senioren
//   {s:'m'|'s', i:3} of {s, t:tijd}  een bewaarde training (vvw.trainingen / vvw.senioren.bewaard), op plek of op bewaartijd
//   {naam, team, items:[{naam,min,thema,uitleg,anim,plan,detail}]}  een kant-en-klare lijst
//   team (optioneel) gaat mee naar vvwTrainingGegeven.
// Home-kaart "Ik sta nu in de zaal" (alleen trainers): vvwZaal.homeKaart() geeft de HTML, home.js zet hem op de pagina.
// De klok loopt alleen als de zaalweergave open is; de tekst van de klok staat in een vak met data-anim, zodat de
// MutationObservers van de rest van de app (ontwerp.js, suggestie.js, team.js) er niets mee hoeven te doen.
(function(){
'use strict';
const $=id=>document.getElementById(id),esc=VVW.esc,get=VVW.get,put=VVW.put;
const LAATST='vvw.zaal.laatst',KEYS={m:'vvw.trainingen',s:'vvw.senioren.bewaard'};
const Z={y:0,tr:null,i:0,gebruikt:0,t0:0,loopt:false,totaal:0,tick:null,wl:null,gemeld:false,terug:null,piep:false,tekst:'',n:0};
const toastZ=t=>{try{toast(t);}catch(e){}};
const mmss=ms=>{const s=Math.max(0,Math.round(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const vandaag=()=>{try{return new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});}catch(e){return new Date().toISOString().slice(0,10);}};
const trainer=()=>!(window.VVW&&VVW.speler&&VVW.speler());

// ---------- training ophalen ----------
function bewaard(s,tr){const L=get(KEYS[s],[]);if(!Array.isArray(L))return null;
 if(tr.t)return L.find(x=>x&&+x.t===+tr.t)||null;
 return tr.i!=null&&L[tr.i]?L[tr.i]:null;}
function maak(tr){
 if(!tr||typeof tr!=='object')return null;
 if(Array.isArray(tr.items))return {naam:tr.naam||'Training',team:tr.team||'',items:tr.items.filter(x=>x&&x.naam),bron:null};
 const s=tr.s==='m'?'m':tr.s==='s'?'s':null;if(!s)return null;
 const b=tr.i!=null||tr.t?bewaard(s,tr):null;if((tr.i!=null||tr.t)&&!b)return null;
 let r=null;
 try{if(s==='m'&&window.miniZaal)r=miniZaal(b?b.code:null);else if(s==='s'&&window.senZaalItems)r=senZaalItems(b);}catch(e){if(window.console)console.warn('zaal',e);}
 if(!r)return null;
 const naam=b&&b.name?b.name:s==='m'?'Mini’s level '+r.lvl:'Jeugd & Senioren';
 return {naam,team:tr.team||(b&&b.tteam)||'',items:r.items,bron:b?{s,t:+b.t||0}:{s}};}

// ---------- tekenen ----------
// elk plaatje krijgt eigen id's: dezelfde oefening kan ook in de training op de pagina staan (verlopen en pijlen verwijzen naar id's)
const eigenIds=(h,k)=>String(h||'').replace(/\bid="([^"]+)"/g,'id="$1_'+k+'"').replace(/url\(#([^)]+)\)/g,'url(#$1_'+k+')').replace(/href="#([^"]+)"/g,'href="#$1_'+k+'"');
function bouw(){const el=$('hall');if(!el)return null;
 if(!el.querySelector('.zl')){
  el.innerHTML='<div class="zl"><div class="zl-top"><div class="zl-kop"><span class="zl-eb" id="zlEb"></span><strong id="zlVoortgang"></strong></div>'
   +'<span class="zl-wl" id="zlWl" hidden>Scherm blijft aan</span><button type="button" class="zl-sluit" data-zl="sluit">Sluiten</button></div>'
   +'<div class="zl-stip" id="zlStip" aria-hidden="true"></div>'
   +'<div class="zl-body hall" id="zlBody"></div>'
   +'<div class="zl-knop"><button type="button" data-zl="vorige" id="zlVorige">&larr; Vorige</button><button type="button" data-zl="pauze" id="zlPauze" class="zl-pz">Pauzeer</button><button type="button" data-zl="volgende" id="zlVolgende" class="zl-vg">Volgende &rarr;</button></div></div>';
  el.addEventListener('click',e=>{const b=e.target.closest('[data-zl]');if(!b)return;const a=b.dataset.zl;
   if(a==='sluit')sluit();else if(a==='vorige')stap(-1);else if(a==='volgende')stap(1);else if(a==='pauze')pauze();});}
 return el;}
function toon(){const L=Z.tr.items,it=L[Z.i],nx=L[Z.i+1];Z.n++;
 $('zlEb').textContent='Zaalweergave'+(Z.tr.team?' · '+Z.tr.team:'')+' · '+Z.tr.naam;
 $('zlVoortgang').textContent='Oefening '+(Z.i+1)+' van '+L.length;
 $('zlStip').innerHTML=L.map((x,j)=>'<i class="'+(j<Z.i?'af':j===Z.i?'nu':'')+'"></i>').join('');
 $('zlBody').innerHTML='<div class="zl-info"><div class="zl-lab">'+(it.thema?'<span class="zl-th">'+esc(it.thema)+'</span>':'')+(it.deel?'<span class="zl-dl">'+esc(it.deel)+'</span>':'')+'<span class="zl-dl">'+it.min+' min</span></div>'
  +'<div class="zl-klok" id="zlKlok" data-anim role="timer" aria-label="Tijd voor deze oefening">'+mmss(it.min*60000)+'</div>'
  +'<p class="zl-stat" id="zlStat" data-anim aria-live="polite"></p>'
  +'<h2 class="zl-naam">'+esc(it.naam)+'</h2>'
  +(it.uitleg?'<p class="zl-uit">'+esc(it.uitleg)+'</p>':'')
  +(it.plan?'<p class="zl-plan">'+esc(it.plan)+'</p>':'')
  +(nx?'<p class="zl-hierna">Hierna: <b>'+esc(nx.naam)+'</b> ('+nx.min+' min)</p>':'<p class="zl-hierna">Dit is de laatste oefening.</p>')+'</div>'
  +(it.anim?'<div class="zl-beeld" data-anim>'+eigenIds(it.anim,'z'+Z.n)+'</div>':'')
  +(it.detail?'<details class="zl-meer"><summary>Hele uitleg</summary>'+eigenIds(it.detail,'z'+Z.n)+'</details>':'');
 $('zlVorige').disabled=Z.i===0;
 $('zlVolgende').innerHTML=Z.i===L.length-1?'Klaar &#10003;':'Volgende &rarr;';
 const h=$('hall');if(h)h.querySelector('.zl-body').scrollTop=0;
 Z.tekst='';Z.piep=false;klok();}
function knopPauze(){const b=$('zlPauze');if(b){const t=Z.loopt?'Pauzeer':'Hervat';if(b.textContent!==t)b.textContent=t;b.classList.toggle('uit',!Z.loopt);}}

// ---------- klok ----------
const nu=()=>Date.now();
const verstreken=()=>Z.gebruikt+(Z.loopt?nu()-Z.t0:0);
function klok(){if(!Z.tr)return;const it=Z.tr.items[Z.i],rest=it.min*60000-verstreken(),k=$('zlKlok'),st=$('zlStat');if(!k)return;
 const op=rest<=0,t=op?'+'+mmss(-rest):mmss(rest);
 if(t!==Z.tekst){Z.tekst=t;k.textContent=t;}
 const cl=op?'zl-klok op':'zl-klok';if(k.className!==cl)k.className=cl;
 const s=op?'Tijd is om. Tik op '+(Z.i===Z.tr.items.length-1?'Klaar':'Volgende')+'.':Z.loopt?'':'Gepauzeerd';if(st&&st.textContent!==s)st.textContent=s;
 if(op&&!Z.piep){Z.piep=true;try{if(navigator.vibrate)navigator.vibrate([200,100,200]);}catch(e){}}
 // na meer dan de helft van de geplande tijd telt de training als gegeven
 const plan=Z.tr.items.reduce((a,x)=>a+x.min,0)*60000;if(!Z.gemeld&&plan&&Z.totaal+verstreken()>plan/2)gegeven();}
function start(){if(Z.loopt)return;Z.loopt=true;Z.t0=nu();knopPauze();klok();}
function stop(){if(!Z.loopt)return;Z.gebruikt+=nu()-Z.t0;Z.loopt=false;knopPauze();klok();}
function pauze(){if(!Z.tr)return;if(Z.loopt)stop();else start();}
function stap(n){if(!Z.tr)return;const L=Z.tr.items;
 if(n>0&&Z.i>=L.length-1){gegeven();sluit();toastZ('Training afgerond. Goed gedaan!');return;}
 const j=Math.max(0,Math.min(L.length-1,Z.i+n));if(j===Z.i)return;
 Z.totaal+=verstreken();Z.gebruikt=0;Z.t0=nu();Z.i=j;toon();}

// ---------- training gegeven (werkstroom 3 bewaart dit voor "Getrainde thema's") ----------
function gegeven(){if(Z.gemeld||!Z.tr)return;Z.gemeld=true;
 const themas={};Z.tr.items.forEach(x=>{const k=x.thema||'Overig';themas[k]=(themas[k]||0)+x.min;});
 try{if(window.vvwTrainingGegeven)window.vvwTrainingGegeven({team:Z.tr.team||'',datum:vandaag(),themas,naam:Z.tr.naam});}catch(e){if(window.console)console.warn('vvwTrainingGegeven',e);}}

// ---------- scherm aan houden ----------
async function wakeAan(){const w=$('zlWl');
 try{if(!('wakeLock' in navigator)||Z.wl||document.hidden)return;Z.wl=await navigator.wakeLock.request('screen');
  if(w)w.hidden=false;Z.wl.addEventListener('release',()=>{Z.wl=null;const x=$('zlWl');if(x)x.hidden=true;});}catch(e){Z.wl=null;if(w)w.hidden=true;}}
function wakeUit(){try{if(Z.wl)Z.wl.release();}catch(e){}Z.wl=null;}
document.addEventListener('visibilitychange',()=>{if(Z.tr&&!document.hidden)wakeAan();});

// ---------- openen en sluiten ----------
function open(tr){
 if(!window.__appKlaar&&!(tr&&Array.isArray(tr.items))){toastZ('Even laden...');return false;}
 // (1.56) Mini's of Jeugd & Senioren nog niet geladen: eerst laden (index.html VVW.laad), dan openen
 const g=!(tr&&Array.isArray(tr.items))?((tr||{}).s==='s'?['sen']:['mini','teken']):null;
 if(g&&window.VVW&&VVW.laad&&!VVW.geladen(g)){VVW.laad(g).then(()=>open(tr),()=>{});return true;}
 const t=maak(tr||{s:'m'});
 if(!t){toastZ('Deze training kan niet geopend worden');return false;}
 if(!t.items.length){toastZ('Zet eerst een oefening in de training');return false;}
 const el=bouw();if(!el)return false;
 if(t.bron&&t.bron.t)put(LAATST,{s:t.bron.s,t:t.bron.t,naam:t.naam,team:t.team});
 Z.terug=document.activeElement;
 Object.assign(Z,{tr:t,i:0,gebruikt:0,t0:nu(),loopt:true,totaal:0,gemeld:false});
 toon();knopPauze();
 if(!document.body.classList.contains('zl-open'))Z.y=window.scrollY;
 el.style.display='block';document.body.style.overflow='hidden';document.body.classList.add('zl-open');
 clearInterval(Z.tick);Z.tick=setInterval(()=>{if(!document.hidden)klok();},250);
 wakeAan();
 const s=el.querySelector('[data-zl="pauze"]');if(s)try{s.focus({preventScroll:true});}catch(e){}
 return true;}
function sluit(){const el=$('hall');clearInterval(Z.tick);Z.tick=null;wakeUit();
 if(Z.tr)Z.totaal+=verstreken();Z.loopt=false;Z.tr=null;
 if(el){el.style.display='none';const b=$('zlBody');if(b)b.innerHTML='';}
 const was=document.body.classList.contains('zl-open');document.body.style.overflow='';document.body.classList.remove('zl-open');if(was)window.scrollTo(0,Z.y);
 const f=Z.terug;Z.terug=null;if(f&&f.isConnected&&f.focus)try{f.focus({preventScroll:true});}catch(e){}}
const isOpen=()=>!!Z.tr;
document.addEventListener('keydown',e=>{if(!Z.tr)return;
 if(e.key==='Escape'){e.preventDefault();sluit();}
 else if(e.key==='ArrowRight')stap(1);
 else if(e.key==='ArrowLeft')stap(-1);
 else if(e.key===' '&&!(e.target&&/^(BUTTON|SUMMARY|INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))){e.preventDefault();pauze();}});
// oude namen: Terug-knop (terug.js) en oude knoppen
window.hallClose=sluit;window.hallStep=n=>{if(Z.tr)stap(n);};window.hallReset=()=>{if(!Z.tr)return;Z.gebruikt=0;Z.t0=nu();klok();};

// ---------- Home: "Ik sta nu in de zaal" ----------
// Welke training? Met trainingstijden (werkstroom 3, vvwRooster) de nieuwste bewaarde training van het team van de
// eerstvolgende training; anders de laatst in de zaal geopende training, anders de nieuwste bewaarde training.
const lijst=()=>{try{return window.vvwMijnLijst?vvwMijnLijst():[];}catch(e){return [];}};
function tijdTekst(w){if(w==null||w==='')return '';if(typeof w==='string'&&isNaN(Date.parse(w)))return w;const d=new Date(w);if(isNaN(d))return '';
 try{return d.toLocaleString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
function keuze(){
 let r=null;try{r=window.vvwRooster&&vvwRooster.eerstvolgende?vvwRooster.eerstvolgende():null;}catch(e){r=null;}
 const L=lijst(),M={m:get(KEYS.m,[]),s:get(KEYS.s,[])},ruw=x=>(Array.isArray(M[x.s])?M[x.s]:[])[x.i]||{};
 const zoek=x=>x?{s:x.s,t:+ruw(x).t||0,i:x.i,naam:x.name}:null;
 if(r&&r.team){const x=L.find(y=>ruw(y).tteam===r.team);const lt=get(LAATST,null);
  let k=x?zoek(x):null;if(!k&&lt&&lt.team===r.team&&bewaard(lt.s,lt))k={s:lt.s,t:lt.t,naam:lt.naam};
  if(!k&&L[0])k=zoek(L[0]);if(k)return Object.assign(k,{team:r.team,wanneer:tijdTekst(r.wanneer)});}
 const lt=get(LAATST,null);if(lt&&lt.t&&bewaard(lt.s,lt))return {s:lt.s,t:lt.t,naam:lt.naam,team:lt.team||''};
 return L[0]?zoek(L[0]):null;}
function homeKaart(){if(!trainer())return '';const k=keuze();if(!k)return '';
 const wie=k.team?'training '+k.team:'je training';
 return '<section class="card zl-home noprint"><div class="zl-home-t"><span class="zl-home-eb">Snelstart trainer</span><h3>Ik sta nu in de zaal</h3>'
  +'<p>Open '+esc(wie)+(k.wanneer?' ('+esc(k.wanneer)+')':'')+' direct in de grote zaalweergave met klok.<br><small>'+esc(k.naam||'')+'</small></p></div>'
  +'<button type="button" class="zl-startk zl-home-b" data-zaalhome="1">Open '+esc(k.team?'training '+k.team:'training')+' &rarr;</button></section>';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-zaalhome]');if(!b)return;e.preventDefault();const k=keuze();
 if(!k){toastZ('Bewaar eerst een training');return;}open(k.t?{s:k.s,t:k.t,team:k.team||''}:{s:k.s,i:k.i,team:k.team||''});});
// Mijn trainingen (mijn.js): knop "Zaal" per training (data-zaaltr="m3" / "s0")
document.addEventListener('click',e=>{const b=e.target.closest('[data-zaaltr]');if(!b)return;e.preventDefault();const s=b.dataset.zaaltr;open({s:s[0],i:+s.slice(1)});});

window.vvwZaal={open,sluit,isOpen,homeKaart,keuze};
// Home staat al open (dit bestand laadt na home.js): opnieuw tekenen zodat de kaart erbij komt
try{const h=$('v_home');if(h&&h.style.display!=='none'&&window.vvwHomeTeken)window.vvwHomeTeken();}catch(e){}
})();
