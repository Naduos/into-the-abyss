#!/usr/bin/env python3
# Skin-Schau pruefen: Kacheln, Bewegungen, Formen, jeder Skin im Kampf. Aufruf: python3 tests/skinschau_t.py <ordner> [bilderordner]
# NUR=barbarian,elemental prueft nur diese Subklassen ausfuehrlich, die uebrigen kurz (Figur da, bewegt sich). JOBS = Seiten gleichzeitig (4)
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../tools/skin_schau')); import bogen; sperre = bogen.allein()   # hoechstens 3 Browser zusammen mit den Zeichnern
Z = os.path.abspath(sys.argv[1]); B = sys.argv[2] if len(sys.argv) > 2 else ''; NUR = [x for x in os.environ.get('NUR', '').split(',') if x]
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=Z)); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/index.html'
schlecht = []
async def seite(b):
  pg = await b.new_page(viewport={'width':1280, 'height':900}); pg.on('pageerror', lambda e: schlecht.append('FEHLER ' + str(e)[:200])); pg.on('console', lambda m: ('Skin-Schau' in m.text or 'hero_atk' in m.text) and schlecht.append(m.text[:200]))
  await pg.goto(U, timeout=300000); await pg.wait_for_selector("#hall svg.hr-fig", timeout=120000); return pg
ANZ = "document.querySelectorAll('#hall > button').length"
AN = "[...document.querySelectorAll('#hall svg.hr-fig')].filter(s => s._hr && s._hr.an.length).length"
# Steht der Held wirklich sichtbar da (nicht nur im DOM), kann die Malhilfe (figmal.js) ihn lesen, sitzt das Randlicht nur an Formen, laeuft die Angriffshaltung (HATK.reg solve) genau einmal je Bild?
HELD = """async s => { const h = heroList().find(h => h.spec === s), v = HRH.svg(h), f = [], S = HATK.SPEC[s] || {}; if(!v) return {l:0, n:null, f:['keine Figur im Kampf']};
 const da = e => e && getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .5; for(let q = 0; q < 20 && !da(v) && !da(v.parentNode.querySelector('.fm-cv')); q++) await new Promise(r => setTimeout(r, 100)); if(!da(v) && !da(v.parentNode.querySelector('.fm-cv'))) f.push('Figur ist unsichtbar');
 { let t = ''; try { FIGMAL.lesen(v); } catch(e){ t = e.nein || String(e && e.stack || e); }   // selbst lesen: FIGMAL.nein haelt auch Versuche fest, die nur abbrachen, weil die Zeichnung sich gerade aenderte
 if(t && !/Filter|Zusatz|Bewegung/.test(t)) f.push('Malhilfe kann ' + v.dataset.hr + ' nicht lesen: ' + t); }
 if(v.querySelector('clipPath .lt-r')) f.push('Randlicht sitzt in einem Beschnitt'); let n = null; const F = HR6.FIG[v.dataset.hr];
 if(S.solve){ const Z = new WeakMap(), x = S.solve, y = F.solve; S.solve = function(T){ Z.set(T, (Z.get(T) || 0) + 1); return x.apply(this, arguments); }; F.solve = function(){ const T = y.apply(this, arguments); n = Math.max(n || 0, Z.get(T) || 0); return T; }; HR6.play(v, 'hurt'); await new Promise(r => setTimeout(r, 400)); S.solve = x; F.solve = y; if(n !== null && n !== 1) f.push('Angriffshaltung wirkt ' + n + 'mal auf dieselbe Haltung'); }
 const K = v.dataset.hr, sk = (h.el.dataset.art || '').split('~')[1], q = sk && (HR_ART[sk + K.slice(s.length)] ? sk + K.slice(s.length) : sk), z = k => (HR_ART[k].match(/ d="[^"]+"|#[0-9a-f]{6}\\b/g) || []).join('');
 if(sk && z(K) !== z(q)) f.push('im Kampf steht nicht die Zeichnung von ' + q);   // die Figur traegt Reste eines anderen Skins
 return {l:v.innerHTML.length, n, f}; }"""
async def kampf(b, specs, teil=0, von=1):   # teil/von: jede von-te Figur, laeuft nebeneinander auf zwei Seiten
  pg = await seite(b); g = next(f for f in pg.frames if f.url.endswith('game.html')); await pg.wait_for_function("document.getElementById('wait').hidden", timeout=60000)
  for s in specs:
    await pg.select_option('#wer', s); await pg.wait_for_function("document.querySelectorAll('#cards button').length > 5"); await pg.wait_for_timeout(1200); st = await pg.evaluate("[...document.querySelectorAll('#stufen button')].map(e => e.dataset.v)") if s in ('druid', 'celestial', 'acolyte', 'barbarian') else []
    for i in range(teil, await pg.evaluate(ANZ), von):
      await pg.evaluate("i => document.querySelectorAll('#hall > button')[i].click()", i); await pg.wait_for_timeout(700)
      if st: await pg.evaluate("v => [...document.querySelectorAll('#stufen button')].find(e => e.dataset.v === v).click()", st[i % len(st)] if i else st[-1]); await pg.wait_for_timeout(700)
      for k in range(2):
        await pg.evaluate("k => document.querySelectorAll('#cards button')[k * 7].click()", k); await pg.wait_for_timeout(700)
        if B and k == 0: await pg.locator('.stage').screenshot(path=f'{B}/{s}_{i}.png')
        await pg.wait_for_timeout(2300)
      d = await g.evaluate(HELD, s); print(s, i, d['l'], 'Haltung', d['n'])
      for f in d['f']: schlecht.append(f'{s} {i}: {f}')
  await pg.close()
async def kacheln(b, specs):
  pg = await seite(b)
  for s in specs:
    await pg.select_option('#wer', s); await pg.wait_for_timeout(300); N = await pg.evaluate(ANZ)
    if await pg.evaluate("(() => { const e = document.getElementById('stufen'); return e.hidden === e.getBoundingClientRect().height > 0; })()"): schlecht.append(f'{s}: Zeile fuer Formen und Stufen steht falsch da')
    if NUR and s not in NUR:
      if await pg.evaluate("document.querySelectorAll('#hall .fig svg.hr-fig').length + document.querySelectorAll('#hall .leer').length") not in range(3, 13): schlecht.append(f'{s}: falsche Zahl Felder')
      continue
    if B: await pg.locator('#hall').screenshot(path=f'{B}/{s}_hall.png')
    for n in await pg.evaluate("[...document.querySelectorAll('#clips button')].map(e => e.textContent)"):
      await pg.evaluate("n => [...document.querySelectorAll('#clips button')].find(e => e.textContent === n).click()", n); await pg.wait_for_timeout(200); t = await pg.evaluate(AN)
      if t != N: schlecht.append(f'{s} {n}: nur {t} von {N} bewegen sich')
      if n == 'Tod': await pg.wait_for_timeout(7000)
    for v in await pg.evaluate("[...document.querySelectorAll('#stufen button')].map(e => e.dataset.v).reverse()") if not await pg.evaluate("document.getElementById('stufen').hidden") else []:
      await pg.evaluate("v => [...document.querySelectorAll('#stufen button')].find(e => e.dataset.v === v).click()", v); await pg.wait_for_timeout(900)
      for _ in range(26):   # der Wechsel dauert bis 3,3 s, auf vollem Rechner etwas laenger; bleibt eine alte Gestalt laenger als 6 s stehen, ist es ein Fehler
        t = await pg.evaluate("[document.querySelectorAll('#hall svg.hr-fig').length, [...document.querySelectorAll('#hall svg.hr-fig')].filter(e => +getComputedStyle(e).opacity > .9).length]")
        if t == [N, N]: break
        await pg.wait_for_timeout(200)
      if t != [N, N]: schlecht.append(f'{s} Form {v}: Figuren {t}')
      if B: await pg.locator('#hall').screenshot(path=f'{B}/{s}_form_{v}.png')
    await pg.evaluate("document.querySelectorAll('#hall > button')[1].click(); document.querySelector('#wen [data-n=\"1\"]').click(); document.querySelector('#clips button').click()"); await pg.wait_for_timeout(200); t = await pg.evaluate(AN)
    if t != 1: schlecht.append(f'{s} nur gewaehlter Skin: {t} bewegen sich')
    await pg.evaluate("document.querySelector('#wen [data-n=\"4\"]').click()")
  await pg.close()
async def rahmen(b):
  pg = await seite(b); await pg.wait_for_timeout(500)
  if B: await pg.screenshot(path=B + '/oben.png')
  g = next(f for f in pg.frames if f.url.endswith('game.html')); await pg.wait_for_function("document.getElementById('wait').hidden", timeout=60000)
  names = await g.evaluate("Object.values(SPECS).flat().map(s => [s.id, s.name])"); soll = dict(await pg.evaluate("[...document.querySelectorAll('#wer option')].map(o => [o.value, o.textContent])"))
  for k, n in names:
    if soll.get(k) != n: schlecht.append(f'Name {k}: Schau {soll.get(k)}, Spiel {n}')
  for w, h in ((390, 844), (700, 900)):
    await pg.set_viewport_size({'width':w, 'height':h}); await pg.evaluate('scrollTo(0, 0)'); await pg.wait_for_timeout(500); q = await pg.evaluate('document.documentElement.scrollWidth')
    if q > w: schlecht.append(f'{w}px: Seite {q}px breit')
    if B: await pg.screenshot(path=f'{B}/breite_{w}.png')
  await pg.evaluate("document.querySelector('#gr [data-g=klein]').click()"); await pg.wait_for_timeout(300)
  if B: await pg.screenshot(path=B + '/klein_700.png')
  await pg.close()
async def main():
  async with async_playwright() as p:
    if B: os.makedirs(B, exist_ok=True)
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']); pg = await seite(b); alle = await pg.evaluate("[...document.querySelectorAll('#wer option:not([disabled])')].map(o => o.value)"); await pg.close(); L = [s for s in alle if not NUR or s in NUR]
    J = [rahmen(b), *[kampf(b, [s], h, 2) for s in L for h in (0, 1)], *[kacheln(b, [s]) for s in L]] + ([kacheln(b, [s for s in alle if s not in NUR])] if NUR else []); sem = asyncio.Semaphore(int(os.environ.get('JOBS', '4')))
    async def lauf(j):
      async with sem:
        try: await j
        except Exception as e: schlecht.append('ABBRUCH ' + str(e)[:300])
    await asyncio.gather(*map(lauf, J)); print('ERGEBNIS', 'skinschau ok' if not schlecht else 'FEHLER', *schlecht[:12], sep='\n  '); await b.close()
asyncio.run(main())
