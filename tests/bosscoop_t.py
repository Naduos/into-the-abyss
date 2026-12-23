# Boss-Rework Koop-Determinismus: Host + Gast kaempfen gegen jeden Boss, stateHash nach jeder Runde vergleichen.
# usage: GAME=/tmp/x/g.html python3 tests/bosscoop_t.py [boss ...]
import re, asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open('/tmp/coop_desync.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
# Karten, die der Bot nicht ausspielen kann (z. B. nur auf einen anderen Helden), nach drei Versuchen in dieser Runde liegen lassen, sonst haengt er bis zum Ende fest
STEP = STEP.replace("const c=h.hand.find(c=>{", "const T=window.__tried=window.__tried||{}, tk=c=>S.round+'/'+h.id+'/'+c.id; const c=h.hand.find(c=>{ if((T[tk(c)]||0)>2) return false; ").replace("if(c) dispatch({t:'play'", "if(c) T[tk(c)]=(T[tk(c)]||0)+1; if(c) dispatch({t:'play'")
assert '__tried' in STEP
BOSSES = sys.argv[1:] or ['morrgan', 'malgrath', 'vaelor', 'khepri']
BIO = {'morrgan':'forest', 'malgrath':'night', 'vaelor':'mountain', 'khepri':'desert', 'gearheart':'citadel'}
PARTY = json.loads(os.environ.get('PARTY', '{"knight":"templar","mage":"elemental","brawler":"knockout"}'))   # Held -> Subklasse; der zweite Held geht an den Gast
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]+' @ '+(e.stack or '')[:900]))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
            await pg.goto('file://' + os.environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=6")
        await H.evaluate("P=>dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P})", PARTY)
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=6")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click(f'.mphero button[data-h="{list(PARTY)[1]}"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        async def both(js):
            await H.evaluate(js); await G.evaluate(js)
        async def idle():
            for pg in (H, G):
                for i in range(150):
                    if await pg.evaluate("!busy()"): break
                    await pg.wait_for_timeout(100)
        res = {}
        for boss in BOSSES:
            await both("(()=>{ S.biome='%s'; BIOMES[S.biome].boss='%s'; S.biomeIdx=0; S.room=8; S.biomeFor=null; S.phase='map'; S.mapVote={}; S.mapOpts=['boss']; S.enemies=[]; heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp;}); })()" % (BIO[boss], boss))
            await H.evaluate("dispatch({t:'room', type:'boss'})"); await H.wait_for_timeout(6000); await idle()
            for w in range(60):
                if await H.evaluate("(S.enemies||[]).some(e=>e.boss) && S.phase==='hero' && !busy()"): break
                await H.wait_for_timeout(500)
            assert await H.evaluate("(S.enemies||[]).some(e=>e.boss)"), 'kein Bosskampf gestartet'
            print('Start', await H.evaluate("(S.enemies||[]).map(e=>e.name+' '+e.hp).join(', ')+' Runde '+S.round+' Phase '+S.phase"), flush=True)
            diffs = 0; rounds = 0; last = None
            for k in range(160):
                ph = await H.evaluate("S.phase")
                if ph in ('post', 'map', 'lost', 'won', 'biome', 'deeper'): break
                await H.evaluate(STEP); await G.evaluate(STEP); await H.wait_for_timeout(250)
                if await H.evaluate("S.phase==='hero' && !busy()") and await G.evaluate("S.phase==='hero' && !busy()"):
                    r = await H.evaluate("S.round")
                    if r != last:
                        last = r; rounds += 1; await idle()
                        hs, gs = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
                        if hs != gs: diffs += 1
            res[boss] = {'rounds': rounds, 'diff': diffs, 'phase': await H.evaluate("S.phase"), 'bossHp': await H.evaluate("(S.enemies||[]).filter(e=>e.boss).map(e=>e.hp+'/'+e.maxHp+' ph'+e.phase).join(',')")}
            print(boss, res[boss], flush=True)
            await both("(()=>{ S.phase='map'; })()")
        print('ERRS', errs[:5]); print('ALL SAME' if all(v['diff'] == 0 for v in res.values()) else 'DESYNC'); await b.close()
asyncio.run(main())
