"""Test 09.12.: Halo (Epic/Legendary/Prismatic + Deckeffekt), Plunder (Legendary/Prismatic + Deckeffekt), Soulforger-Gems entfernt (Altspielstand), Koop-Hash, Bilder /tmp/gems_hpl/*.png.
Aufruf: GAME_URL=file:///tmp/gems_hpl/game.html python3 tests/gem_halo_plunder_t.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///tmp/gems_hpl/game.html'); OUT = '/tmp/gems_hpl'; os.makedirs(OUT, exist_ok=True)
async def boot(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3"); return b, pg, errs
async def start(pg, hero, spec, gem, cop=0, cls=None):
    await pg.evaluate("([h, sp]) => dispatch({t:'start', seed:7, roles:{[h]:'host'}, party:[h], specs:{[h]:sp}, mode:'solo'})", [hero, spec])
    await pg.evaluate("([h, gem, n]) => { let k = 0; for(const c of S.heroes[h].deck){ if(k < n && CARDS[c.key].type !== 'buff'){ k++; c.gems = [{id:900 + k, type:gem, tier:6}]; } } }", [hero, gem, cop])
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
async def waitb(pg):
    for i in range(150):
        if not await pg.evaluate("busy()"): break
        await pg.wait_for_timeout(80)
HALO_A = """() => { const H = S.heroes.mage; const out = []; const mk = (k, v, gems) => { const c = {...newCard(k), ...v, gems}; H.deck.push(c); return c; };
 for(const k of ['healingrain', 'blessing', 'mend', 'lifeline'].filter(k => CARDS[k]).concat(Object.keys(CARDS).filter(k => CARDS[k].spec === 'celestial' && (CARDS[k].heal || CARDS[k].healAll)).slice(0, 2))){
  for(const tier of [0, 4, 5, 6]) for(const [vn, v] of [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]]){
   const c = mk(k, v, tier ? [{id:1, type:'halogem', tier}] : []); const s = stats(c);
   out.push({k, tier, vn, heal:s.heal, healAll:s.healAll, halo:(s.ax || {}).gemHalo || 0, line:(cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').match(/Outside Wrath[^.]*\\./) || [''])[0], sock:canSocket(mk(k, v, []), {id:5, type:'halogem', tier}) || 'ok'}); } }
 return {out, fits:[3,4,5,6].map(t => gemFits('halogem', t)), gl:[4,5,6].map(t => gemFx({type:'halogem', tier:t, fleeting:false}).replace(/\\n/g, ' | ')), fl:gemFx({type:'halogem', tier:5, fleeting:true}), pd:pdLine('halogem')}; }"""
async def main():
    errs_all = []
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await start(pg, 'mage', 'celestial', 'halogem'); r = await pg.evaluate(HALO_A); errs_all += errs
        seen = set()
        for o in r['out']:
            key = (o['k'], o['tier'], o['vn'])
            print('A', o)
        for k in ('fits', 'gl', 'fl', 'pd'): print(k, r[k])
        await b.close()
        # B: echte Wirkung ausserhalb / im Wrath je Stufe
        for tier in (4, 5, 6):
            for wrath in (0, 1):
                b, pg, errs = await boot(p); await start(pg, 'mage', 'celestial', 'halogem')
                x = await pg.evaluate("""async ([tier, wrath]) => { const h = S.heroes.mage; h.energy = 10; const e = alive()[0]; e.hp = e.maxHp = 300; h.hp = 20;
                  const c = {...newCard('healingrain'), gems:[{id:77, type:'halogem', tier}]}; h.deck.push(c); h.hand.push(c);
                  h.m2.wrath = wrath ? 1 : 0; h.m2.heals = 0; const prevS = stats(c); const hp0 = h.hp, e0 = e.hp;
                  dispatch({t:'play', h:'mage', card:c.id, target:h.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(!busy() && i > 3) break; }
                  return {tier, wrath, heal:prevS.heal, healAll:prevS.healAll, dmg:prevS.dmg, halo:(prevS.ax||{}).gemHalo, healed:h.hp - hp0, enemyLost:e0 - e.hp, desc:cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ')}; }""", [tier, wrath])
                print('B', x); errs_all += errs; await b.close()
        # C: Deckeffekt 0-3 Kopien (+Wrath)
        for cop in (0, 1, 2, 3, 4):
            for wrath in (0, 1):
                b, pg, errs = await boot(p); await start(pg, 'mage', 'celestial', 'halogem', cop)
                x = await pg.evaluate("""async (w) => { const h = S.heroes.mage; h.m2.wrath = w ? 1 : 0; const c = {...newCard('healingrain'), gems:[]}; h.deck.push(c); h.hand.push(c);
                  const c2 = {...newCard('hexbolt' in CARDS ? 'hexbolt' : Object.keys(CARDS).find(k => CARDS[k].spec === 'celestial' && CARDS[k].type === 'attack')), gems:[]}; h.hand.push(c2);
                  const s = stats(c);
                  return {st:h.status.pdhalogem || 0, tip:(STATUS.pdhalogem.tip)(Math.max(1, h.status.pdhalogem || 1)), heal:s.heal, healAll:s.healAll, dmg:s.dmg, atk:stats(c2).dmg, atkBase:CARDS[c2.key].dmg, hot:Object.keys(CARDS).filter(k => CARDS[k].ax && CARDS[k].ax.hot && CARDS[k].spec==='celestial').slice(0,1).map(k => {const cc = {...newCard(k), gems:[]}; return [k, stats(cc).ax.hot, CARDS[k].ax.hot];})}; }""", wrath)
                print('C copies', cop, 'wrath', wrath, x); errs_all += errs
                if cop == 2 and wrath == 0: await pg.screenshot(path=OUT + '/halo_deck_2copies_fight.png')
                await b.close()
        # D: Kartenbilder Halo je Stufe (Normal + Wrath)
        b, pg, errs = await boot(p); await start(pg, 'mage', 'celestial', 'halogem')
        await pg.evaluate("""() => { const h = S.heroes.mage; h.hand = []; for(const tier of [4, 5, 6]){ const c = {...newCard('healingrain'), gems:[{id:70 + tier, type:'halogem', tier}]}; h.deck.push(c); h.hand.push(c); } updateUnit(h); try { renderHand(); } catch(e){} }""")
        await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/halo_cards_normal.png')
        await pg.evaluate("() => { const h = S.heroes.mage; h.m2.wrath = 1; try { m2Hud(h); renderHand(); } catch(e){} }"); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/halo_cards_wrath.png'); errs_all += errs
        await b.close()
        print('JS errors', errs_all[:5])
asyncio.run(main())
