"""Bilder 09.12.: Halo-Karten je Stufe (normal, Wrath), Plunder Prismatic Karte + nach dem Ausspielen (2 Gems), Glossar. -> /tmp/gems_hpl/*.png"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///tmp/gems_hpl/game.html'); OUT = '/tmp/gems_hpl'
GRID = """([items, per, id]) => { const o = document.createElement('div'); o.id = id; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;flex-direction:column;gap:14px;width:max-content';
  for(let i = 0; i < items.length; i += per){ const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:14px'; items.slice(i, i + per).forEach(it => { const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px';
    const l = document.createElement('div'); l.textContent = it.lab; l.style.cssText = 'color:#ddd;font:12px sans-serif'; w.append(l); const t = document.createElement('div'); t.innerHTML = it.html; w.append(t.firstChild); r.append(w); }); o.append(r); } document.body.append(o); }"""
async def boot(p, hero, spec):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await (await b.new_context(viewport={'width':1280,'height':720}, device_scale_factor=2)).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3")
    await pg.evaluate("([h, sp]) => dispatch({t:'start', seed:7, roles:{[h]:'host'}, party:[h], specs:{[h]:sp}, mode:'solo'})", [hero, sp := spec])
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    return b, pg, errs
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p, 'mage', 'celestial')
        for wrath in (0, 1):
            items = await pg.evaluate("""(w) => { const h = S.heroes.mage; h.m2.wrath = w; const out = [];
              for(const tier of [4, 5, 6]) for(const [l, v] of [['normal', {}], ['Upgrade', {upgraded:true}], ['Foil', {foil:true}], ['Foil+Upgrade', {foil:true, upgraded:true}]]){
                const c = {...newCard('celmend'), ...v, gems:[{id:70 + tier, type:'halogem', tier}]}; h.deck.push(c); h.hand.push(c); out.push({lab:['Epic', 'Legendary', 'Prismatic'][tier - 4] + ' Halo, ' + l + (w ? ', in Wrath' : ''), html:makeCard(c).outerHTML}); }
              return out; }""", wrath)
            await pg.evaluate(GRID, [items, 4, 'hg' + str(wrath)]); await pg.wait_for_timeout(400)
            await (await pg.query_selector('#hg' + str(wrath))).screenshot(path=f'{OUT}/halo_cards_{"wrath" if wrath else "normal"}.png')
            await pg.evaluate("(id) => document.getElementById(id).remove()", 'hg' + str(wrath))
        print(errs); await b.close()
        # Plunder
        b, pg, errs = await boot(p, 'assassin', 'thief')
        key = await pg.evaluate("Object.keys(CARDS).filter(k => CARDS[k].spec === 'thief' && CARDS[k].type === 'attack' && CARDS[k].dmg > 0 && !(CARDS[k].hits > 1)).slice(0, 1)[0]")
        items = await pg.evaluate("""(k) => { const h = S.heroes.assassin; const out = [];
          for(const tier of [5, 6]) for(const [l, v] of [['normal', {}], ['Upgrade', {upgraded:true}], ['Foil', {foil:true}], ['Foil+Upgrade', {foil:true, upgraded:true}]]){
            const c = {...newCard(k), ...v, gems:[{id:80 + tier, type:'lootgem', tier}]}; h.deck.push(c); out.push({lab:['', '', '', '', '', 'Legendary', 'Prismatic'][tier] + ' Plunder, ' + l, html:makeCard(c).outerHTML}); }
          return out; }""", key)
        await pg.evaluate(GRID, [items, 4, 'pg']); await pg.wait_for_timeout(400)
        await (await pg.query_selector('#pg')).screenshot(path=f'{OUT}/plunder_cards.png'); await pg.evaluate("document.getElementById('pg').remove()")
        # ausspielen: Prismatic -> 2 Gems
        r = await pg.evaluate("""async (k) => { const h = S.heroes.assassin; h.energy = 10; const e = alive()[0]; e.hp = 1; e.maxHp = 300; const c = {...newCard(k), gems:[{id:99, type:'lootgem', tier:6}]}; h.deck.push(c); h.hand.push(c);
          const n0 = h.gems.length; dispatch({t:'play', h:'assassin', card:c.id, target:e.id}); for(let i = 0; i < 40; i++){ await sleep(100); if(!busy() && i > 3) break; }
          return {n0, n1:h.gems.length, new:h.gems.slice(n0).map(g => gemTitle(g)), desc:cardDesc(c).replace(/<[^>]+>/g, ' ')}; }""", key)
        print('play', r)
        await pg.evaluate("() => { try { openInventory ? openInventory() : null; } catch(e){} }"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'{OUT}/plunder_after_play.png'); print(errs); await b.close()
asyncio.run(main())
