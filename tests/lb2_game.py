# Leaderboard 2 (Liste, Run-Detail, Deck-Ansicht, Upload-Stats). GAME=/tmp/lb2/g.html (private Kopie). Bilder nach /tmp/lb2_*.png
import asyncio, os, json
from playwright.async_api import async_playwright
import netlock
GAME = os.environ.get('GAME', '/tmp/lb2/g.html')
async def main():
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'unpkg' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
        await netlock.lock(pg, allow=True)   # nie echte Test-Runs ins Online-Leaderboard: jeder Versand bricht lokal ab
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.name='Dorn'; showTitle()"); await pg.wait_for_timeout(1200)
        seen0 = await pg.evaluate("JSON.stringify(typeof SEEN !== 'undefined' ? Object.keys(SEEN).length : -1)")
        await pg.evaluate("lbTestMock(true,4); lbOpen()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='/tmp/lb2_board.png')
        assert await pg.evaluate("[...document.querySelectorAll('#lbWin .lb-ci')].every(e=>e.querySelector('svg')&&!e.querySelector('b'))"), 'Buchstaben-Icons'
        assert await pg.evaluate("getComputedStyle(document.querySelector('.ti-prof')).visibility") == 'hidden'
        await pg.click('.lb-row >> nth=0'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/lb2_detail.png')
        await pg.click('.lb-dk >> nth=1'); await pg.wait_for_timeout(700)
        n = await pg.evaluate("document.querySelectorAll('.lb-dgrid .card').length"); u = await pg.evaluate("document.querySelectorAll('.lb-dgrid .lb-unk').length")
        assert n > 5 and u == 1, (n, u)
        await pg.screenshot(path='/tmp/lb2_deck.png')
        await pg.hover('.lb-dgrid .card >> nth=2'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/lb2_deck_hover.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        assert await pg.evaluate("!!document.querySelector('.lb-dk')"), 'Esc: zurueck zur Detailansicht'
        await pg.click('#lbBack'); await pg.wait_for_timeout(300)
        assert await pg.evaluate("!!document.querySelector('.lb-row')"), 'Back'
        assert seen0 == await pg.evaluate("JSON.stringify(typeof SEEN !== 'undefined' ? Object.keys(SEEN).length : -1)"), 'Deck-Ansicht darf Glossar nicht freischalten'
        await pg.click('.lb-tab[data-p="1"]'); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/lb2_board1p.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.evaluate("lbTestMock(false)")
        # echter Run-Upload-Inhalt
        await pg.evaluate("""(async()=>{ hideTitle(); OPT.speed=20; OPT.name='Kaelen';
          dispatch({t:'start', seed:4, roles:{brawler:'host',mage:'host'}, party:['brawler','mage'], specs:Object.fromEntries(['brawler','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'brawler', spec:'knockout'}); dispatch({t:'spec', h:'mage', spec:'elemental'}); })()""")
        await pg.wait_for_timeout(800)
        await pg.evaluate("""(()=>{ S.room = 24; S.biome = Object.keys(BIOMES)[0]; S.rs.fl = [[1,'n',3],[2,'n',4],[4,'e',4],[5,'n',2],[10,'b',6]]; S.rs.ol = [3,6]; S.rs.fights = 5; S.phase = 'won';
          const h = S.heroes.brawler; h.deck[0].gems = [{id:9001, type:Object.keys(GEM_TYPES)[0], tier:2}]; h.deck[1].upgraded = true; rsShow(true, true); })()""")
        await pg.wait_for_timeout(900)
        run = json.loads(await pg.evaluate("JSON.stringify(LB.pending && LB.pending.run)"))
        st = run['stats']; assert len(st['h']) == 2 and st['own'] == [0, 0] and run['names'] == ['Kaelen'], run['names']
        assert len(st['h'][0]['d']) >= 8 and st['h'][0]['d'][0][3] or any(c[3] for c in st['h'][0]['d']) and any(c[1] for c in st['h'][0]['d']), 'Deck/Gems/Upgrades'
        print('stats bytes', len(json.dumps(st)))
        await pg.click('#rsLb, #rcLb'); await pg.wait_for_timeout(300)
        assert await pg.evaluate("!!document.querySelector('#lbWin')")
        await pg.click('#lbClose'); await pg.click('#rsGo, #rcMenu'); await pg.wait_for_timeout(500)
        print('ERRS', errs)
        await b.close()
asyncio.run(main())
