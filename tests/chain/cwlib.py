"""Chainweaver-Testhelfer: bootet die private Spielkopie (GAME_URL), entsperrt die Klasse per JS (SB_LOCKED bleibt in der Datei unveraendert)."""
import asyncio, sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import r40
from startrun import DEFSPEC, start_run
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME_URL') or ('file://' + os.environ['GAME'] if os.environ.get('GAME') else 'file:///tmp/cwx/g.html')   # 21.12.: GAME (Pfad) wie die uebrigen Tests
os.environ['GAME_URL'] = GAME
async def boot(p, party=('knight', 'mage', 'soulbinder', 'ranger'), seed=21, vw=1280, vh=720, extra=None):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': vw, 'height': vh}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(GAME); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; cwUnlock()")
    specs = {c: (extra or {}).get(c, 'chainweaver' if c == 'soulbinder' else DEFSPEC[c]) for c in party}
    await start_run(pg, seed, specs, list(party))
    for k in range(120):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(200)
    return b, pg, errs
async def wq(pg, n=200):
    for i in range(n):
        if not await pg.evaluate("busy()"): return
        await pg.wait_for_timeout(50)
