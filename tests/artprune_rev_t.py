"""Vergleicht zwei Builds (ohne/mit REVPRUNE): alle SVG.*, CARD_ART und jede Karte im Renderer muessen gleich aussehen; listet Tabellen mit geleerten Bildern.
Aufruf: python3 tests/artprune_rev_t.py voll.html gekuerzt.html"""
import asyncio, sys, re, json
from collections import Counter
from playwright.async_api import async_playwright
JS = r"""async names => { await new Promise(r => setTimeout(r, 1500)); const n = t => String(t).replace(/\b(r1|r2v|v2_|sv|u|g)?[\w]*?\d+_/g, '#').replace(/id="[^"]*"|url\([^)]*\)|href="[^"]*"/g, '#'), o = {};
  const h = t => { let x = 7; for(let i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) | 0; return t.length + ':' + x; };
  for(const nm of names){ let T; try { T = (0, eval)(nm); } catch(e){ continue; } if(!T || typeof T !== 'object' || T instanceof Node || Array.isArray(T)) continue; for(const k of Object.keys(T)){ let v; try { v = T[k]; } catch(e){ continue; } if(typeof v === 'string' && (v.length > 60 || v === '')) o[nm + '.' + k] = v ? h(n(v)) : ''; } }
  for(const k in CARDS){ try { let a = CARDS[k].art; if(typeof a === 'function') a = a(); o['KARTE.' + k] = h(n(a || '')); const e = makeCard({id:1, key:k, gems:[]}); const q = (e && e.querySelector ? e : null); o['MAKE.' + k] = q ? h(n([...q.querySelectorAll('svg')].map(s => s.innerHTML).join('|'))) : 'x'; } catch(e){ o['KARTE.' + k] = 'ERR ' + e.message; } }
  return o; }"""
async def one(p, f, names):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    for u in ('**/*workers.dev/**', '**/unpkg.com/**'): await pg.route(u, lambda r: r.abort())
    await pg.goto('file://' + f); r = await pg.evaluate(JS, names); await b.close(); return r, er
async def main():
    names = sorted(set(re.findall(r'\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{', open(sys.argv[1]).read())))
    async with async_playwright() as p: (a, e1), (b, e2) = await asyncio.gather(one(p, sys.argv[1], names), one(p, sys.argv[2], names))
    d = [k for k in a if a[k] != b.get(k)]; T = Counter(k.split('.')[0] for k in d); hart = [k for k in d if k.split('.')[0] in ('SVG', 'CARD_ART', 'KARTE', 'MAKE', 'WRATH_ART') and not (re.match(r'SVG\.(sf|pi)St_', k) and b.get(k))]   # diese Statussymbole zeigen absichtlich das neue Kartenbild
    print('verglichen', len(a), 'Seitenfehler', e1, e2); print('geleert/anders je Tabelle:', dict(T)); print('FAIL' if hart or e2 else 'OK', len(hart), hart[:20]); sys.exit(bool(hart or e2))
asyncio.run(main())
