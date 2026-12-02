# 02-12-2026: 3 oefeningen uit de nieuwsbrief van yoursportplanner ("Nieuwe volleybaloefeningen gemaakt door trainers"),
# eigen woorden. Wordt ingelezen door senioren-bron.py (na extra-0112.py), zelfde ex(...)-formaat.
NIEUW_0212 = []
E = NIEUW_0212.append

# ------------------------------------------------------------ 614 verdedigen op 6 met dropbal (positie I en VI)
E(ex(614, 'Verdedigen in het middenveld, dan de dropbal', 'tech', ['verdediging'], V,
 'Tweetallen met een mand van 10 ballen. De aanvaller staat aan de overkant vlak bij het net in het midden, de verdediger op positie 6 '
 '(het middenveld) in het eigen veld. Eerst alleen verdedigen, daarna komt er na elke verdediging een dropbal bij: een korte bal vlak achter het net.',
 'Verdedigen vanuit het middenveld en daarna snel naar voren voor een korte bal, en weer terug naar je plek: lezen, starten en herstellen.',
 ['De aanvaller slaat (of gooit) de bal op de verdediger in het middenveld.',
  'De verdediger speelt de bal hoog terug naar de aanvaller, die hem pakt.',
  'Meteen daarna geeft de aanvaller een dropbal vlak achter het net; de verdediger sprint naar voren.',
  'De verdediger speelt een hoge tussentoets terug over het net en loopt achteruit terug naar het middenveld. Dan volgt de volgende aanval. Na 10 ballen wisselen aanvaller en verdediger van kant.'],
 ['Sta laag en stil op het moment dat de aanvaller de bal raakt; pas daarna starten.', 'Na de tussentoets eerst terug naar je plek, niet blijven kijken naar je bal.'],
 'Opbouw in stappen: 1) 10 ballen alleen toegooien en verdedigen (zonder dropbal), 2) slaan met na elke verdediging een dropbal (zoals hierboven), '
 '3) de aanvaller kiest zelf wanneer hij ineens een dropbal geeft in plaats van een slag; na een hoge tussentoets ga je snel weer naar achteren, '
 '4) hetzelfde vanaf positie 1 en positie 5, met de aanvaller schuin tegenover je (diagonaal). Doel: 8 van de 10 ballen goed terug.',
 [['A', OPP, *[(280, 300)] * 7],
  ['V', Y, (280, 568), (280, 560), (280, 556), (298, 402), (300, 405), (288, 490), (280, 568)]],
 [(280, 296), (280, 552), (280, 298), (298, 396), (280, 296), (280, 296)], need=2))

# ------------------------------------------------------------ 615 aanval en verdediging op II en IV vanaf de plint
E(ex(615, 'Verdedigen tegen de plint: speel de bal in drie keer terug', 'spel', ['verdediging', 'transitie'], V,
 'Kort gezegd: een aanvaller op de plint slaat, de drie verdedigers spelen de bal in drie keer terug naar de plint. Vangt de plint-speler de bal, dan is het een punt. '
 'Opstelling: aan de overkant staan twee aanvallers op een plint (of stevige box) vlak achter het net: AV4 op positie 4 en AV2 op positie 2, ieder met een paar ballen. '
 'In het eigen veld staan drie verdedigers: V5 linksachter, V6 middenachter en V1 rechtsachter. De overige spelers wachten naast het veld.',
 'Verdedigen tegen een aanval in de lijn of diagonaal, en daarna de bal met drie gecontroleerde balcontacten terugbrengen.',
 ['AV4 slaat vanaf de plint over het net; hier schuin (diagonaal) naar V5. Hij mag ook in de lijn slaan, recht naar V1.',
  'Balcontact 1: V5 verdedigt de bal hoog naar het midden van het veld, naar V6.',
  'Balcontact 2: V6 speelt de bal bovenhands door naar V1.',
  'Balcontact 3: V1 speelt de bal over het net naar AV2 op de andere plint. Vangt AV2 hem zonder van de plint te stappen, dan krijgen de verdedigers een punt. Daarna schuiven de verdedigers één plek door (5 naar 6, 6 naar 1, 1 naar 5) en slaat AV2 de volgende bal. Na acht aanvallen gaat er een andere speler op de plint.'],
 ['Kijk naar de schouder en de arm van de aanvaller: slaat hij in de lijn of schuin?', 'Elke bal hoog en naar het midden, zodat de volgende speler tijd heeft.', 'Niet meer dan drie balcontacten: de derde bal gaat altijd naar de plint.'],
 'Makkelijker: de plint-speler gooit in plaats van slaat, of de bal mag naar beide plinten. Moeilijker: de plint-speler beslist pas tijdens de slag of hij in de lijn of schuin slaat, of de derde bal moet een echte aanval zijn die de plint-speler vangt. '
 'Wedstrijd: welk groepje verdedigers haalt in acht aanvallen de meeste punten?',
 [['BX1', W, (395, 300)], ['BX2', W, (165, 300)],
  ['AV4', OPP, (395, 300)], ['AV2', OPP, (165, 300)],
  ['V5', Y, (165, 578), (165, 568), (170, 565), (170, 570)],
  ['V6', Y, (280, 588), (280, 560), (280, 450), (280, 455)],
  ['V1', Y, (395, 578), (395, 565), (395, 505), (395, 478)]],
 [(395, 296), (165, 562), (280, 444), (395, 472), (165, 296)], need=5))

# ------------------------------------------------------------ 616 warming-up 2 tegen 2: recht en schuin over het net
E(ex(616, 'Recht en schuin over het net met vier', 'wu', ['warming'], A,
 'Vier spelers en één bal, twee aan elke kant van het net: één links en één rechts, net achter de 3-meterlijn (of dichter bij het net als het nog niet lukt). '
 'De bal begint links in het eigen veld. Spreek vooraf af welke techniek je gebruikt: onderhands of bovenhands.',
 'Balcontrole: de bal nauwkeurig over het net plaatsen, zowel recht als schuin, en in het ritme blijven bewegen.',
 ['A (links) speelt de bal recht over het net naar C, die tegenover hem staat.',
  'C speelt de bal schuin over het net naar B (rechts in het eigen veld).',
  'B speelt de bal recht over het net naar D.',
  'D speelt de bal schuin terug naar A. Zo loopt de bal als een zandloper rond: recht, schuin, recht, schuin. Na elke bal beweeg je mee en sta je weer klaar voor de volgende.'],
 ['Tel hardop: wie haalt als eerste 10 zonder fout?', 'Draai je voeten en schouders naar de speler waar je de bal naartoe speelt.'],
 'Eerst alleen onderhands, daarna alleen bovenhands. Moeilijker: verplicht een tussenbal voor jezelf (aannemen, opzetten, terugspelen), '
 'of wissel na je bal van plek met je teamgenoot zodat iedereen de kruisende looplijn mee loopt. Wedstrijd: welk viertal haalt als eerste 15 ballen achter elkaar?',
 [['A', Y, (175, 455), (175, 458), (178, 455), (175, 455)], ['B', Y, (385, 455), (385, 455), (385, 450), (385, 455)],
  ['C', OPP, (175, 225), (175, 228), (175, 225), (175, 225)], ['D', OPP, (385, 225), (385, 225), (385, 225), (385, 228)]],
 [(175, 450), (175, 230), (385, 450), (385, 230), (175, 450)], need=4))

for _d in NIEUW_0212:
    _d['vast'] = True   # geen automatisch doordraaien: iedereen houdt zijn eigen plek
