import asyncio, sys, glob, os, shutil
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    shutil.rmtree('/tmp/dv', ignore_errors=True)
    ctx=await b.new_context(viewport={'width':1280,'height':720}, record_video_dir='/tmp/dv', record_video_size={'width':1280,'height':720})
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=1; dispatch({t:'start', seed:21, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'gladiator',mage:'elemental'}, formation:['mage','knight'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    await pg.evaluate("""(()=>{ const h=S.heroes.knight; S.active=h.id; h.hand=[]; for(const k of ['c3_gauntlet','c3_lunge','c3_press','c3_sudden','c3_todeath']) h.hand.push(newCard(k)); h.energy=10; refreshUI(); })()""")
    await pg.wait_for_timeout(1500)
    t0=await pg.evaluate("performance.now()")
    # Karte auf Gegner ziehen
    async def dragTo(i, eidx):
      cards=await pg.query_selector_all('#hand .card'); c=cards[i]; bb=await c.bounding_box()
      e=(await pg.query_selector_all('.unit.enemy'))[eidx]; eb=await e.bounding_box()
      await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+30); await pg.mouse.down()
      for s in range(14): await pg.mouse.move(bb['x']+bb['width']/2+(eb['x']+eb['width']/2-bb['x']-bb['width']/2)*(s+1)/14, bb['y']+30+(eb['y']+eb['height']/2-bb['y']-30)*(s+1)/14); await pg.wait_for_timeout(30)
      await pg.wait_for_timeout(300); await pg.mouse.up(); await pg.wait_for_timeout(1600)
    await dragTo(0,0)
    await pg.wait_for_timeout(1500)
    # Tooltip am Debuff-Symbol
    st=(await pg.query_selector_all('.unit.enemy .statuses > *'))[0] if await pg.query_selector_all('.unit.enemy .statuses > *') else None
    if st: await st.hover(); await pg.wait_for_timeout(2200); await pg.mouse.move(640,360)
    await dragTo(1,0); await pg.wait_for_timeout(600)
    await dragTo(1,0)
    await pg.wait_for_timeout(1200)
    # Gegnerzug: A greift den Gladiator an
    await pg.evaluate("(()=>{ heroList().forEach(h=>{ if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id}); }); })()")
    await pg.wait_for_timeout(5500)
    await pg.screenshot(path='/tmp/duel_zoom.png', clip={'x':640,'y':120,'width':640,'height':200})
    print('duel', await pg.evaluate("alive().map(e=>e.name+':'+(e.status.c3duel||0))"), errs[:3])
    await ctx.close(); await b.close()
    f=glob.glob('/tmp/dv/*.webm')[0]; os.rename(f,'/tmp/dv/raw.webm')
asyncio.run(main())
