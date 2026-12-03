# Regression: verlorener Event-Kampf darf nicht in den nächsten Lauf (gleiche Sitzung) durchsickern.
# Früher: S.evFight blieb stehen -> erster Sieg des neuen Laufs = "Event-Sieg" (Haunt-Gem, evReturn) -> Phase 'event' ohne S.event
# -> showEvent: "Cannot read properties of null (reading 'type')", Spiel hängt.
# GAME=/tmp/x/g.html python3 tests/evstale_t.py   -> "evstale ok" / "evstale FAIL ..."
import asyncio, os, json, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
BOT = open('/home/claude/dev/tools/sim_bot.js').read()
async def until(pg, cond, n=3000):
    for _ in range(n):
        if await pg.evaluate(cond): return True
        if not await pg.evaluate('busy()'):
            a = await pg.evaluate('JSON.stringify(botStep(0))')
            if a != 'null': await pg.evaluate(f'botApply({a})')
        await pg.wait_for_timeout(20)
    return False
async def main():
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.add_script_tag(content=BOT)
        start = "s => { hideTitle && hideTitle(); OPT.speed = 20; dispatch({t:'start', seed:s, roles:{brawler:'host', mage:'host'}, party:['brawler','mage'], specs:Object.fromEntries(['brawler','mage'].map(id=>[id,SPECS[id][0].id])), mode:'solo'}); }"
        # Lauf 1: bis zur Karte, dann Haunt-Event-Kampf und dort sterben
        await pg.evaluate(start, 21)
        ok1 = await until(pg, "S.phase === 'map'")
        await pg.evaluate("ev2Fight({ev:'haunt', list:[{bt:'shade'}], special:null})")
        await until(pg, "S.phase === 'hero'", 400)
        await pg.evaluate("heroList().forEach(h => { h.hp = 1; h.block = 0; })")
        ok2 = await until(pg, "S.phase === 'lost'")
        await pg.wait_for_timeout(6000)                                   # Niederlage-Ablauf (Bildschirm, Upload) ausklingen lassen
        stale = await pg.evaluate("!!S.evFight")
        # Lauf 2 in derselben Sitzung: erster Kampf gewinnen, danach muss die Karte kommen (kein Event ohne S.event)
        await pg.evaluate(start, 15)
        await until(pg, "S.phase !== 'lost' && S.room === 0", 400)
        ok3 = await until(pg, "S.phase === 'map' && S.room >= 1 || S.phase === 'event' || S.phase === 'lost'")
        st = json.loads(await pg.evaluate("JSON.stringify({p:S.phase, r:S.room, ev:!!S.event, evf:!!S.evFight, er:!!S.evReturn})"))
        await b.close()
    good = ok1 and ok2 and ok3 and st['p'] == 'map' and not st['evf'] and not st['er'] and not errs
    print('evstale', 'ok' if good else 'FAIL', {'run1_map': ok1, 'run1_lost': ok2, 'evFight_after_loss': stale, 'run2': st, 'errs': errs[:3]})
    sys.exit(0 if good else 1)
asyncio.run(main())
