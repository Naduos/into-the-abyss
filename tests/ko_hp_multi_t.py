# Knockout Champion: +1 Max HP pro Schlag aufs Hauptziel (Hits, Repeats, Thousand Cuts, Bonus-Schlag), max 3 pro Kampf; Splash/Reach zaehlen nicht.
# Aufruf: python3 tests/ko_hp_multi_t.py [game.html] [shot.png]
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'; SHOT = sys.argv[2] if len(sys.argv) > 2 else None
JS = r"""(async () => {
  const h = S.heroes.brawler, out = []; OPT.speed = 20;
  const run = async (name, setup, want) => {
    h.koHpG = {f:S.fight, n:0}; h.status.fury = 10; h.hp = h.maxHp; S.enemies.forEach(e => { e.hp = e.maxHp = 900; e.block = 0; });
    const m0 = h.maxHp; h.koTimes = 0; delete h.status.combo; delete h.status.reach; h.koOver = false; h.koSplashed = false; delete h.status.koSplash;
    const sv = setup(); const pv = koPunchPlan(h, false).strikes;
    await knockoutPunch(h); out.push({name, gain:h.maxHp - m0, n:h.koHpG.n, want, preview:pv, ok:(h.maxHp - m0) === want}); if(sv) sv(); };
  await run('single', () => {}, 1);
  await run('combo2 (3 hits)', () => { h.status.combo = 2; }, 3);
  await run('koTimes 2', () => { h.koTimes = 2; }, 2);
  await run('combo1 x koTimes2 = 4 -> cap 3', () => { h.status.combo = 1; h.koTimes = 2; }, 3);
  await run('bonus punch (15 Fury)', () => { h.status.fury = 15; h.koOverFury = 15; }, 1);   // seit 19.12. mehr Schaden pro Treffer statt Bonus-Schlag
  await run('splash = 1', () => { h.status.koSplash = 1; }, 1);
  await run('reach 2 = 1', () => { h.status.reach = 2; }, 1);
  h.koHpG = {f:S.fight, n:2}; h.status.fury = 10; h.status.combo = 2; const m0 = h.maxHp; await knockoutPunch(h);
  out.push({name:'cap: already 2, 3 hits -> +1', gain:h.maxHp - m0, n:h.koHpG.n, ok:h.maxHp - m0 === 1 && h.koHpG.n === 3});
  h.status.fury = 10; const m1 = h.maxHp; await knockoutPunch(h); out.push({name:'cap reached -> +0', gain:h.maxHp - m1, ok:h.maxHp === m1});
  return out; })()"""
async def main():
  async with async_playwright() as p:
    sys.path.insert(0,'/home/claude/dev/tests'); b, pg, errs = await r40.boot(p, party=['knight','brawler'], seed=21, specs={'knight':'templar','brawler':'knockout'})
    r = await pg.evaluate(JS)
    for x in r: print(('OK  ' if x['ok'] else 'FAIL'), json.dumps(x))
    if SHOT:
      await pg.evaluate("""(()=>{ const h=S.heroes.brawler; h.koHpG={f:S.fight,n:1}; h.status.fury=10; h.status.combo=1; h.koTimes=2; const t=document.getElementById('tip'); t.innerHTML=furyTipHTML(h); t.style.cssText+=';display:block;opacity:1;left:420px;top:10px;position:fixed;z-index:99999'; t.classList.add('on','show'); })()""")
      await pg.wait_for_timeout(300); await pg.screenshot(path=SHOT)
    print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
