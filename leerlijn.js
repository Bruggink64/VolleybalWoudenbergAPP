// leerlijn.js – knop "Leerlijn" op de homepagina (december 2026).
// Per niveau (CMV 1-6, C-, B-, A-jeugd en senioren) wat spelers moeten leren, in eigen woorden samengevat uit
// de Nevobo-handleiding "Opstellen technisch beleid" (vaardigheidskaarten niveau 1-11), de Skills Matrix van
// Volleyball Canada (fases van leren) en de FIVB Coaches Manual Level I. Met per niveau een spelervolgkaart om te
// invullen en bewaren (op het apparaat, en ingelogd ook in het eigen account), of leeg printen.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// fase van leren (vrij naar Volleyball Canada): aanleren, eerste beheersing, stabiel beheersen, verfijnen
const FASE={a:'Aanleren',b:'Eerste beheersing',c:'Stabiel beheersen',d:'Verfijnen'};
const N=[
{id:'cmv1',kort:'CMV 1',naam:'CMV niveau 1',lft:'6-7 jaar',veld:'Veld 6 × 4,5 m, net 2 m',fase:'a',mini:1,
 doel:'Plezier in bewegen en spelen. Basisbewegingen en algemene balvaardigheid.',
 g:[['Bewegen',['Lopen vooruit, achteruit en zijwaarts','Springen, rollen, balanceren en kruipen']],
    ['Balvaardigheid',['Gooien en vangen met twee handen','Onderhands gooien met één hand (opstap naar de service)','Vangen in verschillende houdingen en op verschillende hoogtes']],
    ['Spel',['Verdeeld over het hele veld staan','Op tijd doordraaien','Opstelling: twee voor, twee achter (met drie: een driehoek)']],
    ['Mentaal en sociaal',['Voor elke bal gaan','De bal bij de ander op de grond willen krijgen','Teamgenoten aanmoedigen, yellen en handen schudden']]],
 tips:['Spelend leren: veel kleine spelletjes, weinig uitleg.','Wisselende ballen (groot, klein, licht) maken het makkelijker.']},
{id:'cmv2',kort:'CMV 2',naam:'CMV niveau 2',lft:'7-8 jaar',veld:'Veld 6 × 4,5 m, net 2 m',fase:'a',mini:2,
 doel:'Plezier, en gooien en vangen zoals in volleybal. Eerste onderhandse service.',
 g:[['Bewegen',['Vooruit, achteruit en zijwaarts naar de bal','Balans en coördinatie met en zonder bal']],
    ['Service',['Onderhandse service technisch goed uitvoeren']],
    ['Onderarms',['De bal met gestrekte armen vangen en weggooien','Eerste keer onderarms spelen en de bal onder controle houden']],
    ['Bovenhands',['Vangen en wegstoten boven het hoofd, zoals bovenhands spelen']],
    ['Aanval',['De bal met een volleybalbeweging over het net werpen']],
    ['Spel',['Mikken op open plekken bij de tegenstander','Op tijd doordraaien']],
    ['Mentaal en sociaal',['Durven onderarms te spelen','"Ik" roepen als je de bal neemt','Leren omgaan met verliezen','Elkaar helpen en aanmoedigen']]],
 tips:['Laat kinderen veel zelf proberen en geef één aandachtspunt tegelijk.']},
{id:'cmv3',kort:'CMV 3',naam:'CMV niveau 3',lft:'8-9 jaar',veld:'Veld 6 × 4,5 m, net 2 m',fase:'a',mini:3,
 doel:'Met de eerste bal onderarms de rally beginnen. Onderarms de bal beheersen en richten.',
 g:[['Bewegen',['Ook schuin vooruit en achteruit verplaatsen','Verplaatsen in een sprong']],
    ['Service',['Onderhandse service gericht naar een plek']],
    ['Onderarms',['Herhaald spelen voor jezelf (toetsen)','Lopen met de bal en hem brengen','Richten naar een teamgenoot']],
    ['Bovenhands',['Vangen en gooien boven het hoofd op de volleybalmanier']],
    ['Aanval',['Werpen met een slagbeweging over het net']],
    ['Mentaal en sociaal',['De rally beginnen met de eerste bal onderarms','Samenwerken en sportief zijn']]],
 tips:['Maak het doel klein en haalbaar: "drie keer op rij naar je maatje".']},
{id:'cmv4',kort:'CMV 4',naam:'CMV niveau 4',lft:'9-10 jaar',veld:'Veld 6 × 4,5 m, net 2 m',fase:'b',mini:4,
 doel:'Een rally kunnen beginnen en afmaken: eerste bal onderarms, tweede bal klaarzetten, derde bal over het net.',
 g:[['Bewegen',['Volleybalbewegingen: ook duiken en rollen','Coördinatie en draaien met de romp']],
    ['Service',['Onderhandse service technisch goed','Eventueel starten met de torque-service (vuist, draaien vanuit de romp)']],
    ['Onderarms',['De eerste bal onderarms spelen als voorbereiding op de aanval']],
    ['Bovenhands',['Bovenhands recht vooruit redelijk beheersen']],
    ['Aanval',['De bal met een volleybaltechniek over het net spelen']],
    ['Spel',['Vierkant- of ruitopstelling']],
    ['Mentaal en sociaal',['Communiceren: "los", "uit", "ik"','Samenspelen en scoren','Successen vieren (high five, yell)']]],
 tips:['Werk met haalbare doelen en vier kleine successen.']},
{id:'cmv5',kort:'CMV 5',naam:'CMV niveau 5',lft:'10-11 jaar',veld:'Veld 6 × 6 m, net 2 m',fase:'b',mini:5,
 doel:'Redelijk CMV spelen op niveau 5: met drie samenspelen en de juiste techniek kiezen.',
 g:[['Bewegen',['Alle volleybalbewegingen, korte sprintjes']],
    ['Service',['Onderhandse service technisch en tactisch gericht']],
    ['Onderarms',['Onderarms naar links, rechts en recht vooruit','Eerste bal goed voor de aanval']],
    ['Bovenhands',['Bovenhands naar links, rechts, vooruit en achterover','De tweede bal bovenhands spelen']],
    ['Aanval',['De bal uit stand over het net slaan','De bal met één hand over het net spelen']],
    ['Spel',['De juiste techniek op het juiste moment','Vierkant- of ruitopstelling']],
    ['Mentaal en sociaal',['Risico durven nemen','Vertrouwen: wie "uit" roept, laat de bal gaan','Weten wat je taak is bij de volgende bal','Fouten maken hoort erbij']]],
 tips:['Laat de tweede bal steeds bovenhands spelen: zo komt de aanval.']},
{id:'cmv6',kort:'CMV 6',naam:'CMV niveau 6',lft:'11-12 jaar',veld:'Veld 6 × 6 m, net 2 m',fase:'b',mini:5,
 doel:'Redelijk CMV spelen op niveau 6, durven aanvallen en de stap naar het grote veld voorbereiden.',
 g:[['Service',['Onderhandse of torque-service gericht','Starten met de bovenhandse service']],
    ['Onderarms',['Onderarms na verplaatsen, naar links, rechts en vooruit']],
    ['Bovenhands',['Bovenhands vooruit beheerst, achterover en in een hoek redelijk','Bovenhands spelen na verplaatsen']],
    ['Aanval',['Afzet en timing van de smash redelijk','Tip- of pushbal redelijk']],
    ['Spel',['Vierkant-, ruit- of ankeropstelling']],
    ['Mentaal en sociaal',['Durven aanvallen','Initiatief nemen: voor elke bal gaan','Concentratie bij de service']]],
 tips:['Mini-oefeningen van level 5 passen hier het best.']},
{id:'c',kort:'C-jeugd',naam:'C-jeugd',lft:'12-13 jaar',veld:'Veld 9 × 7 m, net 2,05 m',fase:'b',sen:1,
 doel:'Zes tegen zes leren spelen en de basistechnieken verbeteren. Volleybal is bewegen, actie en vervolgactie.',
 g:[['Service',['Bovenhandse service met topspin']],
    ['Pass',['Schouders omhoog en naar voren, armen gestrekt','De bal sturen met de schouders','Op tijd achter de bal komen, ook buiten de romp spelen']],
    ['Set',['Hoog spelen, met de heup onder de bal','Kort en zacht balcontact boven en voor het hoofd','Voor- en achterwaarts setten, van midvoor naar links- en rechtsvoor']],
    ['Aanval',['De bal hoog en vroeg raken, elleboog hoog','Snelle aanloop met ritme en timing']],
    ['Blok',['Handen direct over het net','Springen waar de bal over het net komt']],
    ['Verdediging',['Actief klaarstaan','Durven duiken, vallen en weer opstaan']],
    ['Spelsysteem',['Eerst spelverdeler in het midden, dan op rechtsvoor','Daarna spelverdeler die vanaf rechtsachter doorkomt','Verdediging 3-2-1']],
    ['Mentaal en sociaal',['Durven aanvallen','Weten wat je rol is na de volgende bal','Discipline en verantwoordelijkheid']]],
 tips:['In de groeispurt: aandacht voor uithoudingsvermogen, lenigheid, balans en coördinatie.','Laat technieken uitvoeren na verplaatsen en let op de vervolgactie.','Het resultaat is ondergeschikt aan leren.']},
{id:'b',kort:'B-jeugd',naam:'B-jeugd (breedte)',lft:'13-15 jaar',veld:'Veld 9 × 9 m, net meisjes 2,15 m, jongens 2,24 m',fase:'b',sen:1,
 doel:'Dynamisch volleybal op het grote veld, betere basistechnieken en iedereen op elke plek laten aanvallen.',
 g:[['Service',['Bovenhandse topspin en float']],
    ['Pass',['De bal buiten de romp raken, tussen heup en knie','Achter de bal komen en sturen met de schouders']],
    ['Set',['Naar het net en weer terug naar het achterveld','Bal hoog en 9 meter ver kunnen spelen','Setten naar posities 2, 3 en 4, ook een tweede tempo']],
    ['Aanval',['Hard willen en durven slaan','Een snelle arm ontwikkelen']],
    ['Blok',['Handen direct over het net, springen waar de bal komt']],
    ['Verdediging',['Gewicht naar voren','De bal in de verdediging "aanvallen"']],
    ['Spelsysteem',['Doorkomende spelverdeler vanaf rechtsachter','Daarna een systeem met vaste spelverdelers','Iedereen valt aan op elke plek, verdediging 3-2-1']],
    ['Mentaal en sociaal',['Vertrouwen op eigen kunnen','Willen leren en samenwerken']]],
 tips:['Houd het speels en dynamisch, geef positieve feedback.','Laat iedereen nog op elke positie aanvallen.']},
{id:'bs',kort:'B-selectie',naam:'B-jeugd (selectie)',lft:'13-14 jaar',veld:'Veld 9 × 9 m, net meisjes 2,24 m, jongens 2,30 m',fase:'c',sen:1,
 doel:'Taken en rollen in een team leren, spelen in een systeem en willen presteren.',
 g:[['Service',['Topspin en float, eventueel uit een sprong']],
    ['Pass',['Weten wie verantwoordelijk is voor welk passgebied']],
    ['Set',['Indraaien met de voeten naar positie 4','Eerste tempo op positie 3, tweede tempo op 2, 3 en 4','Doortikballen spelen']],
    ['Aanval',['Variëren: rechtdoor en diagonaal']],
    ['Blok',['Tweemansblok op positie 2 en 4','Zijwaartse pas en kruispas langs het net']],
    ['Verdediging',['Rollen voorwaarts en zijwaarts']],
    ['Spelsysteem',['Twee spelverdelers die vanuit het achterveld doorkomen','Iedereen valt aan op elke plek, verdediging 3-2-1']],
    ['Mentaal en sociaal',['Doorzetten en willen winnen','Blij zijn met goede acties, ook van anderen','Goede voeding en drinken rond training en wedstrijd']]],
 tips:['Werk met een jaarplan en laat spelers ook zelfstandig trainen.']},
{id:'a',kort:'A-jeugd',naam:'A-jeugd (breedte en selectie)',lft:'15-18 jaar',veld:'Veld 9 × 9 m, net meisjes 2,24 m, jongens 2,43 m',fase:'c',sen:1,
 doel:'Functioneren als team in een vast systeem, met specialisatie per positie.',
 g:[['Service',['Float, diepe float, sprongfloat en sprongservice met topspin','Gericht serveren']],
    ['Pass',['Libero eist ballen op','Passgebieden verdelen']],
    ['Set',['Eerste tempo op 3, tweede tempo op 2, 3 en 4','Doortikballen']],
    ['Aanval',['Rechtdoor en diagonaal, hard en gevarieerd']],
    ['Blok',['Tweemansblok op 2 en 4','Blok organiseren op wat de tegenstander doet']],
    ['Verdediging',['Rollen en vallen in wedstrijdsituaties']],
    ['Spelsysteem',['Van twee spelverdelers naar het 5-1 systeem','Vaste posities, verdediging 3-2-1']],
    ['Mentaal en sociaal',['Het team boven het individu','Leren winnen en verliezen','Voeding, drinken en alcohol']]],
 tips:['Houd het spel dynamisch, en werk aan aanvallen en opstellingen.']},
{id:'sen',kort:'Senioren',naam:'Senioren (2e klasse t/m 2e divisie)',lft:'vanaf 18 jaar',veld:'Veld 9 × 9 m, net dames 2,24 m, heren 2,43 m',fase:'d',sen:1,
 doel:'Technieken verfijnen onder wedstrijddruk en het 5-1 systeem met blok- en veldverdediging beheersen.',
 g:[['Service',['Gericht serveren op zone of passer, met een vaste routine','Sprongservice (float of topspin)']],
    ['Pass',['Passlijn met libero, ook op harde en zwevende service']],
    ['Set',['Combinaties met eerste en tweede tempo, achteraanval (pipe)']],
    ['Aanval',['Keuze maken tegen het blok: hard, tip, via het blok']],
    ['Blok',['Blok lezen en sluiten op de tegenstander']],
    ['Verdediging',['Veldverdediging achter het blok, transitie naar de aanval']],
    ['Spelsysteem',['5-1 in alle zes rotaties','Blokverdediging en dekking']],
    ['Mentaal en sociaal',['Concentratie op belangrijke punten','Rolverdeling en communicatie in het veld']]],
 tips:['Train zo spelecht mogelijk: met net, tegenstander en de volgorde pass-set-aanval.','Leer tactisch niets wat spelers technisch nog niet kunnen.']}
];
const MEET=['Zoveel van de 10 (start bijv. bij 4 van de 10, doel 8 van de 10)','Zoveel in 2 minuten','De langste reeks zonder fout','Wie het eerst X goede heeft, tegen een andere groep'];
let cur=null;
function css(){
 if($('llCss'))return;const s=document.createElement('style');s.id='llCss';
 s.textContent='.ll h2{margin:0 0 6px;font-size:19px}.ll .ll-niv{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}'
 +'.ll .ll-niv button{padding:7px 10px;border-radius:10px;border:1px solid var(--line,#cbd5e1);background:var(--card,#fff);color:inherit;font:600 14px inherit;cursor:pointer}'
 +'.ll .ll-niv button.on{background:var(--accent,#ffd100);color:#111;border-color:transparent}'
 +'.ll .ll-kop{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.ll .ll-kop span{font-size:13px;padding:3px 8px;border-radius:999px;background:rgba(127,127,127,.15)}'
 +'.ll .ll-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.ll .ll-g section{border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:10px 12px}'
 +'.ll .ll-g h3{margin:0 0 4px;font-size:15px}.ll ul{margin:4px 0;padding-left:18px}.ll li{margin:2px 0}'
 +'.ll .ll-knop{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.ll .ll-knop button{padding:9px 12px;border-radius:10px;border:0;background:var(--accent,#ffd100);color:#111;font-weight:700;cursor:pointer}'
 +'.ll table{width:100%;border-collapse:collapse;font-size:13px}.ll th,.ll td{border:1px solid rgba(127,127,127,.45);padding:4px 6px;text-align:left}.ll td.c{width:30px}'
 +'.ll .ll-kaart{display:none}.ll .note{font-size:13px;opacity:.8}'
 +'.ll .ll-knop button.ll-2{background:rgba(127,127,127,.18);color:inherit}'
 +'.ll .ll-form{border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:10px 12px;margin:8px 0}'
 +'.ll .ll-velden{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:8px}'
 +'.ll label{display:flex;flex-direction:column;font-size:13px;gap:3px}.ll input,.ll textarea{font:inherit;padding:7px 8px;border-radius:8px;border:1px solid rgba(127,127,127,.5);background:var(--card,#fff);color:inherit}'
 +'.ll .ll-rij{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;padding:7px 0;border-top:1px solid rgba(127,127,127,.2)}.ll .ll-rij small{opacity:.7}'
 +'.ll .ll-o{grid-column:1/-1;font-size:13px;padding:5px 8px}'
 +'.ll .ll-sc{display:flex;gap:4px}.ll .ll-sc button{min-width:38px;padding:7px 0;border-radius:8px;border:1px solid rgba(127,127,127,.45);background:var(--card,#fff);color:inherit;font-weight:700;cursor:pointer}'
 +'.ll .ll-sc button.on{background:var(--accent,#ffd100);color:#111;border-color:transparent}'
 +'.ll .ll-opm{margin-top:8px}.ll .ll-sp{margin:6px 0}.ll .ll-sp summary{cursor:pointer;padding:4px 0}'
 +'.ll .ll-mini{margin-left:6px;padding:3px 8px;border-radius:7px;border:1px solid rgba(127,127,127,.45);background:none;color:inherit;font-size:12px;cursor:pointer}'
 +'.ll .ll-vg{border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:10px 12px;margin:8px 0}.ll .ll-vgw{overflow-x:auto}'
 +'.ll .ll-vg td.s,.ll .ll-vg th.s{text-align:center;white-space:nowrap;width:52px}.ll .ll-vg tr.g td{background:rgba(127,127,127,.12);font-weight:700}'
 +'.ll .ll-up{color:#15803d;font-weight:800}.ll .ll-dn{color:#dc2626;font-weight:800}.ll .ll-eq{opacity:.55}'
 +'.ll .ll-chip{display:inline-block;margin:2px 4px 2px 0;padding:4px 9px;border-radius:999px;border:1px solid rgba(127,127,127,.45);background:none;color:inherit;font-size:13px;cursor:pointer}.ll .ll-chip.on{background:var(--accent,#ffd100);color:#111;border-color:transparent}'
 +'.ll .ll-sam{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ll .ll-sam span{font-size:13px;padding:3px 9px;border-radius:999px;background:rgba(127,127,127,.15)}'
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
const lees=()=>{try{const a=JSON.parse(localStorage.getItem(VK)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
const zet=a=>{try{localStorage.setItem(VK,JSON.stringify(a));}catch(e){}};
let K=lees(),edit=null,uid=null,status='',vulOpen=false;const openSp=new Set();
const vandaag=()=>new Date().toISOString().slice(0,10);
const nlDatum=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?m[3]+'-'+m[2]+'-'+m[1]:(d||'');};
function samen(a,b){const m={};[...a,...b].forEach(k=>{if(k&&k.id&&(!m[k.id]||(k.t||0)>(m[k.id].t||0)))m[k.id]=k;});
 return Object.values(m).filter(k=>!k.weg).sort((x,y)=>(y.t||0)-(x.t||0)).slice(0,MAXK);}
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
 try{await F.schrijf(COL,uid,{kaarten:{stringValue:JSON.stringify(K)},tijd:{timestampValue:new Date().toISOString()}});status='';}
 catch(e){status='Online bewaren lukt nu niet; de kaart staat wel op dit apparaat.';}
}
function trainerNaam(){try{return localStorage.getItem('vvw.account.naam')||localStorage.getItem('vvw.spelervolg.trainer')||'';}catch(e){return '';}}
function formHtml(n){
 const k=edit||{naam:'',team:'',datum:vandaag(),trainer:trainerNaam(),s:{},o:{},opm:''};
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
 return Object.keys(per).sort((a,b)=>a.localeCompare(b,'nl')).map(s=>'<details class="ll-sp" data-sp="'+esc(s)+'"'+(openSp.has(s)?' open':'')+'><summary><b>'+esc(s)+'</b> <span class="note">('+per[s].length+(per[s].length===1?' kaart':' kaarten')+')</span>'+(per[s].length>1?' <button type="button" class="ll-mini" data-vg="'+esc(s)+'">Vergelijken</button>':'')+'</summary><ul>'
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
  +'<h3>Bewaarde kaarten</h3>'+vgHtml()+lijstHtml();
}
function koppel(v,n){
 const q=s=>v.querySelector(s);
 if(q('[data-a="kaart"]'))q('[data-a="kaart"]').onclick=()=>print(n);
 if(q('[data-a="vul"]'))q('[data-a="vul"]').onclick=()=>{edit=null;vulOpen=true;teken();const f=q('#llNaam')||$('llNaam');if(f)f.focus();};
 if($('llNaam')){
  v.querySelectorAll('.ll-sc button').forEach(b=>b.onclick=()=>{const on=!b.classList.contains('on');b.parentNode.querySelectorAll('button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});if(on){b.classList.add('on');b.setAttribute('aria-pressed','true');}});
  q('[data-a="annuleer"]').onclick=()=>{edit=null;vulOpen=false;teken();};
  q('[data-a="bewaar"]').onclick=async()=>{
   if(!$('llNaam').value.trim()){$('llNaam').focus();$('llNaam').placeholder='Vul een voornaam in';return;}
   const k=verzamel(n);try{localStorage.setItem('vvw.spelervolg.trainer',k.trainer);}catch(e){}
   K=samen(K.filter(x=>x.id!==k.id),[k]);zet(K);edit=null;vulOpen=false;teken();
   if(uid){await bewaarOnline();teken();}};
 }
 v.querySelectorAll('[data-vg]').forEach(b=>b.onclick=e=>{e.preventDefault();vgStart(b.dataset.vg);teken();const x=$('llVg');if(x&&x.scrollIntoView)x.scrollIntoView({block:'start'});});
 v.querySelectorAll('[data-vgk]').forEach(b=>b.onclick=()=>{const id=b.dataset.vgk;vg.ids.has(id)?vg.ids.delete(id):vg.ids.add(id);teken();});
 if(q('[data-a="vgsluit"]'))q('[data-a="vgsluit"]').onclick=()=>{vg=null;teken();};
 if(q('[data-a="vgprint"]'))q('[data-a="vgprint"]').onclick=()=>{const d=vgData();printHtml('<h2>Vooruitgang '+esc(vg.sp)+'</h2>'+vgTabel(d)+'<p style="font-size:12px">++ prima · + goed · 0 voldoende · - aandachtspunt · -- nog onvoldoende · &#9650; beter · &#9660; minder · = gelijk (eerste t.o.v. laatste kaart)</p>');};
 v.querySelectorAll('details[data-sp]').forEach(d=>d.ontoggle=()=>{d.open?openSp.add(d.dataset.sp):openSp.delete(d.dataset.sp);});
 v.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{
  const k=K.find(x=>x.id===b.dataset.id);if(!k)return;const nv=N.find(x=>x.id===k.niv)||n;
  if(b.dataset.k==='open'){edit=k;vulOpen=true;cur=nv.id;teken();const f=$('llNaam');if(f&&f.scrollIntoView)f.scrollIntoView({block:'center'});}
  else if(b.dataset.k==='print')print(nv,k);
  else if(b.dataset.k==='wis'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Zeker weten?';return;}
   K=K.filter(x=>x.id!==k.id);zet(K);if(edit&&edit.id===k.id){edit=null;vulOpen=false;}if(vg)vg.ids.delete(k.id);teken();if(uid){await bewaarOnline();}}
 });
}
function teken(){
 const v=$('v_leerlijn');if(!v)return;css();
 const n=N.find(x=>x.id===cur)||N[0];cur=n.id;
 v.innerHTML='<div class="ll"><h2>Leerlijn</h2><p class="note">Wat leren spelers op welk niveau? Kies een niveau. Samengevat in eigen woorden uit de Nevobo-handleiding voor technisch beleid, de Skills Matrix van Volleyball Canada en de FIVB Coaches Manual.</p>'
  +'<div class="ll-niv" role="tablist">'+N.map(x=>'<button type="button" role="tab" data-ll="'+x.id+'" aria-selected="'+(x.id===n.id)+'" class="'+(x.id===n.id?'on':'')+'">'+esc(x.kort)+'</button>').join('')+'</div>'
  +'<h2>'+esc(n.naam)+'</h2><div class="ll-kop"><span>'+esc(n.lft)+'</span><span>'+esc(n.veld)+'</span><span title="Fase van leren">Fase: '+FASE[n.fase]+'</span></div>'
  +'<p><b>Hoofddoel:</b> '+esc(n.doel)+'</p>'
  +'<div class="ll-g">'+n.g.map(([t,a])=>'<section><h3>'+esc(t)+'</h3><ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>').join('')+'</div>'
  +(n.tips&&n.tips.length?'<h3>Tips voor de trainer</h3><ul>'+n.tips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
  +'<div class="ll-knop noprint"><button type="button" data-a="oef">'+(n.mini?'Mini-oefeningen level '+n.mini:'Trainingen jeugd & senioren')+'</button></div>'
  +volgHtml(n)
  +'<h3>Oefeningen meetbaar maken</h3><p class="note">Spelers leren meer als ze weten hoe goed het gaat. Kies bij een oefening één manier om te meten:</p><ul>'+MEET.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
  +'<p class="note">Spelecht trainen (FIVB, USA Volleyball): met een net, een tegenstander en de volgorde van het spel (pass, set, aanval) leren spelers het meest voor de wedstrijd. Afwisselend oefenen werkt beter dan steeds hetzelfde herhalen. Bij Jeugd &amp; Senioren staat bij zulke oefeningen het label "spelecht".</p></div>';
 v.querySelectorAll('[data-ll]').forEach(b=>b.onclick=()=>{cur=b.dataset.ll;edit=null;vulOpen=false;teken();});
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
// De teksten staan in de openbare code; de spelervolgkaarten online zijn beschermd door de Firestore-regels.
const magIk=()=>{try{return !!localStorage.getItem('vvw.rol');}catch(e){return false;}};
let zichtbaar=false;
function dicht(){
 const v=$('v_leerlijn');if(!v)return;css();
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 v.innerHTML='<div class="ll"><h2>Leerlijn</h2><div class="card ll-dicht"><p><b>Alleen voor officiële trainers van VV Woudenberg.</b></p>'
  +(ingelogd?'<p>Je bent ingelogd, maar nog niet aangewezen als trainer. De beheerder ziet je nu in de trainerslijst en kan je toegang geven. Daarna verschijnt de Leerlijn vanzelf.</p>'
   :'<p>Log in op Home bij <b>Mijn account</b> (met Google of e-mail) en vraag de beheerder om je als trainer aan te wijzen.</p>')
  +'<div class="row"><button type="button" data-a="home">Naar Home</button></div></div></div>';
 v.querySelector('[data-a="home"]').onclick=()=>{setView('home');scrollTo(0,0);};
}
window.leerlijnView=function(aan){zichtbaar=aan;if(!aan)return;if(!magIk()){dicht();return;}K=samen(lees(),[]);teken();online();};
// na inloggen, uitloggen of een nieuwe rol: Home en (als die openstaat) de Leerlijn opnieuw tekenen
window.leerlijnRol=function(){try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}if(zichtbaar)window.leerlijnView(true);};
window.LEERLIJN=N;
})();
