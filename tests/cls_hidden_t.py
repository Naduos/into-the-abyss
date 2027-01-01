"""Versteckte Klassen-Erfolge: alle 24 Bedingungen mit echten Karten auf Nightmare. GAME=/tmp/x/g.html [DIFF=hard] python3 tests/cls_hidden_t.py [spec ...]   DIFF=hard: dieselben Szenen duerfen dort nichts freischalten; ROLE=g1: der Held gehoert einem Mitspieler, auch dann nichts   (Szenen in cls_hidden_t.js)"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
G = os.environ.get('GAME', '/tmp/x/g.html'); D = os.path.dirname(os.path.abspath(__file__)); bad = []; DIFF = os.environ.get('DIFF', ''); ROLE = os.environ.get('ROLE', '')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND'])
        async def neu():
            c = await b.new_context(viewport={'width':1280, 'height':720}); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); await pg.goto('file://' + G); await pg.wait_for_timeout(1500)
            await pg.add_script_tag(path=D + '/../tools/sim_bot.js'); await pg.add_script_tag(path=D + '/cls_hidden_t.js'); await pg.evaluate('d => { if(d) window.CH_DIFF = d; }', DIFF); await pg.evaluate('r => { if(r) window.CH_ROLE = r; }', ROLE); return pg, er
        pg, _ = await neu(); al = await pg.evaluate("Object.keys(COSM_CLS)"); L = sys.argv[1:] or al; fehlt = await pg.evaluate("Object.keys(COSM_CLS).filter(k => !CLS_HID[k] || !CH.R[k])"); await pg.context.close()
        if fehlt: bad.append('ohne Bedingung oder Szene: ' + ','.join(fehlt)); print('FAIL', bad[-1])
        sem = asyncio.Semaphore(4)
        async def eine(sp):
            async with sem:
                pg, er = await neu()
                try: r = await asyncio.wait_for(pg.evaluate("sp => CH.run(sp)", sp), 150)
                except Exception as e: r = {'ok':False, 'err':'Zeit/Seite: ' + str(e)[:150]}
                ok = (r['ok'] if not DIFF and not ROLE else not r.get('got') and not r.get('err')) and not er
                print('ok  ' if ok else 'FAIL', sp, r.get('info') or '', '' if ok else str(r) + str(er[:2]), flush=True)
                if not ok: bad.append(sp)
                await pg.context.close()
        await asyncio.gather(*[eine(s) for s in L]); await b.close()
    print('cls_hidden:', 'OK' if not bad else f'{len(bad)} Fehler: {bad}'); sys.exit(1 if bad else 0)
asyncio.run(main())
