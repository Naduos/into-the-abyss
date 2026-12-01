import asyncio, json, sys
from playwright.async_api import async_playwright
STEP = open('/tmp/latejoin.py').read().split('STEP = """')[1].split('"""')[0]
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
async def boot(p, party=['knight','mage','assassin','ranger'], seed=21, specs=None):
    specs = {c:(specs or {}).get(c, DEFSPEC[c]) for c in party if c in DEFSPEC}
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(__import__('os').environ.get('GAME_URL','file:///home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    roles = {k:'host' for k in party}
    await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:{seed}, roles:{json.dumps(roles)}, party:{json.dumps(party)}, specs:{json.dumps(specs)}, mode:'solo'}})")
    for k in range(120):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(200)
    return b, pg, errs
async def wq(pg):
    for i in range(200):
        if not await pg.evaluate("busy()"): return
        await pg.wait_for_timeout(50)
