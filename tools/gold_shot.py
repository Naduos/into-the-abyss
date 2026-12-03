import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("""(async()=>{ hideTitle(); OPT.speed=20;
          dispatch({t:'start', seed:3, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:Object.fromEntries(['knight','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'knight', spec:'templar'}); dispatch({t:'spec', h:'mage', spec:'elemental'}); })()""")
        await pg.wait_for_timeout(800)
        await pg.evaluate("dispatch({t:'formation', h:'knight', order:['knight','mage']}); dispatch({t:'fready', h:'knight'}); dispatch({t:'fready', h:'mage'});")
        await pg.wait_for_timeout(800)
        await pg.evaluate("dispatch({t:'biomego', h:'knight'})"); await pg.wait_for_timeout(2500)
        await pg.evaluate("S.heroes.knight.gold=120; S.heroes.mage.gold=30; updateCounters()")
        await pg.click('.goldBox'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/tools/gold1.png')
        await pg.click('.gs-send'); await pg.wait_for_timeout(800)
        print(await pg.evaluate("[S.heroes.knight.gold, S.heroes.mage.gold]"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.evaluate("statAdd(S.heroes.knight,'dmg',30,'shield'); statAdd(S.heroes.knight,'dmg',50,'hp'); showStats('fight')"); await pg.wait_for_timeout(400)
        c = await pg.query_selector('.stcell[data-k="dmg"]'); bb = await c.bounding_box()
        await pg.mouse.move(bb['x']+10, bb['y']+10); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/home/claude/tools/stats1.png')
        await b.close()
asyncio.run(main())
