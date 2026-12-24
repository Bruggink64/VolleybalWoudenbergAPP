// minis-l4.js – eigen animaties voor mini-oefeningen van level 4 (29-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, zelf hooghouden,
// vrije partijvormen) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// Blok en land (eigen oefening)
'm66':{bk:'throw',T:12,
 p:[['A','b',[.58,.3]],['K','a',[[.44,.3],[.45,.3],[.33,.38],[.28,.42],[.28,.42]]],['G','b',[.78,.62]],['S','s',[.42,.72]]],
 b:['A',[.49,.3],[.68,.14],[.68,.14],[.68,.14]],b2:['G','G','G','K','S'],
 cap:['A gooit strak over het net: K springt en blokt','K landt op twee voeten en stapt meteen van het net af','G gooit de tweede bal in; K gaat erachter staan','K passt onderarms naar spelverdeler S','Na 6 keer draait iedereen een plek door']},
// Van aanval naar verdediging (eigen oefening)
'm67':{bk:'throw',T:15,
 p:[['T','t',[.62,-.07]],['S','s',[.42,.5]],['A','a',[[.2,.24],[.2,.24],[.28,.18],[.41,.2],[.41,.2],[.2,.24],[.2,.24]]],['B','a',[.18,.74]],
  ['D','b',[[1.04,.5],[.88,.4],[.84,.38],[.84,.38],[.84,.38],[.84,.38],[.84,.38]]],['E','b',[.62,.5]],['F','b',[.82,.78]]],
 b:['D','B','S',[.44,.19],'F','F','F'],b2:['T','T','T','T','T','B','S'],
 cap:['D serveert; B schuift achter de bal','B passt naar spelverdeler S bij het net','S geeft een set-up; A loopt aan','A valt aan, F vangt de bal','Meteen terug! De trainer gooit een tweede bal in','B speelt ook deze bal naar S: 2 punten','Na 5 beurten wisselen de teams van taak']},
// Pass op een echte bovenhandse service (eigen oefening)
'm68':{bk:'throw',T:12,o:[['hoepel',.41,.6]],
 p:[['S','b',[[1.04,.35],[1.04,.35],[1.04,.35],[1.04,.35],[.18,.34]]],['P','a',[[.18,.34],[.16,.46],[.16,.46],[.16,.46],[.41,.6]]],['V','w',[[.41,.72],[.41,.72],[.41,.6],[.41,.6],[1.04,.35]]]],
 b:['S','P','V','V','V'],
 cap:['S serveert bovenhands; P schuift achter de bal','P passt onderarms naar de hoepel','V vangt: in de hoepel = 2 punten, ernaast = 1','Na 3 services doordraaien: S past, P vangt, V serveert','Nu serveert V. Wie haalt de meeste punten?']},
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
// ---------- onderarms ----------
// Deense One on One (onderarms)
'01966695-0ceb-73fa-aba4-e3fa6483938a':{bk:'high',
 p:[['A','a',[[.25,.5],[.44,.5],[.25,.5],[.44,.5]]],['B','b',[[.75,.5],[.75,.5],[.56,.5],[.75,.5]]]],
 b:['A','B','A','B'],
 cap:['A passt onderarms over het net en tikt het net aan','B passt terug en tikt het net aan','A is weer terug en passt opnieuw','Gecontroleerd terugpassen en blijven bewegen']},
// Pass met beloning
'01a0a491-1a39-716d-8423-216655931d61':{bk:'throw',o:[['pylon',.85,.3],['pylon',.85,.5],['pylon',.85,.7],['kar',.95,.9]],
 p:[['T','t',[.7,.5]],['P','a',[[.42,.4],[.22,.35],[.22,.35],[.38,.42],[.38,.42]]],['S','s',[.44,.6]]],
 b:['T','P','S',[.44,.4],[.85,.3]],
 cap:['Tik op de bal: P gaat naar achteren; de trainer gooit','P speelt onderhands naar het net','S vangt en geeft een self-set','P loopt naar voren en valt aan op de pylonen','Na 5 keer doordraaien van positie']},
// ---------- serveren ----------
// Verrassingsservice (vangen zonder eerst te kijken)
'019666a7-70b3-73e1-9442-478b8a2fa3bc':{net:false,bk:'throw',o:[['muur',.97,.5],['pylon',.75,.58]],
 p:[['S','a',[.25,.5]],['A','b',[[.78,.5],[.78,.5],[.84,.46]]]],
 b:['S',[.96,.44],'A'],
 cap:['S serveert bovenhands tegen de muur achter A','A staat met de rug naar S en vangt zonder eerst te kijken','Op de grond = punt S, gevangen = punt A. Daarna wisselen']},
// ---------- verdedigen ----------
// Kom eronder! (dalende bal vanaf de bank)
'019666b0-8a81-7bf0-94da-aed2d1fab9a6':{bk:'throw',o:[['bank',.6,.5],['kar',.2,.9]],
 p:[['A','b',[.6,.5]],['B','a',[[.22,.5],[.28,.6],[.2,.84]]],['C','a',[.08,.4]],['D','a',[.08,.6]]],
 b:['A',[.29,.63],'B'],
 cap:['A gooit vanaf de bank met een dalende baan over het net','B duikt en raakt de bal vóór de stuit','B stopt de bal in de kar. Na 9 keer wisselen']},
// Eronderdoor
'019666b2-587b-7303-981e-7fc0a1b46fd5':{net:false,bk:'high',
 p:[['A','a',[.5,.5]],['B','b',[[.38,.5],[.5,.52],[.64,.52]]]],
 b:['B',[.58,.4],[.65,.5]],
 cap:['B gooit de bal over A heen','B duikt onder A door','En verdedigt de bal voor hij de grond raakt']},
// ---------- tactiek ----------
// ---------- warming-up ----------
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
addMiniScripts({
// ---------- aanvallen ----------
// Sit and jump: sjabloon liet niemand zitten of springen
'01965cd1-afa1-779c-9759-25d8029bb4bf':{o:[['kast',.3,.3],['kast',.3,.7]],
 p:[['A','a',[[.3,.3],[.34,.3],[.4,.3],[.15,.12]]],['B','a',[[.3,.7],[.34,.7],[.4,.7],[.15,.88]]],['C','a',[[.15,.38],[.15,.38],[.15,.38],[.3,.3]]],['D','a',[[.15,.62],[.15,.62],[.15,.62],[.3,.7]]]],
 cap:['A en B zitten: eerst de hak van de rechtervoet neer','Linkervoet iets voorbij de rechter en direct springen','A en B sluiten aan; C en D gaan klaarzitten','Let op een snelle armzwaai en afzet, armen hoog']},
// Wham: A sloot vooraan in de tweede rij aan, maar gooide daar niet op voor een teamgenoot
'01965cd1-afa1-779c-9759-25d804413733':{bk:'throw',
 p:[['T','t',[.45,.46]],['A','a',[[.15,.32],[.37,.32],[.37,.32],[.78,.4],[.45,.86],[.45,.86],[.45,.86]]],['B','a',[.06,.32]],['C','a',[[.15,.7],[.15,.7],[.15,.7],[.15,.7],[.15,.7],[.37,.7],[.37,.7]]],['D','a',[.06,.7]]],
 b:['T',[.43,.28],[.8,.38],'A','A',[.43,.68],[.8,.66]],
 cap:['De trainer gooit de bal omhoog; A maakt een aanloop','A smasht (focus op de laatste twee passen)','A haalt zijn eigen bal op','A gaat met de bal naar de tweede rij','A gooit de bal zelf op voor teamgenoot C','C smasht en haalt daarna ook zijn bal op','Bouw op: 1-pas, 2-pas, 3-pas aanloop']},
// Het aanval spel: de 2 veldjes in de lengte en de 5 pylonen ontbraken
'01965cd3-79cc-77d1-a26b-5b46a897fc8b':{bk:'throw',o:[['pylon',.06,.52],['pylon',.28,.52],['pylon',.5,.52],['pylon',.72,.52],['pylon',.94,.52]],
 p:[['A','a',[[.18,.2],[.18,.2],[.18,.2],[.18,.2],[.36,.18],[.36,.18]]],['B','a',[[.3,.38],[.3,.38],[.3,.38],[.45,.32],[.45,.32],[.45,.32]]],['C','b',[.8,.16]],['D','b',[.74,.36]],
  ['_1','a',[.18,.72]],['_2','a',[.32,.86]],['_3','b',[.8,.7]],['_4','b',[.7,.86]]],
 b:['C','A','B','B',[.41,.13],[.78,.3]],
 cap:['Twee veldjes. C gooit in vanachter de 3-meterlijn','A passt; B vangt','B rent met de bal naar het net','B gooit zelf op en geeft een set-up; A loopt aan','A smasht de bal over het net om te scoren','De setupper loopt steeds opnieuw naar het net']},
// ---------- bovenhands ----------
// Deense One on One (bovenhands): bij 'nu het net aantikken' bewoog niemand; volgorde en zijlijnspeler ontbraken
'01965d7f-a683-7877-83fc-fd996a1590e2':{bk:'high',o:[['pylon',.18,.2],['pylon',.82,.2],['hoepel',.2,.78],['hoepel',.8,.78]],
 p:[['A','a',[[.3,.5],[.46,.5],[.3,.5],[.21,.74],[.3,.5],[.13,.14],[.3,.5]]],['B','b',[[.7,.5],[.7,.5],[.54,.5],[.7,.5],[.79,.74],[.7,.5],[.87,.14]]],['Z','w',[.42,1.07]]],
 b:['A','B','A','B','A','B','A'],
 cap:['Opdracht 1: A speelt over en tikt het net aan','B speelt terug en tikt ook het net aan','Opdracht 2: na je bal met je voet de hoepel aantikken','B speelt terug en tikt zijn hoepel aan','Opdracht 3: na je bal om de pylon rennen','B speelt terug en rent ook om zijn pylon','Na 1,5 min een andere opdracht. Bal fout? Z gooit in']},
// Set op de korf: de bal vloog uit de kar mee naar de rij en rij 2 kwam nooit aan de beurt
'01965d7f-a683-7877-83fc-fd996a35afbc':{net:false,bk:'high',o:[['korf',.75,.42],['korf',.75,.72],['pylon',.06,.16],['pylon',.06,.84],['kar',.5,.92]],
 p:[['T','t',[.5,.15]],['A','a',[[.1,.3],[.38,.44],[.38,.44],[.7,.55],[.5,.8],[.03,.7]]],['B','a',[[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.1,.7],[.38,.5]]],['C','a',[[.03,.3],[.03,.3],[.03,.3],[.03,.3],[.1,.3],[.1,.3]]]],
 b:['T','A',[.75,.42],'A',[.5,.92],[.5,.92]],b2:[null,null,null,null,'T','B'],
 cap:['De trainer gooit aan; A loopt in vanuit rij 1','A speelt bovenhands op de korf: rand 1, erdoor 2','A loopt achter zijn bal aan','En stopt hem terug in de kar','A sluit aan in het andere rijtje; nu is B aan de beurt','Om en om uit de rijtjes. Wie heeft eerst 10?']},
// Korfbal: de wachtende speler stond op het net
'01965d81-7197-77a8-a501-c22ff5b81722':{bk:'bounce',o:[['korf',.2,.5],['korf',.8,.5],['kar',.05,.88],['kar',.95,.88]],
 p:[['S','w',[.36,.7]],['A','a',[[.42,.24],[.32,.42],[.32,.42],[.22,.6],[.64,.7]]],['B','a',[.42,.09]]],
 b:['S',[.33,.44],[.2,.48],'A','A'],
 cap:['De stuiter stuit de bal in het veld (1)','A komt ingelopen en speelt bovenhands op de korf (2)','Tegen = 1, in = 3; vangt A hem zelf: dubbel','A gaat naar de andere kant van het net om te stuiten','Aan de overkant staat ook een korf']},
// In het doel: 'speler bij het net' zonder net getekend, tweede team ontbrak
'01965d88-cf90-78e9-80f4-0bdf9c79502f':{bk:'high',o:[['mat',.12,.3],['mat',.12,.7],['pylon',.47,.04],['pylon',.47,.98],['kast',.42,.44],['kast',.42,.58]],
 p:[['G1','a',[.12,.3]],['S1','a',[.42,.12]],['K1','a',[.42,.42]],['G2','b',[.12,.7]],['S2','b',[.42,.88]],['K2','b',[.42,.58]]],
 b:['G1','S1',[.38,.12],'K1'],b2:['G2','S2',[.38,.88],'K2'],
 cap:['Vanaf de mat gooit G onderhands aan naar S bij het net','S vangt en gooit voorzichtig zelf op','S speelt bovenhands met een ruime boog naar de kast','K vangt in de boodschappentas. 2 gevangen? Wisselen']},
// ---------- onderarms ----------
// Ren je rot: P en N1 stonden over elkaar, vangen niet te zien, rij schoof niet op
'01966695-0ceb-73fa-aba4-e3fa64ddf5ec':{bk:'throw',o:[['pylon',.42,.78],['pylon',.58,.22]],
 p:[['N1','a',[[.42,.25],[.3,.14],[.16,.25],[.12,.5],[.12,.5]]],['N2','a',[[.42,.42],[.42,.42],[.42,.42],[.42,.42],[.42,.25]]],['N3','a',[[.42,.59],[.42,.59],[.42,.59],[.42,.59],[.42,.42]]],['P','a',[[.12,.5],[.16,.52],[.22,.54],[.22,.54],[.42,.59]]],
  ['_1','b',[.58,.75]],['_2','b',[.58,.58]],['_3','b',[.58,.41]],['_4','b',[.88,.5]]],
 b:['N1','P',[.23,.36],'P','P'],
 cap:['N1 gooit de bal in het veld en gaat achterin staan','P speelt de bal onderarms omhoog','P vangt de bal: 1 vangbal','P sluit aan bij de pylon; het rijtje schuift op','Wie haalt de meeste vangballen in 1 minuut?']},
// Dubbele kans: 2 groepen met elk 1 korf (2 afvangers) en 1 pylon (4 spelers); afvangers brengen de bal naar de kar
'01966696-e277-7cd7-af5b-70b4ee36c0d7':{bk:'throw',o:[['korf',.42,.7],['pylon',.2,.12],['kar',.3,1.05],['korf',.58,.3],['pylon',.8,.88]],
 p:[['T','t',[.46,.28]],['P','a',[[.2,.3],[.2,.3],[.2,.3],[.2,.82],[.2,.82],[-.04,.3]]],['Q','a',[[.12,.3],[.12,.3],[.12,.3],[.12,.3],[.12,.3],[.2,.3]]],['R','a',[[.04,.3],[.04,.3],[.04,.3],[.04,.3],[.04,.3],[.12,.3]]],['S','a',[[-.04,.3],[-.04,.3],[-.04,.3],[-.04,.3],[-.04,.3],[.04,.3]]],
  ['V1','w',[.46,.56]],['V2','w',[.46,.9]],['_1','b',[.8,.7]],['_2','b',[.88,.7]],['_3','b',[.96,.7]],['_4','b',[1.04,.7]],['_5','w',[.54,.44]],['_6','w',[.54,.1]]],
 b:['T','P',[.42,.7],'V1',[.3,1.02],[.3,1.02]],b2:[null,null,'T','P',[.42,.7],'V2'],
 cap:['De trainer gooit de eerste bal recht vooruit','P passt onderarms richting de korf','De tweede bal komt ca. 3 meter zijwaarts','P passt ook die bal richting de korf','Afvangers leggen de bal in de kar; P sluit achteraan','Na 5 beurten doorwisselen. Groep 2: andere korf']},
// Eerst onderarms spelen: de speler achter de pylonen (6 en 7) en 2 van de 5 pylonen ontbraken
'0196669e-3b08-7672-822c-d03d91520050':{bk:'throw',o:[['kar',.1,.9],['pylon',.85,.1],['pylon',.85,.3],['pylon',.85,.5],['pylon',.85,.7],['pylon',.85,.9]],
 p:[['T','t',[.7,.5]],['A','a',[[.42,.5],[.22,.5],[.4,.5],[.4,.5],[.4,.5],[.42,.48],[.42,.48],[.42,.48]]],['V','b',[[.95,.5],[.95,.5],[.95,.5],[.95,.5],[.95,.5],[.95,.5],[.92,.3],[.95,.5]]]],
 b:['T','A','A',[.1,.88],[.1,.88],[.1,.88],[.1,.88],[.1,.88]],b2:[null,null,null,'A',[.44,.36],[.85,.3],'V','T'],
 cap:['De trainer gooit over het net; A beweegt achterwaarts','A passt naar voren (1 m van het net) en vangt (2)','A gooit op en passt in de ballenkar in de hoek (3)','Daarna speelt A onderarms richting het net (4)','A smasht de bal over het net naar de pylonen (5)','V achter de pylonen pakt de bal (6)','V geeft de bal aan de trainer (7)','Pass én smash gelukt en pylon geraakt: punt']},
// Op de hoge mat: matten lagen los op de vloer en werden niet gebruikt; aangooier, passer en afvanger ontbraken
'0196669e-3b08-7672-822c-d03d921117c6':{bk:'high',o:[['mat',.4,.26],['korf',.4,.26],['mat',.4,.74],['korf',.4,.74]],
 p:[['A','a',[[.7,.26],[.7,.26],[.7,.26],[.7,.26],[.7,.26],[.15,.26]]],['B','a',[[.15,.26],[.15,.26],[.15,.26],[.15,.26],[.15,.26],[.45,.08]]],['C','a',[[.45,.08],[.45,.08],[.45,.08],[.44,.18],[.45,.08],[.82,.26]]],['D','a',[[.82,.26],[.82,.26],[.82,.26],[.82,.26],[.82,.26],[.7,.26]]],
  ['E','b',[[.7,.74],[.7,.74],[.7,.74],[.7,.74],[.7,.74],[.15,.74]]],['F','b',[[.15,.74],[.15,.74],[.15,.74],[.15,.74],[.15,.74],[.45,.92]]],['G','b',[[.45,.92],[.45,.92],[.45,.92],[.44,.82],[.45,.92],[.82,.74]]],['H','b',[[.82,.74],[.82,.74],[.82,.74],[.82,.74],[.82,.74],[.7,.74]]]],
 b:['A','B',[.4,.26],'C','A','D'],b2:['E','F',[.4,.74],'G','E','H'],
 cap:['A gooit de bal onderhands aan naar B','B passt onderarms op de mat op de korf = 1 punt','C vangt de bal af','C zorgt dat de bal terugkomt bij de aangooier','Na 10 ballen doordraaien en wisselen van rol','Welk team heeft de meeste punten uit 40 ballen?']},
// ---------- serveren ----------
// Serveren in vakken: vakken met cijfers ontbraken, pylonen stonden op de achterlijn
'019d9626-0484-7f94-8721-cb3bde6849db':{bk:'throw',o:[['vak',.63,.17,'1',.22,.31],['vak',.63,.5,'2',.22,.31],['vak',.63,.83,'3',.22,.31],['vak',.87,.17,'4',.22,.31],['vak',.87,.5,'5',.22,.31],['vak',.87,.83,'6',.22,.31],
  ['pylon',.75,.01],['pylon',.75,.335],['pylon',.75,.665],['pylon',.75,.99],['pylon',.985,.01],['pylon',.985,.335],['pylon',.985,.665],['pylon',.985,.99],['pylon',.52,.335],['pylon',.52,.665]],
 p:[['A','a',[-.04,.35]],['B','a',[-.04,.65]],['C','a',[-.04,.15]],['D','a',[-.04,.85]]],
 b:['A',[.89,.48],[.89,.48]],b2:['B','B',[.65,.85]],
 cap:['A serveert bovenhands in vak 5: 5 punten','B serveert in vak 3: 3 punten','Hoeveel punten kan elke speler scoren in 10 pogingen?']},
// Serveer in de kar: tweede groep en tweede ballenkar ontbraken
'0196669e-3b08-7672-822c-d03d9316e3d4':{bk:'throw',mo:[['kar',[[.76,.34],[.8,.22],[.8,.22]]],['kar',[[.76,.66],[.74,.8],[.74,.8]]]],
 p:[['A','a',[[-.03,.25],[-.03,.25],[.85,.29]]],['K1','a',[[.81,.41],[.85,.29],[-.03,.25]]],['B','a',[-.03,.1]],['C','a',[-.03,.4]],
  ['D','b',[[-.03,.75],[-.03,.75],[.79,.87]]],['K2','b',[[.81,.73],[.79,.87],[-.03,.75]]],['E','b',[-.03,.6]],['F','b',[-.03,.9]]],
 b:['A',[.8,.21],[.8,.21]],b2:['D',[.74,.79],[.74,.79]],
 cap:['A en D serveren; de bestuurder vangt de bal in de kar','Gevangen? Serveerder en bestuurder wisselen','Welke groep is eerst allemaal 2x bestuurder geweest?']},
// Van voor naar achter: de tweede service (M) ontbrak vóór de pylon naar achter gaat
'019666a0-0962-7087-8b79-dc9809a0335c':{bk:'throw',o:[['mat',.7,.5]],mo:[['pylon',[[.25,.62],[.25,.62],[.25,.62],[.25,.62],[.155,.62]]]],
 p:[['S','a',[[.25,.5],[.25,.5],[.7,.5],[.7,.5],[.155,.5]]],['M','a',[[.7,.5],[.7,.5],[.25,.5],[.25,.5],[.7,.5]]]],
 b:['S','M','M','S','S'],
 cap:['S serveert naar M op de mat','Gevangen = 1 punt voor het duo. Wissel van plek','Nu serveert M en vangt S','Allebei geserveerd? De pylon mag 1 meter naar achter','Wie scoort de meeste punten en komt het verst?']},
// Serveren op schietschijf: cirkels 1-2-3 en de hoepel waaruit je serveert ontbraken
'019db3d4-e86c-7290-ae2f-6801a64b9d66':{net:false,bk:'throw',o:[['muur',.97,.5],['hoepel',.93,.25],['vak',.88,.25,'1',.001,.001],['hoepel',.93,.5],['vak',.88,.5,'3',.001,.001],['hoepel',.93,.75],['vak',.88,.75,'2',.001,.001]],
 mo:[['hoepel',[[.45,.52],[.45,.52],[.45,.52],[.45,.52],[.35,.52]]]],
 p:[['A','a',[[.45,.5],[.45,.5],[.38,.2],[.38,.2],[.38,.2]]],['B','a',[[.4,.78],[.4,.78],[.45,.5],[.45,.5],[.35,.5]]]],
 b:['A',[.94,.5],'B',[.94,.75],'B'],
 cap:['A serveert bovenhands vanuit de hoepel op de cirkels','Cirkel 3 = 3 punten. Nu is B aan de beurt','B raakt cirkel 2. Tel samen: 20 pogingen','5 keer in de roos? De hoepel gaat 1 meter naar achter','Hoeveel punten scoor je als je allebei 10x serveert?']},
// Surfen: pylonen stonden op het net, 2 van de 4 matten ontbraken, ophalen en geraakt worden niet te zien
'019666a7-70b3-73e1-9442-478b8af7d55b':{bk:'throw',o:[['mat',.66,.22],['mat',.66,.78],['mat',.88,.22],['mat',.88,.78],['pylon',.02,.14],['pylon',.02,.38],['pylon',.02,.62],['pylon',.02,.86]],
 p:[['A','a',[[-.04,.14],[-.04,.14],[.84,.26],[.7,.46],[-.04,.14]]],['B','a',[[-.04,.38],[-.04,.38],[-.04,.38],[-.04,.38],[.68,.5]]],['C','a',[-.04,.62]],['D','a',[-.04,.86]]],
 b:['A',[.88,.22],'A','A','A'],b2:['B','B','B',[.7,.42],'B'],
 cap:['A serveert vanachter de pylon op een mat','Mat geraakt = 1 punt. A haalt snel zijn eigen bal','B serveert en raakt A: A krijgt -1 punt','A gaat terug; B haalt snel zijn eigen bal op','Blijf tellen hoeveel punten je maakt']},
// 1-2-3-4: pylonen die de vakken verdelen ontbraken
'019666a7-70b3-73e1-9442-478b8b948528':{bk:'throw',o:[['vak',.62,.27,'1',.22,.44],['vak',.86,.27,'2',.22,.44],['vak',.62,.73,'3',.22,.44],['vak',.86,.73,'4',.22,.44],
  ['pylon',.74,.02],['pylon',.74,.5],['pylon',.74,.98],['pylon',.525,.5],['pylon',.98,.02],['pylon',.98,.5],['pylon',.98,.98]],
 p:[['T','t',[.45,1.06]],['A','a',[-.03,.5]],['B','a',[-.03,.25]]],
 b:['A','A',[.86,.76]],
 cap:['De trainer roept een cijfer: "4!"','A serveert in vak 4','Gelukt = punt. Wissel regelmatig van serveerder']},
// ---------- verdedigen ----------
// Pannenkoek: sjabloon toonde gewoon overgooien, niet de bal die op de hand stuitert
'019666b0-8a80-76f9-a45f-d063001d94da':{net:false,bk:'high',
 p:[['A','a',[.28,.3]],['B','b',[[.56,.3],[.56,.3],[.44,.3],[.44,.3],[.56,.3]]],['C','a',[.28,.72]],['D','b',[[.56,.72],[.56,.72],[.44,.72],[.44,.72],[.56,.72]]]],
 b:['A',[.38,.14],[.41,.3],[.38,.18],'A'],b2:['C',[.38,.56],[.41,.72],[.38,.6],'C'],
 cap:['A gooit de bal omhoog','B duikt en legt zijn hand plat onder de bal','De bal stuitert op de hand: de pannenkoek!','A pakt de bal weer; B staat snel op','Wissel daarna van rol. Hoe vaak lukt het?']},
// Rennen en duiken: de verdediger startte op ruim 2 meter in plaats van 5 meter van het net
'019666b0-8a81-7bf0-94da-aed2d1600dfd':{bk:'throw',o:[['pylon',.14,.3]],
 p:[['A','a',[[.03,.55],[.1,.16],[.2,.24],[.36,.56]]],['B','b',[.65,.5]]],
 b:['B','B','B',[.36,.6]],
 cap:['A start op 5 meter van het net en rent naar de pylon','A loopt om de pylon heen','A is erlangs: nu gooit of tikt B de bal over het net','A duikt en speelt de bal voor hij de grond raakt']},
// Speedduiken: de groep ballenrapers en het achteraan aansluiten ontbraken
'019666b0-8a81-7bf0-94da-aed2d29c311d':{bk:'throw',o:[['kar',.38,.94]],
 p:[['T','t',[.45,.72]],['A','a',[[.15,.3],[.3,.42],[.38,.45],[.72,.5],[-.03,.3]]],['B','a',[[.06,.3],[.06,.3],[.06,.3],[.06,.3],[.15,.3]]],['C','a',[[-.03,.3],[-.03,.3],[-.03,.3],[-.03,.3],[.06,.3]]],
  ['R1','b',[[.22,.75],[.22,.75],[.22,.75],[.28,.5],[.33,.84]]],['R2','b',[[.85,.85],[.85,.85],[.85,.85],[.85,.85],[.75,.55]]]],
 b:['T',[.31,.44],[.31,.44],'R1',[.38,.92]],b2:['T','T',[.56,.3],'A','R2'],
 cap:['De trainer gooit laag en kort in de looprichting','A duikt; meteen komt er een hoge tweede bal','A staat op, loopt onder het net door en redt ook deze','A sluit achteraan; ballenrapers vullen de kar','Na 5 beurten wisselen verdedigers en ballenrapers']},
// ---------- tactiek ----------
// 3 tegen 3 met aanvalsdekking: alleen 1 team getekend, tweede mat bleef ongebruikt
'01965e08-edad-7bcd-999d-2a56c4622c48':{bk:'throw',o:[['dikkemat',.53,.2],['dikkemat',.47,.8]],
 p:[['S','s',[[.42,.52],[.42,.52],[.37,.38],[.36,.34],[.36,.34]]],['A','a',[[.3,.13],[.42,.18],[.42,.18],[.42,.18],[.42,.18]]],['RA','a',[[.15,.75],[.15,.75],[.25,.45],[.25,.45],[.25,.42]]],
  ['S2','s',[[.58,.48],[.58,.48],[.63,.62],[.64,.66],[.64,.66]]],['B','b',[[.7,.87],[.58,.82],[.58,.82],[.58,.82],[.58,.82]]],['RB','b',[[.85,.25],[.85,.25],[.75,.55],[.75,.55],[.75,.58]]]],
 b:['S',[.43,.15],[.51,.18],'S','RA'],b2:['S2',[.57,.8],[.49,.8],'S2','RB'],
 cap:['De spelverdeler gooit aan voor een aanval op linksvoor','A slaat de bal in het blok (de dikke mat)','Aanvalsdekking: S dichtbij, rechtsachter iets verder','S speelt de terugkaatsende bal op (1); RA vangt (2)','Na elke poging een plekje doordraaien']},
// Aanvalluh 3-tal: bal ophalen, aansluiten en het volgende drietal waren niet te zien
'01965dff-cb54-717e-9a19-3c9c7a084f35':{bk:'throw',o:[['kar',.95,.92]],
 p:[['T','t',[.7,.45]],['P','a',[[.2,.5],[.2,.5],[.2,.5],[.2,.5],[.2,.5],[-.05,.78],[-.05,.78]]],['S','s',[[.42,.55],[.42,.55],[.42,.55],[.42,.55],[.42,.55],[-.05,.94],[-.05,.94]]],['A','a',[[.3,.18],[.3,.18],[.3,.18],[.4,.22],[.4,.22],[.8,.7],[.9,.82]]],
  ['1','w',[[-.05,.1],[-.05,.1],[-.05,.1],[-.05,.1],[-.05,.1],[-.05,.1],[.3,.18]]],['2','w',[[-.05,.26],[-.05,.26],[-.05,.26],[-.05,.26],[-.05,.26],[-.05,.26],[.2,.5]]],['3','w',[[-.05,.42],[-.05,.42],[-.05,.42],[-.05,.42],[-.05,.42],[-.05,.42],[.42,.55]]]],
 b:['T','P','S',[.42,.17],[.8,.68],'A',[.95,.9]],
 cap:['De trainer brengt de bal makkelijk in','De eerste speler passt naar de spelverdeler','Set naar linksvoor: vangen, opgooien, bovenhands','A speelt de bal over het net','A haalt de bal op; P en S sluiten achter het veld aan','A legt de bal in de kar; het volgende drietal komt erin','Achter het veld vormen zich steeds nieuwe drietallen']},
// Gekleurde dopjes: dopjes stonden op de achterlijn, diagonaal/rechtdoor niet te zien
'01965e01-9ac1-7e5b-b0c5-28cd00058bd6':{bk:'throw',o:[['pylon',.5,.03],['pylon',.5,.3],['pylon',.5,.37],['pylon',.5,.63],['pylon',.5,.7],['pylon',.5,.97],['vak',.55,.08,'rood',.001,.001],['vak',.55,.6,'geel',.001,.001],['vak',.55,.92,'blauw',.001,.001]],
 p:[['A','a',[[-.03,.16],[.25,.25],[.25,.25],[.25,.25],[.3,.35],[.42,.48],[.42,.48],[.42,.48]]],['B','a',[[.2,.78],[.2,.78],[.2,.78],[.2,.78],[.2,.78],[.2,.78],[.37,.78],[.37,.78]]],['C','b',[[.8,.24],[.8,.24],[.8,.24],[.64,.22],[.64,.22],[.7,.3],[.7,.3],[.7,.3]]],['D','b',[[.62,.48],[.62,.48],[.6,.46],[.6,.46],[.6,.46],[.8,.7],[.8,.7],[.8,.7]]]],
 b:['A','C','D',[.62,.16],'B','A',[.4,.72],'D'],
 cap:['A serveert onderhands, tussen de rode dopjes door','C passt naar D: elke rally heeft 3 balcontacten','D geeft een set-up aan C','Rood of blauw? Dan diagonaal terugspelen','Deze bal ging door geel: nu moet het rechtdoor','A geeft een set-up aan B','B speelt de bal rechtdoor terug','Rood/blauw = diagonaal, geel = rechtdoor']},
// Smash volley: reserve per team, vang-set-up en doordraaien waren niet te zien
'01965dff-cb54-717e-9a19-3c9c79b219aa':{bk:'throw',
 p:[['A1','a',[[-.03,.78],[.2,.75],[.2,.75],[.2,.75],[.2,.75],[.2,.25]]],['A2','a',[[.2,.25],[.2,.25],[.2,.25],[.2,.25],[.2,.25],[.4,.5]]],['A3','a',[[.4,.5],[.4,.5],[.4,.5],[.4,.5],[.4,.5],[.32,1.07]]],['RA','w',[[.2,1.07],[.2,1.07],[.2,1.07],[.2,1.07],[.2,1.07],[.2,.75]]],
  ['B1','b',[[.8,.25],[.8,.25],[.8,.25],[.65,.28],[.65,.28],[.8,.75]]],['B2','b',[[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.6,.5]]],['B3','b',[[.6,.5],[.6,.5],[.6,.5],[.6,.5],[.6,.5],[.68,-.07]]],['RB','w',[[.8,-.07],[.8,-.07],[.8,-.07],[.8,-.07],[.8,-.07],[.8,.25]]]],
 b:['A1','B2','B3',[.63,.22],[.25,.5],[.25,.5]],
 cap:['3 tegen 3, elk team heeft een reserve. A1 serveert','B2 passt naar B3 in het midden voor','B3 vangt en geeft een set-up; B1 loopt aan','B1 smasht de bal op de grond: rally afgelopen','De reserves komen erin: iedereen een plekje door','Wissel de samenstelling van de teams regelmatig']},
// ---------- warming-up ----------
// Koop een koe: sjabloon liet iedereen samen oversteken; verkoper, koper, tikken en de veilige lijn ontbraken
'01965d7f-a683-7877-83fc-fd9969d5f081':{net:false,o:[['pylon',.02,.88],['pylon',.98,.88]],
 p:[['V','b',[[.2,-.02],[.2,-.02],[.2,.45],[.2,.75]]],['K','a',[[.2,.24],[.2,.12],[.2,.7],[.2,1.02]]],['_1','b',[[.5,-.02],[.5,-.02],[.5,.45],[.5,.62]]],['_2','a',[[.5,.24],[.5,.12],[.5,.6],[.5,.72]]],['_3','b',[[.8,-.02],[.8,-.02],[.8,.4],[.8,.7]]],['_4','a',[[.8,.24],[.8,.12],[.8,.7],[.8,1.02]]]],
 cap:['Verkoper V houdt zijn hand omhoog; koper K tikt die aan','V blijkt een boef en probeert K te tikken: rennen!','Veilig achter de lijn met pylonen = 1 punt','Na 3 keer wissel je van tweetal en rol']},
// Steen, papier, schaar: iedereen stond stil; het wegrennen en tikken ontbrak
'01965d88-cf90-78e9-80f4-0bdf9bafa57a':{net:false,
 p:[['A','a',[[.2,.42],[.2,.45],[.2,.62],[.2,.84]]],['B','b',[[.2,.6],[.2,.57],[.2,.84],[.2,1.05]]],['C','a',[[.5,.42],[.5,.45],[.5,.26],[.5,.12]]],['D','b',[[.5,.6],[.5,.57],[.5,.42],[.5,.22]]],['E','a',[[.8,.42],[.8,.45],[.8,.42],[.8,.45]]],['F','b',[[.8,.6],[.8,.57],[.8,.6],[.8,.57]]]],
 cap:['Speel steen, papier, schaar','A en D winnen: ze proberen de verliezer te tikken','D tikt C voor de lijn = punt. B is op tijd over de lijn','E en F kozen hetzelfde: gelijk, dus opnieuw spelen']},
// Tikspel met de hoepel: de hoepel lag los in het midden en er was maar 1 tikker
'01965d7f-a683-7877-83fc-fd9968adb52d':{net:false,mo:[['hoepel',[[.15,.42],[.38,.5],[.55,.4],[.55,.4],[.72,.62]]]],
 p:[['T','t',[.5,-.1]],['T1','b',[[.15,.3],[.38,.38],[.55,.28],[.42,.14],[.3,.25]]],['T2','b',[[.15,.54],[.38,.62],[.55,.52],[.55,.52],[.72,.74]]],['A','a',[[.45,.35],[.55,.25],[.62,.38],[.55,.28],[.72,.5]]],
  ['B','a',[[.35,.8],[.25,.75],[.2,.6],[.2,.6],[.25,.7]]],['C','a',[[.7,.75],[.75,.8],[.8,.7],[.8,.7],[.88,.8]]],['D','a',[[.85,.25],[.8,.2],[.85,.3],[.85,.3],[.88,.2]]],['E','a',[[.5,.85],[.45,.88],[.4,.8],[.4,.8],[.48,.88]]]],
 cap:['De trainer wijst 2 tikkers aan; samen 1 hoepel vast','Samen proberen ze iemand te tikken met de hoepel','A is getikt en wisselt met T1','A en T2 houden nu de hoepel vast','Binnen de lijnen blijven']},
// Ballenroof: teams, ballen, zijlijn en bank ontbraken (gewoon tikspel getekend)
'01965d88-cf90-78e9-80f4-0bdf9ccb1ed6':{net:false,bk:'throw',o:[['vak',.5,.1,'ballen',.8,.16],['bank',.92,-.11]],
 p:[['T','t',[-.07,.5]],['R1','a',[[.2,1.05],[.24,.16],[.16,.55],[.15,1.05]]],['R2','a',[[.4,1.05],[.7,.16],[.72,.5],[.92,-.08]]],['R3','a',[[.62,1.05],[.5,.7],[.45,.75],[.45,1.05]]],['R4','a',[[.82,1.05],[.88,.7],[.9,.75],[.88,1.05]]],
  ['_1','b',[[.2,.3],[.34,.34],[.26,.5],[.24,.8]]],['_2','b',[[.4,.3],[.45,.45],[.42,.5],[.42,.4]]],['_3','b',[[.62,.3],[.62,.3],[.67,.46],[.62,.3]]],['_4','b',[[.82,.3],[.84,.4],[.84,.45],[.82,.3]]]],
 b:[[.24,.1],'R1','R1','R1'],b2:[[.7,.1],'R2','R2',[.7,.1]],
 cap:['Op het signaal van de trainer rennen de rovers','R1 en R2 roven een bal; de tikkers proberen te tikken','R1 over de lijn: geroofd! R2 getikt: bal terug, naar bank','Klaar als alle ballen geroofd of alle rovers getikt zijn']},
// Indian Dodge: pylonen en banken ontbraken, dus ook af zijn, vangbal en pylon om
'01965d8a-98f6-73d6-b0f8-284e754c7e20':{net:false,bk:'throw',o:[['bank',.2,-.1],['bank',.8,-.1],['pylon',.03,.2],['pylon',.03,.4],['pylon',.03,.6],['pylon',.03,.8],['pylon',.97,.2],['pylon',.97,.4],['pylon',.97,.8]],
 mo:[['pylon',[[.97,.6],[.97,.6],[.97,.6],[.97,.6],[.97,.6],[1.02,.63],[1.02,.63]]]],
 p:[['A1','a',[.38,.35]],['A2','a',[.3,.7]],['A3','a',[.15,.5]],['A4','a',[[.16,-.1],[.16,-.1],[.16,-.1],[.16,-.1],[.2,.2],[.2,.2],[.2,.2]]],['A5','a',[[.24,-.1],[.24,-.1],[.24,-.1],[.24,-.1],[.24,-.1],[.24,-.1],[.4,.55]]],
  ['B1','b',[[.62,.3],[.62,.3],[.8,-.08],[.8,-.08],[.8,-.08],[.8,-.08],[.8,-.08]]],['B2','b',[.68,.62]],['B3','b',[.85,.25]],['B4','b',[.82,.8]]],
 b:['A1','B1','B2','A2','A2',[.97,.6],[.97,.6]],
 cap:['Trefbal in eigen vak: A1 raakt B1','B1 is af en gaat op de bank','B2 gooit, maar A2 vangt de bal','Vangbal: de eerste bankzitter (A4) mag terug','A2 gooit een pylon om','Pylon om: heel team A komt terug (A5)','Niet over de middenlijn en niet lopen met de bal']},
// 4 tegen 4 met hoepel: niemand stond in de hoepel en niemand wisselde
'01965d91-eaa4-7783-aa10-7dfb13853c2b':{bk:'high',o:[['hoepel',.07,.86],['hoepel',.93,.14]],
 p:[['A1','a',[[.4,.5],[.4,.5],[.4,.5],[.4,.5],[.07,.84]]],['A2','a',[.22,.2]],['A3','a',[[.22,.62],[.22,.62],[.07,.84],[.07,.84],[.4,.5]]],['H','a',[[.07,.84],[.07,.84],[.22,.62],[.22,.62],[.22,.62]]],
  ['B1','b',[.6,.5]],['B2','b',[.78,.8]],['B3','b',[.78,.38]],['_1','b',[.93,.12]]],
 b:['B3','A3',[.4,.38],'B2','B2'],
 cap:['De bal komt over het net; A3 vangt hem','A3 gooit hem omhoog naar A1 en wisselt met de hoepel','A1 valt aan over het net','A1 wisselt nu ook met de speler in de hoepel','Na elk balcontact wissel je met de hoepel']},
// Carrousel: spelers bleven staan; inkomen bij het net, meelopen naar achter en veld uit ontbraken
'01965d93-bd4c-7c7e-823a-23b424b666b7':{bk:'high',
 p:[['A1','a',[[.28,.55],[.1,-.07],[.32,-.07],[.32,-.07],[.44,-.07]]],['A2','a',[[.44,-.07],[.45,.3],[.28,.55],[.1,-.07],[.32,-.07]]],['A3','a',[[.32,-.07],[.32,-.07],[.44,-.07],[.45,.3],[.28,.55]]],
  ['B1','b',[[.55,.3],[.72,.55],[.9,-.07],[.68,-.07],[.68,-.07]]],['B2','b',[[.56,-.07],[.56,-.07],[.55,.3],[.72,.55],[.9,-.07]]],['B3','b',[[.68,-.07],[.68,-.07],[.68,-.07],[.56,-.07],[.55,.3]]]],
 b:['A1','B1','A2','B2','A3'],
 cap:['A1 speelt bovenhands over en gaat het veld uit','B1 liep met de bal mee naar achter en speelt terug','A2 kwam bij het net binnen en speelt weer over','Na je bal sluit je buiten het veld weer aan bij het net','Speel de bal ongeveer naar de 2-meterlijn']},
// Grote doelbalspel: de grote ballen ontbraken en er werd nooit op gegooid
'01965e12-2516-7d64-a58c-ea5e525fe5f5':{net:false,bk:'throw',o:[['korf',.05,.5],['korf',.95,.5]],mo:[['grootbal',[[.05,.47]]],['grootbal',[[.95,.47]]]],
 p:[['A1','a',[.22,.55]],['A2','a',[[.4,.8],[.4,.8],[.42,.7],[.45,.25],[.45,.25],[.45,.25]]],['A3','a',[[.62,.6],[.62,.6],[.62,.6],[.7,.7],[.78,.6],[.78,.6]]],['A4','a',[.3,.2]],
  ['B1','b',[[.45,.45],[.45,.45],[.38,.45],[.36,.4],[.5,.36],[.5,.36]]],['B2','b',[[.6,.3],[.6,.3],[.6,.3],[.55,.45],[.64,.42],[.64,.42]]],['B3','b',[.85,.25]],['B4','b',[.7,.88]]],
 b:['A1',[.08,.5],'A1','A2','A3',[.92,.5]],
 cap:['A1 gooit de bal eerst tegen de eigen grote bal','Nu mag team A scoren','Overgooien: B mag de bal onderweg afpakken','A2 gooit naar A3. Niet lopen met de bal','A3 gooit tegen de grote bal van team B: doelpunt!','Loop vrij en speel de bal snel af']},
// Twee ballen estafette: ballen vlogen zelf terug, 2 van de 4 groepjes ontbraken
'01965e12-2516-7d64-a58c-ea5e52b65683':{bk:'high',
 p:[['A','a',[[.42,.14],[.6,.14],[.95,.14],[.42,.14],[.3,.14]]],['B','a',[[.3,.14],[.3,.14],[.3,.14],[.3,.14],[.42,.14]]],['_1','a',[.42,.38]],['_2','a',[.3,.38]],['_3','a',[.42,.62]],['_4','a',[.3,.62]],['_5','a',[.42,.86]],['_6','a',[.3,.86]]],
 b:[[.44,.08],[.62,.08],[.97,.08],[.44,.08],[.44,.08]],b2:[[.44,.2],[.62,.2],[.97,.2],[.44,.2],[.44,.2]],
 cap:['A gooit 2 ballen over het net, loopt eronderdoor en vangt','Tegelijk gevangen? Ren naar de achterlijn','En weer terug onder het net door','Wissel: nu is B aan de beurt','Vangen mislukt? Geef de ballen aan de volgende']},
// Door de poort: tweede groep en tweede poort (4 antennes) ontbraken
'01965e1b-48b5-7d56-95a1-32369334a506':{bk:'throw',o:[['vak',.5,.25,'',.03,.32],['vak',.5,.75,'',.03,.32],['kar',1.06,.68]],
 p:[['T','t',[1.06,.5]],['A','a',[[.2,.25],[.22,.25],[.37,.23],[.37,.23],[.78,.25],[.78,.25]]],['V','a',[[.78,.25],[.78,.25],[.78,.25],[.76,.27],[.98,.42],[.08,.25]]],['B','a',[[.08,.25],[.08,.25],[.08,.25],[.08,.25],[.08,.25],[.2,.25]]],
  ['C','b',[[.2,.75],[.22,.75],[.37,.73],[.37,.73],[.78,.75],[.78,.75]]],['W','b',[[.78,.75],[.78,.75],[.78,.75],[.76,.77],[.98,.62],[.08,.75]]],['D','b',[[.08,.75],[.08,.75],[.08,.75],[.08,.75],[.08,.75],[.2,.75]]]],
 b:['A',[.25,.12],[.4,.14],'V',[1.06,.67],[1.06,.67]],b2:['C',[.25,.62],[.4,.64],'W',[1.06,.67],[1.06,.67]],
 cap:['A passt de bal voor zichzelf omhoog','Self-set richting het net','Aanval door de poort; V vangt = punt','V legt de bal bij de trainer; A wordt de nieuwe vanger','V sluit aan achter de volgende speler','Welke groep heeft als eerste 10 punten?']},
// Drie tegen drie: de reserve die met bal inkomt en de rally start ontbrak
'01965e1d-14da-7eb4-9f61-3b11b8054917':{bk:'throw',
 p:[['A1','a',[[.2,.75],[.2,.75],[.2,.75],[.2,.75],[.2,.75],[.2,.25],[.2,.25]]],['A2','a',[[.2,.25],[.2,.25],[.2,.25],[.2,.25],[.2,.25],[.4,.5],[.4,.5]]],['A3','a',[[.4,.5],[.4,.5],[.4,.5],[.4,.5],[.4,.5],[.32,1.07],[.2,1.07]]],['RA','w',[[.2,1.07],[.2,1.07],[.2,1.07],[.2,1.07],[.2,1.07],[.2,.75],[.2,.75]]],
  ['B1','b',[[.8,.25],[.8,.25],[.8,.25],[.65,.28],[.65,.28],[.8,.75],[.8,.75]]],['B2','b',[[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.8,.75],[.6,.5],[.6,.5]]],['B3','b',[[.6,.5],[.6,.5],[.6,.5],[.6,.5],[.6,.5],[.68,-.07],[.8,-.07]]],['RB','w',[[.8,-.07],[.8,-.07],[.8,-.07],[.8,-.07],[.8,-.07],[.8,.25],[.8,.25]]]],
 b:['A1','B2','B3',[.63,.22],[.25,.5],[.25,.5],[.25,.5]],b2:[null,null,null,null,'RA','RA','B1'],
 cap:['Start met een ingegooide bal in plaats van een serve','B2 speelt naar B3','B3 speelt hoog; B1 loopt aan. Iedereen raakt de bal','Punt voor team B','Doordraaien: de reserve komt met een bal het veld in','De reserve start de nieuwe rally','Tel de punten op']},
// Om de beurt 2vs2: niet te zien wie begint; pylonen horen alleen bij 'moeilijker'
'01965e24-68bb-7d54-aabd-b3be30a960b9':{bk:'throw',
 p:[['A','a',[[-.03,.7],[.25,.7],[.25,.7],[.25,.7],[.25,.7],[-.03,.7]]],['B','a',[.36,.32]],['C','b',[[.8,.65],[.8,.65],[.8,.65],[.64,.7],[.64,.7],[.8,.65]]],['D','b',[[.62,.35],[.62,.35],[.6,.42],[.6,.42],[.6,.42],[.62,.35]]]],
 b:['A','C','D',[.62,.62],[.2,.45],'A'],
 cap:['A begint het miniwedstrijdje tot de 3','C passt naar D','D geeft een set-up aan C','C speelt de derde bal gecontroleerd over het net','Het spel begint steeds weer bij dezelfde speler: A','Iedereen begonnen (12 ballen)? Teams husselen']},
// Pepernoten estafette 4: rij van 10 hoedjes, slalom en pepernoot ontbraken
'0196c892-7c5c-723d-8ea9-b041c856be74':{net:false,bk:'throw',o:[...[.12,.21,.3,.39,.48,.57,.66,.75,.84,.93].flatMap(u=>[['pylon',u,.28],['pylon',u,.74]])],
 p:[['A','a',[[.05,.28],[.255,.13],[.435,.43],[.705,.13],[.95,.38],[.84,.14],[.435,.43],[.05,.16]]],['B','a',[[-.02,.28],[-.02,.28],[-.02,.28],[-.02,.28],[-.02,.28],[-.02,.28],[-.02,.28],[.05,.28]]],['C','a',[-.09,.28]],
  ['D','b',[[.05,.74],[.255,.59],[.435,.89],[.705,.59],[.95,.84],[.84,.6],[.435,.89],[.05,.62]]],['E','b',[[-.02,.74],[-.02,.74],[-.02,.74],[-.02,.74],[-.02,.74],[-.02,.74],[-.02,.74],[.05,.74]]],['F','b',[-.09,.74]]],
 b:[[.93,.25],[.93,.25],[.93,.25],[.93,.25],[.93,.25],[.84,.25],[.84,.25],[.84,.25]],b2:[[.93,.71],[.93,.71],[.93,.71],[.93,.71],[.93,.71],[.84,.71],[.84,.71],[.84,.71]],
 cap:['A en D rennen slalommend langs de hoedjes','Slalom om alle hoedjes, ook als ze leeg zijn','Door naar het laatste hoedje','Daar pak je een pepernoot','Leg hem in het voorgaande hoedje','Slalommend terug naar je team','Tik de volgende aan: die mag starten','Alle pepernoten in het eerste hoedje? Gewonnen']},
// Pakjes op de daken: tweede team en de matten ontbraken, rij viel buiten beeld
'0196c89b-a786-7e2b-a109-f264e034103d':{net:false,bk:'high',o:[['bank',.27,.27],['kast',.4,.27],['mat',.5,.27],['korf',.68,.27],['bank',.27,.73],['kast',.4,.73],['mat',.5,.73],['korf',.68,.73]],
 p:[['A','a',[[.1,.27],[.27,.27],[.4,.27],[.4,.27],[.5,.27],[.68,.38],[.1,.42]]],['B','a',[[.02,.27],[.02,.27],[.02,.27],[.02,.27],[.02,.27],[.02,.27],[.1,.27]]],['C','a',[-.06,.27]],
  ['D','b',[[.1,.73],[.27,.73],[.4,.73],[.4,.73],[.5,.73],[.68,.84],[.1,.88]]],['E','b',[[.02,.73],[.02,.73],[.02,.73],[.02,.73],[.02,.73],[.02,.73],[.1,.73]]],['F','b',[-.06,.73]]],
 b:['A','A','A',[.68,.27],[.68,.32],'A','B'],b2:['D','D','D',[.68,.73],[.68,.78],'D','E'],
 cap:['Met de bal via de schuine bank omhoog','Je klimt op de kast: het dak','Gooi de bal in de korf (de schoorsteen) = punt','Via de mat naar beneden','Haal de bal op','Geef hem door aan de volgende speler','Welk team scoort de meeste pakjes in de korf?']},
// Zwieren van dak naar dak: touwen en pakjes ontbraken
'0196c89b-a786-7e2b-a109-f264e0b6667d':{net:false,bk:'roll',o:[['bank',.25,.08],['bank',.7,.08],['bank',.25,.92],['bank',.7,.92],['vak',.25,.5,'',.012,.7],['vak',.7,.5,'',.012,.7],['vak',.31,.3,'touw',.001,.001],['vak',.76,.3,'touw',.001,.001]],
 mo:[['grootbal',[[.12,.5]]],['grootbal',[[.42,.38]]],['grootbal',[[.5,.62]]],['grootbal',[[.57,.42]]],['grootbal',[[.86,.6]]],['grootbal',[[.36,.66]]]],
 p:[['A','a',[[.25,.06],[.25,.5],[.25,.9],[.25,.9]]],['B','a',[[.7,.06],[.7,.5],[.7,.9],[.7,.9]]],['C','a',[.4,-.05]],['D','a',[.85,-.05]]],
 b:[[.26,.52],[.26,.55],[.26,.95],[.26,.95]],b2:[[.71,.52],[.71,.55],[.71,.95],[.71,.95]],
 cap:['Zwaai aan het touw van het ene dak naar het andere','Klem onderweg een pakje tussen je voeten','Geland op het andere dak: pakje binnen!','Welk kind verzamelt de meeste pakjes?']},
// Polo: keepers ontbraken en er werd nooit op de bank geslagen
'm17':{net:false,bk:'roll',o:[['doel',.02,.5],['doel',.98,.5],['vak',.06,.26,'bank',.001,.001],['vak',.94,.26,'bank',.001,.001]],
 p:[['K1','a',[.07,.5]],['A1','a',[.3,.25]],['A2','a',[.42,.72]],['A3','a',[[.6,.35],[.6,.35],[.72,.4],[.72,.4]]],['K2','b',[[.93,.5],[.93,.5],[.93,.5],[.93,.6]]],['B1','b',[[.45,.4],[.45,.4],[.52,.5],[.52,.5]]],['B2','b',[.68,.7]],['B3','b',[.8,.22]]],
 b:['A1','A2','A3',[.975,.45]],
 cap:['Sla de bal met een platte hand over de grond','A2 slaat door naar A3: de bal blijft op de grond','A3 slaat de bal tegen de bank van de tegenstander','Bank geraakt: doelpunt!']},
// ---------- eigen oefeningen ----------
// Gevangenis: de gevangene die vangt en ruilt was niet te zien
'm31':{bk:'throw',o:[['pylon',.62,.2],['pylon',.9,.2],['pylon',.62,.8],['pylon',.9,.8],['vak',.76,.5,'gevangenis',.28,.6]],
 p:[['T','t',[.45,.64]],['A','a',[[.2,.45],[.38,.45],[.38,.45],[.04,.75],[.04,.75],[.04,.75],[.04,.75]]],['B','a',[[.12,.45],[.12,.45],[.12,.45],[.2,.45],[.38,.45],[.38,.45],[.84,.68]]],['C','a',[[.04,.45],[.04,.45],[.04,.45],[.12,.45],[.12,.45],[.12,.45],[.2,.45]]],['D','a',[[.04,.25],[.04,.25],[.04,.25],[.04,.45],[.04,.45],[.04,.45],[.12,.45]]],
  ['G','b',[[.82,.68],[.82,.68],[.82,.68],[.82,.68],[.82,.68],[.7,.66],[.2,.8]]]],
 b:['T',[.43,.4],[.68,.32],[.68,.32],[.68,.32],[.68,.32],[.68,.32]],b2:[null,null,null,'T',[.43,.4],'G','G'],
 cap:['De trainer gooit de bal aan als set-up','A slaat of speelt de bal in de gevangenis','Op de grond in de gevangenis: A blijft vrij','Daarna is B aan de beurt','B slaat, maar gevangene G vangt de bal','G mag eruit en B moet erin','Lukt het niet in de gevangenis? Dan moet je er ook in']},
// Raak de speler: er stond niemand in het veld aan de overkant
'm34':{bk:'throw',
 p:[['S1','a',[-.04,.3]],['S2','a',[-.04,.5]],['S3','a',[-.04,.7]],['S4','a',[-.04,.88]],['R1','b',[.62,.25]],['R2','b',[[.72,.55],[.72,.55],[.72,1.07],[.72,1.07]]],['R3','b',[.88,.3]],['R4','b',[.86,.78]]],
 b:['S1','R2',[.72,.65],[.72,.65]],b2:['S2','S2','S2',[.78,.4]],
 cap:['S1 kiest een doel en serveert: R2 geraakt!','R2 moet het veld uit','S2 is aan de beurt: mis, iedereen blijft staan','Na 2 minuten wisselen: wie raakte de meeste spelers?']},
// Krant op het net: de krant ontbrak
'm35':{bk:'throw',o:[['vak',.5,.5,'',.035,.3],['vak',.57,.3,'krant',.001,.001]],
 p:[['A','a',[.1,.5]],['B','a',[.1,.3]],['C','a',[.1,.7]],['D','a',[.1,.88]]],
 b:['A',[.5,.5],[.84,.62],[.84,.62],[.84,.62]],b2:['B','B','B',[.49,.44],[.46,.4]],
 cap:['A serveert laag en strak op de krant','Krant geraakt en goed in het veld: 1 punt','B serveert en raakt de krant ook','Maar deze bal komt in het net','Krant geraakt, maar in het net of uit: telt niet']},
// Serveren met letters: na-serveren op dezelfde plek en de letter ontbraken; hoepels horen bij 'makkelijker'
'm36':{bk:'throw',o:[['vak',.8,.3,'plek',.16,.3]],
 p:[['A','a',[-.04,.3]],['B','a',[-.04,.5]],['C','a',[-.04,.7]],['D','a',[-.04,.88]]],
 b:['A',[.82,.24],[.82,.24],[.82,.24]],b2:['B','B',[.66,.74],[.66,.74]],
 cap:['A serveert ergens in het veld','B moet op dezelfde plek serveren','Mis! B krijgt een letter: de S van SERVEER','Woord vol? Doe een opdracht. Elke ronde begint een ander']},
// Sprongbal telt dubbel: de set-up en de sprongbal die 2 punten oplevert waren niet te zien
'm50':{bk:'throw',
 p:[['A1','a',[.43,.55]],['A2','a',[[.2,.28],[.2,.28],[.2,.28],[.38,.26],[.38,.26]]],['A3','a',[.2,.75]],['B1','b',[.58,.5]],['B2','b',[.8,.3]],['B3','b',[.8,.7]]],
 b:['B2','A2','A1',[.42,.18],[.72,.5]],
 cap:['Speel 2 tegen 2 of 3 tegen 3, zoals in de wedstrijd','A2 passt naar A1','A1 speelt de tweede bal hoog; A2 loopt aan','A2 springt en slaat hem over het net','Gewonnen met een sprongbal = 2 punten, anders 1']},
});
