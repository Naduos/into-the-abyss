import asyncio, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from startrun import DEFSPEC, start_run
from playwright.async_api import async_playwright
STEP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'latejoin.py')).read().split('STEP = """')[1].split('"""')[0]
async def boot(p, party=['knight','mage','assassin','ranger'], seed=21, specs=None):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(__import__('os').environ.get('GAME_URL','file:///home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3"); await start_run(pg, seed, specs, party)
    for k in range(120):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(200)
    return b, pg, errs
async def wq(pg):
    for i in range(200):
        if not await pg.evaluate("busy()"): return
        await pg.wait_for_timeout(50)
