// minis-l3.js – eigen animaties voor mini-oefeningen van level 3 (28-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, zelf hooghouden,
// circuits, vrije partijvormen) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// ---------- aanvallen ----------
// Scoor je punt! (twee verdedigers, daarna nog één)
'0196429a-e516-7b98-a481-6fa5f85944a0':{bk:'throw',o:[['kar',.94,.88]],
 p:[['T','t',[.42,.62]],['A','a',[.3,.5]],['V1','b',[[.72,.35],[.72,.35],[.72,.35],[1.04,.2],[1.04,.2],[1.04,.2]]],['V2','b',[[.72,.65],[.72,.65],[.72,.65],[.72,.65],[.66,.56],[.9,.8]]]],
 b:['T',[.33,.45],'V1','V1','V1','V1'],b2:['T','T','T',[.33,.45],'V2','V2'],
 cap:['De trainer gooit op voor de slagschouder van A','A scoort met smash, tip of push; V1 vangt','V1 gaat met de bal weg; de trainer gooit opnieuw op','A valt aan op de laatste verdediger V2','V2 legt de bal snel in de bak en verdedigt nog een keer','Daarna oefen je zelfstandig 1 tegen 1']},
// Tchoukbal
'0196429c-a936-70c9-935b-fad1be5f5b7e':{bk:'throw',o:[['kast',.3,.45],['kast',.3,.8]],
 p:[['A','a',[[.15,.45],[.17,.45],[.2,.41],[.2,.41],[.7,.5]]],['B','a',[.15,.8]]],
 b:['A',[.3,.45],[.21,.37],[.75,.45],'A'],
 cap:['A smasht de bal in de tchouk','De bal springt terug','A speelt hem direct over het net','A haalt de bal op en probeert het opnieuw','Hoe vaak lukt het?']},
// Gooi en smash!
'019642a4-0004-7cde-9b92-03fafc77125b':{bk:'throw',o:[['mat',.66,.25],['mat',.66,.75],['mat',.86,.5]],
 p:[['T','t',[.45,.56]],['A','a',[[.2,.45],[.2,.45],[.38,.44],[.38,.44]]],['B','a',[.1,.45]],['C','b',[.82,.25]]],
 b:['A','T',[.42,.4],[.66,.25]],
 cap:['A gooit de bal naar de trainer','De trainer gooit op; A rent naar de bal','A smasht de bal op een mat','Mat geraakt = punt. Aan de overkant gooien ze zelf op']},
// Doelballen (1 tegen 1, doel van pylonen)
'0196429a-e516-7b98-a481-6fa5f7436de7':{bk:'throw',o:[['pylon',.02,.35],['pylon',.02,.65],['pylon',.98,.35],['pylon',.98,.65]],
 p:[['A','a',[[.3,.5],[.3,.5],[.3,.5],[.12,.46]]],['B','b',[[.9,.5],[.9,.42],[.62,.45],[.62,.45]]]],
 b:['A','B','B','A'],
 cap:['A gooit op en pusht of smasht op het doel van B; B vangt','B rent met de bal naar het net','B springt en valt terug aan; A verdedigt','Bal in het doel van de tegenstander = punt']},
// Smashball level 3 (3 tegen 3, driehoek met de punt naar voren)
'01965d48-aef9-70a9-8164-4ac8c5d9caea':{bk:'throw',
 p:[['S','a',[[-.04,.5],[.25,.5],[.25,.5],[.25,.5],[.25,.5]]],['A2','a',[.3,.25]],['A3','a',[.3,.75]],
  ['C','b',[.6,.5]],['D','b',[[.82,.3],[.8,.36],[.8,.36],[.8,.36],[.8,.36]]],['E','b',[[.82,.7],[.82,.7],[.82,.7],[.7,.66],[.7,.66]]]],
 b:['S','D','C','E',[.22,.38]],
 cap:['De serveerder gooit met één hand over het net','D vangt zonder stuit en gooit naar setter C bij het net','C speelt boven- of onderhands naar E','E smasht terug (mag één keer stuiten voor het vangen)','Bij elke bal over het net wissel je van positie']},
// ---------- blokkeren ----------
// Blok de pylon
'01964291-b2ab-7de3-97d8-459aa6ec7947':{bk:'throw',o:[['pylon',.92,.3],['pylon',.92,.5],['pylon',.92,.7]],
 p:[['A','a',[[.42,.5],[.42,.5],[.82,.5]]],['B','a',[.25,.4]],['C','a',[.25,.62]],['V','b',[[.82,.5],[.87,.4],[.18,.62]]]],
 b:['A',[.92,.28],'V'],
 cap:['A springt bij het net en gooit tweehandig naar de pylonen','V keept. Pylon om = punt','A wordt verdediger; V haalt de bal en sluit aan']},
// Dunk en scoor (pylonen van de kast)
'01964291-b2ac-7f4f-bbcb-5629b6e991e7':{bk:'throw',o:[['kast',.6,.35],['pylon',.63,.33],['kast',.6,.7],['pylon',.57,.68],['pylon',.63,.68]],
 mo:[['pylon',[[.57,.33],[.57,.33],[.66,.26],[.66,.26]]]],
 p:[['A','a',[[.44,.35],[.44,.35],[.64,.44],[.44,.35]]],['B','a',[.3,.35]],['C','a',[.44,.7]],['D','a',[.3,.7]]],
 b:['A',[.58,.32],'A','A'],
 cap:['A springt en gooit de bal tweehandig naar de pylonen','Pylon van de kast!','A haalt snel de bal op','Welk tweetal krijgt als eerste alle pylonen eraf?']},
// Mik en door (hoepels aan het koord boven het net)
'01964291-b2ac-7f4f-bbcb-5629b78092a2':{bk:'throw',o:[['hoepel',.55,.35],['hoepel',.55,.65]],
 p:[['A','a',[.44,.35]],['B','b',[[.76,.4],[.76,.4],[.7,.38],[.7,.38]]]],
 b:['A',[.55,.35],[.66,.38],'B'],
 cap:['A dunkt de bal door de hoepel aan het koord','De bal stuit aan de overkant op de grond','B vangt hem zo snel mogelijk na de stuit','Nu is B aan de beurt']},
// ---------- bovenhands ----------
// Onder de bal
'019639d7-cacf-7108-a9ce-98255c4699a7':{net:false,bk:'high',
 p:[['A','a',[.3,.5]],['B','b',[.62,.5]]],
 b:['A','B','A'],
 cap:['A gooit de bal recht van voren aan','B (op één knie) speelt hem bovenhands met een boog','Terug naar A. Wissel na 8 ballen']},
// Stuit en set
'019639d9-9d41-74f2-94ca-8c0c5c1b90d0':{bk:'bounce',
 p:[['A','a',[.3,.5]],['B','b',[.72,.5]]],
 b:['A',[.3,.38],[.67,.5],'A'],
 cap:['A gooit de bal voor zichzelf op','A speelt hem hoog naar de overkant','De bal stuit vlak voor B; B speelt bovenhands terug','Hoe vaak gaat de bal heen en weer met maar 1 stuit?']},
// Bounce en play (vier spelers draaien door)
'019639e0-f54a-7f62-8897-49897e4040fb':{net:false,bk:'high',o:[['korf',.75,.5]],
 p:[['A','a',[[.2,.5],[.2,.5],[.38,.54],[.38,.54],[.38,.54]]],['B','s',[.45,.62]],['C','a',[.84,.56]],['D','w',[.1,.75]]],
 b:['A','B',[.42,.5],[.75,.5],'C'],
 cap:['A gooit de bal naar B bij het net','B gooit de bal omhoog; A loopt ernaartoe','A speelt hem bovenhands door de korf','C vangt onder de korf','Doordraaien: spelen → opgooien → vangen → rust']},
// Grootste stuiterbal (tegen de gymbal)
'019639e0-f54b-7880-b08a-995af1c5dd0c':{net:false,bk:'high',o:[['kar',.78,.86]],
 mo:[['grootbal',[[.7,.45]]]],
 p:[['A','a',[[.2,.5],[.2,.5],[.38,.48],[.38,.48],[.5,.48]]],['B','s',[[.45,.6],[.45,.6],[.45,.6],[.45,.6],[.55,.55]]],['C','a',[.1,.5]]],
 b:['A','B',[.42,.44],[.68,.45],[.53,.5]],
 cap:['A gooit de bal naar B bij het net','B gooit hem hoog op (1)','A speelt bovenhands tegen de gymbal (2)','A en B vangen samen de terugkomende bal','Andere rij: hetzelfde, maar nu mikken in de kar']},
// Boodschappen scoren
'019639e0-f54b-7880-b08a-995af206a12c':{bk:'high',o:[['kar',.45,.88]],
 mo:[['hoepel',[[.78,.68],[.78,.68],[.72,.62]]]],
 p:[['G','w',[.45,.5]],['S','a',[.3,.5]],['C','b',[.75,.35]],['D','b',[[.8,.72],[.8,.72],[.74,.66]]]],
 b:['G','S',[.72,.62]],
 cap:['De aangooier gooit onderhands naar de 2-meterlijn','Bovenhands met een ruime boog over het net','Vangen in de tas of door de hoepel. Tel samen']},
// Pylonen omspelen
'019d960a-8d61-7cf3-93b9-4a8f78628e27':{bk:'high',
 o:[['pylon',.8,.25],['pylon',.88,.5],['pylon',.8,.75],['pylon',.2,.25],['pylon',.12,.5],['pylon',.2,.75],['kar',.03,.9],['kar',.97,.9]],
 p:[['A','s',[.4,.42]],['B','a',[[.3,.5],[.32,.48],[.32,.48],[.75,.3]]],['C','s',[.6,.58]],['D','b',[.7,.5]]],
 b:['A',[.33,.44],[.8,.25],'B'],
 cap:['A gooit de bal omhoog voor B','B speelt hem bovenhands over het net op een pylon','Pylon om! Ballen op? Snel ophalen','Daarna wisselen A en B van positie']},
// ---------- onderarms ----------
// Kattenrug
'019642d1-d27f-7fa9-8db8-011189d8ba6d':{bk:'throw',
 p:[['A','a',[.3,.5]],['B','b',[.75,.4]],['C','b',[.62,.72]]],
 b:['A','B','C'],b2:['C','A','A'],
 cap:['A gooit naar B; tegelijk gooit C onder het net door naar A','B speelt onderarms naar C','Hoe vaak vangt C? Na 10 ballen wisselen']},
// 10x passen
'019642d1-d27f-7fa9-8db8-01118a6be916':{bk:'throw',o:[['vak',.445,.5,'2 m',.11,.9]],
 p:[['G','b',[.66,.5]],['P','a',[.2,.5]],['V','a',[[.4,.62],[.4,.62],[.43,.52]]]],
 b:['G','P','V'],
 cap:['De aangooier gooit vanaf de 2-meterlijn','De passer speelt onderarms naar het net','Vangbal binnen 2 meter van het net = 1 punt']},
// Stoelbal (onderarms)
'019642d3-9488-772e-83b1-bae7fda5bc7a':{bk:'throw',o:[['stoel',.4,.3]],
 p:[['G1','b',[.72,.35]],['G2','b',[.72,.65]],['P','a',[.22,.5]],['Z','a',[.4,.3]]],
 b:['G1','P','Z','G1'],
 cap:['De ingooier gooit in vanachter de 2-meterlijn','P passt onderarms naar de speler op de stoel','Gevangen = 1 punt; de zitter rolt de bal terug','Wissel om de 2 minuten van functie']},
// Hoephoephoepel
'019642da-e669-721e-926c-ddf748e758e3':{net:false,bk:'throw',o:[['hoepel',.7,.2],['hoepel',.7,.4],['hoepel',.7,.6],['hoepel',.7,.8]],
 p:[['H1','w',[.7,.2]],['H2','w',[.7,.4]],['H3','w',[.7,.6]],['H4','w',[.7,.8]],['P','a',[[.35,.2],[.35,.2],[.35,.2],[.35,.4],[.35,.4]]]],
 b:['H1','P','H1','H1','H1'],b2:[null,null,null,'P','H2'],
 cap:['H1 gooit de bal aan','P passt onderarms terug: vangbal = 1 punt','P schuift zijwaarts; H2 gooit aan','Weer onderarms terug naar de hoepel','Na 4 hoepels start je weer vooraan']},
// ---------- serveren ----------
// Levende vissenspel
'01965c40-fdb2-7685-9947-80def2259eb6':{bk:'throw',
 p:[['1','a',[.25,.5]],['2','a',[.7,.25]],['3','a',[[.76,.55],[.76,.55],[.25,.7]]],['4','a',[.7,.82]]],
 b:['1','3','3'],
 cap:['Nummer 1 gooit onderhands vanaf de 4,5 meter-lijn','3 vangt de bal vanaf de knieën: vrijgespeeld!','3 pakt een bal en gooit ook. Wie is als laatste vrij?']},
// Heen en weer (serveren naar je teamgenoot in de hoepel)
'01965c48-6245-7414-b2e9-2283989e49ec':{bk:'throw',o:[['hoepel',.65,.3],['hoepel',.65,.8]],
 mo:[['hoepel',[[.8,.55]]]],
 p:[['A','a',[[-.04,.5],[-.04,.5],[.8,.55]]],['H','a',[[.8,.55],[.8,.55],[-.04,.5]]],['B','a',[-.04,.3]]],
 b:['A','H','H'],
 cap:['A serveert naar de teamgenoot in de hoepel','Gevangen? A gaat naar de hoepel, H gaat serveren','Wie haalt de meeste punten in 3 minuten?']},
// Serveeeeeer (pylonen op 3, 4, 5 en 6 meter)
'01965c48-6246-7a65-92a5-8b0eb0f1839f':{bk:'throw',o:[['pylon',.33,.56],['pylon',.28,.56],['pylon',.22,.56],['pylon',.17,.56]],
 p:[['A','a',[[.33,.48],[.33,.48],[.28,.48],[.28,.48]]]],
 b:['A',[.75,.5],[.75,.5],[.75,.5]],b2:[null,null,'A',[.82,.35]],
 cap:['A serveert vanaf de pylon op 3 meter','4 keer gelukt? Eén pylon naar achteren','Nu vanaf 4 meter, zo door tot 6 meter','Daarna in tweetallen: de service moet ook gevangen worden']},
// Kopie-paste serveren
'01965c48-6246-7a65-92a5-8b0eb1af1da8':{bk:'throw',o:[['mat',.68,.28],['mat',.68,.72],['mat',.86,.4],['mat',.86,.84]],
 p:[['A','a',[-.04,.35]],['B','a',[-.04,.62]]],
 b:['A',[.68,.28],[.68,.28]],b2:['B','B',[.69,.3]],
 cap:['A serveert op een mat','Raak! Nu serveert B op dezelfde mat','Allebei op dezelfde mat = 1 punt']},
// Verzamelen! (hoepels halen)
'01965c48-6246-7a65-92a5-8b0eb20711ce':{bk:'bounce',o:[['hoepel',.82,.6],['hoepel',.66,.8],['hoepel',.3,.75]],
 mo:[['hoepel',[[.7,.3],[.7,.3],[.7,.3],[.32,.18]]]],
 p:[['A','a',[[.25,.42],[.25,.42],[.68,.36],[.3,.22]]],['B','b',[.75,.55]]],
 b:['A',[.7,.3],'A','A'],
 cap:['A serveert vanaf de 4,5 meter-lijn','Eerste stuit in de hoepel? Snel de hoepel ophalen','Leg hem aan je eigen kant van het net','Welk team heeft na de tijd de meeste hoepels?']},
// ---------- verdedigen ----------
// Turboduiken
'0196393c-2b13-75c9-8d33-e169151acf2c':{net:false,o:[['dikkemat',.4,.35],['dikkemat',.4,.72]],
 p:[['A','a',[[.2,.35],[.32,.35],[.5,.35],[.45,.18],[.2,.3]]],['B','a',[.12,.35]],['C','b',[.2,.72]],['D','b',[.12,.72]]],
 cap:['A rent naar de mat','A duikt glijdend over de mat','En verlaat hem aan de andere kant','Om de mat heen terug; nu mag de volgende','Welk team duikt het eerst 20 keer?']},
// Dolfijnen en tijgers (onder de mat op twee banken door)
'0196393c-2b13-75c9-8d33-e169153027a5':{net:false,o:[['bank',.5,.24],['bank',.5,.36],['dikkemat',.5,.3],['bank',.5,.66],['bank',.5,.78],['dikkemat',.5,.72]],
 p:[['A','a',[[.12,.3],[.36,.3],[.52,.3],[.68,.3]]],['B','a',[.12,.72]]],
 cap:['Neem een aanloop','Duik onder de mat door','Lukt het niet helemaal? Tijger het laatste stukje','Ren terug en sluit aan']},
// Sloveens matduiken
'0196393c-2b13-75c9-8d33-e16914ae3985':{net:false,
 mo:[['dikkemat',[[.5,.5],[.5,.5],[.62,.42],[.62,.42]]]],
 p:[['T','t',[.5,1.08]],['1','a',[.1,.15]],['2','a',[.9,.15]],['3','a',[[.1,.85],[.42,.58],[.6,.45],[.1,.85]]],['_3','a',[[.16,.88],[.46,.62],[.64,.48],[.16,.88]]],['4','a',[.9,.85]]],
 cap:['De trainer roept "3!": groepje 3 rent naar de mat','Iedereen duikt tegelijk: de mat schuift weg','Terug naar je plek','Daarna roept de trainer het volgende nummer']},
// ---------- tactiek ----------
// Wie passt de bal? (2 tegen 2)
'01965cf6-4f15-7102-b88c-caf650a664f4':{bk:'throw',
 p:[['A','a',[[.25,.4],[.25,.4],[.25,.4],[.38,.45],[.38,.45]]],['B','a',[.3,.66]],['C','b',[.75,.35]],['D','b',[.75,.65]]],
 b:['C','A','B','A',[.8,.6]],
 cap:['C gooit onderhands in; de eerste bal mag je vangen','A gooit op en speelt bovenhands naar B','B maakt een snelle vang-gooi terug (max. 3 sec)','A speelt over het net, waar de tegenstanders niet staan','Scoor in het veld van de tegenstander']},
// Als-dan (gooien = onderarms, stuiten = bovenhands)
'01965cf8-1941-7c93-ac97-9f58955595a8':{bk:'throw',o:[['pylon',.15,.3],['korf',.4,.7],['pylon',.85,.7],['korf',.6,.3]],
 p:[['G','a',[.15,.25]],['P','a',[[.08,.6],[.28,.55],[.28,.55],[.28,.55],[.15,.3]]],['V','a',[.46,.78]],['R','w',[.05,.78]]],
 b:['G','P',[.4,.7],'V','V'],
 cap:['G gooit in (gooien = onderarms, stuiten = bovenhands)','P speelt hem onderarms in de korf','Raak = 1, erdoor = 2; vangt afvanger V: 1 extra','Na elke actie draait iedereen een plek door','Eerste team met 15 punten wint']},
// Hoepelbal (2 tegen 2, samen een hoepel)
'01965cff-7bac-7490-ad1a-923c10b4783c':{bk:'throw',
 mo:[['hoepel',[[.33,.5],[.25,.4],[.25,.4],[.25,.4],[.25,.4]]]],
 p:[['A','a',[[.3,.42],[.22,.33],[.34,.3],[.34,.3],[.34,.3]]],['B','a',[[.3,.6],[.28,.47],[.28,.47],[.28,.47],[.28,.47]]],['C','b',[.75,.35]],['D','b',[.75,.65]]],
 b:['C',[.25,.4],'A','B',[.75,.62]],
 cap:['C gooit in; A legt de hoepel waar de bal stuitert','B speelt hem na de stuit onderarms naar A','A maakt een vang-gooi terug naar B','B speelt bovenhands hoog over het net','Daarna snel samen de hoepel weer oppakken']},
// ---------- warming-up ----------
// Bruggetjes estafette
'01965d13-9397-74c4-996d-24159554234b':{net:false,bk:'roll',
 p:[['A','a',[[.1,.35],[.3,.35],[.5,.35],[.5,.35]]],['B','a',[.2,.35]],['C','a',[.3,.35]],['D','a',[.4,.35]],['_1','b',[.2,.72]],['_2','b',[.3,.72]],['_3','b',[.4,.72]]],
 b:['A','A','A','B'],
 cap:['De achterste (A) stapt met de bal over de anderen','Wie overstapt is, maakt een bruggetje (ligsteun)','A rolt de bal onder de bruggetjes naar de achterste','Nu stapt B over. Welk team is eerst aan de overkant?']},
// Stuit-en-vangbal (tegen de muur)
'01965d2d-3384-7cd0-8d7d-657736c29ac0':{net:false,bk:'throw',o:[['muur',.97,.5]],
 p:[['A','a',[.55,.4]],['B','b',[[.7,.55],[.7,.55],[.74,.45]]]],
 b:['A',[.96,.42],'B'],
 cap:['A gooit de tennisbal met een strekworp tegen de muur','B vangt de terugkomende bal','Daarna moeilijker: B start achter A of met de rug naar de muur']},
// Turbo (winnaar blijft staan)
'01965d38-3482-7cdd-96d5-041085814cda':{bk:'throw',
 p:[['T','t',[.5,1.08]],['A','a',[.22,.4]],['B','a',[[.3,.65],[.3,.65],[.26,.46],[.36,.45],[.36,.45]]],
  ['C','b',[[.75,.35],[.75,.35],[.75,.35],[.75,.35],[.62,1.1]]],['D','b',[[.75,.65],[.75,.65],[.75,.65],[.75,.65],[.68,1.1]]],
  ['E','w',[[.38,1.1],[.38,1.1],[.38,1.1],[.38,1.1],[.75,.35]]],['F','w',[[.32,1.1],[.32,1.1],[.32,1.1],[.32,1.1],[.75,.65]]]],
 b:['T','A','B',[.82,.6],'E'],
 cap:['De trainer gooit in naar een tweetal','A speelt onderarms omhoog; B vangt','B gooit op en scoort met een aanval','Gescoord: A en B blijven. C en D eruit, E en F erin','Het nieuwe team krijgt meteen een bal van de trainer']},
// Aanvallen op de mat
'm44':{bk:'throw',o:[['mat',.8,.5]],
 p:[['T','t',[.45,.35]],['A','a',[[.2,.5],[.2,.5],[.38,.42],[.38,.42],[.8,.5]]],['M','b',[[.82,.56],[.82,.56],[.82,.56],[.82,.56],[.06,.62]]],['B','a',[.08,.5]]],
 b:['A','T',[.42,.38],[.8,.5],'M'],
 cap:['A gooit de bal naar de trainer','De trainer biedt hem hoog langs het net aan','A slaat de bal over het net op de mat','Raak: A gaat op de mat staan; M sluit met de bal aan','De volgende in de rij is aan de beurt']}
});
