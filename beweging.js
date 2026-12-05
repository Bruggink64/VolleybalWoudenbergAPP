// beweging.js – beweging en micro-animaties (versie 1.3.1, december 2026). Hoort bij beweging.css.
// - Tabblad binnenkomen: kaarten schuiven één voor één omhoog; wat lager staat komt pas als je ernaartoe scrolt.
// - Home: de zaal zoomt in en drijft langzaam, de begroeting verschijnt woord voor woord.
// - Cijfers tellen op (Home, Mijn team, dagen tot de wedstrijd); de vorm-staafjes groeien.
// - Dock (telefoon), zijbalk (pc) en de keuzebalk 5-1/Verdediging/Aanval: de markering schuift naar je keuze.
// - Pc: een zachte lichtvlek volgt de muis. Telefoon: golf bij tikken. Licht/donker wisselt met een cirkel.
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
 if(!licht){const s=document.createElement('span');s.className='bw-glans';s.setAttribute('aria-hidden','true');H.appendChild(s);}
 // pas beginnen als de foto geladen en klaar is, en dan in het volgende beeld
 zaalKlaar().then(()=>requestAnimationFrame(()=>H.classList.add('bw-in')));
}
let zaalP=null;
function zaalKlaar(){
 if(!zaalP)zaalP=new Promise(ok=>{const im=new Image();im.src='img/zaal.jpg';const t=setTimeout(ok,1500);
  (im.decode?im.decode():new Promise((a,b)=>{im.onload=a;im.onerror=b;})).then(()=>{clearTimeout(t);ok();},()=>{clearTimeout(t);ok();});});
 return zaalP;
}
// zonder beweging (of als er iets misgaat): de zaal altijd tonen
function zaalAltijd(){document.querySelectorAll('.nl-held:not(.bw-in)').forEach(h=>h.classList.add('bw-in'));}

// ---------- pc: lichtvlek die de muis volgt (één laag buiten <body>, één keer per beeld) ----------
let vlek=null,mx=0,my=0,vRaf=0,opKaart=false;
const VL='.card,.hm-card,.nl-spot,.dr,.mj-stats>div,.mj-vorm';
function vlekZet(){vRaf=0;if(vlek)vlek.style.transform='translate3d('+mx+'px,'+my+'px,0)';}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!mag()||!muis.matches)return;
 const op=!!(e.target.closest&&e.target.closest(VL));
 if(!vlek){vlek=document.createElement('div');vlek.className='bw-vlek';vlek.setAttribute('aria-hidden','true');document.documentElement.appendChild(vlek);}
 mx=e.clientX;my=e.clientY;if(!vRaf)vRaf=requestAnimationFrame(vlekZet);
 if(op!==opKaart){opKaart=op;vlek.classList.toggle('aan',op);}
},{passive:true});
document.addEventListener('pointerleave',()=>{if(vlek){vlek.classList.remove('aan');opKaart=false;}});

// ---------- cijfers tellen op ----------
const TEL='.nl-tel,.mj-stats b,.hm-stats b,.mj-kpi b';
function telOp(root){
 if(licht)return;
 const L=root.matches&&root.matches(TEL)?[root]:[...root.querySelectorAll(TEL)];
 L.forEach(b=>{if(b.dataset.bwTel)return;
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

// ---------- golf bij tikken ----------
const GOLF='.go,.nl-k1,.nl-k2,.mj-2,.stp1,.hm-snel button';
document.addEventListener('pointerdown',e=>{
 if(!mag())return;const b=e.target.closest&&e.target.closest(GOLF);if(!b)return;
 const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
 s.className='bw-golf';s.setAttribute('aria-hidden','true');
 s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
 b.appendChild(s);setTimeout(()=>s.remove(),550);
},{passive:true});

// ---------- licht/donker met een cirkel ----------
window.vvwWissel=function(fn,x,y){
 if(!mag()||!document.startViewTransition||licht){fn();return;}
 const r=document.documentElement,cx=x==null?innerWidth-40:x,cy=y==null?40:y;
 r.style.setProperty('--bw-cx',cx+'px');r.style.setProperty('--bw-cy',cy+'px');
 r.style.setProperty('--bw-r',Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+'px');
 try{document.startViewTransition(fn);}catch(e){fn();}
};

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
 kijk();
 // Home tekent opnieuw als de wedstrijden binnenkomen; de zaal blijft dan staan (home.js). Komt er toch een nieuwe
 // zaal (andere naam), dan die ene keer laten verschijnen. De kaarten niet opnieuw laten invliegen.
 const h=$('v_home');if(h)new MutationObserver(()=>{if(h.querySelector('.nl-held:not([data-bw])'))held(h);}).observe(h,{childList:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,30));else setTimeout(start,30);
window.vvwBeweging={binnen,marks};
})();
