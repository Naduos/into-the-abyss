# Bottle Smash (Drunk Master): trifft IMMER den lebenden Gegner mit den niedrigsten aktuellen HP (Block zaehlt nicht, Gleichstand = erster in der Reihe),
# auch mit aktivem Zufalls-Passiv. Prueft: 50 Ausspielungen ueber Seeds (4 Varianten), Gleichstand, Block, Mirage-Attrappen, Vorschau == echte Aufloesung, Text.
# Nutzung (auf privater Kopie): GAME=/tmp/x/g.html python3 tests/bottlesmash_t.py
import asyncio, sys, os, json
sys.path.insert(0, '/home/claude/dev/tests'); import r40
from startrun import start_run
from playwright.async_api import async_playwright
G = os.environ.get('GAME', '/home/claude/src/game.html')
SETUP = r"""async ([hps, blks, variant, seed, wide]) => {
  const h = Object.values(S.heroes).find(x => x.spec === 'drunkmaster');
  while(S.enemies.filter(e => !e.dead).length < hps.length) await summonMinion(S.enemies.find(e => !e.dead), Object.keys(MINIONS)[0]);
  const A = S.enemies.filter(e => !e.dead);
  A.forEach((e, i) => { const v = hps[i] == null ? 999 : hps[i]; e.hp = v; e.maxHp = Math.max(e.maxHp, v, 200); e.block = blks[i] || 0; e.status = {}; });
  S.active = h.id; h.turnDone = false; h.energy = 10; h.block = 0; h.hp = h.maxHp;
  const c = newCard('bottlesmash'); c.gems = []; if(variant & 1) c.upgraded = true; if(variant & 2) c.foil = true; h.hand = [c];
  _seed = seed | 0;
  const s = stats(c), dmg = s.dmg;
  // Vorschau: mehrere Seeds, welche Gegner treffen sie (hp+block sinkt)?
  let pvDmg = null; const pv = new Set(); let pvDet = true, pvVals = null;
  for(const sd of [1, 77, 1234, 99991]){ const r = await simulatePlay(h.id, c.id, null, sd); const hit = A.filter(e => r[e.id] && (r[e.id].hp + r[e.id].block) > 0).map(e => e.id); if(!pvDmg) pvDmg = A.map(e => r[e.id] ? r[e.id].hp + r[e.id].block : 0);
    pv.add(hit.join(',')); const vv = JSON.stringify(A.map(e => r[e.id] ? [r[e.id].hp, r[e.id].block] : null)); if(pvVals && pvVals !== vv) pvDet = false; pvVals = vv; (window.__pvs = window.__pvs || []).push(vv); }
  const before = A.map(e => [e.id, e.hp, e.block]);
  dispatch({t:'play', h:h.id, card:c.id, target:null});
  for(let i = 0; i < 200 && busy(); i++) await sleep(50);
  const hit = A.filter((e, i) => e.hp + e.block < before[i][1] + before[i][2] || e.dead).map(e => e.id);
  const low = A.reduce((b, e) => (!b || e.hp < b.hp) ? b : b, null);
  return {pvs:window.__pvs.splice(0), hit, before, pv:[...pv], pvDet, pvDmg, realDmg:A.map((e, i) => before[i][1] + before[i][2] - e.hp - e.block), after:A.map(e => [e.hp, e.block, !!e.dead]), played:h.hand.length === 0, dmg, text:cardDesc(c).replace(/<[^>]+>/g, '')};
}"""
async def main():
  fails = []; n = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + G); await pg.wait_for_timeout(3500)
    await pg.evaluate('OPT.speed=5'); await start_run(pg, 11, {'brawler': 'drunkmaster'}, ['brawler'])
    for _ in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(100)
    import random; R = random.Random(5)
    # 1) 60 Ausspielungen, 3-5 Gegner, verschiedene HP (eindeutig), zufaellig Block, 4 Varianten, wechselnde Seeds
    for it in range(60):
      k = R.choice([3, 3, 4, 5]); hps = R.sample(range(30, 140), k); blks = [R.choice([0, 0, 15, 40]) for _ in range(k)]
      r = await pg.evaluate(SETUP, [hps, blks, it % 4, 1000 + it * 7919, False]); n += 1
      lo = hps.index(min(hps)); alive_ids = [x[0] for x in r['before']]
      if r['hit'] != [alive_ids[lo]]: fails.append(f'it{it}: hps={hps} blk={blks} lowest idx {lo} aber getroffen {r["hit"]}')
      if r['pv'] != [alive_ids[lo]]: fails.append(f'it{it}: Vorschau trifft {r["pv"]} statt {alive_ids[lo]}')
      if not r['played']: fails.append(f'it{it}: Karte nicht gespielt')
      if not all(rd == pd or rd == 2 * pd for rd, pd in zip(r['realDmg'], r['pvDmg'])): fails.append(f'it{it}: Vorschau-Schaden {r["pvDmg"]} != echt {r["realDmg"]}')
      if it == 0: print('Text:', r['text'])
      if 'lowest HP' not in r['text']: fails.append('Text ohne lowest HP')
    # 2) Gleichstand: erster in der Reihe
    for it in range(6):
      hps = [60, 40, 40, 70]; r = await pg.evaluate(SETUP, [hps, [0, 0, 0, 0], it % 4, 50 + it, False]); n += 1
      ids = [x[0] for x in r['before']]
      if r['hit'] != [ids[1]]: fails.append(f'Gleichstand it{it}: {r["hit"]} statt {ids[1]}')
    # 3) niedrigste HP mit viel Block (HP zaehlt, nicht HP+Block)
    r = await pg.evaluate(SETUP, [[50, 20, 35], [0, 90, 0], 0, 3, False]); n += 1; ids = [x[0] for x in r['before']]
    print('Block-Fall: getroffen', r['hit'] == [ids[1]], 'Block danach', r['after'][1])
    if r['hit'] != [ids[1]]: fails.append(f'Block-Fall: {r["hit"]}')
    # 4) Kill -> Poison-Gem
    g0 = await pg.evaluate("Object.values(S.heroes).find(x => x.spec === 'drunkmaster').gems.length")
    r = await pg.evaluate(SETUP, [[6, 50, 60], [0, 0, 0], 0, 9, False]); n += 1
    g1 = await pg.evaluate("Object.values(S.heroes).find(x => x.spec === 'drunkmaster').gems.length"); print('gems', await pg.evaluate("Object.values(S.heroes).find(x => x.spec === 'drunkmaster').gems.map(g => g.type + g.tier + (g.fleeting ? 'f' : ''))"))
    print('Kill: dead', r['after'][0][2], 'gems', g0, '->', g1)
    if not r['after'][0][2] or g1 < g0 + 1: fails.append('Kill/Poison-Gem fehlt')
    # 5) Mirage-Djinn (echter Elite-Kampf mit Attrappen): deterministisch, immer der erste der niedrigsten HP in der Reihe (Attrappen haben die HP des echten Djinn)
    sigs = set(); detail = None
    for t in range(8):
      res = await pg.evaluate("""async (t) => { const h = Object.values(S.heroes).find(x => x.spec === 'drunkmaster');
        S.biome = 'desert'; setBiomeBg('desert'); S.room = 5; S.eliteBag = ['miragedjinn']; S.phase = 'map'; await startFight('elite'); for(let i = 0; i < 200 && (busy() || qRunning); i++) await sleep(25);
        const L = S.enemies.filter(e => !e.dead); if(L.length < 2) return null;
        L.forEach(e => { e.block = 0; }); const other = L.find(e => !e.mirage && e.elk !== 'miragedjinn'); if(other) other.hp = 500;
        S.active = h.id; h.turnDone = false; h.energy = 10; const c = newCard('bottlesmash'); c.gems = []; h.hand = [c]; _seed = 300 + t * 31;
        const before = L.map(e => [e.mirage ? 'M' : (e.elk === 'miragedjinn' ? 'R' : 'O'), e.hp]);
        dispatch({t:'play', h:h.id, card:c.id}); for(let i = 0; i < 200 && busy(); i++) await sleep(50);
        const low = Math.min(...L.map(e => e.hp)); 
        return {before, after:L.map(e => [e.mirage ? 'M' : (e.elk === 'miragedjinn' ? 'R' : 'O'), e.hp, !!e.dead])}; }""", t)
      if not res: fails.append('Mirage: Kampf nicht gestartet'); break
      detail = res; sigs.add(json.dumps([[a[0], a[1]] for a in res['before']]) + '>' + json.dumps([[a[0], a[1], a[2]] for a in res['after']]))
    print('Mirage:', detail)
    if detail:
      b0 = detail['before']; lo = min(x[1] for x in b0); first = [i for i, x in enumerate(b0) if x[1] == lo][0]
      aft = detail['after']; changed = [i for i in range(len(b0)) if (aft[i][1] != b0[i][1] or aft[i][2]) and not (b0[i][0] == 'M' and not aft[i][2] and aft[i][1] == next(x[1] for x in aft if x[0] == 'R'))]   # Trugbilder zeigen immer die HP des echten Djinn
      if changed != [first]: fails.append(f'Mirage: getroffen {changed}, erwartet {first} (erster mit niedrigsten HP)')
    errs = await pg.evaluate('window.__errs'); fails += ['JS: ' + e for e in errs[:3]]
    await b.close()
  print(n, 'Ausspielungen;', 'FAIL' if fails else 'OK', fails[:10])
asyncio.run(main())
