# Pop-Idol-Varianten (Entwurf) rendern. Aufruf: render_popidol_3var.py [Buchstaben] [Ausgabe], Standard ABC -> /tmp/popidol_3var.png
#   z.B. python3 tools/avatar_draft/render_popidol_3var.py DEFG /tmp/popidol_4var.png
# Oben A/B/C groß, darunter je Variante in Spielgröße neben celestial, stormweaver, dissrapper, druid. Private Kopie GAME.
import asyncio, json, os, sys
ARG = sys.argv[1] if len(sys.argv) > 1 else 'ABC'
# Varianten: 'ABC' oder kommagetrennt 'I*,I2,L' (* = nur groß, nicht in den Spielgrößen-Reihen)
TOK = ARG.split(',') if ',' in ARG else list(ARG)
LET = [t.rstrip('*') for t in TOK]; SMALL = [t for t in TOK if not t.endswith('*')]
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/popidol_3var.png'
REF = sys.argv[3] if len(sys.argv) > 3 else ''   # optional: Vorlagenbild, klein oben links
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__))
GAME = os.environ.get('GAME', '/tmp/pidraft/g.html')
JS = '\n'.join(open(os.path.join(D, f)).read() for f in ['popidol_base.js', 'popidol_ribi.js', 'popidol_rose.js'] + [f'popidol_{k.lower()}.js' for k in LET])
OTHERS = ['celestial', 'stormweaver', 'dissrapper', 'druid']
NAMES = {'A':'A  Klassischer Pop-Star', 'B':'B  Glam/Diva', 'C':'C  Idol/Streetstyle', 'D':'D  Futuristischer Holo-Star', 'E':'E  Retro-80s-Disco', 'F':'F  Magical-Girl-Idol', 'G':'G  Rockstar', 'H':'H  originalgetreu', 'I':'I  Bühnen-Glam', 'J':'J  Dance + Headset', 'K':'K  Holo-Cape + Spotlight', 'I2':'I2  Bühnen-Glam, neue Farben', 'L':'L  Crop-Shirt + Kette', 'M':'M  Lederjacke + Kopfhörer', 'N':'N  Mikroständer-Pose', 'O':'O  Bühne + Spotlight'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        V = await pg.evaluate(JS + '; ({' + ','.join(f'{k}:B4_PI_{k}.svg' for k in LET) + '})')
        others = await pg.evaluate(f'{json.dumps(OTHERS)}.map(k => SPEC_ART[k])')
        w, h = 122, 144   # Spielgröße der Helden-Figur im Kampf (gemessen)
        fit = (lambda s, W, H: s.replace('<svg ', f'<svg style="width:{W}px;height:{H}px" ', 1))
        BW, BH = (400, 470) if len(LET) < 4 else ((262, 308) if REF and len(LET) == 4 else ((168, 198) if len(LET) > 4 else (300, 352)))
        refh = f'<div style="display:inline-block;text-align:center;vertical-align:top;margin:0 6px"><img src="file://{REF}" style="height:200px;image-rendering:pixelated"><div>Vorlage</div></div>' if REF else ''
        big = refh + ''.join(f'<div style="display:inline-block;text-align:center;margin:0 6px"><div style="width:{BW}px;height:{BH}px">{fit(V[k], BW, BH)}</div><div style="font-size:{24 if len(LET) < 5 else 15}px">{NAMES.get(k, k) + (" (alt)" if k + "*" in TOK else "")}</div></div>' for k in LET)
        cell = lambda s, lab: f'<div style="display:inline-block;text-align:center;margin:0 8px;vertical-align:top"><div style="width:{w}px;height:{h}px">{fit(s, w, h)}</div><div>{lab}</div></div>'
        rows = ''.join(f'<div style="display:inline-block;background:#2e2a40;padding:6px 4px;margin:4px 6px">{cell(V[k], k)}{"".join(cell(s, n) for s, n in zip(others, OTHERS))}</div>' for k in SMALL)
        html = f'<body style="background:#231f30;color:#eee;font:15px sans-serif;margin:0;padding:12px;width:1290px"><div style="text-align:center">{big}</div><div style="text-align:center;margin:14px 0 4px">Spielgröße ({w}x{h} px), gleicher Maßstab</div><div style="text-align:center">{rows}</div></body>'
        open('/tmp/pidraft/sheet_' + ''.join(LET) + '.html', 'w').write(html)
        p2 = await b.new_page(viewport={'width':1314, 'height':800})
        await p2.goto('file:///tmp/pidraft/sheet_' + ''.join(LET) + '.html'); await p2.wait_for_timeout(400)
        await p2.screenshot(path=OUT, full_page=True)
        await b.close(); print('ok', errs[:3])
asyncio.run(main())
