import asyncio, json
from cwlib import *
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p)
        r = await pg.evaluate("""() => Object.fromEntries(['#hand','#endTurn','#discardPile','#drawPile','#vanishPile','#energy','#handOwner'].map(s => { const e = document.querySelector(s); if(!e) return [s, null]; const r = e.getBoundingClientRect(); return [s, [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(e).display]]; }))""")
        print(json.dumps(r)); await pg.screenshot(path='/tmp/chainweaver/ingame_base.png'); await b.close()
asyncio.run(main())
