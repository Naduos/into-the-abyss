# Soulforger-Rework: Kartenbilder 54x54 (CARD_ART). Flach, kraeftige Farben, dunkle Kontur, Glanz sehr dezent (Regel 1/1b).
# Jede Karte ein eigenes Motiv; Gradient-IDs pro Karte eindeutig (Praefix = Key).
O = '#0a0614'
SW = 1.8

def G(p, a, b, vert=True):
    x2, y2 = ('0', '1') if vert else ('1', '1')
    return f'<linearGradient id="{p}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'

def bg(p, c1, c2, ring):
    return (f'<defs><radialGradient id="{p}bg" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient></defs>'
            f'<circle cx="27" cy="27" r="23" fill="url(#{p}bg)"/><circle cx="27" cy="27" r="23" fill="none" stroke="{ring}" stroke-width="1.2" opacity=".55"/>')

def tr(x, y, s=1, r=0):
    return f'transform="translate({x} {y}) rotate({r}) scale({s})"'

def gl(d, w=.9, op=.3):   # dezente Glanzlinie
    return f'<path d="{d}" stroke="#fff" stroke-width="{w}" fill="none" stroke-linecap="round" opacity="{op}"/>'

def defs(*g):
    return '<defs>' + ''.join(g) + '</defs>'

# ---- Grundformen (um Ursprung, ca. 24 px hoch) ----
def shield(p, x, y, s, a, b, emb=None, r=0):
    e = ''
    if emb == 'cross': e = f'<path d="M0 -6V7M-5 0H5" stroke="{O}" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -6V7M-5 0H5" stroke="#ffe7a8" stroke-width="1.1" stroke-linecap="round"/>'
    elif emb == 'flame': e = f'<path d="M0 7Q-5 4 -3 -1Q-2 2 0 1Q-3 -4 1 -8Q1 -3 3 -1Q5 2 0 7Z" fill="#c890ff" stroke="{O}" stroke-width="1.2"/>'
    elif emb == 'gem': e = f'<path d="M0 -5L4 0L0 6L-4 0Z" fill="#ffe066" stroke="{O}" stroke-width="1.2"/>'
    elif emb == 'boss': e = f'<circle r="3.2" fill="#ffd27a" stroke="{O}" stroke-width="1.2"/>'
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s, r)}><path d="M0 -12L10 -8Q10 6 0 13Q-10 6 -10 -8Z" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}" stroke-linejoin="round"/>'
            f'<path d="M0 -9L7 -6.4Q7 4 0 9.5" fill="none" stroke="#000" stroke-width="1" opacity=".18"/>{e}{gl("M-7 -6Q-7 2 -3 7", .9/s)}</g>')

def rshield(p, x, y, s, a, b, rim='#ffcf6a'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><circle r="11" fill="{rim}" stroke="{O}" stroke-width="{SW/s:.2f}"/><circle r="8.4" fill="url(#{p})" stroke="{O}" stroke-width="1.1"/>'
            f'<circle r="2.6" fill="{rim}" stroke="{O}" stroke-width="1.1"/>{gl("M-6 -3Q-5 -6 -2 -7", .9/s)}</g>')

def anvil(p, x, y, s, a='#9aa8c0', b='#3a4258'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><path d="M-13 -5H8Q15 -5 17 -9Q16 -1 9 0H6V4L10 9H-8L-4 4V0H-10Q-14 -1 -13 -5Z" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}" stroke-linejoin="round"/>'
            f'{gl("M-10 -3.4H6", .9/s)}</g>')

def hammer(x, y, s, r, head='#b8c4d8', handle='#8a5a2a'):
    return (f'<g {tr(x, y, s, r)}><rect x="-1.6" y="-2" width="3.2" height="17" rx="1" fill="{handle}" stroke="{O}" stroke-width="{1.4/s:.2f}"/>'
            f'<rect x="-8" y="-7" width="16" height="7" rx="1.2" fill="{head}" stroke="{O}" stroke-width="{1.6/s:.2f}"/>{gl("M-6 -5.4H5", .8/s)}</g>')

def flame(x, y, s, a='#c890ff', b='#fff0ff', r=0):
    return (f'<g {tr(x, y, s, r)}><path d="M0 12Q-9 6 -6 -2Q-4 3 -1 2Q-5 -6 2 -13Q1 -5 6 -2Q8 3 7 -1Q11 7 0 12Z" fill="{a}" stroke="{O}" stroke-width="{1.5/s:.2f}" stroke-linejoin="round"/>'
            f'<path d="M0 9Q-4 6 -2 1Q0 3 1 1Q0 -3 2 -5Q4 1 3 4Q4 7 0 9Z" fill="{b}"/></g>')

def blade(p, x, y, s, r, a='#e8f0ff', b='#7a8aa8', guard='#ffcf6a', glow=None):
    g = f'<path d="M0 -17L3 -11V7H-3V-11Z" fill="none" stroke="{glow}" stroke-width="{3/s:.2f}" opacity=".55"/>' if glow else ''
    return (defs(G(p, a, b, False)) + f'<g {tr(x, y, s, r)}>{g}<path d="M0 -17L3 -11V7H-3V-11Z" fill="url(#{p})" stroke="{O}" stroke-width="{1.5/s:.2f}" stroke-linejoin="round"/>'
            f'<rect x="-7" y="7" width="14" height="3" rx="1" fill="{guard}" stroke="{O}" stroke-width="{1.3/s:.2f}"/><rect x="-1.6" y="10" width="3.2" height="6" fill="#6a3a1a" stroke="{O}" stroke-width="{1.2/s:.2f}"/>'
            f'<circle cy="17.5" r="2" fill="{guard}" stroke="{O}" stroke-width="{1.1/s:.2f}"/><path d="M0 -14V5" stroke="#fff" stroke-width=".7" opacity=".35"/></g>')

def helmet(p, x, y, s, a='#a8b8d0', b='#3a4a68', visor='#c890ff'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><path d="M-11 9V-1Q-11 -13 0 -13Q11 -13 11 -1V9L6 11H-6Z" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}" stroke-linejoin="round"/>'
            f'<rect x="-8" y="-3" width="16" height="4" rx="1.5" fill="{visor}" stroke="{O}" stroke-width="1.2"/><path d="M0 1V9" stroke="{O}" stroke-width="1.4"/>'
            f'<path d="M0 -13V-3" stroke="{O}" stroke-width="1.2"/>{gl("M-8 -4Q-8 -10 -3 -11.5", .8/s)}</g>')

def boot(p, x, y, s, a='#b07a4a', b='#4a2a14', stripe='#7ae8ff'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><path d="M-7 -12H4V1L11 4Q14 6 13 10H-7Z" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}" stroke-linejoin="round"/>'
            f'<path d="M-7 -6H4" stroke="{stripe}" stroke-width="2.2"/><path d="M-7 -6H4" stroke="{O}" stroke-width=".6" opacity=".5"/><path d="M-7 7H13" stroke="{O}" stroke-width="1.3"/>{gl("M-5 -10V3", .8/s)}</g>')

def chest(p, x, y, s, a='#b890ff', b='#4a2a88', trim='#ffcf6a'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><path d="M-12 -9L-5 -12Q0 -8 5 -12L12 -9L10 0L9 10Q0 14 -9 10L-10 0Z" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}" stroke-linejoin="round"/>'
            f'<path d="M0 -8V12M-9 1Q0 4 9 1" stroke="{trim}" stroke-width="1.4" fill="none"/>{gl("M-8 -7L-7 3", .8/s)}</g>')

def banner(p, x, y, s, a='#ff5a5a', b='#8a1a2a', emb='#ffcf6a'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><rect x="-1.4" y="-15" width="2.8" height="30" rx="1" fill="#7a4a1a" stroke="{O}" stroke-width="{1.3/s:.2f}"/>'
            f'<circle cy="-15.5" r="2.2" fill="#ffcf6a" stroke="{O}" stroke-width="1.1"/><path d="M1 -13H16L13 -5L16 3H1Z" fill="url(#{p})" stroke="{O}" stroke-width="{1.6/s:.2f}" stroke-linejoin="round"/>'
            f'<path d="M8.5 -9.5L11.5 -8.3Q11.5 -3 8.5 -0.5Q5.5 -3 5.5 -8.3Z" fill="{emb}" stroke="{O}" stroke-width="1"/></g>')

def gift(p, x, y, s, a='#7ae8ff', b='#2a6a9a', rib='#ffcf6a'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><rect x="-10" y="-5" width="20" height="15" rx="1.5" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}"/>'
            f'<rect x="-11.5" y="-9" width="23" height="5" rx="1.2" fill="{a}" stroke="{O}" stroke-width="1.4"/><path d="M0 -9V10" stroke="{rib}" stroke-width="3"/><path d="M0 -9V10" stroke="{O}" stroke-width=".6" opacity=".5"/>'
            f'<path d="M0 -9Q-7 -16 -6 -10Q-5 -8 0 -9Q7 -16 6 -10Q5 -8 0 -9Z" fill="{rib}" stroke="{O}" stroke-width="1.2"/></g>')

def crucible(p, x, y, s, a='#6a6a80', b='#2a2a38', melt='#ff9a2a'):
    return (defs(G(p, a, b)) + f'<g {tr(x, y, s)}><path d="M-11 -6H11L8 9Q0 13 -8 9Z" fill="url(#{p})" stroke="{O}" stroke-width="{SW/s:.2f}" stroke-linejoin="round"/>'
            f'<ellipse cy="-6" rx="11" ry="3" fill="{melt}" stroke="{O}" stroke-width="1.4"/><ellipse cy="-6.4" rx="6" ry="1.2" fill="#fff2c0" opacity=".7"/>{gl("M-8 -2L-6 7", .8/s)}</g>')

def crystal(x, y, s, a='#ffe066', b='#c88a10', r=0):
    return (f'<g {tr(x, y, s, r)}><path d="M0 -11L6 -3L3 10H-3L-6 -3Z" fill="{a}" stroke="{O}" stroke-width="{1.5/s:.2f}" stroke-linejoin="round"/>'
            f'<path d="M0 -11L2 -3L0 10M-6 -3H6" stroke="{b}" stroke-width="1" fill="none"/>{gl("M-3 -4L-2 4", .8/s)}</g>')

def wisp(x, y, s, a='#c8a8ff', eye='#2a1450', r=0):
    return (f'<g {tr(x, y, s, r)}><path d="M0 -9Q7 -9 7 -1Q7 6 3 9L1 6L-1 9L-3 6L-5 9Q-7 5 -7 -1Q-7 -9 0 -9Z" fill="{a}" stroke="{O}" stroke-width="{1.4/s:.2f}" stroke-linejoin="round" opacity=".95"/>'
            f'<circle cx="-2.4" cy="-2" r="1.2" fill="{eye}"/><circle cx="2.4" cy="-2" r="1.2" fill="{eye}"/></g>')

def figure(x, y, s, a='#5a7ac8', head='#e8c8a8'):
    return (f'<g {tr(x, y, s)}><path d="M-7 12Q-8 0 0 -1Q8 0 7 12Z" fill="{a}" stroke="{O}" stroke-width="{1.5/s:.2f}" stroke-linejoin="round"/>'
            f'<circle cy="-6" r="4.5" fill="{head}" stroke="{O}" stroke-width="{1.4/s:.2f}"/></g>')

def arrow(d, col='#ffcf6a', w=2.6):
    return (f'<path d="{d}" stroke="{O}" stroke-width="{w+1.8}" fill="none" stroke-linecap="round"/><path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round"/>')

def head(x, y, r, col='#ffcf6a'):   # Pfeilspitze
    return f'<g {tr(x, y, 1, r)}><path d="M0 -4L6 0L0 4Z" fill="{col}" stroke="{O}" stroke-width="1.2" stroke-linejoin="round"/></g>'

def spark(x, y, s=1, col='#ffe27a'):
    return f'<path {tr(x, y, s)} d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z" fill="{col}" stroke="{O}" stroke-width=".6"/>'

def sparks(pts, col='#ffe27a'):
    return ''.join(spark(x, y, s, col) for x, y, s in pts)

def crack(d, col=O, w=1.6):
    return f'<path d="{d}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linejoin="round"/>'

def ring(x, y, r, col, w=2, op=.8, dash=None):
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{col}" stroke-width="{w}" opacity="{op}"{da}/>'

def text_num(x, y, t, col='#ffe066'):
    return f'<text x="{x}" y="{y}" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="{col}" stroke="{O}" stroke-width=".9" text-anchor="middle">{t}</text>'

VI = ('#2a1448', '#0e0820', '#9a5aff')    # violett
GO = ('#4a2c08', '#160c02', '#ffb03a')    # gold/schmiede
BL = ('#12305a', '#060e1e', '#4a90e2')    # blau
RD = ('#4a1010', '#160404', '#ff5a3a')    # rot
TE = ('#0e3a3a', '#041414', '#5ff0e0')    # tuerkis
GR = ('#1e3a14', '#081406', '#7ad04a')    # gruen

def B(p, pal): return bg(p, *pal)

ARTS = {
# ---------- Tokens ----------
'spirit_ward': B('tw', VI) + rshield('tw1', 27, 28, 1.55, '#d8c0ff', '#7a4ac8', '#c890ff') + flame(27, 28, .32, '#fff', '#c890ff'),
'spirit_armor': B('ta', VI) + chest('ta1', 27, 28, 1.45),
'spirit_weapon': B('tp', VI) + blade('tp1', 27, 27, 1.15, 35, '#f0e8ff', '#8a6ac8', '#c890ff', glow='#c890ff') + sparks([(12, 14, .8), (40, 40, .7), (15, 38, .6)], '#e0c8ff'),
'spirit_banner': B('tb', VI) + banner('tb1', 22, 28, 1.3, '#a87aff', '#4a2a88'),
'spirit_boots': B('to', VI) + boot('to1', 26, 28, 1.35, '#8a6ac8', '#3a2468', '#ffe066') + f'<path d="M8 40H18M6 34H14" stroke="#ffe066" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>',
'spirit_helmet': B('th', VI) + helmet('th1', 27, 28, 1.4, '#c8b8e8', '#4a3a78', '#ffffff') + ring(27, 27.5, 6, '#c890ff', 1.2, .5),
'eternal_shield': B('es', GO) + shield('es1', 27, 27, 1.65, '#ffe08a', '#b0700a', 'gem') + crystal(41, 40, .55, '#c890ff', '#7a4ac8'),
'eternal_armor': B('ea', GO) + chest('ea1', 27, 28, 1.45, '#ffe08a', '#a0600a', '#7a3aff') + ''.join(f'<path {tr(x, y, 1, r)} d="M0 0L2 -5L4 0Z" fill="#ffe8b0" stroke="{O}" stroke-width=".9"/>' for x, y, r in [(10, 15, -40), (40, 14, 40), (10, 32, -90), (42, 30, 90)]),
'eternal_blade': B('eb', GO) + blade('eb1', 27, 27, 1.3, -35, '#fff0b0', '#c08010', '#7a3aff', glow='#b47cff'),
# ---------- Allgemein (Soulbinder) ----------
'sb_soulstrike': B('ss', VI) + f'<path d="M10 40Q22 30 26 20Q30 12 44 9" stroke="{O}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M10 40Q22 30 26 20Q30 12 44 9" stroke="#b47cff" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M12 38Q22 30 26 20" stroke="#f2e0ff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".6"/>' + spark(44, 9, 1.4, '#f2e0ff') + sparks([(36, 22, .7), (18, 26, .6)], '#c890ff'),
'sb_spiritguard': B('sg', BL) + shield('sg1', 27, 28, 1.6, '#9ad0ff', '#2a5ab0') + wisp(27, 27, .65, '#e8d8ff'),
'sb_soulrend': B('sr', RD) + ''.join(f'<path d="M{12+i*8} 12Q{20+i*8} 27 {14+i*8} 43" stroke="{O}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M{12+i*8} 12Q{20+i*8} 27 {14+i*8} 43" stroke="#ff6a8a" stroke-width="2.6" fill="none" stroke-linecap="round"/>' for i in range(3)) + wisp(40, 27, .7, '#c8a8ff'),
'sb_kinward': B('sk', BL) + figure(18, 30, 1, '#5a7ac8') + figure(36, 30, 1, '#c87a5a') + f'<path d="M8 22Q27 4 46 22" stroke="{O}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 22Q27 4 46 22" stroke="#7ae8ff" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
# ---------- Common ----------
'sf_wardforge': B('wf', GO) + anvil('wf1', 27, 38, 1.05) + rshield('wf2', 27, 19, .9, '#d8c0ff', '#7a4ac8', '#c890ff') + sparks([(13, 22, .7), (42, 15, .7)]),
'sf_holdline': B('hl', BL) + shield('hl1', 17, 29, 1.05, '#7ab0ff', '#1a4a9a', 'boss') + shield('hl2', 37, 29, 1.05, '#7ab0ff', '#1a4a9a', 'boss') + shield('hl3', 27, 31, 1.2, '#b0d8ff', '#2a5ab0', 'cross'),
'sf_shoulder': B('sh', BL) + figure(19, 32, 1.05, '#4a6ab8') + figure(35, 32, 1.05, '#7a4ab8') + rshield('sh1', 27, 34, .7, '#9ad0ff', '#2a5ab0'),
'sf_anvilbrace': B('ab', BL) + anvil('ab1', 27, 40, .9) + shield('ab2', 27, 22, 1.15, '#9ad0ff', '#2a5ab0') + f'<path d="M9 32L14 28M45 32L40 28" stroke="#ffcf6a" stroke-width="2" stroke-linecap="round"/>',
'sf_rimstrike': B('rm', RD) + rshield('rm1', 22, 31, 1.2, '#9ad0ff', '#2a5ab0') + f'<path d="M32 22L46 12M34 28L48 24M33 35L45 38" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/>' + spark(35, 24, 1.1),
'sf_bracefor': B('bf', BL) + figure(27, 34, 1.1, '#4a8a5a') + f'<path d="M10 20Q27 6 44 20" stroke="{O}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M10 20Q27 6 44 20" stroke="#7ab0ff" stroke-width="3.6" fill="none" stroke-linecap="round"/>' + ''.join(f'<path {tr(x, 8, 1, 90)} d="M0 0H5" stroke="#ff6a4a" stroke-width="2.2" stroke-linecap="round"/>' for x in (18, 27, 36)),
'sf_hotiron': B('hi', GO) + f'<rect x="8" y="26" width="32" height="7" rx="2" fill="#ff7a1a" stroke="{O}" stroke-width="1.8"/><rect x="8" y="26" width="14" height="7" rx="2" fill="#ffe07a"/><rect x="8" y="26" width="32" height="7" rx="2" fill="none" stroke="{O}" stroke-width="1.8"/>' + f'<path d="M40 28L48 24M40 31L48 35" stroke="#6a6a80" stroke-width="2.6" stroke-linecap="round"/>' + hammer(30, 15, .8, 30) + sparks([(14, 20, .8), (22, 40, .7), (12, 38, .6)]),
'sf_honededge': B('he', VI) + blade('he1', 22, 26, 1.05, 30, '#f0e8ff', '#8a6ac8', '#c890ff') + f'<rect x="28" y="36" width="18" height="6" rx="2" fill="#6a7a8a" stroke="{O}" stroke-width="1.6"/>' + sparks([(33, 31, .8), (40, 29, .6)]),
'sf_platefit': B('pf', VI) + chest('pf1', 23, 28, 1.15) + hammer(40, 20, .7, 40) + f'<circle cx="18" cy="22" r="1.5" fill="#ffcf6a" stroke="{O}" stroke-width=".8"/><circle cx="28" cy="22" r="1.5" fill="#ffcf6a" stroke="{O}" stroke-width=".8"/>',
'sf_helmsmith': B('hs', VI) + helmet('hs1', 22, 30, 1.1) + hammer(40, 18, .7, 35) + spark(33, 22, .9),
'sf_scraphaul': B('sc', GO) + ''.join(f'<path {tr(x, y, 1, r)} d="M-5 -3L5 -4L4 4L-4 3Z" fill="{c}" stroke="{O}" stroke-width="1.3"/>' for x, y, r, c in [(17, 36, 15, '#8a9ab0'), (27, 38, -20, '#c890ff'), (37, 35, 30, '#b0b8c8'), (22, 28, 50, '#9a7a5a'), (33, 28, -10, '#8a9ab0')]) + f'<path d="M12 18Q27 8 42 18" stroke="{O}" stroke-width="4" fill="none"/><path d="M12 18Q27 8 42 18" stroke="#ffcf6a" stroke-width="2" fill="none"/>' + head(42, 18, 50),
# ---------- Uncommon ----------
'raise_banner': B('rb', GO) + f'<rect x="10" y="36" width="34" height="7" rx="1.5" fill="#7a4a1a" stroke="{O}" stroke-width="1.6"/>' + banner('rb1', 22, 23, 1.15, '#a87aff', '#4a2a88') + hammer(40, 28, .55, 20),
'sf_anviloath': B('ao', BL) + anvil('ao1', 27, 38, 1) + f'<path d="M27 30V12" stroke="#ffcf6a" stroke-width="2.4"/>' + rshield('ao2', 27, 14, .55, '#9ad0ff', '#2a5ab0') + rshield('ao3', 12, 24, .45, '#9ad0ff', '#2a5ab0') + rshield('ao4', 42, 24, .45, '#9ad0ff', '#2a5ab0'),
'sf_bulwarkslam': B('bs', RD) + shield('bs1', 24, 28, 1.35, '#9ad0ff', '#2a5ab0', 'boss', -20) + f'<path d="M38 14L46 10M40 22L49 22M38 30L46 34" stroke="#ff8a4a" stroke-width="2.2" stroke-linecap="round"/>',
'sf_challenge': B('ch', RD) + figure(27, 33, 1.15, '#b84a4a') + f'<path d="M14 16L19 21M40 16L35 21M27 10V16" stroke="#ffe27a" stroke-width="2.4" stroke-linecap="round"/>' + f'<path d="M20 30L34 30" stroke="#ffcf6a" stroke-width="2.4" stroke-linecap="round"/>',
'sf_shieldecho': B('se', BL) + rshield('se1', 19, 27, 1.0, '#9ad0ff', '#2a5ab0') + f'<g opacity=".7">{rshield("se2", 36, 27, .85, "#c8e8ff", "#4a7ac8", "#9ad0ff")}</g>' + ring(36, 27, 13, '#9ad0ff', 1.2, .5, '2 2'),
'sf_swiftboots': B('sb', GO) + boot('sb1', 24, 28, 1.2) + f'<path d="M36 18H46M38 25H48M36 32H44" stroke="#7ae8ff" stroke-width="2" stroke-linecap="round"/>' + spark(14, 14, .8, '#7ae8ff'),
'sf_reforge': B('rf', GO) + f'<path d="M14 26A13 13 0 0 1 40 22" stroke="{O}" stroke-width="5" fill="none"/><path d="M14 26A13 13 0 0 1 40 22" stroke="#ffcf6a" stroke-width="2.6" fill="none"/><path d="M40 30A13 13 0 0 1 14 34" stroke="{O}" stroke-width="5" fill="none"/><path d="M40 30A13 13 0 0 1 14 34" stroke="#c890ff" stroke-width="2.6" fill="none"/>' + head(40, 22, 70) + head(14, 34, 250, '#c890ff') + spark(27, 28, 1.3),
'sf_meltdown': B('md', GO) + crucible('md1', 27, 34, 1.3) + rshield('md2', 27, 14, .5, '#9ad0ff', '#2a5ab0') + f'<path d="M23 21Q27 25 31 21" stroke="#ff9a2a" stroke-width="2" fill="none"/>',
'sf_hardened': B('hd', BL) + f'<rect x="10" y="18" width="34" height="16" rx="2" fill="#7a8aa0" stroke="{O}" stroke-width="1.8"/><path d="M10 26H44" stroke="#4a5a70" stroke-width="1.4"/>' + gl('M13 21H40') + crystal(27, 38, .7),
'sf_qualitycheck': B('qc', VI) + rshield('qc1', 20, 28, .95, '#d8c0ff', '#7a4ac8', '#c890ff') + ring(35, 22, 7, '#ffe27a', 2.6, 1) + f'<path d="M40 27L47 34" stroke="{O}" stroke-width="5" stroke-linecap="round"/><path d="M40 27L47 34" stroke="#8a5a2a" stroke-width="2.6" stroke-linecap="round"/>' + f'<path d="M32 22L34.5 24.5L38.5 19.5" stroke="#7ad04a" stroke-width="2" fill="none" stroke-linecap="round"/>',
'sf_sparkfall': B('sf', RD) + hammer(27, 18, 1.15, -25, '#ffcf6a') + sparks([(12, 34, 1), (20, 42, .8), (36, 42, .9), (44, 34, .7), (28, 44, .6)]),
# ---------- Rare ----------
'soul_interception': B('si', BL) + shield('si1', 22, 28, 1.25, '#7ab0ff', '#1a4a9a') + f'<g opacity=".85">{shield("si2", 32, 26, 1.1, "#c8a8ff", "#5a3a9a")}</g>' + arrow('M46 12Q40 22 35 20') + head(35, 20, 160),
'emergency_forge': B('ef', RD) + rshield('ef1', 27, 28, 1.45, '#d8c0ff', '#7a4ac8', '#c890ff') + crack('M20 16L25 24L21 30L26 40') + flame(34, 30, .5, '#c890ff', '#fff0ff'),
'sf_soulrampart': B('rp', BL) + f'<path d="M8 40V22H14V26H20V22H26V26H32V22H38V26H44V22H46V40Z" fill="#6a7ab8" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/>' + gl('M11 30H43') + wisp(18, 14, .55) + wisp(36, 14, .55, '#a8d8ff'),
'sf_soulaegis': B('sa', TE) + figure(27, 32, 1.05, '#4a8a8a') + ring(27, 28, 15, '#5ff0e0', 2.4, .9) + ring(27, 28, 19, '#5ff0e0', 1.2, .45, '3 3'),
'sf_ironretort': B('ir', RD) + rshield('ir1', 27, 28, 1.2, '#b0b8c8', '#4a5468', '#ff6a4a') + ''.join(f'<path {tr(27, 28, 1, a)} d="M14 0L20 -2L20 2Z" fill="#ff6a4a" stroke="{O}" stroke-width="1"/>' for a in range(0, 360, 60)),
'master_smith': B('ms', GO) + chest('ms1', 27, 32, 1.1, '#ffd08a', '#c0601a') + hammer(27, 12, .8, 90, '#ffe08a') + sparks([(14, 20, .8), (40, 20, .8)]),
'personal_commission': B('pc', GO) + gift('pc1', 21, 30, 1.0) + rshield('pc2', 38, 32, .62, '#d8c0ff', '#7a4ac8', '#c890ff') + f'<rect x="12" y="10" width="14" height="5" rx="1" fill="#f0e0c0" stroke="{O}" stroke-width="1.1"/><circle cx="26" cy="12.5" r="2.6" fill="#c83a3a" stroke="{O}" stroke-width="1"/>',
'sf_reinforced': B('ri', BL) + chest('ri1', 27, 28, 1.35, '#a8c8f0', '#2a4a88', '#ffe066') + ''.join(f'<circle cx="{x}" cy="{y}" r="1.4" fill="#ffe066" stroke="{O}" stroke-width=".7"/>' for x, y in [(15, 20), (39, 20), (16, 38), (38, 38)]) + crystal(43, 41, .45),
'sf_shatteredguard': B('sd', BL) + f'<g {tr(-3, 0, 1, -8)}>{shield("sd1", 22, 28, 1.25, "#ffe08a", "#b0700a")}</g>' + f'<g {tr(5, 2, 1, 10)}><path d="M30 16L40 20Q40 33 32 40L33 30L29 24Z" fill="#d8a040" stroke="{O}" stroke-width="1.6" stroke-linejoin="round"/></g>' + sparks([(36, 12, .7), (44, 26, .6)], '#9ad0ff'),
'sf_lastingcraft': B('lc', GO) + rshield('lc1', 24, 28, 1.25, '#ffe08a', '#b0700a', '#c890ff') + crystal(40, 36, .6) + crystal(42, 18, .45, '#c890ff', '#7a4ac8'),
'sf_reclamation': B('rc', GO) + crucible('rc1', 19, 34, .9) + f'<path d="M28 30Q34 22 32 16" stroke="#ff9a2a" stroke-width="2.4" fill="none"/>' + helmet('rc2', 38, 18, .7, '#ffe08a', '#a0600a', '#c890ff') + spark(29, 12, .8),
# ---------- Epic ----------
'full_equipment': B('fe', GO) + f'<rect x="7" y="38" width="40" height="6" rx="1.5" fill="#7a4a1a" stroke="{O}" stroke-width="1.6"/>' + chest('fe1', 17, 28, .7) + blade('fe2', 37, 25, .75, 15) + rshield('fe3', 27, 32, .55, '#d8c0ff', '#7a4ac8', '#c890ff'),
'recycling_forge': B('rg', GO) + crucible('rg1', 27, 30, 1.25, melt='#c890ff') + f'<path d="M12 18A15 15 0 0 1 40 14" stroke="#7ad04a" stroke-width="2.2" fill="none"/>' + head(40, 14, 50, '#7ad04a') + rshield('rg2', 27, 22, .35, '#d8c0ff', '#7a4ac8'),
'sf_finalstrike': B('fs', RD) + blade('fs1', 27, 25, 1.15, 0, '#ffe08a', '#b0700a') + crack('M24 10L28 14L25 18L29 22') + sparks([(14, 12, 1), (40, 12, 1), (12, 34, .8), (42, 34, .8)], '#ff9a4a'),
'sf_phoenixforge': B('ph', RD) + f'<path d="M27 40Q14 34 8 20Q18 26 22 22Q16 14 18 8Q24 16 27 16Q30 16 36 8Q38 14 32 22Q36 26 46 20Q40 34 27 40Z" fill="#ff7a2a" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 36Q20 30 20 24Q25 27 27 26Q29 27 34 24Q34 30 27 36Z" fill="#ffe07a"/>' + rshield('ph1', 27, 27, .4, '#d8c0ff', '#7a4ac8'),
'sf_armory': B('ar', GO) + f'<rect x="8" y="10" width="38" height="34" rx="2" fill="#5a3a1a" stroke="{O}" stroke-width="1.8"/><path d="M8 27H46" stroke="{O}" stroke-width="1.6"/>' + ''.join(rshield(f'ar{i}', x, y, .42, '#d8c0ff', '#7a4ac8', '#c890ff') for i, (x, y) in enumerate([(16, 19), (27, 19), (38, 19), (16, 36), (27, 36), (38, 36)])),
'sf_soulbastion': B('sn', BL) + f'<path d="M10 44V18L14 14L18 18V24H22V12L27 7L32 12V24H36V18L40 14L44 18V44Z" fill="#7a8ab8" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M23 44V34Q27 30 31 34V44Z" fill="#2a1a48" stroke="{O}" stroke-width="1.4"/>' + flame(27, 20, .35, '#c890ff', '#fff') + gl('M13 22V40'),
'sf_shieldquake': B('sq', RD) + rshield('sq1', 27, 24, 1.05, '#9ad0ff', '#2a5ab0') + crack('M6 42L14 38L20 44L27 38L34 44L40 38L48 42', '#ffcf6a', 2.2) + crack('M6 42L14 38L20 44L27 38L34 44L40 38L48 42', O, .7),
'sf_bulwarkpact': B('bp', BL) + shield('bp1', 18, 28, 1.0, '#9ad0ff', '#2a5ab0') + shield('bp2', 36, 28, 1.0, '#c8a8ff', '#5a3a9a') + f'<path d="M24 28H30" stroke="#ffcf6a" stroke-width="3" stroke-linecap="round"/>' + ring(27, 28, 4, '#ffcf6a', 1.6, 1),
'sf_sanctuary': B('su', TE) + f'<path d="M7 40Q27 0 47 40Z" fill="#5ff0e0" fill-opacity=".22" stroke="#5ff0e0" stroke-width="2"/>' + figure(17, 33, .7, '#4a6ab8') + figure(27, 31, .75, '#b84a4a') + figure(37, 33, .7, '#4a8a5a'),
'sf_titansvow': B('tv', GO) + f'<path d="M14 44L18 24Q27 18 36 24L40 44Z" fill="#7a5a3a" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="27" cy="16" r="7" fill="#c8a080" stroke="{O}" stroke-width="1.8"/>' + f'<path d="M12 22L6 12M42 22L48 12" stroke="#ffcf6a" stroke-width="3" stroke-linecap="round"/>' + crystal(27, 34, .5, '#ff6a4a', '#a02a1a'),
# ---------- Legendary ----------
'guardian_of_souls': B('gs', VI) + shield('gs1', 27, 29, 1.3, '#ffe08a', '#b0700a', 'flame') + wisp(11, 20, .7) + wisp(43, 20, .7, '#a8e8ff'),
'sf_soulsanctum': B('sm', VI) + f'<path d="M10 42V24Q27 6 44 24V42Z" fill="#3a2a68" stroke="{O}" stroke-width="1.8"/><path d="M14 42V26Q27 12 40 26V42" fill="none" stroke="#c890ff" stroke-width="1.6"/>' + figure(20, 34, .6, '#4a6ab8') + figure(34, 34, .6, '#b84a4a') + rshield('sm1', 27, 22, .5, '#ffe08a', '#b0700a'),
'sf_unbrokenvigil': B('uv', RD) + figure(27, 28, 1.05, '#5a5a78') + rshield('uv1', 27, 33, .65, '#ffe08a', '#b0700a', '#ff6a4a') + f'<path d="M18 12A10 10 0 0 1 36 12" stroke="#ffe066" stroke-width="2.4" fill="none"/>' + text_num(27, 48.5, '1'),
'legendary_forge': B('lf', GO) + anvil('lf1', 27, 34, 1.25, '#ffe08a', '#a0600a') + hammer(32, 13, .75, 50, '#ffe08a') + sparks([(10, 18, 1.1), (44, 22, 1), (16, 10, .8), (40, 40, .7)]),
'enduring_forge': B('ed', GO) + anvil('ed1', 24, 37, .95, '#ffe08a', '#a0600a') + crystal(38, 18, .9) + ring(38, 18, 11, '#ffe066', 1.2, .5),
'sf_heartforge': B('hf', VI) + f'<path d="M27 44Q8 30 10 19Q12 10 20 11Q25 12 27 18Q29 12 34 11Q42 10 44 19Q46 30 27 44Z" fill="#c83a5a" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/>' + anvil('hf1', 27, 28, .55, '#ffe08a', '#a0600a') + gl('M14 18Q15 14 19 14'),
'sf_colossus': B('co', GO) + f'<path d="M12 46L15 26Q27 16 39 26L42 46Z" fill="#8a6a4a" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/><rect x="19" y="8" width="16" height="14" rx="3" fill="#a88a6a" stroke="{O}" stroke-width="1.8"/><rect x="22" y="13" width="10" height="3" fill="#c890ff"/>' + flame(27, 34, .45, '#ff9a2a', '#ffe07a') + blade('co1', 46, 26, .55, 20),
}
