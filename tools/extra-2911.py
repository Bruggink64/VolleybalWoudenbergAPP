# 29-11-2026: oefeningen van Yannick (warming-up en inspelen) en pepper-varianten. Wordt ingelezen door senioren-bron.py.
# Nieuw veld 'eb' (extra ballen): per bal 7 plekken op de spelertijden; een derde waarde 1 = de bal wordt naar die plek gegooid.
NIEUW_2911 = []
E = NIEUW_2911.append

def _eb(d, houders, dx=-17, dy=9):
    """Extra bal die van hand tot hand gaat: houders = 7 spelernamen (een per tijdstip)."""
    sp = {q[0]: q[2] for q in d['p']}
    t = []
    for k, nm in enumerate(houders):
        x, y = sp[nm][k]
        v = [x + dx, y + dy]
        if k and houders[k - 1] != nm:
            v.append(1)
        t.append(v)
    d.setdefault('eb', []).append(t)

def _spiegel(q):
    return [[560 - x, 680 - y] for x, y in q]

# ------------------------------------------------------------ WARMING-UP
_A = [(395, 580), (468, 342), (395, 124), (398, 138), (468, 342), (430, 505), (395, 580)]  # recht over het net, om de paal aan je eigen kant
E(ex(206, 'Gooien over het net en achter je bal aan', 'wu', ['warming'], A,
 'Iedereen heeft een bal. De helft van de groep staat in een rij rechtsachter op het eigen veld, de andere helft rechtsachter aan de overkant. '
 'Je gooit de bal vanaf rechtsachter recht over het net (niet schuin), sprint om de netpaal aan jouw kant naar de overkant, pakt je eigen bal en gooit hem daar weer recht over het net terug. '
 'Daarna sprint je om dezelfde netpaal terug. Wissel om de 2 minuten van manier: 1) gooien met rechts, 2) gooien met links, '
 '3) met beide handen boven het hoofd, 4) de bal uit de hand over het net slaan, 5) vanaf de achterlijn de bal slaan als een service, maar dan met topspin onder het net door naar de andere kant.',
 'Warmlopen met bal: sprinten, afremmen en draaien, en tegelijk de schouder- en slagarm opwarmen met gooien en slaan.',
 ['A gooit vanaf rechtsachter de bal recht over het net en sprint om de netpaal aan zijn kant naar de overkant. B doet aan de overkant precies hetzelfde.',
  'A pakt zijn eigen bal aan de overkant, recht tegenover waar hij gooide; B pakt de zijne op ons veld.',
  'Vanaf die plek gooit iedereen de bal weer recht over het net terug.',
  'Daarna sprint je om dezelfde netpaal terug naar je bal en sluit je achter in de rij aan. Zo gaat het rond.'],
 ['Gooi hoog en rustig, zodat niemand de bal van een ander krijgt; roep als je bal naar een ander gaat.', 'Bij gooien met één hand: elleboog hoog en een lange armzwaai, net als bij de slag.'],
 'Moeilijker: vang je bal aan de overkant na precies één stuit. Gooi dus zo hoog dat je op tijd om de paal bent. Of: wie zijn bal na één stuit niet vangt, doet 3 squats. Met veel spelers: om de beurt gooien, de volgende gaat als de vorige om de paal is.',
 [['A', Y, *_A], ['B', OPP, *_spiegel(_A)]],
 [(395, 575), (395, 118), (398, 132), (395, 562), (393, 570), (394, 574)], need=2))
_d = NIEUW_2911[-1]
_d['eb'] = [[[560 - x, 680 - y] + ([1] if k in (1, 3) else []) for k, (x, y) in enumerate(_d['bal'] + [_d['bal'][5]])]]

# 3 tegen 3, twee van de drie met een bal in de hand
E(ex(207, '3 tegen 3 met twee ballen in de hand', 'wu', ['warming', 'transitie'], A,
 'Twee drietallen, ieder aan een kant van het net, en de overige spelers wachten naast het veld. Per drietal hebben twee spelers een (extra) bal in de hand; de derde heeft lege handen. '
 'Met de spelbal wordt alleen onderhands of bovenhands gespeeld en hij gaat in drie keer over het net. Wie de spelbal gaat spelen, moet lege handen hebben: '
 'je gooit je eigen bal eerst naar de teamgenoot zonder bal (meestal degene die net gespeeld heeft). Zo rouleren de ballen steeds tussen de drie spelers.',
 'Warmlopen met veel balcontact, overzicht en vooral praten: wie neemt de spelbal en wie heeft er lege handen voor jouw bal?',
 ['De overkant speelt de bal over. A gaat hem spelen en gooit eerst zijn eigen bal naar C, die als enige lege handen heeft.',
  'A speelt de bal naar B. B gooit zijn bal naar A, want A heeft net gespeeld.',
  'B speelt de bal naar C. C gooit zijn bal naar B.',
  'C speelt de bal over het net. Aan de overkant gaat het net zo: wie de bal krijgt, gooit eerst zijn eigen bal naar wie lege handen heeft.'],
 ['Roep "ik" als je de spelbal neemt en roep de naam van wie je bal krijgt.', 'Gooi je eigen bal rustig en onderhands aan: een gevallen extra bal telt ook als fout.', 'Valt de spelbal of een extra bal, of gaat het overgooien onderling mis, dan wisselt dat drietal met het wachtende drietal.'],
 'Makkelijker: één extra bal per drietal. Moeilijker: de spelbal alleen bovenhands, of het wachtende drietal komt er ook bij een te lage bal in. Met 6 spelers: geen wissel, tel de fouten per drietal.',
 [['A', Y, (190, 532), (190, 530), (195, 520), (195, 525), (190, 530), (190, 532), (190, 532)],
  ['B', Y, (300, 405), (300, 405), (300, 400), (300, 405), (300, 405), (300, 405), (300, 405)],
  ['C', Y, (405, 455), (405, 455), (405, 450), (400, 445), (405, 452), (405, 455), (405, 455)],
  ['D', OPP, (365, 165), (365, 165), (365, 165), (365, 168), (365, 165), (365, 165), (365, 165)],
  ['E', OPP, *[(175, 215)] * 7],
  ['F', OPP, (280, 280), (280, 280), (280, 282), (280, 282), (280, 282), (280, 280), (280, 280)],],
 [(280, 278), (190, 525), (300, 398), (402, 440), (365, 160), (280, 276)], need=6))
_d = NIEUW_2911[-1]
_eb(_d, ['A', 'C', 'C', 'B', 'B', 'B', 'B'])
_eb(_d, ['B', 'B', 'A', 'A', 'A', 'A', 'A'])
_eb(_d, ['D', 'D', 'D', 'D', 'F', 'D', 'D'])
_eb(_d, ['E'] * 7)

# ------------------------------------------------------------ INSPELEN
E(ex(208, '4 tegen 4 diagonaal met doordraaien', 'insp', ['inspelen', 'sideout', 'verdediging'], A,
 'Twee teams van vier, diagonaal tegenover elkaar: elk team speelt op zijn eigen linkerhelft, zodat de bal steeds schuin over het net gaat. '
 'Per team een spelverdeler aan het net en drie spelers op positie 4, 5 en 6. Het doel is de bal zo lang mogelijk in het spel te houden. '
 'Na elke bal die je team over het net speelt, draaien de drie spelers één plek door (4 naar 6, 6 naar 5, 5 naar 4); de spelverdeler blijft staan. '
 'De uitgangsposities zijn dezelfde als op het tabblad Verdediging (aanval van hun pos 4 op de diagonaal): '
 '1e uitgangspositie terwijl de overkant de bal naar hun spelverdeler speelt (pos 4 aan het net, pos 5 linksachter, pos 6 midachter diep); '
 '2e uitgangspositie zodra hun spelverdeler opzet (pos 4 net-off naar de 3-meterlijn, pos 5 schuift naar binnen op de diagonaal, pos 6 diep naast de blokschaduw).',
 'Rustig inspelen met pass, set en een gecontroleerde aanval, en ondertussen elke keer op tijd van de 1e naar de 2e uitgangspositie gaan, ook na het doordraaien.',
 ['Jullie staan in de 1e uitgangspositie. Hun spelverdeler zet op naar hun pos 4: jullie gaan naar de 2e uitgangspositie (pos 4 net-off naar de 3-meterlijn, pos 5 naar de diagonaal, pos 6 diep).',
  'Hun pos 4 speelt de bal diagonaal over het net naar pos 5. Pos 5 verdedigt.',
  'Pos 5 speelt de bal naar de spelverdeler; pos 4 haalt uit voor de aanloop. De overkant draait intussen door.',
  'De spelverdeler zet op naar pos 4 en pos 4 speelt de bal diagonaal over het net (rustige slag of plaatsbal). Daarna draait het team door: 4 naar 6, 6 naar 5, 5 naar 4. De spelverdeler blijft staan en iedereen staat weer in de 1e uitgangspositie.'],
 ['Kijk naar hun spelverdeler: zodra hij opzet, ga je van de 1e naar de 2e uitgangspositie en sta je stil op het moment van de slag.', 'Na elke bal over het net eerst doordraaien: sta op tijd in je nieuwe 1e uitgangspositie.', 'Speel naar elkaar, niet tegen elkaar: tel hoeveel ballen het lukt.'],
 'Bouw op: eerst alleen boven- en onderhands, dan een slag uit stand, daarna een slag met aanloop. Moeilijker: de aanval gaat afwisselend naar pos 5 en pos 6, of na 10 goede ballen wisselt de spelverdeler. Met meer dan 8 spelers: de wachtende spelers wisselen na elke 5 ballen in op pos 4.',
 [['SV', SV, (292, 378)],
  ['A', Y, (152, 368), (147, 458), (147, 458), (118, 452), (150, 364), (215, 500), (280, 608)],
  ['B', Y, (127, 515), (167, 525), (167, 522), (165, 515), (160, 480), (155, 420), (152, 368)],
  ['C', Y, (280, 608), (240, 621), (240, 615), (220, 560), (210, 545), (165, 530), (127, 515)],
  ['S', OPP, (268, 304)],
  ['D', OPP, (430, 245), (395, 296), (395, 292), (350, 180), (300, 110), (295, 102), (295, 102)],
  ['F', OPP, (395, 102), (395, 104), (395, 110), (395, 180), (395, 250), (395, 270), (395, 270)],
  ['G', OPP, (295, 102), (300, 102), (310, 102), (350, 104), (390, 106), (395, 110), (395, 110)]],
 [(268, 298), (395, 288), (167, 516), (292, 370), (150, 356), (395, 104)], need=8))

# Pepper-varianten (2 of 3 spelers)
E(ex(209, 'Pepper: drie keer zelf spelen', 'insp', ['inspelen', 'verdediging', 'aanval'], A,
 'Tweetallen met één bal, op 4 tot 5 meter van elkaar. Anders dan bij gewone pepper speel je de bal drie keer zelf: verdedigen naar jezelf, opzetten voor jezelf en slaan naar je partner.',
 'Veel balcontact en balcontrole: de verdediging moet zo hoog en recht omhoog dat je hem zelf kunt opzetten.',
 ['A slaat de bal rustig op B.', 'B verdedigt de bal hoog voor zichzelf.', 'B zet de bal boven zijn voorhoofd op voor zichzelf.', 'B slaat de bal op A en A verdedigt hoog voor zichzelf. Zo gaat het door.'],
 ['Verdedig recht omhoog, niet naar voren: dan kun je hem zelf opzetten.', 'Slaan op je partner, niet ernaast: het doel is lang doorspelen.'],
 'Makkelijker: na de verdediging mag je de bal één keer vangen. Moeilijker: verdedig en zet op met maar één stap ertussen, of sla de bal afwisselend links en rechts van je partner.',
 [['A', Y, (195, 545), (195, 545), (195, 545), (195, 545), (197, 540), (197, 535), (195, 545)],
  ['B', Y, (365, 545), (365, 548), (363, 535), (360, 530), (365, 545), (365, 545), (365, 545)]],
 [(200, 540), (361, 542), (355, 510), (365, 528), (200, 540), (201, 510)], need=2))

E(ex(210, 'Pepper kort en lang', 'insp', ['inspelen', 'verdediging'], A,
 'Tweetallen met één bal. A is aanvaller, B verdediger op ongeveer 6 meter. A wisselt een harde slag (lang) af met een tip kort voor B, zodat B steeds naar voren en terug moet.',
 'Inspelen met voetenwerk: B leert snel naar voren te komen voor de korte bal en weer terug te zijn voor de harde bal.',
 ['A slaat de bal hard op B (lang).', 'B verdedigt hoog naar A.', 'A zet op voor zichzelf en tipt de bal kort voor B.', 'B sprint naar voren, speelt de bal hoog terug naar A en loopt achteruit naar zijn plek. A zet weer op voor zichzelf.'],
 ['B: na elke bal terug naar je plek, pas dan stilstaan en laag.', 'A: geef de tip pas als B weer stilstaat.'],
 'Na 2 minuten wisselen. Moeilijker: A kiest zelf de volgorde, zodat B moet lezen. Met drie: twee verdedigers naast elkaar, en wie de korte bal neemt roept "ik".',
 [['A', Y, (225, 450)],
  ['B', Y, (340, 585), (340, 585), (340, 575), (322, 510), (325, 512), (338, 568), (340, 585)]],
 [(228, 446), (337, 580), (228, 450), (320, 504), (228, 452), (228, 444)], need=2))

E(ex(211, 'Pepper met drie en een vaste spelverdeler', 'insp', ['inspelen', 'aanval', 'verdediging'], A,
 'Drietallen met één bal: een spelverdeler dicht bij het net en twee spelers achterin op ongeveer 6 meter van elkaar. De spelverdeler blijft staan; de twee anderen verdedigen en slaan om de beurt.',
 'Inspelen van de hele lijn verdedigen, opzetten en slaan, met een spelverdeler die steeds een andere kant op moet.',
 ['De spelverdeler zet op voor A.', 'A slaat de bal op B.', 'B verdedigt de bal hoog naar de spelverdeler.', 'De spelverdeler zet op voor B en B slaat op A. Zo gaat het rond: A verdedigt weer naar de spelverdeler.'],
 ['Verdedig naar de spelverdeler, niet terug naar de aanvaller.', 'Spelverdeler: draai je schouders naar de speler voor wie je opzet.'],
 'Na 3 minuten wisselt de spelverdeler. Moeilijker: de aanvaller kiest tussen een harde slag en een tip, of de spelverdeler zet afwisselend hoog en snel op.',
 [['SV', SV, (280, 400)],
  ['A', Y, (190, 560), (195, 540), (195, 545), (190, 560), (190, 560), (190, 560), (190, 560)],
  ['B', Y, (370, 560), (370, 560), (370, 560), (370, 558), (365, 535), (370, 555), (370, 560)]],
 [(280, 395), (195, 535), (366, 555), (280, 395), (365, 530), (192, 556)], need=3))

E(ex(212, 'Pepper: één slaat, twee verdedigen', 'insp', ['inspelen', 'verdediging'], A,
 'Drietallen met één bal. A staat met de bal tegenover B en C, die naast elkaar op ongeveer 5 meter staan. A slaat afwisselend op B, op C en tussen hen in.',
 'Verdedigen en vooral praten: bij een bal tussen twee verdedigers in moet één speler "ik" roepen en de bal nemen.',
 ['A slaat de bal op B.', 'B verdedigt hoog naar A.', 'A zet op voor zichzelf.', 'A slaat de bal tussen B en C in. C roept "ik", verdedigt naar A en gaat terug naar zijn plek.'],
 ['Wie de bal tussen jullie in neemt, roept vóór de bal er is.', 'Verdedig altijd terug naar A, zodat hij kan opzetten.'],
 'Na 10 ballen wisselt A met een verdediger. Moeilijker: A mag ook tippen. Met meer spelers: drie verdedigers naast elkaar.',
 [['A', Y, (280, 430), (280, 430), (280, 430), (280, 432), (280, 430), (280, 430), (280, 430)],
  ['B', Y, (210, 580), (212, 576), (210, 580), (210, 580), (225, 580), (210, 580), (210, 580)],
  ['C', Y, (350, 580), (350, 580), (350, 580), (345, 580), (292, 580), (325, 580), (350, 580)]],
 [(280, 425), (212, 572), (280, 426), (283, 418), (285, 574), (281, 426)], need=3))

for _d in NIEUW_2911:
    _d['vast'] = True  # geen automatisch doordraaien in de animatie; doordraaien staat zelf in de tekening
