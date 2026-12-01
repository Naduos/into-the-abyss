import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{brawler:'host', knight:'host'}, party:['brawler','knight'], specs:{brawler:'knockout',knight:'templar'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase")=='spec': await pg.evaluate("dispatch({t:'spec',h:'brawler',spec:'knockout'}); dispatch({t:'spec',h:'knight',spec:'templar'})")
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    r = await pg.evaluate("""(()=>{ const h=S.heroes.brawler, pc=punchCardOf(h); return {spec:h.spec, maxHp:h.maxHp, deck:h.deck.map(c=>c.key), deckLen:c3DeckLen(h), inDraw:h.draw.includes(pc), inHand:h.hand.includes(pc), fury:h.status.fury,
      sock:['radius','vampire','cuts','damage'].map(t=>t+':'+(canSocket(pc,{id:1,type:t,tier:4})||'ok'))}; })()""")
    print(json.dumps(r)); await pg.screenshot(path='/tmp/c3/ko.png'); print(errs[:3]); await b.close()
asyncio.run(main())
