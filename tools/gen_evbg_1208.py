# Neue Event-Szenen 08.12. (Ueberarbeitung der schwachen Hintergruende). Erzeugt ev2/c30/evbg_1208.js.
# python3 tools/gen_evbg_1208.py   (Vorschau: /tmp/evbgw/prev.py)
import json, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from evbg_kit import Scene, n, cr_path, OL, taper, leaf

SCENES = {}
def scene(fn): SCENES[fn.__name__] = fn; return fn

# kleine eigene Animationen (werden vom Modul einmal als <style> eingehaengt)
EXTRA_CSS = (
  '.b8-sway{animation:b8Sway 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}'
  '@keyframes b8Sway{to{transform:skewX(-2.5deg)}}'
  '.b8-bob{animation:b8Bob 4.5s ease-in-out infinite alternate}'
  '@keyframes b8Bob{to{transform:translateY(6px)}}'
  '.b8-drift{animation:b8Drift 14s ease-in-out infinite alternate}'
  '@keyframes b8Drift{to{transform:translateX(-40px)}}'
  '.b8-smoke{animation:b8Smoke 7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}'
  '@keyframes b8Smoke{to{transform:skewX(4deg) scaleY(1.03)}}'
  '.b8-shim{animation:b8Shim 3.6s ease-in-out infinite}'
  '@keyframes b8Shim{0%,100%{opacity:.25}50%{opacity:.7}}'
  '.b8-whirl{animation:b8Whirl 3.2s linear infinite;opacity:0}'
  '@keyframes b8Whirl{0%{opacity:0;transform:translate(0,0) rotate(0)}15%{opacity:.95}100%{opacity:0;transform:translate(-520px,60px) rotate(300deg)}}'
  '.b8-ring{animation:b8Ring 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}'
  '@keyframes b8Ring{0%,100%{transform:scale(1)}50%{transform:scale(.9)}}'
)

def trunk_path(x, yb, wb, wt, top, lean=0):
  """Stamm mit Wurzelfuss."""
  return (f'M{n(x - wb)} {n(yb)}Q{n(x - wt * 1.1)} {n(yb - 60)} {n(x - wt + lean * .4)} {n((yb + top) / 2)}L{n(x - wt * .9 + lean)} {n(top)}'
          f'L{n(x + wt * .9 + lean)} {n(top)}L{n(x + wt + lean * .4)} {n((yb + top) / 2)}Q{n(x + wt * 1.1)} {n(yb - 60)} {n(x + wb)} {n(yb)}Z')

def fern(s, x, y, size, col, flip=1, dark=None):
  o = ''
  for i, a in enumerate([-70, -45, -20, 5, 30]):
    L = size * (1 - abs(a + 20) / 140)
    ang = math.radians(a - 90 * 0 - 0) ; ex = x + flip * math.sin(math.radians(a + 20)) * L; ey = y - math.cos(math.radians(a + 20)) * L
    cx_, cy_ = x + flip * (ex - x) * .3 - flip * L * .1, y - L * .7
    o += f'<path d="M{n(x)} {n(y)}Q{n(cx_)} {n(cy_)} {n(ex)} {n(ey)}" stroke="{OL}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    o += f'<path d="M{n(x)} {n(y)}Q{n(cx_)} {n(cy_)} {n(ex)} {n(ey)}" stroke="{col}" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    for k in range(1, 8):
      t = k / 8; px = (1 - t) ** 2 * x + 2 * (1 - t) * t * cx_ + t * t * ex; py = (1 - t) ** 2 * y + 2 * (1 - t) * t * cy_ + t * t * ey
      lf = L * .16 * (1 - t * .7)
      for sg in (-1, 1):
        o += f'<path d="M{n(px)} {n(py)}q{n(sg * lf * .5)} {n(-lf * .2)} {n(sg * lf)} {n(lf * .35)}q{n(-sg * lf * .45)} {n(lf * .05)} {n(-sg * lf)} {n(-lf * .35)}Z" fill="{col if sg > 0 or not dark else dark}" stroke="{OL}" stroke-width="1.5"/>'
  return o


def glowshape(d, fill, edge, glow, op=.85, tr=''):
  t = f' transform="{tr}"' if tr else ''
  return (f'<g{t}><path d="{d}" fill="none" stroke="{glow}" stroke-width="22" stroke-linejoin="round" opacity=".14"/>'
          f'<path d="{d}" fill="none" stroke="{glow}" stroke-width="10" stroke-linejoin="round" opacity=".22"/>'
          f'<path d="{d}" fill="{fill}" opacity="{op}" stroke="{edge}" stroke-width="3" stroke-linejoin="round"/></g>')
WOLF = ('M0 0L4 -42Q2 -62 22 -70L62 -72Q92 -74 112 -84L122 -106L128 -88L136 -102L140 -82Q158 -74 166 -62L154 -58Q142 -56 134 -58'
        'L122 -48L124 -2L112 -2L108 -38Q82 -38 64 -42L48 -2L36 -2L40 -46Q26 -46 20 -40L16 -2ZM22 -68Q-18 -64 -40 -28Q-12 -46 20 -50Z')
BEAR = ('M0 0L4 -52Q0 -92 42 -102Q92 -114 132 -98Q148 -112 166 -102L170 -90Q190 -82 188 -66L172 -62Q160 -54 150 -60L148 -2L132 -2'
        'L128 -40Q92 -34 62 -40L52 -2L36 -2L32 -42Q20 -40 18 -30L16 -2Z')
FALCON = ('M0 0Q-34 -30 -96 -26Q-60 -14 -34 -2Q-60 2 -82 14Q-44 14 -18 10Q-26 22 -22 40L-6 18Q0 22 6 18L22 40Q26 22 18 10'
          'Q44 14 82 14Q60 2 34 -2Q60 -14 96 -26Q34 -30 0 0ZM-6 -4Q0 -18 8 -6Z')
WOLF2 = ('M18 -62Q-10 -62 -30 -40Q-40 -26 -34 -18Q-22 -32 -2 -44L12 -24L8 0L20 0L26 -26Q34 -38 46 -40Q72 -42 98 -42L100 -20L98 0L110 0'
         'L114 -24L118 -44Q128 -54 132 -62Q138 -72 150 -68L174 -64Q180 -68 176 -74L156 -84L148 -94L150 -112L138 -98L132 -110L126 -92'
         'Q112 -82 100 -76Q70 -70 40 -68Q28 -66 18 -62Z')
STAG = ('M20 -118Q6 -110 10 -86Q14 -62 22 -48L17 -4L18 0L26 0L28 -40Q32 -58 42 -70Q80 -80 118 -76L124 -40L124 0L132 0L134 -44'
        'Q140 -70 146 -88Q156 -112 170 -140Q178 -152 192 -156L206 -162Q210 -168 202 -172L186 -178L182 -198L172 -180Q162 -172 156 -160'
        'Q146 -136 126 -122Q80 -116 20 -118Z')
STAG_FAR = 'M34 -70L40 -36L38 0L45 0L48 -40Q48 -60 52 -72ZM108 -74L110 0L117 0L120 -72Z'
ANTLER = ('M184 -178Q178 -210 160 -236Q150 -252 154 -272M176 -206Q192 -220 198 -242M164 -232Q180 -246 184 -266M180 -190Q198 -192 208 -206')
ANTLER2 = 'M190 -176Q194 -206 206 -230Q214 -246 208 -264M196 -204Q214 -210 226 -226M204 -228Q220 -236 230 -254'

# ======================= WALD =======================
@scene
def spring():
  s = Scene('sp', 801)
  s.sky([(0, '#0a2436'), (.38, '#185048'), (.62, '#4a9a6a'), (.75, '#6ab87a'), (1, '#2a6a3a')])
  s.glow(1080, 430, 620, 380, '#b8ffc0', .35)
  s.ridge(410, 26, '#3e8a66', stroke='#2e6e50', sw=2)
  s.add(s.pines(30, 430, 130, 220, '#3a8060', ol='#2c6a4c', sw=1.5))
  s.add(s.fog(360, 140, '#b8f0c8', .28))
  s.add(s.pines(22, 470, 170, 270, '#24604a', ol='#163e2e', sw=2))
  s.add(s.fog(420, 120, '#a8e8b8', .2))
  s.add(s.pines(12, 512, 230, 340, '#143e2c', dark='#0a2a1c', sw=3, skip=(960, 1280)))
  s.ridge(522, 12, s.lin('gr', [(0, '#3a8a3e'), (.4, '#22602c'), (1, '#0c2614')]), sw=3)
  # Lichtstrahlen durchs Blattwerk
  s.add(s.rays(1180, -40, [100, 108, 116, 124], 760, '#c8ffd0', .13, 70))
  # der aelteste Baum
  bark = s.lin('bark', [(0, '#2a1a0e'), (.35, '#5a3c22'), (.6, '#6a4a2a'), (1, '#24160a')], x2=1, y2=0)
  tx = 1110
  s.add(f'<path d="M{tx - 210} 690Q{tx - 120} 660 {tx - 100} 600Q{tx - 92} 420 {tx - 70} 250Q{tx - 60} 150 {tx - 150} 70Q{tx - 70} 110 {tx - 40} 170Q{tx - 30} 80 {tx - 60} -20L{tx + 120} -20Q{tx + 70} 90 {tx + 60} 170Q{tx + 120} 100 {tx + 220} 80Q{tx + 110} 160 {tx + 90} 260Q{tx + 100} 420 {tx + 110} 600Q{tx + 140} 660 {tx + 230} 700Z" fill="{bark}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  for dx, c in [(-50, '#24160a'), (-12, '#2e1c0e'), (30, '#24160a'), (62, '#2e1c0e')]:
    s.add(f'<path d="M{tx + dx} 610Q{tx + dx - 10} 450 {tx + dx + 6} 300Q{tx + dx + 10} 220 {tx + dx - 4} 160" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>')
  s.add(f'<path d="M{tx - 70} 560Q{tx - 80} 420 {tx - 58} 280" stroke="#a07a4a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".3"/>')
  # Hoehlung mit Quelle
  s.add(f'<path d="M{tx - 46} 640Q{tx - 50} 540 {tx + 4} 520Q{tx + 56} 540 {tx + 52} 640Z" fill="#0a1a10" stroke="{OL}" stroke-width="4"/>')
  s.glow(tx + 3, 600, 60, 70, '#a8ffb8', .7, cls='shx-lglow')
  # Krone
  s.add(s.crown(tx + 20, 40, 300, 150, ('#15452a', '#22663a', '#38884a'), 26))
  # Wurzeln
  for (x0, y0, x1, y1, w, bd) in [(tx - 70, 600, tx - 330, 712, 40, -30), (tx - 50, 630, tx - 190, 724, 34, 20), (tx + 80, 600, tx + 300, 700, 40, 30), (tx + 60, 630, tx + 170, 724, 30, -20)]:
    s.add(f'<path d="{taper(x0, y0, x1, y1, w, 4, bd)}" fill="#4a3018" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>')
  # Quellbecken
  pool = s.rad('pool', [(0, '#ffffff'), (.35, '#b0ffc4'), (.75, '#3ac870'), (1, '#127040')])
  s.glow(tx, 640, 420, 200, '#8affa8', .75, cls='shx-lglow')
  s.add(f'<ellipse cx="{tx}" cy="655" rx="150" ry="30" fill="{pool}" stroke="{OL}" stroke-width="4"/>')
  for (sx, sy, sr) in [(tx - 160, 660, 22), (tx - 120, 676, 16), (tx + 140, 670, 20), (tx + 175, 655, 14), (tx - 60, 684, 13), (tx + 60, 686, 15)]:
    s.add(f'<ellipse cx="{sx}" cy="{sy}" rx="{sr * 1.3}" ry="{sr * .8}" fill="#5a6a5a" stroke="{OL}" stroke-width="3"/><ellipse cx="{sx - 3}" cy="{sy - sr * .35}" rx="{sr * .8}" ry="{sr * .3}" fill="#9adca8" opacity=".45"/>')
  s.add(f'<ellipse class="b8-shim" cx="{tx - 30}" cy="650" rx="60" ry="7" fill="#fff" opacity=".35"/>')
  s.add(s.rays(tx, 655, [-80, -95, -105, -70], 420, '#b8ffc8', .16, 40))
  # vorne links: Birke, moosiger Fels, Farne
  s.add(f'<path d="M66 724L80 380Q86 300 76 200L104 200Q112 300 106 380L104 724Z" fill="#dcd8c8" stroke="{OL}" stroke-width="4"/>')
  for y in range(250, 700, 52): s.add(f'<path d="M{82 + (y % 3) * 4} {y}h12" stroke="#2a2620" stroke-width="4" stroke-linecap="round"/>')
  s.add(f'<path d="M96 210L98 690" stroke="#a8a494" stroke-width="5" opacity=".6"/>')
  s.add(s.crown(90, 170, 170, 110, ('#1a5030', '#28703e', '#40944e'), 18))
  s.add(s.rock(190, 714, 250, 120, '#46584a', '#26322a', '#9ab0a0'))
  s.add(f'<path d="M80 640Q150 596 230 600Q280 604 306 640Q240 624 190 626Q130 628 80 640Z" fill="#3a8a48" stroke="{OL}" stroke-width="3"/>')
  s.add(s.plant(40, 724, 190, '#2e7a3e', '#1f5a2c', 9, 150) + s.plant(300, 724, 150, '#2a6e38', '#1c522a', 7, 130))
  s.add(s.plant(1250, 724, 170, '#2a6e38', '#1c522a', 8, 140) + s.plant(900, 726, 110, '#24602f', '#184a24', 6, 120))
  s.add(s.tufts(40, 690, 720, '#1a4424', 0, 1280))
  for (fx, fy, fc) in [(tx - 230, 690, '#8ad8ff'), (tx - 250, 700, '#b8a8ff'), (tx + 230, 684, '#8ad8ff'), (330, 690, '#b8a8ff'), (360, 700, '#8ad8ff')]:
    s.add(f'<path d="M{fx} 724Q{fx - 2} {fy + 14} {fx + 2} {fy}" stroke="#2a6a3a" stroke-width="3" fill="none"/><circle cx="{fx + 2}" cy="{fy}" r="14" fill="{fc}" opacity=".25" class="shx-glint"/><circle cx="{fx + 2}" cy="{fy}" r="5" fill="{fc}" stroke="{OL}" stroke-width="2"/>')
  s.add(s.motes(34, '#c8ff9a', 0, 1280, 180, 660, glow=True))
  s.vignette(.7)
  return s.svg()

@scene
def altar():
  s = Scene('al', 802)
  s.sky([(0, '#1a0618'), (.4, '#4a0e22'), (.68, '#8a1e26'), (.8, '#a8322a'), (1, '#3a0c12')])
  s.moon(1050, 150, 64, '#ffd0b8', '#e07a6a', '#ff5a4a', 3.6, .4)
  s.add(s.pines(30, 420, 130, 220, '#5a1622', ol='#4a1020', sw=1.5))
  s.add(s.fog(350, 150, '#ff6a5a', .22))
  s.add(s.pines(18, 470, 190, 290, '#3a0c16', ol='#22060c', sw=2))
  s.add(s.fog(420, 120, '#d83a3a', .2))
  s.add(s.pines(10, 520, 260, 380, '#1e060c', dark='#0e0206', sw=3, skip=(-60, 330)))
  s.ridge(530, 10, s.lin('gr', [(0, '#4a1418'), (1, '#140406')]), sw=3)
  # toter Baum rechts mit kriechenden Wurzeln
  s.add(f'<path d="M1150 724Q1160 560 1140 440Q1120 360 1070 300L1090 292Q1130 330 1150 380Q1150 280 1110 200L1132 196Q1170 270 1172 350Q1200 270 1250 230L1262 246Q1210 300 1196 400Q1190 560 1220 724Z" fill="#1a0a0e" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  for (x0, y0, x1, y1, w, b) in [(1160, 700, 860, 690, 26, -24), (1150, 710, 980, 724, 20, 14), (1200, 700, 1290, 680, 22, 10), (900, 692, 760, 714, 10, 8)]:
    s.add(f'<path d="{taper(x0, y0, x1, y1, w, 3, b)}" fill="#160608" stroke="{OL}" stroke-width="3"/>')
  # Altar links
  s.glow(170, 560, 330, 260, '#ff3a3a', .55, cls='shx-lglow')
  stone = s.lin('st', [(0, '#7a6a72'), (1, '#3a2c34')])
  s.add(f'<path d="M40 700L60 600L290 600L310 700Z" fill="#3a2c34" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M60 610L76 520L276 520L290 610Z" fill="{stone}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M50 530L300 530L292 500L58 500Z" fill="#8a7a82" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M66 506L286 506" stroke="#c8b8c0" stroke-width="2" opacity=".35"/>')
  for (x, c) in [(120, '#ff4a4a'), (176, '#ff4a4a'), (232, '#ff4a4a')]:
    s.add(f'<path d="M{x - 10} 560l10 -16l10 16l-10 16z" fill="none" stroke="{c}" stroke-width="2.5" opacity=".7" class="shx-glint"/>')
  # Wurzeln um den Altar
  for (x0, y0, x1, y1, w, b) in [(20, 720, 110, 500, 26, 40), (330, 720, 230, 496, 26, -40), (0, 640, 70, 520, 18, -30), (350, 660, 284, 540, 16, 26), (110, 500, 170, 470, 12, -20), (230, 496, 196, 462, 12, 20)]:
    s.add(f'<path d="{taper(x0, y0, x1, y1, w, 3, b)}" fill="#1a0608" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/><path d="{taper(x0, y0, x1, y1, w * .3, 1, b)}" fill="#5a1a1e" opacity=".5"/>')
  for i, (x, y, c) in enumerate([(120, 480, '#3aff8a'), (175, 462, '#5aa8ff'), (230, 482, '#c86aff'), (148, 500, '#ffd23a'), (205, 502, '#ff5a5a')]):
    s.add(f'<circle cx="{x}" cy="{y}" r="22" fill="{c}" opacity=".28" class="shx-glint" style="animation-delay:-{i}s"/><path d="M{x} {y - 14}l12 10l-12 18l-12 -18z" fill="{c}" stroke="{OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M{x - 3} {y - 8}l-4 5" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>')
  s.add(s.tufts(30, 680, 720, '#2a0a10', 0, 1280))
  s.add(s.motes(26, '#ff8a6a', 0, 1280, 200, 660))
  s.vignette(.72)
  return s.svg()

def tube(pts, w0, w1):
  """Spitz zulaufender Koerper entlang einer Mittellinie (w0 Schwanz -> w1 Hals)."""
  L, R = [], []
  for i, (x, y) in enumerate(pts):
    a_ = pts[max(0, i - 1)]; b_ = pts[min(len(pts) - 1, i + 1)]
    dx, dy = b_[0] - a_[0], b_[1] - a_[1]; d = math.hypot(dx, dy) or 1
    w = (w0 + (w1 - w0) * (i / (len(pts) - 1)) ** .7) / 2
    L.append((x - dy / d * w, y + dx / d * w)); R.append((x + dy / d * w, y - dx / d * w))
  return cr_path(L) + 'L' + cr_path(R[::-1])[1:] + 'Z'

def spirit_glow(d, fill, edge, glow, tr='', op=.92):
  t = f' transform="{tr}"' if tr else ''
  return (f'<g{t}><path d="{d}" fill="none" stroke="{glow}" stroke-width="26" stroke-linejoin="round" opacity=".12"/>'
          f'<path d="{d}" fill="none" stroke="{glow}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>'
          f'<path d="{d}" fill="{fill}" opacity="{op}" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>'
          f'<path d="{d}" fill="none" stroke="{edge}" stroke-width="1.6" stroke-linejoin="round" opacity=".7"/></g>')

WOLF_SIT = ('M-50 -2Q-36 -16 -8 -12Q-14 -42 -2 -64Q8 -98 22 -122Q28 -136 32 -150L36 -162L41 -182L49 -164Q58 -163 66 -170L90 -188'
            'Q95 -184 90 -177L72 -160Q66 -150 60 -140Q56 -120 53 -100Q50 -80 52 -60L54 -8Q57 -1 64 0L42 0L42 -48Q38 -36 32 -26'
            'Q38 -10 32 0L2 0Q-8 0 -14 -2Q-30 4 -50 -2Z')
BEAR_WALK = ('M0 -40Q-2 -80 32 -94Q70 -106 104 -104Q124 -118 142 -106Q158 -98 168 -86Q178 -88 186 -82L190 -92L197 -80Q208 -72 216 -64'
             'Q221 -57 214 -53Q202 -48 190 -50Q180 -44 168 -44Q160 -30 158 -10L162 0L136 0L136 -26Q118 -36 96 -38Q82 -36 72 -28L76 0L50 0'
             'L47 -16Q30 -18 20 -6L18 0L-6 0Q-4 -20 0 -40Z')
HAWK = ('M0 -28Q6 -26 7 -15Q30 -17 60 -23Q90 -31 114 -27L104 -19L111 -14L100 -10L105 -4L92 -4Q60 2 26 6Q16 10 12 18L22 40'
        'Q0 47 -22 40L-12 18Q-16 10 -26 6Q-60 2 -92 -4L-105 -4L-100 -10L-111 -14L-104 -19L-114 -27Q-90 -31 -60 -23Q-30 -17 -7 -15Q-6 -26 0 -28Z')

def ghost(s, d, col, light, tr, nm, details=''):
    """halbtransparente Leuchtsilhouette: weicher Schein (Blur), Koerper mit Verlauf, feine helle Kante."""
    g = s.lin(nm, [(0, light, .85), (.55, col, .6), (1, col, .28)])
    return (f'<g transform="{tr}"><path d="{d}" fill="{col}" opacity=".55" filter="url(#{s.id("blur")})"/>'
            f'<path d="{d}" fill="{g}" stroke="{light}" stroke-width="2" stroke-linejoin="round"/>{details}</g>')

def hunt_variant(v):
    s = Scene('hu', 830 + (v == 'B'))
    s.defs.append(f'<filter id="{s.id("blur")}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>')
    s.defs.append(f'<filter id="{s.id("soft")}" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>')
    if v == 'A':
        sky = [(0, '#060d1c'), (.5, '#102a40'), (.78, '#21485a'), (1, '#2a5462')]; far = '#244a5a'; mid = '#163444'; near = '#0c2030'; mist = '#9ad0dc'; gr = ('#183a44', '#0a1a22')
        mx, my = 1120, 120
    else:
        sky = [(0, '#0a0818'), (.5, '#1e1a40'), (.78, '#363a66'), (1, '#40486e')]; far = '#343a62'; mid = '#22264a'; near = '#151834'; mist = '#b8b8e8'; gr = ('#262a4c', '#10122a')
        mx, my = 1120, 120
    s.sky(sky)
    s.stars(60, 0, 260, '#eef4ff', big=2)
    # Mond mit weichem Hof und zwei Wolkenbaendern
    s.glow(mx, my, 330, 300, '#d8ecff', .28)
    s.add(f'<circle cx="{mx}" cy="{my}" r="46" fill="{s.rad("moon", [(0, "#ffffff"), (.7, "#eef6ff"), (1, "#c8d8ec")], cx=.42, cy=.4, r=.62)}"/>')
    s.add(f'<circle cx="{mx - 14}" cy="{my - 8}" r="9" fill="#c8d8ec" opacity=".35"/><circle cx="{mx + 14}" cy="{my + 14}" r="6" fill="#c8d8ec" opacity=".3"/>')
    for (cx, cy, w) in [(mx - 120, my + 40, 260), (mx + 60, my + 70, 200), (300, 150, 320)]:
        s.add(f'<path d="M{cx - w / 2} {cy}Q{cx - w / 4} {cy - 18} {cx} {cy - 10}Q{cx + w / 4} {cy - 22} {cx + w / 2} {cy}Z" fill="{mist}" opacity=".16"/>')
    # Baumreihen ohne Kontur (Luftperspektive), runde Kronen + einzelne Tannen
    def treeline(base, hmin, hmax, col, seed, pines=6):
        r = s.R; o = ''
        x = -40
        while x < 1330:
            rr = r.uniform(hmin, hmax) * .5; o += f'<circle cx="{n(x)}" cy="{n(base - rr * .9)}" r="{n(rr)}"/>'; x += rr * r.uniform(.9, 1.4)
        for _ in range(pines): o += s.pine(r.uniform(0, 1280), base + 4, r.uniform(hmax * 1.1, hmax * 1.6), col, ol=None, donly=False).replace(f' fill="{col}"', '')
        return f'<g fill="{col}">{o}<rect x="-40" y="{base - 6}" width="1360" height="{740 - base}"/></g>'
    s.add(treeline(440, 70, 120, far, 1, 8))
    s.add(f'<path d="M-40 430Q320 400 640 420Q960 400 1320 430V480H-40Z" fill="{mist}" opacity=".14" filter="url(#{s.id("soft")})"/>')
    s.add(treeline(490, 90, 150, mid, 2, 6))
    s.add(f'<path d="M-40 486Q320 466 640 478Q960 462 1320 488V530H-40Z" fill="{mist}" opacity=".12" filter="url(#{s.id("soft")})"/>')
    # Lichtung
    s.add(f'<path d="{cr_path([(-40, 540), (300, 522), (640, 530), (980, 518), (1320, 536)])}L1320 760L-40 760Z" fill="{s.lin("gr", [(0, gr[0]), (1, gr[1])])}"/>')
    s.glow(640, 560, 560, 90, '#cfe8ff', .22)
    # Fels rechts fuer den Wolf
    s.add(f'<path d="M1040 600Q1060 556 1110 548Q1170 536 1230 552Q1280 560 1300 590V640H1040Z" fill="{near}"/><path d="M1080 556Q1150 538 1230 552" stroke="#a8c8e0" stroke-width="2" fill="none" opacity=".35"/>')
    # Vordergrund: dunkle Grasnarbe
    fg = cr_path([(-40, 690), (200, 676), (420, 694), (640, 700), (900, 684), (1120, 694), (1320, 680)]) + 'L1320 760L-40 760Z'
    s.add(f'<path d="{fg}" fill="{near}" opacity=".85"/>')
    s.add(s.tufts(26, 684, 704, near, 0, 1280, 12, 30))
    # Geister
    s.add(ghost(s, WOLF_SIT, '#ff3b3b', '#ffc4b8', 'translate(1140 560) scale(1.2 .95)', 'gw',
                f'<path d="M20 -118Q10 -80 8 -40M48 -104Q44 -70 46 -30" stroke="#ffd8d0" stroke-width="1.4" fill="none" opacity=".35"/><path d="M60 -166l7 -2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>'))
    s.add(ghost(s, BEAR_WALK, '#3c78ff', '#c4d8ff', 'translate(40 700) scale(1.08)', 'gb',
                f'<path d="M30 -88Q70 -98 104 -96M110 -40Q120 -60 140 -96" stroke="#d8e6ff" stroke-width="1.4" fill="none" opacity=".35"/><path d="M196 -70l6 -1" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>'))
    s.add(f'<g class="b8-bob">' + ghost(s, HAWK, '#ffc21a', '#fff0b8', 'translate(350 92) rotate(-6) scale(.88)', 'gf',
                f'<path d="M-96 -22Q-56 -14 -14 -8M96 -22Q56 -14 14 -8M-8 22L0 38M8 22L0 38" stroke="#fff4cc" stroke-width="1.3" fill="none" opacity=".4"/>') + '</g>')
    cl = [(760, 702), (820, 690), (880, 700), (940, 708), (1000, 696), (1040, 676), (1056, 650)]
    body = tube(cl, 2, 22)
    head = 'M1046 656Q1040 636 1052 626Q1068 618 1080 630Q1086 640 1074 650Q1062 658 1046 656Z'
    s.add(ghost(s, body + head, '#26d866', '#c4ffd4', '', 'gs',
                f'<path d="{cr_path([(x, y) for x, y in cl[1:-1]])}" stroke="#d8ffe0" stroke-width="1.4" fill="none" opacity=".4" stroke-dasharray="5 6"/><path d="M1066 632l5 1" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>'))
    # dezente Partikel
    s.add(s.motes(22, '#e8f6ff', 0, 1280, 200, 680, 1, 2))
    s.vignette(.6)
    return s.svg()

@scene
def hunt():
  return hunt_variant(HUNT_V)
HUNT_V = 'A'

@scene
def stag():
  s = Scene('st', 804)
  s.sky([(0, '#060c1c'), (.5, '#14243e'), (.75, '#2a3e56'), (1, '#121c2a')])
  s.stars(60, 0, 280, '#e8f0ff')
  s.add(s.pines(30, 420, 120, 210, '#22344a', ol='#1a2a3e', sw=1.5))
  s.add(s.fog(360, 130, '#8aa8c8', .16))
  s.add(s.pines(18, 470, 180, 280, '#142236', ol='#0a1424', sw=2))
  s.add(s.pines(8, 520, 260, 360, '#0a1422', dark='#04080e', sw=3, skip=(240, 1000)))
  s.ridge(520, 12, s.lin('gr', [(0, '#24384a'), (1, '#080e16')]), sw=3)
  # Lagerfeuer links mit Wilderern
  s.glow(170, 640, 360, 220, '#ff9a3a', .55, cls='shx-lglow')
  s.add(f'<path class="b8-smoke" d="M176 610Q150 540 178 480Q200 430 176 360Q160 320 178 270" stroke="#8a90a8" stroke-width="18" fill="none" stroke-linecap="round" opacity=".1"/>')
  s.add(f'<path d="M30 690L118 676L122 690L34 704Z" fill="#3a2414" stroke="{OL}" stroke-width="3"/><path d="M230 676L320 690L316 704L226 690Z" fill="#3a2414" stroke="{OL}" stroke-width="3"/>')
  for (x, flip) in [(84, 1), (268, -1)]:
    s.add(f'<g transform="translate({x} 684) scale({flip} 1)"><path d="M-34 0Q-40 -50 -22 -80Q-30 -112 -6 -126Q16 -132 26 -110Q32 -94 22 -80Q40 -50 34 0Z" fill="#1a1216" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>'
          f'<path d="M8 -116Q22 -112 22 -96Q18 -86 8 -88Z" fill="#0a0608"/><path d="M24 -106Q32 -92 22 -80Q40 -50 34 -2" stroke="#ff9a3a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>'
          f'<path d="M18 -64Q44 -70 60 -96" stroke="#1a1216" stroke-width="10" stroke-linecap="round"/><path d="M58 -94L84 -128" stroke="#4a3220" stroke-width="5" stroke-linecap="round"/></g>')
  s.add(f'<path d="M136 700L216 668M136 668L216 700" stroke="{OL}" stroke-width="14" stroke-linecap="round"/><path d="M136 700L216 668M136 668L216 700" stroke="#5a3418" stroke-width="9" stroke-linecap="round"/>')
  s.add(f'<g class="ev-flame"><path d="M146 690Q130 640 160 604Q156 634 176 640Q170 610 192 586Q216 636 206 690Z" fill="#ff7a22" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/><path d="M160 690Q154 656 174 632Q180 660 192 690Z" fill="#ffd060"/></g>')
  s.add(s.motes(10, '#ffb05a', 120, 240, 500, 650))
  # weisser Hirsch rechts in der Schlinge
  s.glow(1080, 560, 260, 220, '#e8f4ff', .35, cls='shx-lglow')
  s.add(f'<g transform="translate(1210 684) scale(-1.25 1.25)"><path d="{STAG_FAR}" fill="#b8c4d8" stroke="{OL}" stroke-width="3"/>'
        f'<path d="{ANTLER2}" stroke="{OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="{ANTLER2}" stroke="#bcb49c" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
        f'<path d="{STAG}" fill="#f4f8ff" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>'
        f'<path d="{ANTLER}" stroke="{OL}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="{ANTLER}" stroke="#ece4cc" stroke-width="4" fill="none" stroke-linecap="round"/>'
        f'<path d="M30 -112Q80 -116 124 -118" stroke="#fff" stroke-width="2.5" fill="none" opacity=".35"/><path d="M40 -72Q80 -80 116 -76" stroke="#c0cce0" stroke-width="6" fill="none" opacity=".6"/>'
        f'<circle cx="188" cy="-168" r="2.6" fill="{OL}"/><path d="M203 -168l4 1" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>'
        f'<path d="M20 -6Q40 -8 56 4" stroke="#8a6a3a" stroke-width="3" fill="none"/></g>')
  s.add(f'<path d="M1180 678Q1210 690 1238 700" stroke="#8a6a3a" stroke-width="3" fill="none"/><path d="M1236 686L1242 712" stroke="#4a3018" stroke-width="7" stroke-linecap="round"/>')
  s.add(s.plant(1270, 724, 140, '#1e3a4a', '#122a36', 7, 130) + s.plant(420, 724, 120, '#1e3a4a', '#122a36', 6, 120))
  s.add(s.tufts(40, 690, 720, '#0e1a24', 0, 1280))
  s.vignette(.72)
  return s.svg()

def mushroom(s, x, y, sc, cap='cap', glow=True):
  o = ''
  if glow: o += f'<ellipse cx="{n(x)}" cy="{n(y - 26 * sc)}" rx="{n(60 * sc)}" ry="{n(48 * sc)}" fill="{s.u("mglow")}" class="shx-lglow"/>'
  o += (f'<g transform="translate({n(x)} {n(y)}) scale({sc:.2f})"><path d="M-8 0Q-10 -24 -6 -34L6 -34Q10 -24 8 0Z" fill="#f4ecd8" stroke="{OL}" stroke-width="3"/>'
        f'<path d="M-30 -30Q-28 -62 0 -64Q28 -62 30 -30Q0 -22 -30 -30Z" fill="{s.u(cap)}" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>'
        f'<circle cx="-12" cy="-44" r="4" fill="#fff4fa"/><circle cx="8" cy="-50" r="3" fill="#fff4fa"/><circle cx="16" cy="-38" r="3.4" fill="#fff4fa"/><circle cx="-2" cy="-34" r="2.6" fill="#fff4fa"/>'
        f'<path d="M-20 -48Q-14 -58 -2 -60" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/></g>')
  return o

@scene
def fairyring():
  s = Scene('fr', 805)
  s.sky([(0, '#06141e'), (.45, '#10343a'), (.72, '#1e5a48'), (1, '#143a2a')])
  s.stars(40, 0, 220, '#e8fff0')
  s.rad('mglow', [(0, '#ffb8ee', .6), (.5, '#ff8ad8', .18), (1, '#ff8ad8', 0)])
  s.lin('cap', [(0, '#ffa8e0'), (.6, '#e040b0'), (1, '#8a1068')])
  s.add(s.pines(30, 430, 120, 200, '#1e5048', ol='#184038', sw=1.5))
  s.add(s.fog(360, 140, '#8ae8c0', .2))
  s.add(s.pines(16, 480, 170, 270, '#123a30', ol='#0a2620', sw=2))
  s.ridge(520, 10, s.lin('gr', [(0, '#3a8a46'), (.5, '#22602e'), (1, '#0c2614')]), sw=3)
  # Mondschein auf die Lichtung
  s.add(s.rays(380, -60, [58, 63, 68], 860, '#e8fff0', .12, 90))
  s.glow(640, 640, 640, 130, '#c8ffb0', .35)
  # Tiefenstaffelung (hinten -> vorne): Hintergrundwald, Lichtung mit Pilzring (y 560-680, Groesse nach Tiefe),
  # Vordergrundstaemme links/rechts (stehen auf dem Boden bei y 706, verdecken was dahinter liegt), grosse Pilze ganz vorne (y 716).
  ring = []
  for i in range(20):
    a = math.pi * 2 * i / 20 + .07
    x, y = 640 + math.cos(a) * 450, 618 + math.sin(a) * 62
    ring.append((y, x, .62 + (y - 556) / 124 * .5))
  s.add(f'<ellipse cx="640" cy="618" rx="450" ry="62" fill="none" stroke="#d8ffb0" stroke-opacity=".3" stroke-width="3" stroke-dasharray="4 12"/>')
  s.add(''.join(mushroom(s, x, y, sc) for y, x, sc in sorted(ring)))
  for (x, w) in [(70, 66), (1214, 74)]:
    s.add(f'<ellipse cx="{x}" cy="708" rx="{w * 1.9}" ry="16" fill="#061a0e" opacity=".55"/>')
    s.add(f'<path d="M{x - w * 1.7} 708Q{x - w * .9} 700 {x - w * .7} 640Q{x - w * .5} 560 {x - w * .45} 300L{x - w * .4} -20L{x + w * .4} -20L{x + w * .45} 300Q{x + w * .5} 560 {x + w * .7} 640Q{x + w * .9} 700 {x + w * 1.7} 708Q{x + w * .6} 696 {x + w * .3} 704Q{x} 690 {x - w * .3} 704Q{x - w * .6} 696 {x - w * 1.7} 708Z" fill="#2a1e14" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
    s.add(f'<path d="M{x - w * .2} 690Q{x - w * .25} 400 {x - w * .15} 100" stroke="#4a3620" stroke-width="4" fill="none" opacity=".6"/><path d="M{x + w * .15} 680Q{x + w * .2} 420 {x + w * .1} 60" stroke="#1a120a" stroke-width="5" fill="none"/>')
  s.add(s.crown(110, 20, 260, 120, ('#0e3020', '#17462c', '#24603a'), 20))
  s.add(s.crown(1180, 10, 280, 120, ('#0e3020', '#17462c', '#24603a'), 20))
  s.add(mushroom(s, 262, 718, 1.8) + mushroom(s, 330, 714, 1.15) + mushroom(s, 1030, 718, 1.7) + mushroom(s, 958, 712, 1.1))
  # Feenlichter
  for (x, y) in [(200, 470), (300, 400), (1000, 420), (1110, 500), (150, 560), (1180, 380), (960, 520), (340, 540)]:
    s.add(f'<g class="b8-bob" style="animation-delay:-{s.r(0, 4):.1f}s"><circle cx="{x}" cy="{y}" r="16" fill="#fff6b0" opacity=".25"/><path d="M{x} {y}q-12 -12 -16 -2q6 8 16 2zM{x} {y}q12 -12 16 -2q-6 8 -16 2z" fill="#e8fff8" opacity=".8"/><circle cx="{x}" cy="{y}" r="4" fill="#fffbe0"/></g>')
  s.add(s.motes(40, '#fff6b0', 0, 1280, 300, 690, glow=True))
  s.add(s.plant(10, 724, 150, '#2a6e38', '#1c522a', 7, 130) + s.plant(1275, 724, 150, '#2a6e38', '#1c522a', 7, 130))
  s.vignette(.7)
  return s.svg()

# ======================= NACHT =======================
@scene
def bargain():
  s = Scene('ba', 806)
  s.sky([(0, '#04020a'), (.5, '#1a0a2e'), (.78, '#3a1a52'), (1, '#120820')])
  s.glow(1080, 300, 520, 420, '#9a4aff', .28)
  s.ridge(470, 40, '#1c0e2c', stroke='#140a20', sw=2, peaks=[(300, 60, 200), (820, 90, 260)])
  s.add(s.fog(420, 120, '#8a5ad8', .2))
  s.ridge(560, 14, s.lin('gr', [(0, '#2a1840'), (1, '#08040e')]), sw=3)
  # Risse im Obsidianboden
  for (x0, y0, x1, y1) in [(560, 600, 820, 690), (700, 640, 520, 720), (900, 610, 1180, 690), (300, 640, 80, 700)]:
    s.add(f'<path d="M{x0} {y0}L{(x0 + x1) / 2 + 20} {(y0 + y1) / 2 - 8}L{x1} {y1}" stroke="#b87aff" stroke-width="7" opacity=".18" fill="none"/><path d="M{x0} {y0}L{(x0 + x1) / 2 + 20} {(y0 + y1) / 2 - 8}L{x1} {y1}" stroke="#e0c8ff" stroke-width="2" fill="none" class="ev-crack"/>')
  # zerbrochene Saeulen links
  for (x, h, w) in [(70, 360, 70), (230, 200, 60)]:
    col = s.lin(f'pil{x}', [(0, '#3a2a4a'), (.5, '#5a4870'), (1, '#24182e')], x2=1, y2=0)
    s.add(f'<path d="M{x - w / 2} 640L{x - w / 2} {640 - h}L{x - w * .1} {640 - h - 24}L{x + w * .2} {640 - h - 6}L{x + w / 2} {640 - h - 30}L{x + w / 2} 640Z" fill="{col}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
    for k in range(3): s.add(f'<path d="M{x - w / 2 + 12 + k * (w - 24) / 2} 630V{650 - h}" stroke="#1a1024" stroke-width="3" opacity=".6"/>')
    s.add(f'<rect x="{x - w / 2 - 10}" y="628" width="{w + 20}" height="24" fill="#2a1e36" stroke="{OL}" stroke-width="4"/>')
  # Kerzen
  for (x, y, h) in [(140, 660, 50), (170, 668, 34), (330, 656, 44), (1240, 664, 40)]:
    s.add(f'<rect x="{x - 7}" y="{y - h}" width="14" height="{h}" rx="2" fill="#d8c8e8" stroke="{OL}" stroke-width="2.5"/><circle cx="{x}" cy="{y - h - 10}" r="22" fill="#b87aff" opacity=".22" class="shx-lglow"/>'
          f'<path class="ev-flame" d="M{x} {y - h - 22}Q{x + 7} {y - h - 8} {x} {y - h - 2}Q{x - 7} {y - h - 8} {x} {y - h - 22}Z" fill="#d0a0ff" stroke="{OL}" stroke-width="1.5"/>')
  # Thron aus schwarzem Stein
  th = s.lin('thr', [(0, '#2a2236'), (.5, '#3e3450'), (1, '#16101e')], x2=1, y2=0)
  s.add(f'<path d="M1080 680L1080 520L1060 300L1090 250L1110 290L1140 200L1170 290L1190 250L1220 300L1200 520L1200 680Z" fill="{th}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M1050 680L1050 560L1230 560L1230 680Z" fill="#221a2c" stroke="{OL}" stroke-width="4"/><path d="M1060 566H1220" stroke="#7a6a90" stroke-width="2" opacity=".35"/>')
  s.add(f'<path d="M1140 240L1140 520" stroke="#9a6aff" stroke-width="3" opacity=".5"/><circle cx="1140" cy="330" r="12" fill="#c89aff" opacity=".7" class="shx-glint"/>')
  # die grosse Gestalt neben dem Thron
  s.add(f'<path d="M920 690Q930 560 950 440Q930 380 960 330Q990 296 1020 330Q1046 380 1026 440Q1050 560 1060 690Z" fill="#150a22" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M1026 440Q1050 560 1060 690" stroke="#8a5ad8" stroke-width="3" fill="none" opacity=".5"/><path d="M950 440Q930 560 920 690" stroke="#3a1a5a" stroke-width="3" fill="none" opacity=".6"/>')
  s.add(f'<path d="M962 350Q990 330 1016 350Q1022 380 990 392Q958 380 962 350Z" fill="#05020a"/>')
  s.add(f'<circle cx="978" cy="358" r="4" fill="#e8d0ff"/><circle cx="1002" cy="358" r="4" fill="#e8d0ff"/><path d="M970 374Q990 388 1010 374Q990 382 970 374Z" fill="#f4ecff" stroke="#f4ecff" stroke-width="1.5"/>')
  s.add(f'<path d="M1020 470Q1060 500 1068 540" stroke="#150a22" stroke-width="16" stroke-linecap="round"/><path d="M1068 540l10 10M1068 540l2 14M1068 540l-6 12" stroke="#e8d0ff" stroke-width="3" stroke-linecap="round"/>')
  # schwebende Krone
  s.glow(990, 266, 90, 70, '#ffd23a', .5, cls='shx-lglow')
  s.add(f'<g class="b8-bob"><path d="M962 286L958 248L974 264L990 238L1006 264L1022 248L1018 286Z" fill="#ffcf3a" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M964 278H1016" stroke="#a87a10" stroke-width="3"/><circle cx="990" cy="270" r="4" fill="#c83a5a" stroke="{OL}" stroke-width="1.5"/><path d="M966 254l4 10" stroke="#fff" stroke-width="2" opacity=".35"/></g>')
  s.add(s.motes(30, '#c89aff', 0, 1280, 200, 680))
  s.vignette(.75)
  return s.svg()

@scene
def manor():
  s = Scene('ma', 807)
  s.sky([(0, '#060414'), (.5, '#1e1438'), (.8, '#3a2a58'), (1, '#140c22')])
  s.stars(50, 0, 300, '#efe8ff')
  s.moon(180, 140, 70, '#f6f2ff', '#c4b8e0', '#d8c8ff', 3.4, .38)
  s.add(s.pines(24, 470, 140, 220, '#241a3a', ol='#1c1430', sw=1.5))
  s.add(s.fog(410, 120, '#8a7ab8', .2))
  s.ridge(540, 16, s.lin('gr', [(0, '#2a2240'), (1, '#0a0812')]), sw=3)
  # Herrenhaus rechts
  wall = s.lin('wall', [(0, '#4a3a5a'), (1, '#2a2036')])
  roof = s.lin('roof', [(0, '#2a1e3a'), (1, '#140e1e')])
  s.add(f'<path d="M820 600V380L1000 380V600Z" fill="{wall}" stroke="{OL}" stroke-width="4"/>')
  s.add(f'<path d="M800 390L880 290L960 290L1020 390Z" fill="{roof}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M980 600V300L1220 300V600Z" fill="{wall}" stroke="{OL}" stroke-width="4"/>')
  s.add(f'<path d="M960 310L1100 160L1240 310Z" fill="{roof}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M1180 230V150H1210V262" fill="#2a2036" stroke="{OL}" stroke-width="4"/><path d="M1174 150H1216" stroke="{OL}" stroke-width="6"/>')
  s.add(f'<path d="M860 330H920V380" fill="none" stroke="{OL}" stroke-width="3"/><path d="M846 120V290H900V120L873 80Z" fill="{wall}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M836 130L873 60L910 130Z" fill="{roof}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M873 60V40" stroke="{OL}" stroke-width="3"/>')
  for (x, y, w, h, lit) in [(860, 190, 26, 46, False), (845, 420, 34, 56, False), (920, 420, 34, 56, False), (1020, 350, 36, 60, False), (1080, 350, 36, 60, True), (1140, 350, 36, 60, False), (1020, 470, 36, 60, False), (1140, 470, 36, 60, False), (1086, 220, 28, 40, False)]:
    if lit:
      s.glow(x + w / 2, y + h / 2, 110, 100, '#ffb84a', .55, cls='shx-lglow')
      s.add(f'<path d="M{x} {y + h}V{y + 14}Q{x + w / 2} {y - 6} {x + w} {y + 14}V{y + h}Z" fill="#ffc860" stroke="{OL}" stroke-width="3"/><path d="M{x + w / 2} {y + 4}V{y + h}M{x} {y + h * .55}H{x + w}" stroke="#7a4a14" stroke-width="3"/>')
    else:
      s.add(f'<path d="M{x} {y + h}V{y + 14}Q{x + w / 2} {y - 6} {x + w} {y + 14}V{y + h}Z" fill="#120c1c" stroke="{OL}" stroke-width="3"/><path d="M{x + w / 2} {y + 4}V{y + h}M{x} {y + h * .55}H{x + w}" stroke="#2a2036" stroke-width="2.5"/>')
  s.add(f'<path d="M1076 600V520Q1100 496 1124 520V600Z" fill="#1a1024" stroke="{OL}" stroke-width="4"/><circle cx="1116" cy="560" r="3" fill="#c8a040"/>')
  s.add(f'<path d="M984 310L1100 176L1150 230" stroke="#6a5a8a" stroke-width="2" fill="none" opacity=".35"/>')
  # Fledermaeuse
  bats = ''
  for i in range(7):
    x, y, z = s.r(880, 1240), s.r(100, 240), s.r(.8, 1.4)
    bats += f'<path class="ev-bat" style="animation-delay:-{s.r(0, 3):.1f}s" d="M{n(x)} {n(y)}q{n(8 * z)} {n(-9 * z)} {n(14 * z)} 0q{n(6 * z)} {n(-9 * z)} {n(14 * z)} 0q{n(-6 * z)} {n(2 * z)} {n(-14 * z)} {n(8 * z)}q{n(-8 * z)} {n(-6 * z)} {n(-14 * z)} {n(-8 * z)}z" fill="#0a0612"/>'
  s.add(bats)
  # tote Baeume links
  for (x, h, sc) in [(330, 330, 1), (60, 420, 1.2)]:
    s.add(f'<g transform="translate({x} 620) scale({sc})"><path d="M-14 0Q-10 -{h * .5} -4 -{h * .7}L-50 -{h * .9}L-44 -{h * .94}L-2 -{h * .76}Q4 -{h * .9} 0 -{h}L10 -{h}Q14 -{h * .85} 8 -{h * .7}L46 -{h * .82}L50 -{h * .78}L10 -{h * .6}Q12 -{h * .3} 16 0Z" fill="#120c1a" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/></g>')
  s.add(s.fog(560, 110, '#b8a8e0', .22))
  # Zaun und Weg vorne
  s.add(f'<path d="M1100 600Q1000 660 1030 724H1180Q1130 660 1124 600Z" fill="#3a3048" stroke="{OL}" stroke-width="3"/>')
  fence = ''
  for x in range(-10, 1300, 34):
    if 1020 < x < 1190: continue
    fence += f'<path d="M{x} 724V636l6 -14l6 14V724" fill="#0e0a14" stroke="{OL}" stroke-width="2"/>'
  s.add(fence + f'<path d="M-10 650H1030M1180 650H1300M-10 700H1030M1180 700H1300" stroke="#0e0a14" stroke-width="7"/>')
  s.add(f'<path d="M1020 724V600M1190 724V600" stroke="#0e0a14" stroke-width="14"/><circle cx="1020" cy="592" r="10" fill="#0e0a14"/><circle cx="1190" cy="592" r="10" fill="#0e0a14"/>')
  s.vignette(.72)
  return s.svg()

def snowfall(s, cnt, smin=4, smax=8):
  return ''.join(f'<circle class="ev-snow" cx="{n(s.r(0, 1360))}" cy="{n(s.r(0, 720))}" r="{s.r(1, 2.6):.1f}" fill="#fff" opacity="{s.r(.5, .9):.2f}" style="animation-delay:-{s.r(0, 8):.1f}s;animation-duration:{s.r(smin, smax):.1f}s"/>' for _ in range(cnt))

@scene
def ferry():
  s = Scene('fe', 808)
  s.sky([(0, '#04080c'), (.45, '#0e1e26'), (.62, '#22383e'), (1, '#0a1418')])
  s.glow(640, 380, 800, 160, '#8ab8b8', .25)
  # ferne Ufer mit toten Baeumen
  s.ridge(420, 14, '#16282c', stroke='#122024', sw=2)
  dead = ''
  for i in range(16):
    x, h = s.r(0, 1280), s.r(50, 110)
    dead += f'<path d="M{n(x)} 422V{n(422 - h)}M{n(x)} {n(422 - h * .6)}l-{n(h * .25)} -{n(h * .25)}M{n(x)} {n(422 - h * .75)}l{n(h * .22)} -{n(h * .2)}" stroke="#142226" stroke-width="5" stroke-linecap="round"/>'
  s.add(dead)
  s.add(s.fog(380, 110, '#9ac8c8', .3))
  # schwarzer Fluss
  water = s.lin('wat', [(0, '#1a2e34'), (.3, '#0c181c'), (1, '#04080a')])
  s.add(f'<rect y="430" width="1280" height="290" fill="{water}"/><path d="M0 430H1280" stroke="{OL}" stroke-width="3"/>')
  for i in range(16):
    y = s.r(450, 700); x = s.r(0, 1200); w = s.r(60, 200) * (y / 500)
    s.add(f'<path class="b8-shim" style="animation-delay:-{s.r(0, 3.6):.1f}s" d="M{n(x)} {n(y)}h{n(w)}" stroke="#6a9a9a" stroke-width="2" stroke-linecap="round" opacity=".35"/>')
  s.add(f'<g class="b8-drift">{s.fog(470, 90, "#a8d0d0", .22)}</g>')
  # Steg links
  s.add(f'<path d="M-20 560L300 600L300 626L-20 590Z" fill="#3a2a1e" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  for k in range(8): s.add(f'<path d="M{k * 42} {563 + k * 5}l0 26" stroke="#1e140c" stroke-width="3"/>')
  for (x, y, h) in [(20, 560, 150), (150, 576, 130), (290, 596, 110)]:
    s.add(f'<rect x="{x - 10}" y="{y - h + 100}" width="20" height="{h}" fill="#2a1e14" stroke="{OL}" stroke-width="3.5"/><path d="M{x - 10} {y - h + 110}h20" stroke="#5a4430" stroke-width="2"/>')
    s.add(f'<path d="M{x - 6} {y + 120}h12" stroke="#6a9a9a" stroke-width="2" opacity=".3"/>')
  s.add(f'<path d="M20 520Q90 556 150 540Q220 566 290 560" stroke="#7a6a4a" stroke-width="4" fill="none"/>')
  s.add(f'<path d="M60 560V360H110" stroke="{OL}" stroke-width="10" fill="none"/><path d="M60 560V360H110" stroke="#2a1e14" stroke-width="6" fill="none"/><path d="M104 360V380" stroke="#2a1e14" stroke-width="3"/>')
  s.add(f'<path d="M96 380h18l-2 30h-14Z" fill="#2a3a3a" stroke="{OL}" stroke-width="3"/><rect x="99" y="386" width="12" height="18" fill="#3a4a48"/>')
  # Faehre rechts
  s.glow(1100, 380, 220, 220, '#a8fff0', .45, cls='shx-lglow')
  s.add(f'<g class="b8-bob"><path d="M860 560Q870 600 920 604L1220 604Q1270 600 1290 552L1250 566L900 566Z" fill="#1e1410" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M900 572H1250" stroke="#4a3220" stroke-width="2" opacity=".6"/>'
        f'<path d="M860 560L846 540" stroke="#1e1410" stroke-width="8" stroke-linecap="round"/>'
        f'<path d="M1060 566Q1050 470 1076 420Q1064 380 1086 356Q1112 344 1124 372Q1132 400 1120 420Q1150 480 1150 566Z" fill="#0c0a0e" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>'
        f'<path d="M1092 372Q1110 368 1116 386Q1104 396 1092 392Z" fill="#000"/><circle cx="1100" cy="382" r="2" fill="#a8fff0"/><circle cx="1110" cy="382" r="2" fill="#a8fff0"/>'
        f'<path d="M1124 440L1160 420" stroke="#0c0a0e" stroke-width="12" stroke-linecap="round"/><path d="M1140 600L1170 300" stroke="#3a2a1e" stroke-width="6"/><path d="M1170 300L1200 290" stroke="#3a2a1e" stroke-width="5"/>'
        f'<path d="M1192 296V316" stroke="#3a2a1e" stroke-width="2"/><path d="M1184 316h20l-2 26h-16Z" fill="#c8fff0" stroke="{OL}" stroke-width="3"/><circle cx="1194" cy="330" r="30" fill="#c8fff8" opacity=".3" class="shx-lglow"/>'
        f'<path d="M1050 520Q1000 540 960 600" stroke="#3a2a1e" stroke-width="5" fill="none"/></g>')
  s.add(f'<path class="b8-shim" d="M1170 620h50M1180 650h36M1188 680h22" stroke="#c8fff0" stroke-width="4" stroke-linecap="round"/>')
  s.add(f'<g class="b8-drift" style="animation-duration:18s">{s.fog(560, 120, "#b8e0e0", .18)}</g>')
  s.add(s.motes(16, '#c8fff0', 600, 1280, 250, 600))
  s.vignette(.75)
  return s.svg()

@scene
def embrace():
  s = Scene('em', 809)
  s.sky([(0, '#12020a'), (.5, '#3a0614'), (.8, '#6a0e1e'), (1, '#24040a')])
  s.moon(450, 200, 115, '#ff6a5a', '#b81e2a', '#ff2a3a', 2.6, .5, craters=True)
  s.stars(30, 0, 260, '#ffd8d8', 600, 1280)
  # Schlosssilhouette
  cs = ''
  for (x, w, h, rh) in [(560, 60, 250, 70), (640, 110, 170, 0), (760, 70, 300, 90), (840, 140, 200, 0), (990, 56, 230, 66), (500, 90, 140, 0)]:
    cs += f'<path d="M{x} 600V{600 - h}H{x + w}V600Z" fill="#26040e" stroke="#12020a" stroke-width="3"/>'
    if rh: cs += f'<path d="M{x - 8} {600 - h}L{x + w / 2} {600 - h - rh}L{x + w + 8} {600 - h}Z" fill="#1a0208" stroke="#12020a" stroke-width="3"/>'
    else: cs += ''.join(f'<rect x="{x + k * 20}" y="{600 - h - 12}" width="12" height="12" fill="#26040e"/>' for k in range(int(w / 20) + 1))
  for (x, y) in [(580, 400), (790, 340), (790, 400), (880, 440), (930, 440), (1010, 420), (680, 470)]:
    cs += f'<path d="M{x} {y + 18}V{y + 6}Q{x + 5} {y} {x + 10} {y + 6}V{y + 18}Z" fill="#ff9a4a" class="shx-glint" style="animation-delay:-{(x % 7) * .5:.1f}s"/>'
  s.add(cs)
  s.add(s.fog(480, 140, '#ff4a5a', .2))
  # gotische Bogenrahmen links und rechts
  stone = s.lin('stn', [(0, '#3a2228'), (.5, '#5a3a42'), (1, '#26141a')], x2=1, y2=0)
  for x in (0, 1170):
    s.add(f'<rect x="{x}" y="0" width="110" height="720" fill="{stone}" stroke="{OL}" stroke-width="4"/>')
    for y in range(40, 720, 70): s.add(f'<path d="M{x} {y}H{x + 110}" stroke="#1e0e12" stroke-width="3"/>')
  s.add(f'<path d="M100 -10V250Q110 60 640 26Q1170 60 1180 250V-10Z" fill="{stone}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M130 200Q160 80 640 50Q1120 80 1150 200" stroke="#7a5a62" stroke-width="3" fill="none" opacity=".35"/>')
  # Vorhang links
  cur = s.lin('cur', [(0, '#5a0814'), (.5, '#a81a2a'), (1, '#4a0610')], x2=1, y2=0)
  s.add(f'<path d="M100 -10Q200 -10 260 0Q226 200 244 360Q250 470 300 600L100 600Z" fill="{cur}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  for k in range(3): s.add(f'<path d="M{130 + k * 30} 0Q{150 + k * 26} 300 {140 + k * 20} 590" stroke="#3a0410" stroke-width="5" fill="none" opacity=".7"/>')
  s.add(f'<path d="M200 370Q240 360 260 380" stroke="#d8a040" stroke-width="6" stroke-linecap="round"/>')
  # Herold rechts
  s.glow(1040, 440, 200, 260, '#ff6a6a', .25)
  s.add(f'<path d="M960 620Q980 520 1000 470Q990 440 1004 410Q1030 380 1056 410Q1068 440 1058 470Q1090 520 1120 620Z" fill="#4a0818" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M1000 470Q960 470 940 500Q980 480 1006 490Z" fill="#1a0208" stroke="{OL}" stroke-width="3"/><path d="M1058 470Q1100 470 1120 500Q1080 480 1052 490Z" fill="#1a0208" stroke="{OL}" stroke-width="3"/>')
  s.add(f'<path d="M1010 470Q1030 520 1022 620" stroke="#8a1a2a" stroke-width="3" fill="none" opacity=".6"/>')
  s.add(f'<ellipse cx="1030" cy="425" rx="22" ry="27" fill="#f4e8ec" stroke="{OL}" stroke-width="3"/><path d="M1006 424Q1004 392 1030 390Q1058 392 1054 428Q1046 404 1030 402Q1014 406 1006 424Z" fill="#12020a" stroke="{OL}" stroke-width="2"/>')
  s.add(f'<path d="M1018 424l8 2M1036 426l8 -2" stroke="#8a0a1a" stroke-width="2.5" stroke-linecap="round"/><path d="M1024 440Q1030 444 1036 440" stroke="#a81a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>')
  s.add(f'<path d="M1052 470Q1084 440 1092 396" stroke="{OL}" stroke-width="12" stroke-linecap="round"/><path d="M1052 470Q1084 440 1092 396" stroke="#f0e0e6" stroke-width="7" stroke-linecap="round"/>')
  s.glow(1096, 370, 60, 60, '#ffd060', .6, cls='shx-lglow')
  s.add(f'<path d="M1078 352H1114Q1112 380 1096 384Q1080 380 1078 352Z" fill="#ffc83a" stroke="{OL}" stroke-width="3"/><path d="M1096 384V398M1086 400H1106" stroke="#ffc83a" stroke-width="4"/><path d="M1086 400H1106" stroke="{OL}" stroke-width="1" opacity=".5"/><path d="M1082 358Q1096 362 1110 358" stroke="#8a0a1a" stroke-width="4"/>')
  # Balustrade
  bal = s.lin('bal', [(0, '#6a4a50'), (1, '#3a2228')])
  s.add(f'<rect x="-10" y="596" width="1300" height="26" fill="{bal}" stroke="{OL}" stroke-width="4"/><path d="M0 602H1280" stroke="#a88088" stroke-width="2" opacity=".3"/>')
  for x in range(20, 1280, 52):
    s.add(f'<path d="M{x - 10} 622Q{x - 16} 650 {x - 6} 666Q{x - 14} 690 {x - 10} 712H{x + 10}Q{x + 14} 690 {x + 6} 666Q{x + 16} 650 {x + 10} 622Z" fill="#4a2e34" stroke="{OL}" stroke-width="3"/>')
  s.add(f'<rect x="-10" y="706" width="1300" height="20" fill="#3a2228" stroke="{OL}" stroke-width="4"/>')
  s.add(f'<path d="M180 596V560H230V596ZM1060 596V560H1110V596Z" fill="#5a3a42" stroke="{OL}" stroke-width="3"/>')
  s.add(s.motes(20, '#ff9a9a', 200, 1180, 200, 580))
  s.vignette(.72)
  return s.svg()

# ======================= BERGE =======================
@scene
def golem():
  s = Scene('go', 810)
  s.sky([(0, '#1a2a4a'), (.45, '#4a6a9a'), (.72, '#a8b8d8'), (1, '#e0d0e0')])
  s.mountains(470, [(160, 300, 260), (520, 380, 300), (900, 330, 280), (1210, 280, 240)], '#6a7ea8', '#f4f8ff', '#3a4a70')
  s.add(s.fog(400, 120, '#e8f0ff', .35))
  s.mountains(540, [(330, 200, 260), (760, 160, 240), (1060, 220, 260)], '#4a5e88', '#e8f0ff', '#2a3a60')
  s.ridge(560, 18, s.lin('sn', [(0, '#f4f8ff'), (1, '#b8c8e8')]), sw=3)
  s.add(s.pines(7, 560, 140, 220, '#1e3a4a', dark='#0e2230', sw=2.5, x0=-20, x1=300))
  s.add(''.join(f'<path d="M{n(x - w)} {n(y)}Q{n(x)} {n(y - 14)} {n(x + w)} {n(y)}Z" fill="#f4f8ff" stroke="{OL}" stroke-width="2"/>' for x, y, w in [(40, 452, 30), (130, 470, 34), (230, 460, 28)]))
  # Kristallgolem rechts, halb im Schnee
  cA = s.lin('cA', [(0, '#c8f4ff'), (.5, '#6ac8f0'), (1, '#2a6aa8')])
  cB = s.lin('cB', [(0, '#8ad8ff'), (1, '#1a4a88')])
  s.add(f'<g opacity=".55">' + ''.join(f'<ellipse class="b8-ring" style="animation-delay:-{k * 1.1:.1f}s" cx="1090" cy="500" rx="{120 + k * 50}" ry="{60 + k * 25}" fill="none" stroke="#bfefff" stroke-width="2"/>' for k in range(3)) + '</g>')
  s.add(f'<path d="M940 640L960 470L1030 420L1150 420L1220 470L1250 640Z" fill="{cB}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M960 470L1040 500L1030 420M1040 500L1140 500L1150 420M1140 500L1220 470M1040 500L1020 640M1140 500L1170 640" stroke="#0e2a50" stroke-width="2.5" fill="none" opacity=".6"/>')
  s.add(f'<path d="M1060 510L1120 510L1130 570L1090 600L1050 570Z" fill="#0a1a30" stroke="{OL}" stroke-width="3"/>')
  s.glow(1090, 555, 50, 46, '#9aefff', .5, cls='shx-lglow')
  s.add(f'<path d="M1050 420L1030 360L1060 310L1110 298L1150 330L1158 390L1140 420Z" fill="{cA}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M1060 310L1080 360L1150 330M1080 360L1030 360M1080 360L1090 420" stroke="#2a6aa8" stroke-width="2.5" fill="none" opacity=".7"/>')
  s.add(f'<path d="M1058 372h22v10h-22zM1102 370h22v10h-22z" fill="#5aa8c8" stroke="{OL}" stroke-width="2.5"/><path d="M1060 376h18M1104 374h18" stroke="#c8f8ff" stroke-width="2" opacity=".5"/>')
  for (pts, f_) in [('960,470 930,380 990,450', cA), ('1220,470 1260,370 1200,450', cA), ('1000,440 990,350 1030,430', cB), ('1180,440 1210,360 1160,430', cB), ('1100,300 1104,240 1124,306', cA)]:
    s.add(f'<polygon points="{pts}" fill="{f_}" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>')
  s.add(f'<path d="M1066 318L1100 306" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>')
  s.add(f'<path d="M880 640L900 560L950 540L980 600Z" fill="{cB}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  # Schneewehe davor
  s.add(f'<path d="M820 724Q860 620 960 616Q1060 640 1120 612Q1220 600 1300 640V724Z" fill="#f4f8ff" stroke="{OL}" stroke-width="4"/><path d="M880 650Q960 636 1040 660Q1120 640 1240 650" stroke="#b8c8e8" stroke-width="6" fill="none" opacity=".7"/>')
  s.add(f'<path d="M-20 724Q120 650 300 670Q420 690 520 724Z" fill="#e8f0fc" stroke="{OL}" stroke-width="4"/>')
  s.add(s.rock(220, 690, 140, 70, '#4a5670', '#2a344a', '#c8d4ec') + s.rock(110, 700, 90, 44, '#4a5670', '#2a344a'))
  s.add(snowfall(s, 60))
  s.vignette(.6)
  return s.svg()

@scene
def avalanche():
  s = Scene('av', 811)
  s.sky([(0, '#1a2440'), (.45, '#4a5a80'), (.75, '#c8a8b8'), (1, '#e8c8c0')])
  s.mountains(470, [(760, 300, 260), (1040, 250, 230), (560, 200, 200)], '#8a94b8', '#f4f6ff', '#5a6488', sw=2.5)
  s.add(s.fog(380, 130, '#f0e0e8', .35))
  # grosser Berg links mit frischer Lawinenbahn
  s.add(f'<path d="M-40 724V120L120 30L230 40L330 140L420 250L560 380L700 470L760 724Z" fill="{s.lin("lm", [(0, "#56608a"), (1, "#2a3050")], x2=1, y2=0)}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M230 40L330 140L420 250L560 380L700 470L640 470L520 390L400 270L300 160L210 70Z" fill="#363e60" opacity=".7"/>')
  s.add(f'<path d="M120 30L230 40L250 90L200 80L170 110L140 70L90 90L60 60Z" fill="#f4f6ff" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>')
  for (x0, y0, x1, y1) in [(40, 200, 140, 260), (20, 330, 170, 380), (60, 470, 220, 520), (190, 260, 260, 330)]:
    s.add(f'<path d="M{x0} {y0}L{x1} {y1}" stroke="#7a84ac" stroke-width="3" opacity=".5" stroke-linecap="round"/>')
  slide = 'M200 70Q260 70 300 150Q380 260 470 340Q560 420 660 470L540 500Q450 440 380 350Q300 250 240 160Q210 110 200 70Z'
  s.add(f'<g class="ev-slide"><path d="{slide}" fill="#eef2fa" stroke="#8a98b8" stroke-width="2.5"/><path d="M230 110Q300 230 400 330Q470 400 560 460M250 100Q330 210 430 310" stroke="#b8c4dc" stroke-width="4" fill="none" stroke-linecap="round"/>'
        + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f4f8ff" stroke="#a8b4cc" stroke-width="2" opacity=".9"/>' for x, y, r in [(560, 480, 40), (620, 470, 34), (510, 450, 28), (660, 490, 26)]) + '</g>')
  # Felswand rechts
  rk = s.lin('rk', [(0, '#4a5270'), (1, '#20263a')], x2=1, y2=0)
  s.add(f'<path d="M1300 -20L1110 -20L1060 120L1100 240L1020 380L1060 520L990 724H1300Z" fill="{rk}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M1060 120L1100 240L1130 230L1090 110ZM1020 380L1060 520L1090 510L1050 370Z" fill="#6a7494" opacity=".8"/>')
  s.add(f'<path d="M1060 120L1110 -20L1130 -20L1084 120ZM1100 240L1050 330L1070 330L1120 240Z" fill="#eef2fa" stroke="{OL}" stroke-width="2" stroke-linejoin="round"/>')
  s.add(s.pines(4, 250, 70, 110, '#243a4a', dark='#14222e', sw=2, x0=1140, x1=1270))
  # Schneewand mit Bruchsteinen quer durch den Pass
  pts = [(330, 680)]
  for i in range(16):
    x = 380 + i * 44; pts.append((x, 470 + abs(i - 9) * 9 + s.r(-22, 22)))
  pts.append((1070, 680))
  s.add(f'<path d="{cr_path(pts, t=.8)}Z" fill="#eef2fa" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="{cr_path([(380, 600), (520, 570), (700, 590), (880, 560), (1040, 600)])}" stroke="#c0cce0" stroke-width="10" fill="none" opacity=".6"/>')
  for i in range(22):
    x, y, z = s.r(400, 1020), s.r(500, 650), s.r(14, 32)
    a_ = s.r(0, 6.28)
    pp = ' '.join(f'{n(x + math.cos(a_ + k * 1.57 + s.r(-.3, .3)) * z * s.r(.7, 1.1))},{n(y + math.sin(a_ + k * 1.57 + s.r(-.3, .3)) * z * .7)}' for k in range(4))
    s.add(f'<polygon points="{pp}" fill="{"#4a5470" if i % 3 else "#e0e8f6"}" stroke="{OL}" stroke-width="2.5" stroke-linejoin="round"/>')
  s.add(f'<path d="M640 510L676 430L700 512ZM860 500L884 450L904 506Z" fill="#3a4460" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>')
  # Boden, Wegweiser links, Felsen rechts
  s.add(f'<path d="M-20 724V650Q300 630 640 660Q960 630 1300 650V724Z" fill="#e4eaf6" stroke="{OL}" stroke-width="4"/>')
  s.add(f'<path d="M150 700L162 550" stroke="{OL}" stroke-width="14" stroke-linecap="round"/><path d="M150 700L162 550" stroke="#5a3e24" stroke-width="9" stroke-linecap="round"/>')
  s.add(f'<path d="M110 570L230 588L236 614L116 598Z" fill="#7a5a34" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M130 586L210 598" stroke="#3a2412" stroke-width="3"/>')
  s.add(f'<path d="M104 574Q170 556 240 580" stroke="#f4f8ff" stroke-width="7" fill="none" stroke-linecap="round"/>')
  s.add(f'<circle cx="80" cy="696" r="34" fill="none" stroke="{OL}" stroke-width="10"/><circle cx="80" cy="696" r="34" fill="none" stroke="#6a4a2a" stroke-width="6"/><path d="M80 662V724M46 696H114M56 672L104 720M104 672L56 720" stroke="#5a3e24" stroke-width="4"/>')
  s.add(f'<path d="M20 718Q80 690 150 718Z" fill="#f0f4fc"/>')
  for k in range(5): s.add(f'<ellipse cx="{260 + k * 40}" cy="{690 - k * 6}" rx="9" ry="4" fill="#b8c4dc"/>')
  s.add(s.rock(1160, 714, 220, 110, '#4a5470', '#2a3248', '#c8d4ec') + s.rock(1040, 718, 120, 60, '#4a5470', '#2a3248'))
  s.add(f'<path d="M1070 614Q1150 596 1250 612" stroke="#f4f8ff" stroke-width="10" fill="none" stroke-linecap="round"/>')
  s.add(snowfall(s, 90, 3.5, 6))
  s.vignette(.62)
  return s.svg()

def stonewall(s, x0, y0, x1, y1, base, line, rows=40, seed_off=0, light=None):
  o = f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{base}"/>'
  y = y0; r = 0
  while y < y1:
    h = rows * s.r(.85, 1.1); x = x0 - (r % 2) * s.r(20, 50)
    o += f'<path d="M{x0} {n(y)}H{x1}" stroke="{line}" stroke-width="3"/>'
    while x < x1:
      w = s.r(70, 130); o += f'<path d="M{n(x)} {n(y)}v{n(h)}" stroke="{line}" stroke-width="3"/>'
      if light and s.R.random() < .35: o += f'<path d="M{n(x + 6)} {n(y + 5)}h{n(w * .5)}" stroke="{light}" stroke-width="2" opacity=".18" stroke-linecap="round"/>'
      x += w
    y += h; r += 1
  return o

def flame(x, y, sc=1, col='#ff8a2a', core='#ffe08a'):
  return (f'<g transform="translate({n(x)} {n(y)}) scale({sc})"><g class="ev-flame"><path d="M-12 0Q-18 -24 -4 -44Q-2 -30 6 -28Q4 -44 12 -56Q24 -26 12 0Z" fill="{col}" stroke="{OL}" stroke-width="2.5" stroke-linejoin="round"/>'
          f'<path d="M-5 0Q-7 -14 2 -24Q6 -12 6 0Z" fill="{core}"/></g></g>')

@scene
def mine():
  s = Scene('mi', 812)
  rock = s.lin('rock', [(0, '#3a2e26'), (1, '#1a140e')])
  s.add(f'<rect width="1280" height="720" fill="{rock}"/>')
  # Felsschichten
  for i in range(9):
    y = 40 + i * 78 + s.r(-14, 14)
    s.add(f'<path d="{cr_path(s.ridge_pts(y, 12, 80, .8))}" stroke="#4a3c30" stroke-width="3" fill="none" opacity=".55"/>')
  for i in range(26):
    x, y, z = s.r(0, 1280), s.r(0, 720), s.r(16, 40)
    if 400 < x < 880 and y > 140: continue
    s.add(f'<path d="M{n(x)} {n(y)}l{n(z)} {n(z * .2)}l{n(-z * .3)} {n(z * .5)}l{n(-z * .8)} {n(-z * .1)}Z" fill="#4a3e32" stroke="#1a120c" stroke-width="2" opacity=".75"/>')
  # Erzadern
  for (x, y, c) in [(120, 180, '#5ae8d0'), (180, 220, '#5ae8d0'), (1180, 140, '#ffcf5a'), (1110, 200, '#ffcf5a'), (980, 600, '#5ae8d0'), (260, 600, '#ffcf5a')]:
    s.add(f'<circle cx="{x}" cy="{y}" r="16" fill="{c}" opacity=".2" class="shx-glint"/><path d="M{x} {y - 10}l7 8l-7 12l-7 -12z" fill="{c}" stroke="{OL}" stroke-width="2"/>')
  # Schacht
  dark = s.rad('dark', [(0, '#000'), (.6, '#060402'), (1, '#1a1410', 0)], cx=640, cy=420, r=300, user=True)
  s.add(f'<path d="M420 720L470 170L810 170L860 720Z" fill="#050302"/><path d="M420 720L470 170L810 170L860 720Z" fill="{dark}"/>')
  s.glow(640, 400, 60, 50, '#ffb050', .5)
  s.add(f'<circle cx="640" cy="392" r="4" fill="#ffd080"/>')
  for (k, sc) in enumerate([.42, .6]):
    w, h = 340 * sc, 420 * sc; cx, by = 640, 420 + 300 * sc * .55
    s.add(f'<path d="M{n(cx - w / 2)} {n(by)}V{n(by - h)}H{n(cx + w / 2)}V{n(by)}" stroke="#2a1a0c" stroke-width="{n(16 * sc)}" fill="none"/>')
  wood = s.lin('wood', [(0, '#4a3018'), (.5, '#7a5230'), (1, '#3a2412')], x2=1, y2=0)
  s.add(f'<path d="M430 720L476 176M850 720L804 176" stroke="{OL}" stroke-width="42"/><path d="M430 720L476 176M850 720L804 176" stroke="{wood}" stroke-width="34"/>')
  s.add(f'<path d="M440 700L482 210M842 700L800 210" stroke="#9a7048" stroke-width="3" opacity=".3"/>')
  s.add(f'<rect x="430" y="146" width="420" height="44" fill="{wood}" stroke="{OL}" stroke-width="4"/><path d="M440 154H840" stroke="#9a7048" stroke-width="3" opacity=".3"/>')
  s.add(f'<path d="M470 190L520 240M810 190L760 240" stroke="#3a2412" stroke-width="14" stroke-linecap="round"/>')
  # Gleise (gleiche Lage wie vorher, Wagen-Overlay faehrt darauf)
  s.add(''.join(f'<path d="M{592 + i * 3} {700 - i * 36}H{688 - i * 3}" stroke="#3a2412" stroke-width="{7 - i * .5}"/>' for i in range(8)))
  s.add(f'<path d="M600 720L630 420M680 720L650 420" stroke="{OL}" stroke-width="8"/><path d="M600 720L630 420M680 720L650 420" stroke="#8a8e98" stroke-width="4"/>')
  # rechts: Laterne, Kisten, Fass, Spitzhacke
  s.glow(1060, 300, 300, 260, '#ffb050', .45, cls='shx-lglow')
  s.add(f'<path d="M1060 0V246" stroke="#1a120a" stroke-width="4"/><path d="M1042 250h36l-4 10h-28z" fill="#3a2a1a" stroke="{OL}" stroke-width="3"/>'
        f'<rect x="1044" y="260" width="32" height="44" rx="5" fill="#ffd070" stroke="{OL}" stroke-width="4"/><path d="M1060 262V302" stroke="#8a5a1a" stroke-width="3"/><path d="M1040 304h40l-6 8h-28z" fill="#3a2a1a" stroke="{OL}" stroke-width="3"/>')
  for (x, y, w, h) in [(960, 560, 120, 100), (1080, 580, 110, 80), (1000, 480, 90, 80)]:
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#6a4426" stroke="{OL}" stroke-width="4"/><path d="M{x} {y + h / 2}H{x + w}M{x + 6} {y + 6}L{x + w - 6} {y + h - 6}" stroke="#3a2412" stroke-width="4"/><path d="M{x + 4} {y + 4}H{x + w - 4}" stroke="#a07040" stroke-width="2" opacity=".35"/>')
  s.add(f'<path d="M1200 660V560Q1240 550 1280 560V660Q1240 670 1200 660Z" fill="#5a3a20" stroke="{OL}" stroke-width="4"/><path d="M1200 585Q1240 595 1280 585M1200 635Q1240 645 1280 635" stroke="#2a1a0c" stroke-width="5" fill="none"/>')
  s.add(f'<path d="M1150 560L1220 470" stroke="{OL}" stroke-width="10" stroke-linecap="round"/><path d="M1150 560L1220 470" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/><path d="M1190 456Q1222 452 1250 482L1238 486Q1222 470 1200 470Z" fill="#9aa0aa" stroke="{OL}" stroke-width="3"/>')
  s.add(f'<path d="M-20 724V680Q300 660 420 690L860 690Q1000 660 1300 690V724Z" fill="#241a12" stroke="{OL}" stroke-width="3"/>')
  s.add(''.join(f'<circle class="ev-fall" cx="{n(s.r(470, 810))}" cy="{n(s.r(180, 200))}" r="{s.r(1, 2.6):.1f}" fill="#b8a080" style="animation-delay:-{s.r(0, 4):.1f}s"/>' for _ in range(16)))
  s.vignette(.7)
  return s.svg()

@scene
def guild():
  s = Scene('gu', 813)
  s.add(stonewall(s, 0, 0, 1280, 720, '#4a3a30', '#2a1e16', 44, light='#c8a080'))
  s.add(f'<rect width="1280" height="720" fill="{s.lin("shade", [(0, "#120a06", .5), (.5, "#120a06", .1), (1, "#120a06", .6)])}"/>')
  # grosser Bogen mit Licht
  s.add(f'<path d="M380 600V300Q380 120 640 110Q900 120 900 300V600Z" fill="{s.lin("arch", [(0, "#ffd890"), (.6, "#d88a3a"), (1, "#7a4018")])}" stroke="{OL}" stroke-width="5"/>')
  s.add(f'<path d="M360 600V300Q360 96 640 88Q920 96 920 300V600" stroke="#6a5444" stroke-width="22" fill="none"/><path d="M360 600V300Q360 96 640 88Q920 96 920 300V600" stroke="{OL}" stroke-width="2" fill="none"/>')
  for k in range(9):
    a = math.pi * (k + .5) / 9; s.add(f'<path d="M{n(640 - math.cos(a) * 270)} {n(300 - math.sin(a) * 200)}L{n(640 - math.cos(a) * 292)} {n(300 - math.sin(a) * 218)}" stroke="{OL}" stroke-width="3"/>')
  s.add(s.rays(640, 150, [70, 85, 100, 115], 560, '#ffe0a0', .18, 70))
  s.add(f'<path d="M560 600V380H720V600" fill="#2a1a10" opacity=".35"/>')
  # Geruest links und rechts
  for x0 in (40, 1010):
    sc = ''
    for x in (x0, x0 + 200): sc += f'<path d="M{x} 720V120" stroke="{OL}" stroke-width="16"/><path d="M{x} 720V120" stroke="#8a6036" stroke-width="10"/>'
    for y in (220, 400, 580):
      sc += f'<path d="M{x0 - 10} {y}H{x0 + 210}" stroke="{OL}" stroke-width="18"/><path d="M{x0 - 10} {y}H{x0 + 210}" stroke="#a07040" stroke-width="12"/><path d="M{x0} {y - 3}H{x0 + 200}" stroke="#d8a868" stroke-width="2" opacity=".3"/>'
    sc += f'<path d="M{x0} 400L{x0 + 200} 220M{x0} 580L{x0 + 200} 400" stroke="#6a4626" stroke-width="7"/>'
    s.add(sc)
  # Banner
  for x in (140, 1110):
    s.add(f'<path d="M{x - 60} 236H{x + 60}V380L{x} 350L{x - 60} 380Z" fill="#a8242a" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M{x - 50} 246V370M{x + 50} 246V370" stroke="#e0b040" stroke-width="3"/>'
          f'<path d="M{x - 20} 300L{x + 18} 262M{x - 6} 254L{x + 26} 270L{x + 30} 262L{x} 246Z" stroke="#ffd060" stroke-width="5" fill="#ffd060" stroke-linejoin="round"/>')
  # Feuerbecken
  for x in (300, 980):
    s.glow(x, 470, 160, 140, '#ffa040', .5, cls='shx-lglow')
    s.add(f'<path d="M{x - 40} 490H{x + 40}L{x + 26} 520H{x - 26}Z" fill="#5a4a40" stroke="{OL}" stroke-width="4"/><path d="M{x} 520V600M{x - 26} 600H{x + 26}" stroke="#3a2e26" stroke-width="10"/>' + flame(x, 492, 1.3))
  # Boden
  s.add(f'<path d="M-20 600H1300V724H-20Z" fill="{s.lin("fl", [(0, "#5a4636"), (1, "#22180e")])}" stroke="{OL}" stroke-width="4"/>')
  for k in range(-6, 7): s.add(f'<path d="M{640 + k * 60} 600L{640 + k * 180} 724" stroke="#2a1e14" stroke-width="3"/>')
  s.add(f'<path d="M-20 640H1300M-20 684H1300" stroke="#2a1e14" stroke-width="3"/>')
  # Werkzeug und Steine rechts, Muenzen
  s.add(s.rock(1180, 700, 120, 60, '#6a5a4e', '#3a2e26') + s.rock(1240, 706, 80, 40, '#6a5a4e', '#3a2e26'))
  s.add(''.join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="4" fill="#ffcf4a" stroke="{OL}" stroke-width="2"/>' for x, y in [(100, 690), (114, 684), (126, 692), (108, 698), (120, 678)]))
  s.add(s.motes(18, '#ffcf8a', 0, 1280, 150, 600))
  s.vignette(.65)
  return s.svg()

@scene
def armory():
  s = Scene('ar', 814)
  s.add(stonewall(s, 0, 0, 1280, 720, '#3a3029', '#1a140e', 48, light='#c8a080'))
  s.add(f'<rect width="1280" height="720" fill="{s.lin("shade", [(0, "#0a0604", .6), (.5, "#0a0604", .2), (1, "#0a0604", .7)])}"/>')
  # Saeulen
  for x in (380, 900):
    s.add(f'<rect x="{x - 34}" y="0" width="68" height="530" fill="{s.lin(f"col{x}", [(0, "#3a3028"), (.5, "#6a5a4a"), (1, "#2a221a")], x2=1, y2=0)}" stroke="{OL}" stroke-width="4"/><rect x="{x - 44}" y="500" width="88" height="30" fill="#4a3e34" stroke="{OL}" stroke-width="4"/>')
  # grosse Tuer links, aus den Angeln
  s.add(f'<path d="M60 520V200Q60 120 160 110Q260 120 260 200V520Z" fill="#0c0806" stroke="{OL}" stroke-width="5"/>')
  s.add(s.rays(160, 160, [60, 72, 84], 520, '#ffe0a0', .2, 60))
  s.add(f'<g transform="rotate(-14 260 520)"><path d="M250 520V210Q250 140 330 130L340 520Z" fill="#5a3a20" stroke="{OL}" stroke-width="4"/>'
        f'<path d="M250 260H336M250 440H338" stroke="#2a2a30" stroke-width="12"/><circle cx="270" cy="260" r="5" fill="#9aa0aa"/><circle cx="270" cy="440" r="5" fill="#9aa0aa"/><path d="M280 200V500M310 160V500" stroke="#3a2412" stroke-width="3"/></g>')
  # Waffenstaender rechts an der Wand
  s.add(f'<path d="M960 170H1260M960 300H1260" stroke="{OL}" stroke-width="12"/><path d="M960 170H1260M960 300H1260" stroke="#6a4426" stroke-width="8"/>')
  for i, x in enumerate([990, 1050, 1110, 1170, 1230]):
    if i % 2 == 0:
      s.add(f'<path d="M{x} 150V320" stroke="{OL}" stroke-width="8"/><path d="M{x} 150V320" stroke="#8a6a40" stroke-width="4"/><path d="M{x - 10} 150l10 -30l10 30z" fill="#c0c6d0" stroke="{OL}" stroke-width="2.5"/>')
    else:
      s.add(f'<path d="M{x - 26} 186Q{x} 166 {x + 26} 186V244Q{x} 278 {x - 26} 244Z" fill="#7a2a22" stroke="{OL}" stroke-width="3.5"/><circle cx="{x}" cy="220" r="9" fill="#d8a840" stroke="{OL}" stroke-width="2"/><path d="M{x - 18} 190Q{x} 178 {x + 18} 190" stroke="#c87060" stroke-width="2" fill="none" opacity=".4"/>')
  # Fackeln
  for x in (380, 900):
    s.glow(x, 260, 170, 150, '#ffa040', .5, cls='shx-lglow')
    s.add(f'<path d="M{x - 12} 290L{x + 12} 290L{x + 6} 330L{x - 6} 330Z" fill="#3a2e26" stroke="{OL}" stroke-width="3"/>' + flame(x, 292, 1.2))
  # Boden
  s.add(f'<path d="M-20 520H1300V724H-20Z" fill="{s.lin("fl", [(0, "#3a2e22"), (1, "#120c06")])}" stroke="{OL}" stroke-width="4"/>')
  for k in range(-7, 8): s.add(f'<path d="M{640 + k * 70} 520L{640 + k * 200} 724" stroke="#1e160e" stroke-width="3"/>')
  s.add(f'<path d="M-20 570H1300M-20 640H1300" stroke="#1e160e" stroke-width="3"/>')
  s.add(f'<path d="M100 520L560 720H860L240 520Z" fill="#ffd890" opacity=".07"/>')
  # Tisch (Lage fuer die Schaetze) und Regal
  s.add(f'<rect x="400" y="400" width="480" height="22" rx="4" fill="#7a5030" stroke="{OL}" stroke-width="4"/><path d="M410 404H870" stroke="#b08050" stroke-width="2" opacity=".35"/>')
  s.add(f'<path d="M424 422V530M856 422V530M450 422V510M830 422V510" stroke="{OL}" stroke-width="16"/><path d="M424 422V530M856 422V530M450 422V510M830 422V510" stroke="#5a3a1e" stroke-width="10"/>')
  # Truemmer: zerbrochener Helm, Schwert
  s.add(f'<path d="M140 690Q140 650 180 650Q220 650 220 690Z" fill="#7a808a" stroke="{OL}" stroke-width="3"/><path d="M150 690H210" stroke="#3a3e48" stroke-width="4"/>')
  s.add(f'<path d="M980 700L1180 660" stroke="{OL}" stroke-width="10" stroke-linecap="round"/><path d="M980 700L1180 660" stroke="#b8bec8" stroke-width="5" stroke-linecap="round"/><path d="M1000 684L1010 712" stroke="#6a4a2a" stroke-width="8" stroke-linecap="round"/>')
  s.add(s.motes(20, '#ffe0a0', 60, 700, 150, 600))
  s.vignette(.7)
  return s.svg()

# ======================= WUESTE =======================
def dunes(s, layers):
  """layers: (base, amp, fill, light) von hinten nach vorne; Licht-Kante oben."""
  o = ''
  for i, (base, amp, fill, light) in enumerate(layers):
    pts = s.ridge_pts(base, amp, 60, .4)
    d = cr_path(pts)
    o += f'<path d="{d}L1320 760L-40 760Z" fill="{fill}" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>'
    if light: o += f'<path d="{d}" stroke="{light}" stroke-width="3" fill="none" opacity=".45" transform="translate(0 4)"/>'
  return o

def mesa(x, yb, w, h, col, top):
  return (f'<path d="M{n(x - w / 2)} {n(yb)}L{n(x - w * .36)} {n(yb - h * .55)}L{n(x - w * .3)} {n(yb - h)}L{n(x + w * .32)} {n(yb - h)}L{n(x + w * .38)} {n(yb - h * .5)}L{n(x + w / 2)} {n(yb)}Z" fill="{col}" stroke="{OL}" stroke-width="2.5" stroke-linejoin="round" opacity=".8"/>'
          f'<path d="M{n(x - w * .3)} {n(yb - h + 4)}H{n(x + w * .32)}" stroke="{top}" stroke-width="3" opacity=".6"/>')

def scarab(x, y, sc, rot):
  return (f'<g transform="translate({n(x)} {n(y)}) rotate({rot}) scale({sc})">'
          + ''.join(f'<path d="M{a} {b}l{c} {d_}l{e} {f_}" stroke="{OL}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' for a, b, c, d_, e, f_ in
                    [(-10, -8, -22, -12, -8, -14), (0, -10, -6, -24, 6, -14), (10, -8, 20, -14, 10, -10), (-10, 8, -22, 12, -8, 14), (0, 10, -6, 24, 6, 14), (10, 8, 20, 14, 10, 10)])
          + f'<ellipse cx="0" cy="0" rx="30" ry="20" fill="#1e3a3a" stroke="{OL}" stroke-width="3.5"/><path d="M-30 0H22" stroke="{OL}" stroke-width="2.5"/>'
          f'<path d="M-20 -12Q-4 -18 14 -12" stroke="#5ac8a8" stroke-width="2.5" fill="none" opacity=".55"/>'
          f'<path d="M24 -12Q44 -14 46 0Q44 14 24 12Z" fill="#14282a" stroke="{OL}" stroke-width="3"/><path d="M44 -6l12 -8M44 6l12 8" stroke="{OL}" stroke-width="4" stroke-linecap="round"/></g>')

@scene
def djinn():
  s = Scene('dj', 815)
  s.sky([(0, '#08041a'), (.45, '#24124a'), (.7, '#5a2a78'), (1, '#2a1238')])
  s.stars(90, 0, 400, '#f4ecff', big=6)
  s.add(f'<path d="M1150 90A50 50 0 1 0 1180 180A40 40 0 1 1 1150 90Z" fill="#fff0c8" stroke="{OL}" stroke-width="3"/>')
  s.glow(1160, 140, 150, 150, '#ffe0a0', .25)
  s.add(dunes(s, [(470, 30, '#3a1e5a', '#a87ad8'), (540, 34, '#2c1648', '#c89ae8')]))
  # Ruinen und Palmen rechts
  s.add(f'<path d="M940 520V400Q990 340 1040 400V520H1016V410Q990 380 964 410V520Z" fill="#1e0e32" stroke="{OL}" stroke-width="3"/>')
  for (x, h, lean) in [(1110, 220, 20), (1190, 180, -16)]:
    s.add(f'<path d="M{x} 540Q{x + lean * .5} {540 - h * .5} {x + lean} {540 - h}" stroke="{OL}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M{x} 540Q{x + lean * .5} {540 - h * .5} {x + lean} {540 - h}" stroke="#2a1640" stroke-width="9" fill="none" stroke-linecap="round"/>')
    cx, cy = x + lean, 540 - h
    for a in (-160, -120, -60, -20, 200, 30):
      ar = math.radians(a); ex, ey = cx + math.cos(ar) * 90, cy + math.sin(ar) * 40 + 30
      s.add(f'<path d="{leaf(cx, cy, ex, ey, 14, 16 if a < -90 or a > 90 else -16)}" fill="#1e0e32" stroke="{OL}" stroke-width="2.5"/>')
  s.add(dunes(s, [(610, 26, '#1e0e34', '#b88ae8')]))
  # Lampe links, Rauch formt den Dschinn
  s.glow(180, 330, 260, 300, '#b87aff', .35, cls='shx-lglow')
  sm = s.lin('smoke', [(0, '#e0c8ff'), (.4, '#a874f0'), (1, '#6a3ab8')])
  s.add(f'<g class="b8-smoke"><path d="M250 600Q300 560 260 520Q200 480 230 440Q260 410 210 380L150 400Q190 430 170 460Q140 500 200 540Q240 570 226 600Z" fill="{sm}" opacity=".8" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/></g>')
  s.add(f'<path d="M110 420Q80 340 110 300Q150 280 210 300Q250 340 220 420Q180 440 110 420Z" fill="{sm}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M100 330Q60 350 80 380Q120 380 160 370Q200 380 240 380Q262 350 222 330" fill="#9a64e8" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M90 370Q160 352 236 370" stroke="#e0c8ff" stroke-width="2" fill="none" opacity=".35"/>')
  s.add(f'<circle cx="160" cy="256" r="36" fill="#b88aff" stroke="{OL}" stroke-width="4"/>')
  s.add(f'<path d="M122 244Q118 206 160 200Q204 206 198 244Q180 226 160 228Q140 226 122 244Z" fill="#f4ecff" stroke="{OL}" stroke-width="3.5"/><circle cx="160" cy="222" r="7" fill="#ff4a8a" stroke="{OL}" stroke-width="2"/><path d="M160 200Q170 176 186 180" stroke="#f4ecff" stroke-width="5" fill="none" stroke-linecap="round"/>')
  s.add(f'<path d="M144 254l8 3M168 257l8 -3" stroke="{OL}" stroke-width="3" stroke-linecap="round"/><path d="M140 270Q160 290 180 270Q160 280 140 270Z" fill="#fff" stroke="{OL}" stroke-width="2.5"/><path d="M150 250l-2 6M170 250l2 6" stroke="#fff" stroke-width="0"/>')
  s.add(f'<path d="M152 292Q160 312 168 292" fill="#2a1240" stroke="{OL}" stroke-width="2"/>')
  lamp = s.lin('lamp', [(0, '#ffe08a'), (.5, '#d8a030'), (1, '#8a5a10')])
  s.add(f'<path d="M150 640Q150 600 200 596Q250 600 260 624L300 590Q314 586 306 600L270 640Z" fill="{lamp}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M190 596Q200 580 214 596" fill="#d8a030" stroke="{OL}" stroke-width="3"/><path d="M160 616Q200 606 240 614" stroke="#fff6c8" stroke-width="2.5" fill="none" opacity=".4"/>')
  s.add(f'<path d="M110 650Q190 616 300 646Q360 664 380 720H60Q70 670 110 650Z" fill="#24123a" stroke="{OL}" stroke-width="3"/>')
  s.add(s.motes(30, '#e0c8ff', 60, 400, 180, 600, glow=True))
  s.vignette(.7)
  return s.svg()

@scene
def caravan():
  s = Scene('ca', 816)
  s.sky([(0, '#e89a4a'), (.5, '#f4c878'), (1, '#fae0a8')])
  s.glow(1040, 110, 260, 220, '#fff4c8', .6)
  s.add(f'<circle cx="1040" cy="110" r="52" fill="#fff8dc" stroke="#e8b060" stroke-width="3"/>')
  s.add(mesa(240, 440, 140, 60, '#d8a068', '#ffe0b0') + mesa(820, 440, 200, 80, '#d09060', '#ffe0b0'))
  s.add(dunes(s, [(440, 22, '#e0a860', '#fff0c8'), (520, 28, '#d8984e', '#ffe8b8'), (600, 20, '#c8843e', '#ffd8a0')]))
  # Geier
  for (x, y) in [(560, 140), (620, 110), (700, 150)]:
    s.add(f'<path class="b8-bob" d="M{x} {y}q-20 -14 -38 -4q18 -2 24 8q6 -4 14 -4q8 0 14 4q6 -10 24 -8q-18 -10 -38 4z" fill="#3a2414"/>')
  # umgekippter Wagen links
  s.add('<g transform="rotate(-10 180 560)">')
  s.add(f'<path d="M40 640L60 470L300 470L320 640Z" fill="#8a5a2e" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M60 530H310M70 590H316" stroke="#5a3418" stroke-width="5"/><path d="M70 480H296" stroke="#c88a50" stroke-width="2.5" opacity=".35"/>')
  s.add(f'<path d="M60 470Q20 400 70 340Q160 300 260 330Q320 360 300 470Z" fill="#f0e0c0" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M110 330Q120 400 100 470M190 312Q200 390 180 470M250 330Q260 400 240 470" stroke="#c8b090" stroke-width="4" fill="none"/>')
  s.add(f'<path d="M230 330L270 380L250 410Z" fill="#c8a878" stroke="{OL}" stroke-width="2"/>')
  for (x, y, r) in [(330, 460, 56), (60, 660, 44)]:
    s.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{OL}" stroke-width="14"/><circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#6a4020" stroke-width="9"/>'
          + ''.join(f'<path d="M{x} {y}L{n(x + math.cos(k * .785) * r)} {n(y + math.sin(k * .785) * r)}" stroke="#5a3418" stroke-width="5"/>' for k in range(8)) + f'<circle cx="{x}" cy="{y}" r="9" fill="#4a2a10" stroke="{OL}" stroke-width="3"/>')
  s.add('</g>')
  for (x, y, w, h) in [(330, 620, 70, 56), (400, 650, 56, 44), (20, 520, 60, 50)]:
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#b07840" stroke="{OL}" stroke-width="3.5" transform="rotate({-8 + (x % 3) * 8} {x + w / 2} {y + h / 2})"/>')
  s.add(f'<path d="M260 690Q300 670 360 690" stroke="#e8c870" stroke-width="0"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#ffd04a" stroke="{OL}" stroke-width="2"/>' for x, y in [(280, 690), (296, 698), (470, 700), (250, 704)]))
  # Haendler rechts auf einer Kiste, Skarabaeen kreisen
  s.add(f'<ellipse cx="1080" cy="660" rx="220" ry="40" fill="none" stroke="#a8682e" stroke-width="4" stroke-dasharray="10 14" opacity=".6"/>')
  s.add(f'<rect x="1040" y="560" width="90" height="80" fill="#b07840" stroke="{OL}" stroke-width="4"/><path d="M1040 600H1130M1046 566L1124 634" stroke="#6a4020" stroke-width="4"/>')
  s.add(f'<path d="M1060 560Q1056 500 1070 470H1100Q1114 500 1110 560Z" fill="#c83a3a" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M1066 520H1104" stroke="#ffd04a" stroke-width="5"/>')
  s.add(f'<path d="M1072 480L1040 420M1098 480L1132 420" stroke="{OL}" stroke-width="12" stroke-linecap="round"/><path d="M1072 480L1040 420M1098 480L1132 420" stroke="#f0c8a0" stroke-width="7" stroke-linecap="round"/>')
  s.add(f'<circle cx="1085" cy="450" r="20" fill="#f0c8a0" stroke="{OL}" stroke-width="3.5"/><path d="M1064 444Q1066 422 1086 420Q1108 422 1106 444Q1086 434 1064 444Z" fill="#f4ecd8" stroke="{OL}" stroke-width="3"/><ellipse cx="1085" cy="458" rx="6" ry="8" fill="#3a0a0a"/><path d="M1076 446l4 2M1094 446l-4 2" stroke="{OL}" stroke-width="2.5" stroke-linecap="round"/>')
  s.add(scarab(910, 640, 1.3, -20) + scarab(1250, 690, 1.4, 200) + scarab(1180, 600, 1, 160))
  s.add(s.tufts(16, 680, 720, '#a86a2e', 0, 1280))
  s.vignette(.5)
  return s.svg()

@scene
def quicksand():
  s = Scene('qs', 817)
  s.sky([(0, '#d8783a'), (.5, '#f0a85a'), (1, '#f8d08a')])
  s.glow(300, 120, 260, 220, '#fff0c0', .6)
  s.add(f'<circle cx="300" cy="120" r="46" fill="#fff4d0" stroke="#e8a050" stroke-width="3"/>')
  s.add(mesa(800, 450, 160, 70, '#c87e48', '#ffd8a0') + mesa(920, 450, 110, 44, '#c87e48', '#ffd8a0'))
  s.add(dunes(s, [(450, 26, '#d89048', '#ffe0a8'), (530, 30, '#c87e3a', '#ffd898')]))
  # Treibsand rechts
  pit = s.rad('pit', [(0, '#6a3e18'), (.6, '#9a6028'), (1, '#c07e3a')])
  s.add(f'<ellipse cx="1060" cy="620" rx="230" ry="62" fill="{pit}" stroke="{OL}" stroke-width="4"/>')
  s.add(''.join(f'<ellipse class="b8-ring" style="animation-delay:-{k * .7:.1f}s" cx="1060" cy="620" rx="{60 + k * 42}" ry="{16 + k * 11}" fill="none" stroke="#5a3010" stroke-width="3" opacity="{.7 - k * .12:.2f}"/>' for k in range(5)))
  # versinkende Gestalt
  s.add(f'<path d="M1030 624Q1030 570 1060 560Q1090 570 1090 624Z" fill="#3a4a8a" stroke="{OL}" stroke-width="4"/><path d="M1040 580L1010 520M1080 580L1110 520" stroke="{OL}" stroke-width="13" stroke-linecap="round"/><path d="M1040 580L1010 520M1080 580L1110 520" stroke="#3a4a8a" stroke-width="8" stroke-linecap="round"/>')
  s.add(f'<circle cx="1006" cy="514" r="8" fill="#e8b890" stroke="{OL}" stroke-width="3"/><circle cx="1114" cy="514" r="8" fill="#e8b890" stroke="{OL}" stroke-width="3"/><circle cx="1060" cy="540" r="20" fill="#e8b890" stroke="{OL}" stroke-width="3.5"/>')
  s.add(f'<path d="M1040 534Q1042 514 1060 512Q1080 514 1080 534Q1060 524 1040 534Z" fill="#5a3418" stroke="{OL}" stroke-width="2.5"/><ellipse cx="1060" cy="550" rx="4" ry="5" fill="#3a0a0a"/><path d="M1052 538h4M1064 538h4" stroke="{OL}" stroke-width="3" stroke-linecap="round"/>')
  s.add(f'<path d="M1020 624Q1060 612 1100 624Q1060 636 1020 624Z" fill="#8a5424" stroke="{OL}" stroke-width="3"/>')
  # Schaedel am Rand
  s.add(f'<path d="M1250 640Q1250 614 1270 612Q1290 614 1290 640L1282 652H1258Z" fill="#f0e4c8" stroke="{OL}" stroke-width="3"/><circle cx="1264" cy="632" r="5" fill="{OL}"/><circle cx="1280" cy="632" r="5" fill="{OL}"/>')
  # links: toter Baum mit Seil, Felsen
  s.add(f'<path d="M150 690Q160 560 140 470Q120 420 80 390L94 380Q130 404 150 440Q160 380 200 340L212 352Q176 400 176 470Q190 560 200 690Z" fill="#5a3418" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>')
  s.add(f'<path d="M160 520Q190 540 210 580Q230 640 300 650" stroke="#d8b878" stroke-width="5" fill="none"/>' + ''.join(f'<ellipse cx="{300 + k * 4}" cy="{650 - k * 3}" rx="{30 - k * 5}" ry="{10 - k}" fill="none" stroke="#d8b878" stroke-width="5"/>' for k in range(3)))
  s.add(s.rock(80, 712, 200, 100, '#a8683a', '#6a3e1e', '#f0c890') + s.rock(260, 716, 110, 60, '#a8683a', '#6a3e1e'))
  s.add(dunes(s, [(700, 10, '#b8722e', None)]))
  s.add(s.motes(20, '#fff0c8', 0, 1280, 200, 650))
  s.vignette(.5)
  return s.svg()

@scene
def glassstorm():
  s = Scene('gs', 818)
  s.sky([(0, '#3a1e30'), (.35, '#8a4a3a'), (.65, '#d8884a'), (1, '#f0b060')])
  s.glow(220, 160, 260, 220, '#fff0c0', .55)
  s.add(f'<circle cx="220" cy="160" r="48" fill="#fff4d0" stroke="#d88a4a" stroke-width="3"/>')
  # Sturmwand am Horizont
  wall = s.lin('wall', [(0, '#3a2030'), (1, '#6a3a34')])
  cl = 'M400 470Q420 360 520 360Q540 260 660 270Q720 180 840 220Q920 130 1040 190Q1140 140 1220 230Q1300 220 1320 300V480Z'
  s.add(f'<path d="{cl}" fill="{wall}" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>')
  s.add(f'<path d="M520 360Q560 330 600 350M660 270Q700 250 740 270M840 220Q880 200 920 214M1040 190Q1080 180 1110 196" stroke="#a86a5a" stroke-width="4" fill="none" opacity=".6"/>')
  for (x, y) in [(700, 330), (960, 300), (1150, 330), (820, 380)]:
    s.add(f'<path class="ev-crack" style="animation-delay:-{(x % 5) * .5:.1f}s" d="M{x} {y}l10 -14l4 10l12 -16" stroke="#c8f8ff" stroke-width="2.5" fill="none"/>')
  s.add(s.fog(420, 120, '#e8a070', .35))
  s.add(dunes(s, [(500, 26, '#c8783a', '#ffd8a0'), (580, 30, '#b06830', '#ffcc90')]))
  # glasige Streifen im Sand
  for i in range(10):
    x, y = s.r(0, 1280), s.r(600, 700)
    s.add(f'<path d="M{n(x)} {n(y)}l{n(s.r(40, 90))} {n(s.r(-6, 6))}" stroke="#bff4ff" stroke-width="3" stroke-linecap="round" opacity=".45" class="b8-shim" style="animation-delay:-{s.r(0, 3.6):.1f}s"/>')
  # Glaskrieger rechts, halb im Sand
  gl = s.lin('glass', [(0, '#e8fcff'), (.5, '#8ad8f0'), (1, '#3a8ab8')])
  s.add(f'<g opacity=".92"><path d="M1010 640L1000 520Q1000 470 1040 460L1120 460Q1160 470 1160 520L1150 640Z" fill="{gl}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>'
        f'<path d="M1040 460L1080 540L1120 460M1080 540L1020 640M1080 540L1140 640M1000 560L1080 540L1160 560" stroke="#3a7aa8" stroke-width="2" fill="none" opacity=".7"/>'
        f'<path d="M1050 460V420Q1050 380 1080 376Q1110 380 1110 420V460Z" fill="{gl}" stroke="{OL}" stroke-width="4"/><path d="M1056 418H1104" stroke="{OL}" stroke-width="5"/><path d="M1080 376V350" stroke="{OL}" stroke-width="5"/><path d="M1080 352Q1110 360 1120 390" stroke="#bff4ff" stroke-width="6" fill="none" stroke-linecap="round"/>'
        f'<path d="M1150 480L1200 420L1214 432L1166 496Z" fill="{gl}" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M1200 430L1250 250L1262 254L1218 436Z" fill="#e8fcff" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M1186 436L1232 446" stroke="{OL}" stroke-width="8" stroke-linecap="round"/>'
        f'<path d="M1010 480L970 540L986 552L1024 500Z" fill="{gl}" stroke="{OL}" stroke-width="3.5" stroke-linejoin="round"/>'
        f'<path d="M1016 480Q1012 520 1018 600" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/><path d="M1060 400Q1062 386 1074 382" stroke="#fff" stroke-width="2.5" fill="none" opacity=".4"/></g>')
  s.add(f'<path d="M920 724Q960 630 1080 620Q1200 630 1300 660V724Z" fill="#b06830" stroke="{OL}" stroke-width="4"/><path d="M960 660Q1080 640 1200 656" stroke="#ffcc90" stroke-width="3" fill="none" opacity=".4"/>')
  # links: Felsueberhang als Schutz
  s.add(f'<path d="M-20 720V460Q60 420 160 440Q260 450 300 500Q250 500 200 520Q240 600 230 720Z" fill="#7a4a30" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><path d="M-20 480Q60 450 150 460Q240 470 280 500" stroke="#c88a5a" stroke-width="3" fill="none" opacity=".4"/>')
  s.add(f'<path d="M0 560Q80 540 180 560L200 520Q120 500 0 520Z" fill="#4a2a1a" opacity=".6"/>')
  # wirbelnde Glassplitter
  sh = ''
  for i in range(34):
    x, y, z = s.r(500, 1420), s.r(120, 640), s.r(5, 13)
    sh += f'<path class="b8-whirl" style="animation-delay:-{s.r(0, 3.2):.1f}s;animation-duration:{s.r(2.4, 4.4):.1f}s;transform-box:fill-box;transform-origin:center" d="M{n(x)} {n(y)}l{n(z)} {n(z * .4)}l{n(-z * .3)} {n(z * 1.1)}l{n(-z * .9)} {n(-z * .4)}Z" fill="#c8f6ff" stroke="#3a7aa8" stroke-width="1.5"/>'
  s.add(sh)
  for i in range(6):
    y = s.r(200, 600)
    s.add(f'<path class="b8-shim" style="animation-delay:-{s.r(0, 3):.1f}s" d="M{n(s.r(300, 900))} {n(y)}q120 -20 260 0" stroke="#ffe8c8" stroke-width="2" fill="none" opacity=".4"/>')
  s.vignette(.55)
  return s.svg()

if __name__ == '__main__':
  out = {k: f() for k, f in SCENES.items()}
  assert not any('`' in v or '${' in v or '\\' in v for v in out.values())
  js = ('/* Event-Szenen 08.12. neu gestaltet (erzeugt von tools/gen_evbg_1208.py, Bewertung tools/evbg_2026-12-08.md).\n'
        '   Ersetzt die schwachen EVBG2-Hintergruende; Einbindung, viewBox und Klassen wie vorher. */\n'
        'const EVBG_1208 = {\n' + ''.join(f'{k}:`{v}`,\n' for k, v in out.items()) + '};\n'
        f'(function(){{ const st = document.createElement("style"); st.textContent = {json.dumps(EXTRA_CSS)}; document.head.appendChild(st); }})();\n'
        'Object.keys(EVBG_1208).forEach(k => { EVBG2[k] = () => EVBG_1208[k]; });\n')
  open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ev2', 'c30', 'evbg_1208.js'), 'w').write(js)
  print('scenes', len(out), 'bytes', len(js))
