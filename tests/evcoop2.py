import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/tmp/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
OUT='/tmp/evc2'; os.makedirs(OUT, exist_ok=True)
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
        # Oasis: Gleichstand -> Host entscheidet
        await go('oasis','desert'); await show('oasis1'); await vote('rest','scout'); await hash('oasis tie'); print('  scout?', await H.evaluate("[S.event.log, S.scoutLeft]"))
        await vote('forage','forage'); await claims(); await show('oasis2'); await vote('leave','leave'); await hash('oasis end')
        # Djinn
        await go('djinn','desert', "")
        await both("S.event.offer=['riches','power','more','knowledge','protection']")
        await vote('power','power'); await claims(); await vote('knowledge','knowledge'); await claims(); await show('djinn'); await vote('stop','stop'); await hash('djinn')
        # Quicksand
        await go('quicksand','desert'); s = await H.evaluate("S.event.sinker"); await show('qs1')
        for hid in ['knight','mage','assassin']:
            if hid==s: continue
            pg = G if hid=='mage' else H
            await pg.evaluate(f"dispatch({{t:'ev',op:'pick',h:'{hid}',v:'rope'}})"); await settle(500)
        await hash('quicksand')
        # Manor
        await go('manor','night'); await vote('door0','door0'); await show('manor'); await hash('manor1')
        if await H.evaluate("S.phase==='event'"): await vote('leave','leave')
        await hash('manor end')
        # Ferry: Gast zahlt für den Knight
        await go('ferry','night'); await dG({'t':'ev','op':'coin','h':'mage','tgt':'knight','coin':'gold'}); await show('ferry'); await leave(); await hash('ferry')
        # Embrace (Gast)
        await go('embrace','night'); await show('embrace'); await dG({'t':'ev','op':'drink','h':'mage','v':'taste'}); await hash('embrace')
        # Caravan rob
        await go('caravan','desert'); await vote('rob','pass'); await hash('caravan tie')
        # Hunt / Stag / Spring / Altar / Bargain
        await go('spring','forest'); await show('spring')
        for hid,v in [('knight','well'),('mage','heart'),('assassin','heart')]:
            pg = G if hid=='mage' else H; await pg.evaluate(f"dispatch({{t:'ev',op:'pick',h:'{hid}',v:'{v}'}})"); await settle(400)
        await hash('spring')
        await go('altar','forest')
        for hid,v in [('knight','c1'),('mage','none'),('assassin','none')]:
            pg = G if hid=='mage' else H; await pg.evaluate(f"dispatch({{t:'ev',op:'pick',h:'{hid}',v:'{v}'}})"); await settle(400)
        await hash('altar')
        await go('stag','forest'); await vote('trophy','trophy'); await hash('stag')
        await go('guild','mountain'); await dH({'t':'ev','op':'donate','h':'knight','amt':100}); await dG({'t':'ev','op':'donate','h':'mage','amt':50}); await show('guild'); await leave(); await claims(); await hash('guild')
        await go('armory','mountain'); await show('armory')
        await dG({'t':'ev','op':'take','h':'mage','i':0}); await dH({'t':'ev','op':'take','h':'knight','i':1}); await dH({'t':'ev','op':'take','h':'assassin','i':2}); await claims(); await hash('armory')
        await go('mine','mountain'); await vote('dig','dig'); await show('mine'); await vote('take','take'); await hash('mine')
        await go('avalanche','mountain'); await vote('dig','long'); await hash('avalanche tie')
        print('ERRS', errs[:10])
        await b.close()
asyncio.run(main())
