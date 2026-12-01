# 30-11-2026: verdubbeling ronde 6 (blok en verdediging), uit bron-thread G: n495-n540.
NIEUW_R6G = []
E = NIEUW_R6G.append
# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 6 (thread G): blok en blok-/veldverdediging.
# Techniek n495-n514, spelsituatie n515-n529, zes tegen zes n530-n540.
# Eigen woorden; ideeen uit openbare stukken van getthepancake.com (defense without a middle, teach defense,
# front row progressions, freeball transitioning, hitting lines vs defense, switch the court),
# bestvolleyballdrills.com (timing, angle your block, slide block, step and block, rotation defense)
# en de openbare samenvattingen op theartofcoachingvolleyball.com (rhythm blocking, 4 blocker peels, 3-box,
# 5 vs 5 met een gat in het blok, ball deflection drill, 3 on 6, blocker reading tempo, bunch read, slide,
# off-blockers, transition depth two ball, 5 good touches).
# Verwacht dat E (append op de lijst) en ex(), kleuren (Y, SV, LIB, OPP, TR, W) en niveaus (A, V, H, TOP) al bestaan,
# zoals in extra-verdub1.py. Spelers hebben 4 plekken; alle oefeningen staan op 'vast' (geen automatisch doordraaien),
# behalve n514 (de tekst zegt doordraaien, volgorde in door=).


def _g6v(d):
    d['vast'] = True
    return d


def _g6box(x, nm='TR', bx='BX1', y=300):
    """Trainer op een box aan de overkant (of elders): trainer en box op dezelfde plek."""
    return [[nm, TR, (x, y)], [bx, W, (x, y)]]


# Basisopstelling zes tegen zes (zelfde plekken als extra-verdub1.py, eigen namen zodat dit bestand los te lezen is)
_G6_OWN = {'PL1': (165, 470), 'MID': (280, 400), 'DIA': (420, 410), 'PL2': (165, 590), 'LIB': (280, 590), 'SV': (420, 590)}
_G6_OPP = {'OPL1': (395, 270), 'OMI': (280, 280), 'ODI': (165, 270), 'OPL2': (395, 90), 'OLB': (280, 90), 'OSV': (165, 90)}
_G6_KL = {'SV': SV, 'LIB': LIB}


def _g6six(mv=None, extra=None):
    mv = mv or {}
    out = list(extra or [])
    for n, p in _G6_OWN.items():
        out.append([n, _G6_KL.get(n, Y)] + list(mv.get(n) or [p]))
    for n, p in _G6_OPP.items():
        out.append([n, OPP] + list(mv.get(n) or [p]))
    return out


# Aanval van de overkant over hun positie 4 (x=395), eigen blok met diagonaal + midden, libero verdedigt diagonaal,
# spelverdeler zet op, buitenaanvaller (PL1) slaat de counter.
_G6_VERD = {'OSV': [(250, 300)], 'OPL1': [(395, 322), (395, 300), (395, 290), (395, 285)],
            'DIA': [(420, 410), (400, 352), (410, 400), (420, 410)], 'MID': [(280, 400), (365, 352), (300, 400), (280, 410)],
            'LIB': [(280, 590), (205, 562), (220, 570), (230, 575)], 'SV': [(420, 590), (400, 520), (335, 375), (335, 375)],
            'PL1': [(165, 470), (165, 480), (155, 390), (150, 362)]}
_G6_B_VERD = [(395, 318), (205, 558), (335, 372), (150, 358), (330, 130)]


# ============================================================ TECHNIEK (20 min)
E(_g6v(ex(495, 'Bloktiming: spring na de aanvaller', 'tech', ['blok'], V,
 'Groepjes van drie: een trainer met ballen aan de overkant, een aanvaller aan de overkant op positie 4 en een blokker op positie 2 aan deze kant. De trainer gooit hoge sets, de aanvaller slaat recht op het blok. De blokker springt niet tegelijk met de aanvaller, maar net daarna. Na vijf sprongen wisselen blokker en aanvaller.',
 'Het juiste moment van afzetten leren: wie te vroeg springt, staat al te dalen als de bal komt.',
 ['De trainer gooit een hoge set naar de aanvaller aan de overkant.', 'De aanvaller slaat; de blokker springt pas als de aanvaller van de grond komt en blokt.', 'Het blok kaatst de bal terug, de aanvaller vangt hem op.', 'De aanvaller gooit de bal terug naar de trainer voor de volgende set.'],
 ['Kijk naar de aanvaller, niet naar de bal, op het moment dat je springt.', 'Hoe hoger de set, hoe langer je wacht.'],
 'Moeilijker: de trainer wisselt hoge en snellere sets af. Makkelijker: de aanvaller slaat uit stand vanaf een verhoging.',
 [['TR', TR, (330, 250)], ['AV', OPP, (430, 240), (395, 305), (395, 318), (415, 265)], ['B2', Y, (395, 362), (395, 362), (395, 352), (395, 365)]],
 [(330, 252), (395, 302), (395, 343), (413, 262), (332, 252)])))

E(_g6v(ex(496, 'Buitenhand naar binnen draaien', 'tech', ['blok', 'verdediging'], V,
 'De trainer staat op een box aan de overkant op positie 4. Een blokker staat aan deze kant op positie 2, een verdediger op positie 5. De trainer slaat diagonaal op het blok. De blokker draait zijn buitenhand naar het midden van het veld, zodat de bal terug het veld van de trainer in kaatst en niet langs de zijlijn wegspringt.',
 'Het blok leren richten: met de buitenhand naar binnen blijft de bal in het veld van de tegenstander.',
 ['De trainer slaat vanaf de box diagonaal op de blokker.', 'De blokker draait zijn buitenhand naar binnen: de bal kaatst terug naar de trainer.', 'De trainer slaat de volgende bal diagonaal langs het blok.', 'De verdediger op 5 verdedigt de bal hoog naar het midden.'],
 ['Duim van de buitenhand omhoog en naar het midden gericht.', 'Verdediger: sta naast de schaduw van het blok, niet erachter.'],
 'Moeilijker: de trainer kiest zelf lijn of diagonaal. Makkelijker: de blokker staat al klaar op de juiste plek en springt alleen.',
 _g6box(395) + [['B2', Y, (400, 365), (392, 352), (392, 356), (395, 365)], ['V5', Y, (180, 570), (180, 570), (185, 565), (190, 560)]],
 [(395, 300), (390, 338), (392, 302), (190, 558), (300, 420)])))

E(_g6v(ex(497, 'Glijdend blok: van midden naar buiten', 'tech', ['blok'], V,
 'Aan de overkant gooit de trainer de bal naar een spelverdeler, die opzet naar een aanvaller op positie 4. Aan deze kant staan een middenblokker en een blokker op positie 2. De middenblokker volgt de set met zijwaartse passen (glijden) en springt naast de buitenblokker, zonder gat tussen de handen.',
 'Het voetenwerk van de middenblokker: snel, met de schouders evenwijdig aan het net, en op tijd naast de buitenblokker.',
 ['De trainer gooit de bal naar de spelverdeler aan de overkant.', 'De spelverdeler zet op naar de aanvaller op 4; de middenblokker glijdt zijwaarts mee.', 'De aanvaller slaat in het dubbelblok.', 'Het blok kaatst de bal terug, de aanvaller vangt hem op.'],
 ['Schouders recht naar het net, niet draaien bij het glijden.', 'De buitenblokker zet de plek, de middenblokker sluit aan.'],
 'Moeilijker: de spelverdeler kan ook op het midden of op 2 zetten. Makkelijker: de trainer gooit zelf de set.',
 [['TR', TR, (330, 200)], ['OSV', OPP, (310, 300), (310, 315), (310, 318), (310, 318)], ['AV', OPP, (440, 250), (420, 270), (395, 312), (410, 280)],
  ['MID', Y, (280, 356), (300, 356), (365, 355), (375, 352)], ['B2', Y, (418, 356)]],
 [(330, 202), (310, 318), (395, 312), (390, 338), (410, 275)])))

E(_g6v(ex(498, 'Ritmeblokken: drie blokken achter elkaar', 'tech', ['blok'], H,
 'Twee trainers staan op een box aan de overkant, iets links en iets rechts van het midden. Een blokker staat in het midden. De trainers slaan om de beurt op het blok, snel na elkaar. De blokker landt, schuift een stap en springt meteen weer. Na drie blokken wisselt de blokker.',
 'Controle over het blokvoetenwerk bij herhaling: na de landing direct klaar voor de volgende sprong.',
 ['De eerste trainer slaat vanaf de box op de blokker.', 'De blokker blokt; de bal valt terug naar de tweede trainer.', 'De blokker schuift naar links en blokt de slag van de tweede trainer.', 'De bal kaatst terug; na drie blokken wisselt de blokker.'],
 ['Land op twee voeten, knieen gebogen, handen blijven omhoog.', 'Kleine pas: niet verder schuiven dan nodig.'],
 'Moeilijker: vijf blokken op rij. Makkelijker: de trainers gooien in plaats van slaan.',
 _g6box(330, 'TR1', 'BX1') + _g6box(230, 'TR2', 'BX2') + [['MID', Y, (280, 358), (325, 352), (280, 360), (235, 352)]],
 [(330, 300), (325, 338), (232, 302), (235, 338), (240, 250)])))

E(_g6v(ex(499, 'Blok op de tweede bal van de spelverdeler', 'tech', ['blok'], V,
 'Aan de overkant staan de trainer en een spelverdeler, aan deze kant een blokker op positie 4. De trainer gooit een pass strak naar het net. De spelverdeler speelt de tweede bal meteen over het net, of zet op voor zichzelf. De blokker kijkt naar de handen van de spelverdeler en springt alleen mee als de bal echt over het net komt. Na vijf ballen wisselen spelverdeler en blokker.',
 'Een spelverdeler die bij het net de tweede bal aanvalt, tegenhouden zonder op elke schijnbeweging in te springen.',
 ['De trainer gooit een pass strak naar het net bij de spelverdeler aan de overkant.', 'De spelverdeler speelt de tweede bal over het net; de blokker springt mee en blokt.', 'Het blok kaatst de bal terug, de spelverdeler vangt hem op.', 'De spelverdeler gooit de bal terug naar de trainer.'],
 ['Kijk naar de handen: speelt de spelverdeler met een hand of met twee?', 'Spring recht omhoog, niet in het net.'],
 'Moeilijker: de spelverdeler mag ook een korte set naar een middenaanvaller geven. Makkelijker: de spelverdeler roept vooraf "over".',
 [['TR', TR, (300, 150)], ['OSV', OPP, (250, 250), (200, 318), (200, 320), (210, 292)], ['B4', Y, (180, 362), (190, 360), (198, 352), (190, 362)]],
 [(300, 152), (200, 316), (200, 343), (210, 290), (300, 152)])))

E(_g6v(ex(500, 'Dubbelblok in vieren met wissel', 'tech', ['blok'], H,
 'Vier blokkers: twee paren. Het eerste paar staat aan het net op positie 2 en in het midden, het tweede paar wacht erachter. De trainer staat op een box aan de overkant op positie 4 en slaat in het dubbelblok. Na elk blok draait het eerste paar weg en stapt het tweede paar in.',
 'Samen springen en de handen sluiten, en na de landing snel plaats maken: veel herhalingen in korte tijd.',
 ['De trainer slaat vanaf de box in het dubbelblok.', 'Het blok kaatst de bal terug naar de trainer.', 'Het eerste paar draait weg, het tweede paar stapt in en de trainer slaat opnieuw.', 'Het tweede paar blokt de bal terug.'],
 ['Buitenblokker zet de plek, middenblokker sluit aan.', 'Wegdraaien naar achteren, niet langs het net.'],
 'Moeilijker: de trainer slaat soms langs het blok en een vijfde speler verdedigt. Makkelijker: alleen blokken uit stand, zonder sprong.',
 _g6box(395) + [['B2', Y, (410, 360), (395, 352), (450, 395), (455, 450)], ['MID', Y, (300, 360), (360, 352), (270, 395), (265, 450)],
                ['W2', Y, (395, 440), (395, 440), (395, 395), (395, 352)], ['WM', Y, (345, 445), (345, 445), (355, 395), (360, 352)]],
 [(395, 300), (378, 343), (395, 302), (380, 343), (395, 290)])))

E(_g6v(ex(501, 'Snel of hoog: lees het tempo', 'tech', ['blok'], H,
 'Aan de overkant staan een spelverdeler, een middenaanvaller en een aanvaller op positie 4; de trainer gooit de pass in. Aan deze kant staan een middenblokker en een blokker op positie 2. De spelverdeler kiest een snelle bal op het midden of een hoge bal naar buiten. De middenblokker blijft staan tot hij de set ziet en gaat dan mee.',
 'De middenblokker leert niet te gokken: eerst de set lezen (snel of hoog), dan pas bewegen.',
 ['De trainer gooit een pass naar de spelverdeler aan de overkant.', 'De spelverdeler zet op: snel op het midden of hoog naar buiten (hier buiten).', 'De middenblokker leest de hoge bal, schuift mee en blokt samen met de blokker op 2.', 'Het blok kaatst de bal terug in het veld van de overkant.'],
 ['Kijk naar de handen van de spelverdeler, niet naar de middenaanvaller die springt.', 'Bij een snelle bal: meteen recht omhoog.'],
 'Moeilijker: de spelverdeler mag ook naar positie 2 zetten. Makkelijker: de spelverdeler roept vooraf hardop welke bal komt.',
 [['TR', TR, (280, 150)], ['OSV', OPP, (300, 250), (310, 318), (310, 318), (310, 318)], ['OMI', OPP, (250, 270), (285, 300), (290, 312), (280, 280)],
  ['OPL', OPP, (440, 250), (420, 270), (395, 312), (410, 280)], ['MID', Y, (280, 356), (280, 356), (330, 355), (370, 352)], ['B2', Y, (415, 356)]],
 [(280, 152), (310, 316), (395, 312), (385, 338), (390, 250)])))

E(_g6v(ex(502, 'Landen en omdraaien na het blok', 'tech', ['blok', 'verdediging'], V,
 'De trainer staat op een box aan de overkant op positie 4. Een blokker staat aan deze kant op positie 2, een spelverdeler bij het net. De trainer slaat net langs de handen van het blok. De blokker landt in balans, draait zich om naar de bal en speelt hem alsnog hoog naar de spelverdeler.',
 'Een blok is pas klaar als je weer staat: goed landen en meteen meedoen in de verdediging.',
 ['De trainer slaat vanaf de box net langs de handen van de blokker.', 'De blokker landt in balans, draait zich om en loopt naar de bal achter zich.', 'Hij speelt de bal onderarms hoog naar de spelverdeler.', 'De spelverdeler vangt de bal en gooit hem terug naar de trainer.'],
 ['Land op twee voeten, niet in het net vallen.', 'Draai over de schouder aan de kant van de bal.'],
 'Moeilijker: de trainer slaat soms vol in het blok en soms erlangs. Makkelijker: de blokker springt niet, maar blokt uit stand.',
 _g6box(395) + [['B2', Y, (395, 360), (395, 352), (400, 420), (400, 420)], ['SV', SV, (320, 380)]],
 [(395, 300), (400, 338), (400, 416), (320, 377), (395, 302)])))

E(_g6v(ex(503, 'Dicht de naad tussen twee blokkers', 'tech', ['blok', 'verdediging'], V,
 'De trainer staat op een box aan de overkant, tussen het midden en positie 4 van de overkant. Aan deze kant staan twee blokkers naast elkaar en een verdediger op 6. De trainer slaat precies tussen de twee blokkers door. De blokkers houden de binnenhanden dicht tegen elkaar, zodat er geen gat is.',
 'Het dubbelblok sluiten: de naad tussen de twee blokkers is de plek waar een aanvaller het liefst doorheen slaat.',
 ['De trainer slaat vanaf de box tussen de twee blokkers door.', 'De blokkers houden de handen tegen elkaar: de bal kaatst terug naar de trainer.', 'De trainer slaat de volgende bal; nu gaat hij door de naad.', 'De verdediger op 6 speelt de bal hoog terug naar de trainer.'],
 ['Binnenhanden schuin naar elkaar toe, duimen bijna tegen elkaar.', 'Verdediger: kijk door de naad naar de slagarm.'],
 'Moeilijker: de trainer slaat soms langs de buitenkant. Makkelijker: de blokkers blokken uit stand.',
 _g6box(360) + [['B2', Y, (400, 360), (392, 352), (392, 356), (395, 362)], ['MID', Y, (330, 360), (340, 352), (340, 356), (335, 362)], ['V6', Y, (330, 570), (330, 570), (330, 560), (330, 565)]],
 [(360, 300), (366, 338), (360, 302), (330, 556), (360, 302)])))

E(_g6v(ex(504, 'Zacht blok: de bal afremmen', 'tech', ['blok', 'verdediging'], V,
 'De trainer staat op een box aan de overkant op positie 4 en slaat hard op het blok. De blokker op 2 is kleiner dan de aanvaller en kantelt de handen iets naar achteren: de bal wordt afgeremd en gaat omhoog. De verdediger op 1 speelt de bal naar de spelverdeler, die opzet voor de blokker.',
 'Voor kleinere blokkers: ook zonder de bal terug te slaan maak je de aanval onschadelijk door hem af te remmen.',
 ['De trainer slaat vanaf de box hard op het blok.', 'De blokker kantelt de handen naar achteren en remt de bal af omhoog.', 'De verdediger op 1 speelt de afgeremde bal naar de spelverdeler.', 'De spelverdeler zet op voor de blokker, die na de landing aanloopt en slaat.'],
 ['Handen stevig, polsen naar achteren gekanteld.', 'Verdediger: blijf laag, de afgeremde bal komt vaak kort achter het blok.'],
 'Moeilijker: de trainer kiest tussen hard en een tip. Makkelijker: de trainer gooit in plaats van slaat.',
 _g6box(395) + [['B2', Y, (395, 360), (395, 352), (400, 395), (420, 400)], ['V1', Y, (395, 560), (400, 520), (400, 470), (400, 480)], ['SV', SV, (320, 380)]],
 [(395, 300), (395, 338), (400, 466), (320, 377), (410, 365)])))

E(_g6v(ex(505, 'Buitenhand binnen de antenne', 'tech', ['blok'], H,
 'De trainer staat aan de overkant en gooit hoge ballen dicht bij de antenne naar een aanvaller op hun positie 2. Aan deze kant blokt een speler op positie 4. De aanvaller probeert de buitenhand van het blok te raken, zodat de bal buiten het veld valt. De blokker houdt die hand binnen de antenne en draait hem naar het veld.',
 'Niet laten gebruiken: een aanvaller bij de antenne zoekt de buitenhand van het blok. Met de hand binnen de antenne mislukt dat.',
 ['De trainer gooit een hoge bal dicht bij de antenne naar de aanvaller aan de overkant.', 'De aanvaller slaat op de buitenhand; de blokker houdt die hand binnen de antenne en blokt.', 'Het blok kaatst de bal terug, de aanvaller vangt hem op.', 'De aanvaller gooit de bal terug naar de trainer.'],
 ['De buitenhand blijft net binnen de antenne, niet erbuiten.', 'Liever de bal laten gaan dan je hand naar buiten steken.'],
 'Moeilijker: de aanvaller mag ook diagonaal slaan. Makkelijker: de aanvaller slaat uit stand.',
 [['TR', TR, (250, 200)], ['AV', OPP, (200, 250), (160, 310), (160, 318), (180, 262)], ['B4', Y, (165, 362), (165, 362), (155, 352), (165, 362)]],
 [(250, 202), (160, 308), (152, 338), (180, 260), (250, 202)])))

E(_g6v(ex(506, 'Eén blokker, drie plekken', 'tech', ['blok'], V,
 'De trainer loopt aan de overkant met een bal langs het net en slaat vanaf positie 4, het midden of positie 2 (van de overkant). Eén blokker aan deze kant volgt de trainer en blokt steeds recht tegenover de slagarm. Na drie blokken wisselt de blokker.',
 'Snel de goede plek kiezen: steeds tegenover de slagarm van de aanvaller, met korte passen langs het net.',
 ['De trainer slaat vanaf positie 4 aan de overkant; de blokker blokt op 2.', 'De bal kaatst terug, de trainer loopt naar het midden en vangt hem.', 'De trainer slaat vanuit het midden, de blokker schuift en blokt op 3.', 'De bal kaatst terug naar de trainer, die daarna naar 2 loopt voor de volgende bal.'],
 ['Blokker: kijk naar de slagarm, niet naar het hoofd.', 'Korte zijwaartse passen, schouders recht naar het net.'],
 'Moeilijker: de trainer kiest zelf de volgorde. Makkelijker: de trainer gooit de bal over het net in plaats van te slaan.',
 [['TR', TR, (395, 300), (395, 300), (280, 300), (280, 300)], ['B', Y, (395, 362), (395, 352), (330, 360), (280, 352)]],
 [(395, 300), (395, 338), (282, 302), (280, 338), (282, 302)])))

E(_g6v(ex(507, 'Kruispas naar de antenne', 'tech', ['blok'], H,
 'Een middenblokker staat in het midden aan het net. De trainer staat op een box aan de overkant op positie 4. De trainer gooit de bal hoog op voor zichzelf; de middenblokker gaat met een open pas, een kruispas en een sluitpas naar de antenne op positie 2 en springt. Daarna slaat de trainer in het blok.',
 'Het voetenwerk van de middenblokker over de hele afstand: in drie passen van het midden naar de antenne.',
 ['De middenblokker staat in het midden; de trainer gooit de bal hoog op voor zichzelf.', 'De blokker maakt een open pas, een kruispas en een sluitpas naar de antenne en springt.', 'De trainer slaat de bal in het blok.', 'Het blok kaatst de bal terug; de blokker loopt terug naar het midden.'],
 ['De kruispas gaat voor het lichaam langs, de heupen blijven naar het net.', 'Laatste pas kort en stevig: dan spring je recht omhoog.'],
 'Moeilijker: ook naar positie 4 (links). Makkelijker: alleen het voetenwerk, zonder sprong.',
 _g6box(400) + [['MID', Y, (280, 356), (300, 356), (395, 352), (400, 352)]],
 [(400, 300), (400, 280), (400, 280), (400, 343), (395, 290)])))

E(_g6v(ex(508, 'Blokker kijkt: pass, spelverdeler, aanvaller', 'tech', ['blok'], H,
 'Aan de overkant gooit de trainer een bal naar een passer; daar staan ook een spelverdeler en een aanvaller op positie 4. Aan deze kant staan twee blokkers. Bij elke balaanraking roepen de blokkers waar ze naar kijken: "pass", "spelverdeler", "aanvaller".',
 'De kijkvolgorde van een blokker: eerst de pass, dan de spelverdeler, dan de aanvaller. Wie alleen naar de bal kijkt, is te laat.',
 ['De trainer gooit een bal naar de passer aan de overkant; de blokkers kijken naar de pass.', 'De passer speelt de bal naar de spelverdeler; nu kijken de blokkers naar de spelverdeler.', 'De spelverdeler zet op naar buiten; de blokkers volgen de set en kijken naar de aanvaller.', 'De aanvaller slaat in het dubbelblok.'],
 ['Roep hardop waar je naar kijkt: dan hoort de trainer of je op tijd bent.', 'Bij de slag kijk je naar de slagarm.'],
 'Moeilijker: de spelverdeler kan ook een tweede bal over het net spelen. Makkelijker: zonder sprong, alleen kijken en verplaatsen.',
 [['TR', TR, (450, 150)], ['OPA', OPP, (280, 130), (280, 125), (280, 125), (280, 125)], ['OSV', OPP, (300, 250), (305, 300), (310, 318), (310, 318)],
  ['OAV', OPP, (440, 250), (440, 250), (420, 270), (395, 312)], ['B2', Y, (400, 356)], ['MID', Y, (280, 356), (280, 356), (300, 356), (365, 352)]],
 [(448, 152), (280, 128), (310, 316), (395, 312), (385, 340)])))

E(_g6v(ex(509, 'Staand verdedigen: platform stil en schuin', 'tech', ['verdediging'], A,
 'De trainer staat op een box aan de overkant op positie 4 en slaat diagonaal op een verdediger op positie 5. Bij het net staat een spelverdeler. De verdediger beweegt niet meer op het moment van de slag, houdt het platform stil en kantelt het naar het net, zodat de bal vanzelf naar de spelverdeler gaat. Na tien ballen wisselt de verdediger.',
 'Een harde bal verdedig je niet door te zwaaien, maar door stil te staan en je platform de goede kant op te zetten.',
 ['De trainer slaat vanaf de box diagonaal op de verdediger op 5.', 'De verdediger staat stil en laag en speelt de bal met een schuin platform naar de spelverdeler.', 'De spelverdeler vangt de bal en gooit hem terug naar de trainer.', 'De trainer slaat de volgende bal; na tien ballen wisselt de verdediger.'],
 ['Gewicht op de voorvoeten, schouders voor de knieen.', 'Het platform wijst naar de plek waar de bal heen moet.'],
 'Moeilijker: de trainer slaat harder of wisselt lijn en diagonaal. Makkelijker: de trainer gooit de bal van dichtbij.',
 _g6box(395) + [['V5', Y, (170, 568)], ['SV', SV, (335, 378)]],
 [(395, 300), (170, 562), (335, 374), (395, 302), (172, 565)])))

E(_g6v(ex(510, 'Doorlopen naar de bal', 'tech', ['verdediging'], A,
 'De trainer staat aan het net aan deze kant en gooit de bal drie meter naast een verdediger. De verdediger loopt in een rechte lijn door de bal heen en speelt hem in het lopen hoog naar de spelverdeler, zonder te duiken. Daarna gooit de trainer naar de andere kant.',
 'Een bal buiten je bereik halen door door te lopen in plaats van te gaan liggen: sneller weer op je benen.',
 ['De trainer gooit de bal drie meter naast de verdediger.', 'De verdediger loopt door de bal heen en speelt hem hoog naar de spelverdeler.', 'De spelverdeler vangt de bal en gooit hem naar de trainer.', 'De trainer gooit de volgende bal naar de andere kant.'],
 ['Loop door na het spelen: niet stoppen voor de bal.', 'Platform schuin naar het net, ook in het lopen.'],
 'Moeilijker: de trainer gooit verder weg of slaat. Makkelijker: de verdediger mag een stap dichterbij beginnen.',
 [['TR', TR, (280, 385)], ['V', Y, (280, 570), (370, 560), (370, 560), (280, 570)], ['SV', SV, (340, 378)]],
 [(280, 385), (370, 556), (340, 374), (282, 386), (190, 560)])))

E(_g6v(ex(511, 'Van basis naar leesplek', 'tech', ['verdediging'], V,
 'Drie verdedigers staan in hun basisplek op 1, 6 en 5, een spelverdeler bij het net. De trainer staat op een box aan de overkant op positie 4. Klapt de trainer op de bal, dan schuiven de verdedigers naar hun leesplek voor een aanval over buiten. Daarna slaat de trainer op een van de drie.',
 'Weten waar je moet staan en wanneer je moet gaan: eerst de basis, bij de set naar de leesplek, stilstaan bij de slag.',
 ['De trainer klapt op de bal en de verdedigers schuiven van hun basis naar hun leesplek.', 'De trainer slaat vanaf de box op een van de drie verdedigers.', 'Die verdediger speelt de bal hoog naar de spelverdeler.', 'De spelverdeler vangt en gooit de bal terug; iedereen loopt terug naar de basis.'],
 ['Op tijd stilstaan: bij de slag sta je, je loopt niet meer.', 'De verdediger op 1 staat in de lijn, de verdediger op 5 in de diagonaal.'],
 'Moeilijker: de trainer slaat ook vanuit het midden. Makkelijker: de trainer gooit in plaats van slaat.',
 _g6box(395) + [['V1', Y, (395, 540), (420, 580), (420, 580), (395, 540)], ['V6', Y, (280, 500), (280, 600), (280, 600), (280, 500)],
                ['V5', Y, (165, 540), (190, 570), (190, 570), (165, 540)], ['SV', SV, (335, 378)]],
 [(395, 300), (395, 300), (190, 566), (335, 374), (395, 302)])))

E(_g6v(ex(512, 'De eerste stap telt', 'tech', ['verdediging'], A,
 'De trainer staat aan deze kant aan het net, een verdediger in het midden van het achterveld, een tweede speler wacht aan de zijkant. De trainer wijst naar links of rechts; de verdediger zet meteen een snelle eerste stap die kant op. Daarna gooit de trainer de bal een stap verder.',
 'Een snelle, lage eerste stap in de goede richting: die bepaalt of je de bal haalt.',
 ['De trainer wijst naar links of rechts; de verdediger zet meteen een snelle eerste stap die kant op.', 'De trainer gooit de bal een stap verder de gekozen kant op.', 'De verdediger speelt de bal terug naar de trainer.', 'Na tien ballen wisselt de verdediger met de wachtende speler.'],
 ['De eerste stap is laag en kort, met de voet aan de kant van de bal.', 'Niet eerst rechtop gaan staan.'],
 'Moeilijker: de trainer wijst en gooit dan soms de andere kant op. Makkelijker: de trainer zegt vooraf welke kant.',
 [['TR', TR, (280, 400)], ['V', Y, (280, 560), (240, 562), (215, 565), (280, 560)], ['WS', Y, (470, 600)]],
 [(280, 400), (280, 400), (215, 560), (282, 402), (282, 402)])))

E(_g6v(ex(513, 'Bovenhands verdedigen van een harde bal', 'tech', ['verdediging'], V,
 'De trainer staat op een box aan de overkant in het midden en slaat een harde bal op schouderhoogte naar een verdediger op 6. De verdediger verdedigt bovenhands met stevige handen en speelt de bal hoog naar de spelverdeler. Na acht ballen wisselen de rollen.',
 'Een bal die te hoog komt voor je onderarmen toch netjes verdedigen: bovenhands, met harde handen en een stevige houding.',
 ['De trainer slaat vanaf de box een harde bal op schouderhoogte naar de verdediger.', 'De verdediger verdedigt bovenhands met stevige handen hoog naar de spelverdeler.', 'De spelverdeler speelt de bal terug naar de trainer.', 'De trainer slaat de volgende bal; na acht ballen wisselen de rollen.'],
 ['Handen voor het voorhoofd, vingers stevig en iets naar achteren.', 'Een stap naar achteren als de bal hoog komt.'],
 'Moeilijker: de trainer wisselt hoge en lage ballen af. Makkelijker: de trainer gooit de bal.',
 _g6box(280) + [['V', Y, (280, 560)], ['SV', SV, (335, 378)]],
 [(280, 300), (280, 555), (335, 374), (282, 302), (280, 555)])))

E(ex(514, 'Verdedigen, opzetten, aanvallen: drie rollen', 'tech', ['verdediging', 'transitie'], V,
 'Drietallen. De trainer staat op een box aan de overkant op positie 4. De verdediger staat in het achterveld, de opzetter bij het net en de aanvaller op positie 4. De trainer slaat op de verdediger, die de bal naar de opzetter speelt; de opzetter zet op en de aanvaller slaat over het net. Na drie ballen draaien de rollen door.',
 'De hele omschakeling na een verdediging, en iedereen oefent elke rol: verdedigen, opzetten en aanvallen.',
 ['De trainer slaat vanaf de box op de verdediger.', 'De verdediger speelt de bal hoog naar de opzetter bij het net.', 'De opzetter zet op naar de aanvaller op 4.', 'De aanvaller slaat over het net; na drie ballen draaien de rollen door.'],
 ['Verdedig hoog en naar het midden: dat geeft de opzetter tijd.', 'Aanvaller: eerst naar de 3-meterlijn, dan pas aanlopen.'],
 'Moeilijker: de trainer slaat harder en de aanvaller moet langs een blok. Makkelijker: de trainer gooit de bal.',
 _g6box(395) + [['V', Y, (300, 565)], ['ST', Y, (335, 378)], ['AV', Y, (165, 430), (165, 430), (150, 400), (150, 362)]],
 [(395, 300), (300, 560), (335, 374), (150, 358), (300, 150)], door=['V', 'ST', 'AV']))

# ============================================================ SPELSITUATIE (20 min)
E(_g6v(ex(515, 'Verdedigen zonder middenblokker', 'spel', ['verdediging', 'blok'], H,
 'Aan de overkant staan een spelverdeler en een aanvaller op positie 4; de trainer gooit de pass in. Aan deze kant staat een team van zes. De middenblokker springt bewust mee met de spelverdeler (alsof hij de tweede bal verwacht), zodat er buiten maar één blokker staat. De verdedigers passen hun plek aan om het gat in het blok op te vangen.',
 'Voorbereid zijn op een verkeerde keuze van de middenblokker: ook met één blokker blijft het veld gedekt.',
 ['De trainer gooit de bal naar de spelverdeler aan de overkant; de middenblokker springt mee met de spelverdeler.', 'De spelverdeler zet op naar buiten: er staat maar één blokker.', 'De aanvaller slaat langs het enkele blok diagonaal; de verdedigers sluiten het gat.', 'De libero verdedigt hoog naar het midden en het team speelt de bal terug over het net.'],
 ['De voorspeler op 4 valt af naar de 3-meterlijn voor de tip.', 'De libero schuift naar het gat naast het blok.'],
 'Moeilijker: de spelverdeler mag ook de tweede bal over het net spelen. Makkelijker: de aanvaller slaat uit stand.',
 [['TR', TR, (280, 150)], ['OSV', OPP, (300, 250), (300, 318), (300, 318), (300, 318)], ['OAV', OPP, (440, 250), (420, 270), (395, 312), (410, 280)],
  ['DIA', Y, (395, 356), (395, 356), (395, 352), (400, 365)], ['MID', Y, (290, 380), (300, 352), (310, 365), (300, 390)],
  ['PL4', Y, (165, 390), (175, 420), (185, 450), (185, 450)], ['SV', SV, (395, 580), (395, 580), (420, 560), (400, 500)],
  ['LIB', LIB, (280, 585), (280, 585), (240, 540), (235, 535)], ['PL5', Y, (165, 580), (165, 580), (175, 575), (175, 575)]],
 [(280, 152), (300, 316), (395, 312), (232, 532), (330, 380)])))

E(_g6v(ex(516, 'Aanvalsrijen tegen de verdediging', 'spel', ['verdediging', 'aanval'], V,
 'Aan de overkant staan een spelverdeler en twee rijen aanvallers, op positie 4 en op positie 2; de trainer gooit de pass in. Aan deze kant staat een team van zes dat blokt, verdedigt en de bal terugspeelt. Na vijf goede counters wisselen voor- en achterspelers aan deze kant van plek.',
 'De verdediging leert zich aanpassen aan twee aanvalsplekken, terwijl de aanvallers veel herhalingen krijgen.',
 ['De trainer gooit een bal naar de spelverdeler aan de overkant.', 'De spelverdeler zet op naar de aanvaller op 4 of op 2 (hier 4).', 'De aanvaller slaat; het team blokt met twee en de libero verdedigt.', 'De libero speelt de bal naar de spelverdeler; na vijf counters wisselen voor en achter.'],
 ['Kijk bij de set meteen welke aanvaller het wordt en schuif mee.', 'Spelverdeler aan de overkant: wissel af, niet steeds dezelfde kant.'],
 'Moeilijker: er komt een middenaanvaller bij aan de overkant. Makkelijker: de aanvallers slaan uit stand.',
 [['TR', TR, (470, 200)], ['OSV', OPP, (300, 250), (300, 318), (300, 318), (300, 318)], ['OA4', OPP, (440, 250), (420, 270), (395, 312), (410, 280)],
  ['OA2', OPP, (165, 260)], ['OW', OPP, (480, 290)],
  ['DIA', Y, (395, 390), (395, 360), (395, 352), (400, 380)], ['MID', Y, (280, 390), (320, 360), (360, 352), (290, 400)],
  ['PL4', Y, (165, 390), (175, 430), (185, 450), (185, 450)], ['SV', SV, (395, 580), (410, 570), (390, 500), (335, 380)],
  ['LIB', LIB, (280, 585), (290, 575), (300, 565), (300, 565)], ['PL5', Y, (165, 580), (175, 570), (185, 560), (185, 560)]],
 [(468, 202), (300, 316), (395, 312), (300, 560), (335, 376)])))

E(_g6v(ex(517, 'Dekken en wisselen van veld', 'spel', ['blok', 'aanval'], V,
 'Aan deze kant staan een spelverdeler, een aanvaller op positie 4 en drie dekkers; de trainer staat aan de zijkant met ballen. Aan de overkant staan twee blokkers. De aanvaller slaat in het blok en de dekkers vangen de teruggekaatste bal op in een halve cirkel rond de aanvaller. Na drie goede dekkingen wisselen de groepen van veld.',
 'Veel herhalingen in de blokdekking: laag staan, dicht bij de aanvaller, en de bal hoog terugspelen voor een nieuwe aanval.',
 ['De trainer gooit de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten; de anderen sluiten aan in de dekking.', 'De aanvaller slaat in het dubbelblok van de overkant en de bal komt terug bij een dekker.', 'De dekker speelt de bal hoog naar de spelverdeler; na drie dekkingen wisselen de groepen van veld.'],
 ['Dekkers kijken naar de handen van het blok, niet naar de aanvaller.', 'Eén dekker dichtbij, twee verder weg: samen een halve cirkel.'],
 'Moeilijker: de blokkers mogen ook de bal laten gaan en de aanvaller moet scoren. Makkelijker: de blokkers staan op een vaste plek en springen niet.',
 [['TR', TR, (480, 470)], ['SV', SV, (335, 378)], ['OH', Y, (165, 430), (160, 400), (152, 362), (160, 380)],
  ['DK1', Y, (250, 450), (215, 430), (200, 425), (200, 425)], ['DK2', Y, (280, 560), (235, 500), (210, 485), (215, 485)],
  ['DK3', Y, (395, 520), (300, 470), (262, 445), (262, 445)], ['OB2', OPP, (165, 328)], ['OB3', OPP, (210, 328)]],
 [(478, 470), (335, 374), (152, 358), (200, 420), (335, 374)])))

E(_g6v(ex(518, 'Basis naar verdediging tegen de box', 'spel', ['verdediging'], A,
 'Een team van zes staat in de basisopstelling. De trainer staat op een box aan de overkant op positie 2. Klapt de trainer op de bal, dan schuift het team naar de verdediging; daarna slaat de trainer op de verdediging en speelt het team pass, set en aanval terug. Vier rondes van drie minuten: aanval over rechts, over het midden, over buiten en tot slot een vrije bal.',
 'Waar moet ik staan en wanneer moet ik gaan? Rustig opbouwen tot iedereen de looplijnen naar de verdediging kent.',
 ['De trainer klapt op de bal en het team schuift van de basis naar de verdediging.', 'De trainer slaat vanaf de box op de verdediger op 5.', 'De verdediger speelt de bal naar de spelverdeler.', 'De spelverdeler zet op en het team slaat de bal over het net.'],
 ['Geef jezelf tijd: eerst de looplijn goed, dan pas de bal.', 'Iedereen speelt de bal twee tot drie keer voor er gewisseld wordt.'],
 'Moeilijker: de trainer slaat sneller na de klap. Makkelijker: de trainer gooit in plaats van slaat. Sluit af met de vrije bal, dan eindigt het positief.',
 _g6box(165) + [['PL4', Y, (165, 390), (165, 352), (165, 356), (160, 380)], ['MID', Y, (280, 390), (205, 352), (220, 370), (280, 395)],
                ['DIA', Y, (395, 390), (380, 450), (380, 450), (395, 400)], ['SV', SV, (395, 580), (410, 560), (350, 490), (335, 378)],
                ['LIB', LIB, (280, 585), (300, 585), (300, 585), (290, 560)], ['PL5', Y, (165, 580), (165, 565), (170, 565), (170, 560)]],
 [(165, 300), (165, 300), (165, 560), (335, 374), (300, 150)])))

E(_g6v(ex(519, 'Aanvaller wordt blokkeerder', 'spel', ['blok', 'aanval'], A,
 'Drie aanvallers staan aan deze kant op de 3-meterlijn (op 4, 3 en 2), drie blokkers aan de overkant aan het net; de overige spelers wachten in een rij achter de blokkers. De trainer staat bij het net aan deze kant en gooit sets; aan de overkant staat een ballenkar. Wie geslagen heeft, haalt zijn bal op, legt hem in de kar en sluit aan in de rij; de blokker tegenover hem kruipt onder het net door en wordt de nieuwe aanvaller.',
 'Aanvallen, blokken en communiceren in één doorlopende oefening: de trainer gooit alleen naar wie roept.',
 ['De trainer gooit een set naar de aanvaller op 4.', 'De aanvaller slaat en de blokker tegenover hem blokt.', 'De aanvaller haalt de bal op aan de overkant en legt hem in de kar; de blokker kruipt onder het net door naar de aanvalsrij.', 'Een speler uit de rij neemt de lege blokplek in; daarna is de volgende aanvaller aan de beurt.'],
 ['Alleen wie "ik" roept, krijgt de set.', 'Ballen in de kar leggen, niet gooien.'],
 'Moeilijker: de aanvallers staan eerst aan het net en lopen eerst af (omschakelen van blok naar aanval). Makkelijker: de blokkers blokken uit stand.',
 [['TR', TR, (340, 390)], ['KAR', W, (335, 230)], ['A4', Y, (165, 440), (160, 372), (160, 380), (205, 285)],
  ['A3', Y, (280, 440)], ['A2', Y, (395, 440)],
  ['OB2', OPP, (165, 328), (165, 328), (165, 330), (165, 440)], ['OB3', OPP, (280, 328)], ['OB4', OPP, (395, 328)],
  ['OW', OPP, (240, 200), (240, 200), (220, 230), (165, 328)]],
 [(340, 390), (160, 368), (165, 334), (205, 282), (205, 282)])))

E(_g6v(ex(520, 'Kantelbal: blokken of afvallen?', 'spel', ['blok', 'transitie'], V,
 'Drie voorspelers staan aan het net, de spelverdeler achter op positie 1. De trainer staat aan de overkant en gooit afwisselend een bal vlak over het net of een diepe vrije bal. Bij een bal vlak over het net blijven de voorspelers staan en slaan of drukken hem meteen terug; bij een diepe bal vallen ze af naar de 3-meterlijn en komt de spelverdeler naar het net.',
 'Snel lezen wat de bal doet: blijven en aanvallen aan het net, of afvallen en een aanval opbouwen.',
 ['De trainer gooit een bal vlak over het net.', 'De middenspeler leest dat de bal bij het net blijft en slaat hem direct terug naar de trainer.', 'De trainer gooit nu een diepe vrije bal; de voorspelers vallen af en de spelverdeler komt naar het net.', 'De speler die de bal krijgt, passt naar de spelverdeler.'],
 ['Roep "vrij" bij een diepe bal: dan weet iedereen dat er afgevallen wordt.', 'Bij de bal vlak over het net: handen omhoog, niet wachten.'],
 'Moeilijker: een speler aan de overkant speelt de bal over in plaats van de trainer. Makkelijker: de trainer roept vooraf "kort" of "diep".',
 [['TR', TR, (280, 200)], ['PL4', Y, (165, 356), (165, 358), (175, 450), (175, 450)], ['MID', Y, (280, 356), (280, 356), (280, 440), (280, 440)],
  ['DIA', Y, (395, 356), (395, 358), (400, 450), (400, 450)], ['SV', SV, (395, 580), (395, 580), (370, 470), (335, 378)]],
 [(280, 202), (285, 346), (282, 205), (175, 446), (335, 374)])))

E(_g6v(ex(521, 'Vijf tegen vijf zonder midden', 'spel', ['blok', 'verdediging'], H,
 'Vijf tegen vijf: aan beide kanten ontbreekt de middenblokker. De trainer gooit de bal in. Elke aanval wordt door één blokker verdedigd, en de vier anderen moeten het gat naast het blok dekken. Speel rally\'s tot 15.',
 'Een tegen een blokken en als verdediging rond een dun blok staan: wie dekt het gat?',
 ['De trainer gooit een bal naar de spelverdeler aan de overkant.', 'De spelverdeler zet op naar de aanvaller op 4.', 'De aanvaller slaat; aan deze kant blokt de diagonaal alleen en de libero dekt het gat.', 'De libero verdedigt naar de spelverdeler en de rally gaat door.'],
 ['De blokker sluit de lijn, de verdedigers nemen de diagonaal.', 'Praat: wie neemt de tip, wie de harde bal?'],
 'Moeilijker: een punt na een blok telt dubbel. Makkelijker: speel met zes, maar de middenblokker mag niet blokken.',
 [['TR', TR, (490, 200)], ['OSV', OPP, (250, 200), (300, 318), (300, 318), (300, 318)], ['OPL4', OPP, (440, 250), (420, 270), (395, 312), (410, 280)],
  ['ODI', OPP, (165, 290)], ['OLB', OPP, (280, 95)], ['OPL5', OPP, (395, 95)],
  ['DIA', Y, (395, 390), (395, 360), (395, 352), (400, 380)], ['PL4', Y, (165, 390), (175, 420), (185, 445), (185, 445)],
  ['SV', SV, (395, 560), (400, 560), (380, 480), (335, 380)], ['LIB', LIB, (280, 585), (270, 570), (245, 545), (245, 545)], ['PL5', Y, (165, 580), (170, 575), (175, 570), (175, 570)]],
 [(488, 202), (300, 316), (395, 312), (245, 540), (335, 376)])))

E(_g6v(ex(522, 'Drie blokkers tegen zes aanvallers', 'spel', ['blok'], H,
 'Aan deze kant staan alleen drie blokkers. Aan de overkant staat een volledig team van zes. De trainer gooit vanaf deze kant een vrije bal naar de overkant, die pass, set en aanval speelt. De blokkers lezen de spelverdeler en kiezen: met drie, met twee of alleen.',
 'De beslissingen van het blok: lezen, kiezen en aansluiten, met de hele overkant als echte aanval.',
 ['De trainer gooit een vrije bal over het net naar de overkant.', 'De achterspeler passt naar hun spelverdeler.', 'De spelverdeler zet op naar een van de drie aanvallers (hier het midden); de blokkers lezen en sluiten aan.', 'De middenaanvaller slaat in het blok van de drie.'],
 ['Blokkers starten dicht bij elkaar en gaan pas na de set.', 'Een blokpunt telt voor de blokkers, een aanvalspunt voor de overkant.'],
 'Moeilijker: de overkant mag ook de pijp spelen. Makkelijker: de spelverdeler zet alleen buiten en midden.',
 [['TR', TR, (480, 600)], ['PL4', Y, (165, 356), (165, 356), (230, 356), (245, 352)], ['MID', Y, (280, 356), (280, 356), (282, 356), (285, 352)],
  ['DIA', Y, (395, 356), (395, 356), (330, 356), (322, 352)],
  ['OPL4', OPP, (395, 290)], ['OMI', OPP, (280, 290), (280, 280), (285, 300), (285, 312)], ['ODI', OPP, (165, 290)],
  ['OPL5', OPP, (395, 95)], ['OLB', OPP, (280, 95), (280, 120), (280, 120), (280, 120)], ['OSV', OPP, (165, 95), (220, 200), (330, 318), (330, 318)]],
 [(478, 600), (280, 124), (328, 314), (285, 312), (285, 340)])))

E(_g6v(ex(523, 'Acht goede transities: ballen van de blokhanden', 'spel', ['verdediging', 'blok'], H,
 'Een team van zes staat in de verdediging. Twee trainers staan op een box aan de overkant, bij positie 4 en bij positie 2. Om de beurt slaan ze tegen de handen van het blok, tippen ze of slaan ze erlangs. Na elke verdediging speelt het team een aanval over het net. Het team is klaar na acht goede transities.',
 'Klaar zijn voor ballen die van de blokhanden ketsen: die gaan alle kanten op, ook diep en buiten het veld.',
 ['De trainer op de box bij 4 slaat de bal tegen de buitenhand van het blok.', 'De bal ketst hoog en diep het veld in; de libero haalt hem.', 'De libero speelt de bal hoog naar het net, waar de spelverdeler staat.', 'De spelverdeler zet op en de aanvaller op 4 slaat over het net: dat is een goede transitie.'],
 ['Na elke bal meteen terug in de verdediging: de volgende trainer slaat al.', 'Achterspelers staan diep genoeg voor de bal die van het blok wegspringt.'],
 'Moeilijker: tien transities, en een fout zet de teller terug op nul. Makkelijker: alleen de trainer op positie 4 slaat.',
 _g6box(395, 'TR1', 'BX1') + _g6box(165, 'TR2', 'BX2') +
 [['DIA', Y, (395, 356), (400, 352), (400, 365), (400, 390)], ['MID', Y, (280, 390), (355, 356), (340, 380), (300, 395)],
  ['PL4', Y, (165, 390), (180, 440), (175, 430), (160, 380)], ['SV', SV, (395, 580), (410, 560), (370, 470), (335, 378)],
  ['LIB', LIB, (280, 585), (300, 600), (335, 615), (320, 600)], ['PL5', Y, (165, 580), (185, 565), (185, 565), (175, 570)]],
 [(395, 300), (402, 338), (335, 610), (335, 374), (160, 365)])))

E(_g6v(ex(524, 'Blok tegen de pijp', 'spel', ['blok', 'verdediging'], H,
 'Aan de overkant staan een spelverdeler, een middenaanvaller en een achterspeler die de pijp slaat; de trainer gooit de pass in. Aan deze kant staat een team van zes. De middenblokker laat zich niet meetrekken door de snelle aanvaller en springt samen met de buitenblokker tegen de pijp; de libero staat erachter.',
 'Een achteraanval door het midden herkennen en er een blok van twee voor zetten.',
 ['De trainer gooit een pass naar de spelverdeler aan de overkant.', 'De spelverdeler zet de pijp op naar de achterspeler.', 'De achterspeler slaat vanachter de 3-meterlijn; middenblokker en buitenblokker springen samen.', 'De bal ketst van het blok en de libero verdedigt hem.'],
 ['Middenblokker: wacht op de set, de snelle aanvaller is vaak een lokvogel.', 'De pijp komt later dan een snelle bal: spring later.'],
 'Moeilijker: de spelverdeler kiest tussen snelle bal en pijp. Makkelijker: de achterspeler slaat uit stand.',
 [['TR', TR, (450, 150)], ['OSV', OPP, (300, 250), (300, 318), (300, 318), (300, 318)], ['OMI', OPP, (280, 290), (260, 300), (245, 312), (255, 290)],
  ['OAV', OPP, (280, 120), (280, 180), (285, 245), (285, 250)],
  ['MID', Y, (280, 356), (280, 356), (290, 352), (290, 352)], ['PL4', Y, (165, 356), (200, 356), (250, 352), (250, 352)],
  ['DIA', Y, (395, 356), (395, 370), (395, 380), (395, 380)], ['LIB', LIB, (280, 585), (280, 580), (280, 575), (280, 575)],
  ['PL5', Y, (165, 580)], ['SV', SV, (395, 580)]],
 [(448, 152), (300, 316), (285, 245), (290, 338), (280, 560)])))

E(_g6v(ex(525, 'Lees de spelverdeler: tweede bal verdedigen', 'spel', ['verdediging', 'blok'], H,
 'Aan de overkant staan een spelverdeler en twee aanvallers; de trainer gooit een pass strak naar het net. Aan deze kant staat een team van zes. De spelverdeler van de overkant speelt vaak de tweede bal meteen over het net. De blokker tegenover de spelverdeler springt mee, en de verdediger op 5 komt kort voor de bal achter het blok.',
 'De tweede bal van de spelverdeler zien aankomen: kijk of de spelverdeler hoog en dicht bij het net staat.',
 ['De trainer gooit een pass strak naar het net bij de spelverdeler aan de overkant.', 'De spelverdeler speelt de tweede bal direct over het net, kort achter het blok.', 'De verdediger op 5 komt kort en speelt de bal hoog naar de spelverdeler.', 'De spelverdeler zet op voor de middenaanvaller, die de counter over het net slaat.'],
 ['Een pass strak op het net is een waarschuwing: tweede bal!', 'Blokker: spring mee met de spelverdeler, niet met de aanvaller.'],
 'Moeilijker: de spelverdeler kiest zelf tussen opzetten en de tweede bal. Makkelijker: de spelverdeler kondigt de tweede bal aan.',
 [['TR', TR, (300, 120)], ['OSV', OPP, (250, 250), (230, 318), (230, 318), (230, 318)], ['OMI', OPP, (280, 290)], ['OPL4', OPP, (395, 290)],
  ['PL4', Y, (165, 356), (220, 352), (220, 356), (180, 420)], ['MID', Y, (280, 356), (262, 352), (270, 400), (290, 370)],
  ['DIA', Y, (395, 390)], ['LIB', LIB, (280, 585), (265, 560), (255, 525), (255, 525)],
  ['PL5', Y, (165, 580), (190, 510), (210, 440), (205, 450)], ['SV', SV, (395, 580), (380, 500), (350, 420), (335, 380)]],
 [(300, 122), (230, 316), (212, 436), (335, 376), (290, 360)])))

E(_g6v(ex(526, 'Diagonaal drie tegen drie met blok', 'spel', ['blok', 'verdediging'], V,
 'Drie tegen drie in de diagonaal: van positie 4 aan de overkant naar positie 5 aan deze kant. Elk team heeft een blokker en twee verdedigers. Er mag alleen in de diagonaal worden aangevallen. Na de verdediging zet de blokker op en slaat een verdediger terug. Speel tot 15 en wissel daarna de rollen.',
 'Het blok sluit de lijn, de verdediging staat diagonaal: samen een vaste afspraak leren in een klein veld met veel ballen.',
 ['De spelverdeler van de overkant zet op naar de aanvaller op 4.', 'De aanvaller slaat diagonaal; de blokker sluit de lijn en de verdediger op 5 verdedigt.', 'De verdediger speelt de bal naar de blokker, die na de landing is afgevallen.', 'De blokker zet op en de derde speler slaat diagonaal terug over het net.'],
 ['Blokker: sluit de lijn, zodat de bal naar je verdedigers gaat.', 'Verdedigers: start diagonaal, niet achter het blok.'],
 'Moeilijker: ook de lijn is open en het blok moet kiezen. Makkelijker: de aanval mag alleen uit stand.',
 [['OSV', OPP, (330, 300)], ['OAV', OPP, (440, 250), (395, 312), (400, 290), (400, 285)], ['ODV', OPP, (395, 120)],
  ['B2', Y, (395, 356), (395, 352), (380, 390), (360, 400)], ['V5', Y, (175, 565), (180, 560), (180, 560), (180, 560)],
  ['V6', Y, (250, 520), (250, 520), (240, 470), (230, 420)]],
 [(330, 300), (395, 312), (182, 556), (360, 396), (395, 130)])))

E(_g6v(ex(527, 'Twee ballen: meteen weer diep', 'spel', ['verdediging', 'transitie'], V,
 'Vijf spelers aan deze kant: aanvaller op 4, spelverdeler, en drie achterspelers. De trainer staat op een box aan de overkant op positie 4. Na de eerste verdediging en de aanval over het net slaat de trainer meteen een tweede, diepe bal. De achterspelers moeten na de eerste bal direct terug naar hun diepe plek.',
 'Diepte houden in de verdediging: na de eerste actie niet blijven hangen bij het net, maar terug naar achteren.',
 ['De trainer slaat vanaf de box de eerste bal op de verdediging.', 'De libero verdedigt naar de spelverdeler.', 'De spelverdeler zet op naar de aanvaller op 4.', 'De aanvaller slaat over het net; meteen volgt de tweede, diepe bal van de trainer.'],
 ['Na je verdediging: terug naar diep, niet naar de bal kijken.', 'De tweede bal komt snel, dus snel praten wie hem neemt.'],
 'Moeilijker: de tweede bal kan ook een tip zijn. Makkelijker: de trainer wacht drie tellen met de tweede bal.',
 _g6box(395) + [['LIB', LIB, (280, 585), (300, 560), (290, 580), (280, 600)], ['SV', SV, (360, 560), (380, 470), (335, 378), (335, 378)],
                ['PL4', Y, (165, 430), (165, 440), (155, 400), (150, 362)], ['V1', Y, (395, 580), (420, 580), (420, 600), (420, 610)],
                ['PL5', Y, (165, 580), (175, 575), (170, 590), (165, 600)]],
 [(395, 300), (300, 556), (335, 374), (150, 358), (395, 300)])))

E(_g6v(ex(528, 'Blok tegen de slide', 'spel', ['blok'], H,
 'Aan de overkant staan een spelverdeler, een middenaanvaller en een aanvaller op 4; de trainer gooit de pass in. De middenaanvaller loopt achter de spelverdeler langs naar hun rechterkant en slaat vanaf één been (de slide). Aan deze kant volgt de middenblokker de aanvaller tot achter de spelverdeler en blokt samen met de buitenblokker op 4.',
 'Een aanvaller die langs het net loopt, met het blok blijven volgen in plaats van op de oude plek te springen.',
 ['De trainer gooit een pass naar de spelverdeler aan de overkant.', 'De middenaanvaller loopt achter de spelverdeler langs en de spelverdeler zet de slide op.', 'De middenblokker volgt de aanvaller en blokt samen met de buitenblokker.', 'Het blok kaatst de bal terug in het veld van de overkant.'],
 ['Middenblokker: volg de aanvaller met je ogen en je voeten, niet de bal.', 'Buitenblokker: zet het blok op de slagarm, de middenblokker sluit aan.'],
 'Moeilijker: de spelverdeler kiest tussen slide en buiten. Makkelijker: de aanvaller loopt aan zonder sprong.',
 [['TR', TR, (400, 150)], ['OSV', OPP, (250, 305), (240, 318), (240, 318), (240, 318)], ['OMI', OPP, (280, 280), (220, 255), (165, 312), (170, 280)],
  ['OPL4', OPP, (395, 290)], ['MID', Y, (280, 356), (250, 356), (205, 352), (195, 352)], ['PL4', Y, (165, 390), (160, 365), (150, 352), (150, 352)],
  ['DIA', Y, (395, 356)], ['LIB', LIB, (280, 585)]],
 [(398, 152), (240, 316), (165, 312), (175, 338), (200, 250)])))

E(_g6v(ex(529, 'Kort veld: de vrije voorspeler dekt kort', 'spel', ['verdediging'], V,
 'Aan de overkant gooit de trainer een set naar een aanvaller op 4; een spelverdeler staat bij het net. Aan deze kant blokken de diagonaal en de middenblokker. De voorspeler op 4 blokt niet, maar valt af naar de 3-meterlijn en neemt tips en roll shots over het blok. De aanvaller wisselt harde ballen af met plaatsballen.',
 'De taak van de vrije voorspeler: afvallen, het korte veld dekken en daarna meteen klaar voor de aanval.',
 ['De trainer gooit een set naar de aanvaller op 4 aan de overkant.', 'De aanvaller speelt een roll shot over het blok, kort diagonaal.', 'De afgevallen voorspeler speelt de bal hoog naar de spelverdeler.', 'De spelverdeler zet op en het team slaat de counter over het net.'],
 ['Vrije voorspeler: afvallen met je gezicht naar de aanvaller.', 'Libero en verdedigers blijven diep voor de harde bal.'],
 'Moeilijker: de aanvaller mag ook de lijn tippen. Makkelijker: de aanvaller roept vooraf hard of zacht.',
 [['TR', TR, (300, 200)], ['OSV', OPP, (250, 300)], ['OAV', OPP, (440, 250), (395, 312), (400, 290), (400, 285)],
  ['DIA', Y, (395, 356), (395, 352), (400, 370), (400, 390)], ['MID', Y, (280, 356), (360, 352), (330, 370), (300, 390)],
  ['PL4', Y, (165, 390), (180, 430), (200, 450), (190, 430)], ['SV', SV, (395, 580), (380, 500), (340, 400), (335, 378)],
  ['LIB', LIB, (280, 585), (270, 570), (270, 570), (280, 575)], ['PL5', Y, (165, 580), (175, 570), (175, 570), (170, 575)]],
 [(300, 202), (395, 312), (200, 446), (335, 374), (150, 360)])))

# ============================================================ ZES TEGEN ZES (20 min)
E(ex(530, 'Het blokplan van de trainer', 'zes', ['blok', 'verdediging'], H,
 'Zes tegen zes. De trainer staat aan de zijkant en roept voor elke rally een blokplan: "lijn" (het blok sluit de lijn, de verdediging staat diagonaal) of "diagonaal" (andersom). Team A speelt met dat plan. Een punt dat team A maakt terwijl het blok en de verdediging volgens plan stonden, telt dubbel.',
 'Blok en verdediging als één afspraak: weet bij elke aanval wat het blok wegneemt en waar de verdediging dus moet staan.',
 ['De aanvaller van de overkant slaat; het blok sluit de lijn zoals afgesproken.', 'De libero staat diagonaal en verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat de counter over het net.'],
 ['Herhaal het plan hardop voor de service.', 'Libero: je plek hangt af van het blok, niet van de aanvaller.'],
 'Moeilijker: de trainer roept het plan pas als de service in de lucht is. Makkelijker: één plan per vijf rally\'s.',
 _g6six(_G6_VERD, [['T', TR, (500, 340)]]), _G6_B_VERD))

E(ex(531, 'Elke blokaanraking telt', 'zes', ['blok', 'transitie'], V,
 'Zes tegen zes, gewone rally\'s. Behalve de gewone punten krijgt een team een bonuspunt voor elke blokaanraking die het zelf weer opvangt en verder speelt. Speel tot 25, bonuspunten tellen mee.',
 'Blokkers leren dat ook een aanraking veel waard is: de bal wordt afgeremd en de eigen verdediging kan hem spelen.',
 ['De aanvaller van de overkant slaat in het blok: een aanraking.', 'De bal ketst van de blokhanden omhoog en de libero haalt hem.', 'De libero speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten voor de counter.'],
 ['Blokkers: handen over het net en stevig, liever raken dan missen.', 'Verdedigers: na een aanraking komt de bal hoog, roep wie hem neemt.'],
 'Moeilijker: alleen een aanraking waarna de counter scoort, telt als bonus. Makkelijker: elke aanraking telt, ook als de bal valt.',
 _g6six({'OSV': [(250, 300)], 'OPL1': [(395, 322), (395, 300), (395, 290), (395, 285)],
         'DIA': [(420, 410), (395, 352), (400, 390), (410, 400)], 'MID': [(280, 400), (360, 352), (320, 400), (300, 410)],
         'LIB': [(280, 590), (290, 540), (300, 525), (300, 530)], 'SV': [(420, 590), (400, 520), (360, 430), (335, 375)],
         'PL1': [(165, 470), (165, 480), (160, 430), (150, 362)]}),
 [(395, 318), (385, 338), (300, 520), (335, 372), (150, 358)]))

E(ex(532, 'Pas scoren na een verdediging', 'zes', ['verdediging', 'transitie'], V,
 'Zes tegen zes. Een rally levert pas een punt op als het winnende team in die rally minstens één aanval van de overkant heeft verdedigd. Wint een team zonder verdediging (bijvoorbeeld direct uit de pass), dan wordt de rally overgespeeld. Speel tot 15.',
 'De transitie belonen: verdedigen, omschakelen en de counter afmaken.',
 ['De aanvaller van de overkant slaat over het net.', 'De libero verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat de counter over het net: dit punt telt.'],
 ['Na een verdediging: iedereen roept een aanvalsplek.', 'Geen enkele bal opgeven: elke verdediging opent de kans op een punt.'],
 'Moeilijker: er moeten twee verdedigingen in de rally zitten. Makkelijker: ook een goede blokaanraking telt als verdediging.',
 _g6six(_G6_VERD), _G6_B_VERD))

E(ex(533, 'Vijf goede aanrakingen', 'zes', ['verdediging'], V,
 'Zes tegen zes. De trainer staat aan de zijkant en telt voor team A de goede verdedigende aanrakingen: een verdediging die hoog en speelbaar is, of een goede blokdekking. Heeft team A er vijf, dan draait het een rotatie door; daarna begint de telling opnieuw. Welk team is het eerst rond?',
 'De verdediging centraal: niet het punt telt, maar de kwaliteit van elke verdedigende aanraking.',
 ['De aanvaller van de overkant slaat over het net.', 'De libero verdedigt de bal hoog naar de spelverdeler: aanraking een.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat de counter over het net.'],
 ['Een goede aanraking is hoog en in het midden van het veld.', 'Tel hardop mee, dan weet het hele team waar het staat.'],
 'Moeilijker: een verloren rally zet de teller terug op nul. Makkelijker: drie goede aanrakingen per rotatie.',
 _g6six(_G6_VERD, [['T', TR, (500, 340)]]), _G6_B_VERD))

E(ex(534, 'Drie aanvallers voor: wie blokt wie?', 'zes', ['blok', 'service'], H,
 'Zes tegen zes. Team B speelt in een rotatie met drie aanvallers voor. Team A serveert. Voor de service spreken de blokkers van team A af wie welke aanvaller volgt; na de pass kijken ze elk naar hun eigen aanvaller en sluiten ze aan bij de set. Na vijf rally\'s draait team B door.',
 'Blokken tegen een rotatie met drie aanvallers: vooraf verdelen, tijdens de rally lezen en aansluiten.',
 ['Team A serveert over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler; onze blokkers kijken elk naar hun eigen aanvaller.', 'Hun spelverdeler zet op naar de aanvaller tegenover onze positie 4.', 'Die slaat; ons blok op 4 sluit aan en de libero verdedigt wat erlangs komt.'],
 ['Afspreken voor de service: "ik heb 4, jij het midden".', 'Na de set: de dichtstbijzijnde blokker zet het blok, de rest sluit aan.'],
 'Moeilijker: team B speelt ook de pijp. Makkelijker: team B zet alleen naar buiten en het midden.',
 _g6six({'SV': [(420, 660), (420, 640), (420, 590), (400, 560)], 'OPL2': [(395, 90), (395, 95), (390, 100), (390, 100)],
         'OSV': [(165, 90), (200, 200), (250, 300), (250, 300)], 'ODI': [(165, 270), (165, 280), (170, 318), (175, 322)],
         'PL1': [(165, 470), (165, 420), (165, 356), (165, 356)], 'MID': [(280, 400), (280, 360), (215, 356), (210, 356)],
         'LIB': [(280, 590), (280, 590), (300, 560), (325, 525)]}),
 [(420, 656), (395, 96), (250, 302), (175, 318), (325, 522)]))

E(ex(535, 'Bunchblok: samen in het midden starten', 'zes', ['blok'], H,
 'Zes tegen zes. De drie voorspelers van team A starten dicht bij elkaar in het midden van het net (bunch). De trainer gooit een vrije bal naar team B. De blokkers wachten tot ze de set zien en schuiven dan samen naar de aanvaller. Een blokpunt telt voor team A dubbel.',
 'Lezen in plaats van gokken: vanuit het midden ben je overal op tijd en sta je met twee bij elke aanval.',
 ['De trainer gooit een vrije bal over het net naar de overkant.', 'Hun achterspeler passt naar de spelverdeler.', 'De spelverdeler zet op naar buiten; ons blok start samen in het midden en schuift mee.', 'De aanvaller slaat in ons dubbelblok.'],
 ['Start op een armlengte van elkaar, niet verder.', 'Iedereen kijkt naar de spelverdeler, niemand gaat voor de set.'],
 'Moeilijker: team B mag ook de snelle bal spelen. Makkelijker: de spelverdeler van team B zet alleen hoog.',
 _g6six({'PL1': [(230, 356), (230, 356), (230, 362), (200, 420)], 'MID': [(280, 356), (280, 356), (320, 356), (370, 352)],
         'DIA': [(330, 356), (330, 356), (380, 356), (410, 352)],
         'OLB': [(280, 90), (280, 100), (280, 100), (280, 100)], 'OSV': [(165, 90), (220, 200), (300, 318), (300, 318)],
         'OPL1': [(395, 270), (410, 260), (420, 280), (395, 312)]},
        [['T', TR, (500, 450)]]),
 [(498, 450), (280, 104), (300, 316), (395, 312), (390, 340)]))

E(ex(536, 'Grote kans na een blokpunt', 'zes', ['blok', 'transitie'], V,
 'Zes tegen zes. Maakt een team een blokpunt, dan pakt de trainer de bal en gooit hij meteen een vrije bal naar dat team. Wint het team ook die rally, dan levert dat 2 punten extra op. Speel tot 25.',
 'Na een blokpunt meteen weer scherp: snel omschakelen van blokken naar het opbouwen van een eigen aanval.',
 ['De aanvaller van de overkant slaat in ons dubbelblok.', 'Het blok kaatst de bal terug, richting de trainer aan de zijkant van de overkant.', 'De trainer aan de overkant pakt de bal en gooit hem meteen als vrije bal over het net.', 'De libero passt naar de spelverdeler: deze rally telt extra.'],
 ['Blokkers: na de landing meteen afvallen voor de vrije bal.', 'Spelverdeler: direct naar het net, de vrije bal komt snel.'],
 'Moeilijker: de vrije bal komt als harde bal van de trainer. Makkelijker: na een blokpunt mag het team eerst rustig klaarstaan.',
 _g6six({'OSV': [(250, 300)], 'OPL1': [(395, 322), (395, 300), (395, 290), (395, 285)],
         'DIA': [(420, 410), (395, 352), (410, 420), (420, 430)], 'MID': [(280, 400), (360, 352), (320, 430), (300, 440)],
         'LIB': [(280, 590), (280, 590), (280, 565), (280, 565)], 'SV': [(420, 590), (420, 580), (390, 480), (335, 380)]},
        [['T', TR, (480, 265)]]),
 [(395, 318), (390, 338), (478, 268), (280, 560), (335, 376)]))

E(ex(537, 'Alleen tips en plaatsballen', 'zes', ['verdediging'], V,
 'Zes tegen zes. Team B mag alleen scoren met een tip, een roll shot of een plaatsbal; hard slaan is niet toegestaan. Team A speelt gewoon. Na 10 punten wisselen de rollen.',
 'De korte verdediging trainen: de libero en de vrije voorspeler leren de zachte bal achter het blok te nemen.',
 ['De spelverdeler van de overkant zet op naar buiten.', 'Hun aanvaller tipt kort over ons blok.', 'De libero is meegekomen en speelt de tip naar de spelverdeler.', 'De spelverdeler zet op naar buiten voor de counter.'],
 ['Libero: lees de arm, een vertraagde armzwaai betekent een tip.', 'Achter het blok niet stil blijven staan.'],
 'Moeilijker: team B mag een keer per rotatie hard slaan. Makkelijker: team B roept vooraf waar de tip heen gaat.',
 _g6six({'OSV': [(250, 300)], 'OPL1': [(395, 270), (395, 312), (395, 290), (395, 285)],
         'DIA': [(420, 410), (395, 352), (400, 380), (410, 400)], 'MID': [(280, 400), (360, 352), (320, 400), (300, 410)],
         'LIB': [(280, 590), (330, 520), (365, 440), (360, 450)], 'SV': [(420, 590), (420, 560), (370, 470), (335, 375)],
         'PL1': [(165, 470), (175, 460), (165, 430), (150, 362)]}),
 [(250, 300), (395, 312), (365, 436), (335, 372), (150, 358)]))

E(ex(538, 'Sluit de middenblokker aan? Dan telt het blok', 'zes', ['blok'], H,
 'Zes tegen zes. Een blokpunt telt alleen dubbel als er twee blokkers samen stonden en de middenblokker op tijd was aangesloten bij de buitenblokker. Een blokpunt van één blokker telt gewoon. De trainer beslist.',
 'De middenblokker leert altijd mee te gaan naar de buitenkant: een dubbelblok zonder gat.',
 ['De spelverdeler van de overkant zet op naar buiten.', 'De middenblokker loopt mee en sluit aan bij de blokker op 2.', 'De aanvaller slaat in het dubbelblok.', 'Het blok kaatst de bal terug in hun veld: blokpunt met twee blokkers.'],
 ['Middenblokker: eerst de set zien, dan in drie passen naar buiten.', 'Buitenblokker: wacht niet, zet je blok op de slagarm.'],
 'Moeilijker: alleen blokpunten van twee blokkers tellen. Makkelijker: ook een blokaanraking met twee blokkers telt dubbel.',
 _g6six({'OSV': [(250, 300)], 'OPL1': [(395, 270), (395, 312), (395, 312), (395, 318)],
         'DIA': [(420, 410), (400, 360), (395, 352), (395, 352)], 'MID': [(280, 400), (320, 360), (360, 352), (360, 352)]},
        [['T', TR, (500, 340)]]),
 [(250, 300), (395, 312), (395, 312), (380, 338), (380, 250)]))

E(ex(539, 'Eerst drie ballen van de box', 'zes', ['verdediging', 'transitie'], V,
 'Zes tegen zes. Voor elke gewone rally slaat de trainer vanaf een box aan de overkant drie ballen achter elkaar op team A. Team A moet ze verdedigen en een counter spelen. Pas na drie goede verdedigingen begint de gewone rally met service. Na vijf rally\'s wisselen de teams.',
 'Verdedigen onder druk en meteen omschakelen, ingebouwd in een gewone wedstrijd.',
 ['De trainer slaat vanaf de box op team A.', 'De libero verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat over het net; na drie goede verdedigingen volgt een gewone rally.'],
 ['Na elke bal meteen terug naar je verdedigingsplek.', 'De trainer slaat steeds ergens anders: lees de schouder.'],
 'Moeilijker: vijf ballen van de box. Makkelijker: de trainer gooit in plaats van slaat.',
 _g6six({'OPL1': [(430, 250)], 'DIA': [(420, 410), (400, 352), (410, 400), (420, 410)], 'MID': [(280, 400), (365, 352), (300, 400), (280, 410)],
         'LIB': [(280, 590), (205, 562), (220, 570), (230, 575)], 'SV': [(420, 590), (400, 520), (335, 375), (335, 375)],
         'PL1': [(165, 470), (165, 480), (155, 390), (150, 362)]},
        _g6box(395)),
 [(395, 300), (205, 558), (335, 372), (150, 358), (330, 130)]))

E(ex(540, 'Wie verdedigt, valt aan', 'zes', ['verdediging', 'transitie'], H,
 'Zes tegen zes. Een counter telt dubbel als de speler die de aanval verdedigde, ook de counter slaat. Voorspelers verdedigen dus en lopen meteen aan; achterspelers verdedigen en slaan een achteraanval.',
 'Na de verdediging niet blijven staan: wie de bal speelde, maakt zich meteen klaar voor de aanval.',
 ['De aanvaller van de overkant slaat diagonaal kort.', 'De voorspeler op 4 verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet op naar dezelfde speler.', 'Die slaat de counter over het net: dit punt telt dubbel.'],
 ['Verdedig hoog genoeg, dan heb je zelf tijd om aan te lopen.', 'Spelverdeler: kijk wie verdedigde en zet bij voorkeur voor die speler op.'],
 'Moeilijker: alleen die counter mag scoren. Makkelijker: ook een counter van de speler naast de verdediger telt dubbel.',
 _g6six({'OSV': [(250, 300)], 'OPL1': [(395, 322), (395, 300), (395, 290), (395, 285)],
         'DIA': [(420, 410), (400, 352), (410, 400), (420, 410)], 'MID': [(280, 400), (365, 352), (300, 400), (280, 410)],
         'PL1': [(165, 470), (178, 470), (165, 430), (150, 362)], 'SV': [(420, 590), (400, 520), (335, 375), (335, 375)]}),
 [(395, 318), (180, 466), (335, 372), (150, 358), (300, 140)]))
