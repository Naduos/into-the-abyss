"""Test 09.12.: Execution-Edelstein (Nightblade) Epic Assassinate / Legendary +10 % / Prismatic +20 %, Deckeffekt 1-3 Kopien, Koop-Hash, Bilder /tmp/execgem/*.png.
Aufruf: GAME_URL=file:///tmp/execgem/game.html python3 tests/gem_exec_t.py"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///tmp/execgem/game.html'); OUT = '/tmp/execgem'; os.makedirs(OUT, exist_ok=True)
async def boot(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3"); return b, pg, errs
async def start(pg, cop=0):
    await pg.evaluate("dispatch({t:'start', seed:7, roles:{assassin:'host'}, party:['assassin'], specs:{assassin:'assassin'}, mode:'solo'})")
    await pg.evaluate("(n) => { let k = 0; for(const c of S.heroes.assassin.deck){ if(k < n && CARDS[c.key].dmg && CARDS[c.key].type === 'attack'){ k++; c.gems = [{id:900 + k, type:'critgem', tier:6}]; } } }", cop)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
A = r"""() => { const out = []; const H = S.heroes.assassin; const mk = (k, v, gems) => { const c = {...newCard(k), ...v, gems}; H.deck.push(c); return c; };
 const cases = [['throatslit'], ['blinkstrike'], ['nightblade'], ['fanblades'], ['serrated']];
 for(const [k] of cases){ if(!CARDS[k]) continue;
  for(const tier of [0, 4, 5, 6]) for(const [vn, v] of [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]]){
   const c = mk(k, v, tier ? [{id:1, type:'critgem', tier}] : []); const s = stats(c); const t = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
   out.push({k, tier, vn, dmg:s.dmg, hits:s.hits, assn:!!s.assn, crit:!!s.crit, kw:(t.match(/Assassinate/g) || []).length, sock:canSocket(mk(k, v, []), {id:5, type:'critgem', tier}) || 'ok', name:cardName ? cardName(c) : ''}); } }
 return {out, fits:[3,4,5,6].map(t => gemFits('critgem', t)), fx:[4,5,6].map(t => GEM_TYPES.critgem.fx(t)), gl:[4,5,6].map(t => gemFx({type:'critgem', tier:t}).replace(/\n/g, ' | ')), pd:pdLine('critgem'), adj:GEM_TYPES.critgem.adj,
  multi:Object.keys(CARDS).filter(k => CARDS[k].spec === 'assassin' && CARDS[k].hits > 1).slice(0, 3), assnCards:Object.keys(CARDS).filter(k => CARDS[k].spec === 'assassin' && (CARDS[k].crit || CARDS[k].assn)).slice(0, 4)}; }"""
async def main():
    errs_all = []
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await start(pg); r = await pg.evaluate(A); errs_all += errs
        for o in r['out']: print('A', o)
        for k in ('fits', 'fx', 'gl', 'pd', 'adj', 'multi', 'assnCards'): print(k, r[k])
        await b.close()
        for cop in (0, 1, 2, 3, 4):
            b, pg, errs = await boot(p); await start(pg, cop)
            x = await pg.evaluate("""() => { const h = S.heroes.assassin; const k = 'blinkstrike'; const mk = (k) => { const c = {...newCard(k), gems:[]}; h.deck.push(c); return c; }; const c = mk(k), plain = mk('throatslit'); const base = stats(c).dmg;
              return {st:h.status.pdcritgem || 0, tip:STATUS.pdcritgem.tip(Math.max(1, h.status.pdcritgem || 1)), blink:stats(c).dmg, plainAssn:!!stats(plain).assn, plain:stats(plain).dmg, plainBase:CARDS.throatslit.dmg, blinkBase:CARDS.blinkstrike.dmg}; }""")
            print('B copies', cop, x); errs_all += errs
            if cop == 2: await pg.screenshot(path=OUT + '/deck_2copies_fight.png')
            await b.close()
        # echter Schaden = Vorschau (Einzeltreffer, Legendary)
        b, pg, errs = await boot(p); await start(pg)
        x = await pg.evaluate("""async () => { const h = S.heroes.assassin; h.energy = 10; const e = alive()[alive().length - 1]; e.hp = e.maxHp = 300;
          const c = {...newCard('nightblade'), gems:[{id:77, type:'critgem', tier:5}]}; h.deck.push(c); h.hand.push(c); const prev = stats(c).dmg; const hp0 = e.hp, blk = e.block || 0;
          dispatch({t:'play', h:'assassin', card:c.id, target:e.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(!busy() && i > 3) break; }
          return {prev, assnOn:!!stats(c).assn, lost:hp0 - e.hp, blk, last:e === alive()[alive().length - 1], n:alive().length}; }""")
        print('C real', x); errs_all += errs; await b.close()
        hs = []
        for run in range(2):
            b, pg, errs = await boot(p); await start(pg, 3); hs.append(await pg.evaluate("stateStr()")); errs_all += errs; await b.close()
        print('D hash equal', hs[0] == hs[1], len(hs[0])); print('JS errors', errs_all[:5])
asyncio.run(main())
