import asyncio, sys, json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
PARTY = sys.argv[1].split(','); CODE = open(sys.argv[2]).read()
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; window.__errN=0; addEventListener('error', e => { window.__errs.push(String(e.message)+' '+(e.error&&e.error.stack||'')); window.__errN++; }); addEventListener('unhandledrejection', e => { window.__errs.push('rej ' + String(e.reason && e.reason.stack || e.reason)); window.__errN++; });")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    roles = {k:'host' for k in PARTY}
    await pg.evaluate(f"OPT.speed=5; dispatch({{t:'start', seed:9, roles:{json.dumps(roles)}, party:{json.dumps(PARTY)}, specs:{json.dumps({c:DEFSPEC[c] for c in PARTY if c in DEFSPEC})}, mode:'solo'}})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(CODE)
    print(r if isinstance(r,str) else json.dumps(r, indent=0)[:3000]); print(await pg.evaluate("window.__errs.slice(0,3)"))
    if len(sys.argv) > 3: await pg.screenshot(path=sys.argv[3])
    await b.close()
asyncio.run(main())
