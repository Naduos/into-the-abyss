import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:5, roles:{brawler:'host', mage:'host'}, party:['brawler','mage'], specs:{brawler:'knockout',mage:'elemental'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase")=='spec': await pg.evaluate("dispatch({t:'spec',h:'brawler',spec:'knockout'}); dispatch({t:'spec',h:'mage',spec:'druid'})")
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    print(await pg.evaluate("[S.heroes.brawler.spec, alive().length]"))
    await pg.evaluate("(()=>{ const h=S.heroes.brawler; alive().forEach((e,i)=>{ if(i>0){ e.hp=0; e.dead=true; } else { e.hp=3; e.block=0; } updateUnit(e); }); S.enemies=S.enemies.filter(e=>!e.dead); h.status.fury=10; h.koDelayR=null; updateUnit(h); heroList().forEach(x=>dispatch({t:'end', h:x.id})); })()")
    for k in range(40):
      await pg.wait_for_timeout(300)
      ph = await pg.evaluate("S.phase")
      if ph not in ('hero','enemy'): break
    print('phase', ph, await pg.evaluate("alive().length"), errs[:3]); await b.close()
asyncio.run(main())
