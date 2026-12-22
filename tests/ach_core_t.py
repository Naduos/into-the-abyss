# Achievements Nr. 1-61: pro Achievement ein Ausloese-Weg (pos) und ein Gegen-Test (neg), echte Spielaktionen auf privater Kopie.
# Aufruf: cp /home/claude/src/game.html /tmp/ach/g.html; GAME=/tmp/ach/g.html python3 tests/ach_core_t.py [id,id,...]   (Ergebnis /tmp/ach/core_res.json)
import asyncio, sys, json, time
sys.path.insert(0, '/home/claude/dev/tests')
from ach_lib import *

K = ['knight']; KM = ['knight', 'mage']; K4 = ['knight', 'mage', 'assassin', 'ranger']; K3 = K4[:3]
SOLO_MODS = ['tightPockets', 'dimDoses', 'eliteEscort', 'inflation', 'fragileGems', 'abyssCurse', 'shortFuse', 'fogOfWar']   # Score 2.67
ALL_MODS = SOLO_MODS + ['loneWolves']
WIN = "await TT.winRun();"
LOSE = "await TT.loseRun();"
def wins(n, party="['knight']", extra=''): return f"let w = 0, t = 0; while(w < {n} && t < {n} + 10){{ t++; await TT.boot({party}); await TT.idle(); ACH.f = achNewF(); {extra} if(await TT.winRun() === 'won') w++; }}"   # die Boot-Runde kann dem Helden zum Opfer fallen: dann wiederholen
def boss_each(lst): return f"for(const b of {lst}){{ await TT.fight('normal',{{biome:b}}); S.special={{boss:true,name:'B'}}; await TT.killAll(); }}"
def elites(lst): return f"for(const id of {lst}){{ await TT.eliteFight(id); await TT.killAll(); }}"
ELS = "achListElites()"
FALL = "const h2 = heroList()[1]; h2.hp = 0; checkHeroDeaths(); await TT.idle();"
def rep(js): return js
def abyss_boss(lst): return f"for(const b of {lst}){{ await TT.fight('normal',{{biome:b}}); S.special={{boss:true,name:'B'}}; await TT.killAll(); }}"
def ev_all(skip): return f"""const L = achListEvents(); for(const t of L.slice(0, L.length - {skip})){{ const bio = Object.keys(BIOME_EVENTS).find(b => BIOME_EVENTS[b].includes(t)); if(bio){{ S.biome = bio; }} S.biomeIdx = 1; /* Arena erst ab Biom 2 */ S.phase = 'map'; S.eventsSeen = achListEvents().filter(x => x !== t); await enterRoom('event'); await TT.idle(100); }}"""
GEM = lambda tier, n=3: f"const h = TT.hero(); S.phase = 'post'; S.post = S.post || {{}}; S.post[h.id] = S.post[h.id] || {{kind:'reward', picked:true, gemsDone:true, ready:false, cards:[], foils:[], bonus:[]}}; const ids = []; for(let i=0;i<{n};i++){{ const g = {{id:uid++, type:GEM_ORDER[0], tier:{tier}}}; h.gems.push(g); ids.push(g.id); }} dispatch({{t:'fuse', h:h.id, gems:ids}}); await TT.idle();"
HIT = "await TT.hit(e);"
def el(id, js): return f"await TT.eliteFight('{id}'); const e0 = S.enemies.find(x => x.elk === '{id}') || S.enemies[0]; {js}"

# id: (party, opts, pos_js, neg_js)
SC = {
 'gen_firstwin': (K, {}, "await TT.killAll();", LOSE),
 'gen_runwin': (K, {}, WIN, LOSE),
 'gen_10runs': (K, {}, wins(11), wins(9)),
 'gen_allbiomes': (K, {}, boss_each("achListBiomes()"), boss_each("achListBiomes().slice(1)")),
 'gen_allbosses': (K, {}, "for(const b of achListBiomes()){ await TT.fight('boss',{biome:b,room:10}); await TT.killAll(); }", "for(const b of achListBiomes().slice(1)){ await TT.fight('boss',{biome:b,room:10}); await TT.killAll(); }"),
 'gen_allelites': (K, {}, elites(ELS), elites(ELS + ".slice(1)")),
 'gen_1000cards': (K, {}, "achLoad().prog.gen_1000cards = 999; await TT.hit(S.enemies[0]);", "achLoad().prog.gen_1000cards = 998; await TT.hit(S.enemies[0]);"),
 'gen_legfuse': (K, {}, "await TT.killAll(); " + GEM(4), "await TT.killAll(); " + GEM(3)),
 'gen_prismatic': (K, {}, "await TT.killAll(); " + GEM(5), "await TT.killAll(); " + GEM(4)),
 'gen_5foil': (K, {}, "TT.hero().deck.slice(0, 5).forEach(c => c.foil = true); await TT.fight('normal');", "TT.hero().deck.slice(0, 4).forEach(c => c.foil = true); await TT.fight('normal');"),
 'gen_lean': (K, {}, "const h = TT.hero(); h.deck = h.deck.slice(0, 10); while(h.deck.length < 12) h.deck.push(newCard('heavystrike')); " + WIN, "const h = TT.hero(); h.deck = h.deck.slice(0, 10); while(h.deck.length < 13) h.deck.push(newCard('heavystrike')); " + WIN),
 'gen_hoarder': (K, {}, "const h = TT.hero(); while(h.deck.length < 40) h.deck.push(newCard('heavystrike')); " + WIN, "const h = TT.hero(); while(h.deck.length < 39) h.deck.push(newCard('heavystrike')); " + WIN),
 'gen_allevents': (K, {}, ev_all(0), ev_all(1)),
 'gen_fullhouse': (K4, {}, WIN, None),
 'gen_solo': (K, {}, WIN, None),
 'gen_nofall': (KM, {}, WIN, FALL + WIN),
 'diff_normal': (K, {}, WIN, None),
 'diff_hard': (K, {'diff':'hard'}, WIN, None),
 'diff_hard3': (K, {'diff':'hard', 'mods':SOLO_MODS[:3]}, WIN, None),
 'diff_everymod': (KM, {}, "for(const m of achListMods()){ await TT.boot(['knight','mage'], {diff:'hard', mods:[m]}); await TT.idle(); ACH.f = achNewF(); await TT.winRun(); }", "for(const m of achListMods().slice(1)){ await TT.boot(['knight','mage'], {diff:'hard', mods:[m]}); await TT.idle(); ACH.f = achNewF(); await TT.winRun(); }"),
 'diff_5specs': (K, {}, "for(const [c, s] of [['knight','templar'],['knight','barbarian'],['knight','gladiator'],['mage','elemental'],['mage','druid']]){ await TT.boot([c], {diff:'hard', specs:[s]}); await TT.idle(); ACH.f = achNewF(); await TT.winRun(); }", "for(const [c, s] of [['knight','templar'],['knight','barbarian'],['knight','gladiator'],['mage','elemental']]){ await TT.boot([c], {diff:'hard', specs:[s]}); await TT.idle(); ACH.f = achNewF(); await TT.winRun(); }"),
 'diff_allmods': (KM, {'diff':'hard', 'mods':ALL_MODS}, WIN, None),
 'diff_bossnofall': (KM, {'diff':'hard'}, "await TT.fight('boss',{biome:'forest',room:10}); await TT.killAll();", "await TT.fight('boss',{biome:'forest',room:10}); " + FALL + " await TT.killAll();"),
 'aby_win': (K, {'diff':'hard', 'mods':SOLO_MODS}, WIN, None),
 'aby_bosses': (K, {'diff':'hard', 'mods':SOLO_MODS}, "for(const b of achListBiomes()){ await TT.fight('boss',{biome:b,room:10}); await TT.killAll(); }", "for(const b of achListBiomes().slice(1)){ await TT.fight('boss',{biome:b,room:10}); await TT.killAll(); }"),
 'aby_solo': (K, {'diff':'hard', 'mods':SOLO_MODS}, WIN, None),
 'aby_nofall': (KM, {'diff':'hard', 'mods':SOLO_MODS}, WIN, FALL + WIN),
 'aby_10elites': (K, {'diff':'hard', 'mods':SOLO_MODS}, "achLoad().prog.aby_10elites = 9; await TT.eliteFight('thornwood'); await TT.killAll();", "achLoad().prog.aby_10elites = 8; await TT.eliteFight('thornwood'); await TT.killAll();"),
 'aby_four': (K4, {'diff':'hard', 'mods':SOLO_MODS}, WIN, None),
 'aby_allspecs': (K, {'diff':'hard', 'mods':SOLO_MODS}, "achLoad().sets.aby_allspecs = achListSubclasses().filter(s => s !== 'templar'); " + WIN, "achLoad().sets.aby_allspecs = achListSubclasses().filter(s => s !== 'templar' && s !== 'barbarian'); " + WIN),
}
# Gegen-Tests fuer Achievements, deren Negativ-Fall ein anderer Lauf ist (Party/Schwierigkeit anders): (party, opts, js)
NEG_RUN = {
 'gen_fullhouse': (K3, {}, WIN), 'gen_solo': (KM, {}, WIN), 'diff_normal': (K, {'diff':'easy'}, WIN), 'diff_hard': (K, {}, WIN),
 'diff_hard3': (K, {'diff':'hard', 'mods':SOLO_MODS[:2]}, WIN), 'diff_allmods': (KM, {'diff':'hard', 'mods':SOLO_MODS}, WIN),
 'aby_win': (K, {'diff':'hard', 'mods':SOLO_MODS[:3]}, WIN), 'aby_solo': (KM, {'diff':'hard', 'mods':SOLO_MODS}, WIN), 'aby_four': (K3, {'diff':'hard', 'mods':SOLO_MODS}, WIN),
}
exec(open('/home/claude/dev/tests/ach_core_sc2.py').read()) if __import__('os').path.exists('/home/claude/dev/tests/ach_core_sc2.py') else None

async def run_one(pg, id, party, opts, js):
    await pg.evaluate("([p, o]) => TT.newRun(p, o)", [party, opts])
    try:
        await asyncio.wait_for(pg.evaluate("(async()=>{ " + js + " })()"), 240)
    except Exception as e:
        return 'ERR ' + str(e)[:160]
    return await pg.evaluate("(id) => TT.got(id)", id)

async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'all' else None
    p, b, pg, errs = await launch()
    res = {}; t0 = time.time()
    for id, (party, opts, pos, neg) in SC.items():
        if only and id not in only and not any(id.startswith(o.rstrip('*')) for o in only if o.endswith('*')): continue
        r1 = await run_one(pg, id, party, opts, pos)
        if id in NEG_RUN: nparty, nopts, njs = NEG_RUN[id]
        else: nparty, nopts, njs = party, opts, neg
        r2 = await run_one(pg, id, nparty, nopts, njs) if njs else 'none'
        ok = r1 is True and r2 is False
        res[id] = {'pos':r1, 'neg':r2, 'ok':ok}
        print(('OK  ' if ok else 'FAIL'), id, 'pos=', r1, 'neg=', r2, f'{time.time()-t0:.0f}s', flush=True)
    print('page errors:', errs[:5])
    json.dump(res, open('/tmp/ach/core_res.json', 'w'), indent=1)
    print('passed', sum(1 for v in res.values() if v['ok']), '/', len(res))
    await b.close(); await p.stop()
asyncio.run(main())
