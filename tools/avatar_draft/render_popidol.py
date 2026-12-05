# Entwurf Pop-Idol-Avatar rendern: ALT vs NEU, Reihe mit anderen Helden, Kampfszene -> /tmp/popidol_vs.png
# Aufruf: python3 tools/avatar_draft/render_popidol.py  (nutzt private Kopie GAME, Standard /tmp/pidraft/g.html)
import asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'tests'))
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/pidraft/g.html')
DRAFT = open(os.path.join(os.path.dirname(__file__), 'popidol.js')).read()
STEP = open('/tmp/latejoin.py').read().split('STEP = """')[1].split('"""')[0]
OTHERS = ['celestial', 'stormweaver', 'dissrapper', 'druid', 'tidecaller']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280, 'height':720})
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        old = await pg.evaluate('SPEC_ART.popidol')
        new = await pg.evaluate(DRAFT + '; B4_PI_DRAFT.svg')
        others = await pg.evaluate(f'{json.dumps(OTHERS)}.map(k => SPEC_ART[k])')
        # Kampfszene: Singer = Pop Idol, Figur gegen den Entwurf tauschen
        party = ['knight', 'mage', 'singer', 'ranger']
        specs = {'knight':'templar', 'mage':'druid', 'singer':'popidol', 'ranger':'stormweaver'}
        await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:21, roles:{json.dumps({k:'host' for k in party})}, party:{json.dumps(party)}, specs:{json.dumps(specs)}, mode:'solo'}})")
        for k in range(120):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(200)
        await pg.evaluate("n => { SPEC_ART.popidol = n; try{ SPEC_ART_BASE.popidol = n; }catch(e){} const sp = AX.sp(S.heroes.singer), sv = sp && sp.querySelector(':scope > svg'); if(sv) sv.outerHTML = n; }", new)
        await pg.wait_for_timeout(800)
        size = await pg.evaluate("(() => { const sv = AX.sp(S.heroes.singer).querySelector('svg').getBoundingClientRect(); return [sv.width, sv.height]; })()")
        await pg.screenshot(path='/tmp/pidraft/battle.png')
        w, h = size
        cell = lambda s, lab: f'<div style="display:inline-block;text-align:center;margin:0 6px"><div style="width:{w}px;height:{h}px">{s.replace("<svg ", f"<svg style=\"width:{w}px;height:{h}px\" ", 1)}</div><div>{lab}</div></div>'
        big = lambda s, lab: f'<div style="display:inline-block;text-align:center;margin:0 30px"><div style="width:420px;height:493px">{s.replace("<svg ", "<svg style=\"width:420px;height:493px\" ", 1)}</div><div style="font-size:26px">{lab}</div></div>'
        html = f'''<body style="background:#231f30;color:#eee;font:16px sans-serif;margin:0;padding:14px;width:1280px">
<div style="text-align:center">{big(old, 'ALT')}{big(new, 'NEU (Entwurf)')}</div>
<div style="text-align:center;margin:18px 0 6px">Spielgröße ({w:.0f}x{h:.0f} px), gleicher Maßstab</div>
<div style="text-align:center;background:#2e2a40;padding:8px 0">{cell(new, 'popidol NEU')}{''.join(cell(s, k) for s, k in zip(others, OTHERS))}</div>
<div style="text-align:center;margin:18px 0 6px">Kampfszene</div><img src="file:///tmp/pidraft/battle.png" style="width:1280px"></body>'''
        open('/tmp/pidraft/sheet.html', 'w').write(html)
        p2 = await b.new_page(viewport={'width':1310, 'height':800})
        await p2.goto('file:///tmp/pidraft/sheet.html'); await p2.wait_for_timeout(500)
        await p2.screenshot(path='/tmp/popidol_vs.png', full_page=True)
        await b.close()
        print('ok', size)
asyncio.run(main())
