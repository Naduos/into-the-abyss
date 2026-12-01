import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
NM='/home/claude/tools/node_modules/@fontsource/'
FONTS=[('Uncial Antiqua','uncial-antiqua/files/uncial-antiqua-latin-400-normal.woff2'),('Pirata One','pirata-one/files/pirata-one-latin-400-normal.woff2'),
 ('Germania One','germania-one/files/germania-one-latin-400-normal.woff2'),('Aladin','aladin/files/aladin-latin-400-normal.woff2'),
 ('Cinzel','cinzel/files/cinzel-latin-800-normal.woff2'),('Inter','inter/files/inter-latin-400-normal.woff2')]
CSS=''.join(f"@font-face{{font-family:'{n}';src:url('file://{NM}{f}') format('woff2');font-weight:{'800' if n=='Cinzel' else '400'};}}" for n,f in FONTS)
CSS+="@font-face{font-family:'Inter';src:url('file://"+NM+"inter/files/inter-latin-600-normal.woff2');font-weight:600}@font-face{font-family:'Inter';src:url('file://"+NM+"inter/files/inter-latin-800-normal.woff2');font-weight:800}"
OUT='/home/claude/out/'
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        await pg.add_style_tag(content=CSS); await pg.wait_for_timeout(300)
        await pg.evaluate("hideTitle()")
        titles=[]
        for k in ['forest','night','mountain','desert']:
            # Titelbild
            await pg.evaluate(f"""(()=>{{ S.biome='{k}'; S.biomeIdx={['forest','night','mountain','desert'].index(k)}; S.affix=BIOMES['{k}'].affixes[0]; showBiomeIntro(); }})()""")
            await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(1700)
            f=f'/home/claude/tools/title_{k}.png'; await pg.screenshot(path=f); titles.append(f)
            await pg.evaluate("hideBiomeIntro()")
            # GIF vom Hintergrund
            await pg.evaluate(f"setBiomeBg('{k}')"); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{ const s=document.querySelector('#wall .abg'); s.pauseAnimations(); })()")
            frames=[]
            for i in range(48):
                await pg.evaluate(f"document.querySelector('#wall .abg').setCurrentTime({i*0.25})")
                el = await pg.query_selector('#wall')
                fp=f'/tmp/fr_{k}_{i}.png'; await el.screenshot(path=fp)
                frames.append(Image.open(fp).convert('RGB').resize((640,235), Image.LANCZOS))
            pal=[fr.quantize(colors=128, method=Image.MEDIANCUT) for fr in frames]
            pal[0].save(OUT+f'biome_{k}.gif', save_all=True, append_images=pal[1:], duration=80, loop=0, optimize=True)
        ims=[Image.open(t).convert('RGB').resize((960,540), Image.LANCZOS) for t in titles]
        sheet=Image.new('RGB',(1920,1080))
        for i,im in enumerate(ims): sheet.paste(im,((i%2)*960,(i//2)*540))
        sheet.save(OUT+'biome_titles.png')
        await b.close()
asyncio.run(main())
