# Taunt gegen Archimedes: Front-Held mit Taunt, Runde mit Haul (Grabber+Saw) und Saw+Cannon, P1-P3. Prueft Ziele (Vorschau) und tatsaechlichen Schaden.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/citdesync/g2.html')
TG = "(()=>{ const o={}; for(const e of S.enemies) if(!e.dead && e.intent && e.intent.dmg) o[e.elk+':'+e.intent.name]=atkTargets(e,e.intent).map(([h,f])=>h.id+(f!==1?'*'+f:'')).join('+'); return JSON.stringify(o); })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate("OPT.speed=4; dispatch({t:'start', seed:9, roles:{brawler:'host',mage:'host',ranger:'host'}, party:['brawler','mage','ranger'], specs:{brawler:'nightfighter',mage:'druid',ranger:'rift'}, mode:'solo'})")
        for i in range(60):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.wait_for_timeout(300)
        ok = True
        for P in (1, 2, 3):
            await pg.evaluate("S.phase='map'; S.enemies=[]; S.biome='citadel'; S.biomeIdx=0; S.affix=null; S.mapOpts=['boss']; BIOMES.citadel.boss='gearheart'; S.room=8; dispatch({t:'room', type:'boss'})")
            for i in range(80):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("S.phase==='hero' && !busy() && S.enemies.some(e=>e.elk==='gearheart')"): break
            await pg.evaluate("heroList().forEach(h=>{ h.maxHp=h.hp=999; updateUnit(h); }); S.enemies.forEach(e=>{ e.maxHp=e.hp=e.hp*5; updateUnit(e); })")
            if P >= 2: await pg.evaluate("(async()=>{ const b=S.enemies.find(e=>e.elk==='gearheart'); b.hp=Math.round(b.maxHp*.65); b.phase=2; await BOSS_PHASES.b_gearheart[2].enter(b); })()"); await pg.wait_for_timeout(1500)
            if P >= 3: await pg.evaluate("(async()=>{ const b=S.enemies.find(e=>e.elk==='gearheart'); b.hp=Math.round(b.maxHp*.3); b.phase=3; await BOSS_PHASES.b_gearheart[3].enter(b); })()"); await pg.wait_for_timeout(1500)
            for r in range(4):
                front = await pg.evaluate("formationLiving()[0].id")
                await pg.evaluate("(()=>{ const h=formationLiving()[0]; h.status.taunt=3; updateUnit(h); for(const e of S.enemies) if(!e.dead && e.elk!=='gearcore'){ e.intentDone=false; rollIntent(e); } })()")
                tg = json.loads(await pg.evaluate(TG)); f0 = await pg.evaluate("formationOrder().join(',')"); hp0 = await pg.evaluate("heroList().map(h=>h.id+':'+h.hp).join(',')")
                if P == 1 and r == 1:
                    await pg.evaluate("(()=>{ const s=S.enemies.find(e=>e.elk==='armsaw'); showAtkArrows(s); })()"); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/citdesync/taunt_fix.png'); await pg.evaluate("hideAtkArrows()")
                await pg.evaluate("(()=>{ for(const h of heroList()) if(!h.turnDone && !h.dead) dispatch({t:'end', h:h.id}); })()")
                for i in range(200):
                    await pg.wait_for_timeout(150)
                    if await pg.evaluate("S.phase==='hero' && !busy()"): break
                await pg.wait_for_timeout(600)
                hp1 = await pg.evaluate("heroList().map(h=>h.id+':'+h.hp).join(',')"); f1 = await pg.evaluate("formationOrder().join(',')")
                # Einzelziele muessen auf front liegen (Area ausgenommen); Formation darf sich mit Taunt nicht aendern
                single = {k: v for k, v in tg.items() if not any(x in k for x in ('Spark Spray', 'Meltdown', 'Dome Pulse'))}
                bad = [k for k, v in single.items() if v.split('+')[0].split('*')[0] != front]
                if bad or f0 != f1: ok = False
                print(f'P{P} r{r} front={front} targets={tg} form {f0}->{f1} hp {hp0} -> {hp1} {"BAD "+str(bad) if bad or f0!=f1 else "ok"}')
        print('TAUNT', 'OK' if ok else 'FAIL', 'errs', errs[:3]); await b.close()
asyncio.run(main())
