# Spielerweg-Pruefung Nr. 1-30 (General, Difficulty, Abyssal). Aufruf: python3 tests/ach_real_a.py [id,id..]  -> /tmp/achtest/res_a.json
from ach_real_lib import *
K = ['knight']; KM = ['knight', 'mage']; K3 = ['knight', 'mage', 'assassin']; K4 = K3 + ['ranger']
MODS8 = ['tightPockets', 'dimDoses', 'eliteEscort', 'inflation', 'fragileGems', 'abyssCurse', 'shortFuse', 'fogOfWar']   # solo-faehig, x2.67
ALLM = MODS8 + ['loneWolves']
WIN = "await R.winRun();"
LOSE = "await R.loseRun();"
FALL = "await R.fall(heroList()[1]);"
def wins(n, party="['knight']", boot_opts="{}"):
    return f"let w = 0; for(let t = 0; t < {n} + 6 && w < {n}; t++){{ await TT.boot({party}, {boot_opts}); await TT.idle(); ACH.f = achNewF(); if(await R.winRun() === 'won') w++; }} return w;"
def bosses(lst, skip=0):
    return f"for(const b of ({lst}).slice({skip})){{ await R.room('boss', {{biome:b}}); await R.killAll(); await R.advance(['deeper','map','biome','won','lost']); }}"
def elites(lst, skip=0):
    return f"for(const id of ({lst}).slice({skip})){{ await R.room('elite', {{biome:Object.keys(BIOMES).find(b => BIOMES[b].elites.includes(id)) || S.biome, elite:id, n:5}}); await R.killAll(); await R.advance(['map','deeper','won','lost']); }}"
SC = {
 'gen_firstwin': (K, {}, "await R.killAll();", LOSE),
 'gen_runwin': (K, {}, WIN, LOSE),
 'gen_10runs': (K, {}, wins(10), wins(9)),
 'gen_allbiomes': (K, {}, bosses("achListBiomes()"), bosses("achListBiomes()", 1)),
 'gen_allbosses': (K, {}, bosses("achListBiomes()"), bosses("achListBiomes()", 1)),
 'gen_1000cards': (K, {}, "achLoad().prog.gen_1000cards = 999; await R.hit(S.enemies[0]);", "achLoad().prog.gen_1000cards = 998; await R.hit(S.enemies[0]);"),
 'gen_5foil': (K, {}, "TT.hero().deck.slice(0, 5).forEach(c => c.foil = true); await R.room('normal');", "TT.hero().deck.slice(0, 4).forEach(c => c.foil = true); await R.room('normal');"),
 'gen_lean': (K, {}, "const h = TT.hero(); h.deck = h.deck.slice(0, 12); " + WIN, "const h = TT.hero(); h.deck = h.deck.slice(0, 10); while(h.deck.length < 13) h.deck.push(newCard('heavystrike')); " + WIN),
 'gen_hoarder': (K, {}, "const h = TT.hero(); while(h.deck.length < 40) h.deck.push(newCard('heavystrike')); " + WIN, "const h = TT.hero(); while(h.deck.length < 39) h.deck.push(newCard('heavystrike')); " + WIN),
 'gen_fullhouse': (K4, {}, WIN, None),
 'gen_solo': (K, {}, WIN, None),
 'gen_nofall': (KM, {}, WIN, FALL + WIN),
 'diff_normal': (K, {}, WIN, None),
 'diff_hard': (K, {'diff':'hard'}, WIN, None),
 'diff_hard3': (K, {'diff':'hard', 'mods':MODS8[:3]}, WIN, None),
 'diff_everymod': (KM, {}, "for(const m of achListMods()){ await TT.boot(['knight','mage'], {diff:'hard', mods:[m]}); await TT.idle(); ACH.f = achNewF(); await R.winRun(); }", "for(const m of achListMods().slice(1)){ await TT.boot(['knight','mage'], {diff:'hard', mods:[m]}); await TT.idle(); ACH.f = achNewF(); await R.winRun(); }"),
 'diff_5specs': (K, {}, "for(const [c, s] of [['knight','templar'],['knight','barbarian'],['knight','gladiator'],['mage','elemental'],['mage','druid']]){ await TT.boot([c], {diff:'hard', specs:[s]}); await TT.idle(); ACH.f = achNewF(); await R.winRun(); }", "for(const [c, s] of [['knight','templar'],['knight','barbarian'],['knight','gladiator'],['mage','elemental']]){ await TT.boot([c], {diff:'hard', specs:[s]}); await TT.idle(); ACH.f = achNewF(); await R.winRun(); }"),
 'diff_allmods': (KM, {'diff':'hard', 'mods':ALLM}, WIN, None),
 'diff_bossnofall': (KM, {'diff':'hard'}, "await R.room('boss',{biome:'forest'}); await R.killAll();", "await R.room('boss',{biome:'forest'}); " + FALL + " await R.killAll();"),
 'aby_win': (K, {'diff':'hard', 'mods':MODS8}, WIN, None),
 'aby_bosses': (K, {'diff':'hard', 'mods':MODS8}, bosses("achListBiomes()"), bosses("achListBiomes()", 1)),
 'aby_solo': (K, {'diff':'hard', 'mods':MODS8}, WIN, None),
 'aby_nofall': (KM, {'diff':'hard', 'mods':MODS8}, WIN, FALL + WIN),
 'aby_10elites': (K, {'diff':'hard', 'mods':MODS8}, "achLoad().prog.aby_10elites = 9; await R.room('elite',{biome:'forest',elite:'thornwood',n:5}); await R.killAll();", "achLoad().prog.aby_10elites = 8; await R.room('elite',{biome:'forest',elite:'thornwood',n:5}); await R.killAll();"),
 'aby_four': (K4, {'diff':'hard', 'mods':MODS8}, WIN, None),
 'aby_allspecs': (K, {'diff':'hard', 'mods':MODS8}, "achLoad().sets.aby_allspecs = achListSubclasses().filter(s => s !== 'templar'); await R.winRun();", "achLoad().sets.aby_allspecs = achListSubclasses().filter(s => s !== 'templar' && s !== 'barbarian'); await R.winRun();"),
}
NEG_RUN = {
 'gen_fullhouse': (K3, {}, WIN), 'gen_solo': (KM, {}, WIN), 'diff_normal': (K, {'diff':'easy'}, WIN), 'diff_hard': (K, {}, WIN),
 'diff_hard3': (K, {'diff':'hard', 'mods':MODS8[:2]}, WIN), 'diff_allmods': (KM, {'diff':'hard', 'mods':MODS8}, WIN),
 'aby_win': (K, {'diff':'hard', 'mods':MODS8[:3]}, WIN), 'aby_solo': (KM, {'diff':'hard', 'mods':MODS8}, WIN), 'aby_four': (K3, {'diff':'hard', 'mods':MODS8}, WIN),
}
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); res = {}; t0 = time.time()
    for id, (party, opts, pos, neg) in SC.items():
        if only and id not in only: continue
        r1 = await scen(pg, party, opts, pos); g1 = await pg.evaluate("(id) => TT.got(id)", id)
        if id in NEG_RUN: np_, no_, nj = NEG_RUN[id]
        else: np_, no_, nj = party, opts, neg
        g2 = None
        if nj: r2 = await scen(pg, np_, no_, nj); g2 = await pg.evaluate("(id) => TT.got(id)", id)
        ok = g1 is True and g2 in (False, None)
        res[id] = {'pos':g1, 'neg':g2, 'ok':ok, 'r1':str(r1)[:80]}
        if not ok: print('   state', await pg.evaluate('JSON.stringify([R.st(), S.biome, S.difficulty, ACH.ended&&1, achOff()])'))
        print(('OK  ' if ok else 'FAIL'), id, 'pos=', g1, 'neg=', g2, str(r1)[:60], f'{time.time()-t0:.0f}s', flush=True)
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_a.json', 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
