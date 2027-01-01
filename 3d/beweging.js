// Maakt uit het model (waar loopt wie, waar is de bal) kloppende volleybalbewegingen.
// Alles is een vaste functie van de tijd: pauze, terugspringen en 0,25x geven altijd dezelfde houding.
import {V,Q,THREE,HEUP,ARM} from './speler.js';
import {regie} from './regie.js';
import {standen,springOp,duikOp,aankomst,POSE} from './stand.js';
const kl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);},lp=(a,b,t)=>a+(b-a)*t;
const env=(s,a,b,c,d)=>ss(a,b,s)*(1-ss(c,d,s)),hoekv=d=>Math.atan2(Math.sin(d),Math.cos(d));
const DT=1/60;
// sleutelstanden [tijd, waarden...] vloeiend verbinden
function sleutel(K,s){if(s<=K[0][0])return K[0].slice(1);const n=K.length-1;if(s>=K[n][0])return K[n].slice(1);let i=0;while(s>K[i+1][0])i++;
 const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(n,i+2)],u=(s-b[0])/(c[0]-b[0]),h=c[0]-b[0];
 return b.slice(1).map((v,k)=>{const j=k+1,m0=(c[j]-a[j])/((c[0]-a[0])||1)*h,m1=(d[j]-b[j])/((d[0]-b[0])||1)*h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[j]+(u3-u2)*m1;});}
// afvlakken: drie keer een lopend gemiddelde, bijna gelijk aan een klokvorm maar veel sneller
function vlak(a,sig){const n=a.length,r=Math.max(1,Math.round((Math.sqrt(4*(sig/DT)**2+1)-1)/2));let p=Float64Array.from(a);for(let k=0;k<3;k++){const q=new Float64Array(n);let s=0;for(let i=-r;i<=r;i++)s+=p[kl(i,0,n-1)];
  for(let i=0;i<n;i++){q[i]=s/(2*r+1);s+=p[Math.min(n-1,i+r+1)]-p[Math.max(0,i-r)];}p=q;}return p;}
export const maat=(it,i)=>(it.kid?.72:1)*[1.0,1.03,.985,.97,1.02,1.035,.99][(i*2+1)%7];
export function plan(model){
 const dur=model.dur,pl=model.items.filter(i=>i.kind==='player'),M=Math.min(6000,Math.round(dur*120)),oef=model.balls.some(b=>b.punten||b.rondje)||!!model.mini,mini=!!model.mini;
 const net=mini?(model.mini.nets.length?{z:0,h:2.1,x0:-99,x1:99}:null):{z:0,h:2.43,x0:-4.5,x1:4.5},netten=mini?model.mini.nets:[net];
 if(mini&&net){const m=model.mini.nets;net.z=m.reduce((a,b)=>Math.abs(b.z)<Math.abs(a)?b.z:a,m[0].z);net.x0=Math.min(...m.map(q=>q.x0));net.x1=Math.max(...m.map(q=>q.x1));if(m.some(q=>Math.abs(q.z-net.z)>.3))net.z=null;}
 // ---- stilstaand beeld herkennen: bal hangt stil in de lucht (goed naast fout) ----
 const at=(j,f)=>model.balls[j].at(kl(f,0,1)),stil=[];if(!oef&&model.balls.length){let s=-1;for(let i=0;i<=M;i++){const a=at(0,i/M),b=at(0,(i+1)/M),z=a&&b&&i<M&&a[1]>1.2&&Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-4;if(z&&s<0)s=i;if(!z&&s>=0){if((i-s)/M*dur>.4)stil.push([s/M,i/M]);s=-1;}}}
 const naarT=f=>{let t=f;for(const [a,b] of stil)t-=f>=b?b-a:f>a?f-a:0;return t*dur;};
 const naarF=t=>{let f=t/dur;for(const [a,b] of stil)if(f>a)f+=b-a;return Math.min(1,f);};
 const T=naarT(1),N=Math.ceil(T/DT)+1,tijd=[...Array(N)].map((_,i)=>Math.min(T,i*DT)),ix=t=>kl(Math.round(t/DT),0,N-1);
 // ---- banen van de spelers ----
 const kasten=oef?model.items.filter(o=>o.kind==='kast'):[];
 const S=pl.map((it,n)=>{const a={it,n,k:maat(it,n),ev:[],spr:[],hoog:0,zie:new Uint8Array(N)};
  a.x=[];a.z=[];a.l=[];let v=null;tijd.forEach((t,i)=>{const f=naarF(t),p=it.pos(Math.min(f,.99999));if(p){if(!v)for(let q=0;q<i;q++){a.x[q]=p[0];a.z[q]=p[1];}v=p;a.zie[i]=1;}a.x.push(v?v[0]:0);a.z.push(v?v[1]:0);a.l.push(it.lift&&p?it.lift(f):0);});
  for(let i=1,s=-1;i<N;i++){if(a.l[i]>.004&&s<0)s=i-1;if((a.l[i]<=.004||i===N-1)&&s>=0){let k=s;for(let j=s;j<=i;j++)if(a.l[j]>a.l[k])k=j;if(a.l[k]>.08)a.spr.push({a:tijd[s],b:tijd[i],top:tijd[k],h:a.l[k]});s=-1;}}
  const nz=netten.length?netten.reduce((b,q)=>Math.abs(q.z-a.z[0])<Math.abs(b-a.z[0])?q.z:b,netten[0].z):null;a.nz=nz;
  a.kant=nz==null||a.z[0]>=nz?1:-1;a.net=a.kant>0?Math.PI:0;a.nd=a.z.map(z=>nz==null?99:Math.abs(z-nz));
  a.vx=a.x.map((_,i)=>(a.x[Math.min(N-1,i+3)]-a.x[Math.max(0,i-3)])/(DT*(Math.min(N-1,i+3)-Math.max(0,i-3))));a.vz=a.z.map((_,i)=>(a.z[Math.min(N-1,i+3)]-a.z[Math.max(0,i-3)])/(DT*(Math.min(N-1,i+3)-Math.max(0,i-3))));a.v0=a.vx.map((x,i)=>Math.hypot(x,a.vz[i]));
  // trainer op een kast
  for(const o of kasten){const p=o.pos(0);if(p&&Math.hypot(p[0]-a.x[0],p[1]-a.z[0])<.35&&Math.max(...a.v0)<.1)a.hoog=.6;}
  return a;});
 if(oef){standen(model,S,tijd,T,naarF);
  for(const a of S)for(const e of a.st)if(e.k==='zit'&&e.bank&&model.items.some(o=>/bank|stoel|kast/.test(o.kind)&&o.pos(naarF(e.t0))&&Math.hypot(o.pos(naarF(e.t0))[0]-a.x[ix(e.t0+.5)],o.pos(naarF(e.t0))[1]-a.z[ix(e.t0+.5)])<1.7))e.zt=.3;}
 else S.forEach(a=>{a.st=[];a.duik=[];a.wens=[];});
 // ---- ballen: waar, zichtbaar, en wat er op elk raakmoment gebeurt ----
 const ballen=oef?regie(model,S,tijd,T,naarF,net):model.balls.map((b,j)=>{const X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),zie=new Uint8Array(N);tijd.forEach((t,i)=>{const p=at(j,naarF(t));if(p){X[i]=p[0];Y[i]=p[1];Z[i]=p[2];zie[i]=1;}});return {X,Y,Z,zie,vast:new Int16Array(N).fill(-1),ev:[]};});
 const balOp=(t,j=0)=>{const b=ballen[j];if(!b)return V(0,1,0);const x=kl(t/DT,0,N-1.001),i=Math.floor(x),u=x-i,q=b.zie[i+1]?i+1:i;return V(lp(b.X[i],b.X[q],u),lp(b.Y[i],b.Y[q],u),lp(b.Z[i],b.Z[q],u));},zichtbaar=(t,j)=>!!ballen[j].zie[ix(t)];
 let ev=[];
 if(!oef){ // balcontacten: waar de bal plots van richting of snelheid verandert, of waar hij verschijnt of verdwijnt
  ballen.forEach((b,j)=>{
   // een bal die met een speler meeloopt, is in zijn handen
   S.forEach((a,n)=>{let s=-1;for(let i=0;i<=N;i++){const z=i<N-1&&b.zie[i]&&b.zie[i+1]&&Math.hypot(b.X[i]-a.x[i],b.Z[i]-a.z[i])<.9&&b.Y[i]<1.5&&Math.hypot(b.X[i+1]-b.X[i]-a.x[i+1]+a.x[i],b.Z[i+1]-b.Z[i]-a.z[i+1]+a.z[i])<.002&&Math.abs(b.Y[i+1]-b.Y[i])<.002;if(z&&s<0)s=i;if(!z&&s>=0){if(i-s>24)for(let q=s;q<=Math.min(N-1,i);q++)b.vast[q]=n;s=-1;}}});
   const vel=(t,d)=>{const a=ix(t),c=ix(t+d);return b.zie[a]&&b.zie[c]&&a!==c?V(b.X[c]-b.X[a],b.Y[c]-b.Y[a],b.Z[c]-b.Z[a]).divideScalar((c-a)*DT):V();};
   const knk=tijd.map((t,i)=>i<2||!b.zie[i]||!b.zie[Math.max(0,i-2)]||!b.zie[Math.min(N-1,i+2)]?0:vel(t,2*DT).sub(vel(t,-2*DT)).length()),E=[];
   for(let i=2;i<N-2;i++)if(b.vast[i]<0&&knk[i]>5.5&&knk[i]>=Math.max(...knk.slice(Math.max(0,i-3),i+4)))if(!E.length||tijd[i]-E[E.length-1].t>.06)E.push({t:tijd[i]});
   for(let i=0;i<N;i++)if(b.zie[i]&&b.vast[i]<0){if(i===0?vel(0,.05).length()>2:!b.zie[i-1])E.push({t:tijd[i],rand:1});else if(i<N-1&&!b.zie[i+1])E.push({t:tijd[i],rand:-1});}
   for(const e of E){e.p=balOp(e.t,j);e.na=e.rand===-1?vel(e.t,-.08).setY(0):vel(e.t,.08);e.voor=e.t>.08&&e.rand!==1?vel(e.t,-.08):V();e.bal=j;
    const d=e.rand&&ev.find(q=>Math.abs(q.t-e.t)<.1&&q.p.distanceTo(e.p)<.6);if(d){if(e.rand===1){d.na.add(e.na);d.meer=1;}continue;}ev.push(e);}});
  ev.sort((a,b)=>a.t-b.t);
  for(const e of ev){if(e.p.y<.4)continue;const i=ix(e.t),q=ballen[e.bal];
   const d=S.map(a=>Math.hypot(a.x[i]-e.p.x,a.z[i]-e.p.z));
   const blok=S.filter((a,j)=>d[j]<1&&a.l[i]>.15&&Math.abs(a.z[i])<1.3&&a.z[i]*e.p.z>0&&!a.ev.some(x=>x.t===e.t)&&e.voor.z*a.kant>0&&Math.abs(e.voor.z)>2);
   if(blok.length&&e.p.y>2){blok.forEach(a=>a.ev.push({...e,soort:'blok'}));e.soort='blok';continue;}
   let j=-1;d.forEach((q,k)=>{if(q<1.3&&(j<0||q<d[j]))j=k;});if(j<0)continue;const a=S[j];
   const soort=a.l[i]>.25&&e.p.y>2.3?'smash':e.p.y<1.55?'pass':'set';a.ev.push({...e,soort});e.soort=soort;e.wie=a.n;}
 }else ballen.forEach(b=>b.ev.forEach(e=>{ev.push(e);S[e.wie].ev.push({...e});}));
 if(oef){ev.sort((a,b)=>a.t-b.t);
  // springen en duiken zonder bal: aan het eind van de loopweg, zo vaak als de tekst zegt
  for(const a of S){for(const e of a.duik)if(!e.klaar&&!e.dubbel){const t=aankomst(a,e);if(!a.ev.some(q=>Math.abs(q.t-t)<.9)&&!a.houd)duikOp(a,e,t,tijd);}
   for(const e of a.wens)if(!e.klaar&&!e.dubbel&&!a.spr.some(s=>s.top>e.t0-.3&&s.top<e.t1+.3)){const t0=a.st.some(q=>q.t0===e.t0)?e.t1-.1:e.samen?e.t0+.6:Math.max(e.t0+.5,aankomst(a,e));
    for(let n=0;n<e.n;n++){const t=t0+n*.95;if(t>Math.max(e.t1,t0)+.1||t>T-.5||a.ev.some(q=>Math.abs(q.t-t)<.55)||a.st.some(s=>s.w&&s.w[ix(t)]>.1))continue;springOp(a,t,tijd).blok=e.blok;}}}
  // blok tegenover een aanvaller springt mee, ook als de oefening dat niet apart zegt
  if(!mini)for(const e of ev)if(e.soort==='smash')for(const a of S){const h=S[e.wie],i=ix(e.t);if(a===h||a.kant===h.kant||a.nd[i]>1.6||Math.abs(a.x[i]-e.p.x)>1.5||a.spr.some(s=>Math.abs(s.top-e.t)<.8)||a.ev.some(q=>Math.abs(q.t-e.t)<1)||e.t<.5)continue;
   const s={a:e.t-.24,b:e.t+.36,top:e.t+.06,h:.45};a.spr.push(s);a.spr.sort((p,q)=>p.a-q.a);for(let k=ix(s.a);k<=ix(s.b);k++){const u=(tijd[k]-s.a)/.6;a.l[k]=Math.max(a.l[k],1.8*u*(1-u));}}}
 // de tekening laat soms iemand bij het net springen zonder dat de uitleg of een aanval daar reden voor geeft: dan blijft hij staan
 if(oef&&(model.stapTekst||model.cap))for(const a of S)a.spr=a.spr.filter(s=>{const e=a.ev.find(e=>e.bal!=null&&Math.abs(e.t-s.top)<.45);if(e&&!/vang|gooi/.test(e.soort))return true;
  const c=[-.5,0,.5].map(d=>(model.stapTekst||model.cap)(kl(naarF(Math.max(0,s.top+d)),0,.999))||'').join(' ');if(/spr[io]ng|\bblok|aanval|aanloop|loopt.* aan|smash|sla(at|an)|valt aan/i.test(c)||ev.some(q=>q.wie!=null&&Math.abs(q.t-s.top)<.6&&/smash|slag/.test(q.soort)&&S[q.wie].kant!==a.kant))return true;
  for(let i=ix(s.a);i<=ix(s.b);i++)a.l[i]=0;return false;});
 // sprongen zonder bal: met aanloop = schijnaanval, anders blok; bij de mini's gewoon een sprong
 for(const a of S)for(const s of a.spr){if(a.ev.some(e=>e.t>s.a-.1&&e.t<s.b+.1&&/smash|blok|set/.test(e.soort)))continue;const i=ix(s.a-.5),j=ix(s.a),naar=(a.nd[i]-a.nd[j])/.5;
  a.ev.push({t:s.top,soort:naar>1&&!mini?'schijn':a.nd[j]<1.6&&(!mini||s.blok||/blokkeren/.test(model.leerlijn||''))?'blok':'hup',p:null,na:V(0,0,-a.kant*10),voor:V()});}
 // is er een bal in het spel? (anders staan de spelers los)
 const spel=tijd.map((_,i)=>ballen.some(b=>b.zie[i]&&b.vast[i]<0&&b.Y[i]>.2)?1:0);
 const dood=oef?1e9:(()=>{const b=ballen[0];if(!b)return 1e9;let l=0;for(let i=0;i<N;i++)if(b.zie[i])l=i;for(let i=0;i<N;i++)if(b.zie[i]&&b.Y[i]<.2&&b.Y[Math.min(l,i+12)]<.2)return tijd[i];return 1e9;})();
 const actief=oef?vlak(tijd.map((_,i)=>{for(let q=Math.max(0,i-24);q<Math.min(N,i+72);q+=6)if(spel[q])return 1;return 0;}),.16):null;
 for(const a of S){a.ev.sort((p,q)=>p.t-q.t);
  for(const e of a.ev)if(/smash|schijn|blok|hup/.test(e.soort))e.spr=a.spr.find(s=>e.t>s.a-.15&&e.t<s.b+.15);
  // ---- waar kijkt deze speler naar ----
  // de bal in zijn handen; anders de bal die hij zo krijgt, vanaf het moment dat de ander hem gaat spelen; daarna de bal die hij net speelde
  // tot die aankomt. Is er niets voor hem te doen, dan kijkt hij bij het lopen vooruit en volgt hij staand de bal van zijn eigen groepje,
  // nooit zomaar de bal van een ander. Blok en verdediging kijken vlak voor de slag naar de aanvaller, niet naar de bal in de lucht.
  const kx=new Float64Array(N),ky=new Float64Array(N),kz=new Float64Array(N),doel=new Int16Array(N).fill(-1),eigen=new Set(a.ev.filter(e=>e.bal!=null).map(e=>e.bal)),beurt=[];
  ballen.forEach((b,q)=>{for(let i=0;i<N;i+=6)if(b.vast[i]===a.n)eigen.add(q);const L=ev.filter(e=>e.bal===q&&e.wie!=null);
   L.forEach((e,z)=>{if(e.wie!==a.n)return;const v=L[z-1],n=L[z+1];beurt.push({t0:e.zelf?e.t-.6:Math.max(v?v.t-.7:e.t-1.6,e.t-3.2),t1:n&&n.wie!==a.n?Math.min(n.t+.35,e.t+2.2):e.t+1.1,t:e.t,bal:q});});});
  let groep=-1;if(eigen.size===1)groep=[...eigen][0];else if(ballen.length===1)groep=0;
  else{let d=mini?3.6:5.5;ballen.forEach((b,q)=>{if(eigen.size&&!eigen.has(q))return;let g=0,n=0;for(let i=0;i<N;i+=12)if(b.zie[i]){g+=Math.hypot(b.X[i]-a.x[i],b.Z[i]-a.z[i]);n++;}if(n&&g/n<d){d=g/n;groep=q;}});}
  const slag=oef&&mini?[]:ev.filter(e=>e.soort==='smash'&&e.wie!=null&&S[e.wie].kant!==a.kant).map(e=>{const v=ev.filter(q=>q.bal===e.bal&&q.t<e.t-.1).pop(),net=a.nd[ix(e.t)]<1.6;return {e,t0:Math.max(v?v.t+.4:0,e.t-(net?1.3:.6)),t1:e.t-.06};});
  let soort='',of=[0,0,0],og=0;
  for(let i=0;i<N;i++){const t=tijd[i];let q=ballen.findIndex(b=>b.zie[i]&&b.vast[i]===a.n),nu,p=null;
   // een bal die hij alleen vasthoudt is niet belangrijker dan de bal die hij nu speelt
   if(q>=0&&beurt.some(b=>b.bal!==q&&t>b.t0&&t<b.t1&&ballen[b.bal].zie[i]))q=-1;
   if(q>=0)nu='hand'+q;
   else{const k=beurt.filter(b=>t>b.t0&&t<b.t1&&ballen[b.bal].zie[i]).sort((u,v)=>(u.t<t)-(v.t<t)||Math.abs(u.t-t)-Math.abs(v.t-t))[0],h=slag.find(h=>t>h.t0&&t<h.t1);
    if(h&&!(k&&k.t<t&&t-k.t<.4)){const o=S[h.e.wie];nu='man'+o.n;p=[o.x[i],2*o.k+o.l[i],o.z[i]];}
    else if(k){q=k.bal;nu='bal'+q;}
    else{const loopt=oef&&a.v0[i]>1.1,b=ballen[groep];let weg=false;
     if(b&&b.zie[i]){const r=Math.atan2(b.X[i]-a.x[i],b.Z[i]-a.z[i]);weg=loopt&&Math.abs(hoekv(r-Math.atan2(a.vx[i],a.vz[i])))>1.05;if(!weg&&!(oef&&b.Y[i]<.2&&b.vast[i]<0&&a.ev.length)){q=groep;nu='bal'+q;}}
     if(q<0&&loopt){nu='vooruit';const v=a.v0[i]||1;p=[a.x[i]+a.vx[i]/v*5,1.35*a.k,a.z[i]+a.vz[i]/v*5];}}}
   if(q>=0){const b=ballen[q];if(nu[0]==='h')p=[b.X[i]+(b.X[i]-a.x[i])*9,1.45*a.k+a.hoog,b.Z[i]+(b.Z[i]-a.z[i])*9];else p=[b.X[i],b.Y[i],b.Z[i]];doel[i]=q;}
   if(!p){nu='rust';if(oef&&S.length>1){ // niemand speelt hem aan: kijk naar wie er het dichtst bij bezig is
     let o=null,d=1e9;for(const c of S)if(c!==a){const g=Math.hypot(c.x[i]-a.x[i],c.z[i]-a.z[i])*(c.ev.length?1:1.7)+(c.n===og?-.8:0);if(g<d){d=g;o=c;}}og=o.n;nu+=og;p=[o.x[i],1.4*o.k,o.z[i]];}
    else p=[a.x[i]+Math.sin(a.net)*6,1.6,a.z[i]+Math.cos(a.net)*6];}
   // ander doel: het hoofd draait er in een derde tel naartoe
   if(nu!==soort){if(i)of=[kx[i-1]-p[0],ky[i-1]-p[1],kz[i-1]-p[2]];soort=nu;og=og||0;a._w=t;}
   const u=i?1-ss(0,.34,t-a._w):0;kx[i]=p[0]+of[0]*u;ky[i]=p[1]+of[1]*u;kz[i]=p[2]+of[2]*u;}
  a.doel=doel;a.eigen=eigen;
  const meer=ballen.length!==1||oef;a.kx=meer?vlak(kx,.07):kx;a.ky=meer?vlak(ky,.07):ky;a.kz=meer?vlak(kz,.07):kz;
  const BZ=i=>(a.kz[i]-(a.nz||0))*a.kant;
  // ---- blokpas: hoe sluit iemand langs het net aan voor de sprong ----
  // klein stuk = bijtrekpassen (borst naar het net), groter stuk = kruispas met aanloop en armzwaai
  for(const e of a.ev){if(e.soort!=='blok'||!e.spr||a.loop)continue;const j=ix(e.spr.a),van=ix(e.spr.a-1.4),dx=a.x[j]-a.x[van],l=Math.abs(dx);if(l<.25||Math.abs(a.z[j]-a.z[van])>l)continue;
   let i0=van;while(i0<j&&Math.abs(a.x[i0]-a.x[van])<.03)i0++;
   const kruis=l>.9,t1=e.spr.a-.03,voor=-dx*Math.cos(a.net)>0?'R':'L',dr=Math.sign(hoekv(Math.atan2(dx,0)-a.net));
   a.loop={t0:Math.max(0,Math.min(tijd[i0]-.02,t1-.45)),t1,kruis,voor,dr,dx:Math.sign(dx),spr:e.spr,top:e.spr.top,n:kruis?(l>2?5:3):(l>.45?4:2)};}
  a.v=vlak(a.v0,.06);
  // ---- split step: klein sprongetje, landen op het moment dat de tegenstander aanvalt ----
  // alleen vlak voor het verdedigen: niet bij de service, niet bij de set en niet bij het blok. In een oefening alleen als de aanval
  // ook echt verdedigd wordt (niet als hij gevangen wordt of niemand hem speelt), en alleen wie in het veld staat; trainers niet.
  a.split=[];if(!mini&&String(a.it.color).toLowerCase()!=='#2dd4bf')for(const e of ev){if(e.wie==null||S[e.wie].kant===a.kant||!/smash|slag/.test(e.soort))continue;
   const i=ix(e.t),land=e.t+.02;if(a.nd[i]<1.35||a.nd[i]>9.5||Math.abs(a.x[i])>4.8)continue;
   if(oef&&!ev.some(q=>q.bal===e.bal&&q.t>e.t&&q.t<e.t+2&&q.wie!=null&&S[q.wie].kant===a.kant&&/pass|set/.test(q.soort)))continue;
   if(land>.25&&!a.spr.some(q=>land>q.a-.5&&land<q.b+.3)&&!a.split.some(q=>Math.abs(q.b-land)<.6)&&!a.ev.some(q=>Math.abs(q.t-land)<.35))a.split.push({a:land-.2,b:land,v:a.v[ix(land-.1)],bij:e.soort});}
  a.split=a.split.filter(q=>q.v<1.6&&!a.st.some(s=>s.w[ix(q.b)]>.1));
  // ---- kijkrichting van het lichaam ----
  let vorige=null;const w1=oef?[1,2.1,.92]:[1.2,2.8,.75];a.yaw=tijd.map((t,i)=>{const by=Math.atan2(a.kx[i]-a.x[i],a.kz[i]-a.z[i]);let y=oef?by:a.net+kl(hoekv(by-a.net),-1.15,1.15);
   if(Math.hypot(a.kx[i]-a.x[i],a.kz[i]-a.z[i])<.5&&vorige!=null)y=vorige;
   const bijNet=a.nd[i]<1.35,overkant=BZ(i)<.3&&!mini;if(bijNet&&overkant)y=a.net+kl(hoekv(by-a.net),-.25,.25);
   if(a.v[i]>w1[0]&&!(bijNet&&overkant&&!oef)){const ry=Math.atan2(a.vx[i],a.vz[i]),w=ss(w1[0],w1[1],a.v[i])*w1[2];if(oef||Math.abs(hoekv(ry-y))<1.9)y+=hoekv(ry-y)*w;}
   for(const e of a.ev){const s=t-e.t;if(s<-1.1||s>1)continue;let w=0,g=y;if(e.yaw!=null){w=e.soort==='serve'||e.soort==='slag'||e.soort==='onder'?env(s,-1.05,-.7,.3,.8):env(s,-.55,-.22,.25,.7);g=e.yaw;}
    else if(e.soort==='set'){w=env(s,-.7,-.3,.3,.7);g=Math.atan2(e.na.x,e.na.z);}
    else if(e.soort==='pass'){w=env(s,-.5,-.2,.4,.9);g=Math.atan2(e.na.x,e.na.z);}
    else if(e.soort==='smash'||e.soort==='schijn'){w=env(s,-.45,-.2,.2,.6);g=a.net+(e.soort==='smash'?kl(hoekv(Math.atan2(e.na.x,e.na.z)-a.net),-.5,.5):0);}
    else if(e.soort==='blok'){w=env(s,-.6,-.3,.3,.6);g=a.net;}y+=hoekv(g-y)*w;}
   // kruispas: heupen open in de looprichting, bij de afzet terug naar het net
   if(a.loop&&a.loop.kruis){const o=a.loop,w=env(t,o.t0-.05,o.t0+.2,o.t1-.2,o.top-.1);y+=hoekv(a.net+o.dr*1.05-y)*w;}
   if(vorige!=null)y=vorige+hoekv(y-vorige);return vorige=y;});a.yaw=vlak(a.yaw,.11);
  // ---- lichaam iets naast de bal, zodat handen hem voor het lijf raken ----
  a.rx=a.x.slice();a.rz=a.z.slice();
  for(const e of a.ev){if(!e.p||e.soort==='blok'||e.yaw!=null)continue;const i=ix(e.t),y=a.yaw[i],fx=Math.sin(y),fz=Math.cos(y),voor={pass:.78,set:.16,smash:.36}[e.soort],zij=e.soort==='smash'?.2:0;
   // rechts van de speler is (-cos, sin)
   let dx=e.p.x-fx*voor+Math.cos(y)*zij-a.x[i],dz=e.p.z-fz*voor-Math.sin(y)*zij-a.z[i];const l=Math.hypot(dx,dz);const mx=e.soort==='pass'?.9:.75;if(l>mx){dx*=mx/l;dz*=mx/l;}
   for(let k=ix(e.t-.95);k<=ix(e.t+.95);k++){const s=tijd[k]-e.t,w=e.soort==='smash'?env(s,-.9,-.35,.25,.9):env(s,-.8,-.25,.25,.9);a.rx[k]+=dx*w;a.rz[k]+=dz*w;}}
  // ---- wat doet iemand zonder bal ----
  const achter=i=>a.nd[i]>2.2;
  // in een oefening: alleen laag en klaar als de bal in het spel is en straks naar deze speler komt
  const straks=oef?vlak(tijd.map(t=>a.ev.some(e=>e.bal!=null&&!e.zelf&&e.t>t-.1&&e.t<t+1.5)?1:0),.14):null;
  a.laag=vlak(tijd.map((t,i)=>{if(oef)return .03+(mini?.045:.09)*straks[i]+.03*actief[i];if(t>dood+.15)return .03;const af=BZ(i)<0,d=achter(i)&&af?(.15+.05*ss(3,0,Math.abs(BZ(i)))):.07;return d;}),.16);
  a.breed=vlak(tijd.map((t,i)=>oef?.12+.05*straks[i]+.02*actief[i]:t>dood+.2?.13:achter(i)&&BZ(i)<0?.23:.165),.2).map(w=>w*(mini?.78:1));
  for(const q of a.split)a.breed=a.breed.map((w,i)=>w+.1*env(tijd[i]-q.b,-.2,-.05,.5,.9));
  a.klaar=oef?tijd.map((_,i)=>Math.max(straks[i],(mini?.15:.5)*actief[i])):vlak(tijd.map(t=>t>dood+.15?0:1),.16);
  a.bl=vlak(tijd.map((t,i)=>t<dood&&a.nd[i]<1.35&&!mini?1:0),.12);
  // stukken waarin deze speler de bal vast heeft
  a.houd=[];ballen.forEach((b,j)=>{let s=-1;for(let i=0;i<=N;i++){const z=i<N&&b.zie[i]&&b.vast[i]===a.n;if(z&&s<0)s=i;if(!z&&s>=0){a.houd.push({t0:tijd[s],t1:tijd[i-1],bal:j,begin:s===0,eind:i>=N-1});s=-1;}}});
  stappen(a,tijd,N,T);}
 return {S,ev,T,naarT,naarF,balOp,zichtbaar,ballen,dood,stil,tijd,oef};
}
// ---- voetstappen: elke voet staat óf stil op de vloer, óf zwaait naar de volgende plek ----
function stappen(a,tijd,N,T){
 const n=x=>kl(Math.round(x/DT),0,N-1);
 const thuis=(s,t,extra=0)=>{const i=n(t),y=a.yaw[i],sg=s==='L'?1:-1,w=a.breed[i],c=Math.cos(y),q=Math.sin(y),v=extra;return [a.rx[i]+c*sg*w+q*v,a.rz[i]-q*sg*w+c*v,y+sg*.14];};
 const voet={L:[{t0:-9,t1:-9,van:thuis('L',0,.04),naar:thuis('L',0,.04)}],R:[{t0:-9,t1:-9,van:thuis('R',0,-.04),naar:thuis('R',0,-.04)}]};a.voet=voet;
 const laatst=s=>voet[s][voet[s].length-1],stap=(s,t0,d,doel,h)=>voet[s].push({t0,t1:t0+d,van:laatst(s).naar,naar:doel,h});
 // plek van de voeten bij de afzet: naast elkaar langs het net
 const spr0=o=>o.spr.a;
 let vorig='R',i=0;
 while(i<N){const t=tijd[i],o=a.loop,spr=a.spr.find(s=>t>=s.a-.46&&t<s.b);
  if(o&&!o.klaar&&t>o.t0-.16){if(t<o.t0){i++;continue;}
   // blokpas: voorste voet begint, de laatste twee passen zetten de voeten naast elkaar voor de afzet
   o.klaar=true;const ander=o.voor==='R'?'L':'R',deel={5:[.2,.42,.63,.83,1],3:[.34,.72,1],4:[.27,.5,.77,1],2:[.5,1]}[o.n];let vorigeL=o.t0;
   deel.forEach((q,k)=>{const s=k%2?ander:o.voor,land=o.t0+(o.t1-o.t0)*q,slot=k>=o.n-2,begin=Math.max(k?vorigeL-(o.kruis?.07:.02):o.t0,laatst(s).t1),m=n(land);let doel;
    if(slot)doel=thuis(s,spr0(o));else{doel=thuis(s,land);doel[0]+=o.dx*(o.kruis?.05*a.v[m]:s===o.voor?.12:0);}
    if(slot){doel[2]=a.net+(s===ander&&o.kruis?o.dr*.75:o.kruis?o.dr*.35:0);}
    stap(s,begin,land-begin,doel,o.kruis?.1:.045);vorigeL=land;});
   i=n(o.t1)+1;continue;}
  if(spr){const e=a.ev.find(q=>q.spr===spr),aan=e&&(e.soort==='smash'||e.soort==='schijn');
   // laatste twee passen en dan afzetten op twee voeten
   const t0=Math.max(t,laatst('L').t1,laatst('R').t1),d1=aan?.22:.18;
   if(spr.a-t0>.12){const a1=Math.min(t0,spr.a-.1);stap('R',a1,Math.min(d1,spr.a-a1-.06),thuis('R',spr.a,aan?-.06:0),aan?.16:.06);
    const b1=Math.max(a1+.12,spr.a-.25);if(spr.a-b1>.06)stap('L',b1,Math.min(d1,spr.a-b1-.02),thuis('L',spr.a,aan?.12:0),aan?.12:.05);}
   for(const s of ['L','R'])voet[s].push({t0:spr.a,t1:spr.b,van:laatst(s).naar,naar:thuis(s,spr.b,s==='L'?.05:-.03),lucht:spr});
   i=n(spr.b)+1;continue;}
  const sp=a.split.find(q=>!q.klaar&&t>q.a-.24);
  if(sp){if(t<sp.a||laatst('L').t1>t||laatst('R').t1>t){if(t>sp.b-.1)sp.klaar=true;i++;continue;}
   sp.klaar=true;sp.a=t;for(const s of ['L','R'])stap(s,t,sp.b-t,thuis(s,sp.b),.1);i=n(sp.b)+1;continue;}
  const v=a.v[i],bezig=s=>laatst(s).t1>t,mag=s=>{const o=s==='L'?'R':'L',l=laatst(o);return !bezig(s)&&(!bezig(o)||(v>2.2&&(t-l.t0)/(l.t1-l.t0)>.8));};
  const d=lp(.27,.2,ss(.5,3.5,v)),kom=a.spr.find(s=>s.a>t&&s.a-.46<t+d*1.5),err=s=>{const h=thuis(s,Math.min(T,t+d*.6)),l=laatst(s).naar;return Math.hypot(h[0]-l[0],h[1]-l[1])+Math.abs(hoekv(h[2]-l[2]))*.14;};
  const kies=['L','R'].filter(mag).sort((p,q)=>err(q)+(q===vorig?-.1:0)-err(p)-(p===vorig?-.1:0))[0];
  if(kies&&err(kies)>(v>.25?.11:.055)){const tt=Math.min(T,t+d*(1+.5*ss(.2,1.5,v)),kom?kom.a:1e9);stap(kies,t,d,thuis(kies,tt),.045+.05*ss(.5,3,v));vorig=kies;}
  i++;}
}
function voetOp(a,s,t,uit){const L=a.voet[s];let k=L.length-1;while(k>0&&L[k].t0>t)k--;const e=L[k];uit.lucht=null;uit.hak=0;uit.los=false;
 if(e.lucht&&t<e.t1){uit.lucht=e.lucht;uit.van=e.van;uit.naar=e.naar;uit.x=lp(e.van[0],e.naar[0],ss(e.t0,e.t1,t));uit.z=lp(e.van[1],e.naar[1],ss(e.t0,e.t1,t));uit.yaw=e.van[2]+hoekv(e.naar[2]-e.van[2])*ss(e.t0,e.t1,t);uit.y=0;return uit;}
 const u=e.t1>e.t0?kl((t-e.t0)/(e.t1-e.t0),0,1):1,w=u*u*(3-2*u);uit.x=lp(e.van[0],e.naar[0],w);uit.z=lp(e.van[1],e.naar[1],w);uit.yaw=e.van[2]+hoekv(e.naar[2]-e.van[2])*w;
 uit.y=u<1?(e.h||0)*Math.sin(Math.PI*u):0;if(u>0&&u<1){uit.hak=.75*Math.sin(Math.PI*Math.min(1,u*1.25))*(1-u)*kl((e.h||0)/.06,0,1.4);uit.los=true;}return uit;}
// ---- volledige houding op tijd t ----
const eu=new THREE.Euler(),vL={},vR={};
export function houding(P,a,t,k){
 const x=kl(t/DT,0,a.x.length-1.001),i=Math.floor(x),u=x-i,g=A=>lp(A[i],A[i+1],u),yaw=g(a.yaw),rx=g(a.rx),rz=g(a.rz),lift=g(a.l)+a.hoog,v=g(a.v),klaar=g(a.klaar),bl=g(a.bl);
 const bal=V(g(a.kx),g(a.ky),g(a.kz)),c=Math.cos(yaw),q=Math.sin(yaw),W=(lx,y,lz)=>V(rx+c*lx+q*lz,y,rz-q*lx+c*lz),D=(lx,y,lz)=>V(c*lx+q*lz,y,-q*lx+c*lz);
 const ren=ss(.9,2.6,v);
 // --- hoogte van de heup ---
 let zak=g(a.laag)*(1-.35*ren)+.02+.02*ren,leunP=.1+4.3*Math.max(0,g(a.laag)-.07)+.1*ren,borstP=.06+.9*Math.max(0,g(a.laag)-.07),borstY=0,borstR=0,tenen=0;
 const id=t*2*Math.PI*.9+a.n*1.7;zak+=klaar*(1-ren)*.008*Math.sin(id*1.6);const wieg=(1-ren)*.008*Math.sin(id);
 for(const s of a.spr){const d=t-s.a,l=t-s.b,diep=a.ev.some(e=>e.spr===s&&e.soort!=='blok')?.3:.24;
  zak=lp(zak,diep,env(d,-.34,-.15,-.12,.0));zak=lp(zak,-.015,env(d,-.03,.01,s.b-s.a-.02,s.b-s.a+.04));zak=lp(zak,.24,env(l,.0,.11,.14,.55));
  leunP+=.28*env(d,-.36,-.16,-.1,.02)+.2*env(l,0,.1,.15,.5);}
 for(const e of a.st)if(e.k==='hurk'){const w=g(e.w);zak=lp(zak,.36,w);leunP=lp(leunP,.5,w);borstP=lp(borstP,.12,w);}
 // split step: even lichter worden, strekken in de lucht en veren bij de landing
 for(const q of a.split){const d=t-q.a,l=t-q.b;zak+=.06*env(d,-.16,-.05,-.03,.04);zak=lp(zak,-.01,env(d,-.02,.07,q.b-q.a-.07,q.b-q.a+.02));zak+=.14*env(l,-.02,.07,.1,.4);}
 // --- armen: basisstand ---
 const hy=HEUP*k-zak*k,vl=voetOp(a,'L',t,vL),vr=voetOp(a,'R',t,vR);
 const vf=s=>{const o=s==='L'?vL:vR;return (o.x-rx)*q+(o.z-rz)*c;},zw=kl((vf('R')-vf('L'))*1.1,-.5,.5);
 const H={};for(const s of ['L','R']){const sg=s==='L'?1:-1;
  const st=[[klaar*(1-bl)*(1-ren)+.001,[sg*.235,.97,.5],[sg*.55,-.45,-.7],[-sg*.25,-.1,1],[-sg*.55,.75,.1],.3],   // verdedigen: handen laag voor het lijf
   [klaar*bl*(1-ren),[sg*.27,1.5,.26],[sg*.55,-.9,-.15],[-sg*.05,1,.12],[-sg*.2,-.1,1],.12],                        // aan het net: handen op schouderhoogte
   [(1-klaar)*(1-ren),[sg*.31,.95,.1],[sg*.25,-.1,-1],[0,-1,.25],[-sg*1,0,.1],.4],                                  // los staan
   [ren,[sg*(.24-.05*Math.abs(zw)),1.2+.16*sg*zw,.16+.55*sg*zw],[sg*.3,-.5,-1],[-sg*.15,.35+.3*sg*zw,1],[-sg*1,-.1,.1],.85]]; // rennen
  let w=0;const p=V(),po=V(),f=V(),pa=V();let kr=0;for(const [m,A,Bp,F,Pm,K] of st){w+=m;p.add(V(...A).multiplyScalar(m));po.add(V(...Bp).multiplyScalar(m));f.add(V(...F).multiplyScalar(m));pa.add(V(...Pm).multiplyScalar(m));kr+=K*m;}
  p.divideScalar(w);p.y+=.012*Math.sin(id*1.3+sg);H[s]={l:p,pool:po,f:f.normalize(),palm:pa.normalize(),krul:kr/w,W:null,w:0};}
 const zetL=(s,w,p,pool,f,palm,kr)=>{const h=H[s];if(w<=0)return;h.vast=1-(1-(h.vast||0))*(1-Math.min(1,w));h.l.lerp(p,w);h.pool.normalize().lerp(pool.normalize(),w);h.f.lerp(f.normalize(),w).normalize();h.palm.lerp(palm.normalize(),w).normalize();h.krul=lp(h.krul,kr,w);};
 // doel in de zaal (meters) -> lokale maat van het lichaam
 const lok=p=>{const dx=p.x-rx,dz=p.z-rz;return V((c*dx-q*dz)/k,(p.y-hy-lift)/k+HEUP,(q*dx+c*dz)/k);};
 // twee handen om de bal
 const vat=(w,b,open)=>{const hg=ss(1.55,1.9,b.y);for(const h of ['L','R']){const sg=h==='L'?1:-1;zetL(h,w,V(b.x+sg*(.118/k+.012+open),b.y-.035,b.z-.05),V(sg*.8,-.8,-.25),V(-sg*.12,lp(.35,1,hg),lp(1,.05,hg)),V(-sg*1,.1,lp(.15,.3,hg)),.3);}};
 let kijk=bal.clone();
 for(const e of a.ev){const s=t-e.t;
  if(e.soort==='pass'){const w=env(s,-.55,-.18,.16,.6);if(w<=0)continue;zak=lp(zak,e.p.y<1.15*k?.26-.08*ss(0,.3,s):.15-.08*ss(0,.3,s),env(s,-.5,-.12,.05,.6));leunP+=.5*w;borstP+=.26*w;
   const b=lok(e.p),op=-.1*ss(-.02,-.3,s)+.13*ss(0,.22,s);for(const h of ['L','R']){const sg=h==='L'?1:-1;zetL(h,w,V(b.x+sg*.038,b.y-.19+op,b.z+.1+.07*ss(0,.22,s)),V(sg*.25,-1,-.1),V(-sg*.18,-.45,1),V(-sg*.85,.55,.15),.75);}}
  else if(e.soort==='set'){const w=env(s,-.6,-.2,.16,.55);if(w<=0)continue;const b=lok(e.p),dal=-.2*env(s,-.5,-.25,-.16,-.01)+.07*env(s,0,.1,.2,.5);zak=lp(zak,lp(.1,-.02,ss(-.14,.01,s)),env(s,-.5,-.25,.1,.5));borstP-=.1*w;leunP*=1-.7*w;tenen=Math.max(tenen,env(s,-.12,0,.1,.35));
   for(const h of ['L','R']){const sg=h==='L'?1:-1;zetL(h,w,V(b.x+sg*lp(.1,.13,ss(0,.1,s)),b.y-.13+dal,b.z-.075+.05*ss(0,.12,s)),V(sg*1,-.5,.35),V(-sg*.28,1,lp(.0,.5,ss(0,.14,s))),V(-sg*.75,.25,.75),lp(.28,.08,ss(0,.1,s)));}}
  else if(e.soort==='serve'||e.soort==='slag'){ // opgooien met links, slaan met rechts, staand
   const w=env(s,-.8,-.55,.3,.8);if(w<=0)continue;const b=lok(e.p),hoog=ss(-.3,-.14,s)*(1-ss(.03,.16,s));
   const Rk=sleutel([[-.8,-.14,1.1,.36],[-.5,-.34,1.3,-.1],[-.28,-.36,1.78,-.12],[-.1,-.3,1.8,-.2],[0,b.x,b.y-.13,b.z-.1],[.08,-.1,1.8,.5],[.2,.06,1.25,.44],[.4,.05,.98,.22],[.8,-.24,1.05,.25]],s);
   const Lk=sleutel([[-.8,.05,1.08,.36],[-.7,.05,1.2,.4],[-.52,.1,1.8,.42],[-.3,.16,2.05,.36],[-.12,.2,1.85,.38],[.05,.2,1.35,.3],[.2,.27,1.1,.14],[.8,.24,1.05,.25]],s);
   zetL('R',w,V(...Rk),V(-.85,lp(-.6,.35,env(s,-.24,-.13,-.05,.06)),lp(-.5,-.2,hoog)),V(0,lp(lp(.3,1,hoog),-.8,ss(.05,.2,s)),lp(.55,lp(-.15,.35,ss(-.06,.03,s)),hoog)),V(lp(.9,.1,hoog),lp(0,-.15,hoog),lp(.1,1,hoog)),lp(.4,.12,hoog));
   // links ligt de bal in de hand tot hij echt los is; daarna strekt de arm door
   if(e.los==null){const Q=P.ballen[e.bal].vast;let i=Math.min(Q.length-1,Math.floor(e.t*60));while(i>0&&Q[i]<0)i--;e.los=i/60;}
   const Lh=V(...Lk),hand=1-ss(e.los+.03,e.los+.2,t);if(hand>0){const lb=lok(P.balOp(t,e.bal));Lh.lerp(V(lb.x+.02,Math.min(lb.y-.13,2.02),lb.z-.02),hand);}
   zetL('L',w,Lh,V(.8,-.7,-.3),V(0,lp(.9,.3,ss(-.45,-.7,s)),lp(.4,1,ss(-.45,-.7,s))),V(-.1,lp(.1,1,ss(-.4,-.6,s)),.3),.2);
   const bk=sleutel([[-.7,0,0],[-.35,-.25,-.06],[-.12,-.5,-.18],[0,.2,.12],[.12,.4,.28],[.35,.15,.12],[.8,0,0]],s);borstY+=bk[0]*w;borstP=lp(borstP,bk[1],w);tenen=Math.max(tenen,env(s,-.2,-.02,.03,.25));zak=lp(zak,.05,w);}
  else if(e.soort==='onder'){ // onderhands serveren: bal in de linkerhand, rechterarm zwaait
   const w=env(s,-.75,-.5,.25,.7);if(w<=0)continue;const b=lok(e.p);zak=lp(zak,.11,env(s,-.6,-.2,.0,.5));borstP+=.22*env(s,-.6,-.2,0,.3);
   const Rk=sleutel([[-.75,-.2,1.02,.25],[-.3,-.32,.95,-.42],[-.12,-.28,.72,-.1],[0,b.x-.02,b.y-.1,b.z-.12],[.14,-.1,1.3,.6],[.3,-.06,1.5,.5],[.7,-.24,1.05,.25]],s);
   zetL('R',w,V(...Rk),V(-.5,-.3,-.9),V(0,lp(-.9,.6,ss(-.1,.12,s)),.8),V(.1,.6,.8),.5);const lb=lok(P.balOp(Math.min(t,e.t-.03),e.bal));zetL('L',w*(1-ss(.0,.25,s)),V(lb.x+.03,lb.y-.13,lb.z),V(.6,-.8,-.2),V(-.3,0,1),V(0,1,.1),.25);}
  else if(e.soort==='vang'){const w=env(s,-.5,-.1,.02,.35);if(w<=0)continue;const b=lok(e.p);zak=lp(zak,.07,w);borstP+=.08*w;vat(w,b,-.06*ss(-.3,0,s)+.06);}
  else if(e.soort==='gooi'){const w=env(s,-.45,-.15,.12,.5),d=env(s,-.55,-.25,-.15,.05);zak+=(e.rol?.3:.1)*d;leunP+=(e.rol?.55:.1)*env(s,-.5,-.2,.05,.45);borstP+=(e.rol?.4:.06)*env(s,-.5,-.2,.05,.45);
   if(s>-.02&&w>0){const b=lok(e.p),u=ss(0,.16,s);b.y+=(e.rol?.1:.2)*u;b.z+=.16*u;vat(w,b,.03*u);}}
  else if(e.soort==='hup'){const w=env(s,-.35,-.05,.1,.4);if(w>0)for(const h of ['L','R']){const sg=h==='L'?1:-1;zetL(h,w,V(sg*.3,1.72,.22),V(sg*.8,-.5,-.1),V(0,1,.2),V(-sg*.4,0,1),.15);}}
  else if(e.soort==='smash'||e.soort==='schijn'){const w=env(s,-.85,-.55,.3,.75);if(w<=0)continue;const b=e.p?lok(e.p):V(-.2,2.42,.34);
   const Rk=sleutel([[-.8,-.27,1.05,.05],[-.52,-.3,1.02,-.44],[-.3,-.25,1.35,.34],[-.17,-.33,1.84,-.02],[-.075,-.3,1.82,-.2],[0,b.x,b.y-.13,b.z-.1],[.07,-.1,1.82,.5],[.18,.06,1.25,.44],[.34,.06,.98,.22],[.75,-.24,1.05,.25]],s);
   const Lk=sleutel([[-.8,.27,1.05,.05],[-.52,.3,1.02,-.44],[-.3,.24,1.5,.42],[-.15,.2,2.06,.34],[-.05,.22,1.75,.4],[.06,.2,1.35,.3],[.2,.27,1.1,.14],[.75,.24,1.05,.25]],s);
   const hoog=ss(-.3,-.14,s)*(1-ss(.03,.16,s));
   zetL('R',w,V(...Rk),V(-.85,lp(-.6,.35,env(s,-.24,-.13,-.05,.06)),lp(-.5,-.2,hoog)),V(0,lp(lp(.1,1,hoog),-.8,ss(.05,.2,s)),lp(.55,lp(-.15,.35,ss(-.06,.03,s)),hoog)),V(lp(.9,.1,hoog),lp(0,-.15,hoog),lp(.1,1,hoog)),lp(.4,.12,hoog));
   zetL('L',w,V(...Lk),V(.8,-.7,-.3),V(0,lp(.1,1,hoog),.5),V(lp(-.9,-.2,hoog),0,lp(.1,1,hoog)),.25);
   const bk=sleutel([[-.55,0,0],[-.3,-.15,.05],[-.12,-.6,-.27],[-.04,-.3,-.16],[.03,.28,.16],[.12,.42,.34],[.3,.2,.2],[.7,0,0]],s);borstY+=bk[0]*w;borstP=lp(borstP,bk[1],w);borstR+=.16*env(s,-.16,-.02,.04,.2);}
  else if(e.soort==='blok'){const w=env(s,-.42,-.16,.2,.5);if(w<=0)continue;const strek=ss(-.24,-.04,s)*(1-ss(.14,.34,s)),nz=Math.abs(rz)/k;let b=null;if(e.p)b=lok(e.p);
   borstP=lp(borstP,.1,strek);leunP*=1-.6*w;
   for(const h of ['L','R']){const sg=h==='L'?1:-1;let T=V(sg*.17,2.2,Math.min(.4,nz-.2));if(b){const wil=b.x+sg*.1;const dicht=Math.abs(b.x)<.9;const bin=Math.sign(b.x)===sg;T=V(dicht?lp(sg*.17,bin?b.x-Math.sign(b.x)*.085:b.x-Math.sign(b.x)*.34,.85):sg*.17,b.y-.11,b.z-.17);}
    const p=V(sg*.25,1.58,.24).lerp(T,strek);zetL(h,w,p,V(sg*.8,-.7,.1),V(-sg*.04,1,lp(.1,.32,strek)),V(-sg*.06,-.2,1),.05);}}}
 // bal in de handen: de handen volgen de bal precies
 for(const h of a.houd){const w=env(t,h.begin?-2:h.t0-.3,h.begin?-1:h.t0,h.eind?1e3:h.t1,h.eind?2e3:h.t1+.02);if(w<=0)continue;const nu=kl(t,h.t0,h.t1);
  if(a.ev.some(e=>(e.soort==='onder'&&t>e.t-.5&&t<e.t+.3)||(/serve|slag/.test(e.soort)&&t>e.t-.72&&t<e.t+.3)))continue;vat(w,lok(P.balOp(nu,h.bal)),0);}
 // aanloop naar het blok: armen gaan laag mee naar achter en zwaaien dan omhoog
 if(a.loop&&a.loop.kruis){const s=t-a.loop.spr.a,w=env(s,-.42,-.24,.0,.16);if(w>0){const A=sleutel([[-.42,1.1,.1],[-.2,.98,-.4],[-.07,1.05,.05],[.02,1.38,.42],[.16,1.7,.36]],s);
  for(const h of ['L','R']){const sg=h==='L'?1:-1;zetL(h,w,V(sg*.28,A[0],A[1]),V(sg*.5,-.5,-.8),V(-sg*.05,lp(-.2,1,ss(-.1,.05,s)),.6),V(-sg*.9,0,.3),.3);}}
  leunP+=.12*env(t,a.loop.t0,a.loop.t0+.15,a.loop.t1-.25,a.loop.t1);}
 // punt na een blok: korte juich
 const win=a.ev.find(e=>e.soort==='blok'&&e.p);if(win&&P.dood<1e8){const s=t-P.dood,w=env(s,.15,.45,1.3,1.7);if(w>0)for(const h of ['L','R']){const sg=h==='L'?1:-1;zetL(h,w*(.92),V(sg*.3,1.72+.05*Math.sin(s*9),.2),V(sg*.9,-.5,.1),V(0,1,.1),V(-sg*.7,0,-.5),1.25);}}
 // --- romp ---
 const heup=V(rx+c*wieg,(HEUP-zak)*k+lift+tenen*.085,rz-q*wieg);
 const schuif=Math.sin(leunP)*.18*k;heup.x-=q*schuif;heup.z-=c*schuif;
 const qH=Q().setFromEuler(eu.set(leunP,yaw+borstY*.3,0,'YXZ')),qB=qH.clone().multiply(Q().setFromEuler(eu.set(borstP,borstY*.7-zw*ren*.35,borstR,'YXZ')));
 if(a.it.tilt){const tl=Q().setFromAxisAngle(V(0,0,1),a.it.tilt(P.naarF(t)));qH.premultiply(tl);qB.premultiply(tl);}
 const handen={};for(const s of ['L','R']){const h=H[s],l=h.l;
  // handen in rust bewegen met de romp mee; balcontact is exact
  handen[s]={p:W(l.x*k,(l.y-HEUP)*k+hy+lift,l.z*k),pool:D(h.pool.x,h.pool.y,h.pool.z),f:D(h.f.x,h.f.y,h.f.z),palm:D(h.palm.x,h.palm.y,h.palm.z),krul:h.krul};}
 // --- voeten ---
 const voeten={};for(const [s,o] of [['L',vl],['R',vr]]){const sg=s==='L'?1:-1;
  if(o.lucht){const d=t-o.lucht.a,r=o.lucht.b-t,aan=a.ev.some(e=>e.spr===o.lucht&&e.soort!=='blok'),los=ss(0,.16,d)*ss(0,.16,r),e0=.0786*k,bu=aan?(s==='R'?.3:.2):.09;
   const grond=V(o.x,lift+e0+.05*(1-ss(0,.08,d))*0,o.z),lu=W(sg*.12*k,lift+e0+bu*k*.75,-(aan?.34:.12)*k*(s==='R'||!aan?1:.6));const p=grond.lerp(lu,los);
   voeten[s]={p,yaw:lp(o.yaw,yaw,los),vrij:true,pitch:lp(.35*ss(0,.05,d)*ss(0,.1,r),.75,los)};}
  else voeten[s]={p:V(o.x,o.y+a.hoog,o.z),yaw:o.yaw,hak:o.hak+tenen*.35,los:o.los,uit:.6*Math.max(0,g(a.laag)-.07)*4};}
 // --- knielen, zitten, liggen of duiken: het hele lichaam gaat vloeiend naar die stand; handen aan de bal blijven aan de bal ---
 for(const e of a.st){const P0=POSE[e.k],w=g(e.w);if(!P0||w<.002)continue;const o=e.zt||0,h=a.hoog,ach=o>.25?-.36:0;
  heup.lerp(W(0,(P0.h[0]+o)*k+h,(P0.h[1]+ach)*k),w);const qh=Q().setFromEuler(eu.set(P0.q[0],yaw,0,'YXZ'));qH.slerp(qh,w);qB.slerp(qh.clone().multiply(Q().setFromEuler(eu.set(P0.q[1],0,0))),w);
  for(const s of ['L','R']){const sg=s==='L'?1:-1,v=P0.v[s==='L'?0:1],F=voeten[s],x=w*(1-(F.vast||0));
   if(!F.vrij){F.p=F.p.clone();F.p.y+=.0786*k;F.pitch=F.hak;}F.vrij=true;const van=F.pool||D(sg*.16,0,1);F.p=F.p.clone().lerp(W(sg*v[0]*k,v[1]*k+h,(v[2]+ach+(o?-.1:0))*k),x);F.yaw+=hoekv(yaw-F.yaw)*x;F.pitch=lp(F.pitch||0,v[3],x);F.pool=van.clone().lerp(D(sg*.12+P0.p[0],P0.p[1],P0.p[2]),x);
   const H1=handen[s],u=w*(1-(H[s].vast||0));H1.p.lerp(W(sg*P0.a[0]*k,(P0.a[1]+o)*k+h,(P0.a[2]+ach)*k),u);H1.pool.lerp(D(sg*.8,e.k==='rug'?-.1:.5,-.4),u);H1.f.lerp(D(sg*P0.f[0],P0.f[1],P0.f[2]),u);H1.palm.lerp(D(sg*P0.m[0],P0.m[1],P0.m[2]),u);}}
 return {lift:lift-a.hoog,yaw,heup,qHeup:qH,qBorst:qB,handen,voeten,kijk};
}
