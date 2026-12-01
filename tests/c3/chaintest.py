import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:5, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    await pg.evaluate("(async()=>{ S.biome='night'; await startFight('boss'); })()"); await pg.wait_for_timeout(7000)
    for k in range(60):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(200)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    # Vorschau: Riesenkarte auf der Hand
    r = await pg.evaluate("""(async()=>{ const e=S.enemies.find(x=>x.boss); const h=heroList()[0]; S.active=h.id;
      const k=Object.keys(CARDS).find(k=>CARDS[k].char==='knight'&&CARDS[k].type==='attack'&&CARDS[k].dmg&&!CARDS[k].aoe&&!CARDS[k].custom);
      const c=newCard(k); c.gems=[{id:1,type:'damage',tier:5,fleeting:false},{id:2,type:'damage',tier:5,fleeting:false},{id:3,type:'damage',tier:5,fleeting:false}]; h.hand.push(c); h.energy=9; e.block=0; e.hp=170; e._bsN=null; updateUnit(e);
      const s0=stats(c).dmg; DRAG.active=true; await dmgPreviewStart(h,c); await new Promise(r=>setTimeout(r,800));
      const el=e.el.querySelector('.dmgprev'); const res={card:CARDS[k].name, cardDmg:s0, hp:e.hp, cap:c3BossCapHp(e), prevTxt:el&&el.textContent, chainIcon:!!(el&&el.classList.contains('chainprev'))};
      return res; })()""")
    print('preview', r); await pg.screenshot(path='/tmp/chainprev.png')
    await pg.evaluate("DRAG.active=false; dmgPreviewClear()")
    print('dotprev', await pg.evaluate("(()=>{ const e=S.enemies.find(x=>x.boss); e.status.poison=500; e.status.burn=10; updateUnit(e); const t=e.el.querySelector('.hp').dataset.tip; delete e.status.poison; delete e.status.burn; updateUnit(e); return [e.hp, t]; })()"))
    # Riesentreffer, dann Gift-Tick, Burn-Tick
    r = await pg.evaluate("""(async()=>{ const e=S.enemies.find(x=>x.boss); const out=[]; const T=c3BossThr(e);
      S.actor=heroList()[0]; dealDamage(e, 9999); S.actor=null; out.push(['hit', e.hp, Math.floor(e.maxHp*T[0]/100)]);
      await new Promise(r=>setTimeout(r,2500));
      loseHP(e, 9999, 'poison-f'); out.push(['poison', e.hp, Math.floor(e.maxHp*T[1]/100)]);
      await new Promise(r=>setTimeout(r,2500));
      loseHP(e, 9999, 'burn-f'); out.push(['burn', e.hp, 'dead?', e.dead]);
      return out; })()""")
    print('caps', r, errs[:3]); await b.close()
asyncio.run(main())
