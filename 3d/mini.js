// Leest de animatie van een mini-oefening rechtstreeks uit de SVG (scenes.js, minis-script.js), zonder de klok van de tekening aan te raken.
// Elk bewegend onderdeel wordt uitgerekend uit zijn animateTransform/animateMotion/animate. Zo is vooraf bekend waar iedereen heen gaat en
// kunnen de voetstappen en vangbewegingen kloppen. Uitkomst: een model met een vaste rondeduur, net als de andere modellen in 3d.js.
const num=s=>(s||'').split(/[\s,]+/).filter(Boolean).map(Number),sec=s=>parseFloat(s)||0;
const M=(a=1,b=0,c=0,d=1,e=0,f=0)=>[a,b,c,d,e,f],maal=(p,q)=>[p[0]*q[0]+p[2]*q[1],p[1]*q[0]+p[3]*q[1],p[0]*q[2]+p[2]*q[3],p[1]*q[2]+p[3]*q[3],p[0]*q[4]+p[2]*q[5]+p[4],p[1]*q[4]+p[3]*q[5]+p[5]];
function trf(t){let m=M();for(const q of (t||'').matchAll(/(\w+)\(([^)]*)\)/g)){const v=num(q[2]);m=maal(m,soort(q[1],v));}return m;}
function soort(n,v){if(n==='translate')return M(1,0,0,1,v[0]||0,v[1]||0);if(n==='scale')return M(v[0],0,0,v.length>1?v[1]:v[0]);
 if(n==='rotate'){const a=v[0]*Math.PI/180,c=Math.cos(a),s=Math.sin(a),r=M(c,s,-s,c);return v.length>2?maal(maal(M(1,0,0,1,v[1],v[2]),r),M(1,0,0,1,-v[1],-v[2])):r;}return M();}
const fase=(a,t)=>t<a.b?null:((t-a.b)%a.d)/a.d;
function tussen(K,V,u,disc){let i=0;if(disc){while(i<K.length-1&&u>=K[i+1])i++;return V[i];}while(i<K.length-2&&u>K[i+1])i++;const a=V[i],b=V[Math.min(V.length-1,i+1)],s=K[i+1]-K[i],w=s>0?Math.max(0,Math.min(1,(u-K[i])/s)):1;return a.map((x,k)=>x+((b[k]==null?x:b[k])-x)*w);}
const tijden=a=>({d:sec(a.getAttribute('dur'))||1,b:sec(a.getAttribute('begin'))});
function lees(a){const v=(a.getAttribute('values')||'').split(';').filter(s=>s.trim()).map(num),k=a.getAttribute('keyTimes'),n=v.length;
 return {...tijden(a),v,k:k?k.split(';').map(Number):v.map((_,i)=>n>1?i/(n-1):0),disc:a.getAttribute('calcMode')==='discrete'};}
function baan(a){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',a.getAttribute('path')||'M0 0');const L=p.getTotalLength(),n=Math.max(2,Math.min(160,Math.ceil(L/1.5))),P=[];for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);P.push([q.x,q.y]);}
 const kt=a.getAttribute('keyTimes'),kp=a.getAttribute('keyPoints');return {...tijden(a),P,n,kt:kt&&kp?kt.split(';').map(Number):null,kp:kp?kp.split(';').map(x=>[+x]):null};}
// één onderdeel: keten van groepen tot aan de svg, elk met zijn vaste transform en zijn animaties
export function volger(el,x,y,svg,ds){
 const keten=[];for(let e=el;e&&e!==svg;e=e.parentNode){const q={m:trf(e.getAttribute('transform')),t:[],b:null,o:[],op:e.hasAttribute('opacity')?+e.getAttribute('opacity'):1};
  for(const c of e.children){const n=c.nodeName;if(n==='animateTransform'){const a=lees(c);a.s=c.getAttribute('type');a.som=c.getAttribute('additive')==='sum';q.t.push(a);ds.push(a);}
   else if(n==='animateMotion'){q.b=baan(c);ds.push(q.b);}else if(n==='animate'&&c.getAttribute('attributeName')==='opacity'){const a=lees(c);q.o.push(a);ds.push(a);}}
  keten.unshift(q);}
 const rA=el.nodeName==='circle'&&[...el.children].find(c=>c.nodeName==='animate'&&c.getAttribute('attributeName')==='r'),ra=rA?lees(rA):null,r0=+el.getAttribute('r')||0;if(ra)ds.push(ra);
 return {op:t=>{let o=1;for(const q of keten){let v=q.op;for(const a of q.o){const u=fase(a,t);if(u!=null)v=tussen(a.k,a.v,u,a.disc)[0];}o*=v;}return o;},
  r:t=>{if(!ra)return r0;const u=fase(ra,t);return u==null?r0:tussen(ra.k,ra.v,u,ra.disc)[0];},
  plek:t=>{let m=M();for(const q of keten){
    if(q.b){const u=fase(q.b,t);if(u!=null){const w=q.b.kt?tussen(q.b.kt,q.b.kp,u)[0]:u,z=w*q.b.n,i=Math.min(q.b.n-1,Math.floor(z)),a=q.b.P[i],b=q.b.P[i+1];m=maal(m,M(1,0,0,1,a[0]+(b[0]-a[0])*(z-i),a[1]+(b[1]-a[1])*(z-i)));}}
    let b=q.m;for(const a of q.t){const u=fase(a,t);if(u==null)continue;const k=soort(a.s,tussen(a.k,a.v,u,a.disc));b=a.som?maal(b,k):k;}m=maal(m,b);}
   return {x:m[0]*x+m[2]*y+m[4],y:m[1]*x+m[3]*y+m[5],s:Math.hypot(m[0],m[1]),r:Math.atan2(m[1],m[0])};}};}
const ggd=(a,b)=>b<1?a:ggd(b,a%b);
// duur van één ronde: het kleinste gemeenschappelijke veelvoud van alle animaties, anders een vast stuk dat aan het eind terugloopt
function ronde(ds){const D=[...new Set(ds.map(d=>Math.round(d.d*20)))].filter(x=>x>0);if(!D.length)return {T:8,rond:true};let k=D[0];for(const d of D){k=k*d/ggd(k,d);if(k>28*20)return {T:20,rond:false};}
 let T=k/20;while(T<4)T+=k/20;return {T,rond:true};}
// m = het model uit miniModel (3d.js); elk item en elke bal heeft .svg={el,x,y}
export function miniVast(m,svg,naarM){
 const ds=[],I=m.items.map(it=>({it,v:it.svg?volger(it.svg.el,it.svg.x,it.svg.y,svg,ds):null})),B=m.balls.map(b=>({b,v:volger(b.svg.el,b.svg.x,b.svg.y,svg,ds)}));
 const {T,rond}=ronde(ds),begin=Math.max(0,...ds.map(d=>d.b)),t0=Math.ceil(begin/T-1e-6)*T,n=Math.ceil(T*30);
 // draaiboeken springen in de laatste 3% terug naar het begin: daar houden we de laatste stand vast en beginnen we gewoon opnieuw
 const knip=rond&&ds.some(a=>a.k&&a.d>=T-.01&&a.k.length>2&&Math.abs(a.k[a.k.length-2]-.97)<.002)?.969:1;
 const maak=(f,lerp)=>{const P=[];for(let i=0;i<=n;i++)P.push(f(t0+T*Math.min(knip,i/n)));
  if(!rond)for(let i=0,k=Math.round(30*1.2);i<=k;i++){const j=n-k+i,w=(i/k)**2*(3-2*i/k);if(P[j]&&P[0])P[j]=lerp(P[j],P[0],w);}return P;};
 const mix=(a,b,w)=>a.map((x,i)=>x+(b[i]-x)*w),op=(P,f)=>{const z=Math.max(0,Math.min(1,f))*n,i=Math.min(n-1,Math.floor(z)),a=P[i],b=P[i+1];return a&&b?mix(a,b,z-i):a;};
 const items=I.map(({it,v})=>{if(!v)return it;const beweegt=it.kind==='player'||ds.length;if(!beweegt)return it;
  const P=maak(t=>{const q=v.plek(t),p=naarM(q.x,q.y);return [p[0],p[1],it.lift?Math.max(0,q.s-1)/.35*.45:0,it.tilt&&Math.abs(q.r)>.02?q.r:0];},mix);
  const o={...it,pos:f=>{const p=op(P,f);return [p[0],p[1]];}};if(it.lift&&P.some(p=>p[2]>.01))o.lift=f=>op(P,f)[2];else delete o.lift;if(it.tilt&&P.some(p=>p[3]))o.tilt=f=>op(P,f)[3];else delete o.tilt;return o;});
 const balls=B.map(({b,v})=>{const P=maak(t=>{if(v.op(t)<.5)return null;const q=v.plek(t),r=v.r(t),p=naarM(q.x,q.y);return [p[0],r,p[1]];},mix);return {...b,rondje:P,n};});
 const caps=[...svg.querySelectorAll('text.mcap')].map(e=>({t:e.textContent,v:volger(e,0,0,svg,[])}));
 const stapTekst=f=>{const c=caps.find(c=>c.v.op(t0+f*T)>.5);return c?c.t:'';};return {...m,items,balls,dur:T,t0,tick:null,seek:null,release:null,stapTekst,cap:stapTekst};
}
