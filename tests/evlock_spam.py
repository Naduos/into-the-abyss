import asyncio, os, sys
from playwright.async_api import async_playwright
# Regressionstest 15.12.: Event-Klicksperre (ev2/c30/evlock.js) mit echten, schnellen Mausklicks (Spieler-Spam).
# Prueft im Buddy-Event: Wuerfeln, waehrend der Gacha-Animation und danach alle 40 ms auf Held/Modifikation klicken.
# Erwartet: kein Haenger (Sperre nach jedem Schritt in <= 1 s wieder frei), jeder Schritt genau einmal (ein Held, genau slots Mods),
# danach reicht EIN Klick auf Leave. Dazu: Sim-Bot-Pfad (botStep/botApply mit Warten auf die Sperre) schliesst den Buddy-Event ab.
# Aufruf: GAME=/pfad/game.html python3 tests/evlock_spam.py
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read()
STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); FAIL = []
BOT = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'sim_bot.js')).read()
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
def setev(t):
    return f"(()=>{{ S.biome='citadel'; S.biomeIdx=2; S.room=2; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp;}}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='{t}'); S.phase='map'; S.mapOpts=['event']; S.post={{}}; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); }})()"
async def spam(pg, sel, until, n=150):
    clicks = 0
    for i in range(n):
        if await pg.evaluate(until): return clicks
        bx = await pg.evaluate(f"(()=>{{ const b=document.querySelector('#roomScreen {sel}'); if(!b||b.disabled) return null; const r=b.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }})()")
        if bx: await pg.mouse.click(bx[0], bx[1]); clicks += 1
        await pg.wait_for_timeout(40)
    return -clicks
async def lockfree(pg):
    for i in range(30):
        if await pg.evaluate("EVLK.tryRelease(), EVLK.state()==='idle'"): return i * 50
        await pg.wait_for_timeout(50)
    return None
async def start(b):
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
    await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3500)
    await pg.add_style_tag(content='#tipLayer,#tutLayer{display:none!important}')   # Tipps liegen sonst ueber Leave
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:11, roles:{knight:'host',assassin:'host'}, party:['knight','assassin'], mode:'solo', specs:{knight:'gladiator',assassin:'deathbringer'}})")
    for i in range(60):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(200)
    await pg.evaluate(setev('buddy')); await pg.evaluate("dispatch({t:'room', type:'event'})"); await pg.wait_for_timeout(1500)
    return pg, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # 1. Spieler spammt Klicks
        pg, errs = await start(b)
        check(await pg.evaluate("S.event && S.event.type==='buddy' && S.event.stage==='roll'"), 'Buddy-Event offen')
        c = await spam(pg, '#evAct', "S.event.stage!=='roll'"); check(c > 0, f'Wuerfeln ({c} Klicks)')
        c = await spam(pg, '.buddyhero', "S.event.stage!=='hero'"); t = await lockfree(pg)
        check(c > 0 and t is not None, f'Held gewaehlt trotz Spam waehrend Animation ({c} Klicks), Sperre frei nach {t} ms')
        hero = await pg.evaluate("S.event.hero"); slots = await pg.evaluate("slotsOf(S.event.rarity)")
        c = await spam(pg, '.buddyopt', "S.event.stage==='done'", 300); t = await lockfree(pg)
        mods = await pg.evaluate("S.event.mods.length")
        check(c > 0 and mods == slots and t is not None, f'Mods gewaehlt ({c} Klicks): {mods}/{slots}, Held {hero}, Sperre frei nach {t} ms')
        nb = await pg.evaluate(f"S.heroes['{hero}'].deck.filter(x=>/^buddy\\d/.test(x.key)).length")
        check(nb == 1, f'genau eine Buddy-Karte im Deck ({nb})')
        await pg.wait_for_timeout(300)
        if await pg.evaluate("!!document.querySelector('#evmClose')"): await pg.click('#evmClose'); await pg.wait_for_timeout(300); await lockfree(pg)
        await pg.click('#roomScreen #evLeave', timeout=5000); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("S.phase!=='event'"), 'ein Klick auf Leave reicht (Phase ' + await pg.evaluate("S.phase") + ')')
        await pg.screenshot(path='/tmp/evlock_spam_after.png')
        check(not errs, 'keine Seitenfehler ' + str(errs[:3]))
        await pg.close()
        # 2. Sim-Bot: botStep/botApply ohne Verzoegerung, nur Warten auf busy() + Sperre (wie tools/sim.js)
        pg, errs = await start(b)
        await pg.add_script_tag(content=BOT); await pg.evaluate("BOTSTATE.stuck = {}")
        steps = 0
        for i in range(400):
            if await pg.evaluate("S.phase!=='event'"): break
            a = await pg.evaluate("(()=>{ try { return JSON.stringify(botStep(0)); } catch(e){ return 'ERR ' + e.stack.slice(0,300); } })()")
            if a.startswith('ERR'): print(a); break
            if a == 'null': break
            await pg.evaluate(f"botApply({a})"); steps += 1
            for k in range(300):
                if not await pg.evaluate('busy() || (S.phase === "event" && (EVLK.tryRelease(), EVLK.state() !== "idle"))'): break
                await pg.wait_for_timeout(10)
        st = await pg.evaluate("[S.phase, S.event && S.event.stage, BOTSTATE.evN]")
        check(st[0] != 'event' or st[1] == 'done', f'Bot schliesst Buddy-Event ab ({steps} Schritte, {st})')
        await b.close()
    print('FEHLER: ' + str(len(FAIL)) if FAIL else 'ALLES OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
