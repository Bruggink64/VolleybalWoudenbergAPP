// oudnieuw.js – oud en nieuw (december 2026, na het kerstjasje): vuurwerk in de banner op Home, aftellen naar 2027, een
// feesthoed op het logo en confetti op het welkomstscherm. Om 00.00 uur wordt het aftellen vanzelf "Gelukkig nieuwjaar!".
// Stopt vanzelf: vanaf 2 januari (Nederlandse datum) doet dit bestand niets meer. Weghalen: dit bestand, de regel in
// index.html en vvwFeest in home.js. Alles hangt aan de klasse "oudnieuw" op <html>.
// Zuinig: het canvas staat stil zodra de banner of de app niet in beeld is; op zwakke telefoons minder vonken, 30 beelden/s.
// Kleuren = de clubkleuren en de bal uit het logo. Scherpe vonken, geen gloed (afspraak: strakke uitstraling).
(function(){
'use strict';
const JAAR=2027,NUL=Date.parse('2027-01-01T00:00:00+01:00'),EIND=Date.parse('2027-01-02T00:00:00+01:00');
const root=document.documentElement,aan=()=>Date.now()<EIND;
window.vvwFeest={
 // in de banner op Home (home.js, heldBlok); leeg na 1 januari
 held:()=>aan()?'<div class="on-held" aria-hidden="true"><canvas></canvas></div>':'',
 hoed:()=>aan()?'<i class="on-hoed" aria-hidden="true"></i>':'',
 naar:()=>aan()?'<span class="on-naar">, aftellen naar '+JAAR+'</span>':'',
 tel:()=>aan()?'<div class="on-tel" role="img" aria-label="Aftellen naar '+JAAR+'"><b class="on-d"></b><span>dagen</span><b class="on-u"></b><span>uur</span><b class="on-m"></b><span>min</span><b class="on-s"></b><span>sec</span></div><p class="on-wens">Gelukkig nieuwjaar!</p>':'',
 na:()=>{}
};
if(!aan())return;
root.classList.add('oudnieuw');

// ---------- aftellen ----------
// De cijfers staan als CSS-teller in de stijl en niet als tekst: tekst wijzigen zou elke seconde de hele app laten nakijken
// (MutationObserver in ontwerp.js).
function tik(){
 if(!aan()){root.classList.remove('oudnieuw','on-nieuw');clearInterval(klok);return;}
 const r=Math.max(0,Math.ceil((NUL-Date.now())/1000));root.classList.toggle('on-nieuw',r===0);
 if(document.hidden)return;
 const e=document.querySelector('.on-tel');if(!e||!r)return;
 [['d',Math.floor(r/86400)],['u',Math.floor(r/3600)%24],['m',Math.floor(r/60)%60],['s',r%60]].forEach(x=>e.style.setProperty('--'+x[0],x[1]));}
const klok=setInterval(tik,1000);
document.addEventListener('visibilitychange',tik);

// ---------- vuurwerk ----------
const GEEL='#ffd100',GOUD='#ffb52e',WIT='#ffffff',ROOD='#ff4b55',BLAUW='#4aa8ff';
const PAAR=[[GEEL,WIT],[GEEL,GOUD],[ROOD,WIT],[BLAUW,WIT],[GEEL,BLAUW],[WIT,GEEL],[ROOD,GEEL]];
const zwak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3||!!(navigator.connection&&navigator.connection.saveData);
const stil=matchMedia('(prefers-reduced-motion:reduce)');
const R=(a,b)=>a+Math.random()*(b-a),kies=l=>l[Math.floor(Math.random()*l.length)];
let cv=null,g=null,W=0,H=0,D=1,pijlen=[],raf=0,vorig=0,volgende=0,beurt=0,zicht=false,io=null,ro=null;
// punten die samen het jaartal vormen
let cijfers=null;
function jaartal(){if(cijfers)return cijfers;const c=document.createElement('canvas');c.width=240;c.height=90;const x=c.getContext('2d',{willReadFrequently:true});
 x.font='800 92px "Barlow Condensed","Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(JAAR),120,48);
 const d=x.getImageData(0,0,240,90).data,p=[],st=zwak?5:4;
 for(let j=2;j<90;j+=st)for(let i=2;i<240;i+=st)if(d[(Math.floor(j)*240+Math.floor(i))*4+3]>140)p.push([(i-120+R(-1,1))/120,(j-46+R(-1,1))/120]);
 return cijfers=p;}
// plek van een knal: naast en onder de begroeting, boven de wedstrijdkaart
function plek(){const smal=W<700;
 if(smal)return Math.random()<.4?[R(.76,.94)*W,R(.17,.3)*H]:[R(.14,.86)*W,R(.5,.7)*H];
 return [R(.6,.95)*W,R(.13,.42)*H];}
function pijl(nu,vast){const smal=W<700,soort=vast||(beurt++%6===2?'jaar':kies(['bol','bol','bol','wilg','ring','dubbel'])),k=kies(PAAR);
 let [x,y]=plek(),r=smal?R(70,110):R(130,215);
 if(soort==='jaar'){x=W*(smal?.5:.68);y=H*(smal?.63:.25);r=smal?Math.min(120,W*.32):185;}
 const n=Math.round((soort==='wilg'?80:soort==='ring'?48:120)*(zwak?.65:1)),v=[];
 if(soort==='jaar')for(const p of jaartal())v.push([p[0]*r,p[1]*r,Math.random()<.2?WIT:GEEL,R(.85,1.15),Math.random()*6.3]);
 else for(let i=0;i<n;i++){const a=i/n*6.283+R(-.06,.06),bin=soort==='dubbel'&&i%2,s=soort==='ring'?1:bin?.5:soort==='wilg'?R(.35,1):Math.sqrt(R(.18,1));
  v.push([Math.cos(a)*r*s,Math.sin(a)*r*s,soort==='wilg'?GOUD:bin||i%5===0?k[1]:k[0],R(.8,1.15),Math.random()*6.3]);}
 return {t:nu,op:.75,x,y,x0:x+R(-30,30),soort,v,duur:soort==='jaar'?3.6:soort==='wilg'?2.9:2};}
const uit=(t,k)=>1-Math.exp(-k*t);
function vonk(p,q,t){ // plek van een vonk op tijd t na de knal
 if(p.soort==='jaar'){const e=uit(t,5),val=Math.max(0,t-2.1);return [p.x+q[0]*e,p.y+q[1]*e+34*val*val];}
 const e=uit(t,p.soort==='wilg'?1.7:2.6);return [p.x+q[0]*e,p.y+q[1]*e+(p.soort==='wilg'?26:15)*t*t];}
function beeld(nu){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.lineCap='round';const dik=W<700?1.7:2.1;
 for(const p of pijlen){let t=nu-p.t;if(t<0)continue;
  if(t<p.op){ // de pijl omhoog
   const f=s=>{const e=1-Math.pow(1-s/p.op,2);return [p.x0+(p.x-p.x0)*e,H+(p.y-H)*e];},a=f(t),b=f(Math.max(0,t-.1));
   g.globalAlpha=.9;g.strokeStyle=GEEL;g.lineWidth=1.8;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(a[0],a[1]);g.stroke();continue;}
  t-=p.op;
  if(t<.09){g.globalAlpha=1-t/.09;g.fillStyle=WIT;g.beginPath();g.arc(p.x,p.y,5+t*60,0,6.3);g.fill();}
  for(const q of p.v){const L=p.duur*q[3],s=t/L;if(s>=1)continue;
   let al=s<.55?1:1-(s-.55)/.45;if(s>.45)al*=.6+.4*Math.sin(t*24+q[4]);
   if(p.soort==='jaar'&&s<.55)al=.78+.22*Math.sin(t*11+q[4]);
   if(al<=.02)continue;
   // staart in drie stukken, naar achteren steeds dunner en vager
   const jaar=p.soort==='jaar',st=jaar?.05:p.soort==='wilg'?.2:.11,kop=vonk(p,q,t);let a=kop;
   g.strokeStyle=g.fillStyle=q[2];
   for(let k=1;k<4&&t>(k-1)*st;k++){const b=vonk(p,q,Math.max(0,t-k*st));g.globalAlpha=al*(.75-.2*k);g.lineWidth=dik*(1.15-.25*k);
    g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(a[0],a[1]);g.stroke();a=b;}
   g.globalAlpha=al;g.beginPath();g.arc(kop[0],kop[1],jaar?dik*(.6+.18*Math.sin(q[4])):dik*(1-.4*s),0,6.3);g.fill();}}
 g.globalAlpha=1;}
function stap(ms){raf=0;if(!zicht||document.hidden||!root.classList.contains('oudnieuw')){if(g)g.clearRect(0,0,W,H);pijlen=[];return;}
 raf=requestAnimationFrame(stap);if(zwak&&ms-vorig<30)return;
 const nu=ms/1000;if(ms-vorig>500){pijlen=[];volgende=nu+.2;}vorig=ms;
 pijlen=pijlen.filter(p=>nu-p.t<p.op+p.duur*1.15);
 if(nu>=volgende){const p=pijl(nu);pijlen.push(p);const feest=root.classList.contains('on-nieuw');
  volgende=nu+(p.soort==='jaar'?3.3:feest?R(.45,.9):R(.7,1.3));}
 beeld(nu);}
function start(){if(!cv||!W)return;
 if(stil.matches){ // minder beweging: één stilstaand beeld
  if(raf){cancelAnimationFrame(raf);raf=0;}
  pijlen=[pijl(0,'jaar'),pijl(0,'bol')];pijlen[1].x=W*.88;pijlen[1].y=H*(W<700?.25:.4);pijlen.forEach((p,i)=>{p.t=-(p.op+(i?.7:1.2));});beeld(0);return;}
 if(!raf&&zicht&&!document.hidden){vorig=0;raf=requestAnimationFrame(stap);}}
function maat(){if(!cv)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||(w===W&&h===H))return;W=w;H=h;D=Math.min(zwak?1.5:2,window.devicePixelRatio||1);cv.width=Math.round(w*D);cv.height=Math.round(h*D);pijlen=[];start();}
// na het tekenen van Home (home.js): de banner blijft meestal staan, dan is er niets te doen
window.vvwFeest.na=()=>{tik();const c=document.querySelector('.on-held canvas');if(!c||c===cv)return;
 if(io)io.disconnect();if(ro)ro.disconnect();cv=c;g=c.getContext('2d');W=H=0;zicht=true;if(!g){cv=null;return;}
 if(window.IntersectionObserver){io=new IntersectionObserver(es=>{zicht=es[es.length-1].isIntersecting;start();});io.observe(c);}
 if(window.ResizeObserver){ro=new ResizeObserver(maat);ro.observe(c);}maat();};
document.addEventListener('visibilitychange',start);
if(stil.addEventListener)stil.addEventListener('change',start);

// ---------- hoed, confetti en opmaak ----------
const uri=(w,h,s)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>')+'")';
const HOED=uri(48,60,'<defs><clipPath id="k"><path d="M24 9L42 51Q24 60 6 51z"/></clipPath></defs><g clip-path="url(#k)"><path d="M0 0H48V60H0z" fill="#ffd100"/><g fill="#15171b"><path d="M0 24L48 8V17L0 33z"/><path d="M0 42L48 26V35L0 51z"/><path d="M0 60L48 44V53L0 69z"/></g><path d="M27 0H48V60H36z" fill="#000" opacity=".14"/></g><path d="M24 9L42 51Q24 60 6 51z" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><g stroke-width="2.6" stroke-linecap="round"><path d="M24 9L15 3M24 9L33 3" stroke="#ef3340"/><path d="M24 9L24 1.5M24 9L14 10" stroke="#fff"/><path d="M24 9L34 10" stroke="#3d9bff"/></g>');
function snippers(w,h,n,m,zaad){let z=zaad,s='';const rnd=()=>(z=(z*16807)%2147483647)/2147483647,K=['#fff','#ef3340','#1f7fe0','#15171b','#fff'];
 for(let i=0;i<n;i++){const b=m*(.7+rnd()*.6),x=m+rnd()*(w-2*m),y=m+(i+rnd())*(h-2*m)/n;
  s+='<rect x="'+(x-b/2).toFixed(1)+'" y="'+(y-b/4).toFixed(1)+'" width="'+b.toFixed(1)+'" height="'+(b*.5).toFixed(1)+'" fill="'+K[Math.floor(rnd()*5)]+'" transform="rotate('+Math.round(rnd()*180)+' '+x.toFixed(1)+' '+y.toFixed(1)+')"/>';}
 return uri(w,h,s);}
const st=document.createElement('style');st.id='onCss';
st.textContent=`
.on-held,.on-naar,.on-tel,.on-wens,.on-hoed{display:none}
.oudnieuw .on-held{display:block;position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,rgba(5,8,20,.88),rgba(5,8,20,.8) 35%,rgba(5,8,20,.35) 80%,rgba(5,8,20,.2))}
.v2.oudnieuw .on-held{background:linear-gradient(180deg,rgba(5,8,20,.45),rgba(5,8,20,.4) 45%,rgba(5,8,20,.1) 80%)}
@media (max-width:700px){.v2.oudnieuw .on-held{background:linear-gradient(180deg,rgba(5,8,20,.12),rgba(5,8,20,.12) 105px,rgba(5,8,20,.66) 165px,rgba(5,8,20,.5))}}
.on-held canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.oudnieuw:not(.on-nieuw) .on-tel{display:flex;align-items:baseline;flex-wrap:nowrap;margin-top:12px;white-space:nowrap;color:#fff}
.oudnieuw:not(.on-nieuw) .on-naar{display:inline}
.on-tel b{font:800 34px/1 var(--nl-d);color:#fff;font-variant-numeric:tabular-nums}
.on-tel span{font:600 14px/1 var(--f-tekst);color:#d6d9de;margin:0 12px 0 4px}
.on-tel span:last-child{margin-right:0}
.on-d::before{counter-reset:n var(--d,0);content:counter(n)}
.on-u::before{counter-reset:n var(--u,0);content:counter(n,decimal-leading-zero)}
.on-m::before{counter-reset:n var(--m,0);content:counter(n,decimal-leading-zero)}
.on-s::before{counter-reset:n var(--s,0);content:counter(n,decimal-leading-zero)}
.oudnieuw.on-nieuw .on-wens{display:block;margin:12px 0 0;font:800 34px/1 var(--nl-d);color:#fff}
.oudnieuw .on-hoed{display:block;position:absolute;width:var(--on-b);height:calc(var(--on-b)*1.25);background:${HOED} 0 0/100% 100% no-repeat;transform-origin:50% 90%;transform:rotate(14deg);animation:on-wieg 4s ease-in-out infinite;pointer-events:none}
@keyframes on-wieg{0%,100%{transform:rotate(10deg)}50%{transform:rotate(18deg)}}
.nl-held-t>.on-hoed{--on-b:38px;left:79px;top:-38px}
@media (max-width:999px){.nl-held-t>.on-hoed{--on-b:31px;left:63px;top:-31px}}
@media (max-width:700px){.oudnieuw .nl-held-t>.on-hoed{display:none}
.oudnieuw .nl-held2 .nl-held-p:not(.nl-trlog){display:none}
.on-tel{margin-top:10px}.on-tel b,.oudnieuw.on-nieuw .on-wens{font-size:30px}}
@media (max-width:350px){.on-tel b{font-size:26px}.on-tel span{font-size:14px;margin-right:8px}}
.oudnieuw #spl .sp-bal::after{content:"";position:absolute;left:38px;top:-66px;width:64px;height:80px;background:${HOED} 0 0/100% 100% no-repeat;transform:rotate(12deg)}
.oudnieuw #spl::before,.oudnieuw #spl::after{content:"";position:absolute;left:0;right:0;bottom:0;z-index:1}
.oudnieuw #spl::before{top:-340px;background:${snippers(310,340,15,9,977)};animation:on-val1 3.4s linear infinite}
.oudnieuw #spl::after{top:-460px;background:${snippers(430,460,12,14,5503)};animation:on-val2 3s linear infinite}
@keyframes on-val1{to{transform:translate3d(0,340px,0)}}
@keyframes on-val2{to{transform:translate3d(0,460px,0)}}
@media (prefers-reduced-motion:reduce){.oudnieuw #spl::before,.oudnieuw #spl::after{animation:none}.oudnieuw .on-hoed{animation:none}}
@media print{.oudnieuw .on-held,.oudnieuw .on-hoed,.oudnieuw .on-tel{display:none!important}}
`;
document.head.appendChild(st);
// hoed op het logo in de kop: los van de kop-opmaak, op de gemeten plek van het logo
function kop(){const hd=document.querySelector('header'),lg=hd&&hd.querySelector('.logo');if(!lg)return;
 const m=document.createElement('i');m.className='on-hoed noprint';m.setAttribute('aria-hidden','true');hd.appendChild(m);
 const zet=()=>{const a=lg.getBoundingClientRect(),h=hd.getBoundingClientRect();if(!a.width)return;
  m.style.setProperty('--on-b',(a.width*.31).toFixed(1)+'px');m.style.left=(a.left-h.left+a.width*.655).toFixed(1)+'px';m.style.top=(a.top-h.top-a.height*.43).toFixed(1)+'px';};
 zet();addEventListener('load',zet);if(window.ResizeObserver){const o=new ResizeObserver(zet);o.observe(hd);o.observe(lg);}else addEventListener('resize',zet);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kop);else kop();
tik();
})();
