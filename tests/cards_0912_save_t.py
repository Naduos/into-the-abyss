"""Tests 09.12. Teil 2: Koop-Hash (2 identische Laeufe), Speichern/Laden mitten im Kampf mit aktivem Eclipse (echter Fortsetzen-Weg),
Eclipse-Status endet mit dem Kampf, Spielstand mit eternalstar wird abgewiesen. GAME_URL wie bei cards_0912_t.py."""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from startrun import start_run
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///home/claude/src/game.html')
PATCH = """(() => { SPECS.mage.find(x => x.id === 'celestial').starter = ['eclipse','harvestdawn','celmend','starlit','celmend','holyspark'];
  SPECS.eldritch.find(x => x.id === 'dreamweaver').starter = ['lucidnightmare','lucidnightmare','dw2_afterimage','dw2_afterimage','dw2_dejavu','dw2_lucidstrike']; })()"""
PLAY = """(key) => { for(const id of S.party){ const h = S.heroes[id]; if(h.dead || h.turnDone) continue; const c = h.hand.find(x => x.key === key); if(!c) continue; const d = cardD(c), s = stats(c);
  if(s.cost > h.energy) continue; const e = alive()[0]; const a = {t:'play', h:id, card:c.id}; if(e && (s.dmg || needsTarget(s))) a.target = e.id; dispatch(a); return id; } return null; }"""
async def boot(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3")
    return b, pg, errs
async def run(pg):
    await pg.evaluate(PATCH); await start_run(pg, 33, {'mage':'celestial','eldritch':'dreamweaver'}, ['mage','eldritch'])
    for k in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    log = []
    async def play(key):
        r = await pg.evaluate(PLAY, key); await pg.wait_for_timeout(250)
        for i in range(60):
            if not await pg.evaluate("busy()"): break
            await pg.wait_for_timeout(80)
        log.append((key, r))
    await play('eclipse'); await play('lucidnightmare')
    return log
async def main():
    async with async_playwright() as p:
        H = []
        for i in range(2):
            b, pg, errs = await boot(p); log = await run(pg)
            H.append(await pg.evaluate("({h:stateHash(), st:JSON.stringify(S.heroes.mage.status), hp:heroList().map(h=>h.hp), e:S.enemies.map(e=>e.hp+':'+JSON.stringify(e.status)).join('|'), n:NET.seq})"))
            if i == 0: print('gespielt', log, H[0]['st'])
            await b.close()
        print('Koop-Hash gleich:', H[0] == H[1], H[0]['h'], H[1]['h']); print(H[0]); print(H[1])
        # Speichern/Laden
        b, pg, errs = await boot(p); log = await run(pg)
        # eine weitere Runde: Zug beenden, naechsten Zug abwarten, Harvest/Starlit spielen
        await pg.evaluate("for(const id of S.party) dispatch({t:'end', h:id})")
        for i in range(120):
            await pg.wait_for_timeout(150)
            if await pg.evaluate("S.phase==='hero' && !busy() && S.round>=2"): break
        await pg.evaluate("c3SaveNow()"); await pg.wait_for_timeout(500)
        before = await pg.evaluate("({s:stateStr(), h:stateHash(), ph:S.phase, rd:S.round, ecl:S.heroes.mage.status.celEclipse||0, n:NET.seq, hand:S.heroes.mage.hand.map(c=>c.key).join(',')})")
        print('vor Laden', {k:v for k,v in before.items() if k != 's'})
        sv = await pg.evaluate("(()=>{const s=c3SaveRead(); return s?{n:s.n,room:s.room,v:s.v}:null})()"); print('save', sv)
        await pg.reload(); await pg.wait_for_timeout(1800); await pg.evaluate(PATCH)
        cont = await pg.evaluate("document.querySelector('#tiCont')?.innerText"); print('continue', cont)
        await pg.click('#tiCont'); await pg.wait_for_timeout(400); await pg.click('.c3slot:not(.empty)')
        for i in range(400):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(800)
        after = await pg.evaluate("({s:stateStr(), h:stateHash(), ph:S.phase, rd:S.round, ecl:S.heroes.mage.status.celEclipse||0, n:NET.seq, hand:S.heroes.mage.hand.map(c=>c.key).join(',')})")
        print('nach Laden', {k:v for k,v in after.items() if k != 's'}, 'Zustand gleich:', before['s'] == after['s'])
        # weiterspielen: Harvest nach dem Laden, Eclipse bleibt
        await pg.evaluate(PLAY, 'harvestdawn'); await pg.wait_for_timeout(600)
        print('nach Weiterspielen Eclipse', await pg.evaluate("S.heroes.mage.status.celEclipse||0"), 'errs', errs[:3])
        # Kampfende: Status weg
        await pg.evaluate("(async()=>{ for(const e of alive()){ e.hp = 0; killEnemy(e); } S.phase = 'won'; await victory(); })()")
        for i in range(80):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("S.phase!=='hero' && !busy()"): break
        print('nach Kampf: Phase', await pg.evaluate("S.phase"), 'Eclipse', await pg.evaluate("S.heroes.mage.status.celEclipse||0"))
        # alter Spielstand mit eternalstar -> abgewiesen
        print('eternalstar-Save kompatibel?', await pg.evaluate("c3SaveCompat({v:2, snap:{x:1}, start:{}, acts:[{k:'eternalstar'}]})"))
        await b.close()
asyncio.run(main())
