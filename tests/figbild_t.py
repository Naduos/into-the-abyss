"""Ruhende Helden aus gespeicherten Bildern (figbild.js): je Subklasse gezeichnet gegen gespeichert zum selben Zeitpunkt vergleichen, danach muss eine Karte die Figur sofort wieder live schalten.
  GAME=x.html python3 tests/figbild_t.py [held:spec ...]   BILD=/ordner legt Vergleichsbilder ab"""
import asyncio, io, os, sys
import numpy as np
from PIL import Image, ImageChops
from playwright.async_api import async_playwright
G = os.path.abspath(os.environ.get('GAME', '/home/claude/src/game.html')); BILD = os.environ.get('BILD')
async def seite(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=float(os.environ.get('DPR', '1.5')))
    await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); await pg.goto('file://' + G); await pg.wait_for_timeout(2500); return b, pg
async def vier(p, L, sem):
    async with sem:
        b, pg = await seite(p); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:120])); D = dict(x.split(':') for x in L)
        await pg.evaluate("D=>dispatch({t:'start',seed:7,roles:Object.fromEntries(Object.keys(D).map(h=>[h,'host'])),party:Object.keys(D),specs:D,mode:'solo'})", D); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ idleTick=()=>{}; (async()=>{S.biome='forest';S.room=2;await startFight('normal')})() }")
        for i in range(80):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("FIGBILD.ON.size") >= len(L): break
        n = await pg.evaluate("[FIGBILD.ON.size, FIGBILD.err||'', Math.round([...FIGBILD.B.values()].reduce((a,e)=>a+e.bytes,0)/1e6), [...FIGBILD.B.values()].filter(e=>e.zu).length]"); print('   ', L, 'aus Bildern', n[0], 'Speicher MB', n[2], 'zu gross', n[3], n[1], f'nach {i / 2:.0f} s', flush=True); ok = n[0] == len(L) and not n[1]
        await pg.add_style_tag(content="#wall,#floor,#ltFx,#enemySide,#hand,#tipLayer,.lt-sh,.tipBub{visibility:hidden!important}#stage *{animation-play-state:paused!important}"); await pg.evaluate("()=>{ const t=performance.now(); performance.now=()=>t; TAKT.on=false; }"); await pg.wait_for_timeout(300)
        R = await pg.evaluate("[...FIGBILD.ON].map(s=>{ const r=s.getBoundingClientRect(); return [s.dataset.hr,Math.max(0,r.x-15),Math.max(0,r.y-15),r.width+30,r.height+25]; })"); A = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); await pg.evaluate("FIGBILD.on=false; FIGBILD.wach()"); await pg.wait_for_timeout(300); Z = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); k = A.width / 1280
        for hr, x, y, w, h in R:
            q = tuple(int(v * k) for v in (x, y, x + w, y + h)); a, z = A.crop(q), Z.crop(q); d = np.asarray(ImageChops.difference(a, z)).max(2); v = lambda i: i.resize((i.width // 4, i.height // 4), Image.BOX); e = np.asarray(ImageChops.difference(v(a), v(z))).max(2); m, t = float(e.mean()), float((e > 30).mean() * 100); gut = m < 3.5 and t < .6;   # verkleinert: Kanten im Viertelpixel zaehlen nicht
            ok &= gut; print('ok   ' if gut else 'ABWEICHUNG', hr, f'Mittel {m:.2f}  stark {t:.2f} %', flush=True)
            if BILD: os.makedirs(BILD, exist_ok=True); c = Image.new('RGB', (a.width * 3, a.height)); c.paste(z, (0, 0)); c.paste(a, (a.width, 0)); c.paste(Image.fromarray(np.minimum(255, d.astype(int) * 3).astype('uint8')), (a.width * 2, 0)); c.save(f'{BILD}/{hr}.png')
        await b.close()
        if err: print('JS-Fehler', err[:3]); ok = False
        return ok
async def main():
    async with async_playwright() as p:
        L = sys.argv[1:]
        if not L: b, pg = await seite(p); L = await pg.evaluate("Object.keys(SPECS).flatMap(h=>SPECS[h].map(x=>h+':'+x.id))"); await b.close()
        K = []
        for x in L:
            g = next((g for g in K if len(g) < 4 and all(q.split(':')[0] != x.split(':')[0] for q in g)), None)
            if g is None: K.append([x])
            else: g.append(x)
        sem = asyncio.Semaphore(4); R = await asyncio.gather(*[vier(p, g, sem) for g in K]); print('ERGEBNIS', 'ok' if all(R) else 'FEHLER'); sys.exit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(main())
