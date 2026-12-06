# Archimedes ohne Arme: in Phase P (1/2/3) alle Arme toeten, 5 Runden Absichten protokollieren, Statuszeile vs. HP-Leiste messen.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/citdesync/g2.html')
async def run(pg, P, shot):
    await pg.evaluate("S.phase='map'; S.enemies=[]; S.biome='citadel'; S.biomeIdx=0; S.affix=null; S.mapOpts=['boss']; BIOMES.citadel.boss='gearheart'; S.room=8; dispatch({t:'room', type:'boss'})")
    for i in range(80):
        await pg.wait_for_timeout(250)
        if await pg.evaluate("S.phase==='hero' && !busy() && S.enemies.some(e=>e.elk==='gearheart')"): break
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=h.hp=999; updateUnit(h); }); const b=S.enemies.find(e=>e.elk==='gearheart'); b.status.strength=4; b.status.might=1; updateUnit(b)")
    if P >= 2:
        await pg.evaluate("(async()=>{ const b=S.enemies.find(e=>e.elk==='gearheart'); b.hp=Math.round(b.maxHp*.65); b.phase=2; await BOSS_PHASES.b_gearheart[2].enter(b); updateUnit(b); })()"); await pg.wait_for_timeout(1500)
    if P >= 3:
        await pg.evaluate("(async()=>{ const b=S.enemies.find(e=>e.elk==='gearheart'); b.hp=Math.round(b.maxHp*.3); b.phase=3; await BOSS_PHASES.b_gearheart[3].enter(b); updateUnit(b); })()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("(()=>{ for(const e of S.enemies) if(/^arm/.test(e.elk||'') && !e.dead){ e.hp=0; killEnemy(e); } for(const e of S.enemies) if(!e.dead && e.elk==='gearheart'){ e.intentDone=false; rollIntent(e); } })()")
    await pg.wait_for_timeout(1200)
    log = []
    for r in range(5):
        log.append(await pg.evaluate("'r'+S.round+' '+S.enemies.filter(e=>!e.dead).map(e=>(e.elk)+':'+(e.intent&&e.intent.name)+(e.intent&&e.intent.dmg?'('+e.intent.dmg+')':'')).join(' ')+' | hp '+heroList().map(h=>h.hp).join(',')"))
        if r == 0:
            m = await pg.evaluate("(()=>{ const b=S.enemies.find(e=>e.elk==='gearheart'); const r=x=>{const q=b.el.querySelector(x).getBoundingClientRect(); return [Math.round(q.x),Math.round(q.x+q.width)];}; return {bars:r(':scope > .bars'), hp:r('.hp'), st:r('.statuses'), first:(()=>{const s=b.el.querySelector('.statuses .status'); if(!s) return null; const q=s.getBoundingClientRect(); return Math.round(q.x);})()}; })()")
            log.append('statusbar ' + json.dumps(m))
            if shot: await pg.screenshot(path=shot)
        await pg.evaluate("(()=>{ for(const h of heroList()) if(!h.turnDone && !h.dead) dispatch({t:'end', h:h.id}); })()")
        for i in range(200):
            await pg.wait_for_timeout(150)
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
    return log
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.speed=4; dispatch({t:'start', seed:9, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'druid'}, mode:'solo'})")
        for i in range(60):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.wait_for_timeout(300)
        for P in (1, 2, 3):
            L = await run(pg, P, '/tmp/citdesync/noarms_fix.png' if P == 2 else None)
            print('P%d' % P); [print('  ', x[:230]) for x in L]
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
