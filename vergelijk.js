// vergelijk.js – tabblad Goed/fout bij Tactiek (december 2026): twee animaties tegelijk, links (op de telefoon boven) hoe
// het hoort en rechts (eronder) wat er vaak misgaat. Beide lopen op dezelfde klok en staan stil op het moment waar het om gaat.
// - LIJST: de vergelijkingen. Plekken in dezelfde coördinaten als de 2D-velden (veld x 110-450, net y 340, onze helft
//   y 340-640) en gelijk aan de 1e en 2e uitgangspositie op de tabbladen Verdediging en 5-1 (DEFS, COV en ROT in app.js).
//   t = lengte in seconden, k = het moment waarop beide beelden stilstaan. Speler: [code, kleur, [[seconde,x,y],...], opties]
//   (spr = sprongen [[seconde,hoogte]], let = witte ring). Bal: [seconde,x,y,hoogte,boog]. Vlak: {p:punten of c:[x,y,straal],
//   kl, van, tot}. Nieuwe vergelijking? Zet hem in LIJST; de rest gaat vanzelf.
// - 3D: 3d.js tekent over elke svg.gf3 heen (kind 'gf') en vraagt hier het model en de tijd op (window.vvwGf). Zonder 3D
//   blijft de 2D-tekening staan.
// Openen vanuit een ander scherm: window.vvwGoedFout('schaduw').
(function(){
'use strict';
const $=i=>document.getElementById(i),esc=VVW.esc;
const KL={SV:'#38bdf8',MID1:'#c084fc',PL1:'#ffd100',LIB:'#34d399',PL2:'#fbbf24',P1:'#fb7185',DIA:'#fb7185'};
const GROEN='#22c55e',ROOD='#ef4444',GRIJS='#64748b';

// ---------- bouwstenen ----------
// hun buitenaanval (hun Pos 4): pass, set en aanval op dezelfde plekken als Verdediging > Buitenaanval
const HIT=2.1;
const hunBuiten=()=>[
 ['PASS',GRIJS,[[0,350,136]]],['SET','#f97316',[[0,230,301]]],['MID',GRIJS,[[0,280,229],[.8,280,300]],{spr:[[1.15,.5]]}],
 ['BUIT',ROOD,[[0,442,229],[1,440,236],[2,410,312]],{spr:[[HIT,.7]]}]];
const balBuiten=[[0,350,136,1],[.9,230,301,2.5,1.4],[HIT,410,312,3,1.3]];
// ons team: van de 1e naar de 2e uitgangspositie; o = afwijkende route (of extra opties) per speler
const START={SV:[400,366],MID1:[280,366],PL1:[160,366],LIB:[136,503],PL2:[280,589],P1:[424,503]};
const EIND={SV:[424,361],MID1:[396,361],PL1:[156,449],LIB:[174,511],PL2:[242,601],P1:[420,503]};
function onsBuiten(o){o=o||{};return Object.keys(START).map(k=>{const x=o[k]||{};
 return [k,KL[k],x.r||[[.9,...START[k]],[1.85,...(x.e||EIND[k])]],Object.assign({},(k==='SV'||k==='MID1')&&!x.spr?{spr:[[HIT+.04,.6]]}:{},x)];});}
// gat in het blok: MID1 komt te laat, tussen SV en MID1 is ruim een meter open
const GATBLOK={SV:{e:[428,361]},MID1:{r:[[1.25,280,366],[2.1,358,361]],spr:[[2.16,.45]]}};
const GAT={p:[[374,368],[412,368],[412,344],[374,344]],kl:ROOD,van:1.9};
const GATBAAN={p:[[376,368],[411,368],[368,612],[270,612]],kl:ROOD,van:1.9,op:.3};
const SCHADUW={p:[[394,366],[428,366],[450,470],[450,640],[312,640]],kl:'#0b1220',van:1.7,op:.5};
// 5-1: rotatie 1 (ROT[1]), wij ontvangen de service
const R1={SV:[396,601],PL1:[386,516],MID1:[276,374],DIA:[138,379],PL2:[166,524],LIB:[276,550]};
const r1=o=>Object.keys(R1).map(k=>{const x=(o||{})[k]||{};return [k,KL[k],x.r||[[0,...R1[k]]],x];});
const LINKS={r:11,th:0,ph:.95,x:-1.2,z:2.2}; // standpunt dichter op onze aanval op Pos 4
const SERV=['TEG',ROOD,[[1.05,284,14],[1.9,284,34]]]; // hun serveerder, achter de achterlijn
const NET=[336,379]; // plek van de spelverdeler tussen zone 2 en 3

// eigen aanval op Pos 4 (COV.cov_pos4): d = 1 sluit aan, 0 blijft staan
const balDek=[[0,336,379,2.4],[.2,336,376,2.45],[1.75,145,368,3,1.4],[1.85,145,346,2.85]];
function dekking(d){
 const S={PL1:[116,443],LIB:[142,503],MID1:[276,379],PL2:[280,550],SV:[336,379],P1:[418,503]},
  E={LIB:[142,451],MID1:[238,396],PL2:[212,494],SV:[336,396],P1:[314,477]};
 return Object.keys(S).map(k=>[k,KL[k],k==='PL1'?[[.7,...S[k]],[1.65,145,380]]:d?[[.35,...S[k]],[1.55,...E[k]]]:[[0,...S[k]]],k==='PL1'?{spr:[[1.75,.7]]}:{let:k!=='SV'&&k!=='P1'?1:0}])
  .concat([[135,319],[162,319]].map(q=>['BLK',ROOD,[[0,...q]],{spr:[[1.82,.65]]}]));
}
// eigen aanval vanuit rotatie 1 na de pass; hun middenblokker blijft bij MID1 ('vast') of gaat mee naar Pos 4 ('mee')
const DIAGOED=[[0,112,443],[1.65,106,452],[2.4,130,366]];
const balAanval=[[0,276,542,.9],[1.3,336,374,2.45,2]];
function aanval(o,mid){
 const B={SV:[[0,...NET]],MID1:[[0,276,439]],DIA:DIAGOED,PL1:[[0,410,490],[.9,446,447]],PL2:[[0,200,540],[1.2,280,559]],LIB:[[0,276,550],[1.6,136,503]]};
 return Object.keys(B).map(k=>{const x=(o||{})[k]||{};return [k,KL[k],x.r||B[k],x];})
  .concat([['BLK',ROOD,[[1.4,170,314],[2.1,134,319]],{spr:[[2.56,.65]]}],
   ['BLK',ROOD,mid==='mee'?[[1.4,280,314],[2.35,164,319]]:mid==='vast'?[[1.6,280,316],[2.7,214,318]]:[[1.6,280,314],[2.45,160,319]],{spr:mid==='vast'?[[1.42,.65]]:mid==='mee'?[[2.58,.65]]:[]}],
   ['BLK',GRIJS,[[0,404,314]]]]);
}


// ---------- de vergelijkingen ----------
const GROEP=[['blok','Blok'],['verd','Verdediging'],['sys','5-1']];
const LIJST=[
{id:'blok-dicht',cam:{r:12.2,th:0,ph:.95,x:.7,z:3.1},g:'blok',n:'Blok sluiten',t:3.7,k:2.2,
 kijk:'Kijk naar de ruimte tussen SV en MID1 op het moment van de slag.',
 fase:[[0,'Hun pass en set: MID1 leest waar de bal heen gaat'],[.9,'Set naar buiten: MID1 gaat meteen naar SV toe'],[1.95,'Slagmoment: is het blok dicht?'],[2.35,'Het gevolg']],
 goed:{x:'MID1 sluit aan bij SV en springt tegelijk. Het blok is één muur en de bal valt terug op hun helft.',
  s:()=>onsBuiten({MID1:{let:1}}),b:[[2.2,408,345,2.75],[2.9,386,262,.12]],v:[{p:[[382,368],[438,368],[438,344],[382,344]],kl:GROEN,van:1.9},{c:[386,262,16],kl:GROEN,van:2.9}]},
 fout:{x:'MID1 vertrekt te laat en er blijft een gat open. De bal gaat er hard doorheen. PL2 (midachter) staat wel goed achter het gat, maar moet nu een harde bal redden.',
  s:()=>onsBuiten(Object.assign({},GATBLOK,{MID1:Object.assign({let:1},GATBLOK.MID1),PL2:{e:[324,575]}})),b:[[2.2,398,349,2.72],[2.6,324,566,.7],[3.5,250,440,1.4,1.2]],v:[GAT,GATBAAN]},
 tips:['MID1 vertrekt zodra de set los is: kruispas naar buiten, dan pas springen.','SV staat vast bij de antenne, MID1 sluit aan. Niet andersom.','Schouder aan schouder: er past geen bal tussen de vier handen.']},
{id:'blok-gat',cam:{r:12.2,th:0,ph:.95,x:.7,z:3.1},g:'blok',n:'Gat in het blok',t:3.9,k:2.2,
 kijk:'In beide beelden zit er een gat in het blok. Kijk naar PL2, de midachter.',
 fase:[[0,'Hun pass en set: iedereen staat in de 1e uitgangspositie'],[.9,'Set naar buiten: MID1 is te laat, er komt een gat'],[1.95,'Slagmoment: wie staat er achter het gat?'],[2.35,'Het gevolg']],
 goed:{x:'PL2 ziet het gat en gaat erachter staan, in de baan van de bal. De bal komt recht op PL2 af en gaat hoog naar het midden.',
  s:()=>onsBuiten(Object.assign({},GATBLOK,{PL2:{e:[324,575],let:1}})),b:[[2.2,398,349,2.72],[2.6,324,566,.8],[3.8,320,400,2.4,1.6]],v:[GAT,Object.assign({},GATBAAN,{kl:GROEN})]},
 fout:{x:'PL2 gaat naar de gewone plek links naast het blok. Achter het gat staat niemand: de bal valt in het achterveld.',
  s:()=>onsBuiten(Object.assign({},GATBLOK,{PL2:{let:1}})),b:[[2.2,398,349,2.72],[2.65,318,600,.12],[3.3,290,690,.6,.5]],v:[GAT,GATBAAN,{c:[318,600,18],kl:ROOD,van:2.65}]},
 tips:['Blok dicht: midachter staat náást de blokschaduw. Gat in het blok: midachter staat erachter.','Kijk als midachter naar de handen van het blok, niet alleen naar de bal.','Op het slagmoment stilstaan, laag en met het gewicht naar voren.']},
{id:'blok-moment',cam:{r:7.6,th:-.25,ph:1.2,x:2.6,z:.6},g:'blok',n:'Springmoment',t:3.5,k:2.12,
 kijk:'Kijk wanneer SV en MID1 van de grond komen, vergeleken met hun aanvaller.',
 fase:[[0,'Hun pass en set'],[.9,'Set naar buiten: het blok verplaatst en staat stil'],[1.6,'De aanvaller springt: nu wel of niet?'],[2.02,'Slagmoment: zijn de handen boven het net?'],[2.35,'Het gevolg']],
 goed:{x:'Het blok wacht en springt net ná de aanvaller. Op het slagmoment zijn de handen op hun hoogst.',
  s:()=>onsBuiten({SV:{let:1},MID1:{let:1}}),b:[[2.2,408,345,2.75],[2.9,386,262,.12]],v:[{p:[[382,368],[438,368],[438,344],[382,344]],kl:GROEN,van:1.95},{c:[386,262,16],kl:GROEN,van:2.9}]},
 fout:{x:'Het blok springt op de set en is alweer geland als de aanvaller slaat. De bal gaat er gewoon overheen.',
  s:()=>onsBuiten({SV:{let:1,r:[[.7,...START.SV],[1.4,...EIND.SV]],spr:[[1.62,.6]]},MID1:{let:1,r:[[.7,...START.MID1],[1.4,...EIND.MID1]],spr:[[1.62,.6]]}}),
  b:[[2.2,400,349,2.78],[2.7,330,618,.12],[3.3,305,700,.6,.5]],v:[{p:[[382,368],[438,368],[438,344],[382,344]],kl:ROOD,van:1.95},{c:[330,618,18],kl:ROOD,van:2.7}]},
 tips:['Kijk naar de aanvaller, niet naar de bal: spring als de slagarm naar achteren gaat.','Hoge set: later springen. Snelle set: eerder.','Handen over het net duwen, niet omhoog slaan.']},

{id:'schaduw',g:'verd',n:'Uit de blokschaduw',t:3.7,k:2.2,
 kijk:'Het donkere vlak is de blokschaduw: daar komt een harde bal niet. Waar staat PL2?',
 fase:[[0,'Hun pass en set: PL2 wacht midden achterin'],[.9,'Set naar buiten: het blok sluit, PL2 kiest een plek'],[1.95,'Slagmoment: waar kan de bal wél komen?'],[2.35,'Het gevolg']],
 goed:{x:'PL2 stapt naast de blokschaduw en ziet de aanvaller langs het blok. De harde bal komt recht op PL2 af.',
  s:()=>onsBuiten({PL2:{let:1}}),b:[[2.2,376,361,2.62],[2.6,242,592,.8],[3.6,320,400,2.4,1.6]],v:[SCHADUW,{c:[242,601,24],kl:GROEN,van:1.7}]},
 fout:{x:'PL2 staat achter het blok en ziet de bal te laat. De bal gaat langs het blok naar de lege plek.',
  s:()=>onsBuiten({PL2:{e:[372,592],let:1}}),b:[[2.2,376,361,2.62],[2.65,236,606,.12],[3.3,196,690,.6,.5]],v:[SCHADUW,{c:[236,606,18],kl:ROOD,van:2.65}]},
 tips:['Zie je de slagarm niet? Dan sta je in de schaduw: stap opzij.','Eerst kijken waar het blok staat, dan pas je plek kiezen.','Zit er een gat in het blok? Dan ga je er juist achter staan. Zie Blok, Gat in het blok.']},
{id:'stilstaan',g:'verd',n:'Stilstaan bij de slag',t:3.7,k:2.16,
 kijk:'Kijk naar LIB op het moment dat de aanvaller de bal raakt.',
 fase:[[0,'Hun pass en set'],[.9,'Set naar buiten: LIB gaat naar de 2e uitgangspositie'],[1.95,'Slagmoment: staat LIB stil?'],[2.35,'Het gevolg']],
 goed:{x:'LIB is op tijd, staat stil en laag, en kan naar beide kanten. De bal gaat hoog naar het midden.',
  s:()=>onsBuiten({LIB:{let:1,r:[[.9,136,503],[1.6,174,511]]}}),b:[[2.18,372,353,2.68],[2.6,176,504,.8],[3.6,320,400,2.4,1.6]],v:[{c:[174,511,24],kl:GROEN,van:1.7}]},
 fout:{x:'LIB vertrekt te laat en loopt nog als de aanvaller slaat. Omdraaien lukt niet meer: de bal valt achter LIB.',
  s:()=>onsBuiten({LIB:{let:1,r:[[1.65,136,503],[2.75,226,462]]}}),b:[[2.18,372,353,2.68],[2.65,162,526,.12],[3.3,100,590,.6,.5]],v:[{c:[162,526,18],kl:ROOD,van:2.65}]},
 tips:['Verplaatsen doe je tijdens de set. Bij de slag sta je stil.','Ben je er nog niet? Stop toch: stilstaan op de verkeerde plek is beter dan lopen.','Gewicht op de voorvoeten, armen los.']},
{id:'tipbal',g:'verd',n:'Tipbal achter het blok',t:4,k:2.4,
 kijk:'De aanvaller tikt de bal over het blok. Kijk naar P1, rechtsachter op de lijn.',
 fase:[[0,'Hun pass en set'],[.9,'Set naar buiten: het blok neemt de lijn weg'],[1.95,'De aanvaller slaat niet, maar tikt'],[2.3,'Wie heeft de korte bal?'],[2.95,'Het gevolg']],
 goed:{x:'Het blok houdt de lijn dicht, dus P1 kan klaarstaan voor de tip. P1 stapt meteen in en speelt de bal hoog op.',
  s:()=>onsBuiten({P1:{let:1,r:[[.9,424,503],[1.7,420,503],[2.2,420,503],[2.9,404,450]]}}),b:[[3,400,438,.6,.7],[3.9,320,410,2.2,1]],v:[{c:[400,432,22],kl:GROEN,van:2.3}]},
 fout:{x:'P1 zakt uit naar achteren en wacht op een harde bal die het blok al tegenhoudt. De tip valt achter het blok.',
  s:()=>onsBuiten({P1:{let:1,r:[[.9,424,503],[1.7,428,604],[2.7,428,604],[3.3,420,560]]}}),b:[[3.05,400,432,.12,.7],[3.6,396,470,.12,.3]],v:[{c:[400,432,22],kl:ROOD,van:2.3}]},
 tips:['Neemt het blok de lijn weg? Dan is de korte bal erachter voor P1.','Slaat de aanvaller rustig door of laat die de elleboog zakken: denk aan een tip.','Roep ‘tip’ zodra je het ziet.']},
{id:'dekking',cam:LINKS,g:'verd',n:'Eigen aanval dekken',t:3.4,k:1.95,
 kijk:'Nu vallen wij zelf aan met PL1 op Pos 4. Kijk wat de andere vijf doen.',
 fase:[[0,'SV speelt de bal naar buiten'],[.5,'De set is onderweg: iedereen schuift naar PL1 toe'],[1.6,'PL1 slaat in het blok'],[2,'De bal komt hard terug: wie heeft hem?']],
 goed:{x:'LIB, MID1 en PL2 staan laag om PL1 heen, SV en P1 sluiten aan. De bal van het blok wordt opgevangen: we mogen nog een keer.',
  s:()=>dekking(1),b:[...balDek,[2.25,152,440,.5],[3.2,300,400,2.4,1.5]],v:[{c:[145,383,96],kl:GROEN,van:1.4,op:.26}]},
 fout:{x:'Iedereen blijft staan kijken. De bal valt vlak achter PL1 en niemand is dichtbij genoeg.',
  s:()=>dekking(0),b:[...balDek,[2.3,188,418,.12],[2.9,214,440,.12,.4]],v:[{c:[145,383,96],kl:ROOD,van:1.4,op:.22},{c:[188,418,16],kl:ROOD,van:2.3}]},
 tips:['Is de set los? Dan loop je naar de aanvaller toe, ook als je zelf niet aanviel.','Laag zitten en naar de handen van het blok kijken.','Eerste ring: LIB, MID1 en PL2. Tweede ring: SV en P1.']},

{id:'opstelling',g:'sys',n:'Wachten op de service',t:4.2,k:1.2,
 kijk:'Rotatie 1: SV (rechtsachter) staat achter PL1 (rechtsvoor). Kijk wanneer SV vertrekt.',
 fase:[[0,'De scheidsrechter fluit: iedereen staat op volgorde'],[1.05,'De serveerder begint te bewegen: nu pas mag je weg'],[1.9,'De bal komt: SV is onderweg naar het net'],[2.8,'Het gevolg']],
 goed:{x:'SV blijft achter PL1 tot de serveerder begint te bewegen en loopt dan langs PL1 naar het net. Op tijd voor de pass.',
  s:()=>[SERV].concat(r1({SV:{let:1,r:[[1.2,...R1.SV],[2,440,480],[2.8,...NET]]},MID1:{r:[[1.3,...R1.MID1],[2.2,276,439]]},DIA:{r:[[1.3,...R1.DIA],[2.2,112,443]]},PL1:{r:[[3,...R1.PL1],[3.9,446,447]]}})),
  b:[[0,296,26,1.2],[1.6,296,26,1.2],[1.9,296,30,2.7,.6],[3,276,542,.8,1.6],[4.1,336,376,2.5,1.8]],v:[{c:[396,601,24],kl:GROEN,van:0,tot:1.35}]},
 fout:{x:'SV loopt al naar het net na het fluitsignaal, vóór de serveerder beweegt. SV staat dan voor PL1: opstellingsfout en een punt voor de tegenstander.',
  s:()=>[SERV].concat(r1({SV:{let:1,r:[[.15,...R1.SV],[.65,440,480],[1.15,...NET]]}})),b:[[0,296,26,1.2]],v:[{c:[336,379,26],kl:ROOD,van:1}]},
 tips:['Bij het fluitsignaal sta je op volgorde. Weg mag je zodra de serveerder begint te bewegen (uitleg Nevobo, seizoen 2026-2027).','SV moet verder van het net staan dan PL1, de speler op Pos 2.','Klaar om te starten: gewicht naar voren, looproute vrij.']},
{id:'sv-optijd',g:'sys',n:'SV op tijd bij het net',t:4.2,k:2.25,
 kijk:'De pass is onderweg. Kijk waar SV is als de bal aankomt.',
 fase:[[0,'De service komt: SV vertrekt'],[1,'LIB passt naar de vaste plek tussen zone 2 en 3'],[2.05,'De pass komt aan: is SV er al?'],[2.5,'Het gevolg']],
 goed:{x:'SV loopt in één keer door naar de vaste plek, staat stil en kan alle aanvallers kiezen.',
  s:()=>r1({SV:{let:1,r:[[0,...R1.SV],[.65,440,480],[1.4,...NET]]},MID1:{r:[[0,...R1.MID1],[.9,276,439],[2.2,276,425],[3.2,276,380]],spr:[[3.3,.55]]},DIA:{r:[[0,...R1.DIA],[.9,112,443],[2.4,112,443],[3.4,130,366]],spr:[[3.45,.65]]},PL1:{r:[[1.1,...R1.PL1],[2,446,447],[2.5,446,447],[3.4,428,372]]},LIB:{r:[[1.3,...R1.LIB],[2.4,136,503]]},PL2:{r:[[1,...R1.PL2],[2.4,280,559]]}}),
  b:[[0,296,60,3],[1,276,542,.8,1],[2.3,336,374,2.45,2],[3.45,132,358,3,1.3],[3.9,220,120,.12]],v:[{c:[336,379,24],kl:GROEN,van:1.4}]},
 fout:{x:'SV blijft eerst naar de pass kijken en vertrekt te laat. De bal is er eerder dan SV: hooguit een noodbal, of de bal valt.',
  s:()=>r1({SV:{let:1,r:[[1.15,...R1.SV],[1.95,436,500],[2.75,366,420]]},MID1:{r:[[0,...R1.MID1],[.9,276,439]]},DIA:{r:[[0,...R1.DIA],[.9,112,443]]},PL1:{r:[[1.1,...R1.PL1],[2,446,447]]},LIB:{r:[[1.3,...R1.LIB],[2.4,136,503]]},PL2:{r:[[1,...R1.PL2],[2.4,280,559]]}}),
  b:[[0,296,60,3],[1,276,542,.8,1],[2.3,336,374,2.1,2],[2.75,340,366,.12],[3.4,344,385,.12,.3]],v:[{c:[336,372,24],kl:ROOD,van:1.9}]},
 tips:['Eerst lopen, dan kijken: naar je plek terwijl de service onderweg is.','Aankomen vóór de bal en stilstaan met je rechtervoet bij het net.','Loop om PL1 heen, niet door de passlijn.']},
{id:'uithalen',cam:LINKS,g:'sys',n:'Uithalen voor de aanloop',t:4.2,k:2.55,
 kijk:'DIA valt aan op Pos 4. Kijk waar DIA staat als SV de bal speelt.',
 fase:[[0,'De pass is onderweg naar SV: tijd om uit te halen'],[1.2,'SV speelt de bal naar Pos 4'],[1.9,'Aanloop en sprong'],[2.4,'Slagmoment'],[2.7,'Het gevolg']],
 goed:{x:'DIA haalt uit tot buiten de zijlijn en heeft een volledige aanloop. DIA springt hoog en slaat langs het blok.',
  s:()=>aanval({DIA:{let:1,r:[[0,138,379],[.95,104,455],[1.65,104,455],[2.4,130,366]],spr:[[2.5,.7]]}}),
  b:[...balAanval,[2.5,134,358,3.05,1.5],[2.62,182,334,2.85],[3.05,410,220,.12]],v:[{c:[104,455,24],kl:GROEN,van:.8,tot:2},{c:[410,220,20],kl:GROEN,van:3.05}]},
 fout:{x:'DIA blijft bij het net staan. Zonder aanloop is de sprong laag en pakt het blok de bal.',
  s:()=>aanval({DIA:{let:1,r:[[0,138,379],[1.9,138,384],[2.4,134,368]],spr:[[2.5,.22]]}}),
  b:[...balAanval,[2.5,134,358,2.6,1.5],[2.6,138,338,2.55],[3.05,160,420,.12],[3.6,168,460,.12,.3]],v:[{c:[138,382,24],kl:ROOD,van:.8,tot:2},{c:[160,420,16],kl:ROOD,van:3.05}]},
 tips:['Zodra je niet hoeft te passen: naar buiten, met je gezicht naar SV.','Eerst helemaal uithalen, dan pas aanlopen. Van buiten naar binnen.','De laatste twee passen zijn de snelste.']},
{id:'mid-aanloop',cam:LINKS,g:'sys',n:'Midden loopt aan',t:4.2,k:2.55,
 kijk:'De bal gaat naar DIA. Kijk naar hun middenblokker als MID1 wel of niet aanloopt.',
 fase:[[0,'De pass is onderweg naar SV'],[1,'MID1 loopt aan alsof de bal komt'],[1.5,'De bal gaat naar Pos 4'],[2.4,'Slagmoment: hoeveel blokkers staan er?'],[2.7,'Het gevolg']],
 goed:{x:'MID1 loopt vol aan en springt. Hun middenblokker moet mee omhoog en komt te laat bij DIA: nog maar één blokker.',
  s:()=>aanval({MID1:{let:1,r:[[.3,276,439],[1.2,280,384]],spr:[[1.35,.65]]},DIA:{r:DIAGOED,spr:[[2.5,.7]]}},'vast'),
  b:[...balAanval,[2.5,134,358,3.05,1.5],[2.62,152,334,2.8],[3.05,310,120,.12]],v:[{c:[280,384,24],kl:GROEN,van:1,tot:2.9},{c:[310,120,22],kl:GROEN,van:3.05}]},
 fout:{x:'MID1 blijft staan. Hun middenblokker hoeft niet te twijfelen en sluit het blok bij DIA: twee blokkers en de bal komt terug.',
  s:()=>aanval({MID1:{let:1},DIA:{r:DIAGOED,spr:[[2.5,.7]]}},'mee'),
  b:[...balAanval,[2.5,134,358,3.05,1.5],[2.6,150,336,2.75],[3.05,176,424,.12],[3.6,188,466,.12,.3]],v:[{p:[[116,336],[186,336],[186,312],[116,312]],kl:ROOD,van:2.3},{c:[176,424,16],kl:ROOD,van:3.05}]},
 tips:['Loop elke keer aan alsof jij de bal krijgt, ook als je weet dat het niet zo is.','Springen als SV de bal raakt (snelheid 1), niet erna.','Daarna meteen naar de dekking bij DIA.']}
];
// ---------- tijd en plekken ----------
const PAUZE=1.8,NA=1.1; // zo lang staat het beeld stil op het moment waar het om gaat, en aan het eind
const duur=v=>v.t+PAUZE+NA;
// klok (met stilstand) -> seconde in de actie
const actie=(v,c)=>c<v.k?c:c<v.k+PAUZE?v.k:Math.min(v.t,c-PAUZE);
const zacht=u=>u*u*(3-2*u);
function plek(r,t){if(t<=r[0][0])return [r[0][1],r[0][2]];
 for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1];if(t<b[0]){const u=zacht((t-a[0])/(b[0]-a[0]));return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}}
 const e=r[r.length-1];return [e[1],e[2]];}
function balPlek(b,t){if(t<=b[0][0])return b[0].slice(1,4);
 for(let i=0;i<b.length-1;i++){const a=b[i],c=b[i+1];if(t<c[0]){const u=(t-a[0])/(c[0]-a[0]);return [a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u,a[3]+(c[3]-a[3])*u+4*(c[4]||0)*u*(1-u)];}}
 return b[b.length-1].slice(1,4);}
const sprong=(spr,t)=>(spr||[]).reduce((h,[s,p])=>{const d=Math.abs(t-s),w=.32;return d<w?Math.max(h,p*(1-(d/w)*(d/w))):h;},0);
// begint de bal van een kant niet op 0, dan is het hun buitenaanval: die speelt altijd hetzelfde (hunBuiten, balBuiten); de rest staat per kant in LIJST
const kant=(v,k)=>{const z=v[k];if(!z._s){const hun=z.b[0][0]>0;z._s=(hun?hunBuiten():[]).concat(z.s());z._b=hun?balBuiten.concat(z.b):z.b;}return z;};
const punten=q=>q.p||Array.from({length:28},(_,i)=>[q.c[0]+q.c[2]*Math.cos(i/14*Math.PI),q.c[1]+q.c[2]*Math.sin(i/14*Math.PI)*.9]);
const zichtbaar=(q,t)=>t>=q.van&&(q.tot==null||t<q.tot);

// ---------- 3D-model (zelfde vorm als de andere modellen in 3d.js) ----------
const MX=x=>(x-280)/(340/9),MZ=y=>(y-340)/(600/18);
function model(sleutel){const [id,k]=sleutel.split(':'),v=LIJST.find(x=>x.id===id);if(!v)return null;
 const z=kant(v,k),D=duur(v),T=f=>actie(v,f*D);
 return {title:(k==='goed'?'Goed: ':'Fout: ')+v.n,dur:D,
  items:z._s.map(([c,kl,r,o])=>({kind:'player',label:c,color:kl,ring:!!(o&&o.let),pos:f=>{const p=plek(r,T(f));return [MX(p[0]),MZ(p[1])];},lift:f=>sprong(o&&o.spr,T(f))})),
  balls:[{at:f=>{const p=balPlek(z._b,T(f));return [MX(p[0]),p[2],MZ(p[1])];}}],
  polys:z.v.map(q=>({pts:punten(q).map(p=>[MX(p[0]),MZ(p[1])]),color:q.kl,op:q.op||.6,vis:f=>zichtbaar(q,T(f))})),
  cap:f=>faseVan(v,T(f))[1],cam:v.cam||{r:13.4,th:0,ph:.92,x:0,z:2.9},sig:sleutel};}
const faseVan=(v,t)=>{let i=0;while(i<v.fase.length-1&&t>=v.fase[i+1][0])i++;return v.fase[i];};

// ---------- 2D-tekening (reserve) ----------
const VB='-10 236 580 414';
function teken2d(v,k,t){const S=window.S2D;if(!S)return '';const z=kant(v,k);
 return '<rect x="-10" y="212" width="580" height="460" fill="'+S.K.bg+'"/>'+S.court560()
  +'<rect x="-10" y="212" width="12" height="460" fill="'+S.K.apron+'"/><rect x="558" y="212" width="12" height="460" fill="'+S.K.apron+'"/>'
  +z.v.filter(q=>zichtbaar(q,t)).map(q=>'<polygon points="'+punten(q).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="'+q.kl+'" fill-opacity="'+(q.op||.5)+'" stroke="'+q.kl+'" stroke-width="2"/>').join('')
  +z._s.map(([c,kl,r,o])=>{const p=plek(r,t),h=sprong(o&&o.spr,t),x=+p[0].toFixed(1),y=+p[1].toFixed(1),R=21+h*7;
   return (o&&o.let?'<circle cx="'+x+'" cy="'+y+'" r="'+(R+7)+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>':'')+S.tok(x,y,c,kl,R,{fs:15});}).join('')
  +(()=>{const b=balPlek(z._b,t);return S.ball(+b[0].toFixed(1),+(b[1]).toFixed(1),8+b[2]*1.6);})();}

// ---------- scherm ----------
const LSK='vvw.gf';let nu=LIJST[0],klok=0,speelt=true,traag=false,raf=0,vorig=0,klaar=false,aan=false;
try{nu=LIJST.find(x=>x.id===localStorage.getItem(LSK))||nu;}catch(e){}
const rustig=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const ICO={goed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',fout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'};
function bouw(){const el=$('v_gf');if(!el||klaar)return;klaar=true;
 el.insertAdjacentHTML('beforeend','<section class="card gf-kies"><div class="fmode" id="gfGroep" role="group" aria-label="Onderwerp"></div><div id="gfLijst" class="gf-lijst" role="group" aria-label="Vergelijking"></div>'+(window.vvwPosUitleg?vvwPosUitleg():'')+'</section>'
  +'<section class="card gf-beeld"><h2 id="gfTitel"></h2><p id="gfKijk"></p><div class="gf-duo">'
  +['goed','fout'].map(k=>'<figure class="gf-'+k+'"><figcaption>'+ICO[k]+(k==='goed'?'Goed':'Fout')+'</figcaption><div id="gf_'+k+'" class="gf-veld" data-anim></div><p id="gfx_'+k+'"></p></figure>').join('')
  +'</div><div class="gf-bed"><p class="ffase"><b id="gfFase"></b></p><input type="range" id="gfTijd" aria-label="Tijdlijn van beide animaties" min="0" max="1" step="0.002" value="0">'
  +'<div class="row fbed"><button type="button" id="gfSpeel"></button><button type="button" id="gfOpnieuw">Opnieuw</button><button type="button" id="gfTraag" aria-pressed="false">Langzaam</button></div></div></section>'
  +'<section class="card gf-tips"><h2>Zo leer je het aan</h2><ul id="gfTips"></ul></section>');
 $('gfGroep').onclick=e=>{const b=e.target.closest('[data-g]');if(b&&b.dataset.g!==nu.g)kies(LIJST.find(x=>x.g===b.dataset.g).id);};
 $('gfLijst').onclick=e=>{const b=e.target.closest('[data-id]');if(b){kies(b.dataset.id);naarBeeld();}};
 // tik op een beeld: pauze of verder (de knop eronder doet hetzelfde); een tik op een speler opent zijn ogen (3d.js)
 $('v_gf').querySelector('.gf-duo').addEventListener('click',e=>{if(e.target.closest('.gf-veld')&&!e.target.closest('button')&&!document.querySelector('dialog[open]'))$('gfSpeel').click();});
 $('gfSpeel').onclick=()=>{if(!speelt&&klok>=duur(nu)-.01)klok=0;speelt=!speelt;knoppen();};
 $('gfOpnieuw').onclick=()=>{klok=0;speelt=true;knoppen();beeld();};
 $('gfTraag').onclick=()=>{traag=!traag;knoppen();};
 $('gfTijd').oninput=e=>{speelt=false;klok=+e.target.value*duur(nu);knoppen();beeld();};
 vul();}
// telefoon: na het kiezen meteen beide beelden in het scherm
function naarBeeld(){if(innerWidth>=700)return;const y=document.querySelector('.gf-beeld').getBoundingClientRect().top+scrollY-8;scrollTo({top:y,behavior:rustig()?'auto':'smooth'});}
function knoppen(){const s=$('gfSpeel'),t=$('gfTraag');if(!s)return;s.textContent=speelt?'Pauzeer':'Afspelen';t.setAttribute('aria-pressed',String(traag));}
function kies(id){const v=LIJST.find(x=>x.id===id);if(!v)return;nu=v;try{localStorage.setItem(LSK,id);}catch(e){}vul();}
function vul(){if(!klaar)return;
 // wie minder beweging wil, krijgt het beslissende moment als stilstaand beeld en speelt zelf af
 klok=rustig()?nu.k:0;speelt=!rustig();
 $('gfGroep').innerHTML=GROEP.map(([k,n])=>'<button type="button" data-g="'+k+'" class="'+(k===nu.g?'on':'')+'" aria-pressed="'+(k===nu.g)+'">'+n+'</button>').join('');
 $('gfLijst').innerHTML=LIJST.filter(x=>x.g===nu.g).map(x=>'<button type="button" data-id="'+x.id+'" class="'+(x===nu?'on':'')+'" aria-pressed="'+(x===nu)+'">'+esc(x.n)+'</button>').join('');
 $('gfTitel').textContent=nu.n;$('gfKijk').textContent=nu.kijk;
 ['goed','fout'].forEach(k=>{$('gfx_'+k).textContent=nu[k].x;
  $('gf_'+k).innerHTML='<svg class="gf3" data-gf="'+nu.id+':'+k+'" viewBox="'+VB+'" role="img" aria-label="'+(k==='goed'?'Goed: ':'Fout: ')+esc(nu[k].x)+'"></svg>';});
 $('gfTips').innerHTML=nu.tips.map(x=>'<li>'+esc(x)+'</li>').join('');
 knoppen();beeld();}
function beeld(){const t=actie(nu,klok),f=faseVan(nu,t),e=$('gfFase'),r=$('gfTijd');
 if(e._f!==f){e._f=f;e.innerHTML='<i>Stap '+(nu.fase.indexOf(f)+1)+' van '+nu.fase.length+'</i>'+esc(f[1]);}
 if(document.activeElement!==r||speelt)r.value=(klok/duur(nu)).toFixed(3);
 ['goed','fout'].forEach(k=>{const s=$('gf_'+k).querySelector('svg.gf3');if(!s)return;const w=s.closest('.a3w');
  if(w&&w.classList.contains('a3on'))return; // 3D ligt eroverheen: 2D hoeft niet elk beeldje
  s.innerHTML=teken2d(nu,k,t);});}
function lus(ts){raf=0;if(!aan)return;const dt=Math.min(.05,(ts-vorig)/1000);vorig=ts;
 // het draaibare 3D-venster ligt eroverheen: even wachten
 if(speelt&&!document.querySelector('dialog[open]')){klok+=dt*(traag?.4:.85);if(klok>=duur(nu))klok=0;beeld();}
 raf=requestAnimationFrame(lus);}
window.vergelijkView=function(a){aan=a;if(a){bouw();beeld();if(!raf){vorig=performance.now();raf=requestAnimationFrame(lus);}}};
// voor 3d.js: het model, de tijd (0-1) en de klok van een tekening
window.vvwGf={model,tijd:()=>klok/duur(nu),lijst:LIJST,actie,plek,kant,
 zet:(id,c)=>{kies(id);speelt=false;klok=c;knoppen();beeld();}}; // zet: op een vast moment stilzetten (controle en schermafbeeldingen)
window.vvwGoedFout=id=>{if(!window.vvwGf)return;const v=LIJST.find(x=>x.id===id);if(v){nu=v;try{localStorage.setItem(LSK,id);}catch(e){}if(klaar)vul();}setView('gf');scrollTo(0,0);};
if(typeof S!=='undefined'&&S.view==='gf')vergelijkView(true); // tabblad stond al open terwijl dit bestand nog laadde
})();
