#!/usr/bin/env python3
"""Kartenbilder: vorhanden, nicht leer, kein doppeltes Bild (Regel 1), Rendering im echten makeCard nicht leer.
Aufruf: GAME_URL=file:///pfad.html python3 tests/cardaudit/art_audit.py [out.json]   Exit 1 bei Fehlern."""
import asyncio, sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import r40
from playwright.async_api import async_playwright
JS = r"""() => {
 const res = {n:0, missing:[], empty:[], dup:[], err:[], blank:[]}; const seen = {};
 const norm = s => String(s).replace(/\s+/g, ' ').replace(/id="[^"]*"|url\(#[^)]*\)|href="#[^"]*"|clip-path="[^"]*"/g, '').trim();
 for(const k of Object.keys(CARDS)){ if(k.startsWith('__')) continue; const d = CARDS[k]; res.n++;
   if(typeof d.art !== 'function'){ res.missing.push(k); continue; }
   let a; try { a = d.art(); } catch(e){ res.err.push(k + ': ' + e.message); continue; }
   if(!a || a.length < 80 || !/<(path|rect|circle|ellipse|polygon|line|g|image)/.test(a)){ res.empty.push(k); continue; }
   const h = norm(a); (seen[h] = seen[h] || []).push(k); }
 for(const h in seen) if(seen[h].length > 1) res.dup.push(seen[h]);
 /* Rendering: echte Karte, Bildbereich mit Inhalt (SVG hat Boxgroesse) */
 const old = CD_BUILD; CD_BUILD = true; const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-3000px;top:0'; document.body.append(host);
 for(const k of Object.keys(CARDS)){ if(k.startsWith('__') || res.missing.includes(k) || res.empty.includes(k)) continue;
   try { const el = makeCard({...newCard(k)}); host.append(el); const s = el.querySelector('.cart-base svg'), b = el.querySelector('.cart-base');
     if(!s || !b || s.getBoundingClientRect().width < 10 || s.querySelectorAll("path,circle,rect,ellipse,polygon,line,polyline,image,text").length < 2) res.blank.push(k); el.remove(); } catch(e){ res.err.push(k + ' render: ' + e.message); } }
 CD_BUILD = old; host.remove(); return res; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['knight'], seed=21, specs={'knight': 'templar'})
        r = await pg.evaluate(JS); r['pageerrs'] = errs[:5]
        json.dump(r, open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/cardaudit_art.json', 'w'), ensure_ascii=False, indent=1)
        print({k: (len(v) if isinstance(v, list) else v) for k, v in r.items()}); await b.close()
        sys.exit(1 if any(r[k] for k in ('missing', 'empty', 'dup', 'err', 'blank', 'pageerrs')) else 0)
asyncio.run(main())
