# Drei Pop-Idol-Varianten (Entwurf) rendern -> /tmp/popidol_3var.png
# Oben A/B/C groß, darunter je Variante in Spielgröße neben celestial, stormweaver, dissrapper, druid. Private Kopie GAME.
import asyncio, json, os
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__))
GAME = os.environ.get('GAME', '/tmp/pidraft/g.html')
JS = '\n'.join(open(os.path.join(D, f)).read() for f in ['popidol_base.js', 'popidol_a.js', 'popidol_b.js', 'popidol_c.js'])
OTHERS = ['celestial', 'stormweaver', 'dissrapper', 'druid']
NAMES = {'A':'A  Klassischer Pop-Star', 'B':'B  Glam/Diva', 'C':'C  Idol/Streetstyle'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        V = await pg.evaluate(JS + '; ({A:B4_PI_A.svg, B:B4_PI_B.svg, C:B4_PI_C.svg})')
        others = await pg.evaluate(f'{json.dumps(OTHERS)}.map(k => SPEC_ART[k])')
        w, h = 122, 144   # Spielgröße der Helden-Figur im Kampf (gemessen)
        fit = (lambda s, W, H: s.replace('<svg ', f'<svg style="width:{W}px;height:{H}px" ', 1))
        big = ''.join(f'<div style="display:inline-block;text-align:center;margin:0 6px"><div style="width:400px;height:470px">{fit(V[k], 400, 470)}</div><div style="font-size:24px">{NAMES[k]}</div></div>' for k in 'ABC')
        cell = lambda s, lab: f'<div style="display:inline-block;text-align:center;margin:0 8px;vertical-align:top"><div style="width:{w}px;height:{h}px">{fit(s, w, h)}</div><div>{lab}</div></div>'
        rows = ''.join(f'<div style="display:inline-block;background:#2e2a40;padding:6px 4px;margin:4px 6px">{cell(V[k], k)}{"".join(cell(s, n) for s, n in zip(others, OTHERS))}</div>' for k in 'ABC')
        html = f'<body style="background:#231f30;color:#eee;font:15px sans-serif;margin:0;padding:12px;width:1290px"><div style="text-align:center">{big}</div><div style="text-align:center;margin:14px 0 4px">Spielgröße ({w}x{h} px), gleicher Maßstab</div><div style="text-align:center">{rows}</div></body>'
        open('/tmp/pidraft/sheet3.html', 'w').write(html)
        p2 = await b.new_page(viewport={'width':1314, 'height':800})
        await p2.goto('file:///tmp/pidraft/sheet3.html'); await p2.wait_for_timeout(400)
        await p2.screenshot(path='/tmp/popidol_3var.png', full_page=True)
        await b.close(); print('ok', errs[:3])
asyncio.run(main())
