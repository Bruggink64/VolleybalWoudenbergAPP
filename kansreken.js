// kansreken.js – rekent uit hoe groot de kans is dat een team zijn doel haalt (december 2026). Zonder scherm of opslag, zodat de app
// (kans.js) en de meldingentaak (tools/push-kans.mjs) precies hetzelfde getal geven. Getest met tools/test-kans.mjs.
// Zo werkt het: elk team krijgt een sterkte uit de gespeelde sets, en het restprogramma van de hele poule wordt duizenden keren nagespeeld.
// Bij elke keer schuift de sterkte een beetje, want na een paar wedstrijden weet je die nog niet zeker.
// Nagerekend op 284 gespeelde wedstrijden (27-12-2026): in 68% was de winnaar goed.
(function(g){
'use strict';
const DAG=864e5,THUIS=.12,DEMP=2.5,KEER=8000,VOLG=12;
// punten senioren en jeugd: 4-0 = 5, 3-1 = 4, 3-2 = 3, 2-3 = 2, 1-3 = 1
const punten=(x,y)=>x>y?(x===4||y===0?5:y===1?4:3):x===0?0:x===1?1:2;
// vaste reeks per poule: dezelfde uitslagen geven altijd hetzelfde getal
function reeks(tekst){let a=2166136261;for(const c of tekst)a=Math.imul(a^c.charCodeAt(0),16777619);
 return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const kansThuis=d=>1/(1+Math.exp(-(d+THUIS)));
function sterkte(n,G){
 const r=new Float64Array(n);let H;
 for(let k=0;k<60;k++){const s=r.map(v=>-v*DEMP);H=new Float64Array(n).fill(DEMP);
  G.forEach(w=>{const p=kansThuis(r[w.a]-r[w.b]),m=w.x+w.y,d=w.x-m*p,v=m*p*(1-p);s[w.a]+=d;s[w.b]-=d;H[w.a]+=v;H[w.b]+=v;});
  for(let i=0;i<n;i++)r[i]+=.7*s[i]/H[i];}
 return {r,sd:H.map(v=>1/Math.sqrt(v))};
}
// speelt de rest na; plek[k] = plek van ons team in keer k, win[k] = bit i aan als het thuisteam wedstrijd i van R won
function naspelen(P,G,R,mij,rnd){
 const n=P.length,{r,sd}=sterkte(n,G),basis=P.map(t=>t.extra);
 G.forEach(w=>{basis[w.a]+=punten(w.x,w.y);basis[w.b]+=punten(w.y,w.x);});
 const plek=new Uint8Array(KEER),win=new Uint16Array(KEER),q=new Float64Array(n),s=new Float64Array(n);
 for(let k=0;k<KEER;k++){
  for(let i=0;i<n;i++){s[i]=basis[i]+r[i]*.01+rnd()*1e-3;q[i]=r[i]+sd[i]*Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283185307*rnd());}
  let m=0;
  for(let i=0;i<R.length;i++){const w=R[i],p=kansThuis(q[w.a]-q[w.b]);let x=(rnd()<p)+(rnd()<p)+(rnd()<p)+(rnd()<p),y=4-x;
   if(x===2)rnd()<p?x=3:y=3;
   s[w.a]+=punten(x,y);s[w.b]+=punten(y,x);if(i<VOLG&&x>y)m|=1<<i;}
  let h=1;for(let i=0;i<n;i++)if(i!==mij&&!P[i].bm&&s[i]>s[mij])h++;
  plek[k]=h;win[k]=m;
 }
 return {plek,win};
}
const deel=(S,raak,als)=>{let n=0,j=0;for(let k=0;k<KEER;k++)if(!als||als(S.win[k])){n++;if(raak(S.plek[k]))j++;}return n?j/n:0;};
// 0% en 100% bestaan niet zolang het nog kan
const proc=p=>Math.min(99,Math.max(1,Math.round(100*p)));

// leden [{id, naam, punten, gespeeld, plek, bm}], wed [{a, b (id's), t (ms of 0), x, y (sets, alleen als er gespeeld is)}], mij = id
// Uitkomst: {st:'vroeg'} (te weinig gespeeld), {st:'niets'} (alles beslist of niet te berekenen), of
// {st:'ok', soort:'titel'|'blijf'|'hoger', tot (plek), kans, van (een week geleden), zeker, reden, eigen, ander, als:{'10':..}, weer}
function reken({leden,wed,mij,nu,poule}){
 const n=leden.length,ix={};leden.forEach((l,i)=>{ix[l.id]=i;});const M=ix[mij];
 if(M==null||n<4||leden[M].bm)return {st:'niets'};
 // uitgesteld zonder nieuwe datum: de oude dag telt niet meer
 const W=wed.filter(w=>ix[w.a]!=null&&ix[w.b]!=null).map(w=>({a:ix[w.a],b:ix[w.b],t:w.x==null&&w.t<nu-3*DAG?0:w.t||0,x:w.x,y:w.y,g:w.x!=null}));
 const G=W.filter(w=>w.g).sort((a,b)=>a.t-b.t),R=W.filter(w=>!w.g).sort((a,b)=>(a.t||9e15)-(b.t||9e15));
 if(!R.length)return {st:'niets'};
 if(G.length<1.5*n)return {st:'vroeg'};
 // zelfde punten als de Nevobo? Strafpunten blijven staan. Wijkt de helft af, dan telt deze poule anders (mini's) en rekenen we niet.
 const tel=new Float64Array(n),gs=new Uint8Array(n);G.forEach(w=>{tel[w.a]+=punten(w.x,w.y);tel[w.b]+=punten(w.y,w.x);gs[w.a]++;gs[w.b]++;});
 const P=leden.map((l,i)=>({bm:!!l.bm,extra:gs[i]===+l.gespeeld?(+l.punten||0)-tel[i]:0}));
 if(P.filter(p=>p.extra).length>n/2)return {st:'niets'};
 const Tn=leden.map(l=>l.naam),S=naspelen(P,G,R,M,reeks(poule||mij)),echt=P.filter(p=>!p.bm).length;
 // welk doel? De titel zolang die in zicht is, anders de onderste twee ontlopen, anders de plek die nog echt open ligt
 const totaal=tot=>deel(S,p=>p<=tot);let soort='',tot=0;
 if(totaal(1)>=.05){soort='titel';tot=1;}
 else{const b=totaal(echt-2);if(b>=.04&&b<=.95){soort='blijf';tot=echt-2;}
  else{const nuPlek=+leden[M].plek||n;let best=.42;for(let k=2;k<echt;k++){const a=Math.abs(totaal(k)-.5)+(k<nuPlek?0:.05);if(a<best){best=a;soort='hoger';tot=k;}}}}
 if(!soort)return {st:'niets'};
 const raak=p=>p<=tot,p0=deel(S,raak),uit={st:'ok',soort,tot,kans:proc(p0),van:null};
 const naam=w=>({a:Tn[w.a],b:Tn[w.b],t:w.t,ons:w.a===M?'a':w.b===M?'b':''});
 // rekenkundig binnen: niemand kan ons nog inhalen
 if(soort==='titel'){const pt=i=>tel[i]+P[i].extra,rest=i=>R.filter(w=>w.a===i||w.b===i).length;uit.zeker=leden.every((l,i)=>i===M||P[i].bm||pt(i)+5*rest(i)<pt(M));}
 // wat er de afgelopen zeven dagen veranderde, en door welke uitslag het meest
 const vers=G.filter(w=>w.t>nu-7*DAG);
 if(vers.length&&G.length-vers.length>=n){
  const S1=naspelen(P,G.filter(w=>!vers.includes(w)),vers.concat(R),M,reeks((poule||mij)+'v')),v0=deel(S1,raak);uit.van=proc(v0);
  const d=uit.kans-uit.van;let best=null;
  vers.slice(0,VOLG).forEach((w,i)=>{const e=(deel(S1,raak,m=>!!(m>>i&1)===w.x>w.y)-v0)*(d<0?-1:1);if(e>.005&&(!best||e>best.e))best={e,w};});
  if(d&&best)uit.reden={...naam(best.w),x:best.w.x,y:best.w.y,pa:+leden[best.w.a].plek||99,pb:+leden[best.w.b].plek||99};
 }
 // wat als: onze volgende wedstrijd en de belangrijkste van de concurrenten in de twee weken daarna
 const L=R.slice(0,VOLG),hef=L.map((w,i)=>deel(S,raak,m=>m>>i&1)-deel(S,raak,m=>!(m>>i&1)));
 const A=L.findIndex(w=>w.a===M||w.b===M),eerst=(L.find(w=>w.t)||{t:0}).t;let B=-1;
 L.forEach((w,i)=>{if(w.a!==M&&w.b!==M&&(!w.t||w.t<eerst+14*DAG)&&Math.abs(hef[i])>=.02&&(B<0||Math.abs(hef[i])>Math.abs(hef[B])))B=i;});
 if(A>=0)uit.eigen=naam(L[A]);if(B>=0)uit.ander=naam(L[B]);
 const past=(i,v)=>v==='-'||i<0?()=>true:m=>(m>>i&1)===+v;
 uit.als={};['-','1','0'].forEach(a=>['-','1','0'].forEach(b=>{const f=past(A,a),h=past(B,b);uit.als[a+b]=a==='-'&&b==='-'?uit.kans:proc(deel(S,raak,m=>f(m)&&h(m)));}));
 const k=L.findIndex((w,i)=>w.t>nu&&(i===A||Math.abs(hef[i])>=.02));if(k>=0)uit.weer=naam(L[k]);
 return uit;
}
// Nevobo-antwoorden omzetten: pouleindelingen en wedstrijden van één poule
const ledenVan=l=>l.map(m=>({id:m['@id'],naam:m.omschrijving||'',punten:m.punten,gespeeld:m.gespeeld,plek:m.positie,bm:!!(m.buitenMededinging&&m.buitenMededinging.waarde)}));
const wedVan=l=>l.filter(w=>(w.teams||[]).length===2).map(w=>{const s=w.status&&w.status.waarde||w.status,e=w.eindstand,g=s==='gespeeld'&&e&&e.length===2&&e[0]!==e[1];return {a:w.teams[0],b:w.teams[1],t:Date.parse(w.tijdstip||'')||0,...(g?{x:+e[0],y:+e[1]}:{})};});

// ---------- woorden (app en melding) ----------
const teamNaam=t=>{const m=/^(DS|HS|M[A-D]|J[A-D])\s*(\d*)$/.exec(String(t));return m?({DS:'Dames',HS:'Heren'}[m[1]]||(m[1][0]==='M'?'Meiden ':'Jongens ')+m[1][1])+(m[2]?' '+m[2]:''):String(t);};
const mini=t=>/^(L|N|CMV)\s?\d/i.test(t);
const doel=r=>r.soort==='titel'?'kans op de titel':r.soort==='blijf'?'kans om uit de onderste twee te blijven':'kans om minstens '+r.tot+'e te worden';
// ev: 'Heren 3 won' in plaats van 'Jullie wonnen'
function redenTekst(d,wij,ev){
 if(!d)return '';const aw=d.x>d.y,st=(aw?d.x+'-'+d.y:d.y+'-'+d.x),om=(aw?d.y+'-'+d.x:d.x+'-'+d.y),W=aw?d.a:d.b,V=aw?d.b:d.a;
 if(d.ons)return (d.ons==='a')===aw?wij+(ev?' won':' wonnen')+' met '+st+' van '+V+'.':wij+(ev?' verloor':' verloren')+' met '+om+' van '+W+'.';
 return (aw?d.pb<d.pa:d.pa<d.pb)?V+' verloor met '+om+' van '+W+'.':W+' won met '+st+' van '+V+'.';
}
g.vvwKansReken={reken,ledenVan,wedVan,punten,teamNaam,mini,doel,redenTekst};
})(typeof window==='undefined'?globalThis:window);
