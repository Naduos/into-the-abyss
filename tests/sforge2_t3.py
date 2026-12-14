"""Soulforger Phase 1: Threat (Area/Multihit/Splash/tote Helden), volle Hand, Solo-Passiv, Bilder. GAME_URL=file:///tmp/sfx/g.html"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = {}
        await pg.evaluate("""() => { sfDefGift('t_off', {name:'Test Fury', rarity:'common', type:'block', block:8, art:() => SVG.laurel}, 'templar', 'off'); }""")
        R['full'] = await pg.evaluate("""() => { const h = S.heroes.knight; while(h.hand.length < 10) h.hand.push(newCard('strike')); const n0 = h.discard.length; const c = sfDeliverGift('knight','off','N'); return {hand:h.hand.length, disc:h.discard.length-n0, full:c&&c.sfFull}; }""")
        R['threat'] = await pg.evaluate("""() => { const E = S.enemies.filter(e=>!e.dead); const out = {};
          const run = (name, intents) => { E.forEach((e,i)=>{ e.intent = intents[i] || {name:'x'}; e.intentDone=false; e.frozen=false; e.mindStun=false; });
            const m = sfSnapTake(); out[name] = Object.fromEntries(Object.entries(m.h).map(([k,v])=>[k,[v.dmg,v.hits,v.attacks,v.maxHit,v.deb,v.inDanger]])); };
          run('aoe', [{name:'a', dmg:10, atk:'aoe'}]);
          run('multi', [{name:'m', dmg:4, hits:3, tgt:'knight', atk:'normal'}]);
          run('splash', [{name:'s', dmg:10, atk:'splash', tgt:'mage'}]);
          run('two', [{name:'a', dmg:30, tgt:'knight', atk:'normal'},{name:'b', dmg:12, tgt:'knight', atk:'normal'}]);
          run('debuff', [{name:'d', weak:1, atk:'aoe'}]);
          S.heroes.mage.dead = true; run('deadmage', [{name:'a', dmg:10, atk:'aoe'}]); S.heroes.mage.dead = false;
          return out; }""")
        # Passiv-Ziel: knight 30+12 von 70 = In Danger? 42/70=60%
        R['passive'] = await pg.evaluate("""() => { heroList().forEach(h=>h.block=0); const E = S.enemies.filter(e=>!e.dead); E.forEach((e,i)=>{ e.intent = i==0?{name:'a',dmg:30,tgt:'knight',atk:'normal'}:i==1?{name:'b',dmg:12,tgt:'knight',atk:'normal'}:{name:'x'}; });
          sfSnapTake(); sfPassive(); return heroList().map(h=>[h.id,h.block]); }""")
        await pg.evaluate("updateIncoming(); heroList().forEach(updateUnit)"); await pg.wait_for_timeout(500)
        await pg.evaluate("sfPrepare('knight',{block:6,tiers:[{cond:'dmg>=15',pkg:{block:4}}],gift:'off'}); sfPrepare('ranger',{empower:4,tempered:true})"); await pg.wait_for_timeout(900)
        await pg.screenshot(path='/tmp/soulforger/phase1_status.png')
        el = await pg.query_selector('.unit.hero .s-sfPrep')
        if el: await el.hover(); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/soulforger/phase1_tooltip.png')
        R['errs'] = errs[:5]
        json.dump(R, open('/tmp/soulforger/phase1_t3.json','w'), indent=1); print(json.dumps(R)[:3500])
        await b.close()
asyncio.run(main())
