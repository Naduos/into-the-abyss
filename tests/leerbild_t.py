"""Meldet Gegnerbilder (SVG.b_*), die leer sind (Gegner waere im Kampf unsichtbar).  GAME=kopie.html python3 tests/leerbild_t.py"""
import os, sys
from playwright.sync_api import sync_playwright
f = os.path.abspath(os.environ.get('GAME', '/home/claude/src/game.html'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = b.new_context()
    c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else r.abort())
    g = c.new_page(); g.goto('file://' + f); g.wait_for_timeout(5000)
    n, leer = g.evaluate("""() => { const a = Object.keys(SVG).filter(k => /^b_/.test(k)); return [a.length, a.filter(k => !/<(path|circle|ellipse|rect|polygon)\\b/.test(String(SVG[k] || '')))]; }""")
    b.close()
print(n, 'Gegnerbilder, leer:', leer or 'keine'); print('ERGEBNIS', 'ok' if n > 50 and not leer else 'FEHLER'); sys.exit(not (n > 50 and not leer))
