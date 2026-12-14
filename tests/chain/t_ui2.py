import asyncio, json
from cwlib import *
from cwj import HELP
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await pg.evaluate(HELP)
        await pg.evaluate("""async () => { const e = Object.values(S.sb.edges)[0]; e.state = 'primed'; e.res = [e.b]; S.sb.essence.soulbinder = 2; cwSyncStatus(); }""")
        await pg.evaluate("() => { const b = [...document.querySelectorAll('#heroSwitch *')].find(x => /Chainweaver/.test(x.textContent) && x.children.length < 4); b && b.click(); }"); await pg.wait_for_timeout(700)
        await pg.screenshot(path='/tmp/chainweaver/ingame_hand.png')
        # Hover ueber erste Karte mit Kante
        r = await pg.evaluate("""() => { const c = document.querySelector('#hand .card[data-cwid]'); if(!c) return null; const b = c.getBoundingClientRect(); return [b.left + b.width/2, b.top + 40]; }""")
        if r: await pg.mouse.move(r[0], r[1]); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/chainweaver/ingame_ghost.png')
        # Pick-Menue: Pluck spielen
        await pg.mouse.move(600, 300)
        info = await pg.evaluate("""async () => { const sb = S.heroes.soulbinder; const c = sb.hand.find(x => x.key === 'cw_pluckthread'); if(!c) return 'kein pluck'; sb.energy = 5; const i = sb.hand.indexOf(c); playDispatch({t:'play', h:'soulbinder', card:c.id, opt:'off'}); await sleep(500); return !!document.querySelector('#cwPick'); }""")
        print('pick open', info, errs[:3])
        await pg.screenshot(path='/tmp/chainweaver/ingame_pick.png')
        await b.close()
asyncio.run(main())
