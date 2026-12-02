import asyncio, sys
from playwright.async_api import async_playwright
SRC=sys.argv[1]; OUT=sys.argv[2]; keys=sys.argv[3].split(',')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1100,'height':420})
        await pg.route('**/unpkg.com/**',lambda r:r.abort())
        await pg.goto('file://'+SRC); await pg.wait_for_timeout(2000)
        await pg.evaluate("""(keys)=>{ hideAllScreens&&hideAllScreens(); document.body.innerHTML=''; document.body.style.background='#222';
          const w=document.createElement('div'); w.id='w'; w.style.cssText='position:fixed;left:10px;top:10px;display:flex;flex-wrap:wrap;gap:10px;z-index:99999'; document.body.appendChild(w);
          for(const k of keys){ for(const [u,f] of [[0,0],[1,0],[0,1],[1,1]]){ const c={id:700000+Math.floor(Math.random()*1e5),key:k,upgraded:!!u,foil:!!f,gems:[]}; const el=makeCard(c); w.appendChild(el);} } }""", keys)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT)
        await b.close()
asyncio.run(main())
