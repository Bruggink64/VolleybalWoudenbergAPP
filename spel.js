// spel.js – minispel "Bal omhoog houden" met teamhighscore (december 2026).
// Spelers (met akkoord van de trainer) en trainers van een gedeeld team spelen tegen elkaar:
//   spelscores/<team-id>_<uid>  {team, uid, naam (voornaam), score, dur (ms), tijd}
// Alleen je beste score wordt bewaard. Teamgenoten zien elkaars voornaam en score; geen e-mail, geen achternaam.
// Anti-valsspelen: de bal telt alleen als hij naar beneden valt, tikken sneller dan 0,25 s tellen niet en de
// regels (tools/firestore.rules) eisen dat de speeltijd minstens 0,3 s per punt is.
// Zuinig: er loopt alleen een animatie zolang je speelt; daarna staat alles stil.
(function(){
'use strict';
const COL='spelscores',BK='vvw.spelbest.';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const F=()=>window.vvwFire||null;
const SV=()=>window.vvwSpelers||null;
const tid=t=>{const S=SV();return S&&S.teamId?S.teamId(t):String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30);};
const best=id=>{try{return +localStorage.getItem(BK+id)||0;}catch(e){return 0;}};
const zetBest=(id,n)=>{try{localStorage.setItem(BK+id,String(n));}catch(e){}};
const voornaam=()=>{let n='';try{n=localStorage.getItem('vvw.account.naam')||'';}catch(e){}n=String(n).trim().split(/\s+/)[0]||'';return n.slice(0,30)||'Speler';};
const ververs=()=>{try{if(window.mijnVerversen)mijnVerversen();}catch(e){}};
const rv={}; // ranglijst per team: {l:[{naam,score,uid,id}], ik:uid, t:ms, fout}
let bezig=false,raf=0,spel=null;
window.vvwSpelBezig=()=>bezig;

function css(){
 if(document.getElementById('spel-css'))return;
 const s=document.createElement('style');s.id='spel-css';
 s.textContent='.sp-wrap{position:relative;margin:8px 0;max-width:440px;border-radius:14px;overflow:hidden;border:1px solid var(--line,#2a3340);background:#0b121b}'
 +'.sp-wrap canvas{display:block;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}'
 +'.sp-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(6,10,16,.72);text-align:center;padding:16px;color:#fff}'
 +'.sp-ov b{font:700 22px var(--disp,inherit)}.sp-ov p{margin:0;font-size:14px;opacity:.85}'
 +'.sp-ov button,.sp-kaart button{border:0;border-radius:10px;padding:11px 20px;font:700 16px var(--disp,inherit);background:var(--acc,#f5c518);color:#111;cursor:pointer}'
 +'.sp-top{display:flex;justify-content:space-between;align-items:baseline;max-width:440px;margin:4px 0}.sp-top b{font:700 28px var(--disp,inherit)}.sp-top span{color:var(--mut,#9aa4b2);font-size:14px}'
 +'.sp-rang{list-style:none;margin:6px 0;padding:0;max-width:440px}'
 +'.sp-rang li{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:10px;border:1px solid var(--line,#2a3340);margin-bottom:6px;background:var(--card,#141b24)}'
 +'.sp-rang li.ik{border-color:var(--acc,#f5c518)}.sp-rang li i{font-style:normal;width:26px;text-align:center;color:var(--mut,#9aa4b2);font-weight:700}'
 +'.sp-rang li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sp-rang li b{font:700 18px var(--disp,inherit)}'
 +'.sp-rang li button{border:0;background:none;color:var(--mut,#9aa4b2);font-size:12px;text-decoration:underline;padding:4px}'
 +'.sp-kaart{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:10px 0;padding:12px 14px;border-radius:14px;border:1px solid var(--line,#2a3340);background:var(--card,#141b24)}'
 +'.sp-kaart p{margin:0}.sp-kaart small{display:block;color:var(--mut,#9aa4b2)}';
 document.head.appendChild(s);
}

// mag deze gebruiker zijn score delen? speler met akkoord (geen ouder), of trainer van een gedeeld team
function mag(team,trainer){
 if(trainer)return true;
 const S=SV();if(!S)return false;const st=S.status(team)||{};
 return st.status==='ok'&&(st.rol||'speler')!=='ouder';
}

async function laad(team,opt){
 const id=tid(team),f=F();if(!f||!f.vraag||!id)return;
 const r=rv[id]||(rv[id]={l:[],t:0});
 if(r.laden||(!(opt&&opt.nu)&&Date.now()-r.t<30000))return;
 r.laden=true;
 try{
  const u=await f.user();
  const docs=await f.vraag(COL,'team',id,100);
  r.l=docs.map(d=>{const x=d.fields||{};return {id:d.name.split('/').pop(),uid:(x.uid||{}).stringValue||'',naam:(x.naam||{}).stringValue||'Speler',score:+((x.score||{}).integerValue||0)};})
   .filter(a=>a.score>0).sort((a,b)=>b.score-a.score||a.naam.localeCompare(b.naam,'nl'));
  r.ik=u&&u.uid||'';r.fout='';
 }catch(e){r.fout=e&&e.status===403?'regels':'net';}
 r.laden=false;r.t=Date.now();
 if(!bezig)ververs();
}
const ikScore=id=>{const r=rv[id];if(!r)return 0;const m=r.l.find(a=>a.uid&&a.uid===r.ik);return m?m.score:0;};

// ---------- weergave ----------
function rangHtml(team,beheerder){
 const id=tid(team),r=rv[id];
 if(!r||(!r.t&&r.laden))return '<p class="note">Teamranglijst laden&hellip;</p>';
 if(r.fout==='regels')return '<p class="note">De teamranglijst staat er bijna: de beheerder moet de regels nog aanzetten. Je eigen beste score blijft op dit apparaat staan.</p>';
 if(r.fout)return '<p class="note">De ranglijst kon niet geladen worden (geen verbinding?).</p>';
 if(!r.l.length)return '<p class="note">Nog niemand op de ranglijst. Wees de eerste!</p>';
 return '<ol class="sp-rang">'+r.l.slice(0,15).map((a,i)=>'<li class="'+(a.uid&&a.uid===r.ik?'ik':'')+'"><i>'+(i<3?['&#129351;','&#129352;','&#129353;'][i]:i+1)+'</i><span>'+esc(a.naam)+(a.uid&&a.uid===r.ik?' (jij)':'')+'</span><b>'+a.score+'</b>'
  +(beheerder?'<button type="button" data-spel="naam" data-id="'+esc(a.id)+'" data-n="'+esc(a.naam)+'">naam</button>':'')+'</li>').join('')+'</ol>';
}

function paneel(team,opt){
 css();opt=opt||{};
 const id=tid(team),deel=mag(team,opt.trainer);
 laad(team);
 const b=Math.max(best(id),ikScore(id));
 return '<h3 style="margin-top:4px">Bal omhoog houden</h3>'
  +'<p class="note">Tik de bal omhoog net voor hij de grond raakt. Tik je links van het midden, dan vliegt hij naar rechts, en andersom. Elke tik is een punt; hoe hoger je score, hoe sneller de bal.</p>'
  +'<div class="sp-top"><b id="sp-sc">0</b><span>Jouw beste: <b style="font:inherit;color:var(--ink)" id="sp-best">'+b+'</b></span></div>'
  +'<div class="sp-wrap" data-team="'+esc(team)+'" data-spdeel="'+(deel?1:0)+'"><canvas id="sp-cv" width="400" height="500"></canvas>'
  +'<div class="sp-ov" id="sp-ov"><b>Klaar?</b><p>Tik de bal omhoog en laat hem niet vallen.</p><button type="button" data-spel="start">Speel</button></div></div>'
  +(deel?'':'<p class="note">Je score telt pas mee voor het team als je bent aangemeld en je trainer akkoord heeft gegeven. Je beste score staat op dit apparaat.</p>')
  +'<h3>Teamranglijst</h3>'+rangHtml(team,opt.beheerder);
}

function kaart(team){
 css();const id=tid(team);laad(team);
 const r=rv[id],b=Math.max(best(id),ikScore(id));
 let sub='Haal de hoogste score van je team';
 if(r&&r.l.length){const i=r.l.findIndex(a=>a.uid&&a.uid===r.ik);sub=(i>=0?'Plek '+(i+1)+' van '+r.l.length+' in je team':'Aan kop: '+esc(r.l[0].naam)+' met '+r.l[0].score);}
 return '<div class="sp-kaart"><p><b>Bal omhoog houden</b><small>'+(b?'Jouw beste: '+b+' · ':'')+sub+'</small></p><button type="button" data-tab="spel">Speel</button></div>';
}

// ---------- spel ----------
function stop(){bezig=false;if(raf)cancelAnimationFrame(raf);raf=0;}
function start(wrap){
 const cv=wrap.querySelector('canvas'),ov=wrap.querySelector('#sp-ov'),scEl=document.getElementById('sp-sc');if(!cv)return;
 const team=wrap.dataset.team,deel=wrap.dataset.spdeel==='1',id=tid(team);
 const dpr=Math.min(window.devicePixelRatio||1,2),W=Math.round(wrap.clientWidth||320),H=Math.round(Math.min(W*1.25,Math.max(260,innerHeight*0.62)));
 cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+'px';
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 const cs=getComputedStyle(document.documentElement),acc=(cs.getPropertyValue('--acc')||'').trim()||'#f5c518';
 const R=W*0.085,HH=H*0.5;
 spel={x:W/2,y:H*0.3,vx:0,vy:0,rot:0,score:0,gestart:false,laatste:-1e9,t0:0,flits:0,over:false};
 if(ov)ov.style.display='none';
 scEl.textContent='0';
 bezig=true;
 const gr=()=>H*2.4*(1+Math.min(spel.score,60)*0.025);
 const teken=()=>{
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101a27');g.addColorStop(1,'#0a0f16');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,H*0.92);ctx.lineTo(W,H*0.92);ctx.stroke();
  ctx.fillStyle=acc;ctx.globalAlpha=.16;ctx.fillRect(0,H*0.92,W,H*0.08);ctx.globalAlpha=1;
  if(spel.flits>0){ctx.strokeStyle=acc;ctx.globalAlpha=Math.min(1,spel.flits*4);ctx.lineWidth=3;ctx.beginPath();ctx.arc(spel.x,spel.y,R*(1.2+(0.25-spel.flits)*3),0,7);ctx.stroke();ctx.globalAlpha=1;}
  ctx.save();ctx.translate(spel.x,spel.y);ctx.rotate(spel.rot);
  ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fillStyle=acc;ctx.fill();ctx.lineWidth=Math.max(2,R*0.08);ctx.strokeStyle='#161c26';ctx.stroke();
  ctx.beginPath();ctx.arc(-R*1.15,0,R*0.95,-0.9,0.9);ctx.arc(R*1.15,0,R*0.95,Math.PI-0.9,Math.PI+0.9);ctx.moveTo(-R,0);ctx.lineTo(R,0);ctx.stroke();
  ctx.restore();
  if(!spel.gestart){ctx.fillStyle='rgba(255,255,255,.8)';ctx.font='600 16px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('Tik op de bal',W/2,H*0.62);}
 };
 let vorig=performance.now();
 const lus=now=>{
  if(!bezig||!cv.isConnected){stop();return;}
  const dt=Math.min(0.033,(now-vorig)/1000);vorig=now;
  if(spel.gestart){
   spel.vy+=gr()*dt;spel.x+=spel.vx*dt;spel.y+=spel.vy*dt;spel.rot+=spel.vx*dt/R*0.6;
   if(spel.x<R){spel.x=R;spel.vx=Math.abs(spel.vx);}else if(spel.x>W-R){spel.x=W-R;spel.vx=-Math.abs(spel.vx);}
   if(spel.y<R){spel.y=R;spel.vy=Math.max(0,spel.vy);}
   if(spel.flits>0)spel.flits-=dt;
   if(spel.y+R>H*0.92){eind();return;}
  }
  teken();raf=requestAnimationFrame(lus);
 };
 const eind=async()=>{
  stop();teken();
  const sc=spel.score,dur=Math.max(0,Math.round(performance.now()-spel.t0));
  const oud=Math.max(best(id),ikScore(id));
  const nieuw=sc>oud;if(sc>best(id))zetBest(id,sc);
  document.getElementById('sp-best')&&(document.getElementById('sp-best').textContent=String(Math.max(oud,sc)));
  let regel=nieuw&&sc>0?'Nieuw record!':'Je beste: '+oud;
  if(ov){ov.style.display='flex';ov.innerHTML='<b>'+sc+(sc===1?' punt':' punten')+'</b><p>'+regel+'</p><button type="button" data-spel="start">Nog een keer</button>';}
  if(nieuw&&deel&&sc>0){const ok=await bewaar(team,sc,dur);if(ov&&ov.querySelector('p')&&ok!=null)ov.querySelector('p').textContent=regel+(ok?' · op de teamranglijst':' · delen met je team lukte niet');}
 };
 cv.onpointerdown=e=>{
  e.preventDefault();if(!bezig)return;
  const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height;
  const nu=performance.now(),d=Math.hypot(px-spel.x,py-spel.y);
  if(d>R*2.1)return;
  if(!spel.gestart){spel.gestart=true;spel.t0=nu;spel.vy=-Math.sqrt(2*gr()*HH*0.9);spel.vx=((spel.x-px)/R)*W*0.3;spel.laatste=nu;return;}
  if(spel.vy<=0||nu-spel.laatste<250)return; // alleen tikken als de bal naar beneden valt
  spel.laatste=nu;spel.score++;scEl.textContent=String(spel.score);
  spel.vy=-Math.sqrt(2*gr()*HH);
  spel.vx=Math.max(-W*0.7,Math.min(W*0.7,spel.vx*0.4+((spel.x-px)/R)*W*0.35));
  spel.flits=0.25;try{if(navigator.vibrate)navigator.vibrate(8);}catch(x){}
 };
 teken();raf=requestAnimationFrame(lus);
}

async function bewaar(team,score,dur){
 const f=F(),id=tid(team);if(!f||!f.schrijf||!f.user)return null;
 try{
  const u=await f.user();if(!u||!u.bevestigd)return null;
  const doc=id+'_'+u.uid,oud=await f.lees(COL,doc);
  const ofl=oud&&oud.fields||{},os=+((ofl.score||{}).integerValue||0);
  if(os>=score)return true;
  const naam=(ofl.naam&&ofl.naam.stringValue)||voornaam();
  await f.schrijf(COL,doc,{team:{stringValue:id},uid:{stringValue:u.uid},naam:{stringValue:naam},score:{integerValue:String(score)},dur:{integerValue:String(dur)},tijd:{timestampValue:new Date().toISOString()}});
  laad(team,{nu:true});return true;
 }catch(e){return false;}
}

document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-spel]');if(!b)return;
 if(b.dataset.spel==='start'){const w=b.closest('.sp-wrap');if(w)start(w);}
 else if(b.dataset.spel==='naam'){
  const n=window.prompt('Nieuwe naam (alleen voornaam):',b.dataset.n||'');if(n==null)return;
  const nn=String(n).trim().slice(0,30);if(!nn||!F())return;
  F().schrijf(COL,b.dataset.id,{naam:{stringValue:nn}},['naam']).then(()=>{Object.keys(rv).forEach(k=>rv[k].t=0);const w=document.querySelector('.sp-wrap');if(w)laad(w.dataset.team,{nu:true});}).catch(()=>{});
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&bezig&&spel&&spel.gestart)spel.y=1e9;});

window.vvwSpel={paneel,kaart,laad,staat:()=>spel?{x:spel.x,y:spel.y,vy:spel.vy,score:spel.score}:null};
})();
