import asyncio, json, os, sys, subprocess, glob, shutil
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
# Regressionstest 13.12.: Koop-Flackern. Zuschauer (Gast) hat eine eigene Kartenwahl offen (Gildenhaus), der Host waehlt fuer seine Helden:
# beim Gast darf nichts neu aufgebaut werden (keine neuen Karten, keine Animationen, Auswahlfenster bleibt). Danach Wegwahl: fremde Stimme
# darf nur den neuen Pip einblenden. Zustand bleibt gleich (stateHash), eigener Klick des Gastes wirkt weiter.
# Aufruf: GAME=/pfad/kopie.html python3 tests/coop_flicker.py [video-tag]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); TAG = sys.argv[1] if len(sys.argv) > 1 else ''
OUT = '/tmp/flick'; VD = f'/tmp/flick/t/vid_{TAG}' if TAG else None
if VD: shutil.rmtree(VD, ignore_errors=True)
FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
MON = """(() => { window.__fl = {cards:0, anim:0, claimNew:0, gridNew:0};
 new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if(!n.classList) return;
   if(n.classList.contains('card') || (n.querySelector && n.querySelector('.card'))) { if(n.closest && n.closest('#roomScreen,#overlay')) window.__fl.cards += n.classList.contains('card') ? 1 : n.querySelectorAll('.card').length; }
   if(n.classList.contains('ev2-claim') || (n.querySelector && n.querySelector('.ev2-claim'))) window.__fl.claimNew++;
   if(n.classList.contains('ev2-cgrid') || (n.querySelector && n.querySelector('.ev2-cgrid'))) window.__fl.gridNew++;
   if(n.classList.contains('ev2-scroll')) { window.__fl.scrollNew = (window.__fl.scrollNew || 0) + 1; window.__fl.lastScroll = n.innerHTML.replace(/_u\\d+/g, '_u'); } }))).observe(document.body, {childList:true, subtree:true});
 document.addEventListener('animationstart', e => { if(e.target.closest && e.target.closest('#roomScreen,#overlay')) window.__fl.anim++; }, true); })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        kw = dict(record_video_dir=VD, record_video_size={'width':1280,'height':720}) if VD else {}
        ctx = await b.new_context(viewport={'width':1280,'height':720}, **kw)
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            pg.on('console', lambda m: errs.append(name+' console: '+m.text[:200]) if m.type == 'error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+GAME); await pg.wait_for_timeout(4000)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',assassin:'host'}, party:['knight','mage','assassin'], mode:'solo', specs:{knight:'templar',mage:'druid',assassin:'thief'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        import time; tG = time.time()
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        async def both(js): await H.evaluate(js); await G.evaluate(js)
        async def idle(pg):
            for i in range(100):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        async def settle(ms=1200): await H.wait_for_timeout(ms); await idle(H); await idle(G)
        t = 'guild'
        await both(f"(()=>{{ S.biome='mountain'; S.biomeIdx=2; S.room=2; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp; h.gold=400;}}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='{t}'); S.phase='map'; S.mapOpts=['event']; S.post={{}}; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); }})()")
        await H.evaluate("dispatch({t:'room', type:'event'})"); await settle(2500)
        print('event', await H.evaluate("[S.phase, S.event&&S.event.type]"))
        for hid, pg in [('knight',H),('assassin',H),('mage',G)]:
            await pg.evaluate(f"dispatch({{t:'ev', op:'donate', h:'{hid}', amt:100}})"); await settle(600)
        await H.evaluate("dispatch({t:'ev', op:'leave', h:'knight'})"); await settle(500)
        await G.evaluate("dispatch({t:'ev', op:'leave', h:'mage'})"); await settle(3000)
        print('pend', await H.evaluate("JSON.stringify(Object.fromEntries(Object.entries(S.event.pend||{}).map(([k,v])=>[k,v.map(c=>c.kind)])))"))
        print('G title', await G.evaluate("(document.querySelector('.ev2-claim h2')||{}).textContent"))
        await G.evaluate(MON)
        # Zuschauer hovert eine Karte
        pos = await G.evaluate("(()=>{const e=document.querySelector('.ev2-claim .card'); if(!e) return null; const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()")
        if pos: await G.mouse.move(pos[0], pos[1])
        tA = time.time() - tG
        await G.wait_for_timeout(1200)
        hov0 = await G.evaluate("!!document.querySelector('.ev2-claim .card:hover')")
        await G.evaluate("window.__fl={cards:0,anim:0,claimNew:0,gridNew:0}; window.__h0=roomScreen.querySelector('.evx-ui .ev2-scroll').innerHTML.replace(/_u\\d+/g, '_u')")
        # Host pickt fuer beide Helden (Ritter, dann Assassine)
        for hid in ['knight', 'assassin']:
            await H.evaluate(f"dispatch({{t:'ev', op:'claim', h:'{hid}', i:0}})"); await G.wait_for_timeout(1500)
        if os.environ.get('DBG2'):
            a, b2 = await G.evaluate("[window.__h0, window.__fl.lastScroll || '']")
            import difflib; print('SCDIFF', [l[:200] for l in difflib.unified_diff(a.replace('>', '>\\n').split('\\n'), b2.replace('>', '>\\n').split('\\n'), lineterm='', n=0)][:14])
        fl = await G.evaluate("(()=>{ const f = {...window.__fl}; delete f.lastScroll; return f; })()"); hov1 = await G.evaluate("!!document.querySelector('.ev2-claim .card:hover')")
        print('MESSUNG', TAG, json.dumps(fl), 'hover vorher', hov0, 'nachher', hov1)
        check(fl['cards'] == 0 and fl['claimNew'] == 0 and fl['gridNew'] == 0, 'Kartenwahl beim Zuschauer bleibt stehen ' + json.dumps(fl))
        hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, 'stateHash nach Host-Wahl gleich')
        if TAG: await G.screenshot(path=f'{OUT}/{TAG}_guest.png')
        # Gast pickt selbst (Sperre/Funktion pruefen)
        d0 = await G.evaluate("S.heroes.mage.deck.length")
        await G.mouse.click(pos[0], pos[1]); await G.wait_for_timeout(100); await G.mouse.click(pos[0], pos[1]); await settle(2500)
        print('nach Gast-Klick', await H.evaluate("[S.phase, S.event&&S.event.type, JSON.stringify(S.event&&S.event.pend), S.heroes.mage.deck.length]"), await G.evaluate("S.heroes.mage.deck.length"))
        tB = time.time() - tG
        check(await G.evaluate("S.heroes.mage.deck.length") == d0 + 1 and await H.evaluate("S.heroes.mage.deck.length") == d0 + 1, 'Gast-Klick auf behaltene Karte nimmt sie (genau 1)'); print('VIDEO', round(tA,1), round(tB,1))
        hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, 'stateHash nach Gast-Wahl gleich')
        # Wegwahl
        js = "(()=>{ S.phase='map'; S.mapOpts=['normal','camp']; S.mapVote={}; S.event=null; hideAllScreens(); })()"
        await H.evaluate(js); await G.evaluate(js); await H.evaluate("postFlow()"); await G.evaluate("postFlow()"); await settle(3500)   # verzoegerte Deko-Animationen erst anlaufen lassen
        await G.evaluate("roomScreen.querySelectorAll('.door, .mt-deco').forEach(e => e._mark = 1)")
        await G.evaluate("window.__fl={cards:0,anim:0,claimNew:0,gridNew:0}; window.__an=[]; document.addEventListener('animationstart', e => { if(e.target.closest && e.target.closest('#roomScreen')) window.__an.push(e.animationName); }, true)")
        await H.evaluate("dispatch({t:'mvote', h:'knight', type:'camp'})"); await G.wait_for_timeout(1500)
        check(await G.evaluate("[...roomScreen.querySelectorAll('.door, .mt-deco')].every(e => e._mark)"), 'Wegwahl: Tueren/Deko beim Zuschauer bleiben dieselben Elemente')
        check(await G.evaluate("document.querySelectorAll('.door[data-t=camp] .vpip').length") == 1, 'Wegwahl: fremder Pip erscheint beim Zuschauer')
        dp = await G.evaluate("(()=>{const r=document.querySelector('.door[data-t=normal]').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]})()")
        await G.mouse.click(dp[0], dp[1]); await settle(1200)
        check(await H.evaluate("JSON.stringify(S.mapVote)") == await G.evaluate("JSON.stringify(S.mapVote)") and await H.evaluate("S.mapVote.g1") == 'normal', 'Wegwahl: Gast-Klick zaehlt ' + await H.evaluate("JSON.stringify(S.mapVote)"))
        check(await G.evaluate("[document.querySelector('.door[data-t=normal]').classList.contains('myvote'), document.querySelectorAll('.door[data-t=normal] .vpip').length, document.querySelectorAll('.door[data-t=camp] .vpip').length].join()") == 'true,1,1', 'Wegwahl: Pips/Markierung beim Gast richtig')
        hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, 'stateHash nach Wegwahl gleich')
        check(not errs, 'keine Fehler ' + str(errs[:5]))
        gv = await G.video.path() if VD else None
        await ctx.close(); await b.close()
        if gv: subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{max(0, tA - 1):.2f}','-t',f'{tB - tA + 1.5:.2f}','-i',gv,'-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p',f'{OUT}/{TAG}_zuschauer.mp4'])
        print('ERGEBNIS', 'FAIL' if FAIL else 'OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
