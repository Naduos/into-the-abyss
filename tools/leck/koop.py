import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/home/claude/dev/tests/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
# Leck-Messung im Koop: Host spielt per Bot, Gast sieht zu. Knoten, Hoerer und JS-Speicher beider Seiten je Raum. Aufruf: python3 tools/leck/koop.py <html> [sek=80]
import sys, time
H0 = os.path.dirname(os.path.abspath(__file__)); GAME = sys.argv[1]; SEK = int(sys.argv[2]) if len(sys.argv) > 2 else 80
JS = re.search(r'JS = r"""(.*?)"""', open(H0 + '/lauf.py').read(), re.S).group(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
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
            await pg.goto('file://'+os.path.abspath(GAME)); await pg.wait_for_timeout(1500)
            await pg.add_style_tag(content='#tipLayer,#tutLayer,#tutDlgBg{display:none!important}'); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',assassin:'host'}, party:['knight','mage','assassin'], mode:'solo', specs:{knight:'templar',mage:'druid',assassin:'thief'}})")
        for i in range(48):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.evaluate("closeMenu()")
        await H.add_script_tag(path=H0 + '/../sim_bot.js'); await H.evaluate(JS)
        await H.evaluate("""()=>{ OPT.speed=8; (async()=>{ for(;;){ await new Promise(r=>setTimeout(r,60)); if(LK.pause) continue; if(S.phase==='hero') for(const h of heroList()) if(!h.dead && h.hp < h.maxHp*.5) h.hp=h.hp; if(busy()||qRunning||Q.length) continue; try{ botDigest(); const a=botStep(0); if(a) botApply(a); }catch(e){ LK.err++; LK.last=String(e); } } })(); 0 }"""); await G.evaluate("OPT.speed=8")
        C = [await pg.context.new_cdp_session(pg) for pg in (H, G)]; t0 = time.time(); last = -9
        while time.time() - t0 < SEK:
            await H.wait_for_timeout(1500); r = await H.evaluate("S.room")
            if r == last and time.time() - t0 < SEK - 5: continue
            last = r; await H.evaluate("LK.pause=1"); await H.wait_for_timeout(3000); o = []
            for c in C:
                [await c.send('HeapProfiler.collectGarbage') for _ in range(3)]; await H.wait_for_timeout(250)
            for c in C:
                [await c.send('HeapProfiler.collectGarbage') for _ in range(3)]; d = await c.send('Memory.getDOMCounters'); o.append((d['nodes'], d['jsEventListeners'], round((await c.send('Runtime.getHeapUsage'))['usedSize'] / 1e6)))
            print(round(time.time() - t0), 's Raum', r, await H.evaluate("[S.phase,S.round]"), 'Host', o[0], 'Gast', o[1], 'gleich' if await H.evaluate("stateHash()") == await G.evaluate("stateHash()") else 'laeuft noch', flush=True); await H.evaluate("LK.pause=0")
        print('Fehler', [e for e in errs if 'ERR_FAILED' not in e and 'own art' not in e][:4], await H.evaluate("[LK.err, LK.last]")); await b.close()
asyncio.run(main())
