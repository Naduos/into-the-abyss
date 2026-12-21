#!/usr/bin/env python3
"""Musik v3 – Berg-Biom: wie render.py, lädt aber preview_mountain.html (engine + instruments + instruments_mountain + songs/mountain.js).
  python3 tools/music3/render_mountain.py song mountain_explore | all | stems NAME | cpu NAME | switch A B T   (Optionen wie render.py)
  'all' rendert hier nur die mountain_*-Lieder (Messwerte -> bilder/musik/messwerte_mountain.json)."""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import render as R

def open_preview(p):
    b = R.browser(p); pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type in ('warning', 'error') else None)
    pg.goto('file://' + os.path.join(HERE, 'preview_mountain.html')); pg.wait_for_timeout(300)
    return b, pg, errs
R.open_preview = open_preview

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'all':
        from playwright.sync_api import sync_playwright
        tail = 20
        with sync_playwright() as p:
            b, pg, errs = open_preview(p)
            names = [n for n in pg.evaluate("Object.keys(M3.SONGS)") if n.startswith('mountain')]
            res = []
            for n in names:
                r = R.render_new(pg, n, None, tail); res.append(r); print(json.dumps(r), flush=True)
            json.dump(res, open(os.path.join(R.OUT, 'messwerte_mountain.json'), 'w'), indent=1)
            if errs: print('ERR', json.dumps(errs[:20]))
            b.close()
    else:
        R.main()
