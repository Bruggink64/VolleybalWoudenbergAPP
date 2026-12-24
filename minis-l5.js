// minis-l5.js – eigen animaties voor mini-oefeningen van level 5 (29-11-2026). Uitleg van het formaat: minis-script.js.
// Alleen oefeningen waar het algemene sjabloon niet liet zien wat de bedoeling is; vrije vormen (tikkertjes, partijvormen,
// circuits, King of the court) houden hun sjabloon.
// Veld: u = 0..1 van links naar rechts (net op .5), v = 0..1 van boven naar onder.
addMiniScripts({
// Omschakelen met vier (eigen oefening)
'm69':{bk:'throw',T:14,
 p:[['T','t',[.64,.5]],['S','s',[[.42,.5],[.42,.5],[.42,.5],[.42,.5],[.37,.34],[.42,.5]]],['L','a',[[.22,.22],[.22,.22],[.26,.08],[.41,.17],[.41,.17],[.22,.22]]],['R','a',[[.22,.78],[.22,.78],[.26,.92],[.34,.86],[.3,.52],[.22,.78]]],['M','a',[[.1,.5],[.09,.5],[.1,.5],[.18,.4],[.24,.24],[.1,.5]]],['X','b',[.84,.25]],['Y','b',[.84,.75]]],
 b:['T','M','S',[.44,.16],'X','T'],
 cap:['De trainer slaat de bal in het veld; M verdedigt','M speelt hoog naar S; L en R lopen uit','S kiest wie de set-up krijgt: nu is dat L','L valt aan; de anderen dekken de aanval uit','Bal over? Meteen terug naar de ruit','Klaar voor de volgende bal; na 6 ballen doordraaien']},
// Floatservice in stapjes (eigen oefening)
'm70':{bk:'throw',T:15,o:[['muur',1.09,.5]],
 p:[['A','a',[[.9,.2],[.9,.2],[.9,.2],[.26,.35],[.26,.35],[-.04,.45],[-.04,.45]]],['V','b',[.8,.62]]],
 b:['A',[1.05,.2],'A','A','V','A','V'],
 cap:['Stap 1: sla kort en stevig tegen de muur, stop je hand','Draait de bal niet? Dan is hij goed','5 goede ballen? Naar stap 2: halverwege het veld','A serveert over het net; V vangt en kijkt of hij draait','Weer 5 goed? Naar stap 3: achter de achterlijn','A serveert vanachter de achterlijn','De bal zweeft zonder te draaien: goed gedaan!']},
// ---------- aanvallen ----------
'019d966f-44d4-75c3-8f63-e8a77927546a':{net:false,bk:'throw',o:[['vak',.66,.5,'tchouk',.06,.2],['kast',.3,.2],['kar',.3,.8]],
 p:[['A','s',[.3,.5]],['B','a',[.45,.5]],['C','w',[.18,.4]]],
 b:['A','B',[.65,.5],'B',[.3,.22]],
 cap:['Speler A set de bal naar speler B','B smasht de bal op de tchouk','De bal kaatst terug naar B','B speelt bovenhands in de open kast of de kar','Erin = 1 punt; C haalt de missers op']},
// ---------- blokkeren ----------
// ---------- bovenhands ----------
'0196f790-9329-778b-b010-78046027571e':{bk:'throw',
 p:[['A','a',[.15,.6]],['B','a',[.3,.82]],['C','a',[.42,.55]],['D','a',[.44,.25]]],
 b:['A','B','C','D',[.78,.35]],
 cap:['A gooit onderhands naar B','B speelt bovenhands naar C','C speelt bovenhands achterover naar D','D speelt de bal bovenhands over het net','Lukt dat? 1 punt. Na 2 minuten doordraaien']},
'0196f72d-ba06-7f80-b34a-acdf23021306':{bk:'throw',o:[['korf',.3,.15]],
 p:[['A','a',[.15,.7]],['B','a',[.3,.85]],['C','a',[.42,.5]],['D','w',[.22,.1]]],
 b:['A','B','C',[.3,.15],'D','A'],
 cap:['A gooit de bal naar B','B speelt bovenhands naar C','C speelt bovenhands richting de korf','D vangt de bal','D gooit de bal terug naar A','Raak = 1, door de korf = 2; achterover dubbel']},
'0196ed8d-2f84-79b0-96c7-2e0103e254f2':{bk:'throw',
 p:[['A','a',[.22,.5]],['B','a',[.42,.5]],['C','b',[.72,.5]]],
 b:['A','B','C','A'],
 cap:['A gooit de bal onderarms in een boog naar B','B speelt bovenhands achterover over het net naar C','C vangt en gooit de bal terug naar A','Na 1,5 minuut wisselen van rol']},
// ---------- onderarms ----------
'01966743-0799-76d5-a811-27208f25e142':{bk:'throw',
 p:[['A','b',[.72,.5]],['L','a',[[.15,.25],[.15,.25],[.15,.25],[.36,.2],[.36,.2]]],['M','s',[.43,.5]],['B','a',[.15,.72]]],
 b:['A','L','M',[.42,.18],[.75,.3]],
 cap:['A gooit de bal over het net','Linksachter speelt onderarms naar midvoor','Midvoor geeft een set-up naar linksvoor','Linksachter loopt mee en valt de bal aan','Na 10 beurten draait iedereen door']},
'01966744-d6d8-7204-b1cc-9d982b7c5b39':{bk:'high',
 p:[['A','a',[.45,.5]],['B','a',[[.2,.5],[.2,.5],[.32,.5],[.32,.5],[.32,.5]]],['C','b',[.75,.5]],['D','b',[.75,.25]]],
 b:['A','B','B','C','A'],
 cap:['A gooit de bal naar B','B passt onderarms naar voren en vangt hem zelf','B gooit op en speelt bovenhands over het net','C geeft de bal terug aan A','Na 10 keer draait iedereen door']},
// ---------- serveren ----------
'019667bb-dbc3-792b-8ac4-0bca9a63e3a2':{bk:'high',
 p:[['A','a',[[.42,.35],[.42,.35],[.42,.35],[.42,.35]]],['B','b',[[.58,.35],[.58,.35],[.65,.35],[.65,.35]]],['C','a',[.42,.7]],['D','b',[.58,.7]]],
 b:['A','B','B','A'],b2:['C','D','D','C'],
 cap:['Serveer met een hoge boog over het net','Gevangen? Dan mag je een stap naar achteren','Serveer de regenboog terug','Lukt het? Steeds een stapje verder van het net']},
// ---------- verdedigen ----------
'0196ed96-5987-7c6b-9744-5ad85824d897':{bk:'throw',
 p:[['A','b',[[.72,.5],[.72,.5],[.72,.5],[.9,.62]]],['D','a',[[.25,.5],[.25,.36],[.5,.04],[.72,.5]]],['E','a',[.1,.5]]],
 b:['A','D','D','D'],
 cap:['A gooit strak en laag naast D; D vangt de bal','D loopt naar de kant waar de bal vandaan kwam','D wordt daar de nieuwe aangooier','Doel: geen enkele bal op de grond laten vallen']},
'0196ed96-5987-7c6b-9744-5ad85c9bbc2b':{bk:'throw',o:[['kast',.58,.25],['kast',.58,.75]],
 p:[['S','b',[.58,.25]],['H','w',[.64,.18]],['A','a',[.15,.25]],['B','a',[[.2,.5],[.2,.5],[.25,.62],[.25,.62]]],['C','a',[[.15,.75],[.18,.72],[.18,.72],[.18,.72]]]],
 b:['S','C','B','S'],
 cap:['Vanaf de kast slaat S diagonaal over het net','Eén verdediger speelt de bal omhoog','Een tweede speler vangt; bal terug naar de kast','Na 9 keer schuift iedereen een plek door']},
// ---------- tactiek ----------
'0196a4bc-f0a1-7c7a-8276-73f50b3658cc':{bk:'throw',
 p:[['T','t',[.15,.85]],['S','s',[[.45,.6],[.28,.5],[.28,.5],[.42,.55]]],['A','a',[[.3,.15],[.3,.15],[.4,.18],[.4,.18]]],['K','b',[[.55,.5],[.55,.5],[.55,.2],[.55,.2]]],['D','b',[.8,.6]]],
 b:['T','S',[.42,.18],[.8,.6]],
 cap:['Trainer gooit midden in het veld; S loopt naar de bal','S draait in en set naar de aanvalsplek','A valt aan tegen blokker en verdediger; S dekt uit','Bal op de grond? Iedereen draait een positie door']},
// ---------- warming-up ----------
'0196a498-5501-74a5-ac7d-18d6a849fb93':{bk:'throw',
 p:[['A','a',[[.3,.5],[.5,.96],[.88,.62],[.88,.62],[.88,.62]]],['B','a',[[.15,.5],[.15,.5],[.3,.5],[.3,.5],[.3,.5]]],['C','b',[[.7,.5],[.7,.5],[.7,.5],[.5,.04],[.12,.4]]],['D','b',[.85,.5]]],
 b:['A','C','C','B','B'],
 cap:['A gooit de bal over het net en loopt erachteraan','A sluit aan aan de overkant; B schuift door','C gooit naar B en loopt achter de bal aan','C sluit aan aan de overkant','20 keer gelukt? Dan zelf opspelen en overgooien']},
'0196a498-5501-74a5-ac7d-18d6a8cc9df2':{bk:'throw',
 p:[['R','b',[[.95,.7],[.95,.7],[.95,.7],[.55,.04],[.2,.28]]],['L','a',[[.2,.25],[.2,.25],[.2,.25],[.35,.4],[.43,.5]]],['M','a',[[.43,.5],[.43,.5],[.43,.5],[.48,.96],[.9,.72]]]],
 b:['R','L','M','M','M'],
 cap:['De speler rechts serveert of gooit over het net','Links speelt onderarms naar midvoor','Midvoor vangt; iedereen volgt zijn eigen bal','Midvoor loopt door naar de serveerplek','Nu begint de nieuwe serveerder']},
'0196a49a-2312-73ee-9105-62d959212af8':{net:false,bk:'high',
 p:[['A','a',[[.36,.5],[.36,.5],[.62,.5],[.62,.5]]],['B','w',[.49,.5]]],
 b:['A',[.55,.5],'A','A'],
 cap:['A gooit de bal hoog op','A springt over B (het bokje) heen','A vangt de bal weer','Daarna wisselen: A wordt het bokje']}
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// minis level 5, index 0-49 (l5a): nagelopen tekst <-> animatie
addMiniScripts({
// Het aanvallende team: V sloot niet echt aan, A eindigde boven op B, tweede kant (rechtsvoor) ontbrak
'019666b9-af21-705d-afad-a50bc4c11fa3':{o:[['mat',.76,.28],['mat',.76,.74]],
 p:[['S','s',[.45,.52]],['A','a',[[.25,.28],[.25,.28],[.4,.28],[.4,.28],[.4,.28],[.5,-.12],[.9,.28]]],['B','a',[[.1,.28],[.1,.28],[.1,.28],[.1,.28],[.25,.28],[.25,.28],[.25,.28]]],
  ['V','b',[[.9,.28],[.9,.28],[.9,.28],[.88,.28],[.42,-.1],[.1,.28],[.1,.28]]],['C','a',[.25,.74]],['W','b',[.9,.74]]],
 b:['A','S',[.42,.25],[.76,.28],'V','V','V'],T:13,
 cap:['A gooit de bal naar de spelverdeler','De spelverdeler set de bal; A loopt aan','A smasht de bal op de mat','V vangt achter de mat en neemt de bal mee','V sluit aan in de rij aan zijn eigen zijde','A gaat nu achter de mat staan','De spelverdeler blijft 12 ballen staan, dan wisselen']},
// Raak slaan in het vak: pylonen ontbraken, A eindigde boven op C
'019666b9-af21-705d-afad-a50bc5b9c03c':{
 o:[['vak',.63,.125,'1',.2,.2],['vak',.63,.375,'2',.2,.2],['vak',.63,.625,'3',.2,.2],['vak',.63,.875,'4',.2,.2],['vak',.87,.125,'5',.2,.2],['vak',.87,.375,'6',.2,.2],['vak',.87,.625,'7',.2,.2],['vak',.87,.875,'8',.2,.2],
  ['pylon',.525,.25],['pylon',.525,.5],['pylon',.525,.75],['pylon',.75,.25],['pylon',.75,.5],['pylon',.75,.75],['pylon',.98,.25],['pylon',.98,.5],['pylon',.98,.75]],
 p:[['S','s',[.45,.5]],['A','a',[[.2,.28],[.2,.28],[.39,.28],[.39,.28],[.08,.74]]],['B','a',[[.08,.28],[.08,.28],[.08,.28],[.08,.28],[.2,.28]]],['C','a',[.2,.74]]],
 b:['A','S',[.42,.26],[.87,.62],[.87,.62]],
 cap:['A speelt de bal naar de spelverdeler','Set-up; A loopt aan','A smasht of tipt gericht in een vak','A sluit aan bij de andere rij','Elk nieuw vak = 1 punt, alle 8 vakken = +3 bonus']},
// Smash in het doel: A haalde de bal niet op en legde hem niet in de kar; losse mat in het veld
'019666bb-81b9-73b4-8853-b74736dc0875':{o:[['dikkemat',1.02,.5],['doel',.955,.5],['kar',-.06,.12]],
 p:[['T','t',[.25,.55]],['S','s',[.45,.5]],['A','a',[[.2,.24],[.2,.24],[.4,.24],[.4,.24],[.5,-.12],[.87,.3],[.5,-.12],[0,.1],[.08,.24]]],['B','a',[.2,.82]],['G','b',[[.9,.5],[.9,.5],[.9,.5],[.9,.42],[.9,.42],[.9,.5],[.9,.5],[.9,.5],[.9,.5]]]],
 b:['T','S',[.43,.22],[.88,.36],[.88,.36],'A','A',[-.06,.12],[-.06,.12]],T:15,
 cap:['De trainer gooit de bal naar de spelverdeler','Set-up naar linksvoor (de volgende naar rechtsvoor)','A smasht en probeert in het doel te scoren','A gaat zijn eigen bal ophalen','A pakt zijn bal','A loopt buiten het veld om terug','A legt de bal in de kar','A sluit weer aan als aanvaller','Gescoord? Dan word jij meteen de doelverdediger']},
// Smash tegen-standers: spelverdeler en aanvaller stonden over elkaar, het blok uit de tekst ontbrak
'019666c2-e385-718f-83a9-2b02a1b118fd':{
 p:[['S','s',[.43,.68]],['A','a',[[.2,.4],[.4,.4],[.4,.4],[.2,.4]]],['K','b',[[.55,.4],[.55,.4],[.55,.4],[.55,.4]]],['V','b',[[.82,.5],[.82,.5],[.82,.6],[.82,.5]]]],
 b:['S',[.43,.38],'V','S'],
 cap:['De spelverdeler gooit op; A loopt aan','A smasht over het blok (K)','V vangt de aanval en gooit terug naar de opgooier','Na 10 pogingen wissel; doel: 7 van de 10 goed']},
// Smash erlangs: tekst heeft twee spelverdelers en twee rijtjes; A haalde zijn bal niet
'019666c2-e385-718f-83a9-2b02a29631c5':{o:[['dikkemat',.555,.3],['dikkemat',.555,.72]],
 p:[['S','s',[.45,.46]],['R','s',[.45,.88]],['A','a',[[.2,.3],[.4,.3],[.4,.3],[.86,.04],[.45,-.1],[.08,.72]]],['B','a',[[.08,.3],[.08,.3],[.08,.3],[.08,.3],[.08,.3],[.2,.3]]],['C','a',[.2,.72]]],
 b:['S',[.42,.27],[.88,.08],'A','A','A'],T:12,
 cap:['Set-up: ~1 m voor de speler en ~1 m van het net','A smasht langs de mat (het blok) of via het blok uit','A haalt zijn eigen bal op','A loopt buitenom terug','A sluit aan in het andere rijtje','Na 2 minuten komen er andere spelverdelers']},
// Smash en hit: tweede aangooier, tweede rijtje en tweede blokker ontbraken
'019666c2-e385-718f-83a9-2b02a2e271c3':{o:[['bank',.57,.28],['kast',.84,.28],['bank',.43,.72],['kast',.16,.72]],
 p:[['G','w',[.44,.5]],['H','w',[.56,.5]],['K','b',[.55,.28]],['L','a',[.45,.72]],
  ['A','a',[[.2,.28],[.4,.28],[.4,.28],[.5,-.02],[.8,.12],[1.02,.72]]],['B','a',[[.08,.28],[.08,.28],[.08,.28],[.08,.28],[.2,.28],[.2,.28]]],
  ['X','b',[[.8,.72],[.6,.72],[.6,.72],[.5,1.02],[.2,.88],[-.02,.28]]],['Y','b',[[.92,.72],[.92,.72],[.92,.72],[.92,.72],[.8,.72],[.8,.72]]]],
 b:['G',[.43,.25],[.84,.28],[.84,.28],'A','A'],b2:['H',[.57,.69],[.16,.72],[.16,.72],'X','X'],T:12,
 cap:['Hoog aangooien (~3 m boven het net); aanvaller loopt aan','Sla langs of over de blokker op de bank','Richtpunt: de open kast aan de overkant','Haal na de aanval je bal op','Sluit aan bij het rijtje aan de andere kant','De twee aangooiers blijven vast staan']},
// Smash met blok: blokkeerders ontbraken, 6 van de 12 pylonen, en A liep naar een plek zonder rijtje
'019666c2-e385-718f-83a9-2b02a0ed1baa':{o:[['pylon',.7,.08],['pylon',.83,.08],['pylon',.96,.08],['pylon',.7,.92],['pylon',.83,.92],['pylon',.96,.92],['pylon',.3,.08],['pylon',.17,.08],['pylon',.04,.08],['pylon',.3,.92],['pylon',.17,.92],['pylon',.04,.92]],
 p:[['S','s',[.44,.5]],['R','s',[.56,.5]],['K','b',[.55,.28]],['L','a',[.45,.72]],
  ['A','a',[[.2,.28],[.4,.28],[.4,.28],[.5,-.08],[.82,.2],[1.03,.72]]],['B','a',[[.08,.28],[.08,.28],[.08,.28],[.08,.28],[.2,.28],[.2,.28]]],
  ['X','b',[[.8,.72],[.6,.72],[.6,.72],[.5,1.08],[.18,.8],[-.03,.28]]],['Y','b',[[.92,.72],[.92,.72],[.92,.72],[.92,.72],[.8,.72],[.8,.72]]]],
 b:['S',[.43,.25],[.83,.1],[.83,.1],'A','A'],b2:['R',[.57,.69],[.17,.9],[.17,.9],'X','X'],T:12,
 cap:['Set-up aan beide kanten; aanloop met een 2- of 3-pas','Smash langs of via het blok, richt op de pylonen','Haal na de smash je eigen bal op','Pak je bal','Sluit aan bij het andere rijtje','De spelverdelers S en R blijven vast staan']},
// Volleysquash game: pass, set-up en aanval liepen een stap achter; spelers stonden over elkaar; stuit op de vloer niet zichtbaar
'019d9695-b8ad-70a2-9235-c24044cb44f3':{net:false,o:[['muur',.99,.5],['pylon',.95,.22],['pylon',.95,.78]],
 p:[['A','a',[.5,.3]],['B','a',[.36,.5]],['C','b',[[.58,.76],[.58,.76],[.58,.76],[.58,.76],[.58,.76],[.58,.76],[.64,.68],[.64,.68],[.64,.68]]],['D','b',[.72,.46]]],
 b:['A',[.84,.4],[.975,.46],[.78,.64],'C','D','C',[.86,.6],[.975,.52]],T:15,
 cap:['Team 1 (A en B) smasht de bal op de vloer','Via de vloer tegen de muur, tussen de pylonen','Team 2 laat de bal eerst stuiten','C komt onder de bal','C geeft een pass naar D','D geeft een set-up','C smasht de bal op de vloer','Weer via de vloer tegen de muur','Nu team 1 weer. Welke groep maakt de grootste serie?']},
// 4 keer blokken: groepje van vier had vijf spelers, twee in plaats van vier blokken, gooiers te dicht op elkaar
'0196ed8e-f166-701c-9d7e-e5307fa88d08':{
 p:[['G','b',[.62,.33]],['H','b',[.62,.67]],['A','a',[[.45,.5],[.45,.33],[.45,.67],[.45,.33],[.45,.67],[.24,.74]]],['W','w',[[.24,.28],[.24,.28],[.24,.28],[.24,.28],[.24,.28],[.45,.5]]]],
 b:['G',[.5,.33],'G',[.5,.33],'G','G'],b2:['H','H',[.5,.67],'H',[.5,.67],'H'],T:12,
 cap:['G gooit met een strekworp over het net; A blokt (1)','H gooit; A verplaatst zijwaarts en blokt (2)','G gooit zijn volgende bal; blok 3','H gooit zijn volgende bal; blok 4','Na vier blokken wisselen van speler','Na twee beurten: aangooiers worden blokkers']},
// Gooi hem neer: A haalde zijn bal niet op en de andere rij ontbrak
'0196ed8e-f166-701c-9d7e-e5308059bed1':{o:[['mat',.24,.24],['mat',.24,.5],['mat',.24,.76]],
 p:[['A','a',[[.03,.24],[.03,.24],[.24,.24],[.45,.45],[.45,.45],[.45,.45],[.68,.8],[-.06,.76]]],['G','b',[.62,.45]],['B','a',[[-.06,.24],[-.06,.24],[-.06,.24],[-.06,.24],[-.06,.24],[-.06,.24],[-.06,.24],[.03,.24]]],['C','a',[.03,.76]]],
 b:['A','G','G','G',[.5,.45],[.68,.76],'A','A'],T:14,
 cap:['A gooit zijn bal vanaf de achterlijn naar de aangooier','A maakt een duik op de mat','A rent naar het net','De aangooier gooit de bal over het net','A blokkeert met een sprong','A haalt zijn eigen bal op','A sluit aan in de andere rij','De aangooier wisselt na 7 ballen']},
// Blokkeer het doel: doel stond te dicht op het net, tweede doel ontbrak en de rolwissel was niet te zien
'0196ed8e-f166-701c-9d7e-e53080a8c906':{o:[['doel',.79,.26],['doel',.79,.76]],
 p:[['A','a',[[.21,.26],[.21,.26],[.33,.26],[.33,.26],[.44,.06],[.55,.26]]],['K','b',[[.55,.26],[.55,.26],[.55,.26],[.55,.26],[.36,.46],[.21,.26]]],
  ['B','a',[[.21,.76],[.21,.76],[.33,.76],[.33,.76],[.33,.76],[.21,.76]]],['L','b',[[.55,.76],[.55,.76],[.55,.68],[.55,.68],[.55,.76],[.55,.76]]]],
 b:['A',[.24,.16],[.51,.26],[.36,.42],'K','K'],b2:['B',[.24,.66],[.78,.8],[.78,.8],[.78,.8],[.78,.8]],T:12,
 cap:['De aanvallers gooien zelf op, 3 meter van het net','Aanval op het doel; de blokkeerder springt','K blokt de bal van A; B scoort langs L','Geblokt: K pakt de bal','A en K wisselen van rol','Na 5 pogingen zonder blok wissel je sowieso']},
// Spiegelblok: spelers sloten aan op een lege plek in plaats van in de rij aan de overkant
'0196ed8d-2f83-7e63-8651-3ce31db33208':{
 p:[['L','a',[[.45,.5],[.45,.5],[.45,.28],[.45,.28],[.5,-.12],[.88,.5],[.88,.5]]],['R','b',[[.55,.5],[.55,.5],[.55,.28],[.55,.28],[.55,.28],[.5,-.12],[.12,.5]]],
  ['C','a',[[.25,.5],[.25,.5],[.25,.5],[.25,.5],[.25,.5],[.25,.5],[.45,.5]]],['D','b',[[.75,.5],[.75,.5],[.75,.5],[.75,.5],[.75,.5],[.75,.5],[.55,.5]]]],T:13,
 cap:['Bloksprong in het midden: high ten boven het net','De leider (L) kiest links of rechts; R spiegelt mee','Weer een bloksprong met high ten','Na twee sprongen: L loopt om het net','L sluit achteraan in de rij aan de overkant','R sluit aan in de andere rij; de volgende twee starten','De voorste speler van rij 1 is de nieuwe leider']},
// Blok-blok-blok: sjabloon toonde geen aangegooide bal, mat, muur, pionnen of post-its
'0196ed8e-f166-701c-9d7e-e530819e8fcd':{o:[['muur',-.1,.5],['dikkemat',-.04,.68],['pylon',.1,.42],['pylon',.145,.42],['pylon',.19,.42],['pylon',.235,.42],['pylon',.28,.42],['pylon',.325,.42]],
 p:[['A','a',[[.43,.06],[.45,.2],[.45,.4],[.45,.6],[.45,.8],[.08,.9],[.035,.68],[.12,.26],[.21,.6],[.3,.26],[.16,.04]]],['B','a',[[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.34,.04],[.43,.06]]],['C','a',[.25,.04]],['T','t',[.62,.8]]],
 b:['T','T','T','T',[.5,.8],'T','T','T','T','T','T'],T:18,
 cap:['Plek 1 langs het net: bloksprong','Plek 2: bloksprong','Plek 3: bloksprong','Plek 4: blokkeer de bal van de trainer','Duik naar de achterlijn','Pak een post-it en plak hem springend hoog op de mat','Zigzag door de pionnen','Zijwaarts verplaatsen','Zijwaarts verplaatsen','Weer aansluiten','Herhaal dit in 4 rondes']},
// Snelduel: teruglopen om de pionnen gebeurde niet, 2 van de 6 pylonen
'0196ed8d-2f84-79b0-96c7-2e01016f5e02':{o:[['pylon',.22,.22],['pylon',.34,.78],['pylon',.23,.78],['pylon',.78,.78],['pylon',.66,.22],['pylon',.77,.22]],
 p:[['A','a',[[.45,.5],[.23,.3],[.45,.5],[.45,.5],[.34,.94],[.23,.62],[.06,.5]]],['B','b',[[.55,.5],[.77,.7],[.56,.5],[.56,.5],[.66,.06],[.77,.38],[.94,.5]]],['T','t',[.5,.76]],
  ['C','a',[[.16,.5],[.16,.5],[.16,.5],[.16,.5],[.16,.5],[.16,.5],[.45,.5]]],['D','b',[[.84,.5],[.84,.5],[.84,.5],[.84,.5],[.84,.5],[.84,.5],[.55,.5]]]],
 b:['T','T',[.5,.5],[.58,.36],'T','T','T'],T:13,
 cap:['Op het sein rennen beide spelers naar hun eigen pylon','Terug naar het net; de trainer houdt de bal erboven','Wie de bal als eerste blokkeert, wint het duel','Daarna om de pionnen terug','Tip: oefen verschillende vormen van verplaatsen','Aansluiten in de rij; de volgende twee zijn aan de beurt','Nieuw duel']},
// Kijk en go: A haalde de bal niet op en bracht hem niet naar de kar
'0196ed8d-2f84-79b0-96c7-2e0101063430':{o:[['kar',-.06,.86]],
 p:[['T','t',[.36,.52]],['A','a',[[.25,.24],[.4,.24],[.4,.24],[.4,.24],[.3,.06],[-.06,.06],[-.06,.68]]],['B','a',[.25,.82]],['K','b',[[.55,.52],[.55,.24],[.55,.24],[.55,.24],[.55,.52],[.55,.52],[.55,.52]]]],
 b:['T',[.43,.22],[.5,.24],[.3,.02],'A','A',[-.06,.86]],T:13,
 cap:['Set-up naar links (of rechts); de blokker volgt','A speelt of smasht strak over het net','De blokker (K) blokt de bal','A haalt zijn bal; K gaat terug naar het midden','A loopt buiten het veld om','A legt de bal terug in de kar','Na 2 minuten wisselen van rol']},
// Hard in het blok: tweetallen stonden ver uit elkaar met een net; rolwissel en doordraaien ontbraken
'0196ed8d-2f84-79b0-96c7-2e0101ac4d20':{net:false,
 p:[['A','a',[.44,.26]],['B','b',[[.56,.26],[.56,.26],[.56,.26],[.56,.26],[.56,.26],[.68,.5],[.56,.76]]],['C','a',[.44,.76]],['D','b',[[.56,.76],[.56,.76],[.56,.76],[.56,.76],[.56,.76],[.56,.5],[.56,.26]]]],
 b:['A','B','A','B','A','A','A'],b2:['C','D','C','D','C','C','C'],T:12,
 cap:['A slaat hard naar B, op ongeveer 1 meter','B blokt de bal terug, zonder te springen','Na 10 ballen wisselen: B krijgt de bal','Nu slaat B en blokt A','Allebei geweest? De tweetallen draaien door','Iedereen krijgt een nieuwe partner','Opnieuw 10 ballen slaan en blokken']},
// Blok en verdedig niet alleen: het rotatiesysteem was niet te zien
'0196ed8d-2f84-79b0-96c7-2e01028f9096':{
 p:[['T','t',[.18,.5]],['S','s',[[.45,.55],[.45,.55],[.45,.55],[.45,.55],[.45,.55],[.3,.2]]],['A','a',[[.3,.2],[.3,.2],[.4,.2],[.4,.2],[.4,.2],[.55,.5]]],['B','a',[.3,.85]],
  ['K','b',[[.55,.5],[.55,.5],[.55,.22],[.55,.22],[.55,.22],[.8,.28]]],['D','b',[[.8,.28],[.8,.28],[.8,.28],[.8,.28],[.8,.28],[.45,.55]]],['E','b',[.8,.74]]],
 b:['T','S',[.43,.18],'E',[.8,.52],'E'],T:12,
 cap:['De trainer gooit de bal naar de setupper','Set-up voorover (of achterover)','Aanval; de blokkeerder springt mee','De verdediger speelt de bal omhoog of vangt hem','Draai door: setupper, aanvaller, blokkeerder, verdediger','De verdediger is nu setupper']},
// V-vorm: speler D kwam nooit aan de beurt
'0196f790-9329-778b-b010-78045ebe07d8':{
 p:[['B','a',[.43,.5]],['A','a',[[.2,.26],[.2,.26],[.2,.26],[.2,.26],[.2,.26],[.08,.5]]],['C','a',[.2,.76]],['D','w',[[.08,.26],[.08,.26],[.08,.26],[.08,.26],[.08,.26],[.2,.26]]]],
 b:['A','B','A','A','A','D'],b2:['C','C','C','B','C','C'],T:12,
 cap:['A gooit onderhands naar B','B speelt bovenhands terug; A vangt','C speelt bovenhands naar B','B speelt terug; C vangt','Daarna is speler D aan de beurt','Elke vangbal = 1 punt; na 10 wissel van rol']},
// In een driehoek: spelers stonden op een rechte lijn en D nam het aangooien niet over
'0196f790-9329-778b-b010-78045f793732':{
 p:[['A','a',[[.15,.72],[.15,.72],[.15,.72],[.15,.72],[.04,.96]]],['B','a',[.42,.62]],['C','a',[.42,.16]],['D','w',[[.03,.5],[.03,.5],[.03,.5],[.03,.5],[.15,.72]]]],
 b:['A','B','C','A','D'],
 cap:['A gooit de bal onderarms met een boog naar B','B speelt bovenhands achterover naar C','C vangt de bal en gooit hem terug naar A','D gooit nu aan (wisselt telkens met A)','Na 1,5 minuut wisselen van rol']},
// Bovenhands (2 met 2): alleen de helft van de rally; de weg terug via C en D ontbrak
'0196f734-fe85-7e72-8153-a978ef00ddfd':{
 p:[['A','a',[[.2,.34],[.2,.34],[.22,.34],[.34,.34],[.34,.34],[.27,.34],[.2,.34],[.2,.34]]],['B','a',[[.2,.72],[.2,.72],[.43,.6],[.43,.6],[.43,.6],[.3,.68],[.2,.72],[.2,.72]]],['T','t',[.78,1.1]],
  ['C','b',[[.8,.34],[.8,.34],[.8,.34],[.8,.34],[.8,.34],[.76,.34],[.66,.34],[.66,.34]]],['D','b',[[.8,.72],[.8,.72],[.8,.72],[.8,.72],[.8,.72],[.57,.6],[.57,.6],[.57,.6]]]],
 b:['T','A','B','A','C','D','C','A'],T:14,
 cap:['Er wordt onderhands over het net ingegooid op A','A speelt bovenhands naar het net; B loopt naar het net','B speelt naar A, die naar voren is gelopen','A speelt de bal over het net naar C','C speelt naar D, die naar het net loopt','D speelt terug naar C; A loopt weer naar achteren','C speelt over het net naar A','Ga door: hoe vaak kunnen jullie met zijn vieren over?']},
// Twee kansen: rotatie niet te zien en de zelfstandige kant rechts ontbrak
'0196f792-5e9c-771b-a322-dc30a7d981e6':{o:[['korf',.14,.5],['korf',.86,.5]],
 p:[['T','t',[.3,.9]],['A','a',[[.43,.5],[.43,.5],[.43,.5],[.34,.56],[.34,.56],[.07,.62]]],['B','w',[[.07,.62],[.07,.62],[.07,.62],[.07,.62],[.07,.62],[.33,.14]]],['C','a',[[.43,.14],[.43,.14],[.43,.14],[.43,.14],[.43,.14],[.43,.5]]],
  ['X','b',[[.58,.14],[.58,.14],[.58,.14],[.58,.14],[.58,.14],[.58,.5]]],['V','w',[.93,.62]],['Y','b',[.7,.14]]],
 b:['T','A',[.14,.5],[.14,.5],[.14,.5],[.14,.5]],b2:['T','T','T','A',[.14,.5],[.14,.5]],T:12,
 cap:['Links: de trainer gooit in een scherpe hoek naar A','A set bovenhands naar de korf','Direct de tweede bal, ±2 m van het net: inlopen','Indraaien en weer bovenhands naar de korf','Draai door: A onder de korf, B wachtrij, C aan de beurt','Rechts zelf opgooien naar midvoor, inlopen en setten']},
// Zigzag Bovenhands: bijschriften liepen een stap achter en de tweede kant van het net ontbrak
'0196f72d-ba06-7f80-b34a-acdf21b0dff5':{o:[['korf',.38,.56],['kar',.34,.98],['korf',.62,.56],['kar',.66,.98]],
 p:[['T','t',[.5,1.08]],['A','a',[[.12,.2],[.2,.32],[.28,.42],[.28,.42],[.28,.42],[.28,.42]]],['B','a',[.03,.2]],['V','w',[.42,.76]],
  ['X','b',[[.88,.2],[.8,.32],[.72,.42],[.72,.42],[.72,.42],[.72,.42]]],['Y','b',[.97,.2]],['W','w',[.58,.76]]],
 b:['T','A','A',[.38,.56],'V',[.34,.98]],b2:['T','X','X',[.62,.56],'W',[.66,.98]],T:12,
 cap:['De trainer gooit de bal ±1 meter voor de speler','Speel bovenhands voor jezelf richting de korf, loop mee','Tweede contact: speel de bal in de korf','De afvanger onder de korf vangt de bal','De afvanger legt de bal in de bak','Tegen de korf = 1 punt, in de korf = 3 punten']},
// Dubbel kans: afvanger deed niets, ballen gingen niet in de kar en niemand draaide door
'0196f72d-ba06-7f80-b34a-acdf2229774f':{o:[['korf',.2,.5],['kar',.05,.92]],
 p:[['A','b',[[.7,.36],[.7,.36],[.7,.36],[.7,.36],[.7,.36],[.42,.36],[.42,.36]]],['B','a',[[.42,.36],[.42,.36],[.4,.72],[.4,.72],[.4,.72],[.13,.64],[.13,.64]]],
  ['C','w',[[.13,.64],[.13,.64],[.13,.64],[.13,.64],[.13,.64],[.4,-.1],[.86,.36]]],['D','b',[[.86,.36],[.86,.36],[.86,.36],[.86,.36],[.86,.36],[.7,.36],[.7,.36]]]],
 b:['A','B',[.2,.5],'C',[.05,.92],[.05,.92],[.05,.92]],b2:['A','A','B',[.2,.5],'C',[.05,.92],[.05,.92]],T:13,
 cap:['A stoot de eerste bal rechtdoor over het net','Kort erna de tweede bal diagonaal; B speelt naar de korf','B speelt ook de tweede bal bovenhands in de korf','De afvanger (C) vangt de ballen en legt ze in de kar','B wordt afvanger, de wachtende D wordt aangooier','C sluit aan bij de wachtende spelers','Opnieuw: twee ballen, twee kansen']},
// Set achterover in de korf: sjabloon toonde rijen die overgooien, geen achterover en niet de twee onderdelen
'01a0a523-9621-7f99-94ae-1beb241f2a1c':{o:[['pylon',.88,.1],['korf',.88,.8],['korf',.43,.1],['pylon',.12,.66],['kast',.43,.85],['vak',.43,.99,'emmer',.001,.001]],
 p:[['T','t',[.56,.24]],['A','b',[[.92,.24],[.84,.34],[.73,.52],[.73,.52],[.85,.7],[1.02,.52]]],['B','b',[[1.02,.24],[1.02,.24],[1.02,.24],[1.02,.24],[1.02,.24],[.92,.24]]],
  ['G','w',[.12,.5]],['P','a',[.29,.28]],['Q','a',[.29,.72]]],
 b:['T',[.66,.4],'A',[.88,.8],'A','T'],b2:['G','P',[.43,.1],'G','Q',[.43,.85]],T:13,
 cap:['Rechts: de trainer stuit de bal. Links: G gooit naar P','A loopt in; P speelt achterover naar de korf','A speelt bovenhands achterover in de korf','A vangt zijn bal: dubbele punten. G gooit nu naar Q','Q speelt achterover naar de emmer; A sluit aan','Rechts: raak 1, erin 3. Links: emmer 1, korf 3']},
// Achteruit: laatste bijschrift gaf een wisselregel die niet in de tekst staat
'0196f72d-ba06-7f80-b34a-acdf2400f6d7':{
 p:[['A','a',[.1,.5]],['B','a',[.28,.5]],['C','a',[.45,.5]]],b:['A','B','C','A'],
 cap:['A gooit de bal onderarms met een boog naar B','B zit op de knieën en speelt bovenhands achterover','C vangt de bal en gooit hem terug naar A','B zit op de knieën, niet op de hakken']},
// Met de muur (bovenhands): sjabloon toonde overal hetzelfde; aangooier A en omhoog gooien ontbraken
'0196ed8d-2f84-79b0-96c7-2e01034e1942':{net:false,o:[['muur',-.02,.5]],
 p:[['X','a',[.2,.24]],['A','a',[.45,.76]],['B','b',[.2,.76]]],
 b:['X',[.21,.06],[0,.24],'X','X'],b2:['A','B',[0,.76],'B','A'],
 cap:['Boven: X gooit omhoog. Onder: A gooit met boog naar B','Speel bovenhands achterover tegen de muur','Draai om en vang de bal','Onder: B geeft de bal terug aan A','Later speelt A bovenhands aan in plaats van gooien']},
// Blinde korf: situatie 2 (twee aangooiers, twee ballen) was niet te zien; C stond over de korf
'0196ed8d-2f84-79b0-96c7-2e0103e49111':{o:[['korf',.44,.5],['hoepel',.28,.5]],
 p:[['A','a',[.1,.36]],['B','a',[.28,.5]],['C','w',[.45,.74]],['D','a',[.1,.68]]],
 b:['A','B',[.44,.5],'C','A','B',[.44,.5],'C','A','A'],b2:['D','D','D','D','D','D','B',[.44,.5],'C','D'],T:17,
 cap:['Situatie 1: A gooit onderhands met een boog naar B','B speelt bovenhands achterover richting de korf','C vangt de bal','C gooit de bal terug naar A','Situatie 2: eerst gooit A naar B','Daarna gooit D; B speelt de eerste bal achterover','B speelt ook de tweede bal achterover; C vangt','C gooit elke bal terug naar wie hem gooide','C gooit elke bal terug naar wie hem gooide','Na 10 keer wisselen van rol']},
// Met de rug naar de muur: naar voren gooien en inlopen ontbraken
'0196ed8d-2f84-79b0-96c7-2e010445e56d':{net:false,o:[['muur',-.02,.5]],
 p:[['A','a',[[.14,.28],[.24,.28],[.24,.28],[.18,.28],[.14,.28]]],['B','a',[[.14,.74],[.14,.74],[.24,.74],[.24,.74],[.14,.74]]]],
 b:['A',[.26,.26],[0,.28],'A','A'],b2:['B','B',[.26,.72],[0,.74],'B'],
 cap:['A gooit de bal iets naar voren (van de muur af), loopt in','A speelt bovenhands achterover naar de muur; B gooit op','A pakt de bal; B speelt achterover naar de muur','B pakt de bal','Begin opnieuw: gooien, inlopen, achterover']},
// Vrolijk Passen: links/rechts van de pylon, voorlangs bewegen en tussen twee pylonen waren niet te zien
'01966739-dc94-7f51-815c-caa7f98c4645':{o:[['pylon',.16,.5],['pylon',.86,.2],['pylon',.86,.84]],
 p:[['G','w',[.43,.5]],['P','a',[[.16,.24],[.16,.24],[.24,.5],[.16,.78],[.24,.5]]],['H','w',[.57,.5]],['Q','b',[[.82,.5],[.82,.5],[.82,.24],[.82,.78],[.82,.5]]]],
 b:['G','P','G','P','G'],b2:['H','Q','H','H','H'],
 cap:['Links: gooi naast de pylon. Rechts: gooi in het midden','Pass terug; P beweegt voorlangs, Q pakt de tennisbal','P past aan de andere kant; Q brengt de tennisbal weg','P gaat weer voorlangs; Q gaat terug naar het midden','1 minuut passen, 1 minuut aangooien']},
// Speedpassen: bal kwam nooit bij de korf, teams stonden tegenover elkaar en niemand draaide door
'01966739-dc94-7f51-815c-caa7fa099b1b':{o:[['korf',.6,.5]],
 p:[['A','a',[[.32,.24],[.32,.24],[.32,.24],[.5,-.1],[.8,-.02],[.94,.24]]],['C','a',[[.18,.24],[.18,.24],[.18,.24],[.18,.24],[.32,.24],[.32,.24]]],['B','a',[[.82,.24],[.82,.24],[.82,.24],[.64,.36],[.36,.4],[.18,.24]]],['D','a',[[.94,.24],[.94,.24],[.94,.24],[.94,.24],[.82,.24],[.82,.24]]],
  ['E','b',[[.32,.78],[.32,.78],[.32,.78],[.5,1.1],[.8,1.02],[.94,.78]]],['G','b',[[.18,.78],[.18,.78],[.18,.78],[.18,.78],[.32,.78],[.32,.78]]],['F','b',[[.82,.78],[.82,.78],[.82,.78],[.64,.66],[.36,.63],[.18,.78]]],['H','b',[[.94,.78],[.94,.78],[.94,.78],[.94,.78],[.82,.78],[.82,.78]]]],
 b:['A','B',[.6,.47],'B','B','B'],b2:['E','F',[.6,.53],'F','F','F'],T:11,
 cap:['Gooi over het net naar je eigen teamgenoot','De passer passt onderarms richting de korf','Draai door in je eigen team; de passer haalt de bal','De volgende twee schuiven op','De passer wordt gooier, de gooier wordt passer','Tegen de korf = 1, erin = 3; wie heeft eerst 8 punten?']},
// Take 5: bal van groep 2 ging niet naar de ballenraper en het doordraaien ontbrak
'0196673b-af27-74ee-9385-56d56ed20ff0':{
 p:[['T','t',[.28,.5]],['R','w',[.4,.92]],
  ['P','a',[[.78,.12],[.78,.12],[.78,.12],[.78,.12],[.78,.12],[.78,.12],[.78,.12],[.57,.26]]],['Q','a',[[.88,.36],[.88,.36],[.88,.36],[.88,.36],[.88,.36],[.88,.36],[.88,.36],[.78,.12]]],['V','a',[[.57,.26],[.57,.26],[.57,.26],[.57,.26],[.57,.26],[.57,.26],[.57,.26],[.88,.36]]],
  ['X','b',[[.78,.66],[.78,.66],[.78,.66],[.78,.66],[.78,.66],[.78,.66],[.78,.66],[.57,.76]]],['Y','b',[[.88,.9],[.88,.9],[.88,.9],[.88,.9],[.88,.9],[.88,.9],[.88,.9],[.78,.66]]],['W','b',[[.57,.76],[.57,.76],[.57,.76],[.57,.76],[.57,.76],[.57,.76],[.57,.76],[.88,.9]]]],
 b:['T','P','V','R','R','R','R','R'],b2:['T','T','T','T','X','W','R','R'],T:14,
 cap:['De trainer gooit over het net naar groep 1','Eén passer speelt onderarms naar de afvanger','De afvanger gooit naar de ballenraper','Nu gooit de trainer naar groep 2','Eén passer speelt onderarms naar de afvanger','De afvanger gooit naar de ballenraper','Na 5 goede passes draait de groep door','De trainer gooit steeds om en om naar beide groepen']},
// Don't drop the baby: de tennisbal (de baby), de kern van het spel, ontbrak
'01966743-0799-76d5-a811-27208f2e150c':{o:[['pylon',.01,.02],['pylon',.01,.98],['pylon',.25,.98],['pylon',.47,.02],['pylon',.47,.98],['pylon',.99,.02],['pylon',.99,.98]],
 p:[['A','a',[.16,.3]],['B','a',[.34,.72]],['C','b',[.72,.3]],['D','b',[.84,.72]]],
 b:['C',[.48,.26],'A','B','D','D'],b2:['A','A','B','A','A','A'],T:12,
 cap:['C gooit de volleybal in over het net, vanuit het veld','A gooit eerst de baby (tennisbal) naar B','A past naar B; B gooit eerst de baby terug','B speelt onderarms over het net (1, 2 of 3 keer spelen)','Aan de overkant geldt hetzelfde met hun eigen baby','Volleybal of baby op de grond = punt tegenstander']},
// Baggertennis: 1x raken en achteraan sluiten waren niet te zien; trainer ontbrak, dopjes lagen onder het net
'01966743-0799-76d5-a811-27208ff2d4f4':{o:[['pylon',.01,.02],['pylon',.01,.98],['pylon',.99,.02],['pylon',.99,.98]],
 p:[['T','t',[.44,1.1]],
  ['A','a',[[.28,.46],[.28,.46],[.17,.84],[.02,.46],[.15,.46],[.15,.46]]],['B','a',[[.15,.46],[.15,.46],[.28,.46],[.28,.46],[.17,.84],[.02,.46]]],['C','a',[[.02,.46],[.02,.46],[.15,.46],[.15,.46],[.28,.46],[.28,.46]]],
  ['D','b',[[.72,.46],[.72,.46],[.72,.46],[.83,.84],[.98,.46],[.85,.46]]],['E','b',[[.85,.46],[.85,.46],[.85,.46],[.72,.46],[.72,.46],[.83,.84]]],['F','b',[[.98,.46],[.98,.46],[.98,.46],[.85,.46],[.85,.46],[.72,.46]]]],
 b:['T','A','D','B','E','C'],T:12,
 cap:['De trainer gooit de bal in','A speelt 1x onderarms over het net en sluit achteraan','D speelt 1x terug en sluit achteraan; B staat klaar','B speelt over het net en sluit achteraan','E speelt terug: houd de bal in het spel','Later: bal op de grond = punt; wie heeft er eerst 10?']},
// Over je hoofd!: B liep naar A toe, dan kan hij niet achterover naar A spelen
'0196674c-3dc8-7345-b029-60c0cb872b17':{
 p:[['A','a',[.14,.5]],['B','a',[[.2,.76],[.4,.5],[.4,.5],[.4,.5],[.2,.76]]]],b:['A','B','A','B','B'],
 cap:['A gooit de bal een stukje naar voren; B loopt in','B speelt onderarms achterover terug naar A','A speelt de bal terug naar B, die vangt','B komt terug voor de volgende bal','Na 10 keer wisselen van functie']},
// Achterover: de trainer (als speler C) was niet te zien
'0196674c-3dc8-7345-b029-60c0cbf38c7f':{
 p:[['A','a',[.22,.5]],['B','a',[.42,.5]],['C','t',[.72,.5]]],b:['A','B','C','A'],
 cap:['A gooit de bal naar B','B speelt onderarms achterover over het net naar C','C (hier de trainer) vangt en gooit terug naar A','Na 7 ballen wisselen van rol']},
// Onder-achterwaartse set: pylonen lagen onder de spelers, korven stonden niet recht achter de spelverdeler
'0196674c-3dc8-7345-b029-60c0cc5b491a':{o:[['korf',.46,.3],['pylon',.18,.46],['korf',.54,.7],['pylon',.82,.86]],
 p:[['A','a',[.18,.3]],['B','s',[.35,.3]],['C','b',[.82,.7]],['D','s',[.65,.7]]],
 b:['A','B',[.46,.3],'A'],b2:['C','D',[.54,.7],'C'],
 cap:['A gooit de bal onderhands naar spelverdeler B','B speelt onderarms achterover richting de korf','Korf raak = 1 punt, erdoor = 3 punten; bal terug','Na 10 ballen wisselen van functie']},
// Rennen voor de noodbal: de opdracht aan de andere kant van het net (3x tikken en mikken) ontbrak
'0196674d-fe77-7155-9a96-468c6ba2cab0':{bk:'high',o:[['korf',.3,.62],['pylon',.14,.24],['korf',.68,.36],['pylon',.9,.4]],
 p:[['T','t',[.4,.4]],['A','a',[[.22,.4],[.06,.46],[.06,.46],[.18,-.1],[.5,-.12],[.85,.62]]],['B','a',[[.14,.84],[.14,.84],[.14,.84],[.14,.84],[.14,.84],[.22,.4]]],['C','b',[[.85,.62],[.85,.62],[.85,.62],[.85,.62],[.5,1.1],[.14,.84]]]],
 b:['T','A',[.3,.62],[.3,.62],[.3,.62],[.3,.62]],b2:['C',[.86,.36],'C',[.68,.36],[.68,.36],[.68,.36]],T:12,
 cap:['De trainer gooit de bal over A heen; A rent erachteraan','A speelt onderarms achterover over het hoofd naar de korf','Andere kant: C tikt 3x omhoog en mikt op de korf','Draai door naar de andere kant van het net','De volgende speler staat klaar','Korf raken = 1 punt, door de korf = 2 punten']},
// Serveer ze d'r uit: serveren gebeurde vanuit het veld en de wissel serveren/vangen was niet te zien
'019667a9-8b71-7cba-ad1c-09fe1d78dd3b':{o:[['pylon',.15,.5],['pylon',.85,.5]],
 p:[['A','a',[[-.05,.5],[-.05,.5],[-.05,.26],[-.05,.26],[.15,.44]]],['E','a',[[.15,.44],[.15,.44],[.15,.44],[.28,.68],[-.05,.5]]],
  ['D','b',[[.85,.44],[.72,.28],[1.05,.5],[1.05,.5],[1.05,.8]]],['F','b',[[1.05,.8],[1.05,.8],[1.05,.8],[1.05,.8],[.85,.44]]]],
 b:['A','D','D','E','E'],
 cap:['A serveert; D start bij de pylon en vangt','Gevangen = punt voor D, die nu snel gaat serveren','D serveert; E probeert de bal te vangen','Wissel na elke actie: serveren wordt vangen','Bal op de grond = punt serveerder; wie heeft er eerst 12?']},
// In de brievenbus: serveren vanuit het veld; bal kwam van achter de lijn terug naar de vanger
'019667b0-e232-7c9a-961c-dc82e90e2c29':{o:[['vak',.51,.5,'',.035,.98],['vak',.63,.05,'brievenbus',.001,.001]],
 p:[['A','a',[-.05,.3]],['B','a',[.8,.36]],['C','b',[-.05,.74]],['D','b',[[.8,.8],[.8,.8],[.8,.8],[.74,.72],[.74,.72]]]],
 b:['A',[.52,.27],[1.06,.2],[1.06,.2],[1.06,.2]],b2:['C','C',[.52,.72],'D','D'],
 cap:['A serveert door de brievenbus: tussen net en toverkoord','Bal landt over de achterlijn = 1 punt; nu serveert C','Partner D vangt de bal in het veld = bonuspunt','Elk tweetal heeft een eigen bal','Welk tweetal heeft als eerste 10 punten?']},
// Op tempo: serveren vanuit het veld en de omgekeerde rolverdeling (B serveert, A gooit aan) ontbrak
'019667b0-e232-7c9a-961c-dc82e9f8f6a0':{
 p:[['A','a',[[-.05,.5],[-.05,.5],[.24,.66],[.24,.66],[.24,.66],[.24,.66],[.24,.66]]],['B','b',[[.7,.66],[.7,.66],[.7,.66],[.78,.3],[1.05,.46],[1.05,.46],[.78,.66]]]],
 b:['A',[.78,.26],[.78,.26],'B','B',[.22,.26],[.22,.26]],b2:['B','B','A','A','A','A','B'],T:13,
 cap:['A serveert de bal over het net','Direct daarna gooit B een bal het veld in; A vangt hem','B haalt zo snel mogelijk de geserveerde bal','B rent achter de achterlijn','B serveert opnieuw; A is nu de aangooier','A gooit direct aan; B verdedigt en vangt','Serveer je sneller dan de ander klaarstaat? Tijdwinst!']},
// Serveren en rennen: serveren gebeurde vanuit het veld
'019667b0-e232-7c9a-961c-dc82ea4ca692':{o:[['hoepel',.5,.25],['hoepel',.5,.5],['hoepel',.5,.75],['kar',-.06,.95]],
 p:[['A','a',[[-.05,.5],[-.05,.5],[.24,.54],[.24,.54]]],['T','t',[.43,.92]],['B','a',[-.05,.22]]],
 b:['A',[.8,.5],[.8,.5],[.8,.5]],b2:['T','T','A','T'],
 cap:['A serveert door een hoepel boven het net','A rent het veld in; de trainer gooit een bal','Goed verwerkt = extra punt','Door de hoepel = 3 punten, over het net = 1 punt']},
// Hoepeltje-hoepeltje: serveren vanuit het veld; "team B" in de tekst was niet het team van speler B
'019667b2-b58d-7404-8130-23cf838708ea':{o:[['hoepel',.5,.3],['hoepel',.5,.7],['pylon',.01,.02],['pylon',.01,.98],['pylon',.99,.02],['pylon',.99,.98]],
 p:[['A1','a',[-.05,.3]],['A2','a',[-.05,.7]],['B1','b',[1.05,.7]],['B2','b',[1.05,.3]]],
 b:['A1',[.5,.3],[.82,.34],[.82,.34],[.82,.34]],b2:['B1','B1','B1',[.5,.7],[.18,.66]],
 cap:['Team A serveert door een hoepel boven het net','Bal door de hoepel = 2 punten','Daarna serveert team B terug','Hoepel raken = 1 punt','De teams serveren om de beurt heen en weer']},
// Netjesmash: sjabloon toonde services over het net van achter de achterlijn, tekst zegt knielend tegen het net slaan
'019667ba-19d8-7e66-8b55-c1258ea7dd52':{
 p:[['A','a',[.33,.3]],['B','b',[.67,.7]]],
 b:['A','A','A',[.34,.12],[.49,.3],[.4,.34],'A'],b2:['B','B','B',[.66,.52],[.51,.7],[.6,.74],'B'],
 cap:['Rechterknie op de grond, linkervoet plat (links andersom)','Bal op de linkerhand, slagarm in pijl-en-booghouding','Gooi de bal op','Sla de bal tegen het net','De bal komt terug van het net','Pak de bal en ga weer klaarzitten','Lukt het? Neem iets meer afstand']},
// Serveerduelleren: om de beurt serveren en het vangen waren niet te zien
'019667ba-19d8-7e66-8b55-c1258ef33216':{o:[['pylon',.01,.02],['pylon',.25,.02],['pylon',.75,.02],['pylon',.99,.02],['pylon',.01,.98],['pylon',.25,.98],['pylon',.75,.98],['pylon',.99,.98],['pylon',.01,.5],['pylon',.25,.5],['pylon',.75,.5],['pylon',.99,.5]],
 p:[['A','a',[[-.05,.26],[-.05,.26],[.18,.26],[.18,.26],[.3,.34],[-.05,.26]]],['B','b',[[.8,.26],[.72,.32],[1.05,.26],[1.05,.26],[1.05,.26],[.8,.26]]],
  ['C','a',[[.2,.76],[.28,.82],[-.05,.76],[-.05,.76],[-.05,.76],[.2,.76]]],['D','b',[[1.05,.76],[1.05,.76],[.82,.76],[.82,.76],[.7,.84],[1.05,.76]]]],
 b:['A','B','B',[.36,.4],'A','A'],b2:['D','C','C',[.64,.9],'D','D'],T:12,
 cap:['A serveert; B vangt voordat de bal de grond raakt','Dan wisselen: B gaat serveren, A gaat het veld in','B serveert: de bal valt op de grond = 1 punt voor B','A haalt de bal op','A gaat weer serveren; het andere duo doet hetzelfde','Serveer om de beurt. Wie scoort het vaakst?']},
});

// ===== Nagelopen tegen de tekst op 24-12-2026 =====
// l5b.js – level 5, indexen 50-95: nieuwe en verbeterde draaiboeken (tekst en animatie nagelopen).
// Het toverkoord loopt langs het net (smalle stippellijn naast het net).
addMiniScripts({
// Surfen tussen de eilanden: 2 i.p.v. 3 matten, verkeerde plek, geen puntenvakken en geserveerd van achter de achterlijn i.p.v. de 4,5-meterlijn
'019667ba-19d8-7e66-8b55-c1258f97536f':{bk:'throw',o:[['vak',.585,.5,'+1',.17,1],['mat',.77,.27],['mat',.77,.73],['mat',.91,.5],['vak',.77,.5,'+2',.09,.24],['vak',.77,.07,'+3',.09,.12],['vak',.77,.93,'+3',.09,.12],['bal',.09,.57],['bal',.09,.81]],
 p:[['A','a',[[.067,.14],[.067,.14],[.067,.14],[.72,.44],[.067,.14]]],['B','a',[[.067,.37],[.067,.37],[.067,.37],[.72,.7],[.067,.37]]],['C','a',[.067,.61]],['D','a',[.067,.85]]],
 b:['A',[.77,.46],[.77,.46],'A','A'],b2:['B','B',[.77,.72],'B','B'],
 cap:['A serveert vanaf de 4,5-meterlijn tussen de matten: +2','B serveert op een mat: -1 (in het net ook -1, uit is 0)','Haal je bal op','Terug naar de lijn; je zakt nooit onder de 0 punten','6 punten of meer? Dan mag je bovenhands serveren']},
// Serveer bovenhands door de brievenbus: koord stond dwars op het net, punten (1 en 2) niet zichtbaar
'019c09dc-6f45-7183-b6a1-526c398ee4ff':{bk:'throw',o:[['vak',.527,.5,'',.012,1],['vak',.6,.1,'koord',.001,.001],['bal',-.025,.48]],
 p:[['A','a',[[-.04,.3],[-.04,.3],[-.04,.3],[.76,.36],[-.04,.3]]],['B','a',[[-.04,.7],[-.04,.7],[-.04,.7],[.84,.76],[-.04,.7]]],['C','a',[-.04,.5]]],
 b:['A',[.78,.4],[.78,.4],'A','A'],b2:['B','B',[.86,.72],'B','B'],
 cap:['A serveert tussen net en koord door: 2 punten','B serveert over het toverkoord in het veld: 1 punt','Haal je bal op','Terug naar de serviceplek en opnieuw','Wie heeft het eerst 10 punten?']},
// Waslijn: koord stond dwars op het net, serveerders stonden in het veld en de tennisballen waren niet te zien
'019c0a01-0dcf-7ed1-b98c-9fb9477c7808':{bk:'throw',o:[['vak',.527,.5,'',.012,1],['vak',.6,.1,'koord',.001,.001],['bal',.527,.14],['bal',.527,.32],['bal',.527,.68],['bal',.527,.86]],
 p:[['A','a',[-.04,.5]],['B','a',[-.04,.2]],['C','a',[-.04,.8]]],
 b:['A',[.51,.5],[.74,.62]],b2:[[.527,.48],[.527,.48],[.62,.34]],
 cap:['A serveert bovenhands op een lintje aan het koord','Raak! De tennisbal valt uit het lintje','Wie slaat de meeste tennisballen eruit?']},
// Tsjechisch doelverdedigen: de pylon zat verstopt achter de aanvaller
'0196ed96-5987-7c6b-9744-5ad858a8d44e':{net:false,bk:'throw',o:[['doel',.97,.5],['pylon',.42,.5]],
 p:[['A','a',[[.34,.5],[.34,.5],[.34,.5],[.34,.5],[.1,.5]]],['B','a',[[.22,.5],[.22,.5],[.22,.5],[.22,.5],[.34,.5]]],['C','a',[[.1,.5],[.1,.5],[.1,.5],[.1,.5],[.22,.5]]],['G','b',[[.88,.5],[.88,.5],[.88,.42],[.88,.42],[.88,.5]]]],
 b:['A',[.37,.36],[.87,.39],[.68,.16],[.68,.16]],b2:['G','G','G','G','G'],
 cap:['A gooit de bal op achter de pylon','A smasht richting het doel','De doelman duwt de bal weg met zijn eigen bal','A sluit aan; de volgende aanvaller schuift door','Nu gooit B de bal op']},
// Achtje: de werker liep een rondje om beide pylonen in plaats van een achtje; 4 werkers en 4 rapers getekend
'0196ed96-5987-7c6b-9744-5ad8597c8400':{bk:'throw',T:14,o:[['pylon',.25,.32],['pylon',.25,.7]],
 p:[['T','t',[.46,.5]],['W','a',[[.25,.5],[.33,.32],[.25,.13],[.17,.32],[.25,.5],[.33,.7],[.25,.9],[.17,.7],[.25,.5]]],['X','a',[.06,.32]],['Y','a',[.06,.52]],['Z','a',[.06,.72]],['R','w',[.44,.1]],['_r2','w',[.44,.92]],['_r3','w',[.06,.08]],['_r4','w',[.06,.94]]],
 b:['T','W','T','T','T','T','T','T','T'],b2:['T','T','T','T','T','W','T','T','T'],
 cap:['W loopt een achtje; de trainer gooit de eerste bal naast W','W verdedigt en speelt terug naar de trainer','W loopt om de eerste pylon heen','Schuin tussen de pylonen door','De tweede bal komt aan de andere kant','W verdedigt ook deze bal terug naar de trainer','W loopt om de tweede pylon heen','Achtje klaar: de volgende werker','Na 4 beurten wisselen werkers en ballenrapers']},
// Teamverdediging: de afvanger sloot aan in de langste rij en de plek van de verdediger bleef leeg
'0196ed96-5987-7c6b-9744-5ad85a315905':{bk:'throw',
 p:[['T','t',[.6,.4]],['A','a',[[.17,.25],[.17,.25],[.17,.25],[.17,.25],[.42,.5]]],['B','a',[.17,.75]],['V','a',[[.42,.5],[.42,.5],[.42,.5],[.42,.5],[.04,.75]]],['Q','a',[[.04,.25],[.04,.25],[.04,.25],[.04,.25],[.17,.25]]]],
 b:['T','A','V','T','T'],
 cap:['De trainer slaat de bal aan','A verdedigt richting de afvanger op midvoor','De afvanger geeft de bal aan de trainer','A wordt afvanger; de afvanger gaat naar de kortste rij','Na ongeveer 50 ballen slaat de trainer van de andere kant']},
// Omgekeerde wereld: 4 werkers en 4 ballenrapers getekend, doorwisselen van de werker zichtbaar
'0196ed96-5987-7c6b-9744-5ad85b29c004':{bk:'throw',o:[['pylon',.15,.24],['pylon',.15,.78]],
 p:[['T','t',[.6,.5]],['W','a',[[.12,.5],[.16,.3],[.23,.74],[.23,.74],[-.08,.5]]],['X','a',[[.04,.5],[.04,.5],[.04,.5],[.04,.5],[.12,.5]]],['Y','a',[[-.02,.5],[-.02,.5],[-.02,.5],[-.02,.5],[.04,.5]]],['Z','a',[[-.08,.5],[-.08,.5],[-.08,.5],[-.08,.5],[-.02,.5]]],['R','w',[.42,.5]],['_r2','w',[.42,.08]],['_r3','w',[.42,.94]],['_r4','w',[.02,.94]]],
 b:['T','T','W','R','R'],
 cap:['W start op midachter en tikt eerst een pylon aan','De trainer gooit naar de andere kant: opduiken!','De bal gaat naar de ballenraper op midvoor','W sluit aan; de volgende werker start op midachter','Elke speler 3 keer, daarna wisselen van rol']},
// Solo: sjabloon liet overgooien zien; niet dat er vanaf het net geslagen wordt en dat de rollen wisselen
'0196ed96-5987-7c6b-9744-5ad85bb4a414':{bk:'throw',
 p:[['A','a',[[.44,.3],[.44,.3],[.44,.3],[.12,.3]]],['B','a',[[.12,.3],[.12,.42],[.12,.42],[.44,.3]]],['C','b',[[.56,.7],[.56,.7],[.56,.7],[.88,.7]]],['D','b',[[.88,.7],[.88,.58],[.88,.58],[.56,.7]]]],
 b:['A','B','A','B'],b2:['C','D','C','D'],
 cap:['A slaat vanaf het net een harde bal naar B','B verdedigt de bal','Na 10 beurten wisselen van rol','Nu slaat B en verdedigt A']},
// Rondje verdedigen: sjabloon liet alleen een rij met de trainer zien, niet de drie ballen en de overkant
'0196ed96-5987-7c6b-9744-5ad85d0e03f2':{bk:'throw',T:14,o:[['kar',.86,.9]],
 p:[['T','t',[.43,.12]],['V','w',[.43,.36]],['X','b',[.58,.45]],['Y','b',[.58,.8]],['H','w',[.77,.9]],
  ['1','a',[[.24,.18],[.24,.18],[.24,.5],[.24,.5],[.24,.84],[.24,.84],[.06,.5]]],['2','a',[[.06,.5],[.06,.5],[.24,.18],[.24,.18],[.24,.5],[.24,.5],[.24,.84]]],['3','a',[[.24,.84],[.24,.84],[.06,.5],[.06,.5],[.24,.18],[.24,.18],[.24,.5]]],['4','a',[[.24,.5],[.24,.5],[.24,.84],[.24,.84],[.06,.5],[.06,.5],[.24,.18]]]],
 b:['T','1','V','H','Y','1','V'],b2:[null,null,'X','1','V','V','V'],
 cap:['Speler 1 verdedigt een bal van de trainer','Naar de afvanger; iedereen schuift een plek door','Bal 2 komt van de eerste speler aan de overkant','Doorschuiven; bij de kar wordt een bal aangereikt','Bal 3 komt van de tweede speler aan de overkant','Naar de afvanger; speler 1 begint een nieuwe ronde','Na drie rondes wisselen de werkende spelers van rol']},
// Run and dig: het opgooien als startsignaal en het terugleggen van de bal in de kar waren niet te zien
'0196ed96-5987-7c6b-9744-5ad85d148b5a':{bk:'throw',o:[['kar',.02,.92],['kar',.98,.92]],
 p:[['A','a',[[.13,.2],[.2,.24],[.31,.3],[.31,.3],[.38,.52],[.07,.82]]],['T','t',[.58,.3]],['C','w',[.72,.42]],['B','a',[[.04,.2],[.04,.2],[.04,.2],[.04,.2],[.04,.2],[.13,.2]]]],
 b:['C','T','A',[.38,.5],'A','A'],
 cap:['Speler C gooit de bal op: startsignaal! A gaat rennen','De trainer slaat de bal aan; A duikt eronder','A verdedigt de bal','A haalt zijn eigen bal op','Bal terug in de kar; de volgende speler staat klaar','Na 9 ballen wissel je met de speler die aanslaat']},
// 8-baan: sjabloon liet losse tweetallen zien; nu 2 aanvallers en 2 verdedigers die van zijlijn wisselen
'0196ed96-5987-7c6b-9744-5ad85d3f55f3':{bk:'throw',
 p:[['A','a',[.45,.2]],['B','a',[.45,.8]],['V','w',[[.12,.8],[.12,.8],[.12,.8],[.12,.2],[.12,.2],[.12,.2],[.12,.8]]],['W','w',[[.27,.68],[.27,.68],[.27,.68],[.27,.32],[.27,.32],[.27,.32],[.27,.68]]]],
 b:['A','V','W','B','V','W','A'],
 cap:['A slaat vanaf het net hard diagonaal','V verdedigt, W vangt de bal af','Bal naar B; V en W gaan naar de andere zijlijn','Nu slaat B diagonaal','V verdedigt, W vangt weer af','Bal naar A; terug naar de eerste zijlijn','Na 10 ballen wisselen aanvallers en verdedigers']},
// Tweeslag verdedigen: het doordraaien van de tweetallen en de bal in de kar waren niet te zien
'0196ed96-5987-7c6b-9744-5ad85d99422f':{bk:'throw',T:13,o:[['kar',.97,.92]],
 p:[['T','t',[.58,.5]],['A','a',[[.2,.3],[.25,.38],[.25,.38],[.25,.38],[.5,.06],[.8,.3],[.8,.3]]],['B','a',[[.2,.7],[.2,.7],[.32,.6],[.32,.6],[.5,.94],[.8,.7],[.8,.7]]],
  ['C','b',[[.8,.3],[.8,.3],[.8,.3],[.8,.3],[.95,.3],[.95,.3],[.04,.3]]],['D','b',[[.8,.7],[.8,.7],[.8,.7],[.8,.7],[.76,.6],[.92,.84],[.04,.7]]],['E','w',[[.04,.3],[.04,.3],[.04,.3],[.04,.3],[.2,.3],[.2,.3],[.2,.3]]],['F','w',[[.04,.7],[.04,.7],[.04,.7],[.04,.7],[.2,.7],[.2,.7],[.2,.7]]]],
 b:['T','A','B',[.75,.57],'D','D',[.97,.9]],
 cap:['De trainer gooit een duikbal over het net','A verdedigt de bal: eerste slag','B speelt hem over het net: tweede slag','A en B draaien door; C en D halen de bal op','C en D brengen de bal naar de kar','C en D sluiten achteraan aan','E en F krijgen de volgende bal']},
// Sprongbal: fysiobal, kasten, aangever en de tweetallen van oefening 2 ontbraken
'0196ed96-5987-7c6b-9744-5ad85deaea0e':{bk:'throw',o:[['kast',.64,.24],['kast',.55,.24],['kar',.74,.24],['bal',.83,.3]],
 mo:[['grootbal',[[.54,.22]]]],
 p:[['T','t',[.64,.23]],['V','a',[[.16,.3],[.16,.42],[.16,.42],[.16,.42],[.16,.3],[.16,.3]]],['W','a',[.32,.72]],['G','w',[.6,.58]],['P','b',[.68,.9]],['Q','b',[.95,.9]],['R','b',[.81,.35]],['S','b',[.98,.35]]],
 b:['T',[.53,.24],'V','W','G','T'],b2:['P','Q','P','Q','P','P'],
 cap:['Oefening 1: de trainer slaat de bal tegen de fysiobal','De bal komt over het net, zoals via het blok','V verdedigt de bal omhoog; W vangt hem af','W geeft de bal terug naar aangever G','G geeft de bal aan de trainer','Oefening 2: P-Q en R-S spelen met 1 arm. Wissel na 10 ballen']},
// Pepperen: B sloeg de set-up over (volgorde is set-up, aanval, verdediging) en de bal lag over de letter
'0196ed96-5987-7c6b-9744-5ad85ecc38cf':{net:false,bk:'throw',T:12,
 p:[['A','a',[.3,.5]],['B','b',[.7,.5]]],
 b:['A',[.37,.34],'B',[.63,.62],[.63,.34],'A',[.37,.62]],
 cap:['A geeft een set-up voor zichzelf','A valt aan op B','B verdedigt de bal voor zichzelf','Nu geeft B een set-up voor zichzelf','B valt aan op A','A verdedigt en begint opnieuw','Vaste volgorde: set-up, aanval, verdediging']},
// Bal in de lucht: twee serveerders die om de beurt serveren en het terugspelen in drie keer waren niet te zien
'0196a4b3-c6a0-7bcd-a324-4915bf28f536':{bk:'throw',T:16,
 p:[['S1','a',[-.04,.5]],['A','a',[.16,.22]],['B','a',[[.16,.78],[.16,.78],[.16,.78],[.16,.78],[.16,.78],[.16,.78],[.4,.8],[.4,.8],[.16,.78]]],['C','a',[.42,.5]],
  ['S2','b',[1.04,.5]],['D','b',[.84,.78]],['E','b',[[.84,.22],[.84,.22],[.6,.2],[.6,.2],[.84,.22],[.84,.22],[.84,.22],[.84,.22],[.84,.22]]],['F','b',[.58,.5]]],
 b:['S1','D','F','E',[.08,.45],'S1','S1','S1','S1'],b2:['S2','S2','S2','S2','S2','A','C','B',[.92,.55]],
 cap:['S1 serveert onderhands; de passers kijken naar S1','D staat stil en passt naar F bij het net','F geeft een set-up; E heeft zich klaargemaakt','E speelt de bal in drie keer terug over het net','Direct daarna serveert S2 vanaf de andere kant','A passt naar C bij het net','C geeft een set-up aan B','B speelt de bal terug over het net','Na 10 services wisselen; iedereen draait een plek door']},
// Voor-tijdens-na (serveren): pylonen stonden op het net; rode lijn, pass naar rechts en 3 keer samenspelen ontbraken
'0196a4b3-c6a0-7bcd-a324-4915c0138da0':{bk:'throw',o:[['koord',.2,.55],['koord',.36,.55],['pylon',.12,.55],['pylon',.28,.55],['pylon',.44,.55]],
 p:[['A','a',[[.18,.3],[.18,.3],[.3,.25],[.4,.25],[.4,.25],[.18,.8]]],['B','a',[[.18,.8],[.3,.82],[.4,.8],[.4,.8],[.4,.62],[.18,.3]]],['E','b',[[.84,.5],[.84,.5],[.84,.5],[.84,.5],[.76,.38],[.84,.5]]]],
 b:['E','A','B','A','E','E'],
 cap:['E serveert; A en B kijken naar de serveerder','A staat stil en passt rechts van de rode stippellijn','B geeft een set-up; A heeft zich klaargemaakt','A valt aan. Raakt E de bal voor de stuit? Punt voor E','Na 10 ballen wisselt het tweetal van positie','E begint opnieuw met serveren']},
// 3 tegen 3 met bonuspunt: het 1 tegen 1 ernaast ontbrak en de spelverdeler dekte de aanval niet uit
'0196a4b5-9be9-7219-887d-be6420e014f6':{bk:'throw',o:[['vak',.5,.9,'',1,.2]],
 p:[['A','a',[.16,.15]],['B','a',[[.16,.66],[.16,.66],[.3,.64],[.4,.66],[.4,.66],[.4,.66]]],['S','s',[[.4,.48],[.42,.36],[.42,.36],[.42,.36],[.32,.52],[.32,.52]]],
  ['D','b',[.74,.15]],['E','b',[.84,.66]],['F','b',[.6,.4]],['G','w',[.3,.93]],['H','w',[.7,.93]]],
 b:['D','A','S','B',[.76,.4],[.76,.4]],b2:['G','H','G','H','G','G'],
 cap:['D serveert onderhands vanuit het veld','A passt naar midvoor; ernaast spelen G en H 1 tegen 1','S geeft de set-up','B speelt over het net; S dekt de aanval uit','In drieën over zonder stuit = bonuspunt','Bij 3 punten: 1-tegen-1-spelers en drietallen wisselen']},
// Ultimate Volley: coach per team en het doordraaien met een nieuwe coach ontbraken
'01965e2d-98d6-7361-b21c-c71503bae856':{bk:'throw',T:12,
 p:[['A','a',[[.16,.27],[.16,.27],[.16,.27],[.4,.25],[.4,.25],[.24,-.06]]],['B','a',[.16,.78]],['S','s',[.42,.52]],['C1','w',[[.24,-.06],[.24,-.06],[.24,-.06],[.24,-.06],[.24,-.06],[.16,.27]]],
  ['E','b',[[1.04,.78],[.84,.78],[.84,.78],[.84,.78],[.84,.78],[.84,.78]]],['D','b',[[.84,.27],[.84,.27],[.84,.27],[.84,.27],[.84,.27],[.76,-.06]]],['F','b',[.58,.52]],['C2','w',[[.76,-.06],[.76,-.06],[.76,-.06],[.76,-.06],[.76,-.06],[.84,.27]]]],
 b:['E','B','S','A',[.8,.5],[.8,.5]],
 cap:['Spelregels van level 5; elk team heeft een coach (C1, C2)','B passt hoog naar S en biedt zich daarna weer aan','S geeft een set-up; de coach roept waar ruimte ligt','A valt aan in de vrije ruimte','Wedstrijdje klaar? Doordraaien: een nieuwe coach','Best of 5 wedstrijdjes']},
// Iemand is hem, niemand is hem: er was geen bal en geen trainer te zien, en niemand in de hoepels
'0196a486-01b0-7144-8664-2faa783a7470':{net:false,bk:'throw',o:[['hoepel',1.08,.3],['hoepel',1.08,.7]],
 p:[['T','t',[.5,-.05]],['A','a',[[.3,.3],[.34,.4],[.34,.4],[.34,.4],[.24,.3]]],['B','a',[[.66,.7],[.6,.7],[.64,.5],[.9,.35],[1.08,.3]]],['C','a',[[.4,.9],[.46,.88],[.44,.84],[.5,.72],[.5,.72]]],['D','a',[[.8,.2],[.72,.18],[.8,.22],[.76,.15],[.7,.2]]],['E','a',[[.12,.7],[.18,.78],[.12,.66],[.16,.6],[.12,.72]]],
  ['X','w',[[1.08,.3],[1.08,.3],[1.08,.3],[1.08,.3],[.84,.6]]],['Y','w',[1.08,.7]]],
 b:['T','A','B',[.52,.72],'C'],
 cap:['De trainer gooit de bal in het veld','A heeft de bal en gooit B af','B is geraakt en gaat naar de hoepel','B is de derde: X (als eerste in de hoepel) is weer vrij','Wie de bal nu heeft, mag weer iemand afgooien']},
// Rondrenspel: tweetallen achter elkaar, de opdrachten en de ballen in het midden waren niet te zien
'0196a486-01b0-7144-8664-2faa78b42835':{net:false,bk:'roll',T:17,o:[['bal',.5,.6]],
 p:[['T','t',[.05,.1]],['_1','a',[.5,.25]],['_2','a',[.63,.5]],['_3','a',[.5,.78]],['_4','a',[.37,.5]],
  ['A','b',[[.5,.02],[.5,.18],[.5,.02],[.78,.5],[.5,1.02],[.22,.5],[.5,.02],[.78,.5],[.55,.47],[.55,.47]]],
  ['B','b',[[.78,.5],[.65,.5],[.78,.5],[.5,1.02],[.22,.5],[.5,.02],[.78,.5],[.5,1.02],[.5,.66],[.5,.66]]],
  ['C','b',[[.5,1.02],[.5,.84],[.5,1.02],[.22,.5],[.5,.02],[.78,.5],[.5,1.02],[.22,.5],[.45,.47],[.45,.47]]],
  ['D','b',[[.22,.5],[.35,.5],[.22,.5],[.5,.02],[.78,.5],[.5,1.02],[.22,.5],[.5,.02],[.5,.36],[.5,.36]]]],
 b:[[.53,.44],[.53,.44],[.53,.44],[.53,.44],[.53,.44],[.53,.44],[.53,.44],[.53,.44],'A','A'],b2:[[.47,.44],[.47,.44],[.47,.44],[.47,.44],[.47,.44],[.47,.44],[.47,.44],[.47,.44],'C','C'],
 cap:['Trainer roept "op": spring op de rug van je partner','"Af": spring van de rug af','"Links": de achterste spelers schuiven een plek door','"BAL": de buitenste spelers rennen een rondje','Een heel rondje om de kring heen','Door, tot je weer achter je eigen partner bent','Bijna rond!','Door de benen van je partner en pak een bal','Bal gepakt = gewonnen','Het is een wedstrijd, maar houd het veilig']},
// Mattensmash: de bal ging heen en weer tussen de teams en kwam nooit op een mat
'0196a48f-3325-7d72-a14a-838aa9b8f42a':{net:false,bk:'throw',o:[['mat',.05,.5],['mat',.95,.5]],
 p:[['A','a',[.3,.25]],['B','a',[[.45,.75],[.5,.8],[.5,.8],[.5,.8],[.5,.8],[.5,.8]]],['C','a',[[.62,.25],[.7,.25],[.82,.4],[.82,.4],[.82,.4],[.6,.3]]],['D','a',[.2,.75]],
  ['E','b',[[.38,.42],[.4,.55],[.55,.62],[.55,.62],[.55,.62],[.4,.5]]],['F','b',[[.55,.5],[.6,.7],[.62,.5],[.62,.5],[.62,.5],[.5,.55]]],['G','b',[[.7,.45],[.76,.42],[.75,.2],[.75,.2],[.75,.2],[.7,.2]]],['H','b',[[.86,.75],[.84,.72],[.87,.7],[.87,.7],[.9,.65],[.9,.65]]]],
 b:['A','B','C',[.86,.24],[.95,.5],'H'],
 cap:['Overgooien met je team; niet lopen met de bal','B gooit naar C, die vrijloopt bij de mat','C gooit de bal voor zichzelf op','C smasht op de mat: punt!','Nu heeft het andere team de bal','Geen lichamelijk contact']},
// Volleysoftbal: hoedjes lagen langs de achterlijnen; geen vakken, slagspelers, lopen of afgooien te zien
'0196a48f-3326-73cc-bb4c-4a66a82faa2a':{net:false,bk:'throw',o:[['vak',.125,.5,'1',.25,1],['vak',.375,.5,'2',.25,1],['vak',.625,.5,'3',.25,1],['vak',.875,.5,'4',.25,1],
  ['pylon',.08,.12],['pylon',.17,.36],['pylon',.08,.7],['pylon',.17,.9],['pylon',.33,.12],['pylon',.33,.7],['pylon',.42,.9],['pylon',.58,.12],['pylon',.67,.36],['pylon',.67,.9],['pylon',.83,.12],['pylon',.92,.36],['pylon',.83,.7],['pylon',.92,.9]],
 mo:[['pylon',[[.4,.36],[.4,.36],[.4,.36],[.2,.3],[-.07,.12]]],['pylon',[[.6,.68],[.6,.68],[.6,.68],[.5,.72],[.5,.72]]]],
 p:[['A','a',[[-.05,.3],[.1,.3],[.37,.38],[.17,.32],[-.05,.3]]],['B','a',[[-.05,.7],[.2,.72],[.57,.7],[.47,.74],[.47,.74]]],
  ['V','b',[[.5,.24],[.62,.24],[.7,.2],[.7,.2],[.7,.2]]],['W','b',[[.75,.55],[.76,.6],[.76,.55],[.76,.55],[.76,.55]]],['_x','b',[.28,.55]],['_y','b',[.9,.2]]],
 b:['A',[.75,.18],'V','V','V'],b2:['B',[.8,.52],'W','B',[.42,.6]],
 cap:['Slagspelers A en B gooien een bal in het veld en rennen','Zij pakken hoedjes; hoe verder het vak, hoe meer punten','De tegenstanders gooien de slagspelers af: B is geraakt','A brengt het hoedje veilig achter de startlijn','Tel de punten: vak 1 = 1 punt, vak 4 = 4 punten']},
// Jagerbal: er was geen bal te zien (jager tikte) en de lintjes waren getekend als een toverkoord over het veld
'0196a490-fa61-77ea-82c7-f7a25f59c0a0':{net:false,bk:'throw',
 p:[['J','b',[[.3,.35],[.3,.35],[.45,.3],[.62,.3],[.62,.3]]],['A','a',[[.5,.75],[.52,.6],[.52,.6],[.52,.6],[.52,.6]]],['B','a',[[.75,.2],[.8,.3],[.84,.2],[.8,.36],[.8,.36]]],['C','a',[[.15,.75],[.1,.6],[.16,.75],[.1,.8],[.12,.7]]],['D','a',[[.85,.8],[.9,.7],[.85,.85],[.9,.75],[.86,.85]]],['E','a',[[.12,.2],[.1,.3],[.14,.15],[.1,.25],[.14,.15]]],['F','a',[[.34,.85],[.28,.75],[.34,.9],[.28,.85],[.32,.9]]]],
 b:['J','A','A','J','B'],
 cap:['Jager J gooit bovenhands een haas af (niet op het hoofd)','A is geraakt: lintje om en ook jager; J loopt zich vrij','Jagers lopen niet met de bal maar gooien naar elkaar','J gooit op de volgende haas','Wie blijft als laatste over?']},
// Boter, kaas en eieren: er waren drie rijen zonder hoedjes; nu twee teams die hoedjes in de hoepels leggen
'0196a498-5501-74a5-ac7d-18d6a9c35ff2':{net:false,T:13,o:[['hoepel',.62,.2],['hoepel',.76,.2],['hoepel',.9,.2],['hoepel',.62,.5],['hoepel',.76,.5],['hoepel',.9,.5],['hoepel',.62,.8],['hoepel',.76,.8],['hoepel',.9,.8]],
 mo:[['pylon',[[.14,.2],[.76,.5]]],['pylon',[[.14,.76],[.9,.2]]],['pylon',[[.08,.42],[.08,.42],[.14,.2],[.62,.2]]],['pylon',[[.08,.6],[.08,.6],[.14,.76],[.62,.8]]],['pylon',[[.03,.42],[.03,.42],[.03,.42],[.03,.42],[.14,.2],[.9,.8]]]],
 p:[['A','a',[[.12,.25],[.71,.52],[.12,.1],[-.08,.25],[-.08,.25],[-.08,.25]]],['B','a',[[.05,.25],[.05,.25],[.12,.25],[.57,.24],[.12,.1],[-.02,.1]]],['C','a',[[-.02,.25],[-.02,.25],[-.02,.25],[.05,.25],[.12,.25],[.85,.84]]],
  ['D','b',[[.12,.8],[.85,.26],[.12,.96],[-.08,.8],[-.08,.8],[-.08,.8]]],['E','b',[[.05,.8],[.05,.8],[.12,.8],[.57,.84],[.12,.96],[-.02,.96]]],['F','b',[[-.02,.8],[-.02,.8],[-.02,.8],[.05,.8],[.12,.8],[.12,.8]]]],
 b:[],
 cap:['De eersten rennen met 1 hoedje naar een hoepel','Terug en de hand van de volgende speler aantikken','De volgende legt ook een hoedje neer','Terug en weer aantikken','C legt het derde hoedje van team A','Drie op een rij = gewonnen! Hoedjes op? Verplaats er 1']},
// Achterover spelen: sjabloon liet hooghouden zien; niet het verplaatsen en achterover spelen
'0196a4a1-7ee9-7779-8fc2-6b16c86d01cd':{net:false,bk:'high',
 p:[['A','a',[[.14,.35],[.24,.35],[.34,.35],[.34,.35],[.14,.35]]],['B','a',[[.62,.7],[.72,.7],[.82,.7],[.82,.7],[.62,.7]]]],
 b:['A',[.33,.22],'A',[.16,.32],'A'],b2:['B',[.81,.57],'B',[.64,.67],'B'],
 cap:['Gooi de bal onderhands op, een stukje voor je','Verplaats je tot je onder de bal staat','Speel de bal bovenhands achterover, boven je hoofd','Draai om en pak je bal','Ieder oefent voor zich met een eigen bal']},
// Via de muur in de hoepel: spelers stonden op de hoepels en de bal kwam nooit in een hoepel
'0196a4a1-7ee9-7779-8fc2-6b16c883ee22':{net:false,bk:'throw',o:[['muur',.01,.5]],
 mo:[['hoepel',[[.12,.42],[.15,.34],[.19,.3],[.19,.3]]],['hoepel',[[.2,.94],[.16,.9],[.13,.82],[.13,.82]]]],
 p:[['A','a',[.36,.2]],['B','b',[[.12,.48],[.15,.42],[.19,.42],[.19,.42]]],['C','a',[.36,.7]],['D','b',[[.2,1],[.16,.98],[.13,.95],[.13,.95]]]],
 b:['A',[.02,.18],[.19,.3],'A'],b2:['C',[.02,.72],[.13,.82],'C'],
 cap:['A gooit de bal tegen de muur','B schuift de hoepel naar de plek waar de bal stuitert','In de hoepel gestuit: gelukt!','Komt de bal links, rechts, hard of zacht? Kijk goed']},
// The ball: het hoedje onder de bal ontbrak en verdedigen of pakken was niet te zien
'0196a4a1-7ee9-7779-8fc2-6b16c8b2bde5':{net:false,bk:'roll',o:[['pylon',.25,.5],['pylon',.75,.5]],
 p:[['V','b',[[.25,.72],[.34,.6],[.33,.36],[.35,.4],[.35,.4]]],['A','a',[[.25,.95],[.43,.7],[.41,.22],[.27,.24],[.27,.38]]],['W','b',[[.75,.28],[.66,.38],[.67,.62],[.75,.72],[.75,.72]]],['B','a',[[.75,.05],[.57,.32],[.58,.72],[.72,.95],[.75,.95]]]],
 b:[[.25,.43],[.25,.43],[.25,.43],[.25,.43],'A'],b2:[[.75,.43],[.75,.43],[.75,.43],[.75,.43],[.75,.43]],
 cap:['V verdedigt de bal op het hoedje, A wil hem pakken','V blokkeert de weg, maar raakt de bal niet aan','A maakt een schijnbeweging','A is om V heen en pakt de bal. W houdt B nog tegen','Doe elkaar geen pijn!']},
// Tennisbalpylon: pylonen en tennisballen ontbraken en spelers kwamen niet om de beurt in het veld
'0196a4a1-7ee9-7779-8fc2-6b16c93759c6':{bk:'throw',T:12,o:[['pylon',.12,.12],['pylon',.12,.9],['pylon',.88,.12],['pylon',.88,.9],['bal',.88,.05]],
 p:[['A','a',[[.28,.5],[.28,.5],[.28,.5],[.16,.18],[.16,.8],[-.04,.7]]],['B','a',[[-.04,.4],[-.04,.4],[-.04,.4],[.1,.5],[.28,.5],[.28,.5]]],['C','b',[[.72,.5],[.86,.62],[1.04,.7],[1.04,.7],[1.04,.7],[1.04,.7]]],['D','b',[[1.04,.4],[.9,.45],[.72,.5],[.72,.5],[.72,.5],[.72,.5]]]],
 b:['C','A',[.34,.34],'D',[.66,.34],'B'],b2:[[.12,.05],[.12,.05],[.12,.05],'A',[.12,.83],[.12,.83]],
 cap:['C speelt over het net en maakt plaats voor D','A speelt de bal eerst voor zichzelf op','A speelt over het net en rent naar de tennisbal','A legt de tennisbal op de andere pylon; B komt in het veld','B speelt de volgende bal; A maakt zich weer klaar','Op tijd klaar voor de volgende bal?']},
// Chaosbal: er was maar 1 bal in het spel en de serveerders stonden niet apart
'0196a4aa-a974-73ee-908d-7a2733ed581d':{bk:'throw',T:12,
 p:[['S1','a',[[-.04,.7],[-.04,.7],[-.04,.7],[-.04,.7],[.1,.62],[-.04,.7]]],['A','a',[.2,.25]],['B','a',[.24,.78]],['C','a',[.42,.5]],['S2','b',[1.04,.3]],['D','b',[.8,.75]],['E','b',[.78,.25]],['F','b',[.58,.5]]],
 b:['S1','D','F',[.1,.55],'S1','S1'],b2:['S2','A','C','E',[.32,.3],[.32,.3]],
 cap:['Twee ballen tegelijk: S1 en S2 serveren allebei','Beide teams spelen de bal naar het net','Team rood scoort met de eerste bal','S1 haalt die bal op; rood scoort ook met de tweede','S1 mag de bal opnieuw inbrengen','2 ballen gescoord voor de nieuwe service = punt']},
// King of the court: koningsveld, wisselen van winnaars en verliezers was niet te zien
'0196a4aa-a974-73ee-908d-7a27343c2cab':{bk:'throw',T:14,o:[['vak',.75,.5,'KONING',.48,.96]],
 p:[['A','a',[[-.04,.72],[.16,.72],[.16,.72],[.4,.66],[.4,.66],[.82,.74],[.82,.74]]],['B','a',[[.3,.28],[.3,.28],[.3,.28],[.3,.28],[.3,.28],[.66,.28],[.66,.28]]],['C','b',[[.66,.28],[.66,.28],[.62,.28],[.62,.28],[.62,.28],[.6,-.06],[.18,-.06]]],['D','b',[[.82,.74],[.82,.74],[.82,.74],[.82,.74],[.82,.74],[.92,.52],[.26,-.06]]],
  ['E','w',[[.02,-.06],[.02,-.06],[.02,-.06],[.02,-.06],[.02,-.06],[.02,-.06],[-.04,.72]]],['F','w',[[.1,-.06],[.1,-.06],[.1,-.06],[.1,-.06],[.1,-.06],[.1,-.06],[.3,.28]]]],
 b:['A','D','C','B','A',[.92,.5],'D'],
 cap:['De uitdagers starten met de opslag','De koningen spelen samen','De bal komt terug over het net','B speelt de bal naar A','A scoort! De winnaars gaan naar het koningsveld','Verliezers halen de bal en sluiten achteraan','Nieuwe uitdagers. Wissel de duo\'s elke 3 minuten']},
// 1 tegen 1 King of the Court: meerdere velden, koningsveld en de rij waren niet te zien
'0196c980-87cc-7f49-897e-7e71b7a2676f':{bk:'throw',T:12,o:[['vak',.75,.25,'KONING',.48,.44],['vak',.75,.75,'KONING',.48,.44]],
 p:[['A','a',[[.28,.27],[.28,.27],[.28,.27],[.28,.27],[.66,.27],[.66,.27]]],['K','b',[[.66,.27],[.66,.27],[.66,.27],[.66,.27],[.55,-.05],[-.06,.14]]],['B','a',[.28,.77]],['L','b',[.66,.77]],['1','w',[[-.06,.78],[-.06,.78],[-.06,.78],[-.06,.78],[-.06,.78],[.28,.27]]],['2','w',[[-.06,.58],[-.06,.58],[-.06,.58],[-.06,.58],[-.06,.58],[-.06,.78]]],['3','w',[[-.06,.38],[-.06,.38],[-.06,.38],[-.06,.38],[-.06,.38],[-.06,.58]]]],
 b:['A','K','A',[.88,.14],[.88,.14],[.88,.14]],b2:['B','L','B','L','B','B'],
 cap:['1 tegen 1 op meerdere velden','De koning speelt terug','A scoort!','A gaat naar het koningsveld; de verliezer gaat eraf','De verliezer sluit aan; de volgende kiest een veld','Alleen punten op het koningsveld tellen']},
// Sintvolleysoftbal: pakjes langs de achterlijnen, hoepel op het net; geen vakken, loper of afgooien te zien
'0196c89d-774c-7c45-8fc3-de99cce0e2b8':{bk:'throw',T:13,o:[['bank',.2,.02],['hoepel',.08,.86],['vak',.585,.5,'1',.15,1],['vak',.745,.5,'2',.16,1],['vak',.915,.5,'3',.16,1],['pylon',.6,.33],['pylon',.57,.92],['pylon',.77,.36],['pylon',.72,.92],['pylon',.93,.08],['pylon',.96,.4],['pylon',.9,.92]],
 mo:[['pylon',[[.58,.08],[.58,.08],[.58,.08],[.74,.14],[.74,.14],[.07,.86]]],['pylon',[[.76,.08],[.76,.08],[.76,.08],[.76,.08],[.76,.08],[.1,.88]]]],
 p:[['A','a',[[-.04,.5],[.25,.4],[.55,.12],[.72,.12],[.72,.12],[.13,.8]]],['_w1','a',[.15,.06]],['_w2','a',[.2,.06]],['_w3','a',[.25,.06]],['V','b',[.86,.72]],['W','b',[.62,.62]],['X','b',[[.82,.3],[.82,.3],[.84,.4],[.84,.4],[.84,.4],[.84,.4]]],['Y','b',[.67,.8]]],
 b:['A','V','W','X','A',[.8,.24]],
 cap:['A serveert over het net en rent het veld in (3x fout = wissel)','A verzamelt pakjes; de tegenpartij passt','Set-up: samen 3 keer spelen','X smasht op de loper (nooit op het hoofd)','Geraakt: stoppen. De pakjes gaan in de hoepel','Vak 1 = 1, vak 2 = 2, vak 3 = 3 punten. Dan wisselen']},
// Sinttchoukbal: tchouk ontbrak, het pakje werd rechtstreeks geraakt en verschoof niet
'0196c8a4-ccc7-7eb0-98e7-87545ccbbb49':{net:false,bk:'throw',T:12,o:[['kast',.8,.25],['kast',.8,.78]],
 mo:[['korf',[[.61,.25],[.61,.25],[.61,.25],[.52,.32],[.52,.32],[.52,.32]]],['korf',[[.61,.78]]]],
 p:[['A','a',[[.36,.25],[.36,.25],[.36,.25],[.36,.1],[.08,.25],[.08,.25]]],['B','a',[[.22,.25],[.22,.25],[.22,.25],[.36,.25],[.36,.25],[.36,.25]]],['C','a',[[.08,.25],[.08,.25],[.08,.25],[.22,.25],[.22,.25],[.22,.25]]],['D','b',[[.36,.78],[.36,.78],[.36,.78],[.36,.94],[.08,.78],[.08,.78]]],['E','b',[[.22,.78],[.22,.78],[.22,.78],[.36,.78],[.36,.78],[.36,.78]]],['F','b',[[.08,.78],[.08,.78],[.08,.78],[.22,.78],[.22,.78],[.22,.78]]]],
 b:['A',[.8,.25],[.52,.32],'B',[.8,.25],[.52,.32]],b2:['D',[.8,.78],[.61,.78],'E',[.8,.78],[.61,.78]],
 cap:['Gooi op en smash de bal op de tchouk','De bal springt terug: raak je het pakje?','Mis? Het pakje gaat naar de plek waar de bal stuiterde','De volgende speler smasht op de tchouk','De bal springt terug naar de nieuwe plek','Raak! Wissel steeds van beurt']},
// Pepernoten estafette 5: hoedjes lagen langs de achterlijnen en de renners bleven bij de start staan
'0196c8a4-ccc7-7eb0-98e7-87545db19006':{net:false,bk:'roll',T:15,o:[.22,.35,.48,.61,.74].flatMap(u=>[['pylon',u,.2],['pylon',u,.54],['pylon',u,.88]]),
 p:[['A','a',[[.1,.2],[.18,.2],[.1,.2],[.31,.2],[.1,.2],[.7,.2],[.98,.2],[.39,.2],[.1,.2]]],['_a2','a',[.02,.2]],['_a3','a',[-.05,.2]],
  ['B','b',[[.1,.54],[.18,.54],[.1,.54],[.31,.54],[.1,.54],[.66,.54],[.94,.54],[.45,.54],[.14,.54]]],['_b2','b',[.02,.54]],['_b3','b',[-.05,.54]],
  ['C','w',[[.1,.88],[.18,.88],[.1,.88],[.31,.88],[.1,.88],[.62,.88],[.9,.88],[.52,.88],[.18,.88]]],['_c2','w',[.02,.88]],['_c3','w',[-.05,.88]]],
 b:['A','A',[.22,.13],[.22,.13],[.22,.13],[.22,.13],[.22,.13],[.22,.13],'A'],b2:[[.1,.08],[.1,.08],'A','A',[.35,.13],[.35,.13],[.35,.13],'A','A'],
 cap:['Breng 1 pepernoot naar het eerste hoedje','Terug naar de start voor de volgende pepernoot','Breng die naar het tweede hoedje','Zo door: steeds terug voor 1 pepernoot','Tot alle 5 de hoedjes een pepernoot hebben','Dan ren je door naar de achterlijn','Op de terugweg raap je de pepernoten weer op','Alles terug bij de start: de volgende mag','Welk groepje is het eerst klaar?']},
// Smashbal op de mat: de bal ging tussen de teams heen en weer en kwam nooit op een mat
'm20':{net:false,bk:'throw',o:[['mat',.05,.5],['mat',.95,.5]],
 p:[['A','a',[.4,.2]],['B','a',[[.6,.25],[.6,.25],[.6,.25],[.5,.25],[.5,.25],[.5,.25]]],['C','a',[[.55,.8],[.55,.8],[.4,.82],[.35,.7],[.3,.65],[.3,.65]]],['D','a',[[.14,.75],[.14,.75],[.14,.75],[.12,.72],[.12,.72],[.12,.72]]],
  ['E','b',[[.62,.5],[.62,.5],[.55,.5],[.5,.5],[.5,.5],[.5,.5]]],['F','b',[[.4,.5],[.32,.45],[.19,.4],[.19,.4],[.19,.4],[.19,.4]]],['G','b',[[.7,.3],[.52,.6],[.52,.6],[.52,.68],[.52,.68],[.52,.68]]],['H','b',[.85,.7]]],
 b:['A','B','G','F',[.14,.24],[.05,.5]],
 cap:['Overgooien met je team; lopen met de bal mag niet','G pakt de bal af: nu valt het andere team aan','G gooit naar F bij de mat van de tegenstander','F gooit de bal voor zichzelf op','F slaat de bal op de mat','Punt!']},
// Chinees volleybal: de rijen, het aansluiten aan de overkant en het afvallen waren niet te zien
'm32':{bk:'throw',T:12,o:[['vak',.5,.5,'',.5,.56]],
 p:[['A','a',[[.33,.5],[.5,.02],[.97,.5],[.97,.5],[.9,.5],[.9,.5]]],['C','a',[[.18,.5],[.33,.5],[.33,.5],[.5,.02],[.97,.5],[.97,.5]]],['E','a',[[.1,.5],[.18,.5],[.18,.5],[.33,.5],[.33,.5],[.33,.5]]],['B','b',[[.67,.5],[.67,.5],[.5,1],[.03,.5],[.1,.5],[.18,.5]]],['D','b',[[.82,.5],[.82,.5],[.67,.5],[.67,.5],[.67,.5],[.67,1.03]]],['F','b',[[.9,.5],[.9,.5],[.82,.5],[.82,.5],[.82,.5],[.7,.5]]]],
 b:['A','B','C','D',[.51,.4],[.51,.4]],
 cap:['A speelt een makkelijke bal en rent naar de andere rij','B speelt terug en sluit aan bij de rij aan de overkant','C maakt het moeilijk: richt op een lege plek','D slaat in het net: fout','D gaat naast het veld staan','Wie blijft er als laatste over?']},
// Jeu de boules-serveren: de pylon stond er al en eigen hoedjes neerzetten was niet te zien
'm37':{bk:'throw',T:13,
 mo:[['pylon',[[-.08,.3],[-.08,.3],[.8,.5]]],['pylon',[[-.08,.55],[-.08,.55],[-.08,.55],[-.08,.55],[.7,.74]]]],
 p:[['A','a',[[-.04,.25],[-.04,.25],[.75,.44],[-.04,.25],[-.04,.25],[-.04,.25]]],['B','a',[[-.04,.5],[-.04,.5],[-.04,.5],[-.04,.5],[.65,.7],[-.04,.5]]],['C','a',[-.04,.75]],['D','a',[-.04,1]]],
 b:['A',[.8,.46],'A','A','A','A'],b2:['B','B','B',[.7,.7],'B','B'],
 cap:['A serveert de eerste bal in het veld','Waar die landt, zet A de pylon','B serveert zo dicht mogelijk bij de pylon','B zet een eigen hoedje waar de bal landde','Zo serveert iedereen om de beurt','Wie het dichtstbij zit, serveert de volgende eerste bal']},
// Afroep-pass: spelers stonden midden in het veld in plaats van op de achterlijn; passen voor jezelf was niet te zien
'm39':{bk:'throw',
 p:[['T','t',[.68,.5]],['A','a',[.02,.12]],['B','a',[.02,.31]],['C','a',[[.02,.5],[.28,.4],[.28,.4],[.28,.4],[.62,.44],[.02,.5]]],['D','a',[.02,.69]],['E','a',[.02,.88]]],
 b:['T','C',[.33,.24],'C','C','T'],
 cap:['De trainer roept "C!" en gooit; C draait om en loopt','C passt de bal hoog voor zichzelf','C vangt de bal','C brengt de bal terug naar de trainer','Snel weer op de achterlijn, met je rug naar het net','De trainer roept de volgende naam']},
// Wie staat waar?: pylonen en spelers stonden los van elkaar, de trainer gooide niet en de tweede bal werd niet gevangen
'm41':{bk:'throw',T:13,o:[['pylon',.1,.27],['pylon',.1,.8],['pylon',.36,.54],['pylon',.9,.27],['pylon',.9,.8],['pylon',.64,.54]],
 p:[['T','t',[.55,-.05]],['A','a',[[.15,.27],[.24,.34],[.24,.34],[.15,.27],[.15,.27],[.15,.27],[.15,.27]]],['B','a',[[.15,.8],[.18,.66],[.24,.7],[.15,.8],[.15,.8],[.15,.8],[.15,.8]]],['C','a',[[.41,.54],[.41,.46],[.42,.42],[.41,.54],[.41,.54],[.41,.54],[.41,.54]]],
  ['D','b',[[.85,.27],[.85,.27],[.85,.27],[.85,.27],[.82,.42],[.76,.36],[.85,.27]]],['E','b',[[.85,.8],[.85,.8],[.85,.8],[.85,.8],[.74,.82],[.74,.82],[.85,.8]]],['F','b',[[.59,.54],[.59,.54],[.59,.54],[.59,.54],[.6,.62],[.58,.6],[.59,.54]]]],
 b:['T','A','C','T','E','F','T'],
 cap:['Iedereen staat bij een pylon; de trainer gooit, A roept "ik"','A speelt de bal; de anderen bewegen mee','C vangt de tweede bal en rolt hem naar de trainer','Nu het andere team: wie neemt deze bal?','Alleen E pakt hem; F staat klaar voor de tweede bal','Vangen, naar de trainer rollen en terug naar je pylon','Bespreek samen: waarom staan we zo?']},
});
