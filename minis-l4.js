// minis-l4.js – eigen animaties voor mini-oefeningen van level 4 (29-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, zelf hooghouden,
// vrije partijvormen) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// ---------- aanvallen ----------
// Over de mat (aanloop: kleine pas, grote pas over de mat, rempas)
'01965cd1-afa1-779c-9759-25d8027d2d76':{bk:'throw',o:[['mat',.3,.45]],
 p:[['H','w',[.46,.6]],['A','a',[[.12,.45],[.12,.45],[.24,.45],[.4,.45],[.4,.45]]],['B','a',[.05,.45]]],
 b:['A','H',[.46,.41],[.46,.41],[.8,.5]],
 cap:['A gooit de bal naar de hulptrainer','Hij gooit hem 1 meter boven het net; A loopt aan','Kleine pas vóór de mat, grote pas eroverheen','Rempas, springen en de bal over het net slaan','Haal je bal op en sluit weer aan']},
// Over de sloot (3-pas aanloop met de grote pas over de mat)
'01965cc8-860b-72f4-ab49-27513475d2d6':{net:false,o:[['mat',.4,.25],['mat',.4,.5],['mat',.4,.75]],
 p:[['A','a',[[.2,.25],[.33,.25],[.47,.25],[.52,.25]]],['B','a',[.12,.25]],['C','a',[.2,.5]],['D','a',[.2,.75]]],
 cap:['Links: kleine pas vóór de mat','Rechts: grote pas over de mat (de sloot)','Links: aansluitpas, dan zo verticaal mogelijk springen','Groepjes van max. 4: daarna is de volgende']},
// In de pas (aanloop en tennisbal over het net naar de kast)
'01965cd1-afa1-779c-9759-25d8036c5a7c':{bk:'high',o:[['kast',.75,.4],['kast',.75,.72]],
 p:[['A','a',[[.15,.4],[.38,.4],[.42,.4],[.42,.4]]],['V','b',[[.86,.42],[.86,.42],[.82,.38],[.82,.38]]],['B','a',[.15,.72]],['W','b',[.86,.72]]],
 b:['A','A',[.81,.36],'V'],
 cap:['Aanloop: links, rechts-links (tam, tadam)','Springen en de tennisbal over het net gooien','De vanger achter de kast vangt met zo min mogelijk stuiten','Daarna wissel je van rol']},
// Wham
'01965cd1-afa1-779c-9759-25d804413733':{bk:'throw',
 p:[['T','t',[.45,.56]],['A','a',[[.15,.45],[.38,.45],[.38,.45],[.78,.52],[.12,.72]]],['B','a',[.06,.45]],['C','a',[.06,.72]]],
 b:['T',[.44,.41],[.8,.5],'A','A'],
 cap:['De trainer gooit de bal omhoog; A maakt een aanloop','A smasht (focus op de laatste twee passen)','A haalt zijn eigen bal op','A sluit aan bij de tweede rij en gooit zelf op','Bouw op: 1-pas, 2-pas, 3-pas aanloop']},
// Het aanval spel (2 tegen 2)
'01965cd3-79cc-77d1-a26b-5b46a897fc8b':{bk:'throw',
 p:[['A','a',[[.2,.4],[.2,.42],[.2,.42],[.2,.42],[.37,.42],[.37,.42]]],['B','a',[[.3,.62],[.3,.62],[.3,.6],[.44,.55],[.44,.55],[.44,.55]]],['C','b',[.72,.45]],['D','b',[.78,.65]]],
 b:['C','A','B','B',[.42,.39],[.78,.62]],
 cap:['C gooit onderhands in vanachter de 3-meterlijn','A passt; B vangt','B rent met de bal naar het net','B gooit zelf op en geeft een set-up; A loopt aan','A smasht de bal over het net om te scoren','De setupper loopt steeds opnieuw naar het net']},
// Doeltjes smash (keepers in doelen van pylonen)
'01965cda-e03a-76ad-86b7-a552f905c374':{bk:'throw',o:[['pylon',.96,.22],['pylon',.96,.46],['pylon',.96,.54],['pylon',.96,.78]],
 p:[['A','a',[[.3,.38],[.32,.36],[.32,.36],[.9,.34]]],['B','a',[.3,.62]],['K','b',[[.9,.34],[.9,.34],[.9,.28],[.3,.38]]],['K2','b',[.9,.66]]],
 b:['A',[.33,.32],[.97,.28],'K'],
 cap:['A gooit voor zichzelf op en springt','A slaat op het doel; de keeper is te laat','Gescoord: A wordt keeper, de keeper valt nu aan','Kan de keeper passen en vangen? Dan duikt de aanvaller']},
// Smashball level 4 (3 tegen 3)
'01965e24-68bb-7d54-aabd-b3be2fd299d7':{bk:'throw',
 p:[['S','a',[[-.02,.82],[.22,.72],[.22,.72],[.22,.72],[.22,.72],[.22,.72]]],['A1','s',[.42,.5]],['A2','a',[.22,.3]],
  ['C','s',[.6,.5]],['D','b',[[.82,.3],[.8,.36],[.8,.36],[.8,.36],[.8,.36],[.8,.36]]],['E','b',[[.82,.7],[.82,.7],[.82,.7],[.66,.66],[.66,.66],[.66,.66]]]],
 b:['S','D','C','E','A2','A1'],
 cap:['Opslag onderhands van rechtsachter','D ontvangt naar setter C','C geeft een vang-gooi set-up naar E','E smasht naar de overkant','A2 verdedigt en speelt naar de eigen setter','Nu bouwt de andere kant een aanval op']},
// ---------- blokkeren ----------
// Killblock
'01965cf6-4f15-7102-b88c-caf65121968b':{bk:'throw',
 p:[['1','a',[.38,.5]],['2','b',[.56,.5]]],
 b:['1',[.5,.44],'1'],
 cap:['Speler 1 gooit de bal vlak boven het net aan','Speler 2 blokt met grote handen naar beneden','Speler 1 zit laag en vangt. Na 10 ballen wisselen']},
// Blokduel
'01965cf6-4f15-7102-b88c-caf6518a7faf':{bk:'throw',
 p:[['A','a',[.45,.5]],['B','b',[.55,.5]],['G','w',[.3,.72]]],
 b:['G',[.5,.46],[.72,.56]],
 cap:['G gooit de bal op de netrand tussen A en B','Beiden springen en duwen: A wint het duel!','Eerst 3 punten? Dan wissel je van aangooier']},
// Block and go
'01965cf6-4f16-7e4b-bba5-3e7588b5d910':{bk:'throw',
 p:[['G','w',[.62,.5]],['G2','w',[.65,.2]],['A','a',[[.45,.5],[.46,.48],[.4,.52],[.24,.6]]]],
 b:['G',[.5,.45],[.62,.62],[.62,.62]],b2:['G2','G2','G2','A'],
 cap:['De bal wordt onderhands aangegooid','A blokt hem recht voor zich','A draait zich snel om: een tweede bal in het achterveld','A verdedigt hem. 4 series, dan wisselen']},
// ---------- bovenhands ----------
// Korfvolley
'01965d7f-a683-7877-83fc-fd99691f8941':{net:false,bk:'high',o:[['korf',.86,.5]],
 p:[['A','a',[[.1,.35],[.3,.35],[.5,.35],[.68,.38],[.68,.38]]],['B','b',[[.1,.65],[.3,.62],[.5,.62],[.68,.6],[.68,.6]]]],
 b:['A','B','A','B',[.86,.5]],
 cap:['Start op de achterlijn en speel bovenhands over','Al spelend verplaats je samen richting de korf','Blijf overspelen tot je dichtbij bent','B speelt bovenhands op de korf','Bovenrand = 1 punt, door de korf = 3 punten']},
// Deense One on One (bovenhands)
'01965d7f-a683-7877-83fc-fd996a1590e2':{bk:'high',o:[['pylon',.2,.22],['pylon',.8,.22],['hoepel',.2,.78],['hoepel',.8,.78]],
 p:[['A','a',[[.3,.5],[.22,.27],[.3,.5],[.3,.5],[.3,.5]]],['B','b',[[.7,.5],[.7,.5],[.79,.74],[.7,.5],[.7,.5]]]],
 b:['A','B','A','B','A'],
 cap:['A speelt bovenhands over en rent om de pylon','B speelt terug en tikt de hoepel aan met zijn voet','A speelt weer over: nu het net aantikken','Na elke bal over het net doe je een opdracht','Bal fout? Een zijlijnspeler gooit snel een nieuwe in']},
// Set op de korf
'01965d7f-a683-7877-83fc-fd996a35afbc':{net:false,bk:'high',o:[['korf',.75,.42],['korf',.75,.72],['pylon',.06,.25],['pylon',.06,.75],['kar',.5,.92]],
 p:[['T','t',[.5,.15]],['A','a',[[.1,.3],[.38,.44],[.38,.44],[.7,.55],[.5,.86],[.1,.7]]],['B','a',[.1,.7]]],
 b:['T','A',[.75,.42],'A','A','A'],
 cap:['De trainer gooit aan; A loopt in vanuit rij 1','A speelt bovenhands op de korf: rand 1, erdoor 2','A loopt achter zijn bal aan','En stopt hem terug in de kar','A sluit aan in het andere rijtje','Om en om uit de rijtjes. Wie heeft eerst 10?']},
// Korfbal (stuiten en bovenhands op de korf)
'01965d81-7197-77a8-a501-c22ff5b81722':{bk:'bounce',o:[['korf',.2,.5],['korf',.8,.5],['kar',.05,.88],['kar',.95,.88]],
 p:[['S','w',[.36,.66]],['A','a',[[.45,.15],[.32,.42],[.32,.42],[.22,.58],[.64,.66]]],['B','a',[.48,.06]]],
 b:['S',[.33,.44],[.2,.48],'A','A'],
 cap:['De stuiter stuit de bal in het veld (1)','A komt ingelopen en speelt bovenhands op de korf (2)','Tegen = 1, in = 3; vangt A hem zelf: dubbel','A gaat naar de andere kant van het net om te stuiten','Aan de overkant staat ook een korf']},
// In het doel (vangen in de boodschappentas op de kast)
'01965d88-cf90-78e9-80f4-0bdf9c79502f':{net:false,bk:'high',o:[['mat',.15,.5],['pylon',.42,.44],['kast',.75,.5],['mat',.15,.85],['pylon',.42,.8]],
 p:[['G','a',[.15,.5]],['S','a',[.42,.55]],['K','b',[.75,.5]]],
 b:['G','S',[.42,.43],'K'],
 cap:['Vanaf de mat gooit G onderhands aan naar S bij de pylon','S vangt en gooit voorzichtig zelf op','S speelt bovenhands met een ruime boog naar de kast','K vangt in de boodschappentas. 2 gevangen? Wisselen']},
// ---------- onderarms ----------
// Deense One on One (onderarms)
'01966695-0ceb-73fa-aba4-e3fa6483938a':{bk:'high',
 p:[['A','a',[[.25,.5],[.44,.5],[.25,.5],[.44,.5]]],['B','b',[[.75,.5],[.75,.5],[.56,.5],[.75,.5]]]],
 b:['A','B','A','B'],
 cap:['A passt onderarms over het net en tikt het net aan','B passt terug en tikt het net aan','A is weer terug en passt opnieuw','Gecontroleerd terugpassen en blijven bewegen']},
// Ren je rot
'01966695-0ceb-73fa-aba4-e3fa64ddf5ec':{bk:'throw',o:[['pylon',.42,.78],['pylon',.58,.78]],
 p:[['N1','a',[[.42,.3],[.22,.4],[.15,.5],[.15,.5]]],['N2','a',[.42,.45]],['N3','a',[.42,.6]],['P','a',[[.15,.5],[.17,.48],[.17,.48],[.42,.72]]],
  ['_1','b',[.58,.3]],['_2','b',[.58,.45]],['_3','b',[.58,.6]],['_4','b',[.85,.5]]],
 b:['N1','P',[.17,.36],'P'],
 cap:['De voorste gooit de bal in het veld en gaat achterin','P speelt onderarms omhoog en vangt','P loopt naar de pylon achter het rijtje','Wie haalt de meeste vangballen?']},
// Dubbele kans (twee ballen: recht vooruit en zijwaarts)
'01966696-e277-7cd7-af5b-70b4ee36c0d7':{bk:'throw',o:[['korf',.4,.15],['korf',.4,.85],['pylon',.05,.5],['kar',.55,.95]],
 p:[['T','t',[.45,.5]],['P','a',[[.2,.5],[.2,.5],[.2,.5],[.2,.68],[.2,.68]]],['V1','w',[.47,.1]],['V2','w',[.47,.9]],['Q','a',[.08,.5]]],
 b:['T','P',[.4,.15],'V1','V1'],b2:['T','T','T','P',[.4,.85]],
 cap:['De trainer gooit de eerste bal recht vooruit','P passt onderarms richting de linkerkorf','De tweede bal komt 3 meter zijwaarts','P passt naar de rechterkorf','Afvangers leggen de bal in de kar; P sluit achteraan']},
// Eerst onderarms spelen
'0196669e-3b08-7672-822c-d03d91520050':{bk:'throw',o:[['kar',.1,.9],['pylon',.85,.3],['pylon',.85,.5],['pylon',.85,.7]],
 p:[['T','t',[.7,.5]],['A','a',[[.42,.5],[.25,.5],[.4,.5],[.4,.5],[.4,.5],[.42,.48]]]],
 b:['T','A','A',[.1,.88],[.1,.88],[.1,.88]],b2:[null,null,null,'A',[.44,.4],[.85,.3]],
 cap:['De trainer gooit over het net; A beweegt achterwaarts','A passt naar voren (1 m van het net) en vangt (2)','A gooit op en passt in de ballenkar in de hoek (3)','Volgende bal: A speelt onderarms richting het net (4)','A smasht de bal over het net naar de pylonen (5)','Pass én smash gelukt en pylon geraakt: punt']},
// Pass met beloning
'01a0a491-1a39-716d-8423-216655931d61':{bk:'throw',o:[['pylon',.85,.3],['pylon',.85,.5],['pylon',.85,.7],['kar',.95,.9]],
 p:[['T','t',[.7,.5]],['P','a',[[.42,.4],[.22,.35],[.22,.35],[.38,.42],[.38,.42]]],['S','s',[.44,.6]]],
 b:['T','P','S',[.44,.4],[.85,.3]],
 cap:['Tik op de bal: P gaat naar achteren; de trainer gooit','P speelt onderhands naar het net','S vangt en geeft een self-set','P loopt naar voren en valt aan op de pylonen','Na 5 keer doordraaien van positie']},
// ---------- serveren ----------
// Serveer in de kar
'0196669e-3b08-7672-822c-d03d9316e3d4':{bk:'throw',
 mo:[['kar',[[.78,.5],[.8,.35],[.8,.35]]]],
 p:[['A','a',[[-.03,.5],[-.03,.5],[.84,.42]]],['K','b',[[.82,.58],[.84,.42],[-.03,.5]]],['B','a',[-.03,.3]],['C','a',[-.03,.7]]],
 b:['A',[.8,.34],[.8,.34]],
 cap:['A serveert naar de ballenkar','De bestuurder rijdt mee en vangt hem in de kar','Gevangen? A en de bestuurder wisselen']},
// Van voor naar achter
'019666a0-0962-7087-8b79-dc9809a0335c':{bk:'throw',o:[['mat',.7,.5]],
 mo:[['pylon',[[.25,.57],[.25,.57],[.25,.57],[.19,.57]]]],
 p:[['S','a',[[.25,.5],[.25,.5],[.7,.5],[.7,.5]]],['M','a',[[.7,.5],[.7,.5],[.25,.5],[.19,.5]]]],
 b:['S','M','M','M'],
 cap:['S serveert naar de speler op de mat','Gevangen = 1 punt. Wissel van plek','Allebei geserveerd? Pylon 1 meter naar achter','Wie komt het verst van het net?']},
// Verrassingsservice (vangen zonder eerst te kijken)
'019666a7-70b3-73e1-9442-478b8a2fa3bc':{net:false,bk:'throw',o:[['muur',.97,.5],['pylon',.75,.58]],
 p:[['S','a',[.25,.5]],['A','b',[[.78,.5],[.78,.5],[.84,.46]]]],
 b:['S',[.96,.44],'A'],
 cap:['S serveert bovenhands tegen de muur achter A','A staat met de rug naar S en vangt zonder eerst te kijken','Op de grond = punt S, gevangen = punt A. Daarna wisselen']},
// 1-2-3-4
'019666a7-70b3-73e1-9442-478b8b948528':{bk:'throw',
 o:[['vak',.62,.28,'1',.22,.46],['vak',.86,.28,'2',.22,.46],['vak',.62,.72,'3',.22,.46],['vak',.86,.72,'4',.22,.46]],
 p:[['T','t',[.45,1.06]],['A','a',[-.03,.5]],['B','a',[-.03,.25]]],
 b:['A','A',[.86,.74]],
 cap:['De trainer roept een cijfer: "4!"','A serveert in vak 4','Gelukt = punt. Wissel regelmatig van serveerder']},
// ---------- verdedigen ----------
// Rennen en duiken
'019666b0-8a81-7bf0-94da-aed2d1600dfd':{bk:'throw',o:[['pylon',.2,.28]],
 p:[['A','a',[[.24,.5],[.18,.32],[.26,.28],[.38,.56]]],['B','b',[.65,.5]]],
 b:['B','B','B',[.38,.6]],
 cap:['A start op 5 meter van het net','A loopt om de pylon heen','Nu gooit of tikt B de bal over het net','A duikt en speelt de bal voor hij de grond raakt']},
// Kom eronder! (dalende bal vanaf de bank)
'019666b0-8a81-7bf0-94da-aed2d1fab9a6':{bk:'throw',o:[['bank',.6,.5],['kar',.2,.9]],
 p:[['A','b',[.6,.5]],['B','a',[[.22,.5],[.28,.6],[.2,.84]]],['C','a',[.08,.4]],['D','a',[.08,.6]]],
 b:['A',[.29,.63],'B'],
 cap:['A gooit vanaf de bank met een dalende baan over het net','B duikt en raakt de bal vóór de stuit','B stopt de bal in de kar. Na 9 keer wisselen']},
// Speedduiken
'019666b0-8a81-7bf0-94da-aed2d29c311d':{bk:'throw',o:[['kar',.38,.92]],
 p:[['T','t',[.45,.72]],['A','a',[[.15,.3],[.3,.42],[.38,.45],[.72,.52]]],['B','a',[.06,.3]]],
 b:['T',[.31,.44],[.31,.44],[.31,.44]],b2:['T','T',[.56,.32],[.72,.48]],
 cap:['De trainer gooit laag en kort in de looprichting','A duikt; meteen komt er een hoge tweede bal','A staat op en loopt onder het net door','A houdt ook deze bal van de grond']},
// Eronderdoor
'019666b2-587b-7303-981e-7fc0a1b46fd5':{net:false,bk:'high',
 p:[['A','a',[.5,.5]],['B','b',[[.38,.5],[.5,.52],[.64,.52]]]],
 b:['B',[.58,.4],[.65,.5]],
 cap:['B gooit de bal over A heen','B duikt onder A door','En verdedigt de bal voor hij de grond raakt']},
// ---------- tactiek ----------
// 3 tegen 3 met aanvalsdekking (blok = dikke mat boven het net)
'01965e08-edad-7bcd-999d-2a56c4622c48':{bk:'throw',o:[['dikkemat',.52,.2],['dikkemat',.52,.8]],
 p:[['S','s',[[.42,.55],[.42,.55],[.38,.38],[.36,.32],[.36,.32]]],['A','a',[[.3,.15],[.42,.2],[.42,.2],[.42,.2],[.42,.2]]],['RA','a',[[.15,.75],[.15,.75],[.25,.45],[.25,.45],[.25,.42]]]],
 b:['S',[.43,.17],[.51,.2],'S','RA'],
 cap:['De spelverdeler gooit aan voor een aanval op linksvoor','A slaat de bal in het blok (de dikke mat)','Aanvalsdekking: S dichtbij, RA iets verder','S speelt de terugkaatsende bal op (1); RA vangt (2)','Na elke poging een plekje doordraaien']},
// Aanvalluh 3-tal
'01965dff-cb54-717e-9a19-3c9c7a084f35':{bk:'throw',o:[['kar',.95,.9]],
 p:[['T','t',[.7,.5]],['P','a',[.2,.5]],['S','s',[.42,.55]],['A','a',[[.3,.18],[.3,.18],[.3,.18],[.4,.22],[.4,.22]]]],
 b:['T','P','S',[.42,.19],[.8,.62]],
 cap:['De trainer brengt de bal makkelijk in','De eerste speler passt naar de spelverdeler','Set naar linksvoor: vangen, opgooien, bovenhands','A speelt de bal over het net','A legt de bal in de kar; allen sluiten achter het veld aan']},
// ---------- warming-up ----------
// Twee ballen estafette
'01965e12-2516-7d64-a58c-ea5e52b65683':{bk:'high',
 p:[['A','a',[[.4,.3],[.62,.3],[.98,.3],[.36,.3]]],['B','a',[[.3,.3],[.3,.3],[.3,.3],[.42,.3]]],['C','b',[.4,.7]],['D','b',[.3,.7]]],
 b:['A',[.63,.24],'A','B'],b2:['A',[.63,.36],'A','B'],
 cap:['A gooit twee ballen over het net en loopt eronderdoor','Tegelijk gevangen? Ren naar de achterlijn','En weer terug','Nu is B aan de beurt. Mislukt? Ballen naar de volgende']},
// Door de poort (aanval tussen de antennes)
'01965e1b-48b5-7d56-95a1-32369334a506':{bk:'throw',o:[['vak',.5,.5,'',.03,.5],['kar',.42,1.04]],
 p:[['T','t',[.5,1.06]],['A','a',[[.22,.5],[.24,.5],[.37,.47],[.37,.47],[.75,.5]]],['V','b',[[.78,.5],[.78,.5],[.78,.5],[.76,.52],[.45,.98]]],['B','a',[.1,.5]]],
 b:['A',[.25,.38],[.4,.4],'V','V'],
 cap:['A passt de bal voor zichzelf omhoog','Self-set richting het net','Aanval door de poort; V vangt = punt','V legt de bal bij de trainer; A wordt de nieuwe vanger','Welke groep heeft als eerste 10 punten?']},
// Gevangenis
'm31':{bk:'throw',o:[['pylon',.62,.2],['pylon',.9,.2],['pylon',.62,.8],['pylon',.9,.8],['vak',.76,.5,'gevangenis',.28,.6]],
 p:[['T','t',[.45,.62]],['A','a',[[.2,.5],[.38,.45],[.38,.45],[.2,.62]]],['B','a',[.1,.5]],['G','b',[.76,.62]]],
 b:['T',[.43,.42],[.7,.32],[.7,.32]],
 cap:['De trainer gooit de bal aan als set-up','A slaat of speelt de bal in de gevangenis','Op de grond in de gevangenis? A blijft vrij','Lukt het niet, dan moet A de gevangenis in']}
});
