// jouwpositie.js – Tactiek > 5-1 > Jouw positie: één speler loopt alle zes de rotaties achter elkaar, met alleen de eigen taak eronder.
// De looplijnen komen uit ROT (app.js). Daar heet het midden voorin altijd MID1 en staat de libero voor het andere midden;
// hier loopt elk midden zijn eigen rondje en staat hij langs de kant als de libero voor hem speelt. tactiek2.js zet het in beeld.
(function(){
'use strict';
const esc=VVW.esc,KEY='vvw.tkpositie',START=['SV','PL1','MID1','DIA','PL2','MID2'],IEDER=[...START,'LIB'];
const SOORT=[['SV','Spelverdeler','SV'],['PL','Passer-loper','Passer'],['MID','Midden','Midden'],['DIA','Diagonaal','Dia'],['LIB','Libero','Libero']];
const PLEK={1:'rechtsachter',2:'rechtsvoor',3:'middenvoor',4:'linksvoor',5:'linksachter',6:'midachter'};
const STAP=['Opstelling','Service en pass','Aanval','Na het punt'],DUUR=[2000,1500,1500,1500,2200],TOT=DUUR.reduce((a,b)=>a+b,0),BANK=[86,600];
const rustig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const kort=k=>k.replace(/\d$/,''),P2=v=>[v[0],mapY(v[1])];
let S=null,ik='SV',aan=false,n=1,t=0,speelt=null,loopt=0,laatst=0,stapNu=-1,el=null;
function lees(){if(S)return;S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){}
 let p=S.p;if(!IEDER.includes(p)){let m='';try{m=JSON.parse(localStorage.getItem('vvw.sppositie')||'""');}catch(e){}p=IEDER.find(k=>kort(k)===m)||'SV';}
 ik=p;aan=!!S.aan;}
const bewaar=()=>{S={p:ik,aan};try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};

// wie staat in rotatie r op welke plek, en welke looplijn hoort daarbij
const D={};
function rotatie(r){if(D[r])return D[r];const pos={};START.forEach((k,i)=>{pos[k]=(i-(r-1)+6)%6+1;});
 const voorin=p=>p>=2&&p<=4,voor=voorin(pos.MID1)?'MID1':'MID2',achter=voor==='MID1'?'MID2':'MID1',R=ROT[r],lijn={};
 Object.entries(R.players).forEach(([k,o])=>{lijn[k==='MID1'?voor:k]={kf:o.kf.map(P2),boog:o.arc0||0,via:o.via?P2(o.via):null};});
 pos.LIB=pos[achter];return D[r]={pos,voor,achter,lijn,recv:R.recv==='MID1'?voor:R.recv};}
const staat=(d,k)=>!!d.lijn[k];
// plek aan het eind van stap f: 0 opstelling, 1 service, 2 pass, 3 aanval, 4 doorgedraaid
function plek(d,k,f){if(f<4)return staat(d,k)?d.lijn[k].kf[f]:BANK;
 const p=d.pos[k];if(k==='LIB'?p===5:k===d.achter&&p!==5)return BANK;return P2(RPOS[RNEXT[p]]);}
function onderweg(d,k,f,x){const b=plek(d,k,f);if(!f)return b;const a=plek(d,k,f-1),L=d.lijn[k];
 if(f===2&&L&&L.via){const u=1-x;return [0,1].map(i=>u*u*a[i]+2*u*x*L.via[i]+x*x*b[i]);}
 return [lerp(a[0],b[0],x)+(f===1&&L?Math.sin(x*Math.PI)*L.boog:0),lerp(a[1],b[1],x)];}
function spoor(d,k,f){const g=Math.max(1,f),a=plek(d,k,g-1),b=plek(d,k,g),L=d.lijn[k];if(Math.hypot(a[0]-b[0],a[1]-b[1])<12)return '';
 const m=g===2&&L&&L.via?L.via:[(a[0]+b[0])/2+(g===1&&L?L.boog*2:0),(a[1]+b[1])/2];
 return '<path d="M'+a+'Q'+m+' '+b+'" fill="none" stroke="#ffd100" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><circle cx="'+b[0]+'" cy="'+b[1]+'" r="21" fill="none" stroke="#ffd100" stroke-width="2.5" stroke-dasharray="5 5"/>';}
// wie deze rotatie de bal krijgt: om en om buitenaanval en midden, zodat je beide ziet
function bal(d,f,x){const a=[330,300],p=d.lijn[d.recv].kf[1],s=d.lijn.SV.kf[2],wie=n%2?['PL1','PL2'].find(k=>d.pos[k]>=2&&d.pos[k]<=4):d.voor,h=plek(d,wie,3),naar=(u,v,q)=>[lerp(u[0],v[0],q),lerp(u[1],v[1],q)];
 return f===1?naar(a,p,x):f===2?naar(p,s,x):f===3?(x<.6?naar(s,[h[0],h[1]-8],x/.6):naar([h[0],h[1]-8],[250,290],(x-.6)/.4)):null;}

// de eigen taak in vier korte zinnen
function zinnen(d,k){const p=d.pos[k],voor=p>=2&&p<=4,uit=[];
 if(!staat(d,k))return ['De libero speelt voor jou. Jij staat langs de kant.','','',p===5?'Je komt er weer in, op linksvoor.':'Je blijft nog langs de kant.'];
 const pas=/^(PL|LIB)/.test(k),kf=d.lijn[k].kf;
 uit[0]=pas?'Sta klaar om te passen.':k==='SV'?'Sta klaar om naar het net te lopen.':'Blijf uit de weg van de passers.';
 uit[1]=pas?'Komt de service naar jou? Pass naar het net.':k==='SV'?'Loop meteen naar het net, rechts van het midden.':/^MID/.test(k)?'Kom los van het net, naar de 3-meterlijn.'
  :kf[1][0]-kf[0][0]>60?(voor?'Loop naar rechtsvoor.':'Loop achter de passers langs naar rechtsachter.'):'Zet je aanloop klaar.';
 uit[2]=k==='SV'?'Speel de tweede bal en kies wie er aanvalt.':k==='LIB'?'Ga naar linksachter en dek de aanval.':/^MID/.test(k)?'Val snel aan, midden aan het net.'
  :voor?'Val '+(kf[3][0]<280?'links':'rechts')+' aan. Begin je aanloop buiten het veld.':'Val '+(kf[3][0]>350?'rechts':'door het midden')+' aan, van achter de 3-meterlijn.';
 uit[3]=k==='LIB'&&p===5?'Je gaat eruit en komt terug na de service.':p===2?'Je draait naar rechtsachter en serveert.':'Je draait door naar '+PLEK[RNEXT[p]]+'.';
 return uit;}

function teken(){if(!el||!el.isConnected)return;const d=rotatie(n);let f=0,r=t;while(f<4&&r>=DUUR[f]){r-=DUUR[f];f++;}
 const x=Math.min(1,r/DUUR[f]),e=f?ease(Math.min(1,x/(f===4?.75:.9))):1,C=Object.assign({MID2:ROT[1].players.MID1.c},...Object.entries(ROT[1].players).map(([k,o])=>({[k]:o.c})));
 let h=S2D.court560()+spoor(d,ik,f);
 IEDER.filter(k=>k!==ik&&!(plek(d,k,f)===BANK&&(!f||plek(d,k,f-1)===BANK))).forEach(k=>{const p=onderweg(d,k,f,e);h+='<g opacity=".7">'+S2D.tok(p[0],p[1],kort(k),C[k],16)+'</g>';});
 const p=onderweg(d,ik,f,e),q=bal(d,f,x);
 h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="27" fill="#ffd100" opacity=".25"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="20" fill="#ffd100" stroke="#fff" stroke-width="3"/><text x="'+p[0]+'" y="'+(p[1]+5.5)+'" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="15" fill="#14171c">JIJ</text>';
 el.firstChild.innerHTML=h+(q?S2D.ball(q[0],q[1],9):'');
 [...el.querySelectorAll('.tk-zes i')].forEach((b,i)=>b.style.setProperty('--w',i+1<n?1:i+1>n?0:(t/TOT).toFixed(3)));
 const st=f<2?f:f<4?2:3;if(st!==stapNu){stapNu=st;const L=[...document.querySelectorAll('#v_rot .tk-stap [data-k]')],nu=L.filter(b=>+b.dataset.k<=st).pop();L.forEach(b=>{b.classList.toggle('nu',b===nu);b.setAttribute('aria-pressed',b===nu);});
  el.querySelector('.tk-zin').innerHTML='<small>Rotatie '+n+', '+(staat(d,ik)?PLEK[d.pos[ik]]:'langs de kant')+'</small>'+esc(zinnen(d,ik)[+nu.dataset.k]);}}
const open=()=>{const v=$('v_rot');return aan&&el&&el.isConnected&&v.style.display!=='none'&&v.classList.contains('tk-ik');};
function lus(nu){loopt=0;if(!speelt||!open())return;t+=Math.min(60,nu-laatst);laatst=nu;
 if(t>=TOT){t=0;n=n%6+1;VVW.sein('tactiek');}else teken();vraag();}
function vraag(){if(!loopt)loopt=requestAnimationFrame(lus);}
function zes(){[...el.querySelectorAll('.tk-zes button')].forEach((b,i)=>b.setAttribute('aria-current',i+1===n));const k=el.querySelector('[data-tk=ikspeel]');k.setAttribute('aria-label',speelt?'Pauzeer':'Afspelen');k.classList.toggle('af',!speelt);}

window.vvwJouwPos={
 aan(){lees();return aan;},
 // vanaf Mijn: de eigen plek uit de opstelling. Daar is MID1 het midden dat in de beginrotatie b voorin staat, hier het midden dat in rotatie 1 voorin staat
 zet(k,b){lees();if(b>=3&&b<=5)k=k==='MID1'?'MID2':k==='MID2'?'MID1':k;if(IEDER.includes(k)){ik=k;aan=true;n=1;t=0;bewaar();}},
 // vanaf Mijn: een hele set bekijken
 team(){lees();aan=false;bewaar();if(!rustig())restartRot();},
 kies(){const s=kort(ik),twee=s==='PL'||s==='MID';
  return '<div class="tk-balk tk-vijf" role="group" aria-label="Kies je positie">'+SOORT.map(([k,lang,nm])=>'<button type="button" data-tk="plek" data-k="'+k+'" aria-pressed="'+(k===s)+'" aria-label="'+lang+'">'+nm+'</button>').join('')+'</div>'
   +(twee?'<div class="tk-twee"><div class="tk-balk" role="group" aria-label="Welke van de twee">'+['1','2'].map(x=>'<button type="button" data-tk="nr" data-k="'+x+'" aria-pressed="'+(ik===s+x)+'">'+x+'</button>').join('')+'</div><span class="v-bij">Je staat naast de '+((ik==='PL1'||ik==='MID2')?'spelverdeler':'diagonaal')+'</span></div>':'');},
 veld(e){if(el!==e){el=e;e.innerHTML='<svg viewBox="66 318 428 340" role="img" aria-label="Veld van bovenaf met jouw looplijn"></svg><div class="tk-sp2"><p class="tk-zin"></p><button type="button" data-tk="ikspeel"></button></div><div class="tk-zes" role="group" aria-label="Ga naar een rotatie">'+[1,2,3,4,5,6].map(r=>'<button type="button" data-tk="ikrot" data-k="'+r+'" aria-label="Rotatie '+r+'"><i></i>'+r+'</button>').join('')+'</div>';}},
 taak(){const d=rotatie(n),L=zinnen(d,ik);stapNu=-1;
  return '<section class="v-kaart tk-stap" aria-label="Jouw taak"><h2>Rotatie '+n+': '+(staat(d,ik)?PLEK[d.pos[ik]]:'langs de kant')+'</h2>'+L.map((z,i)=>z?'<button type="button" data-tk="ikstap" data-k="'+i+'"><small>'+STAP[i]+'</small>'+esc(z)+'</button>':'').join('')+'</section>';},
 start(){if(speelt===null)speelt=!rustig();rotPlay=false;zes();stapNu=-1;teken();if(speelt){laatst=performance.now();vraag();}},
 doe(a,k){lees();
  if(a==='wie'){aan=k==='ik';bewaar();if(!aan&&!rustig())restartRot();}
  else if(a==='plek'){ik=k==='PL'||k==='MID'?k+'1':k;n=1;t=0;bewaar();}
  else if(a==='nr'){ik=kort(ik)+k;n=1;t=0;bewaar();}
  else if(a==='ikrot'){n=+k;t=0;}
  else if(a==='ikspeel')speelt=!speelt;
  // stilzetten op het eind van die stap: dan zie je waar je uitkomt
  else if(a==='ikstap'){speelt=false;t=[0,3499,6499,TOT-1][+k];}},
 staat:()=>({ik,aan,n,t,speelt}),rotatie};
})();
