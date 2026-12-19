#!/usr/bin/env python3
"""Textüberlauf aller Karten (4 Varianten) mit der echten Anpassung (fitCardDesc/cpCheck) messen: Karten werden sichtbar eingehängt, dann gemessen.
Ausgabe: /tmp/allcards/ovf.json  (Liste {k,v,desc,pill,name}); Bilder der Fälle: python3 tests/allcards_shot.py ..."""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = r"""async (keys) => {
  let host = document.getElementById('__ovf'); if(host) host.remove();
  host = document.createElement('div'); host.id = '__ovf'; host.style.cssText = 'position:fixed;left:0;top:0;width:3000px;height:2000px;overflow:hidden;visibility:hidden;display:flex;flex-wrap:wrap;gap:6px;z-index:-1'; document.body.append(host);
  const VV = [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}], els = [];
  const old = CD_BUILD; CD_BUILD = true;
  for(const k of keys) VV.forEach((v, i) => { try { const c = {...newCard(k), ...v}; if(CARDS[k].sfGift){ c.sfGift = 1; c.sfv = ['N', 'U', 'F', 'FU'][i]; } c.gems = []; const el = makeCard(c); el.style.position = 'relative'; el.style.left = el.style.top = 'auto'; el.style.margin = '0'; el.style.transform = 'none'; host.append(el); els.push([k, i, el]); } catch(e){ els.push([k, i, null, String(e.message)]); } });
  CD_BUILD = old;
  await new Promise(r => setTimeout(r, 1500));
  const out = [];
  for(const [k, i, el, err] of els){ if(!el){ out.push({k, v:i, err}); continue; }
    const d = el.querySelector('.cdesc'), n = el.querySelector('.cname'); if(!d) continue;
    const pill = !!el.querySelector('.cppill'); const o = {k, v:i, desc:d.scrollHeight - d.clientHeight, pill, name:n ? n.scrollWidth - n.clientWidth : 0, fs:parseFloat(getComputedStyle(d.querySelector('.tinydesc') || d).fontSize)};
    const dr = d.getBoundingClientRect(), cr = el.getBoundingClientRect(); const tg = d.querySelector('.tgt'); if(tg){ const tr = tg.getBoundingClientRect(); o.tgtOut = Math.round(tr.bottom - cr.bottom); }
    if(o.desc > 1 || o.pill || o.name > 1 || (o.tgtOut || -9) > -3) out.push(o); }
  host.remove(); return out; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['mage'], seed=9, specs={'mage': 'druid'})
        await pg.set_viewport_size({'width': 1400, 'height': 900})
        keys = await pg.evaluate("Object.keys(CARDS).filter(k => !k.startsWith('__') && !(CARDS[k].curse || CARDS[k].type === 'curse'))")
        res = []
        for i in range(0, len(keys), 60):
            res += await pg.evaluate(JS, keys[i:i + 60])
        json.dump(res, open('/tmp/allcards/ovf.json', 'w'))
        import collections
        print('Karten', len(keys), 'Auffaelle', len(res), 'davon abgeschnitten (desc>1 ohne +more):', sum(1 for r in res if r.get('desc', 0) > 1 and not r.get('pill')), 'mit +more:', sum(1 for r in res if r.get('pill')), 'Name:', sum(1 for r in res if r.get('name', 0) > 1), 'Ziel-Zeile unten raus:', sum(1 for r in res if (r.get('tgtOut') or -9) > -3))
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
