// De zaal: donkere tribunes, ledrand, glanzende vloer met weerspiegeling, net en licht.
import {THREE,V} from './speler.js';
const GEEL='#ffd100';
const plaat=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!o.ruw)t.colorSpace=THREE.SRGBColorSpace;return t;};
export {plaat};
// normaalkaart uit een hoogtefunctie (tegelbaar als de functie dat is)
export function normaal(n,hoogte,sterk){const h=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=hoogte(x/n,y/n);
 return plaat(n,n,g=>{const d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*sterk,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*sterk,l=Math.hypot(dx,dy,1),i=(y*n+x)*4;d.data[i]=(-dx/l*.5+.5)*255;d.data[i+1]=(dy/l*.5+.5)*255;d.data[i+2]=(1/l*.5+.5)*255;d.data[i+3]=255;}g.putImageData(d,0,0);},{rep:true,ruw:true});}
// omgeving voor weerspiegelingen op huid, bal en schoenen: donkere zaal met lampvlakken
function omgeving(renderer){const s=new THREE.Scene(),b=(w,h,d,c,i,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m);return m;};
 const k=b(40,16,50,'#0b1220',1,0,7,0);k.material.side=THREE.BackSide;b(40,.1,50,'#1b2c4c',.9,0,-1,0);
 for(const x of [-7,0,7])for(const z of [-12,-4,4,12])b(3.2,.2,1.1,'#fff4e0',17,x,13,z);
 b(38,.5,.2,GEEL,2.2,0,1.5,-24);b(.2,.5,48,GEEL,1.6,-19,1.5,0);b(.2,.5,48,GEEL,1.6,19,1.5,0);b(.2,5,18,'#4f7fd0',1.2,-19,8,0);
 const p=new THREE.PMREMGenerator(renderer),t=p.fromScene(s,.03);p.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return t;}
// vormen zonder eigen kleur samenvoegen tot één tekenopdracht
function voeg(G){const P=[],N=[],I=[];let b=0;for(const g of G){const p=g.attributes.position,n=g.attributes.normal;P.push(...p.array);N.push(...n.array);for(const i of g.index.array)I.push(i+b);b+=p.count;g.dispose();}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g;}
const envs=new WeakMap();
export function omgevingVoor(r){let e=envs.get(r);if(!e){e=omgeving(r);envs.set(r,e);}return e;}
export function zaal(scene,renderer,mooi,model={}){
 const mini=model.mini,cs=mini?(mini.courts.length?mini.courts:[{x:0,z:0,w:4.5,d:10.4}]):null,hx=cs?Math.max(...cs.map(c=>Math.abs(c.x)+c.w/2)):4.5,hz=cs?Math.max(...cs.map(c=>Math.abs(c.z)+c.d/2)):9;
 scene.background=new THREE.Color('#05070c');scene.fog=new THREE.Fog('#05070c',17,46);
 scene.environment=omgevingVoor(renderer).texture;scene.environmentIntensity=.42;
 // licht: warme hoofdlamp van voren-boven met schaduw, koel tegenlicht achter de spelers
 const key=new THREE.DirectionalLight('#fff1dc',2.7);key.position.set(5.5,15,6.5);key.target.position.set(0,0,-.5);scene.add(key,key.target);
 key.castShadow=true;const sc=key.shadow.camera;sc.left=-hx-4;sc.right=hx+4;sc.top=hz+2;sc.bottom=-hz-2;sc.near=3;sc.far=32;key.shadow.mapSize.setScalar(mooi?2048:1024);key.shadow.bias=-.0004;key.shadow.normalBias=.018;key.shadow.radius=mooi?3.2:2;
 const r1=new THREE.DirectionalLight('#8fb6ff',1.5);r1.position.set(-8,8,-13);scene.add(r1);
 const r2=new THREE.DirectionalLight('#ffd78a',.8);r2.position.set(10,6,-9);scene.add(r2);
 const r3=new THREE.DirectionalLight('#9cc0ff',.55);r3.position.set(-9,7,10);scene.add(r3);
 scene.add(new THREE.HemisphereLight('#a9c4ee','#22304a',.5));
 // ---- vloer: één vorm met kleur per hoekpunt; licht in het midden, donker naar de rand ----
 const pos=[],col=[],uv=[],vl=(x0,z0,x1,z1,y,c,nx=1,nz=1)=>{const kk=new THREE.Color(c);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=x0+(x1-x0)*i/nx,b=x0+(x1-x0)*(i+1)/nx,p=z0+(z1-z0)*j/nz,q=z0+(z1-z0)*(j+1)/nz;
  for(const [x,z] of [[a,p],[a,q],[b,q],[a,p],[b,q],[b,p]]){pos.push(x,y,z);uv.push(x/2,z/2);const d=Math.hypot(x/(hx+4),z/(hz+3.5)),l=Math.max(.16,1.12-.62*d*d);col.push(kk.r*l,kk.g*l,kk.b*l);}}};
 vl(-24,-26,24,26,0,'#27303f',24,26);vl(-60,-60,-24,60,0,'#27303f',4,8);vl(24,-60,60,60,0,'#27303f',4,8);vl(-24,-60,24,-26,0,'#27303f',4,3);vl(-24,26,24,60,0,'#27303f',4,3);const L=(w,d,x,z,c='#f4f7fb')=>vl(x-w/2,z-d/2,x+w/2,z+d/2,.004,c,Math.ceil(w/2),Math.ceil(d/2));
 // schuine lijn op de vloer (looproutes en vakken van de mini's)
 const S=(a,b,w,c)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)return;const nx=-dz/l*w/2,nz=dx/l*w/2,kk=new THREE.Color(c);for(const [x,z] of [[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]+nx,a[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]]){pos.push(x,.005,z);uv.push(x/2,z/2);col.push(kk.r,kk.g,kk.b);}};
 if(mini){for(const c of cs){vl(c.x-c.w/2,c.z-c.d/2,c.x+c.w/2,c.z+c.d/2,.002,'#3470b3',5,10);L(c.w+.05,.05,c.x,c.z-c.d/2);L(c.w+.05,.05,c.x,c.z+c.d/2);L(.05,c.d,c.x-c.w/2,c.z);L(.05,c.d,c.x+c.w/2,c.z);}
  // stippellijnen: looproutes wit en zacht, vakken geel
  const stip=(a,b,w,c,aan,uit)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/(aan+uit))),p=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];for(let i=0;i<n;i++)S(p(i/n),p((i+aan/(aan+uit))/n),w,c);};
  for(const [a,b] of mini.lines||[])stip(a,b,.035,'#a9c3e2',.22,.14);for(const [a,b] of mini.vakken||[])stip(a,b,.05,'#ffd100',.2,.12);}
 else{vl(-4.5,-9,4.5,-3,.002,'#2c5f9e',6,6);vl(-4.5,3,4.5,9,.002,'#2c5f9e',6,6);vl(-4.5,-3,4.5,3,.002,'#3f78bb',6,6);
  L(9.05,.05,0,-9);L(9.05,.05,0,9);L(.05,18,-4.5,0);L(.05,18,4.5,0);L(9,.05,0,0);L(9,.05,0,-3);L(9,.05,0,3);
  for(const s of [-1,1])for(const z of [-3,3])for(let i=0;i<5;i++)L(.15,.05,s*(4.72+i*.35),z);}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));{const n=new Float32Array(pos.length);for(let i=1;i<n.length;i+=3)n[i]=1;fg.setAttribute('normal',new THREE.BufferAttribute(n,3));}
 const rs=(()=>{let s=3;return()=>(s=s*16807%2147483647)/2147483647;})(),korrel=new Float32Array(256*256).map(rs);
 const vn=normaal(256,(x,y)=>korrel[((y*256|0)%256)*256+((x*256|0)%256)],.35);
 const fm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:0,normalMap:vn,normalScale:new THREE.Vector2(.18,.18),envMapIntensity:.35,side:THREE.DoubleSide});
 const floor=new THREE.Mesh(fg,fm);floor.receiveShadow=true;scene.add(floor);
 if(mooi){ // weerspiegeling: de zaal nog eens van onder de vloer bekeken, klein en zacht
  const rt=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:0}),cam=new THREE.PerspectiveCamera(),tm=new THREE.Matrix4(),dir=V(),op=V();
  cam.layers.set(0);fm.onBeforeCompile=s=>{s.uniforms.uSp={value:rt.texture};s.uniforms.uTm={value:tm};
   s.vertexShader='uniform mat4 uTm;varying vec4 vSp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvSp=uTm*modelMatrix*vec4(transformed,1.);');
   s.fragmentShader='uniform sampler2D uSp;varying vec4 vSp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`vec2 su=vSp.xy/vSp.w+(normal.xy-normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz).xy)*.03;
    vec3 sp=textureLod(uSp,su,1.6).rgb*.4+textureLod(uSp,su+vec2(0.,.006),2.6).rgb*.35+textureLod(uSp,su+vec2(0.,.014),3.6).rgb*.25;
    float fz=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight=mix(outgoingLight,sp,.11+.5*fz);
    #include <opaque_fragment>`);};
  floor.onBeforeRender=(ren,sc2,camera)=>{if(camera===cam||ren.getRenderTarget()===rt)return;const cp=V().setFromMatrixPosition(camera.matrixWorld);if(cp.y<.05)return;
   camera.getWorldDirection(dir);op.copy(cp).add(dir);cam.position.set(cp.x,-cp.y,cp.z);cam.up.set(0,1,0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));cam.up.y*=-1;cam.lookAt(op.x,-op.y,op.z);
   cam.projectionMatrix.copy(camera.projectionMatrix);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
   tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
   const old=ren.getRenderTarget(),au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;floor.visible=false;ren.setRenderTarget(rt);ren.clear();ren.render(sc2,cam);ren.setRenderTarget(old);floor.visible=true;ren.shadowMap.autoUpdate=au;};
  floor.userData.weg=()=>rt.dispose();}
 // ---- tribunes: getrapt, met getekende stoelen; donker en rustig ----
 const stoel=plaat(256,256,(g)=>{g.fillStyle='#0a0e16';g.fillRect(0,0,256,256);for(let i=0;i<4;i++){const x=i*64;const gr=g.createLinearGradient(0,30,0,250);gr.addColorStop(0,'#3b4a66');gr.addColorStop(.5,'#222c40');gr.addColorStop(1,'#0c111b');g.fillStyle=gr;g.beginPath();g.roundRect(x+7,40,50,170,12);g.fill();g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+14,46,36,4);}},{rep:true});
 const tr=plaat(4,64,(g)=>{g.fillStyle='#0a0d14';g.fillRect(0,0,4,64);g.fillStyle='#1b2333';g.fillRect(0,0,4,6);},{rep:true});
 const sp=[],su=[],sk=[],tp=[],tu=[],tk=[],ri=9;
 const wand=(w,x,z,ry)=>{const m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),q=(P,U,K,a,b,c,d,u0,v0,u1,v1,l)=>{for(const [p,uu] of [[a,[u0,v0]],[b,[u1,v0]],[c,[u1,v1]],[a,[u0,v0]],[c,[u1,v1]],[d,[u0,v1]]]){const r=V(...p).applyMatrix4(m);P.push(r.x,r.y,r.z);U.push(...uu);const r2=Math.max(0,1-Math.abs(p[0])/(w*.62))*.6+.4;K.push(l*r2,l*r2,l*r2);}};
  for(let i=0;i<ri;i++){const y=1.25+i*.5,zz=-i*.85,l=.85*Math.pow(.84,i);q(tp,tu,tk,[-w/2,y,zz],[w/2,y,zz],[w/2,y,zz-.85],[-w/2,y,zz-.85],0,0,1,1,l);q(sp,su,sk,[-w/2,y,zz-.45],[w/2,y,zz-.45],[w/2,y+.62,zz-.58],[-w/2,y+.62,zz-.58],0,0,w/2.2,1,l);}};
 const ex=hx+7-(mini?2.2:0),ez=hz+6-(mini?2:0);wand(2*ex+1,0,-ez,0);wand(2*ex+1,0,ez,Math.PI);wand(2*ez+1,-ex,0,Math.PI/2);wand(2*ez+1,ex,0,-Math.PI/2);
 const gm=(P,U,K)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g;};
 // de treden per kant: staat de camera achter een tribune (staand scherm), dan gaat die kant uit en blijft de vloer zichtbaar
 const tm=new THREE.MeshBasicMaterial({map:tr,vertexColors:true}),nT=tp.length/4,wanden=[0,1,2,3].map(i=>new THREE.Mesh(gm(tp.slice(i*nT,(i+1)*nT),tu.slice(i*nT/3*2,(i+1)*nT/3*2),tk.slice(i*nT,(i+1)*nT)),tm));
 const zicht=c=>{const p=c.position;wanden[0].visible=p.z>-ez;wanden[1].visible=p.z<ez;wanden[2].visible=p.x>-ex;wanden[3].visible=p.x<ex;};
 scene.add(new THREE.Mesh(gm(sp,su,sk),new THREE.MeshBasicMaterial({map:stoel,vertexColors:true})),...wanden);
 // ledborden rond het veld
 const led=plaat(1024,64,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#14110a');a.addColorStop(1,'#050505');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=GEEL;g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3);g.font='900 36px Poppins,Arial,sans-serif';g.textBaseline='middle';g.fillText('VOLLEYBAL',60,34);g.fillStyle='#fff';g.fillText('WOUDENBERG',300,34);g.fillStyle='#3aa0ff';for(let i=0;i<5;i++){g.beginPath();g.moveTo(640+i*62,14);g.lineTo(672+i*62,14);g.lineTo(654+i*62,50);g.lineTo(622+i*62,50);g.fill();}},{rep:true});
 const bp=[],bu=[],bk=[];const bord=(w,x,z,ry)=>{const m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),n=Math.round(w/8);for(const [p,u] of [[[-w/2,.12,0],[0,0]],[[w/2,.12,0],[n,0]],[[w/2,.9,0],[n,1]],[[-w/2,.12,0],[0,0]],[[w/2,.9,0],[n,1]],[[-w/2,.9,0],[0,1]]]){const r=V(...p).applyMatrix4(m);bp.push(r.x,r.y,r.z);bu.push(...u);bk.push(1,1,1);}};
 bord(2*ex-.6,0,-ez+.6,0);bord(2*ex-.6,0,ez-.6,Math.PI);bord(2*ez-1.6,-ex+.6,0,Math.PI/2);bord(2*ez-1.6,ex-.6,0,-Math.PI/2);
 const lm=new THREE.Mesh(gm(bp,bu,bk),new THREE.MeshBasicMaterial({map:led}));lm.material.color.setScalar(.95);scene.add(lm);
 // ---- publiek (5-1 rotaties): vaste verdeling, zo donker als de rij waar ze zitten ----
 if(model.crowd){const pl=[];let rs=7;const rn=()=>(rs=rs*16807%2147483647)/2147483647,kleuren=['#c2274a','#2f62c9','#2c8a52','#d08a1c','#6d48c4','#1f86a3','#e6bd10','#cfd6e2','#c85a22','#4b5870'],huid=['#d0a383','#b98058','#80523a','#e0b795','#9a6948'];
  for(const [w,x,z,ry] of [[2*ex+1,0,-ez,0],[2*ex+1,0,ez,Math.PI],[2*ez+1,-ex,0,Math.PI/2],[2*ez+1,ex,0,-Math.PI/2]]){const m=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z);for(let i=0;i<ri;i++)for(let q=-w/2+.5;q<w/2-.4;q+=.56){if(rn()>.52)continue;const l=(.85*Math.pow(.84,i))*(Math.max(0,1-Math.abs(q)/(w*.62))*.6+.4);pl.push([new THREE.Matrix4().makeTranslation(q+rn()*.08,1.25+i*.5,-i*.85-.36).premultiply(m),l,rn(),rn()]);}}
  const lijf=new THREE.CapsuleGeometry(.17,.24,2,7).translate(0,.5,0),kop=new THREE.SphereGeometry(.115,8,6).translate(0,.92,.02),k=new THREE.Color();
  for(const [g,K,n] of [[lijf,kleuren,2],[kop,huid,3]]){const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial(),pl.length);pl.forEach((p,i)=>{im.setMatrixAt(i,p[0]);im.setColorAt(i,k.set(K[Math.floor(p[n]*K.length)]).multiplyScalar(p[1]*.62));});scene.add(im);}}
 // ---- net: witte mazen, gele band, palen ----
 const maas=plaat(64,64,g=>{g.clearRect(0,0,64,64);g.strokeStyle='rgba(214,224,240,.95)';g.lineWidth=5;g.strokeRect(0,0,64,64);},{rep:true}),stM=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,...o});
 const delen=[],geel=[],metaal=[],bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),cy=(r,h,x,y,z,o)=>new THREE.CylinderGeometry(r,r,h,24,1,!!o).translate(x,y,z),zwart=[];
 const net=(x0,x1,z,H,s)=>{const w=x1-x0,cx=(x0+x1)/2,nh=.95*s,m=maas.clone();m.repeat.set(Math.round((w+.5*s)/.1),Math.round(nh/.1));m.needsUpdate=true;
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(w+.5*s,nh),new THREE.MeshStandardMaterial({map:m,transparent:true,side:THREE.DoubleSide,depthWrite:false,roughness:.9,opacity:.62}));nm.position.set(cx,H-nh/2-.03,z);scene.add(nm);
  geel.push(bx(w+.5*s,.075,.022,cx,H-.035,z));delen.push(bx(w+.5*s,.05,.018,cx,H-nh-.02,z));for(const x of [x0,x1])delen.push(bx(.05,nh+.03,.02,x,H-nh/2-.02,z));
  for(const x of [x0,x1]){const sg=x===x0?-1:1,pp=x+sg*.85*s;zwart.push(new THREE.CapsuleGeometry(.13*s,1.75*s,6,20).translate(pp,1.01*s,z));for(const y of [1.55,1.72])geel.push(cy(.1325*s,.06*s,pp,y*s,z,1));metaal.push(cy(.035,H+.07,pp,(H+.07)/2,z));for(const y of [H-.035,H-nh-.02])delen.push(bx(.72*s,.01,.01,x+sg*.49*s,y,z));}};
 if(mini)for(const n of mini.nets)net(n.x0,n.x1,n.z,2.1,.8);
 else{net(-4.5,4.5,0,2.43,1);const at=plaat(8,128,g=>{for(let i=0;i<18;i++){g.fillStyle=i%2?'#ffffff':'#e01f3d';g.fillRect(0,i*128/18,8,8);}});for(const x of [-4.5,4.5]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,1.8,8),new THREE.MeshStandardMaterial({map:at,roughness:.5}));a.position.set(x,2.33,.02);a.castShadow=true;scene.add(a);}}
 for(const [G,m] of [[delen,stM('#e8edf5')],[geel,stM(GEEL,{emissive:GEEL,emissiveIntensity:.16,roughness:.55})],[metaal,stM('#aeb9c9',{metalness:.9,roughness:.28})],[zwart,stM('#12161f',{roughness:.55})]])if(G.length){const o=new THREE.Mesh(voeg(G),m);o.castShadow=o.receiveShadow=true;scene.add(o);}
 maas.dispose();
 return {key,floor,zicht};
}
