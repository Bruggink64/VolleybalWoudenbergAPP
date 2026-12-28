// minis-l1.js – eigen animaties voor mini-oefeningen van level 1 (28-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertje, zelf hooghouden,
// circuits) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// Wie roept, die vangt (eigen oefening)
'm61':{bk:'throw',T:10,
 p:[['A','a',[.24,.28]],['B','a',[[.24,.74],[.24,.74],[.27,.54],[.24,.7]]],['C','b',[[.76,.28],[.73,.46],[.76,.3],[.76,.28]]],['D','b',[[.76,.72],[.82,.74],[.76,.72],[.76,.72]]]],
 b:['A','C','B',[.72,.5]],
 cap:['A gooit tussen C en D in; C roept "ik!" en vangt','C gooit terug; nu roept B "ik!" en vangt','B gooit weer over, maar niemand roept','De bal valt: punt voor A en B']},
// Samen het veld dekken (eigen oefening)
'm62':{bk:'throw',T:12,
 p:[['T','t',[.68,.5]],['V','a',[[.25,.3],[.39,.2],[.25,.3],[.22,.5],[.25,.3]]],['W','a',[[.25,.7],[.24,.5],[.25,.7],[.1,.82],[.25,.7]]],['_1','w',[-.07,.35]],['_2','w',[-.07,.65]]],
 b:['T','V','T','W','T'],
 cap:['V is het dichtst bij en vangt; W schuift naar het midden','V gooit terug; allebei terug naar je startplek','Nu is de bal voor W; V schuift naar het midden','W gooit terug en jullie staan weer klaar','Na 5 ballen komt het volgende tweetal']},
// ---------- aanvallen ----------
// ---------- blokkeren ----------
// ---------- bovenhands ----------
// Vang-stoot in de hoepel
'019634e5-7939-7697-a5ba-31eb29980890':{bk:'throw',o:[['hoepel',.36,.5]],
 p:[['A','a',[.25,.5]],['B','b',[.75,.5]]],
 b:['A','B',[.36,.5],'A'],
 cap:['A gooit de bal onderhands omhoog over het net','B stoot de bal terug zodat hij in de hoepel stuit','A vangt de bal na de stuit','Na 10 keer wisselen van rol']},
// ---------- onderarms ----------
// ---------- serveren ----------
// ---------- verdedigen ----------
// ---------- tactiek individueel ----------
// Speel en go (1 tegen 1, één in het veld, één achter het veld)
'019634e5-793d-7613-951a-d149ed333e53':{bk:'throw',
 p:[['A','a',[[.25,.5],[.25,.5],[.25,.5],[.25,.5],[-.08,.5]]],['A2','a',[[-.08,.5],[-.08,.5],[-.08,.5],[-.08,.5],[.25,.5]]],['B','b',[[.75,.5],[.75,.5],[.7,.3],[.7,.3],[.7,.3]]],['B2','b',[1.08,.5]]],
 b:['A','B','B',[.3,.78],'A2'],
 cap:['A begint met een onderhandse ingooi','B vangt en kiest hoe de bal teruggaat','De bal valt bij A op de grond','A wisselt met de speler achter het veld']},
// ---------- warming-up ----------
// Stoot en draai
'019634e5-793c-7072-a870-f2f140c090b6':{net:false,bk:'high',p:[['F','a',[.35,.5]],['U','a',[.65,.5]]],
 b:['F','U','U','F','F'],
 cap:['F stoot de bal boven het hoofd naar U','F draait een hele draai; U vangt voor de borst','U stoot de bal terug','U draait een hele draai; F vangt']},
// Aap en de kokosnoot
'm8':{net:false,
 p:[['T','t',[1.04,.92]],['P1','a',[.5,.12]],['P2','a',[.72,.24]],['P3','a',[.78,.5]],['J','b',[[.72,.76],[.72,.76],[.72,.76],[.66,.86],[.6,.98]]],['P5','a',[.5,.88]],['P6','a',[.28,.76]],['P7','a',[.22,.5]],['P8','a',[.28,.24]],
  ['AAP','w',[[.62,1.05],[.61,.82],[.5,.5],[.61,.82],[.6,1.04]]]],
 b:[[.5,.5],[.5,.5],'AAP','AAP','AAP'],
 cap:['De aap gaat tussen twee palmbomen de kring in','Hij pakt de kokosnoot','En moet via dezelfde opening naar buiten','De apenjager (J) mag hem nu tikken']},
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// l1a: level 1, oefening 1-45 (nagelopen 24-12-2026)
addMiniScripts({
// Swing door de rollende hoepels: bal rolde met de hoepel mee i.p.v. erdoor; nu ook een worp van de andere zijlijn en een tweede hoepel
'019634e5-7931-74ff-b2a3-399a62d8f6a3':{net:false,bk:'throw',
 p:[['T','t',[-.05,.5]],['A','a',[.45,-.08]],['B','a',[.75,-.08]],['C','a',[.45,1.08]],['D','a',[.75,1.08]]],
 mo:[['hoepel',[[.02,.5],[.3,.5],[.5,.5],[.72,.5],[1,.5],[1.06,.5]]],['hoepel',[[.02,.6],[.02,.6],[.02,.6],[.3,.5],[.7,.5],[.9,.5]]]],
 b:['A','A',[.5,.5],[.56,.93],[.56,.93],[.56,.93]],b2:['D','D','D','D',[.7,.5],[.64,.07]],
 cap:['De trainer rolt een hoepel naar de overkant','A gooit met de swingworp','Door de hoepel = 1 punt; de volgende hoepel rolt al','D gooit vanaf de andere zijlijn','Ook raak: 1 punt voor D','Wie verzamelt de meeste punten?']},
// Grote en kleine ballenspel: maar één team gooide, namen vielen buiten beeld en de grote bal ging niet terug naar het midden
'019634e5-7933-7590-8182-2ebaaff7ddf3':{net:false,bk:'throw',
 o:[['bank',.3,.02],['bank',.7,.02],['bank',.3,.98],['bank',.7,.98]],
 p:[['T','t',[-.06,.5]],['A','a',[[.3,-.08],[.3,-.08],[.3,-.08],[.3,-.08],[.44,.32],[.3,-.08]]],['B','a',[.7,-.08]],['C','b',[.3,1.09]],['D','b',[.7,1.09]]],
 mo:[['grootbal',[[.5,.5],[.5,.5],[.5,.9],[.5,.5],[.5,.5],[.5,.4]]]],
 b:['A',[.48,.4],[.46,.36],[.46,.36],'A','A'],b2:['D','D','D','D',[.52,.62],[.56,.68]],
 cap:['A gooit vanachter de bank naar de grote bal','Raak! De bal rolt naar de banken van de overkant','Tegen hun bank = punt; de bal gaat terug naar het midden','A haalt één nieuwe bal uit het veld; D gooit terug','A gaat weer achter de bank staan','Vanachter de bank gooien, steeds maar één nieuwe bal']},
// Wilhelm Tell: opgooi, slag en stuit onder het net door stonden niet in beeld; spelers schoven terwijl ze op de knie zitten
'019634e5-7933-7590-8182-2ebab06665a1':{bk:'bounce',T:14,
 p:[['A','a',[.3,.28]],['B','b',[.7,.28]],['C','a',[.3,.75]],['D','b',[.7,.75]]],
 b:['A',[.32,.12],[.58,.28],'B',[.68,.12],[.42,.28],'A'],b2:['D',[.68,.59],[.42,.75],'C',[.32,.59],[.58,.75],'D'],
 cap:['A zit op één knie en gooit de bal met twee handen op','A slaat de bal onder het net door, met een stuit','De bal komt na de stuit bij B','B doet hetzelfde: opgooien','En slaan, onder het net door met een stuit','De bal komt weer bij A','Zo speel je steeds heen en weer']},
// Tsjechische aanval: de bal vloog van het vak terug naar B; iedere speler heeft een eigen tennisbal
'019634e5-7934-7523-a328-c371f64fb4df':{bk:'high',
 o:[['vak',.6,.5,'1',.16,.9],['vak',.76,.5,'2',.16,.9],['vak',.92,.5,'3',.16,.9]],
 p:[['A','a',[.15,.3]],['B','a',[.15,.7]]],
 b:['A',[.92,.33],[.92,.33],[.92,.33]],b2:['B','B',[.76,.67],[.76,.67]],
 cap:['A gooit zijn tennisbal ver over het net: vak 3','B gooit ook: vak 2','Zo ver mogelijk, maar wel in het veld','Wie verzamelt de meeste punten?']},
// Smash en scoor via de mat: één mat per tweetal in het midden, en B speelt verder vanaf de vangplek (was niet te zien)
'019634e5-7935-7046-a422-5885d7fe778c':{net:false,bk:'throw',o:[['mat',.5,.5]],
 p:[['A','a',[.32,.5]],['B','b',[[.68,.5],[.68,.5],[.72,.36],[.72,.36],[.72,.36]]]],
 b:['A',[.5,.5],'B',[.5,.5],[.26,.72]],
 cap:['A gooit of slaat de bal op de mat','B probeert de bal te vangen','Gevangen: B speelt verder vanaf die plek','A kan niet vangen: punt voor B','Daarna opnieuw']},
// Smash tegen de muur: via de grond en weer vangen was niet te zien, en de achterste spelers hadden geen bal
'019634e5-7936-7cec-850c-700cd72004a6':{net:false,bk:'throw',o:[['muur',.01,.5]],
 p:[['A','a',[.32,.28]],['B','a',[.32,.72]]],
 b:['A',[.14,.28],[.03,.28],'A','A','A'],b2:['B','B','B',[.14,.72],[.03,.72],'B'],
 cap:['A smasht de bal op de grond','De bal stuit door tegen de muur','A vangt de bal; iedereen heeft een eigen bal','B doet hetzelfde: grond, muur...','... en vangen','Geen muur? Stuiter de bal naar elkaar']},
// Ingooi-stuit-vang: de ingooi ging niet door het poortje en de stuit was niet te zien
'019634e5-7936-7cec-850c-700cd73e959b':{bk:'throw',o:[['pylon',.5,.28],['pylon',.5,.72]],
 p:[['A','a',[.25,.45]],['B','a',[[.25,.8],[.25,.8],[.25,.8],[.25,.8],[.25,.8],[.25,.8]]],['C','b',[.72,.52]],['D','b',[[.75,.85],[.75,.85],[.75,.85],[.75,.85],[.79,.68],[.79,.68]]]],
 b:['A',[.56,.5],'C','B',[.78,.62],[.78,.62]],
 cap:['A gooit met één hand tussen de pylonen onder het net door','Na de stuit vangt C de bal','C gooit de bal over het net; B vangt','B gooit over het net: de bal valt op de grond','D haalt de bal op','Opnieuw beginnen met een worp onder het net door']},
// Spiegelwand: spelers schoven over elkaar en leider/volger waren niet te herkennen
'019634e5-7937-7a4b-b94f-72dab7c6645c':{
 p:[['L','a',[[.43,.18],[.43,.36],[.465,.36],[.43,.36],[.43,.22],[.43,.18]]],['V','b',[[.57,.18],[.57,.34],[.535,.36],[.57,.36],[.57,.32],[.57,.18]]],
  ['L2','a',[[.43,.82],[.43,.64],[.465,.64],[.43,.64],[.43,.78],[.43,.82]]],['V2','b',[[.57,.82],[.57,.66],[.535,.64],[.57,.64],[.57,.68],[.57,.82]]]],
 cap:['De leider (L) beweegt langs het net, V volgt','L maakt een bloksprong: V springt tegelijk mee','Landen op je eigen kant, raak het net niet aan','L doet alsof: V moet goed blijven kijken','V springt alleen als L echt springt','Blijf aan je eigen kant van het veld']},
// Hands-up in the air: spelers gingen steeds naar hetzelfde lintje, de tekst zegt een ander lintje
'019634e5-7937-7a4b-b94f-72dab7f825ba':{
 o:[['vak',.5,.14,'🎀',.001,.001],['vak',.5,.38,'🎀',.001,.001],['vak',.5,.62,'🎀',.001,.001],['vak',.5,.86,'🎀',.001,.001]],
 p:[['A','a',[[.45,.14],[.04,.2],[.45,.38],[.04,.44],[.45,.62]]],['B','a',[[.55,.86],[.96,.8],[.55,.62],[.96,.56],[.55,.38]]]],
 cap:['Netband getikt? Radslag of duik naar de achterlijn','Kies een ander lintje en tik de netband weer aan','Weer een radslag of duik naar de achterlijn','En door naar het volgende lintje','Wie heeft het snelst alle lintjes gehad?']},
// Door de hoepel: het overnemen van de hoepel aan het eind was niet te zien, H2 en H4 stonden achter hun hoepel
'019634e5-7937-7a4b-b94f-72dab83bdc40':{net:false,
 o:[['hoepel',.2,.22],['hoepel',.2,.76],['hoepel',.8,.22],['hoepel',.8,.76]],
 p:[['H1','w',[.2,.1]],['H2','w',[[.2,.93],[.2,.93],[.2,.93],[.2,.93],[.34,.8]]],['H3','w',[[.8,.1],[.8,.1],[.8,.1],[.8,.1],[.66,.2]]],['H4','w',[.8,.93]],
  ['A','a',[[.2,.35],[.2,.62],[.8,.62],[.8,.35],[.8,.1]]],['B','a',[[.8,.62],[.8,.35],[.2,.35],[.2,.62],[.2,.93]]]],
 cap:['Spring bij de hoepel en steek je handen erdoor','Ren door naar de volgende hoepel','En naar de laatste','Alle vier gehad? Neem die laatste hoepel over','Nu springt de speler die de hoepel vasthield']},
// Ballonnenlijn: spelers gingen steeds naar dezelfde ballon; het koord hangt tussen twee korfbalpalen
'019634e5-7937-7a4b-b94f-72dab8b21d34':{
 o:[['korf',.5,-.1],['korf',.5,1.08],['vak',.5,.1,'🎈',.001,.001],['vak',.5,.26,'🎈',.001,.001],['vak',.5,.42,'🎈',.001,.001],['vak',.5,.58,'🎈',.001,.001],['vak',.5,.74,'🎈',.001,.001],['vak',.5,.9,'🎈',.001,.001]],
 p:[['A','a',[[.45,.1],[.04,.16],[.45,.26],[.04,.32],[.45,.42]]],['B','a',[[.55,.9],[.96,.84],[.55,.74],[.96,.68],[.55,.58]]]],
 cap:['Ballon aan het koord getikt? Duik naar de achterlijn','Spring en tik de volgende ballon aan','Na elke poging een duik naar de achterlijn','En weer een ballon verder','Zo langs alle ballonnen, van laag naar hoog']},
// Blokpower: de vier onderdelen waren niet te zien (geen muur, mat of lijn)
'019634e5-793c-7072-a870-f2f142564964':{net:false,T:13,
 o:[['muur',1,.5],['mat',.68,.84],['vak',.2,.8,'',.004,.26],['vak',.06,.1,'1',.001,.001],['vak',.7,.1,'2',.001,.001],['vak',.56,.7,'3',.001,.001],['vak',.06,.7,'4',.001,.001]],
 p:[['A','a',[[.38,.22],[.08,.22],[.08,.22],[.08,.22],[.08,.22]]],['A2','a',[[.44,.22],[.14,.22],[.14,.22],[.14,.22],[.14,.22]]],
  ['B','a',[[.92,.08],[.92,.08],[.92,.5],[.92,.5],[.92,.5]]],['B2','a',[[.82,.25],[.82,.25],[.82,.4],[.82,.4],[.82,.4]]],
  ['T','t',[.78,.84]],['C','b',[[.62,.84],[.62,.84],[.62,.84],[.68,.84],[.68,.84]]],['C2','b',[[.54,.88],[.54,.88],[.54,.88],[.54,.88],[.54,.88]]],
  ['D','b',[[.17,.8],[.17,.8],[.17,.8],[.17,.8],[.23,.8]]],['D2','b',[[.23,.8],[.23,.8],[.23,.8],[.23,.8],[.29,.8]]]],
 cap:['Kruiwagen: op je handen naar de achterlijn','Muurwandelen: 3 meter zijwaarts, voeten tegen de muur','Handstand op de mat, de trainer steunt met een arm','Duwspel: D duwt D2 over de lijn = punt','Klaar? Door naar het volgende onderdeel']},
// Vanaf de knieën: A legde de bal van ver in de handen; nu dichtbij en daarna een paar passen naar achteren
'019634e5-7938-77b2-bd07-cc1ac9453eaa':{net:false,bk:'high',
 p:[['A','a',[[.54,.5],[.54,.5],[.34,.5],[.34,.5],[.54,.5]]],['B','b',[.62,.5]]],
 b:['A','B','B','A','A'],
 cap:['A legt de bal van boven in de handen van B (op de knieën)','B veert in; A doet een paar passen naar achteren','B stoot de bal met een boog naar A','A vangt en komt weer naar voren','Na 10 keer wisselen van taak']},
// Ballonstuit: B had geen volleybal en de ballon ging nooit terug
'019634e5-7938-77b2-bd07-cc1ac9f09eb9':{net:false,bk:'bounce',
 p:[['A','a',[.36,.5]],['B','a',[.64,.5]]],
 mo:[['grootbal',[[.4,.4],[.5,.28],[.6,.4],[.5,.28],[.4,.4]]]],
 b:['A',[.33,.66],'A','A','A'],b2:['B','B','B',[.67,.66],'B'],
 cap:['A tikt de ballon (wit) met de volleybal naar B','A stuitert de bal 3 keer en pakt hem weer vast','B tikt de ballon met de volleybal terug','B stuitert de bal 3 keer en pakt hem weer vast','Je handen blijven steeds een kommetje']},
// Powerbounce: A sloot naast de rij aan in plaats van achteraan, de rij schoof niet door
'019634e5-7939-7697-a5ba-31eb29bfc035':{net:false,bk:'throw',o:[['korf',.72,.4],['kast',.5,.85]],
 p:[['A','a',[[.3,.4],[.3,.4],[.3,.4],[.3,.4],[.7,.55],[.5,.85],[.02,.4]]],['B','a',[[.17,.4],[.17,.4],[.17,.4],[.17,.4],[.17,.4],[.3,.4],[.3,.4]]],['C','a',[[.02,.4],[.02,.4],[.02,.4],[.02,.4],[.02,.4],[.17,.4],[.17,.4]]]],
 b:['A',[.36,.56],[.33,.36],[.72,.4],'A','A','A'],
 cap:['A stuit de bal voor zichzelf op','De bal komt omhoog: handen boven het hoofd','Speel hem door de korf = 2 punten, tegen de korf = 1','A haalt de bal op','Klim met de bal over de kast','A sluit weer achteraan in de rij','Nu is B aan de beurt']},
// Bounce-set estafette: het was één groepje; nu twee teams, met een echte stuit en inlopen
'019634e5-793a-7046-b336-683366e64e29':{bk:'throw',
 o:[['vak',.62,.5,'1',.2,.9],['vak',.86,.5,'2',.24,.9],['pylon',.73,-.02],['pylon',.73,1.02],['kar',.42,-.1],['kar',.42,1.08]],
 p:[['N1','s',[.45,.24]],['A','a',[[.2,.24],[.24,.24],[.33,.24],[.33,.24],[-.02,.24]]],['B','a',[[.09,.24],[.09,.24],[.09,.24],[.09,.24],[.2,.24]]],['C','a',[[-.02,.24],[-.02,.24],[-.02,.24],[-.02,.24],[.09,.24]]],
  ['N2','s',[.45,.72]],['D','b',[[.2,.72],[.24,.72],[.33,.72],[.33,.72],[-.02,.72]]],['E','b',[[.09,.72],[.09,.72],[.09,.72],[.09,.72],[.2,.72]]],['F','b',[[-.02,.72],[-.02,.72],[-.02,.72],[-.02,.72],[.09,.72]]]],
 b:['N1',[.38,.3],'A',[.86,.3],[.86,.3]],b2:['N2',[.38,.78],'D',[.62,.76],[.62,.76]],
 cap:['De speler aan het net bouncet de bal op de grond','A en D lopen in en gaan onder de bal staan','Bovenhands over het net: achterin 2 punten, vooraan 1','Sluit achteraan aan, de volgende loopt in','Welk team heeft als eerste 15 punten?']},
// Vang-gooi en radslag: de rij viel buiten beeld en stond niet rechtsachter, radslag ontbrak
'019634e5-793c-7072-a870-f2f13def96ff':{bk:'throw',T:15,o:[['pylon',.24,.5]],
 p:[['T','t',[.44,.5]],['A','a',[[.2,.82],[.2,.82],[.2,.82],[.12,.5],[.2,.18],[.2,.18],[-.07,.3],[-.04,.82]]],
  ['B','a',[[.08,.82],[.08,.82],[.08,.82],[.08,.82],[.08,.82],[.08,.82],[.2,.82],[.2,.82]]],['C','a',[[-.04,.82],[-.04,.82],[-.04,.82],[-.04,.82],[-.04,.82],[-.04,.82],[.08,.82],[.08,.82]]]],
 b:['T','A','T','T','A','T','T','T'],
 cap:['De trainer gooit naar A op rechtsachter','A vangt onderarms en gooit direct terug','A beweegt snel achter de pylon langs','Op linksachter komt meteen de tweede bal','Ook die gaat met vang-gooi terug naar de trainer','A maakt een radslag achter het veld','A sluit weer aan in de rij','Nu is B aan de beurt']},
// Vang-gooi, mikken op de mat: het rechterrijtje kwam niet aan de beurt en L1 stond over R2 heen
'019634e5-793c-7072-a870-f2f13e03fef7':{bk:'throw',o:[['mat',.78,.28],['mat',.78,.72],['kar',.4,1.06]],
 p:[['T','t',[.44,.5]],['L1','a',[[.18,.28],[.18,.28],[.18,.28],[.74,.28],[.4,.93],[-.06,.72]]],['L2','a',[[.06,.28],[.06,.28],[.06,.28],[.18,.28],[.18,.28],[.18,.28]]],['R1','a',[.18,.72]],['R2','a',[.06,.72]]],
 b:['T','L1',[.78,.28],'L1',[.42,1.02],[.42,1.02]],b2:[null,null,'T','R1',[.78,.72],[.78,.72]],
 cap:['De trainer gooit naar de voorste van het linkerrijtje','L1 vangt onderarms en gooit over het net op de mat','Op de mat = 1 punt. Nu gooit de trainer naar rechts','L1 legt de bal in de kar; R1 mikt op de mat','L1 sluit achteraan in het andere rijtje','Daarna is L2 aan de beurt']},
// Circuit balrollen: de vier onderdelen waren niet te herkennen
'019634e5-793c-7072-a870-f2f1489e9a6d':{net:false,bk:'roll',
 o:[['pylon',.1,.2],['pylon',.05,.12],['pylon',.05,.28],['pylon',.44,.12],['pylon',.97,.04],['pylon',.97,.38],['pylon',.56,.12],['bank',.28,.8],['vak',.25,.09,'1',.001,.001],['vak',.75,.09,'2',.001,.001],['vak',.7,.62,'3',.001,.001],['vak',.2,.62,'4',.001,.001]],
 p:[['A','a',[.44,.22]],['A2','a',[.44,.42]],['B','b',[.56,.22]],['B2','b',[.56,.42]],['C1','a',[.58,.8]],['C2','a',[.76,.8]],['C3','a',[.94,.8]],['D','b',[.4,.8]],['D2','b',[.46,.95]]],
 b:['A',[.06,.2],[.06,.2],[.06,.2],[.06,.2]],b2:['B','B',[1.02,.21],[1.02,.21],[1.02,.21]],
 mo:[['bal',[[.61,.8],[.61,.8],[.61,.8],[.91,.8],[.61,.8]]],['bal',[[.36,.8],[.36,.8],[.36,.8],[.36,.8],[.06,.8]]]],
 cap:['Bowlen: rol met één hand de pylonen om','Goalbal: rol tussen de twee pylonen door','Poortbal: rol door de benen van de middelste speler','Bank: hoe ver rol je de bal over de bank?','Op tijd door naar het volgende onderdeel']},
// Rol en scoor!: na het doelpunt rolde de bal vanzelf terug naar B; de andere kant deed niets
'019634e5-793c-7072-a870-f2f13fca9d50':{bk:'roll',o:[['pylon',.46,-.03],['pylon',.46,1.04],['pylon',.54,-.03],['pylon',.54,1.04]],
 p:[['K1','w',[[.45,.5],[.45,.32],[.45,.32],[.45,.5],[.45,.5]]],['A','a',[.07,.3]],['B','a',[.07,.7]],['K2','w',[[.55,.5],[.55,.5],[.55,.5],[.55,.7],[.55,.7]]],['C','b',[.93,.35]],['D','b',[.93,.75]]],
 b:['B',[.45,.16],[.6,.06],[.6,.06],[.6,.06]],b2:['D','D','D','K2','K2'],
 cap:['B rolt met één hand vanaf 4,5 meter naar het doel','De keeper is te laat: onder het net door = doelpunt','D rolt vanaf de andere kant, maar keeper K2 stopt hem','Het doel is zo breed als het hele veld','Hoe vaak scoor je in 90 seconden?']},
// Stand in de mand: de gooier ving zelf; de genoemde speler hoort te vangen en te rollen
'019634e5-793c-7072-a870-f2f141c459ad':{net:false,bk:'throw',
 p:[['W','b',[[.5,.5],[.5,.5],[.3,.78],[.3,.78],[.3,.78]]],['N','w',[[.6,.5],[.6,.5],[.5,.48],[.5,.48],[.5,.48]]],
  ['_1','a',[[.56,.3],[.56,.3],[.72,.24],[.72,.24],[.72,.24]]],['_2','a',[[.44,.3],[.44,.3],[.3,.1],[.3,.1],[.3,.1]]],['_3','a',[[.4,.5],[.4,.5],[.12,.45],[.12,.45],[.12,.45]]],['_4','a',[[.45,.7],[.45,.7],[.46,.95],[.46,.95],[.46,.95]]],['_5','a',[[.56,.7],[.56,.7],[.86,.85],[.86,.85],[.86,.85]]]],
 b:['W',[.56,.42],'N','N',[.86,.08]],
 cap:['W gooit de bal hoog: "Stand in de mand, voor N!"','Iedereen rent weg; N vangt en roept "Stop!"','Iedereen staat stil, met de benen wijd','N rolt de bal door de benen van een speler','Gelukt = punt; N mag de bal nu omhooggooien']},
// Circuit onderhands serveren: materiaal stond niet bij de juiste onderdelen
'019634e5-793c-7072-a870-f2f14220d652':{bk:'throw',
 o:[['muur',-.01,.5],['vak',.03,.1,'🎀',.001,.001],['vak',.03,.22,'🎀',.001,.001],['vak',.03,.34,'🎀',.001,.001],['hoepel',.5,.14],['hoepel',.5,.28],['hoepel',.5,.42],['kast',.92,.78],['pylon',.89,.7],['pylon',.95,.7],['pylon',.92,.8],
  ['stoel',.25,.66],['stoel',.25,.76],['stoel',.25,.86],['vak',.15,.05,'1',.001,.001],['vak',.7,.05,'2',.001,.001],['vak',.77,.63,'3',.001,.001],['vak',.15,.63,'4',.001,.001]],
 p:[['A','a',[.25,.22]],['A2','a',[.33,.12]],['B','b',[.72,.28]],['B2','b',[.8,.16]],['C','a',[.63,.78]],['C2','a',[.57,.92]],['D','b',[.36,.76]],['D2','b',[.42,.92]]],
 b:['A',[.03,.24],[.03,.24],[.03,.24],[.03,.24],[.03,.24]],b2:['C','C','C',[.89,.74],[.89,.74],[.89,.74]],
 mo:[['bal',[[.69,.28],[.69,.28],[.36,.28],[.36,.28],[.36,.28],[.36,.28]]],['bal',[[.33,.76],[.33,.76],[.33,.76],[.33,.76],[.03,.76],[.23,.76]]]],
 cap:['Wandrek: gooi onderhands naar een vak met een lintje','Hoepels: gooi de bal door een hoepel boven het net','Kast: gooi de pylonen van de kast','Blokken: gooi de bal tegen de muur...','... zodat hij op de terugweg de blokjes omgooit','Wissel op tijd van onderdeel']},
// Sluit hem op: de pylon bleef langs de kant liggen in plaats van mee te gaan en over de bal te komen
'019634e5-793c-7072-a870-f2f14558a552':{net:false,bk:'roll',
 p:[['A','a',[.06,.4]],['B','a',[[.06,.62],[.06,.62],[.5,.62],[.84,.6],[.84,.6]]]],
 mo:[['pylon',[[.09,.68],[.09,.68],[.53,.68],[.88,.425],[.88,.425]]]],
 b:['A',[.35,.43],[.65,.45],[.88,.47],[.88,.47]],
 cap:['A rolt de tennisbal rustig naar de overkant','B sprint met de pylon in de hand achter de bal aan','B zet de pylon over de bal, vóór de achterlijn','Gelukt: de bal zit opgesloten','Haal de bal op en begin opnieuw']},
// Zo laag mogelijk: de zin over het vangen stond bij het terugspelen
'019634e5-793c-7072-a870-f2f14635fa5b':{bk:'throw',p:[['A','a',[[.25,.5],[.25,.5],[.25,.5],[.28,.38],[.28,.38]]],['B','b',[[.75,.5],[.72,.62],[.72,.62],[.72,.62],[.75,.5]]]],
 b:['A','B','B','A','A'],
 cap:['A stoot de bal bovenhands over het net','B vangt onderhands, zo dicht mogelijk bij de grond','B stoot de bal bovenhands terug','Nu vangt A zo laag mogelijk','En weer opnieuw']},
// In de kegel: de pylonen om in te vangen ontbraken en de bal vloog terug naar de trainer
'019634e5-793d-7613-951a-d149edca6c49':{bk:'throw',o:[['kar',.66,1.06]],
 p:[['T','t',[.62,.5]],['A','a',[[.28,.36],[.23,.22],[.23,.22],[.28,.36],[.28,.36]]],['B','a',[[.28,.66],[.28,.66],[.28,.66],[.23,.82],[.23,.82]]]],
 mo:[['pylon',[[.31,.36],[.26,.22],[.26,.22],[.31,.36],[.31,.36]]],['pylon',[[.31,.66],[.31,.66],[.31,.66],[.26,.82],[.26,.82]]]],
 b:['T',[.265,.19],[.265,.19],[.31,.33],[.31,.33]],b2:[null,null,'T',[.265,.79],[.265,.79]],
 cap:['De trainer gooit een tennisbal over het net, links','A roept "ik!" en vangt de bal in de pylon','De volgende bal gaat naar rechts','B roept "ik!" en vangt met gestrekte armen','Let op: links of rechts?']},
// Om de pylon en pass: B liep door de pylon heen in plaats van eromheen; nu ook de bal over het net
'019634e5-793d-7613-951a-d149ee672fbe':{bk:'throw',T:15,o:[['pylon',.86,.5]],
 p:[['A','a',[.42,.5]],['B','b',[[.7,.5],[.7,.5],[.7,.5],[.86,.28],[.95,.5],[.86,.72],[.7,.5],[.7,.5]]]],
 b:['A','B','A','A','A','A','B','A'],
 cap:['A gooit de bal onder het net door','Onder het net? B gooit terug met vang-gooi','B loopt snel om de pylon','Helemaal eromheen','En terug voor de volgende bal','Nu gooit A over het net','Over het net? B speelt terug met vang-stoot','Na 10 keer wisselen van rol']},
// Van grote hoogte: V1 speelde zelf terug; de tekst zegt dat de ander de bal over het net speelt
'019634e5-793d-7613-951a-d149ee8f8038':{bk:'high',o:[['kast',.24,.5],['pylon',.62,.12],['pylon',.62,.5],['pylon',.62,.88]],
 p:[['K','a',[.24,.5]],['G','w',[[.12,.8],[.12,.8],[.12,.8],[.12,.8],[.2,.85]]],['V1','b',[[.74,.32],[.74,.32],[.7,.4],[.7,.4],[.74,.32]]],['V2','b',[.74,.7]]],
 b:['G','K','V1','V2',[.24,.8]],
 cap:['De aangever (G) geeft een bal aan de speler op de kast','Die gooit over het net: hoge boog of strak','V1 vangt voor de bal de grond raakt en gooit naar V2','V2 speelt de bal over het net','Na 6 ballen wisselen van rol']},
// Catch Volley: wisselen met de speler achter het veld na een bal over het net was niet te zien
'01975944-bec0-775a-9991-663c91d09600':{bk:'throw',T:13,
 p:[['A','a',[[.25,.4],[.25,.4],[-.07,.35],[-.07,.35],[-.07,.35],[-.07,.35]]],['A2','a',[[-.07,.35],[-.07,.35],[.25,.35],[.25,.35],[.25,.35],[.25,.35]]],['B','a',[[.25,.75],[.25,.75],[.25,.75],[.25,.75],[-.07,.75],[-.07,.75]]],['B2','a',[[-.07,.75],[-.07,.75],[-.07,.75],[-.07,.75],[.25,.75],[.25,.75]]],
  ['C','b',[[.75,.3],[.75,.3],[.75,.3],[1.07,.3],[1.07,.3],[1.07,.3]]],['C2','b',[[1.07,.3],[1.07,.3],[1.07,.3],[.75,.3],[.75,.3],[.75,.3]]],['D','b',[[.75,.7],[.75,.7],[.75,.7],[.75,.7],[.75,.7],[1.07,.7]]],['D2','b',[[1.07,.7],[1.07,.7],[1.07,.7],[1.07,.7],[1.07,.7],[.75,.7]]]],
 b:['A','C','B','D',[.35,.55],[.35,.55]],
 cap:['A begint met een onderhandse opgooi over het net','C vangt en gooit terug; A wisselt met A2','B vangt en gooit over; C wisselt met C2','D gooit in het open veld; B wisselt met B2','Bal op de grond = punt; ook D wisselt','Team A speelt verder vanaf de plek van de bal']},
// Drie is teveel: de liggende tweetallen en het wegrennen van de derde waren niet te zien
'019634e5-793a-7046-b336-6833674bf6bb':{net:false,
 p:[['T','t',[-.06,.5]],['P1','a',[[.25,.18],[.25,.18],[.45,.12],[.62,.25],[.57,.35]]],['P2','a',[.25,.36]],['P3','a',[.78,.62]],['P4','a',[.78,.8]],
  ['R','a',[[.5,.72],[.25,.54],[.25,.54],[.25,.54],[.25,.54]]],['TK','b',[[.66,.86],[.4,.58],[.42,.3],[.58,.28],[.48,.62]]]],
 cap:['R vlucht voor de tikker (TK) en gaat bij P1 en P2 liggen','Drie is te veel: P1 aan de andere kant moet weg','P1 is niet meer vrij en wordt getikt','Getikt? Dan is P1 de nieuwe tikker','P3 en P4 liggen samen: zij zijn vrij']},
// Gnoes en krokodil: getikte gnoes werden geen tikker en de trainer ontbrak
'019634e5-793a-7046-b336-683367c5453b':{net:false,
 p:[['T','t',[-.06,.5]],['K','b',[[.5,.5],[.62,.5],[.6,.5],[.45,.5],[.45,.5]]],
  ['G1','a',[[.12,-.08],[.12,.5],[.12,1.08],[.12,.5],[.12,-.08]]],['G2','a',[[.4,-.08],[.36,.5],[.4,1.08],[.4,.5],[.4,.5]]],['G3','a',[[.68,-.08],[.67,.5],[.72,.5],[.76,.5],[.72,.5]]],['G4','a',[[.9,-.08],[.9,.5],[.9,1.08],[.9,.5],[.9,-.08]]]],
 cap:['Op teken van de trainer rennen de gnoes naar de overkant','G3 is getikt door de krokodil (K)','G3 is nu ook tikker; de gnoes rennen weer terug','Ook G2 is getikt: steeds meer tikkers','Wie als laatste overblijft, wint']},
// Tienbal: de bal ging heen en weer tussen de teams; hij hoort binnen één team rond te gaan
'019634e5-793b-7622-9bb8-027660d482aa':{net:false,bk:'throw',
 p:[['A1','a',[[.2,.25],[.2,.25],[.3,.2],[.4,.3],[.4,.3]]],['A2','a',[[.38,.7],[.38,.7],[.38,.7],[.3,.8],[.2,.7]]],['A3','a',[[.7,.35],[.62,.3],[.62,.3],[.62,.3],[.7,.2]]],['A4','a',[[.85,.8],[.85,.75],[.82,.68],[.8,.72],[.8,.72]]],
  ['B1','b',[[.28,.36],[.3,.42],[.36,.36],[.46,.42],[.46,.42]]],['B2','b',[[.48,.6],[.46,.62],[.48,.6],[.38,.66],[.3,.62]]],['B3','b',[[.6,.5],[.66,.44],[.68,.42],[.68,.42],[.74,.34]]],['B4','b',[[.74,.7],[.76,.64],[.74,.6],[.72,.62],[.74,.6]]]],
 b:['A1','A2','A3','A4','A1'],
 cap:['Team A gooit over naar elkaar en telt hardop: één','Twee! Loop niet met de bal, zoek een vrije medespeler','Drie! Houd de bal hooguit 3 seconden vast','Vier! Team B verdedigt zonder aan te raken','10 keer overgegooid = 1 groot punt']},
// Smijtbal: er was maar één bal; het gaat om 6 ballen per kant tegelijk
'019634e5-793b-7622-9bb8-027661bc2a28':{bk:'throw',
 p:[['T','t',[.44,-.09]],['A1','a',[[.3,.2],[.3,.2],[.36,.22],[.36,.22],[.36,.22]]],['A2','a',[[.15,.4],[.15,.4],[.2,.45],[.2,.45],[.2,.45]]],['A3','a',[[.3,.6],[.3,.6],[.34,.6],[.34,.6],[.34,.6]]],['A4','a',[[.15,.8],[.15,.8],[.18,.82],[.18,.82],[.18,.82]]],
  ['B1','b',[[.7,.2],[.7,.2],[.66,.2],[.66,.2],[.66,.2]]],['B2','b',[[.85,.4],[.85,.4],[.82,.42],[.82,.42],[.82,.42]]],['B3','b',[[.7,.6],[.7,.6],[.68,.62],[.68,.62],[.68,.62]]],['B4','b',[[.85,.8],[.85,.8],[.84,.82],[.84,.82],[.84,.82]]]],
 b:['A1',[.62,.1],[.62,.1],[.62,.1],[.62,.1]],b2:['B1',[.4,.32],[.4,.32],[.94,.55],[.94,.55]],
 mo:[['bal',[[.19,.37],[.76,.32],[.76,.32]]],['bal',[[.34,.57],[.6,.45],[.6,.45]]],['bal',[[.19,.77],[.76,.72],[.76,.72]]],['bal',[[.08,.6],[.93,.7],[.93,.7]]],['bal',[[.08,.2],[.93,.22],[.93,.22]]],
  ['bal',[[.81,.37],[.24,.55],[.24,.55],[.75,.5],[.75,.5]]],['bal',[[.66,.57],[.4,.7],[.4,.7],[.6,.76],[.6,.76]]],['bal',[[.81,.77],[.24,.92],[.24,.92],[.78,.94],[.78,.94]]],['bal',[[.92,.6],[.08,.5],[.08,.5],[.9,.36],[.9,.36]]],['bal',[[.92,.2],[.1,.12],[.1,.12],[.84,.1],[.84,.1]]]],
 cap:['De trainer roept "ja": alle ballen naar de overkant','Pak snel de ballen die bij jullie liggen','Team A gooit ze allemaal weer weg','Geen bal meer op je eigen veld = gewonnen','Iedere kant begint met 6 ballen']}
});
// 1 tegen 1 onderarms: 12 pylonen als afzetting van de drie veldjes
Object.assign(window.SCENE_OVERRIDES['019634e5-793c-7072-a870-f2f13ea424bc'],{objs:[{t:'pylon',at:[[0,.33],[.2,.33],[.4,.33],[.6,.33],[.8,.33],[1,.33],[0,.67],[.2,.67],[.4,.67],[.6,.67],[.8,.67],[1,.67]]}]});
// Hotseat met rollen: doeltjes van pylonen op de achterlijn ontbraken (8 pylonen)
Object.assign(window.SCENE_OVERRIDES['019634e5-793c-7072-a870-f2f1416d2c82'],{objs:[{t:'pylon',at:[[0,.02],[0,.33],[0,.67],[0,.98],[1,.02],[1,.33],[1,.67],[1,.98]]}]});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// l1b: level 1, indexen 45-82. b3/b4 = derde/vierde bal: vraagt de kleine uitbreiding in l1b-minis-script.js (zonder die uitbreiding zie je alleen b en b2).
addMiniScripts({
// Ezeltikkertje: rare rode streep midden in het veld; terugverdienen buiten het veld ontbrak
"019634e5-793b-7622-9bb8-027662126b8b":{net:false,
 bk:"high",
 T:14,
 p:[["T","b",[[.5,.5],[.33,.6],[.5,.4],[.68,.32],[.72,.55],[.6,.55]]],["A","a",[[.2,.4],[.27,.68],[.27,1.1],[.27,1.1],[.27,1.1],[.24,.6]]],["_b","a",[[.35,.15],[.35,.15],[.42,.18]]],["_c","a",[[.65,.15],[.65,.15],[.65,.15],[.78,.12]]],["_d","a",[[.85,.45],[.85,.45],[.85,.45],[.92,.3]]],["_e","a",[[.78,.85],[.78,.85],[.7,.88]]],["_f","a",[[.45,.82],[.52,.86]]]],
 b:[[.31,1.1],[.31,1.1],[.31,1.1],[.31,.88],[.31,1.1],[.31,1.1]],
 cap:["De afpakker (T) pakt het lintje van A af","A gaat buiten het tikveld bij een bal staan","A gooit de bal onderhands op","A vangt bovenhands. Doe dit 5 keer","A heeft het lintje terug en doet weer mee"]},
// Tennisbalestafette: bak met ballen per tweetal en de bal in de korf ontbraken; korf stond bij de start
"019634e5-793b-7622-9bb8-027663256739":{net:false,
 bk:"throw",
 T:9,
 o:[["kar",.1,.11000000000000001],["korf",.94,.28],["kar",.1,.5499999999999999],["korf",.94,.72]],
 p:[["_0","a",[[.14,.28],[.88,.28],[.88,.28],[.17,.4],[.04,.28]]],["_x0","a",[[.04,.28],[.04,.28],[.04,.28],[.14,.28],[.14,.28]]],["_1","a",[[.14,.72],[.88,.72],[.88,.72],[.17,.84],[.04,.72]]],["_x1","a",[[.04,.72],[.04,.72],[.04,.72],[.14,.72],[.14,.72]]]],
 b:[[.12,.16000000000000003],[.89,.23000000000000004],[.94,.28],[.94,.28],[.94,.28]],
 b2:[[.12,.6],[.89,.6699999999999999],[.94,.72],[.94,.72],[.94,.72]],
 cap:["De eerste speler pakt een bal en rent naar de overkant","Stop de bal in de korf","Ren terug en tik de volgende aan","Nu is de volgende speler aan de beurt","Welk team is als eerste klaar?"]},
// Zig zag estafette: iedereen liep tegelijk recht door in plaats van zigzag en om de beurt
"019634e5-793b-7622-9bb8-027663be3946":{net:false,
 T:15,
 o:[["pylon",.2,.2],["pylon",.2,.4],["pylon",.2,.6],["pylon",.2,.8],["pylon",.5,.2],["pylon",.5,.4],["pylon",.5,.6],["pylon",.5,.8],["pylon",.8,.2],["pylon",.8,.4],["pylon",.8,.6],["pylon",.8,.8]],
 p:[["T","t",[1.05,.5]],["A","a",[[.2,-.1],[.245,.2],[.155,.4],[.245,.6],[.155,.8],[.16,1.1],[.16,1.1],[.16,1.1],[.16,1.1],[.16,1.1],[.16,1.1]]],["B","w",[[.24,1.1],[.24,1.1],[.24,1.1],[.24,1.1],[.24,1.1],[.24,1.1],[.245,.8],[.155,.6],[.245,.4],[.155,.2],[.24,-.1]]],["_a1","a",[[.5,-.1],[.545,.2],[.455,.4],[.545,.6],[.455,.8],[.46,1.1],[.46,1.1],[.46,1.1],[.46,1.1],[.46,1.1],[.46,1.1]]],["_b1","w",[[.54,1.1],[.54,1.1],[.54,1.1],[.54,1.1],[.54,1.1],[.54,1.1],[.545,.8],[.455,.6],[.545,.4],[.455,.2],[.54,-.1]]],["_a2","a",[[.8,-.1],[.845,.2],[.755,.4],[.845,.6],[.755,.8],[.76,1.1],[.76,1.1],[.76,1.1],[.76,1.1],[.76,1.1],[.76,1.1]]],["_b2","w",[[.84,1.1],[.84,1.1],[.84,1.1],[.84,1.1],[.84,1.1],[.84,1.1],[.845,.8],[.755,.6],[.845,.4],[.755,.2],[.84,-.1]]]],
 cap:["Op teken van de trainer start A, met de schouder naar voren","Zigzag tussen de hoedjes door","Zigzag tussen de hoedjes door","Zigzag tussen de hoedjes door","A tikt de hand van B aan","Nu mag B starten","B gaat zigzag terug","B gaat zigzag terug","B gaat zigzag terug","B tikt de volgende aan: zo gaat het door"]},
// Kangoeroebal: de bal werd alleen gedragen; nu 5 keer stoten, stuit en vangen
"019634e5-793c-7072-a870-f2f13f5de9ea":{net:false,
 bk:"bounce",
 T:17,
 p:[["_0","a",[[.14,-.09],[.14,-.04],[.14,.146],[.14,.196],[.14,.382],[.14,.432],[.14,.618],[.14,.668],[.14,.854],[.14,.904],[.14,1.09]]],["_1","a",[[.38,-.09],[.38,-.04],[.38,.146],[.38,.196],[.38,.382],[.38,.432],[.38,.618],[.38,.668],[.38,.854],[.38,.904],[.38,1.09]]],["_2","a",[[.62,-.09],[.62,-.04],[.62,.146],[.62,.196],[.62,.382],[.62,.432],[.62,.618],[.62,.668],[.62,.854],[.62,.904],[.62,1.09]]],["_3","a",[[.86,-.09],[.86,-.04],[.86,.146],[.86,.196],[.86,.382],[.86,.432],[.86,.618],[.86,.668],[.86,.854],[.86,.904],[.86,1.09]]]],
 b:[[.185,-.09],[.185,.116],[.185,.146],[.185,.352],[.185,.382],[.185,.588],[.185,.618],[.185,.824],[.185,.854],[.185,1.06],[.185,1.09]],
 b2:[[.425,-.09],[.425,.116],[.425,.146],[.425,.352],[.425,.382],[.425,.588],[.425,.618],[.425,.824],[.425,.854],[.425,1.06],[.425,1.09]],
 b3:[[.665,-.09],[.665,.116],[.665,.146],[.665,.352],[.665,.382],[.665,.588],[.665,.618],[.665,.824],[.665,.854],[.665,1.06],[.665,1.09]],
 b4:[[.905,-.09],[.905,.116],[.905,.146],[.905,.352],[.905,.382],[.905,.588],[.905,.618],[.905,.824],[.905,.854],[.905,1.06],[.905,1.09]],
 cap:["1e keer: stoot de bal van boven je hoofd vooruit omhoog","Spring erachteraan en vang na één stuit boven je hoofd","2e keer: stoot zo ver mogelijk weg","Eén stuit en vangen boven je hoofd","3e keer: stoot vooruit omhoog","Eén stuit en vangen","4e keer: stoot vooruit omhoog","Eén stuit en vangen","5e keer: stoot naar de overkant","Vangen: overkant bereikt in 5 keer","High five met de vingers!"]},
// Samen gooien en vangen: beide ballen vlogen door dezelfde baan; nu één hoog en één laag
"019634e5-793c-7072-a870-f2f14285eaa2":{net:false,
 bk:"throw",
 p:[["A","a",[.33,.55]],["B","a",[.67,.55]]],
 b:["A",[.5,.15],"B","B",[.5,.15],"A"],
 b2:["B",[.5,.62],"A","A",[.5,.62],"B"],
 T:10,
 cap:["Tegelijk gooien: A gooit hoog, B gooit laag","De ballen gaan langs elkaar","Beide spelers vangen in stilstand","Weer tegelijk: nu gooit B hoog en A laag","Houd beide ballen in de gaten","Vangen in stilstand"]},
// Rol en go: de spelers liepen vóór de bal uit in plaats van erachteraan
"019634e5-793c-7072-a870-f2f144377ff6":{net:false,
 bk:"roll",
 T:10,
 p:[["T","t",[.04,.5]],["A","a",[[.05,.25],[.3,.38],[.62,.5],[.55,-.1],[-.03,-.1]]],["B","a",[[.05,.75],[.28,.62],[.55,.6],[.5,1.1],[-.03,1.1]]],["_c","w",[-.07,.3]],["_d","w",[-.07,.7]]],
 b:["T",[.5,.5],"A","A","A"],
 cap:["De trainer rolt de bal; A en B rennen erachteraan","Wie heeft als eerste de bal?","Loop buiten het veld om terug","Sluit aan; de volgende twee zijn aan de beurt"]},
// Actie circuit 1: vier stations getekend in plaats van drie; antennes ontbraken, pylonen stonden niet op de kast
"019634e5-793c-7072-a870-f2f148220ecd":{bk:"throw",
 T:9,
 o:[["dikkemat",.2,.27],["vak",.5,.72,"",.02,.24],["kast",.81,.42],["kast",.872,.42],["pylon",.783,.355],["pylon",.806,.355],["pylon",.829,.355],["pylon",.852,.355],["pylon",.875,.355],["pylon",.898,.355],["vak",.03,-.03,"1",.001,.001],["vak",.3,.62,"2",.001,.001],["vak",.7,.08,"3",.001,.001]],
 p:[["T","t",[.05,.27]],["A","a",[[.36,.3],[.25,.28],[.25,.28],[.36,.3]]],["_a","a",[.43,.3]],["B","a",[.36,.75]],["C","a",[.64,.75]],["D","a",[.69,.38]],["E","a",[.84,.08]],["_f","a",[.95,.6]]],
 b:["T",[.22,.22],[.16,-.05],"T"],
 b2:["B",[.5,.71],"C","B"],
 b3:["D",[.79,.37],[.76,.6],"D"],
 cap:["Oefening 1: de trainer gooit boven de mat, A duikt en slaat","Oefening 2: gooi de bal tussen de antennes door","Oefening 3: raak de pylonen op de kast met de bal","Haal je bal op. Daarna door naar de volgende oefening"]},
// Balworstelen: tweetallen stonden ver uit elkaar met de bal los ertussen; nu houden beiden de bal vast
"019634e5-793c-7072-a870-f2f1491514a7":{net:false,
 bk:"roll",
 T:8,
 p:[["_a0","a",[[.214,.28],[.179,.28],[.249,.28],[.194,.28],[.234,.28]]],["_b0","b",[[.286,.28],[.251,.28],[.321,.28],[.266,.28],[.306,.28]]],["_a1","a",[[.714,.28],[.749,.28],[.679,.28],[.734,.28],[.694,.28]]],["_b1","b",[[.786,.28],[.821,.28],[.751,.28],[.806,.28],[.766,.28]]],["_a2","a",[[.214,.75],[.179,.75],[.249,.75],[.194,.75],[.234,.75]]],["_b2","b",[[.286,.75],[.251,.75],[.321,.75],[.266,.75],[.306,.75]]],["_a3","a",[[.714,.75],[.749,.75],[.679,.75],[.734,.75],[.694,.75]]],["_b3","b",[[.786,.75],[.821,.75],[.751,.75],[.806,.75],[.766,.75]]]],
 b:[[.25,.27],[.215,.27],[.285,.27],[.23,.27],[.27,.27]],
 b2:[[.75,.27],[.785,.27],[.715,.27],[.77,.27],[.73,.27]],
 b3:[[.25,.74],[.215,.74],[.285,.74],[.23,.74],[.27,.74]],
 b4:[[.75,.74],[.785,.74],[.715,.74],[.77,.74],[.73,.74]],
 cap:["Beide spelers houden dezelfde bal stevig vast","Trek de bal naar je toe","De ander trekt terug","Probeer hem los te krijgen","Let op: laat de bal niet plots los"]},
// Ligsteun stoeien: de matten lagen los in het midden; nu elk tweetal op een eigen mat
"019634e5-793c-7072-a870-f2f149a5ee5c":{net:false,
 T:8,
 o:[["mat",.25,.28],["mat",.75,.28],["mat",.25,.75],["mat",.75,.75]],
 p:[["_a0","a",[[.205,.28],[.217,.28],[.193,.28],[.211,.28]]],["_b0","b",[[.295,.28],[.307,.28],[.283,.28],[.301,.28]]],["_a1","a",[[.705,.28],[.693,.28],[.717,.28],[.699,.28]]],["_b1","b",[[.795,.28],[.783,.28],[.807,.28],[.789,.28]]],["_a2","a",[[.205,.75],[.217,.75],[.193,.75],[.211,.75]]],["_b2","b",[[.295,.75],[.307,.75],[.283,.75],[.301,.75]]],["_a3","a",[[.705,.75],[.693,.75],[.717,.75],[.699,.75]]],["_b3","b",[[.795,.75],[.783,.75],[.807,.75],[.789,.75]]]],
 cap:["Tegenover elkaar in ligsteun op de mat","Trek de arm of hand van de ander weg","Alleen trekken, niet slaan","Lig je als eerste op de grond? Dan verlies je"]},
// Hotseat werpen: stoelen en pylonen ontbraken en niemand wisselde met de Hotseat
"019634e5-793c-7072-a870-f2f149bbb7f8":{net:false,
 bk:"throw",
 T:12,
 o:[["pylon",.1,.04],["pylon",.1,.44],["pylon",.82,.04],["pylon",.82,.44],["stoel",.98,.31],["pylon",.1,.56],["pylon",.1,.96],["pylon",.82,.56],["pylon",.82,.96],["stoel",.98,.83]],
 p:[["A","a",[.2,.24]],["B","b",[[.72,.24],[.72,.24],[.72,.24],[.72,.24],[.98,.24],[.98,.24]]],["C","w",[[.98,.24],[.98,.24],[.98,.24],[.98,.24],[.72,.24],[.72,.24]]],["D","a",[.2,.76]],["E","b",[[.72,.76],[.72,.76],[.72,.76],[.72,.76],[.98,.76],[.98,.76]]],["F","w",[[.98,.76],[.98,.76],[.98,.76],[.98,.76],[.72,.76],[.72,.76]]]],
 b:[[.7,.2],[.22,.2],[.7,.2],[.15,.36],[.15,.36],[.15,.36]],
 b2:[[.7,.72],[.22,.72],[.7,.72],[.15,.88],[.15,.88],[.15,.88]],
 cap:["B gooit onderhands met twee handen naar A","A vangt en gooit terug","De bal valt op de grond: punt voor B","5 punten? B wisselt met de speler op de Hotseat","De verliezer blijft staan en houdt zijn score","Zit je op de stoel als de tijd om is? Dan win je"]},
// Oversteken: de bal werd alleen gedragen; nu tijdens het lopen vooruit gooien en vangen
"01965e1b-48b5-7d56-95a1-323691dde713":{net:false,
 bk:"throw",
 T:17,
 p:[["T","t",[1.06,.5]],["_0","a",[[.14,-.09],[.14,.105],[.14,.3],[.14,.495],[.14,.69],[.14,.89],[.14,1.09],[.14,.89],[.14,.69],[.14,.495],[.14,.3],[.14,.105],[.14,-.09]]],["_1","a",[[.38,-.09],[.38,.105],[.38,.3],[.38,.495],[.38,.69],[.38,.89],[.38,1.09],[.38,.89],[.38,.69],[.38,.495],[.38,.3],[.38,.105],[.38,-.09]]],["_2","a",[[.62,-.09],[.62,.105],[.62,.3],[.62,.495],[.62,.69],[.62,.89],[.62,1.09],[.62,.89],[.62,.69],[.62,.495],[.62,.3],[.62,.105],[.62,-.09]]],["_3","a",[[.86,-.09],[.86,.105],[.86,.3],[.86,.495],[.86,.69],[.86,.89],[.86,1.09],[.86,.89],[.86,.69],[.86,.495],[.86,.3],[.86,.105],[.86,-.09]]]],
 b:["_0",[.16,.27],"_0",[.16,.66],"_0",[.16,1.06],"_0",[.16,.72],"_0",[.16,.33],"_0",[.16,-.06],"_0"],
 b2:["_1",[.4,.27],"_1",[.4,.66],"_1",[.4,1.06],"_1",[.4,.72],"_1",[.4,.33],"_1",[.4,-.06],"_1"],
 b3:["_2",[.64,.27],"_2",[.64,.66],"_2",[.64,1.06],"_2",[.64,.72],"_2",[.64,.33],"_2",[.64,-.06],"_2"],
 b4:["_3",[.88,.27],"_3",[.88,.66],"_3",[.88,1.06],"_3",[.88,.72],"_3",[.88,.33],"_3",[.88,-.06],"_3"],
 cap:["Op teken: gooi de bal onderhands vooruit","Loop door en vang de bal","Gooi weer vooruit","Vang en ga door","Gooi weer vooruit","Vang: je bent aan de overkant","Op teken weer terug: gooi vooruit","Loop door en vang","Gooi weer vooruit","Vang en ga door","Gooi weer vooruit","Vang bij de zijlijn","Klaar voor de volgende keer"]},
// 1 tegen 1 toernooi werpen: één groot veld getekend; nu drie kleine veldjes met de klokrotatie
"019634e5-793c-7072-a870-f2f14a3225d7":{bk:"throw",
 T:12,
 o:[["pylon",.06,0],["pylon",.94,0],["pylon",.06,.335],["pylon",.94,.335],["pylon",.06,.665],["pylon",.94,.665],["pylon",.06,1],["pylon",.94,1]],
 p:[["A","a",[.22,.17]],["C","a",[[.22,.5],[.22,.5],[.22,.5],[.22,.5],[.78,.17],[.78,.17]]],["E","a",[[.22,.83],[.22,.83],[.22,.83],[.22,.83],[.22,.5],[.22,.5]]],["B","b",[[.78,.17],[.78,.17],[.78,.17],[.78,.17],[.78,.5],[.78,.5]]],["D","b",[[.78,.5],[.78,.5],[.78,.5],[.78,.5],[.78,.83],[.78,.83]]],["F","b",[[.78,.83],[.78,.83],[.78,.83],[.78,.83],[.22,.83],[.22,.83]]]],
 b:[[.24,.13],[.76,.13],[.24,.13],[.7,.25],[.24,.13],[.24,.13]],
 b2:[[.24,.46],[.76,.46],[.24,.46],[.7,.58],[.24,.46],[.24,.46]],
 b3:[[.24,.79],[.76,.79],[.24,.79],[.7,.91],[.24,.79],[.24,.79]],
 cap:["Links brengt de bal onderhands in het spel","Teruggooien met vang-stoot of vang-gooi","De bal valt op de grond","Na 5 minuten draai je door, A blijft staan","C → B, B → D, D → F, F → E, E → C","Snel weer inspelen op je nieuwe plek"]},
// Potje 1 - 1: één groot veld en stilstaande reserves; nu drie veldjes, klokrotatie en de challenge aan de muur
"019634e5-793c-7072-a870-f2f14a54b83e":{bk:"throw",
 T:12,
 o:[["pylon",.03,0],["pylon",.88,0],["pylon",.03,.335],["pylon",.88,.335],["pylon",.03,.665],["pylon",.88,.665],["pylon",.03,1],["pylon",.88,1],["muur",1.11,.5]],
 p:[["A","a",[.18,.17]],["C","a",[[.18,.5],[.18,.5],[.18,.5],[.18,.5],[.74,.17],[.74,.17]]],["E","a",[[.18,.83],[.18,.83],[.18,.83],[.18,.83],[.18,.5],[.18,.5]]],["B","b",[[.74,.17],[.74,.17],[.74,.17],[.74,.17],[.74,.5],[.74,.5]]],["D","b",[[.74,.5],[.74,.5],[.74,.5],[.74,.5],[.74,.83],[.74,.83]]],["F","b",[[.74,.83],[.74,.83],[.74,.83],[.74,.83],[.18,.83],[.18,.83]]],["G","w",[1,.5]]],
 b:[[.2,.13],[.72,.13],[.2,.13],[.66,.25],[.2,.13],[.2,.13]],
 b2:[[.2,.46],[.72,.46],[.2,.46],[.66,.58],[.2,.46],[.2,.46]],
 b3:[[.2,.79],[.72,.79],[.2,.79],[.66,.91],[.2,.79],[.2,.79]],
 b4:["G",[1.09,.45],"G",[1.09,.45],"G",[1.09,.45]],
 cap:["Links gooit onderhands in; G doet een challenge aan de muur","Terugspelen met vang-gooi of vang-stoot","De bal valt op de grond","Na 3 minuten draai je door, A blijft staan","C → B, B → D, D → F, F → E, E → C","Snel weer inspelen. Maximaal 4 rondes"]},
// Er in en er uit: alleen links wisselde en de pylonen ontbraken; nu wisselt ook de overkant na zijn worp
"019634e5-793d-7613-951a-d149ec544465":{bk:"throw",
 T:11,
 o:[["pylon",.02,.03],["pylon",.98,.03],["pylon",.02,.5],["pylon",.98,.5],["pylon",.02,.97],["pylon",.98,.97]],
 p:[["A","a",[[.25,.33],[.25,.33],[.17,-.1]]],["W","a",[[.32,-.1],[.32,-.1],[.27,.33]]],["B","a",[.22,.75]],["C","b",[[.75,.33],[.75,.33],[.75,.33],[.75,.33],[.83,-.1]]],["X","b",[[.68,-.1],[.68,-.1],[.68,-.1],[.68,-.1],[.73,.33]]],["D","b",[.78,.75]]],
 b:["A","C","C","B","B","D"],
 cap:["A gooit de bal onderhands over het net","A wisselt snel met W aan de zijkant","C gooit terug met vang-gooi of vang-stoot","C wisselt snel met X","B gooit over het net, en wisselt daarna ook","Bal op de grond aan jouw kant? Dan gooi jij in"]},
// Klimmen als Piet: mat ontbrak, bok niet herkenbaar en het vangen van het eigen pakje was niet te zien
"0196c86d-df8b-7084-a8ff-c2d713e91173":{net:false,
 bk:"throw",
 T:15,
 o:[["bank",.19,.27],["kast",.38,.27],["mat",.51,.27],["kast",.64,.27],["korf",.84,.27],["vak",.19,.12000000000000002,"bank",.001,.001],["vak",.38,.12000000000000002,"bok",.001,.001],["vak",.51,.12000000000000002,"mat",.001,.001],["vak",.64,.12000000000000002,"kast",.001,.001],["bank",.19,.75],["kast",.38,.75],["mat",.51,.75],["kast",.64,.75],["korf",.84,.75]],
 p:[["A","a",[[.07,.27],[.25,.27],[.38,.27],[.51,.27],[.64,.27],[.64,.27],[.86,.4],[.07,.44000000000000006]]],["_w0","a",[-.02,.27]],["B","a",[[.07,.75],[.25,.75],[.38,.75],[.51,.75],[.64,.75],[.64,.75],[.86,.88],[.07,.92]]],["_w1","a",[-.02,.75]]],
 b:["A","A","A","A","A",[.84,.27],[.875,.37],"A"],
 b2:["B","B","B","B","B",[.84,.75],[.875,.85],"B"],
 cap:["Loop met je pakje over de bank","Klim over de bok","Kom neer op de mat","Klim op de kast","Gooi het pakje door de korf (de schoorsteen)","Zelf gevangen na de korf? Dat telt voor 2 pakjes","Ga terug met je pakje; de volgende mag","Tel hoeveel pakjes er in de korf gaan"]},
// Pepernoten estafette 1: bijschriften liepen niet gelijk met het lopen; nu alle drie de pepernoten één voor één
"0196c86f-b29d-70e0-a21f-66df2164fc86":{net:false,
 T:19,
 o:[["pylon",.15,.14],["pylon",.5,.14],["pylon",.85,.14],["pylon",.15,.39],["pylon",.5,.39],["pylon",.85,.39],["pylon",.15,.64],["pylon",.5,.64],["pylon",.85,.64],["pylon",.15,.89],["pylon",.5,.89],["pylon",.85,.89],["vak",.92,.14,"3",.001,.001],["vak",.57,.14,"2",.001,.001],["vak",.08,.14,"1",.001,.001]],
 p:[["A","a",[[.85,.06],[.5,.06],[.85,.06],[.5,.06],[.85,.06],[.5,.06],[.15,.06],[.5,.06],[.15,.06],[.5,.06],[.15,.06]]],["B","a",[[.85,.31],[.5,.31],[.85,.31],[.5,.31],[.85,.31],[.5,.31],[.15,.31],[.5,.31],[.15,.31],[.5,.31],[.15,.31]]],["C","a",[[.85,.56],[.5,.56],[.85,.56],[.5,.56],[.85,.56],[.5,.56],[.15,.56],[.5,.56],[.15,.56],[.5,.56],[.15,.56]]],["D","a",[[.85,.81],[.5,.81],[.85,.81],[.5,.81],[.85,.81],[.5,.81],[.15,.81],[.5,.81],[.15,.81],[.5,.81],[.15,.81]]]],
 cap:["Breng pepernoot 1 van hoedje 3 naar hoedje 2","Ren terug naar hoedje 3","Breng pepernoot 2 naar hoedje 2","Ren terug naar hoedje 3","Breng pepernoot 3 naar hoedje 2","Nu pepernoot 1 van hoedje 2 naar hoedje 1","Ren terug naar hoedje 2","Breng pepernoot 2 naar hoedje 1","Ren terug naar hoedje 2","Breng pepernoot 3 naar hoedje 1","Alles in hoedje 1? Ga zitten en eet ze rustig op"]},
// Bal zoeken: BOEM!: bij "BOEM!" lag de bal nog stil; nu gaat hij dan de lucht in
"m9":{net:false,
 bk:"throw",
 T:11,
 p:[["_1","a",[.5,.12]],["_2","a",[.74,.28]],["_3","a",[.74,.72]],["_4","a",[.5,.88]],["_5","a",[.26,.72]],["_6","a",[.26,.28]],["M","w",[[.5,.5],[.5,.5],[.5,.5],[.5,.5],[.5,.5],[.42,.52]]]],
 b:["_1","_2","_3","_4",[.4,.3],"M"],
 cap:["De bal gaat rond in de kring","M zit met de ogen dicht en telt tot 20","Tot 10 hardop, daarna in zijn hoofd","\"BOEM!\": de bal gaat hoog de lucht in","M springt op en probeert te vangen","Niet gevangen? Dan gaat de gooier in het midden"]},
// Dierentuin: liep van zijlijn naar zijlijn in plaats van vanaf de achterlijn, zonder trainer, en de bal werd niet opgegooid
"m12":{net:false,
 bk:"high",
 T:14,
 p:[["T","t",[.5,-.14]],["_0","a",[[.02,.14],[.98,.14],[.02,.14],[.24,.14],[.48,.14],[.72,.14],[.98,.14]]],["_1","a",[[.02,.38],[.98,.38],[.02,.38],[.24,.38],[.48,.38],[.72,.38],[.98,.38]]],["_2","a",[[.02,.62],[.98,.62],[.02,.62],[.24,.62],[.48,.62],[.72,.62],[.98,.62]]],["_3","a",[[.02,.86],[.98,.86],[.02,.86],[.24,.86],[.48,.86],[.72,.86],[.98,.86]]]],
 b:[null,null,"_0",[.4,.06],"_0",[.88,.06],"_0"],
 b2:[null,null,"_1",[.4,.3],"_1",[.88,.3],"_1"],
 b3:[null,null,"_2",[.4,.54],"_2",[.88,.54],"_2"],
 b4:[null,null,"_3",[.4,.78],"_3",[.88,.78],"_3"],
 cap:["\"Olifant!\": met hele grote stappen naar de overkant","\"Kangoeroe!\": springend met twee benen terug","Met bal: gooi hem op tijdens het lopen","Tik met twee handen de grond aan en vang de bal","Gooi weer op","Draai een rondje en vang de bal","De trainer roept het volgende dier"]},
// Haast je!: geen vierkant van vier banken en niemand stond erin; nu ballen eruit en weer terug
"m15":{net:false,
 bk:"throw",
 T:10,
 o:[["bank",.5,.24],["bank",.5,.76],["vak",.4,.5,"",.022,.33],["vak",.6,.5,"",.022,.33],['bal',.44,.35],['bal',.56,.66],['bal',.55,.36],['bal',.45,.68],['bal',.5,.52]],
 p:[["T","t",[.5,-.14]],["X","b",[.46,.5]],["Y","b",[.55,.5]],["A","a",[[.24,.3],[.2,.25],[.13,.2],[.28,.35],[.24,.3]]],["B","a",[.2,.75]],["C","a",[[.78,.7],[.8,.75],[.87,.8],[.72,.65],[.78,.7]]],["D","a",[.8,.25]]],
 b:["X",[.1,.16],"A",[.47,.38],[.47,.38]],
 b2:["Y",[.9,.84],"C",[.53,.62],[.53,.62]],
 cap:["X en Y gooien de ballen zo snel mogelijk het vierkant uit","A en C rennen de ballen achterna","Gooi of leg ze terug in het vierkant","Na een minuut fluit de trainer: tel de ballen","Wissel: welk groepje heeft het beste resultaat?"]},
// Hoedje op!: te veel hoedjes, geen trainer en niemand pakte een hoedje
"m19":{net:false,
 T:11,
 p:[["T","t",[.5,-.14]],["_0","a",[[.3,.4],[.1,.4],[.3,.4],[.2,.25],[.2,.25]]],["_1","a",[[.6,.45],[.42,.35],[.6,.45],[.5,.22],[.5,.22]]],["_2","a",[[.9,.5],[.68,.4],[.9,.5],[.8,.28],[.8,.28]]],["_3","a",[[.15,.7],[.42,.88],[.15,.7],[.3,.75],[.3,.75]]],["_4","a",[[.82,.88],[.58,.6],[.82,.88],[.7,.75],[.7,.75]]],["F","w",[[.5,.6],[.35,.55],[.48,.75],[.5,.42],[.5,.5]]]],
 mo:[["pylon",[[.2,.25],[.2,.25],[.2,.25],[.2,.25],[.2,.175]]],["pylon",[[.5,.22],[.5,.22],[.5,.22],[.5,.22],[.5,.145]]],["pylon",[[.8,.28],[.8,.28],[.8,.28],[.8,.28],[.8,.205]]],["pylon",[[.3,.75],[.3,.75],[.3,.75],[.3,.75],[.3,.675]]],["pylon",[[.7,.75],[.7,.75],[.7,.75],[.7,.75],[.7,.675]]]],
 cap:["Loop door het veld: huppelen, knieën hoog","Andere loopvorm: kikkersprong","\"Hoedje op!\": ren naar het dichtstbijzijnde hoedje","Zet het hoedje op je hoofd","F heeft geen hoedje: kleine opdracht, bijv. 3 sprongen"]},
// Bescherm je mat!: vijf hoedjes en het pakken van een hoedje ontbraken
"m24":{net:false,
 bk:"throw",
 T:13,
 o:[["muur",.01,.5],["mat",.05,.5],["pylon",.04,.92],["pylon",.09,.92],["pylon",.14,.92],["pylon",.19,.92]],
 mo:[["pylon",[[.24,.92],[.24,.92],[.24,.92],[.24,.92],[.24,.92],[.64,.68]]]],
 p:[["V","w",[[.13,.5],[.13,.38],[.13,.38],[.13,.36],[.13,.5],[.13,.5]]],["A","a",[.6,.25]],["B","a",[.62,.5]],["C","a",[[.6,.75],[.6,.75],[.6,.75],[.6,.75],[.27,.88],[.6,.75]]]],
 b:["A",[.15,.32],"C",[.07,.55],[.07,.55],[.07,.55]],
 cap:["A gooit met de slagworp; V houdt de bal tegen","Volgende worp: nu gooit C","C raakt de mat!","C pakt een hoedje","C gaat terug achter de lijn","Hoedjes op? Dan wisselen"]},
// BOENG!: skippybal ontbrak, trainer stond niet in het midden en gooide zelf; nu gooit de speler en vangt hij de botsende bal
"m25":{net:false,
 bk:"throw",
 T:12,
 mo:[["grootbal",[[.5,.4]]]],
 p:[["T","t",[.5,.58]],["A","a",[[.2,.4],[.2,.4],[.32,.82],[.2,.4]]],["B","a",[.35,.08]],["C","a",[[.8,.4],[.8,.4],[.8,.4],[.8,.4],[.8,.4],[.7,.12]]],["D","a",[.68,.9]]],
 b:["A",[.485,.4],"A","A"],
 b2:["C","C","C","C",[.515,.4],"C"],
 b3:["B"],
 b4:["D"],
 cap:["A gooit de bal naar de trainer: BOENG op de grote bal!","De bal springt weg; A vangt hem voor hij de grond raakt","A gaat terug naar zijn plek","Nu gooit C zijn bal naar de trainer: BOENG!","Welke kant gaat hij op? C vangt","Daarna is de volgende speler aan de beurt"]},
// Mat werpen: spelers stonden niet op de matten, er vlogen vier ballen en er was geen wissel
"m30":{net:false,
 bk:"throw",
 T:11,
 o:[["mat",.2,.22],["mat",.78,.22],["mat",.5,.5],["mat",.2,.8],["mat",.78,.8]],
 p:[["A","a",[[.2,.22],[.2,.22],[.78,.22]]],["B","a",[[.78,.22],[.78,.22],[1.06,.4]]],["C","a",[.5,.5]],["D","a",[.2,.8]],["E","a",[.78,.8]],["W","w",[[1.06,.6],[1.06,.6],[.2,.22]]]],
 b:["A",[.75,.27],"A","E","E"],
 cap:["A gooit de bal op de mat van B","B is af en ruilt met wissel W; A neemt ook een andere mat","A gooit naar de mat van E, maar E vangt","Gevangen: E is niet af","Nu gooit E"]},
// Tikkertje: wie heeft geen bal?: er waren geen ballen getekend; nu red je een ander met een worp
"m45":{net:false,
 bk:"throw",
 T:11,
 p:[["T","b",[[.12,.75],[.24,.5],[.27,.42],[.5,.3],[.62,.32]]],["A","a",[[.25,.55],[.32,.3],[.32,.3],[.25,.2],[.2,.3]]],["B","a",[[.6,.2],[.6,.22],[.6,.22],[.65,.3],[.67,.34]]],["C","a",[[.8,.65],[.75,.7],[.8,.75],[.75,.7],[.8,.65]]],["D","a",[[.9,.3],[.88,.35],[.9,.25],[.92,.3],[.9,.35]]],["E","a",[[.5,.8],[.45,.75],[.5,.85],[.45,.8],[.5,.8]]]],
 b:["B","B","A","A","A"],
 b2:["C","C","C","C","C"],
 cap:["Tikker T jaagt op A, want A heeft geen bal","B gooit snel de bal naar A: A is veilig","Nu heeft B geen bal: T gaat achter B aan","T tikt B","Getikt? Dan wissel je van rol met de tikker"]},
// Ster-loop: was een tikspel; nu lopen twee spelers de ster in tegengestelde richting
"m48":{net:false,
 T:20,
 o:[["pylon",.5,.1],["pylon",.88,.27],["pylon",.88,.73],["pylon",.5,.9],["pylon",.12,.73],["pylon",.12,.27],["stoel",.5,.5]],
 p:[["A","a",[[.5,.1],[.46,.45],[.88,.27],[.46,.45],[.88,.73],[.46,.45],[.5,.9],[.46,.45],[.12,.73],[.46,.45],[.12,.27],[.46,.45],[.5,.1]]],["B","b",[[.5,.9],[.54,.55],[.88,.73],[.54,.55],[.88,.27],[.54,.55],[.5,.1],[.54,.55],[.12,.27],[.54,.55],[.12,.73],[.54,.55],[.5,.9]]]],
 cap:["Ren van de pylon naar het midden; B loopt andersom","Naar de volgende pylon","Weer naar het midden: ontwijk elkaar","Weer naar de volgende pylon","Ren van de pylon naar het midden; B loopt andersom","Naar de volgende pylon","Weer naar het midden: ontwijk elkaar","Weer naar de volgende pylon","Ren van de pylon naar het midden; B loopt andersom","Naar de volgende pylon","Weer naar het midden: ontwijk elkaar","Weer naar de volgende pylon","Na een minuut: andere richting of andere loopwijze"]},
// Commandokring: er ging een bal rond en de trainer stond buiten de kring; nu voert iedereen de opdracht uit
"m52":{net:false,
 T:14,
 p:[["T","t",[.5,.5]],["_0","a",[[.694,.637],[.71,.496],[.694,.637],[.62,.585],[.694,.637],[.753,.678],[.694,.637]]],["_1","a",[[.581,.832],[.65,.752],[.581,.832],[.55,.706],[.581,.832],[.605,.932],[.581,.832]]],["_2","a",[[.42,.833],[.502,.86],[.42,.833],[.45,.706],[.42,.833],[.396,.933],[.42,.833]]],["_3","a",[[.306,.639],[.353,.757],[.306,.639],[.38,.586],[.306,.639],[.248,.68],[.306,.639]]],["_4","a",[[.306,.363],[.29,.504],[.306,.363],[.38,.415],[.306,.363],[.247,.322],[.306,.363]]],["_5","a",[[.419,.168],[.35,.248],[.419,.168],[.45,.294],[.419,.168],[.395,.068],[.419,.168]]],["_6","a",[[.58,.167],[.498,.14],[.58,.167],[.55,.294],[.58,.167],[.604,.067],[.58,.167]]],["_7","a",[[.694,.361],[.647,.243],[.694,.361],[.62,.414],[.694,.361],[.752,.32],[.694,.361]]]],
 cap:["\"Rechts!\": een paar stappen zijwaarts naar rechts","\"Links!\": een paar stappen zijwaarts naar links","\"Voor!\": duik naar voren op de mat (of grote stap)","Sta op en ga terug naar je plek","\"Achter!\": draai om en duik naar achteren","Terug naar je plek","\"Hoog!\": 3 keer springen. \"Laag!\": op je buik"]},
// Duikmat-race: was een balspel 4 tegen 4 zonder duiken; nu duikt om en om een kind over de mat
"m56":{net:false,
 T:13,
 o:[["vak",.17,.5,"",.008,.9],["vak",.83,.5,"",.008,.9]],
 mo:[["dikkemat",[[.5,.5],[.5,.5],[.62,.5],[.62,.5],[.5,.5],[.5,.5],[.5,.5]]]],
 p:[["T","t",[.5,-.14]],["A","a",[[.12,.5],[.41,.5],[.6,.5],[.35,.12],[-.06,.5],[-.06,.5],[-.06,.5]]],["_a1","a",[[.06,.5],[.06,.5],[.06,.5],[.12,.5]]],["_a2","a",[[0,.5],[0,.5],[0,.5],[.06,.5]]],["_a3","a",[[-.06,.5],[-.06,.5],[-.06,.5],[0,.5]]],["B","b",[[.88,.5],[.88,.5],[.88,.5],[.72,.5],[.52,.5],[.65,.88],[1.06,.5]]],["_b1","b",[[.94,.5],[.94,.5],[.94,.5],[.94,.5],[.94,.5],[.88,.5]]],["_b2","b",[[1,.5],[1,.5],[1,.5],[1,.5],[1,.5],[.94,.5]]],["_b3","b",[[1.06,.5],[1.06,.5],[1.06,.5],[1.06,.5],[1.06,.5],[1,.5]]]],
 cap:["A rent vanaf de lijn naar de dikke mat","A duikt op de mat: hij schuift naar de overkant","A rent terug; pas als de mat leeg is, gaat B","B duikt op de mat en duwt hem weer terug","B rent terug","B sluit achteraan; de volgende is aan de beurt","Mat over de lijn van de tegenstander? Dan win je"]},
// Tikken met een slachtoffer: geen tweetallen en geen slachtoffer te zien
"m57":{net:false,
 T:13,
 p:[["_1","a",[.15,.25]],["_2","a",[.21,.25]],["_3","a",[.72,.22]],["N","a",[[.78,.22],[.78,.22],[.9,.5],[.72,.72],[.6,.62]]],["_5","a",[.45,.85]],["_6","a",[.51,.85]],["S","w",[[.42,.5],[.66,.22],[.66,.22],[.66,.22],[.66,.22]]],["T","b",[[.22,.6],[.5,.35],[.72,.45],[.67,.66],[.3,.5]]]],
 cap:["Tikker T jaagt op slachtoffer S; S sluit aan bij een tweetal","De buitenste (N) is het nieuwe slachtoffer en rent weg","T tikt N","Rollen om: N is nu de tikker en jaagt op T","Na ongeveer 2 minuten: nieuwe tweetallen"]},
// Cirkel-warming-up met duiken: er ging een bal rond en niemand dook; ring van pionnen toegevoegd
"m59":{net:false,
 T:11,
 o:[["pylon",.5,.5],["pylon",.814,.675],["pylon",.631,.925],["pylon",.371,.925],["pylon",.186,.677],["pylon",.186,.325],["pylon",.369,.075],["pylon",.629,.075],["pylon",.814,.323]],
 p:[["T","t",[.5,-.14]],["_0","a",[[.708,.659],[.621,.777],[.501,.82],[.5,.58],[.501,.82]]],["_1","a",[[.501,.82],[.381,.778],[.293,.661],[.293,.661],[.293,.661]]],["_2","a",[[.293,.661],[.26,.501],[.292,.341],[.292,.341],[.292,.341]]],["_3","a",[[.292,.341],[.379,.223],[.499,.18],[.5,.4],[.499,.18]]],["_4","a",[[.499,.18],[.619,.222],[.707,.339],[.707,.339],[.707,.339]]],["_5","a",[[.707,.339],[.74,.499],[.708,.659],[.708,.659],[.708,.659]]]],
 cap:["Loop rustig rond: huppelen, zijwaarts, achteruit","Andere beweging: knieheffen","De trainer klapt en roept \"1!\": alleen de nummers 1 duiken","Wie de pion als eerste raakt, krijgt een punt","Volgende ronde, met een ander nummer"]},
});
// Kegels van de kast: kegels stonden naast de kast; nu op twee kasten achter elkaar
window.SCENE_OVERRIDES['m26']=Object.assign({},window.SCENE_OVERRIDES['m26'],{objs:[{t:'kast',at:[[.6,.5],[.662,.5]]},{t:'pylon',at:[[.582,.435],[.614,.435],[.646,.435],[.678,.435]]}]});
// Trainer tekenen: hij geeft de opdrachten
['019634e5-793b-7622-9bb8-0276624e1c80','019634e5-793c-7072-a870-f2f1430b60f0'].forEach(id=>{window.SCENE_OVERRIDES[id]=Object.assign({},window.SCENE_OVERRIDES[id],{trainer:true});});
// ---------- 28-12-2026: weeklijst 6 ----------
addMiniScripts({
// Estafetteparcours: twee banen naast elkaar, het volgende kind start na de tik
'm71':{net:false,bk:'bounce',T:14,
 o:[['pylon',.16,.22],['pylon',.26,.38],['pylon',.16,.62],['pylon',.26,.78],['hoepel',.44,.3],['hoepel',.52,.3],['hoepel',.44,.7],['hoepel',.52,.7],['mat',.64,.3],['mat',.64,.7],['bank',.82,.3],['bank',.82,.7]],
 p:[['A1','a',[[.06,.3],[.3,.3],[.52,.3],[.64,.3],[.84,.3],[-.1,.3]]],['A2','a',[[-.02,.3],[-.02,.3],[-.02,.3],[-.02,.3],[-.02,.3],[.06,.3]]],
    ['B1','b',[[.06,.7],[.3,.7],[.52,.7],[.64,.7],[.84,.7],[-.1,.7]]],['B2','b',[[-.02,.7],[-.02,.7],[-.02,.7],[-.02,.7],[-.02,.7],[.06,.7]]]],
 b:['A1','A1',[.3,.34],[.3,.34],[.3,.34],[.3,.34]],b2:['B1','B1',[.3,.66],[.3,.66],[.3,.66],[.3,.66]],
 cap:['Twee teams staan klaar, elk bij een eigen baan','Slalom met een stuiterende bal; leg hem op de pion','Spring door de hoepels','Maak een koprol op het matje','Kruip onder de dikke mat over de banken','Terug naar de rij: tik het volgende kind af']},
// Conditiecircuit: vier groepjes schuiven door naar de volgende hoek
'm74':{net:false,T:15,
 o:[['bank',.14,.2],['hoepel',.82,.14],['hoepel',.9,.26],['mat',.86,.8],['bal',.14,.78]],
 p:[['A','a',[[.14,.2],[.86,.2],[.86,.8],[.14,.8],[.14,.2]]],['B','a',[[.86,.2],[.86,.8],[.14,.8],[.14,.2],[.86,.2]]],
    ['C','b',[[.86,.8],[.14,.8],[.14,.2],[.86,.2],[.86,.8]]],['D','b',[[.14,.8],[.14,.2],[.86,.2],[.86,.8],[.14,.8]]]],
 cap:['Vier groepjes, elk bij een eigen oefening','Hoek 1: buikspieroefeningen op de bank','Hoek 2: snel door de hoepels heen en terug','Hoek 3: touwtje springen op de mat','Hoek 4: met drie een bal doorgeven, rug aan rug']}
});
