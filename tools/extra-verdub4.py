# 30-11-2026: verdubbeling Jeugd & Senioren, ronde 4 (thread E): warming-up, n415-n454 (40 oefeningen).
# Eigen woorden. Ideeen o.a. uit de openbare warm-up-overzichten van sportplan.net (near and far, toe tapping, knee tag,
# rolling ball, scatterball, sit on the ball, throw and catch, get up and set, ball slalom, speedy side steps,
# shuffle and imitate, cones cross, run and jump, shuffle and dig, circle passing, dummy, jump volley, medicine ball,
# jailbreak, side shifting, core and arms, ball bounce control) en eigen bewegings- en loopvormen met bal.
# volleywijzer.nl heeft alleen een deel voor Volley Stars (mini's), geen apart deel voor jeugd en senioren.
# Wordt ingelezen door senioren-bron.py (na extra-verdub1.py), zelfde ex(...)-formaat.
NIEUW_R4E = []
E = NIEUW_R4E.append
NB4 = [(560, 690)] * 5   # geen bal in de tekening


def _bh(sp, houders, eind, dy=-8):
    """Balpunten bij de houder op tijdstip 0-3 (naam of vaste plek), plus het eindpunt."""
    pos = {s[0]: (list(s[2:]) * 4 if len(s) == 3 else list(s[2:])) for s in sp}
    out = []
    for k, h in enumerate(houders):
        if isinstance(h, str):
            x, y = pt(pos[h][k])
            out.append((x, y + dy))
        else:
            out.append(h)
    out.append(eind)
    return out


def _eb4(d, houders, dx=-17, dy=9):
    """Extra bal (veld eb) bij spelers met 4 plekken: 7 tijdstippen, houder per tijdstip."""
    sp = {q[0]: q[2] for q in d['p']}
    idx = [0, 1, 2, 3, 3, 0, 0]
    t = []
    for k, nm in enumerate(houders):
        q = sp[nm]
        x, y = q[idx[k]] if len(q) == 4 else q[k]
        v = [x + dx, y + dy]
        if k and houders[k - 1] != nm:
            v.append(1)
        t.append(v)
    d.setdefault('eb', []).append(t)


# ------------------------------------------------------------ 415 dichtbij en ver
_s = [['A', Y, (170, 372), (250, 372), (330, 372), (400, 440)], ['B', OPP, (170, 308), (250, 308), (330, 308), (400, 240)]]
E(ex(415, 'Dichtbij en ver: bovenhands langs het net', 'wu', ['warming', 'inspelen'], A,
 'Tweetallen met één bal, ieder aan een kant van het net, op een halve meter van het net. Met meer tweetallen starten ze om de beurt bij de linker paal. '
 'Je speelt de bal bovenhands rustig over het net en schuift na elke bal zijwaarts op, tot je bij de andere paal bent. Daar stap je allebei terug naar de 3-meterlijn en speel je de bal hoog terug, weer zijwaarts schuivend naar de eerste paal.',
 'Rustig balgevoel in de vingers en zijwaarts verplaatsen, met korte en lange ballen afwisselend.',
 ['A speelt de bal bovenhands over het net naar B en schuift een stap naar rechts.',
  'B speelt de bal over het net terug naar A; beiden schuiven verder langs het net.',
  'Bij de paal stappen ze terug naar de 3-meterlijn en A speelt de bal hoog over het net naar B.',
  'B speelt de bal hoog terug en zo schuiven ze op de 3-meterlijn terug naar de eerste paal.'],
 ['Dichtbij het net: zacht en met korte armen spelen. Op de 3-meterlijn: hoog en vanuit de benen.', 'Sta stil op het moment dat je de bal speelt, schuif daarna pas.'],
 'Moeilijker: bij het net in een kleine sprong spelen. Makkelijker: de bal mag één keer gevangen worden.',
 _s, _bh(_s, ['A', 'B', 'A', 'B'], (400, 432)), mn=10, need=2))

# ------------------------------------------------------------ 416 tikduels
E(ex(416, 'Tikduels in tweetallen: voet, knie en rug', 'wu', ['warming', 'verdediging'], A,
 'Tweetallen tegenover elkaar op de eigen veldhelft, zonder bal, op een armlengte afstand. Drie korte duels van een minuut: steeds probeer je iets bij de ander aan te tikken en zelf te voorkomen dat je getikt wordt. Na elk duel even uitschudden en een nieuwe partner zoeken.',
 'Laag en beweeglijk staan, snel reageren en van richting veranderen, zoals in de verdediging.',
 ['Voetduel: handen op elkaars schouders en probeer met je voet zacht op de voet van de ander te tikken.',
  'Knieduel: los van elkaar, in de klaarhouding; tik de knie van de ander aan en bescherm je eigen knieën.',
  'Rugduel: één tikker probeert de rug van de ander te raken; de ander blijft met de borst naar de tikker draaien en mag niet wegrennen.',
  'Wissel van rol en van partner, en tel per duel hoeveel tikken je haalt.'],
 ['Blijf laag: gebogen knieën, gewicht op de voorvoeten.', 'Zacht tikken, niet trappen of duwen.'],
 'Moeilijker: één hand op je rug houden. Makkelijker: alleen het knieduel, langer volhouden.',
 [['A', Y, (230, 460), (215, 465), (245, 470), (225, 455)], ['B', Y, (230, 520), (245, 515), (220, 510), (240, 525)],
  ['C', Y, (330, 460), (345, 465), (315, 470), (335, 455)], ['D', Y, (330, 520), (315, 515), (340, 510), (320, 525)]],
 NB4, mn=10, need=2))

# ------------------------------------------------------------ 417 rolbal-duel
_s = [['A', Y, (140, 520), (240, 520), (200, 520), (420, 520)], ['B', Y, (150, 470), (235, 470), (210, 470), (395, 470)]]
E(ex(417, 'Rolbal-duel over de breedte', 'wu', ['warming', 'verdediging'], A,
 'Tweetallen op de eigen veldhelft, met één bal per tweetal. A zit gehurkt met beide handen op de bal bij de linker zijlijn; B staat ervoor in de verdedigingshouding. '
 'A rolt de bal (handen blijven op de bal) en probeert langs B de rechter zijlijn te halen. B schuift mee en blijft steeds voor de bal. Daarna wisselen.',
 'Laag zijwaarts verplaatsen in de verdedigingshouding en reageren op schijnbewegingen.',
 ['A rolt de bal met de handen erop naar rechts; B schuift mee en blijft voor de bal.',
  'A rolt de bal ineens terug naar links (schijnbeweging); B remt af en volgt.',
  'A rolt de bal met een versnelling naar de rechter zijlijn; B probeert er eerder te zijn.',
  'Haalt A de zijlijn zonder dat B ervoor stond, dan een punt voor A; daarna rolt B de bal terug en wisselen ze.'],
 ['B: laag blijven, voeten niet kruisen, handen laag voor je.', 'A: handen op de bal houden, niet gooien.'],
 'Moeilijker: B houdt de handen op de rug. Makkelijker: alleen in een smalle baan van 4 meter.',
 _s, _bh(_s, ['A', 'A', 'A', 'A'], (395, 478), dy=12), mn=10, need=2))

# ------------------------------------------------------------ 418 pak de rollende bal
_s = [['A', Y, (280, 560), (280, 560), (280, 560), (280, 560)], ['B', Y, (250, 615), (180, 455), (230, 525), (250, 615)],
      ['C', Y, (315, 618), (315, 618), (310, 612), (390, 445)]]
E(ex(418, 'Pak de rollende bal', 'wu', ['warming', 'verdediging'], A,
 'Drietallen met één bal: één aangever (A) en twee lopers (B en C) die om de beurt gaan. A rolt de bal steeds een andere kant op. '
 'De loper sprint erachteraan, speelt de bal onderarms terug naar A en sluit weer achter aan. Na 10 ballen wordt een loper aangever.',
 'Snel starten, de baan van de bal lezen en uit beweging een nette onderarmse bal terugspelen.',
 ['A rolt de bal schuin naar voren en B sprint erachteraan.',
  'B speelt de bal onderarms terug naar A en loopt terug naar zijn plek.',
  'A rolt de volgende bal de andere kant op en C sprint erachteraan.',
  'C speelt de bal onderarms terug naar A; zo gaat het om en om door.'],
 ['Ga met je lichaam achter de bal: eerst lopen, dan stilstaan en spelen.', 'A: varieer de richting en de snelheid.'],
 'Moeilijker: de bal mag niet meer stilliggen voor je hem speelt. Makkelijker: de bal mag even gevangen worden.',
 _s, _bh(_s, ['A', 'B', 'A', 'C'], (282, 552)), mn=10, need=3))

# ------------------------------------------------------------ 419 zitten op de bal
_s = [['A', Y, (280, 392), (280, 420), (280, 420), (280, 420)], ['B', Y, (280, 555), (280, 555), (280, 597), (280, 555)]]
E(ex(419, 'Zitten op de bal', 'wu', ['warming'], A,
 'Tweetallen met één bal, op 4 meter tegenover elkaar. A rolt de bal naar B. B laat de bal tussen zijn benen door rollen, draait snel om en probeert de bal te stoppen door erop te gaan zitten. Daarna rolt B terug. Speels en goed voor de jeugd.',
 'Snel omdraaien, sprinten en door de knieën zakken: een vrolijke start van de training.',
 ['A rolt de bal over de grond naar B.',
  'De bal rolt tussen de benen van B door; B draait om en gaat op de bal zitten.',
  'B staat op en rolt de bal terug naar A.',
  'De bal rolt tussen de benen van A door en A gaat er zelf op zitten; zo gaat het heen en weer.'],
 ['Draai over je schouder om, niet achteruit lopen.', 'Rustig gaan zitten: knieën buigen en niet vallen.'],
 'Moeilijker: rol harder of iets schuin. Makkelijker: de bal mag ook met de handen gestopt worden.',
 _s, [(280, 400), (280, 582), (280, 600), (280, 430), (280, 395)], mn=10, need=2))

# ------------------------------------------------------------ 420 liggen en vangen
_s = [['A', Y, (200, 500), (205, 520), (205, 520), (210, 470)], ['B', Y, (360, 500), (355, 520), (355, 520), (350, 470)]]
E(ex(420, 'Liggen en vangen', 'wu', ['warming', 'verdediging'], A,
 'Iedereen heeft een eigen bal en een eigen plek op het veld. Je gooit de bal met twee handen hoog op, loopt naar de plek waar hij gaat vallen, gaat snel op je rug liggen en vangt de bal liggend. Daarna gooi je de bal liggend weer op, sta je op en vang je hem staand.',
 'Snel naar de grond en weer omhoog: dezelfde beweging als bij een duik of een val in de verdediging, maar dan rustig opgebouwd.',
 ['A gooit de bal hoog op, loopt naar de plek waar hij valt en gaat op de rug liggen.',
  'Liggend vangt A de bal boven de borst.',
  'A gooit de bal liggend weer omhoog en staat snel op.',
  'Staand vangt A de bal voordat hij de grond raakt. Daarna hetzelfde, maar dan op de buik.'],
 ['Kin op de borst bij het gaan liggen, zodat je hoofd de grond niet raakt.', 'Niet te hoog gooien als het nog niet lukt.'],
 'Moeilijker: na het opstaan de bal bovenhands spelen in plaats van vangen. Makkelijker: zitten in plaats van liggen.',
 _s, _bh(_s, ['A', 'A', 'A', 'A'], (210, 462), dy=-8), mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B'] * 7)

# ------------------------------------------------------------ 421 opstaan en jezelf spelen
_s = [['A', Y, (200, 630), (200, 590), (200, 390), (200, 620)], ['B', Y, (360, 630), (360, 590), (360, 390), (360, 620)]]
E(ex(421, 'Opstaan en jezelf spelen', 'wu', ['warming', 'inspelen'], A,
 'Iedereen heeft een eigen bal en ligt op de rug op de achterlijn, met de bal op de borst. Je staat op een signaal snel op en speelt de bal bovenhands boven je hoofd terwijl je naar het net loopt. Bij het net draai je om en loop je achteruit terug, nog steeds spelend.',
 'Snel opstaan en meteen balcontrole: vingers, polsen en voeten tegelijk wakker.',
 ['De trainer fluit: A staat op en speelt de bal bovenhands boven zijn hoofd.',
  'A loopt naar het net en speelt de bal steeds hoog voor zichzelf.',
  'Bij het net draait A om en speelt de bal verder terwijl hij achteruit terugloopt.',
  'Bij de achterlijn vangt A de bal en gaat weer liggen. De volgende ronde onderarms.'],
 ['Speel de bal steeds net boven je voorhoofd, zodat je kunt blijven lopen.', 'Achteruit: kleine passen en blijf de bal zien.'],
 'Moeilijker: op de buik beginnen, of om en om boven- en onderhands. Makkelijker: stilstaand spelen bij het net.',
 _s, _bh(_s, ['A', 'A', 'A', 'A'], (200, 622)), mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B'] * 7, dx=0, dy=-8)

# ------------------------------------------------------------ 422 slalom tussen de pionnen
E(ex(422, 'Slalom in de verdedigingshouding', 'wu', ['warming', 'verdediging'], A,
 'Leg vier ballen of pionnen verspreid op een lijn een meter voor de achterlijn. De spelers staan in een rij achter elkaar en bewegen in de verdedigingshouding zigzag tussen de pionnen door naar de andere kant, zonder ze te raken. Terug lopen ze rustig langs de zijlijn.',
 'De verdedigingshouding warm maken: laag blijven, kleine passen en snel van richting veranderen.',
 ['A start laag bij de linker pion en schuift schuin naar voren langs de eerste pion.',
  'A draait de heupen en schuift schuin naar achteren langs de tweede pion; B volgt op twee meter.',
  'Zo zigzag A verder naar de laatste pion, steeds laag met de handen voor het lichaam.',
  'Aan het eind loopt A rustig langs de zijlijn terug en sluit achter in de rij aan.'],
 ['Hoofd en schouders blijven op dezelfde hoogte: niet op en neer veren.', 'Voeten niet kruisen, kleine snelle passen.'],
 'Moeilijker: bij elke pion even de grond aantikken. Makkelijker: rechtop beginnen en pas de tweede ronde laag.',
 [['PN1', W, (170, 605)], ['PN2', W, (240, 605)], ['PN3', W, (310, 605)], ['PN4', W, (380, 605)],
  ['A', Y, (170, 630), (240, 580), (310, 630), (380, 580), (430, 620), (300, 665), (170, 630)], ['B', Y, (140, 650), (170, 630), (240, 580), (310, 630)]],
 NB4, mn=10, need=2))

# ------------------------------------------------------------ 423 zijwaarts sprintduel met bal
_s = [['A', Y, (130, 450), (250, 450), (430, 450), (250, 450)], ['B', Y, (130, 560), (245, 560), (430, 560), (245, 560)]]
E(ex(423, 'Zijwaarts sprintduel met bal', 'wu', ['warming', 'blok'], A,
 'Tweetallen naast elkaar op de linker zijlijn van de eigen veldhelft, ieder met een bal op de grond voor zich. Op het signaal pak je de bal op en schuif je zijwaarts (met het gezicht naar het net) naar de andere zijlijn. Daar leg je de bal neer en schuif je zonder bal terug. Wie is het eerst terug?',
 'Zijwaartse verplaatsing op snelheid, met een lage start en een stevige stop bij de lijn.',
 ['Op het signaal pakt A de bal op en brengt hem zijwaarts schuivend naar rechts.',
  'A brengt de bal naar de rechter zijlijn en legt hem daar neer.',
  'A schuift zonder bal zijwaarts terug naar de linker zijlijn.',
  'Wie het eerst terug is, wint; daarna begint de volgende ronde vanaf de rechter zijlijn.'],
 ['Gezicht en heupen naar het net, voeten niet kruisen.', 'Bij de lijn laag afremmen, niet doorlopen.'],
 'Moeilijker: met kruispassen of met een bloksprong bij elke zijlijn. Makkelijker: geen wedstrijd, rustig heen en terug.',
 _s, [(130, 440), (250, 440), (430, 465), (430, 465), (430, 465)], mn=10, need=2))
NIEUW_R4E[-1]['eb'] = [[[130, 550], [245, 550], [430, 575, 1], [430, 575], [430, 575], [130, 550, 1], [130, 550]]]  # bal van B blijft op de rechter zijlijn

# ------------------------------------------------------------ 424 shuffle en pass nadoen
E(ex(424, 'Shuffle en pass nadoen', 'wu', ['warming', 'service'], A,
 'De spelers staan achter elkaar in het midden van de eigen veldhelft, met het gezicht naar het net en twee meter tussen elkaar. Op beide zijlijnen ligt per speler een bal of pion. Op het signaal schuif je naar de linker zijlijn, doe je bij de pion een onderarmse pass na en schuif je terug. Dan naar rechts.',
 'Het passvoetenwerk opwarmen: zijwaarts, stilstaan, de armen strekken en de pass in de goede richting nadoen.',
 ['Iedereen schuift zijwaarts naar de pion op de linker zijlijn.',
  'Bij de pion zakt iedereen en doet een onderarmse pass na, met de armen naar het net gericht.',
  'Iedereen schuift terug naar het midden en daarna door naar de pion op de rechter zijlijn.',
  'Ook daar een pass nadoen; na 6 keer heen en weer volgt een korte pauze.'],
 ['Laat de schouders naar het doel wijzen bij de pass, niet naar de zijlijn.', 'Rustig beginnen, steeds iets sneller.'],
 'Moeilijker: de trainer roept "links" of "rechts" en je reageert. Makkelijker: halve afstand.',
 [['PN1', W, (125, 420)], ['PN2', W, (125, 500)], ['PN3', W, (125, 580)], ['PN4', W, (435, 420)], ['PN5', W, (435, 500)], ['PN6', W, (435, 580)],
  ['A', Y, (280, 420), (150, 420), (280, 420), (410, 420)], ['B', Y, (280, 500), (150, 500), (280, 500), (410, 500)],
  ['C', Y, (280, 580), (150, 580), (280, 580), (410, 580)]],
 NB4, mn=10, need=2))

# ------------------------------------------------------------ 425 sterloop
E(ex(425, 'Sterloop via de middenpion', 'wu', ['warming', 'verdediging'], A,
 'Vijf pionnen op de eigen veldhelft: één in het midden en vier in de hoeken van een vierkant van ongeveer vijf bij vijf meter. Je start bij de middelste pion en loopt naar een hoekpion, tikt hem aan, en gaat terug naar het midden. Zo maak je een ster langs alle vier de hoeken. De volgende wacht achter de achterlijn.',
 'Starten, afremmen en draaien in alle richtingen, met wisselende loopvormen.',
 ['A sprint vanaf het midden naar de pion linksvoor en tikt hem aan.',
  'A loopt achteruit terug naar de middelste pion.',
  'A schuift zijwaarts naar de pion rechtsvoor en tikt hem aan.',
  'Zo gaat A verder naar de achterste pionnen (uitvalspas en terug); daarna is B aan de beurt.'],
 ['Laag afremmen bij elke pion, de buitenste voet stopt.', 'Kijk naar het net, ook als je achteruit of zijwaarts loopt.'],
 'Moeilijker: de trainer wijst welke hoek je moet halen. Makkelijker: alleen vooruit lopen.',
 [['PN1', W, (280, 500)], ['PN2', W, (190, 420)], ['PN3', W, (370, 420)], ['PN4', W, (190, 590)], ['PN5', W, (370, 590)],
  ['A', Y, (280, 520), (195, 435), (275, 515), (360, 435)], ['B', Y, (280, 655), (280, 655), (280, 655), (280, 655)]],
 NB4, mn=10, need=2))

# ------------------------------------------------------------ 426 zonesloop met kniesprong
E(ex(426, 'Zonesloop met kniesprong', 'wu', ['warming', 'aanval'], A,
 'Iedereen op de achterlijn, verspreid over de breedte. Met pionnen op de zijlijn deel je de eigen veldhelft in drie stroken: achterlijn tot pion, pion tot 3-meterlijn, 3-meterlijn tot het net. Je loopt elke strook anders (vooruit, zijwaarts, huppelend) en springt in het midden van elke strook met de knieën hoog naar de borst.',
 'Loopvormen afwisselen met korte explosieve sprongen, als opbouw naar de aanloop en de bloksprong.',
 ['Iedereen loopt vooruit naar het midden van de eerste strook en springt met de knieën naar de borst.',
  'Zijwaarts door naar de tweede strook en daar weer een kniesprong.',
  'Iedereen loopt de laatste strook tot aan het net met huppelpassen en maakt bij het net een bloksprong.',
  'Rustig langs de zijlijn terugwandelen; de volgende ronde een andere volgorde van loopvormen.'],
 ['Zacht landen op twee voeten, knieën boven de tenen.', 'Spring vanuit de armzwaai, niet alleen uit de benen.'],
 'Moeilijker: twee kniesprongen achter elkaar per strook. Makkelijker: alleen in de laatste strook springen.',
 [['PN1', W, (115, 545)], ['PN2', W, (115, 440)], ['PN3', W, (445, 545)], ['PN4', W, (445, 440)],
  ['A', Y, (180, 630), (180, 585), (180, 490), (180, 370)], ['B', Y, (280, 630), (280, 585), (280, 490), (280, 370)],
  ['C', Y, (380, 630), (380, 585), (380, 490), (380, 370)]],
 NB4, mn=10, need=2))

# ------------------------------------------------------------ 427 shuffle naar het net met onderarms
_s = [['A', Y, (160, 630), (160, 560), (160, 480), (160, 400)], ['B', Y, (400, 630), (400, 560), (400, 480), (400, 400)]]
E(ex(427, 'Schuivend naar het net met onderarms', 'wu', ['warming', 'service'], A,
 'Tweetallen met één bal op de achterlijn van de eigen veldhelft, ieder bij een zijlijn, met het gezicht naar elkaar. A gooit de bal, B speelt onderarms terug. Na elke bal schuiven ze allebei zijwaarts een stap richting het net. Bij het net draaien ze de rollen om en schuiven ze zo terug.',
 'Bewegen en dan pas spelen: steeds opnieuw stilstaan, de armen klaar en een rustige onderarmse bal.',
 ['A gooit de bal naar B; ze schuiven allebei een stap richting het net.',
  'B speelt de bal onderarms terug naar A terwijl ze verder schuiven.',
  'A gooit opnieuw naar B, iets naar links of rechts.',
  'B speelt de bal terug; bij het net draaien ze de rollen om en schuiven terug naar de achterlijn.'],
 ['Eerst stilstaan, dan spelen: niet spelen terwijl je nog schuift.', 'Schouders naar je partner, de armen wijzen naar zijn borst.'],
 'Moeilijker: B speelt de bal bovenhands terug. Makkelijker: grotere stappen, minder ballen per lengte.',
 _s, _bh(_s, ['A', 'B', 'A', 'B'], (160, 395)), mn=10, need=2))

# ------------------------------------------------------------ 428 kringpassen
_s = [['A', Y, (280, 410)], ['B', Y, (358, 465)], ['C', Y, (328, 565)], ['D', Y, (232, 565)], ['E', Y, (202, 465)]]
E(ex(428, 'Kringpassen tot twintig', 'wu', ['warming', 'service'], A,
 'Groepjes van vijf of meer in een kring met één bal. De bal wordt onderarms rondgespeeld, maar niet naar je buurman: steeds naar iemand verderop in de kring. Wie speelt, roept eerst de naam van wie de bal krijgt. Haal 20 keer achter elkaar zonder dat de bal valt.',
 'Rustig inspelen met de onderarmse pass, praten en de bal steeds in een andere richting spelen.',
 ['A roept "C" en speelt de bal onderarms naar C.',
  'C roept "E" en speelt de bal naar E.',
  'E speelt de bal naar B.',
  'B speelt de bal naar D; valt de bal, dan begint het tellen opnieuw.'],
 ['Draai je schouders naar wie je de bal speelt, niet alleen je armen.', 'Speel hoog genoeg, zodat de ander tijd heeft.'],
 'Moeilijker: om en om boven- en onderhands, of een tweede bal erbij. Makkelijker: de bal mag één keer stuiten.',
 _s, _bh(_s, ['A', 'C', 'E', 'B'], (232, 557)), mn=10, need=5))

# ------------------------------------------------------------ 429 laat hem door
E(ex(429, 'Laat hem door: lopen tot de bal voor je valt', 'wu', ['warming', 'service'], A,
 'De trainer staat aan de overkant met een paar ballen en gooit de bal over het net. De spelers staan in een rij op de eigen achterlijn. De eerste loopt zo dat de bal vlak voor hem valt, stapt dan naar voren en laat de bal tussen zijn benen door rollen, zonder te springen. Daarna pakt hij de bal en gooit hem terug.',
 'Leren inschatten waar een bal landt en met kleine passen op tijd achter de bal staan, als voorbereiding op de pass.',
 ['De trainer gooit de bal over het net; A loopt zo dat de bal vlak voor hem valt.',
  'A stapt naar voren en de bal rolt tussen zijn benen door.',
  'A draait om, pakt de bal en gooit hem over het net terug naar de trainer.',
  'A sluit achter in de rij aan en de volgende speler is aan de beurt.'],
 ['Lopen met kleine passen, de laatste stap is rustig.', 'Niet springen: de bal moet echt tussen de voeten door.'],
 'Moeilijker: de trainer gooit korter of schuin. Makkelijker: de bal mag ook gevangen worden.',
 [['TR', TR, (280, 250)], ['A', Y, (200, 600), (240, 495), (240, 475), (220, 520)], ['B', Y, (300, 630), (300, 630), (300, 630), (240, 590)]],
 [(280, 258), (240, 466), (240, 500), (280, 258), (280, 258)], mn=10, need=3))

# ------------------------------------------------------------ 430 sprong-volley in drietal
_s = [['A', Y, (280, 560), (280, 560), (275, 470), (270, 420)], ['B', SV, (300, 385)], ['C', OPP, (280, 200)]]
E(ex(430, 'Sprong-bovenhands in een drietal', 'wu', ['warming', 'inspelen'], V,
 'Drietallen met één bal: twee spelers aan de ene kant van het net (A achterin, B aan het net) en één aan de overkant (C). De bal gaat bovenhands rond en A speelt de bal in een sprong over het net. Na 6 ballen wisselen de plekken.',
 'Bovenhands inspelen met verplaatsing en een sprong, zodat benen en vingers tegelijk warm worden.',
 ['C speelt de bal bovenhands over het net naar A achterin.',
  'A speelt de bal bovenhands naar B aan het net.',
  'B zet de bal hoog op en A komt naar voren.',
  'A speelt de bal in een sprong bovenhands over het net naar C.'],
 ['Kom onder de bal en spring recht omhoog, niet naar voren.', 'B: zet de bal een meter van het net op.'],
 'Moeilijker: A slaat de laatste bal met een rustige slag. Makkelijker: zonder sprong spelen.',
 _s, _bh(_s, ['C', 'A', 'B', 'A'], (280, 205)), mn=10, need=3))

# ------------------------------------------------------------ 431 zware bal
_s = [['A', Y, (210, 480)], ['B', Y, (345, 480)]]
E(ex(431, 'Zware bal: borstpass, worp en draai', 'wu', ['warming', 'aanval'], V,
 'Tweetallen op drie à vier meter, met een medicijnbal of een zware bal (1 tot 2 kilo). Drie soorten worpen, elk 10 keer: een borstpass, een worp met twee handen boven het hoofd, en een zijwaartse worp met een draai van de romp (links en rechts).',
 'Romp, schouders en armen activeren voor het slaan, met een zware bal die je dwingt het hele lichaam te gebruiken.',
 ['A gooit de bal met een borstpass naar B en stapt mee naar voren.',
  'B gooit de bal met twee handen boven het hoofd terug naar A.',
  'A draait de romp weg en gooit de bal zijwaarts vanaf de heup naar B.',
  'B gooit op dezelfde manier vanaf de andere kant terug; na 10 keer volgt de volgende worp.'],
 ['Kracht uit de benen en de romp, niet alleen uit de armen.', 'Vangen met zachte armen en een kleine buiging in de knieën.'],
 'Moeilijker: bij de worp boven het hoofd op één been staan. Makkelijker: een gewone volleybal gebruiken.',
 _s, _bh(_s, ['A', 'B', 'A', 'B'], (215, 472)), mn=10, need=2))

# ------------------------------------------------------------ 432 ontsnappen
E(ex(432, 'Ontsnappen uit de kring', 'wu', ['warming'], A,
 'Op de eigen veldhelft vier pionnen in een kleine kring en daaromheen vier kegels als een groot vierkant. Team geel loopt binnen de kring rond, team rood loopt in tegengestelde richting tussen de kring en het vierkant. Roept de trainer "ontsnappen", dan probeert geel buiten het vierkant te komen en probeert rood ze te tikken. Elke ontsnapte speler is een punt. Daarna wisselen.',
 'Rustig joggen afwisselen met snel reageren en sprinten, met veel plezier.',
 ['Geel loopt met de klok mee binnen de kring, rood loopt andersom eromheen.',
  'Iedereen blijft lopen en kijkt naar de trainer.',
  'De trainer roept "ontsnappen": geel sprint naar buiten en rood probeert te tikken.',
  'Tel de ontsnapte spelers; daarna wisselen de teams van rol.'],
 ['Kijk om je heen: waar is een gat?', 'Tikken is aanraken, niet duwen.'],
 'Moeilijker: de trainer roept een nummer en alleen die speler ontsnapt. Makkelijker: een groter vierkant.',
 [['PN1', W, (280, 430)], ['PN2', W, (340, 490)], ['PN3', W, (280, 550)], ['PN4', W, (220, 490)],
  ['KG1', W, (150, 370)], ['KG2', W, (410, 370)], ['KG3', W, (150, 625)], ['KG4', W, (410, 625)],
  ['A', Y, (280, 455), (310, 490), (280, 520), (130, 645)], ['B', Y, (250, 490), (280, 460), (310, 490), (445, 355)],
  ['C', OPP, (280, 395), (200, 420), (180, 560), (160, 615)], ['D', OPP, (360, 585), (370, 420), (400, 395), (415, 385)]],
 NB4, mn=10, need=4))

# ------------------------------------------------------------ 433 balgevoel
_s = [['A', Y, (200, 480)], ['B', Y, (360, 480)]]
E(ex(433, 'Balgevoel: rondjes en achtjes', 'wu', ['warming'], A,
 'Iedereen heeft een eigen bal en staat op een eigen plek, met de benen iets uit elkaar. Je brengt de bal in een vaste volgorde om je lichaam heen: rond het middel, rond de knieën, als een acht tussen de benen door, en tot slot een paar keer hoog opgooien en bovenhands vangen.',
 'Handen en polsen wakker maken en balgevoel krijgen, terwijl heupen en rug al losser worden.',
 ['A brengt de bal tien keer rond het middel, van hand tot hand.',
  'A brengt de bal rond de knieën, eerst samen, dan om elke knie apart.',
  'A brengt de bal als een acht tussen de benen door, voor en achter.',
  'A gooit de bal hoog op en vangt hem bovenhands boven het voorhoofd, de duimen naar elkaar.'],
 ['Kijk eerst naar de bal, daarna probeer je het zonder te kijken.', 'Snel maar netjes: de bal valt niet.'],
 'Moeilijker: op één been staan, of andersom draaien. Makkelijker: langzamer en met een kleinere acht.',
 _s, [(220, 480), (200, 505), (180, 482), (200, 455), (200, 425)], mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B'] * 7, dx=20, dy=0)

# ------------------------------------------------------------ 434 zijwaarts met stuitende bal
_s = [['A', Y, (180, 470), (260, 470), (340, 470), (260, 470)], ['B', Y, (180, 570), (260, 570), (340, 570), (260, 570)]]
E(ex(434, 'Zijwaarts met een stuitende bal', 'wu', ['warming', 'verdediging'], A,
 'Iedereen heeft een eigen bal. Je staat in de klaarhouding met de bal op de handpalm. Je schuift zijwaarts en brengt de bal met je hele lichaam mee, laat hem stuiten en vangt hem met de andere hand. Dan van richting veranderen. Gooi de bal niet, beweeg hem met je lichaam mee.',
 'Laag zijwaarts verplaatsen met het gewicht op de voorvoeten, en tegelijk balgevoel in beide handen.',
 ['A schuift zijwaarts naar rechts en brengt de bal op de handpalm mee.',
  'A laat de bal stuiten en vangt hem met de andere hand.',
  'A brengt de bal verder naar rechts en laat hem weer stuiten.',
  'A vangt de bal, wisselt van richting en schuift terug naar links.'],
 ['Blijf laag, de bal blijft op heuphoogte.', 'Gebruik beide handen evenveel.'],
 'Moeilijker: de bal stuit tussen je benen door. Makkelijker: de bal met twee handen dragen.',
 _s, _bh(_s, ['A', 'A', 'A', 'A'], (260, 482), dy=14), mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B'] * 7, dx=0, dy=14)

# ------------------------------------------------------------ 435 plank en rol
_s = [['A', Y, (280, 430)], ['B', Y, (280, 525)]]
E(ex(435, 'Plank en rol in tweetallen', 'wu', ['warming'], A,
 'Tweetallen tegenover elkaar op ongeveer drie meter, allebei in de plankhouding op de handen (opdruk-houding), met één bal. Je rolt de bal met één hand naar je partner, terwijl de andere hand en je voeten blijven staan. Daarna een paar keer opdrukken met beide handen op de bal.',
 'Schouders en romp stabiel maken: dat beschermt de schouder bij het slaan en het duiken.',
 ['A rolt de bal met de rechterhand naar B, de linkerhand blijft op de grond.',
  'B rolt de bal met de linkerhand terug naar A.',
  'A rolt opnieuw, nu met de andere hand, naar B.',
  'B rolt terug; na 10 ballen doen allebei 5 keer opdrukken met de handen op de bal.'],
 ['Heupen laag en recht, niet draaien als je een hand optilt.', 'Rustig ademen, niet de adem inhouden.'],
 'Moeilijker: voeten dichter bij elkaar of één been optillen. Makkelijker: op de knieën steunen.',
 _s, [(280, 445), (280, 512), (280, 445), (280, 512), (280, 445)], mn=10, need=2))

# ------------------------------------------------------------ 436 stuit en pass
_s = [['A', Y, (280, 420)], ['B', Y, (280, 560), (280, 560), (285, 560), (320, 560)]]
E(ex(436, 'Stuit en pass', 'wu', ['warming', 'service'], A,
 'Tweetallen met één bal op ongeveer vijf meter. A gooit de bal hoog naar B. B laat de bal één keer stuiten, zorgt dat hij achter de bal staat en speelt hem onderarms terug naar A. Na 10 ballen wisselen.',
 'Rustig de passhouding en het voetenwerk opwarmen: na de stuit heb je tijd om goed achter de bal te komen.',
 ['A gooit de bal hoog naar B.',
  'B laat hem één keer stuiten en speelt hem onderarms terug naar A.',
  'A gooit opnieuw, nu iets naar rechts van B.',
  'B schuift, laat de bal stuiten en speelt hem terug naar A.'],
 ['Stilstaan voor je speelt, de armen wijzen naar A.', 'Speel de bal na de stuit, niet tijdens het lopen.'],
 'Moeilijker: geen stuit meer, of B speelt bovenhands. Makkelijker: A gooit onderhands en recht op B.',
 _s, [(280, 428), (280, 532), (280, 428), (325, 535), (280, 428)], mn=10, need=2))

# ------------------------------------------------------------ 437 achterover doorspelen in drietal
_s = [['A', Y, (160, 470)], ['B', SV, (280, 470)], ['C', Y, (400, 470)]]
E(ex(437, 'Achterover doorspelen in een drietal', 'wu', ['warming', 'inspelen'], V,
 'Drietallen op een rij met één bal: A en C aan de uiteinden, B in het midden met het gezicht naar A. A speelt de bal naar B, B speelt hem achterover over zijn hoofd door naar C. C speelt terug naar B, die zich intussen heeft omgedraaid, en B speelt weer achterover naar A. Na 10 ballen wisselt B.',
 'Bovenhands inspelen met de achterwaartse set: rug hol, handen boven het hoofd en de bal recht doorspelen.',
 ['A speelt de bal bovenhands naar B.',
  'B speelt de bal achterover over zijn hoofd door naar C.',
  'C speelt de bal terug naar B, die zich heeft omgedraaid.',
  'B speelt de bal weer achterover door naar A.'],
 ['B: de bal boven het voorhoofd raken en met de heupen naar voren duwen.', 'A en C: hoog en recht op B spelen.'],
 'Moeilijker: B draait niet om maar speelt om en om naar voren en achterover. Makkelijker: B vangt en gooit achterover.',
 _s, _bh(_s, ['A', 'B', 'C', 'B'], (160, 462)), mn=10, need=3))

# ------------------------------------------------------------ 438 mattenbal
_s = [['M1', W, (125, 500)], ['M2', W, (435, 500)],
      ['A', Y, (180, 520), (180, 520), (200, 520), (200, 520)], ['B', Y, (280, 440), (285, 430), (285, 430), (285, 430)],
      ['C', Y, (380, 560), (390, 540), (420, 505), (420, 505)],
      ['D', OPP, (230, 500), (240, 480), (300, 520), (430, 465), (430, 465), (330, 530), (230, 500)], ['E', OPP, (330, 470), (330, 470), (340, 480), (340, 480)],
      ['F', OPP, (390, 450), (385, 450), (380, 455), (380, 455)]]
E(ex(438, 'Mattenbal', 'wu', ['warming', 'transitie'], A,
 'Twee teams van drie (geel en rood) op de eigen veldhelft, over de breedte gespeeld. Aan elke zijlijn ligt een mat. Je gooit de bal naar elkaar en mag met de bal in de hand niet lopen. Een team scoort als een speler de bal vangt terwijl hij op de mat van de tegenpartij staat. Met meer spelers: twee teams van vier of vijf op het hele veld.',
 'Vrij lopen, overzicht houden en snel omschakelen van aanvallen naar verdedigen: een warm begin met veel bewegen.',
 ['A gooit de bal naar B, die zich heeft vrijgelopen.',
  'B gooit de bal met een stuit langs de rode spelers door naar C.',
  'C staat op de mat aan de rechter zijlijn met de bal in de handen: punt voor geel.',
  'D brengt de bal weer in vanaf de eigen mat en het spel gaat verder.'],
 ['Na het gooien meteen weer vrijlopen.', 'Verdedigen is in de baan van de bal staan, niet de bal uit de handen slaan.'],
 'Moeilijker: alleen bovenhands gooien, zoals een set. Makkelijker: drie stappen met de bal zijn toegestaan.',
 _s, [(180, 512), (285, 422), (420, 497), (420, 497), (430, 457)], mn=10, need=6))

# ------------------------------------------------------------ 439 lijnenloop met opgooien
_s = [['A', Y, (200, 630), (200, 440), (200, 630), (200, 360)], ['B', Y, (360, 630), (360, 440), (360, 630), (360, 360)]]
E(ex(439, 'Lijnenloop met opgooien', 'wu', ['warming'], A,
 'Iedereen heeft een eigen bal en staat op de achterlijn. Je loopt naar de 3-meterlijn, gooit daar de bal op en vangt hem bovenhands boven je voorhoofd, en loopt terug. Daarna naar het net en terug. Elke ronde een andere loopvorm: joggen, zijwaarts, achteruit terug, sprint.',
 'Hartslag omhoog met korte sprintjes en draaien, en meteen balcontact met de handen in de vorm van een set.',
 ['A loopt met de bal naar de 3-meterlijn, gooit hem op en vangt hem boven het voorhoofd.',
  'A brengt de bal terug naar de achterlijn en gooit hem daar opnieuw op.',
  'A brengt de bal naar het net, springt en vangt hem zo hoog mogelijk.',
  'A loopt achteruit terug; de volgende ronde met een andere loopvorm.'],
 ['Vang de bal in de vorm van een set: duimen en wijsvingers maken een driehoek.', 'Rem af voor je de bal opgooit.'],
 'Moeilijker: de bal bovenhands opspelen in plaats van vangen. Makkelijker: alleen tot de 3-meterlijn.',
 _s, _bh(_s, ['A', 'A', 'A', 'A'], (200, 348), dy=-12), mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B'] * 7, dx=0, dy=-12)

# ------------------------------------------------------------ 440 achtje met hooghouden
_s = [['PN1', W, (190, 500)], ['PN2', W, (370, 500)],
      ['A', Y, (280, 500), (190, 430), (280, 500), (370, 570)], ['B', Y, (280, 640), (280, 640), (280, 640), (280, 640)]]
E(ex(440, 'Achtje lopen met hooghouden', 'wu', ['warming', 'service'], A,
 'Twee pionnen op de eigen veldhelft, ongeveer zes meter uit elkaar. Je loopt een acht om de pionnen en houdt intussen de bal hoog voor jezelf, onderarms of bovenhands. Valt de bal, dan begin je opnieuw bij het midden. De volgende wacht op de achterlijn.',
 'Lopen en tegelijk de bal onder controle houden: kijken, kleine passen en zachte handen.',
 ['A speelt de bal onderarms hoog voor zichzelf en loopt om de linker pion.',
  'A speelt de bal steeds net boven zijn hoofd en komt terug in het midden.',
  'A loopt om de rechter pion en speelt de bal intussen bovenhands.',
  'Na twee keer de acht vangt A de bal; B start.'],
 ['Speel de bal niet te ver voor je uit: kleine, hoge balletjes.', 'Kijk tussen de aanrakingen door even naar de pion.'],
 'Moeilijker: om en om boven- en onderhands, of de acht met een wedstrijd tegen de klok. Makkelijker: wandelen.',
 _s, _bh(_s, ['A', 'A', 'A', 'A'], (370, 556), dy=-14), mn=10, need=2))

# ------------------------------------------------------------ 441 tikkertje met hooghouden
_s = [['TK', BL, (280, 600), (225, 500), (205, 485), (205, 505)], ['A', Y, (150, 470), (170, 470), (175, 465), (250, 430)],
      ['B', Y, (380, 420), (400, 450), (410, 480), (400, 520)], ['C', Y, (400, 590), (420, 560), (430, 520), (420, 600)]]
E(ex(441, 'Tikkertje met hooghouden', 'wu', ['warming'], A,
 'Speel op de eigen veldhelft. De tikker (oranje) houdt de bal bovenhands of onderarms hoog voor zichzelf en mag alleen tikken terwijl de bal in de lucht is. Valt de bal, dan moet hij hem eerst weer oppakken. Wie getikt wordt, krijgt de bal en is de nieuwe tikker.',
 'Veel lopen en wegdraaien, terwijl de tikker leert bewegen en tegelijk de bal onder controle te houden.',
 ['De tikker (TK) speelt de bal hoog voor zichzelf en loopt naar A.',
  'Terwijl de bal in de lucht is, tikt TK speler A aan en speelt de bal opnieuw op.',
  'TK gooit de bal naar A: A is nu de tikker.',
  'A speelt de bal hoog voor zichzelf en gaat achter de anderen aan.'],
 ['Tikker: kleine, hoge balletjes, dan kun je blijven lopen.', 'Lopers: blijf binnen de lijnen van de veldhelft.'],
 'Moeilijker: alleen bovenhands. Makkelijker: de tikker mag de bal ook vangen en dan drie stappen lopen.',
 _s, [(280, 586), (225, 486), (205, 471), (250, 416), (275, 390)], mn=10, need=4))

# ------------------------------------------------------------ 442 hesjesroof
E(ex(442, 'Hesjesroof', 'wu', ['warming'], A,
 'Iedereen stopt een hesje achter in de broekband, zodat het half uithangt. Op de eigen veldhelft probeer je zoveel mogelijk hesjes van anderen te pakken en tegelijk je eigen hesje te beschermen. Zonder bal. Wie zijn hesje kwijt is, doet 5 squats bij de zijlijn en speelt dan verder met een hesje uit de stapel naast het veld.',
 'Veel richtingveranderingen, laag wegdraaien en om je heen kijken: snel warm en met veel plezier.',
 ['Iedereen loopt rond op de eigen veldhelft, met het eigen hesje achterin.',
  'Je draait weg als iemand achter je komt en pakt zelf hesjes van anderen.',
  'Wie zijn hesje kwijt is, doet 5 squats bij de zijlijn en doet daarna weer mee.',
  'Na 90 seconden: wie heeft de meeste hesjes? Nog een ronde.'],
 ['Niet vasthouden of duwen: alleen het hesje pakken.', 'Hoofd omhoog en om je heen kijken.'],
 'Moeilijker: alleen zijwaarts of achteruit bewegen. Makkelijker: speel met twee teams die alleen elkaars hesjes pakken.',
 [['A', Y, (180, 450), (230, 480), (260, 470), (210, 520)], ['B', Y, (300, 420), (260, 460), (300, 500), (330, 450)],
  ['C', Y, (390, 520), (350, 560), (310, 590), (380, 600)], ['D', Y, (220, 600), (180, 560), (125, 500), (250, 600)]],
 NB4, mn=10, need=4))

# ------------------------------------------------------------ 443 kleurensignaal met eigen bal
_s = [['A', Y, (180, 450), (240, 520), (300, 470), (250, 420)], ['B', Y, (380, 580), (330, 540), (390, 500), (390, 500)]]
E(ex(443, 'Kleurensignaal met eigen bal', 'wu', ['warming', 'inspelen'], A,
 'Iedereen heeft een eigen bal en loopt kriskras over de eigen veldhelft. De trainer roept een kleur en iedereen doet meteen de opdracht die erbij hoort: groen = onderarms hooghouden, oranje = bovenhands hooghouden, rood = de bal laten stuiten, vangen en diep zakken, wissel = je bal naar een ander gooien.',
 'Lopen, kijken en reageren met de bal: aandacht en balcontrole tegelijk.',
 ['Bij "groen" speelt iedereen de bal onderarms hoog voor zichzelf en loopt door.',
  'Bij "oranje" speelt iedereen bovenhands en loopt een andere kant op.',
  'Bij "rood" laat iedereen de bal stuiten, vangt hem en zakt diep door de knieën.',
  'Bij "wissel" gooit A zijn bal naar B en speelt verder met de bal die hij krijgt.'],
 ['Kijk om je heen, zodat je niemand raakt.', 'Snel omschakelen: wie het laatst reageert, doet 3 squats.'],
 'Moeilijker: de trainer laat een kaart zien in plaats van te roepen. Makkelijker: alleen groen en oranje.',
 _s, [(180, 436), (240, 506), (300, 484), (250, 406), (385, 488)], mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B', 'B', 'B', 'B', 'A', 'B', 'B'], dx=0, dy=-14)

# ------------------------------------------------------------ 444 nummer-sprint om de bal
_s = [['TR', TR, (280, 640)],
      ['G1', Y, (150, 460), (255, 500), (190, 495), (140, 495)], ['G2', Y, (150, 570)],
      ['R1', OPP, (410, 460), (315, 500), (225, 505), (175, 505)], ['R2', OPP, (410, 570)]]
E(ex(444, 'Nummer-sprint om de bal', 'wu', ['warming'], A,
 'Twee teams (geel en rood) staan op de eigen veldhelft, elk op een zijlijn, tegenover elkaar. Iedereen heeft een nummer; elk nummer zit in beide teams. De trainer roept een nummer en rolt de bal naar het midden. De twee spelers met dat nummer sprinten naar de bal. Wie hem pakt, probeert terug te komen op de eigen zijlijn zonder getikt te worden.',
 'Explosief starten en snel kiezen: aanvallen (de bal pakken) of verdedigen (tikken).',
 ['De trainer roept een nummer en rolt de bal naar het midden.',
  'G1 is er het eerst en brengt de bal sprintend terug naar zijn zijlijn.',
  'R1 draait om en probeert G1 te tikken voordat hij de zijlijn haalt.',
  'G1 haalt de zijlijn: een punt voor geel. G1 gooit de bal terug naar de trainer.'],
 ['Start laag, met je gewicht op de voorvoeten.', 'Soms is wachten slimmer: laat de ander de bal pakken en tik hem dan.'],
 'Moeilijker: de trainer roept een som (2 plus 1). Makkelijker: de spelers starten zittend of liggend voor nog meer plezier.',
 _s, [(280, 632), (282, 500), (190, 487), (140, 487), (280, 632)], mn=10, need=4))

# ------------------------------------------------------------ 445 over-onder-estafette
_s = [['A', Y, (220, 420), (220, 420), (220, 420), (220, 470)], ['B', Y, (220, 470), (220, 470), (220, 470), (220, 520)],
      ['C', Y, (220, 520), (220, 520), (220, 520), (255, 445), (220, 370), (255, 445), (220, 520)],  # omweg naast de rij
      ['D', OPP, (340, 420), (340, 420), (340, 420), (340, 470)], ['F', OPP, (340, 470), (340, 470), (340, 470), (340, 520)],
      ['G', OPP, (340, 520), (340, 520), (340, 520), (375, 445), (340, 370), (375, 445), (340, 520)]]
E(ex(445, 'Over-onder-estafette', 'wu', ['warming'], A,
 'Twee teams (geel en rood) staan elk in een rij achter elkaar op de eigen veldhelft, met een bal per team. De voorste geeft de bal boven het hoofd naar achteren, de volgende tussen de benen door, enzovoort. De achterste sprint met de bal naar voren en gaat vooraan staan. Klaar als de eerste speler weer vooraan staat.',
 'Draaien, bukken en sprinten: rug, heupen en benen tegelijk warm, in een wedstrijdje.',
 ['A brengt de bal boven het hoofd naar achteren, naar B.',
  'B brengt de bal tussen de benen door naar C.',
  'C brengt de bal sprintend naast de rij langs naar voren; de anderen schuiven een plek op.',
  'C gaat vooraan staan en brengt de bal weer boven het hoofd naar achteren; het team dat het eerst weer in de beginvolgorde staat, wint.'],
 ['Draai mee met je romp bij het doorgeven, niet alleen met de armen.', 'Een gevallen bal: eerst oprapen, dan verder.'],
 'Moeilijker: om en om links en rechts langs het lichaam doorgeven. Makkelijker: alleen boven het hoofd.',
 _s, [(220, 410), (220, 460), (220, 510), (255, 435), (220, 360)], mn=10, need=6))
_eb4(NIEUW_R4E[-1], ['D', 'F', 'G', 'G', 'G', 'D', 'D'], dx=0, dy=-10)

# ------------------------------------------------------------ 446 uitvalspas met bal
_s = [['A', Y, (200, 630), (200, 560), (200, 470), (200, 375)], ['B', Y, (360, 630), (360, 560), (360, 470), (360, 375)]]
E(ex(446, 'Uitvalspas met de bal', 'wu', ['warming', 'aanval'], A,
 'Iedereen heeft een eigen bal en staat op de achterlijn. Je wandelt met grote uitvalspassen naar het net en draait bij elke pas de bal met gestrekte armen naar de kant van het voorste been. Bij het net gooi je de bal op en vang je hem in een sprong zo hoog mogelijk. Rustig terugwandelen.',
 'Heupen, benen en romp mobiel maken en tegelijk de strekking boven het hoofd voorbereiden voor slaan en blokkeren.',
 ['A stapt uit met links en brengt de bal met gestrekte armen naar links.',
  'A stapt uit met rechts en brengt de bal naar rechts; de achterste knie raakt bijna de grond.',
  'A brengt de bal bij de volgende pas hoog boven het hoofd en strekt de romp.',
  'Bij het net gooit A de bal op en vangt hem in een sprong zo hoog mogelijk.'],
 ['Voorste knie boven de enkel, niet ervoorbij.', 'Draai vanuit de borst, de heupen blijven recht.'],
 'Moeilijker: achteruit uitstappen. Makkelijker: kleinere passen zonder draai.',
 _s, [(185, 625), (225, 555), (200, 450), (200, 355), (200, 340)], mn=10, need=2))
_eb4(NIEUW_R4E[-1], ['B'] * 7, dx=0, dy=-12)

# ------------------------------------------------------------ 447 tik de lijn
E(ex(447, 'Tik de lijn: bovenhands met terugloop', 'wu', ['warming', 'verdediging'], V,
 'Tweetallen met één bal over het net, ieder vlak bij het net. Wie de bal over het net speelt, loopt meteen achteruit naar de eigen 3-meterlijn, tikt die met een hand aan en komt terug naar het net. Speel de bal dus hoog genoeg, zodat je partner tijd heeft. Hoeveel ballen haal je in een minuut?',
 'Bovenhands inspelen gecombineerd met snel achteruit en weer naar voren: het voetenwerk van de netspeler na de aanval.',
 ['A speelt de bal bovenhands over het net naar B en loopt achteruit naar de 3-meterlijn.',
  'B speelt de bal hoog over het net terug naar A, die op tijd terug is, en tikt zelf zijn 3-meterlijn.',
  'A speelt opnieuw over het net naar B, die terug is bij het net.',
  'Zo gaat het door: wie speelt, tikt de lijn. B speelt de volgende bal terug naar A.'],
 ['Hoog spelen geeft je partner tijd.', 'Achteruit met kleine passen, de ogen blijven op de bal.'],
 'Moeilijker: onderarms spelen of ook de zijlijn tikken. Makkelijker: alleen om de andere bal teruglopen.',
 [['A', Y, (250, 385), (250, 440), (250, 395), (250, 440)], ['B', OPP, (250, 300), (250, 300), (250, 240), (250, 300)]],
 [(250, 377), (250, 292), (250, 387), (250, 292), (250, 432)], mn=10, need=2))

# ------------------------------------------------------------ 448 hoog of laag
E(ex(448, 'Hoog of laag: vangen in sprong of in de knieën', 'wu', ['warming', 'verdediging'], A,
 'De trainer staat bij het net met een bal, de spelers in een rij op vijf meter afstand. De trainer gooit de bal hoog of laag. Een hoge bal vang je in een sprong boven je hoofd, een lage bal vang je diep door de knieën vlak boven de grond. Daarna gooi je de bal terug. Na 6 ballen is de volgende aan de beurt.',
 'Reageren op de bal en wisselen tussen springen en diep zakken, zoals in een wedstrijd.',
 ['De trainer gooit de bal hoog; A springt en vangt hem boven zijn hoofd.',
  'A gooit de bal terug naar de trainer.',
  'De trainer gooit laag en schuin; A zakt diep en vangt de bal vlak boven de grond.',
  'A gooit de bal terug; na 6 ballen is B aan de beurt.'],
 ['Zacht landen na de sprong, op twee voeten.', 'Bij de lage bal: uitstappen en door de knieën, niet vooroverbuigen.'],
 'Moeilijker: de bal onderarms of bovenhands terugspelen in plaats van gooien. Makkelijker: de trainer zegt vooraf "hoog" of "laag".',
 [['TR', TR, (280, 380)], ['A', Y, (280, 520), (280, 515), (285, 520), (330, 545)], ['B', Y, (280, 620)]],
 [(280, 388), (280, 500), (280, 388), (335, 565), (280, 388)], mn=10, need=3))

# ------------------------------------------------------------ 449 vierhoek rond de trainer
E(ex(449, 'Vierhoek rond de trainer', 'wu', ['warming', 'inspelen'], A,
 'Vier pionnen in een vierkant van ongeveer zes bij zes meter op de eigen veldhelft, de trainer in het midden met een bal. Drie spelers staan bij een pion; één hoek is vrij. De trainer gooit de bal naar een speler, die speelt hem bovenhands terug en sprint naar de vrije hoek. Zo is er steeds een andere hoek vrij.',
 'Spelen, kijken en meteen bewegen: wie speelt, moet weten waar de vrije hoek is.',
 ['De trainer gooit de bal naar A.',
  'A speelt de bal bovenhands terug naar de trainer en sprint naar de vrije hoek linksachter.',
  'De trainer gooit de bal naar B.',
  'B speelt de bal terug naar de trainer en sprint naar de hoek die A net vrijmaakte.'],
 ['Kijk voor je speelt al even naar de vrije hoek.', 'Na de sprint stilstaan en klaar voor de volgende bal.'],
 'Moeilijker: onderarms spelen, of de trainer gooit soms naar wie net sprint. Makkelijker: wandelen naar de vrije hoek.',
 [['PN1', W, (180, 410)], ['PN2', W, (380, 410)], ['PN3', W, (380, 610)], ['PN4', W, (180, 610)], ['TR', TR, (280, 510)],
  ['A', Y, (180, 425), (180, 425), (180, 540), (180, 595), (180, 595), (180, 595), (180, 595)],
  ['B', Y, (380, 425), (380, 425), (380, 425), (380, 425), (300, 425), (195, 425), (195, 425)], ['C', Y, (380, 595)]],
 [(280, 502), (182, 417), (280, 502), (380, 417), (280, 502)], mn=10, need=4))

# ------------------------------------------------------------ 450 twee ballen in de kring
_s = [['A', Y, (280, 405)], ['B', Y, (354, 447)], ['C', Y, (354, 533)], ['D', Y, (280, 575)], ['F', Y, (206, 533)], ['G', Y, (206, 447)]]
E(ex(450, 'Twee ballen in de kring', 'wu', ['warming', 'inspelen'], V,
 'Zes spelers in een kring met twee ballen, die op tegenover elkaar liggende plekken beginnen. Beide ballen gaan dezelfde kant op en worden steeds over één speler heen gespeeld. De ballen mogen elkaar niet inhalen. Wie de bal speelt, kijkt ook al waar de andere bal is.',
 'Inspelen met veel balcontact en tempo, en overzicht houden met twee ballen tegelijk.',
 ['A speelt de bal bovenhands naar C, over B heen.',
  'C speelt de bal door naar F.',
  'F speelt de bal door naar A.',
  'A speelt de bal weer naar C; de tweede bal begint bij D en gaat net zo rond.'],
 ['Roep de naam van wie de bal krijgt.', 'Speel hoog, zodat iedereen tijd heeft.'],
 'Moeilijker: onderarms, of een derde bal erbij. Makkelijker: één bal en naar de buurman spelen.',
 _s, _bh(_s, ['A', 'C', 'F', 'A'], (354, 525)), mn=10, need=6))
_eb4(NIEUW_R4E[-1], ['D', 'G', 'B', 'D', 'G', 'D', 'D'], dx=0, dy=-12)

# ------------------------------------------------------------ 451 bal over de netrand
_s = [['A', Y, (180, 365), (250, 365), (320, 365), (390, 365)], ['B', OPP, (180, 315), (250, 315), (320, 315), (390, 315)]]
E(ex(451, 'Bal over de netrand doorgeven', 'wu', ['warming', 'blok'], V,
 'Tweetallen tegenover elkaar aan het net, ieder aan een kant, met één bal. Je springt tegelijk, en boven de netrand brengt de een de bal naar de ander, die hem in de lucht overneemt. Na de landing schuif je met een blokpas twee meter op. Zo ga je langs het hele net en met een kruispas terug.',
 'Samen springen op hetzelfde moment, de handen boven de netrand en met een blokpas verplaatsen: een warming-up voor het blok.',
 ['A en B springen samen; boven de netrand brengt A de bal over het net naar B.',
  'Ze landen, schuiven twee meter op en in de volgende sprong brengt B de bal over het net naar A.',
  'Weer twee meter verder: A brengt de bal in de sprong naar B.',
  'Bij de paal draaien ze om en gaat de bal met een kruispas terug naar de andere kant.'],
 ['Handen boven de netrand, niet ervoor of in het net.', 'Kijk naar elkaar om tegelijk af te zetten.'],
 'Moeilijker: met een kruispas in plaats van een blokpas. Makkelijker: zonder bal, alleen de handen tegen elkaar boven het net.',
 _s, [(180, 352), (250, 328), (320, 352), (390, 328), (380, 352)], mn=10, need=2))

# ------------------------------------------------------------ 452 samen dragen zonder handen
_s = [['A', Y, (255, 620), (255, 520), (255, 420), (255, 560)], ['B', Y, (305, 620), (305, 520), (305, 420), (305, 560)]]
E(ex(452, 'Samen dragen zonder handen', 'wu', ['warming'], A,
 'Tweetallen met één bal. Het tweetal klemt de bal tussen elkaar in, zonder handen, en loopt zo van de achterlijn naar het net en terug. Elke ronde een andere manier: schouder tegen schouder, rug tegen rug, voorhoofd tegen voorhoofd. Valt de bal, dan begin je opnieuw op de achterlijn.',
 'Samenwerken, praten en een gelijk tempo vinden, met een lach bij de start van de training.',
 ['Het tweetal brengt de bal schouder tegen schouder zijwaarts naar voren.',
  'Het tweetal brengt de bal verder naar het net zonder hem te laten vallen.',
  'Bij het net draaien ze rug tegen rug en het tweetal brengt de bal terug.',
  'Wie het eerst terug is op de achterlijn, wint; daarna de volgende manier.'],
 ['Praat over het tempo: "stap, stap".', 'Kleine passen gaan sneller dan grote.'],
 'Moeilijker: met twee ballen tegelijk, of drietallen met twee ballen. Makkelijker: met de handen op de rug, maar wandelend.',
 _s, [(280, 615), (280, 515), (280, 415), (280, 555), (280, 555)], mn=10, need=2))

# ------------------------------------------------------------ 453 aanloop en sla uit de hand
E(ex(453, 'Aanloop en sla uit de hand', 'wu', ['warming', 'aanval'], V,
 'B staat op een box bij het net (positie 3 of 4) en houdt de bal met gestrekte arm boven de netrand. A neemt een rustige aanloop en slaat de bal uit de hand van B over het net. C haalt de bal op aan de overkant en gooit hem terug. Na 5 slagen wisselt iedereen van taak.',
 'De slagbeweging opwarmen met een stilliggende bal: aanloop, afzet en het raakpunt boven het net, zonder dat de timing van een set al nodig is.',
 ['B houdt de bal met gestrekte arm boven de netrand; A start de aanloop.',
  'A zet af en slaat de bal uit de hand van B over het net.',
  'C haalt de bal op aan de overkant en gooit hem terug naar B.',
  'A haalt de volgende aanloop vanaf de 3-meterlijn; na 5 slagen wisselen.'],
 ['Eerst rustig: zachte slag met een goede polsbeweging, daarna harder.', 'B: houd de bal stevig vast en laat hem pas los bij de slag.'],
 'Moeilijker: B houdt de bal steeds op een andere plek. Makkelijker: zonder sprong, uit stand slaan.',
 [['BX', W, (300, 375)], ['B', SV, (300, 368)], ['A', Y, (200, 520), (250, 440), (285, 390), (230, 450)], ['C', OPP, (300, 215), (300, 215), (300, 215), (300, 215)]],
 [(300, 355), (300, 355), (300, 228), (300, 355), (300, 355)], mn=10, need=3))

# ------------------------------------------------------------ 454 snelle handen
_s = [['A', Y, (280, 430)], ['B', Y, (280, 520), (250, 470), (280, 520), (310, 475)]]
E(ex(454, 'Snelle handen: vang de vallende bal', 'wu', ['warming', 'verdediging'], A,
 'Tweetallen met twee ballen. A houdt in elke hand een bal op schouderhoogte, met gestrekte armen opzij. B staat in de klaarhouding op twee meter. A laat zonder waarschuwing één bal vallen; B moet hem vangen voordat hij een tweede keer stuit. Na 10 ballen wisselen.',
 'Reactie en een snelle eerste stap, laag naar de bal: precies wat je nodig hebt bij een tip of een blokuitval.',
 ['A laat de bal in zijn linkerhand vallen; B schiet naar voren en vangt hem na hoogstens één stuit.',
  'B gooit de bal terug naar A en zakt weer in de klaarhouding.',
  'A laat nu de bal in zijn rechterhand vallen; B vangt hem.',
  'B geeft de bal terug aan A en zakt weer in de klaarhouding; na 10 ballen wisselen ze.'],
 ['B: laag staan, op de voorvoeten, en kijk naar de handen.', 'A: houd de armen stil, geen hint geven.'],
 'Moeilijker: verder weg staan of de bal moet gevangen worden zonder stuit. Makkelijker: A zegt "nu".',
 _s, [(255, 430), (252, 462), (255, 432), (255, 432), (255, 430)], mn=10, need=2))
NIEUW_R4E[-1]['eb'] = [[[285, 430], [285, 430], [285, 430], [310, 468, 1], [310, 468], [285, 430, 1], [285, 430]]]  # tweede bal: valt op t3 naar B
