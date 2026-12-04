// Jeugd & Senioren: trainingsgenerator voor 90 minuten op 1 veld (6 tegen 6).
// Gebruikt $, esc, toast en LS uit index.html. Oefeningen staan in senioren.js (window.SEN).
(function(){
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
const T={items:[],n:12,built:false,pm:false,team:'',naam:'',focus:[],R:{sv:1,dia:1,pl:2,mid:2,lib:1}};
const NMIN=4,NMAX=12;
const rsum=R=>ROLV.reduce((a,k)=>a+R[k],0);
// standaardgroep bij n spelers: eerst een volledige zeshoek, daarna aanvullen
function defR(n){const R={sv:0,dia:0,pl:0,mid:0,lib:0},o=['sv','pl','mid','lib','dia','pl','mid','pl','dia','mid','pl','pl'];
 for(let i=0;i<n;i++){const k=o[i%o.length];R[k]=Math.min(ROLMAX[k],R[k]+1);}
 let t=rsum(R);for(const k of ['pl','mid','dia']){while(t<n&&R[k]<ROLMAX[k]){R[k]++;t++;}}return R;}
const byId=new Map(SEN.map(d=>[d.id,d]));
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
function opbouw(L){T.items=L.map(([th,min])=>({th,min,d:null,pin:false}));M='edit';PN.m=null;PN.i=0;gen();}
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
const STW=[0,.15,.3,.45,.6,.82];
function hiAnim(n,lo,hi){const a=STW[n-1],b=STW[n];if(b==null)return '';
 return '<animate attributeName="opacity" calcMode="discrete" values="'+(a?lo+';'+hi+';'+lo:hi+';'+lo)+'" keyTimes="'+(a?'0;'+a+';'+b:'0;'+b)+'" dur="9s" repeatCount="indefinite"/>';}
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
  o+='<g opacity=".55">'+hiAnim(n,.55,1)+'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="11" fill="#1d1d1b" stroke="#fff" stroke-width="2"/><text x="'+x.toFixed(1)+'" y="'+(y+4.5).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">'+n+'</text></g>';});
 return o+'</g>';
}
// Aanraking: een ring die even opflitst op de plek waar de bal aankomt (bij de speler die hem raakt of waar hij landt)
function raakFlits(b){const six=b.length===6,T=six?[0,.15,.3,.45,.6,.82]:[0,.15,.3,.45,.6];let o='';
 for(let i=1;i<b.length&&i<T.length;i++){const a=b[i-1],c=b[i];if(Math.hypot(c[0]-a[0],c[1]-a[1])<=8)continue;const t=T[i],t1=Math.min(.999,t+.07);
  o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="12" fill="none" stroke="#fff" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;0;.95;0;0" keyTimes="0;'+(t-.001).toFixed(3)+';'+t.toFixed(3)+';'+t1.toFixed(3)+';1" dur="9s" repeatCount="indefinite"/><animate attributeName="r" values="12;12;12;30;30" keyTimes="0;'+(t-.001).toFixed(3)+';'+t.toFixed(3)+';'+t1.toFixed(3)+';1" dur="9s" repeatCount="indefinite"/></circle>';}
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
  case 'zone':return '<g class="zone"><rect x="'+(x-40)+'" y="'+(y-30)+'" width="80" height="60" rx="6" fill="#fde047" fill-opacity=".22" stroke="#fde047" stroke-width="3" stroke-dasharray="8 5"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#fde047">doel</text></g>';
 }
 return '';
}
// Bewegende animatie op een groot veld (viewBox 560x680, net op y=340)
function anim(d){
 const D=9,kt='0;0.15;0.3;0.45;0.6;0.82;0.96;1',kb='0;0.15;0.3;0.45;0.6;0.7;0.96;1';
 let o='<svg viewBox="0 0 560 680" role="img" aria-label="Animatie: '+esc(d.t)+'" class="senv">'
  +S2D.court560({zones:ZONES})+'<text x="122" y="62" fill="#fff" fill-opacity=".7" font-size="14" font-weight="700">overkant</text><text x="122" y="628" fill="#fff" fill-opacity=".7" font-size="14" font-weight="700">eigen veld</text>';
 const v=verdeling(d),ord=doorOrder(d),start=nm=>{const p=d.p.find(x=>x[0]===nm);return p?p[2][0]:null;};
 const gap=Math.min(34,240/Math.max(1,v.rij-1)),ry=i=>420+i*gap,RX=55;
 // waar gaat elke speler heen bij het doordraaien?
 const dest={};ord.forEach((nm,i)=>{if(i<ord.length-1)dest[nm]=start(ord[i+1]);else dest[nm]=v.rij?[RX,ry(v.rij-1)]:start(ord[0]);});
 const op='0;0;0;0;0;1;1;0';
 // pijlen en tekst tijdens het doordraaien
 if(ord.length>1||(ord.length&&v.rij)){
  o+='<defs><marker id="ah'+d.id+'" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fff"/></marker></defs><g opacity="0"><animate attributeName="opacity" values="'+op+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>';
  ord.forEach(nm=>{const p=d.p.find(x=>x[0]===nm);if(!p||!dest[nm])return;const a=p[2][3],b=dest[nm];if(Math.hypot(b[0]-a[0],b[1]-a[1])<8)return;
   const mx=(a[0]+b[0])/2+(b[1]-a[1])*.18,my=(a[1]+b[1])/2-(b[0]-a[0])*.18;
   o+='<path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+b[0]+' '+b[1]+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#ah'+d.id+')"/>';});
  if(v.rij&&start(ord[0])){const b=start(ord[0]);o+='<path d="M'+RX+' '+ry(0)+' Q'+((RX+b[0])/2)+' '+(Math.min(ry(0),b[1])-40)+' '+b[0]+' '+b[1]+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#ah'+d.id+')"/>';}
  o+='<rect x="215" y="652" width="130" height="24" rx="12" fill="#1d1d1b"/><text x="280" y="669" text-anchor="middle" font-size="14" font-weight="800" fill="#ffd100">doordraaien</text></g>';
 }
 // spelers in de rij: links naast het veld; bij doordraaien schuift de voorste het veld in en de rest op
 for(let i=0;i<v.rij;i++){const y=ry(i),to=i===0&&ord.length&&start(ord[0])?start(ord[0]):[RX,ry(i-1)];
  const xs=[RX,RX,RX,RX,RX,to[0],to[0],RX].join(';'),ys=[y,y,y,y,y,to[1],to[1],y].join(';');
  o+='<circle cx="'+RX+'" cy="'+y+'" r="13" fill="#14171f" stroke="#ffd100" stroke-opacity=".7" stroke-width="2.5">'+(ord.length?'<animate attributeName="cx" values="'+xs+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="cy" values="'+ys+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>':'')+'</circle>';}
 if(v.rij)o+='<text x="55" y="404" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" fill-opacity=".85">rij</text>';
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
  const pts=q.filter((v,i)=>!i||Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1])>2),z=pts[pts.length-1],y=pts[pts.length-2],L=Math.hypot(z[0]-y[0],z[1]-y[1])||1,k=Math.min(L*.5,15)/L;
  const end=[z[0]-(z[0]-y[0])*k,z[1]-(z[1]-y[1])*k];
  o+='<polyline points="'+pts.slice(0,-1).concat([end]).map(v=>v.map(n=>+(+n).toFixed(1)).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" opacity=".75" marker-end="url(#'+id+')"/>';});
 const b=d.bal;o+=balBaan(d,b);
 const rm=rolMap(d);
 d.p.filter(p=>!isObj(p)).forEach(p=>{const q=p[2],to=dest[p[0]]||q[0],vs=q.length===7?[...q,q[6]]:[...q,q[3],to,to,q[0]],vx=vs.map(v=>v[0]).join(';'),vy=vs.map(v=>v[1]).join(';');
  const ty=S2D.tdy(p[0],17,11),an=(n,v)=>'<animate attributeName="'+n+'" values="'+v+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>';
  o+='<g>'+S2D.tok(q[0][0],q[0][1],p[0],p[1],17,{fs:11,a:an('cx',vx)+an('cy',vy),ta:an('x',vx)+an('y',vs.map(v=>v[1]+ty).join(';'))})
   +(rm[p[0]]?'<text font-size="18" font-weight="900" text-anchor="middle" fill="#fff" stroke="#1d1d1b" stroke-width="6" stroke-linejoin="round" paint-order="stroke" x="'+q[0][0]+'" y="'+(q[0][1]+40)+'"><animate attributeName="x" values="'+vx+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="y" values="'+vs.map(v=>v[1]+40).join(';')+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>'+rm[p[0]]+'</text>':'')+'</g>';});
 // extra ballen (d.eb): ballen die spelers in de hand houden of naar elkaar gooien; 7 plekken, zelfde tijden als de spelers
 (d.eb||[]).forEach(t=>{const vs=[...t,t[t.length-1]];o+='<circle r="7" fill="#ffd60a" stroke="#fff" stroke-width="2" class="eb" cx="'+t[0][0]+'" cy="'+t[0][1]+'"><animate attributeName="cx" values="'+vs.map(v=>v[0]).join(';')+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="cy" values="'+vs.map(v=>v[1]).join(';')+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/></circle>';});
 const still=b.every(x=>x[0]===b[0][0]&&x[1]===b[0][1]);if(still)return o+'</svg>';
 const bs=b.length===6?[...b,b[5],b[5]]:[...b,b[4],b[4],b[0]];
 o+=raakFlits(b)+'<circle r="9" fill="#ffd60a" stroke="#1f5fd1" stroke-width="2.5" transform="translate(11 -11)" cx="'+b[0][0]+'" cy="'+b[0][1]+'"><animate attributeName="cx" values="'+bs.map(v=>v[0]).join(';')+'" keyTimes="'+(b.length===6?kt:kb)+'" dur="'+D+'s" repeatCount="indefinite"/><animate attributeName="cy" values="'+bs.map(v=>v[1]).join(';')+'" keyTimes="'+(b.length===6?kt:kb)+'" dur="'+D+'s" repeatCount="indefinite"/></circle>';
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
function chips(d){const v=verdeling(d);return (d.eigen?'<span class="chip eig">eigen oefening</span>':d.club?'<span class="chip clb" title="Gedeeld door '+esc(d.door_naam||'een trainer')+', goedgekeurd door de beheerder">cluboefening'+(d.door_naam?' van '+esc(d.door_naam):'')+'</span>':'')+'<span class="chip">± '+d.min+' min</span>'+(d.geenTek?'':'<span class="chip'+(v.kort?' warn':'')+'">'+(team(d)?'vanaf 4 spelers':d.allen?'vanaf '+d.need+' spelers':d.need+' spelers per groep')+'</span>')+(d.zb?'<span class="chip">zonder bal</span>':'')+(spelecht(d)?'<span class="chip" title="Met net, tegenstander en de volgorde van het spel: wat je hier leert gebruik je direct in de wedstrijd.">spelecht</span>':'')+Object.entries(reqOf(d)||{}).map(([k,c])=>'<span class="chip">'+ROL[k].toLowerCase()+(c>1?' ×'+c:'')+'</span>').join('')+thOf(d).map(t=>'<span class="chip">'+esc(TN[t]||t)+'</span>').join('');}
const THOPT=v=>TK.map(k=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+esc(TN[k])+'</option>').join('');
const totaal=()=>T.items.reduce((a,it)=>a+it.min,0);
// ---------- training in één oogopslag (december 2026) ----------
// Rustige, uitgeschreven lijst zoals in een notitieboek: per oefening de tijd, het thema, de naam en wat de spelers doen.
// Tik op een oefening: op de pc rechts, op de telefoon in een venster van onderen staan animatie, uitleg en alle knoppen.
const WQ=window.matchMedia('(min-width:1000px)'),breed=()=>WQ.matches;
let M='start';                              // 'start' = startscherm, 'edit' = de training
const PN={m:null,i:-1,id:''};               // paneel: null | 'oef' (oefening i) | 'kies' (kiezen voor i, -1 = toevoegen) | 'voorbeeld' (id)
const KS={q:'',th:new Set(),groep:true,max:40}; // zoekstand bij kiezen
const CKEY='vvw.senioren.concept';
const kort=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s;};
const DAG=()=>new Date().toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'});
const FOC=['pass','serve','aanval','blok','blokv','vral','vsrv','sideout','sv','trans','rally','cond'].filter(k=>TN[k]);
function legenda(d){if(d.geenTek)return '';return (d.eb?LEGS.replace('</span><span><i style="background:#ffcc00">','</span><span><i style="background:#ffd60a;box-shadow:inset 0 0 0 2px #fff;transform:scale(.8)"></i>extra bal in de hand</span><span><i style="background:#ffcc00">'):LEGS)+(T.pm?LEGP:'');}
// uitleg van een oefening (animatie met stappen, legenda, plan, verloop): in het paneel en de zaal
function uitleg(d){return '<div class="tmdet"><div class="meta">'+chips(d)+'</div><div class="body">'+badge(d)+(d.p.length?stpWrap(d,anim(d)):'<p class="note">Geen tekening nodig: zie de uitleg.</p>')+legenda(d)
 +(d.geenTek?'':'<p class="plan">'+esc(plan(d))+'</p>')+detail(d,false)+'</div></div>';}
// klein stilstaand plaatje (geen 3D, geen dubbele id's)
function plaatje(d){if(!d.p||!d.p.length)return '<span class="tmnt">geen tekening</span>';const k='t'+(++plaatje.n);
 return anim(d).replace('class="senv"','class="senv tmsv" preserveAspectRatio="xMidYMid slice"').replace(/\bid="([^"]+)"/g,'id="$1_'+k+'"').replace(/url\(#([^)]+)\)/g,'url(#$1_'+k+')');}
plaatje.n=0;
const beginVan=i=>T.items.slice(0,i).reduce((a,it)=>a+it.min,0);
function rij(it,i,s){const d=it.d,sel=breed()&&PN.m==='oef'&&PN.i===i;
 return '<div class="tmr'+(sel?' sel':'')+(it.pin?' pin':'')+(d?'':' leeg')+'" data-i="'+i+'"'+(d?' data-oid="'+esc(d.id)+'"':'')+' role="button" tabindex="0" aria-label="'+esc((i+1)+'. '+(d?d.t:'nog geen oefening')+', '+it.min+' minuten')+'">'
  +'<div class="tmt"><b>'+s+'</b><small>'+(s+it.min)+'</small></div>'
  +'<div class="tmc"><div class="tmk">'+esc(TN[it.th]||'')+' · '+it.min+' min'+(it.pin?' · vastgezet':'')+'</div>'
  +(d?'<b class="tmn">'+esc(d.t)+'</b>'+(d.opzet||d.stappen.length?'<p>'+esc(kort(d.opzet||d.stappen[0],170))+'</p>':''):'<b class="tmn">Kies een oefening</b>')
  +'</div><i class="tmg noprint" title="Sleep om te verplaatsen" aria-hidden="true">⠿</i></div>';}
function render(){
 if(!T.built)return;
 $('tm_start').hidden=M!=='start';$('tm_edit').hidden=M!=='edit';
 if(M==='start'){PN.m=null;paneel();startUI();return;}
 let t0=0;
 $('tm_list').innerHTML=T.items.map((it,i)=>{const s=t0;t0+=it.min;return rij(it,i,s);}).join('')
  ||'<p class="note tmleeg">Nog geen oefeningen. Tik hieronder op “Oefening toevoegen”.</p>';
 kop();balk();paneel();concept();
}
function kop(){
 $('tm_kop').innerHTML='<div class="tmkt"><h2>'+esc(T.team||'Training')+' <span>'+esc(DAG())+'</span></h2></div>'
  +'<div class="tmka"><button class="tml2" onclick="senInst()">'+T.n+' spelers'+(T.pm?', posities':'')+' · aanpassen</button>'
  +'<button class="tml2" onclick="senGen()">Vul automatisch</button><button class="tml2" onclick="senNieuw()">Nieuwe training</button></div>';}
function balk(){const t=totaal(),r=TOT-t;
 $('tm_bar').innerHTML='<div class="tmtot'+(r<0?' over':r>0?' kort':'')+'"><b>'+t+' van '+TOT+' min</b><small>'+(r>0?'nog '+r+' min over':r<0?(-r)+' min te veel':'precies goed')+'</small></div>'
  +'<button class="tmbw" onclick="senBewaarOpen()">Bewaar</button><button class="tmzaal" onclick="senZaal()">Start in de zaal</button>';}
// ---------- paneel: oefening bekijken en aanpassen, kiezen, voorbeeld ----------
const sluitKnop=()=>'<button class="tmx" onclick="senDicht()" aria-label="Sluiten">✕</button>';
function paneel(){const el=$('tm_panel');if(!el)return;
 if(M==='edit'&&breed()&&(!PN.m||(PN.m==='oef'&&!T.items[PN.i]))&&T.items.length){PN.m='oef';PN.i=Math.max(0,Math.min(PN.i,T.items.length-1));}
 if(PN.m==='oef'&&!T.items[PN.i])PN.m=null;
 const open=M==='edit'&&!!PN.m,vel=open&&!breed();
 el.hidden=!open;$('tm_back').hidden=!vel;document.body.classList.toggle('tm-vel',vel);
 if(!open){el.innerHTML='';el._k='';return;}
 const it=T.items[PN.i],plek=PN.m+'|'+PN.i+'|'+PN.id;
 const k=plek+'|'+(PN.m==='oef'&&it?[it.d&&it.d.id,it.th,it.min,it.pin,PN.i,T.items.length,T.n,T.pm,JSON.stringify(T.R)].join(','):PN.m==='kies'?T.n:'');
 if(el._k===k)return;const zelfde=el._p===plek,top=el.scrollTop;el._k=k;el._p=plek;
 el.innerHTML=PN.m==='oef'?paneelOef():PN.m==='kies'?paneelKies():paneelVb();
 if(PN.m==='kies')kiesLijst();
 el.scrollTop=zelfde?top:0;
 if(vel&&!zelfde){const f=el.querySelector('.tmx,button');if(f)try{f.focus({preventScroll:true});}catch(e){}}}
function paneelOef(){const i=PN.i,it=T.items[i],d=it.d,s=beginVan(i);
 return '<div class="tmph"><div><div class="tmk">'+(i+1)+'. '+esc(TN[it.th]||'')+' · minuut '+s+' tot '+(s+it.min)+'</div><h2>'+(d?esc(d.t):'Nog geen oefening')+'</h2></div>'+(breed()?'':sluitKnop())+'</div>'
  +'<div class="tmpa"><button class="tmp1" onclick="senKies('+i+')">'+(d?'Andere oefening kiezen':'Oefening kiezen')+'</button><button onclick="senSwap('+i+')" title="Willekeurige andere oefening uit hetzelfde thema">Verras me</button></div>'
  +(d?uitleg(d):'')
  +'<h3 class="tmh3">Aanpassen</h3><div class="tmaan">'
  +'<label class="tmth">Thema <select onchange="senTh('+i+',this.value)">'+THOPT(it.th)+'</select></label>'
  +'<div class="tmmin"><span>Minuten</span><button aria-label="5 minuten korter" onclick="senMin('+i+',-5)"'+(it.min<=5?' disabled':'')+'>−</button><b>'+it.min+'</b><button aria-label="5 minuten langer" onclick="senMin('+i+',5)"'+(it.min>=60?' disabled':'')+'>+</button></div>'
  +'<div class="tmpb"><button class="'+(it.pin?'on':'')+'" aria-pressed="'+it.pin+'" onclick="senPin('+i+')" title="Blijft staan bij Vul automatisch">'+(it.pin?'Vastgezet':'Vastzetten')+'</button>'
  +(i>0?'<button onclick="senMv('+i+',-1)">↑ Eerder</button>':'')+(i<T.items.length-1?'<button onclick="senMv('+i+',1)">↓ Later</button>':'')
  +(d?(d.eigen?'<button onclick="eigen.open({soort:\'sen\',id:\''+d.id+'\'})">Bewerk</button>':'<button title="Maak een eigen oefening op basis van deze" onclick="eigen.open({soort:\'sen\',th:\''+it.th+'\',b:'+bOf(it.th)+',i:'+i+',van:\''+d.id+'\'})">Eigen versie</button>'):'')
  +'<button class="tmdel" onclick="senDel('+i+')">Weghalen</button></div></div>';}
function paneelKies(){const it=T.items[PN.i];
 return '<div class="tmph"><div><div class="tmk">'+(it?(PN.i+1)+'. '+esc(TN[it.th]||''):'Nieuwe oefening')+'</div><h2>'+(it?'Kies een oefening':'Oefening toevoegen')+'</h2></div>'
  +(it?'<button class="tmx" onclick="senOef('+PN.i+')" aria-label="Terug naar de oefening">←</button>':sluitKnop())+'</div>'
  +'<input type="search" id="tm_q" class="tmq" placeholder="Zoek, bijv. pass, blok of 2 tegen 2" autocomplete="off" aria-label="Zoek een oefening" value="'+esc(KS.q)+'">'
  +'<div class="tmchips tmsc" id="tm_kt" role="group" aria-label="Thema\'s"></div>'
  +'<label class="tmgr"><input type="checkbox" id="tm_kg"'+(KS.groep?' checked':'')+'> Alleen wat past bij mijn groep ('+T.n+' spelers)</label>'
  +'<div id="tm_kl"></div>';}
function paneelVb(){const d=byId.get(PN.id);if(!d)return '';
 return '<div class="tmph"><div><div class="tmk">Voorbeeld</div><h2>'+esc(d.t)+'</h2></div><button class="tmx" onclick="senTerug()" aria-label="Terug naar de lijst">←</button></div>'
  +'<div class="tmpa"><button class="tmp1" onclick="senTake(\''+d.id+'\')">Kies deze</button><button onclick="senTerug()">Terug naar de lijst</button></div>'+uitleg(d);}
// zoekvelden van een oefening (titel weegt het zwaarst)
const senVelden=d=>{const l=a=>Array.isArray(a)?a.join(' '):(a||'');return [[5,d.t],[3,thOf(d).map(t=>TN[t]||t).join(' ')+' '+(d.thema||[]).map(t=>THEMA[t]||t).join(' ')],[1.5,l(d.doel)],[1.5,l(d.opzet)],[1,l(d.stappen)],[1,l(d.aandacht)],[.8,l(d.variatie)]];};
function kiesLijst(){const kt=$('tm_kt'),kl=$('tm_kl');if(!kt||!kl)return;
 kt.innerHTML='<button type="button" class="'+(KS.th.size?'':'on')+'" onclick="senKt(\'\')">Alle thema\'s</button>'+TK.filter(k=>KS.th.has(k)).concat(TK.filter(k=>!KS.th.has(k))).map(k=>'<button type="button" class="'+(KS.th.has(k)?'on':'')+'" aria-pressed="'+KS.th.has(k)+'" onclick="senKt(\''+k+'\')">'+esc(TN[k])+'</button>').join('');
 const q=KS.q.trim(),inT=used(),it=T.items[PN.i];
 const basis=SEN.filter(d=>(!KS.th.size||thOf(d).some(t=>KS.th.has(t)))&&(!KS.groep||(d.need<=T.n&&okR(d)&&okF(d))))
  .sort((x,y)=>(inT.has(x.id)?1:0)-(inT.has(y.id)?1:0)||(y.eigen?2:y.club?1:0)-(x.eigen?2:x.club?1:0)||(KS.th.has(thOf(y)[0])?1:0)-(KS.th.has(thOf(x)[0])?1:0));
 const res=window.Zoek?Zoek.run(q,basis,senVelden):null;
 const L=res?res.map(r=>r.d):q?basis.filter(d=>d.t.toLowerCase().includes(q.toLowerCase())):basis,HT=new Map((res||[]).map(r=>[r.d,r]));
 const thNu=it?it.th:[...KS.th][0]||'tech';
 kl.innerHTML='<p class="note zkn">'+(L.length?L.length+(L.length===1?' oefening':' oefeningen')+(q?' gevonden, beste bovenaan':''):'Geen oefening gevonden'+(q?' met “'+esc(q)+'”':'')+'. Probeer andere woorden'+(KS.th.size?', kies Alle thema\'s':'')+(KS.groep?' of zet “past bij mijn groep” uit':'')+'.')+'</p>'
  +'<div class="tmgrid"><button class="tmtile tmeig" onclick="senEigenNieuw(\''+thNu+'\')"><span class="tmthb">+</span><b>Eigen oefening maken</b><small>Zelf beschrijven en tekenen</small></button>'
  +L.slice(0,KS.max).map(d=>{const h=HT.get(d),al=inT.has(d.id);
   return '<button class="tmtile" onclick="senVb(\''+d.id+'\')"'+(al?' disabled':'')+'><span class="tmthb" data-tid="'+esc(d.id)+'"></span><b>'+(h?h.titel:esc(d.t))+'</b>'
    +'<small>'+(al?'staat al in de training':(d.eigen?'mijn oefening · ':d.club?'cluboefening · ':'')+'± '+d.min+' min · '+esc(thOf(d).slice(0,2).map(t=>TN[t]).join(', ')))+'</small></button>';}).join('')+'</div>'
  +(L.length>KS.max?'<button class="tmmeer" onclick="senKmeer()">Toon meer ('+(L.length-KS.max)+')</button>':'');
 lazy();}
let IO=null;
function lazy(){const root=$('tm_panel');if(!root)return;
 if(!IO&&'IntersectionObserver' in window)IO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;IO.unobserve(e.target);vul(e.target);}),{root,rootMargin:'200px'});
 document.querySelectorAll('#tm_kl [data-tid]:empty').forEach(el=>IO?IO.observe(el):vul(el));}
function vul(el){const d=byId.get(el.dataset.tid);if(!d||el.childElementCount)return;el.innerHTML=plaatje(d);const sv=el.querySelector('svg');if(sv)try{sv.pauseAnimations();sv.setCurrentTime(1.2);}catch(e){}}
// tik op een regel in de training: oefening openen
document.addEventListener('click',e=>{const r=e.target.closest('#tm_list .tmr');if(!r||e.target.closest('.tmg'))return;senOef(+r.dataset.i);});
document.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('#tm_list .tmr');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();senOef(+r.dataset.i);}
 if(e.key==='Escape'&&PN.m&&!breed()&&!document.querySelector('dialog[open]')&&$('hall').style.display!=='block')senDicht();});
document.addEventListener('input',e=>{if(e.target.id==='tm_q'){KS.q=e.target.value;KS.max=40;kiesLijst();}});
document.addEventListener('change',e=>{if(e.target.id==='tm_kg'){KS.groep=e.target.checked;KS.max=40;kiesLijst();}});
window.senOef=i=>{if(!T.items[i])return;PN.m='oef';PN.i=i;PN.id='';render();};
window.senDicht=()=>{PN.m=breed()?'oef':null;PN.id='';if(PN.m==='oef'&&!T.items[PN.i])PN.i=0;render();};
window.senKies=i=>{PN.m='kies';PN.i=T.items[i]?i:-1;PN.id='';KS.q='';KS.th.clear();KS.groep=true;KS.max=40;const it=T.items[i];if(it)KS.th.add(it.th);render();};
window.senKt=k=>{if(!k)KS.th.clear();else KS.th.has(k)?KS.th.delete(k):KS.th.add(k);KS.max=40;kiesLijst();};
window.senKmeer=()=>{KS.max+=40;kiesLijst();};
window.senVb=id=>{PN.m='voorbeeld';PN.id=id;render();};
window.senTerug=()=>{PN.m='kies';PN.id='';render();};
window.senEigenNieuw=th=>{eigen.open({soort:'sen',th,b:bOf(th),i:PN.i});};
// tonen van één oefening (voorbeeld van een suggestie)
window.senToon=id=>{const i=T.items.findIndex(it=>it.d&&it.d.id===id);if(i>=0)senOef(i);};
// oude namen (suggestie.js en eigen.js gebruiken deze nog)
window.senPick=(a,b)=>{M='edit';senKies(b===-1?-1:a);};
window.senPickList=()=>kiesLijst();
// van welk oud blok is een nieuw thema het meest? (voor eigen oefeningen: wie draait er tegelijk, enz.)
const bOf=th=>({wu:0,blessure:0,cool:0,insp:1,inspspel:1,wed:4}[th]!=null?{wu:0,blessure:0,cool:0,insp:1,inspspel:1,wed:4}[th]:2);
// eigen oefeningen (eigen.js): registreren, in de training zetten, bijwerken en weghalen
window.senReg=d=>{thOf(d);byId.set(d.id,d);};
window.senEigen={
 plaats(b,i,d){if(!T.built)return;thOf(d);M='edit';if(i==null||i<0||!T.items[i]){T.items.push({th:thOf(d)[0]||'tech',min:rond(d.min),d,pin:false});i=T.items.length-1;}else{T.items[i].d=d;T.items[i].pin=false;}PN.m='oef';PN.i=i;render();},
 ververs(){if(!T.built)return;T.items.forEach(it=>{if(it.d)it.d=byId.get(it.d.id)||it.d;});$('tm_panel')._k='';render();},
 weg(id){byId.delete(id);if(!T.built)return;T.items.forEach(it=>{if(it.d&&it.d.id===id){it.d=null;it.pin=false;}});render();}
};
const rond=m=>Math.max(5,Math.min(60,Math.round((m||10)/5)*5));
window.senPin=i=>{const it=T.items[i];if(it){it.pin=!it.pin;render();}};
window.senDel=i=>{const it=T.items[i];if(!it)return;T.items.splice(i,1);PN.m=breed()&&T.items.length?'oef':null;PN.i=Math.min(i,T.items.length-1);render();toast((it.d?it.d.t:'Oefening')+' weggehaald');};
window.senMv=(i,dl)=>{const j=i+dl;if(j<0||j>=T.items.length)return;const [x]=T.items.splice(i,1);T.items.splice(j,0,x);if(PN.m==='oef'&&PN.i===i)PN.i=j;render();};
window.senMin=(i,dl)=>{const it=T.items[i];if(!it)return;it.min=Math.max(5,Math.min(60,it.min+dl));render();};
window.senSwap=i=>{const it=T.items[i],u=used(),d=kies(it.th,u);
 if(!d){toast('Geen andere oefening in dit thema');return;}it.d=d;it.pin=false;render();};
// thema van één regel wijzigen: die regel krijgt een oefening uit het nieuwe thema (tenzij de huidige er ook in valt)
window.senTh=(i,v)=>{const it=T.items[i];it.th=v;if(!it.d||!thOf(it.d).includes(v)){const u=used();if(it.d)u.delete(it.d.id);it.d=kies(v,u);it.pin=false;}render();};
window.senAdd=()=>senKies(-1);
// gekozen oefening in de training zetten (vervangen, of toevoegen als er geen regel gekozen is)
window.senTake=id=>{const d=byId.get(id);if(!d)return;M='edit';let i=PN.m?PN.i:-1;const it=T.items[i];
 if(!it){const th=[...KS.th].find(k=>thOf(d).includes(k))||thOf(d)[0]||'tech';T.items.push({th,min:rond(d.min),d,pin:false});i=T.items.length-1;
  // voor een cooling-down als laatste: de nieuwe oefening ervoor zetten
  if(i>0&&T.items[i-1].th==='cool'){const x=T.items.pop();T.items.splice(i-1,0,x);i--;}}
 else{it.d=d;it.pin=false;if(!thOf(d).includes(it.th))it.th=[...KS.th].find(k=>thOf(d).includes(k))||thOf(d)[0]||it.th;}
 PN.i=i;PN.id='';PN.m=breed()?'oef':null;render();toast(d.t+' staat in de training');
 if(!breed()){const r=document.querySelector('#tm_list .tmr[data-i="'+i+'"]');if(r){r.classList.add('flits');try{r.scrollIntoView({block:'center'});}catch(e){}}}};
function asText(){let t='Training jeugd/senioren'+(T.team?' '+T.team:'')+' ('+totaal()+' min, '+T.n+' spelers'+(T.pm?': '+ROLV.filter(k=>T.R[k]).map(k=>T.R[k]+' '+ROL[k].toLowerCase()).join(', '):'')+')\n',t0=0;
 T.items.forEach((it,i)=>{t+='\n'+t0+' min – '+(i+1)+'. '+TN[it.th]+' ('+it.min+' min)\n'+(it.d?'• '+it.d.t+'\n':'');t0+=it.min;});
 return t+'\nVolleybalvereniging Woudenberg trainingsapp';}
window.senShare=()=>{const t=asText();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Training gekopieerd als tekst'),()=>{const e=$('s_box');if(!e)return;e.style.display='';e.value=t;e.select();toast('Selecteer en kopieer de tekst');});};
// ---------- vensters (instellen en bewaren) ----------
function venster(h){const dl=$('tm_dlg');dl.innerHTML='<div class="tmdh">'+h.kop+'<button class="tmx" onclick="senVDicht()" aria-label="Sluiten">✕</button></div>'+h.body;if(!dl.open)try{dl.showModal();}catch(e){dl.setAttribute('open','');}}
window.senVDicht=()=>{const dl=$('tm_dlg');if(dl.open)dl.close();};
// ---------- bewaren en laden ----------
// Nieuw formaat: items [{th,id,min}]. Voor oudere versies van de app (nog in de cache) schrijven we ook slots (6 blokken) mee.
const KEY='vvw.senioren.bewaard',OBLOK=['wu','insp','tech','spel','zes','eind'];
function savedUI(){if(M==='start'&&T.built)startUI();}
window.senSavedUI=()=>savedUI();
window.senBewaarOpen=()=>{if(!T.items.some(it=>it.d)){toast('Deze training is nog leeg');return;}
 const acc=window.vvwAcc&&vvwAcc.aan();
 venster({kop:'<h2>Training bewaren</h2>',body:'<label class="tml" for="s_name">Naam</label><input type="text" id="s_name" maxlength="40" value="'+esc(T.naam||((T.team||'Training')+', '+DAG()))+'">'
  +'<label class="tmgr"><input type="checkbox" id="tm_sjok"> Ook de volgorde van thema\'s en minuten bewaren als vaste opbouw</label>'
  +'<button class="go" onclick="senSave()">Bewaar</button>'
  +'<p class="note">'+(acc?'Je bent ingelogd: de training staat ook op je andere apparaten, bij Mijn trainingen.':'De training komt bij Mijn trainingen op dit apparaat. Log in op Home om hem ook op je andere apparaten te hebben.')+'</p>'
  +'<div class="tml">Delen</div><div class="tmpb"><button onclick="senShare()">Kopieer als tekst</button><button onclick="window.vvwWhatsApp&&vvwWhatsApp(senText())">WhatsApp</button><button onclick="senVDicht();setTimeout(function(){window.print()},150)">Printen</button></div>'
  +'<textarea id="s_box" readonly style="display:none" aria-label="Gekopieerde tekst"></textarea>'});}
window.senSave=()=>{if(!T.items.some(it=>it.d)){toast('Deze training is nog leeg');return;}const inp=$('s_name'),name=(inp&&inp.value.trim())||(T.team||'Training')+', '+DAG();
 const slots=OBLOK.map(k=>T.items.filter(it=>it.d&&it.d.blok===k).map(it=>it.d.id));
 const L=LS.get(KEY,[]);L.unshift({name,t:Date.now(),v:2,n:T.n,pm:T.pm,R:Object.assign({},T.R),team:T.team||'',items:T.items.map(it=>({th:it.th,id:it.d?it.d.id:'',min:it.min})),th:OBLOK.map(()=>'all'),slots});
 if(!LS.set(KEY,L.slice(0,20))){toast('Bewaren lukt niet in deze browser');return;}
 T.naam=name;let sj=false;const ok=$('tm_sjok');
 if(ok&&ok.checked){const S=LS.get(SKEY,[]).filter(s=>s.name!==name);S.unshift({name,items:T.items.map(it=>({th:it.th,min:it.min}))});sj=LS.set(SKEY,S.slice(0,10));}
 senVDicht();concept();toast((window.vvwAcc&&vvwAcc.aan()?'Training bewaard (ook online)':'Training bewaard bij Mijn trainingen')+(sj?', en als vaste opbouw':''));
 if(window.vvwAcc)vvwAcc.bewaard();};
// oude bewaarde training (6 blokken met thema per blok) omzetten naar de vrije lijst
const OTH={warming:'wu',inspelen:'insp',sideout:'sideout',service:'serve',aanval:'aanval',blok:'blok',verdediging:'vral',transitie:'trans'};
const OBDEF=['wu','insp','tech','tech','wed','wed'];
function vanOud(s){const sl=s.slots.slice(),th=Array.isArray(s.th)?s.th.slice():[];if(sl.length===5){sl.splice(1,0,[]);th.splice(1,0,'all');}
 const out=[];sl.forEach((a,b)=>(a||[]).forEach(id=>{const d=byId.get(id);if(!d)return;const t=thOf(d),pref=[OTH[th[b]],OBDEF[b]].filter(Boolean).find(k=>t.includes(k));
  out.push({th:pref||t[0]||OBDEF[b]||'tech',d,min:rond(d.min),pin:false});}));return out;}
function laad(s){
 T.items=Array.isArray(s.items)?s.items.map(x=>({th:TN[x.th]?x.th:'tech',d:byId.get(x.id)||null,min:rond(x.min),pin:!!x.pin})):vanOud(s);
 T.n=Math.max(NMIN,Math.min(NMAX,s.n||12));T.pm=!!s.pm&&!!s.R;if(T.pm){T.R=Object.assign({sv:0,dia:0,pl:0,mid:0,lib:0},s.R);T.n=Math.max(NMIN,Math.min(NMAX,rsum(T.R)));}
 T.team=s.team||'';M='edit';PN.m=null;PN.i=0;}
window.senLoad=i=>{const s=LS.get(KEY,[])[i];if(!s)return;if(!T.built)build();laad(s);T.naam=s.name;render();toast('Training geladen: '+s.name);};
window.senForget=i=>{const L=LS.get(KEY,[]);L.splice(i,1);LS.set(KEY,L);savedUI();if(window.vvwAcc)vvwAcc.bewaard();};
// concept: de training wordt bij elke wijziging vanzelf op dit apparaat bewaard, zodat er nooit iets kwijtraakt
function concept(){if(M!=='edit'||!T.items.length)return;LS.set(CKEY,{t:Date.now(),team:T.team||'',naam:T.naam||'',n:T.n,pm:T.pm,R:Object.assign({},T.R),items:T.items.map(it=>({th:it.th,id:it.d?it.d.id:'',min:it.min,pin:it.pin}))});}
// ---------- vaste opbouw (alleen thema's en minuten), op dit apparaat en ingelogd ook in het account (account.js) ----------
const SKEY='vvw.senioren.opbouw';
const sjabOnline=()=>{try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}};
window.senSjabUI=()=>savedUI();
window.senSj=v=>{if(v==='std')opbouw(OPB);else{const s=LS.get(SKEY,[])[+v];if(!s)return;T.naam='';opbouw(s.items.map(x=>[TN[x.th]?x.th:'tech',rond(x.min)]));}toast('Opbouw gebruikt en gevuld met oefeningen');};
window.senSjWeg=(v,btn)=>{if(btn&&!btn.dataset.zeker){btn.dataset.zeker=1;btn.textContent='Zeker?';return;}const L=LS.get(SKEY,[]);L.splice(+v,1);LS.set(SKEY,L);sjabOnline();savedUI();toast('Vaste opbouw verwijderd');};
// ---------- startscherm ----------
const mijnTeams=()=>{const a=LS.get('vvw.mijnteam',[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.team==='string'&&x.team).slice(0,5):[];};
function startUI(){const el=$('tm_start');if(!el)return;const teams=mijnTeams(),L=LS.get(KEY,[]),SJ=LS.get(SKEY,[]),c=LS.get(CKEY,null);
 const heeftC=c&&Array.isArray(c.items)&&c.items.some(x=>x.id);
 el.innerHTML='<div class="tms"><h2>Nieuwe training</h2><p class="note">Jeugd &amp; Senioren · '+TOT+' minuten · 1 veld</p>'
  +(heeftC?'<button class="tmbig tmcon" onclick="senConcept()">Verder met je laatste training<span>'+esc((c.naam||c.team||'Training'))+' · '+c.items.length+' oefeningen · '+new Date(c.t).toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'})+'</span></button>':'')
  +(teams.length?'<div class="tml">Voor welk team?</div><div class="tmchips">'+teams.map((t,i)=>'<button class="'+(T.team===t.team?'on':'')+'" aria-pressed="'+(T.team===t.team)+'" onclick="senTeam('+i+')">'+esc(t.team)+'</button>').join('')+'<button class="'+(T.team?'':'on')+'" onclick="senTeam(-1)">Ander team</button></div>':'')
  +'<div class="tmstep"><span>Aantal spelers</span><button aria-label="Een speler minder" onclick="senN(-1)"'+(T.n<=NMIN?' disabled':'')+'>−</button><b>'+T.n+'</b><button aria-label="Een speler meer" onclick="senN(1)"'+(T.n>=NMAX?' disabled':'')+'>+</button></div>'
  +'<div class="tml">Waar wil je vooral op trainen? <span>(hoeft niet, hooguit 3)</span></div><div class="tmchips">'+FOC.map(k=>'<button class="'+(T.focus.includes(k)?'on':'')+'" aria-pressed="'+T.focus.includes(k)+'" onclick="senFocus(\''+k+'\')">'+esc(TN[k])+'</button>').join('')+'</div>'
  +'<div class="tml">Hoe wil je beginnen?</div>'
  +'<button class="tmbig pri" onclick="senMaak()">Maak een training voor me<span>Klaar in één tik. Daarna kun je alles aanpassen.</span></button>'
  +'<details class="tmbigd"><summary class="tmbig">Vanuit een vaste opbouw<span>'+(SJ.length?SJ.length+' eigen opbouw'+(SJ.length>1?'en':'')+' en de standaard':'De standaard: 7 oefeningen in 90 minuten')+'</span></summary><div class="tmsub">'
   +'<div class="tmsr"><button onclick="senSj(\'std\')">Standaard: 7 oefeningen</button></div>'+SJ.map((s,i)=>'<div class="tmsr"><button onclick="senSj('+i+')">'+esc(s.name)+'</button><button class="tmsx" aria-label="Verwijder '+esc(s.name)+'" onclick="senSjWeg('+i+',this)">×</button></div>').join('')+'</div></details>'
  +(L.length?'<details class="tmbigd"><summary class="tmbig">Een bewaarde training openen<span>'+L.length+' bewaard, ook te vinden bij Mijn</span></summary><div class="tmsub">'+L.slice(0,12).map((s,i)=>'<div class="tmsr"><button onclick="senLoad('+i+')">'+esc(s.name)+'</button></div>').join('')+'</div></details>':'')
  +'<button class="tmbig" onclick="senLeeg()">Leeg beginnen<span>Zelf oefening voor oefening kiezen</span></button></div>';}
window.senTeam=i=>{const t=mijnTeams()[i];T.team=t?t.team:'';if(t&&Array.isArray(t.spelers)&&t.spelers.length)T.n=Math.max(NMIN,Math.min(NMAX,t.spelers.length));T.pm=false;render();};
window.senN=dl=>{const n=Math.max(NMIN,Math.min(NMAX,T.n+dl));if(n===T.n)return;T.n=n;T.pm=false;if(M==='edit'){fit();controls();}render();};
window.senFocus=k=>{const i=T.focus.indexOf(k);if(i>=0)T.focus.splice(i,1);else{T.focus.push(k);if(T.focus.length>3)T.focus.shift();}render();};
// Maak een training: standaard opbouw; de kern (techniek, side-out, rally) krijgt de gekozen thema's
window.senMaak=()=>{const L=OPB.map(x=>x.slice());if(T.focus.length)[2,3,4].forEach((j,n)=>{L[j][0]=T.focus[n%T.focus.length];});T.naam='';opbouw(L);toast('Training gemaakt');};
window.senLeeg=()=>{T.items=[];T.naam='';M='edit';senKies(-1);};
window.senConcept=()=>{const c=LS.get(CKEY,null);if(!c)return;laad(c);T.naam=c.naam||'';render();};
window.senNieuw=()=>{M='start';PN.m=null;render();try{window.scrollTo(0,0);}catch(e){}};
// ---------- instellen: spelers en posities ----------
window.senInst=()=>{venster({kop:'<h2>Spelers en posities</h2>',body:'<div id="tm_inst"></div><button class="go" onclick="senGen();senVDicht()">Vul automatisch</button><p class="note">Vul automatisch geeft elke oefening die niet vastgezet is een nieuwe oefening uit hetzelfde thema.</p>'});controls();};
function controls(){const el=$('tm_inst');if(!el)return;
 el.innerHTML=(T.pm?'':'<div class="tmstep"><span>Aantal spelers</span><button aria-label="Een speler minder" onclick="senN(-1)"'+(T.n<=NMIN?' disabled':'')+'>−</button><b>'+T.n+'</b><button aria-label="Een speler meer" onclick="senN(1)"'+(T.n>=NMAX?' disabled':'')+'>+</button></div>')
  +'<label class="tmgr"><input type="checkbox"'+(T.pm?' checked':'')+' onchange="senPm(this.checked)"> Posities opgeven (wie is er?)</label>'
  +(T.pm?'<div>'+ROLV.map(k=>'<div class="prow"><span>'+ROL[k]+'</span><button aria-label="Minder '+ROL[k].toLowerCase()+'" onclick="senRol(\''+k+'\',-1)"'+(T.R[k]<=0?' disabled':'')+'>−</button><b>'+T.R[k]+'</b><button aria-label="Meer '+ROL[k].toLowerCase()+'" onclick="senRol(\''+k+'\',1)"'+(T.R[k]>=ROLMAX[k]||rsum(T.R)>=NMAX?' disabled':'')+'>+</button></div>').join('')
   +'<p class="note" style="margin:4px 0 0">Totaal: <b>'+rsum(T.R)+'</b> spelers'+(rsum(T.R)<NMIN?' (minimaal '+NMIN+')':'')+'</p>'+geenPos()+'</div>'
   :'<p class="note" style="margin:4px 0 0">Met posities kiest de app oefeningen die passen bij wie er is: spelverdeler, midden, buiten, diagonaal en libero.</p>');}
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
// ---------- slepen om de volgorde te wijzigen (greep ⠿ rechts in de regel) ----------
(function(){let drag=null;
 document.addEventListener('pointerdown',e=>{const g=e.target.closest('#tm_list .tmg');if(!g)return;const r=g.closest('.tmr');if(!r)return;e.preventDefault();
  drag={from:+r.dataset.i,r,y0:e.clientY,to:+r.dataset.i};r.classList.add('sdrag');try{g.setPointerCapture(e.pointerId);}catch(x){}});
 document.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();drag.r.style.transform='translateY('+(e.clientY-drag.y0)+'px)';
  const L=[...document.querySelectorAll('#tm_list>.tmr')];let to=0;L.forEach((s,i)=>{if(s===drag.r)return;const b=s.getBoundingClientRect();if(e.clientY>b.top+b.height/2)to=i+(i<drag.from?1:0);});
  to=Math.max(0,Math.min(L.length-1,to));if(e.clientY<L[0].getBoundingClientRect().top)to=0;drag.to=to;
  L.forEach((s,i)=>s.classList.toggle('sdoel',s!==drag.r&&i===to));},{passive:false});
 const stop=()=>{if(!drag)return;const {from,to}=drag;drag=null;if(from!==to){const [x]=T.items.splice(from,1);T.items.splice(to,0,x);if(PN.m==='oef'&&PN.i===from)PN.i=to;}render();};
 document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop);
})();
// ---------- zaal: één oefening tegelijk groot in beeld, met een klok (zelfde scherm als bij de mini's) ----------
const HZ={on:false,i:0};
const zaalL=()=>T.items.map((it,i)=>({it,i})).filter(x=>x.it.d);
function zaalToon(){const L=zaalL();HZ.i=Math.max(0,Math.min(L.length-1,HZ.i));const {it,i}=L[HZ.i],d=it.d,s=beginVan(i);
 $('hallTop').textContent=(TN[it.th]||'')+', oefening '+(HZ.i+1)+' van '+L.length;
 $('hallBody').innerHTML='<h2>'+esc(d.t)+'</h2><p class="note">Vanaf minuut '+s+', '+it.min+' minuten</p><div class="hanim">'+(d.p.length?stpWrap(d,anim(d)):'')+'</div>'+(d.geenTek?'':'<p class="plan">'+esc(plan(d))+'</p>')+detail(d,false);
 $('hallPrev').disabled=HZ.i===0;$('hallNext').textContent=HZ.i===L.length-1?'Klaar':'Volgende';$('hall').scrollTop=0;try{hallClock();}catch(e){}}
window.senZaal=()=>{if(!zaalL().length){toast('Zet eerst een oefening in de training');return;}
 HZ.on=true;HZ.i=PN.m==='oef'?Math.max(0,zaalL().findIndex(x=>x.i===PN.i)):0;
 try{if(!H.t0)H.t0=Date.now();clearInterval(H.tick);H.tick=setInterval(hallClock,1000);if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{H.w=w;},()=>{});}catch(e){}
 $('hall').style.display='block';document.body.style.overflow='hidden';zaalToon();};
// de knoppen van het zaalscherm (app.js) ook voor jeugd en senioren laten werken
(function(){const oStep=window.hallStep,oClose=window.hallClose;if(typeof oStep!=='function'||typeof oClose!=='function')return;
 window.hallStep=n=>{if(!HZ.on)return oStep(n);const L=zaalL();if(n>0&&HZ.i>=L.length-1){window.hallClose();return;}HZ.i+=n;zaalToon();};
 window.hallClose=()=>{HZ.on=false;oClose();};})();
// ---------- printen: de hele training uitgeschreven ----------
function printUI(){const el=$('tm_print');if(!el)return;let t0=0;
 el.innerHTML='<h2>'+esc(T.team||'Training')+' '+esc(DAG())+'</h2><p class="note">'+T.n+' spelers · '+totaal()+' minuten · Volleybalvereniging Woudenberg</p>'
  +T.items.map(it=>{const s=t0;t0+=it.min;const d=it.d;
   return '<section class="tmpr"><h3>'+s+'–'+(s+it.min)+' min · '+esc(TN[it.th]||'')+(d?': '+esc(d.t):'')+'</h3>'+(d?'<div class="tmprb">'+(d.p.length?'<div class="tmprs">'+plaatje(d)+'</div>':'')+'<div>'+(d.geenTek?'':'<p class="plan">'+esc(plan(d))+'</p>')+detail(d,false)+'</div></div>':'')+'</section>';}).join('');}
window.addEventListener('beforeprint',()=>{if(T.built&&M==='edit'&&$('v_sen').style.display!=='none')printUI();});
WQ.addEventListener&&WQ.addEventListener('change',()=>{if(!T.built)return;const el=$('tm_panel');if(el)el._k='';if(!breed()&&PN.m==='oef')PN.m=null;render();});
const CSS=`#v_sen.tmw{max-width:1240px;margin:0 auto;padding:16px 14px 24px}
#v_sen [hidden]{display:none!important}
.tms{max-width:560px;margin:0 auto;background:var(--card);border-radius:var(--r,16px);box-shadow:var(--shadow);padding:18px}
.tms h2{margin:0;font:800 22px var(--disp)}.tms>.note{margin:2px 0 14px}
.tml{display:block;font-weight:700;font-size:14px;margin:16px 0 8px}.tml span{font-weight:400;color:var(--mut)}
.tmchips{display:flex;flex-wrap:wrap;gap:6px}.tmchips button{border-radius:999px;padding:6px 12px;font-size:14px;min-height:36px}
.tmchips button.on{background:#1d1d1b;color:var(--acc);border-color:#1d1d1b;font-weight:700}
.tmsc{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px;scrollbar-width:thin}.tmsc button{flex:none;white-space:nowrap}
.tmstep{display:flex;align-items:center;gap:10px;margin-top:14px;font-weight:700}.tmstep span{flex:1}
.tmstep button{width:44px;min-height:44px;padding:0;font-size:20px;border-radius:12px}.tmstep b{min-width:2ch;text-align:center;font-size:20px}
.tmbig{display:block;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:14px;padding:13px 14px;margin:0 0 8px;font:700 16px var(--disp);cursor:pointer;list-style:none}
.tmbig::-webkit-details-marker{display:none}.tmbig span{display:block;font:400 13.5px/1.35 system-ui,sans-serif;color:var(--mut);margin-top:2px}
.tmbig.pri{background:var(--blue);color:#fff;border-color:var(--blue)}.tmbig.pri span{color:#e0efff}
.tmbig.tmcon{background:rgba(255,209,0,.18);border-color:rgba(214,170,0,.6)}
.tmsub{padding:0 0 8px 10px}.tmsr{display:flex;gap:6px;margin-bottom:6px}.tmsr button{flex:1;text-align:left;min-height:42px}.tmsr .tmsx{flex:none;width:44px;text-align:center}
.tmhead h2{margin:0;font:800 21px var(--disp)}.tmhead h2 span{font:500 15px var(--disp);color:var(--mut)}
.tmka{display:flex;flex-wrap:wrap;gap:2px 16px;margin:2px 0 12px}
.tml2{border:0;background:none;padding:4px 0;min-height:0;color:var(--link);font-weight:600;font-size:14px;border-radius:0}
#tm_list{background:var(--card);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}
.tmr{display:flex;gap:12px;padding:12px 8px 12px 12px;border-bottom:1px solid var(--line);cursor:pointer;align-items:flex-start;background:var(--card)}
.tmr:last-child{border-bottom:0}.tmr:hover{background:var(--chip)}.tmr:focus-visible{outline:2px solid var(--blue);outline-offset:-2px}
.tmr.sel{background:rgba(255,209,0,.16);box-shadow:inset 4px 0 0 var(--acc)}
.tmt{width:34px;flex:none;text-align:center;font-variant-numeric:tabular-nums;padding-top:1px}.tmt b{display:block;font:800 17px/1.1 var(--disp)}.tmt small{display:block;color:var(--mut);font-size:12px}.tmt small:before{content:"tot "}
.tmc{flex:1;min-width:0}.tmk{font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}
.tmn{display:block;font:700 16px/1.25 var(--disp);margin:2px 0 2px}
.tmc p{margin:0;font-size:14px;line-height:1.4;color:var(--mut);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tmr.leeg .tmn{color:var(--link)}.tmr.pin .tmk{color:#b45309}
.tmg{font-style:normal;color:var(--mut);opacity:.45;padding:6px 4px;cursor:grab;touch-action:none;user-select:none;align-self:center;font-size:18px}
.tmr.flits{animation:tmfl 1.8s}@keyframes tmfl{0%,45%{background:rgba(255,209,0,.35)}100%{background:var(--card)}}
.tmr.sdrag{position:relative;z-index:5;box-shadow:0 8px 24px rgba(0,0,0,.25)}.tmr.sdoel{box-shadow:inset 0 3px 0 var(--blue)}
.tmadd{display:block;width:100%;margin:10px 0 0;border:2px dashed var(--line);background:none;border-radius:14px;padding:12px;font-weight:700;color:var(--ink)}
.tmleeg{padding:16px;margin:0}
.tm-bar{display:flex;align-items:center;gap:8px;background:var(--card);padding:10px 12px;border-top:1px solid var(--line)}
.tmtot{flex:1;min-width:0}.tmtot b{display:block;font:800 15px var(--disp);white-space:nowrap}.tmtot small{font-size:12.5px;color:#15803d}.tmtot.kort small{color:var(--mut)}.tmtot.over small{color:#c2410c;font-weight:700}
.tmbw,.tmzaal{border:0;font-weight:700;border-radius:12px;padding:10px 14px;min-height:44px;white-space:nowrap}.tmbw{background:var(--blue);color:#fff}.tmzaal{background:var(--acc);color:#1d1d1b}
.tm-panel{background:var(--card);color:var(--ink)}
.tmph{display:flex;gap:10px;align-items:flex-start;position:sticky;top:0;background:var(--card);padding:12px 0 8px;z-index:3}
.tmph>div{flex:1;min-width:0}.tmph h2{margin:2px 0 0;font:800 19px/1.25 var(--disp)}
.tmx{flex:none;width:40px;height:40px;min-height:40px;padding:0;border-radius:12px;font-size:16px}
.tmpa{display:flex;gap:8px;margin:4px 0 12px}.tmpa button{flex:1;min-height:44px;border-radius:12px;font-weight:700}
.tmp1{background:var(--blue)!important;color:#fff!important;border-color:var(--blue)!important}
.tmdet .body{display:block}.tmdet .meta{margin-bottom:8px}.tmdet .stp{margin-bottom:8px}
.tmh3{font:800 15px var(--disp);margin:18px 0 10px;padding-top:14px;border-top:1px solid var(--line)}
.tmaan{display:grid;gap:10px}.tmth{display:flex;align-items:center;gap:10px;font-weight:700}.tmth select{flex:1;min-height:42px}
.tmmin{display:flex;align-items:center;gap:8px;font-weight:700}.tmmin span{flex:1}.tmmin button{width:44px;min-height:42px;padding:0;font-size:18px}.tmmin b{min-width:3ch;text-align:center}
.tmpb{display:flex;flex-wrap:wrap;gap:6px}.tmpb button{flex:1 1 auto;min-height:42px}.tmdel{color:#b91c1c}
.tmq{width:100%;margin:2px 0 8px;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--chip);color:var(--ink);box-sizing:border-box}
.tmgr{display:flex;gap:8px;align-items:center;font-size:14px;margin:10px 0}.tmgr input{width:auto;margin:0}
.tmgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.tmtile{display:flex;flex-direction:column;align-items:stretch;text-align:left;padding:6px 6px 8px;border-radius:12px;background:var(--chip);border:1px solid transparent;gap:3px;min-height:0;color:var(--ink)}
.tmtile:hover{border-color:var(--blue)}.tmtile:disabled{opacity:.45;cursor:default}.tmtile b{font-size:13.5px;line-height:1.25;font-weight:700}.tmtile small{font-size:12px;color:var(--mut)}
.tmthb{display:block;height:112px;border-radius:8px;overflow:hidden;background:#2a3446}.tmthb svg{width:100%;height:100%;max-height:none;display:block}
.tmnt{display:grid;place-items:center;height:100%;color:#cbd5e1;font-size:12px}
.tmeig .tmthb{display:grid;place-items:center;font-size:42px;color:#fff;background:var(--blue)}
.tmmeer{width:100%;margin-top:10px;min-height:42px}
.tmback{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60}
#tm_dlg{border:0;border-radius:20px;padding:0 18px 18px;width:min(520px,calc(100vw - 24px));max-height:90vh;background:var(--card);color:var(--ink);box-sizing:border-box}
#tm_dlg::backdrop{background:rgba(0,0,0,.45)}
.tmdh{display:flex;align-items:center;gap:8px;position:sticky;top:0;background:var(--card);padding:14px 0 8px;z-index:2}.tmdh h2{flex:1;margin:0;font:800 19px var(--disp)}
#tm_dlg input[type=text]{width:100%;font-size:16px;padding:10px 12px;box-sizing:border-box}#tm_dlg .go{width:100%;margin-top:14px}
#tm_dlg .prow{display:flex;align-items:center;gap:8px;margin:4px 0}#tm_dlg .prow span{flex:1}#tm_dlg .prow b{min-width:1.5em;text-align:center}#tm_dlg .prow button{width:40px;min-height:40px;padding:0}
.geenpos{margin:6px 0 0;padding-left:18px}.geenpos li{margin:2px 0}
@media (max-width:999px){
 #v_sen.tmw{max-width:640px}
 #tm_edit{padding-bottom:84px}
 .tm-bar{position:fixed;left:0;right:0;bottom:var(--nav-h,0px);z-index:25;box-shadow:0 -2px 10px rgba(0,0,0,.06)}
 .tm-panel{position:fixed;left:0;right:0;bottom:0;max-height:88vh;max-height:88dvh;overflow:auto;z-index:61;border-radius:20px 20px 0 0;padding:4px 16px calc(20px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.25);overscroll-behavior:contain}
 .tm-panel:before{content:"";display:block;width:42px;height:5px;border-radius:9px;background:var(--line);margin:6px auto 0}
 body.tm-vel{overflow:hidden}
}
@media (max-width:999px){body:has(#tm_edit:not([hidden])):not(:has(#v_sen[style*="none"])) #toast{bottom:calc(var(--nav-h,0px) + 84px)}}
@media (max-width:700px){
 .tm-bar{bottom:var(--nav-h,calc(68px + env(safe-area-inset-bottom,0px)))}
 #tm_dlg{margin:auto 0 0;width:100%;max-width:100%;border-radius:20px 20px 0 0;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))}
 .tmbw,.tmzaal{padding:10px 12px}
}
@media (min-width:1000px){
 #tm_edit{display:grid;grid-template-columns:minmax(360px,440px) minmax(0,1fr);gap:20px;align-items:start}
 .tm-bar{position:sticky;top:8px;z-index:5;border-radius:14px;box-shadow:var(--shadow);border:0;margin-bottom:12px}
 .tm-panel{position:sticky;top:8px;max-height:calc(100vh - 16px);overflow:auto;border-radius:16px;box-shadow:var(--shadow);padding:4px 20px 20px}
 .tmgrid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media screen{#tm_print{display:none}}
@media print{#tm_edit,#tm_start,.tmback{display:none!important}#tm_print{display:block}.tmpr{break-inside:avoid;margin:0 0 14px}.tmpr h3{margin:0 0 6px}.tmprb{display:grid;grid-template-columns:180px 1fr;gap:12px}.tmprs svg{width:180px;height:auto}}
`;
function build(){
 if(!document.getElementById('s_css')){const st=document.createElement('style');st.id='s_css';st.textContent=CSS;document.head.appendChild(st);}
 const v=$('v_sen');v.className='tmw';
 v.innerHTML='<div id="tm_start"></div>'
  +'<div id="tm_edit" hidden><div class="tmlcol"><div id="tm_kop" class="tmhead"></div><div id="tm_bar" class="tm-bar noprint"></div><div id="tm_list"></div>'
  +'<button class="tmadd noprint" onclick="senKies(-1)">+ Oefening toevoegen</button>'
  +'<p class="note">Je training wordt vanzelf bewaard op dit apparaat, zodat je verder kunt waar je was. Met Bewaar komt hij met een naam bij Mijn trainingen.</p>'
  +'<p class="note">Oefeningen voor jeugd en senioren zijn eigen beschrijvingen van Volleybalvereniging Woudenberg. De trainer bepaalt zelf of een oefening past bij het niveau van de groep. De animatie toont de opstelling op een heel veld; het eigen team staat onder het net.</p></div>'
  +'<aside id="tm_panel" class="tm-panel noprint" hidden aria-label="Gekozen oefening"></aside></div>'
  +'<div id="tm_back" class="tmback noprint" hidden onclick="senDicht()"></div><dialog id="tm_dlg" class="noprint" aria-label="Venster"></dialog><div id="tm_print"></div>';
 T.built=true;
 // de laatste training (concept) van minder dan 3 dagen geleden gaat direct open; anders het startscherm
 const c=LS.get(CKEY,null);
 if(c&&Array.isArray(c.items)&&c.items.some(x=>x.id)&&Date.now()-(c.t||0)<3*864e5){laad(c);T.naam=c.naam||'';}else M='start';
 render();
}
// ander aantal spelers of andere posities: niet-vastgezette oefeningen die niet (meer) passen vervangen
// (te veel spelers nodig, een positie die ontbreekt, of te veel spelers in de rij)
function fit(){const u=used(),goed=d=>d.need<=T.n&&okR(d)&&okF(d);
 T.items.forEach(it=>{const d=it.d;if(!d||it.pin||goed(d))return;
  const p=pool(it.th).filter(x=>!u.has(x.id)&&goed(x));if(p.length){const x=rnd(p);u.delete(d.id);u.add(x.id);it.d=x;}});}
window.senGen=()=>{if(!T.built)build();M='edit';if(!T.items.length){opbouw(OPB);return;}gen();};window.senAnim=anim;
// Mijn team (mijn.js): training op het aantal aanwezigen, en de tekst om te delen
window.senAantal=n=>{if(!T.built)build();T.pm=false;T.n=Math.max(NMIN,Math.min(NMAX,n|0));M='edit';if(!T.items.length)T.items=OPB.map(([th,min])=>({th,min,d:null,pin:false}));fit();render();};
window.senText=()=>asText();window.__sen={T,verdeling,okF,ontbreekt,reqOf};
window.senView=()=>{if(!T.built)build();else render();};
// ---------- stap voor stap afspelen (Vorige / Afspelen / Volgende / Opnieuw / Groot) ----------
// De animatie duurt 9 s; elke stap is één balbeweging. Stapgrenzen in fracties van de looptijd.
const STB=[0,.15,.3,.45,.6,.82],STD=9,STS=new WeakMap();
function stpLabels(d){const v=verdeling(d),o=doorOrder(d),l=d.stappen.slice(0,4).map(String),h=l.map((x,i)=>i);
 if(d.bal.length===6){l.push(d.stappen[d.stappen.length-1]);h.push(h.length-1);}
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
 const now=sv=>{try{return sv.getCurrentTime()%STD;}catch(e){return 0;}};
 const stepAt=(f,n)=>{for(let i=1;i<=n;i++)if(f<STB[i]*STD)return i;return 0;};
 const setT=(sv,t)=>{try{sv.setCurrentTime(t);}catch(e){}};
 function playStep(el,i){const sv=svgOf(el),s=st(el);if(!sv)return;s.mode='step';s.step=i;sv.pauseAnimations();
  if(i<=0){setT(sv,0);s.stop=null;return;}setT(sv,STB[i-1]*STD+.001);s.stop=STB[i]*STD;sv.unpauseAnimations();}
 function act(el,a){const sv=svgOf(el),s=st(el),n=N(el);if(!sv)return;
  if(a==='play'){if(s.mode==='play'){sv.pauseAnimations();s.mode='pause';}else{s.mode='play';s.stop=null;sv.unpauseAnimations();}}
  else if(a==='next'){if(s.mode==='play'||s.mode==='pause'){const c=stepAt(now(sv),n);if(c>0){s.mode='step';s.step=c;s.stop=STB[c]*STD;sv.unpauseAnimations();}else playStep(el,1);}
   else playStep(el,s.step>=n?1:s.step+1);}
  else if(a==='prev'){const c=s.mode==='step'?s.step:stepAt(now(sv),n);playStep(el,Math.max(0,c-1));}
  else if(a==='reset')playStep(el,0);
  else if(a==='full')full(el);
  tick();}
 function full(el){let f=document.getElementById('stpFull');
  if(!f){f=document.createElement('div');f.id='stpFull';f.className='noprint';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Animatie groot');document.body.appendChild(f);}
  const box=el.closest('.dr,.owdetail,.tm-panel'),t=box?((box.querySelector('h3,h2')||{}).textContent||''):'';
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
 function tick(){document.querySelectorAll('.stp').forEach(el=>{if(!el.offsetParent&&!el.closest('#stpFull'))return;const sv=svgOf(el);if(!sv)return;
  const s=st(el),n=N(el),t=now(sv);
  if(s.mode==='step'&&s.stop!=null&&(t>=s.stop-.02||t<STB[Math.max(0,s.step-1)]*STD-.05)){sv.pauseAnimations();setT(sv,s.stop);s.stop=null;}
  const i=s.mode==='step'?s.step:stepAt(t,n),L=JSON.parse(el.dataset.l||'[]'),H=JSON.parse(el.dataset.h||'[]');
  const cap=i>0?'<b>Stap '+i+' van '+n+'</b> '+esc(L[i-1]||''):(s.mode==='step'?'<b>Beginopstelling</b> Druk op Volgende voor stap 1.':'<b>Terug naar de beginopstelling</b>');
  const c=el.querySelector('.stpcap');if(c&&c._h!==cap){c._h=cap;c.innerHTML=cap;}
  const pb=el.querySelector('.stpp'),pl=s.mode==='play';if(pb&&pb._p!==pl){pb._p=pl;pb.innerHTML=pl?'&#10074;&#10074;':'&#9654;';pb.setAttribute('aria-label',pl?'Pauze':'Afspelen');}
  const pv=el.querySelector('[data-stp=prev]');if(pv){const dis=s.mode==='step'&&s.step===0;if(pv.disabled!==dis)pv.disabled=dis;}
  const body=el.closest('.body'),ol=body&&body.querySelector('ol.stpol');
  if(ol){const k=i>0?H[i-1]:-1;[...ol.children].forEach((li,j)=>{const on=j===k;if(li.classList.contains('stpon')!==on)li.classList.toggle('stpon',on);});}
 });}
 setInterval(tick,100);
})();

})();
