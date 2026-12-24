// minis-l2.js – eigen animaties voor mini-oefeningen van level 2 (28-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, zelf hooghouden,
// circuits, muuroefeningen alleen) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// Schaduwblok (eigen oefening)
'm63':{T:11,
 p:[['A','a',[[.45,.26],[.45,.1],[.45,.1],[.45,.36],[.45,.36]]],['B','b',[[.55,.26],[.55,.1],[.55,.1],[.55,.36],[.55,.36]]],['C','a',[[.45,.74],[.45,.9],[.45,.9],[.45,.64],[.45,.64]]],['D','b',[[.55,.74],[.55,.9],[.55,.9],[.55,.64],[.55,.64]]]],
 cap:['A schuift zijwaarts langs het net; B doet precies mee','A stopt en springt: B springt meteen mee, handen hoog','A gaat de andere kant op; B volgt als een schaduw','Weer stoppen en samen springen','Na 30 tellen wisselen: nu is B de baas']},
// Drie keer raken (eigen oefening)
'm64':{bk:'throw',T:11,
 p:[['A','a',[[.18,.3],[.18,.3],[.26,.26],[.37,.22],[.37,.22]]],['B','a',[[.3,.7],[.36,.64],[.41,.6],[.41,.6],[.41,.6]]],['C','b',[.74,.3]],['D','b',[[.78,.72],[.78,.72],[.78,.72],[.78,.72],[.8,.62]]]],
 b:['C','A','B','A',[.88,.82]],
 cap:['C gooit de bal onderhands in; A vangt','Eén: A gooit naar B bij het net en loopt naar voren','Twee: B gooit de bal hoog terug naar A','Drie: A speelt de bal over het net','Op de grond na drie keer samenspelen = 1 punt']},
// ---------- aanvallen ----------
// Tippen van de bal (tweetallen, één mat per tweetal)
'019634e5-793d-7613-951a-d149ef9be91d':{bk:'throw',o:[['mat',.62,.3],['mat',.62,.7]],
 p:[['A','a',[[.3,.3],[.32,.3],[.32,.3],[.58,.38]]],['B','a',[[.16,.3],[.16,.3],[.16,.3],[.3,.3]]],['C','a',[.3,.7]],['D','a',[.16,.7]]],
 b:['A',[.38,.29],[.62,.3],'A'],
 cap:['A stuit de bal 1 meter voor zich omhoog','Vanuit stand speelt A hem met twee handen op de mat','A haalt de eigen bal op; B is aan de beurt','Start steeds op 2 meter van het net']},
// Smashball level 1 (1 tegen 1)
'019634e5-793d-7613-951a-d149efa659c3':{bk:'throw',
 p:[['A','a',[[.3,.5],[.3,.5],[.3,.5],[.24,.32]]],['B','b',[[.8,.5],[.76,.62],[.6,.55],[.6,.55]]]],
 b:['A','B','B','A'],
 cap:['A gooit onderhands in vanaf 2 meter van het net','B vangt (mag na één stuit) en rent met de bal naar het net','B stuit de bal omhoog en slaat hem met één hand over','A vangt hem. Valt hij of stuit hij twee keer: punt voor B']},
// Smash de pylonnen van de bok
'019634e5-793d-7613-951a-d149eff36331':{bk:'throw',
 o:[['kast',.76,.3],['kast',.76,.7],['pylon',.72,.29],['pylon',.76,.29],['pylon',.8,.29],['pylon',.72,.69],['pylon',.76,.69],['pylon',.8,.69]],
 p:[['S','s',[.4,.38]],['A','a',[[.15,.3],[.3,.3],[.3,.3],[.68,.16]]],['B','a',[.08,.3]],['S2','s',[.4,.62]],['C','a',[.3,.7]],['D','a',[.12,.7]]],
 b:['S',[.32,.3],[.76,.27],'A'],
 cap:['De bouncer laat de bal stuiten voor de aanvaller','De aanvaller slaat hem over het net op een pylon','Pylon eraf? Punt! De aanvaller haalt zelf de bal op','Na 6 ballen wisselt de bouncer met iemand uit het groepje']},
// Tippie!
'019634e5-793d-7613-951a-d149f0d4ad4e':{bk:'throw',
 p:[['A','a',[.38,.5]],['B','b',[[.72,.5],[.72,.5],[.6,.32],[.72,.5]]]],
 b:['A',[.4,.44],[.6,.3],'A'],
 cap:['A gooit de bal voor zichzelf op','A tipt hem kort over het net: pas nu mag B lopen','B houdt de bal van de grond en speelt hem terug','Na 5 keer wisselen; daarna start B een stap verder']},
// Smash estafette (1 geeft aan, 2 slaat vanaf de kast, 3 vangt)
'019634e5-793d-7613-951a-d149f1443304':{bk:'throw',o:[['kast',.38,.32],['kast',.38,.72]],
 p:[['1','a',[[.26,.24],[.26,.24],[.26,.24],[.38,.32]]],['2','a',[[.38,.32],[.38,.32],[.38,.32],[.75,.3]]],['3','a',[[.75,.3],[.75,.3],[.72,.2],[.26,.24]]],
  ['_1','b',[.26,.64]],['_2','b',[.38,.72]],['_3','b',[.75,.72]]],
 b:['1','2','3','3'],
 cap:['1 geeft de bal aan 2 op de kast','2 slaat de bal over het net','3 vangt de aanval: een punt voor het team','Iedereen schuift door: 1 → 2 → 3. Wie heeft eerst 10?']},
// Tchouksmash en mik
'019634e5-793d-7613-951a-d149f15c947b':{net:false,bk:'high',o:[['kast',.32,.32],['kar',.62,.32],['kast',.32,.7],['kast',.62,.7]],
 p:[['A','a',[[.12,.32],[.2,.32],[.2,.32],[.6,.42],[.12,.32]]],['B','a',[.12,.7]]],
 b:['A',[.31,.32],[.62,.3],'A','A'],
 cap:['A smasht de bal op de tchouk','De bal springt terug: mik hem in de ballenkar','A haalt de bal op','En sluit weer aan','Tweede baan: mik in de kast zonder bovenkant']},
// Volleysquash (om de beurt via de grond tegen de muur)
'019634e5-793d-7613-951a-d149f1af8133':{net:false,bk:'throw',T:10,o:[['muur',.97,.5]],
 p:[['A','a',[.58,.34]],['B','b',[.58,.64]],['C','w',[.2,.32]],['D','w',[.2,.68]]],
 b:['A',[.8,.4],[.96,.45],'B',[.8,.58],[.96,.55],'A'],
 cap:['A smasht de bal op de grond','Via de grond tegen de muur','B speelt de terugkomende bal','B smasht op de grond','Tegen de muur','Weer A: wie maakt de langste serie?','Het wachtende tweetal doet een balbehendigheidsoefening']},
// Smashball level 2 (2 tegen 2)
'01965c9a-b9b3-739e-b4e7-baeac91451b8':{bk:'throw',
 p:[['A','a',[.3,.35]],['B','a',[[.3,.68],[.3,.68],[.3,.68],[.3,.68],[.22,.76],[.22,.76]]],
  ['C','b',[[.76,.4],[.72,.38],[.72,.38],[.62,.42],[.62,.42],[.65,.65]]],['D','b',[[.65,.65],[.65,.65],[.65,.65],[.65,.65],[.65,.65],[.62,.42]]]],
 b:['A','C','D','C','B','B'],
 cap:['A gooit onderhands in vanaf de 2-meterlijn','C vangt en speelt met een vang-gooi naar D','D vangt en gooit terug naar C','C smasht over het net (staand of in sprong)','C en D wisselen van plaats; B gooit de volgende in','Na 5 minuten: A blijft, C → B → D → C']},
// ---------- blokkeren ----------
// ---------- bovenhands ----------
// Basket volley
'019634e5-7950-7cfe-8161-87285acc8a81':{net:false,bk:'high',o:[['korf',.76,.3],['korf',.76,.7]],
 p:[['A','a',[[.55,.32],[.55,.32],[.55,.32],[.55,.32],[.55,.7]]],['B','a',[[.6,.46],[.6,.46],[.82,.42],[.82,.42],[.62,.64]]]],
 b:['A',[.76,.3],'B',[.76,.29],'B'],
 cap:['A gooit laag op en speelt bovenhands naar de basket','Mis! B vangt de bal na een stuit','B gooit op en probeert het bovenhands','Raak: koprol en door naar de andere basket','Ga door tot een van jullie in de basket speelt']},
// Bovenhands mikken in de hoepels (1, 2 of 3 punten)
'019634e5-7950-7cfe-8161-87285b3b3f89':{bk:'high',
 o:[['hoepel',.62,.5],['hoepel',.75,.5],['hoepel',.88,.5],['vak',.62,.66,'1',.05,.1],['vak',.75,.66,'2',.05,.1],['vak',.88,.66,'3',.05,.1]],
 p:[['S','s',[.38,.38]],['A','a',[[.3,.5],[.32,.5],[.32,.5],[.14,.64]]],['B','a',[[.2,.54],[.2,.54],[.2,.54],[.3,.5]]],['C','a',[.12,.54]]],
 b:['S',[.34,.47],[.75,.5],[.75,.5]],
 cap:['De bouncer laat de bal voor A opstuiten','A speelt hem bovenhands over het net','In hoepel 2: 2 punten (hoepel 1 = 1, hoepel 3 = 3)','Na 9 keer stuiteren wissel je met een medespeler']},
// ---------- onderarms ----------
// Breed staan
'019634e5-7951-7817-aca9-99d067760c69':{net:false,bk:'high',
 p:[['A','w',[.4,.5]],['B','a',[.55,.5]]],
 b:[[.46,.5],[.5,.36],'B','A'],
 cap:['B speelt de bal met gestrekte armen uit de handen van A','B vangt de bal zelf','B geeft de bal terug aan A','Sta breed, één voet voor. Daarna wisselen van rol']},
// Onderarms vanaf de knieën
'019634e5-7951-7817-aca9-99d067774959':{bk:'throw',
 p:[['A','a',[.42,.5]],['B','a',[[.1,.5],[.15,.5],[.15,.5],[.15,.5],[.1,.5]]]],
 b:['A','B',[.15,.36],'B','A'],
 cap:['A gooit aan; B zit op zijn knieën bij de achterlijn','B staat op en speelt de bal onderarms voor zich omhoog','B vangt de bal','B gooit terug en gaat snel weer op zijn knieën','Om de 5 keer wisselen']},
// ---------- serveren ----------
// Swing en stuit
'019634e5-7951-7817-aca9-99d06add3dfc':{bk:'bounce',
 p:[['A','a',[.3,.5]],['B','b',[[.75,.56],[.79,.36],[.79,.36],[.72,.76]]]],
 mo:[['hoepel',[[.72,.5],[.76,.3],[.76,.3],[.7,.7]]]],
 b:['A',[.76,.3],'A',[.7,.7]],
 cap:['A gooit met één hand onderhands; B beweegt met de hoepel','In de hoepel gestuiterd = punt. B geeft de bal terug','A gooit de volgende bal een andere kant op','Na 6 ballen wisselen; tel jullie punten']},
// Naar de bank
'019634e5-7951-7817-aca9-99d06b48521a':{bk:'throw',o:[['bank',.84,.3],['bank',.84,.7]],
 p:[['A','a',[[.3,.3],[.3,.3],[.84,.29]]],['Z','a',[[.8,.29],[.86,.29],[.08,.3]]],['B','a',[[.2,.3],[.2,.3],[.3,.3]]],['C','a',[[.1,.3],[.1,.3],[.2,.3]]],
  ['_4','b',[.84,.69]],['_5','b',[.3,.7]],['_6','b',[.2,.7]]],
 b:['A','Z','Z'],
 cap:['A gooit onderhands naar de speler op de bank','Gevangen zonder van de bank te gaan (schuiven mag): punt!','De scoorder gaat op de bank; de vanger sluit achteraan aan']},
// Onderhandse estafette
'019634e5-7951-7817-aca9-99d06b73655e':{bk:'throw',
 p:[['A','a',[[.3,.3],[.3,.3],[.72,.35],[.22,.3]]],['B','a',[[.2,.3],[.2,.3],[.2,.3],[.3,.3]]],['_7','a',[.1,.3]],
  ['C','b',[[.3,.7],[.3,.7],[.8,.65],[.22,.7]]],['D','b',[[.2,.7],[.2,.7],[.2,.7],[.3,.7]]],['_8','b',[.1,.7]]],
 b:['A',[.72,.35],'A','B'],b2:['C',[.8,.65],'C','D'],
 cap:['Op het teken gooit de voorste met één hand over het net','Over het net en in het veld = punt. Haal de bal op','Ren terug en geef de bal aan de volgende','Welk groepje heeft als eerste 7 punten?']},
// Flip de mat
'019634e5-7951-7817-aca9-99d06c32d23f':{bk:'bounce',
 mo:[['mat',[[.6,.45],[.6,.45],[.7,.45],[.7,.45]]],['mat',[[.4,.6],[.4,.6],[.4,.6],[.4,.6]]]],
 p:[['A','a',[[.25,.4],[.25,.4],[.64,.36],[.25,.4]]],['_9','a',[.25,.7]],['B','b',[.78,.6]],['_10','b',[.78,.3]]],
 b:['A',[.6,.45],[.6,.45],'A'],
 cap:['A serveert onderhands van achter de 2-meterlijn','Eerste stuit op de mat? Draai hem om, verder van het net','Terug naar je plek en weer serveren','Wie krijgt de mat als eerste over de 5,20 meter?']},
// ---------- verdedigen ----------
// Onderdoor (onder het hekje door, hand als pannenkoek onder de bal)
'019634e5-7951-7817-aca9-99d06de8c2bf':{net:false,bk:'throw',
 o:[['pylon',.33,.45],['pylon',.47,.45],['koord',.4,.45],['pylon',.63,.45],['pylon',.77,.45],['koord',.7,.45]],
 p:[['A','a',[[.4,.08],[.4,.34],[.4,.54],[.4,.64]]],['D','w',[.47,.66]],['B','a',[.7,.1]],['E','w',[.77,.66]]],
 b:['D','D','D',[.41,.66]],
 cap:['A neemt een aanloop','A gaat onder het hekje door','D laat de bal vallen vanaf schouderhoogte','A krijgt zijn hand als pannenkoek onder de bal']},
// Smash en keepersspel (doel = onder het net tussen de palen)
'019634e5-7951-7817-aca9-99d070155e5c':{bk:'bounce',
 p:[['A','a',[-.04,.32]],['B','a',[-.04,.68]],['K','b',[.58,.34]],['K2','b',[[.58,.6],[.58,.6],[.57,.56],[.57,.56]]]],
 b:['A',[.28,.5],[.5,.7],[.62,.74]],
 cap:['A smasht de bal vanachter de achterlijn','De bal stuit en gaat naar het doel onder het net','De keepers duiken: deze is erin!','Welk team heeft als eerste 10 doelpunten?']},
// Duik je rot
'019634e5-7951-7817-aca9-99d070c96958':{net:false,bk:'throw',
 p:[['A','a',[[.3,.5],[.45,.5],[.6,.5],[.6,.5]]],['B','b',[[.18,.5],[.33,.5],[.48,.5],[.55,.5]]]],
 b:['A','A','A',[.56,.52]],
 cap:['A loopt achteruit, B volgt vooruit','In hoog tempo door de zaal','A laat de bal vallen: B duikt en verdedigt','Daarna wisselen van rol']},
// Op commando
'019634e5-7951-7817-aca9-99d0712272ce':{bk:'throw',
 p:[['A','a',[.45,.5]],['B','b',[[.2,.5],[.2,.5],[.26,.38],[.2,.5]]]],
 b:['A','A',[.26,.37],'A'],
 cap:['B ligt op de grond. A roept "ja!"','B staat snel op; A gooit de bal','B raakt de bal voordat hij de grond raakt','8 keer, dan wisselen van rol']},
// ---------- tactiek individueel ----------
// Klaar voor de start… (2 tegen 2)
'01965cad-0e9b-78be-bdc3-2ec1b3d901d8':{bk:'throw',
 p:[['A','a',[[.25,.38],[.25,.38],[.42,.42],[.42,.42],[.42,.42]]],['B','a',[[.25,.62],[.22,.62],[.33,.6],[.37,.5],[.37,.5]]],
  ['C','b',[[.75,.35],[.75,.35],[.72,.4],[.72,.4],[.72,.38]]],['D','b',[[.75,.65],[.75,.65],[.72,.62],[.72,.62],[.72,.62]]]],
 b:['C','B','A',[.39,.46],[.8,.62]],
 cap:['C speelt over: A en B staan samen klaar naast elkaar','B verdedigt met een pass naar A in het voorvak','B wacht bij de 2-meterlijn; A stuit de bal omhoog','Nu komt B en speelt de bal over het net','C en D staan samen klaar voor actie']},
// Lopen en bouncen
'01965cad-0e9b-78be-bdc3-2ec1b481743e':{bk:'bounce',
 p:[['T','t',[.66,.5]],['A','a',[[.25,.4],[.18,.3],[.18,.3],[.25,.4]]],['B','a',[.38,.6]],['C','w',[.86,.3]],['D','w',[.86,.7]]],
 b:['T','A','B',[.74,.72]],
 cap:['De trainer gooit een bal onderhands in het veld','A vangt en gooit naar B','B bouncet de bal over het net','Na 8 ballen wisselt het tweetal']},
// ---------- warming-up ----------
// Rollende hoepel
'01965c51-79c3-73ec-b1c3-89615669541d':{net:false,
 mo:[['hoepel',[[.12,.5],[.35,.5],[.6,.5],[.82,.52]]]],
 p:[['T','t',[.06,.5]],['A','a',[[.12,.4],[.35,.44],[.6,.44],[.82,.46]]],['B','a',[.06,.66]]],
 cap:['De trainer rolt de hoepel weg','Ren mee en tik met je voet door de hoepel op de grond','Tel hoe vaak het lukt tot de hoepel stopt','Daarna rol je de hoepel zelf; dan weer bij de trainer']},
// Ren en speel
'01965c7f-4622-72a6-9c6d-a207f345ad10':{net:false,bk:'bounce',o:[['pylon',.74,.2],['pylon',.74,.8]],
 p:[['A','a',[.35,.5]],['B','b',[[.62,.5],[.62,.5],[.72,.24],[.72,.24]]]],
 b:['A','B','A','B'],
 cap:['A stuit de bal naar B','B gooit hoog terug en sprint naar een pylon','A stuit de bal weer naar B, die opnieuw vangt','Na 10 keer wisselen']},
// Spikebal (via de hoepel)
'01965c7f-4622-72a6-9c6d-a207f4bd2ae2':{net:false,bk:'bounce',o:[['hoepel',.5,.5]],
 p:[['A','a',[.34,.5]],['B','b',[.66,.5]]],
 b:['A',[.5,.5],'B',[.5,.5],'A'],
 cap:['A stuit de bal met twee handen in de hoepel','Via de hoepel naar B','B stuit hem terug in de hoepel','Via de hoepel weer naar A','Hoe lang houden jullie het vol?']},
// Pakjes van de kast spelen
'0196c880-306a-742d-874e-afc0a4c84d85':{net:false,bk:'bounce',o:[['kast',.8,.5],['vak',.8,.4,'pakjes',.14,.08]],
 p:[['A','a',[.3,.4]],['B','b',[[.5,.56],[.5,.56],[.5,.56],[.78,.62]]]],
 b:['A','B',[.8,.42],'B'],
 cap:['A laat de bal stuiteren naar B','B speelt hem bovenhands naar de pakjes op de kast','Raak: het pakje valt eraf! B haalt de bal','Wissel na een paar pogingen; tel jullie pakjes']},
// ---------- extra ----------
// Handdoek vangen (tweetal met een handdoek)
'm22':{bk:'throw',
 mo:[['koord',[[.27,.56],[.3,.38],[.3,.38],[.15,.56]]]],
 p:[['T','t',[.7,.5]],['A','a',[[.2,.56],[.23,.38],[.23,.38],[.08,.56]]],['B','a',[[.34,.56],[.37,.38],[.37,.38],[.22,.56]]]],
 b:['T',[.3,.26],[.3,.37],'T'],
 cap:['De trainer gooit de bal over het net','Na één stuit vangt het tweetal hem in de handdoek','Gooi de bal terug en sluit achteraan aan','Uitbreiding: vang zonder stuit']},
// Service naar de stoel
'm38':{bk:'throw',o:[['stoel',.25,.65]],
 mo:[['stoel',[[.75,.35],[.75,.35],[.75,.65]]]],
 p:[['A','a',[[.1,.5],[.1,.5],[.75,.65]]],['Z','a',[[.75,.35],[.75,.35],[.1,.5]]],['Y','b',[.25,.65]],['B','b',[.9,.5]]],
 b:['A','Z','Z'],
 cap:['A serveert naar de teamgenoot op de stoel','Gevangen zonder op te staan? Wisselen; de stoel schuift op','Welk team laat de stoel als eerste alle plekken rond gaan?']},
// Ver of kort
'm40':{bk:'high',
 p:[['A','a',[.4,.5]],['B','b',[[.75,.5],[.88,.45],[.88,.45],[.62,.55],[.62,.55],[.62,.55]]]],
 b:['A','B','A','B',[.62,.4],'B'],
 cap:['A gooit ver en tikt de grond aan; B roept "ver!"','Ver: B speelt hem hoog terug richting het net','Nu gooit A kort; B roept "kort!"','Kort: B speelt de bal hoog voor zichzelf op','En vangt hem','Na 10 ballen wisselen']}
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// l2a – verbeterde animaties level 2, index 0-49
addMiniScripts({
// Aanvallen vanaf de kast: opdracht 4 en 5 (zelf pushen vanaf 1 meter, op de mat vangen) waren niet te zien; B liep door de trainer heen
'019634e5-793d-7613-951a-d149eecbf8f0':{bk:'throw',
 o:[['kast',.37,.5],['mat',.66,.25],['mat',.66,.75],['mat',.86,.25],['mat',.86,.75]],
 p:[['T','t',[.3,.64]],['A','a',[[.12,.5],[.34,.5],[.37,.5],[.37,.5],[.78,.38],[.78,.38]]],['B','b',[[.76,.5],[.76,.5],[.76,.5],[.84,.32],[.42,.86],[.42,.86]]],['D','b',[.66,.74]],['C','a',[.06,.5]]],
 b:['A','T','A','B','B','D'],
 cap:['A geeft de bal aan de trainer en klimt op de kast','De trainer geeft de bal terug','Pijl-en-boog: push naar een mat; B vangt vóór de stuit','A gaat onder het net door en staat nu tussen de matten','B pusht zelf vanaf 1 meter over het net; D vangt op de mat','Zo maak je een rondje langs alle opdrachten']},
// Doelbal: de keeper liep dwars door de trainer
'019634e5-793d-7613-951a-d149eff6457b':{bk:'throw',o:[['doel',.97,.3],['doel',.97,.7]],
 p:[['T','t',[.4,.3]],['A','a',[[.15,.5],[.32,.5],[.32,.5],[.9,.3]]],['K','b',[[.9,.3],[.9,.3],[.9,.38],[.12,.8]]],['K2','b',[.9,.7]],['B','a',[[.05,.5],[.15,.5],[.15,.5],[.15,.5]]]],
 b:['T',[.34,.48],[.97,.24],[.97,.24]],
 cap:['De trainer bouncet de bal op','A valt aan (tip, push of smash) op een doeltje','Gescoord? Dan word jij keeper; de keeper sluit aan','Op de terugweg doe je een balbehendigheidsoefening']},
// Hit him: de gymbal lag los op de vloer, de banken stonden bij de spelers in plaats van onder de bal
'019d9638-57d2-7f6e-a0c2-24e5d402d5ed':{net:false,bk:'throw',o:[['bank',.5,.475],['bank',.5,.545]],
 mo:[['grootbal',[[.5,.5],[.5,.5],[.5,.5],[.52,.72]]]],
 p:[['A','a',[.44,.06]],['_a1','a',[.56,.06]],['B','b',[.58,.94]],['_b1','b',[.44,.94]]],
 b:['A',[.45,.2],[.49,.46],[.38,.34]],b2:['B',[.58,.8],[.64,.42],[.7,.2]],
 cap:['Iedereen stuit de eigen bal voor zich op','Smash de bal richting de gymbal op de banken','Raak! De gymbal valt aan de andere kant van de banken','Welk team krijgt de gymbal aan de overkant eraf?']},
// Smash de pylonen van de kast: de pylonen en de trainer ontbraken
'019d9641-7f66-78ad-9679-fe3646583651':{net:false,bk:'throw',o:[['kast',.5,.5],['bank',.5,.17],['bank',.5,.85],['pylon',.5,.47],['pylon',.528,.47],['pylon',.472,.55],['pylon',.5,.55]],
 mo:[['pylon',[[.472,.47],[.472,.47],[.472,.47],[.42,.64],[.42,.64],[.42,.64]]],['pylon',[[.528,.55],[.528,.55],[.528,.55],[.6,.36],[.6,.36],[.6,.36]]]],
 p:[['T','t',[.16,.5]],['A','a',[[.44,.06],[.44,.06],[.44,.06],[.44,.06],[.37,.36],[.44,.06]]],['_a1','a',[.5,.06]],['_a2','a',[.56,.06]],['B','a',[[.56,.97],[.56,.97],[.56,.97],[.56,.97],[.65,.64],[.56,.97]]],['_a3','a',[.5,.97]],['_a4','a',[.44,.97]]],
 b:['A',[.445,-.08],[.472,.45],[.37,.34],'A','A'],b2:['B',[.575,.84],[.528,.55],[.65,.62],'B','B'],
 cap:['De trainer geeft het sein: gooi je bal op','Smash naar de pylonen op de kast','Raak! De pylon valt van de kast','Haal je eigen bal weer op','Terug achter de bank en probeer het nog een keer','Hoeveel tijd kost het om alle pylonen eraf te slaan?']},
// Grijp 'm: niemand stond op een bank en de bal werd over het net gegooid in plaats van gegrepen
'019634e5-793d-7613-951a-d149f1e7051c':{bk:'throw',o:[['bank',.575,.3],['bank',.575,.74]],
 p:[['A','a',[[.36,.3],[.455,.3],[.455,.3],[.455,.3]]],['B','b',[.55,.29]],['C','a',[[.36,.74],[.455,.74],[.455,.74],[.455,.74]]],['D','b',[.55,.73]]],
 b:[[.505,.27],[.505,.27],'A',[.505,.27]],b2:[[.505,.71],[.505,.71],'C',[.505,.71]],
 cap:['B staat op de bank en houdt de bal boven het net','A springt recht omhoog en grijpt de bal uit de handen van B','A geeft de bal terug','Na 10 keer wisselen jullie van plek']},
// Blok parcours: A liep rechtdoor langs de pylonen in plaats van zigzag; de volgende speler schoof niet door
'019634e5-7950-7cfe-8161-87285a6a2185':{bk:'throw',T:17,o:[['koord',.25,.08],['koord',.25,.16],['pylon',.12,.3],['pylon',.12,.43],['pylon',.12,.56],['pylon',.12,.69]],
 p:[['T','t',[.55,.5]],['A','a',[[.32,.74],[.45,.5],[.45,.5],[.42,.12],[.14,.12],[.18,.3],[.06,.43],[.18,.56],[.06,.7],[.2,.86]]],['B','a',[[.2,.86],[.2,.86],[.2,.86],[.2,.86],[.2,.86],[.2,.86],[.2,.86],[.2,.86],[.32,.74],[.32,.74]]]],
 b:['T','A','T','T','T','T','T','T','T','T'],
 cap:['A springt en grijpt de bal boven het net','Bij het landen gooi je hem snel bovenhands terug','Zijwaarts, met je gezicht naar het net, naar de ladder','Ren door de ladder: één voet per vakje','Zigzag tussen de pylonen door','Om de tweede pylon heen','Om de derde pylon heen','Sprint tot en met de laatste pylon','Sluit weer aan om te blokken','De volgende speler is aan de beurt']},
// Hoepels in het veld: de bal bleef boven de speler en kwam nooit in een hoepel
'019634e5-7950-7cfe-8161-87285bb5b731':{bk:'high',
 o:[['hoepel',.12,.2],['hoepel',.12,.8],['hoepel',.33,.36],['hoepel',.33,.72],['hoepel',.67,.28],['hoepel',.67,.64],['hoepel',.88,.2],['hoepel',.88,.8]],
 p:[['A','a',[[.24,.5],[.24,.5],[.24,.5],[.64,.36],[.64,.36]]],['B','b',[[.78,.5],[.78,.5],[.78,.5],[.4,.62],[.4,.62]]]],
 b:['A',[.25,.3],[.67,.28],'A','A'],b2:['B',[.79,.3],[.4,.58],'B','B'],
 cap:['Gooi de bal voor jezelf omhoog','Speel hem bovenhands, minstens 2 meter hoog','A: direct in de hoepel = een punt. B: mis. Haal je bal op','Zoek een andere hoepel en probeer het opnieuw','Hoeveel punten haal jij?']},
// Circuit bovenhands mikken: mikpunten stonden niet bij de nummers en er was geen bal te zien
'019634e5-7950-7cfe-8161-87285c6d9900':{net:false,bk:'high',
 o:[['korf',.4,.2],['kast',.88,.22],['korf',.88,.74],['muur',.01,.5],['vak',.01,.76,'',.035,.16],['vak',.4,.44,'1',.05,.1],['vak',.88,.4,'2',.05,.1],['vak',.88,.96,'3',.05,.1],['vak',.1,.93,'4',.05,.1]],
 p:[['A','a',[[.18,.24],[.18,.24],[.18,.24],[.36,.27],[.64,.24]]],['B','a',[[.64,.24],[.64,.24],[.64,.24],[.82,.27],[.64,.78]]],['C','a',[[.64,.78],[.64,.78],[.64,.78],[.83,.78],[.24,.78]]],['D','a',[[.24,.78],[.24,.78],[.24,.78],[.07,.76],[.18,.24]]]],
 b:['A',[.19,.06],[.4,.2],'A','A'],b2:['C',[.65,.58],[.88,.74],'C','C'],
 cap:['Gooi de bal onderhands voor jezelf op','Speel hem bovenhands naar je mikpunt','Haal je bal op','Na elke poging ga je naar het volgende mikpunt','1 basket, 2 kast, 3 korf, 4 wandrek (in het vak met lintje)']},
// Klim en Bounce: de mat lag naast de kast, niet waar je eraf komt
'019634e5-7950-7cfe-8161-87285c8cc5d5':{net:false,bk:'high',o:[['korf',.72,.3],['kast',.48,.7],['mat',.4,.7]],
 p:[['A','a',[[.2,.32],[.2,.32],[.2,.32],[.72,.46],[.48,.68],[.4,.68],[.2,.32]]]],
 b:['A',[.32,.36],[.72,.3],'A','A','A','A'],
 cap:['A speelt een bounce set: eerst stuit de bal op de grond','Door de korf = 2 punten, tegen de korf = 1','A haalt de bal op','Klim met de bal op de kast','Aan de andere kant eraf, op de mat','Terug naar de start en opnieuw','Wie haalt als eerste 10 punten?']},
// Hoepelwand: de hoepels lagen verspreid op de vloer in plaats van aan het wandrek
'019634e5-7950-7cfe-8161-87285d758280':{net:false,bk:'throw',
 o:[['muur',.97,.5],['hoepel',.95,.12],['hoepel',.95,.32],['hoepel',.95,.68],['hoepel',.95,.88],['vak',1.04,.12,'3',.05,.1],['vak',1.04,.32,'1',.05,.1],['vak',1.04,.68,'1',.05,.1],['vak',1.04,.88,'3',.05,.1]],
 p:[['A','a',[.72,.32]],['B','a',[.72,.68]]],
 b:['A',[.78,.38],[.95,.31],'A',[.78,.38],[.95,.12],'A'],b2:['B',[.78,.74],[.95,.67],'B',[.78,.74],[.95,.88],'B'],
 cap:['Bounce de bal voor jezelf op','Speel hem bovenhands door een hoepel aan het wandrek','Gelukt? Dan verdien je punten. Pak je bal','Bounce de bal opnieuw op','Een moeilijke hoepel levert meer punten op','Pak je bal weer','Wie haalt als eerste 10 punten?']},
// 7 keer 10: de zeven onderdelen waren niet te zien en er stonden spelers zonder bal te wachten
'019634e5-7951-7817-aca9-99d066f529d6':{net:false,bk:'throw',T:28,o:[['muur',.97,.5]],
 p:[['A','a',[[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.66,.3],[.66,.3],[.66,.3],[.66,.3]]],
  ['B','a',[[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.66,.75],[.66,.75],[.66,.75],[.66,.75]]]],
 b:['A',[.81,.12],'A',[.86,.34],[.95,.28],'A',[.95,.28],[.81,.12],[.95,.28],[.81,.12],[.95,.28],'A',[.95,.28],'A',[.95,.28]],
 b2:['B',[.81,.57],'B',[.86,.79],[.95,.73],'B',[.95,.73],[.81,.57],[.95,.73],[.81,.57],[.95,.73],'B',[.95,.73],'B',[.95,.73]],
 cap:['Onderdeel 1: bovenhands uitstoten, nog zonder muur','Vang de bal boven je hoofd','Onderdeel 2: bounce de bal voor jezelf op','En speel hem bovenhands tegen de muur','Pak de bal en ga op je buik liggen','Onderdeel 3: liggend tegen de muur spelen','Onderdeel 4: speel één keer voor jezelf omhoog','En dan tegen de muur','Onderdeel 5: kop de bal één keer voor jezelf','En speel dan bovenhands tegen de muur','Ga nu 3 meter van de muur staan','Onderdeel 6: bovenhands spelen vanaf 3 meter','Onderdeel 7: tik elke keer de grond aan','En speel dan bovenhands','Doe elk onderdeel 10 keer']},
// Gericht bovenhands: van de zes onderdelen waren er vier genummerd, zonder bal en met het materiaal op de verkeerde plek
'019634e5-7951-7817-aca9-99d0676968e2':{bk:'high',T:20,
 o:[['korf',.33,.12],['korf',.33,.44],['koord',.14,.82],['hoepel',.72,.1],['kast',.72,.5],['kar',.64,.86],
  ['pylon',.03,.18],['vak',.42,.12,'1',.05,.1],['vak',.42,.44,'2',.05,.1],['vak',.26,.82,'3',.05,.1],['vak',.62,.1,'4',.05,.1],['vak',.62,.5,'5',.05,.1],['vak',.74,.86,'6',.05,.1]],
 p:[['A','a',[[.07,.16],[.07,.16],[.07,.16],[.07,.48],[.07,.48],[.07,.48],[.14,.97],[.14,.97],[.14,.97]]],['B','a',[[.2,.28],[.2,.28],[.2,.28],[.2,.58],[.2,.58],[.2,.58],[.14,.66],[.14,.66],[.14,.66]]],
  ['C','b',[[.94,.16],[.94,.16],[.94,.16],[.94,.52],[.94,.52],[.94,.52],[.42,.86],[.42,.86],[.42,.86]]],['D','b',[[.72,.22],[.72,.22],[.72,.22],[.72,.49],[.72,.49],[.72,.49],[.84,.9],[.84,.9],[.84,.9]]]],
 b:['A',[.08,.02],[.33,.12],'A',[.08,.3],[.33,.44],'A',[.17,.84],'B'],b2:['C',[.94,.02],[.72,.1],'C',[.94,.34],'D','C',[.42,.68],[.64,.86]],
 cap:['Gooi op. A mikt op de basket (1), C op de hoepel (4)','Speel bovenhands; D houdt de hoepel vast','Na 5 pogingen door naar een vrij onderdeel','Gooi op. A mikt op de korf (2), C op de emmer (5)','D staat op de kast en vangt de bal in de emmer','Weer door naar een vrij onderdeel','Gooi op. A staat bij de trapeze (3), C bij het net (6)','Over de stok, en over het net in de ballenwagen','Na elke 5 pogingen wisselen']},
// Onderarms met 2-tallen: er stond een net tussen de spelers; over het net gooien is pas de moeilijkere variant
'019634e5-7951-7817-aca9-99d068dcb1cc':{net:false,bk:'high',
 p:[['A','a',[.3,.5]],['B','b',[.7,.5]]],
 b:['A','B',[.7,.36],'A',[.3,.36],'B'],
 cap:['A gooit de bal onderarms hoog naar B','B speelt hem onderarms voor zichzelf omhoog','En daarna terug naar A','A speelt hem voor zichzelf omhoog','En terug naar B','Lukt het vaak? Stapje verder. Lukt het niet? Stapje terug']},
// Challenge Haak: de bal voor rijtje 2 kwam van A in plaats van van de trainer
'019634e5-7951-7817-aca9-99d069987bc2':{bk:'throw',o:[['kar',.64,.68]],
 p:[['T','t',[.62,.46]],['A','a',[[.1,.3],[.28,.32],[.28,.32],[.58,.72],[.02,.86],[.02,.86]]],['B','a',[[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.28,.68]]],['C','a',[[.02,.3],[.02,.3],[.02,.3],[.02,.3],[.1,.3],[.1,.3]]]],
 b:['T','A',[.28,.2],'A','T','B'],
 cap:['De trainer gooit een bal over het net naar rijtje 1','Challenge (bal op je voet laten stuiten), dan onderhands','A vangt de bal en legt hem in de kar','A sluit aan in het andere rijtje','De trainer gooit nu naar rijtje 2','Hoog tempo: steeds om de beurt rijtje 1 en 2']},
// Door het poortje: A nam de bal mee terug in plaats van hem in de bak te leggen; de worp naar de andere kant ontbrak
'019634e5-7951-7817-aca9-99d06a71aa64':{bk:'bounce',o:[['kar',.66,.68],['pylon',.06,.3],['pylon',.06,.7]],
 p:[['T','t',[.62,.46]],['A','a',[[.1,.3],[.32,.3],[.18,.36],[.6,.72],[.1,.3],[.1,.3]]],['B','a',[[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.32,.7]]]],
 b:['T',[.31,.31],'A','A','T',[.31,.71]],
 cap:['De trainer gooit de bal over het net; A rent het veld in','De bal stuit door het poortje; A vangt hem snel op','A legt de bal in de bak','Terug naar de pylon met de kortste rij','De trainer gooit nu naar de andere kant; B rent','Steeds afwisselend links en rechts']},
// Raak serveren: er lag maar op één veld materiaal en er werd maar van één kant geserveerd
'019634e5-7951-7817-aca9-99d06c3a009e':{bk:'throw',
 o:[['mat',.64,.24],['hoepel',.74,.64],['korf',.88,.36],['vak',.64,.4,'1',.05,.1],['vak',.74,.8,'2',.05,.1],['vak',.88,.56,'3',.05,.1],
  ['mat',.36,.72],['hoepel',.26,.3],['korf',.12,.56],['vak',.36,.88,'1',.05,.1],['vak',.26,.46,'2',.05,.1],['vak',.12,.76,'3',.05,.1]],
 p:[['A','a',[-.04,.3]],['_a','a',[-.04,.75]],['B','b',[1.04,.7]],['_b','b',[1.04,.25]]],
 b:['A',[.74,.64],[.74,.64]],b2:['B','B',[.12,.56]],
 cap:['A serveert vanachter de lijn: hoepel = 2 punten','B serveert naar de andere kant: korf = 3 punten (mat = 1)','Doel: 18 punten verzamelen']},
// Opstaan en spelen: liggen, bal stuiten en opstaan waren niet te zien
'019634e5-7951-7817-aca9-99d06c3a7e3b':{net:false,bk:'throw',
 p:[['A','a',[[.22,.5],[.22,.5],[.28,.5],[.28,.5],[.22,.5]]],['B','a',[[.66,.5],[.66,.5],[.72,.5],[.72,.5],[.66,.5]]]],
 b:[[.28,.5],[.29,.28],[.293,.46],[.29,.2],'A'],b2:[[.72,.5],[.73,.28],[.733,.46],[.73,.2],'B'],
 cap:['Lig op je buik, armen voor je, en stuit de bal omhoog','Sta snel op, onder de bal','Speel de bal onderarms omhoog','Pak de bal en ga weer op je buik liggen','En nog een keer']},
// Wie is het snelst?: de trainer rolde een bal en iedereen startte bij hem; tekst: tweetal ligt op de buik en sprint op het sein naar de bal
'019634e5-7951-7817-aca9-99d06c759cbe':{net:false,bk:'roll',
 p:[['T','t',[.5,.06]],['A','a',[[.12,.22],[.12,.22],[.5,.26],[.73,.3]]],['B','b',[[.12,.4],[.12,.4],[.46,.38],[.68,.42]]],['C','a',[[.12,.64],[.12,.64],[.45,.68],[.68,.68]]],['D','b',[[.12,.82],[.12,.82],[.5,.78],[.73,.8]]]],
 b:[[.77,.31],[.77,.31],[.77,.31],'A'],b2:[[.77,.74],[.77,.74],[.77,.74],'D'],
 cap:['Beide spelers liggen op hun buik; de trainer geeft een sein','Sta snel op en ren naar de bal','Wie heeft als eerste de bal?','A en D waren het snelst']},
// Poort tikkertje: er was maar één tikker en het poortje ontbrak
'019634e5-7951-7817-aca9-99d06d4b2599':{net:false,
 p:[['Tik1','b',[[.12,.3],[.31,.46],[.2,.78],[.24,.84],[.4,.86]]],['Tik2','b',[[.9,.75],[.72,.6],[.7,.3],[.76,.16],[.9,.2]]],
  ['A','a',[[.28,.36],[.36,.5],[.36,.5],[.36,.5],[.2,.4]]],['C','a',[[.6,.18],[.56,.26],[.46,.5],[.26,.5],[.1,.6]]],
  ['D','a',[[.7,.8],[.6,.72],[.58,.36],[.62,.1],[.76,.06]]],['E','a',[[.2,.88],[.26,.9],[.1,.9],[.1,.86],[.26,.94]]],['F','a',[[.88,.4],[.92,.5],[.9,.6],[.86,.7],[.84,.8]]],['G','a',[[.5,.92],[.5,.86],[.56,.9],[.6,.8],[.66,.72]]]],
 cap:['Twee tikkers proberen iedereen te tikken','A is getikt: stilstaan met de voeten uit elkaar (poortje)','C duikt onder het poortje door','A is weer vrij','Wie getikt is, wacht tot iemand onderdoor duikt']},
// Watje blazen: het watje was niet te zien en ging niet vooruit
'019634e5-7951-7817-aca9-99d06e89c1a7':{net:false,
 mo:[['grootbal',[[.32,.2],[.32,.2],[.46,.2],[.46,.2],[.46,.2],[.62,.2]]],['grootbal',[[.32,.5],[.32,.5],[.42,.5],[.42,.5],[.42,.5],[.52,.5]]],['grootbal',[[.32,.8],[.32,.8],[.44,.8],[.44,.8],[.44,.8],[.57,.8]]]],
 p:[['A','a',[[.1,.2],[.27,.2],[.27,.2],[.09,.2],[.02,.3],[.02,.3]]],['B','a',[[.03,.2],[.03,.2],[.03,.2],[.03,.2],[.41,.2],[.41,.2]]],
  ['C','b',[[.1,.5],[.27,.5],[.27,.5],[.09,.5],[.02,.6],[.02,.6]]],['D','b',[[.03,.5],[.03,.5],[.03,.5],[.03,.5],[.37,.5],[.37,.5]]],
  ['E','w',[[.1,.8],[.27,.8],[.27,.8],[.09,.8],[.02,.9],[.02,.9]]],['F','w',[[.03,.8],[.03,.8],[.03,.8],[.03,.8],[.39,.8],[.39,.8]]]],
 cap:['De eerste rent naar het watje en gaat snel liggen','Blaas één keer: het watje gaat vooruit','Sta snel op, ren terug en tik de volgende aan','De volgende rent naar het watje en gaat liggen','Weer één keer blazen','Welk watje is als eerste aan de overzijde?']},
// Wie duikt het verst?: alleen heen en weer lopen; de 3 passen, de duik en het verschil in afstand waren niet te zien
'019634e5-7951-7817-aca9-99d06f54c02b':{net:false,
 p:[['A','a',[[.15,0],[.15,.3],[.15,.52],[.15,.52],[.15,1]]],['B','a',[[.38,0],[.38,.34],[.38,.66],[.38,.66],[.38,1]]],['C','a',[[.62,0],[.62,.28],[.62,.46],[.62,.46],[.62,1]]],['D','a',[[.85,0],[.85,.32],[.85,.58],[.85,.58],[.85,1]]]],
 cap:['Start op de zijlijn en neem maximaal 3 passen','En duik','Wie komt het verst? Herhaal dit 3 keer','Variant: in zo min mogelijk duiken naar de overzijde','Ook de variant doe je 3 keer']},
// De omgedraaide Pylon: B ving de bal niet (de bal lag in vak 4, B stond ergens anders) en de pylonen ontbraken
'01965ca3-e34a-7ac8-b61c-22d1b11c974d':{bk:'throw',o:[['vak',.62,.28,'1',.22,.46],['vak',.62,.72,'2',.22,.46],['vak',.86,.28,'3',.22,.46],['vak',.86,.72,'4',.22,.46]],
 mo:[['pylon',[[.235,.57],[.235,.57],[.685,.37],[.685,.72]]],['pylon',[[.685,.37],[.885,.83],[.235,.57],[.235,.57]]]],
 p:[['A','a',[[.2,.5],[.2,.5],[.65,.3],[.65,.65]]],['B','b',[[.65,.3],[.85,.76],[.2,.5],[.2,.5]]]],
 b:['A','B','B','A'],
 cap:['A serveert onderhands in een leeg vak; B vangt met de pylon','A loopt snel onder het net door en kiest een vak','Nu serveert B in een leeg vak en vangt A met de pylon','Gelukt? Juichen: een punt! Wissel na 1 minuut van tweetal']},
// Traag-snel: bal ophalen, achteraan aansluiten en het volgende tweetal waren niet te zien
'01965ca5-b3f8-7438-af59-647408fa3e13':{bk:'high',o:[['mat',.64,.28],['mat',.64,.72],['mat',.86,.28],['mat',.86,.72]],
 p:[['T','t',[.75,.68]],['A','a',[[.24,.42],[.24,.42],[.24,.42],[.24,.42],[.8,.18],[.05,.1]]],['B','a',[[.38,.6],[.38,.6],[.38,.6],[.38,.6],[.92,.4],[.05,.26]]],['C','w',[[.05,.44],[.05,.44],[.05,.44],[.05,.44],[.24,.42],[.24,.42]]],['D','w',[[.05,.62],[.05,.62],[.05,.62],[.05,.62],[.38,.6],[.38,.6]]]],
 b:['T','A',[.37,.53],[.86,.28],'B','B'],
 cap:['De trainer slaat de bal langzaam (hoog) of snel (strak)','A vangt en geeft een bounce set-up aan B','B mikt de bal over het net op een mat','Op de mat = 1 punt. Haal samen de bal op','En sluit weer achteraan aan','Het volgende tweetal staat klaar']},
// Voor – tijdens – na (pass): de nieuwe A uit de rij bleef staan
'01965cae-d5fb-7c69-bcb8-3c68af891cf0':{bk:'throw',o:[['pylon',.22,.74],['kar',.9,.84]],
 p:[['T','t',[.62,.18]],['A','a',[[.2,.4],[.2,.4],[.2,.4],[.22,.72],[.38,.5],[.42,.58]]],['B','a',[[.42,.58],[.42,.58],[.42,.58],[.45,.62],[.45,.62],[.75,.44]]],['C','a',[[.75,.44],[.75,.44],[.75,.44],[.75,.44],[.75,.42],[.88,.78]]],['D','a',[[.05,.4],[.05,.4],[.05,.4],[.05,.4],[.05,.4],[.2,.4]]]],
 b:['T','A','B',[.42,.5],'C','C'],
 cap:['De trainer gooit de bal in','A vangt zonder stuit en speelt naar B bij het net','B stuit de bal omhoog; A loopt om de pylon','A pusht de bal vanuit de stuit over het net; C vangt','C legt de bal in de kar. Doordraaien: A→B, B→C, C→rij','D uit de rij is de nieuwe A']},
// In het vak (kort-diep): de gooier en de verdediger liepen dwars door elkaar heen
'01966696-e277-7cd7-af5b-70b4ee8e4fc8':{bk:'throw',o:[['vak',.62,.28,'1',.22,.46],['vak',.86,.28,'2',.22,.46],['vak',.62,.72,'3',.22,.46],['vak',.86,.72,'4',.22,.46]],
 p:[['A','a',[[.2,.3],[.2,.3],[.66,.12]]],['_11','a',[.1,.3]],['C','a',[.2,.7]],['_12','a',[.1,.7]],['V1','b',[[.64,.3],[.82,.27],[.04,.4]]],['V2','b',[.7,.7]]],
 b:['A','V1','V1'],
 cap:['A gooit onderhands naar een vak waar geen verdediger staat','V1 vangt en sluit aan; A gaat onder het net door','Elke verdediger heeft twee vakken: een kort en een diep']},
// Bounce Volley: alleen een bal heen en weer; vangen, opstuiten, aanvallen en de wissel van tweetallen ontbraken
'01965ca3-e34a-7ac8-b61c-22d1b035bac7':{bk:'throw',
 p:[['A','a',[[.18,.32],[.18,.32],[.18,.32],[.18,.32],[.18,.32],[.18,.32],[-.05,.7]]],['B','a',[[.28,.68],[.28,.68],[.36,.58],[.28,.68],[.28,.68],[.28,.68],[-.05,.9]]],
  ['C','b',[[.72,.32],[.72,.32],[.72,.32],[.72,.32],[.64,.42],[.64,.42],[1.05,.1]]],['D','b',[[.82,.68],[.82,.68],[.82,.68],[.82,.68],[.82,.68],[.82,.68],[1.05,.3]]],
  ['E','w',[[-.05,.1],[-.05,.1],[-.05,.1],[-.05,.1],[-.05,.1],[-.05,.1],[.18,.32]]],['F','w',[[-.05,.3],[-.05,.3],[-.05,.3],[-.05,.3],[-.05,.3],[-.05,.3],[.28,.68]]],
  ['G','w',[[1.05,.7],[1.05,.7],[1.05,.7],[1.05,.7],[1.05,.7],[1.05,.7],[.82,.68]]],['H','w',[[1.05,.9],[1.05,.9],[1.05,.9],[1.05,.9],[1.05,.9],[1.05,.9],[.72,.32]]]],
 b:['C','A',[.38,.52],'D',[.62,.46],[.3,.48],'F'],
 cap:['C gooit de bal in; A roept "ik" en vangt','A stuit de bal omhoog voor B','B valt aan over het net; D vangt','D stuit de bal omhoog voor C','C valt aan en scoort: de rally is klaar','De tweetallen die wachtten komen in het veld','Wissel steeds van tweetal en tegenstander']},
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// l2b – level 2, indexen 50 t/m 95.
// LET OP: vier draaiboeken gebruiken b3/b4 (derde en vierde bal: "iedereen heeft een bal"). Daarvoor moet in minis-script.js
// [s.b,s.b2].filter(Boolean) worden [s.b,s.b2,s.b3,s.b4].filter(Boolean). Zonder die regel werken ze ook, maar ziet men 2 ballen.
addMiniScripts({
// Duikbal: bank en derde team ontbraken, bal kwam nooit op de mat
'01965c48-6246-7a65-92a5-8b0eb168544d':{net:false,bk:'throw',o:[['dikkemat',.06,.5],['dikkemat',.94,.5],['bank',.5,1.14]],
 p:[['A1','a',[[.2,.25],[.25,.25],[.3,.25],[.44,1.1],[.44,1.1]]],['A2','a',[[.25,.75],[.6,.88],[.93,.58],[.5,1.1],[.5,1.1]]],['A3','a',[[.42,.4],[.62,.3],[.66,.3],[.56,1.1],[.56,1.1]]],
  ['B1','b',[.8,.2]],['B2','b',[.72,.6]],['B3','b',[.56,.55]],
  ['C1','w',[[.44,1.1],[.44,1.1],[.44,1.1],[.2,.25],[.2,.25]]],['C2','w',[[.5,1.1],[.5,1.1],[.5,1.1],[.25,.75],[.25,.75]]],['C3','w',[[.56,1.1],[.56,1.1],[.56,1.1],[.42,.4],[.42,.4]]]],
 b:['A1','A3','A2','C1','C1'],
 cap:['Team A gooit over, team C zit op de bank','A2 vangt de bal op de mat van de tegenstander: punt!','Team A gaat op de bank, team C neemt hun plek over','Snel weer door: nu C tegen B','Welk team zit er na 8 minuten op de bank?']},
// Dribbel tikspel: niemand had een bal en de tikker wisselde niet
'01965c3f-33e1-711b-8246-2ab1e1c83cdb':{net:false,bk:'bounce',
 p:[['X','b',[[.12,.6],[.3,.45],[.5,.3],[.3,.2]]],['A','a',[[.4,.35],[.52,.25],[.55,.25],[.72,.6]]],['B','a',[[.7,.8],[.6,.85],[.68,.8],[.78,.68]]],['C','a',[[.85,.2],[.88,.35],[.82,.25],[.9,.15]]]],
 b:['X','X','X','X'],b2:['A','A','A','A'],b3:['B','B','B','B'],b4:['C','C','C','C'],
 cap:['Iedereen dribbelt met een bal; X is de tikker','X tikt A','Nu is A de nieuwe tikker en jaagt op B','Alleen rennen als je dribbelt; blijf binnen de lijnen']},
// Slingertikkertje: de slinger was niet te zien
'01965c3f-33e1-711b-8246-2ab1e2415725':{net:false,
 p:[['X','b',[[.1,.55],[.25,.38],[.44,.72],[.64,.38],[.76,.72]]],['A','a',[[.28,.3],[.3,.38],[.49,.72],[.69,.38],[.81,.72]]],['B','a',[[.6,.8],[.58,.85],[.54,.72],[.74,.38],[.5,.35]]],['C','a',[[.75,.15],[.85,.25],[.82,.3],[.79,.38],[.55,.35]]],
  ['D','a',[[.92,.7],[.9,.8],[.93,.7],[.92,.85],[.87,.75]]],['E','a',[[.45,.15],[.5,.2],[.4,.15],[.36,.2],[.45,.3]]]],
 cap:['X is de tikker en tikt A','A pakt de hand van X; samen tikken ze B','B hoort nu bij de slinger; ze tikken C','4 spelers? De slinger breekt in tweeën','Zo gaat het door tot iedereen is getikt']},
// Poorten tikkertje: poortje en bevrijden waren niet te zien
'01965c48-6245-7414-b2e9-22839865d913':{net:false,
 p:[['T','t',[.5,-.1]],['X','b',[[.12,.5],[.44,.42],[.62,.7],[.72,.72],[.78,.6]]],['A','a',[[.4,.35],[.5,.4],[.5,.4],[.5,.4],[.35,.2]]],['B','a',[[.2,.85],[.3,.8],[.42,.42],[.59,.42],[.55,.65]]],['C','a',[[.8,.7],[.78,.6],[.75,.85],[.85,.75],[.9,.5]]],['D','a',[[.8,.2],[.72,.2],[.75,.25],[.8,.2],[.7,.2]]]],
 cap:['De trainer wijst tikker X aan; X tikt A','A staat wijdbeens als poortje; B komt helpen','B duikt door het poortje','A is weer vrij en rent verder','Speel rondes van 1 minuut']},
// Lijn tikspel: spelers liepen dwars door het veld in plaats van over de lijnen
'01965c48-6246-7a65-92a5-8b0eb0a04d63':{o:[['vak',.31,.5,'',.004,1],['vak',.69,.5,'',.004,1]],
 p:[['X','b',[[.31,.8],[.31,0],[.64,0],[.31,0]]],['A','a',[[1,.5],[1,0],[.69,0],[.69,1]]],['B','a',[[0,.3],[0,1],[.31,1],[.64,1]]],['C','a',[[1,1],[1,.7],[1,.45],[1,.7]]]],
 cap:['Iedereen loopt alleen over de lijnen; X is de tikker','X tikt A','Nu is A de tikker en jaagt op B','Let op: loop niet met je hoofd tegen het net']},
// Reuzen jagerbal: kleine bal, geen start op de achterlijn, bal kwam nooit in het doel
'01965c4a-22cf-7f8b-a3e3-a5abfbfcf039':{net:false,o:[['doel',.03,.5],['doel',.97,.5]],
 mo:[['grootbal',[[.5,.5],[.5,.5],[.7,.72],[.97,.5]]]],
 p:[['T','t',[.5,-.1]],['_1','a',[[0,.12],[.34,.2],[.42,.2],[.5,.25]]],['A1','a',[[0,.32],[.45,.5],[.5,.5],[.55,.5]]],['A2','a',[[0,.68],[.4,.8],[.65,.74],[.72,.68]]],['_2','a',[[0,.88],[.2,.6],[.25,.55],[.3,.5]]],
  ['_3','b',[[1,.12],[.7,.2],[.72,.25],[.72,.25]]],['_4','b',[[1,.32],[.57,.35],[.62,.45],[.65,.4]]],['_5','b',[[1,.68],[.72,.95],[.78,.92],[.82,.8]]],['_6','b',[[1,.88],[.85,.35],[.86,.38],[.9,.3]]]],
 cap:['Startsignaal! De teams rennen vanaf de achterlijn het veld in','Sla de bal met je armen; niet vastpakken of schoppen','Sla hem in het doel van de tegenpartij','Speel 8 minuten']},
// Zijwaarts en overgooien: tweetallen bleven op hun plek staan
'01965c51-79c3-73ec-b1c3-8961570bca88':{net:false,bk:'throw',
 p:[['A','a',[[.02,.1],[.34,.1],[.67,.1],[.98,.1],[.98,-.1],[.02,-.1]]],['B','a',[[.02,.4],[.34,.4],[.67,.4],[.98,.4],[1.05,-.1],[.1,-.1]]],['C','b',[[.02,.62],[.34,.62],[.67,.62],[.98,.62],[1.05,1.12],[.1,1.12]]],['D','b',[[.02,.92],[.34,.92],[.67,.92],[.98,.92],[.98,1.12],[.02,1.12]]]],
 b:['A','B','A','B','B','B'],b2:['D','C','D','C','C','C'],
 cap:['Gooi over terwijl je allebei zijwaarts beweegt','Blijf in beweging en houd het tempo hoog','Ga door tot de andere achterlijn','Loop dan om het veld heen','Terug naar het begin. Doe dit 4 keer','Daarna 4 keer met stuiterend overgooien']},
// Vuistbal: de bal ging nooit in het doel
'01965c53-4d60-7042-8f76-e243c2fe9259':{net:false,bk:'roll',o:[['pylon',.02,.35],['pylon',.02,.65],['pylon',.98,.35],['pylon',.98,.65]],
 p:[['A1','a',[.35,.35]],['A2','a',[[.5,.75],[.62,.7],[.68,.65]]],['_7','a',[.2,.7]],['_8','a',[.12,.4]],['_9','b',[[.55,.3],[.55,.45],[.58,.5]]],['_10','b',[[.7,.8],[.72,.88],[.74,.85]]],['_11','b',[[.75,.25],[.78,.3],[.8,.3]]],['_12','b',[[.88,.4],[.88,.4],[.92,.38]]]],
 b:['A1','A2',[1,.52]],
 cap:['Sla tegen de bal, richting het doel van de tegenstander','Sla hem tussen de pylonen door: punt!','Welk team heeft na 8 minuten de meeste punten?']},
// Esta-doorgeef-fette: spelers liepen dwars door elkaar en team 2 had geen bal
'01965c5a-ae7f-7a6d-b3b6-3e4cfe6dbbf4':{T:11,
 mo:[['bal',[[.15,.29],[.25,.29],[.35,.29],[.45,.29],[.55,.29]]],['bal',[[.15,.69],[.15,.69],[.25,.69],[.35,.69],[.45,.69]]]],
 p:[['A','a',[[.15,.35],[.25,.1],[.42,.1],[.45,.35],[.45,.35]]],['B','a',[[.25,.35],[.25,.35],[.35,.1],[.52,.1],[.55,.35]]],['C','a',[[.35,.35],[.35,.35],[.35,.35],[.4,.1],[.62,.1]]],
  ['D','b',[[.15,.75],[.15,.75],[.25,.99],[.42,.99],[.45,.75]]],['E','b',[[.25,.75],[.25,.75],[.25,.75],[.35,.99],[.52,.99]]],['F','b',[[.35,.75],[.35,.75],[.35,.75],[.35,.75],[.4,.99]]]],
 cap:['Rug naar het net: geef de bal boven je hoofd naar achteren','Doorgegeven? Dan sluit je achteraan weer aan','Zo schuift het team op naar de overkant','Valt de bal? Dan begint het team opnieuw','Het team dat als eerste aan de overkant is, wint']},
// Hoepelestafette: losse lopers in plaats van tweetallen samen in een hoepel
'01965c5a-ae7f-7a6d-b3b6-3e4cfe780988':{
 mo:[.14,.38,.62,.86].map((v,i)=>['hoepel',[[.05,v],[[.5,.42,.46,.38][i],v],[.95,v],[[.45,.55,.5,.6][i],v],[.05,v]]]),
 p:[['T','t',[.44,-.1]]].concat(...[.14,.38,.62,.86].map((v,i)=>[-1,1].map(s=>['_h'+i+(s+1),i%2?'b':'a',[.05,[.5,.42,.46,.38][i],.95,[.45,.55,.5,.6][i],.05].map(u=>[u+s*.027,v])]))),
 cap:['Startsignaal: met z\'n tweeën in één hoepel naar de overkant','Ronde 1: je mag de hoepel vasthouden','Ronde 2: de hoepel niet met je handen vasthouden','Ronde 3: zijwaarts verplaatsen','Wie is als eerste terug? Speel meerdere rondes']},
// Doorgeven: stond als overrollen op afstand; boven en onder was niet te zien
'01965c5c-74e0-7f80-b7d2-b00b95a61689':{net:false,bk:'throw',
 p:[['A','a',[.43,.3]],['B','a',[.57,.3]],['C','b',[.43,.75]],['D','b',[.57,.75]]],
 b:['A','B','A'],b2:['C','D','C'],
 cap:['Rug naar elkaar: geef de bal over je hoofd door','Terug: tussen de benen door geven of rollen','Boven en onder om en om. Sta niet te dicht op elkaar']},
// Hoofd, schouders .. BAL: niemand pakte de bal
'01965c7f-4622-72a6-9c6d-a207f412c309':{net:false,bk:'roll',
 p:[['T','t',[.5,-.1]],['A','a',[[.38,.3],[.38,.3],[.46,.3],[.38,.3],[.38,.3],[.38,.3]]],['B','b',[[.62,.3],[.62,.3],[.56,.3],[.62,.3],[.72,.54],[.62,.78]]],['C','a',[[.38,.78],[.38,.78],[.44,.78],[.38,.78],[.38,.78],[.38,.78]]],['D','b',[[.62,.78],[.62,.78],[.54,.78],[.62,.78],[.58,.54],[.62,.3]]]],
 b:[[.5,.3],[.5,.3],'A',[.5,.3],[.5,.3],[.5,.3]],b2:[[.5,.78],[.5,.78],'D',[.5,.78],[.5,.78],[.5,.78]],
 cap:['De trainer roept "hoofd!", "knie!": tik het bij jezelf aan','"BAL!" Pak de bal eerder dan je tegenstander: punt','Leg de bal terug','Wissel van tegenstander','B speelt nu tegen C, D tegen A','De trainer roept weer lichaamsdelen']},
// Duwen en trekken: tweetallen stonden meters uit elkaar en er ging niemand over de lijn
'01965c8a-3d71-7646-b67f-39c2032b19e5':{net:false,
 p:[['A','a',[[.472,.3],[.45,.3],[.56,.3]]],['B','b',[[.528,.3],[.506,.3],[.616,.3]]],['C','a',[[.472,.75],[.49,.75],[.38,.75]]],['D','b',[[.528,.75],[.546,.75],[.436,.75]]]],
 cap:['Pak elkaar vast bij de onderarmen en sta breed','Duw of trek de ander over de lijn','A is over de lijn getrokken, D over de lijn geduwd']},
// Twee tegen twee vak opschuif: stuiten naar de medespeler en het doordraaien ontbraken
'01965c91-9816-7489-9cc0-841855ee7986':{bk:'bounce',o:[['pylon',.02,.04],['pylon',.02,.5],['pylon',.02,.96],['pylon',.98,.04],['pylon',.98,.5],['pylon',.98,.96],['vak',.31,.5,'',.004,1],['vak',.69,.5,'',.004,1]],
 p:[['A','a',[.29,.28]],['B','a',[[.29,.75],[.29,.75],[.29,.75],[.29,.75],[.71,.28]]],['D','b',[[.71,.28],[.71,.28],[.66,.32],[.66,.32],[.74,.75]]],['C','b',[[.74,.75],[.84,.72],[.84,.72],[.84,.72],[.29,.75]]]],
 b:['B',[.81,.66],'D',[.14,.5],[.14,.5]],
 cap:['B gooit de bal onderhands in vanaf de 2-meterlijn','Waar hij landt start de rally: C stuit de bal naar D','D speelt hem direct over het net','Doordraaien: A blijft staan, C → B → D → C','Daarna een nieuwe rally, 2 tegen 2']},
// Duo estafette: losse lopers zonder bal in plaats van duo's rug aan rug
'0196669e-3b08-7672-822c-d03d92dab6c2':{net:false,bk:'roll',
 p:[['T','t',[.5,-.1]],['A','a',[[.04,.2],[.5,.2],[.96,.2],[.45,.2],[.04,.2]]],['B','a',[[.04,.4],[.5,.4],[.96,.4],[.45,.4],[.04,.4]]],['C','b',[[.04,.65],[.42,.65],[.96,.65],[.55,.65],[.04,.65]]],['D','b',[[.04,.85],[.42,.85],[.96,.85],[.55,.85],[.04,.85]]]],
 b:[.04,.5,.96,.45,.04].map(u=>[u,.29]),b2:[.04,.42,.96,.55,.04].map(u=>[u,.74]),
 cap:['Rug aan rug met de bal ertussen; de trainer geeft het teken','Ga samen zijwaarts naar de overkant','En weer terug','De bal mag niet vallen','Welk duo is als eerste terug?']},
// 1 tegen 1 in tweeën: de twee balcontacten waren niet te zien
'01965c93-6538-7e0b-a076-c329faa5927e':{bk:'bounce',o:[['pylon',0,0],['pylon',0,.5],['pylon',0,1],['pylon',.25,.5],['pylon',.75,.5],['pylon',1,0],['pylon',1,.5],['pylon',1,1]],
 p:[['A','a',[.25,.3]],['B','b',[.75,.3]],['C','a',[.25,.82]],['D','b',[.75,.82]]],
 b:['A',[.32,.16],'B',[.68,.16],'A'],b2:['C',[.32,.68],'D',[.68,.68],'C'],
 cap:['Contact 1: A stuit de bal voor zichzelf omhoog','Contact 2: A speelt hem over het net','Ook B stuit de bal eerst voor zichzelf omhoog','En speelt hem daarna over het net','Bal op de grond? Start daar opnieuw. Speel 2 minuten']},
// Actie circuit 2: er stonden 4 onderdelen, zonder gymbal en keeper
'01965c9a-b9b3-739e-b4e7-baeac87ff0cd':{bk:'throw',T:12,o:[['vak',.02,.08,'1',.05,.12],['vak',.25,.8,'2',.05,.12],['vak',.6,.08,'3',.05,.12],['doel',.97,.28]],
 mo:[['grootbal',[[.22,.28]]]],
 p:[['T','t',[.22,.09]],['A','a',[[.07,.28],[.36,.28],[.36,.28],[.36,.28],[-.05,.5]]],['B','a',[[-.05,.28],[-.05,.28],[-.05,.28],[-.05,.28],[.07,.28]]],['C','a',[.36,.85]],['D','a',[.66,.85]],
  ['K','b',[[.91,.22],[.91,.22],[.91,.22],[.91,.17],[.72,.14]]],['E','a',[[.72,.33],[.72,.33],[.72,.33],[.72,.33],[.91,.33]]],['F','a',[.62,.45]]],
 b:['C','C','D','C','C'],b2:['E','E','E',[.97,.32],[.97,.32]],
 cap:['Onderdeel 1: duik over de gymbal; de trainer houdt hem vast','Onderdeel 2: C gooit de bal over het net naar D','D doet een truc. Onderdeel 3: E smasht op het doel','Gescoord? Dan wisselt E met keeper K','Iedereen is steeds met een onderdeel bezig']},
// Pakjes aantikken: er werd tegen een muur gesmasht; net, pakjes en mat stonden verkeerd
'0196c880-306a-742d-874e-afc0a401b8e2':{bk:'throw',T:14,o:[['muur',1.09,.5],['koord',.98,.1],['dikkemat',1.0,.72]],
 p:[['A','a',[[.3,.5],[.3,.5],[.3,.5],[.93,.3],[.97,.12],[1.06,.4],[1.0,.72]]],['B','a',[[.7,.5],[.7,.5],[.7,.5],[.84,.45],[.84,.45],[.84,.45],[.84,.45]]]],
 b:['A','B','A',[.33,.46],[.33,.46],[.33,.46],[.33,.46]],
 cap:['A valt aan over het net, B vangt','B valt terug aan. Doe dit samen 10 keer','Daarna rennen jullie naar het wandrek','A springt en tikt een hangend pakje aan','A klimt door het wandrek','En landt op de dikke mat','Wissel van rol. Hoeveel rondes halen jullie?']},
// Pepernoten estafette 2: geen duo's, geen bakjes en geen heen en weer lopen
'0196c877-062d-7c70-a042-663a9e4f1f31':{net:false,
 o:[...[.2,.35,.5,.65,.8].map(u=>['pylon',u,.22]),...[.27,.42,.58,.73].map(u=>['pylon',u,.5]),...[.2,.35,.5,.65,.8].map(u=>['pylon',u,.78]),['kar',.02,.08],['kar',.98,.08],['kar',.02,.92],['kar',.98,.92]],
 p:[['_13','a',[[.03,.26],[.2,.28],[.03,.26],[.27,.56],[.03,.26]]],['_14','a',[[.08,.12],[.35,.16],[.08,.12],[.5,.16],[.08,.12]]],
  ['_15','b',[[.97,.26],[.8,.28],[.97,.26],[.73,.56],[.97,.26]]],['_16','b',[[.92,.12],[.65,.28],[.92,.12],[.58,.44],[.92,.12]]],
  ['_17','w',[[.03,.76],[.2,.72],[.03,.76],[.27,.44],[.03,.76]]],['_18','w',[[.08,.9],[.35,.84],[.08,.9],[.5,.84],[.08,.9]]],
  ['_19','s',[[.97,.76],[.8,.72],[.97,.76],[.73,.44],[.97,.76]]],['_20','s',[[.92,.9],[.65,.72],[.92,.9],[.58,.56],[.92,.9]]]],
 cap:['Elk duo rent naar de hoedjes; in elk hoedje 3 pepernoten','Breng één pepernoot naar je eigen bakje','Haal daarna een nieuwe','Neem per keer maar één pepernoot mee','Welk duo heeft de meeste pepernoten?']},
// Jacht op de muis: gewoon tikkertje, zonder hond met tennisbal en zonder katten met een eigen pylon
'm1':{net:false,bk:'roll',o:[['pylon',.1,.15],['pylon',.9,.85]],
 p:[['Muis','a',[[.5,.45],[.56,.4],[.62,.5],[.62,.55],[.55,.55]]],['Hond','s',[[.42,.65],[.47,.42],[.5,.45],[.5,.45],[.45,.6]]],['Kat1','b',[[.2,.3],[.4,.38],[.15,.2],[.15,.2],[.15,.2]]],['Kat2','b',[[.85,.75],[.8,.8],[.78,.75],[.67,.58],[.86,.82]]]],
 b:['Hond','Hond','Hond','Hond','Hond'],
 cap:['Kat 1 wil de staart van de muis; de hond beschermt de muis','Getikt met de tennisbal? Kat 1 doet een opdracht bij de pylon','Kat 2 pakt de staart van de muis','En brengt hem naar de eigen pylon','Staart bij een pylon? Dan wisselen de rollen']},
// WC-tikkertje: wc worden en bevrijden waren niet te zien; trainer ontbrak
'm4':{net:false,
 p:[['T','t',[.5,-.1]],['X','b',[[.12,.5],[.44,.42],[.62,.7],[.72,.72],[.78,.6]]],['A','a',[[.4,.35],[.5,.4],[.5,.4],[.5,.4],[.35,.2]]],['B','a',[[.2,.85],[.3,.8],[.46,.48],[.46,.48],[.45,.75]]],['C','a',[[.8,.7],[.78,.6],[.75,.85],[.85,.75],[.9,.5]]],['D','a',[[.8,.2],[.72,.2],[.75,.25],[.8,.2],[.7,.2]]]],
 cap:['De trainer wijst tikker X aan; X tikt A','A zit op één knie met een arm omhoog: een wc','B gaat op de knie zitten en trekt aan de arm: doortrekken!','A is weer vrij','Lukt het de tikkers om van iedereen een wc te maken?']},
// Knakworst-tikkertje: KNAK en WORST waren niet te zien
'm5':{net:false,
 p:[['X','b',[[.12,.5],[.44,.42],[.62,.7],[.72,.72],[.78,.6]]],['A','a',[[.4,.35],[.5,.4],[.5,.4],[.5,.4],[.35,.55]]],['B','a',[[.2,.85],[.3,.8],[.45,.45],[.3,.75],[.2,.7]]],['C','a',[[.8,.2],[.72,.2],[.7,.2],[.55,.38],[.65,.25]]],['D','a',[[.8,.7],[.78,.6],[.75,.85],[.85,.75],[.9,.5]]]],
 cap:['X tikt A','A staat met beide armen omhoog; B duwt één arm omlaag: KNAK!','C duwt de tweede arm omlaag: WORST!','A is weer vrij','Na twee minuten wissel je van tikkers']},
// Memory-estafette: geen kaartjes, geen ballen, 3 rijen in plaats van 2 teams
'm11':{net:false,bk:'bounce',o:[].concat(...[.25,.75].map(v=>[].concat(...[.8,.87,.94].map(u=>[['vak',u,v-.09,'',.035,.12],['vak',u,v+.09,'',.035,.12]])))),
 p:[['A1','a',[[-.03,.25],[.75,.25],[.75,.25],[-.03,.36],[-.08,.4]]],['A2','a',[[-.1,.25],[-.1,.25],[-.1,.25],[-.04,.22],[.75,.25]]],['B1','b',[[-.03,.75],[.75,.75],[.75,.75],[-.03,.86],[-.08,.9]]],['B2','b',[[-.1,.75],[-.1,.75],[-.1,.75],[-.04,.72],[.75,.75]]]],
 b:['A1','A1','A1','A1','A1'],b2:['B1','B1','B1','B1','B1'],b3:['A2','A2','A2','A2','A2'],b4:['B2','B2','B2','B2','B2'],
 cap:['De eerste speler dribbelt naar de memorykaartjes','Draai er twee om. Gelijk? Dan blijven ze open liggen','Dribbel terug en tik de volgende aan','De volgende dribbelt naar de kaartjes','Welk team heeft als eerste alle paren?']},
// Banken-teambal: twee teams met één bal in plaats van drie teams met elk een bal; bank werd niet geraakt
'm16':{net:false,bk:'bounce',o:[['bank',.5,.05],['bank',.12,.95],['bank',.88,.95]],
 p:[['A1','a',[.3,.62]],['A2','a',[[.42,.8],[.62,.62],[.66,.66],[.66,.66]]],['A3','a',[.12,.78]],['B1','b',[.8,.5]],['B2','b',[[.62,.85],[.62,.88],[.62,.88],[.62,.88]]],['B3','b',[[.92,.78],[.94,.78],[.92,.78],[.92,.78]]],['C1','w',[.36,.25]],['C2','w',[.62,.25]],['C3','w',[.5,.2]]],
 b:['A1','A2',[.85,.92],'A2'],b2:['B1','B1','B1','B2'],b3:['C1','C1','C1','C2'],
 cap:['Elk team heeft een eigen bal en bank; A1 gooit naar A2','A2 laat de bal tegen de bank van team B stuiten: punt!','Verdedig je bank en speel samen','Welk team heeft als eerste 10 punten?']},
// Kegelen: spelers stonden voor/naast de pylonen op de lijn en er viel geen pylon om
'm18':{net:false,bk:'roll',o:[['pylon',.02,.3],['pylon',.02,.5],['pylon',.02,.7],['pylon',.98,.3],['pylon',.98,.7]],
 mo:[['pylon',[[.98,.5],[.98,.5],[1.05,.42],[1.05,.42]]]],
 p:[['A1','a',[.38,.56]],['A2','a',[[.25,.2],[.25,.28],[.25,.28],[.25,.28]]],['A3','a',[.25,.88]],['B1','b',[.65,.3]],['B2','b',[.75,.12]],['B3','b',[.75,.85]]],
 b:['A1',[.98,.53],[1.02,.53],[1.02,.53]],b2:['B1','B1','A2','A2'],
 cap:['A1 rolt de bal naar de pylonen achter team B','Raak: om! B1 rolt ook, A2 stopt de bal met de handen','Niet over de middenlijn en niet voor een pylon staan','Welk team rolt als eerste alle pylonen om?']},
// Handdoekbal 2 tegen 2: de handdoeken ontbraken
'm23':{bk:'throw',
 mo:[['koord',[[.25,.5],[.25,.5],[.25,.3],[.25,.3]]],['koord',[[.75,.35],[.72,.65],[.72,.65],[.76,.6]]]],
 p:[['A','a',[[.17,.5],[.17,.5],[.17,.3],[.17,.3]]],['B','a',[[.33,.5],[.33,.5],[.33,.3],[.33,.3]]],['C','b',[[.67,.35],[.64,.65],[.64,.65],[.68,.6]]],['D','b',[[.83,.35],[.8,.65],[.8,.65],[.84,.6]]]],
 b:[[.25,.47],[.72,.62],[.25,.27],[.85,.2]],
 cap:['A en B gooien de bal met de handdoek over het net','C en D lopen samen en vangen; ze gooien hem terug','A en B gooien naar een lege plek','Bal op de grond? Punt voor de tegenpartij']},
// Dobbelsteen: de dobbelsteen en de telling waren niet te zien
'm29':{net:false,bk:'throw',T:11,o:[['vak',.5,.5,'2',.05,.13]],
 p:[['A','a',[[.36,.5],[.43,.5],[.43,.5],[.43,.5],[.43,.5],[.43,.5]]],['B','a',[[.64,.5],[.64,.5],[.64,.5],[.64,.5],[.64,.5],[.64,.5]]],['C','a',[.22,.85]],['D','a',[.78,.85]]],
 b:['A','A',[.444,.2],'A',[.444,.2],'A'],b2:['B','B',[.654,.2],'B',[.654,.2],'B'],b3:['C','C',[.234,.55],'C',[.234,.55],'C'],b4:['D','D',[.794,.55],'D',[.794,.55],'D'],
 cap:['A gooit de dobbelsteen: 2 ogen','Iedereen speelt de bal onderarms omhoog: 1','De bal komt terug','Nog een keer omhoog: 2','En vangen','Gelukt? Hand omhoog. Dan gooit B de dobbelsteen']},
// Dode vis: de foute service en het gaan liggen ontbraken; F liep dwars door een tegenstander
'm33':{bk:'throw',
 p:[['A','a',[[.2,.35],[.2,.35],[.9,.1],[.9,.1],[.2,.35]]],['B','a',[.22,.75]],['C','b',[.7,.45]],['D','b',[.78,.8]]],
 b:['A',[.485,.42],[.47,.95],[.47,.95],[.47,.95]],b2:['B','B','B','A','A'],
 cap:['A serveert in het net: fout!','A gaat bij het andere team op de grond liggen: dode vis','B serveert naar A, die de bal liggend vangt','Gered! A mag terug naar het eigen veld','Liggen alle spelers van een team? Dan wint het andere team']},
// Flipperkast: stuiten, kast en drie aanrakingen waren niet te zien; spelers stonden op de kasten
'm42':{bk:'bounce',o:[['kast',.28,.5],['kast',.7,.55]],
 p:[['A','a',[.4,.25]],['_21','a',[.14,.3]],['_22','a',[.35,.8]],['C','b',[[.85,.45],[.83,.72],[.83,.72],[.83,.72],[.83,.72]]],['D','b',[.62,.25]],['_23','b',[.6,.85]]],
 b:['A',[.7,.55],'C','D',[.2,.75]],
 cap:['A gooit de bal over het net, hij stuitert op de kast','C vangt hem na één stuit','C gooit naar D, D vangt','D gooit terug over het net: gooien, vangen, gooien','Bal op de grond bij de tegenstander = punt']},
// Vakkenspel: vakken en cijfers ontbraken, iedereen rende door elkaar
'm51':{net:false,o:[['vak',.17,.16,'1',.24,.28],['vak',.5,.16,'2',.24,.28],['vak',.83,.16,'3',.24,.28],['vak',.17,.84,'4',.24,.28],['vak',.5,.84,'5',.24,.28],['vak',.83,.84,'6',.24,.28]],
 p:[['T','t',[.5,-.1]],['A','a',[[.4,.5],[.09,.8],[.09,.8],[.42,.78]]],['B','a',[[.46,.56],[.14,.95],[.14,.95],[.46,.95]]],['C','a',[[.52,.46],[.2,.95],[.2,.95],[.53,.95]]],['D','a',[[.58,.55],[.24,.8],[.24,.8],[.58,.78]]],['E','a',[[.65,.48],[.34,.7],[.58,-.1],[.58,-.1]]]],
 cap:['Iedereen start in het midden; de trainer roept "4!"','E komt als laatste aan: af, en wordt hulptrainer','E roept het volgende cijfer: "5!"','Speel door tot er één speler over is']},
// Parcours in tweetallen met een stok: niemand liep het parcours, stok en tweetallen ontbraken
'm53':{net:false,bk:'bounce',T:16,o:[['pylon',.1,.22],['pylon',.3,.22],['pylon',.5,.22],['pylon',.7,.22],['hoepel',.9,.8],['hoepel',.83,.8],['hoepel',.76,.8],['bank',.58,.8],['mat',.38,.8],['dikkemat',.18,.8]],
 mo:[['koord',[[.1,.02],[.3,.42],[.5,.02],[.7,.42],[.92,.8],[.67,.8],[.48,1.02],[.48,1.02]]],['koord',[[-.02,.5]]]],
 p:[['A','a',[[.02,.02],[.22,.42],[.42,.02],[.62,.42],[.84,.8],[.59,.8],[.3,.8],[-.06,.8]]],['B','a',[[.18,.02],[.38,.42],[.58,.02],[.78,.42],[1,.8],[.75,.8],[.46,.8],[.1,.8]]],['C','b',[-.09,.5]],['D','b',[.06,.5]]],
 b:['B','B','B','B',[.7,.18],[.7,.18],[.7,.18],[.7,.18]],
 cap:['A en B houden samen een stok vast; B stuitert een bal','Zo slalommen ze om de pylonen','De stok mag niet los','Eind slalom: leg de bal op de pylon','Zijwaarts door de hoepels','Over de bank; leg de stok neer en rol om de beurt','Om de beurt onder de dikke mat door kruipen','Pak de stok weer op en sluit aan; de volgende twee gaan']},
// Hoepelservice: kinderen stonden niet in hoepels, één hoepel lag op het net
'm55':{bk:'throw',o:[['vak',.21,.5,'',.004,1],['vak',.79,.5,'',.004,1],['hoepel',.1,.2],['hoepel',.1,.75],['hoepel',.35,.3],['hoepel',.35,.8],['hoepel',.92,.45],['hoepel',.62,.75],['hoepel',.65,.3]],
 mo:[['hoepel',[[.92,.12],[.92,.12],[.79,.15],[.79,.15],[.79,.15]]],['hoepel',[[.92,.85],[.92,.85],[.92,.85],[.92,.85],[.79,.8]]]],
 p:[['A','a',[.35,.3]],['B','a',[.35,.8]],['_24','a',[.1,.2]],['_25','a',[.1,.75]],['C','b',[[.92,.12],[.92,.12],[.79,.15],[.79,.15],[.65,.3]]],['D','b',[[.92,.85],[.92,.85],[.92,.85],[.92,.85],[.79,.8]]],['_26','b',[.92,.45]],['_27','b',[.62,.75]]],
 b:['A','C','C','C','C'],b2:['B','B','B','D','D'],
 cap:['A gooit onderhands over het net naar C in de hoepel','Gevangen in de hoepel? C brengt hem naar de 3-meterlijn','B gooit naar D: ook gevangen','D gaat naar de lijn; C gaat in een andere hoepel staan','Rol de bal terug; ga door tot alle hoepels bij de lijn zijn']},
// Watjes duiken: leek een balspel van 4 tegen 4; nu twee rijen die een watje vooruit blazen
'm58':{net:false,bk:'roll',T:12,o:[['vak',.08,.5,'',.004,1]],
 p:[['A1','a',[[.03,.3],[.24,.3],[.24,.12],[.24,.12],[.24,.12],[.24,.12]]],['A2','a',[[-.04,.3],[.03,.3],[.32,.3],[.54,.3],[.54,.12],[.54,.12]]],['A3','a',[[-.1,.3],[-.04,.3],[.03,.3],[.03,.3],[.62,.3],[.84,.3]]],
  ['B1','b',[[.03,.7],[.2,.7],[.2,.9],[.2,.9],[.2,.9],[.2,.9]]],['B2','b',[[-.04,.7],[.03,.7],[.26,.7],[.46,.7],[.46,.9],[.46,.9]]],['B3','b',[[-.1,.7],[-.04,.7],[.03,.7],[.03,.7],[.52,.7],[.76,.7]]]],
 b:[[.08,.3],[.38,.3],[.38,.3],[.68,.3],[.68,.3],[1.04,.3]],b2:[[.08,.7],[.32,.7],[.32,.7],[.58,.7],[.58,.7],[.9,.7]],
 cap:['Kind 1 duikt naar voren en blaast het watje vooruit','Aftikken: kind 2 gaat naar het watje','Duiken en verder blazen','Dan is kind 3 aan de beurt','Blaas het watje over de achterlijn','Het eerste team over de achterlijn wint de ronde']},
// Duiken en je eigen bal ophalen: rij stond niet achter de achterlijn, bal ophalen en terugbrengen ontbrak
'm60':{net:false,bk:'throw',T:12,o:[['kar',.03,.75]],
 p:[['T','t',[.06,.5]],['A','a',[[1.05,.3],[.68,.4],[.68,.4],[.5,.14],[.13,.45],[1.05,.7]]],['B','a',[[1.05,.5],[1.05,.5],[1.05,.5],[1.05,.5],[1.05,.3],[1.05,.3]]],['C','a',[[1.05,.7],[1.05,.7],[1.05,.7],[1.05,.7],[1.05,.5],[1.05,.5]]]],
 b:['T','A',[.46,.1],'A','A','T'],
 cap:['De trainer gooit de bal kort of ver; A duikt ernaar','A verdedigt de bal laag bij de grond en staat snel op','A haalt de eigen bal op','En brengt hem terug naar de trainer','A sluit achteraan aan in de rij','Nu is B aan de beurt']},
});
