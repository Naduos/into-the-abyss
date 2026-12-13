import asyncio, json, os, sys, subprocess, shutil, time
from playwright.async_api import async_playwright
# Regressionstest 13.12.: Inventar-Scrollposition. Inventar offen (Solo und Koop-Zuschauer), ans Ende gescrollt (Deck + linke Spalte),
# dann Hover, 10 s warten, eigene/fremde Aktionen (Gold senden, Karte nehmen, Ziehen/Spielen): scrollTop bleibt, Karten-DOM bleibt stehen,
# solange sich nichts aendert; Zustand gleich (stateHash). Auch Stapel-Ansicht (Draw Pile) wird geprueft.
# Aufruf: GAME=/pfad/kopie.html python3 tests/inv_scroll.py [video-tag]
HERE = os.environ.get('TESTS', os.path.dirname(os.path.abspath(__file__)))
SRC = open(os.path.join(HERE, 'coop_desync.py')).read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); TAG = sys.argv[1] if len(sys.argv) > 1 else ''
OUT = '/tmp/invscroll'; VD = f'{OUT}/vid_{TAG}' if TAG else None
if VD: shutil.rmtree(VD, ignore_errors=True)
FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
SC = """(() => { const g = document.getElementById('vGrid'); return ['.tpl-deck', '.tpl-left'].map(s => { const e = g.querySelector(s); return e ? Math.round(e.scrollTop) : -1; }); })()"""
TOEND = """(() => { const g = document.getElementById('vGrid'); ['.tpl-deck', '.tpl-left'].forEach(s => { const e = g.querySelector(s); if(e) e.scrollTop = 1e6; }); return ['.tpl-deck', '.tpl-left'].map(s => { const e = g.querySelector(s); return e ? [Math.round(e.scrollTop), e.scrollHeight - e.clientHeight] : null; }); })()"""
FILL = """(h => { h = S.heroes[h]; const base = h.deck.slice(); for(let i = 0; i < 16; i++) h.deck.push({...base[i % base.length], id: 'xs' + i}); for(let i = 0; i < 14; i++) h.gems.push({id: 9000 + i, type: ['damage','protection','poison','burn'][i % 4], tier: 1 + (i % 3), fleeting: false}); })"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        kw = dict(record_video_dir=VD, record_video_size={'width':1280,'height':720}) if VD else {}
        ctx = await b.new_context(viewport={'width':1280,'height':720}, **kw)
        pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            pg.on('console', lambda m: errs.append(name+' console: '+m.text[:200]) if m.type == 'error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://'+GAME, timeout=180000); await pg.wait_for_timeout(4000)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host',assassin:'host'}, party:['knight','mage','assassin'], mode:'solo', specs:{knight:'templar',mage:'druid',assassin:'thief'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        async def idle(pg):
            for i in range(100):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        # ---- Solo ----
        await H.evaluate(f"({FILL})('knight'); S.uiHero='knight'; INV.id='knight'; showInventory()"); await H.wait_for_timeout(1200)
        e0 = await H.evaluate(TOEND); print('solo scroll', e0); await H.wait_for_timeout(300)
        check(e0[0][1] > 100 and e0[1][1] > 20, 'Solo: Deck und linke Spalte sind scrollbar ' + str(e0))
        s0 = await H.evaluate(SC)
        await H.evaluate("document.querySelectorAll('#vGrid .tpl-deck .card').forEach(c => c._mk = 1)")
        pos = await H.evaluate("(()=>{const e=[...document.querySelectorAll('#vGrid .tpl-deck .card')].reverse().find(c=>{const r=c.getBoundingClientRect(); return r.top>120&&r.bottom<700}); if(!e) return [640,400]; const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()")
        await H.mouse.move(*pos); await H.wait_for_timeout(1500)
        check(await H.evaluate(SC) == s0, 'Solo: Hover laesst Scrollposition ' + str(await H.evaluate(SC)))
        await H.wait_for_timeout(10000 if not os.environ.get('FAST') else 1500)
        check(await H.evaluate(SC) == s0, 'Solo: 10 s warten laesst Scrollposition')
        hs0 = await H.evaluate("stateHash()")
        await H.evaluate("refreshUI(); updateCounters()")
        check(await H.evaluate(SC) == s0, 'Solo: refreshUI laesst Scrollposition ' + str(await H.evaluate(SC)))
        check(await H.evaluate("[...document.querySelectorAll('#vGrid .tpl-deck .card')].every(c => c._mk)"), 'Solo: unveraenderte Karten werden nicht neu aufgebaut')
        check(await H.evaluate("stateHash()") == hs0, 'Solo: stateHash unveraendert (reine Darstellung)')
        await H.evaluate("dispatch({t:'sendgold', h:'knight', to:'mage', n:10})"); await H.wait_for_timeout(600)
        check(await H.evaluate(SC) == s0, 'Solo: Gold senden (Inhalt aendert sich) laesst Scrollposition ' + str(await H.evaluate(SC)))
        check((await H.evaluate("(document.querySelector('#vGrid .goldtxt')||{}).textContent||''")).startswith(str(await H.evaluate("S.heroes.knight.gold"))), 'Solo: Goldanzeige aktualisiert')
        if TAG: await H.screenshot(path=f'{OUT}/{TAG}_solo.png')
        await H.click('#vGrid .inv-tab[data-id="mage"]'); await H.wait_for_timeout(800)
        check(await H.evaluate("INV.id === 'mage' && document.querySelector('#vGrid .inv-tab.on').dataset.id === 'mage' && document.querySelectorAll('#vGrid .tpl-deck .card').length === S.heroes.mage.deck.length && document.querySelectorAll('#viewer #vGrid').length === 1"), 'Solo: Reiterwechsel zeigt den anderen Helden')
        await H.evaluate("hideViewer()")
        # ---- Koop ----
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        tG = time.time()
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="mage"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800); await H.evaluate("closeMenu()")
        await idle(H); await idle(G)
        # Gast oeffnet Inventar des Ritters (view only), scrollt ans Ende
        await G.evaluate(f"({FILL})('knight')"); await H.evaluate(f"({FILL})('knight')")
        check(await H.evaluate("stateHash()") == await G.evaluate("stateHash()"), 'Koop: stateHash vor Test gleich')
        await G.evaluate("INV.id='knight'; showInventory()"); await G.wait_for_timeout(1200)
        tA = time.time() - tG
        await G.mouse.move(640, 400); await G.mouse.wheel(0, 3000); await G.wait_for_timeout(400); await G.evaluate(TOEND); await G.wait_for_timeout(300)
        g0 = await G.evaluate(SC); print('guest scroll', g0)
        check(g0[0] > 100, 'Koop: Gast-Deck gescrollt ' + str(g0))
        pos = await G.evaluate("(()=>{const e=[...document.querySelectorAll('#vGrid .tpl-deck .card')].reverse().find(c=>{const r=c.getBoundingClientRect(); return r.top>120&&r.bottom<700}); if(!e) return [640,400]; const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})()")
        await G.mouse.move(*pos)
        # Host-Aktionen: Karte spielen, Zug beenden fremder Held, Gold senden
        acts = ["(()=>{ const h=S.heroes.knight, e=alive()[0], c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg&&!e);}); if(c) dispatch({t:'play', h:'knight', card:c.id, target:stats(c).dmg?e.id:'knight'}); })()",
                "dispatch({t:'sendgold', h:'knight', to:'assassin', n:20})",
                "dispatch({t:'end', h:'assassin'})"]
        for a in acts:
            await H.evaluate(a); await G.wait_for_timeout(1800); await idle(G)
            if not await G.evaluate("viewerOpen() && INV.open"): print('HINWEIS Inventar beim Gast geschlossen (Neuverbindung unter Last?)')
            check(await G.evaluate(SC) == g0, 'Koop: Host-Aktion laesst Gast-Scroll ' + a[:40] + ' ' + str(await G.evaluate(SC)))
        # Gast handelt selbst (Magier: Gold an Ritter -> Inhalt des offenen Inventars aendert sich)
        await G.evaluate("dispatch({t:'sendgold', h:'mage', to:'knight', n:10})"); await G.wait_for_timeout(1800)
        check(await G.evaluate(SC) == g0, 'Koop: eigene Gast-Aktion (Gold an angezeigten Helden) laesst Scroll ' + str(await G.evaluate(SC)))
        tB = time.time() - tG
        check((await G.evaluate("(document.querySelector('#vGrid .goldtxt')||{}).textContent||''")).startswith(str(await G.evaluate("S.heroes.knight.gold"))), 'Koop: Goldanzeige beim Gast aktualisiert')
        if TAG: await G.screenshot(path=f'{OUT}/{TAG}_guest.png')
        # Stapel-Ansicht (Draw Pile) beim Gast: fremde Aktion darf nicht scrollen
        await G.evaluate("hideViewer(); showViewer('Deck', sortCards(S.heroes.knight.deck), '')"); await G.wait_for_timeout(500)
        await G.evaluate("(()=>{ const v=document.querySelector('#viewer .vpanel'); [v, ...v.querySelectorAll('*')].forEach(e=>{ if(e.scrollHeight>e.clientHeight+5) e.scrollTop=1e6; }); })()")
        pv = "(()=>{ const v=document.querySelector('#viewer .vpanel'); return [v, ...v.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>Math.round(e.scrollTop)); })()"
        p0 = await G.evaluate(pv)
        await H.evaluate("dispatch({t:'sendgold', h:'knight', to:'assassin', n:5})"); await G.wait_for_timeout(1500)
        check(await G.evaluate(pv) == p0 and p0, 'Koop: Karten-Ansicht (Pile/Deck) bleibt bei fremder Aktion ' + str(p0))
        hs = await H.evaluate("stateHash()"); gs = await G.evaluate("stateHash()"); check(hs == gs, 'Koop: stateHash Host = Gast')
        check(not errs, 'keine Fehler ' + str(errs[:5]))
        gv = await G.video.path() if VD else None
        await ctx.close(); await b.close()
        if gv: subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{max(0, tA - 0.5):.2f}','-t',f'{tB - tA + 1.5:.2f}','-i',gv,'-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p',f'{OUT}/{TAG}_koop_gast.mp4'])
        print('ERGEBNIS', 'FAIL' if FAIL else 'OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
