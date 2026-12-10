import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/p7/g.html')
async def boot(p, party, specs, hard=False, seed=5, hp=400, fight=True, extra=None, mode='solo'):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    await pg.add_init_script("localStorage.setItem('abyssFin','1')")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
    if extra:
        for f in extra: await pg.add_script_tag(path=f)
    await pg.evaluate("OPT.speed=6; dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'%s'%s})" % (seed, json.dumps(party), json.dumps(party), json.dumps(specs), mode, ", difficulty:'hard'" if hard else ''))
    await wait_hero(pg)
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=%d; h.hp=h.maxHp; })" % hp)
    if fight:
        await pg.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()")
        await pg.wait_for_timeout(2500); await wait_hero(pg)
        await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    return b, pg, errs
async def wait_hero(pg, n=200):
    for k in range(n):
        if await pg.evaluate("S.phase==='hero' && !busy()"): return True
        await pg.wait_for_timeout(150)
    return False
