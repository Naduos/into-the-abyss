# Regression: Hype/Diss-Zielbanner (sgPick2) schließt immer. Aufruf: python3 tests/hy_t.py tests/hy_t.js [shot]  (testet /tmp/hy_game.html)
import asyncio, sys, json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
PARTY = ['singer','knight','ranger']
JS = open(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dev/tests/hy_t.js').read()
SHOT = len(sys.argv) > 2
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; window.__errN=0; addEventListener('error', e => { window.__errs.push(String(e.message)); window.__errN++; });")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///tmp/hy_game.html'); await pg.wait_for_timeout(1200)
    roles = {k:'host' for k in PARTY}
    await pg.evaluate(f"OPT.speed=5; dispatch({{t:'start', seed:9, roles:{json.dumps(roles)}, party:{json.dumps(PARTY)}, specs:{json.dumps({c:DEFSPEC[c] for c in PARTY if c in DEFSPEC})}, mode:'solo'}})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(JS)
    print(r['n'], 'checks,', len(r['errs']), 'problems'); print('\n'.join(r['errs']) or 'all good')
    if SHOT:
      print("menu before:", await pg.evaluate("$('#menu').classList.contains('show')")); await pg.evaluate("closeMenu(); window.__shotOpen()"); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/hy_fix.png')
      await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
      print('menu after esc:', await pg.evaluate("$('#menu').classList.contains('show')")); print('after Esc banner:', await pg.evaluate("document.querySelectorAll('#sgPick2').length"), 'state:', await pg.evaluate("!!window.sgPickActive && sgPickActive()"))
      await pg.screenshot(path='/tmp/hy_closed.png')
    await b.close()
asyncio.run(main())
