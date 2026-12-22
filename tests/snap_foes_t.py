"""Stand nach 2 Runden gegen jeden Elite und Boss auf einer zweiten Seite uebernehmen (wie Koop-Wiedereinstieg): Hash muss gleich sein, keine Seitenfehler.
Aufruf: GAME=/tmp/x/g.html python3 tests/snap_foes_t.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; ROUNDS = int(os.environ.get('ROUNDS', '2'))
async def main():
  bad = []; n = 0
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    async def page(errs):
      q = await (await b.new_context()).new_page(); q.on('pageerror', lambda e: errs.append(str(e)[:200])); q.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
      await q.route('**/unpkg.com/**', lambda r: r.abort()); await q.goto('file://' + GAME); await q.wait_for_timeout(1200); return q
    q0 = await page([]); todo = asyncio.Queue()
    for x in await q0.evaluate("Object.keys(BIOMES).flatMap(k => [...(BIOMES[k].elites || []).map(e => [k, 'elite', e]), [k, 'boss', BIOMES[k].boss]])"): todo.put_nowait(x)
    await q0.close()
    async def work():
      nonlocal n
      while not todo.empty():
        bio, kind, key = todo.get_nowait(); ea, eb = [], []; A = await page(ea); B = await page(eb)
        sn = await A.evaluate("""async ([bio, kind, key, R]) => { OPT.speed = 20; const zz = t => new Promise(r => setTimeout(r, t)), W = async () => { await zz(200); for(let i = 0; i < 400 && busy(); i++) await zz(20); };
          dispatch({t:'start', seed:7, roles:{knight:'host', mage:'host', brawler:'host'}, party:['knight','mage','brawler'], specs:{knight:'templar', mage:'elemental', brawler:'knockout'}, mode:'solo'}); await W();
          S.biome = bio; S.biomeIdx = 0; S.room = kind === 'boss' ? 9 : 5; S.eliteBag = [key]; await startFight(kind); await W(); for(const h of heroList()) h.hp = h.maxHp = h.maxHp * 5;
          for(let i = 0; i < 100 && (S.phase !== 'hero' || busy()); i++) await zz(50);
          for(let r = 0; r < R; r++){ for(const h of heroList()) if(!h.dead && !h.turnDone){ const e = alive()[r % alive().length], c = h.hand.find(c => stats(c).dmg > 0 && stats(c).cost <= h.energy); if(c && e) dispatch({t:'play', h:h.id, card:c.id, target:e.id}); await W(); if(!h.dead && !h.turnDone && S.phase === 'hero') dispatch({t:'end', h:h.id}); await W(); }
            for(let i = 0; i < 300 && (S.phase !== 'hero' || busy()); i++) await zz(50); }
          return JSON.stringify({sn:c3SnapTake(), miss:c3SnapEnc(S).miss.filter(x => x.startsWith('fn ')), str:stateStr(), ph:S.phase, r:S.round}); }""", [bio, kind, key, ROUNDS])
        o = json.loads(sn); ok, st = await B.evaluate("s => { const o = JSON.parse(s); const ok = c3SnapApply(o.sn); return [ok, stateStr()]; }", sn); await B.wait_for_timeout(300)
        good = ok and st == o['str'] and not o['miss'] and not eb and not ea; n += 1
        print('OK  ' if good else 'FAIL', bio, kind, key, 'Runde', o['r'], o['ph'], '' if good else (o['miss'], [(x[:160], y[:160]) for x, y in zip(o['str'].split('|'), st.split('|')) if x != y][:3], ea[:2], eb[:2]), flush=True)
        if not good: bad.append(key)
        await A.context.close(); await B.context.close()
    await asyncio.gather(*[work() for _ in range(5)]); await b.close()
  print(n, 'Kaempfe,', 'alle gleich' if not bad else 'ungleich: ' + ', '.join(bad)); sys.exit(1 if bad or not n else 0)
asyncio.run(main())
