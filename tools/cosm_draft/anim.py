#!/usr/bin/env python3
"""anim.py out(.gif|.png) "<js html expr>" W H [--t0=] [--len=sec] [--n=frames] [--sc=1] [--fps=]
Rendert HTML-Overlay in privater Kopie, friert Animationen per WAAPI auf Zeitpunkte ein. .png + n=1 -> Standbild; .gif -> Animation; --strip -> Bilderstreifen."""
import asyncio, sys, io
from playwright.async_api import async_playwright
from PIL import Image
import os; GAME = os.environ.get('GAME', '/tmp/cosm/g.html')
a=[x for x in sys.argv[1:] if not x.startswith('--')]; o={x[2:].split('=')[0]:(x.split('=',1)[1] if '=' in x else '1') for x in sys.argv[1:] if x.startswith('--')}
out,expr,W,H=a[0],a[1],int(a[2]),int(a[3]); n=int(o.get('n',1)); L=float(o.get('len',4)); t0=float(o.get('t0',0)); sc=float(o.get('sc',1)); pre=o.get('pre','')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=sc); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())
        await pg.goto('file://'+GAME,wait_until='domcontentloaded',timeout=60000); await pg.wait_for_timeout(1500)
        if pre: await pg.add_script_tag(path=pre)
        h=await pg.evaluate(expr)
        await pg.evaluate("""h=>{const d=document.createElement('div');d.id='galOv';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#140e1c;overflow:hidden;font-family:Nunito,sans-serif;color:#eee';d.innerHTML=h;document.body.appendChild(d);}""",h)
        await pg.wait_for_timeout(600)
        ims=[]
        for i in range(n):
            t=t0+L*i/n
            await pg.evaluate("t=>{document.getAnimations().forEach(a=>{try{a.pause();a.currentTime=t*1000}catch(e){}})}",t)
            await pg.wait_for_timeout(40)
            ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        if out.endswith('.gif'):
            q=[im.quantize(colors=255,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE) for im in ims]
            q[0].save(out,save_all=True,append_images=q[1:],duration=int(1000*L/n),loop=0,optimize=False)
        elif 'strip' in o and n>1:
            w,hh=ims[0].size; cols=int(o.get('cols',n)); rows=(n+cols-1)//cols
            S=Image.new('RGB',(w*cols,hh*rows))
            for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*hh))
            S.save(out)
        else: ims[0].save(out)
        print(out,len(ims),errs[:3]); await b.close()
asyncio.run(main())
