import asyncio, json, os, sys, time
sys.path.insert(0,'/home/claude/dev/tests')
from playwright.async_api import async_playwright
src = open('/home/claude/dev/tests/coop2h.py').read()
INIT = open('/home/claude/dev/tests/coop_desync.py').read().split('INIT = """')[1].split('"""')[0]
UI = src.split('UI = """')[1].split('"""')[0]
GAME='/tmp/idolsup/t/g.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
        pages = {}; errs = []
        async def mk(name):
            pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            async def relay(m):
                d = json.loads(m)
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", d))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME, timeout=180000); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=8")
        party = ['singer','knight','ranger']
        await H.evaluate(f"dispatch({{t:'start', seed:11, roles:{{singer:'host',knight:'host',ranger:'host'}}, party:{json.dumps(party)}, mode:'solo', specs:{{singer:'popidol',knight:'templar',ranger:'deadeye'}}}})")
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(UI); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        code = await H.evaluate('NET.code')
        R = await mk('ribi'); await R.evaluate("OPT.name='Ribi'; OPT.speed=8"); await R.evaluate(f"joinGame('{code}')"); await R.wait_for_timeout(4000)
        await H.evaluate("hostCommit({t:'assign', roles:{knight:'g1', ranger:'g1'}}); closeMenu()"); await H.wait_for_timeout(1500)
        print('slots', {n: await pg.evaluate('myRole()') for n, pg in pages.items()})
        async def both(js):
            return [await pg.evaluate(js) for pg in pages.values()]
        async def settle():
            for i in range(60):
                await H.wait_for_timeout(250)
                if all(not x for x in await both("busy()")): break
            await H.wait_for_timeout(600)
        DUMP = "JSON.stringify([heroList().map(u=>[u.id,u.hp,u.block,u.energy,u.status,sgS(u).cheer,u.sgCWr,u.hand.length,u.draw.length,u.discard.length]),S.sgSpot,S.piShare||null,S.enemies.map(e=>[e.hp,e.block,e.status]),S.round])"
        async def hashes():
            await settle(); a = await both("stateHash()"); d = await both(DUMP); return a + [('DUMPEQ' if d[0]==d[1] else 'DUMPDIFF')]
        # Karten identisch einlegen
        n = [0]
        async def inject(hid, key, v='{}'):
            n[0]+=1; cid = f'zz{n[0]}'
            await both(f"(()=>{{ const h=S.heroes['{hid}']; const c={{...newCard('{key}'), ...{v}, gems:[], id:'{cid}'}}; h.hand.push(c); h.energy=9; }})()")
            return cid
        print('hash0', await hashes())
        async def play(pg, hid, cid, tgt):
            await pg.evaluate(f"dispatch({{t:'play', h:'{hid}', card:'{cid}', target:{json.dumps(tgt)}}})")
        res = []
        # 1 Guest Spot Knight (host spielt Idol)
        c = await inject('singer','sgguestspot'); await play(H,'singer',c,'knight'); h1 = await hashes(); res.append(('guestspot', h1))
        c = await inject('singer','sgmeetsplit'); await play(H,'singer',c,None); res.append(('share', await hashes()))
        c = await inject('singer','sgfanfav'); await play(H,'singer',c,None); res.append(('fanfav', await hashes()))
        c = await inject('singer','sgcrowdwild'); await play(H,'singer',c,None); res.append(('crowd', await hashes()))
        await both("sgS(S.heroes.singer).cheer = 12")
        c = await inject('knight','smite'); en = await H.evaluate("alive()[0].id")
        await play(R,'knight',c,en); res.append(('knight attack (guest plays, crowd replay)', await hashes()))
        c = await inject('singer','sgstadium', '{foil:true}'); await play(H,'singer',c,None); res.append(('stadium', await hashes()))
        c = await inject('singer','sgshowstop'); await play(H,'singer',c,'ranger'); res.append(('showstop', await hashes()))
        c = await inject('singer','sgstarmaker'); await play(H,'singer',c,'knight'); res.append(('starmaker', await hashes()))
        c = await inject('singer','sgextset'); await play(H,'singer',c,None); res.append(('extset', await hashes()))
        for k,hh in res: print(k, 'SYNC' if len(set(hh[:2]))==1 and hh[2]=='DUMPEQ' else 'DESYNC', hh)
        # Runde beenden: Gegnerzug mit Shared Spotlight und Timed-Countdown
        for pg in pages.values(): await pg.evaluate("S.enemies.forEach(e=>{ e.maxHp=e.hp=9999; })")
        await H.evaluate("dispatch({t:'end', h:'singer'})"); await R.evaluate("dispatch({t:'end', h:'knight'}); dispatch({t:'end', h:'ranger'})")
        await H.wait_for_timeout(6000); 
        for i in range(40):
            await settle()
            ph = await both("S.phase+':'+S.round")
            if all(x.startswith('hero') for x in ph): break
        print('after round', await both("S.phase+':'+S.round"), await hashes())
        print('timed', await both("JSON.stringify(heroList().map(u=>[u.id,u.status.sgSpotT||0,u.status.sgStarMade||0,u.hp]))"))
        # Save/Load: Zustand serialisieren
        print('errs', errs)
        await b.close()
asyncio.run(main())
