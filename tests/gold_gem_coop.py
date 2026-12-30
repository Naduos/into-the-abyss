import asyncio, json, os, re
from playwright.async_api import async_playwright
SRC = open('/home/claude/dev/tests/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
OUT='/tmp/oasis_t'  # Regressionstest 31.12.: Gold vom Mitspieler gilt im offenen Edelstein-Bildschirm sofort (Koop, beide Richtungen); os.makedirs(OUT, exist_ok=True)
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
        PREP = """(()=>{ for(const e of S.enemies) e.dead=true; S.enemies=[]; S.phase='post'; S.biomeFor=null; for(const h of heroList()){ h.gold=h.id==='mage'||h.id==='knight'?20:300; for(let i=0;i<4;i++) h.deck.push({...newCard(h.deck[0].key), id:7000+i+h.id.length*10}); h.gems=[{id:9000+h.id.length,type:'poison',tier:1}]; S.post[h.id]={kind:'reward',gold:0,cards:[],foils:[],gem:null,glory:null,bonus:[],picked:true,gemsDone:false,removed:false,ready:false}; } S.postPick=null; postFlow(); gsMode='remove'; renderGemScreen(); })()"""
        T = "(()=>[$('#gemScreen').classList.contains('show'), gsHero, gsHero&&S.heroes[gsHero].gold, ($('#gemScreen').innerText.match(/has only[^\\n]*gold|for \\d+ gold/i)||[''])[0]])()"
        await H.evaluate(PREP); await G.evaluate(PREP); await H.wait_for_timeout(900); fails = []
        a = await H.evaluate(T), await G.evaluate(T); print('vorher ', *a)
        await H.evaluate("S.heroes.assassin.gold=300; 0"); await G.evaluate("S.heroes.assassin.gold=300; 0")
        await H.evaluate("dispatch({t:'sendgold',h:'assassin',to:'mage',n:140})"); await H.wait_for_timeout(1500); g = await G.evaluate(T); print('Gast   ', g)
        await H.evaluate("dispatch({t:'sendgold',h:'assassin',to:'knight',n:140})"); await H.wait_for_timeout(1500); h = await H.evaluate(T); print('Host   ', h)
        for n, x in (('Gast', g), ('Host', h)):
            if not x[0] or 'only' in x[3]: fails.append(n + ' zeigt altes Gold')
        print('FAIL' if fails else 'OK', fails, [e for e in errs if 'ERR_FAILED' not in e and 'own art' not in e][:3]); await b.close()
asyncio.run(main())
