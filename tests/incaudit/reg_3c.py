# Regression 20.12. (Audit 3c): GAME=/pfad/kopie.html python3 tests/incaudit/reg_3c.py
# 2) Hex auf der Hand + Guard: Tooltip-Zahl == echter Verlust (Hex verbraucht Guard vor dem Gegnerzug).
# 3) Kartenvorschau toedlich? HP-Lock (Malgrath-Kette), Nightmare Undying, Restless Dead: Vorschau 'tot' == echt.
# 4) Sleepless Bell: Toll nimmt Block vor allen Treffern -> Vorschau ohne Block.
# 1) Malgrath: Execution-Plakette zeigt anstehende Haste-Verurteilung (+N) und aktualisiert sich, wenn ein Held 3 Karten spielt.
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
        r = await pg.evaluate("""async ()=>{ const e=S.enemies.find(x=>x.boss&&!x.dead); e.phase=2; e.decrees=['haste']; const H=heroList();
          alive().filter(x=>x!==e).forEach(x=>{ x.intent={name:'Idle'}; x.intentDone=true; });
          e.malCnt={[H[1].id]:3}; e.malViol={[H[0].id]:1}; H.forEach(h=>{ h.status={}; }); H[0].status.condemned=1; malSync(e);
          e.intent={atk:'exec',exec:1,dmg:6,name:'Royal Execution'}; e.intentDone=false; H.forEach(updateUnit); updateUnit(e); updateIncoming();
          const txt = () => { const it=e.el.querySelector('.intent'); return it ? it.innerText.replace(/\\s+/g,' ').trim() : ''; };
          const a = txt(), tip = e.el.querySelector('.intent').dataset.tip || '';
          const h = H[2]; S.uiHero = h.id; h.energy = 10; let n = 0;
          for(let k = 0; k < 6 && n < 3; k++){ const i = h.hand.findIndex(c => { const d = cardD(c); return !d.unplayable && d.type !== 'skill' && d.type !== 'block' && (!needsTarget(stats(c)) || alive().length); });
            if(i < 0) break; const c = h.hand[i]; S.actor = h; await playCard(h, i, needsTarget(stats(c)) ? alive().find(x=>x!==e) || e : null); S.actor = null; for(let j=0;j<60 && busy();j++) await sleep(30); n++; }
          await sleep(200); const b2 = txt(); return {a, tip, played:n, cnt:(e.malCnt||{})[h.id], b:b2}; }""")
        a = r['a'].endswith('1 +2') and 'Decree of Haste: +2 more' in r['tip']
        c = r['cnt'] >= 3 and r['b'].endswith('1 +1')
        print('malgrath plate', 'ok' if a else 'FAIL', 'update', 'ok' if c else 'FAIL', r); ok &= a and c
        await b.close()
        b, pg, errs = await r40.boot(p, ['knight','mage','assassin','ranger'], 21)
        await pg.evaluate(SPAWN)
        await fight(pg, "S.phase='map'; S.biome='forest'; S.room=6; S.mapOpts=['normal']; window.__F=()=>{ const m=roomMult(S.room,'normal'); return {list:[makeEnemy(BT['oakshield'], m)], special:null}; }; dispatch({t:'room',type:'normal'})")
        r = await pg.evaluate("""async ()=>{ const e=alive()[0]; e.intent={name:'Branch Bash', atk:'front', dmg:21}; e.intentDone=false; const h=formationLiving()[0];
          h.status={guard:2}; h.block=0; h.hand=h.hand.filter(c=>c.key!=='hex'); h.hand.push(newCard('hex'), newCard('hex')); heroList().forEach(updateUnit); updateIncoming();
          const tip=h.el.querySelector('.hudstack > .incoming:not(.dmgprev)').dataset.tip; const m=tip.match(/Incoming this round: (\\d+) damage/);
          const hp0=h.hp; S.actor=h; await finishHeroTurn(h); S.actor=null; S.phase='hero'; await enemyTurn(); return {pred: m ? +m[1] : -1, real: hp0 - h.hp, tip}; }""")
        a = r['pred'] == r['real'] and r['real'] > 0
        print('hex guard', 'ok' if a else 'FAIL', r); ok &= a
        await b.close()
        b, pg, errs = await r40.boot(p, ['knight','mage','assassin','ranger'], 21)
        await pg.evaluate(SPAWN)
        await fight(pg, "S.phase='map'; S.biome='night'; S.room=6; S.mapOpts=['boss']; BIOMES.night.boss='malgrath'; dispatch({t:'room',type:'boss'})")
        LET = """async (o)=>{ const h=S.heroes.mage, c=newCard('embershot'); h.hand.push(c); h.energy=10; h.status.strength=40; const t=o.boss ? S.enemies.find(x=>x.boss&&!x.dead) : alive().find(x=>!x.boss);
          if(o.boss){ const T=c3BossThr(t); t.hp=Math.floor(t.maxHp*T[0]/100)+2; } else t.hp=3;
          const sim=(await simulatePlay(h.id,c.id,t.id,null))[t.id]; S.actor=h; await playCard(h,h.hand.indexOf(c),t); for(let k=0;k<100&&busy();k++) await sleep(30); S.actor=null;
          delete h.status.strength; return {sim:sim.dead, real:!!t.dead||t.hp<=0, hp:t.hp}; }"""
        r = await pg.evaluate(LET, {'boss':True}); a = r['sim'] is False and r['real'] is False
        print('lock lethal', 'ok' if a else 'FAIL', r); ok &= a
        await pg.evaluate("for(const e of S.enemies) if(!e.dead){ e.hp=0; try{killEnemy(e)}catch(x){} }")
        for i in range(100):
            if await pg.evaluate("S.phase==='map' && !busy()"): break
            await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
        await fight(pg, "S.phase='map'; S.biome='night'; S.room=6; S.difficulty='nightmare'; window.NM_TEST=true; window.__NM_FORCE=['undying']; S.mapOpts=['normal']; window.__F=()=>{ const m=roomMult(S.room,'normal'); return {list:['bonebulwark','bonemage'].map(k=>makeEnemy(BT[k], m)), special:null}; }; dispatch({t:'room',type:'normal'})")
        r = await pg.evaluate(LET, {'boss':False}); a = r['sim'] is False and r['real'] is False
        print('nm undying lethal', 'ok' if a else 'FAIL', r); ok &= a
        await pg.evaluate("window.__NM_FORCE=null; window.NM_TEST=false; S.difficulty='normal'; for(const e of S.enemies) if(!e.dead){ e.nmAfx=[]; e.hp=0; try{killEnemy(e)}catch(x){} }")
        for i in range(100):
            if await pg.evaluate("S.phase==='map' && !busy()"): break
            await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
        await fight(pg, "S.phase='map'; S.biome='night'; S.room=6; ev2Fight({ev:'bell', list:[{be:'bellwarden'}, {be:'thebell'}], special:{name:'The Bell Warden', desc:''}, elite:true})")
        r = await pg.evaluate("""async ()=>{ const w=alive().find(e=>e.elk==='bellwarden'), bl=alive().find(e=>e.elk==='thebell');
          w.intent={name:'Clapper Swing', atk:'front', dmg:13}; w.intentDone=false; bl.intent={elx:'toll', name:'Toll the Bell'}; bl.intentDone=false;
          const h=formationLiving()[0]; h.block=8; h.status={}; heroList().forEach(updateUnit); alive().forEach(updateUnit); updateIncoming();
          const box=h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); const kind=(box.className.match(/safe|broken|hit/)||[''])[0], n=+box.querySelector('b').textContent;
          const hp0=h.hp; S.phase='hero'; await enemyTurn(); return {kind, n, real:hp0-h.hp, blk:h.block}; }""")
        a = r['kind'] == 'hit' and r['n'] == r['real']
        print('bell toll', 'ok' if a else 'FAIL', r); ok &= a
        await b.close()
    print('ALL OK' if ok else 'FAILED'); sys.exit(0 if ok else 1)
asyncio.run(main())
