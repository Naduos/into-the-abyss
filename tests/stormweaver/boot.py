import asyncio, json, sys
sys.path.insert(0,'/home/claude/dev/tests'); sys.path.insert(0,'/tmp')
import r40
from playwright.async_api import async_playwright
GAME='file:///tmp/swt/g.html'
async def boot(p, party=['ranger'], specs=None, seed=21, mode='solo'):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.on('console', lambda m: errs.append('C:'+m.text[:300]) if m.type=='error' else None)
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(GAME); await pg.wait_for_timeout(1200)
    specs = specs or {'ranger':'stormweaver'}
    roles = {k:'host' for k in party}
    await pg.evaluate("OPT.speed=5; dispatch(%s)" % json.dumps({'t':'start','seed':seed,'roles':roles,'party':party,'specs':specs,'mode':mode}))
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(100)
    return b, pg, errs
async def run(js, party=['ranger'], specs=None, out=None, seed=21):
    async with async_playwright() as p:
        b, pg, errs = await boot(p, party, specs, seed)
        r = await pg.evaluate("(async()=>{"+js+"})()")
        e2 = await pg.evaluate("window.__errs||[]") if False else []
        await b.close()
    if out: open(out,'w').write(json.dumps(r, indent=1, default=str, ensure_ascii=False))
    return r, errs
if __name__=='__main__':
    js = open(sys.argv[1]).read(); out = sys.argv[2]
    party = json.loads(sys.argv[3]) if len(sys.argv)>3 else ['ranger']
    specs = json.loads(sys.argv[4]) if len(sys.argv)>4 else None
    r, errs = asyncio.run(run(js, party, specs, out))
    print('ERRS', errs[:8]); print('wrote', out)
