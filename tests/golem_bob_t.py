import asyncio, os, json
from playwright.async_api import async_playwright
# Verbuendeter Kristall-Golem: Dauer-Status laufen wie bei Helden ab (Timed Spotlight u. a.), Namensschild "Bob" (21.12.).
# GAME=/pfad/kopie.html python3 tests/golem_bob_t.py [--shot pfad.png]
import sys
GAME = os.environ.get('GAME', '/tmp/gb/g.html'); FAIL = []
SHOT = sys.argv[sys.argv.index('--shot') + 1] if '--shot' in sys.argv else None
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAIL.append(msg)
KEYS = os.environ.get('KEYS')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        pg = await ctx.new_page(); pg.set_default_timeout(90000)
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
        await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3000)
        await pg.evaluate("OPT.speed=3; OPT.name='x'; localStorage.removeItem('abyssMeta')")
        await pg.evaluate("dispatch({t:'start', seed:777, roles:{knight:'host'}, party:['knight'], specs:{knight:'drunkmaster'}, mode:'solo', formation:['knight'], difficulty:'normal', diffMods:[]})")
        for i in range(40):
            await pg.evaluate("(()=>{ if(S.phase==='biome') dispatch({t:'biomego', h:'knight'}); })()"); await pg.wait_for_timeout(250)
            if await pg.evaluate("S.phase==='hero'"): break
        r = await pg.evaluate("""() => { S.allyGolem = {tier:3, owner:'knight', fights:3, hp:45, maxHp:45}; allySpawn();
          for(const e of S.enemies){ e.hp = e.maxHp = 900; }
          const g = S.heroes.golem, h = S.heroes.knight;
          const ok = sgSpotTAdd(g, 1); h.status.sgAfterglow = 1;
          for(const k of ['weak', 'vulnerable']){ applyStatus(g, k, 2); applyStatus(h, k, 2); }
          updateUnit(g);
          return {ok, st:{...g.status}, who:g.el.querySelector('.who').textContent}; }""")
        print('vorher', r)
        check(r['ok'] and r['st'].get('sgSpotT') == 1, 'Timed Spotlight auf dem Golem gesetzt')
        check(r['who'] == 'Bob', f'Namensschild solo: {r["who"]!r}')
        if SHOT:
            await pg.evaluate("S.mode='coop'; updateUnit(S.heroes.golem); updateUnit(S.heroes.knight)")
            await pg.wait_for_timeout(400)
            await pg.screenshot(path=SHOT)
            w = await pg.evaluate("S.heroes.golem.el.querySelector('.who').textContent")
            check(w == 'Bob', f'Namensschild koop: {w!r}')
            await pg.evaluate("S.mode='solo'; updateUnit(S.heroes.golem); updateUnit(S.heroes.knight)")
        hist = []
        await pg.evaluate("S.heroes.golem.block = 0")
        for rnd in range(3):
            await pg.evaluate("(async()=>{ const r = S.round; dispatch({t:'end', h:'knight'}); })()")
            for i in range(120):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("S.phase==='hero' && S.heroes.knight.turnDone===false"): break
            s = await pg.evaluate("({gblk:(S.heroes.golem||{}).block, round:S.round, g:{...(S.heroes.golem||{status:{}}).status}, h:{...S.heroes.knight.status}})")
            print('Runde', s); hist.append(s)
        check('sgSpotT' not in hist[0]['g'], 'Timed Spotlight nach einer Runde weg (Status entfernt)')
        check(hist[0]['g'].get('sgDrawNext', 0) == 0 and hist[0]['gblk'] >= 6, f'Afterglow beim natuerlichen Ablauf: Golem Block {hist[0]["gblk"]}, sgDrawNext geraeumt')
        for k in ['weak', 'vulnerable']:
            check(hist[-1]['g'].get(k, 0) == hist[-1]['h'].get(k, 0), f'{k}: Golem {hist[-1]["g"].get(k, 0)} Held {hist[-1]["h"].get(k, 0)}')
        await b.close()
    print('FAIL' if FAIL else 'ALL OK'); raise SystemExit(1 if FAIL else 0)
asyncio.run(main())
