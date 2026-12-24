// beweging.js – beweging en micro-animaties (versie 1.3.1, december 2026). De stijlen staan in app.css (onderdeel Beweging en animaties).
// - Tabblad binnenkomen: kaarten schuiven één voor één omhoog; wat lager staat komt pas als je ernaartoe scrolt.
// - Home: de zaal zoomt in en drijft langzaam, de begroeting verschijnt woord voor woord.
// - Cijfers tellen op (Home, Mijn team, dagen tot de wedstrijd); de vorm-staafjes groeien.
// - Dock (telefoon), zijbalk (pc) en de keuzebalk 5-1/Verdediging/Aanval: de markering schuift naar je keuze.
// - Licht/donker wisselt met een cirkel. (1.7: lichtvlek bij de muis, tik-golf en lichtveeg weggehaald: strakker.)
// Vloeiend (1.3.1): niets van dit bestand verandert iets aan de pagina zolang er niets gebeurt; de muis-laag hangt
// buiten <body> (geen herberekening van de pagina) en schuift hooguit één keer per beeld. Geen klassen op balken
// die door een MutationObserver worden gevolgd (dat gaf in 1.3 een lus die elk beeld opnieuw rekende).
// Wie "minder beweging" aan heeft (prefers-reduced-motion) krijgt niets van dit alles.
(function(){
'use strict';
const rustig=matchMedia('(prefers-reduced-motion:reduce)');
const mag=()=>!rustig.matches;
const $=id=>document.getElementById(id);
const muis=matchMedia('(hover:hover) and (pointer:fine)');
// zwakke telefoons: alleen de lichte effecten
const licht=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3||!!(navigator.connection&&navigator.connection.saveData);
if(licht)document.documentElement.classList.add('bw-licht');
document.documentElement.classList.add('bw-js');

// ---------- binnenkomen ----------
const RV='.nl-spot,.card,.hm-card,.dr,.hm-stats>*,.mj-stats>div,.mj-vorm,.nl-sys,.hm-welkom';
const MAXA=licht?3:7;
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);toon(e.target,0);}}),{rootMargin:'0px 0px -6% 0px'}):null;
function toon(el,i){if(i)el.style.setProperty('--bw-i',i);el.classList.add('bw-zien');telOp(el);
 const vb=el.matches('.mj-vorm')?el.querySelector('.mj-vb'):null;if(vb)vb.classList.add('bw-groei');
 setTimeout(()=>{el.classList.remove('bw-rv','bw-zien');if(i)el.style.removeProperty('--bw-i');},1100+i*60);}
function binnen(v){
 if(v&&v.id==='v_home')held(v);
 if(!mag()||!v)return;
 const alle=[...v.querySelectorAll(RV)];
 const set=new Set(alle),L=alle.filter(el=>{for(let p=el.parentElement;p&&p!==v;p=p.parentElement)if(set.has(p))return false;return true;});
 const h=innerHeight;let i=0;
 // eerst alles meten, dan pas klassen zetten (geen heen-en-weer tussen lezen en schrijven)
 const pos=L.map(el=>{const r=el.getBoundingClientRect();return r.height?r.top:null;});
 L.forEach((el,k)=>{const top=pos[k];if(top==null)return;
  if(top<h*0.98){if(i>=MAXA)return;el.classList.add('bw-rv');toon(el,i++);}
  else if(io&&!licht){el.classList.add('bw-rv');io.observe(el);}});
 v.querySelectorAll('.mj-vb li').forEach((li,k)=>li.style.setProperty('--bw-k',k));
}

// ---------- Home: zaal en begroeting ----------
function held(v){
 const H=v.querySelector('.nl-held');if(!H||H.dataset.bw)return; // elke zaal maar één keer (home.js laat hem staan)
 H.dataset.bw='1';
 const g=H.querySelector('.nl-groet');
 if(g&&!g.querySelector('.bw-w')){let j=0;
  const loop=n=>{[...n.childNodes].forEach(c=>{
   if(c.nodeType===3&&c.textContent.trim()){const f=document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}
     const s=document.createElement('span');s.className='bw-w';s.style.setProperty('--bw-j',j++);s.textContent=w;f.appendChild(s);});
    c.replaceWith(f);}
   else if(c.nodeType===1&&c.tagName!=='BR')loop(c);});};
  loop(g);}
 // pas beginnen als de foto geladen en klaar is, en dan in het volgende beeld
 zaalKlaar().then(()=>requestAnimationFrame(()=>H.classList.add('bw-in')));
}
let zaalP=null;
function zaalKlaar(){
 if(!zaalP)zaalP=new Promise(ok=>{const im=new Image();im.src=matchMedia('(min-width:1000px)').matches?'img/club-smash-pc.webp':'img/club-smash.webp';const t=setTimeout(ok,1500);
  (im.decode?im.decode():new Promise((a,b)=>{im.onload=a;im.onerror=b;})).then(()=>{clearTimeout(t);ok();},()=>{clearTimeout(t);ok();});});
 return zaalP;
}
// zonder beweging (of als er iets misgaat): de zaal altijd tonen
function zaalAltijd(){document.querySelectorAll('.nl-held:not(.bw-in)').forEach(h=>h.classList.add('bw-in'));}

// (1.7) geen lichtvlek meer onder de muis: Yannick vond de gloed niet strak.

// ---------- cijfers tellen op ----------
const TEL='.nl-tel,.mj-stats b,.hm-stats b,.mj-kpi b,.hm-kpi b';
const NLG=new Intl.NumberFormat('nl-NL');
function telOp(root){
 if(licht)return;
 const L=root.matches&&root.matches(TEL)?[root]:[...root.querySelectorAll(TEL)];
 L.forEach(b=>{if(b.dataset.bwTel)return;
  // (1.59) grote getallen met een punt (18.245): het doel staat in data-tel, de tekst telt op in Nederlandse opmaak
  if(b.dataset.tel){const doel=+b.dataset.tel;if(!(doel>=2)||b.children.length)return;
   const t0=performance.now(),d=Math.min(1100,500+Math.log10(doel)*150);b.dataset.bwTel='1';b.classList.add('bw-tel');let vorig=-1;
   const stap=nu=>{const p=Math.min(1,(nu-t0)/d),x=Math.round(doel*(1-Math.pow(1-p,3)));if(x!==vorig){vorig=x;b.textContent=NLG.format(x);}if(p<1)requestAnimationFrame(stap);};
   b.textContent='0';requestAnimationFrame(stap);return;}
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())&&!/\d/.test(t.textContent));
  if(!t)return;const m=/^(\D*)(\d{1,4})(?![\d:.,])(.*)$/s.exec(t.textContent);if(!m||+m[2]<2)return;
  const doel=+m[2],t0=performance.now(),d=Math.min(900,400+doel*20);b.dataset.bwTel='1';b.classList.add('bw-tel');
  let vorig=-1;
  const stap=nu=>{const p=Math.min(1,(nu-t0)/d),e=1-Math.pow(1-p,3),x=Math.round(doel*e);
   if(x!==vorig){vorig=x;t.textContent=m[1]+x+m[3];}if(p<1)requestAnimationFrame(stap);};
  t.textContent=m[1]+'0'+m[3];requestAnimationFrame(stap);});
}

// ---------- schuivende markering ----------
let vorigSys=null;
function markeer(box,act,van){
 if(!box)return;let m=box.querySelector(':scope>.bw-mark');
 if(!mag()||!act||!act.offsetWidth){if(m&&m.classList.contains('aan'))m.classList.remove('aan');return;}
 if(!m){m=document.createElement('span');m.className='bw-mark';m.setAttribute('aria-hidden','true');box.prepend(m);}
 const w=act.offsetWidth,h=act.offsetHeight,x=act.offsetLeft,y=act.offsetTop,sleutel=w+','+h+','+x+','+y;
 if(m.dataset.k===sleutel&&m.classList.contains('aan'))return; // niets veranderd: niets schrijven
 const zet=(b)=>{m.style.setProperty('--bw-w',b.offsetWidth+'px');m.style.setProperty('--bw-h',b.offsetHeight+'px');m.style.transform='translate3d('+b.offsetLeft+'px,'+b.offsetTop+'px,0)';};
 if(!m.classList.contains('aan')){m.style.transition='none';zet(van||act);m.classList.add('aan');void m.offsetWidth;m.style.transition='';}
 zet(act);m.dataset.k=sleutel;
}
function tabsMark(){const t=document.querySelector('header .tabs');if(!t)return;
 if(getComputedStyle(t).position==='static'&&!t.dataset.bwPos){t.dataset.bwPos='1';t.style.position='relative';}
 markeer(t,t.querySelector('button.on'));}
function sysMark(){document.querySelectorAll('.nl-sys').forEach(n=>{if(!n.offsetWidth)return;
 const a=n.querySelector('button[aria-current="page"]');if(!a)return;const bs=n.querySelectorAll('button'),i=[...bs].indexOf(a);
 const van=vorigSys!=null&&vorigSys!==i?bs[vorigSys]:null;markeer(n,a,van);vorigSys=i;});}
let mRaf=0;function marks(){if(mRaf)return;mRaf=requestAnimationFrame(()=>{mRaf=0;tabsMark();sysMark();});}

// (1.7) geen golf meer bij tikken: indrukken (scale in app.css) blijft als feedback.

// ---------- licht/donker met een cirkel ----------
window.vvwWissel=function(fn,x,y){
 if(!mag()||!document.startViewTransition||licht){fn();return;}
 const r=document.documentElement,cx=x==null?innerWidth-40:x,cy=y==null?40:y;
 r.style.setProperty('--bw-cx',cx+'px');r.style.setProperty('--bw-cy',cy+'px');
 r.style.setProperty('--bw-r',Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+'px');
 r.dataset.vt='thema';
 try{const vt=document.startViewTransition(fn);vt.finished.finally(()=>delete r.dataset.vt);}catch(e){delete r.dataset.vt;fn();}
};

// ---------- schermwissel tussen tabbladen (View Transitions API) ----------
// Op telefoons (pointer:coarse) kost een volledige paginasnapshot van startViewTransition bij grote lijsten 80-150ms
// vóórdat de knop oplicht. Daar schakelen we direct (0ms) en doen de kaarten zelf de vloeiende binnenkomst.
const VOLG=['home','gen','sen','rot','def','aanval','gf','leerlijn','mijn','mijntr','mijnoef'];
const nuView=()=>VOLG.find(k=>{const e=$('v_'+k);return e&&e.style.display!=='none';})||'home';
let vtActief=null,navKlik=false;
// Alleen animeren bij een tik op de tabbalk of de keuzebalken. Andere code roept setView aan en gaat er daarna van uit
// dat het tabblad al open staat (bijv. een bewaarde training openen vanaf Home); met een View Transition gebeurt de
// wissel pas een beeldje later, dus daar geen animatie.
addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('header .tabs,.nl-sys')){navKlik=true;setTimeout(()=>{navKlik=false;},0);}},true);
function koppelSetView(){
 if(typeof window.setView!=='function'||window.setView===window.__tijdelijkView||window.setView._bwVt)return false;
 const orig=window.setView;
 const fn=function(v){
  const was=nuView();
  if(v===was)return orig.apply(this,arguments);
  if(navigator.vibrate)try{navigator.vibrate(5);}catch(e){}
  if(!navKlik||!mag()||licht||!muis.matches||!document.startViewTransition||!VOLG.includes(v)||document.querySelector('dialog[open]'))return orig.apply(this,arguments);
  if(vtActief){try{vtActief.skipTransition();}catch(e){}vtActief=null;}
  const r=document.documentElement,dir=VOLG.indexOf(v)>=VOLG.indexOf(was)?1:-1;
  r.style.setProperty('--bw-dir',String(dir));r.dataset.vt='tab';
  try{
   const vt=vtActief=document.startViewTransition(()=>{orig.apply(this,arguments);});
   vt.finished.finally(()=>{if(vtActief===vt){vtActief=null;delete r.dataset.vt;}});
  }catch(e){vtActief=null;delete r.dataset.vt;return orig.apply(this,arguments);}
 };
 fn._bwVt=true;window.setView=fn;return true;
}

// ---------- pull-to-refresh op Home (mobiel/touch) ----------
function pullToRefresh(){
 let ptr=null,y0=0,x0=0,act=false,klaar=false,laadt=false;
 const DREM=72,MAX=115;
 const zorg=()=>{if(ptr)return ptr;ptr=document.createElement('div');ptr.className='bw-ptr noprint';ptr.setAttribute('aria-hidden','true');
  ptr.innerHTML='<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/></svg><span>Trek om te vernieuwen</span>';
  document.body.appendChild(ptr);return ptr;};
 const homeOpen=()=>{const h=$('v_home');return !!(h&&h.style.display!=='none'&&!document.querySelector('dialog[open],.nl-menu.on'));};
 addEventListener('touchstart',e=>{
  if(laadt||e.touches.length!==1||scrollY>2||!homeOpen())return;
  if(e.target.closest('select,input,textarea,.klaar-r,.hm-stab'))return;
  y0=e.touches[0].clientY;x0=e.touches[0].clientX;act=true;klaar=false;
 },{passive:true});
 addEventListener('touchmove',e=>{
  if(!act||laadt)return;
  if(scrollY>2){act=false;if(ptr)ptr.classList.remove('aan','klaar');return;}
  const dy=e.touches[0].clientY-y0,dx=Math.abs(e.touches[0].clientX-x0);
  if(dy<=8||dx>dy){if(dy<-5)act=false;return;}
  const p=zorg(),rek=Math.min(MAX,Math.pow(dy-8,.82)*2.1),ok=rek>=DREM;
  p.style.transition='none';
  p.style.transform='translate3d(-50%,'+Math.round(rek-52)+'px,0)';
  p.querySelector('svg').style.transform='rotate('+Math.round(rek*3.2)+'deg)';
  p.classList.add('aan');
  if(ok!==klaar){klaar=ok;p.classList.toggle('klaar',ok);p.querySelector('span').textContent=ok?'Laat los om te vernieuwen':'Trek om te vernieuwen';
   if(ok&&navigator.vibrate)try{navigator.vibrate(10);}catch(err){}}
 },{passive:true});
 const los=()=>{
  if(!act)return;act=false;if(!ptr)return;
  ptr.style.transition='';ptr.querySelector('svg').style.transform='';
  if(klaar&&!laadt){
   laadt=true;ptr.classList.add('aan','klaar','laadt');ptr.style.transform='translate3d(-50%,8px,0)';
   ptr.querySelector('span').textContent='Wedstrijden vernieuwen…';
   const btn=$('hm_ver');if(btn)btn.click();
   setTimeout(()=>{laadt=false;ptr.classList.remove('aan','klaar','laadt');ptr.style.transform='';},950);
  }else{ptr.classList.remove('aan','klaar');ptr.style.transform='';}
  klaar=false;
 };
 addEventListener('touchend',los,{passive:true});
 addEventListener('touchcancel',los,{passive:true});
}

// ---------- tabbladen volgen ----------
const zicht=new WeakMap();
function kijk(){
 document.querySelectorAll('body>[id^="v_"]').forEach(v=>{
  const nu=v.style.display!=='none',was=zicht.get(v);zicht.set(v,nu);
  if(nu&&!was)requestAnimationFrame(()=>requestAnimationFrame(()=>binnen(v)));});
 marks();
}
function start(){
 const mo=new MutationObserver(kijk);
 document.querySelectorAll('body>[id^="v_"]').forEach(v=>mo.observe(v,{attributes:true,attributeFilter:['style']}));
 // alleen de knoppen zelf volgen (de markering en de balk niet), anders volgt de markering zichzelf
 const t=document.querySelector('header .tabs');
 if(t){const tm=new MutationObserver(()=>marks());const volg=()=>t.querySelectorAll('button').forEach(b=>tm.observe(b,{attributes:true,attributeFilter:['class']}));volg();
  new MutationObserver(volg).observe(t,{childList:true});}
 new MutationObserver(ms=>{if(ms.some(m=>m.target.tagName==='BUTTON'&&m.target.parentElement&&m.target.parentElement.classList.contains('nl-sys')))marks();})
  .observe(document.body,{attributes:true,subtree:true,attributeFilter:['aria-current']});
 addEventListener('resize',()=>{clearTimeout(start.r);start.r=setTimeout(marks,150);},{passive:true});
 rustig.addEventListener&&rustig.addEventListener('change',()=>{marks();zaalAltijd();document.querySelectorAll('.bw-rv').forEach(el=>el.classList.remove('bw-rv'));});
 kijk();pullToRefresh();
 // koppel View Transitions zodra app.js en terug.js geladen zijn
 const vtPoll=setInterval(()=>{if(window.__appKlaar){koppelSetView();clearInterval(vtPoll);}},150);
 // Home tekent opnieuw als de wedstrijden binnenkomen; de zaal blijft dan staan (home.js). Komt er toch een nieuwe
 // zaal (andere naam), dan die ene keer laten verschijnen. De kaarten niet opnieuw laten invliegen.
 const h=$('v_home');if(h)new MutationObserver(()=>{if(h.querySelector('.nl-held:not([data-bw])'))held(h);}).observe(h,{childList:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,30));else setTimeout(start,30);
window.vvwBeweging={binnen,marks,koppelSetView};
})();
