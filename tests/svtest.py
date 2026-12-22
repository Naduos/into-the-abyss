import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
STEPS=int(sys.argv[1]) if len(sys.argv)>1 else 300
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1280,'height':720})
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1500)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:42, roles:{mage:'host',knight:'host',brawler:'host'}, party:['mage','knight','brawler'], specs:{mage:'elemental',knight:'templar',brawler:'knockout'}, mode:'solo'})")
    for i in range(STEPS):
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    for i in range(100):
      if await pg.evaluate("!busy()"): break
      await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(1200)
    before=await pg.evaluate("({s:stateStr(), h:stateHash(), room:S.room, ph:S.phase, n:NET.seq, decks:heroList().map(h=>h.deck.map(c=>c.key+(c.upgraded?'+':'')+(c.gems||[]).map(g=>g.type).join('')).join(',')).join('|'), gold:heroList().map(h=>h.gold)})")
    sv=await pg.evaluate("(()=>{const s=c3SaveRead(); return s?{n:s.n,room:s.room,h:s.hash,size:(localStorage.getItem(c3SlotKey(1))||'').length}:null})()")
    print('before', before['room'], before['ph'], before['n'], 'save', sv)
    # neu laden (wie Spiel neu starten)
    await pg.reload(); await pg.wait_for_timeout(1800)
    print('continue btn', await pg.evaluate("document.querySelector('#tiCont')?.innerText"))
    t0=await pg.evaluate("performance.now()")
    await pg.click('#tiCont')
    await pg.wait_for_timeout(400)
    if await pg.evaluate("!!document.querySelector('.c3slot[data-n=\"1\"]')"): await pg.click('.c3slot[data-n="1"]')
    for i in range(400):
      if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
      await pg.wait_for_timeout(100)
    t1=await pg.evaluate("performance.now()")
    after=await pg.evaluate("({s:stateStr(), h:stateHash(), room:S.room, ph:S.phase, n:NET.seq, decks:heroList().map(h=>h.deck.map(c=>c.key+(c.upgraded?'+':'')+(c.gems||[]).map(g=>g.type).join('')).join(',')).join('|'), gold:heroList().map(h=>h.gold), mode:S.mode})")
    print('after', after['room'], after['ph'], after['n'], after['mode'], 'time', round((t1-t0)/1000,1),'s')
    print('same state', before['s']==after['s'], 'same decks', before['decks']==after['decks'], before['gold'], after['gold'])
    # weiterspielen
    for i in range(60):
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(40)
    print('continued room', await pg.evaluate("S.room"), 'errs', errs[:5])
    await b.close()
asyncio.run(main())
