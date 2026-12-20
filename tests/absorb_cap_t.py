import asyncio, os
from playwright.async_api import async_playwright
# Drunk Master: Absorb gibt pro Treffer Block = Schaden, max 5 pro Treffer (21.12.). GAME=/pfad/kopie.html python3 tests/absorb_cap_t.py
GAME = os.environ.get('GAME', '/tmp/ab/g.html'); FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAIL.append(msg)
JS = r"""
async ([dmg, hits, thief, up]) => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const h = S.heroes.knight; S.actor = h;
  for(const u of heroList()){ u.block = 0; u.status = {}; u.energy = 10; u.hand = []; }
  if(thief) h.status.dmthief = thief;
  for(const e of S.enemies){ e.dead = false; e.hp = e.maxHp = 900; e.status = {}; e.block = 0; }
  CARDS.drunkenfist.dmg = dmg; CARDS.drunkenfist.hits = hits;
  const c = {id:uid++, key:'drunkenfist', gems:[]}; if(up) c.up = true; h.deck.push(c); h.hand = [c];
  const hp0 = S.enemies.reduce((a, e) => a + e.hp, 0);
  dispatch({t:'play', h:'knight', card:c.id, target:S.enemies[0].id, opt:'steal'});
  await sleep(1500);
  return {blk:h.block, dealt:hp0 - S.enemies.reduce((a, e) => a + e.hp, 0)};
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        pg = await ctx.new_page(); pg.set_default_timeout(60000)
        await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
        await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3000)
        await pg.evaluate("OPT.speed=3; OPT.name='x'; localStorage.removeItem('abyssMeta')")
        await pg.evaluate("dispatch({t:'start', seed:777, roles:{knight:'host'}, party:['knight'], specs:{knight:'drunkmaster'}, mode:'solo', formation:['knight'], difficulty:'normal', diffMods:[]})")
        for i in range(40):
            await pg.evaluate("(()=>{ if(S.phase==='biome') dispatch({t:'biomego', h:'knight'}); })()"); await pg.wait_for_timeout(250)
            if await pg.evaluate("S.phase==='hero'"): break
        for dmg, hits, thief, exp in [(12,1,0,5),(3,3,0,9),(7,3,0,15),(4,1,0,4),(12,1,2,7),(3,3,1,15)]:
            r = await pg.evaluate(JS, [dmg, hits, thief, 0]); print(dmg, hits, thief, r)
            check(r['blk'] == exp, f'{hits}x{dmg} thief{thief}: Block {r["blk"]} erwartet {exp}')
        t = await pg.evaluate("DRUNK_OPTS.def[0].text"); check(t == 'Gain Block equal to the damage dealt, max 5 per hit.', t)
        await b.close()
    print('FAIL' if FAIL else 'ALL OK'); raise SystemExit(1 if FAIL else 0)
asyncio.run(main())
