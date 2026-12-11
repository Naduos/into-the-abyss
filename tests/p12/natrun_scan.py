"""Natuerlicher Bot-Run (sim_bot2) im Browser bis Phase 'deeper' (Sieg ueber Raum-40-Boss). usage: natrun.py <party:1|2|4> <seed> [hard]; legt Zwischenstand in Slot 1 ab, schreibt /tmp/p12/nat_<n>_<seed>.json (localStorage-Dump)"""
import sys, os, json, time, asyncio; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
BOT1=open('/home/claude/dev/tools/sim_bot.js').read(); BOT2=open('/home/claude/dev/tools/sim_bot2.js').read()
async def natrun(pg, key, seed, hard=False, maxsec=2400, log=print):
    party, specs = PARTIES[key]
    await pg.evaluate("OPT.speed=1e7; c3SlotUse(1)")
    await pg.add_script_tag(content=BOT1); await pg.add_script_tag(content=BOT2)
    await pg.evaluate("window.RUNWON=false; BOTSTATE.hs={}; BOTSTATE.stuck={};")
    specidx = 0
    await pg.evaluate("dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'%s})" % (seed, json.dumps(party), json.dumps(party), json.dumps(specs), ", difficulty:'hard'" if hard else ''))
    t0=time.time(); steps=0; last=0
    while time.time()-t0 < maxsec:
        ph = await pg.evaluate("S.phase")
        if ph == 'deeper' and await pg.evaluate("S.room")<40:
            await pg.evaluate("dispatch({t:'deeper', h:S.party.filter(mine)[0], go:true})"); await pg.wait_for_timeout(300); continue
        if ph in ('deeper','lost','won'): break
        for _ in range(300):
            if not await pg.evaluate("busy()"): break
            await pg.wait_for_timeout(20)
        a = await pg.evaluate("Promise.resolve(botStep(%s)).then(x => JSON.stringify(x === undefined ? null : x))" % json.dumps(list(range(len(party)))))
        if a == 'null': log('botStep null', await pg.evaluate("S.phase+' '+S.room")); break
        await pg.evaluate("botApply(%s)" % a); steps+=1
        if time.time()-last>60: last=time.time(); log('t=%d steps=%d room=%s ph=%s' % (time.time()-t0, steps, await pg.evaluate("S.room"), await pg.evaluate("S.phase")))
    return await pg.evaluate("S.phase"), await pg.evaluate("S.room"), steps, int(time.time()-t0)
async def main():
  key=int(sys.argv[1]); seed=int(sys.argv[2]); hard='hard' in sys.argv
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs)
    r = await natrun(pg, key, seed, hard); print('RESULT', r, errs[:3])
    await br.close()
if __name__=='__main__': asyncio.run(main())
