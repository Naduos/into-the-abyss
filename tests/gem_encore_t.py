"""Test 09.12.: Encore-Edelstein Epic 4 / Legendary 3 / Prismatic 2, Superstar, Sperre bei besserem Encore, Prismatic-Deckeffekt (2 Cheer je Kopie, max 3), Koop-Hash, Bilder /tmp/encoregem/*.png.
Aufruf: GAME_URL=file:///tmp/encoregem/game.html python3 tests/gem_encore_t.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///home/claude/src/game.html'); OUT = '/tmp/encoregem'; os.makedirs(OUT, exist_ok=True)
async def boot(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3"); return b, pg, errs
async def start(pg, cop=0):
    await pg.evaluate("() => { window.__log = []; const _k = krTurnStart; krTurnStart = function(h){ const r = _k.apply(this, arguments); if(h.spec === 'popidol' && S.round === 1) window.__log.push(h.sg.cheer); return r; }; }")
    await pg.evaluate("dispatch({t:'start', seed:7, roles:{singer:'host'}, party:['singer'], specs:{singer:'popidol'}, mode:'solo'})")
    await pg.evaluate("(n) => { let k = 0; for(const c of S.heroes.singer.deck){ if(k < n && !(stats(c).ax || {}).sgEncore && CARDS[c.key].type !== 'buff'){ k++; c.gems = [{id:900 + k, type:'encoregem', tier:6}]; } } }", cop)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    for i in range(60):
        if not await pg.evaluate("busy()"): break
        await pg.wait_for_timeout(80)
A = r"""() => { const h = S.heroes.singer, base = Object.keys(CARDS).find(k => CARDS[k].spec === 'popidol' && CARDS[k].type === 'attack' && !(CARDS[k].ax && CARDS[k].ax.sgEncore) && CARDS[k].cost <= 2);
 const out = [];
 for(const tier of [4, 5, 6]) for(const [vn, v] of [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]]){
   const c = {...newCard(base), ...v, gems:[{id:1, type:'encoregem', tier}]}; const s = stats(c); const d = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
   h.status.sgSuperstar = 0; const c0 = sgEncCost(h, c); h.status.sgSuperstar = 1; const c1 = sgEncCost(h, c); delete h.status.sgSuperstar;
   out.push({tier, vn, base, enc:(s.ax || {}).sgEncore, cost:c0, superstar:c1, hasTxt:/Encore\s+\d/.test(d) && d.includes('Encore ' + (s.ax || {}).sgEncore), gemfx:gemFx(c.gems[0]).replace(/\n/g, ' | ')}); }
 // Sperre: Karte mit Encore 2 (Catchy Hook) und Epic/Legendary, Karte mit Encore 3 + Prismatic
 const lock = [];
 for(const [k, t] of [['sgcatchyhook', 4], ['sgcatchyhook', 6], ['sgearworm', 4], ['sgearworm', 5], ['sgearworm', 6]]){ const c = {...newCard(k), gems:[]}; h.deck.push(c); lock.push({k, t, enc:(stats(c).ax || {}).sgEncore, r:canSocket(c, {id:5, type:'encoregem', tier:t}) || 'ok'}); }
 // Karte mit Encore 3 + Prismatic-Stein: min
 const ew = {...newCard('sgearworm'), gems:[{id:1, type:'encoregem', tier:6}]};
 return {out, lock, earworm6:(stats(ew).ax || {}).sgEncore, fits:[4,5,6].map(t => gemFits('encoregem', t)), prism:!!GEM_TYPES.encoregem.prism}; }"""
async def main():
    errs_all = []
    async with async_playwright() as p:
        b, pg, errs = await boot(p); await start(pg); r = await pg.evaluate(A); errs_all += errs
        for o in r['out']: print('A', o)
        print('lock', r['lock']); print('earworm+prism enc', r['earworm6'], 'fits', r['fits'], 'prism', r['prism']); await b.close()
        # Deckeffekt
        for cop in (0, 1, 2, 3, 4):
            b, pg, errs = await boot(p); await start(pg, cop)
            x = await pg.evaluate("({log:window.__log, st:S.heroes.singer.status.pdencoregem || 0, cheer:S.heroes.singer.sg.cheer, round:S.round, tip:STATUS.pdencoregem.tip(Math.max(1, S.heroes.singer.status.pdencoregem || 1))})")
            print('B copies', cop, x); errs_all += errs
            if cop == 2: await pg.screenshot(path=OUT + '/cheer_start_2copies.png')
            if cop == 3: await pg.screenshot(path=OUT + '/cheer_start_3copies.png')
            await b.close()
        # echtes Encore: Prismatic-Stein, Superstar
        for ss in (0, 1):
            b, pg, errs = await boot(p); await start(pg)
            x = await pg.evaluate("""async (ss) => { const h = S.heroes.singer; h.energy = 10; h.sg.cheer = 6; if(ss) h.status.sgSuperstar = 1;
              const base = Object.keys(CARDS).find(k => CARDS[k].spec === 'popidol' && CARDS[k].type === 'attack' && !(CARDS[k].ax && CARDS[k].ax.sgEncore) && CARDS[k].cost <= 1);
              const c = {...newCard(base), gems:[{id:77, type:'encoregem', tier:6}]}; h.hand.push(c); const e = alive()[0], hp0 = e.hp, cheer0 = h.sg.cheer;
              dispatch({t:'play', h:'singer', card:c.id, target:e.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(h.sgEnc) break; }
              const offered = !!h.sgEnc; dispatch({t:'sgencore', h:'singer'}); for(let i = 0; i < 60; i++){ await sleep(100); if(!busy()) break; }
              return {ss, offered, cheerBefore:cheer0, cheerAfter:h.sg.cheer, dmg:hp0 - e.hp}; }""", ss)
            print('C play', x); errs_all += errs; await b.close()
        # Hash
        hs = []
        for run in range(2):
            b, pg, errs = await boot(p); await start(pg, 3); hs.append(await pg.evaluate("stateStr()")); print('hash cheer', await pg.evaluate('window.__log')); errs_all += errs; await b.close()
        print('D hash equal', hs[0] == hs[1], len(hs[0])); print('JS errors', errs_all[:5])
asyncio.run(main())
