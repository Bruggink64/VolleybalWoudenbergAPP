// minis-l2.js – eigen animaties voor mini-oefeningen van level 2 (28-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, zelf hooghouden,
// circuits, muuroefeningen alleen) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// ---------- aanvallen ----------
// Aanvallen vanaf de kast
'019634e5-793d-7613-951a-d149eecbf8f0':{bk:'throw',
 o:[['kast',.37,.5],['mat',.66,.25],['mat',.66,.75],['mat',.86,.25],['mat',.86,.75]],
 p:[['T','t',[.3,.64]],['A','a',[[.12,.5],[.34,.5],[.37,.5],[.37,.5],[.76,.5]]],['B','b',[[.76,.5],[.76,.5],[.76,.5],[.67,.29],[.2,.82]]],['C','a',[.06,.5]]],
 b:['A','T','A','B','B'],
 cap:['A geeft de bal aan de trainer en klimt op de kast','De trainer geeft de bal terug','Pijl-en-boog: push naar een mat; B vangt vóór de stuit','A gaat onder het net door en wordt de vanger','Daarna push je zelf vanaf 1 meter over het net op de mat']},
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
// Doelbal (twee doeltjes met keeper)
'019634e5-793d-7613-951a-d149eff6457b':{bk:'throw',o:[['doel',.97,.3],['doel',.97,.7]],
 p:[['T','t',[.4,.64]],['A','a',[[.15,.5],[.32,.5],[.32,.5],[.9,.3]]],['K','b',[[.9,.3],[.9,.3],[.9,.38],[.12,.78]]],['K2','b',[.9,.7]],['B','a',[[.05,.5],[.15,.5],[.15,.5],[.15,.5]]]],
 b:['T',[.34,.48],[.97,.24],[.97,.24]],
 cap:['De trainer bouncet de bal op','A valt aan (tip, push of smash) op een doeltje','Gescoord? Dan word jij keeper; de keeper sluit aan','Op de terugweg doe je een balbehendigheidsoefening']},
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
// Blok parcours
'019634e5-7950-7cfe-8161-87285a6a2185':{bk:'throw',
 o:[['koord',.25,.1],['koord',.25,.14],['pylon',.08,.32],['pylon',.16,.42],['pylon',.08,.52],['pylon',.16,.62]],
 p:[['T','t',[.55,.5]],['A','a',[[.3,.74],[.45,.5],[.45,.5],[.42,.12],[.12,.12],[.12,.68],[.26,.76]]],['B','a',[.2,.76]]],
 b:['T','A','T','T','T','T','T'],
 cap:['A springt en grijpt de bal boven het net','Bij het landen gooi je hem snel bovenhands terug','Zijwaarts, met je gezicht naar het net, naar de ladder','Door de ladder: één voet per vakje','Zigzag tussen de pylonen door','Sprint terug en sluit weer aan','De volgende speler is aan de beurt']},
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
// Klim en bounce
'019634e5-7950-7cfe-8161-87285c8cc5d5':{net:false,bk:'high',o:[['korf',.72,.35],['kast',.45,.64],['mat',.45,.78]],
 p:[['A','a',[[.2,.35],[.22,.35],[.22,.35],[.72,.46],[.45,.64],[.2,.4]]]],
 b:['A',[.32,.33],[.72,.35],'A','A','A'],
 cap:['A speelt een bounce set: eerst stuit de bal op de grond','Door de korf = 2 punten, tegen de korf = 1','A haalt de bal op','Klim met de bal over de kast','Terug naar de start en opnieuw','Wie heeft er als eerste 10 punten?']},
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
// Onderarms met 2-tallen
'019634e5-7951-7817-aca9-99d068dcb1cc':{bk:'high',
 p:[['A','a',[.3,.5]],['B','b',[.7,.5]]],
 b:['A','B',[.7,.36],'A',[.3,.36],'B'],
 cap:['A gooit de bal onderarms hoog naar B','B speelt hem onderarms voor zichzelf omhoog','En daarna terug naar A','A speelt hem voor zichzelf omhoog','En terug naar B','Lukt het vaak? Stapje verder. Lukt het niet? Stapje terug']},
// Challenge haak (trainer gooit om en om naar rijtje 1 en 2)
'019634e5-7951-7817-aca9-99d069987bc2':{bk:'throw',o:[['kar',.64,.64]],
 p:[['T','t',[.62,.46]],['A','a',[[.1,.3],[.28,.32],[.28,.32],[.58,.68],[.1,.74]]],['B','a',[[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.28,.68]]],['C','a',[.03,.3]]],
 b:['T','A',[.28,.2],'A','B'],
 cap:['De trainer gooit een bal over het net naar rijtje 1','Challenge (bal op je voet laten stuiten), dan onderhands','A vangt de bal en legt hem in de kar','A sluit aan in het andere rijtje; nu rijtje 2','Hoog tempo: de trainer gooit steeds om en om']},
// Door het poortje (de bal stuitert tussen je voeten door)
'019634e5-7951-7817-aca9-99d06a71aa64':{bk:'bounce',o:[['kar',.66,.64],['pylon',.06,.3],['pylon',.06,.7]],
 p:[['T','t',[.62,.46]],['A','a',[[.1,.3],[.32,.3],[.18,.36],[.6,.68],[.1,.74]]],['B','a',[.04,.7]]],
 b:['T',[.31,.31],'A','A','A'],
 cap:['De trainer gooit de bal over het net','De bal stuitert tussen je voeten door (poortje)','A draait om en vangt met zo min mogelijk stuiten','Bal in de kar; terug naar de pylon met de kortste rij','De trainer gooit afwisselend links en rechts']},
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
// Raak serveren (mat = 1, hoepel = 2, korf = 3)
'019634e5-7951-7817-aca9-99d06c3a009e':{bk:'throw',
 o:[['mat',.64,.28],['hoepel',.74,.62],['korf',.88,.38],['vak',.64,.44,'1',.05,.1],['vak',.74,.78,'2',.05,.1],['vak',.88,.56,'3',.05,.1]],
 p:[['A','a',[-.04,.35]],['B','a',[-.04,.65]]],
 b:['A',[.74,.62],[.74,.62]],b2:['B','B',[.88,.37]],
 cap:['A serveert vanachter de lijn: hoepel = 2 punten','B serveert: korf = 3 punten (mat = 1)','Wie heeft als eerste 18 punten?']},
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
// De omgedraaide pylon (1 tegen 1, vangen met een omgekeerde pylon)
'01965ca3-e34a-7ac8-b61c-22d1b11c974d':{bk:'throw',
 o:[['vak',.62,.28,'1',.22,.46],['vak',.62,.72,'2',.22,.46],['vak',.86,.28,'3',.22,.46],['vak',.86,.72,'4',.22,.46]],
 p:[['A','a',[[.2,.5],[.2,.5],[.62,.7]]],['B','b',[[.62,.28],[.72,.52],[.2,.5]]]],
 b:['A',[.86,.75],'B'],
 cap:['A serveert in een leeg vak; B vangt met de pylon','Gelukt? Juichen! A loopt onder het net door naar een vak','Nu serveert B. Wissel na 1 minuut van tweetal']},
// Traag-snel
'01965ca5-b3f8-7438-af59-647408fa3e13':{bk:'high',o:[['mat',.64,.28],['mat',.64,.72],['mat',.86,.28],['mat',.86,.72]],
 p:[['T','t',[.72,.5]],['A','a',[.24,.4]],['B','a',[.38,.56]],['C','w',[.05,.4]],['D','w',[.05,.58]]],
 b:['T','A',[.37,.51],[.86,.28]],
 cap:['De trainer speelt de bal langzaam (hoog) of snel (strak)','A vangt en geeft een bounce set-up aan B','B speelt de bal over het net op een mat','Op de mat = 1 punt. Bal ophalen en achteraan aansluiten']},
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
// Voor – tijdens – na (pass)
'01965cae-d5fb-7c69-bcb8-3c68af891cf0':{bk:'throw',o:[['pylon',.22,.74],['kar',.9,.84]],
 p:[['T','t',[.62,.18]],['A','a',[[.2,.4],[.2,.4],[.2,.4],[.22,.72],[.38,.5],[.42,.58]]],['B','a',[[.42,.58],[.42,.58],[.42,.58],[.45,.62],[.45,.62],[.75,.44]]],
  ['C','a',[[.75,.44],[.75,.44],[.75,.44],[.75,.44],[.75,.42],[.88,.78]]],['D','a',[.05,.4]]],
 b:['T','A','B',[.42,.5],'C','C'],
 cap:['De trainer gooit de bal in','A vangt zonder stuit en speelt naar B bij het net','B stuit de bal omhoog; A loopt om de pylon','A pusht de bal vanuit de stuit over het net; C vangt','C legt de bal in de kar. Doordraaien: A→B, B→C, C→rij','De volgende uit de rij is de nieuwe A']},
// In het vak (kort-diep)
'01966696-e277-7cd7-af5b-70b4ee8e4fc8':{bk:'throw',
 o:[['vak',.62,.28,'1',.22,.46],['vak',.86,.28,'2',.22,.46],['vak',.62,.72,'3',.22,.46],['vak',.86,.72,'4',.22,.46]],
 p:[['A','a',[[.2,.3],[.2,.3],[.66,.32]]],['_11','a',[.1,.3]],['C','a',[.2,.7]],['_12','a',[.1,.7]],
  ['V1','b',[[.64,.3],[.82,.27],[.08,.34]]],['V2','b',[.7,.7]]],
 b:['A','V1','V1'],
 cap:['A gooit onderhands naar een vak waar geen verdediger staat','V1 vangt en sluit aan; A gaat onder het net door','Elke verdediger heeft twee vakken: een kort en een diep']},
// ---------- warming-up ----------
// Esta-doorgeef-fette (fitbal boven je hoofd naar achteren doorgeven)
'01965c5a-ae7f-7a6d-b3b6-3e4cfe6dbbf4':{net:false,
 mo:[['grootbal',[[.15,.35],[.25,.35],[.35,.35],[.45,.35]]]],
 p:[['A','a',[[.15,.35],[.15,.35],[.45,.35],[.45,.35]]],['B','a',[[.25,.35],[.25,.35],[.25,.35],[.55,.35]]],['C','a',[.35,.35]],
  ['_13','b',[.15,.7]],['_14','b',[.25,.7]],['_15','b',[.35,.7]]],
 cap:['Geef de fitbal boven je hoofd naar achteren door','Na het doorgeven sluit je achteraan weer aan','Zo schuift het team op naar de overkant','Valt de bal? Dan begint het team opnieuw']},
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
// Dode vis
'm33':{bk:'throw',
 p:[['A','a',[.2,.56]],['F','a',[[1.06,.35],[1.06,.35],[.2,.3]]],['C','b',[.75,.35]],['D','b',[.75,.65]]],
 b:['A','F','F'],
 cap:['A serveert naar dode vis F naast het andere veld','F vangt de bal: gered, F mag terug','Fout geserveerd? Dan word jij een dode vis']},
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
