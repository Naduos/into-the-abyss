# Regression: Litany of Light / Twin Stars (Celestial) – Kartentext x Treffer == Heilung == Vorschau == Historie (auch Value-Edelstein, Foil, Upgrade, Verdant Bloom)
# Aufruf: python3 tests/litany_heal_t.py [game.html] [screenshot.png]
import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = open('/home/claude/dev/tests/litany_heal_t.js').read()
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'; SHOT = sys.argv[2] if len(sys.argv) > 2 else None
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=5; dispatch({t:'start', seed:9, roles:{mage:'host',knight:'host'}, party:['mage','knight'], mode:'solo', specs:{mage:'celestial',knight:'templar'}, formation:['knight','mage']})")
    for k in range(150):
      if await pg.evaluate("S.phase==='spec'"): await pg.evaluate("dispatch({t:'spec',h:'mage',spec:'celestial'}); if(S.heroes.knight && S.phase==='spec') dispatch({t:'spec',h:'knight',spec:'templar'})")
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    rows = await pg.evaluate(JS)
    frows = await pg.evaluate(open('/home/claude/dev/tests/litany_af_t.js').read())
    fbad = [r for r in frows if not ((r['dReal'] == r['dPv'] == r['dHist'] == r['exp']) if not r['wrath'] else (r['dReal'] == r['dPv'] and r['exp'] <= r['dReal'] <= 2 * r['exp']))]   # Wrath: Schaden wird durch Wrath-Multiplikator skaliert, aber nur 1x (nicht pro Treffer)
    print('Arcane Focus (nur 1. Tick):', len(frows), 'Faelle,', len(fbad), 'Abweichungen')
    for r in fbad[:10]: print(' ', json.dumps(r))
    bad = [r for r in rows if not (r['exp'] == r['pv'] == r['real'] == r['hist'])]
    print('Mehrfach-Heilkarten:', len(rows), 'Faelle,', len(bad), 'Abweichungen', errs[:3])
    for r in bad[:10]: print(' ', json.dumps(r))
    if SHOT:   # echtes Spielbild: Potent Litany of Light auf der Hand, ausgespielt auf sich selbst, Historie offen
      await pg.evaluate("""(async () => { FASTFWD = false; OPT.speed = 5; const h = S.heroes.mage; S.affix = null; h.status = {}; h.maxHp = 100; h.hp = 40; h.energy = 6; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:0, haloThr:3, lcount:0, spirit:null};
        h.m2.focusQ = [{v:7, n:1, cr:null}]; h.m2.focus = 7; S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp; }); S.history = [];
        const mk = () => { const c = newCard('litanylight'); c.gems = [{id:uid++, type:'damage', tier:3}]; return c; };
        const a = mk(), b = mk(); h.hand = [a, b]; renderHand(); updateUnit(h);
        dispatch({t:'play', h:h.id, card:a.id, target:h.id}); for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 25));
        renderHand(); updateUnit(h); showStats('history'); })()""")
      await pg.wait_for_timeout(800)
      await pg.hover('.hcard')   # Karte aus der Historie einblenden (Kartentext neben dem +32 HP)
      await pg.wait_for_timeout(400)
      await pg.screenshot(path=SHOT)
    await b.close()
    sys.exit(1 if bad or fbad or errs else 0)
asyncio.run(main())
