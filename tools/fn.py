#!/usr/bin/env python3
"""Token-sparend: zeigt nur das, was man braucht, aus der 3-MB-HTML.
  python3 tools/fn.py def  NAME   -> Definition(en) einer Funktion/Variable mit Zeilennummern
  python3 tools/fn.py uses NAME   -> alle Stellen (Zeile: gekürzter Text), max. 60
  python3 tools/fn.py card KEY    -> Karteneintrag (key:{...}) bzw. CARDS-Eintrag
  python3 tools/fn.py lines A B   -> Zeilen A..B (max. 200)
Datei: $GAME, sonst /home/claude/src/game.html (Build von dev), sonst into-the-abyss.html."""
import os, re, sys
_C = [os.environ.get('GAME', ''), '/home/claude/src/game.html', os.path.join(os.path.dirname(__file__), '..', 'into-the-abyss.html')]
P = next((c for c in _C if c and os.path.exists(c)), _C[-1])
L = open(P, encoding='utf8').read().split('\n')
def block(i, maxl=160):
    depth, out, started = 0, [], False
    for j in range(i, min(len(L), i + maxl)):
        line = L[j]; out.append(f'{j+1}: {line[:220]}')
        depth += line.count('{') - line.count('}'); started |= '{' in line
        if started and depth <= 0: break
    return out
cmd, arg = sys.argv[1], sys.argv[2]
if cmd == 'def':
    pat = re.compile(r'(function\s+%s\b|\b(?:const|let|var)\s+%s\b|\b%s\s*=\s*(?:async\s*)?(?:function|\())' % ((re.escape(arg),) * 3))
    hits = [i for i, l in enumerate(L) if pat.search(l)]
    for i in hits[:5]: print('\n'.join(block(i))); print('---')
    if not hits: print('nicht gefunden')
elif cmd == 'uses':
    n = 0
    for i, l in enumerate(L):
        k = l.find(arg)
        if k >= 0:
            print(f'{i+1}: {l[max(0,k-70):k+110].strip()}'); n += 1
            if n >= 60: print('… (mehr, Suche eingrenzen)'); break
elif cmd == 'card':
    pat = re.compile(r'(^|[\s{,])%s\s*:\s*\{' % re.escape(arg))
    hits = [i for i, l in enumerate(L) if pat.search(l)]
    for i in hits[:4]: print('\n'.join(block(i, 40))); print('---')
    if not hits: print('nicht gefunden')
elif cmd == 'lines':
    a, b = int(arg), int(sys.argv[3]); b = min(b, a + 199)
    for j in range(a - 1, b): print(f'{j+1}: {L[j][:300]}')
