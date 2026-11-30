# 30-11-2026: verdubbeling ronde 3 (techniek), uit bron-thread D: n370-n414.
# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 3, thread D: techniek (n370-n414).
# Eigen woorden; ideeen uit het openbare deel van theartofcoachingvolleyball.com (gratis drills) en de techniektips
# in de openbare blogs van volleybalxl.nl (bovenhands spelen, servicepass, service, sprongservice). Geen spelvormen.
# Wordt ingelezen door senioren-bron.py (zelfde ex(...) en kleuren als tools/extra-verdub1.py).
NIEUW_R3_TECH = []
E = NIEUW_R3_TECH.append

SVP = (335, 375)                 # spelverdeler aan het net
SVB = (335, 372)                 # bal bij de spelverdeler
A4P = (150, 362)                 # aanvalspunt positie 4
A4B = (150, 358)

# ============================================================ VERDEDIGING
E(ex(370, 'Bovenhands verdedigen met een kommetje', 'tech', ['verdediging'], V,
 'De trainer staat in het eigen veld bij het net met een kar ballen. De verdedigers staan in een rij op positie 1, een spelverdeler staat aan het net als vanger.',
 'Een noodtechniek aanleren voor een harde bal op het hoofd: geen tijd om onderhands te spelen, dus de handen boven het hoofd in een kommetje en de bal omhoog laten stuiten.',
 ['De trainer slaat de bal halfhard op het voorhoofd van de verdediger.', 'De verdediger brengt de handen samen boven het hoofd, duimen naar achteren, en speelt de bal omhoog.', 'De spelverdeler vangt de bal.', 'De spelverdeler gooit de bal terug naar de trainer; de volgende verdediger is aan de beurt.'],
 ['Gewicht naar voren, zoals bij elke verdediging.', 'Zo weinig mogelijk bewegen: alleen de handen gaan omhoog.'],
 'Moeilijker: de trainer slaat tien ballen snel achter elkaar, afwisselend op het hoofd en op de buik, zodat de verdediger moet kiezen tussen onderhands en bovenhands.',
 [['T', TR, (300, 400)], ['KAR', W, (330, 430)], ['VD', Y, (395, 580), (395, 560), (395, 560), (395, 580)], ['VD2', Y, (470, 620)], ['SV', SV, SVP]],
 [(300, 404), (395, 556), (380, 535), SVB, (300, 404)]))

E(ex(371, 'Knock-out verdedigen op de doelzone', 'tech', ['verdediging'], A,
 'De verdedigers staan in een rij op positie 5. De trainer staat in het eigen veld bij het net. Naast de plek van de spelverdeler ligt een doelzone met daarin een vanger.',
 'Een verdediging niet alleen omhoog, maar gecontroleerd naar de spelverdeler spelen. Wie minder goed verdedigt dan de speler voor hem, is af.',
 ['De trainer slaat de bal op de verdediger.', 'De verdediger speelt de bal naar de doelzone bij het net.', 'De vanger vangt de bal; midden in de doelzone is het beste, ernaast minder.', 'De vanger rolt de bal terug naar de trainer; verdedigt de volgende speler beter, dan ben jij af.'],
 ['Platform op tijd klaar en naar de doelzone gericht.', 'Liever een hoge bal net naast de doelzone dan een lage bal die het net raakt.'],
 'Makkelijker: de trainer gooit in plaats van slaat. Moeilijker: de verdedigers starten op positie 1 en moeten eerst een paar passen maken.',
 [['T', TR, (280, 420)], ['VD', Y, (165, 560)], ['VD2', Y, (110, 610)], ['ZN', W, (335, 400)], ['VG', Y, (360, 395)]],
 [(280, 424), (165, 556), (338, 398), (338, 398), (280, 424)]))

E(ex(372, 'Doorlopen voor de tip, op je voeten blijven', 'tech', ['verdediging', 'transitie'], A,
 'De trainer staat aan de overkant op een box bij positie 3. De verdedigers staan in een rij op positie 5 in hun basishouding. Aan het net staat een spelverdeler.',
 'Vanuit de verdedigingshouding snel doorlopen naar een korte bal en die op de voeten, zonder duik, hoog spelen.',
 ['De trainer op de box tipt de bal kort over het net.', 'De verdediger loopt door, roept "ik" en speelt de bal staand hoog naar de spelverdeler.', 'De spelverdeler vangt de bal en gooit hem terug naar de trainer.', 'De verdediger loopt terug naar zijn plek op 5; de volgende speler start.'],
 ['Roep vroeg en hard, zodat je medespelers weten dat jij gaat.', 'Laat de armen meezwaaien, dan krijgt de bal hoogte.'],
 'Moeilijker: de trainer kiest tussen een tip en een harde bal, de verdediger wacht tot hij de arm ziet. Met twee verdedigers (op 5 en 1) moeten ze samen afspreken wie gaat.',
 [['T', TR, (280, 300)], ['BX', W, (280, 300)], ['VD', Y, (165, 580), (215, 430), (225, 420), (165, 580)], ['VD2', Y, (110, 620)], ['SV', SV, SVP]],
 [(280, 304), (220, 426), SVB, (280, 304), (280, 304)]))

E(ex(373, 'Schuifelen in plaats van reiken', 'tech', ['service'], A,
 'Twee aangevers staan vier meter uit elkaar bij het net. Tegenover hen staat een passer in het midden van het veld. De rest wacht in een rij.',
 'Met kleine zijpassen achter de bal komen, zodat je de bal voor je lichaam speelt en niet met uitgestrekte armen opzij.',
 ['De linker aangever gooit de bal een stap links naast de passer.', 'De passer schuifelt opzij, komt achter de bal en passt naar de rechter aangever.', 'De rechter aangever gooit de bal meteen aan de andere kant van de passer.', 'De passer schuifelt terug en passt naar de linker aangever; na tien ballen wisselen.'],
 ['Voeten verplaatsen, pas daarna de armen.', 'Bal tussen je knieen spelen, niet naast je heup.'],
 'Moeilijker: de aangevers gooien sneller of iets verder weg. Makkelijker: de passer vangt de bal eerst voor zijn lichaam.',
 [['AG1', Y, (230, 400)], ['AG2', Y, (330, 400)], ['PS', Y, (280, 560), (235, 560), (235, 560), (325, 560)], ['PS2', Y, (280, 630)]],
 [(232, 404), (237, 556), (332, 404), (323, 556), (232, 404)]))

E(ex(374, 'Laag blijven: kort, links en rechts', 'tech', ['verdediging'], A,
 'De trainer staat in het eigen veld bij het net. Een verdediger staat op 6 in een lage houding, een spelverdeler staat aan het net. De rest wacht naast het veld.',
 'De verdedigingshouding leren: laag, armen ontspannen voor het lichaam, en vanuit die houding naar voren en opzij bewegen zonder hard op de vloer te vallen.',
 ['De trainer gooit een korte bal voor de verdediger; die komt naar voren en speelt hem terug.', 'De trainer krijgt de bal terug en de verdediger zakt weer naar achteren.', 'De trainer slaat de bal hard links naast de verdediger.', 'De verdediger laat de knie zakken en speelt de bal hoog naar de spelverdeler.'],
 ['Blijf laag tussen de ballen door, niet rechtop gaan staan.', 'Bij een bal opzij: knie naar de grond en ontspannen blijven.'],
 'Moeilijker: de trainer slaat sneller en kiest zelf de kant. Makkelijker: alles gooien in plaats van slaan.',
 [['T', TR, (280, 420)], ['VD', Y, (280, 560), (280, 500), (280, 540), (230, 565)], ['VD2', Y, (480, 600)], ['SV', SV, SVP]],
 [(280, 424), (280, 496), (280, 424), (233, 561), SVB]))

E(ex(375, 'Glijden op sokken en redden met een hand', 'tech', ['verdediging'], H,
 'Spelers in tweetallen op sokken, op een gladde vloer. De trainer staat in het veld met een bal. De een glijdt, de ander staat ernaast en vangt.',
 'Gewend raken aan naar de vloer gaan: met een stap laag inglijden en de hand plat onder de bal leggen, zodat de bal omhoog stuit.',
 ['De trainer gooit de bal een paar meter voor de speler, vlak boven de grond.', 'De speler zet een stap, glijdt naar voren en legt zijn hand plat onder de bal, zodat de bal omhoog stuit.', 'De medespeler naast hem vangt de opgestuite bal.', 'Hij gooit de bal terug naar de trainer; daarna wisselen ze van rol.'],
 ['Begin vanaf de knieen, daarna vanuit een lage stand met een stap.', 'Glijden op de buik met de borst laag, niet op de knieen landen.'],
 'Opbouw: eerst met twee handen, dan met een hand, dan met een zijwaartse stap richting de zijlijn. Wedstrijdje: wie glijdt het verst?',
 [['T', TR, (280, 420)], ['GL', Y, (250, 590), (250, 505), (250, 505), (250, 590)], ['ME', Y, (320, 500)]],
 [(280, 424), (250, 500), (256, 482), (318, 496), (280, 424)]))

E(ex(376, 'Korte diagonaal: scherp langs het net', 'tech', ['aanval'], H,
 'De trainer staat achter in het veld en gooit de pass. Een spelverdeler aan het net en een rij aanvallers op 4. Aan de overkant ligt een mat vlak voor hun 3-meterlijn aan de rechterkant, en een balophaler staat klaar.',
 'Een aanvaller die niet langs het blok kan, slaat de bal scherp schuin langs het net, voor de verdedigers en naast het blok.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De spelverdeler zet op naar 4, iets binnen de antenne.', 'De aanvaller draait in de lucht zijn schouder naar binnen en slaat de bal schuin over het net naar de mat.', 'De balophaler rolt de bal terug; tel hoeveel van de tien ballen op of naast de mat landen.'],
 ['Raak de bal aan de buitenkant en sla met de pols naar binnen.', 'Kort en hard, niet hoog: anders valt de bal uit.'],
 'Makkelijker: de trainer gooit de set zelf aan. Moeilijker: een blokker sluit de lange diagonaal, de aanvaller moet langs zijn binnenhand.',
 [['T', TR, (300, 580)], ['SV', SV, SVP], ['AV', Y, (120, 470), (130, 440), A4P, (150, 380)], ['AV2', Y, (90, 520)], ['M1', W, (390, 270)], ['OPH', OPP, (330, 130)]],
 [(300, 576), SVB, A4B, (390, 272), (300, 330)]))
E(ex(377, 'Jij verdedigt, ik zet: twee achterspelers', 'tech', ['verdediging', 'sideout'], H,
 'Twee achterspelers (bijvoorbeeld de libero en een passer-loper) staan op 5 en 1. De trainer staat in het veld bij het net. Op positie 4 en op positie 2 staat een vanger.',
 'De libero en andere achterspelers leren een tweede bal bovenhands naar beide buitenkanten zetten, zonder vooraf te laten zien welke kant.',
 ['De trainer slaat de bal op de linker achterspeler.', 'Die verdedigt de bal hoog naar voren, waar de rechter achterspeler hem bovenhands opvangt.', 'De rechter achterspeler zet de bal op naar de vanger op 4 of op 2.', 'De vanger gooit de bal terug naar de trainer; de volgende bal gaat naar de andere achterspeler.'],
 ['Zet met hetzelfde voetenwerk naar beide kanten, dan kan het blok het niet lezen.', 'Een hoge bal naar de antenne is altijd goed.'],
 'Moeilijker: de vangers worden aanvallers die slaan. Makkelijker: de trainer gooit de eerste bal in plaats van slaat.',
 [['T', TR, (280, 420)], ['AS1', LIB, (200, 570)], ['AS2', Y, (360, 570), (350, 480), (335, 400), (335, 400)], ['VG4', Y, (150, 365)], ['VG2', Y, (420, 365)]],
 [(280, 424), (200, 566), (335, 397), (150, 362), (280, 424)]))

# ============================================================ SPELVERDELER EN SET-UP
E(ex(378, 'Achterover zetten na een pass van het net af', 'tech', ['sideout'], V,
 'Een aangever staat op 6, een rij spelverdelers wacht bij het net op positie 3 en een vanger staat op 2.',
 'Een pass die van het net af valt toch netjes achterover naar 2 zetten: eerst onder de bal komen, dan de handen hoog en gelijkmatig doorstrekken.',
 ['De aangever op 6 gooit een hoge bal die een paar meter van het net af valt.', 'De spelverdeler loopt erachteraan, staat stil onder de bal en zet achterover naar de vanger op 2.', 'De vanger vangt de bal en gooit hem naar de aangever.', 'De spelverdeler loopt terug naar het net; de volgende spelverdeler is aan de beurt.'],
 ['Heupen onder de bal, handen boven het voorhoofd.', 'Achterover: rug licht hol, armen strekken naar het plafond.'],
 'Moeilijker: de aangever gooit ook schuin naar 4 of laag. Hoger niveau: de vanger op 2 wordt een aanvaller.',
 [['AG', Y, (280, 580)], ['SV', SV, (280, 375), (300, 440), (300, 440), (280, 375)], ['SV2', SV, (470, 420)], ['VG', Y, (420, 365)]],
 [(280, 576), (300, 436), (420, 362), (280, 576), (280, 576)]))

E(ex(379, 'Driehoek: een passer en twee zetters', 'tech', ['sideout'], A,
 'Drie spelers in een driehoek: achterin een passer, voorin twee zetters op een paar meter van elkaar.',
 'Het verschil voelen tussen het voetenwerk van passen (stil staan, platform) en van zetten (onder de bal komen, handen hoog).',
 ['De eerste zetter gooit de bal hoog naar de passer.', 'De passer speelt de bal onderhands naar de tweede zetter.', 'De tweede zetter zet de bal bovenhands door naar de eerste zetter.', 'De eerste zetter zet de bal terug naar de passer; na tien ballen draait iedereen een plek door.'],
 ['Zetters: eerst stil onder de bal, dan pas spelen.', 'Passer: platform naar de zetter, de benen geven de kracht.'],
 'Moeilijker: na elke balaanraking loopt de speler mee naar de volgende plek. Met een vierde speler wordt het een draaiende driehoek.',
 [['ZA', Y, (190, 420)], ['ZB', Y, (370, 420)], ['PS', Y, (280, 580)]],
 [(190, 424), (280, 576), (370, 424), (190, 424), (280, 576)]))

E(ex(380, 'Liggend zetten: alleen handen en armen', 'tech', ['sideout'], A,
 'Tweetallen met een bal. De een ligt op zijn rug met de knieen gebogen, de ander staat erboven en laat de bal vallen.',
 'De handvorm en het doorstrekken van de armen oefenen, zonder dat de benen helpen: alle aandacht gaat naar de vingers.',
 ['De staande speler gooit de bal zacht omlaag, boven het voorhoofd van de liggende speler.', 'De liggende speler vangt de bal in een kommetje en duwt hem recht omhoog terug.', 'De staande speler vangt de bal en laat hem opnieuw vallen.', 'Nu speelt de liggende speler de bal in een beweging terug; na twintig keer wisselen.'],
 ['Duimen naar de neus, vingers wijd.', 'Armen helemaal strekken en de bal recht omhoog laten gaan.'],
 'Moeilijker: de staande speler doet steeds een stap achteruit, zodat de bal verder moet. Thuis kan het ook tegen een muur, op steeds meer afstand.',
 [['ST1', Y, (200, 470)], ['LG1', Y, (200, 520)], ['ST2', Y, (360, 470)], ['LG2', Y, (360, 520)]],
 [(200, 474), (200, 512), (200, 478), (200, 512), (200, 476)]))

E(ex(381, 'Zelfsets, dan naar de hoepel op 4', 'tech', ['sideout'], A,
 'Elke speler heeft een bal en staat midden in het veld. Bij positie 4 ligt een hoepel met een vanger ernaast.',
 'Zuiver contact met beide handen: de bal zo stil mogelijk zetten, zonder draaien. Pas als dat lukt, de bal naar een doel spelen.',
 ['De speler zet de bal recht boven zijn hoofd.', 'Hij zet de bal nog een keer, zo stil mogelijk en zonder draaien.', 'Na vijf zelfsets zet hij de bal naar de hoepel op positie 4.', 'De vanger bij de hoepel gooit de bal terug.'],
 ['Controle gaat voor afstand.', 'Maak een raampje met duimen en wijsvingers boven het voorhoofd.'],
 'Moeilijker: om en om een hoge en een lage zelfset. Wedstrijdje: wie heeft van tien ballen er de meeste in de hoepel?',
 [['SP', Y, (280, 520)], ['HP', W, (150, 370)], ['VG', Y, (125, 405)]],
 [(280, 516), (286, 500), (273, 504), (150, 372), (280, 516)]))

E(ex(382, 'Gooi en zet: tien sets op de mat', 'tech', ['sideout'], A,
 'De trainer staat achter in het veld. Een zetter staat bij het net, op positie 4 ligt een mat met een vanger ernaast.',
 'Bewegen, stoppen en dan pas zetten. De trainer gooit niet perfect, de zetter moet de bal eerst halen en toch op de mat zetten.',
 ['De trainer gooit de bal een paar stappen van de zetter af.', 'De zetter beweegt, stopt onder of net achter de bal en zet naar de mat op 4.', 'De vanger naast de mat pakt de bal en gooit hem terug naar de trainer.', 'De trainer telt hoeveel van de tien sets op de mat landen.'],
 ['Wees eerder bij de plek dan de bal.', 'Zacht ontvangen in de handen, snel uitstrekken.'],
 'Moeilijker: de trainer gooit verder weg of onvoorspelbaarder. Makkelijker: de zetter staat al stil en de trainer gooit precies op hem.',
 [['T', TR, (280, 560)], ['ZT', Y, (320, 390), (360, 410), (360, 410), (320, 390)], ['M1', W, (160, 375)], ['VG', Y, (125, 405)]],
 [(280, 556), (360, 406), (160, 374), (280, 556), (280, 556)]))

E(ex(383, 'Pass, set, vang: opbouw in vier treden', 'tech', ['sideout', 'aanval'], A,
 'Een passer achterin, een spelverdeler aan het net en een vanger op positie 4. De trainer gooit de bal in.',
 'Het doel van de set begrijpen: een bal die de aanvaller kan slaan. In vier treden wordt het moeilijker: stilstaand, na een stap, na een mindere pass en met een keuze.',
 ['De trainer gooit de bal naar de passer.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar positie 4.', 'De vanger op 4 vangt de bal; in de volgende treden zet de spelverdeler na een stap, na een mindere pass en met de keuze 4 of 2.'],
 ['Een set van 4 hoort hoog en net binnen de antenne te komen.', 'Spelverdeler: met de schouders naar 4, dan is de set recht.'],
 'Hoger niveau: de vanger wordt een aanvaller die gecontroleerd slaat, daarna komen blokdekking en een blok erbij.',
 [['T', TR, (230, 440)], ['PS', Y, (280, 580)], ['SV', SV, SVP], ['VG', Y, (150, 365)]],
 [(230, 444), (280, 576), SVB, A4B, A4B]))

E(ex(384, 'Vang in het raampje, dan zetten', 'tech', ['sideout'], A,
 'Tweetallen met een bal, een paar meter uit elkaar. De een is zetter, de ander gooit aan.',
 'Voelen waar de bal in de handen hoort: boven het voorhoofd, in een raampje van duimen en wijsvingers. Eerst vangen, daarna in een beweging zetten.',
 ['De partner gooit de bal hoog naar de zetter.', 'De zetter vangt de bal in het raampje boven zijn voorhoofd en houdt hem even vast.', 'Hij zet de bal met een korte stoot uit de vingers terug.', 'De partner gooit opnieuw; na tien keer vangt de zetter niet meer, maar zet hij meteen.'],
 ['Kort contact, niet duwen: anders wordt het een draagbal.', 'Na het zetten de armen laten nawijzen naar je partner.'],
 'Moeilijker: de partner gooit steeds een stap naast de zetter. Hoger niveau: in de sprong vangen en zetten.',
 [['ZT1', Y, (230, 560)], ['GO1', Y, (230, 420)], ['ZT2', Y, (360, 560)], ['GO2', Y, (360, 420)]],
 [(230, 424), (230, 556), (230, 556), (230, 424), (230, 556)]))

E(ex(385, 'Verstop je set: dezelfde houding naar 4 of 2', 'tech', ['sideout', 'blok'], H,
 'De trainer staat achter in het veld. Een spelverdeler aan het net, een vanger op 4 en een vanger op 2. Aan de overkant staat een middenblokker die meekijkt.',
 'De spelverdeler leert zo te zetten dat het blok niet kan zien welke kant het wordt: dezelfde houding, dezelfde handen, pas op het laatst kiezen.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De spelverdeler zet steeds met dezelfde houding op, naar 4 of naar 2.', 'De middenblokker aan de overkant roept zo vroeg mogelijk welke kant hij denkt.', 'De vanger rolt de bal terug naar de trainer; de blokker telt hoe vaak hij het goed had.'],
 ['Spelverdeler: onder de bal staan met de schouders altijd naar 4.', 'Strek de armen helemaal, dan is de set moeilijk te lezen.'],
 'Moeilijker: ook een achterbal (de pijp) of een korte bal in het midden erbij. Wie verliest: de spelverdeler of de blokker?',
 [['T', TR, (280, 560)], ['SV', SV, SVP], ['VG4', Y, (150, 365)], ['VG2', Y, (420, 365)], ['OMB', OPP, (280, 328)]],
 [(280, 556), SVB, A4B, A4B, (280, 556)]))

E(ex(386, 'Sprongset op een pass dicht bij het net', 'tech', ['sideout'], H,
 'De trainer staat achter in het veld met een kar ballen. Een spelverdeler aan het net, een vanger op 4 en een vanger op 2.',
 'Een pass die dicht bij het net komt in de sprong zetten, zodat de bal niet over het net verdwijnt en het spel sneller wordt.',
 ['De trainer gooit een pass dicht bij het net.', 'De spelverdeler springt, raakt de bal op het hoogste punt en zet op naar 4.', 'De vanger op 4 gooit de bal naar de trainer.', 'De trainer gooit de volgende pass; nu zet de spelverdeler in de sprong naar 2.'],
 ['Spring recht omhoog, niet naar het net toe.', 'Raak de bal boven je voorhoofd, net als bij een gewone set.'],
 'Makkelijker: eerst stilstaand op de tenen. Moeilijker: de spelverdeler kiest in de lucht tussen zetten en de bal zelf over het net tippen.',
 [['T', TR, (280, 560)], ['KAR', W, (240, 600)], ['SV', SV, (335, 380), (335, 355), (335, 355), (335, 380)], ['VG4', Y, (150, 365)], ['VG2', Y, (420, 365)]],
 [(280, 556), (335, 352), A4B, (280, 556), (335, 352)]))

E(ex(387, 'Te korte pass: zetten vanaf de 3-meterlijn', 'tech', ['sideout'], V,
 'De trainer staat achter in het veld. Een rij spelverdelers wacht bij het net, op positie 4 staat een vanger.',
 'Een pass die veel te kort is toch bruikbaar maken: naar de bal sprinten, op tijd stilstaan met de schouders naar 4 en een hoge, lange set geven.',
 ['De trainer gooit een te korte pass, die bij de 3-meterlijn valt.', 'De spelverdeler sprint naar de bal, staat stil met de schouders naar 4 en zet hoog op.', 'De vanger op 4 gooit de bal naar de trainer.', 'De spelverdeler loopt terug naar het net voor de volgende bal.'],
 ['Eerst stilstaan, dan pas zetten: niet in de loop.', 'Van ver weg mag de set hoger, zodat de aanvaller tijd heeft.'],
 'Moeilijker: de trainer gooit ook te kort naar rechts, en de spelverdeler kiest tussen 4 en 2. Hoger niveau: de vanger wordt een aanvaller.',
 [['T', TR, (280, 580)], ['SV', SV, (335, 380), (310, 440), (310, 440), (335, 380)], ['SV2', SV, (470, 420)], ['VG', Y, (150, 365)]],
 [(280, 576), (310, 436), A4B, (280, 576), (280, 576)]))

# ============================================================ AANVAL
E(ex(388, 'Aanvallen tegen een, twee en drie blokkers', 'tech', ['aanval', 'blok'], H,
 'De trainer staat achter in het eigen veld. Een spelverdeler aan het net en twee aanvallers op 4 die tegen elkaar strijden. Aan de overkant staan de blokkers: eerst een, dan twee, dan drie.',
 'Leren scoren tegen een steeds groter blok: over het blok, langs het blok of tegen de handen. Wie per beurt hoger scoort, krijgt een punt.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De aanvaller kiest zijn plan: over het blok, langs de lijn of tegen de handen.', 'Hij slaat over het net; gescoord is plus 1, bal in het spel 0, een fout min 1.'],
 ['Kijk in je aanloop even naar het blok.', 'Tegen een groot blok: hoog en diep is beter dan in het blok.'],
 'Variatie: de aanvaller begint aan het net, zakt af, verdedigt eerst een harde bal en slaat dan. Kan ook vanaf positie 2 of als achteraanval.',
 [['T', TR, (300, 470)], ['SV', SV, SVP], ['AV', Y, (120, 470), (140, 420), A4P, (150, 380)], ['AV2', Y, (90, 520)], ['OB1', OPP, (165, 328)], ['OB2', OPP, (210, 328)], ['OB3', OPP, (255, 328)]],
 [(300, 474), SVB, A4B, A4B, (300, 120)]))

E(ex(389, 'Korte aanloop voor de middenaanvaller', 'tech', ['aanval', 'sideout'], H,
 'Op de vloer staat een pion ongeveer twee meter van het net. De middenaanvallers staan in een rij bij positie 3, de trainer staat op 6 en gooit de pass. Aan de overkant staat een balophaler.',
 'Een aanloop van twee of drie korte passen: snel bij de bal, en toch ver genoeg van het net voor een volle armzwaai.',
 ['De trainer staat op 6 en gooit een pass naar de spelverdeler.', 'De middenaanvaller start bij de pion met twee of drie korte passen.', 'De spelverdeler zet snel op, vlak voor de middenaanvaller.', 'De middenaanvaller slaat de bal over het net naar de grond.'],
 ['Van langzaam naar snel: de laatste pas is de snelste.', 'Spring niet onder het net door, de pion is je startpunt.'],
 'Makkelijker: de middenaanvaller vangt de bal eerst na zijn aanloop. Moeilijker: na de aanval meteen terug naar het net om te blokken.',
 [['PN1', W, (255, 410)], ['T', TR, (280, 580)], ['SV', SV, SVP], ['MID', Y, (280, 412), (280, 412), (285, 392), (290, 362)], ['MID2', Y, (240, 470)], ['OPH', OPP, (250, 100)]],
 [(280, 576), SVB, SVB, (290, 358), (280, 150)]))

E(ex(390, 'Diagonaal slaan uit eigen opgooi', 'tech', ['aanval', 'verdediging'], A,
 'Aanvallers op positie 4 met elk een bal. Aan de overkant staat diagonaal een verdediger, naast het veld een aangever die de ballen terugkrijgt.',
 'Slagvorm en richting: hoog raken en de bal diagonaal in het veld slaan. De verdediger aan de overkant leert tegelijk een harde bal opvangen.',
 ['De aanvaller op 4 gooit de bal zelf op voor zijn slaghand.', 'Hij slaat diagonaal over het net naar de verdediger.', 'De verdediger verdedigt de bal omhoog en vangt hem zelf.', 'De verdediger rolt de bal terug onder het net naar de aangever.'],
 ['Gooi de bal voor je slagschouder, niet boven je hoofd.', 'Pols mee naar beneden, dan blijft de bal in het veld.'],
 'Moeilijker: de verdediger begint aan het net met een blokbeweging en zakt dan af om te verdedigen. Met aanloop in plaats van stand.',
 [['AV', Y, (160, 385), (160, 365), (160, 365), (160, 385)], ['AV2', Y, (130, 470)], ['AG', Y, (95, 420)], ['VD', OPP, (395, 150)]],
 [(160, 389), (165, 362), (395, 155), (390, 172), (100, 420)]))

E(ex(391, 'Twee passen aanloop: de verdedigers vangen', 'tech', ['aanval'], A,
 'Aanvallers staan in een rij bij de zijlijn op positie 4. De trainer staat aan het net en gooit hoge sets. Aan de overkant staan twee verdedigers achter in het veld.',
 'Een korte aanloop van twee passen vanaf de 3-meterlijn, en een slag die over het net in het veld komt. De verdedigers proberen de aanval te vangen.',
 ['De trainer gooit een hoge bal voor de aanvaller op 4.', 'De aanvaller zet twee passen vanaf de 3-meterlijn en springt af.', 'Hij slaat de bal over het net.', 'De verdedigers proberen de aanval te vangen; lukt het, of gaat de aanval in het net, dan scoren zij. Bij 15 punten wisselen.'],
 ['Links-rechts voor een rechtshandige, en dan samen afzetten.', 'Armen ver naar achteren in de laatste pas.'],
 'Moeilijker: een aanloop van vier passen vanaf de 3-meterlijn. Makkelijker: de aanvaller speelt de bal bovenhands in het veld.',
 [['T', TR, (260, 400)], ['AV', Y, (180, 440), (168, 385), (165, 375), (170, 390)], ['AV2', Y, (115, 450)], ['VD1', OPP, (230, 150)], ['VD2', OPP, (360, 180)]],
 [(260, 404), (166, 372), (166, 372), (230, 155), (230, 155)]))

E(ex(392, 'Hard diep of zacht kort: de trainer kiest', 'tech', ['aanval'], V,
 'De trainer staat achter in het veld en gooit de pass. Een spelverdeler aan het net en een rij aanvallers op 4. Aan de overkant ligt een mat achterin en een mat bij de 3-meterlijn, met een balophaler.',
 'In de lucht nog kunnen kiezen tussen een harde slag diep en een zachte tip kort, zonder dat de aanloop verandert.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De spelverdeler zet op naar 4; de trainer roept "diep" of "kort".', 'Bij "diep" slaat de aanvaller hard naar de mat achterin, bij "kort" tipt hij naar de mat bij de 3-meterlijn.', 'De balophaler aan de overkant rolt de bal terug onder het net.'],
 ['De aanloop is altijd hetzelfde, pas in de lucht kies je.', 'Een tip met gestrekte arm en de vingers, niet met de vuist.'],
 'Moeilijker: de trainer roept pas als de aanvaller al in de lucht hangt. Hoger niveau: met een blokker die ook de roep hoort.',
 [['T', TR, (300, 580)], ['SV', SV, SVP], ['AV', Y, (120, 470), (130, 440), A4P, (150, 380)], ['AV2', Y, (90, 520)], ['M1', W, (200, 80)], ['M2', W, (230, 250)], ['OPH', OPP, (330, 100)]],
 [(300, 576), SVB, A4B, (200, 85), (300, 330)]))

E(ex(393, 'Pijp: achteraanval vanaf 6', 'tech', ['aanval', 'sideout'], H,
 'De trainer staat rechtsachter en gooit de pass. Een spelverdeler aan het net en een rij achteraanvallers op 6. Aan de overkant staat een balophaler.',
 'De pijp aanleren: een snelle, lage set net achter de 3-meterlijn, en een afzet achter de lijn met de slag diep in het midden.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De achteraanvaller op 6 start zijn aanloop als de bal bij de spelverdeler is.', 'De spelverdeler zet een snelle, lage bal naar het midden, net achter de 3-meterlijn.', 'De aanvaller springt achter de lijn af en slaat over het net, diep in het midden.'],
 ['Afzet achter de 3-meterlijn, landen mag ervoor.', 'Start pas als de pass de spelverdeler bereikt.'],
 'Makkelijker: de trainer gooit de bal zelf hoog aan voor de achteraanvaller. Moeilijker: de spelverdeler kiest tussen de pijp en een bal buiten.',
 [['T', TR, (430, 560)], ['SV', SV, SVP], ['AV', Y, (280, 610), (280, 600), (280, 520), (280, 460)], ['AV2', Y, (240, 640)], ['OPH', OPP, (200, 90)]],
 [(430, 556), SVB, SVB, (280, 456), (280, 100)]))

E(ex(394, 'Drie slagen: hard, rollbal en tip', 'tech', ['aanval'], V,
 'De trainer staat aan het net in het eigen veld en gooit hoge sets naar positie 4. Aan de overkant staan twee verdedigers.',
 'Drie verschillende aanvallen vanuit dezelfde aanloop: hard met de arm ver naar achteren, een rollbal met gebogen arm en een tip met gestrekte arm.',
 ['De trainer gooit een hoge set naar positie 4.', 'De aanvaller slaat de eerste bal hard diagonaal over het net.', 'De verdediger speelt de bal terug naar de trainer.', 'De trainer gooit opnieuw; nu een rollbal met gebogen arm, daarna een tip met gestrekte arm.'],
 ['Elke slag begint met dezelfde aanloop en armzwaai.', 'Rollbal: de bal met topspin over het blok, net achter de 3-meterlijn.'],
 'Moeilijker: de verdedigers roepen tijdens de slag welke aanval ze zien aankomen. Of: de trainer noemt de slag pas tijdens de aanloop.',
 [['T', TR, (300, 400)], ['AV', Y, (130, 460), (150, 365), (150, 365), (130, 460)], ['AV2', Y, (95, 500)], ['VD1', OPP, (200, 150)], ['VD2', OPP, (395, 150)]],
 [(300, 404), A4B, (395, 155), (300, 404), A4B]))

E(ex(395, 'Polsdraai: lijn of diagonaal na dezelfde aanloop', 'tech', ['aanval'], H,
 'De trainer staat achter in het veld. Een spelverdeler aan het net, een rij aanvallers op 4. Aan de overkant ligt een mat langs de lijn, en een balophaler staat klaar.',
 'Met dezelfde aanloop toch langs de lijn kunnen slaan, door in de lucht de schouder en de pols te draaien.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De spelverdeler zet op naar 4.', 'De aanvaller draait in de lucht zijn pols en slaat langs de lijn naar de mat.', 'De balophaler rolt de bal terug; de volgende bal gaat met dezelfde aanloop diagonaal.'],
 ['De aanloop verraadt niets: altijd van buiten naar binnen.', 'Lijn: de duim van de slaghand draait naar binnen, de bal gaat rechtdoor.'],
 'Moeilijker: een blokker aan de overkant sluit de lijn of de diagonaal, de aanvaller kiest de open kant.',
 [['T', TR, (300, 580)], ['SV', SV, SVP], ['AV', Y, (120, 470), (130, 440), A4P, (150, 380)], ['AV2', Y, (90, 520)], ['M1', W, (165, 120)], ['OPH', OPP, (230, 80)]],
 [(300, 576), SVB, A4B, (165, 122), (300, 330)]))

E(ex(396, 'Het blok gebruiken: sla tegen de buitenste hand', 'tech', ['aanval', 'blok'], TOP,
 'De trainer staat achter in het veld. Een spelverdeler aan het net en een rij aanvallers op 4. Aan de overkant staan twee blokkers tegenover positie 4.',
 'Een aanvaller die het blok niet kan passeren, slaat de bal tegen de buitenste hand van het blok, zodat de bal naar buiten vliegt.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De spelverdeler zet hoog op naar 4.', 'De aanvaller slaat de bal tegen de buitenste hand van het blok, richting de antenne.', 'De bal stuit van de hand naar buiten; lukt dat, dan telt het als punt.'],
 ['Raak de bal iets aan de buitenkant en sla schuin naar de antenne.', 'Een hoge set dicht bij het net maakt het makkelijker.'],
 'Makkelijker: de blokkers staan stil met de handen omhoog. Moeilijker: de blokkers proberen de buitenste hand juist naar binnen te draaien.',
 [['T', TR, (300, 580)], ['SV', SV, SVP], ['AV', Y, (120, 470), (130, 440), A4P, (150, 380)], ['AV2', Y, (90, 520)], ['OB1', OPP, (160, 328)], ['OB2', OPP, (205, 328)]],
 [(300, 576), SVB, A4B, (162, 330), (60, 230)]))

E(ex(397, 'Aanvallen op 2: aanloop van buiten naar binnen', 'tech', ['aanval', 'sideout'], V,
 'De trainer staat achter in het veld. Een spelverdeler aan het net, een rij diagonaalspelers buiten het veld bij positie 2. Aan de overkant staat een balophaler.',
 'De aanvaller op 2 leert zijn aanloop buiten het veld te beginnen en schuin naar binnen te lopen, zodat hij de achterover set voor zijn slagarm krijgt.',
 ['De trainer gooit een pass naar de spelverdeler.', 'De aanvaller start zijn aanloop buiten het veld en loopt schuin naar binnen.', 'De spelverdeler zet achterover naar 2.', 'De aanvaller slaat diagonaal over het net.'],
 ['Start ruim buiten de zijlijn, dan komt de bal voor je slagschouder.', 'Spelverdeler: achterover is net zo hoog als naar voren.'],
 'Moeilijker: een blokker sluit de diagonaal en de aanvaller slaat langs de lijn. Linkshandigen hebben het hier makkelijker: laat ze het voordoen.',
 [['T', TR, (280, 580)], ['SV', SV, SVP], ['DIA', Y, (470, 480), (465, 450), (440, 400), (420, 362)], ['DIA2', Y, (500, 520)], ['OPH', OPP, (200, 90)]],
 [(280, 576), SVB, SVB, (420, 358), (165, 120)]))

# ============================================================ BLOK
E(ex(399, 'Drie boxen: blokken, verdedigen en omschakelen', 'tech', ['blok', 'verdediging', 'transitie'], TOP,
 'Aan de overkant staan drie trainers op een box, op 4, 3 en 2. In het eigen veld een middenblokker, een spelverdeler achterin en een aanvaller op 4.',
 'Een snelle zijwaartse verplaatsing van de middenblokker, gevolgd door verdedigen en meteen omschakelen naar de aanval.',
 ['De middelste trainer roept "links" of "rechts" en de middenblokker verplaatst zich naar die kant.', 'De trainer op die box slaat de bal langs het blok.', 'De spelverdeler verdedigt de bal naar de middenblokker, die van het net af is gelopen.', 'De middenblokker zet op naar de aanvaller op 4, die over het net slaat.'],
 ['Middenblokker: twee snelle passen, dan pas springen.', 'Na de landing meteen omdraaien: de bal komt terug.'],
 'Moeilijker: de trainer kiest tussen een harde bal en een tip achter het blok. Met een stopwatch: hoe snel zijn de handen boven het net?',
 [['T1', TR, (395, 300)], ['T2', TR, (280, 300)], ['T3', TR, (165, 300)], ['BX1', W, (395, 300)], ['BX2', W, (280, 300)], ['BX3', W, (165, 300)],
  ['MID', BL, (280, 355), (180, 355), (220, 390), (280, 420)], ['SV', SV, (400, 560), (330, 520), (240, 480), (300, 520)], ['AV', Y, (130, 470), (130, 470), (140, 420), (150, 365)]],
 [(165, 304), (165, 304), (240, 476), (280, 416), A4B]))

E(ex(400, 'Zacht blok: de bal omhoog laten stuiten', 'tech', ['blok', 'verdediging'], H,
 'De trainer staat aan de overkant op een box bij positie 2. In het eigen veld een blokker op 4, een verdediger achter hem en een spelverdeler aan het net.',
 'Een kleinere blokker tegen een hoge aanvaller: de handen schuin naar achteren zetten, zodat de bal omhoog stuit in het eigen veld en verdedigd kan worden.',
 ['De trainer op de box slaat de bal hoog in de handen van de blokker.', 'De blokker houdt de handen schuin naar achteren, zodat de bal omhoog stuit in het eigen veld.', 'De verdediger achter het blok speelt de bal naar de spelverdeler.', 'De spelverdeler vangt de bal en gooit hem terug naar de trainer.'],
 ['Handen stevig en schuin, niet over het net reiken.', 'Verdediger: blijf laag achter het blok, de bal komt kort.'],
 'Moeilijker: de trainer wisselt af tussen een bal in de handen en een bal langs het blok. Hoger niveau: met een echte aanvaller.',
 [['T', TR, (165, 300)], ['BX', W, (165, 300)], ['BLK', BL, (165, 352)], ['VD', Y, (165, 560), (170, 480), (180, 430), (200, 450)], ['SV', SV, SVP]],
 [(165, 304), (165, 348), (180, 426), SVB, (165, 304)]))

E(ex(401, 'Bal van het eigen blok: verdedigen achter het blok', 'tech', ['verdediging', 'blok'], V,
 'De trainer staat aan de overkant op een box bij positie 3. In het eigen veld staan twee blokkers aan het net, een verdediger erachter en een spelverdeler.',
 'Een bal die van het eigen blok terugkomt is onvoorspelbaar. De verdediger leert laag achter het blok te staan en zo''n bal toch hoog te spelen.',
 ['De trainer op de box slaat de bal in de handen van het blok.', 'De bal stuit van het blok terug in het eigen veld; de verdediger achter het blok speelt hem omhoog.', 'De spelverdeler komt onder de bal en vangt hem boven het voorhoofd, zoals bij een set.', 'De spelverdeler gooit de bal daarna terug naar de trainer.'],
 ['Verdediger: laag, handen voor je, en reageer pas als de bal van het blok komt.', 'Blokkers: na de landing meteen omdraaien en meehelpen.'],
 'Moeilijker: de trainer slaat soms over het blok heen in plaats van erin. Makkelijker: de trainer gooit de bal tegen de blokhanden.',
 [['T', TR, (280, 300)], ['BX', W, (280, 300)], ['BL1', BL, (250, 352)], ['BL2', BL, (310, 352)], ['VD', Y, (280, 520), (280, 480), (280, 470), (280, 520)], ['SV', SV, (390, 400)]],
 [(280, 304), (282, 348), (280, 466), (388, 396), (280, 304)]))

# ============================================================ SERVICE
E(ex(402, 'Service laag langs de zijlijn', 'tech', ['service'], V,
 'Twee ploegen serveren vanaf de eigen achterlijn, een links en een rechts. Aan de overkant ligt langs elke zijlijn een doelzone, en een raper staat klaar.',
 'Een vlakke, harde service die laag over het net gaat, lager dan de antennes, en langs de zijlijn landt.',
 ['De eerste serveerder van de linker ploeg serveert vlak over het net, lager dan de antennes.', 'De bal moet in de doelzone langs de zijlijn landen; de raper haalt hem op.', 'De raper bij de doelzone gooit de bal terug naar de rechter ploeg.', 'De serveerder van de rechter ploeg serveert langs de andere zijlijn; welke ploeg heeft als eerste vijf goede services?'],
 ['Raak de bal in het midden met een stevige hand, zonder door te slaan.', 'Kies je richting voor je opgooit.'],
 'Moeilijker: de doelzone wordt smaller, of een service boven de antennes telt niet. Makkelijker: alleen in de goede helft serveren.',
 [['SR1', Y, (150, 660)], ['SR1B', Y, (110, 668)], ['SR2', Y, (410, 660)], ['SR2B', Y, (450, 668)], ['ZN1', W, (135, 150)], ['ZN2', W, (425, 150)], ['RP', OPP, (100, 115)]],
 [(150, 656), (135, 150), (105, 122), (410, 656), (425, 150)]))

E(ex(403, 'Receptie-ranglijst: serveerder tegen passer', 'tech', ['service', 'sideout'], V,
 'Het veld is in de lengte in twee helften verdeeld. Elke helft is een veld op de ranglijst. Op elke helft serveert een serveerder van de overkant op een passer. Bij het net staat een vanger.',
 'Nauwkeurig passen tegen een serveerder die echt wil scoren. Wie wint, stijgt op de ranglijst van velden; wie verliest, zakt.',
 ['De serveerder aan de overkant serveert op de passer van zijn helft.', 'De passer passt de bal naar de vanger bij het net.', 'De vanger vangt de bal en rolt hem terug onder het net naar de serveerder.', 'Na acht services vergelijken passer en serveerder hun punten: wint de passer, dan schuift hij een veld op.'],
 ['Passer: lees de serveerder al tijdens de opgooi.', 'Serveerder: kies een plek tussen twee spelers of diep.'],
 'Puntentelling: een perfecte pass 2, een bruikbare pass 1, een ace voor de serveerder 2, een servicefout 1 voor de passer.',
 [['SR', OPP, (165, 20)], ['SR2', OPP, (395, 20)], ['PS', Y, (165, 560)], ['PS2', Y, (395, 560)], ['VG', Y, (280, 395)]],
 [(165, 24), (165, 556), (280, 392), (165, 28), (165, 28)]))

E(ex(404, 'Diepe float: heen en weer serveren', 'tech', ['service'], A,
 'Tweetallen met een bal. De een staat achter de eigen achterlijn, de ander achter de achterlijn aan de overkant.',
 'Een float die diep en zuiver landt, binnen een meter van de achterlijn. Eerst zonder sprong, daarna als sprongfloat.',
 ['De speler aan de eigen kant serveert een float over het net, diep naar de achterlijn.', 'Zijn partner vangt de bal net achter de achterlijn.', 'Hij serveert terug, ook zo diep mogelijk.', 'De speler vangt en serveert opnieuw; na tien ballen met een sprongfloat.'],
 ['Raak de bal kort en hard in het midden, de bal mag niet draaien.', 'Opgooi laag en recht voor de slagschouder.'],
 'Wedstrijdje: welk tweetal heeft als eerste tien services binnen een meter van de achterlijn? Moeilijker: om en om naar links en naar rechts.',
 [['SA', Y, (250, 660)], ['SB', Y, (310, 20)]],
 [(250, 656), (308, 44), (310, 24), (252, 636), (250, 656)]))

E(ex(405, 'Opgooi eerst: sprongservice in stappen', 'tech', ['service'], TOP,
 'Een serveerder staat ruim achter de achterlijn. Voor hem, net binnen het veld, ligt een mat. Aan de overkant staat een balophaler.',
 'De opgooi apart oefenen, want een slechte opgooi verpest de sprongservice. Pas daarna de hele service met aanloop en afzet.',
 ['De serveerder gooit de bal op met zijn slaghand, hoog en een meter voor zich, en laat hem vallen.', 'Valt de bal op de mat, dan was de opgooi goed; hij haalt de bal op.', 'Nu de hele service: aanloop rechts-links-rechts en afzetten met twee voeten.', 'Hij slaat de bal op het hoogste punt over het net naar de overkant.'],
 ['Opgooi hoog, recht en iets voor het lichaam.', 'Snelle armzwaai als een zweep, de pols klapt mee voor topspin.'],
 'Makkelijker: vijf keer alleen de opgooi, dan pas een service. Moeilijker: om en om op twee zones serveren.',
 [['SR', Y, (300, 665), (300, 665), (300, 640), (300, 640)], ['M1', W, (300, 610)], ['OPH', OPP, (250, 90)]],
 [(300, 661), (300, 612), (300, 636), (300, 636), (250, 120)]))

E(ex(406, 'Serveren en meteen het veld in', 'tech', ['service', 'verdediging'], V,
 'Een serveerder achter de eigen achterlijn. Aan de overkant een passer, en de trainer op een box bij het net.',
 'Na de service niet blijven kijken, maar meteen het veld in lopen naar de eigen verdedigingsplek, want de bal kan snel terugkomen.',
 ['De serveerder serveert over het net op de passer aan de overkant.', 'De passer vangt de bal en gooit hem naar de trainer op de box.', 'De serveerder is meteen het veld in gelopen naar zijn plek op 1; de trainer slaat op hem.', 'De serveerder verdedigt de bal hoog naar het midden van het veld.'],
 ['Na de service drie snelle passen het veld in, dan stilstaan.', 'Kijk naar de trainer, niet naar je eigen service.'],
 'Moeilijker: de trainer slaat meteen na de pass, zonder te wachten. Makkelijker: de trainer gooit in plaats van slaat.',
 [['SR', Y, (395, 660), (395, 640), (395, 580), (395, 560)], ['OPS', OPP, (280, 120)], ['T', TR, (280, 300)], ['BX', W, (280, 300)]],
 [(395, 656), (280, 124), (280, 304), (395, 556), (320, 420)]))

E(ex(407, 'Lees de schouders van de serveerder', 'tech', ['service', 'sideout'], V,
 'Een serveerder achter de achterlijn aan de overkant. In het eigen veld twee passers en een spelverdeler aan het net.',
 'De passers leren al tijdens de opgooi te zien waar de service heen gaat: naar welke kant wijzen de schouders van de serveerder?',
 ['De serveerder aan de overkant draait zijn schouders en serveert naar links of rechts.', 'De passers roepen al tijdens de opgooi welke kant; de passer in die richting passt naar de spelverdeler.', 'De spelverdeler vangt de bal en rolt hem terug onder het net naar de serveerder.', 'De serveerder kiest een nieuwe kant en de passers lezen opnieuw.'],
 ['Kijk naar de schouders en de heup, niet naar de bal.', 'Wie het eerst roept, heeft de meeste tijd.'],
 'Moeilijker: de serveerder probeert de passers te misleiden. Wie roept het vaakst goed?',
 [['SR', OPP, (280, 20)], ['PS1', Y, (200, 560)], ['PS2', Y, (360, 560)], ['SV', SV, SVP]],
 [(280, 24), (200, 556), SVB, (280, 28), (280, 28)]))

E(ex(408, 'Korte service voor de 3-meterlijn', 'tech', ['service'], V,
 'Serveerders achter de eigen achterlijn. Aan de overkant ligt een doelzone net voor de 3-meterlijn en staat een passer achterin.',
 'Een korte service die net over het net valt, zodat de passer naar voren moet. Afwisselen met een lange service maakt het voor de passer lastig.',
 ['De serveerder serveert kort, net over het net in de doelzone voor de 3-meterlijn.', 'De passer aan de overkant komt naar voren en vangt de bal.', 'Hij rolt de bal terug onder het net naar de serveerders.', 'De volgende serveerder serveert een lange bal naar de achterlijn; kort en lang wisselen elkaar af.'],
 ['Kort: zachter raken, maar met dezelfde opgooi als een lange service.', 'Kijk naar de passer: staat hij diep, serveer dan kort.'],
 'Moeilijker: de passer mag de korte bal echt passen en scoort een punt bij een goede pass.',
 [['SR', Y, (300, 660)], ['SR2', Y, (345, 668)], ['ZN', W, (280, 255)], ['PS', OPP, (280, 130), (280, 200), (280, 240), (280, 130)]],
 [(300, 656), (280, 255), (282, 240), (345, 664), (300, 60)]))

# ============================================================ PASS EN ONTVANGST
E(ex(409, 'Stop voor je passt: drie pionnen', 'tech', ['service'], A,
 'Achter in het veld staan drie pionnen. De trainer staat in het veld bij het net, een spelverdeler aan het net. De passer begint in het midden.',
 'Eerst verplaatsen, dan stilstaan, dan pas passen. Wie nog beweegt als hij de bal raakt, passt onzuiver.',
 ['De trainer wijst een pion aan en gooit de bal naar die plek.', 'De passer verplaatst zich, staat stil naast de pion en passt naar de spelverdeler.', 'De spelverdeler gooit de bal terug naar de trainer.', 'De trainer gooit meteen naar een volgende pion.'],
 ['Kleine shufflepassen voor de laatste correctie.', 'Hoofd stil, gewicht op de voorvoeten.'],
 'Moeilijker: de trainer wijst pas aan als hij al gooit. Makkelijker: de passer vangt de bal na het stilstaan.',
 [['T', TR, (280, 420)], ['SV', SV, SVP], ['PS', Y, (280, 560), (205, 560), (205, 560), (355, 560)], ['PN1', W, (190, 575)], ['PN2', W, (280, 610)], ['PN3', W, (370, 575)]],
 [(280, 424), (205, 556), SVB, (280, 424), (355, 556)]))

E(ex(410, 'Vrije bal bovenhands passen', 'tech', ['transitie', 'sideout'], A,
 'De trainer staat aan de overkant met een kar ballen. In het eigen veld een passer, een spelverdeler aan het net en een aanvaller op 4.',
 'Een hoge vrije bal bovenhands passen: preciezer dan onderhands, en de spelverdeler krijgt een rustige bal.',
 ['De trainer gooit een hoge vrije bal over het net.', 'De passer staat al onder de bal en speelt hem bovenhands, hoog naar de spelverdeler.', 'De spelverdeler zet op naar 4.', 'De aanvaller vangt de bal en gooit hem terug over het net naar de trainer.'],
 ['Op tijd onder de bal, voorhoofd naar de spelverdeler.', 'Een vrije bal hoog spelen, niet snel: dat geeft tijd.'],
 'Moeilijker: de aanvaller slaat de bal in plaats van vangt. Makkelijker: de trainer gooit de bal recht op de passer.',
 [['T', TR, (280, 200)], ['KAR', W, (330, 170)], ['PS', Y, (280, 560)], ['SV', SV, SVP], ['AV', Y, (150, 365)]],
 [(280, 204), (280, 556), SVB, A4B, (280, 204)]))

E(ex(411, 'Passen vanaf 1 en 5: schouders naar de spelverdeler', 'tech', ['service', 'sideout'], V,
 'Een serveerder aan de overkant. In het eigen veld een passer op 5, een passer op 1 en een spelverdeler aan het net.',
 'Vanaf de zijkant van het veld de pass toch naar de spelverdeler krijgen, door de schouders te draaien en het platform schuin te houden.',
 ['De serveerder serveert naar de passer op 5.', 'De passer draait zijn schouders richting de spelverdeler en passt met een schuin platform.', 'De spelverdeler vangt de bal en rolt hem onder het net terug naar de serveerder.', 'De volgende service gaat naar de passer op 1.'],
 ['Draai de schouders, niet alleen de armen.', 'Het platform wijst naar de plek waar de bal heen moet.'],
 'Moeilijker: de serveerder kiest zelf tussen 5 en 1, de passers roepen wie hem neemt. Tel perfecte passen per tien services.',
 [['SR', OPP, (280, 20)], ['PS5', Y, (165, 580)], ['PS1', Y, (395, 580)], ['SV', SV, SVP]],
 [(280, 24), (165, 576), SVB, (280, 28), (395, 576)]))

E(ex(412, 'Passen vanaf de knieen: armen stil', 'tech', ['service'], A,
 'Tweetallen met een bal. De een zit op zijn knieen, de ander staat een paar meter verder en gooit aan.',
 'Voelen dat de armen bij de pass bijna niet bewegen. Op de knieen kun je geen armzwaai maken, dus leer je het platform stil te houden.',
 ['De partner gooit de bal op het platform van de geknielde speler.', 'De geknielde speler speelt de bal zonder armzwaai terug.', 'De partner gooit opnieuw, nu iets hoger.', 'Na tien ballen staat de speler op en passt hij met dezelfde stille armen staand terug.'],
 ['Armen gestrekt, duimen naast elkaar.', 'Staand komt de kracht uit de benen, niet uit de armen.'],
 'Moeilijker: de partner gooit iets opzij, de geknielde speler draait alleen het platform. Daarna staand met een stap.',
 [['KN1', Y, (230, 560)], ['GO1', Y, (230, 440)], ['KN2', Y, (360, 560)], ['GO2', Y, (360, 440)]],
 [(230, 444), (230, 556), (230, 444), (230, 556), (230, 444)]))

E(ex(413, 'Balcontrole aan het net in tweetallen', 'tech', ['verdediging'], A,
 'Tweetallen, de een aan de eigen kant en de ander aan de overkant, allebei dicht bij het net. Elk tweetal heeft een bal.',
 'De bal controleren in lastige situaties: onder het net door, over het net en uit het net. Praten en vechten om de bal van de grond te houden.',
 ['De speler aan de eigen kant speelt de bal onder het net door naar zijn partner.', 'De partner speelt hem over het net terug.', 'De speler speelt de bal in het net.', 'Hij speelt de bal uit het net onderhands over het net naar zijn partner.'],
 ['Bij een bal uit het net: laag onder de bal, een kwart draai naar het net.', 'Roep wat je gaat doen: "onder", "over", "net".'],
 'Opbouw: eerst alleen onder het net, dan over, dan om en om. Moeilijker: de bal moet na het net onder het net door naar de partner.',
 [['NA1', Y, (250, 385)], ['NB1', OPP, (250, 290)], ['NA2', Y, (390, 385)], ['NB2', OPP, (390, 290)]],
 [(250, 389), (250, 294), (250, 389), (250, 352), (250, 294)]))

E(ex(414, 'Diagonaal verdedigen op 5: houd de bal in het veld', 'tech', ['verdediging'], V,
 'De trainer staat aan de overkant op een box op hun positie 4. In het eigen veld een verdediger op 5, een spelverdeler aan het net en een vanger op 4.',
 'Een harde diagonale aanval verdedigen met het platform schuin naar binnen, zodat de bal in het eigen veld blijft en niet over de zijlijn vliegt.',
 ['De trainer op de box slaat diagonaal over het net naar de verdediger op 5.', 'De verdediger houdt zijn platform schuin naar binnen en speelt de bal naar binnen, naar de spelverdeler aan het net.', 'De spelverdeler zet op naar 4.', 'De vanger gooit de bal terug naar de trainer.'],
 ['Buitenste schouder laag, platform naar het midden.', 'Sta met de buitenste voet iets voor, dan wijst je lichaam al naar binnen.'],
 'Moeilijker: de trainer kiest tussen diagonaal en een bal over het blok naar 1. Met een blokker: de verdediger staat naast het blok.',
 [['T', TR, (395, 300)], ['BX', W, (395, 300)], ['VD', Y, (165, 560)], ['SV', SV, SVP], ['VG', Y, (150, 365)]],
 [(395, 304), (165, 556), SVB, A4B, (395, 304)]))
