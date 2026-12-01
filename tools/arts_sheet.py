import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1600,'height':1000})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("""(()=>{ const ks=Object.keys(CARDS).filter(k=>!CARDS[k].custom && CARDS[k].art); const m={}; ks.forEach(k=>{const a=CARDS[k].art(); (m[a]=m[a]||[]).push(k);});
           const dup=Object.values(m).filter(v=>v.length>1); return [ks.length, Object.keys(m).length, dup.slice(0,20)]; })()""")
        print(r)
        await pg.evaluate("""(()=>{ hideTitle(); const ks=Object.keys(CARD_ART); const d=document.createElement('div');
          d.style.cssText='position:fixed;inset:0;z-index:9999;background:#2a2236;display:flex;flex-wrap:wrap;align-content:flex-start;overflow:auto';
          d.innerHTML=ks.map(k=>`<div style="width:80px;height:84px;display:flex;flex-direction:column;align-items:center;font:9px sans-serif;color:#ddd">${SVG['card_'+k].replace('width="54" height="54"','width="60" height="60"')}<span>${CARDS[k]?CARDS[k].name.slice(0,14):k}</span></div>`).join('');
          document.body.appendChild(d); })()""")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/tools/arts_all.png', full_page=False)
        await pg.set_viewport_size({'width':1600,'height':2000})
        await pg.screenshot(path='/home/claude/tools/arts_all.png')
        await b.close()
asyncio.run(main())
