# Boss-Ketten: Phasenwechsel im Heldenzug ändert den gezeigten Intent nicht; Boss führt ihn aus, Phasen-Intent erst nächste Runde.
# usage: python3 tests/c3/bossphase_t.py [game.html] [shot.png]
import asyncio, sys, json
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
SHOT = sys.argv[2] if len(sys.argv) > 2 else None
async def run(p, boss, shot):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
  pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
  await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:7, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
  for k in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate(r40.STEP); await pg.wait_for_timeout(100)
  await pg.evaluate("(async()=>{ S.biome='night'; BIOMES[S.biome].boss='%s'; await startFight('boss'); })()" % boss); await pg.wait_for_timeout(6000)
  for k in range(80):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.wait_for_timeout(200)
  await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove()); window.__acts=[]; (()=>{ const _ea=enemyAct; enemyAct=async function(e){ if(e && e.boss) window.__acts.push(e.intent.name); return _ea.apply(this, arguments); }; })(); 0")
  r = {'boss': boss}
  r['before'] = await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); return [e.name, e.phase||0, e.turn, e.intent.name]; })()")
  await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); S.actor=heroList()[0]; dealDamage(e, 9999); S.actor=null; for(const x of S.enemies) if(x.boss && !x.dead) checkBossPhase(x); })()")
  await pg.wait_for_timeout(3000)
  r['afterLock'] = await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); return [e.hp+'/'+e.maxHp, e.phase||0, e.turn, e.intent.name, (e.el.querySelector('.intent')||{}).textContent]; })()")
  if shot: await pg.evaluate("document.querySelectorAll('.banner').forEach(x=>x.remove())"); await pg.screenshot(path=shot)
  await pg.evaluate("heroList().forEach(h=>{ h.hp=h.maxHp; updateUnit(h); }); heroList().forEach(h=>dispatch({t:'end', h:h.id}))")
  await pg.wait_for_timeout(1500)
  for k in range(150):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.wait_for_timeout(200)
  r['executed'] = await pg.evaluate("window.__acts")
  r['nextTurn'] = await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); return [e.phase||0, e.turn, e.intent.name]; })()")
  r['ok'] = r['before'][3] == r['afterLock'][3] and r['executed'][:1] == [r['before'][3]]
  r['errs'] = errs[:3]
  print(json.dumps(r)); await b.close(); return r['ok']
async def main():
  async with async_playwright() as p:
    res = [await run(p, bk, SHOT if bk == 'malgrath' else None) for bk in ['malgrath', 'khepri', 'vaelor']]
  print('ALL OK' if all(res) else 'FAIL')
asyncio.run(main())
