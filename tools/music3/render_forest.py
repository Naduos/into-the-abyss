#!/usr/bin/env python3
"""Wald-Musik (v3): wie render.py, lädt aber preview_forest.html (instruments_forest.js + songs/forest.js).
  python3 tools/music3/render_forest.py song|all|stems|cpu|switch ...   (Argumente wie render.py)
  python3 tools/music3/render_forest.py bank                            Sample-Speicher des ganzen Bioms (alle 5 Lieder)
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R

def open_preview(p):
    b = R.browser(p); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type in ('warning', 'error') else None)
    pg.goto('file://' + os.path.join(R.HERE, 'preview_forest.html')); pg.wait_for_timeout(300)
    return b, pg, errs
R.open_preview = open_preview

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'bank':
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b, pg, errs = open_preview(p)
            res = pg.evaluate("""async () => { const names = ['explore','fight','boss','boss3','camp'].flatMap(r => M3.songInsts('forest_' + r));
                const t0 = performance.now(); await M3.prepare(names); return {ms: Math.round(performance.now() - t0), MB: M3.bankBytes() / 1e6,
                insts: Object.fromEntries(Object.entries(M3.bankInfo()).map(([k, v]) => [k, +(v / 1e6).toFixed(2)]).sort((a, b) => b[1] - a[1]))}; }""")
            print(json.dumps(res)); b.close()
    else:
        R.main()
