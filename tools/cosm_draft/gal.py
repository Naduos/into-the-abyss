#!/usr/bin/env python3
"""Galerie-Bild: laedt private Spielkopie (+ optional cosm_art.js frisch), fuehrt JS-Ausdruck aus, der HTML liefert, fotografiert.
gal.py out.png "<js expr returning html>" [W H scale] [--src cosm_art.js]"""
import asyncio, sys, os
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/cosm/g.html')
async def main(out, expr, W=1280, H=720, sc=1.5, extra=(), frames=0):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=sc); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
        await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=60000); await pg.wait_for_timeout(1200)
        for f in extra: await pg.add_script_tag(path=f)
        await pg.evaluate("""h => { const d = document.createElement('div'); d.id='galOv'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#140e1c;overflow:hidden;font-family:Nunito,sans-serif;color:#eee'; d.innerHTML = h; document.body.appendChild(d); }""", await pg.evaluate(expr))
        await pg.wait_for_timeout(700)
        if frames:
            for i in range(frames):
                await pg.screenshot(path=out.replace('.png', f'_{i:02d}.png')); await pg.wait_for_timeout(100)
        else: await pg.screenshot(path=out)
        print(out, errs[:3]); await b.close()
a = [x for x in sys.argv[1:] if not x.startswith('--')]
ex = [x[6:] for x in sys.argv[1:] if x.startswith('--src=')]
fr = [int(x[9:]) for x in sys.argv[1:] if x.startswith('--frames=')]
W, H = (int(a[2]), int(a[3])) if len(a) > 3 else (1280, 720)
asyncio.run(main(a[0], a[1], W, H, float(a[4]) if len(a) > 4 else 1.5, ex, fr[0] if fr else 0))
