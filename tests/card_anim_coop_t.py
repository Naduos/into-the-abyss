"""Kartenanimationen im Koop: zwei Fenster, jede Karte mit eigener Animation wird einmal gespielt. Beide Seiten muessen die Animation zeigen, stateHash muss gleich bleiben.
usage: GAME=/tmp/x/g.html python3 tests/card_anim_coop_t.py <subklasse> <held> [host|gast] [karten,...]      (wer den Helden steuert; Chainweaver-Karten mit Kartenwahl bekommen zwei verbundene Karten dazu, Shift Sigil eine beschriftete im Ablagestapel, Wormhole und Soulscribed Rune eine Karte ohne Rune, Tidecaller Tiefe und Diener, Pop Idol Cheer und Spotlight, Acolyte Whisper-Karten)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
SPEC, HERO = sys.argv[1:3]; WHO = sys.argv[3] if len(sys.argv) > 3 else 'host'; O = 'mage' if HERO != 'mage' else 'knight'; PARTY = {HERO: SPEC, O: 'elemental' if O == 'mage' else 'templar'} if WHO == 'host' else {O: 'elemental' if O == 'mage' else 'templar', HERO: SPEC}
WATCH = "()=>{ window.__see=0; const t=()=>{ if(document.querySelector('.ca-l,.ca-in'+(window.__kl?',.gxl.enatk>*':''))) window.__see=1; requestAnimationFrame(t); }; t(); }"
SET = "([k,i,H])=>{ heroList().forEach(x=>{ x.hp=Math.round(x.maxHp*.7); x.block=0; x.energy=8; x.turnDone=false; for(const s in x.status) delete x.status[s]; }); const h=heroList().find(x=>x.id===H); h.status.thorns=6; h.koPrepTurn=false; if(k==='th2_allin') h.thLuck=3; h.block=12; h.gold=90; S.enemies.forEach(e=>{ e.dead||(e.hp=e.maxHp=5000,e.block=0,e.status={}); }); h.hand.length=0; h.hand.push({key:k,id:'ct'+i,gems:[]}); if(CARDS[k].cwPick){ h.hand.push({key:'sb_soullash',id:'cp'+i+'a',gems:[]},{key:'sb_soullash',id:'cp'+i+'b',gems:[]}); if(CARDS[k].cwPick==='union') sbReg().manual={}; else { sbAdd('cp'+i+'a','cp'+i+'b',h.id,'manual',50); if(CARDS[k].cwPick==='needle') cwPrimeCard('cp'+i+'a',true); } } if(k==='ra_wormhole'||k==='sf_g_soulscribedrune') h.hand.push({key:Object.keys(CARDS).find(q=>CARDS[q].spec==='rift'&&CARDS[q].type==='attack'),id:'cp'+i+'a',gems:[]}); if(k==='rb_shiftsigil'){ const c={key:'sb_soullash',id:'cp'+i+'a',gems:[]}; h.discard.push(c); h.hand.push({key:'sb_soullash',id:'cp'+i+'b',gems:[]}); rbGive(c,'edge',{v:5,ch:2,by:h.id,manual:true}); } if(h.m2 && (CARDS[k].ax||{}).spReq) h.m2.spirit=CARDS[k].ax.spReq; if(h.spec==='tidecaller'){ h.status.depth=20; h.servants=[]; if(CARDS[k].needServant||['c3_thickhide','c3_consumebrood'].includes(k)) for(let j=0;j<2;j++) summonServant(h,'spawn'); } if(h.spec==='popidol'){ if(h.sgPlayedTurn) h.sgPlayedTurn=h.sgPlayedTurn.slice(-2); sgS(h).cheer=6; if(k==='sgguestspot'||k==='sgbigreveal') S.sgSpot=[]; if(k==='sgbigreveal') heroList().find(x=>x!==h).status.sgSpotT=2; } if(/^ac2_(silence|swallow|litany)$/.test(k)) h.hand.push({key:k==='ac2_litany'?'ac2_drone':'ac2_mutterward',id:'cp'+i+'a',gems:[]},{key:'ac2_mutterward',id:'cp'+i+'b',gems:[]}); heroList().concat(S.enemies).forEach(updateUnit); renderHand(); window.__see=0; window.__kl=k==='firebreath'; }"      # Liquor Breath spielt den eigenen Feuerstoss der Klasse, der liegt in der Angriffsebene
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
        K = sys.argv[4].split(',') if len(sys.argv) > 4 else await H.evaluate("([s,C])=>Object.keys(CARDS).filter(k=>{const c=CARDS[k];return (CANIM.DEF[s]&&CANIM.DEF[s][k])||(c.char===C&&!c.spec&&!!CANIM.find({spec:s},k));})", [SPEC, HERO])
        for pg in (H, G): await pg.evaluate(WATCH)
        blind = []; diff = []; stuck = []; hid = await H.evaluate("HERO=>heroList().find(x=>x.char===HERO||x.id===HERO).id", HERO)
        for i, k in enumerate(K):
            for pg in (H, G): await pg.evaluate(SET, [k, i, hid])
            await A.evaluate("([k,i,H])=>{ const d=CARDS[k], o=heroList().find(x=>x.id!==H), e=alive()[0]; dispatch({t:'play', h:H, card:'ct'+i, target:d.allyTarget?o.id:e.id, ...(k==='ra_wormhole'?{pick:['cp'+i+'a']}:{}), ...(d.pickSummon?{opt:'assassin'}:{}), ...(d.cwPick?{cwp:d.cwPick==='union'?['cp'+i+'a','cp'+i+'b']:['cp'+i+'a']}:{})}); }", [k, i, hid]); await H.wait_for_timeout(700)
            for pg in (H, G):
                for _ in range(400):      # One More Time spielt den ganzen Zug nach: erst weiter, wenn die Karte fertig ist, sonst leert der naechste Schritt ihr die Hand
                    if await pg.evaluate("!busy()"): break
                    await pg.wait_for_timeout(100)
            if await A.evaluate("!!document.querySelector('#m2Pick')"):      # Karte mit Auswahlfenster (Spirit Selection, Wildsoul Calling, Fractured Halo): Bild erst mit der Wahl
                await A.evaluate("document.querySelector('#m2Pick .m2opt:not(.cur)').click()"); await H.wait_for_timeout(900)
            for _ in range(25):      # Host laeuft mit Tempo 1: lange Anlaeufe zeigen ihr Bild erst spaet
                if all([await pg.evaluate('window.__see') for pg in (H, G)]): break
                await H.wait_for_timeout(100)
            await H.wait_for_timeout(300); s = [await pg.evaluate("window.__see") for pg in (H, G)]; h = [await pg.evaluate("stateHash()") for pg in (H, G)]; left = await A.evaluate("([i,H])=>heroList().find(x=>x.id===H).hand.some(c=>c.id==='ct'+i)", [i, hid])
            if s != [1, 1]: blind.append((k, s))
            if h[0] != h[1]: diff.append(k)
            if left: stuck.append(k)
            if i == 6: [await pg.screenshot(path=f'/tmp/canim_coop_{n}.png') for n, pg in pages.items()]
        await H.wait_for_timeout(3500); rest = [await pg.evaluate("document.querySelectorAll('.ca-l,.ca-in').length") for pg in (H, G)]
        print(f'{SPEC} ({WHO} spielt): {len(K)} Karten, ohne Animation {blind}, Abweichungen {diff}, nicht gespielt {stuck}, Reste {rest}, Fehler {errs[:4]}'); print('koop', 'ok' if not (blind or diff or stuck or any(rest) or errs) else 'FEHLER'); await b.close()
asyncio.run(main())
