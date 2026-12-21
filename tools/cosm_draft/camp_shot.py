#!/usr/bin/env python3
"""Lagerfeuer-Szene je Biom fotografieren (optional mit Deko-Id): camp_shot.py out.png biome [deco] [party]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/cosm/g.html')
BOT = open('/home/claude/dev/tools/sim_bot.js').read()
async def main(out, biome, deco='', party="['knight','mage']", W=1280, H=720):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=60000); await pg.wait_for_timeout(1200)
        roles = '{' + ','.join(f"{x}:'host'" for x in eval(party)) + '}'
        await pg.evaluate(f"hideTitle&&hideTitle(); OPT.speed=20; dispatch({{t:'start',seed:5,roles:{roles},party:{party},mode:'solo',specs:{{knight:'templar',mage:'elemental',brawler:'knockout',assassin:'thief',druid:'grove'}}}})")
        await pg.add_script_tag(content=BOT)
        for _ in range(300):
            if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
            if not await pg.evaluate('busy()'):
                a = await pg.evaluate('JSON.stringify(botStep(0))')
                if a != 'null': await pg.evaluate(f'botApply({a})')
            await pg.wait_for_timeout(40)
        if deco: await pg.evaluate(f"window.COSM_CAMP_FORCE='{deco}'")
        await pg.evaluate(f"(() => {{ S.biome='{biome}'; S.phase='map'; S.mapOpts=['camp']; hideAllScreens(); dispatch({{t:'room', type:'camp'}}); }})()")
        await pg.wait_for_timeout(2400)
        await pg.evaluate("document.querySelectorAll('button').forEach(b=>{ if(/Got it/.test(b.textContent)) b.click(); })")
        if deco: await pg.evaluate(f"cosmCampDeco(roomScreen.querySelector('.shx-bg[data-k=\"camp\"] svg'), '{deco}')")
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=out); print(out, errs[:3])
        await b.close()
a = sys.argv[1:]
asyncio.run(main(a[0], a[1], a[2] if len(a) > 2 else '', a[3] if len(a) > 3 else "['knight','mage']"))
