# Strings (Grand Marionettist) cleansable? Aufruf: GAME=/tmp/ts/g.html python3 tests/strings_cleanse_t.py  (Ausgabe /tmp/strings_res.txt)
import asyncio, os, sys, json
sys.path.insert(0, '/home/claude/dev/tests')
import ach_lib
CASES = [('astralremedy', 'Astral Remedy (remove 1 debuff)'), ('cleansingray', 'Cleansing Ray (cleanse all)'), ('icebath', 'Ice Bath (cleanseN 2)'),
         ('indomitable', 'Indomitable (kx cleanse)'), ('holyrecovery', 'Holy Recovery (cleanseTgt)'), ('wobblyfort', 'Wobbly Fortress (cleanseSelf)'),
         ('leanback', 'Lean Back (cleanseN 2)'), ('gaiaembrace', "Gaia's Embrace (cleanseAll)")]
PLAY = """async (id, up) => { const h = TT.hero(); h.energy = 10; h.status.strings = 3; updateUnit(h);
  const c = newCard(id); if(up) c.upgraded = true; h.hand.push(c); const before = h.status.strings || 0;
  dispatch({t:'play', h:h.id, card:c.id, target:h.id}); await TT.idle(); return [before, h.status.strings || 0]; }"""
async def main():
    p, b, pg, errs = await ach_lib.launch()
    await pg.evaluate("async()=>{await TT.boot(['mage'],{specs:['celestial']}); await TT.idle();}")
    await pg.evaluate("async()=>{await TT.eliteFight('marionettist');}")
    info = await pg.evaluate("()=>[S.enemies.map(e=>e.elk), S.phase]"); print(info)
    out = [str(info)]
    # Tangle echt auslosen
    r = await pg.evaluate("""async()=>{ const E0=S.enemies.find(x=>x.elk==='marionettist'); const h=TT.hero(); delete h.status.strings;
      for(let i=0;i<14;i++){ E0.intentDone=false; rollIntent(E0); if(E0.intent&&E0.intent.elx==='tangle') break; E0.turn=(E0.turn||1)+1; }
      const ix=E0.intent&&E0.intent.elx; await TT.act(E0); return [ix, h.status.strings||0, h.hp]; }""")
    out.append('tangle: ' + str(r)); print(r)
    await pg.screenshot(path='/tmp/strings_0_applied.png')
    for cid, name in CASES:
        for up in (0, 1):
            r = await pg.evaluate(f"({PLAY})('{cid}', {up})"); out.append(f'{name} up={up}: strings {r[0]} -> {r[1]}'); print(name, up, r)
            if cid == 'astralremedy' and not up:
                pass
    # Screenshot vor/nach Astral Remedy
    await pg.evaluate("async()=>{const h=TT.hero(); h.status.strings=2; updateUnit(h);}"); await pg.wait_for_timeout(300)
    await pg.screenshot(path='/tmp/strings_1_before_cleanse.png')
    await pg.evaluate("async()=>{const h=TT.hero(); h.energy=10; const c=newCard('astralremedy'); h.hand.push(c); dispatch({t:'play',h:h.id,card:c.id,target:h.id}); await TT.idle();}"); await pg.wait_for_timeout(300)
    await pg.screenshot(path='/tmp/strings_2_after_cleanse.png')
    # Warding gem (a) gespielte Karte mit Gem Tier 2 -> Ward-Stapel; (b) Deck-Passiv Tier 6 (einmal pro Kampf)
    TG = """async()=>{ const E0=S.enemies.find(x=>x.elk==='marionettist'); for(let i=0;i<14;i++){ E0.intentDone=false; rollIntent(E0); if(E0.intent&&E0.intent.elx==='tangle') break; E0.turn=(E0.turn||1)+1; } await TT.act(E0); return TT.hero().status.strings||0; }"""
    r = await pg.evaluate("""async()=>{ const h=TT.hero(); delete h.status.strings; h.energy=10; const c=newCard('heavystrike'); c.gems=[{id:991,type:'wardinggem',tier:2}]; h.hand.push(c);
      const e=S.enemies.find(x=>x.elk==='marionettist'); dispatch({t:'play',h:h.id,card:c.id,target:e.id}); await TT.idle(); return [h.status.gmWard||0, h.status.strings||0]; }""")
    out.append('warding gem on played card: ward stacks, strings = ' + str(r)); print(r)
    r2 = await pg.evaluate(TG); r3 = await pg.evaluate(TG)
    out.append(f'Tangle #1 with Ward -> strings {r2}; Tangle #2 -> strings {r3}')
    await pg.screenshot(path='/tmp/strings_3_warding.png')
    r = await pg.evaluate("""async()=>{ const h=TT.hero(); delete h.status.strings; delete h.status.gmWard; const c=newCard('heavystrike'); c.gems=[{id:992,type:'wardinggem',tier:6}]; h.deck.push(c); S.gmWdUsed=0; S.round=Math.max(S.round||1,1); return gmPartyDeck('wardinggem'); }""")
    r2 = await pg.evaluate(TG); r3 = await pg.evaluate(TG)
    out.append(f'deck Warding T6 (copies {r}): Tangle #1 -> strings {r2}; #2 -> {r3}')
    out.append('errs: ' + str(errs[:5]))
    open('/tmp/strings_res.txt', 'w').write('\n'.join(out)); await b.close()
asyncio.run(main())
