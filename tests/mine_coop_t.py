"""02.01.: Collapsing Mine im Koop: Host und Gast klicken beide schnell, es geht genau eine Stufe tiefer und beide sehen denselben Stand. usage: GAME=… python3 tests/mine_coop_t.py"""
import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/home/claude/dev/tests/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
OUT='/tmp/evc2'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            pg.on('console', lambda m: errs.append(name+' console: '+m.text[:200]) if m.type=='error' else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+__import__('os').environ.get('GAME','/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',assassin:'host'}, party:['knight','mage','assassin'], mode:'solo', specs:{knight:'templar',mage:'druid',assassin:'thief'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        async def both(js):
            await H.evaluate(js); await G.evaluate(js)
        async def idle(pg):
            for i in range(100):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        async def settle(ms=1200):
            await H.wait_for_timeout(ms); await idle(H); await idle(G)
        def st(pg): return pg.evaluate("[S.phase, S.event&&S.event.type, S.event&&S.event.stage, roomScreen.className, document.getElementById('overlay').classList.contains('show'), heroList().map(h=>h.deck.length+'/'+h.gold).join(','), (document.querySelector('#overlay.show #panel h1')||{}).textContent||'']")
        async def show(tag):
            a=await st(H); c=await st(G); print(tag, '\n  H', a, '\n  G', c)
            await H.screenshot(path=f'{OUT}/{tag}_H.png'); await G.screenshot(path=f'{OUT}/{tag}_G.png')
            return a,c
        bad=[]
        for name,risk in (('ohne Einsturz',0),('Einsturz',101)):
            await both("(()=>{roomScreen.className='';document.querySelectorAll('.biomeintro').forEach(e=>e.remove());S.phase='event';S.enemies=[];MINE_RISK.fill(%d);S.event={type:'mine',upgrades:0,tries:0,stage:'roll',mods:[]};ev2Init(S.event);ev2Show()})()"%risk); await settle(1500)
            sp="()=>{let i=0;const t=setInterval(()=>{const b=document.querySelector('.evx-ui .digbtn');b&&!b.disabled&&b.click();if(++i>40)clearInterval(t)},90)}"
            await asyncio.gather(H.evaluate(sp),G.evaluate(sp)); await H.wait_for_timeout(7500); await idle(H); await idle(G)
            q="[S.event.depth,!!S.event.collapsed,S.event.cart.gold,S.event.cart.gems.length,heroList().map(h=>h.gems.length+'/'+h.gold+'/'+h.hp).join()]"
            a,c=await H.evaluate(q),await G.evaluate(q); print(name,'Host',a,'Gast',c,flush=True)
            if a!=c or a[0]!=1: bad.append(name)
        print('mine_coop',bad or 'OK',[e for e in errs if 'ERR_' not in e][:3]); await b.close(); raise SystemExit(bool(bad))
asyncio.run(main())
