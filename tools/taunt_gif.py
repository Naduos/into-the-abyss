import asyncio
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("""(async()=>{ hideTitle(); OPT.speed=20;
          dispatch({t:'start', seed:21, roles:{brawler:'host',knight:'host'}, party:['brawler','knight'], specs:Object.fromEntries(['brawler','knight'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
          await new Promise(r=>setTimeout(r,300)); dispatch({t:'spec', h:'brawler', spec:'knockout'}); dispatch({t:'spec', h:'knight', spec:'templar'}); })()""")
        await pg.wait_for_timeout(800)
        await pg.evaluate("dispatch({t:'formation', h:'brawler', order:['knight','brawler']}); dispatch({t:'fready', h:'brawler'}); dispatch({t:'fready', h:'knight'});")
        await pg.wait_for_timeout(800)
        await pg.evaluate("dispatch({t:'biomego', h:'brawler'})"); await pg.wait_for_timeout(3500)
        await pg.evaluate("OPT.speed=1"); await pg.mouse.move(5,5)
        frames=[]
        for i in range(6):
            await pg.screenshot(path=f'/tmp/tg{len(frames)}.png', clip={'x':0,'y':120,'width':1280,'height':400}); frames.append(f'/tmp/tg{len(frames)}.png')
        await pg.evaluate("applyStatus(S.heroes.knight,'taunt',1)")
        for i in range(40):
            await pg.screenshot(path=f'/tmp/tg{len(frames)}.png', clip={'x':0,'y':120,'width':1280,'height':400}); frames.append(f'/tmp/tg{len(frames)}.png')
            await pg.wait_for_timeout(40)
        ims=[Image.open(f).convert('RGB').resize((960,300), Image.LANCZOS).quantize(colors=160) for f in frames]
        ims[0].save('/home/claude/out/taunt_animation.gif', save_all=True, append_images=ims[1:], duration=70, loop=0)
        await b.close()
asyncio.run(main())
