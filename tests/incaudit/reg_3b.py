# Regression 19.12. (Audit 3b): GAME=/pfad/kopie.html python3 tests/incaudit/reg_3b.py
# 1) Malgrath: Decree of Haste verurteilt beim Zugende -> Royal Execution steht in der Vorschau; kein falscher Taunt-Treffer der Execution.
# 2) Storm Rune-Shaman: Thorns erden Runen waehrend Lightning Storm -> Vorschau 4 statt 5 Blitze (4 Helden, Thorns, 4 Runen).
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ['GAME_URL'] = 'file://' + os.environ.get('GAME', '/home/claude/src/game.html')
import r40
from playwright.async_api import async_playwright
SPAWN = """{ const o=spawnEnemies; spawnEnemies=function(k){ if(window.__F){const f=window.__F; window.__F=null; return f();} return o.apply(this,arguments); }; }"""
async def fight(pg, js):
    await pg.evaluate(js)
    for i in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy() && alive().length>0"): return
        await pg.wait_for_timeout(100)
async def main():
    ok = True
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','assassin','ranger'], 21)
        await pg.evaluate(SPAWN)
        await fight(pg, "S.phase='map'; S.biome='night'; S.room=6; S.mapOpts=['boss']; BIOMES.night.boss='malgrath'; dispatch({t:'room',type:'boss'})")
        r = await pg.evaluate("""()=>{ const e=S.enemies.find(x=>x.boss&&!x.dead); e.phase=2; e.decrees=['haste','steel']; e.malCnt={}; e.malViol={};
          alive().filter(x=>x!==e).forEach(x=>{ x.intent={name:'Idle'}; x.intentDone=true; });
          e.intent={atk:'exec',exec:1,dmg:6,name:'Royal Execution'}; e.intentDone=false; heroList().forEach(h=>{ h.status={}; });
          const ex = attackValue(e, 6); heroList()[0].status.taunt=1;
          const n = heroList().map(h=>{ incomingFor(h); return (h._incHits||[]).slice(); }); e.malCnt=Object.fromEntries(heroList().map(h=>[h.id,3]));
          const n3 = heroList().map(h=>{ incomingFor(h); return (h._incHits||[]).slice(); }); return {ex, n, n3}; }""")
        a = all(h == [r['ex']] for h in r['n']); c = all(h == [] for h in r['n3'])
        print('malgrath haste', 'ok' if a and c else 'FAIL', r); ok &= a and c
        await pg.evaluate("for(const e of S.enemies) if(!e.dead){ e.hp=0; try{killEnemy(e)}catch(x){} }")
        for i in range(100):
            if await pg.evaluate("S.phase==='map' && !busy()"): break
            await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
        await fight(pg, "S.phase='map'; S.biome='mountain'; S.room=6; S.mapOpts=['elite']; window.__F=()=>{const el=BE['runeshaman'], m=roomMult(S.room,'elite'); return {list:biomeEliteUnits(el,m), special:el};}; dispatch({t:'room',type:'elite'})")
        r = await pg.evaluate("""()=>{ const e=alive().find(x=>x.elk==='runeshaman'); (e.elv=e.elv||{}).runes=4; e.elv.hits=0; e.intent={atk:'aoe',dmg:12,hits:5,elx:'storm',name:'Lightning Storm!'}; e.intentDone=false;
          heroList().forEach(h=>{ h.status={thorns:3}; }); incomingFor(heroList()[0]); const t=heroList()[0]._incHits.length;
          heroList().forEach(h=>{ h.status={}; }); incomingFor(heroList()[0]); return {t, n:heroList()[0]._incHits.length}; }""")
        a = r['t'] == 4 and r['n'] == 5
        print('storm thorns', 'ok' if a else 'FAIL', r); ok &= a
        await b.close()
    print('ALL OK' if ok else 'FAILED'); sys.exit(0 if ok else 1)
asyncio.run(main())
