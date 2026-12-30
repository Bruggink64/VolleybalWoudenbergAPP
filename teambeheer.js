// teambeheer.js – beheerpagina voor trainers (december 2026).
// Zelfde grote pagina als de beheerder (suggestie.js, klassen .sgd.sgvol), maar alleen voor de eigen team(s):
// spelers akkoord geven of weigeren en andere trainers uitnodigen. Gebruikt spelers.js (window.vvwSpelers),
// dus dezelfde Firestore-regels als Mijn team > Spelers (geen nieuwe regels).
// Teams van de trainer: localStorage vvw.teams.toegewezen (account.js, gezet door de beheerder of via een uitnodiging).
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=t=>{try{if(typeof window.toast==='function')window.toast(t);}catch(e){}};
const LS=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const teams=()=>{try{const a=JSON.parse(LS('vvw.teams.toegewezen')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'&&x):[];}catch(e){return [];}};
const S=()=>window.vvwSpelers||null;
const when=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleString('nl-NL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});};
let dlg=null,tab='overzicht',team='',laden=false,nieuw=null;

function box(){
 if(!dlg){dlg=document.createElement('dialog');dlg.className='sgd sgvol noprint';document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});}
 return dlg;
}
const L=t=>((S()&&S().lijst(t))||{l:[]});
const U=t=>((S()&&S().uitnodigingen(t))||{l:[]});
async function laad(){
 const s=S();if(!s)return;laden=true;teken();
 await Promise.all(teams().map(t=>Promise.all([s.laadLijst(t),s.laadUit(t)]).catch(()=>{})));
 laden=false;teken();
}
const fout=x=>x&&x.fout?'<p class="err">'+(x.fout==='regels'?'Dit mag (nog) niet met dit account. Ben je trainer van dit team?':'Laden lukte niet. Geen internet?')+'</p>':'';

// ---------- pushmelding voor trainers (december 2026) ----------
// Dit apparaat meldt zich aan in pushtrainer/<uid>. De GitHub-taak tools/push-beheer.mjs stuurt een melding als een speler of
// ouder zich aanmeldt bij een van jouw teams en jouw akkoord nodig heeft. Je krijgt alleen meldingen van de teams waar je trainer van bent.
function pushHtml(){
 const P=window.vvwPush;if(!P)return '';const k=P.kan();if(k==='uit')return '';
 const aan=P.apparaatStaatAan('pushtrainer');
 let t;
 if(k==='ios-beginscherm')t='Op een iPhone kan dit alleen als de app op je beginscherm staat: tik in Safari op Deel en kies Zet op beginscherm. Open de app daarna vanaf je beginscherm en zet de melding daar aan.';
 else if(k==='nee')t='Deze browser kan geen meldingen ontvangen. Probeer Chrome (Android) of zet de app op je beginscherm (iPhone).';
 else if(k==='geblokkeerd'&&!aan)t='Meldingen staan uit voor deze app. Zet ze aan in de instellingen van je telefoon of browser.';
 else t=aan?'Aan op dit apparaat: je krijgt een melding als een speler of ouder zich aanmeldt bij jouw team en jouw akkoord nodig heeft. Die komt meestal binnen een minuut, en ’s nachts pas na 7 uur.':'Krijg een melding op dit apparaat als een speler of ouder zich aanmeldt bij jouw team en jouw akkoord nodig heeft. Alleen van jouw eigen team(s).';
 const knop=(k==='ok'||(k==='geblokkeerd'&&aan))?'<div class="sgr"><button type="button" class="'+(aan?'':'sgo')+'" data-pt>'+(aan?'Zet uit':'Toestaan')+'</button></div>':'';
 return '<section class="bhvak" style="margin-top:14px"><h2>&#128276; Meldingen op dit apparaat</h2><p class="sgsub">'+esc(t)+'</p>'+knop+'<p class="sgsub" data-ptm></p></section>';
}
function pushKoppel(d){
 const b=d.querySelector('[data-pt]');if(!b)return;const m=d.querySelector('[data-ptm]');const zeg=x=>{if(m)m.textContent=x;};
 b.onclick=async()=>{b.disabled=true;const aan=b.textContent==='Zet uit';
  try{await window.vvwPush[aan?'apparaatUit':'apparaatAan']('pushtrainer');
   teken();
  }catch(e){b.disabled=false;zeg(e&&e.code==='geblokkeerd'?'Meldingen zijn geweigerd. Zet ze aan in de instellingen van je telefoon of browser.':e&&e.status===403?'Opslaan mag niet: alleen voor officiële trainers (en de regels voor meldingen moeten aan staan).':'Lukte niet: '+(e&&e.message||'onbekende fout'));}};
}
function ovHtml(T){
 const tel=(n,l,sub,ga,geel)=>'<button type="button" class="bhtel'+(geel&&n?' bhgeel':'')+'" data-ga="'+ga+'"><small>'+l+'</small><b>'+n+'</b><small>'+sub+'</small></button>';
 const alle=T.map(t=>({t,l:L(t).l||[],u:U(t).l||[]}));
 const wacht=[].concat(...alle.map(x=>x.l.filter(a=>a.status==='nieuw').map(a=>Object.assign({tn:x.t},a))));
 const ok=alle.reduce((n,x)=>n+x.l.filter(a=>a.status==='ok').length,0),uit=alle.reduce((n,x)=>n+x.u.length,0);
 let h='<h1 class="bhh1">Overzicht</h1><div class="bhtels">'
  +tel(wacht.length,'Spelers wachten op akkoord',wacht.length?esc([...new Set(wacht.map(a=>a.tn))].join(', ')):'niemand','spelers',1)
  +tel(ok,'Spelers met akkoord',T.length===1?esc(T[0]):T.length+' teams','spelers')
  +tel(uit,'Open uitnodigingen','voor andere trainers','trainers')+'</div>';
 h+='<section class="bhvak"><h2>Vraagt aandacht</h2>'+(wacht.length?wacht.map(a=>'<div class="bhrij" data-sp="'+esc(a.id)+'"><span><b>'+esc(a.naam||'(geen naam)')+' wil bij '+esc(a.tn)+'</b><small>'+(a.rol==='ouder'?'ouder'+(a.kind?' van '+esc(a.kind):'')+' · ':'')+esc(when(a.tijd))+'</small></span><span class="sgr"><button type="button" class="sgo" data-sa="ok">Akkoord</button><button type="button" data-sa="nee">Weigeren</button></span></div>').join('')
  :'<p class="sgsub">'+(laden?'Laden…':'Niets: geen nieuwe aanmeldingen.')+'</p>')+'</section>'
  +pushHtml()+'<p class="sgsub" style="margin-top:14px">Met akkoord ziet een speler alleen wat jij met de spelers deelt (bericht en opstelling) bij Mijn team. Spelervolgkaarten, scouting en trainingen blijven voor trainers.</p>';
 return h;
}
function spHtml(T){
 const lbl={nieuw:'Wacht op akkoord',ok:'Akkoord',nee:'Geweigerd'},cls={nieuw:'nieuw',ok:'verwerkt',nee:'afgewezen'};
 return '<h1 class="bhh1">Spelers</h1><p class="sgsub">Spelers (en bij jeugd en mini’s ook ouders) die zich bij Mijn team bij jouw team hebben aangemeld.</p>'
  +T.map(t=>{const x=L(t),l=x.l||[];
   return '<h3>'+esc(t)+' ('+l.filter(a=>a.status==='ok').length+' met akkoord)</h3>'+fout(x)
    +(l.length?'<div class="bhgrid">'+l.map(a=>'<div class="sgi" data-sp="'+esc(a.id)+'"><h3>'+esc(a.naam||'(geen naam)')+(a.rol==='ouder'?' <small>ouder'+(a.kind?' van '+esc(a.kind):'')+'</small>':'')+'<span class="pill '+cls[a.status]+'">'+esc(lbl[a.status]||a.status)+'</span></h3>'
      +'<p class="m">'+esc(when(a.tijd))+(a.door&&a.status!=='nieuw'?' · door '+esc(a.door):'')+'</p><div class="sgr">'
      +(a.status!=='ok'?'<button type="button" class="sgo" data-sa="ok">Akkoord</button>':'')+(a.status==='nieuw'?'<button type="button" data-sa="nee">Weigeren</button>':'')
      +'<button type="button" data-sa="weg">'+(a.status==='ok'?'Toegang intrekken':'Verwijderen')+'</button></div></div>').join('')+'</div>'
     :'<p class="sgsub">'+(laden?'Laden…':'Nog geen aanmeldingen.')+'</p>');}).join('');
}
function trHtml(T){
 const s=S();if(!team||!T.includes(team))team=T[0]||'';
 let h='<h1 class="bhh1">Trainers uitnodigen</h1><div class="sgi"><p class="sgsub" style="margin:0 0 8px">Maak een link voor een (assistent-)trainer van jouw team en stuur die via WhatsApp of mail. Wie de link opent en inlogt, is meteen trainer van dat team. Een link werkt 14 dagen en één keer.</p>'
  +'<div class="sgr" style="flex-wrap:wrap"><input data-un maxlength="60" placeholder="Naam (bijv. Niels)" style="width:170px">'
  +(T.length>1?'<select data-ut aria-label="Team">'+T.map(t=>'<option'+(t===team?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>':'')
  +'<button type="button" class="sgo" data-um>Maak link</button></div>';
 if(nieuw&&s)h+='<div class="sgx"><b>Link voor '+esc(nieuw.u.naam||'de trainer')+' ('+esc(nieuw.t)+')</b><p style="word-break:break-all"><small>'+esc(s.uitLink(nieuw.u.code,nieuw.t))+'</small></p><div class="sgr"><button type="button" class="sgo" data-uw="'+esc(nieuw.u.code)+'">Delen via WhatsApp</button>'+(window.vvwMail?vvwMail.knop('trainer',nieuw.u.code,nieuw.t):'')+'<button type="button" data-uk="'+esc(nieuw.u.code)+'">Kopieer link</button></div></div>';
 h+='</div>';
 T.forEach(t=>{const x=U(t),l=x.l||[];
  h+='<h3>Openstaande uitnodigingen '+esc(t)+' ('+l.length+')</h3>'+fout(x)+(l.length?l.map(u=>'<div class="bhrij"><span><b>'+esc(u.naam||'(geen naam)')+'</b><small>'+esc(when(u.tijd))+(u.door?' · door '+esc(u.door):'')+'</small></span><span class="sgr"><button type="button" data-uw="'+esc(u.code)+'">WhatsApp</button>'+(window.vvwMail?vvwMail.knop('trainer',u.code,t):'')+'<button type="button" data-uk="'+esc(u.code)+'">Kopieer</button><button type="button" data-ux="'+esc(u.code)+'" data-ut2="'+esc(t)+'">Intrekken</button></span></div>').join(''):'<p class="sgsub">Geen.</p>');});
 return h;
}
function zoekUit(code){for(const t of teams()){const u=(U(t).l||[]).find(x=>x.code===code);if(u)return {t,u};}return nieuw&&nieuw.u.code===code?nieuw:null;}
function zoekSp(id){for(const t of teams()){const a=(L(t).l||[]).find(x=>x.id===id);if(a)return {t,a};}return null;}

function teken(){
 if(!dlg||!dlg.open)return;
 const T=teams(),s=S();
 const nw=T.reduce((n,t)=>n+(L(t).l||[]).filter(a=>a.status==='nieuw').length,0);
 const TABS=[['overzicht','Overzicht',0],['spelers','Spelers',nw],['trainers','Trainers uitnodigen',0]];
 const body=!s?'<p class="err">Even geduld: de app is nog aan het laden.</p>':!T.length?'<h1 class="bhh1">Teambeheer</h1><p class="sgsub">Je bent nog niet aan een team gekoppeld. Vraag de beheerder (of een trainer van je team) om een uitnodiging.</p>'
  :tab==='spelers'?spHtml(T):tab==='trainers'?trHtml(T):ovHtml(T);
 const sc=dlg.scrollTop;
 dlg.innerHTML='<div class="sgb bhp"><div class="bhkop"><div><h2>Teambeheer</h2><small>'+esc(T.join(', ')||'geen team')+' · voor trainers</small></div><span class="sgr"><button type="button" data-rt>Vernieuwen</button><button type="button" data-x>Sluiten</button></span></div>'
  +'<nav class="bhnav" aria-label="Teambeheer">'+TABS.map(([id,nm,k])=>'<button type="button" data-f="'+id+'" class="'+(id===tab?'on':'')+'"'+(id===tab?' aria-current="page"':'')+'><span>'+esc(nm)+'</span>'+(k?'<b>'+k+'</b>':'')+'</button>').join('')+'</nav>'
  +'<main class="bhmain">'+body+'</main></div>';
 dlg.scrollTop=sc;
 const d=dlg,$=q=>d.querySelector(q),$$=q=>d.querySelectorAll(q);
 $('[data-x]').onclick=()=>d.close();
 $('[data-rt]').onclick=()=>laad();
 $$('[data-f]').forEach(b=>b.onclick=()=>{tab=b.dataset.f;teken();d.scrollTop=0;});
 pushKoppel(d);
 $$('[data-ga]').forEach(b=>b.onclick=()=>{tab=b.dataset.ga;teken();d.scrollTop=0;});
 $$('[data-sa]').forEach(b=>b.onclick=async()=>{const id=b.closest('[data-sp]').dataset.sp,a=b.dataset.sa,x=zoekSp(id);if(!x)return;
  if(a==='weg'&&b.dataset.z!=='1'){b.dataset.z='1';b.textContent='Zeker weten?';return;}
  b.disabled=true;
  try{if(a==='weg')await s.weg(id);else await s.beslis(id,a);teken();
   msg(a==='ok'?(x.a.naam||'De speler')+' ziet nu wat je met de spelers van '+x.t+' deelt':a==='nee'?'Aanmelding geweigerd':'Verwijderd');}
  catch(e){b.disabled=false;msg(e&&e.status===403?'Dat mag niet met dit account.':'Opslaan lukte niet');}});
 const ut=$('[data-ut]');if(ut)ut.onchange=()=>{team=ut.value;};
 const um=$('[data-um]');if(um)um.onclick=async()=>{const nm=$('[data-un]').value.trim(),t=ut?ut.value:team;um.disabled=true;
  try{const u=await s.nodigUit(t,nm);nieuw={t,u};teken();msg('Link gemaakt: stuur hem naar '+(nm||'de trainer'));}
  catch(e){um.disabled=false;msg(e&&e.status===403?'Uitnodigen mag niet met dit account.':'Maken lukte niet');}};
 $$('[data-uw]').forEach(b=>b.onclick=()=>{const x=zoekUit(b.dataset.uw);if(x)try{window.open('https://wa.me/?text='+encodeURIComponent(s.uitTekst(x.t,x.u)),'_blank','noopener');}catch(e){}});
 $$('[data-uk]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(s.uitLink(b.dataset.uk,(zoekUit(b.dataset.uk)||{}).t));msg('Link gekopieerd');}catch(e){msg('Kopiëren lukte niet');}});
 $$('[data-ux]').forEach(b=>b.onclick=async()=>{if(b.dataset.z!=='1'){b.dataset.z='1';b.textContent='Zeker weten?';return;}
  try{await s.trekIn(b.dataset.ut2,b.dataset.ux);if(nieuw&&nieuw.u.code===b.dataset.ux)nieuw=null;teken();msg('Uitnodiging ingetrokken');}catch(e){msg('Intrekken lukte niet');}});
}
// openen vanuit het menu (nl.js): de beheerder krijgt de grote beheerpagina, een trainer deze
window.vvwTeamBeheer=(t)=>{const d=box();tab=t==='spelers'?'spelers':'overzicht';nieuw=null;if(!d.open){d.showModal?d.showModal():d.setAttribute('open','');}teken();laad();};
// melding aangetikt: #teambeheer opent Teambeheer (alleen voor trainers met een team)
const hashOpen=()=>{if(location.hash==='#teambeheer'&&teams().length){history.replaceState(null,'',location.pathname+location.search);window.vvwTeamBeheer();}};
window.addEventListener('hashchange',hashOpen);setTimeout(hashOpen,2500);
// Home (1.60, blok Wacht op jou): aanmeldingen die op deze trainer wachten, elke 5 minuten bijgewerkt zolang de app zichtbaar is,
// en meteen als een lijst verandert (akkoord, weigeren, Teambeheer openen) of na een besluit in Beheer (vvwTrainerActies)
let tBezig=false,tNog=false,tLaatst=0,tStand=null;
function zetActies(){
 const w=[].concat(...teams().map(t=>(L(t).l||[]).filter(a=>a.status==='nieuw').map(a=>({tn:t,id:a.id}))));
 const st=w.map(a=>a.id).sort().join();if(st===tStand)return;
 const eerst=tStand===null;tStand=st;
 const ac=w.length?[{t:w.length+(w.length===1?' aanmelding wacht':' aanmeldingen wachten')+' op jouw akkoord',s:[...new Set(w.map(a=>a.tn))].slice(0,3).join(', '),n:w.length,ga:'spelers'}]:[];
 (window.vvwActies=window.vvwActies||{}).trainer=ac;window.dispatchEvent(new Event('vvwacties'));
 if(!eerst&&window.vvwBeheerBadge)vvwBeheerBadge(); // ook beheerder: diens eigen telling klopt dan ook weer
}
async function telOpen(){
 const s=S(),T=teams();if(!s||!T.length||(LS('vvw.rol')||'')==='')return;if(tBezig){tNog=true;return;}tBezig=true;tLaatst=Date.now();
 try{await Promise.all(T.map(t=>s.laadLijst(t).catch(()=>{})));
  zetActies();
 }catch(e){}finally{tBezig=false;if(tNog){tNog=false;telOpen();}}
}
window.vvwTrainerActies=telOpen;
setTimeout(telOpen,4000);setInterval(()=>{if(!document.hidden)telOpen();},300000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-tLaatst>300000)telOpen();});
// lijsten van spelers.js veranderen (akkoord, intrekken): opnieuw tekenen als het venster openstaat
const oud=window.mijnVerversen;
window.mijnVerversen=function(){try{if(oud)oud.apply(this,arguments);}catch(e){}try{if(tStand!==null&&!tBezig)zetActies();}catch(e){}try{if(dlg&&dlg.open)teken();}catch(e){}};
})();
