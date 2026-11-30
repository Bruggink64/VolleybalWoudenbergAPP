# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 1: zes tegen zes (n301-n318) en eindspel (n319-n333).
# Eigen woorden; ideeen o.a. uit openbare stukken van jvavolleyball.org, usavolleyball.org, coachesinsider.com en learnvolley.com.
# Nummers n301 en hoger zijn voor de verdubbeling; de wekelijkse zoektocht gaat verder vanaf n219.
# Wordt ingelezen door senioren-bron.py.
NIEUW_V1 = []
E = NIEUW_V1.append

# Basisopstelling 6 tegen 6 (5-1, rotatie 1): eigen team onder (pos 4, 3, 2 voor; 5, 6, 1 achter), overkant boven.
OWN6 = {'PL1': (165, 470), 'MID': (280, 400), 'DIA': (420, 410), 'PL2': (165, 590), 'LIB': (280, 590), 'SV': (420, 590)}
OPP6 = {'OPL1': (395, 270), 'OMI': (280, 280), 'ODI': (165, 270), 'OPL2': (395, 90), 'OLB': (280, 90), 'OSV': (165, 90)}
KLEUR6 = {'SV': SV, 'LIB': LIB}

def six(mv=None, extra=None, zonder=()):
    mv = mv or {}
    out = list(extra or [])
    for n, p in OWN6.items():
        if n not in zonder: out.append([n, KLEUR6.get(n, Y)] + list(mv.get(n) or [p]))
    for n, p in OPP6.items():
        if n not in zonder: out.append([n, OPP] + list(mv.get(n) or [p]))
    return out

# Vier vaste balverlopen (stap 1-4 van de tekst horen bij bal 0->1, 1->2, 2->3, 3->4)
# ONTV: de overkant serveert, eigen team pass, set buiten, aanval
ONTV = {'OSV': [(165, 22), (165, 40), (165, 90), (165, 95)], 'PL2': [(165, 590), (165, 585), (170, 580), (170, 575)],
        'SV': [(420, 590), (380, 480), (335, 375), (335, 375)], 'PL1': [(165, 470), (165, 455), (155, 385), (150, 362)]}
B_ONTV = [(165, 24), (165, 582), (335, 372), (150, 358), (300, 140)]
# VRIJ: de trainer gooit een vrije bal, libero pass, snelle set midden, aanval
TRV = ['T', TR, (490, 470)]
VRIJ = {'LIB': [(280, 590), (280, 560), (285, 555), (285, 555)], 'SV': [(420, 590), (400, 470), (335, 375), (335, 375)],
        'MID': [(280, 400), (280, 430), (255, 365), (255, 352)]}
B_VRIJ = [(488, 468), (282, 556), (335, 372), (255, 348), (200, 150)]
# VERD: de overkant valt aan over hun buitenkant, eigen blok + verdediging, counter via buiten
VERD = {'OSV': [(250, 300)], 'OPL1': [(395, 322), (395, 300), (395, 290), (395, 285)],
        'DIA': [(420, 410), (400, 352), (410, 400), (420, 410)], 'MID': [(280, 400), (365, 352), (300, 400), (280, 410)],
        'LIB': [(280, 590), (205, 562), (220, 570), (230, 575)], 'SV': [(420, 590), (400, 520), (335, 375), (335, 375)],
        'PL1': [(165, 470), (165, 480), (155, 390), (150, 362)]}
B_VERD = [(395, 318), (205, 558), (335, 372), (150, 358), (330, 130)]
# SERV: eigen spelverdeler serveert, overkant pass/set/aanval, eigen blok op 4
SERV = {'SV': [(420, 660), (420, 640), (420, 590), (400, 560)], 'OPL2': [(395, 90), (395, 95), (390, 100), (390, 100)],
        'OSV': [(165, 90), (200, 200), (250, 300), (250, 300)], 'ODI': [(165, 270), (165, 280), (170, 318), (175, 322)],
        'PL1': [(165, 470), (165, 420), (165, 356), (165, 356)], 'LIB': [(280, 590), (280, 590), (300, 560), (325, 525)]}
B_SERV = [(420, 656), (395, 96), (250, 302), (175, 318), (325, 522)]

def mv(*ds):
    r = {}
    for d in ds: r.update(d)
    return r

# ============================================================ ZES TEGEN ZES (20 min)
E(ex(301, 'Bevestig je setpunt: start op 22-22', 'zes', ['sideout', 'service'], V,
 'Zes tegen zes in de eigen opstelling. De set begint op 22-22. Wie op 25 komt, heeft nog niet gewonnen: dat team moet zijn setpunt bevestigen door ook de volgende rally te winnen. Verliest het die rally, dan zakt het terug naar 24.',
 'Wennen aan de spanning van het einde van een set: koel blijven op het setpunt en niet verslappen als je denkt dat het al binnen is.',
 ['De overkant serveert op team A; de stand begint op 22-22.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; wie op 25 komt, moet ook de rally daarna nog winnen.'],
 ['Op het setpunt gewoon je eigen spel spelen, niet afwachten.', 'Na een verloren bevestiging: kort samen, en meteen de volgende bal.'],
 'Moeilijker: het team dat achterstaat begint op 21-23. Makkelijker: bevestigen hoeft alleen bij de eerste keer 25.',
 six(ONTV), B_ONTV))

E(ex(302, 'Drie letters: S, V en A', 'zes', ['sideout', 'transitie', 'verdediging'], V,
 'Zes tegen zes. De trainer staat aan de zijkant met een kar ballen en brengt de bal op drie manieren in: als service (S), als vrije bal (V) of als aanval vanaf de box (A). Een team krijgt pas een groot punt als het van alle drie de soorten een rally gewonnen heeft, in welke volgorde ook.',
 'Alle wedstrijdsituaties even serieus nemen: ontvangen, een vrije bal afmaken en een harde aanval verdedigen.',
 ['De trainer gooit een vrije bal (V) in bij team A.', 'De libero passt de bal hoog naar de spelverdeler.', 'De spelverdeler zet snel op voor de middenaanvaller.', 'De middenaanvaller slaat over het net; wint team A, dan streept het de V af.'],
 ['Roep na elke rally hardop welke letters je al hebt.', 'Bij een vrije bal: iedereen terug naar de passlijn en de middenaanvaller meteen uitlopen.'],
 'Moeilijker: de letters moeten in de volgorde S-V-A. Makkelijker: twee van de drie letters is ook een groot punt.',
 six(VRIJ, [TRV, ['KAR', W, (515, 520)], ['BX', W, (460, 300)]]), B_VRIJ))

E(ex(303, 'Tel de keren over het net', 'zes', ['transitie', 'verdediging'], V,
 'Zes tegen zes, gewone rally\'s met service. Iedereen telt hardop hoe vaak de bal over het net gaat. Het team dat de rally wint, krijgt evenveel punten als de bal over het net ging. Eerste team bij 30 wint.',
 'Lange rally\'s worden waardevol: blijven verdedigen, de bal in het spel houden en pas aanvallen als het kan.',
 ['De overkant serveert; iedereen roept "een".', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat over het net ("twee"); wie de rally wint, krijgt evenveel punten als er geteld is.'],
 ['Tel echt hardop mee: dat houdt iedereen wakker.', 'Een moeilijke bal niet forceren, maar goed terugspelen.'],
 'Moeilijker: een service-ace levert maar 1 punt op. Makkelijker: speel tot 20.',
 six(ONTV), B_ONTV))

E(ex(304, 'Reeks loont: punten op rij tellen op', 'zes', ['service', 'sideout'], V,
 'Zes tegen zes, gewone wedstrijd. Wint een team meerdere rally\'s achter elkaar, dan tellen die steeds zwaarder: de eerste 1 punt, de tweede op rij 2 punten, de derde 3 punten, enzovoort. Een verloren rally zet de reeks terug op 1. Eerste team bij 25 wint.',
 'Een reeks durven doortrekken met de eigen service en een reeks van de tegenstander snel breken met een goede side-out.',
 ['Team A serveert over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler.', 'Hun spelverdeler zet op naar de aanvaller aan de rechterkant.', 'Die slaat over het net en team A blokt en verdedigt; het team dat wint, telt een punt meer dan bij de vorige rally.'],
 ['Na een gewonnen rally: serveer met hetzelfde plan, niet voorzichtiger.', 'Na een verloren rally: eerst de side-out, de rest komt later.'],
 'Moeilijker: een reeks levert alleen punten op vanaf de tweede rally. Makkelijker: de reeks stopt bij 3 punten per rally.',
 six(SERV), B_SERV))

E(ex(305, 'De gouden bal', 'zes', ['transitie', 'sideout'], V,
 'Zes tegen zes. De trainer brengt elke rally een bal in, om en om bij beide teams, en speelt tot 15. Op een moment dat de trainer zelf kiest, komt de gouden bal (een andere kleur). Het team dat die rally wint, mag kiezen: de stand gelijk maken of zelf 3 punten erbij.',
 'Nooit opgeven bij een achterstand en scherp blijven bij een voorsprong, want één rally kan alles omgooien.',
 ['De trainer gooit de gouden bal als vrije bal in bij team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de middenaanvaller.', 'De middenaanvaller slaat over het net; wint team A, dan kiest het: gelijkstand of plus 3.'],
 ['Laat de aanvoerder kiezen, en kies snel.', 'De gouden bal is ook maar één bal: zelfde routine als altijd.'],
 'Moeilijker: de gouden bal telt alleen als hij gewonnen wordt met een aanval door het midden. Makkelijker: twee gouden ballen per spel.',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(306, 'Spel het woord BLOK', 'zes', ['transitie', 'verdediging'], V,
 'Zes tegen zes. De trainer begint elke rally met een vrije bal. Elke keer dat de bal over het net gaat, roept iedereen de volgende letter: B, L, O, K. Pas als het woord af is, mag er gescoord worden. Gaat de bal eerder fout, dan krijgt het team dat de fout maakte de volgende vrije bal.',
 'Controle en communicatie: eerst de bal rustig in het spel houden, dan bewust kiezen wanneer je de aanval afmaakt.',
 ['De trainer gooit een vrije bal in bij team A.', 'De libero passt de bal hoog naar de spelverdeler.', 'De spelverdeler zet op naar de middenaanvaller.', 'De middenaanvaller speelt de bal gecontroleerd over het net en iedereen roept "B"; na de K mag er hard geslagen worden.'],
 ['Iedereen roept de letter, ook de spelers op de bank.', 'Speel de eerste ballen naar een plek waar de overkant kan opbouwen: zo blijft de rally lopen.'],
 'Moeilijker: een langer woord (SMASH). Makkelijker: een woord van drie letters (NET).',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(307, 'Strafbank: wie niet praat, speelt vrij', 'zes', ['verdediging', 'transitie'], V,
 'Zes tegen zes, gewone rally\'s. Elke speler roept "ik" voordat hij de bal raakt. De trainer let daarop: speelt iemand zonder te roepen, dan gaat zijn team op de strafbank en mag het de volgende twee rally\'s de bal alleen als vrije bal over het net spelen.',
 'Praten wordt een gewoonte, ook als het snel gaat en je moe bent. Wie stil speelt, geeft de tegenstander gratis kansen.',
 ['De aanvaller van de overkant slaat over het net.', 'De libero roept "ik" en verdedigt de bal naar de spelverdeler.', 'De spelverdeler roept "ik" en zet op naar buiten.', 'De buitenaanvaller roept "ik" en slaat de counter over het net.'],
 ['Roep vroeg, al voordat de bal bij je is.', 'Ook de spelers die de bal niet raken, roepen mee: "jij", "uit", "kort".'],
 'Moeilijker: de strafbank duurt drie rally\'s. Makkelijker: alleen de eerste bal moet geroepen worden.',
 six(VERD, [['T', TR, (500, 340)]]), B_VERD))

E(ex(308, 'Pas scoren als je "aan" staat', 'zes', ['sideout', 'transitie'], V,
 'Zes tegen zes. De trainer begint elke rally met een vrije bal. Een team kan pas punten scoren als het eerst een perfecte pass heeft gemaakt: de trainer roept dan "aan" en steekt een arm op. Staat geen van beide teams aan, dan telt de rally niet. Speel tot 10.',
 'Een goede eerste bal is de sleutel tot het punt. Spelers leren dat een perfecte pass meer oplevert dan een harde aanval uit een slechte pass.',
 ['De trainer gooit een vrije bal in bij team A.', 'De libero passt de bal perfect naar de spelverdeler en team A staat "aan".', 'De spelverdeler zet snel op naar de middenaanvaller.', 'De middenaanvaller slaat over het net; wint team A, dan telt het punt.'],
 ['Een perfecte pass: hoog, rustig en op de plek van de spelverdeler.', 'Staat de tegenstander al aan, dan moet jij eerst ook aan.'],
 'Moeilijker: aan blijft maar voor één rally. Makkelijker: ook een goede verdediging zet het team aan.',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(309, 'Honkbal: drie nullen per slagbeurt', 'zes', ['sideout', 'service'], V,
 'Zes tegen zes. Het ene team serveert (de werpers), het andere team ontvangt (de slagploeg). Wint de slagploeg met de eerste aanval, dan is dat een homerun (4 punten); met de tweede aanval 3, de derde 2 en daarna 1. Wint het serverende team, dan is dat een nul, een ace telt voor twee nullen. Na drie nullen wisselen de rollen en draaien beide teams door.',
 'Side-out halen in alle rotaties, liefst meteen met de eerste aanval, en met de service druk zetten om snel drie nullen te halen.',
 ['De overkant serveert op de slagploeg.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net: scoort hij meteen, dan is het een homerun.'],
 ['Na een nul: de volgende bal gewoon weer met een plan aanvallen.', 'Serveerders: na een ace niet voorzichtig worden.'],
 'Moeilijker: een homerun telt alleen via het midden of de pijp. Makkelijker: na twee nullen al wisselen.',
 six(ONTV), B_ONTV))

E(ex(310, 'De spelverdeler mag de tweede bal niet spelen', 'zes', ['sideout', 'transitie'], V,
 'Zes tegen zes, gewone rally\'s. Bij team A doet de spelverdeler mee, maar mag de tweede bal niet aanraken. Iemand anders moet opzetten: de diagonaal, de libero of wie het dichtst bij staat. Na 5 punten wisselen de rollen.',
 'In de wedstrijd staat de spelverdeler niet altijd goed. Iedereen leert een bruikbare bal opzetten, en de aanvallers leren slaan uit een minder mooie set.',
 ['De overkant serveert op team A.', 'De passer speelt de bal hoog naar de diagonaal.', 'De diagonaal zet de bal hoog op naar buiten.', 'De buitenaanvaller slaat over het net.'],
 ['Wie opzet, roept "ik" en speelt de bal hoog naar de antenne.', 'Een hoge set buiten is altijd goed: tijd voor de aanvaller.'],
 'Moeilijker: de tweede bal moet ook bovenhands. Makkelijker: de spelverdeler mag wel de vrije ballen opzetten.',
 six(mv(ONTV, {'SV': [(420, 590)], 'DIA': [(420, 410), (400, 420), (380, 400), (380, 400)]})),
 [(165, 24), (165, 582), (380, 398), (150, 358), (300, 140)]))

E(ex(311, 'Steel de bal', 'zes', ['sideout', 'service'], V,
 'Zes tegen zes. Naast elk speelveld staat een korf met 5 ballen. Wint een team drie rally\'s achter elkaar, dan mag het één bal uit de korf van de tegenstander stelen en draait het door. Het team dat verliest, mag meteen weer serveren. Wie alle ballen heeft, wint.',
 'Doorspelen zonder pauzes: na elke rally meteen klaarstaan, en drie keer achter elkaar je punt maken.',
 ['De overkant serveert snel op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; na drie gewonnen rally\'s pakt team A een bal uit de korf aan de overkant.'],
 ['Na een rally meteen terug in je basisplek: de service komt snel.', 'Tel hardop: een, twee, drie.'],
 'Moeilijker: vier rally\'s achter elkaar. Makkelijker: twee rally\'s achter elkaar.',
 six(ONTV, [['KO1', W, (515, 560)], ['KO2', W, (45, 120)]]), B_ONTV))

E(ex(312, 'Geheime opdracht', 'zes', ['aanval', 'sideout'], H,
 'Zes tegen zes. Voor het spel fluistert de trainer elk team een geheime opdracht in, bijvoorbeeld "scoren via de pijp" of "aanvallen op positie 1". Een punt gemaakt met de geheime opdracht telt 3. Raadt de andere ploeg de opdracht, dan telt die nog maar 1. Speel tot 21.',
 'Een tactisch plan uitvoeren zonder dat de tegenstander het meteen doorheeft, en zelf kijken wat de andere ploeg steeds doet.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten, zoals afgesproken.', 'De buitenaanvaller slaat over het net naar de geheime zone; lukt het, dan is dat 3 punten.'],
 ['Niet elke bal naar je geheime plek: wissel af, dan valt het minder op.', 'Kijk naar de andere ploeg: waar slaan ze steeds naartoe?'],
 'Moeilijker: twee geheime opdrachten per team. Makkelijker: de opdracht is voor iedereen hetzelfde en bekend.',
 six(ONTV, [['T', TR, (500, 340)]]), B_ONTV))

E(ex(313, 'Krimpend team: wie verliest, speelt met één minder', 'zes', ['verdediging', 'transitie'], V,
 'Twee teams van zes spelers beginnen tegen elkaar. Wie een rondje tot 5 punten verliest, haalt een speler uit het veld (niet de spelverdeler); die wacht naast het veld. Hieronder staat het als 6 tegen 5. Wint het kleinere team een rondje, dan komt er weer een speler terug. Onder de vier spelers gaat niemand.',
 'Met minder spelers veel meer veld verdedigen, en met meer spelers de open plekken bij de tegenstander leren zien.',
 ['De aanvaller van de overkant slaat over het net.', 'De libero verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat de counter over het net naar de open plek bij het kleine team.'],
 ['Kleiner team: kortere afstanden, iedereen schuift naar het midden.', 'Groter team: kijk eerst waar het gat zit voordat je slaat.'],
 'Moeilijker: het kleine team moet verplicht in drie keer spelen. Makkelijker: speel rondjes tot 3.',
 six(VERD, zonder=('OLB',)), B_VERD[:4] + [(200, 110)]))

E(ex(314, 'Midden in de transitie telt dubbel', 'zes', ['transitie', 'aanval', 'blok'], V,
 'Zes tegen zes, gewone rally\'s. Een punt dat na een verdediging (in de transitie) via de middenaanvaller wordt gemaakt, telt dubbel. De middenaanvaller moet dus na zijn blok snel terug en klaarstaan voor een snelle bal.',
 'De middenaanvaller leert na het blok direct af te zetten en aan te lopen, en de spelverdeler durft ook uit een verdediging het midden te kiezen.',
 ['De aanvaller van de overkant slaat over het net; midden en diagonaal blokken.', 'De libero verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet snel op naar de middenaanvaller, die terug is gelopen.', 'De middenaanvaller slaat de snelle bal over het net; lukt het, dan telt het punt dubbel.'],
 ['Middenaanvaller: na het blok draaien, drie passen terug en meteen aanlopen.', 'Verdedig hoog en naar het midden: dan heeft de spelverdeler tijd.'],
 'Moeilijker: alleen het midden of de pijp mag in de transitie scoren. Makkelijker: het punt telt dubbel bij elke aanval via het midden.',
 six(mv(VERD, {'MID': [(280, 400), (365, 352), (300, 400), (290, 356)], 'PL1': [(165, 470), (165, 480), (165, 450), (165, 440)]})),
 [(395, 318), (205, 558), (335, 372), (290, 352), (320, 130)]))

E(ex(315, 'Vier manieren om te scoren', 'zes', ['sideout', 'service', 'blok'], V,
 'Zes tegen zes. Een rally telt alleen als hij gewonnen wordt met een ace, een blokpunt, een punt uit de eerste aanval of een punt uit een counter na een verdediging. Wint een team door een fout van de ander (service uit, bal in het net), dan telt het niet en serveert hetzelfde team opnieuw.',
 'Zelf punten maken in plaats van wachten op fouten. Elk team ziet welke van de vier manieren het het best lukt.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net: scoort hij, dan is het punt uit de eerste aanval.'],
 ['Houd op het scorebord bij hoeveel punten er per manier zijn.', 'Een fout van jezelf kost geen punt, maar ook geen kans: speel dus wel risico.'],
 'Moeilijker: blokpunt en ace tellen dubbel. Makkelijker: ook een gewonnen tip telt.',
 six(ONTV), B_ONTV))

E(ex(316, 'Speel de code van de trainer', 'zes', ['aanval', 'sideout'], H,
 'Zes tegen zes. Voor elke rally roept de trainer een aanvalscode uit het clubsysteem, bijvoorbeeld 52 (normale bal buiten), 11 (snelle bal midden), C2 of 8 (pijp). Team A probeert met die code te scoren: dat telt 2 punten; een ander gewonnen punt telt 1. De trainer gooit de bal in als vrije bal.',
 'De codes uit het clubsysteem echt gebruiken in het spel: de spelverdeler en de aanvaller weten meteen wat er bedoeld wordt.',
 ['De trainer roept "11" en gooit een vrije bal in bij team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet de snelle 11 op voor de middenaanvaller.', 'De middenaanvaller slaat de snelle bal over het net: scoort hij, dan is dat 2 punten.'],
 ['Herhaal de code hardop in het team, zodat iedereen het weet.', 'Bij een slechte pass mag de spelverdeler afwijken: dan telt het punt 1.'],
 'Moeilijker: de trainer roept een combinatie (bijvoorbeeld 11 met 52) en de spelverdeler kiest. Makkelijker: alleen de codes 52 en 11.',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(317, 'Gedekt is gescoord', 'zes', ['blok', 'aanval'], V,
 'Zes tegen zes, gewone rally\'s. Wordt een aanval geblokt en vangt het eigen team de bal op met de blokdekking, dan telt die rally dubbel als het team hem daarna wint. Zo loont het om rond je eigen aanvaller te staan.',
 'Blokdekking als gewoonte: bij elke eigen aanval sluiten de spelers aan in een halve cirkel rond de aanvaller.',
 ['De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat, en het blok aan de overkant blokt de bal terug.', 'De libero staat in de blokdekking en speelt de bal hoog.', 'De bal gaat terug naar de spelverdeler; wint team A deze rally, dan telt hij dubbel.'],
 ['Kijk naar de handen van het blok, niet naar je aanvaller.', 'Laag staan: een geblokte bal komt snel en dicht bij het net.'],
 'Moeilijker: de trainer gooit na elke rally een extra bal op het blok. Makkelijker: elke goede blokdekking telt al een punt.',
 six({'SV': [(335, 375)], 'PL1': [(165, 440), (155, 365), (155, 375), (165, 420)],
      'LIB': [(280, 590), (250, 500), (200, 440), (210, 450)], 'MID': [(280, 400), (250, 420), (245, 425), (250, 420)],
      'PL2': [(165, 590), (160, 500), (130, 450), (140, 470)], 'ODI': [(165, 270), (165, 328), (165, 328), (165, 300)],
      'OMI': [(280, 280), (205, 325), (205, 325), (260, 290)]}),
 [(335, 372), (150, 360), (165, 332), (200, 440), (335, 372)]))

E(ex(318, 'Snelserveren: de verliezer serveert meteen', 'zes', ['service', 'sideout'], V,
 'Zes tegen zes, 8 minuten op de klok. Aan elke kant ligt een kar ballen bij de achterlijn. Het team dat een rally verliest, pakt meteen een bal uit de kar en serveert; er wordt niet gewacht tot de andere ploeg klaarstaat. Na elke side-out draait het team door.',
 'Snel omschakelen na een rally en de service ontvangen ook als je net nog aan het juichen was.',
 ['Team A verliest de rally, pakt een bal uit de kar en serveert meteen over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler.', 'Hun spelverdeler zet op naar de aanvaller aan de rechterkant.', 'Die slaat over het net en team A blokt en verdedigt; wie de rally verliest, serveert direct de volgende bal.'],
 ['Na elke rally eerst kijken: wie serveert, waar sta ik?', 'Serveerders: snel, maar met je eigen routine.'],
 'Moeilijker: 10 minuten en na elke 2 minuten een wissel. Makkelijker: de ontvangers mogen roepen "klaar" voordat er geserveerd wordt.',
 six(SERV, [['KAR', W, (470, 655)], ['KAR2', W, (90, 25)]]), B_SERV))

# ============================================================ EINDSPEL (10 min)
E(ex(319, 'Boter, kaas en eieren', 'eind', ['transitie', 'sideout'], A,
 'Zes tegen zes. Elke reeks bestaat uit twee ballen: een service en direct daarna een vrije bal van de trainer bij het team dat de service ontving. Wint een team beide rally\'s, dan zet het een kruisje of rondje op het bord van boter, kaas en eieren. Drie op een rij wint.',
 'Twee rally\'s achter elkaar winnen en samen nadenken waar je je volgende teken zet.',
 ['Na de eerste rally gooit de trainer meteen een vrije bal in bij team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de middenaanvaller.', 'De middenaanvaller slaat over het net; wint team A beide rally\'s, dan zet de aanvoerder een kruisje.'],
 ['Na een gewonnen service-rally meteen klaar voor de vrije bal.', 'Laat elke keer een andere speler het teken zetten.'],
 'Moeilijker: drie rally\'s winnen voor een teken. Makkelijker: één rally winnen is al een teken.',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(320, 'Dobbelsteen: speel naar een geheim getal', 'eind', ['sideout', 'service'], A,
 'Zes tegen zes. De trainer gooit voor elk team een dobbelsteen en telt er 10 bij op: dat is het aantal punten dat dat team moet halen (11 tot 16). Alleen de trainer kent beide getallen. Wie het eerst zijn eigen getal haalt, wint.',
 'Elk punt telt, want niemand weet hoe dicht de tegenstander bij de winst is. Niet langzaam beginnen en pas aan het eind aanzetten.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; wie zijn geheime getal haalt, heeft gewonnen.'],
 ['Speel elke rally alsof het matchpoint is.', 'Na een verloren rally niet vertragen: snel door.'],
 'Moeilijker: alleen de trainer kent de stand. Makkelijker: elk team kent zijn eigen getal.',
 six(ONTV, [['T', TR, (500, 340)]]), B_ONTV))

E(ex(321, 'Zeeslag', 'eind', ['service', 'transitie'], A,
 'Zes tegen zes. Elk team tekent op papier een raster van 5 bij 5 (A-E, 1-5) en verstopt daarin twee schepen van drie hokjes. Na elke gewonnen rally mag het team één schot roepen ("C3"). Wie het eerst beide schepen van de ander tot zinken brengt, wint.',
 'Gewone rally\'s spelen met een spannend doel erbij. Ook het team dat minder sterk is, kan winnen door slim te schieten.',
 ['Team A serveert over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler.', 'Hun spelverdeler zet op naar de aanvaller aan de rechterkant.', 'Die slaat over het net en team A verdedigt; het team dat de rally wint, roept een schot.'],
 ['Laat steeds een andere speler het schot roepen.', 'Snel roepen en meteen weer serveren: het spel moet doorlopen.'],
 'Moeilijker: een ace of blokpunt geeft twee schoten. Makkelijker: schepen van twee hokjes.',
 six(SERV), B_SERV))

E(ex(322, 'Klimmen en glijden', 'eind', ['sideout', 'transitie'], V,
 'Zes tegen zes, gewone telling tot 21. Voor het spel zet de trainer op het bord een paar klimvakken en glijbanen: win je een rally op 5, dan klim je naar 9; verlies je een rally terwijl je op 14 staat, dan glijd je terug naar 10. Niemand weet vooraf precies waar ze staan, tot je erop komt.',
 'Sommige punten zijn extra belangrijk. Spelers leren dat elk punt anders kan uitpakken en dat je nooit klaar bent.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; staat team A op een klimpunt, dan gaat het omhoog.'],
 ['Na een glijbaan: meteen samen en door, niet mopperen.', 'Kijk niet naar het bord tijdens de rally.'],
 'Moeilijker: er ligt een glijbaan op 20. Makkelijker: alleen klimpunten.',
 six(ONTV, [['T', TR, (500, 340)]]), B_ONTV))

E(ex(323, 'Hokjes: wie scoort, tekent een lijn', 'eind', ['sideout', 'transitie'], A,
 'Zes tegen zes. Naast het veld hangt een vel met een raster van stippen. Wint een team een rally, dan rent de speler die het dichtst bij het bord staat erheen en tekent een lijn tussen twee stippen. Maak je een hokje dicht, dan is het van jouw team. De service komt wel meteen: tijdens het tekenen speelt het team met één speler minder.',
 'Snel schakelen en met een gat in het team toch de side-out halen.',
 ['De overkant serveert meteen op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; wint team A, dan rent de speler bij het bord een lijn tekenen.'],
 ['Wie tekent, sprint terug: je team wacht op je.', 'Met een speler minder: schuif op en dek samen het gat.'],
 'Moeilijker: ook een blokpunt geeft een extra lijn. Makkelijker: de service wacht tot iedereen terug is.',
 six(ONTV), B_ONTV))

E(ex(324, 'Dubbel of niets', 'eind', ['sideout', 'service'], V,
 'Zes tegen zes. Elk team kiest een penningmeester. Na elke gewonnen rally beslist die: de punten veiligstellen of doorspelen voor het dubbele (1, 2, 4, 8). Verlies je een rally voordat je ze veiligstelt, dan ben je die punten kwijt. Eerste team met 20 veilige punten wint.',
 'Spanning en durf: als team samen bepalen wanneer je risico neemt en wanneer je het veilig speelt.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; wint team A, dan zegt de penningmeester "veilig" of "door".'],
 ['De penningmeester beslist snel: het spel gaat meteen verder.', 'Na het veiligstellen: zelfde concentratie, de punten zijn veilig.'],
 'Moeilijker: veiligstellen mag alleen bij 2 of 8 punten. Makkelijker: na elke 3 rally\'s worden de punten vanzelf veilig.',
 six(ONTV), B_ONTV))

E(ex(325, 'Virus', 'eind', ['transitie', 'verdediging'], V,
 'Zes tegen zes. De trainer kiest stiekem een verboden actie, bijvoorbeeld een tip over het net of een bal die onderhands over gaat. Doet een team dat, dan roept de trainer "virus!" en moet dat team drie vrije ballen achter elkaar winnen om te genezen. Lukt dat niet, dan heeft het die ronde verloren.',
 'Leren afmaken met een echte aanval in plaats van een makkelijke oplossing, en onder druk drie keer achter elkaar presteren.',
 ['De trainer gooit een vrije bal in bij het besmette team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de middenaanvaller.', 'De middenaanvaller slaat over het net; nog twee keer winnen en team A is genezen.'],
 ['Raad samen welke actie het virus is.', 'Bij de genees-ballen: niet forceren, maar zeker afmaken.'],
 'Moeilijker: het virus is een plek (bijvoorbeeld positie 6) waar je niet heen mag slaan. Makkelijker: twee vrije ballen om te genezen.',
 six(VRIJ, [TRV]), B_VRIJ))

E(ex(326, 'Bingokaart', 'eind', ['aanval', 'blok', 'service'], V,
 'Zes tegen zes. Elk team krijgt een kaart van 3 bij 3 met opdrachten: een ace, een blokpunt, een punt via de pijp, een snelle bal midden, een gered noodbal, een tip die valt, enzovoort. Lukt een opdracht in een gewonnen rally, dan wordt dat hokje afgestreept. Eerste team met een volle rij roept "bingo".',
 'Gevarieerd spelen: niet steeds dezelfde aanval, maar bewust alle wapens gebruiken.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; scoort hij, dan streept het team "punt via buiten" af.'],
 ['Kijk samen welke hokjes je nodig hebt en bespreek dat tussen de rally\'s.', 'De spelverdeler bepaalt het tempo: hij weet welke aanval nog ontbreekt.'],
 'Moeilijker: de kaart moet helemaal vol. Makkelijker: drie willekeurige hokjes is ook bingo.',
 six(ONTV, [['KT', W, (515, 470)]]), B_ONTV))

E(ex(327, 'Zeven kleine, drie grote', 'eind', ['verdediging', 'transitie'], V,
 'Zes tegen zes. Zeven kleine punten maken een groot punt; drie grote punten winnen het spel. Valt er bij een team een bal zonder dat iemand hem aanraakt, of speelt iemand de bal zonder te roepen, dan zegt de trainer "weg" en gaan de kleine punten van dat team terug naar nul. Grote punten zijn veilig.',
 'Elke bal proberen te raken en blijven praten, juist als je dicht bij een groot punt bent.',
 ['De aanvaller van de overkant slaat over het net.', 'De libero roept en verdedigt de bal naar de spelverdeler.', 'De spelverdeler zet op naar buiten.', 'De buitenaanvaller slaat de counter over het net en team A telt een klein punt erbij.'],
 ['Op 5 en 6 kleine punten: extra praten en geen bal opgeven.', 'Een gewiste stand is geen ramp: meteen weer opbouwen.'],
 'Moeilijker: ook een service in het net wist de kleine punten. Makkelijker: vijf kleine punten voor een groot punt.',
 six(VERD, [['T', TR, (500, 340)]]), B_VERD))

E(ex(328, 'Penaltyserie', 'eind', ['service', 'sideout'], A,
 'Zes tegen zes. Elk team wijst vijf serveerders aan. Om en om serveert een speler van elk team, en elke rally wordt uitgespeeld. Wie na vijf services per team de meeste rally\'s heeft gewonnen, wint. Is het gelijk, dan volgt sudden death: één service per team tot er een verschil is.',
 'Serveren en ontvangen onder druk, zoals aan het eind van een spannende set.',
 ['De serveerder van de overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; daarna serveert team A de volgende penalty.'],
 ['Serveerder: je eigen routine, ook nu.', 'Ontvangers: na een gemiste side-out meteen weer focus.'],
 'Moeilijker: een ace telt dubbel. Makkelijker: drie serveerders per team.',
 six(ONTV), B_ONTV))

E(ex(329, 'Opdrachtkaart voor elke rally', 'eind', ['transitie', 'aanval'], A,
 'Zes tegen zes. De trainer heeft een stapeltje kaarten met regels: "alleen onderhandse service", "alleen tips", "spelverdeler mag aanvallen", "alleen achteraanval", "drie keer over het net voor een punt". Voor elke rally trekt de trainer een kaart, leest hem voor en gooit de bal in.',
 'Snel aanpassen aan een nieuwe situatie en als team meteen een plan maken.',
 ['De trainer leest de kaart voor en gooit een vrije bal in bij team A.', 'De libero passt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de middenaanvaller.', 'De middenaanvaller speelt de bal over het net volgens de regel van de kaart.'],
 ['Herhaal de regel kort in je team voordat de bal komt.', 'Ook met een vreemde regel: drie keer spelen blijft het doel.'],
 'Moeilijker: twee kaarten tegelijk. Makkelijker: de kaart geldt voor drie rally\'s.',
 six(VRIJ, [TRV, ['KT', W, (515, 410)]]), B_VRIJ))

E(ex(330, 'Aftellen naar nul', 'eind', ['service', 'sideout'], A,
 'Zes tegen zes. Beide teams beginnen op 10. Win je een rally, dan gaat er bij jou 1 af. Maak je zelf een fout (service uit of in het net, aanval uit), dan gaat er juist 1 bij. Wie het eerst op nul staat, wint.',
 'Fouten worden extra duur: je moet punten winnen en tegelijk zelf weinig weggeven.',
 ['Team A serveert over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler.', 'Hun spelverdeler zet op naar de aanvaller aan de rechterkant.', 'Die slaat over het net en team A blokt en verdedigt; het team dat wint, telt een af.'],
 ['Serveer zeker in, maar met een plan.', 'Aanvallers: liever in het veld en verdedigbaar dan uit.'],
 'Moeilijker: een eigen fout kost 2. Makkelijker: begin op 7.',
 six(SERV), B_SERV))

E(ex(331, 'Geheime stand: de trainer fluit af', 'eind', ['sideout', 'transitie'], A,
 'Zes tegen zes. Alleen de trainer houdt de stand bij en zegt hem niet. Ergens tussen 6 en 10 minuten fluit de trainer af, zonder waarschuwing. Het team dat dan voorstaat, wint.',
 'Elke rally volle inzet, omdat niemand weet wanneer het afgelopen is en hoe het staat.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller.', 'De buitenaanvaller slaat over het net; het spel gaat door tot het fluitsignaal.'],
 ['Niet raden naar de stand: speel de volgende bal.', 'Snel door na elke rally.'],
 'Moeilijker: bij het fluitsignaal telt de laatste rally drie punten. Makkelijker: de trainer zegt halverwege de stand.',
 six(ONTV, [['T', TR, (500, 340)]]), B_ONTV))

E(ex(332, 'Revanche: de verliezer kiest de regel', 'eind', ['aanval', 'sideout'], A,
 'Zes tegen zes, rondjes tot 5 punten. Na elk rondje kiest het verliezende team een regel voor de winnaar voor het volgende rondje, bijvoorbeeld "geen aanval via het midden" of "jullie spelverdeler serveert altijd". De regels stapelen zich op. Wie drie rondjes wint, is kampioen.',
 'Oplossingen vinden als je beste wapen wegvalt, en als verliezer slim kijken waar de ander sterk in is.',
 ['De overkant serveert op team A.', 'De passer speelt de bal naar de spelverdeler.', 'De spelverdeler zet op naar de buitenaanvaller, want het midden mag niet.', 'De buitenaanvaller slaat over het net.'],
 ['Kies een regel die het sterkste punt van de winnaar raakt.', 'Met een extra regel: bespreek kort wat het plan wordt.'],
 'Moeilijker: rondjes tot 7. Makkelijker: maximaal twee regels tegelijk.',
 six(ONTV), B_ONTV))

E(ex(333, 'Servicedruk: ace 3, fout min 2', 'eind', ['service'], V,
 'Zes tegen zes, gewone rally\'s. Een ace levert 3 punten op en een servicefout kost 2 punten. De rest telt normaal. Speel tot 15.',
 'Een goede balans vinden tussen hard serveren en zeker serveren, en leren wanneer je welke service kiest.',
 ['Team A serveert over het net.', 'De passer aan de overkant speelt de bal naar hun spelverdeler.', 'Hun spelverdeler zet op naar de aanvaller aan de rechterkant.', 'Die slaat over het net en team A blokt en verdedigt.'],
 ['Kies vooraf: risico of zeker. Niet twijfelen tijdens de toss.', 'Een servicefout? Volgende keer dezelfde routine, niet zachter.'],
 'Moeilijker: een servicefout kost 3. Makkelijker: alleen de ace telt extra.',
 six(SERV), B_SERV))
