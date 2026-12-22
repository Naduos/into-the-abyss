import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/omt/g.html')
SRC = open('/home/claude/dev/tests/load_into_room.py').read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]
STEP0 = SRC.split('STEP = """')[1].split('"""')[0]
STEP = STEP0.replace("  return ph; })()", """  if(ph==='deeper'){ if(window.__vote && !(S.deeperVote||{})[myRole()]) dispatch({t:'deeper', h:me[0], go:window.__vote==='go'}); return ph; }
  if(ph==='finsanctum'){ return ph; }
  return ph; })()""")
STEP = STEP.replace("if(c){ if((S.round||0)>=2)", "if(c){ if(window.__lp===c.id && window.__lpn>=2){ window.__lpn=0; dispatch({t:'end', h:h.id}); return ph; } window.__lpn=(window.__lp===c.id)?(window.__lpn||0)+1:1; window.__lp=c.id; if((S.round||0)>=2)")
PARTIES = {
 1: (['knight'], {'knight':'templar'}),
 2: (['knight','mage'], {'knight':'templar','mage':'celestial'}),
 4: (['knight','ranger','eldritch','assassin'], {'knight':'templar','ranger':'deadeye','eldritch':'tidecaller','assassin':'thief'}),
 'p4': (['mage','assassin','ranger','knight'], {'mage':'celestial','assassin':'deathbringer','ranger':'deadeye','knight':'templar'}),
}
res = []; LOG = []
def chk(name, ok, info=''):
    s = ('OK   ' if ok else 'FAIL ') + name + (' | ' + str(info)[:600] if info != '' else ''); res.append((name, bool(ok), str(info)[:600])); LOG.append(s); print(s, flush=True)
async def idle(pg, n=300):
    for k in range(n):
        if not await pg.evaluate("busy()"): return True
        await pg.wait_for_timeout(80)
    return False
async def drive(pg, until, n=600):
    for i in range(n):
        try: await pg.evaluate(STEP)
        except Exception: pass
        await pg.wait_for_timeout(100)
        if await pg.evaluate(until): return True
    return False
async def newpage(br, errs, name='h', vid=None, init=True):
    ctx = await br.new_context(viewport={'width':1280,'height':720}, **({'record_video_dir':vid,'record_video_size':{'width':1280,'height':720}} if vid else {}))
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
    pg.on('console', lambda m: errs.append(name + ' C: ' + m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load' not in m.text else None)
    await pg.add_init_script(INIT + f"window.__peer='{name}';")
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME, timeout=90000); await pg.evaluate("localStorage.setItem('abyssFin','1')"); await pg.reload(); await pg.wait_for_timeout(1500)
    return ctx, pg
async def arrive(pg, key, hard=False, hp=140, seed=7, sanct_ops=True, bonus=0):
    """echter Ablauf: Start -> Raum 40 Boss (Khepri) -> Abstimmung Descend Further -> Sanctum (up/rm je Held, Ready) -> Ommathra-Kampf."""
    party, specs = PARTIES[key]
    await pg.evaluate("window.__vote=null")
    await pg.evaluate("dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'%s})" % (seed, json.dumps(party), json.dumps(party), json.dumps(specs), ", difficulty:'hard'" if hard else ''))
    ok = await drive(pg, "S.phase==='map' && !busy()"); await idle(pg)
    hack = "(()=>{ S.room=39; S.biome='citadel'; S.biomeIdx=3; S.biomeFor=30; heroList().forEach(h=>{ h.maxHp=9000; h.hp=9000; h.deck.forEach(c=>{ c.bonusDmg=300; }); }); })()"
    await pg.evaluate(hack)
    await pg.evaluate("S.mapOpts=['boss']; C3SV.snapRoom=null; dispatch({t:'room', type:'boss', h:S.party.filter(mine)[0]})")
    await pg.wait_for_timeout(800)
    ok2 = await drive(pg, "S.phase==='deeper' || S.phase==='lost'", 900); await idle(pg); await pg.wait_for_timeout(1200)
    ph0 = await pg.evaluate("S.phase")
    await pg.evaluate("window.__vote='go'"); ok3 = await drive(pg, "S.phase==='finsanctum'", 200); await idle(pg); await pg.wait_for_timeout(1000)
    ph1 = await pg.evaluate("S.phase+'/'+(S.fin&&S.fin.st)")
    if sanct_ops:
        for hid in party:
            await pg.evaluate("dispatch({t:'finready', op:'up', h:'%s', card:S.heroes['%s'].deck.find(c=>!c.upgraded&&canUpgrade(c)).id})" % (hid, hid)); await pg.wait_for_timeout(250)
            await pg.evaluate("dispatch({t:'finready', op:'rm', h:'%s', card:S.heroes['%s'].deck[0].id})" % (hid, hid)); await pg.wait_for_timeout(250)
    await pg.evaluate("heroList().forEach(h=>{ h.deck.forEach(c=>{ c.bonusDmg=%d; }); h.maxHp=%d; h.hp=h.maxHp; })" % (bonus, hp))
    await pg.evaluate("dispatch({t:'finready', h:'%s'})" % party[0])
    ok4 = await drive(pg, "S.fin && S.fin.st==='boss'", 200)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.wait_for_timeout(150)
    return {'room40':ok2, 'deeper':ph0, 'sanct':ph1, 'boss':ok4, 'phase':await pg.evaluate("S.phase")}
INFO = """(()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); if(!e) return null;
 return {r:S.round, ph:e.phase, hp:e.hp+'/'+e.maxHp, blk:e.block, it:e.intent&&{n:e.intent.name,dmg:e.intent.dmg,hits:e.intent.hits,blk:e.intent.block,tgt:e.intent.tgt,weak:e.intent.weak,vul:e.intent.vulnerable,brittle:e.intent.brittle},
 st:Object.keys(e.status).map(k=>k+':'+e.status[k]).join(','), watched:heroList().filter(h=>h.status.omWatched).map(h=>h.id).join(','), hp_h:heroList().map(h=>h.id+':'+h.hp+'/'+h.maxHp).join(',')}})()"""
async def settle(pg, extra=300):
    await idle(pg); await pg.wait_for_timeout(extra)
async def save(): open('/tmp/omt/last.log','w').write('\n'.join(LOG))
async def give(pg, hid, key, v=None):
    return await pg.evaluate("(()=>{ const h=S.heroes['%s']; const c={...newCard('%s'), ...(%s), gems:[]}; h.hand.push(c); h.energy=Math.min(10,Math.max(h.energy,5)); return c.id; })()" % (hid, key, json.dumps(v or {})))
async def play(pg, hid, key, tgt='boss', v=None):
    cid = await give(pg, hid, key, v)
    await pg.evaluate("""(()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); const t=%s; dispatch({t:'play', h:'%s', card:%d, target:t==='boss'?e.id:(t==='self'?'%s':t)}); })()""" % (json.dumps(tgt), hid, cid, hid))
    await idle(pg)
async def end_round(pg, n=900):
    r0 = await pg.evaluate("S.round")
    await pg.evaluate("heroList().filter(h=>!h.dead&&!h.turnDone).forEach(h=>dispatch({t:'end', h:h.id}))")
    for k in range(n):
        await pg.wait_for_timeout(100)
        ph = await pg.evaluate("S.phase")
        if ph in ('lost','won','post','map','deeper'): return ph
        if await pg.evaluate("S.round") != r0 and ph == 'hero' and not await pg.evaluate("busy()"): return 'hero'
    return 'timeout'
async def hps(pg): return json.loads(await pg.evaluate("JSON.stringify(Object.fromEntries(heroList().map(h=>[h.id,h.hp+(h.block||0)])))"))
async def shot(pg, name): await pg.screenshot(path='/tmp/omt_%s.png' % name)
async def clr(pg): await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
