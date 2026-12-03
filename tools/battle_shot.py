import asyncio, sys, json
from playwright.async_api import async_playwright
# Kampf mit gegebenen Helden/Specs starten und Screenshot machen
async def shot(pg, party, specs, out):
    await pg.evaluate(f"""(async()=>{{ OPT.speed=50; hideTitle();
      dispatch({{t:'start', seed:42, roles:Object.fromEntries({json.dumps(party)}.map(id=>[id,'host'])), party:{json.dumps(party)}, specs:Object.fromEntries({json.dumps(party)}.map(id=>[id,SPECS[id][0].id])), mode:'solo'}});
      await new Promise(r=>setTimeout(r,300));
      for(const [h,s] of Object.entries({json.dumps(specs)})) dispatch({{t:'spec', h, spec:s}});
    }})()""")
    await pg.wait_for_timeout(2500)
    await pg.evaluate("document.querySelectorAll('#overlay,#specScreen,#banner').forEach(e=>e.classList.remove('show'))")
    await pg.wait_for_timeout(300)
    await pg.screenshot(path=out)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(1200)
        party = json.loads(sys.argv[2]); specs = json.loads(sys.argv[3])
        await shot(pg, party, specs, sys.argv[4])
        await b.close()
asyncio.run(main())
