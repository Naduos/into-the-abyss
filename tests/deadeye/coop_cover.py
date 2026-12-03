import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open('/tmp/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
OUT='/tmp/dt/coop'; os.makedirs(OUT, exist_ok=True)
GAME = os.environ.get('GAME','/tmp/p1t/g.html')
async def main():
    res = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=4")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',ranger:'host',mage:'host'}, party:['knight','ranger','mage'], mode:'solo', specs:{knight:'templar',ranger:'deadeye',mage:'elemental'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=4")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        async def both(js):
            await H.evaluate(js); await G.evaluate(js)
        async def idle(pg):
            for i in range(300):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        async def settle(ms=1500):
            await H.wait_for_timeout(ms); await idle(H); await idle(G)
        async def hash(tag):
            hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()")
            a = await H.evaluate("[S.round, alive().map(e=>e.hp).join(','), S.heroes.mage.hp, S.heroes.knight.hp, S.heroes.mage.status.deCover||0, S.heroes.mage.status.deSafeguard||0, alive().map(e=>e.status.mark||0).join(',')]")
            c = await G.evaluate("[S.round, alive().map(e=>e.hp).join(','), S.heroes.mage.hp, S.heroes.knight.hp, S.heroes.mage.status.deCover||0, S.heroes.mage.status.deSafeguard||0, alive().map(e=>e.status.mark||0).join(',')]")
            ok = hs == gs and a == c
            res.append((tag, 'SAME' if ok else 'DIFF', a, c)); print(tag, 'SAME' if ok else 'DIFF', a, c, flush=True)
        who = await H.evaluate("S.roles")
        print('roles', who)
        print('mine host', await H.evaluate("S.party.filter(mine)"), 'guest', await G.evaluate("S.party.filter(mine)"))
        # Setup: Overwatch + Guardian Angel in die Hand des Deadeye, gleiche Gegner-Absichten
        await both("""(()=>{ S.affix=null; const h=S.heroes.ranger; for(const key of ['de_overwatch','de_guardian','de_tagshot','de_painttarget']){ if(!CARDS[key]) continue; const all=[...h.draw,...h.discard,...h.hand]; let c=all.find(x=>x.key===key); if(!c){ c=newCard(key); h.deck.push(c); } for(const L of [h.draw,h.discard]){ const i=L.indexOf(c); if(i>=0) L.splice(i,1); } if(!h.hand.includes(c)) h.hand.push(c); }
          h.energy=8; alive().forEach(e=>{ e.hp=e.maxHp=500; e.intent={name:'Test',atk:'normal',dmg:12,tgt:'mage'}; e.intentDone=false; }); heroList().forEach(x=>updateUnit(x)); })()""")
        await hash('setup')
        # Host spielt Overwatch auf Held des Gastes
        cid = await H.evaluate("S.heroes.ranger.hand.find(c=>c.key==='de_overwatch').id")
        await H.evaluate(f"dispatch({{t:'play', h:'ranger', card:{cid}, target:'mage'}})"); await settle(1200)
        await hash('after Overwatch on guest hero')
        gid = await H.evaluate("S.heroes.ranger.hand.find(c=>c.key==='de_guardian').id")
        await H.evaluate(f"dispatch({{t:'play', h:'ranger', card:{gid}, target:'mage'}})"); await settle(1200)
        await hash('after Guardian Angel on guest hero')
        tid = await H.evaluate("(S.heroes.ranger.hand.find(c=>c.key==='de_tagshot')||{}).id")
        if tid is not None:
            await H.evaluate(f"dispatch({{t:'play', h:'ranger', card:{tid}, target:alive()[0].id}})"); await settle(1200)
        await both("alive().forEach(e=>{ e.intent={name:'Test',atk:'normal',dmg:12,tgt:'mage'}; e.intentDone=false; })")
        await hash('before end of turn')
        # Zugende: Host-Helden vom Host, Mage vom Gast
        await H.evaluate("dispatch({t:'end', h:'knight'}); dispatch({t:'end', h:'ranger'})"); await G.evaluate("dispatch({t:'end', h:'mage'})")
        for i in range(120):
            await H.wait_for_timeout(250)
            if await H.evaluate("S.phase==='hero' && !busy() && S.round>1") and await G.evaluate("S.phase==='hero' && !busy()"): break
        await settle(1500)
        await hash('after enemy round with Cover shot on guest hero')
        print('mage hp host/guest', await H.evaluate("S.heroes.mage.hp"), await G.evaluate("S.heroes.mage.hp"), 'cover', await H.evaluate("S.heroes.mage.status.deCover||0"))
        await H.screenshot(path=OUT+'/host.png'); await G.screenshot(path=OUT+'/guest.png')
        print('ERRS', errs[:6])
        json.dump({'res':res,'errs':errs}, open(OUT+'/res.json','w'), indent=1)
        await b.close()
asyncio.run(main())
