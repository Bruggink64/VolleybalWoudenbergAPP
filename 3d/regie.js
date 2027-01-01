// De regisseur: maakt van de balpunten van een oefening (Jeugd & Senioren, eigen oefeningen, mini's) een kloppende balbaan en zegt
// wie de bal wanneer vangt, vasthoudt, gooit, passt, bovenhands speelt, serveert of slaat. De tekst van de stap helpt bij het kiezen.
// De plekken en tijden komen altijd uit de oefening zelf; alleen de hoogte en de laatste centimeters tot de handen worden hier bepaald.
import {V} from './speler.js';
import {RAAK,duikOp,springOp} from './stand.js';
const kl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=b-a>1e-6?kl((x-a)/(b-a),0,1):x>=a?1:0;return x*x*(3-2*x);},lp=(a,b,t)=>a+(b-a)*t,hoekv=d=>Math.atan2(Math.sin(d),Math.cos(d));
export const BR=.118;
const R={serve:/serve|service|opslag|opsla/,set:/set-?up|\bset\b|\bsetje|\bzet\b.*\bop\b|\bopzet|zet hoog op|bovenhands|toets/,pass:/\bpass|onderarms|onderhands|verdedig|\bredt?\b|rally|speelt? (hem|de bal)/,
 smash:/\bsla(at|an|g)?\b|smash|aanval|spike|\bprik|\btip/,gooi:/gooi|werp|\brol|aangeef|geeft|stuit/,vang:/vang|\bpakt?\b|klem/,onder:/onderhandse? (serv|service|opslag)|serve\w* onderhands/,laag:/onder het net/};
const nat={gooi:d=>.55+.06*d,serve:d=>.55+.035*d,onder:d=>.6+.06*d,slag:d=>.4+.05*d};
function boog(d,kid){return d<.25?.5:kid?Math.min(1.5,.35+.24*d):Math.min(3.2,.5+.3*d);}
// wat doet deze speler volgens de zin? Alleen waar hij onderwerp is: "A passt naar B" zegt iets over A, "naar B, die vangt" over B.
const DOET=[['serve',/\bserveert\b/],['blok',/\bblokt\b/],['vang',/\b(vangt|pakt)\b/],['gooi',/\b(gooit|werpt|rolt)\b/],['smash',/\b(slaat|smasht)\b/],['set',/\b(zet|set)\b(?!.{0,12}\b(klaar|neer|stap|hoedje|pion|pylon)\b)|\bbovenhands/],['pass',/\b(passt|verdedigt|redt)\b|onderarms/]];
const VZ=/\b(naar|op|tegen|van|voor|bij|achter|langs|aan|met|door|tussen|richting|over|om|dan|als|en)\s+(de )?$/,NAMEN={sv:'sv|spelverdeler|setter',lib:'lib|libero'};
function doet(a,x){const l=String(a.it.label||a.it.tag||'').toLowerCase(),naam=NAMEN[l]||(String(a.it.color).toLowerCase()==='#2dd4bf'?'trainer|trn|'+(l||'trainer').replace(/[^a-z0-9|]/g,''):l.replace(/[^a-z0-9]/g,'\\$&')),uit=[];if(!naam||!x)return uit;
 const re=new RegExp('(^|[^a-z0-9])('+naam+')(?![a-z0-9])','g');let q;
 while(q=re.exec(x)){const na=x.slice(re.lastIndex),die=/^,? die /.test(na);if(VZ.test(x.slice(0,q.index+q[1].length))&&!die)continue;
  const z=die?na.replace(/^,? die /,'').split(/[.;:,]/)[0]:na.split(/[.;:]| en [a-z]\d? | die | terwijl /)[0],L=DOET.map(([k,r])=>[z.search(r),k]).filter(v=>v[0]>=0&&v[0]<60).sort((u,v)=>u[0]-v[0]);if(L.length&&L[0][0]<34)uit.push(...L.map(v=>v[1]));}
 return uit;}
// balpunten uit een mini-animatie (30 beelden per seconde: [x, straal, z] of null)
function puntenUit(P,n,T){const dt=T/n,W=[],br=[0];let vorige=-9;
 const v=i=>P[i]&&P[i+1]?[P[i+1][0]-P[i][0],P[i+1][2]-P[i][2]]:null;
 for(let i=1;i<n;i++){const a=v(i-1),b=v(i);let kn=!a!==!b&&(!P[i]||!P[i-1]||!P[i+1]);if(a&&b&&Math.hypot(b[0]-a[0],b[1]-a[1])>.36*dt*1.2)kn=true;
  // ter plekke omhoog: elk laagste punt is een balcontact
  if(!kn&&a&&b&&P[i][1]<=2.95&&P[i-1][1]>P[i][1]+.005&&P[i+1][1]>=P[i][1])kn=true;
  if(kn){if(i-vorige>2)br.push(i);vorige=i;}}
 br.push(n);
 for(let j=0;j<br.length;j++){const i=br[j],q=P[i]||P[Math.min(n,i+1)]||P[Math.max(0,i-1)];W.push({t:i*dt,x:q?q[0]:0,z:q?q[2]:0});}
 W.forEach((w,j)=>{if(j===W.length-1)return;const S=P.slice(br[j]+1,br[j+1]),r=S.filter(Boolean).map(q=>q[1]),d=Math.hypot(W[j+1].x-w.x,W[j+1].z-w.z);
  w.s=r.length<S.length*.5?'weg':Math.max(...r,0)>3.1?'boog':Math.min(...r,9)<2.2?'stuit':d>.12?'rol':'stil';});
 return W;}
// model, spelers S (met x, z, l, k per beeld), tijd = de tijden van de beelden, T = duur
export function regie(model,S,tijd,T,naarF,net){
 const mini=!!model.mini,N=tijd.length,DT=1/60,ix=t=>kl(Math.round(t/DT),0,N-1),tekst=f=>String((model.stapTekst||model.cap||(()=>''))(kl(f,0,.999))||'').toLowerCase();
 const obj=(soort,x,z,r,t)=>model.items.find(o=>{if(o.kind!==soort)return false;const p=o.pos(naarF(t));return p&&Math.hypot(p[0]-x,p[1]-z)<r;});
 const grens=mini?.8:1.3,uit=[];
 const bij=(w,t)=>{const i=ix(t);let j=-1,d=grens;S.forEach((a,k)=>{if(!a.zie[i])return;const q=Math.hypot(a.x[i]-w.x,a.z[i]-w.z);if(q<d){d=q;j=k;}});return j;};
 for(const b of model.balls){
  let W;
  if(b.rondje)W=puntenUit(b.rondje,b.n,T);
  else{const q=b.punten;W=q.v.map((v,i)=>({t:q.t[i]*T,x:v[0],z:v[2],y0:v[1]}));W.forEach((w,i)=>{const n=W[i+1];if(!n)return;w.s=(q.weg!=null&&w.t>=q.weg*T-1e-6)?'weg':Math.hypot(n.x-w.x,n.z-w.z)<.15?'stil':q.hand&&!q.worp[i+1]?'draag':'boog';});}
  W[W.length-1].s='eind';
  W.forEach(w=>{w.wie=bij(w,w.t);w.txt=tekst(naarF(Math.min(T,w.t+.06)));});
  // een punt halverwege een rechte vlucht waar niemand staat is geen contact
  for(let i=1;i<W.length-1;i++){const a=W[i-1],w=W[i],n=W[i+1];const vl=/boog|stuit/;if(w.wie>=0||!vl.test(w.s)||!vl.test(a.s)||obj('doel',w.x,w.z,.6,w.t)||obj('kast',w.x,w.z,.8,w.t)||obj('korf',w.x,w.z,.5,w.t)||obj('muur',w.x,w.z,1,w.t))continue;
   if(Math.abs(hoekv(Math.atan2(n.x-w.x,n.z-w.z)-Math.atan2(w.x-a.x,w.z-a.z)))<.45){if(w.s==='stuit')a.s='stuit';W.splice(i,1);i--;}}
  // dezelfde speler heeft de bal onderweg steeds bij zich: dragen
  W.forEach((w,i)=>{const n=W[i+1];if(!n||w.wie<0||w.s==='weg')return;if(w.s==='stil'&&n.wie>=0)w.s='houd';
   else if(w.s!=='stuit'&&n.wie===w.wie&&Math.hypot(n.x-w.x,n.z-w.z)>.3){const a=S[w.wie],m=[.25,.5,.75].every(u=>{const j=ix(lp(w.t,n.t,u));return Math.hypot(a.x[j]-lp(w.x,n.x,u),a.z[j]-lp(w.z,n.z,u))<grens;});if(m)w.s='houd';}
   else if(w.s==='draag')w.s=n.wie>=0&&n.wie!==w.wie?'boog':'houd';});
  // gevangen en daarna geen nieuwe worp: de bal blijft bij wie hem ving, ook als die terugloopt
  for(let i=1;i<W.length-1;i++){const p=W[i-1],w=W[i];if(w.s==='stil'||w.s==='houd'){const h=p.s==='houd'?p.wie:w.wie;if(h>=0&&!(w.wie>=0&&w.wie!==h&&w.s==='houd'&&/boog|stuit|rol/.test(W[i+1].s||''))){w.wie=h;w.s='houd';}}}
  const vlieg=s=>s==='boog'||s==='stuit'||s==='rol',E=[];
  // ---- wat gebeurt er op elk punt ----
  const c=model.leerlijn||'',lvl=model.level||3;
  W.forEach((w,i)=>{const A=i?W[i-1].s:null,B=w.s,inn=vlieg(A),uitg=vlieg(B),a=S[w.wie];w.inn=inn;w.uitg=uitg;if(!a)return;
   const n=W[i+1],p=W[i-1],over=(u,v)=>!!u&&!!v&&(mini?model.mini.nets.some(q=>(u.z-q.z)*(v.z-q.z)<0&&Math.min(u.x,v.x)<q.x1+.3&&Math.max(u.x,v.x)>q.x0-.3):!!net&&(u.z-net.z)*(v.z-net.z)<0),x=w.txt,xi=p?p.txt:'',lift=a.l[ix(w.t)]>.2,nd=a.nd[ix(w.t)];
   const sv=/^(SV\d?|S|SP|SETTER)$/i.test(a.it.label||'')||a.it.color==='#c084fc';
   // de tekst bij het loslaten kan al bij de volgende stap horen
   const dd=n?Math.hypot(n.x-w.x,n.z-w.z):0,x2=uitg?x+' '+tekst(naarF(Math.max(w.t,n.t-.75-.04*dd))):x,zelfop=p&&p.wie===w.wie&&inn;
   const serv=uitg&&R.serve.test(x2)&&dd>(mini?1:2)&&(c==='serveren'||over(w,n)&&nd>(mini?1.2:3))?(R.onder.test(x2)||mini&&lvl<=3?'onder':'serve'):null;
   const klap=uitg&&/\bsla(at|an|g)?\b|smash|spike|\btipt?\b|\bprik/.test(x2)&&!(sv&&!mini)&&(mini?/aanvallen|verdedigen|tactiek/.test(c)&&dd>1&&(over(w,n)||c!=='tactiek_team')&&!/gooi|werp/.test(x):(dd>1.5||i===0&&dd>.6)&&(over(w,n)||i===0||inn&&/tegen (het|een) blok/.test(x)||/blok/.test(x)&&!!net&&Math.abs(n.z-net.z)<.6||obj('muur',n.x,n.z,1,n.t)));
   if(inn&&uitg){
    const vp=S[p.wie],vn=S[n.wie],j=ix(w.t),daar=v=>v&&v!==a&&v.z[j]*a.z[j]<0;
    if(!mini&&/blok/.test(x+xi)&&(daar(vp)||over(p,w))&&(daar(vn)||over(w,n))&&nd<2.3&&!a.hoog&&!/slaat tegen het blok/.test(x))w.k='blok';
    else if(lift&&!mini)w.k='smash';
    else if(lift&&/aanvallen/.test(c))w.k='smash';
    else if(mini&&klap&&zelfop)w.k='slag';
    else if(mini&&(serv||klap)){w.k='vang';w.uitk=serv||'slag';}
    else if(!mini&&/tegen (het|een) blok/.test(x)&&klap&&nd<4)w.k='slag';
    else if(!mini&&serv&&i>0&&!sv){w.k='vang';w.uitk=serv;}
    else{const se=R.set.test(x),pa=R.pass.test(x),va=R.vang.test(x)||R.vang.test(xi)||(R.gooi.test(x)&&!se&&!pa);
     if(mini)w.k=va&&!(c==='bovenhands'&&se)?'door':se&&!pa?'set':pa&&!se?'pass':c==='bovenhands'?'set':/onderarms|verdedigen/.test(c)?'pass':lvl<=2?'door':over(w,n)?'set':'pass';
     else w.k=va&&!se&&!pa?'door':sv&&!(pa&&!se)?'set':over(p,w)?'pass':se&&!pa?'set':pa&&!se?'pass':se&&pa?(i>1?'set':'pass'):R.smash.test(x)&&over(w,n)&&nd<4?'slag':over(w,n)&&nd<4?'set':'pass';}}
   else if(uitg){const d=Math.hypot(n.x-w.x,n.z-w.z);
    w.k=serv?serv:/gooi|werp|\brol/.test(x)?'gooi':lift?'smash':klap?'slag':'gooi';
    if(B==='rol')w.k='gooi';if(d<.3&&B==='boog')w.k=mini&&c==='onderarms'?'pass':mini&&c==='bovenhands'?'set':'gooi';}
   else if(inn)w.k='vang';
   // aanvaller zonder sprong in de oefening: zelf een sprong toevoegen (een trainer slaat uit stand)
   if(!mini&&(w.k==='blok'&&!lift||w.k==='slag'&&inn&&a.it.color!=='#2dd4bf'&&!a.hoog&&!/uit stand|staand/.test(x))){const s={a:w.t-.3,b:w.t+.34,top:w.t+.02,h:.45};a.spr.push(s);a.spr.sort((p,q)=>p.a-q.a);for(let j=ix(s.a);j<=ix(s.b);j++){const u=(tijd[j]-s.a)/.64;a.l[j]=Math.max(a.l[j],1.8*u*(1-u));}if(w.k==='slag')w.k='smash';}});
  // ---- de zin gaat voor: wie onderwerp is, doet wat er staat ----
  const sprong=(a,t)=>{if(a.spr.some(s=>Math.abs(s.top-t)<.5))return;const s={a:t-.3,b:t+.34,top:t+.02,h:.45};a.spr.push(s);a.spr.sort((p,q)=>p.a-q.a);for(let j=ix(s.a);j<=ix(s.b);j++){const u=(tijd[j]-s.a)/.64;a.l[j]=Math.max(a.l[j],1.8*u*(1-u));}};
  const geenSprong=(a,t)=>{for(const s of a.spr.filter(s=>t>s.a-.1&&t<s.b+.1)){for(let j=ix(s.a);j<=ix(s.b);j++)a.l[j]=0;a.spr.splice(a.spr.indexOf(s),1);}};
  const eindT=b.punten&&b.punten.weg!=null?b.punten.weg*T:T,rust=w=>/houd|stil/.test(w.s),start=new Set();
  W.forEach((w,i)=>{const a=S[w.wie];if(!a||!w.k)return;const p=W[i-1],n=W[i+1],nd=a.nd[ix(w.t)],xi=p?p.txt:'',vo=doet(a,w.txt),vi=p?doet(a,xi):[],over=p&&net&&(mini?p.z*w.z<0:(p.z-net.z)*(w.z-net.z)<0);
   if(w.uitg){const v=vo[0]||(w.inn?vi.find(k=>/pass|set|blok|vang/.test(k)):null),hit=vo.find(k=>/smash|serve|gooi/.test(k)),spr=w.k==='smash';
    if(w.inn&&p.inblok&&nd<2.3){w.k='blok';w.uitk=null;sprong(a,w.t);}
    else if(w.inn){
     if(v==='vang'||v==='gooi'||v==='serve'){if(hit==='serve'||hit==='smash'&&v==='vang'){w.uitk=hit==='serve'?(R.onder.test(w.txt)||mini&&(model.level||3)<=3?'onder':'serve'):'slag';w.k='vang';}else{w.k='door';w.uitk=null;}}
     else if(v==='pass'||v==='set'){w.k=v;w.uitk=null;}
     else if(v==='blok'&&(mini||over&&nd<2.3)){w.k='blok';w.uitk=null;if(!/zonder te spring/.test(w.txt+xi))sprong(a,w.t);}
     else if(v==='smash'&&!/smash|slag/.test(w.k)&&!w.uitk){if(mini){w.k='vang';w.uitk='slag';}else{w.k='slag';if(nd<4&&!/uit stand|staand/.test(w.txt)){w.k='smash';sprong(a,w.t);}}}
     // de bal gaat van vlak bij het net naar het net zelf en de zin gaat over een blok: dat is een smash in het blok
     else if(!v&&!mini&&/pass|set|door/.test(w.k)&&/blok/.test(w.txt)&&nd>.3&&nd<2&&net&&Math.abs(n.z-net.z)<.6&&Math.hypot(n.x-w.x,n.z-w.z)<2){w.k='smash';sprong(a,w.t);if(n.wie>=0)n.wil='blok';w.inblok=true;}
     // gesprongen omdat de bal dicht bij het net gespeeld wordt, terwijl de zin over vangen, gooien of rollen gaat
     else if(!v&&spr&&!mini&&!R.smash.test(w.txt)&&/vang|gooi|\brol/.test(w.txt))w.k='door';
     if(spr&&/door|vang|pass/.test(w.k)&&!/spring|sprong/.test(w.txt))geenSprong(a,w.t);
    }else if(v==='smash'&&w.k==='gooi')w.k='slag';
    else if((v==='pass'||v==='set')&&w.k==='gooi'&&n&&n.t-w.t>1.2&&Math.hypot(n.x-w.x,n.z-w.z)<(mini?4:6))start.add([w,v]);
    // bovenhands over grote afstand vanuit de handen: meteen wegzetten
    else if(v==='set'&&w.k==='gooi')w.k='set';
   }else if(w.inn){const v=[...(w.txt.trim()?vo:[]),...vi].find(k=>/pass|set|blok|vang/.test(k)),x=w.txt.trim()&&!R.smash.test(xi)?w.txt+' '+xi:xi||w.txt;
    w.wil=p.inblok?'blok':v||(/vang|\bpakt?\b|klem/.test(x)?null:!mini&&over&&nd<1.9&&/blok/.test(x)?'blok':/verdedig|\bredt?\b/.test(x)?'pass':null);}});
  // springen of duiken volgens de tekst: op het moment dat de speler de bal raakt
  W.forEach(w=>{const a=S[w.wie];if(!a||!w.k)return;const in_=e=>!e.klaar&&w.t>e.t0-.12&&w.t<e.t1+(w.inn?.2:-.25);
   const e=a.wens.find(in_);if(e&&(w.uitk==='slag'||w.k==='slag'&&!w.inn)){e.klaar=true;w.spring=true;}
   else if(e&&!(!w.inn&&/gooi\w* [^.]*\bop\b/.test(e.z))&&(!/vang/.test(w.k)||/vang|grijpt/.test(e.z))){e.klaar=true;if(!a.spr.some(s=>Math.abs(s.top-w.t)<.6))springOp(a,w.t,tijd);}
   const d=w.inn&&a.duik.find(in_);if(d){d.klaar=true;duikOp(a,d,w.t,tijd);geenSprong(a,w.t);if(/smash|slag|set|serve/.test(w.k))w.k='pass';}});
  // een smash tegen het blok is er meteen, niet pas bij de volgende stap van de tekening
  W.forEach((w,i)=>{const n=W[i+1];if(n&&/smash|slag/.test(w.k)&&w.uitg&&(n.k==='blok'||n.wil==='blok')&&Math.hypot(n.x-w.x,n.z-w.z)<2.6&&i+2<W.length){n.t=w.t+(w.inn?.14:.6);if(!w.inn)w.snel=true;if(n.k==='blok'){sprong(S[n.wie],n.t);const m=W[i+2];if(n.uitg&&m.wie<0)m.t=Math.min(m.t,n.t+.8);}}});
  // voor zichzelf spelen, of opgooien en vangen: de tekening laat de bal dan bij de speler liggen
  for(let i=0;i<W.length-1;i++){const w=W[i],n=W[i+1],a=S[w.wie],x=w.txt,D=Math.min(n.t,eindT)-w.t;if(!a||!rust(w)||w.uitg||w.uitk||n.wie!==w.wie||a.hoog||D<.95||Math.hypot(n.x-w.x,n.z-w.z)>1.6)continue;
   const v=doet(a,x),zelf=/(voor|naar|boven) (zich|je|jou)zelf|zelf omhoog|hoog ?houden|jongle/.test(x),op=/gooit?[^.]*\b(op|omhoog)\b[^.]*vang/.test(x);if(!zelf&&!op)continue;
   const k=op?'door':v.find(k=>/set|pass/.test(k))||(R.set.test(x)?'set':/onderarms|\bpass/.test(x)?'pass':/speelt/.test(x)&&!/gooi|vang|stuit/.test(x)?(/bovenhands|\bzet\b/.test(n.txt+(W[i-1]||w).txt)?'set':'pass'):'door'),m=Math.max(1,Math.round(D/1.15)),t0=w.t;
   const na=W[i+1].uitg||(rust(n)&&/(voor|naar|boven) (zich|je|jou)zelf/.test(n.txt)),R2=[];
   for(let q=1;q<m;q++){const t=t0+q*D/m,j=ix(t);R2.push({t,x:a.x[j],z:a.z[j],y0:w.y0,s:'boog',wie:w.wie,txt:x,k,inn:true,uitg:true});}
   if(w.inn&&w.k==='vang')w.k=w.zelfspel?k:w.wil==='pass'||w.wil==='set'?w.wil:'door';else if(!w.inn){w.k='gooi';if(k!=='door'&&D/m>1.2)start.add([w,k]);}
   w.s='boog';w.uitg=true;n.inn=true;n.zelfspel=true;if(!n.k)n.k='vang';else if(n.k==='gooi')n.k=([...start].find(v=>v[0]===n)||[0,'door'])[1];else if(/serve|slag|onder/.test(n.k)){n.uitk=n.k;n.k='vang';}
   W.splice(i+1,0,...R2);i+=R2.length;}
  // met de bal in de handen beginnen en dan passen of bovenhands spelen: eerst even voor zichzelf opgooien
  for(const [w,k] of start){const i=W.indexOf(w),n=W[i+1],a=S[w.wie],t=w.t+.42*(n.t-w.t)+.12,j=ix(t);if(w.k!=='gooi')continue;W.splice(i+1,0,{t,x:a.x[j],z:a.z[j],y0:w.y0,s:w.s,wie:w.wie,txt:w.txt,k,inn:true,uitg:true});w.s='boog';}
  // eerst vangen, dan pas serveren of slaan: twee contacten met de bal in de handen ertussen
  for(let i=0;i<W.length-1;i++){const w=W[i];if(!w.uitk)continue;const t2=w.t+Math.min(.45,(W[i+1].t-w.t)*.12);W.splice(i+1,0,{t:t2,x:w.x,z:w.z,y0:w.y0,s:w.s,wie:w.wie,txt:w.txt,k:w.uitk,spring:w.spring,inn:false,uitg:true});w.s='houd';w.uitg=false;i++;}
  // het laatste contact in de tekening is altijd "bal blijft bij de speler". Zegt de zin verdedigen, passen, zetten of blokken, dan gebeurt dat:
  // een verdedigde bal gaat hoog voor de speler zelf en wordt dan gevangen, een geblokte bal valt terug bij de aanvaller.
  for(let i=1;i<W.length-1;i++){const w=W[i],p=W[i-1],a=S[w.wie],k=w.wil;if(w.k!=='vang'||w.uitk||w.uitg||!a||a.hoog||!vlieg(p.s)||!k||k==='vang'||!rust(w))continue;
   while(W[i+2]&&rust(W[i+1])&&!W[i+1].k&&W[i+1].wie===w.wie&&W[i+1].t-w.t<1.5&&Math.hypot(W[i+1].x-w.x,W[i+1].z-w.z)<.5)W.splice(i+1,1);
   const na=Math.min(eindT,W[i+1].t)-w.t;
   if(k==='blok'){if(na<.9||!mini&&a.nd[ix(w.t)]>1.9)continue;const nz=net&&(!mini||p.z*w.z<0)?net.z:(p.z+w.z)/2,y={t:w.t+.7,x:w.x+(p.x-w.x)*.25,z:nz+Math.sign(nz-w.z||p.z)*1.5,y0:0,s:'stil',wie:-1,txt:'',inn:true,uitg:false};w.k='blok';w.s='boog';w.uitg=true;if(!/zonder te spring/.test(p.txt))sprong(a,w.t);
    for(let q=i+1;q<W.length&&!W[q].k&&W[q].wie===w.wie;q++){W[q].x=y.x;W[q].z=y.z;W[q].wie=-1;if(W[q].s==='houd')W[q].s='stil';}W.splice(i+1,0,y);i++;continue;}
   if(na<1.1||a.v0[ix(w.t+.5)]>1.6)continue;const t=w.t+Math.min(1.05,na-.15),z=ix(t);W.splice(i+1,0,{t,x:a.x[z],z:a.z[z],y0:w.y0,s:'houd',wie:w.wie,txt:w.txt,k:'vang',inn:true,uitg:false});w.k=k;w.s='boog';w.uitg=true;i++;}
  // ---- kijkrichting en raakpunt per contact ----
  W.forEach((w,i)=>{const a=S[w.wie];if(!a||!w.k)return;const k=a.k,j=ix(w.t),ax=a.x[j],az=a.z[j];
   let n=null,p=null;for(let q=i+1;q<W.length&&!n;q++)if(Math.hypot(W[q].x-ax,W[q].z-az)>.9)n=W[q];for(let q=i-1;q>=0&&!p;q--)if(Math.hypot(W[q].x-ax,W[q].z-az)>.9)p=W[q];
   const yn=n?Math.atan2(n.x-ax,n.z-az):null,yp=p&&w.inn?Math.atan2(p.x-ax,p.z-az):null;w.yn=yn;w.yp=yp;
   w.yaw=w.k==='vang'?yp??yn??a.net:w.k==='pass'&&yp!=null&&yn!=null?yp+.6*hoekv(yn-yp):w.k==='smash'?a.net+kl(hoekv((yn??a.net)-a.net),-.6,.6):yn??yp??a.net;
   w.yawC=w.k==='door'?yp??w.yaw:w.yaw;
   const lft=a.l[j],M={pass:[.66,.88],set:[.17,2.06],vang:[.44,1.18],door:[.44,1.18],gooi:[.44,1.3],serve:[.3,2.36],onder:[.5,.92],slag:[.33,2.34],smash:[.36,2.35],blok:[.3,2.32]}[w.k];
   if(w.k==='gooi'&&n&&Math.hypot(n.x-ax,n.z-az)>5.5*(k<.85?.6:1)&&w.s==='boog')w.ver=true;
   if(w.s==='rol'&&w.k==='gooi')w.rol=true;
   w.voor=M[0]*k;w.hg=(w.ver?2.0:w.rol?.42:M[1])*k+lft;w.hd=1.18*k;
   if(lft>.2&&/vang|door/.test(w.k)){w.voor=.28*k;w.hg=2.0*k+lft;w.hd=w.hg;}
   for(const e of a.st){const g=e.w&&e.w[j],r=RAAK[e.k];if(!g||!r)continue;const c=w.k==='pass'||w.k==='onder'?r.pass:/set|slag|smash|serve|blok/.test(w.k)?r.set:r.vang,u=Math.min(1,g*1.15);w.voor=lp(w.voor,c[0]*k,u);w.hg=lp(w.hg,(c[1]+(e.zt||0))*k,u);w.hd=lp(w.hd,(r.vang[1]+(e.zt||0))*k,u);w.laag=Math.max(w.laag||0,u);}w.zij=/smash|slag|serve|onder/.test(w.k)?.19*k:0;});
  // ---- raakmomenten: gooien en serveren op een natuurlijk moment, zodat de bal niet in slow motion gaat ----
  W.forEach((w,i)=>{w.ta=w.tl=w.t;const n=W[i+1];if(!w.k||!n||!w.uitg)return;const d=Math.hypot(n.x-w.x,n.z-w.z),kan=!w.inn||w.k==='door';
   if(kan){const wacht={serve:.55,onder:.45,slag:.5,gooi:.3,door:.28}[w.k]||0,vl=(nat[w.k]||nat.gooi)(d)*(w.s==='stuit'?1.3:w.s==='rol'?1.5:1);w.tl=kl(n.t-vl,Math.min(w.t+wacht,n.t-.8*vl),Math.max(w.t+.05,n.t-.3));w.tl=Math.max(w.tl,w.t+.02);}
   // in de sprong slaan: de sprong hoort bij het moment van de klap
   if(w.spring&&w.k==='slag'){springOp(S[w.wie],w.tl,tijd);w.hg+=S[w.wie].l[ix(w.tl)];}});
  // ---- de baan per beeld ----
  const X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),zie=new Uint8Array(N),vast=new Int16Array(N).fill(-1);
  const punt=(w,t,in_)=>{const a=S[w.wie],j=ix(t),y=in_?w.yawC:w.yaw,f=Math.sin(y),g=Math.cos(y);return [a.x[j]+f*w.voor-g*w.zij,(in_&&w.k==='door'?w.hd:w.hg)+a.hoog,a.z[j]+g*w.voor+f*w.zij];};
  const los=w=>{const t=w.t;return obj('korf',w.x,w.z,.55,t)?[w.x,1.72,w.z]:obj('muur',w.x,w.z,1.1,t)?[w.x,mini?1.3:2,w.z]:obj('kar',w.x,w.z,.6,t)?[w.x,.66,w.z]:[w.x,BR,w.z];};
  const P=(w,t)=>w.k?punt(w,t):los(w);
  const houdt=(a,t,y)=>{const j=ix(t),f=Math.sin(y),g=Math.cos(y);let v=.34,h=1.1;for(const e of a.st){const r=RAAK[e.k],u=e.w&&e.w[j];if(u&&r){v=lp(v,r.hou[0],u);h=lp(h,r.hou[1]+(e.zt||0),u);}}return [a.x[j]+f*v*a.k,h*a.k+a.hoog+a.l[j],a.z[j]+g*v*a.k];};
  for(let i=0;i<W.length-1;i++){const w=W[i],n=W[i+1];if(w.s==='weg')continue;const i0=ix(w.t),i1=ix(n.t);
   if(vlieg(w.s)){ // eerst nog in de handen (w.t..tl), dan de vlucht
    const a=S[w.wie],L=P(w,w.tl),A=n.k?punt(n,n.t,true):los(n),d=Math.hypot(A[0]-L[0],A[2]-L[2]),tau=Math.max(.1,n.t-w.tl);
    let pk=/smash|slag|blok/.test(w.k)?.05:w.k==='serve'?.55:w.k==='set'?Math.max(boog(d,a&&a.k<.85),.9):boog(d,a&&a.k<.85);pk=Math.min(pk,1.5*tau*tau+.25);
    if(d<.9&&!/smash|slag|blok/.test(w.k))pk=Math.min(1.8,1.226*tau*tau);
    if(w.s==='boog'&&net&&net.z!=null&&(L[2]-net.z)*(A[2]-net.z)<0&&!R.laag.test(w.txt)){const u=(net.z-L[2])/(A[2]-L[2]),x=lp(L[0],A[0],u);if(x>net.x0-.3&&x<net.x1+.3){const nd=net.h+.2-lp(L[1],A[1],u);if(nd>0)pk=Math.max(pk,Math.min(3.4,nd/(4*u*(1-u))));}}
    const stuit=w.s==='stuit'||(R.laag.test(w.txt)&&w.s==='boog'&&net&&(L[2]-net.z)*(A[2]-net.z)<0),us=.58;
    for(let j=i0;j<=i1;j++){const t=tijd[j];zie[j]=1;
     if(t<w.tl&&a){ // vasthouden en uithalen
      const y=w.yawC+hoekv(w.yaw-w.yawC)*ss(w.t,w.tl-.1,t),h=houdt(a,t,y),s=t-w.tl;vast[j]=w.wie;let q;
      const LP=P(w,t);
      if(w.k==='serve'||w.k==='slag'){const st=-kl(w.tl-w.t-.03,.3,.7);if(s<st)q=h;else{const y0=1.35*a.k+a.hoog,y1=w.hg+a.hoog,v=(y1-y0)/-st+4.905*-st,z=s-st,u=z/-st;q=[lp(h[0],LP[0],u),y0+v*z-4.905*z*z,lp(h[2],LP[2],u)];if(s>st+.04)vast[j]=-1;}}
      else if(w.k==='onder'){const u=ss(-.4,-.05,s);q=[lp(h[0],LP[0],u),lp(h[1],LP[1],u),lp(h[2],LP[2],u)];}
      else{const u=ss(-.3,0,s),dal=-.28*a.k*Math.sin(Math.PI*kl((s+.5)/.5,0,1))*(w.ver?-.35:1);q=[lp(h[0],LP[0],u),lp(h[1],LP[1],u)+dal*(1-u*.5),lp(h[2],LP[2],u)];}
      if(w.inn&&t-w.t<.25){const u=ss(0,.25,t-w.t),C=punt(w,w.t,true);q=q.map((v,z)=>lp(C[z],v,u));}
      [X[j],Y[j],Z[j]]=q;continue;}
     const u=kl((t-w.tl)/tau,0,1);X[j]=lp(L[0],A[0],u);Z[j]=lp(L[2],A[2],u);
     if(w.s==='rol'){Y[j]=Math.max(BR,lp(L[1],BR,ss(0,.16,u)),n.k?lp(BR,A[1],ss(.9,1,u)):0);}
     else if(stuit){if(u<us){const q=u/us;Y[j]=lp(L[1],BR,q)+4*.25*q*(1-q);}else{const q=(u-us)/(1-us);Y[j]=lp(BR,A[1],q)+4*.3*q*(1-q);}}
     else Y[j]=Math.max(BR,lp(L[1],A[1],u)+4*pk*u*(1-u));}
   }else if(w.s==='houd'&&w.wie>=0){const a=S[w.wie];
    // vooruitkijken: naar wie gaat de bal hierna?
    let q=i+1;while(q<W.length-1&&W[q].s==='houd')q++;const y1=W[q].wie===w.wie&&W[q].yaw!=null?W[q].yaw:null,y0=w.yaw??(w.hy??y1??a.net);W[i+1].hy=y1??y0;
    for(let j=i0;j<=i1;j++){const t=tijd[j];zie[j]=1;vast[j]=w.wie;let y=y1!=null?y0+hoekv(y1-y0)*ss(Math.max(w.t,n.t-.8),n.t,t):y0;if(a.v0[j]>.9)y=y+hoekv(Math.atan2(a.vx[j],a.vz[j])-y)*ss(.9,1.8,a.v0[j]);
     let h=houdt(a,t,y);if(w.k&&t-w.t<.3){const C=punt(w,w.t),u=ss(0,.3,t-w.t);h=h.map((v,z)=>lp(C[z],v,u));}[X[j],Y[j],Z[j]]=h;}
   }else{const q=w.k?punt(w,w.t):los(w),kar=obj('kar',w.x,w.z,.6,w.t);for(let j=i0;j<=i1;j++){const t=tijd[j]-w.t;zie[j]=1;let y=q[1];
     if(w.inn&&!w.k&&!kar){const g=q[1]>1?q[1]-4.9*t*t:0;y=g>BR?g:BR+Math.max(0,.42*Math.sin(Math.PI*kl(t/.55,0,1))+.14*Math.sin(Math.PI*kl((t-.55)/.32,0,1)))*(q[1]>1?0:1);}[X[j],Y[j],Z[j]]=[q[0],y,q[2]];}}}
  // oprapen, neerleggen of aangeven: geen sprong maar een korte vloeiende beweging
  for(let j=1;j<N;j++){if(!zie[j]||!zie[j-1])continue;const dx=X[j-1]-X[j],dy=Y[j-1]-Y[j],dz=Z[j-1]-Z[j],g=Math.hypot(dx,dy,dz);if(g<.5)continue;const n=Math.round(kl(.22+g*.12,.25,.8)*60);for(let k=0;k<n&&j+k<N&&zie[j+k];k++){const u=1-ss(0,n,k+1);X[j+k]+=dx*u;Y[j+k]+=dy*u;Z[j+k]+=dz*u;}j+=n;}
  // ---- gebeurtenissen voor de spelers ----
  const bi=uit.length;
  W.forEach((w,i)=>{if(!w.k)return;const a=S[w.wie],j=ix(w.tl),n=W[i+1];
   const na=n&&w.uitg?V(n.x-w.x,0,n.z-w.z).normalize().multiplyScalar(w.k==='smash'?10:5):V(Math.sin(w.yaw),0,Math.cos(w.yaw)).multiplyScalar(.1),p0=W[i-1],voor=w.inn&&p0?V(w.x-p0.x,0,w.z-p0.z):V();
   if(w.k==='door'||w.k==='vang')E.push({t:w.t,soort:'vang',p:V(...punt(w,w.t,true)),na:V(),voor,yaw:w.yawC,bal:bi,wie:w.wie});
   if(w.k!=='vang')E.push({t:w.tl,soort:w.k==='door'?'gooi':w.k,ver:w.ver,rol:w.rol,p:V(...punt(w,w.tl)),na,voor:w.k==='door'?V():voor,yaw:w.yaw,bal:bi,wie:w.wie,zelf:!w.inn});});
  uit.push({X,Y,Z,zie,vast,ev:E});}
 return uit;}
