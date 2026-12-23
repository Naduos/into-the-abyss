"""Fallen am Boden (trapart.js) im echten Koop, der Gast spielt den Dieb: legen, ausloesen, Gegner stirbt mit liegender Falle, Wiedereinstieg mitten im Kampf. Bild und Stand muessen auf beiden Seiten stimmen.
usage: GAME=/tmp/x/g.html python3 tests/trap_coop_t.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
PARTY = {'mage': 'elemental', 'assassin': 'thief'}; WHO = 'gast'
SEE = "()=>[stateHash(), S.enemies.map(e=>(e.dead?'tot ':'')+(e.c3traps||[]).map(t=>t.k).sort().join('+')).join('|'), S.enemies.map(e=>(e.dead?'tot ':'')+[...(e.el?e.el.querySelectorAll('.c3traps.ta .c3trap:not(.gone)'):[])].map(x=>x.dataset.k).sort().join('+')).join('|'), S.enemies.map(e=>e.el?e.el.querySelectorAll('.c3trap,.c3trapb').length:0).join('|')]"
PREP = "([H,K,A])=>{ heroList().forEach(x=>{ x.hp=x.maxHp; x.energy=10; x.turnDone=false; }); S.enemies.forEach(e=>{ if(!e.dead){ e.hp=e.maxHp=600; e.block=0; e.status={}; if(A){ e.intent={dmg:4,atk:'normal',name:'Strike'}; e.intentDone=false; } } }); const h=S.heroes[H]; h.hand.length=0; K.forEach((k,i)=>h.hand.push({key:k,id:'f'+k+S.round+i,gems:[]})); heroList().concat(S.enemies).forEach(updateUnit); renderHand(); }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and errs.append(name + ': ' + m.text[:300]))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';"); await pg.route(__import__('re').compile(r'^(https?|wss?):'), lambda r: r.abort())
            await pg.goto('file://' + os.environ['GAME']); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=2")
        await H.evaluate("P=>dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P})", PARTY)
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=2"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click(f'.mphero button[data-h="{list(PARTY)[1]}"][data-s="g1"]'); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()"); A = H if WHO == 'host' else G
        assert await H.evaluate("S.phase==='hero'") and await G.evaluate("S.phase==='hero'"), 'kein Kampf'
        T = await H.evaluate("heroList().find(x=>x.spec==='thief').id"); M = await H.evaluate("heroList().find(x=>x.spec!=='thief').id"); bad = []; n = await H.evaluate("alive().length")
        async def ruhe(ms=900):
            for pg in (H, G):
                for _ in range(250):
                    if await pg.evaluate("!busy() && !NET.lateJoin && S.phase!=='enemy'"): break
                    await pg.wait_for_timeout(100)
            await H.wait_for_timeout(ms)
        async def prep(K, a=0):
            for pg in (H, G): await pg.evaluate(PREP, [T, K, a])
        async def lege(k, i): await G.evaluate("([H,k,i])=>{ const h=S.heroes[H], c=h.hand.find(c=>c.key===k); dispatch({t:'play', h:H, card:c.id, target:alive()[i].id}); }", [T, k, i]); await ruhe(1100)
        async def pruef(name, soll=None, bild=1):
            r = [await pg.evaluate(SEE) for pg in (H, G)]; ok = r[0][0] == r[1][0] and all(x[1] == x[2] for x in r) and (soll is None or all(soll(x) for x in r)); print(('ok   ' if ok else 'FAIL '), name, r[0][1:], '' if ok else r[1][1:] + [r[0][0] == r[1][0]]); ok or bad.append(name)
            if bild and os.environ.get('SHOTS'):
                for q, pg in (('host', H), ('gast', G)): await pg.screenshot(path=f"{os.environ['SHOTS']}/fallen_{name}_{q}.png")
        await prep(['c3_tripwire', 'c3_snarepurse', 'c3_decoychest', 'c3_springblade'], 1)
        await lege('c3_tripwire', 0); await lege('c3_snarepurse', 0); await lege('c3_springblade', min(1, n - 1)); await pruef('legen', lambda x: 'snare+tripwire' in x[1] or 'tripwire' in x[1])
        await H.evaluate("H=>dispatch({t:'end', h:H})", M); await G.evaluate("H=>dispatch({t:'end', h:H})", T); await H.wait_for_timeout(1500); await ruhe(1500); await pruef('ausloesen', lambda x: not x[1].replace('|', '').replace('tot ', '') and not x[3].replace('|', '').replace('0', ''))
        await prep(['c3_houseoftraps']); await lege('c3_houseoftraps', 0); await pruef('alle', lambda x: x[1].count('house') == n)
        for pg in (H, G): await pg.evaluate("H=>{ const e=alive()[0]; e.hp=1; updateUnit(e); const h=S.heroes[H]; h.energy=10; h.hand.length=0; h.hand.push({key:'arcanepulse',id:'kill',gems:[]}); renderHand(); }", M)
        await H.evaluate("H=>dispatch({t:'play', h:H, card:'kill', target:alive()[0].id})", M); await ruhe(2500); await pruef('gegner_stirbt', lambda x: x[1].count('house') == n - 1 and 'tot ' in x[2])
        await G.evaluate("()=>{ S.enemies.forEach(e=>{ e.c3traps=[]; }); heroList()[0].hp-=5; }"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(4000)
        for _ in range(100):
            if await G.evaluate("S.runActive && !NET.lateJoin && !busy()"): break
            await G.wait_for_timeout(200)
        await ruhe(1500); await pruef('wiedereinstieg', lambda x: x[1].count('house') == n - 1)
        print('Fehler', errs[:4]); print('trap_coop', 'ok' if not bad and not errs else 'FEHLER'); await b.close(); sys.exit(1 if bad or errs else 0)
asyncio.run(main())
