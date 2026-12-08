"""Entwurf 07.12.: Szenenbilder fuer 3 neue Events (1280x720 wie EVBG2/ev2Svg). Aufruf: python3 tools/entwurf_svg/events.py"""
import os, subprocess, random
D = os.path.dirname(os.path.abspath(__file__))
K = '#0a0614'
VIG = '<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>'
def svg(defs, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs>{VIG}{defs}</defs>{body}<rect width="1280" height="720" fill="url(#vig)"/></svg>'
def lg(i, *stops, x2=0, y2=1):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'
def rg(i, *stops):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    return f'<radialGradient id="{i}">{s}</radialGradient>'

# ---------- 1) The Fairy Ring (forest) ----------
def fairy():
    R = random.Random(3)
    defs = lg('fsky', (0, '#0c2a2a'), (.6, '#1a4a3a'), (1, '#2a5a34')) + lg('fgr', (0, '#2a6a2a'), (1, '#0e2e14')) + \
           rg('fglow', (0, '#d8ffb0', .55), (.5, '#8affc8', .18), (1, '#8affc8', 0)) + lg('fcap', (0, '#ff9ad8'), (.6, '#d83aa8'), (1, '#7a1060')) + \
           lg('ftr', (0, '#3a2a1a'), (1, '#140c06'))
    b = '<rect width="1280" height="720" fill="url(#fsky)"/>'
    for x, w, h, c in [(60, 90, 720, '#0e2a1c'), (230, 70, 640, '#123222'), (1010, 80, 700, '#123222'), (1160, 110, 720, '#0e2a1c'), (380, 50, 520, '#16402a'), (880, 55, 560, '#16402a')]:
        b += f'<path d="M{x} 720V{720-h}Q{x+w/2} {700-h} {x+w} {720-h}V720Z" fill="{c}" stroke="{K}" stroke-width="4"/>'
        b += f'<ellipse cx="{x+w/2}" cy="{720-h}" rx="{w*1.9}" ry="{w*1.1}" fill="{c}" stroke="{K}" stroke-width="4"/>'
    b += '<path d="M0 520Q320 470 640 480Q960 470 1280 520V720H0Z" fill="url(#fgr)" stroke="#0a0614" stroke-width="5"/>'
    b += '<ellipse cx="640" cy="560" rx="380" ry="120" fill="url(#fglow)"/>'
    b += '<ellipse cx="640" cy="565" rx="250" ry="62" fill="none" stroke="#b8ffa0" stroke-opacity=".35" stroke-width="3" stroke-dasharray="6 10"/>'
    import math
    shrooms = []
    for i in range(14):
        a = i / 14 * 2 * math.pi
        x, y = 640 + 250 * math.cos(a), 565 + 62 * math.sin(a)
        s = .8 + .35 * (y - 500) / 130
        shrooms.append((y, x, s))
    for y, x, s in sorted(shrooms):
        b += f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})"><path d="M-7 0V-30Q0 -34 7 -30V0Z" fill="#f4ecd8" stroke="{K}" stroke-width="3"/>' \
             f'<path d="M-28 -28Q-26 -58 0 -60Q26 -58 28 -28Q0 -20 -28 -28Z" fill="url(#fcap)" stroke="{K}" stroke-width="3.5"/>' \
             f'<circle cx="-11" cy="-42" r="4" fill="#ffe6f6"/><circle cx="9" cy="-48" r="3" fill="#ffe6f6"/><circle cx="16" cy="-35" r="2.5" fill="#ffe6f6"/></g>'
    for i in range(26):
        x, y, r = R.uniform(380, 900), R.uniform(300, 540), R.uniform(3, 8)
        b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r*3:.0f}" fill="#d8ffb0" opacity=".12"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#f0ffd0"/>'
    # tanzende Feen-Silhouetten (Lichtgestalten)
    for x, y, f in [(560, 430, 1), (700, 405, -1), (640, 455, 1)]:
        b += f'<g transform="translate({x} {y}) scale({f} 1)" opacity=".9"><path d="M0 -26Q-30 -50 -36 -22Q-22 -14 0 -16Z M0 -26Q30 -54 38 -26Q22 -14 0 -16Z" fill="#c8fff0" fill-opacity=".55" stroke="#e8fff8" stroke-width="1.5"/>' \
             f'<circle cx="0" cy="-34" r="7" fill="#fffbe0"/><path d="M-5 -26Q0 -28 5 -26L8 6Q0 10 -8 6Z" fill="#fffbe0"/></g>'
    return svg(defs, b)

# ---------- 2) The Sleepless Bell (night) ----------
def bell():
    R = random.Random(7)
    defs = lg('bsky', (0, '#0a0620'), (.6, '#2a1650'), (1, '#4a2a6a')) + rg('bmoon', (0, '#fff6d8', 1), (.7, '#e8d8ff', 1), (1, '#c8b4ff', 1)) + \
           rg('bhalo', (0, '#c8b4ff', .45), (1, '#c8b4ff', 0)) + lg('btw', (0, '#5a4a7a'), (1, '#1e1630')) + \
           lg('bbell', (0, '#fff0a0'), (.5, '#d8a030'), (1, '#7a4a0a')) + rg('bring', (0, '#ffe08a', .5), (1, '#ffe08a', 0))
    b = '<rect width="1280" height="720" fill="url(#bsky)"/>'
    for _ in range(70):
        b += f'<circle cx="{R.uniform(0,1280):.0f}" cy="{R.uniform(0,380):.0f}" r="{R.uniform(.8,2.2):.1f}" fill="#fff" opacity="{R.uniform(.3,.9):.2f}"/>'
    b += '<circle cx="900" cy="230" r="260" fill="url(#bhalo)"/><circle cx="900" cy="230" r="140" fill="url(#bmoon)" stroke="#0a0614" stroke-width="5"/>'
    b += '<circle cx="860" cy="200" r="22" fill="#d8c8f0" opacity=".5"/><circle cx="950" cy="280" r="14" fill="#d8c8f0" opacity=".5"/>'
    # Huegel + Turm
    b += '<path d="M0 560Q300 470 640 520Q980 470 1280 540V720H0Z" fill="#1a1230" stroke="#0a0614" stroke-width="5"/>'
    b += f'<path d="M470 560L490 210H690L710 560Z" fill="url(#btw)" stroke="{K}" stroke-width="6"/>'
    b += f'<path d="M470 215L590 90L710 215Z" fill="#2a1e44" stroke="{K}" stroke-width="6"/><path d="M590 90V50M578 62H602" stroke="{K}" stroke-width="7"/><path d="M590 90V50M578 62H602" stroke="#8a7aaa" stroke-width="3"/>'
    b += f'<path d="M520 400V300Q590 230 660 300V400Z" fill="#0e0a1a" stroke="{K}" stroke-width="5"/>'
    b += '<circle cx="590" cy="340" r="150" fill="url(#bring)"/>'
    b += f'<path d="M550 370Q548 300 590 292Q632 300 630 370L642 384H538Z" fill="url(#bbell)" stroke="{K}" stroke-width="5"/><circle cx="590" cy="392" r="10" fill="#d8a030" stroke="{K}" stroke-width="4"/>'
    b += '<path d="M563 360Q562 320 580 306" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>'
    for r in (60, 95, 130):  # Klangwellen
        b += f'<path d="M{590-r} {350-r*.4}Q{590-r*1.15} 345 {590-r} {350+r*.4}M{590+r} {350-r*.4}Q{590+r*1.15} 345 {590+r} {350+r*.4}" fill="none" stroke="#ffe08a" stroke-opacity="{.7-r/300:.2f}" stroke-width="4" stroke-linecap="round"/>'
    for x in (505, 645):
        for y in (250, 450):
            b += f'<path d="M{x} {y+30}V{y}Q{x+20} {y-18} {x+40} {y}V{y+30}Z" fill="#0e0a1a" stroke="{K}" stroke-width="3"/>' if x == 505 and y == 450 or x == 645 and y == 450 else ''
    # Grabsteine mit erwachenden Geisterhaenden
    for x, y, s in [(180, 600, 1.1), (320, 640, .9), (860, 630, 1), (1030, 600, 1.2), (1160, 650, .9)]:
        b += f'<g transform="translate({x} {y}) scale({s})"><path d="M-30 30V-40Q0 -70 30 -40V30Z" fill="#4a4266" stroke="{K}" stroke-width="5"/><path d="M-12 -24H12M0 -36V0" stroke="#2a2440" stroke-width="5"/></g>'
        b += f'<g transform="translate({x+45} {y+40}) scale({s*.8})" opacity=".85"><path d="M-10 0Q-12 -30 -6 -44L-4 -30L0 -50L4 -30L8 -46L10 -28L14 -40Q16 -18 10 0Z" fill="#a8fff0" fill-opacity=".55" stroke="#d8fff8" stroke-width="2"/></g>'
    b += '<path d="M0 690Q200 660 420 690Q700 650 960 690Q1120 670 1280 690" fill="none" stroke="#8a7aaa" stroke-opacity=".3" stroke-width="18" stroke-linecap="round"/>'
    return svg(defs, b)

# ---------- 3) The Glass Storm (desert) ----------
def glass():
    R = random.Random(11)
    defs = lg('gsky', (0, '#c86a2a'), (.5, '#e8a04a'), (1, '#f6d08a')) + lg('gdune', (0, '#f0c070'), (1, '#a86a2a')) + lg('gdune2', (0, '#d8a050'), (1, '#7a4a1a')) + \
           lg('gshard', (0, '#e8ffff'), (.5, '#7ad8f0'), (1, '#2a7ab0')) + rg('gsun', (0, '#fff6d0', 1), (1, '#ffd88a', 1)) + rg('gsunh', (0, '#fff0c0', .5), (1, '#fff0c0', 0))
    b = '<rect width="1280" height="720" fill="url(#gsky)"/><circle cx="300" cy="200" r="200" fill="url(#gsunh)"/><circle cx="300" cy="200" r="70" fill="url(#gsun)" opacity=".85"/>'
    b += '<path d="M0 470Q260 380 560 450Q860 360 1280 440V720H0Z" fill="url(#gdune2)" stroke="#0a0614" stroke-width="5"/>'
    # Sturmwalze rechts
    for i, (cy, rx, op) in enumerate([(260, 420, .35), (330, 380, .45), (400, 340, .5)]):
        b += f'<ellipse cx="1000" cy="{cy}" rx="{rx}" ry="{70+i*10}" fill="#c8884a" opacity="{op}"/>'
    for i in range(7):
        y = 180 + i * 45
        b += f'<path d="M{620+i*20} {y}Q{900} {y-40} {1280} {y+10}" fill="none" stroke="#fff0d0" stroke-opacity=".35" stroke-width="{6-i*.5:.1f}" stroke-linecap="round"/>'
    b += '<path d="M0 560Q350 470 700 540Q1000 490 1280 560V720H0Z" fill="url(#gdune)" stroke="#0a0614" stroke-width="5"/>'
    # halb vergrabene Glasstatue (Krieger, 08.12. Grafiker: Helm, Schulterpanzer, erhobenes Schwert, Facetten)
    G = 'fill="url(#gshard)" fill-opacity=".88" stroke="#0a0614" stroke-linejoin="round"'
    b += '<g transform="translate(520 566)">' \
         f'<path d="M-34 -150L-20 -330L-6 -334L-18 -150Z" {G} stroke-width="4"/><path d="M-20 -330L-13 -362L-6 -334Z" {G} stroke-width="4"/>' \
         f'<path d="M-48 -150H10L4 -138H-42Z" {G} stroke-width="4"/><rect x="-24" y="-138" width="14" height="26" rx="3" {G} stroke-width="4"/>' \
         f'<path d="M-62 -40L-58 -190Q-56 -214 -30 -220H40Q66 -214 70 -190L76 -40Z" {G} stroke-width="6"/>' \
         f'<path d="M-66 -212Q-90 -214 -94 -188L-86 -168Q-70 -184 -50 -186Z" {G} stroke-width="5"/><path d="M58 -212Q86 -216 92 -188L84 -168Q70 -184 50 -186Z" {G} stroke-width="5"/>' \
         f'<path d="M-80 -176L-62 -128L-34 -132L-48 -180Z" {G} stroke-width="5"/>' \
         f'<path d="M80 -176Q100 -130 92 -84L72 -86Q78 -126 62 -170Z" {G} stroke-width="5"/>' \
         f'<path d="M-20 -224Q-22 -262 6 -266Q34 -262 32 -224Z" {G} stroke-width="6"/><path d="M-24 -246H36L30 -238H-18Z" fill="#2a7ab0" fill-opacity=".7" stroke="#0a0614" stroke-width="3"/>' \
         f'<path d="M6 -266Q10 -296 34 -300Q22 -282 22 -262Z" {G} stroke-width="4"/>' \
         '<path d="M-40 -200L-8 -150L20 -196M-30 -110L6 -70L40 -120M-50 -60L-10 -90M44 -60L20 -100M-10 -258L0 -228" fill="none" stroke="#e8ffff" stroke-opacity=".55" stroke-width="3"/>' \
         '<path d="M-6 -244V-238M14 -244V-238" stroke="#0a0614" stroke-width="4" stroke-linecap="round"/>' \
         '<path d="M30 -200L10 -150L26 -120L4 -80" fill="none" stroke="#0a0614" stroke-width="3"/>' \
         '<path d="M-46 -180Q-50 -130 -44 -80" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/></g>'
    b += '<path d="M380 570Q520 535 680 575" fill="#e0b060" stroke="#0a0614" stroke-width="4"/>'
    # fliegende Glassplitter
    for _ in range(38):
        x, y, s, r = R.uniform(560, 1260), R.uniform(140, 560), R.uniform(.5, 1.6), R.uniform(0, 360)
        b += f'<path transform="translate({x:.0f} {y:.0f}) rotate({r:.0f}) scale({s:.2f})" d="M0 -14L7 0L0 16L-6 2Z" fill="url(#gshard)" stroke="{K}" stroke-width="2"/>'
    for _ in range(18):
        x, y = R.uniform(560, 1260), R.uniform(140, 560)
        b += f'<path d="M{x:.0f} {y-6:.0f}V{y+6:.0f}M{x-6:.0f} {y:.0f}H{x+6:.0f}" stroke="#fff" stroke-width="2" stroke-opacity=".7" stroke-linecap="round"/>'
    for _ in range(90):
        x, y = R.uniform(0, 1280), R.uniform(400, 700)
        b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(1,2.5):.1f}" fill="#fff4d8" opacity=".5"/>'
    return svg(defs, b)

if __name__ == '__main__':
    os.makedirs('/tmp/entwurf', exist_ok=True)
    for name, f in [('fairyring', fairy), ('sleeplessbell', bell), ('glassstorm', glass)]:
        p = os.path.join(D, f'event_{name}.svg'); open(p, 'w').write(f())
        subprocess.run(['rsvg-convert', p, '-o', f'/tmp/entwurf/event_{name}.png'], check=True)
    print('ok')
