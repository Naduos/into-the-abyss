import asyncio, sys, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("""(async()=>{ OPT.speed=50; hideTitle();
          dispatch({t:'start', seed:42, roles:{brawler:'host'}, party:['brawler'], specs:Object.fromEntries(['brawler'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'brawler', spec:'knockout'}); })()""")
        await pg.wait_for_timeout(3500)
        await pg.evaluate("document.querySelectorAll('#overlay,#specScreen,#banner,#formScreen').forEach(e=>e.classList.remove('show'))")
        print(await pg.evaluate("document.querySelector('#viewName').textContent"))
        print(await pg.evaluate("(()=>{const h=S.heroes.brawler; const c=newCard('montage'); return cardDesc(c)})()"))
        await pg.screenshot(path='/home/claude/tools/qc.png')
        await b.close()
asyncio.run(main())
