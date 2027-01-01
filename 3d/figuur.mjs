// Maakt het spelersfiguur (figuur.json) uit de vrije MakeHuman-basis (CC0).
// Gebruik: node figuur.mjs <map met base.obj, default.mhskel, default_weights.mhw en *.target> <map met node_modules>
// Kleding, schoenen, kniebeschermers en haar worden hier zelf gevormd; MakeHuman levert alleen lichaam en gewrichten.
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const [,,MH,NM]=process.argv;
const {MeshoptSimplifier:MS}=await import(pathToFileURL(path.join(NM,'meshoptimizer/index.js')).href);await MS.ready;
const lees=f=>fs.readFileSync(path.join(MH,f),'utf8');
// ---- basis ----
const P=[],F={};let groep='';
for(const l of lees('base.obj').split('\n')){const p=l.trim().split(/\s+/);
 if(p[0]==='v')P.push(p.slice(1,4).map(Number));else if(p[0]==='g')groep=p[1];
 else if(p[0]==='f')(F[groep]??=[]).push(p.slice(1).map(x=>+x.split('/')[0]-1));}
const mix=[['caucasian-male-young',1],['universal-male-young-averagemuscle-averageweight',.45],['universal-male-young-maxmuscle-averageweight',.55]];
for(const [n,w] of mix)for(const l of lees(n+'.target').split('\n')){if(!l||l[0]==='#')continue;const q=l.trim().split(/\s+/).map(Number);if(q.length===4)for(let k=0;k<3;k++)P[q[0]][k]+=q[k+1]*w;}
// naar meters, voeten op 0, lengte 1,90
let y0=1e9,y1=-1e9;for(const f of F.body)for(const i of f){y0=Math.min(y0,P[i][1]);y1=Math.max(y1,P[i][1]);}
const S=1.9/(y1-y0);for(const p of P){p[0]*=S;p[1]=(p[1]-y0)*S;p[2]*=S;}
const sk=JSON.parse(lees('default.mhskel')),WG=JSON.parse(lees('default_weights.mhw')).weights;
const gew=(b,e)=>{const j=sk.joints[sk.bones[b][e]];return [0,1,2].map(k=>j.reduce((t,i)=>t+P[i][k],0)/j.length);};
// ---- botten: 163 terug naar 29 ----
const BOT=['hips','spine','chest','neck','head'];for(const s of ['L','R'])for(const b of ['clav','ua','la','lt','hand','fi','fd','th','ul','ll','foot','toe'])BOT.push(b+s);
const bi=Object.fromEntries(BOT.map((b,i)=>[b,i]));
function kaart(n){const s=n.endsWith('.L')?'L':n.endsWith('.R')?'R':'';const k=n.replace(/\.[LR]$/,'');
 if(/^(root|pelvis|spine05)/.test(k))return 'hips';if(/^spine0[43]/.test(k))return 'spine';if(/^(spine0[12]|breast)/.test(k))return 'chest';
 if(/^neck0[12]/.test(k))return 'neck';if(/^(clavicle|shoulder)/.test(k))return 'clav'+s;if(/^upperarm/.test(k))return 'ua'+s;
 if(k==='lowerarm01')return 'la'+s;if(k==='lowerarm02')return 'lt'+s;if(/^(wrist|metacarpal)/.test(k))return 'hand'+s;
 if(/^finger1/.test(k))return 'th'+s;if(/^finger\d-1/.test(k))return 'fi'+s;if(/^finger\d-[23]/.test(k))return 'fd'+s;
 if(/^upperleg/.test(k))return 'ul'+s;if(/^lowerleg/.test(k))return 'll'+s;if(k==='foot')return 'foot'+s;if(/^toe/.test(k))return 'toe'+s;return 'head';}
const W=P.map(()=>({}));for(const n in WG){const b=bi[kaart(n)];for(const [i,w] of WG[n])W[i][b]=(W[i][b]||0)+w;}
const norm=w=>{let e=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4);const t=e.reduce((s,x)=>s+x[1],0)||1;return Object.fromEntries(e.map(([k,v])=>[k,v/t]));};
const J={hips:gew('upperleg01.L','head'),spine:gew('spine04','head'),chest:gew('spine02','head'),neck:gew('neck01','head'),head:gew('head','head')};J.hips[0]=0;
for(const s of ['L','R']){const g=(b,e='head')=>gew(b+'.'+s,e);
 J['clav'+s]=g('clavicle');J['ua'+s]=g('upperarm01');J['la'+s]=g('lowerarm01');J['lt'+s]=g('lowerarm02');J['hand'+s]=g('wrist');
 J['fi'+s]=g('finger3-1');J['fd'+s]=g('finger3-2');J['th'+s]=g('finger1-1');J['ul'+s]=g('upperleg01');J['ll'+s]=g('lowerleg01');J['foot'+s]=g('foot');J['toe'+s]=g('toe2-1');
 J['top'+s]=g('finger3-3','tail');}
// ---- hulpjes voor losse schillen ----
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const lerp=(a,b,t)=>a+(b-a)*t;
// schil = {p:[[x,y,z]], w:[{bot:gewicht}], t:[[a,b,c]]}
function schil(groepen){const m=new Map(),s={p:[],w:[],t:[]};
 const v=i=>{if(!m.has(i)){m.set(i,s.p.length);s.p.push(P[i].slice());s.w.push(Object.keys(W[i]).length?norm(W[i]):null);}return m.get(i);};
 for(const g of groepen)for(const f of F[g]||[]){const q=f.map(v);s.t.push([q[0],q[1],q[2]]);if(q.length>3)s.t.push([q[0],q[2],q[3]]);}
 const ref=F.body.flat();s.w.forEach((w,i)=>{if(w)return;let b=0,d=1e9;for(const j of ref){const e=(P[j][0]-s.p[i][0])**2+(P[j][1]-s.p[i][1])**2+(P[j][2]-s.p[i][2])**2;if(e<d&&Object.keys(W[j]).length){d=e;b=j;}}s.w[i]=norm(W[b]);});return s;}
function normalen(s){const n=s.p.map(()=>[0,0,0]);for(const [a,b,c] of s.t){const x=cross(sub(s.p[b],s.p[a]),sub(s.p[c],s.p[a]));for(const i of [a,b,c])for(let k=0;k<3;k++)n[i][k]+=x[k];}
 return n.map(v=>{const l=len(v)||1;return v.map(x=>x/l);});}
function buren(s){const r=s.p.map(()=>new Set());for(const t of s.t)for(let i=0;i<3;i++){r[t[i]].add(t[(i+1)%3]);r[t[(i+1)%3]].add(t[i]);}return r.map(x=>[...x]);}
function rand(s){const e=new Map();for(const t of s.t)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];const k=Math.min(a,b)+'_'+Math.max(a,b);e.has(k)?e.set(k,null):e.set(k,[a,b]);}return [...e.values()].filter(Boolean);}
function glad(s,n,k=.5,metRand=true){const B=buren(s),R=rand(s),rb=new Map();R.forEach(([a,b])=>{(rb.get(a)||rb.set(a,[]).get(a)).push(b);(rb.get(b)||rb.set(b,[]).get(b)).push(a);});
 for(let q=0;q<n;q++)s.p=s.p.map((p,i)=>{const b=rb.get(i)||B[i];if(!b.length||(!metRand&&rb.has(i)))return p;const c=[0,0,0];b.forEach(j=>{for(let a=0;a<3;a++)c[a]+=s.p[j][a]/b.length;});return p.map((x,a)=>x+(c[a]-x)*k);});return s;}
// elke driehoek in vier, zodat plooien en randen rond worden
function fijner(s){const m=new Map(),mid=(a,b)=>{const k=Math.min(a,b)+'_'+Math.max(a,b);if(!m.has(k)){m.set(k,s.p.length);s.p.push(s.p[a].map((x,i)=>(x+s.p[b][i])/2));s.w.push(mixW(s.w[a],s.w[b],.5));}return m.get(k);};
 const t=[];for(const [a,b,c] of s.t){const x=mid(a,b),y=mid(b,c),z=mid(c,a);t.push([a,x,z],[x,b,y],[z,y,c],[x,y,z]);}s.t=t;return s;}
const mixW=(a,b,t)=>{const r={};for(const k in a)r[k]=a[k]*(1-t);for(const k in b)r[k]=(r[k]||0)+b[k]*t;return norm(r);};
// knip recht af waar veld(p,i) onder 0 komt
function knip(s,veld){const d=s.p.map((p,i)=>veld(p,s.w[i],i)),r={p:[],w:[],t:[]},m=new Map(),e=new Map();
 const v=i=>{if(!m.has(i)){m.set(i,r.p.length);r.p.push(s.p[i]);r.w.push(s.w[i]);}return m.get(i);};
 const x=(a,b)=>{const k=Math.min(a,b)+'_'+Math.max(a,b);if(!e.has(k)){const t=d[a]/(d[a]-d[b]);e.set(k,r.p.length);r.p.push(s.p[a].map((q,i)=>lerp(q,s.p[b][i],t)));r.w.push(mixW(s.w[a],s.w[b],t));}return e.get(k);};
 for(const t of s.t){const q=[];for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];if(d[a]>=0)q.push(v(a));if((d[a]>=0)!==(d[b]>=0))q.push(x(a,b));}
  for(let i=2;i<q.length;i++)if(q[0]!==q[i-1]&&q[i-1]!==q[i]&&q[0]!==q[i])r.t.push([q[0],q[i-1],q[i]]);}return r;}
function duw(s,af){const n=normalen(s);s.p=s.p.map((p,i)=>{const o=af(p,n[i],s.w[i]);return p.map((x,k)=>x+n[i][k]*o);});return s;}
// omgeslagen zoom: kleding krijgt dikte
function zoom(s,dik,diep){const n=normalen(s),R=rand(s),m=new Map(),mid=s.p.length;
 const B=buren(s),binnen=i=>{if(!m.has(i)){let c=[0,0,0],k=0;B[i].forEach(j=>{if(j<mid){const d=sub(s.p[j],s.p[i]);c=c.map((x,a)=>x+d[a]);k++;}});const l=len(c)||1;m.set(i,s.p.length);s.p.push(s.p[i].map((x,a)=>x-n[i][a]*dik+c[a]/l*diep));s.w.push(s.w[i]);}return m.get(i);};s.vast=new Set(R.flat());
 for(const [a,b] of R){const c=binnen(a),d=binnen(b);s.t.push([b,a,c],[b,c,d]);s.vast.add(c);s.vast.add(d);}return s;}
// ---- plaats langs arm en been ----
const langs=(p,a,b)=>{const d=sub(b,a);return dot(sub(p,a),d)/dot(d,d);};
const kant=p=>p[0]>=0?'L':'R';
const armW=w=>['ua','la','lt','hand','fi','fd','th'].reduce((t,b)=>t+(w[bi[b+'L']]||0)+(w[bi[b+'R']]||0),0);
const inArm=p=>{const s=kant(p),a=J['ua'+s];return Math.abs(p[0])>Math.abs(a[0])*.92&&langs(p,a,J['la'+s])>-.25&&p[1]>J.hips[1]-.25&&langs(p,J['ua'+s],J['hand'+s])>-.1&&Math.abs(p[0])>.15;};
const opper=p=>{const s=kant(p);return langs(p,J['ua'+s],J['la'+s]);};
const dij=p=>{const s=kant(p);return (J['ul'+s][1]-p[1])/(J['ul'+s][1]-J['ll'+s][1]);};
const scheen=p=>{const s=kant(p);return (J['ll'+s][1]-p[1])/(J['ll'+s][1]-J['foot'+s][1]);};
const H=J.hips[1],NEK=J.neck,uit=[];
const inArmW=(p,w)=>armW(w)>.5||(Math.abs(p[0])>Math.abs(J.uaL[0])+.02&&p[1]>H);
const stuur=(naam,reg,s,doel,licht,tint,uvf,dubbel)=>uit.push({naam,reg,s,doel,licht,tint,uvf,dubbel});
const wit=()=>[1,1,1];
// ---- huid ----
const huid=schil(['body']);
const hoofd=knip(huid,p=>p[1]-(NEK[1]-.055)-Math.max(0,Math.abs(p[0])-.06)*.9);
const C=[0,J.head[1]+.085,J.head[2]-.005]; // midden van de schedel
// wenkbrauwen, lippen en baardschaduw als tint
const OOG=F['helper-l-eye'].flat().reduce((t,i)=>t.map((x,k)=>x+P[i][k]),[0,0,0]).map(x=>x/F['helper-l-eye'].flat().length);
const MOND=gew('oris05','tail');
const gz=(p)=>{const ax=Math.abs(p[0]);let r=[1,1,1];if(p[2]<OOG[2]-.03)return r;
 const bx=(ax-OOG[0])/.021,by=(p[1]-(OOG[1]+.0205-.006*Math.max(0,bx)**2))/.0042,br=Math.exp(-(bx**4))*Math.exp(-(by*by));r=r.map((x,k)=>x*lerp(1,[.38,.3,.26][k],Math.min(1,br*1.15)));
 const lx=p[0]/.023,ly=(p[1]-MOND[1])/.0085,li=Math.exp(-(lx**4))*Math.exp(-(ly**4));r=r.map((x,k)=>x*lerp(1,[.86,.6,.58][k],li));
 const bd=ss(OOG[1]-.045,OOG[1]-.085,p[1])*ss(NEK[1]+.03,NEK[1]+.07,p[1]);r=r.map((x,k)=>x*lerp(1,[.9,.88,.89][k],bd*(1-li)));return r;};
stuur('hoofd',0,hoofd,1500,560,(p,n)=>{const h=p[1]>NEK[1]+.02?ss(-.17,.02,veldH(p)):0;return gz(p).map((x,k)=>x*lerp(1,[.4,.36,.34][k],h));});
for(const s of ['L','R']){const z=s==='L'?1:-1;
 const arm=knip(knip(huid,(p,w)=>p[0]*z-.1),(p,w)=>p[1]<H-.3&&Math.abs(p[0])<.3?-1:(inArmW(p,w)?Math.min(opper(p)-.34,1):-1));
 stuur('arm'+s,0,arm,800,300,wit);
 const been=knip(knip(huid,p=>p[0]*z),p=>p[1]>H+.05||inArm(p)&&p[1]>H-.02&&Math.abs(p[0])>.33?-1:Math.min(dij(p)-.36,.72-scheen(p),Math.max(.87-dij(p),scheen(p)-.16)));
 const beenB=knip(been,(p,w)=>armW(w)>.3?-1:1);
 stuur('been'+s,0,beenB,420,150,(p)=>{const a=1-.25*ss(.48,.38,dij(p));return [a,a,a];});
 // kniebeschermer
 const pad=knip(fijner(knip(huid,(p,w)=>p[0]*z>0&&armW(w)<.3?Math.min(dij(p)-.74,.3-scheen(p)):-1)),p=>Math.min(dij(p)-.8,.24-scheen(p)));glad(pad,6,.5);
 duw(pad,(p,n)=>(.013+.012*Math.max(0,n[2])*Math.exp(-(((p[1]-J['ll'+s][1])/.055)**2))));zoom(pad,.012,.004);
 stuur('pad'+s,4,pad,420,130,wit);
 const sok=knip(huid,(p,w)=>p[0]*z>0&&armW(w)<.3?Math.min(scheen(p)-.66,1.06-scheen(p)):-1);duw(sok,()=>.0045);zoom(sok,.005,.003);
 stuur('sok'+s,5,sok,200,70,wit);
}
// ---- shirt en broek uit de kledingkooi ----
const kooi=schil(['helper-tights']);
const mouw=.62;
let shirt=knip(kooi,(p,w)=>{const arm=inArmW(p,w);return Math.min(p[1]-(H-.1),NEK[1]+.012-p[1]+.55*Math.max(0,.03-Math.abs(p[2]-NEK[2]))-.25*Math.max(0,p[2]-NEK[2]),arm?(mouw+.12-opper(p))*.3:1);});
glad(shirt,3,.5);shirt=fijner(shirt);glad(shirt,10,.5);
shirt=knip(shirt,(p,w)=>{const arm=inArmW(p,w);return Math.min(p[1]-(H-.062-.012*Math.cos(p[0]*9)),arm?(mouw-opper(p))*.3:1);});glad(shirt,4,.5);
duw(shirt,(p,n,w)=>{const a=armW(w),zoomt=ss(H+.28,H-.05,p[1]);return lerp(.011+.02*zoomt+.008*ss(NEK[1]-.1,NEK[1]-.35,p[1]),.012+.022*ss(.1,mouw,opper(p)),a>.5?1:a*2);});
// grote plooien: zacht golvend bij taille en mouw
duw(shirt,(p,n,w)=>{const z=ss(H+.34,H,p[1]),h=Math.atan2(p[0],p[2]);return armW(w)>.5?.0022*Math.sin(opper(p)*26+h*2):z*(.0045*Math.sin(h*7+p[1]*9)+.003*Math.sin(h*13-p[1]*22))+.0025*Math.sin(p[1]*55+p[0]*20)*ss(H+.3,H+.12,p[1]);});
zoom(shirt,.006,.006);
let broek=knip(kooi,(p,w)=>inArmW(p,w)&&Math.abs(p[0])>.24?-1:Math.min(H+.1-p[1],.6-dij(p)));
glad(broek,2,.5);broek=fijner(broek);glad(broek,8,.5);
broek=knip(broek,p=>.47-dij(p));glad(broek,4,.5);
duw(broek,(p,n)=>{const binnen=ss(.05,0,Math.abs(p[0]));return (.003+.033*ss(.05,.47,dij(p)))*(1-.55*binnen);});
duw(broek,p=>.0035*Math.sin(Math.atan2(Math.abs(p[0])-.1,p[2])*5+p[1]*14)*ss(.05,.4,dij(p)));zoom(broek,.006,.008);
// vlak projecteren: linkerhelft van het plaatje = voorkant, rechterhelft = rug
const uv=(p,voor)=>[(voor?0:.5)+.5*Math.max(.004,Math.min(.996,.5+(voor?1:-1)*p[0]/.8)),Math.max(0,Math.min(1,(p[1]-(H-.28))/(NEK[1]+.04-(H-.28))))];
const ao=(p)=>{let a=1;const s=kant(p);a*=1-.35*Math.exp(-((len(sub(p,[J['ua'+s][0]*.93,J['ua'+s][1]-.1,J['ua'+s][2]]))/.06)**2));return [a,a,a];};
stuur('shirt',2,shirt,2000,560,ao,uv,1);
stuur('broek',3,broek,1000,300,p=>{const a=1-.4*Math.exp(-((p[0]/.05)**2))*ss(H-.02,H-.12,p[1]);return [a,a,a];},(p,v)=>{const q=uv(p,v);return [q[0],q[1]*.5];},1);
// ---- schoenen: dwarsdoorsneden van hiel tot neus ----
for(const s of ['L','R']){const A=J['foot'+s],T=J['toe'+s],r=sub(T,A),hk=Math.atan2(r[0],r[2]),n=20,z={p:[],w:[],t:[]},sol={p:[],w:[],t:[]};
 const L=.305,hiel=-.085,nS=18;
 const br=u=>.0385*Math.pow(Math.sin(Math.PI*Math.min(1,.16+.9*u)),.01)*(1+.3*ss(.3,.68,u)-.17*Math.exp(-(((u-.4)/.16)**2)))*Math.sqrt(Math.max(.02,1-Math.pow(Math.max(0,(u-.72)/.285),2.4)))*Math.sqrt(Math.max(.05,1-Math.pow(Math.max(0,(.14-u)/.15),2.2)));
 const ho=u=>lerp(lerp(.098,.066,ss(.3,.62,u)),.034,ss(.6,1,u))*(1-.25*ss(.06,0,u));
 const zet=(x,y,zz)=>{const c=Math.cos(hk),q=Math.sin(hk);return [A[0]+x*c+zz*q,y,A[2]-x*q+zz*c];};
 const wt=u=>{const k=ss(.6,.78,u);return norm({[bi['foot'+s]]:1-k+1e-4,[bi['toe'+s]]:k});};
 const loft=(doel,f)=>{for(let i=0;i<=nS;i++){const u=i/nS;for(let j=0;j<n;j++){doel.p.push(f(u,j/n*Math.PI*2));doel.w.push(wt(u));}}
  for(let i=0;i<nS;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;doel.t.push([a,b,a+n],[b,b+n,a+n]);}
  for(const i of [0,nS])for(let j=1;j<n-1;j++)doel.t.push(i?[i*n,i*n+j,i*n+j+1]:[0,j+1,j]);};
 const pw=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
 loft(z,(u,a)=>{const c=Math.cos(a),q=Math.sin(a);const y=.016+(ho(u))*Math.max(0,pw(q,.8))*1;const smal=1-.38*Math.max(0,q)**2*ss(.75,.2,u);return zet(br(u)*pw(c,.75)*smal,q<0?.016+.004*q:y,hiel+u*L);});
 loft(sol,(u,a)=>{const c=Math.cos(a),q=Math.sin(a);return zet((br(u)+.0045)*pw(c,.6),.0145+.0145*pw(q,.35)+.006*ss(.82,1,u),hiel-.004+u*(L+.01));});
 // zorg dat de buitenkant naar buiten wijst
 for(const m of [z,sol]){let vol=0;for(const [a,b,c] of m.t)vol+=dot(sub(m.p[a],A),cross(sub(m.p[b],A),sub(m.p[c],A)));if(vol<0)m.t=m.t.map(([a,b,c])=>[a,c,b]);}
 stuur('schoen'+s,6,z,460,150,p=>[1,1,1]);stuur('zool'+s,7,sol,240,100,wit);}
// ---- ogen ----
for(const s of ['l','r']){const o=schil(['helper-'+s+'-eye']);const c=[0,1,2].map(k=>o.p.reduce((t,p)=>t+p[k],0)/o.p.length);o.w=o.w.map(()=>({[bi.head]:1}));const f=fijner(o);
 const rad=Math.max(...f.p.map(p=>len(sub(p,c))));f.p=f.p.map(p=>{const d=sub(p,c),l=len(d)||1;return c.map((x,k)=>x+d[k]/l*rad*.985);});
 stuur('oog'+s,8,f,200,60,p=>{const d=Math.hypot(p[0]-c[0],p[1]-c[1]);return p[2]<c[2]?[1,1,1]:d<rad*.24?[.03,.03,.03]:d<rad*.5?[.3,.22,.14]:[1,1,1];});}
// ---- haar ----
const richt=p=>{const d=sub(p,C),l=len(d);return [d[0]/l,d[1]/l,d[2]/l];};
const lijn=(az)=>{const a=Math.abs(az);return a<.75?lerp(.4,.34,ss(0,.75,a)):a<1.2?lerp(.34,.04,ss(.75,1.2,a)):a<2?.04:lerp(.04,-.74,ss(2,2.5,a));};
const veldH=p=>{const d=richt(p);return p[1]<NEK[1]?-1:d[1]-lijn(Math.atan2(d[0],d[2]));};
const ruis=(x,y,z)=>Math.sin(x*3.1+Math.sin(y*2.3))*Math.sin(y*2.7+Math.sin(z*1.9))*Math.sin(z*3.3+Math.sin(x*2.1));
function haar(naam,f,extra){let h=knip(huid,p=>veldH(p)+.12);h=glad(fijner(h),3,.5);h=knip(h,p=>veldH(p)+.05);glad(h,2,.5);
 duw(h,(p)=>{const d=richt(p),r=Math.min(1,(veldH(p)+.02)/.16);return f(p,d,Math.max(0,r));});if(extra)extra(h);
 h.w=h.w.map(()=>({[bi.head]:1}));stuur(naam,1,h,760,240,p=>{const d=richt(p),a=Math.atan2(d[0],d[1]),v=.86+.14*Math.sin(a*38+Math.sin(d[2]*9)*2.5),r=.72+.28*Math.min(1,Math.max(0,veldH(p))/.12);return [v*r,v*r,v*r];});}
haar('haar0',(p,d,r)=>-.004+r*(.007+.012*ss(.35,.95,d[1])+.004*ruis(p[0]*22,p[1]*22,p[2]*40)));
haar('haar1',(p,d,r)=>-.004+r*(.012+.026*ss(.3,.9,d[1])*(1+.5*d[2])+.008*ruis(p[0]*26,p[1]*20,p[2]*26)));
haar('haar2',(p,d,r)=>-.004+r*(.009+.003*ruis(p[0]*20,p[1]*20,p[2]*20)),h=>{ // strak naar achteren met staart
 const n=10,m=9,b=h.p.length,st=[C[0],C[1]+.045,C[2]-.098];for(let i=0;i<=m;i++){const u=i/m,r=(.012+.02*Math.sin(Math.PI*Math.min(1,u*1.05+.08)))*(1-.4*u),q=[0,st[1]+.02*Math.sin(u*3)-.2*u*u,st[2]-.075*Math.sin(u*2.1)];
  for(let j=0;j<n;j++){const a=j/n*6.283;h.p.push([q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r*(1-u)+.0,q[2]+Math.sin(a)*r*(.3+.7*u)]);h.w.push({[bi.head]:1});}}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=b+i*n+j,c=b+i*n+(j+1)%n;h.t.push([a,c,a+n],[c,c+n,a+n]);}});
// ---- vereenvoudigen en inpakken ----
const HOOG=o=>o.doel;
function pak(veld){const delen=[];let tot=0;
 for(const o of uit){const s=o.s,n=normalen(s);let p=s.p,w=s.w,nn=n,t=s.t,uvs=null,her=null,tint=p.map((q,i)=>o.tint(q,n[i]));
  // losse hoekpunten voor voor- en rugkant
  if(o.uvf){const m=new Map();const P2=[],W2=[],N2=[],T2=[],U=[];her=[];t=t.map(d=>{const fn=cross(sub(p[d[1]],p[d[0]]),sub(p[d[2]],p[d[0]]));const voor=d.reduce((q,i)=>q+n[i][2],0)>=0;
    return d.map(i=>{const k=i+(voor?'v':'r');if(!m.has(k)){m.set(k,P2.length);P2.push(p[i]);W2.push(w[i]);N2.push(n[i]);T2.push(tint[i]);her.push(i);U.push(o.uvf(p[i],voor));}return m.get(k);});});p=P2;w=W2;nn=N2;tint=T2;uvs=U;}
  const idx=new Uint32Array(t.flat()),pos=new Float32Array(p.flat()),at=new Float32Array(p.length*6);p.forEach((_,i)=>{at.set(nn[i],i*6);at.set(tint[i],i*6+3);});
  const doel=Math.min(idx.length,veld(o)*3);
  let uitI=idx;if(doel<idx.length)[uitI]=MS.simplifyWithAttributes(idx,pos,3,at,6,[.35,.35,.35,.6,.6,.6].map(x=>/hoofd|oog/.test(o.naam)?x*1.5:x*.7),veld===HOOG&&o.uvf&&s.vast?Uint8Array.from(her,i=>s.vast.has(i)?1:0):null,doel,.2,[]);
  const m=new Map(),d={naam:o.naam,reg:o.reg,p:[],n:[],c:[],u:[],si:[],sw:[],i:[]};
  for(const i of uitI){if(!m.has(i)){m.set(i,m.size);d.p.push(...p[i]);d.n.push(...nn[i]);d.c.push(...tint[i]);d.u.push(...(uvs?uvs[i]:[0,0]));const e=Object.entries(w[i]);for(let k=0;k<4;k++){d.si.push(e[k]?+e[k][0]:0);d.sw.push(e[k]?e[k][1]:0);}}d.i.push(m.get(i));}
  tot+=d.i.length/3;delen.push(d);console.log(o.naam.padEnd(9),'van',idx.length/3,'naar',d.i.length/3,'hoekpunten',m.size);}
 console.log('totaal',tot);return delen;}
const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const klein=d=>({naam:d.naam,reg:d.reg,p:b64(Int16Array.from(d.p,x=>Math.round(x*15000))),n:b64(Int8Array.from(d.n,x=>Math.round(x*127))),c:b64(Uint8Array.from(d.c,x=>Math.round(Math.max(0,Math.min(1,x))*255))),
 ...(d.u.some(x=>x)?{u:b64(Uint16Array.from(d.u,x=>Math.round(x*65535)))}:{}),si:b64(Uint8Array.from(d.si)),sw:b64(Uint8Array.from(d.sw,x=>Math.round(x*255))),i:b64(Uint16Array.from(d.i))});
const data={bron:'MakeHuman basisfiguur, CC0 1.0',bot:BOT,J,hoog:pak(HOOG).map(klein),laag:pak(o=>o.licht).map(klein)};
fs.writeFileSync(new URL('figuur.json',import.meta.url),JSON.stringify(data));console.log('bestand',(JSON.stringify(data).length/1024|0)+' kB');console.log(J);
