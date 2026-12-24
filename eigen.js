// eigen.js – eigen oefeningen maken in een training (Mini's én Jeugd & Senioren), dec. 2026.
// Snel: titel, minuten en blok zijn genoeg; de rest is optioneel. Begin leeg, met een kant-en-klare opstelling,
// of met "Eigen versie" vanaf een bestaande oefening (tekst en, bij Jeugd & Senioren, de animatie gaan mee).
// Opstelling: spelers, tegenstanders, spelverdeler, trainer en pionnen neerzetten en slepen; bij "Eindstand" sleep je
// waar ze naartoe lopen; bij "Bal" tik je de baan van de bal (tik op een speler = de bal gaat naar die speler).
// Opslag: localStorage 'vvw.eigen' (op dit apparaat) en, als de trainer is ingelogd, in het account (account.js, veld eigen).
// Jeugd & Senioren: een eigen oefening staat in window.SEN met eigen:true, dus 2D, 3D, printen en bewaren werken zoals altijd;
// de app kiest hem niet zelf bij "Nieuwe training", alleen via "Kies zelf" of als jij hem in een blok zet.
// Mini's: een eigen oefening is een array zoals in app.js D, met .eigen = de oefening; de animatie tekent eigen.js zelf.
(function(){
'use strict';
const KEY='vvw.eigen',MAX=100,RE_ID=/^e[0-9a-z]{5}$/;
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(o=>o&&RE_ID.test(o.id)):[];}catch(e){return [];}};
const put=L=>{try{localStorage.setItem(KEY,JSON.stringify(L.slice(0,MAX)));return true;}catch(e){return false;}};
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const nieuwId=()=>{let id;const L=get();do{id='e'+Array.from({length:5},()=>'0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random()*36)]).join('');}while(L.some(o=>o.id===id));return id;};

// ---------- vaste lijsten ----------
const SBLOK=['wu','insp','tech','spel','zes','eind'],SBNAAM=['Warming-up','Inspelen','Techniek','Spelsituatie','6 tegen 6','Wedstrijdvorm'];
const STHEMA={warming:'Warming-up',inspelen:'Inspelen',sideout:'5-1 side-out',service:'Service en pass',aanval:'Aanval',blok:'Blok en blokverdediging',verdediging:'Veldverdediging',transitie:'Transitie'};
const MBNAAM=['Warming-up','Kern 1','Kern 2','Eindspel'];
const MLL={aanvallen:'Aanvallen',blokkeren:'Blokkeren',bovenhands:'Bovenhands spelen',onderarms:'Onderarms spelen',serveren:'Serveren',verdedigen:'Verdedigen',tactiek_ind:'Tactiek individueel',tactiek_team:'Tactiek team',warming:'Warming-up / fysiek'};
const SOORT={A:{n:'Speler',k:'#ffcc00',pre:'A'},SV:{n:'Spelverdeler',k:'#c084fc',pre:'SV'},O:{n:'Tegenstander',k:'#f87171',pre:'O'},T:{n:'Trainer',k:'#2dd4bf',pre:'T'},PN:{n:'Pion',k:'#fb923c',pre:'PN'}};
const isPion=p=>/^PN\d*$/.test(p[0]);
const isTrainer=p=>p[1]==='#2dd4bf';
// materiaal (pion, kast, mat, hoepel, doelvak, ...): zelfde namen als senioren-obj.js, zie teken.js
const isMat=p=>window.vvwTeken?window.vvwTeken.isMat(p):isPion(p);

// ---------- opstellingen om mee te beginnen (veld 560x680, net op y=340, eigen veld onder) ----------
const st=(x,y)=>[[x,y],[x,y],[x,y],[x,y]];
const loop=(a,b)=>[a,lerp(a,b,1/3),lerp(a,b,2/3),b];
function lerp(a,b,t){return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t)];}
const SJ={
 leeg:{n:'Leeg veld',p:[],bal:[]},
 tweetal:{n:'Tweetal over het net',p:[['A1','#ffcc00',st(280,500)],['O1','#f87171',st(280,180)]],bal:[[280,500],[280,180],[280,500],[280,180],[280,500]]},
 aangever:{n:'Trainer gooit aan, rij erachter',p:[['T','#2dd4bf',st(280,250)],['A1','#ffcc00',loop([280,560],[280,480])],['A2','#ffcc00',st(200,600)],['A3','#ffcc00',st(160,600)]],bal:[[280,250],[280,480],[300,390],[300,390],[300,390]]},
 drietal:{n:'Drietal: pass, set, aanval',p:[['A1','#ffcc00',st(200,520)],['SV','#c084fc',st(330,380)],['A2','#ffcc00',loop([150,450],[160,375])],['T','#2dd4bf',st(280,150)]],bal:[[280,150],[200,520],[330,380],[160,375],[300,140]]},
 tweetegentwee:{n:'2 tegen 2',p:[['A1','#ffcc00',st(220,480)],['A2','#ffcc00',st(340,540)],['O1','#f87171',st(220,160)],['O2','#f87171',st(340,220)]],bal:[[340,540],[220,160],[340,220],[220,480],[340,540]]},
 passrij:{n:'Pass-rij (3 + SV)',p:[['T','#2dd4bf',st(280,100)],['A1','#ffcc00',st(180,530)],['A2','#ffcc00',st(280,530)],['A3','#ffcc00',st(380,530)],['SV','#c084fc',st(320,380)]],bal:[[280,100],[280,530],[320,380],[180,380],[280,100]]},
 aanval4:{n:'Aanval pos. 4 + blok',sen:1,p:[['SV','#c084fc',st(320,385)],['A1','#ffcc00',loop([150,480],[155,365])],['O1','#f87171',st(160,310)],['O2','#f87171',st(280,150)]],bal:[[280,520],[320,385],[155,365],[280,150],[280,520]]},
 servdoel:{n:'Serveren op doel',p:[['A1','#ffcc00',st(280,625)],['ZN1','#fb923c',st(190,145)]],bal:[[280,625],[190,145],[280,625],[190,145],[280,625]]},
 zes:{n:'6 tegen 6',sen:1,p:[['A1','#ffcc00',st(395,560)],['A2','#ffcc00',st(395,412)],['A3','#ffcc00',st(280,412)],['A4','#ffcc00',st(165,412)],['A5','#ffcc00',st(165,560)],['A6','#ffcc00',st(280,560)],
  ['O1','#f87171',st(165,120)],['O2','#f87171',st(165,268)],['O3','#f87171',st(280,268)],['O4','#f87171',st(395,268)],['O5','#f87171',st(395,120)],['O6','#f87171',st(280,120)]],bal:[[165,40],[280,560],[300,390],[165,412],[300,150]]}
};

// ---------- tekenen ----------
const K=()=>window.S2D;
// minivelden zijn kleiner: zelfde net, smaller en korter veld
function veld(mini){const S=K();if(!mini||!S)return S?S.court560():'';
 const c=S.K;return '<rect width="560" height="680" fill="'+c.apron+'"/><rect x="150" y="100" width="260" height="480" fill="'+c.court+'"/><rect x="150" y="100" width="260" height="480" fill="none" stroke="#fff" stroke-width="3"/>'
  +S.net(126,434,340,6)+'<text x="280" y="88" text-anchor="middle" fill="#fff" fill-opacity=".6" font-size="14" font-weight="700">miniveld</text>';}
const pion=(x,y)=>'<path d="M'+(x-10)+' '+(y+9)+'L'+x+' '+(y-13)+'L'+(x+10)+' '+(y+9)+'Z" fill="#fb923c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
const pad5=b=>{b=(b||[]).slice(0,5);if(!b.length)return [];while(b.length<5)b.push(b[b.length-1]);return b;};
// animatie (zelfde tijden als Jeugd & Senioren: stappen op 0, .15, .3, .45 en .6 van 9 seconden)
// d3: de mini-animatie in de training ook in 3D (3d.js zoekt svg.eig3 en haalt de oefening op via data-eid)
const EIG3=window.__eig3=window.__eig3||{};let eig3n=0;
function animSvg(o,mini,d3){
 const S=K();if(!S)return '';
 // langere oefening (meer dan 5 stappen): zelfde tijdlijn als Jeugd & Senioren (senioren-app.js tijden())
 const LT=Math.max(7,...(o.p||[]).map(p=>Array.isArray(p[2])?p[2].length:0)),TL=LT>7&&window.senTijd?window.senTijd({p:o.p}):null;
 const D=TL?TL.D:9,an=(n,v,kt)=>'<animate attributeName="'+n+'" values="'+v+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>';
 // 4 posities (oud): heen en terug; 7 posities (tekenbord): stap 1 t/m 5 en dan stil tot het opnieuw begint
 const KT=TL?TL.kt.join(';'):'0;0.15;0.3;0.45;0.6;0.82;0.96;1',KB='0;0.15;0.3;0.45;0.6;0.7;0.96;1';
 let id3='';if(d3&&mini){id3='e'+(++eig3n);EIG3[id3]=o;if(eig3n%200===0)Object.keys(EIG3).slice(0,100).forEach(k=>delete EIG3[k]);}
 let s='<svg viewBox="0 0 560 680" class="eigv'+(id3?' eig3':'')+'"'+(id3?' data-eid="'+id3+'" data-d="'+D+'"':'')+' role="img" aria-label="Animatie: '+esc(o.t)+'">'+veld(mini);
 const mk='em'+Math.random().toString(36).slice(2,7);
 s+='<defs><marker id="'+mk+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fff"/></marker></defs>';
 const TK=window.vvwTeken;
 (o.p||[]).filter(isMat).forEach(p=>{const v=p[2][0];s+=TK?TK.matSvg(TK.soortMat(p),v[0],v[1]):pion(v[0],v[1]);});
 const sp=(o.p||[]).filter(p=>!isMat(p));
 sp.forEach(p=>{const lr=o.lr&&o.lr[p[0]],q0=lr&&p[2].length>=7?p[2].reduce((A,v,i)=>A.concat(i&&Array.isArray(lr[i])&&TK?TK.gladVia(p[2][i-1],lr[i],v):[],[v]),[]):p[2],q=q0.filter((v,i,a)=>!i||Math.hypot(v[0]-a[i-1][0],v[1]-a[i-1][1])>=4);if(q.length<2||Math.hypot(q[q.length-1][0]-q[0][0],q[q.length-1][1]-q[0][1])<8&&q.length<3)return;
  s+='<polyline points="'+q.map(v=>v.join(',')).join(' ')+'" fill="none" stroke="'+S.bright(p[1])+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".7" marker-end="url(#'+mk+')"/>';});
 const six=(o.bal||[]).length>=6,b=six?o.bal.slice():pad5(o.bal);
 for(let k=1;k<b.length;k++){const a=b[k-1],c=b[k];if(Math.hypot(c[0]-a[0],c[1]-a[1])<6)continue;
  const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2-Math.min(40,Math.hypot(c[0]-a[0],c[1]-a[1])*.18);
  s+='<path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+c[0]+' '+c[1]+'" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 6" opacity=".75" marker-end="url(#'+mk+')"/><text x="'+mx+'" y="'+(my-6)+'" text-anchor="middle" font-size="15" font-weight="900" fill="#ffd60a" stroke="#1d1d1b" stroke-width="4" paint-order="stroke">'+k+'</text>';}
 if(TK&&o.tx)s+=TK.txSvg(o.tx);
 sp.forEach(p=>{const q=p[2],vs0=q.length>=7?[...q,q[q.length-1]]:[q[0],q[1],q[2],q[3],q[3],q[3],q[0],q[0]],R=o.lr&&o.lr[p[0]]&&q.length>=7&&TK?TK.route(vs0,KT.split(';').map(Number),o.lr[p[0]]):null,vs=R?R.v:vs0,kp=R?R.t.map(x=>+x.toFixed(4)).join(';'):KT,vx=vs.map(v=>v[0]).join(';'),vy=vs.map(v=>v[1]).join(';'),ty=S.tdy(p[0],17,11);
  s+='<g>'+S.tok(q[0][0],q[0][1],p[0],p[1],17,{fs:11,a:an('cx',vx,kp)+an('cy',vy,kp),ta:an('x',vx,kp)+an('y',vs.map(v=>v[1]+ty).join(';'),kp)})+'</g>';});
 if(b.length&&!b.every(v=>v[0]===b[0][0]&&v[1]===b[0][1])){const bs=six?[...b,b[b.length-1],b[b.length-1]]:[...b,b[4],b[0],b[0]];
  s+=S.ball(b[0][0],b[0][1],9,an('cx',bs.map(v=>v[0]).join(';'),six?KT:KB)+an('cy',bs.map(v=>v[1]).join(';'),six?KT:KB));}
 else if(b.length)s+=S.ball(b[0][0]+12,b[0][1]-12,9);
 // extra ballen uit het tekenbord (o.eb): 7 plekken op de spelertijden
 (Array.isArray(o.eb)?o.eb:[]).forEach(t=>{const vs=[...t,t[t.length-1]];s+=S.ball(t[0][0],t[0][1],8,an('cx',vs.map(v=>v[0]).join(';'),KT)+an('cy',vs.map(v=>v[1]).join(';'),KT));});
 return s+'</svg>';
}
window.eigenSvg=(o,mini,d3)=>animSvg(o,mini,d3);

// ---------- register: Jeugd & Senioren (window.SEN) en Mini's ----------
// alleen aandachtspunten die de trainer zelf schreef: wat bij 'Eigen versie' ongemerkt van het origineel is meegekomen, niet tonen
function eigenAa(o){const a=Array.isArray(o.aandacht)?o.aandacht.slice():[];if(!o.van||!a.length)return a;const d=(window.SEN||[]).find(x=>x.id===o.van&&!x.eigen&&!x.club),x=(window.VWX||{})[o.van];
 const org=new Set(((d&&d.aandacht)||(x&&x.a)||[]).map(v=>Array.isArray(v)?v.join(': '):String(v)));return a.filter(v=>!org.has(v));}
function senObj(o){const p=o.p||[],geenTek=!p.some(q=>!isMat(q)),need=Math.max(1,p.filter(q=>!isTrainer(q)&&!isMat(q)).length);
 let bal=(o.bal||[]).length>=6?o.bal.map(v=>v.slice()):pad5(o.bal);if(!bal.length){const f=p.find(q=>!isMat(q));const v=f?f[2][0]:[280,500];bal=[v,v,v,v,v];}
 return {id:o.id,t:o.t,blok:o.blok,thema:o.thema&&o.thema.length?o.thema.slice():['inspelen'],th:Array.isArray(o.th)?o.th.slice():[],min:o.min,opzet:o.opzet||'',doel:'',stappen:o.stappen||[],aandacht:eigenAa(o),variatie:'',geenTek,
  p:p.map(q=>[q[0],q[1],q[2].map(v=>v.slice())]),bal,need,tx:Array.isArray(o.tx)?o.tx.map(v=>v.slice()):undefined,eb:Array.isArray(o.eb)&&o.eb.length?o.eb.map(t=>t.map(v=>v.slice())):undefined,lr:o.lr&&typeof o.lr==='object'?JSON.parse(JSON.stringify(o.lr)):undefined,dna:o.door&&o.dna>=1&&o.dna<=30?o.dna:undefined,door:o.door&&((Array.isArray(o.nd)&&o.nd.length)||(Array.isArray(o.vo)&&o.vo.length>1))?doorKeten(o):undefined,eigen:!o.club,club:!!o.club,door_naam:o.door_naam||'',vast:!o.door,ns:laatsteSlot(o,bal)};}
// volgorde van doordraaien: zelf gekozen (o.vo) eerst, dan de rest; zonder trainer, tegenstanders, materiaal en wie blijft staan (o.nd)
function doorKeten(o){const nd=Array.isArray(o.nd)?o.nd:[],ok=(o.p||[]).filter(q=>!isTrainer(q)&&!isMat(q)&&q[1]!=='#f87171'&&!nd.includes(q[0])).map(q=>q[0]),vo=(Array.isArray(o.vo)?o.vo:[]).filter(n=>ok.includes(n));return vo.concat(ok.filter(n=>!vo.includes(n)));}
// laatste tijdslot waarin er iets gebeurt (spelers, bal, extra ballen, doordraaien): dan wordt de animatie korter (senioren-app.js tijden())
function laatsteSlot(o,bal){const p=(o.p||[]).filter(q=>q[2]&&q[2].length>=7);if(!p.length||(bal||[]).length<6&&(o.bal||[]).length>1)return undefined;const L=Math.max(...p.map(q=>q[2].length)),NF=L-2;
 const ver=(a,b)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])>2;let N=0;
 for(let t=1;t<=NF;t++){if(p.some(q=>ver(q[2][t],q[2][t-1]))||ver(bal[t],bal[t-1])||(o.eb||[]).some(e=>ver(e[t],e[t-1])))N=t;}
 if(o.door&&o.dna>=1&&o.dna<NF)N=Math.max(N,o.dna+1);else if(o.door)N=NF;
 return N>=1&&N<NF?N:undefined;}
// clubbibliotheek: door de beheerder goedgekeurde oefeningen van andere trainers (id c + 5 tekens), kopie in localStorage 'vvw.club'
const CKEY='vvw.club';
const getClub=()=>{try{const v=JSON.parse(localStorage.getItem(CKEY)||'[]');return Array.isArray(v)?v.filter(o=>o&&/^c[0-9a-z]{5}$/.test(o.id)):[];}catch(e){return [];}};
const alle=()=>get().concat(getClub());
const MINI=new Map();
function miniArr(o){let a=MINI.get(o.id);if(!a){a=[];MINI.set(o.id,a);}
 a.length=0;a.push(o.lvl||0,o.t,o.min,o.id,'eigen-'+o.id,o.ll||'warming');a.eigen=o;a.club=!!o.club;return a;}
function sync(){
 const L=alle(),SEN=window.SEN;
 if(Array.isArray(SEN)){for(let i=SEN.length-1;i>=0;i--)if(SEN[i]&&(SEN[i].eigen||SEN[i].club))SEN.splice(i,1);
  L.filter(o=>o.soort==='sen').forEach(o=>{const d=senObj(o);SEN.push(d);if(window.senReg)window.senReg(d);});}
 const ids=new Set(L.filter(o=>o.soort==='mini').map(o=>o.id));[...MINI.keys()].forEach(id=>{if(!ids.has(id))MINI.delete(id);});
 L.filter(o=>o.soort==='mini').forEach(miniArr);
}
window.eigenSync=sync;
// voor app.js (Mini's)
window.eigenMini=id=>{if(!MINI.has(id)){const o=alle().find(x=>x.id===id&&x.soort==='mini');if(o)miniArr(o);}return MINI.get(id)||null;};
window.eigenMinis=lvl=>alle().filter(o=>o.soort==='mini'&&(!o.lvl||o.lvl===lvl)).map(o=>window.eigenMini(o.id));
window.eigenMiniX=a=>{const o=a&&a.eigen;if(!o)return null;return {i:o.opzet||'',b:[],u:o.stappen||[],a:eigenAa(o),m:[],h:[]};};

// ---------- het venster ----------
let E=null; // {o, ctx:{soort,b,i}, fase, sel, nieuw}
const CSS=`
dialog#eigDlg{border:0;border-radius:14px;padding:0;width:min(980px,96vw);max-height:94vh;background:var(--card);color:var(--ink);box-shadow:0 20px 60px rgba(0,0,0,.35)}
dialog#eigDlg::backdrop{background:rgba(0,0,0,.5)}
#eigDlg .eh{position:sticky;top:0;z-index:2;background:var(--card);border-bottom:1px solid var(--line);padding:12px 16px;display:flex;align-items:center;gap:10px}
#eigDlg .eh h2{flex:1;margin:0;font:800 19px var(--disp)}
#eigDlg .eb{padding:12px 16px 16px;display:grid;gap:16px;grid-template-columns:1fr}
@media(min-width:860px){#eigDlg .eb{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}#eigDlg .ev{position:sticky;top:64px}#eigDlg .ev svg{max-width:min(100%,calc((94vh - 410px) * 560 / 680))!important}}
#eigDlg label.t{display:block;font-weight:700;font-size:13.5px;margin:12px 0 4px}
#eigDlg input[type=text],#eigDlg textarea,#eigDlg select{width:100%;box-sizing:border-box;font:inherit;border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--card);color:var(--ink)}
#eigDlg textarea{min-height:64px;resize:vertical}
#eigDlg .rw{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#eigDlg .rw button{padding:6px 10px;font-size:13px}
#eigDlg .rw button.on{background:var(--acc);color:#1d1d1b;border-color:var(--acc);font-weight:700}
#eigDlg .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#eigDlg .chk{display:inline-flex;align-items:center;gap:5px;font-size:13px;border:1px solid var(--line);border-radius:999px;padding:4px 10px;margin:0 4px 4px 0;cursor:pointer}
#eigDlg .chk input{margin:0}
#eigDlg .sug{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
#eigDlg .sug button{font-size:12px;padding:4px 8px;border-radius:999px;background:none;text-align:left}
#eigDlg .ev svg{width:100%;max-width:min(100%,calc(62vh * 560 / 680));height:auto;max-height:none!important;margin:0 auto;background:none;display:block;border-radius:10px;touch-action:none;user-select:none;-webkit-user-select:none}
#eigDlg .ev .hint{font-size:12.5px;color:var(--mut);margin:6px 0}
#eigDlg .ef{position:sticky;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:10px 16px;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
#eigDlg .ef .egok{width:auto;margin:0;background:#1d1d1b;color:var(--acc);border:0;border-radius:10px;font-weight:800;padding:10px 18px}
#eigDlg .ef .weg{margin-right:auto;color:#d14343}
#eigDlg .fase{flex-wrap:nowrap}#eigDlg .fase button{flex:1;padding:7px 4px;white-space:nowrap}
@media(max-width:600px){#eigDlg .ef{padding:8px 12px;flex-wrap:nowrap}#eigDlg .ef button{padding:9px 10px;font-size:13.5px}}
#eigDlg .note{font-size:12.5px;color:var(--mut);margin:4px 0}
dialog#eigDlg.simpel{width:min(640px,96vw)}
#eigDlg .es{padding:6px 18px 18px}
#eigDlg .es label.t{font-size:16px;margin:18px 0 8px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
#eigDlg .es label.t .note{font-weight:400;font-size:13px;flex-basis:100%;margin:0 0 0 34px}
#eigDlg .es .nr{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--acc);color:#1d1d1b;font-size:14px;flex:none}
#eigDlg .es input[type=text],#eigDlg .es textarea{font-size:16px;padding:11px 12px}
#eigDlg .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:7px}
#eigDlg .tile{display:flex;flex-direction:column;align-items:stretch;gap:5px;padding:5px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-align:center;font-size:12.5px;line-height:1.2;cursor:pointer}
#eigDlg .tile.on{background:var(--card);color:var(--ink);border-color:var(--acc);box-shadow:0 0 0 3px rgba(255,209,0,.35);font-weight:700}
#eigDlg .tile svg{width:100%;height:auto;max-height:none;aspect-ratio:560/680;border-radius:8px;pointer-events:none}
#eigDlg .tile .tleeg{aspect-ratio:560/680;display:grid;place-items:center;border-radius:8px;background:var(--chip);color:var(--mut);font-size:22px;font-weight:700;padding:4px}
#eigDlg .tile .tleeg:not(:empty){font-size:13px}
#eigDlg .es .rw button{padding:9px 14px;font-size:14px}
#eigDlg .meer{display:block;width:100%;margin-top:20px;text-align:left;background:none;border:1px dashed var(--line);border-radius:12px;padding:12px 14px;font-weight:700}
#eigDlg .meer span{display:block;font-weight:400;font-size:12.5px;color:var(--mut)}
#eigDlg.simpel .ef .egok{flex:1;padding:14px 18px;font-size:16px}
.chip.eig{background:var(--acc)!important;color:#1d1d1b!important;font-weight:700}
.eigv{background:#2b303b!important}
.chip.clb{background:#0089fe!important;color:#fff!important;font-weight:700}
#eigDlg .egclub{margin:0 16px 10px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--chip)}
#eigDlg .egclub .egok{background:#1d1d1b;color:var(--acc);border:0;border-radius:10px;font-weight:800;padding:9px 14px}
#eigDlg .egclub input{font:inherit;border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--card);color:var(--ink)}
dialog#eigDlg.bord{width:min(1500px,97vw);max-height:98vh}
@media(max-width:859px){dialog#eigDlg.bord{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;border-radius:0}
 #eigDlg.bord[open]{display:flex;flex-direction:column}#eigDlg.bord .eh{flex:none;padding:8px 12px}#eigDlg.bord .eh h2{font-size:17px}
 #eigDlg.bord #eg_bord{flex:1 1 auto;min-height:0;overflow:auto}}
#eigDlg.bord .eh .egok{background:#1d1d1b;color:var(--acc);border:0;border-radius:10px;font-weight:800;padding:9px 18px}
#eigDlg .egtk{display:block;width:100%;margin-top:8px;padding:12px;border-radius:12px;font-weight:800;background:var(--acc);color:#1d1d1b;border-color:var(--acc)}
#eigDlg .egleeg{aspect-ratio:560/680;max-width:260px;margin:0 auto;display:grid;place-items:center;border-radius:10px;background:var(--chip);color:var(--mut);font-weight:700}
#eigDlg .egcon{margin:10px 16px 0;padding:10px 12px;border:1px solid var(--acc);border-radius:12px;background:var(--chip);display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px}
#eigDlg .egcon span{flex:1;min-width:180px}
#eigDlg .egcon .egok{background:var(--acc);color:#1d1d1b;border:0;border-radius:8px;font-weight:700;padding:6px 12px}
#eigDlg .egcon button{padding:6px 10px;border-radius:8px;font-size:13px}
.pkeig{display:block;width:100%;margin:0 0 6px;border-style:dashed!important;font-weight:700}
`;
function css(){if($('eig_css'))return;const st=document.createElement('style');st.id='eig_css';st.textContent=CSS;document.head.appendChild(st);}
function ensure(){
 if($('eigDlg'))return;css();
 const d=document.createElement('dialog');d.id='eigDlg';d.setAttribute('aria-label','Eigen oefening');document.body.appendChild(d);
 d.addEventListener('close',()=>{E=null;d.innerHTML='';d.classList.remove('bord');if(window.vvwTeken)window.vvwTeken.sluit();});
}
const lines=v=>String(v||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,12);
const kort=(s,n)=>String(s||'').trim().slice(0,n);
const CON_KEY='vvw.eigen.concept';
function conceptLees(soort){try{const c=JSON.parse(localStorage.getItem(CON_KEY)||'null');if(!c||!c.o||c.soort!==soort)return null;if(Date.now()-(c.tijd||0)>7*864e5){localStorage.removeItem(CON_KEY);return null;}return c;}catch(e){return null;}}
function conceptBewaar(){if(!E||!E.nieuw||E.ctx.data)return;const o=E.o;if(!o.t&&!o.opzet&&!(o.stappen||[]).length&&!(o.p||[]).length)return;
 try{localStorage.setItem(CON_KEY,JSON.stringify({soort:E.soort,o,tijd:Date.now()}));}catch(e){}}
function conceptWis(){try{localStorage.removeItem(CON_KEY);}catch(e){}}

// eigen.open({soort:'sen'|'mini', b, i, id (bewerken), van (id van een bestaande oefening als sjabloon)})
function open(ctx){
 ensure();if(window.vvwHulp)window.vvwHulp.reset();ctx=ctx||{};const soort=ctx.soort==='mini'?'mini':'sen';let o=null,nieuw=true;
 if(ctx.id){o=get().find(x=>x.id===ctx.id);if(o){o=JSON.parse(JSON.stringify(o));o.aandacht=eigenAa(o);o.doel='';nieuw=false;}}
 if(!o&&ctx.data){o=ctx.data;o.id='';o.soort=soort;}
 if(!o){o={id:'',soort,t:'',min:10,blok:soort==='sen'?SBLOK[Math.max(0,ctx.b||0)]:Math.max(0,ctx.b||0),thema:[],th:ctx.th?[ctx.th]:[],ll:'',lvl:0,opzet:'',doel:'',stappen:[],aandacht:[],variatie:'',p:[],bal:[],door:false};
  if(soort==='mini'){o.lvl=(typeof S!=='undefined'&&S.lvl)||0;o.ll=['warming','onderarms','bovenhands','tactiek_team'][Math.max(0,Math.min(3,ctx.b||0))];}
  if(ctx.van)vanaf(o,ctx.van);}
 if(soort==='sen'&&typeof o.blok!=='string')o.blok=SBLOK[0];
 const concept=nieuw&&!ctx.data&&!ctx.van?conceptLees(soort):null;
 E={o,ctx,fase:'start',sel:-1,nieuw,soort,mini:soort==='mini',meer:!!ctx.meer,sj:sjVan(o),concept};
 teken();const dg=$('eigDlg');if(dg.showModal&&!dg.open)dg.showModal();else dg.setAttribute('open','');
 setTimeout(()=>{const t=$('eg_t');if(t&&!o.t)t.focus();},50);
}
// tekst (en bij Jeugd & Senioren de opstelling) overnemen van een bestaande oefening
function vanaf(o,id){
 const eo=alle().find(x=>x.id===id);
 if(eo){const c=JSON.parse(JSON.stringify(eo));c.aandacht=eigenAa(eo);['id','tijd','club','door_naam','van'].forEach(k=>delete c[k]);Object.assign(o,c,{t:kort(eo.t+' (eigen versie)',80),doel:''});o.van=id;return;}
 if(o.soort==='sen'){const d=(window.SEN||[]).find(x=>x.id===id);if(!d)return;
  Object.assign(o,{t:kort(d.t+' (eigen versie)',80),min:d.min,blok:d.blok,thema:d.thema.slice(),th:(d.th||[]).slice(),opzet:d.opzet||'',doel:'',stappen:(d.stappen||[]).slice(),aandacht:[],variatie:'',
   p:d.p.map(q=>[q[0],q[1],(q[2].length>=4?q[2].slice(0,4):q[2].concat(Array(4).fill(q[2][q[2].length-1])).slice(0,4)).map(v=>v.slice())]),bal:(d.bal||[]).slice(0,5).map(v=>v.slice()),door:!d.vast&&!d.allen&&!['zes','eind'].includes(d.blok)});o.van=id;return;}
 const x=(window.VWX||{})[id];if(!x)return;const a=window.eigenMini&&typeof D!=='undefined'?D.find(r=>r[3]===id):null;
 Object.assign(o,{t:kort((x.t||(a&&a[1])||'Oefening')+' (eigen versie)',80),min:x.min||(a&&a[2])||10,ll:x.c||(a&&a[5])||o.ll,lvl:x.l||o.lvl,opzet:x.i||'',stappen:(x.u||[]).map(String).slice(0,12),aandacht:[],
  variatie:'',p:JSON.parse(JSON.stringify(SJ.tweetal.p)),bal:SJ.tweetal.bal.map(v=>v.slice())});o.van=id;
}
// suggesties voor aandachtspunten: uit bestaande oefeningen met hetzelfde thema (of dezelfde leerlijn bij de mini's)
function suggesties(){
 const o=E.o,uit=new Set(o.aandacht);let pool=[];
 if(E.mini){const X=window.VWX||{};Object.values(X).forEach(x=>{if(x&&x.c===o.ll&&(!o.lvl||x.l===o.lvl))(x.a||[]).forEach(a=>pool.push(Array.isArray(a)?a.join(': '):String(a)));});}
 else{const th=o.thema.length?o.thema:[];(window.SEN||[]).forEach(d=>{if(!d.eigen&&(th.length?d.thema.some(t=>th.includes(t)):d.blok===o.blok))(d.aandacht||[]).forEach(a=>pool.push(a));});}
 pool=[...new Set(pool)].filter(a=>a.length<=110&&!uit.has(a));
 // vaste volgorde per thema, zodat de lijst niet springt bij elke letter; "Andere" schuift door
 const off=(E.sugOff||0)%Math.max(1,pool.length);return pool.slice(off,off+5).concat(pool.length>5&&off+5>pool.length?pool.slice(0,off+5-pool.length):[]);
}
function velden(){
 const o=E.o;
 const min='<div class="rw">'+[5,10,15,20].map(m=>'<button type="button" class="'+(o.min===m?'on':'')+'" onclick="eigen.zet(\'min\','+m+')">'+m+' min</button>').join('')+'</div>';
 let blok,extra;
 if(E.mini){
  blok='<select id="eg_b" onchange="eigen.zet(\'blok\',+this.value)">'+MBNAAM.map((n,i)=>'<option value="'+i+'"'+(o.blok===i?' selected':'')+'>'+n+'</option>').join('')+'</select>';
  extra='<div class="two"><div><label class="t" for="eg_lvl">Level</label><select id="eg_lvl" onchange="eigen.zet(\'lvl\',+this.value)"><option value="0">Alle levels</option>'+[1,2,3,4,5].map(l=>'<option value="'+l+'"'+(o.lvl===l?' selected':'')+'>Level '+l+'</option>').join('')+'</select></div>'
   +'<div><label class="t" for="eg_ll">Leerlijn</label><select id="eg_ll" onchange="eigen.zet(\'ll\',this.value)">'+Object.entries(MLL).map(([k,n])=>'<option value="'+k+'"'+(o.ll===k?' selected':'')+'>'+n+'</option>').join('')+'</select></div></div>';
 }else{
  blok='<select id="eg_b" onchange="eigen.zet(\'blok\',this.value)">'+SBLOK.map((k,i)=>'<option value="'+k+'"'+(o.blok===k?' selected':'')+'>'+SBNAAM[i]+'</option>').join('')+'</select>';
  if(!Array.isArray(o.th))o.th=[];extra='<label class="t">Thema\'s <span class="note">(waar vind je hem terug bij het kiezen)</span></label><div>'+Object.entries(window.SENTHN||STHEMA).map(([k,n])=>'<label class="chk"><input type="checkbox" '+(o.th.includes(k)?'checked ':'')+'onchange="eigen.thema(\''+k+'\',this.checked)">'+n+'</label>').join('')+'</div>';
 }
 const sug=suggesties();
 return '<div><label class="t" for="eg_t">Naam van de oefening</label><input type="text" id="eg_t" maxlength="80" value="'+esc(o.t)+'" placeholder="Bijv. Passen op doel met wissel" oninput="eigen.tekst(\'t\',this.value)">'
  +'<div class="two"><div><label class="t">Duur</label>'+min+'</div><div><label class="t" for="eg_b">'+(E.mini?'Blok':'Soort oefening')+'</label>'+blok+'</div></div>'+extra
  +'<label class="t" for="eg_op">Korte uitleg (opzet)</label><textarea id="eg_op" maxlength="600" placeholder="Wat is de opstelling en wat doen de spelers?" oninput="eigen.tekst(\'opzet\',this.value)">'+esc(o.opzet)+'</textarea>'
  +'<label class="t" for="eg_st">Verloop, één stap per regel <span class="note">(stap 1 t/m 4 komen onder de animatie)</span></label><textarea id="eg_st" rows="4" maxlength="1200" placeholder="Trainer gooit de bal naar A1&#10;A1 passt naar de spelverdeler&#10;SV zet op naar A2&#10;A2 slaat over het net" oninput="eigen.tekst(\'stappen\',this.value)">'+esc(o.stappen.join('\n'))+'</textarea>'
  +'<label class="t" for="eg_aa">Aandachtspunten, één per regel</label><textarea id="eg_aa" rows="3" maxlength="900" oninput="eigen.tekst(\'aandacht\',this.value)">'+esc(o.aandacht.join('\n'))+'</textarea>'
  +(sug.length?'<div class="sug" id="eg_sug"><span class="note">Tik om toe te voegen:</span>'+sug.map((a,i)=>'<button type="button" data-a="'+esc(a)+'" onclick="eigen.voegAa(this.dataset.a)">+ '+esc(a)+'</button>').join('')+'<button type="button" onclick="eigen.andere()">Andere</button></div>':'')
  +(E.mini?'':'<label class="chk" style="margin-top:12px"><input type="checkbox" '+(o.door?'checked ':'')+'onchange="eigen.zet(\'door\',this.checked)">Spelers draaien door na elke bal (met een rij)</label>')
  +'</div>';
}
// tekening in "Meer aanpassen": voorbeeld + knop naar het tekenbord (teken.js)
function opstelling(){
 const o=E.o,leeg=!(o.p||[]).length;
 return '<div class="ev"><label class="t">Tekening op het veld</label>'
  +(leeg?'<div class="tleeg egleeg">Nog geen tekening</div>':animSvg(o,E.mini))
  +'<button type="button" class="egtk" onclick="eigen.bord()">&#9998; '+(leeg?'Teken de oefening op het veld':'Tekening aanpassen')+'</button></div>';
}
// ---------- eenvoudig scherm (standaard): naam, wat doen de spelers, kies een tekening ----------
// Welke kant-en-klare tekening is het nu? (anders 'eigen': zelf getekend of overgenomen van een oefening)
function sjVan(o){if(!o.p||!o.p.length)return 'leeg';const j=JSON.stringify([o.p,o.bal]);return Object.keys(SJ).find(k=>JSON.stringify([SJ[k].p,SJ[k].bal])===j)||'eigen';}
function simpel(){
 const o=E.o,mini=E.mini,tegels=[];
 if(E.sj==='eigen')tegels.push(['eigen',o.van?'Tekening van de oefening':'Jouw tekening',o]);
 Object.entries(SJ).filter(([k,s])=>k!=='leeg'&&!(s.sen&&mini)).forEach(([k,s])=>tegels.push([k,s.n,s]));
 const tg=tegels.map(([k,n,x])=>'<button type="button" class="tile'+(E.sj===k?' on':'')+'" aria-pressed="'+(E.sj===k)+'" onclick="eigen.kies(\''+k+'\')">'+animSvg({t:n,p:x.p,bal:x.bal},mini)+'<span>'+esc(n)+'</span></button>').join('')
  +'<button type="button" class="tile'+(E.sj==='leeg'?' on':'')+'" aria-pressed="'+(E.sj==='leeg')+'" onclick="eigen.kies(\'leeg\')"><div class="tleeg">Geen tekening</div><span>Alleen tekst</span></button>'
  +'<button type="button" class="tile" onclick="eigen.bord()"><div class="tleeg" style="font-size:32px">&#9998;</div><span>Zelf tekenen</span></button>';
 const tekst=[o.opzet].concat(o.stappen).filter(Boolean).join('\n');
 return '<div class="es">'
  +(window.vvwHulp?window.vvwHulp.html(mini):'')
  +'<label class="t" for="eg_t"><b class="nr">1</b> Hoe heet de oefening?</label><input type="text" id="eg_t" maxlength="80" value="'+esc(o.t)+'" placeholder="Bijv. Passen op doel" oninput="eigen.tekst(\'t\',this.value)">'
  +'<label class="t" for="eg_st"><b class="nr">2</b> Wat doen de spelers? <span class="note">Gewoon opschrijven, elke stap op een nieuwe regel</span></label>'
  +'<textarea id="eg_st" rows="4" maxlength="1200" placeholder="Trainer gooit de bal over het net&#10;Speler passt naar de spelverdeler&#10;Spelverdeler zet op, speler slaat" oninput="eigen.simpelTekst(this.value)">'+esc(tekst)+'</textarea>'
  +'<label class="t"><b class="nr">3</b> Kies een tekening <span class="note">De animatie komt vanzelf in de training</span></label><div class="tiles">'+tg+'</div>'
  +'<label class="t">Duur</label><div class="rw">'+[5,10,15,20].map(m=>'<button type="button" class="'+(o.min===m?'on':'')+'" onclick="eigen.zetS(\'min\','+m+')">'+m+' min</button>').join('')+'</div>'
  +'<button type="button" class="meer" onclick="eigen.meer()">Meer aanpassen <span>soort, thema\'s, aandachtspunten</span></button>'
  +'</div>';
}
// thema of leerlijn raden uit de tekst (alleen als de trainer het niet zelf koos)
const RADEN_S=[[/serv|opslag|service/,'service'],[/side.?out|pass(?!e)|passen|passt/,'sideout'],[/smash|aanval|slaat|slaan|sla /,'aanval'],[/blok/,'blok'],[/verdedig|duik|redding/,'verdediging'],[/transitie|omschakel/,'transitie'],[/warm|loop|tikkertje|rennen/,'warming'],[/inspel|pepper|toets|onderhands|bovenhands/,'inspelen']];
const RADEN_M=[[/onderarm|onderhands|bagger/,'onderarms'],[/bovenhand|toets/,'bovenhands'],[/serv|opslag/,'serveren'],[/smash|aanval|slaan|slaat|sla /,'aanvallen'],[/blok/,'blokkeren'],[/verdedig|duik/,'verdedigen'],[/warm|tikkertje|rennen|loop/,'warming']];
function raad(){const o=E.o,t=(o.t+' '+o.opzet+' '+o.stappen.join(' ')).toLowerCase();
 if(E.mini){if(E.llGezet)return;const r=RADEN_M.find(([re])=>re.test(t));if(r)o.ll=r[1];return;}
 if(o.thema.length)return;const th=RADEN_S.filter(([re])=>re.test(t)).map(r=>r[1]);
 o.thema=th.length?[...new Set(th)].slice(0,2):[{wu:'warming',insp:'inspelen'}[o.blok]||'inspelen'];}
function teken(){
 const titel=E.ctx.data?'Gedeelde oefening':E.nieuw?(E.o.van?'Eigen versie maken':'Eigen oefening maken'):'Eigen oefening bewerken';
 const plek=E.ctx.b!=null&&E.ctx.b>=0;
 const con=E.concept?'<div class="egcon"><span>Je hebt nog een onopgeslagen schets'+(E.concept.o.t?' (<b>'+esc(E.concept.o.t)+'</b>)':'')+'.</span><button type="button" class="egok" onclick="eigen.herstelConcept()">Verdergaan</button><button type="button" onclick="eigen.wisConcept()">Verwerpen</button></div>':'';
 $('eigDlg').innerHTML='<div class="eh"><h2>'+titel+'</h2><button type="button" onclick="document.getElementById(\'eigDlg\').close()">Sluiten</button></div>'
  +con
  +(E.ctx.data?'<p class="note" style="margin:10px 16px 0">Een andere trainer heeft deze oefening met je gedeeld. Pas aan wat je wilt en tik op Bewaar: dan staat hij bij jouw oefeningen (Kies zelf).</p>':'')
  +(E.meer?'<div class="eb">'+velden()+opstelling()+'</div>':simpel())
  +'<div class="ef">'+(!E.nieuw&&E.meer?'<button type="button" class="weg" onclick="eigen.wis(this)">Verwijder oefening</button>':'')
  +(E.meer||!E.nieuw?'<button type="button" onclick="eigen.deel()" title="Stuur deze oefening als link, bijvoorbeeld via WhatsApp">Deel link</button>'
  +(window.vvwClub?'<button type="button" onclick="eigen.club(1)" title="Na goedkeuring van de beheerder ziet elke trainer deze oefening">Deel met de club</button>':''):'')
  +(plek&&E.nieuw&&E.meer?'<button type="button" onclick="eigen.bewaar(false)">Alleen bewaren</button>':'')
  +'<button type="button" class="egok" onclick="eigen.bewaar('+(plek?'true':'false')+')">'+(plek&&E.nieuw?'Bewaar en zet in de training':'Bewaar')+'</button></div>';
 $('eigDlg').classList.toggle('simpel',!E.meer);
}
// ---------- tekenbord (teken.js): spelers en materiaal neerzetten, pijlen voor lopen en bal, nummer = stap ----------
// (1.56) laadt pas als het nodig is (index.html VVW.laad): eerst laden, dan fn opnieuw; true als er geladen moet worden
const eerst=(g,fn)=>{if(!window.VVW||!VVW.laad||VVW.geladen(g))return false;VVW.laad(g).then(fn,()=>{});return true;};
function bord(){
 if(E&&!window.vvwTeken&&eerst('teken',bord))return;
 if(!E||!window.vvwTeken)return;E.bord=true;const dg=$('eigDlg');
 dg.innerHTML='<div class="eh"><h2>Teken de oefening</h2><button type="button" class="egok" onclick="eigen.bordKlaar()">Klaar</button></div><div id="eg_bord"></div>';
 dg.classList.remove('simpel');dg.classList.add('bord');
 window.vvwTeken.open($('eg_bord'),E.o,{mini:E.mini,door:!E.mini,veld:()=>veld(E.mini),
  stapTekst:n=>(E&&E.o&&Array.isArray(E.o.stappen)?E.o.stappen[n-1]||'':''),
  zetStapTekst:(n,v)=>{if(!E)return;E.o.stappen=E.o.stappen||[];while(E.o.stappen.length<n)E.o.stappen.push('');E.o.stappen[n-1]=String(v||'').slice(0,200);while(E.o.stappen.length&&!E.o.stappen[E.o.stappen.length-1])E.o.stappen.pop();conceptBewaar();},
  voorbeeld:o=>!E.mini&&window.senAnim?window.senAnim(Object.assign(senObj(Object.assign({},o,{id:'etk'})),{id:'etk'})):animSvg(o,E.mini),
  d3:o=>{if(E.mini){d3Mini(o);return;}if(eerst(['sen','tactiek'],()=>{if(E)d3Sen3(o);}))return;d3Sen3(o);}});
}
function d3Sen3(o){const SEN=window.SEN;if(!Array.isArray(SEN)||!window.d3Sen){melding('3D is nog niet geladen');return;}
   const d=senObj(Object.assign({},o,{id:'etk00',t:o.t||'Eigen oefening'}));SEN.push(d);try{window.d3Sen('etk00');}finally{const i=SEN.indexOf(d);if(i>=0)SEN.splice(i,1);}
}
// mini's in 3D (09-12, Yannick zag geen 3D-knop bij een mini-oefening): zelfde 3D als Jeugd & Senioren, maar op het miniveld
// van het tekenbord (x 150-410, y 100-580, net op y 340) met kinderen (kleinere spelers)
function miniModel(o){const A=window.__a3;if(!A||!A.senModel)return null;
 const m=A.senModel(senObj(Object.assign({},o,{id:'etkm0',t:o.t||'Eigen oefening'}))),px=340/9,py=600/18;
 m.mini={courts:[{x:0,z:0,w:260/px,d:480/py}],nets:[{z:0,x0:(126-280)/px,x1:(434-280)/px}],lines:[]};
 m.items.forEach(it=>{if(it.kind==='player')it.kid=true;});return m;}
window.eigenMiniModel=miniModel;
function d3Mini(o){if(eerst('tactiek',()=>d3Mini(o)))return;const m=miniModel(o);if(!m||!window.open3D){melding('3D is nog niet geladen');return;}window.open3D(m,0);}
function bordKlaar(){if(!E)return;if(window.vvwTeken)window.vvwTeken.sluit();E.bord=false;$('eigDlg').classList.remove('bord');E.sj=sjVan(E.o);conceptBewaar();teken();
 const ev=$('eigDlg').querySelector(E.meer?'.ev':'.tiles');if(ev)ev.scrollIntoView({block:'nearest'});}
const api={
 open,
 herstelConcept(){if(!E||!E.concept)return;const c=E.concept.o;E.concept=null;Object.assign(E.o,c,{id:''});E.sj=sjVan(E.o);teken();melding('Schets hersteld');},
 wisConcept(){if(!E)return;E.concept=null;conceptWis();teken();},
 zet(k,v){if(!E)return;E.o[k]=v;if(k==='ll')E.llGezet=true;conceptBewaar();if(k==='min'||k==='ll'||k==='lvl'||k==='blok'){const f=$('eigDlg').querySelector('.eb>div');if(f){const sc=$('eigDlg').scrollTop;const t=document.createElement('div');t.innerHTML=velden();f.replaceWith(t.firstChild);$('eigDlg').scrollTop=sc;}}},
 thema(k,on){if(!E)return;if(!Array.isArray(E.o.th))E.o.th=[];const t=new Set(E.o.th);on?t.add(k):t.delete(k);E.o.th=[...t];E.sugOff=0;conceptBewaar();const f=$('eigDlg').querySelector('.eb>div');if(f){const sc=$('eigDlg').scrollTop;const t2=document.createElement('div');t2.innerHTML=velden();f.replaceWith(t2.firstChild);$('eigDlg').scrollTop=sc;}},
 tekst(k,v){if(!E)return;E.o[k]=k==='stappen'||k==='aandacht'?lines(v):v;conceptBewaar();},
 voegAa(a){if(!E)return;E.o.aandacht=E.o.aandacht.concat([a]).slice(0,12);conceptBewaar();const t=$('eg_aa');if(t)t.value=E.o.aandacht.join('\n');const s=$('eg_sug');if(s){const n=document.createElement('div');n.innerHTML=velden();const ns=n.querySelector('#eg_sug');if(ns)s.replaceWith(ns);else s.remove();}},
 andere(){if(!E)return;E.sugOff=(E.sugOff||0)+5;const s=$('eg_sug');if(s){const n=document.createElement('div');n.innerHTML=velden();const ns=n.querySelector('#eg_sug');if(ns)s.replaceWith(ns);}},
 bewaar,wis,deel,club:clubDeel,bord,bordKlaar,
 kies(k){if(!E)return;E.sj=k;if(k!=='eigen'&&SJ[k]){E.o.p=JSON.parse(JSON.stringify(SJ[k].p));E.o.bal=SJ[k].bal.map(v=>v.slice());delete E.o.tk;if(k==='aangever'&&!E.mini)E.o.door=true;}conceptBewaar();
  const w=$('eigDlg').querySelector('.tiles');if(w)w.querySelectorAll('.tile').forEach(b=>{const on=(b.getAttribute('onclick')||'').includes("'"+k+"'");b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});},
 simpelTekst(v){if(!E)return;const l=lines(v);E.o.stappen=l;E.o.opzet='';conceptBewaar();},
 zetS(k,v){if(!E)return;E.o[k]=v;conceptBewaar();$('eigDlg').querySelectorAll('.es .rw button').forEach(b=>b.classList.toggle('on',b.textContent===v+' min'));},
 meer(w){if(!E)return;E.meer=true;if(E.o.stappen.length&&!E.o.opzet&&E.o.stappen.length===1){E.o.opzet=E.o.stappen[0];E.o.stappen=[];}teken();
  if(w==='teken')bord();}
};
// hulp bij maken (hulp.js): AI-voorstel of een vergelijkbare oefening overnemen. Alles komt in de zichtbare velden;
// "Ongedaan maken" zet terug wat er stond.
api.hulpInfo=()=>E?{mini:E.mini,t:E.o.t,tekst:[E.o.opzet].concat(E.o.stappen).filter(Boolean).join('\n')}:null;
api.svg=o=>animSvg(o,!!(E&&E.mini));
api.hulpZet=function(v){if(!E)return;E.hulpOud={o:JSON.parse(JSON.stringify(E.o)),sj:E.sj};const o=E.o;
 if(v.t)o.t=kort(v.t,80);
 if(Array.isArray(v.stappen)&&v.stappen.length){o.stappen=v.stappen.map(x=>kort(x,200)).filter(Boolean).slice(0,12);o.opzet='';}
 if([5,10,15,20].includes(v.min))o.min=v.min;
 if(v.sj&&SJ[v.sj]&&!(SJ[v.sj].sen&&E.mini)){o.p=JSON.parse(JSON.stringify(SJ[v.sj].p));o.bal=SJ[v.sj].bal.map(x=>x.slice());delete o.van;delete o.tk;if(v.sj==='aangever'&&!E.mini)o.door=true;}
 else if(v.van&&!E.mini){const tmp={soort:'sen'};vanaf(tmp,v.van);if(tmp.p&&tmp.p.length){o.p=tmp.p;o.bal=tmp.bal;o.door=tmp.door;if(!v.stil)o.van=v.van;else delete o.van;['eb','lr','tx','dna','nd','vo','tk'].forEach(k=>delete o[k]);}}
 E.sj=sjVan(o);conceptBewaar();teken();};
api.hulpTerug=function(){if(!E||!E.hulpOud)return;const oud=E.hulpOud.o;Object.keys(E.o).forEach(k=>{if(!(k in oud))delete E.o[k];});Object.assign(E.o,oud);E.sj=E.hulpOud.sj;E.hulpOud=null;conceptBewaar();teken();};
api.sjLijst=()=>Object.entries(SJ).filter(([k,x])=>k!=='leeg'&&!(x.sen&&E&&E.mini)).map(([k,x])=>[k,x.n]);
api.hulpKan=()=>!!(E&&E.hulpOud);
window.eigen=api;
// voor de pagina Mijn oefeningen (mijn.js): lijst, kopie, delen met een link en verwijderen zonder het venster te openen
api.lijst=()=>get();
api.kopie=id=>{const L=get(),o=L.find(x=>x.id===id);if(!o)return null;if(L.length>=MAX){melding('Je hebt al '+MAX+' eigen oefeningen. Verwijder eerst een oude.');return null;}
 const c=JSON.parse(JSON.stringify(o)),basis=String(o.t||'Oefening').replace(/\s*\(kopie(?: \d+)?\)$/,'').slice(0,70),namen=new Set(L.map(x=>x.t));
 let t=basis+' (kopie)',i=2;while(namen.has(t))t=basis+' (kopie '+(i++)+')';
 c.id=nieuwId();c.t=t;c.tijd=Date.now();L.unshift(c);if(!put(L)){melding('Bewaren lukt niet in deze browser');return null;}
 sync();try{if(window.senEigen)window.senEigen.ververs();if(window.miniEigen)window.miniEigen.ververs();}catch(e){}
 if(window.vvwAcc)window.vvwAcc.bewaard();melding('Kopie gemaakt: '+t);return c.id;};
api.link=id=>{const o=get().find(x=>x.id===id);if(!o)return;
 const url=location.origin+location.pathname+'#eigen='+pak(o),tekst='Oefening "'+o.t+'" uit de app van Volleybalvereniging Woudenberg. Open de link om hem te bekijken en te bewaren:';
 if(navigator.share){navigator.share({title:o.t,text:tekst,url}).catch(()=>{});return;}
 (navigator.clipboard?navigator.clipboard.writeText(tekst+' '+url):Promise.reject()).then(()=>melding('Link gekopieerd: plak hem in WhatsApp of een mail'),()=>{window.prompt('Kopieer deze link',url);});};
api.weg=id=>{const o=get().find(x=>x.id===id);if(!o)return;put(get().filter(x=>x.id!==id));sync();
 try{if(o.soort==='mini'){if(window.miniEigen)window.miniEigen.weg(id);}else if(window.senEigen)window.senEigen.weg(id);}catch(e){}
 if(window.vvwAcc)window.vvwAcc.bewaard();melding('Eigen oefening verwijderd: '+o.t);};

function bewaar(plaats){
 if(!E||E.klaar)return;const o=E.o;o.t=kort(o.t,80);
 if(!o.t){melding('Geef de oefening eerst een naam');const t=$('eg_t');if(t)t.focus();return;}
 raad();o.min=Math.max(1,Math.min(60,+o.min||10));o.opzet=kort(o.opzet,600);o.variatie=kort(o.variatie,300);o.doel=kort(o.doel,300);
 if(!o.id)o.id=nieuwId();o.soort=E.soort;o.tijd=Date.now();
 const L=get().filter(x=>x.id!==o.id);L.unshift(o);
 const knop='#eigDlg .ef [onclick="eigen.bewaar('+!!plaats+')"]';
 if(!put(L)){melding('Bewaren lukt niet in deze browser');VVW.knopStand(knop,'fout');return;}
 if(E.nieuw)conceptWis();
 sync();
 const ctx=E.ctx,nieuw=E.nieuw;
 if(E.mini){const a=window.eigenMini(o.id);if(window.miniEigen){if(plaats&&ctx.b!=null&&ctx.b>=0)window.miniEigen.plaats(ctx.b,ctx.i,a);else window.miniEigen.ververs();}}
 else{const d=(window.SEN||[]).find(x=>x.id===o.id);if(window.senEigen&&d){if(plaats&&ctx.b!=null&&ctx.b>=0)window.senEigen.plaats(ctx.b,ctx.i,d);else window.senEigen.ververs();}}
 // het venster blijft even open, zodat je Opgeslagen op de knop ziet
 const dit=E;dit.klaar=true;dit.nieuw=false;
 VVW.opslaan(knop,VVW.online).then(async r=>{await VVW.wacht(900);if(E===dit)$('eigDlg').close();
  melding((nieuw?'Eigen oefening bewaard':'Wijziging bewaard')+(r&&window.vvwAcc&&window.vvwAcc.aan()?' (ook online)':' op dit apparaat')+(plaats&&nieuw?' en in de training gezet':''));});
}
function wis(btn){
 if(!E)return;if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Zeker weten? Verwijder';return;}
 const id=E.o.id,mini=E.mini;put(get().filter(x=>x.id!==id));sync();
 if(mini){if(window.miniEigen)window.miniEigen.weg(id);}else if(window.senEigen)window.senEigen.weg(id);
 if(window.vvwAcc)window.vvwAcc.bewaard();$('eigDlg').close();melding('Eigen oefening verwijderd');
}
// ---------- delen met een link (#eigen=...) ----------
// De hele oefening zit in de link (geen server nodig): naam, duur, blok, thema of leerlijn, teksten en de opstelling.
const b64=t=>btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=t=>decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/'))));
function pak(o){return b64(JSON.stringify({v:1,tk:o.tk?1:undefined,s:o.soort,t:o.t,m:o.min,b:o.blok,th:o.thema,t2:o.th,ll:o.ll,l:o.lvl,op:o.opzet,st:o.stappen,aa:eigenAa(o),va:o.variatie,dr:o.door?1:0,dn:o.door&&o.dna?o.dna:undefined,nd:o.door&&Array.isArray(o.nd)&&o.nd.length?o.nd:undefined,vo:o.door&&Array.isArray(o.vo)&&o.vo.length>1?o.vo:undefined,p:o.p,bl:o.bal,eb:Array.isArray(o.eb)&&o.eb.length?o.eb:undefined,lr:o.lr||undefined,tx:o.tx&&o.tx.length?o.tx:undefined}));}
function uitpak(c){const x=JSON.parse(unb64(c));if(!x||x.v!==1)return null;const n=v=>Array.isArray(v)&&v.length===2&&v.every(z=>typeof z==='number'&&isFinite(z))?[Math.max(0,Math.min(560,Math.round(v[0]))),Math.max(0,Math.min(680,Math.round(v[1])))]:null;
 const soort=x.s==='mini'?'mini':'sen',txt=(v,k)=>kort(typeof v==='string'?v:'',k),lst=v=>(Array.isArray(v)?v:[]).filter(z=>typeof z==='string').map(z=>kort(z,300)).slice(0,12);
 const p=(Array.isArray(x.p)?x.p:[]).slice(0,24).map(q=>{if(!Array.isArray(q)||typeof q[0]!=='string'||!Array.isArray(q[2]))return null;const pos=q[2].map(n).filter(Boolean);if(pos.length!==4&&!(pos.length>=7&&pos.length<=32))return null;
  const kl=Object.values(SOORT).map(z=>z.k).includes(q[1])?q[1]:'#ffcc00';return [q[0].replace(/[^A-Za-z0-9]/g,'').slice(0,5)||'A',kl,pos];}).filter(Boolean);
 const eb=(Array.isArray(x.eb)?x.eb:[]).slice(0,12).map(t=>Array.isArray(t)&&t.length>=7&&t.length<=32?t.map(v=>{const q=n(Array.isArray(v)?v.slice(0,2):null);return q?(Array.isArray(v)&&v[2]===1?q.concat([1]):q):null;}):null).filter(t=>t&&t.every(Boolean));
 const lr={};if(x.lr&&typeof x.lr==='object')Object.keys(x.lr).slice(0,24).forEach(w=>{const nm=String(w).replace(/[^A-Za-z0-9]/g,'').slice(0,5),R=x.lr[w];if(!nm||!R||typeof R!=='object')return;
  Object.keys(R).forEach(k=>{const i=+k;if(!(i>=1&&i<=31)||!Array.isArray(R[k]))return;const v=R[k].slice(0,12).map(n).filter(Boolean);if(v.length)(lr[nm]=lr[nm]||{})[i]=v;});});
 return {soort,tk:x.tk===1?1:undefined,t:txt(x.t,80),eb:eb.length?eb:undefined,lr:Object.keys(lr).length?lr:undefined,min:Math.max(1,Math.min(60,+x.m||10)),blok:soort==='sen'?(SBLOK.includes(x.b)?x.b:'tech'):Math.max(0,Math.min(3,+x.b||0)),
  thema:lst(x.th).filter(k=>STHEMA[k]),th:lst(x.t2).filter(k=>(window.SENTHN||{})[k]),ll:MLL[x.ll]?x.ll:'warming',lvl:Math.max(0,Math.min(5,+x.l||0)),opzet:txt(x.op,600),doel:'',stappen:lst(x.st),aandacht:lst(x.aa),variatie:txt(x.va,300),door:!!x.dr,dna:x.dr&&x.dn>=1&&x.dn<=30?Math.round(x.dn):undefined,vo:x.dr&&Array.isArray(x.vo)?x.vo.filter(n=>typeof n==='string').map(n=>n.slice(0,6)).slice(0,24):undefined,nd:x.dr&&Array.isArray(x.nd)?x.nd.filter(n=>typeof n==='string').map(n=>n.slice(0,6)).slice(0,20):undefined,p,bal:(Array.isArray(x.bl)?x.bl:[]).map(n).filter(Boolean).slice(0,31),
  tx:(Array.isArray(x.tx)?x.tx:[]).filter(v=>Array.isArray(v)&&n(v.slice(0,2))&&typeof v[2]==='string').slice(0,12).map(v=>n(v.slice(0,2)).concat([kort(v[2],40)]))};}
function deel(){
 if(!E)return;const o=E.o;if(!kort(o.t,80)){melding('Geef de oefening eerst een naam');return;}o.soort=E.soort;
 const url=location.origin+location.pathname+'#eigen='+pak(o),tekst='Oefening "'+o.t+'" uit de app van Volleybalvereniging Woudenberg. Open de link om hem te bekijken en te bewaren:';
 if(navigator.share){navigator.share({title:o.t,text:tekst,url}).catch(()=>{});return;}
 (navigator.clipboard?navigator.clipboard.writeText(tekst+' '+url):Promise.reject()).then(()=>melding('Link gekopieerd: plak hem in WhatsApp of een mail'),()=>{window.prompt('Kopieer deze link',url);});
}
function vanLink(){
 const h=location.hash.slice(1);if(!/^eigen=/.test(h))return;
 try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
 let o=null;try{o=uitpak(h.slice(6));}catch(e){}
 if(!o){melding('Deze link kan niet geopend worden');return;}
 const v=o.soort==='mini'?'gen':'sen',na=()=>setTimeout(()=>open({soort:o.soort,data:o}),300);
 // (1.56) het tabblad laadt misschien eerst (VVW.naView in index.html)
 if(window.VVW&&VVW.naView){VVW.naView(v,na).catch(()=>{});return;}
 try{if(typeof setView==='function')setView(v);}catch(e){}
 na();
}
// ---------- delen met de club (komt als voorstel bij de beheerder) ----------
function clubDeel(stap){
 if(!E)return;const o=E.o;
 if(stap===1){if(!kort(o.t,80)){melding('Geef de oefening eerst een naam');return;}
  let nm='';try{nm=localStorage.getItem('vvw.account.naam')||localStorage.getItem('vvw.club.naam')||'';}catch(e){}
  let b=$('eg_club');if(!b){b=document.createElement('div');b.id='eg_club';b.className='egclub';$('eigDlg').querySelector('.ef').before(b);}
  b.innerHTML='<b>Deel met de club</b><p class="note">De beheerder bekijkt de oefening eerst. Na goedkeuring staat hij bij Kies zelf voor alle trainers, met jouw naam erbij. Jouw eigen versie blijft gewoon van jou.</p>'
   +'<div class="rw"><input type="text" id="eg_cn" maxlength="60" placeholder="Jouw naam" value="'+esc(nm)+'" style="flex:1;min-width:0"><button type="button" class="egok" onclick="eigen.club(2)">Versturen</button><button type="button" onclick="this.closest(\'.egclub\').remove()">Annuleren</button></div>';
  b.scrollIntoView({block:'nearest'});const i=$('eg_cn');if(i&&!nm)i.focus();return;}
 const naam=kort(($('eg_cn')||{}).value,60);if(!naam){melding('Vul je naam in');return;}
 try{localStorage.setItem('vvw.club.naam',naam);}catch(e){}
 o.soort=E.soort;const id='c'+nieuwId().slice(1),btn=$('eg_club').querySelector('.egok');btn.disabled=true;
 window.vvwClub.deel({id,naam:kort(o.t,80),soort:E.soort,data:pak(o),door:naam}).then(()=>{const b=$('eg_club');if(b)b.innerHTML='<b>Verstuurd</b><p class="note">Dank je! De beheerder bekijkt de oefening. Na goedkeuring zien alle trainers hem bij Kies zelf.</p>';melding('Verstuurd naar de beheerder');},
  e=>{btn.disabled=false;melding(e&&e.status===403?'Versturen lukt nu niet. Wacht een minuutje en probeer het opnieuw':'Versturen lukt nu niet (geen internet?)');});
}
// goedgekeurde cluboefeningen ophalen (zonder inloggen); bij geen internet blijft de vorige lijst staan
async function laadClub(n){
 if(!window.vvwClub){if((n||0)<20)setTimeout(()=>laadClub((n||0)+1),500);return;}
 try{const L=await window.vvwClub.goedgekeurd(),out=[];
  L.forEach(r=>{try{if(!/^c[0-9a-z]{5}$/.test(r.id))return;const o=uitpak(r.data);if(!o)return;o.id=r.id;o.club=true;o.door_naam=kort(r.door,60);out.push(o);}catch(e){}});
  const oud=localStorage.getItem(CKEY)||'[]',nw=JSON.stringify(out);if(oud===nw)return;
  localStorage.setItem(CKEY,nw);sync();if(window.senEigen)window.senEigen.ververs();if(window.miniEigen)window.miniEigen.ververs();
 }catch(e){}
}
window.eigenUitpak=c=>{try{return uitpak(c);}catch(e){return null;}};
window.addEventListener('hashchange',vanLink);
css();sync();
vanLink();
setTimeout(laadClub,800);
})();
