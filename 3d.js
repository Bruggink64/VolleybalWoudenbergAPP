// 3d.js – 3D-weergave van alle animaties (versie 2).
// Standaard toont de app elke animatie in 3D: mini's, Jeugd & Senioren, 5-1 rotaties en verdediging.
// De 2D-animatie blijft eronder bestaan als reserve: bij geen internet, geen WebGL, een te trage telefoon
// of als de trainer zelf op "2D" tikt. De 3D-beelden volgen de 2D-animatie (zelfde tijd, zelfde knoppen),
// dus er wordt niets per oefening opnieuw getekend.
// three.js (open source, r186) staat in bieb/ en wordt pas geladen als er een animatie in beeld is.
(function(){
'use strict';
// three.js: nieuwe versie (r186, 2026) als module (bieb/). Om de app er hetzelfde uit te laten zien als met r128
// zetten we het oude kleurbeheer en de oude lichtsterkte terug: lampen x PI, geen sRGB-omzetting (zie compat hieronder).
const SRC=new URL('bieb/three-0.186.1.js',document.baseURI).href;
// de stijl van de zaal en de spelers (3d/, gemaakt met node 3d/bouw.mjs). N = de geladen nieuwe stijl, null = de oude tekening hieronder.
// Lukt het laden niet, of is een toestel te traag, dan valt 3D terug op de oude tekening en daarna pas op 2D.
const STIJL='bieb/zaal3d-6cf40dd316.js',TRAAG='vw3dtraag';
let N=null,kleur=null;
// De nieuwe stijl staat voor iedereen aan. Aan of uit op dit toestel: open de app met #3d=nieuw of #3d=oud achter het adres (util.js leest dat).
const STANDAARD=true;
function wilNieuw(){try{const t=+localStorage.getItem(TRAAG);if(t&&Date.now()-t<14*864e5)return false;const k=localStorage.getItem('vw3dstijl');return k?k==='nieuw':STANDAARD&&!zonderKaart();}catch(e){return STANDAARD;}}
// geen videokaart (de processor tekent alles zelf): de nieuwe stijl hapert daar altijd, dus begin meteen met de oude
function zonderKaart(){try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));
 const w=g.getExtension('WEBGL_lose_context');if(w)w.loseContext();return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n);}catch(e){return false;}}
// Haalt het toestel de nieuwe stijl niet? Telt de echte tijd tussen twee beelden: een zwakke videochip zie je niet aan de rekentijd.
// Waar = na 2,5 seconde tekenen kwam meer dan 60% van de beelden later dan 70 ms. Eén hapering of een pauze telt dus niet.
const tempo={l:0,t:0,n:0,s:0};
function teTraag(ts,tel){const d=ts-tempo.l;tempo.l=ts;if(!N||!tel||d>1000){tempo.t=tempo.n=tempo.s=0;return false;}
 tempo.t+=d;tempo.n++;if(d>70)tempo.s++;if(tempo.t<2500)return false;const r=tempo.n>=8&&tempo.s>tempo.n*.6;tempo.t=tempo.n=tempo.s=0;return r;}
// kleurbeheer hoort bij de stijl: de nieuwe rekent met echte kleuren, de oude met de kleuren zoals ze zijn
function zetStijl(m){N=m;if(kleur)kleur.enabled=!!m;}
let loading=null;
function compat(m){
 const T=Object.assign({},m);
 kleur=m.ColorManagement;try{kleur.enabled=false;}catch(e){}
 // checkShaderErrors uit: anders wacht de browser bij elke nieuwe shader tot het compileren klaar is (getProgramInfoLog),
 // wat op telefoons het openen van een 3D-beeld honderden milliseconden laat haperen; onze shaders zijn de vaste van three.js
 class WebGLRenderer extends m.WebGLRenderer{constructor(o){super(o);this.outputColorSpace=m.LinearSRGBColorSpace;this.debug.checkShaderErrors=false;}}
 const licht=B=>class extends B{constructor(c,a,b,...r){super(c,a,b,...r);this.intensity*=Math.PI;}};
 T.WebGLRenderer=WebGLRenderer;T.DirectionalLight=licht(m.DirectionalLight);T.HemisphereLight=licht(m.HemisphereLight);
 T.AmbientLight=licht(m.AmbientLight);T.PointLight=licht(m.PointLight);T.SpotLight=licht(m.SpotLight);
 T.REVISION_APP=m.REVISION;return T;
}
function loadThree(){
 if(window.THREE)return Promise.resolve();
 if(loading)return loading;
 loading=import(SRC).then(m=>wilNieuw()?import(new URL(STIJL,document.baseURI).href).catch(()=>null).then(n=>[m,n]):[m,null]).then(([m,n])=>{window.THREE=compat(m);zetStijl(n);}).catch(e=>{loading=null;throw new Error('three.js niet geladen');});
 return loading;
}
window.vvwLaadThree=loadThree;

// ---------- groot veld: SVG-coördinaten (560x680, veld x 110-450, y 40-640, net y 340) naar meters ----------
const MX=x=>(x-280)/(340/9),MZ=y=>(y-340)/(600/18);
const ease=u=>u*u*(3-2*u);
const my=y=>typeof mapY==='function'?mapY(y):y;
function kfAt(vals,times,f){
 for(let i=0;i<times.length-1;i++){if(f<times[i+1]||i===times.length-2){const a=vals[i],b=vals[i+1],span=times[i+1]-times[i]||1,u=Math.max(0,Math.min(1,(f-times[i])/span)),e=ease(u);return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e];}}
 return vals[vals.length-1];
}
// boog van de bal tussen twee punten (meters): hoger bij een lange bal of als hij over het net gaat
function arcPeak(a,c){const d=Math.hypot(c[0]-a[0],c[2]-a[2]);let h=Math.min(4.2,.6+d*.32);if(a[2]*c[2]<0)h=Math.max(h,2.9);return d<.2?0:h;}
function ballAt(pts,times,f){
 for(let i=0;i<times.length-1;i++){if(f<times[i+1]||i===times.length-2){const a=pts[i],c=pts[i+1],span=times[i+1]-times[i]||1,u=Math.max(0,Math.min(1,(f-times[i])/span));
  return [a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u+4*arcPeak(a,c)*u*(1-u),a[2]+(c[2]-a[2])*u];}}
 return pts[pts.length-1];
}
const bump=(f,t0,w,h)=>{const d=Math.abs(f-t0);return d<w?h*Math.sin((1-d/w)*Math.PI/2):0;};
const seg3=(a,c,peak)=>u=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u+4*peak*u*(1-u),a[2]+(c[2]-a[2])*u];

// ---------- modellen ----------
// Jeugd & Senioren: spelers met 4 (of 7) posities, bal met 5 (of 6) punten, 9 seconden per ronde (zoals in 2D)
// materiaal: zelfde indeling als 2D (senioren-obj.js)
const SKIND={pion:'pylon',mat:'mat',hoepel:'hoepel',korf:'korf',box:'kast',kar:'kar',ladder:'ladder',lint:'lint',zone:'zone',kaarten:'zone',muur:'muur'};
function senModel(d){
 // tijdlijn: standaard 9 s; een eigen oefening met minder stappen is korter (senioren-app.js tijden())
 const TT=window.senTijd?window.senTijd(d):null,kt=TT?TT.kt:[0,.15,.3,.45,.6,.82,.96,1],kb=TT?TT.kb:[0,.15,.3,.45,.6,.7,.96,1],STB=TT?TT.stb:[0,.15,.3,.45,.6,.82];
 const b=d.bal||[],six=b.length>=6,still=!b.length||b.every(x=>x[0]===b[0][0]&&x[1]===b[0][1]);
 const items=[];
 const ok=p=>typeof window.senObj==='function'?window.senObj(d,p):null;
 const people=d.p.filter(p=>!ok(p));
 const tracks=people.map(p=>{const q=p[2];return q.length>=7?[...q,q[q.length-1]]:[...q,q[3],q[0],q[0],q[0]];});
 // zelf getrokken routes (tekenbord, d.lr): extra tussenpunten met eigen tijden voor de beweging
 const rt=people.map((p,j)=>d.lr&&d.lr[p[0]]&&p[2].length>=7&&window.vvwTeken?window.vvwTeken.route(tracks[j],kt,d.lr[p[0]]):{v:tracks[j],t:kt});
 d.p.forEach(p=>{const k=ok(p);if(!k)return;const [x,y]=p[2][0];const P=[MX(x),MZ(y)];items.push({kind:SKIND[k]||'kast',len:k==='muur'?9:0,pos:()=>P});});
 let bp=null,bt=null;
 if(!still){const bs=six?[...b,b[b.length-1],b[b.length-1]]:[...b,b[4],b[4],b[0]];bp=bs.map(v=>[MX(v[0]),1,MZ(v[1])]);bt=six?kt:kb;}
 // sprong: een speler dicht bij het net die de bal raakt en de bal gaat daarna over het net
 const jumps=people.map(()=>[]);
 if(bp)for(let i=1;i<b.length;i++){const t=bt[i],nx=bp[i+1];if(!nx||bp[i][2]*nx[2]>=0)continue;
  people.forEach((p,j)=>{const q=kfAt(rt[j].v,rt[j].t,t);if(Math.hypot(q[0]-b[i][0],q[1]-b[i][1])<45&&Math.abs(q[1]-340)<110){jumps[j].push(t);bp[i][1]=2.7;}});}
 people.forEach((p,j)=>items.push({kind:'player',label:p[0],color:p[1],pos:f=>{const q=kfAt(rt[j].v,rt[j].t,f);return [MX(q[0]),MZ(q[1])];},lift:f=>jumps[j].reduce((h,t)=>h+bump(f,t,.05,.6),0)}));
 // een tussenpunt midden op een rechte baan waar niemand staat (bijv. halverwege een set) is alleen voor de timing
 // in 2D; in 3D zou de bal daar naar de grond zakken en weer omhoog stuiteren. Zo'n punt laten we weg.
 if(bp){const keep=[];for(let i=0;i<bp.length;i++){let drop=false;
  if(i>0&&i<b.length-1&&bp[i][1]===1){const a=b[i-1],c=b[i],n=b[i+1],lx=n[0]-a[0],ly=n[1]-a[1],L=Math.hypot(lx,ly)||1,off=Math.abs((c[0]-a[0])*ly-(c[1]-a[1])*lx)/L,al=(c[0]-a[0])*lx+(c[1]-a[1])*ly;
   if(off<10&&al>0&&al<L*L&&!people.some((p,j)=>{const q=kfAt(rt[j].v,rt[j].t,bt[i]);return Math.hypot(q[0]-c[0],q[1]-c[1])<45;}))drop=true;}
  if(!drop)keep.push(i);}
  bp=keep.map(i=>bp[i]);bt=keep.map(i=>bt[i]);}
 const balls=bp?[{punten:{v:bp,t:bt,weg:six?null:.96},at:f=>(!six&&f>=.96)?null:ballAt(bp,bt,f)}]:[];
 // extra ballen (d.eb): 7 plekken op de spelertijden; een punt met een derde waarde 1 is een worp (boog), anders in de hand
 (d.eb||[]).forEach(t=>{const tr=[...t,t[t.length-1]];
  // een extra bal die blijft liggen zonder speler erbij ligt op de vloer (en zweeft niet op handhoogte)
  const ligt=tr.map((q,i)=>{const z=[tr[i-1],tr[i+1]].some(v=>v&&Math.hypot(v[0]-q[0],v[1]-q[1])<4);return z&&!people.some((p,j)=>{const r=kfAt(rt[j].v,rt[j].t,kt[i]);return Math.hypot(r[0]-q[0],r[1]-q[1])<60;});}),hg=i=>ligt[i]?.14:1.15;
  balls.push({punten:{v:tr.map((q,i)=>[MX(q[0]),hg(i),MZ(q[1])]),t:kt,hand:true,worp:tr.map(q=>q[2]===1)},at:f=>{let i=0;while(i<kt.length-2&&f>=kt[i+1])i++;const a=tr[i],c=tr[i+1],u=Math.max(0,Math.min(1,(f-kt[i])/((kt[i+1]-kt[i])||1)));const w=c[2]===1,e=w?u:ease(u),L=Math.hypot(MX(c[0])-MX(a[0]),MZ(c[1])-MZ(a[1])),h=w?Math.min(1.8,.4+L*.22)*4*u*(1-u):0;return [MX(a[0]+(c[0]-a[0])*e),hg(i)+(hg(i+1)-hg(i))*u+h,MZ(a[1]+(c[1]-a[1])*e)];}});});
 // hulplijnen voor de stap die nu speelt: de boog van de bal met een landingsring, en de looproutes op de vloer
 const guides=[];
 if(bp)for(let i=0;i<bp.length-1;i++){const t0=bt[i],t1=bt[i+1];if(t0>=STB[STB.length-1]-1e-6)break;
  const a=bp[i],c=bp[i+1];if(Math.hypot(c[0]-a[0],c[2]-a[2])<.35)continue;
  const pts=[];for(let k=1;k<=22;k++)pts.push(ballAt(bp,bt,t0+(t1-t0)*k/22));
  guides.push({kind:'bal',t0,t1,pts,end:[c[0],c[2]]});}
 people.forEach((p,j)=>{const tr=tracks[j];for(let k=0;k<tr.length-3;k++){const a=tr[k],c=tr[k+1];if(Math.hypot(c[0]-a[0],c[1]-a[1])<22)continue;
  guides.push({kind:'loop',t0:kt[k],t1:kt[k+1],color:p[1],from:[MX(a[0]),MZ(a[1])],to:[MX(c[0]),MZ(c[1])]});}});
 const st=(d.stappen||[]).slice(0,Math.max(4,STB.length-2));
 // doordraaien tussendoor (eigen oefening, d.dna): dat tijdslot heet 'Doordraaien', de stappen erna schuiven één op
 const dsl=d.dna>=1&&d.dna<STB.length-1?d.dna+1:0;
 const cap=f=>{for(let i=1;i<STB.length;i++)if(f<STB[i]){if(dsl&&i===dsl)return 'Doordraaien';const j=dsl&&i>dsl?i-1:i;return j<=st.length?'Stap '+j+': '+st[j-1]:'';}return six?'Stap 5: '+(d.stappen[d.stappen.length-1]||''):'Terug naar de beginopstelling';};
 return {title:d.t,dur:TT?TT.D:9,items,balls,cap,guides};
}
// 5-1 rotaties: vier fases (service, pass naar SV, set-up en aanloop, punt en wie er serveert), zoals op het tabblad 5-1 rotaties
function rotModel(n){
 const R=ROT[n],P=v=>[MX(v[0]),MZ(my(v[1]))];
 const eio=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const tgCol=new Set(R.tg.map(t=>t.col));
 const RN=window.vvwRotNamen&&window.vvwRotNamen.n||{};
 const items=Object.entries(R.players).map(([k,o])=>({kind:'player',label:k,naam:RN[k]?String(RN[k]).slice(0,9):'',color:o.c,
  pos:f=>{const F=f*4,seg=Math.min(3,Math.floor(F)),lt=F-seg;if(seg===3)return P(rotP4(n,k,lt));const st=eio(lt),a=P(o.kf[seg]),b=P(o.kf[seg+1]||o.kf[seg]);if(seg===1&&o.via){const c=P(o.via),u=1-st;return [u*u*a[0]+2*u*st*c[0]+st*st*b[0],u*u*a[1]+2*u*st*c[1]+st*st*b[1]];}let x=a[0]+(b[0]-a[0])*st;const z=a[1]+(b[1]-a[1])*st;if(seg===0&&o.arc0)x+=Math.sin(st*Math.PI)*MX(280+o.arc0);return [x,z];},
  lift:f=>{const F=f*4;return F>=2&&F<3.2&&tgCol.has(o.c)&&k!=='SV'?bump(F,2.85,.2,.65):0;}}));
 // serveerder van de tegenstander achter de achterlijn: van hem komt de service
 items.push({kind:'player',label:'TEG',color:'#ef4444',pos:()=>[MX(280),MZ(20)]});
 const rv=R.players[R.recv].kf[0],pass=[MX(rv[0]),.9,MZ(my(rv[1]))],sv=[MX(336),2.5,MZ(my(188))],srv=[MX(296),2.6,MZ(26)];
 const s0=seg3(srv,pass,2.2),s1=seg3(pass,sv,2.6);
 const srvK=rotSrv(n),balls=[{at:f=>{const F=f*4;if(F<1)return s0(F);if(F<2)return s1(F-1);return null;}},{at:f=>{const F=f*4;if(F<3.4)return null;const q=P(rotP4(n,srvK,F-3));return [q[0]+.5,1.1,q[1]];}}]
  .concat(R.tg.map(t=>{const to=[MX(t.to[0]),3,MZ(my(t.to[1]))],s2=seg3(sv,to,1.2);return {at:f=>{const F=f*4;return F>=2&&F<3?s2(F-2):null;},color:t.col};}));
 const caps=['Fase 1: service onderweg; SV, MID1 en DIA maken direct ruimte','Fase 2: pass naar SV; de aanvallers halen uit om aan te lopen','Fase 3: vier set-up-opties vanuit SV; iedereen loopt tegelijk aan',rotCap4(n)];
 return {title:R.title,dur:4/.48,crowd:true,items,balls,cap:f=>caps[Math.min(3,Math.floor(f*4))],sig:'r'+n};
}
// Verdediging en blokdekking: zelfde gegevens als het tabblad Verdediging (DEFS/DEFZ, getDef())
function defModel(){
 const {key,sc}=getDef(),fd=dMode==='field_defense';
 const P=v=>[MX(v[0]),MZ(my(v[1]))];
 const kfPos=kf=>f=>{const F=Math.min(2.999,f*3),s=Math.floor(F),st=ease(F-s),a=P(kf[s]),b=P(kf[s+1]||kf[s]);return [a[0]+(b[0]-a[0])*st,a[1]+(b[1]-a[1])*st];};
 const items=[],balls=[],polys=[];
 const own=Object.entries(sc.players);
 let hitter=null;
 if(!fd){const h=P(sc.hit);let best=1e9;own.forEach(([k,o])=>{const q=P(o.kf[2]),d=Math.hypot(q[0]-h[0],q[1]-h[1]);if(d<best){best=d;hitter=k;}});}
 own.forEach(([k,o])=>{const end=P(o.kf[2]),net=fd&&end[1]<1.4;
  items.push({kind:'player',label:k,color:o.c,ring:k===dInsp,pos:kfPos(o.kf),
   lift:f=>{const F=f*3;return net?bump(F,2.35,.25,.6):(k===hitter?bump(F,2,.3,.7):0);}});});
 if(fd){
  Object.values(sc.opp).forEach(o=>items.push({kind:'player',label:o.label,color:o.active?'#ef4444':'#64748b',pos:kfPos(o.kf),lift:f=>o.active?bump(f*3,2,.25,.7):0}));
  const pp=P(sc.pas),sp=P(sc.set),dt=P(sc.tgt);
  items.push({kind:'player',label:'PASS',color:'#64748b',pos:()=>pp},{kind:'player',label:'SET',color:'#f97316',pos:()=>sp});
  const ao=Object.values(sc.opp).find(o=>o.active),hit=ao?P(ao.kf[2]):[0,MZ(my(158))];
  const a0=seg3([pp[0],1,pp[1]],[sp[0],2.6,sp[1]],1.6),a1=seg3([sp[0],2.6,sp[1]],[hit[0],3.1,hit[1]],1.2),a2=seg3([hit[0],3.1,hit[1]],[dt[0],.6,dt[1]],0);
  balls.push({at:f=>{const F=Math.min(2.999,f*3),s=Math.floor(F),u=F-s;return s===0?a0(u):s===1?a1(u):a2(u);}});
  if(DEFZ[key])Object.entries(DEFZ[key]).forEach(([r,z])=>{const sel=r===dInsp;if(!dAll&&!sel)return;
   polys.push({pts:z.poly.trim().split(/\s+/).map(q=>{const a=q.split(',');return [MX(+a[0]),MZ(+a[1])];}),color:z.fill,op:sel?.56:.34});});
  if(sc.shadow)polys.push({pts:sc.shadow.trim().split(/\s+/).map(q=>{const a=q.split(',');return [MX(+a[0]),MZ(my(+a[1]))];}),color:'#ef4444',op:.3,vis:f=>f*3>=1});
 }else{
  sc.blk.forEach(q=>{const p=P(q);items.push({kind:'player',label:'BLK',color:'#ef4444',pos:()=>p,lift:f=>bump(f*3,2,.3,.7)});});
  const sf=P(sc.setFrom),h=P(sc.hit),reb=P([sc.hit[0]+18,sc.hit[1]+68]);
  const a0=seg3([sf[0],2.5,sf[1]],[h[0],3.1,h[1]],1.4),a1=seg3([h[0],3.1,h[1]],[reb[0],.3,reb[1]],.4);
  balls.push({at:f=>{const F=Math.min(2.999,f*3);return F<2?a0(F/2):a1(F-2);}});
 }
 const caps=fd?['Fase 1: pass onderweg naar hun setter (team wacht in 1e uitgangspositie)','Fase 2: setter speelt naar aanvaller; verplaatsen van 1e naar 2e uitgangspositie','Fase 3: slagmoment; blok sluiten en stilzitten uit de blokschaduw']:['Fase 1: pass naar onze spelverdeler (aanloop start)','Fase 2: set onderweg; 2-3 cup blokdekking sluit onder de aanvaller','Fase 3: slag en afgeketste blokbal oprapen in de 1e of 2e ring'];
 return {title:sc.title,dur:3/.48,items,balls,polys,cap:f=>caps[Math.min(2,Math.floor(f*3))],sig:key+dMode+dInsp+dAll};
}
// de mini-oefening bij een tekening (voor level en leerlijn: die zeggen of er gevangen, gepasst of bovenhands gespeeld wordt)
const miniOef=(a,b)=>typeof D==='undefined'?null:D.find(x=>x[1]===a)||D.find(x=>x[1]===b)||null;
// Mini's: de animatie komt uit scenes.js (SVG met SMIL). Het 3D-beeld leest elk beeldje de posities uit
// die SVG (spelers, bal, materiaal), dus het loopt altijd gelijk met 2D. Hoogte van de bal = grootte in 2D.
const MOBJ={'#2563eb':'mat','#1d4ed8':'dikkemat','#92400e':'kast','#a16207':'bank','#64748b':'kar','#78350f':'stoel','#475569':'muur'};
function miniModel(svg){
 const vb=svg.viewBox.baseVal,cx=VBW/2,cy=vb.height/2,S=.04;
 const toM=(x,y)=>[(y-cy)*S,(x-cx)*S];
 let I=null;
 const tick=()=>{const m=svg.getScreenCTM();I=m?m.inverse():null;};
 const loc=(el,x,y)=>{const m=el.getScreenCTM();if(!m||!I)return null;const q=I.multiply(m);return {x:q.a*x+q.c*y+q.e,y:q.b*x+q.d*y+q.f,s:Math.hypot(q.a,q.b),r:Math.atan2(q.b,q.a)};};
 const A=(el,n)=>parseFloat(el.getAttribute(n))||0;
 const items=[],balls=[],courts=[],nets=[],lines=[],vakken=[];
 tick();
 svg.querySelectorAll('rect').forEach(r=>{const fl=(r.getAttribute('fill')||'').toLowerCase(),x=A(r,'x'),y=A(r,'y'),w=A(r,'width'),h=A(r,'height');
  if(fl==='#fff'&&r.getAttribute('fill-opacity')){const c=toM(x+w/2,y+h/2);courts.push({x:c[0],z:c[1],w:h*S,d:w*S});return;}
  // vak op de vloer (minis-script.js): stippelrand en, als die er is, de tekst (cijfer, 🎀, 🎈)
  if(fl==='#fde047'&&r.getAttribute('fill-opacity')){const q=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>toM(p[0],p[1]));if(w>2||h>2)q.forEach((p,i)=>vakken.push([p,q[(i+1)%4]]));
   const t=r.nextElementSibling;if(t&&t.nodeName==='text'&&t.getAttribute('fill')==='#fde047'){const c=toM(x+w/2,y+h/2);items.push({kind:'tekst',tekst:t.textContent,pos:()=>c});}return;}
  const kind=MOBJ[fl]||((r.getAttribute('stroke')||'').toLowerCase()==='#e2e8f0'&&fl==='none'?'doel':null);
  if(!kind)return;
  if(kind==='muur'){const c=toM(x+w/2,y+h/2);items.push({kind,pos:()=>c,len:h*S});return;}
  items.push({kind,svg:{el:r,x:x+w/2,y:y+h/2},pos:()=>{const p=loc(r,x+w/2,y+h/2);return p?toM(p.x,p.y):null;}});});
 svg.querySelectorAll('line').forEach(l=>{const s=(l.getAttribute('stroke')||'').toLowerCase(),x1=A(l,'x1'),y1=A(l,'y1'),x2=A(l,'x2'),y2=A(l,'y2');
  if(s==='#ffcc00'){const a=toM(x1,y1),b=toM(x2,y2);nets.push({z:a[1],x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0])});}
  else if(s==='#e11d48')items.push({kind:'koord',svg:{el:l,x:(x1+x2)/2,y:(y1+y2)/2},pos:()=>{const p=loc(l,(x1+x2)/2,(y1+y2)/2);return p?toM(p.x,p.y):null;},len:Math.abs(x2-x1)*S});
  else if(l.getAttribute('stroke-dasharray')==='4 3')lines.push([toM(x1,y1),toM(x2,y2)]);});
 svg.querySelectorAll('polyline').forEach(pl=>{const pts=(pl.getAttribute('points')||'').trim().split(/\s+/).map(q=>{const a=q.split(',');return toM(+a[0],+a[1]);});for(let i=0;i<pts.length-1;i++)lines.push([pts[i],pts[i+1]]);});
 svg.querySelectorAll('path').forEach(p=>{if((p.getAttribute('fill')||'').toLowerCase()!=='#f97316')return;const m=(p.getAttribute('d')||'').match(/M\s*([-\d.]+)[ ,]+([-\d.]+)/);if(!m)return;const x=+m[1],y=+m[2]+4;
  items.push({kind:'pylon',svg:{el:p,x,y},pos:()=>{const q=loc(p,x,y);return q?toM(q.x,q.y):null;}});});
 svg.querySelectorAll('circle').forEach(c=>{const fl=(c.getAttribute('fill')||'').toLowerCase(),st=(c.getAttribute('stroke')||'').toLowerCase(),x=A(c,'cx'),y=A(c,'cy');
  if(fl==='none'&&st==='#f8fafc'){items.push({kind:'hoepel',svg:{el:c,x,y},pos:()=>{const q=loc(c,x,y);return q?toM(q.x,q.y):null;}});return;}
  if(fl==='#f8fafc'&&c.r.baseVal.value>=5){items.push({kind:'grootbal',svg:{el:c,x,y},pos:()=>{const q=loc(c,x,y);return q?toM(q.x,q.y):null;}});return;}
  if(st==='#fb923c'){items.push({kind:'korf',svg:{el:c,x,y},pos:()=>{const q=loc(c,x,y);return q?toM(q.x,q.y):null;}});return;}
  if(fl==='#fde047'&&c.r.baseVal.value>=2.4){const par=c.parentNode;
   balls.push({svg:{el:c,x,y},at:()=>{const q=loc(c,x,y);if(!q)return null;
    const op=+getComputedStyle(c).opacity*(par&&par.nodeName==='g'?+getComputedStyle(par).opacity:1);if(op<.5)return null;
    const r=c.r.animVal.value,h=r<2.8?.12+Math.max(0,r-1.5)/1.3*.78:.9+(r-2.8)/1.8*2.1;const m=toM(q.x,q.y);return [m[0],h,m[1]];}});}});
 svg.querySelectorAll('ellipse').forEach(e=>{if(e.getAttribute('rx')!=='5.6')return;const g=e.parentNode,col=e.getAttribute('fill');
  let last=null;const tx=g.querySelector(':scope>text'),tag=tx?tx.textContent.trim():'';
  items.push({kind:'player',color:col,kid:true,tag,svg:{el:g,x:0,y:0},
   pos:()=>{const q=loc(g,0,0);last=q;return q?toM(q.x,q.y):null;},
   lift:()=>last?Math.max(0,last.s-1)/.35*.5:0,
   tilt:()=>last&&Math.abs(last.r)>.5?last.r:0});});
 const xs=courts.length?courts:[{x:0,z:0,w:4.5,d:10.4}];
 const W=Math.max(...xs.map(c=>c.x+c.w/2))-Math.min(...xs.map(c=>c.x-c.w/2)),D=Math.max(...xs.map(c=>c.d));
 const card=svg.closest('.dr,.owdetail,details,.card,.hall,#hallBody'),hd=card&&card.querySelector('h3,h2,summary b');
 const title=(hd&&hd.textContent.trim())||svg.getAttribute('aria-label')||'Animatie';
 // stapzin van een eigen mini-animatie (minis-script.js) ook onder de 3D-weergave
 const caps=[...svg.querySelectorAll('text.mcap')];
 const cap=()=>{const t=caps.find(e=>+getComputedStyle(e).opacity>.5);return t?t.textContent:'';};
 const m={title,dur:1e9,view:'zij',fit:asp=>D*Math.max(1.05,1.45*asp)+Math.max(0,W-4.5)*.6,items,balls,cap,mini:{courts,nets,lines,vakken},tick,k:Math.max(.45,D/20,W/14),
  seek:t=>{try{svg.pauseAnimations();svg.setCurrentTime(t);}catch(e){}},
  release:()=>{try{svg.unpauseAnimations();}catch(e){}},
  now:()=>{try{return svg.getCurrentTime();}catch(e){return 0;}}};
 if(!N)return m;
 const d=miniOef(svg.getAttribute('aria-label'),title),x=d&&window.VWX&&VWX[d[3]];
 return N.miniVast(Object.assign(m,{leerlijn:x?x.c:'',level:d?+d[0]:3}),svg,toM);
}
const VBW=320; // breedte van de mini-SVG (scenes.js)

// ---------- 3D-scène opbouwen (gedeeld door venster en ingebouwde weergave) ----------
// Stijl (versie 4, nov. 2026, naar het Gemini-voorbeeld van Yannick): sporthal met tribunes (stoeltjes, glazen balustrade,
// gele ledstrip), blauwgrijs veld met lichtvlek (lichtbrug en lichtbundels op verzoek weggelaten), net met witte mazen en gele band,
// palen met gele strepen, spelers in zwart clubshirt met gele strepen (libero geel) en code op de rug, gloeiende ring en
// pil-label in de rolkleur, echte volleybal met gele lichtstreep. Alles met eenvoudige vormen en zelfgetekende plaatjes;
// veel onderdelen zijn samengevoegd zodat een telefoon het makkelijk trekt.
const C={bg:'#0c0d12',apron:'#2b303b',court:'#46516a',line:'#ffffff',band:'#ffd100',post:'#11131a',jersey:'#14171f',
 skin:'#dcb495',shorts:'#0f1218',hair:'#1c1917',concrete:'#262c3a',riser:'#1a1e29',seat:'#323a4d',seatB:'#3a4358',truss:'#1f2430',
 ball:'#ffd60a',ball2:'#1f5fd1'};
// klein plaatje tekenen als textuur
function tex(THREE,w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}else t.minFilter=THREE.LinearFilter;return t;}
const rr=(g,x,y,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);};
// clublogo uit de kop van de app (staat er al als afbeelding in)
function logoImg(){const im=document.querySelector('img.logo');return im&&im.complete&&im.naturalWidth?im:null;}
// label boven een speler: donkere pil met gloeiende rand en een pijltje naar beneden in de rolkleur
function label(THREE,text,color){
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
 const fs=text.length>4?34:text.length>3?38:42;g.font='800 '+fs+'px Poppins,system-ui,sans-serif';
 const w=Math.min(232,Math.max(96,g.measureText(text).width+56)),x=128-w/2;
 g.shadowColor=color;g.shadowBlur=16;g.fillStyle='rgba(10,12,18,.86)';rr(g,x,22,w,64,32);g.fill();
 g.shadowBlur=8;g.strokeStyle=color;g.lineWidth=4;g.stroke();
 g.fillStyle=color;g.beginPath();g.moveTo(118,88);g.lineTo(138,88);g.lineTo(128,102);g.closePath();g.fill();g.shadowBlur=0;
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,55);
 const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(1.15,.575,1);s.renderOrder=10;return s;
}
// donkere 2D-kleuren (bedoeld voor een licht veld) worden in 3D feller, anders verdwijnen ze tegen de donkere zaal
const BRIGHT={'#1e293b':'#ffd100','#7f1d1d':'#ef4444','#0f766e':'#14b8a6','#6d28d9':'#a78bfa','#b45309':'#fb923c'};
const lum=c=>{const n=parseInt(String(c).replace('#','').padEnd(6,'0').slice(0,6),16);return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255;};
// losse vormen met elk een eigen kleur samenvoegen tot één vorm (één tekenopdracht in plaats van tien)
function mergeCol(THREE,parts){
 const pos=[],nor=[],col=[];
 parts.forEach(([geo,color,x,y,z,sx,sy,sz,rx])=>{const g=geo.index?geo.toNonIndexed():geo.clone();
  const m=new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,0,0)),new THREE.Vector3(sx||1,sy||1,sz||1));
  g.applyMatrix4(m);const c=new THREE.Color(color),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b);}g.dispose();});
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));out.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return out;
}
function tekenaar(o){if(!N)return new window.THREE.WebGLRenderer(Object.assign({antialias:true},o));const r=N.maakRenderer(o&&o.canvas);r.info.autoReset=true;r.debug.checkShaderErrors=false;return r;}
// Kan de nieuwe stijl een animatie niet opbouwen, dan gaat de app tot de volgende keer openen verder met de oude tekening; e.nieuw: probeer het opnieuw.
function build(model,renderer,mooi){if(!N)return bouwOud(model);try{return N.build(model,renderer,{mooi:!!mooi});}catch(e){if(window.console)console.warn('3D',e);if(window.vvwFout)vvwFout(e);naarOud(true);throw Object.assign(new Error('nieuwe 3D-stijl lukt niet'),{nieuw:true});}}
function bouwOud(model){
 const THREE=window.THREE;
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(C.bg);
 const fk=Math.max(.6,Math.min(1,model.k||1));scene.fog=new THREE.FogExp2(C.bg,.0115/fk);
 // licht: koel vullicht, warme hoofdlamp boven het veld, tegenlicht en een gele gloed achter het net
 scene.add(new THREE.HemisphereLight(0xdbeafe,0x151924,.85));
 const key=new THREE.DirectionalLight(0xfffbeb,.85);key.position.set(5,16,7);scene.add(key);
 const fill=new THREE.DirectionalLight(0xe0f2fe,.45);fill.position.set(-7,14,-6);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffd100,.3);rim.position.set(-8,7,-14);scene.add(rim);
 const cache={};const mat=c=>cache[c]||(cache[c]=new THREE.MeshLambertMaterial({color:c}));
 const basic=c=>cache['b'+c]||(cache['b'+c]=new THREE.MeshBasicMaterial({color:c}));
 const vcol=new THREE.MeshLambertMaterial({vertexColors:true});
 const add=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);(par||scene).add(o);return o;};
 const flat=(w,d,x,z,c,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),typeof c==='object'&&c?c:basic(c||C.line));m.rotation.x=-Math.PI/2;m.position.set(x,y||.005,z);scene.add(m);return m;};
 // gedeelde plaatjes
 const pool=tex(THREE,128,128,(g,w,h)=>{const s=g.createRadialGradient(64,64,0,64,64,64);s.addColorStop(0,'rgba(255,250,235,.7)');s.addColorStop(.6,'rgba(255,250,235,.25)');s.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=s;g.fillRect(0,0,w,h);});
 const poolM=new THREE.MeshBasicMaterial({map:pool,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false});
 const courtT=tex(THREE,128,128,(g,w,h)=>{g.fillStyle=C.court;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle='rgba(255,255,255,'+(Math.random()*.04)+')';g.fillRect(Math.random()*w,Math.random()*h,1,1);}},true);
 const courtM=new THREE.MeshLambertMaterial({map:courtT});
 const netT=tex(THREE,64,64,(g)=>{g.strokeStyle='rgba(235,240,248,.8)';g.lineWidth=5;g.strokeRect(0,0,64,64);},true);
 // net: witte mazen, gele band boven, witte band onder en witte zijbanden; palen zwart met gele strepen
 const net=(x0,x1,z,h,s)=>{s=s||1;const w=x1-x0,cx=(x0+x1)/2,nh=s;
  const t=netT.clone();t.needsUpdate=true;t.repeat.set(w/(.1*s),nh/(.1*s));
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(w+.5*s,nh),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false}));nm.position.set(cx,h-nh/2,z);scene.add(nm);
  const band=add(new THREE.BoxGeometry(w+.54*s,.085,.03),basic(C.band),cx,h,z);
  add(new THREE.BoxGeometry(w+.5*s,.05,.022),mat('#e2e8f0'),cx,h-nh,z);
  [x0,x1].forEach(x=>add(new THREE.BoxGeometry(.055,nh+.06,.024),mat('#f1f5f9'),x,h-nh/2,z));
  [-1,1].forEach(sd=>{const px=sd<0?x0-.7*s:x1+.7*s;
   const g=mergeCol(THREE,[[new THREE.CylinderGeometry(.045,.045,h+.2,10),'#475569',0,(h+.2)/2,0],[new THREE.CylinderGeometry(.115*s,.125*s,2.05*s,16),C.post,0,1.025*s,0],
    [new THREE.CylinderGeometry(.12*s,.12*s,.09*s,16),C.band,0,1.72*s,0],[new THREE.CylinderGeometry(.124*s,.124*s,.04*s,16),C.band,0,1.58*s,0],
    [new THREE.BoxGeometry(.7*s,.016,.016),'#94a3b8',-sd*.35*s,h,0],[new THREE.BoxGeometry(.7*s,.016,.016),'#94a3b8',-sd*.35*s,h-nh,0]]);
   add(g,vcol,px,0,z);});
  return band;};
 // zaal: tribunes achter en aan beide zijkanten (betonnen treden, stoeltjes, glazen balustrade, gele ledstrip)
 function hall(hx,hz,s){
  const N=8,TH=.56*s,D=.92*s,WH=1.15*s,seats=[],dummy=new THREE.Object3D();
  const led=basic(C.band),glass=new THREE.MeshLambertMaterial({color:'#94a3b8',transparent:true,opacity:.16,depthWrite:false});
  const section=(width,x,z,ry)=>{const sec=new THREE.Group();sec.position.set(x,0,z);sec.rotation.y=ry;scene.add(sec);
   add(new THREE.BoxGeometry(width,WH,.36*s),mat(C.concrete),0,WH/2,0,sec);
   add(new THREE.BoxGeometry(width-.1,.085*s,.06*s),led,0,WH-.14*s,.19*s,sec);
   add(new THREE.BoxGeometry(width-.1,.58*s,.03*s),glass,0,WH+.29*s,.12*s,sec);
   add(new THREE.BoxGeometry(width,.045*s,.065*s),mat('#64748b'),0,WH+.6*s,.12*s,sec);
   // treden als één vorm (trapprofiel uitgerekt over de breedte)
   const sh=new THREE.Shape();let y=WH;sh.moveTo(0,0);sh.lineTo(0,y);for(let r=0;r<N;r++){sh.lineTo((r+1)*D,y);if(r<N-1){y+=TH;sh.lineTo((r+1)*D,y);}}sh.lineTo(N*D,0);
   const tg=new THREE.ExtrudeGeometry(sh,{depth:width,bevelEnabled:false});tg.rotateY(Math.PI/2);tg.translate(-width/2,0,-.18*s);
   add(tg,mat(C.concrete),0,0,0,sec);
   const top=WH+N*TH,bz=-.18*s-N*D;
   add(new THREE.BoxGeometry(width+.4,top+2.8*s,.5*s),mat(C.riser),0,(top+2.8*s)/2,bz-.3*s,sec);
   add(new THREE.BoxGeometry(width,.055*s,.05*s),led,0,top+1.15*s,bz-.04*s,sec);
   sec.updateMatrixWorld(true);
   const sp=.62*s;for(let r=0;r<N;r++)for(let sx=-width/2+.6*s;sx<=width/2-.6*s;sx+=sp){
    if(Math.abs(((sx+width/2)%(6.2*s))-3.1*s)<.5*s&&width>8*s)continue; // trappen tussen de vakken
    dummy.position.set(sx,WH+r*TH+.04*s,-.18*s-r*D-.5*D);dummy.scale.setScalar(s);dummy.updateMatrix();
    seats.push(new THREE.Matrix4().multiplyMatrices(sec.matrixWorld,dummy.matrix));}};
  const ez=hz+3.4*s,ex=hx+6.3*s;
  section(2*ex+.4*s,0,-ez,0);section(2*ez+5.5*s,-ex,0,Math.PI/2);section(2*ez+5.5*s,ex,0,-Math.PI/2);
  [-1,1].forEach(sd=>{add(new THREE.BoxGeometry(2.6*s,8.8*s,2.6*s),mat(C.riser),sd*(ex+.6*s),4.4*s,-(ez+.2*s));add(new THREE.BoxGeometry(.12*s,6.2*s,.12*s),led,sd*(ex-.7*s),4.2*s,-(ez-1.1*s));});
  const pan=new THREE.BoxGeometry(.46,.08,.38),back=new THREE.BoxGeometry(.46,.44,.075).translate(0,.24,-.17);
  [[pan,C.seat],[back,C.seatB]].forEach(([geo,c])=>{const im=new THREE.InstancedMesh(geo,mat(c),seats.length);seats.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;scene.add(im);});
  // publiek op de tribune (alleen bij de 5-1 rotaties): bijna elke derde stoel bezet, vaste verdeling zodat het niet flikkert
  if(model.crowd&&seats.length){
   const pick=[];let rs=7;seats.forEach((m,i)=>{rs=(rs*16807)%2147483647;if(rs%100<(i%2?42:58))pick.push(m);});
   const shirts=['#e11d48','#2563eb','#16a34a','#f59e0b','#7c3aed','#0891b2','#ffd100','#f1f5f9','#ea580c','#475569'];
   const bodyG=THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.17,.22,3,8):new THREE.CylinderGeometry(.17,.19,.45,8),headG=new THREE.SphereGeometry(.13,10,8);
   const bodyI=new THREE.InstancedMesh(bodyG,new THREE.MeshLambertMaterial({color:'#ffffff'}),pick.length),headI=new THREE.InstancedMesh(headG,new THREE.MeshLambertMaterial({color:'#ffffff'}),pick.length);
   const lt=new THREE.Matrix4(),c=new THREE.Color();
   pick.forEach((m,i)=>{
    lt.makeTranslation(0,.5,.02);bodyI.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(m,lt));
    lt.makeTranslation(0,.93,.02);headI.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(m,lt));
    bodyI.setColorAt(i,c.set(shirts[(i*7+Math.floor(i/5))%shirts.length]));
    headI.setColorAt(i,c.set(['#dcb495','#c68e6b','#8d5a3b','#f1c9a5','#a9744f'][i%5]));});
   [bodyI,headI].forEach(im=>{im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);});
  }
  // clubembleem op de vloer langs de linkerzijlijn
  const im=logoImg(),bt=tex(THREE,512,256,(g)=>{rr(g,20,55,472,146,32);g.fillStyle='rgba(255,209,0,.14)';g.fill();g.lineWidth=5;g.strokeStyle='rgba(255,209,0,.72)';g.stroke();
   if(im){g.save();rr(g,44,72,144,112,18);g.clip();g.drawImage(im,44,70,144,116);g.restore();}
   g.textBaseline='middle';g.fillStyle='rgba(255,209,0,.92)';g.font='900 40px Poppins,system-ui,sans-serif';g.fillText('VOLLEYBAL',208,110);g.fillStyle='rgba(255,255,255,.85)';g.font='800 32px Poppins,system-ui,sans-serif';g.fillText('WOUDENBERG',208,152);});
  const bm=flat(4.4*s,2.2*s,-(hx+1.95*s),hz*.29,new THREE.MeshLambertMaterial({map:bt,transparent:true,opacity:.85,depthWrite:false}),.006);bm.rotation.z=Math.PI/2;
  flat(.08,2*hz,hx+1.3*s,0,new THREE.MeshBasicMaterial({color:C.band,transparent:true,opacity:.35}),.005);
 }
 flat(140,140,0,0,mat(C.apron),-.01);
 if(model.mini){
  const M=model.mini;
  M.courts.forEach(c=>{flat(c.w,c.d,c.x,c.z,courtM,0);flat(c.w*1.6,c.d*1.4,c.x,c.z,poolM,.003);const L=(w,d,x,z)=>flat(w,d,x,z,C.line,.015);
   L(c.w+.05,.05,c.x,c.z-c.d/2);L(c.w+.05,.05,c.x,c.z+c.d/2);L(.05,c.d,c.x-c.w/2,c.z);L(.05,c.d,c.x+c.w/2,c.z);});
  M.nets.forEach(n=>net(n.x0,n.x1,n.z,2.1,.75));
  const cs=M.courts.length?M.courts:[{x:0,z:0,w:4.5,d:10.4}];
  hall(Math.max(...cs.map(c=>Math.abs(c.x)+c.w/2)),Math.max(...cs.map(c=>Math.abs(c.z)+c.d/2)),fk);
  if(M.vakken&&M.vakken.length){const g=new THREE.BufferGeometry().setFromPoints(M.vakken.reduce((a,[p,q])=>a.concat(new THREE.Vector3(p[0],.022,p[1]),new THREE.Vector3(q[0],.022,q[1])),[]));
   scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#fde047'})));}
  if(M.lines.length){const pts=[];M.lines.forEach(([a,b])=>{pts.push(new THREE.Vector3(a[0],.02,a[1]),new THREE.Vector3(b[0],.02,b[1]));});
   const g=new THREE.BufferGeometry().setFromPoints(pts);scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.5})));}
 }else{
  flat(9,18,0,0,courtM,0);flat(12,22,0,1,poolM,.003);
  const L=(w,d,x,z)=>flat(w,d,x,z,C.line,.015);
  L(9.06,.06,0,-9);L(9.06,.06,0,9);L(.06,18.06,-4.5,0);L(.06,18.06,4.5,0);L(9,.06,0,0);L(9,.06,0,-3);L(9,.06,0,3);
  [-1,1].forEach(sd=>[-3,3].forEach(z=>{for(let i=0;i<5;i++)L(.18,.05,sd*(4.72+i*.34),z);}));
  net(-4.5,4.5,0,2.43);
  // antennes rood-wit
  const antT=tex(THREE,8,64,(g)=>{for(let i=0;i<18;i++){g.fillStyle=i%2?'#ffffff':'#e11d48';g.fillRect(0,i*64/18,8,64/18+1);}});antT.magFilter=THREE.NearestFilter;
  [-4.5,4.5].forEach(x=>add(new THREE.CylinderGeometry(.014,.014,1.8,8),new THREE.MeshBasicMaterial({map:antT}),x,2.33,.015));
  hall(4.5,9,1);
 }
 // vlakken op de vloer (verdedigingsvakken, blokschaduw)
 const polys=(model.polys||[]).map((p,i)=>{const sh=new THREE.Shape(p.pts.map(q=>new THREE.Vector2(q[0],-q[1])));
  const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:p.op,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.y=.008+i*.0005;scene.add(m);return {p,m};});
 // ring onder de speler: schaduw in het midden, gloeiende rand met dunne binnenring en een pijltje voor de kijkrichting
 const ringT=tex(THREE,256,256,(g)=>{const s=g.createRadialGradient(128,128,0,128,128,62);s.addColorStop(0,'rgba(0,0,0,.6)');s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(0,0,256,256);
  const o=g.createRadialGradient(128,128,52,128,128,108);o.addColorStop(0,'rgba(255,255,255,0)');o.addColorStop(.55,'rgba(255,255,255,.3)');o.addColorStop(.75,'rgba(255,255,255,.1)');o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(0,0,256,256);
  g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=14;g.lineWidth=8;g.beginPath();g.arc(128,128,78,0,Math.PI*2);g.stroke();
  g.shadowBlur=0;g.globalAlpha=.4;g.lineWidth=2;g.beginPath();g.arc(128,128,64,0,Math.PI*2);g.stroke();g.globalAlpha=1;
  g.fillStyle='#fff';g.shadowBlur=10;g.beginPath();g.moveTo(128,12);g.lineTo(111,42);g.lineTo(145,42);g.closePath();g.fill();});
 const blobT=tex(THREE,64,64,(g)=>{const s=g.createRadialGradient(32,32,0,32,32,32);s.addColorStop(0,'rgba(0,0,0,.55)');s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(0,0,64,64);});
 const ringG=new THREE.PlaneGeometry(1.38,1.38),blobG=new THREE.PlaneGeometry(1,1);
 // spelers en materiaal
 const actors=[];
 const objMesh=it=>{const g=new THREE.Group();const B=(w,h,d,c,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.y=y==null?h/2:y;g.add(m);return m;};
  switch(it.kind){
   case 'mat':B(1,.1,1.8,'#2563eb');break;
   case 'dikkemat':B(1.4,.4,2,'#1d4ed8');break;
   case 'kast':B(.6,1,1.2,'#92400e');break;
   case 'bank':B(.3,.4,3,'#a16207');break;
   case 'kar':B(.5,.6,.7,'#64748b');[[-.1,-.15],[.1,.1],[0,.2]].forEach(q=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.11,12,10),mat(C.ball));b.position.set(q[0],.68,q[1]);g.add(b);});break;
   case 'stoel':B(.45,.45,.45,'#78350f');break;
   case 'doel':[-.6,.6].forEach(x=>{const p=B(.06,1,.06,'#e2e8f0');p.position.x=x;});B(1.26,.06,.06,'#e2e8f0',1);break;
   case 'muur':B(it.len||6,2.4,.25,'#475569');break;
   case 'koord':{const c=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,it.len||1.6,6),mat('#e11d48'));c.rotation.x=Math.PI/2;c.position.y=1.3;g.add(c);break;}
   case 'korf':{const p=B(.04,1.6,.04,'#334155');const r=new THREE.Mesh(new THREE.TorusGeometry(.25,.03,8,20),mat('#fb923c'));r.rotation.x=Math.PI/2;r.position.y=1.6;g.add(r);break;}
   case 'zone':{const z=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.6),new THREE.MeshBasicMaterial({color:'#fde047',transparent:true,opacity:.3}));z.rotation.x=-Math.PI/2;z.position.y=.012;g.add(z);break;}
   case 'ladder':{[-.25,.25].forEach(x=>{const p=B(.04,.02,4.7,'#fde047',.012);p.position.x=x;});for(let i=0;i<7;i++){const r=B(.55,.02,.04,'#fde047',.012);r.position.z=-2.35+i*.78;}break;}
   case 'grootbal':{const b=new THREE.Mesh(new THREE.SphereGeometry(.3,20,14),mat('#f8fafc'));b.position.y=.3;g.add(b);break;}
   case 'tekst':{const t=tex(THREE,256,128,c=>{c.fillStyle='#fde047';c.font='900 '+(it.tekst.length>4?48:84)+'px Poppins,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(it.tekst,128,64);});
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(1.1,.55,1);s.position.y=/^[\w+ .-]*$/.test(it.tekst)?.3:1.9;g.add(s);break;}
   case 'lint':{B(.06,.5,.06,'#e11d48',2.05);break;}
   case 'hoepel':{const r=new THREE.Mesh(new THREE.TorusGeometry(.35,.025,8,24),mat('#f8fafc'));r.rotation.x=Math.PI/2;r.position.y=.03;g.add(r);break;}
   case 'pylon':{const k=model.mini?1:1.25;B(.34*k,.03,.34*k,'#f97316');const c=new THREE.Mesh(new THREE.ConeGeometry(.14*k,.4*k,18),mat('#f97316'));c.position.y=.2*k+.03;g.add(c);
    const r=new THREE.Mesh(new THREE.CylinderGeometry(.047*k,.066*k,.06*k,18),mat('#ffffff'));r.position.y=.25*k+.03;g.add(r);break;}
   default:return null;}
  if(it.kind!=='zone'&&it.kind!=='tekst'&&it.kind!=='ladder'&&it.kind!=='koord'&&it.kind!=='lint'){const s=new THREE.Mesh(blobG,new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=.006;s.scale.setScalar(1.3);g.add(s);}
  return g;};
 // gestileerde speler naar het voorbeeld: shirt (met strepen en code op de rug), broek, hoofd met haar, armen en benen met schoenen.
 // Per shirtkleur worden hoofd/broek/kraag, een arm en een been elk tot één vorm samengevoegd.
 const rigs={};
 const rig=(jersey,acc,shoe)=>{const key=jersey+acc+shoe;if(rigs[key])return rigs[key];
  const Cy=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||12);
  const core=mergeCol(THREE,[[Cy(.165,.175,.24,14),C.shorts,0,.8,0,1.08,1,.82],[new THREE.TorusGeometry(.11,.022,6,16),acc,0,1.44,0,1,1,1,Math.PI/2],
   [Cy(.055,.065,.1,10),C.skin,0,1.48,0],[new THREE.SphereGeometry(.135,16,12),C.skin,0,1.63,0,.92,1.06,.96],[new THREE.SphereGeometry(.139,14,8,0,Math.PI*2,0,Math.PI*.56),C.hair,0,1.645,.015,.93,1.04,.98]]);
  const arm=mergeCol(THREE,[[Cy(.068,.058,.2),jersey,0,-.09,0],[Cy(.052,.042,.36),C.skin,0,-.35,0],[new THREE.SphereGeometry(.046,8,8),C.skin,0,-.54,0]]);
  const leg=mergeCol(THREE,[[Cy(.082,.072,.22),C.shorts,0,-.1,0],[Cy(.062,.048,.44),C.skin,0,-.42,0],[new THREE.BoxGeometry(.095,.085,.22),shoe,0,-.69,-.045]]);
  return rigs[key]={core,arm,leg};};
 const torsoG=new THREE.CylinderGeometry(.21,.16,.56,16,1,false,Math.PI);
 const nets=model.mini?model.mini.nets.map(n=>n.z):[0];
 const shirt=(jersey,acc,print,text)=>{
  const t=tex(THREE,256,128,(g,w,h)=>{g.fillStyle=jersey;g.fillRect(0,0,w,h);g.fillStyle=acc;g.fillRect(58,12,9,h-12);g.fillRect(189,12,9,h-12);
   if(text){g.fillStyle=print;g.font='900 '+(text.length>3?32:42)+'px Poppins,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,60);}});
  return new THREE.MeshLambertMaterial({map:t});};
 model.items.forEach(it0=>{
  if(it0.kind!=='player'){const g=objMesh(it0);if(!g)return;scene.add(g);actors.push({it:it0,g});return;}
  let col=String(it0.color||'#94a3b8').toLowerCase();col=BRIGHT[col]||(lum(col)<.28?'#'+new THREE.Color(col).lerp(new THREE.Color('#ffffff'),.45).getHexString():col);
  const it=Object.assign({},it0,{color:col});
  // shirts: zwart met gele strepen en de code in de rolkleur; de libero in geel; kinderen bij de mini's (zonder label) in hun teamkleur
  const lib=/^(LIB|L)$/i.test(it.label||''),kid=!it.label;
  const jersey=kid?col:lib?C.band:C.jersey,acc=kid?C.jersey:lib?C.jersey:C.band,shoe=lib||kid?C.jersey:C.band,print=lib?C.jersey:col;
  const R=rig(jersey,acc,shoe);
  const k=it.kid?.78:1,g=new THREE.Group(),body=new THREE.Group(),fig=new THREE.Group();
  const M=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);fig.add(o);return o;};
  M(R.core,vcol);
  const tor=M(torsoG,shirt(jersey,acc,print,it.label),0,1.16,0);tor.scale.set(1.12,1,.78);
  const arms=[-1,1].map(s=>M(R.arm,vcol,s*.26,1.38,0));arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*.08;});
  const legs=[-1,1].map(s=>M(R.leg,vcol,s*.105,.76,0));
  fig.scale.setScalar(k);body.add(fig);g.add(body);
  let lab=null;if(it.label||it.tag){const lb=lab=label(THREE,it.naam||it.label||it.tag,it.tag?'#ffffff':it.color);lb.position.y=2.12*k;g.add(lb);}
  const ring=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({map:ringT,color:it.color,transparent:true,depthWrite:false}));ring.position.y=.018;ring.scale.setScalar(k);scene.add(ring);
  let hl=null;if(it.ring){hl=new THREE.Mesh(new THREE.RingGeometry(.55,.62,40),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9,depthWrite:false}));hl.rotation.x=-Math.PI/2;hl.position.y=.02;scene.add(hl);}
  scene.add(g);actors.push({it,rol:it0.color,g,body,fig,lab,legs,arms,ring,hl,k,ang:null,amp:0,dist:0,prev:null});
 });
 // bal: geel met blauwe banen, draait mee; een taps toelopende gele lichtstreep erachter
 const ballT=tex(THREE,256,128,(g,w,h)=>{g.fillStyle=C.ball;g.fillRect(0,0,w,h);
  for(let s=0;s<3;s++){g.fillStyle=s===1?'#f8fafc':C.ball2;g.beginPath();const x0=s*85+10;g.moveTo(x0,0);for(let v=0;v<=h;v+=4)g.lineTo(x0+28*Math.sin(v/h*Math.PI),v);for(let v=h;v>=0;v-=4)g.lineTo(x0+34+28*Math.sin(v/h*Math.PI),v);g.closePath();g.fill();}
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let s=0;s<6;s++){g.beginPath();g.moveTo(s*43,0);g.lineTo(s*43,h);g.stroke();}});
 const ballM=new THREE.MeshLambertMaterial({map:ballT,emissive:0x2a2200});
 const br=model.mini?.12:.15,TR=16;
 const balls=model.balls.map(b=>{const m=new THREE.Mesh(new THREE.SphereGeometry(br,22,16),ballM);scene.add(m);
  const sh=new THREE.Mesh(blobG,new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;scene.add(sh);
  let ring=null;if(b.color){ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.025,8,24),new THREE.MeshBasicMaterial({color:b.color}));scene.add(ring);}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TR*2*3),3));
  const col=new Float32Array(TR*2*3),tc=new THREE.Color(b.color||'#ffd100');for(let i=0;i<TR;i++){const a=Math.pow(1-i/TR,1.5)*.8;for(let j=0;j<2;j++){col[(i*2+j)*3]=tc.r*a;col[(i*2+j)*3+1]=tc.g*a;col[(i*2+j)*3+2]=tc.b*a;}}
  tg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const idx=[];for(let i=0;i<TR-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}tg.setIndex(idx);
  const trail=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide}));trail.frustumCulled=false;scene.add(trail);
  return {b,m,sh,ring,trail,hist:[]};});
 // hulplijnen (Jeugd & Senioren): bolletjes langs de baan van de bal en een ring waar hij aankomt; pijl op de vloer voor wie loopt
 const gd=[];
 if(model.guides&&model.guides.length){const dotG=new THREE.SphereGeometry(.045,8,6),dotM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9,depthWrite:false});
  const endG=new THREE.RingGeometry(.32,.42,32),endM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});
  const flG=new THREE.CircleGeometry(.07,10),coneG=new THREE.ConeGeometry(.17,.42,14);
  model.guides.forEach(g=>{const grp=new THREE.Group();
   if(g.kind==='bal'){g.pts.forEach(q=>{const m=new THREE.Mesh(dotG,dotM);m.position.set(q[0],q[1],q[2]);grp.add(m);});
    const r=new THREE.Mesh(endG,endM);r.rotation.x=-Math.PI/2;r.position.set(g.end[0],.025,g.end[1]);grp.add(r);}
   else{let col=String(g.color||'#ffd100').toLowerCase();col=BRIGHT[col]||col;const fm=basic(col);
    const dx=g.to[0]-g.from[0],dz=g.to[1]-g.from[1],L=Math.hypot(dx,dz),n=Math.max(2,Math.floor(L/.32));
    for(let k=1;k<n;k++){const u=k/n;if(u*L>L-.45)break;const m=new THREE.Mesh(flG,fm);m.rotation.x=-Math.PI/2;m.position.set(g.from[0]+dx*u,.03,g.from[1]+dz*u);grp.add(m);}
    const c=new THREE.Mesh(coneG,fm);c.position.set(g.to[0]-dx/L*.3,.05,g.to[1]-dz/L*.3);c.rotation.set(Math.PI/2,0,0);c.rotation.z=0;
    // kegel ligt plat op de vloer en wijst in de looprichting
    c.lookAt(g.to[0],.05,g.to[1]);c.rotateX(Math.PI/2);grp.add(c);}
   grp.visible=false;scene.add(grp);gd.push({g,grp});});}
 const near=z=>{let best=nets[0]||0;nets.forEach(n=>{if(Math.abs(n-z)<Math.abs(best-z))best=n;});return best;};
 const turn=(a,b,t)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+d*t;};
 const V1=new THREE.Vector3(),V2=new THREE.Vector3(),V3=new THREE.Vector3();
 function update(f,camera){
  if(model.tick)model.tick();
  for(const a of actors){const p=a.it.pos(f);const vis=!!p;a.g.visible=vis;if(a.ring)a.ring.visible=vis;if(a.hl)a.hl.visible=vis;if(!p)continue;
   const h=a.it.lift?a.it.lift(f):0;a.g.position.set(p[0],h,p[1]);
   if(!a.fig)continue;
   // lopen: benen en armen zwaaien mee met de verplaatsing; springen: armen omhoog
   let step=a.prev?Math.hypot(p[0]-a.prev[0],p[1]-a.prev[1]):0;if(step>.8)step=0;
   const dx=a.prev?p[0]-a.prev[0]:0,dz=a.prev?p[1]-a.prev[1]:0;a.prev=[p[0],p[1]];
   a.dist+=step;a.amp=a.amp*.8+Math.min(.6,step*7/a.k)*.2;
   let want;
   if(a.it.kid&&step>.004)want=Math.atan2(-dx,-dz);
   else if(a.it.kid)want=a.ang==null?(model.mini&&model.mini.nets.length?(p[1]>near(p[1])?0:Math.PI):-Math.PI/2):a.ang;
   else want=p[1]>near(p[1])?0:Math.PI;
   a.ang=a.ang==null?want:turn(a.ang,want,.25);a.fig.rotation.y=a.ang;
   const sw=Math.sin(a.dist*5.2/a.k)*a.amp,up=Math.min(1,h/.45);
   a.legs[0].rotation.x=sw*(1-up)+up*.35;a.legs[1].rotation.x=-sw*(1-up)+up*.15;
   a.arms.forEach((m,i)=>{m.rotation.x=(.3-(i?sw:-sw)*.8)*(1-up)+up*2.8;});
   if(a.it.tilt)a.body.rotation.z=a.it.tilt(f);
   a.ring.position.set(p[0],.018,p[1]);a.ring.rotation.set(-Math.PI/2,0,a.ang);
   if(a.hl){a.hl.position.set(p[0],.02,p[1]);a.hl.scale.setScalar(1+.08*Math.sin(performance.now()/180));}}
  for(const o of balls){const q=o.b.at(f);const vis=!!q;o.m.visible=o.sh.visible=o.trail.visible=vis;if(o.ring)o.ring.visible=vis;if(!q){o.hist.length=0;continue;}
   const last=o.hist[0];if(last&&Math.hypot(q[0]-last[0],q[1]-last[1],q[2]-last[2])>2.5)o.hist.length=0;
   if(last){const d=Math.hypot(q[0]-last[0],q[2]-last[2]);o.m.rotation.x+=d*4;o.m.rotation.z+=d*1.5;}
   o.hist.unshift([q[0],q[1],q[2]]);if(o.hist.length>TR)o.hist.length=TR;
   // lichtstreep: lint dat naar de camera kijkt en smaller wordt naar achteren
   const pa=o.trail.geometry.attributes.position,H=o.hist;
   for(let i=0;i<TR;i++){const v=H[Math.min(i,H.length-1)],w=H[Math.min(i+1,H.length-1)];
    V1.set(v[0]-w[0],v[1]-w[1],v[2]-w[2]);V2.set(camera.position.x-v[0],camera.position.y-v[1],camera.position.z-v[2]);V3.crossVectors(V1,V2);
    const L=V3.length(),wd=br*.85*(1-i/TR);if(L>1e-6)V3.multiplyScalar(wd/L);else V3.set(0,0,0);
    pa.setXYZ(i*2,v[0]+V3.x,v[1]+V3.y,v[2]+V3.z);pa.setXYZ(i*2+1,v[0]-V3.x,v[1]-V3.y,v[2]-V3.z);}
   pa.needsUpdate=true;
   o.m.position.set(q[0],q[1],q[2]);const sz=Math.max(.3,1-q[1]/6);o.sh.position.set(q[0],.012,q[2]);o.sh.scale.setScalar(br*4.5*(1.3-sz*.3));o.sh.material.opacity=sz;
   if(o.ring){o.ring.position.copy(o.m.position);o.ring.lookAt(camera.position);}}
  for(const P of polys)if(P.p.vis)P.m.visible=P.p.vis(f);
  for(const G of gd)G.grp.visible=f>=G.g.t0-.004&&f<G.g.t1+.012;
 }
 function dispose(){scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});}
 return {scene,update,dispose,spelers:actors.filter(a=>a.fig),balls};
}
// standpunten: afstand, draaiing om het veld, hoek vanaf boven, middelpunt (meters); k = schaal (mini's kleiner)
const VIEWS={achter:{r:17,th:0,ph:.78,tz:1.2},boven:{r:25,th:0,ph:.02,tz:0},zij:{r:17,th:Math.PI/2,ph:.85,tz:0},overkant:{r:17,th:Math.PI,ph:.78,tz:-1.2}};
function aim(O,name,asp,model){const v=VIEWS[name],k=(model&&model.k)||1;
 // eigen standpunt van een model (vergelijk.js: dichter op onze helft); de andere standpunten blijven gewoon
 if(name==='achter'&&model&&model.cam){const c=model.cam;O.r=c.r*(asp>1?1+(asp-1)*.9:1);O.th=c.th;O.ph=c.ph;O.tg.set(c.x,.8,c.z);return;}
 O.r=model&&model.fit&&name==='zij'?model.fit(asp):v.r*k*(name==='zij'?Math.max(1,asp)*1.1:name==='boven'?Math.max(1,asp*.75):(asp<1?1.15:1.05+(asp-1)*1.1));O.th=v.th;O.ph=v.ph;O.tg.set(0,.8*Math.min(1,k+.2),v.tz*k);}
function place(O,camera){O.ph=Math.max(.02,Math.min(1.5,O.ph));O.r=Math.max(3,Math.min(45,O.r));
 camera.position.set(O.tg.x+O.r*Math.sin(O.ph)*Math.sin(O.th),O.tg.y+O.r*Math.cos(O.ph),O.tg.z+O.r*Math.sin(O.ph)*Math.cos(O.th));camera.lookAt(O.tg);}

// ---------- door de ogen van een speler ----------
// Tik op een speler (in het gewone veld of in het grote venster) en je kijkt vanaf zijn plek mee. De blik volgt de bal;
// slepen is zelf rondkijken. E = {a: speler, yaw, pitch: blik, dy, dp: zelf gedraaid, bal: gevolgde bal}
const OOG=1.63,HFOV=82; // ooghoogte (meter, keer de schaal van de speler) en kijkhoek in de breedte (graden)
const klem=(v,a,b)=>Math.max(a,Math.min(b,v));
const hoek=d=>{while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
const naamVan=(B,a)=>a.it.naam||a.it.label||a.it.tag||'Speler '+(B.spelers.indexOf(a)+1);
// welke speler staat er onder je vinger? x,y in pixels binnen een beeld van w bij h; ruim genomen, want spelers zijn klein
function spelerBij(B,camera,x,y,w,h,niet){
 const v=new window.THREE.Vector3();let best=null,bd=1e9;
 camera.updateMatrixWorld();
 B.spelers.forEach(a=>{if(a===niet||!a.g.visible)return;const p=a.g.position,q=[0,1.95].map(m=>{v.set(p.x,p.y+m*a.k,p.z);const d=v.distanceTo(camera.position);v.project(camera);return {x:(v.x+1)/2*w,y:(1-v.y)/2*h,z:v.z,d};});
  if(q[0].z>1||q[1].z>1)return;
  const dx=q[1].x-q[0].x,dy=q[1].y-q[0].y,L=dx*dx+dy*dy,u=L?klem(((x-q[0].x)*dx+(y-q[0].y)*dy)/L,0,1):0;
  const d=Math.hypot(x-q[0].x-u*dx,y-q[0].y-u*dy),breed=Math.max(24,.35*a.k*h/2/Math.tan(camera.fov*Math.PI/360)/q[0].d);
  if(d<breed&&d/breed+q[0].d*.01<bd){bd=d/breed+q[0].d*.01;best=a;}});
 return best;
}
// waar kijkt de speler naar? Naar de bal; bij meer set-opties tegelijk naar de eigen bal, anders naar het midden ervan
function kijkpunt(B,E,oog){
 const z=B.balls.filter(o=>o.m.visible);if(!z.length){E.bal=null;return null;}
 const eigen=z.find(o=>o.b.color&&o.b.color===E.a.rol);if(eigen)return eigen.m.position;
 if(z.length>1&&z.every(o=>o.b.color)){const c=new window.THREE.Vector3();z.forEach(o=>c.add(o.m.position));return c.divideScalar(z.length);}
 // meer ballen (mini's): de dichtstbijzijnde, en pas wisselen als een andere duidelijk dichterbij is
 const d=o=>o.m.position.distanceTo(oog),n=z.reduce((a,b)=>d(b)<d(a)?b:a);
 if(!E.bal||!z.includes(E.bal)||d(n)<d(E.bal)*.55)E.bal=n;
 return E.bal.m.position;
}
function oogStand(B,E,camera,dt,speelt){
 const a=E.a,g=a.g.position,yaw0=a.ang||0;
 const oog=new window.THREE.Vector3(g.x,g.y+OOG*a.k,g.z),doel=kijkpunt(B,E,oog);
 let wy=yaw0,wp=-.1;
 if(doel){const dx=doel.x-oog.x,dz=doel.z-oog.z,L=Math.hypot(dx,dz);
  // bal bij het eigen lichaam of recht boven het hoofd: niet wild meedraaien
  wy=L>.7?Math.atan2(-dx,-dz):E.yaw==null?yaw0:E.yaw;
  // de bal hoog in beeld houden in plaats van in het midden: dan blijf je ook het veld, het net en je teamgenoten zien
  const el=Math.atan2(doel.y-oog.y,Math.max(L,.7));wp=klem(el>-.1?Math.max(-.1,el-camera.fov*Math.PI/180*.3):el,-.6,.6);}
 else if(a.it.kid){
  // mini's zonder bal (tikspel, estafette): half in de looprichting, half naar de andere kinderen, zodat je het spel ziet
  let x=0,z=0,n=0;B.spelers.forEach(o=>{if(o!==a&&o.g.visible){x+=o.g.position.x-oog.x;z+=o.g.position.z-oog.z;n++;}});
  const L=Math.hypot(x,z)||1;if(n){const vx=x/L-Math.sin(yaw0)*.8,vz=z/L-Math.cos(yaw0)*.8;wy=Math.hypot(vx,vz)>.4?Math.atan2(-vx,-vz):E.yaw==null?yaw0:E.yaw;}}
 const t=E.yaw==null?1:1-Math.exp(-dt*(doel?5:2.5));
 E.yaw=E.yaw==null?wy:E.yaw+hoek(wy-E.yaw)*t;E.pitch=E.pitch==null?wp:E.pitch+(wp-E.pitch)*t;
 // zelf rondgekeken: na het loslaten rustig terug naar de bal, behalve op pauze
 if(speelt&&!E.sleept&&performance.now()-E.los>2000){const b=Math.exp(-dt*1.5);E.dy=hoek(E.dy)*b;E.dp*=b;}
 camera.position.copy(oog);camera.rotation.set(klem(E.pitch+E.dp,-1.3,1.3),E.yaw+E.dy,0,'YXZ');
}
// de speler zelf niet tekenen (je zit in zijn hoofd), labels vlakbij kleiner en een bal tegen je neus weglaten
function oogBeeld(B,E,camera){
 B.spelers.forEach(a=>{const zelf=!!E&&a===E.a;a.body.visible=!zelf;if(!a.lab)return;if(B.nieuw){if(zelf){a.lab.visible=false;a.ring.visible=false;}return;}
  const s=E?klem(a.g.position.distanceTo(camera.position)/7,.3,1):1;a.lab.visible=!zelf;a.lab.scale.set(1.15*s,.575*s,1);});
 if(E)B.balls.forEach(o=>{if(o.m.position.distanceTo(camera.position)<.45){o.m.visible=o.trail.visible=false;if(o.ring)o.ring.visible=false;}});
}

// ---------- groot venster: zelf draaien, zoomen, standpunt, pauze, snelheid ----------
let V=null; // het open venster
function ui(){
 let dlg=document.getElementById('d3');
 if(dlg)return dlg;
 dlg=document.createElement('dialog');dlg.id='d3';dlg.className='noprint';dlg.setAttribute('aria-label','3D-weergave');
 dlg.innerHTML='<div class="d3h"><b></b><button type="button" data-d3="close" aria-label="Sluiten">&#10005; Sluiten</button></div>'
  +'<div class="d3c"><div class="d3msg">3D laden&hellip;</div></div>'
  +'<p class="d3cap" aria-live="polite"></p>'
  +'<div class="d3bar" role="group" aria-label="Standpunt"><button type="button" data-cam="achter">Achter</button><button type="button" data-cam="boven">Boven</button><button type="button" data-cam="zij">Zij</button><button type="button" data-cam="overkant">Overkant</button><button type="button" data-oog="in" aria-label="Door de ogen van een speler">Speler</button></div>'
  +'<div class="d3bar" role="group" aria-label="Door de ogen van een speler" hidden><button type="button" data-oog="uit" class="on">&#8592; Terug naar het veld</button><button type="button" data-oog="-1" aria-label="Vorige speler">&#9664;</button><button type="button" data-oog="1" aria-label="Volgende speler">&#9654;</button></div>'
  +'<div class="d3bar" role="group" aria-label="Afspelen"><button type="button" data-d3="play" aria-label="Pauze">&#10074;&#10074;</button><button type="button" data-d3="reset" aria-label="Opnieuw">&#8634;</button><button type="button" data-spd=".25">0,25x</button><button type="button" data-spd=".5">0,5x</button><button type="button" data-spd="1">1x</button></div>'
  +'<p class="d3n d3tip"></p>';
 document.body.appendChild(dlg);
 dlg.addEventListener('close',stop);
 // Esc: eerst uit de spelersogen, daarna pas het venster dicht
 dlg.addEventListener('cancel',e=>{if(V&&V.E){e.preventDefault();ogen(null);}});
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!V)return;
  if(b.dataset.d3==='close')dlg.close();
  else if(b.dataset.d3==='play'){V.play=!V.play;mark();}
  else if(b.dataset.d3==='reset'){V.t=0;V.play=true;mark();}
  else if(b.dataset.spd){V.spd=+b.dataset.spd;mark();}
  else if(b.dataset.oog){const l=V.B.spelers.filter(a=>a.g.visible),i=V.E?l.indexOf(V.E.a):-1,o=b.dataset.oog;
   ogen(o==='uit'||!l.length?null:o==='in'?l[0]:l[(i+ +o+l.length)%l.length]);}
  else if(b.dataset.cam){V.view=b.dataset.cam;aim(V.O,V.view,V.asp,V.model);place(V.O,V.camera);mark();}});
 return dlg;
}
// naar de ogen van speler a (null = terug naar het veld), met een korte vlucht van de camera
function ogen(a,direct){
 if(!V)return;const c=V.camera,was=!!V.E;
 V.E=a?{a,yaw:null,pitch:null,dy:0,dp:0,bal:null,sleept:false,los:0}:null;
 const rustig=direct||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
 V.vlucht=rustig?null:{t:performance.now(),p:c.position.clone(),q:c.quaternion.clone(),fov:c.fov};
 mark();
 // de knop waar je op tikte is nu verborgen: de focus naar de knop die ervoor in de plaats komt
 if(was!==!!a&&!direct)document.querySelector('#d3 [data-oog='+(a?'uit':'in')+']').focus({preventScroll:true});
}
function camera3(dt){
 const {camera:c,E,O}=V,vf=E?klem(2*Math.atan(Math.tan(HFOV*Math.PI/360)*V.asp)*180/Math.PI,64,84):45;
 if(E)oogStand(V.B,E,c,dt,V.play);else place(O,c);
 let u=1;const F=V.vlucht;
 if(F){u=Math.min(1,(performance.now()-F.t)/550);const e=ease(u);c.position.lerpVectors(F.p,c.position,e);c.quaternion.copy(F.q.clone().slerp(c.quaternion,e));if(u===1)V.vlucht=null;
  F.nu=F.fov+(vf-F.fov)*e;}
 const fov=F?F.nu:vf;if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix();}
 oogBeeld(V.B,E&&u>.75?E:null,c);
}
function mark(){const dlg=document.getElementById('d3');if(!dlg||!V)return;
 const pb=dlg.querySelector('[data-d3=play]');pb.innerHTML=V.play?'&#10074;&#10074;':'&#9654;';pb.setAttribute('aria-label',V.play?'Pauze':'Afspelen');
 dlg.querySelectorAll('[data-spd]').forEach(b=>b.classList.toggle('on',+b.dataset.spd===V.spd));
 dlg.querySelectorAll('[data-cam]').forEach(b=>b.classList.toggle('on',b.dataset.cam===V.view));
 const E=V.E;dlg.querySelector('[data-oog=in]').parentNode.hidden=!!E;dlg.querySelector('[data-oog=uit]').parentNode.hidden=!E;
 dlg.querySelector('[data-oog=in]').hidden=!V.B.spelers.length;
 dlg.querySelector('.d3tip').textContent=E?'Je blik volgt de bal. Sleep om zelf rond te kijken, tik op een andere speler om te wisselen.':(V.B.spelers.length?'Tik op een speler om door zijn of haar ogen te kijken. ':'')+'Sleep om te draaien, knijp of scroll om in te zoomen.';
 const p=dlg.querySelector('.d3oog');if(p){p.hidden=!E;if(E){p.textContent='Door de ogen van '+naamVan(V.B,E.a);p.style.borderColor=E.a.it.color;}}}
function open(model,t0,oog){
 const dlg=ui();vLoss=0;
 dlg.querySelector('.d3h b').textContent=model.title;
 const box=dlg.querySelector('.d3c');box.innerHTML='<div class="d3msg">3D laden&hellip;</div>';
 dlg.querySelector('.d3cap').textContent='';
 if(!dlg.open)dlg.showModal();
 loadThree().then(()=>{if(dlg.open)start(model,box,t0||0,oog);})
  .catch(()=>{box.innerHTML='<div class="d3msg">3D kon niet geladen worden (geen internet?). De 2D-animatie werkt gewoon.</div>';});
}
function start(model,box,t0,oog){
 const THREE=window.THREE;
 stop();
 box.innerHTML='';
 let renderer;
 try{renderer=tekenaar();}catch(e){box.innerHTML='<div class="d3msg">Dit toestel kan geen 3D tonen. De 2D-animatie werkt gewoon.</div>';return;}
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 box.appendChild(renderer.domElement);
 box.insertAdjacentHTML('beforeend','<div class="d3oog" role="status" hidden></div>');
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>{if(V&&V.renderer===renderer)herstelVenster();},300);},false);
 let B;try{B=build(model,renderer,vMooi);}catch(e){if(!e.nieuw)throw e;try{renderer.forceContextLoss();renderer.dispose();}catch(x){}start(model,box,t0,oog);return;}
 const camera=new THREE.PerspectiveCamera(45,1,.1,200);
 const O={r:20,th:0,ph:1.05,tg:new THREE.Vector3(0,.8,0)};
 V={renderer,B,camera,model,O,t:t0,play:true,spd:1,view:'achter',asp:1,raf:0,last:0,ro:null,E:null,vlucht:null,frames:0,slow:0};
 window.__d3=V;
 const size=()=>{const w=box.clientWidth||300,h=box.clientHeight||300;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();V.asp=h/w;};
 const el=renderer.domElement,pts=new Map();let pinch=0,tik=null;
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);tik=pts.size===1?[e.clientX,e.clientY,performance.now()]:null;if(pts.size===2){const [a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}if(V&&V.E)V.E.sleept=true;});
 el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
  // pas echt slepen na een paar pixels: een tik op een speler mag het beeld niet verdraaien
  if(tik){if(Math.hypot(e.clientX-tik[0],e.clientY-tik[1])<8)return;tik=null;pts.set(e.pointerId,[e.clientX,e.clientY]);if(V&&!V.E&&V.view){V.view='';mark();}return;}
  if(V&&V.E){if(pts.size===1){const s=camera.fov*Math.PI/180/(el.clientHeight||300);V.E.dy+=(e.clientX-p[0])*s;V.E.dp=klem(V.E.dp+(e.clientY-p[1])*s,-1.3,1.3);}pts.set(e.pointerId,[e.clientX,e.clientY]);return;}
  if(pts.size===1){O.th-=(e.clientX-p[0])*.008;O.ph-=(e.clientY-p[1])*.006;place(O,camera);}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){O.r*=pinch/d;place(O,camera);if(V&&V.view){V.view='';mark();}}pinch=d;}});
 const up=e=>{pts.delete(e.pointerId);pinch=0;if(V&&V.E&&!pts.size){V.E.sleept=false;V.E.los=performance.now();}
  if(tik&&e.type==='pointerup'&&performance.now()-tik[2]<600&&V&&V.renderer===renderer){const r=el.getBoundingClientRect(),a=spelerBij(V.B,camera,e.clientX-r.left,e.clientY-r.top,r.width,r.height,V.E&&V.E.a);if(a)ogen(a);}
  tik=null;};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('wheel',e=>{e.preventDefault();if(V&&V.E)return;O.r*=Math.exp(e.deltaY*.001);place(O,camera);},{passive:false});
 V.view=model.view||'achter';size();aim(O,V.view,V.asp,model);place(O,camera);
 if(oog!=null&&B.spelers[oog]){B.update((t0/model.dur)%1,camera);ogen(B.spelers[oog],true);}
 V.ro=new ResizeObserver(()=>{size();if(V&&V.view)aim(O,V.view,V.asp,model);place(O,camera);});V.ro.observe(box);
 mark();
 const capEl=document.getElementById('d3').querySelector('.d3cap');
 const loop=ts=>{
  if(!V||V.renderer!==renderer)return;
  if(stuk(renderer)){herstelVenster();return;}
  const dt=V.last?Math.min(.1,(ts-V.last)/1000):0;V.last=ts;
  if(V.play)V.t+=dt*V.spd;
  if(model.seek)model.seek(V.t);
  const f=(V.t/model.dur)%1;
  B.update(f,camera);camera3(dt);
  const c=model.cap(f);if(capEl._c!==c){capEl._c=c;capEl.textContent=c;}
  renderer.render(B.scene,camera);
  if(dt){V.frames++;if(dt>.045)V.stroef=(V.stroef||0)+1;if(dt>.07)V.slow++;
   // hapert het? dan eerst zonder spiegelvloer verder, daarna met de oude tekening
   V.duur=(V.duur||0)+dt;
   if(N&&!V.gemeten&&V.duur>2.5){V.gemeten=true;const zwaar=V.slow>V.frames*.6;
    if(zwaar&&(!vMooi||V.duur/V.frames>.095)){naarOud();herstelVenster(true);return;}
    if(vMooi&&V.stroef>V.frames*.47){vMooi=false;try{localStorage.setItem(SPIEGEL,Date.now());}catch(e){}herstelVenster(true);return;}}
   if(V.frames===90&&V.slow>45)capEl.insertAdjacentHTML('afterend','<p class="d3n">Deze telefoon heeft moeite met 3D. Tik op Sluiten en daarna op 2D voor de gewone animatie.</p>');}
  V.raf=requestAnimationFrame(loop);};
 if(N){const v=V;B.update(0,camera);klaarzetten(renderer,B,camera).then(()=>{if(V===v)v.raf=requestAnimationFrame(loop);});}
 else V.raf=requestAnimationFrame(loop);
}
// groot venster: WebGL kwijt? Opnieuw beginnen op dezelfde plek in de animatie (max. 3 keer, daarna een melding)
let vLoss=0;
const SPIEGEL='vw3dspiegel';
let vMooi=true;try{vMooi=Date.now()-(+localStorage.getItem(SPIEGEL)||0)>14*864e5;}catch(e){} // onthoudt twee weken dat de spiegelvloer te zwaar is
function herstelVenster(rustig){
 if(!V)return;const m=V.model,t=V.t,oog=V.E?V.B.spelers.indexOf(V.E.a):null,box=V.renderer.domElement.parentNode;stop();
 if(!box)return;
 if(!rustig&&++vLoss>3){box.innerHTML='<div class="d3msg">3D lukt nu niet op dit toestel. Sluit het venster; de 2D-animatie werkt gewoon.</div>';return;}
 start(m,box,t,oog);
}
// de nieuwe stijl is te zwaar voor dit toestel: verder met de oude tekening (twee weken onthouden)
function naarOud(even){if(!N)return;hosts.forEach(h=>{if(h.B)h.B.dispose();h.B=null;h.sig='';h.w=0;});if(R){const r=R;R=null;try{r.forceContextLoss();r.dispose();}catch(e){}}
 zetStijl(null);cost=0;costN=0;losses=0;if(!even)try{localStorage.setItem(TRAAG,Date.now());}catch(e){}window.dispatchEvent(new Event('vvw3dstijl'));setTimeout(ensure,50);}
function stop(){
 if(!V)return;cancelAnimationFrame(V.raf);if(V.ro)V.ro.disconnect();
 if(V.model.release)V.model.release();
 V.B.dispose();try{V.renderer.forceContextLoss();}catch(e){}V.renderer.dispose();if(V.renderer.domElement)V.renderer.domElement.remove();V=null;window.__d3=null;
}

// ---------- ingebouwde 3D: standaard over elke 2D-animatie ----------
// Eén gedeelde WebGL-tekenaar; elk zichtbaar veld krijgt een gewoon canvas waarin het beeld wordt gekopieerd.
const KEY='vw3d';
const store={get(){try{return localStorage.getItem(KEY);}catch(e){return null;}},set(v){try{localStorage.setItem(KEY,v);}catch(e){}}};
let want3d=store.get()!=='2d',broken=false; // broken: geen WebGL/three.js of te traag toestel
const hosts=[],bySvg=new WeakMap();
let bezig=false;
let R=null,io=null,ro=null,raf=0,lastTs=0,cost=0,costN=0;
const on=()=>want3d&&!broken;
function btns(h){const live=on()&&!!h.B&&!h.err,show=!broken&&(live||!want3d);
 h.bar.style.display=show?'':'none';
 const k=(live?'1':'0')+show;if(h.bk===k)return;h.bk=k;
 h.bar.innerHTML=live?'<button type="button" data-a3="open" aria-label="Draaibaar 3D-venster openen">&#10530; Draaien</button><button type="button" data-a3="mode" aria-label="Toon 2D-animatie">2D</button>':'<button type="button" data-a3="mode" aria-label="Toon 3D-animatie">3D</button>';}
function refresh(){hosts.forEach(h=>{h.wrap.classList.toggle('a3on',on()&&!!h.B);btns(h);});
 // terug naar 2D: de 2D-tekening van rotaties/verdediging weer bijwerken (die stond stil zolang 3D erover lag)
 try{if(typeof rotDraw==='function')rotDraw();if(typeof defDraw==='function')defDraw();}catch(e){}
 kick();}
function svgOf(h){return h.kind==='rot'?h.wrap.querySelector('#rotSvg svg'):h.kind==='def'?h.wrap.querySelector('#dSvg svg'):h.svg;}
function modelOf(h){
 if(h.kind==='mini')return miniModel(h.svg);
 // eigen mini-oefening (eigen.js, svg.eig3): model uit de oefening zelf, op een miniveld
 if(h.kind==='eig'){const o=(window.__eig3||{})[h.svg.dataset.eid];return o&&window.eigenMiniModel?window.eigenMiniModel(o):null;}
 if(h.kind==='sen'){const st=h.wrap.closest('.stp'),id=st&&st.dataset.senid,d=id&&(window.SEN||[]).find(x=>x.id===id);return d?senModel(d):null;}
 if(h.kind==='gf')return window.vvwGf?window.vvwGf.model(h.svg.dataset.gf):null; // goed naast fout (vergelijk.js)
 if(h.kind==='rot')return typeof ROT!=='undefined'?rotModel(rotN):null;
 if(h.kind==='def')return typeof getDef==='function'?defModel():null;
}
function frameOf(h){
 if(h.kind==='mini'){const T=h.model&&h.model.dur;if(!N||!(T<1e6))return 0;try{return (h.svg.getCurrentTime()%T)/T;}catch(e){return 0;}}
 if(h.kind==='eig'){const D=+h.svg.dataset.d||9;try{return (h.svg.getCurrentTime()%D)/D;}catch(e){return 0;}}
 if(h.kind==='sen'){let D=9;try{const t=JSON.parse(h.svg.getAttribute('data-tm')||'null');if(t&&t.d>0)D=t.d;}catch(e){}try{return (h.svg.getCurrentTime()%D)/D;}catch(e){return 0;}}
 if(h.kind==='gf')return window.vvwGf?window.vvwGf.tijd():0;
 if(h.kind==='rot')return (typeof rotF!=='undefined'?rotF:0)/4;
 if(h.kind==='def')return (typeof dF!=='undefined'?dF:0)/3;
 return 0;
}
function sigOf(h){if(h.kind==='rot')return 'r'+rotN+(window.vvwRotNamen?JSON.stringify(window.vvwRotNamen.n):'');if(h.kind==='def'){const g=getDef();return g.key+dMode+dInsp+dAll;}
 if(h.kind==='sen'){const st=h.wrap.closest('.stp');return 's'+(st&&st.dataset.senid);}
 if(h.kind==='eig')return 'e'+h.svg.dataset.eid;
 if(h.kind==='gf')return 'g'+h.svg.dataset.gf;
 return 'm'+h.svg.getAttribute('aria-label')+h.svg.childElementCount;}
function addHost(kind,target){
 let wrap;
 if(kind==='rot'||kind==='def'){wrap=target.parentNode&&target.parentNode.classList.contains('a3w')?target.parentNode:null;
  if(!wrap){wrap=document.createElement('div');wrap.className='a3w';target.parentNode.insertBefore(wrap,target);wrap.appendChild(target);}}
 else{const p=target.parentNode;
  if(p&&p.classList&&p.classList.contains('a3w'))wrap=p; // kopie (bijv. groot scherm): opnieuw opbouwen
  else{wrap=document.createElement('div');wrap.className='a3w';p.insertBefore(wrap,target);wrap.appendChild(target);}}
 hosts.filter(x=>x.wrap===wrap).forEach(drop);
 wrap.querySelectorAll(':scope>canvas.a3c,:scope>.a3b').forEach(n=>n.remove());
 wrap.classList.remove('a3on');
 const cv=document.createElement('canvas');cv.className='a3c';cv.setAttribute('aria-hidden','true');wrap.appendChild(cv);
 const bar=document.createElement('div');bar.className='a3b noprint';wrap.appendChild(bar);
 const h={kind,wrap,svg:kind==='rot'||kind==='def'?null:target,cv,ctx:cv.getContext('2d'),bar,B:null,model:null,sig:'',vis:false,w:0,hgt:0};
 if(h.svg)bySvg.set(h.svg,h);
 hosts.push(h);btns(h);
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.a3==='mode'){want3d=!want3d;store.set(want3d?'3d':'2d');if(want3d)ensure();refresh();}
  else if(b.dataset.a3==='open'){const m=modelOf(h);if(!m)return;open(m,h.kind==='mini'?m.now():frameOf(h)*m.dur);}});
 // tik op een speler in het gewone veld: meteen het grote venster, door de ogen van die speler
 // (de luisteraar hangt aan het blok zelf; bij opnieuw opbouwen niet dubbel)
 wrap._a3h=h;if(!wrap._a3t){wrap._a3t=true;wrap.addEventListener('click',e=>{const h=wrap._a3h;if(!on()||!h||!h.B||!h.cam||h.small||V||e.target.closest('button,a'))return;
  const r=h.cv.getBoundingClientRect(),a=spelerBij(h.B,h.cam,e.clientX-r.left,e.clientY-r.top,r.width,r.height);if(!a)return;
  const m=modelOf(h);if(!m)return;e.preventDefault();e.stopPropagation();open(m,h.kind==='mini'?m.now():frameOf(h)*m.dur,h.B.spelers.indexOf(a));});}
 if(io)io.observe(wrap);if(ro)ro.observe(wrap);
 return h;
}
function drop(h){const i=hosts.indexOf(h);if(i>=0)hosts.splice(i,1);if(io)io.unobserve(h.wrap);if(ro)ro.unobserve(h.wrap);if(h.B)h.B.dispose();h.B=null;}
function scan(){
 document.querySelectorAll('svg.scn,svg.senv,svg.eig3,svg.gf3').forEach(s=>{if(!bySvg.has(s)&&!s.classList.contains('tmsv'))addHost(s.classList.contains('scn')?'mini':s.classList.contains('eig3')?'eig':s.classList.contains('gf3')?'gf':'sen',s);});
 ['rotSvg','dSvg'].forEach(id=>{const el=document.getElementById(id);if(el&&!hosts.some(h=>h.wrap.contains(el)))addHost(id==='rotSvg'?'rot':'def',el);});
 kick();
}
let scanQ=0;
function queueScan(){if(scanQ)return;scanQ=requestAnimationFrame(()=>{scanQ=0;scan();});}
function ensure(){
 if(R||broken||bezig)return;
 loadThree().then(()=>{
  if(R||bezig)return;
  try{const c=document.createElement('canvas'),r=tekenaar({canvas:c});r.setPixelRatio(1);r.setScissorTest(true);
   if(N&&!stuk(r)){bezig=true;N.voorbereid(r).catch(()=>{}).then(()=>{bezig=false;if(R){r.dispose();return;}if(!N){r.dispose();ensure();return;}R=r;if(stuk(r)){lost();return;}cost=0;costN=0;kick();});}
   else R=r;
   // WebGL kwijt (bijv. door de videokaart): opnieuw beginnen in plaats van een stilstaand beeld te laten staan
   c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(R&&R.domElement===c)lost();},false);}
  catch(e){broken=true;refresh();return;}
  if(bezig)return;
  if(stuk(R)){R=null;broken=true;refresh();return;} // nieuwe WebGL meteen al kwijt: dan 2D
  cost=0;costN=0;kick();
 }).catch(()=>{/* geen internet: 2D blijft */});
}
function stuk(r){try{const g=r.getContext();return !g||g.isContextLost();}catch(e){return true;}}
function lost(){const r=R;if(!r)return;R=null;cost=0;costN=0;
 hosts.forEach(h=>{h.B=null;h.sig='';h.w=0;h.wrap.classList.remove('a3on');try{h.ctx.clearRect(0,0,h.cv.width,h.cv.height);}catch(e){}btns(h);});try{r.dispose();}catch(e){}
 if(++losses<=3){if(losses===3&&N){naarOud();return;}setTimeout(ensure,500);}else{broken=true;refresh();}}
let losses=0;
// telefoon of klein scherm: in de pagina zonder spiegelvloer en met lichtere figuren; het grote venster mag mooier
const krap=()=>innerWidth<900||(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
function klaarzetten(r,B,cam){return Promise.race([r.compileAsync(B.scene,cam).catch(()=>{}),new Promise(k=>setTimeout(k,4000))]);}
function kick(){if(!raf&&on()&&hosts.some(h=>h.vis&&!h.small))raf=requestAnimationFrame(loop);}
function loop(ts){
 raf=0;
 if(!on()||!R)return;
 // WebGL stilletjes kwijt (gebeurt op telefoons na de achtergrond, soms zonder melding): dan zou het veld zwart blijven
 if(stuk(R)){lost();return;}
 if(V){raf=requestAnimationFrame(loop);return;} // groot venster open: even niet
 // zo vloeiend als het scherm (meestal 60 beelden per seconde); alleen als het tekenen zwaar is, terug naar ~30
 if(cost>18&&ts-lastTs<31){raf=requestAnimationFrame(loop);return;}
 lastTs=ts;
 const t0=performance.now();
 const dpr=Math.min(1.5,window.devicePixelRatio||1);
 for(const h of hosts.slice())if(!h.wrap.isConnected||(h.svg&&!h.svg.isConnected))drop(h);
 const act=[];
 for(const h of hosts){if(!h.vis||h.small)continue;const s=svgOf(h);if(!s)continue;const r=s.getBoundingClientRect();if(r.width<20||r.height<20)continue;
  const wr=h.wrap.getBoundingClientRect();act.push({h,r,wr,s});}
 // alleen wat in beeld is (en de laatste twee) blijft opgebouwd: elke zaal kost geheugen op de videokaart
 if(N){act.forEach(a=>{a.h.gezien=ts;});hosts.filter(h=>h.B&&!h.vis).sort((a,b)=>b.gezien-a.gezien).slice(2).forEach(h=>{h.B.dispose();h.B=null;h.sig='';});}
 let need=[1,1];act.forEach(a=>{need[0]=Math.max(need[0],Math.round(a.r.width*dpr));need[1]=Math.max(need[1],Math.round(a.r.height*dpr));});
 const cur=R.getSize(new THREE.Vector2());if(need[0]>cur.x||need[1]>cur.y)R.setSize(Math.max(need[0],cur.x),Math.max(need[1],cur.y),false);
 const H=R.domElement.height;
 let wacht=false,bouw=false; // in dit beeld een animatie (opnieuw) opgebouwd: telt niet mee voor "te traag"
 for(const a of act){const h=a.h;
  try{
  if(h.err)continue;
  const sig=sigOf(h);
  if(!h.B||h.sig!==sig){if(h.B)h.B.dispose();h.B=null;h.model=modelOf(h);if(!h.model){h.wrap.classList.remove('a3on');btns(h);continue;}h.B=build(h.model,R,!krap());h.sig=sig;bouw=true;
   h.cam=new THREE.PerspectiveCamera(45,1,.1,200);h.O={r:20,th:0,ph:1.05,tg:new THREE.Vector3(0,.8,0)};h.w=0;
   // nieuwe stijl: de videokaart bereidt zich op de achtergrond voor; tot die tijd blijft de 2D-animatie gewoon lopen
   if(N){const B=h.B;B.update(frameOf(h),h.cam);B.klaar=false;klaarzetten(R,B,h.cam).then(()=>{B.klaar=true;if(h.B===B){h.wrap.classList.add('a3on');btns(h);}kick();});}
   else{h.wrap.classList.add('a3on');btns(h);}}
  if(h.B.klaar===false){wacht=true;continue;}
  const w=Math.round(a.r.width*dpr),hh=Math.round(a.r.height*dpr);
  if(h.w!==w||h.hgt!==hh){h.w=w;h.hgt=hh;h.cv.width=w;h.cv.height=hh;h.cam.aspect=w/hh;h.cam.updateProjectionMatrix();aim(h.O,h.model.view||'achter',hh/w,h.model);place(h.O,h.cam);}
  const st=h.cv.style,L=(a.r.left-a.wr.left)+'px',T=(a.r.top-a.wr.top)+'px';
  if(st.left!==L)st.left=L;if(st.top!==T)st.top=T;st.width=a.r.width+'px';st.height=a.r.height+'px';
  h.B.update(frameOf(h),h.cam);
  R.setViewport(0,0,w,hh);R.setScissor(0,0,w,hh);R.render(h.B.scene,h.cam);
  h.ctx.drawImage(R.domElement,0,H-hh,w,hh,0,0,w,hh);
  // eigen mini-animatie: de stapzin onderin over het 3D-beeld (de 2D-tekening met de zin is in 3D verborgen)
  if(h.kind==='mini'&&h.model.cap){const c=h.model.cap(frameOf(h));if(c){const g=h.ctx,fs=Math.max(11,Math.round(hh*.05));g.font='800 '+fs+'px Poppins,system-ui,sans-serif';
   const tw=Math.min(w-16,g.measureText(c).width+fs*1.2);g.fillStyle='rgba(10,12,18,.78)';g.fillRect((w-tw)/2,hh-fs*2.1,tw,fs*1.7);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(c,w/2,hh-fs*1.25,w-24);}}
  }catch(e){ // deze animatie lukt niet in 3D: toon 2D en ga door met de rest
   if(e&&e.nieuw)return;
   h.err=true;h.B=null;h.wrap.classList.remove('a3on');btns(h);if(window.console)console.warn('3D',e);if(window.vvwFout)vvwFout(e);}
 }
 // te traag? dan terug naar 2D voor deze sessie
 // (opbouwen na openen, wisselen of herstel duurt eenmalig lang en telde eerst mee: daardoor viel 3D na herstel weg)
 if(teTraag(ts,act.length&&!bouw&&!wacht)){naarOud();return;}
 if(act.length&&!bouw&&!wacht){cost=cost*.9+(performance.now()-t0)*.1;costN++;
  if(costN>60&&cost>40){if(N){naarOud();return;}broken=true;refresh();return;}}
 if(act.length&&R)raf=requestAnimationFrame(loop);
}
function init(){
 io=new IntersectionObserver(es=>{es.forEach(e=>{const h=hosts.find(x=>x.wrap===e.target);if(h)h.vis=e.isIntersecting;});if(on())ensure();kick();},{rootMargin:'100px'});
 ro=new ResizeObserver(es=>{es.forEach(e=>{const h=hosts.find(x=>x.wrap===e.target);if(!h)return;h.small=e.contentRect.width<200;h.wrap.classList.toggle('a3sm',h.small);});kick();});
 hosts.forEach(h=>{io.observe(h.wrap);ro.observe(h.wrap);});
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;
  if(n.matches('svg.scn,svg.senv,svg.eig3,svg.gf3')||(n.nodeName!=='svg'&&n.querySelector&&n.querySelector('svg.scn,svg.senv,svg.eig3,svg.gf3'))){queueScan();return;}}}).observe(document.body,{childList:true,subtree:true});
 scan();
 if(on())ensure();
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(R&&stuk(R))lost();if(V&&stuk(V.renderer))herstelVenster();}kick();});
 window.addEventListener('pageshow',e=>{if(e.persisted&&R&&stuk(R))lost();});
}

// ---------- knoppen ----------
window.open3D=open;
window.d3Sen=id=>{const d=(window.SEN||[]).find(x=>x.id===id);if(!d)return;const h=hosts.find(x=>x.kind==='sen'&&x.wrap.closest('.stp')&&x.wrap.closest('.stp').dataset.senid===id);{const m=senModel(d);open(m,h?frameOf(h)*m.dur:0);}};
window.d3Rot=()=>{if(typeof ROT!=='undefined'&&typeof rotN!=='undefined')open(rotModel(rotN),rotF/4*(4/.48));};
window.d3Def=()=>{if(typeof getDef==='function')open(defModel(),dF/3*(3/.48));};
window.__a3={hosts,state:()=>({want3d,broken,ready:!!R}),gl:()=>R,senModel,miniModel,rotModel,defModel,build:(m,r)=>build(m,r,false),tekenaar,stijl:()=>N?'nieuw':'oud',zonderKaart,tempo:(ts,tel)=>{if(teTraag(ts,tel))naarOud();}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
