"""22.12.: Erzeugt ev2/c30/kontur_fix.js: Tabelle, welche Umrisslinie nach welcher Schattenflaeche noch einmal gezogen wird (Karten, Event-Bilder, Hintergruende).
Ablauf: bauen -> python3 tests/kontur_t.py je WAS (OUTF) -> python3 tools/kontur_fix.py karten.json events.json hg.json -> bauen. Aenderte sich ein Bild, greift die Pruefsumme und der Eintrag ruht."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); SKIP = {'interest'}
def main():
    T = {}
    for f in sys.argv[1:]:
        for k, r in json.load(open(f))['res'].items():
            L = sorted({(x['j'] - x['i'], x['h']) for x in r if x.get('shade') and x['i'] >= 0})
            if L and k not in SKIP: T[k] = [list(t) for t in L]
    js = open(os.path.join(D, '..', 'ev2', 'c30', 'kontur_fix.tpl.js')).read().replace('/*TAB*/{}', json.dumps(T, separators=(',', ':')).replace('"', "'"))
    open(os.path.join(D, '..', 'ev2', 'c30', 'kontur_fix.js'), 'w').write(js); print(len(T), 'Bilder,', sum(map(len, T.values())), 'Linien')
main()
