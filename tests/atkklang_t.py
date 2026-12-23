#!/usr/bin/env python3
"""Statisch: jeder Klang 'atk:<name>', den ein Modul in ev2/ abspielt, muss im Baukasten (atk2.py, const K) stehen, sonst ertoent stumm der Ersatzklang 'holy'."""
import glob, re, sys
BEKANNT = {'blood'}   # elite_fn_cast.js: gab es nie, spielt 'holy' (gemeldet 23.12.)
R = __file__.rsplit('/tests/', 1)[0] + '/ev2/'; kit = set(re.findall(r'(?m)^        (\w+): *\(\) =>', open(R + 'atk2.py').read())); bad = []
for f in sorted(glob.glob(R + 'c30/**/*.js', recursive=True)):
    if f.endswith('sndmix.js'): continue
    for m in re.finditer(r"""['"`]atk:(\w+)['"`]""", open(f).read()):
        if m.group(1) not in kit | BEKANNT: bad.append((f[len(R):], m.group(1)))
for b in sorted(set(bad)): print('FAIL', *b)
print('OK' if not bad else 'FEHLT', len(kit), 'Klaenge'); sys.exit(bool(bad))
