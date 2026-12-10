import asyncio, json, sys
from playwright.async_api import async_playwright
import lib
HARD = len(sys.argv)>1 and sys.argv[1]=='hard'
async def endturn(pg):
  await pg.evaluate("(async()=>{ for(const h of heroList()) if(!h.dead && !h.turnDone) await endHeroTurn(h); })()")
  for i in range(160):
    await pg.wait_for_timeout(500)
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
async def main():
  async with async_playwright() as p:
    b,pg,errs = await lib.boot(p, ['knight','mage','eldritch'], {'knight':'templar','mage':'celestial','eldritch':'tidecaller'}, hp=120, hard=HARD)
    await pg.wait_for_timeout(6000); await lib.wait_hero(pg)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    await pg.evaluate("(async()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); S.actor=S.heroes.knight; for(let i=0;i<3&&e.phase===1;i++){ dealDamage(e, Math.round(e.maxHp*.3)); await checkBossPhase(e); } S.actor=null; })()")
    await pg.wait_for_timeout(7000); await lib.wait_hero(pg)
    # 1 Immunitaet + 75 %
    r = await pg.evaluate("""(()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'), K=S.heroes.knight, M=S.heroes.mage; const E=OMECHO.echoes().find(x=>x.echo.hid==='knight');
      S.actor=K; const h0=E.hp; dealDamage(E,10); const imm=h0-E.hp; S.actor=M; const h1=E.hp; dealDamage(E,10); const other=h1-E.hp;
      B.block=0; B.bsShield=0; S.actor=K; const b0=B.hp; dealDamage(B,40); const withEcho=b0-B.hp; B.block=0; S.actor=M; const m0=B.hp; dealDamage(B,40); const noEcho=m0-B.hp; // Mage hat auch ein Echo
      S.actor=null; return {imm,other,withEcho,withEchoMage:noEcho, tip:STATUS.omReflection.tip(1,E)}; })()""")
    print('immun/75', r)
    # 2 Vorschau == Schaden (Boss neutralisieren)
    for rd in range(3):
      r = await pg.evaluate("""(async()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); heroList().forEach(h=>{h.block=0;h.hp=h.maxHp=120; delete h.status.thorns; updateUnit(h);});
        B.intentDone=true; B.hp=Math.max(B.hp, Math.floor(B.maxHp*.6)); queueIncoming(); await sleep(250);
        const pre=OMECHO.echoes().map(e=>heroList().map(h=>OMECHO.hitsFor(e,h).reduce((a,b)=>a+b,0)));
        const inc=heroList().map(h=>incomingFor(h)); return {pre:heroList().map((h,i)=>pre.reduce((a,x)=>a+x[i],0)), inc}; })()""")
      await endturn(pg)
      loss = await pg.evaluate("heroList().map(h=>h.maxHp-h.hp)")
      print('round',rd,'Vorschau',r['pre'],'incomingFor',r['inc'],'tatsaechlich',loss, 'echo hp', await pg.evaluate("OMECHO.echoes().map(e=>e.hp)"))
    print(await pg.evaluate("(()=>{ const x=c3SnapEnc(S); return x.miss.slice(0,5); })()"))
    # 3 Revive
    r = await pg.evaluate("""(async()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); const E=OMECHO.echoes().find(x=>x.echo.hid==='mage'); S.actor=S.heroes.knight; dealDamage(E,999); killEnemy(E); S.actor=null; const n0=OMECHO.echoes().length;
      B.intent={...B.intent, omx:'reflect', block:1}; B.intentDone=false; await enemyAction(B); return {n0, n1:OMECHO.echoes().length, lives:OMECHO.echoes().map(e=>e.echo.lives)}; })()""")
    print('revive', r)
    # 4 Lock 50 %
    r = await pg.evaluate("""(async()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); S.actor=S.heroes.knight; B.block=0; B.status.omUnraveling=0; for(let i=0;i<4&&B.phase===2;i++){ B.hp=Math.floor(B.maxHp*.49); await checkBossPhase(B); } S.actor=null; return {ph:B.phase, echoes:OMECHO.echoes().length, units:document.querySelectorAll('.om-echo-unit:not(.fled)').length}; })()""")
    print('lock50', r)
    await pg.wait_for_timeout(5000); print(errs[:5]); await b.close()
asyncio.run(main())
