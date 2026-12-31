#!/usr/bin/env python3
# Skin-Schau pruefen: Kacheln, Bewegungen, jeder Skin im Kampf. Aufruf: python3 tests/skinschau_t.py <ordner> [bilderordner]
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
Z = os.path.abspath(sys.argv[1]); B = sys.argv[2] if len(sys.argv) > 2 else ''
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=Z)); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/index.html'
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']); schlecht = []
    pg = await b.new_page(viewport={'width':1280, 'height':900}); pg.on('pageerror', lambda e: schlecht.append('FEHLER ' + str(e)[:200])); pg.on('console', lambda m: 'Skin-Schau' in m.text and schlecht.append(m.text[:200]))
    await pg.goto(U); await pg.wait_for_selector('#hall svg.hr-fig'); await pg.wait_for_timeout(700)
    if B: await pg.screenshot(path=B + '/oben.png')
    g = next(f for f in pg.frames if f.url.endswith('game.html')); await pg.wait_for_function("document.getElementById('wait').hidden", timeout=60000); await pg.wait_for_function("document.querySelectorAll('#cards button').length > 5")
    names = await g.evaluate("Object.values(SPECS).flat().map(s => [s.id, s.name])"); soll = dict(await pg.evaluate("[...document.querySelectorAll('#wer option')].map(o => [o.value, o.textContent])"))
    for k, n in names:
      if soll.get(k) != n: schlecht.append(f'Name {k}: Schau {soll.get(k)}, Spiel {n}')
    for s in await pg.evaluate("[...document.querySelectorAll('#wer option:not([disabled])')].map(o => o.value)"):
      await pg.select_option('#wer', s); await pg.wait_for_timeout(1500)
      for c in await pg.query_selector_all('#clips button'):
        n = await c.inner_text(); await c.click(); await pg.wait_for_timeout(350); t = await pg.evaluate("[...document.querySelectorAll('#hall svg.hr-fig')].filter(s => s._hr && s._hr.an.length).length")
        if t != 4: schlecht.append(f'{s} {n}: nur {t} von 4 bewegen sich')
        if n == 'Tod': await pg.wait_for_timeout(6500)
      for i in range(4):
        await pg.evaluate("i => document.querySelectorAll('#hall button')[i].click()", i); await pg.wait_for_timeout(900)
        for k in range(2):
          await pg.evaluate("k => document.querySelectorAll('#cards button')[k * 7].click()", k); await pg.wait_for_timeout(700)
          if B and k == 0: await pg.locator('.stage').screenshot(path=f'{B}/{s}_{i}.png')
          await pg.wait_for_timeout(3000)
        d = await g.evaluate("s => { const h = heroList().find(h => h.spec === s), v = HRH.svg(h); return v ? v.innerHTML.length : 0; }", s); print(s, i, d)
        if not d: schlecht.append(f'{s} {i}: keine Figur im Kampf')
    for w, h in ((390, 844), (700, 900)):
      await pg.set_viewport_size({'width':w, 'height':h}); await pg.evaluate('scrollTo(0, 0)'); await pg.wait_for_timeout(600); q = await pg.evaluate('document.documentElement.scrollWidth')
      if q > w: schlecht.append(f'{w}px: Seite {q}px breit')
      if B: await pg.screenshot(path=f'{B}/breite_{w}.png')
    print('ERGEBNIS', 'skinschau ok' if not schlecht else 'FEHLER', *schlecht[:12], sep='\n  '); await b.close()
asyncio.run(main())
