#!/usr/bin/env python3
"""Kartenschau (Artefakt): baut aus der fertigen Spieldatei eine Seite, auf der man jede Karte jeder Klasse mit ihrer echten Animation ausspielen kann.
usage: GAME=/tmp/x/g.html python3 tools/anim_viewer.py <zielordner>   -> index.html, game.html, g0.js ... ; alle Dateien zusammen als Artefakt veroeffentlichen
Klassen, Subklassen, Karten, Seltenheiten und Bilder kommen zur Laufzeit aus SPECS, CARDS und CARD_ART: Neues erscheint von selbst, nur neu bauen und veroeffentlichen (docs/projekt/kartenschau.md).
Von Hand noetig nur in bridge.js: FORMS + FORM (neue Helden mit Formen) und NEED (Karten, die ohne Vorbedingung nichts tun). Test: tests/kartenschau_t.py
Quellen: tools/anim_viewer/ (index.html = Auswahl, bridge.js = spielt im Spiel aus, shim.js = kein Netz und kein Spielstand, view.css)"""
import os, re, sys, time
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'anim_viewer'); Z = sys.argv[1]; os.makedirs(Z, exist_ok=True)
rd = lambda f: open(os.path.join(H, f), encoding='utf-8').read()
s = open(os.environ.get('GAME', '/home/claude/src/game.html'), encoding='utf-8').read()
out, i, n = [], 0, 0; J = []
for f in os.listdir(Z):
    if re.fullmatch(r'g\d+\.js', f): os.remove(os.path.join(Z, f))
while True:      # wie der Browser: <script> bis zum ersten </script>
    a = re.compile(r'<(script|style)\b[^>]*>').search(s, i)
    if not a: out.append(s[i:]); break
    z = s.index(f'</{a[1]}>', a.end()); out.append(s[i:a.start()])
    if a[1] == 'style': out.append(s[a.start():z + 8])
    elif 'src=' not in a[0]: J.append(s[a.end():z]); out.append(f'\0{len(J) - 1}\0')
    i = z + len(a[1]) + 3
t = ''.join(out); tot = sum(map(len, J)); sm = 0
for k, j in enumerate(J):
    open(os.path.join(Z, f'g{k}.js'), 'w', encoding='utf-8').write(j); sm += len(j)
    t = t.replace(f'\0{k}\0', f"<script src=\"g{k}.js\"></script><script>parent.postMessage({{kv:1,t:'load',p:{round(100 * sm / tot)}}},'*')</script>")
assert t.count('<head>') == 1 and '</body>' in t
t = t.replace('<head>', '<head>\n<script>' + rd('shim.js') + '</script>'); p = t.rindex('</body>'); t = t[:p] + '<style>' + rd('view.css') + '</style>\n<script src="bridge.js"></script>\n' + t[p:]
open(os.path.join(Z, 'game.html'), 'w', encoding='utf-8').write(t); open(os.path.join(Z, 'bridge.js'), 'w', encoding='utf-8').write(rd('bridge.js')); open(os.path.join(Z, 'index.html'), 'w', encoding='utf-8').write(rd('index.html').replace('/*STAND*/', time.strftime('%d.%m.%Y, %H:%M')))
for f in sorted(os.listdir(Z)): print(f, os.path.getsize(os.path.join(Z, f)))
