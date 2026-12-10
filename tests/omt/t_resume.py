import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
E_ = "S.enemies.find(x=>x.key==='b_ommathra')"
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    await ev("OPT.speed=6; c3SlotUse(1)")
    r = await arrive(pg, 2, False, hp=500, bonus=22); chk('[resume] Ablauf bis Kampf (nur echte Aktionen im Kampf)', r['boss'], r)
    await clr(pg)
    FPJ = "JSON.stringify((()=>{const e=%s; return {h:stateHash(), ph:e.phase, hp:e.hp, blk:e.block, R:e.mem&&e.mem.R, fix:e.mem&&e.mem.fix, L:e.mem&&e.mem.L, t:e.mem&&e.mem.t, w:e.mem&&e.mem.w, st:e.status, sh:S.enemies.filter(x=>x.key==='b_omshard').map(x=>x.omHero+x.hp+(x.dead?'d':'')), rd:S.round, it:e.intent&&e.intent.name, rem:heroList().map(h=>h.id+(h.status.omRemembered||0)+(h.status.omFixated||0)), seal:document.querySelectorAll('#hand .omseal').length}})())" % E_
    async def to_phase(n, cap=500):
        for i in range(cap):
            try: await pg.evaluate(STEP)
            except Exception: pass
            await pg.wait_for_timeout(90)
            if await ev("S.phase==='hero' && !busy() && %s.phase>=%d" % (E_, n)): return True
            if await ev("S.phase") in ('won','lost'): return False
        return False
    async def resume():
        await pg.reload(timeout=90000); await pg.wait_for_timeout(1800); await pg.click('#tiCont'); await pg.wait_for_timeout(400)
        try: await pg.click('.c3slot[data-n="1"]')
        except Exception: pass
        for i in range(900):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        await idle(pg); await pg.wait_for_timeout(1200)
    for n in (3, 4):
        ok = await to_phase(n); chk('[resume] Phase %d erreicht mit echten Bot-Aktionen' % n, ok, await ev("S.phase+' '+(%s?%s.phase:'-')" % (E_, E_)))
        if not ok: break
        await idle(pg); await pg.wait_for_timeout(1500)
        if n == 4:  # eine Runde spielen, damit Fixation/Fenster Daten haben
            r0 = await ev("S.round")
            for i in range(200):
                try: await pg.evaluate(STEP)
                except Exception: pass
                await pg.wait_for_timeout(90)
                if await ev("S.round") > r0 + 1 and await ev("S.phase==='hero' && !busy()"): break
            await idle(pg)
        await ev("renderHand()"); a = json.loads(await ev(FPJ)); await shot(pg, 'resume_before_p%d' % n)
        await ev("c3SaveNow()"); await pg.wait_for_timeout(500)
        await resume(); await shot(pg, 'resume_after_p%d' % n)
        if not await ev("!!%s" % E_): chk('[resume] Phase %d: Kampf nach Fortsetzen da' % n, False, await ev("S.phase")); break
        await ev("renderHand()"); b = json.loads(await ev(FPJ))
        diff = {k: (a[k], b[k]) for k in a if a[k] != b[k]}
        chk('[resume] Phase %d: Hash + Gedaechtnis + Kristalle + Fixation identisch nach echtem Fortsetzen' % n, not diff, str(diff)[:500])
    chk('[resume] Keine JS-Fehler', not errs, errs[:3])
    open('/tmp/omt/resume.log','w').write('\n'.join(LOG)); await br.close()
asyncio.run(main())
