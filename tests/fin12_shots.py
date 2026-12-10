"""Endboss Paket 1+2: Screenshots der Abstimmungs-Szenen (solo). usage: GAME=/tmp/fin12/g.html python3 tests/fin12_shots.py"""
import asyncio, os
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/fin12/g.html')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("localStorage.setItem('abyssFin','1')")
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
        await pg.wait_for_timeout(1500)
        for bio in ['forest','night','mountain','desert','citadel']:
            await pg.evaluate(f"(()=>{{ S.biome='{bio}'; S.room=10; S.deeperVote={{}}; S.deeperFor=null; S.fin=undefined; showDeeperChoice(); }})()")
            await pg.wait_for_timeout(900); await pg.screenshot(path=f'/tmp/fin12_biome_{bio}.png')
        await pg.evaluate("(()=>{ S.biome='desert'; S.room=40; S.deeperVote={}; S.deeperFor=null; delete S.fin; showDeeperChoice(); })()")
        await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/fin12_room40.png')
        await pg.evaluate("S.fin={st:'sanctum',ready:{}}; S.phase='finsanctum'; finShowSanctum()")
        await pg.wait_for_timeout(900); await pg.screenshot(path='/tmp/fin12_sanctum.png')
        print('errs', errs)
        await b.close()
asyncio.run(main())
