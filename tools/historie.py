#!/usr/bin/env python3
"""Maakt historie-data.js (Clubhistorie) uit de eindstanden-PDF's van de Nevobo.

Bron: https://www.nevobo.nl/kenniscentrum/nationale-en-regionale-competitie/ (tabblad Regio Oost, kopje Eindstanden;
voor de tweede divisie en hoger het kopje Eindstanden bij Nationaal). Elk jaar in mei na het seizoen opnieuw doen:
  1. zet de PDF's in een map met de naam <seizoen>-<soort>.pdf, bijv. 2526-sen.pdf, 2526-j1.pdf, 2526-c2.pdf, 2526-nat.pdf
     (sen = senioren, nat = nationaal, j1/j2 = jeugd 1e/2e helft, c1/c2 = mini's 1e/2e helft);
  2. python3 tools/historie.py <map>          (pdftotext uit poppler-utils nodig)
Het script stopt als een regel met Woudenberg niet goed gelezen is, zodat er nooit stil een team ontbreekt.
De PDF's van 2021-2022 t/m 2025-2026 staan in de projectmap (competitiehistorie/pdf).
"""
import glob, json, os, re, subprocess, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TEAM = r'(?:DS|HS|M[A-D]|J[A-D]|X[A-D]|N\d)\s\d+'
RIJ = re.compile(r'(?:^|(?<=\s))(\d{1,2})\s+(\S(?:(?!\s{3,}).)*?\s' + TEAM + r')\s+(\d{1,2})\s+(-?\d{1,3})(?:\s+(K|P|H|D|BM|Dis)(?=\s|$))?')
KOP = re.compile(r'klasse|divisie|niveau|poule', re.I)
# klasse-niveau voor de ladder: hoger getal = hoger niveau
NIVEAU = [('Tweede divisie', 7), ('Derde divisie', 6), ('Promotieklasse', 5), ('Topklasse', 6), ('Hoofdklasse', 5),
          ('1e klasse', 4), ('2e klasse', 3), ('3e klasse', 2), ('4e klasse', 1)]
# fouten in de PDF's zelf. 2022-2023, mini's 1e helft: de stand van Niveau 2 is per ongeluk nog een keer
# (half) geplakt onder "Niveau 4 1e klasse A".
FOUT_IN_PDF = {('2223-c1', 'CMV Vallei Niveau 4 1e klasse A Eerste helft', 'N2 2')}


def poules(pdf):
    tekst = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True, check=True).stdout
    uit, kolom = [], {}
    for regel in tekst.replace('\f', '\n').split('\n'):
        rijen = list(RIJ.finditer(regel))
        if rijen:
            for m in rijen:
                p = kolom.get(0 if m.start(1) < 25 else 1)
                if p is not None:
                    naam = re.sub(r'^\d (?=\D)', '', re.sub(r'\s+', ' ', m[2]))
                    p['r'].append([int(m[1]), naam, int(m[3]), int(m[4]), m[5] or ''])
        elif KOP.search(regel) and not re.search(r'eindstand', regel, re.I):
            delen = [(m.start(), re.sub(r'\s+', ' ', m[0])) for m in re.finditer(r'\S+(?:\s{1,2}\S+)*', regel)]
            links = len(delen) > 1 or delen[0][0] < 45
            if links:
                kolom = {}
            for i, (_, naam) in enumerate(delen[:2]):
                kolom[i if links else 1] = p = {'n': naam, 'r': []}
                uit.append(p)
    return tekst, uit


def klasse(kop):
    k = re.sub(r'\s*(Eerste|Tweede|1e|2e) helft$', '', kop, flags=re.I)
    k = re.sub(r'^(Dames|Heren|(Meisjes|Meiden|Jongens) [A-D]|[A-D] Jeugd|CMV \w+ Niveau \d)\s+', '', k)
    k = re.sub(r'klasse', 'klasse', k, flags=re.I)
    return k


def main(map_):
    uit = []
    for pdf in sorted(glob.glob(os.path.join(map_, '[0-9]*-*.pdf'))):
        sleutel = os.path.basename(pdf)[:-4]
        jaar, soort = sleutel.split('-')
        tekst, lijst = poules(pdf)
        gevonden = 0
        for p in lijst:
            for i, r in enumerate(p['r']):
                if 'woudenberg' not in r[1].lower():
                    continue
                gevonden += 1
                team = re.search(TEAM + '$', r[1])[0]
                if (sleutel, p['n'], team) in FOUT_IN_PDF:
                    continue
                if [x[0] for x in p['r']] != list(range(1, len(p['r']) + 1)):
                    sys.exit(f'{sleutel}: stand van {p["n"]} is niet compleet gelezen')
                k = klasse(p['n'])
                uit.append({'s': f'20{jaar[:2]}-20{jaar[2:]}', 'h': int(soort[1]) if soort[0] in 'jc' else 0, 't': team, 'k': k,
                            'l': 0 if team[0] == 'N' else next((n for x, n in NIVEAU if k.startswith(x)), 0), 'i': i,
                            'r': [x[1:] for x in p['r']]})
        if gevonden != len(re.findall('woudenberg', tekst, re.I)):
            sys.exit(f'{sleutel}: {gevonden} regels met Woudenberg gelezen, maar er staan er meer in de PDF')
        print(sleutel, gevonden)
    volg = ['DS', 'HS', 'MA', 'JA', 'MB', 'JB', 'MC', 'JC', 'N6', 'N5', 'N4', 'N3', 'N2']
    uit.sort(key=lambda x: (-int(x['s'][:4]), volg.index(x['t'].split()[0]), int(x['t'].split()[1]), -x['h']))
    zonder = [x['s'] + ' ' + x['t'] + ' ' + x['k'] for x in uit if not x['l'] and x['t'][0] != 'N']
    if zonder:
        sys.exit('onbekende klasse: ' + ', '.join(zonder))
    with open(os.path.join(ROOT, 'historie-data.js'), 'w', encoding='utf8') as f:
        f.write('// historie-data.js – eindstanden van VV Woudenberg, gemaakt door tools/historie.py uit de PDF\'s van de Nevobo. Niet met de hand wijzigen.\n'
                '// s seizoen, h helft (0 = hele seizoen), t team, k klasse, l niveau voor de ladder, i plek van Woudenberg (vanaf 0),\n'
                '// r stand: [team, gespeeld, punten, status] met K kampioen, P promoveert, H handhaving, D degradatie, BM buiten mededinging, Dis dispensatie\n'
                'window.VVWHIST=[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in uit) + '\n];\n')
    print(len(uit), 'eindstanden')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
