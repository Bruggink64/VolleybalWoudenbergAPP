# 30-11-2026: verdubbeling ronde 2 (spelsituatie en inspelen), samengevoegd uit drie bron-threads: A n334-n345, B n346-n357, C n358-n369.

# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 2 (deel A): spelsituatie (n334-n343) en inspelen (n344-n345).
# Eigen woorden; ideeen uit de openbare (gratis) teksten van theartofcoachingvolleyball.com en getthepancake.com.
# Gebruikt de helpers uit tools/extra-verdub1.py (six, mv, ONTV, VRIJ, SERV, B_..., TRV): na dat bestand inlezen.
NIEUW_V2A = []
E = NIEUW_V2A.append

# Zes verdedigers aan de overkant (basisplekken), met een tweemansblok op de plek waar de eigen aanval komt
def zes_overkant(blok=None, dig=None):
    basis = {'O4': (395, 290), 'O3': (280, 290), 'O2': (165, 290), 'O5': (395, 100), 'O6': (280, 95), 'O1': (165, 100)}
    mvs = dict(blok or {})
    mvs.update(dig or {})
    return [[n, OPP] + list(mvs.get(n) or [p]) for n, p in basis.items()]

# ============================================================ SPELSITUATIE (20 min)
E(ex(334, 'Drie tegen zes: scoren tegen een hele verdediging', 'spel', ['aanval', 'sideout'], H,
 'Drie tegen zes. Aan de eigen kant een spelverdeler, een buitenaanvaller en een diagonaal; aan de overkant een compleet team van zes dat blokt en verdedigt. De trainer staat naast het veld aan de kant van het drietal en gooit steeds een vrije bal in bij het drietal. Het drietal speelt tot 5: elke gewonnen rally is een punt. Wint het zestal de rally, dan gaat de stand van het drietal een punt terug (niet onder nul). Na 5 punten wisselen drie spelers van het zestal met het drietal.',
 'Onder grote druk toch afmaken: met weinig spelers een slimme aanval kiezen tegen een blok en een volle verdediging, en niet alleen hard slaan.',
 ['De trainer gooit een vrije bal in bij de buitenaanvaller van het drietal.', 'De buitenaanvaller passt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de diagonaal op rechts.', 'De diagonaal slaat langs het tweemansblok over het net; het zestal verdedigt.'],
 ['Kijk voor je aanloop waar het blok staat: rechtdoor, schuin of een tip naar het lege midden.', 'Spelverdeler: wissel buiten en rechts af, zodat het blok moet raden.'],
 'Moeilijker: het drietal krijgt een service in plaats van een vrije bal. Makkelijker: het zestal blokt met één speler.',
 [['T', TR, (490, 470)],
  ['BU', Y, (165, 520), (165, 510), (165, 470), (165, 460)],
  ['SV', SV, (380, 440), (350, 410), (335, 375), (335, 375)],
  ['DIA', Y, (430, 480), (430, 470), (425, 410), (420, 362)]]
 + zes_overkant({'O4': [(395, 290), (395, 300), (400, 315), (405, 326)], 'O3': [(280, 290), (300, 300), (340, 315), (365, 326)]},
                {'O1': [(165, 100), (170, 110), (190, 140), (200, 150)]}),
 [(488, 468), (165, 505), (335, 372), (420, 358), (200, 150)], need=9))

E(ex(335, 'Afvinkbord: scoor met elke soort set', 'spel', ['aanval', 'sideout'], V,
 'Zes tegen zes. Op een bord of papier naast het veld staan vier soorten sets: buiten, midden, rechts en achteraanval. De trainer begint elke rally met een vrije bal, om en om bij beide teams, en daarna wordt de rally uitgespeeld. Wint een team een rally met een soort set die nog openstaat, dan mag het die afvinken. Het team dat als eerste alle vier heeft afgevinkt, wint.',
 'De spelverdeler leert het hele aanvalspalet gebruiken en onthouden wat nog nodig is; de verdediging leert lezen welke sets de tegenstander nog moet halen.',
 ['De trainer gooit een vrije bal in bij team A.', 'De libero passt de bal hoog naar de spelverdeler.', 'De spelverdeler zet snel op voor de middenaanvaller, want het midden staat nog open.', 'De middenaanvaller slaat over het net; wint team A de rally, dan vinkt het "midden" af.'],
 ['Spelverdeler: zeg in de time-out hardop welke sets nog openstaan.', 'Verdedigers: weet wat de overkant nog nodig heeft en zet daar het blok op.'],
 'Moeilijker: de laatste set moet een achteraanval zijn. Makkelijker: drie soorten (buiten, midden, rechts).',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(336, 'Eén aanvaller krijgt alles', 'spel', ['aanval', 'blok'], V,
 'Zes tegen zes. Elk team wijst vooraf één aanvaller aan, bijvoorbeeld de buitenaanvaller. Elke set van dat team gaat naar die speler, de hele rally lang, en de overkant weet dat. De trainer begint om en om met een vrije bal. Wie het eerst 5 punten heeft, wint; daarna kiest elk team een andere aanvaller.',
 'De aanvaller leert scoren als het blok weet dat hij komt: variëren met richting, tip en harde slag. Blokkeerders en verdedigers leren zich op één aanvaller te zetten.',
 ['De trainer gooit een vrije bal in bij de libero van team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet hoog op naar de gekozen buitenaanvaller.', 'De buitenaanvaller slaat over het net tegen een dubbelblok dat al klaarstaat.'],
 ['Aanvaller: kies vóór de sprong al wat je doet, en wissel steeds af.', 'Blok: sluit samen op de aanvaller, de verdediging staat achter de gaten van het blok.'],
 'Moeilijker: de aanvaller mag alleen rechtdoor of alleen schuin slaan. Makkelijker: één ander mag ook een bal krijgen.',
 six({'LIB': [(280, 590), (280, 560), (285, 555), (285, 555)], 'SV': [(420, 590), (400, 470), (335, 375), (335, 375)],
      'PL1': [(165, 470), (165, 455), (155, 385), (150, 362)],
      'ODI': [(165, 270), (165, 290), (165, 310), (165, 322)], 'OMI': [(280, 280), (250, 290), (215, 310), (200, 322)]}, [TRV]),
 [(488, 468), (282, 556), (335, 372), (150, 358), (330, 140)]))

E(ex(337, 'Basis! Om en om blokken', 'spel', ['blok', 'verdediging'], V,
 'Zes tegen zes, beide teams in hun basisopstelling. De trainer staat naast het veld, roept "Basis!" en gooit de bal naar de spelverdeler van één team. De buitenaanvaller van dat team loopt van het net af, krijgt een hoge set en slaat; de overkant blokt met twee spelers. De volgende bal gaat naar het andere team. Na een ronde buiten volgen een ronde achteraanval en een ronde midden.',
 'Blokkeerders oefenen hun kijkvolgorde rustig en voorspelbaar: bal, spelverdeler, aanvaller, handen in de baan. De aanvallende ploeg oefent de blokdekking.',
 ['De trainer roept "Basis!" en gooit de bal naar de spelverdeler van team A.', 'De spelverdeler zet hoog op naar de buitenaanvaller, die van het net is afgelopen.', 'De buitenaanvaller slaat tegen het tweemansblok van de overkant.', 'Het blok kaatst de bal terug; de libero van team A dekt de bal op. Daarna krijgt team B de bal.'],
 ['Blokkeerders: eerst naar de spelverdeler kijken, dan pas naar de aanvaller.', 'Aanvallers: laag in de dekking rond de aanvaller, handen klaar.'],
 'Moeilijker: de spelverdeler mag kiezen tussen buiten en rechts. Makkelijker: de trainer zegt vooraf wie er slaat.',
 six({'SV': [(380, 400), (335, 375), (335, 375), (335, 375)], 'PL1': [(165, 400), (150, 440), (150, 362), (160, 420)],
      'MID': [(280, 400), (270, 420), (230, 430), (220, 420)], 'LIB': [(280, 590), (260, 540), (215, 470), (195, 445)],
      'ODI': [(165, 270), (165, 290), (165, 322), (165, 300)], 'OMI': [(280, 280), (230, 300), (195, 322), (220, 300)]},
     [['T', TR, (490, 470)]]),
 [(488, 468), (335, 372), (150, 358), (168, 320), (195, 440)]))

E(ex(338, 'Fout gemaakt? Jij krijgt de nieuwe bal', 'spel', ['transitie', 'verdediging'], A,
 'Zes tegen zes. De trainer begint met een vrije bal. Gaat de rally dood, dan gooit de trainer meteen een nieuwe bal in bij het team dat de fout maakte, zodat dat team het direct goed kan maken. Begin rustig en voer het tempo op zodra de fouten minder worden. Tel hoeveel rally\'s achter elkaar zonder eigen fout eindigen.',
 'Leren van een fout terwijl hij nog vers is: dezelfde situatie meteen nog een keer, nu goed. Goed voor jeugd die vaak te snel wil scoren.',
 ['De trainer gooit een vrije bal in bij team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet snel op naar de middenaanvaller.', 'De middenaanvaller slaat de bal uit; team A maakte de fout en krijgt dus meteen de volgende bal.'],
 ['Na een fout: kort zeggen wat beter moet, dan de volgende bal.', 'Liever een zekere bal in het veld dan een harde fout.'],
 'Moeilijker: de nieuwe bal komt als harde aanval van de trainer. Makkelijker: de nieuwe bal komt hoog en langzaam.',
 six(VRIJ, [TRV]), [(488, 468), (282, 556), (335, 372), (255, 348), (470, 120)]))

E(ex(339, 'Aanvallers-survivor', 'spel', ['aanval', 'verdediging'], A,
 'Een rij van drie aanvallers op positie 4 en een trainer die opgooit bij het net. Aan de overkant staan in het begin twee verdedigers. De trainer gooit een hoge bal op en de eerste aanvaller slaat. Slaat hij in het veld, dan sluit hij weer achteraan in de rij. Slaat hij uit of in het net, dan gaat hij naar de overkant en wordt verdediger. Een verdediger die een aanval goed hoog verdedigt, mag terug in de rij. Wie als laatste overblijft, wint.',
 'Veel aanvallen onder lichte druk, en verdedigers die echt willen verdedigen omdat ze dan weer mogen slaan.',
 ['De trainer gooit een hoge bal op bij positie 4.', 'De eerste aanvaller slaat de bal in het veld aan de overkant.', 'Een verdediger aan de overkant verdedigt de bal hoog omhoog.', 'De verdediger speelt de bal terug naar de trainer en mag zelf terug in de rij.'],
 ['Aanvaller: slaan in het veld gaat voor hard slaan.', 'Verdediger: laag staan en de bal hoog voor je houden.'],
 'Makkelijker: verdedigers mogen de bal vangen. Moeilijker: alleen tips en plaatsballen, of met een spelverdeler in plaats van de trainer.',
 [['T', TR, (300, 385)],
  ['A1', Y, (130, 450), (150, 362), (150, 372), (130, 430)], ['A2', Y, (130, 500)], ['A3', Y, (130, 550)],
  ['V1', OPP, (200, 165), (200, 155), (205, 150), (240, 200)], ['V2', OPP, (360, 150)]],
 [(300, 382), (150, 358), (200, 150), (240, 196), (300, 382)], need=5))

E(ex(340, 'De trainer roept het aantal aanrakingen', 'spel', ['transitie', 'aanval'], V,
 'Vier tegen vier. De trainer staat naast het net met ballen. Bij elke bal die over het net gaat, roept de trainer "een", "twee" of "drie": zoveel keer moet het team dat de bal krijgt hem raken voordat hij weer over het net gaat. Een team dat het verkeerde aantal speelt, verliest de rally. De trainer brengt na elke rally een nieuwe bal in, om en om.',
 'Snel omschakelen in een chaotische rally: luisteren, meteen weten wie de bal neemt en hoe je hem over krijgt.',
 ['De trainer roept "twee" en gooit de bal in bij speler A.', 'Speler A passt de bal hoog naar speler C bij het net.', 'Speler C slaat de tweede bal over het net; de trainer roept "drie".', 'De overkant verdedigt de bal naar hun spelverdeler en bouwt met drie aanrakingen op.'],
 ['Roep het getal na, dan weet iedereen het.', 'Bij "een": meteen een bal op een lege plek, niet vasthouden.'],
 'Moeilijker: de trainer roept het getal pas als de bal al over het net is. Makkelijker: alleen "twee" en "drie".',
 [['T', TR, (490, 345)],
  ['A', Y, (165, 570), (165, 555), (170, 560), (170, 560)], ['B', Y, (395, 560)],
  ['C', Y, (165, 430), (165, 420), (165, 372), (180, 400)], ['D', Y, (300, 420)],
  ['O1', OPP, (165, 290)], ['OSV', OPP, (395, 290), (395, 290), (360, 300), (285, 304)],
  ['O3', OPP, (165, 120)], ['O4', OPP, (330, 130), (330, 135), (330, 150), (330, 155)]],
 [(488, 345), (165, 550), (165, 370), (330, 150), (282, 300)], need=8))

E(ex(341, 'Duel van de buitenaanvallers', 'spel', ['sideout', 'service'], V,
 'Zes tegen zes, gewone rally\'s, maar elk team wijst één serveerder en zijn buitenaanvaller aan als "held". De serveerders serveren om en om. De eerste set van elk team moet naar de buitenaanvaller. Naast de gewone stand houden de twee buitenaanvallers en de twee serveerders hun eigen duelstand bij: de buitenaanvaller scoort met een winnende aanval, de serveerder met een ace of een pass waar de overkant niet uit kan aanvallen.',
 'Een één-op-één-gevoel in een teamspel: de serveerder probeert de buitenaanvaller het leven zuur te maken, de buitenaanvaller moet zich toch vrijspelen.',
 ['De serveerder van de overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet de eerste bal verplicht op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net en scoort een punt in het duel als hij de rally wint.'],
 ['Serveerder: mik op de buitenaanvaller of op de plek waar hij moet lopen.', 'Buitenaanvaller: na je pass meteen ruim naar buiten voor je aanloop.'],
 'Moeilijker: ook in de rally daarna gaat elke set naar de buitenaanvaller. Makkelijker: de serveerder serveert vanaf de 3-meterlijn verder naar achteren.',
 six(ONTV), B_ONTV))

E(ex(342, 'Drie raak, dan draaien', 'spel', ['sideout', 'service'], V,
 'Zes spelers in hun ontvangstopstelling, aan de overkant twee serveerders achter de achterlijn. De serveerders serveren om en om en zo scherp mogelijk. Het ontvangende team moet in deze rotatie drie aanvallen in het veld slaan; dan draait het door naar de volgende rotatie. Zo gaat het door alle zes rotaties. De trainer houdt de tijd bij en het team probeert elke week sneller rond te zijn.',
 'Side-out in elke rotatie: een goede pass onder druk van een agressieve service, en een aanval die in het veld komt.',
 ['De serveerder serveert over het net op het ontvangende team.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat in het veld aan de overkant: dat is één van de drie.'],
 ['Passers: ruim staan en praten, de service komt snel achter elkaar.', 'Aanvallers: in het veld gaat voor, een fout kost tijd.'],
 'Moeilijker: drie keer raak achter elkaar, anders opnieuw beginnen in die rotatie. Makkelijker: de serveerders mogen een stap naar binnen.',
 [[n, KLEUR6.get(n, Y)] + list(ONTV.get(n) or [p]) for n, p in OWN6.items()]
 + [['OSV', OPP] + ONTV['OSV'], ['S2', OPP, (395, 22)], ['T', TR, (520, 640)]],
 B_ONTV, need=8))

E(ex(343, 'Wegstrepen: alleen de ontvangers scoren', 'spel', ['sideout', 'service'], H,
 'Zes tegen zes in rondes van acht services: elk team serveert er vier, om en om, wie de rally ook wint. Alleen het ontvangende team kan punten halen: 3 punten als het de rally wint met de eerste aanval, 1 punt als het later in de rally wint. Wint het serverende team, dan is dat alleen een "stop". Na elke ronde wordt weggestreept: 8-5 wordt 3-0. Mist een serveerder, dan mag hij nog één keer; mist hij weer, dan gooit de trainer een vrije bal in. Eerste team op 11 wint.',
 'Scoren met de eerste aanval na de pass, en als serverend team die eerste aanval voorkomen met een goede service en een goed blok.',
 ['Team A serveert over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler.', 'Hun spelverdeler zet op naar de aanvaller aan de rechterkant.', 'Die slaat over het net en team A blokt en verdedigt; scoort de overkant meteen, dan krijgt die 3 punten.'],
 ['Ontvangers: de eerste aanval is de duurste, kies hem goed.', 'Serveerders: druk zetten mag, maar een gemiste service kost een punt voor de ander.'],
 'Moeilijker: een gemiste tweede service geeft de overkant meteen 1 punt. Makkelijker: speel tot 7, en wissel na elke ronde van rotatie.',
 six(SERV, [['T', TR, (520, 470)]]), B_SERV))

# ============================================================ INSPELEN (10 min)
E(ex(344, 'Tikken en plaatsen binnen de 3 meter', 'insp', ['inspelen', 'aanval'], A,
 'Drie tegen drie op een klein veld: de zijlijnen en de 3-meterlijnen zijn de grenzen. Gewoon spelen met drie aanrakingen, maar aanvallen mag alleen met een tip of een plaatsbal (met gestrekte arm, niet hard slaan). Na elke rally draait het team één plek door. Tellen hoeft niet.',
 'Rustig warm worden met veel balcontact, de handen en het gevoel voor een tip en een plaatsbal, en het verdedigen van korte ballen.',
 ['Speler A speelt de bal bovenhands over het net naar speler F.', 'Speler F passt de bal naar speler E bij het net.', 'Speler E zet op naar speler D.', 'Speler D tipt de bal over het blok naar de lege plek in het korte veld.'],
 ['Kijk waar de lege plek is voordat je tipt.', 'Verdedigers: laag en dicht bij het net, de bal blijft kort.'],
 'Groter veld: half veld in de lengte. Moeilijker: een tip telt alleen als hij binnen de 3 meter landt zonder aanraking.',
 [['A', Y, (200, 420), (200, 420), (200, 425), (200, 425)], ['B', Y, (300, 380), (300, 380), (300, 380), (205, 355)],
  ['C', Y, (400, 440)],
  ['D', OPP, (200, 260), (200, 262), (200, 290), (200, 322)], ['E', OPP, (300, 300), (300, 300), (300, 306), (300, 300)],
  ['F', OPP, (400, 262)]],
 [(200, 415), (400, 262), (300, 304), (200, 320), (330, 440)], need=6))

E(ex(345, 'Geen bal onaangeraakt', 'insp', ['inspelen', 'verdediging'], A,
 'Vier tegen vier. De trainer staat aan de overkant naast het veld en slaat of gooit een downball in, tussen twee spelers in. Daarna wordt de rally uitgespeeld. Valt een bal op de grond zonder dat iemand hem geraakt heeft, dan kost dat 2 punten; is hij wel geraakt, dan 1. Speel tot 10 en wissel dan de teams van kant.',
 'Warm worden met de instelling dat je naar elke bal gaat: rollen, duiken en de bal in elk geval aanraken.',
 ['De trainer slaat een downball naar team A, tussen speler A en speler B in.', 'Speler A gaat ervoor en speelt de bal omhoog.', 'De spelverdeler zet op naar speler C.', 'Speler C slaat de bal over het net.'],
 ['Roep vroeg wie de bal neemt, vooral in de naad.', 'Liever een slordige aanraking dan een bal die zomaar valt.'],
 'Moeilijker: alleen de 2 punten tellen, en de trainer speelt korte ballen. Makkelijker: drie tegen drie op een half veld.',
 [['T', TR, (490, 282)],
  ['A', Y, (165, 560), (230, 560), (230, 560), (200, 560)], ['B', Y, (395, 560)],
  ['C', Y, (280, 450), (280, 450), (285, 400), (285, 366)], ['SV', SV, (360, 400), (340, 380), (335, 375), (335, 375)],
  ['O1', OPP, (165, 120), (165, 120), (180, 125), (200, 135)], ['O2', OPP, (395, 120)], ['O3', OPP, (280, 230)], ['O4', OPP, (330, 300)]],
 [(488, 282), (235, 555), (335, 372), (285, 362), (200, 130)], need=8))

for _d in NIEUW_V2A:
    _d['vast'] = True  # geen automatisch doordraaien: iedereen houdt zijn eigen plek

# ---- deel B (learnvolley + volleytools)
NIEUW_R2B = []
E = NIEUW_R2B.append
# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 2 (bron B): spelsituatie (n346-n351) en inspelen (n352-n357).
# Eigen woorden; ideeen uit openbare oefeningen op volleytools.nl (o.a. 438, 443, 446, 447, 450, 466, 469, 470, 484, 485, 486)
# en learnvolley.com/drills (serve-receive triangle, serving under pressure).
# Verwacht dat E (append op de lijst) en ex(), P, kleuren en niveaus al bestaan, zoals in extra-verdub1.py.
# Spelers hebben 7 plekken (geen automatisch doordraaien); stilstaande spelers via _r2b7(p).


def _r2b7(*q):
    """Vul aan tot 7 plekken. 1 plek = blijft staan; 5 plekken = daarna even blijven en terug naar de start; 6 = terug naar de start."""
    q = list(q)
    if len(q) == 1:
        return q * 7
    if len(q) == 5:
        return q + [q[4], q[0]]
    if len(q) == 6:
        return q + [q[0]]
    assert len(q) == 7
    return q


def _r2b_eb(d, houders, dx=-17, dy=9):
    """Extra bal die van hand tot hand gaat (zelfde als _eb in extra-2911.py): houders = 7 spelernamen, een per tijdstip."""
    sp = {q[0]: q[2] for q in d['p']}
    t = []
    for k, nm in enumerate(houders):
        x, y = sp[nm][k]
        v = [x + dx, y + dy]
        if k and houders[k - 1] != nm:
            v.append(1)
        t.append(v)
    d.setdefault('eb', []).append(t)
    return d


# ============================================================ SPELSITUATIE (20 min)
E(ex(346, 'Pepper met acht: het duo wisselt steeds van kant', 'spel', ['aanval', 'verdediging', 'transitie'], V,
 'Acht spelers. Aan elke kant van het net staan drie verdedigers in het achterveld. Een spelverdeler en een aanvaller vormen samen het duo: '
 'zij spelen steeds aan de kant waar de bal is. Na hun aanval duiken ze onder het net door en bouwen aan de andere kant meteen de volgende aanval op. '
 'Na 10 aanvallen wordt een ander tweetal het duo. Met negen spelers wisselt een extra verdediger na elke rally in.',
 'Doorlopend aanvallen en verdedigen zonder stilstand: de verdedigers lezen de aanvaller, het duo leert snel omschakelen en opnieuw klaarstaan.',
 ['E speelt aan de overkant een vrije bal over het net naar B.',
  'B passt de bal hoog naar de spelverdeler.',
  'De spelverdeler zet op naar de aanvaller op positie 4.',
  'De aanvaller slaat over het net naar F; daarna duiken spelverdeler en aanvaller onder het net door naar de overkant.'],
 ['Duo: na de aanval niet blijven kijken, maar meteen onder het net door.', 'Verdedigers: laag staan en de bal hoog naar het midden spelen, dan kan het duo opbouwen.'],
 'Moeilijker: de aanvaller moet afwisselend diagonaal en rechtdoor slaan. Makkelijker: de aanvaller speelt een harde plaatsbal in plaats van een smash.',
 [['A', Y] + _r2b7((165, 560)), ['B', Y] + _r2b7((280, 585), (280, 578), (280, 585), (280, 585), (280, 585)), ['C', Y] + _r2b7((395, 560)),
  ['SV', SV] + _r2b7((335, 380), (335, 380), (335, 378), (335, 378), (335, 380), (330, 335), (230, 305)),
  ['AV', Y] + _r2b7((165, 420), (165, 410), (165, 395), (160, 366), (165, 380), (250, 345), (395, 310)),
  ['D', OPP] + _r2b7((165, 120)), ['E', OPP] + _r2b7((280, 95)), ['F', OPP] + _r2b7((395, 120), (395, 120), (395, 120), (395, 125), (395, 128))],
 [(280, 100), (280, 574), (335, 372), (158, 358), (392, 132)]))

E(ex(347, 'Vier ballen snel na elkaar: van pass tot counter', 'spel', ['transitie', 'sideout', 'verdediging'], H,
 'Het eigen team staat in de ontvangst met zes spelers. De trainer staat aan de overkant op een box met een kar ballen en speelt vier ballen kort na elkaar in. '
 'Bal 1 is een service: pass, set en aanval buiten. Bal 2 gooit de spelverdeler zelf naar de libero, die perfect terugpasst; de spelverdeler zet achterover op naar de diagonaal. '
 'Bal 3 slaat de trainer vanaf de box op de verdediging: de libero verdedigt en de spelverdeler kiest een snelle bal voor het midden. '
 'Bal 4 is een vrije bal waarmee het team een counter speelt. Pas als alle vier de ballen gescoord zijn, draait het team door.',
 'Snel omschakelen tussen ontvangst, vrije bal en verdediging, en de spelverdeler leert bij elke soort eerste bal de juiste set te kiezen.',
 ['De trainer slaat bal 3 vanaf de box over het net op de libero.',
  'De libero verdedigt de bal hoog naar de spelverdeler.',
  'De spelverdeler zet snel op voor de middenaanvaller.',
  'De middenaanvaller slaat de snelle bal over het net; meteen daarna komt bal 4 als vrije bal.'],
 ['Na elke bal direct terug naar je plek voor de volgende situatie: niet nakijken.', 'Middenaanvaller: na de verdediging meteen aanlopen, ook als de bal nog niet hoog is.'],
 'Moeilijker: een tegenploeg met blok aan de overkant. Makkelijker: tussen de ballen telt de trainer tot drie.',
 [['TR', TR] + _r2b7((395, 300)), ['BX', W] + _r2b7((395, 300)), ['KAR', W] + _r2b7((470, 290)),
  ['SV', SV] + _r2b7((335, 380), (335, 380), (335, 378), (335, 378), (335, 380)),
  ['MID', Y] + _r2b7((280, 420), (285, 410), (290, 385), (290, 362), (290, 370)),
  ['DIA', Y] + _r2b7((410, 430)), ['PL1', Y] + _r2b7((165, 450)), ['PL2', Y] + _r2b7((165, 585)),
  ['LIB', LIB] + _r2b7((280, 585), (280, 565), (280, 570), (280, 580), (280, 585))],
 [(392, 296), (282, 560), (335, 372), (290, 354), (210, 140)]))

E(ex(348, '5 tegen 5: diagonaal slaan tegen een blok zonder rechtsachter', 'spel', ['aanval', 'blok', 'verdediging'], V,
 '5 tegen 5. Het eigen team speelt zonder middenaanvaller: twee passers, een libero, een spelverdeler die vanaf positie 1 inloopt en een buitenaanvaller op positie 4. '
 'De trainer serveert vanaf de overkant. De buitenaanvaller moet diagonaal slaan, richting de pion diep in het veld aan de overkant. '
 'De overkant verdedigt zonder rechtsachter, met een tweemansblok en een verdediger op positie 5. Daarna wordt de rally uitgespeeld. Na 8 aanvallen wisselen de teams.',
 'De aanvaller leert langs het blok diagonaal te slaan, de overkant leert de diagonaal met blok en verdediger samen dicht te zetten.',
 ['De trainer serveert vanaf de overkant over het net naar de eigen ploeg.',
  'De libero passt naar de spelverdeler, die vanaf positie 1 is ingelopen.',
  'De spelverdeler zet hoog op naar positie 4.',
  'De buitenaanvaller slaat diagonaal langs het blok naar de pion; aan de overkant verdedigt de speler op positie 5.'],
 ['Aanvaller: kijk bij de aanloop waar het blok staat en sla over de buitenste hand naar binnen.', 'Overkant: het blok sluit de lijn, de verdediger op 5 staat diep op de diagonaal.'],
 'Moeilijker: de overkant blokt met drie. Makkelijker: de overkant blokt met één speler.',
 [['TR', TR] + _r2b7((300, 18)), ['PN1', W] + _r2b7((410, 150)),
  ['SV', SV] + _r2b7((420, 590), (390, 500), (335, 380), (335, 378), (335, 380)),
  ['PL1', Y] + _r2b7((165, 450), (165, 455), (170, 430), (156, 366), (165, 380)),
  ['PL2', Y] + _r2b7((165, 585)), ['LIB', LIB] + _r2b7((280, 585), (280, 576), (280, 580), (280, 585), (280, 585)),
  ['DIA', Y] + _r2b7((410, 440)),
  ['OB2', OPP] + _r2b7((165, 300), (165, 300), (165, 310), (165, 328), (165, 328)),
  ['OB3', OPP] + _r2b7((280, 290), (280, 290), (230, 315), (200, 328), (200, 328)),
  ['O4', OPP] + _r2b7((395, 290), (395, 290), (390, 260), (380, 230), (380, 230)),
  ['O6', OPP] + _r2b7((280, 95), (280, 95), (270, 110), (250, 120), (250, 120)),
  ['O5', OPP] + _r2b7((395, 100), (395, 100), (400, 120), (400, 140), (400, 148))],
 [(300, 22), (280, 572), (335, 372), (152, 358), (402, 150)]))

E(ex(349, 'Tien ballen weg: hoe lang houdt de ontvangst het vol?', 'spel', ['service', 'sideout'], A,
 'Twee groepen. Groep A verdeelt zich over beide veldhelften in de ontvangst. Groep B staat achter de twee achterlijnen en heeft samen tien ballen. '
 'Groep B serveert om de beurt. Een service die de ontvangers goed naar de trainer aan de zijkant passen, of die in het net of uit gaat, is weg: de trainer vangt de bal en gooit hem in de kar. '
 'Een ace mag groep B opnieuw gebruiken. Groep B telt hoeveel services nodig zijn tot alle tien de ballen in de kar liggen. Daarna wisselen; de groep die het langst volhoudt, wint.',
 'Serveren met druk en risico, en ontvangers die elke service rustig en hoog naar een vast doel spelen.',
 ['Een serveerder van groep B serveert vanaf de overkant over het net.',
  'De ontvanger passt de bal naar de trainer aan de zijkant.',
  'De trainer vangt de bal en gooit hem in de kar: die bal is op.',
  'Groep B telt hardop hoeveel ballen er nog over zijn; de volgende serveerder maakt zich klaar.'],
 ['Ontvangers: roep vroeg wie de bal neemt en pass hoog, niet hard.', 'Serveerders: neem risico, want alleen een ace levert je bal terug op.'],
 'Moeilijker voor de ontvangers: de pass moet zo goed zijn dat de trainer hem kan vangen zonder te stappen. Makkelijker: de bal alleen aanraken en hoog houden is genoeg.',
 [['TR', TR] + _r2b7((490, 455)), ['KAR', W] + _r2b7((505, 515)),
  ['SA1', OPP] + _r2b7((165, 20)), ['SB2', OPP] + _r2b7((395, 660)),
  ['R1', Y] + _r2b7((165, 540)), ['R2', Y] + _r2b7((280, 560), (280, 555), (280, 560), (280, 560), (280, 560)), ['R3', Y] + _r2b7((395, 540)),
  ['R4', Y] + _r2b7((165, 140)), ['R5', Y] + _r2b7((280, 120)), ['R6', Y] + _r2b7((395, 140))],
 [(165, 24), (280, 552), (485, 450), (505, 512), (505, 512)]))

E(ex(350, 'Inrennen, passen en een driemeteraanval', 'spel', ['sideout', 'aanval', 'service'], H,
 'Aan de overkant staat een serveerder. Drie verdedigers wachten buiten het eigen veld: V1 links naast de zijlijn, V2 achter de achterlijn en V3 rechts naast de zijlijn. '
 'Zodra de serveerder de bal raakt, rennen ze het veld in. Wie de bal krijgt, passt naar de spelverdeler op positie 2. '
 'Die zet op achter de driemeterlijn voor een van de twee anderen, die met een achteraanval scoort. Na elke bal komen er drie nieuwe verdedigers; na een paar rondes wisselen de taken.',
 'Snel vanuit beweging de ontvangst opbouwen en toch een goede achteraanval maken: lezen, inrennen, roepen en meteen klaarstaan voor de aanloop.',
 ['De serveerder serveert vanaf de overkant; op de slag rennen V1, V2 en V3 het veld in.',
  'V2 passt de bal naar de spelverdeler op positie 2.',
  'De spelverdeler zet een bal op achter de driemeterlijn voor V1.',
  'V1 springt af achter de driemeterlijn en slaat over het net.'],
 ['Pas inrennen als de serveerder de bal raakt, en voor de pass stilstaan.', 'Wie niet passt, maakt meteen ruimte voor de aanloop achter de driemeterlijn.'],
 'Moeilijker: de serveerder rent na zijn service het veld in en verdedigt de achteraanval. Makkelijker: de verdedigers starten al op de achterlijn in het veld.',
 [['SRV', OPP] + _r2b7((280, 20)),
  ['V1', Y] + _r2b7((80, 520), (165, 530), (175, 520), (200, 470), (200, 470)),
  ['V2', Y] + _r2b7((280, 665), (280, 562), (280, 570), (280, 580), (280, 585)),
  ['V3', Y] + _r2b7((480, 540), (395, 540), (390, 530), (390, 530), (390, 530)),
  ['SV', SV] + _r2b7((400, 380), (400, 380), (398, 377), (398, 377), (400, 380))],
 [(280, 24), (280, 556), (398, 370), (203, 462), (250, 120)]))

E(ex(351, 'Passdrietal met cijfers: roep vroeg en serveer op de naad', 'spel', ['service', 'sideout'], A,
 'Drie passers staan op 5, 6 en 1, een spelverdeler op de plek tussen 2 en 3 en een aanvaller op 4. Aan de overkant staat een rij serveerders. '
 'Elke serveerder noemt voor de toss hardop waar hij heen serveert: zone 5, 6, 1 of een naad tussen twee passers. Een passer moet "ik" roepen voordat de bal over het net is. '
 'De spelverdeler geeft elke pass een cijfer: 3 perfect, 2 goed, 1 slecht, 0 niet speelbaar. Een 2 of 3 is een punt voor de passers, maar alleen als er op tijd geroepen is. '
 'Een 0 of 1 is een punt voor de serveerders, met 2 punten extra als de service in de genoemde zone landde. Een service in het net of uit is een punt voor de passers. Tot 15, daarna wisselen.',
 'Passers leren de naden te verdelen en vroeg te roepen; serveerders leren met een plan te serveren in plaats van zomaar over het net.',
 ['Een serveerder serveert over het net, gericht op de naad tussen twee passers.',
  'De passer die "ik" riep, passt naar de spelverdeler.',
  'De spelverdeler roept het cijfer van de pass en zet op naar positie 4.',
  'De aanvaller slaat over het net; daarna serveert de volgende.'],
 ['Roep voordat de bal het net passeert, niet pas als hij bij je is.', 'Kijk naar de arm van de serveerder: daar zie je al waar de bal heen gaat.'],
 'Moeilijker: de passers scoren pas na drie passes van 2 of meer op rij. Makkelijker: twee passers op 5 en 1 die elk een half veld nemen.',
 [['S1', OPP] + _r2b7((300, 20)), ['S2', OPP] + _r2b7((345, 20)),
  ['P5', Y] + _r2b7((165, 575), (215, 580), (215, 580), (210, 575), (190, 575)),
  ['P6', Y] + _r2b7((280, 600)), ['P1', Y] + _r2b7((395, 575)),
  ['SV', SV] + _r2b7((335, 380), (335, 380), (335, 378), (335, 378), (335, 380)),
  ['AV', Y] + _r2b7((165, 420), (165, 420), (165, 405), (158, 366), (165, 380))],
 [(300, 24), (220, 574), (335, 372), (155, 358), (290, 130)]))

# ============================================================ INSPELEN (10 min)
_d = ex(352, 'Vier ploegjes: in drie keer over en dan wisselen', 'insp', ['aanval', 'transitie'], A,
 'Vier ploegjes van drie. Ploeg A staat in het eigen veld en ploeg B aan de overkant; ploeg C wacht naast het eigen veld en ploeg D naast het veld aan de overkant. '
 'De trainer gooit een bal in bij ploeg A. Die speelt de bal in drie keer over: een pass, een set en een smash uit stand. '
 'Daarna loopt ploeg A meteen het veld uit en komt ploeg C erin. Ploeg B speelt de bal ook in drie keer terug en wisselt dan met ploeg D. '
 'Gaat de bal op de grond, dan gooit de trainer een nieuwe bal in.',
 'Inspelen met alle aanrakingen en meteen in beweging blijven: na je bal snel van het veld, de volgende ploeg staat al klaar.',
 ['De trainer gooit een bal in bij ploeg A.',
  'A1 passt de bal hoog naar A2 aan het net.',
  'A2 zet op voor A3, die dicht bij het net is komen staan.',
  'A3 slaat de bal uit stand over het net; ploeg A loopt naar de kant en ploeg C komt erin.'],
 ['Wissel snel maar zonder botsingen: uit het veld aan de zijkant, erin vanaf de zijkant.', 'Smash uit stand: hoog raken en de bal naar beneden in het veld slaan.'],
 'Moeilijker: de derde bal moet een sprongsmash zijn. Makkelijker: de derde bal mag een bovenhandse bal over het net zijn.',
 [['TR', TR] + _r2b7((505, 370)),
  ['A1', Y] + _r2b7((200, 560), (200, 555), (200, 560), (200, 560), (230, 580), (420, 655), (420, 655)),
  ['A2', Y] + _r2b7((280, 420), (280, 405), (280, 398), (280, 400), (330, 470), (470, 640), (470, 640)),
  ['A3', Y] + _r2b7((360, 540), (360, 500), (355, 430), (352, 398), (400, 470), (515, 610), (515, 610)),
  ['C1', Y] + _r2b7((490, 480), (490, 480), (490, 480), (490, 480), (490, 480), (280, 420), (280, 420)),
  ['C2', Y] + _r2b7((490, 520), (490, 520), (490, 520), (490, 520), (490, 520), (360, 540), (360, 540)),
  ['C3', Y] + _r2b7((490, 560), (490, 560), (490, 560), (490, 560), (490, 560), (200, 560), (200, 560)),
  ['B1', OPP] + _r2b7((200, 130)), ['B2', OPP] + _r2b7((280, 270)), ['B3', OPP] + _r2b7((360, 130)),
  ['D1', OPP] + _r2b7((70, 120)), ['D2', OPP] + _r2b7((70, 160)), ['D3', OPP] + _r2b7((70, 200))],
 [(500, 368), (200, 552), (280, 395), (352, 392), (210, 135)])
E(_d)

E(ex(353, 'Teaminspelen: aanslaan, passen, aanvallen en aansluiten', 'insp', ['aanval', 'sideout'], V,
 'Aan elke kant van het net staat een vaste spelverdeler en een rij spelers op positie 6. De voorste van de rij aan de overkant slaat de bal uit stand over het net naar de voorste van de eigen rij. '
 'Die passt naar de spelverdeler, loopt meteen uit naar positie 4 en slaat de set rechtdoor over het net. Daarna haalt hij zijn bal op en sluit achteraan in de rij aan de overkant. '
 'Wie net heeft aangeslagen, is daarna zelf de passer voor de bal die van de andere kant komt. Zo draait iedereen door: aanslaan, passen, aanvallen, aansluiten.',
 'Iedereen raakt in korte tijd veel ballen in de volgorde van de wedstrijd: pass, aanloop en aanval, met een vaste spelverdeler die mee inspeelt.',
 ['Q1 slaat de bal vanaf positie 6 aan de overkant over het net naar P1.',
  'P1 passt naar de spelverdeler en loopt meteen uit naar positie 4.',
  'De spelverdeler zet op naar positie 4, waar P1 aanloopt.',
  'P1 slaat rechtdoor over het net, haalt daarna zijn bal op en sluit aan in de rij aan de overkant.'],
 ['Na de pass in een boog naar buiten lopen, zodat je recht op de set kunt aanlopen.', 'Rechtdoor slaan: schouder en heup naar de zijlijn gedraaid.'],
 'Moeilijker: om de beurt rechtdoor en diagonaal. Makkelijker: de aanvaller slaat uit stand vanaf de driemeterlijn.',
 [['SV', SV] + _r2b7((335, 380)),
  ['P1', Y] + _r2b7((280, 560), (280, 554), (220, 470), (160, 368), (165, 385), (100, 345), (310, 40)),
  ['P2', Y] + _r2b7((280, 600), (280, 600), (280, 600), (280, 600), (280, 590), (280, 565), (280, 560)),
  ['P3', Y] + _r2b7((280, 640), (280, 640), (280, 640), (280, 640), (280, 630), (280, 605), (280, 600)),
  ['OSV', OPP] + _r2b7((225, 300)), ['Q1', OPP] + _r2b7((280, 120)), ['Q2', OPP] + _r2b7((280, 80)), ['Q3', OPP] + _r2b7((280, 40))],
 [(280, 125), (280, 550), (335, 372), (156, 360), (165, 150)]))

E(ex(354, 'Botsen, verdedigen, toetsen en aanvallen in tweetallen', 'insp', ['verdediging', 'aanval'], A,
 'Tweetallen met één bal, een mat en een pion op de eigen helft; aan de overkant ligt een doelzone. A staat bij de mat, B achterin. '
 'A botst de bal hard op de mat zodat hij naar B stuit, en loopt naar de pion. B verdedigt naar A, die eerst een controletoets voor zichzelf speelt en de bal dan bovenhands naar B speelt. '
 'B is intussen naar de plek van de spelverdeler gelopen en zet op voor A, die de bal over het net in de doelzone slaat. Na 5 keer wisselen A en B van taak.',
 'Alle technieken achter elkaar en steeds in beweging: verdedigen, controleren, opzetten en aanvallen, als opbouw naar het echte werk.',
 ['A botst de bal hard op de mat, zodat hij naar B stuit, en loopt naar de pion.',
  'B verdedigt de bal naar A bij de pion; A speelt een controletoets voor zichzelf.',
  'A speelt de bal bovenhands naar B, die naar de plek van de spelverdeler is gelopen.',
  'B zet op voor A, en A slaat over het net in de doelzone.'],
 ['Verdedigen: laag, armen stil en de bal hoog naar je partner.', 'A: na de bovenhandse bal meteen naar buiten voor de aanloop.'],
 'Moeilijker: A slaat afwisselend in twee doelzones. Makkelijker: A gooit de bal op de mat in plaats van te botsen, en slaat uit stand.',
 [['M', W] + _r2b7((250, 455)), ['PN1', W] + _r2b7((180, 525)), ['ZN1', W] + _r2b7((230, 140)),
  ['A', Y] + _r2b7((250, 405), (205, 480), (188, 498), (188, 495), (160, 368), (165, 385), (250, 405)),
  ['B', Y] + _r2b7((300, 585), (300, 578), (300, 585), (335, 378), (335, 378), (330, 400), (300, 585))],
 [(250, 410), (300, 570), (190, 490), (335, 372), (158, 360), (230, 140)]))

_d = ex(355, 'Vijf tegen vijf met vier ballen', 'insp', ['sideout'], V,
 'Vijf tegen vijf: aan elke kant een spelverdeler, een linksvoor, een rechtsvoor, een linksachter en een rechtsachter. De vier voorspelers hebben elk een bal, dus er zijn vier ballen in het spel. '
 'Op het startsein spelen beide rechtsvoor hun bal schuin over het net naar de rechtsachter aan de overkant. Op het moment dat die rechtsachter passt, spelen beide linksvoor hun bal schuin over naar de linksachter aan de overkant. '
 'De spelverdeler zet een pass van rechtsachter altijd op naar zijn eigen rechtsvoor, en een pass van linksachter naar zijn eigen linksvoor. Die spelen de bal weer schuin over, en zo blijven de vier ballen rondgaan.',
 'Rustig inspelen met veel balcontacten, terwijl iedereen moet opletten waar zijn volgende bal vandaan komt. De spelverdeler leert snel kijken en kiezen.',
 ['De rechtsvoor aan de overkant speelt zijn bal schuin over het net naar onze rechtsachter.',
  'De rechtsachter passt naar de spelverdeler.',
  'De spelverdeler zet op naar de rechtsvoor.',
  'Onze rechtsvoor speelt de bal schuin over het net naar de rechtsachter aan de overkant.'],
 ['Na elke bal meteen kijken waar de volgende vandaan komt.', 'Speel de ballen hoog en rustig; het gaat om ritme, niet om tempo.'],
 'Moeilijker: de voorspelers slaan de bal uit stand over het net. Makkelijker: begin met twee ballen (alleen de rechterkant) en voeg pas later de andere twee toe.',
 [['SV', SV] + _r2b7((335, 380)), ['LV', Y] + _r2b7((165, 400)), ['RV', Y] + _r2b7((395, 400)),
  ['LA', Y] + _r2b7((165, 580)), ['RA', Y] + _r2b7((395, 580)),
  ['OSV', OPP] + _r2b7((225, 300)), ['OLV', OPP] + _r2b7((395, 280)), ['ORV', OPP] + _r2b7((165, 280)),
  ['OLA', OPP] + _r2b7((395, 100)), ['ORA', OPP] + _r2b7((165, 100))],
 [(165, 285), (395, 575), (335, 372), (395, 395), (165, 105)])
_r2b_eb(_d, ['RV', 'ORA', 'OSV', 'ORV', 'RA', 'RA', 'RA'])     # bal van onze rechtsvoor: rechterbaan de andere kant op
_r2b_eb(_d, ['LV', 'LV', 'OLA', 'OSV', 'OLV', 'OLV', 'OLV'])   # bal van onze linksvoor
_r2b_eb(_d, ['OLV', 'OLV', 'LA', 'SV', 'LV', 'LV', 'LV'])      # bal van hun linksvoor
E(_d)

_d = ex(356, 'Rechthoek met drie spelers en twee ballen', 'insp', ['sideout'], A,
 'Drietallen met twee ballen in een rechthoek van vier pionnen, ongeveer 4 bij 4 meter. Er staan drie spelers op de hoeken, dus er is altijd één hoek leeg. '
 'Wie een bal speelt, loopt meteen naar de lege hoek. De twee ballen gaan om de beurt: terwijl de ene bal onderweg is, speelt de speler met de andere bal al naar de volgende. '
 'Begin met twee aanrakingen (eerst voor jezelf, dan door), daarna in één keer. Na 2 minuten wissel je van techniek: bovenhands, dan onderarms.',
 'Balcontrole met overzicht: twee ballen in de gaten houden, snel verplaatsen en op tijd stilstaan voor je speelt.',
 ['A speelt bal 1 naar B en loopt naar de lege hoek.',
  'C speelt bal 2 naar A en loopt naar de hoek die A net vrijmaakte.',
  'B speelt bal 1 naar C en loopt naar de lege hoek.',
  'A speelt bal 2 naar B en loopt weer naar de lege hoek; zo gaat het rond.'],
 ['Eerst kijken waar de lege hoek is, dan pas spelen.', 'Speel de bal hoog genoeg, zodat je partner tijd heeft om stil te staan.'],
 'Moeilijker: alleen in één aanraking en met een derde bal. Makkelijker: één bal en vangen-gooien.',
 [['PN1', W] + _r2b7((180, 400)), ['PN2', W] + _r2b7((380, 400)), ['PN3', W] + _r2b7((380, 600)), ['PN4', W] + _r2b7((180, 600)),
  ['A', Y] + _r2b7((200, 420), (200, 580), (200, 580), (200, 580), (360, 420), (360, 420), (360, 420)),
  ['B', Y] + _r2b7((360, 420), (360, 420), (360, 420), (360, 580), (360, 580), (360, 580), (360, 580)),
  ['C', Y] + _r2b7((360, 580), (360, 580), (200, 420), (200, 420), (200, 420), (200, 420), (200, 420))],
 [(200, 420), (360, 420), (360, 420), (200, 420), (200, 420)])
_r2b_eb(_d, ['C', 'C', 'A', 'A', 'B', 'B', 'B'])   # bal 2
E(_d)

E(ex(357, 'Inspelen en verschuiven naar je verdedigingsplek', 'insp', ['verdediging'], V,
 'Eigen helft: een spelverdeler aan het net en drie verdedigers op 5, 6 en 1. Ze beginnen in de basisplek voor een middenaanval. Aan de overkant staan een spelverdeler en twee aanvallers op hun positie 4 en 2. '
 'Wij spelen de bal over het net naar hun spelverdeler; die zet om beurten op naar voren of achterover. Zodra de set gaat, schuiven onze verdedigers naar hun plek voor een buitenaanval, '
 'zoveel mogelijk vanaf de zijlijn naar binnen. De aanvaller speelt de bal eerst gecontroleerd (bovenhands of een rustige slag), later met een niet te harde smash. Daarna terug naar de basisplek.',
 'De verdedigingsplekken inslijpen terwijl je inspeelt: weten waar je staat bij een middenaanval en waar je heen schuift als de bal naar buiten gaat.',
 ['V6 speelt de bal onderhands over het net naar de spelverdeler aan de overkant.',
  'De spelverdeler aan de overkant zet op naar hun positie 4; onze verdedigers schuiven naar hun plek.',
  'De aanvaller speelt de bal gecontroleerd over het net naar V5.',
  'V5 verdedigt hoog naar de spelverdeler en iedereen schuift terug naar de basisplek.'],
 ['Schuiven op het moment van de set, niet pas als de aanvaller slaat.', 'Stilstaan in je verdedigingshouding voordat de aanvaller de bal raakt.'],
 'Moeilijker: de overkant mag kiezen tussen positie 4, 2 en een tip achter het blok. Vervolg: twee teams spelen de rally uit. Makkelijker: de aanvaller gooit de bal.',
 [['SV', SV] + _r2b7((335, 380)),
  ['V5', Y] + _r2b7((180, 540), (180, 540), (190, 525), (192, 520), (190, 525)),
  ['V6', Y] + _r2b7((280, 565), (280, 565), (300, 600), (300, 600), (300, 600)),
  ['V1', Y] + _r2b7((380, 540), (380, 540), (425, 520), (425, 520), (425, 520)),
  ['OSV', OPP] + _r2b7((225, 305), (225, 308), (225, 305), (225, 305), (225, 305)),
  ['OA4', OPP] + _r2b7((395, 300), (395, 300), (395, 306), (395, 306), (395, 300)),
  ['OA2', OPP] + _r2b7((165, 300))],
 [(280, 560), (225, 300), (395, 300), (192, 515), (335, 372)]))

# ---- deel C (bestvolleyballdrills + sportplan)
# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 2 (bron-thread C): inspelen en spelsituatie, n358-n369.
# Eigen woorden; ideeen uit het openbare deel van bestvolleyballdrills.com en sportplan.net.
# Zelfde formaat als extra-verdub1.py: E(ex(...)). Helper _eb komt uit extra-2911.py (wordt eerder ingelezen).
NIEUW_R2C = []
E = NIEUW_R2C.append

def _eb_r2c(d, houders, dx=-17, dy=9):
    sp = {q[0]: q[2] for q in d['p']}
    t = []
    for k, nm in enumerate(houders):
        x, y = sp[nm][k]
        v = [x + dx, y + dy]
        if k and houders[k - 1] != nm:
            v.append(1)
        t.append(v)
    d.setdefault('eb', []).append(t)

# ------------------------------------------------------------ INSPELEN
E(ex(358, 'Dichtbij en ver: bovenhands langs het hele net', 'insp', ['inspelen', 'sideout'], A,
 'Tweetallen met één bal, ieder aan een kant van het net. Eerst staan beide spelers een halve meter van het net en spelen ze de bal bovenhands vlak over het net, terwijl ze samen zijwaarts naar het eind van het net schuiven. '
 'Aan het eind stappen ze allebei terug naar de 3-meterlijn en spelen ze de bal hoog over het net, nu de andere kant op. Daarna weer dichtbij, enzovoort.',
 'Balgevoel en voetenwerk tegelijk: de korte, zachte bal vlak bij het net en de hoge, lange bal vanaf 3 meter wisselen elkaar af.',
 ['A speelt de bal bovenhands vlak over het net naar B; allebei schuiven ze een stap op langs het net.',
  'B speelt de bal bovenhands terug naar A, die al een stap verder staat.',
  'A speelt weer over het net; zo gaan ze zijwaarts door tot het eind van het net.',
  'Aan het eind lopen ze naar de 3-meterlijn en spelen de bal hoog over het net, nu de andere kant op.'],
 ['Dichtbij: zachte handen en de bal net over de band. Ver: strekken vanuit de benen.', 'Eerst verplaatsen, dan stilstaan en spelen: niet spelen terwijl je nog schuift.'],
 'Makkelijker: de bal mag één keer stuiten. Moeilijker: vlak bij het net met een sprong spelen (jumpset), of tel hoeveel keer het tweetal het net over en weer haalt zonder fout.',
 [['A', Y, (150, 360), (230, 360), (310, 360), (400, 360), (400, 440), (280, 440), (160, 440)],
  ['B', OPP, (150, 320), (230, 320), (310, 320), (400, 320), (400, 240), (280, 240), (160, 240)]],
 [(150, 355), (230, 325), (310, 355), (400, 325), (400, 435), (280, 245)], need=2))

E(ex(359, 'Hoog voor jezelf en dan tippen, met twee ballen', 'insp', ['inspelen', 'aanval'], A,
 'Tweetallen over het net, op ongeveer 3 meter van het net. Beide spelers hebben een eigen bal. Tegelijk spelen ze hun bal hoog voor zichzelf en tippen hem daarna met de vingers over het net naar de ander. Zo zijn er steeds twee ballen in de lucht.',
 'Inspelen met veel balcontact, gecontroleerd tippen met de vingertoppen en tegelijk letten op de andere bal die eraan komt.',
 ['A speelt zijn bal onderarms hoog boven zichzelf; B doet tegelijk hetzelfde met zijn eigen bal.',
  'A tipt de bal met gestrekte vingers over het net naar B.',
  'B speelt die bal onderarms hoog boven zichzelf.',
  'B tipt de bal terug over het net naar A; ondertussen is de andere bal al onderweg.'],
 ['Tippen met de vingertoppen, niet met de handpalm: zo houd je controle.', 'Kijk na je tip meteen naar de bal die naar jou komt.'],
 'Makkelijker: één bal per tweetal. Moeilijker: tip afwisselend kort en diep, of tip naar een plek die de ander met zijn hand aanwijst.',
 [['A', Y, (280, 450), (280, 450), (280, 450), (275, 445), (280, 450), (280, 450), (280, 450)],
  ['B', OPP, (280, 230), (280, 230), (280, 230), (285, 235), (280, 230), (280, 230), (280, 230)]],
 [(280, 445), (285, 425), (280, 235), (275, 255), (280, 445)], need=2))
_eb_r2c(NIEUW_R2C[-1], ['B', 'B', 'A', 'A', 'B', 'B', 'B'])

E(ex(360, 'Opzetten, naam roepen en wisselen in het vierkant', 'insp', ['inspelen', 'sideout'], A,
 'Vijf spelers en één bal: vier staan op de hoeken van een vierkant van ongeveer 4 bij 4 meter, de vijfde staat in het midden. '
 'De middelste speelt de bal bovenhands recht omhoog, roept de naam van een speler op een hoek en rent naar die hoek. De geroepen speler sprint naar het midden en speelt de bal daar opnieuw hoog omhoog.',
 'Bovenhands spelen onder lichte tijdsdruk, praten en snel onder de bal komen.',
 ['E speelt de bal bovenhands hoog en recht omhoog en roept "C".',
  'E rent naar de hoek van C; C sprint naar het midden en speelt de bal bovenhands.',
  'C roept "A" en speelt de bal weer hoog omhoog.',
  'C rent naar de hoek van A; A komt naar het midden en speelt de bal. Zo gaat het rond.'],
 ['Speel hoog genoeg: de ander moet het midden kunnen halen.', 'Roep de naam op het moment dat je de bal raakt, niet later.'],
 'Makkelijker: de bal mag één keer stuiten voordat de nieuwe speler hem speelt. Moeilijker: een groter vierkant, of de middelste speelt onderarms.',
 [['E', Y, (280, 490), (320, 470), (360, 570), (360, 570), (360, 570), (360, 570), (360, 570)],
  ['C', Y, (360, 570), (360, 570), (280, 490), (320, 450), (200, 410), (200, 410), (200, 410)],
  ['A', Y, (200, 410), (200, 410), (200, 410), (200, 410), (280, 490), (280, 490), (280, 490)],
  ['B', Y, (360, 410)], ['D', Y, (200, 570)]],
 [(280, 485), (300, 455), (282, 487), (300, 455), (282, 487), (283, 462)], need=5))

E(ex(361, '3-6-9: passen van steeds verder weg', 'insp', ['inspelen', 'sideout'], A,
 'Drie groepen, elk met een aangever aan het net en een rij spelers op de 3-meterlijn. De aangever gooit, de voorste speler passt terug en sluit achter aan. '
 'Heeft iedereen van 3 meter gespeeld, dan gaat de rij naar 6 meter en daarna naar 9 meter (de achterlijn).',
 'Inspelen van de pass en de bovenhandse bal, en leren doseren: hoeveel kracht heb je nodig om vanaf 3, 6 en 9 meter de aangever te bereiken?',
 ['De aangever aan het net gooit de bal naar de eerste speler van zijn rij.',
  'Die speler passt de bal terug naar de aangever en sluit achter in de rij aan.',
  'De aangever gooit de volgende bal naar de nieuwe voorste speler.',
  'Ook die passt de bal terug. Heeft iedereen het van 3 meter gedaan, dan schuift de rij naar 6 meter en daarna naar 9 meter.'],
 ['Hoe verder weg, hoe meer de kracht uit de benen komt, niet uit de armen.', 'De bal moet hoog en precies bij de aangever aankomen.'],
 'Sneller: zet spelverdelers als aangever neer, die de bal bovenhands terugspelen. Moeilijker: vanaf 9 meter alleen bovenhands.',
 [['G1', Y, (180, 365)], ['A1', Y, (180, 440)], ['B1', Y, (180, 480)],
  ['G2', Y, (280, 365)],
  ['A2', Y, (280, 440), (280, 440), (325, 460), (280, 480), (280, 480), (280, 480), (280, 480)],
  ['B2', Y, (280, 480), (280, 480), (280, 445), (280, 440), (280, 440), (280, 440), (280, 440)],
  ['G3', Y, (380, 365)], ['A3', Y, (380, 440)], ['B3', Y, (380, 480)]],
 [(280, 370), (280, 435), (280, 370), (280, 435), (280, 370)], need=6))

E(ex(362, 'Drievlecht: passend naar het net', 'insp', ['inspelen', 'verdediging'], A,
 'Drietallen met één bal, naast elkaar op de achterlijn: links, midden en rechts. De bal gaat onderarms heen en weer; wie de bal speelt, loopt achter een ander langs, en ondertussen schuift het drietal steeds verder naar het net.',
 'Inspelen met pass, verplaatsen en praten: steeds weten waar de bal en je teamgenoten zijn.',
 ['B in het midden gooit de bal naar C aan de rechterkant en loopt achter C langs.',
  'C passt de bal onderarms naar A aan de linkerkant en schuift naar het midden.',
  'A passt de bal terug naar C in het midden en sprint een stukje naar voren.',
  'C passt naar B, die rechts weer is aangesloten; zo vlecht het drietal al passend naar het net.'],
 ['Roep elke bal en blijf laag in je verdedigende houding.', 'Na je pass meteen bewegen: de bal wacht niet.'],
 'Doel: tien passes zonder dat de bal de grond raakt. Moeilijker: bovenhands, of eindig aan het net met pass, set en aanval.',
 [['A', Y, (200, 610), (200, 575), (200, 540), (215, 510), (205, 475), (200, 440), (200, 410)],
  ['B', Y, (280, 610), (340, 635), (385, 580), (360, 510), (360, 475), (330, 450), (300, 420)],
  ['C', Y, (360, 610), (360, 575), (310, 555), (280, 505), (260, 480), (240, 445), (220, 410)]],
 [(280, 605), (360, 570), (200, 535), (280, 500), (360, 470), (200, 435)], need=3))

E(ex(363, 'Opstaan, sprinten en passen', 'insp', ['inspelen', 'verdediging'], A,
 'De spelers liggen in een rij op de achterlijn in opdrukhouding, met hun gezicht naar de trainer, die in het eigen veld bij het net staat. Aan de zijkant van het veld staan twee pionnen. '
 'De trainer gooit de bal op en slaat hem rustig naar de ruimte voor de rij. De voorste speler springt op, sprint naar voren en passt de bal terug voordat hij de grond raakt. Daarna rent hij om een pion en sluit achter in de rij aan.',
 'Inspelen en warm worden in één: snel opstaan, op tijd onder de bal komen en een bal die eigenlijk al verloren is toch terugspelen.',
 ['De trainer gooit de bal op en slaat hem naar de ruimte voor de rij; A springt op uit de opdrukhouding en sprint naar voren.',
  'A passt de bal terug naar de trainer voordat hij de grond raakt.',
  'A rent om de pion aan de zijkant; de trainer speelt meteen de volgende bal naar B, die ook opspringt.',
  'B passt de bal terug naar de trainer en rent ook om de pion; A sluit achter in de rij aan.'],
 ['Eerst opstaan en lopen, pas stilstaan en passen als je onder de bal bent.', 'Pass hoog, zodat de trainer de bal kan vangen of doorspelen.'],
 'Makkelijker: start op de knieen. Moeilijker: start op de buik, of de trainer slaat steeds iets verder van de rij weg.',
 [['TR', TR, (280, 400)],
  ['A', Y, (280, 630), (280, 525), (300, 525), (400, 490), (505, 475), (500, 545), (330, 645)],
  ['B', Y, (240, 635), (240, 635), (240, 635), (270, 525), (275, 525), (280, 630), (280, 630)],
  ['C', Y, (200, 635)], ['PN1', W, (490, 505)], ['PN2', W, (70, 505)]],
 [(280, 405), (280, 520), (280, 405), (270, 520), (280, 405)], need=3))

E(ex(364, 'Passen met een stoorder ernaast', 'insp', ['inspelen', 'service'], A,
 'Aan de overkant staan twee serveerders met ballen. Aan de eigen kant een doelspeler op de plek van de spelverdeler, een passer en daarnaast een stoorder; de rest wacht in een rij. '
 'De stoorder springt, zwaait en roept vlak naast de passer, maar raakt hem niet aan. Na vijf services schuift iedereen door: passer wordt stoorder, stoorder gaat naar de rij, de volgende uit de rij wordt passer.',
 'Rustig blijven en je ogen op de bal houden, ook als er van alles om je heen gebeurt, zoals in een volle zaal.',
 ['S1 serveert over het net op passer A; stoorder B springt en zwaait vlak naast A, zonder hem aan te raken.',
  'A passt de bal naar doelspeler D aan het net.',
  'D vangt de bal en gooit hem terug over het net naar S2; B blijft A afleiden met roepen.',
  'S2 serveert de volgende bal op A. Na vijf services schuift iedereen een rol door.'],
 ['Passer: kijk alleen naar de bal en de serveerder, niet naar de stoorder.', 'Stoorder: niet aanraken en niet voor de bal gaan staan.'],
 'Moeilijker: de serveerders serveren harder of op de naad tussen twee spelers. Makkelijker: de stoorder mag alleen roepen, niet zwaaien.',
 [['S1', OPP, (395, 20)], ['S2', OPP, (165, 20)],
  ['A', Y, (280, 560), (280, 560), (285, 555), (280, 560)],
  ['B', Y, (235, 575), (250, 545), (235, 575), (250, 545)],
  ['D', Y, (335, 375)], ['C', Y, (440, 625)]],
 [(395, 22), (280, 555), (335, 372), (165, 25), (280, 555)], need=6))

# ------------------------------------------------------------ SPELSITUATIE
E(ex(365, 'Driehoek-snelheid: pass, aanval, blok en de tip', 'spel', ['transitie', 'verdediging', 'blok'], V,
 'De trainer staat aan het net in het eigen veld met een kar ballen. De spelers staan in een rij achterin. De voorste speler doet een snelle reeks: een harde bal verdedigen, een aanval door het midden, zijwaarts naar het net voor een blok en dan omdraaien en duiken voor een tip van de trainer. Daarna is de volgende aan de beurt.',
 'Snel schakelen tussen verdedigen, aanvallen, blokken en weer verdedigen, zoals in een echte rally.',
 ['De trainer slaat een bal op A achterin het veld.',
  'A passt de bal terug naar de trainer aan het net.',
  'De trainer gooit de bal op voor een aanval door het midden; A loopt aan en springt.',
  'A slaat de bal hard naar de andere helft, schuift zijwaarts langs het net voor een blok en draait dan om voor de tip van de trainer.'],
 ['Na elke actie meteen door: tussendoor niet stilstaan of kijken.', 'Bij de tip: omdraaien, de bal zoeken en pas dan duiken.'],
 'Moeilijker: maak de driehoek groter, of voeg een tweede aanval toe voordat de tip komt. Makkelijker: geen blok, alleen pass, aanval en tip.',
 [['TR', TR, (330, 385)], ['KAR', W, (480, 360)],
  ['A', Y, (280, 590), (280, 585), (270, 480), (280, 365), (360, 355), (395, 352), (430, 470)],
  ['B', Y, (200, 630)], ['C', Y, (160, 630)]],
 [(330, 382), (280, 580), (330, 382), (280, 360), (290, 150)], need=3))

E(ex(366, 'Drie aanvallers tegen de hele verdediging', 'spel', ['verdediging', 'blok'], V,
 'Aan de overkant drie aanvallers (op 4, 3 en 2) en een spelverdeler. Aan de eigen kant een complete verdediging van zes: drie blokkeerders en drie verdedigers achterin. '
 'De trainer staat aan de zijlijn van de aanvallende ploeg en gooit elke bal in bij hun spelverdeler. Scoort de aanval, dan krijgt de aanvallende ploeg een punt; houdt de verdediging de bal in het spel, dan krijgt de verdediging een punt. Wie eerst 10 heeft, wint.',
 'De verdediging leert de spelverdeler en de aanvaller lezen, het blok op tijd sluiten en de verdedigers op de juiste plek zetten.',
 ['De trainer gooit de bal vanaf de zijlijn naar de spelverdeler van de aanvallende ploeg.',
  'De spelverdeler zet op naar een van de drie aanvallers; de verdediging leest mee waar de bal heen gaat.',
  'De buitenaanvaller slaat over het net; het blok springt en de verdedigers staan klaar.',
  'De verdediger op 5 speelt de bal hoog naar het midden van het eigen veld: punt voor de verdediging.'],
 ['Blokkeerders: kijk eerst naar de spelverdeler, dan naar de aanvaller.', 'Verdedigers: stilstaan op het moment van de slag.'],
 'Moeilijker: de verdediging krijgt pas een punt als de bal na de verdediging ook wordt uitgespeeld. Makkelijker: de aanvallers mogen alleen buiten slaan.',
 [['TR', TR, (500, 230)],
  ['OSV', OPP, (225, 305)], ['OA4', OPP, (395, 250), (395, 270), (395, 300), (395, 280)], ['OA3', OPP, (280, 250)], ['OA2', OPP, (165, 250)],
  ['D2', Y, (395, 390), (395, 370), (395, 352), (395, 360)], ['D3', Y, (280, 390), (320, 375), (355, 352), (330, 370)],
  ['D4', Y, (165, 390), (165, 420), (175, 450), (175, 450)],
  ['D5', Y, (165, 580), (165, 575), (170, 570), (170, 570)], ['D6', LIB, (280, 585), (280, 600), (275, 610), (275, 610)],
  ['D1', Y, (395, 580), (400, 560), (420, 540), (420, 540)]],
 [(500, 232), (225, 302), (395, 300), (170, 565), (280, 460)], need=10))

E(ex(367, 'De spelverdeler roept de aanvaller', 'spel', ['aanval', 'sideout'], V,
 'Eigen kant: een spelverdeler aan het net, drie aanvallers op de 3-meterlijn (buiten, midden en rechts) en een aangooier achterin. '
 'Op het moment dat de spelverdeler de bal krijgt, roept hij hardop de naam van de aanvaller die de bal krijgt. Alle drie lopen toch aan, zodat een blok aan de overkant het niet kan zien aankomen. Aan de overkant staat een verdediger die de aanval opvangt.',
 'Praten tussen spelverdeler en aanvallers, en elke aanvaller leert altijd volledig aan te lopen, ook als hij de bal niet krijgt.',
 ['De aangooier achterin gooit de bal naar de spelverdeler.',
  'De spelverdeler roept hardop een naam, bijvoorbeeld "A", en zet de bal op naar die aanvaller. Alle drie lopen aan.',
  'A slaat de bal over het net; B en C stoppen hun aanloop en dekken af.',
  'Iedereen loopt terug naar de 3-meterlijn voor de volgende ronde; na tien ballen komt er een andere spelverdeler.'],
 ['Spelverdeler: roep op tijd, niet pas als de bal al weg is.', 'Aanvallers: elke keer een volledige aanloop, ook zonder bal.'],
 'Moeilijker: zet aan de overkant twee blokkeerders neer; de spelverdeler kijkt waar het blok staat en kiest de vrije aanvaller. Makkelijker: de aangooier roept de naam in plaats van de spelverdeler.',
 [['G', Y, (280, 590)], ['SV', SV, (335, 375)],
  ['A', Y, (165, 440), (165, 420), (150, 362), (165, 420)],
  ['B', Y, (280, 440), (280, 410), (285, 380), (280, 440)],
  ['C', Y, (420, 440), (420, 410), (420, 380), (420, 440)], ['O', OPP, (250, 160)]],
 [(280, 585), (335, 372), (150, 358), (250, 155), (250, 155)], need=6))

E(ex(368, 'Bal pal boven de netband: aanvallen of blokken', 'spel', ['aanval', 'blok'], V,
 'Twee rijen: aanvallers aan de eigen kant, blokkeerders aan de overkant. De trainer staat bij de netpaal met ballen. '
 'De trainer gooit de bal vlak boven het net, zoals een pass die te ver doorschiet. De aanvaller probeert de bal meteen over het net te slaan of te tippen, de blokkeerder aan de overkant probeert hem tegen te houden. Wie wint, krijgt een punt; na drie ballen wisselen de rijen.',
 'Leren wat je doet met een bal die op het net valt: snel beslissen tussen slaan, tippen of blokken, zonder het net te raken.',
 ['De trainer gooit de bal hoog en vlak boven het net, alsof de overkant een te harde pass over het net speelt.',
  'A springt en slaat of tipt de bal meteen over het net; B springt tegelijk aan de overkant om te blokken.',
  'Ligt de bal aan de overkant, dan scoort A; komt de bal via het blok terug, dan scoort B.',
  'A en B sluiten achter in hun rij aan; de trainer pakt de volgende bal.'],
 ['Niet het net raken: spring omhoog, niet naar voren.', 'Aanvaller: kijk waar het blok staat en tip om het blok heen als het nodig is.'],
 'Moeilijker: de trainer gooit soms net aan de eigen kant, soms net aan de overkant. Makkelijker: de aanvaller mag ook gewoon toetsen.',
 [['TR', TR, (470, 365)],
  ['A', Y, (240, 420), (290, 365), (290, 370), (240, 440)], ['A2', Y, (200, 470)], ['A3', Y, (170, 505)],
  ['B', OPP, (320, 300), (305, 322), (305, 322), (320, 300)], ['B2', OPP, (340, 230)], ['B3', OPP, (380, 200)]],
 [(470, 362), (295, 345), (320, 210), (320, 210), (320, 210)], need=6))

E(ex(369, '4 tegen 4 met een rollende wissel', 'spel', ['service', 'sideout', 'transitie'], V,
 '4 tegen 4 plus een wisselspeler per team, op het hele veld: twee spelers voor en twee achter. Wint een team de service terug, dan draait het een plek door: de speler rechtsvoor gaat eruit en de wisselspeler komt erin om te serveren. '
 'Bij de volgende keer dat het team de service terugwint, gaat de volgende speler rechtsvoor eruit.',
 'Iedereen speelt alle plekken en serveert; de wisselspeler leert koud binnenkomen en meteen een goede service slaan.',
 ['H serveert vanaf de achterlijn over het net.',
  'C passt de bal naar A aan het net.',
  'A zet op naar B rechtsvoor.',
  'B slaat over het net en scoort. Ons team krijgt de service: B gaat eruit, de wisselspeler W komt erin om te serveren en de rest draait een plek door.'],
 ['Wisselspeler: sta klaar met een bal, dan gaat het wisselen snel.', 'Na het doordraaien kort roepen wie waar staat.'],
 'Moeilijker: de nieuwe serveerder moet zijn eerste service op een afgesproken zone slaan. Makkelijker: speel zonder wissel en draai alleen door.',
 [['A', Y, (200, 400), (200, 400), (200, 400), (200, 400), (280, 400), (360, 400), (360, 400)],
  ['B', Y, (360, 400), (360, 400), (360, 380), (360, 362), (420, 440), (480, 520), (500, 600)],
  ['C', Y, (200, 560), (200, 560), (200, 560), (200, 560), (200, 500), (200, 420), (200, 400)],
  ['D', Y, (360, 560), (360, 560), (360, 560), (360, 560), (280, 560), (200, 560), (200, 560)],
  ['W', Y, (500, 600), (500, 600), (500, 600), (500, 600), (470, 640), (400, 660), (360, 660)],
  ['E', OPP, (200, 280)], ['F', OPP, (360, 280)], ['G', OPP, (200, 120)], ['OW', OPP, (50, 100)],
  ['H', OPP, (360, 20), (360, 60), (360, 120), (360, 120)]],
 [(360, 22), (200, 555), (200, 395), (360, 358), (250, 200)], need=10))
