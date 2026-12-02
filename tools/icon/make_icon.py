#!/usr/bin/env python3
"""Programmsymbol aus dem Plaguedoctor-Avatar (Büste, ohne rechten Arm, ohne Schatten/Nebel).
   Quelle: plaguedoc_bust_1024.png (gerendert mit dem echten Renderer, viewBox 21 15 88 88).
   Je Größe eigener heller Giftgrün-Saum (1 px bis 64 px), damit die dunkle Figur auch auf dunkler Taskleiste lesbar ist.
   Aufruf: python3 tools/icon/make_icon.py  -> icon.png (256) + icon.ico (16–256) im selben Ordner"""
import os
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
SIZES = [16, 24, 32, 48, 64, 128, 256]
src = Image.open(os.path.join(D, 'plaguedoc_bust_1024.png')).convert('RGBA')
def icon(s):
    sm = src.resize((s, s), Image.LANCZOS)
    r = 1 if s <= 64 else max(2, s // 64)
    a = sm.split()[3].filter(ImageFilter.MaxFilter(2 * r + 1))
    rim = Image.new('RGBA', (s, s), (160, 240, 120, 0)); rim.putalpha(a.point(lambda v: int(v * .9)))
    return Image.alpha_composite(rim, sm)
imgs = [icon(s) for s in SIZES]
imgs[-1].save(os.path.join(D, 'icon.png'), optimize=True)
imgs[-1].save(os.path.join(D, 'icon.ico'), format='ICO', sizes=[(s, s) for s in SIZES], append_images=imgs[:-1])
print('icon.png + icon.ico', SIZES)
