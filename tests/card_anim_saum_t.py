"""Lichtsaum der Kartenanimationen (CANIM F.rim): der vereinfachte Umriss (plain in card_anim/core.js) muss fuer jede Figur gleich aussehen wie der aus der vollstaendigen Zeichnung.
Dazu das farbige Abbild (sweep, echo): ohne ausgeblendete Koerperteile und unbenutzte Verlaeufe (schlank) in jedem Farbkanal gleich dem vollstaendigen.
Alle Eintraege aus HR_ART (Helden, Stufen, Formen, Geister, Diener), Vergleich des Deckungskanals Punkt fuer Punkt.
usage: GAME=/tmp/x/g.html python3 tests/card_anim_saum_t.py [bild.png] [figur,...]"""
import asyncio, io, os, re, sys
from PIL import Image, ImageChops, ImageDraw
from playwright.async_api import async_playwright
SHOW = """([k,mode,W,H])=>{ let o=document.getElementById('smT'); if(!o){ o=document.createElement('div'); o.id='smT'; document.body.appendChild(o); document.documentElement.style.background='transparent'; document.body.style.background='transparent'; [...document.body.children].forEach(e=>{ if(e!==o&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE') e.style.display='none'; }); }
 o.style.cssText=`position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:999999;visibility:visible`; o.innerHTML='<div class="unit player" style="position:absolute;left:40px;top:40px;transform:none;margin:0"><div class="sprite" style="width:260px;height:305px"></div></div>'; const sp=o.querySelector('.sprite'); sp.innerHTML=HR_ART[k]; const s=sp.querySelector('svg'); s.style.cssText='width:260px;height:305px;overflow:visible;position:absolute;left:0;top:0'; s.classList.add('hr-fig'); if(!s.dataset.hr) s.dataset.hr=k; s.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=0;});
 const q=s.cloneNode(true), n=q.querySelectorAll('*').length; q.removeAttribute('class'); q.querySelectorAll('.a3-sh,.ca-in').forEach(e=>e.remove()); if(mode==='neu') CANIM.plain(q,s); if(mode==='neu'||mode==='schlank') CANIM.schlank(q,[...q.querySelectorAll('[data-hp],[data-th]')].filter(e=>!e.closest('.a3-sh,.ca-in'))); if(mode==='alt'||mode==='neu') q.style.filter=CANIM.rimF('#ffd35a'); q.querySelectorAll('*').forEach(e=>{ e.style.animation='none'; }); if(mode!=='figur'){ sp.appendChild(q); s.style.visibility='hidden'; q.style.visibility='visible'; } return [n,q.querySelectorAll('*').length]; }"""
async def main():
    W, H = 340, 390; out = sys.argv[1] if len(sys.argv) > 1 else ''; bad = []; R = []; cut = [0, 0, 0]; farb = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); c = await b.new_context(viewport={'width': W, 'height': H}); await c.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort()); pg = await c.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:300]))
        await pg.goto('file://' + os.environ['GAME']); await pg.wait_for_timeout(2500); K = sys.argv[2].split(',') if len(sys.argv) > 2 else await pg.evaluate('Object.keys(HR_ART)')
        for k in K:
            I = {}
            for m in ('alt', 'neu', 'bunt', 'schlank'):
                x = await pg.evaluate(SHOW, [k, m, W, H]); await pg.wait_for_timeout(60); I[m] = Image.open(io.BytesIO(await pg.screenshot(omit_background=True))).convert('RGBA')
                if m == 'neu': cut[0] += x[0]; cut[1] += x[1]
                if m == 'schlank': cut[2] += x[1]
            f = max(n for _, n in ImageChops.difference(I['bunt'].convert('RGBa').convert('RGBA'), I['schlank'].convert('RGBa').convert('RGBA')).getextrema()); farb.append((f, k)); a, z = I['alt'].getchannel('A'), I['neu'].getchannel('A'); d = ImageChops.difference(a, z); big = d.point(lambda v: 255 if v > 24 else 0); n = big.histogram()[255]; mx = d.getextrema()[1]; leer = a.getextrema()[1] == 0
            if n > 12 or leer: bad.append((k, n, mx, 'LEER' if leer else ''))
            if f > 8: bad.append((k, 'Farbe', f))
            R.append((n, k, x, I, d))
        await b.close()
    R.sort(key=lambda r: -r[0]); print(f'{len(K)} Figuren, Elemente {cut[0]} -> Saum {cut[1]}, farbig {cut[2]}, groesste Farbabweichung {sorted(farb)[-3:]}, groesste Abweichungen', [(r[1], r[0]) for r in R[:8]])
    if out:
        S = Image.new('RGB', (W * 9, H * 0 + 260 * -(-min(len(R), 36) // 3)), '#24402c'); D = ImageDraw.Draw(S)
        for i, (n, k, x, I, d) in enumerate(R[:36]):
            X, Y = i % 3 * W * 3, i // 3 * 260
            for j, im in enumerate((I['alt'], I['neu'], Image.merge('RGBA', (d, Image.new('L', d.size), Image.new('L', d.size), d.point(lambda v: min(255, v * 4)))))): q = im.resize((227, 260)); S.paste(q, (X + j * 300, Y), q)
            D.text((X + 4, Y + 4), f'{k}  {n} Punkte, {x[0]}->{x[1]}', fill='#fff')
        S.save(out); print(out, S.size)
    print('saum', 'ok' if not bad else f'FEHLER {bad}'); sys.exit(bool(bad))
asyncio.run(main())
