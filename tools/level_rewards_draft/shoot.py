#!/usr/bin/env python3
"""ENTWURF Level-Belohnungen: rendert die Mockups in einer privaten Kopie der gebauten HTML.
Aufruf: python3 tools/level_rewards_draft/shoot.py [screen ...]   (GAME=/tmp/lr/g.html, OUT=bilder/level_rewards)"""
import asyncio, os, sys
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.abspath(__file__))
GAME = os.environ.get('GAME', '/tmp/lr/g.html')
OUT = os.environ.get('OUT', os.path.join(D, '..', '..', 'bilder', 'level_rewards'))
ORDER = ['overview', 'menu', 'cards', 'frames', 'symbols', 'pick_symbol', 'pick_title', 'level', 'backs', 'camp', 'markers', 'lobby']
NAMES = {k: f'{i:02d}_{k}.png' for i, k in enumerate(ORDER)}

async def main(keys):
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1.5)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
        # vorgeschlagene Kurve ab 25 (nur fuer die Bilder): Level l -> l+1 kostet 500 + 15*(l-25), ab 1200 gedeckelt
        await pg.evaluate("(()=>{const st=l=>l<25?metaXpStep(l):Math.min(1200,Math.ceil((500+15*(l-25))/10)*10); window.metaXpForLevel=function(l){l=Math.max(0,l|0);let t=0;for(let n=0;n<l;n++)t+=st(n);return t}; window.metaLvlOf=function(x){let l=0;while(l<1000&&x>=metaXpForLevel(l+1))l++;return l};})()")
        await pg.evaluate("(()=>{const d=metaLoad(); d.lvl=52; d.xp=metaXpForLevel(52)+Math.round((metaXpForLevel(53)-metaXpForLevel(52))*.55); metaSave&&metaSave(); try{muTitle()}catch(e){}})()")
        for f in ('lr_art.js', 'lr_mock.js'): await pg.add_script_tag(path=os.path.join(D, f))
        for k in keys:
            await pg.evaluate("document.getElementById('lrOv')?.remove(); try{muClose(true)}catch(e){}")
            r = await pg.evaluate(f"LRSHOW('{k}')"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=os.path.join(OUT, NAMES[k])); print(k, r)
        if errs: print('pageerrors:', errs[:5])
        await b.close()

asyncio.run(main(sys.argv[1:] or ORDER))
