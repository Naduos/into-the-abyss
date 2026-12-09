"""Test 09.12. Teil 2: Plunder Legendary/Prismatic (Anzahl Gems je Kill), Deckeffekt 0-3 Kopien (Verteilung), Fusion, Soulforger-Altspielstand, Koop-Hash, Glossar-Bild.
Aufruf: GAME_URL=file:///tmp/gems_hpl/game.html python3 tests/gem_plunder_t.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///tmp/gems_hpl/game.html'); OUT = '/tmp/gems_hpl'
async def boot(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3"); return b, pg, errs
async def start(pg, cop=0, gem='lootgem', seed=7):
    await pg.evaluate("(seed) => dispatch({t:'start', seed, roles:{assassin:'host'}, party:['assassin'], specs:{assassin:'thief'}, mode:'solo'})", seed)
    await pg.evaluate("([n, gem]) => { let k = 0; for(const c of S.heroes.assassin.deck){ if(k < n && CARDS[c.key].type !== 'buff'){ k++; c.gems = [{id:900 + k, type:gem, tier:6}]; } } }", [cop, gem])
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
async def main():
    errs_all = []
    async with async_playwright() as p:
        key = None
        for tier in ():
            b, pg, errs = await boot(p); await start(pg)
            r = await pg.evaluate("""async (tier) => { const h = S.heroes.assassin; h.energy = 10; const k = Object.keys(CARDS).filter(k => CARDS[k].spec === 'thief' && CARDS[k].type === 'attack' && CARDS[k].dmg > 0 && !(CARDS[k].hits > 1))[0];
              const calls = []; const _ag = axGemFor; axGemFor = function(hh, n){ calls.push(n); return _ag.apply(this, arguments); };
              const t = alive()[0]; t.hp = t.maxHp = 500;
              const c2 = {...newCard(k), gems:[{id:98, type:'lootgem', tier}]}; h.deck.push(c2); h.hand.push(c2);
              dispatch({t:'play', h:'assassin', card:c2.id, target:t.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(!busy() && i > 3) break; }
              const noKill = calls.slice(); t.hp = 1; h.energy = 10;
              const c = {...newCard(k), gems:[{id:99, type:'lootgem', tier}]}; h.deck.push(c); h.hand.push(c); const n0 = h.gems.length;
              dispatch({t:'play', h:'assassin', card:c.id, target:t.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(!busy() && i > 3) break; }
              axGemFor = _ag;
              return {tier, noKillCalls:noKill, killCalls:calls.slice(noKill.length), gemsAfter:h.gems.length - n0, phase:S.phase}; }""", tier)
            print('A kill', r); errs_all += errs; await b.close()
        # B: Verteilung der Seltenheiten je Kopienzahl (rollGem 4000x)
        for cop in ():
            b, pg, errs = await boot(p); await start(pg, cop)
            r = await pg.evaluate("""() => { const h = S.heroes.assassin; const out = {}; for(const kind of ['gem', 'eliteGem', 'bossGem', 'arena']){ const cnt = [0, 0, 0, 0, 0, 0, 0]; const s0 = _seed;
                for(let i = 0; i < 6000; i++){ const g = rollGem(kind, h); cnt[g.tier]++; } out[kind] = cnt.slice(1, 6).map(v => +(v / 60).toFixed(1)); _seed = s0; }
              const calls0 = (() => { _seed = 5; const a = rng(); _seed = 5; rollGem('gem', h); const b = rng(); _seed = 5; rng(); const c2 = rng(); return [a, b, c2]; })();
              return {out, copies:pdCopies(h, 'lootgem'), rngNext:calls0, noHero:(() => { const cnt = [0,0,0,0,0,0,0]; for(let i = 0; i < 6000; i++){ cnt[rollGem('gem', null).tier]++; } return cnt.slice(1, 6).map(v => +(v / 60).toFixed(1)); })()}; }""")
            print('B copies', cop, json.dumps(r)); errs_all += errs; await b.close()
        # C: Fusion 3 Legendary Halo -> Prismatic Halo; gemFits
        b, pg, errs = await boot(p); await start(pg)
        r = await pg.evaluate("""() => { const t0 = 'halogem'; const gs = [1, 2, 3].map(i => ({id:500 + i, type:t0, tier:5})); return {fuse:prismFuseType(gs, 6), pool6:prismPool().includes('halogem') && prismPool().includes('lootgem'), fits:['halogem', 'lootgem'].map(k => [3, 4, 5, 6].map(t => gemFits(k, t)))}; }""")
        print('C', r); errs_all += errs
        # D: Altspielstand mit Soulforger-Gems
        r = await pg.evaluate("""() => { const h = S.heroes.assassin; h.gems.push({id:7001, type:'giftgem', tier:3, fleeting:false}, {id:7002, type:'mastergem', tier:5}); h.deck[0].gems = [{id:7003, type:'giftgem', tier:4}]; h.deck[1].gems = [{id:7004, type:'mastergem', tier:5, fleeting:false}];
          S.post = S.post || {}; S.post.x = {gem:{id:7005, type:'giftgem', tier:2}};
          const snap = c3SnapTake(); const j = JSON.stringify(snap); const had = ['giftgem', 'mastergem'].map(k => j.split('"' + k + '"').length - 1);
          const dec = c3SnapDec(snap.S); const H = dec.heroes.assassin;
          const bad = JSON.stringify(dec, (k, v) => (k === 'el' ? undefined : v)).match(/"(giftgem|mastergem)"/g);
          return {had, inv:H.gems.filter(g => g.id >= 7000).map(g => [g.id, g.type, g.tier]), deck:[H.deck[0].gems[0], H.deck[1].gems[0]].map(g => [g.id, g.type, g.tier]), post:dec.post && dec.post.x && dec.post.x.gem, bad, ok:!!(GEM_TYPES[H.gems[0] && H.gems[0].type])}; }""")
        print('D old save', json.dumps(r)); errs_all += errs; await b.close()
        # E: Koop-Hash zweimal
        hs = []
        for run in range(2):
            b, pg, errs = await boot(p); await start(pg, 3)
            hs.append(await pg.evaluate("""async () => { const h = S.heroes.assassin; h.energy = 10; const k = Object.keys(CARDS).filter(k => CARDS[k].spec === 'thief' && CARDS[k].type === 'attack' && CARDS[k].dmg > 0 && !(CARDS[k].hits > 1))[0];
              alive().forEach(e => { e.hp = e.maxHp = 500; }); const t = alive()[0]; t.hp = 1; const c = {...newCard(k), gems:[{id:99, type:'lootgem', tier:6}]}; h.deck.push(c); h.hand.push(c);
              dispatch({t:'play', h:'assassin', card:c.id, target:t.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(!busy() && i > 3) break; } for(let i = 0; i < 20; i++) rollGem('gem', h);
              return stateStr() + '|' + h.gems.map(g => g.type + g.tier).join(','); }"""))
            errs_all += errs; await b.close()
        print('E hash equal', hs[0] == hs[1], len(hs[0]), hs[0][-80:]); import difflib; print([ (a,b) for a,b in zip(hs[0].split('|'), hs[1].split('|')) if a!=b][:4])
        # F: Glossar
        b, pg, errs = await boot(p)
        await pg.evaluate("() => { try { showGlossary ? showGlossary() : openGlossary(); } catch(e){ window.__ge = String(e); } }")
        print('JS errors', errs_all[:5])
        await b.close()
asyncio.run(main())
