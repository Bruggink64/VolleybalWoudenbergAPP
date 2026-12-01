// leerlijn.js – knop "Leerlijn" op de homepagina (december 2026).
// Per niveau (CMV 1-6, C-, B-, A-jeugd en senioren) wat spelers moeten leren, in eigen woorden samengevat uit
// de Nevobo-handleiding "Opstellen technisch beleid" (vaardigheidskaarten niveau 1-11), de Skills Matrix van
// Volleyball Canada (fases van leren) en de FIVB Coaches Manual Level I. Met per niveau een spelervolgkaart om te
// printen (++ tot --). Er wordt niets opgeslagen: de kaart is een leeg formulier voor op papier.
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
 +'@media print{body.ll-print>*{display:none!important}body.ll-print .ll-kaartprint{display:block!important;color:#000;background:#fff}'
 +'.ll-kaartprint table{width:100%;border-collapse:collapse;font:12px sans-serif}.ll-kaartprint th,.ll-kaartprint td{border:1px solid #444;padding:4px 6px;text-align:left}.ll-kaartprint td.c{width:28px}}';
 document.head.appendChild(s);
}
function kaartHtml(n){
 const rij=[];n.g.forEach(([t,a])=>a.forEach(x=>rij.push([t,x])));
 return '<h2>Spelervolgkaart '+esc(n.naam)+'</h2><table><tr><th style="width:12%">Naam</th><td style="width:38%"></td><th style="width:12%">Team</th><td></td></tr><tr><th>Datum</th><td></td><th>Trainer</th><td></td></tr></table><br>'
  +'<table><tr><th>Onderdeel</th><th>Wat</th><th>++</th><th>+</th><th>0</th><th>-</th><th>--</th><th>Opmerking</th></tr>'
  +rij.map(([t,x])=>'<tr><td>'+esc(t)+'</td><td>'+esc(x)+'</td><td class="c"></td><td class="c"></td><td class="c"></td><td class="c"></td><td class="c"></td><td style="width:22%"></td></tr>').join('')
  +'</table><p style="font-size:12px">++ prima · + goed · 0 voldoende · - aandachtspunt · -- nog onvoldoende</p>';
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
  +'<div class="ll-knop noprint"><button type="button" data-a="oef">'+(n.mini?'Mini-oefeningen level '+n.mini:'Trainingen jeugd & senioren')+'</button><button type="button" data-a="kaart">Spelervolgkaart printen</button></div>'
  +'<h3>Spelervolgkaart</h3><p class="note">Een lege kaart met alle punten van dit niveau, om per speler in te vullen (++ tot --). De app bewaart niets: print hem of sla hem op als pdf.</p>'
  +'<h3>Oefeningen meetbaar maken</h3><p class="note">Spelers leren meer als ze weten hoe goed het gaat. Kies bij een oefening één manier om te meten:</p><ul>'+MEET.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
  +'<p class="note">Spelecht trainen (FIVB, USA Volleyball): met een net, een tegenstander en de volgorde van het spel (pass, set, aanval) leren spelers het meest voor de wedstrijd. Afwisselend oefenen werkt beter dan steeds hetzelfde herhalen. Bij Jeugd &amp; Senioren staat bij zulke oefeningen het label "spelecht".</p></div>';
 v.querySelectorAll('[data-ll]').forEach(b=>b.onclick=()=>{cur=b.dataset.ll;teken();});
 v.querySelector('[data-a="kaart"]').onclick=()=>print(n);
 v.querySelector('[data-a="oef"]').onclick=()=>{
  if(n.mini){setView('gen');setTimeout(()=>{const b=document.querySelector('#lv button[aria-label="Level '+n.mini+'"]');if(b)b.click();},50);}
  else setView('sen');
  scrollTo(0,0);};
}
function print(n){
 let d=document.querySelector('.ll-kaartprint');if(!d){d=document.createElement('div');d.className='ll-kaartprint';d.style.display='none';document.body.appendChild(d);}
 d.innerHTML=kaartHtml(n);document.body.classList.add('ll-print');
 const weg=()=>{document.body.classList.remove('ll-print');window.removeEventListener('afterprint',weg);};
 window.addEventListener('afterprint',weg);window.print();setTimeout(weg,1500);
}
window.leerlijnView=function(aan){if(aan)teken();};
window.LEERLIJN=N;
})();
