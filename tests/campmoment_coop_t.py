"""24.12.: Lagerfeuer-Moment (camprest.js) im Koop: Gast rastet, Host entsockelt. Beide sehen den Moment des anderen, stateHash bleibt gleich, danach geht die Reise weiter.
Aufruf: GAME=kopie.html python3 tests/campmoment_coop_t.py [ordner fuer bilder]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); FAIL = []; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def ck(ok, m):
    print(('OK   ' if ok else 'FAIL ') + m, flush=True); ok or FAIL.append(m)
SET = """()=>{ S.enemies.forEach(e=>e.el&&e.el.remove()); S.enemies=[]; S.phase='post'; S.active=null; S.busy=false; S.post={}; S.party.forEach(id=>{ const h=S.heroes[id]; h.hp=Math.round(h.maxHp*.5); S.post[id]={kind:'camp',picked:true,gemsDone:true,ready:false}; });
 const c=S.heroes.knight.deck[0]; c.gems=[{id:99901,type:'damage',tier:3}]; hideAllScreens(); roomScreen.innerHTML=''; S.postPick=null; postFlow(); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200])); pg.on('console', lambda c: errs.append(name + ' ' + c.text[:200]) if 'camprest' in c.text else None)
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='A'; OPT.speed=1; OPT.tips=0; dispatch({t:'start', seed:4242, roles:{knight:'host',mage:'host'}, party:['knight','mage'], mode:'solo', specs:{knight:'gladiator',mage:'elemental'}})"); await H.wait_for_timeout(2500)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(700)
        G = await mk('guest'); await G.evaluate("OPT.name='B'; OPT.tips=0; OPT.speed=1"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')")
        for _ in range(100):
            if await G.evaluate("!!(S && S.runActive)"): break
            await G.wait_for_timeout(100)
        await G.wait_for_timeout(5000); await H.click('.mphero button[data-h="mage"][data-s="g1"]'); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()")
        print('Rollen', await H.evaluate("S.party.filter(mine)"), await G.evaluate("S.party.filter(mine)"))
        async def same(m):
            for _ in range(40):
                a, c = await asyncio.gather(H.evaluate("stateHash()"), G.evaluate("stateHash()"))
                if a == c: break
                await H.wait_for_timeout(100)
            ck(a == c, 'stateHash gleich: ' + m)
        async def until(pg, js, ms, m):
            for _ in range(ms // 50):
                if await pg.evaluate(js): return ck(True, m)
                await pg.wait_for_timeout(50)
            ck(False, m)
        await asyncio.gather(H.evaluate(SET), G.evaluate(SET)); await H.wait_for_timeout(900); await same('am Feuer')
        hp0 = await G.evaluate("S.heroes.mage.hp"); await G.evaluate("$('#campRest').click()")
        await asyncio.gather(until(G, "!!CAMPMO.M.mage && roomScreen.classList.contains('lg-moment')", 3000, 'Gast sieht seinen Moment'), until(H, "!!CAMPMO.M.mage", 3000, 'Host sieht den Moment des Gastes')); 
        if OUT: await H.bring_to_front(); await H.wait_for_timeout(500); await H.screenshot(path=OUT + '/koop_host.png')
        await until(G, "roomScreen.classList.contains('cpx-wait') && !roomScreen.classList.contains('lg-moment')", 6000, 'Gast wartet danach am Feuer'); ck(await G.evaluate("S.heroes.mage.hp") > hp0, 'Gast geheilt'); await same('nach dem Rasten')
        ck(await H.evaluate("$('#campGem') && !$('#campGem').disabled && !roomScreen.classList.contains('lg-moment')"), 'Host kann weiter waehlen')
        await H.evaluate("dispatch({t:'unsocket',h:'knight',card:S.heroes.knight.deck[0].id,gem:99901})")
        await asyncio.gather(until(H, "!!CAMPMO.M.knight", 3000, 'Host sieht seinen Moment'), until(G, "!!CAMPMO.M.knight", 3000, 'Gast sieht den Moment des Hosts'))
        await asyncio.gather(*[until(x, "S.phase !== 'post'", 9000, n + ': Reise geht weiter') for x, n in ((H, 'Host'), (G, 'Gast'))]); await H.wait_for_timeout(600); await same('nach dem Lagerfeuer')
        ck(not errs, f'keine Seitenfehler {errs[:3]}'); await b.close()
    raise SystemExit(1 if FAIL else 0)
asyncio.run(main())
