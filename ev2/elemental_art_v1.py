# Elemental Mage neu (29.11. abends): Robe aus Eis und Blitz, Flammenkrone; die kreisende Magie in den Händen bleibt.
ORB = open('/home/claude/ev2/el_orb.txt').read()

def flame(x, base, h, w, dur, delay, inner=False):
    """eine Flammenzunge der Krone (Pfad wabert über animate d)"""
    c = '#ffe46a' if inner else 'url(#elFl)'
    def shape(hh, sway):
        return (f"M{x - w} {base} Q{x - w * 1.1} {base - hh * .45} {x + sway * .4} {base - hh * .72} "
                f"Q{x + sway} {base - hh * .88} {x + sway * .6} {base - hh} "
                f"Q{x + w * .9} {base - hh * .6} {x + w} {base}Z")
    vals = ';'.join(shape(h * f, s) for f, s in [(1, 0), (1.18, 2.2), (.9, -1.8), (1.1, -1), (1, 0)])
    return (f'<path fill="{c}" d="{shape(h, 0)}"{" opacity=\".95\"" if inner else ""}>'
            f'<animate attributeName="d" values="{vals}" dur="{dur}s" begin="{delay}s" repeatCount="indefinite"/></path>')

def crown():
    out = ['<g class="el-crown">']
    out.append('<g class="el-crown-fl">')
    for x, h, w, d, dl in [(48, 13, 4.2, .9, 0), (55, 18, 4.6, .75, .2), (62, 23, 5.2, .8, .1), (69, 18, 4.6, .7, .35), (76, 13, 4.2, .95, .15)]:
        out.append(flame(x, 29, h, w, d, dl))
    for x, h, w, d, dl in [(55, 10, 2.4, .6, .1), (62, 14, 2.8, .55, 0), (69, 10, 2.4, .65, .25)]:
        out.append(flame(x, 29, h, w, d, dl, True))
    out.append('</g>')
    # goldener Reif mit Edelsteinen (Eis, Blitz, Feuer)
    out.append('<path d="M45 33 Q62 25 79 33 L78 28 Q62 20 46 28Z" fill="url(#elGold)" stroke="#5a3a08" stroke-width="1.3"/>')
    out.append('<circle cx="62" cy="26.6" r="2.6" fill="#ff7a1a" stroke="#ffe46a" stroke-width=".8"><animate attributeName="fill" values="#ff5a1a;#ffd84a;#ff5a1a" dur="1.1s" repeatCount="indefinite"/></circle>')
    out.append('<circle cx="52.5" cy="29" r="1.7" fill="#8fe8ff" stroke="#fff" stroke-width=".6"/><circle cx="71.5" cy="29" r="1.7" fill="#ffe94a" stroke="#fff" stroke-width=".6"/>')
    # Glut steigt auf
    for i, (x, d) in enumerate([(50, 1.6), (58, 2.1), (66, 1.8), (73, 2.4)]):
        out.append(f'<circle cx="{x}" cy="8" r="1.1" fill="#ffd24a"><animate attributeName="cy" values="14;-6" dur="{d}s" begin="{i * .4}s" repeatCount="indefinite"/>'
                   f'<animate attributeName="opacity" values="0;1;0" dur="{d}s" begin="{i * .4}s" repeatCount="indefinite"/></circle>')
    out.append('</g>')
    return ''.join(out)

def bolt(d, w, dur, begin, cls='el-bolt'):
    return (f'<path class="{cls}" d="{d}" stroke="#ffe94a" stroke-width="{w}" fill="none" stroke-linejoin="round" stroke-linecap="round" filter="url(#elGlowY)">'
            f'<animate attributeName="opacity" values="0;1;.2;1;0;0;0" dur="{dur}s" begin="{begin}s" repeatCount="indefinite"/></path>')

ART = '''SPEC_ART.elemental = `<svg width="150" height="176" viewBox="-13 -8 150 176">
<defs><radialGradient id="elAuraB"><stop offset="0" stop-color="#5ac8ff" stop-opacity=".5"/><stop offset="1" stop-color="#5ac8ff" stop-opacity="0"/></radialGradient>
<radialGradient id="elAuraY"><stop offset="0" stop-color="#ffe14a" stop-opacity=".32"/><stop offset="1" stop-color="#ffe14a" stop-opacity="0"/></radialGradient>
<linearGradient id="elRobe" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c3a6a"/><stop offset=".55" stop-color="#2e64a4"/><stop offset="1" stop-color="#5aa8e0"/></linearGradient>
<linearGradient id="elPanel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#bfe8ff"/><stop offset="1" stop-color="#eaf8ff"/></linearGradient>
<linearGradient id="elSleeve" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#244a80"/><stop offset="1" stop-color="#3a78b8"/></linearGradient>
<linearGradient id="elGold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#c8901e"/></linearGradient>
<linearGradient id="elFl" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#ff3a0a"/><stop offset=".55" stop-color="#ff8a1a"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>
<linearGradient id="elHair" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2fbff"/><stop offset="1" stop-color="#9fd4f2"/></linearGradient>
<filter id="elGlowY" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<ellipse cx="62" cy="158" rx="44" ry="6" fill="#000" opacity=".45"/>
<ellipse cx="62" cy="98" rx="54" ry="70" fill="url(#elAuraB)"><animate attributeName="opacity" values=".6;1;.6" dur="2.2s" repeatCount="indefinite"/></ellipse>
<ellipse cx="62" cy="92" rx="40" ry="58" fill="url(#elAuraY)"><animate attributeName="opacity" values="0;1;0;0;.8;0" dur="1.9s" repeatCount="indefinite"/></ellipse>
<path d="M50 60 L40 46 L46 50 L44 38 L52 48 L54 40 L58 54Z M74 60 L84 46 L78 50 L80 38 L72 48 L70 40 L66 54Z" fill="#cdeeff" stroke="#6ab8e8" stroke-width="1.1"/>
<path class="el-robe" d="M44 64 Q36 100 26 152 L34 147 L40 156 L47 149 L54 157 L62 151 L70 157 L77 149 L84 156 L90 147 L98 152 Q88 100 80 64Z" fill="url(#elRobe)" stroke="#0a1a34" stroke-width="1.6"/>
<path d="M55 66 L69 66 L76 154 L70 157 L62 151 L54 157 L48 154Z" fill="url(#elPanel)" stroke="#8fc8ea" stroke-width="1" opacity=".95"/>
<path d="M62 70 L58 82 L64 84 L58 100 L66 102 L60 120 L67 122 L61 140" stroke="#2a6ab0" stroke-width="1.4" fill="none" opacity=".45"/>
<g class="el-frost" fill="#e8fbff" stroke="#8fd8ff" stroke-width=".7">
<path d="M34 147 L36 138 L40 156Z"/><path d="M47 149 L50 139 L54 157Z"/><path d="M70 157 L74 139 L77 149Z"/><path d="M84 156 L88 138 L90 147Z"/>
<path d="M30 140 l3 -6 l2 7Z" opacity=".8"/><path d="M93 140 l-2 -6 l-3 7Z" opacity=".8"/></g>
<path d="M26 152 L34 147 L40 156 L47 149 L54 157 L62 151 L70 157 L77 149 L84 156 L90 147 L98 152" stroke="#f2fcff" stroke-width="2" fill="none" stroke-linejoin="round"/>
<g fill="#ffffff" opacity=".9"><circle cx="38" cy="128" r="1.2"><animate attributeName="opacity" values="0;1;0" dur="2.3s" repeatCount="indefinite"/></circle><circle cx="86" cy="120" r="1.3"><animate attributeName="opacity" values="0;1;0" dur="1.9s" begin=".6s" repeatCount="indefinite"/></circle><circle cx="44" cy="96" r="1"><animate attributeName="opacity" values="0;1;0" dur="2.7s" begin="1.1s" repeatCount="indefinite"/></circle></g>
''' + bolt("M40 80 L46 92 L41 96 L48 110 L43 114 L50 128", 1.8, 1.7, 0) + bolt("M84 78 L79 90 L84 94 L77 108 L82 112 L75 130", 1.8, 2.1, .7) + bolt("M38 132 L43 140 L39 143 L44 150", 1.4, 1.5, 1.1) + '''
<rect x="44" y="99" width="36" height="7" rx="2" fill="#13284a" stroke="#06101e" stroke-width="1"/>
<path d="M62 97 L66.5 102.5 L62 108 L57.5 102.5Z" fill="#9ff0ff" stroke="#fff" stroke-width=".9"><animate attributeName="fill" values="#9ff0ff;#ffe94a;#9ff0ff" dur="2.4s" repeatCount="indefinite"/></path>
<path d="M44 70 Q30 88 26 104" stroke="url(#elSleeve)" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M80 70 Q94 82 100 96" stroke="url(#elSleeve)" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M28 98 L24 106 M100 92 L104 100" stroke="#e8fbff" stroke-width="2.2" stroke-linecap="round"/>
''' + bolt("M34 80 L30 88 L33 90 L29 98", 1.3, 1.3, .3) + bolt("M90 76 L94 84 L91 86 L96 92", 1.3, 1.6, .9) + '''
<path class="el-pauldron" d="M36 66 L44 58 L56 64 L52 74 L40 76Z" fill="#d6f2ff" stroke="#5ab0e8" stroke-width="1.2"/>
<path class="el-pauldron" d="M88 66 L80 58 L68 64 L72 74 L84 76Z" fill="#d6f2ff" stroke="#5ab0e8" stroke-width="1.2"/>
<path d="M42 62 l-4 -8 l6 4Z M82 62 l4 -8 l-6 4Z" fill="#f2fcff" stroke="#8fd8ff" stroke-width=".8"/>
<circle cx="25" cy="106" r="5" fill="#e6b898" stroke="#ff7a1a" stroke-width="1.2"/><circle cx="101" cy="98" r="5" fill="#e6b898" stroke="#5ae0ff" stroke-width="1.2"/>
<path d="M46 38 Q44 20 62 18 Q80 20 78 38 L82 52 Q80 62 74 64 L72 46 L52 46 L50 64 Q44 62 42 52Z" fill="url(#elHair)" stroke="#6aa8d0" stroke-width="1"/>
<ellipse cx="62" cy="44" rx="13.5" ry="15.5" fill="#e6b898" stroke="#3a2a1a" stroke-width="1.5"/>
<path d="M49 36 Q56 30 62 33 Q68 30 75 36 Q70 34 62 37 Q54 34 49 36Z" fill="url(#elHair)"/>
<path d="M53 40 l6 1.2 M65 41.2 l6 -1.2" stroke="#2a3a5a" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="56" cy="44" r="2.5" fill="#7af0ff"><animate attributeName="fill" values="#7af0ff;#ffe94a;#7af0ff" dur="2s" repeatCount="indefinite"/></circle>
<circle cx="68" cy="44" r="2.5" fill="#7af0ff"><animate attributeName="fill" values="#ffe94a;#7af0ff;#ffe94a" dur="2s" repeatCount="indefinite"/></circle>
<path d="M57.5 53.5 Q62 55.5 66.5 53.5" stroke="#5a2a1a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M52 50 l-2 4 M72 50 l2 4" stroke="#8fe8ff" stroke-width="1" opacity=".7"/>
''' + crown() + '''
''' + (ORB or '') + '''
</svg>`;
'''
