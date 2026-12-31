// club.js – clubfuncties die leden ook openen als ze niets hoeven te regelen (1.59, december 2026):
// 1. MVP-stemronde: na een wedstrijd van je team staat 26 uur na de aanvang (ongeveer 24 uur na het laatste fluitsignaal) een
//    stemkaart open in Mijn voor de spelers met akkoord en de trainers van dat team: 1 tik voor de speler van de wedstrijd en
//    optioneel een fun-badge. Daarna de uitslag in Mijn, met "Deel als story" (poster.js, opts.mvp / opts.mvpTekst).
// 2. Club-Toto: elke week de setstanden van de wedstrijden van VV Woudenberg voorspellen (tabblad setView('toto'), blok op Home,
//    rij in Meer en kaart in Mijn). Juiste winnaar 1 punt, exacte setstand 3 punten. Ranglijst per week en per seizoen,
//    ook als groot kantinescherm. De punten telt tools/toto.mjs (GitHub-taak, elk uur) uit de Nevobo-uitslagen; die schrijft
//    ook de ranglijst (totostand/<seizoen>). De app rekent alleen voor de eigen weergave alvast mee.
// 3. Wekelijkse thuis-challenge (jeugd en mini's): elke maandag een uitdaging uit uitdagingen.js; spelers (of hun ouder) tikken
//    "Gedaan" en het team bouwt een week-streak op.
// Online gegevens (tools/firestore.rules, zie daar voor wie wat mag):
//   mvp/<team>_<w>_<uid>        {team, w (aanvang in ms als tekst), t (aanvang), uid, s (voornaam MVP), b (badge), bs (voornaam badge), tijd}
//   toto/<team>_<w>_<uid>       {team, tn (teamnaam), w, t, uid, naam, mt (eigen team), mtn, v ('3-1'), tijd, p (punten, door de taak)}
//   totostand/<seizoen>         {szn, wk, week, vorige, seizoen (JSON-lijsten [{n,t,p,e,a}]), tijd}
//   challenge/<team>_<wk>_<uid> {team, wk (weeknummer), uid, naam (speler of kind), door (speler | ouder), tijd}
// Zolang de nieuwe regels niet in de Firebase-console staan, geeft Firestore 403: dan staat er "nog niet beschikbaar".
// mijn.js roept spelerHtml / trainerHtml / koppel aan; home.js roept window.vvwToto.homeKaart() aan.
(function(){
'use strict';
const esc=s=>window.VVW&&VVW.esc?VVW.esc(s):String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const TZ={timeZone:'Europe/Amsterdam'};
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const F=()=>window.vvwFire||null,SV=()=>window.vvwSpelers||null,HM=()=>window.HM||null;
const st=v=>({stringValue:String(v==null?'':v)}),iv=n=>({integerValue:String(n)}),ts=ms=>({timestampValue:new Date(ms).toISOString()});
const fv=f=>f?(f.stringValue!=null?f.stringValue:f.integerValue!=null?+f.integerValue:f.timestampValue!=null?f.timestampValue:''):'';
const docVan=d=>{const o={id:d&&d.name?d.name.split('/').pop():''},x=(d&&d.fields)||{};Object.keys(x).forEach(k=>{o[k]=fv(x[k]);});return o;};
const fout403=e=>e&&e.status===403;
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
let tekenGepland=false;
function ververs(){if(tekenGepland)return;tekenGepland=true;setTimeout(()=>{tekenGepland=false;
 try{if(window.mijnVerversen)mijnVerversen();}catch(e){}
 try{if(totoOpen())totoTeken();}catch(e){}
 try{if(window.vvwHomeTeken&&homeOpen())vvwHomeTeken();}catch(e){}
 try{if(kantine)kantineTeken();}catch(e){}},30);}
const homeOpen=()=>{const v=document.getElementById('v_home');return !!v&&v.style.display!=='none';};
const uidIk=()=>{try{const u=window.vvwAcc&&vvwAcc.gebruiker();return u&&u.uid?u.uid:'';}catch(e){return '';}};
const ingelogd=()=>{try{return !!(window.vvwAcc&&vvwAcc.aan()&&uidIk());}catch(e){return false;}};
const voornaamIk=()=>{try{return (window.vvwAcc&&vvwAcc.voornaam&&vvwAcc.voornaam())||'';}catch(e){return '';}};
const isBeheerder=()=>{try{return localStorage.getItem('vvw.rol')==='beheerder';}catch(e){return false;}};

// ---------- tijd: weken (maandag 00:00 Europe/Amsterdam) en seizoen ----------
const ymdA=ms=>new Date(ms).toLocaleDateString('sv-SE',TZ);
const wkVan=ms=>{const d=ymdA(ms).split('-').map(Number);return Math.floor((Date.UTC(d[0],d[1]-1,d[2])-345600000)/604800000);};
// begin (ms) van week wk in Nederland: maandag 00:00 lokale tijd
function wkStart(wk){const u=wk*604800000+345600000;for(const off of [1,2]){const ms=u-off*36e5;if(wkVan(ms)===wk&&wkVan(ms-1)!==wk)return ms;}return u-36e5;}
const seizoenVan=ms=>{const d=ymdA(ms).split('-').map(Number);return d[1]>=7?d[0]+'-'+(d[0]+1):(d[0]-1)+'-'+d[0];};
const hoofd=s=>s?s[0].toUpperCase()+s.slice(1):s;
const dagTijd=ms=>hoofd(new Date(ms).toLocaleDateString('nl-NL',Object.assign({weekday:'short',day:'numeric',month:'short'},TZ)))+' '+new Date(ms).toLocaleTimeString('nl-NL',Object.assign({hour:'2-digit',minute:'2-digit'},TZ));

// ---------- wedstrijden uit home.js (Nevobo) ----------
const D=()=>{const h=HM();return h&&h.D||null;};
const isWb=s=>/woudenberg/i.test(String(s||''));
const tegen=w=>isWb(w.a)?w.b:w.a;
const kortNaam=s=>{const h=HM();return isWb(s)&&h?'Woudenberg '+h.teamVan(s):String(s||'');};
// laatste uitslag van een team die nog in Mijn hoort (tot 7 dagen na de aanvang)
const MVP_OPEN=26*36e5,MVP_TOON=7*864e5;
function laatsteUitslag(team){
 const d=D();if(!d)return null;const id=teamId(team),nu=Date.now();
 return d.u.filter(w=>teamId(w.team)===id&&nu-w.t<MVP_TOON&&nu>w.t).sort((a,b)=>b.t-a.t)[0]||null;
}

// ================= 1. MVP-stemronde =================
const BADGES=[['redding','Mooiste redding','🧤'],['netfout','Koning Netfout','👑'],['service','Beste servicereeks','🎯'],['teamspeler','Teamspeler','🤝']];
const badgeNaam=k=>(BADGES.find(b=>b[0]===k)||[,''])[1];
const MV={},keuze={}; // MV[key] = {ik, stemmen, fout, bezig, t}; keuze[key] = {s,b,bs}
const mvKey=(team,w)=>teamId(team)+'_'+w.t;
async function laadMvp(team,w,open){
 const k=mvKey(team,w),f=F(),uid=uidIk();if(!f||!uid)return;
 const o=MV[k]=MV[k]||{};if(o.bezig)return;o.bezig=1;
 try{
  let ik=null;try{const d=await f.lees('mvp',k+'_'+uid);ik=d?docVan(d):null;}catch(e){if(!fout403(e))throw e;o.fout='regels';return;}
  o.ik=ik;o.fout='';
  if(!open||ik){const r=await f.vraagEn('mvp',{team:teamId(team),w:String(w.t)},200);o.stemmen=r.map(docVan);}
 }catch(e){o.fout=fout403(e)?'regels':'net';}
 finally{o.bezig=0;o.t=Date.now();ververs();}
}
function uitslagMvp(L){
 const tel=(l,veld)=>{const m={};l.forEach(x=>{const n=x[veld];if(n)m[n]=(m[n]||0)+1;});const top=Math.max(0,...Object.values(m));
  return {top,namen:Object.keys(m).filter(n=>m[n]===top&&top>0).sort((a,b)=>a.localeCompare(b,'nl'))};};
 const mvp=tel(L,'s'),bad=BADGES.map(([k,n,ico])=>{const r=tel(L.filter(x=>x.b===k),'bs');return r.top?{k,n,ico,namen:r.namen,top:r.top}:null;}).filter(Boolean);
 return {n:L.length,mvp,bad};
}
function mvpTekst(u){
 const b=u.bad[0];let x=u.n+(u.n===1?' stem':' stemmen')+' van het team';
 if(b){const y=x+' · '+b.n+': '+b.namen[0];if(y.length<=50)x=y;}
 return x;
}
// leden van het team met akkoord (spelers.js laadNamen): voornamen van spelers en de kinderen van ouders (jeugd)
const LED={};
async function laadLeden(team){
 const f=F(),id=teamId(team);if(!f||!f.vraagEn||!uidIk()||!window.vvwSpelers||!vvwSpelers.laadNamen)return;const o=LED[id]=LED[id]||{};if(o.bezig)return;o.bezig=1;
 try{const q=await vvwSpelers.laadNamen(team);o.l=q.map(a=>a.n);o.n=q.length;o.fout='';}
 catch(e){o.fout=fout403(e)?'regels':'net';if(!o.l){o.l=[];o.n=0;}}
 finally{o.bezig=0;o.t=Date.now();ververs();}
}
function leden(team){const id=teamId(team),o=LED[id];if(!o||(!o.bezig&&Date.now()-o.t>300e3))laadLeden(team);return o&&o.l?o:null;}
function kandidaten(team,ctx){
 const L=[],voeg=n=>{n=String(n||'').trim();if(n&&!L.some(x=>x.toLowerCase()===n.toLowerCase()))L.push(n);};
 (ctx.namen||[]).forEach(voeg);
 const o=leden(team);if(o)o.l.forEach(voeg);
 const ik=(ctx.ikNaam||'').toLowerCase();
 return L.filter(n=>n.toLowerCase()!==ik).sort((a,b)=>a.localeCompare(b,'nl'));
}
function mvpHtml(team,ctx){
 if(!ingelogd())return '';
 const w=laatsteUitslag(team);if(!w)return '';
 const k=mvKey(team,w),open=Date.now()<w.t+MVP_OPEN,o=MV[k];
 if(!o||(!o.bezig&&o.t&&Date.now()-o.t>(open?60e3:300e3)&&!o.fout))laadMvp(team,w,open);
 const kop='<div class="cl-kop"><div><div class="cl-eb">Speler van de wedstrijd · '+esc(team)+'</div><h3>'+esc(kortNaam(w.a))+' – '+esc(kortNaam(w.b))+' <span class="cl-uit">'+w.sa+'-'+w.sb+'</span></h3></div><span class="cl-bad cl-acc">🏆 MVP</span></div>';
 let h='<section class="cl-k cl-mvp" aria-label="Speler van de wedstrijd">'+kop;
 if(!o||o.ik===undefined&&!o.fout)return h+'<p class="cl-mut">Laden&hellip;</p></section>';
 if(o.fout==='regels')return h+'<p class="cl-mut">De MVP-stemronde is nog niet beschikbaar.</p></section>';
 if(o.fout==='net'&&o.ik===undefined)return h+'<p class="cl-mut">Stemmen laden lukt nu niet. Probeer het later opnieuw.</p></section>';
 if(open&&!o.ik){
  const K=kandidaten(team,ctx),sel=keuze[k]=keuze[k]||{s:'',b:'',bs:''};
  if(!K.length)return h+'<p class="cl-mut">'+(LED[teamId(team)]&&LED[teamId(team)].t?'Er staan nog geen teamgenoten in de app om op te stemmen.':'Teamgenoten laden&hellip;')+'</p></section>';
  h+='<p class="cl-mut">Wie was de beste van het team? Je stem is anoniem voor de rest van de club; alleen je team ziet de uitslag. Stemmen kan tot '+esc(dagTijd(w.t+MVP_OPEN))+'.</p>'
   +'<div class="cl-chips" role="group" aria-label="Kies de speler van de wedstrijd">'+K.map(n=>'<button type="button" class="cl-chip" data-cl="mvps" data-k="'+esc(k)+'" data-n="'+esc(n)+'" aria-pressed="'+(sel.s===n)+'">'+esc(n)+'</button>').join('')+'</div>'
   +'<details class="cl-extra"'+(sel.b?' open':'')+'><summary>Fun-badge geven (mag ook niet)</summary><div class="cl-chips" role="group" aria-label="Kies een badge">'
   +BADGES.map(([bk,bn,ico])=>'<button type="button" class="cl-chip" data-cl="mvpb" data-k="'+esc(k)+'" data-n="'+bk+'" aria-pressed="'+(sel.b===bk)+'">'+ico+' '+esc(bn)+'</button>').join('')+'</div>'
   +(sel.b?'<label class="cl-lab">'+esc(badgeNaam(sel.b))+' gaat naar <select data-cl="mvpbs" data-k="'+esc(k)+'"><option value="">Kies&hellip;</option>'+K.map(n=>'<option value="'+esc(n)+'"'+(sel.bs===n?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>':'')+'</details>'
   +'<div class="cl-act"><button type="button" class="cl-1" data-cl="mvpstem" data-k="'+esc(k)+'" data-team="'+esc(team)+'"'+(sel.s&&(!sel.b||sel.bs)?'':' disabled')+'>'+(sel.s?'Stem op '+esc(sel.s):'Kies eerst een speler')+'</button></div>';
  return h+'</section>';
 }
 const L=o.stemmen||[];
 if(open){
  h+='<p class="cl-ok">&#10003; Je stemde op <b>'+esc(o.ik.s)+'</b>'+(o.ik.b?' en gaf '+esc(badgeNaam(o.ik.b))+' aan <b>'+esc(o.ik.bs)+'</b>':'')+'.</p>'
   +'<p class="cl-mut">'+(L.length?L.length+(L.length===1?' stem':' stemmen')+' binnen. ':'')+'De uitslag komt '+esc(dagTijd(w.t+MVP_OPEN))+'.</p>';
  return h+'</section>';
 }
 if(!o.stemmen)return h+'<p class="cl-mut">Uitslag laden&hellip;</p></section>';
 const u=uitslagMvp(L);
 if(!u.n)return h+'<p class="cl-mut">Er is niet gestemd voor deze wedstrijd.</p></section>';
 h+='<div class="cl-mvpw"><span aria-hidden="true">🏆</span><div><b>'+esc(u.mvp.namen.join(' & '))+'</b><small>'+u.mvp.top+' van de '+u.n+(u.n===1?' stem':' stemmen')+(u.mvp.namen.length>1?' (gedeeld)':'')+'</small></div></div>';
 if(u.bad.length)h+='<ul class="cl-badges">'+u.bad.map(b=>'<li><span aria-hidden="true">'+b.ico+'</span><b>'+esc(b.n)+'</b><small>'+esc(b.namen.join(' & '))+'</small></li>').join('')+'</ul>';
 h+='<div class="cl-act"><button type="button" class="cl-1" data-cl="mvpstory" data-k="'+esc(k)+'" data-team="'+esc(team)+'">Deel als story</button></div>';
 return h+'</section>';
}
async function stem(team,k){
 const sel=keuze[k],f=F(),uid=uidIk(),w=laatsteUitslag(team);if(!sel||!sel.s||!f||!uid||!w||mvKey(team,w)!==k)return;
 const id=k+'_'+uid;
 try{await f.schrijf('mvp',id,{team:st(teamId(team)),w:st(String(w.t)),t:ts(w.t),uid:st(uid),s:st(sel.s),b:st(sel.b||''),bs:st(sel.b?sel.bs:''),tijd:ts(Date.now())});
  MV[k]=Object.assign(MV[k]||{},{ik:{s:sel.s,b:sel.b,bs:sel.bs},t:0});delete keuze[k];melding('Je stem is binnen');laadMvp(team,w,true);}
 catch(e){melding(fout403(e)?(Date.now()>w.t+MVP_OPEN?'Stemmen is gesloten':'Stemmen lukt niet (staan de nieuwe regels al aan?)'):'Stemmen lukte niet, probeer het opnieuw');}
 ververs();
}
function story(team,k){
 const w=laatsteUitslag(team),o=MV[k];if(!w||!o||!o.stemmen)return;const u=uitslagMvp(o.stemmen);if(!u.n)return;
 if(!window.vvwPoster){melding('Even laden...');return;}
 vvwPoster.wedstrijd(w,{formaat:'story',soort:'uitslag',mvp:u.mvp.namen.join(' & '),mvpTekst:mvpTekst(u)});
}

// ================= 2. Club-Toto =================
const UITSLAGEN=['3-0','3-1','3-2','2-3','1-3','0-3'];
const TO={eigen:null,fout:'',bezig:0,t:0},STAND={};
// wedstrijden van VV Woudenberg in week wk (programma + uitslagen samen, zonder dubbele)
function totoWeek(wk){
 const d=D();if(!d)return [];const a=wkStart(wk),b=wkStart(wk+1),m={};
 d.p.concat(d.u).forEach(w=>{if(!(w.t>=a&&w.t<b)||!(isWb(w.a)||isWb(w.b)))return;const k=teamId(w.team)+'_'+w.t;
  if(!m[k]||typeof w.sa==='number')m[k]=Object.assign({},m[k]||{},w);});
 return Object.values(m).sort((x,y)=>x.t-y.t||String(x.team).localeCompare(String(y.team)));
}
const totoKey=w=>teamId(w.team)+'_'+w.t;
// eigen teams (speler, ouder of trainer) voor "jouw teams eerst" en voor het team achter je naam in de ranglijst
function mijnTeams(){
 const S=SV(),A=((S&&S.mijnAanm&&S.mijnAanm())||[]).filter(a=>a.status==='ok');
 const T=(get('vvw.mijnteam',[])||[]).filter(x=>x&&x.team&&(x.gid||isBeheerder()));
 const uit=[];A.forEach(a=>uit.push({id:a.id||teamId(a.team),naam:a.team,rol:a.rol,lidNaam:a.naam}));
 T.forEach(x=>{const id=x.gid||teamId(x.team);if(!uit.some(y=>y.id===id))uit.push({id,naam:x.team,rol:'trainer',lidNaam:voornaamIk()});});
 return uit;
}
const deelnemer=()=>{const M=mijnTeams();return M.find(m=>m.rol==='speler')||M.find(m=>m.rol==='trainer')||M[0]||null;};
async function laadToto(){
 const f=F(),uid=uidIk();if(!f||!uid||TO.bezig)return;TO.bezig=1;
 try{const r=await f.vraag('toto','uid',uid,300);const E={};r.map(docVan).forEach(x=>{E[x.team+'_'+x.w]=x;});TO.eigen=E;TO.fout='';}
 catch(e){TO.fout=fout403(e)?'regels':'net';if(!TO.eigen)TO.eigen={};}
 finally{TO.bezig=0;TO.t=Date.now();ververs();}
}
async function laadStand(szn){
 const f=F();if(!f||!uidIk())return;const o=STAND[szn]=STAND[szn]||{};if(o.bezig)return;o.bezig=1;
 try{const d=await f.lees('totostand',szn);const x=d?docVan(d):null;const js=s=>{try{return JSON.parse(s||'[]');}catch(e){return [];}};
  o.data=x?{wk:x.wk,week:js(x.week),vorige:js(x.vorige),seizoen:js(x.seizoen),tijd:x.tijd}:{wk:'',week:[],vorige:[],seizoen:[],tijd:''};o.fout='';}
 catch(e){o.fout=fout403(e)?'regels':'net';}
 finally{o.bezig=0;o.t=Date.now();ververs();}
}
function zorgToto(){
 if(!ingelogd())return;
 if(!TO.bezig&&(!TO.t||Date.now()-TO.t>120e3))laadToto();
 const szn=seizoenVan(Date.now()),o=STAND[szn];if(!o||(!o.bezig&&Date.now()-o.t>300e3))laadStand(szn);
}
// punten voor de eigen weergave (de ranglijst gebruikt p van tools/toto.mjs, dezelfde telling)
function punten(v,w){
 if(!v||typeof w.sa!=='number')return null;const p=v.split('-').map(Number);
 if(p[0]===w.sa&&p[1]===w.sb)return 3;
 return Math.sign(p[0]-p[1])===Math.sign(w.sa-w.sb)&&w.sa!==w.sb?1:0;
}
async function voorspel(w,v){
 const f=F(),uid=uidIk(),dn=deelnemer();if(!f||!uid)return;
 if(!dn){melding('Meld je eerst aan bij je team in Mijn');return;}
 if(Date.now()>=w.t){melding('Te laat: de wedstrijd is al begonnen');ververs();return;}
 const k=totoKey(w),id=k+'_'+uid,oud=TO.eigen&&TO.eigen[k];
 TO.eigen=TO.eigen||{};
 try{
  if(oud&&oud.v===v){await f.wis('toto',id);delete TO.eigen[k];melding('Voorspelling weggehaald');}
  else{await f.schrijf('toto',id,{team:st(teamId(w.team)),tn:st(String(w.team).slice(0,40)),w:st(String(w.t)),t:ts(w.t),uid:st(uid),naam:st(String(dn.lidNaam||voornaamIk()||'Lid').slice(0,30)),
   mt:st(dn.id),mtn:st(String(dn.naam).slice(0,40)),v:st(v),tijd:ts(Date.now())});TO.eigen[k]={team:teamId(w.team),w:String(w.t),v};}
 }catch(e){melding(fout403(e)?(Date.now()>=w.t?'Te laat: de wedstrijd is al begonnen':'Voorspellen lukt niet (staan de nieuwe regels al aan?)'):'Opslaan lukte niet, probeer het opnieuw');}
 ververs();
}
// Home: klein blok met link naar de Toto (alleen ingelogd)
function homeKaart(){
 if(!ingelogd())return '';zorgToto();
 const L=totoWeek(wkVan(Date.now())),open=L.filter(w=>w.t>Date.now()),E=TO.eigen||{};
 if(!L.length&&!(STAND[seizoenVan(Date.now())]||{}).data)return '';
 const gedaan=open.filter(w=>E[totoKey(w)]).length,ik=mijnPlek();
 return '<section class="card cl-home noprint" aria-label="Club-Toto"><div class="cl-home-k"><span class="cl-home-ic" aria-hidden="true">🔮</span><div><b>Club-Toto</b><small>'
  +(TO.fout==='regels'?'Nog niet beschikbaar':open.length?gedaan+' van '+open.length+' wedstrijden deze week voorspeld':'Geen wedstrijden meer om te voorspellen deze week')
  +(ik?' · jij: '+ik.plek+'e met '+ik.p+(ik.p===1?' punt':' punten'):'')+'</small></div><button type="button" class="cl-1" onclick="window.vvwToto&&vvwToto.open()">'+(open.length&&gedaan<open.length?'Voorspel':'Bekijk')+'</button></div></section>';
}
function mijnPlek(){
 const o=STAND[seizoenVan(Date.now())],dn=deelnemer(),vn=dn&&(dn.lidNaam||voornaamIk());if(!o||!o.data||!vn)return null;
 const L=o.data.seizoen||[],x=L.find(y=>y.n===vn&&y.t===dn.naam);if(!x)return null;
 // gedeelde plek bij gelijke punten en gelijk aantal precies goed (zoals in de ranglijst)
 return {plek:1+L.filter(y=>y.p>x.p||(y.p===x.p&&(y.e||0)>(x.e||0))).length,p:x.p};
}
// ---- tabblad Toto ----
let loginGezien=0,totoTab='voorspel',standTab='week',andereOpen=false;
const totoOpen=()=>{const v=document.getElementById('v_toto');return !!v&&v.style.display!=='none';};
function totoTeken(){
 const v=document.getElementById('v_toto');if(!v)return;
 let h='<div class="cl-toto"><div class="cl-tkop"><div><div class="cl-eb">VV Woudenberg</div><h2>Club-Toto</h2></div><button type="button" class="cl-2" data-cl="kantine">&#128250; Kantinescherm</button></div>'
  +'<p class="cl-mut">Alleen voor de lol, zonder inzet. Voorspel de setstand van de wedstrijden van deze week. Juiste winnaar: 1 punt. Precies goed: 3 punten. Voorspellen kan tot de aanvang.</p>'
  +'<div class="cl-seg" role="tablist"><button type="button" role="tab" data-cl="ttab" data-n="voorspel" aria-selected="'+(totoTab==='voorspel')+'">Voorspellen</button><button type="button" role="tab" data-cl="ttab" data-n="stand" aria-selected="'+(totoTab==='stand')+'">Ranglijst</button></div>';
 if(!ingelogd()){if(!loginGezien){loginGezien=1;setTimeout(()=>{if(totoOpen())totoTeken();},2500);}v.innerHTML=h+'<section class="cl-k"><p>Log in om mee te doen met de Club-Toto.</p><div class="cl-act"><button type="button" class="cl-1" data-cl="login">Inloggen</button></div></section></div>';koppel(v,{});return;}
 zorgToto();
 // Nevobo-gegevens (home.js) of het account nog niet binnen: zo opnieuw proberen
 if(!D())setTimeout(()=>{if(totoOpen())totoTeken();},1500);
 h+=totoTab==='stand'?standHtml():voorspelHtml();
 v.innerHTML=h+'</div>';koppel(v,{});
}
function wedRij(w,E){
 const k=totoKey(w),mijn=E[k],dicht=Date.now()>=w.t,klaar=typeof w.sa==='number',p=mijn&&klaar?(typeof mijn.p==='number'?mijn.p:punten(mijn.v,w)):null;
 let h='<li class="cl-tw'+(dicht?' cl-dicht':'')+'"><div class="cl-twk"><span class="cl-twt">'+esc(dagTijd(w.t))+'</span><b>'+esc(kortNaam(w.a))+'</b><span class="cl-tws">'+(klaar?w.sa+' – '+w.sb:'–')+'</span><b>'+esc(kortNaam(w.b))+'</b></div>';
 if(!dicht)h+='<div class="cl-uitsl" role="group" aria-label="Voorspel de setstand">'+UITSLAGEN.map(u=>'<button type="button" data-cl="voorsp" data-k="'+esc(k)+'" data-v="'+u+'" aria-pressed="'+!!(mijn&&mijn.v===u)+'">'+u+'</button>').join('')+'</div>';
 else h+='<p class="cl-mut">'+(mijn?'Jouw voorspelling: <b>'+esc(mijn.v)+'</b>'+(p!=null?' · <b class="cl-pt'+(p?' cl-pt'+p:'')+'">'+p+(p===1?' punt':' punten')+'</b>':klaar?'':' · wacht op de uitslag'):'Niet voorspeld')+'</p>';
 return h+'</li>';
}
function voorspelHtml(){
 if(TO.fout==='regels')return '<section class="cl-k"><p class="cl-mut">De Club-Toto is nog niet beschikbaar.</p></section>';
 if(!D())return '<section class="cl-k"><p class="cl-mut">Wedstrijden laden&hellip;</p></section>';
 const wk=wkVan(Date.now()),L=totoWeek(wk),E=TO.eigen||{},dn=deelnemer();
 if(!L.length)return '<section class="cl-k"><p>Deze week zijn er geen wedstrijden van VV Woudenberg.</p></section>';
 const mijn=mijnTeams().map(m=>m.id),eigen=L.filter(w=>mijn.includes(teamId(w.team))),rest=L.filter(w=>!mijn.includes(teamId(w.team)));
 const open=L.filter(w=>w.t>Date.now()),gedaan=open.filter(w=>E[totoKey(w)]).length;
 let h=!dn?'<section class="cl-k"><p class="cl-mut">Meld je eerst aan bij je team in Mijn (als speler, ouder of trainer). Dan kun je meedoen.</p></section>':'';
 h+='<section class="cl-k"><div class="cl-kop"><div><div class="cl-eb">Week van '+esc(hoofd(new Date(wkStart(wk)).toLocaleDateString('nl-NL',Object.assign({day:'numeric',month:'long'},TZ))))+'</div><h3>'+gedaan+' van '+open.length+' voorspeld</h3></div>'+(dn?'<span class="cl-bad">'+esc(dn.lidNaam||voornaamIk())+' · '+esc(dn.naam)+'</span>':'')+'</div>'
  +(eigen.length?'<div class="cl-eb cl-sub">Jouw teams</div><ul class="cl-tl">'+eigen.map(w=>wedRij(w,E)).join('')+'</ul>':'');
 if(rest.length){const ook=!eigen.length||andereOpen;
  h+=(eigen.length?'<button type="button" class="cl-lnk" data-cl="andere" aria-expanded="'+ook+'">'+(ook?'Andere teams verbergen':'Andere teams van de club ('+rest.length+')')+'</button>':'')
   +(ook?(eigen.length?'<div class="cl-eb cl-sub">Andere teams</div>':'')+'<ul class="cl-tl">'+rest.map(w=>wedRij(w,E)).join('')+'</ul>':'');}
 return h+'</section>';
}
function lijstHtml(L,groot){
 if(!L||!L.length)return '<p class="cl-mut">Nog geen punten'+(groot?'':' in deze ranglijst')+'.</p>';
 let plek=0,vorig=null;
 return '<ol class="cl-rang'+(groot?' cl-groot':'')+'">'+L.slice(0,groot?10:50).map((x,i)=>{if(!vorig||vorig.p!==x.p||vorig.e!==x.e)plek=i+1;vorig=x;
  return '<li'+(plek<=3?' class="cl-top'+plek+'"':'')+'><span class="cl-rp">'+plek+'</span><span class="cl-rn"><b>'+esc(x.n)+'</b><small>'+esc(x.t)+'</small></span><span class="cl-rs"><b>'+(+x.p||0)+'</b><small>'+(+x.e||0)+'x precies</small></span></li>';}).join('')+'</ol>';
}
function standHtml(){
 const szn=seizoenVan(Date.now()),o=STAND[szn];
 if(o&&o.fout==='regels')return '<section class="cl-k"><p class="cl-mut">De ranglijst is nog niet beschikbaar.</p></section>';
 if(!o||!o.data)return '<section class="cl-k"><p class="cl-mut">Ranglijst laden&hellip;</p></section>';
 const L=standTab==='seizoen'?o.data.seizoen:standTab==='vorige'?o.data.vorige:o.data.week;
 return '<section class="cl-k"><div class="cl-seg cl-seg2" role="tablist">'+[['week','Deze week'],['vorige','Vorige week'],['seizoen','Seizoen '+szn]].map(([k,n])=>'<button type="button" role="tab" data-cl="stab" data-n="'+k+'" aria-selected="'+(standTab===k)+'">'+n+'</button>').join('')+'</div>'
  +lijstHtml(L,false)+'<p class="cl-mut">Alleen voornaam en team. De punten worden elk uur bijgewerkt na de uitslagen van de Nevobo'+(o.data.tijd?' (laatst '+esc(dagTijd(Date.parse(o.data.tijd)))+')':'')+'.</p></section>';
}
// ---- kantinescherm: volledig scherm, grote letters, ververst zichzelf ----
let kantine=null,kantineKlok=null,wakeLock=null;
function kantineOpen(){
 if(kantine)return;kantine=document.createElement('div');kantine.className='cl-kantine';kantine.setAttribute('role','dialog');kantine.setAttribute('aria-label','Club-Toto kantinescherm');
 document.body.appendChild(kantine);kantine.addEventListener('click',e=>{if(e.target.closest('[data-cl="kdicht"]'))kantineDicht();});
 try{if(kantine.requestFullscreen)kantine.requestFullscreen().catch(()=>{});}catch(e){}
 try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wakeLock=l;}).catch(()=>{});}catch(e){}
 kantineKlok=setInterval(()=>{const szn=seizoenVan(Date.now());laadStand(szn);},300e3);
 document.addEventListener('keydown',kantineEsc);
 kantineTeken();
}
function kantineEsc(e){if(e.key==='Escape')kantineDicht();}
function kantineDicht(){
 if(!kantine)return;clearInterval(kantineKlok);kantineKlok=null;document.removeEventListener('keydown',kantineEsc);
 try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(e){}
 try{if(wakeLock)wakeLock.release();}catch(e){}wakeLock=null;
 kantine.remove();kantine=null;
}
function kantineTeken(){
 if(!kantine)return;const szn=seizoenVan(Date.now()),o=STAND[szn],d=o&&o.data;
 const wkL=totoWeek(wkVan(Date.now())).filter(w=>w.t>Date.now()).slice(0,4);
 kantine.innerHTML='<div class="cl-kk"><div><div class="cl-eb">VV Woudenberg</div><h2>Club-Toto</h2></div><button type="button" class="cl-2" data-cl="kdicht">Sluiten</button></div>'
  +(o&&o.fout==='regels'?'<p class="cl-kmut">De ranglijst is nog niet beschikbaar.</p>':!d?'<p class="cl-kmut">Laden&hellip;</p>'
   :'<div class="cl-kgrid"><section><h3>'+(d.week.length||!d.vorige.length?'Deze week':'Vorige week')+'</h3>'+lijstHtml(d.week.length||!d.vorige.length?d.week:d.vorige,true)+'</section><section><h3>Seizoen '+esc(szn)+'</h3>'+lijstHtml(d.seizoen,true)+'</section></div>')
  +(wkL.length?'<p class="cl-kmut">Nog te voorspellen: '+wkL.map(w=>esc(w.team)+' '+esc(new Date(w.t).toLocaleDateString('nl-NL',Object.assign({weekday:'short'},TZ)))).join(' · ')+'. Doe mee in de app: Club-Toto.</p>':'<p class="cl-kmut">Doe mee in de VV Woudenberg-app: Club-Toto.</p>');
}

// ================= 3. Wekelijkse thuis-challenge =================
const CH={};
const jeugd=team=>{const S=SV();return !!(S&&S.jeugd&&S.jeugd(team));};
const uitdaging=wk=>{const L=window.VVW_UITDAGINGEN||[];return L.length?L[((wk%L.length)+L.length)%L.length]:null;};
async function laadCh(team){
 const f=F(),id=teamId(team);if(!f||!f.vraagEn||!uidIk())return;const o=CH[id]=CH[id]||{};if(o.bezig)return;o.bezig=1;
 try{const r=await f.vraagEn('challenge',{team:id},500);o.l=r.map(docVan);o.fout='';}
 catch(e){o.fout=fout403(e)?'regels':'net';if(!o.l)o.l=null;}
 finally{o.bezig=0;o.t=Date.now();ververs();}
}
const drempel=n=>Math.max(1,Math.min(3,Math.ceil((n||1)/2)));
function streak(L,leden,wk){
 const per={};L.forEach(x=>{per[x.wk]=(per[x.wk]||0)+1;});const d=drempel(leden);
 let s=0,w=(per[wk]||0)>=d?wk:wk-1;while((per[w]||0)>=d){s++;w--;}
 return {s,d,nu:(per[wk]||0)>=d};
}
function challengeHtml(team,rol,kind){
 if(!jeugd(team)||!ingelogd())return '';
 const id=teamId(team),o=CH[id],wk=wkVan(Date.now()),u=uitdaging(wk);if(!u)return '';
 if(!o||(!o.bezig&&Date.now()-o.t>120e3&&!o.fout))laadCh(team);
 let h='<section class="cl-k cl-ch" aria-label="Thuis-challenge van de week"><div class="cl-kop"><div><div class="cl-eb">Thuis-challenge · '+esc(team)+'</div><h3><span aria-hidden="true">'+u.ico+'</span> '+esc(u.t)+'</h3></div>';
 if(!o||o.l===undefined)return h+'</div><p class="cl-mut">Laden&hellip;</p></section>';
 if(o.fout==='regels')return h+'</div><p>'+esc(u.x)+'</p><p class="cl-mut">Afvinken is nog niet beschikbaar.</p></section>';
 const ld=leden(team),n=ld?ld.n:0,L=o.l||[],deze=L.filter(x=>+x.wk===wk),S=streak(L,n,wk),uid=uidIk(),mijn=deze.find(x=>x.uid===uid);
 h+='<span class="cl-bad'+(S.s?' cl-acc':'')+'" title="Weken op rij dat het team de uitdaging deed">🔥 '+S.s+(S.s===1?' week':' weken')+'</span></div>'
  +'<p>'+esc(u.x)+'</p><p class="cl-tip">💡 '+esc(u.tip)+'</p>'
  +'<div class="cl-chstat"><b>'+deze.length+(n?' van '+n:'')+'</b> deze week gedaan'+(deze.length?': '+deze.map(x=>esc(x.naam)).join(', '):'')+'</div>'
  +'<p class="cl-mut">'+(S.nu?'De week telt mee voor de streak. Top!':(S.d===1?'Als 1 teamgenoot het doet':'Als '+S.d+' teamgenoten het doen')+', telt deze week mee voor de streak.')+' Elke maandag een nieuwe uitdaging.</p>';
 if(rol==='trainer')return h+'</section>';
 const wie=rol==='ouder'?(kind||'je kind'):'';
 h+='<div class="cl-act">'+(mijn?'<span class="cl-ok">&#10003; '+(rol==='ouder'?esc(wie)+' heeft het gedaan':'Gedaan!')+'</span><button type="button" class="cl-lnk" data-cl="chweg" data-team="'+esc(team)+'">Ongedaan maken</button>'
  :'<button type="button" class="cl-1" data-cl="chdoe" data-team="'+esc(team)+'" data-rol="'+rol+'" data-kind="'+esc(kind||'')+'">'+(rol==='ouder'?esc(wie)+' heeft het gedaan':'Gedaan!')+'</button>')+'</div>';
 return h+'</section>';
}
async function chDoe(team,rol,kind,weg){
 const f=F(),uid=uidIk(),id=teamId(team),wk=wkVan(Date.now());if(!f||!uid)return;
 const S=SV(),sta=S&&S.status?S.status(team):{},naam=rol==='ouder'?(kind||sta.kind||''):(sta.naam||'');
 const doc=id+'_'+wk+'_'+uid,o=CH[id]=CH[id]||{l:[]};
 try{
  if(weg){await f.wis('challenge',doc);o.l=(o.l||[]).filter(x=>x.id!==doc);}
  else{if(!naam){melding('Je naam bij het team is nog niet bekend. Open Mijn opnieuw.');return;}
   await f.schrijf('challenge',doc,{team:st(id),wk:iv(wk),uid:st(uid),naam:st(naam),door:st(rol==='ouder'?'ouder':'speler'),tijd:ts(Date.now())});
   o.l=(o.l||[]).filter(x=>x.id!==doc).concat([{id:doc,team:id,wk,uid,naam}]);melding('Gedaan! Goed bezig');}
 }catch(e){melding(fout403(e)?'Afvinken lukt niet (staan de nieuwe regels al aan?)':'Dat lukte niet, probeer het opnieuw');}
 ververs();
}

// ================= Mijn: kaarten en knoppen =================
// klein Toto-blok in Mijn: link naar het tabblad
function totoMijn(){
 if(!ingelogd())return '';zorgToto();
 const L=totoWeek(wkVan(Date.now())).filter(w=>w.t>Date.now()),E=TO.eigen||{},n=L.filter(w=>E[totoKey(w)]).length,ik=mijnPlek();
 return '<section class="cl-k cl-tmini"><div class="cl-kop"><div><div class="cl-eb">Club-Toto</div><h3>'+(TO.fout==='regels'?'Voorspel de uitslagen':L.length?n+' van '+L.length+' voorspeld':'Ranglijst bekijken')+'</h3>'
  +(TO.fout==='regels'?'<p class="cl-mut">Nog niet beschikbaar.</p>':ik?'<p class="cl-mut">Jij staat '+ik.plek+'e met '+ik.p+(ik.p===1?' punt':' punten')+'.</p>':'')+'</div><button type="button" class="cl-1" data-cl="naartoto">'+(L.length&&n<L.length&&TO.fout!=='regels'?'Voorspel':'Open')+'</button></div></section>';
}
// speler of ouder (mijn.js spelerPagina, alleen met akkoord)
// de eerste 48 uur na een wedstrijd staat de stemming bovenaan Mijn, als er iets te kiezen of te lezen is (mijn.js)
function mvpBoven(team){
 const w=laatsteUitslag(team);if(!w||Date.now()>w.t+48*36e5)return '';
 const S=SV(),h=mvpHtml(team,{ikNaam:(S&&S.status?S.status(team).naam:'')||''});return /cl-chip|cl-ok|cl-mvpw/.test(h)?'<div class="cl">'+h+'</div>':'';
}
function spelerHtml(team,o){
 o=o||{};const S=SV(),sta=S&&S.status?S.status(team):{};
 let h='<div class="cl">';
 try{if(!o.ouder&&!o.zonderMvp)h+=mvpHtml(team,{ikNaam:sta.naam||''});}catch(e){}
 try{h+=challengeHtml(team,o.ouder?'ouder':'speler',o.kind||sta.kind||'');}catch(e){}
 try{h+=totoMijn();}catch(e){}
 return h+'</div>';
}
// trainer (mijn.js teamHtml): namen = spelers van het team (teamdata)
function trainerHtml(t,namen){
 if(!t||!t.team||!(t.gid||isBeheerder()))return '';
 let h='<div class="cl">';
 try{h+=mvpHtml(t.team,{namen:namen||[],ikNaam:''});}catch(e){}
 try{h+=challengeHtml(t.team,'trainer','');}catch(e){}
 try{h+=totoMijn();}catch(e){}
 return h+'</div>';
}
function openToto(){if(typeof setView==='function')setView('toto');scrollTo(0,0);}
function koppel(v){
 if(!v||v.__clOk)return;v.__clOk=1;
 v.addEventListener('click',e=>{
  const b=e.target.closest('[data-cl]');if(!b||b.tagName==='SELECT')return;const a=b.dataset.cl,k=b.dataset.k;
  if(a==='mvps'){const s=keuze[k]=keuze[k]||{s:'',b:'',bs:''};s.s=s.s===b.dataset.n?'':b.dataset.n;ververs();}
  else if(a==='mvpb'){const s=keuze[k]=keuze[k]||{s:'',b:'',bs:''};s.b=s.b===b.dataset.n?'':b.dataset.n;if(!s.b)s.bs='';ververs();}
  else if(a==='mvpstem'){if(!b.disabled){b.disabled=true;stem(b.dataset.team,k);}}
  else if(a==='mvpstory')story(b.dataset.team,k);
  else if(a==='chdoe'){b.disabled=true;chDoe(b.dataset.team,b.dataset.rol,b.dataset.kind,false);}
  else if(a==='chweg')chDoe(b.dataset.team,'',null,true);
  else if(a==='naartoto')openToto();
  else if(a==='ttab'){totoTab=b.dataset.n;totoTeken();}
  else if(a==='stab'){standTab=b.dataset.n;totoTeken();}
  else if(a==='andere'){andereOpen=!andereOpen;totoTeken();}
  else if(a==='kantine')kantineOpen();
  else if(a==='login'){if(window.vvwAcc&&vvwAcc.dlg)vvwAcc.dlg();}
  else if(a==='voorsp'){const w=totoWeek(wkVan(Date.now())).find(x=>totoKey(x)===k);if(w)voorspel(w,b.dataset.v);}
 });
 v.addEventListener('change',e=>{const s=e.target.closest('select[data-cl="mvpbs"]');if(!s)return;const x=keuze[s.dataset.k]=keuze[s.dataset.k]||{s:'',b:'',bs:''};x.bs=s.value;ververs();});
}
// tabblad Toto (app.js setView('toto') roept totoView aan); link: #toto
window.totoView=on=>{if(on)totoTeken();};
// hoeveel wedstrijden je deze week nog kunt voorspellen (mijn2.js)
function totoNog(){if(!ingelogd())return 0;zorgToto();if(TO.fout==='regels')return 0;const E=TO.eigen||{};return totoWeek(wkVan(Date.now())).filter(w=>w.t>Date.now()&&!E[totoKey(w)]).length;}
window.vvwToto={nog:totoNog,open:openToto,homeKaart,kantine:kantineOpen};
window.vvwClub={spelerHtml,mvpBoven,trainerHtml,koppel,mvpHtml,challengeHtml,uitdaging,wkVan,punten,_MV:MV,_TO:TO};
function vanLink(){if(location.hash==='#toto')openToto();}
window.addEventListener('hashchange',vanLink);vanLink();
const vt=document.getElementById('v_toto');if(vt)koppel(vt);
})();
