// leerlijn.js – knop "Leerlijn" op de homepagina (december 2026).
// Per niveau (CMV 1-6, C-, B-, A-jeugd en senioren) wat spelers moeten leren, in eigen woorden samengevat uit
// de Nevobo-handleiding "Opstellen technisch beleid" (vaardigheidskaarten niveau 1-11), de Skills Matrix van
// Volleyball Canada (fases van leren) en de FIVB Coaches Manual Level I. Met per niveau een spelervolgkaart om te
// invullen en bewaren (op het apparaat, en ingelogd ook in het eigen account), of leeg printen.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
// fase van leren (vrij naar Volleyball Canada): aanleren, eerste beheersing, stabiel beheersen, verfijnen
const FASE={a:'Aanleren',b:'Eerste beheersing',c:'Stabiel beheersen',d:'Verfijnen'};
// De teksten per niveau staan niet in de openbare code maar in Firestore (leerlijn/inhoud, veld n = JSON-tekst).
// Alleen officiële trainers en de beheerder mogen ze lezen (tools/firestore.rules). Na het laden blijft een kopie op het
// apparaat (vvw.leerlijn), zodat de Leerlijn ook in de zaal zonder internet open gaat; bij uitloggen wordt die gewist.
const NK='vvw.leerlijn';
// CMV niveau 6 bestaat niet bij VV Woudenberg (mini's alleen level 1 t/m 5): nooit tonen, oude verwijzingen gaan naar CMV 5
const zonder6=a=>a.filter(x=>x&&x.id!=='cmv6'),niv6=k=>k&&k.niv==='cmv6'?Object.assign({},k,{niv:'cmv5'}):k;
let N=(()=>{try{const a=JSON.parse(localStorage.getItem(NK)||'[]');return Array.isArray(a)?zonder6(a):[];}catch(e){return [];}})();
let nStatus=N.length?'':'laden';
async function laadN(){
 const F=window.vvwFire;if(!F){if(!N.length)nStatus='fout';return;}
 try{const d=await F.lees('leerlijn','inhoud');const a=zonder6(JSON.parse(d&&d.fields&&d.fields.n?d.fields.n.stringValue:'[]'));
  if(Array.isArray(a)&&a.length){const nieuw=JSON.stringify(a)!==JSON.stringify(N);N=a;nStatus='';try{localStorage.setItem(NK,JSON.stringify(a));}catch(e){}if(nieuw&&zichtbaar)teken();}
  else if(!N.length)nStatus='leeg';
 }catch(e){if(e&&(e.status===401||e.status===403)){N=[];try{localStorage.removeItem(NK);}catch(x){}nStatus='geen';}else if(!N.length)nStatus='fout';}
 if(zichtbaar&&!N.length)teken();
}
window.leerlijnWis=()=>{N=[];nStatus='laden';try{localStorage.removeItem(NK);}catch(e){}};
const MEET=['Zoveel van de 10 (start bijv. bij 4 van de 10, doel 8 van de 10)','Zoveel in 2 minuten','De langste reeks zonder fout','Wie het eerst X goede heeft, tegen een andere groep'];
let cur=null;
function css(){
 if($('llCss'))return;const s=document.createElement('style');s.id='llCss';
 s.textContent='.ll h2{margin:0 0 6px;font-size:19px}.ll .ll-niv{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}'
 +'.ll .ll-niv button{padding:7px 10px;border-radius:10px;border:1px solid var(--line,#cbd5e1);background:var(--card,#fff);color:inherit;font:600 14px inherit;cursor:pointer}'
 +'.ll .ll-niv button.on{background:var(--accent,#ffd100);color:#111;border-color:transparent}'
 +'.ll .ll-kop{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.ll .ll-kop span{font-size:14px;padding:3px 8px;border-radius:999px;background:rgba(127,127,127,.15)}'
 +'.ll .ll-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.ll .ll-g section{border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:10px 12px}'
 +'.ll .ll-g h3{margin:0 0 4px;font-size:15px}.ll ul{margin:4px 0;padding-left:18px}.ll li{margin:2px 0}'
 +'.ll .ll-knop{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.ll .ll-knop button{padding:9px 12px;border-radius:10px;border:0;background:var(--accent,#ffd100);color:#111;font-weight:700;cursor:pointer}'
 +'.ll table{width:100%;border-collapse:collapse;font-size:14px}.ll th,.ll td{border:1px solid rgba(127,127,127,.45);padding:4px 6px;text-align:left}.ll td.c{width:30px}'
 +'.ll .ll-kaart{display:none}.ll .note{font-size:14px;opacity:.8}'
 +'.ll .ll-knop button.ll-2{background:rgba(127,127,127,.18);color:inherit}'
 +'.ll .ll-form{border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:10px 12px;margin:8px 0}'
 +'.ll .ll-velden{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:8px}'
 +'.ll label{display:flex;flex-direction:column;font-size:14px;gap:3px}.ll input,.ll textarea{font:inherit;padding:7px 8px;border-radius:8px;border:1px solid rgba(127,127,127,.5);background:var(--card,#fff);color:inherit}'
 +'.ll .ll-rij{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;padding:7px 0;border-top:1px solid rgba(127,127,127,.2)}.ll .ll-rij small{opacity:.7}'
 +'.ll .ll-o{grid-column:1/-1;font-size:14px;padding:5px 8px}'
 +'.ll .ll-sc{display:flex;gap:4px}.ll .ll-sc button{min-width:38px;padding:7px 0;border-radius:8px;border:1px solid rgba(127,127,127,.45);background:var(--card,#fff);color:inherit;font-weight:700;cursor:pointer}'
 +'.ll .ll-sc button.on{background:var(--accent,#ffd100);color:#111;border-color:transparent}'
 +'.ll .ll-opm{margin-top:8px}.ll .ll-sp{margin:6px 0}.ll .ll-sp summary{cursor:pointer;padding:4px 0}'
 +'.ll .ll-terug{margin:0 0 6px;padding:6px 12px;border-radius:999px;font-weight:600}'
 +'.ll .ll-mini{margin-left:6px;padding:3px 8px;border-radius:7px;border:1px solid rgba(127,127,127,.45);background:none;color:inherit;font-size:12px;cursor:pointer}'
 +'.ll .ll-vg{border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:10px 12px;margin:8px 0}.ll .ll-vgw{overflow-x:auto}'
 +'.ll .ll-vg td.s,.ll .ll-vg th.s{text-align:center;white-space:nowrap;width:52px}.ll .ll-vg tr.g td{background:rgba(127,127,127,.12);font-weight:700}'
 +'.ll .ll-up{color:#15803d;font-weight:800}.ll .ll-dn{color:#dc2626;font-weight:800}.ll .ll-eq{opacity:.55}'
 +'.ll .ll-chip{display:inline-block;margin:2px 4px 2px 0;padding:4px 9px;border-radius:999px;border:1px solid rgba(127,127,127,.45);background:none;color:inherit;font-size:14px;cursor:pointer}.ll .ll-chip.on{background:var(--accent,#ffd100);color:#111;border-color:transparent}'
 +'.ll .ll-sam{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ll .ll-sam span{font-size:14px;padding:3px 9px;border-radius:999px;background:rgba(127,127,127,.15)}'
 +'@media (max-width:560px){.ll .ll-rij{grid-template-columns:1fr}.ll .ll-sc button{flex:1}}'
 +'@media print{body.ll-print>*{display:none!important}body.ll-print .ll-kaartprint{display:block!important;color:#000;background:#fff}'
 +'.ll-kaartprint table{width:100%;border-collapse:collapse;font:12px sans-serif}.ll-kaartprint th,.ll-kaartprint td{border:1px solid #444;padding:4px 6px;text-align:left}.ll-kaartprint td.c{width:28px}'
 +'.ll-kaartprint td.s,.ll-kaartprint th.s{text-align:center;width:52px}.ll-kaartprint tr.g td{background:#eee;font-weight:700}}';
 document.head.appendChild(s);
}
const SC=['++','+','0','-','--'];
const rijen=n=>{const r=[];n.g.forEach(([t,a])=>a.forEach(x=>r.push([t,x])));return r;};
const sleutel=(t,x)=>t+'|'+x;
function kaartHtml(n,k){
 k=k||{s:{},o:{}};
 const v=x=>esc(x||'');
 return '<h2>Spelervolgkaart '+esc(n.naam)+'</h2><table><tr><th style="width:12%">Voornaam</th><td style="width:38%">'+v(k.naam)+'</td><th style="width:12%">Team</th><td>'+v(k.team)+'</td></tr><tr><th>Datum</th><td>'+v(k.datum)+'</td><th>Trainer</th><td>'+v(k.trainer)+'</td></tr></table><br>'
  +'<table><tr><th>Onderdeel</th><th>Wat</th>'+SC.map(c=>'<th>'+c+'</th>').join('')+'<th>Opmerking</th></tr>'
  +rijen(n).map(([t,x])=>{const q=sleutel(t,x);return '<tr><td>'+esc(t)+'</td><td>'+esc(x)+'</td>'+SC.map(c=>'<td class="c">'+(k.s[q]===c?'&#10006;':'')+'</td>').join('')+'<td style="width:22%">'+v(k.o[q])+'</td></tr>';}).join('')
  +'</table>'+(k.opm?'<p><b>Opmerking:</b> '+v(k.opm)+'</p>':'')+'<p style="font-size:12px">++ prima · + goed · 0 voldoende · - aandachtspunt · -- nog onvoldoende</p>';
}

// ---------- spelervolgkaarten online invullen en bewaren ----------
// Op dit apparaat: localStorage vvw.spelervolg. Ingelogd (Google of e-mail, zie account.js): ook in Firestore,
// één eigen document spelervolg/<uid> met de velden kaarten (JSON-tekst) en tijd. Alleen de trainer zelf kan het lezen
// (regel in tools/firestore.rules). Per kaart alleen voornaam, team, datum, trainer, niveau en de beoordelingen.
const VK='vvw.spelervolg',COL='spelervolg',MAXK=400;
const lees=()=>{try{const a=JSON.parse(localStorage.getItem(VK)||'[]');return Array.isArray(a)?a.map(niv6):[];}catch(e){return [];}};
const zet=a=>{try{localStorage.setItem(VK,JSON.stringify(a));}catch(e){}try{if(window.mijnVerversen)window.mijnVerversen();}catch(e){}try{if(window.vvwTeam)vvwTeam.wijzig();}catch(e){}};
let K=lees(),edit=null,uid=null,status='',vulOpen=false,voor=null,vanTeam=false;const openSp=new Set();
const vandaag=()=>new Date().toISOString().slice(0,10);
const nlDatum=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?m[3]+'-'+m[2]+'-'+m[1]:(d||'');};
// bewaartermijn: kaarten van dit en het vorige seizoen (seizoen begint 1 augustus) blijven staan; oudere worden
// automatisch gewist, op het apparaat en (bij de volgende keer online) ook in het account.
function bewaarVanaf(){const d=new Date(),j=d.getFullYear()-(d.getMonth()>=7?1:2);return j+'-08-01';}
const teOud=k=>!!(k&&k.datum&&/^\d{4}-\d\d-\d\d$/.test(k.datum)&&k.datum<bewaarVanaf());
function samen(a,b){const m={};[...a,...b].forEach(k=>{if(k&&k.id&&(!m[k.id]||(k.t||0)>(m[k.id].t||0)))m[k.id]=k;});
 return Object.values(m).filter(k=>!k.weg&&!teOud(k)).sort((x,y)=>(y.t||0)-(x.t||0)).slice(0,MAXK);}
async function online(){
 const F=window.vvwFire;if(!F){uid=null;return;}
 try{const u=await F.user();uid=u?u.uid:null;if(!uid)return;
  const d=await F.lees(COL,uid);let L=[];try{L=d&&d.fields&&d.fields.kaarten?JSON.parse(d.fields.kaarten.stringValue):[];}catch(e){L=[];}
  const voor=JSON.stringify(K);K=samen(Array.isArray(L)?L:[],K);zet(K);
  if(JSON.stringify(K)!==JSON.stringify(L))await bewaarOnline();
  if(voor!==JSON.stringify(K))teken();
 }catch(e){status=e&&e.status===403?'Online bewaren van spelervolgkaarten staat nog niet aan; ze staan wel op dit apparaat.':'Online ophalen lukt nu niet; de kaarten op dit apparaat werken gewoon.';}
}
async function bewaarOnline(){
 const F=window.vvwFire;if(!F||!uid)return;
 try{await F.schrijf(COL,uid,{kaarten:{stringValue:JSON.stringify(K)},tijd:{timestampValue:new Date().toISOString()}});status='';return true;}
 catch(e){status='Online bewaren lukt nu niet; de kaart staat wel op dit apparaat.';return false;}
}
function trainerNaam(){try{return localStorage.getItem('vvw.account.naam')||localStorage.getItem('vvw.spelervolg.trainer')||'';}catch(e){return '';}}
function formHtml(n){
 const k=edit||Object.assign({naam:'',team:'',datum:vandaag(),trainer:trainerNaam(),s:{},o:{},opm:''},voor||{});
 const r=rijen(n);
 return '<div class="ll-form"><div class="ll-velden">'
  +'<label>Voornaam<input id="llNaam" maxlength="40" autocomplete="off" value="'+esc(k.naam)+'"></label>'
  +'<label>Team<input id="llTeam" maxlength="40" value="'+esc(k.team)+'"></label>'
  +'<label>Datum<input id="llDatum" type="date" value="'+esc(k.datum)+'"></label>'
  +'<label>Trainer<input id="llTrainer" maxlength="40" value="'+esc(k.trainer)+'"></label></div>'
  +r.map(([t,x],i)=>{const q=sleutel(t,x);return '<div class="ll-rij"><div><small>'+esc(t)+'</small><br>'+esc(x)+'</div><div class="ll-sc" role="radiogroup" aria-label="'+esc(x)+'">'
   +SC.map(c=>'<button type="button" data-r="'+i+'" data-c="'+c+'" aria-pressed="'+(k.s[q]===c)+'" class="'+(k.s[q]===c?'on':'')+'">'+c+'</button>').join('')
   +'</div><input class="ll-o" data-o="'+i+'" maxlength="200" placeholder="Opmerking (mag leeg)" value="'+esc(k.o[q]||'')+'"></div>';}).join('')
  +'<label class="ll-opm">Algemene opmerking<textarea id="llOpm" maxlength="1000" rows="2">'+esc(k.opm||'')+'</textarea></label>'
  +'<div class="ll-knop"><button type="button" data-a="bewaar">'+(edit?'Wijzigingen bewaren':'Kaart bewaren')+'</button><button type="button" data-a="annuleer" class="ll-2">Annuleren</button></div></div>';
}
function lijstHtml(){
 if(!K.length)return '<p class="note">Nog geen kaarten bewaard.</p>';
 const per={};K.forEach(k=>{const s=(k.naam||'?')+' · '+(k.team||'zonder team');(per[s]=per[s]||[]).push(k);});
 return Object.keys(per).sort((a,b)=>a.localeCompare(b,'nl')).map(s=>'<details class="ll-sp" data-sp="'+esc(s)+'"'+(openSp.has(s)?' open':'')+'><summary><b>'+esc(s)+'</b> <span class="note">('+per[s].length+(per[s].length===1?' kaart':' kaarten')+')</span>'+(per[s].length>1?' <button type="button" class="ll-mini" data-vg="'+esc(s)+'">Vergelijken</button>':'')+' <button type="button" class="ll-mini" data-uit="'+esc(s)+'" title="Bestand met de kaarten van deze speler, voor een nieuwe trainer">Overdragen</button></summary><ul>'
  +per[s].sort((a,b)=>(b.datum||'').localeCompare(a.datum||'')).map(k=>{const nv=N.find(x=>x.id===k.niv);return '<li>'+esc(nlDatum(k.datum))+' · '+esc(nv?nv.kort:k.niv)+(k.trainer?' · '+esc(k.trainer):'')
   +' <button type="button" class="ll-mini" data-k="open" data-id="'+esc(k.id)+'">Openen</button><button type="button" class="ll-mini" data-k="print" data-id="'+esc(k.id)+'">Printen</button><button type="button" class="ll-mini" data-k="wis" data-id="'+esc(k.id)+'">Verwijderen</button></li>';}).join('')+'</ul></details>').join('');
}
function verzamel(n){
 const r=rijen(n),k=edit?Object.assign({},edit):{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),niv:n.id};
 k.naam=$('llNaam').value.trim().slice(0,40);k.team=$('llTeam').value.trim().slice(0,40);k.datum=$('llDatum').value||vandaag();k.trainer=$('llTrainer').value.trim().slice(0,40);
 k.s={};k.o={};document.querySelectorAll('.ll-sc button.on').forEach(b=>{const[t,x]=r[+b.dataset.r];k.s[sleutel(t,x)]=b.dataset.c;});
 document.querySelectorAll('.ll-o').forEach(i=>{const v=i.value.trim();if(v){const[t,x]=r[+i.dataset.o];k.o[sleutel(t,x)]=v.slice(0,200);}});
 k.opm=$('llOpm').value.trim().slice(0,1000);k.t=Date.now();return k;
}
// ---------- kaarten van dezelfde speler naast elkaar (vooruitgang) ----------
// Per speler (voornaam · team) kies je welke kaarten je naast elkaar legt, standaard die van het laatste seizoen (vanaf 1 augustus).
// De laatste kolom vergelijkt de eerste en de laatste gekozen kaart: ▲ beter, ▼ minder, = gelijk.
const WAARDE={'++':2,'+':1,'0':0,'-':-1,'--':-2};
const spSleutel=k=>(k.naam||'?')+' · '+(k.team||'zonder team');
const seizoen=d=>{const m=/^(\d{4})-(\d\d)/.exec(d||'');if(!m)return '';const j=+m[1];return +m[2]>=8?j+'-'+(j+1):(j-1)+'-'+j;};
let vg=null; // {sp, ids:Set}
function vgStart(sp){
 const L=K.filter(k=>spSleutel(k)===sp).sort((a,b)=>(a.datum||'').localeCompare(b.datum||''));
 const sz=seizoen(L.length?L[L.length-1].datum:'');let kies=L.filter(k=>seizoen(k.datum)===sz).slice(-4);if(kies.length<2)kies=L.slice(-2);
 vg={sp,ids:new Set(kies.map(k=>k.id))};
}
function vgData(){
 if(!vg)return null;
 const alle=K.filter(k=>spSleutel(k)===vg.sp).sort((a,b)=>(a.datum||'').localeCompare(b.datum||'')||(a.t||0)-(b.t||0));
 const L=alle.filter(k=>vg.ids.has(k.id));
 // rijen: onderdelen van de niveaus van de gekozen kaarten (nieuwste niveau eerst), plus losse beoordelingen die er niet in staan
 const R=[],gezien=new Set();
 [...L].reverse().forEach(k=>{const nv=N.find(x=>x.id===k.niv);if(nv)rijen(nv).forEach(([t,x])=>{const q=sleutel(t,x);if(!gezien.has(q)){gezien.add(q);R.push([t,x]);}});});
 L.forEach(k=>Object.keys(k.s||{}).forEach(q=>{if(!gezien.has(q)){gezien.add(q);const i=q.indexOf('|');R.push([q.slice(0,i),q.slice(i+1)]);}}));
 const rij=R.filter(([t,x])=>L.some(k=>k.s&&k.s[sleutel(t,x)]));
 let op=0,af=0,gl=0;
 const trend=q=>{const w=L.map(k=>k.s&&k.s[q]).filter(v=>v in WAARDE);if(w.length<2)return '';const d=WAARDE[w[w.length-1]]-WAARDE[w[0]];
  if(d>0){op++;return 'up';}if(d<0){af++;return 'dn';}gl++;return 'eq';};
 const T=rij.map(([t,x])=>trend(sleutel(t,x)));
 return {alle,L,rij,T,op,af,gl};
}
const PIJL={up:'<span class="ll-up" title="Beter">&#9650;</span>',dn:'<span class="ll-dn" title="Minder">&#9660;</span>',eq:'<span class="ll-eq" title="Gelijk">=</span>'};
function vgTabel(d){
 let h='<table><tr><th>Wat</th>'+d.L.map(k=>{const nv=N.find(x=>x.id===k.niv);return '<th class="s">'+esc(nlDatum(k.datum))+'<br><small>'+esc(nv?nv.kort:k.niv||'')+'</small></th>';}).join('')+'<th class="s">Verschil</th></tr>';
 let gr='';
 d.rij.forEach(([t,x],i)=>{const q=sleutel(t,x);if(t!==gr){gr=t;h+='<tr class="g"><td colspan="'+(d.L.length+2)+'">'+esc(t)+'</td></tr>';}
  h+='<tr><td>'+esc(x)+'</td>'+d.L.map(k=>'<td class="s">'+esc((k.s&&k.s[q])||'')+'</td>').join('')+'<td class="s">'+(PIJL[d.T[i]]||'')+'</td></tr>';});
 return h+'</table>';
}
function vgHtml(){
 const d=vgData();if(!d)return '';
 let h='<div class="ll-vg" id="llVg"><h3 style="margin-top:0">Vooruitgang: '+esc(vg.sp)+'</h3>'
  +'<p class="note">Kies de kaarten die je naast elkaar wilt leggen (oudste links). Het verschil vergelijkt de eerste met de laatste gekozen kaart.</p>'
  +'<div>'+d.alle.map(k=>'<button type="button" class="ll-chip'+(vg.ids.has(k.id)?' on':'')+'" data-vgk="'+esc(k.id)+'" aria-pressed="'+vg.ids.has(k.id)+'">'+esc(nlDatum(k.datum))+'</button>').join('')+'</div>';
 if(d.L.length<2)h+='<p class="note">Kies minstens twee kaarten.</p>';
 else h+='<div class="ll-sam"><span>'+PIJL.up+' beter op '+d.op+'</span><span>'+PIJL.dn+' minder op '+d.af+'</span><span>'+PIJL.eq+' gelijk op '+d.gl+'</span></div>'
  +'<div class="ll-vgw">'+vgTabel(d)+'</div>';
 return h+'<div class="ll-knop noprint">'+(d.L.length>=2?'<button type="button" data-a="vgprint">Printen</button>':'')+'<button type="button" class="ll-2" data-a="vgsluit">Sluiten</button></div></div>';
}
function volgHtml(n){
 return '<h3>Spelervolgkaart</h3><p class="note">Vul de kaart per speler in op je telefoon of computer, of print een lege kaart. Bewaard wordt alleen de voornaam, het team, de datum, de trainer en de beoordelingen. '
  +(uid?'&#9729; Je bent ingelogd: je kaarten staan ook in je eigen account en alleen jij kunt ze zien, op elk apparaat waar je inlogt.':'Je bent niet ingelogd: de kaarten blijven alleen op dit apparaat. Log in op Home bij "Mijn account" (Google of e-mail) om ze op al je apparaten te hebben.')+'</p>'
  +(status?'<p class="note" style="color:#b45309">'+esc(status)+'</p>':'')
  +(vulOpen?formHtml(n):'<div class="ll-knop noprint"><button type="button" data-a="vul">Nieuwe kaart invullen ('+esc(n.kort)+')</button><button type="button" data-a="kaart" class="ll-2">Lege kaart printen</button></div>')
  +'<h3>Bewaarde kaarten</h3>'+vgHtml()+lijstHtml()
  +'<div class="ll-knop noprint">'+(K.length?'<button type="button" class="ll-2" data-a="uitalles">Alle kaarten overdragen</button>':'')
  +'<button type="button" class="ll-2" data-a="inlezen">Kaarten inlezen</button><input type="file" id="llIn" accept=".json,application/json" hidden></div>'
  +'<details class="ll-priv"><summary><b>Privacy en bewaren</b></summary>'
  +'<p class="note">De kaarten gaan over kinderen en jongeren. Daarom bewaart de app zo weinig mogelijk:</p><ul class="note">'
  +'<li><b>Wat:</b> alleen voornaam, team, datum, trainer, de beoordelingen en je opmerking. Geen achternaam, geboortedatum of contactgegevens; schrijf die ook niet in de opmerking.</li>'
  +'<li><b>Wie ziet het:</b> alleen jij. Op dit apparaat, en als je bent ingelogd in je eigen account. De beheerder en andere trainers kunnen je kaarten niet zien.</li>'
  +'<li><b>Hoe lang:</b> kaarten van dit en het vorige seizoen (vanaf '+esc(nlDatum(bewaarVanaf()))+'). Oudere kaarten worden automatisch gewist.</li>'
  +'<li><b>Wissen:</b> per kaart met Verwijderen, of alles online via Home &gt; Mijn account &gt; Mijn online gegevens wissen.</li>'
  +'<li><b>Overdragen:</b> gaat een speler naar een andere trainer? Kies Overdragen bij de speler en stuur het bestand alleen naar die trainer, niet in een groepsapp. De nieuwe trainer kiest Kaarten inlezen. Bespreek de kaart gerust met de speler of de ouders.</li>'
  +'</ul></details>';
}
// overdragen: kaarten als bestand (alleen wat ook op de kaart staat) en inlezen bij een andere trainer
function downloadKaarten(L,naam){
 const blob=new Blob([JSON.stringify({soort:'vvw-spelervolg',versie:1,kaarten:L})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='spelervolg-'+(naam||'kaarten').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.json';
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
}
const SCW=new Set(['++','+','0','-','--']);
function schoon(k){
 if(!k||typeof k!=='object'||typeof k.id!=='string'||!/^[\w-]{1,40}$/.test(k.id))return null;
 const t=(v,n)=>String(v==null?'':v).slice(0,n),o={id:k.id,niv:t(k.niv,20),naam:t(k.naam,40),team:t(k.team,40),datum:/^\d{4}-\d\d-\d\d$/.test(k.datum||'')?k.datum:vandaag(),trainer:t(k.trainer,40),s:{},o:{},opm:t(k.opm,1000),t:+k.t||Date.now()};
 if(k.s&&typeof k.s==='object')Object.keys(k.s).slice(0,200).forEach(q=>{if(SCW.has(k.s[q]))o.s[t(q,300)]=k.s[q];});
 if(k.o&&typeof k.o==='object')Object.keys(k.o).slice(0,200).forEach(q=>{o.o[t(q,300)]=t(k.o[q],200);});
 return o.naam?o:null;
}
async function inlezen(f){
 let L=[];try{const j=JSON.parse(await f.text());L=(j&&j.soort==='vvw-spelervolg'&&Array.isArray(j.kaarten)?j.kaarten:[]).map(schoon).filter(Boolean);}catch(e){L=[];}
 if(!L.length){status='Dit bestand bevat geen spelervolgkaarten.';teken();return;}
 const voor=K.length;K=samen(K,L);zet(K);const n=K.length-voor;
 status='';teken();try{if(typeof toast==='function')toast(n>0?n+(n===1?' kaart ingelezen':' kaarten ingelezen'):'Deze kaarten stonden er al (of zijn ouder dan de bewaartermijn)');}catch(e){}
 if(uid)await bewaarOnline();
}
function koppel(v,n){
 const q=s=>v.querySelector(s);
 if(q('[data-a="kaart"]'))q('[data-a="kaart"]').onclick=()=>print(n);
 if(q('[data-a="vul"]'))q('[data-a="vul"]').onclick=()=>{edit=null;voor=null;vulOpen=true;teken();const f=q('#llNaam')||$('llNaam');if(f)f.focus();};
 if($('llNaam')){
  v.querySelectorAll('.ll-sc button').forEach(b=>b.onclick=()=>{const on=!b.classList.contains('on');b.parentNode.querySelectorAll('button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});if(on){b.classList.add('on');b.setAttribute('aria-pressed','true');}});
  q('[data-a="annuleer"]').onclick=()=>{edit=null;vulOpen=false;voor=null;if(vanTeam){vanTeam=false;setView('mijn');scrollTo(0,0);}else teken();};
  q('[data-a="bewaar"]').onclick=async()=>{
   if(!$('llNaam').value.trim()){$('llNaam').focus();$('llNaam').placeholder='Vul een voornaam in';return;}
   const k=verzamel(n);try{localStorage.setItem('vvw.spelervolg.trainer',k.trainer);}catch(e){}
   K=samen(K.filter(x=>x.id!==k.id),[k]);zet(K);edit=k; // het formulier blijft even staan, zodat je Opgeslagen op de knop ziet
   await VVW.opslaan('.ll-knop [data-a="bewaar"]',async()=>uid?bewaarOnline():true);await VVW.wacht(900);
   if(edit!==k){teken();return;} // intussen geannuleerd of een andere kaart geopend
   edit=null;vulOpen=false;voor=null;
   if(vanTeam){vanTeam=false;try{if(typeof toast==='function')toast('Kaart bewaard');}catch(e){}setView('mijn');scrollTo(0,0);}else teken();};
 }
 v.querySelectorAll('[data-vg]').forEach(b=>b.onclick=e=>{e.preventDefault();vgStart(b.dataset.vg);teken();const x=$('llVg');if(x&&x.scrollIntoView)x.scrollIntoView({block:'start'});});
 v.querySelectorAll('[data-vgk]').forEach(b=>b.onclick=()=>{const id=b.dataset.vgk;vg.ids.has(id)?vg.ids.delete(id):vg.ids.add(id);teken();});
 if(q('[data-a="vgsluit"]'))q('[data-a="vgsluit"]').onclick=()=>{vg=null;teken();};
 if(q('[data-a="vgprint"]'))q('[data-a="vgprint"]').onclick=()=>{const d=vgData();printHtml('<h2>Vooruitgang '+esc(vg.sp)+'</h2>'+vgTabel(d)+'<p style="font-size:12px">++ prima · + goed · 0 voldoende · - aandachtspunt · -- nog onvoldoende · &#9650; beter · &#9660; minder · = gelijk (eerste t.o.v. laatste kaart)</p>');};
 v.querySelectorAll('[data-uit]').forEach(b=>b.onclick=e=>{e.preventDefault();const L=K.filter(k=>spSleutel(k)===b.dataset.uit);if(L.length)downloadKaarten(L,b.dataset.uit);});
 if(q('[data-a="uitalles"]'))q('[data-a="uitalles"]').onclick=()=>downloadKaarten(K,'alle-kaarten');
 if(q('[data-a="inlezen"]'))q('[data-a="inlezen"]').onclick=()=>{const i=$('llIn');if(i){i.value='';i.click();}};
 if($('llIn'))$('llIn').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)inlezen(f);};
 v.querySelectorAll('details[data-sp]').forEach(d=>d.ontoggle=()=>{d.open?openSp.add(d.dataset.sp):openSp.delete(d.dataset.sp);});
 v.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{
  const k=K.find(x=>x.id===b.dataset.id);if(!k)return;const nv=N.find(x=>x.id===k.niv)||n;
  if(b.dataset.k==='open'){edit=k;vulOpen=true;cur=nv.id;teken();const f=$('llNaam');if(f&&f.scrollIntoView)f.scrollIntoView({block:'center'});}
  else if(b.dataset.k==='print')print(nv,k);
  else if(b.dataset.k==='wis'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Zeker weten?';return;}
   K=K.filter(x=>x.id!==k.id);try{if(window.vvwTeam)vvwTeam.kaartWeg(k);}catch(e){}zet(K);if(edit&&edit.id===k.id){edit=null;vulOpen=false;}if(vg)vg.ids.delete(k.id);teken();if(uid){await bewaarOnline();}}
 });
}
function teken(){
 const v=$('v_leerlijn');if(!v)return;css();
 if(!N.length){v.innerHTML='<div class="ll"><h2>Leerlijn</h2><div class="card"><p>'+({laden:'De Leerlijn wordt geladen&hellip;',leeg:'De Leerlijn staat nog niet online. De beheerder zet hem klaar.',geen:'Je hebt (nog) geen toegang tot de Leerlijn. Vraag de beheerder je als officiële trainer aan te wijzen.'}[nStatus]||'De Leerlijn laden lukt nu niet. Controleer je internet en probeer het opnieuw.')+'</p></div></div>';return;}
 const n=N.find(x=>x.id===cur)||N[0];cur=n.id;
 const ni=N.indexOf(n),fi='abcd'.indexOf(n.fase);
 const veld=String(n.veld||'').replace(/^Veld\s*/i,'');
 v.innerHTML='<div class="ll">'+(vanTeam?'<button type="button" class="ll-terug noprint" data-a="mijn">&#8249; Terug naar Mijn team</button>':'')
  +'<div class="ll-held"><div class="ll-lbl">Leerlijn &middot; niveau '+(ni+1)+' van '+N.length+'</div><h2 class="ll-tt">Wat leren spelers op<br><em>'+esc(n.naam)+'?</em></h2>'
  +'<p class="note">Kies een niveau. Samengevat in eigen woorden uit de Nevobo-handleiding voor technisch beleid, de Skills Matrix van Volleyball Canada en de FIVB Coaches Manual.</p></div>'
  +'<div class="ll-niv" role="tablist" aria-label="Niveau">'+N.map((x,i)=>'<button type="button" role="tab" data-ll="'+x.id+'" aria-selected="'+(x.id===n.id)+'" class="'+(x.id===n.id?'on':i<ni?'af':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+esc(x.kort)+'</button>').join('')+'</div>'
  +'<div class="ll-stats"><div class="ll-st"><span>Leeftijd</span><b>'+esc(n.lft)+'</b></div><div class="ll-st"><span>Veld</span><b>'+esc(veld)+'</b></div>'
  +'<div class="ll-st" title="Fase van leren"><span>Fase van leren</span><b>'+FASE[n.fase]+'</b><i class="ll-fase" aria-hidden="true">'+[0,1,2,3].map(i=>'<u'+(i<=fi?' class="on"':'')+'></u>').join('')+'</i></div></div>'
  +'<div class="ll-doel"><span>Hoofddoel</span><p>'+esc(n.doel)+'</p></div>'
  +'<div class="ll-g">'+n.g.map(([t,a],i)=>'<section><div class="ll-gh"><b>'+String(i+1).padStart(2,'0')+'</b><h3>'+esc(t)+'</h3></div><ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>').join('')+'</div>'
  +'<div class="ll-duo">'+(n.tips&&n.tips.length?'<section class="ll-blok ll-tips"><h3>Tips voor de trainer</h3><ul>'+n.tips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
  +'<div class="ll-knop noprint"><button type="button" data-a="oef">'+(n.mini?'Mini-oefeningen level '+n.mini:'Trainingen jeugd & senioren')+' &rsaquo;</button></div></section>':'<div class="ll-knop noprint"><button type="button" data-a="oef">'+(n.mini?'Mini-oefeningen level '+n.mini:'Trainingen jeugd & senioren')+' &rsaquo;</button></div>')
  +'<section class="ll-blok"><h3>Oefeningen meetbaar maken</h3><p class="note">Spelers leren meer als ze weten hoe goed het gaat. Kies bij een oefening één manier om te meten:</p><ol class="ll-meet">'+MEET.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'
  +'<p class="note">Spelecht trainen (FIVB, USA Volleyball): met een net, een tegenstander en de volgorde van het spel (pass, set, aanval) leren spelers het meest voor de wedstrijd. Afwisselend oefenen werkt beter dan steeds hetzelfde herhalen. Bij Jeugd &amp; Senioren staat bij zulke oefeningen het label "spelecht".</p></section></div>'
  +'<section class="ll-blok ll-volg">'+volgHtml(n)+'</section></div>';
 const on=v.querySelector('.ll-niv .on');if(on&&on.parentNode.scrollWidth>on.parentNode.clientWidth)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.offsetWidth/2;
 v.querySelectorAll('[data-ll]').forEach(b=>b.onclick=()=>{cur=b.dataset.ll;edit=null;vulOpen=false;voor=null;teken();});
 if(v.querySelector('[data-a="mijn"]'))v.querySelector('[data-a="mijn"]').onclick=()=>{vanTeam=false;edit=null;vulOpen=false;voor=null;setView('mijn');scrollTo(0,0);};
 koppel(v,n);
 v.querySelector('[data-a="oef"]').onclick=()=>{
  if(n.mini){setView('gen');setTimeout(()=>{const b=document.querySelector('#lv button[aria-label="Level '+n.mini+'"]');if(b)b.click();},50);}
  else setView('sen');
  scrollTo(0,0);};
}
function print(n,k){printHtml(kaartHtml(n,k));}
function printHtml(html){
 let d=document.querySelector('.ll-kaartprint');if(!d){d=document.createElement('div');d.className='ll-kaartprint';d.style.display='none';document.body.appendChild(d);}
 d.innerHTML=html;document.body.classList.add('ll-print');
 const weg=()=>{document.body.classList.remove('ll-print');window.removeEventListener('afterprint',weg);};
 window.addEventListener('afterprint',weg);window.print();setTimeout(weg,1500);
}
// alleen voor officiële trainers en de beheerder (rol wordt bij inloggen opgehaald in account.js).
// De teksten en de spelervolgkaarten online zijn beschermd door de Firestore-regels; deze vlag regelt alleen de weergave.
const magIk=()=>{try{return !!localStorage.getItem('vvw.rol');}catch(e){return false;}};
let zichtbaar=false;
function dicht(){
 const v=$('v_leerlijn');if(!v)return;css();
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 v.innerHTML='<div class="ll"><h2>Leerlijn</h2><div class="card ll-dicht"><p><b>Alleen voor officiële trainers van Volleybalvereniging Woudenberg.</b></p>'
  +(ingelogd?'<p>Je bent ingelogd, maar nog niet aangewezen als trainer. De beheerder ziet je nu in de trainerslijst en kan je toegang geven. Daarna verschijnt de Leerlijn vanzelf.</p>'
   :'<p>Log in op Home bij <b>Mijn account</b> (met Google of e-mail) en vraag de beheerder om je als trainer aan te wijzen.</p>')
  +'<div class="row"><button type="button" data-a="home">Naar Home</button></div></div></div>';
 v.querySelector('[data-a="home"]').onclick=()=>{setView('home');scrollTo(0,0);};
}
window.leerlijnView=function(aan){zichtbaar=aan;if(!aan){vanTeam=false;return;}if(!magIk()){dicht();return;}K=samen(lees(),[]);teken();laadN();online();};
// voor Mijn team (mijn.js): kaarten en niveaus lezen, en de Leerlijn openen op een niveau, een nieuwe kaart, een kaart of de vergelijking
window.vvwLeerlijn={
 mag:magIk,
 kaarten:()=>{K=samen(lees(),[]);return K.slice();},
 // na het ophalen van de kaarten van je team (team.js): opnieuw lezen, ook in je eigen online opslag zetten en tekenen
 herlaad(){K=samen(lees(),[]);if(uid)bewaarOnline();if(zichtbaar&&N.length&&magIk())teken();},
 niveaus:()=>N.slice(),
 status:()=>nStatus,
 laad:()=>{if(!magIk())return;laadN().then(()=>{try{if(window.mijnVerversen)mijnVerversen();}catch(e){}});online();},
 open(o){o=o||{};vanTeam=!!o.vanTeam;edit=null;vulOpen=false;voor=null;vg=null;
  if(o.niv)cur=o.niv==='cmv6'?'cmv5':o.niv;
  if(o.kaart){const k=lees().find(x=>x.id===o.kaart);if(k){edit=k;vulOpen=true;if(k.niv)cur=k.niv;}}
  else if(o.nieuw){voor={naam:o.nieuw.naam||'',team:o.nieuw.team||''};vulOpen=true;}
  if(o.vergelijk){K=samen(lees(),[]);vgStart(o.vergelijk);}
  setView('leerlijn');
  setTimeout(()=>{const f=o.vergelijk?$('llVg'):vulOpen?$('llNaam'):null;if(f&&f.scrollIntoView)f.scrollIntoView({block:'start'});else scrollTo(0,0);if(f&&o.nieuw&&!o.nieuw.naam&&f.focus)f.focus();},60);
 },
 spSleutel,
 rijen:id=>{const n=N.find(x=>x.id===id);return n?rijen(n):[];},
 sleutel
};
// Mini's: kaartje boven de training met het hoofddoel van de leerlijn bij het gekozen level (alleen voor trainers)
function miniKaart(){const m=document.querySelector('#v_gen main'),o=$('g_ll');
 let lvl=0;try{lvl=S.lvl;}catch(e){}
 const n=magIk()&&N.find(x=>x.mini===lvl);
 if(!m||!n){if(o)o.remove();return;}
 const h='<span class="ll-mk-l">Leerlijn &middot; level '+lvl+'</span><b>'+esc(n.doel)+'</b><span class="ll-mk-a">Bekijk wat ze leren &rsaquo;</span>';
 let b=o;if(!b){b=document.createElement('button');b.type='button';b.id='g_ll';b.className='ll-mk noprint';b.onclick=()=>{const x=N.find(y=>y.id===b.dataset.niv);window.vvwLeerlijn.open({niv:x&&x.id});};
  const sb=m.querySelector('.startbar');m.insertBefore(b,sb?sb.nextSibling:m.firstChild);}
 if(b.dataset.niv!==n.id){b.dataset.niv=n.id;b.innerHTML=h;}}
(function(){const o=window.setView;if(typeof o!=='function')return;window.setView=function(v){const r=o.apply(this,arguments);if(v==='gen')setTimeout(miniKaart,0);return r;};})();
document.addEventListener('click',e=>{if(e.composedPath().some(x=>x.id==='lv'))setTimeout(miniKaart,0);});
// na inloggen, uitloggen of een nieuwe rol: Home en (als die openstaat) de Leerlijn opnieuw tekenen
window.leerlijnRol=function(){try{miniKaart();}catch(e){}try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}try{if(window.mijnVerversen)mijnVerversen();}catch(e){}if(zichtbaar)window.leerlijnView(true);};
})();
