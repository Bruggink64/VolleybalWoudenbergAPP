// minis-script.js – eigen animatie per mini-oefening (28-11-2026).
// Voor oefeningen waarbij het algemene sjabloon (scenes.js) niet duidelijk liet zien wat de bedoeling is, staat hier
// per oefening een klein draaiboek: wie waar staat, waar de bal heen gaat en wat er per stap gebeurt.
//
// Draaiboek (SCRIPTS[id]):
//   T   duur van één ronde in seconden (standaard 2 s per stap)
//   p   spelers: [label, rol, posities]  rol a = team A (donker), b = team B (rood), t = trainer, w = wissel, s = spelverdeler
//       posities: één [u,v] (blijft staan) of één [u,v] per stap. u = 0..1 over de lengte (net op .5), v = 0..1 over de breedte.
//   b   bal per stap: label van een speler (bal is bij die speler), [u,v] (op die plek), of null (geen bal)
//   b2, b3, b4  optioneel een tweede, derde en vierde bal (zelfde vorm als b)
//   bk  soort bal: throw (boog), roll (over de grond), bounce (met stuit), high (hoge boog)
//   o   materiaal: [soort, u, v]  (hoepel, pylon, mat, kast, korf, bank, kar, doel, stoel, muur)
//       of ['vak', u, v, tekst, breedte, hoogte] voor een vak op de vloer (krijt, doelzone); maat .001 = alleen de tekst (ook 🎀 lintje, 🎈 ballon)
//       of ['bal', u, v] / ['grootbal', u, v] voor een bal die stil ligt
//   mo  materiaal dat meebeweegt: [soort, [[u,v] per stap]]  (ook 'bal' voor extra gewone ballen en 'grootbal')
//   cap tekst per stap (onder het veld), stap k hoort bij de beweging van stand k-1 naar stand k
//   net true/false (standaard true)
// De laatste stand blijft even staan en springt dan terug naar de eerste, zodat de animatie rond loopt.
(function(){
'use strict';
const S=window.__scn;if(!S)return;
const {player,obj,mball,tl,C,n2,n3}=S;
const COL={a:C.teamA,b:C.teamB,t:C.trainer,w:C.wissel,s:C.setter};
const BAL={grootbal:'<circle r="6.5" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/>',bal:'<circle r="2.8" fill="'+C.ball+'" stroke="'+C.ballS+'" stroke-width="1"/>'};
const SCRIPTS=window.MINI_SCRIPTS=window.MINI_SCRIPTS||{};

window.miniScript=function(F,spec){
 const s=spec.s;if(!s)return '';
 const P=F.P,K=Math.max(2,...s.p.map(p=>Array.isArray(p[2][0])?p[2].length:1),(s.b||[]).length,(s.b2||[]).length);
 const T=s.T||Math.max(4,(K)*1.9);
 // stand k op tijd k/K; de laatste stand blijft staan tot 0,97 en springt dan snel terug naar stand 0
 const times=[];for(let k=0;k<K;k++)times.push(k/K);times.push(.97,1);const loop=a=>a.concat([a[a.length-1],a[0]]);
 const posOf=p=>{const q=p[2];const a=Array.isArray(q[0])?q:[q];return Array.from({length:K},(_,k)=>P(...a[Math.min(k,a.length-1)]));};
 const pos={};s.p.forEach(p=>{pos[p[0]]=posOf(p);});
 let o='';
 // materiaal
 (s.o||[]).forEach(q=>{const [x,y]=P(q[1],q[2]);
  if(q[0]==='vak'){const w=(q[4]||.16)*F.cw,h=(q[5]||.3)*F.ch;o+='<rect x="'+n2(x-w/2)+'" y="'+n2(y-h/2)+'" width="'+n2(w)+'" height="'+n2(h)+'" fill="#fde047" fill-opacity=".12" stroke="#fde047" stroke-width="1" stroke-dasharray="3 2"/>'+(q[3]?'<text x="'+n2(x)+'" y="'+n2(y+3)+'" text-anchor="middle" font-size="9" font-weight="900" fill="#fde047" fill-opacity=".85">'+q[3]+'</text>':'');}
  else if(q[0]==='muur')o+='<rect x="'+n2(x-3)+'" y="'+n2(F.top-6)+'" width="6" height="'+n2(F.ch+12)+'" fill="'+C.muur+'"/>';
  else o+=BAL[q[0]]?'<g transform="translate('+n2(x)+' '+n2(y)+')">'+BAL[q[0]]+'</g>':obj(q[0],x,y);});
 // materiaal dat beweegt: [soort, [[u,v] per stap]] (bijv. een rollende hoepel of de grote bal)
 (s.mo||[]).forEach(q=>{const a=q[1].map(v=>P(v[0],v[1]));while(a.length<K)a.push(a[a.length-1]);
  const g=BAL[q[0]]||obj(q[0],0,0);
  o+='<g transform="translate('+n2(a[0][0])+' '+n2(a[0][1])+')">'+tl(loop(a),times,T,0)+g+'</g>';});
 // looproutes: dunne witte lijn met pijlpunt (alleen voor wie beweegt)
 const mk='ms'+Math.random().toString(36).slice(2,7);
 o+='<defs><marker id="'+mk+'r" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fff" fill-opacity=".75"/></marker>'
  +'<marker id="'+mk+'b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fde047"/></marker></defs>';
 s.p.forEach(p=>{const q=pos[p[0]];const pts=q.filter((v,i)=>!i||Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1])>1.5);
  if(pts.length<2)return;
  const z=pts[pts.length-1],y=pts[pts.length-2],L=Math.hypot(z[0]-y[0],z[1]-y[1])||1,k=Math.min(L*.5,6)/L,end=[z[0]-(z[0]-y[0])*k,z[1]-(z[1]-y[1])*k];
  o+='<polyline points="'+pts.slice(0,-1).concat([end]).map(v=>n2(v[0])+','+n2(v[1])).join(' ')+'" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.1" stroke-linejoin="round" marker-end="url(#'+mk+'r)"/>';});
 // baan van de bal: gele stippellijn per worp, fel tijdens die stap (b en eventueel een tweede bal b2)
 const ballOf=list=>k=>{const x=(list||[])[k];if(x==null)return null;if(typeof x==='string'){const q=pos[x];return q?[q[k][0]+3.5,q[k][1]-3.5]:null;}return P(x[0],x[1]);};
 const Bs=[s.b,s.b2,s.b3,s.b4].filter(Boolean).map(l=>Array.from({length:K},(_,k)=>ballOf(l)(k)));
 Bs.forEach(B=>{for(let k=1;k<K;k++){const a=B[k-1],c=B[k];if(!a||!c||Math.hypot(c[0]-a[0],c[1]-a[1])<4)continue;
  const L=Math.hypot(c[0]-a[0],c[1]-a[1]),h=s.bk==='roll'?0:Math.min(s.bk==='high'?22:14,L*.18),cx=(a[0]+c[0])/2,cy=(a[1]+c[1])/2-h,kk=Math.min(5,L/3)/L,ex=c[0]-(c[0]-a[0])*kk,ey=c[1]-(c[1]-a[1])*kk;
  const t0=times[k-1],t1=times[k];
  o+='<path d="M'+n2(a[0])+' '+n2(a[1])+' Q'+n2(cx)+' '+n2(cy)+' '+n2(ex)+' '+n2(ey)+'" fill="none" stroke="#fde047" stroke-width="1.3" stroke-dasharray="1.2 2.6" stroke-linecap="round" marker-end="url(#'+mk+'b)" opacity=".35"><animate attributeName="opacity" calcMode="discrete" values="'+(t0?'.35;1;.35':'1;.35')+'" keyTimes="'+(t0?'0;'+n3(t0)+';'+n3(t1):'0;'+n3(t1))+'" dur="'+n2(T)+'s" repeatCount="indefinite"/></path>';}});
 // spelers met letter
 s.p.forEach(p=>{const q=pos[p[0]],moves=q.some((v,i)=>i&&(v[0]!==q[0][0]||v[1]!==q[0][1]));
  const lab=p[0]&&!/^_/.test(p[0])?'<text y="-6.5" text-anchor="middle" font-size="6.2" font-weight="900" fill="#fff" stroke="#14171f" stroke-width="1.6" paint-order="stroke">'+p[0]+'</text>':'';
  o+=player(q[0][0],q[0][1],COL[p[1]]||C.teamA,(moves?tl(loop(q),times,T,0):'')+lab);});
 // bal(len)
 Bs.forEach(B=>{if(!B.some(Boolean))return;const pts=[],tm=[];let first=null;
  B.forEach((v,k)=>{const q=v||first||B.find(Boolean);if(!first&&v)first=v;pts.push(q);tm.push(times[k]);});
  pts.push(pts[pts.length-1],pts[0]);tm.push(.97,1);
  const k0=B.findIndex(Boolean),win=k0>0?[times[k0],1]:null;
  o+=mball(pts,tm,T,0,s.bk==='roll'?'roll':s.bk==='bounce'?'bounce':'throw',win);});
 // tekst per stap onder het veld
 if(s.cap&&s.cap.length){const y=n2(F.top+F.ch+22+11),x=n2(F.pad);
  s.cap.forEach((t,i)=>{const t0=times[i],t1=i===K-1?.97:times[i+1];
   o+='<text class="mcap" x="'+x+'" y="'+y+'" fill="#fff" font-size="7.6" font-weight="800" opacity="0"><animate attributeName="opacity" calcMode="discrete" values="'+(t0?'0;1;0':'1;0')+'" keyTimes="'+(t0?'0;'+n3(t0)+';'+n3(t1):'0;'+n3(t1))+'" dur="'+n2(T)+'s" repeatCount="indefinite"/>'+(i+1)+'. '+t.replace(/[<>&]/g,'')+'</text>';});}
 return o;
};

// draaiboek registreren als override (form script)
window.addMiniScripts=function(obj){const O=window.SCENE_OVERRIDES||(window.SCENE_OVERRIDES={});
 Object.entries(obj).forEach(([id,s])=>{SCRIPTS[id]=s;O[id]=Object.assign({},O[id]||{},{form:'script',s,net:s.net!==false,trainer:false,objs:[],teams:null});});};
})();
