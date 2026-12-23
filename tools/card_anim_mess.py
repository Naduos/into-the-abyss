#!/usr/bin/env python3
"""Wie viel vom Effekt einer Karte ist zu sehen? Je Karte mehrere Zeitpunkte, gewertet wird der mit dem meisten Effekt.
  GAME=/tmp/x/g.html card_anim_mess.py <subklasse> <held> [karten,...] [biom]
Der Farbsaum zählt nicht mit (er liegt immer hinter der Figur und zeigt nur den Rand), Licht auf der Rüstung zählt als sichtbar.
Vergleicht vier Bilder: normal, alles nach vorn geholt, beides auch ohne Effekt (das Vorholen verschiebt auch Figuren, das zählt nicht als verdeckt). Anteil = sichtbare Effektfläche / ganze Effektfläche.
Unter 0.5: ansehen, Teile nach vorn holen oder über die Silhouette ragen lassen (docs/projekt/kartenanimationen.md, Ebenen)."""
import asyncio, io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import card_anim_view as C, hero_atk_view as V, numpy as np
from PIL import Image
from playwright.async_api import async_playwright
SET = "m=>{ let s=document.getElementById('messCss'); if(!s){ s=document.createElement('style'); s.id='messCss'; document.head.appendChild(s); } s.textContent=m===0?'':'.ca-rim{visibility:hidden!important}'+(m===1||m===4?'.ca-l{z-index:60!important}.unit,.unit *{isolation:auto!important}.unit{z-index:auto!important}':'')+(m===2||m===4?'.ca-l,.ca-l *,.ca-in,.ca-in *{visibility:hidden!important}':''); }"
async def main():
    spec, hero = sys.argv[1:3]; o = {'party': [hero, 'mage' if hero != 'mage' else 'knight'], 'specs': [spec], 'biome': sys.argv[4] if len(sys.argv) > 4 else 'forest', 'foes': ['oakshield', 'dewlily', 'reedarcher'], 'scale': .75, 'crop': [0, 100, 1240, 460]}
    f = [x for x in (spec, hero, 'templar') if os.path.exists(C.D + x + '.js')][:1]; s0 = V.scripts; V.scripts = lambda q: s0(q) if C.BUILT else s0(q) + '\n' + '\n'.join(open(C.D + x + '.js').read() for x in ['core', 'props'] + f)
    async with async_playwright() as p:
        b, pg = await V.open_game(p, o); K = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] not in ('', 'all') else await pg.evaluate("s=>[...new Set([...Object.keys(CANIM.DEF[s]||{})])]", spec); R = []
        async def im(m): await pg.evaluate(SET, m); return np.asarray(Image.open(io.BytesIO(await V.shot(pg, o))).convert('RGB')).astype(int)
        for k in K:
            ty = await pg.evaluate("k=>CARDS[k].type", k); await pg.evaluate(C.PLAY, {'spec': spec, 'card': k, 'block': 12}); t = 0; best = (0, 0, 0)
            for z in ([500, 640, 780, 920, 1060, 1200, 1340, 1480, 1620] if ty == 'attack' else [330, 500, 680, 880]):
                while t < z: await pg.evaluate('()=>CLK.step(33.3333)'); t += 33.3333
                a, v, n, w = [await im(m) for m in (3, 1, 2, 4)]; A = np.abs(a - n).sum(2) > 36; g = int(((np.abs(v - w).sum(2) > 36) | A).sum())
                if g > best[1]: best = (int(A.sum()), g, z)
            await pg.evaluate(SET, 0); R.append((best[0] / max(1, best[1]), k, best)); [await pg.evaluate('()=>CLK.step(60)') for _ in range(26)]
        await b.close()
    for a, k, x in sorted(R): print(f'{a:.2f} {k} {x[0]}/{x[1]} px bei {x[2]} ms' + ('  ANSEHEN' if a < .5 else ''))
if __name__ == '__main__': asyncio.run(main())
