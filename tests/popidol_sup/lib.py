import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
GAME='file:///tmp/idolsup/t/g.html'
LIB = r"""
window.T = {
  wait: async (n=400) => { for(let i=0;i<n;i++){ if(!busy()) break; await new Promise(r=>setTimeout(r,25)); } await new Promise(r=>setTimeout(r,30)); for(let i=0;i<n;i++){ if(!busy()) break; await new Promise(r=>setTimeout(r,25)); } },
  mk: (key, v) => ({...newCard(key), ...(v||{}), gems:[]}),
  give: (hid, key, v) => { const h=S.heroes[hid]; const c=T.mk(key,v); h.hand.push(c); return c; },
  play: async (hid, key, v, target) => { const c=T.give(hid,key,v); const h=S.heroes[hid]; h.energy=Math.max(h.energy,6); const tt = target && (typeof target==='string'?target:target.id); dispatch({t:'play', h:hid, card:c.id, target:tt||null}); await T.wait(); return c; },
  endRound: async () => { const r0=S.round; for(const h of heroList()) if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id}); for(let i=0;i<1200;i++){ await new Promise(r=>setTimeout(r,50)); if((S.round>r0 && S.phase==='hero' && !busy()) || S.phase==='won'||S.phase==='lost'||S.phase==='reward') break; } await T.wait(); return S.round; },
  idol: () => heroList().find(h=>h.spec==='popidol'),
  ally: (i=0) => heroList().filter(h=>h.spec!=='popidol')[i],
  st: (u,k) => (u.status||{})[k]||0,
  txt: c => cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),
};
"""
async def boot(p, party=['singer','knight','ranger','mage'], seed=9, specs=None, game=GAME):
    sp = {'singer':'popidol'}; sp.update(specs or {})
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: '+m.text) if m.type=='error' else None)
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(game, timeout=180000); await pg.wait_for_timeout(1200)
    specs2 = {c:(sp.get(c) or r40.DEFSPEC.get(c)) for c in party if (sp.get(c) or r40.DEFSPEC.get(c))}
    roles = {k:'host' for k in party}
    await pg.evaluate(f"OPT.speed=8; dispatch({{t:'start', seed:{seed}, roles:{json.dumps(roles)}, party:{json.dumps(party)}, specs:{json.dumps(specs2)}, mode:'solo'}})")
    for k in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(150)
    await pg.evaluate(LIB)
    return b, pg, errs
