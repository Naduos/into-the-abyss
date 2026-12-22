# Druid Start-Spirits: Save/Load (Aktionslog traegt spirits), Start ohne Angabe (Seed-Fallback), gelöschte Karten nicht im Pool
import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_function('typeof HSEL!=="undefined"', timeout=30000); await pg.wait_for_timeout(1000)
        await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:42, roles:{mage:'host'}, party:['mage'], specs:{mage:'druid'}, spirits:{mage:['deer','raven']}, mode:'solo'})")
        await pg.wait_for_timeout(1500)
        for i in range(12):
            await pg.evaluate("(()=>{ const ph=S.phase; if(busy()) return; if(ph==='biome' && !(S.biomeOk||{}).host) dispatch({t:'biomego', h:'mage'}); if(ph==='map') dispatch({t:'room', type:S.mapOpts[0], h:'mage'}); })()"); await pg.wait_for_timeout(300)
        before = await pg.evaluate("({dsp:S.heroes.mage.dsp, deck:S.heroes.mage.deck.map(c=>c.key).join(','), h:stateHash(), ph:S.phase})")
        await pg.evaluate("c3SaveNow()"); await pg.wait_for_timeout(500)
        sv = await pg.evaluate("(()=>{ const r = c3SaveRead(C3SV.slot||1); return r && JSON.stringify({sp:r.acts[0].spirits, n:r.n, hash:r.hash}); })()")
        print('before', before, '\nsave', sv)
        await pg.reload(); await pg.wait_for_function('typeof HSEL!=="undefined"', timeout=30000); await pg.wait_for_timeout(1500)
        await pg.evaluate("c3ResumeRun()"); await pg.wait_for_timeout(5000)
        after = await pg.evaluate("({run:S.runActive, dsp:S.heroes.mage && S.heroes.mage.dsp, deck:S.heroes.mage && S.heroes.mage.deck.map(c=>c.key).join(','), h:stateHash(), ph:S.phase})")
        print('after ', after, '| same deck:', after['deck'] == before['deck'], 'same hash:', after['h'] == before['h'])
        # Start ohne spirits -> Seed-Fallback, deterministisch
        r = await pg.evaluate("""(()=>{ const out=[]; for(const sd of [1,2,3,1]){ C3DS.run={}; C3DS.seed=sd; const h={id:'mage',status:{},deck:[]}; S.heroes={mage:h}; S.party=['mage']; applySpec(h,'druid'); out.push(h.dsp.join('+')+':'+h.deck.length); } return out; })()""")
        print('fallback', r)
        # Pool: 10000 Ziehungen
        r = await pg.evaluate("""(()=>{ const pool=Object.keys(CARDS).filter(k=>{const c=CARDS[k]; return !c.noPool && !c.token;}); const bad=['spiritstrike','regrowth']; 
          let hit=0; let fn = typeof rewardPool==='function'?rewardPool:null; return JSON.stringify({exists:bad.map(k=>!!CARDS[k]), poolHas:bad.map(k=>pool.includes(k)), fn:!!fn}); })()""")
        print('pool', r)
        await b.close(); print('errs', errs[:3])
asyncio.run(main())
