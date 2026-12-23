"""Eis (frostice.js) und Verbindungen (linkart.js) im echten Koop: Einfrieren, Kette, Auftauen, Marionettenseile, Curtain Call, je mit Wiedereinstieg mitten im Kampf. Stand und Bild muessen auf Host und Gast gleich sein.
usage: GAME=/tmp/x/g.html [SHOTS=ordner] python3 tests/frost_links_coop_t.py"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
PARTY = {'knight': 'templar', 'mage': 'elemental'}
# [Hash, Eis laut Stand, Eis im Bild, Verbindungen laut Stand, Verbindungen im Bild]
SEE = """()=>{ const U=[...S.enemies,...heroList()], G=Object.values(S.c3pcg||{}), m=S.enemies.find(e=>e.elk==='marionettist'&&!e.dead), H=heroList().filter(h=>!h.dead&&m&&h.status.strings);
  return [stateHash(), U.filter(u=>u.frozen&&!u.dead).map(u=>u.id).join(), U.filter(u=>u.el&&u.el.querySelector('.sprite .frz-f')&&u.el.querySelector('.sprite .frz-b')).map(u=>u.id).join(),
  'iron'+G.reduce((s,g)=>s+g.ids.length-1,0)+' wrap'+G.reduce((s,g)=>s+g.ids.length,0)+' cord'+H.map(h=>h.id+h.status.strings).join()+' fan'+H.reduce((s,h)=>s+h.status.strings,0),
  (()=>{ const L=[...LINKART.LK.items.values()], c=k=>L.filter(x=>x.kind===k&&x.ea.isConnected); return 'iron'+c('iron').length+' wrap'+LINKART.LK.wraps.size+' cord'+c('cord').map(x=>x.b.id+x.k).join()+' fan'+c('fan').length; })()]; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pages = {}; errs = []; bad = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';"); await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
            await pg.goto('file://' + os.environ['GAME']); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=2")
        await H.evaluate("P=>dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P})", PARTY)
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=2"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]'); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()")
        async def both(js, a=None):
            for pg in (H, G): await pg.evaluate(js, a)
        async def ruhe(ms=900):
            for pg in (H, G):
                for _ in range(300):
                    if await pg.evaluate("!busy() && !NET.lateJoin && S.phase!=='enemy'"): break
                    await pg.wait_for_timeout(100)
            await H.wait_for_timeout(ms)
        async def bild(name):
            if os.environ.get('SHOTS'):
                for q, pg in (('host', H), ('gast', G)): await pg.bring_to_front(); await pg.screenshot(path=f"{os.environ['SHOTS']}/{name}_{q}.png")
        async def pruef(name, soll=None):
            for pg in (G, H): await pg.bring_to_front(); await pg.wait_for_timeout(700)      # im Hintergrund steht requestAnimationFrame
            r = [await pg.evaluate(SEE) for pg in (H, G)]; ok = r[0] == r[1] and all(x[1] == x[2] and x[3] == x[4] for x in r) and (soll is None or soll(r[0]))
            print('ok   ' if ok else 'FAIL ', name, r[0][1:], '' if ok else r[1][1:] + [r[0][0] == r[1][0]], flush=True); ok or bad.append(name); await bild(name)
        async def neu():
            await G.evaluate("()=>{ S.enemies.forEach(e=>{ e.frozen=false; }); S.c3pcg=null; heroList().forEach(h=>{ h.status={}; h.hp-=3; }); }"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(4000)
            for _ in range(100):
                if await G.evaluate("S.runActive && !NET.lateJoin && !busy()"): break
                await G.wait_for_timeout(200)
            await ruhe(1500)
        async def ende():
            await H.evaluate("dispatch({t:'end', h:'knight'})"); await G.evaluate("dispatch({t:'end', h:'mage'})"); await H.wait_for_timeout(1500)
        # --- Eis und Kette
        await both("()=>{ heroList().forEach(h=>{ h.hp=h.maxHp; h.energy=10; }); alive().forEach(e=>{ e.hp=e.maxHp=600; e.block=0; e.status={ice:3}; }); c3MakeChain(alive(),50); const h=S.heroes.mage; h.hand.length=0; ['crystalprison','crystalprison'].forEach((k,i)=>h.hand.push({key:k,id:'fz'+i,gems:[]})); renderHand(); }")
        n = await H.evaluate("alive().length"); await pruef('kette', lambda x: f'iron{n-1} wrap{n}' in x[4])
        for i in range(2):
            await G.evaluate("i=>{ const e=alive().find(e=>!e.frozen)||alive()[0]; dispatch({t:'play', h:'mage', card:'fz'+i, target:e.id}); }", i); await ruhe(1100)
        await pruef('eingefroren', lambda x: x[1] != ''); await neu(); await pruef('eis_neubeitritt', lambda x: x[1] != '' and 'wrap%d' % n in x[4])
        await ende(); await ruhe(1500); await pruef('aufgetaut', lambda x: x[1] == '')
        await both("()=>{ alive().slice(1).forEach(e=>{ e.hp=1; }); const h=S.heroes.knight; h.energy=10; h.hand.length=0; h.hand.push({key:'smite',id:'k1',gems:[]}); renderHand(); }")
        await H.evaluate("()=>dispatch({t:'play', h:'knight', card:'k1', target:alive()[0].id})"); await ruhe(2500); await pruef('kette_tod', lambda x: 'iron0 wrap0' in x[4])
        # --- Marionettist
        await both("()=>{ S.biome='citadel'; S.biomeIdx=0; S.room=5; S.biomeFor=null; S.affix=null; S.phase='map'; S.mapVote={}; S.mapOpts=['elite']; S.eliteBag=['marionettist']; S.c3pcg=null; S.enemies=[]; heroList().forEach(h=>{ h.dead=false; h.maxHp=h.hp=200; h.status={}; }); }")
        await H.evaluate("dispatch({t:'room', type:'elite'})"); await H.wait_for_timeout(5000)
        for _ in range(60):
            if await H.evaluate("S.phase==='hero' && !busy() && S.enemies.some(e=>e.elk==='marionettist')"): break
            await H.wait_for_timeout(500)
        await ruhe(1000); assert await H.evaluate("S.enemies.some(e=>e.elk==='marionettist')"), 'kein Marionettist'
        cc = 0
        for r in range(6):
            nm = await H.evaluate("S.enemies.find(e=>e.elk==='marionettist').intent.elx"); await ende(); mitte = 0
            if nm == 'curtain':
                for _ in range(120):
                    t = [await pg.evaluate("[...LINKART.LK.items.values()].filter(x=>x.kind==='cord'&&x.taut).length") for pg in (H, G)]
                    mitte = max(mitte, min(t[0], 9) + 10 * min(t[1], 9))
                    if t[0] and t[1] and mitte: await bild('curtain'); break
                    await H.wait_for_timeout(60)
                cc += 1; print('Curtain Call: straffe Seile Host', mitte % 10, 'Gast', mitte // 10)
            await ruhe(1200); await pruef(f'seile_r{r+1}_{nm}')
            if r == 1: await neu(); await pruef('seile_neubeitritt', lambda x: 'cord' in x[4] and 'fan0' not in x[4])
            if cc: break
        if not cc: bad.append('kein Curtain Call')
        print('Fehler', errs[:4]); print('frost_links_coop', 'ok' if not bad and not errs else 'FEHLER', bad); await b.close(); sys.exit(1 if bad or errs else 0)
asyncio.run(main())
