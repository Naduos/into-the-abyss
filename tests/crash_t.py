# Test Absturz-/Haenger-Bericht auf privater Kopie: GAME=/tmp/cr/g.html python3 tests/crash_t.py
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/cr/g.html'); OUT = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 720})
        async def route(r):
            if r.request.method == 'POST': OUT.append(json.loads(r.request.post_data)); await r.fulfill(status=200, headers={'access-control-allow-origin': '*'}, body='{"ok":true}')
            else: await r.fulfill(status=200, body='{}')
        await ctx.route('**/crash', route); await ctx.route('**/unpkg.com/**', lambda r: r.abort())
        pg = await ctx.new_page(); await pg.goto('file://' + GAME); await pg.wait_for_timeout(6500)
        print('worker', await pg.evaluate('!!CR.worker'))
        # 1 Fehler
        await pg.evaluate("setTimeout(() => { throw new Error('test boom'); }, 0); setTimeout(() => Promise.reject(new Error('rej boom')), 0)"); await pg.wait_for_timeout(1500)
        await pg.evaluate("setTimeout(() => { throw new Error('test boom'); }, 0)"); await pg.wait_for_timeout(800)   # gleicher Fehler: nicht nochmal
        errs = [o for o in OUT if o['kind'] == 'error']; print('errors', len(errs), [e['msg'] for e in errs], 'stack', bool(errs and errs[0]['stack']), 'ctx', errs and errs[0]['ctx'].get('phase'))
        # Spielstand mit Run (kuenstlich im Slot) fuer Snapshot
        await pg.evaluate("localStorage.setItem(c3SlotKey(), JSON.stringify({v:1,room:3,acts:[{t:'start'}],marker:'SNAPTEST'}))"); await pg.wait_for_timeout(6500)
        # 2 Haenger: Endlosschleife 11 s (Worker meldet nach ~8 s), danach Erholung
        t0 = time.time(); n0 = len(OUT)
        try: await pg.evaluate("crCrumb('before loop'); setTimeout(() => { const t = Date.now(); while(Date.now() - t < 11000){} }, 50)")
        except Exception as e: print('eval', e)
        await asyncio.sleep(9.8)
        hang = [o for o in OUT[n0:] if o['kind'] == 'hang']; print('hang report while frozen', len(hang), round(time.time() - t0, 1), 's')
        if hang:
            h = hang[0]; import base64, gzip; sn = gzip.decompress(base64.b64decode(h['snap'])).decode() if h.get('snap') else ''
            print('  snap has marker', 'SNAPTEST' in sn, 'crumbs', h['crumbs'][-2:], 'ctx', h['ctx'].get('phase'), h['stall_ms'])
        await pg.wait_for_timeout(4500)
        st = [o for o in OUT if o['kind'] == 'stutter']; print('stutter update', len(st), st and st[0]['stall_ms'])
        await pg.screenshot(path='/tmp/crash_notice.png')
        # Overhead
        print('hb avg ms', await pg.evaluate('CR.hbMs / Math.max(1, CR.hb)'), 'n', await pg.evaluate('CR.hb'))
        # 3 Nachreichen: Worker-Meldung nicht geschafft -> neue Sitzung im selben Profil
        await pg.evaluate("localStorage.setItem('abyssCrOut','[]')")
        await ctx.unroute('**/crash'); fail = []
        async def r2(r): fail.append(1); await r.abort()
        await ctx.route('**/crash', r2)
        await pg.evaluate("crCrumb('x'); setTimeout(() => { const t = Date.now(); while(Date.now() - t < 9500){} }, 50)"); await asyncio.sleep(10.5)
        await pg.wait_for_timeout(2500)
        print('hang attempts blocked', len(fail), 'outbox', await pg.evaluate("(JSON.parse(localStorage.getItem('abyssCrOut')||'[]')).length"))
        # Neustart simulieren: Marker unclean lassen, neue Seite im selben Kontext
        await pg.evaluate("""new Promise(r => { const o = indexedDB.open('abyss-crash', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onsuccess = () => { const tx = o.result.transaction('f', 'readwrite'); tx.objectStore('f').put({id:'oldsess1h', at:1, sent:false}, 'hang'); tx.oncomplete = () => r(1); }; })""")
        await pg.close()
        pg3 = await ctx.new_page(); await pg3.goto('about:blank'); await pg3.close()
        await ctx.route('**/crash', route); n1 = len(OUT)
        pg2 = await ctx.new_page(); await pg2.add_init_script("if(!sessionStorage.x){sessionStorage.x=1; localStorage.setItem('abyssAlive', JSON.stringify({sid:'oldsess1', t:Date.now(), clean:0, slot:1, ph:'hero', room:3, ver:'dev'}))}"); await pg2.goto('file://' + GAME); await pg2.wait_for_timeout(5500)
        late = [o for o in OUT[n1:]]; print('next start reports', [(o['id'], o['kind']) for o in late])
        await pg2.screenshot(path='/tmp/crash_notice2.png')
        # Option aus: keine Berichte
        await pg2.evaluate("document.querySelector('#optCrash button[data-v=\"0\"]').click()"); n2 = len(OUT)
        await pg2.evaluate("setTimeout(() => { throw new Error('off test'); }, 0)"); await pg2.wait_for_timeout(1000); print('sent while off', len(OUT) - n2)
        await b.close()
asyncio.run(main())
