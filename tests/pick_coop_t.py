"""Karten mit Auswahlfenster im Koop (Spirit Selection, Wildsoul Calling, Fractured Halo): das Bild startet erst mit der Wahl, bei Host und Gast genau einmal; die Wahl kommt bei beiden gleich an, stateHash gleich.
usage: GAME=/tmp/x/g.html python3 tests/pick_coop_t.py druid|celestial mage [host|gast]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
SPEC, HERO = sys.argv[1:3]; WHO = sys.argv[3] if len(sys.argv) > 3 else 'host'; O = 'mage' if HERO != 'mage' else 'knight'; PARTY = {HERO: SPEC, O: 'elemental' if O == 'mage' else 'templar'} if WHO == 'host' else {O: 'elemental' if O == 'mage' else 'templar', HERO: SPEC}
WATCH = "()=>{ window.__see=0; const t=()=>{ if(document.querySelector('.ca-l,.ca-in')) window.__see=1; requestAnimationFrame(t); }; t(); }"
SET = "([k,i,H])=>{ heroList().forEach(x=>{ x.hp=Math.round(x.maxHp*.7); x.block=0; x.energy=8; x.turnDone=false; for(const s in x.status) delete x.status[s]; }); const h=heroList().find(x=>x.id===H); h.status.thorns=6; h.koPrepTurn=false; if(k==='th2_allin') h.thLuck=3; h.block=12; h.gold=90; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); h.hand.length=0; h.hand.push({key:k,id:'ct'+i,gems:[]}); if(CARDS[k].cwPick){ h.hand.push({key:'sb_soullash',id:'cp'+i+'a',gems:[]},{key:'sb_soullash',id:'cp'+i+'b',gems:[]}); if(CARDS[k].cwPick==='union') sbReg().manual={}; else { sbAdd('cp'+i+'a','cp'+i+'b',h.id,'manual',50); if(CARDS[k].cwPick==='needle') cwPrimeCard('cp'+i+'a',true); } } if(k==='ra_wormhole'||k==='sf_g_soulscribedrune') h.hand.push({key:Object.keys(CARDS).find(q=>CARDS[q].spec==='rift'&&CARDS[q].type==='attack'),id:'cp'+i+'a',gems:[]}); if(k==='rb_shiftsigil'){ const c={key:'sb_soullash',id:'cp'+i+'a',gems:[]}; h.discard.push(c); h.hand.push({key:'sb_soullash',id:'cp'+i+'b',gems:[]}); rbGive(c,'edge',{v:5,ch:2,by:h.id,manual:true}); } heroList().concat(S.enemies).forEach(updateUnit); renderHand(); window.__see=0; }"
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
        CARDS = {'druid': ['spiritselect', 'sf_g_wildsoulcalling'], 'celestial': ['fracturedhalo']}[SPEC]; bad = []; n = 0
        for pg in (H, G):
            await pg.evaluate(WATCH); await pg.evaluate("s=>{ window.__los=0; const o=HATK.strike; HATK.strike=function(){ const c=HATK.SPEC[s]&&HATK.SPEC[s].card; let w=0; try{ w=c&&c()==='x'; }catch(e){} if(w) window.__los++; return o.apply(this,arguments); }; }", SPEC)
        hid = await H.evaluate("HERO=>heroList().find(x=>x.char===HERO||x.id===HERO).id", HERO); B = G if A is H else H
        for k in CARDS:
            for zug in range(5 if SPEC == 'druid' else 2):
                n += 1
                for pg in (H, G): await pg.evaluate(SET, [k, n, hid]); await pg.evaluate("window.__see=0; window.__los=0")
                await A.evaluate("([k,i,H])=>dispatch({t:'play', h:H, card:'ct'+i, target:alive()[0].id})", [k, n, hid])
                for _ in range(80):
                    if await A.evaluate("!!document.querySelector('#m2Pick')") and not await H.evaluate("busy()") and not await G.evaluate("busy()"): break
                    await A.wait_for_timeout(100)
                await H.wait_for_timeout(700); vor = [await pg.evaluate("window.__see") for pg in (H, G)]; fen = [await pg.evaluate("!!document.querySelector('#m2Pick')") for pg in (A, B)]
                for pg in (H, G): await pg.evaluate("window.__see=0; window.__los=0")
                wahl = await A.evaluate("z=>{ const L=[...document.querySelectorAll('#m2Pick .m2opt:not(.cur)')]; if(!L.length) return null; const b=L[z%L.length]; b.click(); return b.dataset.v; }", zug); await H.wait_for_timeout(2600)
                los = [await pg.evaluate("window.__los") for pg in (H, G)]; see = [await pg.evaluate("window.__see") for pg in (H, G)]; an = [await pg.evaluate("H=>{ const h=heroList().find(x=>x.id===H); return [h.m2&&h.m2.spirit||'', h.m2&&h.m2.haloThr||0, !!h.m2pick, h.hand.map(c=>c.key).sort().join()]; }", hid) for pg in (H, G)]
                hs = [await pg.evaluate("stateHash()") for pg in (H, G)]; soll = an[0][0] == wahl if SPEC == 'druid' else an[0][1] == (1 if wahl == 'focused' else 5)
                ok = vor == [0, 0] and fen == [True, False] and los == [1, 1] and see == [1, 1] and an[0] == an[1] and soll and hs[0] == hs[1] and not an[0][2]
                if not ok: bad.append(k)
                print('ok  ' if ok else 'FAIL', k, wahl, 'vor der Wahl', vor, 'Fenster [Spieler, anderer]', fen, 'Bild [host, gast]', los, see, 'angekommen', an, 'Hash gleich', hs[0] == hs[1])
        rest = [await pg.evaluate("document.querySelectorAll('.ca-l,.ca-in').length") for pg in (H, G)]; print('Reste', rest, 'Fehler', errs[:4]); print('pick_coop', 'ok' if not (bad or errs or any(rest)) else 'FEHLER'); await b.close()
asyncio.run(main())
