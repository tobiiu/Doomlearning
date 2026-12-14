"""JMdict (EDRDG, CC BY-SA 4.0) in eine kompakte Nachschlage-Tabelle umwandeln.

Aufruf: python generator/jmdict_bauen.py generator/daten/JMdict.gz generator/daten/jmdict.json.gz

Ergebnis:
  {"e": [[kanji[], lesungen[], rang, deutsch[], englisch[], ent_seq], ...],
   "i": {"Schreibung oder Lesung": [eintrag-nr, ...]}}
rang: 1-48 = Häufigkeitsgruppe nfXX (je 500 Wörter, 1 = am häufigsten),
      20 = als häufig markiert ohne nf-Angabe, 50 = selten markiert, 70 = ohne Angabe.
"""
import gzip
import json
import sys
import xml.etree.ElementTree as ET

LANG = '{http://www.w3.org/XML/1998/namespace}lang'


def rang(pri):
    nf = [int(p[2:]) for p in pri if p.startswith('nf')]
    if nf:
        return min(nf)
    if any(p in ('news1', 'ichi1', 'spec1', 'spec2', 'gai1') for p in pri):
        return 20
    if pri:
        return 50
    return 70


def main(quelle, ziel):
    eintraege, index = [], {}
    with gzip.open(quelle, 'rb') as f:
        for _, el in ET.iterparse(f, events=('end',)):
            if el.tag != 'entry':
                continue
            kanji = [k.findtext('keb') for k in el.findall('k_ele')]
            lesung = [r.findtext('reb') for r in el.findall('r_ele')]
            pri = [p.text for p in el.iter() if p.tag in ('ke_pri', 're_pri') and p.text]
            de, en = [], []
            for sense in el.findall('sense'):
                for g in sense.findall('gloss'):
                    sprache = g.get(LANG, 'eng')
                    if sprache == 'ger' and len(de) < 6 and g.text:
                        de.append(g.text)
                    elif sprache == 'eng' and len(en) < 4 and g.text:
                        en.append(g.text)
            nr = len(eintraege)
            eintraege.append([kanji, lesung, rang(pri), de, en, int(el.findtext('ent_seq'))])
            for key in set(kanji + lesung):
                index.setdefault(key, []).append(nr)
            el.clear()
    with gzip.open(ziel, 'wt', encoding='utf-8') as f:
        json.dump({'e': eintraege, 'i': index}, f, ensure_ascii=False, separators=(',', ':'))
    mit_de = sum(1 for e in eintraege if e[3])
    print(f'{len(eintraege)} Einträge, davon {mit_de} mit deutscher Bedeutung -> {ziel}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
