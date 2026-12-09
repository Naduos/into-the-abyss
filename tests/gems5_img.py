"""Bilder 09.12.: Karten mit Edelstein je Stufe (echter Renderer makeCard) -> /tmp/gems5/cards_<gem>.png, dazu Varianten normal/Upgrade/Foil/Foil+Upgrade -> /tmp/gems5/variants.png"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = """([items, per, id]) => { document.getElementById(id)?.remove(); const o = document.createElement('div'); o.id = id; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:12px;display:flex;flex-direction:column;gap:12px;width:max-content';
  for(let i = 0; i < items.length; i += per){ const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:12px'; items.slice(i, i + per).forEach(it => { const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;color:#ddd;font:11px sans-serif'; w.innerHTML = it.html; const l = document.createElement('div'); l.textContent = it.lab; w.append(l); r.append(w); }); o.append(r); }
  document.body.append(o); }"""
BUILD = """(spec) => { const h = S.heroes.knight, out = []; const K = {attack:'heavystrike', skill:'battlerhythm', block:'braceyourself', buff:'retribaura'};
  for(const [g, ty, tiers, o] of spec){ for(const t of tiers){ const c = {...newCard(K[ty]), gems:[{type:g, tier:t}], ...(o || {})}; h.deck.push(c); h.hand.push(c); out.push({lab:GEM_TYPES[g].name + ' T' + t + (o ? ' ' + Object.keys(o).join('+') : ''), html:makeCard(c).outerHTML}); } }
  return out; }"""
SPEC = [('overturegem','buff',[5,6]), ('echogem','skill',[4,5,6]), ('bulwarkgem','block',[3,4,5,6]), ('wardinggem','attack',[2,3,4,5,6]), ('secondwindgem','attack',[2,3,4,5,6]), ('stoneskingem','attack',[4,5,6])]
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['knight'], seed=21, specs={'knight':'templar'})
        pg2 = pg; await pg2.set_viewport_size({'width':1700, 'height':900})
        for g, ty, tiers in SPEC:
            items = await pg.evaluate(BUILD, [[g, ty, tiers, None]])
            await pg.evaluate(JS, [items, 5, 'gq']); await pg.wait_for_timeout(300)
            await (await pg.query_selector('#gq')).screenshot(path=f'/tmp/gems5/cards_{g}.png')
        V = [{}, {'upgraded':True}, {'foil':True}, {'foil':True, 'upgraded':True}]
        items = []
        for g, ty, t in [('echogem','skill',5), ('bulwarkgem','block',4), ('wardinggem','attack',5), ('secondwindgem','attack',4)]:
            for o in V: items += await pg.evaluate(BUILD, [[g, ty, [t], o or None]])
        await pg.evaluate(JS, [items, 4, 'gq']); await pg.wait_for_timeout(300)
        await (await pg.query_selector('#gq')).screenshot(path='/tmp/gems5/variants.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
