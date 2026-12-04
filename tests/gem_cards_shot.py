#!/usr/bin/env python3
"""Bild: Counter Punch mit verschiedenen Edelsteinen (echter Renderer makeCard) + Ueberlauf-Check. Aufruf: GAME_URL=... python3 tests/gem_cards_shot.py [/tmp/counterpunch_gems.png]"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/counterpunch_gems.png'
JS = r"""() => { const h = S.heroes.brawler, real = h.deck.find(x => cardD(x).punchCard); const items = [];
 const L = [['N',{},[]],['N',{},[['burn',4]]],['N',{},[['poison',4]]],['N',{},[['ice',4]]],['N',{},[['lightning',4]]],['N',{},[['vampire',4]]],
            ['U',{upgraded:true},[['burn',2]]],['U',{upgraded:true},[['damage',4]]],['F',{foil:true},[['radius',4]]],['FU',{foil:true,upgraded:true},[['burn',4],['poison',2]]],['N',{},[['cuts',4]]],['N',{},[['bellgem',4]]]];
 for(const [vn, v, gs] of L){ const c = {...real, upgraded:!!v.upgraded, foil:!!v.foil, gems:gs.map(([t,tier],i) => ({id:i+1, type:t, tier}))};
   items.push({lab: vn + (gs.length ? ' + ' + gs.map(g => g.join(' ')).join(' + ') : ' (no gem)'), html: makeCard(c).outerHTML}); }
 const o = document.createElement('div'); o.id = 'cpq'; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;flex-wrap:wrap;gap:14px;width:1180px';
 for(const it of items){ const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px'; const l = document.createElement('div'); l.textContent = it.lab; l.style.cssText = 'color:#e8e0f0;font:bold 12px sans-serif';
   const hd = document.createElement('div'); hd.innerHTML = it.html; const c = hd.firstElementChild; c.style.position = 'relative'; c.style.margin = '0'; c.style.transform = 'none'; c.style.left = c.style.top = 'auto'; w.append(l, c); o.append(w); }
 document.body.append(o);
 const over = []; o.querySelectorAll('.card, [class*=card]').forEach(c => { c.querySelectorAll('*').forEach(e => { if(e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflow !== 'visible') over.push(e.className); }); });
 return over; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['brawler'], seed=5)
        await pg.set_viewport_size({'width':1280, 'height':1000})
        over = await pg.evaluate(JS); await pg.wait_for_timeout(400)
        await (await pg.query_selector('#cpq')).screenshot(path=OUT)
        print('Ueberlauf:', over[:5], 'JS-Fehler:', errs[:3], '->', OUT); await b.close()
asyncio.run(main())
