# Regression: Celestial Heal over Time zaehlt einmal pro Held und Zug fuer Wrath; Starfall; Dawn nicht in Power
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = open('/home/claude/dev/tests/celcalm2_t.js').read()
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///tmp/qv2_game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{mage:'host',knight:'host'}, party:['mage','knight'], specs:{mage:'celestial',knight:'templar'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(JS)
    print(json.dumps(r, indent=1)); print(await pg.evaluate("window.__errs.slice(0,4)"))
    await pg.screenshot(path='/tmp/qv_dbg.png')
    await b.close()
asyncio.run(main())
