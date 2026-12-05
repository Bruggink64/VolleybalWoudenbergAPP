// beweging.js – beweging en micro-animaties (versie 1.3, december 2026). Hoort bij beweging.css.
// - Tabblad binnenkomen: kaarten schuiven één voor één omhoog; wat lager staat komt pas als je ernaartoe scrolt.
// - Home: de zaal zoomt in, de begroeting verschijnt woord voor woord, en op de pc beweegt de zaal mee met de muis.
// - Cijfers tellen op (Home, Mijn team, dagen tot de wedstrijd); de vorm-staafjes groeien.
// - Dock (telefoon), zijbalk (pc) en de keuzebalk 5-1/Verdediging/Aanval: de markering schuift naar je keuze.
// - Golf bij tikken op knoppen; licht/donker wisselt met een cirkel vanaf waar je tikte.
// Wie "minder beweging" aan heeft (prefers-reduced-motion) krijgt niets van dit alles.
(function(){
'use strict';
const rustig=matchMedia('(prefers-reduced-motion:reduce)');
const mag=()=>!rustig.matches;
const $=id=>document.getElementById(id);
const muis=matchMedia('(hover:hover) and (pointer:fine)');
// zwakke telefoons: alleen de lichte effecten (geen optellen, geen doorlopende gloed, minder kaarten tegelijk)
const licht=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3||!!(navigator.connection&&navigator.connection.saveData);
if(licht)document.documentElement.classList.add('bw-licht');

// ---------- binnenkomen ----------
const RV='.nl-held,.nl-spot,.card,.hm-card,.dr,.hm-stats>*,.mj-stats>div,.mj-vorm,.nl-sys,.hm-welkom';
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);toon(e.target,0);}}),{rootMargin:'0px 0px -6% 0px'}):null;
function toon(el,i){el.style.setProperty('--bw-i',i);el.classList.add('bw-zien');telOp(el);
 setTimeout(()=>{el.classList.remove('bw-rv','bw-zien');el.style.removeProperty('--bw-i');},1700+i*55);}
function binnen(v){
 if(!mag()||!v)return;
 const alle=[...v.querySelectorAll(RV)].filter(el=>el.offsetParent!==null);
 const set=new Set(alle),L=alle.filter(el=>{for(let p=el.parentElement;p&&p!==v;p=p.parentElement)if(set.has(p))return false;return true;});
 const h=innerHeight;let i=0;
 L.forEach(el=>{el.classList.remove('bw-zien');el.classList.add('bw-rv');
  const r=el.getBoundingClientRect();
  if(licht&&i>=3){el.classList.remove('bw-rv');return;}
  if(r.top<h*0.98||!io)toon(el,Math.min(i++,9));else io.observe(el);});
 // vorm-staafjes één voor één
 v.querySelectorAll('.mj-vb li').forEach((li,k)=>li.style.setProperty('--bw-k',k));
 if(v.id==='v_home')held(v);
}

// ---------- Home: zaal en begroeting ----------
function held(v){
 const H=v.querySelector('.nl-held');if(!H)return;
 v.classList.remove('bw-held-in');void v.offsetWidth;v.classList.add('bw-held-in');
 const g=H.querySelector('.nl-groet');
 if(g&&!g.querySelector('.bw-w')){let j=0;
  const loop=n=>{[...n.childNodes].forEach(c=>{
   if(c.nodeType===3&&c.textContent.trim()){const f=document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}
     const s=document.createElement('span');s.className='bw-w';s.style.setProperty('--bw-j',j++);s.textContent=w;f.appendChild(s);});
    c.replaceWith(f);}
   else if(c.nodeType===1&&c.tagName!=='BR')loop(c);});};
  loop(g);}
 if(!H.querySelector('.bw-glans')){const s=document.createElement('span');s.className='bw-glans';s.setAttribute('aria-hidden','true');H.appendChild(s);}
 clearTimeout(held.t);held.t=setTimeout(()=>v.classList.remove('bw-held-in'),3200);
}
// op de pc beweegt de zaal een beetje mee met de muis
document.addEventListener('mousemove',e=>{
 if(!mag()||!muis.matches)return;const H=e.target.closest&&e.target.closest('.nl-top,.nl-held');
 const h=document.querySelector('#v_home .nl-held');if(!h)return;
 if(!H){h.style.removeProperty('--bw-px');h.style.removeProperty('--bw-py');return;}
 const r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 h.style.setProperty('--bw-px',(-x*18).toFixed(1)+'px');h.style.setProperty('--bw-py',(-y*12).toFixed(1)+'px');
},{passive:true});
// lichtvlek die de muis volgt over kaarten
const VL='.card,.hm-card,.nl-spot,.dr,.mj-stats>div,.mj-vorm';
document.addEventListener('pointermove',e=>{
 if(!mag()||e.pointerType!=='mouse')return;const c=e.target.closest&&e.target.closest(VL);if(!c)return;
 if(!c.classList.contains('bw-vlek'))c.classList.add('bw-vlek');
 const r=c.getBoundingClientRect();c.style.setProperty('--bw-mx',(e.clientX-r.left)+'px');c.style.setProperty('--bw-my',(e.clientY-r.top)+'px');
},{passive:true});

// ---------- cijfers tellen op ----------
const TEL='.nl-tel,.mj-stats b,.hm-stats b,.mj-kpi b';
function telOp(root){
 if(licht)return;
 const L=root.matches&&root.matches(TEL)?[root]:[...root.querySelectorAll(TEL)];
 L.forEach(b=>{if(b.dataset.bwTel)return;
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())&&!/\d/.test(t.textContent));
  if(!t)return;const m=/^(\D*)(\d{1,4})(?![\d:.,])(.*)$/s.exec(t.textContent);if(!m||+m[2]<2)return;
  const doel=+m[2],t0=performance.now(),d=Math.min(1200,500+doel*25);b.dataset.bwTel='1';b.classList.add('bw-tel');
  const stap=nu=>{const p=Math.min(1,(nu-t0)/d),e=1-Math.pow(1-p,3);t.textContent=m[1]+Math.round(doel*e)+m[3];if(p<1)requestAnimationFrame(stap);};
  t.textContent=m[1]+'0'+m[3];requestAnimationFrame(stap);});
}

// ---------- schuivende markering ----------
let vorigSys=null;
function markeer(box,act,van){
 if(!box)return;let m=box.querySelector(':scope>.bw-mark');
 if(!mag()||!act||act.offsetParent===null){if(m)m.classList.remove('aan');box.classList.remove('bw-m');return;}
 if(!m){m=document.createElement('span');m.className='bw-mark';m.setAttribute('aria-hidden','true');box.prepend(m);
  if(getComputedStyle(box).position==='static')box.style.position='relative';}
 const zet=b=>{m.style.width=b.offsetWidth+'px';m.style.height=b.offsetHeight+'px';m.style.transform='translate3d('+b.offsetLeft+'px,'+b.offsetTop+'px,0)';};
 const nieuw=!m.classList.contains('aan');
 if(nieuw){m.style.transition='none';zet(van||act);m.classList.add('aan');void m.offsetWidth;m.style.transition='';}
 zet(act);box.classList.add('bw-m');
}
function tabsMark(){const t=document.querySelector('header .tabs');if(!t)return;markeer(t,t.querySelector('button.on'));}
function sysMark(){document.querySelectorAll('.nl-sys').forEach(n=>{if(n.offsetParent===null)return;
 const a=n.querySelector('button[aria-current="page"]');if(!a)return;const i=[...n.querySelectorAll('button')].indexOf(a);
 const van=vorigSys!=null&&vorigSys!==i?n.querySelectorAll('button')[vorigSys]:null;markeer(n,a,van);vorigSys=i;});}
function marks(){tabsMark();sysMark();}

// ---------- golf bij tikken ----------
const GOLF='.go,.nl-k1,.nl-k2,.mj-2,.stp1,.nl-sys button,header .tabs button,.hm-snel button';
document.addEventListener('pointerdown',e=>{
 if(!mag())return;const b=e.target.closest&&e.target.closest(GOLF);if(!b)return;
 const cs=getComputedStyle(b);if(cs.position==='static')b.style.position='relative';if(cs.overflow!=='hidden')b.style.overflow='hidden';
 const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
 s.className='bw-golf';s.setAttribute('aria-hidden','true');
 s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
 b.appendChild(s);setTimeout(()=>s.remove(),600);
},{passive:true});

// ---------- licht/donker met een cirkel ----------
window.vvwWissel=function(fn,x,y){
 if(!mag()||!document.startViewTransition){fn();return;}
 const r=document.documentElement,cx=x==null?innerWidth-40:x,cy=y==null?40:y;
 r.style.setProperty('--bw-cx',cx+'px');r.style.setProperty('--bw-cy',cy+'px');
 r.style.setProperty('--bw-r',Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+'px');
 try{document.startViewTransition(fn);}catch(e){fn();}
};

// ---------- tabbladen volgen ----------
const zicht=new WeakMap();
function kijk(){
 document.querySelectorAll('body>[id^="v_"]').forEach(v=>{
  const nu=v.style.display!=='none'&&v.offsetParent!==null,was=zicht.get(v);zicht.set(v,nu);
  if(nu&&!was)requestAnimationFrame(()=>requestAnimationFrame(()=>{binnen(v);marks();}));});
 marks();
}
function start(){
 const mo=new MutationObserver(kijk);
 document.querySelectorAll('body>[id^="v_"]').forEach(v=>mo.observe(v,{attributes:true,attributeFilter:['style']}));
 const t=document.querySelector('header .tabs');if(t)new MutationObserver(()=>requestAnimationFrame(marks)).observe(t,{attributes:true,subtree:true,attributeFilter:['class']});
 // keuzebalk Systeem wordt later ingevoegd
 new MutationObserver(ms=>{if(ms.some(m=>m.attributeName==='aria-current'))requestAnimationFrame(sysMark);}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['aria-current']});
 addEventListener('resize',()=>{clearTimeout(start.r);start.r=setTimeout(marks,120);});
 rustig.addEventListener&&rustig.addEventListener('change',()=>{marks();document.querySelectorAll('.bw-rv').forEach(el=>el.classList.remove('bw-rv'));});
 kijk();
 // Home tekent opnieuw zodra de wedstrijden binnen zijn: dan de cijfers en de zaal nog één keer
 const h=$('v_home');if(h){let eerst=true;new MutationObserver(()=>{if(!eerst||h.style.display==='none')return;if(h.querySelector('.nl-spot')){eerst=false;requestAnimationFrame(()=>{binnen(h);});}}).observe(h,{childList:true});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,30));else setTimeout(start,30);
window.vvwBeweging={binnen,marks};
})();
