// voorpagina.js – het clubnieuws bovenaan Home (december 2026).
// Eén groot bericht dat zichzelf schrijft uit het programma, de uitslagen en de stand van de Nevobo, met daaronder korte regels:
// wat er is gebeurd sinds je vorige bezoek (je eigen teams eerst) en ander nieuws van de club. Werkt zonder account.
// - verhalen(D,S,nu,live,eigen) kiest en schrijft de berichten; zonder pagina te testen (tools/controle/voorpagina.js).
// - Alleen teams, nooit namen van spelers. Verlies van een eigen team staat gewoon als regel, maar nooit groot bovenaan.
// - Speelt er niemand (winterstop), dan komt elke dag een ander bericht uit de stand en de uitslagen van het seizoen.
// - Het vorige bezoek (tijd en de plek van je teams) staat alleen op dit toestel: localStorage vvw.nieuws.
// home.js roept blok() aan en koppelt de knoppen (data-cw = wedstrijdpagina); dit bestand laadt daarom vóór home.js.
(function(){
'use strict';
const esc=VVW.esc,DAG=864e5,K='vvw.nieuws';
const H=()=>window.HM,C=()=>window.HM.club;
const TEL=['nul','één','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf'],tel=n=>TEL[n]||String(n);
const hfd=s=>s.charAt(0).toUpperCase()+s.slice(1);
// "MB 1" -> "Meiden B 1"; wat we niet kennen blijft zoals de Nevobo het schrijft
function teamNaam(t){
 const m=/^(DS|HS|M[A-D]|J[A-D])\s*(\d*)$/.exec(String(t));if(!m)return String(t);
 return (m[1]==='DS'?'Dames':m[1]==='HS'?'Heren':(m[1][0]==='M'?'Meiden ':'Jongens ')+m[1][1])+(m[2]?' '+m[2]:'');
}
const wij=w=>H().isW(w.a),teg=w=>{const n=wij(w)?w.b:w.a;return H().isWb(n)?'Woudenberg '+H().teamVan(n):n;};
const score=w=>wij(w)?[w.sa,w.sb]:[w.sb,w.sa];
const thuis=w=>w.plaats!=null?H().isThuis(w):wij(w);
const isDuel=w=>H().isW(w.a)&&H().isW(w.b);
const telt=w=>!C().mini(w.team)&&!H().extraTeam(w.team);
const wanneer=t=>hfd(H().dag(new Date(t)));
const lijst=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l[l.length-1];
const punten=n=>n+(n===1?' punt':' punten');
const plek=(S,t)=>{const T=S&&S.tabel&&S.tabel[t],r=T&&T.rij.find(r=>H().isW(r[1]||'')&&H().teamVan(r[1])===t);return r&&+r[0]?{plek:+r[0],n:T.rij.length,rij:r,T}:null;};

// Een foto van een team staat alleen bij een bericht over dat team zelf (Yannick, 27-12-2026), en een juichfoto alleen bij goed nieuws.
// Alle andere berichten krijgen het grote getal uit het bericht (groot). Nieuwe teamfoto? Zet het team erbij, met de berichten waar hij past.
const FOTO={'DS 1':{src:'img/club-feest.webp',bij:/^(w\d|top-|reeks-|sets-|thriller)/}};
const beeld=v=>v.foto?'<img src="'+v.foto+'" alt="" decoding="async">':'<div class="nw-gr" aria-hidden="true">'+(v.groot?'<b'+(String(v.groot).length>4?' class="nw-l"':'')+'>'+esc(v.groot)+'</b>':'')+'</div>';

// alle berichten, belangrijkste eerst: {id,groot,kicker,kop,tekst,w?,team?,g}. g = gewicht; vers nieuws weegt zwaarder dan de stand.
function verhalen(D,S,nu,live,eigen){
 if(!D)return [];const L=[],club=C(),E=eigen||[],op=(x,bonus)=>{x.g+=E.includes(x.team)?bonus||12:0;L.push(x);};
 const u=club.uitkomst,comp=D.u.filter(w=>telt(w)&&u(w)),per={};comp.forEach(w=>{(per[w.team]=per[w.team]||[]).push(w);});
 Object.values(per).forEach(l=>l.sort((a,b)=>a.t-b.t));
 const volg=t=>D.p.filter(w=>w.t>nu&&(t?w.team===t:telt(w))).sort((a,b)=>a.t-b.t)[0];
 const straks=t=>{const w=volg(t);return w?' Volgende wedstrijd: '+H().dag(new Date(w.t))+(thuis(w)?', thuis tegen ':', uit tegen ')+teg(w)+'.':'';};
 const reeks=t=>{const l=per[t]||[];let n=0;for(let i=l.length-1;i>=0&&u(l[i])==='win';i--)n++;return n;};
 // 1. nu bezig, met een stand van de teller
 D.p.concat(D.u).filter((w,i,a)=>live&&live[H().liveKey(w)]&&telt(w)&&!isDuel(w)&&a.findIndex(x=>H().liveKey(x)===H().liveKey(w))===i).forEach(w=>{
  const lv=live[H().liveKey(w)],s=wij(w)?lv.stand:lv.stand.slice().reverse(),d=s[0]-s[1],N=teamNaam(w.team),z=lv.sets&&lv.sets[lv.sets.length-1];
  op({id:'live',groot:s.join('-'),kicker:'Nu bezig',kop:d>0?N+' staat met '+s.join('-')+' voor':d<0?N+' knokt door tegen '+teg(w):s[0]?'Het is '+s.join('-')+' bij '+N:N+' is begonnen',
   tekst:(thuis(w)?'Thuis':'Uit')+' tegen '+teg(w)+'. Stand in sets: '+s.join('-')+(z?', deze set '+(wij(w)?z:z.slice().reverse()).join('-'):'')+'.',w,team:w.team,g:100+(d>0?2:0)});});
 // 2. gewonnen in de afgelopen zeven dagen: tot twee dagen erna vooraan, daarna draait het mee met de berichten van 4
 const R=[],r=x=>R.push(x),oudW=[];
 const vers=comp.filter(w=>w.t<=nu&&w.t>nu-7*DAG);
 vers.filter(w=>u(w)==='win').forEach(w=>{
  const N=teamNaam(w.team),s=score(w),ss=club.setsVan(w),oud=Math.floor((nu-w.t)/DAG),beker=H().isBeker(w),a=beker?null:plek(S,w.team),b=beker?null:club.standVan(S,w.team,wij(w)?w.b:w.a),n=per[w.team][per[w.team].length-1]===w?reeks(w.team):0;
  const stunt=a&&b&&a.plek-b.plek>=2,vijf=ss.length>=5&&s[1]>=2;
  const uitslag=(thuis(w)?'Thuis':'Uit')+' tegen '+teg(w)+': '+s.join('-')+(ss.length?' ('+ss.map(x=>x.join('-')).join(', ')+')':'')+'.';
  (oud>2?x=>oudW.push(x):op)({id:'w'+w.t+w.team,groot:s.join('-'),kicker:wanneer(w.t),kop:stunt?N+' verrast de nummer '+b.plek:vijf?N+' wint in vijf sets':s[1]===0?N+' wint met '+s.join('-'):N+' wint van '+teg(w),
   tekst:uitslag+(stunt?' '+N+' stond zelf op plek '+a.plek+'.':n>=3?' Dat is de '+n+'e winst op rij.':''),w,team:w.team,g:(stunt?80:vijf?76:s[1]===0?70:64)+Math.min(n,6)/2-oud*2});});
 if(vers.length>=5){const n=vers.filter(w=>u(w)==='win').length;if(n*2>=vers.length)(nu-Math.max(...vers.map(w=>w.t))>3*DAG?r:op)({id:'week',groot:n,kicker:'De afgelopen week',kop:'Woudenberg wint '+n+' van de '+vers.length,
  tekst:'Winst was er voor '+lijst([...new Set(vers.filter(w=>u(w)==='win').map(w=>teamNaam(w.team)))].slice(0,6))+(n>6?' en meer':'')+'.',g:69});}
 // 3. de kraker van dit weekend
 const k=club.kraker(D,S,nu);
 if(k&&k.w.t-nu<4*DAG)op({id:'kraker',groot:k.soort==='Topper'?'1-2':'',kicker:'Kraker van het weekend',kop:k.soort==='Topper'?teamNaam(k.w.team)+' speelt nummer 1 tegen 2':teamNaam(k.w.team)+' speelt een '+(k.soort==='Degradatiekraker'?'duel onderin':k.soort==='Duel om de top'?'duel om de top':'spannend duel'),
  tekst:k.uitleg+' '+wanneer(k.w.t)+' om '+H().tijd(new Date(k.w.t))+', '+(thuis(k.w)?'thuis':'uit')+' tegen '+teg(k.w)+'.',w:k.w,team:k.w.team,g:74});
 // 4. uit de stand en het seizoen: hiervan staat elke dag een ander bericht vooraan
 oudW.sort((a,b)=>b.g-a.g).slice(0,3).forEach(r);
 const teams=Object.keys(per).sort(),eerst=S?teams.filter(t=>{const p=plek(S,t);return p&&p.plek===1;}):[];
 teams.forEach(t=>{const l=per[t].filter(w=>!H().isBeker(w)),N=teamNaam(t),p=S&&plek(S,t),n=reeks(t);if(l.length<4)return;
  const v=l.reduce((s,w)=>s+score(w)[0],0),st=l.reduce((s,w)=>s+score(w)[1],0);
  if(st<=2)r({id:'sets-'+t,groot:v+'-'+st,kicker:'Dit seizoen',kop:N+' verloor '+(st?'pas '+tel(st)+(st===1?' set':' sets'):'nog geen set'),tekst:hfd(tel(l.length))+' wedstrijden gespeeld en '+v+' sets gewonnen.'+straks(t),team:t});
  else if(p&&p.plek===1){const b=p.T.rij.find(x=>+x[0]===2),d=b?p.rij[3]-b[3]:0;r({id:'top-'+t,groot:1,kicker:'Uit de stand',kop:N+' staat bovenaan',tekst:punten(+p.rij[3])+(b&&d>=0?(d?', '+d+' meer dan ':', evenveel als ')+'nummer twee '+b[1]:'')+'.'+straks(t),team:t});}
  else if(p&&p.plek===2){const b=p.T.rij.find(x=>+x[0]===1),d=b?b[3]-p.rij[3]:99;if(d>=0&&d<=5)r({id:'jacht-'+t,groot:2,kicker:'Uit de stand',kop:N+' jaagt op de eerste plek',tekst:(d>0?'Nog '+punten(d)+' achter ':'Evenveel punten als ')+b[1]+'.'+straks(t),team:t});}
  else if(n>=3)r({id:'reeks-'+t,groot:n+'x',kicker:'In vorm',kop:N+' won '+(n===l.length?'alles tot nu toe':'de laatste '+tel(n)),tekst:'De laatste winst was tegen '+teg(l[l.length-1])+', met '+score(l[l.length-1]).join('-')+'.'+straks(t),team:t});});
 if(eerst.length>1)r({id:'eersten',groot:eerst.length,kicker:'Uit de standen',kop:hfd(tel(eerst.length))+' teams staan eerste',tekst:lijst(eerst.map(teamNaam))+' staan bovenaan in hun poule.'});
 const th=comp.filter(w=>u(w)==='win'&&club.setsVan(w).length>=5).map(w=>{const s=club.setsVan(w);return {w,s,d:Math.abs(s.reduce((q,x)=>q+x[0]-x[1],0)),l:s[s.length-1]};}).filter(x=>x.l[0]>x.l[1]).sort((a,b)=>(a.l[0]-a.l[1])-(b.l[0]-b.l[1])||a.d-b.d||b.w.t-a.w.t)[0];
 if(th)r({id:'thriller',groot:th.l.join('-'),kicker:'Spannendste zege van het seizoen',kop:teamNaam(th.w.team)+' won de vijfde set met '+th.l.join('-'),tekst:wanneer(th.w.t)+', '+(thuis(th.w)?'thuis':'uit')+' tegen '+teg(th.w)+'. De sets: '+th.s.map(x=>x.join('-')).join(', ')+'.',w:th.w,team:th.w.team});
 const Z=club.seizoenTeller(D,S);if(Z&&Z.winst>=10)r({id:'teller',groot:Z.winst,kicker:'Heel VV Woudenberg',kop:'Al '+Z.winst+' keer gewonnen',tekst:'Van de '+Z.n+' wedstrijden dit seizoen. Samen wonnen we '+Z.sets.toLocaleString('nl-NL')+' sets'+(Z.metSets?' en scoorden we '+Z.punten.toLocaleString('nl-NL')+' punten':'')+'.'});
 const e=volg(),wacht=e?Math.round((Date.parse(H().dagKey(new Date(e.t)))-Date.parse(H().dagKey(new Date(nu))))/DAG):0;
 if(wacht>=4){const T=[...new Set(D.p.filter(w=>telt(w)&&H().dagKey(new Date(w.t))===H().dagKey(new Date(e.t))).map(w=>teamNaam(w.team)))];
  r({id:'aftellen',groot:wacht,kicker:'Aftellen',kop:'Nog '+tel(wacht)+' dagen tot we weer spelen',tekst:wanneer(e.t)+' '+(T.length===1?'begint '+T[0]:'beginnen '+lijst(T.length>5?T.slice(0,4).concat((T.length-4)+' andere teams'):T))+'.',w:e});}
 const dg=Math.floor(Date.parse(H().dagKey(new Date(nu)))/DAG),m=R.length;
 R.forEach((x,i)=>{x.g=50-((dg-i)%m+m)%m/m*10;op(x,3);}); // elke dag een ander vooraan, dat van gisteren zakt; je eigen teams iets hoger
 L.forEach(x=>{const f=FOTO[x.team];x.foto=f&&f.bij.test(x.id)?f.src:'';});
 return L.sort((a,b)=>b.g-a.g||(a.id<b.id?-1:1));
}

// ---- vorige bezoek (alleen op dit toestel) ----
// Kom je binnen een half uur terug, dan is het nog hetzelfde bezoek en blijft staan wat nieuw was.
let bezoek=null,gezien=0;
function start(nu){const M=VVW.get(K,null)||{},zelfde=nu-(+M.t||0)<30*60e3;bezoek=zelfde?{t:+M.v||0,p:M.vp||{}}:{t:+M.t||0,p:M.p||{}};}
function onthoud(nu,E,S){const p={};E.forEach(t=>{const x=plek(S,t);if(x)p[t]=x.plek;});gezien=nu;VVW.put(K,{t:nu,p,v:bezoek.t,vp:bezoek.p});}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&gezien&&Date.now()-gezien>30*60e3)bezoek=null;});

// teams waar je bij hoort: favorieten, je team bij Mijn, je aanmeldingen en de teams die je traint
function mijnTeams(){
 const L=[].concat(VVW.get('vvw.favteams',[]),VVW.lsGet('vvw.spelerteam','')||[],VVW.get('vvw.teams.toegewezen',[]));
 try{vvwSpelers.mijnAanm().forEach(a=>{if(a.status==='ok')L.push(a.team);});}catch(e){}
 return L.filter((t,i)=>typeof t==='string'&&t&&L.indexOf(t)===i&&!C().mini(t)&&!H().extraTeam(t));
}

// korte regels onder het grote bericht: {nieuw,titel,sub,rechts,w?,team?}
function regels(D,S,nu,V,E,vorig){
 const u=C().uitkomst,L=[],sinds=Math.max(vorig.t,nu-14*DAG),heeft=x=>vorig.t>0&&x>sinds;
 const uitslag=w=>{const r=u(w),s=score(w);return {k:H().liveKey(w),nieuw:heeft(w.t+2*3600e3),titel:teamNaam(w.team)+(r==='win'?' wint van ':r==='verlies'?' verliest van ':' speelt gelijk tegen ')+teg(w),sub:wanneer(w.t)+', '+(thuis(w)?'thuis':'uit'),rechts:s.join('-'),w};};
 const rec=D.u.filter(w=>telt(w)&&u(w)&&w.t<=nu&&w.t>Math.min(nu-7*DAG,sinds)).sort((a,b)=>b.t-a.t);
 const kop=V[0]&&V[0].w?H().liveKey(V[0].w):'',vrij=w=>H().liveKey(w)!==kop;
 E.forEach(t=>{const p=plek(S,t),o=vorig.p[t];if(p&&o&&o!==p.plek)L.push({nieuw:true,titel:teamNaam(t)+(p.plek<o?' stijgt naar plek ':' staat nu op plek ')+p.plek,sub:'Bij je vorige bezoek was dat plek '+o,rechts:'',team:t});});
 rec.filter(w=>E.includes(w.team)&&vrij(w)).slice(0,2).forEach(w=>L.push(uitslag(w)));
 rec.filter(w=>!E.includes(w.team)&&vrij(w)&&heeft(w.t+2*3600e3)).sort((a,b)=>(u(b)==='win')-(u(a)==='win')||b.t-a.t).slice(0,3).forEach(w=>L.push(uitslag(w)));
 const al=new Set(L.map(x=>x.k).concat(kop)),opT=new Set([V[0]&&V[0].team].filter(Boolean));
 V.slice(1).forEach(x=>{if(L.length>=3||(x.w&&al.has(H().liveKey(x.w)))||(x.team&&opT.has(x.team)))return;if(x.team)opT.add(x.team);L.push(x.w&&x.w.sa!=null?Object.assign(uitslag(x.w),{nieuw:false}):{titel:x.kop,sub:x.kicker,rechts:'',w:x.w,team:x.team});});
 return L.slice(0,4);
}

function blok(D,S,LIVE){
 if(!D||!H())return '';const nu=Date.now();if(!bezoek)start(nu);
 const E=mijnTeams(),V=verhalen(D,S,nu,LIVE,E),v=V[0];if(!v)return '';
 const R=regels(D,S,nu,V,E,bezoek);if(S)onthoud(nu,E,S);
 const doel=x=>x.w?' data-cw="'+esc(H().liveKey(x.w))+'"':x.team?' data-nwt="'+esc(x.team)+'"':'';
 const Z=C().seizoenTeller(D,S);
 return '<section class="card nw" aria-label="Clubnieuws"><div class="nw-g'+(v.foto?' nw-feest':'')+'">'+beeld(v)+'<div class="nw-t"><span class="nw-k">'+(v.id==='live'?'<i class="hm-puls" aria-hidden="true"></i>':'')+esc(v.kicker)+'</span><h3>'+esc(v.kop)+'</h3><p>'+esc(v.tekst).replace(/\d+-\d+/g,'<span class="nw-s">$&</span>')+'</p>'
  +(doel(v)?'<button type="button" class="nw-b"'+doel(v)+'>'+(v.w?'Naar de wedstrijd':'Programma en stand')+'</button>':'')+'</div></div>'
  +(R.length?'<h4>'+(R.some(x=>x.nieuw)?'Sinds je vorige bezoek':R[0].w&&E.includes(R[0].w.team)?'Voor jou':'Ook in de club')+'</h4><ul>'+R.map(x=>{const d=doel(x),in_='<span><b>'+(x.nieuw?'<i class="nw-n"><span class="nw-sr">Nieuw: </span></i>':'')+esc(x.titel)+'</b><small>'+esc(x.sub)+'</small></span>'+(x.rechts?'<em>'+esc(x.rechts)+'</em>':'');
    return '<li>'+(d?'<button type="button"'+d+'>'+in_+'<i class="nw-p" aria-hidden="true">&#8250;</i></button>':'<div>'+in_+'</div>')+'</li>';}).join('')+'</ul>':'')
  +(Z?'<p class="nw-z">Dit seizoen: '+Z.winst+' van de '+Z.n+' wedstrijden gewonnen'+(Z.kamp&&Z.kamp.length?', '+tel(Z.kamp.length)+(Z.kamp.length===1?' team':' teams')+' bovenaan':'')+'. Zonder de mini’s.</p>':'')
  +C().histKnop('Eerdere seizoenen en kampioenen')+'</section>';
}
// tik op een team: programma en stand van dat team op Home
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nwt]');if(!b)return;
 H().kiesTeam(b.dataset.nwt);const d=document.querySelector('#v_home [data-blok="wedstrijden"]');if(d)d.scrollIntoView({block:'start'});});
// de ene regel op de nieuwe Home (home2.js)
function kort(D,S,LIVE){if(!D||!H())return null;const v=verhalen(D,S,Date.now(),LIVE,mijnTeams())[0];return v?{groot:v.groot==null?'':v.groot,kop:v.kop}:null;}
window.vvwNieuws={blok,kort,verhalen,regels,teamNaam};
})();
