# Ladeprüfung nach dem Build: Lädt die gebaute HTML headless und meldet "smoke ok"
# oder "SMOKE FAILED" (Seitenfehler oder fehlende Kernfunktionen).
# Grund: node --check findet keine Fehler, die erst beim Laden auftreten
# (z. B. durch einen Kommentar auskommentierter Code, fehlende Funktion).
import re, asyncio, os, sys
from playwright.async_api import async_playwright

GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
CHECK = "['dispatch','makeCard','startFight','renderHand'].filter(f => typeof window[f] !== 'function')"

async def main():
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
        await pg.goto('file://' + GAME, timeout=120000)
        await pg.wait_for_timeout(1500)
        missing = await pg.evaluate(CHECK)
        await b.close()
    if errs or missing:
        print('SMOKE FAILED', 'errors:', errs[:3], 'missing:', missing)
        sys.exit(1)
    print('smoke ok')

asyncio.run(main())
