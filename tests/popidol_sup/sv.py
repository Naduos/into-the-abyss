import asyncio, sys, json
sys.path.insert(0,'/tmp/idolsup/t'); from lib import *
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        await pg.evaluate("OPT.speed=8")
        K = "T.ally(0).id"
        await pg.evaluate("""async()=>{ const I=T.idol(); const c=I.hand.find(c=>c.key==='sgguestspot'); I.energy=5; dispatch({t:'play', h:I.id, card:c.id, target:T.ally(0).id}); await T.wait();
          const c2=I.hand.find(c=>c.key==='sgguestspot'); if(c2){ dispatch({t:'play', h:I.id, card:c2.id, target:T.ally(0).id}); await T.wait(); } }""")
        await pg.evaluate('c3SaveNow()'); await pg.wait_for_timeout(500)
        before = await pg.evaluate("({s:stateStr(), spot:T.ally(0).status.sgSpotT||0, st:JSON.stringify(heroList().map(u=>[u.id,u.status,sgS(u).cheer,u.block])), n:NET.seq, ph:S.phase})")
        sv = await pg.evaluate("(()=>{const s=c3SaveRead(); return s?{n:s.n,room:s.room}:null})()")
        print('before', before['spot'], before['ph'], before['n'], sv)
        await pg.reload(); await pg.wait_for_timeout(1800)
        print('cont', await pg.evaluate("[document.querySelector('#tiCont')?.innerText, localStorage.getItem('abyssSlot1')?.length, C3SV.note]"))
        await pg.click('#tiCont')
        for i in range(400):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(500); await pg.click('text=Slot 1')
        for i in range(100):
            if await pg.evaluate("S.phase==='hero' && typeof heroList==='function' && heroList().length>0 && !C3SV.resuming && !busy()"): break
            await pg.wait_for_timeout(200)
        print('errs', errs[:6], await pg.evaluate('[C3SV.note, C3SV.over, C3SV.done, C3SV.total]'))
        print('state after reload', await pg.evaluate('[S.phase, typeof heroList==="function" && heroList().length, C3SV.resuming, document.getElementById("c3Load")?1:0, (S.party||[]).length]'))
        await pg.evaluate(LIB)
        after = await pg.evaluate("({s:stateStr(), spot:T.ally(0).status.sgSpotT||0, st:JSON.stringify(heroList().map(u=>[u.id,u.status,sgS(u).cheer,u.block])), n:NET.seq, ph:S.phase})")
        print('after', after['spot'], after['ph'], after['n'])
        print('same stateStr', before['s']==after['s'], 'same statuses/cheer/block', before['st']==after['st'])
        if before['st']!=after['st']: print(before['st']); print(after['st'])
        # weiter: Runde beenden, Timed zaehlt herunter
        await pg.evaluate("T.endRound()"); await pg.wait_for_timeout(8000)
        print('after round', await pg.evaluate("[S.round, S.phase, T.ally(0).status.sgSpotT||0]"))
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
