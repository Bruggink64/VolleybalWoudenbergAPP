# 14-12-2026: 6 oefeningen uit de vierde wekelijkse zoektocht (learnvolley.com en openbare oefeningen yoursportplanner.com), eigen woorden. Wordt ingelezen door senioren-bron.py.
NIEUW_1412 = []
E = NIEUW_1412.append

E(ex(707, 'Grote punt: twee rally\'s achter elkaar winnen', 'zes', ['sideout', 'transitie'], H,
 'Zes tegen zes op een heel veld. Team A ontvangt de service van team B. Direct nadat die rally is afgelopen, gooit de trainer een tweede bal bij team A en wordt ook die rally uitgespeeld.',
 'Niet alleen de eerste bal winnen, maar ook de tweede: ontvangen, opbouwen en meteen weer omschakelen. Alleen wie twee rally\'s achter elkaar wint, scoort een "grote punt".',
 ['Team B serveert op team A. De rally wordt uitgespeeld.', 'Zodra de rally klaar is, gooit de trainer een vrije bal bij team A. Ook die rally wordt uitgespeeld.', 'Wint één team beide rally\'s, dan is dat een grote punt. Wint ieder team er één, dan is het een "was" en gebeurt er niets.', 'Na elke ronde draait het team dat de grote punt won één plek door. Speel tot 5 grote punten en laat daarna de teams wisselen van rol.'],
 ['Zodra de eerste rally klaar is, gaan de voorspelers meteen van het net af: "volgende bal".', 'Roep wie de bal neemt, zeker bij de tweede bal.'],
 'Makkelijker: elke rally telt los als punt en je voegt de regel van de grote punt later toe. Moeilijker: de tweede bal van de trainer is een downball of een aanval.',
 [['T', TR, (60, 380)],
  ['V1', Y, (395, 580)], ['V6', Y, (280, 585), (280, 575), (285, 560), (285, 560)], ['V5', Y, (165, 580), (165, 572), (170, 565), (170, 565)],
  ['SV', SV, (335, 375)], ['A4', Y, (165, 390), (165, 385), (160, 370), (160, 366)], ['MID', Y, (280, 390), (280, 388), (280, 385), (280, 385)],
  ['S', OPP, (165, 20)], ['O2', OPP, (280, 290)], ['O3', OPP, (395, 290)], ['O4', OPP, (165, 290)], ['O5', OPP, (280, 130)], ['O6', OPP, (395, 130)]],
 [(165, 25), (165, 300), (280, 570), (335, 376), (160, 366), (220, 200)], mn=20, need=12))

E(ex(708, 'Libero-trigger: drie mikopties tegen een live blok', 'spel', ['sideout', 'aanval'], H,
 'De trainer staat aan de overkant van het net met twee blokkeerders. Aan de andere kant staan de libero in de ontvangst, een spelverdeler en twee aanvallers (buiten en midden).',
 'De libero ontvangt een onvoorspelbare bal en kiest dan, samen met de spelverdeler en de aanvallers, een van drie mikopties tegen een echt blok: scherp langs de zijlijn, een tip over het blok of diep naar positie 5.',
 ['De trainer gooit een onvoorspelbare bal naar de libero.', 'De libero ontvangt naar de spelverdeler; die kiest buiten of midden.', 'De aanvaller mikt op een van de drie opties tegen de twee blokkeerders: scherp, tip of diep.', 'Laat elke aanvaller van tevoren een optie kiezen en tel hoe vaak de bal in de bedoelde plek landt. Wissel na 5 ballen.'],
 ['Kijk eerst naar het blok en kies dan: de aanvaller zoekt de open plek.', 'Een tip of diepe bal: houd je slagarm hoog en laat het blok bij de eerste pols los.'],
 'Makkelijker: de blokkeerders blijven stilstaan en springen niet. Moeilijker: de trainer geeft de optie pas als de pass klaar is.',
 [['T', TR, (395, 130)], ['B1', OPP, (165, 295)], ['B2', OPP, (280, 295)],
  ['LIB', LIB, (280, 585), (280, 580), (285, 570), (285, 570)], ['SV', SV, (335, 375)], ['A4', Y, (165, 390), (165, 385), (160, 370), (160, 366)], ['MID', Y, (280, 390), (280, 388), (280, 385), (280, 385)]],
 [(395, 135), (285, 560), (335, 376), (160, 366), (200, 160)], mn=15, need=6))

E(ex(709, 'Driehoek-ontvangst met passcijfer', 'tech', ['service', 'sideout'], V,
 'Drie passers staan in een lichte driehoek op de plekken 5, 6 en 1. Een spelverdeler staat als doel bij het net. Aan de overkant staan serveerders met een bal elk.',
 'Samen de ontvangst verdelen: vroeg roepen, naar de bal bewegen en de tussenruimtes afspreken. Elke pass krijgt een cijfer van 0 tot 3, dus servers en passers spelen een spelletje tegen elkaar.',
 ['Een serveerder serveert op de driehoek. De passer die de bal neemt, roept vroeg "mijn".', 'De andere passers draaien open naar de passer en kijken mee.', 'De passer speelt de bal naar de spelverdeler. Die geeft hardop een cijfer: 3 perfect, 2 goed, 1 matig, 0 geen pass.', 'Passers krijgen een punt bij een 2 of 3. Servers krijgen een punt bij een ace of een 0 of 1. Speel tot 15 en draai een passer door.'],
 ['Roep voordat de bal over het net is: geen roep betekent geen punt voor de passers.', 'Spreek de tussenruimtes af: de passer naar wie de bal toe beweegt, neemt hem.'],
 'Makkelijker: twee passers op 5 en 1, de trainer serveert makkelijk vanaf het midden. Moeilijker: de servers mikken bewust op de tussenruimtes.',
 [['P5', Y, (165, 585), (165, 580), (168, 572), (168, 572)], ['P6', Y, (280, 600), (280, 590), (285, 580), (285, 580)], ['P1', Y, (395, 585), (395, 580), (392, 572), (392, 572)],
  ['SV', SV, (335, 375)], ['S1', OPP, (165, 20)], ['S2', OPP, (395, 20)]],
 [(165, 25), (200, 300), (285, 575), (335, 380), (335, 378)], mn=15, need=5))

E(ex(710, 'Verdedigen op de bank: onstabiel en toch rustig', 'tech', ['verdediging'], V,
 'Twee banken staan 3 tot 4 meter van elkaar, de lange kant naar het midden gericht. Op elke bank staat een speler. De overige spelers wachten naast de banken en wisselen om de beurt.',
 'Verdedigen vanaf een smalle, onstabiele ondergrond: dat dwingt je om rustig te blijven staan, je gewicht laag te houden en de bal met één zuiver contact terug te spelen.',
 ['De ene speler gooit de bal naar de speler op de andere bank. Die verdedigt hem bovenhands en speelt hem in één contact terug. Samen 15 keer.', 'Wissel de rollen en doe hetzelfde, nu met de onderarmen.', 'Draai de banken om (de smalle kant boven) en speel 1 en 2 opnieuw.', 'Sluit af door de bal naar elke speler in de rij door te geven. Pas klaar als iedereen aan de beurt is geweest.'],
 ['Zet een bank stevig neer op een vlakke vloer en laat een wachter steunen als dat nodig is.', 'Blijf laag en kijk naar de bal, niet naar je voeten.'],
 'Makkelijker: de bank met de brede kant boven of vanaf de grond starten. Moeilijker: twee ballen tegelijk, of de speler draait na elke terugspeelbal.',
 [['BX1', W, (280, 430)], ['BX2', W, (280, 540)],
  ['P1', Y, (280, 430), (280, 432), (280, 430), (280, 432)], ['P2', Y, (280, 540), (280, 538), (280, 540), (280, 538)], ['P3', Y, (110, 430)], ['P4', Y, (110, 540)]],
 [(280, 428), (280, 534), (280, 432), (280, 538), (280, 434)], mn=10, need=4))

E(ex(711, 'Van het blok naar de aanval: zelf opspelen en slaan', 'spel', ['blok', 'transitie'], V,
 'Een aanvaller staat bij het net, klaar om te blokkeren. Een spelverdeler staat langs het net. Aan de andere kant van het net staan twee verdedigers. Wachtende spelers staan in een rij achter de aanvaller.',
 'Omschakelen van blok naar aanval: de aanvaller komt van het net af, speelt zelf op naar de spelverdeler en valt daarna zelf aan, zodat ook je timing en aanloop geoefend worden.',
 ['De trainer gooit een bal op positie 4. De aanvaller komt van het blok en speelt hem naar de spelverdeler aan het net.', 'De spelverdeler zet terug naar dezelfde aanvaller.', 'De aanvaller valt aan met een volledige aanloop tegen de twee verdedigers.', 'Na elke bal sluit de aanvaller achter in de rij aan. Wissel na 6 ballen met de spelverdeler.'],
 ['Zodra je de bal hebt gespeeld, draai je meteen om en maak je een lange aanloop.', 'Zet de pass hoog genoeg zodat de spelverdeler tijd heeft.'],
 'Makkelijker: de aanvaller vangt de set en gooit hem over. Moeilijker: een blokkeerder staat aan de overkant van het net.',
 [['T', TR, (60, 420)], ['A', Y, (165, 345), (165, 420), (165, 440), (165, 370)], ['SV', SV, (335, 360)], ['Q1', Y, (60, 560)], ['Q2', Y, (60, 600)],
  ['O1', OPP, (165, 120)], ['O2', OPP, (335, 120)]],
 [(65, 415), (165, 425), (335, 365), (165, 375), (170, 150)], mn=15, need=6))

E(ex(712, 'Bloksetting zetten op de pass van de libero', 'tech', ['blok', 'sideout'], H,
 'De trainer staat aan één kant van het net en slaat op de libero aan de andere kant. De libero passt naar de spelverdeler, die kan zetten op buiten of midden. Aan de kant van de trainer staan twee blokkeerders klaar.',
 'De blokkeerders leren hun bloksetting goed te zetten: kijken naar de pass, de keuze van de spelverdeler en de aanloop van de aanvaller, en dan op tijd op de goede plek staan.',
 ['De trainer slaat een bal naar de libero. De libero passt naar de spelverdeler.', 'De spelverdeler zet naar buiten of het midden. De aanvaller valt aan.', 'De blokkeerders zetten hun blok op positie 3 en 4 en passen zich aan de set aan.', 'Breid uit: ook op positie 2 en 6. Wissel na 6 ballen van rol.'],
 ['Kijk eerst naar de pass: pas daarna beslis je waar je gaat staan.', 'Zet je handen over het net en blijf rechtop in de landing.'],
 'Makkelijker: de blokkeerders blijven op de grond en lopen alleen naar de goede plek. Moeilijker: de spelverdeler kiest op het laatste moment of zet vlak achter zijn rug.',
 [['T', TR, (395, 130)], ['B1', OPP, (165, 295)], ['B2', OPP, (280, 295)],
  ['LIB', LIB, (280, 585), (280, 580), (285, 570), (285, 570)], ['SV', SV, (335, 375)], ['A4', Y, (165, 390), (165, 385), (160, 370), (160, 366)], ['MID', Y, (280, 390), (280, 388), (280, 385), (280, 385)]],
 [(395, 135), (285, 560), (335, 376), (160, 366), (170, 200)], mn=15, need=6))
