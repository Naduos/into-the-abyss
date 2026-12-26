"""26.12.: Event-Bildschirm bleibt ruhig stehen, wenn ein Mitspieler etwas macht (Anomaly, Forge und alle uebrigen Events): kein Ausblenden, kein Neustart der Einblendung, keine Helligkeitsspruenge.
Aufruf: GAME=/tmp/x/g.html python3 tests/ev_ruhe_t.py"""
import asyncio, json, os, sys, time, io
from PIL import Image, ImageStat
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
        for g in al.values(): await g.evaluate('() => { window.__dbgState = 1; }')
        async def ev(t):
            for g in al.values(): await g.evaluate("t => { document.querySelectorAll('#biomeIntro').forEach(e => e.remove()); hideOverlay(); S.phase = 'event'; S.room = (S.room || 0) + 1; S.event = {type:t, upgrades:0, tries:0, stage:'roll', mods:[]}; _seed = 12345; showEvent(); }", t)
            await H.wait_for_timeout(1500)
        WATCH = """() => { const w = window.__w = {hid:0, anim:[], min:1}; const rs = roomScreen;
          w.mo = new MutationObserver(M => { for(const m of M) if(m.attributeName === 'class' && !/\\bshow\\b/.test(m.oldValue || 'show')) w.hid++; }); w.mo.observe(rs, {attributes:true, attributeOldValue:true, attributeFilter:['class']});
          w.f = e => { if(e.animationName && rs.contains(e.target)) w.anim.push(e.animationName + '@' + String(e.target.className && e.target.className.baseVal != null ? e.target.className.baseVal : e.target.className).slice(0, 30)); }; document.addEventListener('animationstart', w.f, true);
          const go = () => { if(window.__w !== w) return; const bg = rs.querySelector('.evx-bg'); w.min = Math.min(w.min, rs.classList.contains('show') ? +getComputedStyle(rs).opacity : 0, bg ? +getComputedStyle(bg).opacity : 0); requestAnimationFrame(go); }; go(); }"""
        async def ruhe(name, act, wer=(G1, G2)):
            for g in wer: await g.evaluate(WATCH)
            shots = []
            await act()
            for k in range(8): shots.append(await wer[0].screenshot(type='jpeg', quality=50))
            await H.wait_for_timeout(500)
            br = [ImageStat.Stat(Image.open(io.BytesIO(x)).convert('L')).mean[0] for x in shots]
            if max(br) - min(br) > 1.5 and os.environ.get('DBG'):
                L = [Image.open(io.BytesIO(x)).resize((426, 240)) for x in shots]; O = Image.new('RGB', (426*4, 480)); [O.paste(x, (i % 4 * 426, i // 4 * 240)) for i, x in enumerate(L)]; O.save(OUT + 'ruhe_' + name.replace(' ', '_').replace(':', '') + '.png')
            for g in wer:
                r = await g.evaluate("() => { const w = window.__w; window.__w = null; w.mo.disconnect(); document.removeEventListener('animationstart', w.f, true); return {hid:w.hid, min:w.min, anim:[...new Set(w.anim)].slice(0, 6)}; }")
                ck(name, r['min'] >= .99 and (g is not wer[0] or max(br) - min(br) < 3) and not any('evx-bg' in a or 'evs' in a or 'show' in a for a in r['anim']), {**r, 'hell': f'{min(br):.1f}-{max(br):.1f}'})
        await ev('anomaly'); await H.evaluate("dispatch({t:'ev', op:'enter', h:'knight'})"); await H.wait_for_timeout(3000)
        TR = "h => { dispatch({t:'ev', op:'transform', h, card:S.heroes[h].deck.find(c => !cardD(c).noRemove).id}); }"
        for g in al.values(): await g.evaluate("() => { heroList().forEach(h => h.gold = 500); }")
        for k in range(3): await ruhe(f'Anomaly {k}: Host verwandelt', lambda: H.evaluate(TR, 'knight'))
        await ruhe('Anomaly: Gast verwandelt, Host sieht zu', lambda: G1.evaluate(TR, 'mage'), (H, G2))
        await ruhe('Anomaly: Mitspieler geht', lambda: H.evaluate("dispatch({t:'ev', op:'leave', h:'knight'})"), (G2, G1))
        await G1.screenshot(path=OUT + 'ruhe_anomaly.png')
        for n, g in al.items():
            w = await g.evaluate('() => window.__warn.filter(x => /desync/i.test(x))'); ck('kein Neuabgleich ' + n, not w, w[:2])
            if w and os.environ.get('DBG'):
                K = "() => Object.fromEntries(Object.entries(window.__ss).map(([k, v]) => [k, v.slice(0, 130)]))"; x, y = await g.evaluate(K), await H.evaluate(K); [print('   ', k, 'GLEICH' if x.get(k) == y.get(k) else 'ANDERS', '\n      Gast', x.get(k), '\n      Host', y.get(k)) for k in y]
                print('    Host-Log', await H.evaluate("() => NET.log.map((a, i) => i + ':' + JSON.stringify(a).slice(0, 90)).slice(1)"), await H.evaluate('() => window.__warn.slice(-6)'))
        print('Seitenfehler', errs); await b.close()
        print('ERGEBNIS', 'alles ok' if not fails and not errs else f'{len(fails)} Fehler: ' + '; '.join(fails)); sys.exit(1 if fails or errs else 0)
asyncio.run(main())
