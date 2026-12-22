import asyncio, sys, json
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
# usage: python3 h.py '<start json>' '<async js body returning value>' [shot.png]
async def main():
  start = sys.argv[1]; body = sys.argv[2]; shot = sys.argv[3] if len(sys.argv) > 3 else None
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1000)
    await pg.evaluate("OPT.speed=3; dispatch(" + start + ")")
    for k in range(300):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    r = await pg.evaluate("(async()=>{ " + body + " })()")
    print(json.dumps(r, indent=None, default=str))
    if shot: await pg.wait_for_timeout(600); await pg.screenshot(path=shot)
    print('ERRS', errs[:5])
    await b.close()
asyncio.run(main())
