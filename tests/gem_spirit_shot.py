"""Bilder 09.12.: Karten mit Spirit-Stein je Stufe (makeCard) + Hand nach Ausspielen -> /tmp/spiritgem/*.png. GAME_URL wie gem_spirit_t.py"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40, gem_spirit_t as T
from playwright.async_api import async_playwright
CARDS_JS = """() => { const h = S.heroes.mage; const items = [];
 const key = Object.keys(CARDS).find(k => CARDS[k].spec === 'druid' && CARDS[k].type === 'attack' && CARDS[k].cost <= 2 && !Object.values(M2_SPIRITS).some(x => x.card === k));
 for(const [lab, tier, up, foil] of [['Epic', 4], ['Legendary', 5], ['Prismatic', 6], ['Prismatic upgraded', 6, 1], ['Prismatic foil', 6, 0, 1]]){
   const c = {...newCard(key), upgraded:!!up, foil:!!foil, gems:[{id:1, type:'spiritgem', tier}]}; items.push({lab, html:makeCard(c).outerHTML}); }
 const o = document.createElement('div'); o.id = 'sq'; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;flex-wrap:wrap;gap:14px;width:1200px';
 for(const it of items){ const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px'; const l = document.createElement('div'); l.textContent = it.lab; l.style.cssText = 'color:#e8e0f0;font:bold 12px sans-serif';
   const hd = document.createElement('div'); hd.innerHTML = it.html; const c = hd.firstElementChild; c.style.position = 'relative'; c.style.margin = '0'; c.style.transform = 'none'; c.style.left = c.style.top = 'auto'; w.append(l, c); o.append(w); }
 document.body.append(o); }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await T.boot(p); await T.start(pg, 1)
        await pg.evaluate(CARDS_JS); await pg.wait_for_timeout(500)
        await (await pg.query_selector('#sq')).screenshot(path='/tmp/spiritgem/cards.png')
        await pg.evaluate("document.getElementById('sq').remove()")
        # Hand vorher / nachher mit Legendary-Stein
        await pg.evaluate("""() => { const h = S.heroes.mage; h.energy = 10; h.hand = h.hand.filter(c => !c.tmp); const key = Object.keys(CARDS).find(k => CARDS[k].spec === 'druid' && CARDS[k].type === 'attack' && CARDS[k].cost <= 2 && !Object.values(M2_SPIRITS).some(x => x.card === k));
          const c = {...newCard(key), gems:[{id:77, type:'spiritgem', tier:6}]}; h.hand.push(c); window.__c = c.id; renderHand && renderHand(); }""")
        await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/spiritgem/hand_before.png')
        await pg.evaluate("() => { const e = alive()[0]; dispatch({t:'play', h:'mage', card:window.__c, target:e.id}); }")
        await T.waitb(pg); await pg.wait_for_timeout(900); await pg.screenshot(path='/tmp/spiritgem/hand_after.png')
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
