import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':900,'height':200})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1000)
        await pg.evaluate("""(()=>{hideTitle(); const d=document.createElement('div');
          d.style.cssText='position:fixed;inset:0;z-index:9999;background:#1e1828;display:flex;gap:18px;padding:20px;font:13px sans-serif;color:#eee';
          d.innerHTML=Object.keys(ATK_SVG).map(k=>`<div style="text-align:center"><div style="background:#5a0c10;border:2px solid #a8141a;border-radius:10px;padding:8px 14px">${ATK_SVG[k](2.6)}</div>${ATK_TYPES[k].name}</div>`).join('');
          document.body.appendChild(d);})()""")
        await pg.wait_for_timeout(300); await pg.screenshot(path='/home/claude/tools/atk_icons2.png')
        await b.close()
asyncio.run(main())
