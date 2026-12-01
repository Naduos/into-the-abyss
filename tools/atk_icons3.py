import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1500,'height':160})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1000)
        await pg.evaluate("""(()=>{hideTitle(); const d=document.createElement('div');
          d.style.cssText='position:fixed;inset:0;z-index:9999;background:#1e1828;display:flex;gap:18px;padding:20px;font:13px sans-serif;color:#eee';
          d.style.zoom='2.2'; d.innerHTML=Object.keys(ATK_SVG).map((k,i)=>`<div style="text-align:center;width:110px"><div class="intent"><span class="ip atk at-${k}" style="display:inline-flex;align-items:center;font-weight:bold;font-size:15px">${ATK_SVG[k](.95)}${[12,15,9,7,8,14][i]}</span></div><div style="margin-top:6px;font-size:11px;color:#ffd27a">${ATK_TYPES[k].name}</div></div>`).join('');
          document.body.appendChild(d);})()""")
        await pg.wait_for_timeout(300); await pg.screenshot(path='/home/claude/tools/atk_icons3.png')
        await b.close()
asyncio.run(main())
