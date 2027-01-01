// build(model) in de nieuwe stijl. Zelfde afspraak als in 3d.js: {scene, update(f, camera), dispose, spelers, balls}.
import {THREE,V,Figuur,vorm,materiaal} from './speler.js';
import {plan,houding} from './beweging.js';
import {miniVast} from './mini.js';
import {spullen} from './spullen.js';
export {miniVast,plan,houding};
import {zaal,plaat,normaal,omgevingVoor} from './zaal.js';
const GEEL='#ffd100',lum=c=>{const n=parseInt(c.slice(1),16);return((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255;};
let plooi=null,balT=null; // gedeeld door alle scènes, één keer getekend
// plooien in shirt en broek: schuine trekplooien onder de oksels, losse golven bij de zoom en fijne stofstructuur
function plooien(){if(plooi)return plooi;const R=(a,b)=>Math.sin(a*12.9898+b*78.233)*43758.5453%1,rn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=t=>t*t*(3-2*t),h=(a,b)=>{const r=R(a&15,b&15);return r<0?r+1:r;};return (h(i,j)*(1-s(u))+h(i+1,j)*s(u))*(1-s(v))+(h(i,j+1)*(1-s(u))+h(i+1,j+1)*s(u))*s(v);};
 return plooi=normaal(512,(x,y)=>{const hx=(x*2%1)-.5,vy=1-y,w=rn(x*16,vy*16)*.9;const schuin=Math.pow(.5+.5*Math.sin((vy*11+Math.abs(hx)*13+w*1.8)),3),golf=Math.pow(.5+.5*Math.sin(hx*40+vy*5+w*2.2),2.5);
  const laag=Math.max(0,1-vy*2.2),mid=Math.exp(-(((vy-.5)/.26)**2));return schuin*mid*.9+golf*(.35+laag)*.9+w*.4+((x*512|0)+(y*512|0))%2*.05;},2.1);}
// shirt en broek als plaatje: links de voorkant, rechts de rug
function shirtPlaat(o,mooi){const W=mooi?1024:512;return plaat(W,W/2,(g)=>{g.scale(W/1024,W/1024);const H=512,PY=y=>H-(y-.734)/.941*H,PX=(x,rug)=>rug?768-x*640:256+x*640;
 g.fillStyle=o.shirt;g.fillRect(0,0,1024,H);
 for(const rug of [0,1]){for(const s of [-1,1]){ // zijbaan en schouderbies
   g.fillStyle=o.bies;g.beginPath();g.moveTo(PX(s*.152,rug),PY(1.4));g.lineTo(PX(s*.172,rug),PY(1.4));g.quadraticCurveTo(PX(s*.118,rug),PY(1.18),PX(s*.182,rug),PY(.93));g.lineTo(PX(s*.15,rug),PY(.93));g.quadraticCurveTo(PX(s*.095,rug),PY(1.18),PX(s*.152,rug),PY(1.4));g.fill();
   g.save();g.strokeStyle=o.bies;g.lineWidth=7;g.beginPath();g.moveTo(PX(s*.085,rug),PY(1.6));g.lineTo(PX(s*.33,rug),PY(1.44));g.stroke();g.restore();}
  g.strokeStyle=o.bies;g.lineWidth=10;g.beginPath();g.ellipse(PX(0,rug),PY(1.625),50,rug?16:40,0,0,Math.PI*2);g.stroke();
  const t=o.tekst;if(t){g.fillStyle=o.druk;g.textAlign='center';g.textBaseline='middle';const fs=rug?(t.length>3?74:t.length>2?98:118):52;g.font='900 '+fs+'px "Barlow Condensed",Poppins,Arial,sans-serif';g.fillText(t,PX(0,rug),PY(rug?1.33:1.36),rug?138:96);}
  if(rug&&o.club){g.fillStyle=o.bies;g.font='700 22px Poppins,Arial,sans-serif';g.fillText('WOUDENBERG',PX(0,rug),PY(1.475));}}
 // broek
 g.fillStyle=o.broek;g.fillRect(0,PY(.94),1024,H);g.fillStyle=o.bies;for(const rug of [0,1])for(const s of [-1,1])g.fillRect(PX(s*.222,rug)-5,PY(.94),10,H);});}
function balPlaat(){return plaat(1024,512,(g,w,h)=>{const d=g.createImageData(w,h),D=d.data,gl=[246,190,0],bl=[16,62,158],wt=[238,240,244],co=new Float32Array(w),si=new Float32Array(w),v=[0,0,0];
 for(let x=0;x<w;x++){const ph=(x+.5)/w*2*Math.PI;co[x]=-Math.cos(ph);si[x]=Math.sin(ph);}
 for(let y=0,i=0;y<h;y++){const th=(y+.5)/h*Math.PI,st=Math.sin(th);v[1]=Math.cos(th);for(let x=0;x<w;x++,i+=4){v[0]=co[x]*st;v[2]=si[x]*st;const a0=Math.abs(v[0]),a1=Math.abs(v[1]),a2=Math.abs(v[2]),a=a1>a0?(a2>a1?2:1):a2>a0?2:0,m=a===0?a0:a===1?a1:a2,p=v[(a+1)%3]/m,q=v[(a+2)%3]/m;
  const zw=p+.22*Math.sin(q*1.57)*(v[a]>0?1:-1)*(1-p*p),z=(zw+1)*1.5,b=Math.min(2,Math.floor(z)),r=Math.min(Math.abs(z-Math.round(z))/1.5,1-Math.max(Math.abs(p),Math.abs(q))),c=b===1?bl:a===1||b===0?gl:wt,n=.45+.55*Math.min(1,r/.022);D[i]=c[0]*n;D[i+1]=c[1]*n;D[i+2]=c[2]*n;D[i+3]=255;}}g.putImageData(d,0,0);});}
// zware dingen vooraf, in stapjes, zodat de pagina intussen gewoon reageert
export async function voorbereid(r){const adem=()=>new Promise(k=>setTimeout(k,0));await adem();balT=balT||balPlaat();await adem();vorm('laag',0);vorm('laag',1);vorm('laag',2);await adem();omgevingVoor(r);await adem();}
function label(t,kleur){const c=plaat(256,96,g=>{g.font='800 46px Poppins,Arial,sans-serif';const w=Math.min(240,g.measureText(t).width+54),x=128-w/2;g.fillStyle='rgba(7,10,17,.82)';g.beginPath();g.roundRect(x,12,w,62,31);g.fill();g.lineWidth=4;g.strokeStyle=kleur;g.stroke();g.fillStyle=kleur;g.beginPath();g.moveTo(118,76);g.lineTo(138,76);g.lineTo(128,90);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,45);});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:c,depthTest:false,transparent:true,toneMapped:false,fog:false}));s.renderOrder=10;s.layers.set(1);return s;}
const HUID=['#d9a27e','#c98d68','#e3b291','#8a5a3c','#d59b76','#6e4630','#deaa86'],HAAR=['#1d1511','#3a2517','#6b4526','#0f0c0b','#8a6434','#15100e','#4b2f1c'];
const HEL={'#1e293b':GEEL,'#7f1d1d':'#ef4444','#0f766e':'#14b8a6','#6d28d9':'#a78bfa','#b45309':'#fb923c'},A0=V();
const mengWit=(c,w)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),w).getHexString();
// shirts worden gedeeld: hetzelfde shirt in een andere animatie hoeft niet opnieuw getekend te worden
const shirts=new Map();
function shirt(o,mooi){const k=JSON.stringify(o)+mooi;let s=shirts.get(k);if(!s){s={t:shirtPlaat(o,mooi),n:0};shirts.set(k,s);}s.n++;return {t:s.t,los(){s.n--;let vrij=[...shirts].filter(q=>q[1].n<=0);while(vrij.length>14){const q=vrij.shift();q[1].t.dispose();shirts.delete(q[0]);}}};}
const stipG=new THREE.SphereGeometry(.034,8,6),stipM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false,toneMapped:false}),landG=new THREE.RingGeometry(.3,.37,36).rotateX(-Math.PI/2),landM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
const PLATG=/^(zone|tekst|ladder|koord|lint|hoepel|mat|muur)$/;
export function build(model,renderer,opt={}){
 const mooi=opt.mooi!==false,scene=new THREE.Scene(),P=plan(model),Z=zaal(scene,renderer,mooi,model),sp=spullen(scene),weg=[...sp.weg],vrij=[];
 // vlakken op de vloer
 const polys=(model.polys||[]).map((p,i)=>{const sh=new THREE.Shape(p.pts.map(q=>new THREE.Vector2(q[0],-q[1])));const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:p.op*.75,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.006+i*.0006;m.layers.set(1);scene.add(m);return {p,m};});
 const ringT=plaat(256,256,g=>{const o=g.createRadialGradient(128,128,70,128,128,122);o.addColorStop(0,'rgba(255,255,255,0)');o.addColorStop(.62,'rgba(255,255,255,.42)');o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(0,0,256,256);g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(128,128,96,0,7);g.stroke();});
 const vlekT=plaat(64,64,g=>{const s=g.createRadialGradient(32,32,2,32,32,31);s.addColorStop(0,'rgba(0,0,0,.75)');s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(0,0,64,64);});
 const vlekM=new THREE.MeshBasicMaterial({map:vlekT,transparent:true,depthWrite:false}),plat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const spelers=P.S.map((a,i)=>{const it=a.it,kl0=String(it.color||'#94a3b8').toLowerCase(),lib=/^(LIB|L)$/i.test(it.label||''),kl=HEL[kl0]||kl0,rol=lum(kl)<.4?mengWit(kl,.45):kl;
  // wedstrijdbeeld: eigen kant in clubshirt, overkant wit-rood. Oefening: de kleur zegt wie de tegenstander of trainer is. Mini's: teamkleur.
  const over=P.oef?kl0==='#f87171'||kl0==='#ef4444':a.kant<0,tr=P.oef&&!it.kid&&kl0==='#2dd4bf';
  const o=it.kid?{shirt:rol,bies:'#14171e',broek:'#171b24',druk:'#14171e'}:tr?{shirt:'#0f766e',bies:'#e9f7f4',broek:'#1a2230',druk:'#e9f7f4'}:over?{shirt:'#dfe5ee',bies:'#c22338',broek:'#2a3344',druk:'#a31c30'}:lib?{shirt:GEEL,bies:'#14171e',broek:'#14171e',druk:'#14171e'}:{shirt:'#14171e',bies:GEEL,broek:'#12151b',druk:GEEL};
  const eigen=!over&&!tr&&!it.kid,n=(i*5+3)%7,pal=[HUID[n],HAAR[(i*3+1)%7],'#ffffff','#ffffff',over?'#20242d':'#15171c','#e9ecf1',eigen&&!lib?'#22262f':over?'#d5dae3':'#17191f',eigen||it.kid?GEEL:tr?'#2dd4bf':'#c22338','#e9e6e1'];
  const k=a.k,kaart=shirt({...o,club:eigen,tekst:it.kid?'':it.label||it.tag||''},mooi),mat=materiaal(pal,kaart.t,mooi?plooien():null);
  const fig=new Figuur(vorm(mooi?'hoog':'laag',[0,1,0,1,0,2,1][(i*4+2)%7]),mat,k);scene.add(fig.mesh);weg.push(mat);vrij.push(kaart.los);
  const tekst=it.naam||it.label||(/^_/.test(it.tag||'')?'':it.tag);let lab=null;if(tekst){lab=label(tekst,it.kid?'#ffffff':rol);scene.add(lab);}
  const ring=new THREE.Mesh(plat,new THREE.MeshBasicMaterial({map:ringT,color:it.ring?'#ffffff':rol,transparent:true,depthWrite:false,toneMapped:false}));ring.layers.set(1);ring.position.y=.011;scene.add(ring);
  // body: 3d.js verbergt hiermee de speler door wiens ogen je kijkt
  return {it:{...it,color:rol},a,fig,lab,ring,k,rol:it.color,g:new THREE.Object3D(),body:{set visible(v){fig.mesh.visible=v&&fig.zie;}},ang:null};});
 const dingen=model.items.filter(i=>i.kind!=='player').map(it=>{const g=sp.maak(it);if(!g)return null;scene.add(g);return {it,g};}).filter(Boolean);
 const vlek=new THREE.InstancedMesh(plat,vlekM,spelers.length*3+model.balls.length+dingen.length);vlek.frustumCulled=false;vlek.renderOrder=1;scene.add(vlek);
 // bal
 balT=balT||balPlaat();const BR=.118,balM=new THREE.MeshStandardMaterial({map:balT,roughness:.42,emissive:'#3a2c05',emissiveIntensity:.5}),TR=22;
 const balls=model.balls.map((b,j)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(BR,mooi?40:24,mooi?28:16),balM);m.castShadow=true;scene.add(m);
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TR*6),3));const c=new Float32Array(TR*8),tk=b.color?new THREE.Color(b.color):{r:1,g:.82,b:.25};for(let i=0;i<TR;i++)for(let q=0;q<2;q++)c.set([tk.r,tk.g,tk.b,(b.color?.7:.3)*Math.pow(1-i/TR,1.9)],(i*2+q)*4);tg.setAttribute('color',new THREE.BufferAttribute(c,4));
  const ix=[];for(let i=0;i<TR-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}tg.setIndex(ix);const trail=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));trail.frustumCulled=false;trail.layers.set(1);scene.add(trail);
  let ring=null;if(b.color){ring=new THREE.Mesh(new THREE.TorusGeometry(.19,.018,8,32),new THREE.MeshBasicMaterial({color:b.color,toneMapped:false}));ring.layers.set(1);scene.add(ring);}
  return {b,m,trail,ring,j,q:draai(P.ballen[j],P.ev.filter(e=>e.bal===j))};});
 // draaiing van de bal, vooraf uitgerekend: tussen twee contacten draait hij om een vaste as
 function draai(B,ev){const N=P.tijd.length,Q=new Float32Array(N*4),q=new THREE.Quaternion(),d=new THREE.Quaternion(),as=V(1,0,0);let w=0,e=0;
  for(let i=0;i<N;i++){const t=P.tijd[i];while(e<ev.length&&ev[e].t<=t){const v=ev[e++];if(v.soort==='vang'){w=0;continue;}as.set(v.na.z,0,-v.na.x);if(as.lengthSq()<1e-6)as.set(1,0,0);as.normalize();w={smash:26,slag:22,serve:12,set:-3,blok:9,gooi:-4,onder:-4}[v.soort]??-5;}
   if(i){const dx=B.X[i]-B.X[i-1],dz=B.Z[i]-B.Z[i-1],v=Math.hypot(dx,dz,B.Y[i]-B.Y[i-1]);if(B.zie[i]&&B.vast[i]<0&&v>1e-4&&v<1){if(B.Y[i]<BR+.01&&Math.hypot(dx,dz)>1e-4)d.setFromAxisAngle(A0.set(dz,0,-dx).normalize(),Math.hypot(dx,dz)/BR);else d.setFromAxisAngle(as,w/60);q.premultiply(d);}}q.toArray(Q,i*4);}
  return Q;}
 // ---- hulplijnen (Jeugd & Senioren): baan van de bal met landingsring, en looproutes als pijl op de vloer ----
 const gids=(model.guides||[]).map(g=>{const grp=new THREE.Group();grp.visible=false;scene.add(grp);
  if(g.kind==='bal'){const t0=g.t0*model.dur,t1=g.t1*model.dur,Bl=P.ballen[0],ix=t=>Math.max(0,Math.min(P.tijd.length-1,Math.round(t*60)));let a=ix(t0),z=ix(t1);while(a<z&&Bl.vast[a]>=0)a++;{const e=Bl.ev.find(e=>e.zelf&&e.t>=t0-.02&&e.t<t1-.1);if(e)a=Math.max(a,ix(e.t));}
   const n=26,im=new THREE.InstancedMesh(stipG,stipM,n),m=new THREE.Matrix4();for(let i=0;i<n;i++){const q=P.balOp((a+(z-a)*(i+.5)/n)/60,0);im.setMatrixAt(i,m.makeTranslation(q.x,q.y,q.z));}im.layers.set(1);im.frustumCulled=false;grp.add(im);
   const r=new THREE.Mesh(landG,landM);r.position.set(g.end[0],.016,g.end[1]);r.layers.set(1);grp.add(r);}
  else{let c=String(g.color||GEEL).toLowerCase();c=HEL[c]||c;const dx=g.to[0]-g.from[0],dz=g.to[1]-g.from[1],L=Math.hypot(dx,dz),p=[],v=(x,z)=>p.push(x,0,z),e=L-.18,n=Math.max(1,Math.floor((e-.5)/.34));
   const rh=(x0,x1,w)=>{v(x0,-w);v(x0,w);v(x1,w);v(x0,-w);v(x1,w);v(x1,-w);};for(let i=0;i<n;i++){const s=.3+(e-.62)*i/n;rh(s,s+(e-.62)/n*.6,.035);}v(e-.34,-.17);v(e-.34,.17);v(e,0);
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));m.position.set(g.from[0],.013,g.from[1]);m.rotation.y=Math.atan2(-dz,dx);m.layers.set(1);grp.add(m);}
  return {g,grp};});
 const mt=new THREE.Matrix4(),qn=new THREE.Quaternion(),sc=V(),A=V(),B=V(),C=V(),nul=new THREE.Matrix4().makeScale(0,0,0);
 // wie is aan de beurt (volgende of laatste balcontact): die ring licht op
 const beurt=(a,t)=>{let w=0;for(const e of a.ev)w=Math.max(w,Math.min(1,Math.max(0,1-Math.max(e.t-t-.55,t-e.t-.3)/.3)));return w;};
 function update(f,camera){const t=P.naarT(f);let n=0;camera.layers.enable(1);Z.zicht(camera);
  // staat de camera ver weg (staand scherm), dan schuift de nevel mee: het veld blijft helder
  const ver=camera.position.length();scene.fog.near=Math.max(17,ver+3);scene.fog.far=scene.fog.near+29;
  for(const s of spelers){const p=s.it.pos(Math.min(f,.99999)),vis=!!p;s.fig.zie=vis;s.fig.mesh.visible=s.ring.visible=s.g.visible=vis;if(s.lab)s.lab.visible=vis;if(!vis)continue;
   const h=houding(P,s.a,t,s.k);s.fig.zet(h);const w=beurt(s.a,t),hg=s.a.hoog;
   s.g.position.set(h.heup.x,hg+h.lift,h.heup.z);s.ang=h.yaw+Math.PI;
   s.ring.position.set(h.heup.x*.7+p[0]*.3,hg+.011,h.heup.z*.7+p[1]*.3);s.ring.scale.setScalar((1.25+.18*w)*(s.it.kid?.78:1));s.ring.material.opacity=s.it.ring?1:.38+.62*w;
   if(s.lab){const kop=s.fig.p[4];s.lab.position.set(kop.x,kop.y+.47*s.k,kop.z);const d=camera.position.distanceTo(s.lab.position)*(camera.fov?Math.tan(camera.fov*Math.PI/360)/.4142:1),g=Math.max(.3,Math.min(s.it.kid?.95:1.15,d*.072))*(1+.16*w)*(opt.label||1);s.lab.scale.set(g,g*.375,1);s.lab.material.opacity=(.72+.28*w)*Math.min(1,Math.max(0,(d-1.6)/1.2));}
   for(const q of ['L','R']){const v=h.voeten[q],y=Math.max(0,v.p.y-hg),z=Math.max(0,1-y/.5);mt.compose(A.set(v.p.x+Math.sin(v.yaw)*.07,hg+.0085,v.p.z+Math.cos(v.yaw)*.07),qn.setFromAxisAngle(B.set(0,1,0),v.yaw),sc.set(.24*z*s.k+.001,1,.46*z*s.k+.001));vlek.setMatrixAt(n++,mt);}
   mt.compose(A.set(h.heup.x,hg+.0075,h.heup.z),qn.identity(),sc.set(1.05*s.k,1,1.05*s.k));vlek.setMatrixAt(n++,mt);}
  for(const o of dingen){const p=o.it.pos(f);o.g.visible=!!p;if(p)o.g.position.set(p[0],0,p[1]);if(p&&!PLATG.test(o.it.kind)){const r=/dikkemat|kast/.test(o.it.kind)?1.9:o.it.kind==='kar'?1.2:.62;mt.compose(A.set(p[0],.007,p[1]),qn.identity(),sc.set(r,1,r));vlek.setMatrixAt(n++,mt);}}
  const i0=Math.max(0,Math.min(P.tijd.length-1,Math.floor(t*60))),i1=Math.min(P.tijd.length-1,i0+1),ui=Math.max(0,Math.min(1,t*60-i0));
  for(const o of balls){const Bl=P.ballen[o.j],vis=!!Bl.zie[i0];o.m.visible=o.trail.visible=vis;if(o.ring)o.ring.visible=vis;if(!vis)continue;const q=P.balOp(t,o.j);o.m.position.set(q.x,Math.max(BR,q.y),q.z);
   o.m.quaternion.fromArray(o.q,i0*4).slerp(qn.fromArray(o.q,i1*4),ui);
   // korte indrukking bij een harde klap
   let d=0;for(const e of P.ev)if(e.bal===o.j&&Math.abs(t-e.t)<.2&&/smash|blok|slag|serve/.test(e.soort)){const x=(t-e.t)/.045;d=Math.max(d,Math.exp(-x*x)*(e.soort==='blok'?.1:.18));}o.m.scale.set(1+d*.5,1+d*.5,1-d);
   if(o.ring){o.ring.position.copy(o.m.position);o.ring.lookAt(camera.position);}
   const pa=o.trail.geometry.attributes.position,H=[];for(let k=0;k<=TR;k++){const s=t-k*.011,i=Math.max(0,Math.floor(s*60));H.push(s>=0&&Bl.zie[i]&&Bl.vast[i]<0?P.balOp(s,o.j):H[k-1]||q.clone());}
   o.trail.visible=H[0].distanceTo(H[3])>.02;
   if(o.trail.visible){for(let k=0;k<TR;k++){A.subVectors(H[k],H[k+1]);B.subVectors(camera.position,H[k]);C.crossVectors(A,B);const l=C.length();if(l>1e-6)C.multiplyScalar(BR*.8*(1-k/TR)/l);else C.set(0,0,0);pa.setXYZ(k*2,H[k].x+C.x,H[k].y+C.y,H[k].z+C.z);pa.setXYZ(k*2+1,H[k].x-C.x,H[k].y-C.y,H[k].z-C.z);}pa.needsUpdate=true;}
   const z=Math.max(.15,1-q.y/4);mt.compose(A.set(q.x,.009,q.z),qn.identity(),sc.set(.5*(1.3-z*.4),1,.5*(1.3-z*.4)));vlek.setMatrixAt(n++,mt);}
  while(n<vlek.count)vlek.setMatrixAt(n++,nul);vlek.instanceMatrix.needsUpdate=true;
  for(const q of polys)if(q.p.vis)q.m.visible=q.p.vis(f);
  for(const g of gids)g.grp.visible=f>=g.g.t0-.004&&f<g.g.t1;}
 // ---- camera als op tv: volgt de bal rustig en draait bij het stilstaande beeld om het blok heen ----
 const baan=!opt.tv?[]:(()=>{const r=[];for(let i=0;i<P.tijd.length;i++){const b=P.balOp(P.tijd[i]);r.push([b.x,Math.min(3,b.y),b.z]);}const S=45,w=[];let s=0;for(let k=-S*2;k<=S*2;k++){const g=Math.exp(-.5*(k/S)**2);w.push(g);s+=g;}return r.map((_,i)=>[0,1,2].map(k=>w.reduce((t,g,j)=>t+g*r[Math.max(0,Math.min(r.length-1,i+j-S*2))][k],0)/s));})();
 function tv(f,camera,asp){const t=P.naarT(f),i=Math.min(baan.length-1,Math.round(t*60)),b=baan[i],s=P.stil[0];let u=0;if(s){const a=f<s[0]?Math.max(0,1-(s[0]-f)/.16):f>s[1]?Math.max(0,1-(f-s[1])/.16):1;u=a*a*(3-2*a);}
  const dr=s?Math.max(0,Math.min(1,(f-s[0])/(s[1]-s[0]))):0,ver=asp>1?1+(asp-1)*.55:1,A0=[-1.1+b[0]*.35,3.5,8.5],T0=[b[0]*.62+.3,1.15+b[1]*.27,b[2]*.28-.35],hk=-1.12+.8*(dr*dr*(3-2*dr)),A1=[3.4+Math.sin(hk)*5,2.95,Math.cos(hk)*5],T1=[3.35,2.05,0];
  const q=(a,c)=>a+(c-a)*u,tx=q(T0[0],T1[0]),ty=q(T0[1],T1[1]),tz=q(T0[2],T1[2]);camera.position.set(tx+(q(A0[0],A1[0])-tx)*ver,ty+(q(A0[1],A1[1])-ty)*ver,tz+(q(A0[2],A1[2])-tz)*ver);camera.lookAt(tx,ty,tz);}
 function dispose(){scene.traverse(o=>{if(o.userData.weg)o.userData.weg();if(o.isSkinnedMesh){o.skeleton.dispose();return;}if(o.isInstancedMesh)o.dispose();if(o.geometry&&o.geometry!==stipG&&o.geometry!==landG)o.geometry.dispose();if(o.material)for(const m of [].concat(o.material)){if(m===stipM||m===landM)continue;if(m.map!==balT)m.map?.dispose();if(m.normalMap&&m.normalMap!==plooi)m.normalMap.dispose();m.dispose();}});weg.forEach(x=>x.dispose());vrij.forEach(f=>f());Z.key.shadow.map?.depthTexture?.dispose();Z.key.dispose();}
 return {scene,update,dispose,spelers,balls,tv,plan:P,nieuw:true};
}
export function maakRenderer(canvas,mooi){const r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.info.autoReset=false;return r;}
export {THREE};
