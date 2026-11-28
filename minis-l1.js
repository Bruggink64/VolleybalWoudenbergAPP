// minis-l1.js – eigen animaties voor mini-oefeningen van level 1 (28-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertje, zelf hooghouden,
// circuits) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// ---------- aanvallen ----------
// Swing door de rollende hoepels
'019634e5-7931-74ff-b2a3-399a62d8f6a3':{net:false,bk:'throw',
 p:[['T','t',[-.04,.5]],['A','a',[.45,-.08]],['B','a',[.75,-.08]],['C','a',[.45,1.08]],['D','a',[.75,1.08]]],
 b:['A','A',[.55,.5],[.85,.55]],mo:[['hoepel',[[.02,.5],[.3,.5],[.55,.5],[.85,.5]]]],
 cap:['De trainer rolt een hoepel naar de overkant','A gooit met de swingworp door de hoepel','Door de hoepel = 1 punt','Daarna rolt de volgende hoepel']},
// Grote en kleine ballenspel
'019634e5-7933-7590-8182-2ebaaff7ddf3':{net:false,bk:'throw',
 o:[['bank',.3,-.02],['bank',.7,-.02],['bank',.3,1.02],['bank',.7,1.02]],
 p:[['T','t',[-.06,.5]],['A','a',[.3,-.12]],['B','a',[.7,-.12]],['C','b',[.3,1.12]],['D','b',[.7,1.12]]],
 mo:[['grootbal',[[.5,.5],[.5,.5],[.5,.6],[.5,.95],[.5,.95]]]],
 b:['A','A',[.5,.46],[.5,.46],[.5,.46]],
 cap:['Team boven gooit met tennisballen naar de grote bal','Raak!','De grote bal rolt naar de bank van de overkant','Tegen hun bank = punt; de bal gaat terug naar het midden']},
// Tsjechische aanval: zo ver mogelijk over het net, in de vakken met punten
'019634e5-7934-7523-a328-c371f64fb4df':{bk:'high',
 o:[['vak',.6,.5,'1',.16,.9],['vak',.76,.5,'2',.16,.9],['vak',.92,.5,'3',.16,.9]],
 p:[['A','a',[.15,.3]],['B','a',[.15,.7]]],
 b:['A',[.9,.4],'B',[.75,.62]],
 cap:['A gooit de tennisbal ver over het net: vak 3','B gooit: vak 2','Zo ver mogelijk, maar wel in het veld']},
// Smash en scoor via de mat (1 tegen 1)
'019634e5-7935-7046-a422-5885d7fe778c':{bk:'bounce',o:[['mat',.25,.5],['mat',.75,.5]],
 p:[['A','a',[.2,.3]],['B','b',[[.8,.7],[.8,.7],[.8,.58],[.8,.58]]]],
 b:['A',[.75,.5],'B','B'],
 cap:['A slaat de bal op de mat aan de overkant','B probeert de bal te vangen','Gevangen: B speelt verder vanaf die plek','Niet gevangen: punt voor A']},
// Ingooi-stuit-vang (2 tegen 2)
'019634e5-7936-7cec-850c-700cd73e959b':{bk:'bounce',o:[['pylon',.5,.35],['pylon',.5,.65]],
 p:[['A','a',[.25,.35]],['B','a',[.25,.7]],['C','b',[[.75,.35],[.68,.45],[.68,.45],[.68,.45]]],['D','b',[.75,.7]]],
 b:['A','C','B',[.22,.82]],
 cap:['A gooit met een stuit tussen de pylonen onder het net door','C vangt en gooit over het net','Vang-gooi over het net tot de bal valt','Bal op de grond: opnieuw onder het net door']},
// ---------- blokkeren ----------
// Door de hoepel
'019634e5-7937-7a4b-b94f-72dab83bdc40':{net:false,
 o:[['hoepel',.2,.25],['hoepel',.2,.75],['hoepel',.8,.25],['hoepel',.8,.75]],
 p:[['H1','w',[.2,.16]],['H2','w',[.2,.84]],['H3','w',[.8,.16]],['H4','w',[.8,.84]],
  ['A','a',[[.2,.35],[.2,.65],[.8,.65],[.8,.35],[.8,.35]]],['B','a',[[.8,.65],[.8,.35],[.2,.35],[.2,.65],[.2,.65]]]],
 cap:['Vier spelers houden een hoepel omhoog','Spring bij elke hoepel en steek je handen erdoor','Ga naar de volgende hoepel','Alle hoepels gehad? Neem de hoepel van de laatste over']},
// ---------- bovenhands ----------
// Vanaf de knieën
'019634e5-7938-77b2-bd07-cc1ac9453eaa':{net:false,bk:'high',
 p:[['A','a',[[.32,.5],[.32,.5],[.24,.5],[.24,.5]]],['B','b',[.62,.5]]],
 b:['A','B','A','A'],
 cap:['A legt de bal van boven in de handen van B (op de knieën)','B veert in en stoot de bal met een boog terug','A doet een paar passen naar achteren en vangt','Na 10 keer wisselen van taak']},
// Ballonstuit
'019634e5-7938-77b2-bd07-cc1ac9f09eb9':{net:false,bk:'bounce',
 p:[['A','a',[.38,.5]],['B','a',[.62,.5]]],
 b:['A','A','A',[.38,.62],'A'],b2:[[.4,.42],[.6,.42],[.6,.42],[.6,.42],[.6,.42]],
 cap:['A tikt de ballon met de bal in het kommetje naar B','A stuitert de volleybal 3 keer met twee handen','Bal weer vast in het kommetje','B tikt de ballon terug']},
// Vang-stoot in de hoepel
'019634e5-7939-7697-a5ba-31eb29980890':{bk:'throw',o:[['hoepel',.36,.5]],
 p:[['A','a',[.25,.5]],['B','b',[.75,.5]]],
 b:['A','B',[.36,.5],'A'],
 cap:['A gooit de bal onderhands omhoog over het net','B stoot de bal terug zodat hij in de hoepel stuit','A vangt de bal na de stuit','Na 10 keer wisselen van rol']},
// Powerbounce
'019634e5-7939-7697-a5ba-31eb29bfc035':{net:false,bk:'throw',o:[['korf',.72,.5],['kast',.5,.82]],
 p:[['A','a',[[.3,.5],[.3,.5],[.3,.5],[.7,.62],[.5,.82],[.08,.62]]],['B','a',[.16,.5]],['C','a',[.06,.5]]],
 b:['A',[.3,.6],[.72,.5],'A','A','A'],
 cap:['Stuit de bal voor jezelf op','Speel hem bovenhands door de korf (2 punten)','Haal je bal op','Klim met de bal over de kast','Sluit achteraan aan']},
// Bounce-set estafette
'019634e5-793a-7046-b336-683366e64e29':{bk:'throw',o:[['vak',.62,.5,'1',.2,.9],['vak',.86,.5,'2',.24,.9],['pylon',.73,-.02],['pylon',.73,1.02],['kar',.2,1.04]],
 p:[['N','s',[.44,.5]],['A','a',[[.12,.3],[.3,.42],[.3,.42],[.12,.3]]],['B','a',[.04,.3]],['C','a',[.12,.7]]],
 b:['N',[.4,.48],'A',[.85,.45]],
 cap:['De speler aan het net bouncet de bal (1)','A loopt in en neemt de bal','A speelt hem bovenhands over het net (2)','Achterste vak = 2 punten, voorste = 1']},
// ---------- onderarms ----------
// (Vang-gooi, mikken op de mat)
'019634e5-793c-7072-a870-f2f13e03fef7':{bk:'throw',o:[['mat',.78,.28],['mat',.78,.72],['kar',.4,1.04]],
 p:[['T','t',[.44,.5]],['L1','a',[[.18,.28],[.18,.28],[.18,.28],[.74,.28],[.4,.92],[.02,.72]]],['L2','a',[.06,.28]],['R1','a',[.18,.72]],['R2','a',[.06,.72]]],
 b:['T','L1',[.78,.28],'L1','L1',[.42,.98]],
 cap:['De trainer gooit naar de voorste van het linkerrijtje','Die vangt onderarms en gooit over het net op de mat','Op de mat = 1 punt; hij haalt zelf de bal op','En legt de bal in de ballenkar','Hij sluit achteraan in het andere rijtje']},
// ---------- serveren ----------
// Rol en scoor! (keeper bij het net, doel zo breed als het veld)
'019634e5-793c-7072-a870-f2f13fca9d50':{bk:'roll',o:[['pylon',.45,-.02],['pylon',.45,1.02],['pylon',.55,-.02],['pylon',.55,1.02]],
 p:[['K','w',[[.44,.5],[.44,.5],[.44,.3],[.44,.3]]],['A','a',[.12,.3]],['B','a',[.12,.7]],['K2','w',[.56,.5]],['C','b',[.88,.4]]],
 b:['B',[.48,.14],[.62,.1],'B'],
 cap:['B rolt de bal vanaf 4,5 meter naar het doel','De keeper duikt, maar de bal glipt erlangs','Onder het net door = doelpunt','Hoe vaak scoor je in 90 seconden?']},
// ---------- verdedigen ----------
// (Sluit hem op)
'019634e5-793c-7072-a870-f2f14558a552':{net:false,bk:'roll',p:[['A','a',[.12,.4]],['B','a',[[.12,.62],[.45,.58],[.86,.52],[.86,.52]]]],
 b:['A',[.45,.47],[.86,.47],[.86,.47]],o:[['pylon',.92,.75]],
 cap:['A rolt de tennisbal rustig weg','B sprint mee naar de bal','B zet de pylon over de bal, vóór de achterlijn','Daarna wisselen van rol']},
// Zo laag mogelijk
'019634e5-793c-7072-a870-f2f14635fa5b':{bk:'throw',p:[['A','a',[.25,.5]],['B','b',[[.75,.5],[.72,.62],[.75,.5]]]],
 b:['A',[.73,.64],'A'],
 cap:['A stoot de bal bovenhands over het net','B vangt hem onderhands, zo laag mogelijk bij de grond','B speelt terug en het begint opnieuw']},
// ---------- tactiek individueel ----------
// In de kegel
'019634e5-793d-7613-951a-d149edca6c49':{bk:'throw',o:[['kar',.66,1.04]],
 p:[['T','t',[.62,.5]],['A','a',[[.28,.35],[.28,.35],[.22,.22],[.28,.35],[.28,.35],[.28,.35]]],['B','a',[[.28,.65],[.28,.65],[.28,.65],[.28,.65],[.22,.8],[.28,.65]]]],
 b:['T',[.22,.22],'A','T',[.22,.8],'B'],
 cap:['De trainer gooit links van de spelers','A roept "ik!" en vangt de bal in de pylon','Terug naar je plek','Nu rechts','B roept "ik!" en vangt in de pylon']},
// Speel en go (1 tegen 1, één in het veld, één achter het veld)
'019634e5-793d-7613-951a-d149ed333e53':{bk:'throw',
 p:[['A','a',[[.25,.5],[.25,.5],[.25,.5],[.25,.5],[-.08,.5]]],['A2','a',[[-.08,.5],[-.08,.5],[-.08,.5],[-.08,.5],[.25,.5]]],['B','b',[[.75,.5],[.75,.5],[.7,.3],[.7,.3],[.7,.3]]],['B2','b',[1.08,.5]]],
 b:['A','B','B',[.3,.78],'A2'],
 cap:['A begint met een onderhandse ingooi','B vangt en kiest hoe de bal teruggaat','De bal valt bij A op de grond','A wisselt met de speler achter het veld']},
// Om de pylon en pass
'019634e5-793d-7613-951a-d149ee672fbe':{bk:'throw',o:[['pylon',.88,.5]],
 p:[['A','a',[.42,.5]],['B','b',[[.7,.5],[.7,.5],[.7,.5],[.92,.5],[.7,.5]]]],
 b:['A',[.66,.6],'A','A','A'],
 cap:['A gooit de bal onder het net door (of erover)','B speelt terug: vang-gooi (onder) of vang-stoot (over)','B loopt snel rond de pylon','En is klaar voor de volgende bal']},
// Van grote hoogte
'019634e5-793d-7613-951a-d149ee8f8038':{bk:'high',o:[['kast',.24,.5],['pylon',.62,.12],['pylon',.62,.5],['pylon',.62,.88]],
 p:[['K','a',[.24,.5]],['G','w',[.12,.8]],['V1','b',[[.72,.35],[.72,.35],[.68,.42],[.72,.35]]],['V2','b',[.72,.68]]],
 b:['G','K',[.68,.42],[.28,.3]],
 cap:['De aangever geeft een bal aan de speler op de kast','Die gooit over het net: hoog of strak','V1 vangt voor hij de grond raakt','V1 speelt de bal terug over het net']},
// ---------- warming-up ----------
// Stoot en draai
'019634e5-793c-7072-a870-f2f140c090b6':{net:false,bk:'high',p:[['F','a',[.35,.5]],['U','a',[.65,.5]]],
 b:['F','U','U','F','F'],
 cap:['F stoot de bal boven het hoofd naar U','F draait een hele draai; U vangt voor de borst','U stoot de bal terug','U draait een hele draai; F vangt']},
// Samen gooien en vangen: twee ballen tegelijk, één hoog en één laag
'019634e5-793c-7072-a870-f2f14285eaa2':{net:false,bk:'throw',p:[['A','a',[.35,.5]],['B','a',[.65,.5]]],
 b:['A','B','A'],b2:['B','A','B'],
 cap:['Tegelijk gooien: A gooit hoog, B gooit laag','Beide spelers vangen in stilstand, en weer']},
// Er in en er uit (2 tegen 2, wisselen na elke bal over het net)
'019634e5-793d-7613-951a-d149ec544465':{bk:'throw',
 p:[['A','a',[[.25,.35],[.25,.35],[.25,-.1],[.25,-.1]]],['W','a',[[.25,-.1],[.25,-.1],[.25,.35],[.25,.35]]],['B','a',[.25,.7]],['C','b',[.75,.35]],['D','b',[.75,.7]]],
 b:['A','C','C','B'],
 cap:['A gooit de bal over het net','A wisselt snel met de speler aan de zijkant','C speelt terug met vang-stoot of vang-gooi','Zo gaat de rally door']},
// Pepernoten estafette: drie hoedjes per speler
'0196c86f-b29d-70e0-a21f-66df2164fc86':{net:false,bk:'throw',
 o:[['pylon',.15,.3],['pylon',.5,.3],['pylon',.85,.3],['pylon',.15,.7],['pylon',.5,.7],['pylon',.85,.7]],
 p:[['A','a',[[.85,.22],[.5,.22],[.85,.22],[.5,.22],[.15,.22]]],['B','a',[[.85,.62],[.5,.62],[.85,.62],[.5,.62],[.15,.62]]]],
 cap:['Breng een pepernoot van hoedje 3 naar hoedje 2','Haal de volgende','Alle drie in hoedje 2? Dan één voor één naar hoedje 1','Alles in hoedje 1: ga zitten en eet ze op']},
// Aap en de kokosnoot
'm8':{net:false,
 p:[['T','t',[1.04,.92]],['P1','a',[.5,.12]],['P2','a',[.72,.24]],['P3','a',[.78,.5]],['J','b',[[.72,.76],[.72,.76],[.72,.76],[.66,.86],[.6,.98]]],['P5','a',[.5,.88]],['P6','a',[.28,.76]],['P7','a',[.22,.5]],['P8','a',[.28,.24]],
  ['AAP','w',[[.62,1.05],[.61,.82],[.5,.5],[.61,.82],[.6,1.04]]]],
 b:[[.5,.5],[.5,.5],'AAP','AAP','AAP'],
 cap:['De aap gaat tussen twee palmbomen de kring in','Hij pakt de kokosnoot','En moet via dezelfde opening naar buiten','De apenjager (J) mag hem nu tikken']},
// Bal zoeken: BOEM!
'm9':{net:false,bk:'throw',
 p:[['_1','a',[.5,.12]],['_2','a',[.74,.28]],['_3','a',[.74,.72]],['_4','a',[.5,.88]],['_5','a',[.26,.72]],['_6','a',[.26,.28]],['M','w',[[.5,.5],[.5,.5],[.5,.5],[.5,.5],[.6,.6]]]],
 b:['_1','_2','_3','_3',[.6,.6]],
 cap:['De bal gaat rond in de kring','Het kind in het midden telt tot 20','"BOEM!": de bal gaat hoog de lucht in','Het kind in het midden springt op en vangt']},
// Bescherm je mat! (mat rechtop tegen de muur)
'm24':{net:false,bk:'throw',o:[['muur',.01,.5],['mat',.05,.5],['pylon',.08,.85]],
 p:[['V','w',[[.12,.5],[.12,.5],[.12,.4],[.12,.4],[.12,.6],[.12,.6]]],['A','a',[.6,.3]],['B','a',[.62,.5]],['C','a',[.6,.7]]],
 b:['A',[.1,.4],[.1,.4],'C',[.06,.55],[.06,.55]],
 cap:['A gooit met de slagworp naar de mat','De verdediger houdt de bal tegen','Volgende worp: C','Raak de mat: C pakt een hoedje','Hoedjes op? Dan wisselen']}
});
