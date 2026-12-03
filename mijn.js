// mijn.js – tabblad "Mijn" (december 2026): Mijn team en Mijn trainingen op één plek.
// - Mijn trainingen: alle bewaarde trainingen (Mini's en Jeugd & Senioren) samen, nieuwste bovenaan, met één tik open.
// - Mijn team (alleen officiële trainers en de beheerder, net als de Leerlijn): koppel je team (en het niveau van de
//   Leerlijn). Dan zie je je spelers met hun laatste spelervolgkaart, maak je snel een nieuwe kaart en open je de
//   Leerlijn van je team. De koppeling staat op het apparaat (vvw.mijnteam) en ingelogd ook in je account
//   (trainersopslag, veld mijnteam; zie account.js). Daarin alleen de teamnaam, het niveau en de voornamen van je spelers.
// De kaarten zelf komen uit leerlijn.js (window.vvwLeerlijn); de wedstrijden uit home.js (window.HM).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='vvw.mijnteam',KK='vvw.mijnteam.keuze',MAXT=5,MAXS=30;
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const teamsL=()=>{const a=get(KEY,[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.team==='string'&&x.team).slice(0,MAXT):[];};
function bewaarTeams(a){put(KEY,a.slice(0,MAXT));try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}}
// teamnamen vergelijken zonder spaties, hoofdletters en clubnaam: "MB 1" = "mb1" = "Woudenberg MB1"
const norm=s=>String(s||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'');
const zelfdeTeam=(a,b)=>!!norm(a)&&norm(a)===norm(b);
// niveau van de Leerlijn raden uit de teamnaam (Nevobo-codes)
function raadNiv(team){const t=String(team||'').toUpperCase().replace(/\s/g,'');
 if(/^(DS|HS|DR|HR|SEN)/.test(t))return 'sen';if(/^(MA|JA)/.test(t))return 'a';if(/^(MB|JB)/.test(t))return 'b';if(/^(MC|JC|XC)/.test(t))return 'c';
 const m=/^(?:N|CMV|L)(\d)/.exec(t);if(m&&+m[1]>=1&&+m[1]<=6)return 'cmv'+m[1];return '';}
const WAARDE={'++':2,'+':1,'0':0,'-':-1,'--':-2},SCORES=['++','+','0','-','--'];
const nlDatum=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[3])+' '+['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'][+m[2]-1]+' '+m[1]:(d||'');};

let zichtbaar=false,keuze=0,form=null,trZeker=null; // form: null | {nieuw:true} | {wijzig:index}
const LL=()=>window.vvwLeerlijn||null;
const niveaus=()=>{const l=LL();return l?l.niveaus():[];};
const nivNaam=id=>{const n=niveaus().find(x=>x.id===id);return n?n.kort:(id||'');};

function css(){
 if($('mjCss'))return;const s=document.createElement('style');s.id='mjCss';
 s.textContent='.mj{max-width:1180px;margin:0 auto;padding:18px 14px;display:grid;gap:16px;grid-template-columns:1fr}'
 +'@media(min-width:900px){.mj{grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start}}'
 +'.mj h2{margin:0;font:800 20px/1.2 var(--disp)}.mj h3{margin:16px 0 6px;font:700 16px var(--disp)}'
 +'.mj .mj-k{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between}'
 +'.mj .mj-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.mj .mj-chips button{border-radius:999px;padding:6px 12px;font-weight:600}'
 +'.mj .mj-chips button[aria-pressed=true]{background:#1d1d1b;color:var(--acc);border-color:#1d1d1b}'
 +'.mj .mj-niv{display:inline-block;background:var(--chip);border-radius:999px;padding:2px 10px;font-size:13px;color:var(--mut);margin-left:6px;vertical-align:3px;font-family:inherit;font-weight:600}'
 +'.mj .mj-act{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.mj .mj-act button{border:0;border-radius:10px;background:var(--acc);color:#1d1d1b;font:700 14px var(--disp);padding:10px 14px}'
 +'.mj .mj-act button.mj-2{background:var(--chip);color:var(--ink);border:1px solid var(--line)}'
 +'.mj .mj-klein{background:none;border:1px solid var(--line);border-radius:8px;padding:5px 10px;font-size:13px}'
 +'.mj .mj-sp{list-style:none;margin:0;padding:0;display:grid;gap:8px}'
 +'.mj .mj-sp>li{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card)}'
 +'.mj .mj-spk{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}.mj .mj-spk b{font:700 16px var(--disp)}.mj .mj-spk small{color:var(--mut);font-size:13px}'
 +'.mj .mj-sc{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 0}.mj .mj-sc span{font-size:12.5px;border-radius:6px;padding:1px 7px;background:var(--chip)}'
 +'.mj .s2{background:#bbf7d0!important;color:#14532d}.mj .s1{background:#dcfce7!important;color:#14532d}.mj .s-1{background:#fde68a!important;color:#7c2d12}.mj .s-2{background:#fecaca!important;color:#7f1d1d}'
 +'.mj .mj-up{color:#15803d;font-weight:800}.mj .mj-dn{color:#dc2626;font-weight:800}'
 +'.mj .mj-aand{font-size:13px;margin:6px 0 0;color:var(--mut)}'
 +'.mj .mj-spb{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.mj .mj-spb button{padding:6px 10px;font-size:13.5px;border-radius:8px}'
 +'.mj .mj-spb button.mj-1{background:var(--acc);color:#1d1d1b;border-color:var(--acc);font-weight:700}'
 +'.mj .mj-geen{color:var(--mut);font-size:13px}'
 +'.mj .mj-add{display:flex;gap:6px;margin:10px 0 0}.mj .mj-add input{flex:1;min-width:0}'
 +'.mj input,.mj select{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)}'
 +'.mj .mj-form{display:grid;gap:10px;margin:10px 0}.mj .mj-form label{display:grid;gap:4px;font-size:13.5px;font-weight:650}'
 +'.mj .mj-tr{list-style:none;margin:0;padding:0;display:grid;gap:6px}'
 +'.mj .mj-tr li{display:flex;gap:6px;align-items:stretch}'
 +'.mj .mj-tr .mj-open{flex:1;min-width:0;text-align:left;background:var(--chip);border:1px solid var(--line);border-radius:10px;padding:8px 12px}'
 +'.mj .mj-tr .mj-open b{display:block;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mj .mj-tr .mj-open small{color:var(--mut);font-size:12.5px}'
 +'.mj .mj-tr .mj-weg{flex:none;background:none;border:1px solid var(--line);border-radius:10px;padding:0 10px;color:var(--mut);font-size:13px}'
 +'.mj .mj-wed{margin:8px 0 0}.mj .mj-wed .hm-next{margin:0}'
 +'.mj .note{font-size:13px;color:var(--mut)}.mj [hidden]{display:none!important}';
 document.head.appendChild(s);
}

// ---------- spelers van het team uit de spelervolgkaarten ----------
function spelers(t){
 const l=LL();const K=l?l.kaarten():[];
 const per=new Map();
 K.filter(k=>zelfdeTeam(k.team,t.team)).forEach(k=>{const n=(k.naam||'').trim();if(!n)return;const key=n.toLowerCase();if(!per.has(key))per.set(key,{naam:n,k:[]});per.get(key).k.push(k);});
 (Array.isArray(t.spelers)?t.spelers:[]).forEach(n=>{const key=String(n).trim().toLowerCase();if(key&&!per.has(key))per.set(key,{naam:String(n).trim(),k:[],lijst:true});else if(per.has(key))per.get(key).lijst=true;});
 const L=[...per.values()];
 L.forEach(p=>p.k.sort((a,b)=>(b.datum||'').localeCompare(a.datum||'')||(b.t||0)-(a.t||0)));
 return L.sort((a,b)=>a.naam.localeCompare(b.naam,'nl'));
}
function spelerHtml(p,i){
 const k=p.k[0];
 let h='<li><div class="mj-spk"><b>'+esc(p.naam)+'</b>';
 if(!k)return h+'<small>Nog geen kaart</small></div><div class="mj-spb"><button type="button" class="mj-1" data-nk="'+i+'">Kaart invullen</button><button type="button" data-sw="'+i+'" aria-label="'+esc(p.naam)+' uit de lijst halen">Uit de lijst</button></div></li>';
 h+='<small>Laatste kaart '+esc(nlDatum(k.datum))+' · '+esc(nivNaam(k.niv))+' · '+p.k.length+(p.k.length===1?' kaart':' kaarten')+'</small></div>';
 // telling van de beoordelingen op de laatste kaart
 const tel={};Object.values(k.s||{}).forEach(v=>{if(v in WAARDE)tel[v]=(tel[v]||0)+1;});
 const sc=SCORES.filter(c=>tel[c]).map(c=>'<span class="s'+WAARDE[c]+'" title="'+tel[c]+' keer '+c+'">'+tel[c]+'&times; '+c+'</span>').join('');
 // vergelijking met de kaart daarvoor
 let tr='';const v=p.k[1];
 if(v){let op=0,af=0;Object.keys(k.s||{}).forEach(q=>{const a=v.s&&v.s[q],b=k.s[q];if(a in WAARDE&&b in WAARDE){if(WAARDE[b]>WAARDE[a])op++;else if(WAARDE[b]<WAARDE[a])af++;}});
  if(op||af)tr='<span title="Vergeleken met de kaart van '+esc(nlDatum(v.datum))+'">'+(op?'<b class="mj-up">&#9650; '+op+'</b> ':'')+(af?'<b class="mj-dn">&#9660; '+af+'</b>':'')+'</span>';}
 if(sc||tr)h+='<div class="mj-sc">'+sc+tr+'</div>';
 // aandachtspunten: wat op de laatste kaart - of -- kreeg
 const aand=Object.keys(k.s||{}).filter(q=>k.s[q]==='-'||k.s[q]==='--').map(q=>q.slice(q.indexOf('|')+1));
 if(aand.length)h+='<p class="mj-aand"><b>Aandachtspunt'+(aand.length>1?'en':'')+':</b> '+esc(aand.slice(0,3).join('; '))+(aand.length>3?' en nog '+(aand.length-3):'')+'</p>';
 h+='<div class="mj-spb"><button type="button" class="mj-1" data-nk="'+i+'">Nieuwe kaart</button><button type="button" data-ok="'+i+'">Laatste kaart</button>'
  +(p.k.length>1?'<button type="button" data-vg="'+i+'">Vooruitgang</button>':'')+'</div>';
 return h+'</li>';
}

// ---------- team koppelen of wijzigen ----------
function teamOpties(huidig){
 const HM=window.HM,club=HM&&HM.teams?HM.teams().filter(t=>!(HM.extraTeam&&HM.extraTeam(t))):[];
 const l=LL(),kt=[];(l?l.kaarten():[]).forEach(k=>{const t=(k.team||'').trim();if(t&&!kt.some(x=>zelfdeTeam(x,t))&&!club.some(x=>zelfdeTeam(x,t)))kt.push(t);});
 const o=t=>'<option'+(t===huidig?' selected':'')+'>'+esc(t)+'</option>';
 return '<option value="">Kies je team</option>'+(club.length?'<optgroup label="Teams van de club">'+club.map(o).join('')+'</optgroup>':'')
  +(kt.length?'<optgroup label="Teamnamen op je spelervolgkaarten">'+kt.map(o).join('')+'</optgroup>':'')+'<option value="__ander">Andere naam&hellip;</option>';
}
function formHtml(){
 const t=form.wijzig!=null?teamsL()[form.wijzig]:null,N=niveaus();
 return '<form class="mj-form" id="mjForm" novalidate><label>Team<select name="t">'+teamOpties(t?t.team:'')+'</select></label>'
  +'<label id="mjAnder" hidden>Naam van het team<input name="a" maxlength="40" placeholder="Bijv. MB 1"></label>'
  +'<label>Niveau van de Leerlijn<select name="n">'+(N.length?'<option value="">Kies het niveau</option>'+N.map(n=>'<option value="'+esc(n.id)+'"'+(t&&t.niv===n.id?' selected':'')+'>'+esc(n.naam)+'</option>').join(''):'<option value="">(Leerlijn wordt geladen)</option>')+'</select></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">'+(t?'Bewaren':'Koppelen')+'</button>'+(teamsL().length||form.wijzig!=null?'<button type="button" class="mj-2" data-a="annuleer">Annuleren</button>':'')+'</div></form>';
}
function teamHtml(){
 const l=LL();
 if(!l||!l.mag()){
  let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
  return '<h2>Mijn team</h2><p>Voor officiële trainers van VV Woudenberg: je spelers, hun spelervolgkaarten en de Leerlijn van je team op één plek.</p>'
   +'<p class="note">'+(ingelogd?'Je bent ingelogd, maar nog niet aangewezen als trainer. De beheerder kan je toegang geven; daarna verschijnt Mijn team vanzelf.':'Log in op Home bij <b>Mijn account</b> (met Google of e-mail) en vraag de beheerder om je als trainer aan te wijzen.')+'</p>'
   +(ingelogd?'':'<div class="mj-act"><button type="button" data-a="home">Naar Home</button></div>');
 }
 const T=teamsL();
 if(!T.length&&!form)form={nieuw:true};
 if(form)return '<h2>'+(form.wijzig!=null?'Team wijzigen':T.length?'Nog een team koppelen':'Mijn team koppelen')+'</h2>'
  +(T.length?'':'<p class="note">Kies het team dat je traint. Daarna zie je hier je spelers met hun laatste spelervolgkaart, maak je met één tik een nieuwe kaart en open je de Leerlijn van je team.</p>')+formHtml();
 if(keuze>=T.length)keuze=0;
 const t=T[keuze],P=spelers(t),HM=window.HM,club=HM&&HM.teams&&HM.teams().includes(t.team);
 let h='';
 if(T.length>1||T.length<MAXT)h+='<div class="mj-chips">'+T.map((x,i)=>'<button type="button" data-tk="'+i+'" aria-pressed="'+(i===keuze)+'">&#9733; '+esc(x.team)+'</button>').join('')+(T.length<MAXT?'<button type="button" data-a="extra">+ Team</button>':'')+'</div>';
 h+='<div class="mj-k"><h2>'+esc(t.team)+(t.niv?'<span class="mj-niv">'+esc(nivNaam(t.niv))+'</span>':'')+'</h2><div><button type="button" class="mj-klein" data-a="wijzig">Wijzigen</button> <button type="button" class="mj-klein" data-a="ontkoppel">'+(form===false?'Zeker weten?':'Ontkoppelen')+'</button></div></div>';
 if(club&&HM.volgBlok){let v='';try{v=HM.volgBlok(t.team);}catch(e){}if(v)h+='<div class="mj-wed">'+v+'</div>';}
 h+='<div class="mj-act"><button type="button" data-a="kaart">Nieuwe spelervolgkaart</button>'
  +'<button type="button" class="mj-2" data-a="leerlijn">Leerlijn'+(t.niv?' '+esc(nivNaam(t.niv)):'')+'</button>'
  +'<button type="button" class="mj-2" data-a="training">Training maken</button>'
  +(club?'<button type="button" class="mj-2" data-a="wedstrijden">Programma en stand</button>':'')+'</div>';
 h+='<h3>Spelers'+(P.length?' ('+P.length+')':'')+'</h3>';
 h+=P.length?'<ul class="mj-sp">'+P.map(spelerHtml).join('')+'</ul>'
  :'<p class="mj-geen">Nog geen spelers. Zet hieronder de voornamen van je spelers, of vul meteen een spelervolgkaart in met teamnaam '+esc(t.team)+'.</p>';
 h+='<form class="mj-add" id="mjAdd" novalidate><input name="n" maxlength="40" placeholder="Voornaam van een speler" aria-label="Voornaam van een speler" autocomplete="off"><button type="submit">Toevoegen</button></form>'
  +'<p class="note">Alleen voornamen. Spelers en kaarten horen bij dit team als de teamnaam op de kaart gelijk is ('+esc(t.team)+'). Je kaarten en je spelerslijst ziet alleen jij.</p>';
 return h;
}

// ---------- Mijn trainingen ----------
function trHtml(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 return '<h2>Mijn trainingen</h2>'
  +'<div class="mj-act"><button type="button" data-a="nieuwm">Nieuwe training mini’s</button><button type="button" data-a="nieuws">Nieuwe training jeugd &amp; senioren</button></div>'
  +(L.length?'<ul class="mj-tr">'+L.map(x=>{const id=x.s+x.i;return '<li><button type="button" class="mj-open" data-tr="'+id+'"><b>'+esc(x.name)+'</b><small>'+esc(x.soort)+(x.t?' · bewaard '+D(x.t):'')+'</small></button>'
   +'<button type="button" class="mj-weg" data-weg="'+id+'" aria-label="Verwijder '+esc(x.name)+'">'+(trZeker===id?'Zeker?':'&times;')+'</button></li>';}).join('')+'</ul>'
   :'<p class="mj-geen">Nog geen bewaarde trainingen. Maak een training en kies <b>Bewaar</b>; dan staat hij hier, met de nieuwste bovenaan.</p>')
  +'<p class="note">'+(ingelogd?'&#9729; Je trainingen staan ook in je account, op al je apparaten.':'Deze trainingen staan op dit apparaat. Log in op Home bij Mijn account om ze ook op je andere apparaten te hebben.')+'</p>';
}
function verwijderTr(s,i){
 const k=s==='m'?'vvw.trainingen':'vvw.senioren.bewaard',a=get(k,[]);if(!Array.isArray(a)||!a[i])return;
 const n=a[i].name;a.splice(i,1);put(k,a);
 try{if(s==='m'&&typeof savedUI==='function')savedUI();if(s==='s'&&window.senSavedUI)senSavedUI();}catch(e){}
 try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}
 melding('Training verwijderd: '+n);
}

// ---------- tekenen en knoppen ----------
function teken(){
 const v=$('v_mijn');if(!v||!zichtbaar)return;css();
 const f=document.activeElement&&v.contains(document.activeElement)&&document.activeElement.name==='n'&&document.activeElement.closest('#mjAdd');
 v.innerHTML='<div class="mj"><section class="card mj-team">'+teamHtml()+'</section><section class="card mj-trs">'+trHtml()+'</section></div>';
 koppel(v);if(f&&$('mjAdd'))$('mjAdd').n.focus();
}
function koppel(v){
 const T=teamsL(),t=T[keuze],l=LL(),P=t?spelers(t):[];
 const on=(sel,fn)=>v.querySelectorAll(sel).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 on('[data-a="home"]',()=>{setView('home');scrollTo(0,0);});
 on('[data-tk]',b=>{keuze=+b.dataset.tk;try{localStorage.setItem(KK,String(keuze));}catch(e){}form=null;teken();});
 on('[data-a="extra"]',()=>{form={nieuw:true};teken();});
 on('[data-a="wijzig"]',()=>{form={wijzig:keuze};teken();});
 on('[data-a="annuleer"]',()=>{form=null;teken();});
 on('[data-a="ontkoppel"]',b=>{if(form!==false){form=false;teken();return;}form=null;const a=teamsL();const x=a.splice(keuze,1)[0];keuze=0;bewaarTeams(a);melding((x?x.team:'Team')+' is ontkoppeld; de kaarten blijven bewaard');teken();});
 const wedOpen=()=>{if(window.HM&&HM.kiesTeam)HM.kiesTeam(t.team);setView('home');scrollTo(0,0);};
 on('[data-a="wedstrijden"]',wedOpen);
 on('[data-a="leerlijn"]',()=>l&&l.open({niv:t.niv,vanTeam:true}));
 on('[data-a="kaart"]',()=>l&&l.open({niv:t.niv,nieuw:{naam:'',team:t.team},vanTeam:true}));
 on('[data-a="training"]',()=>{const n=niveaus().find(x=>x.id===t.niv);
  if(n&&n.mini){setView('gen');setTimeout(()=>{const b=document.querySelector('#lv button[aria-label="Level '+n.mini+'"]');if(b)b.click();},50);}else setView('sen');scrollTo(0,0);});
 on('[data-nk]',b=>{const p=P[+b.dataset.nk];if(p&&l)l.open({niv:t.niv||(p.k[0]&&p.k[0].niv),nieuw:{naam:p.naam,team:t.team},vanTeam:true});});
 on('[data-ok]',b=>{const p=P[+b.dataset.ok];if(p&&p.k[0]&&l)l.open({kaart:p.k[0].id,vanTeam:true});});
 on('[data-vg]',b=>{const p=P[+b.dataset.vg];if(p&&p.k[0]&&l)l.open({niv:p.k[0].niv,vergelijk:l.spSleutel(p.k[0]),vanTeam:true});});
 on('[data-sw]',b=>{const p=P[+b.dataset.sw];if(!p)return;const a=teamsL(),x=a[keuze];x.spelers=(x.spelers||[]).filter(n=>String(n).trim().toLowerCase()!==p.naam.toLowerCase());bewaarTeams(a);teken();});
 const add=$('mjAdd');if(add)add.onsubmit=e=>{e.preventDefault();const n=add.n.value.trim().replace(/\s+/g,' ').slice(0,40);if(!n){add.n.focus();return;}
  const a=teamsL(),x=a[keuze];x.spelers=Array.isArray(x.spelers)?x.spelers:[];
  if(P.some(p=>p.naam.toLowerCase()===n.toLowerCase())){melding(n+' staat er al');return;}
  if(x.spelers.length>=MAXS){melding('Maximaal '+MAXS+' spelers in de lijst');return;}
  x.spelers.push(n);x.t=Date.now();bewaarTeams(a);teken();};
 const fm=$('mjForm');
 if(fm){
  const ander=()=>{const a=fm.t.value==='__ander';$('mjAnder').hidden=!a;if(a)fm.a.focus();};
  fm.t.onchange=()=>{ander();const naam=fm.t.value;if(naam&&naam!=='__ander'&&!fm.n.value){const K=l?l.kaarten():[];const k=K.filter(x=>zelfdeTeam(x.team,naam)).sort((a,b)=>(b.datum||'').localeCompare(a.datum||''))[0];const g=(k&&k.niv)||raadNiv(naam);if(g&&[...fm.n.options].some(o=>o.value===g))fm.n.value=g;}};
  fm.onsubmit=e=>{e.preventDefault();let naam=fm.t.value==='__ander'?fm.a.value.trim().slice(0,40):fm.t.value;
   if(!naam){(fm.t.value==='__ander'?fm.a:fm.t).focus();return;}
   const a=teamsL(),i=form&&form.wijzig!=null?form.wijzig:-1;
   if(a.some((x,j)=>j!==i&&zelfdeTeam(x.team,naam))){melding(naam+' is al gekoppeld');return;}
   const oud=i>=0?a[i]:{spelers:[]};const x={team:naam,niv:fm.n.value||'',spelers:Array.isArray(oud.spelers)?oud.spelers:[],t:Date.now()};
   if(i>=0)a[i]=x;else{a.push(x);keuze=a.length-1;}
   try{localStorage.setItem(KK,String(keuze));}catch(e){}
   form=null;bewaarTeams(a);melding(i>=0?'Team bijgewerkt':naam+' is nu jouw team');teken();};
 }
 on('[data-tr]',b=>{const s=b.dataset.tr;if(window.vvwOpenTraining)vvwOpenTraining(s[0],+s.slice(1));});
 on('[data-weg]',b=>{const s=b.dataset.weg;if(trZeker!==s){trZeker=s;teken();return;}trZeker=null;verwijderTr(s[0],+s.slice(1));teken();});
 on('[data-a="nieuwm"]',()=>{setView('gen');scrollTo(0,0);});
 on('[data-a="nieuws"]',()=>{setView('sen');scrollTo(0,0);});
}
window.mijnView=function(aan){
 zichtbaar=aan;if(!aan){trZeker=null;if(form===false)form=null;return;}
 if(typeof window.__mijnTeam==='number'){keuze=window.__mijnTeam;window.__mijnTeam=null;form=null;}
 else{const k=+(localStorage.getItem(KK)||0);if(k>=0)keuze=k;}
 teken();
 const l=LL();if(l&&l.mag())l.laad();
};
// na nieuwe kaarten, het laden van de Leerlijn of je account: opnieuw tekenen als Mijn open staat
window.mijnVerversen=()=>{if(zichtbaar)teken();};
})();
