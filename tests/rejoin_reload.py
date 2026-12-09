"""Koop: Gast laedt die Seite neu und tritt mit joinGame wieder bei (gleiche Peer-Kennung, 'bye' geht beim Entladen verloren).
Prueft Rejoin im Kampf und auf der Wegwahl, danach stateHash Host = Gast. Aufruf: GAME=/pfad/game.html [CASES=fight,map] python3 tests/rejoin_reload.py"""
import asyncio, json, os
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0].replace("if(myRole()==='host') dispatch({t:'room'", "if(myRole()==='host' && !window.__noRoom) dispatch({t:'room'")
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); CASES = os.environ.get('CASES', 'fight,map').split(',')
async def main():
    ok_all = True
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pages = {}
        async def mk(name):
            ctx = await b.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page()
            if os.environ.get('DBG'): pg.on('console', lambda m: print(name, 'console', m.text[:160], flush=True) if m.type in ('warning','error') and 'ERR_FAILED' not in m.text and 'own art' not in m.text else None)
            async def relay(m):
                for n,o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv&&window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3; hostGame()"); await H.wait_for_timeout(1200)
        code = await H.evaluate("NET.code")
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        async def join():
            await G.evaluate(f"OPT.name='Ben'; OPT.speed=3; joinGame('{code}')")
            for i in range(60):
                if await G.evaluate("!!NET.mySlot"): break
                await G.wait_for_timeout(200)
        await join()
        for i in range(40):
            if await G.evaluate("!!(HSEL.ctx)"): break
            await G.wait_for_timeout(200)
        await H.wait_for_timeout(2000)
        await H.evaluate("HSEL.ctx.onPick('knight','templar')"); await H.wait_for_timeout(500)
        await G.evaluate("HSEL.ctx.onPick('mage','elemental')"); await H.wait_for_timeout(800)
        await G.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(800)
        await H.evaluate("HSEL.seed=5; HSEL.ctx.onGo()")
        for i in range(60):
            if await H.evaluate("!!S.runActive") and await G.evaluate("!!S.runActive"): break
            await H.wait_for_timeout(250)
        async def idle():
            for i in range(150):
                if not await H.evaluate("busy()") and not await G.evaluate("busy() || NET.lateJoin"): return
                await H.wait_for_timeout(100)
        async def until(ph, n=60):
            for r in range(n):
                for pg in (H, G): await pg.evaluate(STEP); await pg.wait_for_timeout(100)
                if await H.evaluate("S.phase") == ph and await G.evaluate("S.phase") == ph: return True
            return False
        for case in CASES:
            await H.evaluate(f"window.__noRoom={'true' if case=='map' else 'false'}"); await G.evaluate(f"window.__noRoom={'true' if case=='map' else 'false'}")
            reached = await until('hero' if case == 'fight' else 'map', 120); await idle()
            if case == 'fight':
                for pg in (H, G): await pg.evaluate(STEP); await pg.wait_for_timeout(300)
                await idle()
            before = await H.evaluate("S.phase")
            await G.reload(); await G.wait_for_timeout(1500)
            if os.environ.get('DBG'): print('vor join: Host-Gaeste', await H.evaluate('JSON.stringify(NET.guests)'), 'seq', await H.evaluate('NET.seq'), flush=True)
            await join()
            t = 0
            for i in range(80):
                await G.wait_for_timeout(500); t += .5
                if await G.evaluate("S.runActive && !NET.lateJoin && !busy()"): break
            await idle(); await H.wait_for_timeout(1500)
            st = await G.evaluate("[S.phase, S.runActive, NET.lateJoin, NET.mySlot]")
            hs, gs = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
            ok = reached and st[1] and not st[2] and hs == gs; ok_all &= ok
            print('OK  ' if ok else 'FAIL', f'Reload-Rejoin {case}: Phase vorher {before}, Gast {st}, {t:.1f}s, Hash {hs} / {gs}', flush=True)
            await H.screenshot(path=f'/tmp/rj/rejoin_{case}_host.png'); await G.screenshot(path=f'/tmp/rj/rejoin_{case}_gast.png')
            await H.evaluate("window.__noRoom=false")
            await until('hero', 80); await idle()
        await b.close()
    print('ALLE OK' if ok_all else 'FEHLER')
asyncio.run(main())
