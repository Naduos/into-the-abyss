# Knockout Champion: Counter Punch heilt 10 % des Schadens aufs Leben (Live = Fury-Tooltip-Vorschau). Aufruf: python3 tests/ko_heal_t.py [game.html]
import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
JS = open('/home/claude/dev/tests/ko_heal_t.js').read(); SHOT = None; GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME + ''); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:7, roles:{brawler:'host',knight:'host'}, party:['brawler','knight'], mode:'solo', specs:{brawler:'knockout',knight:'templar'}})")
    for k in range(200):
      ph = await pg.evaluate("S.phase")
      if ph == 'spec': await pg.evaluate("dispatch({t:'spec',h:'brawler',spec:'knockout'}); dispatch({t:'spec',h:'knight',spec:'templar'})")
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(80)
    r = await pg.evaluate("(async()=>{ " + JS + " })()")
    print(json.dumps(r, default=str))
    if SHOT: await pg.wait_for_timeout(300); await pg.screenshot(path=SHOT)
    print('ERRS', errs[:5])
    await b.close()
asyncio.run(main())
