import asyncio, sys, json
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = """async () => { const sf = S.heroes.soulbinder, K = S.heroes.knight, M = S.heroes.mage;
 const G = (type, tier) => ({id:'x' + Math.random(), type, tier, fleeting:false});
 sf.deck.push({...newCard('sf_ironinstinct'), gems:[G('quenchgem', 6)]});
 sfPrepare('knight', {block:7, tempered:true, tiers:[{cond:'inDanger', pkg:{block:3}}]}, {by:'soulbinder'}); sfPrepare('mage', {gift:'off', giftVar:'FT', giftBlk:4});
 M.sfGiftQ = [{kind:'def', v:'UT', blk:2}]; sf.status.sfSpite = 3; sf.sfUndG = {blk:4}; S.sfSnap = {round:S.round, h:{knight:{dmg:12}}};
 const before = JSON.stringify({k:K.sfPrep, m:M.sfPrep, q:M.sfGiftQ, st:sf.status.sfSpite, ug:sf.sfUndG, gem:sf.deck[sf.deck.length-1].gems[0].type, kst:K.status.sfPrep});
 const t = JSON.parse(JSON.stringify(c3SnapTake()));
 K.sfPrep = []; M.sfPrep = []; M.sfGiftQ = []; sf.status.sfSpite = 0; sf.sfUndG = null; delete K.status.sfPrep;
 const ok = c3SnapApply(t);
 const K2 = S.heroes.knight, M2 = S.heroes.mage, sf2 = S.heroes.soulbinder;
 const after = JSON.stringify({k:K2.sfPrep, m:M2.sfPrep, q:M2.sfGiftQ, st:sf2.status.sfSpite, ug:sf2.sfUndG, gem:sf2.deck[sf2.deck.length-1].gems[0].type, kst:K2.status.sfPrep});
 return {ok, same:before === after, before:before.slice(0,300), after:after.slice(0,300)}; }"""
async def m():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        print(await pg.evaluate(JS), errs[:2]); await b.close()
asyncio.run(m())
