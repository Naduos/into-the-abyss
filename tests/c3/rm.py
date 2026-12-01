import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{brawler:'host'}, party:['brawler'], specs:{brawler:'knockout'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase")=='spec': await pg.evaluate("dispatch({t:'spec',h:'brawler',spec:'drunkmaster'})")
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    await pg.evaluate("""(()=>{ const h=S.heroes.brawler; for(let i=0;i<20;i++) h.deck.push(newCard(h.deck[i%5].key)); h.gold=500; S.post={brawler:{gem:null}}; $('#specScreen').style.display='none'; showGemScreen(h, S.post.brawler, 'remove'); })()""")
    await pg.wait_for_timeout(500)
    print(await pg.evaluate("(()=>{let e=document.querySelector('.sp-opt'); while(e && !e.id) e=e.parentElement; return e && e.id + ' ' + getComputedStyle(e).display + ' ' + S.phase})()"))
    info = await pg.evaluate("(()=>{const d=$('#gsDeck'); return [d.scrollHeight,d.clientHeight,getComputedStyle(d).overflowY, $('#gemScreen').dataset.m]})()")
    print(info)
    for (x,y) in [(640,400),(900,300),(300,500),(640,650),(100,200),(200,300),(400,350),(1100,600)]:
      await pg.evaluate("$('#gsDeck').scrollTop=0"); await pg.mouse.move(x,y); await pg.wait_for_timeout(900)
      el = await pg.evaluate(f"(()=>{{const e=document.elementFromPoint({x},{y}); return e.id+'.'+e.className}})()")
      await pg.mouse.wheel(0,300); await pg.wait_for_timeout(400)
      print(x,y,el, await pg.evaluate("$('#gsDeck').scrollTop"))
    await pg.screenshot(path='/tmp/c3/rm.png')
    await b.close()
asyncio.run(main())
