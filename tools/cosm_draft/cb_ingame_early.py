import asyncio
from playwright.async_api import async_playwright
BOT = open('/home/claude/dev/tools/sim_bot.js').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}));localStorage.setItem('abyssCardBack','fox');localStorage.setItem('abyssCbAll','1')}catch(e){}")
        await pg.goto('file:///tmp/cosm_e/g.html'); await pg.wait_for_timeout(1500)
        # Card-Backs-Fenster (gesperrt, Hinweis Spielerlevel)
        await pg.evaluate("localStorage.removeItem('abyssCbAll')"); await pg.evaluate("try{ achOpen(); ACHW.cat='backs'; ACHW.detail=null; achRender(); }catch(e){ console.log(e) }"); await pg.wait_for_timeout(800)
        await pg.evaluate("document.querySelector('#achWin .ach-body') && (document.querySelector('#achWin .ach-body').scrollTop=9999)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/dev/bilder/cosmetics_early/cardbacks_fenster.png')
        await pg.evaluate("try{ document.getElementById('achWin').remove() }catch(e){}; document.querySelectorAll('.ach-ov,#achOv').forEach(e=>e.remove())")
        await pg.evaluate("localStorage.setItem('abyssCbAll','1'); setCardBack('fox')"); await pg.evaluate("hideTitle&&hideTitle(); OPT.speed=20; dispatch({t:'start',seed:5,roles:{knight:'host',mage:'host'},party:['knight','mage'],mode:'solo',specs:{knight:'templar',mage:'elemental'}})")
        await pg.add_script_tag(content=BOT)
        for _ in range(400):
            if await pg.evaluate("S.phase==='player' && !busy()"): break
            if not await pg.evaluate('busy()'):
                a = await pg.evaluate('JSON.stringify(botStep(0))')
                if a != 'null': await pg.evaluate(f'botApply({a})')
            await pg.wait_for_timeout(40)
        print('phase', await pg.evaluate('S.phase'), 'back', await pg.evaluate('cardBackId'))
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/dev/bilder/cosmetics_early/cardbacks_kampf_fox.png')
        await pg.evaluate("setCardBack('knot')"); await pg.wait_for_timeout(900)
        await pg.screenshot(path='/home/claude/dev/bilder/cosmetics_early/cardbacks_kampf_knot.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
