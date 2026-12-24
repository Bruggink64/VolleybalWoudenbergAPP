// senioren-themas.js – thema's voor Jeugd & Senioren (gekozen door Yannick, 02-12-2026) en per oefening de indeling.
// Een oefening mag in meer thema's staan; het eerste thema is het belangrijkste.
// Eigen oefeningen en cluboefeningen zonder eigen keuze krijgen thema's via senThVan (uit het oude thema en de soort oefening).
(function(){
const N={wu:'Warming-up',insp:'Inspelen',inspspel:'Inspeel spelletje',blessure:'Blessurepreventie',vsrv:'Verdediging Service',pass:'Pass / Receptie',
 vral:'Verdediging Rally',aanval:'Aanval',blok:'Blokkering',blokv:'Blokverdediging',serve:'Serveren',sideout:'Side-Out',rally:'Rally',
 trans:'Transitie',sv:'Spelverdeling',tech:'Techniek',cond:'Conditie',wed:'Wedstrijdje',cool:'Cooling-down'};
window.SENTHN=N;
window.SENTHK=Object.keys(N);
const M={
"s1":["wu","serve","pass","tech"],"s2":["insp","vral","sv","aanval"],"s3":["sideout","vsrv","pass","aanval"],"s4":["vral","blokv","trans"],"s5":["wed","sideout","trans"],"s6":["wed","sideout","serve"],"s7":["insp","vral"],"s8":["wu","cond","vral"],
"s9":["wu","serve"],"s10":["wu","blok","blessure"],"s11":["insp","pass","sv"],"s12":["vral","trans","sv"],"s13":["aanval","sv","tech"],"s14":["blok","tech"],"s15":["vsrv","pass","serve"],"s16":["blokv","aanval"],
"s17":["inspspel","sideout","aanval"],"s18":["sideout","aanval","sv"],"s19":["wed","sideout","rally"],"s20":["wed","rally","vral","trans"],"s21":["wed","serve","sideout"],"n1":["insp","tech"],"n2":["wu","sv","insp"],"n3":["wu","insp"],
"n4":["wu","vral"],"n5":["wu","serve"],"n6":["wu","blok"],"n7":["wu","vral"],"n8":["vsrv","pass","tech"],"n9":["vsrv","pass","sideout"],"n10":["sv","sideout","tech"],"n11":["sv","tech"],
"n12":["aanval","tech"],"n13":["aanval","sv","tech"],"n14":["blok","tech"],"n15":["blok","tech"],"n16":["vral","tech"],"n17":["vral","trans","tech"],"n18":["serve","tech"],"n19":["serve","tech"],
"n20":["blok","trans","aanval"],"n21":["inspspel","sideout","aanval"],"n22":["aanval","sideout","blok"],"n23":["blokv","vral","blok"],"n24":["sideout","vsrv","pass","sv"],"n25":["rally","trans"],"n26":["serve","sideout","wed"],"n27":["wed","aanval","trans","sv"],
"n28":["aanval","sideout"],"n29":["blokv","aanval"],"n30":["wed","sideout"],"n31":["wed","sideout","serve","rally"],"n32":["wed","vral","blokv"],"n33":["wed","trans","rally"],"n34":["wed","blok"],"n35":["wed","aanval"],
"n36":["wed","sideout","serve"],"n37":["wed","sideout","rally"],"n38":["wed","serve"],"n39":["wed","blok","aanval"],"n40":["wed","vral"],"n41":["wed","rally","trans"],"n42":["wu","insp"],"n43":["wu"],
"n44":["wu","blok","vral"],"n45":["wu","blessure","aanval"],"n46":["wu","vral"],"n47":["insp","sv"],"n48":["insp","pass"],"n49":["insp","inspspel"],"n50":["insp","pass"],"n51":["insp","aanval","vral"],
"n52":["insp","serve","pass"],"n53":["insp"],"n54":["insp","aanval"],"n55":["wu"],"n56":["wu"],"n57":["wu","blok","vral","aanval"],"n58":["wu"],"n59":["wu","cond"],
"n60":["wu","blok"],"n61":["wu","inspspel","trans"],"n62":["wu"],"n63":["wu","aanval"],"n64":["insp","tech"],"n65":["insp"],"n66":["insp","aanval"],"n67":["insp","pass","sv"],
"n68":["insp","vral"],"n69":["pass","vsrv","tech"],"n70":["vsrv","pass","sideout","serve"],"n71":["sv","aanval","tech"],"n72":["blok","tech"],"n73":["vral","tech"],"n74":["vral","tech","cond"],"n75":["vsrv","blok","aanval","sideout"],
"n76":["sideout","sv","aanval"],"n77":["vral","trans","sv"],"n78":["aanval","vral","trans"],"n79":["inspspel","wed"],"n80":["inspspel","wed","rally"],"n81":["trans","aanval","rally"],"n82":["sideout","vral","rally"],"n83":["wed","sideout","serve"],
"n84":["wed","sideout","trans","vral"],"n85":["serve","wed"],"n86":["cond","trans","vral"],"n87":["aanval","tech","sv"],"n88":["wu","blessure"],"n89":["wu","blessure"],"n90":["wu","cond"],"n91":["wu","blessure"],
"n92":["wu"],"n93":["wu","cond"],"n94":["wu"],"n95":["wu"],"n96":["wu","cond"],"n97":["wu","cond"],"n98":["wu","sideout"],"n99":["wu"],
"n100":["wu","inspspel"],"n101":["wu"],"n102":["wu"],"n103":["wu"],"n104":["wu","inspspel"],"n105":["wu","inspspel"],"n106":["wu","insp"],"n107":["vsrv","pass","tech"],
"n108":["pass","aanval","sideout","tech"],"n109":["vsrv","pass","tech"],"n110":["serve","sideout","vsrv"],"n111":["sideout","trans","sv"],"n112":["wed","sideout"],"n113":["wu","cond"],"n114":["insp","sv","tech"],"n115":["insp"],
"n116":["aanval","tech","sideout"],"n117":["aanval","tech"],"n118":["trans","vral","aanval"],"n119":["aanval","blok","tech"],"n120":["aanval","tech"],"n121":["aanval","sideout","tech"],"n136":["wu","inspspel"],"n122":["sv","blok","sideout","tech"],
"n123":["blokv","vral","tech"],"n124":["blokv","vral"],"n125":["blok","tech"],"n126":["sv","tech"],"n127":["sv","trans","tech"],"n128":["vral","blokv","trans"],"n129":["blok","vral","tech"],"n130":["wu","cond"],
"n131":["trans","aanval","pass"],"n132":["sideout","aanval","wed"],"n133":["insp","serve","inspspel"],"n134":["sv","tech","sideout"],"n135":["wed","trans","sv"],"n137":["wu","cond"],"n138":["wu","aanval","blok"],"n139":["wu"],
"n140":["wu","aanval"],"n141":["insp","pass","sv","aanval"],"n142":["insp","vral","sv"],"n143":["insp","sv","aanval"],"n144":["inspspel","insp"],"n145":["pass","vral","tech"],"n146":["vsrv","pass","tech"],"n147":["vsrv","pass","serve","tech"],
"n148":["vsrv","serve","sideout"],"n149":["vsrv","pass","tech"],"n150":["insp","pass"],"n151":["aanval","tech","blessure"],"n152":["sideout","aanval","serve"],"n153":["aanval","tech"],"n154":["blok","trans","aanval","tech"],"n155":["aanval","vral","tech"],
"n156":["aanval","tech"],"n157":["wed","aanval","sideout"],"n158":["blok","tech"],"n159":["wu","blok"],"n160":["blok","tech"],"n161":["blokv","vral","trans"],"n162":["blokv","aanval","sideout"],"n163":["vral","tech"],
"n164":["vral","trans"],"n165":["vral","trans"],"n166":["vral","aanval","inspspel"],"n167":["vral","tech"],"n168":["blokv","aanval","tech"],"n169":["inspspel","wed"],"n170":["wed","aanval","sideout"],"n171":["sideout","serve","blok"],
"n172":["wed","trans","aanval"],"n173":["aanval","sideout"],"n174":["sideout","sv","aanval","tech"],"n175":["aanval","sideout","blok"],"n176":["aanval","blok","tech"],"n177":["sv","sideout","tech"],"n178":["sv","tech","aanval"],"n179":["insp","vral"],
"n180":["vral","tech"],"n181":["pass","trans","rally"],"n182":["wu","blok","vral"],"n183":["blokv","blok","vral"],"n184":["insp","vral"],"n185":["sv","vral","tech"],"n186":["trans","blok","rally","wed"],"n187":["rally","trans","blokv"],
"n188":["pass","vsrv","tech"],"n189":["sideout","pass","sv","aanval"],"n190":["insp","vral"],"n191":["wu","pass"],"n192":["wu","cond","pass"],"n193":["wu","aanval"],"n194":["inspspel","serve","sideout"],"n195":["trans","aanval","vral"],
"n196":["wed","aanval","sideout"],"n197":["insp","pass"],"n198":["wu","aanval"],"n199":["wed","sideout","serve"],"n200":["wed","pass"],"n201":["pass","vral","tech"],"n202":["insp","tech"],"n203":["aanval","vral","tech"],
"n204":["wed","sideout","trans"],"n205":["sv","trans","rally"],"n206":["wu","cond"],"n207":["wu","inspspel"],"n208":["insp","sideout","sv"],"n209":["insp","vral","aanval"],"n210":["insp","vral"],"n211":["insp","vral","sv"],
"n212":["insp","vral"],"n213":["wed","sideout","aanval"],"n214":["vral","tech"],"n215":["pass","vsrv","tech"],"n216":["insp","pass","tech"],"n217":["serve","wed","cond"],"n218":["vral","cond","tech"],"n301":["wed","sideout","serve"],
"n302":["wed","sideout","rally"],"n303":["wed","rally","vral"],"n304":["wed","serve","rally"],"n305":["wed","sideout","rally"],"n306":["wed","rally"],"n307":["wed","vral","rally"],"n308":["wed","sideout","pass"],"n309":["wed","sideout","serve"],
"n310":["wed","sideout","sv"],"n311":["wed","rally","serve"],"n312":["wed","aanval","sideout"],"n313":["wed","vral","rally"],"n314":["wed","trans","aanval","blok"],"n315":["wed","serve","blok","aanval"],"n316":["wed","aanval","sv","sideout"],"n317":["wed","blokv","blok"],
"n318":["wed","serve","sideout","rally"],"n319":["wed","rally"],"n320":["wed","serve","sideout"],"n321":["wed","rally"],"n322":["wed","sideout","rally"],"n323":["wed","sideout","trans"],"n324":["wed","sideout","serve"],"n325":["wed","aanval","rally"],
"n326":["wed","aanval","blok","serve"],"n327":["wed","vral","rally"],"n328":["wed","serve","sideout"],"n329":["wed","rally"],"n330":["wed","serve","sideout"],"n331":["wed","rally"],"n332":["wed","aanval","sideout"],"n333":["wed","serve"],
"n334":["aanval","sideout","wed"],"n335":["wed","sv","aanval"],"n336":["aanval","blok","wed"],"n337":["blok","vral","wed"],"n338":["wed","rally","trans"],"n339":["aanval","vral","wed"],"n340":["wed","trans","rally"],"n341":["wed","sideout","serve"],
"n342":["sideout","pass","serve"],"n343":["wed","sideout","serve"],"n344":["insp","inspspel","aanval"],"n345":["insp","vral"],"n346":["aanval","vral","trans"],"n347":["trans","sideout","vral","rally"],"n348":["wed","aanval","blok","vral"],"n349":["serve","vsrv","pass"],
"n350":["sideout","vsrv","aanval"],"n351":["vsrv","pass","serve"],"n352":["insp","inspspel"],"n353":["insp","sideout","aanval"],"n354":["insp","vral","tech"],"n355":["inspspel","insp"],"n356":["insp","tech"],"n357":["insp","vral","blokv"],
"n358":["insp","tech","sv"],"n417":["wu","vral"],"n432":["wu"],"n439":["wu","insp"],"n407":["vsrv","pass","sideout"],"n430":["wu","insp"],"n425":["wu"],"n404":["serve","tech"],
"n411":["vsrv","pass","sideout","tech"],"n446":["wu","blessure","aanval"],"n376":["aanval","tech"],"n418":["wu","vral","pass"],"n399":["blok","trans","vral","tech"],"n388":["aanval","blok","tech"],"n455":["sideout","vsrv","tech"],"n370":["vral","tech"],
"n386":["sv","tech"],"n444":["wu","inspspel"],"n453":["wu","aanval"],"n373":["pass","vsrv","tech"],"n414":["vral","tech"],"n408":["serve","tech"],"n383":["sideout","sv","pass","tech"],"n402":["serve","tech"],
"n395":["aanval","tech"],"n372":["vral","tech"],"n363":["insp","pass","wu"],"n366":["blokv","blok","vral"],"n389":["aanval","tech","sideout"],"n371":["vral","tech","wed"],"n397":["aanval","tech","sideout"],"n424":["wu","pass"],
"n447":["wu","insp"],"n377":["sv","vral","tech"],"n427":["wu","pass"],"n360":["insp","sv","inspspel"],"n380":["sv","tech"],"n420":["wu","vral","blessure"],"n452":["wu","inspspel"],"n396":["aanval","tech","blok"],
"n359":["insp","aanval","tech"],"n421":["wu","insp"],"n440":["wu","insp"],"n374":["vral","tech"],"n390":["aanval","tech"],"n369":["wed","rally","sideout","serve"],"n415":["wu","insp"],"n428":["wu","insp","pass"],
"n393":["aanval","tech","sideout"],"n362":["insp","pass"],"n423":["wu","blok"],"n451":["wu","blok"],"n442":["wu","inspspel"],"n385":["sv","tech","blok"],"n438":["wu","inspspel","trans"],"n364":["insp","vsrv","pass"],
"n413":["tech","vral"],"n400":["blok","tech","blokv"],"n384":["sv","tech"],"n457":["sideout","sv","vsrv"],"n429":["wu","pass","vsrv"],"n381":["sv","tech"],"n391":["aanval","tech"],"n368":["aanval","blok","trans"],
"n394":["aanval","tech"],"n433":["wu","insp"],"n378":["sv","tech","sideout"],"n448":["wu","blessure"],"n409":["pass","vsrv","tech"],"n443":["wu","insp"],"n456":["sideout","tech"],"n436":["wu","pass"],
"n412":["pass","tech"],"n449":["wu","insp"],"n405":["serve","tech"],"n431":["wu","blessure","aanval"],"n392":["aanval","tech"],"n458":["sideout","sv","vsrv"],"n410":["pass","sideout","tech"],"n435":["wu","blessure"],
"n401":["blokv","vral","blok"],"n437":["wu","insp","sv"],"n454":["wu","vral"],"n387":["sv","sideout","tech"],"n365":["trans","vral","blok","aanval"],"n422":["wu","vral"],"n441":["wu","inspspel"],"n375":["vral","tech","blessure"],
"n379":["sv","pass","tech"],"n361":["insp","pass","tech"],"n434":["wu","vral"],"n445":["wu","inspspel"],"n450":["wu","insp"],"n426":["wu","blessure","cond"],"n416":["wu","vral"],"n367":["sideout","sv","aanval"],
"n419":["wu","inspspel"],"n382":["sv","tech"],"n406":["serve","vral","rally"],"n403":["vsrv","pass","serve","wed"],"n459":["sv","sideout"],"n460":["sv","sideout","aanval"],"n461":["sideout","pass","aanval"],"n462":["sideout","pass","aanval"],
"n463":["sideout","aanval","sv"],"n464":["sideout","aanval","sv"],"n465":["sideout","aanval","sv"],"n466":["trans","serve","vral"],"n467":["vsrv","pass","sideout"],"n468":["trans","blok","sv"],"n469":["sideout","aanval","wed"],"n470":["sideout","vsrv","wed"],
"n471":["sideout","aanval","wed"],"n472":["sideout","sv","aanval"],"n473":["sideout","vsrv","wed"],"n474":["sideout","trans","aanval"],"n475":["sideout","wed","vsrv"],"n476":["sideout","aanval","sv"],"n477":["rally","serve","trans","vral"],"n478":["serve","sideout","vsrv"],
"n479":["sideout","vsrv","pass"],"n480":["sideout","rally","trans"],"n481":["sideout","vsrv","wed"],"n482":["wed","sideout"],"n483":["wed","sideout","serve","vsrv"],"n484":["wed","rally","serve"],"n485":["wed","sideout"],"n486":["wed","sideout","aanval"],
"n487":["wed","sideout","rally","serve"],"n488":["wed","sideout"],"n489":["wed","sideout","aanval"],"n490":["wed","sideout"],"n491":["wed","sideout","aanval"],"n492":["wed","blokv","trans"],"n493":["wed","sideout","aanval","sv"],"n494":["wed","sideout"],
"n495":["blok","tech"],"n496":["blok","blokv","tech"],"n497":["blok","tech"],"n498":["blok","tech"],"n499":["blok","sv","tech"],"n500":["blok","tech"],"n501":["blok","tech"],"n502":["blok","blokv","trans"],
"n503":["blok","blokv","tech"],"n504":["blok","blokv","tech"],"n505":["blok","tech"],"n506":["blok","tech"],"n507":["blok","tech"],"n508":["blok","tech"],"n509":["vral","tech"],"n510":["vral","tech"],
"n511":["vral","tech"],"n512":["vral","tech"],"n513":["vral","tech"],"n514":["vral","trans","tech"],"n515":["blokv","vral","blok"],"n516":["vral","blokv","aanval"],"n517":["blokv","aanval","trans"],"n518":["vral","blokv"],
"n519":["blok","aanval","inspspel"],"n520":["blok","trans","blokv"],"n521":["wed","blokv","blok","vral"],"n522":["blok","blokv"],"n523":["blokv","trans","vral"],"n524":["blok","blokv"],"n525":["blok","vral","blokv"],"n526":["wed","blokv","vral"],
"n527":["vral","trans"],"n528":["blok","blokv"],"n529":["blokv","vral"],"n530":["wed","blokv","blok"],"n531":["wed","blokv","trans"],"n532":["wed","vral","trans"],"n533":["wed","vral","blokv"],"n534":["wed","blok","sideout"],
"n535":["wed","blok","blokv"],"n536":["wed","blok","trans","rally"],"n537":["wed","vral","blokv"],"n538":["wed","blok"],"n539":["wed","vral","trans"],"n540":["wed","vral","trans"],"n601":["inspspel","insp","wu"],"n602":["inspspel","insp","sv"],
"n603":["wed","trans","aanval"],"n604":["tech","aanval","pass"],"n605":["tech","vral"],"n606":["serve","vsrv","tech"],"n607":["wed","rally"],"n608":["wed","sideout","sv","vral"],"n609":["wu","blessure"],"n610":["wu","blessure"],
"n611":["wu","blessure"],"n612":["wu","blessure"],"n613":["wu","blessure"],"n614":["vral","tech","trans"],"n615":["vral","trans","wed"],"n616":["wu","insp","inspspel"],
"n701":["serve"],"n702":["wed","rally","insp"],"n703":["wu","inspspel"],"n704":["wu","vral","trans"],"n705":["aanval","vral","wed"],"n706":["sideout","wed","trans"],"n707":["wed","sideout","trans"],"n708":["sideout","aanval","sv"],"n709":["vsrv","pass","serve","tech"],"n710":["vral","tech"],"n711":["blok","trans","aanval"],"n712":["blok","blokv","tech"],"n713":["wed","sideout","aanval"],"n714":["serve","cond","tech"],"n715":["pass","vsrv","tech"],"n716":["insp","vral"],"n717":["wu","aanval"],"n718":["wu","tech","insp"],"n719":["wu","vral"],"n720":["pass","sv","serve","tech"],"n721":["vral","aanval","tech"],"n722":["vral","trans","sv"],"n723":["wu","insp"],"n724":["wu","pass"],"n725":["sv","tech"]
};
// Cooling-down: rustige afsluiting zonder tekening
const CD=[
 ['cd1','Uitlopen en rustig rekken',8,'Twee rondjes rustig uitlopen rond het veld, daarna samen in een kring rekken.',
  ['Twee rondjes rustig joggen rond het veld; het tempo zakt elk halve rondje.','In een kring: kuiten en hamstrings rekken, elk been 20 tellen.','Heupbuigers en bovenbenen rekken in een uitvalspas, elk been 20 tellen.','Schouders en armen: arm voor de borst langs en achter het hoofd, elke kant 20 tellen.'],
  ['Rustig ademen, niet verend rekken','Laat de spelers om de beurt een oefening voordoen']],
 ['cd2','Schouder- en rugontspanning in tweetallen',6,'In tweetallen de schouders en rug losmaken na een training met veel slagen en blokken.',
  ['Tweetallen met de rug naar elkaar: samen langzaam draaien en de bal aan elkaar doorgeven (10 keer per kant).','Armen rustig rondzwaaien, eerst voorwaarts dan achterwaarts.','Kat-koe op handen en knieën: rug bol en hol, rustig in het tempo van de ademhaling.','Liggend: knieën samen naar links en rechts laten zakken.'],
  ['Geen haast, de hartslag moet omlaag','Vooral voor aanvallers en blokkeerders']],
 ['cd3','Rustig toetsen en terugblik',8,'Tweetallen toetsen rustig over korte afstand, daarna een korte terugblik met de groep.',
  ['Tweetallen toetsen bovenhands op 3 meter afstand, rustig en hoog.','Na 3 minuten onderhands passen, ook rustig en hoog.','De trainer roept de groep bij elkaar in een kring.','Iedere speler noemt één ding dat goed ging en één ding voor de volgende keer.'],
  ['Laag tempo: dit is afbouwen, geen oefening meer','Houd de terugblik kort (hooguit 3 minuten)']],
 ['cd4','Ademhaling en ontspanning op de vloer',5,'Liggend op de rug de ademhaling rustig maken en de spieren een voor een ontspannen.',
  ['Iedereen ligt op de rug, ogen dicht, handen op de buik.','Vier tellen in, vier tellen vasthouden, zes tellen uit; vijf keer herhalen.','Van voeten naar schouders: elke spiergroep 3 tellen aanspannen en loslaten.','Rustig opstaan via de zij.'],
  ['Zachte stem van de trainer','Goed na een zware of spannende training']]
];
// oude thema's en soort oefening (blok) omzetten naar de nieuwe thema's
const OUD={warming:['wu'],inspelen:['insp'],sideout:['sideout'],service:['serve','vsrv'],aanval:['aanval'],blok:['blok','blokv'],verdediging:['vral'],transitie:['trans']};
const BL={wu:'wu',insp:'insp',tech:'tech',zes:'wed',eind:'wed'};
window.senThVan=d=>{const o=[];const add=k=>{if(N[k]&&!o.includes(k))o.push(k);};
 (Array.isArray(d.th)?d.th:[]).forEach(add);if(o.length)return o;
 if(M[d.id])return M[d.id].slice();
 if(BL[d.blok])add(BL[d.blok]);(d.thema||[]).forEach(t=>(OUD[t]||[]).forEach(add));if(!o.length)add('tech');return o.slice(0,4);};
// cooling-down erbij en elke oefening haar thema's. Sinds 1.56 laadt senioren.js (window.SEN) pas als Jeugd & Senioren
// nodig is, na dit bestand (de namen hierboven zijn er dan al, voor rooster.js en eigen.js): senioren-app.js roept
// senThVul dan zelf aan. Eén keer per lijst.
function vul(){const S=window.SEN;if(!Array.isArray(S)||S.__th)return;Object.defineProperty(S,'__th',{value:true});
 CD.forEach(([id,t,min,opzet,stappen,aandacht])=>{if(S.some(d=>d.id===id))return;const v=[280,500];
  S.push({id,t,blok:'wu',thema:['warming'],min,opzet,doel:'',stappen,aandacht,variatie:'',p:[],bal:[v,v,v,v,v],need:1,geenTek:true,zb:true,vast:true,allen:true,th:['cool']});});
 S.forEach(d=>{d.th=window.senThVan(d);});}
window.senThVul=vul;vul();
})();
