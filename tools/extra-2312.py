# 23-12-2026: 3 oefeningen uit de nieuwsbrief van yoursportplanner (exe_id 107419, 107418, 102312), eigen woorden.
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

for _d in NIEUW_2312:
    _d['vast'] = True   # geen automatisch doordraaien: iedereen houdt zijn eigen plek
