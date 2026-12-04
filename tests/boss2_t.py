# Boss-Rework (04.12.): Boss-Kampf mit Bot spielen, pro Runde Absicht/Status protokollieren, Screenshot /tmp/boss_<name>.png
# usage: python3 tests/boss2_t.py game.html boss [heroes=2] [rounds=14] [shotRound=3]
import asyncio, sys, json
from playwright.async_api import async_playwright
GAME, BOSS = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 2
ROUNDS = int(sys.argv[4]) if len(sys.argv) > 4 else 14
SHOT = int(sys.argv[5]) if len(sys.argv) > 5 else 3
PARTY = ['knight', 'mage', 'brawler', 'eldritch'][:N]
BIO = {'morrgan':'woods', 'malgrath':'night', 'vaelor':'peaks', 'khepri':'sands'}
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
    await pg.evaluate("OPT.speed=8; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
    await pg.evaluate("(async()=>{ S.biome='night'; BIOMES[S.biome].boss='%s'; S.biomeIdx=0; S.room=8; await startFight('boss'); })()" % BOSS); await pg.wait_for_timeout(5000)
    log = []; shot = False
    for rd in range(ROUNDS):
      for k in range(300):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        if await pg.evaluate("['lost','won','post','map'].includes(S.phase)"): break
        await pg.wait_for_timeout(150)
      ph = await pg.evaluate("S.phase")
      if ph != 'hero': log.append('END ' + ph); break
      await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
      info = await pg.evaluate("""(()=>{ const e=S.enemies.find(x=>x.boss); if(!e) return null; const hs=heroList().map(h=>h.hp+'/'+h.maxHp+(h.status.condemned?' C'+h.status.condemned:''));
        return {r:S.round, boss:e.hp+'/'+e.maxHp, ph:e.phase, turn:e.turn, intent:e.intent&&e.intent.name, dmg:e.intent&&e.intent.dmg, st:Object.keys(e.status).map(k=>k+':'+e.status[k]).join(','), layers:e.aegisL&&e.aegisL.join('|'), dec:(e.decrees||[]).join('+'), form:e.form, nx:typeof morNext==='function'&&e.form?morNext(e):null, cnt:S.shiftCount, heroes:hs, n:S.enemies.filter(x=>!x.dead).length}; })()""")
      log.append(json.dumps(info))
      if rd == SHOT and not shot:
        await pg.screenshot(path='/tmp/boss_%s.png' % BOSS); shot = True
      for k in range(60):
        a = await pg.evaluate("JSON.stringify(botStep(0))")
        if a == 'null' or not await pg.evaluate("S.phase==='hero'"): break
        await pg.evaluate("botApply(%s)" % a)
        for j in range(40):
          if not await pg.evaluate("busy()"): break
          await pg.wait_for_timeout(60)
        if await pg.evaluate("S.phase!=='hero'"): break
    print('\n'.join(log)); print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
