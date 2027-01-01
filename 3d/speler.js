// Het spelersfiguur: één vorm voor alle spelers (29 botten), met per speler een eigen kleurenpalet en shirtplaatje.
import * as THREE from '../bieb/three-0.186.1.js';
import DATA from './figuur.json';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
const buf=(s,T)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(b.buffer);};
export const BOT=DATA.bot,bi=Object.fromEntries(BOT.map((b,i)=>[b,i]));
export const R=BOT.map(b=>V(...DATA.J[b]));            // rustplek van elk gewricht
const J=b=>R[bi[b]],TOP={L:V(...DATA.J.topL),R:V(...DATA.J.topR)};
// ---- vorm ----
const vormen={};
export function vorm(stand,haar){const k=stand+haar;if(vormen[k])return vormen[k];
 const delen=DATA[stand].filter(d=>!/^haar/.test(d.naam)||d.naam==='haar'+haar);
 const A={p:[],n:[],c:[],u:[],si:[],sw:[],r:[],i:[]};let b=0;
 for(const d of delen){const p=buf(d.p,Int16Array),n=p.length/3,nn=buf(d.n,Int8Array),c=buf(d.c,Uint8Array),u=d.u?buf(d.u,Uint16Array):null;
  for(let i=0;i<p.length;i++){A.p.push(p[i]/15000);A.n.push(nn[i]/127);A.c.push(c[i]);}
  for(let i=0;i<n;i++){A.u.push(u?u[i*2]/65535:0,u?u[i*2+1]/65535:0);A.r.push(d.reg);}
  A.si.push(...buf(d.si,Uint8Array));{const w=buf(d.sw,Uint8Array);// afgeronde gewichten samen precies 255: anders scheurt de kleding, en hoe verder van het midden van de zaal hoe erger
   for(let i=0;i<w.length;i+=4){let m=i;for(let q=1;q<4;q++)if(w[i+q]>w[m])m=i+q;w[m]+=255-w[i]-w[i+1]-w[i+2]-w[i+3];}A.sw.push(...w);}for(const i of buf(d.i,Uint16Array))A.i.push(i+b);b+=n;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(A.n,3));
 g.setAttribute('color',new THREE.BufferAttribute(Uint8Array.from(A.c),3,true));g.setAttribute('uv',new THREE.Float32BufferAttribute(A.u,2));
 g.setAttribute('reg',new THREE.Float32BufferAttribute(A.r,1));g.setAttribute('skinIndex',new THREE.BufferAttribute(Uint8Array.from(A.si),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(Uint8Array.from(A.sw),4,true));
 g.setIndex(A.i);return vormen[k]=g;}
// ---- materiaal: huid, haar, stof, rubber en leer in één shader ----
//            huid haar shirt broek pad  sok  schoen zool oog
const RUW=[.5,.42,.74,.7,.82,.9,.42,.55,.08],GLANS=[.5,.6,.55,.6,.25,.3,.35,.1,0];
export function materiaal(pal,shirt,plooi,licht){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,map:shirt,roughness:.7,metalness:0,side:THREE.DoubleSide});
 if(plooi){m.normalMap=plooi;m.normalScale.set(.5,.5);}
 const U={uPal:{value:pal.map(c=>new THREE.Color(c))},uRuw:{value:RUW},uGl:{value:GLANS},uRand:{value:new THREE.Color('#bcd4ff').multiplyScalar(.5)}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='attribute float reg;varying float vReg;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvReg=reg;');
  s.fragmentShader='varying float vReg;uniform vec3 uPal[9];uniform float uRuw[9];uniform float uGl[9];uniform vec3 uRand;\n'+s.fragmentShader
   .replace('#include <map_fragment>','int rg=int(vReg+.5);float stof=(rg==2||rg==3)?1.:0.;vec4 tx=texture2D(map,vMapUv);diffuseColor.rgb=uPal[rg]*mix(vec3(1.),tx.rgb,stof);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=uRuw[rg];')
   .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace(/normalScale/g,'(normalScale*stof)'))
   .replace('#include <opaque_fragment>',`float fr=1.-saturate(dot(normal,normalize(vViewPosition)));
    float boven=.35+.65*saturate(normal.y*.5+.6);
    outgoingLight+=uRand*uGl[rg]*pow(fr,3.)*boven;
    if(rg==0)outgoingLight+=diffuseColor.rgb*vec3(.30,.07,.035)*pow(fr,1.6);
    #include <opaque_fragment>`);};
 m.customProgramCacheKey=()=>'speler'+(plooi?1:0);return m;}
// ---- houding naar botten ----
const X=V(1,0,0),Y=V(0,1,0),t1=V(),t2=V(),t3=V(),m4=new THREE.Matrix4(),q1=Q(),q2=Q();
const basis=(d,n,q)=>{t1.copy(d).normalize();t2.copy(n).addScaledVector(t1,-n.dot(t1)).normalize();t3.crossVectors(t1,t2);m4.makeBasis(t1,t2,t3);return q.setFromRotationMatrix(m4);};
const inv=(d,n)=>basis(d,n,Q()).invert();
const RUST={};
for(const s of ['L','R']){const ua=J('la'+s).clone().sub(J('ua'+s)),la=J('hand'+s).clone().sub(J('la'+s)),n=V().crossVectors(ua,la).normalize();
 const ul=J('ll'+s).clone().sub(J('ul'+s)),ll=J('foot'+s).clone().sub(J('ll'+s));
 const f=J('fi'+s).clone().sub(J('hand'+s)).normalize(),th=J('th'+s).clone().sub(J('hand'+s)),palm=V().crossVectors(f,th).multiplyScalar(s==='L'?1:-1).normalize();
 RUST[s]={a:ua.length(),b:la.length(),ua:inv(ua,n),la:inv(la,n),c:ul.length(),d:ll.length(),ul:inv(ul,V(0,0,1)),ll:inv(ll,V(0,0,1)),hand:inv(f,palm),palm,f,zij:V().crossVectors(f,palm).normalize(),hl:TOP[s].distanceTo(J('hand'+s))};}
export const ARM=RUST.L.a+RUST.L.b,BEEN=RUST.L.c+RUST.L.d,HEUP=J('hips').y,ENKEL=J('footL').y,TEEN=J('toeL').clone().sub(J('footL'));
// twee-botten-ik: geeft elleboog/knie; pool = kant waar het gewricht heen buigt
function knik(S,T,a,b,pool,uitE,uitT){const d=V().subVectors(T,S);let l=d.length();const mx=(a+b)*.998;if(l>mx){l=mx;}d.normalize();uitT.copy(S).addScaledVector(d,l);l=Math.max(l,Math.abs(a-b)+.02);
 const ca=Math.max(-1,Math.min(1,(a*a+l*l-b*b)/(2*a*l))),p=pool.clone().addScaledVector(d,-pool.dot(d));if(p.lengthSq()<1e-6)p.set(0,0,1).addScaledVector(d,-d.z);p.normalize();
 uitE.copy(S).addScaledVector(d,a*ca).addScaledVector(p,a*Math.sqrt(1-ca*ca));return p.cross(d).normalize();}
export class Figuur{
 constructor(geo,mat,k){this.k=k;this.mesh=new THREE.SkinnedMesh(geo,mat);this.mesh.frustumCulled=false;this.mesh.castShadow=true;this.mesh.receiveShadow=true;
  this.bot=BOT.map(()=>new THREE.Bone());this.q=BOT.map(Q);this.p=BOT.map(()=>V());
  this.mesh.bind(new THREE.Skeleton(this.bot,R.map(r=>new THREE.Matrix4().makeTranslation(-r.x,-r.y,-r.z))),new THREE.Matrix4());}
 // h: {heup, qHeup, qBorst, handen:{L,R:{p,pool,f,palm,krul}}, voeten:{L,R:{p,yaw,hak,pool,vrij,pitch}}, kijk:Vector3, schouder}
 zet(h){const q=this.q,p=this.p,k=this.k,off=(a,b,Qv,u)=>u.copy(J(b)).sub(J(a)).multiplyScalar(k).applyQuaternion(Qv);
  const I=bi;p[0].copy(h.heup);q[0].copy(h.qHeup);
  q[I.spine].copy(h.qHeup).slerp(h.qBorst,.5);p[I.spine].copy(p[0]).add(off('hips','spine',q[0],t1));
  q[I.chest].copy(h.qBorst);p[I.chest].copy(p[I.spine]).add(off('spine','chest',q[I.spine],t1));
  p[I.neck].copy(p[I.chest]).add(off('chest','neck',q[I.chest],t1));
  // hoofd kijkt naar de bal, begrensd ten opzichte van de borst
  const hoofdP=p[I.neck].clone().add(V(0,.12*k,0)),d=V().subVectors(h.kijk,hoofdP).applyQuaternion(q1.copy(h.qBorst).invert()).normalize();
  let yaw=Math.atan2(d.x,d.z),pit=Math.asin(Math.max(-1,Math.min(1,d.y)));const over=Math.abs(yaw)>2.2?Math.max(0,1-(Math.abs(yaw)-2.2)/.9):1;yaw=Math.max(-1.15,Math.min(1.15,yaw))*over;pit=Math.max(-.6,Math.min(.85,pit));
  const e=new THREE.Euler(-pit*.95,yaw,0,'YXZ');q[I.head].copy(h.qBorst).multiply(q1.setFromEuler(e));q[I.neck].copy(h.qBorst).slerp(q[I.head],.5);
  p[I.head].copy(p[I.neck]).add(off('neck','head',q[I.neck],t1));
  for(const s of ['L','R']){const r=RUST[s],sg=s==='L'?1:-1,H=h.handen[s],c=I['clav'+s],u=I['ua'+s],l=I['la'+s],lt=I['lt'+s],hd=I['hand'+s];
   p[c].copy(p[I.chest]).add(off('chest','clav'+s,q[I.chest],t1));
   // schouder gaat mee omhoog en naar voren als de arm reikt
   const naar=V().subVectors(H.p,p[c]).applyQuaternion(q1.copy(q[I.chest]).invert()).normalize();const op=Math.max(0,naar.y)*.42,vo=Math.max(-.25,Math.min(.35,naar.z*.3));
   q[c].copy(q[I.chest]).multiply(q1.setFromEuler(new THREE.Euler(0,-sg*vo,sg*op,'XYZ')));
   p[u].copy(p[c]).add(off('clav'+s,'ua'+s,q[c],t1));
   const E=V(),T=V(),n=knik(p[u],H.p,r.a*k,r.b*k,H.pool,E,T);
   basis(V().subVectors(E,p[u]),n,q[u]).multiply(r.ua);p[l].copy(E);basis(V().subVectors(T,E),n,q[l]).multiply(r.la);p[hd].copy(T);
   basis(H.f,H.palm,q[hd]).multiply(r.hand);
   // onderarm draait geleidelijk mee met de hand
   const as=V().subVectors(T,E).normalize(),a0=r.palm.clone().applyQuaternion(q[l]),a1=r.palm.clone().applyQuaternion(q[hd]);a0.addScaledVector(as,-a0.dot(as)).normalize();a1.addScaledVector(as,-a1.dot(as)).normalize();
   let tw=Math.atan2(V().crossVectors(a0,a1).dot(as),a0.dot(a1));if(!isFinite(tw))tw=0;
   q[lt].setFromAxisAngle(as,tw*.55).multiply(q[l]);p[lt].copy(E).add(off('la'+s,'lt'+s,q[l],t1));q[l].premultiply(q1.setFromAxisAngle(as,tw*.12));
   const kr=H.krul==null?.35:H.krul,zij=r.zij;
   q[I['fi'+s]].copy(q[hd]).multiply(q1.setFromAxisAngle(zij,kr));p[I['fi'+s]].copy(T).add(off('hand'+s,'fi'+s,q[hd],t1));
   q[I['fd'+s]].copy(q[hd]).multiply(q1.setFromAxisAngle(zij,kr*2.3));p[I['fd'+s]].copy(p[I['fi'+s]]).add(off('fi'+s,'fd'+s,q[I['fi'+s]],t1));
   q[I['th'+s]].copy(q[hd]).multiply(q1.setFromAxisAngle(zij,kr*.5));p[I['th'+s]].copy(T).add(off('hand'+s,'th'+s,q[hd],t1));
   // been
   const F=h.voeten[s],ul=I['ul'+s],ll=I['ll'+s],ft=I['foot'+s],te=I['toe'+s];p[ul].copy(p[0]).add(off('hips','ul'+s,q[0],t1));
   const qy=q2.setFromAxisAngle(Y,F.yaw),enk=V(),teen=TEEN.clone().multiplyScalar(k);let hak=F.hak||0;
   const plek=hk=>{if(F.vrij)return enk.copy(F.p);const qq=Q().copy(qy).multiply(q1.setFromAxisAngle(X,hk));const tp=V(F.p.x,F.p.y+ENKEL*k,F.p.z).add(teen.clone().applyQuaternion(qy));return enk.copy(tp).sub(teen.clone().applyQuaternion(qq));};
   plek(hak);if(!F.vrij)for(let z=0;z<9&&enk.distanceTo(p[ul])>(r.c+r.d)*k*.992;z++){hak+=.11;plek(hak);}
   const K=V(),A=V(),pool=F.pool||V(sg*.16+(F.uit||0)*sg,0,1).applyQuaternion(qy);knik(p[ul],enk,r.c*k,r.d*k,pool,K,A);
   basis(V().subVectors(K,p[ul]),pool,q[ul]).multiply(r.ul);p[ll].copy(K);basis(V().subVectors(A,K),pool,q[ll]).multiply(r.ll);p[ft].copy(A);
   q[ft].copy(qy).multiply(q1.setFromAxisAngle(X,F.vrij?F.pitch||0:hak));p[te].copy(A).add(off('foot'+s,'toe'+s,q[ft],t1));
   q[te].copy(F.vrij?q[ft]:qy);if(!F.vrij&&F.los)q[te].copy(q[ft]);}
  const sc=V(k,k,k);for(let i=0;i<this.bot.length;i++)this.bot[i].matrixWorld.compose(p[i],q[i],sc);}
}
// de botten staan los van de scène; three mag hun matrix niet overschrijven
THREE.Bone.prototype.updateMatrixWorld=function(){};
export {THREE,V,Q};
