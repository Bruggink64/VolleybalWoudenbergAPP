// spel.js – minispel "Net-duik" met teamhighscore (december 2026).
// Spelers (met akkoord van de trainer) en trainers van een gedeeld team spelen tegen elkaar:
//   spelscores/<team-id>_<uid>  {team, uid, naam (voornaam), score, dur (ms), tijd}
// Alleen je beste score wordt bewaard. Teamgenoten zien elkaars voornaam en score; geen e-mail, geen achternaam.
// Anti-valsspelen: de regels (tools/firestore.rules) eisen dat de speeltijd minstens 0,3 s per punt is en
// de score maximaal 1000; het spel zelf houdt daar rekening mee (zie GRAV hieronder).
// Zuinig: er loopt alleen een animatie zolang je speelt; daarna staat alles stil.
(function(){
'use strict';
const COL='spelscores',OCOL='ouderscores',BK='vvw.spelbest2.';
const sl=(col,id)=>col===OCOL?'o:'+id:id; // sleutel voor ranglijst en lokaal record per lijst
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const F=()=>window.vvwFire||null;
const SV=()=>window.vvwSpelers||null;
const tid=t=>{const S=SV();return S&&S.teamId?S.teamId(t):String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30);};
const best=id=>{try{return +localStorage.getItem(BK+id)||0;}catch(e){return 0;}};
const zetBest=(id,n)=>{try{localStorage.setItem(BK+id,String(n));}catch(e){}};
const voornaam=()=>{let n='';try{n=localStorage.getItem('vvw.account.naam')||'';}catch(e){}n=String(n).trim().split(/\s+/)[0]||'';return n.slice(0,30)||'Speler';};
const ververs=()=>{try{if(window.mijnVerversen)mijnVerversen();}catch(e){}};
const rv={}; // ranglijst per team: {l:[{naam,score,uid,id}], ik:uid, t:ms, fout}
const week=()=>Math.floor((Date.now()-345600000)/604800000); // zelfde som als spelWeek() in de regels: elke maandag 00:00 UTC (01:00 of 02:00 in Nederland) een nieuwe week
let modus='week',bezig=false,raf=0,spel=null;
const rt={l:[],t:0}; // teamscores van alle teams (spelteams, elk uur bijgewerkt door tools/spel-teams.mjs)
const wsc=a=>a.wk===week()?a.ws:0; // weekscore van een ranglijstregel
let spelCv=null;
window.vvwSpelBezig=()=>bezig&&!!spelCv&&spelCv.isConnected;

function css(){
 if(document.getElementById('spel-css'))return;
 const s=document.createElement('style');s.id='spel-css';
 s.textContent='.sp-wrap{position:relative;margin:8px 0;max-width:440px;border-radius:14px;overflow:hidden;border:1px solid var(--line,#2a3340);background:#0b121b}'
 +'.sp-fsb{position:absolute;top:8px;left:8px;z-index:3;width:36px;height:36px;padding:0;border:0;border-radius:10px;background:rgba(6,10,16,.55);color:#fff;font:700 18px system-ui,sans-serif;line-height:36px;cursor:pointer}'
 +'.sp-pauzeb{position:absolute;top:8px;left:52px;z-index:3;height:36px;padding:0 12px;border:0;border-radius:10px;background:rgba(6,10,16,.55);color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}'
 +'.sp-muzb{position:absolute;top:44px;right:4px;z-index:3;width:44px;height:44px;padding:0;border:0;background:none;color:#fff;opacity:.8;font:700 20px/44px system-ui,sans-serif;cursor:pointer}.sp-muzb[aria-pressed=false]{opacity:.45;text-decoration:line-through}'
 +'.sp-wrap.sp-fs .sp-pauzeb{top:max(8px,env(safe-area-inset-top));left:calc(max(8px,env(safe-area-inset-left)) + 44px)}'
 +'.sp-wrap.sp-fs{position:fixed;inset:0;z-index:100000;max-width:none;width:auto;height:100dvh;margin:0;border:0;border-radius:0;background:#06090e;display:flex;justify-content:center;align-items:center}.sp-wrap.sp-fs canvas{width:auto}.sp-wrap.sp-fs .sp-fsb{top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left))}'
 +'.sp-wrap canvas{display:block;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}'
 +'.sp-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(6,10,16,.72);text-align:center;padding:16px;color:#fff}'
 +'.sp-ov b{font:700 22px var(--disp,inherit)}.sp-ov p{margin:0;font-size:14px;opacity:.85}'
 +'.sp-ov button,.sp-kaart button{border:0;border-radius:10px;padding:11px 20px;font:700 16px var(--disp,inherit);background:var(--acc,#f5c518);color:#111;cursor:pointer}'
 +'.sp-top{contain:layout paint;display:flex;justify-content:space-between;align-items:baseline;max-width:440px;margin:4px 0}.sp-top b{font:700 28px var(--disp,inherit)}.sp-top span{color:var(--mut,#9aa4b2);font-size:14px}'
 +'.sp-rang{list-style:none;margin:6px 0;padding:0;max-width:440px}'
 +'.sp-rang li{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:10px;border:1px solid var(--line,#2a3340);margin-bottom:6px;background:var(--card,#141b24)}'
 +'.sp-rang li.ik{border-color:var(--acc,#f5c518)}.sp-rang li i{font-style:normal;width:26px;text-align:center;color:var(--mut,#9aa4b2);font-weight:700}'
 +'.sp-rang li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sp-rang li b{font:700 18px var(--disp,inherit)}'
 +'.sp-rang li button{border:0;background:none;color:var(--mut,#9aa4b2);font-size:12px;text-decoration:underline;padding:4px}'
 +'.sp-modus{display:flex;gap:6px;margin:6px 0}.sp-modus button{border:1px solid var(--line,#2a3340);background:var(--card,#141b24);color:var(--mut,#9aa4b2);border-radius:999px;padding:8px 14px;font:600 14px var(--disp,inherit)}.sp-modus button[aria-selected=true]{background:var(--acc,#f5c518);color:#111;border-color:var(--acc,#f5c518)}'
 +'.sp-kaart{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:10px 0;padding:12px 14px;border-radius:14px;border:1px solid var(--line,#2a3340);background:var(--card,#141b24)}'
 +'.sp-kaart p{margin:0}.sp-kaart small{display:block;font-size:14px;color:var(--mut,#9aa4b2)}';
 document.head.appendChild(s);
}

// mag deze gebruiker zijn score delen? speler met akkoord (geen ouder), of trainer van een gedeeld team
function mag(team,trainer){
 if(trainer)return true;
 const S=SV();if(!S)return false;const st=S.status(team)||{};
 return st.status==='ok';
}
// welke lijst hoort bij deze gebruiker: ouders hebben een eigen ranglijst, apart van de spelers
const kolVan=(team,trainer)=>{if(trainer)return COL;const S=SV(),st=S&&S.status?S.status(team)||{}:{};return (st.rol||'speler')==='ouder'?OCOL:COL;};

async function laad(team,opt){
 const id=tid(team),f=F(),col=(opt&&opt.col)||COL,k=sl(col,id);if(!f||!f.vraag||!id)return;
 const r=rv[k]||(rv[k]={l:[],t:0});
 if(r.laden||(!(opt&&opt.nu)&&Date.now()-r.t<30000))return;
 r.laden=true;
 try{
  const u=await f.user();
  const docs=await f.vraag(col,'team',id,100);
  r.l=docs.map(d=>{const x=d.fields||{};return {id:d.name.split('/').pop(),uid:(x.uid||{}).stringValue||'',naam:(x.naam||{}).stringValue||'Speler',score:+((x.score||{}).integerValue||0),wk:+((x.wk||{}).integerValue||-1),ws:+((x.wscore||{}).integerValue||0),rol:(x.rol||{}).stringValue||''};})
   .filter(a=>a.score>0).sort((a,b)=>b.score-a.score||a.naam.localeCompare(b.naam,'nl'));
  r.ik=u&&u.uid||'';r.fout='';
 }catch(e){r.fout=e&&e.status===403?'regels':'net';}
 r.laden=false;r.t=Date.now();
 const el=document.getElementById(col===OCOL?'sp-rang-o':'sp-rang'),w=document.querySelector('.sp-wrap');
 if(el&&r.beh!==undefined&&w&&tid(w.dataset.team)===id)el.innerHTML=rangHtml(team,r.beh,col);else if(!bezig)ververs();
}
const weekBest=k=>{const r=rv[k];if(!r)return 0;const m=r.l.find(a=>a.uid&&a.uid===r.ik);return m?wsc(m):0;};
const ikScore=k=>{const r=rv[k];if(!r)return 0;const m=r.l.find(a=>a.uid&&a.uid===r.ik);return m?m.score:0;};

async function laadTeams(nu){
 const f=F();if(!f||!f.lijst||rt.laden||(!nu&&Date.now()-rt.t<60000))return;rt.laden=true;
 try{const j=await f.lijst('spelteams',100),d=Array.isArray(j)?j:(j&&j.documents)||[];
  rt.l=d.filter(x=>x.name.split('/').pop()!=='_top').map(x=>{const q=x.fields||{},n=k=>+((q[k]||{}).integerValue||0);return {id:x.name.split('/').pop(),naam:(q.naam||{}).stringValue||'',tot:n('totaal'),aant:n('aantal'),wtot:+((q.wk||{}).integerValue||-1)===week()?n('wtotaal'):0,waant:+((q.wk||{}).integerValue||-1)===week()?n('waantal'):0};});rt.fout='';}
 catch(e){rt.fout=e&&e.status===403?'regels':'net';}
 rt.laden=false;rt.t=Date.now();
 const el=document.getElementById('sp-teams');if(el)el.innerHTML=teamsHtml(el.dataset.team);else if(!bezig)ververs();
}
// de naam die de beheerder heeft ingesteld (rollen/<uid>.naam) ook in je eigen regel van de Top 3 van de club
let nsDone=false;
window.vvwSpelNaam=()=>{nsDone=false;return naamSync(1);};
async function naamSync(zelf){
 const f=F();if(nsDone||!f||!f.user||!f.lees||!f.schrijf)return;
 try{const u=await f.user();if(!u||!u.bevestigd)return;nsDone=true;
  const r=await f.lees('rollen',u.uid),rn=r&&r.fields&&r.fields.naam&&r.fields.naam.stringValue,vn=String((zelf===1&&!rn?u.naam:rn)||'').trim().split(/\s+/)[0].slice(0,30);if(!vn)return;
  const o=await f.lees('spelclub',u.uid),q=o&&o.fields;if(!q||!q.naam||q.naam.stringValue===vn)return;
  const g=k=>q[k]&&q[k].stringValue||'';
  const velden={uid:{stringValue:u.uid},naam:{stringValue:vn},team:{stringValue:g('team')},tnaam:{stringValue:g('tnaam')},score:{integerValue:String(+((q.score||{}).integerValue||0))},tijd:{timestampValue:new Date().toISOString()}};
  if(g('rol'))velden.rol={stringValue:g('rol')};
  await f.schrijf('spelclub',u.uid,velden);clubNieuw();
 }catch(e){nsDone=false;}
}
// de Top 3 van de club (met alle scores) staat in home.js: window.vvwClubTop
const clubNieuw=()=>{if(window.vvwClubTop)vvwClubTop.nieuw();};
function teamsHtml(team){
 const id=tid(team);
 if(!rt.t&&rt.laden)return '<p class="note">Teamscores laden&hellip;</p>';
 if(rt.fout)return '<p class="note">De teamscores zijn er nog niet (of er is geen verbinding).</p>';
 const wk=modus==='week',L=rt.l.filter(a=>(wk?a.wtot:a.tot)>0).sort((a,b)=>(wk?b.wtot-a.wtot:b.tot-a.tot)||a.naam.localeCompare(b.naam,'nl'));
 if(!L.length)return '<p class="note">'+(wk?'Deze week staat er nog geen teamscore. ':'')+'De teamscores worden elk uur bijgewerkt.</p>';
 return '<ol class="sp-rang">'+L.slice(0,12).map((a,i)=>'<li class="'+(a.id===id?'ik':'')+'"><i>'+(i<3?['&#129351;','&#129352;','&#129353;'][i]:i+1)+'</i><span>'+esc(a.naam||a.id.toUpperCase())+' <small style="color:var(--mut)">('+(wk?a.waant:a.aant)+' '+((wk?a.waant:a.aant)===1?'speler':'spelers')+')</small></span><b>'+(wk?a.wtot:a.tot)+'</b></li>').join('')+'</ol>'
  +'<p class="note">Teamscore = de som van de beste scores van de spelers van een team. Een team met meer spelers heeft dus een voordeel; het aantal staat erbij.</p>';
}
const modusIn=()=>'<div class="sp-modus" id="sp-modus" role="tablist"><button type="button" data-spel="modus" data-m="week" aria-selected="'+(modus==='week')+'">Deze week</button><button type="button" data-spel="modus" data-m="ooit" aria-selected="'+(modus==='ooit')+'">Alle tijden</button></div>'
 +'<p class="note" style="margin:2px 0 6px">'+(modus==='week'?'De weeklijst begint elke maandag opnieuw. Je beste score ooit blijft staan bij Alle tijden.':'Je beste score ooit; die wordt nooit gereset.')+'</p>';
const modusHtml=()=>'<div id="sp-mw">'+modusIn()+'</div>';
function lijstenNieuw(){ // in het paneel de lijsten opnieuw tekenen (na wisselen tussen week en alle tijden)
 const w=document.querySelector('.sp-wrap');if(!w)return;const team=w.dataset.team,id=tid(team);
 const m=document.getElementById('sp-mw');if(m)m.innerHTML=modusIn();
 [['sp-rang',COL],['sp-rang-o',OCOL]].forEach(([e,c])=>{const el=document.getElementById(e);if(el)el.innerHTML=rangHtml(team,(rv[sl(c,id)]||{}).beh,c);});
 }

// ---------- weergave ----------
function rangHtml(team,beheerder,col){
 col=col||COL;const id=tid(team),r=rv[sl(col,id)];
 if(!r||(!r.t&&r.laden))return '<p class="note">Teamranglijst laden&hellip;</p>';
 if(r.fout==='regels')return '<p class="note">De teamranglijst staat er bijna: de beheerder moet de regels nog aanzetten. Je eigen beste score blijft op dit apparaat staan.</p>';
 if(r.fout)return '<p class="note">De ranglijst kon niet geladen worden (geen verbinding?).</p>';
 const wk=modus==='week',L=(wk?r.l.filter(a=>wsc(a)>0).sort((a,b)=>wsc(b)-wsc(a)||a.naam.localeCompare(b.naam,'nl')):r.l);
 if(!L.length)return '<p class="note">'+(wk?'Deze week heeft nog niemand gescoord. Wees de eerste!':'Nog niemand op de ranglijst. Wees de eerste!')+'</p>';
 return '<ol class="sp-rang">'+L.slice(0,15).map((a,i)=>'<li class="'+(a.uid&&a.uid===r.ik?'ik':'')+'"><i>'+(i<3?['&#129351;','&#129352;','&#129353;'][i]:i+1)+'</i><span>'+esc(a.naam)+(a.uid&&a.uid===r.ik?' (jij)':'')+(a.rol==='trainer'?' <small style="color:var(--mut,#9aa4b2)">trainer</small>':'')+'</span><b>'+(wk?wsc(a):a.score)+'</b>'
  +(beheerder?'<button type="button" data-spel="naam" data-col="'+col+'" data-id="'+esc(a.id)+'" data-n="'+esc(a.naam)+'">naam</button>':'')+'</li>').join('')+'</ol>';
}

// melding bij een nieuw teamrecord (pushspel/<apparaat>, tools/spel-teams.mjs): lichte melding, hooguit één per uur per team
const meldAan=team=>{const P=window.vvwPush;return !!(P&&P.spelStaatAan&&P.spelStaatAan(team));};
function meldHtml(team){
 const P=window.vvwPush;if(!P||!P.spelAan)return '';
 const k=P.kan?P.kan():'uit';if(k==='uit'||k==='nee')return '';
 if(k==='ios-beginscherm')return '<p class="note">Voor meldingen op een iPhone zet je de app eerst op je beginscherm.</p>';
 const aan=meldAan(team);
 return '<div class="sp-kaart" id="sp-pm"><p><b>Melding bij een nieuw teamrecord</b><small>'+(aan?'Aan: je krijgt een lichte melding als iemand het record van je team verbreekt.':'Krijg een lichte melding als iemand het record van je team verbreekt.')+'</small></p>'
  +'<button type="button" data-spel="pm" data-team="'+esc(team)+'">'+(aan?'Zet uit':'Zet aan')+'</button></div><p class="note" id="sp-pmf"></p>';
}
function paneel(team,opt){
 css();opt=opt||{};
 const id=tid(team),deel=mag(team,opt.trainer),col=kolVan(team,opt.trainer),k=sl(col,id);
 laad(team,{col});inhaal(team,col);(rv[k]||(rv[k]={l:[],t:0})).beh=!!opt.beheerder;
 if(col===OCOL&&!opt.trainer){laad(team,{col:COL});}
 if(opt.trainer){laad(team,{col:OCOL});(rv[sl(OCOL,id)]||(rv[sl(OCOL,id)]={l:[],t:0})).beh=!!opt.beheerder;}
 balPlaat();naamSync();
 const b=Math.max(best(k),ikScore(k));
 return '<h3 style="margin-top:4px">Net-duik</h3>'
  +'<p class="note">Vlieg met de Woudenberg-bal door de volleybalnetten: tik om omhoog te vliegen. Elk net is 1 punt, een gouden bal is 3 punten. Raak je een net of de vloer, dan is het klaar. Rechtsboven in het veld zet je met het luidsprekertje al het geluid uit, en met de muzieknoot alleen de muziek.</p>'
  +'<div class="sp-top"><b id="sp-sc">0</b><span>Jouw beste: <b style="font:inherit;color:var(--ink)" id="sp-best">'+b+'</b></span></div>'
  +'<div class="sp-wrap" data-team="'+esc(team)+'" data-spdeel="'+(deel?1:0)+'" data-col="'+col+'"><canvas id="sp-cv" width="400" height="500"></canvas><button type="button" class="sp-fsb" data-spel="fs" aria-label="Volledig scherm" title="Volledig scherm">&#9974;</button><button type="button" class="sp-pauzeb" data-spel="pauze" aria-label="Pauzeer het spel" title="Pauzeer het spel" style="display:none">&#10074;&#10074; Pauze</button>'
  +'<div class="sp-ov" id="sp-ov"><b>Klaar voor de duik?</b><p>Vlieg tussen de netten door.</p><button type="button" data-spel="start">Speel</button></div></div>'
  +(deel?'':'<p class="note">Je score telt pas mee voor het team als je bent aangemeld en je trainer akkoord heeft gegeven. Je beste score staat op dit apparaat.</p>')
  +(window.vvwLive?vvwLive.kaart():'')
  +modusHtml()+'<h3>'+(col===OCOL?'Ranglijst ouders':'Teamranglijst')+'</h3><div id="'+(col===OCOL?'sp-rang-o':'sp-rang')+'">'+rangHtml(team,opt.beheerder,col)+'</div>'
  +(col===OCOL?'<p class="note">Dit is de ranglijst van de ouders van je team, los van de spelers. Daaronder zie je de spelers.</p>':'')
  +(col===OCOL&&!opt.trainer?'<h3>Ranglijst spelers</h3><div id="sp-rang">'+rangHtml(team,false,COL)+'</div>':'')
  +(opt.trainer?'<h3>Ranglijst ouders</h3><div id="sp-rang-o">'+rangHtml(team,opt.beheerder,OCOL)+'</div>':'')
  +(window.vvwClubTop?vvwClubTop.html():'')
  +meldHtml(team);
}

function kaart(team){
 css();const id=tid(team),col=kolVan(team),k=sl(col,id);laad(team,{col});inhaal(team,col);
 const r=rv[k],b=Math.max(best(k),ikScore(k));
 let sub=col===OCOL?'Haal de hoogste score van de ouders':'Haal de hoogste score van je team';
 if(r&&r.l.length){const i=r.l.findIndex(a=>a.uid&&a.uid===r.ik);sub=(i>=0?'Plek '+(i+1)+' van '+r.l.length+' in je team':'Aan kop: '+esc(r.l[0].naam)+' met '+r.l[0].score);}
 return '<div class="sp-kaart"><p><b>Net-duik</b><small>'+(b?'Jouw beste: '+b+' · ':'')+sub+'</small></p><button type="button" data-tab="spel">Speel</button></div>';
}

// ---------- spel: Net-duik ----------
// Vlieg met de Woudenberg-bal door de volleybalnetten (tik = omhoog). Elk net is 1 punt, een gouden bal is 3 punten.
// Zuinig: de animatielus loopt alleen tijdens het vliegen; in het wachtscherm en bij game over staat alles stil.
// Rekenregel voor de regels (dur >= 300 ms per punt): een gouden bal staat alleen bij elk derde net, dus er zijn
// nooit meer dan ca. 2,8 punten per seconde mogelijk (bij maximale snelheid ruim 360 ms per punt).
// Live duel (live.js, wrap._live): beide telefoons rekenen exact dezelfde baan uit (vaste stappen, zelfde zaad, tempo naar het aantal netten en niet
// naar je score). Dan hoeft er alleen over de lijn wanneer de ander tikte, en vliegt zijn bal hier precies goed door de netten.
const LSTAP=240,LTEMPO=1.7; // stappen per seconde; een net telt voor het tempo als 1,7 punt
const toeval=z=>()=>{z=(z+0x6D2B79F5)|0;let t=Math.imul(z^(z>>>15),1|z);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
const GRAV=1260,FLAP=-425,MAXV=580,PAD='vvw.spelgeluid';
const logoEl=()=>document.querySelector('img.logo');
// Het logo in de kop is maar 360 pixels breed en werd op een groot scherm wazig uitgerekt; logo.svg is op elk formaat scherp.
// Zolang logo.svg er niet is (nog aan het laden, of offline) doet het logo uit de kop het werk.
let balImg=null,logoImg=null;
const logoPlaat=()=>{if(!logoImg){logoImg=new Image();logoImg.src='logo.svg';}return logoImg;};
const balPlaat=()=>{if(!balImg){balImg=new Image();balImg.src='icon-512.png';}return balImg;};
const klank=(()=>{
 let ac=null,uit=false;try{uit=localStorage.getItem(PAD)==='uit';}catch(e){}
 const zorg=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(A)ac=new A();}if(ac&&ac.state==='suspended')ac.resume();return ac;};
 const toon=(f,d,type,vol,f2,at)=>{if(uit)return;const c=zorg();if(!c)return;const t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*0.8);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+0.02);};
 return {
  flap:()=>toon(210,0.09,'triangle',0.16,390),
  punt:()=>{toon(784,0.1,'sine',0.14);toon(1046,0.12,'sine',0.14,0,0.055);},
  goud:()=>[659,831,988,1319].forEach((f,i)=>toon(f,0.22,'triangle',0.14,0,i*0.038)),
  fout:()=>{toon(140,0.2,'sawtooth',0.2,42);toon(2600,0.3,'sine',0.1,0,0.06);},
  uit:()=>uit,zet:v=>{uit=!!v;try{localStorage.setItem(PAD,uit?'uit':'aan');}catch(e){}},wek:zorg};
})();
const medaille=s=>s>=40?'&#128081; VVW-kampioen':s>=25?'&#129351; Gouden medaille':s>=12?'&#129352; Zilveren medaille':s>=5?'&#129353; Bronzen medaille':'&#127952; Blijf oefenen!';
const doelTekst=(k,sc)=>{const r=rv[k];if(!r||!r.l.length)return '';const ik=r.ik;let vol=null,plek=0;
 for(let i=r.l.length-1;i>=0;i--){if(r.l[i].score>sc&&r.l[i].uid!==ik){vol=r.l[i];plek=i+1;break;}}
 return vol?'Nog '+(vol.score-sc+1)+' punt'+(vol.score-sc+1===1?'':'en')+' voorbij '+vol.naam:'Jij staat bovenaan in je team!';};
// muziek (netmuziek.js): alleen tijdens het vliegen
const muziek=aan=>{const M=window.vvwNetmuziek;if(!M)return;if(aan&&!klank.uit())M.speel(klank.wek());else M.stil();};
const vliegt=()=>!!spel&&spel.st==='bezig'&&!spel.pauze;
function muziekKnop(wrap){
 const M=window.vvwNetmuziek;if(!M)return;let k=wrap.querySelector('.sp-muzb');
 if(!k){k=document.createElement('button');k.type='button';k.className='sp-muzb';k.dataset.spel='muziek';k.innerHTML='&#9835;';k.setAttribute('aria-label','Muziek');wrap.appendChild(k);}
 const aan=!M.uit()&&!klank.uit();k.setAttribute('aria-pressed',aan);k.title=aan?'Zet de muziek uit':'Zet de muziek aan';
}
function stop(){muziek(false);bezig=false;if(raf)cancelAnimationFrame(raf);raf=0;}
function start(wrap){
 const cv=wrap.querySelector('canvas'),ov=wrap.querySelector('#sp-ov'),scEl=wrap.querySelector('.sp-sch')||document.getElementById('sp-sc');if(!cv)return;
 const team=wrap.dataset.team,deel=wrap.dataset.spdeel==='1',col=wrap.dataset.col||COL,id=sl(col,tid(team));
 const fs=wrap.classList.contains('sp-fs'),LV=wrap._live||null;
 // Volledig scherm: het speelveld houdt dezelfde afmetingen (ca. 320-440 breed, 560-650 hoog) en wordt alleen uitvergroot, zodat
 // gat, afstand en snelheid op telefoon en pc even moeilijk zijn. De hoogte staat vast op 560 (zoals het gewone scherm op een telefoon):
 // een hoger veld betekent grotere sprongen tussen de openingen van de netten, dus moeilijker
 const sc=fs?Math.max(0.5,Math.min(innerHeight/560,innerWidth/320)):1,
  dpr=Math.min(window.devicePixelRatio||1,2)*sc,
  W=Math.round(LV?320:fs?Math.min(440,innerWidth/sc):(wrap.clientWidth||320)),H=Math.round(fs?560:Math.min(W*1.5,Math.max(320,innerHeight*0.7)));
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=Math.round(H*sc)+'px';cv.style.width=fs?Math.round(W*sc)+'px':'';
 document.body.style.overflow=fs?'hidden':'';{const fb=wrap.querySelector('.sp-fsb');if(fb)fb.innerHTML=fs?'&#10005;':'&#9974;';}
 const ctx=cv.getContext('2d',{alpha:false});ctx.setTransform(dpr,0,0,dpr,0,0);
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);return [c,x,w,h];};
 const FL=52,PH=H-FL,bx=LV?112:Math.min(125,W*0.28); // live: iets verder naar rechts, dan past de bal van de ander erachter
 const b={x:bx,y:PH*0.45,vy:0,r:19,hr:14.5,a:0,sp:0};
 const S={st:'klaar',score:0,sx:0,px:0,shake:0,flash:0,nets:[],gold:[],deeltjes:[],teksten:[],n:0,t0:0,pauze:false,rec:false,stap:0,af:0,np:0};
 const pad=LV?[0]:null,niv=()=>LV?Math.floor(S.np*LTEMPO):S.score,klok=()=>LV?S.stap/LSTAP:performance.now()*0.001;
 spel=S;S.b=b;spelCv=cv;bezig=true;
 const sb=wrap.querySelector('.sp-pauzeb');if(sb)sb.style.display='none'; // pauzeknop: alleen zichtbaar tijdens het vliegen
 const best0=Math.max(best(id),ikScore(id));
 [balPlaat(),logoPlaat()].forEach(im=>{if(!im.complete)im.addEventListener('load',()=>{if(S.st==='klaar'&&cv.isConnected)teken();});});
 {const ac=klank.wek(),M=window.vvwNetmuziek;if(M&&!klank.uit())M.maak(ac);muziekKnop(wrap);
  // recht onder het luidsprekertje, dat op het veld getekend is
  const k=wrap.querySelector('.sp-muzb');if(k){k.style.top=Math.round(cv.offsetTop+42*sc)+'px';k.style.right=Math.max(0,Math.round(wrap.clientWidth-cv.offsetLeft-cv.offsetWidth+24*sc-22))+'px';}}
 if(ov)ov.style.display='none';scEl.textContent='0'; // geluid alvast opwarmen: de eerste tik hapert anders even door het starten van de audio
 const speed=()=>{const n=niv();return n<5?178:n<12?195+(n-5)*2.5:n<20?215+(n-12)*2.8:Math.min(285,238+(n-20)*1.6);};
 const gat=()=>Math.min(PH*0.34,Math.max(122,162-Math.min(40,niv()*1.35)));
 const deel2=(x,y,kl,n,stof)=>{for(let i=0;i<n;i++){const a=stof?Math.PI*0.65+(Math.random()-0.5)*1.1:Math.random()*7,v=stof?40+Math.random()*90:60+Math.random()*180;S.deeltjes.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:stof?2.5+Math.random()*3:3+Math.random()*4,l:1,d:2+Math.random()*1.5,k:kl});}};
 const tekst=(x,y,t,k,sz)=>S.teksten.push({x,y,t,k,sz,l:1});
 const spawn=x=>{S.n++;const rnd=LV?toeval(LV.zaad+S.n*7919):Math.random;const g=gat(),top=66,max=PH-g-66,gy=top+rnd()*Math.max(20,max-top);let amp=0,sn=0;
  if(niv()>=12&&rnd()<(niv()>=20?0.55:0.32)){amp=Math.min(38,22+(niv()-12)*0.8);sn=1.6+rnd()*0.7;}
  S.nets.push({x,w:54,base:gy,gy,g,pas:false,amp,sn,ph:rnd()*7});
  if(S.n%3===0)S.gold.push({x:x+27+(rnd()<0.5?0:105),y:Math.max(55,Math.min(PH-55,gy+g/2+(rnd()-0.5)*g*0.5)),r:13,bob:rnd()*7,ok:false});};
 const punten=(p,x,y,k)=>{S.score+=p;tekst(x,y,'+'+p,k,p>1?22:18);scEl.textContent=String(S.score);
  if(!LV&&best0>0&&S.score>best0&&!S.rec){S.rec=true;S.flash=0.45;tekst(W/2,70,'NIEUW RECORD!','#FFD100',18);}};
 const cirkelRechthoek=(cx,cy,cr,rx,ry,rw,rh)=>{const x=Math.max(rx,Math.min(cx,rx+rw)),y=Math.max(ry,Math.min(cy,ry+rh));return (cx-x)**2+(cy-y)**2<cr*cr;};
 // ---- tekenen ----
 // Stutters: alles wat elk beeld hetzelfde is (verlopen, gloed, logo, vloer, bal, gouden bal, netgaas, cijfers) wordt 1 keer
 // vooraf op een los canvas getekend; per beeld is het dan alleen drawImage. Per beeld verlopen maken en schaduwen
 // (shadowBlur) blazen kostte op telefoons soms meer dan 16 ms, en het geheugen dat dat vrijmaakt gaf losse haperingen.
 const lagen={};
 const bouwBg=()=>{const [c,x]=mk(W+160,PH);
  const g=x.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#14171D');g.addColorStop(1,'#1E2228');x.fillStyle=g;x.fillRect(0,0,W+160,PH);
  for(let px=0;px<W+160;px+=160){x.fillStyle='rgba(255,255,255,.025)';x.fillRect(px,0,14,PH);x.fillStyle='rgba(255,209,0,.12)';x.fillRect(px+44,10,68,5);
   const l=x.createLinearGradient(0,15,0,140);l.addColorStop(0,'rgba(255,209,0,.06)');l.addColorStop(1,'rgba(255,209,0,0)');x.fillStyle=l;x.fillRect(px+28,15,100,125);}
  return c;};
 const bouwLogo=lg=>{const [c,x]=mk(W,PH),w=Math.min(W*0.78,300),h=w*lg.naturalHeight/lg.naturalWidth,cx=W/2,cy=PH*0.44;
  const gl=x.createRadialGradient(cx,cy,10,cx,cy,w*0.75);gl.addColorStop(0,'rgba(255,209,0,.16)');gl.addColorStop(1,'rgba(255,209,0,0)');x.fillStyle=gl;x.fillRect(0,0,W,PH);
  x.globalAlpha=0.11;x.drawImage(lg,cx-w/2,cy-h/2,w,h);return c;};
 const bouwVloer=()=>{const [c,x]=mk(W+48,FL);
  const g=x.createLinearGradient(0,0,0,FL);g.addColorStop(0,'#282D37');g.addColorStop(1,'#171A20');x.fillStyle=g;x.fillRect(0,0,W+48,FL);
  x.fillStyle='#FFD100';x.fillRect(0,0,W+48,3.5);x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=2;x.beginPath();x.moveTo(0,24);x.lineTo(W+48,24);x.stroke();
  x.fillStyle='rgba(255,209,0,.22)';for(let px=0;px<W+48;px+=48)x.fillRect(px,3.5,20,4);return c;};
 const bouwBal=im=>{const r=b.r,[c,x]=mk(r*2+4,r*2+4);x.translate(r+2,r+2);
  x.save();x.beginPath();x.arc(0,0,r,0,7);x.clip();x.drawImage(im,96*im.naturalWidth/512,96*im.naturalHeight/512,320*im.naturalWidth/512,320*im.naturalHeight/512,-r,-r,r*2,r*2);
  const sh=x.createRadialGradient(-r*.35,-r*.35,r*.15,0,0,r);sh.addColorStop(0,'rgba(255,255,255,.3)');sh.addColorStop(.65,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=sh;x.fillRect(-r,-r,r*2,r*2);x.restore();
  x.beginPath();x.arc(0,0,r-1,0,7);x.lineWidth=2;x.strokeStyle='#111315';x.stroke();return c;};
 const bouwGoud=()=>{const r=13,m=r+20,[c,x]=mk(m*2,m*2);x.translate(m,m);x.shadowColor='#FFD100';x.shadowBlur=16;
  const gr=x.createRadialGradient(-4,-4,2,0,0,r);gr.addColorStop(0,'#FFF8CC');gr.addColorStop(.5,'#FFD100');gr.addColorStop(1,'#B88600');x.fillStyle=gr;x.beginPath();x.arc(0,0,r,0,7);x.fill();
  x.shadowBlur=0;x.strokeStyle='#111315';x.lineWidth=1.4;x.stroke();x.beginPath();x.moveTo(-r*.85,0);x.quadraticCurveTo(0,-r*.55,r*.85,0);x.stroke();return [c,m];};
 const bouwGaas=()=>{const [c,x]=mk(8,10);x.fillStyle='rgba(200,208,220,.34)';x.fillRect(0,0,1,10);x.fillRect(0,8,8,1);const p=ctx.createPattern(c,'repeat');if(p&&p.setTransform&&window.DOMMatrix)p.setTransform(new DOMMatrix().scale(1/dpr));return p;};
 const cijfer=()=>{const [c,x]=mk(W,96);x.fillStyle='rgba(255,255,255,.12)';x.font='700 72px system-ui,sans-serif';x.textAlign='center';x.textBaseline='top';x.fillText(S.score,W/2,0);return c;};
 const speaker=()=>{const [c,x]=mk(44,30);x.font='700 18px system-ui,sans-serif';x.textAlign='right';x.textBaseline='top';x.fillStyle='rgba(255,255,255,.8)';x.fillText(klank.uit()?'\u{1F507}':'\u{1F50A}',34,0);return c;};
 const lag=(k,f)=>lagen[k]||(lagen[k]=f());
 const achtergrond=()=>{
  ctx.fillStyle='#14171D';ctx.fillRect(0,0,W,PH);
  ctx.drawImage(lag('bg',bouwBg),-S.px,0,W+160,PH);
  const sv=logoPlaat(),ok=sv.complete&&sv.naturalWidth,lg=ok?sv:logoEl();
  if(lg&&lg.complete&&lg.naturalWidth){const l=lag(ok?'logo':'logoKop',()=>bouwLogo(lg));ctx.drawImage(l,0,0,l.width/dpr,l.height/dpr);} // precies pixel op pixel, anders alsnog iets wazig
  if(S.st==='bezig'&&!LV){if(lagen.cs!==S.score){lagen.cs=S.score;lagen.cijfer=cijfer();}ctx.drawImage(lagen.cijfer,0,22,W,96);}
 };
 const vloer=()=>{ctx.drawImage(lag('vloer',bouwVloer),-S.sx,PH,W+48,FL);};
 const netDeel=(x,y,w,h,boven)=>{if(h<=0)return;const pw=7;ctx.fillStyle='#111315';ctx.fillRect(x,y,pw,h);ctx.fillRect(x+w-pw,y,pw,h);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x+1.5,y,2,h);ctx.fillRect(x+w-pw+1.5,y,2,h);
  const nx=x+pw,nw=w-pw*2;ctx.fillStyle='rgba(17,19,21,.82)';ctx.fillRect(nx,y,nw,h);ctx.save();ctx.translate(nx,y);ctx.fillStyle=lag('gaas',bouwGaas);ctx.fillRect(0,0,nw,h);ctx.restore();
  const bh=12,by=boven?y+h-bh:y;ctx.fillStyle='#FFD100';ctx.fillRect(x-2,by,w+4,bh);ctx.fillStyle='#fff';ctx.fillRect(x-2,boven?by+bh-2.5:by,w+4,2.5);ctx.strokeStyle='#111315';ctx.lineWidth=1.5;ctx.strokeRect(x-2,by,w+4,bh);
  const ah=26,ay=boven?by-ah:by+bh;[x+1,x+w-5].forEach(ax=>{for(let s=0;s<4;s++){ctx.fillStyle=s%2?'#fff':'#FF3B30';ctx.fillRect(ax,ay+s*ah/4,4,ah/4);}});};
 const goud=()=>{const t=klok()*5,[gc,m]=lag('goud',bouwGoud);S.gold.forEach(g=>{if(g.ok)return;const gy=g.y+Math.sin(t+g.bob)*6;ctx.drawImage(gc,g.x-m,gy-m,m*2,m*2);});};
 const bal=()=>{const r=b.r,im=balPlaat();ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a+b.sp*0.3);
  if(im.complete&&im.naturalWidth){ctx.drawImage(lag('bal',()=>bouwBal(im)),-r-2,-r-2,r*2+4,r*2+4);ctx.restore();}
  else{ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle='#FFD100';ctx.fill();ctx.restore();ctx.beginPath();ctx.arc(b.x,b.y,r,0,7);ctx.lineWidth=2;ctx.strokeStyle='#111315';ctx.stroke();}};
 // live duel: de bal van de ander, iets achter de jouwe omdat zijn tikken onderweg zijn; op die plek in de baan klopt hij precies
 const ander=()=>{const g=LV.ander(S.stap);if(!g)return;const im=balPlaat(),r=b.r,x=Math.max(r+4,b.x-(S.af-pad[Math.min(g.stap,S.stap)])); // loopt hij ver achter, dan blijft hij links in beeld
  ctx.save();ctx.globalAlpha=g.af?0.35:S.st==='over'?1:0.6;ctx.translate(x,g.y);if(im.complete&&im.naturalWidth)ctx.drawImage(lag('bal',()=>bouwBal(im)),-r-2,-r-2,r*2+4,r*2+4);else{ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle='#fff';ctx.fill();}ctx.restore();
  ctx.drawImage(lag('naam',()=>{const [c,q]=mk(120,20);q.font='700 13px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=3.5;q.strokeStyle='#111315';q.strokeText(LV.naam,60,10);q.fillStyle='#fff';q.fillText(LV.naam,60,10);return c;}),Math.max(x,24)-60,g.y-r-22,120,20);};
 const effecten=()=>{S.deeltjes.forEach(p=>{ctx.save();ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=p.k;ctx.beginPath();ctx.arc(p.x,p.y,p.s*p.l,0,7);ctx.fill();ctx.restore();});
  S.teksten.forEach(f=>{ctx.save();ctx.globalAlpha=Math.max(0,f.l);ctx.font='900 '+f.sz+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.5;ctx.strokeStyle='#111315';ctx.strokeText(f.t,f.x,f.y);ctx.fillStyle=f.k;ctx.fillText(f.t,f.x,f.y);ctx.restore();});
  if(S.flash>0.01){ctx.fillStyle='rgba(255,209,0,'+S.flash.toFixed(2)+')';ctx.fillRect(0,0,W,H);}
  const su=klank.uit();if(lagen.su!==su){lagen.su=su;lagen.spk=speaker();}ctx.drawImage(lagen.spk,W-44,8,44,30);};
 const teken=()=>{ctx.clearRect(0,0,W,H);ctx.save();if(S.shake>0.2)ctx.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);achtergrond();
  S.nets.forEach(n=>{netDeel(n.x,0,n.w,n.gy,true);netDeel(n.x,n.gy+n.g,n.w,PH-(n.gy+n.g),false);});goud();vloer();if(LV)ander();if(!LV||S.st!=='over')bal();effecten();
  if(S.st==='klaar'&&!LV){ctx.fillStyle='#FFD100';ctx.font='700 20px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Tik om te vliegen',W/2,PH*0.7);
   ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='600 13px system-ui,sans-serif';ctx.fillText('Door de netten, pak de gouden bal (+3)',W/2,PH*0.7+26);}
  if(S.pauze){ctx.fillStyle='rgba(6,10,16,.7)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.font='700 20px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Tik om verder te gaan',W/2,H/2);}
  ctx.restore();};
 // ---- bijwerken ----
 const effBij=dt=>{for(let i=S.deeltjes.length-1;i>=0;i--){const p=S.deeltjes[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.l-=p.d*dt;if(p.l<=0)S.deeltjes.splice(i,1);}
  for(let i=S.teksten.length-1;i>=0;i--){const f=S.teksten[i];f.y-=45*dt;f.l-=1.25*dt;if(f.l<=0)S.teksten.splice(i,1);}
  if(S.shake>0)S.shake=Math.max(0,S.shake-dt*36);if(S.flash>0)S.flash=Math.max(0,S.flash-dt*1.4);};
 const bij=dt=>{
  if(!LV)effBij(dt);const over=S.st==='over';if(S.st!=='bezig'&&!(LV&&over))return;let af=false;
  const v=speed();if(LV){S.stap++;S.af+=v*dt;pad.push(S.af);}S.sx=(S.sx+v*dt)%48;S.px=(S.px+v*0.3*dt)%160;
  if(!over){b.vy=Math.min(MAXV,b.vy+GRAV*dt);b.y+=b.vy*dt;b.a+=(Math.max(-.55,Math.min(1.1,b.vy/520))-b.a)*Math.min(1,dt*12);b.sp+=v*0.015*dt;
  if(b.y-b.hr<0){b.y=b.hr;b.vy=0;}
  if(b.y+b.hr>=PH){b.y=PH-b.hr;if(!LV){eind();return;}af=true;}}
  const sp=Math.max(205,245-Math.min(35,niv()*1.1)),last=S.nets[S.nets.length-1];if(!last||last.x<W-sp)spawn(W+60);
  const ts=klok();
  for(let i=S.nets.length-1;i>=0;i--){const n=S.nets[i];n.x-=v*dt;
   if(n.amp>0){n.gy=Math.max(58,Math.min(PH-n.g-58,n.base+Math.sin(ts*n.sn+n.ph)*n.amp));}
   if(!n.pas&&n.x+n.w/2<b.x){n.pas=true;S.np++;if(!over){klank.punt();punten(1,b.x+12,b.y-26,'#FFFFFF');}}
   if(!over&&!af&&(cirkelRechthoek(b.x,b.y,b.hr,n.x,0,n.w,n.gy)||cirkelRechthoek(b.x,b.y,b.hr,n.x,n.gy+n.g,n.w,PH-(n.gy+n.g)))){if(!LV){eind();return;}af=true;}
   if(n.x+n.w<-40)S.nets.splice(i,1);}
  for(let i=S.gold.length-1;i>=0;i--){const g=S.gold[i];g.x-=v*dt;const gy=g.y+Math.sin(ts*5+g.bob)*6;
   if(!over&&!af&&!g.ok&&Math.hypot(b.x-g.x,b.y-gy)<b.hr+g.r+3){g.ok=true;klank.goud();deel2(g.x,gy,'#FFD100',18);deel2(g.x,gy,'#FFFFFF',8);punten(3,g.x,gy-14,'#FFD100');}
   if(g.ok||g.x<-40)S.gold.splice(i,1);}
  if(af)eind();
 };
 // ---- lus: alleen actief tijdens vliegen en kort erna (schudden/deeltjes) ----
 let vorig=0;
 const lus=now=>{
  if(!cv.isConnected){stop();document.body.style.overflow='';return;}
  const dt=Math.min(0.035,(now-(vorig||now))/1000);vorig=now;
  if(LV){ // de gedeelde klok bepaalt waar de baan is, ook na een hapering
   effBij(dt);const doel=Math.floor(LV.nu()*LSTAP/1000);if(S.st==='klaar'&&doel>=0){S.st='bezig';muziek(true);spawn(W+130);vlieg();}
   if(S.st!=='klaar')for(let i=0;S.stap<doel&&i<LSTAP*3;i++)bij(1/LSTAP);
   teken();raf=LV.door(S)?requestAnimationFrame(lus):0;return;}
  bij(dt);teken();
  if(S.st==='bezig'||(S.st==='over'&&(S.shake>0.2||S.deeltjes.length||S.teksten.length||S.flash>0.01))){raf=requestAnimationFrame(lus);}else{raf=0;}
 };
 const loop=()=>{if(raf)return;vorig=0;raf=requestAnimationFrame(lus);};
 function eind(){
  if(S.st==='over')return;S.st='over';S.pauze=false;muziek(false);if(sb)sb.style.display='none';S.shake=13;klank.fout();deel2(b.x,b.y,'#FFD100',16);deel2(b.x,b.y,'#FFFFFF',10);if(LV){LV.tik(S.stap,b.y,S.score,1);return;}bezig=false;
  const sc=S.score,dur=Math.max(0,Math.round(performance.now()-S.t0)),oud=Math.max(best(id),ikScore(id)),wOud=weekBest(id),nieuw=sc>oud&&sc>0,nwk=!nieuw&&sc>wOud&&sc>0;
  if(sc>best(id))zetBest(id,sc);if(nieuw)S.flash=0.55;
  const be=document.getElementById('sp-best');if(be)be.textContent=String(Math.max(oud,sc));
  const doel=doelTekst(id,sc);
  if(wrap._klaar&&!wrap._af){wrap._af=true;wrap._klaar(sc,dur);} // duel (duel.js): één poging, meteen doorgeven
  setTimeout(async()=>{
   if(!cv.isConnected)return;
   if(ov&&wrap._klaar){ov.style.display='flex';ov.innerHTML='<b>Netfout! '+sc+(sc===1?' punt':' punten')+'</b><button type="button" data-spel="dicht">Terug naar je duel</button>';}
   else if(ov){ov.style.display='flex';ov.innerHTML='<b>'+'Netfout! '+sc+(sc===1?' punt':' punten')+'</b><p>'+medaille(sc)+'</p><p class="sp-rec">'+(nieuw?'Nieuw persoonlijk record!':nwk?'Nieuw weekrecord!':'Je beste: '+oud)+(doel?' &middot; '+esc(doel):'')+'</p><button type="button" data-spel="start">Nog een keer</button>';}
   if(sc>0&&(sc>ikScore(id)||sc>wOud)&&deel){const ok=await bewaar(team,sc,dur,col);const p=ov&&ov.querySelector('.sp-rec');if(p&&ok!=null)p.textContent+=ok?' · op de teamranglijst':' · delen met je team lukte niet';if(ok)spreid(sc,sc,dur,team,col);}
  },260);
  loop();
 };
 const vlieg=()=>{
  klank.wek();
  if(S.st==='over'||(LV&&S.st==='klaar'))return;
  if(S.st==='klaar'){S.st='bezig';muziek(true);S.t0=performance.now();bezig=true;if(sb)sb.style.display='';spawn(W+130);loop();}
  b.vy=FLAP;if(LV)LV.tik(S.stap,b.y,S.score,0);klank.flap();deel2(b.x-10,b.y+8,'rgba(255,255,255,.85)',6,true);deel2(b.x-8,b.y+10,'#FFD100',4,true);
 };
 cv.onpointerdown=e=>{
  e.preventDefault();
  const r=cv.getBoundingClientRect();
  if((e.clientX-r.left)*W/r.width>W-44&&(e.clientY-r.top)*H/r.height<40){klank.zet(!klank.uit());muziek(vliegt());muziekKnop(wrap);teken();return;}
  if(S.pauze){S.pauze=false;vorig=0;bezig=true;muziek(true);loop();return;}
  vlieg();
 };
 S.pauzeer=()=>{if(S.st!=='bezig')return;if(S.pauze){S.pauze=false;vorig=0;bezig=true;muziek(true);loop();}else S.stop();};
 S.stop=()=>{if(LV){if(S.st==='bezig')eind();return;}S.pauze=true;muziek(false);if(raf)cancelAnimationFrame(raf);raf=0;bezig=false;teken();};
 S.teken=teken;teken();if(LV)loop();
}

// bewaart een run als hij beter is dan je beste (alltime, nooit gereset) of je beste van deze week (begint elke maandag opnieuw)
async function bewaar(team,score,dur,col,wsc,stil){col=col||COL;wsc=wsc||score;
 const f=F(),id=tid(team);if(!f||!f.schrijf||!f.user)return null;
 try{
  const u=await f.user();if(!u||!u.bevestigd)return null;
  const doc=id+'_'+u.uid,oud=await f.lees(col,doc).catch(()=>null),wk=week();
  const ofl=oud&&oud.fields||{},os=+((ofl.score||{}).integerValue||0),ow=+((ofl.wk||{}).integerValue||-1),ows=+((ofl.wscore||{}).integerValue||0);
  if(score<=os&&ow===wk&&wsc<=ows){ // niets beter: alleen de rol aanvullen als die nog ontbreekt
   if(!ofl.rol)await f.schrijf(col,doc,{rol:{stringValue:rolVan(id,col)},tijd:{timestampValue:new Date().toISOString()}},['rol','tijd']);
   return true;}
  const naam=(ofl.naam&&ofl.naam.stringValue)||voornaam();
  await f.schrijf(col,doc,{team:{stringValue:id},uid:{stringValue:u.uid},naam:{stringValue:naam},rol:{stringValue:rolVan(id,col)},score:{integerValue:String(Math.max(os,score))},wk:{integerValue:String(wk)},wscore:{integerValue:String(wsc)},dur:{integerValue:String(dur)},tijd:{timestampValue:new Date().toISOString()}});
  clubZet(id,Math.max(os,score),col);if(!stil)laad(team,{nu:true,col});return true;
 }catch(e){return false;}
}

// top 3 van de club (Home): per persoon één document spelclub/<uid> met de hoogste score; de regels controleren die score tegen je teamscore
async function clubZet(teamId,score,col){
 const f=F();if(!f||!f.schrijf||!f.user||!(score>0))return;
 try{const u=await f.user();if(!u||!u.bevestigd)return;
  const o=await f.lees('spelclub',u.uid),ofl=o&&o.fields||{};if(+((ofl.score||{}).integerValue||0)>=score&&ofl.rol)return;
  const nm=(ofl.naam&&ofl.naam.stringValue)||voornaam(),tn=(rv[sl(COL,teamId)]&&rv[sl(COL,teamId)].tn)||teamNaam(teamId);
  await f.schrijf('spelclub',u.uid,{uid:{stringValue:u.uid},naam:{stringValue:nm},team:{stringValue:teamId},tnaam:{stringValue:tn},rol:{stringValue:rolVan(teamId,col)},score:{integerValue:String(score)},tijd:{timestampValue:new Date().toISOString()}});clubNieuw();
 }catch(e){}
}
// wat ben je in dit team: ouder (ouderlijst), speler (met akkoord) of trainer
function rolVan(teamId,col){
 if(col===OCOL)return 'ouder';
 const S=SV(),st=S&&S.status?S.status(teamId)||{}:{};
 return st.status==='ok'&&(st.rol||'speler')==='speler'?'speler':'trainer';
}
function teamNaam(id){const D=doelen().find(d=>tid(d.team)===id);return String(D?D.team:id.toUpperCase()).slice(0,40);}
// alle ranglijsten waar ik in meedoe: speler of ouder met akkoord, en gedeelde teams als trainer
function doelen(){
 const r=[],S=SV(),zie={};
 const voeg=(t,c)=>{const i=tid(t);if(!i||zie[c+i])return;zie[c+i]=1;r.push({team:t,col:c});};
 try{((S&&S.mijnAanm&&S.mijnAanm())||[]).forEach(a=>{if(a&&a.status==='ok'&&a.team)voeg(a.team,a.rol==='ouder'?OCOL:COL);});}catch(e){}
 try{const a=JSON.parse(localStorage.getItem('vvw.mijnteam')||'[]');(Array.isArray(a)?a:[]).forEach(x=>{if(x&&x.gid&&typeof x.team==='string')voeg(x.team,COL);});}catch(e){}
 return r;
}
// een score telt ook mee in de ranglijsten van mijn andere teams (zelfde score, zelfde week)
async function spreid(score,wsc,dur,vanTeam,vanCol){
 const ik=sl(vanCol,tid(vanTeam));
 for(const d of doelen()){if(sl(d.col,tid(d.team))===ik)continue;
  const ok=await bewaar(d.team,score,dur,d.col,wsc,true);
  if(ok)Object.keys(rv).forEach(k=>{if(rv[k])rv[k].t=0;});}
}
const ingehaald={};
// bij het openen: neem een bestaande score van dit team mee naar mijn andere teams
async function inhaal(team,col){
 const f=F(),k=sl(col,tid(team));if(ingehaald[k]||!f||!f.lees||!f.user)return;ingehaald[k]=1;
 try{
  const u=await f.user();if(!u||!u.bevestigd)return;
  const d=await f.lees(col,tid(team)+'_'+u.uid),fl=d&&d.fields;if(!fl)return;
  const g=n=>+((fl[n]||{}).integerValue||0),sc=g('score'),dur=g('dur'),ws=g('wk')===week()?Math.max(1,g('wscore')):1;
  clubZet(tid(team),sc,col);if(sc>0&&dur>=sc*300){await bewaar(team,sc,dur,col,Math.min(ws,sc),true);await spreid(sc,Math.min(ws,sc),dur,team,col);}
 }catch(e){}
}

document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-spel]');if(!b)return;
 if(b.dataset.spel==='start'){const w=b.closest('.sp-wrap');if(w)start(w);}
 else if(b.dataset.spel==='dicht'){const d=b.closest('dialog');if(d)d.close();}
 else if(b.dataset.spel==='pauze'){if(spel&&spel.pauzeer)spel.pauzeer();}
 else if(b.dataset.spel==='muziek'){const M=window.vvwNetmuziek,w=b.closest('.sp-wrap'),aan=M.uit()||klank.uit();if(aan&&klank.uit()){klank.zet(false);if(spel&&spel.teken)spel.teken();}M.zet(!aan);muziek(vliegt());muziekKnop(w);}
 else if(b.dataset.spel==='fs'){const w=b.closest('.sp-wrap');if(w)schermWissel(w);}
 else if(b.dataset.spel==='modus'){modus=b.dataset.m==='ooit'?'ooit':'week';lijstenNieuw();}
 else if(b.dataset.spel==='pm'){const P=window.vvwPush,tm=b.dataset.team,aan=meldAan(tm);b.disabled=true;
  (aan?P.spelUit(tm):P.spelAan(tm)).then(()=>{const el=document.getElementById('sp-pm');if(el){const d=document.createElement('div');d.innerHTML=meldHtml(tm);const nw=d.querySelector('#sp-pm');if(nw)el.replaceWith(nw);}}).catch(e=>{b.disabled=false;const f=document.getElementById('sp-pmf');if(f)f.textContent=e&&e.code==='geblokkeerd'?'Meldingen zijn geblokkeerd in je browser. Zet ze aan bij de site-instellingen.':'Het aanzetten van meldingen lukte niet.';});}
 else if(b.dataset.spel==='naam'){
  const n=window.prompt('Nieuwe naam (alleen voornaam):',b.dataset.n||'');if(n==null)return;
  const nn=String(n).trim().slice(0,30);if(!nn||!F())return;
  F().schrijf(b.dataset.col||COL,b.dataset.id,{naam:{stringValue:nn}},['naam']).then(()=>{Object.keys(rv).forEach(k=>rv[k].t=0);const w=document.querySelector('.sp-wrap');if(w){laad(w.dataset.team,{nu:true,col:b.dataset.col||COL});}}).catch(()=>{});
 }
});
// volledig scherm: de speelkaart vult het hele scherm (en waar de browser het kan ook echt fullscreen, op de iPhone niet); het spel begint opnieuw
function schermWissel(w,aan){
 aan=aan==null?!w.classList.contains('sp-fs'):aan;if(aan===w.classList.contains('sp-fs'))return;
 stop();w.classList.toggle('sp-fs',aan);
 try{if(aan&&w.requestFullscreen)w.requestFullscreen({navigationUI:'hide'}).catch(()=>{});else if(!aan&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(e){}
 start(w);
 try{if(aan&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('portrait').catch(()=>{});}catch(e){}
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){const w=document.querySelector('.sp-wrap.sp-fs');if(w&&!w._klaar&&!(spel&&spel.st==='bezig'))schermWissel(w,false);}});
window.addEventListener('resize',()=>{const w=document.querySelector('.sp-wrap.sp-fs');if(w&&!w._klaar&&!(spel&&spel.st==='bezig')){stop();start(w);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&bezig&&spel&&spel.st==='bezig'&&spel.stop)spel.stop();});

// waar speel ik (knop op Home en "Alles in de app")? Trainer van een gedeeld team, of speler/ouder met akkoord; anders null.
// Heb je meer teams, dan het team dat je bij Mijn het laatst koos.
function plek(){
 try{
  if(!window.vvwAcc||!vvwAcc.aan())return null;
  const LL=window.vvwLeerlijn,T=LL&&LL.mag&&LL.mag()?JSON.parse(localStorage.getItem('vvw.mijnteam')||'[]'):[],G=(Array.isArray(T)?T:[]).filter(x=>x&&x.gid&&typeof x.team==='string');
  if(G.length){const k=T[+(localStorage.getItem('vvw.mijnteam.keuze')||0)];return {team:(G.includes(k)?k:G[0]).team,rol:'tr'};}
  const S=SV(),A=((S&&S.mijnAanm&&S.mijnAanm())||[]).filter(a=>a&&a.status==='ok'&&a.team),n=localStorage.getItem('vvw.spelerteam'),a=A.find(x=>x.team===n)||A[0];
  return a?{team:a.team,rol:'sp',ouder:a.rol==='ouder'}:null;
 }catch(e){return null;}
}
function naarSpel(){const p=plek();if(!p||!window.vvwMijnNaar)return;vvwMijnNaar('spel',p.rol,p.team,p.ouder);
 // het veld staat onder de teamkop en de uitleg: meteen in beeld (setView kan met een overgang werken, dus even wachten)
 let n=0;const kijk=()=>{const w=document.querySelector('#v_mijn .sp-wrap');if(w&&w.offsetParent)w.scrollIntoView({block:'center'});else if(n++<20)setTimeout(kijk,50);};setTimeout(kijk,50);}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-netduik]'))naarSpel();});
// één potje voor een duel (duel.js): het spel over het hele scherm, één poging. klaar(score, speeltijd in ms) komt direct na de netfout.
function potje(team,tekst,klaar){
 css();balPlaat();const id=tid(team),d=document.createElement('dialog');d.className='dp';d.setAttribute('aria-label','Net-duik-duel');
 d.innerHTML='<div class="sp-wrap sp-fs" data-team="'+esc(team)+'" data-spdeel="'+(mag(team)?1:0)+'" data-col="'+COL+'"><canvas width="400" height="500"></canvas><span class="sp-sch" hidden></span><button type="button" class="dp-x" data-spel="dicht" aria-label="Terug">&#10005;</button>'
  +'<div class="sp-ov" id="sp-ov"><b>Je hebt één poging</b><p>'+esc(tekst)+'</p><button type="button" data-spel="start">Speel</button></div></div>';
 const w=d.firstChild;w._klaar=(sc,dur)=>{const x=d.querySelector('.dp-x');if(x)x.hidden=true;klaar(sc,dur);};
 // weg tijdens het vliegen telt als poging, met de punten tot dan toe
 d.addEventListener('close',()=>{const S=spel,liep=S&&spelCv&&d.contains(spelCv)&&S.st==='bezig';stop();if(liep&&!w._af){w._af=true;const t=Math.max(0,Math.round(performance.now()-S.t0));klaar(S.score,t);}document.body.style.overflow='';d.remove();ververs();});
 document.body.appendChild(d);d.showModal();laad(team);
}
// live duel (live.js): wrap._live bepaalt zaad, klok en wat er van de ander binnenkomt
const live=(wrap,L)=>{css();stop();wrap._live=L;wrap._klaar=()=>{};start(wrap);};
const FYS={GRAV,FLAP,MAXV,STAP:LSTAP,HR:14.5,PH:508};
// de spelers op de ranglijst van je team, voor het uitdagen
const spelers=team=>{laad(team,{col:COL});const r=rv[sl(COL,tid(team))];return r?r.l:[];};
window.vvwSpel={potje,live,css,stop,FYS,plaat:balPlaat,klank,spelers,plek,naar:naarSpel,paneel,kaart,laad,staat:()=>spel?{x:spel.b.x,y:spel.b.y,vy:spel.b.vy,score:spel.score,st:spel.st,stap:spel.stap,teller:spel.n,baan:(spel.nets[spel.nets.length-1]||{}).base,nets:spel.nets.length,n:(spel.nets.find(n=>n.x+n.w>spel.b.x-10)||null)&&(n=>({x:n.x,gy:n.gy,g:n.g}))(spel.nets.find(n=>n.x+n.w>spel.b.x-10))}:null};
// Home stond er misschien al: de knop erbij zetten
if(plek()&&window.vvwHomeTeken)vvwHomeTeken();
})();
