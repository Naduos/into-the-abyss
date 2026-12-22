import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
CLICK = "(id => { const e = document.getElementById(id); if(!e) return 'missing'; e.click(); return 'ok'; })"
OPEN = "(() => [...document.querySelectorAll('.show, .open')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.id || e.className.split(' ')[0]).slice(0, 6).join(','))()"
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
    log = []; shot = 0
    async def step(name, js, wait=600):
      nonlocal shot
      r = await pg.evaluate(js); await pg.wait_for_timeout(wait); o = await pg.evaluate(OPEN); shot += 1
      await pg.screenshot(path=f'/tmp/mn_{shot:02d}.png'); log.append(f'{shot:02d} {name}: {r} | open: {o}')
    # Titel
    for i in ['tiGloss', 'tiOpts', 'tiTut']:
      await step('title ' + i, f"{CLICK}('{i}')", 900); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
      for c in ['tiBack', 'gClose', 'vClose', 'tutClose']: await pg.evaluate(f"(id => {{ const e = document.getElementById(id); if(e && e.getBoundingClientRect().width > 0) e.click(); }})('{c}')")
      await pg.wait_for_timeout(300)
    await step('title Play', f"{CLICK}('tiPlay')", 900)
    await step('title Solo', f"{CLICK}('tiSolo')", 900)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{knight:'host', mage:'host', singer:'host'}, party:['knight','mage','singer'], specs:{knight:'templar',mage:'elemental',singer:'melody'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    # Kampf-Menüs
    await step('menu', "openMenu() || 'ok'")
    await step('glossary', f"{CLICK}('glossBtn')", 900)
    nt = await pg.evaluate("document.querySelectorAll('#viewer .gtab, #vNote .gtab').length"); log.append(f'   glossary tabs {nt}')
    for i in range(nt):
      await pg.evaluate(f"document.querySelectorAll('#vNote .gtab')[{i}]?.click()"); await pg.wait_for_timeout(300)
    await pg.screenshot(path='/tmp/mn_gltabs.png')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    await step('menu again', "openMenu() || 'ok'")
    await step('options', f"{CLICK}('mOptions')"); await step('back', "menuBack() || 'ok'")
    await step('players', f"{CLICK}('mPlayersBtn')"); await step('back', "menuBack() || 'ok'"); await step('close', "menuBack() || 'ok'")
    await step('stats fight', "showStats('fight') || 'ok'"); await step('stats run', "showStats('run') || 'ok'"); await step('stats history', "showStats('history') || 'ok'")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    await step('inventory', f"{CLICK}('invBtn')", 900); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    await step('esc menu', "''"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); log.append('esc opens menu: ' + str(await pg.evaluate("menuOpen()")))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400); log.append('esc closes menu: ' + str(not await pg.evaluate("menuOpen()")))
    # weiterspielen durch Post-Screens (Bot) und unterwegs Menüs öffnen
    seen = set(); stepsN = 0
    for k in range(2500):
      ph = await pg.evaluate("S.phase + '/' + (S.post && Object.values(S.post)[0] ? Object.values(S.post)[0].kind : '')")
      if ph not in seen:
        seen.add(ph); await pg.screenshot(path=f'/tmp/mnp_{len(seen):02d}.png'); log.append('phase ' + ph)
        await pg.evaluate("openMenu()"); await pg.wait_for_timeout(250); await pg.evaluate("closeMenu()"); await pg.evaluate(f"{CLICK}('invBtn')"); await pg.wait_for_timeout(250); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
      if await pg.evaluate("S.room >= 5 || S.phase === 'over'"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60); stepsN += 1
    log.append(f'bot steps {stepsN}, room {await pg.evaluate("S.room")}')
    print('\n'.join(log)); print('ERRORS', errs[:8]); await b.close()
asyncio.run(main())
