import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/home/claude/dev/tests/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
OUT='/tmp/oasis_t'  # Regressionstest 30.12.: nach einem Gleichstand muessen die Knoepfe der naechsten Abstimmung wieder klickbar sein; os.makedirs(OUT, exist_ok=True)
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
            await pg.goto('file://'+__import__('os').environ.get('GAME','/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
            await pg.add_style_tag(content='#tipLayer,#tutLayer,#tutDlgBg{display:none!important}'); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',assassin:'host'}, party:['knight','mage','assassin'], mode:'solo', specs:{knight:'templar',mage:'druid',assassin:'thief'}})")
        for i in range(48):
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
        async def go(t, biome, extra=''):
            await both(f"(()=>{{ S.biome='{biome}'; S.biomeIdx=2; S.room=2; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp; h.gold=400; if(!h.gems.length) h.gems.push({{id:9000+h.id.length, type:'ruby', tier:2, fleeting:false}});}}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='{t}'); S.phase='map'; S.mapOpts=['event']; S.post={{}}; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); {extra} }})()")
            await H.evaluate("dispatch({t:'room', type:'event'})"); await settle(2000)
        async def dH(a): await H.evaluate(f"dispatch({json.dumps(a)})"); await settle(500)
        async def dG(a): await G.evaluate(f"dispatch({json.dumps(a)})"); await settle(500)
        async def vote(vh, vg):
            await dH({'t':'ev','op':'vote','h':'knight','v':vh}); await dG({'t':'ev','op':'vote','h':'mage','v':vg})
        async def claims():
            for k in range(10):
                q = await H.evaluate("(()=>{ for(const id of S.party){ const q=S.event&&S.event.pend&&S.event.pend[id]; if(q&&q.length) return [id,q[0].kind,(S.heroes[id].deck.find(c=>canUpgrade(c))||{}).id,(S.heroes[id].deck.find(c=>!c.foil)||{}).id]; } return null; })()")
                if not q: return
                i,k2,up,nf = q; a={'cards':{'i':0},'forage':{'i':-2},'upgrade':{'card':up if up is not None else -1},'foil':{'card':nf}}.get(k2,{'card':-1})
                pg = G if i=='mage' else H
                await pg.evaluate(f"dispatch({json.dumps({'t':'ev','op':'claim','h':i,**a})})"); await settle(500)
        async def leave():
            await dH({'t':'ev','op':'leave','h':'knight'}); await dG({'t':'ev','op':'leave','h':'mage'})
        async def hash(tag):
            hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()")
            print(tag, 'SAME' if hs==gs else 'DIFF', await H.evaluate("[S.phase,S.event&&S.event.type]"), await G.evaluate("[S.phase,S.event&&S.event.type]"))
        async def cnt(pg):
            return await pg.evaluate("(()=>{const g=document.querySelector('#roomScreen .ev2-cgrid'); return g?[g.dataset.h, g.querySelectorAll('.card').length, (S.event.pend[g.dataset.h]||[])[0]&&S.event.pend[g.dataset.h][0].keys.join(',')]:null})()")
        await go('oasis','desert')
        fails = []
        async def frei(pg): return await pg.evaluate("[...document.querySelectorAll('#roomScreen [data-v]')].map(b=>getComputedStyle(b).pointerEvents)")
        for stunde, (vh, vg) in enumerate([('rest','pray'), ('pray','rest'), ('rest','scout')]):   # pray geht nur einmal
            await H.wait_for_timeout(700); h0 = await H.evaluate("S.event.hour"); await vote(vh, vg)
            for i in range(48):
                await claims()
                if await H.evaluate("S.event.hour") > h0 or await H.evaluate("!!document.querySelector('#roomScreen [data-v=linger]')"): break
                await H.wait_for_timeout(250)
            else: fails.append(f'Stunde {stunde+1} geht nicht weiter')
            await settle(900)
            for pg in (H, G):   # Klicksperre waehrend der Animation abwarten
                for i in range(60):
                    if await pg.evaluate("EVLK.tryRelease(), EVLK.state()==='idle' && !busy() && !qRunning"): break
                    await pg.wait_for_timeout(100)
            for n, pg in (('H', H), ('G', G)):
                w = await frei(pg); z = await pg.evaluate("[S.event.hour, S.event.stage, !!document.querySelector('#roomScreen .ev2-tieing')]"); print(stunde+1, n, z, w)
                if not w or 'none' in w: fails.append(f'Stunde {stunde+1} {n} gesperrt')
        # letzte Wahl mit echter Maus
        for pg in (H, G):
            t = await pg.evaluate("[...document.querySelectorAll('#roomScreen [data-v]')].map(b=>{const r=b.getBoundingClientRect();return [b.dataset.v,r.x+r.width/2,r.y+r.height/2]})"); print(t)
            q = [x for x in t if x[0] == 'leave'] or t[-1:]
            print('unter der Maus', await pg.evaluate(f"(document.elementFromPoint({q[0][1]},{q[0][2]})||{{}}).outerHTML.slice(0,160)")); await pg.screenshot(path=f"{OUT}/letzte_{'H' if pg is H else 'G'}.png"); await pg.mouse.click(q[0][1], q[0][2]); await pg.wait_for_timeout(900)
        
        for i in range(16):
            if await H.evaluate("S.phase!=='event'"): break
            await H.wait_for_timeout(250)
        print('Stimmen', await H.evaluate("[S.event&&S.event.votes, S.event&&S.event.result, (document.querySelector('#roomScreen .evx-ui')||{}).innerText]"))
        a = await H.evaluate("[S.phase, S.event&&S.event.stage]"); print('nach Move on', a, await H.evaluate("stateHash()") == await G.evaluate("stateHash()"))
        if a[0] == 'event' and a[1] != 'done': fails.append('Move on ohne Wirkung')
        print('FAIL' if fails else 'OK', fails, errs[:3])
        await b.close()
import sys
TAG=sys.argv[1] if len(sys.argv)>1 else '/tmp/oasis_t/run'
asyncio.run(main())
