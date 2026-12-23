// kerst.js – kerstjasje (december 2026): sneeuw en een lichtsnoer in de banner op Home, een kerstmuts op het logo en
// op de bal van het welkomstscherm. Stopt vanzelf: na TOT (Nederlandse datum) doet dit bestand niets meer.
// Alles hangt aan de klasse "kerst" op <html>; opmaak staat hier en niet in app.css, zodat het in één keer weg kan
// (dit bestand, de regel in index.html en vvwKerst in home.js).
// Zuinig: alleen lagen die schuiven (transform) of oplichten (opacity), geen canvas en geen timer per vlok.
// Kleuren van de lampjes = de kleuren van de bal in het clublogo. Geen gloed (afspraak: strakke uitstraling).
(function(){
'use strict';
const TOT='2027-01-01'; // laatste dag
const root=document.documentElement;
const vandaag=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});
const aan=()=>vandaag()<=TOT;
window.vvwKerst={
 // in de banner op Home (home.js, heldBlok): sneeuw, lichtsnoer en de muts op het grote logo
 held:()=>aan()?'<div class="ks-held" aria-hidden="true"><i class="ks-s ks-s1"></i><i class="ks-s ks-s2"></i><i class="ks-s ks-s3"></i><i class="ks-d"></i><i class="ks-l"></i><i class="ks-l ks-la"></i><i class="ks-l ks-lb"></i></div>':'',
 muts:()=>aan()?'<i class="ks-muts" aria-hidden="true"></i>':'',
 // achter de datum
 wens:()=>!aan()?'':vandaag()==='2027-01-01'?', gelukkig nieuwjaar!':', fijne feestdagen!'
};
if(!aan())return;
root.classList.add('kerst');

const uri=(w,h,s)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>')+'")';
// sneeuw: per laag een tegel met vaste, onregelmatige plekken; de tegel schuift precies één hoogte en sluit dus naadloos aan
function vlokken(w,h,n,r0,r1,zaad){let z=zaad,s='';const rnd=()=>(z=(z*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){const r=r0+rnd()*(r1-r0);s+='<circle cx="'+(r+rnd()*(w-2*r)).toFixed(1)+'" cy="'+(r+(i+rnd())*(h-2*r)/n).toFixed(1)+'" r="'+r.toFixed(2)+'"/>';}
 return uri(w,h,'<g fill="#fff">'+s+'</g>');}
// lichtsnoer: één boog met vier lampjes, herhaalt over de breedte
const B=160,LAMP=[[20,'#ffd100'],[60,'#ef3340'],[100,'#fff'],[140,'#3d9bff']];
const boog=x=>3+13*(1-Math.pow((x-B/2)/(B/2),2));
const lamp=(i,op)=>{const [x,k]=LAMP[i],y=boog(x);
 return '<g transform="rotate('+((B/2-x)*-.12).toFixed(1)+' '+x+' '+y.toFixed(1)+')"><path d="M'+x+' '+(y+5).toFixed(1)+'c4 2.5 5 8 0 12.5c-5-4.5-4-10 0-12.5z" fill="'+k+'" opacity="'+op+'"/><rect x="'+(x-2.2)+'" y="'+(y-.5).toFixed(1)+'" width="4.4" height="6" rx="1" fill="#2f6b3c"/></g>';};
const SNOER=uri(B,40,'<path d="M0 3Q'+B/2+' 29 '+B+' 3" fill="none" stroke="#2f6b3c" stroke-width="1.8"/>'+[0,1,2,3].map(i=>lamp(i,.35)).join(''));
const LA=uri(B,40,lamp(0,1)+lamp(2,1)),LB=uri(B,40,lamp(1,1)+lamp(3,1));
const MUTS=uri(64,50,'<path d="M8 39C10 17 24 4 39 6c10 1.3 16 9 17 19l-5 2c-2-5-5-7-8-7 4 6 6 12 6 19z" fill="#d81e2c"/><path d="M43 20c4 6 6 12 6 19H38c1-8 1-14-1-20 2-.6 4-.3 6 1z" fill="#a91420"/><rect x="3" y="35" width="51" height="12" rx="6" fill="#fff"/><circle cx="54" cy="28" r="6.5" fill="#fff"/>');

// Liggende sneeuw (1.73.2): per plek op ware breedte getekend, dus zonder herhaling. Per beeldpunt licht van linksboven,
// blauwe schaduw naar onderen en een fijne korrel. Eén keer per breedte, daarna is het een gewoon plaatje.
const ruis=z=>{const T=new Float32Array(512);let q=z;for(let i=0;i<512;i++){q=(q*16807)%2147483647;T[i]=q/2147483647;}
 const v=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),t=(a,b)=>T[(a+b*57)&511];
  return (t(i,j)*(1-u)+t(i+1,j)*u)*(1-w)+(t(i,j+1)*(1-u)+t(i+1,j+1)*u)*w;};return v;};
const glad=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
function teken(naam,w,h,maak){const d=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d),c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d');if(!g)return;const im=g.createImageData(W,H),D=im.data;
 for(let i=0;i<W;i++){const kol=maak(i/d);for(let j=0;j<H;j++){const p=kol(j/d,i,j);if(!p)continue;const k=(j*W+i)*4;D[k]=p[0];D[k+1]=p[1];D[k+2]=p[2];D[k+3]=p[3]*255;}}
 g.putImageData(im,0,0);root.style.setProperty(naam,'url('+c.toDataURL()+')');}
// kleur van sneeuw: l=1 vol in het licht, l=0 diep in de schaduw
const DIEP=[126,150,182],LICHT=[252,254,255];
const kleur=(l,a)=>{l=Math.min(1,Math.max(0,l));return [0,1,2].map(i=>DIEP[i]+(LICHT[i]-DIEP[i])*l).concat(a);};
// hoop sneeuw op de bovenkant van een kaart of balk (r = ronding van de hoek); loopt aan de zijkanten dun uit
const BOVEN=22;
function hoop(naam,w,r,dik,zaad){const n=ruis(zaad);
 const rand=x=>{const q=Math.min(x,w-x);return BOVEN+(q<r?r-Math.sqrt(Math.max(0,r*r-(r-q)*(r-q))):0);};
 const uit=x=>{const q=Math.min(x,w-x);return glad(r*.3,r*.3+58,q);};
 const top=x=>rand(x)-uit(x)*dik*(.42+.62*n(x/74,1)+.16*n(x/21,5));
 const onder=x=>rand(x)+uit(x)*(1+3.4*n(x/38,9)+1.4*n(x/13,3));
 teken(naam,w,48,x=>{const t=top(x),o=onder(x),hel=(top(x+3)-top(x-3))/6,vol=uit(x);if(vol<=0)return ()=>null;
  return (y,i,j)=>{const a=glad(t-.6,t+.6,y)*(1-glad(o-.8,o+.8,y));
   if(a<=0)return y>o&&y<o+7?[30,48,76,.2*vol*(1-(y-o)/7)]:null;
   const q=(y-t)/Math.max(4,o-t);
   return kleur(1.02-.62*Math.pow(q,2)-hel*.55*(1-q)+(n(x/9,y/5)-.5)*.1+(n(i*1.7,j*1.7)-.5)*.07,a);};});}
// sneeuwduin onderaan de banner: drie ruggen achter elkaar, de achterste het donkerst
const DH=110;
function duin(naam,w,hoog){
 const L=[[.98,150,31,.42],[.72,210,67,.66],[.44,290,113,1]].map(([k,br,z,l])=>{const n=ruis(z);
  return {l,n,top:x=>DH-hoog*(k*(.45+.75*n(x/br,2))+.07*n(x/38,7)+.16*Math.pow(Math.abs(x/w-.5)*2,3))};});
 teken(naam,w,DH,x=>{const T=L.map(q=>[q.top(x),(q.top(x+4)-q.top(x-4))/8]);
  return (y,i,j)=>{let k=2;while(k>=0&&y<T[k][0]-.6)k--;if(k<0)return null;
   const [t,hel]=T[k],q=L[k],d=y-t;
   const c=kleur(q.l*(1.02-.5*glad(0,hoog*.95,d))-hel*.9*(1-glad(0,40,d))+.12*(1-glad(0,3,d))+(q.n(x/26,y/9)-.5)*.09+(q.n(i*1.7,j*1.7)-.5)*.06,1);
   const a=glad(-.6,.6,d);if(a<1){const v=k&&y>=T[k-1][0]?kleur(L[k-1].l*.8,1):null;if(v)return [0,1,2].map(m=>v[m]+(c[m]-v[m])*a).concat(1);c[3]=a;}
   return c;};});}
const gehad={};
// na het tekenen van Home (home.js) en bij een andere schermbreedte; tekent alleen als de breedte echt anders is
function leg(){if(!root.classList.contains('kerst'))return;
 const doe=(sel,naam,f)=>{const e=document.querySelector(sel),w=e?Math.round(e.getBoundingClientRect().width):0;if(!w||gehad[naam]===w)return;gehad[naam]=w;f(naam,w,parseFloat(getComputedStyle(e).borderTopLeftRadius)||0);};
 doe('#v_home .nl-held','--ks-duin',(n,w)=>duin(n,w,w>700?54:46));
 doe('#v_home .nl-spot','--ks-spot',(n,w,r)=>hoop(n,w,r,17,211));
 if(matchMedia('(max-width:700px)').matches)doe('header .tabs','--ks-balk',(n,w,r)=>hoop(n,w,r,13,389));}
let wacht=0;const straks=()=>{clearTimeout(wacht);wacht=setTimeout(leg,120);};
window.vvwKerst.leg=straks;addEventListener('load',straks);addEventListener('resize',straks);

const st=document.createElement('style');st.id='ksCss';
st.textContent=`
.ks-held{display:none}
.kerst .ks-held{display:block;position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.ks-s{position:absolute;left:-24px;right:-24px;bottom:0;will-change:transform}
.ks-s1{top:-260px;background:${vlokken(230,260,18,.7,1.3,41)};opacity:.55;animation:ks-val1 17s linear infinite,ks-waai 7s ease-in-out infinite alternate}
.ks-s2{top:-340px;background:${vlokken(310,340,12,1.5,2.3,977)};opacity:.75;animation:ks-val2 12s linear infinite,ks-waai 5.5s ease-in-out -2s infinite alternate}
.ks-s3{top:-460px;background:${vlokken(430,460,7,2.8,3.8,5503)};opacity:.9;animation:ks-val3 9s linear infinite,ks-waai 4.5s ease-in-out -1s infinite alternate}
@keyframes ks-waai{from{translate:-20px 0}to{translate:20px 0}}
@keyframes ks-val1{to{transform:translate3d(0,260px,0)}}
@keyframes ks-val2{to{transform:translate3d(0,340px,0)}}
@keyframes ks-val3{to{transform:translate3d(0,460px,0)}}
.ks-d{position:absolute;left:0;right:0;bottom:0;height:110px;background:var(--ks-duin,none) 0 100%/100% 110px no-repeat}
.kerst .nl-spot::after{content:"";position:absolute;left:-1px;right:-1px;top:-23px;height:48px;background:var(--ks-spot,none) 0 0/100% 48px no-repeat;pointer-events:none}
@media (max-width:700px){.kerst header .tabs::before{content:"";position:absolute;left:-1px;right:-1px;top:-23px;height:48px;background:var(--ks-balk,none) 0 0/100% 48px no-repeat;pointer-events:none}
.nl-top:has(>.nl-spot) .ks-d{display:none}}
.ks-l{position:absolute;left:0;right:0;top:env(safe-area-inset-top,0px);height:40px;background:${SNOER} 50% 0/160px 40px repeat-x}
.ks-la{background-image:${LA};animation:ks-aan 2.8s ease-in-out infinite}
.ks-lb{background-image:${LB};animation:ks-aan 2.8s ease-in-out -1.4s infinite}
@keyframes ks-aan{0%,40%{opacity:1}55%,85%{opacity:0}100%{opacity:1}}
.ks-muts{display:none}
.kerst .ks-muts{display:block;position:absolute;width:var(--ks-b);height:calc(var(--ks-b)*.78);background:${MUTS} 0 0/100% 100% no-repeat;transform-origin:45% 90%;transform:rotate(12deg);animation:ks-wieg 5s ease-in-out infinite;pointer-events:none}
@keyframes ks-wieg{0%,100%{transform:rotate(9deg)}50%{transform:rotate(15deg)}}
.nl-held-t>.ks-muts{--ks-b:52px;left:69px;top:-27px}
@media (max-width:999px){.nl-held-t>.ks-muts{--ks-b:42px;left:55px;top:-22px}}
@media (max-width:700px){.kerst .nl-held-t>.ks-muts{display:none}}
.kerst #spl .sp-bal::after{content:"";position:absolute;left:34px;top:-50px;width:92px;height:72px;background:${MUTS} 0 0/100% 100% no-repeat;transform:rotate(12deg)}
.kerst #spl::before,.kerst #spl::after{content:"";position:absolute;left:0;right:0;bottom:0;z-index:1}
.kerst #spl::before{top:-340px;background:${vlokken(310,340,16,2,3.4,977)};animation:ks-val2 6s linear infinite}
.kerst #spl::after{top:-460px;background:${vlokken(430,460,9,4,6,5503)};animation:ks-val3 5s linear infinite}
@media (prefers-reduced-motion:reduce){.ks-s,.kerst #spl::before,.kerst #spl::after{display:none}.ks-la,.ks-lb,.kerst .ks-muts{animation:none}}
@media print{.kerst .ks-held,.kerst .ks-muts,.kerst .nl-spot::after{display:none!important}}
`;
document.head.appendChild(st);

// muts op het logo in de kop: los van de kop-opmaak, op de gemeten plek van het logo
function kop(){const hd=document.querySelector('header'),lg=hd&&hd.querySelector('.logo');if(!lg)return;
 const m=document.createElement('i');m.className='ks-muts noprint';m.setAttribute('aria-hidden','true');hd.appendChild(m);
 const zet=()=>{const a=lg.getBoundingClientRect(),h=hd.getBoundingClientRect();if(!a.width)return;
  m.style.setProperty('--ks-b',(a.width*.43).toFixed(1)+'px');m.style.left=(a.left-h.left+a.width*.575).toFixed(1)+'px';m.style.top=(a.top-h.top-a.height*.33).toFixed(1)+'px';};
 zet();addEventListener('load',zet);if(window.ResizeObserver){const ro=new ResizeObserver(zet);ro.observe(hd);ro.observe(lg);}else addEventListener('resize',zet);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kop);else kop();
// app blijft dagen openstaan: bij terugkomen na de laatste dag alles weg
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!aan())root.classList.remove('kerst');});
})();
