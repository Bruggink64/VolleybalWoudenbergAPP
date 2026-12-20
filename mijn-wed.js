// mijn-wed.js – Wedstrijdmodus ("Langs de lijn") en Nabeschouwing per wedstrijd (december 2026).
// Alleen voor officiële trainers van het team en de beheerder; gegevens staan in vvw.mijnteam (en bij een gedeeld
// team in teamdata/<team-id>, zodat co-trainers alles samen zien en spelers/ouders het nooit zien).
//
// 1. Wedstrijdmodus: rustig scherm voor langs de lijn met:
//    - 5-1 veld per set (set 1 t/m 5) + snelle rotatie-klikker (+1 kloksgewijs doordraaien vanaf de beginrotatie,
//      waarbij MID1 en MID2 echt mee voor- en achterin draaien en de libero achterin invalt);
//    - speeltijd-/setteller per speler over de sets heen + 2-tiks wisselen vanaf de bank (beide spelers tellen mee in die set);
//    - scoutingnotities van de huidige tegenstander + snelle notitie maken langs de lijn.
// 2. Nabeschouwing per wedstrijd: per gespeelde wedstrijd snelle thema-chips + "Wat ging goed" en "Waar op trainen".
(function(){
'use strict';
const esc=VVW.esc;
const THEMAS=['Opslag','Pass','Spelverdeling','Aanval','Blok','Verdediging','Systeem & posities','Inzet & sfeer'];
const SCOUT_TIPS=['Sterke aanvaller','Snelle midden','Gevaarlijke opslag','Zwakke pass','Goed blok','Klein blok','Veel tips','Sterke verdediging','Lange rally’s','Zwakke opslag'];
const MAXNAB=35,MAXTXT=500,MAXST=1000;
const KLOK=[1,6,5,4,3,2]; // kloksgewijs doordraaien op het veld: pos 2 -> 1 (serveert), 1 -> 6, 6 -> 5, 5 -> 4, 4 -> 3, 3 -> 2
const RKLEUR={SV:'#38bdf8',DIA:'#fb7185',PL1:'#ffd100',PL2:'#fbbf24',MID1:'#c084fc',MID2:'#a78bfa',LIB:'#34d399'};

const O=()=>window.vvwMijnOpst;
const H=()=>window.HM||null;
const SV=()=>window.vvwSpelers||null;
const skey=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const naamIk=()=>{try{return localStorage.getItem('vvw.account.naam')||'';}catch(e){return '';}};
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const kortNaam=n=>{const hm=H();return hm&&hm.isW(n)?(hm.isWb&&hm.isWb(n)?'Woudenberg '+hm.teamVan(n):hm.teamVan(n)):String(n||'');};
const tegVan=w=>{const hm=H();return w?(hm&&hm.isW(w.a)?w.b:w.a):'';};
const onsSets=w=>{const hm=H(),wij=hm&&(hm.isW(w.a)||(hm.isX&&hm.isX(w.a)));return wij?[w.sa,w.sb]:[w.sb,w.sa];};
const dagIso=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});
const nlKort=ms=>new Date(ms).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'});

// unieke sleutel per gespeelde wedstrijd: speeldag + tegenstander (zodat 2 wedstrijden op één dag apart blijven)
function wedSleutel(u){
 if(!u)return '';
 const d=u.t?dagIso(u.t):'onbekend',opp=skey(kortNaam(tegVan(u))).slice(0,24)||'wed';
 return d+'_'+opp;
}

// ---------- opstelling & echte doordraai tijdens een set ----------
const WMSETS=5;
const opKey=n=>n===1?'opst':'opst'+n;
const opVan=(t,n)=>(t&&t[opKey(n)])||{};
const opRot=(t,n)=>{const r=+((t&&t.opstR||{})[n]);return r>=1&&r<=6?r:1;};
const opAantal=o=>{const mo=O();return mo?mo.opAantal(o):Object.keys(o||{}).filter(k=>o[k]).length;};

function basisStartPos(r){
 const ROT1={SV:1,PL1:2,MID1:3,DIA:4,PL2:5,LIB:6};
 let p=ROT1;
 try{if(typeof rotPos==='function'){const x=rotPos(r);if(Object.keys(x).length===6)p=x;}}catch(e){}
 const u=Object.assign({},p);
 if('LIB' in u&&!('MID2' in u)){u.MID2=u.LIB;delete u.LIB;}
 return u;
}
// posities na `draai` (0..5) keer kloksgewijs doordraaien vanaf beginrotatie `r0`
function gedraaidPos(r0,draai){
 const s=basisStartPos(r0),d=((draai%6)+6)%6,u={};
 Object.keys(s).forEach(rol=>{
  const idx=KLOK.indexOf(s[rol]);
  u[rol]=idx>=0?KLOK[(idx+d)%6]:s[rol];
 });
 return u;
}

// rugnummers van aangemelde spelers met akkoord (als beschikbaar)
function nrMap(teamNaam){
 const s=SV(),L=s&&s.lijst?s.lijst(teamNaam):null,m={};
 if(L&&Array.isArray(L.l))L.l.forEach(a=>{if(a.status==='ok'&&a.rol!=='ouder'&&a.naam&&a.nr)m[a.naam.trim().toLowerCase()]=a.nr;});
 return m;
}

// speeltijd (sets) per speler over set 1..5: basis/huidig in opst + iedereen die via een wissel in die set speelde (t.wmSub)
function setTelling(t,namen){
 const per={},alle=new Set(namen);
 for(let s=1;s<=WMSETS;s++){
  const o=opVan(t,s);
  Object.values(o).forEach(n=>{if(n)alle.add(n);});
  const ex=(t.wmSub&&Array.isArray(t.wmSub[s]))?t.wmSub[s]:[];
  ex.forEach(n=>{if(n)alle.add(n);});
 }
 [...alle].forEach(n=>{per[n]=[];});
 for(let s=1;s<=WMSETS;s++){
  const o=opVan(t,s),inSet=new Set(Object.values(o).filter(Boolean));
  ((t.wmSub&&t.wmSub[s])||[]).forEach(n=>{if(n)inSet.add(n);});
  inSet.forEach(n=>{if(per[n])per[n].push(s);});
 }
 return per;
}

// ---------- CSS ----------
function css(){
 if(document.getElementById('mwCss'))return;
 const s=document.createElement('style');s.id='mwCss';
 s.textContent='dialog.wm,dialog.nb{border:0;padding:0;background:var(--card,#101a2c);color:var(--ink,#e8eefc);box-shadow:0 22px 64px rgba(0,0,0,.55)}'
 +'dialog.wm::backdrop,dialog.nb::backdrop{background:rgba(4,9,18,.74)}'
 +'dialog.wm{width:min(760px,100vw);max-width:100vw;max-height:100dvh;border-radius:18px}'
 +'@media(max-width:760px){dialog.wm{width:100vw;height:100dvh;max-height:100dvh;border-radius:0}}'
 +'dialog.nb{width:min(560px,95vw);max-height:92dvh;border-radius:18px}'
 +'.wm-top{position:sticky;top:0;z-index:10;background:var(--card,#101a2c);border-bottom:1px solid var(--line,#26344d);padding:12px 16px 10px}'
 +'.wm-tk{display:flex;align-items:center;justify-content:space-between;gap:10px}'
 +'.wm-tk h2{margin:0;font:800 20px/1.15 var(--disp,inherit)}.wm-tk small{display:block;font:500 12.5px/1.3 system-ui,sans-serif;color:var(--mut,#9fb0cc)}'
 +'.wm-sluit{border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:10px;padding:7px 13px;font:700 14px var(--disp,inherit);min-height:38px}'
 +'.wm-sets{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}'
 +'.wm-sets button{border-radius:999px;padding:6px 12px;font:700 13.5px var(--disp,inherit);border:1px solid var(--line);background:var(--chip);color:var(--ink)}'
 +'.wm-sets button[aria-pressed="true"]{background:var(--acc,#ffd100);color:#1d1d1b;border-color:var(--acc,#ffd100)}'
 +'.wm-sets small{opacity:.78;font-weight:600;margin-left:3px}'
 +'.wm-body{padding:14px 16px calc(22px + env(safe-area-inset-bottom,0px));display:grid;gap:16px}'
 +'.wm-draai{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:14px;background:#141821;border:1px solid #2b3240;color:#fff}'
 +'.wm-dk{display:flex;align-items:center;gap:8px;flex:1 1 auto}'
 +'.wm-dbtn{min-height:46px;border:0;border-radius:12px;font:800 15px/1 var(--disp,inherit);padding:0 14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}'
 +'.wm-dbtn.terug{background:#252b37;color:#e8eefc;padding:0 12px;min-width:46px}'
 +'.wm-dbtn.vooruit{background:#ffd100;color:#1d1d1b;flex:1 1 auto;font-size:16px}'
 +'.wm-dinfo{text-align:center;min-width:118px;line-height:1.18}.wm-dinfo b{display:block;font:800 17px var(--disp,inherit);color:#ffd100}.wm-dinfo small{font-size:12px;color:#b6c0d1}'
 +'.wm-dsub{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;width:100%;padding-top:6px;border-top:1px solid rgba(255,255,255,.1);font-size:12.5px;color:#cbd5e1}'
 +'.wm-dsub button{background:#252b37;color:#fff;border:1px solid #394253;border-radius:8px;padding:4px 9px;font-size:12.5px;font-weight:600}'
 +'.wm-veld{padding:0 12px 12px;border-radius:18px;background:#252b36;border:1px solid #3a4252}'
 +'.wm-net{display:flex;align-items:center;height:22px;margin:0 -2px}.wm-net span{flex:1;height:12px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 1px,transparent 1px 7px),#11131a;border-top:3px solid #ffd100;border-bottom:2px solid #ffd100}.wm-net i{width:6px;height:22px;border-radius:3px;background:#11131a;border:1px solid #4b5262}'
 +'.wm-court{padding:10px 8px;border:3px solid #fff;border-top-width:4px;background:linear-gradient(180deg,#46526b,#394359)}'
 +'.wm-rij{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}'
 +'.wm-3m{position:relative;height:3px;background:#fff;margin:10px -8px}.wm-3m span{position:absolute;right:6px;top:3px;font:700 10px var(--disp,inherit);color:rgba(255,255,255,.85)}'
 +'.wm-plek{position:relative;border:2px solid transparent;background:rgba(255,255,255,.04);border-radius:14px;padding:8px 4px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;min-width:0;text-align:center}'
 +'.wm-plek:hover{background:rgba(255,255,255,.12)}.wm-plek.kies{border-color:#ffd100;background:rgba(255,209,0,.18)}'
 +'.wm-zn{position:absolute;left:6px;top:3px;font:800 22px/1 var(--disp,inherit);color:rgba(255,209,0,.4)}'
 +'.wm-shirt{position:relative;width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 14.5px/1 var(--disp,inherit);color:#0b1220;background:var(--rk,#94a3b8);border:3px solid #fff}'
 +'.wm-plek.leeg .wm-shirt{background:rgba(255,255,255,.14);border:2px dashed rgba(255,255,255,.85);color:#fff}'
 +'.wm-bal{position:absolute;right:-7px;top:-5px;width:20px;height:20px;border-radius:50%;border:2px solid #0e1116;background:conic-gradient(from 20deg,#ffd100 0 33%,#fff 0 66%,#2563eb 0)}'
 +'.wm-nm{max-width:100%;padding:2px 8px;border-radius:999px;background:rgba(11,18,32,.86);font:800 14px/1.2 var(--disp,inherit);color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'.wm-plek.leeg .wm-nm{background:transparent;font-weight:700;font-size:12.5px}'
 +'.wm-rl{font-size:10.5px;font-weight:700;color:rgba(255,255,255,.92);white-space:nowrap}'
 +'.wm-lv{font-size:10px;font-weight:800;background:#34d399;color:#06281c;border-radius:999px;padding:1px 7px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'.wm-libbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding:7px 10px;border-radius:12px;background:#171b24;border:1px solid #2d3545;color:#fff;font-size:13.5px}'
 +'.wm-libbar button{border:1px solid #3c4659;background:#242b38;color:#fff;border-radius:999px;padding:5px 12px;font-weight:700;font-size:13px}'
 +'.wm-libbar button.kies{border-color:#ffd100;background:#ffd100;color:#1d1d1b}'
 +'.wm-wissel{padding:10px 12px;border-radius:12px;background:rgba(255,209,0,.14);border:2px solid var(--acc,#ffd100);display:grid;gap:8px}'
 +'.wm-wissel p{margin:0;font-size:13.5px;font-weight:650}'
 +'.wm-wchips{display:flex;flex-wrap:wrap;gap:6px}'
 +'.wm-wchips button{border-radius:999px;padding:7px 12px;font-size:13.5px;font-weight:700;background:var(--card);color:var(--ink);border:1px solid var(--line)}'
 +'.wm-wchips button.prim{background:var(--acc,#ffd100);color:#1d1d1b;border-color:var(--acc,#ffd100)}'
 +'.wm-vak{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--chip)}'
 +'.wm-vak h3{margin:0 0 6px;font:700 15.5px var(--disp,inherit);display:flex;align-items:center;justify-content:space-between;gap:8px}'
 +'.wm-bank{display:flex;flex-wrap:wrap;gap:7px}'
 +'.wm-sp{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:6px 11px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:650;cursor:pointer}'
 +'.wm-sp.kies{border:2px solid var(--acc,#ffd100);background:rgba(255,209,0,.16)}'
 +'.wm-sp em{font-style:normal;font-size:11.5px;font-weight:800;padding:1px 7px;border-radius:999px;background:var(--chip);color:var(--mut)}'
 +'.wm-sp em.nul{background:#fde68a;color:#78350f}'
 +'.wm-sp small{color:var(--mut);font-weight:500;font-size:12px}'
 +'.wm-stlijst{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:5px}'
 +'.wm-stlijst li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:9px;background:var(--card);font-size:13.5px}'
 +'.wm-sdots{display:inline-flex;gap:4px;align-items:center}'
 +'.wm-sdot{display:inline-grid;place-items:center;width:24px;height:22px;border-radius:6px;font-size:11px;font-weight:700;background:var(--chip);color:var(--mut)}'
 +'.wm-sdot.aan{background:var(--acc,#ffd100);color:#1d1d1b}'
 +'.wm-tips{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}'
 +'.wm-tips button{border-radius:999px;padding:4px 10px;font-size:12px;background:var(--card);border:1px solid var(--line);color:var(--ink)}'
 +'.wm-vak textarea,.nb-in textarea{font:inherit;width:100%;box-sizing:border-box;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 10px;resize:vertical}'
 /* nabeschouwing kaartjes & dialoog */
 +'.nb-in{padding:18px 18px 16px;display:grid;gap:12px}'
 +'.nb-in h2{margin:0;font:800 20px/1.2 var(--disp,inherit)}.nb-sub{margin:0;font-size:13.5px;color:var(--mut)}'
 +'.nb-chips{display:flex;flex-wrap:wrap;gap:6px}'
 +'.nb-chips button{border-radius:999px;padding:6px 12px;font-size:13px;font-weight:650;border:1px solid var(--line);background:var(--chip);color:var(--ink)}'
 +'.nb-chips button[aria-pressed="true"]{background:var(--acc,#ffd100);color:#1d1d1b;border-color:var(--acc,#ffd100)}'
 +'.nb-in label{display:grid;gap:4px;font-size:13.5px;font-weight:650}'
 +'.nb-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
 +'.nb-act .prim{background:var(--acc,#ffd100);color:#1d1d1b;border-color:var(--acc,#ffd100);font:700 14px var(--disp,inherit);padding:9px 16px;border-radius:10px}'
 +'.mj-nab{margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--chip);border-left:3px solid var(--acc,#ffd100);font-size:13px;display:grid;gap:4px}'
 +'.mj-nab-th{display:flex;flex-wrap:wrap;gap:4px}'
 +'.mj-nab-th span{font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:999px;background:var(--card);border:1px solid var(--line)}'
 +'.mj-nab p{margin:0;line-height:1.35}.mj-nab small{color:var(--mut);font-size:12px}'
 +'.mj-uknop{flex:none;align-self:center}'
 +'.mj-nab-draad{margin:8px 0;padding:9px 12px;border-radius:10px;background:var(--chip);font-size:13px}';
 document.head.appendChild(s);
}

// =====================================================================
// 1. WEDSTRIJDMODUS ("LANGS DE LIJN")
// =====================================================================
let wmDlg=null,wmCtx=null;
// wmCtx: {leesTeam, bewaarTeam, spelersVan, volgendeW, set:1, draai:{1:0..5}, selRol:null, selBank:null, wisselPaar:{1:{PL1:'Lotte'}}, scTekst:null, alleSets:false}

function wmOpen(cfg){
 css();
 if(!wmDlg){
  wmDlg=document.createElement('dialog');
  wmDlg.id='wmDlg';
  wmDlg.className='wm noprint';
  wmDlg.setAttribute('aria-label','Wedstrijdmodus langs de lijn');
  document.body.appendChild(wmDlg);
 }
 const t=cfg.leesTeam();if(!t)return;
 const w=cfg.volgendeW?cfg.volgendeW(t):null,opp=tegVan(w);
 wmCtx={
  leesTeam:cfg.leesTeam,
  bewaarTeam:cfg.bewaarTeam,
  spelersVan:cfg.spelersVan,
  volgendeW:cfg.volgendeW,
  openNab:cfg.openNab,
  set:cfg.startSet||1,
  draai:{1:0,2:0,3:0,4:0,5:0},
  selRol:null,
  selBank:null,
  laatsteWissel:{}, // per set {rol: vorigeNaam} zodat 1-tik terugwisselen makkelijk is
  opp:opp||'',
  scDraft:null,
  toonTelling:false
 };
 if(!wmDlg.open){wmDlg.showModal?wmDlg.showModal():wmDlg.setAttribute('open','');}
 wmTeken();
 wmDlg.scrollTop=0;
}

function scoutVan(t,naam){
 const o=(t&&t.scout)||{},k=skey(naam);if(!k)return null;
 if(o[k])return o[k].x?Object.assign({k},o[k]):null;
 const q=Object.keys(o).find(x=>o[x]&&o[x].x&&(x.endsWith(k)||k.endsWith(x)));
 return q?Object.assign({k:q},o[q]):null;
}

function bewaarScoutInTeam(t,naam,tekst){
 const k=skey(naam);if(!k)return;
 const o=Object.assign({},t.scout&&typeof t.scout==='object'?t.scout:{});
 const best=Object.keys(o).find(q=>q===k||(o[q]&&o[q].x&&(q.endsWith(k)||k.endsWith(q))))||k;
 o[best]={n:String(naam).slice(0,60),x:String(tekst||'').trim().slice(0,MAXST),d:naamIk().slice(0,40),t:Date.now()};
 const ks=Object.keys(o).sort((p,q)=>(o[q].t||0)-(o[p].t||0));ks.slice(40).forEach(q=>delete o[q]);
 t.scout=o;
}

function wmZetSpeler(t,setNr,rol,naam){
 const k=opKey(setNr),oud=(t[k]||{})[rol]||'';
 t[k]=Object.assign({},t[k]||{});
 if(naam)t[k][rol]=naam;else delete t[k][rol];
 // stond dezelfde speler op een andere plek in deze set, maak die andere plek vrij bij een wissel zodat niemand dubbel staat
 if(naam){
  Object.keys(t[k]).forEach(r=>{if(r!==rol&&t[k][r]===naam)delete t[k][r];});
 }
 // beide spelers (wie eruit ging en wie erin kwam) registreren voor de speeltijd-teller van deze set
 if(oud&&naam&&oud!==naam){
  t.wmSub=Object.assign({},t.wmSub||{});
  const sL=new Set(Array.isArray(t.wmSub[setNr])?t.wmSub[setNr]:[]);
  sL.add(oud);sL.add(naam);
  t.wmSub[setNr]=[...sL].slice(0,30);
  (wmCtx.laatsteWissel[setNr]=wmCtx.laatsteWissel[setNr]||{})[rol]=oud;
 }
}

function wmTeken(){
 if(!wmDlg||!wmDlg.open||!wmCtx)return;
 const t=wmCtx.leesTeam();if(!t){wmDlg.close();return;}
 const mo=O(),ROLLEN=mo?mo.ROLLEN:[['SV','Spelverdeler'],['DIA','Diagonaal'],['PL1','Passer-loper 1'],['PL2','Passer-loper 2'],['MID1','Midden 1'],['MID2','Midden 2'],['LIB','Libero']];
 const SVPOS=mo?mo.SVPOS:[1,6,5,4,3,2],RN=Object.fromEntries(ROLLEN);
 const P=wmCtx.spelersVan(t),namen=P.map(p=>p.naam),nrs=nrMap(t.team);
 const s=wmCtx.set,o=opVan(t,s),r0=opRot(t,s),dr=wmCtx.draai[s]||0;
 const pos=gedraaidPos(r0,dr),opPos={};Object.keys(pos).forEach(k=>{opPos[pos[k]]=k;});
 const svNu=pos.SV||SVPOS[r0-1],rotNu=SVPOS.indexOf(svNu)+1||r0;
 const w=wmCtx.volgendeW?wmCtx.volgendeW(t):null,opp=wmCtx.opp||tegVan(w);
 const hm=H();
 let live='';
 try{if(w&&hm&&hm.LIVE){const L=hm.LIVE[hm.liveKey(w)];if(L&&L.stand)live=' · LIVE '+(Array.isArray(L.stand)?L.stand.join('–'):L.stand);}}catch(e){}

 const fmtNaam=nm=>{if(!nm)return '';const nr=nrs[nm.trim().toLowerCase()];return (nr?'#'+nr+' ':'')+nm;};
 const telling=setTelling(t,namen);
 const inVeld=new Set(Object.values(o).filter(Boolean));
 const bank=namen.filter(n=>!inVeld.has(n));
 const lw=wmCtx.laatsteWissel[s]||{};

 // 1. bovenbalk + setkiezer
 let h='<div class="wm-top"><div class="wm-tk"><div><h2>Langs de lijn · '+esc(t.team)+'</h2>'
  +'<small>'+(opp?'Tegen '+esc(kortNaam(opp))+live:'Wedstrijdmodus · opstelling, rotaties &amp; wissels')+'</small></div>'
  +'<button type="button" class="wm-sluit" data-wma="sluit">Sluiten</button></div>'
  +'<div class="wm-sets" role="group" aria-label="Kies de set">'+[1,2,3,4,5].map(n=>{
   const a=opAantal(opVan(t,n));
   if(n===5&&!a&&s!==5&&opAantal(opVan(t,4))===0)return '';
   return '<button type="button" data-wmset="'+n+'" aria-pressed="'+(n===s)+'">Set '+n+(a?'<small>'+a+'/7</small>':'')+'</button>';
  }).join('')+'</div></div>';

 h+='<div class="wm-body">';

 // 2. rotatie-klikker tijdens de set
 h+='<div class="wm-draai"><div class="wm-dk">'
  +'<button type="button" class="wm-dbtn terug" data-wmd="-1" aria-label="Eén rotatie terug">&#8634; &minus;1</button>'
  +'<div class="wm-dinfo"><b>Rotatie '+rotNu+'</b><small>SV op pos '+svNu+(dr?' · +'+dr+' gedraaid':' · beginstand')+'</small></div>'
  +'<button type="button" class="wm-dbtn vooruit" data-wmd="1">&#8635; +1 Draai</button></div>'
  +'<div class="wm-dsub"><span>Begint set '+s+' in <b>rotatie '+r0+'</b> (SV op '+SVPOS[r0-1]+')</span>'
  +'<span>'+(dr?'<button type="button" data-wma="resetrot">Terug naar begin</button> ':'')
  +'<button type="button" data-wmstart="-1" aria-label="Vorige beginrotatie">Start &lsaquo;</button> '
  +'<button type="button" data-wmstart="1" aria-label="Volgende beginrotatie">Start &rsaquo;</button></span></div></div>';

 // als set leeg is en vorige set wel gevuld: snelle kopieerknop
 if(!opAantal(o)&&s>1&&opAantal(opVan(t,s-1))){
  h+='<div class="wm-wissel"><p>Set '+s+' is nog leeg.</p><div class="wm-wchips"><button type="button" class="prim" data-wma="kopie">Neem opstelling van set '+(s-1)+' over</button></div></div>';
 }

 // 3. het veld (met MID1 en MID2 op hun echte gedraaide plek + libero-indicatie achterin)
 const achterMid= k=>(k==='MID1'||k==='MID2')&&[1,6,5].includes(pos[k]);
 const spelerVak=(k,pNr)=>{
  const nm=o[k]||'',srv=pNr===1,isSel=wmCtx.selRol===k;
  const libLabel=achterMid(k)&&o.LIB?'<span class="wm-lv">'+(srv?'na service ':'')+'&#8644; '+esc(o.LIB)+' (LIB)</span>':'';
  const wTerug=lw[k]&&lw[k]!==nm?'<span class="wm-lv" style="background:#fde68a;color:#78350f">&#8617; '+esc(lw[k])+'</span>':'';
  return '<button type="button" class="wm-plek'+(nm?'':' leeg')+(isSel?' kies':'')+'" data-wmrol="'+k+'" style="--rk:'+(RKLEUR[k]||'#94a3b8')+'" aria-label="Positie '+pNr+' '+esc(RN[k]||k)+(nm?': '+nm:': kies speler')+'">'
   +'<span class="wm-zn" aria-hidden="true">'+pNr+'</span>'
   +'<span class="wm-shirt">'+k.replace(/\d$/,'<sub>$&</sub>')+(srv?'<i class="wm-bal" title="Serveert"></i>':'')+'</span>'
   +'<b class="wm-nm">'+(nm?esc(fmtNaam(nm)):'+ Kies')+'</b>'
   +'<span class="wm-rl">'+(srv?'Serveert · ':'')+esc(RN[k]||k)+'</span>'
   +libLabel+wTerug+'</button>';
 };

 h+='<div class="wm-veld"><div class="wm-net" aria-hidden="true"><i></i><span></span><i></i></div><div class="wm-court">'
  +'<div class="wm-rij">'+[4,3,2].map(n=>spelerVak(opPos[n],n)).join('')+'</div>'
  +'<div class="wm-3m" aria-hidden="true"><span>3 m</span></div>'
  +'<div class="wm-rij">'+[5,6,1].map(n=>spelerVak(opPos[n],n)).join('')+'</div></div>'
  +'<div class="wm-libbar"><span><b style="color:#34d399">LIB</b> Libero: <b>'+(o.LIB?esc(fmtNaam(o.LIB)):'geen')+'</b></span>'
  +'<button type="button" class="'+(wmCtx.selRol==='LIB'?'kies':'')+'" data-wmrol="LIB">'+(o.LIB?'Wijzig libero':'+ Kies libero')+'</button></div></div>';

 // actief wisselpaneel als een plek in het veld of een bankspeler is aangetikt
 if(wmCtx.selRol){
  const r=wmCtx.selRol,huidig=o[r]||'',terug=lw[r]&&lw[r]!==huidig?lw[r]:'';
  const keuzes=bank.concat(namen.filter(n=>!bank.includes(n)&&n!==huidig));
  h+='<div class="wm-wissel"><p>'+(huidig?'Wissel <b>'+esc(huidig)+'</b> ('+esc(RN[r]||r)+') met:':'Kies speler voor <b>'+esc(RN[r]||r)+'</b>:')+'</p>'
   +'<div class="wm-wchips">'
   +(terug?'<button type="button" class="prim" data-wmzet="'+esc(terug)+'">&#8617; Terugwissel '+esc(fmtNaam(terug))+'</button>':'')
   +keuzes.filter(n=>n!==terug).map(n=>{
    const cnt=(telling[n]||[]).length,opBank=bank.includes(n);
    return '<button type="button"'+(opBank&&!terug?' class="prim"':'')+' data-wmzet="'+esc(n)+'">'+esc(fmtNaam(n))+' <small>('+(opBank?'bank · ':'in veld · ')+cnt+(cnt===1?' set':' sets')+')</small></button>';
   }).join('')
   +(huidig?'<button type="button" data-wmzet="">Leegmaken</button>':'')
   +'<button type="button" data-wma="wstop">Annuleren</button></div>'
   +(!namen.length?'<p class="note" style="margin:0">Voeg eerst spelers toe bij Mijn team &gt; Kaarten.</p>':'')+'</div>';
 }else if(wmCtx.selBank){
  h+='<div class="wm-wissel"><p>Tik in het veld op de speler die je wilt wisselen voor <b>'+esc(wmCtx.selBank)+'</b>.</p>'
   +'<div class="wm-wchips"><button type="button" data-wma="wstop">Annuleren</button></div></div>';
 }

 // 4. bank & speeltijd (sets) per speler
 const alleSp=Object.keys(telling).sort((a,b)=>(telling[a].length-telling[b].length)||a.localeCompare(b,'nl'));
 h+='<section class="wm-vak"><h3><span>Wissels op de bank ('+bank.length+')</span>'
  +(alleSp.length?'<button type="button" class="mj-klein" data-wma="telling">'+(wmCtx.toonTelling?'Verberg speeltijd':'Alle spelers &amp; sets ('+alleSp.length+')')+'</button>':'')+'</h3>';
 if(!namen.length){
  h+='<p class="note" style="margin:0">Er staan nog geen spelers in dit team. Zet de voornamen bij Mijn team &gt; Kaarten.</p>';
 }else if(!bank.length){
  h+='<p class="note" style="margin:0">Iedereen uit je spelerslijst staat in set '+s+' opgesteld. Tik op een speler in het veld om te wisselen.</p>';
 }else{
  h+='<p class="note" style="margin:0 0 8px">Tik op een bankspeler en daarna op een plek in het veld om te wisselen. Het getal telt in hoeveel sets iemand speelt.</p>'
   +'<div class="wm-bank">'+bank.map(n=>{
    const cnt=(telling[n]||[]).length,kies=wmCtx.selBank===n;
    return '<button type="button" class="wm-sp'+(kies?' kies':'')+'" data-wmbank="'+esc(n)+'"><span>'+esc(fmtNaam(n))+'</span><em class="'+(cnt===0?'nul':'')+'">'+cnt+(cnt===1?' set':' sets')+'</em></button>';
   }).join('')+'</div>';
 }
 if(wmCtx.toonTelling&&alleSp.length){
  const maxS=Math.max(4,...alleSp.map(n=>Math.max(0,...(telling[n]||[]))));
  const cols=Array.from({length:maxS},(_,i)=>i+1);
  h+='<ul class="wm-stlijst">'+alleSp.map(n=>{
   const ss=telling[n]||[];
   return '<li><span><b>'+esc(fmtNaam(n))+'</b>'+(inVeld.has(n)?' <small style="color:var(--mut)">· nu in set '+s+'</small>':'')+'</span>'
    +'<span class="wm-sdots">'+cols.map(c=>'<i class="wm-sdot'+(ss.includes(c)?' aan':'')+'" title="Set '+c+'">S'+c+'</i>').join('')
    +' <b style="min-width:44px;text-align:right;font-size:12.5px">'+ss.length+'&times;</b></span></li>';
  }).join('')+'</ul>';
 }
 h+='</section>';

 // 5. scouting van deze tegenstander + snelle notitie langs de lijn
 const sc=opp?scoutVan(t,opp):null;
 const scVal=wmCtx.scDraft!=null?wmCtx.scDraft:(sc?sc.x:'');
 h+='<section class="wm-vak"><h3><span>Scouting &amp; notitie'+(opp?' · '+esc(kortNaam(opp)):'')+'</span></h3>';
 if(!opp){
  h+='<label style="display:grid;gap:4px;font-size:13px;font-weight:650;margin-bottom:8px">Tegenstander<input id="wmOppIn" maxlength="60" placeholder="Bijv. Keistad DS 2" value="'+esc(wmCtx.opp)+'" style="font:inherit;padding:7px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)"></label>';
 }
 h+='<textarea id="wmScoutTxt" rows="3" maxlength="'+MAXST+'" aria-label="Scouting en notities langs de lijn" placeholder="Bijv. nr 7 slaat scherp diagonaal; korte opslag op pos 4 werkt goed.">'+esc(scVal)+'</textarea>'
  +'<div class="wm-tips">'+SCOUT_TIPS.map(x=>'<button type="button" data-wmtip="'+esc(x)+'">+ '+esc(x)+'</button>').join('')+'</div>'
  +'<div class="nb-act"><button type="button" class="prim" data-wma="scbewaar">Notitie bewaren</button>'
  +(sc&&sc.d?'<span class="note">Laatst bewaard door '+esc(sc.d)+'</span>':'')+'</div>'
  +'</section>';

 h+='</div>';
 const stTop=wmDlg.scrollTop;
 wmDlg.innerHTML=h;
 wmDlg.scrollTop=stTop;
 wmKoppel();
}

function wmKoppel(){
 const d=wmDlg,on=(q,fn)=>d.querySelectorAll(q).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 const leesDraft=()=>{
  const tx=d.querySelector('#wmScoutTxt');if(tx)wmCtx.scDraft=tx.value;
  const oi=d.querySelector('#wmOppIn');if(oi)wmCtx.opp=oi.value.trim();
 };
 const mut=fn=>{
  leesDraft();
  const t=wmCtx.leesTeam();if(!t)return;
  fn(t);
  wmCtx.bewaarTeam(t,true);
  wmTeken();
 };
 on('[data-wma="sluit"]',()=>wmDlg.close());
 on('[data-wmset]',b=>{leesDraft();wmCtx.set=+b.dataset.wmset;wmCtx.selRol=null;wmCtx.selBank=null;wmCtx.scDraft=null;wmTeken();});
 on('[data-wmd]',b=>{leesDraft();const s=wmCtx.set;wmCtx.draai[s]=((wmCtx.draai[s]||0)+ +b.dataset.wmd+6)%6;wmTeken();});
 on('[data-wma="resetrot"]',()=>{leesDraft();wmCtx.draai[wmCtx.set]=0;wmTeken();});
 on('[data-wmstart]',b=>mut(t=>{
  const s=wmCtx.set;t.opstR=Object.assign({},t.opstR||{});
  t.opstR[s]=(opRot(t,s)-1+ +b.dataset.wmstart+6)%6+1;
  wmCtx.draai[s]=0;
 }));
 on('[data-wma="kopie"]',()=>mut(t=>{
  const s=wmCtx.set;if(s<2)return;
  t[opKey(s)]=Object.assign({},opVan(t,s-1));
  t.opstR=Object.assign({},t.opstR||{});t.opstR[s]=opRot(t,s-1);
  wmCtx.draai[s]=0;
  melding('Set '+(s-1)+' overgenomen naar set '+s);
 }));
 on('[data-wmrol]',b=>{
  leesDraft();
  const rol=b.dataset.wmrol;
  if(wmCtx.selBank){
   const nm=wmCtx.selBank;wmCtx.selBank=null;wmCtx.selRol=null;
   mut(t=>{wmZetSpeler(t,wmCtx.set,rol,nm);});
   melding(nm+' gewisseld naar '+rol);
   return;
  }
  wmCtx.selRol=wmCtx.selRol===rol?null:rol;
  wmTeken();
 });
 on('[data-wmbank]',b=>{
  leesDraft();
  const nm=b.dataset.wmbank;
  if(wmCtx.selRol){
   const rol=wmCtx.selRol;wmCtx.selRol=null;wmCtx.selBank=null;
   mut(t=>{wmZetSpeler(t,wmCtx.set,rol,nm);});
   melding(nm+' staat erin');
   return;
  }
  wmCtx.selBank=wmCtx.selBank===nm?null:nm;
  wmTeken();
 });
 on('[data-wmzet]',b=>{
  const rol=wmCtx.selRol,nm=b.dataset.wmzet;
  wmCtx.selRol=null;wmCtx.selBank=null;
  if(!rol)return;
  mut(t=>{wmZetSpeler(t,wmCtx.set,rol,nm);});
 });
 on('[data-wma="wstop"]',()=>{leesDraft();wmCtx.selRol=null;wmCtx.selBank=null;wmTeken();});
 on('[data-wma="telling"]',()=>{leesDraft();wmCtx.toonTelling=!wmCtx.toonTelling;wmTeken();});
 const tx=d.querySelector('#wmScoutTxt');
 if(tx)tx.oninput=()=>{wmCtx.scDraft=tx.value;};
 const oi=d.querySelector('#wmOppIn');
 if(oi)oi.oninput=()=>{wmCtx.opp=oi.value.trim();};
 on('[data-wmtip]',b=>{
  if(!tx)return;
  const r=tx.value.replace(/\s+$/,'');
  tx.value=(r?r+'\n':'')+'• '+b.dataset.wmtip+': ';
  wmCtx.scDraft=tx.value;tx.focus();
  try{tx.setSelectionRange(tx.value.length,tx.value.length);}catch(e){}
 });
 on('[data-wma="scbewaar"]',()=>{
  leesDraft();
  const opp=wmCtx.opp||'Algemeen';
  const t=wmCtx.leesTeam();if(!t)return;
  bewaarScoutInTeam(t,opp,wmCtx.scDraft||'');
  wmCtx.scDraft=null;
  wmCtx.bewaarTeam(t,false);
  melding('Notitie bewaard'+(wmCtx.opp?' bij '+kortNaam(wmCtx.opp):''));
  wmTeken();
 });
}

// =====================================================================
// 2. NABESCHOUWING PER WEDSTRIJD (ALLEEN VOOR TRAINERS)
// =====================================================================
let nbDlg=null,nbCtx=null;
// nbCtx: {u, key, leesTeam, bewaarTeam, naBewaar, th:Set, g:'', tr:'', zeker:false}

function nabVan(t,uOfKey){
 const o=(t&&t.nab&&typeof t.nab==='object')?t.nab:{};
 const k=typeof uOfKey==='string'?uOfKey:wedSleutel(uOfKey);
 const x=k&&o[k];
 return (x&&(x.g||x.tr||(Array.isArray(x.th)&&x.th.length)))?Object.assign({k},x):null;
}

function nabLijst(t){
 const o=(t&&t.nab&&typeof t.nab==='object')?t.nab:{};
 return Object.keys(o).map(k=>nabVan(t,k)).filter(Boolean).sort((a,b)=>String(b.d0||'').localeCompare(String(a.d0||''))||(b.t||0)-(a.t||0));
}

function bewaarNab(t,u,data){
 const k=wedSleutel(u);if(!k)return;
 const o=Object.assign({},t.nab&&typeof t.nab==='object'?t.nab:{});
 const opp=kortNaam(tegVan(u)),os=onsSets(u);
 o[k]={
  n:String(opp||'').slice(0,60),
  u:(isFinite(os[0])&&isFinite(os[1]))?(os[0]+'-'+os[1]):'',
  d0:u.t?dagIso(u.t):'',
  th:Array.isArray(data.th)?data.th.filter(x=>THEMAS.includes(x)).slice(0,8):[],
  g:String(data.g||'').trim().slice(0,MAXTXT),
  tr:String(data.tr||'').trim().slice(0,MAXTXT),
  d:naamIk().slice(0,40),
  t:Date.now()
 };
 // maximaal 35 wedstrijden per team bewaren (oudste eerst opruimen)
 const ks=Object.keys(o).sort((a,b)=>(o[b].t||0)-(o[a].t||0));
 ks.slice(MAXNAB).forEach(q=>delete o[q]);
 t.nab=o;
}

function nbOpen(u,cfg){
 if(!u)return;
 css();
 if(!nbDlg){
  nbDlg=document.createElement('dialog');
  nbDlg.id='nbDlg';
  nbDlg.className='nb noprint';
  nbDlg.setAttribute('aria-label','Nabeschouwing wedstrijd');
  document.body.appendChild(nbDlg);
 }
 const t=cfg.leesTeam();if(!t)return;
 const best=nabVan(t,u);
 nbCtx={
  u,
  leesTeam:cfg.leesTeam,
  bewaarTeam:cfg.bewaarTeam,
  naBewaar:cfg.naBewaar,
  th:new Set((best&&best.th)||[]),
  g:(best&&best.g)||'',
  tr:(best&&best.tr)||'',
  bestaand:!!best,
  zeker:false
 };
 if(!nbDlg.open){nbDlg.showModal?nbDlg.showModal():nbDlg.setAttribute('open','');}
 nbTeken();
}

function nbTeken(){
 if(!nbDlg||!nbDlg.open||!nbCtx)return;
 const u=nbCtx.u,t=nbCtx.leesTeam()||{},opp=kortNaam(tegVan(u)),os=onsSets(u),sets=String(u.sets||'').split(/,\s*/).filter(Boolean);
 let h='<form class="nb-in" id="nbForm" novalidate>'
  +'<div><h2>Nabeschouwing</h2><p class="nb-sub">'+esc(kortNaam(u.a))+' – '+esc(kortNaam(u.b))+' <b>'+u.sa+'-'+u.sb+'</b> · '+esc(nlKort(u.t))+(sets.length?' ('+esc(sets.join(', '))+')':'')+'</p></div>'
  +'<div><b style="font-size:13.5px;display:block;margin-bottom:6px">Waar zat het vandaag in?</b>'
  +'<div class="nb-chips" role="group" aria-label="Thema’s van deze wedstrijd">'+THEMAS.map(x=>'<button type="button" data-nbth="'+esc(x)+'" aria-pressed="'+nbCtx.th.has(x)+'">'+esc(x)+'</button>').join('')+'</div></div>'
  +'<label>&#128077; Wat ging goed?<textarea name="g" rows="3" maxlength="'+MAXTXT+'" placeholder="Bijv. goede servicedruk in set 1 en 2, rust in de pass en veel energie.">'+esc(nbCtx.g)+'</textarea></label>'
  +'<label>&#127919; Waar op trainen?<textarea name="tr" rows="3" maxlength="'+MAXTXT+'" placeholder="Bijv. korte opslag verwerken en sneller loskomen van het net na het blok.">'+esc(nbCtx.tr)+'</textarea></label>'
  +'<p class="note" style="margin:0">'+(t.gid?'Alleen zichtbaar voor de trainers van '+esc(t.team)+'. Spelers en ouders zien dit niet.':'Alleen jij ziet deze nabeschouwing.')+'</p>'
  +'<div class="nb-act"><button type="submit" class="prim">Bewaren</button>'
  +(nbCtx.bestaand?'<button type="button" data-nba="wis">'+(nbCtx.zeker?'Zeker weten?':'Wissen')+'</button>':'')
  +'<button type="button" data-nba="sluit" style="margin-left:auto">Sluiten</button></div></form>';
 nbDlg.innerHTML=h;
 const f=nbDlg.querySelector('#nbForm');
 const lees=()=>{nbCtx.g=f.g.value;nbCtx.tr=f.tr.value;};
 nbDlg.querySelectorAll('[data-nbth]').forEach(b=>b.onclick=()=>{lees();const x=b.dataset.nbth;if(nbCtx.th.has(x))nbCtx.th.delete(x);else nbCtx.th.add(x);nbCtx.zeker=false;nbTeken();});
 nbDlg.querySelector('[data-nba="sluit"]').onclick=()=>nbDlg.close();
 const wb=nbDlg.querySelector('[data-nba="wis"]');
 if(wb)wb.onclick=()=>{
  lees();
  if(!nbCtx.zeker){nbCtx.zeker=true;nbTeken();return;}
  const tm=nbCtx.leesTeam();if(!tm)return;
  bewaarNab(tm,u,{th:[],g:'',tr:''});
  nbCtx.bewaarTeam(tm,false);
  nbDlg.close();
  melding('Nabeschouwing gewist');
  if(nbCtx.naBewaar)nbCtx.naBewaar();
 };
 f.onsubmit=e=>{
  e.preventDefault();lees();
  if(!nbCtx.g.trim()&&!nbCtx.tr.trim()&&!nbCtx.th.size){f.g.focus();melding('Kies een thema of vul kort in wat goed ging of beter kan');return;}
  const tm=nbCtx.leesTeam();if(!tm)return;
  bewaarNab(tm,u,{th:[...nbCtx.th],g:nbCtx.g,tr:nbCtx.tr});
  nbCtx.bewaarTeam(tm,false);
  nbDlg.close();
  melding('Nabeschouwing tegen '+opp+' bewaard');
  if(nbCtx.naBewaar)nbCtx.naBewaar();
 };
}

// weergave onder een uitslagregel op Mijn team (alleen voor trainers)
function nabKaartHtml(t,u){
 const n=nabVan(t,u);if(!n)return '';
 css();
 return '<div class="mj-nab">'
  +(n.th&&n.th.length?'<div class="mj-nab-th">'+n.th.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')
  +(n.g?'<p><b>&#128077; Goed:</b> '+esc(n.g).replace(/\n/g,'<br>')+'</p>':'')
  +(n.tr?'<p><b>&#127919; Trainen:</b> '+esc(n.tr).replace(/\n/g,'<br>')+'</p>':'')
  +(n.d?'<small>'+esc(n.d)+(n.t?' · '+esc(new Date(n.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'})):'')+'</small>':'')
  +'</div>';
}

// rode draad als er meerdere nabeschouwingen met thema's zijn
function nabDraadHtml(t){
 const L=nabLijst(t);if(L.length<2)return '';
 const tel={};L.forEach(n=>(n.th||[]).forEach(x=>{tel[x]=(tel[x]||0)+1;}));
 const top=Object.entries(tel).sort((a,b)=>b[1]-a[1]).slice(0,3);
 if(!top.length)return '';
 css();
 return '<p class="mj-nab-draad"><b>Rode draad ('+L.length+' nabeschouwingen):</b> '+top.map(([x,c])=>esc(x)+' ('+c+'&times;)').join(' · ')+'</p>';
}

window.vvwMijnWed={
 THEMAS,
 wedSleutel,
 wmOpen,
 nbOpen,
 nabVan,
 nabLijst,
 nabKaartHtml,
 nabDraadHtml
};
})();
