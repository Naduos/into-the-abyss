import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *

HK = """(()=>{ if(window.__hkOn) return; window.__hkOn=1; const _x = execute;
  execute = async function(a){ try {
    if(a && a.t==='room' && a.type==='boss' && S.room<39){ S.room=39; S.biome='citadel'; S.biomeIdx=3; S.biomeFor=30; heroList().forEach(h=>{ h.maxHp=9000; h.hp=9000; h.deck.forEach(c=>{ c.bonusDmg=300; }); }); }
    if(a && a.t==='finready' && !a.op){ heroList().forEach(h=>{ h.deck.forEach(c=>{ c.bonusDmg=22; }); h.maxHp=500; h.hp=500; }); }
  } catch(e){ console.error(e); } return _x.apply(this, arguments); }; })()"""
E_ = "S.enemies.find(x=>x.key==='b_ommathra')"
async def arrive2(pg, key, hard=False, hp=140, seed=7, sanct_ops=True, bonus=0):
    """echter Ablauf: Start -> Raum 40 Boss (Khepri) -> Abstimmung Descend Further -> Sanctum (up/rm je Held, Ready) -> Ommathra-Kampf."""
    party, specs = PARTIES[key]
    await pg.evaluate("window.__vote=null")
    await pg.evaluate("dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'%s})" % (seed, json.dumps(party), json.dumps(party), json.dumps(specs), ", difficulty:'hard'" if hard else ''))
    ok = await drive(pg, "S.phase==='map' && !busy()"); await idle(pg)
    await pg.evaluate("S.mapOpts=['boss']; dispatch({t:'room', type:'boss', h:S.party.filter(mine)[0]})")
    await pg.wait_for_timeout(800)
    ok2 = await drive(pg, "S.phase==='deeper' || S.phase==='lost'", 900); await idle(pg); await pg.wait_for_timeout(1200)
    ph0 = await pg.evaluate("S.phase")
    await pg.evaluate("window.__vote='go'"); ok3 = await drive(pg, "S.phase==='finsanctum'", 200); await idle(pg); await pg.wait_for_timeout(1000)
    ph1 = await pg.evaluate("S.phase+'/'+(S.fin&&S.fin.st)")
    if sanct_ops:
        for hid in party:
            await pg.evaluate("dispatch({t:'finready', op:'up', h:'%s', card:S.heroes['%s'].deck.find(c=>!c.upgraded&&canUpgrade(c)).id})" % (hid, hid)); await pg.wait_for_timeout(250)
            await pg.evaluate("dispatch({t:'finready', op:'rm', h:'%s', card:S.heroes['%s'].deck[0].id})" % (hid, hid)); await pg.wait_for_timeout(250)
    await pg.evaluate("dispatch({t:'finready', h:'%s'})" % party[0])
    ok4 = await drive(pg, "S.fin && S.fin.st==='boss'", 200)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.wait_for_timeout(150)
    return {'room40':ok2, 'deeper':ph0, 'sanct':ph1, 'boss':ok4, 'phase':await pg.evaluate("S.phase")}
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    await ev("OPT.speed=6; c3SlotUse(1)")
    await ev(HK); r = await arrive2(pg, 2, False); chk('[resume] Ablauf bis Kampf (nur echte Aktionen im Kampf)', r['boss'], r)
    await clr(pg)
    FPJ = "JSON.stringify((()=>{const e=%s; return {h:stateHash(), ph:e.phase, hp:e.hp, blk:e.block, R:e.mem&&e.mem.R, fix:e.mem&&e.mem.fix, L:e.mem&&e.mem.L, t:e.mem&&e.mem.t, w:e.mem&&e.mem.w, st:e.status, sh:S.enemies.filter(x=>x.key==='b_omshard').map(x=>x.omHero+x.hp+(x.dead?'d':'')), rd:S.round, it:e.intent&&e.intent.name, rem:heroList().map(h=>h.id+(h.status.omRemembered||0)+(h.status.omFixated||0)), seal:document.querySelectorAll('#hand .omseal').length, ech:S.enemies.filter(x=>/^b_echo/.test(x.key)).map(x=>[x.key,x.hp,x.block,x.dead?1:0,JSON.stringify(x.intent||null).length,JSON.stringify(x.status)]), hh:heroList().map(h=>[h.id,h.hp,h.block,h.energy,(h.hand||[]).map(c=>c.key+(c.gems||[]).length).join('/')]) }})())" % E_
    async def to_phase(n, cap=1500):
        for i in range(cap):
            try: await pg.evaluate(STEP)
            except Exception: pass
            await pg.wait_for_timeout(90)
            if await ev("S.phase==='hero' && !busy() && %s.phase>=%d && (%d>1 || S.round>=2)" % (E_, n, n)): return True
            if await ev("S.phase") in ('won','lost'): return False
        return False
    async def resume():
        await pg.reload(timeout=90000); await pg.wait_for_timeout(1800); await pg.evaluate(HK); await pg.wait_for_timeout(3000)
        print('TITLE', await pg.evaluate("!!document.getElementById('tiCont')"), await pg.evaluate("JSON.stringify(c3SlotList().map(x=>[x.n,!!x.sv, x.sv&&x.sv.room]))"), await pg.evaluate("document.body.innerText.slice(0,300).replace(/\\s+/g,' ')"), flush=True); await pg.screenshot(path='/tmp/p12_dbg_title2.png')
        if not await pg.evaluate("!!document.getElementById('tiCont')"):
            print('NOCONT keys', await pg.evaluate("Object.keys(localStorage).map(k=>k+':'+localStorage[k].length)"), await pg.evaluate("(localStorage.getItem('abyssLog')||'').slice(-900)"), flush=True)
        await pg.click('#tiCont'); await pg.wait_for_timeout(400)
        try: await pg.click('.c3slot[data-n="1"]')
        except Exception: pass
        for i in range(900):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        await idle(pg); await pg.wait_for_timeout(1200)
    for n in (1, 2, 3, 4):
        ok = await to_phase(n); chk('[resume] Phase %d erreicht mit echten Bot-Aktionen' % n, ok, await ev("JSON.stringify({p:S.phase, r:S.round, b:S.enemies.map(e=>e.key+':'+e.hp+'/'+e.phase), busy:busy(), hand:heroList().map(h=>h.hand.length+'/'+h.energy+'/'+h.turnDone)})"))
        if not ok: break
        await idle(pg); await pg.wait_for_timeout(1500)
        if n in (1, 2, 4):  # eine Runde spielen, damit Fixation/Fenster Daten haben
            r0 = await ev("S.round")
            for i in range(200):
                try: await pg.evaluate(STEP)
                except Exception: pass
                await pg.wait_for_timeout(90)
                if await ev("S.round") > r0 + 1 and await ev("S.phase==='hero' && !busy()"): break
            await idle(pg)
        await ev("renderHand()"); a = json.loads(await ev(FPJ)); await shot(pg, 'resume_before_p%d' % n)
        await ev("c3SaveNow()"); await pg.wait_for_timeout(500)
        print('LS before reload', await ev("Object.keys(localStorage).filter(k=>/abyssSlot/.test(k)).map(k=>k+':'+localStorage[k].length)"), flush=True)
        await resume(); await shot(pg, 'resume_after_p%d' % n)
        print('LS after resume', await ev("Object.keys(localStorage).filter(k=>/abyssSlot|abyssAlive/.test(k)).map(k=>k+':'+localStorage[k].length)"), await ev("S.phase+' '+S.room+' '+C3SV.slot"), flush=True)
        if not await ev("!!%s" % E_): chk('[resume] Phase %d: Kampf nach Fortsetzen da' % n, False, await ev("S.phase")); break
        await ev("renderHand()"); b = json.loads(await ev(FPJ))
        diff = {k: (a[k], b[k]) for k in a if a[k] != b[k]}
        chk('[resume] Phase %d: Hash + Gedaechtnis + Kristalle + Fixation identisch nach echtem Fortsetzen' % n, not diff, str(diff)[:500])
    chk('[resume] Keine JS-Fehler', not errs, errs[:3])
    open('/tmp/omt/resume.log','w').write('\n'.join(LOG)); await br.close()
asyncio.run(main())
