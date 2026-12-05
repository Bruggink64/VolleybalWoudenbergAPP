// mijn.js – tabblad "Mijn" (december 2026): Mijn team en Mijn trainingen op één plek.
// - Mijn trainingen: alle bewaarde trainingen (Mini's en Jeugd & Senioren) samen, nieuwste bovenaan, met één tik open.
// - Mijn team (alleen officiële trainers en de beheerder, net als de Leerlijn): koppel je team (en het niveau van de
//   Leerlijn). Dan zie je je spelers met hun laatste spelervolgkaart, maak je snel een nieuwe kaart en open je de
//   Leerlijn van je team. De koppeling staat op het apparaat (vvw.mijnteam) en ingelogd ook in je account
//   (trainersopslag, veld mijnteam; zie account.js). Daarin alleen de teamnaam, het niveau en de voornamen van je spelers.
//   Tabbladen binnen Mijn team (december 2026): Overzicht (volgende wedstrijd, spelers), Aanwezig (per training afvinken,
//   training maken voor het aantal aanwezigen), Leerdoelen (per speler wat gehaald is), Opstelling (eigen 5-1-basisopstelling,
//   rotaties met namen, delen) en Seizoen (welke thema's al gedaan zijn). Aanwezigheid en opstelling staan ook in vvw.mijnteam:
//   per team aanw=[{d:'2026-12-03',s:[voornamen],tr:{n:naam training,th:{thema:minuten}}}] (laatste 60) en opst={SV:'Sanne',...}.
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
 +'.mj .mj-tabs{display:flex;gap:4px;overflow-x:auto;margin:10px 0 4px;padding-bottom:2px;border-bottom:1px solid var(--line)}'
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
const TABS=[['over','Overzicht'],['aanw','Aanwezig'],['doel','Leerdoelen'],['opst','Opstelling'],['seiz','Seizoen']];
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
   :'<p class="mj-geen">Nog geen gedeelde trainingen. Kies bij <b>Mijn trainingen</b> bij een training <b>Team</b>; dan staat hij hier voor alle trainers van '+esc(t.team)+'.</p>')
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
 return '<div class="mj-wed"><div class="mj-wedk"><b>Volgende wedstrijd</b>'+live+'</div>'+v+([w.zaal,w.plaats].filter(Boolean).length?'<p class="note" style="margin:4px 0 0">'+esc([w.zaal,w.plaats].filter(Boolean).join(', '))+'</p>':'')+'<div class="mj-act" style="margin:8px 0 0"><button type="button" class="mj-2" data-a="wedpag">Zaal, route en live stand</button></div></div>';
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
 if(oud.length)h+='<h3>Eerdere trainingen</h3><ul class="mj-hist">'+oud.map(x=>'<li><button type="button" class="mj-open" data-ad="'+x.d+'"><b>'+esc(nlDatum(x.d))+'</b><small>'+x.s.length+' aanwezig'+(x.tr&&x.tr.n?' · '+esc(x.tr.n):'')+'</small></button><button type="button" class="mj-weg" data-adw="'+x.d+'" aria-label="Verwijder '+esc(nlDatum(x.d))+'">'+(aWeg===x.d?'Zeker?':'&times;')+'</button></li>').join('')+'</ul>';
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
 h+='<div class="mj-k"><h2>'+esc(t.team)+(t.niv?'<span class="mj-niv">'+esc(nivNaam(t.niv))+'</span>':'')+'</h2><div><button type="button" class="mj-klein" data-a="wijzig">Wijzigen</button>'+(t.gid?'':' <button type="button" class="mj-klein" data-a="ontkoppel">'+(form===false?'Zeker weten?':'Ontkoppelen')+'</button>')+'</div></div>';
 if(t.gid)h+=gedeeldHtml(t);
 if(!t.gid&&tab==='trg')tab='over';
 h+='<div class="mj-tabs" role="tablist">'+(t.gid?TABS_G:TABS).map(([k,n])=>'<button type="button" role="tab" data-tab="'+k+'" aria-selected="'+(tab===k)+'">'+n+'</button>').join('')+'</div>';
 if(tab==='aanw')return h+aanwHtml(t,P);
 if(tab==='doel')return h+doelHtml(t,P);
 if(tab==='opst')return h+opstHtml(t,P);
 if(tab==='seiz')return h+seizHtml(t);
 if(tab==='trg')return h+trgHtml(t);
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
function trHtml(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'',G=deelTeam();
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 return '<h2>Mijn trainingen</h2>'
  +'<div class="mj-act"><button type="button" data-a="nieuwm">Nieuwe training mini’s</button><button type="button" data-a="nieuws">Nieuwe training jeugd &amp; senioren</button></div>'
  +(L.length?'<ul class="mj-tr">'+L.map(x=>{const id=x.s+x.i;return '<li><button type="button" class="mj-open" data-tr="'+id+'"><b>'+esc(x.name)+'</b><small>'+esc(x.soort)+(x.t?' · bewaard '+D(x.t):'')+'</small></button>'
   +'<button type="button" class="mj-weg mj-wa" data-deel="'+id+'" aria-label="Deel '+esc(x.name)+' via WhatsApp" title="Deel via WhatsApp">Deel</button>'
   +(G?'<button type="button" class="mj-weg mj-wa" data-tdeel="'+id+'" aria-label="Deel '+esc(x.name)+' met '+esc(G.team)+'" title="Deel met de trainers van '+esc(G.team)+'">Team</button>':'')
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
}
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
window.mijnVerversen=()=>{if(zichtbaar)teken();};
})();
