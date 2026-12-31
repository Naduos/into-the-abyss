#!/usr/bin/env python3
"""Skin-Schau (Artefakt): je Subklasse das Original und die 3 Skins, Bewegungen per Knopf, dazu jede Karte im echten Kampf mit dem gewaehlten Skin.
usage: GAME=/tmp/x/g.html python3 tools/skin_schau.py <zielordner>   (Ablauf: docs/projekt/skins.md)
Kampfbuehne = Kartenschau (tools/anim_viewer.py), dazu kommen skins.js (ev2/c30/hero_skins/*.js) und tools/skin_schau/bridge2.js. Neue Skins erscheinen von selbst, sobald ihre Datei HERO_SKINS fuellt.
NUR=templar,gladiator nimmt nur diese Dateien (halbfertige bleiben so draussen). SKINS=<ordner> liest die Skindateien von dort (Stand sichern, waehrend jemand zeichnet).
AUS=elemental_s1,elemental_s2 laesst abgelehnte Skins weg; fuer jede fehlende Art zeigt die Schau ein Feld "wird neu gezeichnet"."""
import glob, os, subprocess, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'skin_schau')); import bogen
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H = R + '/tools/skin_schau/'; Z = os.path.abspath(sys.argv[1]); os.makedirs(Z, exist_ok=True)
rd = lambda f: open(f, encoding='utf-8').read()
def wr(f, s): open(os.path.join(Z, f), 'w', encoding='utf-8').write(s)
subprocess.run([sys.executable, R + '/tools/anim_viewer.py', Z], check=True, stdout=subprocess.DEVNULL)
nur = [x for x in os.environ.get('NUR', '').split(',') if x]; F = [f for f in sorted(glob.glob(os.environ.get('SKINS', R + '/ev2/c30/hero_skins') + '/*.js')) if not nur or os.path.basename(f)[:-3] in nur]
for f in F: subprocess.run(['node', '--check', f], check=True)
AUS = ["for(const k in HERO_SKINS) HERO_SKINS[k] = HERO_SKINS[k].filter(s => !%s.includes(s.key));" % os.environ.get('AUS', '').split(',')]
wr('skins.js', '\n'.join([rd(f) for f in F] + AUS))
# Figuren fuer die vier Kacheln: Kern, Vorlagen der fertigen Subklassen, Skins. Eigene kleine Datei, damit die Kacheln sofort da sind
D = R + '/ev2/c30/hero_rev/'; S = [os.path.basename(f)[:-3] for f in F]; HR = ['core']
for q in S: HR += [x for x in bogen.DEPS.get(q, []) + [q] + (['druid_b'] if q == 'druid' else []) if x not in HR]
wr('figs.js', '\n'.join([rd(D + q + '.js') for q in HR] + [rd(f) for f in F] + AUS + bogen.atk_js(S)))   # dazu die Angriffe aus hero_atk als Bewegungen ohne Kampf
t = rd(Z + '/game.html'); a = '<script src="bridge.js"></script>'; assert t.count(a) == 1
wr('game.html', t.replace(a, '<script src="skins.js"></script>' + a + '<script src="bridge2.js"></script>')); wr('bridge2.js', rd(H + 'bridge2.js'))
wr('index.html', rd(H + 'index.html').replace('/*STAND*/', time.strftime('%d.%m.%Y, %H:%M')))
print(len(os.listdir(Z)), 'Dateien', sum(os.path.getsize(os.path.join(Z, f)) for f in os.listdir(Z)) // 1024, 'KB, Skins:', ', '.join(S) or 'keine')
