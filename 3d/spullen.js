// Materiaal uit de oefeningen in de nieuwe stijl: pionnen, matten, kasten, hoepels, korven en de rest. Elk voorwerp is één vorm met
// kleur per hoekpunt, zodat twintig pionnen bijna niets kosten.
import {THREE} from './speler.js';
import {plaat} from './zaal.js';
const doos=(w,h,d)=>new THREE.BoxGeometry(w,h,d),buis=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),bol=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b);
// delen: [vorm, kleur, x, y, z, draaiing x, draaiing z]
export function samen(delen){const P=[],N=[],K=[];for(const [g0,kleur,x=0,y=0,z=0,rx=0,rz=0] of delen){const g=g0.index?g0.toNonIndexed():g0;g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,0,rz)).setPosition(x,y,z));
  const c=new THREE.Color(kleur),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));K.push(c.r,c.g,c.b);}g.dispose();g0.dispose();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g;}
const pion=()=>{const L=[[.0,.02],[.19,.02],[.19,.045],[.135,.06],[.108,.16]],M=[[.108,.16],[.078,.27]],E=[[.078,.27],[.035,.42],[.022,.43],[0,.43]],d=(q)=>new THREE.LatheGeometry(q.map(v=>new THREE.Vector2(v[0],v[1])),24);return samen([[d(L),'#f4680b'],[d(M),'#f6f7f9'],[d(E),'#f4680b']]);};
const VORM={pylon:pion,
 mat:()=>samen([[doos(1,.06,1.9),'#1f5fd0',0,.03],[doos(1.002,.02,1.902),'#173f8f',0,.012]]),
 dikkemat:()=>samen([[doos(1.5,.34,2.1),'#1d4ed8',0,.19],[doos(1.51,.03,2.11),'#dbe6ff',0,.19],[doos(1.5,.04,2.1),'#14307d',0,.02]]),
 kast:()=>samen([...[.07,.2,.33].map(y=>[doos(.72,.115,1.02),'#b9834c',0,y+.01]),[doos(.7,.02,1),'#4c3217',0,.2],[doos(.74,.16,1.04),'#e6d9c0',0,.5],[doos(.72,.05,1.02),'#8a5c31',0,.42]]),
 bank:()=>samen([[doos(.3,.05,3),'#c98f4e',0,.38],[doos(.1,.06,2.6),'#8a5c31',0,.14],[doos(.28,.36,.06),'#8a5c31',0,.18,-1.2],[doos(.28,.36,.06),'#8a5c31',0,.18,1.2]]),
 stoel:()=>samen([[doos(.44,.04,.44),'#c98f4e',0,.45],[doos(.44,.3,.03),'#c98f4e',0,.75,-.2],...[-1,1].flatMap(x=>[-1,1].map(z=>[buis(.014,.014,.45,8),'#8b97a8',x*.19,.225,z*.19])),...[-1,1].map(x=>[buis(.014,.014,.45,8),'#8b97a8',x*.19,.68,-.2])]),
 doel:()=>samen([...[-.6,.6].map(x=>[buis(.03,.03,1,12),'#eef2f8',x,.5]),[buis(.03,.03,1.26,12),'#eef2f8',0,1,0,0,Math.PI/2]]),
 kar:()=>{const r=[];for(const x of [-.3,.3])for(const z of [-.42,.42])r.push([buis(.012,.012,.62,8),'#aab5c5',x,.5,z],[bol(.04,10,8),'#20242d',x,.06,z],[buis(.012,.012,.2,6),'#aab5c5',x,.14,z]);
  for(const y of [.26,.5,.8]){for(const x of [-.3,.3])r.push([doos(.014,.014,.84),'#aab5c5',x,y]);for(const z of [-.42,.42])r.push([doos(.6,.014,.014),'#aab5c5',0,y,z]);}r.push([doos(.6,.02,.84),'#56627a',0,.25]);
  const k=['#f2b705','#2250a8','#eef0f4'];let i=0;for(const y of [.4,.62])for(const x of [-.17,.06,.2])for(const z of [-.28,0,.27])r.push([bol(.108,14,10),k[i++%3],x+(y>.5?.02:0),y+(i%3)*.012,z]);return samen(r);},
 korf:()=>samen([[buis(.02,.024,1.6,12),'#9aa6b8',0,.8],[buis(.2,.24,.05,24),'#2a3140',0,.03],[new THREE.TorusGeometry(.27,.022,10,32),'#f27b1a',0,1.62,0,Math.PI/2],[new THREE.CylinderGeometry(.265,.2,.32,24,1,true),'#e8d9b8',0,1.46]]),
 hoepel:()=>samen([[new THREE.TorusGeometry(.37,.016,8,40),'#ff5a5f',0,.02,0,Math.PI/2]]),
 ladder:()=>samen([...[-.24,.24].map(x=>[doos(.035,.008,4.7),'#ffd100',x,.006]),...Array.from({length:10},(_,i)=>[doos(.48,.014,.04),'#ffd100',0,.008,-2.3+i*.511])]),
 lint:()=>samen([[doos(.05,.5,.012),'#ff3b53',0,2.18]]),
 grootbal:()=>samen([[bol(.3,32,22),'#eef1f6',0,.3],[new THREE.TorusGeometry(.299,.006,6,40),'#9aa6b8',0,.3],[new THREE.TorusGeometry(.299,.006,6,40),'#9aa6b8',0,.3,0,Math.PI/2]])};
export function spullen(scene){
 const g={},weg=[],mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide});weg.push(mat);
 return {weg,maak(it){
  if(it.kind==='zone'){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffd100',transparent:true,opacity:.26,depthWrite:false}));m.position.y=.007;m.layers.set(1);const o=new THREE.Group();o.add(m);return o;}
  if(it.kind==='tekst'){const gewoon=/^[\w+ .,!?-]*$/.test(it.tekst),t=plaat(256,128,c=>{c.fillStyle='#ffd100';let px=92;do c.font='900 '+px+'px Poppins,Arial,sans-serif';while(c.measureText(it.tekst).width>240&&(px-=4)>16);c.textAlign='center';c.textBaseline='middle';c.fillText(it.tekst,128,66);});
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.scale.set(1.1,.55,1);s.position.y=gewoon?.34:1.75;s.layers.set(1);const o=new THREE.Group();o.add(s);return o;}
  let v=it.kind;if(v==='muur'){const l=it.len||6;v='muur'+l;VORM[v]=VORM[v]||(()=>samen([[doos(l,2.6,.2),'#5b6a82',0,1.3],[doos(l+.02,.12,.22),'#ffd100',0,.9],[doos(l+.02,.05,.22),'#1c2433',0,.03]]));}
  if(v==='koord'){const l=it.len||1.6;v='koord'+l.toFixed(1);VORM[v]=VORM[v]||(()=>samen([[buis(.012,.012,l,8),'#ff3b53',0,1.2,0,Math.PI/2],...[-1,1].map(s=>[buis(.02,.02,1.22,10),'#aab5c5',0,.61,s*l/2]),...[-1,1].map(s=>[buis(.16,.18,.04,20),'#2a3140',0,.02,s*l/2])]));}
  if(!VORM[v])return null;g[v]=g[v]||VORM[v]();const m=new THREE.Mesh(g[v],mat);m.castShadow=m.receiveShadow=true;return m;}};}
