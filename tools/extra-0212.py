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
E(ex(615, 'Aanvallen vanaf de plint op 2 en 4', 'spel', ['verdediging', 'transitie'], V,
 'Aan de overkant staan twee spelers op een verhoging (plint of stevige box) vlak achter het net, één op positie 4 en één op positie 2, ieder met een paar ballen. '
 'In het eigen veld staan drie verdedigers op positie 1, 6 en 5. De overige spelers wachten naast het veld.',
 'Verdedigen tegen een aanval in de lijn of diagonaal, en de verdedigde bal in drie balcontacten gecontroleerd terugbrengen.',
 ['Een speler op de plint slaat de bal in de lijn of diagonaal; hier van positie 4 schuin naar positie 5.',
  'De verdediger speelt de bal hoog naar het midden van het veld.',
  'Een teamgenoot speelt de tweede bal door naar de derde speler.',
  'Die speelt de bal over het net naar een speler op de plint. Vangt die hem, dan is het een punt (de aanval is de eerste aanraking, dus dit is de vierde). Na elke aanval draaien de verdedigers een plek door; na acht aanvallen komt er een andere speler op de plint.'],
 ['Kijk naar de schouder en de arm van de aanvaller: in de lijn of diagonaal?', 'Elke bal hoog naar het midden, zodat de volgende speler tijd heeft.'],
 'Makkelijker: de speler op de plint gooit in plaats van slaat. Moeilijker: de plint-speler roept pas tijdens de aanloop of hij in de lijn of diagonaal slaat, of de derde bal moet een echte aanval zijn. '
 'Wedstrijd: welk drietal haalt in acht aanvallen de meeste punten?',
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
