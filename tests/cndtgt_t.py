# Regression: Zielbedingungen (If the target is below 50% HP …) gelten dem gezogenen/gewählten Ziel
import asyncio, sys, re
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
SETUP = """(async () => { if(S.enemies.filter(e => !e.dead).length < 2){ await summonMinion(S.enemies[0], Object.keys(MINIONS)[0]); } FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage; h.spec = 'celestial'; h.dead = false; h.maxHp = 100; h.hp = 60; h.block = 0; h.status = {}; h.energy = 10; h.discard = []; h.vanished = [];
  h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:1, haloThr:3, lcount:0, spirit:null}; h.m2dot = []; h.m2hot = [];
  S.enemies.forEach(e => { e.dead = false; e.maxHp = 200; e.hp = 200; e.block = 0; e.status = {}; e.passive = {}; e.frozen = false; e.m2dot = []; e.m2bb = null; });
  const c = newCard('divineinterv'); c.gems = []; h.hand = [c]; h.deck.push(c);
  S.enemies.forEach(e => { e.maxHp = 200; e.hp = 200; }); S.enemies[0].hp = 60; S.phase = 'hero'; S.active = h.id; S.round = 1; refreshUI(); return S.enemies.length; })()"""
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 9
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1280,'height':720})
    await pg.add_init_script("window.__errs=[]; addEventListener('error', e => window.__errs.push(String(e.message)));")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///tmp/ct_game.html'); await pg.wait_for_timeout(1200)
    await pg.evaluate(f"OPT.speed=5; dispatch({{t:'start', seed:{SEED}, roles:{{mage:'host'}}, party:['mage'], specs:{mage:'elemental'}, mode:'solo'}})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    await pg.evaluate("document.querySelector('#specScreen').classList.remove('show')"); n = await pg.evaluate(SETUP); print('enemies', n); await pg.wait_for_timeout(500)
    on = "(() => { const el = document.querySelector('#hand .card .cnd, .dragGhost .cnd'); return el ? el.classList.contains('on') : null; })()"
    onG = "(() => { const el = document.querySelector('.dragGhost .cnd'); return el ? el.classList.contains('on') : null; })()"
    print(await pg.evaluate("(() => { let e = document.querySelector('.sp-detail'); const o = []; while(e && e !== document.body){ o.push(e.tagName + '#' + e.id + '.' + e.className); e = e.parentElement; } return o; })()"))
    await pg.evaluate("document.querySelector('#specScreen').classList.remove('show')")
    res = {}
    print(await pg.evaluate("[S.phase, activeHero() && activeHero().id, activeHero().turnDone, activeHero().hand.length, mine('mage'), !!peekHero(), activeHero().energy, stats(activeHero().hand[0]).cost]"), bb0 := None)
    res['hand'] = await pg.evaluate(on)
    card = await pg.query_selector('#hand .card'); bb = await card.bounding_box()
    pts = await pg.evaluate("S.enemies.map(e => { const r = e.el.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; })")
    print(pts, await pg.evaluate('S.enemies.map(e => [e.name, e.hp, e.dead])'), await pg.evaluate('pts => pts.map(p => { const e = document.elementFromPoint(p[0], p[1]); return e && e.className + " " + !!e.closest(".unit"); })', pts))
    for idx, nm in ((0, 'low'), (1, 'high')):
      await pg.mouse.move(bb['x'] + bb['width']/2, bb['y'] + bb['height']/2); await pg.wait_for_timeout(400); res['top'] = await pg.evaluate('(() => { const e = document.elementFromPoint(%d, %d); return e && (e.className + " " + (e.closest(".card") ? "card" : "")); })()' % (bb['x'] + bb['width']/2, bb['y'] + bb['height']/2)); await pg.evaluate('dragDown({button:0, clientX:%d, clientY:%d}, 0)' % (bb['x'] + bb['width']/2, bb['y'] + bb['height']/2))
      await pg.mouse.move(pts[idx][0], pts[idx][1] + 5, steps=12); await pg.wait_for_timeout(1500)
      res[nm] = await pg.evaluate(onG); res[nm+'_dbg'] = await pg.evaluate("[DRAG.down, DRAG.active, !!DRAG.ghost, DRAG.over && DRAG.over.name, document.querySelectorAll('.dragGhost').length, (document.querySelector('.dragGhost')||{}).innerText]")
      res[nm + '_pv'] = await pg.evaluate("[...document.querySelectorAll('.dmgprev')].map(x => x.textContent.trim())")
      await pg.screenshot(path=f'/tmp/ct_drag_{nm}.png')
      await pg.mouse.move(640, 650, steps=6); await pg.wait_for_timeout(300)
      res[nm + '_off'] = await pg.evaluate(onG)
      await pg.mouse.up(); await pg.wait_for_timeout(500)
    print(res)
    # Echter Schaden je Ziel
    for idx in (0, 1):
      await pg.evaluate(SETUP); await pg.wait_for_timeout(300)
      r = await pg.evaluate("""async (i) => { const h = S.heroes.mage, e = S.enemies[i], hp0 = e.hp; dispatch({t:'play', h:h.id, card:h.hand[0].id, target:e.id});
        for(let k=0;k<600 && busy();k++) await new Promise(r=>setTimeout(r,10)); return hp0 - e.hp; }""", idx)
      print('real dmg on', idx, r)
    # Nur ein Gegner uebrig, unter 50 %: gruen auf der Hand
    await pg.evaluate(SETUP); await pg.evaluate("S.enemies[1].dead = true; S.enemies[1].hp = 0; refreshUI()"); await pg.wait_for_timeout(500)
    print('single low:', await pg.evaluate(on))
    await pg.evaluate("S.enemies[1].dead = false; S.enemies[1].hp = 200; S.enemies[0].dead = true; S.enemies[0].hp = 0; refreshUI()"); await pg.wait_for_timeout(500)
    print('single high:', await pg.evaluate(on))
    print(await pg.evaluate("window.__errs.slice(0,4)"))
    await b.close()
asyncio.run(main())
