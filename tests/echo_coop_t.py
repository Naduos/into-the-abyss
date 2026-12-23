"""Karten, die weitere Karten nachspielen (Thousand-Throat Echo, One More Time), im echten Koop: waehrenddessen kommen Zugende, eine Karte des Mitspielers und der Tod des Helden. Stand auf beiden Seiten gleich, alle Schreie gespielt, nichts bleibt in der Hand.
usage: GAME=/tmp/x/g.html python3 tests/echo_coop_t.py barbarian knight|popidol singer [host|gast]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
SPEC, HERO = sys.argv[1:3]; WHO = sys.argv[3] if len(sys.argv) > 3 else 'host'; O = 'mage' if HERO != 'mage' else 'knight'; PARTY = {HERO: SPEC, O: 'elemental' if O == 'mage' else 'templar'} if WHO == 'host' else {O: 'elemental' if O == 'mage' else 'templar', HERO: SPEC}
WATCH = "()=>{ window.__see=0; const t=()=>{ if(document.querySelector('.ca-l,.ca-in')) window.__see=1; requestAnimationFrame(t); }; t(); }"
SET = "([k,i,H])=>{ heroList().forEach(x=>{ x.hp=Math.round(x.maxHp*.7); x.block=0; x.energy=8; x.turnDone=false; for(const s in x.status) delete x.status[s]; }); const h=heroList().find(x=>x.id===H); h.status.thorns=6; h.block=12; h.gold=90; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); h.hand.length=0; h.hand.push({key:k,id:'ct'+i,gems:[]}); heroList().concat(S.enemies).forEach(updateUnit); renderHand(); window.__see=0; }"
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
        await H.click(f'.mphero button[data-h="{list(PARTY)[1]}"][data-s="g1"]'); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()"); A, B = (H, G) if WHO == 'host' else (G, H)
        assert await H.evaluate("S.phase==='hero'") and await G.evaluate("S.phase==='hero'"), 'kein Kampf'
        # Echo laeuft, waehrenddessen druecken beide Seiten alles, was geht: Zug beenden, Karte des Mitspielers, Tod des Helden im Echo
        hid = await H.evaluate("HERO=>heroList().find(x=>x.char===HERO||x.id===HERO).id", HERO); bad = []
        KARTE, LISTE = ('sgonemore', os.environ.get('LISTE', 'sgpunchline,sgcatchyhook,sgpopbeat').split(',')) if SPEC == 'popidol' else ('wc_thousand', ['savageroar', 'bwarcry', 'intimidating'])
        CNT = "()=>{ window.__re=[]; const f=playCard; playCard=function(h,i){ const c=h.hand[i]; if(c&&(c._wcRe||c.sgOmtCopy)) __re.push(c.key); if(!c) __re.push('LEER'); return f.apply(this,arguments); }; }"
        for pg in (H, G): await pg.evaluate(CNT)
        for fall in ('ende', 'mitspieler', 'zweite', 'tod'):
            for pg in (H, G):
                await pg.evaluate("([H,fall,LISTE,KARTE])=>{ heroList().forEach(x=>{ x.hp=x.maxHp; x.energy=9; x.turnDone=false; for(const s in x.status) delete x.status[s]; }); S.enemies.forEach(e=>{ e.hp=e.maxHp=5000; e.dead=false; }); const h=heroList().find(x=>x.id===H), o=heroList().find(x=>x.id!==H); __re.length=0; h.wcList=LISTE.map(key=>({key,upgraded:false,foil:false,gems:[]})); h.sgPlayedTurn=LISTE.map((key,i)=>({c:{key,id:'g'+i+fall,gems:[]}})); h.hand.length=0; h.hand.push({key:KARTE,id:'e'+fall,gems:[]},{key:LISTE[0],id:'z'+fall,gems:[]}); o.hand.length=0; o.hand.push({key:'arcanefocus',id:'o'+fall,gems:[]}); renderHand(); }", [hid, fall, LISTE, KARTE])
            await A.evaluate("([H,f])=>dispatch({t:'play', h:H, card:'e'+f, target:alive()[0].id})", [hid, fall])
            if fall == 'mitspieler': await B.evaluate("([H,f])=>{ const o=heroList().find(x=>x.id!==H); dispatch({t:'play', h:o.id, card:'o'+f, target:o.id}); }", [hid, fall])
            if fall == 'zweite': await A.evaluate("([H,f])=>dispatch({t:'play', h:H, card:'z'+f, target:alive()[0].id})", [hid, fall])
            if fall == 'ende': await A.evaluate("H=>dispatch({t:'end', h:H})", hid)
            if fall == 'tod':
                for pg in (H, G): await pg.evaluate("H=>{ const f=playCard; let n=0; playCard=function(h,i){ const c=h.hand[i], r=f.apply(this,arguments); if(c&&(c._wcRe||c.sgOmtCopy)&&++n===1) return r.then(v=>{ h.hp=0; h.dead=true; updateUnit(h); return v; }); return r; }; }", hid)
            await H.wait_for_timeout(600)
            for pg in (H, G):
                for _ in range(200):
                    if await pg.evaluate("!busy()"): break
                    await pg.wait_for_timeout(100)
            await H.wait_for_timeout(500); r = [await pg.evaluate("H=>[stateHash(), __re.slice(), heroList().find(x=>x.id===H).hand.filter(c=>c._wcRe||c.sgOmtCopy).length]", hid) for pg in (H, G)]
            ok = r[0][0] == r[1][0] and all(x[1] == LISTE[:1 if fall == 'tod' else 3] and x[2] == 0 for x in r); print(fall, 'ok' if ok else 'FEHLER', r[0][1], r[1][1], 'Stand gleich' if r[0][0] == r[1][0] else 'Stand verschieden')
            if not ok: bad.append(fall)
        print('Fehler', errs[:4]); print('echo_coop', 'ok' if not bad and not errs else 'FEHLER'); await b.close()
asyncio.run(main())
