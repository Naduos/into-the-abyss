# Elemental Mage v2 (29.11. spät): alte Zweiteilung – rechts Eis (alt), links Blitz statt Feuer; Flammenkrone aus v1.
exec(open('/home/claude/ev2/elemental_art_v1.py').read().split("ART = '''")[0])   # flame(), crown(), bolt()
_o = open('/tmp/el_old.txt').read() if __import__('os').path.exists('/tmp/el_old.txt') else None
if _o is None:
    _b = open('/home/claude/ev2/game_before_clean.bak').read(); _i = _b.index("SPEC_ART.elemental = `"); _o = _b[_i:_b.index("`;", _i) + 2]
L = _o.split('\n')
def rep(old, new):
    global L
    t = '\n'.join(L); assert t.count(old) == 1, old; L = t.replace(old, new).split('\n')
Y = '#ffe94a'
FL = lambda d, b=0: f'<animate attributeName="opacity" values="0;1;.25;1;0;0;0" dur="{d}s" begin="{b}s" repeatCount="indefinite"/>'
rep('<radialGradient id="eAuraF"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>',
    '<radialGradient id="eAuraF"><stop offset="0" stop-color="#ffe14a" stop-opacity=".45"/><stop offset="1" stop-color="#9a7aff" stop-opacity="0"/></radialGradient>')
rep('<stop offset="0" stop-color="#2a1410"/><stop offset="1" stop-color="#4a1a0a"/>', '<stop offset="0" stop-color="#ffe45a"/><stop offset=".6" stop-color="#ffcf1e"/><stop offset="1" stop-color="#f0a80a"/>')
rep('</linearGradient></defs>', '''</linearGradient>
<linearGradient id="elPauY" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset="1" stop-color="#f2b20e"/></linearGradient>
<linearGradient id="elGold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#c8901e"/></linearGradient>
<linearGradient id="elFl" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#ff3a0a"/><stop offset=".55" stop-color="#ff8a1a"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>
<filter id="elGlowY" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>''')
rep('fill="url(#eAuraF)"><animate attributeName="opacity" values=".55;1;.55" dur="1.3s"', 'fill="url(#eAuraF)"><animate attributeName="opacity" values=".35;1;.4;.35;.35;.9;.35" dur="1.9s"')
t = '\n'.join(L)
# Saum links: Blitzlinie statt Glut
t = t.replace('<path d="M28 150 L34 144 L38 154 L44 146 L50 156 L56 148 L62 156" stroke="#ff6a1a" stroke-width="2" fill="none"><animate attributeName="opacity" values=".5;1;.5" dur=".9s" repeatCount="indefinite"/></path>',
  f'<path d="M28 150 L34 144 L38 154 L44 146 L50 156 L56 148 L62 156" stroke="#ffffff" stroke-width="2" fill="none" filter="url(#elGlowY)"><animate attributeName="opacity" values=".45;1;.5;.45;.95;.45" dur="1.6s" repeatCount="indefinite"/></path>')
L = t.split('\n')
def boltW(d, w, dur, begin):
    return (f'<path d="{d}" stroke="#8a5a00" stroke-width="{w + 1.2}" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>'
            f'<path class="el-bolt" d="{d}" stroke="#ffffff" stroke-width="{w}" fill="none" stroke-linejoin="round" stroke-linecap="round" filter="url(#elGlowY)">'
            f'<animate attributeName="opacity" values=".45;1;.5;1;.45;.45;.45" dur="{dur}s" begin="{begin}s" repeatCount="indefinite"/></path>')
def swapline(start, new):
    global L
    k = [i for i, l in enumerate(L) if l.startswith(start)]; assert len(k) == 1, start; L[k[0]] = new
swapline('<path d="M40 110 l4 6', boltW("M38 104 L44 114 L40 117 L46 128", 1.6, 1.7, 0) + boltW("M48 124 L51 131 L48 133 L52 140", 1.3, 1.4, .6) + boltW("M34 130 L38 136 L35 138 L39 144", 1.2, 2.0, 1.1))
swapline('<path d="M50 70 L54 84', boltW("M50 70 L54 80 L50 83 L55 96", 1.8, 1.5, .3) + boltW("M57 74 L59 84 L56 86 L59 94", 1.3, 1.9, .9))
rep('<path d="M44 70 Q30 88 26 104" stroke="#2a1410"', '<path d="M44 70 Q30 88 26 104" stroke="#f4be16"')
swapline('<path d="M28 98 l-4 8', boltW("M30 96 L26 101 L29 102 L24 108", 1.3, 1.2, .2))
rep('<circle cx="25" cy="106" r="5" fill="#b8704a" stroke="#ff7a1a"', f'<circle cx="25" cy="106" r="5" fill="#e0b08a" stroke="{Y}"')
rep('fill="#141012" stroke="#000" stroke-width="2"/>', 'fill="#2a2a4a" stroke="#0c0a20" stroke-width="2"/>')
swapline('<path d="M34 62 l6 4', bolt("M33 62 L40 65 L37 69 L45 72", 1.6, 1.3, 0) + bolt("M44 55 L47 61 L44 62 L50 66", 1.3, 1.7, .5))
# braunes Haar + Strähnen weg, Krone sitzt direkt auf dem Kopf
L = [l for l in L if not l.startswith('<path d="M44 40 Q42 18 62 16') and not l.startswith('<path d="M42 30 l-6 -6') and not l.startswith('<path d="M80 28 l6 -6')]
def crown2():
    by = lambda x: 30.5 + 4.2 * (1 - ((x - 62) / 13.5) ** 2)          # Oberkante des Reifs, folgt der Kopfrundung
    out = ['<g class="el-crown">', '<g class="el-crown-fl">']
    for x, h, w, d, dl in [(51, 8, 3.4, .9, 0), (56.5, 12, 3.9, .75, .2), (62, 16, 4.4, .8, .1), (67.5, 12, 3.9, .7, .35), (73, 8, 3.4, .95, .15)]:
        out.append(flame(x, by(x) + .6, h, w, d, dl))
    for x, h, w, d, dl in [(56.5, 7, 2.1, .6, .1), (62, 10, 2.5, .55, 0), (67.5, 7, 2.1, .65, .25)]:
        out.append(flame(x, by(x) + .6, h, w, d, dl, True))
    out.append('</g>')
    out.append('<path d="M48.5 30.5 Q62 39.3 75.5 30.5 L75.8 34.6 Q62 43.6 48.2 34.6Z" fill="url(#elGold)" stroke="#5a3a08" stroke-width="1.1"/>')
    out.append('<path d="M50 32.4 Q62 40.6 74 32.4" stroke="#fff3b8" stroke-width=".6" fill="none" opacity=".7"/>')
    out.append('<circle cx="62" cy="37" r="2.2" fill="#ff7a1a" stroke="#ffe46a" stroke-width=".7"><animate attributeName="fill" values="#ff5a1a;#ffd84a;#ff5a1a" dur="1.1s" repeatCount="indefinite"/></circle>')
    out.append('<circle cx="54" cy="35" r="1.4" fill="#ffe94a" stroke="#fff" stroke-width=".5"/><circle cx="70" cy="35" r="1.4" fill="#8fe8ff" stroke="#fff" stroke-width=".5"/>')
    for i, (x, d) in enumerate([(52, 1.6), (59, 2.1), (65, 1.8), (72, 2.4)]):
        out.append(f'<circle cx="{x}" cy="14" r="1" fill="#ffd24a"><animate attributeName="cy" values="22;2" dur="{d}s" begin="{i * .4}s" repeatCount="indefinite"/>'
                   f'<animate attributeName="opacity" values="0;1;0" dur="{d}s" begin="{i * .4}s" repeatCount="indefinite"/></circle>')
    out.append('</g>')
    return ''.join(out)
rep('<path d="M62 28 Q48 30 48 44 Q48 56 62 60Z" fill="#5a2a1a"/>', '<path d="M62 28 Q48 30 48 44 Q48 56 62 60Z" fill="#6a5ad0" opacity=".22"/>')
swapline('<path d="M52 38 l4 4', bolt("M52 37 L56 41 L53 44 L57 48", 1.4, 1.6, .4))
rep('<circle cx="56" cy="44" r="2.6" fill="#ffb03a"><animate attributeName="fill" values="#ff7a1a;#ffe14a;#ff7a1a" dur="1s"', '<circle cx="56" cy="44" r="2.6" fill="#ffe94a"><animate attributeName="fill" values="#ffe94a;#ffffff;#ffe94a;#ffe94a" dur="1.3s"')
# Flammenkrone nach dem Gesicht, vor den Handorbs
k = [i for i, l in enumerate(L) if l.startswith('<g transform="translate(25 106)">')][0]
L.insert(k, crown2())
rep('<path d="M62 64 L44 66 Q36 100 28 150', '<path class="el-robe" d="M62 64 L44 66 Q36 100 28 150')
rep('<g fill="#bff2ff" stroke="#e8fbff" stroke-width=".8"><path d="M90 142', '<g class="el-frost" fill="#bff2ff" stroke="#e8fbff" stroke-width=".8"><path d="M90 142')
rep('<path d="M68 64 Q70 54 82 54', '<path class="el-pauldron" d="M68 64 Q70 54 82 54')
# Schulterstücke neu: links Sturm-Platte (violett, gelber Rand, Blitzzacken), rechts Eis-Platte mit Kristallen
def dropl(prefix):
    global L
    k = [i for i, l in enumerate(L) if l.startswith(prefix)]; assert len(k) == 1, prefix; del L[k[0]]; return k[0]
kL = dropl('<path d="M30 70 Q26 54 42 52'); dropl('<path class="el-bolt" d="M33 62 L40 65')
L.insert(kL, ''.join([
  '<path d="M41 57 L34 47 L39 47.5 L35 37 L46 50 L41.5 50 L46 56Z" fill="#ffffff" stroke="#8a5a00" stroke-width=".9">',
  '<animate attributeName="fill" values="#fff6b0;#ffffff;#ffe14a;#fff6b0" dur="1.7s" repeatCount="indefinite"/></path>',
  '<path class="el-pauldron" d="M31 75 Q28 64 33 58 Q40 52 50 54 L57 59 L55 66 Q46 69 31 75Z" fill="url(#elPauY)" stroke="#6a4200" stroke-width="1.6"/>',
  '<path d="M34 70 Q40 63 52 61" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".9"/>',
  '<path d="M33 60 Q40 54 50 56" stroke="#fff6b0" stroke-width="1" fill="none" opacity=".7"/>',
  boltW("M38 58 L42 62 L39 64 L44 67", 1.2, 1.5, .4)]))
kR = dropl('<path class="el-pauldron" d="M68 64 Q70 54 82 54'); dropl('<path d="M72 62 Q82 57'); dropl('<circle cx="82" cy="58"')
L.insert(kR, ''.join([
  '<g fill="#e8fbff" stroke="#6ab8e8" stroke-width=".9"><path d="M86 56 L90 43 L91 55Z"/><path d="M80 54 L81 45 L84 54Z"/><path d="M91 61 L98 52 L94 63Z"/></g>',
  '<path class="el-pauldron" d="M93 75 Q96 64 91 58 Q84 52 74 54 L67 59 L69 66 Q78 69 93 75Z" fill="#cfeeff" stroke="#3a8ac8" stroke-width="1.6"/>',
  '<path d="M90 70 Q84 63 72 61" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".9"/>',
  '<path d="M91 60 Q84 54 74 56" stroke="#7ac8f0" stroke-width="1" fill="none"/>',
  '<circle cx="84" cy="63" r="1.3" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="2.2s" repeatCount="indefinite"/></circle>']))
ART = '\n'.join(L) + '\n'

assert 'ff7a1a' not in ART.split('translate(25 106)')[0].replace(crown2(), ''), 'Feuerreste'
