"""Erzeugt ev2/c30/sforge_cards_data.js und sforge_cards_art.js aus /tmp/soulforger/kern.json (Soulforger Rework V2, Phase 2).
Text-Vorlagen: je Karte werden die 4 Varianten (N/U/F/FU) Zeile fuer Zeile verglichen; Zahlen, die sich unterscheiden, werden zu Slots {0},{1}...
Zeilen mit nicht-numerischen Unterschieden (Gift-Varianten, Masterwork) stehen als Array je Variante."""
import json, re, sys
d = json.load(open('/tmp/soulforger/kern.json'))
VAR = ['N', 'U', 'F', 'FU']
tok = lambda s: re.findall(r"\d+|[A-Za-z']+|[^\dA-Za-z']+", s)
out, arts, listing = [], {}, []
for e in d:
    if e['group'] == 'passive': continue
    T = [e['text'][v].split('\n') for v in VAR]
    n = max(len(t) for t in T)
    for t in T: t += [''] * (n - len(t))
    slots, lines = [], []
    for i in range(n):
        vs = [T[k][i] for k in range(4)]
        if len(set(vs)) == 1: lines.append(vs[0]); continue
        tk = [tok(v) for v in vs]
        if all(vs) and len({len(t) for t in tk}) == 1 and all(all(tk[0][j] == tk[k][j] or (tk[0][j].isdigit() and tk[k][j].isdigit()) for j in range(len(tk[0]))) for k in range(4)):
            o = []
            for j in range(len(tk[0])):
                if tk[0][j].isdigit() and len({t[j] for t in tk}) > 1:
                    o.append('{%d}' % len(slots)); slots.append([int(t[j]) for t in tk])
                else: o.append(tk[0][j])
            lines.append(''.join(o))
        else: lines.append(vs)
    if e['key'] == 'sf_undyingforge':   # Text zu lang fuer die Karte: gekuerzt, gleicher Sinn (14.12.)
        lines = [['Until the end of the fight: each round, prepare %s Tailored Gift for the hero Soulforge protects: Defensive if In Danger, otherwise Offensive.' % x for x in ('a', 'a', 'a Foil', 'a Foil')], 'Vanish']
    cost = [e['cost']] + [e['costV'][v] for v in ['U', 'F', 'FU']]
    # Gift-Variante je Variante
    gv = []
    for k in range(4):
        tx = ' '.join(T[k])
        gv.append('T' if 'Tempered' in tx else ('FU' if ('Foil' in tx and 'upgraded' in tx) else 'F' if 'Foil' in tx else 'U' if 'upgraded' in tx else 'N'))
    rec = {'key': e['key'], 'name': e['name'], 'rarity': {'basic': 'common'}.get(e['group'], e['group']), 'basic': e['group'] == 'basic', 'type': e['type'], 'cost': cost,
           'target': e['target'], 'lines': lines, 'slots': slots, 'gv': gv}
    out.append(rec)
    arts[e['key']] = re.sub(r"^<svg[^>]*>|</svg>$", '', e['art'])
    listing.append(e['key'] + ' ' + str(cost) + ' ' + e['target'] + '\n   ' + '\n   '.join(l if isinstance(l, str) else str(l) for l in lines) + '\n   slots=' + json.dumps(slots) + ' gv=' + ''.join(g[0] for g in gv))
if len(sys.argv) > 1 and sys.argv[1] == 'list': print('\n'.join(listing)); sys.exit()
open('/home/claude/dev/ev2/c30/sforge_cards_data.js', 'w').write('/* GENERIERT von tools/sf_cards_gen.py aus kern.json (14.12.). Nicht von Hand aendern. */\nconst SFD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open('/home/claude/dev/ev2/c30/sforge_cards_art.js', 'w').write('/* GENERIERT von tools/sf_cards_gen.py (Kartenbilder Soulbinder-Basis + Soulforger). */\nconst SFD_ART = ' + json.dumps(arts, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'Karten')
