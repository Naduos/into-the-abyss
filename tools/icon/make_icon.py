#!/usr/bin/env python3
"""Programmsymbol „Plaguedoctor-Büste" als Vektor, für jede Größe einzeln gerendert (kein Herunterskalieren).
   Konturen werden in echten Pixeln der Zielgröße festgelegt: kleine Größen bekommen dicke, einfache Formen
   (ohne Nähte/Glanz), große mehr Details. Rendern mit rsvg-convert.
   Aufruf: python3 tools/icon/make_icon.py [zielordner]
     -> icon.png (256), icon.ico (16 20 24 32 40 48 64 96 128 256), win_icon_<N>.ico (Fenster/Taskleiste je DPI),
        svg/icon_<N>.svg
   Fenster-Icons (Godot set_native_icon): Windows skaliert beide HICONs auf SM_CXICON (32 px × DPI) –
   deshalb enthält win_icon_<N>.ico genau zwei Bilder: N = 32×Skala (groß, Taskleiste) und 16×Skala
   (als „16“ eingetragen, wird von Windows exakt 2× vergrößert und in der Titelleiste exakt halbiert)."""
import io, os, struct, subprocess, sys
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else D
ICO_SIZES = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256]
WIN_SCALES = {100: (32, 16), 125: (40, 20), 150: (48, 24), 175: (56, 28), 200: (64, 32), 250: (80, 40), 300: (96, 48)}

INK = '#0b0912'      # Kontur
RIM = '#86e85e'      # heller Saum (lesbar auf dunkler Taskleiste)

def svg(n, disp=None):
    """SVG für n Pixel. disp: Größe, für die Konturen gewählt werden (Taskleiste zeigt das 32er-Bild mit 24 px)."""
    d = disp or n
    u = 256.0 / n                     # SVG-Einheiten je Zielpixel
    k = n / d                          # Konturen für Anzeigegröße d, umgerechnet auf n
    def px(p): return p * u * k        # p Pixel (bei Anzeigegröße d) in SVG-Einheiten
    ow = px(1.0 if d <= 20 else 1.25 if d <= 32 else 1.5 if d <= 48 else 2.0 if d <= 64 else 3.0 if d <= 128 else 5.0)
    rim = px(1.0 if d <= 32 else 1.25 if d <= 64 else 2.0 if d <= 128 else 3.5)
    tiny = d <= 24                     # nur Silhouette + Brille + Schnabel
    small = d <= 32
    big = d >= 96

    # --- Formen (256er Raster, Hauptkanten auf 16er-Raster für saubere 16-px-Kanten) ---
    cloak = 'M16 256 C18 214 52 186 98 178 L160 178 C204 184 236 212 240 256 Z'
    head = 'M76 150 C76 112 100 100 128 100 C158 100 180 114 180 150 C180 178 160 194 128 194 C98 194 76 178 76 150 Z'
    crown = 'M72 96 L80 26 C104 14 152 14 176 26 L184 96 Z'
    brim = 'M14 104 C14 86 70 80 128 80 C186 80 242 86 242 104 C242 122 186 126 128 126 C70 126 14 122 14 104 Z'
    beak = 'M128 146 C174 134 218 156 242 222 C210 204 176 200 134 198 Z'
    sil = [cloak, head, crown, brim, beak]

    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{n}" height="{n}" viewBox="0 0 256 256">',
         '<defs>'
         '<radialGradient id="lens" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#e8ff9a"/>'
         '<stop offset=".45" stop-color="#7dff3a"/><stop offset="1" stop-color="#1f9a2e"/></radialGradient>'
         '<linearGradient id="hat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c2840"/>'
         '<stop offset=".35" stop-color="#3a3554"/><stop offset="1" stop-color="#1a1728"/></linearGradient>'
         '<linearGradient id="clk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4466"/>'
         '<stop offset="1" stop-color="#26223a"/></linearGradient>'
         '<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3dc"/>'
         '<stop offset=".55" stop-color="#e6d8b4"/><stop offset="1" stop-color="#b8a47a"/></linearGradient>'
         '</defs>',
         '<g stroke-linejoin="round" stroke-linecap="round">']
    # 1) heller Saum + 2) dunkle Kontur um die ganze Silhouette (hinter den Flächen)
    for col, w in ((RIM, 2 * (ow + rim)), (INK, 2 * ow)):
        o.append(f'<g fill="{col}" stroke="{col}" stroke-width="{w:.2f}">' + ''.join(f'<path d="{p}"/>' for p in sil) + '</g>')
    iw = ow * (0.0 if tiny else 0.8)   # Innenkonturen
    st = f' stroke="{INK}" stroke-width="{iw:.2f}"' if iw else ''
    # Umhang mit Kragen und Giftgrün-Spange
    o.append(f'<path d="{cloak}" fill="url(#clk)"{st}/>')
    if not tiny:
        o.append(f'<path d="M92 182 L112 222 L128 200 L144 222 L166 182 Z" fill="#14121e"{st}/>')
    if not tiny:
        o.append(f'<circle cx="128" cy="222" r="{12 if not small else 14}" fill="#5aff4a"{st}/>')
    if not small:
        o.append(f'<circle cx="124" cy="218" r="4" fill="#eaffc0"/>')
    # Kopf im Schatten
    o.append(f'<path d="{head}" fill="#18151f"{st}/>')
    # Hut: Krone, Band, Krempe
    o.append(f'<path d="{crown}" fill="url(#hat)"{st}/>')
    o.append(f'<path d="M74 62 L182 62 L184 82 L72 82 Z" fill="#3ad15a"{st}/>')
    o.append(f'<path d="{brim}" fill="#2a2640"{st}/>')
    if not small:   # sehr dezenter Glanz
        o.append(f'<path d="M92 30 L88 58" stroke="#5a5478" stroke-width="{px(1.5 if d < 96 else 1.2):.2f}" fill="none"/>')
        o.append(f'<path d="M40 98 C70 88 110 86 140 86" stroke="#3a3552" stroke-width="{px(1.2):.2f}" fill="none"/>')
    # Brille
    lr = 20 if not tiny else 25
    for cx, cy in ((94, 144), (138, 142)) if not tiny else ((92, 146), (142, 142)):
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{lr}" fill="#c8a040" stroke="{INK}" stroke-width="{max(iw, ow * .8):.2f}"/>')
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{lr - (6 if not small else 5 if not tiny else 3)}" fill="url(#lens)"/>')
        if not small:
            o.append(f'<circle cx="{cx - 5}" cy="{cy - 5}" r="{3.5 if big else 4}" fill="#ffffff" opacity=".9"/>')
    # Schnabel
    o.append(f'<path d="{beak}" fill="url(#bk)"{st}/>')
    if not small:
        o.append(f'<path d="M142 172 C180 172 210 184 234 212" stroke="#9a8660" stroke-width="{px(1.0):.2f}" fill="none"/>')
        o.append(f'<path d="M140 152 C174 146 204 162 226 194" stroke="#ffffff" stroke-width="{px(1.0):.2f}" fill="none" opacity=".75"/>')
    if big:   # Nähte + Nasenloch
        for x, y in ((168, 158), (190, 166), (210, 180)):
            o.append(f'<path d="M{x} {y + 6} l4 -8" stroke="#8a7650" stroke-width="{px(1.0):.2f}"/>')
        o.append('<ellipse cx="152" cy="160" rx="4" ry="2.4" fill="#5a4a30"/>')
    o.append('</g></svg>')
    return '\n'.join(o)

def render(n, disp=None):
    s = svg(n, disp)
    png = subprocess.run(['rsvg-convert', '-w', str(n), '-h', str(n)], input=s.encode(), capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(png)).convert('RGBA'), s

def dib(img):
    """32-Bit-Bitmap-Eintrag für .ico (Alpha zählt, AND-Maske aus Alpha)."""
    w, h = img.size
    px = img.transpose(Image.FLIP_TOP_BOTTOM).tobytes('raw', 'BGRA')
    row = ((w + 31) // 32) * 4
    mask = bytearray(row * h)
    a = img.transpose(Image.FLIP_TOP_BOTTOM).split()[3].load()
    for y in range(h):
        for x in range(w):
            if a[x, y] == 0: mask[y * row + x // 8] |= 0x80 >> (x % 8)
    return struct.pack('<IiiHHIIiiII', 40, w, h * 2, 1, 32, 0, len(px) + len(mask), 0, 0, 0, 0) + px + bytes(mask)

def write_ico(path, items):
    """items: Liste (eingetragene Breite, Bild). 256 als PNG, sonst DIB."""
    blobs = []
    for label, img in items:
        if img.width >= 256:
            b = io.BytesIO(); img.save(b, 'PNG', optimize=True); blobs.append(b.getvalue())
        else:
            blobs.append(dib(img))
    off = 6 + 16 * len(items); hdr = struct.pack('<HHH', 0, 1, len(items)); ent = b''
    for (label, img), b in zip(items, blobs):
        ent += struct.pack('<BBBBHHII', label % 256, label % 256, 0, 0, 1, 32, len(b), off); off += len(b)
    open(path, 'wb').write(hdr + ent + b''.join(blobs))

if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'svg'), exist_ok=True)
    imgs = {}
    for n in ICO_SIZES:
        imgs[n], s = render(n)
        open(os.path.join(OUT, 'svg', f'icon_{n}.svg'), 'w').write(s)
    imgs[256].save(os.path.join(OUT, 'icon.png'), optimize=True)
    write_ico(os.path.join(OUT, 'icon.ico'), [(n, imgs[n]) for n in ICO_SIZES])
    for pct, (big, sm) in WIN_SCALES.items():
        b, _ = render(big, disp=round(big * .75))          # Taskleiste zeigt das Bild mit 3/4 der Größe
        s = imgs.get(sm) or render(sm)[0]
        write_ico(os.path.join(OUT, f'win_icon_{big}.ico'), [(16, s), (big, b)])
    print('icon.png + icon.ico', ICO_SIZES, '+ win_icon_*.ico', [v[0] for v in WIN_SCALES.values()])
