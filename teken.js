// teken.js – tekenbord voor een eigen oefening (dec. 2026, keuze Yannick: "A. Tekenbord").
// Zet spelers en materiaal neer, trek pijlen: "Loopt" (een speler loopt) en "Bal gaat" (de bal gaat ergens heen).
// Elke pijl krijgt een nummer: dat is de stap waarin het gebeurt (tot 30 stappen; de stappenbalk groeit mee). Alles uit dezelfde stap gebeurt tegelijk.
// Er wordt niets nieuws opgeslagen: het tekenbord leest en schrijft de gewone oefening (o.p met 7 posities per speler,
// o.bal met 6 punten, zoals de oefeningen van Jeugd & Senioren). Daardoor werken de 2D-animatie, 3D, printen en delen vanzelf.
// Materiaal staat in o.p met de namen uit senioren-obj.js (PN pion, BX kast, M mat, HP hoepel, ZN doelvak, KAR ballenkar, ...).
// Losse tekst op het veld staat in o.tx als [x, y, tekst].
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const MAXS=30,MAXP=24,MAXB=13; // MAXB: aantal ballen (1 gewone + 12 extra)
const S2=()=>window.S2D;

// ---------- wat kun je neerzetten ----------
const MENS={A:{n:'Speler',k:'#ffcc00',pre:'A'},SV:{n:'Spelverdeler',k:'#c084fc',pre:'SV'},O:{n:'Tegenstander',k:'#f87171',pre:'O'},T:{n:'Trainer',k:'#2dd4bf',pre:'T'}};
const MAT={pion:{n:'Pion',pre:'PN'},box:{n:'Kast',pre:'BX'},mat:{n:'Mat',pre:'M'},hoepel:{n:'Hoepel',pre:'HP'},zone:{n:'Doelvak',pre:'ZN'},
 kar:{n:'Ballenkar',pre:'KAR'},korf:{n:'Korf',pre:'KO'},ladder:{n:'Ladder',pre:'LAD'},lint:{n:'Lint',pre:'LINT'}};
// zelfde herkenning als senioren-obj.js (dat bestand is er bij de mini's niet altijd)
function soortMat(p){const n=String(p&&p[0]||'');
 if(/^(PN|KG)\d*$|^KE$/.test(n))return 'pion';if(/^M\d?$/.test(n))return 'mat';if(/^HP\d*$/.test(n))return 'hoepel';if(/^KO\d*$/.test(n))return 'korf';
 if(/^(BX|BOX)\d*$/.test(n))return 'box';if(/^LAD\d*$/.test(n))return 'ladder';if(/^LINT\d*$/.test(n))return 'lint';if(/^(Z|GZ|ZN\d*)$/.test(n))return 'zone';
 if(/^KAR\d*$/.test(n))return 'kar';if(/^KT\d*$/.test(n))return 'kaarten';return null;}
const isMat=p=>!!soortMat(p);

// tekening van materiaal (veld 560x680), zelfde vormen als in de training (senioren-app.js)
function matSvg(k,x,y){
 const t=(tx,c)=>'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="'+(c||'#1d1d1b')+'">'+tx+'</text>';
 switch(k){
  case 'mat':return '<rect x="'+(x-32)+'" y="'+(y-18)+'" width="64" height="36" rx="5" fill="#e2e8f0" fill-opacity=".92" stroke="#1d1d1b" stroke-width="2.5"/>'+t('mat');
  case 'pion':return '<ellipse cx="'+x+'" cy="'+(y+9)+'" rx="13" ry="5" fill="#000" fill-opacity=".28"/><path d="M'+(x-12)+' '+(y+9)+' L'+x+' '+(y-14)+' L'+(x+12)+' '+(y+9)+' Z" fill="#f97316" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round"/><path d="M'+(x-6.5)+' '+(y-1)+' L'+(x+6.5)+' '+(y-1)+' L'+(x+8)+' '+(y+2.5)+' L'+(x-8)+' '+(y+2.5)+' Z" fill="#fff"/>';
  case 'hoepel':return '<circle cx="'+x+'" cy="'+y+'" r="22" fill="none" stroke="#f8fafc" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="22" fill="none" stroke="#e11d48" stroke-width="2" stroke-dasharray="6 6"/>';
  case 'korf':return '<circle cx="'+x+'" cy="'+y+'" r="17" fill="#fb923c" fill-opacity=".25" stroke="#fb923c" stroke-width="4"/><path d="M'+(x-10)+' '+(y-6)+' L'+(x+10)+' '+(y+6)+' M'+(x+10)+' '+(y-6)+' L'+(x-10)+' '+(y+6)+'" stroke="#fb923c" stroke-width="2"/>';
  case 'box':return '<rect x="'+(x-26)+'" y="'+(y-18)+'" width="52" height="36" rx="3" fill="#92400e" stroke="#fde68a" stroke-width="2.5"/>'+t('kast','#fde68a');
  case 'kar':return '<rect x="'+(x-20)+'" y="'+(y-14)+'" width="40" height="28" rx="4" fill="#64748b" stroke="#fff" stroke-width="2"/><circle cx="'+(x-8)+'" cy="'+(y-3)+'" r="6" fill="#fde047"/><circle cx="'+(x+6)+'" cy="'+(y+4)+'" r="6" fill="#fde047"/><circle cx="'+(x+8)+'" cy="'+(y-6)+'" r="5" fill="#fde047"/>';
  case 'ladder':{let r='<rect x="'+(x-22)+'" y="'+(y-90)+'" width="44" height="180" fill="none" stroke="#fde047" stroke-width="3"/>';for(let i=1;i<6;i++)r+='<line x1="'+(x-22)+'" y1="'+(y-90+i*30)+'" x2="'+(x+22)+'" y2="'+(y-90+i*30)+'" stroke="#fde047" stroke-width="3"/>';return r;}
  case 'lint':return '<rect x="'+(x-5)+'" y="'+(y-22)+'" width="10" height="44" rx="3" fill="#e11d48" stroke="#fff" stroke-width="1.5"/>';
  case 'kaarten':return '<rect x="'+(x-12)+'" y="'+(y-16)+'" width="24" height="32" rx="3" fill="#fff" stroke="#1d1d1b" stroke-width="2"/>';
  case 'zone':return '<rect x="'+(x-40)+'" y="'+(y-30)+'" width="80" height="60" rx="6" fill="#fde047" fill-opacity=".22" stroke="#fde047" stroke-width="3" stroke-dasharray="8 5"/>'+t('doel','#fde047');
 }
 return '';
}
// losse tekst op het veld (ook gebruikt door senioren-app.js en eigen.js)
function txSvg(tx){return (Array.isArray(tx)?tx:[]).map(v=>'<text x="'+v[0]+'" y="'+v[1]+'" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" stroke="#14171f" stroke-width="5" stroke-linejoin="round" paint-order="stroke" class="tktx">'+esc(v[2])+'</text>').join('');}

// ---------- van oefening naar pijlen en terug ----------
// Een oefening heeft per speler 4 (oud) of 7 posities en een bal met 5 of 6 punten, op vaste tijden.
// Stap k (1..5) = van positie k-1 naar positie k. Bij 4 posities zijn er 3 loopstappen; de bal heeft er 4.
const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<4;
function uitOefening(o){
 const pl=(o.p||[]).map(p=>({n:p[0],k:p[1],s:p[2][0].slice()})),arr=[];
 // doordraaien tussendoor (o.dna = na welke stap): dat moment is een lege stap in de tijdlijn, die halen we er hier uit
 // aantal plekken per speler: 7 (tot 5 stappen) of meer (stappen + 2) bij een langere oefening
 const LP=Math.max(7,...(o.p||[]).map(p=>Array.isArray(p[2])?p[2].length:0));
 const ds=o.door&&o.dna>=1&&o.dna<LP-2?o.dna+1:0,zd=(a,n)=>ds&&a.length===n?a.filter((v,i)=>i!==ds):a;
 // een looproute die over een paar stappen in dezelfde richting doorgaat (oude tekeningen met tussenpunten) wordt één pijl,
 // met het nummer van de stap waarin de speler aankomt. Niet bij een tekening van het tekenbord zelf (o.tk): daar is elke pijl een eigen stap,
 // en ook niet als er op het tussenpunt een bal aankomt (anders raakt de bal zijn speler kwijt en lijkt er een stap over te slaan)
 const bz=[zd(o.bal||[],LP-1)].concat((Array.isArray(o.eb)?o.eb:[]).map(t=>Array.isArray(t)?zd(t,LP):[])),balOp=(v,k)=>bz.some(t=>t[k]&&same(t[k],v));
 (o.p||[]).forEach(p=>{if(isMat(p))return;const q=zd(p[2],LP),L=Math.min(MAXS,p[2].length>=7?p[2].length-2:q.length-1);let vorige=null;
  for(let k=1;k<=L;k++){if(same(q[k],q[k-1])){vorige=null;continue;}
   const dir=Math.atan2(q[k][1]-q[k-1][1],q[k][0]-q[k-1][0]);
   if(!o.tk&&vorige&&vorige.n===k-1&&!balOp(q[k-1],k-1)&&Math.abs(Math.atan2(Math.sin(dir-vorige.dir),Math.cos(dir-vorige.dir)))<.35){vorige.n=k;vorige.to=q[k].slice();continue;}
   vorige={k:'loop',n:k,w:p[0],to:q[k].slice(),dir};arr.push(vorige);
   // zelf getrokken route (o.lr): tussenpunten voor deze stap; de sleutel is het tijdslot waarin de speler aankomt
   const via=o.lr&&o.lr[p[0]]&&o.lr[p[0]][ds&&k>=ds?k+1:k];if(Array.isArray(via)&&via.length){vorige.via=via.map(v=>v.slice(0,2));vorige.dir=NaN;}}});
 arr.forEach(a=>delete a.dir);
 const b=zd(o.bal||[],LP-1).slice(0,MAXS+1),T={pl,arr,b0:b.length?b[0].slice():null,tx:(o.tx||[]).map(v=>v.slice()),door:!!o.door,dna:o.door&&o.dna||null,nd:Array.isArray(o.nd)?o.nd.slice():[],vo:Array.isArray(o.vo)?o.vo.slice():[]};
 for(let k=1;k<b.length;k++)if(!same(b[k],b[k-1]))arr.push({k:'bal',n:k,to:b[k].slice()});
 // hoort een balpijl bij een speler (de bal gaat naar die speler)? Dan blijft hij aan die speler vast als je de speler versleept
 arr.filter(a=>a.k==='bal').forEach(a=>{const w=pl.find(x=>!isMat([x.n])&&same(posAt(T,x.n,a.n),a.to));if(w)a.sp=w.n;});
 if(T.b0){const w=pl.find(x=>!isMat([x.n])&&same(x.s,T.b0));if(w)T.b0w=w.n;}
 // extra ballen (o.eb): elke bal heeft 7 plekken op de spelertijden; een plek met een derde waarde 1 is een worp (= een balpijl)
 T.xb=[];(Array.isArray(o.eb)?o.eb:[]).slice(0,MAXB-1).forEach(t=>{if(!Array.isArray(t)||t.length<2)return;const q=zd(t,LP),bi=T.xb.length+1;
  const st={b0:q[0].slice(0,2),b0w:null};T.xb.push(st);
  for(let k=1;k<Math.min(q.length,MAXS+1);k++)if(q[k][2]===1&&!same(q[k],q[k-1])){const a={k:'bal',n:k,bi,to:q[k].slice(0,2)};const w=pl.find(x=>!isMat([x.n])&&same(posAt(T,x.n,k),a.to));if(w)a.sp=w.n;arr.push(a);}
  const w=pl.find(x=>!isMat([x.n])&&same(x.s,st.b0));if(w)st.b0w=w.n;});
 return T;
}
function posAt(T,w,k){const p=T.pl.find(x=>x.n===w);if(!p)return [280,340];let v=p.s;
 for(let s=1;s<=k;s++){const a=T.arr.find(x=>x.k==='loop'&&x.w===w&&x.n===s);if(a)v=a.to;}return v;}
const bObj=(T,bi)=>bi?(T.xb||[])[bi-1]:T,bOf=a=>a.bi||0,nBal=T=>1+(T.xb||[]).length;
function ballAt(T,k,bi){bi=bi||0;const o=bObj(T,bi);if(!o)return null;let v=o.b0w?posAt(T,o.b0w,0):o.b0;if(!v)return null;
 for(let s=1;s<=k;s++){const a=T.arr.find(x=>x.k==='bal'&&bOf(x)===bi&&x.n===s);if(a)v=a.sp?posAt(T,a.sp,s):a.to;}return v;}
const maxBal=(T,bi)=>T.arr.filter(a=>a.k==='bal'&&bOf(a)===(bi||0)).reduce((m,a)=>Math.max(m,a.n),0);
const heeftBalIn=(T,w)=>T.b0w===w||(T.xb||[]).some(o=>o.b0w===w);
// groepje: de speler plus iedereen die via een bal met hem samenwerkt (wie de bal heeft en naar wie hij gaat)
function groep(T,w){if(isMat([w]))return [w];const balls=[{o:T,bi:0}].concat((T.xb||[]).map((o,j)=>({o,bi:j+1})));
 const leden=bi=>{const o=bObj(T,bi),m=new Set();if(o&&o.b0w)m.add(o.b0w);T.arr.forEach(a=>{if(a.k==='bal'&&bOf(a)===bi&&a.sp)m.add(a.sp);});return m;};
 const G=new Set([w]);let groei=true;while(groei){groei=false;balls.forEach(b=>{const m=leden(b.bi);if([...m].some(n=>G.has(n)))m.forEach(n=>{if(!G.has(n)){G.add(n);groei=true;}});});}
 return [...G];}
// vloeiend pad door punten (Catmull-Rom als bochten)
function vloeiend(P){if(P.length<3)return 'M'+P.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join(' L');let d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);
 for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;
  d+=' C'+(b[0]+(c[0]-a[0])/6).toFixed(1)+' '+(b[1]+(c[1]-a[1])/6).toFixed(1)+' '+(c[0]-(e[0]-b[0])/6).toFixed(1)+' '+(c[1]-(e[1]-b[1])/6).toFixed(1)+' '+c[0].toFixed(1)+' '+c[1].toFixed(1);}
 return d;}
// lijn vereenvoudigen (Ramer-Douglas-Peucker): alleen de punten die de vorm bepalen blijven over
function rdp(P,eps){if(P.length<3)return P;const a=P[0],b=P[P.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let m=0,mi=0;
 for(let i=1;i<P.length-1;i++){const d=Math.abs((P[i][0]-a[0])*(b[1]-a[1])-(P[i][1]-a[1])*(b[0]-a[0]))/L;if(d>m){m=d;mi=i;}}
 if(m<eps)return [a,b];return rdp(P.slice(0,mi+1),eps).slice(0,-1).concat(rdp(P.slice(mi),eps));}
// punten langs dezelfde vloeiende bocht als op het tekenbord (zodat de speler de bocht volgt in plaats van hoeken te maken)
function glad(P,n){n=n||6;if(P.length<3)return P;const out=[P[0]];
 for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c,c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],c2=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];
  for(let k=1;k<=n;k++){const u=k/n,m=1-u;out.push([m*m*m*b[0]+3*m*m*u*c1[0]+3*m*u*u*c2[0]+u*u*u*c[0],m*m*m*b[1]+3*m*m*u*c1[1]+3*m*u*u*c2[1]+u*u*u*c[1]].map(z=>Math.round(z*10)/10));}}
 return out;}
// tussenpunten (vloeiend) van een route: zonder begin- en eindpunt
const gladVia=(a,via,c)=>glad([a].concat(via,[c])).slice(1,-1);
// route voor de animatie: vs = posities op de tijden tm; R = {index van aankomst: tussenpunten}. Geeft punten en tijden terug,
// met de tussenpunten op een tijd naar rato van de afstand (zo loopt de speler met gelijke snelheid door de bocht)
function route(vs,tm,R){if(!R)return {v:vs,t:tm};const v=[vs[0]],t=[tm[0]];
 for(let i=1;i<vs.length;i++){const via=R[i];if(Array.isArray(via)&&via.length&&i<tm.length){const P=glad([vs[i-1]].concat(via,[vs[i]]));let tot=0;const L=[0];
   for(let j=1;j<P.length;j++){tot+=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);L.push(tot);}
   for(let j=1;j<P.length-1;j++){v.push(P[j]);t.push(tm[i-1]+(tm[i]-tm[i-1])*(tot?L[j]/tot:j/(P.length-1)));}}
  v.push(vs[i]);t.push(tm[i]);}
 return {v,t};}
const lastLoop=(T,w)=>T.arr.filter(a=>a.k==='loop'&&a.w===w).reduce((m,a)=>Math.max(m,a.n),0);
const rnd=v=>[Math.round(v[0]),Math.round(v[1])];
const maxStap=T=>T.arr.reduce((m,a)=>Math.max(m,a.n),0);
// na welke stap wordt er doorgedraaid? null = niet tonen. Tussendoor kan alleen als er nog een lege stap over is (max. 4 stappen).
function doorNa(T){if(!T.door)return null;const N=Math.max(1,maxStap(T));return T.dna&&T.dna<N?T.dna:N;}
// wie draait er door, en in welke volgorde: eerst de zelf gekozen volgorde, dan de rest in de volgorde van neerzetten
// (trainer, tegenstanders, materiaal en spelers die blijven staan doen niet mee). Speler i gaat naar de beginplek van speler i+1, de laatste naar die van de eerste.
const buiten=v=>v[0]<104||v[0]>456||v[1]<34||v[1]>646;
function draaiers(T){return T.pl.filter(p=>!isMat([p.n])&&p.k!==MENS.T.k&&p.k!==MENS.O.k).map(p=>p.n);}
function keten(T){const ok=draaiers(T).filter(n=>!(T.nd||[]).includes(n)),vo=(T.vo||[]).filter(n=>ok.includes(n));return vo.concat(ok.filter(n=>!vo.includes(n)));}
// herhalen: pijlen A nog een keer, 'sh' stappen later. Is de bal dan niet terug waar hij begon (bijv. bij aangooien: de aangooier
// gooit telkens een nieuwe bal), dan komt er een nieuwe bal bij, in de hand van wie de bal toen had. Geeft het aantal nieuwe ballen.
function herhaal(T,A,sh){const map={},M=maxStap(T);let nieuw=0;
 A.slice().sort((a,b)=>a.n-b.n).forEach(a=>{const c=JSON.parse(JSON.stringify(a));c.n=a.n+sh;
  if(a.k==='bal'){const bi=bOf(a);if(map[bi]==null){const v0=ballAt(T,a.n-1,bi),v1=ballAt(T,Math.min(M,a.n-1+sh),bi);
    if(!v0||!v1||same(v0,v1)||nBal(T)>=MAXB)map[bi]=bi;
    else{const w=T.pl.find(p=>!isMat([p.n])&&same(posAt(T,p.n,a.n-1),v0)&&same(posAt(T,p.n,0),v0));T.xb=T.xb||[];T.xb.push(w?{b0:null,b0w:w.n}:{b0:v0.slice(),b0w:null});map[bi]=nBal(T)-1;nieuw++;}}
   if(map[bi])c.bi=map[bi];else delete c.bi;}
  T.arr.push(c);});
 return nieuw;}
function naarOefening(T,o){
 const k=doorNa(T),ds=k?k+1:0,f=t=>!ds||t<ds?t:t-1; // tijdslot t -> stap van de trainer (het doordraai-slot herhaalt stap k)
 // aantal tijdslots: minstens 5 stappen (zoals de gewone oefeningen); meer stappen = langere oefening, plus 1 bij doordraaien tussendoor
 const N0=maxStap(T),SL=Math.max(5,N0+(ds&&k<N0?1:0)),IX=[...Array(SL+2).keys()];
 o.p=T.pl.map(p=>{if(isMat([p.n]))return [p.n,p.k,[0,0,0,0].map(()=>rnd(p.s))];
  return [p.n,p.k,IX.map(t=>rnd(posAt(T,p.n,Math.min(MAXS,f(t)))))];});
 const heeftBal=T.arr.some(a=>a.k==='bal'&&!bOf(a));
 o.bal=!T.b0&&!T.b0w?[]:heeftBal?IX.slice(0,-1).map(t=>rnd(ballAt(T,f(t)))):[rnd(ballAt(T,0))];
 o.door=!!T.door;if(k)o.dna=k;else delete o.dna;
 o.tk=1; // getekend op het tekenbord: elke pijl is een eigen stap (niet samenvoegen bij opnieuw openen)
 // extra ballen: 7 plekken op de spelertijden; een plek waar de bal met een pijl naartoe gaat krijgt een 1 (worp, met boog)
 const eb=[];(T.xb||[]).forEach((st,j)=>{const bi=j+1;if(!st||(!st.b0&&!st.b0w))return;let vorige=null;
  eb.push(IX.map(t=>{const sk=Math.min(MAXS,f(t)),v=rnd(ballAt(T,sk,bi));const w=t>0&&t!==ds&&t<SL+1&&vorige&&!same(v,vorige)&&T.arr.some(a=>a.k==='bal'&&bOf(a)===bi&&a.n===sk);vorige=v;return w?v.concat([1]):v;}));});
 if(eb.length)o.eb=eb;else delete o.eb;
 // zelf getrokken looproutes: {speler: {tijdslot van aankomst: [tussenpunten]}}
 const lr={};T.arr.forEach(a=>{if(a.k!=='loop'||!a.via||!a.via.length)return;(lr[a.w]=lr[a.w]||{})[ds&&a.n>=ds?a.n+1:a.n]=a.via.map(rnd);});
 if(Object.keys(lr).length)o.lr=lr;else delete o.lr;
 // spelers die bij het doordraaien op hun plek blijven (de trainer en tegenstanders blijven altijd staan)
 const nd=(T.nd||[]).filter(n=>T.pl.some(p=>p.n===n));if(T.door&&nd.length)o.nd=nd;else delete o.nd;
 // zelf gekozen volgorde van doordraaien (o.vo); anders de volgorde waarin de spelers zijn neergezet
 const vo=(T.vo||[]).filter(n=>T.pl.some(p=>p.n===n));if(T.door&&vo.length>1)o.vo=vo;else delete o.vo;
 o.tx=T.tx.map(v=>[Math.round(v[0]),Math.round(v[1]),String(v[2]).slice(0,40)]).filter(v=>v[2].trim()).slice(0,12);
 if(!o.tx.length)delete o.tx;
}

// ---------- het tekenbord ----------
let B=null; // {o, T, mini, mode, sel, hist, play, meer, opt}
const CSS=`
#tkb{display:grid;gap:10px;padding:10px 12px 12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){#tkb{grid-template-columns:minmax(0,1fr) 340px;grid-template-areas:'v t';align-items:start;gap:18px;padding:14px 18px}#tkb .tktop{display:none}#tkb .tkv{grid-area:v}#tkb .tkt{grid-area:t}}
#tkb .tkv{position:relative}
#tkb .tkv svg{display:block;width:100%;max-width:min(100%,calc((100dvh - 470px) * 560 / 680));min-width:220px;height:auto;max-height:none!important;margin:0 auto;border-radius:12px;background:#2b303b;touch-action:none;user-select:none;-webkit-user-select:none}
@media(min-width:860px){#tkb .tkv svg{max-width:min(100%,calc((96vh - 110px) * 560 / 680))}}
#tkb .tkh{font-size:12.5px;color:var(--mut);margin:0;min-height:2.6em;line-height:1.35}
#tkb .tkl{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--mut);margin:8px 0 4px}
#tkb .tkr{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:thin}
@media(min-width:860px){#tkb .tkr{flex-wrap:wrap;overflow:visible}}
#tkb .tkr button{flex:none;width:62px;min-height:60px;padding:4px 2px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;line-height:1.1;background:var(--chip);border:1px solid var(--line);color:var(--ink)}
#tkb .tkr button svg{width:30px;height:28px;flex:none;pointer-events:none;background:none!important;border:0;border-radius:0;max-height:none}
#tkb .tkr button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:859px){#tkb .tkr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:visible}#tkb .tkr.t3{grid-template-columns:repeat(3,minmax(0,1fr))}#tkb .tkr button{width:auto;min-width:0;min-height:52px;font-size:11px;padding:3px 1px}#tkb .tkr button svg{width:26px;height:24px}}
#tkb .tkr button.on{background:var(--acc);border-color:var(--acc);color:#1d1d1b;font-weight:800}
#tkb .tkr button.on .ic-l{stroke:#1d1d1b}
#tkb .tks{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:var(--chip);border-radius:12px;padding:8px 10px;margin-top:8px;font-size:13.5px}
#tkb .tks b{margin-right:auto}
#tkb .tks button{padding:6px 10px;font-size:13px;border-radius:9px}
#tkb .tks button.on{background:var(--acc);color:#1d1d1b;border-color:var(--acc);font-weight:800}
#tkb .tks .st{min-width:34px}
#tkb .tks input{flex:1 1 140px;min-width:0;font:inherit;border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--card);color:var(--ink)}
#tkb .tks .weg{color:#d14343}
#tkb .tkp{display:flex;gap:8px;margin-top:10px}
#tkb .tkp button{flex:1;padding:11px 6px;border-radius:12px;font-weight:800;font-size:14px}
#tkb .tkp .y{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}
#tkb.smal{display:flex;flex-direction:column;height:100%;box-sizing:border-box;padding:6px 8px calc(8px + env(safe-area-inset-bottom,0px));gap:6px}
#tkb.smal .tktop .tkp{margin:0}#tkb.smal .tktop .tkp button{padding:8px 4px;font-size:13.5px}
#tkb.smal .tkv{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
#tkb.smal .tkv svg{width:100%;height:100%;max-width:none;min-width:0;max-height:100%!important;border-radius:10px}
#tkb.smal .tkt{flex:none}
#tkb .tkv svg.senv{max-height:none}#tkb.smal .tkv svg.senv{height:100%;max-height:100%!important}
#tkb.smal .tkh{min-height:0;font-size:12px;margin:0 2px 4px}
#tkb.smal .tkr.t4{grid-template-columns:repeat(4,minmax(0,1fr))}
#tkb.smal .tksheet{margin-bottom:6px;max-height:42dvh;overflow:auto}
#tkb.smal .tks{margin:0 0 6px}
#tkb .tkdoor button{padding:6px 9px}
#tkb.smal .tktop .tkp button.on{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}
#tkb .tkstap{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:6px 0 2px}#tkb .tkstap span{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--mut);margin-right:4px}
#tkb .tkstap button{flex:1 0 34px;min-width:34px;max-width:52px;padding:7px 0;border-radius:10px;font-weight:800;font-size:15px;position:relative}
#tkb .tkstap button.tkvlg{flex:0 0 auto;max-width:none;padding:7px 12px;font-size:13.5px;background:var(--acc);color:#1d1d1b;border-color:var(--acc)}
#tkb .tkstap button.vol::after{content:'';position:absolute;left:50%;bottom:3px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--acc)}
#tkb .tkstap button.on{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}#tkb .tkstap button.on.vol::after{background:#1d1d1b}
#tkb.smal .tkstap{margin:0 0 6px}
#tkb .tkstapx{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:2px 0 6px;font-size:12px;color:var(--mut)}#tkb .tkstapx b{color:var(--ink);margin-right:2px}#tkb .tkstapx button{padding:6px 10px;border-radius:9px;font-size:12.5px;font-weight:700}#tkb .tkstapx button.weg{color:#f87171}
#tkb .tkleg{font-size:12px;color:var(--mut);margin:6px 0 0;display:flex;gap:12px;flex-wrap:wrap}
#tkb .tkleg i{display:inline-block;width:22px;height:0;border-top:3px dashed #ffcc00;vertical-align:middle;margin-right:4px}
#tkb .tkleg i.b{border-top:3px solid var(--ink)}
#tkb .tkst-in{width:100%;box-sizing:border-box;font:inherit;font-size:13px;border:1px solid var(--line);border-radius:9px;padding:6px 10px;margin:2px 0 6px;background:var(--card);color:var(--ink)}
#tkb .tkrol{display:inline-flex;gap:3px;align-items:center}
#tkb .tkrol button{padding:4px 7px;font-size:12px;min-width:26px}
`;
function css(){if($('tk_css'))return;const s=document.createElement('style');s.id='tk_css';s.textContent=CSS;document.head.appendChild(s);}

const IC={
 A:k=>'<svg viewBox="0 0 40 40">'+S2().tok(20,20,k==='SV'?'SV':k,MENS[k].k,13,{fs:k==='SV'?9:11})+'</svg>',
 bal:()=>'<svg viewBox="0 0 40 40">'+S2().ball(20,20,10)+'</svg>',
 mat:k=>{const s=matSvg(k,0,0),sc=k==='ladder'?.17:k==='zone'?.38:k==='mat'?.48:.75;return '<svg viewBox="-20 -20 40 40"><g transform="scale('+sc+')">'+s+'</g></svg>';},
 zet:()=>'<svg viewBox="0 0 40 40"><path d="M14 31V14a3 3 0 0 1 6 0v8m0-10a3 3 0 0 1 6 0v10m0-6a3 3 0 0 1 6 0v9c0 6-4 9-9 9h-2c-4 0-6-2-8-5l-4-7a3 3 0 0 1 5-3l2 3" fill="none" class="ic-l" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 loop:()=>'<svg viewBox="0 0 40 40"><path d="M6 32L31 11" fill="none" class="ic-l" stroke="#ffcc00" stroke-width="3.5" stroke-dasharray="6 4"/><path d="M33 9l-10 2l7 7z" fill="#ffcc00" class="ic-f"/></svg>',
 balg:()=>'<svg viewBox="0 0 40 40"><path d="M6 32Q12 6 32 12" fill="none" class="ic-l" stroke="currentColor" stroke-width="3"/><path d="M35 13l-9 4l1 -9z" fill="currentColor"/>'+S2().ball(9,31,5)+'</svg>',
 tekst:()=>'<svg viewBox="0 0 40 40"><text x="20" y="28" text-anchor="middle" font-size="21" font-weight="900" fill="currentColor">Aa</text></svg>',
 plus:()=>'<svg viewBox="0 0 40 40"><path d="M20 8v24M8 20h24" fill="none" class="ic-l" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
 meer:()=>'<svg viewBox="0 0 40 40"><circle cx="10" cy="20" r="3.4" fill="currentColor"/><circle cx="20" cy="20" r="3.4" fill="currentColor"/><circle cx="30" cy="20" r="3.4" fill="currentColor"/></svg>'
};

// B.opt: {mini, veld():svg-string, voorbeeld(o):svg-string, d3(o) (optioneel), klaar()}
function open(host,o,opt){
 css();B={o,T:uitOefening(o),mini:!!opt.mini,mode:'zet',sel:null,hist:[],play:false,meer:false,opt};B.stap=Math.max(1,Math.min(MAXS,maxStap(B.T)||1));
 host.innerHTML='<div id="tkb"><div class="tktop" id="tk_top"></div><div class="tkv" id="tk_v"></div><div class="tkt" id="tk_t"></div></div>';
 teken();
}
function sluit(){B=null;}
function hint(){
 if(B.dk)return 'Tik op de spelers die moeten doordraaien of moeten blijven staan. Klaar? Tik op Klaar met kiezen.';
 if(B.vk)return 'Tik de spelers aan in de volgorde van doordraaien. Nummer 1 gaat naar de plek van 2, 2 naar 3, en de laatste naar de plek van 1. Klaar? Tik op Klaar.';
 if(B.play)return 'Zo speelt de animatie in de training. De nummers zijn de stappen; wat hetzelfde nummer heeft, gebeurt tegelijk.';
 const T=B.T,np=T.pl.filter(p=>!isMat([p.n])).length;
 if(B.mode==='loop'&&B.lw&&B.T.pl.some(p=>p.n===B.lw))return 'Stap '+stapNu()+'. '+B.lw+' is gekozen: trek met je vinger of muis waar '+B.lw+' heen loopt, gewoon ergens op het veld. Langer maken? Trek verder vanaf het lichte bolletje. In de volgende stap verder lopen? Tik op Volgende stap. Andere speler? Tik op die speler.';
 if(B.mode==='loop')return np?'Stap '+stapNu()+'. Tik eerst op een speler en trek dan waar hij heen loopt. Verder lopen in de volgende stap? Tik op Volgende stap en trek opnieuw.':'Zet eerst een speler neer.';
 if(B.mode==='bal'){const bi=B.bi||0,o=bObj(T,bi),wie=nBal(T)>1?'Bal '+(bi+1):'De bal',nog=nBal(T)>1?' Andere bal tekenen? Tik eerst op die bal.':'';if(!o||(!o.b0&&!o.b0w))return 'Tik waar de bal begint, bijvoorbeeld op de trainer.';const n=stapNu(),al=T.arr.some(a=>a.k==='bal'&&bOf(a)===bi&&a.n===n);return 'Stap '+n+'. '+wie+': tik waar hij heen gaat, of op een speler.'+(al?' (De pass van stap '+n+' wordt dan vervangen. Volgende pass? Tik eerst op Volgende stap.)':'')+nog;}
 if(!T.pl.length)return 'Zet spelers en materiaal neer met de knoppen. Daarna kun je alles verslepen.';
 return 'Je tekent in stap '+stapNu()+'. Tik eerst op een speler of de bal en trek dan aan het pijltje ernaast: zo laat je hem lopen of speel je de bal. Alles in dezelfde stap gebeurt tegelijk. Klaar met deze stap? Tik op Volgende stap.';
}
function teken(){if(!B)return;tekenVeld();tekenTools();}
function tekenVeld(){const v=$('tk_v');if(!v)return;
 if(B.play){v.innerHTML=B.opt.voorbeeld(B.o);return;}
 v.innerHTML=svg();}
function svg(drawing){
 const S=S2(),T=B.T,sel=B.sel;const vb=smal()?'40 0 480 680':'0 0 560 680';let s='<svg viewBox="'+vb+'" id="tk_svg" role="application" aria-label="Tekenbord: veld om de oefening te tekenen">'+B.opt.veld();
 s+='<defs>'+['#fff','#ffcc00','#c084fc','#f87171','#2dd4bf'].map(c=>'<marker id="tkm'+c.slice(1)+'" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0L10,5L0,10z" fill="'+c+'"/></marker>').join('')+'</defs>';
 // materiaal
 T.pl.forEach((p,i)=>{const k=soortMat([p.n]);if(!k)return;const on=sel&&sel.t==='o'&&sel.i===i;
  s+='<g data-k="o:'+i+'" style="cursor:grab">'+matSvg(k,p.s[0],p.s[1])+'<circle cx="'+p.s[0]+'" cy="'+p.s[1]+'" r="26" fill="transparent"'+(on?' stroke="#fff" stroke-width="2" stroke-dasharray="4 4"':'')+'/></g>';});
 // pijlen: lopen (stippel in de kleur van de speler) en bal (wit met boog)
 const badges=[];
 T.arr.forEach((a,i)=>{const on=sel&&sel.t==='a'&&sel.i===i;let A,C,d,col;
  if(a.k==='loop'){A=posAt(T,a.w,a.n-1);C=a.to;const p=T.pl.find(x=>x.n===a.w);col=S.bright(p?p.k:'#ffcc00');
   const v1=a.via&&a.via.length?a.via[0]:C,v2=a.via&&a.via.length?a.via[a.via.length-1]:A;
   const L=Math.hypot(C[0]-v2[0],C[1]-v2[1])||1,L1=Math.hypot(v1[0]-A[0],v1[1]-A[1])||1,k=Math.min(.45,22/L),ex=C[0]-(C[0]-v2[0])*k,ey=C[1]-(C[1]-v2[1])*k,sx=A[0]+(v1[0]-A[0])*Math.min(.3,18/L1),sy=A[1]+(v1[1]-A[1])*Math.min(.3,18/L1);
   d=a.via&&a.via.length?vloeiend([[sx,sy]].concat(a.via,[[ex,ey]])):'M'+sx.toFixed(1)+' '+sy.toFixed(1)+' L'+ex.toFixed(1)+' '+ey.toFixed(1);
   const mk=['#ffcc00','#c084fc','#f87171','#2dd4bf'].includes(col)?col.slice(1):'ffcc00';
   s+='<path d="'+d+'"'+(a.n!==stapNu()&&!on?' opacity=".4"':'')+' fill="none" stroke="'+col+'" stroke-width="'+(on?5:4)+'" stroke-dasharray="10 7" stroke-linecap="round" marker-end="url(#tkm'+mk+')"/>';
   const mv=a.via&&a.via.length?a.via[Math.floor((a.via.length-1)/2)]:null;badges.push(mv?[mv[0]+10,mv[1],a.n,i,on]:[(sx+ex)/2+((ey-sy)?10:0),(sy+ey)/2,a.n,i,on]);}
  else{A=ballAt(T,a.n-1,bOf(a))||a.to;C=a.sp?posAt(T,a.sp,a.n):a.to;const L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<6)return;
   const k=Math.min(.4,20/L),ex=C[0]-(C[0]-A[0])*k,ey=C[1]-(C[1]-A[1])*k,bend=L<40?0:Math.min(.18,.07+L/3000),cx=(A[0]+ex)/2+(ey-A[1])*bend,cy=(A[1]+ey)/2-(ex-A[0])*bend;
   d='M'+A[0]+' '+A[1]+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+ex.toFixed(1)+' '+ey.toFixed(1);
   s+='<path d="'+d+'"'+(a.n!==stapNu()&&!on?' opacity=".4"':'')+' fill="none" stroke="#fff" stroke-width="'+(on?4.5:3.5)+'" stroke-linecap="round" marker-end="url(#tkmfff)"/>';
   badges.push([.25*A[0]+.5*cx+.25*ex,.25*A[1]+.5*cy+.25*ey,a.n,i,on]);}
  s+='<path d="'+d+'" fill="none" stroke="transparent" stroke-width="24" data-k="a:'+i+'" style="cursor:pointer"/>';});
 // lichte bolletjes: waar een speler of losse bal naartoe gaat (daar kun je verder tekenen of het eind verslepen)
 T.arr.forEach((a,i)=>{if(a.k==='loop'){const p=T.pl.find(x=>x.n===a.w);if(!p)return;
   s+='<g data-k="g:'+i+'" opacity=".5" style="cursor:grab">'+S.tok(a.to[0],a.to[1],p.n,p.k,15,{fs:10})+'<circle cx="'+a.to[0]+'" cy="'+a.to[1]+'" r="22" fill="transparent"/></g>';}
  else if(a.k==='bal'&&!a.sp&&a.n===stapNu()){s+='<g data-k="be:'+i+'" opacity=".65" style="cursor:grab"><circle cx="'+a.to[0]+'" cy="'+a.to[1]+'" r="8" fill="#fff" stroke="#1d1d1b" stroke-width="2" stroke-dasharray="3 2"/><circle cx="'+a.to[0]+'" cy="'+a.to[1]+'" r="20" fill="transparent"/></g>';}});
 // doordraaien: witte stippelpijlen van elke speler naar de beginplek van de volgende, met het volgnummer
 const toonK=B.opt.door&&T.door&&(B.doorOpen||B.vk),kn=[];
 if(toonK){const K=B.vk?B.vk.slice():keten(T),P=n=>{const p=T.pl.find(x=>x.n===n);return p?p.s:null;};
  K.forEach((n,i)=>{const a=P(n);if(!a)return;kn.push([a,i+1]);if(K.length<2||(B.vk&&i===K.length-1))return;const c=P(K[(i+1)%K.length]);if(!c)return;
   const L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<50)return;const k1=26/L,sx=a[0]+(c[0]-a[0])*k1,sy=a[1]+(c[1]-a[1])*k1,ex=c[0]-(c[0]-a[0])*(30/L),ey=c[1]-(c[1]-a[1])*(30/L),bd=.16,cx=(sx+ex)/2+(ey-sy)*bd,cy=(sy+ey)/2-(ex-sx)*bd;
   s+='<path d="M'+sx.toFixed(1)+' '+sy.toFixed(1)+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+ex.toFixed(1)+' '+ey.toFixed(1)+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round" opacity=".85" marker-end="url(#tkmfff)" pointer-events="none"/>';});}
 // spelers op hun beginplek
 T.pl.forEach((p,i)=>{if(isMat([p.n]))return;const on=sel&&sel.t==='o'&&sel.i===i;
  const licht=toonK&&draaiers(T).includes(p.n)&&(T.nd||[]).includes(p.n);
  s+='<g data-k="o:'+i+'" style="cursor:'+(B.dk?'pointer':'grab')+'"'+(licht?' opacity=".45"':'')+'>'+(on?'<circle cx="'+p.s[0]+'" cy="'+p.s[1]+'" r="28" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"/>':'')+(B.mode==='loop'&&B.lw===p.n?'<circle cx="'+p.s[0]+'" cy="'+p.s[1]+'" r="28" fill="none" stroke="#ffcc00" stroke-width="3" stroke-dasharray="5 4"/>':'')+S.tok(p.s[0],p.s[1],p.n,p.k,18,{fs:11})+'<circle cx="'+p.s[0]+'" cy="'+p.s[1]+'" r="25" fill="transparent"/></g>';
  // greep naast de gekozen speler: trek daaraan om hem te laten lopen (zonder eerst Loopt te kiezen)
  if(on&&B.mode==='zet'){const q=posAt(T,p.n,stapNu()-1),hx=Math.min(540,q[0]+30),hy=Math.max(20,q[1]-30);s+='<g data-k="h:'+i+'" style="cursor:crosshair"><circle cx="'+hx+'" cy="'+hy+'" r="15" fill="#ffcc00" stroke="#1d1d1b" stroke-width="2.5"/><path d="M'+(hx-6)+' '+(hy+6)+'L'+(hx+5)+' '+(hy-5)+'M'+(hx-1)+' '+(hy-6)+'L'+(hx+6)+' '+(hy-6)+'L'+(hx+6)+' '+(hy+1)+'" fill="none" stroke="#1d1d1b" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+hx+'" cy="'+hy+'" r="24" fill="transparent"/></g>';}});
 kn.forEach(([a,n])=>{const x=a[0]-21,y=a[1]-21;s+='<g pointer-events="none"><circle cx="'+x+'" cy="'+y+'" r="10" fill="#fff" stroke="#1d1d1b" stroke-width="2"/><text x="'+x+'" y="'+(y+4.5)+'" text-anchor="middle" font-size="12" font-weight="900" fill="#1d1d1b">'+n+'</text></g>';});
 // tekst
 T.tx.forEach((v,i)=>{const on=sel&&sel.t==='x'&&sel.i===i;s+='<g data-k="x:'+i+'" style="cursor:grab">'+txSvg([v])+'<rect x="'+(v[0]-Math.max(30,String(v[2]).length*6))+'" y="'+(v[1]-20)+'" width="'+(2*Math.max(30,String(v[2]).length*6))+'" height="28" rx="6" fill="transparent"'+(on?' stroke="#fff" stroke-width="2" stroke-dasharray="4 4"':'')+'/></g>';});
 // bal op de beginplek
 // vanaf stap 2 staat de bal waar hij aan het begin van de gekozen stap is (daar vertrekt de volgende pass)
 for(let bi=0;bi<nBal(T);bi++){const K=stapNu()-1,b0=ballAt(T,K,bi),ob=bObj(T,bi);if(!b0)continue;const on=(sel&&sel.t==='b'&&(sel.i||0)===bi)||(B.mode==='bal'&&nBal(T)>1&&(B.bi||0)===bi),
  bijSp=K?T.pl.some(p=>!isMat([p.n])&&same(posAt(T,p.n,K),b0)):!!ob.b0w,o=bijSp?[13,-13]:[0,0];
  s+='<g data-k="b:'+bi+'" style="cursor:grab">'+(on?'<circle cx="'+(b0[0]+o[0])+'" cy="'+(b0[1]+o[1])+'" r="17" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>':'')+S.ball(b0[0]+o[0],b0[1]+o[1],10)+'<circle cx="'+(b0[0]+o[0])+'" cy="'+(b0[1]+o[1])+'" r="18" fill="transparent"/></g>';
  // greep bij de gekozen bal: trek eraan om de bal ergens heen te spelen
  if(sel&&sel.t==='b'&&(sel.i||0)===bi&&B.mode==='zet'){const q=b0,hx=Math.min(540,q[0]+o[0]+28),hy=Math.max(20,q[1]+o[1]-28);s+='<g data-k="j:'+bi+'" style="cursor:crosshair"><circle cx="'+hx+'" cy="'+hy+'" r="15" fill="#fff" stroke="#1d1d1b" stroke-width="2.5"/><path d="M'+(hx-6)+' '+(hy+6)+'Q'+(hx-4)+' '+(hy-6)+' '+(hx+6)+' '+(hy-5)+'M'+(hx+1)+' '+(hy-9)+'L'+(hx+6)+' '+(hy-5)+'L'+(hx+2)+' '+(hy)+'" fill="none" stroke="#1d1d1b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+hx+'" cy="'+hy+'" r="24" fill="transparent"/></g>';}}
 // nummers (stap) bovenop
 // pijlen die precies over elkaar liggen (bijv. na Herhaal) krijgen één label met alle nummers: '1·5'
 const bg=[];badges.forEach(v=>{const o=bg.find(w=>Math.hypot(w[0]-v[0],w[1]-v[1])<6);if(o){o[2]=o[2]+'·'+v[2];if(v[4]){o[3]=v[3];o[4]=true;}}else bg.push(v.slice());});
 bg.forEach(([x,y,n,i,on])=>{const t=String(n),w=t.length<3?0:(t.length-2)*8;s+='<g data-k="a:'+i+'" style="cursor:pointer">'+(w?'<rect x="'+(x-13-w/2).toFixed(1)+'" y="'+(y-13).toFixed(1)+'" width="'+(26+w)+'" height="26" rx="13" fill="#ffd100" stroke="'+(on?'#fff':'#1d1d1b')+'" stroke-width="'+(on?3:2.5)+'"/>':'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(on?15:13)+'" fill="#ffd100" stroke="'+(on?'#fff':'#1d1d1b')+'" stroke-width="'+(on?3:2.5)+'"/>')+'<text x="'+x.toFixed(1)+'" y="'+(y+5.5).toFixed(1)+'" text-anchor="middle" font-size="'+(w?14:16)+'" font-weight="900" fill="#1d1d1b">'+t+'</text></g>';});
 // lijn die je nu aan het trekken bent
 if(drawing)s+='<polyline points="'+drawing[0].map(v=>v.join(',')).join(' ')+'" fill="none" stroke-linejoin="round" stroke="'+drawing[1]+'" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round" opacity=".9"/>';
 return s+'</svg>';
}
function knop(act,ic,n,on,extra){return '<button type="button" class="'+(on?'on':'')+'" onclick="vvwTeken.'+act+'" '+(extra||'')+'>'+ic+'<span>'+n+'</span></button>';}
// telefoon (smal scherm): volledig scherm, veld zo groot mogelijk, knoppen compact onderin
const smal=()=>window.innerWidth<860;
function zetKnoppen(meer){
 return Object.keys(MENS).filter(k=>!(B.mini&&k==='SV')).map(k=>knop("voeg('"+k+"')",IC.A(k),MENS[k].n.replace('Tegenstander','Tegenst.').replace('Spelverdeler','Spelverd.'))).join('')
  +knop("voeg('bal')",IC.bal(),'Bal')+knop("voeg('pion')",IC.mat('pion'),'Pion')+knop("voeg('tekst')",IC.tekst(),'Tekst')
  +(meer?Object.keys(MAT).filter(k=>k!=='pion').map(k=>knop("voeg('"+k+"')",IC.mat(k),MAT[k].n)).join(''):'');}
function doorBalk(){if(!B.opt.door||!B.doorOpen||B.play)return '';const T=B.T,N=Math.max(1,maxStap(T)),k=doorNa(T),kn=(v,n,on)=>'<button type="button" class="'+(on?'on':'')+'" onclick="vvwTeken.door('+v+')">'+n+'</button>';
 let h='<div class="tks tkdoor"><b>Doordraaien</b>'+kn(0,'Niet tonen',!k);
 h+='<span class="note" style="flex-basis:100%;order:-1;font-size:12px;margin:-2px 0 4px">Na een ronde schuift elke speler één plek op: naar de beginplek van de volgende (de witte stippelpijlen met nummers). Wissel erin? Zet een speler buiten het veld neer: bij doordraaien komt hij erin en gaat een ander eruit. Kies na welke stap dat gebeurt, of Niet tonen.</span>';
 for(let i=1;i<=N;i++)h+=kn(i,'Na stap '+i,k===i);
 if(k)h+=B.vk?'<span class="note" style="flex-basis:100%;font-size:12px"><b>Tik de spelers aan in de volgorde van doordraaien</b> ('+B.vk.length+' van '+keten(T).length+'). Nummer 1 gaat naar de plek van 2, 2 naar 3, en de laatste naar de plek van 1.</span><button type="button" class="on" onclick="vvwTeken.volgordeKlaar()">Klaar</button>':'<button type="button" onclick="vvwTeken.volgorde()" title="Tik de spelers aan in de volgorde waarin ze doordraaien">Volgorde kiezen</button>';
 if(k){const D=draaiers(T),nd=(T.nd||[]).filter(n=>D.includes(n)),bu=D.filter(n=>{const p=T.pl.find(x=>x.n===n);return p&&buiten(p.s);}),
   alleBu=bu.length&&nd.length===D.length-bu.length&&bu.every(n=>!nd.includes(n));
  h+='<div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:4px"><b style="margin-right:4px">Wie draait door?</b>'
   +'<button type="button" class="'+(!nd.length&&!B.dk?'on':'')+'" onclick="vvwTeken.wie(\'alle\')">Iedereen</button>'
   +(bu.length?'<button type="button" class="'+(alleBu&&!B.dk?'on':'')+'" onclick="vvwTeken.wie(\'buiten\')" title="Alleen de spelers die buiten het veld staan">Alleen buiten het veld</button>':'')
   +'<button type="button" class="'+(B.dk?'on':'')+'" onclick="vvwTeken.wie(\'kies\')">'+(B.dk?'Klaar met kiezen':'Zelf kiezen')+'</button></div>';
  if(B.dk)h+='<span class="note" style="flex-basis:100%;font-size:12px"><b>Tik op een speler</b> om hem te laten doordraaien of te laten staan. Wie blijft staan is lichter en heeft geen nummer.</span>';}
 if(k)h+='<span class="note" style="flex-basis:100%;font-size:12px">De trainer blijft altijd staan. Moet een speler ook blijven staan? Tik op die speler en kies Blijft staan.</span>';
 return h+'</div>';}
function speelKnoppen(){return '<div class="tkp"><button type="button" onclick="vvwTeken.terug()"'+(B.hist.length&&!B.play?'':' disabled')+'>&#8630; Terug</button>'
  +'<button type="button" class="y" onclick="vvwTeken.speel()">'+(B.play?'&#9632; Stop':'&#9654; Bekijk')+'</button>'
  +(B.play?'<button type="button" onclick="vvwTeken.pauze()">'+(B.pauze?'&#9654; Verder':'&#10074;&#10074; Pauze')+'</button>':'')
  +(B.opt.d3?'<button type="button" onclick="vvwTeken.d3()">3D</button>':'')
  +(!B.play&&B.T.pl.length?'<button type="button" onclick="vvwTeken.spiegel()" title="Spiegel het hele veld links en rechts">&#8644; Spiegel</button>':'')
  +(B.opt.door&&!B.play?'<button type="button" class="'+(B.doorOpen?'on':'')+'" onclick="vvwTeken.doorOpen()" title="Doordraaien: na welke stap, of niet tonen">&#8635; Doordraaien</button>':'')+'</div>';}
// stappenbalk: kies in welke stap je tekent; wat je tekent krijgt dat nummer (alles met hetzelfde nummer gebeurt tegelijk)
const stapNu=()=>Math.max(1,Math.min(MAXS,B.stap||1));
function stapBalk(){const T=B.T,N=stapNu();let h='<div class="tkstap" role="group" aria-label="In welke stap teken je?"><span>Stap</span>';
 const M=Math.min(MAXS,Math.max(5,maxStap(T)+1,N));for(let i=1;i<=M;i++){const heeft=T.arr.some(a=>a.n===i);h+='<button type="button" class="'+(i===N?'on':'')+(heeft?' vol':'')+'" aria-pressed="'+(i===N)+'" onclick="vvwTeken.kiesStap('+i+')" title="'+(heeft?'Stap '+i+' (er gebeurt iets)':'Stap '+i+' (nog leeg)')+'">'+i+'</button>';}
 h+='<button type="button" class="tkvlg" onclick="vvwTeken.kiesStap('+(N+1)+')"'+(N>=MAXS?' disabled':'')+' title="Naar stap '+(N+1)+'">Volgende stap &#8250;</button></div>';
 if(B.opt.stapTekst)h+='<input type="text" class="tkst-in" maxlength="200" placeholder="Uitleg bij stap '+N+' (optioneel)" value="'+esc(B.opt.stapTekst(N))+'" aria-label="Uitleg bij stap '+N+'" oninput="vvwTeken.stapTekst(this.value)">';
 // gekozen stap kopiëren naar het eind, alle stappen herhalen of de stap weghalen
 const M0=maxStap(T);if(T.arr.some(a=>a.n===N))h+='<div class="tkstapx" role="group" aria-label="Stap '+N+'"><b>Stap '+N+'</b>'
  +(M0<MAXS?'<button type="button" onclick="vvwTeken.kopieerStap()" title="Zet hetzelfde nog een keer achteraan, als stap '+(M0+1)+'">Herhaal als stap '+(M0+1)+'</button>':'')
  +(M0>1&&2*M0<=MAXS?'<button type="button" onclick="vvwTeken.herhaalAlles()" title="Stap 1 t/m '+M0+' nog een keer, als stap '+(M0+1)+' t/m '+(2*M0)+'">Herhaal stap 1-'+M0+'</button>':'')
  +'<button type="button" class="weg" onclick="vvwTeken.wisStap()" title="Haal alles in deze stap weg; de stappen erna schuiven op">Verwijder stap</button></div>';
 return h;}
function modusKnoppen(){const m=B.mode;return knop("modus('zet')",IC.zet(),'Verplaats',m==='zet','aria-pressed="'+(m==='zet')+'"')
  +knop("modus('loop')",IC.loop(),'Loopt',m==='loop','aria-pressed="'+(m==='loop')+'"')+knop("modus('bal')",IC.balg(),'Bal gaat',m==='bal','aria-pressed="'+(m==='bal')+'"');}
function tekenTools(){const t=$('tk_t'),top=$('tk_top');if(!t)return;
 $('tkb').classList.toggle('smal',smal());
 if(smal()){
  if(top)top.innerHTML=speelKnoppen();
  let h='<p class="tkh" id="tk_h">'+esc(hint())+'</p>';
  if(!B.play){h+=doorBalk()+selBalk();
   if(B.sheet)h+='<div class="tksheet"><div class="tkr">'+zetKnoppen(B.meer)+knop('meer()',IC.meer(),B.meer?'Minder':'Meer',B.meer)+'</div></div>'; // paneel over het veld: eerst de vaste knoppen, materiaal achter Meer
   h+=stapBalk()+'<div class="tkr t4" role="group" aria-label="Wat doe je op het veld?">'+knop('zetNeer()',IC.plus(),B.sheet?'Sluiten':'Zet neer',B.sheet,'aria-expanded="'+!!B.sheet+'"')+modusKnoppen()+'</div>';}
  t.innerHTML=h;return;}
 if(top)top.innerHTML='';
 let h='<p class="tkh" id="tk_h">'+esc(hint())+'</p>';
 if(!B.play){
  h+=stapBalk()+'<div class="tkl">Zet neer</div><div class="tkr">'+zetKnoppen(false)+knop('meer()',IC.meer(),B.meer?'Minder':'Meer',B.meer)+'</div>';
  if(B.meer)h+='<div class="tkr" style="margin-top:6px">'+Object.keys(MAT).filter(k=>k!=='pion').map(k=>knop("voeg('"+k+"')",IC.mat(k),MAT[k].n)).join('')+'</div>';
  h+='<div class="tkl">Teken</div><div class="tkr t3" role="group" aria-label="Wat doe je op het veld?">'+modusKnoppen()+'</div>';
  h+=selBalk();
 }
 h+=speelKnoppen()+doorBalk()+'<p class="tkleg"><span><i></i>speler loopt</span><span><i class="b"></i>bal gaat</span><span>nummer = stap</span></p>';
 t.innerHTML=h;}
window.addEventListener('resize',()=>{if(B&&$('tkb')&&$('tkb').classList.contains('smal')!==smal())teken();});
function selBalk(){const s=B.sel,T=B.T;if(!s)return '';
 const stapKn=a=>'<span style="display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap">Stap '+[...Array(Math.min(MAXS,Math.max(5,maxStap(T)+1,a.n))).keys()].map(i=>i+1).map(n=>'<button type="button" class="st'+(a.n===n?' on':'')+'" onclick="vvwTeken.stap('+n+')">'+n+'</button>').join('')+'</span>';
 const weg='<button type="button" class="weg" onclick="vvwTeken.weg()">Verwijder</button>';
 if(s.t==='o'){const p=T.pl[s.i];if(!p)return '';const k=soortMat([p.n]);
  // doordraaien: kies per speler of hij meedraait; trainer en tegenstanders blijven altijd staan
  const dr=B.opt.door&&T.door&&!k&&p.k!==MENS.T.k&&p.k!==MENS.O.k,st=dr&&(T.nd||[]).includes(p.n);
  const rk=!k?'<span class="tkrol" title="Wissel rol">'+Object.keys(MENS).filter(m=>!(B.mini&&m==='SV')).map(m=>'<button type="button" class="'+(p.k===MENS[m].k?'on':'')+'" onclick="vvwTeken.rol(\''+m+'\')">'+MENS[m].pre+'</button>').join('')+'</span>':'';
  return '<div class="tks"><b>'+esc(k?MAT[k]?MAT[k].n:k:p.n)+'</b>'+(k?'':'<button type="button" class="on" onclick="vvwTeken.laatLopen()" title="Trek daarna waar deze speler heen loopt">&#10138; Laat lopen</button>')+rk+(dr?'<button type="button" class="'+(st?'':'on')+'" onclick="vvwTeken.nd()" aria-pressed="'+!st+'" title="Draait deze speler mee bij het doordraaien?">&#8635; '+(st?'Blijft staan':'Draait door')+'</button>':'')+(T.pl.length<MAXP?'<button type="button" onclick="vvwTeken.kopie()" title="Zet er nog een neer, met dezelfde looproute en bal">'+(groep(T,p.n).length>1?'Kopieer groepje':'Kopieer')+'</button>':'')+weg+'</div>';}
 if(s.t==='a'){const a=T.arr[s.i];if(!a)return '';return '<div class="tks"><b>'+(a.k==='bal'?'Bal gaat':esc(a.w)+' loopt')+'</b>'+stapKn(a)+weg+'</div>';}
 if(s.t==='x'){const v=T.tx[s.i];if(!v)return '';return '<div class="tks"><input type="text" id="tk_in" maxlength="40" value="'+esc(v[2])+'" aria-label="Tekst op het veld" oninput="vvwTeken.tekst(this.value)">'+weg+'</div>';}
 if(s.t==='b'){const bi=s.i||0,zonder=T.pl.filter(p=>!isMat([p.n])&&p.k!==MENS.T.k&&!heeftBalIn(T,p.n)).length;
  return '<div class="tks"><b>'+(nBal(T)>1?'Bal '+(bi+1):'Bal')+'</b><button type="button" onclick="vvwTeken.balTeken()" title="Teken waar deze bal heen gaat">Teken baan</button>'+(zonder&&nBal(T)<MAXB?'<button type="button" onclick="vvwTeken.iedereen()" title="Elke speler zonder bal krijgt er een (bijvoorbeeld bij serveren)">Iedereen een bal</button>':'')+weg+'<span class="note" style="flex-basis:100%;font-size:12px">Meer ballen? Tik nog eens op Bal bij Zet neer. Verwijder haalt ook de pijlen van deze bal weg.</span></div>';}
 return '';}

// ---------- bewerken ----------
const snap=()=>JSON.stringify({pl:B.T.pl,arr:B.T.arr,b0:B.T.b0,b0w:B.T.b0w||null,xb:B.T.xb||[],tx:B.T.tx,door:B.T.door,dna:B.T.dna,nd:B.T.nd||[],vo:B.T.vo||[]});
function bewaarStap(){B.hist.push(snap());if(B.hist.length>60)B.hist.shift();}
function klaarMet(){naarOefening(B.T,B.o);}
function naam(pre){const has=new Set(B.T.pl.map(p=>p.n));if((pre==='T'||pre==='SV'||pre==='M')&&!has.has(pre))return pre;
 for(let i=1;i<40;i++){const n=pre+i;if(pre==='M'&&i>9)break;if(!has.has(n))return n;}return null;}
function plekVrij(k){const own=k==='O'?[280,170]:k==='T'?[280,600]:MENS[k]?[280,500]:[280,440];
 for(let r=0;r<9;r++)for(let a=0;a<8;a++){const x=own[0]+Math.round(Math.cos(a*.8)*r*48),y=own[1]+Math.round(Math.sin(a*.8)*r*34);
  if(x<40||x>520||y<30||y>650)continue;if(!B.T.pl.some(p=>Math.hypot(p.s[0]-x,p.s[1]-y)<44))return [x,y];}
 return own;}
const api={open,sluit,matSvg,txSvg,isMat,soortMat,route,vloeiend,gladVia,
 voeg(k){if(!B)return;const T=B.T;bewaarStap();
  if(smal())B.sheet=false;
  if(k==='bal'){
   // eerste bal: bij de trainer (of de eerste speler); daarna komt er een bal bij, bij een speler die er nog geen heeft
   if(!T.b0&&!T.b0w){const t=T.pl.find(p=>p.n==='T')||T.pl.find(p=>!isMat([p.n]));if(t){T.b0w=t.n;T.b0=null;}else{T.b0=[280,450];T.b0w=null;}B.bi=0;B.sel={t:'b',i:0};}
   else{if(nBal(T)>=MAXB){B.hist.pop();melding('Maximaal '+MAXB+' ballen');return;}
    const t=T.pl.find(p=>!isMat([p.n])&&p.k!==MENS.T.k&&!heeftBalIn(T,p.n)),st=t?{b0:null,b0w:t.n}:{b0:[280+((nBal(T)*37)%160)-80,450],b0w:null};
    T.xb=T.xb||[];T.xb.push(st);B.bi=nBal(T)-1;B.sel={t:'b',i:B.bi};melding('Bal '+nBal(T)+' erbij'+(t?' bij '+t.n:''));}
   B.mode='zet';klaarMet();teken();return;}
  if(k==='tekst'){T.tx.push([280,330+(T.tx.length%5)*26,'Tekst']);B.sel={t:'x',i:T.tx.length-1};B.mode='zet';teken();const i=$('tk_in');if(i){i.focus();i.select();}return;}
  if(T.pl.length>=MAXP){B.hist.pop();melding('Maximaal '+MAXP+' spelers en materiaal');return;}
  const pre=MENS[k]?MENS[k].pre:MAT[k].pre,n=naam(pre);if(!n){B.hist.pop();melding('Er staan er al genoeg van');return;}
  const v=plekVrij(k);T.pl.push({n,k:MENS[k]?MENS[k].k:'#fb923c',s:v});B.sel={t:'o',i:T.pl.length-1};B.mode='zet';
  // telefoon: lijst met materiaal weer dicht en het veld in beeld, zodat je ziet waar het staat
  if(smal()){B.meer=false;B.sheet=false;}klaarMet();teken();if(window.innerWidth<860){const v2=$('tk_v');if(v2)v2.scrollIntoView({block:'nearest',behavior:'smooth'});}},
 meer(){if(!B)return;B.meer=!B.meer;tekenTools();},
 zetNeer(){if(!B)return;B.sheet=!B.sheet;B.sel=null;B.doorOpen=false;teken();},
 doorOpen(){if(!B)return;B.doorOpen=!B.doorOpen;B.vk=null;B.dk=false;B.sheet=false;B.sel=null;teken();},
 door(k){if(!B)return;bewaarStap();const T=B.T;if(!k){B.vk=null;B.dk=false;}if(!k){T.door=false;T.dna=null;}else{T.door=true;T.dna=k;}klaarMet();teken();
  melding(k?'Doordraaien na stap '+k:'Doordraaien wordt niet getoond');},
 kopie(){if(!B||!B.sel||B.sel.t!=='o')return;const T=B.T,p0=T.pl[B.sel.i];if(!p0)return;
  const G=groep(T,p0.n);if(T.pl.length+G.length>MAXP){melding('Maximaal '+MAXP+' spelers en materiaal');return;}
  // ballen die helemaal bij dit groepje horen (begin en alle pijlen binnen het groepje)
  const bis=[];for(let bi=0;bi<nBal(T);bi++){const o=bObj(T,bi);if(!o||(!o.b0&&!o.b0w))continue;const ar=T.arr.filter(a=>a.k==='bal'&&bOf(a)===bi);
   if(o.b0w&&G.includes(o.b0w)&&ar.every(a=>!a.sp||G.includes(a.sp)))bis.push(bi);}
  if(nBal(T)+bis.length>MAXB){melding('Maximaal '+MAXB+' ballen');return;}
  // alle punten van het groepje, om een plek ernaast te vinden
  const pts=[];G.forEach(n=>{const q=T.pl.find(x=>x.n===n);pts.push(q.s);T.arr.forEach(a=>{if(a.k==='loop'&&a.w===n)pts.push(a.to);});});
  bis.forEach(bi=>T.arr.forEach(a=>{if(a.k==='bal'&&bOf(a)===bi&&!a.sp)pts.push(a.to);}));
  const xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),bw=x1-x0+70,bh=y1-y0+60;
  const kan=(dx,dy)=>x0+dx>=30&&x1+dx<=530&&y0+dy>=25&&y1+dy<=655;
  const opties=[[bw,0],[-bw,0],[0,bh],[0,-bh],[60,0],[-60,0],[0,60],[0,-60]],[dx,dy]=opties.find(([a,b])=>kan(a,b))||[40,40];
  const sch=v=>[Math.max(20,Math.min(540,v[0]+dx)),Math.max(15,Math.min(665,v[1]+dy))];
  bewaarStap();const map={};
  G.forEach(n=>{const q=T.pl.find(x=>x.n===n),mk=Object.keys(MENS).find(k=>MENS[k].k===q.k),mt=soortMat([n]);
   const pre=mt?(MAT[mt]||{pre:'PN'}).pre:mk?MENS[mk].pre:'A',nn=naam(pre==='T'||pre==='SV'?pre:pre)||null;if(!nn)return;map[n]=nn;T.pl.push({n:nn,k:q.k,s:sch(q.s)});
   if((T.nd||[]).includes(n))T.nd.push(nn);});
  T.arr.filter(a=>a.k==='loop'&&map[a.w]).forEach(a=>T.arr.push(Object.assign({k:'loop',n:a.n,w:map[a.w],to:sch(a.to)},a.via?{via:a.via.map(sch)}:{})));
  T.xb=T.xb||[];bis.forEach(bi=>{const o=bObj(T,bi),nb=nBal(T);T.xb.push({b0:o.b0w?null:sch(o.b0),b0w:o.b0w?map[o.b0w]||null:null});
   T.arr.filter(a=>a.k==='bal'&&bOf(a)===bi).forEach(a=>{const c={k:'bal',n:a.n,bi:nb,to:sch(a.to)};if(a.sp&&map[a.sp])c.sp=map[a.sp];T.arr.push(c);});});
  B.sel={t:'o',i:T.pl.findIndex(x=>x.n===map[p0.n])};klaarMet();teken();
  melding(G.length>1?'Groepje gekopieerd ('+G.length+' spelers'+(bis.length?', '+bis.length+(bis.length>1?' ballen':' bal'):'')+')':p0.n+' gekopieerd');},
 balTeken(){if(!B)return;B.bi=B.sel&&B.sel.t==='b'?(B.sel.i||0):(B.bi||0);B.mode='bal';B.sel=null;teken();},
 iedereen(){if(!B)return;const T=B.T;bewaarStap();T.xb=T.xb||[];let n=0;
  T.pl.forEach(p=>{if(isMat([p.n])||p.k===MENS.T.k||heeftBalIn(T,p.n)||nBal(T)>=MAXB)return;if(!T.b0&&!T.b0w){T.b0w=p.n;T.b0=null;}else T.xb.push({b0:null,b0w:p.n});n++;});
  B.sel=null;klaarMet();teken();melding(n?n+(n===1?' bal':' ballen')+' erbij: iedere speler heeft nu een bal':'Iedere speler heeft al een bal');},
 nd(){if(!B||!B.sel||B.sel.t!=='o')return;const T=B.T,p=T.pl[B.sel.i];if(!p)return;bewaarStap();T.nd=T.nd||[];const i=T.nd.indexOf(p.n);if(i>=0)T.nd.splice(i,1);else T.nd.push(p.n);klaarMet();teken();
  melding(i>=0?p.n+' draait door':p.n+' blijft staan bij het doordraaien');},
 volgorde(){if(!B)return;B.dk=false;B.vk=[];B.sel=null;B.mode='zet';B.doorOpen=true;teken();},
 volgordeKlaar(){if(!B||!B.vk)return;const T=B.T,v=B.vk;B.vk=null;if(v.length>1){bewaarStap();T.vo=v.slice();klaarMet();melding('Volgorde van doordraaien bewaard');}teken();},
 // stappen kopiëren en herhalen: dezelfde pijlen nog een keer, achteraan. Stond doordraaien na de laatste stap, dan blijft dat zo.
 wie(m){if(!B)return;const T=B.T,D=draaiers(T);B.vk=null;if(m==='kies'){B.dk=!B.dk;B.sel=null;B.mode='zet';teken();return;}
  bewaarStap();B.dk=false;if(m==='alle')T.nd=(T.nd||[]).filter(n=>!D.includes(n));
  else if(m==='buiten')T.nd=D.filter(n=>{const p=T.pl.find(x=>x.n===n);return p&&!buiten(p.s);});
  klaarMet();teken();melding(m==='alle'?'Iedereen draait door':'Alleen de spelers buiten het veld draaien door');},
 kopieerStap(){if(!B)return;const T=B.T,N=stapNu(),A=T.arr.filter(a=>a.n===N),M=maxStap(T);if(!A.length){melding('In stap '+N+' gebeurt nog niets');return;}
  if(M+1>MAXS){melding('Maximaal '+MAXS+' stappen');return;}bewaarStap();const nb=herhaal(T,A,M+1-N);
  if(T.door&&T.dna===M)T.dna=M+1;B.stap=M+1;B.sel=null;klaarMet();teken();melding('Stap '+N+' herhaald als stap '+(M+1)+(nb?' (met '+(nb>1?nb+' nieuwe ballen':'een nieuwe bal')+')':''));},
 herhaalAlles(){if(!B)return;const T=B.T,M=maxStap(T);if(!M)return;if(2*M>MAXS){melding('Maximaal '+MAXS+' stappen');return;}bewaarStap();
  const nb=herhaal(T,T.arr.slice(),M);
  if(T.door&&T.dna===M)T.dna=2*M;B.stap=M+1;B.sel=null;klaarMet();teken();melding('Stap 1 t/m '+M+' herhaald als stap '+(M+1)+' t/m '+(2*M)+(nb?' (met '+(nb>1?nb+' nieuwe ballen':'een nieuwe bal')+')':''));},
 wisStap(){if(!B)return;const T=B.T,N=stapNu();if(!T.arr.some(a=>a.n===N))return;bewaarStap();T.arr=T.arr.filter(a=>a.n!==N);T.arr.forEach(a=>{if(a.n>N)a.n--;});
  if(T.dna&&T.dna>N)T.dna--;if(T.dna&&T.dna>Math.max(1,maxStap(T)))T.dna=Math.max(1,maxStap(T));B.stap=Math.max(1,Math.min(N,maxStap(T)+1));B.sel=null;klaarMet();teken();melding('Stap '+N+' verwijderd');},
 kiesStap(n){if(!B)return;B.stap=Math.max(1,Math.min(MAXS,n));B.sel&&B.sel.t==='a'&&(B.sel=null);teken();},
 modus(m){if(!B)return;B.mode=m;B.sel=null;if(m!=='loop')B.lw=null;teken();},
 // speler kiezen en dan laten lopen: daarna kun je overal op het veld de route trekken
 laatLopen(){if(!B||!B.sel||B.sel.t!=='o')return;const p=B.T.pl[B.sel.i];if(!p||isMat([p.n]))return;B.lw=p.n;B.mode='loop';B.sel=null;teken();},
 stap(n){if(!B||!B.sel||B.sel.t!=='a')return;const T=B.T,a=T.arr[B.sel.i];if(!a||a.n===n)return;bewaarStap();
  // zelfde soort pijl al op die stap (bal, of dezelfde speler)? Dan ruilen ze van stap
  const b=T.arr.find(x=>x!==a&&x.k===a.k&&x.n===n&&(a.k==='bal'?bOf(x)===bOf(a):x.w===a.w));if(b)b.n=a.n;a.n=n;klaarMet();teken();},
 weg(){if(!B||!B.sel)return;const T=B.T,s=B.sel;bewaarStap();
  if(s.t==='o'){const p=T.pl[s.i];if(p){T.pl.splice(s.i,1);T.arr=T.arr.filter(a=>a.w!==p.n);T.arr.forEach(a=>{if(a.sp===p.n){a.to=a.to||[280,340];delete a.sp;}});[T].concat(T.xb||[]).forEach(o=>{if(o.b0w===p.n){o.b0=p.s.slice();o.b0w=null;}});}}
  else if(s.t==='a')T.arr.splice(s.i,1);
  else if(s.t==='x')T.tx.splice(s.i,1);
  else if(s.t==='b'){const bi=s.i||0,L=[{b0:T.b0,b0w:T.b0w}].concat(T.xb||[]);L.splice(bi,1);
   T.arr=T.arr.filter(a=>!(a.k==='bal'&&bOf(a)===bi));T.arr.forEach(a=>{if(a.k==='bal'&&bOf(a)>bi){a.bi=bOf(a)-1;if(!a.bi)delete a.bi;}});
   const e=L.shift()||{b0:null,b0w:null};T.b0=e.b0;T.b0w=e.b0w;T.xb=L;B.bi=0;}
  B.sel=null;B.stap=Math.max(1,Math.min(stapNu(),maxStap(T)+1));klaarMet();teken();},
 tekst(v){if(!B||!B.sel||B.sel.t!=='x')return;const x=B.T.tx[B.sel.i];if(!x)return;x[2]=String(v).slice(0,40);klaarMet();tekenVeld();},
 stapTekst(v){if(!B||!B.opt.zetStapTekst)return;B.opt.zetStapTekst(stapNu(),v);},
 rol(m){if(!B||!B.sel||B.sel.t!=='o'||!MENS[m])return;const T=B.T,p=T.pl[B.sel.i];if(!p||isMat([p.n])||p.k===MENS[m].k)return;
  const nn=naam(MENS[m].pre);if(!nn){melding('Er staan er al genoeg van');return;}bewaarStap();const oud=p.n;p.n=nn;p.k=MENS[m].k;
  T.arr.forEach(a=>{if(a.w===oud)a.w=nn;if(a.sp===oud)a.sp=nn;});
  [T].concat(T.xb||[]).forEach(o=>{if(o.b0w===oud)o.b0w=nn;});
  T.nd=(T.nd||[]).map(x=>x===oud?nn:x);T.vo=(T.vo||[]).map(x=>x===oud?nn:x);
  if(B.lw===oud)B.lw=nn;klaarMet();teken();},
 spiegel(){if(!B||!B.T.pl.length)return;bewaarStap();const T=B.T,sx=v=>{if(Array.isArray(v))v[0]=560-v[0];};
  T.pl.forEach(p=>sx(p.s));T.arr.forEach(a=>{sx(a.to);if(Array.isArray(a.via))a.via.forEach(sx);});
  [T].concat(T.xb||[]).forEach(o=>{if(o.b0)sx(o.b0);});T.tx.forEach(sx);
  klaarMet();teken();melding('Veld gespiegeld');},
 terug(){if(!B||!B.hist.length)return;const h=JSON.parse(B.hist.pop());Object.assign(B.T,h);B.sel=null;B.stap=Math.max(1,Math.min(stapNu(),maxStap(B.T)+1));klaarMet();teken();},
 speel(){if(!B)return;B.play=!B.play;B.pauze=false;B.sel=null;klaarMet();teken();},
 pauze(){if(!B||!B.play)return;B.pauze=!B.pauze;const sv=$('tk_v')&&$('tk_v').querySelector('svg');
  if(sv){try{if(B.pauze&&sv.pauseAnimations)sv.pauseAnimations();else if(!B.pauze&&sv.unpauseAnimations)sv.unpauseAnimations();}catch(e){}}tekenTools();},
 d3(){if(!B||!B.opt.d3)return;klaarMet();B.opt.d3(B.o);},
 // voor de test en de schermafdrukken
 _staat:()=>B&&{T:B.T,o:B.o}
};
window.vvwTeken=api;

// ---------- slepen, pijlen trekken en tikken ----------
let DR=null;
function pt(e){const sv=$('tk_svg');const m=sv&&sv.getScreenCTM();if(!m)return [0,0];const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const r=p.matrixTransform(m.inverse());
 const x0=smal()?52:12,x1=smal()?508:548;return [Math.round(Math.max(x0,Math.min(x1,r.x))),Math.round(Math.max(12,Math.min(668,r.y)))];}
function doel(e){const g=e.target&&e.target.closest&&e.target.closest('[data-k]');if(!g)return null;const [t,i]=g.dataset.k.split(':');return {t,i:i==null?-1:+i};}
document.addEventListener('pointerdown',e=>{
 if(!B||B.play||!e.target.closest||!e.target.closest('#tk_svg'))return;if(e.pointerType==='mouse'&&e.button!==0)return;
 const T=B.T,d=doel(e),v=pt(e);e.preventDefault();
 // volgorde van doordraaien kiezen: tik de spelers aan
 if(B.dk){const p=d&&d.t==='o'&&T.pl[d.i];if(p&&draaiers(T).includes(p.n)){bewaarStap();T.nd=T.nd||[];const i=T.nd.indexOf(p.n);if(i>=0)T.nd.splice(i,1);else T.nd.push(p.n);klaarMet();teken();melding(i>=0?p.n+' draait door':p.n+' blijft staan');}return;}
 if(B.vk){const p=d&&d.t==='o'&&T.pl[d.i];if(p&&keten(T).includes(p.n)&&!B.vk.includes(p.n)){B.vk.push(p.n);if(B.vk.length>=keten(T).length)api.volgordeKlaar();else teken();}return;}
 if(d&&d.t==='j'){B.bi=d.i>0?d.i:0;DR={bal:true,id:e.pointerId,v,greep:true};return;}
 if(d&&d.t==='b'&&stapNu()>1&&B.mode!=='bal'){B.bi=d.i>0?d.i:0;DR={bal:true,id:e.pointerId,v,greep:true,tik:true};return;}
 if(d&&d.t==='h'&&T.pl[d.i]){const w=T.pl[d.i].n,k=stapNu()-1;B.lw=w;DR={loop:true,w,k,n:k+1,id:e.pointerId,v:posAt(T,w,k),cur:v,pad:[posAt(T,w,k)],hp:v};return;}
 if(B.mode==='bal'){if(d&&d.t==='b'&&(d.i>0?d.i:0)!==(B.bi||0)){B.bi=d.i>0?d.i:0;melding('Bal '+(B.bi+1)+' gekozen');teken();return;}DR={bal:true,id:e.pointerId,v};return;}
 if(B.mode==='loop'){
  if(d&&d.t==='o'&&T.pl[d.i]&&!isMat([T.pl[d.i].n])){const w=T.pl[d.i].n,k=stapNu()-1;if(B.lw!==w){B.lw=w;tekenTools();}DR={loop:true,w,k,n:k+1,id:e.pointerId,v:posAt(T,w,k),cur:v,pad:[posAt(T,w,k)]};return;}
  if(d&&d.t==='g'&&T.arr[d.i]){const a=T.arr[d.i],k=stapNu()-1;B.lw=a.w;
   if(a.n===k+1){DR={loop:true,w:a.w,k,n:k+1,ext:d.i,id:e.pointerId,v:a.to.slice(),cur:v,pad:[a.to.slice()]};return;}
   const s0=posAt(T,a.w,k);DR={loop:true,w:a.w,k,n:k+1,id:e.pointerId,v:s0,cur:v,pad:[s0]};return;}
  if(d&&d.t==='a'){B.sel={t:'a',i:d.i};teken();return;}
  // gekozen speler: de route begint bij de speler, ook als je ergens anders op het veld begint te trekken
  if(B.lw&&T.pl.some(p=>p.n===B.lw)){const w=B.lw,k=stapNu()-1,s0=posAt(T,w,k);DR={loop:true,w,k,n:k+1,id:e.pointerId,v:s0,cur:v,pad:Math.hypot(v[0]-s0[0],v[1]-s0[1])>30?[s0,v]:[s0]};return;}
  melding('Tik eerst op een speler, en trek dan waar hij heen loopt');return;}
 // verplaatsen
 if(!d){if(B.sel){B.sel=null;teken();}return;}
 if(d.t==='a'){B.sel={t:'a',i:d.i};teken();return;}
 DR={mv:d,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
},{passive:false});
document.addEventListener('pointermove',e=>{const d=DR;if(!d||!B||e.pointerId!==d.id)return;e.preventDefault();const T=B.T,v=pt(e);
 if(d.loop){d.cur=v;const l=d.pad[d.pad.length-1];if(d.hp&&Math.hypot(v[0]-d.hp[0],v[1]-d.hp[1])<45){}else if(Math.hypot(v[0]-l[0],v[1]-l[1])>=6){d.hp=null;d.pad.push(v);}const p=T.pl.find(x=>x.n===d.w);$('tk_v').innerHTML=svg([d.pad.concat([v]),S2().bright(p?p.k:'#ffcc00')]);return;}
 if(d.bal){if(d.greep){const q=ballAt(T,stapNu()-1,B.bi||0)||d.v;$('tk_v').innerHTML=svg([[q,v],'#fff']);}return;}
 if(!d.moved){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.moved=true;bewaarStap();}
 const m=d.mv;
 if(m.t==='o'&&T.pl[m.i])T.pl[m.i].s=v;
 else if(m.t==='g'&&T.arr[m.i])T.arr[m.i].to=v;
 else if(m.t==='be'&&T.arr[m.i]){T.arr[m.i].to=v;delete T.arr[m.i].sp;}
 else if(m.t==='x'&&T.tx[m.i]){T.tx[m.i][0]=v[0];T.tx[m.i][1]=v[1];}
 else if(m.t==='b'){const o=bObj(T,m.i>0?m.i:0);if(o){o.b0=v;o.b0w=null;}}
 tekenVeld();},{passive:false});
function los(e){const d=DR;if(!d||e.pointerId!==d.id)return;DR=null;if(!B)return;const T=B.T;
 if(d.loop){const v=d.cur||d.v;
  if(Math.hypot(v[0]-d.v[0],v[1]-d.v[1])<20){tekenVeld();return;}
  const n=d.n||d.k+1;
  if(n>MAXS){melding('Maximaal '+MAXS+' stappen');tekenVeld();return;}
  let pad=d.pad;const ea=d.ext!=null?T.arr[d.ext]:null;if(ea&&ea.k==='loop'&&ea.w===d.w&&ea.n===n)pad=[posAt(T,d.w,n-1)].concat(ea.via||[],[ea.to],d.pad.slice(1));
  bewaarStap();T.arr=T.arr.filter(a=>!(a.k==='loop'&&a.w===d.w&&a.n===n));const na={k:'loop',n,w:d.w,to:v};
  // zelf getrokken bocht of omweg: de punten die de vorm bepalen worden tussenpunten; een (bijna) rechte lijn blijft recht
  const vorm=rdp(pad.concat([v]),12);const s0=vorm[0],via=vorm.slice(1,-1).filter(q=>Math.hypot(q[0]-s0[0],q[1]-s0[1])>38&&Math.hypot(q[0]-v[0],q[1]-v[1])>25);if(via.length)na.via=via.slice(0,12).map(rnd);T.arr.push(na);
  B.sel=B.mode==='zet'?{t:'o',i:T.pl.findIndex(p=>p.n===d.w)}:null;klaarMet();teken();return;}
 if(d.bal){const v=pt(e);if(d.greep&&Math.hypot(v[0]-d.v[0],v[1]-d.v[1])<20){if(d.tik){B.sel={t:'b',i:B.bi||0};teken();}else tekenVeld();return;}
  // speler dichtbij? Dan gaat de bal naar die speler (op de plek waar hij in die stap staat)
  const bij=k=>{let best=null,bd=38;T.pl.forEach(p=>{if(isMat([p.n]))return;const q=posAt(T,p.n,k),dd=Math.hypot(q[0]-v[0],q[1]-v[1]);if(dd<bd){bd=dd;best=p.n;}});return best;};
  const bi=Math.min(B.bi||0,nBal(T)-1),ob=bObj(T,bi);
  if(!ob.b0&&!ob.b0w){bewaarStap();const w=bij(0);if(w)ob.b0w=w;else ob.b0=v;klaarMet();teken();return;}
  // vaste stappen (wens Yannick 09-12): de pass komt altijd in de gekozen stap; de stap gaat niet vanzelf verder.
  // Ging deze bal in deze stap al ergens heen, dan wordt die pass vervangen (Terug zet hem terug).
  const n=stapNu(),oud=T.arr.findIndex(a=>a.k==='bal'&&bOf(a)===bi&&a.n===n);
  bewaarStap();if(oud>=0)T.arr.splice(oud,1);const w=bij(n),a={k:'bal',n,to:w?posAt(T,w,n).slice():v};if(bi)a.bi=bi;if(w)a.sp=w;T.arr.push(a);B.sel={t:'b',i:bi};klaarMet();teken();
  melding((oud>=0?'Pass in stap '+n+' vervangen':'Stap '+n+': bal naar '+(w||'die plek'))+'. Volgende actie? Tik eerst op Volgende stap.');return;}
 if(!d.moved){const m=d.mv;if(m.t==='b')B.bi=m.i>0?m.i:0;B.sel=(m.t==='g'||m.t==='be')?{t:'a',i:m.i}:{t:m.t,i:m.i};teken();if(m.t==='x'){const i=$('tk_in');if(i)i.focus();}return;}
 if(d.mv&&d.mv.t==='be'&&T.arr[d.mv.i]){const a=T.arr[d.mv.i];let best=null,bd=38;T.pl.forEach(p=>{if(isMat([p.n]))return;const q=posAt(T,p.n,a.n),dd=Math.hypot(q[0]-a.to[0],q[1]-a.to[1]);if(dd<bd){bd=dd;best=p.n;}});if(best){a.sp=best;a.to=posAt(T,best,a.n).slice();}}
 klaarMet();teken();}
document.addEventListener('pointerup',los);document.addEventListener('pointercancel',los);
})();
