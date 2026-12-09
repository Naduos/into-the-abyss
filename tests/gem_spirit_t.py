"""Test 09.12.: Spirit-Edelstein Epic/Legendary/Prismatic (1/2/3 Spirit-Karten), Spirit Communion, Prismatic-Deckeffekt (Runde 1, nicht Runde 2), Koop-Hash, Bilder /tmp/spiritgem/*.png.
Aufruf: GAME_URL=file://... python3 tests/gem_spirit_t.py"""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from startrun import start_run
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///home/claude/src/game.html')
OUT = '/tmp/spiritgem'; os.makedirs(OUT, exist_ok=True)
async def boot(p, dsf=1):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':1280,'height':720}, device_scale_factor=dsf); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3")
    return b, pg, errs
async def waitb(pg):
    for i in range(100):
        if not await pg.evaluate("busy()"): break
        await pg.wait_for_timeout(80)
async def start(pg, deckcopies=0):
    # deckcopies: so viele Starterkarten (Typ egal) bekommen einen prismatischen Spirit-Stein (Deckeffekt)
    await pg.evaluate("(()=>{ const sp = {mage:'druid'}; dispatch({t:'start', seed:7, roles:{mage:'host'}, party:['mage'], specs:sp, mode:'solo'}); })()")
    await pg.evaluate("(n) => { let k = 0; for(const c of S.heroes.mage.deck){ if(k < n && !CARDS[c.key].spiritCard && CARDS[c.key].type !== 'buff'){ k++; c.gems = [{id:900 + k, type:'spiritgem', tier:6}]; } } }", deckcopies)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    await waitb(pg)
COUNT = "() => { const h = S.heroes.mage; const k = M2_SPIRITS[h.m2.spirit].card; return {spirit:h.m2.spirit, key:k, n:h.hand.filter(c => c.key === k).length, hand:h.hand.length, round:S.round}; }"
PLAYTYPE = """async (arg) => { const [ty, tier, comm] = arg; const h = S.heroes.mage; h.energy = 10; h.hand = h.hand.filter(c => !c.tmp);
  const cand = Object.keys(CARDS).filter(k => CARDS[k].spec === 'druid' && CARDS[k].type === ty && CARDS[k].cost <= 3 && !Object.values(M2_SPIRITS).some(x => x.card === k)); const key = cand[0];
  const c = {...newCard(key), gems:[{id:99, type:'spiritgem', tier}]}; h.hand.push(c);
  if(comm) h.status.communion = 1; else delete h.status.communion;
  const k = M2_SPIRITS[h.m2.spirit].card, before = h.hand.filter(x => x.key === k).length;
  const e = alive()[0]; const a = {t:'play', h:'mage', card:c.id}; if(e) a.target = e.id; dispatch(a);
  for(let i = 0; i < 60; i++){ await sleep(100); if(!busy()) break; }
  return {key:c.key, ty, tier, comm, before, after:h.hand.filter(x => x.key === k).length}; }"""
async def main():
    res = {}; errs_all = []
    async with async_playwright() as p:
        # A: Stufen x Kartentypen x Communion
        out = []
        for tier in (4, 5, 6):
            for ty in ('attack', 'skill', 'block', 'buff'):
                for comm in (0, 1):
                    b, pg, errs = await boot(p); await start(pg)
                    r = await pg.evaluate(PLAYTYPE, [ty, tier, comm]); r['gain'] = r['after'] - r['before'] + (0 if r['ty'] != 'x' else 0)
                    out.append(r); errs_all += errs; await b.close()
        res['A'] = out
        for r in out: print('A', r['tier'], r['ty'], 'comm' if r['comm'] else '    ', r['key'], 'before', r['before'], 'after', r['after'], 'gain', r['gain'])
        # B: Deckeffekt
        for cop in (0, 1, 2, 4):
            b, pg, errs = await boot(p); await start(pg, cop)
            r1 = await pg.evaluate(COUNT); st = await pg.evaluate("S.heroes.mage.status.pdspiritgem || 0")
            await pg.evaluate("dispatch({t:'end', h:'mage'})") if False else None
            await pg.evaluate("dispatch({t:'end', h:'mage'})")
            for k in range(200):
                if await pg.evaluate("S.round===2 && S.phase==='hero' && !busy()"): break
                await pg.evaluate(r40.STEP); await pg.wait_for_timeout(150)
            r2 = await pg.evaluate(COUNT)
            print('B copies', cop, 'status', st, 'R1', r1, 'R2', r2); res['B%d' % cop] = [r1, r2, st]; errs_all += errs; await b.close()
        # C: Koop-Hash zwei Laeufe
        hs = []
        for run in range(2):
            b, pg, errs = await boot(p); await start(pg, 2)
            await pg.evaluate(PLAYTYPE, ['attack', 6, 0]); hs.append(await pg.evaluate("stateStr()")); errs_all += errs; await b.close()
        print('C hash equal:', hs[0] == hs[1], len(hs[0])); res['C'] = hs[0] == hs[1]
        print('JS errors:', errs_all[:5])
if __name__ == "__main__": asyncio.run(main())
