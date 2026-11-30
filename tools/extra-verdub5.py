# 30-11-2026: verdubbeling ronde 5 (5-1 systeem en rotaties), uit bron-thread F: n455-n494.
# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 5 (thread F): het 5-1 systeem en de rotaties, n455-n494.
# Blokken: techniek (n455-n468), spelsituatie (n469-n481), zes tegen zes (n482-n494); thema steeds 'sideout'.
# Eigen woorden; ideeen o.a. uit de openbare Training-pagina's van learnvolley.com (5-1 formatie, serve-receive,
# out-of-system, team drills) en eigen kennis van het 5-1 systeem.
# Formaat zoals tools/extra-verdub1.py; wordt ingelezen door senioren-bron.py (N += NIEUW_R5F).
NIEUW_R5F = []
E = NIEUW_R5F.append

# ---------------------------------------------------------------- 5-1 basis (draaivolgorde 1 -> 6 -> 5 -> 4 -> 3 -> 2)
# Clubopstelling rotatie 1: SV op 1, PL1 op 2, MID op 3, DIA op 4, PL2 op 5, LIB (voor de tweede middenspeler) op 6.
# 'MID' is steeds de middenspeler die voor staat; de libero staat voor de middenspeler die achter staat.
ROTPOS = {
 1: {'SV': 1, 'PL1': 2, 'MID': 3, 'DIA': 4, 'PL2': 5, 'LIB': 6},
 2: {'SV': 6, 'PL1': 1, 'MID': 2, 'DIA': 3, 'PL2': 4, 'LIB': 5},
 3: {'SV': 5, 'PL1': 6, 'LIB': 1, 'DIA': 2, 'PL2': 3, 'MID': 4},
 4: {'SV': 4, 'PL1': 5, 'LIB': 6, 'DIA': 1, 'PL2': 2, 'MID': 3},
 5: {'SV': 3, 'PL1': 4, 'LIB': 5, 'DIA': 6, 'PL2': 1, 'MID': 2},
 6: {'SV': 2, 'PL1': 3, 'MID': 4, 'DIA': 5, 'PL2': 6, 'LIB': 1},
}
# Passlijn (ontvangst met drie passers: beide passer-lopers en de libero), getoetst op de overlapregel.
RCV = {
 1: {'SV': (430, 610), 'PL1': (390, 515), 'MID': (280, 362), 'DIA': (150, 365), 'PL2': (165, 560), 'LIB': (280, 565)},
 2: {'SV': (340, 455), 'PL1': (395, 565), 'MID': (435, 385), 'DIA': (300, 362), 'PL2': (170, 515), 'LIB': (275, 565)},
 3: {'SV': (150, 425), 'PL1': (280, 565), 'LIB': (395, 565), 'DIA': (425, 370), 'PL2': (185, 515), 'MID': (125, 362)},
 4: {'SV': (125, 362), 'MID': (180, 362), 'PL2': (210, 510), 'PL1': (290, 562), 'LIB': (395, 562), 'DIA': (440, 615)},
 5: {'PL1': (165, 512), 'SV': (300, 362), 'MID': (435, 385), 'LIB': (265, 565), 'DIA': (340, 615), 'PL2': (405, 565)},
 6: {'MID': (125, 362), 'PL1': (180, 512), 'SV': (425, 362), 'DIA': (140, 615), 'PL2': (280, 565), 'LIB': (395, 565)},
}
# Rol in de aanval na de pass: L = buiten op 4, M = snelle bal midden, R = rechts op 2, P = pijp, A1 = achteraanval op 1, C = dekking
ROL5 = {
 1: {'DIA': 'L', 'MID': 'M', 'PL1': 'R', 'PL2': 'P', 'LIB': 'C', 'SV': 'S'},
 2: {'PL2': 'L', 'MID': 'M', 'DIA': 'R', 'PL1': 'P', 'LIB': 'C', 'SV': 'S'},
 3: {'PL2': 'L', 'MID': 'M', 'DIA': 'R', 'PL1': 'P', 'LIB': 'C', 'SV': 'S'},
 4: {'PL2': 'L', 'MID': 'M', 'PL1': 'P', 'DIA': 'A1', 'LIB': 'C', 'SV': 'S'},
 5: {'PL1': 'L', 'MID': 'M', 'PL2': 'P', 'DIA': 'A1', 'LIB': 'C', 'SV': 'S'},
 6: {'PL1': 'L', 'MID': 'M', 'PL2': 'P', 'DIA': 'A1', 'LIB': 'C', 'SV': 'S'},
}
APP = {'L': (130, 435), 'M': (290, 425), 'R': (435, 440), 'P': (280, 505), 'A1': (410, 510), 'C': (215, 545), 'S': (335, 375)}
HIT = {'L': (150, 362), 'M': (290, 356), 'R': (420, 362), 'P': (280, 455), 'A1': (400, 458), 'C': (215, 520), 'S': (335, 375)}
LAND = {'L': (330, 140), 'M': (240, 150), 'R': (200, 150), 'P': (300, 120), 'A1': (170, 110), 'S': (250, 300)}
SETP = (335, 375)
KL = {'SV': SV, 'LIB': LIB}

def mid(a, b, f=0.5):
    return (round(a[0] + (b[0] - a[0]) * f), round(a[1] + (b[1] - a[1]) * f))

# Tussenplekken zodat spelers die elkaar kruisen niet botsen: de diagonaal langs het net (rotatie 2), achter de passers langs (rotatie 6).
T1FIX = {2: {'DIA': (385, 365), 'MID': (375, 440)}, 4: {'MID': (225, 412), 'LIB': (330, 590)}, 5: {'DIA': (360, 600)},
         6: {'DIA': (260, 640)}}

def own_so(r, passer, doel, bpass=None, mv=None, zonder=()):
    """Eigen team in rotatie r ontvangt: t0 passlijn, t1 pass, t2 set, t3 aanval van 'doel' (L/M/R/P/A1)."""
    out, rol = [], ROL5[r]
    for n, p0 in RCV[r].items():
        if n in zonder: continue
        k = rol[n]
        if n == 'SV':
            pos = [p0, mid(p0, SETP, 0.6), SETP, SETP]
        elif n == passer:
            p1 = bpass or (p0[0], p0[1] - 5)
            pos = [p0, p1, APP[k], HIT[k] if k == doel else APP[k]]
        else:
            pos = [p0, T1FIX.get(r, {}).get(n) or mid(p0, APP[k], 0.5), APP[k], HIT[k] if k in (doel, 'M', 'L', 'R') and k != 'C' else APP[k]]
        if mv and n in mv: pos = mv[n]
        out.append([n, KL.get(n, Y)] + list(pos))
    return out

def bal_so(r, passer, doel, srv=(165, 22), bpass=None):
    p = bpass or (RCV[r][passer][0], RCV[r][passer][1] - 5)
    return [srv, (p[0], p[1] - 3), (335, 372), (HIT[doel][0], HIT[doel][1] - 4), LAND[doel]]

# Overkant: serveerder (achter de lijn, links vanuit ons gezien) en een blok dat meeschuift naar de aanval.
def opp_srv(x=165, naam='OS'):
    return [[naam, OPP, (x, 20), (x, 60), (x, 100), (x, 100)]]

def opp_blok(doel, n=3, fix=None):
    """fix: {naam: doelplek} om het blok anders te zetten (bv. een enkel blok)."""
    hx = HIT[doel][0] if doel in ('L', 'M', 'R') else 280
    basis = [('OB4', (395, 300)), ('OB3', (280, 300)), ('OB2', (165, 300))][:n]
    out = []
    for i, (nm, p) in enumerate(basis):
        tgt = p
        if abs(p[0] - hx) < 140:
            # OB4 rechts, OB2 links (vanaf ons gezien): niet kruisen, volgorde OB2-OB3-OB4 blijft
            tgt = (max(120, min(440, hx + (1 - i) * 32)), 326) if n == 3 else (p[0], 326)
        if fix and nm in fix:
            tgt = fix[nm]
        out.append([nm, OPP, p, p, mid(p, tgt, 0.6), tgt])
    return out

def opp_zes(doel, x=165):
    rest = [['OA', OPP, (165 if x == 395 else 395, 115)], ['OL', OPP, (280, 110)]]
    return opp_srv(x) + opp_blok(doel) + rest

# Eigen team serveert en wisselt naar de vaste verdedigingsplekken (SV en DIA rechts, PL links, MID midden, LIB op 5).
BASIS = {1: (395, 580), 2: (395, 395), 3: (280, 395), 4: (165, 395), 5: (165, 580), 6: (280, 590)}
VERDP = {'v4': (170, 400), 'v3': (280, 375), 'v2': (395, 400), 'v5': (170, 565), 'v6': (280, 605), 'v1': (400, 565)}
WISSEL = {
 1: {'SV': 'v1', 'PL1': 'v4', 'MID': 'v3', 'DIA': 'v2', 'PL2': 'v6', 'LIB': 'v5'},
 2: {'PL1': 'v6', 'SV': 'v1', 'MID': 'v3', 'DIA': 'v2', 'PL2': 'v4', 'LIB': 'v5'},
 4: {'DIA': 'v1', 'SV': 'v2', 'MID': 'v3', 'PL2': 'v4', 'PL1': 'v6', 'LIB': 'v5'},
 5: {'PL2': 'v6', 'SV': 'v2', 'MID': 'v3', 'PL1': 'v4', 'DIA': 'v1', 'LIB': 'v5'},
}
def server_van(r):
    return [n for n, p in ROTPOS[r].items() if p == 1][0]

def own_brk(r, blok=True, mv=None):
    """Eigen service in rotatie r: t0 serveren (server achter de lijn), t1-t2 wisselen, t3 blok rechts + verdediging."""
    out, srv = [], server_van(r)
    for n, p in ROTPOS[r].items():
        b = BASIS[p]
        v = VERDP[WISSEL[r][n]]
        if n == srv:
            pos = [(395, 660), (395, 630), v, v]
        elif v[0] - b[0] > 100:    # kruist naar rechts: blijft voor
            pos = [b, mid(b, v, 0.7), v, v]
        elif b[0] - v[0] > 100:    # kruist naar links: achterlangs
            m = mid(b, v, 0.5)
            pos = [b, (m[0], m[1] + 50), v, v]
        else:
            pos = [b, mid(b, v, 0.5), v, v]
        if blok and WISSEL[r][n] == 'v2': pos[3] = (395, 352)
        if blok and WISSEL[r][n] == 'v3': pos[3] = (362, 352)
        if WISSEL[r][n] == 'v5': pos[3] = (195, 560)
        if mv and n in mv: pos = mv[n]
        out.append([n, KL.get(n, Y)] + list(pos))
    return out

OPP_ONTV = [['OP', OPP, (280, 110), (280, 100), (280, 105), (280, 105)],
            ['OSV', OPP, (165, 115), (200, 210), (225, 305), (225, 305)],
            ['OA4', OPP, (395, 290), (405, 250), (405, 255), (395, 322)],
            ['OM', OPP, (280, 290), (280, 285), (290, 300), (290, 322)],
            ['OD', OPP, (150, 295), (140, 270), (140, 270), (140, 270)],
            ['OL5', OPP, (395, 110), (390, 120), (390, 130), (390, 130)]]
B_BRK = [(395, 656), (280, 97), (225, 302), (395, 318), (195, 556)]

TRZ = ['T', TR, (500, 470)]   # trainer aan de zijkant van het eigen veld

# ============================================================ TECHNIEK (20 min)
E(ex(455, 'Rotatie op roep: opstellen in de passlijn', 'tech', ['sideout', 'service'], V,
 'Het hele team staat op het eigen veld, aan de overkant staat een serveerder met ballen. De trainer roept een rotatie (1 tot en met 6). Het team heeft vijf tellen om in de passlijn van die rotatie te gaan staan; daarna komt de service en speelt het team de bal af. De tekening toont rotatie 1: de spelverdeler staat diep op positie 1 achter PL1.',
 'Elke speler weet in alle zes rotaties waar hij in de passlijn staat en waar hij na de service naartoe loopt.',
 ['De serveerder aan de overkant serveert op de passlijn van rotatie 1.', 'PL2 passt de bal naar de spelverdeler, die vanaf positie 1 naar het net loopt.', 'De spelverdeler zet hoog op naar de diagonaal op positie 4.', 'De diagonaal slaat over het net; daarna volgt meteen een nieuwe rotatie op roep.'],
 ['Eerst staan, dan kijken: controleer je voorbuur en je zijbuur.', 'Na de service meteen naar je aanvalsplek, niet blijven kijken.'],
 'Makkelijker: de trainer roept de rotaties op volgorde (1, 6, 5, 4, 3, 2). Moeilijker: drie tellen om op te stellen, en de trainer roept willekeurig.',
 own_so(1, 'PL2', 'L') + opp_srv() + [TRZ], bal_so(1, 'PL2', 'L')))

E(ex(456, 'Overlap zoeken: wie staat er fout?', 'tech', ['sideout'], V,
 'Het team stelt op in de passlijn van een rotatie. Voor de service mag de trainer één speler verplaatsen naar een plek waar die overlapt met een buur. De spelers controleren hun buren (voor en achter, links en rechts) en roepen de fout. Pas als alles klopt, komt de service. De tekening toont rotatie 6, goed opgesteld: de spelverdeler staat voor op positie 2.',
 'De overlapregel echt snappen: bij de service moet elke achterspeler verder van het net staan dan zijn voorspeler, en elke rij in de goede volgorde links-midden-rechts.',
 ['De serveerder aan de overkant serveert zodra de opstelling klopt.', 'PL2 passt de bal vanuit het midden van de passlijn naar de spelverdeler.', 'De spelverdeler zet op naar PL1, die van positie 3 naar links loopt.', 'PL1 slaat op positie 4 over het net.'],
 ['Kijk naar de voeten: die bepalen of je goed staat, niet je bovenlichaam.', 'Na de service mag iedereen overal staan: dan pas lopen.'],
 'Makkelijker: de trainer zegt welke twee spelers hij controleert. Moeilijker: twee verplaatsingen tegelijk, en het team moet ze binnen vijf tellen vinden.',
 own_so(6, 'PL2', 'L') + opp_srv() + [TRZ], bal_so(6, 'PL2', 'L')))

E(ex(457, 'Spelverdeler loopt in vanaf positie 6', 'tech', ['sideout'], V,
 'Het team staat in rotatie 2. De spelverdeler staat op positie 6, verstopt achter de diagonaal (positie 3). Een serveerder aan de overkant serveert; de libero passt en de spelverdeler loopt in de kortste lijn naar de setplek. De diagonaal schuift na de service van het midden naar rechts.',
 'De spelverdeler vertrekt op het moment van de service en staat stil op de setplek voordat de pass aankomt.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal hoog naar de setplek.', 'De spelverdeler is al ingelopen en zet op naar de diagonaal op rechts.', 'De diagonaal slaat over het net.'],
 ['Spelverdeler: rechterschouder naar het net, eerst naar de plek en dan naar de bal kijken.', 'Diagonaal: na de service meteen naar rechts, buiten de antenne om aanlopen.'],
 'Makkelijker: de bal wordt aangegooid in plaats van geserveerd. Moeilijker: de serveerder kiest zelf op wie hij serveert.',
 own_so(2, 'LIB', 'R') + opp_srv(), bal_so(2, 'LIB', 'R')))

E(ex(458, 'Spelverdeler loopt in vanaf positie 5: de lange weg', 'tech', ['sideout'], H,
 'Het team staat in rotatie 3. De spelverdeler staat op positie 5, links achter de middenspeler op positie 4. Bij de service loopt hij schuin over het veld naar de setplek rechts van het midden. PL1 passt in het midden van de passlijn.',
 'De langste looproute van de spelverdeler oefenen, zodat hij ook vanuit positie 5 op tijd onder de bal staat.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal hoog naar de setplek, zodat de spelverdeler tijd heeft.', 'De spelverdeler zet op naar de diagonaal op positie 2.', 'De diagonaal slaat over het net.'],
 ['Passers: speel deze rotatie iets hoger, de spelverdeler komt van ver.', 'Spelverdeler: eerste stap snel en laag, achter de passers langs.'],
 'Makkelijker: de spelverdeler mag bij de service al een stap naar rechts staan (wel achter de middenspeler). Moeilijker: de pass komt van wisselende passers.',
 own_so(3, 'PL1', 'R') + opp_srv(), bal_so(3, 'PL1', 'R')))

E(ex(459, 'Spelverdeler voor: van positie 4 langs het net', 'tech', ['sideout'], V,
 'Het team staat in rotatie 4. De spelverdeler staat links aan het net op positie 4, de middenspeler direct rechts naast hem. Bij de service schuift de spelverdeler langs het net naar de setplek, terwijl PL2 van positie 2 naar links loopt om op 4 aan te vallen.',
 'De spelverdeler en de buitenaanvaller kruisen elkaar zonder te botsen, en de spelverdeler staat op tijd op de setplek.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler is langs het net gekomen en zet op naar PL2 op links.', 'PL2 slaat op positie 4 over het net.'],
 ['Spelverdeler: zijwaarts langs het net, met je gezicht naar de passers.', 'PL2: na de service achter de middenspeler langs naar links.'],
 'Makkelijker: de bal wordt aangegooid. Moeilijker: de spelverdeler kiest tussen de buitenaanvaller en een snelle bal van de middenspeler.',
 own_so(4, 'LIB', 'L') + opp_srv(), bal_so(4, 'LIB', 'L')))

E(ex(460, 'Tweede bal over: de spelverdeler voor scoort zelf', 'tech', ['sideout', 'aanval'], H,
 'Het team staat in rotatie 5: de spelverdeler staat voor op positie 3. Na een goede pass mag hij de tweede bal zelf over het net tikken of drukken, naar een open plek. Aan de overkant staat een verdediger die de bal probeert te vangen.',
 'In de drie rotaties met de spelverdeler voor is er een extra dreiging: de tweede bal over. Zo moet het blok van de tegenstander ook op de spelverdeler letten.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal strak naar de setplek.', 'De spelverdeler springt alsof hij gaat setten en tikt de bal met links over het net.', 'De verdediger aan de overkant probeert de bal te vangen en gooit hem terug naar de serveerder.'],
 ['Alleen bij een pass dicht bij het net: anders gewoon setten.', 'Zelfde sprong als bij een set, pas op het laatst kiezen.'],
 'Makkelijker: de spelverdeler tikt altijd naar dezelfde plek. Moeilijker: de verdediger mag kiezen waar hij staat.',
 own_so(5, 'LIB', 'S', mv={'SV': [(300, 362), (320, 370), (335, 360), (335, 360)]}) + opp_srv() + [['OV', OPP, (250, 200), (250, 210), (245, 230), (240, 255)]],
 [(165, 22), (265, 557), (335, 357), (240, 252), (165, 98)]))

E(ex(461, 'Rotatie 1: passen en aanvallen op rechts', 'tech', ['sideout', 'aanval'], V,
 'Het team staat in rotatie 1. PL1 staat op positie 2, in de passlijn vóór de spelverdeler, die diep op positie 1 staat. PL1 passt de bal en valt daarna zelf rechts aan. De diagonaal blijft in deze rotatie links (positie 4) en valt daar aan.',
 'De passer-loper leert in deze ene rotatie te passen en meteen op rechts aan te lopen, terwijl de spelverdeler achter hem langs inloopt.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal naar de setplek en loopt naar rechts uit.', 'De spelverdeler zet op naar PL1 op positie 2.', 'PL1 slaat over het net.'],
 ['PL1: na de pass meteen buiten de antenne om uitlopen voor een lange aanloop.', 'Spelverdeler: achter PL1 langs, niet ervoor.'],
 'Makkelijker: de bal wordt aangegooid op PL1. Moeilijker: de spelverdeler kiest tussen PL1 rechts en de diagonaal links.',
 own_so(1, 'PL1', 'R') + opp_srv(), bal_so(1, 'PL1', 'R')))

E(ex(462, 'Passen en dan de pijp', 'tech', ['sideout', 'aanval'], H,
 'Het team staat in rotatie 2. PL1 staat op positie 1 en passt rechts in de passlijn. Na de pass loopt hij naar het midden van het achterveld en valt aan met een pijp, achter de 3 meter. De libero dekt achter hem.',
 'Een achterspeler leert vanuit de pass meteen door te lopen naar de pijp, zodat er ook in deze rotatie drie aanvallers zijn.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal naar de setplek en loopt naar het midden van het achterveld.', 'De spelverdeler zet een pijp op, iets van het net af.', 'PL1 slaat de pijp achter de 3 meter over het net.'],
 ['Afzet achter de 3-meterlijn, landen mag erover.', 'Pass hoog genoeg: dan heb je tijd om uit te lopen.'],
 'Makkelijker: de trainer gooit de bal aan in plaats van een service. Moeilijker: de spelverdeler kiest tussen pijp en buiten op 4.',
 own_so(2, 'PL1', 'P') + opp_srv(), bal_so(2, 'PL1', 'P')))

E(ex(463, 'Middenspeler uit de hoek: snelle bal na de ontvangst', 'tech', ['sideout', 'aanval'], V,
 'Het team staat in rotatie 5. De middenspeler staat op positie 2 rechts aan de zijlijn, op de 3-meterlijn. Bij de service loopt hij schuin naar het midden en springt voor een snelle bal vlak voor de spelverdeler. De libero passt.',
 'De middenspeler leert vanuit een plek ver van het midden toch op tijd aan te lopen voor de snelle bal.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet een snelle bal op voor de middenspeler.', 'De middenspeler slaat de snelle bal over het net.'],
 ['Middenspeler: in de lucht zijn als de spelverdeler de bal raakt.', 'Pass niet te strak op het net, anders is de snelle bal niet te spelen.'],
 'Makkelijker: de middenspeler start al in het midden. Moeilijker: de spelverdeler kiest tussen de snelle bal en de pijp.',
 own_so(5, 'LIB', 'M') + opp_srv(), bal_so(5, 'LIB', 'M')))

E(ex(464, 'Achteraanval van de diagonaal (rotatie 4)', 'tech', ['sideout', 'aanval'], H,
 'Het team staat in rotatie 4: de spelverdeler staat voor, er zijn maar twee aanvallers aan het net. De diagonaal staat diep op positie 1 en valt aan achter de 3 meter aan de rechterkant. PL1 passt in het midden.',
 'De derde aanvaller in de voorrotaties: de diagonaal leert vanuit de achterste hoek aan te lopen voor een achteraanval op 1.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal naar de setplek.', 'De spelverdeler zet de bal naar achter rechts, iets van het net af.', 'De diagonaal slaat achter de 3 meter over het net.'],
 ['Diagonaal: wacht diep, en loop pas aan als de pass gespeeld is.', 'Spelverdeler: de bal hoger en verder van het net dan bij een gewone set.'],
 'Makkelijker: de bal wordt aangegooid. Moeilijker: de spelverdeler kiest tussen de diagonaal achter, de pijp en buiten.',
 own_so(4, 'PL1', 'A1') + opp_srv(), bal_so(4, 'PL1', 'A1')))

E(ex(465, 'Diagonaal achterlangs naar rechtsachter (rotatie 6)', 'tech', ['sideout', 'aanval'], H,
 'Het team staat in rotatie 6. De diagonaal staat op positie 5, links achteraan. Bij de service loopt hij helemaal achter de passers langs naar rechtsachter en valt daar aan achter de 3 meter. De libero passt rechts.',
 'De langste looproute van de diagonaal oefenen, zodat hij in rotatie 6 toch een aanvalsoptie is.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet de bal naar achter rechts.', 'De diagonaal slaat achter de 3 meter over het net.'],
 ['Diagonaal: achter de passers langs, nooit door de passlijn heen.', 'Libero: na de pass opzij, de diagonaal komt eraan.'],
 'Makkelijker: de diagonaal start al rechts (oefening zonder overlapregel). Moeilijker: de serveerder serveert op de diagonaal-route.',
 own_so(6, 'LIB', 'A1') + opp_srv(), bal_so(6, 'LIB', 'A1')))

E(ex(466, 'Na eigen service: wisselen naar je vaste plek', 'tech', ['sideout', 'verdediging', 'service'], V,
 'Het eigen team staat in rotatie 1 en serveert; de spelverdeler serveert vanaf positie 1. Aan de overkant staat een team van zes dat de bal opbouwt. Direct na de service wisselt iedereen naar zijn vaste plek: de passer-loper naar links, de diagonaal naar rechts, de libero naar positie 5.',
 'Na elke eigen service snel en zonder botsen naar de vaste verdedigingsplekken, zodat het blok en de verdediging staan voordat de overkant aanvalt.',
 ['De spelverdeler serveert vanaf positie 1 over het net.', 'De passer aan de overkant passt de bal naar hun spelverdeler; ons team wisselt.', 'Hun spelverdeler zet op naar hun aanvaller tegenover onze positie 2.', 'Die slaat; ons blok staat rechts en de libero verdedigt op positie 5.'],
 ['Wissel pas als de service de hand van de serveerder verlaten heeft.', 'Roep je wissel: "ik links", "ik rechts".'],
 'Makkelijker: de overkant gooit de bal over in plaats van aan te vallen. Moeilijker: doe alle vier serverende rotaties achter elkaar.',
 own_brk(1) + OPP_ONTV, B_BRK))

E(ex(467, 'Passlijn in drie vormen', 'tech', ['sideout', 'service'], V,
 'De drie passers (PL1, PL2 en de libero) ontvangen series van vijf services. Na elke serie verandert de passlijn: rotatie 1, rotatie 3 en rotatie 5 hebben elk een andere vorm. De andere spelers staan op hun plek en spelen de bal af. De tekening toont rotatie 3, met PL2 links in de passlijn.',
 'De passers wennen aan hun plek in elke vorm van de passlijn: wie neemt de naad, wie neemt kort, en wie loopt na de pass waarheen.',
 ['De serveerder aan de overkant serveert op PL2.', 'PL2 passt de bal naar de setplek en loopt uit naar links.', 'De spelverdeler zet op naar PL2 op positie 4.', 'PL2 slaat over het net; na vijf ballen draait het team naar de volgende vorm.'],
 ['Spreek per vorm af wie de bal tussen twee passers neemt.', 'Elke pass een cijfer: 3 is perfect op de setplek.'],
 'Makkelijker: alleen rotatie 1 en 3. Moeilijker: alle zes rotaties, en per serie moet het team 3 keer op de setplek passen.',
 own_so(3, 'PL2', 'L') + opp_srv(), bal_so(3, 'PL2', 'L')))

E(ex(468, 'Spelverdeler voor: blokken en dan setten', 'tech', ['sideout', 'blok', 'transitie'], H,
 'Het team staat in rotatie 6, in de vaste verdedigingsplekken: de spelverdeler blokt rechts aan het net. De trainer staat aan de overkant op een box en slaat langs het blok. Na de verdediging landt de spelverdeler, draait en zet de bal op.',
 'De spelverdeler leert na een blok in één beweging naar de setplek te gaan, zodat de counter snel en goed loopt.',
 ['De trainer op de box slaat langs het blok naar rechtsachter.', 'De libero verdedigt de bal hoog naar het midden.', 'De spelverdeler is na zijn blok naar de setplek gegaan en zet op naar PL1 op links.', 'PL1 slaat de counter over het net.'],
 ['Spelverdeler: landen, draaien naar het veld, en dan pas de bal zoeken.', 'Verdedig hoog naar het midden: dan heeft de spelverdeler tijd.'],
 'Makkelijker: de trainer slaat zacht en altijd naar dezelfde plek. Moeilijker: de trainer kiest langs de lijn of diagonaal.',
 [['SV', SV, (400, 352), (395, 362), SETP, SETP], ['MID', Y, (362, 352), (330, 380), (290, 425), (290, 356)],
  ['PL1', Y, (170, 400), (160, 410), (130, 435), (150, 362)], ['LIB', LIB, (400, 565), (400, 560), (390, 560), (390, 560)],
  ['PL2', Y, (280, 605), (280, 600), (280, 505), (280, 505)], ['DIA', Y, (170, 565), (170, 565), (215, 545), (215, 545)],
  ['TR', TR, (395, 300)], ['BX1', W, (395, 285)]],
 [(395, 302), (400, 556), (335, 372), (150, 358), (330, 140)]))

# ============================================================ SPELSITUATIE (20 min)
E(ex(469, 'Side-out tegen een blok van drie', 'spel', ['sideout', 'aanval'], V,
 'Zes ontvangers in een rotatie aan de ene kant. Aan de overkant een serveerder en drie blokkers. De ontvangers krijgen punten voor een geslaagde side-out: 2 punten als de eerste aanval scoort, 1 punt als de bal in het veld komt. Na 8 ballen draait het team een rotatie door.',
 'De side-out onder druk van een echt blok: de spelverdeler leert het blok te lezen en de aanvallers leren slim langs of over het blok te slaan.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet een snelle bal op voor de middenspeler, de blokkers moeten kiezen.', 'De middenspeler slaat over het net, langs het blok.'],
 ['Spelverdeler: kijk waar de middenblokker staat voordat de pass aankomt.', 'Aanvallers: alle drie aanlopen, ook als je de bal niet krijgt.'],
 'Makkelijker: twee blokkers in plaats van drie. Moeilijker: alleen een gescoorde eerste aanval telt.',
 own_so(1, 'LIB', 'M') + opp_srv() + opp_blok('M'), bal_so(1, 'LIB', 'M')))

E(ex(470, 'Tien ballen in je zwakste rotatie', 'spel', ['sideout', 'service'], V,
 'Het team kiest samen zijn zwakste rotatie. Aan de overkant een serveerder en drie blokkers. Het team ontvangt tien services in die rotatie en telt de geslaagde side-outs. Daarna tien ballen in de sterkste rotatie, en dan nog eens tien in de zwakste: is het aantal gestegen?',
 'Gericht werken aan de rotatie waarin het team in wedstrijden de meeste punten verliest.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal vanuit het midden naar de setplek.', 'De spelverdeler, die voor staat, zet op naar PL2 op links.', 'PL2 slaat over het net; tel hardop: één van tien.'],
 ['Bespreek na de eerste tien ballen één ding dat beter moet.', 'Schrijf de score op, zodat je volgende week kunt vergelijken.'],
 'Makkelijker: de serveerder serveert onderhands of vanaf de 3 meter in het eigen veld. Moeilijker: een side-out telt pas als het team ook de vrije bal daarna wint.',
 own_so(4, 'PL1', 'L') + opp_srv(395) + opp_blok('L'), bal_so(4, 'PL1', 'L', srv=(395, 22))))

E(ex(471, 'Drie voorrotaties: twee aanvallers en een pijp', 'spel', ['sideout', 'aanval'], H,
 'Het team speelt alleen de rotaties waarin de spelverdeler voor staat (4, 5 en 6). Aan de overkant een serveerder en drie blokkers. Een side-out via een achteraanval (pijp of diagonaal achter) telt 2 punten, een andere side-out 1 punt. Na 6 ballen draait het team door.',
 'In de rotaties met maar twee aanvallers aan het net toch drie aanvalsopties maken, door de achterspelers mee te laten aanvallen.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet een pijp op voor PL2.', 'PL2 slaat de pijp achter de 3 meter over het net.'],
 ['Achterspelers: altijd aanlopen, ook als de pass niet perfect is.', 'Spelverdeler: wissel af, anders leest het blok je meteen.'],
 'Makkelijker: alleen rotatie 5. Moeilijker: ook de tweede bal over van de spelverdeler telt 2 punten.',
 own_so(5, 'LIB', 'P') + opp_srv() + opp_blok('P'), bal_so(5, 'LIB', 'P')))

E(ex(472, 'Spelverdeler voor: buiten of midden?', 'spel', ['sideout', 'aanval'], V,
 'Het team staat in rotatie 4 (spelverdeler voor). Aan de overkant een serveerder en drie blokkers. De spelverdeler kiest elke bal tussen PL2 buiten en de middenspeler. Een punt tegen een enkel blok telt dubbel: de spelverdeler moet zoeken waar het blok niet is.',
 'Ook met maar twee aanvallers voor het blok laten twijfelen: de middenspeler loopt altijd aan voor een snelle bal.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet snel op voor de middenspeler, terwijl PL2 buiten aanloopt.', 'De middenspeler slaat over het net, voordat het blok sluit.'],
 ['Middenspeler: elke bal aanlopen, ook als je weet dat hij niet komt.', 'Spelverdeler: zelfde houding bij elke set.'],
 'Makkelijker: twee blokkers. Moeilijker: de diagonaal mag ook achteraanvallen op 1.',
 own_so(4, 'LIB', 'M') + opp_srv() + opp_blok('M', fix={'OB4': (395, 300), 'OB2': (165, 300)}), bal_so(4, 'LIB', 'M')))

E(ex(473, 'Opstellingsfout kost een punt', 'spel', ['sideout'], V,
 'Zes ontvangers aan de ene kant, aan de overkant een serveerder en twee blokkers. Voor elke service kijken de serverende spelers naar de opstelling van de ontvangers. Zien ze een overlap, dan roepen ze "fout": klopt het, dan krijgen zij een punt en serveren ze opnieuw. Na 5 ballen draaien de ontvangers door.',
 'De ontvangers stellen snel en goed op in elke rotatie, en iedereen leert wat een overlapfout is.',
 ['De serveerder aan de overkant serveert op de libero als niemand "fout" roept.', 'De libero passt de bal vanaf rechts naar de setplek.', 'De spelverdeler, die van positie 5 is ingelopen, zet op naar PL2 op links.', 'PL2 slaat over het net.'],
 ['Controleer je eigen buren, niet het hele veld.', 'De voeten tellen: wijs naar je voorbuur voordat de service komt.'],
 'Makkelijker: één rotatie per ronde, steeds dezelfde. Moeilijker: de trainer roept vlak voor de service een nieuwe rotatie.',
 own_so(3, 'LIB', 'L') + opp_srv() + opp_blok('L', 2), bal_so(3, 'LIB', 'L')))

E(ex(474, 'Side-out en meteen een tweede bal', 'spel', ['sideout', 'transitie'], V,
 'Het team ontvangt een service in rotatie 2 en speelt de side-out uit. Aan de overkant staan een serveerder en drie blokkers. Direct na de aanval gooit de trainer een vrije bal in. Het team krijgt alleen een punt als het beide ballen wint.',
 'Na de side-out niet stilstaan: meteen terug naar de passlijn voor de vrije bal en opnieuw de aanval opbouwen.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal vanaf positie 1 naar de setplek.', 'De spelverdeler zet op naar PL2 op positie 4.', 'PL2 slaat over het net; daarna gooit de trainer meteen een vrije bal in.'],
 ['Na je aanval: roep "vrij" en loop terug naar je plek.', 'De spelverdeler blijft na de set aan het net en wacht op de tweede bal.'],
 'Makkelijker: de vrije bal komt pas als iedereen staat. Moeilijker: de tweede bal is een aanval van de trainer vanaf de overkant.',
 own_so(2, 'PL1', 'L') + opp_srv() + opp_blok('L') + [TRZ], bal_so(2, 'PL1', 'L')))

E(ex(475, 'Tegen de klok door alle zes rotaties', 'spel', ['sideout'], V,
 'Het team ontvangt in rotatie 1. Aan de overkant een serveerder en drie blokkers. Elke geslaagde side-out betekent: doordraaien naar de volgende rotatie. De trainer houdt de tijd bij: hoe snel is het team rond, door alle zes rotaties? De tekening toont rotatie 6.',
 'In elke rotatie een side-out halen, met tempo: snel opstellen, snel spelen, geen tijd verliezen tussen de ballen.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet op naar PL1 op links.', 'PL1 slaat over het net; is het een side-out, dan draait het team door.'],
 ['Na een punt: snel draaien en zelf de opstelling controleren.', 'Schrijf de tijd op en probeer die volgende training te verbeteren.'],
 'Makkelijker: elke bal in het veld van de tegenstander telt als side-out. Moeilijker: twee side-outs op rij per rotatie.',
 own_so(6, 'LIB', 'L') + opp_srv(395) + opp_blok('L') + [TRZ], bal_so(6, 'LIB', 'L', srv=(395, 22))))

E(ex(476, 'Middenspeler loopt altijd: lokken voor buiten', 'spel', ['sideout', 'aanval'], V,
 'Het team ontvangt in rotatie 2. Aan de overkant een serveerder en drie blokkers. De middenspeler loopt bij elke pass aan voor een snelle bal, ook als hij de bal niet krijgt. Springt de middenblokker mee en scoort PL2 daarna buiten, dan telt dat punt dubbel.',
 'De middenspeler leert dat zijn aanloop het blok bindt, ook zonder bal, en de spelverdeler leert dat te gebruiken.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek, terwijl de middenspeler aanloopt.', 'De spelverdeler zet op naar PL2 buiten, de middenblokker is nog bij de middenspeler.', 'PL2 slaat over het net tegen een enkel blok.'],
 ['Middenspeler: vol aanlopen, alsof je de bal krijgt.', 'Spelverdeler: kijk tijdens de pass even naar de middenblokker.'],
 'Makkelijker: twee blokkers. Moeilijker: ook de pijp telt dubbel als de middenblokker meespringt.',
 own_so(2, 'LIB', 'L') + opp_srv() + opp_blok('L', fix={'OB3': (290, 326), 'OB2': (155, 326)}), bal_so(2, 'LIB', 'L')))

E(ex(477, 'Breakpunt: serveren, wisselen en verdedigen', 'spel', ['sideout', 'transitie', 'verdediging'], V,
 'Het eigen team staat in rotatie 2 en serveert; PL1 serveert vanaf positie 1. Aan de overkant staan vier spelers die de bal opbouwen en aanvallen. Na de service wisselt het eigen team naar de vaste plekken, blokt en verdedigt. Een punt na een eigen service (een breakpunt) telt 2.',
 'Punten maken op de eigen service: goed wisselen, goed staan in het blok en de verdediging, en de counter afmaken.',
 ['PL1 serveert vanaf positie 1 over het net.', 'De passer aan de overkant passt de bal naar hun spelverdeler; ons team wisselt.', 'Hun spelverdeler zet op naar hun aanvaller tegenover onze positie 2.', 'Die slaat; ons blok staat rechts en de libero verdedigt op positie 5.'],
 ['Na de service: snel naar je verdedigingsplek en laag staan.', 'De spelverdeler verdedigt op 1 en loopt pas in als de bal verdedigd is.'],
 'Makkelijker: de overkant speelt de bal als vrije bal over. Moeilijker: de overkant speelt met zes en mag ook via het midden aanvallen.',
 own_brk(2) + OPP_ONTV[:4], B_BRK))

E(ex(478, 'Serveer op de looproute van de spelverdeler', 'spel', ['sideout', 'service'], V,
 'Het team ontvangt in rotatie 1: de spelverdeler loopt van positie 1 naar het net. Aan de overkant een serveerder en drie blokkers. De serveerders mikken op rechtsachter, waar PL1 passt en de spelverdeler langs moet. Lukt de side-out toch, dan krijgen de ontvangers 1 punt; een ace of een fout geeft de serveerders 1 punt.',
 'Passen onder druk op de plek waar de spelverdeler inloopt, zonder dat passer en spelverdeler elkaar in de weg lopen.',
 ['De serveerder aan de overkant serveert diagonaal naar rechtsachter, op PL1.', 'PL1 passt de bal naar de setplek; de spelverdeler loopt achter hem langs.', 'De spelverdeler zet op naar de diagonaal op positie 4.', 'De diagonaal slaat over het net.'],
 ['PL1: roep vroeg "ik", dan weet de spelverdeler waar hij langs moet.', 'Spelverdeler: niet stoppen om te kijken, gewoon doorlopen naar je plek.'],
 'Makkelijker: de serveerder serveert vanaf de 3-meterlijn. Moeilijker: de serveerder kiest tussen rechtsachter en kort op 2.',
 own_so(1, 'PL1', 'L', mv={'SV': [(430, 610), (440, 560), (335, 375), (335, 375)]}) + opp_srv() + opp_blok('L'), bal_so(1, 'PL1', 'L')))

E(ex(479, 'Ontvangen met twee passers', 'spel', ['sideout', 'service'], H,
 'Het team ontvangt in rotatie 1, maar alleen PL2 en de libero passen. PL1 blijft aan het net op positie 2 en hoeft niet te passen, zodat hij vrij kan aanvallen. Aan de overkant een serveerder en drie blokkers. Na 8 ballen wisselt het team van passers.',
 'Een vorm voor hogere niveaus: twee sterke passers dekken het hele veld, zodat de andere aanvallers zich op de aanval richten.',
 ['De serveerder aan de overkant serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet op naar PL1 op positie 2.', 'PL1 slaat over het net.'],
 ['Twee passers: verdeel het veld in tweeën en spreek de naad af.', 'Passers iets dieper en breder dan bij drie passers.'],
 'Makkelijker: terug naar drie passers als het niet lukt. Moeilijker: de serveerder serveert harder of springt.',
 own_so(1, 'LIB', 'R', mv={'PL1': [(400, 372), (420, 400), (435, 440), (420, 362)], 'PL2': [(195, 560), (195, 560), (280, 505), (280, 505)], 'LIB': [(330, 565), (330, 560), (215, 545), (215, 545)]}) + opp_srv() + opp_blok('R'),
 [(165, 22), (330, 557), (335, 372), (420, 358), (200, 150)]))

E(ex(480, 'Vrije bal in elke rotatie: terug naar de passlijn', 'spel', ['sideout', 'transitie'], V,
 'Het team staat in rotatie 1 op de vaste verdedigingsplekken. De trainer aan de overkant gooit een vrije bal over het net. Iedereen roept "vrij" en gaat naar zijn plek in de passlijn: de spelverdeler naar het net, de aanvallers uit naar hun aanloop. Daarna draait het team door.',
 'Snel omschakelen van verdedigen naar een volledige 5-1 aanval, in elke rotatie.',
 ['De trainer aan de overkant gooit een vrije bal over het net.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet op naar PL1, die naar links is gewisseld.', 'PL1 slaat over het net.'],
 ['De spelverdeler loopt in zodra hij ziet dat het een vrije bal wordt.', 'Aanvallers: eerst van het net af, dan pas aanlopen.'],
 'Makkelijker: de trainer roept "vrij" voordat hij gooit. Moeilijker: om de beurt een vrije bal of een aanval van de trainer.',
 [['SV', SV, (400, 565), (370, 470), SETP, SETP], ['PL1', Y, (170, 400), (150, 430), (130, 435), (150, 362)],
  ['MID', Y, (280, 375), (285, 410), (290, 425), (290, 356)], ['DIA', Y, (395, 400), (425, 420), (435, 440), (420, 362)],
  ['PL2', Y, (280, 605), (275, 560), (280, 505), (280, 505)], ['LIB', LIB, (170, 565), (210, 555), (215, 545), (215, 545)],
  ['TR', TR, (280, 150)]],
 [(280, 152), (212, 552), (335, 372), (150, 358), (330, 140)]))

E(ex(481, 'Sterke en zwakke rotatie om en om', 'spel', ['sideout'], V,
 'Het team kiest zijn sterkste en zijn zwakste rotatie. Aan de overkant een serveerder en drie blokkers. De ontvangers spelen om en om een bal in de sterke en in de zwakke rotatie, en moeten tussen de ballen snel wisselen. Eerst 10 side-outs wint. De tekening toont rotatie 5.',
 'Snel kunnen wisselen tussen twee opstellingen, en de zwakke rotatie net zo vaak spelen als de sterke.',
 ['De serveerder aan de overkant serveert op PL1.', 'PL1 passt de bal vanaf links naar de setplek.', 'De spelverdeler, die voor staat, zet op naar PL1 op positie 4.', 'PL1 slaat over het net; daarna wisselt het team naar de andere rotatie.'],
 ['Na elke bal: eerst je nieuwe plek opzoeken, dan de bal halen.', 'Help elkaar met roepen: "jij staat voor mij".'],
 'Makkelijker: drie ballen per rotatie in plaats van één. Moeilijker: de trainer kiest na elke bal welke van de twee rotaties.',
 own_so(5, 'PL1', 'L') + opp_srv() + opp_blok('L'), bal_so(5, 'PL1', 'L')))

# ============================================================ ZES TEGEN ZES (20 min)
def zes(r, passer, doel, x=165, mv=None):
    return own_so(r, passer, doel, mv=mv) + opp_zes(doel, x), bal_so(r, passer, doel, srv=(x, 22))

E(ex(482, 'Rotatie op de dobbelsteen', 'zes', ['sideout'], V,
 'Zes tegen zes. Voor elke drie rally\'s gooit de aanvoerder van team A met een dobbelsteen: het getal is de rotatie waarin team A gaat staan. Team B serveert steeds. Een side-out is 1 punt, een gescoorde eerste aanval 2 punten. Daarna gooit team B.',
 'Elke rotatie kunnen spelen zonder dat het team weet welke eraan komt, net als na een wissel of een time-out in een wedstrijd.',
 ['De serveerder van team B serveert op PL2.', 'PL2 passt de bal vanaf links naar de setplek.', 'De spelverdeler, die voor staat, zet op naar PL2 op positie 4.', 'PL2 slaat over het net.'],
 ['Na het gooien: tien tellen om op te stellen, dan komt de service.', 'De spelverdeler roept bij elke worp waar hij staat.'],
 'Makkelijker: gooi je een 6, dan mag je zelf kiezen. Moeilijker: na elke rally opnieuw gooien.',
 *zes(4, 'PL2', 'L')))

E(ex(483, 'Zwakste tegen sterkste rotatie', 'zes', ['sideout', 'service'], V,
 'Zes tegen zes. Team A staat in zijn zwakste rotatie en ontvangt, team B serveert vanuit zijn sterkste rotatie. Na 5 rally\'s wisselen de rollen. Speel steeds tot 15; wint het team in de zwakke rotatie, dan krijgt het een bonuspunt.',
 'De zwakste rotatie oefenen tegen de moeilijkste tegenstander, zodat die in de wedstrijd minder pijn doet.',
 ['De serveerder van team B serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet op naar PL1 op links.', 'PL1 slaat over het net.'],
 ['Vraag na de ronde: wat ging er mis in deze rotatie?', 'Kies één afspraak per ronde, bijvoorbeeld: elke slechte pass hoog naar buiten.'],
 'Makkelijker: alleen side-outs tellen, geen rally. Moeilijker: team A moet twee side-outs op rij halen om te mogen doordraaien.',
 *zes(6, 'LIB', 'L', x=395)))

E(ex(484, 'Breakpunten tellen dubbel', 'zes', ['sideout', 'service', 'transitie'], V,
 'Zes tegen zes, gewone wedstrijd tot 25. Een punt dat een team op de eigen service wint (een breakpunt), telt dubbel. In de tekening serveert de diagonaal van team A vanaf positie 1 in rotatie 4 en wisselt het team daarna naar de vaste plekken.',
 'Na de eigen service goed wisselen, verdedigen en de counter afmaken, want daar win je in een wedstrijd het verschil.',
 ['De diagonaal serveert vanaf positie 1 over het net.', 'De passer van team B passt de bal naar hun spelverdeler; team A wisselt.', 'Hun spelverdeler zet op naar hun aanvaller tegenover onze positie 2.', 'Die slaat; het blok van team A staat rechts en de libero verdedigt op positie 5.'],
 ['Serveer met een plan: op een passer of op de looproute van hun spelverdeler.', 'Na de service in twee stappen op je plek.'],
 'Makkelijker: alleen een breakpunt na een eigen counter telt dubbel. Moeilijker: een side-out telt nog maar half.',
 own_brk(4) + OPP_ONTV, B_BRK))

E(ex(485, 'Rotatieklok: elke twee minuten doordraaien', 'zes', ['sideout'], V,
 'Zes tegen zes, gewone rally\'s. Elke twee minuten fluit de trainer: beide teams draaien een rotatie door, wat er ook gebeurt. Zo komen alle zes rotaties in 12 minuten aan bod. Houd per rotatie de stand bij.',
 'Alle rotaties evenveel spelen en zien in welke rotatie het team punten verliest.',
 ['De serveerder van team B serveert op PL2.', 'PL2 passt de bal vanaf links naar de setplek.', 'De spelverdeler zet op naar PL2 op positie 4.', 'PL2 slaat over het net.'],
 ['Na het fluitsignaal: draaien en meteen de buren controleren.', 'Iemand van de wissels schrijft de stand per rotatie op.'],
 'Makkelijker: drie minuten per rotatie. Moeilijker: een minuut per rotatie.',
 *zes(2, 'PL2', 'L')))

E(ex(486, 'Moeilijke rotaties eerst: de set begint in rotatie 4', 'zes', ['sideout', 'aanval'], H,
 'Zes tegen zes, een set tot 15. Beide teams beginnen in rotatie 4, met de spelverdeler voor en maar twee aanvallers aan het net. Daarna wordt gewoon doorgedraaid. Zo speelt elk team de lastige rotaties 4, 5 en 6 al aan het begin.',
 'De rotaties met de spelverdeler voor oefenen in een echte rally, met de middenspeler en de achteraanval als extra opties.',
 ['De serveerder van team B serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet een snelle bal op voor de middenspeler.', 'De middenspeler slaat over het net.'],
 ['De middenspeler loopt elke bal aan, ook zonder bal.', 'De diagonaal is in deze rotaties de achteraanvaller op 1.'],
 'Makkelijker: alleen side-outs tellen. Moeilijker: in rotatie 4, 5 en 6 telt een punt via de middenspeler dubbel.',
 *zes(4, 'LIB', 'M')))

E(ex(487, 'Side-out én break: dan pas een groot punt', 'zes', ['sideout', 'service', 'transitie'], V,
 'Zes tegen zes. Team B serveert op team A. Wint team A de side-out, dan serveert team A meteen de volgende bal. Wint team A ook die rally (een breakpunt), dan krijgt het een groot punt. Lukt maar een van de twee, dan begint het opnieuw. Eerste team met 5 grote punten wint.',
 'Twee wedstrijdfasen achter elkaar winnen: eerst de side-out, dan het punt op de eigen service.',
 ['De serveerder van team B serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet op naar de diagonaal op positie 4.', 'De diagonaal slaat over het net; wint team A, dan serveert het meteen.'],
 ['Na de side-out: snel draaien, de serveerder gaat direct naar achter.', 'Roep na elke rally de stand: "side-out binnen, nu de break".'],
 'Makkelijker: een groot punt na twee gewonnen rally\'s in welke volgorde ook. Moeilijker: side-out en twee breakpunten op rij.',
 *zes(1, 'LIB', 'L')))

E(ex(488, 'De wissels letten op de opstelling', 'zes', ['sideout'], V,
 'Zes tegen zes. De spelers die even niet meedoen, staan naast het veld en kijken bij elke service naar de opstelling van het ontvangende team. Zien ze een overlap of een verkeerde volgorde, dan steken ze een hand op: klopt het, dan krijgt het serverende team het punt. Na 6 rally\'s wisselen de kijkers met spelers.',
 'Iedereen leert de overlapregel van buitenaf zien, en de spelers in het veld stellen nauwkeuriger op.',
 ['De serveerder van team B serveert op PL1, als geen kijker een hand opsteekt.', 'PL1 passt de bal vanuit het midden naar de setplek.', 'De spelverdeler zet een snelle bal op voor de middenspeler.', 'De middenspeler slaat over het net.'],
 ['Kijkers: let op twee spelers tegelijk, bijvoorbeeld de spelverdeler en zijn voorbuur.', 'Spelers: stel op voordat de scheidsrechter fluit, niet tijdens.'],
 'Makkelijker: de kijkers letten alleen op de achterrij. Moeilijker: ook het serverende team moet in de goede volgorde staan.',
 *zes(3, 'PL1', 'M')))

E(ex(489, 'Alleen de voorrotaties', 'zes', ['sideout', 'aanval'], H,
 'Zes tegen zes, maar beide teams spelen alleen in de rotaties met de spelverdeler voor (4, 5 en 6). Na rotatie 6 springt het team terug naar rotatie 4. Speel tot 21.',
 'Extra veel herhalingen in de rotaties waarin de meeste teams de minste punten maken.',
 ['De serveerder van team B serveert op PL2.', 'PL2 passt de bal vanaf rechts naar de setplek.', 'De spelverdeler zet op naar PL1 op positie 4.', 'PL1 slaat over het net.'],
 ['Gebruik de achteraanval: anders heeft het blok maar twee aanvallers te bewaken.', 'Spelverdeler: na de set meteen in de blokdekking.'],
 'Makkelijker: alleen rotatie 4 en 5. Moeilijker: de tweede bal over van de spelverdeler telt dubbel.',
 *zes(5, 'PL2', 'L')))

E(ex(490, 'Time-out na twee gemiste side-outs', 'zes', ['sideout'], V,
 'Zes tegen zes, gewone wedstrijd. Mist een team twee keer op rij de side-out in dezelfde rotatie, dan neemt het een time-out van 30 seconden. In die tijd kiest het team zelf één aanpassing, bijvoorbeeld een andere passer of een vaste set. Daarna speelt het door.',
 'Zelf oplossingen vinden voor een rotatie die vastloopt, zoals in een echte wedstrijd.',
 ['De serveerder van team B serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler zet een pijp op voor PL2.', 'PL2 slaat de pijp achter de 3 meter over het net.'],
 ['In de time-out: één ding afspreken, niet vijf.', 'De aanvoerder vat de afspraak hardop samen.'],
 'Makkelijker: de trainer helpt in de time-out. Moeilijker: na een time-out moet de side-out lukken, anders een punt extra voor de tegenstander.',
 *zes(6, 'LIB', 'P')))

E(ex(491, 'Zelfde rotatie aan beide kanten', 'zes', ['sideout', 'aanval'], V,
 'Zes tegen zes. Beide teams staan in dezelfde rotatie en serveren om de beurt. Na 4 rally\'s draaien beide teams tegelijk door. Zo zien de spelers aan de overkant precies dezelfde opstelling als die van henzelf.',
 'Per rotatie de sterke en zwakke kanten zien: waar staat het blok, wie valt aan, waar zit het gat?',
 ['De serveerder van team B serveert op PL2.', 'PL2 passt de bal naar de setplek en loopt naar het midden van het achterveld.', 'De spelverdeler zet een pijp op.', 'PL2 slaat de pijp achter de 3 meter over het net.'],
 ['Kijk bij de overkant: hoe lossen zij deze rotatie op?', 'Praat na elke ronde kort over één ding dat je bij de ander zag.'],
 'Makkelijker: drie rally\'s per rotatie. Moeilijker: het team dat de ronde verliest, blijft in die rotatie staan.',
 *zes(1, 'PL2', 'P')))

E(ex(492, 'Na de side-out meteen in de blokdekking', 'zes', ['sideout', 'transitie', 'blok'], V,
 'Zes tegen zes, gewone rally\'s. Bij elke eigen aanval sluiten de andere spelers aan rond de aanvaller. Wint een team een rally waarin het een geblokte bal opving en daarna toch scoorde, dan krijgt het 2 punten.',
 'Na de pass en de set niet stilstaan: iedereen dekt de eigen aanvaller af, ook de spelverdeler.',
 ['De serveerder van team B serveert op PL1.', 'PL1 passt de bal vanaf positie 1 naar de setplek.', 'De spelverdeler zet op naar PL2 op positie 4; de anderen sluiten aan.', 'PL2 slaat over het net, het team staat klaar voor een geblokte bal.'],
 ['Laag staan, handen voor je: een geblokte bal komt snel.', 'Kijk naar de handen van het blok, niet naar je aanvaller.'],
 'Makkelijker: de trainer gooit na de aanval een extra bal op de dekking. Moeilijker: alleen punten na een opgevangen blokbal tellen.',
 *zes(2, 'PL1', 'L')))

E(ex(493, 'Diagonaal tegen diagonaal', 'zes', ['sideout', 'aanval'], V,
 'Zes tegen zes. Een punt dat de diagonaal scoort (rechts voor, of achteraanval op 1), telt dubbel. De spelverdeler moet de diagonaal dus vaak zoeken, ook als die achter staat.',
 'De diagonaal is in de 5-1 de aanvaller die altijd beschikbaar is: voor rechts en achter op 1. Het team leert hem in elke rotatie te gebruiken.',
 ['De serveerder van team B serveert op de libero.', 'De libero passt de bal vanaf rechts naar de setplek.', 'De spelverdeler zet op naar de diagonaal op positie 2.', 'De diagonaal slaat over het net.'],
 ['Diagonaal: roep om de bal, ook als je achter staat.', 'Spelverdeler: achterover setten vraagt dezelfde houding als naar voren.'],
 'Makkelijker: alleen punten van de diagonaal voor tellen dubbel. Moeilijker: alleen de achteraanval telt dubbel.',
 *zes(3, 'LIB', 'R', x=395)))

E(ex(494, 'De invaller weet zijn plek', 'zes', ['sideout'], V,
 'Zes tegen zes. Na elke drie rally\'s wijst de trainer een invaller aan, die een speler in het veld vervangt. De invaller neemt zijn rotatieplek over en moet bij de volgende service meteen goed staan, ook in de passlijn. Staat hij fout, dan krijgt de tegenstander een punt.',
 'Elke speler kent niet alleen zijn eigen plekken, maar ook die van zijn positie in alle rotaties, zodat een wissel geen punten kost.',
 ['De serveerder van team B serveert op de libero.', 'De libero passt de bal naar de setplek.', 'De spelverdeler, die voor staat, zet op naar PL1 op links.', 'PL1 slaat over het net.'],
 ['Invaller: vraag bij het inkomen aan je buur waar je staat.', 'Het team helpt: wijs de invaller zijn plek.'],
 'Makkelijker: de invaller vervangt steeds een speler op dezelfde positie. Moeilijker: twee invallers tegelijk.',
 *zes(5, 'LIB', 'L', x=395)))

# Geen automatisch doordraaien bij techniek en spelsituatie (lessen-oefeningen regel 3)
for _d in NIEUW_R5F:
    if _d['blok'] in ('tech', 'spel'):
        _d['vast'] = True
