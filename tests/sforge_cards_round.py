"""Soulforger Phase 2: echte Runden: Titan, Against All Odds, Nothing Wasted, Spiteforged, Attunement, Routine, Undying, Strike While Hot, Quenching Blow, Masterwork. GAME_URL=... python3 tests/sforge_cards_round.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
async def nextround(pg):
    await pg.evaluate("heroList().forEach(h => { if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id}); })")
    r0 = await pg.evaluate("S.round")
    for i in range(300):
        if await pg.evaluate("S.phase==='hero' && S.round>%d && !busy()" % r0): return True
        await pg.wait_for_timeout(200)
    return False
PLAY = "async ([k, tgt, opt, v]) => { const sf = S.heroes.soulbinder; const c = {...newCard(k), ...(v||{})}; c.gems = []; sf.hand.push(c); sf.energy = 10; S.active = sf.id; await dispatch({t:'play', h:sf.id, card:c.id, target:tgt, opt}); for(let i=0;i<60&&busy();i++) await sleep(50); return c.id; }"
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = {}
        # Runde 1: Powers + Vorbereitungen
        for k, tgt in [('sf_spiteforged', None), ('sf_soulattunement', None), ('sf_nothingwasted', None), ('sf_forgeroutine', None), ('sf_undyingforge', None), ('sf_mastercontingencies', None)]:
            await pg.evaluate("S.heroes.soulbinder.hand = []"); await pg.evaluate(PLAY, [k, tgt, None, {'foil':True}])
        for k, tgt in [('sf_titansprotection', 'knight'), ('sf_againstallodds', 'mage'), ('sf_ironinstinct', 'knight'), ('sf_giftofpower', 'ranger'), ('sf_masterwork', 'mage')]:
            await pg.evaluate("S.heroes.soulbinder.hand = []"); await pg.evaluate(PLAY, [k, tgt, 'def', None])
        R['r1'] = await pg.evaluate("""() => ({st:S.heroes.soulbinder.status, prep:heroList().map(h => [h.id, (h.sfPrep||[]).length, h.block]), mocF:sfMocF()})""")
        await pg.evaluate("heroList().forEach(h => h.block = h.block + 20)")   # Rest-Block fuer Nothing Wasted
        ok = await nextround(pg)
        R['r2'] = await pg.evaluate("""() => ({round:S.round, ok:1, blocks:heroList().map(h => [h.id, h.block, h.status.thorns||0, h.status.empower||0, h.status.sfTitan||0, h.status.sfSurvive||0, h.status.gmWard||0]), gifts:heroList().map(h => [h.id, h.hand.filter(c=>c.sfGift).map(c=>c.key+':'+c.sfv)]), snap:S.sfSnap && Object.entries(S.sfSnap.h).map(([k,v]) => k+':'+v.dmg), prep:heroList().map(h => [h.id,(h.sfPrep||[]).length])})""")
        R['ok'] = ok
        print(json.dumps(R, separators=(",",":"))[:3500]); print('errs', errs[:5]); await b.close()
asyncio.run(main())
