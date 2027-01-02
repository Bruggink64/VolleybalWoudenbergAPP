// minis-l3.js – eigen animaties voor mini-oefeningen van level 3 (28-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, zelf hooghouden,
// circuits, vrije partijvormen) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// Tien keer over: van elk team twee spelers aan beide kanten, de tegenstander onderschept (24-12, keuze Yannick)
'm47':{bk:'throw',T:14,
 p:[['A1','a',[[.3,.2],[.3,.2],[.3,.2],[.22,.3],[.22,.3],[.3,.2]]],['A2','a',[[.2,.8],[.2,.8],[.16,.7],[.16,.7],[.16,.7],[.2,.8]]],['A3','a',[[.7,.22],[.7,.22],[.7,.22],[.7,.22],[.7,.22],[.7,.22]]],['A4','a',[[.84,.8],[.84,.8],[.84,.8],[.8,.86],[.8,.86],[.84,.8]]],
  ['B1','b',[[.37,.42],[.37,.42],[.3,.6],[.3,.6],[.3,.6],[.3,.6]]],['B2','b',[[.12,.45],[.12,.45],[.12,.45],[.12,.45],[.12,.45],[.12,.45]]],['B3','b',[[.63,.45],[.6,.35],[.6,.4],[.6,.7],[.6,.7],[.6,.7]]],['B4','b',[[.86,.45],[.86,.45],[.86,.45],[.84,.6],[.84,.6],[.84,.6]]]],
 b:['A1','A3','A2','B3','B1','B1'],
 cap:['A1 gooit over het net naar ploeggenoot A3: 1','A3 gooit hoog terug naar A2: 2. Tel hardop mee','A2 gooit naar A4, maar B3 onderschept de bal','Nu is de bal voor team B: B3 gooit naar B1: 1','Team A begint later weer bij 1','Tien keer over zonder fout = 1 punt']},
// Blok of terug (eigen oefening)
'm65':{bk:'throw',T:13,
 p:[['A','a',[.41,.45]],['K','b',[[.56,.45],[.55,.45],[.56,.45],[.56,.45],[.84,.55],[.56,.45]]]],
 b:['A',[.52,.45],[.33,.6],'A','K','A'],
 cap:['Strakke worp van A: K springt en blokt','De bal valt aan de kant van A: punt voor K','A pakt de bal en kiest opnieuw','Nu een hoge boog: K draait om, rent en vangt','K gooit terug en gaat weer aan het net staan','Na 10 ballen wisselen van rol']},
// ---------- aanvallen ----------
// Tchoukbal
'0196429c-a936-70c9-935b-fad1be5f5b7e':{bk:'throw',o:[['kast',.3,.45],['kast',.3,.8]],
 p:[['A','a',[[.15,.45],[.17,.45],[.2,.41],[.2,.41],[.7,.5]]],['B','a',[.15,.8]]],
 b:['A',[.3,.45],[.21,.37],[.75,.45],'A'],
 cap:['A smasht de bal in de tchouk','De bal springt terug','A speelt hem direct over het net','A haalt de bal op en probeert het opnieuw','Hoe vaak lukt het?']},
// Doelballen (1 tegen 1, doel van pylonen)
'0196429a-e516-7b98-a481-6fa5f7436de7':{bk:'throw',o:[['pylon',.02,.35],['pylon',.02,.65],['pylon',.98,.35],['pylon',.98,.65]],
 p:[['A','a',[[.3,.5],[.3,.5],[.3,.5],[.12,.46]]],['B','b',[[.9,.5],[.9,.42],[.62,.45],[.62,.45]]]],
 b:['A','B','B','A'],
 cap:['A gooit op en pusht of smasht op het doel van B; B vangt','B rent met de bal naar het net','B springt en valt terug aan; A verdedigt','Bal in het doel van de tegenstander = punt']},
// ---------- blokkeren ----------
// ---------- bovenhands ----------
// Onder de bal
'019639d7-cacf-7108-a9ce-98255c4699a7':{net:false,bk:'high',
 p:[['A','a',[.3,.5]],['B','b',[.62,.5]]],
 b:['A','B','A'],
 cap:['A gooit de bal recht van voren aan','B (op één knie) speelt hem bovenhands met een boog','Terug naar A. Wissel na 8 ballen']},
// Boodschappen scoren
'019639e0-f54b-7880-b08a-995af206a12c':{bk:'high',o:[['kar',.45,.88]],
 mo:[['hoepel',[[.78,.68],[.78,.68],[.72,.62]]]],
 p:[['G','w',[.45,.5]],['S','a',[.3,.5]],['C','b',[.75,.35]],['D','b',[[.8,.72],[.8,.72],[.74,.66]]]],
 b:['G','S',[.72,.62]],
 cap:['De aangooier gooit onderhands naar de 2-meterlijn','Bovenhands met een ruime boog over het net','Vangen in de tas of door de hoepel. Tel samen']},
// ---------- onderarms ----------
// Kattenrug
'019642d1-d27f-7fa9-8db8-011189d8ba6d':{bk:'throw',
 p:[['A','a',[.3,.5]],['B','b',[.75,.4]],['C','b',[.62,.72]]],
 b:['A','B','C'],b2:['C','A','A'],
 cap:['A gooit naar B; tegelijk gooit C onder het net door naar A','B speelt onderarms naar C','Hoe vaak vangt C? Na 10 ballen wisselen']},
// ---------- serveren ----------
// Heen en weer (serveren naar je teamgenoot in de hoepel)
'01965c48-6245-7414-b2e9-2283989e49ec':{bk:'throw',o:[['hoepel',.65,.3],['hoepel',.65,.8]],
 mo:[['hoepel',[[.8,.55]]]],
 p:[['A','a',[[-.04,.5],[-.04,.5],[.8,.55]]],['H','a',[[.8,.55],[.8,.55],[-.04,.5]]],['B','a',[-.04,.3]]],
 b:['A','H','H'],
 cap:['A serveert naar de teamgenoot in de hoepel','Gevangen? A gaat naar de hoepel, H gaat serveren','Wie haalt de meeste punten in 3 minuten?']},
// Kopie-paste serveren
'01965c48-6246-7a65-92a5-8b0eb1af1da8':{bk:'throw',o:[['mat',.68,.28],['mat',.68,.72],['mat',.86,.4],['mat',.86,.84]],
 p:[['A','a',[-.04,.35]],['B','a',[-.04,.62]]],
 b:['A',[.68,.28],[.68,.28]],b2:['B','B',[.69,.3]],
 cap:['A serveert op een mat','Raak! Nu serveert B op dezelfde mat','Allebei op dezelfde mat = 1 punt']},
// ---------- verdedigen ----------
// ---------- tactiek ----------
// ---------- warming-up ----------
// Aanvallen op de mat
'm44':{bk:'throw',o:[['mat',.8,.5]],
 p:[['T','t',[.46,.2]],['A','a',[[.2,.5],[.2,.5],[.37,.5],[.37,.5],[.8,.5]]],['M','b',[[.82,.56],[.82,.56],[.82,.56],[.82,.56],[.06,.62]]],['B','a',[.08,.5]]],
 b:['A','T',[.42,.5],[.8,.5],'M'],
 cap:['A gooit de bal naar de trainer','De trainer gooit de bal hoog op langs het net; A loopt in','A springt en slaat de bal zelf over het net op de mat','Raak: A gaat op de mat staan; M sluit met de bal aan','De volgende in de rij is aan de beurt']}
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
addMiniScripts({
// Als een stofzuiger: sjabloon liet geen grote pas of duik naar voren zien, spelers liepen zijwaarts het veld uit
'01963934-d22f-7a1b-95d6-e42e541014dd':{net:false,bk:'throw',
 p:[['A','a',[.3,.25]],['B','b',[[.76,.25],[.64,.25],[.54,.25],[.76,.25]]],['C','a',[.3,.75]],['D','b',[[.76,.75],[.64,.75],[.54,.75],[.76,.75]]]],
 b:['A',[.55,.25],'A','A'],b2:['C',[.55,.75],'C','C'],
 cap:['A gooit de bal ver voor B; B maakt een grote pas','B duikt en passt onderhands naar voren en omhoog','B glijdt uit als een blije dolfijn (holle rug) en staat op','Herhaal 5 keer en wissel dan van rol']},
// Smashbewust: sjabloon toonde 3 veldjes met hotseat en gooien van achteruit; opgooi, smash en naar het net lopen ontbraken
'0196429a-e516-7b98-a481-6fa5f7ea413e':{bk:'throw',
 o:[['pylon',.02,.25],['pylon',.25,.25],['pylon',.75,.25],['pylon',.98,.25],['pylon',.02,.5],['pylon',.25,.5],['pylon',.75,.5],['pylon',.98,.5],['pylon',.02,.75],['pylon',.25,.75],['pylon',.75,.75],['pylon',.98,.75]],
 p:[['A','a',[[.36,.14],[.41,.14],[.41,.14],[.3,.14],[.2,.14],[.2,.14]]],['B','b',[[.84,.14],[.84,.14],[.8,.14],[.6,.14],[.59,.14],[.59,.14]]],
  ['_e','a',[.36,.39]],['_f','b',[.84,.39]],
  ['C','a',[[.36,.64],[.41,.64],[.41,.64],[.3,.64],[.2,.64],[.2,.64]]],['D','b',[[.8,.64],[.8,.64],[.8,.64],[.9,.62],[.6,.64],[.6,.64]]],
  ['_g','a',[.36,.89]],['_h','b',[.84,.89]]],
 b:['A',[.45,.1],'B','B',[.55,.1],'A'],b2:['C',[.45,.6],[.92,.57],'D','D','D'],
 cap:['A gooit de bal voor zichzelf op en springt','A smasht of tikt. B vangt: geen punt','Bij C en D ligt de bal in het veld op de grond: 1 punt','B is met de bal snel naar het net gelopen en gooit op','B valt aan; A probeert te vangen','Bal uit = geen punten. Wie haalt als eerste 5 punten?']},
// Scoor je punt!: V2 kwam na de bak niet terug om nog een keer te verdedigen
'0196429a-e516-7b98-a481-6fa5f85944a0':{bk:'throw',o:[['kar',.94,.88]],
 p:[['T','t',[.42,.62]],['A','a',[.3,.5]],['V1','b',[[.72,.35],[.72,.35],[.72,.35],[1.04,.2],[1.04,.2],[1.04,.2],[1.04,.2]]],['V2','b',[[.72,.65],[.72,.65],[.72,.65],[.72,.65],[.68,.58],[.88,.8],[.72,.65]]]],
 b:['T',[.33,.45],'V1','V1','V1','V1','V1'],b2:['T','T','T',[.33,.45],'V2',[.94,.86],[.94,.86]],
 cap:['De trainer gooit op voor de slagschouder van A','A smasht, tipt of pusht; V1 vangt','V1 gaat met de bal weg; de trainer gooit opnieuw op','A valt aan op de laatste verdediger V2','V2 legt de bal snel in de bak','V2 rent terug en verdedigt nog een keer','Daarna oefen je zelfstandig 1 tegen 1']},
// Gooi en smash!: 3 van de 6 matten, en de overkant (zelf opgooien) deed niets
'019642a4-0004-7cde-9b92-03fafc77125b':{bk:'throw',o:[['mat',.64,.2],['mat',.66,.8],['mat',.84,.5],['mat',.34,.85],['mat',.16,.16],['mat',.12,.84]],
 p:[['T','t',[.45,.58]],['A','a',[[.24,.45],[.24,.45],[.38,.44],[.38,.44]]],['B','a',[.12,.45]],['C','b',[[.68,.62],[.62,.62],[.6,.62],[.6,.62]]],['D','b',[.94,.72]]],
 b:['A','T',[.42,.38],[.64,.2]],b2:['C','C',[.57,.56],[.34,.85]],
 cap:['A gooit de bal naar de trainer','De trainer gooit op en A rent naar de bal; C gooit zelf op','A en C smashen de bal op een mat','Mat geraakt = 1 punt']},
// Smashball Level 3: serverend team stond niet in een driehoek met de punt naar voren; wisselen van positie was niet te zien
'01965d48-aef9-70a9-8164-4ac8c5d9caea':{bk:'throw',
 p:[['S','a',[[-.05,.72],[.18,.72]]],['A2','a',[.18,.26]],['A3','a',[.4,.5]],
  ['C','b',[[.6,.5],[.6,.5],[.6,.5],[.6,.5],[.6,.5],[.82,.28]]],['D','b',[[.82,.28],[.82,.28],[.82,.28],[.82,.28],[.82,.28],[.82,.72]]],['E','b',[[.82,.72],[.82,.72],[.82,.72],[.7,.7],[.7,.7],[.6,.5]]]],
 b:['S','D','C','E',[.24,.36],'A2'],
 cap:['De serveerder gooit met één hand over het net','D vangt zonder stuit en gooit naar setter C bij het net','C speelt boven- of onderhands naar E','E smasht terug; de bal mag één keer stuiten','A2 vangt; team rood wisselt van positie','Na 2,5 minuut wisselen de teams']},
// Blok de pylon: bijschrift liep achter op het beeld, kortste rijtje en omvallende pylon ontbraken, 3 van de 6 pylonen
'01964291-b2ab-7de3-97d8-459aa6ec7947':{bk:'throw',o:[['pylon',.94,.12],['pylon',.94,.44],['pylon',.94,.6],['pylon',.94,.76],['pylon',.94,.92]],
 mo:[['pylon',[[.94,.28],[.94,.28],[.99,.22]]]],
 p:[['A','a',[[.43,.35],[.43,.35],[.82,.55]]],['B','a',[[.32,.35],[.32,.35],[.32,.35],[.43,.35]]],['C','a',[.43,.75]],['D','a',[.32,.75]],['V','b',[[.82,.5],[.85,.38],[.9,.3],[.6,.06],[.32,.35]]]],
 b:['A',[.93,.27],'V','V','V'],
 cap:['A springt en gooit tweehandig over het net; V keept','Pylon om! A wordt verdediger, V haalt de bal op','V loopt met de bal naar de andere kant','V sluit aan in het kortste rijtje','Nu is de volgende speler vooraan aan de beurt']},
// Dunk en scoor: bijschriften liepen een stap achter en de bal vloog vanzelf terug
'01964291-b2ac-7f4f-bbcb-5629b6e991e7':{bk:'throw',o:[['kast',.62,.35],['pylon',.62,.33],['pylon',.645,.33],['kast',.62,.75],['pylon',.595,.73],['pylon',.62,.73],['pylon',.645,.73]],
 mo:[['pylon',[[.595,.33],[.595,.33],[.67,.18]]]],
 p:[['A','a',[[.44,.38],[.44,.38],[.44,.38],[.7,.5],[.44,.38]]],['B','a',[.3,.38]],['C','a',[.44,.78]],['D','a',[.3,.78]]],
 b:['A',[.6,.32],[.71,.46],'A','A'],b2:['C'],
 cap:['A springt en gooit de bal met twee handen naar de pylonen','Raak! De pylon valt van de kast','A haalt snel de eigen bal op','A gaat terug naar het net en probeert het opnieuw','Welk tweetal krijgt als eerste alle pylonen eraf?']},
// Mik en door: hoepels hingen naast het net in plaats van tussen de palen, en de beurt van B was niet te zien
'01964291-b2ac-7f4f-bbcb-5629b78092a2':{bk:'throw',o:[['hoepel',.5,.14],['hoepel',.5,.38],['hoepel',.5,.62],['hoepel',.5,.86]],
 p:[['A','a',[[.42,.38],[.42,.38],[.42,.38],[.42,.38],[.28,.38],[.28,.38],[.28,.38],[.32,.38]]],['B','b',[[.72,.38],[.72,.38],[.72,.38],[.68,.38],[.58,.38]]],['C','a',[.42,.86]],['D','b',[.72,.86]]],
 b:['A',[.5,.38],[.62,.38],'B','B',[.5,.38],[.38,.38],'A'],b2:['C'],
 cap:['A dunkt de bal door de hoepel aan het koord','De bal stuit aan de overkant op de grond','B vangt hem zo snel mogelijk na de stuit','Nu is B aan de beurt: met de bal naar het net','B dunkt door de hoepel','De bal stuit aan de kant van A','A vangt na de stuit','Daarna is A weer aan de beurt']},
// Stuit en set: over het net is de moeilijke variant, en de bal stuit nu ook voor A
'019639d9-9d41-74f2-94ca-8c0c5c1b90d0':{net:false,bk:'high',
 p:[['A','a',[.28,.5]],['B','b',[.74,.5]]],
 b:['A',[.3,.28],[.66,.5],'B',[.36,.5],'A'],
 cap:['A gooit de bal voor zichzelf op','A speelt hem hoog; de bal stuit vlak voor B','Na de stuit komt B onder de bal','B speelt bovenhands terug; de bal stuit vlak voor A','Na de stuit speelt A weer bovenhands','Hoe vaak gaat de bal heen en weer met maar 1 stuit?']},
// Bounce en play: net ontbrak (B staat bij het net), tweede veldhelft en doordraaien niet te zien
'019639e0-f54a-7f62-8897-49897e4040fb':{bk:'high',o:[['korf',.36,.12],['korf',.64,.88]],
 p:[['A','a',[[.1,.4],[.1,.4],[.2,.45],[.2,.45],[.2,.45],[.45,.7]]],['B','s',[[.45,.7],[.45,.7],[.45,.7],[.45,.7],[.45,.7],[.45,.2]]],['C','a',[[.45,.2],[.45,.2],[.45,.2],[.45,.2],[.43,.2],[.05,.8]]],['D','w',[[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.1,.4]]],
  ['E','b',[[.9,.6],[.9,.6],[.8,.55],[.8,.55],[.8,.55],[.55,.3]]],['F','s',[[.55,.3],[.55,.3],[.55,.3],[.55,.3],[.55,.3],[.55,.8]]],['G','b',[[.55,.8],[.55,.8],[.55,.8],[.55,.8],[.57,.8],[.95,.2]]],['H','w',[[.95,.2],[.95,.2],[.95,.2],[.95,.2],[.95,.2],[.9,.6]]]],
 b:['A','B',[.23,.38],[.36,.12],'C',[.42,.17]],b2:['E','F',[.77,.48],[.64,.88],'G',[.58,.77]],
 cap:['A gooit de bal naar B bij het net','B gooit de bal omhoog; A loopt ernaartoe','A speelt hem bovenhands door de korf','C vangt onder de korf','Doordraaien: spelen → opgooien → vangen → rust → spelen','Nu is de speler die rust had aan de beurt']},
// Grootste stuiterbal: net ontbrak en de tweede rij met de kar en het doorwisselen waren niet te zien
'019639e0-f54b-7880-b08a-995af1c5dd0c':{bk:'high',o:[['kar',.44,.92]],mo:[['grootbal',[[.45,.08]]]],
 p:[['A','a',[[.16,.2],[.16,.2],[.25,.26],[.25,.26],[.32,.3],[.44,.4]]],['B','s',[[.44,.4],[.44,.4],[.44,.4],[.44,.4],[.4,.36],[.4,.62],[.4,.62],[.4,.62],[.37,.82],[.05,.2]]],['C','a',[[.05,.2],[.05,.2],[.05,.2],[.05,.2],[.05,.2],[.16,.2]]],
  ['D','b',[[.16,.8],[.16,.8],[.16,.8],[.16,.8],[.16,.8],[.16,.8],[.25,.8],[.25,.8],[.25,.8],[.4,.62]]],['E','b',[[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.05,.8],[.16,.8]]]],
 b:['A','B',[.29,.2],[.43,.1],[.36,.28],'B',[.29,.72],[.44,.9],'B','B'],
 cap:['A gooit de bal naar B bij het net','B gooit hem hoog op (1)','A speelt bovenhands tegen de gymbal (2)','A en B vangen samen de terugkomende bal','B gaat met de bal naar de andere rij; A wordt opgooier','B gooit weer hoog op, nu voor D','D speelt bovenhands gericht in de kar','B haalt de bal op','B sluit aan in de andere rij; D wordt opgooier','Zo draait iedereen door']},
// Lummelen: sjabloon toonde een gewone rally over het net zonder matten, banken en onderscheppers
'019639e2-c2bb-70f6-9ba6-a8a9230e8b03':{bk:'high',o:[['dikkemat',.25,.5],['dikkemat',.257,.475],['bank',.75,.22],['bank',.75,.8]],
 p:[['A','a',[[.25,.04],[.25,.04],[.25,.04],[.25,.04],[.17,.3]]],['B','a',[.25,.95]],['V','b',[[.25,.28],[.25,.28],[.25,.28],[.25,.22],[.25,.04]]],['W','b',[.25,.75]],
  ['C','a',[.75,.04]],['D','a',[.75,.97]],['X','b',[[.7,.5],[.72,.5],[.7,.5],[.72,.5],[.7,.5]]],['Y','b',[[.8,.5],[.78,.5],[.8,.5],[.78,.5],[.8,.5]]]],
 b:['A','B','A','V','V'],b2:['C','D','C','D','C'],
 cap:['Kant A: opgooien en bovenhands over de matten naar B','Kant B: van bank naar bank, over de onderscheppers','A speelt opnieuw, maar V onderschept de bal','Onderschept? Dan wisselen A en V van plaats','Na 1,5 minuut wisselen van kant en functie']},
// Pylonen omspelen: maar 3 pylonen per kant, het andere team deed niets en het wisselen was niet te zien
'019d960a-8d61-7cf3-93b9-4a8f78628e27':{bk:'high',
 o:[['pylon',.8,.5],['pylon',.8,.84],['pylon',.93,.16],['pylon',.93,.5],['pylon',.93,.8],['pylon',.2,.16],['pylon',.2,.5],['pylon',.07,.2],['pylon',.07,.5],['pylon',.07,.84],['kar',.4,1.1],['kar',.6,1.1]],
 mo:[['pylon',[[.8,.16],[.8,.16],[.8,.16],[.85,.08]]],['pylon',[[.2,.84],[.2,.84],[.2,.84],[.15,.94]]]],
 p:[['A','s',[[.43,.28],[.43,.28],[.43,.28],[.43,.28],[.31,.34]]],['B','a',[[.31,.34],[.33,.34],[.33,.34],[.76,.24],[.43,.28]]],['C','s',[[.57,.72],[.57,.72],[.57,.72],[.57,.72],[.69,.66]]],['D','b',[[.69,.66],[.67,.66],[.67,.66],[.24,.76],[.57,.72]]]],
 b:['A',[.36,.24],[.79,.15],'B','B'],b2:['C',[.64,.58],[.21,.82],'D','D'],
 cap:['A gooit de bal omhoog voor B (C doet dat voor D)','B speelt hem bovenhands over het net op een pylon','Pylon om! Ballen op? Snel ophalen','Daarna wisselen A en B van positie','Welke groep heeft als eerste alle pylonen om?']},
// Met de muur (onderarms): 3 van de 8 spelers hadden geen bal en de challenges waren niet te zien
'019642c8-97dd-733e-bbc9-af2d89fa697c':{net:false,bk:'throw',o:[['muur',0,0]],
 p:[['A','a',[.15,.3]],['B','a',[.15,.75]]],
 b:['A',[.02,.3],'A',[.02,.3],[.12,.12],'A',[.12,.12],[.02,.3],'A'],b2:['B',[.02,.75],'B',[.02,.75],[.12,.57],'B',[.12,.57],[.02,.75],'B'],
 cap:['Challenge 1: onderhands tegen de muur','En weer vangen','Challenge 2: onderhands tegen de muur','Dan onderarms omhoog','En vangen','Challenge 3: voor jezelf opgooien','Onderarms tegen de muur','Vangen. Doe elke challenge 10x','Daarna challenge 4 (één arm), 5 (niet vangen) en 6']},
// Onderarms spelen circuit: materiaal stond niet bij de stations en geen enkele opdracht was te zien
'019642d1-d27f-7fa9-8db8-0111885bd74c':{T:26,bk:'high',
 o:[['bank',.32,.2],['bank',.32,.24],['kar',.4,.78],['kast',.4,.92],['mat',.93,.2],['korf',.93,.18],['vak',.63,.78,'',.1,.26],['korf',.58,.9],['korf',.68,.9],
  ['vak',.03,.12,'1',.001,.001],['vak',.03,.95,'2',.001,.001],['vak',.55,.12,'3',.001,.001],['vak',.95,.95,'4',.001,.001]],
 p:[['A','a',[[.12,.2],[.12,.2],[.12,.2],[.08,.8],[.08,.8],[.08,.8],[.42,.38],[.42,.38],[.42,.38],[.6,.5],[.6,.5],[.6,.5]]],
  ['B','a',[[.32,.2],[.28,.2],[.28,.2],[.24,.8],[.24,.8],[.24,.8],[.76,.32],[.76,.32],[.76,.32],[.82,.76],[.82,.76],[.82,.76]]]],
 b:['A','B','A','A','B',[.4,.78],'A','B',[.93,.18],'A','B',[.63,.78]],
 cap:['Station 1: A gooit hoog; B staat net op tijd op van de bank','B speelt onderarms terug','Door naar station 2 (elk station allebei 10x)','Station 2: A gooit onderhands een boogbal','B passt onderarms in de ballenkar of kast','Door naar station 3','Station 3: A gooit makkelijk over het net','B passt onderarms op het matje op de korf (2 m hoog)','Door naar station 4','Station 4: A gooit op als setup, 1 meter van het net','B passt onderarms in het vierkant van toverkoord','Elk tweetal doet alle vier de stations']},
// Bouwen maar!: maar één kant met twee ontvangers; passen, vangen, opgooien en aanvallen ontbraken
'019642d1-d27f-7fa9-8db8-0111893a3292':{bk:'throw',o:[['kar',.4,1.12]],
 p:[['T','t',[.46,1.13]],['P1','a',[[.18,.28],[.18,.28],[.18,.28],[.28,.32],[.36,.34],[.36,.34],[.18,.28]]],['P2','a',[[.18,.72],[.18,.72],[.34,.55],[.44,.5],[.44,.5],[.44,.5],[.18,.72]]],
  ['P3','b',[[.82,.28],[.82,.28],[.82,.28],[.66,.45],[.56,.5],[.56,.5],[.56,.5]]],['P4','b',[[.82,.72],[.82,.72],[.82,.72],[.82,.72],[.72,.68],[.64,.66],[.64,.66]]]],
 b:['T','P1','P2','P2',[.4,.28],[.9,.12],[.9,.12]],b2:['T','T','P4','P3','P3',[.6,.6],[.1,.88]],
 cap:['De trainer gooit om en om in, eerst naar P1','P1 passt en P2 rent naar voren om te vangen; bal naar P4','P2 loopt naar het net; aan de overkant vangt P3 de pass','P2 gooit op voor passer P1','P1 valt aan; P3 gooit op voor P4','P4 valt aan; iedereen snel terug voor de volgende bal','Samen gespeeld en gevangen = bonuspunt']},
// 10x passen: 2-metervak was maar ruim 1 meter breed en het label viel achter V; aangooier stond binnen de 2 meter
'019642d1-d27f-7fa9-8db8-01118a6be916':{bk:'throw',o:[['vak',.404,.5,'2 m',.192,.96]],
 p:[['G','b',[.7,.35]],['P','a',[.16,.45]],['V','a',[[.36,.8],[.36,.8],[.41,.72]]]],
 b:['G','P','V'],
 cap:['De aangooier gooit vanaf de 2-meterlijn','De passer speelt onderarms naar het net','Vangbal binnen 2 meter van het net = 1 punt']},
// Stoelbal (onderarms): stoel was onzichtbaar onder de speler en de tweede ingooier deed niets
'019642d3-9488-772e-83b1-bae7fda5bc7a':{bk:'throw',o:[['stoel',.4,.365]],
 p:[['G1','b',[.72,.25]],['G2','b',[.72,.75]],['P','a',[.18,.6]],['Z','a',[.4,.3]]],
 b:['G1','P','Z','G1','G1','G1'],b2:['G2','G2','G2','G2','P','Z'],
 cap:['Ingooier G1 gooit in vanachter de 2-meterlijn','P passt onderarms naar de speler op de stoel','Gevangen = 1 punt; de zitter rolt de bal terug','Nu gooit de tweede ingooier in','P passt weer naar de stoel','Wissel om de 2 minuten van functie']},
// Hoephoephoepel: H2 gooide niet aan (de bal verscheen ineens bij P) en maar 2 van de 4 hoepels kwamen aan bod
'019642da-e669-721e-926c-ddf748e758e3':{net:false,bk:'throw',o:[['hoepel',.7,.14],['hoepel',.7,.38],['hoepel',.7,.62],['hoepel',.7,.86]],
 p:[['H1','w',[.7,.14]],['H2','w',[.7,.38]],['H3','w',[.7,.62]],['H4','w',[.7,.86]],['P','a',[[.35,.14],[.35,.14],[.35,.14],[.35,.38],[.35,.38],[.35,.62],[.35,.62],[.35,.86],[.35,.86],[.35,.14]]]],
 b:['H1','P','H1','H1','H1','H1','H1','H1','H1','H1'],b2:['H2','H2','H2','P','H2','H2','H2','H2','H2','H2'],
 b3:['H3','H3','H3','H3','H3','P','H3','H3','H3','H3'],b4:['H4','H4','H4','H4','H4','H4','H4','P','H4','H4'],
 cap:['H1 gooit de bal aan','P passt onderarms terug: vangbal = 1 punt','P verplaatst zijwaarts en H2 gooit aan','P passt terug naar H2','Zijwaarts door naar hoepel 3','Weer onderarms terug','En naar hoepel 4','Laatste pass terug','Na 4 hoepels start je weer vooraan','Hoeveel punten haal je in 5 rondjes?']},
// Levende vissenspel: nummer 1 stond veel dichter bij het net dan 4,5 meter en de tweede groep ontbrak
'01965c40-fdb2-7685-9947-80def2259eb6':{bk:'throw',
 p:[['1','a',[.067,.14]],['2','a',[[.7,.1],[.7,.1],[.7,.1],[.7,.1],[.067,.42]]],['3','a',[[.78,.24],[.78,.24],[.067,.28]]],['4','a',[.7,.4]],
  ['1 ','b',[.067,.64]],['2 ','b',[.7,.64]],['3 ','b',[.78,.78]],['4 ','b',[[.7,.94],[.7,.94],[.067,.8]]]],
 b:['1','3','3','2','2'],b2:['1 ','4 ','4 ',[.73,.7],[.73,.7]],
 cap:['Nummer 1 gooit onderhands vanaf de 4,5 meter-lijn','Gevangen vanaf de knieën: vrijgespeeld!','De vanger pakt een bal en gooit ook mee','Weer iemand vrij. Niet gevangen? Opnieuw gooien','Iedereen vrij? Dan start nummer 2 vanaf de achterlijn']},
// Serveeeeeer: pylonen stonden op ongeveer 2 tot 3,5 meter in plaats van 3 tot 6; vangen in tweetallen ontbrak
'01965c48-6246-7a65-92a5-8b0eb0f1839f':{bk:'throw',o:[['pylon',.21,.6],['pylon',.115,.6],['pylon',.02,.6],['pylon',-.077,.6]],
 p:[['A','a',[[.21,.45],[.21,.45],[.115,.45],[-.077,.45],[.21,.45],[.21,.45]]],['B','b',[[.92,.75],[.92,.75],[.92,.75],[.92,.75],[.82,.55],[.82,.55]]]],
 b:['A',[.75,.3],[.75,.3],[.75,.3],[.75,.3],[.75,.3]],b2:['A','A','A','A','A','B'],
 cap:['A serveert vanaf de pylon op 3 meter','4 keer gelukt? Eén pylon naar achteren','Zo door via 4 en 5 tot 6 meter','Alle afstanden gehaald? Opnieuw, nu in tweetallen','Nu moet B de service ook vangen','Pas dan mag je een pylon naar achteren']},
// Verzamelen!: serveerplek was niet op 4,5 meter, 4 van de 8 hoepels en het andere team serveerde niet
'01965c48-6246-7a65-92a5-8b0eb20711ce':{bk:'throw',o:[['hoepel',.86,.36],['hoepel',.68,.7],['hoepel',.86,.88],['hoepel',.32,.3],['hoepel',.14,.12],['hoepel',.32,.88],['hoepel',.14,.74]],
 mo:[['hoepel',[[.68,.2],[.68,.2],[.68,.2],[.24,.14]]]],
 p:[['A','a',[[.067,.42],[.067,.42],[.65,.25],[.21,.18]]],['B','b',[.933,.6]]],
 b:['A',[.68,.2],'A','A'],b2:['B',[.22,.6],[.22,.6],[.22,.6]],
 cap:['A en B serveren vanaf de 4,5 meter-lijn','Eerste stuit in of op de hoepel? Snel de hoepel ophalen','Leg hem aan je eigen kant van het net','Welk team heeft na de tijd de meeste hoepels?']},
// Mat duiken: sjabloon was een estafette in 3 rijen; tekst: 2 teams van 4, allemaal tegelijk duiken en om de pylon terug
'0196393c-2b13-75c9-8d33-e16913cb7a69':{net:false,o:[['dikkemat',.78,.24],['dikkemat',.78,.76],['pylon',.15,.5]],
 p:[['A','a',[[.24,.06],[.75,.17],[.8,.17],[.08,.27],[.24,.06]]],['_a2','a',[[.24,.18],[.72,.23],[.77,.23],[.06,.34],[.24,.18]]],['_a3','a',[[.24,.3],[.75,.29],[.8,.29],[.08,.41],[.24,.3]]],['_a4','a',[[.24,.42],[.72,.35],[.77,.35],[.06,.48],[.24,.42]]],
  ['B','b',[[.24,.58],[.7,.67],[.8,.69],[.08,.56],[.24,.58]]],['_b2','b',[[.24,.7],[.67,.74],[.77,.75],[.06,.63],[.24,.7]]],['_b3','b',[[.24,.82],[.7,.8],[.8,.81],[.08,.7],[.24,.82]]],['_b4','b',[[.24,.94],[.67,.87],[.77,.87],[.06,.77],[.24,.94]]]],
 cap:['Beide teams rennen tegelijk naar hun mat','Duik met z’n vieren glijdend op de mat','Ren zo snel mogelijk terug om de pylon','Wie is als eerste voorbij de pylon?','Begin opnieuw']},
// Sloveens matduiken: groepjes van 3 à 4 waren getekend als 1 of 2 spelers
'0196393c-2b13-75c9-8d33-e16914ae3985':{net:false,mo:[['dikkemat',[[.5,.5],[.5,.5],[.62,.36],[.62,.36]]]],
 p:[['T','t',[.5,1.12]],['1','a',[.08,.12]],['_1a','a',[.14,.12]],['_1b','a',[.11,.23]],['2','a',[.92,.12]],['_2a','a',[.86,.12]],['_2b','a',[.89,.23]],['4','b',[.92,.84]],['_4a','b',[.86,.84]],['_4b','b',[.89,.95]],
  ['3','b',[[.08,.84],[.44,.52],[.58,.34],[.08,.84]]],['_3a','b',[[.14,.84],[.49,.58],[.62,.38],[.14,.84]]],['_3b','b',[[.11,.95],[.43,.64],[.57,.44],[.11,.95]]]],
 cap:['De trainer roept "3!": groepje 3 rent tegelijk naar de mat','Iedereen duikt tegelijk: de mat schuift weg','Verlaat de mat en ga terug naar je plek','Daarna roept de trainer het volgende nummer']},
// Turboduiken: het tweede team en de volgende speler bewogen niet
'0196393c-2b13-75c9-8d33-e169151acf2c':{net:false,o:[['dikkemat',.42,.32],['dikkemat',.42,.72]],
 p:[['A','a',[[.24,.32],[.34,.32],[.54,.32],[.46,.1],[.14,.32]]],['B','a',[[.14,.32],[.14,.32],[.24,.32],[.34,.32],[.54,.32]]],
  ['C','b',[[.24,.72],[.34,.72],[.54,.72],[.46,.95],[.14,.72]]],['D','b',[[.14,.72],[.14,.72],[.24,.72],[.34,.72],[.54,.72]]]],
 cap:['A en C rennen naar de mat van hun team','Glijdend over de mat en aan de andere kant eraf','Om de mat heen terug; B en D mogen starten','De volgende duikt, de eerste sluit weer aan','Welk team duikt het eerst 20 keer?']},
// Dolfijnen en tijgers: laatste bijschrift zei teruglopen terwijl de speler bleef staan; tweede mat ongebruikt
'0196393c-2b13-75c9-8d33-e169153027a5':{net:false,o:[['bank',.5,.24],['bank',.5,.36],['dikkemat',.5,.3],['bank',.5,.66],['bank',.5,.78],['dikkemat',.5,.72]],
 p:[['A','a',[[.12,.3],[.38,.3],[.56,.3],[.68,.3],[.5,.06],[.12,.3]]],['B','b',[[.12,.72],[.38,.72],[.5,.72],[.64,.72],[.5,.96],[.12,.72]]]],
 cap:['Neem een aanloop','Duik onder de mat door die op de twee banken ligt','Lukt het niet helemaal? Tijger het laatste stukje','Loop om de mat heen terug','Sluit weer aan','Klaar voor de volgende beurt']},
// Buikglijden over de bal: er was geen gymbal getekend en niemand gleed
'0196393d-f930-769e-8e60-d05065973b8d':{net:false,
 mo:[['grootbal',[[.4,.28],[.4,.28],[.46,.28],[.4,.28],[.4,.28],[.46,.28],[.4,.28]]],['grootbal',[[.4,.74],[.4,.74],[.46,.74],[.4,.74],[.4,.74],[.46,.74],[.4,.74]]]],
 p:[['A','a',[[.24,.28],[.355,.28],[.48,.28],[.62,.12],[.62,.12],[.62,.12],[.62,.12]]],['B','a',[[.12,.28],[.12,.28],[.12,.28],[.24,.28],[.355,.28],[.48,.28],[.62,.28]]],
  ['C','b',[[.24,.74],[.355,.74],[.48,.74],[.62,.58],[.62,.58],[.62,.58],[.62,.58]]],['D','b',[[.12,.74],[.12,.74],[.12,.74],[.24,.74],[.355,.74],[.48,.74],[.62,.74]]]],
 cap:['Zet een grote stap richting de gymbal','Handen in passhouding op de bal, duw naar voren en glijd','Maak je rug een beetje hol tot je van de bal af bent','Nu is de ander van het tweetal aan de beurt','Weer op je buik over de bal glijden','En uitglijden aan de andere kant','Om de beurt']},
// Wie passt de bal?: bijschrift zei waar niemand staat, maar de bal ging naar D
'01965cf6-4f15-7102-b88c-caf650a664f4':{bk:'throw',
 p:[['A','a',[[.25,.3],[.25,.3],[.25,.3],[.38,.38],[.38,.38]]],['B','a',[.3,.7]],['C','b',[.72,.25]],['D','b',[.72,.75]]],
 b:['C','A','B','A',[.92,.5]],
 cap:['C gooit onderhands in; de eerste bal mag je vangen','A gooit op en speelt bovenhands naar B','B maakt een snelle vang-gooi terug (max. 3 sec)','A speelt over het net, waar de tegenstanders niet staan','Zo scoor je in het veld van de tegenstander']},
// Speel, vang en scoor: sjabloon speelde elke bal direct terug; vangen door de teamgenoot (bonuspunt) en teruggooien ontbrak
'01965cf6-4f15-7102-b88c-caf650d37c72':{bk:'throw',
 p:[['A','a',[[.2,.3],[.2,.3],[.2,.3],[.36,.36],[.36,.36],[.2,.3]]],['B','a',[[.28,.72],[.28,.72],[.34,.68],[.34,.68],[.34,.68],[.28,.72]]],
  ['C','b',[[.72,.28],[.72,.28],[.72,.28],[.72,.28],[.72,.28],[.66,.32],[.66,.32],[.66,.32]]],['D','b',[[.8,.7],[.8,.7],[.8,.7],[.8,.7],[.8,.7],[.8,.7],[.64,.62],[.64,.62]]]],
 b:['C','A','B','A','D','C','D','A'],
 cap:['C gooit de bal in naar de overkant','A passt naar B; vangt B de pass? Bonuspunt!','B gooit de gevangen bal naar A','A speelt de bal over het net','D passt en C vangt: weer een bonuspunt','C gooit de bal naar D','D speelt over het net','Hoeveel punten halen de twee tweetallen samen?']},
// Als-dan: alleen P draaide door, en de gestuite bal (bovenhands) en de andere groep waren niet te zien
'01965cf8-1941-7c93-ac97-9f58955595a8':{bk:'throw',o:[['pylon',.14,.25],['korf',.38,.75],['pylon',.86,.75],['korf',.62,.25]],
 p:[['G','a',[[.14,.16],[.14,.16],[.14,.16],[.14,.16],[.14,.16],[.46,.85]]],['P','a',[[.06,.55],[.26,.48],[.26,.48],[.26,.48],[.26,.48],[.14,.16]]],['V','a',[[.46,.85],[.46,.85],[.46,.85],[.46,.85],[.46,.85],[.05,.85]]],['R','w',[[.05,.85],[.05,.85],[.05,.85],[.05,.85],[.05,.85],[.06,.55]]],
  ['G ','b',[[.86,.84],[.86,.84],[.86,.84],[.86,.84],[.86,.84],[.54,.15]]],['P ','b',[[.94,.45],[.84,.48],[.74,.5],[.74,.5],[.74,.5],[.86,.84]]],['V ','b',[[.54,.15],[.54,.15],[.54,.15],[.54,.15],[.54,.15],[.95,.15]]],['R ','w',[[.95,.15],[.95,.15],[.95,.15],[.95,.15],[.95,.15],[.94,.45]]]],
 b:['G','P',[.38,.75],'V','V','V'],b2:['G ',[.8,.64],'P ',[.62,.25],'V ','V '],
 cap:['Links gooit G de bal in, rechts laat G hem stuiten','Gegooid? Dan speelt P hem onderarms in de korf','Gestuit? Dan speelt P hem bovenhands in de korf','Korf raken = 1, erdoor = 2; vangt afvanger V: 1 extra','Na elke actie draait iedereen een plek door','Eerste team met 15 punten wint']},
// Hoepelbal: team rood had geen hoepel en de hoepel werd niet samen opgepakt
'01965cff-7bac-7490-ad1a-923c10b4783c':{bk:'throw',
 mo:[['hoepel',[[.27,.5],[.24,.35],[.24,.35],[.24,.35],[.24,.35],[.3,.5]]],['hoepel',[[.75,.5]]]],
 p:[['A','a',[[.27,.37],[.24,.22],[.34,.2],[.34,.2],[.34,.2],[.3,.37]]],['B','a',[[.27,.63],[.18,.48],[.18,.48],[.26,.52],[.26,.52],[.3,.63]]],['C','b',[.75,.37]],['D','b',[.75,.63]]],
 b:['C',[.24,.35],'A','B',[.88,.62],[.88,.62]],
 cap:['C gooit onderhands in; A legt de hoepel waar de bal stuit','B speelt hem na de stuit onderarms naar A','A maakt een vang-gooi terug naar B','B speelt bovenhands hoog over het net','A en B pakken snel weer samen de hoepel op','De overkant doet hetzelfde']},
// Door en door: toverkoord lag dwars op het net in plaats van erboven, en de trainer die een nieuwe bal ingooit ontbrak
'01965cff-7bac-7490-ad1a-923c10c400c4':{bk:'high',o:[['vak',.5,.5,'',.03,1.1],['vak',.57,-.1,'koord',.001,.001],['kar',.4,1.12],['pylon',.01,.03],['pylon',.01,.5],['pylon',.01,.97],['pylon',.99,.03],['pylon',.99,.5],['pylon',.99,.97]],
 p:[['T','t',[.46,1.13]],['A','a',[[.24,.3],[.24,.3],[.24,.3],[.3,.34],[.3,.34],[.24,.3]]],['B','a',[.24,.72]],['C','b',[.76,.28]],['D','b',[.76,.72]]],
 b:['T','B','C','A','D',[.12,.5],[.12,.5]],b2:['T','T','T','T','T','T','B'],
 cap:['De bal wordt makkelijk ingegooid','Speel steeds over het toverkoord, 1 meter boven het net','Houd de bal zo lang mogelijk in het spel','Wie maakt de langste rally?','Oei, de bal valt op de grond','De trainer gooit direct een nieuwe bal in','En weer verder']},
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// Level 3, tweede helft: warming-up en eigen oefeningen (nagelopen tegen de tekst)
addMiniScripts({
// Pass volley: doordraaien van de tweetallen, onderarmse pass en de reserve waren niet te zien
'01965d01-4016-7ee2-a613-8cd51a086189':{bk:'throw',
 p:[['T','t',[.5,-.13]],['A','a',[[.18,.35],[.18,.35],[.18,.35],[.18,.35],[.82,.35]]],['B','a',[[.36,.6],[.36,.6],[.36,.6],[.36,.6],[.64,.6]]],
  ['C','b',[[.64,.35],[.64,.35],[.64,.35],[.64,.35],[.82,1.12]]],['D','b',[[.82,.65],[.82,.65],[.82,.65],[.82,.65],[.92,1.12]]],
  ['E','w',[[.12,1.12],[.12,1.12],[.12,1.12],[.12,1.12],[.18,.35]]],['F','w',[[.24,1.12],[.24,1.12],[.24,1.12],[.24,1.12],[.36,.6]]]],
 b:['T','A','B',[.88,.8],[.88,.8]],
 cap:['De trainer gooit de bal steeds aan dezelfde kant in','A passt de bal onderarms naar B','B speelt de bal over het net','Rally klaar: A en B een helft door, E en F erin, C en D eruit','De tweetallen die wachten, coachen de spelers in het veld']},
// Verlos tikspel: bevriezen en verlossen waren niet te zien
'01965d08-999e-7fe0-afb4-12d5023e594b':{net:false,
 p:[['T','t',[.5,-.13]],['X','b',[[.5,.45],[.5,.45],[.28,.36],[.42,.74],[.6,.8],[.76,.75]]],['V','s',[[.75,.2],[.75,.2],[.7,.3],[.55,.2],[.28,.24],[.3,.72]]],
  ['A','a',[[.12,.2],[.12,.2],[.22,.3],[.22,.3],[.22,.3],[.08,.55]]],['B','a',[[.15,.8],[.15,.8],[.25,.85],[.36,.8],[.36,.8],[.36,.8]]],
  ['C','a',[[.88,.25],[.88,.25],[.88,.25],[.94,.45]]],['D','a',[[.72,.85],[.72,.85],[.72,.85],[.9,.88]]]],
 cap:['X is tikker en doet de ogen dicht; de trainer wijst V aan','X tikt A: A blijft stilstaan als een standbeeld','X tikt ook B','V (de verlosser) tikt A aan','A mag weer meedoen; V gaat naar B','Speel meer rondes met een andere tikker en verlosser']},
// Ratten en raven: het sjabloon liet iedereen samen oversteken; twee rijen en het tikken ontbraken
'01965d08-999e-7fe0-afb4-12d502f4d9f7':{net:false,T:12,
 p:[['T','t',[.5,-.13]],
  ...[.15,.38,.62,.85].map((v,i)=>['_a'+i,'a',[[.44,v],[.44,v],[i===1?.74:.9,v],[.44,v],[i===2?.2:-.05,v]]]),
  ...[.15,.38,.62,.85].map((v,i)=>['_b'+i,'b',[[.56,v],[.56,v],[i===1?.79:1.05,v],[.56,v],[i===2?.25:.1,v]]])],
 cap:['Twee rijen tegenover elkaar: ratten (geel) en raven (rood)','"Ratten!" De ratten tikken, de raven rennen weg','Over je eigen achterlijn ben je veilig. Terug naar het midden','"Raven!" Nu tikken de raven en rennen de ratten weg','Luister goed: welke naam roept de trainer?']},
// Bal tikkertje: twee tikkers met bal en het overnemen van de bal ontbraken
'01965d0a-67f3-73e3-8acf-63d56fefdea3':{net:false,bk:'roll',
 p:[['X','b',[[.4,.4],[.25,.3],[.42,.12],[.45,.15]]],['Y','b',[[.65,.65],[.8,.7],[.66,.9],[.6,.88]]],
  ['A','a',[[.12,.2],[.2,.3],[.2,.3],[.32,.62]]],['B','a',[[.25,.8],[.2,.85],[.22,.8],[.28,.7]]],
  ['C','a',[[.9,.85],[.85,.75],[.85,.75],[.82,.35]]],['D','a',[[.8,.2],[.75,.15],[.85,.2],[.86,.25]]]],
 b:['X','X',[.22,.4],'A'],b2:['Y','Y',[.83,.63],'C'],
 cap:['X en Y tikken met de bal in de hand','Getikt! X en Y leggen de bal neer en rennen weg','A en C rapen de bal op en tikken de volgende','Blijf binnen de lijnen en let op elkaar']},
// Trefbal: af zijn, vangen en teruggooien van buiten het veld waren niet te zien
'01965d11-bc8d-7ad9-bde0-769d1ca0252b':{net:false,bk:'throw',T:14,
 p:[['A','a',[.36,.2]],['B','a',[[.2,.4],[.2,.4],[.2,.4],[.2,.4],[.2,.4],[.2,.4],[1.05,.62]]],['C','a',[.36,.72]],['D','a',[.2,.85]],
  ['E','b',[[.82,.55],[.82,.55],[.82,.55],[.76,.5],[.76,.5],[.76,.5],[.76,.5]]],['F','b',[[.7,.25],[.7,.25],[-.05,.3],[-.05,.3],[-.05,.3],[-.05,.3],[.68,.2]]],
  ['G','b',[[.65,.72],[.65,.72],[.65,.72],[.65,.72],[-.05,.7],[-.05,.7],[-.05,.7]]],['H','b',[.85,.85]]],
 b:['A','F',[.74,.42],'E','F','B',[.24,.5]],b2:['G','G','G','C','C','C','C'],
 cap:['A gooit F af (het hoofd telt niet)','F is af en gaat om het veld van de tegenstander staan','G gooit, maar C vangt de bal: dan is G af','G gaat ook naar buiten; E speelt de bal naar F','F gooit van buiten het veld B af','F mag terug in het veld; B is nu af','Is het veld van de tegenstander leeg? Dan win je']},
// Tennis: de trainer bracht de bal niet in en de wachtende spelers stonden niet achter hun speler
'01965d11-bc8d-7ad9-bde0-769d1d082413':{bk:'throw',
 p:[['T','t',[.5,-.13]],['A','a',[[.22,.45],[.22,.45],[.22,.45],[.22,.45]]],['_1','w',[-.05,.3]],['_2','w',[-.05,.5]],['_3','w',[-.05,.7]],
  ['B','b',[[.78,.45],[.78,.45],[.78,.5],[.78,.5]]],['_4','w',[1.05,.3]],['_5','w',[1.05,.5]],['_6','w',[1.05,.7]]],
 b:['T','A','B',[.24,.82]],
 cap:['De trainer brengt de bal in; de rest wacht achter het veld','A speelt direct onderarms terug, of vangt en gooit meteen','B speelt de bal ook meteen terug over het net','Bal op de grond = punt. Na 10 punten wissel je van kant']},
// Bruggetjes estafette: teams waren ongelijk (4 en 3), de tweede stond stil en B stapte niet over
'01965d13-9397-74c4-996d-24159554234b':{net:false,bk:'roll',
 p:[['A','a',[[.08,.25],[.48,.25]]],['B','a',[[.18,.25],[.18,.25],[.18,.25],[.58,.25],[.58,.25]]],['C','a',[.28,.25]],['D','a',[.38,.25]],
  ['E','b',[[.08,.75],[.48,.75]]],['F','b',[[.18,.75],[.18,.75],[.18,.75],[.58,.75],[.58,.75]]],['G','b',[.28,.75]],['H','b',[.38,.75]]],
 b:['A','A','B','B','C'],b2:['E','E','F','F','G'],
 cap:['A stapt met de bal over de liggende teamgenoten','Zij maken een bruggetje; A rolt de bal eronder naar B','Iedereen ligt weer; nu stapt B met de bal over','B rolt de bal onder de bruggetjes naar C','Welk team is als eerste bij de andere achterlijn?']},
// Inspelen over het net: twee groepjes van vier, opspelen en van plaats wisselen ontbraken
'01965d1a-f559-76aa-a7db-8f1aca771ca5':{bk:'throw',
 p:[...[['A','B','C','D',0],['E','F','G','H',.54]].flatMap(([a,b,c,d,y])=>{const h=.12+y,l=.36+y;return [
  [a,'a',[[.25,h],[.25,h],[.25,h],[.25,l],[.25,l],[.25,l]]],[b,'a',[[.18,l],[.18,l],[.18,l],[.18,h],[.18,h],[.18,h]]],
  [c,'b',[[.75,h],[.75,h],[.75,h],[.75,h],[.75,h],[.75,l]]],[d,'b',[[.82,l],[.82,l],[.82,l],[.82,l],[.82,l],[.82,h]]]];})],
 b:['A',[.32,.1],'C',[.68,.1],'B',[.25,.1]],b2:['E',[.32,.64],'G',[.68,.64],'F',[.25,.64]],
 cap:['A speelt de bal onderarms voor zichzelf op','A vangt en gooit de bal over het net naar C','A en B wisselen van plaats; C speelt de bal op','C vangt en gooit de bal over het net naar B','C en D wisselen van plaats; B speelt de bal op','Hoe vaak lukt het zonder dat de bal de grond raakt?']},
// Stuiterbal: de stuit na de muur was niet te zien en er stonden spelers zonder bal
'01965d24-126d-7839-8a77-9267e3b3ccda':{net:false,bk:'throw',o:[['muur',0,.5]],
 p:[['A','a',[[.3,.25],[.3,.25],[.3,.25],[.28,.3],[.28,.3]]],['B','a',[[.3,.75],[.3,.75],[.3,.75],[.28,.7],[.28,.7]]]],
 b:['A',[.02,.25],[.17,.32],'A',[.02,.3]],b2:['B',[.02,.75],[.17,.68],'B',[.02,.7]],
 cap:['Speel de bal onderarms tegen de muur','De bal komt terug en stuit op de grond','Loop erachter en neem hem na de stuit','Speel hem opnieuw onderarms tegen de muur','Houd het ritme vast en blijf bewegen']},
// Stuit-en-vangbal: hoepel ontbrak en in stap 2 van de tekst start A achter B, niet andersom
'01965d2d-3384-7cd0-8d7d-657736c29ac0':{net:false,bk:'throw',o:[['muur',.97,.5]],T:12,
 mo:[['hoepel',[[.71,.62],[.71,.62],[.81,.47],[.71,.62],[.71,.62],[.8,.68]]]],
 p:[['A','a',[[.52,.4],[.52,.4],[.52,.4],[.52,.62],[.52,.62],[.52,.62]]],['B','b',[[.68,.62],[.68,.62],[.78,.45],[.68,.62],[.68,.62],[.77,.66]]]],
 b:['A',[.96,.42],[.81,.45],'A',[.96,.6],[.8,.66]],
 cap:['A gooit de tennisbal met een strekworp tegen de muur','B vangt hem met de hoepel of tas','Gelukt? Dan gaat A achter de rug van B staan','A gooit van achter B: B ziet de bal pas laat','B vangt opnieuw','Daarna: B met de rug naar de muur, dan liggend op de buik']},
// Commando: niemand stond op de zijlijn en er gebeurde niets
'01965d2f-0734-76ee-9abf-730d1a0dc90f':{net:false,
 p:[['T','t',[.5,.5]],...[.08,.25,.42,.58,.75,.92].map((u,i)=>[i===4?'E':'_'+i,'a',i===4?[[u,0],[u,.22],[u,0],[u,.15],[u,1],[u,0]]:[[u,0],[u,.22],[u,0],[u,0],[u,0],[u,0]]])],
 cap:['"Commando: hinkelen!" Iedereen voert de opdracht uit','Weer klaarstaan op de zijlijn','"Hinkelen!" zonder commando: niets doen. E beweegt toch','E tikt snel de overkant aan','E sluit weer aan','Wissel af: liggen, koprol, zitten, blokken, smashen']},
// Kringrugby: de bal ging de kring rond; het zijn 6 in de kring, 2 ballen in het midden en 2 afpakkers erbuiten
'01965d36-7b8a-7cc9-8013-0dba3ff5a53c':{net:false,bk:'roll',
 p:[...[0,60,120,180,240,300].map((g,i)=>{const u=.5+.13*Math.cos(g*Math.PI/180),v=.5+.33*Math.sin(g*Math.PI/180);return ['_'+i,'a',[[u,v],[u-.035,v],[u-.035,v+.05],[u-.035,v+.05],[u-.035,v+.05]]];}),
  ['X','b',[[.22,.4],[.29,.45],[.31,.8],[.31,.8],[.31,.8]]],['Y','b',[[.82,.2],[.76,.25],[.69,.36],[.52,.45],[.8,.3]]]],
 b:[[.45,.55]],b2:[[.52,.44],[.52,.44],[.52,.44],'Y','Y'],
 cap:['Zes in de kring, hand in hand. X probeert bij een bal te komen','De kring schuift samen mee en houdt de opening dicht','Y glipt aan de andere kant naar binnen en pakt een bal','Y is eruit met de bal','De kring mag niet rennen, alleen samen verplaatsen']},
// Ogen dicht: het sjabloon liet iedereen samen oversteken; tweetallen, tik en achtervolging ontbraken
'01965d36-7b8a-7cc9-8013-0dba40575ee7':{net:false,
 p:[...[['A','X',.2],['B','Y',.5],['C','Z',.8]].flatMap(([a,x,u])=>{const m=u===.5;return [
  [a,'a',[[u,.16],[u,.05],[u,.5],[u,m?.72:1.12]]],[x,'b',[[u,-.1],[u,-.1],[u,.22],[m?.55:u,m?.68:.88]]]];})],
 cap:['X, Y en Z staan net buiten het veld met de ogen dicht. Tik!','Ogen open: A, B en C rennen weg, de ander erachteraan','Buiten het veld ben je veilig; B is getikt','Rustig aantikken en niet richting een muur rennen']},
// Turbo: paal aantikken, opgooien en de nieuwe bal van de trainer ontbraken; veel lijnen door elkaar
'01965d38-3482-7cdd-96d5-041085814cda':{bk:'throw',T:14,
 p:[['T','t',[.5,-.13]],['A','a',[[.2,.35],[.2,.35],[.2,.35],[.2,.35],[.2,.35],[.45,-.02],[.2,.35]]],['B','a',[[.32,.65],[.32,.65],[.32,.65],[.32,.65],[.32,.65],[.45,1.02],[.32,.65]]],
  ['C','b',[[.75,.3],[.75,.3],[.75,.3],[.75,.3],[.75,.3],[.86,1.12],[.86,1.12]]],['D','b',[[.75,.7],[.75,.7],[.75,.7],[.75,.7],[.84,.6],[.96,1.12],[.96,1.12]]],
  ['E','w',[[.58,1.12],[.58,1.12],[.58,1.12],[.58,1.12],[.58,1.12],[.72,.3],[.72,.3]]],['F','w',[[.68,1.12],[.68,1.12],[.68,1.12],[.68,1.12],[.68,1.12],[.75,.7],[.75,.7]]]],
 b:['T','A','B',[.38,.5],[.88,.5],'D','D'],b2:[null,null,null,null,null,'T','E'],
 cap:['De trainer gooit de bal in naar A en B','A speelt de bal onderarms omhoog, B vangt','B gooit de bal op voor zichzelf','B scoort met een aanval of een bovenhandse bal','A en B tikken de paal; C en D eruit met de bal, E en F erin','Het nieuwe team krijgt meteen een bal van de trainer','Tel hoe vaak jullie mogen blijven staan']},
// Speel en switch: één voor en één achter, en de bal via je teamgenoot, waren niet te zien
'01965d3f-8566-7320-9d07-c926262e0c9a':{bk:'throw',o:[0,1].flatMap(v=>[['pylon',0,v],['pylon',.5,v],['pylon',1,v]]),
 p:[['A','a',[.36,.35]],['B','a',[.14,.65]],['C','b',[.64,.65]],['D','b',[.86,.35]]],
 b:['D','B','A',[.41,.12],'D','C'],
 cap:['Speel 2 tegen 2: A en C voorin, B en D achterin','B verdedigt de bal naar teamgenoot A','A vangt en gooit de tweede bal omhoog','A speelt hem met een volleybalbeweging over het net','D verdedigt nu naar teamgenoot C','Of vang de eerste bal zelf. Houd hem hooguit 2 tellen vast']},
// On(e) against on(e): ingooi, opgooien en de wissel na elke rally ontbraken
'01965d3f-8566-7320-9d07-c9262650dc46':{bk:'throw',o:[0,1].flatMap(v=>[['pylon',0,v],['pylon',.5,v],['pylon',1,v]]),
 p:[['A','a',[[.24,.5],[.24,.5],[.24,.5],[.24,.5],[.14,1.12],[.14,1.12]]],['C','w',[[.3,1.12],[.3,1.12],[.3,1.12],[.3,1.12],[.24,.5],[.24,.5]]],
  ['B','b',[[.76,.5],[.76,.5],[.76,.5],[.76,.5],[.86,1.12],[.86,1.12]]],['D','w',[[.7,1.12],[.7,1.12],[.7,1.12],[.7,1.12],[.76,.5],[.76,.5]]]],
 b:['A','B',[.71,.3],[.14,.75],'A','A'],b2:['C','C','C','C','C','D'],
 cap:['A gooit de bal onderhands over het net naar B','B vangt en gooit de bal voor zichzelf op','B speelt de bal over het net; A kan er niet bij','Na elke rally wisselen: A en B eruit, C en D erin','C stond al klaar met een bal en gooit meteen in','Wissel elke 2 minuten van tegenstander']},
// Kingkong: de vier zones en het promoveren en degraderen waren niet te zien
'01965d41-57ff-7ffd-9042-9a85e6fc898e':{bk:'throw',T:12,
 o:[['vak',.25,.24,'3',.46,.44],['vak',.75,.24,'4',.46,.44],['vak',.25,.76,'1',.46,.44],['vak',.75,.76,'2',.46,.44]],
 p:[['T','t',[.5,-.13]],
  ...[['A','a',[.25,.76],[.25,.24]],['B','b',[.75,.76],[.25,.76]],['C','a',[.25,.24],[.75,.24]],['D','b',[.75,.24],[.75,.76]]].flatMap(([n,r,z,w])=>[[-.12,-.1],[.12,.1]].map((d,i)=>{const p=[z[0]+d[0],z[1]+d[1]],q=[w[0]+d[0],w[1]+d[1]];return [n+(i+1),r,[p,p,p,p,q]];}))],
 b:['C1','D1','C2',[.95,.4],[.95,.4]],b2:['A1','B1','A2',[.95,.94],[.95,.94]],
 cap:['Veld 1 speelt tegen veld 2 en veld 3 tegen veld 4','Hoog tempo; elk team houdt zijn eigen score bij','Speel 1 minuut met de regels van level 3','Fluit! Winnaars: 1-2 naar 3, 3-4 naar 4. Verliezers: 1 en 2','Wie staat er na 10 minuten op het KingKong-veld (4)?']},
// Pepernoten estafette: de lopers kwamen niet van de startlijn; hoedjes lagen niet verspreid
'0196c889-5500-7471-81d6-7337d3b7e133':{net:false,
 o:[.3,.45,.6,.75,.9].flatMap(u=>[['pylon',u,.15],['pylon',u,.5],['pylon',u,.85]]),
 p:[['A','a',[[.02,.28],[.41,.2],[-.02,.2],[-.08,.05],[-.08,.05]]],['B','a',[[-.05,.28],[-.05,.28],[-.01,.32],[.55,.42],[-.02,.3]]],['C','a',[[-.05,.44],[-.05,.44],[-.05,.44],[-.05,.44],[-.05,.44]]],
  ['D','b',[[.02,.72],[.56,.8],[-.02,.6],[-.1,1],[-.1,1]]],['E','b',[[-.05,.66],[-.05,.66],[-.01,.7],[.41,.58],[-.02,.66]]],['F','b',[[-.05,.82],[-.05,.82],[-.05,.82],[-.05,.82],[-.05,.82]]]],
 cap:['Per team rent één speler naar een hoedje','Pak één pepernoot, ren terug en tik een teamgenoot aan','Pas dan mag de volgende (B en E)','Ook zij brengen één pepernoot terug','Welk team heeft als eerste alle pepernoten?']},
// Bewegende pakjesboot: mat, duwers en de bal over het net ontbraken
'0196c88b-288e-7e5e-8a6e-16aae7eee204':{bk:'high',T:12,o:[['vak',.31,.5,'',.004,1],['vak',.69,.5,'',.004,1]],
 mo:[['mat',[[.31,.25],[.42,.25],[.58,.25],[.69,.25],[.69,.25],[.31,.25]]],['mat',[[.31,.78],[.42,.78],[.58,.78],[.69,.78],[.69,.78],[.31,.78]]]],
 p:[...[['K','a',.25],['L','b',.78]].flatMap(([k,r,y])=>[[k,r,[[.31,y],[.42,y],[.58,y],[.69,y],[.69,y],[.31,y]]],
  ...[-.15,0,.15].map((d,i)=>['_'+k+i,r,[[.23,y+d],[.34,y+d],[.5,y+d],[.61,y+d],[.77,y+d],[.39,y+d]]])])],
 b:['K','K','K','K','K','K'],b2:['L','L','L','L','L','L'],
 cap:['Drie kinderen duwen de mat met K erop naar het net','Mat onder het net door, bal erover: zelf weer vangen = punt','Duw door tot de 2-meterlijn','De duwers gaan naar de andere kant van de mat','En terug onder het net door, tot de andere 2-meterlijn','Bal gevallen? Dan wordt K (of L) matduwer']},
// Raak het pakje: het pakje aan de basket was niet te zien en iedereen heeft een eigen bal
'0196c892-7c5c-723d-8ea9-b041c80d2aa7':{net:false,bk:'throw',o:[['muur',1.02,.5],['korf',.93,.45],['kast',.93,.6]],
 p:[['A','a',[.6,.35]],['B','a',[.6,.85]],['C','a',[.38,.35]],['D','a',[.38,.85]]],
 b:['A',[.65,.2],[.92,.6],[.76,.42],'A'],b2:['B','B',[.65,.7],[.95,.95],'B'],
 cap:['Het pakje hangt aan de basket. A gooit de bal voor zich op','A smasht op het pakje: raak! Het team telt hardop','B gooit op en probeert het bovenhands: net mis','Haal je eigen bal op en probeer het nog een keer','Elk kind krijgt meer pogingen. Houd afstand van elkaar']},
// Triangeltikkertje: de driehoek die hand in hand draait was niet te zien
'm2':{net:false,
 p:[['X','b',[[.3,.5],[.5,.08],[.7,.5],[.45,.1],[.38,.37],[0.431,0.41]]],['A','a',[[0.58,0.5],[0.5,0.68],[0.42,0.5],[0.431,0.41],[0.431,0.41],[.3,.4]]],
  ['B','a',[[0.46,0.656],[0.431,0.41],[0.54,0.344],[0.569,0.41],[0.569,0.41],[0.569,0.41]]],['C','a',[[0.46,0.344],[0.569,0.41],[0.54,0.656],[0.5,0.68],[0.5,0.68],[0.5,0.68]]]],
 cap:['X kiest hardop: "Ik tik A!" en rent om de driehoek heen','A, B en C draaien hand in hand mee: A blijft ver weg','X gaat snel de andere kant op','B en C houden X tegen, maar X tikt A','Binnen 20 tellen gelukt: A wordt de nieuwe tikker','Laat de handen niet los, anders telt het als getikt']},
// Twee is te weinig, drie te veel: tweetallen, vluchter en het aansluiten waren niet te zien
'm3':{net:false,
 p:[['X','b',[[.12,.8],[.3,.8],[.42,.62],[.63,.8]]],['V','s',[[.25,.85],[.22,.3],[.22,.3],[.22,.3]]],
  ['A1','a',[[.36,.3],[.36,.3],[.66,.55],[.68,.88]]],['A2','a',[.29,.3]],['B1','a',[.87,.25]],['B2','a',[.8,.25]],['C1','a',[.9,.75]],['C2','a',[.83,.75]]],
 cap:['X jaagt op V. V sluit achteraan bij een tweetal aan: veilig!','Drie is te veel: de voorste (A1) moet wegrennen','X jaagt nu op A1','Getikt? Dan draaien tikker en vluchter om']},
// Lijnentikkertje: de lopers liepen niet over de lijnen
'm7':{net:false,T:12,
 p:[['T','t',[-.07,.5]],['X','b',[[.5,.45],[.6,.2],[.8,.13],[.94,.85],[.94,.85]]],['A','a',[[.1,0],[.3,0],[.45,0],[.2,0],[.2,0]]],['B','a',[[.5,.8],[.5,1],[.35,1],[.2,1],[.2,1]]],
  ['C','a',[[.6,0],[.75,0],[.84,0],[.7,.4],[.4,.8]]],['D','a',[[1,.2],[1,.5],[1,.75],[1,1],[1,1]]],['E','a',[[0,.85],[0,.6],[0,.4],[0,.2],[0,.2]]]],
 cap:['De lopers blijven op de lijnen, tikker X mag overal lopen','X tikt C','Nu zijn X en C allebei tikker','"Neus naar het net!" Loop door met je neus die kant op','Speel door tot bijna iedereen tikker is']},
// Code kraken: vier pylonen met opdracht, teams en de trainer met de code ontbraken
'm10':{net:false,T:12,o:[['vak',.09,.2,'2',.14,.32],['vak',.91,.2,'3',.14,.32],['vak',.09,.8,'1',.14,.32],['vak',.91,.8,'4',.14,.32],['pylon',-.03,.2],['pylon',1.03,.2],['pylon',-.03,.8],['pylon',1.03,.8]],
 p:[['T','t',[.5,.72]],...[.08,.22,.36].map((v,i)=>['_a'+i,'a',[[.12,v],[.47,v],[.12,v],[.38,v+.45],[.12,v+.58]]]),
  ...[[.84,.7],[.9,.92],[.96,.7]].map((q,i)=>['_b'+i,'b',[q,q,q,[.62,.53+i*.17],[.84+i*.04,.08+i*.12]]])],
 cap:['Geel kiest cijfer 2: samen sprinten naar de middenlijn','En terug. Rood doet bij cijfer 4 samen 10 sit-ups','Allebei vragen ze de trainer: klopt dit cijfer?','Goed: het volgende cijfer. Fout: kies een ander cijfer','Welk team kraakt als eerste de code van vijf cijfers?']},
// Pionnenroof: pylonen per verdediger, roven, tikken en af zijn waren niet te zien
'm13':{net:false,T:12,o:[['pylon',.62,.8],['pylon',.86,.8]],
 mo:[['pylon',[[.14,.8],[.14,.8],[.18,-.1],[.18,-.1],[.18,-.1]]],['pylon',[[.38,.8],[.38,.8],[.42,.5],[.38,.8],[.38,.8]]]],
 p:[['A','a',[[.14,-.08],[.14,.68],[.14,-.08]]],['B','a',[[.38,-.08],[.38,.68],[.38,.48],[-.06,.5],[-.06,.5]]],['C','a',[[.62,-.08],[.62,-.08],[.62,-.08],[.68,.6],[.56,-.08]]],['D','a',[.86,-.08]],
  ['W','b',[.14,1.08]],['X','b',[[.38,1.08],[.38,1.08],[.37,.62],[.38,1.08],[.38,1.08]]],['Y','b',[[.62,1.08],[.62,1.08],[.62,1.08],[.62,.86],[1.06,.5]]],['Z','b',[.86,1.08]]],
 cap:['A en B rennen naar een pylon','A brengt zijn pylon achter de eigen lijn; X tikt B','B is af en zet de pylon terug. Y stapt op C af','Y tikt niemand en is dus ook af; C is op tijd terug','Alle pylonen geroofd of alle rovers af? Dan wisselen']},
// Knijpers verzamelen: er is geen tikker, iedereen pakt bij iedereen
'm14':{net:false,
 p:[['A','a',[[.12,.25],[.29,.28],[.55,.15],[.68,.3],[.68,.3]]],['B','a',[[.4,.2],[.35,.3],[.2,.5],[.12,.75],[.12,.75]]],['C','a',[[.25,.8],[.42,.75],[.26,.6],[.3,.85],[.3,.85]]],
  ['D','a',[[.55,.7],[.48,.8],[.62,.85],[.55,.6],[.55,.6]]],['E','a',[[.85,.25],[.75,.45],[.73,.3],[.74,.35],[.74,.35]]],['F','a',[[.85,.8],[.82,.5],[.9,.7],[.85,.85],[.85,.85]]]],
 cap:['Iedereen heeft een knijper. A pakt die van B, C die van D','B speelt gewoon verder en pakt er een van C','A pakt ook de knijper van E','Gepakte knijpers hang je bij jezelf','Wie heeft er na 2 minuten de meeste?']},
// Pingpong in het groot: spelers en bal gingen langs de tafel in plaats van eroverheen
'm21':{net:false,bk:'throw',o:[['bank',.42,.43],['bank',.42,.57],['bank',.58,.43],['bank',.58,.57],['dikkemat',.42,.5],['dikkemat',.58,.5],['kast',.5,.45],['kast',.5,.55]],
 p:[['A','a',[[.27,.5],[.27,.5],[.27,.5],[.27,.5],[.27,.5],[.27,.5],[.14,.28]]],['B','a',[[.14,.72],[.14,.72],[.14,.72],[.14,.72],[.14,.72],[.14,.72],[.27,.5]]],['C','b',[[.73,.5],[.73,.5],[.73,.5],[.73,.5],[.73,.5],[.73,.5],[.86,.28]]],['D','b',[[.86,.72],[.86,.72],[.86,.72],[.86,.72],[.86,.72],[.86,.72],[.73,.5]]]],
 b:['A',[.58,.5],'C',[.42,.5],'A',[.68,.88],'D'],
 cap:['A slaat de bal over het "net" op de mat aan de overkant','Na één stuit is C aan de beurt','C slaat hem terug, ook met één stuit op de mat','A neemt de bal na de stuit','A slaat naast de tafel: punt voor C en D','Na elk punt schuift de volgende speler in','Kijk naar de bal na de stuit en ga er op tijd achter staan']},
// Washandje slaan: er vlogen ballen over en weer; het is een washandje, zonder bal
'm27':{net:false,o:[['bank',.36,.25],['bank',.76,.25]],
 mo:[['stoel',[[.34,.4],[.34,.4],[.4,.72],[.34,.4]]],['stoel',[[.74,.4],[.74,.4],[.8,.72],[.74,.4]]]],
 p:[['A','a',[[.24,.68],[.31,.52],[.31,.52],[.36,.25]]],['B','b',[[.36,.25],[.36,.25],[.36,.25],[.24,.68]]],['C','a',[[.64,.68],[.71,.52],[.71,.52],[.76,.25]]],['D','b',[[.76,.25],[.76,.25],[.76,.25],[.64,.68]]]],
 cap:['B en D staan op een bank met het washandje (vierkant) hoog','A en C slaan met gestrekte arm het washandje weg','Na 5 keer wissel je van plek','Je andere hand wijst eerst naar het washandje']},
// Team king: groepjes van 3 tot 5 met elk een bal in plaats van een kring van acht
'm43':{net:false,bk:'high',
 p:[['A','a',[.12,.5]],['B','a',[.25,.14]],['C','a',[.38,.5]],['D','a',[.25,.86]],['E','b',[.62,.5]],['F','b',[.75,.14]],['G','b',[.88,.5]],['H','b',[.75,.86]]],
 b:['A','B','C','D','A'],b2:['E','F','G',[.82,.78],'H'],
 cap:['Elk groepje speelt de bal bovenhands rond','Tel hardop hoe vaak het lukt zonder vallen','Bij rood valt de bal op de grond','Rood begint opnieuw te tellen, geel telt door','Welk groepje heeft na vijf minuten het record?']},
// In de korf toetsen en gooien: de bal ging nooit naar de korf en de trainer stond niet bij het net
'm46':{bk:'throw',T:18,
 mo:[['korf',[[.4,.3],[.4,.3],[.4,.3],[.44,.06],[.44,.06],[.44,.06],[.44,.06],[.44,.06],[.44,.06],[.44,.06]]]],
 p:[['T','t',[.45,.85]],['A','a',[.16,.5]],['M','b',[.44,.55]]],
 b:['T','A',[.4,.28],'T','A',[.44,.04],'T','A','M',[.44,.04]],
 cap:['De trainer gooit de bal aan naar mini A','A toetst de bal bovenhands in de korf','Zet daarna de korf op de buitenpositie','De trainer gooit opnieuw aan','A gooit de bal in de korf op de buitenpositie','Dan de laatste vorm: een nieuwe bal','De trainer gooit aan naar A','A toetst de bal naar midden-voor (M)','M gooit de bal in de korf op de buitenpositie','Na 3 minuten wisselen de rollen']},
// Vier vakken: de service, de stuit en het doorspelen naar een ander vak waren niet te zien
'm49':{bk:'throw',o:[['koord',.09,.5],['koord',.25,.5],['koord',.41,.5],['koord',.59,.5],['koord',.75,.5],['koord',.91,.5]],
 p:[['A','a',[[.02,.25],[.02,.25],[.2,.25]]],['B','a',[.2,.78]],['C','b',[.8,.22]],['D','b',[.84,.78]]],
 b:['A',[.7,.7],'D','C',[.3,.7],[.1,.92]],
 cap:['A serveert onderhands vanaf de achterkant van zijn vak','De bal mag één keer stuiten; D is aan de beurt','D speelt hem door naar een ander vak: naar C','C speelt onderarms of bovenhands naar het vak van B','B krijgt de bal niet goed weg: strafpunt voor B','Na vijf minuten: wie heeft de minste strafpunten?']},
// Service-pass in drietallen: de route 1-3-2-over het net en het doorschuiven ontbraken
'm54':{bk:'throw',o:[['kar',1.05,.2]],
 p:[['T','t',[1.05,.5]],['1','a',[[.36,.2],[.36,.2],[.36,.2],[.36,.2],[.36,.2],[.14,.5]]],['2','a',[[.36,.8],[.36,.8],[.36,.8],[.36,.8],[.36,.8],[.36,.2]]],['3','a',[[.14,.5],[.14,.5],[.14,.5],[.14,.5],[.14,.5],[.36,.8]]]],
 b:['T','1','3','2',[.8,.7],[.8,.7]],
 cap:['De trainer serveert onderhands naar mini 1','Mini 1 speelt de bal onderarms naar mini 3','Mini 3 speelt met een vang-gooibeweging naar mini 2','Mini 2 speelt de bal over het net','De rollen schuiven een plek door','Daarna serveert de trainer de volgende bal']},
});
// Actie circuit 3: materiaal stond niet bij het goede station (1 korf, 2 dikke mat, 3 doel, 4 service op matten)
Object.assign(window.SCENE_OVERRIDES['01965d48-aef9-70a9-8164-4ac8c644aebb']=window.SCENE_OVERRIDES['01965d48-aef9-70a9-8164-4ac8c644aebb']||{},{form:'circuit',action:'throw',objs:[{t:'korf',at:[[.05,.12],[.05,.34]]},{t:'dikkemat',at:[[.94,.2]]},{t:'doel',at:[[.97,.75]]},{t:'mat',at:[[.58,.58],[.58,.75]]},{t:'mat',at:[[.58,.92]]}]});
// ---------- 28-12-2026: weeklijst 6 ----------
addMiniScripts({
// Pass naar de ballenbak: de trainer gooit aan, de passer past naar de opvanger bij het net
'm72':{bk:'throw',T:13,o:[['kar',.45,.18]],
 p:[['T','t',[.18,.28]],['A','a',[[.16,.7],[.16,.7],[.2,.56],[.2,.56],[.42,.5]]],['C','a',[[.42,.5],[.42,.5],[.42,.5],[.42,.5],[.2,.56]]],['_1','a',[.06,.8]],['_2','a',[.04,.9]]],
 b:['T','T','A','C',[.46,.2]],
 cap:['De trainer staat klaar; de passer wacht in het veld','De trainer gooit de bal aan','De passer passt naar de opvanger bij het net','De opvanger legt de bal in de ballenbak','Wissel: de opvanger wordt passer']},
// Inspelen met een rondje: bovenhands inspelen, duiken rechtsachter, blok linksvoor
'm73':{bk:'throw',T:14,o:[['pylon',.28,.5],['pylon',.1,.8],['pylon',.44,.2]],
 p:[['T','t',[.56,.5]],['A','a',[[.28,.5],[.28,.5],[.1,.8],[.44,.2],[.04,.5]]],['_1','a',[.06,.28]],['_2','a',[.04,.62]]],
 b:['T',[.28,.42],[.1,.82],[.44,.22],'T'],
 cap:['De mini staat op de inspeelplek; de trainer gooit aan','Bovenhands inspelen met een aangooi','Naar rechtsachter: duik voor een lage bal','Naar linksvoor: zet een blok op een aangegooide bal','Terug in de rij; de volgende mini mag']}
});
