import asyncio, json, sys
DEFSPEC = {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver','eldritch':'acolyte','singer':'melody'}   # echte Subklassen, nie Grundmodell
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:300]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1500)
    party=['ranger','assassin','soulbinder']
    await pg.evaluate(f"OPT.speed=3; dispatch({{t:'start', seed:5, roles:{json.dumps({k:'host' for k in party})}, party:{json.dumps(party)}, specs:{json.dumps({c:DEFSPEC[c] for c in party if c in DEFSPEC})}, mode:'solo'}})")
    for k in range(150):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.evaluate(r40.STEP); await pg.wait_for_timeout(150)
    print('phase', await pg.evaluate("S.phase"), [await pg.evaluate("heroList().map(h=>h.spec)")])
    # Glossar: alle Tabs und alle Spec-Kartenlisten
    for t in ['cards','gems','status']:
      try: await pg.evaluate(f"showGlossary('{t}')")
      except Exception as e: print(t, str(e)[:300])
    ks = await pg.evaluate("[...document.querySelectorAll('#vNote .gspec, [data-k]')].map(b=>b.dataset.k).filter(Boolean)")
    for k in ks[:60]:
      try: await pg.evaluate(f"showGlossary('cards','{k}')")
      except Exception as e: print(k, str(e)[:200])
    await pg.evaluate("showGlossary('status')"); await pg.wait_for_timeout(300)
    txt = await pg.evaluate("document.body.innerText")
    for w in ['Trap','Static','Push','Radiance','Sealed Veins','Pain Chain','Lifeline','Sigil','Soul Weapon']: print(w, 'in glossary' if w in txt else 'MISSING')
    await pg.screenshot(path='/tmp/c3/ui_gloss.png')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    # Menü-Knöpfe durchklicken
    for label in ['Menu','Stats','Inventory']:
      try:
        await pg.get_by_text(label, exact=True).first.click(timeout=2000); await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/c3/ui_{label}.png'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        print(label,'ok')
      except Exception as e: print(label,'click fail',str(e)[:120])
    # Karten auf die Hand, Hover über Karten und Fallen
    await pg.evaluate("""(()=>{ const h=S.heroes.assassin; h.spec='thief'; S.active='assassin'; h.hand=['c3_tripwire','c3_grandtheft','c3_stickyfingers','c3_houseoftraps','c3_decoychest'].map(k=>newCard(k)); h.energy=10; const e=alive()[0]; e.status.strength=3; e.status.c3static=2; c3SetTrap(h,e,'tripwire',{n:8}); refreshUI(); })()""")
    await pg.wait_for_timeout(600)
    cards = await pg.query_selector_all('#hand .card')
    for c in cards:
      await c.hover(); await pg.wait_for_timeout(250)
    await cards[1].hover(); await pg.wait_for_timeout(300)
    print('lockview on hover steal card:', await pg.evaluate("document.body.classList.contains('lockview')"))
    tr = await pg.query_selector('.c3trap')
    if tr:
      await tr.hover(); await pg.wait_for_timeout(500); print('trap tip:', await pg.evaluate("(document.querySelector('#tip')||{}).innerText||''"))
    await pg.screenshot(path='/tmp/c3/ui_hand.png')
    # Karte ziehen auf Gegner (Vorschau)
    try:
      c = (await pg.query_selector_all('#hand .card'))[0]; bb = await c.bounding_box(); eb = await (await pg.query_selector('.unit.enemy .sprite')).bounding_box()
      await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+20); await pg.mouse.down(); await pg.mouse.move(eb['x']+eb['width']/2, eb['y']+eb['height']/2, steps=8); await pg.wait_for_timeout(400); await pg.mouse.up(); await pg.wait_for_timeout(1500)
      print('drag-play traps on enemy:', await pg.evaluate("alive()[0].c3traps.map(t=>t.k)"))
    except Exception as e: print('drag fail', str(e)[:200])
    # Zug beenden -> Gegnerzug mit Falle
    await pg.evaluate("heroList().forEach(h=>{ if(!h.dead) dispatch({t:'end', h:h.id}); })")
    for k in range(200):
      if await pg.evaluate("S.phase==='hero' && !busy()"): break
      await pg.wait_for_timeout(150)
    print('after enemy turn traps:', await pg.evaluate("alive().map(e=>(e.c3traps||[]).length)"), 'round', await pg.evaluate('S.round'))
    print('errors:', errs[:5]); await b.close()
asyncio.run(main())
