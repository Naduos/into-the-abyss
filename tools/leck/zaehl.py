#!/usr/bin/env python3
# Leck-Zaehler: Bot spielt, nach jedem N-ten Raum Muellabfuhr und Stand aller Zaehler. Druckt, was von der Mitte bis zum Ende weiter waechst.
# Aufruf: python3 tools/leck/zaehl.py <html> <ausgabe.json> [seed=31] [sek=240] [klassen]
import asyncio, json, os, re, sys, time
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]; HTML, OUT = A[0], A[1]; SEED = int(A[2]) if len(A) > 2 else 31; SEK = int(A[3]) if len(A) > 3 else 240; PARTY = A[4].split(',') if len(A) > 4 else None
JS = re.search(r'JS = r"""(.*?)"""', open(H + '/lauf.py').read(), re.S).group(1)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND', '--autoplay-policy=no-user-gesture-required', '--mute-audio'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:160]))
    await pg.add_init_script(path=H + '/zaehler.js'); await pg.goto('file://' + os.path.abspath(HTML)); await pg.wait_for_timeout(2500); await pg.add_script_tag(path=H + '/../sim_bot.js'); await pg.evaluate(JS); await pg.mouse.click(5, 5)
    c = await pg.context.new_cdp_session(pg); R = []; t0 = time.time(); await pg.evaluate("([p,s])=>{LK.run(p,s);0}", [PARTY, SEED]); last = -1
    while time.time() - t0 < SEK:
      await pg.wait_for_timeout(1500); r = await pg.evaluate("S.room + (S.biomeIdx || 0) * 100")
      if r == last and time.time() - t0 < SEK - 4: continue
      last = r; await pg.evaluate("LK.pause=1"); await pg.wait_for_timeout(2600)
      for _ in range(2): await c.send('HeapProfiler.collectGarbage')
      d = await c.send('Memory.getDOMCounters'); z = await pg.evaluate("ZL.stand()"); z['DOM Knoten'] = d['nodes']; z['DOM Hoerer'] = d['jsEventListeners']; R.append({'t':round(time.time() - t0), 'raum':r, 'z':z}); await pg.evaluate("LK.pause=0")
    json.dump(R, open(OUT, 'w')); print('Proben', len(R), 'Raeume', [x['raum'] for x in R][-1], 'Fehler', err[:4], await pg.evaluate("[LK.err,LK.fest,S.phase]"))
    K = set().union(*[x['z'].keys() for x in R]); n = len(R); q = lambda k, i: R[i]['z'].get(k, 0); L = []
    for k in K:
      v = [q(k, i) for i in range(n)]; m = v[n // 3: 2 * n // 3] or v; e = v[2 * n // 3:]; w = min(e) - min(m); 
      if min(e) > max(m) * 1.02 and w > 0: L.append((w / max(1, min(m)), w, k, v[:: max(1, n // 7)]))
    for x in sorted(L, key=lambda x: -(x[1] / 4e4 if '[B]' in x[2] else x[1]))[:45]: print(round(x[1]), x[2][:190], x[3])
    await b.close()
asyncio.run(main())
