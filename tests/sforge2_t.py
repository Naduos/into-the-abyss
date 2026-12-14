"""Soulforger Phase 1 Tests (ev2/c30/sforge2.js). GAME_URL=file:///tmp/x/g.html python3 tests/sforge2_t.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
SETUP = """() => {
  const mk = (key, def) => { CARDS[key] = Object.assign({rarity:'common', char:'soulbinder', spec:'soulforger', cost:0, type:'block', custom:true, token:true, noPool:true, art:() => SVG.laurel}, def); };
  sfDefGift('t_gift_off', {name:'Test Fury', rarity:'common', type:'block', block:8, thorns:2, art:() => SVG.laurel, sfv:{U:{block:11}, F:{block:12}, FU:{block:17}, T:{block:12, thorns:3}}}, 'soulforger', 'off');
  sfDefGift('t_gift_def', {name:'Test Shelter', rarity:'common', type:'block', block:6, art:() => SVG.laurel, sfv:{T:{block:9}}}, 'soulforger', 'def');
  return 1; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = {}
        await pg.evaluate(SETUP)
        R['setup'] = await pg.evaluate("""() => ({round:S.round, phase:S.phase, heroes:heroList().map(h=>h.id+':'+h.spec+':'+h.block), snap:S.sfSnap, enemies:S.enemies.map(e=>e.name+':'+JSON.stringify(e.intent&&{d:e.intent.dmg,h:e.intent.hits,a:e.intent.atk,t:e.intent.tgt}))})""")
        # Passiv: Blockwerte der Helden nach Rundenbeginn
        R['passive_check'] = await pg.evaluate("""() => { const s = S.sfSnap && S.sfSnap.h; return {snap:s, blocks:heroList().map(h=>[h.id,h.block])}; }""")
        # Prepare API
        R['prep'] = await pg.evaluate("""() => { const h = S.heroes.knight; sfPrepare('knight', {block:6, tiers:[{cond:'dmg>=15', pkg:{block:4}}, {cond:'dmg==0', replace:true, pkg:{energy:2}}], gift:'off'}); sfPrepare('mage', {block:5, thorns:2, tempered:true, gift:'def'});
          return {st:S.heroes.knight.status.sfPrep, tip:STATUS.sfPrep.tip(1,S.heroes.knight), n:S.heroes.mage.sfPrep.length}; }""")
        # naechste Runde durchspielen
        await pg.evaluate("S.sfSnap && 0; heroList().forEach(h => { if(!h.dead) dispatch({t:'end', h:h.id}); })")
        for i in range(120):
            if await pg.evaluate("S.phase==='hero' && S.round>=2 && !busy()"): break
            await pg.wait_for_timeout(250)
        R['r2'] = await pg.evaluate("""() => ({round:S.round, snap:S.sfSnap && S.sfSnap.h, blocks:heroList().map(h=>[h.id,h.block,h.status.thorns||0]), hands:heroList().map(h=>[h.id,h.hand.filter(c=>c.sfGift).map(c=>c.key+':'+c.sfv+':'+h.hand.length)]), prep:heroList().map(h=>(h.sfPrep||[]).length), orderOK:1})""")
        await pg.screenshot(path='/tmp/soulforger/phase1_r2.png')
        json.dump(R, open('/tmp/soulforger/phase1_t1.json','w'), indent=1)
        print(json.dumps(R)[:3500]); print('ERRS', errs[:5])
        await b.close()
asyncio.run(main())
