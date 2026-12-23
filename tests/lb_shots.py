# Leaderboard: Screenshots (Mock-Daten) + Funktionstest. GAME=/tmp/lb/g.html (private Kopie)
import asyncio, os, sys
from playwright.async_api import async_playwright
import netlock
GAME = os.environ.get('GAME', '/tmp/lb/g.html')
NM = '/home/claude/tools/node_modules/@fontsource/'
CSS = open('/home/claude/dev/tools/ui_shot.py').read().split('\n')[3].split('CSS=f',1)[1] if False else ''
async def main():
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'unpkg' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
        await netlock.lock(pg)
        # Tutorial-Frage des allerersten Starts gilt als beantwortet, sie liegt sonst absichtlich ueber dem ganzen Titel
        await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true}))")
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("showTitle()"); await pg.wait_for_timeout(1200)
        assert await pg.evaluate("!!document.querySelector('#tiLb')"), 'Titel-Button fehlt'
        await pg.screenshot(path='/tmp/lb_mainmenu.png')
        # offline
        await pg.click('#tiLb'); await pg.wait_for_timeout(400)
        assert await pg.evaluate("!!document.querySelector('#lbWin')"), 'Fenster oeffnet nicht'
        await pg.wait_for_function("document.querySelector('#lbWin').innerText.includes('Could not load the leaderboard')", timeout=20000)   # Netz gesperrt: Fehlerhinweis
        await pg.screenshot(path='/tmp/lb_offline.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        assert not await pg.evaluate("!!document.querySelector('#lbWin')"), 'Esc schliesst nicht'
        # kleine Fenster: echter Mausklick auf die Mitte des Knopfs
        for w, h in ((1024, 600), (800, 600), (640, 480), (1280, 500)):
            await pg.set_viewport_size({'width':w, 'height':h}); await pg.wait_for_timeout(500)
            r = await pg.evaluate("(()=>{ const r = document.querySelector('#tiLb').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
            await pg.mouse.click(*r); await pg.wait_for_timeout(300)
            assert await pg.evaluate("!!document.querySelector('#lbWin')"), f'Knopf bei {w}x{h} nicht klickbar'
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.set_viewport_size({'width':1280, 'height':720}); await pg.wait_for_timeout(400)
        # Mock-Board
        await pg.evaluate("lbTestMock(true, 1); lbOpen()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/lb_board_1p.png')
        await pg.click('.lb-tab[data-p="4"]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/lb_board_4p.png')
        await pg.click('#lbClose'); await pg.wait_for_timeout(200)
        assert not await pg.evaluate("!!document.querySelector('#lbWin')"), 'Close schliesst nicht'
        await pg.evaluate("lbTestMock(false)")
        # Run-Statistik
        await pg.evaluate("""(async()=>{ hideTitle(); OPT.speed=20; OPT.name='Kaelen';
          dispatch({t:'start', seed:4, roles:{brawler:'host',mage:'host'}, party:['brawler','mage'], specs:Object.fromEntries(['brawler','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'brawler', spec:'knockout'}); dispatch({t:'spec', h:'mage', spec:'elemental'}); })()""")
        await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{ S.room = 24; S.biome = Object.keys(BIOMES)[0]; S.rs.fl = [[1,'n',3],[2,'n',4],[4,'e',4],[5,'n',2],[10,'b',6]]; S.rs.ol = [3,6]; S.rs.fights = 5; S.phase = 'won'; rsShow(true, true); })()""")
        await pg.wait_for_timeout(900)
        assert await pg.evaluate("!!document.querySelector('#rcLb')"), 'Run-Stat-Button fehlt'
        await pg.screenshot(path='/tmp/lb_runstats.png')
        pend = await pg.evaluate("JSON.stringify(LB.pending && LB.pending.run)")
        print('pending', pend)
        await pg.click('#rcLb'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/lb_runstats_board.png')
        await pg.click('#lbClose'); await pg.wait_for_timeout(200)
        await pg.click('#rcMenu'); await pg.wait_for_timeout(500)
        print('ERRS', errs); assert not errs
        await b.close()
asyncio.run(main())
