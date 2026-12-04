# Boss-Rework Screenshots: /tmp/boss_<name>.png mit sichtbarer Mechanik (Morrgan Formvorschau+Shifting, Malgrath Dekret+Condemned, Vaelor Schichten, Khepri Sonnenuhr+Radiance)
# usage: python3 tests/boss2_shots.py game.html [boss ...]
import asyncio, sys, json
from playwright.async_api import async_playwright
GAME = sys.argv[1]; BOSSES = sys.argv[2:] or ['morrgan', 'malgrath', 'vaelor', 'khepri']
PARTY = ['knight', 'mage', 'brawler']
SETUP = {
 'morrgan': "const e=S.enemies.find(x=>x.boss); S.shiftCount=6; shiftForm(e); e.shifts=1; updateUnit(e);",
 'malgrath': "const e=S.enemies.find(x=>x.boss); const hs=heroList(); hs[0].status.condemned=2; hs[1].status.condemned=1; hs.forEach(updateUnit); e.turn=2; e.phase=2; e.status.strength=3; rollIntent(e); for(let k=0;k<2;k++) await summonMinion(e,'imp'); malRename(e); e.decrees=['fealty','silence']; malSync(e); updateUnit(e); S.enemies.forEach(updateUnit); renderHand();",
 'vaelor': "const e=S.enemies.find(x=>x.boss); e.turn=0; rollIntent(e); await enemyAction(e); S.actor=heroList()[0]; dealDamage(e,6); e.turn=1; rollIntent(e); e.status.charging=1; updateUnit(e);",
 'khepri': "const e=S.enemies.find(x=>x.boss); e.turn=1; e.status.sunRad=3; rollIntent(e); e.sunStage='zenith'; updateUnit(e);",
}
async def one(p, boss):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
  pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
  await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
  await pg.evaluate("OPT.speed=8; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
  for k in range(200):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
  await pg.evaluate("(async()=>{ S.biome='night'; BIOMES[S.biome].boss='%s'; S.biomeIdx=0; S.room=8; await startFight('boss'); })()" % boss); await pg.wait_for_timeout(5000)
  for k in range(100):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.wait_for_timeout(200)
  await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
  await pg.evaluate("(async()=>{ %s })()" % SETUP[boss]); await pg.wait_for_timeout(1500)
  await pg.evaluate("document.querySelectorAll('.banner').forEach(x=>x.remove())")
  await pg.screenshot(path='/tmp/boss_%s.png' % boss)
  tip = await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); return [...e.el.querySelectorAll('.status')].map(s=>s.dataset.tip).concat([(e.el.querySelector('.intent')||{}).textContent]) })()")
  print(boss, json.dumps(tip)[:900], 'ERRS', errs[:3]); await b.close()
async def main():
  async with async_playwright() as p:
    for bk in BOSSES: await one(p, bk)
asyncio.run(main())
