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

// liggende sneeuw: een duin onderaan de banner en een randje dat over de bovenkant van de onderbalk en de kaarten hangt.
// In het licht thema is het randje ijsblauw, anders valt het weg op de witte kaarten.
const DUIN=uri(420,44,'<path d="M0 20C50 4 100 6 150 18S250 34 300 20 380 8 420 20V44H0z" fill="#b9cbdd"/><path d="M0 30C40 38 80 20 130 22S220 40 270 34 370 18 420 30V44H0z" fill="#fff"/>');
const hang='V8C146 8 146 13 137 13S128 9 119 9 111 15 101 15 92 9 82 9 73 12 65 12 57 8 48 8 40 16 29 16 19 9 11 9 5 8 0 8z';
const rand=(k,o)=>uri(150,18,'<path d="M0 0H150'+hang+'" fill="'+o+'" transform="translate(0 1.8)"/><path d="M0 0H150'+hang+'" fill="'+k+'"/>');
const RAND=rand('#fff','#b9cbdd'),RANDL=rand('#dbe8f4','#9fb8cf');

const st=document.createElement('style');st.id='ksCss';
st.textContent=`
.kerst{--ks-rand:${RAND}}
.kerst[data-theme="light"]{--ks-rand:${RANDL}}
@media (prefers-color-scheme:light){.kerst:not([data-theme]){--ks-rand:${RANDL}}}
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
.ks-d{position:absolute;left:0;right:0;bottom:-1px;height:44px;background:${DUIN} 0 100%/420px 44px repeat-x;transform-origin:50% 100%;animation:ks-groei 2.6s .6s cubic-bezier(.2,.7,.2,1) both}
@keyframes ks-groei{from{transform:scaleY(0)}}
.kerst .nl-spot::after,.kerst #v_home .card:not(.hm-lijst)::before{content:"";position:absolute;inset:auto;top:-7px;left:20px;right:20px;width:auto;height:18px;z-index:2;border-radius:8px 8px 9px 9px;background:var(--ks-rand) 0 0/150px 18px repeat-x;box-shadow:none;opacity:1;transform:none;pointer-events:none}
@media (max-width:700px){.kerst header .tabs::before{content:"";position:absolute;top:-8px;left:22px;right:22px;height:18px;border-radius:8px 8px 9px 9px;background:var(--ks-rand) -40px 0/150px 18px repeat-x;pointer-events:none}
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
@media (prefers-reduced-motion:reduce){.ks-s,.kerst #spl::before,.kerst #spl::after{display:none}.ks-la,.ks-lb,.ks-d,.kerst .ks-muts{animation:none}}
@media print{.kerst .ks-held,.kerst .ks-muts,.kerst .card::before,.kerst .nl-spot::after{display:none!important}}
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
