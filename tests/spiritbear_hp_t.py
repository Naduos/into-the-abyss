# Regression: Spirit Hunt "Spirit of the Bear" bekam als Solo-Event-Gegner COUNT_MULT[1]=1,7 zusaetzlich
# (Crystal Giant/Demon mit gleicher Basis nicht) -> 1,7x zu viel HP. Erwartet: Bear ~ Crystal Giant (Basis 80-92 vs 78-90).
# GAME=/tmp/x/g.html python3 tests/spiritbear_hp_t.py  -> "spiritbear ok" / "spiritbear FAIL ..."
import asyncio, os
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => { hideTitle && hideTitle(); const party = Object.keys(SPECS).slice(0,4); dispatch({t:'start', seed:7, roles:Object.fromEntries(party.map(i=>[i,'host'])), party, specs:Object.fromEntries(party.map(id=>[id,SPECS[id][0].id])), mode:'solo'}); }")
        await pg.wait_for_timeout(800)
        r = await pg.evaluate("""() => { S.room = 7; const avg = f => { let s = 0; for(let i=0;i<40;i++) s += f(); return s/40; };
          const bear = avg(() => evSpawnList({ev:'hunt', spirit:'bear', list:HUNT_FIGHTS.bear.list}).list[0].maxHp);
          const giant = avg(() => evSpawnList({ev:'smash', list:[{t:'giant'}], elite:true}).list[0].maxHp);
          return {bear:Math.round(bear), giant:Math.round(giant), q:bear/giant}; }""")
        await b.close()
        print('spiritbear ok' if 0.95 < r['q'] < 1.15 else 'spiritbear FAIL', r)
asyncio.run(main())
