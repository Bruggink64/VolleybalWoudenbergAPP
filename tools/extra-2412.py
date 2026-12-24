# 24-12-2026: 12 oefeningen voor onderwerpen die na de grote controle ontbraken (akkoord Yannick, 24-12).
# Wordt ingelezen door senioren-bron.py, zelfde ex(...)-formaat.
NIEUW_2412 = []
E = NIEUW_2412.append

# ------------------------------------------------------------ 726 man-up: de speler op 6 achter het blok
E(ex(726, 'Man-up: de speler op 6 staat achter het blok', 'spel', ['verdediging', 'blok', 'transitie'], V,
 'Het zestal staat in de verdediging. De trainer staat aan de overkant op een box, op hun positie 4, dus recht tegenover onze positie 2. Naast de trainer staat een ballenkar. '
 'Op 2 staat de diagonaalspeler (DIA), op 3 de middenspeler (MID) en op 4 de buitenaanvaller (B4). Achterin staat de spelverdeler (SV) op 6, de libero (LIB) op 5 en de tweede buitenaanvaller (B1) op 1. '
 'Man-up betekent dat de speler op 6 naar voren komt en ongeveer 3 meter achter het blok staat. Er is steeds één bal in het spel.',
 'Leren verdedigen met de speler op 6 vlak achter het blok, en ontdekken wanneer dat beter werkt dan met 6 achterin.',
 ['De trainer tikt op de bal als teken. DIA en MID sluiten het blok op 2 en 3, en SV schuift naar 3 meter achter het blok. B4 komt van het net af voor de korte diagonaal. LIB en B1 blijven diep in de hoeken.',
  'De trainer kiest: een harde bal, een bal over het blok of een tip. Hier tipt hij over het blok en SV staat er al.',
  'SV speelt de bal hoog naar het midden. DIA landt, draait om en loopt onder de bal.',
  'DIA zet hoog op naar positie 4 en B4 slaat rechtdoor, weg van de trainer. De anderen dekken de aanval. Daarna gaat iedereen terug en komt de volgende bal.'],
 ['SV: kom achter het blok tot stilstand voordat de trainer slaat, en sta laag met je handen klaar.', 'LIB en B1: jullie dekken samen het hele achterveld. Blijf diep en loop alleen naar voren voor een bal die je zeker haalt.'],
 'Speel 10 ballen man-up en daarna 10 ballen met 6 achterin. Tel hoeveel ballen het team tot een aanval uitspeelt en vergelijk. Wissel daarna de spelers van plek. '
 'Verdedigt LIB of B1 een harde bal, dan speelt hij hem naar SV en zet SV op. '
 'Makkelijker: de trainer zegt vooraf of er een harde bal of een tip komt, of gooit de bal. Moeilijker: de trainer kijkt en beweegt steeds hetzelfde, zodat het team het verschil pas laat ziet. '
 'Met meer dan zes spelers draait de wachtende speler na elke 5 ballen in.',
 [['BX1', W, (395, 300)], ['KAR', W, (470, 265)], ['TR', TR, *[(395, 300)] * 7],
  ['B4', Y, (165, 390), (185, 460), (185, 460), (125, 440), (150, 368), (150, 378), (165, 390)],
  ['MID', BL, (280, 385), (358, 352), (358, 352), (285, 385), (235, 405), (220, 405), (280, 385)],
  ['DIA', BL, (395, 385), (396, 352), (396, 352), (335, 405), (335, 405), (320, 415), (395, 385)],
  ['LIB', LIB, (165, 575), (165, 590), (165, 590), (165, 560), (165, 500), (155, 465), (165, 575)],
  ['SV', SV, (280, 530), (375, 455), (375, 455), (360, 465), (270, 470), (225, 460), (280, 530)],
  ['B1', Y, (395, 575), (400, 590), (400, 590), (380, 570), (325, 550), (290, 545), (395, 575)]],
 [(395, 294), (395, 294), (375, 449), (335, 399), (150, 362), (165, 110)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 727 snelle bal door het midden: wie dekt welk gat
E(ex(727, 'Snelle bal over het midden: wie dekt welk gat?', 'spel', ['verdediging', 'blok'], V,
 'Aan de overkant staan een vaste spelverdeler (OSV) aan het net en een middenaanvaller (OMID). De trainer staat in hun achterveld met een ballenkar. '
 'In het eigen veld staan vier spelers: een middenblokker (MB) aan het net, V5 en V1 halfdiep links en rechts naast het blok, en V6 diep achter het blok. Er is steeds één bal in het spel.',
 'Een snelle aanval door het midden verdedigen met duidelijke afspraken: het blok neemt één richting weg en de verdedigers dekken de rest.',
 ['MB zegt welke kant hij wegneemt, hier de kant van V1. V5, V1 en V6 roepen welk gat zij dekken. Daarna gooit de trainer de pass naar OSV en start OMID zijn aanloop.',
  'OSV zet een korte, snelle bal op naar OMID. MB springt mee en houdt zijn handen voor de kant van V1.',
  'OMID slaat langs het blok, in het open gat. V5 staat stil en laag en verdedigt de bal.',
  'V5 speelt de bal hoog naar het midden. V1 loopt eronder en vangt hem boven het hoofd, op de plek van een set. Lukt dat, dan is het 1 punt. Hij gooit de bal terug naar de trainer.'],
 ['Verdedigers: sta stil voordat OMID de bal raakt. Er is geen tijd meer om te lopen.', 'MB: blijf bij de afgesproken kant. Als het blok van kant wisselt, klopt de verdediging erachter niet meer.'],
 'Tel de punten per 8 ballen. Na 8 ballen draait iedereen behalve OSV een plek door: OMID wordt MB, MB wordt V1, V1 wordt V6, V6 wordt V5 en V5 wordt OMID. '
 'Makkelijker: OMID slaat rustig of tipt, en de trainer zegt vooraf naar welke kant. Moeilijker: MB kiest pas tijdens de aanloop en wijst de kant achter zijn rug aan, of het team speelt de verdedigde bal uit met een set en een aanval. '
 'Met vijf spelers gooit de trainer de snelle bal zelf op bij het net. Met meer spelers wacht een speler naast het veld en draait mee.',
 [['TR', TR, *[(345, 135)] * 7], ['KAR', W, (390, 120)],
  ['OSV', OPP, *[(212, 303)] * 7],
  ['OMID', OPP, (290, 215), (272, 262), (262, 302), (262, 298), (270, 270), (280, 240), (290, 215)],
  ['MB', BL, (280, 370), (280, 365), (280, 352), (280, 356), (280, 375), (280, 375), (280, 370)],
  ['V5', Y, (185, 520), (195, 508), (198, 505), (198, 505), (205, 510), (195, 515), (185, 520)],
  ['V6', Y, (280, 595), (280, 605), (280, 605), (270, 600), (260, 585), (270, 590), (280, 595)],
  ['V1', Y, (375, 520), (365, 508), (362, 505), (355, 500), (310, 450), (310, 450), (375, 520)]],
 [(345, 129), (212, 297), (262, 294), (198, 499), (310, 442), (345, 129)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 728 gespiegeld: hun diagonaal valt aan, voor en achter
E(ex(728, 'Alles gespiegeld: hun diagonaal valt aan, voor en achter', 'spel', ['verdediging', 'blok', 'transitie'], V,
 'Aan de overkant staan een spelverdeler (OSV) aan het net en een diagonaalspeler (ODIA) op hun positie 2, recht tegenover onze positie 4. De trainer staat in hun achterveld met een ballenkar en gooit de pass. '
 'In het eigen veld staat het hele zestal: buitenaanvaller B4 op 4, middenspeler MID op 3, spelverdeler SV op 2, diagonaalspeler DIA op 1, buitenaanvaller B6 op 6 en libero LIB op 5. '
 'Speel eerst vijf ballen met ODIA aan het net, zoals in de tekening. Daarna valt ODIA vijf keer aan vanaf hun positie 1 en springt hij af achter de 3-meterlijn. Er is steeds één bal in het spel.',
 'Wennen aan een aanval over de andere kant: blokken met 4 en 3, de verdediging erachter goed neerzetten en daarna zelf aanvallen.',
 ['De trainer gooit de pass naar OSV. ODIA maakt zich klaar voor zijn aanloop.',
  'OSV zet achterover op naar ODIA. B4 en MID sluiten samen het blok op onze positie 4. SV komt van het net af voor de tip, LIB dekt de lijn, DIA de diagonaal en B6 het diepe midden.',
  'ODIA slaat diagonaal langs het blok. DIA staat al klaar en verdedigt de bal.',
  'DIA speelt de bal hoog naar SV, die terugloopt naar het net. SV zet op naar B4, die van het net af is gekomen en opnieuw aanloopt. B4 slaat, en het team speelt de rally uit.'],
 ['B4 zet het blok neer op de aanloop van ODIA en MID sluit aan. Springt ODIA van achter de 3-meterlijn, dan springt het blok iets later.', 'B4: land, kom meteen van het net af en begin dan pas aan je aanloop.'],
 'Tel per vijf ballen hoe vaak het zestal zelf tot een aanval komt, en vergelijk de aanval van voor met die van achter. Na tien ballen ruilen ODIA en DIA, B4 en B6, en OSV en SV van plek. '
 'Makkelijker: ODIA slaat met controle of vanaf een box, of de trainer zegt vooraf of er een slag of een tip komt. Moeilijker: OSV kiest zelf of ODIA voor of achter aanvalt, met twee aanvallers aan de overkant. '
 'Met zeven spelers gooit de trainer de bal meteen hoog op voor ODIA en vervalt OSV.',
 [['TR', TR, *[(335, 130)] * 7], ['KAR', W, (380, 115)],
  ['OSV', OPP, *[(235, 303)] * 7],
  ['ODIA', OPP, (140, 225), (142, 232), (165, 300), (165, 296), (155, 270), (150, 250), (140, 225)],
  ['B4', BL, (165, 380), (165, 370), (158, 352), (155, 362), (125, 435), (150, 368), (165, 380)],
  ['MID', BL, (280, 380), (270, 372), (195, 352), (200, 362), (240, 410), (225, 410), (280, 380)],
  ['SV', SV, (395, 385), (380, 395), (290, 450), (300, 435), (335, 380), (335, 380), (395, 385)],
  ['LIB', LIB, (165, 570), (155, 560), (145, 545), (145, 545), (155, 510), (160, 460), (165, 570)],
  ['B6', Y, (280, 590), (275, 600), (265, 605), (270, 600), (270, 540), (250, 500), (280, 590)],
  ['DIA', Y, (395, 570), (392, 560), (385, 545), (385, 545), (380, 535), (370, 510), (395, 570)]],
 [(335, 124), (235, 297), (165, 292), (385, 539), (335, 374), (150, 362)], need=8))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 729 dekken achter het midden en de pijp
E(ex(729, 'Dekken achter het midden en de pijp', 'spel', ['aanval', 'transitie', 'verdediging'], V,
 'In het eigen veld staan vijf spelers: de spelverdeler (SV) aan het net, de middenaanvaller (MID), de buitenaanvaller op positie 4 (PL), de libero linksachter (LIB) en een pijpaanvaller in het midden van het achterveld (PA). '
 'De pijp is een aanval door het midden van achter de 3-meterlijn. Aan de overkant staat een blokker (B3) in het midden op een box, met een blokbord of met de handen boven het net. '
 'De trainer staat rechtsachter met de ballen en gooit elke pass. Speel 6 ballen. Daarna schuiven vier spelers een plek door: MID wordt PL, PL wordt PA, PA wordt blokker en de blokker wordt MID. SV en LIB blijven staan.',
 'Ook na een aanval door het midden direct aansluiten, zodat een geblokte bal van de grond blijft en het team opnieuw kan aanvallen.',
 ['De trainer gooit de pass naar de spelverdeler. MID en PA starten allebei hun aanloop.',
  'De spelverdeler kiest, hier voor MID. MID slaat gecontroleerd tegen het blokbord. De anderen sluiten aan: PL van links, SV van rechts, LIB en PA erachter.',
  'De bal springt terug van het blokbord. LIB zit laag en speelt de bal hoog terug richting de spelverdeler. PL loopt meteen weer naar buiten.',
  'De spelverdeler zet op naar een andere aanvaller, hier PL op positie 4. PL slaat langs het blok over het net en de anderen sluiten weer aan. Een gedekte bal met een tweede aanval is 1 punt.'],
 ['Sluit aan terwijl de set onderweg is en sta laag en stil als de aanvaller slaat.', 'Bij een pijp draait MID zich na zijn sprong om en dekt vlak bij het net. PL en SV sluiten links en rechts van PA aan en LIB dekt erachter.'],
 'Makkelijker: de trainer zegt vooraf of de aanval door het midden of via de pijp komt, of de aanvaller tikt de bal rustig tegen het bord. '
 'Moeilijker: de blokker haalt het bord soms weg, of na de tweede aanval gooit de trainer meteen een nieuwe bal in. '
 'Speelt de spelverdeler zelf de geblokte bal, dan zet LIB onderhands op. Met 7 of 8 spelers wachten de extra spelers naast het veld en draaien zij mee in.',
 [['BX1', W, (290, 300)],
  ['B3', OPP, *[(290, 312)] * 7],
  ['TR', TR, *[(420, 560)] * 7],
  ['SV', SV, (340, 378), (340, 376), (342, 388), (342, 400), (340, 380), (225, 385), (340, 378)],
  ['MID', Y, (245, 450), (270, 392), (290, 362), (290, 372), (285, 412), (250, 422), (245, 450)],
  ['PL', Y, (140, 450), (150, 440), (212, 398), (212, 402), (140, 435), (150, 362), (140, 450)],
  ['LIB', LIB, (195, 565), (210, 510), (240, 440), (248, 432), (225, 448), (185, 438), (195, 565)],
  ['PA', Y, (305, 595), (305, 510), (305, 452), (308, 448), (305, 475), (245, 480), (305, 595)]],
 [(420, 554), (340, 370), (290, 345), (250, 424), (340, 374), (150, 350)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 730 de kruising
E(ex(730, 'De kruising: midden lokt, diagonaal slaat erachter', 'tech', ['aanval', 'sideout'], H,
 'Aan de eigen kant staan een spelverdeler (SV) aan het net, een middenspeler (MID) en een diagonaalspeler (DIA) die op positie 2 start. '
 'Aan de overkant staan een middenblokker (B3), een buitenblokker tegenover DIA (B4) en een verdediger (V6). De trainer staat in het achterveld en gooit elke pass. '
 'Werk in drie delen: eerst 5 keer de looplijnen zonder bal, dan 10 ballen met een vaste keuze voor DIA, en dan 10 ballen waarbij de spelverdeler zelf kiest tussen MID en DIA. '
 'Daarna ruilen MID en DIA met de twee blokkers. V6 ruilt in de volgende ronde met een van hen.',
 'Een aanvalscombinatie leren waarbij de middenspeler het blok vasthoudt en de diagonaal vrij door het midden slaat.',
 ['De trainer gooit de pass naar de spelverdeler. MID loopt snel aan en DIA vertrekt vanaf positie 2 naar binnen.',
  'MID springt vlak voor de spelverdeler alsof hij de snelle bal krijgt, en B3 springt mee. DIA kruist achter MID langs en de spelverdeler zet een halfhoge bal voor DIA in het midden.',
  'DIA slaat de bal naast het blok over het net. B4 komt te laat, want B3 staat in de weg.',
  'V6 verdedigt of vangt de bal en rolt hem onder het net door terug naar de trainer. Iedereen loopt terug naar zijn beginplek.'],
 ['MID: loop vol aan en spring elke keer recht omhoog, ook als de bal naar DIA gaat.', 'DIA: ga pas achter MID langs als MID omhoog gaat, en blijf ruim achter hem. Zo landt niemand op de voet van een ander.'],
 'Makkelijker: zonder blokkers, of de trainer gooit de bal voor DIA zelf op. Moeilijker: de blokkers mogen vooraf afspreken wie MID en wie DIA volgt, of V6 serveert en een libero passt in plaats van de trainer. '
 'Met 4 of 5 spelers laat je eerst V6 en daarna B4 weg. Met 8 spelers staan er twee middenspelers en twee diagonaalspelers, die om de beurt aanvallen.',
 [['TR', TR, *[(250, 575)] * 7],
  ['SV', SV, *[(350, 376)] * 7],
  ['MID', Y, (235, 455), (285, 395), (312, 360), (315, 368), (300, 410), (250, 440), (235, 455)],
  ['DIA', Y, (430, 430), (365, 455), (252, 366), (250, 378), (290, 455), (380, 460), (430, 430)],
  ['B3', OPP, (285, 305), (290, 308), (312, 322), (312, 312), (290, 305), (285, 305), (285, 305)],
  ['B4', OPP, (395, 305), (390, 305), (350, 306), (347, 304), (390, 305), (395, 305), (395, 305)],
  ['V6', OPP, (270, 130), (270, 130), (240, 135), (215, 130), (215, 130), (270, 130), (270, 130)]],
 [(250, 569), (350, 368), (252, 352), (215, 138), (250, 569)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 731 drie snelle ballen voor de midden
E(ex(731, 'Drie snelle ballen voor de midden: kort, ver ervoor en achter', 'tech', ['aanval', 'sideout'], H,
 'Een vaste spelverdeler (SV) staat aan het net tussen positie 2 en 3. Twee middenspelers (MA en MB) staan achter elkaar bij de 3-meterlijn en vallen om de beurt aan. '
 'De trainer staat in het achterveld met minstens 15 ballen en gooit de pass. Speel drie series van vijf ballen: eerst vlak voor de spelverdeler, dan twee meter voor de spelverdeler en dan vlak achter de spelverdeler. '
 'De tekening laat van elke serie één bal zien. Haal na elke 15 ballen samen de ballen op.',
 'De middenspeler leert drie snelle ballen op drie plekken aan te vallen, en de spelverdeler leert ze met dezelfde houding te spelen.',
 ['Serie 1: de trainer gooit de pass naar de spelverdeler. MA loopt meteen aan.',
  'De spelverdeler speelt de bal kort en snel, vlak voor zich, en MA springt en slaat. De trainer gooit de volgende pass.',
  'Serie 2: de bal van MA landt aan de overkant. De spelverdeler speelt nu een vlakke bal op twee meter afstand voor zich, en MB slaat. De trainer gooit alweer de volgende pass en MA loopt terug voor een nieuwe aanloop.',
  'Serie 3: MA loopt achter de spelverdeler langs en slaat een korte bal vlak achter hem. Lukken de drie series, speel dan nog tien ballen waarbij de middenspeler tijdens zijn aanloop "kort", "ver" of "achter" roept.'],
 ['Middenspeler: ben al in de lucht als de spelverdeler de korte bal raakt, en roep vroeg en duidelijk.', 'Spelverdeler: neem elke bal op dezelfde plek boven je voorhoofd, zodat niemand ziet waar hij heen gaat.'],
 'Makkelijker: de spelverdeler houdt de bal eerst vast en gooit hem op, of je oefent maar één plek per training. '
 'Moeilijker: zet een blokker aan de overkant, of laat de trainer de pass verder van het net gooien, zodat de middenspeler moet kiezen of een snelle bal nog kan. '
 'Met 4 of 5 spelers sluiten er extra middenspelers aan in de rij, of speelt een libero de pass na een gegooide bal van de trainer.',
 [['TR', TR, *[(410, 560)] * 7],
  ['SV', SV, *[(335, 376)] * 7],
  ['MA', Y, (255, 445), (285, 398), (305, 362), (330, 450), (368, 362), (385, 420), (255, 445)],
  ['MB', Y, (205, 500), (205, 480), (225, 415), (258, 362), (235, 410), (205, 480), (205, 500)]],
 [(410, 554), (335, 368), (305, 350), (330, 180), (330, 180)], need=3))
NIEUW_2412[-1]['vast'] = True
NIEUW_2412[-1]['eb'] = [[(424, 554), (424, 554), (335, 368), (258, 350), (200, 180), (200, 180), (424, 554)],
                        [(410, 542), (410, 542), (410, 554), (335, 368), (368, 350), (385, 170), (410, 542)]]

# ------------------------------------------------------------ 732 harde service: vier of drie passers (B4 nr 7)
E(ex(732, 'Harde service: drie of vier passers?', 'tech', ['sideout', 'service'], V,
 'Vier passers (PA, PB, PC en PD) staan naast elkaar in een ondiepe boog in het achterveld; de buitenste twee staan iets verder naar voren. '
 'Een vanger (VG) staat op de setplek, aan het net tussen positie 2 en 3. De serveerder (S) staat aan de overkant achter de achterlijn met een paar ballen en serveert hard: met topspin (de bal draait en duikt) of met een sprongservice. '
 'Speel eerst acht services met vier passers en daarna acht met drie. De trainer schrijft de cijfers op. Na deze zestien services schuift iedereen een taak door en begint de volgende ronde.',
 'Een harde service onder controle krijgen en als team ontdekken wanneer een vierde passer echt helpt.',
 ['S serveert hard op de vier passers. Ieder bewaakt een smal stuk van het veld; hier neemt PB de bal.',
  'PB passt de bal hoog naar VG. VG roept een cijfer: 3 is precies op de setplek, 2 is een paar stappen ernaast, 1 is alleen in het spel gehouden en 0 is een directe fout.',
  'VG rolt de bal onder het net door terug naar S. Na acht services stapt PD uit naast het veld. PA, PB en PC verdelen het veld opnieuw.',
  'S serveert nu acht keer op drie passers; hier neemt PC de bal en passt naar VG. Vergelijk daarna de twee totalen. Is vier duidelijk beter, bijvoorbeeld 3 punten of meer, kies dan tegen zo\'n serveerder voor vier passers.'],
 ['Blijf laag, sta stil als de bal komt en laat je armen iets meegeven: een harde bal heeft geen zwaai nodig.',
  'Spreek vooraf af wie de bal tussen twee passers neemt, en roep vroeg "ik!".'],
 'Een service in het net of uit telt niet; S serveert dan opnieuw. Weinig tijd: vijf services per vorm in plaats van acht. Makkelijker: de trainer slaat de bal vanaf een box aan de overkant, zodat elke bal goed aankomt. '
 'Moeilijker: S wisselt de harde service af met een korte service. Met vijf spelers serveert de trainer. Met zeven of acht spelers serveren er twee of drie om de beurt.',
 [['PA', Y, (150, 530), (150, 530), (150, 530), (170, 545), (170, 545), (170, 545), (150, 530)],
  ['PB', Y, (235, 560), (235, 560), (235, 555), (280, 572), (280, 572), (280, 572), (235, 560)],
  ['PC', Y, (325, 560), (325, 560), (325, 560), (390, 545), (390, 545), (390, 540), (325, 560)],
  ['PD', Y, (410, 530), (410, 530), (410, 530), (490, 590), (490, 590), (490, 590), (410, 530)],
  ['VG', Y, *[(335, 382)] * 7],
  ['S', OPP, (165, 20), (165, 55), (165, 55), (165, 20), (165, 55), (165, 55), (165, 20)]],
 [(165, 26), (235, 553), (335, 376), (165, 26), (390, 538), (335, 376)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 733 nood over: hoog, diep en staan (B4 nr 8)
E(ex(733, 'Nood over: hoog, diep en staan', 'spel', ['transitie', 'verdediging'], V,
 'Drie tegen drie op het hele veld. Bij team A staat A1 aan het net op de setplek, A2 klaar voor de aanval op positie 4 en A3 in het achterveld. '
 'Bij team B staat B1 aan het net en staan B2 (linksachter) en B3 (rechtsachter) klaar in het veld. De trainer staat met ballen naast het veld. '
 'Twee pionnen naast de zijlijnen geven aan de overkant de achterste 3 meter aan. De worp van de trainer telt als het tweede balcontact: team A mag de bal dus nog maar één keer raken. '
 'Na vijf ballen gooit de trainer bij team B en verhuizen de pionnen naar de andere kant.',
 'Een mislukte aanval veilig oplossen: geen wilde slag, maar een hoge en diepe bal waardoor je team op tijd klaarstaat om te verdedigen.',
 ['De trainer gooit een lage bal ver van het net, zodat team A niet meer kan aanvallen. A3 loopt naar de bal.',
  'A3 roept "over!" en speelt de bal hoog en diep in de achterste 3 meter. A1 zakt intussen terug voor de korte ballen en A2 gaat naar linksachter.',
  'B3 passt de bal naar B1 aan het net. A3 loopt meteen door naar rechtsachter, zodat team A klaarstaat.',
  'B1 zet op naar B2, die op zijn positie 4 diagonaal aanvalt. A2 verdedigt en de rally gaat door tot de bal valt. Een noodbal in de achterste 3 meter is 1 punt voor team A, de rally winnen is 2 punten voor het team dat wint.'],
 ['Speel de noodbal onderarms of bovenhands met een hoge boog: hoe langer de bal in de lucht is, hoe meer tijd je team heeft.',
  'Wie de bal niet speelt, gaat bij de roep "over!" direct naar zijn verdedigingsplek en staat stil voordat de overkant aanvalt.'],
 'Makkelijker: de trainer gooit de bal hoger, en team B valt aan met een rustige bal uit stand. Moeilijker: de trainer gooit soms een bal die wel aan te vallen is, zodat A3 snel moet kiezen tussen aanvallen en "over!". '
 'Met acht spelers speel je vier tegen vier. Met negen spelers wacht een derde drietal, dat na vijf ballen inwisselt.',
 [['PN1', W, (92, 140)], ['PN2', W, (468, 140)],
  ['TR', TR, *[(490, 410)] * 7],
  ['A1', Y, (335, 385), (335, 390), (330, 455), (330, 455), (330, 455), (330, 455), (335, 385)],
  ['A2', Y, (150, 435), (150, 440), (170, 545), (172, 555), (172, 555), (175, 560), (150, 435)],
  ['A3', Y, (290, 550), (240, 500), (240, 500), (385, 560), (385, 560), (385, 560), (290, 550)],
  ['B1', OPP, (225, 290), (225, 290), (225, 290), (225, 295), (225, 295), (225, 280), (225, 290)],
  ['B2', OPP, (395, 125), (395, 125), (405, 135), (425, 225), (395, 308), (395, 298), (395, 125)],
  ['B3', OPP, (165, 125), (165, 125), (175, 75), (175, 80), (175, 95), (175, 110), (165, 125)]],
 [(484, 408), (240, 494), (175, 81), (225, 301), (395, 314), (175, 554)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 734 twee tegen twee over de diagonaal met een blokker (B4 nr 9)
E(ex(734, 'Twee tegen twee over de diagonaal met een blokker', 'spel', ['blok', 'verdediging', 'aanval'], V,
 'Twee tegen twee. Elk team valt aan vanaf zijn eigen positie 4 en slaat diagonaal. Daarom telt aan elke kant alleen de linkerhelft van het veld, ongeveer 4,5 meter breed, van het net tot de achterlijn. '
 'Op elke achterlijn staat in het midden een pion als grens. A1 en B1 zijn de netspelers: zij blokken en zetten daarna op. A2 en B2 zijn de achterspelers: zij verdedigen linksachter en vallen aan. '
 'De teams beginnen om de beurt; de netspeler gooit dan de eerste bal op. Leg aan beide kanten een reservebal klaar, ruim buiten het veld.',
 'Met weinig spelers toch met een echt blok spelen: het blok neemt de lijn weg en de verdediger staat in de diagonaal.',
 ['B1 gooit de bal hoog op naar B2 op positie 4. A1 staat aan de andere kant van het net recht tegenover B2.',
  'A1 springt en neemt met het blok de lijn weg, de bal rechtdoor. B2 slaat diagonaal langs het blok naar A2.',
  'A2 verdedigt de bal hoog naar de setplek. A1 draait na de landing van het net weg en loopt eronder.',
  'A1 zet op naar positie 4 en A2 slaat diagonaal terug. Nu blokt B1 de lijn en verdedigt B2. Speel door tot de bal valt. Wissel na elke 5 gespeelde punten binnen je team van rol en speel tot 11.'],
 ['Blokker: sta recht voor de aanvaller, land op twee voeten en draai dan pas naar de bal.',
  'Verdediger: sta naast het blok in de diagonaal, niet erachter, en begin na je verdediging direct aan je aanloop.'],
 'Makkelijker: de aanvaller slaat uit stand of speelt een rustige boogbal, en de verdediger mag de eerste bal vangen en gooien. '
 'Moeilijker: een tikbal telt niet meer, zodat de aanvaller echt langs het blok moet slaan. '
 'Met zes spelers wacht een derde tweetal: speel dan tot 5, de winnaar blijft staan. Met acht spelers gebruik je een tweede veld of wachten er twee tweetallen.',
 [['PN1', W, (280, 648)], ['PN2', W, (280, 32)],
  ['A1', Y, (395, 375), (398, 362), (398, 354), (335, 385), (335, 385), (335, 395), (395, 375)],
  ['A2', Y, (175, 555), (175, 555), (175, 555), (145, 445), (165, 366), (168, 380), (175, 555)],
  ['B1', OPP, (225, 300), (225, 300), (215, 298), (180, 300), (163, 318), (163, 326), (225, 300)],
  ['B2', OPP, (425, 230), (395, 312), (395, 298), (395, 200), (390, 120), (390, 115), (425, 230)]],
 [(225, 306), (395, 318), (175, 549), (335, 379), (165, 360), (390, 121)], need=4))
NIEUW_2412[-1]['vast'] = True


# ------------------------------------------------------------ 735 breakpunt drie tegen drie
E(ex(735, 'Breakpunt met zijn zessen: serveer, blok en verdedig', 'spel', ['service', 'verdediging', 'transitie'], V,
 'Drie tegen drie op een half veld in de lengte, dus 4,5 meter breed. Op elke achterlijn geeft een pion (PN1 en PN2) het midden van het veld aan. '
 'Het serverende drietal bestaat uit een serveerder (S) achter de achterlijn, een blokker (B) aan het net en een verdediger (V) in het achterveld. '
 'Aan de overkant staan een passer (OP), een spelverdeler (OSV) en een aanvaller (OA). Er is één bal in het spel en elke rally begint met een service. '
 'Alleen het serverende drietal kan scoren.',
 'Punten maken op je eigen service: gericht serveren, meteen het veld in en samen met het blok verdedigen.',
 ['S serveert op OP en loopt meteen het veld in, naar de plek rechtsachter.',
  'OP passt de bal naar OSV aan het net. B kijkt waar de aanval komt en S staat nu op zijn verdedigingsplek.',
  'OSV zet de bal op voor OA aan de zijlijn. B sluit het blok en houdt de diagonaal dicht, V dekt de korte ballen achter het blok.',
  'OA slaat langs het blok op de lijn. S verdedigt de bal hoog naar B, en B zet op voor V, die de counter slaat. Speel de rally uit. '
  'Het serverende drietal krijgt 1 punt voor een gewonnen rally en 2 punten als het wint met een eigen counter.'],
 ['Serveerder: de service is pas klaar als je op je verdedigingsplek staat. Sta stil en laag voordat OA slaat.',
  'Spreek voor elke service af wat het blok dichthoudt: de lijn of de diagonaal. De verdedigers nemen de rest.'],
 'Wissel in het serverende drietal na elke 2 services van taak. Na 6 services ruilen de drietallen: wie heeft de meeste punten? In dit kleine spel mag iedereen aan het net aanvallen. '
 'Makkelijker: serveer onderhands of vanaf halverwege het veld, en laat OA de bal gecontroleerd plaatsen. '
 'Moeilijker: OA mag ook tippen, of een foute service kost het serverende drietal 1 punt. '
 'Met 12 spelers speelt een tweede groep op de andere helft van het veld. Met 8 spelers wacht bij elk drietal één wisselspeler, die na 2 services indraait.',
 [['PN1', W, (280, 640)], ['PN2', W, (280, 40)],
  ['S', Y, (365, 660), (380, 610), (415, 560), (415, 555), (415, 555), (405, 530), (365, 660)],
  ['B', Y, (350, 372), (350, 372), (355, 368), (382, 356), (375, 385), (365, 400), (350, 372)],
  ['V', Y, (315, 530), (315, 530), (315, 510), (320, 465), (310, 480), (305, 425), (315, 530)],
  ['OP', OPP, (335, 105), (335, 110), (335, 115), (335, 150), (335, 140), (335, 120), (335, 105)],
  ['OSV', OPP, (310, 285), (310, 290), (310, 302), (310, 302), (315, 280), (315, 270), (310, 285)],
  ['OA', OPP, (410, 150), (415, 180), (420, 230), (410, 318), (410, 290), (410, 270), (410, 150)]],
 [(365, 654), (335, 116), (310, 308), (410, 324), (415, 549), (365, 396)], need=6))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 736 rotatie 3 als spelvorm
E(ex(736, 'Rotatie 3: haalt de spelverdeler het?', 'spel', ['sideout', 'service'], H,
 'Zes ontvangers staan in rotatie 3. Voor staan de middenspeler (MID) op positie 4, buitenaanvaller PL2 op positie 3 en de diagonaal (DIA) op positie 2. '
 'Achter staan de spelverdeler (SV) op positie 5, buitenaanvaller PL1 op positie 6 en de libero (LIB) op positie 1. PL2, PL1 en LIB vormen de passlijn, dus PL2 zakt uit naar links in het achterveld. '
 'SV staat klaar schuin achter MID. Aan de overkant staan een serveerder (OS) en een blokker (OB). '
 'OS kiest zelf: serveren op de looproute van SV aan de linkerkant, of kort achter het net. Speel tien services, steeds met één bal.',
 'De side-out halen in de rotatie waarin de spelverdeler de langste weg heeft, en een vaste oplossing hebben als hij te laat is.',
 ['OS serveert op de linkerkant, op PL2. Zodra OS de bal raakt, loopt SV voor de passers langs naar de setplek.',
  'PL2 passt de bal hoog naar de setplek tussen positie 2 en 3, zodat SV tijd heeft om er te komen. MID loopt naar het midden voor een snelle bal.',
  'SV is op tijd en kiest: een snelle bal voor MID of een bal naar buiten voor PL2, zoals in de tekening. Is SV te laat, dan roept hij "help!" en zet DIA de bal hoog op naar positie 4.',
  'PL2 slaat diagonaal, langs het blok van OB. Ligt de bal in het veld, dan is de side-out binnen. Daarna gaat iedereen terug naar zijn plek voor de volgende service.'],
 ['Spelverdeler: start op het moment dat de serveerder de bal raakt, niet eerder. Tot dat moment sta je achter MID en links van PL1.',
  'Passers: speel in deze rotatie een hoge pass. Dat geeft de spelverdeler een extra tel.'],
 'Schrijf op hoeveel van de tien services een side-out opleveren en probeer het de week erna te verbeteren. Moet DIA zelf de korte service passen en is SV te laat, dan zet de libero onderarms op. '
 'Wissel na tien services OS en OB met twee ontvangers. '
 'Makkelijker: OS zegt vooraf waar hij serveert, of gooit de bal. Moeilijker: een side-out telt alleen na een aanval uit de set van SV, of er komt een tweede blokker bij. '
 'Met 7 spelers speel je zonder blokker. Met 10 of meer spelers staan er aan de overkant ook verdedigers.',
 [['SV', SV, (150, 425), (255, 398), (335, 375), (335, 375), (320, 400), (240, 420), (150, 425)],
  ['MID', Y, (125, 362), (165, 385), (265, 425), (285, 358), (275, 375), (200, 375), (125, 362)],
  ['PL2', Y, (185, 515), (185, 510), (125, 450), (150, 362), (150, 365), (165, 440), (185, 515)],
  ['PL1', Y, (280, 565), (280, 560), (270, 520), (235, 465), (235, 465), (260, 520), (280, 565)],
  ['LIB', LIB, (395, 565), (385, 560), (350, 555), (300, 555), (300, 555), (350, 560), (395, 565)],
  ['DIA', Y, (425, 370), (425, 385), (430, 435), (425, 430), (425, 430), (425, 400), (425, 370)],
  ['OS', OPP, (165, 20), (165, 60), (165, 100), (165, 100), (165, 100), (165, 60), (165, 20)],
  ['OB', OPP, (280, 302), (280, 302), (270, 302), (145, 322), (145, 310), (220, 302), (280, 302)]],
 [(165, 26), (185, 504), (335, 369), (150, 356), (385, 150)], need=8))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ 737 conditie met bal, vaste werk- en rusttijd
E(ex(737, 'Twintig op, veertig af: verdedigen, aanvallen, blokken', 'tech', ['verdediging', 'aanval', 'blok'], V,
 'Vier spelers, elk met een eigen taak. De werker (A) begint linksachter op positie 5. De spelverdeler (SV) staat aan het net tussen positie 2 en 3. '
 'De raper (RA) staat aan de overkant naast het veld en de vierde speler (RU) rust naast het eigen veld. '
 'De trainer staat aan de overkant op een box, midden achter het net, met een ballenkar ernaast, en houdt de tijd bij. '
 'A werkt 20 seconden voluit. Dan schuift iedereen door: na het werken ga je 20 seconden rustig rapen, dan 20 seconden rusten, dan 20 seconden opzetten en daarna werk je weer. '
 'Je hebt dus na elke beurt 40 seconden om te herstellen. Speel vier rondes, dat is ruim 5 minuten.',
 'Conditie opbouwen met acties uit de wedstrijd, en ook met vermoeide benen netjes blijven bewegen, springen en landen.',
 ['De trainer slaat een beheerste bal schuin op A.',
  'A verdedigt de bal hoog naar SV en loopt meteen naar buiten voor zijn aanloop.',
  'SV zet de bal hoog op naar positie 4. A loopt aan en springt.',
  'A slaat de bal rechtdoor over het net, stapt langs het net naar binnen en maakt een bloksprong. Daarna loopt hij terug naar positie 5, waar de trainer direct de volgende bal speelt. Ga zo door tot de 20 seconden om zijn.'],
 ['Land op twee voeten, zacht en met gebogen knieën. Wordt de landing slordig, dan stopt de werker meteen, ook als de tijd nog niet om is.',
  'Raper: blijf naast het veld tot A heeft geslagen, haal de bal en ga meteen weer opzij. Leg de ballen bij het wisselen in de kar. Zorg dat er nooit een bal ligt waar iemand landt.'],
 'Makkelijker: de trainer gooit de bal, A werkt 15 seconden, of de bloksprong wordt een blokpas zonder sprong. '
 'Moeilijker: na de bloksprong volgt eerst een korte tip van de trainer. Een ronde erbij doe je alleen als iedereen nog netjes landt. '
 'Met 3 spelers vervalt de rustplek en is rapen je rust. Met 5 spelers rusten er twee tegelijk. Met 8 spelers en een tweede trainer werkt een tweede groep op een ander veld.',
 [['BX1', W, (265, 300)], ['KAR', W, (325, 285)],
  ['TR', TR, *[(265, 300)] * 7],
  ['A', Y, (165, 565), (165, 560), (120, 465), (155, 362), (205, 357), (185, 460), (165, 565)],
  ['SV', SV, (335, 385), (335, 380), (335, 375), (335, 375), (335, 380), (335, 385), (335, 385)],
  ['RA', Y, (75, 130), (75, 130), (75, 130), (75, 130), (75, 130), (135, 120), (75, 130)],
  ['RU', Y, *[(70, 600)] * 7]],
 [(265, 296), (165, 554), (335, 369), (155, 356), (155, 120)], need=4))
NIEUW_2412[-1]['vast'] = True

# ------------------------------------------------------------ tweede deel van drie gesplitste oefeningen (n120, n347 en n189)
# ------------------------------------------------------------ 738 roll shot (uit n120)
E(ex(738, 'Roll shot of smash: kijk waar de verdediger staat', 'spel', ['aanval', 'blok', 'verdediging'], H,
 'Een spelverdeler (SV) staat aan het net met een ballenkar naast zich. De aanvallers staan in een rij bij positie 4. Aan de overkant staan een dubbelblok (BL1 en BL2) en twee verdedigers: V1 recht achter het blok en V5 in de diagonale hoek. '
 'Een roll shot is een zachte slag met topspin: de bal gaat hoog over het blok en valt diep in het veld. '
 'V1 kiest bij elke set: hij stapt naar voren voor een tip, of hij blijft diep staan. De aanvaller kijkt en kiest daarna zijn slag. SV gooit de bal voor zichzelf op en zet hem hoog op. Elke aanvaller krijgt twee ballen en sluit dan achteraan.',
 'De roll shot diep over het blok leren plaatsen, en leren zien wanneer die beter is dan een harde smash.',
 ['Bal 1: SV zet hoog op naar positie 4. A4 loopt aan en het blok springt mee. V1 stapt naar voren, dus de hoek achter hem is leeg.',
  'A4 ziet dat en speelt een roll shot: over het blok heen, diep in de lege hoek achter V1.',
  'V1 rolt de bal van het veld af en gaat terug naar zijn plek. SV pakt een nieuwe bal uit de kar en A4 loopt terug voor een nieuwe aanloop.',
  'Bal 2: SV zet weer hoog op, maar nu blijft V1 diep staan. A4 kiest de smash en slaat hard diagonaal, langs de binnenkant van het blok, naar V5. Daarna is de volgende aanvaller aan de beurt.'],
 ['Roll shot: sla met een snelle pols van onder naar boven over de bal. Zo gaat hij eerst omhoog en duikt hij daarna.',
  'Kijk tijdens je laatste passen kort naar V1 en daarna weer naar de bal. Je aanloop en armzwaai blijven bij beide slagen gelijk.'],
 'Een roll shot die achter V1 de grond raakt, is 2 punten. Een smash die scoort is 1 punt. Wissel na 10 beurten het blok en de verdedigers met aanvallers. '
 'Makkelijker: V1 zegt vooraf wat hij doet, of je oefent eerst vijf keer alleen de roll shot. Moeilijker: er komt een derde verdediger midden achter bij, of V1 beweegt pas als de aanvaller springt. '
 'Met 5 spelers speel je met één blokkeerder en alleen V1.',
 [['KAR', W, (405, 415)], ['SV', SV, *[(335, 375)] * 7],
  ['A4', Y, (130, 470), (150, 365), (135, 450), (130, 470), (150, 365), (150, 375), (130, 470)],
  ['B4', Y, (95, 560)],
  ['BL1', OPP, (130, 310), (130, 322), (130, 312), (130, 310), (130, 322), (130, 312), (130, 310)],
  ['BL2', OPP, (180, 310), (167, 322), (180, 312), (180, 310), (167, 322), (180, 312), (180, 310)],
  ['V1', OPP, (175, 130), (185, 215), (175, 110), (175, 125), (175, 120), (175, 120), (175, 130)],
  ['V5', OPP, (385, 120), (385, 125), (385, 125), (385, 120), (385, 125), (395, 115), (385, 120)]],
 [(335, 369), (150, 355), (155, 80), (75, 75), (75, 75)], door=['A4', 'B4'], need=7))
NIEUW_2412[-1]['eb'] = [[(405, 410), (405, 410), (405, 410), (335, 369), (150, 355, 1), (395, 109, 1), (395, 109)]]

# ------------------------------------------------------------ 739 bal 3 en 4 (uit n347)
E(ex(739, 'Twee ballen snel na elkaar: verdedigen en vrije bal', 'spel', ['transitie', 'verdediging', 'aanval'], H,
 'Zes spelers staan in de verdediging. Voorin staan PL1 op positie 4, de middenspeler (MID) op 3 en de diagonaal (DIA) op 2. Achterin staan PL2 op positie 5, de libero (LIB) op 6 en de spelverdeler (SV) op 1. '
 'De trainer staat aan de overkant op een box bij het net, recht tegenover onze positie 2, met een ballenkar naast zich. '
 'Hij brengt twee ballen kort na elkaar in: bal 1 is een harde aanval, bal 2 is een vrije bal, dus een makkelijke bal met een boog. '
 'Pas als beide ballen gescoord zijn, draait het team één plek door. Lukt dat niet, dan begint de reeks opnieuw.',
 'Snel omschakelen van verdedigen naar aanvallen, en na de eerste aanval meteen klaarstaan voor de volgende kans.',
 ['Bal 1: de trainer slaat vanaf de box op LIB. SV loopt van positie 1 naar voren.',
  'LIB verdedigt de bal hoog naar SV bij het net. MID doet een paar passen naar achteren en begint zijn aanloop.',
  'SV zet een korte, snelle bal op voor MID. Op dat moment gooit de trainer bal 2, de vrije bal, al over het net naar PL2.',
  'MID slaat bal 1, weg van de trainer. PL2 passt bal 2 hoog naar SV. SV zet op naar positie 4 en PL1 slaat rechtdoor. Daarna gaat iedereen terug naar zijn verdedigingsplek.'],
 ['Kijk je eigen bal niet na. Roep "vrije bal!" zodra je ziet dat de trainer gooit, en ga naar je plek.',
  'Spelverdeler: is de verdedigde bal te ver van het net voor een snelle bal, zet dan hoog op naar positie 4.'],
 'Makkelijker: de trainer gooit bal 1, of wacht met bal 2 tot iedereen weer staat. '
 'Moeilijker: aan de overkant staat een blokkeerder tegenover PL1, of de trainer kiest zelf op wie hij slaat en gooit. '
 'Zet de box na een paar reeksen aan de andere kant, tegenover positie 4. Dan komt de laatste set bij DIA op positie 2. '
 'Met meer dan zes spelers komt er bij elke keer doordraaien een wisselspeler in.',
 [['BX1', W, (395, 295)], ['KAR', W, (465, 280)], ['TR', TR, *[(395, 295)] * 7],
  ['PL1', Y, (165, 410), (160, 430), (145, 445), (130, 455), (125, 450), (150, 363), (165, 410)],
  ['MID', Y, (260, 385), (255, 430), (262, 420), (280, 363), (270, 380), (255, 415), (260, 385)],
  ['DIA', Y, (430, 395), (432, 430), (432, 440), (430, 440), (430, 435), (425, 430), (430, 395)],
  ['PL2', Y, (170, 560), (175, 560), (175, 562), (175, 565), (180, 560), (180, 545), (170, 560)],
  ['LIB', LIB, (280, 580), (282, 572), (280, 570), (285, 575), (285, 575), (260, 545), (280, 580)],
  ['SV', SV, (390, 545), (375, 480), (335, 377), (335, 380), (335, 375), (330, 385), (390, 545)]],
 [(395, 289), (282, 565), (335, 369), (280, 355), (195, 125)], need=6))
NIEUW_2412[-1]['vast'] = True
NIEUW_2412[-1]['eb'] = [[(465, 276), (465, 276), (405, 300), (175, 558, 1), (335, 369, 1), (150, 356, 1), (165, 110, 1)]]

# ------------------------------------------------------------ 740 ronde 3 en 4 (uit n189)
E(ex(740, 'Naar de teamopstelling, deel 2: drie passers en een spelverdeler (jeugd)', 'tech', ['sideout', 'service'], A,
 'Dit is het vervolg op deel 1, waarin de spelers pass, set en aanval leerden. Drie spelers staan achterin: S1 op positie 5, S2 op 6 en S3 op 1. De trainer (T) staat op de plek van de spelverdeler, aan het net tussen positie 2 en 3. S4 wacht rechts naast het veld. '
 'Aan de overkant staat een aangooier (AG) met ballen, bijvoorbeeld een ouder of een tweede trainer. '
 'Ronde 3: de trainer zet op. Ronde 4: S4 zet op in plaats van de trainer. Speel ronde 3 tot er vijf aanvallen gelukt zijn en ga dan door met ronde 4. '
 'Na elke vijf ballen schuift iedereen een plek door: S1 naar 6, S2 naar 1, S3 wordt S4 en S4 gaat naar 5.',
 'Jonge spelers leren waar ze in het veld horen te staan, en dat wie niet passt meteen klaarstaat om aan te vallen of op te zetten.',
 ['Ronde 3: AG gooit de bal over het net naar een van de drie spelers achterin, hier S2. S2 roept "ik!".',
  'S2 passt de bal hoog naar de trainer. S1 passt niet en loopt dus naar positie 4 voor de aanval.',
  'De trainer zet hoog op en S1 loopt aan naar het net.',
  'S1 slaat de bal over het net en gaat terug naar zijn plek. Ronde 4: S4 neemt de plek van de trainer over. AG gooit de volgende bal, hier naar S3. S3 passt nu naar S4, en S4 zet hem op naar positie 4.'],
 ['Laat altijd één speler hard "ik!" roepen. De andere twee weten dan dat zij moeten lopen.',
  'Spelverdeler: sta stil onder de bal en zet hem hoog op. Hoog is belangrijker dan precies.'],
 'Krijgt S1 zelf de bal, dan passt hij en loopt S2 naar positie 4 om aan te vallen. '
 'Speel aan het eind een paar rally\'s in deze opstelling. '
 'Makkelijker: S4 vangt de bal en gooit hem hoog naar positie 4. Moeilijker: AG serveert onderhands, of S3 loopt naar positie 2 zodat S4 kan kiezen. '
 'Met 3 spelers laat je S3 weg en staan er twee passers. Met meer spelers wachten er nog een paar achter S4.',
 [['T', TR, (335, 380), (335, 380), (335, 378), (390, 358), (475, 370), (475, 370), (475, 370)],
  ['AG', TR, *[(280, 150)] * 7],
  ['S1', Y, (170, 555), (165, 540), (125, 460), (150, 365), (150, 385), (165, 520), (170, 555)],
  ['S2', Y, (280, 580), (280, 568), (280, 565), (280, 565), (280, 575), (280, 580), (280, 580)],
  ['S3', Y, (390, 555), (390, 550), (390, 550), (390, 555), (390, 555), (390, 552), (390, 555)],
  ['S4', Y, (485, 470), (485, 470), (475, 460), (415, 435), (335, 380), (335, 380), (335, 380)]],
 [(280, 155), (280, 561), (335, 371), (150, 357), (165, 120)], need=4))
NIEUW_2412[-1]['vast'] = True
NIEUW_2412[-1]['eb'] = [[(268, 160), (268, 160), (268, 160), (268, 160), (268, 160), (390, 545, 1), (335, 372, 1)]]
