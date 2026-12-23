"""Black Market Deal im Koop: Kauffenster erst nach dem Hauptmoment (nur beim Besitzer), kaufen, nichts kaufen und Zugende waehrend der Wartezeit; stateHash gleich.
usage: GAME=/tmp/x/g.html python3 tests/blackmarket_coop_t.py thief assassin [host|gast]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
SPEC, HERO = sys.argv[1:3]; WHO = sys.argv[3] if len(sys.argv) > 3 else 'host'; O = 'mage' if HERO != 'mage' else 'knight'; PARTY = {HERO: SPEC, O: 'elemental' if O == 'mage' else 'templar'} if WHO == 'host' else {O: 'elemental' if O == 'mage' else 'templar', HERO: SPEC}
WATCH = "()=>{ window.__see=0; const t=()=>{ if(document.querySelector('.ca-l,.ca-in')) window.__see=1; requestAnimationFrame(t); }; t(); }"
SET = "([k,i,H])=>{ heroList().forEach(x=>{ x.hp=Math.round(x.maxHp*.7); x.block=0; x.energy=8; x.turnDone=false; for(const s in x.status) delete x.status[s]; }); const h=heroList().find(x=>x.id===H); h.status.thorns=6; h.block=12; h.gold=90; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); h.hand.length=0; h.hand.push({key:k,id:'ct'+i,gems:[]}); heroList().concat(S.enemies).forEach(updateUnit); renderHand(); window.__see=0; }"
async def main():
    async with async_playwright() as p:
        b0 = b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pages = {}; errs = []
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
        hid = await H.evaluate("HERO=>heroList().find(x=>x.char===HERO||x.id===HERO).id", HERO); fails = []
        W = "()=>{ window.BT={}; const o=openBlackMarket; openBlackMarket=function(){ BT.open=performance.now(); BT.n=(BT.n||0)+1; return o.apply(this,arguments); }; const t=()=>{ if(document.getElementById('bmShop')&&!BT.win) BT.win=performance.now(); if(!BT.busy0&&BT.open&&!busy()) BT.busy0=performance.now(); requestAnimationFrame(t); }; t(); }"
        for pg in (H, G): await pg.evaluate(W)
        async def frei():
            for pg in (H, G):
                for _ in range(80):
                    if await pg.evaluate("!busy()"): break
                    await pg.wait_for_timeout(100)
            await H.wait_for_timeout(400)
        for nr, akt in enumerate(['kaufen', 'nichts', 'ende']):
            for pg in (H, G): await pg.evaluate("([i,H])=>{ BT.open=BT.win=BT.busy0=0; BT.n=0; heroList().forEach(x=>{ x.energy=8; x.hp=x.maxHp; x.turnDone=false; }); const h=heroList().find(x=>x.id===H); h.gold=500; h.hand.length=0; h.hand.push({key:'blackmarket',id:'bk'+i,gems:[]}); S.enemies.forEach(e=>{e.hp=e.maxHp=5000}); renderHand(); }", [nr, hid])
            await A.evaluate("([i,H])=>dispatch({t:'play',h:H,card:'bk'+i,target:alive()[0].id})", [nr, hid])
            if akt == 'ende':      # waehrend der kurzen Wartezeit Zug beenden
                for _ in range(100):
                    if await A.evaluate("BT.open>0"): break
                    await A.wait_for_timeout(15)
                await A.evaluate("H=>dispatch({t:'end',h:H})", hid)
            else:
                for _ in range(200):
                    if await A.evaluate("!!document.getElementById('bmShop')"): break
                    await A.wait_for_timeout(15)
                await A.screenshot(path=f'/tmp/ka/bm_{akt}_{WHO}.png')
            await A.wait_for_timeout(1500); b = [await pg.evaluate("[BT.n, BT.win?Math.round(BT.win-BT.open):null, !!document.getElementById('bmShop')]") for pg in (H, G)]
            await frei(); 
            await A.evaluate("i=>{ const e=document.getElementById('bmShop'); if(!e) return; const q=[...e.querySelectorAll('.bmbuy')].find(x=>!x.disabled); (i?e.querySelector('#bmSkip'):q).click(); }", nr)
            await A.wait_for_timeout(900); await frei(); h = [await pg.evaluate("stateHash()") for pg in (H, G)]; z = [await pg.evaluate("[!!document.getElementById('bmShop'), heroList().some(x=>x.bmShop), heroList().find(x=>x.spec==='thief').gold]") for pg in (H, G)]
            print(akt, WHO, 'Fenster nach ms [host, gast]', b, 'danach', z, 'gleich', h[0] == h[1], flush=True)
            if h[0] != h[1] or z[0][0] or z[1][0] or z[0][1]: fails.append(akt)
        print('bm', WHO, 'ok' if not fails and not errs else ('FEHLER', fails, errs[:4])); await b0.close()
asyncio.run(main())
