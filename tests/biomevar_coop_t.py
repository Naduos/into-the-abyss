"""22.12.: Kampfhintergruende (biome_var.js): Koop zeigt auf beiden Rechnern dieselbe Variante, nie zweimal dieselbe hintereinander, alle kommen vor.
Aufruf: GAME=kopie.html python3 tests/biomevar_coop_t.py"""
import asyncio, json, os
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); FAIL = []
def ck(ok, m):
    print(('OK   ' if ok else 'FAIL ') + m); ok or FAIL.append(m)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='A'; OPT.speed=6; OPT.tips=0; dispatch({t:'start', seed:4242, roles:{knight:'host',mage:'host'}, party:['knight','mage'], mode:'solo', specs:{knight:'gladiator',mage:'elemental'}})"); await H.wait_for_timeout(1500)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(700)
        G = await mk('guest'); await G.evaluate("OPT.name='B'; OPT.tips=0"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')")
        for _ in range(100):
            if await G.evaluate("!!(S && S.runActive)"): break
            await G.wait_for_timeout(100)
        ck(await H.evaluate("S.bgSeed") == await G.evaluate("S.bgSeed") == 4242, 'gleicher Startwert beim spaeter beigetretenen Mitspieler')
        JS = "()=>{ const o={}; for(const bi of ['forest','night','mountain','desert','citadel']){ o[bi]=[]; for(let f=1; f<=12; f++){ S.phase='hero'; S.fightKind='normal'; S.fight=f; S.biome=bi; setBiomeBg(bi); const w=document.getElementById('wall'); o[bi].push(w.dataset.bgvar+(w.querySelector('svg')?'':'!')); } } return o; }"
        a, c = await asyncio.gather(H.evaluate(JS), G.evaluate(JS))
        for k in a: print(k, a[k])
        ck(a == c, 'Koop: gleiche Folge auf beiden Rechnern'); ck(all(len(set(v)) == 4 for v in a.values()), 'alle vier Varianten kommen vor'); ck(all(x != y for v in a.values() for x, y in zip(v, v[1:])), 'nie zweimal hintereinander'); ck(not any('!' in x for v in a.values() for x in v), 'Bild vorhanden'); ck(not errs, f'keine Seitenfehler {errs[:3]}'); await b.close()
    raise SystemExit(1 if FAIL else 0)
asyncio.run(main())
