# Regression: Celestial im Wrath, Kartentext == echter Schaden == Vorschau (x1,5 pro Treffer, DoT, Echo, Value-Edelstein)
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = open('/home/claude/dev/tests/celwrath_txt.js').read()
import re
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{mage:'host'}, party:['mage'], specs:{mage:'elemental'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate(JS)
    bad = []
    for x in r:
      if x['k'] == '_nowrath': continue
      exp = x['exp']; m = re.search(r'In Wrath : deal (\d+) damage instead', x['txt'])
      if m: exp = int(m.group(1))
      if x['pvd'] != x['dealt'] or (exp is not None and not x['crit'] and exp != x['dealt']): bad.append(x)
      if x['tdot'] and x['dot'] and int(re.findall(r'\d+', x['tdot'])[0]) != int(x['dot'].split('x')[0]): bad.append(x)
    errs = await pg.evaluate("window.__errs.slice(0,4)")
    print('Celestial Wrath Text/Schaden:', len(r) - 1, 'Faelle,', len(bad), 'Abweichungen', errs)
    for x in bad[:10]: print(' ', x['name'], x['v'], x['gem'], x['exp'], x['dealt'], x['pvd'], x['dot'], x['tdot'])
    sys.exit(1 if bad or errs else 0)
    await b.close()
asyncio.run(main())
