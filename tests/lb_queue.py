# Leaderboard-Warteschlange: offline -> bleibt, Retry beim Spielstart, 400 -> bleibt (Versuche), Name fehlt -> wartet, alter Ein-Slot-Speicher wird uebernommen,
# Run kommt schon bei defeat() in die Schlange (nicht erst mit der Statistik). Payloads gehen durch lbValidate des Workers.
# GAME=/tmp/x/g.html python3 tests/lb_queue.py
import asyncio, os, json, subprocess
from playwright.async_api import async_playwright
import netlock
GAME = os.environ.get('GAME', '/tmp/lbx/new.html')
MODE = {'v': 'off'}   # off = keine Verbindung, ok = Server nimmt an, rej = 400
SENT = []
code = open('/home/claude/dev/cloudflare/leaderboard-worker.js').read().split('export default')[0]
open('/tmp/lbq_val.cjs', 'w').write(code + "\nconst d = JSON.parse(require('fs').readFileSync(0, 'utf8')); console.log(JSON.stringify(lbValidate(d).err || 'ok'));")
def validate(body):
    return json.loads(subprocess.run(['node', '/tmp/lbq_val.cjs'], input=json.dumps(body), capture_output=True, text=True).stdout)
async def route(r):
    if MODE['v'] == 'off': return await r.abort()
    body = json.loads(r.request.post_data); SENT.append(body)
    v = validate(body)
    if MODE['v'] == 'rej' or v != 'ok': return await r.fulfill(status=400, body=json.dumps({'ok': False, 'error': v if v != 'ok' else 'no fights'}))
    await r.fulfill(status=200, body=json.dumps({'ok': True, 'score': 123, 'rank': 1}), headers={'Access-Control-Allow-Origin': '*'})
async def main():
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        ctx = await b.new_context(viewport={'width': 1280, 'height': 720})
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await netlock.lock(pg, allow=True); await pg.route('**/submit', route); await pg.route('**/top*', lambda r: r.fulfill(status=200, body='{"ok":true,"rows":[]}', headers={'Access-Control-Allow-Origin': '*'}))
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
        await pg.evaluate("localStorage.removeItem('abyss-lb-queue'); localStorage.setItem('abyss-lb-name', 'Nadu'); LB.queue = []")
        async def fake_run(seed, rs, die=True):
            await pg.evaluate("""([seed, rs]) => { hideTitle(); OPT.speed = 20; dispatch({t:'start', seed, roles:{brawler:'host'}, party:['brawler'], specs:Object.fromEntries(['brawler'].map(id=>[id,SPECS[id][0].id])), mode:'solo'});
                dispatch({t:'spec', h:'brawler', spec:SPECS.brawler[0].id}); Object.assign(S.rs, rs); S.room = rs.room; }""", [seed, rs])
            if die: await pg.evaluate("heroList().forEach(h => { h.hp = 0; h.dead = true; }); defeat()")
        # 1) offline: Run mit Event-Kampf (Raum 2 in ol UND fl) -> Schlange, Fehler im Log
        await fake_run(21, {'fl': [[1, 'n', 3], [2, 'n', 5]], 'ol': [2, 3], 'room': 4})
        q = await pg.evaluate("LB.queue.length"); assert q == 1, ('defeat() reiht sofort ein', q)
        await pg.wait_for_timeout(500)
        # 2) offline: Tod im ersten Kampf (fl leer)
        await pg.evaluate("rsClose(); hideOverlay && hideOverlay()")
        await fake_run(22, {'fl': [], 'ol': [], 'room': 1})
        await pg.wait_for_timeout(800)
        st = json.loads(await pg.evaluate("JSON.stringify({q:LB.queue.map(e => [e.run.fl, e.run.ol, e.tries, e.fail]), ls:JSON.parse(localStorage.getItem('abyss-lb-queue')||'[]').length, log:ALOG.sess.l.filter(l => l.includes('leaderboard'))})"))
        assert len(st['q']) == 2 and st['ls'] == 2, st
        assert st['q'][0][0] == [[1, 'n', 3], [2, 'n', 5]] and st['q'][0][1] == [3], ('Event-Kampf-Raum nicht doppelt', st['q'][0])
        assert any('upload: failed: no connection' in l for l in st['log']), st['log']
        # 3) alter Ein-Slot-Speicher + Neustart des Spiels, Server erreichbar -> alles hoch
        old = await pg.evaluate("JSON.stringify({run:Object.assign(JSON.parse(JSON.stringify(LB.queue[0].run)), {run_id:'oldslot0001'}), needName:false})")
        await pg.evaluate("o => localStorage.setItem('abyss-lb-pending', o)", old)
        await pg.wait_for_timeout(600)   # alogSave
        MODE['v'] = 'ok'
        await pg.reload(); await pg.wait_for_timeout(4500)
        st = json.loads(await pg.evaluate("JSON.stringify({q:LB.queue.length, ls:localStorage.getItem('abyss-lb-queue'), old:localStorage.getItem('abyss-lb-pending'), log:ALOG.sess.l.filter(l => l.includes('leaderboard'))})"))
        assert st['q'] == 0 and st['ls'] is None and st['old'] is None, st
        assert sum('upload: ok' in l for l in st['log']) == 3 and len(SENT) == 3, (st['log'], len(SENT))
        # 4) Server lehnt ab (400) -> bleibt mit Versuchszaehler; Retry beim Oeffnen des Leaderboards
        MODE['v'] = 'rej'
        await fake_run(23, {'fl': [[1, 'n', 3]], 'ol': [], 'room': 2}); await pg.wait_for_timeout(800)
        await pg.evaluate("rsClose(); lbOpen()"); await pg.wait_for_timeout(800)
        st = json.loads(await pg.evaluate("JSON.stringify({q:LB.queue.map(e => e.tries), foot:document.querySelector('.lb-foot-t').textContent, tab:[...document.querySelectorAll('.lb-tab')].map(b => b.textContent)})"))
        assert st['q'] == [2], st
        assert st['tab'] == ['1 Hero', '2 Heroes', '3 Heroes', '4 Heroes'], st['tab']
        await pg.screenshot(path='/tmp/lbq_failed.png')
        MODE['v'] = 'ok'; await pg.click('#lbRetryUp'); await pg.wait_for_timeout(800)
        assert await pg.evaluate("LB.queue.length") == 0
        await pg.screenshot(path='/tmp/lbq_ok.png')
        await pg.evaluate("lbClose()")
        # 5) kein Name -> wartet; nach Namenseingabe hoch
        await pg.evaluate("localStorage.removeItem('abyss-lb-name'); OPT.name = ''")
        nm = await pg.evaluate("lbMyName()")
        if not nm:
            await fake_run(24, {'fl': [[1, 'e', 4]], 'ol': [], 'room': 2}); await pg.wait_for_timeout(600)
            assert await pg.evaluate("LB.queue.length === 1 && LB.queue[0].needName"), 'needName'
            await pg.evaluate("lbSetName('Nadu')"); await pg.wait_for_timeout(800)
            assert await pg.evaluate("LB.queue.length") == 0 and SENT[-1]['names'] == ['Nadu'], SENT[-1]['names']
        else: print('Name kommt aus myName(), Fall 5 uebersprungen')
        # 6) Sieg: runWon reiht ein
        await fake_run(25, {'fl': [[1, 'n', 3], [10, 'b', 7]], 'ol': [2], 'room': 10}, die=False)
        await pg.evaluate("S.phase = 'won'; runWon()"); await pg.wait_for_function('LB.queue.length === 0 && !LB.qBusy', timeout=8000)
        st = json.loads(await pg.evaluate("JSON.stringify({q:LB.queue.map(e => [e.run.won, e.fail]), log:ALOG.sess.l.filter(l => l.includes('leaderboard')).slice(-3)})"))
        assert SENT[-1]['won'] == 1 and not st['q'], (SENT[-1]['won'], st)
        print('sent', len(SENT), 'validate', [validate(x) for x in SENT])
        print('LOG', '\n'.join(json.loads(await pg.evaluate("JSON.stringify(ALOG.sess.l.filter(l => l.includes('leaderboard')))"))[-6:]))
        print('ERRS', errs[:5])
        await b.close()
asyncio.run(main())
