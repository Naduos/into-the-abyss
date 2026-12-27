# Spielerweg-Pruefung Nr. 31-61 (Bosse, Elites): die Szenarien der Entwickler (ach_core_sc2.py) laufen unveraendert, aber Kaempfe starten ueber
# echte Raeume/Events (R.room, Event-Abstimmung) und Treffer sind echte Karten der eigenen Klasse. HARDALL=1: alles auf Hard mit allen Modifiern.
from ach_real_lib import *
K = ['knight']; KM = ['knight', 'mage']
LOSE = "await R.loseRun();"
SC = {}
exec(open('/home/claude/dev/tests/ach_core_sc2.py').read())
OV = r"""
TT.hit = async function(e){ return R.hit(e); };
TT.kill = async function(e){ return R.kill(e); };
TT.killAll = async function(){ return R.killAll(); };
TT.fight = async function(kind, o = {}){ return R.room(kind, {biome:o.biome}); };
R.evRoom = async function(ev, biome, opts = {}){
  S.biome = biome; try { setBiomeBg(biome); } catch(e){}
  S.eventsSeen = achListEvents().filter(x => x !== ev); S.room = 4; S.phase = 'map'; S.mapOpts = ['event']; S.mapVote = {};
  dispatch({t:'room', type:'event'}); await TT.idle(); await sleep(150); if(opts.floor) S.event.floor = opts.floor; return S.event && S.event.type; };
R.vote = async function(v){ const h = heroList()[0]; dispatch({t:'ev', op:'vote', h:h.id, v}); await TT.idle(); await sleep(300); await TT.idle(); };
TT.eliteFight = async function(id){
  const B = Object.keys(BIOMES).find(b => BIOMES[b].elites.includes(id));
  if(B) return R.room('elite', {biome:B, elite:id, n:4});
  if(id === 'blacksmith'){ await R.evRoom('forge', 'forest'); const h = heroList()[0];
    for(let i = 0; i < 40 && S.fightKind !== 'smith'; i++){ for(let q = 0; q < 60 && S.phase === 'event' && typeof EVLK !== 'undefined' && (EVLK.tryRelease(), EVLK.state() !== 'idle'); q++) await sleep(50);   /* Klicksperre des Events abwarten */
      for(let q = 0; q < 200 && S.phase === 'event' && S.event && S.event.smith; q++) await sleep(100);   /* Schmied kommt erst nach der Upgrade-Anzeige (smithgo.js) */ if(S.fightKind === 'smith') break;
      const c = h.deck.find(x => canUpgrade(x)); if(!c) break; dispatch({t:'ev', op:'forge', h:h.id, card:c.id}); await TT.idle(); await sleep(250); await TT.idle(); }
    for(let i = 0; i < 60 && S.phase !== 'hero'; i++) await sleep(100); await TT.idle(); }   /* Kampfbeginn abwarten */
  else if(id === 'demon'){ await R.evRoom('bargain', 'night'); const h = heroList()[0]; for(let q = 0; q < 80 && typeof EVLK !== 'undefined' && (EVLK.tryRelease(), EVLK.state() !== 'idle'); q++) await sleep(50); dispatch({t:'ev', op:'pick', h:h.id, v:'no'}); await TT.idle(); await sleep(300); await TT.idle(); }
  else if(id === 'giant'){ await R.evRoom('golem', 'mountain'); await R.vote('smash'); }
  else if(id === 'masterhouse'){ await R.evRoom('manor', 'night', {floor:3}); await R.vote('climb'); }
  else if(id === 'conductor'){ await R.evRoom('tram', 'citadel'); await R.vote('tunnel'); }
  else if(id === 'bellwarden'){ await R.evRoom('sleeplessbell', 'night'); await R.vote('silence'); }
  await TT.idle(); return S.enemies.map(e => e.name);
};
"""
HARD = os.environ.get('HARDALL') == '1'
MODS8 = ['tightPockets', 'dimDoses', 'eliteEscort', 'inflation', 'fragileGems', 'abyssCurse', 'shortFuse', 'fogOfWar']
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); res = {}; t0 = time.time()
    for id, (party, opts, pos, neg) in SC.items():
        if not (id.startswith('boss_') or id.startswith('el_')): continue
        if only and id not in only: continue
        o = dict(opts)
        if HARD: o = {'diff':'hard', 'mods':MODS8}
        r1 = await scen(pg, party, o, pos); g1 = await pg.evaluate("(id) => TT.got(id)", id); g2 = None; r2 = None
        if neg and not HARD:
            r2 = await scen(pg, party, o, neg); g2 = await pg.evaluate("(id) => TT.got(id)", id)
        ok = g1 is True and g2 in (False, None)
        res[id] = {'pos':g1, 'neg':g2, 'ok':ok, 'r1':str(r1)[:100], 'r2':str(r2)[:100]}
        print(('OK  ' if ok else 'FAIL'), id, 'pos=', g1, 'neg=', g2, str(r1)[:70], str(r2)[:70], f'{time.time()-t0:.0f}s', flush=True)
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achtest/res_b%s.json' % ('_hard' if HARD else ''), 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
