#!/usr/bin/env python3
"""Ingame-Bild (makeCard) einer oder mehrerer Karten in 4 Varianten: python3 tests/allcards_shot.py <char> <spec> <outprefix> key1 key2 ...
Ergebnis: /tmp/allcards/<outprefix>_<key>.png"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = r"""(k) => { const VV=[['Normal',{}],['Upgrade',{upgraded:true}],['Foil',{foil:true}],['Foil+Upgrade',{foil:true,upgraded:true}]];
  return VV.map(([l,v]) => { const c={...newCard(k),...v}; c.gems=[]; return {lab:CARDS[k].name+' '+l, c}; }); }"""
PLACE = """(items) => { const o=document.createElement('div'); o.id='oqo'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;gap:14px;width:max-content';
  items.forEach(it=>{const w=document.createElement('div'); w.style.cssText='display:flex;flex-direction:column;align-items:center;gap:6px'; const l=document.createElement('div'); l.textContent=it.lab; l.style.cssText='color:#e8e0f0;font:bold 14px sans-serif'; const c=makeCard(it.c); c.style.position='relative'; c.style.margin='0'; c.style.transform='none'; c.style.left=c.style.top='auto'; w.append(l,c); o.append(w);}); document.body.append(o); }"""
async def main():
    ch, sp, pre, keys = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=[ch], seed=9, specs={ch: sp})
        await pg.set_viewport_size({'width': 1100, 'height': 500})
        for k in keys:
            await pg.evaluate('() => { window.__mk = ' + JS + '; window.__pl = ' + PLACE + '; }'); await pg.evaluate('(k) => { window.__items = window.__mk(k); }', k); await pg.evaluate('() => window.__pl(window.__items)'); await pg.wait_for_timeout(1500)
            await (await pg.query_selector('#oqo')).screenshot(path=f'/tmp/allcards/{pre}_{k}.png'); await pg.evaluate("document.getElementById('oqo').remove()")
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
