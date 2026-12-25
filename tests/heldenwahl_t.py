"""25.12.: Heldenwahl. 1) Karten der Startdeck-Vorschau stehen bei allen Subklassen still (keine Schleife mit der Scrollleiste). 2) Modifier-Fenster liegt mittig ueber der ganzen Seite.
Aufruf: GAME=/tmp/x/g.html python3 tests/heldenwahl_t.py [1280x720,1920x1080]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); SZ = (sys.argv[1] if len(sys.argv) > 1 else '1280x720,1366x768,1920x1080').split(','); bad = []
STILL = """async s => { const R = document.querySelector('.hs-mini[data-spec="' + s + '"]'); R.scrollIntoView({block:'nearest'}); R.click(); let last = '', n = 0; const t0 = performance.now();
  while(performance.now() - t0 < 1000){ await new Promise(requestAnimationFrame); const d = document.querySelector('#heroSelect .hs-deck'), c = d && [...d.querySelectorAll('.card')]; if(!c || !c.length) continue;
    const k = [c[0], c[c.length - 1]].map(x => { const q = x.getBoundingClientRect(); return [q.left, q.top, q.width].map(v => v.toFixed(1)).join(); }).join('|') + d.classList.contains('hs-barred'); if(k !== last){ n++; last = k; } }
  const d = document.querySelector('#heroSelect .hs-deck'); return [n, d.scrollHeight - d.clientHeight, d.classList.contains('hs-barred')]; }"""
MOD = """async () => { diffSet('hard'); await new Promise(r => setTimeout(r, 200)); document.querySelector('[data-dact="mods"]').click(); await new Promise(r => setTimeout(r, 900)); const q = e => e.getBoundingClientRect(), b = q(document.querySelector('.dmod-box')), h = q(document.getElementById('heroSelect'));
  return [Math.abs((b.left + b.right) / 2 - (h.left + h.right) / 2) < 3, b.left >= h.left && b.right <= h.right && b.top >= h.top && b.bottom <= h.bottom]; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        async def one(sz):
            w, h = map(int, sz.split('x')); pg = await b.new_page(viewport={'width':w, 'height':h}); pg.on('pageerror', lambda e: bad.append(sz + ' ' + str(e)[:200]))
            await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))")
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(3000); await pg.evaluate('showSoloSelect()'); await pg.wait_for_timeout(800)
            specs = await pg.evaluate("[...document.querySelectorAll('#heroSelect .hs-mini')].map(e => e.dataset.spec)")
            for s in specs:
                n, ueber, leiste = await pg.evaluate(STILL, s)
                if n != 1 or (ueber > 4) != leiste: bad.append(f'{sz} {s}: {n} Lagen, {ueber} px zu hoch, Leiste {leiste}')
            m = await pg.evaluate(MOD); print(sz, len(specs), 'Subklassen, Modifier mittig/ganz sichtbar', m)
            if m != [True, True] or len(specs) < 24: bad.append(sz + ' Modifier/Anzahl')
        await asyncio.gather(*map(one, SZ)); await b.close()
    print('\n'.join('FAIL ' + x for x in bad) or 'heldenwahl ok'); sys.exit(bool(bad))
asyncio.run(main())
