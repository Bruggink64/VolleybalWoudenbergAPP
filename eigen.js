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
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
function animSvg(o,mini){
 const S=K();if(!S)return '';const D=9,kt='0;0.15;0.3;0.45;0.6;0.82;0.96;1',an=(n,v)=>'<animate attributeName="'+n+'" values="'+v+'" keyTimes="'+kt+'" dur="'+D+'s" repeatCount="indefinite"/>';
 let s='<svg viewBox="0 0 560 680" class="eigv" role="img" aria-label="Animatie: '+esc(o.t)+'">'+veld(mini);
 const mk='em'+Math.random().toString(36).slice(2,7);
 s+='<defs><marker id="'+mk+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#fff"/></marker></defs>';
 (o.p||[]).filter(isPion).forEach(p=>s+=pion(p[2][0][0],p[2][0][1]));
 const sp=(o.p||[]).filter(p=>!isPion(p));
 sp.forEach(p=>{const q=p[2];if(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])<8)return;
  s+='<polyline points="'+q.map(v=>v.join(',')).join(' ')+'" fill="none" stroke="'+S.bright(p[1])+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".7" marker-end="url(#'+mk+')"/>';});
 const b=pad5(o.bal);
 for(let k=1;k<b.length;k++){const a=b[k-1],c=b[k];if(Math.hypot(c[0]-a[0],c[1]-a[1])<6)continue;
  const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2-Math.min(40,Math.hypot(c[0]-a[0],c[1]-a[1])*.18);
  s+='<path d="M'+a[0]+' '+a[1]+' Q'+mx+' '+my+' '+c[0]+' '+c[1]+'" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 6" opacity=".75" marker-end="url(#'+mk+')"/><text x="'+mx+'" y="'+(my-6)+'" text-anchor="middle" font-size="15" font-weight="900" fill="#ffd60a" stroke="#1d1d1b" stroke-width="4" paint-order="stroke">'+k+'</text>';}
 sp.forEach(p=>{const q=p[2],vs=[q[0],q[1],q[2],q[3],q[3],q[3],q[0],q[0]],vx=vs.map(v=>v[0]).join(';'),vy=vs.map(v=>v[1]).join(';'),ty=S.tdy(p[0],17,11);
  s+='<g>'+S.tok(q[0][0],q[0][1],p[0],p[1],17,{fs:11,a:an('cx',vx)+an('cy',vy),ta:an('x',vx)+an('y',vs.map(v=>v[1]+ty).join(';'))})+'</g>';});
 if(b.length&&!b.every(v=>v[0]===b[0][0]&&v[1]===b[0][1])){const bs=[...b,b[4],b[0],b[0]];
  s+=S.ball(b[0][0],b[0][1],9,an('cx',bs.map(v=>v[0]).join(';'))+an('cy',bs.map(v=>v[1]).join(';')));}
 return s+'</svg>';
}
window.eigenSvg=(o,mini)=>animSvg(o,mini);

// ---------- register: Jeugd & Senioren (window.SEN) en Mini's ----------
// aandachtspunten die bij 'Eigen versie' ongemerkt van het origineel zijn meegekomen, niet tonen: alleen wat de trainer zelf schreef
function eigenAa(o){const a=o.aandacht||[];if(!o.van||!a.length)return a;const d=(window.SEN||[]).find(x=>x.id===o.van&&!x.eigen&&!x.club),x=(window.VWX||{})[o.van];
 const org=new Set(((d&&d.aandacht)||(x&&x.a)||[]).map(v=>Array.isArray(v)?v.join(': '):String(v)));return a.filter(v=>!org.has(v));}
function senObj(o){const p=o.p||[],geenTek=!p.some(q=>!isPion(q)),need=Math.max(1,p.filter(q=>!isTrainer(q)&&!isPion(q)).length);
 let bal=pad5(o.bal);if(!bal.length){const f=p.find(q=>!isPion(q));const v=f?f[2][0]:[280,500];bal=[v,v,v,v,v];}
 return {id:o.id,t:o.t,blok:o.blok,thema:o.thema&&o.thema.length?o.thema.slice():['inspelen'],th:Array.isArray(o.th)?o.th.slice():[],min:o.min,opzet:o.opzet||'',doel:'',stappen:o.stappen||[],aandacht:eigenAa(o),variatie:'',geenTek,
  p:p.map(q=>[q[0],q[1],q[2].map(v=>v.slice())]),bal,need,eigen:!o.club,club:!!o.club,door_naam:o.door_naam||'',vast:!o.door};}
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
.pkeig{display:block;width:100%;margin:0 0 6px;border-style:dashed!important;font-weight:700}
`;
function css(){if($('eig_css'))return;const st=document.createElement('style');st.id='eig_css';st.textContent=CSS;document.head.appendChild(st);}
function ensure(){
 if($('eigDlg'))return;css();
 const d=document.createElement('dialog');d.id='eigDlg';d.setAttribute('aria-label','Eigen oefening');document.body.appendChild(d);
 d.addEventListener('close',()=>{E=null;d.innerHTML='';});
}
const lines=v=>String(v||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,12);
const kort=(s,n)=>String(s||'').trim().slice(0,n);

// eigen.open({soort:'sen'|'mini', b, i, id (bewerken), van (id van een bestaande oefening als sjabloon)})
function open(ctx){
 ensure();ctx=ctx||{};const soort=ctx.soort==='mini'?'mini':'sen';let o=null,nieuw=true;
 if(ctx.id){o=get().find(x=>x.id===ctx.id);if(o){o=JSON.parse(JSON.stringify(o));o.aandacht=eigenAa(o);o.doel='';nieuw=false;}}
 if(!o&&ctx.data){o=ctx.data;o.id='';o.soort=soort;}
 if(!o){o={id:'',soort,t:'',min:10,blok:soort==='sen'?SBLOK[Math.max(0,ctx.b||0)]:Math.max(0,ctx.b||0),thema:[],th:ctx.th?[ctx.th]:[],ll:'',lvl:0,opzet:'',doel:'',stappen:[],aandacht:[],variatie:'',p:[],bal:[],door:false};
  if(soort==='mini'){o.lvl=(typeof S!=='undefined'&&S.lvl)||0;o.ll=['warming','onderarms','bovenhands','tactiek_team'][Math.max(0,Math.min(3,ctx.b||0))];}
  if(ctx.van)vanaf(o,ctx.van);}
 if(soort==='sen'&&typeof o.blok!=='string')o.blok=SBLOK[0];
 E={o,ctx,fase:'start',sel:-1,nieuw,soort,mini:soort==='mini',meer:!!ctx.meer,sj:sjVan(o)};
 teken();const dg=$('eigDlg');if(dg.showModal&&!dg.open)dg.showModal();else dg.setAttribute('open','');
 setTimeout(()=>{const t=$('eg_t');if(t&&!o.t)t.focus();},50);
}
// tekst (en bij Jeugd & Senioren de opstelling) overnemen van een bestaande oefening
function vanaf(o,id){
 const eo=alle().find(x=>x.id===id);
 if(eo){const c=JSON.parse(JSON.stringify(eo));['id','tijd','club','door_naam','van'].forEach(k=>delete c[k]);Object.assign(o,c,{t:kort(eo.t+' (eigen versie)',80),doel:''});o.van=id;return;}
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
function opstelling(){
 const f=E.fase;
 return '<div class="ev"><label class="t">Opstelling en animatie</label>'
  +'<div class="rw"><select id="eg_sj" aria-label="Begin met een opstelling" onchange="eigen.sjabloon(this.value)"><option value="">Begin met een opstelling…</option>'+Object.entries(SJ).filter(([k,s])=>!(s.sen&&E.mini)).map(([k,s])=>'<option value="'+k+'">'+s.n+'</option>').join('')+'</select></div>'
  +'<div class="rw" style="margin-top:6px">'+Object.entries(SOORT).map(([k,s])=>'<button type="button" onclick="eigen.voeg(\''+k+'\')">+ '+s.n+'</button>').join('')+'</div>'
  +'<div class="rw fase" role="group" aria-label="Wat sleep je?" style="margin-top:8px">'+[['start','1. Begin'],['eind','2. Looproute'],['bal','3. Bal'],['kijk','▶ Afspelen']].map(([k,n])=>'<button type="button" class="'+(f===k?'on':'')+'" onclick="eigen.fase(\''+k+'\')">'+n+'</button>').join('')+'</div>'
  +'<p class="hint" id="eg_hint">'+hint()+'</p><div id="eg_svg">'+(f==='kijk'?animSvg(E.o,E.mini):editSvg())+'</div>'
  +'<div class="rw" style="margin-top:6px">'+(f==='bal'?'<button type="button" onclick="eigen.balTerug()">Laatste baltik terug</button><button type="button" onclick="eigen.balWis()">Wis de bal</button>':'')
  +(E.sel>=0&&f!=='bal'&&f!=='kijk'?'<button type="button" onclick="eigen.weg()">Verwijder '+esc(E.o.p[E.sel]?E.o.p[E.sel][0]:'')+'</button>':'')+'</div></div>';
}
function hint(){const f=E.fase,n=E.o.p.length;
 if(f==='kijk')return 'Zo ziet de animatie eruit in de training.';
 if(f==='bal')return 'Tik in volgorde waar de bal heen gaat (maximaal 5 tikken). Tik op een speler: de bal gaat naar die speler. '+E.o.bal.length+' van 5.';
 if(!n)return 'Kies hierboven een opstelling of zet spelers neer met de knoppen. Daarna kun je ze slepen.';
 return f==='eind'?'Sleep elke speler die loopt naar waar hij naartoe gaat. De lijn toont de looproute.':'Sleep de spelers en pionnen naar hun beginplek. Tik op een speler om hem te verwijderen.';}
function editSvg(){
 const S=K();if(!S)return '';const o=E.o,f=E.fase;let s='<svg viewBox="0 0 560 680" id="eg_veld" role="application" aria-label="Veld om spelers te plaatsen">'+veld(E.mini);
 o.p.forEach((p,i)=>{if(!isPion(p))return;const v=p[2][0];s+='<g data-i="'+i+'" style="cursor:grab">'+pion(v[0],v[1])+'<circle cx="'+v[0]+'" cy="'+v[1]+'" r="22" fill="transparent"/></g>';});
 o.p.forEach((p,i)=>{if(isPion(p))return;const q=p[2];if(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])>=8)s+='<line x1="'+q[0][0]+'" y1="'+q[0][1]+'" x2="'+q[3][0]+'" y2="'+q[3][1]+'" stroke="'+S.bright(p[1])+'" stroke-width="2.5" stroke-dasharray="6 5" opacity=".75"/>';});
 if(f==='bal'||o.bal.length){const b=o.bal;for(let k=1;k<b.length;k++)s+='<line x1="'+b[k-1][0]+'" y1="'+b[k-1][1]+'" x2="'+b[k][0]+'" y2="'+b[k][1]+'" stroke="#ffd60a" stroke-width="2.5" stroke-dasharray="4 6" opacity="'+(f==='bal'?.95:.4)+'"/>';
  if(f==='bal')b.forEach((v,k)=>{s+=S.ball(v[0],v[1],10)+'<text x="'+(v[0]+14)+'" y="'+(v[1]-10)+'" font-size="15" font-weight="900" fill="#ffd60a" stroke="#1d1d1b" stroke-width="4" paint-order="stroke">'+(k+1)+'</text>';});}
 o.p.forEach((p,i)=>{if(isPion(p))return;const q=p[2],a=f==='eind'?q[3]:q[0],g=f==='eind'?q[0]:q[3];
  if(Math.hypot(g[0]-a[0],g[1]-a[1])>=8)s+='<g opacity=".3">'+S.tok(g[0],g[1],p[0],p[1],15,{fs:10})+'</g>';
  s+='<g data-i="'+i+'" style="cursor:'+(f==='bal'?'pointer':'grab')+'">'+(E.sel===i?'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="27" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>':'')+S.tok(a[0],a[1],p[0],p[1],17,{fs:11})+'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="24" fill="transparent"/></g>';});
 return s+'</svg>';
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
  +'<button type="button" class="tile" onclick="eigen.meer(\'teken\')"><div class="tleeg" style="font-size:32px">&#9998;</div><span>Zelf tekenen</span></button>';
 const tekst=[o.opzet].concat(o.stappen).filter(Boolean).join('\n');
 return '<div class="es">'
  +'<label class="t" for="eg_t"><b class="nr">1</b> Hoe heet de oefening?</label><input type="text" id="eg_t" maxlength="80" value="'+esc(o.t)+'" placeholder="Bijv. Passen op doel" oninput="eigen.tekst(\'t\',this.value)">'
  +'<label class="t" for="eg_st"><b class="nr">2</b> Wat doen de spelers? <span class="note">Gewoon opschrijven, elke stap op een nieuwe regel</span></label>'
  +'<textarea id="eg_st" rows="4" maxlength="1200" placeholder="Trainer gooit de bal over het net&#10;Speler passt naar de spelverdeler&#10;Spelverdeler zet op, speler slaat" oninput="eigen.simpelTekst(this.value)">'+esc(tekst)+'</textarea>'
  +'<label class="t"><b class="nr">3</b> Kies een tekening <span class="note">De animatie komt vanzelf in de training</span></label><div class="tiles">'+tg+'</div>'
  +'<label class="t">Duur</label><div class="rw">'+[5,10,15,20].map(m=>'<button type="button" class="'+(o.min===m?'on':'')+'" onclick="eigen.zetS(\'min\','+m+')">'+m+' min</button>').join('')+'</div>'
  +'<button type="button" class="meer" onclick="eigen.meer()">Meer aanpassen <span>soort, thema\'s, aandachtspunten, spelers verslepen</span></button>'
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
 $('eigDlg').innerHTML='<div class="eh"><h2>'+titel+'</h2><button type="button" onclick="document.getElementById(\'eigDlg\').close()">Sluiten</button></div>'
  +(E.ctx.data?'<p class="note" style="margin:10px 16px 0">Een andere trainer heeft deze oefening met je gedeeld. Pas aan wat je wilt en tik op Bewaar: dan staat hij bij jouw oefeningen (Kies zelf).</p>':'')
  +(E.meer?'<div class="eb">'+velden()+opstelling()+'</div>':simpel())
  +'<div class="ef">'+(!E.nieuw&&E.meer?'<button type="button" class="weg" onclick="eigen.wis(this)">Verwijder oefening</button>':'')
  +(E.meer||!E.nieuw?'<button type="button" onclick="eigen.deel()" title="Stuur deze oefening als link, bijvoorbeeld via WhatsApp">Deel link</button>'
  +(window.vvwClub?'<button type="button" onclick="eigen.club(1)" title="Na goedkeuring van de beheerder ziet elke trainer deze oefening">Deel met de club</button>':''):'')
  +(plek&&E.nieuw&&E.meer?'<button type="button" onclick="eigen.bewaar(false)">Alleen bewaren</button>':'')
  +'<button type="button" class="egok" onclick="eigen.bewaar('+(plek?'true':'false')+')">'+(plek&&E.nieuw?'Bewaar en zet in de training':'Bewaar')+'</button></div>';
 $('eigDlg').classList.toggle('simpel',!E.meer);
 bind();
}
function tekenOpst(){const ev=$('eigDlg').querySelector('.ev');if(!ev)return;const t=document.createElement('div');t.innerHTML=opstelling();ev.replaceWith(t.firstChild);bind();}
function tekenSvg(){const w=$('eg_svg');if(w&&E.fase!=='kijk'){w.innerHTML=editSvg();bind();}const h=$('eg_hint');if(h)h.textContent=hint();}
// slepen en tikken op het veld
// Het veld wordt bij elke beweging opnieuw getekend (nieuw <svg>-element). Daarom staat de sleepstatus hier buiten
// bind() en luistert het slepen op het hele document: zo gaat het slepen door, ook als het veld onder de muis wordt vervangen.
let DRAG=null;
function pt(e){const sv=$('eg_veld');const m=sv&&sv.getScreenCTM();if(!m)return [0,0];const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const r=p.matrixTransform(m.inverse());return [Math.round(Math.max(12,Math.min(548,r.x))),Math.round(Math.max(12,Math.min(668,r.y)))];}
function bind(){
 const sv=$('eg_veld');if(!sv)return;
 sv.ondragstart=e=>e.preventDefault();
 sv.onpointerdown=e=>{if(!E||(e.pointerType==='mouse'&&e.button!==0))return;const g=e.target.closest('[data-i]'),f=E.fase;
  if(f==='bal'){e.preventDefault();let v=pt(e);if(g){const p=E.o.p[+g.dataset.i],k=Math.min(3,E.o.bal.length);v=(p[2][k]||p[2][0]).slice();}
   if(E.o.bal.length>=5){melding('De bal heeft al 5 plekken; tik op "Laatste baltik terug"');return;}E.o.bal.push(v);tekenSvg();return;}
  if(!g)return;e.preventDefault();DRAG={i:+g.dataset.i,x:e.clientX,y:e.clientY,moved:false,id:e.pointerId};};
}
document.addEventListener('pointermove',e=>{const d=DRAG;if(!d||!E||e.pointerId!==d.id)return;
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return;d.moved=true;e.preventDefault();
 const v=pt(e),p=E.o.p[d.i];if(!p)return;const q=p[2];
 if(E.fase==='eind'&&!isPion(p))p[2]=loop(q[0],v);
 else{const mv=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])>=8;p[2]=mv?loop(v,q[3]):st(v[0],v[1]);}
 tekenSvg();},{passive:false});
const losLaten=e=>{const d=DRAG;if(!d||e.pointerId!==d.id)return;DRAG=null;if(!E)return;
 if(!d.moved){E.sel=E.sel===d.i?-1:d.i;tekenOpst();}else{const h=$('eg_hint');if(h)h.textContent=hint();}};
document.addEventListener('pointerup',losLaten);document.addEventListener('pointercancel',losLaten);
function naam(pre){const has=new Set(E.o.p.map(p=>p[0]));if(pre==='T'||pre==='SV'){if(!has.has(pre))return pre;}
 for(let i=1;i<40;i++){const n=pre+i;if(!has.has(n))return n;}return pre+Math.floor(Math.random()*900+100);}
function plekVrij(k){const own=k==='O'?[280,170]:k==='T'?[280,620]:k==='PN'?[280,450]:[280,500];
 for(let r=0;r<8;r++)for(let a=0;a<6;a++){const x=own[0]+Math.round(Math.cos(a)*r*45),y=own[1]+Math.round(Math.sin(a)*r*30);
  if(x<30||x>530||y<20||y>660)continue;if(!E.o.p.some(p=>Math.hypot(p[2][0][0]-x,p[2][0][1]-y)<36))return [x,y];}
 return own;}

const api={
 open,
 zet(k,v){if(!E)return;E.o[k]=v;if(k==='ll')E.llGezet=true;if(k==='min'||k==='ll'||k==='lvl'||k==='blok'){const f=$('eigDlg').querySelector('.eb>div');if(f){const t=document.createElement('div');t.innerHTML=velden();f.replaceWith(t.firstChild);}}},
 thema(k,on){if(!E)return;if(!Array.isArray(E.o.th))E.o.th=[];const t=new Set(E.o.th);on?t.add(k):t.delete(k);E.o.th=[...t];E.sugOff=0;const s=$('eg_sug'),f=$('eigDlg').querySelector('.eb>div');if(f){const sc=f.scrollTop;const t2=document.createElement('div');t2.innerHTML=velden();f.replaceWith(t2.firstChild);}},
 tekst(k,v){if(!E)return;E.o[k]=k==='stappen'||k==='aandacht'?lines(v):v;},
 voegAa(a){if(!E)return;E.o.aandacht=E.o.aandacht.concat([a]).slice(0,12);const t=$('eg_aa');if(t)t.value=E.o.aandacht.join('\n');const s=$('eg_sug');if(s){const n=document.createElement('div');n.innerHTML=velden();const ns=n.querySelector('#eg_sug');if(ns)s.replaceWith(ns);else s.remove();}},
 andere(){if(!E)return;E.sugOff=(E.sugOff||0)+5;const s=$('eg_sug');if(s){const n=document.createElement('div');n.innerHTML=velden();const ns=n.querySelector('#eg_sug');if(ns)s.replaceWith(ns);}},
 sjabloon(k){if(!E||!SJ[k])return;if(E.o.p.length&&!confirmZacht())return;E.o.p=JSON.parse(JSON.stringify(SJ[k].p));E.o.bal=SJ[k].bal.map(v=>v.slice());if(k==='aangever'&&!E.mini)E.o.door=true;E.sel=-1;E.fase='start';tekenOpst();},
 voeg(k){if(!E)return;const s=SOORT[k];if(E.o.p.length>=24){melding('Maximaal 24 spelers en pionnen');return;}const v=plekVrij(k);E.o.p.push([naam(s.pre),s.k,st(v[0],v[1])]);if(E.fase==='kijk'||E.fase==='bal')E.fase='start';E.sel=-1;tekenOpst();},
 weg(){if(!E||E.sel<0)return;E.o.p.splice(E.sel,1);E.sel=-1;tekenOpst();},
 fase(f){if(!E)return;E.fase=f;E.sel=-1;tekenOpst();},
 balTerug(){if(!E)return;E.o.bal.pop();tekenSvg();},
 balWis(){if(!E)return;E.o.bal=[];tekenSvg();},
 bewaar,wis,deel,club:clubDeel,
 kies(k){if(!E)return;E.sj=k;if(k!=='eigen'&&SJ[k]){E.o.p=JSON.parse(JSON.stringify(SJ[k].p));E.o.bal=SJ[k].bal.map(v=>v.slice());if(k==='aangever'&&!E.mini)E.o.door=true;}
  const w=$('eigDlg').querySelector('.tiles');if(w)w.querySelectorAll('.tile').forEach(b=>{const on=(b.getAttribute('onclick')||'').includes("'"+k+"'");b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});},
 simpelTekst(v){if(!E)return;const l=lines(v);E.o.stappen=l;E.o.opzet='';},
 zetS(k,v){if(!E)return;E.o[k]=v;$('eigDlg').querySelectorAll('.es .rw button').forEach(b=>b.classList.toggle('on',b.textContent===v+' min'));},
 meer(w){if(!E)return;E.meer=true;if(E.o.stappen.length&&!E.o.opzet&&E.o.stappen.length===1){E.o.opzet=E.o.stappen[0];E.o.stappen=[];}teken();
  if(w==='teken'){E.fase='start';const ev=$('eigDlg').querySelector('.ev');if(ev)ev.scrollIntoView({block:'start'});}}
};
let zachtT=0;
function confirmZacht(){if(Date.now()-zachtT<4000)return true;zachtT=Date.now();melding('Kies nog een keer om de huidige opstelling te vervangen');const s=$('eg_sj');if(s)s.value='';return false;}
window.eigen=api;

function bewaar(plaats){
 if(!E)return;const o=E.o;o.t=kort(o.t,80);
 if(!o.t){melding('Geef de oefening eerst een naam');const t=$('eg_t');if(t)t.focus();return;}
 raad();o.min=Math.max(1,Math.min(60,+o.min||10));o.opzet=kort(o.opzet,600);o.variatie=kort(o.variatie,300);o.doel=kort(o.doel,300);
 if(!o.id)o.id=nieuwId();o.soort=E.soort;o.tijd=Date.now();
 const L=get().filter(x=>x.id!==o.id);L.unshift(o);
 if(!put(L)){melding('Bewaren lukt niet in deze browser');return;}
 sync();
 const ctx=E.ctx,nieuw=E.nieuw;
 if(E.mini){const a=window.eigenMini(o.id);if(window.miniEigen){if(plaats&&ctx.b!=null&&ctx.b>=0)window.miniEigen.plaats(ctx.b,ctx.i,a);else window.miniEigen.ververs();}}
 else{const d=(window.SEN||[]).find(x=>x.id===o.id);if(window.senEigen&&d){if(plaats&&ctx.b!=null&&ctx.b>=0)window.senEigen.plaats(ctx.b,ctx.i,d);else window.senEigen.ververs();}}
 if(window.vvwAcc)window.vvwAcc.bewaard();
 $('eigDlg').close();
 melding((nieuw?'Eigen oefening bewaard':'Wijziging bewaard')+(window.vvwAcc&&window.vvwAcc.aan()?' (ook online)':' op dit apparaat')+(plaats&&nieuw?' en in de training gezet':''));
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
function pak(o){return b64(JSON.stringify({v:1,s:o.soort,t:o.t,m:o.min,b:o.blok,th:o.thema,t2:o.th,ll:o.ll,l:o.lvl,op:o.opzet,st:o.stappen,aa:o.aandacht,va:o.variatie,dr:o.door?1:0,p:o.p,bl:o.bal}));}
function uitpak(c){const x=JSON.parse(unb64(c));if(!x||x.v!==1)return null;const n=v=>Array.isArray(v)&&v.length===2&&v.every(z=>typeof z==='number'&&isFinite(z))?[Math.max(0,Math.min(560,Math.round(v[0]))),Math.max(0,Math.min(680,Math.round(v[1])))]:null;
 const soort=x.s==='mini'?'mini':'sen',txt=(v,k)=>kort(typeof v==='string'?v:'',k),lst=v=>(Array.isArray(v)?v:[]).filter(z=>typeof z==='string').map(z=>kort(z,300)).slice(0,12);
 const p=(Array.isArray(x.p)?x.p:[]).slice(0,24).map(q=>{if(!Array.isArray(q)||typeof q[0]!=='string'||!Array.isArray(q[2]))return null;const pos=q[2].map(n).filter(Boolean);if(pos.length!==4)return null;
  const kl=Object.values(SOORT).map(z=>z.k).includes(q[1])?q[1]:'#ffcc00';return [q[0].replace(/[^A-Za-z0-9]/g,'').slice(0,4)||'A',kl,pos];}).filter(Boolean);
 return {soort,t:txt(x.t,80),min:Math.max(1,Math.min(60,+x.m||10)),blok:soort==='sen'?(SBLOK.includes(x.b)?x.b:'tech'):Math.max(0,Math.min(3,+x.b||0)),
  thema:lst(x.th).filter(k=>STHEMA[k]),th:lst(x.t2).filter(k=>(window.SENTHN||{})[k]),ll:MLL[x.ll]?x.ll:'warming',lvl:Math.max(0,Math.min(5,+x.l||0)),opzet:txt(x.op,600),doel:'',stappen:lst(x.st),aandacht:lst(x.aa),variatie:txt(x.va,300),door:!!x.dr,p,bal:(Array.isArray(x.bl)?x.bl:[]).map(n).filter(Boolean).slice(0,5)};}
function deel(){
 if(!E)return;const o=E.o;if(!kort(o.t,80)){melding('Geef de oefening eerst een naam');return;}o.soort=E.soort;
 const url=location.origin+location.pathname+'#eigen='+pak(o),tekst='Oefening "'+o.t+'" uit de trainersapp van VV Woudenberg. Open de link om hem te bekijken en te bewaren:';
 if(navigator.share){navigator.share({title:o.t,text:tekst,url}).catch(()=>{});return;}
 (navigator.clipboard?navigator.clipboard.writeText(tekst+' '+url):Promise.reject()).then(()=>melding('Link gekopieerd: plak hem in WhatsApp of een mail'),()=>{window.prompt('Kopieer deze link',url);});
}
function vanLink(){
 const h=location.hash.slice(1);if(!/^eigen=/.test(h))return;
 try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
 let o=null;try{o=uitpak(h.slice(6));}catch(e){}
 if(!o){melding('Deze link kan niet geopend worden');return;}
 try{if(typeof setView==='function')setView(o.soort==='mini'?'gen':'sen');}catch(e){}
 setTimeout(()=>open({soort:o.soort,data:o}),300);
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
  e=>{btn.disabled=false;melding(e&&e.status===403?'Delen met de club staat nog niet aan':'Versturen lukt nu niet (geen internet?)');});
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
