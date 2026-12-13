import asyncio, json, os, sys, subprocess, shutil, time
from playwright.async_api import async_playwright
HERE = '/home/claude/dev/tests'
SRC = open(os.path.join(HERE, 'coop_desync.py')).read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); TAG = sys.argv[1] if len(sys.argv) > 1 else ''
OUT = os.environ.get('OUT', '/tmp/waitflk'); VD = f'{OUT}/vid_{TAG}' if TAG else None
if VD: shutil.rmtree(VD, ignore_errors=True)
FAIL = []
# Regressionstest 13.12.: Koop-Wartefenster "Waiting… X is not done yet." (Nach-Kampf: Shop, Belohnung) darf bei fremden Aktionen
# nicht neu aufgebaut werden (gleiche Elemente, keine neu startenden Animationen), Text wechselt nur bei Bedarf, Fenster verschwindet,
# wenn alle fertig sind; stateHash Host = Gast. Aufruf: GAME=/pfad/kopie.html python3 tests/coop_wait_flicker.py [video-tag]
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
MON = """(() => { window.__wf = {h1:0, pil:0, anim:0, hide:0, t0: performance.now()};
 const ov = document.getElementById('overlay'), pn = document.getElementById('panel');
 pn.querySelectorAll('.tpl-pil, h1, .spinner').forEach(e => e._m = 1);
 // schon laufende Animationen merken: nur ein erneuter Start auf demselben Element zaehlt (Erststart einer Hintergrundseite nicht)
 document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if(t && t.closest && t.closest('#overlay') && a.currentTime > 0 && a.animationName) (t._as = t._as || {})[a.animationName] = 1; });
 if(!window.__wfObs){ window.__wfObs = 1;
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if(!n.matches) return;
    if(n.matches('h1')) window.__wf.h1++; if(n.matches('.tpl-pil')) window.__wf.pil++; }))).observe(pn, {childList:true, subtree:true});
  new MutationObserver(ms => ms.forEach(m => { if(m.oldValue && /\\bshow\\b/.test(m.oldValue) && !ov.classList.contains('show')) window.__wf.hide++; })).observe(ov, {attributes:true, attributeFilter:['class'], attributeOldValue:true});
  document.addEventListener('animationstart', e => { if(e.target.closest && e.target.closest('#overlay')){ const t = e.target, again = t._as && t._as[e.animationName]; (t._as = t._as || {})[e.animationName] = 1; if(!again) return; window.__wf.anim++; window.__wf.an = (window.__wf.an || '') + e.animationName + '|' + (e.target.getAttribute('class') || e.target.tagName) + '|' + Math.round(performance.now() - window.__wf.t0) + '|' + document.visibilityState + ' '; } }, true); } })()"""
STAT = "(() => { const ov = document.getElementById('overlay'), pn = document.getElementById('panel'); return {...window.__wf, show: ov.classList.contains('show'), wait: !!(ov.classList.contains('show') && /Waiting…/.test((pn.querySelector('h1')||{}).textContent||'')), same: [...pn.querySelectorAll('.tpl-pil, h1, .spinner')].every(e => e._m), txt: (pn.querySelector('p')||{}).textContent || ''}; })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        kw = dict(record_video_dir=VD, record_video_size={'width':1280,'height':720}) if VD else {}
        ctx = await b.new_context(viewport={'width':1280,'height':720}, **kw)
        pages = {}; errs = []
        async def send(o, m):
            try: await o.evaluate("m=>window.__recv(m)", m)
            except Exception: pass   # Seite schon geschlossen (Testende)
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            pg.on('console', lambda m: errs.append(name+' console: '+m.text[:200]) if m.type == 'error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(send(o, json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+GAME, timeout=120000); await pg.wait_for_timeout(4000)
            pages[name] = pg; return pg
        T0 = time.time(); H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',assassin:'host'}, party:['knight','mage','assassin'], mode:'solo', specs:{knight:'templar',mage:'druid',assassin:'thief'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ribi'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        async def both(js): await H.evaluate(js); await G.evaluate(js)
        async def idle(pg):
            for i in range(100):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        async def settle(ms=1200): await H.wait_for_timeout(ms); await idle(H); await idle(G)
        marks = []
        async def room(t):
            await both("(()=>{ S.biome='mountain'; S.biomeIdx=2; S.room=(S.room||2)+1; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{h.dead=false; h.hp=Math.max(1,h.maxHp-20); h.gold=400;}); S.phase='map'; S.mapOpts=['%s']; S.mapVote={}; S.post={}; S.event=null; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); })()" % t)
            await H.evaluate(f"dispatch({{t:'room', type:'{t}'}})"); await settle(2500)
        async def scenario(name, kind, W, A, wHeroes, aHero, acts):
            await room(kind)
            print(name, 'post', await H.evaluate("JSON.stringify(Object.fromEntries(Object.entries(S.post).map(([k,v])=>[k,v.kind])))"))
            for h in wHeroes:
                if kind == 'camp': await W.evaluate(f"dispatch({{t:'campdone', h:'{h}'}})"); await settle(400)
                await W.evaluate(f"dispatch({{t:'ready', h:'{h}'}})"); await settle(800)
            await settle(1500)
            s0 = await W.wait_for_timeout(3500); await W.evaluate("(MON)=>{ eval(MON); return 1; }", MON); st = await W.evaluate(STAT)
            print(name, 'wartend:', st['wait'], st['txt'])
            check(st['wait'] and 'Ribi' in st['txt'] or st['wait'] and 'Anna' in st['txt'], f'{name}: Wartefenster steht ({st["txt"]})')
            tA = time.time() - T0
            for js in acts:
                await A.evaluate(js); await A.wait_for_timeout(900)
            st = await W.evaluate(STAT)
            if TAG: await W.screenshot(path=f'{OUT}/{TAG}_{name}.png')
            print('MESSUNG', TAG, name, json.dumps({k: st[k] for k in ('h1','pil','anim','hide','same')}))
            check(st['h1'] == 0 and st['pil'] == 0 and st['hide'] == 0 and st['same'] and st['wait'], f'{name}: Wartefenster bleibt stehen ' + json.dumps(st))
            check(st['anim'] == 0, f'{name}: keine neu gestarteten Animationen ({st["anim"]})')
            await A.evaluate(f"dispatch({{t:'ready', h:'{aHero}'}})"); await settle(2500)
            marks.append((name, tA, time.time() - T0))
            st = await W.evaluate(STAT)
            check(not st['wait'], f'{name}: Wartefenster weg, wenn alle fertig ({await H.evaluate("S.phase")})')
            hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, f'{name}: stateHash gleich')
        # 1) Host wartet im Shop, Gast kauft Karte + Gem, setzt Gem ein
        await H.bring_to_front()
        await scenario('shop-host-wartet', 'shop', H, G, ['knight','assassin'], 'mage',
          ["dispatch({t:'buy', h:'mage', kind:'card', idx:0})", "dispatch({t:'buy', h:'mage', kind:'gem', idx:0})",
           "(()=>{ const h=S.heroes.mage, g=h.gems[h.gems.length-1], c=g && h.deck.find(c=>!canSocket(c,g)); if(c) dispatch({t:'socket', h:'mage', card:c.id, gem:g.id}); })()",
           "dispatch({t:'shopreroll', h:'mage'})"])
        # 2) Host wartet nach dem Kampf (Belohnung), Gast schaut Karten an und waehlt
        await room('normal')
        await both("(()=>{ S.enemies.forEach(e=>{ e.hp=0; e.dead=true; }); })()"); await H.evaluate("victory()"); await G.evaluate("victory()"); await settle(4000)
        print('reward post', await H.evaluate("JSON.stringify([S.phase, Object.fromEntries(Object.entries(S.post).map(([k,v])=>[k,v.kind]))])"), await H.evaluate("stateHash()") == await G.evaluate("stateHash()"))
        for hid in ['knight','assassin']:
            await H.evaluate(f"dispatch({{t:'pick', h:'{hid}', key:null}})"); await settle(500); await H.evaluate(f"dispatch({{t:'ready', h:'{hid}'}})"); await settle(800)
        await settle(1500); await H.wait_for_timeout(3500); await H.evaluate("(MON)=>{ eval(MON); }", MON); st = await H.evaluate(STAT); tA = time.time() - T0
        check(st['wait'], f'reward-host-wartet: Wartefenster steht ({st["txt"]})')
        for js in ["(()=>{ const c=document.querySelector('#roomScreen .card'); if(c) c.dispatchEvent(new MouseEvent('mouseover',{bubbles:true})); })()", "dispatch({t:'pick', h:'mage', key:(S.post.mage.cards||[])[0]||null})", "(()=>{ const g=S.post.mage.gem; })()"]:
            await G.evaluate(js); await G.wait_for_timeout(900)
        st = await H.evaluate(STAT); print('MESSUNG', TAG, 'reward-host-wartet', json.dumps({k: st[k] for k in ('h1','pil','anim','hide','same')}))
        check(st['h1'] == 0 and st['pil'] == 0 and st['hide'] == 0 and st['same'] and st['wait'] and st['anim'] == 0, 'reward-host-wartet: Wartefenster bleibt stehen ' + json.dumps(st))
        await G.evaluate("dispatch({t:'ready', h:'mage'})"); await settle(2500); marks.append(('reward', tA, time.time() - T0))
        check(not (await H.evaluate(STAT))['wait'], 'reward-host-wartet: Fenster weg, wenn alle fertig')
        hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, 'reward: stateHash gleich')
        # 3) Umgekehrt: Gast wartet im Shop, Host kauft mit beiden Helden; Text wechselt; weg, wenn alle fertig
        await G.bring_to_front()
        await room('shop')
        await G.evaluate("dispatch({t:'ready', h:'mage'})"); await settle(2000)
        await G.wait_for_timeout(3500); await G.evaluate("(MON)=>{ eval(MON); }", MON); st = await G.evaluate(STAT); t1 = st['txt']
        check(st['wait'] and 'Anna' in t1, f'gast-wartet: Fenster steht ({t1})')
        for js in ["dispatch({t:'buy', h:'knight', kind:'card', idx:0})", "dispatch({t:'buy', h:'knight', kind:'gem', idx:0})", "dispatch({t:'ready', h:'knight'})", "dispatch({t:'buy', h:'assassin', kind:'card', idx:1})"]:
            await H.evaluate(js); await H.wait_for_timeout(900)
        st = await G.evaluate(STAT); print('MESSUNG', TAG, 'shop-gast-wartet', json.dumps({k: st[k] for k in ('h1','pil','anim','hide','same')}))
        check(st['h1'] == 0 and st['pil'] == 0 and st['hide'] == 0 and st['same'] and st['wait'] and st['anim'] == 0, 'gast-wartet: Wartefenster bleibt stehen ' + json.dumps(st))
        # Textwechsel (nur Anzeige): Namensliste lokal umstellen, postFlow neu -> gleicher Rahmen, neuer Text
        await G.evaluate("(()=>{ window.__wn = waitNames; waitNames = ids => { waitN = 2; return 'Anna and Cleo'; }; postFlow(); })()"); await G.wait_for_timeout(300)
        st = await G.evaluate(STAT); await G.evaluate("waitNames = window.__wn; postFlow()")
        check(st['txt'] == 'Anna and Cleo are not done yet.' and st['same'] and st['h1'] == 0, f'gast-wartet: Text aktualisiert ohne Neuaufbau ({t1!r} -> {st["txt"]!r})')
        check((await G.evaluate(STAT))['txt'] == t1, 'gast-wartet: Text zurueck')
        await H.evaluate("dispatch({t:'ready', h:'assassin'})"); await settle(2500)
        st = await G.evaluate(STAT); check(not st['wait'], 'gast-wartet: Fenster weg, wenn alle fertig')
        hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, 'gast-wartet: stateHash gleich')
        check(not errs, 'keine Fehler ' + str(errs[:5]))
        hv = await H.video.path() if VD else None
        await ctx.close(); await b.close()
        if hv:
            n, a, e = marks[0]; subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{max(0,a-1):.2f}','-t',f'{e-a+0.5:.2f}','-i',hv,'-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p',f'{OUT}/{TAG}_wartender.mp4'])
        print('ERGEBNIS', 'FAIL' if FAIL else 'OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
