"""Kartenschau, Reiter Gegner: jeden Gegner in jeder Phase aufbauen, jeden Angriff, Treffer und Tod abspielen. Meldet Fehler, haengende Angriffe, Angriffe ohne sichtbare Wirkung, leere Vorschaubilder.
usage: python3 tests/kartenschau_gegner_t.py <ordner der schau> [biom,...] [--par 4] [--bilder ordner]   GEGNER=malgrath,... nur diese. Rueckgabe 1 bei Fehlern"""
import argparse, asyncio, functools, http.server, io, os, sys, threading
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
P = argparse.ArgumentParser(); P.add_argument('ordner'); P.add_argument('biome', nargs='?'); P.add_argument('--par', type=int, default=4); P.add_argument('--bilder'); A = P.parse_args()
NUR = [x for x in os.environ.get('GEGNER', '').split(',') if x]; BAD = []; N = [0, 0]; STILL = {'Directing', 'Swaying', 'Flutter'}   # Zuege ohne Handlung, Tod blendet nur per CSS aus
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=A.ordner)); threading.Thread(target=srv.serve_forever, daemon=True).start()
ZAEHL = """() => { window.KVN = 0; const a = Element.prototype.animate; Element.prototype.animate = function(){ if(this.closest && this.closest('#stage')) KVN++; return a.apply(this, arguments); }; const rt = retrigger; retrigger = function(){ KVN++; return rt.apply(this, arguments); }; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if(n.classList && n.classList.contains('dfx')) KVN++; }))).observe(document.body, {childList:true, subtree:true}); }"""
async def seite(b, er):
    pg = await b.new_page(viewport={'width': 900, 'height': 800}); pg.on('pageerror', lambda e: er.append(str(e)[:160])); pg.on('console', lambda m: er.append(m.text[:200]) if 'Kartenschau' in m.text or 'nvalid keyframe' in m.text else None)
    await pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); await pg.wait_for_function("document.getElementById('wait').hidden", timeout=60000)
    await pg.evaluate("() => { window.ST = ''; addEventListener('message', e => { if(e.data && e.data.t === 'state') ST = e.data.s; if(e.data && e.data.t === 'moves') window.MVN = (window.MVN || 0) + 1; }); }"); f = [x for x in pg.frames if 'game.html' in x.url][0]; await f.evaluate(ZAEHL); await pg.click('#tG'); return pg, f
async def lauf(b, q):
    er = []; pg, f = await seite(b, er)
    while not q.empty():
        bi, fid = q.get_nowait(); shots = []
        try:
            await pg.click(f'#classes button[data-v="{bi}"]'); sel = f'.grid button[data-k="{fid}"]'; await pg.wait_for_selector(sel, timeout=20000); await pg.wait_for_timeout(200)
            if not await pg.evaluate("async s => { const i = document.querySelector(s + ' img'); if(!i) return false; i.loading = 'eager'; try { await i.decode(); } catch(e){ return false; } const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data; let n = 0; for(let k = 3; k < d.length; k += 4) n += d[k] > 60; return n > 250; }", sel): BAD.append(f'{fid}: Vorschaubild leer')
            await pg.evaluate("s => { MVN = 0; ST = ''; document.querySelector(s).click(); }", sel); await pg.wait_for_function("ST === 'bereit' && document.querySelectorAll('#moves button').length", timeout=30000)
            ph = await pg.evaluate("document.getElementById('forms').hidden ? [''] : [...document.querySelectorAll('#forms button')].map(b => b.dataset.v)")
            for k, p in enumerate(ph):
                if k: await pg.evaluate("p => { ST = ''; MVN = 0; document.querySelector(`#forms button[data-v=\"${p}\"]`).click(); }", p); await pg.wait_for_function("ST === 'bereit' && MVN > 0", timeout=30000)
                mv = await pg.evaluate("[...document.querySelectorAll('#moves button')].map(b => [b.dataset.v, b.textContent])"); N[0] += 1
                if len(mv) < 3: BAD.append(f'{fid} {p}: keine Angriffe gefunden')
                for j, n in mv:
                    if j == 'death' and k < len(ph) - 1: continue
                    er.clear(); await f.evaluate('KVN = 0'); await pg.evaluate("j => { ST = ''; document.querySelector(`#moves button[data-v=\"${j}\"]`).click(); }", j); N[1] += 1
                    if A.bilder:
                        await pg.wait_for_timeout(750); im = Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=0, y=0, width=900, height=383)))).resize((360, 153)); ImageDraw.Draw(im).text((4, 3), f'{fid} {p} {n}', fill='white', stroke_width=2, stroke_fill='black'); shots.append(im)
                    try: await pg.wait_for_function("ST === 'fertig'", timeout=16000, polling=50)
                    except Exception: er.append('kein Ende')
                    n0 = await f.evaluate('[KVN, S.enemies.filter(e => !e.dead).length, S.phase]')
                    if n0[0] < 1 and j != 'death': await pg.wait_for_timeout(700); n0 = await f.evaluate('[KVN, S.enemies.filter(e => !e.dead).length, S.phase]')      # Debuff-Moment kommt 140 ms nach dem Einschlag, unter Last nach "fertig"
                    if er: BAD.append(f'{fid} {p} {n}: {er[0]}')
                    elif n0[0] < 1 and j != 'death' and n.split(': ')[-1] not in STILL: BAD.append(f'{fid} {p} {n}: keine sichtbare Wirkung')
        except Exception as e: BAD.append(f'{fid}: {str(e)[:140]}'.replace('\n', ' ')); await pg.close(); pg, f = await seite(b, er)
        if shots:
            S = Image.new('RGB', (360 * 5, 153 * ((len(shots) + 4) // 5))); [S.paste(i, (360 * (x % 5), 153 * (x // 5))) for x, i in enumerate(shots)]; os.makedirs(A.bilder, exist_ok=True); S.save(f'{A.bilder}/{bi}_{fid}.png')
async def main():
    async with async_playwright() as p:
        B = [await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']) for _ in range(A.par)]
        pg, f = await seite(B[0], []); q = asyncio.Queue(); bi = [x for x in await pg.evaluate("[...document.querySelectorAll('#classes button')].map(b => b.dataset.v)") if not A.biome or x in A.biome.split(',')]
        for x in bi:
            await pg.click(f'#classes button[data-v="{x}"]'); await pg.wait_for_selector('.grid button', timeout=20000); await pg.wait_for_timeout(700)
            for k in await pg.evaluate("[...document.querySelectorAll('.grid button')].map(b => b.dataset.k)"):
                if not NUR or k in NUR: q.put_nowait((x, k))
        n = q.qsize(); await pg.close(); await asyncio.gather(*[lauf(b, q) for b in B]); [await b.close() for b in B]
    print(f'{n} Gegner, {N[0]} Phasen, {N[1]} Animationen'); [print('  ', x) for x in sorted(BAD)]; print('gegnerschau', 'FEHLER' if BAD else 'ok'); sys.exit(1 if BAD else 0)
asyncio.run(main())
