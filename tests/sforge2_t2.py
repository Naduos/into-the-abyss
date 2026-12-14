"""Soulforger Phase 1: Gift-Lebenszyklus, Varianten, volle Hand, Tote, Area/Multihit, Speichern/Laden. GAME_URL=file:///tmp/sfx/g.html"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
SETUP = """() => {
  sfDefGift('t_off', {name:'Test Fury', rarity:'common', type:'block', block:8, thorns:2, art:() => SVG.laurel, sfv:{U:{block:11}, F:{block:12}, FU:{block:17}, T:{block:12, thorns:3}}}, 'templar', 'off');
  sfDefGift('t_def', {name:'Test Shelter', rarity:'common', type:'block', block:6, art:() => SVG.laurel, sfv:{T:{block:9}}}, 'templar', 'def'); return 1; }"""
ENDR = """async () => { for(const h of heroList()) if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id}); }"""
async def nextround(pg, n):
    await pg.evaluate(ENDR)
    for i in range(160):
        if await pg.evaluate(f"S.phase==='hero' && S.round>={n} && !busy()"): return
        await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = {}; await pg.evaluate(SETUP)
        # Varianten-Stats
        R['var'] = await pg.evaluate("""() => { const o = {}; for(const v of ['N','U','F','FU','T']){ const c = {...newCard('t_off'), sfGift:1, sfv:v}; if(v==='U'||v==='FU') c.upgraded=true; if(v==='F'||v==='FU') c.foil=true; if(v==='T') c.tempered=true; const s = stats(c); o[v] = [s.block, s.thorns, s.cost, s.exhaust, cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').trim()]; } return o; }""")
        # Gifts: 2 off + 1 def, Temper-Fall; Runde 1 vormerken
        await pg.evaluate("""() => { sfPrepare('knight', {gift:'off', giftN:2}); sfPrepare('knight', {gift:'def', giftVar:'U'}); }""")
        await nextround(pg, 2)
        R['deliv'] = await pg.evaluate("""() => { const h = S.heroes.knight; return {hand:h.hand.map(c=>c.key+(c.sfv?':'+c.sfv:'')), deck:h.deck.filter(c=>c.sfGift||/^t_/.test(c.key)).length, st:h.status.sfPrep||0}; }""")
        # ungespielt -> Ablage
        await nextround(pg, 3)
        R['r3'] = await pg.evaluate("""() => { const h = S.heroes.knight; const f = a => a.filter(c=>/^t_/.test(c.key)).length; return {hand:f(h.hand), disc:f(h.discard), draw:f(h.draw), van:f(h.vanished||[])}; }""")
        # spielen: eine Gift-Karte aus Hand spielen -> Vanish
        R['play'] = await pg.evaluate("""async () => { const h = S.heroes.knight; let c = h.hand.find(x => /^t_/.test(x.key)); if(!c){ h.hand.push(c = {...newCard('t_off'), sfGift:1, sfv:'N'}); }
          const b0 = h.block, e0 = h.energy; await playCard(h, h.hand.indexOf(c), h); return {dBlock:h.block-b0, dEn:e0-h.energy, van:(h.vanished||[]).some(x=>x===c), inHand:h.hand.includes(c), inDisc:h.discard.includes(c)}; }""")
        # volle Hand
        R['full'] = await pg.evaluate("""() => { const h = S.heroes.mage; while(h.hand.length < 10) h.hand.push(newCard('strike')); const n0 = h.discard.length; sfDeliverGift('mage','off','N'); return {hand:h.hand.length, disc:h.discard.length-n0}; }""")
        # Tote Helden, Prepare auf tote
        R['dead'] = await pg.evaluate("""() => { const h = S.heroes.ranger; sfPrepare('ranger',{block:5}); h.hp = 0; h.dead = true; sfPrepare('ranger',{block:5}); return {n:(h.sfPrep||[]).length}; }""")
        # Save/Load Snapshot
        R['snap'] = await pg.evaluate("""() => { sfPrepare('knight',{block:7,tiers:[{cond:'inDanger',pkg:{block:3}}]}); const t = c3SnapTake(); const d = JSON.stringify(t).length; return {ok:!!t, miss:t.miss, len:d, hasPrep:JSON.stringify(t).includes('inDanger')}; }""")
        # Bedingungen
        R['cond'] = await pg.evaluate("""() => { const m = {dmg:20,hits:3,attacks:2,maxHit:9,deb:true,hp:20,maxHp:50,inDanger:true}; return {a:sfCond('dmg>=15',m), b:sfCond('dmg==0',m), c:sfCond('dmg>=hp',m), d:sfCond('attacks>=2 && maxHit>=10',m), e:sfCond('dmgPct<20',m), f:sfCond('debuffIncoming',m), g:sfCond('inDanger && hits>=3',m)}; }""")
        # Reihenfolge-Log: Passiv, Prepare, Ziehen, Gift
        R['order'] = await pg.evaluate("""async () => { const log = []; const g=gainBlock, d=drawCards, dl=sfDeliverGift; gainBlock = function(u,a,f){ log.push('block:'+u.id+':'+a+':'+(f?'card':'pas')); return g.apply(this,arguments); };
          drawCards = function(h,n){ log.push('draw:'+h.id); return d.apply(this,arguments); }; sfDeliverGift = function(i,k,v){ log.push('gift:'+i); return dl.apply(this,arguments); };
          window.__log = log; window.__restore = () => { gainBlock=g; drawCards=d; sfDeliverGift=dl; }; sfPrepare('mage',{block:4, gift:'off'}); return 1; }""")
        await nextround(pg, 4)
        R['order_log'] = await pg.evaluate("(() => { __restore(); return __log.filter(x=>!x.startsWith('draw')||true).slice(0,14); })()")
        R['errs'] = errs[:5]
        json.dump(R, open('/tmp/soulforger/phase1_t2.json','w'), indent=1); print(json.dumps(R)[:4000])
        await b.close()
asyncio.run(main())
