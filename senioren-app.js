// Jeugd & Senioren: trainingsgenerator voor 90 minuten op 1 veld (6 tegen 6).
// Gebruikt $, esc, toast en LS uit index.html. Oefeningen staan in senioren.js (window.SEN).
(function(){
// thema's en cooling-down (senioren-themas.js); sinds 1.56 laadt senioren.js pas na dat bestand (VVW.laad('sen'))
if(window.senThVul)window.senThVul();
const SEN=window.SEN||[];
const THEMA={warming:'Warming-up',inspelen:'Inspelen',sideout:'5-1 side-out',service:'Service en pass',aanval:'Aanval',blok:'Blok en blokverdediging',verdediging:'Veldverdediging',transitie:'Transitie'};
const BLOK=['wu','insp','tech','spel','zes','eind'];
const BNAAM=['Warming-up','Inspelen','Techniek','Spelsituatie','6 tegen 6 op het thema','Eindspel'];
const BLEN=[10,10,20,20,20,10];
const ROL={sv:'Spelverdeler',dia:'Diagonaal',pl:'Buitenspeler (passer-loper)',mid:'Midden',lib:'Libero'};
const AFK={sv:'SV',dia:'DIA',pl:'PL',mid:'MID',lib:'LIB'};
const ROLV=Object.keys(ROL),ROLMAX={sv:3,dia:3,pl:6,mid:4,lib:2};
// Training = vrije lijst oefeningen (1 t/m bijv. 7). Elke regel heeft een thema (senioren-themas.js), een oefening en minuten.
const TN=window.SENTHN||{},TK=window.SENTHK||Object.keys(TN),TOT=90;
const thOf=d=>d.th&&d.th.length?d.th:(d.th=window.senThVan?window.senThVan(d):[]);
// standaard opbouw: 7 oefeningen, samen 90 minuten
const OPB=[['wu',10],['insp',10],['tech',20],['sideout',15],['rally',15],['wed',15],['cool',5]];
const T={items:[],n:12,built:false,pm:false,R:{sv:1,dia:1,pl:2,mid:2,lib:1}};
const NMIN=4,NMAX=12;
const rsum=R=>ROLV.reduce((a,k)=>a+R[k],0);
// standaardgroep bij n spelers: eerst een volledige zeshoek, daarna aanvullen
function defR(n){const R={sv:0,dia:0,pl:0,mid:0,lib:0},o=['sv','pl','mid','lib','dia','pl','mid','pl','dia','mid','pl','pl'];
 for(let i=0;i<n;i++){const k=o[i%o.length];R[k]=Math.min(ROLMAX[k],R[k]+1);}
 let t=rsum(R);for(const k of ['pl','mid','dia']){while(t<n&&R[k]<ROLMAX[k]){R[k]++;t++;}}return R;}
const byId=new Map(SEN.map(d=>[d.id,d]));
// samengevoegde oefeningen (24-12-2026): een oud id in een bewaarde training of gedeelde link opent de oefening die bleef
Object.entries(window.SENWEG||{}).forEach(([weg,blijf])=>{if(!byId.has(weg)&&byId.has(blijf))byId.set(weg,byId.get(blijf));});
const rnd=a=>a[Math.floor(Math.random()*a.length)];

// Wat ontbreekt er in de groep voor deze oefening? sv en mid zijn vast; diagonaal en libero kan een passer-loper overnemen
const RQ=new Map();
function reqOf(d){if(RQ.has(d.id))return RQ.get(d.id);const q=Object.assign({},d.rol||{});
 const extra=d.p.filter(p=>/^SV\d$/.test(p[0])&&!(d.ro&&d.ro[p[0]])).length;if(extra)q.sv=(q.sv||0)+extra;
 const r=Object.keys(q).length?q:null;RQ.set(d.id,r);return r;}
function ontbreekt(d){
 const q=reqOf(d);
 if(!T.pm||!q)return{hard:[],zacht:[]};
 const R=T.R,hard=[],zacht=[];
 if((q.sv||0)>R.sv)hard.push('sv');
 if((q.mid||0)>R.mid)hard.push('mid');
 const md=Math.max(0,(q.dia||0)-R.dia),ml=Math.max(0,(q.lib||0)-R.lib);
 if(md+ml>R.pl){if(md)hard.push('dia');if(ml)hard.push('lib');}
 else{if(md)zacht.push('dia');if(ml)zacht.push('lib');}
 return{hard,zacht};
}
const okR=d=>!ontbreekt(d).hard.length;
// Past de oefening bij het aantal spelers? Niet te veel spelers in de rij: hooguit een derde van de groep (minimaal 2)
const maxRij=()=>Math.max(2,Math.round(T.n/3));
const okF=d=>{const v=verdeling(d);return !v.kort&&v.rij<=maxRij();};
// Oefeningen voor thema th: eerst passend bij posities en spelersaantal, anders ruimer
function pool(th){
 const all=SEN.filter(d=>!d.eigen&&(th==='all'||thOf(d).includes(th))); // eigen oefeningen (eigen.js) alleen via Kies zelf
 const okN=all.filter(d=>d.need<=T.n),eerst=d=>thOf(d)[0]===th,R=d=>!T.pm||okR(d);
 // van streng naar ruim: posities, hoofdthema en aantal spelers; de eerste stap met oefeningen wint
 const stap=[[R,okF,eerst],[R,okF],[R],[okF],[]];
 for(const fs of stap){const x=okN.filter(d=>fs.every(f=>f(d)));if(x.length>=(fs.includes(eerst)?3:1))return x;}
 return all.length?all:SEN.filter(d=>!d.eigen);
}
const used=()=>new Set(T.items.filter(it=>it.d).map(it=>it.d.id));
function kies(th,u){const p=pool(th).filter(d=>!u.has(d.id));return p.length?rnd(p):null;}
// Vul automatisch: elke regel die niet is vastgezet krijgt een (nieuwe) oefening uit zijn thema
function gen(){const u=new Set(T.items.filter(it=>it.pin&&it.d).map(it=>it.d.id));
 T.items.forEach(it=>{if(it.pin&&it.d)return;const d=kies(it.th,u);it.d=d;if(d)u.add(d.id);});render();}
function opbouw(L){T.items=L.map(([th,min])=>({th,min,d:null,pin:false}));gen();}
// Hoe de spelers verdeeld worden: in de oefening, dubbel (2 groepen) of in de rij
const team=d=>d.blok==='zes'||d.blok==='eind';
function verdeling(d){
 const n=T.n;
 // d.vs: vaste verdeling (bijv. 6 tegen 4); d.allen: iedereen doet mee, verdeeld over twee teams aan weerszijden van het net
 if(d.vs&&n>=d.vs[0]+d.vs[1]){const t=d.vs[0]+d.vs[1];return{team:true,vs:true,a:d.vs[0],b:d.vs[1],rij:n-t,groepen:1,in:t,kort:0};}
 if(d.allen&&n>=d.need)return{allen:true,rij:0,groepen:1,in:n,kort:0};
 if(team(d)){const a=Math.ceil(n/2);return{team:true,a,b:n-a,rij:0,groepen:1,in:n,kort:0};}
 const k=d.need;
 if(n<k)return{in:n,rij:0,groepen:1,kort:k-n};
 const tr=d.p.some(p=>p[1]==='#2dd4bf'),vrij=d.blok==='wu'||d.blok==='insp';
 // warming-up en inspelen: alle groepjes tegelijk; andere blokken: hooguit 2 groepen naast elkaar
 const groepen=vrij?Math.floor(n/k):tr?1:(n>=2*k?2:1),inn=groepen*k;
 return{in:inn,rij:n-inn,groepen,kort:0};
}
// Volgorde van doordraaien: eigen opgave (d.door) of alle eigen spelers in volgorde, daarna de rij
// Materiaal (pion, mat, hoepel, korf, box, ladder, lint, doelzone, ballenkar) staat tussen de spelers in d.p;
// welk naam welk materiaal is, staat in senioren-obj.js (window.senObj). Materiaal wordt nooit als speler getekend.
const objOf=(d,p)=>window.senObj?window.senObj(d,p):null;
const isPion=(d,p)=>objOf(d,p)==='pion';
const actors=d=>d.p.filter(p=>p[1]!=='#2dd4bf'&&p[1]!=='#f87171'&&!objOf(d,p)&&!(p[0]==='P'&&p[1]==='#fb923c')).map(p=>p[0]);
function doorOrder(d){
 if(team(d)||d.allen||d.vast)return []; // geen doordraaien: iedereen komt op zijn eigen plek terug
 if(d.door)return d.door;
 return actors(d);
}
// Welke positie uit jouw groep staat waar? Vaste posities uit de oefening eerst, daarna de rest van de groep
function rolMap(d){
 if(!T.pm)return{};
 const R=Object.assign({},T.R),ro=d.ro||{},lab={},ac=actors(d);
 ac.forEach(nm=>{const r=ro[nm];if(!r)return;if(R[r]>0){lab[nm]=r;R[r]--;}});
 ac.forEach(nm=>{const r=ro[nm];if(!r||lab[nm])return;if((r==='dia'||r==='lib')&&R.pl>0){lab[nm]='pl';R.pl--;}});
 ac.forEach(nm=>{if(lab[nm]||ro[nm])return;const r=['pl','dia','mid','lib','sv'].find(k=>R[k]>0);if(r){lab[nm]=r;R[r]--;}});
 const tot={},seen={};Object.values(lab).forEach(r=>tot[r]=(tot[r]||0)+1);
 const out={};ac.forEach(nm=>{const r=lab[nm];if(!r)return;seen[r]=(seen[r]||0)+1;out[nm]=AFK[r]+(tot[r]>1?seen[r]:'');});
 return out;
}
function posNote(d){const o=ontbreekt(d);let t='';
 if(o.hard.length)t+='<p class="sbadge warn">Vraagt '+o.hard.map(k=>ROL[k].toLowerCase()).join(' en ')+(o.hard.includes('sv')?'; zonder spelverdeler zet de trainer op of een buitenspeler.':'; die heb je niet in je groep.')+'</p>';
 if(o.zacht.length)t+='<p class="sbadge">Zonder '+o.zacht.map(k=>ROL[k].toLowerCase()).join(' en ')+': een buitenspeler (passer-loper) neemt die rol over.</p>';
 return t;}
function badge(d){if(d.geenTek)return '';const v=verdeling(d);return posNote(d)+'<p class="sbadge'+(v.kort?' warn':'')+'">'+(v.vs?v.in+' spelers: '+v.a+' tegen '+v.b+(v.rij?', '+v.rij+' reserve':''):v.allen?T.n+' spelers: twee teams, ieder aan een kant van het net':v.team?T.n+' spelers: '+v.a+' tegen '+v.b:v.kort?'Vraagt '+d.need+' spelers, je hebt er '+T.n:T.n+' spelers: '+v.in+' in de oefening'+(v.groepen>1?' ('+v.groepen+' groepen)':'')+(v.rij?', '+v.rij+' in de rij':''))+'</p>';}
function splitTeams(){
 const A={},B={};let ta=0,tb=0;
 ['sv','mid','dia','lib','pl'].forEach(k=>{for(let i=0;i<T.R[k];i++){const toA=ta<=tb;if(toA){A[k]=(A[k]||0)+1;ta++;}else{B[k]=(B[k]||0)+1;tb++;}}});
 const f=o=>ROLV.filter(k=>o[k]).map(k=>o[k]+' '+AFK[k]).join(', ');
 let t=' Team A: '+f(A)+'. Team B: '+f(B)+'.';
 if(!A.sv||!B.sv)t+=T.R.sv?' Eén team heeft geen spelverdeler: laat een buitenspeler opzetten of de trainer.':' Je hebt geen spelverdeler: de trainer zet op, of een buitenspeler.';
 return t;
}
function plan(d){
 const n=T.n,v=verdeling(d);
 if(v.vs)return v.in+' spelers: '+v.a+' tegen '+v.b+(v.rij?'. De overige '+v.rij+' speler'+(v.rij>1?'s zijn':' is')+' reserve en wisselen in.':'.');
 if(v.allen)return n+' spelers: twee teams, ieder aan een kant van het net. Is het aantal oneven, dan speelt één team met een speler meer.';
 if(v.team&&T.pm)return n+' spelers: '+v.a+' tegen '+v.b+'.'+splitTeams();
 if(v.team)return n+' spelers: '+v.a+' tegen '+v.b+(n<12?'. Speel met minder posities: de spelverdeler blijft, de trainer brengt de bal in bij de kant met minder spelers.':' in de 5-1 opstelling.');
 if(v.kort)return 'Deze oefening vraagt '+d.need+' spelers en je hebt er '+n+'. De trainer neemt '+(v.kort>1?v.kort+' rollen':'een rol')+' over, bijvoorbeeld de aangever of de serveerder.';
 let t=n+' spelers: '+d.need+' tegelijk in de oefening';
 if(v.groepen>2)t+=', '+v.groepen+' groepjes tegelijk verspreid over het veld';else if(v.groepen===2)t+=', twee groepen naast elkaar (links en rechts op het veld, of op elke helft een groep)';
 if(v.rij)t+='. '+v.rij+' speler'+(v.rij>1?'s wachten':' wacht')+' in de rij en '+(v.rij>1?'draaien':'draait')+' na elke bal of ronde door';
 const o=doorOrder(d);if(o.length>1||(o.length&&v.rij))t+='. Doordraaien: '+o.join(' → ')+(v.rij?' → achteraan in de rij → '+o[0]:' → '+o[0]);
 return t+'.';
}
// Zonenummers 1 t/m 6 (eigen veld onder, overkant gespiegeld boven), licht op de achtergrond
const ZONES=[[4,165,412],[3,280,412],[2,395,412],[5,165,560],[6,280,560],[1,395,560],[2,165,290],[3,280,290],[4,395,290],[1,165,140],[6,280,140],[5,395,140]]
 .map(([n,x,y])=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="44" font-weight="800" fill="#fff" fill-opacity=".13">'+n+'</text>').join('');
// Balbaan: pijl per balbeweging met het nummer van de stap erbij
// Balbaan: witte stippellijn met boog en pijlpunt per balbeweging, met het stapnummer erop.
// De baan van de stap die nu speelt is fel, de andere zijn gedimd (zo zie je in één oogopslag waar de bal nu heen gaat).
// Spelers lopen met een doorgetrokken lijn in hun eigen kleur (zie anim), zodat bal en looproute niet door elkaar lopen.
const STW=[0,.15,.3,.45,.6,.82];let TTNU=null; // tijdlijn van de animatie die nu getekend wordt (zie anim)
function hiAnim(n,lo,hi){const W=TTNU?TTNU.stb:STW,a=W[n-1],b=W[n];if(b==null)return '';
 return '<animate attributeName="opacity" calcMode="discrete" values="'+(a?lo+';'+hi+';'+lo:hi+';'+lo)+'" keyTimes="'+(a?'0;'+a+';'+b:'0;'+b)+'" dur="'+(TTNU?TTNU.D:9)+'s" repeatCount="indefinite"/>';}
function balBaan(d,b){
 const segs=b.slice(1).map((v,i)=>[b[i],v,i+1]).filter(([a,c])=>Math.hypot(c[0]-a[0],c[1]-a[1])>8);
 if(!segs.length)return '';
 let o='<defs><marker id="bp'+d.id+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fff"/></marker></defs><g class="bbaan">';
 const nr=[];
 segs.forEach(([a,c,n])=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1]),k=Math.min(16,L/3)/L,ex=c[0]-(c[0]-a[0])*k,ey=c[1]-(c[1]-a[1])*k;
  // boog: controlepunt links van de vliegrichting (korte ballen bijna recht)
  const bend=L<40?0:Math.min(.16,.06+L/3000),cx=(a[0]+ex)/2+(ey-a[1])*bend,cy=(a[1]+ey)/2-(ex-a[0])*bend;
  const mx=.25*a[0]+.5*cx+.25*ex,my=.25*a[1]+.5*cy+.25*ey;nr.push([mx,my,n]);
  o+='<path d="M'+a[0]+' '+a[1]+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+ex.toFixed(1)+' '+ey.toFixed(1)+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" marker-end="url(#bp'+d.id+')" opacity=".4">'+hiAnim(n,.4,1)+'</path>';});
 if(!d.baan)nr.forEach(([x,y,n])=>{
  o+='<g opacity=".55">'+hiAnim(n,.55,1)+'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="11" fill="#1d1d1b" stroke="#fff" stroke-width="2"/><text x="'+x.toFixed(1)+'" y="'+(y+4.5).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">'+(d.dna&&n>d.dna+1?n-1:n)+'</text></g>';});
 return o+'</g>';
}
// Aanraking: een ring die even opflitst op de plek waar de bal aankomt (bij de speler die hem raakt of waar hij landt)
function raakFlits(b){const six=b.length>=6,T=six?(TTNU?TTNU.stb:[0,.15,.3,.45,.6,.82]):[0,.15,.3,.45,.6],DUR=TTNU?TTNU.D:9;let o='';
 for(let i=1;i<b.length&&i<T.length;i++){const a=b[i-1],c=b[i];if(Math.hypot(c[0]-a[0],c[1]-a[1])<=8)continue;const t=T[i],t1=Math.min(.999,t+.07);
  o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="12" fill="none" stroke="#fff" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;0;.95;0;0" keyTimes="0;'+(t-.001).toFixed(3)+';'+t.toFixed(3)+';'+t1.toFixed(3)+';1" dur="'+DUR+'s" repeatCount="indefinite"/><animate attributeName="r" values="12;12;12;30;30" keyTimes="0;'+(t-.001).toFixed(3)+';'+t.toFixed(3)+';'+t1.toFixed(3)+';1" dur="'+DUR+'s" repeatCount="indefinite"/></circle>';}
 return o;}
// tekening per soort materiaal (veld 560x680)
function objSvg(k,x,y){
 const t=(tx,yy)=>'<text x="'+x+'" y="'+(yy==null?y+5:yy)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#1d1d1b">'+tx+'</text>';
 switch(k){
  case 'mat':return '<g><rect x="'+(x-32)+'" y="'+(y-18)+'" width="64" height="36" rx="5" fill="#e2e8f0" fill-opacity=".92" stroke="#1d1d1b" stroke-width="2.5"/>'+t('mat')+'</g>';
  case 'pion':return '<g class="pion"><ellipse cx="'+x+'" cy="'+(y+9)+'" rx="13" ry="5" fill="#000" fill-opacity=".28"/><path d="M'+(x-12)+' '+(y+9)+' L'+x+' '+(y-14)+' L'+(x+12)+' '+(y+9)+' Z" fill="#f97316" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round"/><path d="M'+(x-6.5)+' '+(y-1)+' L'+(x+6.5)+' '+(y-1)+' L'+(x+8)+' '+(y+2.5)+' L'+(x-8)+' '+(y+2.5)+' Z" fill="#fff"/></g>';
  case 'hoepel':return '<g class="hoepel"><circle cx="'+x+'" cy="'+y+'" r="22" fill="none" stroke="#f8fafc" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="22" fill="none" stroke="#e11d48" stroke-width="2" stroke-dasharray="6 6"/></g>';
  case 'korf':return '<g class="korf"><circle cx="'+x+'" cy="'+y+'" r="17" fill="#fb923c" fill-opacity=".25" stroke="#fb923c" stroke-width="4"/><path d="M'+(x-10)+' '+(y-6)+' L'+(x+10)+' '+(y+6)+' M'+(x+10)+' '+(y-6)+' L'+(x-10)+' '+(y+6)+'" stroke="#fb923c" stroke-width="2"/>'+t('korf',y+34).replace('#1d1d1b','#fff')+'</g>';
  case 'box':return '<g class="box"><rect x="'+(x-26)+'" y="'+(y-18)+'" width="52" height="36" rx="3" fill="#92400e" stroke="#fde68a" stroke-width="2.5"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#fde68a">box</text></g>';
  case 'kar':return '<g class="kar"><rect x="'+(x-20)+'" y="'+(y-14)+'" width="40" height="28" rx="4" fill="#64748b" stroke="#fff" stroke-width="2"/><circle cx="'+(x-8)+'" cy="'+(y-3)+'" r="6" fill="#fde047"/><circle cx="'+(x+6)+'" cy="'+(y+4)+'" r="6" fill="#fde047"/><circle cx="'+(x+8)+'" cy="'+(y-6)+'" r="5" fill="#fde047"/></g>';
  case 'ladder':{let r='<g class="ladder"><rect x="'+(x-22)+'" y="'+(y-90)+'" width="44" height="180" fill="none" stroke="#fde047" stroke-width="3"/>';for(let i=1;i<6;i++)r+='<line x1="'+(x-22)+'" y1="'+(y-90+i*30)+'" x2="'+(x+22)+'" y2="'+(y-90+i*30)+'" stroke="#fde047" stroke-width="3"/>';return r+'</g>';}
  case 'lint':return '<g class="lint"><rect x="'+(x-5)+'" y="'+(y-22)+'" width="10" height="44" rx="3" fill="#e11d48" stroke="#fff" stroke-width="1.5"/></g>';
  case 'kaarten':return '<g class="kaarten"><rect x="'+(x-12)+'" y="'+(y-16)+'" width="24" height="32" rx="3" fill="#fff" stroke="#1d1d1b" stroke-width="2" transform="rotate(-8 '+x+' '+y+')"/><rect x="'+(x-12)+'" y="'+(y-16)+'" width="24" height="32" rx="3" fill="#fecaca" stroke="#1d1d1b" stroke-width="2" transform="rotate(8 '+x+' '+y+')"/></g>';
  case 'muur':return '<g class="muur"><rect x="'+(x-170)+'" y="'+(y-8)+'" width="340" height="16" rx="2" fill="#94a3b8" stroke="#fff" stroke-width="2"/><text x="'+x+'" y="'+(y+4.5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#0b1220">muur</text></g>';
  case 'zone':return '<g class="zone"><rect x="'+(x-40)+'" y="'+(y-30)+'" width="80" height="60" rx="6" fill="#fde047" fill-opacity=".22" stroke="#fde047" stroke-width="3" stroke-dasharray="8 5"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#fde047">doel</text></g>';
 }
 return '';
}
// Tijdlijn: standaard 9 s met 5 stappen. Een eigen oefening met minder stappen (d.ns = laatste tijdslot waarin iets gebeurt)
// krijgt een kortere tijdlijn, zodat je niet hoeft te wachten op lege stappen.
// Een eigen oefening kan ook meer dan 5 stappen hebben (tekenbord, tot 12): dan heeft elke speler L = stappen + 2 plekken.
const lenP=d=>Math.max(7,...((d&&d.p)||[]).map(p=>Array.isArray(p[2])?p[2].length:0));
function tijden(d){const K=[0,.15,.3,.45,.6,.82,.96,1],L=lenP(d),NF=L-2,N=d&&d.ns>=1&&d.ns<NF?d.ns:NF;
 if(L===7&&N===5)return {kt:K,kb:[0,.15,.3,.45,.6,.7,.96,1],D:9,stb:[0,.15,.3,.45,.6,.82],L};
 // elke stap 1,35 s, daarna 1,4 s stil en in 0,36 s terug naar het begin
 const u=1.35,H=1.4,R=.36,D=N*u+H+R,r=x=>Math.round(x*1e4)/1e4,kt=[];
 for(let i=0;i<=L;i++)kt.push(r(i<=N?i*u/D:i<L?(N*u+H*(i-N)/(L-1-N))/D:1));
 return {kt,kb:kt,D:r(D),stb:kt.slice(0,L-1),L};}
window.senTijd=tijden;
// Bewegende animatie op een groot veld (viewBox 560x680, net op y=340)
function anim(d){
 const TT=tijden(d),D=TT.D,kt=TT.kt.join(';'),kb=TT.kb.join(';'),LP=TT.L,IX=[...Array(LP+1).keys()];TTNU=TT;
 let o='<svg viewBox="0 0 560 680" role="img" aria-label="Animatie: '+esc(d.t)+'" class="senv"'+(TT.D!==9?' data-tm=\''+JSON.stringify({b:TT.stb,d:TT.D})+'\'':'')+'>'
  +S2D.court560({zones:ZONES})+'<text x="122" y="62" fill="#fff" fill-opacity=".7" font-size="14" font-weight="700">overkant</text><text x="122" y="628" fill="#fff" fill-opacity=".7" font-size="14" font-weight="700">eigen veld</text>';
 const v=verdeling(d),ord=doorOrder(d),start=nm=>{const p=d.p.find(x=>x[0]===nm);return p?p[2][0]:null;};
 // rij: links naast het veld. Staat de eerste doordraaier zelf buiten het veld (een wissel die de trainer heeft neergezet)? Dan sluit de rij achter hem aan.
 const s0=ord.length?start(ord[0]):null,buiten=!!(s0&&(s0[0]<104||s0[0]>456||((d.eigen||d.club)&&(s0[1]<34||s0[1]>646)))); // een serveerder achter de achterlijn: rij gewoon naast het veld, niet dwars door het veld
 let gap=Math.min(34,240/Math.max(1,v.rij-1)),ry=i=>420+i*gap,RX=55;
 if(buiten&&v.rij){const neer=665-s0[1],op=s0[1]-15,dir=neer>=op?1:-1;gap=Math.min(34,(dir>0?neer:op)/v.rij);RX=Math.max(18,Math.min(542,s0[0]));ry=i=>s0[1]+dir*(i+1)*gap;}
 // waar gaat elke speler heen bij het doordraaien?
 const dest={};ord.forEach((nm,i)=>{if(i<ord.length-1)dest[nm]=start(ord[i+1]);else dest[nm]=v.rij?[RX,ry(v.rij-1)]:start(ord[0]);});
 // doordraaien: standaard na stap 5 (tijdslot 6); bij een eigen oefening uit het tekenbord kan de trainer kiezen na welke stap (d.dna)
 const ds=d.dna>=1&&d.dna<=LP-2?d.dna+1:LP-1,op=IX.map(i=>i===ds-1||i===ds?1:0).join(';');
 // pijlen en tekst tijdens het doordraaien
 if(ord.length>1||(ord.length&&v.rij)){
  o+='<defs><marker id="ah'+d.id+'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fff"/></marker></defs><g opacity="0"><animate attributeName="opacity" values="'+op+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>';
  ord.forEach(nm=>{const p=d.p.find(x=>x[0]===nm);if(!p||!dest[nm])return;const a=p[2].length>=7?p[2][ds-1]:p[2][3],b=dest[nm];if(Math.hypot(b[0]-a[0],b[1]-a[1])<8)return;
   const mx=(a[0]+b[0])/2+(b[1]-a[1])*.18,my=(a[1]+b[1])/2-(b[0]-a[0])*.18;
   o+='<path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1]+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#ah'+d.id+')"/>';});
  if(v.rij&&start(ord[0])){const b=start(ord[0]);o+='<path d="M'+RX+' '+ry(0)+' Q'+((RX+b[0])/2)+' '+(Math.min(ry(0),b[1])-40)+' '+b[0]+' '+b[1]+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#ah'+d.id+')"/>';}
  o+='<rect x="215" y="652" width="130" height="24" rx="12" fill="#1d1d1b"/><text x="280" y="669" text-anchor="middle" font-size="14" font-weight="800" fill="#ffd100">doordraaien</text></g>';
 }
 // spelers in de rij: links naast het veld; bij doordraaien schuift de voorste het veld in en de rest op
 for(let i=0;i<v.rij;i++){const y=ry(i),to=i===0&&ord.length&&start(ord[0])?start(ord[0]):[RX,ry(i-1)];
  const dr=i=>i>=ds-1&&i<=LP-1,xs=IX.map(i=>dr(i)?to[0]:RX).join(';'),ys=IX.map(i=>dr(i)?to[1]:y).join(';');
  o+='<circle cx="'+RX+'" cy="'+y+'" r="13" fill="#14171f" stroke="#ffd100" stroke-opacity=".7" stroke-width="2.5">'+(ord.length?'<animate attributeName="cx" values="'+xs+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="cy" values="'+ys+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>':'')+'</circle>';}
 if(v.rij&&!buiten)o+='<text x="55" y="404" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" fill-opacity=".85">rij</text>';
 // label 'N× groep' alleen als de tekening minder spelers toont dan er meedoen
 const getekend=d.p.filter(p=>p[1]!=='#2dd4bf'&&!objOf(d,p)).length;
 if(!d.geenTek&&v.groepen>(d.baan?4:1)&&getekend<v.in)o+='<text x="505" y="404" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">'+v.groepen+'×</text><text x="505" y="422" text-anchor="middle" font-size="11" fill="#fff" fill-opacity=".85">groep</text>';
 // materiaal onder de spelers tekenen (mat, pion, hoepel, korf, box, ladder, lint, doelzone, ballenkar)
 const isObj=p=>!!objOf(d,p);
 d.p.filter(isObj).forEach(p=>{o+=objSvg(objOf(d,p),p[2][0][0],p[2][0][1]);});
 const i0=o.length;
 const lk={};d.p.forEach(p=>{const q=p[2];if(isObj(p)||!q.some((v,i)=>i&&Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1])>4))return;
  const c=S2D.bright(p[1]),id='lm'+d.id+String(c).replace('#','');
  if(!lk[id]){lk[id]=1;o+='<defs><marker id="'+id+'" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0L10,5L0,10z" fill="'+c+'"/></marker></defs>';}
  // laatste punt iets inkorten zodat de pijlpunt naast de speler valt en niet eronder
  const lr=d.lr&&d.lr[p[0]],qq=lr&&q.length>=7?q.reduce((A,v,i)=>A.concat(i&&Array.isArray(lr[i])&&window.vvwTeken?window.vvwTeken.gladVia(q[i-1],lr[i],v):[],[v]),[]):q;
  const pts=qq.filter((v,i)=>!i||Math.hypot(v[0]-qq[i-1][0],v[1]-qq[i-1][1])>2),z=pts[pts.length-1],y=pts[pts.length-2],L=Math.hypot(z[0]-y[0],z[1]-y[1])||1,k=Math.min(L*.5,15)/L;
  const end=[z[0]-(z[0]-y[0])*k,z[1]-(z[1]-y[1])*k];
  o+='<polyline points="'+pts.slice(0,-1).concat([end]).map(v=>v.map(n=>+(+n).toFixed(1)).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" opacity=".75" marker-end="url(#'+id+')"/>';});
 if(d.tx&&window.vvwTeken)o+=window.vvwTeken.txSvg(d.tx); // tekst op het veld (tekenbord, teken.js)
 const b=d.bal;o+=balBaan(d,b);
 const rm=rolMap(d);
 d.p.filter(p=>!isObj(p)).forEach(p=>{const q=p[2],to=dest[p[0]]||q[0],mee=q.length===7&&!d.eigen&&!d.club&&dest[p[0]]&&Math.hypot(q[6][0]-q[0][0],q[6][1]-q[0][1])<8, // 7 plekken en geen eigen eindplek: loopt bij het doordraaien mee met de pijl
   vs0=mee?[...q.slice(0,6),to,to]:q.length>=7?[...q,q[q.length-1]]:[...q,q[3],to,to,q[0]];
  // zelf getrokken route (tekenbord, d.lr): extra tussenpunten met eigen tijden
  const R=d.lr&&d.lr[p[0]]&&q.length>=7&&window.vvwTeken?window.vvwTeken.route(vs0,kt.split(';').map(Number),d.lr[p[0]]):null,vs=R?R.v:vs0,ktp=R?R.t.map(x=>+x.toFixed(4)).join(';'):kt,vx=vs.map(v=>v[0]).join(';'),vy=vs.map(v=>v[1]).join(';');
  const ty=S2D.tdy(p[0],17,11),an=(n,v)=>'<animate attributeName="'+n+'" values="'+v+'" keyTimes="'+ktp+'" dur="'+D+'s" repeatCount="indefinite"/>';
  o+='<g>'+S2D.tok(q[0][0],q[0][1],p[0],p[1],17,{fs:11,a:an('cx',vx)+an('cy',vy),ta:an('x',vx)+an('y',vs.map(v=>v[1]+ty).join(';'))})
   +(rm[p[0]]?'<text font-size="18" font-weight="900" text-anchor="middle" fill="#fff" stroke="#1d1d1b" stroke-width="6" stroke-linejoin="round" paint-order="stroke" x="'+q[0][0]+'" y="'+(q[0][1]+40)+'"><animate attributeName="x" values="'+vx+'" keyTimes="'+ktp+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="y" values="'+vs.map(v=>v[1]+40).join(';')+'" keyTimes="'+ktp+'" dur="'+D+'s" repeatCount="indefinite"/>'+rm[p[0]]+'</text>':'')+'</g>';});
 // extra ballen (d.eb): ballen die spelers in de hand houden of naar elkaar gooien; 7 plekken, zelfde tijden als de spelers
 (d.eb||[]).forEach(t=>{const vs=[...t,t[t.length-1]];o+='<circle r="7" fill="#ffd60a" stroke="#fff" stroke-width="2" class="eb" cx="'+t[0][0]+'" cy="'+t[0][1]+'"><animate attributeName="cx" values="'+vs.map(v=>v[0]).join(';')+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="cy" values="'+vs.map(v=>v[1]).join(';')+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/></circle>';});
 const still=b.every(x=>x[0]===b[0][0]&&x[1]===b[0][1]);
 // bal die niet beweegt (bijv. de trainer houdt hem vast terwijl anderen met extra ballen werken): stil tekenen bij die plek
 if(still){if(b.length&&d.eb&&d.eb.length)o+='<circle r="9" fill="#ffd60a" stroke="#1f5fd1" stroke-width="2.5" transform="translate(11 -11)" cx="'+b[0][0]+'" cy="'+b[0][1]+'"/>';return o+'</svg>';}
 const bs=b.length>=6?[...b,b[b.length-1],b[b.length-1]]:[...b,b[4],b[4],b[0]];
 o+=raakFlits(b)+'<circle r="9" fill="#ffd60a" stroke="#1f5fd1" stroke-width="2.5" transform="translate(11 -11)" cx="'+b[0][0]+'" cy="'+b[0][1]+'"><animate attributeName="cx" values="'+bs.map(v=>v[0]).join(';')+'" keyTimes="'+(b.length>=6?kt:kb)+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="cy" values="'+bs.map(v=>v[1]).join(';')+'" keyTimes="'+(b.length>=6?kt:kb)+'" dur="'+D+'s" repeatCount="indefinite"/></circle>';
 if(d.baan){const G=Math.min(4,Math.max(1,v.groepen)),grp=o.slice(i0);o=o.slice(0,i0);
  for(let g=0;g<G;g++){o+='<g transform="translate('+((g-(G-1)/2)*85)+',0)">'+grp+'</g>';if(g<G-1)o+='<line x1="'+(280+(g-(G-1)/2)*85+42.5)+'" y1="40" x2="'+(280+(g-(G-1)/2)*85+42.5)+'" y2="640" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 7"/>';}}
 return o+'</svg>';
}
const LEGS='<p class="leg"><span><i style="background:#ffd60a;box-shadow:inset 0 0 0 2px #1f5fd1"></i>bal</span><span><i style="background:#ffcc00"></i>eigen team</span><span><i style="background:#c084fc"></i>spelverdeler</span><span><i style="background:#34d399"></i>libero of verdediger</span><span><i style="background:#fb923c"></i>blok</span><span><i style="background:#f87171"></i>overkant</span><span><i style="background:#2dd4bf"></i>trainer</span><span><i class="lr"></i>looproute speler</span><span><i class="bl"></i>baan van de bal (fel = deze stap)</span></p>';
const LEGP='<p class="leg"><span>Onder elke speler staat zijn positie uit jouw groep (SV, DIA, PL, MID, LIB).</span></p>';
const ROLT={
 warming:{sv:'Warm je handen en vingers op en let tijdens het lopen al op de plek van je teamgenoten.',dia:'Warm je schouder en sprongen op en maak lange loopbewegingen vanaf de buitenkant.',pl:'Beweeg veel: versnel en rem af, praat en neem de bal aan met stabiele armen.',mid:'Werk aan snelle voeten langs het net: sluit aan, spring en land stevig.',lib:'Blijf laag en beweeglijk en train je eerste aanraking.'},
 inspelen:{sv:'Speel steeds hoog en voor; kijk eerst naar de pass en dan naar het net.',dia:'Bouw je loop en slag rustig op; richt op controle voor kracht.',pl:'Pass hoog en breed naar de spelverdeler en loop daarna direct aan.',mid:'Wees aanspeelbaar met een korte aanloop en een vlakke, snelle slag.',lib:'Neem de eerste bal, controleer en pass hoog naar de spelverdeler.'},
 sideout:{sv:'Loop direct naar het net, kijk naar de pass en kies de aanvaller met de beste kans; zet vlak langs het net op.',dia:'Wees klaar voor een hoge bal aan de rand, kies de richting en spring volledig.',pl:'Neem de service aan, pass naar het doel en ga direct aanvallen.',mid:'Bied je aan voor de snelle bal en maak bij een slechte pass ruimte voor de buitenspeler.',lib:'Neem de moeilijke servicezones, pass hoog naar het net en help bij onzekere ballen.'},
 service:{sv:'Loop na de pass direct naar het net en kies de aanvaller met de beste kans.',dia:'Serveer gericht op een zone of op een speler en ga meteen naar je veldpositie.',pl:'Pass zodat de bal na één stap bij de spelverdeler komt en roep wie de bal neemt.',mid:'Blijf bij het net en wees de snelle optie na een goede pass.',lib:'Je bent het anker in de pass: roep, neem de ruimte tussen de buitenspelers en pass hoog.'},
 aanval:{sv:'Wissel bewust van aanvaller en zet op de juiste hoogte en plek in het net.',dia:'Sla vanuit positie 2 en vanuit achter de driemeterlijn; varieer scherp, diagonaal en lijn.',pl:'Neem een goede aanloop na de pass en sla op het tempo van de spelverdeler.',mid:'Loop een snelle of kruisaanval; timing met de spelverdeler en een korte, scherpe slag.',lib:'Je slaat niet aan; pass, dek de aanval en let op de afgeslagen bal.'},
 blok:{sv:'Blokkeer als tweede bal of zet na de verdediging direct op; kijk naar de bal.',dia:'Blokkeer op de buitenaanvaller, lees de handen en beweeg je schouders voorbij het net.',pl:'Zet je blok hoog en dicht bij het net en sluit aan bij het midden.',mid:'Jouw blok is de basis: lees de spelverdeler, schuif zijwaarts en sluit het blok met de buitenspeler.',lib:'Dek achter het blok en neem de bal die langs of over het blok komt.'},
 verdediging:{sv:'Verdedig op je positie tot de bal gespeeld is, zet daarna direct op en loop naar het net.',dia:'Neem je deel van de verdediging en speel de bal hoog terug.',pl:'Blijf laag, lees de slag en speel de bal speelbaar naar het midden van het net.',mid:'Dek na je blok de bal vlak achter het blok en kom daarna meteen terug voor de aanval.',lib:'Leid de verdediging: roep je teamgenoten, lees de schouder van de slagman en neem de moeilijke ballen.'},
 transitie:{sv:'Schakel direct van verdedigen naar opzetten en bied je teamgenoten een goede bal.',dia:'Schakel snel om van blok naar aanval en maak je klaar voor een hoge bal.',pl:'Loop na de verdediging snel aan, pass op de spelverdeler en ga aanvallen.',mid:'Kom na het blok snel naar de aanval en wees aanspeelbaar voor de snelle bal.',lib:'Je stuurt de omschakeling: pass de verdedigde bal hoog naar het net en loop door.'}
};
function rolTaken(d){
 if(d.eigen||d.club)return ''; // eigen oefening: alleen wat de trainer zelf invult
 const th=d.thema.find(t=>t!=='warming'&&t!=='inspelen')||d.thema[0],rs=T.pm?ROLV.filter(k=>T.R[k]>0):Object.keys(reqOf(d)||{});
 if(!rs.length||!ROLT[th])return '';
 return '<h4>Opdracht per positie</h4><ul>'+ROLV.filter(k=>rs.includes(k)).map(k=>'<li><b>'+ROL[k]+':</b> '+esc(ROLT[th][k])+'</li>').join('')+'</ul>';
}
const ul=a=>'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
// Spelecht (FIVB/USA Volleyball): met tegenstander, de bal gaat over het net, of een spelvorm (spelsituatie, 6 tegen 6, eindspel)
function spelecht(d){if(['spel','zes','eind'].includes(d.blok))return true;if(d.zb)return false;
 const opp=d.p.some(q=>q[1]==='#f87171'),y=d.bal.map(b=>b[1]);return opp&&y.some(v=>v<330)&&y.some(v=>v>350&&v<650);}
function detail(d,open){
 return '<div class="dt"><p>'+esc(d.opzet)+'</p>'
  +(d.doel?'<h4>Doel</h4><p>'+esc(d.doel)+'</p>':'')
  +'<h4>Verloop</h4><ol class="stpol">'+d.stappen.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'
  +(d.aandacht.length?'<h4>Aandachtspunten</h4>'+ul(d.aandacht):'')+rolTaken(d)
  +(d.variatie?'<details'+(open?' open':'')+'><summary>Variatie</summary><p>'+esc(d.variatie)+'</p></details>':'')+'</div>';
}
function chips(d){const v=verdeling(d);return (d.eigen?'<span class="chip eig">eigen oefening</span>':d.club?'<span class="chip clb" title="Gedeeld door '+esc(d.door_naam||'een trainer')+', goedgekeurd door de beheerder">cluboefening'+(d.door_naam?' van '+esc(d.door_naam):'')+'</span>':'')+'<span class="chip">± '+d.min+' min</span>'+(d.geenTek?'':'<span class="chip'+(v.kort?' warn':'')+'">'+(team(d)?'vanaf 4 spelers':d.allen?'vanaf '+d.need+' spelers':d.need+' spelers per groep')+'</span>')+(d.zb?'<span class="chip">zonder bal</span>':'');} // rustige kaart (december 2026): alleen minuten en spelers; thema staat al boven het deel
const THOPT=v=>TK.map(k=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+esc(TN[k])+'</option>').join('');
const totaal=()=>T.items.reduce((a,it)=>a+it.min,0);
function teller(){const t=totaal(),r=TOT-t;
 return '<div class="stot noprint'+(r<0?' over':'')+'" role="status"><b>'+t+' van '+TOT+' minuten</b><span>'+(r>0?'nog '+r+' min over':r<0?(-r)+' min te veel':'precies goed')+'</span><i style="width:'+Math.min(100,t/TOT*100).toFixed(1)+'%"></i></div>';}
function kaart(it,i){const d=it.d;
 if(!d)return '<button class="noprint add" onclick="senPick('+i+')">Kies een oefening voor '+esc((TN[it.th]||'').toLowerCase())+'</button>';
 return '<div class="dr'+(it.pin?' pin':'')+'" data-oid="'+esc(d.id)+'"><div class="dh"><h3>'+esc(d.t)+'</h3><div class="tools noprint">'
  +'<button class="'+(it.pin?'on':'')+'" aria-pressed="'+it.pin+'" onclick="senPin('+i+')">'+(it.pin?'Vastgezet':'Vastzetten')+'</button>'
  +'<button onclick="senSwap('+i+')">Wissel</button><button onclick="senPick('+i+')">Kies zelf</button>'
  +(d.eigen?'<button onclick="eigen.open({soort:\'sen\',id:\''+d.id+'\'})">Bewerk</button>':'<button title="Maak een eigen oefening op basis van deze" onclick="eigen.open({soort:\'sen\',th:\''+it.th+'\',b:'+bOf(it.th)+',i:'+i+',van:\''+d.id+'\'})">Eigen versie</button>')
  +(i>0?'<button onclick="senMv('+i+',-1)">Eerder</button>':'')+(i<T.items.length-1?'<button onclick="senMv('+i+',1)">Later</button>':'')
  +'<button aria-label="Verwijder '+esc(d.t)+'" onclick="senDel('+i+')">Verwijder</button></div></div>'
  +'<div class="meta">'+chips(d)+'</div><div class="body"><div>'+badge(d)+(d.p.length?stpWrap(d,anim(d)):'<p class="note">Geen tekening nodig: zie de uitleg.</p>')+(d.geenTek?'':(d.eb?LEGS.replace('</span><span><i style="background:#ffcc00">','</span><span><i style="background:#ffd60a;box-shadow:inset 0 0 0 2px #fff;transform:scale(.8)"></i>extra bal</span><span><i style="background:#ffcc00">'):LEGS)+(T.pm?LEGP:''))+'</div><div>'+(d.geenTek?'':'<p class="plan">'+esc(plan(d))+'</p>')+detail(d,false)+'</div></div></div>';}
function render(){
 let t0=0;
 $('s_out').innerHTML=teller()+T.items.map((it,i)=>{const start=t0;t0+=it.min;
  return '<section class="blk" data-i="'+i+'" data-len="'+it.min+'"><div class="tm" title="Start na '+start+' minuten"><div>'+start+'<small>min</small></div></div><div class="bc"><div class="bh"><i class="sgrip noprint" title="Sleep om te verplaatsen" aria-hidden="true">⠿</i><h2>'+(i+1)+'. '+esc(TN[it.th]||'')+'</h2><span>'+start+'–'+(start+it.min)+' min</span></div>'
  +'<div class="row noprint bth"><label for="th'+i+'">Thema</label><select id="th'+i+'" onchange="senTh('+i+',this.value)">'+THOPT(it.th)+'</select>'
  +'<span class="smin"><button aria-label="5 minuten korter" onclick="senMin('+i+',-5)"'+(it.min<=5?' disabled':'')+'>−</button><b>'+it.min+' min</b><button aria-label="5 minuten langer" onclick="senMin('+i+',5)"'+(it.min>=60?' disabled':'')+'>+</button></span></div>'
  +(it.th==='wu'||it.th==='blessure'?'<p class="note noprint vveilig">Blessures voorkomen: kies regelmatig het thema Blessurepreventie (enkel, knie, schouder, romp), of gebruik het gratis seizoensprogramma van <a href="https://www.volleyveilig.nl/" target="_blank" rel="noopener">VolleyVeilig</a> (Nevobo en VeiligheidNL, ook als app).</p>':'')
  +kaart(it,i)+'</div></section>';}).join('')
  +'<button class="noprint add sadd" onclick="senAdd()">+ Oefening toevoegen</button>';
 $('s_info').textContent=T.n+' spelers • '+T.items.length+' oefeningen • '+totaal()+' van '+TOT+' minuten op 1 veld.';
 $('s_lib').innerHTML=TK.map(k=>{const L=SEN.filter(d=>thOf(d).includes(k));return L.length?'<h4>'+esc(TN[k])+' ('+L.length+')</h4><ul>'+L.map(d=>'<li>'+esc(d.t)+'</li>').join('')+'</ul>':'';}).join('');
}
// van welk oud blok is een nieuw thema het meest? (voor eigen oefeningen: wie draait er tegelijk, enz.)
const bOf=th=>({wu:0,blessure:0,cool:0,insp:1,inspspel:1,wed:4}[th]!=null?{wu:0,blessure:0,cool:0,insp:1,inspspel:1,wed:4}[th]:2);
// eigen oefeningen (eigen.js): registreren, in de training zetten, bijwerken en weghalen
window.senReg=d=>{thOf(d);byId.set(d.id,d);};
window.senEigen={
 plaats(b,i,d){if(!T.built)return;thOf(d);if(i==null||i<0||!T.items[i])T.items.push({th:thOf(d)[0]||'tech',min:rond(d.min),d,pin:false});else{T.items[i].d=d;T.items[i].pin=false;}render();},
 ververs(){if(!T.built)return;T.items.forEach(it=>{if(it.d)it.d=byId.get(it.d.id)||it.d;});render();},
 weg(id){byId.delete(id);if(!T.built)return;T.items.forEach(it=>{if(it.d&&it.d.id===id){it.d=null;it.pin=false;}});render();}
};
const rond=m=>Math.max(5,Math.min(60,Math.round((m||10)/5)*5));
window.senPin=i=>{const it=T.items[i];if(it){it.pin=!it.pin;render();}};
window.senDel=i=>{T.items.splice(i,1);render();toast('Oefening verwijderd');};
window.senMv=(i,dl)=>{const j=i+dl;if(j<0||j>=T.items.length)return;const [x]=T.items.splice(i,1);T.items.splice(j,0,x);render();};
window.senMin=(i,dl)=>{const it=T.items[i];if(!it)return;it.min=Math.max(5,Math.min(60,it.min+dl));render();};
window.senSwap=i=>{const it=T.items[i],u=used(),d=kies(it.th,u);
 if(!d){toast('Geen andere oefening in dit thema');return;}it.d=d;it.pin=false;render();};
// thema van één regel wijzigen: die regel krijgt een oefening uit het nieuwe thema (tenzij de huidige er ook in valt)
window.senTh=(i,v)=>{const it=T.items[i];it.th=v;if(!it.d||!thOf(it.d).includes(v)){const u=used();if(it.d)u.delete(it.d.id);it.d=kies(v,u);it.pin=false;}render();};
window.senAdd=()=>{const th='tech',vrij=TOT-totaal();
 const d=kies(th,used());T.items.push({th,min:vrij>=5?Math.min(rond(d?d.min:10),rond(vrij)):rond(d?d.min:10),d,pin:false});
 // voor een cooling-down als laatste: de nieuwe oefening ervoor zetten
 const n=T.items.length;if(n>1&&T.items[n-2].th==='cool'){const x=T.items.pop();T.items.splice(n-2,0,x);}
 render();toast('Oefening toegevoegd: kies hierboven het thema');};
// ---------- kiezen uit de lijst: zoeken, thema's (meer tegelijk) en passend bij de groep ----------
let PK=null;const PKTH=new Set();
// senPick(i): oefening i kiezen; senPick(i,-1) of senPick(x,-1): nieuwe oefening toevoegen (zoals de suggestie-preview doet)
window.senPick=(a,b)=>{const i=b===-1?-1:a;PK={i};PKTH.clear();const it=T.items[i];if(it)PKTH.add(it.th);
 $('s_pq').value='';$('s_pg').checked=false;pkChips();senPickList();$('s_pick').showModal();};
function pkChips(){$('s_pt').innerHTML='<button type="button" class="'+(PKTH.size?'':'on')+'" onclick="senPkTh(\'\')">Alle thema\'s</button>'+TK.filter(k=>PKTH.has(k)).concat(TK.filter(k=>!PKTH.has(k))).map(k=>'<button type="button" class="'+(PKTH.has(k)?'on':'')+'" aria-pressed="'+PKTH.has(k)+'" onclick="senPkTh(\''+k+'\')">'+esc(TN[k])+'</button>').join('');}
window.senPkTh=k=>{if(!k)PKTH.clear();else PKTH.has(k)?PKTH.delete(k):PKTH.add(k);pkChips();senPickList();};
// zoekvelden van een oefening (titel weegt het zwaarst)
const senVelden=d=>{const l=a=>Array.isArray(a)?a.join(' '):(a||'');return [[5,d.t],[3,thOf(d).map(t=>TN[t]||t).join(' ')+' '+(d.thema||[]).map(t=>THEMA[t]||t).join(' ')],[1.5,l(d.doel)],[1.5,l(d.opzet)],[1,l(d.stappen)],[1,l(d.aandacht)],[.8,l(d.variatie)]];};
window.senPickList=()=>{const q=$('s_pq').value.trim(),groep=$('s_pg').checked,inT=used(),it=T.items[PK.i];
 const basis=SEN.filter(d=>(!PKTH.size||thOf(d).some(t=>PKTH.has(t)))&&(!groep||(d.need<=T.n&&okR(d)&&okF(d))))
  .sort((x,y)=>(y.eigen?2:y.club?1:0)-(x.eigen?2:x.club?1:0)||(PKTH.has(thOf(y)[0])?1:0)-(PKTH.has(thOf(x)[0])?1:0));
 const res=window.Zoek?Zoek.run(q,basis,senVelden):null;
 const L=res?res.map(r=>r.d):q?basis.filter(d=>d.t.toLowerCase().includes(q.toLowerCase())):basis,HT=new Map((res||[]).map(r=>[r.d,r]));
 const thNu=it?it.th:[...PKTH][0]||'tech';
 $('s_plist').innerHTML='<p class="note zkn">'+(L.length?L.length+(L.length===1?' oefening':' oefeningen')+(q?' gevonden, beste treffers bovenaan':''):'')+'</p><button class="pkeig" onclick="$(\'s_pick\').close();eigen.open({soort:\'sen\',th:\''+thNu+'\',b:'+bOf(thNu)+',i:'+PK.i+'})">+ Eigen oefening maken</button>'+(L.length?L.map(d=>{const h=HT.get(d);return '<button '+(inT.has(d.id)?'disabled ':'')+'onclick="senTake(\''+d.id+'\')"><b>'+(h?h.titel:esc(d.t))+'</b>'+(h&&h.stukje?'<i class="zk">'+h.stukje+'</i>':'')+'<span>'+(d.eigen?'Mijn oefening, ':d.club?'Club'+(d.door_naam?' ('+esc(d.door_naam)+')':'')+', ':'')+(d.zb?'zonder bal, ':'')+esc(thOf(d).map(t=>TN[t]).join(', '))+(d.geenTek?'':', '+(team(d)?'vanaf 4':d.need)+' spelers')+', ± '+d.min+' min'+(reqOf(d)?', met '+Object.keys(reqOf(d)).map(k=>ROL[k].toLowerCase()).join(', '):'')+(ontbreekt(d).hard.length?', jouw groep mist een positie':'')+(inT.has(d.id)?', staat al in de training':'')+'</span></button>';}).join(''):'<p class="note">Geen oefening gevonden'+(q?' met alle woorden “'+esc(q)+'”':'')+'. Probeer minder of andere woorden'+(PKTH.size?', of kies Alle thema\'s':'')+(groep?', of zet "past bij mijn groep" uit':'')+'.</p>');};
window.senTake=id=>{const d=byId.get(id);if(!d||!PK)return;const it=T.items[PK.i];
 if(!it){const th=[...PKTH].find(k=>thOf(d).includes(k))||thOf(d)[0]||'tech';T.items.push({th,min:rond(d.min),d,pin:false});const n=T.items.length;if(n>1&&T.items[n-2].th==='cool'){const x=T.items.pop();T.items.splice(n-2,0,x);}}
 else{it.d=d;it.pin=false;if(!thOf(d).includes(it.th))it.th=[...PKTH].find(k=>thOf(d).includes(k))||thOf(d)[0]||it.th;}
 $('s_pick').close();render();};
function asText(){let t='Training jeugd/senioren ('+totaal()+' min, '+T.n+' spelers'+(T.pm?': '+ROLV.filter(k=>T.R[k]).map(k=>T.R[k]+' '+ROL[k].toLowerCase()).join(', '):'')+')\n',t0=0;
 T.items.forEach((it,i)=>{t+='\n'+t0+' min – '+(i+1)+'. '+TN[it.th]+' ('+it.min+' min)\n'+(it.d?'• '+it.d.t+'\n':'');t0+=it.min;});
 return t+'\nVolleybalvereniging Woudenberg trainingsapp';}
window.senShare=()=>{const t=asText();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Training gekopieerd als tekst'),()=>{const e=$('s_box');e.style.display='';e.value=t;e.select();toast('Selecteer en kopieer de tekst');});};
// ---------- bewaren en laden ----------
// Nieuw formaat: items [{th,id,min}]. Voor oudere versies van de app (nog in de cache) schrijven we ook slots (6 blokken) mee.
const KEY='vvw.senioren.bewaard',OBLOK=['wu','insp','tech','spel','zes','eind'];
function savedUI(){const L=LS.get(KEY,[]);$('s_saved').innerHTML=L.map((s,i)=>'<div class="row sv-rij"><button class="sv-naam" onclick="senLoad('+i+')">'+esc(s.name)+'</button><button aria-label="Verwijder '+esc(s.name)+'" onclick="senForget('+i+')">×</button></div>').join('');bronUI();if(window.vvwAcc)vvwAcc.ui();}
window.senSavedUI=()=>{if($('s_saved'))savedUI();};
// geopende bewaarde training (BRON): bij Bewaar kiezen tussen overschrijven en opslaan als nieuwe
let BRON=null;
const bronIdx=L=>BRON?L.findIndex(x=>x&&(BRON.t?x.t===BRON.t:x.name===BRON.name)):-1;
function bronUI(){const inp=$('s_name');if(!inp)return;const row=inp.parentElement,bt=row.querySelector('button');let el=$('s_bron');
 if(!el){el=document.createElement('div');el.id='s_bron';el.className='sbron noprint';row.after(el);}
 if(BRON){const L0=LS.get(KEY,[]),j0=bronIdx(L0);if(j0<0)BRON=null;else BRON.name=L0[j0].name;}
 if(!BRON){el.innerHTML='';el.style.display='none';bt.style.display='';return;}
 bt.style.display='none';el.style.display='';
 el.innerHTML='<p class="note">Geopend: <b>'+esc(BRON.name)+'</b>. Hoe wil je bewaren?</p><div class="row"><button class="go" onclick="senSave(\'over\')">Wijzigingen opslaan</button><button class="alsnw" onclick="senSave()">Als nieuwe training</button></div><button class="linkb" onclick="senBronWeg()">Niet meer aan deze training werken</button>';}
window.senBronWeg=()=>{BRON=null;const e=$('s_name');if(e)e.value='';bronUI();};
// knop = eigen knop van een ander scherm (stappen.js) die de stand ook laat zien
window.senSave=(mode,knop)=>{const plek=knop||'#s_bron '+(BRON&&mode!=='over'?'.alsnw':'.go');if(!T.items.some(it=>it.d)){toast('Deze training is nog leeg');return;}const name=$('s_name').value.trim()||(mode==='over'&&BRON?BRON.name:'')||'Training '+new Date().toLocaleDateString('nl-NL');
 const slots=OBLOK.map(k=>T.items.filter(it=>it.d&&it.d.blok===k).map(it=>it.d.id));
 const L=LS.get(KEY,[]),nw={name,t:Date.now(),v:2,n:T.n,pm:T.pm,R:Object.assign({},T.R),items:T.items.map(it=>({th:it.th,id:it.d?it.d.id:'',min:it.min})),th:OBLOK.map(()=>'all'),slots};let over=false;
 if(mode==='over'){const j=bronIdx(L);if(j>=0){const o=L.splice(j,1)[0];if(o.tid){nw.tid=o.tid;nw.tteam=o.tteam;}over=true;}}
 L.unshift(nw);if(LS.set(KEY,L.slice(0,20))){BRON={t:nw.t,name};$('s_name').value=name;toast((over?'Wijzigingen opgeslagen':'Training bewaard')+(window.vvwAcc&&vvwAcc.aan()?' (ook online)':' op dit apparaat'));try{if(window.vvwTeam)vvwTeam.naBewaren('s');}catch(e){}savedUI();VVW.opslaan(plek,VVW.online);}else{toast('Bewaren lukt niet in deze browser');VVW.knopStand(BRON||knop?plek:'#s_name~button','fout');}};
// oude bewaarde training (6 blokken met thema per blok) omzetten naar de vrije lijst
const OTH={warming:'wu',inspelen:'insp',sideout:'sideout',service:'serve',aanval:'aanval',blok:'blok',verdediging:'vral',transitie:'trans'};
const OBDEF=['wu','insp','tech','tech','wed','wed'];
function vanOud(s){const sl=s.slots.slice(),th=Array.isArray(s.th)?s.th.slice():[];if(sl.length===5){sl.splice(1,0,[]);th.splice(1,0,'all');}
 const out=[];sl.forEach((a,b)=>(a||[]).forEach(id=>{const d=byId.get(id);if(!d)return;const t=thOf(d),pref=[OTH[th[b]],OBDEF[b]].filter(Boolean).find(k=>t.includes(k));
  out.push({th:pref||t[0]||OBDEF[b]||'tech',d,min:rond(d.min),pin:false});}));return out;}
window.senLoad=i=>{const s=LS.get(KEY,[])[i];if(!s)return;
 T.items=Array.isArray(s.items)?s.items.map(x=>({th:TN[x.th]?x.th:'tech',d:byId.get(x.id)||null,min:rond(x.min),pin:false})):vanOud(s);
 T.n=Math.max(NMIN,Math.min(NMAX,s.n||12));T.pm=!!s.pm&&!!s.R;if(T.pm){T.R={};ROLV.forEach(k=>{T.R[k]=Math.max(0,Math.min(ROLMAX[k],(s.R&&+s.R[k])|0));});T.n=Math.max(NMIN,Math.min(NMAX,rsum(T.R)));}
 BRON={t:s.t,name:s.name};$('s_name').value=s.name||'';bronUI();controls();render();toast('Training geopend: '+s.name);};
window.senForget=i=>{const L=LS.get(KEY,[]);L.splice(i,1);LS.set(KEY,L);savedUI();if(window.vvwAcc)vvwAcc.bewaard();};
// ---------- opbouw als sjabloon (alleen thema's en minuten), op dit apparaat en ingelogd ook in het account (account.js) ----------
const SKEY='vvw.senioren.opbouw';
function sjabUI(){if(!$('s_sj'))return;const L=LS.get(SKEY,[]);$('s_sj').innerHTML='<option value="std">Standaard: 7 oefeningen</option>'+L.map((s,i)=>'<option value="'+i+'">'+esc(s.name)+'</option>').join('');
 $('s_sjdel').style.display=L.length?'':'none';}
window.senSjabUI=sjabUI;
const sjabOnline=()=>{try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}};
window.senSjabloon=()=>{const v=$('s_sj').value;if(v==='std')opbouw(OPB);else{const s=LS.get(SKEY,[])[+v];if(s)opbouw(s.items.map(x=>[TN[x.th]?x.th:'tech',rond(x.min)]));}toast('Opbouw toegepast en gevuld met oefeningen');};
window.senSjBewaar=()=>{if(!T.items.length){toast('Er staan nog geen oefeningen in');return;}const name=$('s_sjn').value.trim()||'Mijn opbouw '+(LS.get(SKEY,[]).length+1);
 const L=LS.get(SKEY,[]);L.unshift({name,items:T.items.map(it=>({th:it.th,min:it.min}))});if(LS.set(SKEY,L.slice(0,10))){$('s_sjn').value='';sjabUI();$('s_sj').value='0';toast('Opbouw bewaard als sjabloon');VVW.opslaan('#s_sjn~button',VVW.online);}else VVW.knopStand('#s_sjn~button','fout');};
window.senSjWeg=()=>{const v=$('s_sj').value;if(v==='std'){toast('De standaard opbouw blijft altijd staan');return;}const L=LS.get(SKEY,[]);L.splice(+v,1);LS.set(SKEY,L);sjabUI();sjabOnline();toast('Sjabloon verwijderd');};
function controls(){
 $('s_n').value=T.n;$('s_nv').textContent=T.n;
 $('s_pm').checked=T.pm;$('s_slw').style.display=T.pm?'none':'';$('s_pos').style.display=T.pm?'':'none';
 $('s_pos').innerHTML=ROLV.map(k=>'<div class="prow"><span>'+ROL[k]+'</span><button aria-label="Minder '+ROL[k].toLowerCase()+'" onclick="senRol(\''+k+'\',-1)"'+(T.R[k]<=0?' disabled':'')+'>−</button><b>'+T.R[k]+'</b><button aria-label="Meer '+ROL[k].toLowerCase()+'" onclick="senRol(\''+k+'\',1)"'+(T.R[k]>=ROLMAX[k]||rsum(T.R)>=NMAX?' disabled':'')+'>+</button></div>').join('')
  +'<p class="note" style="margin:4px 0 0">Totaal: <b>'+rsum(T.R)+'</b> spelers'+(rsum(T.R)<NMIN?' (minimaal '+NMIN+')':'')+'</p>'+geenPos();
}
// Wat doet de app als een positie ontbreekt? Kort uitgelegd onder de keuze
function geenPos(){if(!T.pm)return '';const R=T.R,t=[];
 if(!R.sv)t.push('Geen spelverdeler: oefeningen met een vaste spelverdeler vallen af. Bij 6 tegen 6 zet de trainer of een buitenspeler op.');
 if(!R.mid)t.push('Geen midden: oefeningen met een vaste middenspeler vallen af.');
 const mis=[!R.dia&&'diagonaal',!R.lib&&'libero'].filter(Boolean).join(' en ');
 if(mis)t.push(R.pl?'Geen '+mis+': een buitenspeler neemt die plek over.':'Geen '+mis+' en geen buitenspelers: oefeningen met een vaste '+mis.replace(' en ',' of ')+' vallen af.');
 if(!R.pl)t.push('Geen buitenspelers: de andere spelers vullen die plekken in.');
 return t.length?'<ul class="note geenpos">'+t.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'';}
// groep per positie: aantal spelers volgt uit de posities
window.senRol=(k,dl)=>{const v=T.R[k]+dl;if(v<0||v>ROLMAX[k]||(dl>0&&rsum(T.R)>=NMAX))return;T.R[k]=v;T.n=Math.max(NMIN,rsum(T.R));controls();fit();render();};
window.senPm=on=>{T.pm=on;if(on){T.R=defR(T.n);T.n=Math.max(NMIN,rsum(T.R));}controls();fit();render();};
// ---------- slepen om de volgorde te wijzigen (greep ⠿ voor de naam) ----------
(function(){let drag=null;
 document.addEventListener('pointerdown',e=>{const g=e.target.closest('#s_out .sgrip');if(!g)return;const sec=g.closest('.blk');if(!sec)return;e.preventDefault();
  drag={from:+sec.dataset.i,sec,y0:e.clientY,to:+sec.dataset.i};sec.classList.add('sdrag');try{g.setPointerCapture(e.pointerId);}catch(x){}});
 document.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();drag.sec.style.transform='translateY('+(e.clientY-drag.y0)+'px)';
  const L=[...document.querySelectorAll('#s_out>.blk')];let to=0;L.forEach((s,i)=>{if(s===drag.sec)return;const r=s.getBoundingClientRect();if(e.clientY>r.top+r.height/2)to=i+(i<drag.from?1:0);});
  to=Math.max(0,Math.min(L.length-1,to));if(e.clientY<L[0].getBoundingClientRect().top)to=0;drag.to=to;
  L.forEach((s,i)=>s.classList.toggle('sdoel',s!==drag.sec&&i===to));},{passive:false});
 const stop=()=>{if(!drag)return;const {from,to}=drag;drag=null;if(from!==to){const [x]=T.items.splice(from,1);T.items.splice(to,0,x);}render();};
 document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop);
})();
const CSS='.prow{display:flex;align-items:center;gap:8px;margin:4px 0}.prow span{flex:1}.prow b{min-width:1.5em;text-align:center}.prow button{width:36px;min-height:36px;padding:0}.pmt{display:flex;align-items:center;gap:8px;margin-top:12px}.pmt input{width:auto}.geenpos{margin:6px 0 0;padding-left:18px}.geenpos li{margin:2px 0}'
 +'.stot{position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;margin:0 0 12px;border-radius:12px;background:var(--card,#fff);box-shadow:var(--shadow,0 1px 3px rgba(0,0,0,.12));overflow:hidden}.stot i{position:absolute;left:0;bottom:0;height:4px;background:#22c55e}.stot.over{background:#fff3e0;color:#9a3412}.stot.over i{background:#f97316}.stot span{font-size:14px;opacity:.85}'
 +'.bth{flex-wrap:wrap;align-items:center}.bth select{flex:1;min-width:150px}.smin{display:inline-flex;align-items:center;gap:6px}.smin button{width:36px;min-height:36px;padding:0}.smin b{min-width:4em;text-align:center}'
 +'.sgrip{cursor:grab;touch-action:none;user-select:none;padding:0 8px 0 0;font-size:20px;font-style:normal;opacity:.55;align-self:center}.blk.sdrag{position:relative;z-index:5;opacity:.85;box-shadow:0 8px 24px rgba(0,0,0,.25)}.blk.sdoel{outline:2px dashed var(--acc,#0089fe);outline-offset:4px}.sadd{margin-top:4px;width:100%}#s_out .bh h2{flex:1}'
 +'.pkth{display:flex;gap:6px;overflow-x:auto;padding:6px 0 2px;scrollbar-width:thin}.pkth button{flex:none;min-height:34px;padding:4px 12px;border-radius:17px;font-size:13.5px;white-space:nowrap}.pkth button.on{background:var(--acc,#0089fe);color:#fff;border-color:transparent}.pkh #s_pq{flex:1;width:100%;min-width:0}.pkg{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:14px}.pkg input{width:auto}'
 +'.linkb{border:0;background:none;padding:0;min-height:0;color:var(--link,#0b63c5);text-decoration:underline;font:inherit;cursor:pointer}'
 +'@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .stot.over{background:#431407;color:#fed7aa}}:root[data-theme=dark] .stot.over{background:#431407;color:#fed7aa}';
function build(){
 if(!document.getElementById('s_css')){const st=document.createElement('style');st.id='s_css';st.textContent=CSS;document.head.appendChild(st);}
 const v=$('v_sen');
 // linkerpaneel in drie groepen (december 2026): spelers, opbouw, bewaren en delen
 v.innerHTML='<aside class="card noprint">'
  +'<div class="sgrp"><h3 class="sgh">Spelers</h3><div id="s_slw"><label class="t" for="s_n">Aantal spelers: <b id="s_nv">12</b></label><input type="range" id="s_n" min="'+NMIN+'" max="'+NMAX+'" value="12"></div>'
  +'<label class="t pmt"><input type="checkbox" id="s_pm" onchange="senPm(this.checked)"> Posities opgeven (wie is er?)</label><div id="s_pos" style="display:none"></div>'
  +'<p class="note" style="margin:4px 0 0">Met posities kiest de app oefeningen die passen bij wie er is.</p></div>'
  +'<div class="sgrp"><h3 class="sgh">Opbouw</h3><p class="note" style="margin:0 0 8px">'+TOT+' minuten op 1 veld. Kies per deel een thema; de app zoekt er een oefening bij.</p>'
  +'<label class="t" for="s_sj">Kies een opbouw</label><div class="row"><select id="s_sj"></select><button onclick="senSjabloon()">Gebruik</button></div>'
  +'<button class="go" onclick="senGen()">Vul automatisch</button><p class="note" style="margin:4px 0 8px">Geeft elke oefening die niet vastgezet is een andere oefening uit hetzelfde thema.</p>'
  +'<details class="sgmeer"><summary>Opbouw bewaren</summary><div class="row" style="margin-top:6px"><input type="text" id="s_sjn" maxlength="40" placeholder="Naam, bijv. blok-avond" aria-label="Naam van de opbouw"><button onclick="senSjBewaar()">Bewaar opbouw</button></div>'
  +'<p class="note" style="margin:4px 0 0">Een opbouw is de volgorde van thema\'s en minuten, zonder oefeningen. <button class="linkb" id="s_sjdel" onclick="senSjWeg()">Gekozen opbouw verwijderen</button></p></details><p class="note" id="s_info"></p></div>'
  +'<div class="sgrp"><h3 class="sgh">Bewaren en delen</h3><label class="t" for="s_name">Deze training bewaren</label><div class="row"><input type="text" id="s_name" maxlength="40" placeholder="Naam, bijv. dinsdag dames 2"><button onclick="senSave()">Bewaar</button></div><div id="s_saved"></div>'
  +'<label class="t">Delen met een trainer</label><div class="row"><button onclick="senShare()">Kopieer als tekst</button><button onclick="senDeel()">Deel link</button><button onclick="window.vvwWhatsApp&&vvwWhatsApp(senText()+\'\\n\\nOpen in de app: \'+senLink())">WhatsApp</button></div><textarea id="s_box" readonly style="display:none" aria-label="Gekopieerde tekst"></textarea>'
  +'<button class="quiet" style="margin-top:8px" onclick="window.print()">Print / PDF (1 A4)</button></div></aside>'
  +'<main><div id="s_stap" class="noprint"></div><section id="s_klaar" class="klaar noprint" aria-label="Kant-en-klare trainingen">'+klaarHtml()+'</section><div class="zl-rij noprint"><button type="button" class="zl-startk" onclick="window.vvwZaal&&vvwZaal.open({s:\'s\'})">Start in zaal</button></div><div id="s_out"></div><details class="card noprint" style="margin-top:6px"><summary><b>Alle oefeningen per thema</b></summary><div class="lib" id="s_lib"></div></details>'
  +'<p class="note">Oefeningen voor jeugd en senioren zijn eigen beschrijvingen van Volleybalvereniging Woudenberg. De trainer bepaalt zelf of een oefening past bij het niveau van de groep. De animatie toont de opstelling op een heel veld; het eigen team staat onder het net.</p></main>'
  +'<dialog id="s_pick"><div class="pkh"><h2>Kies een oefening <button onclick="this.closest(\'dialog\').close()">Sluiten</button></h2><div class="row"><input type="search" id="s_pq" placeholder="Zoek op woord, bijv. blok of pass" oninput="senPickList()" aria-label="Zoek op woord" autocomplete="off"></div>'
  +'<div class="pkth" id="s_pt" role="group" aria-label="Thema\'s"></div><label class="pkg"><input type="checkbox" id="s_pg" onchange="senPickList()"> Alleen oefeningen die passen bij mijn groep</label></div><div id="s_plist"></div></dialog>';
 $('s_n').oninput=e=>{T.n=+e.target.value;$('s_nv').textContent=T.n;};
 $('s_n').onchange=e=>{T.n=+e.target.value;$('s_nv').textContent=T.n;fit();render();toast('Training aangepast aan '+T.n+' spelers');};
 T.built=true;controls();savedUI();sjabUI();opbouw(OPB);if(window.stapBanner)stapBanner();
}
// ander aantal spelers of andere posities: niet-vastgezette oefeningen die niet (meer) passen vervangen
// (te veel spelers nodig, een positie die ontbreekt, of te veel spelers in de rij)
function fit(){const u=used(),goed=d=>d.need<=T.n&&okR(d)&&okF(d);
 T.items.forEach(it=>{const d=it.d;if(!d||it.pin||goed(d))return;
  const p=pool(it.th).filter(x=>!u.has(x.id)&&goed(x));if(p.length){const x=rnd(p);u.delete(d.id);u.add(x.id);it.d=x;}});}
window.senGen=gen;window.senAnim=anim;
// Mijn team (mijn.js): training op het aantal aanwezigen, en de tekst om te delen
window.senAantal=n=>{if(!T.built)build();T.pm=false;T.n=Math.max(NMIN,Math.min(NMAX,n|0));if($('s_n')){$('s_n').value=T.n;$('s_nv').textContent=T.n;}controls();fit();render();};
// deel-link: de hele training (thema's, oefeningen, minuten en aantal spelers) in een link, bijv. voor WhatsApp.
// Formaat #jstr=<n>~<thema>.<id>.<min>~... Eigen oefeningen gaan als thema zonder oefening mee (die staan alleen bij de maker).
function senLink(){const it=T.items.map(x=>x.th+'.'+(x.d&&!x.d.eigen?x.d.id:'')+'.'+x.min).join('~');
 return location.origin+location.pathname+'#jstr='+T.n+'~'+encodeURIComponent(it).replace(/%7E/gi,'~');}
window.senDeel=()=>{const url=senLink(),tekst='Training jeugd/senioren ('+totaal()+' min, '+T.n+' spelers) uit de app van Volleybalvereniging Woudenberg. Open de link om hem te bekijken:';
 if(navigator.share){navigator.share({title:'Training jeugd/senioren',text:tekst,url}).catch(()=>{});return;}
 (navigator.clipboard?navigator.clipboard.writeText(tekst+' '+url):Promise.reject()).then(()=>toast('Link gekopieerd: plak hem in WhatsApp of een mail'),()=>{window.prompt('Kopieer deze link',url);});};
function vanLink(){const h=location.hash.slice(1);if(!/^jstr=/.test(h))return;
 try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
 const a=decodeURIComponent(h.slice(5)).split('~'),n=+a.shift();
 const items=a.map(x=>{const [th,id,min]=x.split('.');return [th,id,+min];});
 if(!zetKlaar(items,n))toast('Deze link kan niet geopend worden');else toast('Gedeelde training geopend: '+T.items.length+' oefeningen');}
// een training uit een lijst [thema, id, minuten] neerzetten (deel-link en kant-en-klare trainingen)
function zetKlaar(lijst,n){const items=lijst.map(([th,id,min])=>TN[th]?{th,d:id&&byId.get(id)||null,min:rond(min),pin:false}:null).filter(Boolean).slice(0,20);
 if(!items.length)return false;
 try{if($('v_sen').style.display==='none')setView('sen');}catch(e){}if(!T.built)build();
 T.items=items;T.pm=false;T.n=Math.max(NMIN,Math.min(NMAX,n||12));if($('s_n')){$('s_n').value=T.n;$('s_nv').textContent=T.n;}controls();
 items.forEach(it=>{if(!it.d){const d=kies(it.th,used());if(d)it.d=d;}});render();scrollTo(0,0);return true;}
// kant-en-klare trainingen (senioren-klaar.js): rij kaarten bovenaan
let klaarNu=-1;
function klaarHtml(){const L=window.SENKLAAR||[];if(!L.length)return '';
 return '<div class="klaar-h"><h3>Kant-en-klare trainingen</h3><span class="note">Eén tik en de hele training van 90 minuten staat klaar. Daarna kun je alles nog aanpassen.</span></div><div class="klaar-r">'
  +L.map((k,i)=>'<button type="button" class="klaar-k'+(i===klaarNu?' on':'')+'" aria-pressed="'+(i===klaarNu)+'" onclick="senKlaar('+i+')"><b>'+esc(k.t)+'</b><span>'+esc(k.doel)+'</span><small>'+k.i.length+' oefeningen &middot; vanaf '+k.n+' spelers</small></button>').join('')+'</div>';}
window.senKlaar=i=>{const k=(window.SENKLAAR||[])[i];if(!k)return;window.senBronWeg();klaarNu=i;if(zetKlaar(k.i,k.n)){const e=$('s_klaar');if(e)e.innerHTML=klaarHtml();toast('Training "'+k.t+'" staat klaar');}};
window.addEventListener('hashchange',vanLink);setTimeout(vanLink,0);
window.senText=()=>asText();window.senLink=()=>senLink();window.__sen={T,verdeling,okF,ontbreekt,reqOf};
window.senView=()=>{if(!T.built)build();};
// ---------- stap voor stap afspelen (Vorige / Afspelen / Volgende / Opnieuw / Groot) ----------
// De animatie duurt 9 s; elke stap is één balbeweging. Stapgrenzen in fracties van de looptijd.
const STB=[0,.15,.3,.45,.6,.82],STD=9,STS=new WeakMap();
// eigen tijdlijn van een animatie (data-tm, zie tijden()) of de standaard
const tmOf=sv=>{if(!sv)return {b:STB,d:STD};if(!sv._tm){let t=null;try{t=JSON.parse(sv.getAttribute('data-tm')||'null');}catch(e){}sv._tm=t&&Array.isArray(t.b)&&t.d>0?t:{b:STB,d:STD};}return sv._tm;},SB=(sv,i)=>tmOf(sv).b[i]*tmOf(sv).d;
function stpLabels(d){const v=verdeling(d),o=doorOrder(d),l=d.stappen.slice(0,4).map(String),h=l.map((x,i)=>i);
 if(d.bal.length>=6){l.push(d.stappen[d.stappen.length-1]);h.push(h.length-1);}
 else if(o.length>1||(o.length&&v.rij)){l.push('Doordraaien: iedereen schuift een plek door.');h.push(-1);}
 return {l,h};}
function stpWrap(d,svg){const {l,h}=stpLabels(d);
 return '<div class="stp" data-senid="'+d.id+'" data-l="'+esc(JSON.stringify(l))+'" data-h="'+esc(JSON.stringify(h))+'">'+svg
  +'<div class="stpbar noprint" role="group" aria-label="Animatie bedienen">'
  +'<button type="button" data-stp="prev" aria-label="Vorige stap">&lsaquo;<span class="stpt"> Vorige</span></button>'
  +'<button type="button" data-stp="play" class="stpp" aria-label="Pauze">&#10074;&#10074;</button>'
  +'<button type="button" data-stp="next" aria-label="Volgende stap">Volgende &rsaquo;</button>'
  +'<button type="button" data-stp="reset" aria-label="Opnieuw vanaf de beginopstelling">&#8634;</button>'
  +'<button type="button" data-stp="full" aria-label="Groot scherm">&#10530;</button></div>'
  +'<p class="stpcap noprint" aria-live="polite"></p></div>';}
(function(){
 const st=el=>{let s=STS.get(el);if(!s){s={mode:'play',step:0,stop:null};STS.set(el,s);}return s;};
 const svgOf=el=>el.querySelector('svg.senv'),N=el=>JSON.parse(el.dataset.l||'[]').length;
 const now=sv=>{try{return sv.getCurrentTime()%tmOf(sv).d;}catch(e){return 0;}};
 const stepAt=(f,n,sv)=>{for(let i=1;i<=n;i++)if(f<SB(sv,i))return i;return 0;};
 const setT=(sv,t)=>{try{sv.setCurrentTime(t);}catch(e){}};
 function playStep(el,i){const sv=svgOf(el),s=st(el);if(!sv)return;s.mode='step';s.step=i;sv.pauseAnimations();
  if(i<=0){setT(sv,0);s.stop=null;return;}setT(sv,SB(sv,i-1)+.001);s.stop=SB(sv,i);sv.unpauseAnimations();}
 function act(el,a){const sv=svgOf(el),s=st(el),n=N(el);if(!sv)return;
  if(a==='play'){if(s.mode==='play'){sv.pauseAnimations();s.mode='pause';}else{s.mode='play';s.stop=null;sv.unpauseAnimations();}}
  else if(a==='next'){if(s.mode==='play'||s.mode==='pause'){const c=stepAt(now(sv),n,sv);if(c>0){s.mode='step';s.step=c;s.stop=SB(sv,c);sv.unpauseAnimations();}else playStep(el,1);}
   else playStep(el,s.step>=n?1:s.step+1);}
  else if(a==='prev'){const c=s.mode==='step'?s.step:stepAt(now(sv),n,sv);playStep(el,Math.max(0,c-1));}
  else if(a==='reset')playStep(el,0);
  else if(a==='full')full(el);
  tick();}
 function full(el){let f=document.getElementById('stpFull');
  if(!f){f=document.createElement('div');f.id='stpFull';f.className='noprint';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Animatie groot');document.body.appendChild(f);}
  const box=el.closest('.dr,.owdetail'),t=box?((box.querySelector('h3,h2')||{}).textContent||''):'';
  f.innerHTML='<div class="stpfh"><b>'+esc(t)+'</b><button type="button" data-stp="close" aria-label="Sluiten">&#10005; Sluiten</button></div>'
   +el.outerHTML.replace(/\bid="([^"]+)"/g,'id="$1_f"').replace(/url\(#([^)]+)\)/g,'url(#$1_f)');
  f.style.display='flex';document.body.style.overflow='hidden';const b=f.querySelector('[data-stp=close]');if(b)b.focus();}
 function close(){const f=document.getElementById('stpFull');if(f){f.style.display='none';f.innerHTML='';document.body.style.overflow='';}}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-stp]');
  if(b){e.preventDefault();e.stopPropagation();if(b.dataset.stp==='close')return close();const el=b.closest('.stp');if(el)act(el,b.dataset.stp);return;}
  const li=e.target.closest('ol.stpol>li');
  if(li){const body=li.closest('.body'),el=body&&body.querySelector('.stp');if(!el)return;const idx=[...li.parentNode.children].indexOf(li),h=JSON.parse(el.dataset.h||'[]'),i=h.indexOf(idx);if(i>=0)playStep(el,i+1);tick();}
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 // 10 keer per seconde, maar alleen als er een stappen-animatie te zien kan zijn (Jeugd & Senioren open, stap-voor-stap-venster,
 // zaalmodus of groot venster); anders niets doen (offsetParent dwingt de browser elke keer de opmaak opnieuw te berekenen)
 const zichtbaar=id=>{const e=document.getElementById(id);return !!e&&e.style.display!=='none';};
 function magTick(){if(document.hidden)return false;const d=document.getElementById('stDlg'),h=document.getElementById('hall'),f=document.getElementById('stpFull');
  return zichtbaar('v_sen')||zichtbaar('v_mijnoef')||zichtbaar('v_mijntr')||!!(d&&d.open)||!!(h&&h.style.display==='block')||!!(f&&f.style.display==='flex');}
 function tick(){if(!magTick())return;document.querySelectorAll('.stp').forEach(el=>{if(!el.offsetParent&&!el.closest('#stpFull'))return;const sv=svgOf(el);if(!sv)return;
  const s=st(el),n=N(el),t=now(sv);
  if(s.mode==='step'&&s.stop!=null&&(t>=s.stop-.02||t<SB(sv,Math.max(0,s.step-1))-.05)){sv.pauseAnimations();setT(sv,s.stop);s.stop=null;}
  const i=s.mode==='step'?s.step:stepAt(t,n,sv),L=JSON.parse(el.dataset.l||'[]'),H=JSON.parse(el.dataset.h||'[]');
  const cap=i>0?'<b>Stap '+i+' van '+n+'</b> '+esc(L[i-1]||''):(s.mode==='step'?'<b>Beginopstelling</b> Druk op Volgende voor stap 1.':'<b>Terug naar de beginopstelling</b>');
  const c=el.querySelector('.stpcap');if(c&&c._h!==cap){c._h=cap;c.innerHTML=cap;}
  const pb=el.querySelector('.stpp'),pl=s.mode==='play';if(pb&&pb._p!==pl){pb._p=pl;pb.innerHTML=pl?'&#10074;&#10074;':'&#9654;';pb.setAttribute('aria-label',pl?'Pauze':'Afspelen');}
  const pv=el.querySelector('[data-stp=prev]');if(pv){const dis=s.mode==='step'&&s.step===0;if(pv.disabled!==dis)pv.disabled=dis;}
  const body=el.closest('.body'),ol=body&&body.querySelector('ol.stpol');
  if(ol){const k=i>0?H[i-1]:-1;[...ol.children].forEach((li,j)=>{const on=j===k;if(li.classList.contains('stpon')!==on)li.classList.toggle('stpon',on);});}
 });}
 setInterval(tick,100);
})();

// oefeningen voor de zaalweergave (zaal.js): zonder bewaarde training de open training, anders de bewaarde (vvw.senioren.bewaard)
// plan en animatie gaan uit van het aantal spelers van die training: even T.n/T.pm/T.R omzetten en daarna terug
window.senZaalItems=s=>{const n0=T.n,pm0=T.pm,R0=T.R;let L=T.items;
 if(s){L=Array.isArray(s.items)?s.items.map(x=>({th:TN[x.th]?x.th:'tech',d:byId.get(x.id)||null,min:rond(x.min)})):vanOud(s);
  T.n=Math.max(NMIN,Math.min(NMAX,s.n||12));T.pm=!!s.pm&&!!s.R;if(T.pm){T.R={};ROLV.forEach(k=>{T.R[k]=Math.max(0,Math.min(ROLMAX[k],(s.R&&+s.R[k])|0));});}}
 try{return {soort:'s',n:T.n,items:L.filter(it=>it.d).map(it=>{const d=it.d;
  return {naam:d.t,min:it.min||rond(d.min),thema:TN[it.th]||'',uitleg:d.opzet||'',anim:d.p&&d.p.length?stpWrap(d,anim(d)):'',plan:d.geenTek?'':plan(d),detail:detail(d,false)};})};}
 finally{T.n=n0;T.pm=pm0;T.R=R0;}};
// voor stap voor stap maken (stappen.js)
window.senAPI={T,TN,TK,OPB,TOT,NMIN,NMAX,pool,used,thOf,anim,plan,detail,chips,badge,stpWrap,byId,okR,okF,render,controls,fit,LEGS,LEGP,
 sjablonen:()=>LS.get('vvw.senioren.opbouw',[]),zet(items,n){T.items=items.map(x=>({th:x.th,min:x.min,d:x.d||null,pin:false}));if(n){T.pm=false;T.n=n;}if(T.built){controls();render();}}};
})();
