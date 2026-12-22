import asyncio, sys, json
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'soulforger','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
PARTY = sys.argv[1].split(',') if len(sys.argv) > 1 else ['singer','knight','ranger','mage']
JS = open('/tmp/sing_t.js').read()
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; window.__errN=0; addEventListener('error', e => { window.__errs.push(String(e.message)); window.__errN++; }); addEventListener('unhandledrejection', e => { window.__errs.push('rej ' + String(e.reason && e.reason.stack || e.reason)); window.__errN++; });")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    roles = {k:'host' for k in PARTY}
    await pg.evaluate(f"OPT.speed=5; dispatch({{t:'start', seed:9, roles:{json.dumps(roles)}, party:{json.dumps(PARTY)}, specs:{json.dumps({c:DEFSPEC[c] for c in PARTY if c in DEFSPEC})}, mode:'solo'}})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(JS)
    print(len(PARTY), 'heroes:', r['n'], 'checks,', len(r['errs']), 'problems')
    print('\n'.join(r['errs']) or 'all good')
    await b.close()
asyncio.run(main())
