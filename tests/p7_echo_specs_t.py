import asyncio, json, sys, re
from playwright.async_api import async_playwright
import lib
COMBOS=[({'knight':'barbarian','mage':'druid','assassin':'thief','ranger':'deadeye'},),({'brawler':'drunkmaster','singer':'popidol','eldritch':'acolyte','assassin':'assassin'},),({'knight':'gladiator','mage':'elemental','assassin':'deathbringer','ranger':'stormweaver'},),({'brawler':'knockout','singer':'melody','eldritch':'dreamweaver','ranger':'rift'},),({'brawler':'nightfighter','singer':'dissrapper','knight':'templar','mage':'celestial'},)]
BAD=re.compile(r'Draw|Energy|enem|Taunt|Retain|Any hero|Self only|\byou\b|\byour\b|Cheer|Might')
async def main():
  hard = len(sys.argv)>1 and sys.argv[1]=='hard'
  async with async_playwright() as p:
    for (specs,) in COMBOS:
      party=list(specs)
      b,pg,errs = await lib.boot(p, party, specs, hp=100, hard=hard, seed=7)
      await pg.wait_for_timeout(6000); await lib.wait_hero(pg)
      await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
      await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); S.actor=S.heroes[S.party[0]]; for(let i=0;i<3&&e.phase===1;i++){ dealDamage(e, Math.round(e.maxHp*.3)); await checkBossPhase(e); } S.actor=null; })()")
      await pg.wait_for_timeout(7000); await lib.wait_hero(pg)
      for rd in range(3):
        r = await pg.evaluate("""(()=>{ const o=[]; for(const e of OMECHO.echoes()){ OMECHO.hoverOpen(e); const t=[...document.querySelectorAll('#omEHover .cdesc')].map(d=>d.innerText.replace(/\\n/g,' / ')); OMECHO.hoverClose();
          o.push({sp:e.echo.spec, pool:e.echo.pool.map(d=>d.k).join(','), n:e.intent.cards.length, t, inc:heroList().map(h=>OMECHO.hitsFor(e,h).reduce((a,b)=>a+b,0)), cap:Math.floor(S.heroes[e.echo.hid].maxHp*(hardOn()?1:.75))}); } return o; })()""")
        for o in r:
          bad=[x for x in o['t'] if BAD.search(x)]
          print(rd, o['sp'], 'cards',o['n'], 'dmg',sum(o['inc']), 'cap',o['cap'], 'BAD' if bad else '', bad[:3])
          if rd==0: print('   ', o['t'])
        await pg.evaluate("(async()=>{ for(const h of heroList()) if(!h.dead && !h.turnDone) await endHeroTurn(h); })()")
        for i in range(120):
          await pg.wait_for_timeout(500)
          if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate("heroList().forEach(h=>{h.hp=h.maxHp; updateUnit(h)})")
      print('errs', errs[:4]); await b.close()
asyncio.run(main())
