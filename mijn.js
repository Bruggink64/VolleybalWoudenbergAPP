// mijn.js – tabblad "Mijn" (december 2026): Mijn team en Mijn trainingen op één plek.
// - Mijn trainingen: alle bewaarde trainingen (Mini's en Jeugd & Senioren) samen, nieuwste bovenaan, met één tik open.
// - Mijn team (alleen officiële trainers en de beheerder, net als de Leerlijn): koppel je team (en het niveau van de
//   Leerlijn). Dan zie je je spelers met hun laatste spelervolgkaart, maak je snel een nieuwe kaart en open je de
//   Leerlijn van je team. De koppeling staat op het apparaat (vvw.mijnteam) en ingelogd ook in je account
//   (trainersopslag, veld mijnteam; zie account.js). Daarin alleen de teamnaam, het niveau en de voornamen van je spelers.
//   Tabbladen binnen Mijn team (december 2026): Overzicht (volgende wedstrijd, spelers), Tegenstander (volgende
//   tegenstander: plek, vorm, sets, eerdere uitslagen, scoutingnotities), Aanwezig (per training afvinken,
//   training maken voor het aantal aanwezigen), Leerdoelen (per speler wat gehaald is), Opstelling (eigen 5-1-basisopstelling,
//   rotaties met namen, delen) en Seizoen (welke thema's al gedaan zijn). Aanwezigheid en opstelling staan ook in vvw.mijnteam:
//   per team aanw=[{d:'2026-12-03',s:[voornamen],tr:{n:naam training,th:{thema:minuten}}}] (laatste 60) en opst={SV:'Sanne',...}.
// De kaarten zelf komen uit leerlijn.js (window.vvwLeerlijn); de wedstrijden uit home.js (window.HM).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const KEY='vvw.mijnteam',KK='vvw.mijnteam.keuze',MAXT=5,MAXS=30;
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const teamsL=()=>{const a=get(KEY,[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.team==='string'&&x.team).slice(0,MAXT):[];};
function bewaarTeams(a){put(KEY,a.slice(0,MAXT));try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}try{if(window.vvwTeam)vvwTeam.wijzig();}catch(e){}try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}}
// teamnamen vergelijken zonder spaties, hoofdletters en clubnaam: "MB 1" = "mb1" = "Woudenberg MB1"
const norm=s=>String(s||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'');
const zelfdeTeam=(a,b)=>!!norm(a)&&norm(a)===norm(b);
// niveau van de Leerlijn raden uit de teamnaam (Nevobo-codes)
function raadNiv(team){const t=String(team||'').toUpperCase().replace(/\s/g,'');
 if(/^(DS|HS|DR|HR|SEN)/.test(t))return 'sen';if(/^(MA|JA)/.test(t))return 'a';if(/^(MB|JB)/.test(t))return 'b';if(/^(MC|JC|XC)/.test(t))return 'c';
 const m=/^(?:N|CMV|L)(\d)/.exec(t);if(m&&+m[1]>=1&&+m[1]<=6)return 'cmv'+m[1];return '';}
const WAARDE={'++':2,'+':1,'0':0,'-':-1,'--':-2},SCORES=['++','+','0','-','--'];
const nlDatum=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[3])+' '+['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'][+m[2]-1]+' '+m[1]:(d||'');};

let zichtbaar=false,keuze=0,form=null,trZeker=null,tab='over',aDatum='',aWeg=null; // form: null | {nieuw:true} | {wijzig:index}
const LL=()=>window.vvwLeerlijn||null;
const niveaus=()=>{const l=LL();return l?l.niveaus():[];};
const nivNaam=id=>{const n=niveaus().find(x=>x.id===id);return n?n.kort:(id||'');};

function css(){
 if($('mjCss'))return;const s=document.createElement('style');s.id='mjCss';
 s.textContent='.mj{max-width:1180px;margin:0 auto;padding:18px 14px;display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}.mj>section{min-width:0}'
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
 +'.mj .mj-tabs{display:flex;flex-wrap:wrap;gap:4px;margin:10px 0 4px;padding-bottom:2px;border-bottom:1px solid var(--line)}'
 +'.mj .mj-tabs button{flex:none;border:0;background:none;border-radius:8px 8px 0 0;padding:8px 12px;font:600 14px var(--disp);color:var(--mut);border-bottom:3px solid transparent}'
 +'.mj .mj-tabs button[aria-selected=true]{color:var(--ink);border-bottom-color:var(--acc)}'
 +'@media(max-width:520px){.mj .mj-tabs{flex-wrap:wrap;overflow:visible;gap:2px}.mj .mj-tabs button{flex:1 1 auto;padding:7px 6px;font-size:13px}}'
 +'.mj .mj-wed{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:var(--chip)}.mj .mj-wedk{font-size:13px;color:var(--mut);margin-bottom:4px}.mj .mj-live{color:#dc2626;margin-left:6px}'
 +'.mj .mj-aw{background:var(--chip);border-radius:999px;padding:0 8px}'
 +'.mj .mj-rij{display:flex;flex-wrap:wrap;align-items:end;gap:10px;justify-content:space-between}.mj .mj-dl{font-size:13.5px;font-weight:650}.mj .mj-teller{font-size:14px}.mj .mj-teller b{font:800 20px var(--disp)}'
 +'.mj .mj-aanw{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.mj .mj-aanw button{border-radius:999px;padding:8px 14px;font-weight:600;min-height:40px}'
 +'.mj .mj-aanw button[aria-pressed=true]{background:#15803d;color:#fff;border-color:#15803d}'
 +'.mj .mj-act button:disabled{opacity:.45;cursor:default}'
 +'.mj .mj-hist{list-style:none;margin:0;padding:0;display:grid;gap:6px}.mj .mj-hist li{display:flex;gap:6px}'
 +'.mj .mj-hist .mj-open{flex:1;text-align:left;background:var(--chip);border:1px solid var(--line);border-radius:10px;padding:6px 12px}.mj .mj-hist small{color:var(--mut);margin-left:8px}'
 +'.mj .mj-hist .mj-weg{background:none;border:1px solid var(--line);border-radius:10px;padding:0 10px;color:var(--mut)}'
 +'.mj .mj-dw{overflow-x:auto;margin:6px 0}.mj table.mj-doel{border-collapse:collapse;font-size:13px;width:100%}'
 +'.mj .mj-doel th,.mj .mj-doel td{border:1px solid var(--line);padding:4px 6px;text-align:left}.mj .mj-doel .s{text-align:center;white-space:nowrap;min-width:44px;font-weight:700}'
 +'.mj .mj-doel tr.g td{background:var(--chip);font-weight:700}.mj .mj-nm{background:none;border:0;padding:0;font-weight:700;color:var(--link)}'
 +'.mj .mj-opst{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.mj .mj-opst label{display:grid;gap:4px;font-size:13.5px}'
 +'.mj .mj-kpi{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.mj .mj-kpi div{background:var(--chip);border-radius:12px;padding:8px 12px;min-width:110px}.mj .mj-kpi b{display:block;font:800 22px var(--disp)}.mj .mj-kpi span{font-size:12.5px;color:var(--mut)}'
 +'.mj .mj-bars{display:grid;gap:5px}.mj .mj-bars div{display:grid;grid-template-columns:minmax(110px,160px) 1fr 64px;gap:8px;align-items:center;font-size:13.5px}'
 +'.mj .mj-bars i{display:block;height:10px;border-radius:5px;background:var(--chip);overflow:hidden}.mj .mj-bars em{display:block;height:100%;background:var(--acc)}.mj .mj-bars b{text-align:right;font-size:12.5px}'
 +'.mj .mj-niet{display:flex;flex-wrap:wrap;gap:6px}.mj .mj-niet span{border:1px dashed var(--line);border-radius:999px;padding:3px 10px;font-size:13px}'
 +'.mj .mj-tr .mj-wa{color:#15803d;font-weight:700}'
 +'.mj .mj-tg-kop{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin:10px 0 4px}.mj .mj-tg-kop h3{margin:2px 0 0;font:800 19px var(--disp)}.mj .mj-tg-kop small{color:var(--mut);font-size:13px}'
 +'.mj .mj-tg-vorm{display:flex;align-items:center;gap:4px;margin:0 0 6px}.mj .mj-tg-vorm small{color:var(--mut);font-size:12px;margin-left:6px}.mj .mj-tg-l{list-style:none;margin:0;padding:0;display:grid;gap:6px}'
 +'.mj .mj-tg-l li{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:7px 10px;background:var(--card)}.mj .mj-tg-l li>span{min-width:0;flex:1}.mj .mj-tg-l small{display:block;color:var(--mut);font-size:12.5px}'
 +'.mj .mj-tg-c{flex:none;font-style:normal;font:800 14px var(--disp);border-radius:7px;padding:3px 8px;min-width:40px;text-align:center}.mj .mj-tg-c.w{background:#bbf7d0;color:#14532d}.mj .mj-tg-c.v{background:#fecaca;color:#7f1d1d}.mj .mj-tg-c.g{background:var(--chip)}'
 +'.mj .mj-ons{font-style:normal;font-size:11.5px;background:var(--acc);color:#1d1d1b;border-radius:999px;padding:0 7px;margin-left:4px}'
 +'.mj .mj-tg-z{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}.mj .mj-tg-z li{border-radius:10px;padding:8px 12px;font-size:14px}.mj .mj-tg-z li.let{background:#fef3c7;color:#78350f}.mj .mj-tg-z li.kans{background:#dcfce7;color:#14532d}'
 +'.mj .mj-tg-uv .hm-uv-knop{margin:6px 0 0}.mj textarea{font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);width:100%;box-sizing:border-box;resize:vertical}'
 +'.mj .mj-tg-tips{display:flex;flex-wrap:wrap;gap:5px}.mj .mj-tg-tips button{border-radius:999px;padding:4px 10px;font-size:12.5px;background:var(--chip);border:1px solid var(--line)}'
 +'.mj .mj-tg-oud{margin:12px 0 0}.mj .mj-tg-oud summary{cursor:pointer;font-weight:650}.mj .mj-tg-n{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}.mj .mj-tg-n li{background:var(--chip);border-radius:10px;padding:8px 12px}.mj .mj-tg-n small{color:var(--mut);margin-left:8px;font-size:12.5px}.mj .mj-tg-n p{margin:4px 0 0;font-size:14px}'
 +'.mj.mj-een{max-width:820px;grid-template-columns:minmax(0,1fr)}.mj .mj-chips button span{opacity:.7;margin-left:2px}'
 +'.mj .mj-zoek{width:100%;box-sizing:border-box;margin:0 0 10px}'
 +'.mj .mj-trl{list-style:none;margin:0;padding:0;display:grid;gap:10px}'
 +'.mj .mj-trl>li{border:1px solid var(--line);border-radius:14px;background:var(--chip);padding:4px}'
 +'.mj .mj-trl .mj-open{display:block;width:100%;text-align:left;background:none;border:0;border-radius:10px;padding:8px 10px;color:var(--ink)}'
 +'.mj .mj-trl .mj-open b{display:block;font:700 16px var(--disp);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mj .mj-trl .mj-open small{color:var(--mut);font-size:12.5px}'
 +'.mj .mj-trb{display:flex;flex-wrap:wrap;gap:6px;padding:2px 8px 8px}.mj .mj-trb button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600;min-height:34px}'
 +'.mj .mj-trb .mj-wa{color:#16a34a}.mj .mj-trb .mj-del{color:var(--mut);margin-left:auto}.mj .mj-trb button.mj-1{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}'
 +'@media(max-width:560px){.mj .mj-trb button{flex:1 1 auto;padding:6px 8px}.mj .mj-trb .mj-del{margin-left:0}.mj .mj-chips button{padding:6px 10px}}'
 +'.mj .mj-naamf{display:grid;gap:6px;padding:8px}.mj .mj-naamf label{font-size:13px;font-weight:650}.mj .mj-naamf .mj-trb{padding:0}'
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
function spelerHtml(p,i,t){
 const k=p.k[0],aw=aanwVan(t,p.naam);
 let h='<li><div class="mj-spk"><b>'+esc(p.naam)+'</b>'+(aw?'<small class="mj-aw" title="Aanwezig bij de trainingen die je hebt afgevinkt">aanwezig '+aw+'</small>':'');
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


// ---------- tabbladen binnen Mijn team ----------
const TABS=[['over','Overzicht'],['teg','Tegenstander'],['aanw','Aanwezig'],['doel','Leerdoelen'],['opst','Opstelling'],['seiz','Seizoen']];
// gedeeld team (gekoppeld door de beheerder, team.js): ook een tabblad met de trainingen die met het team gedeeld zijn
const TABS_G=TABS.concat([['trg','Trainingen']]);
const TM=()=>window.vvwTeam||null;
// regel onder de teamnaam bij een gedeeld team: met wie, en wie het laatst iets wijzigde
function gedeeldHtml(t){
 const i=TM()?TM().info(t.gid):{},tr=(i.trainers||[]).filter(Boolean);
 return '<p class="note mj-ged">&#128101; Gedeeld team'+(tr.length?' met '+esc(tr.join(', ')):'')+'. Wat je hier invult, zien alle trainers van '+esc(t.team)+'.'
  +(i.door&&i.tijd?' Laatst bijgewerkt door '+esc(i.door)+'.':'')+(i.fout?'</p><p class="note" style="color:#c0392b">'+esc(i.fout):'')+'</p>';
}
function trgHtml(t){
 const L=TM()?TM().trainingen(t.gid):[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 return '<h3>Trainingen van '+esc(t.team)+'</h3>'
  +(L.length?'<ul class="mj-tr">'+L.map(x=>'<li><button type="button" class="mj-open" data-trgo="'+esc(x.id)+'"><b>'+esc(x.naam)+'</b><small>'+(x.s==='m'?'Mini’s':'Jeugd &amp; Senioren')+(x.door?' · gedeeld door '+esc(x.door):'')+(x.t?' · '+D(x.t):'')+'</small></button>'
   +'<button type="button" class="mj-weg" data-trgw="'+esc(x.id)+'" aria-label="Haal '+esc(x.naam)+' weg bij het team">'+(trZeker==='g'+x.id?'Zeker?':'&times;')+'</button></li>').join('')+'</ul>'
   :'<p class="mj-geen">Nog geen gedeelde trainingen. Bewaar je een training met <b>Delen met team: '+esc(t.team)+'</b> (staat onder het bewaarveld), dan staat hij hier meteen voor alle trainers van '+esc(t.team)+'. Een oudere training deel je bij Mijn trainingen met de knop <b>Team</b>.</p>')
  +'<p class="note">Openen zet een kopie bij je eigen bewaarde trainingen. Wijzig je die, deel hem dan opnieuw met het team.</p>';
}
const vandaag=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const seizoenStart=()=>{const d=new Date(),j=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return j+'-08-01';};
const aanwL=t=>(Array.isArray(t.aanw)?t.aanw:[]).filter(r=>r&&/^\d{4}-\d\d-\d\d$/.test(r.d||'')&&Array.isArray(r.s));
// "8/10": bij hoeveel van de afgevinkte trainingen (dit seizoen) was de speler er
function aanwVan(t,naam){const L=aanwL(t).filter(r=>r.d>=seizoenStart());if(!L.length)return '';const n=naam.toLowerCase();return L.filter(r=>r.s.some(x=>String(x).toLowerCase()===n)).length+'/'+L.length;}
// WhatsApp: opent WhatsApp (app of web) met de tekst klaar om te kiezen naar wie
window.vvwWhatsApp=tekst=>{try{window.open('https://wa.me/?text='+encodeURIComponent(tekst),'_blank','noopener');}catch(e){}};
const appLink=()=>location.href.split('#')[0];

// volgende wedstrijd bovenaan, met de wedstrijdpagina (zaal, route, agenda, live stand)
function volgendeW(t){const D=window.HM&&HM.D;if(!D||!Array.isArray(D.p))return null;return D.p.filter(w=>w.team===t.team&&w.t>=Date.now()-2*3600e3).sort((a,b)=>a.t-b.t)[0]||null;}
function wedHtml(t){
 const HM=window.HM;if(!HM||!HM.teams||!HM.teams().includes(t.team))return '';
 const w=volgendeW(t);let v='';try{v=HM.volgBlok?HM.volgBlok(t.team):'';}catch(e){}
 if(!w||!v)return '<p class="note mj-wed">Geen komende wedstrijd gevonden voor '+esc(t.team)+'.</p>';
 let live='';try{const L=HM.LIVE&&HM.LIVE[HM.liveKey(w)];if(L&&L.stand)live=' <b class="mj-live">LIVE '+esc(Array.isArray(L.stand)?L.stand.join('–'):L.stand)+'</b>';}catch(e){}
 return '<div class="mj-wed"><div class="mj-wedk"><b>Volgende wedstrijd</b>'+live+'</div>'+v+([w.zaal,w.plaats].filter(Boolean).length?'<p class="note" style="margin:4px 0 0">'+esc([w.zaal,w.plaats].filter(Boolean).join(', '))+'</p>':'')+'<div class="mj-act" style="margin:8px 0 0"><button type="button" class="mj-2" data-a="wedpag">Zaal, route en live stand</button><button type="button" class="mj-2" data-tab="teg">Over de tegenstander</button></div></div>';
}

// --- volgende tegenstander (december 2026) ---
// Uit de Nevobo-gegevens (via wedstrijd.js en home.js): plek en vorm, hoe ze hun sets winnen en verliezen,
// eerdere uitslagen tegen hen (met puntenverloop als dat is bijgehouden). Daarnaast eigen scoutingnotities per
// tegenstander in het team (veld scout = {sleutel:{n:naam,x:tekst,d:door,t:tijd}}); bij een gedeeld team zien
// alle trainers van het team ze (team.js voegt per tegenstander samen, nieuwste wint).
const MAXSC=40,MAXST=1000;
const SCOUT_TIPS=['Sterke aanvaller','Snelle midden','Gevaarlijke opslag','Zwakke pass','Goed blok','Klein blok','Veel tips','Sterke verdediging','Lange rally’s','Zwakke opslag'];
let scZeker=null,scOud=false,scDraft=null; // scDraft: {k:tegenstander,x:tekst} zolang er niet bewaard is
const skey=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const tegVan=w=>{const H=window.HM;return w?(H&&H.isW(w.a)?w.b:w.a):'';};
const kortNaam=n=>{const H=window.HM;return H&&H.isW(n)?(H.isWb(n)?'Woudenberg '+H.teamVan(n):H.teamVan(n)):String(n||'');};
const scoutL=t=>{const o=t&&t.scout&&typeof t.scout==='object'?t.scout:{};return Object.keys(o).filter(k=>o[k]&&o[k].x).map(k=>Object.assign({k},o[k])).sort((a,b)=>(b.t||0)-(a.t||0));};
function scoutVan(t,naam){const o=(t&&t.scout)||{},k=skey(naam);if(o[k])return o[k].x?Object.assign({k},o[k]):null;
 const q=Object.keys(o).find(x=>o[x]&&o[x].x&&(x.endsWith(k)||k.endsWith(x)));return q?Object.assign({k:q},o[q]):null;}
const naamIk=()=>{try{return localStorage.getItem('vvw.account.naam')||'';}catch(e){return '';}};
function bewaarScout(naam,tekst){
 const a=teamsL(),x=a[keuze];if(!x)return;const k=skey(naam);if(!k)return;
 const o=Object.assign({},x.scout&&typeof x.scout==='object'?x.scout:{});
 const bestaand=Object.keys(o).find(q=>q===k||(o[q]&&o[q].x&&(q.endsWith(k)||k.endsWith(q))))||k;
 o[bestaand]={n:String(naam).slice(0,60),x:String(tekst||'').trim().slice(0,MAXST),d:naamIk().slice(0,40),t:Date.now()};
 // maximaal 40 tegenstanders bewaren (lege = verwijderde tellen mee tot ze de oudste zijn)
 const ks=Object.keys(o).sort((p,q)=>(o[q].t||0)-(o[p].t||0));ks.slice(MAXSC).forEach(q=>delete o[q]);
 x.scout=o;x.t=Date.now();bewaarTeams(a);
}
// hoe winnen en verliezen ze hun sets: per setnummer, spannende sets, marge, terugkomen
function setProfiel(res){
 const per=[0,1,2,3,4].map(()=>({w:0,n:0})),P={per,nauw:{w:0,n:0},mw:0,nw:0,mv:0,nv:0,na1V:{n:0,w:0},na1W:{n:0,v:0},sets:0};
 res.forEach(r=>{const ss=(r.sets||[]).map(x=>x.split('-').map(Number)).filter(x=>x.length===2&&!isNaN(x[0]));
  ss.forEach((x,i)=>{const win=x[0]>x[1],d=Math.abs(x[0]-x[1]);P.sets++;if(per[i]){per[i].n++;if(win)per[i].w++;}
   if(d<=3){P.nauw.n++;if(win)P.nauw.w++;}if(win){P.mw+=d;P.nw++;}else{P.mv+=d;P.nv++;}});
  if(ss.length){if(ss[0][0]<ss[0][1]){P.na1V.n++;if(r.u==='W')P.na1V.w++;}else{P.na1W.n++;if(r.u==='V')P.na1W.v++;}}});
 const pc=(a,b)=>b?a/b:0;
 // korte zinnen, alleen als er genoeg sets zijn om iets te zeggen
 const z=[],eerst=per[0],rest=per.slice(1,3).reduce((a,x)=>({w:a.w+x.w,n:a.n+x.n}),{w:0,n:0}),slot=per.slice(3).reduce((a,x)=>({w:a.w+x.w,n:a.n+x.n}),{w:0,n:0});
 if(eerst.n>=3&&rest.n>=3){const d=pc(eerst.w,eerst.n)-pc(rest.w,rest.n);
  if(d>=.2)z.push(['let','Sterk begin: ze winnen '+eerst.w+' van de '+eerst.n+' eerste sets, maar minder van de sets daarna. Zorg dat je scherp begint.']);
  else if(d<=-.2)z.push(['kans','Trage starter: ze verliezen vaak de eerste set ('+(eerst.n-eerst.w)+' van de '+eerst.n+'). Kans om meteen voorsprong te nemen.']);}
 if(slot.n>=3&&(eerst.n+rest.n)>=5){const d=pc(slot.w,slot.n)-pc(eerst.w+rest.w,eerst.n+rest.n);
  if(d>=.2)z.push(['let','Sterk slot: in de vierde en vijfde set winnen ze '+slot.w+' van de '+slot.n+'. Niet verslappen aan het eind.']);
  else if(d<=-.2)z.push(['kans','Zakt weg aan het eind: in de vierde en vijfde set winnen ze maar '+slot.w+' van de '+slot.n+'.']);}
 if(P.nauw.n>=3){const p=pc(P.nauw.w,P.nauw.n);
  if(p>=.65)z.push(['let','Sterk in spannende sets (3 punten verschil of minder): '+P.nauw.w+' van de '+P.nauw.n+' gewonnen.']);
  else if(p<=.35)z.push(['kans','Wankel in spannende sets (3 punten verschil of minder): maar '+P.nauw.w+' van de '+P.nauw.n+' gewonnen. Blijf in de buurt, dan kantelt het vaak.']);}
 if(P.na1V.n>=2&&P.na1V.w/P.na1V.n>=.5)z.push(['let','Komt vaak terug: na verlies van de eerste set wonnen ze toch '+P.na1V.w+' van de '+P.na1V.n+' wedstrijden.']);
 if(P.nw>=4&&P.mw/P.nw>=8)z.push(['let','Als ze een set winnen, is het vaak ruim (gemiddeld '+Math.round(P.mw/P.nw)+' punten verschil).']);
 if(P.nv>=4&&P.mv/P.nv>=8)z.push(['kans','Als ze een set verliezen, is het vaak ruim (gemiddeld '+Math.round(P.mv/P.nv)+' punten verschil): ze kunnen instorten.']);
 P.zinnen=z;return P;
}
function tegHtml(t){
 const HM=window.HM,W=window.VVW_WED;
 const w=volgendeW(t),opp=tegVan(w),sc=opp?scoutVan(t,opp):null;
 let h='';
 if(!w){h+='<p class="mj-geen" style="margin-top:8px">Geen komende wedstrijd gevonden voor '+esc(t.team)+'. Zodra er een wedstrijd in het programma staat, zie je hier alles over de tegenstander.</p>';}
 else{
  const d=new Date(w.t),thuis=HM.isThuis(w),I=W&&W.info?W.info(w,()=>{if(window.mijnVerversen)mijnVerversen();}):null,A=I&&I.A;
  h+='<div class="mj-tg-kop"><div><small>'+esc(HM.dag(d))+' · '+esc(HM.tijd(d))+' · '+(thuis?'thuis':'uit')+'</small><h3>'+esc(kortNaam(opp))+'</h3></div>'
   +'<button type="button" class="mj-klein" data-a="wedpag">Wedstrijdpagina</button></div>';
  // plek en vorm
  const z=A&&A.zij;let plek=z?[z.pos,A.aantal]:null;if(!plek)try{plek=HM.plek(w.team,opp);}catch(e){}
  const vormS=z?z.res.slice(-5).map(r=>r.u).join(''):'';
  h+='<div class="mj-kpi">'+(plek?'<div><b>#'+plek[0]+'</b><span>van '+plek[1]+' in de stand</span></div>':'')
   +(z?'<div><b>'+z.p+'</b><span>punten ('+z.res.length+' gespeeld)</span></div><div><b>'+z.sv+'–'+z.st+'</b><span>sets voor–tegen</span></div>':'')
   +(A&&A.prog?'<div><b>'+Math.round(100*A.prog.winst)+'%</b><span>kans dat wij winnen</span></div>':'')+'</div>';
  if(HM.mini(w.team))h+='<p class="note">Bij de mini’s is er geen stand; hieronder wel eerdere uitslagen en je notities.</p>';
  else if(HM.isBeker(w))h+='<p class="note">Bekerwedstrijd: er is geen gezamenlijke stand, dus geen vorm en setcijfers uit de poule.</p>';
  else if(!I||!I.klaar)h+='<p class="note">Stand en uitslagen van de tegenstander laden&hellip;</p>';
  else if(!z)h+='<p class="note">'+(I.fout?'De stand kon niet worden geladen (geen internet?).':'De tegenstander staat (nog) niet in de stand van deze poule.')+'</p>';
  if(z&&z.res.length){
   const L=z.res.slice(-5).reverse();
   h+='<h3>Vorm: laatste '+L.length+'</h3><div class="mj-tg-vorm hm-vorm">'+HM.bolL(vormS)+'<small>oudste links, nieuwste rechts</small></div><ul class="mj-tg-l">'+L.map(r=>{const tg=A.T[r.teg],ons=tg&&HM.isW(tg.naam);
    return '<li><i class="mj-tg-c '+(r.u==='W'?'w':r.u==='V'?'v':'g')+'">'+r.a+'-'+r.b+'</i><span><b>'+(r.u==='W'?'Won van ':r.u==='V'?'Verloor van ':'Gelijk tegen ')+esc(kortNaam(tg?tg.naam:'?'))+'</b>'+(tg?' <span class="hm-r">#'+tg.pos+'</span>':'')+(ons?' <em class="mj-ons">ons team</em>':'')
     +'<small>'+esc(new Date(r.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'}))+(r.sets.length?' · '+esc(r.sets.join(', ')):'')+'</small></span></li>';}).join('')+'</ul>';
   // sets
   const P=setProfiel(z.res);
   if(P.sets){
    h+='<h3>Zo winnen en verliezen ze sets</h3><div class="mj-bars">'+P.per.map((x,i)=>x.n?'<div><span>Set '+(i+1)+'</span><i><em style="width:'+Math.round(100*x.w/x.n)+'%"></em></i><b>'+x.w+' van '+x.n+'</b></div>':'').join('')
     +(P.nauw.n?'<div><span>Spannend (≤3)</span><i><em style="width:'+Math.round(100*P.nauw.w/P.nauw.n)+'%"></em></i><b>'+P.nauw.w+' van '+P.nauw.n+'</b></div>':'')+'</div>'
     +'<p class="note">Gewonnen sets per setnummer'+(P.nw?'; gewonnen sets gemiddeld met '+Math.round(P.mw/P.nw)+' punten verschil':'')+(P.nv?', verloren sets met '+Math.round(P.mv/P.nv):'')+'.</p>';
    if(P.zinnen.length)h+='<ul class="mj-tg-z">'+P.zinnen.map(([k,x])=>'<li class="'+k+'">'+(k==='kans'?'&#9650; ':'&#9888; ')+esc(x)+'</li>').join('')+'</ul>';
   }
  }
  // eerdere uitslagen tegen hen (hele seizoen, ook beker)
  const D=HM.D,ok=skey(opp),zelfde=n=>{const x=skey(n);return x===ok||x.endsWith(ok)||ok.endsWith(x);};
  const U=D&&Array.isArray(D.u)?D.u.filter(u=>u.team===w.team&&zelfde(HM.isW(u.a)?u.b:u.a)).sort((a,b)=>b.t-a.t):[];
  h+='<h3>Eerder tegen '+esc(kortNaam(opp))+'</h3>';
  if(!U.length)h+='<p class="mj-geen">Dit seizoen nog niet tegen elkaar gespeeld.</p>';
  else h+='<ul class="mj-tg-l mj-tg-u">'+U.map(u=>{const wij=HM.isW(u.a),a=wij?u.sa:u.sb,b=wij?u.sb:u.sa,c=a>b?'w':a<b?'v':'g';
   // setstanden zoals bij de uitslag (eerstgenoemde team eerst), net als de set-blokjes van het puntenverloop
   const sets=String(u.sets||'').split(/,\s*/).filter(Boolean);
   return '<li><i class="mj-tg-c '+c+'" title="'+(c==='w'?'Gewonnen':c==='v'?'Verloren':'Gelijk')+'">'+a+'-'+b+'</i><span><b>'+esc(kortNaam(u.a))+' – '+esc(kortNaam(u.b))+' '+u.sa+'-'+u.sb+'</b> '+HM.bekerTag(u)
    +'<small>'+esc(new Date(u.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'}))+(sets.length?' · '+esc(sets.join(', ')):'')+'</small>'
    +(HM.uitslagVerloop?'<span class="mj-tg-uv">'+HM.uitslagVerloop(u)+'</span>':'')+'</span></li>';}).join('')+'</ul>';
 }
 // scoutingnotities
 h+='<h3>Scoutingnotities'+(opp?' over '+esc(kortNaam(opp)):'')+'</h3>';
 if(opp){
  h+='<p class="note">'+(t.gid?'Alle trainers van '+esc(t.team)+' zien en wijzigen deze notities.':'Alleen jij ziet deze notities'+(window.vvwAcc&&vvwAcc.aan&&vvwAcc.aan()?' (ook op je andere apparaten).':'.'))+' Ze blijven bewaard voor de volgende keer tegen dit team.</p>'
   +'<form class="mj-form" id="mjScout" novalidate><textarea name="x" rows="5" maxlength="'+MAXST+'" placeholder="Bijv. nummer 7 slaat hard diagonaal; pass van hun libero is zwak; spelverdeler speelt in nood altijd buiten.">'+esc(scDraft&&scDraft.k===skey(opp)?scDraft.x:sc?sc.x:'')+'</textarea>'
   +'<div class="mj-tg-tips">'+SCOUT_TIPS.map(x=>'<button type="button" data-tip="'+esc(x)+'">+ '+esc(x)+'</button>').join('')+'</div>'
   +'<div class="mj-act" style="margin:0"><button type="submit">Bewaren</button>'+(sc?'<button type="button" class="mj-2" data-a="scweg">'+(scZeker===sc.k?'Zeker weten?':'Notitie wissen')+'</button>':'')+'</div>'
   +(sc?'<p class="note" style="margin:0">Laatst bewaard'+(sc.d?' door '+esc(sc.d):'')+(sc.t?' op '+esc(new Date(sc.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'long'})):'')+'.</p>':'')+'</form>';
 }
 const oud=scoutL(t).filter(x=>!opp||x.k!==(sc&&sc.k));
 if(oud.length)h+='<details class="mj-tg-oud"'+(scOud||!opp?' open':'')+'><summary>Notities over andere tegenstanders ('+oud.length+')</summary><ul class="mj-tg-n">'
  +oud.map(x=>'<li><b>'+esc(kortNaam(x.n))+'</b><small>'+(x.d?esc(x.d)+' · ':'')+esc(new Date(x.t||0).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'}))+'</small><p>'+esc(x.x).replace(/\n/g,'<br>')+'</p></li>').join('')+'</ul></details>';
 return h+'<p class="note">Stand, vorm en uitslagen: Nevobo (dit seizoen, de poule van de volgende wedstrijd).</p>';
}

// --- aanwezigheid ---
function aanwHtml(t,P){
 if(!aDatum)aDatum=vandaag();
 const L=aanwL(t),r=L.find(x=>x.d===aDatum),aan=new Set((r?r.s:[]).map(x=>String(x).toLowerCase()));
 const n=P.filter(p=>aan.has(p.naam.toLowerCase())).length,nv=niveaus().find(x=>x.id===t.niv),mini=!!(nv&&nv.mini);
 const trs=window.vvwMijnLijst?vvwMijnLijst():[];
 let h='<h3 style="margin-top:4px">Aanwezig bij de training</h3><div class="mj-rij"><label class="mj-dl">Datum <input type="date" id="mjAd" value="'+esc(aDatum)+'"></label>'
  +'<span class="mj-teller"><b>'+n+'</b> van '+P.length+' aanwezig</span></div>';
 if(!P.length)return h+'<p class="mj-geen">Zet eerst je spelers bij Overzicht (alleen voornamen).</p>';
 h+='<div class="mj-aanw">'+P.map((p,i)=>'<button type="button" data-aw="'+i+'" aria-pressed="'+aan.has(p.naam.toLowerCase())+'">'+(aan.has(p.naam.toLowerCase())?'&#10003; ':'')+esc(p.naam)+'</button>').join('')+'</div>'
  +'<div class="mj-act" style="margin:8px 0"><button type="button" class="mj-klein" data-a="allen">Iedereen aanwezig</button><button type="button" class="mj-klein" data-a="niemand">Niemand</button></div>';
 h+='<label class="mj-dl" style="display:grid;gap:4px;margin:6px 0">Training van deze dag (voor de seizoensplanning)<select id="mjAtr"><option value="">Geen (of nog niet gekozen)</option>'
  +trs.map(x=>'<option value="'+x.s+x.i+'"'+(r&&r.tr&&r.tr.n===x.name?' selected':'')+'>'+esc(x.name)+' ('+esc(x.soort)+')</option>').join('')+'</select></label>';
 const max=mini?18:12,min=mini?2:4,nn=Math.max(min,Math.min(max,n));
 h+='<div class="mj-act"><button type="button" data-a="maakaanw"'+(n?'':' disabled')+'>Training maken voor '+(n||'de')+' aanwezigen</button></div>'
  +(n&&n!==nn?'<p class="note">'+(mini?'Mini-trainingen':'Trainingen jeugd &amp; senioren')+' gaan uit van '+min+' tot '+max+' spelers; de training wordt gemaakt voor '+nn+'.</p>':'')
  +'<p class="note">De app vult een nieuwe training'+(mini?' (mini’s level '+nv.mini+')':' (jeugd &amp; senioren)')+' met oefeningen die passen bij het aantal aanwezigen. Vastgezette oefeningen blijven staan.</p>';
 const oud=L.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,12);
 if(oud.length)h+='<h3>Eerdere trainingen</h3><ul class="mj-hist">'+oud.map(x=>'<li><button type="button" class="mj-open" data-ad="'+esc(x.d)+'"><b>'+esc(nlDatum(x.d))+'</b><small>'+(Array.isArray(x.s)?x.s.length:0)+' aanwezig'+(x.tr&&x.tr.n?' · '+esc(x.tr.n):'')+'</small></button><button type="button" class="mj-weg" data-adw="'+esc(x.d)+'" aria-label="Verwijder '+esc(nlDatum(x.d))+'">'+(aWeg===x.d?'Zeker?':'&times;')+'</button></li>').join('')+'</ul>';
 return h;
}
function zetAanw(t,fn){const a=teamsL(),x=a[keuze];if(!x)return;let L=aanwL(x);let r=L.find(y=>y.d===aDatum);if(!r){r={d:aDatum,s:[]};L.push(r);}
 fn(r);L=L.filter(y=>y.s.length||y.tr).sort((p,q)=>p.d.localeCompare(q.d)).slice(-60);x.aanw=L;x.t=Date.now();bewaarTeams(a);}
// thema's en minuten van een bewaarde training (voor de seizoensplanning)
function themasVan(s,i){
 if(s==='m'){const a=get('vvw.trainingen',[])[i];return a&&window.miniThemas?{n:a.name,m:1,th:miniThemas(a.code)}:null;}
 const a=get('vvw.senioren.bewaard',[])[i];if(!a)return null;const th={};(Array.isArray(a.items)?a.items:[]).forEach(x=>{if(x&&x.th&&x.id)th[x.th]=(th[x.th]||0)+(+x.min||0);});return {n:a.name,th};
}

// --- leerdoelen per speler ---
function doelHtml(t,P){
 const l=LL();if(!t.niv)return '<p class="mj-geen">Kies eerst het niveau van de Leerlijn bij <b>Wijzigen</b>.</p>';
 const R=l?l.rijen(t.niv):[];if(!R.length)return '<p class="mj-geen">De Leerlijn wordt geladen&hellip;</p>';
 const S=P.filter(p=>p.k.length);
 if(!S.length)return '<p class="mj-geen">Nog geen spelervolgkaarten voor dit team. Vul bij Overzicht een kaart in; dan zie je hier per speler welke leerdoelen gehaald zijn.</p>';
 // per speler de nieuwste beoordeling van elk leerdoel (uit alle kaarten, nieuwste eerst)
 const sc=S.map(p=>{const o={};p.k.forEach(k=>Object.keys(k.s||{}).forEach(q=>{if(!(q in o))o[q]=k.s[q];}));return o;});
 let h='<h3 style="margin-top:4px">Leerdoelen '+esc(nivNaam(t.niv))+'</h3><p class="note">Per speler de laatste beoordeling. Gehaald = + of ++. Tik op een naam voor een nieuwe kaart.</p>'
  +'<div class="mj-dw"><table class="mj-doel"><thead><tr><th>Leerdoel</th>'+S.map((p,i)=>'<th class="s"><button type="button" class="mj-nm" data-nk="'+P.indexOf(p)+'">'+esc(p.naam.slice(0,8))+'</button></th>').join('')+'<th class="s">Gehaald</th></tr></thead><tbody>';
 let gr='',tot=0,geh=0;
 R.forEach(([g,x])=>{const q=l.sleutel(g,x);if(g!==gr){gr=g;h+='<tr class="g"><td colspan="'+(S.length+2)+'">'+esc(g)+'</td></tr>';}
  let n=0;h+='<tr><td>'+esc(x)+'</td>'+sc.map(o=>{const v=o[q];if(v==='+'||v==='++')n++;return '<td class="s'+(v in WAARDE?' s'+WAARDE[v]:'')+'">'+esc(v||'')+'</td>';}).join('')+'<td class="s"><b>'+n+'/'+S.length+'</b></td></tr>';tot+=S.length;geh+=n;});
 h+='</tbody></table></div><p class="note">Samen '+geh+' van de '+tot+' leerdoelen gehaald ('+(tot?Math.round(100*geh/tot):0)+'%).</p>';
 return h;
}

// --- basisopstelling 5-1 ---
const ROLLEN=[['SV','Spelverdeler'],['DIA','Diagonaal'],['PL1','Passer-loper 1'],['PL2','Passer-loper 2'],['MID1','Midden 1'],['MID2','Midden 2'],['LIB','Libero']];
function opstHtml(t,P){
 const o=t.opst||{},namen=P.map(p=>p.naam);
 let h='<h3 style="margin-top:4px">Basisopstelling 5-1</h3><p class="note">Kies per rol een speler. De rollen blijven dezelfde in alle zes rotaties; op het tabblad 5-1 rotaties zie je daarna de namen in het veld (ook in 3D).</p>'
  +'<div class="mj-opst">'+ROLLEN.map(([k,n])=>'<label><span><b>'+k+'</b> '+n+'</span><select data-rol="'+k+'"><option value="">&mdash;</option>'
   +namen.concat(o[k]&&!namen.includes(o[k])?[o[k]]:[]).map(x=>'<option'+(o[k]===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>').join('')+'</div>';
 if(!namen.length)h+='<p class="mj-geen">Zet eerst je spelers bij Overzicht.</p>';
 const n=ROLLEN.filter(([k])=>o[k]).length;
 h+='<div class="mj-act"><button type="button" data-a="rotnamen"'+(n?'':' disabled')+'>Bekijk de rotaties met namen</button><button type="button" class="mj-2" data-a="opstdeel"'+(n?'':' disabled')+'>Deel via WhatsApp</button></div>';
 return h;
}
function opstTekst(t){
 const o=t.opst||{};let s='Basisopstelling '+t.team+' (5-1)\n'+ROLLEN.filter(([k])=>o[k]).map(([k,n])=>n+': '+o[k]).join('\n');
 try{if(typeof rotPos==='function'){const p=rotPos(1),v=Object.keys(p).sort((a,b)=>p[a]-p[b]);s+='\n\nBeginopstelling (rotatie 1):\n'+v.map(k=>'Pos '+p[k]+': '+k+(o[k]?' ('+o[k]+')':'')).join('\n');}}catch(e){}
 return s+'\n\nBekijk de rotaties in de app: '+appLink();
}

// --- seizoensplanning ---
function seizHtml(t){
 const nv=niveaus().find(x=>x.id===t.niv),mini=!!(nv&&nv.mini),st=seizoenStart();
 const L=aanwL(t).filter(r=>r.d>=st),met=L.filter(r=>r.tr&&r.tr.th);
 const NM=mini?(window.miniLLNamen?miniLLNamen():{}):(window.SENTHN||{}),K=mini?Object.keys(NM):(window.SENTHK||Object.keys(NM));
 const tot={};met.forEach(r=>Object.keys(r.tr.th).forEach(k=>{tot[k]=(tot[k]||0)+(+r.tr.th[k]||0);}));
 const max=Math.max(1,...Object.values(tot));
 let h='<h3 style="margin-top:4px">Seizoen '+st.slice(0,4)+'-'+(+st.slice(0,4)+1)+'</h3>'
  +'<div class="mj-kpi"><div><b>'+L.length+'</b><span>trainingen afgevinkt</span></div><div><b>'+met.length+'</b><span>met training erbij</span></div>'
  +(L.length?'<div><b>'+Math.round(L.reduce((a,r)=>a+r.s.length,0)/L.length*10)/10+'</b><span>gemiddeld aanwezig</span></div>':'')+'</div>';
 if(!met.length)return h+'<p class="mj-geen">Nog geen trainingen met thema’s. Kies bij <b>Aanwezig</b> per datum welke (bewaarde) training je gaf; dan zie je hier welke thema’s al aan bod kwamen en welke nog niet.</p>';
 const ged=K.filter(k=>tot[k]).sort((a,b)=>tot[b]-tot[a]),niet=K.filter(k=>!tot[k]&&!['wu','insp','cool'].includes(k));
 h+='<h3>Al gedaan</h3><div class="mj-bars">'+ged.map(k=>'<div><span>'+esc(NM[k]||k)+'</span><i><em style="width:'+Math.round(100*tot[k]/max)+'%"></em></i><b>'+tot[k]+' min</b></div>').join('')+'</div>';
 if(niet.length)h+='<h3>Nog niet gedaan</h3><div class="mj-niet">'+niet.map(k=>'<span>'+esc(NM[k]||k)+'</span>').join('')+'</div>';
 return h+'<p class="note">Gebaseerd op de trainingen die je bij Aanwezig aan een datum hebt gekoppeld, vanaf 1 augustus.</p>';
}

// --- scorebord bovenaan Mijn team (front-end 1.1, december 2026) ---
// Grote cijfers (plek, punten, sets, aanwezig) en de vorm van de laatste wedstrijden, uit de Nevobo-gegevens van home.js.
function onsSets(w){const H=window.HM;const wij=H&&(H.isW(w.a)||(H.isX&&H.isX(w.a)));return wij?[w.sa,w.sb]:[w.sb,w.sa];}
function heldHtml(t,P){
 const H=window.HM,st=seizoenStart(),j=+st.slice(0,4);
 const nm=String(t.team||''),m=/^(.*?)(\s*\d+)$/.exec(nm);
 let h='<div class="mj-held"><div class="mj-lbl">Mijn team · seizoen '+j+'/'+String(j+1).slice(2)+'</div>'
  +'<div class="mj-hk"><h2 class="mj-hn">'+(m?esc(m[1])+'<em>'+esc(m[2])+'</em>':esc(nm))+'</h2>'
  +'<div class="mj-hb"><button type="button" class="mj-klein" data-a="wijzig">Wijzigen</button>'+(t.gid?'':' <button type="button" class="mj-klein" data-a="ontkoppel">'+(form===false?'Zeker weten?':'Ontkoppelen')+'</button>')+'</div></div>'
  +(t.niv?'<span class="mj-niv">Leerlijn '+esc(((niveaus().find(x=>x.id===t.niv)||{}).naam)||nivNaam(t.niv))+'</span>':'');
 if(tab!=='over')return h+'</div>';
 // cijfers
 const tiles=[];
 try{const T=H&&H.S&&H.S.tabel&&H.S.tabel[t.team];if(T){const r=T.rij.find(x=>H.isW(x[1]||'')&&H.teamVan(x[1])===t.team);
  if(r){tiles.push([r[0]+'<em>e</em>','plek van '+T.rij.length]);tiles.push([esc(r[3]??'–'),'punten']);
   const sv=+r[4]||0,sa=+r[5]||0;if(sv+sa)tiles.push([Math.round(100*sv/(sv+sa))+'<em>%</em>','sets gewonnen']);}}}catch(e){}
 const U=(H&&H.D&&Array.isArray(H.D.u)?H.D.u:[]).filter(w=>w.team===t.team&&isFinite(w.sa)&&isFinite(w.sb)).sort((a,b)=>a.t-b.t);
 if(!tiles.length&&U.length){const g=U.filter(w=>{const o=onsSets(w);return o[0]>o[1];}).length;tiles.push([g+'<em>/'+U.length+'</em>','gewonnen']);}
 const L=aanwL(t).filter(r=>r.d>=st);
 if(L.length&&P.length)tiles.push([Math.round(100*L.reduce((a,r)=>a+r.s.length,0)/L.length/P.length)+'<em>%</em>','aanwezig bij training']);
 else if(P.length)tiles.push([P.length,'spelers']);
 if(tiles.length)h+='<div class="mj-stats">'+tiles.slice(0,4).map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
 // vorm: laatste 8 wedstrijden als staafjes boven (gewonnen) en onder (verloren) de lijn
 const V=U.slice(-8);
 if(V.length){
  const bars=V.map(w=>{const o=onsSets(w),d=o[0]-o[1],teg=H.isW(w.a)?w.b:w.a,win=d>0;
   return '<li class="'+(win?'w':'v')+'" style="--h:'+Math.max(1,Math.abs(d))+'" title="'+esc((win?'Gewonnen ':'Verloren ')+o[0]+'-'+o[1]+' tegen '+teg+' ('+H.dag(new Date(w.t))+')')+'"><i></i><b>'+(win?'W':'V')+'</b><span>'+o[0]+'-'+o[1]+'</span></li>';}).join('');
  h+='<div class="mj-vorm"><div class="mj-vk"><b>Vorm</b><span>laatste '+V.length+' wedstrijden, setstand</span></div><ol class="mj-vb" aria-label="Vorm: '+esc(V.map(w=>{const o=onsSets(w);return (o[0]>o[1]?'gewonnen ':'verloren ')+o[0]+'-'+o[1];}).join(', '))+'">'+bars+'</ol></div>';
 }
 return h+'</div>';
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
 return '<form class="mj-form" id="mjForm" novalidate><label>Team<select name="t"'+(t&&t.gid?' disabled title="Gekoppeld door de beheerder"':'')+'>'+teamOpties(t?t.team:'')+'</select></label>'
  +'<label id="mjAnder" hidden>Naam van het team<input name="a" maxlength="40" placeholder="Bijv. MB 1"></label>'
  +'<label>Niveau van de Leerlijn<select name="n">'+(N.length?'<option value="">Kies het niveau</option>'+N.map(n=>'<option value="'+esc(n.id)+'"'+(t&&t.niv===n.id?' selected':'')+'>'+esc(n.naam)+'</option>').join(''):'<option value="">(Leerlijn wordt geladen)</option>')+'</select></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">'+(t?'Bewaren':'Koppelen')+'</button>'+(teamsL().length||form.wijzig!=null?'<button type="button" class="mj-2" data-a="annuleer">Annuleren</button>':'')+'</div></form>';
}
function teamHtml(){
 const l=LL();
 if(!l||!l.mag()){
  let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
  return '<h2>Mijn team</h2><p>Voor officiële trainers van Volleybalvereniging Woudenberg: je spelers, hun spelervolgkaarten en de Leerlijn van je team op één plek.</p>'
   +'<p class="note">'+(ingelogd?'Je bent ingelogd, maar nog niet aangewezen als trainer. De beheerder kan je toegang geven; daarna verschijnt Mijn team vanzelf.':'Log in op Home bij <b>Mijn account</b> (met Google of e-mail) en vraag de beheerder om je als trainer aan te wijzen.')+'</p>'
   +(ingelogd?'':'<div class="mj-act"><button type="button" data-a="home">Naar Home</button></div>');
 }
 const T=teamsL();
 // alleen de beheerder koppelt zelf teams; trainers krijgen hun team van de beheerder (#beheer > Trainers)
 const zelf=(()=>{try{return localStorage.getItem('vvw.rol')==='beheerder';}catch(e){return false;}})();
 if(!zelf&&form&&form.nieuw)form=null;
 if(!T.length&&!zelf)return '<h2>Mijn team</h2><p>Je bent nog niet aan een team gekoppeld.</p><p class="note">De beheerder koppelt je aan het team dat je traint. Daarna verschijnt het hier vanzelf, met dezelfde spelers, kaarten en trainingen als de andere trainers van dat team.</p>';
 if(!T.length&&!form)form={nieuw:true};
 if(form)return '<h2>'+(form.wijzig!=null?'Team wijzigen':T.length?'Nog een team koppelen':'Mijn team koppelen')+'</h2>'
  +(T.length?'':'<p class="note">Kies het team dat je traint. Daarna zie je hier je spelers met hun laatste spelervolgkaart, maak je met één tik een nieuwe kaart en open je de Leerlijn van je team.</p>')+formHtml();
 if(keuze>=T.length)keuze=0;
 const t=T[keuze],P=spelers(t),HM=window.HM,club=HM&&HM.teams&&HM.teams().includes(t.team);
 let h='';
 if(T.length>1||(zelf&&T.length<MAXT))h+='<div class="mj-chips">'+T.map((x,i)=>'<button type="button" data-tk="'+i+'" aria-pressed="'+(i===keuze)+'"'+(x.gid?' title="Gedeeld team, gekoppeld door de beheerder"':' title="Persoonlijk team, alleen voor jou"')+'>'+(x.gid?'&#128101; ':'&#9733; ')+esc(x.team)+'</button>').join('')+(zelf&&T.length<MAXT?'<button type="button" data-a="extra">+ Team</button>':'')+'</div>';
 h+=heldHtml(t,P);
 if(t.gid)h+=gedeeldHtml(t);
 else h+='<p class="note mj-ged">&#128274; Persoonlijk team: alleen jij ziet wat je hier invult. Een gedeeld team met de andere trainers koppelt de beheerder.</p>';
 if(!t.gid&&tab==='trg')tab='over';
 h+='<div class="mj-tabs" role="tablist">'+(t.gid?TABS_G:TABS).map(([k,n])=>'<button type="button" role="tab" data-tab="'+k+'" aria-selected="'+(tab===k)+'">'+n+'</button>').join('')+'</div>';
 if(tab==='aanw')return h+aanwHtml(t,P);
 if(tab==='doel')return h+doelHtml(t,P);
 if(tab==='opst')return h+opstHtml(t,P);
 if(tab==='seiz')return h+seizHtml(t);
 if(tab==='trg')return h+trgHtml(t);
 if(tab==='teg')return h+tegHtml(t);
 h+=wedHtml(t);
 h+='<div class="mj-act"><button type="button" data-a="kaart">Nieuwe spelervolgkaart</button>'
  +'<button type="button" class="mj-2" data-a="leerlijn">Leerlijn'+(t.niv?' '+esc(nivNaam(t.niv)):'')+'</button>'
  +'<button type="button" class="mj-2" data-a="training">Training maken</button>'
  +(club?'<button type="button" class="mj-2" data-a="wedstrijden">Programma en stand</button>':'')+'</div>';
 h+='<h3>Spelers'+(P.length?' ('+P.length+')':'')+'</h3>';
 h+=P.length?'<ul class="mj-sp">'+P.map((p,i)=>spelerHtml(p,i,t)).join('')+'</ul>'
  :'<p class="mj-geen">Nog geen spelers. Zet hieronder de voornamen van je spelers, of vul meteen een spelervolgkaart in met teamnaam '+esc(t.team)+'.</p>';
 h+='<form class="mj-add" id="mjAdd" novalidate><input name="n" maxlength="40" placeholder="Voornaam van een speler" aria-label="Voornaam van een speler" autocomplete="off"><button type="submit">Toevoegen</button></form>'
  +'<p class="note">Alleen voornamen. Spelers en kaarten horen bij dit team als de teamnaam op de kaart gelijk is ('+esc(t.team)+'). '+(t.gid?'De spelerslijst en de kaarten met deze teamnaam deel je met de andere trainers van dit team.':'Je kaarten en je spelerslijst ziet alleen jij.')+'</p>';
 return h;
}

// ---------- Mijn trainingen ----------
// het gedeelde team waarmee je een training deelt: het gekozen team als dat gedeeld is, anders het eerste gedeelde
function deelTeam(){const T=teamsL();return (T[keuze]&&T[keuze].gid)?T[keuze]:T.find(x=>x.gid)||null;}
// in Mijn team: kort blok met de laatste 3 trainingen; alles staat op de pagina Mijn trainingen (knop in het menu en op Home)
function trHtml(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 return '<div class="mj-k"><h2>Mijn trainingen</h2>'+(L.length?'<button type="button" class="mj-klein" data-a="alletr">Alle trainingen ('+L.length+') &#8250;</button>':'')+'</div>'
  +(L.length?'<ul class="mj-tr" style="margin-top:10px">'+L.slice(0,3).map(x=>'<li><button type="button" class="mj-open" data-tr="'+x.s+x.i+'"><b>'+esc(x.name)+'</b><small>'+esc(x.soort)+(x.t?' · bewaard '+D(x.t):'')+'</small></button></li>').join('')+'</ul>'
   +'<p class="note">Kopie maken, naam wijzigen, delen of verwijderen doe je bij <b>Alle trainingen</b>.</p>'
   :'<p class="mj-geen">Nog geen bewaarde trainingen. Maak een training en kies <b>Bewaar</b>; dan staat hij hier.</p>')
  +'<div class="mj-act"><button type="button" data-a="nieuwm">Nieuwe training mini’s</button><button type="button" data-a="nieuws">Nieuwe training jeugd &amp; senioren</button></div>';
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
 const ae=document.activeElement,sf=ae&&v.contains(ae)&&ae.closest&&ae.closest('#mjScout')&&ae.name==='x'?[ae.selectionStart,ae.selectionEnd]:null;
 v.innerHTML='<div class="mj"><section class="card mj-team">'+teamHtml()+'</section><section class="card mj-trs">'+trHtml()+'</section></div>';
 koppel(v);if(f&&$('mjAdd'))$('mjAdd').n.focus();
 if(sf&&$('mjScout')){const x=$('mjScout').x;x.focus();try{x.setSelectionRange(sf[0],sf[1]);}catch(e){}}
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
  fm.onsubmit=e=>{e.preventDefault();let naam=fm.t.disabled?(teamsL()[form.wijzig]||{}).team:fm.t.value==='__ander'?fm.a.value.trim().slice(0,40):fm.t.value;
   if(!naam){(fm.t.value==='__ander'?fm.a:fm.t).focus();return;}
   const a=teamsL(),i=form&&form.wijzig!=null?form.wijzig:-1;
   if(a.some((x,j)=>j!==i&&zelfdeTeam(x.team,naam))){melding(naam+' is al gekoppeld');return;}
   const oud=i>=0?a[i]:{spelers:[]};const x=oud.gid?Object.assign({},oud,{niv:fm.n.value||'',t:Date.now()}):{team:naam,niv:fm.n.value||'',spelers:Array.isArray(oud.spelers)?oud.spelers:[],t:Date.now()};
   if(i>=0)a[i]=x;else{a.push(x);keuze=a.length-1;}
   try{localStorage.setItem(KK,String(keuze));}catch(e){}
   form=null;bewaarTeams(a);melding(i>=0?'Team bijgewerkt':naam+' is nu jouw team');teken();};
 }
 on('[data-tab]',b=>{tab=b.dataset.tab;aWeg=null;teken();});
 on('[data-a="wedpag"]',()=>{const w=volgendeW(t);if(w&&window.VVW_WED)VVW_WED.open(w);});
 // tegenstander: scoutingnotities en puntenverloop
 const scf=$('mjScout');
 if(scf){const opp=tegVan(volgendeW(t));
  scf.x.oninput=()=>{scDraft={k:skey(opp),x:scf.x.value};};
  scf.onsubmit=e=>{e.preventDefault();if(!opp)return;bewaarScout(opp,scf.x.value);scZeker=null;scDraft=null;melding(scf.x.value.trim()?'Notitie over '+kortNaam(opp)+' bewaard':'Notitie gewist');teken();};
  v.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{const x=scf.x,r=x.value.replace(/\s+$/,'');x.value=(r?r+'\n':'')+'• '+b.dataset.tip+': ';scDraft={k:skey(opp),x:x.value};x.focus();try{x.setSelectionRange(x.value.length,x.value.length);}catch(e){}});
  on('[data-a="scweg"]',()=>{const sc=scoutVan(t,opp);if(!sc)return;if(scZeker!==sc.k){scZeker=sc.k;teken();return;}scZeker=null;bewaarScout(opp,'');scDraft=null;melding('Notitie gewist');teken();});}
 const od=v.querySelector('.mj-tg-oud');if(od)od.ontoggle=()=>{scOud=od.open;};
 if(tab==='teg'&&window.HM&&HM.koppelVerloop)HM.koppelVerloop(v);
 // aanwezigheid
 const ad=$('mjAd');if(ad)ad.onchange=()=>{aDatum=ad.value||vandaag();aWeg=null;teken();};
 on('[data-aw]',b=>{const p=P[+b.dataset.aw];if(!p)return;zetAanw(t,r=>{const i=r.s.findIndex(x=>String(x).toLowerCase()===p.naam.toLowerCase());if(i<0)r.s.push(p.naam);else r.s.splice(i,1);});teken();});
 on('[data-a="allen"]',()=>{zetAanw(t,r=>{r.s=P.map(p=>p.naam);});teken();});
 on('[data-a="niemand"]',()=>{zetAanw(t,r=>{r.s=[];});teken();});
 const atr=$('mjAtr');if(atr)atr.onchange=()=>{const v=atr.value;zetAanw(t,r=>{if(!v){delete r.tr;return;}const x=themasVan(v[0],+v.slice(1));if(x)r.tr={n:x.n,th:x.th};});melding(v?'Training gekoppeld aan '+nlDatum(aDatum):'Training losgekoppeld');teken();};
 on('[data-ad]',b=>{aDatum=b.dataset.ad;aWeg=null;teken();scrollTo(0,0);});
 on('[data-adw]',b=>{const d=b.dataset.adw;if(aWeg!==d){aWeg=d;teken();return;}aWeg=null;const a=teamsL(),x=a[keuze];x.aanw=aanwL(x).filter(r=>r.d!==d);bewaarTeams(a);teken();});
 on('[data-a="maakaanw"]',()=>{const r=aanwL(t).find(x=>x.d===aDatum),n=r?r.s.length:0;if(!n)return;const nv=niveaus().find(x=>x.id===t.niv);
  if(nv&&nv.mini){setView('gen');if(window.miniAantal)miniAantal(n,nv.mini);}
  else{setView('sen');if(window.senAantal){senAantal(n);if(window.senGen)senGen();}}
  melding('Training voor '+n+' aanwezigen');scrollTo(0,0);});
 // opstelling
 v.querySelectorAll('[data-rol]').forEach(sl=>sl.onchange=()=>{const a=teamsL(),x=a[keuze];x.opst=Object.assign({},x.opst||{});if(sl.value)x.opst[sl.dataset.rol]=sl.value;else delete x.opst[sl.dataset.rol];x.t=Date.now();bewaarTeams(a);teken();});
 on('[data-a="rotnamen"]',()=>{window.vvwRotNamen={team:t.team,n:Object.assign({},t.opst||{})};setView('rot');scrollTo(0,0);});
 on('[data-a="opstdeel"]',()=>vvwWhatsApp(opstTekst(t)));
 // training delen: even openen (dan is de tekst er), WhatsApp starten en terug naar Mijn
 on('[data-deel]',b=>{const s=b.dataset.deel,k=s[0],i=+s.slice(1);if(!window.vvwOpenTraining)return;vvwOpenTraining(k,i);
  let tx='';try{tx=k==='m'?miniText()+'\n\nOpenen in de app: '+miniLink():senText()+'\n\nDe app: '+appLink();}catch(e){}
  if(tx)vvwWhatsApp(tx);setView('mijn');scrollTo(0,0);});
 on('[data-tr]',b=>{const s=b.dataset.tr;if(window.vvwOpenTraining)vvwOpenTraining(s[0],+s.slice(1));});
 // gedeelde trainingen van het team
 on('[data-tdeel]',b=>{const s=b.dataset.tdeel,G=deelTeam();if(!G||!TM())return;const d=get(s[0]==='m'?'vvw.trainingen':'vvw.senioren.bewaard',[])[+s.slice(1)];
  if(TM().deel(G.gid,s[0],d))melding((d.name||'Training')+' staat nu bij '+G.team+' > Trainingen');teken();});
 on('[data-trgo]',b=>{if(t&&t.gid&&TM())TM().open(t.gid,b.dataset.trgo);});
 on('[data-trgw]',b=>{const k='g'+b.dataset.trgw;if(trZeker!==k){trZeker=k;teken();return;}trZeker=null;if(t&&t.gid&&TM()){TM().weg(t.gid,b.dataset.trgw);melding('Weggehaald bij '+t.team);}teken();});
 on('[data-weg]',b=>{const s=b.dataset.weg;if(trZeker!==s){trZeker=s;teken();return;}trZeker=null;verwijderTr(s[0],+s.slice(1));teken();});
 on('[data-a="nieuwm"]',()=>{setView('gen');scrollTo(0,0);});
 on('[data-a="nieuws"]',()=>{setView('sen');scrollTo(0,0);});
 on('[data-a="alletr"]',()=>{setView('mijntr');scrollTo(0,0);});
}

// ---------- pagina Mijn trainingen (december 2026) ----------
// Eigen pagina (weergave v_mijntr) met al je bewaarde trainingen: Mini's (vvw.trainingen) en Jeugd & Senioren
// (vvw.senioren.bewaard), nieuwste bovenaan. Te openen via het menu rechtsboven, Home en Mijn team.
// Per training: openen, kopie maken, naam wijzigen, delen via WhatsApp, delen met je team en verwijderen.
// Daaronder de trainingen die in je gedeelde teams staan (team.js). Alles blijft in dezelfde opslag als voorheen,
// dus het account (account.js) en het delen met het team werken ongewijzigd.
let trZicht=false,trFilt='alle',trZoek='',trNaam=null,trWeg=null;
const LKEY=s=>s==='m'?'vvw.trainingen':'vvw.senioren.bewaard',LMAX=s=>s==='m'?50:20;
function trLijstVerversen(s){
 try{if(s==='m'&&typeof savedUI==='function')savedUI();if(s==='s'&&window.senSavedUI)senSavedUI();}catch(e){}
 try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}
 try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}
}
// "Training" -> "Training (kopie)" -> "Training (kopie 2)" ...
function kopieNaam(n,s){
 const basis=String(n||'Training').replace(/\s*\(kopie(?: \d+)?\)$/,'').slice(0,70),namen=new Set(get(LKEY(s),[]).map(x=>x&&x.name));
 let k=basis+' (kopie)',i=2;while(namen.has(k))k=basis+' (kopie '+(i++)+')';return k;
}
function kopieTr(s,i){
 const a=get(LKEY(s),[]);if(!Array.isArray(a)||!a[i])return;
 if(a.length>=LMAX(s)){melding('Je lijst is vol ('+LMAX(s)+' trainingen). Verwijder eerst een oude training.');return;}
 let c;try{c=JSON.parse(JSON.stringify(a[i]));}catch(e){return;}
 delete c.tid;delete c.tteam;c.name=kopieNaam(c.name,s);c.t=Date.now();
 a.unshift(c);if(!put(LKEY(s),a)){melding('Bewaren lukte niet');return;}
 trLijstVerversen(s);melding('Kopie gemaakt: '+c.name);
}
function hernoemTr(s,i,n){
 const a=get(LKEY(s),[]);if(!Array.isArray(a)||!a[i])return false;
 n=String(n||'').trim().replace(/\s+/g,' ').slice(0,80);if(!n)return false;
 a[i].name=n;put(LKEY(s),a);trLijstVerversen(s);melding('Naam gewijzigd');return true;
}
function gedeeldeTeams(){return teamsL().filter(x=>x.gid);}
function trPagina(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'',G=deelTeam();
 const nM=L.filter(x=>x.s==='m').length,nS=L.length-nM;
 if((trFilt==='m'&&!nM)||(trFilt==='s'&&!nS))trFilt='alle';
 const Z=L.filter(x=>trFilt==='alle'||x.s===trFilt);
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 const chip=(k,t,n)=>'<button type="button" data-flt="'+k+'" aria-pressed="'+(trFilt===k)+'">'+t+' <span>'+n+'</span></button>';
 let h='<div class="mj-k"><h2>Mijn trainingen</h2><span class="mj-niv">'+L.length+' bewaard</span></div>'
  +'<p class="note" style="margin:6px 0 0">Al je bewaarde trainingen van Mini’s en Jeugd &amp; Senioren op één plek. Tik op een training om hem te openen.</p>'
  +'<div class="mj-act"><button type="button" data-a="nieuwm">Nieuwe training mini’s</button><button type="button" data-a="nieuws">Nieuwe training jeugd &amp; senioren</button></div>';
 if(L.length){
  if(nM&&nS)h+='<div class="mj-chips" role="group" aria-label="Soort training">'+chip('alle','Alles',L.length)+chip('m','Mini’s',nM)+chip('s','Jeugd &amp; Senioren',nS)+'</div>';
  if(L.length>5)h+='<input type="search" class="mj-zoek" id="mjtZoek" placeholder="Zoek op naam" aria-label="Zoek een training op naam" value="'+esc(trZoek)+'">';
  h+='<ul class="mj-trl">'+Z.map(x=>{const id=x.s+x.i,nm=esc(x.name);
   if(trNaam===id)return '<li><form class="mj-naamf" data-nf="'+id+'"><label for="mjtNaam">Nieuwe naam</label><input id="mjtNaam" name="n" maxlength="80" value="'+nm+'" autocomplete="off">'
    +'<div class="mj-trb"><button type="submit" class="mj-1">Bewaar</button><button type="button" data-a="naamstop">Annuleer</button></div></form></li>';
   return '<li data-z="'+esc(String(x.name).toLowerCase())+'"><button type="button" class="mj-open" data-tr="'+id+'"><b>'+nm+'</b><small>'+esc(x.soort)+(x.t?' · bewaard '+D(x.t):'')+'</small></button>'
    +'<div class="mj-trb">'
    +'<button type="button" data-kopie="'+id+'" aria-label="Maak een kopie van '+nm+'">Kopie</button>'
    +'<button type="button" data-naam="'+id+'" aria-label="Wijzig de naam van '+nm+'">Naam</button>'
    +'<button type="button" class="mj-wa" data-deel="'+id+'" aria-label="Deel '+nm+' via WhatsApp">WhatsApp</button>'
    +(G?'<button type="button" data-tdeel="'+id+'" aria-label="Deel '+nm+' met de trainers van '+esc(G.team)+'">Team '+esc(G.team)+'</button>':'')
    +'<button type="button" class="mj-del" data-weg="'+id+'" aria-label="Verwijder '+nm+'">'+(trWeg===id?'Zeker weten?':'Verwijder')+'</button>'
    +'</div></li>';}).join('')+'</ul><p class="mj-geen" id="mjtNiets" hidden>Geen training gevonden met deze naam.</p>';
 }else h+='<p class="mj-geen">Nog geen bewaarde trainingen. Maak een training bij Mini’s of Jeugd &amp; Senioren en kies <b>Bewaar</b>; dan staat hij hier, met de nieuwste bovenaan.</p>';
 h+='<p class="note">'+(ingelogd?'&#9729; Je trainingen staan ook in je account, op al je apparaten.':'Deze trainingen staan op dit apparaat. Log in op Home bij Mijn account om ze ook op je andere apparaten te hebben.')+'</p>';
 return h;
}
function trTeamsHtml(){
 const T=gedeeldeTeams();if(!T.length||!TM())return '';const D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 return '<h2>Gedeeld in mijn teams</h2><p class="note" style="margin:6px 0 0">Trainingen die jij of andere trainers met je team hebben gedeeld. Openen zet een kopie bij je eigen trainingen.</p>'
  +T.map(t=>{const L=TM().trainingen(t.gid);return '<h3>'+esc(t.team)+'</h3>'
   +(L.length?'<ul class="mj-tr">'+L.map(x=>'<li><button type="button" class="mj-open" data-gid="'+esc(t.gid)+'" data-trgo="'+esc(x.id)+'"><b>'+esc(x.naam)+'</b><small>'+(x.s==='m'?'Mini’s':'Jeugd &amp; Senioren')+(x.door?' · door '+esc(x.door):'')+(x.t?' · '+D(x.t):'')+'</small></button></li>').join('')+'</ul>'
    :'<p class="mj-geen">Nog niets gedeeld met '+esc(t.team)+'. Tik bij een training op <b>Team</b> om hem te delen.</p>');}).join('');
}
function trTeken(){
 const v=$('v_mijntr');if(!v||!trZicht)return;css();
 const ae=document.activeElement,zk=ae&&ae.id==='mjtZoek'?[ae.selectionStart,ae.selectionEnd]:null;
 const tm=trTeamsHtml();
 v.innerHTML='<div class="mj mj-trp'+(tm?'':' mj-een')+'"><section class="card">'+trPagina()+'</section>'+(tm?'<section class="card">'+tm+'</section>':'')+'</div>';
 trKoppel(v);
 if(zk&&$('mjtZoek')){const z=$('mjtZoek');z.focus();try{z.setSelectionRange(zk[0],zk[1]);}catch(e){}}
 const nf=$('mjtNaam');if(nf){nf.focus();nf.select();}
}
function trFilter(){
 const v=$('v_mijntr');if(!v)return;const q=trZoek.trim().toLowerCase();let n=0;
 v.querySelectorAll('.mj-trl>li[data-z]').forEach(li=>{const ok=!q||li.dataset.z.includes(q);li.hidden=!ok;if(ok)n++;});
 const g=$('mjtNiets');if(g)g.hidden=!!n||!q;
}
function trKoppel(v){
 const on=(sel,fn)=>v.querySelectorAll(sel).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 const ss=s=>[s[0],+s.slice(1)];
 on('[data-a="nieuwm"]',()=>{setView('gen');scrollTo(0,0);});
 on('[data-a="nieuws"]',()=>{setView('sen');scrollTo(0,0);});
 on('[data-flt]',b=>{trFilt=b.dataset.flt;trWeg=null;trTeken();trFilter();});
 const z=$('mjtZoek');if(z){z.oninput=()=>{trZoek=z.value;trFilter();};trFilter();}
 on('[data-tr]',b=>{const [s,i]=ss(b.dataset.tr);if(window.vvwOpenTraining)vvwOpenTraining(s,i);});
 on('[data-kopie]',b=>{const [s,i]=ss(b.dataset.kopie);trWeg=null;kopieTr(s,i);trTeken();trFilter();scrollTo({top:0,behavior:'smooth'});});
 on('[data-naam]',b=>{trNaam=b.dataset.naam;trWeg=null;trTeken();});
 on('[data-a="naamstop"]',()=>{trNaam=null;trTeken();trFilter();});
 v.querySelectorAll('[data-nf]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const [s,i]=ss(f.dataset.nf);if(!hernoemTr(s,i,f.n.value)){f.n.focus();return;}trNaam=null;trTeken();trFilter();});
 on('[data-deel]',b=>{const [k,i]=ss(b.dataset.deel);if(!window.vvwOpenTraining)return;vvwOpenTraining(k,i);
  let tx='';try{tx=k==='m'?miniText()+'\n\nOpenen in de app: '+miniLink():senText()+'\n\nDe app: '+appLink();}catch(e){}
  if(tx&&window.vvwWhatsApp)vvwWhatsApp(tx);setView('mijntr');scrollTo(0,0);});
 on('[data-tdeel]',b=>{const [k,i]=ss(b.dataset.tdeel),G=deelTeam();if(!G||!TM())return;const d=get(LKEY(k),[])[i];if(!d)return;
  if(TM().deel(G.gid,k,d))melding((d.name||'Training')+' staat nu bij '+G.team);trTeken();trFilter();});
 on('[data-weg]',b=>{const s=b.dataset.weg;if(trWeg!==s){trWeg=s;trTeken();trFilter();return;}trWeg=null;const [k,i]=ss(s);verwijderTr(k,i);try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}trTeken();trFilter();});
 on('[data-trgo]',b=>{if(TM())TM().open(b.dataset.gid,b.dataset.trgo);});
}
window.mijnTrView=function(aan){
 trZicht=aan;if(!aan){trWeg=null;trNaam=null;return;}
 trTeken();trFilter();
 try{if(TM()&&gedeeldeTeams().length)TM().vers();}catch(e){}
};
window.mijnTrAantal=()=>{try{return window.vvwMijnLijst?vvwMijnLijst().length:0;}catch(e){return 0;}};
window.mijnView=function(aan){
 zichtbaar=aan;if(!aan){trZeker=null;aWeg=null;if(form===false)form=null;return;}
 if(typeof window.__mijnTeam==='number'){keuze=window.__mijnTeam;window.__mijnTeam=null;form=null;}
 else{const k=+(localStorage.getItem(KK)||0);if(k>=0)keuze=k;}
 teken();
 const l=LL();if(l&&l.mag())l.laad();
 try{if(TM())TM().vers();}catch(e){}
};
// zolang Mijn open staat: elke minuut kijken of een andere trainer van je team iets heeft gewijzigd
setInterval(()=>{if(zichtbaar&&!document.hidden&&TM()&&TM().toegewezen().length)TM().vers();},60e3);
// na nieuwe kaarten, het laden van de Leerlijn of je account: opnieuw tekenen als Mijn open staat
window.mijnVerversen=()=>{if(zichtbaar)teken();if(trZicht&&!trNaam){trTeken();trFilter();}};
})();
