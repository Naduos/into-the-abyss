import json, re, colorsys, sys
sys.path.insert(0, '/tmp/wrathart'); from keys import KEYS
O = json.load(open('/tmp/wrathart/arts_orig.json'))
OL = '#0a0614'

def hx(c):
    c = c.lstrip('#')
    if len(c) == 3: c = ''.join(ch * 2 for ch in c)
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
def tohex(r, g, b): return '#%02x%02x%02x' % tuple(max(0, min(255, round(v * 255))) for v in (r, g, b))

def remap(c):
    r, g, b = hx(c); h, l, s = colorsys.rgb_to_hls(r, g, b); hd = h * 360
    if l < 0.09: return '#12030a'                                    # Kontur: fast schwarz, rot getönt
    if l < 0.34:                                                      # dunkle Gründe (Nachtblau) -> Blutschwarz
        return tohex(*colorsys.hls_to_rgb(350 / 360, l * 0.78, min(1, 0.55 + s * 0.3)))
    if s < 0.18 and l > 0.9: return '#ffd9a8'                          # Weiß (Glanzlinien) -> heißes Glutweiß
    if l > 0.86: return tohex(*colorsys.hls_to_rgb(32 / 360, 0.8, 1))     # Creme -> Glutgelb
    if 15 <= hd <= 45 and s < 0.85 and l > 0.6: return tohex(*colorsys.hls_to_rgb(345 / 360, l * 0.78, 0.18))   # Haut -> aschfahl
    if s < 0.25: return tohex(*colorsys.hls_to_rgb(355 / 360, l * 0.6, 0.25))                                   # Grau/Silber -> rußig
    if 70 < hd < 300:                                                 # Grün/Blau/Violett -> verdorbenes Karmin-Violett
        return tohex(*colorsys.hls_to_rgb(338 / 360, max(0.24, min(0.52, l * 0.72)), 0.78))
    if hd >= 300 or hd < 12:                                          # Rosa/Rot -> Blutrot
        return tohex(*colorsys.hls_to_rgb(356 / 360, max(0.26, min(0.45, l * 0.62)), 0.9))
    # Gold/Gelb/Orange -> Glutrot bis Orange nach Helligkeit
    nh = 4 + max(0, (l - 0.45)) * 70
    return tohex(*colorsys.hls_to_rgb(nh / 360, max(0.3, min(0.6, l * 0.82)), 0.95))

OVC = {'divineinterv': {'#e8ecff': '#4a2236', '#fff': '#a04a5a'}, 'wingsfirm': {'#e8ecff': '#4a2236'},
       'cleansingray': {'#fff4c8': '#ff5a1a', '#fff': '#ffb050'}}
def recolor(svg, key):
    ov_ = list(OVC.get(key, {}).items())
    for i, (a, b) in enumerate(ov_): svg = re.sub(re.escape(a) + r'(?![0-9a-fA-F])', f'@@{i}@@', svg)
    svg = re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b', lambda m: remap(m.group(0)), svg)
    for i, (a, b) in enumerate(ov_): svg = svg.replace(f'@@{i}@@', b)
    svg = re.sub(r'id="([^"]+)"', r'id="\1W"', svg)
    svg = re.sub(r'url\(#([^)]+)\)', r'url(#\1W)', svg)
    return svg

# ---------- Zeichen-Helfer (54er Raster) ----------
def crack(d, w=1.0):
    return (f'<path d="{d}" fill="none" stroke="{OL}" stroke-width="{w + 1.3:.2f}"/>'
            f'<path d="{d}" fill="none" stroke="#ff7a1a" stroke-width="{w * 0.75:.2f}"/>'
            f'<path d="{d}" fill="none" stroke="#ffe08a" stroke-width="{w * 0.3:.2f}"/>')
def eye(x, y, s=1.0, rot=0, slit=True):
    e = (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
         f'<circle r="3.2" fill="#ff2a10" opacity=".35"/>'
         f'<path d="M-3 0Q0 -2.4 3 -.6Q0 2 -3 0Z" fill="#ffe26a" stroke="{OL}" stroke-width=".9"/>')
    if slit: e += f'<path d="M.2 -1.4Q-.4 0 .2 1.2" fill="none" stroke="{OL}" stroke-width=".9"/>'
    return e + '</g>'
def eyes(x, y, sep=3.2, s=0.8):
    return eye(x - sep, y, s, 14) + f'<g transform="translate({x + sep} {y}) scale(-1 1)">' + eye(0, 0, s, 14) + '</g>'
def drip(x, y, ln=6, w=1.6, col='#b0101c'):
    return (f'<path d="M{x - w / 2} {y}Q{x - w / 2} {y + ln * .6} {x - w * .9} {y + ln}A{w * .9} {w * .9} 0 0 0 {x + w * .9} {y + ln}Q{x + w / 2} {y + ln * .6} {x + w / 2} {y}Z" '
            f'fill="{col}" stroke="{OL}" stroke-width=".8"/><path d="M{x - w * .25} {y + ln * .35}V{y + ln * .75}" stroke="#ff8a6a" stroke-width=".5" fill="none"/>')
def thorn(x, y, ang, ln=3.2, w=1.6):
    import math
    a = math.radians(ang); dx, dy = math.cos(a), math.sin(a); px, py = -dy, dx
    tx, ty = x + dx * ln, y + dy * ln
    return f'<path d="M{x + px * w:.2f} {y + py * w:.2f}L{tx:.2f} {ty:.2f}L{x - px * w:.2f} {y - py * w:.2f}Z" fill="#7a1622" stroke="{OL}" stroke-width=".8"/>'
def ember(x, y, r=0.8): return f'<circle cx="{x}" cy="{y}" r="{r * 1.9}" fill="#ff3a10" opacity=".35"/><circle cx="{x}" cy="{y}" r="{r}" fill="#ffd060"/>'
def smoke(d, op=.55): return f'<path d="{d}" fill="none" stroke="#2a0814" stroke-width="2.2" opacity="{op}"/><path d="{d}" fill="none" stroke="#7a1a2a" stroke-width=".8" opacity="{op}"/>'
def grin(x, y, w=5): return f'<path d="M{x - w / 2} {y}Q{x} {y + w * .5} {x + w / 2} {y}L{x + w * .3} {y + .9}L{x + w * .1} {y + .3}L{x - w * .1} {y + 1}L{x - w * .3} {y + .3}Z" fill="#ffd060" stroke="{OL}" stroke-width=".8"/>'
def skull(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-3.4 0A3.4 3.4 0 1 1 3.4 0Q3.4 2 2 2.6V4H-2V2.6Q-3.4 2 -3.4 0Z" fill="#e8d0b0" stroke="{OL}" stroke-width=".9"/>'
            f'<circle cx="-1.3" cy=".3" r=".95" fill="#ff3010" stroke="{OL}" stroke-width=".5"/><circle cx="1.3" cy=".3" r=".95" fill="#ff3010" stroke="{OL}" stroke-width=".5"/>'
            f'<path d="M-.7 4V3M.7 4V3" stroke="{OL}" stroke-width=".5"/></g>')
def core(x, y, r):   # schwarzer Glutkern mit Sternriss statt Auge
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#1a0408" stroke="#ff5a1a" stroke-width="{max(.8, r * .18):.2f}"/>'
            + crack(f'M{x - r * .7} {y - r * .3}L{x - r * .15} {y}L{x - r * .4} {y + r * .65}', .5) + crack(f'M{x + r * .6} {y - r * .55}L{x + r * .1} {y - r * .05}L{x + r * .65} {y + r * .45}', .5)
            + f'<circle cx="{x}" cy="{y}" r="{r * .22}" fill="#ffb030"/>')
RIM = '<circle cx="27" cy="27" r="22.6" fill="none" stroke="#ff4a1a" stroke-width=".9" opacity=".55"/>'
def bg_glow(gid, cx=27, cy=27, r=20, col='#ff3a10', op=.45):
    return (f'<radialGradient id="{gid}"><stop offset="0" stop-color="{col}" stop-opacity="{op}"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{gid})"/>')

# ---------- je Karte: Zusätze (vor = hinter dem Motiv, nach = darüber) ----------
OV = {}
def ov(k, pre='', post=''): OV[k] = (pre, post)

ov('celmend', post=crack('M27 13L25.5 18L28.5 21L26 26L29 30L27 34L28 41', 1.0) + crack('M13 27H17L19 25.5', .8) + drip(25, 41, 5) + drip(30, 41, 3.2, 1.3) + ember(42, 13) + ember(12, 40, .6))
ov('starlit', post=crack('M13 22L17 26L14.5 30L18.5 35L17 40', .9) + crack('M33 11L33.4 16L32 20L34 24L33 29', .7) + drip(17.5, 43, 3.5, 1.2) + ember(42, 10, .7))
ov('starblessing', post=crack('M27 10L26 15L28.6 19L26.4 23L27.5 26', .8)
   + ''.join(thorn(x, y, a, 2.2, .7) for x, y, a in [(47, 34.5, -20), (44.5, 39, 10)])
   + drip(20, 46.5, 4, 1.3) + drip(31, 47, 3, 1.1))
ov('greatermend', post=''.join(thorn(27 + 21 * c, 27 + 21 * s, a, 3, 1.1) for c, s, a in
    [(1, 0, 0), (.707, .707, 45), (0, 1, 90), (-.707, .707, 135), (-1, 0, 180), (-.707, -.707, 225), (0, -1, 270), (.707, -.707, 315)])
   + crack('M21 12L24 17L22.5 21L26 24L24 28L28 31L26.5 35L29 42', 1.0) + crack('M42 21L37 23.5L38.5 27', .7) + drip(24, 42, 4.5))
ov('eternalradiance', post=core(27, 27, 7.4) + crack('M14 22L18.5 24L17 27.5L20 30', .7) + ember(45, 22) + ember(41, 45, .6))
ov('astralconv', post=core(27, 27, 5.2) + smoke('M20 47Q24 43 22 39Q20 36 24 33') + ember(9, 16, .6) + ember(46, 30, .6))
ov('twinstars', post=crack('M18 13L17 19L19.4 22.5L17.2 27', .8) + crack('M36 21L35.4 26L37.4 29L35.6 34', .8) + drip(18, 29, 3, 1.1) + ember(46, 18, .6))
ov('c3_patientlight', post=drip(23, 25, 7, 1.6, '#2a0a10') + drip(31, 26, 5, 1.4, '#2a0a10') + crack('M27 27L25.6 31L28 35L26.4 40', .7) + crack('M42 9L41.4 12.5L43.4 14.5L42.4 19', .6) + smoke('M27 9Q24 5 27 2'))
ov('divinerest', post=crack('M27 22.4L25 26L28.6 29.4L25.6 33.4L27.4 36L27 40.6', 1.3) + drip(27, 40.6, 5, 1.5))
ov('seraphblessing', post=crack('M23 13L25.5 15.5L24.4 18', .7) + crack('M33 12.6L31.4 15.6L33 18', .6))
ov('celoverg', post=''.join(thorn(x, y, a, 2.6, .8) for x, y, a in [(23.5, 44, 200), (25.6, 36, -20), (21, 27, 195), (29.6, 22.5, -10), (30.4, 31.5, 15), (17.5, 20.5, 230)])
   + drip(41, 34, 3.5, 1.3, '#4a0a20'))
ov('divineinterv', post='<path d="M17 22L13 30H17L14 37" fill="none" stroke="#0a0614" stroke-width="2.6"/><path d="M17 22L13 30H17L14 37" fill="none" stroke="#ff6a20" stroke-width="1.2"/>'
   + '<path d="M40 22L37 28H40L38 33" fill="none" stroke="#0a0614" stroke-width="2.2"/><path d="M40 22L37 28H40L38 33" fill="none" stroke="#ff6a20" stroke-width="1"/>' + eye(27, 37.5, .75, 0))
ov('litanylight', post=crack('M24 36L23 38.6L25 40.4', .55) + drip(25.5, 46, 4.5, 1.3) + skull(27, 24.5, .95) + ember(44, 13, .6))
ov('c3_slowsunrise', post=eye(27, 34, 1.5, 0) + crack('M10 40L16 43L22 41L28 45L36 42L44 44', .7) + drip(16, 47, 2.6, 1.1) + drip(37, 47, 3, 1.1))
ov('seraphgrace', post=crack('M18 11.5L21 14L19.8 15.5', .6) + crack('M31.5 11L33.5 13.8L31.6 15.3', .6) + eyes(27, 21.5, 1.9, .45)
   + ''.join(thorn(x, y, a, 2.4, .8) for x, y, a in [(6, 12.5, 250), (11, 22, 180), (48.5, 12.5, -70), (43.5, 22, 0)]) + drip(27, 46, 3, 1.2))
ov('divinerebirth', post=eyes(27, 25, 2.2, .55) + crack('M20 22L18 27L20.5 31', .7) + crack('M34 22L36 27L33.5 31', .7) + smoke('M15 46Q18 42 15 38'))
ov('thousandyears', post='<circle cx="14" cy="11" r="4.6" fill="#1a0408" stroke="#ff6a20" stroke-width="1.1"/>' + eye(14, 11, .9, 0) + crack('M20 42L24 39.6L28 41.5L33 39L38 40.5', .7) + drip(27, 45, 3, 1.2))
ov('astralbened', post=crack('M23 13L25 15.6L23.6 17', .6) + crack('M27 24L26 30L28 34L26.5 40', .8)
   + ''.join(thorn(x, y, a, 1.8, .55) for x, y, a in [(24, 19, 250), (30, 19, 290)]) + eyes(27, 12, 3, .5))
ov('harvestdawn', post=drip(47.5, 30, 6, 1.5) + drip(43, 24, 4, 1.2) + crack('M20 42L24 38.6L27 41L30.5 37.8L34 41.5', .9) + ''.join(thorn(x, y, a, 1.8, .6) for x, y, a in [(21, 34, 180), (35, 34, 0)]))
ov('eclipse', post=crack('M17 22L22 26L20 31L25 35', .9) + crack('M36 20L39 24L37.6 28L33 31', .8) + ember(27, 27, 1.1))
ov('dawnembrace', post=core(27, 24, 4.6) + ''.join(thorn(x, y, a, 2.2, .7) for x, y, a in [(7, 46, 100), (12, 47, 85), (42.5, 47, 95), (47.5, 46, 80)]))
ov('astralpurif', post=drip(16, 34, 3.5, 1.2) + drip(37, 34, 3, 1.1) + skull(27, 14.5, .8) + crack('M18 42L22 44L27 42.6L32 44.6L37 43', .6))
ov('lightabsol', post=core(27, 27, 4.8) + smoke('M10 44Q14 40 11 36'))
ov('cleansingray', post=''.join(thorn(x, y, a, 3.4, 1.1) for x, y, a in [(9, 30, 250), (44, 30, 290), (17, 38, 265), (28, 36, 275), (36, 37, 260)]) + drip(20, 44, 3.5, 1.2) + drip(33, 44.5, 3, 1.1))
ov('astralremedy', post=skull(27, 36, 1.1) + crack('M37 30L34 34L36 38', .7) + '<circle cx="30" cy="27" r="1.3" fill="#ff8a40" stroke="#0a0614" stroke-width=".6"/><circle cx="20" cy="29" r=".9" fill="#ff8a40" stroke="#0a0614" stroke-width=".5"/>' + smoke('M25 8Q28 4 25 1'))
ov('angelicveil', post='<path d="M30 22L34 26L31 30L35 35L31 38L28 33Z" fill="#12030a" stroke="#0a0614" stroke-width="1.2"/>' + crack('M30 22L28 16L30 12', .6) + crack('M31 38L30 42L32 45', .6) + ember(33, 30, .7) + drip(20, 44, 4, 1.3))
ov('guidinglight', post=eye(27, 21, 1.05, 0) + crack('M23 14L25 19L23 23L24.6 27', .6) + crack('M31 15L29.5 19', .5) + smoke('M27 7Q24 4 27 1'))
ov('astralinfusion', post=crack('M27 22L25.6 26L28.4 29L26.6 33', 1.0) + drip(27, 33.6, 5, 1.5) + ember(38, 10, .6))
ov('hymndawn', post=crack('M17 25L21 22L24 26L27.5 21.5L31 25.5L34 22L37.5 25', 1.0) + crack('M22 33L24 36L22 38', .6) + crack('M32 33L30 36L32.4 38', .6) + ember(46, 21, .6) + smoke('M12 44Q16 40 13 36'))
ov('seraphicprot', post=crack('M27 11L25 16L28 20L25.5 25L28.4 30L26 35L27 39', 1.0) + crack('M20 20L23 22', .6))
ov('starbound', post=drip(16, 38, 5, 1.3) + drip(22, 31.5, 3.2, 1.1) + crack('M37 9L36 13L38.5 16', .6) + eyes(38, 13, 1.7, .4))
ov('celestialbond', post=crack('M27 22L25.6 25L28 27.4L26.4 30', .9) + drip(27, 29, 4, 1.3) + ''.join(thorn(x, y, a, 2.2, .7) for x, y, a in [(19, 26, 250), (35, 26, 290), (19, 33, 110), (35, 33, 70)]))
ov('constellation', post=''.join(eye(x, y, .5, 0) for x, y in [(15, 16.5), (40.5, 13.5), (35, 40)]) + skull(27, 27, .7))
ov('wingsfirm', post=''.join(thorn(x, y, a, 2.4, .8) for x, y, a in [(8, 11, 230), (12, 22, 190), (16, 33, 170), (46, 11, -50), (42, 22, -10), (38, 33, 10)])
   + '<path d="M21 42.5L18.5 46.5H21L19.4 49.5" fill="none" stroke="#0a0614" stroke-width="2"/><path d="M21 42.5L18.5 46.5H21L19.4 49.5" fill="none" stroke="#ff6a20" stroke-width=".9"/>' + crack('M27 21L26 26L28 30L27 35', .7))
ov('aegisseraph', post=crack('M27 21L25 25L28 28L26 32L28 36L26.5 39', .9) + eye(27, 27, .65, 0) + drip(20, 40, 3, 1.1))
ov('celimmortal', post=crack('M24 6L23 10L25.4 13L24 17', .7) + crack('M27 26L26 31L28.4 35L26.4 40L27.6 48', 1.0) + skull(27, 13.6, .9) + drip(29.5, 48, 3, 1.2))
ov('c3_overflow', post=drip(15, 23, 6, 1.5) + drip(38.5, 23, 7, 1.6) + drip(29, 23.5, 4, 1.2) + crack('M24 28L26 31L25 34', .6))

DROP = {'astralremedy': [r'<path d="M27 32L28\.3 35\.2[^>]*/>']}   # Stern auf dem Trank weg (Wrath)
def build(k):
    a = O[k]['art']
    for rx in DROP.get(k, []): a, n = re.subn(rx, '', a); assert n == 1, k
    m = re.match(r'<svg[^>]*>([\s\S]*)</svg>$', a); inner = m.group(1) if m else a
    w = recolor(inner, k)
    pre, post = OV.get(k, ('', ''))
    # Zusätze in die Stroke-Gruppe hinein (gleiche linejoin/linecap)
    m2 = re.search(r'<circle cx="27" cy="27" r="23"[^>]*/>', w)
    if m2: w = w[:m2.end()] + RIM + w[m2.end():]
    else: w = RIM + w
    if w.endswith('</g>'): w = w[:-4] + post + '</g>'
    else: w = w + post
    return pre + w

if __name__ == '__main__':
    W = {k: build(k) for k in KEYS}
    json.dump(W, open('/tmp/wrathart/arts_wrath.json', 'w'), indent=0)
    print(len(W), len(set(W.values())))
