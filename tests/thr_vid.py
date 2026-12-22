import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1280,'height':720}, record_video_dir='/tmp/thrv', record_video_size={'width':1280,'height':720}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:9, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'barbarian',mage:'druid'}, formation:['knight','mage'], mode:'solo'})")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    await pg.evaluate("""(()=>{ const h=S.heroes.knight; S.active=h.id; try{ S.view=h.id; }catch(e){} h.hp=Math.round(h.maxHp*.4); const E=alive(); E.forEach((e,i)=>{ e.hp=Math.round(e.maxHp*[0.22,0.7,0.45][i%3]); });
      h.hand=[]; for(const k of ['bloodiedadv','wexecute','gcounterattack','c3_sponsor']) h.hand.push(newCard(k)); refreshUI(); heroList().forEach(updateUnit); alive().forEach(updateUnit); })()""")
    await pg.wait_for_timeout(800)
    cards=await pg.query_selector_all('#hand .card')
    print('cards', len(cards))
    await pg.wait_for_timeout(800); await cards[0].hover(); await pg.wait_for_timeout(2600); await pg.screenshot(path='/tmp/thr_self.png')
    await pg.mouse.move(640,300); await pg.wait_for_timeout(300)
    await cards[1].hover(); await pg.wait_for_timeout(2600); await pg.screenshot(path='/tmp/thr_enemy.png')
    print('markers', await pg.evaluate("document.querySelectorAll('.c3thr').length"))
    await pg.mouse.move(640,300); await pg.wait_for_timeout(300); print('after leave', await pg.evaluate("document.querySelectorAll('.c3thr').length"))
    print('errs', errs[:3]); await ctx.close(); await b.close()
asyncio.run(main())
