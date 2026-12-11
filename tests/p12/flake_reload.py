import sys, asyncio, json; sys.path.insert(0,'/home/claude/dev/tests/omt')
src=open('/home/claude/dev/tests/omt/t_resume2.py').read(); exec(src[:src.index('async def main')])
N=int(sys.argv[1]); TAG=sys.argv[2]
async def one(p, i):
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await br.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page()
    await pg.add_init_script(INIT+"window.__peer='host';")   # kein FIN-Flag
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
    await pg.evaluate("OPT.speed=6; c3SlotUse(1)")
    party, specs = PARTIES[2]
    await pg.evaluate("dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'})" % (i+3, json.dumps(party), json.dumps(party), json.dumps(specs)))
    await drive(pg, "S.phase==='map' && !busy()", 300); await idle(pg)
    for k in range(40):
        try: await pg.evaluate(STEP)
        except Exception: pass
        await pg.wait_for_timeout(60)
    await idle(pg); await pg.evaluate("c3SaveNow()"); await pg.wait_for_timeout(300)
    before = await pg.evaluate("Object.keys(localStorage).length")
    res=[]
    for rl in range(3):
        await pg.reload(); await pg.wait_for_timeout(1800 if rl==0 else 1200)
        res.append((await pg.evaluate("Object.keys(localStorage).length"), await pg.evaluate("!!document.getElementById('tiCont')")))
    print(TAG, i, 'keys before', before, 'after reloads', res, flush=True)
    await br.close()
async def main():
    async with async_playwright() as p:
        for i in range(N): await one(p, i)
asyncio.run(main())
