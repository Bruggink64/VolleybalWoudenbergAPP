# 23-12-2026: 6 oefeningen uit twee nieuwsbrieven van yoursportplanner (23-12: exe_id 107419, 107418, 102312; 16-12: 107367, 107353, 107352), eigen woorden.
# Wordt ingelezen door senioren-bron.py, zelfde ex(...)-formaat.
NIEUW_2312 = []
E = NIEUW_2312.append

# ------------------------------------------------------------ 720 service, pass en set in de korf
E(ex(720, 'Service, pass en set in de korf', 'tech', ['service', 'sideout'], V,
 'Drie passers staan in de passlijn (V5, V6 en V1), een reserve (R) wacht achter het veld. De spelverdeler (SV) staat aan het net tussen positie 2 en 3. '
 'Op positie 4 staat een korf. De andere spelers staan met een bal achter de achterlijn aan de overkant en serveren.',
 'De hele side-out oefenen met een duidelijk doel: een pass waar de spelverdeler iets mee kan en een set met steeds dezelfde boog naar positie 4.',
 ['De serveerder serveert op de drie passers; hier neemt V6 de bal.',
  'V6 passt de bal hoog naar de spelverdeler, tussen positie 2 en 3.',
  'De spelverdeler zet de bal met een mooie boog naar de korf op positie 4. Tegen de korf is 1 punt, erin is 2 punten.',
  'De reserve loopt naar de korf en rolt de bal onder het net door terug naar de serveerders. Tel de punten van het hele team hardop op.'],
 ['Een set telt alleen met een goede boog: een strakke of te lage bal levert niets op.', 'Passers: roep vroeg wie de bal neemt en blijf stil staan op het moment van de pass.'],
 'Vaste spelverdeler, of na elke bal doordraaien: passer, spelverdeler, serveerder, reserve en weer passer. Kleinere groep: laat de reserve of een passer weg. '
 'Grote groep: twee korven, ook één op positie 2. Moeilijker: haal als team 20 punten in 5 minuten.',
 [['KO1', W, (165, 372)],
  ['V5', Y, (165, 565)], ['V6', Y, (280, 590), (280, 575), (280, 580), (280, 590)], ['V1', Y, (395, 565)],
  ['SV', SV, (350, 400), (345, 390), (335, 378), (340, 385)],
  ['R', Y, (100, 650), (100, 650), (100, 560), (135, 385)],
  ['S1', OPP, (280, 28)], ['S2', OPP, (395, 28)]],
 [(280, 32), (280, 570), (335, 374), (165, 368), (280, 32)], need=7))

# ------------------------------------------------------------ 721 schuin verdedigen na een aangespeelde bal
E(ex(721, 'Criss cross: aanspelen, opkomen en schuin verdedigen', 'tech', ['verdediging', 'aanval'], V,
 'Alles gebeurt op één veldhelft. Drie verdedigers (V1, V2 en V3) staan op de achterlijn, ieder met een bal. Tegenover hen staan drie aanvallers (A1, A2 en A3) '
 'op de 3-meterlijn, met de rug naar het net. Extra spelers wachten in de rij naast het veld. Met 12 spelers werkt op elke helft een groep.',
 'Na je eigen bal meteen in beweging komen, op tijd stilstaan en een schuine aanval verdedigen.',
 ['V1 speelt de bal naar A2 in het midden en loopt meteen naar voren om de schuine aanval van A3 op te vangen.',
  'A2 speelt de bal door naar A3.',
  'A3 slaat de bal gecontroleerd uit stand schuin naar V1.',
  'V1 verdedigt de bal hoog voor zichzelf, vangt hem en loopt terug naar de achterlijn. Daarna begint V3 in spiegelbeeld: naar A2, door naar A1, en A1 slaat schuin naar V3. V2 speelt zijn bal naar A2 en verdedigt recht vooruit.'],
 ['Verdediger: kom snel op, maar sta stil en laag voordat de aanvaller slaat.', 'Aanvaller: sla met controle, op de armen van de verdediger. Het gaat om de verdediging.'],
 'Wedstrijdvorm: houdt de verdediger de bal van de grond, dan stapt hij uit en komt een wisselspeler op zijn plek. Scoort de aanvaller, dan ruilen die twee van rol. '
 'Makkelijker: de aanvaller gooit de bal. Moeilijker: de aanvaller mag ook een korte prikbal spelen.',
 [['V1', Y, (165, 610), (205, 545), (225, 520), (225, 520), (225, 520), (165, 610), (165, 610)], ['V2', Y, *[(280, 610)] * 7], ['V3', Y, *[(395, 610)] * 7],
  ['A1', OPP, *[(165, 440)] * 7], ['A2', OPP, *[(280, 440)] * 7], ['A3', OPP, *[(395, 440)] * 7]],
 [(165, 604), (280, 446), (395, 446), (229, 514), (222, 496), (165, 604)], need=6))
NIEUW_2312[-1]['eb'] = [[(296, 604)] * 7, [(411, 604)] * 7]   # V2 en V3 houden hun eigen bal vast

# ------------------------------------------------------------ 722 twee keer verdedigen en dan de set
E(ex(722, 'Twee keer verdedigen, dan de set', 'spel', ['verdediging', 'transitie'], V,
 'Aan de overkant staan drie aanvallers op een box vlak achter het net: AV4 op positie 4, AV3 in het midden en AV2 op positie 2, met een paar ballen bij de hand. '
 'In het eigen veld verdedigen V5 (linksachter) en V1 (rechtsachter). Op positie 4 staat een vanger (VG) bij het net. Een wisselspeler (R) wacht achter het veld en draait na elke reeks in.',
 'Twee verschillende aanvallen achter elkaar verdedigen, eerst door het midden en dan diagonaal, en daarna direct omschakelen naar een goede set.',
 ['AV3 slaat vanaf de box door het midden op V5, die iets naar binnen staat.',
  'V5 verdedigt de bal hoog naar AV4 en zakt meteen naar achteren voor de volgende aanval. Komt de bal niet aan, dan pakt AV4 een eigen bal.',
  'AV4 slaat diagonaal op V5.',
  'V5 verdedigt de bal hoog naar de 3-meterlijn. V1 loopt eronder en zet hem op naar de vanger op positie 4. Daarna dezelfde reeks voor V1: AV3, dan AV2 diagonaal, en V5 zet op.'],
 ['Tussen de twee aanvallen direct verplaatsen: sta stil voordat de volgende aanvaller slaat.', 'Wie niet verdedigt, kijkt al mee en start voor de set zodra de bal omhoog gaat.'],
 'Makkelijker: de aanvallers gooien de bal. Moeilijker: drie aanvallen achter elkaar (midden, buiten en rechts) in willekeurige richting, met een complete achterlijn. '
 'Nog moeilijker: na de set volgt een tikbal die de anderen moeten dekken, of er komt een blok bij.',
 [['BX1', W, (395, 300)], ['BX2', W, (280, 300)], ['BX3', W, (165, 300)],
  ['AV4', OPP, *[(395, 300)] * 7], ['AV3', OPP, *[(280, 300)] * 7], ['AV2', OPP, *[(165, 300)] * 7],
  ['V5', Y, (185, 500), (190, 520), (175, 555), (160, 580), (165, 570), (175, 535), (185, 500)],
  ['V1', Y, (375, 500), (375, 510), (380, 520), (360, 495), (300, 450), (300, 445), (375, 500)],
  ['VG', Y, *[(150, 385)] * 7], ['R', Y, *[(280, 650)] * 7]],
 [(280, 296), (194, 514), (395, 296), (164, 574), (300, 444), (152, 380)], need=7))

# ------------------------------------------------------------ nieuwsbrief van 16-12-2026 (exe_id 107367, 107353, 107352)
# ------------------------------------------------------------ 723 tweetallen: onder het net door, bal uit het net en mikken
E(ex(723, 'Onder het net door: vangen, uit het net halen en mikken', 'wu', ['warming', 'inspelen'], A,
 'Tweetallen met een bal. A en B starten naast elkaar in het eigen veld, een paar meter van het net. Aan de overkant staat voor de achterlijn een korf als doel. '
 'Meer tweetallen werken naast elkaar, ieder in een eigen baan.',
 'Warm worden met lopen, gooien, vangen en precies spelen, en leren hoe een bal uit het net valt.',
 ['A gooit de bal hoog over het net. B loopt meteen onder het net door en vangt hem aan de overkant.',
  'B houdt de bal vast en wacht tot A ook onder het net door is gelopen.',
  'B gooit de bal in het net, vlak bij A.',
  'A speelt de bal onderhands uit het net omhoog naar B, en B speelt hem in de korf. Haal de bal op en begin opnieuw, nu gooit B als eerste.'],
 ['Kijk voordat je onder het net door gaat en blijf laag.', 'Zak diep door je knieën bij de bal uit het net: hij valt vlak langs het net naar beneden.'],
 'Makkelijker: A vangt de bal uit het net en gooit hem naar B. Moeilijker: alles bovenhands of onderhands spelen, zonder vangen. '
 'Wedstrijd: welk tweetal raakt als eerste vijf keer de korf?',
 [['KO1', W, (300, 75)],
  ['A', Y, (250, 455), (250, 450), (250, 255), (272, 300), (268, 295), (265, 270), (250, 455)],
  ['B', Y, (320, 455), (320, 230), (320, 230), (322, 225), (315, 200), (315, 195), (320, 455)]],
 [(250, 449), (320, 224), (320, 224), (276, 322), (315, 194), (300, 79)], need=2))

# ------------------------------------------------------------ 724 passen vanuit een kruis van vier pionnen
E(ex(724, 'Pass-warming-up in een kruis van vier pionnen', 'wu', ['warming', 'sideout'], V,
 'Drietallen met een bal. In het achterveld staan vier pionnen in een kruis: voor (PN1), achter (PN2), links (PN3) en rechts (PN4). '
 'De passer (A) staat in het midden. B staat met de bal aan de overkant en gooit. C staat aan het net bij positie 2/3 en vangt.',
 'Warm worden met de pass en meteen het verplaatsen oefenen: naar voren, naar achteren en opzij, en steeds terug naar het midden.',
 ['B gooit de eerste bal kort, naar de voorste pion. A stapt naar voren.',
  'A passt de bal naar C aan het net.',
  'C vangt de bal en gooit hem terug naar B. A gaat terug naar het midden van het kruis.',
  'B gooit de volgende bal diep, naar de achterste pion, en A passt weer naar C. Daarna volgen links en rechts. Na vier ballen draai je door: A wordt C, C wordt B en B wordt A.'],
 ['Eerst verplaatsen, dan stilstaan en pas daarna passen.', 'Draai je armen naar C, ook als je opzij of naar achteren moest.'],
 'Makkelijker: B zegt vooraf waar de bal komt. Moeilijker: B kiest zelf de volgorde, of serveert de bal in plaats van te gooien. Met drie of vier drietallen: maak de kruisen kleiner, zet er twee naast elkaar per veldhelft en gooi om de beurt.',
 [['PN1', W, (280, 470)], ['PN2', W, (280, 630)], ['PN3', W, (195, 550)], ['PN4', W, (365, 550)],
  ['A', Y, (280, 550), (280, 505), (280, 510), (280, 550), (280, 595), (280, 590), (280, 550)],
  ['B', Y, *[(300, 170)] * 7], ['C', Y, *[(345, 385)] * 7]],
 [(300, 176), (280, 499), (345, 379), (300, 176), (280, 589), (345, 379)], need=3))

# ------------------------------------------------------------ 725 voetenwerk van de spelverdeler
E(ex(725, 'Spelverdeler: voetenwerk om drie pionnen en set in de korf', 'tech', ['sideout'], V,
 'Drie pionnen staan in een driehoek vlak bij het net. De spelverdeler (SV) begint aan het net tussen positie 2 en 3. '
 'Een gooier (G) staat met de bal in het achterveld. Op positie 4 staat een korf, met een helper (H) ernaast. Speel je eerst warm: ieder zet tien ballen in de korf.',
 'Sneller en netter bewegen als spelverdeler: korte passen, op tijd terug aan het net en stilstaan voordat je de bal zet.',
 ['De spelverdeler loopt met korte, snelle passen buitenom de eerste pion (PN1).',
  'Hij draait achter de middelste pion (PN2) langs naar de derde pion (PN3).',
  'Hij loopt om PN3 terug naar het net. Op dat moment gooit G de bal precies naar zijn plek.',
  'De spelverdeler staat stil en zet de bal naar de korf op positie 4. De helper gooit de bal terug naar de gooier. Na zes ballen wisselen de drie van taak.'],
 ['Kleine passen en laag blijven, en houd je ogen op de gooier.', 'Sta met je voeten stil en je schouders naar positie 4 voordat je de bal raakt.'],
 'Makkelijker: eerst alleen het voetenwerk, zonder bal. Moeilijker: G gooit iets eerder of iets minder precies, of zet de korf op positie 2 voor een set achterover. '
 'Met zes of meer spelers zet je aan de overkant een tweede opstelling neer.',
 [['PN1', W, (275, 400)], ['PN2', W, (335, 422)], ['PN3', W, (395, 400)], ['KO1', W, (165, 372)],
  ['SV', SV, (335, 370), (240, 452), (430, 452), (335, 372), (335, 372), (335, 370), (335, 370)],
  ['G', Y, *[(280, 590)] * 7], ['H', Y, *[(120, 400)] * 7]],
 [(280, 584), (280, 584), (280, 584), (335, 366), (165, 368), (280, 584)], need=3))

for _d in NIEUW_2312:
    _d['vast'] = True   # geen automatisch doordraaien: iedereen houdt zijn eigen plek
