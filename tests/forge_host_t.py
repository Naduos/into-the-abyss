"""26.12.: Forge: nur der Host wertet auf (Karten aller Helden), Gaeste sehen zu, auch eine direkte Anfrage wird verworfen. Anomaly: neue Karte bleibt ca. 5 s stehen, Klick schickt sie weg und verwandelt nichts darunter.
Aufruf: GAME=/tmp/x/g.html OUT=ordner python3 tests/forge_host_t.py"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get("GAME", "/tmp/cz/g.html")
SEED = int(os.environ.get('SEED', '7'))
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
window.__warn = []; { const w = console.warn.bind(console); console.warn = (...a) => { try { const t = a.map(String).join(' '); window.__warn.push(t.slice(0,200)); } catch(e){} w(...a); }; }
"""

OUT = os.environ.get('OUT', '/home/claude/dev/bilder/forge/')
LOOKS = {'host':{'icon':'crowned','frame':'gold','title':'t50'}, 'g1':{'icon':'moonfang','frame':'silver','title':'t40'}, 'g2':{'icon':'ember','frame':'bronze','title':'t30'}}
fails = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pages = {}; errs = []
        async def mk(name):
            ctx = await b.new_context(viewport={'width':int(os.environ.get('VW', 1280)),'height':int(os.environ.get('VH', 720))}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            meta = {'v':1, 'xp':0, 'lvl':0, 'alloc':{}, 'retro':True, 'ach':{}, 'runs':3, 'uiSeen':99, 'look':LOOKS[name]}
            await pg.add_init_script(INIT + f"window.__me='{name}';try{{ localStorage.setItem('dc-tips', JSON.stringify({{v:1,seen:[],intro:[],tutAsked:true,tutDone:true}})); localStorage.setItem('abyssMeta', JSON.stringify({json.dumps(meta)})); }}catch(e){{}}")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500); print(name, errs[:2])
            await pg.evaluate(f"(()=>{{ const d = metaLoad(); d.xp = metaXpForLevel(65); d.lvl = 65; metaFlush(); OPT.name='{name}'; OPT.speed=1; window.muFreeOwn = () => []; }})()")
            pages[name] = pg; return pg
        H = await mk('host'); G1 = await mk('g1'); G2 = await mk('g2'); al = {'host':H, 'g1':G1, 'g2':G2}
        def ck(n, ok, x=''):
            print('ok  ' if ok else 'FAIL', n, x)
            if not ok: fails.append(n)
        await H.evaluate("hostGame()"); await H.wait_for_timeout(800); code = await H.evaluate("NET.code")
        for G in (G1, G2):
            await G.evaluate(f"joinGame('{code}')"); await G.wait_for_function("!!(NET.mySlot && HSEL.ctx)", timeout=15000)
        await H.wait_for_timeout(500)
        sl = {n: await g.evaluate("NET.mySlot || 'host'") for n, g in al.items()}; hero = {'host':'knight', 'g1':'mage', 'g2':'assassin'}
        await H.evaluate("([r]) => dispatch({t:'start', seed:21, roles:r, party:['knight','mage','assassin'], mode:'host', specs:{knight:'gladiator', mage:'elemental', assassin:'deathbringer'}})", [{hero[n]: ('host' if n == 'host' else sl[n]) for n in al}])
        for g in al.values(): await g.wait_for_function("S.heroes && S.heroes.assassin", timeout=25000)
        await H.wait_for_timeout(3000)
        async def ev(t):
            for g in al.values(): await g.evaluate("t => { document.querySelectorAll('#biomeIntro').forEach(e => e.remove()); hideOverlay(); S.phase = 'event'; S.room = (S.room || 0) + 1; S.event = {type:t, upgrades:0, tries:0, stage:'roll', mods:[]}; _seed = 12345; showEvent(); }", t)
            await H.wait_for_timeout(1500)
        up = "() => ['knight','mage','assassin'].map(h => S.heroes[h].deck.filter(c => c.upgraded).length).join()"
        await ev('forge'); await H.evaluate("dispatch({t:'ev', op:'forgeview', open:true})"); await H.wait_for_timeout(2600)
        for n, g in al.items():
            r = await g.evaluate("() => ({tabs:document.querySelectorAll('.anf-tab').length, btn:document.querySelectorAll('.anf-cw.can').length, cards:document.querySelectorAll('.anf-cw').length, info:(document.querySelector('.anf-info')||{}).textContent})")
            ck(f'Forge {n}', r['tabs'] == 3 and r['cards'] > 0 and (r['btn'] > 0) == (n == 'host'), r); await g.screenshot(path=f'{OUT}forge_{n}.png')
        await G1.click('.anf-cw .card'); await G1.wait_for_timeout(500)
        await G1.evaluate("dispatch({t:'ev', op:'forge', h:'mage', card:S.heroes.mage.deck.find(canUpgrade).id, stat:'up'})"); await H.wait_for_timeout(1200)
        a = [await g.evaluate(up) for g in al.values()]; ck('Gast kann nicht aufwerten', a == ['0,0,0'] * 3, a)
        await H.click('.anf-tab[data-h="mage"]'); await H.wait_for_timeout(500); await H.evaluate("() => { window.rng0 = 1; dispatch({t:'ev', op:'forge', h:'mage', card:S.heroes.mage.deck.find(canUpgrade).id, stat:'up'}); }"); await H.wait_for_timeout(1500)
        a = [await g.evaluate(up) for g in al.values()]; ck('Host wertet Karte des Gastes auf, bei allen gleich', a == ['0,1,0'] * 3, a)
        h = [await g.evaluate("stateHash()") for g in al.values()]; ck('gleicher Stand', len(set(h)) == 1, h)
        await H.wait_for_timeout(3000)
        # Anomaly
        await ev('anomaly'); await G1.evaluate("S.heroes.mage.gold = 90"); 
        for g in (H, G2): await g.evaluate("S.heroes.mage.gold = 90")
        await H.evaluate("dispatch({t:'ev', op:'enter', h:'knight'})"); await H.wait_for_timeout(2500)
        tries = "() => anomTries(S.event, 'mage')"; T0 = "() => { window.__t0 = performance.now(); window.__weg = 0; const f = () => { if(window.__da && !document.querySelector('.gx-hold')){ window.__weg = performance.now() - window.__t0; return; } if(document.querySelector('.gx-hold')) window.__da = 1; requestAnimationFrame(f); }; window.__da = 0; f(); }"
        await G1.evaluate(T0); await G1.click('.anf-cw.can .card'); await G1.wait_for_timeout(2600); await G1.screenshot(path=OUT + 'anomaly_neu.png')
        await G1.wait_for_timeout(1500); await G1.screenshot(path=OUT + 'anomaly_4s.png')
        await G1.wait_for_function("window.__weg > 0", timeout=9000); w = await G1.evaluate("window.__weg"); ck('bleibt ohne Klick etwa 5 s stehen', 5000 < w < 8500, round(w))
        await G1.wait_for_timeout(1200); await G1.evaluate(T0); await G1.click('.anf-cw.can .card'); await G1.wait_for_timeout(2000); n0 = await G1.evaluate(tries)
        await G1.mouse.click(300, 480); await G1.wait_for_function("window.__weg > 0", timeout=1500); await G1.wait_for_timeout(1500); w = await G1.evaluate("window.__weg")
        ck('Klick schliesst sofort', w < 3900, round(w)); n1 = await G1.evaluate(tries); ck('Klick verwandelt nichts darunter', n0 == n1 == 2, [n0, n1]); await G1.wait_for_timeout(1200); rest = await G1.evaluate("[...document.querySelectorAll('body > .gxl, .gx-hold')].map(e => e.className + ' ' + getComputedStyle(e).pointerEvents + ' ' + getComputedStyle(e).opacity + ' ' + e.childElementCount)"); ck('Ebene ist weg', not rest, rest)
        ck('Mitspieler sehen nichts davon', await H.evaluate("!document.querySelector('.gx-hold')")); ck('keine Seitenfehler', not errs, errs[:3]); await b.close()
    print('forge_host ok' if not fails else 'forge_host FAIL'); sys.exit(bool(fails))
asyncio.run(main())
