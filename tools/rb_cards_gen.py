"""Erzeugt ev2/c30/rune_cards_data.js und rune_cards_art.js aus /tmp/runebinder/kern.json (Runebinder Rework, 15.12.).
Text-Vorlagen: je Karte werden die 4 Varianten (N/U/F/FU) Zeile fuer Zeile verglichen; Zahlen, die sich unterscheiden, werden zu Slots {0},{1}...
Zeilen mit nicht-numerischen Unterschieden stehen als Array je Variante.
Bilder: Feld "art" der Karten/Gifts, "svg" der Begriffe (keywords.json), gem_art.json (falls vorhanden); fehlt ein Bild, entsteht ein Platzhalter (wird gemeldet).
Aufruf: python3 tools/rb_cards_gen.py [list]"""
import json, re, sys, os, hashlib
SRC = '/tmp/runebinder/'
d = json.load(open(SRC + 'kern.json'))
gifts = json.load(open(SRC + 'gifts.json'))
kws = json.load(open(SRC + 'keywords.json'))
VAR = ['N', 'U', 'F', 'FU']
tok = lambda s: re.findall(r"\d+|[A-Za-z']+|[^\dA-Za-z']+", s)
out, arts, listing, missing = [], {}, [], []

def placeholder(key, label=''):
    """Platzhalter: dunkle Scheibe, farbige Rune (Farbe/Form aus dem Schluessel), kein Bild des Grafikers."""
    h = int(hashlib.md5(key.encode()).hexdigest(), 16)
    hue = h % 360; col = 'hsl(%d,70%%,62%%)' % hue; col2 = 'hsl(%d,60%%,36%%)' % ((hue + 40) % 360)
    n = 3 + (h >> 8) % 4; pts = []
    import math
    for i in range(n * 2):
        r = 17 if i % 2 == 0 else 8 + (h >> (12 + i)) % 6
        a = math.pi * 2 * i / (n * 2) - math.pi / 2
        pts.append('%.1f %.1f' % (27 + r * math.cos(a), 27 + r * math.sin(a)))
    return ("<circle cx='27' cy='27' r='25' fill='#1a1030' stroke='#0a0614' stroke-width='2'/><path d='M%sZ' fill='%s' stroke='#0a0614' stroke-width='1.6' stroke-linejoin='round'/>"
            "<circle cx='27' cy='27' r='4.5' fill='%s' stroke='#0a0614' stroke-width='1.2'/>") % (' L'.join(pts), col, col2)

def inner(svg):
    return re.sub(r"^\s*<svg[^>]*>|</svg>\s*$", '', svg.strip())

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
    cost = [e['cost']] + [e['costV'][v] for v in ['U', 'F', 'FU']]
    rec = {'key': e['key'], 'name': e['name'], 'rarity': e['group'], 'type': e['type'], 'cost': cost, 'target': e['target'], 'lines': lines, 'slots': slots, 'build': e.get('build', ''), 'pick': (e.get('pick') or {}).get('mode', '')}
    out.append(rec)
    if e.get('art'): arts[e['key']] = inner(e['art'])
    else: arts[e['key']] = placeholder(e['key']); missing.append(e['key'])
    listing.append(e['key'] + ' ' + str(cost) + ' ' + e['target'] + '\n   ' + '\n   '.join(l if isinstance(l, str) else str(l) for l in lines) + '\n   slots=' + json.dumps(slots))
if len(sys.argv) > 1 and sys.argv[1] == 'list': print('\n'.join(listing)); sys.exit()

# Passiv-Icon (viewBox 40, Ring-Stil wie sfPassiveIcon)
pas = next(e for e in d if e['group'] == 'passive')
pas_svg = (pas.get('svg') or pas.get('art') or '').replace("xmlns='http://www.w3.org/2000/svg'",'')
if not pas_svg: missing.append('passive icon')
# Gifts
gift_out = []
for g in gifts:
    T = {v: g['text'][v].split('\n') for v in ['N', 'U', 'F', 'FU', 'T']}
    gift_out.append({'key': g['key'], 'name': g['name'], 'kind': g['giftKind'], 'type': g['type'], 'text': g['text'], 'art': inner(g['art']) if g.get('art') else placeholder(g['key'])})
    if not g.get('art'): missing.append(g['key'])
# Begriffssymbole
kw_out = {}
for k in kws:
    s = k.get('svg') or ''
    kw_out[k['term']] = {'svg': s, 'tip': k['tooltip'], 'col': k.get('color', ''), 'label': k.get('glossLabel', '')}
    if not s: missing.append('kw ' + k['term'])
# Gem-Bilder (Format offen: gem_art.json {key:{...}} wird roh durchgereicht)
gem_art = json.load(open(SRC + 'gem_art.json')) if os.path.exists(SRC + 'gem_art.json') else {}
if not gem_art: missing.append('gem art')

H = '/* GENERIERT von tools/rb_cards_gen.py aus /tmp/runebinder/kern.json (15.12.). Nicht von Hand aendern. */\n'
open('/home/claude/dev/ev2/c30/rune_cards_data.js', 'w').write(H + 'const RBD = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\nconst RBD_GIFTS = ' + json.dumps(gift_out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open('/home/claude/dev/ev2/c30/rune_cards_art.js', 'w').write(H + 'const RBD_ART = ' + json.dumps(arts, ensure_ascii=False, separators=(',', ':')) + ';\nconst RBD_PASSIVE_SVG = ' + json.dumps(pas_svg) + ';\nconst RBD_KW_SVG = ' + json.dumps(kw_out, ensure_ascii=False) + ';\nconst RBD_GEM_ART = ' + json.dumps(gem_art, ensure_ascii=False) + ';\n')
print(len(out), 'Karten,', len(gift_out), 'Gifts, Platzhalter fuer:', ', '.join(missing) if len(missing) < 12 else '%d Bilder' % len(missing))
