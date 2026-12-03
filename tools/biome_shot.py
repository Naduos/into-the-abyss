import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        pg.on('console', lambda m: print('CONSOLE', m.text[:300]) if m.type=='error' else None)
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1500)
        await pg.evaluate("""(async()=>{ hideTitle();
          dispatch({t:'start', seed:%s, roles:{knight:'host',brawler:'host',mage:'host'}, party:['knight','brawler','mage'], specs:Object.fromEntries(['knight','brawler','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'knight', spec:'templar'}); dispatch({t:'spec', h:'brawler', spec:'knockout'}); dispatch({t:'spec', h:'mage', spec:'elemental'}); })()""" % sys.argv[1])
        await pg.wait_for_timeout(1500)
        await pg.evaluate("dispatch({t:'formation', h:'knight', order:['knight','brawler','mage']}); dispatch({t:'fready', h:'knight'}); dispatch({t:'fready', h:'brawler'}); dispatch({t:'fready', h:'mage'});")
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/tools/bi_intro.png')
        await pg.click('#biomeGo'); await pg.wait_for_timeout(5000)
        await pg.screenshot(path='/home/claude/tools/bi_fight.png')
        await pg.evaluate("OPT.speed=1")
        ies = await pg.query_selector_all('.unit.enemy .intent')
        for ie in ies:
            bb = await ie.bounding_box()
            if not bb or bb['width'] < 5: continue
            await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+bb['height']/2); await pg.wait_for_timeout(800)
            break
        if True:
            await pg.screenshot(path='/home/claude/tools/bi_hover.png')
        await b.close()
asyncio.run(main())
