import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/home/claude/dev/tests/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
OUT='/tmp/oasis_t'  # Regressionstest 31.12.: Mirage Djinn mit Cover (angezeigter = echter Schaden, Spielstaende gleich) und Bulwark-Gem nur fuer den Empfaenger, Host und Gast; os.makedirs(OUT, exist_ok=True)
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
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',ranger:'host'}, party:['knight','mage','ranger'], mode:'solo', specs:{knight:'templar',mage:'druid',ranger:'deadeye'}})")
        for i in range(48):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        fails = []; P = (('Host', H), ('Gast', G))
        async def both(js):
            r = [await q.evaluate(js) for _, q in P]; return r
        async def ruhe():
            for _ in range(400):
                if all([await q.evaluate("S.phase==='hero'&&!busy()&&!qRunning&&!Q.length&&!document.querySelector('#banner.show')") for _, q in P]): break
                await H.wait_for_timeout(100)
            await H.wait_for_timeout(400)
        def pr(ok, n, *w):
            print('OK  ' if ok else 'FAIL', n, *w, flush=True); ok or fails.append(n)
        await ruhe(); h = await both("stateHash()"); pr(h[0] == h[1], 'Start gleich')
        await asyncio.gather(*[q.evaluate("(async()=>{ OPT.tips=0; S.biome='desert'; setBiomeBg('desert'); S.room=26; S.eliteBag=['miragedjinn']; S.phase='map'; await startFight('elite'); })()") for _, q in P]); await ruhe()
        h = await both("stateHash()"); pr(h[0] == h[1], 'Kampf gleich', (await both("S.enemies.map(e=>e.elk+(e.mirage?'~':'')).join()"))[0])
        for r in range(4):
            await both("""(()=>{ for(const h of heroList()){ h.maxHp=600; h.hp=600; h.block=0; h.energy=10; } const k=S.heroes.ranger, mk=(key,g)=>{ const c=newCard(key); c.id='t'+S.round+key; c.gems=g; k.hand.push(c); }; mk('de_overwatch',[]); mk('de_spottercall',[{id:'g'+S.round,type:'bulwarkgem',tier:3}]); updateUnit(k); })()""")
            await H.evaluate("dispatch({t:'play',h:'ranger',card:'t'+S.round+'de_overwatch',target:'knight'})"); await ruhe()
            await H.evaluate("dispatch({t:'play',h:'ranger',card:'t'+S.round+'de_spottercall',target:'mage'})"); await ruhe()
            w = await both("['ranger','mage','knight'].map(i=>(S.heroes[i].status.gmBwk||0)).join()"); pr(w == ['0,40,0'] * 2, f'Runde {r+1} Bulwark nur Mage', w)
            sv = await both("[...cvSim()].filter(([e])=>e.elk==='miragedjinn').map(([e,q])=>[q.cover&&q.cover.dmg,q.dead].join()).join('|')"); pr(len(set(sv[0].split('|'))) == 1 and sv[0] == sv[1], f'Runde {r+1} Cover-Vorschau alle Djinns gleich', sv[0])
            await both("(()=>{ for(const h of heroList()){ h.block=0; } })()")
            inc = await both("heroList().map(h=>incomingFor(h))"); hp0 = (await both("heroList().map(h=>h.hp)"))[0]; act = (await both("S.enemies.filter(e=>!e.dead).map(e=>(e.mirage?'~':'')+(e.intent&&e.intent.name)).join()"))[0]
            await H.evaluate("(()=>{ window.__v={}; const _d=dealDamage; if(!window.__dd){ window.__dd=1; dealDamage=function(t,n){ const a=t.hp+(t.block||0); const q=_d.apply(this,arguments); if(!PREVIEW&&t.hero&&!S.dotTick) window.__v[t.id]=(window.__v[t.id]||0)+a-(t.hp+(t.block||0)); return q; }; } })()")
            for i, q in (('knight', H), ('ranger', H), ('mage', G)): await q.evaluate(f"dispatch({{t:'end',h:'{i}'}})")
            await H.wait_for_timeout(1500); await ruhe(); v = await H.evaluate("heroList().map(h=>window.__v[h.id]||0)")
            pr(inc[0] == inc[1] and v == inc[0], f'Runde {r+1} Schaden', 'angezeigt', inc[0], 'erhalten', v, act)
            h = await both("stateHash()"); pr(h[0] == h[1], f'Runde {r+1} Spielstand gleich')
        print('ERGEBNIS', 'FAIL' if fails else 'alles ok', fails, [e for e in errs if 'ERR_FAILED' not in e and 'own art' not in e][:3]); await b.close()
asyncio.run(main())
