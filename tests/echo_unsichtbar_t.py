"""Unsichtbares Ommathra-Echo im Koop: Einzelschlaege treffen es halb, Flaeche und Durchschuss voll (einzige Regel, die die laufende Karte liest).
Je zwei Karten hintereinander, die zweite auf ein anderes Ziel, mit und ohne Bildstopp beim Host. Schaden Host = Gast = Sollwert (dieselbe Karte auf das sichtbare Echo, halbiert oder nicht).
usage: GAME=/tmp/x/g.html python3 tests/echo_unsichtbar_t.py"""
import re, asyncio, json, os, sys
from playwright.async_api import async_playwright
T = os.path.dirname(os.path.abspath(__file__)) + '/'; INIT = open(T + 'coop_desync.py').read().split('INIT = """')[1].split('"""')[0]; UI = open(T + 'coop2h.py').read().split('UI = """')[1].split('"""')[0]
P2 = open(T + 'p7c_echo_coop_t.py').read().split('P2 = "')[1].split('"\n')[0]; FAIL = []; OK = [0]
STOPP = "()=>{ const R=window.requestAnimationFrame.bind(window); let W=[], zu=0; window.requestAnimationFrame=f=>zu?(W.push(f),0):R(f); window.STOPP=an=>{ zu=an; if(!an){ const w=W; W=[]; w.forEach(f=>R(f)); } }; }"
SETZ = """([ks,inv])=>{ const h=S.heroes.knight; heroList().forEach(x=>{ x.dead=false; x.hp=x.maxHp; x.energy=9; x.block=30; for(const s in x.status) delete x.status[s]; }); S.enemies.forEach(e=>{ e.block=0; e.status={}; e.maxHp=9000; e.hp=e.echo?8000:7000; if(e.echo) e.echo.dmgTaken=0; });
 const E=S.enemies.find(e=>e.echo&&!e.dead&&e.echo.hid!=='knight'); if(inv) E.status.invis=2; h.hand.length=0; ks.forEach(k=>h.hand.push({key:k,id:'u_'+k,gems:[]})); renderHand(); return [E.id,S.enemies.find(e=>e.key==='b_ommathra').id]; }"""
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:400], flush=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pages = {}; errs = []
        async def mk(name):
            pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate('m=>window.__recv(m)', json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}'; localStorage.setItem('abyssFin','1');"); await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
            await pg.goto('file://' + os.environ['GAME'], timeout=180000); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        async def ruhig(q, w="S.phase==='hero' && !busy()"):
            for _ in range(150):
                if await q.evaluate(w): return True
                await q.wait_for_timeout(200)
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=4")
        await H.evaluate("dispatch({t:'start', seed:11, roles:{knight:'host',ranger:'host'}, party:['knight','ranger'], mode:'solo', specs:{knight:'gladiator',ranger:'stormweaver'}})")
        for _ in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(UI); await H.wait_for_timeout(200)
        await H.evaluate("(async()=>{ heroList().forEach(h=>{ h.maxHp=h.hp=400; }); S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()"); await H.wait_for_timeout(3000); await ruhig(H); await H.evaluate(P2); await H.wait_for_timeout(5000); await ruhig(H)
        await H.evaluate('openMenu(); renderPlayersPage()'); await H.click('#mpOpen'); await H.wait_for_timeout(800); G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=4"); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="ranger"][data-s="g1"]'); await H.wait_for_timeout(1500); await H.evaluate('closeMenu()'); await ruhig(G)
        n = await H.evaluate("S.enemies.filter(e=>e.echo&&!e.dead).length"); chk('zwei Echos', n == 2, n); await H.evaluate(STOPP)
        async def lauf(ks, wo, inv, st):      # wo: 0 Echo, 1 Boss; liefert Verlust des Echos durch die zweite Karte auf beiden Seiten
            for q in (H, G): ids = await q.evaluate(SETZ, [ks, inv])
            await H.evaluate('n=>STOPP(n)', st); r = []
            for k, w in zip(ks, wo):
                v = [await q.evaluate('i=>S.enemies.find(e=>e.id===i).hp', ids[0]) for q in (H, G)]; await H.evaluate("([k,t])=>dispatch({t:'play',h:'knight',card:'u_'+k,target:t})", [k, ids[w]]); await H.wait_for_timeout(300)
                for q in (H, G): await ruhig(q, '!busy()')
                r = [a - await q.evaluate('i=>S.enemies.find(e=>e.id===i).hp', ids[0]) for a, q in zip(v, (H, G))]
            await H.evaluate('STOPP(0)'); await H.wait_for_timeout(900); h = [await q.evaluate('stateHash()') for q in (H, G)]; chk(f'{ks} stateHash {"Stopp" if st else "fluessig"}', h[0] == h[1], h); return r
        E, F = 'c3_crowdpleaser', 'gaegiscata'
        for ks, halb in (([F, E], 1), ([E, F], 0)):
            ref = await lauf(ks, (1, 0), 0, 0); chk(f'{ks} trifft sichtbar', ref[0] == ref[1] > 1, ref); soll = max(1, ref[0] // 2) if halb else ref[0]
            for st in (0, 1): r = await lauf(ks, (1, 0), 1, st); chk(f'{ks} unsichtbar {"Stopp" if st else "fluessig"}', r == [soll, soll], (r, soll)); print(ks, 'Stopp' if st else 'fluessig', 'sichtbar', ref, 'unsichtbar', r, 'Soll', soll, flush=True)
        chk('keine Fehler', not errs, errs[:3]); print('echo unsichtbar', 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht'); await b.close()
    sys.exit(bool(FAIL))
asyncio.run(main())
