# Tote Gaeste: NEWME=1 NOLEAVE=1 GTO=12000 python3 t_rejoin_dead.py 10 (Trennen nie gemeldet + neue ID -> Sitz frei, Rejoin bekommt alten Sitz+Held); SILENT=20 ... 0 (Gast 20 s still -> bleibt); SILENT=25 GTO=12000 ... 0 (eingefroren, kommt zurueck)
import sys, asyncio, json, os, time
sys.path.insert(0, '/home/claude/dev/tests/omt')
os.environ.setdefault('GAME', '/tmp/omt/g.html')
import lib
from lib import *
GAME = os.environ['GAME']
N = int(sys.argv[1]) if len(sys.argv) > 1 else 10
FIX = os.environ.get('FIXMOCK', '1') == '1'
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs = []; pages = {}
    gen = {'Ben': 0}
    async def mk(ctx, name):
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
        async def relay(m):
            for n, o in list(pages.items()):
                if n != name and not o.is_closed(): asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
        await pg.expose_function('relay', relay)
        peer = name
        if FIX and name != 'host': gen[name] += 1; peer = f'{name}#{gen[name]}'
        await pg.add_init_script(INIT + f"window.__peer='{peer}';" + (("if(!sessionStorage.x){sessionStorage.x=1; localStorage.setItem('abyssMe','n'+Math.random().toString(36).slice(2,9));}" if os.environ.get('NEWME')=='1' else "if(!localStorage.getItem('abyssMe')) localStorage.setItem('abyssMe','ben0001');") if (FIX and name!='host') else ''))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
    ctx = await br.new_context(viewport={'width':1280,'height':720}); H = await mk(ctx, 'host')
    await H.evaluate("c3SlotUse(1); OPT.name='Anna'; OPT.speed=6; hostGame()"); await H.wait_for_timeout(1000)
    gctx = await br.new_context(viewport={'width':1280,'height':720}); G = await mk(gctx, 'Ben'); await G.evaluate("OPT.name='Ben'; OPT.speed=6")
    code = await H.evaluate('NET.code'); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(4000)
    await H.evaluate("hostCommit({t:'start', tokens:lobbyData().tokens, seed:5, roles:{knight:'host',mage:'g1'}, party:['knight','mage'], mode:'coop', specs:{knight:'templar',mage:'celestial'}, formation:['knight','mage']})")
    await H.wait_for_timeout(1500)
    async def drive2(until, n=600):
        for i in range(n):
            for pg in (H, G):
                try: await pg.evaluate(STEP)
                except Exception: pass
            await H.wait_for_timeout(100)
            if await H.evaluate(until): return True
        return False
    await drive2("S.phase==='map' && !busy()")
    await H.evaluate("S.mapOpts=['normal']; dispatch({t:'room', type:'normal', h:S.party.filter(mine)[0]})"); await H.wait_for_timeout(1500)
    for k in range(100):
        if await H.evaluate("S.phase==='hero' && !busy()") and await G.evaluate("S.phase==='hero' && !busy()"): break
        await H.wait_for_timeout(150)
    print('fight', await H.evaluate("S.phase+' '+S.enemies.length"))
    if os.environ.get('GTO'): await H.evaluate("NET.guestTimeout=%d" % int(os.environ['GTO']))
    fails = 0
    if os.environ.get('SILENT'):
        sec=int(os.environ['SILENT'])
        await G.evaluate("window.__em=NET.g.emit; NET.g.emit=async()=>{}")
        await H.wait_for_timeout(sec*1000)
        still = await H.evaluate("JSON.stringify(Object.entries(NET.guests).map(([k,g])=>[k,g.slot]))"); roles = await H.evaluate("JSON.stringify(S.roles)")
        await G.evaluate("NET.g.emit=window.__em"); await H.wait_for_timeout(12000)
        for pg in (H, G): await idle(pg)
        after = await H.evaluate("JSON.stringify(Object.entries(NET.guests).map(([k,g])=>[k,g.slot]))"); roles2 = await H.evaluate("JSON.stringify(S.roles)")
        a, b = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
        hl = await H.evaluate("ALOG.sess.l.filter(x=>/coop/.test(x)).slice(-4).join(' / ')"); gl = await G.evaluate("ALOG.sess.l.filter(x=>/coop/.test(x)).slice(-3).join(' / ')")
        print(f'SILENT {sec}s: during={still} roles={roles} | after={after} roles={roles2} slot={await G.evaluate("NET.mySlot")} hash={a==b}\n  host: {hl}\n  guest: {gl}', flush=True)
        await br.close(); return
    for i in range(N):
        bye_before = await H.evaluate("Object.keys(NET.guests).join(',')")
        await G.close(); del pages['Ben']
        if FIX and os.environ.get('NOLEAVE')!='1': await H.evaluate("p=>window.__peers.forEach(f=>f({left:[{peer:p}], joined:[], updated:[], peers:[]}))", 'Ben#%d' % gen['Ben'])
        if os.environ.get('BYE')=='1': await H.evaluate("window.__recv({from:%s, topic:'bye', data:{}})" % json.dumps(os.environ.get('BYEPEER','Ben')))
        await H.wait_for_timeout(2500)
        if os.environ.get('NOLEAVE')=='1':
            t0=time.time()
            while time.time()-t0 < 140 and await H.evaluate("Object.keys(NET.guests).length")>0: await H.wait_for_timeout(1000)
            freed_after = round(time.time()-t0+2.5,1)
            hl = await H.evaluate("ALOG.sess.l.filter(x=>/seat freed|left/.test(x)).slice(-2).join(' / ')")
            print(f'   freed after ~{freed_after}s, roles={await H.evaluate("JSON.stringify(S.roles)")} | {hl}', flush=True)
            if i == 0:
                await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(400); await H.screenshot(path='/tmp/rejoin/host_freed.png'); await H.evaluate("closeMenu()")
        after_close = await H.evaluate("JSON.stringify(Object.entries(NET.guests).map(([k,g])=>[k,g.slot]))")
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(300)
        if await H.query_selector('#mpOpen'): await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk(gctx, 'Ben'); await G.evaluate("OPT.name='Ben'; OPT.speed=6")
        code = await H.evaluate("NET.code"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(8000)
        slot = await G.evaluate("NET.mySlot")
        info = await G.evaluate("JSON.stringify({late:NET.lateJoin, run:S.runActive, hp:NET.hostPeer, code:NET.code, ph:S.phase})")
        hlog = await H.evaluate("(typeof ALOG!=='undefined'?ALOG:[]).slice(-6).map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' / ')") if False else ''
        ok = slot is not None
        auto = await H.evaluate("S.roles.mage") == slot
        info += ' autoHero=%s' % auto
        if ok and not auto:
            await H.click(f'.mphero button[data-h="mage"][data-s="{slot}"]'); await H.wait_for_timeout(1500)
        await H.evaluate("closeMenu()")
        for pg in (H, G): await idle(pg)
        await H.wait_for_timeout(800)
        a, b = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
        if not ok or a != b: fails += 1
        print(f'rejoin {i+1}: closeKeys={bye_before} afterClose={after_close} slot={slot} hash={a==b} g={info}', flush=True)
        if not ok:
            # recover: reload guest fresh to continue loop
            pass
    print('FAILS', fails, 'errs', errs[:3])
    await br.close()
asyncio.run(main())
