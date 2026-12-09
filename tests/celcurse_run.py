import asyncio, sys, os
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', 'file:///home/claude/src/game.html')
JSF = sys.argv[1]
SPECS = os.environ.get('SPECS', "{mage:'celestial'}")
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto(GAME); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{mage:'host'}, party:['mage'], specs:%s, mode:'solo'})" % ("{mage:'celestial'}"))
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(open(JSF).read())
    import json
    print(json.dumps(r, ensure_ascii=False, indent=1) if not isinstance(r, str) else r)
    print('ERRS', await pg.evaluate("window.__errs.slice(0,5)"))
    await b.close()
asyncio.run(main())
