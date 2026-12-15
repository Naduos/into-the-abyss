import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
# Regressionstest 15.12.: Buddy-Event im Koop (Host + Gast). ev.rolled kam aus Date.now() (Host/Gast verschieden) -> jetzt aus dem Spiel-Seed.
# Prueft: Wuerfel-Marke und ganzes S.event auf beiden Clients gleich, stateHash gleich, Gast-Wahl kommt beim Host an.
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
SETEV = "(()=>{ S.biome='citadel'; S.biomeIdx=2; S.room=2; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp;}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='buddy'); S.phase='map'; S.mapOpts=['event']; S.post={}; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); })()"
EVJ = "JSON.stringify(S.event, (k, v) => k === 'el' ? undefined : v)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.goto('file://'+GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
            pages[name] = pg; return pg
        async def idle(*pgs):
            for pg in pgs:
                for i in range(100):
                    if await pg.evaluate("!busy()"): break
                    await pg.wait_for_timeout(100)
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:11, roles:{knight:'host',mage:'host'}, party:['knight','mage'], mode:'solo', specs:{knight:'templar',mage:'elemental'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("hideAllScreens(); S.enemies.forEach(e=>e.dead=true); S.phase='map'")
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(6000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800)
        await H.evaluate("closeMenu()")
        check(await G.evaluate("myRole()==='g1' && S.roles.mage==='g1'"), 'Gast steuert den Mage')
        await H.evaluate(SETEV); await G.evaluate(SETEV)
        await H.evaluate("dispatch({t:'room', type:'event'})"); await H.wait_for_timeout(2500); await idle(H, G)
        check(await H.evaluate("S.event && S.event.type") == 'buddy' and await G.evaluate("S.event && S.event.type") == 'buddy', 'Buddy-Event auf beiden')
        await H.evaluate("dispatch({t:'ev', op:'buddyroll'})"); await H.wait_for_timeout(1500); await idle(H, G)
        rh, rg = await H.evaluate("S.event.rolled"), await G.evaluate("S.event.rolled")
        check(rh is not None and rh == rg and isinstance(rh, str), f'Wuerfel-Marke gleich und ohne Uhrzeit (Host {rh}, Gast {rg})')
        check(await H.evaluate("S.event.rarity") == await G.evaluate("S.event.rarity"), 'Seltenheit gleich')
        await G.evaluate("dispatch({t:'ev', op:'buddyhero', h:'mage'})"); await H.wait_for_timeout(1200); await idle(H, G)
        for i in range(6):
            await G.evaluate("S.event.stage==='mods' && dispatch({t:'ev', op:'buddymod', h:'mage', i:0})"); await H.wait_for_timeout(700); await idle(H, G)
        await H.wait_for_timeout(1500); await idle(H, G)
        eh, eg = await H.evaluate(EVJ), await G.evaluate(EVJ)
        check(eh == eg, 'S.event identisch auf Host und Gast' + ('' if eh == eg else f'\n  H {eh[:300]}\n  G {eg[:300]}'))
        check(bool(await H.evaluate("S.event.cardKey")), 'Buddy gebaut (Gast-Wahl beim Host) ' + str(await H.evaluate("S.event.cardKey")))
        hh, hg = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
        check(hh == hg, f'stateHash gleich nach dem Event ({hh} / {hg})')
        # alter Spielstand: Zahl aus Date.now() darf nichts kaputt machen (nur Animations-Marke)
        await H.evaluate("S.event.rolled = 1765800000000; buddyAnimFor = null; showEvent()"); await H.wait_for_timeout(2500)
        check(not [e for e in errs], 'keine Fehler ' + str(errs[:3]))
        await b.close()
    print('FAILS', len(FAIL)); sys.exit(1 if FAIL else 0)
asyncio.run(main())
