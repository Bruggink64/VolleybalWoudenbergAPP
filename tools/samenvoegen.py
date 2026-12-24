# 24-12-2026 (keuze Yannick): 25 dubbele oefeningen samengevoegd. Wordt aan het eind van senioren-bron.py uitgevoerd (exec).
# WEG: verdwenen id -> id van de blijver. De lijst komt als window.SENWEG in senioren.js te staan, zodat bewaarde trainingen
# en gedeelde links met een oud id de blijver openen (senioren-app.js). Geef een verdwenen id nooit aan een nieuwe oefening.
WEG = {'n415': 'n358', 'n714': 'n217', 'n715': 'n215', 'n717': 'n354', 'n708': 'n175', 'n492': 'n317', 'n31': 'n487', 'n400': 'n504',
       'n713': 'n213', 'n532': 'n33', 'n704': 'n345', 'n509': 'n414', 's16': 'n29', 'n20': 'n154', 's12': 'n514', 'n68': 'n191',
       'n95': 'n55', 'n435': 'n612', 'n475': 'n342', 's17': 'n21', 'n207': 'n135', 'n709': 'n351', 'n25': 'n480', 'n716': 'n357', 'n216': 'n362'}

# Wat de blijver overneemt: 'opzet', 'variatie' = tekst erachter; 'aandacht' = extra punten; '=veld' = nieuwe tekst.
MEE = {
 'n358': {'opzet': 'Met meer tweetallen starten ze om de beurt bij dezelfde paal.'},
 'n217': {'aandacht': ['Kijk eerst of er niemand in de baan van je bal loopt, en serveer dan pas.'],
          'variatie': 'Ook moeilijker: je mag niet twee keer achter elkaar dezelfde zone raken, of alleen de diepe zones tellen.'},
 'n215': {'=doel': 'Eén techniek in vier korte rondes. In elke ronde let de passer op één ding, dat maakt het eenvoudig.',
          '=aandacht': ['Ronde 1: zoek eerst de goede plek, recht achter de bal.',
                        'Ronde 2: je onderarmen liggen klaar voordat de bal over het net komt.',
                        'Ronde 3: sta breed en laag, met je gewicht op de voorvoeten.',
                        'Ronde 4: kom bij het passen iets omhoog uit je benen en stuur de bal met beide armen naar de spelverdeler.'],
          'variatie': 'Laat de spelers het aandachtspunt van de ronde hardop herhalen.'},
 'n354': {'variatie': 'Met een derde speler: die staat als blokkeerder aan de overkant.'},
 'n175': {'variatie': 'Ook moeilijker: de trainer noemt het doel pas als de pass klaar is.'},
 'n317': {'variatie': 'Nog moeilijker: alleen rally\'s waarin een geblokte bal is opgevangen leveren een punt op.'},
 'n487': {'variatie': 'Voor een hoger niveau: wint een team de break met een blokpunt, dan telt het grote punt dubbel.'},
 'n504': {'aandacht': ['Blokker: reik niet over het net, anders gaat de bal niet omhoog.'],
          'variatie': 'Oefen ook de andere kant: de box op hun positie 2, de blokker op 4 en de verdediger op 5.'},
 'n213': {'variatie': 'Andere start: de trainer lobt een korte of diepe service en mikt op de ruimte tussen twee passers.'},
 'n33': {'variatie': 'Moeilijker: er moeten twee verdedigingen in de rally zitten. Makkelijker: ook een goede blokaanraking telt als verdediging.'},
 'n345': {'variatie': 'Andere start: de trainer gooit een vrije bal, dus een makkelijke bal met een boog.'},
 'n414': {'aandacht': ['Sta stil op het moment van de slag en zwaai niet met je armen: het platform doet het werk.'],
          'variatie': 'Makkelijker: de trainer gooit de bal van dichtbij. Met twee spelers: de spelverdeler vangt de bal en gooit hem terug naar de trainer; wissel na tien ballen.'},
 'n29': {'variatie': 'Puntentelling: elke opgevangen bal die tot een score leidt, is een punt. Moeilijker: de trainer kaatst om en om zacht en hard terug.'},
 'n154': {'variatie': 'Makkelijker, met twee spelers: de trainer gooit de bal na het blok meteen naar de spelverdeler, zonder verdediger.'},
 'n514': {'variatie': 'Voor meer afwisseling mixt de trainer harde slagen, tikballen en lobs. Met vier spelers wacht er een tweede verdediger, die na elke bal inwisselt.'},
 'n191': {'aandacht': ['Kom vóór de bal en speel niet opzij van je lichaam.'], 'variatie': 'Moeilijker: de partner slaat de bal in plaats van te gooien.'},
 'n55': {'variatie': 'Moeilijker: op het fluitsignaal draait iedereen om en sprint de andere kant op.'},
 'n612': {'variatie': 'Extra slot: steun met je handen op de bal en druk om de beurt vijf keer op.'},
 'n342': {'variatie': 'Snelle vorm: één gelukte aanval per rotatie, hoe snel is het team rond? Met 11 of 12 spelers: zet drie blokkers aan de overkant.'},
 'n21': {'variatie': 'Leg aan beide kanten een mat neer: een smash op de mat is 2 punten.'},
 'n135': {'variatie': 'Voor een langere warming-up: speel zonder punten, tel de fouten per drietal en speel de gewone bal alleen bovenhands.'},
 'n351': {'variatie': 'Met vijf spelers: laat de aanvaller weg en speel met één serveerder; de spelverdeler vangt de pass en roept het cijfer.'},
 'n480': {'aandacht': ['De achterspelers nemen de vrije bal, niet de netspelers: die gaan van het net af voor hun aanloop.'],
          'variatie': 'Voor wie het nog leert: blijf eerst in één rotatie. Voor een hoger niveau: na de aanval gooit de trainer meteen een tweede bal.'},
 'n357': {'opzet': 'Speel vooraf een paar minuten in tweetallen in, onderhands en bovenhands.',
          'variatie': 'Ook moeilijker: de overkant mag ook door het midden aanvallen.'},
 'n362': {'variatie': 'Wedstrijdje: welk drietal komt het eerst aan het net met pass, set en smash als laatste drie ballen?'},
}
assert set(MEE) == set(WEG.values())
assert not set(WEG) & set(WEG.values())
for _i, _m in MEE.items():
    d = _byid(_i)
    for _k, _v in _m.items():
        if _k == 'aandacht': d['aandacht'] = d['aandacht'] + _v
        elif _k[0] == '=': d[_k[1:]] = _v
        else: d[_k] = d[_k].rstrip() + ' ' + _v
sen = [d for d in sen if d['id'] not in WEG]
