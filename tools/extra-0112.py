# 01-12-2026: oefeningen uit de coachbronnen (thread "Verwerk Nevobo- en internationale coachbronnen"), n601-n613.
# Eigen woorden. Ideeen uit: USA Volleyball lesplannen (mens als net, samen tellen over het net, pas scoren na drie keer
# over, muurbal, pancake, zitvolleybal), FIVB Coaches Manual Level I (service-evaluatie 3-2-1), Nevobo handleiding
# technisch beleid (C/B-jeugd: 6-6 met doorkomende spelverdeler vanaf rechtsachter, verdediging 3-2-1) en het idee
# achter VolleyVeilig (blessurepreventie in de warming-up: enkel, knie, schouder, romp). De VolleyVeilig-oefeningen zelf
# zijn niet overgenomen (die staan achter een inlog in de gratis app).
# Wordt ingelezen door senioren-bron.py (na extra-verdub6.py), zelfde ex(...)-formaat.
NIEUW_0112 = []
C = NIEUW_0112.append
NB12 = [(560, 690)] * 5   # geen bal in de tekening

# ------------------------------------------------------------ 601 mens als net
C(ex(601, 'Mens als net: 2 tegen 2 over een speler', 'wu', ['warming', 'inspelen'], A,
 'Groepjes van vijf: twee tegen twee, en de vijfde speler is het net. Hij staat op de middenlijn met beide armen omhoog. '
 'Speel dwars op een halve veldhelft (met meer groepjes naast elkaar) of op een stuk zaal zonder net. Elk team speelt de bal minstens twee keer voordat hij over het "net" gaat. '
 'Het net mag niet springen, maar mag wel zijwaarts schuiven en met de handen een bal wegtikken. Het team dat de rally verliest (bal op de grond, bal tegen het net, bal uit) wordt het nieuwe net; het net sluit aan bij het andere team.',
 'Opwarmen met veel balcontact, hoog en gecontroleerd spelen en bewust kiezen waar je de bal over het net speelt.',
 ['A1 passt de bal hoog naar teamgenoot A2.',
  'A2 speelt de bal hoog over de net-speler N naar de overkant; N schuift mee en probeert hem weg te tikken.',
  'B1 speelt de bal hoog naar B2.',
  'B2 speelt over N terug. Raakt de bal N of de grond, dan wordt dat team het net.'],
 ['Speel hoog genoeg over de armen van het net, maar niet uit.', 'Het net speelt eerlijk: armen omhoog, niet springen.'],
 'Moeilijker: het net mag één stap springen of er staan twee spelers als net. Makkelijker: de bal mag één keer gevangen worden.',
 [['A1', Y, (230, 470), (230, 465), (240, 470), (230, 470)], ['A2', Y, (330, 420), (325, 420), (330, 425), (330, 420)],
  ['N', W, (280, 340), (300, 340), (260, 340), (285, 340)],
  ['B1', OPP, (330, 220), (330, 215), (325, 220), (330, 220)], ['B2', OPP, (230, 270), (235, 270), (230, 265), (230, 270)]],
 [(230, 455), (330, 405), (330, 205), (230, 255), (240, 455)], mn=10, need=5))

# ------------------------------------------------------------ 602 samen over het net tellen
C(ex(602, 'Samen tellen: drie keer raken en over het net', 'insp', ['inspelen', 'sideout'], A,
 'Drie tegen drie in een half veld (dwars of tot de 3-meterlijn). Beide teams werken samen: elke bal moet aan elke kant drie keer geraakt worden, door drie verschillende spelers, voordat hij over het net gaat. '
 'Elke bal die zo over het net gaat is één punt voor beide teams samen. Valt de bal, gaat hij met één of twee aanrakingen over of is hij uit, dan begint de telling weer bij 0. '
 'Na vijf minuten: welk groepje heeft het hoogste record? Schrijf het op het bord.',
 'Inspelen met de echte volgorde van het spel (pass, set, over het net) en samen verantwoordelijk zijn voor een goede bal.',
 ['A1 passt de bal naar A2 op de spelverdelerplek.',
  'A2 set de bal hoog naar A3.',
  'A3 speelt de bal gecontroleerd over het net naar B1 (geen harde aanval).',
  'B1 passt naar B2: de telling staat op 1 en aan de overkant gaat het zo verder.'],
 ['Speel de derde bal zo dat de overkant hem goed kan passen.', 'Roep "ik" voordat je de bal speelt.'],
 'Moeilijker: de derde bal moet uit een sprong over het net, of alleen onderhands passen. Makkelijker: de eerste bal mag gevangen en gegooid worden.',
 [['A1', Y, (200, 520), (200, 520), (205, 515), (200, 520)], ['A2', Y, (300, 400), (300, 395), (300, 400), (300, 400)],
  ['A3', Y, (200, 420), (200, 420), (195, 405), (200, 420)],
  ['B1', OPP, (350, 170), (350, 170), (350, 170), (345, 175)], ['B2', OPP, (260, 285), (260, 285), (260, 285), (260, 290)],
  ['B3', OPP, (360, 260), (360, 260), (360, 260), (360, 260)]],
 [(200, 505), (300, 380), (195, 390), (350, 160), (260, 275)], mn=10, need=6))

# ------------------------------------------------------------ 603 pas scoren na drie keer over
C(ex(603, 'Opbouwen en dan pas scoren: na drie keer over', 'spel', ['aanval', 'transitie'], A,
 'Vier tegen vier in het hele veld of een veld van 9 bij 6 meter. De rally begint met een bovenhandse worp over het net. '
 'De eerste drie keer dat de bal over het net gaat, spelen beide teams samen: pass, set en een gecontroleerde bal over het net. Vanaf de vierde keer mag het team op de derde aanraking aanvallen, en dan wordt de rally gewoon uitgespeeld. Het team dat de rally wint, krijgt het punt. '
 'Gaat de bal in de opbouw fout, dan begint dezelfde rally opnieuw. Na 5 minuten wisselen de teams van veld; later speel je gewone punten.',
 'Spelen met de volgorde pass, set, aanval, eerst onder controle en dan met een echte keuze om te scoren.',
 ['A1 opent met een hoge bovenhandse worp naar B1.',
  'B1 passt de bal naar spelverdeler B2.',
  'B2 set hoog naar B3 aan de buitenkant.',
  'B3 valt aan, maar alleen als de bal al drie keer over het net is geweest; anders speelt hij hem gecontroleerd over.'],
 ['Tel hardop mee: "één, twee, drie, aanvallen!"', 'In de opbouw: maak het de overkant makkelijk. Daarna: maak het ze moeilijk.'],
 'Moeilijker: aanvallen mag al na twee keer over, of alleen uit een sprong. Makkelijker: drie tegen drie, en de opbouw mag met vangen en gooien.',
 [['A1', Y, (250, 560), (250, 560), (250, 560), (250, 540)], ['A2', Y, (180, 420), (180, 420), (180, 430), (185, 470)],
  ['A3', Y, (380, 430), (380, 430), (380, 430), (380, 470)], ['A4', Y, (330, 560), (330, 560), (330, 560), (320, 540)],
  ['B1', OPP, (330, 140), (330, 140), (330, 140), (330, 150)], ['B2', OPP, (230, 300), (230, 300), (230, 300), (230, 305)],
  ['B3', OPP, (400, 250), (400, 250), (410, 300), (405, 320)], ['B4', OPP, (180, 160), (180, 160), (180, 160), (190, 170)]],
 [(250, 545), (330, 125), (230, 290), (400, 320), (200, 520)], mn=20, need=8))

# ------------------------------------------------------------ 604 muurbal
C(ex(604, 'Muurbal: pass, set en smash tegen de muur', 'tech', ['aanval', 'verdediging'], A,
 'Tweetallen met één bal voor de muur achter de achterlijn. Plak een tapelijn op de muur op ongeveer 2 meter hoogte. '
 'Speler A passt de bal onderarms naar zichzelf, set hem bovenhands naar zichzelf en slaat hem dan gecontroleerd tegen de muur, boven de tapelijn. De bal stuit van de muur terug: speler B verdedigt hem naar zichzelf, set en slaat hem weer tegen de muur. Zo wisselen ze steeds af. '
 'Tel per tweetal de langste reeks zonder dat de bal de grond raakt of onder de lijn tegen de muur komt.',
 'Veel herhalingen van verdedigen, setten en slaan in de echte volgorde, met weinig wachttijd.',
 ['A passt de bal onderarms omhoog naar zichzelf.',
  'A set de bal bovenhands naar zichzelf.',
  'A slaat de bal tegen de muur, boven de tapelijn.',
  'De bal stuit terug naar B, die hem verdedigt en de reeks voortzet.'],
 ['Sla met een losse, snelle arm, maar zo dat je partner de bal kan verdedigen.', 'Verdedigen: laag staan en de bal omhoog spelen, niet terug tegen de muur.'],
 'Moeilijker: alles met één aanraking minder (verdedigen en meteen slaan) of verder van de muur. Makkelijker: de bal mag na de muur één keer stuiten.',
 [['A', Y, (250, 560), (250, 560), (250, 560), (255, 565)], ['B', Y, (320, 575), (320, 575), (320, 575), (325, 560)],
  ['C', Y, (150, 560), (150, 560), (150, 560), (150, 560)], ['D', Y, (420, 575), (420, 575), (420, 575), (420, 575)]],
 [(250, 545), (250, 505), (255, 672), (320, 548), (320, 548)], mn=20, need=2))

# ------------------------------------------------------------ 605 pancake in tweetallen
C(ex(605, 'Pancake in tweetallen', 'tech', ['verdediging'], A,
 'Tweetallen op de eigen veldhelft. A staat met een bal, met de rug naar het net. B zit laag op de knieën, een meter of twee voor A. '
 'A houdt de bal boven zijn hoofd en laat hem vallen, net buiten bereik van B. B duikt naar voren, legt de hand plat op de vloer, met de rug van de hand naar boven, precies waar de bal valt. De bal stuit van de handrug omhoog en B of A vangt hem. '
 'Tien keer met de linkerhand, tien keer met de rechterhand, dan wisselen. Begin op de knieën, later vanuit de klaarhouding.',
 'De noodtechniek leren voor een bal die te laag en te ver weg is om nog met twee armen te spelen.',
 ['A laat de bal van boven zijn hoofd vallen, een stukje voor B.',
  'B schuift laag naar voren en legt zijn hand plat op de vloer waar de bal landt; de bal stuit omhoog.',
  'A vangt de bal en gaat weer klaarstaan; B staat snel op.',
  'Na tien ballen per hand wisselen A en B van rol.'],
 ['Hand plat en stevig op de vloer, vingers gespreid, en kijk de bal op de hand.', 'Land op je borst en buik, niet op je ellebogen of knieën.'],
 'Moeilijker: start vanuit de klaarhouding en A gooit de bal schuin weg. Makkelijker: A laat de bal heel dicht bij B vallen.',
 [['A', Y, (250, 420), (250, 420), (250, 425), (250, 420)], ['B', Y, (250, 520), (250, 470), (250, 500), (250, 520)],
  ['C', Y, (360, 420), (360, 420), (360, 420), (360, 420)], ['D', Y, (360, 520), (360, 520), (360, 520), (360, 520)]],
 [(250, 400), (250, 460), (250, 430), (250, 400), (250, 400)], mn=20, need=2))

# ------------------------------------------------------------ 606 service 3-2-1
C(ex(606, 'Service 3-2-1: punten voor een lastige service', 'tech', ['service'], A,
 'Twee of drie serveerders achter de eigen achterlijn met een ballenkar. Aan de overkant staan twee of drie passers in een passlijn en een spelverdeler aan het net. '
 'Elke service krijgt punten: een ace of een bal die de passers niet kunnen spelen is 3 punten, een vrije bal over het net terug is 2 punten, een pass buiten de aanvalszone (de spelverdeler moet ver lopen of onderhands spelen) is 1 punt. Een goede pass of een servicefout is 0 punten. '
 'Na 10 services per serveerder deel je de punten door het aantal services: wie heeft het hoogste gemiddelde? Daarna wisselen serveerders en passers.',
 'Serveren met een doel: niet alleen erin, maar de passers echt onder druk zetten, en meten hoe goed je service is.',
 ['S1 serveert diep op passer P1.',
  'P1 passt naar de spelverdeler. Komt de pass in de aanvalszone, dan is dat 0 punten; buiten de zone 1 punt.',
  'De spelverdeler rolt de bal onder het net door terug naar S2.',
  'S2 serveert in de hoek tussen twee passers: niemand neemt hem, een ace, dus 3 punten.'],
 ['Kies voor elke service een doel: een zone, een naad tussen twee passers of de zwakste passer.', 'Liever een lastige service met een klein risico dan een veilige makkelijke bal.'],
 'Moeilijker: alleen 2 en 3 punten tellen. Makkelijker: een service die erin is telt ook als 1 punt.',
 [['S1', Y, (395, 660), (395, 660), (395, 660), (395, 660)], ['S2', Y, (165, 660), (165, 660), (165, 660), (165, 650)],
  ['KAR', W, (480, 620)],
  ['P1', OPP, (165, 120), (165, 115), (165, 120), (165, 120)], ['P2', OPP, (280, 110), (280, 110), (280, 110), (300, 120)],
  ['P3', OPP, (395, 120), (395, 120), (395, 120), (395, 120)], ['OSV', OPP, (225, 305), (225, 300), (225, 305), (225, 305)]],
 [(395, 645), (165, 105), (225, 290), (165, 645), (340, 105)], mn=20, need=5))

# ------------------------------------------------------------ 607 zitvolleybal 3 tegen 3
C(ex(607, 'Zitvolleybal 3 tegen 3', 'eind', ['warming', 'transitie'], A,
 'Drie tegen drie, alle spelers zitten op de vloer. Laat het net zakken tot ongeveer 1,15 meter en speel in een klein veld (bijvoorbeeld tot de 3-meterlijn en een paar meter breed). '
 'Je verplaatst je zittend met je handen en voeten; je billen moeten bij het spelen van de bal de grond raken. Er wordt gewone volleybal gespeeld met drie aanrakingen, en de service mag zittend onderhands of bovenhands. '
 'Speel korte sets tot 15 punten en wissel daarna van tegenstander.',
 'Een leuke, intensieve afsluiter die vraagt om snel lezen en samenspelen, en die laat zien hoe aangepast volleybal (zitvolleybal) werkt.',
 ['A1 passt de bal zittend naar A2.',
  'A2 set de bal naar A3.',
  'A3 speelt of slaat de bal zittend over het lage net.',
  'B1 verdedigt de bal naar B2 en het team speelt de rally uit.'],
 ['Zit met één been gebogen voor je en één naar achteren: zo kun je alle kanten op schuiven.', 'Billen aan de grond bij elk balcontact.'],
 'Makkelijker: met een lichtere bal (beachbal of soft volleybal). Moeilijker: een groter veld of vier tegen vier.',
 [['A1', Y, (240, 470), (240, 470), (240, 470), (240, 470)], ['A2', Y, (300, 380), (300, 380), (300, 380), (300, 380)],
  ['A3', Y, (200, 400), (200, 400), (210, 380), (200, 400)],
  ['B1', OPP, (320, 220), (320, 220), (320, 220), (310, 230)], ['B2', OPP, (250, 300), (250, 300), (250, 300), (250, 300)],
  ['B3', OPP, (360, 300), (360, 300), (360, 300), (360, 300)]],
 [(240, 458), (300, 368), (210, 368), (315, 230), (250, 290)], mn=10, need=6))

# ------------------------------------------------------------ 608 6-6 met doorkomende spelverdeler en 3-2-1
C(ex(608, '6 tegen 6 met doorkomende spelverdeler en verdediging 3-2-1', 'zes', ['sideout', 'verdediging'], A,
 'Opstap naar het 5-1 systeem, voor C- en B-jeugd. Zes tegen zes; de speler die op rechtsachter staat is de spelverdeler en komt na de service door naar het net, tussen positie 2 en 3. '
 'Iedere speler komt zo door het draaien een keer als spelverdeler aan de beurt en iedereen valt aan op de plek waar hij staat. '
 'Verdedigen doe je in 3-2-1: drie spelers aan het net (blok of klaar voor de tip), twee achter de 3-meterlijn aan de zijkanten en één diep op positie 6. Na zes rotaties wisselen de teams van veld.',
 'Leren spelen met een vaste spelverdeler vanuit het achterveld en een duidelijke verdedigingsopstelling: de stap tussen spelverdeler in het midden en het 5-1 systeem.',
 ['De overkant serveert. Op het moment van de service loopt de spelverdeler (rechtsachter) naar het net.',
  'De passer op positie 6 passt de bal naar de spelverdeler aan het net.',
  'De spelverdeler set de bal hoog naar de buitenaanvaller op positie 4.',
  'Positie 4 valt aan; daarna gaat iedereen naar de plek van de 3-2-1-verdediging.'],
 ['Spelverdeler: pas lopen als de bal geserveerd is, niet eerder (opstellingsfout).', 'Na je aanval meteen terug naar je verdedigingsplek: drie voor, twee midden, één diep.'],
 'Makkelijker: de trainer gooit de eerste bal in in plaats van een service. Moeilijker: de spelverdeler mag ook op positie 2 of achterover setten.',
 [['SV', SV, (395, 580), (360, 470), (335, 375), (335, 375)], ['P6', Y, (280, 585), (280, 570), (280, 570), (280, 560)],
  ['P5', Y, (165, 580), (165, 575), (165, 575), (165, 540)], ['P4', Y, (165, 400), (130, 470), (140, 410), (150, 360)],
  ['P3', Y, (280, 390), (280, 400), (280, 380), (280, 360)], ['P2', Y, (395, 390), (410, 420), (420, 400), (395, 370)],
  ['OS', OPP, (165, 20)], ['O2', OPP, (165, 290)], ['O3', OPP, (280, 290)], ['O4', OPP, (395, 290)],
  ['O6', OPP, (280, 120)], ['O5', OPP, (395, 120)]],
 [(165, 20), (280, 555), (335, 360), (150, 345), (300, 160)], mn=20))

# ------------------------------------------------------------ 609-613 blessurepreventie (idee van VolleyVeilig)
C(ex(609, 'Blessurepreventie enkel: op één been overgooien', 'wu', ['warming'], A,
 'Tweetallen op drie meter afstand met één bal. Beide spelers staan op één been, met de knie licht gebogen. '
 'Ze gooien de bal met twee handen naar elkaar: eerst recht op de borst, dan iets naast het lichaam, zodat je moet reiken zonder je andere voet neer te zetten. '
 'Na tien worpen wissel je van been. Twee rondes per been.',
 'De enkel stabieler maken: de spieren rond de enkel leren snel bijsturen. Volleyballers zwikken vaak bij het landen.',
 ['A gooit de bal naar B; beiden staan op het linkerbeen.',
  'B vangt de bal boven het hoofd, blijft stilstaan en gooit hem terug.',
  'A gooit de bal iets naast B; B reikt opzij zonder de andere voet neer te zetten.',
  'Na tien worpen wisselen beiden van been.'],
 ['Knie boven de tenen, niet naar binnen laten zakken.', 'Kijk de bal aan, niet naar de grond.'],
 'Moeilijker: op een opgevouwen mat staan, of na het vangen een kleine sprong op hetzelfde been. Makkelijker: één hand tegen de muur.',
 [['A', Y, (230, 430), (230, 430), (230, 430), (230, 430)], ['B', Y, (230, 530), (230, 530), (215, 530), (230, 530)],
  ['C', Y, (340, 430), (340, 430), (340, 430), (340, 430)], ['D', Y, (340, 530), (340, 530), (340, 530), (340, 530)]],
 [(230, 420), (230, 515), (230, 420), (210, 518), (210, 518)], mn=10, need=2))

C(ex(610, 'Blessurepreventie knie: hamstrings in tweetallen', 'wu', ['warming'], A,
 'Tweetallen zonder bal. A zit op de knieën op een mat of zachte ondergrond met de romp rechtop. B zit achter A en houdt de enkels van A stevig op de grond. '
 'A laat zich met een rechte lijn van knie tot hoofd heel langzaam voorover zakken, zo ver als hij kan. Lukt het niet meer, dan vangt hij zich op met de handen en duwt zich weer omhoog. '
 'Begin met 3 tot 5 herhalingen en bouw over de weken op. Daarna wisselen.',
 'Sterkere hamstrings beschermen de knie bij het landen en afremmen. Deze oefening is een van de best onderzochte manieren om blessures te voorkomen.',
 ['A zit rechtop op zijn knieën; B houdt de enkels vast.',
  'A zakt langzaam voorover, heupen gestrekt, en remt zo lang mogelijk af.',
  'A vangt zich op met de handen en duwt zich terug omhoog.',
  'Na 3 tot 5 herhalingen wisselen A en B.'],
 ['Langzaam zakken is het belangrijkste deel: tel tot vijf.', 'Niet doorbuigen in de heup: knie, heup en schouder in één lijn.'],
 'Makkelijker: minder ver zakken. Moeilijker: langzamer zakken of meer herhalingen (alleen na een paar weken opbouw).',
 [['A', Y, (230, 450), (230, 485), (230, 500), (230, 450)], ['B', Y, (230, 410), (230, 410), (230, 410), (230, 410)],
  ['C', Y, (340, 450), (340, 485), (340, 500), (340, 450)], ['D', Y, (340, 410), (340, 410), (340, 410), (340, 410)]],
 NB12, mn=10, need=2))

C(ex(611, 'Blessurepreventie schouder: afremmen met de slagarm', 'wu', ['warming'], A,
 'Tweetallen op vier meter afstand met één bal (of een kleine, lichte bal). A staat met de slagarm omhoog in de "hoge vijf": bovenarm op schouderhoogte, elleboog 90 graden gebogen. '
 'B gooit de bal rustig naar de hand van A. A vangt de bal met één hand en laat hem gecontroleerd een stukje naar achteren meegeven, alsof hij de slagbeweging afremt. Daarna gooit A de bal met een korte polsbeweging terug. '
 'Tien keer, dan wisselen. Twee rondes.',
 'De schouder leren afremmen: de spieren achter op de schouder moeten bij elke smash en service de arm weer afremmen. Dat voorkomt overbelasting.',
 ['B gooit de bal rustig naar de opgeheven slaghand van A.',
  'A vangt met één hand en remt de bal af naar achteren, elleboog blijft hoog.',
  'A gooit de bal met een korte beweging uit de pols terug naar B.',
  'Na tien vangballen wisselen A en B van rol.'],
 ['Elleboog blijft op schouderhoogte, schouderblad naar achteren en omlaag.', 'Rustig gooien: het gaat om het afremmen, niet om hard.'],
 'Moeilijker: op één knie, of de bal komt iets naast de hand. Makkelijker: met twee handen vangen.',
 [['A', Y, (230, 420), (230, 420), (230, 420), (230, 420)], ['B', Y, (230, 540), (230, 540), (230, 540), (230, 540)],
  ['C', Y, (340, 420), (340, 420), (340, 420), (340, 420)], ['D', Y, (340, 540), (340, 540), (340, 540), (340, 540)]],
 [(230, 530), (238, 408), (232, 415), (230, 530), (230, 530)], mn=10, need=2))

C(ex(612, 'Blessurepreventie romp: plank en bal doorrollen', 'wu', ['warming'], A,
 'Tweetallen tegenover elkaar in de plankhouding op de onderarmen, met de hoofden twee meter uit elkaar en één bal tussen hen in. '
 'A rolt de bal met één hand naar B, B houdt hem tegen met één hand en rolt hem terug. Steeds met de andere hand. 30 seconden, dan even rust. '
 'Daarna dezelfde oefening in zijplank (de bal wordt gegooid en gevangen met de bovenste hand). Drie rondes.',
 'Een sterke romp houdt het lichaam stabiel bij landen, slaan en verdedigen en beschermt rug, knie en schouder.',
 ['A en B liggen in de plank; A rolt de bal met de rechterhand naar B.',
  'B houdt de bal met één hand tegen en rolt hem terug, zonder te draaien in de heupen.',
  'Na 30 seconden pauze; daarna zijplank op de rechterzij en de bal overgooien met de bovenste hand.',
  'Wissel van zij en sluit af met nog een ronde plank.'],
 ['Rug recht: hoofd, schouders, heupen en enkels in één lijn.', 'Heupen blijven stil als je een hand optilt.'],
 'Makkelijker: op de knieën in plankhouding. Moeilijker: één voet optillen of langer volhouden.',
 [['A', Y, (230, 430), (230, 430), (230, 430), (230, 430)], ['B', Y, (230, 500), (230, 500), (230, 500), (230, 500)],
  ['C', Y, (340, 430), (340, 430), (340, 430), (340, 430)], ['D', Y, (340, 500), (340, 500), (340, 500), (340, 500)]],
 [(230, 442), (230, 488), (230, 442), (230, 488), (230, 488)], mn=10, need=2))

C(ex(613, 'Blessurepreventie landen: hinken en stilstaan', 'wu', ['warming'], A,
 'Iedereen staat bij een lijn op de vloer (de lijnen van het veld). Je hinkt op één been over de lijn en landt op hetzelfde been, en blijft dan twee tellen stil staan voordat je verder gaat. '
 'Eerst vooruit en achteruit, dan zijwaarts naar buiten en naar binnen, dan schuin. Vijf keer per richting, dan het andere been. '
 'Werk in tweetallen: de partner kijkt of de knie recht boven de voet blijft en geeft een seintje als hij naar binnen zakt.',
 'Leren landen op één been met een stabiele knie en enkel. Na een aanval of blok land je vaak op één been.',
 ['A hinkt vooruit over de lijn en staat twee tellen stil; B kijkt naar de knie.',
  'A hinkt zijwaarts naar buiten over de lijn en staat weer stil.',
  'A hinkt schuin terug naar het beginpunt en staat stil.',
  'Na vijf keer per richting wisselt A van been, daarna van rol met B.'],
 ['Zacht landen op de voorvoet, knie gebogen en boven de tenen.', 'Liever kleine, goede sprongen dan grote, wiebelige.'],
 'Moeilijker: verder springen, of na het stilstaan meteen een bloksprong. Makkelijker: op twee benen landen.',
 [['A', Y, (230, 460), (230, 420), (270, 420), (230, 460)], ['B', Y, (180, 470), (180, 470), (180, 470), (180, 470)],
  ['C', Y, (360, 460), (360, 420), (400, 420), (360, 460)], ['D', Y, (310, 470), (310, 470), (310, 470), (310, 470)]],
 NB12, mn=10, need=2))

for _d in NIEUW_0112:
    _d['vast'] = True   # geen automatisch doordraaien: iedereen houdt zijn eigen plek
