"""22.12.: Rundgang durch alle Events im echten Spiel: Startbild, jede Option einmal anklicken, Bild nach dem Klick, keine Seitenfehler,
keine leeren oder kaputten Bilder ("undefined"/"NaN" im SVG). Aufruf: GAME=kopie.html OUT=ordner PART=i/n python3 tests/evart_walk_t.py"""
import asyncio, json, os
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); OUT = os.environ.get('OUT', '/tmp/evwalk'); os.makedirs(OUT, exist_ok=True)
PI, PN = map(int, os.environ.get('PART', '0/1').split('/')); FAIL = []
SEL = "#room .ev2-obj, #room .ev2-vbtn, #room .ev2-hbtn, #room .ev-opt, #room .evx-opt, #room .cit-opt, #room .gdon, #room button"
def setev(t, bi):
    return "(()=>{ S.biome='%s'; S.biomeIdx=2; S.room=12; S.biomeFor=null; S.sinceElite=0; (S.enemies||[]).forEach(e=>e.dead=true); hideAllScreens(); heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp; h.gold=400;}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='%s'); S.event=null; S.post={}; S.phase='map'; S.mapOpts=['event']; dispatch({t:'room', type:'event'}); })()" % (bi, t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []
        async def fresh():
            ctx = await b.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true})); }catch(e){}")
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
            await pg.evaluate("OPT.speed=6; dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host'}, party:['knight','mage'], mode:'solo', specs:{knight:'gladiator',mage:'elemental'}})")
            await pg.wait_for_timeout(1500); return ctx, pg
        async def idle(pg, n=80):
            for _ in range(n):
                if await pg.evaluate("!busy()"): return True
                await pg.wait_for_timeout(100)
        ctx, pg = await fresh()
        L = await pg.evaluate("[...EVENT_TYPES.filter(t=>t!=='campfire').map(t=>[t, t==='buddy'?'citadel':'forest']), ...Object.entries(BIOME_EVENTS).flatMap(([b,l])=>l.map(t=>[t,b]))]")
        ONLY = os.environ.get('ONLY'); L = [x for i, x in enumerate(L) if (x[0] in ONLY.split(',') if ONLY else i % PN == PI)]
        dirty = False
        for t, bi in L:
            k = 0; n = 1
            while k < min(n, 6):
                e0 = len(errs)
                
                if dirty: await ctx.close(); ctx, pg = await fresh(); dirty = False
                await pg.evaluate(setev(t, bi)); await pg.wait_for_timeout(1800); await idle(pg)
                st = await pg.evaluate("""s=>{ const R=roomScreen; const bad=[...R.querySelectorAll('svg')].filter(v=>/undefined|NaN/.test(v.outerHTML)).length; const v=[...R.querySelectorAll(s)].filter(x=>!x.disabled&&x.getBoundingClientRect().width>20); window.__o=v; const g=R.querySelector('.evx-bg svg, .ev2-bg svg, svg'); return [S.event&&S.event.type, v.map(x=>(x.textContent||'').trim().slice(0,24)), bad, g?g.outerHTML.length:0]; }""", SEL.replace('#room ', ''))
                if st[0] != t: FAIL.append(f'{t}: Event nicht offen ({st[0]})'); print('FAIL', t, st); break
                n = len(st[1])
                if k == 0: await pg.screenshot(path=f'{OUT}/{t}_0.png'); print(t, bi, st[1:])
                if st[2]: FAIL.append(f'{t}: {st[2]} kaputte SVG')
                if st[3] < 2000: FAIL.append(f'{t}: Szenenbild fehlt ({st[3]})')
                if k < n:
                    await pg.evaluate("k=>__o[k].click()", k); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/{t}_{k+1}a.png')
                    await pg.wait_for_timeout(2500); ok = await idle(pg); await pg.screenshot(path=f'{OUT}/{t}_{k+1}b.png')
                    s2 = await pg.evaluate("[S.phase, S.event&&S.event.stage, [...document.querySelectorAll('svg')].filter(v=>/undefined|NaN/.test(v.outerHTML)).length]")
                    print('   ', k, st[1][k], '->', s2, '' if ok else 'BUSY')
                    dirty = not ok or s2[0] not in ('event', 'map', 'post')
                    if s2[2]: FAIL.append(f'{t}/{k}: kaputte SVG nach der Wahl')
                    if not ok: FAIL.append(f'{t}/{k}: haengt')
                if len(errs) > e0: FAIL.append(f'{t}/{k}: Seitenfehler {errs[e0:][:2]}')
                k += 1
        await b.close()
    print('FAIL' if FAIL else 'ALL OK', *FAIL, sep='\n'); raise SystemExit(1 if FAIL else 0)
asyncio.run(main())
