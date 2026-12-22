import asyncio, sys, json
from playwright.async_api import async_playwright
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:7, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})")
    await pg.wait_for_timeout(1500)
    await pg.evaluate("(async()=>{ S.biome='night'; S.affix=null; S.eliteBag=['necromancer']; await startFight('elite'); })()")
    for k in range(80):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(200)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    M = """(()=>{ const side=document.getElementById('enemySide'); const n=S.enemies.find(e=>e.key==='necromancer'&&!e.minion);
      const r=n.el.getBoundingClientRect(); return {necroX:Math.round(r.left+r.width/2), scale:side.style.scale||'1', kids:side.children.length,
      shown:[...side.children].filter(x=>x.offsetParent!==null).length, alive:alive().length}; })()"""
    out=[['start', await pg.evaluate(M)]]
    for cyc in range(6):
      await pg.evaluate("""(async()=>{ const n=S.enemies.find(e=>e.key==='necromancer'&&!e.minion);
        for(const m of S.enemies.filter(e=>e.minion&&!e.dead)){ S.actor=heroList()[0]; dealDamage(m,999); if(m.hp<=0) killEnemy(m); S.actor=null; }
        await new Promise(r=>setTimeout(r,1800));
        await summonMinion(n,'bones'); await summonMinion(n,'bones'); })()""")
      await pg.wait_for_timeout(1500)
      out.append(['cycle%d'%(cyc+1), await pg.evaluate(M)])
    # Minions sterben -> Skalierung soll wieder steigen
    await pg.evaluate("(async()=>{ for(const m of S.enemies.filter(e=>e.minion&&!e.dead)){ S.actor=heroList()[0]; dealDamage(m,999); if(m.hp<=0) killEnemy(m); S.actor=null; } })()")
    await pg.wait_for_timeout(2500); out.append(['minionsDead', await pg.evaluate(M)])
    # viele lebende -> verkleinern, dann sterben -> wieder groß
    await pg.evaluate("(async()=>{ const n=S.enemies.find(e=>e.key==='necromancer'&&!e.minion); for(let i=0;i<4;i++) await summonMinion(n,'bones'); })()")
    await pg.wait_for_timeout(1500); out.append(['full5', await pg.evaluate(M)])
    await pg.evaluate("alive().forEach(e=>e.el.style.minWidth='190px'); fitEnemySide()"); await pg.wait_for_timeout(300); out.append(['full5wide', await pg.evaluate(M)])
    await pg.evaluate("(async()=>{ for(const m of S.enemies.filter(e=>e.minion&&!e.dead)){ S.actor=heroList()[0]; dealDamage(m,999); if(m.hp<=0) killEnemy(m); S.actor=null; } })()")
    await pg.wait_for_timeout(2500); out.append(['allMinionsDead', await pg.evaluate(M)])
    # Restless Dead
    r = await pg.evaluate("""(async()=>{ const n=S.enemies.find(e=>e.key==='necromancer'&&!e.minion); await summonMinion(n,'bones');
      S.affix='restlessDead'; S.restless={}; const m=S.enemies.find(e=>e.minion&&!e.dead); S.actor=heroList()[0]; dealDamage(m,999); if(m.hp<=0) killEnemy(m); S.actor=null;
      await new Promise(r=>setTimeout(r,2500)); const st=getComputedStyle(m.el);
      return {dead:m.dead, hp:m.hp, cls:m.el.className, display:st.display, opacity:st.opacity, w:m.el.offsetWidth}; })()""")
    out.append(['restless', r])
    await pg.evaluate("hideAllScreens(); document.querySelectorAll('.screen,.overlay,.modal').forEach(x=>x.style.display='none')")
    await pg.evaluate("""(()=>{ const h=[...document.querySelectorAll('body *')].find(x=>x.children.length===0&&/choose a Specialization/.test(x.textContent)); let p=h; while(p&&p.parentElement&&p.parentElement!==document.body&&getComputedStyle(p).position!=='fixed'&&getComputedStyle(p).position!=='absolute') p=p.parentElement; if(p) p.style.display='none'; document.querySelectorAll('#playerSide,#arena').forEach(x=>x.style.filter='none'); })()""")
    if SHOT: await pg.screenshot(path=SHOT)
    for o in out: print(json.dumps(o))
    print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
