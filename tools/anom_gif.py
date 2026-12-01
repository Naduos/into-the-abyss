import asyncio
from playwright.async_api import async_playwright
from PIL import Image
NM='/home/claude/tools/node_modules/@fontsource/'
CSS=f"@font-face{{font-family:'Cinzel';font-weight:800;src:url('file://{NM}cinzel/files/cinzel-latin-800-normal.woff2')}}@font-face{{font-family:'Inter';font-weight:600;src:url('file://{NM}inter/files/inter-latin-600-normal.woff2')}}@font-face{{font-family:'Inter';font-weight:800;src:url('file://{NM}inter/files/inter-latin-800-normal.woff2')}}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.add_style_tag(content=CSS)
        await pg.evaluate("""(()=>{ hideTitle();
          const ek = Object.keys(CARDS).find(k => CARDS[k].rarity === 'epic' && CARDS[k].char === 'knight') || Object.keys(CARDS).find(k => CARDS[k].rarity === 'epic');
          window._go = () => anomalyFx({id:1, key:'strike', gems:[]}, {id:1, key:ek, gems:[]}); })()""")
        await pg.evaluate("window._go()")
        frames=[]
        for i in range(70):
            f=f'/tmp/an{i}.png'; await pg.screenshot(path=f, clip={'x':340,'y':60,'width':600,'height':600}); frames.append(f)
            await pg.wait_for_timeout(45)
        ims=[Image.open(f).convert('RGB').resize((420,420), Image.LANCZOS).quantize(colors=200) for f in frames]
        ims[0].save('/home/claude/out/anomaly_animation.gif', save_all=True, append_images=ims[1:]+[ims[-1]]*12, duration=75, loop=0)
        await b.close()
asyncio.run(main())
