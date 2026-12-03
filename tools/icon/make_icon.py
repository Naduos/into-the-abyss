#!/usr/bin/env python3
"""Programmsymbol „Plaguedoctor-Büste" (Original-Motiv mit Stock/Hand, Quelle plaguedoc_bust_1024.png,
   gerendert mit dem echten Avatar-Renderer). Jede Größe wird einzeln erzeugt: Saum in der 1024er-Auflösung
   rund aufgeweitet (Dicke in Zielpixeln je Größe), dann hochwertig (Lanczos) auf die Zielgröße verkleinert –
   so bleibt die grüne Kontur auch bei 16–48 px glatt und deckend.
   Aufruf: python3 tools/icon/make_icon.py [zielordner]
     -> icon.png (256), icon.ico (16 20 24 32 40 48 64 96 128 256), win_icon_<N>.ico (Fenster/Taskleiste je DPI)
   Fenster-Icons (Godot set_native_icon): Windows skaliert beide HICONs auf SM_CXICON (32 px × DPI) –
   deshalb enthält win_icon_<N>.ico genau zwei Bilder: N = 32×Skala (groß, Taskleiste, Saum für 3/4-Anzeige)
   und 16×Skala (als „16" eingetragen, für die Titelleiste)."""
import io, os, struct, sys
import numpy as np
from PIL import Image
from scipy import ndimage

D = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else D
ICO_SIZES = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256]
WIN_SCALES = {100: (32, 16), 125: (40, 20), 150: (48, 24), 175: (56, 28), 200: (64, 32), 250: (80, 40), 300: (96, 48)}
RIM = (150, 238, 110)          # Giftgrün-Saum

SRC = Image.open(os.path.join(D, 'plaguedoc_bust_1024.png')).convert('RGBA')
SRC = SRC.crop(SRC.split()[3].getbbox())          # Figur ohne Leerraum (unten angeschnitten = Büste)
_A = np.array(SRC.split()[3]) > 24
_DIST = ndimage.distance_transform_edt(np.pad(~_A, 400, constant_values=True))   # Abstand zur Figur (Quellpixel)

def rim_px(d):
    """Saumdicke in Zielpixeln für Anzeigegröße d (früher fest 1 px)."""
    return 1.4 if d <= 16 else 1.5 if d <= 24 else 1.75 if d <= 32 else 2.0 if d <= 48 else 2.5 if d <= 64 else 3.0 if d <= 128 else 5.0

def render(n, disp=None):
    d = disp or n
    w, h = SRC.size
    r = rim_px(d) * n / d                                   # Saum in Zielpixeln
    side = max(w, h) / (1 - 2 * r / n)                     # Quadrat in Quellpixeln, Platz für den Saum
    q = side / n                                            # Quellpixel je Zielpixel
    R = r * q
    S = int(round(side))
    ox = (S - w) // 2; oy = S - h                           # mittig, unten bündig
    canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0)); canvas.alpha_composite(SRC, (ox, oy))
    # runder Saum: weich auslaufende Kante (1 Quellpixel AA), unten nicht über den Rand hinaus
    dist = _DIST[400 - oy:400 - oy + S, 400 - ox:400 - ox + S]
    if dist.shape != (S, S):
        full = np.full((S, S), 1e9); full[:dist.shape[0], :dist.shape[1]] = dist; dist = full
    a = np.clip(R + 0.5 - dist, 0, 1) * 255
    rim = Image.new('RGBA', (S, S), RIM + (0,)); rim.putalpha(Image.fromarray(a.astype('uint8')))
    img = Image.alpha_composite(rim, canvas)
    return img.resize((n, n), Image.LANCZOS, reducing_gap=3.0), None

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
    os.makedirs(OUT, exist_ok=True)
    imgs = {n: render(n)[0] for n in ICO_SIZES}
    imgs[256].save(os.path.join(OUT, 'icon.png'), optimize=True)
    write_ico(os.path.join(OUT, 'icon.ico'), [(n, imgs[n]) for n in ICO_SIZES])
    for pct, (big, sm) in WIN_SCALES.items():
        b, _ = render(big, disp=round(big * .75))          # Taskleiste zeigt das Bild mit 3/4 der Größe
        s = imgs.get(sm) or render(sm)[0]
        write_ico(os.path.join(OUT, f'win_icon_{big}.ico'), [(16, s), (big, b)])
    print('icon.png + icon.ico', ICO_SIZES, '+ win_icon_*.ico', [v[0] for v in WIN_SCALES.values()])
