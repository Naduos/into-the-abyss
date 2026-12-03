import asyncio
from playwright.async_api import async_playwright
NM='/home/claude/tools/node_modules/@fontsource/'
CSS=f"@font-face{{font-family:'Uncial Antiqua';src:url('file://{NM}uncial-antiqua/files/uncial-antiqua-latin-400-normal.woff2')}}@font-face{{font-family:'Cinzel';font-weight:800;src:url('file://{NM}cinzel/files/cinzel-latin-800-normal.woff2')}}@font-face{{font-family:'Inter';font-weight:800;src:url('file://{NM}inter/files/inter-latin-800-normal.woff2')}}@font-face{{font-family:'Inter';font-weight:600;src:url('file://{NM}inter/files/inter-latin-600-normal.woff2')}}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.add_style_tag(content=CSS)
        await pg.evaluate("""(async()=>{ hideTitle(); OPT.speed=20;
          dispatch({t:'start', seed:4, roles:{brawler:'host',mage:'host'}, party:['brawler','mage'], specs:Object.fromEntries(['brawler','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'brawler', spec:'knockout'}); dispatch({t:'spec', h:'mage', spec:'elemental'}); })()""")
        await pg.wait_for_timeout(800)
        await pg.evaluate("dispatch({t:'formation', h:'brawler', order:['brawler','mage']}); dispatch({t:'fready', h:'brawler'}); dispatch({t:'fready', h:'mage'});")
        await pg.wait_for_timeout(800)
        await pg.evaluate("dispatch({t:'biomego', h:'brawler'})"); await pg.wait_for_timeout(3000)
        await pg.evaluate("S.heroes.brawler.gold=137; updateCounters()")
        await pg.mouse.move(640,20); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/tools/ui1.png')
        a = await pg.query_selector('.bl-affix'); bb = await a.bounding_box()
        await pg.mouse.move(bb['x']+10, bb['y']+10); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/tools/ui2.png', clip={'x':300,'y':0,'width':680,'height':200})
        # Beispiel aller Angriffsarten
        await pg.evaluate("""(()=>{ const d=document.createElement('div'); d.id='atkDemo';
          d.style.cssText='position:absolute;inset:0;z-index:999;background:#1a1226;display:flex;flex-wrap:wrap;gap:30px;align-content:center;justify-content:center;padding:40px';
          d.innerHTML=Object.keys(ATK_SVG).map(k=>`<div style="display:flex;flex-direction:column;align-items:center;gap:10px;width:260px">
            <div class="intent" style="animation:none;transform:scale(2.2);margin:30px 0"><span class="ip atk">${ATK_SVG[k](.95)}12</span></div>
            <div style="font:800 20px Cinzel,serif;color:#ffcf6a">${ATK_TYPES[k].name}</div><div style="font:600 14px Inter,sans-serif;color:#d8cce8;text-align:center">${ATK_TYPES[k].desc}</div></div>`).join('');
          document.querySelector('#stage').appendChild(d); })()""")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/out/attack_intents.png')
        await b.close()
asyncio.run(main())
