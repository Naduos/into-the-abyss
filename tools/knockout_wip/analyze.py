#!/usr/bin/env python3
"""Vergleicht Sonden-Laeufe (probe.js): Original vs. neu (kein Stil / OFF / DEF). Schreibt Ergebnis nach stdout (kurz) und Details nach /tmp/kow/analyze_detail.txt"""
import json, re, sys
D = '/tmp/kow/'
old, none, off, de = [json.load(open(D + f)) for f in ('p_old.json', 'p_new_none.json', 'p_new_off.json', 'p_new_def.json')]
for X in (none, off, de):                                  # Stil-Symbole sind Anzeige (Unremovable), keine Wirkung der Karte
    for V in X.values():
        for o in V.values():
            for q in ('koStyOff', 'koStyDef'): o['d'].pop(q, None)
NOFLAT = {'ko_transfer', 'ko_fff', 'ko_mighty', 'ko_tricked', 'ko_lastresort'}
FURYRE = re.compile(r'Gain\s+(\d+)\s+Fury(\s*\.)')
def strip_fury(t): return re.sub(r'\s+', ' ', FURYRE.sub('', t)).strip()
def plus1(t): return FURYRE.sub(lambda m: f'Gain {int(m.group(1)) + 1} Fury' + m.group(2), t)
fails, ok, det = [], 0, []
def chk(name, cond, info=''):
    global ok
    if cond: ok += 1
    else: fails.append(name); det.append(f'FAIL {name} {info}')
for k, V in old.items():
    for v, o in V.items():
        n0, n1, n2 = none.get(k, {}).get(v), off.get(k, {}).get(v), de.get(k, {}).get(v)
        tag = f'{k}/{v}'
        if k == 'ko_gloves': continue                       # Sonderfall, eigener Test
        # ohne Stil: unveraendert
        chk('none ' + tag, n0 and n0['d'] == o['d'] and n0['text'] == o['text'] and n0['cost'] == o['cost'], f"{o['d']} | {n0 and n0['d']} | {o['text']} | {n0 and n0['text']}")
        # OFF: Fury +1 (nur flache), sonst identisch
        exp = dict(o['d']); fury = exp.get('fury', 0)
        if k not in NOFLAT and fury > 0: exp['fury'] = fury + 1
        et = plus1(o['text']) if (k not in NOFLAT and fury > 0) else o['text']
        chk('off d ' + tag, n1 and n1['d'] == exp and n1['cost'] == o['cost'], f"exp {exp} got {n1 and n1['d']}")
        chk('off text ' + tag, n1 and n1['text'] == et, f"exp '{et}' got '{n1 and n1['text']}'")
        # DEF: Fury aus Karte weg; Guard -> Fury; Rest identisch
        exp = dict(o['d']); fury_old = exp.pop('fury', 0); g = exp.get('guard', 0)
        if g > 0: exp['fury'] = g
        chk('def d ' + tag, n2 and n2['d'] == exp and n2['cost'] == o['cost'], f"exp {exp} got {n2 and n2['d']}")
        if k in ('ko_mighty', 'ko_fff', 'ko_transfer', 'ko_lastresort'): continue          # Sondertexte, eigener Test
        chk('def text ' + tag, n2 and n2['text'] == (strip_fury(o['text']) or n2['text']), f"exp '{strip_fury(o['text'])}' got '{n2 and n2['text']}'")
print('OK', ok, 'FAIL', len(fails)); open(D + 'analyze_detail.txt', 'w').write('\n'.join(det))
for f in fails[:30]: print(f)
