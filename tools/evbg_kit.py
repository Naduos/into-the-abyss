# Werkzeugkasten fuer Event-Szenenbilder 1280x720 (flach, kraeftige Farben, dunkle Kontur, dezenter Glanz).
# Benutzt von tools/gen_evbg_1208.py. Zufall nur ueber random.Random(seed) -> Bilder sind fest (gleich in Koop).
import math, random
OL = '#0a0614'

def n(v):
  return str(int(round(v)))

def cr_path(pts, closed=False, t=.5):
  """Catmull-Rom durch Punkte -> glatter Pfad (nur Kurventeil, beginnt mit M)."""
  if len(pts) < 2: return ''
  P = [pts[0]] + list(pts) + [pts[-1]]
  d = f'M{n(pts[0][0])} {n(pts[0][1])}'
  for i in range(1, len(P) - 2):
    p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
    c1 = (p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3)
    c2 = (p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3)
    d += f'C{n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(p2[0])} {n(p2[1])}'
  return d

class Scene:
  def __init__(s, key, seed):
    s.k = key; s.R = random.Random(seed); s.defs = []; s.b = []
  def id(s, nm): return f'b8{s.k}{nm}'
  def u(s, nm): return f'url(#{s.id(nm)})'
  def r(s, a=0., b=1.): return a + s.R.random() * (b - a)
  # ---------- Verlaeufe ----------
  def lin(s, nm, stops, x1=0, y1=0, x2=0, y2=1, user=False):
    st = ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{op}"' if op != 1 else '') + '/>' for (o, c, *rest) in stops for op in [rest[0] if rest else 1])
    gu = ' gradientUnits="userSpaceOnUse"' if user else ''
    s.defs.append(f'<linearGradient id="{s.id(nm)}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"{gu}>{st}</linearGradient>'); return s.u(nm)
  def rad(s, nm, stops, cx=.5, cy=.5, r=.5, user=False, fx=None, fy=None):
    st = ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{op}"' if op != 1 else '') + '/>' for (o, c, *rest) in stops for op in [rest[0] if rest else 1])
    gu = ' gradientUnits="userSpaceOnUse"' if user else ''
    fxy = (f' fx="{fx}"' if fx is not None else '') + (f' fy="{fy}"' if fy is not None else '')
    s.defs.append(f'<radialGradient id="{s.id(nm)}" cx="{cx}" cy="{cy}" r="{r}"{fxy}{gu}>{st}</radialGradient>'); return s.u(nm)
  def add(s, *parts): s.b.extend(parts); return s
  # ---------- Grundformen ----------
  def sky(s, stops): s.add(f'<rect width="1280" height="720" fill="{s.lin("sky", stops)}"/>')
  def glow(s, x, y, rx, ry, col, op=.6, cls='', nm=None):
    nm = nm or f'gl{len(s.defs)}'
    g = s.rad(nm, [(0, col, op), (.45, col, op * .35), (1, col, 0)])
    c = f' class="{cls}"' if cls else ''
    s.add(f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{g}"{c}/>')
  def stars(s, cnt, y0=0, y1=320, col='#fff', x0=0, x1=1280, big=4):
    o = ''
    for i in range(cnt):
      x, y = s.r(x0, x1), s.r(y0, y1) ** 1 if False else s.r(y0, y1)
      o += f'<circle cx="{n(x)}" cy="{n(y)}" r="{s.r(.5, 1.6):.1f}" fill="{col}" opacity="{s.r(.25, .85):.2f}"/>'
    for i in range(big):
      x, y, z = s.r(x0, x1), s.r(y0, y1 * .8), s.r(3, 6)
      o += f'<path class="shx-glint" style="animation-delay:-{s.r(0,4):.1f}s" d="M{n(x)} {n(y - z)}Q{n(x + 1)} {n(y - 1)} {n(x + z)} {n(y)}Q{n(x + 1)} {n(y + 1)} {n(x)} {n(y + z)}Q{n(x - 1)} {n(y + 1)} {n(x - z)} {n(y)}Q{n(x - 1)} {n(y - 1)} {n(x)} {n(y - z)}Z" fill="{col}"/>'
    s.add(o)
  def moon(s, x, y, r, col='#f4ecff', shade='#c8b8e8', halo='#d8c8ff', haloR=3.2, haloOp=.35, craters=True):
    s.glow(x, y, r * haloR, r * haloR, halo, haloOp, nm='moonhalo')
    g = s.rad('moon', [(0, col), (.75, col), (1, shade)], cx=.4, cy=.38, r=.65)
    o = f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{g}" stroke="{OL}" stroke-width="3"/>'
    if craters:
      for (dx, dy, rr) in [(-.3, -.15, .18), (.25, .2, .13), (.05, -.42, .09), (-.12, .38, .1)]:
        o += f'<circle cx="{n(x + dx * r)}" cy="{n(y + dy * r)}" r="{n(rr * r)}" fill="{shade}" opacity=".55"/>'
    o += f'<path d="M{n(x - r * .62)} {n(y - r * .45)}Q{n(x - r * .45)} {n(y - r * .78)} {n(x - r * .1)} {n(y - r * .82)}" stroke="#fff" stroke-width="{n(max(2, r * .07))}" fill="none" stroke-linecap="round" opacity=".4"/>'
    s.add(o)
  def ridge_pts(s, base, amp, step=40, rough=.5, peaks=None):
    """Hoehenlinie: Summe von Sinuswellen + Zufall."""
    ph = [s.r(0, 6.3) for _ in range(4)]; fr = [s.r(.004, .007), s.r(.010, .016), s.r(.022, .03), s.r(.05, .07)]
    pts = []
    x = -40
    while x <= 1320:
      y = base - amp * (.55 * math.sin(x * fr[0] + ph[0]) + .3 * math.sin(x * fr[1] + ph[1]) + .15 * rough * math.sin(x * fr[2] + ph[2]) + .08 * rough * math.sin(x * fr[3] + ph[3]))
      if peaks:
        for (px, ph_, pw) in peaks: y -= ph_ * max(0, 1 - abs(x - px) / pw) ** 1.6
      pts.append((x, y)); x += step
    return pts
  def ridge(s, base, amp, fill, step=40, rough=.5, peaks=None, stroke=OL, sw=3, smooth=True, op=1, extra=''):
    pts = s.ridge_pts(base, amp, step, rough, peaks)
    if smooth: d = cr_path(pts) + 'L1320 760L-40 760Z'
    else: d = 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in pts) + 'L1320 760L-40 760Z'
    so = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    s.add(f'<path d="{d}" fill="{fill}"{so}' + (f' opacity="{op}"' if op != 1 else '') + f'{extra}/>')
    return pts
  def mountains(s, base, peaks, fill, snow=None, shade=None, stroke=OL, sw=3):
    """Gezackte Bergkette: peaks = [(x, hoehe, halbbreite)]. Schneekappen + Schattenseite."""
    o = ''
    for (px, h, w) in peaks:
      top = base - h; pts = [(px - w, base)]
      k = 5
      for i in range(1, k):
        t = i / k; pts.append((px - w + w * t + s.r(-w * .06, w * .06), base - h * t ** 1.15 + s.r(-h * .05, h * .05)))
      pts.append((px, top))
      for i in range(k - 1, 0, -1):
        t = i / k; pts.append((px + w - w * t + s.r(-w * .06, w * .06), base - h * t ** 1.1 + s.r(-h * .05, h * .05)))
      pts.append((px + w, base))
      d = 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in pts) + 'Z'
      o += f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'
      if shade:
        sd = f'M{n(px)} {n(top)}' + ''.join(f'L{n(x)} {n(y)}' for x, y in pts[k + 1:]) + f'L{n(px + w * .15)} {n(base)}L{n(px + s.r(-8, 8))} {n(top + h * .45)}Z'
        o += f'<path d="{sd}" fill="{shade}" opacity=".55"/>'
      if snow:
        sh = h * s.r(.22, .32); y2 = top + sh
        sp = f'M{n(px)} {n(top)}L{n(px + w * sh / h * 1.05)} {n(y2)}'
        for i in range(4):
          xx = px + w * sh / h * (1.05 - (i + 1) * .5); sp += f'L{n(xx + w * .05)} {n(y2 - s.r(6, 18))}L{n(xx)} {n(y2 + s.r(0, 8))}'
        sp += f'L{n(px - w * sh / h * 1.05)} {n(y2)}Z'
        o += f'<path d="{sp}" fill="{snow}" stroke="{stroke}" stroke-width="{max(1.5, sw - 1)}" stroke-linejoin="round"/>'
    s.add(o)
  def pine(s, x, yb, h, col, dark=None, light=None, ol=OL, sw=3, tiers=None, lean=0, donly=False):
    tiers = tiers or max(3, min(6, int(h / 45)))
    w = h * .36; top = yb - h; trunkH = h * .1
    R = []; L = []
    for i in range(tiers):
      t = (i + 1) / tiers
      yo = top + (h - trunkH) * t; wo = w * (.25 + .75 * t) * s.r(.9, 1.08)
      yi = yo - (h - trunkH) / tiers * .38; wi = wo * .42
      R.append((x + wo + lean * (1 - t), yo, x + wi, yi)); L.append((x - wo + lean * (1 - t), yo + s.r(-3, 3), x - wi, yi))
    d = f'M{n(x + lean)} {n(top)}'
    for i, (xo, yo, xi, yi) in enumerate(R):
      d += f'Q{n((x + lean + xo) / 2 + w * .06)} {n(yo - (h / tiers) * .5)} {n(xo)} {n(yo)}'
      d += f'L{n(xi)} {n(yi + (h / tiers) * .55)}' if i < tiers - 1 else ''
    d += f'L{n(x + w * .09)} {n(yb - trunkH)}L{n(x + w * .07)} {n(yb)}L{n(x - w * .07)} {n(yb)}L{n(x - w * .09)} {n(yb - trunkH)}'
    for i in range(tiers - 1, -1, -1):
      xo, yo, xi, yi = L[i]
      if i < tiers - 1: d += f'L{n(xi)} {n(yi + (h / tiers) * .55)}'
      d += f'L{n(xo)} {n(yo)}'
      d += f'Q{n((x + lean + xo) / 2 - w * .06)} {n(yo - (h / tiers) * .5)} ' + (f'{n(x + lean)} {n(top)}' if i == 0 else f'{n(L[i - 1][2])} {n(L[i - 1][3] + (h / tiers) * .55)}')
    d += 'Z'
    if donly: return d
    so = f' stroke="{ol}" stroke-width="{sw}" stroke-linejoin="round"' if ol else ''
    o = f'<path d="{d}" fill="{col}"{so}/>'
    if dark:  # Schattenseite rechts
      sd = f'M{n(x + lean)} {n(top)}'
      for i, (xo, yo, xi, yi) in enumerate(R):
        sd += f'Q{n((x + lean + xo) / 2 + w * .06)} {n(yo - (h / tiers) * .5)} {n(xo)} {n(yo)}'
        sd += f'L{n(xi)} {n(yi + (h / tiers) * .55)}' if i < tiers - 1 else ''
      sd += f'L{n(x + w * .05)} {n(yb - trunkH)}L{n(x + lean * .1 + w * .02)} {n(top + h * .1)}Z'
      o += f'<path d="{sd}" fill="{dark}" opacity=".6"/>'
    if light:  # Glanzkanten links
      for i, (xo, yo, xi, yi) in enumerate(L[:tiers]):
        x0 = x + lean if i == 0 else L[i - 1][2]
        o += f'<path d="M{n(xo + (x0 - xo) * .25)} {n(yo - (h / tiers) * .12)}Q{n((x0 + xo) / 2 - w * .02)} {n(yo - (h / tiers) * .45)} {n(x0 + (xo - x0) * .25)} {n(yo - (h / tiers) * .72)}" stroke="{light}" stroke-width="{n(max(1.2, h / 160))}" fill="none" stroke-linecap="round" opacity=".3"/>'
    return o
  def pines(s, cnt, yb, hmin, hmax, col, x0=-40, x1=1320, ol=OL, sw=2.5, dark=None, light=None, skip=None):
    xs = sorted(s.r(x0, x1) for _ in range(cnt)); o = ''; ds = ''
    for x in xs:
      if skip and skip[0] < x < skip[1]: continue
      h = s.r(hmin, hmax)
      if dark or light: o += s.pine(x, yb + s.r(-6, 10), h, col, dark, light, ol, sw)
      else: ds += s.pine(x, yb + s.r(-6, 10), h, col, ol=ol, sw=sw, donly=True)
    if ds: o += f'<path d="{ds}" fill="{col}"' + (f' stroke="{ol}" stroke-width="{sw}" stroke-linejoin="round"' if ol else '') + '/>'
    return o
  def blobs(s, circles, fill, ol=OL, sw=4, hi=None):
    """Krone/Busch: Kreise mit gemeinsamem Umriss (erst Konturen, dann Fuellungen)."""
    o = ''.join(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r + sw / 2)}" fill="{ol}"/>' for x, y, r in circles) if ol else ''
    o += ''.join(f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}"/>' for x, y, r in circles)
    if hi:
      for x, y, r in circles[:max(1, len(circles) // 2)]:
        o += f'<path d="M{n(x - r * .7)} {n(y - r * .2)}Q{n(x - r * .6)} {n(y - r * .7)} {n(x - r * .1)} {n(y - r * .8)}" stroke="{hi}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/>'
    return o
  def rock(s, x, yb, w, h, col, dark, light=None, ol=OL, sw=3):
    k = 7; pts = []
    for i in range(k + 1):
      a = math.pi * i / k; rr = s.r(.82, 1.05)
      pts.append((x - math.cos(a) * w / 2 * rr, yb - math.sin(a) * h * rr * (1 if .15 < i / k < .85 else .7)))
    d = 'M' + 'L'.join(f'{n(px)} {n(py)}' for px, py in pts) + 'Z'
    o = f'<path d="{d}" fill="{col}" stroke="{ol}" stroke-width="{sw}" stroke-linejoin="round"/>'
    sd = f'M{n(x + w * .05)} {n(yb - h * .9)}' + ''.join(f'L{n(px)} {n(py)}' for px, py in pts[k // 2 + 1:]) + f'L{n(x + w * .1)} {n(yb)}Z'
    o += f'<path d="{sd}" fill="{dark}" opacity=".7"/>'
    if light: o += f'<path d="M{n(pts[1][0] + 3)} {n(pts[1][1] + 2)}L{n(pts[2][0] + 2)} {n(pts[2][1] + 3)}L{n(pts[3][0])} {n(pts[3][1] + 3)}" stroke="{light}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".3"/>'
    return o
  def tufts(s, cnt, y0, y1, col, x0=0, x1=1280, hmin=10, hmax=26, op=1):
    o = ''
    for _ in range(cnt):
      x, y, h = s.r(x0, x1), s.r(y0, y1), s.r(hmin, hmax)
      o += f'<path d="M{n(x - 6)} {n(y)}Q{n(x - 5)} {n(y - h * .6)} {n(x - 10)} {n(y - h)}Q{n(x - 1)} {n(y - h * .6)} {n(x)} {n(y - h * .2)}Q{n(x + 1)} {n(y - h * .8)} {n(x + 3)} {n(y - h * 1.1)}Q{n(x + 4)} {n(y - h * .5)} {n(x + 7)} {n(y)}Z" fill="{col}"' + (f' opacity="{op}"' if op != 1 else '') + '/>'
    return o
  def motes(s, cnt, col, x0=0, x1=1280, y0=100, y1=640, rmin=1, rmax=2.6, glow=False):
    o = ''
    for _ in range(cnt):
      x, y, r = s.r(x0, x1), s.r(y0, y1), s.r(rmin, rmax)
      st = f'animation-delay:-{s.r(0,9):.1f}s;animation-duration:{s.r(6,12):.1f}s'
      if glow: o += f'<g class="ev-mote" style="{st}"><circle cx="{n(x)}" cy="{n(y)}" r="{n(r * 3.5)}" fill="{col}" opacity=".18"/><circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{col}"/></g>'
      else: o += f'<circle class="ev-mote" cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{col}" style="{st}"/>'
    return o
  def fog(s, y, h, col, op, nm=None):
    nm = nm or f'fog{len(s.defs)}'
    g = s.lin(nm, [(0, col, 0), (.5, col, op), (1, col, 0)])
    pts = s.ridge_pts(y, h * .25, 80, .3)
    d = cr_path(pts) + f'L1320 {n(y + h)}L-40 {n(y + h)}Z'
    return f'<path d="{d}" fill="{g}"/>'
  def rays(s, x, y, angs, length, col, op=.18, width=60, nm=None):
    nm = nm or f'ray{len(s.defs)}'
    g = s.lin(nm, [(0, col, op), (1, col, 0)], x1=0, y1=0, x2=1, y2=0)
    o = ''
    for a in angs:
      w = width * s.r(.6, 1.3)
      o += f'<g transform="translate({n(x)} {n(y)}) rotate({n(a)})"><path d="M0 {n(-w * .15)}L{n(length)} {n(-w)}L{n(length)} {n(w)}L0 {n(w * .15)}Z" fill="{g}"/></g>'
    return o
  def vignette(s, op=.72):
    g = s.rad('vig', [(.55, '#000', 0), (1, '#000', op)], r=.75)
    s.add(f'<rect width="1280" height="720" fill="{g}"/>')
  def svg(s):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>' + ''.join(s.defs) + '</defs>' + ''.join(s.b) + '</svg>')

# ---------- weitere Formen ----------
def crown(s, cx, cy, rx, ry, cols, cnt=14, ol=OL, sw=4):
  """Laubkrone aus vielen Kreisen: dunkle Basis, mittlere Lage oben links versetzt, kleine helle Tupfer."""
  dark, mid, light = cols; C = []
  for i in range(cnt):
    a = s.r(0, 6.283); d = s.r(0, 1) ** .6
    C.append((cx + math.cos(a) * rx * d, cy + math.sin(a) * ry * d, s.r(.28, .42) * (rx + ry) / 2))
  C.sort(key=lambda c: c[1])
  o = s.blobs(C, dark, ol, sw)
  M = [(x - r * .12, y - r * .22, r * .78) for x, y, r in C if y < cy + ry * .35]
  o += s.blobs(M, mid, None)
  L = [(x - r * .3, y - r * .42, r * .3) for x, y, r in C if y < cy - ry * .1]
  o += s.blobs(L, light, None)
  return o

def taper(x0, y0, x1, y1, w0, w1=1.5, bend=0):
  """Spitz zulaufender Ast/Wurzel als Flaeche."""
  dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
  mx, my = (x0 + x1) / 2 + nx * bend, (y0 + y1) / 2 + ny * bend
  wm = (w0 + w1) / 2
  return (f'M{n(x0 + nx * w0 / 2)} {n(y0 + ny * w0 / 2)}Q{n(mx + nx * wm / 2)} {n(my + ny * wm / 2)} {n(x1 + nx * w1 / 2)} {n(y1 + ny * w1 / 2)}'
          f'L{n(x1 - nx * w1 / 2)} {n(y1 - ny * w1 / 2)}Q{n(mx - nx * wm / 2)} {n(my - ny * wm / 2)} {n(x0 - nx * w0 / 2)} {n(y0 - ny * w0 / 2)}Z')

def leaf(x0, y0, x1, y1, w, bend=0):
  """Langes Blatt (Wedel) von Basis zu Spitze."""
  dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
  mx, my = x0 + dx * .45 + nx * bend, y0 + dy * .45 + ny * bend
  return (f'M{n(x0)} {n(y0)}Q{n(mx + nx * w)} {n(my + ny * w)} {n(x1)} {n(y1)}Q{n(mx - nx * w)} {n(my - ny * w)} {n(x0)} {n(y0)}Z')

def plant(s, x, y, size, col, dark, cnt=7, spread=140, ol=OL, up=-90):
  o = ''
  angs = sorted(up - spread / 2 + spread * i / (cnt - 1) + s.r(-8, 8) for i in range(cnt))
  for i, a in enumerate(angs):
    L = size * s.r(.7, 1.05) * (1 - abs(a - up) / spread * .5); ar = math.radians(a)
    ex, ey = x + math.cos(ar) * L, y + math.sin(ar) * L * .95 + abs(math.cos(ar)) * L * .25
    b = (a - up) * .4
    o += f'<path d="{leaf(x, y, ex, ey, L * .12, b)}" fill="{col if i % 2 else dark}" stroke="{ol}" stroke-width="2.5" stroke-linejoin="round"/>'
    mx, my = x + (ex - x) * .5, y + (ey - y) * .5
    o += f'<path d="M{n(x)} {n(y)}Q{n(mx)} {n(my)} {n(ex)} {n(ey)}" stroke="{ol}" stroke-width="1.2" fill="none" opacity=".45"/>'
  return o
Scene.crown = crown; Scene.plant = plant
