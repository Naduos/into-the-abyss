# Druid Start-Spirits Koop: Host Warrior (knight), Gast waehlt Druide + 2 Spirits; Host sieht Auswahl, Start ohne Auswahl blockiert, stateHash gleich.
import asyncio, json, os
from playwright.async_api import async_playwright
INIT = open('/home/claude/dev/tests/coop_desync.py').read().split('INIT = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']) if os.path.exists('/usr/bin/google-chrome') else await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+os.environ.get('GAME','/home/claude/src/game.html')+''); await pg.wait_for_function('typeof HSEL!=="undefined"', timeout=30000); await pg.wait_for_timeout(800)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'")
        await H.evaluate("hostGame()"); await H.wait_for_timeout(1500)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'")
        code = await H.evaluate("NET.code"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(4000)
        await H.evaluate("lobbyClaim('host','knight',SPECS.knight[0].id); lobbyClaim('host','ranger','deadeye'); sendLobby(); renderHostLobby()"); await H.wait_for_timeout(500)
        await G.evaluate("HSEL.ctx.onPick('assassin','thief')"); await G.wait_for_timeout(800)
        await G.evaluate("HSEL.ctx.onGo()"); await G.wait_for_timeout(600)
        await H.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(4000)
        for k in range(120):
            if await H.evaluate("S.phase==='hero' && !busy() && !!S.heroes.ranger && S.heroes.ranger.hand && S.heroes.ranger.hand.length>0"): break
            
            for P in (H,G): await P.evaluate("(()=>{ if(S.phase==='biome'){ const me=heroList().filter(h=>mine(h.id)).map(h=>h.id); if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); } })()")
            await H.wait_for_timeout(500)
        print('phase', await H.evaluate("S.phase"))
        print('party', await H.evaluate("JSON.stringify(heroList().map(h=>[h.id,S.roles[h.id]]))"))
        await H.evaluate("switchHero('ranger')"); await H.wait_for_timeout(300)
        await H.evaluate("document.querySelector('#endTurn').click()"); await H.wait_for_timeout(800)
        print('nach End:', await H.evaluate("JSON.stringify({a:S.active, done:heroList().map(h=>h.id+':'+h.turnDone)})"))
        await H.evaluate("S.peekPin='assassin'; S.peek='assassin'; renderHand()"); await H.wait_for_timeout(300)
        await H.screenshot(path='/tmp/resh/1_peek.png')
        await H.evaluate("document.querySelector('#endTurn').click()"); await H.wait_for_timeout(800)
        print('nach Resume:', await H.evaluate("JSON.stringify({a:S.active, peek:S.peek, pin:S.peekPin, done:heroList().map(h=>h.id+':'+h.turnDone), hand:(S.heroes[S.active].hand||[]).length, shown:document.querySelectorAll('#hand .card:not(.spectate)').length})"))
        await H.screenshot(path='/tmp/resh/2_resume.png')
        print('errs', errs[:3])
        await b.close()
asyncio.run(main())
