"""Erzeugt ev2/c30/chain_cards_data.js und chain_cards_art.js aus /tmp/chainweaver/kern.json (Soulforger Rework V2, Phase 2).
Text-Vorlagen: je Karte werden die 4 Varianten (N/U/F/FU) Zeile fuer Zeile verglichen; Zahlen, die sich unterscheiden, werden zu Slots {0},{1}...
Zeilen mit nicht-numerischen Unterschieden (Gift-Varianten, Masterwork) stehen als Array je Variante."""
import json, re, sys
d = json.load(open('/tmp/chainweaver/kern.json'))
VAR = ['N', 'U', 'F', 'FU']
tok = lambda s: re.findall(r"\d+|[A-Za-z']+|[^\dA-Za-z']+", s)
out, arts, listing, miss = [], {}, [], []
for e in d:
    if e['group'] in ('passive', 'action', 'basic'): continue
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
    cost = [e['cost']] + [e['costV'][v] for v in ['U', 'F', 'FU']]
    # Gift-Variante je Variante
    gv = []
    for k in range(4):
        tx = ' '.join(T[k])
        gv.append('T' if 'Tempered' in tx else ('FU' if ('Foil' in tx and 'upgraded' in tx) else 'F' if 'Foil' in tx else 'U' if 'upgraded' in tx else 'N'))
    rec = {'key': e['key'], 'name': e['name'], 'rarity': {'basic': 'common'}.get(e['group'], e['group']), 'basic': e['group'] == 'basic', 'type': e['type'], 'cost': cost,
           'target': e['target'], 'lines': lines, 'slots': slots, 'gv': gv}
    out.append(rec)
    a = re.sub(r"^<svg[^>]*>|</svg>$", '', e['art'] or '')
    if not a:   # Platzhalter: eindeutig je Karte (Farbe + Knotenmuster aus Hash), bis der Grafiker liefert
        import hashlib; hh = int(hashlib.md5(e['key'].encode()).hexdigest(), 16); hue = hh % 360; n = 3 + hh // 360 % 4
        pts = ''.join('<circle cx="%d" cy="%d" r="4" fill="hsl(%d,70%%,70%%)" stroke="#0a0614" stroke-width="1.5"/>' % (27 + 15 * __import__('math').cos(k * 6.283 / n + hh % 7), 27 + 15 * __import__('math').sin(k * 6.283 / n + hh % 7), (hue + k * 40) % 360) for k in range(n))
        a = '<circle cx="27" cy="27" r="24" fill="#1a0f26" stroke="#0a0614" stroke-width="2"/><circle cx="27" cy="27" r="22" fill="hsl(%d,45%%,28%%)"/>%s<path d="M13 40 Q27 14 41 40" fill="none" stroke="#5ff0e0" stroke-width="2"/>' % (hue, pts)
        miss.append(e['key'])
    arts[e['key']] = a
    listing.append(e['key'] + ' ' + str(cost) + ' ' + e['target'] + '\n   ' + '\n   '.join(l if isinstance(l, str) else str(l) for l in lines) + '\n   slots=' + json.dumps(slots) + ' gv=' + ''.join(g[0] for g in gv))
if len(sys.argv) > 1 and sys.argv[1] == 'list': print('\n'.join(listing)); sys.exit()
open('/home/claude/dev/ev2/c30/chain_cards_data.js', 'w').write('/* GENERIERT von tools/sf_cards_gen.py aus kern.json (14.12.). Nicht von Hand aendern. */\nconst CWD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open('/home/claude/dev/ev2/c30/chain_cards_art.js', 'w').write('/* GENERIERT von tools/sf_cards_gen.py (Kartenbilder Soulbinder-Basis + Soulforger). */\nconst CWD_ART = ' + json.dumps(arts, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'Karten,', len(miss), 'Platzhalterbilder')
