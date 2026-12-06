"""Nur für private Testkopie: ersetzt das eingebaute eliteatk.js (und optional eart/elite-Dateien) in /tmp/eliteatk/g.html."""
import sys
G = '/tmp/eliteatk/g.html'; s = open(G, encoding='utf8').read()
m = open('/home/claude/dev/ev2/c30/eliteatk.js', encoding='utf8').read()
a = s.index('/* ===== ELITEATK (06.12.)'); e = s.find('/* ===== /ELITEATK ===== */', a)
if e < 0: e = s.index('})();\n', s.index('/* ===== /ELITEATK', a) if '/ELITEATK' in s[a:] else s.rindex('window.EATK_LIB', a) ) 
else: e += len('/* ===== /ELITEATK ===== */')
s = s[:a] + m.strip() + s[e:]
open(G, 'w', encoding='utf8').write(s); print('qpatch ok')
