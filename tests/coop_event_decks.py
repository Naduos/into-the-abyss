import asyncio, json, os, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read()
INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
# Regressionstest 13.12. (Bug 0.8.5): Buddy-Karte (Schluessel 'buddy'+uid, nur zur Laufzeit in CARDS) fehlte beim Gast nach Snapshot
# (spaeter Beitritt / Neusynchronisierung / Spielstand) -> sortCards/stats warfen, Anomaly zeigte dem Gast kein Deck.
# Prueft: Buddy vor dem Beitritt, Gast tritt spaeter bei (Snapshot), 2 Helden je Spieler; Anomaly bei Host und Gast; danach alle
# Kartenraster-Wahlen (Event-Claims) aus beiden Sichten: eigenes Deck sichtbar, fremde Aktion baut eigenes Raster nicht neu, Hash gleich.
# Aufruf: GAME=/pfad/kopie.html python3 tests/coop_event_decks.py [bild-tag]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); TAG = sys.argv[1] if len(sys.argv) > 1 else ''
FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
def setev(t, biome='mountain'):
    return f"(()=>{{ S.biome='{biome}'; S.biomeIdx=2; S.room=2; S.biomeFor=null; S.sinceElite=0; heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp; h.gold=400;}}); S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='{t}'); S.phase='map'; S.mapOpts=['event']; S.post={{}}; S.enemies.forEach(e=>e.dead=true); hideAllScreens(); }})()"
GRID = "(()=>{ const g=document.querySelector('.ev2-claim .ev2-cgrid, .ev2-claim .cit-cgrid'); return g ? [g.dataset.h, g.querySelectorAll('.card').length] : null; })()"
async def shot(pg, path):
    try: await pg.screenshot(path=path, timeout=60000, animations='disabled')
    except Exception as e: print('Bild fehlgeschlagen', path, str(e)[:80])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name+': '+str(e)[:200]))
            pg.on('console', lambda m: errs.append(name+' console: '+m.text[:200]) if m.type == 'error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.goto('file://'+GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(4000)
            pages[name] = pg; return pg
        async def idle(pg):
            for i in range(100):
                if await pg.evaluate("!busy()"): return
                await pg.wait_for_timeout(100)
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:7, roles:{knight:'host',assassin:'host',singer:'host',eldritch:'host'}, party:['knight','assassin','singer','eldritch'], mode:'solo', specs:{knight:'gladiator',assassin:'deathbringer',singer:'melody',eldritch:'tidecaller'}})")
        for i in range(60):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(STEP); await H.wait_for_timeout(200)
        # Buddy fuer den Gladiator, bevor der Gast beitritt
        await H.evaluate(setev('buddy', 'citadel')); await H.evaluate("dispatch({t:'room', type:'event'})"); await H.wait_for_timeout(2500); await idle(H)
        await H.evaluate("dispatch({t:'ev', op:'buddyroll'})"); await H.wait_for_timeout(500)
        await H.evaluate("dispatch({t:'ev', op:'buddyhero', h:'knight'})"); await H.wait_for_timeout(300)
        for i in range(6):
            await H.evaluate("S.event.stage==='mods' && dispatch({t:'ev', op:'buddymod', h:'knight', i:0})"); await H.wait_for_timeout(300)
        bk = await H.evaluate("S.event.cardKey"); check(bool(bk), 'Buddy gebaut ' + str(bk))
        await H.evaluate("dispatch({t:'ev', op:'leave', h:'knight'})"); await H.wait_for_timeout(1500); await idle(H)
        await H.evaluate("hideAllScreens(); S.event=null; S.phase='map'")
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(6000)
        for hid in ['knight', 'singer']:
            await H.click(f'.mphero button[data-h="{hid}"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(800)
        await H.evaluate("closeMenu()")
        check(await G.evaluate("myRole()==='g1' && S.roles.knight==='g1' && S.roles.singer==='g1'"), 'Gast steuert Gladiator + Melody')
        unk = await G.evaluate("heroList().flatMap(h=>[...h.deck,...(h.hand||[]),...(h.draw||[]),...(h.discard||[])].filter(c=>!c||!CARDS[c.key]).map(c=>h.id+':'+(c&&c.key)))")
        check(not unk and await G.evaluate(f"!!CARDS['{bk}'] && cardD({{key:'{bk}'}}).name") == 'Buddy', 'Gast kennt die Buddy-Karte nach dem Snapshot ' + str(unk))
        MON0 = "window.__gn=0; window.__mo && window.__mo.disconnect(); window.__mo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.classList && n.classList.contains('card') && n.closest && n.closest('.anf-grid')) window.__gn++; }))); window.__mo.observe(document.body,{childList:true,subtree:true})"
        # Anomaly
        js = setev('anomaly'); await H.evaluate(js); await G.evaluate(js)
        await H.evaluate("dispatch({t:'room', type:'event'})"); await H.wait_for_timeout(2500); await idle(H); await idle(G)
        await H.evaluate("dispatch({t:'ev', op:'enter', h:'assassin'})"); await H.wait_for_timeout(2500); await idle(H); await idle(G)
        # 13.12.: neue Oberflaeche (c30/anforge.js): Tabs nur eigener Helden, Raster nur des gewaehlten eigenen Helden, Klick auf Karte = Transform
        for pg, nm, own in [(G, 'Gast', ['knight', 'singer']), (H, 'Host', ['assassin', 'eldritch'])]:
            tabs = await pg.evaluate("[...document.querySelectorAll('.anf-tab')].map(t=>t.dataset.h)")
            check(sorted(tabs) == sorted(own), f'Anomaly {nm}: Tabs nur eigene Helden {tabs}')
            for hid in own:
                await pg.evaluate(f"document.querySelector('.anf-tab[data-h=\"{hid}\"]').click()"); await pg.wait_for_timeout(400)
                n = await pg.evaluate("document.querySelectorAll('.anf-grid .card').length"); dl = await pg.evaluate(f"S.heroes['{hid}'].deck.length")
                btn = await pg.evaluate("document.querySelectorAll('.anf-grid .anf-cw.can').length")
                check(n == dl and btn > 0, f'Anomaly {nm}/{hid}: nur eigenes Deck ({n}/{dl}), klickbar {btn}')
            oth = await pg.evaluate("document.querySelectorAll('.anf-oth .anf-om').length")
            check(oth == 2, f'Anomaly {nm}: andere Spieler als Statusmarken ({oth})')
        if TAG: await shot(G, f'/tmp/anomaly/{TAG}_guest_anomaly.png')
        await G.evaluate("document.querySelector('.anf-tab[data-h=\"knight\"]').click()"); await G.wait_for_timeout(400)
        await H.evaluate(MON0)
        await G.evaluate("(()=>{ const c=document.querySelector('.anf-grid .anf-cw.can .card'); c && c.click(); })()"); await G.wait_for_timeout(2500); await idle(H); await idle(G)
        check(await H.evaluate("JSON.stringify(S.event.triesBy||{})") == await G.evaluate("JSON.stringify(S.event.triesBy||{})") and await G.evaluate("Object.values(S.event.triesBy||{}).reduce((a,b)=>a+b,0)") == 1, 'Anomaly: Gast-Transform zaehlt (1 Versuch) ' + await H.evaluate("JSON.stringify(S.event.triesBy||{})"))
        check(await H.evaluate("window.__gn") == 0, 'Anomaly: Gast-Transform baut Host-Raster nicht neu (' + str(await H.evaluate("window.__gn")) + ')')
        check(await H.evaluate("stateHash()") == await G.evaluate("stateHash()"), 'Anomaly: stateHash gleich')
        await G.evaluate("(()=>{ const o=document.getElementById('anomFx'); o && o.classList.remove('show'); })()")
        # Forge: alle Helden als Tabs, eigene klickbar, fremde nur ansehen; Gast-Upgrade am eigenen Held
        js = setev('forge'); await H.evaluate(js); await G.evaluate(js)
        await H.evaluate("dispatch({t:'room', type:'event'})"); await H.wait_for_timeout(2500); await idle(H); await idle(G)
        await H.evaluate("dispatch({t:'ev', op:'forgeview', open:true})"); await H.wait_for_timeout(1500); await idle(H); await idle(G)
        # Nutzer 14.12.: Host wertet alle Helden auf (keine View-only-Markierung), Gast nur eigene (fremde View only)
        for pg, nm, own in [(G, 'Gast', ['knight', 'singer']), (H, 'Host', ['assassin', 'eldritch'])]:
            tabs = await pg.evaluate("[...document.querySelectorAll('.anf-tab')].map(t=>t.dataset.h)")
            check(len(tabs) == 4 and tabs[:2] == own, f'Forge {nm}: alle 4 Helden als Tabs, eigene zuerst {tabs}')
            fo = [h for h in tabs if h not in own][0]
            await pg.evaluate(f"document.querySelector('.anf-tab[data-h=\"{fo}\"]').click()"); await pg.wait_for_timeout(400)
            vo = await pg.evaluate("[document.querySelectorAll('.anf-grid .anf-cw.vo').length, document.querySelectorAll('.anf-grid .anf-cw.can').length, !!document.querySelector('.anf-vobar'), document.querySelectorAll('.anf-vo').length]")
            if nm == 'Gast': check(vo[0] > 0 and vo[1] == 0 and vo[2], f'Forge Gast: fremder Held nur ansehbar {vo}')
            else: check(vo[0] == 0 and vo[1] > 0 and not vo[2] and vo[3] == 0, f'Forge Host: Gast-Held aufwertbar, keine View-only-Marke {vo}')
            await pg.evaluate(f"document.querySelector('.anf-tab[data-h=\"{own[0]}\"]').click()"); await pg.wait_for_timeout(400)
            cn = await pg.evaluate("document.querySelectorAll('.anf-grid .anf-cw.can').length")
            check(cn > 0 if nm == 'Host' else cn == 0, f'Forge {nm}: eigener Held {"klickbar" if nm == "Host" else "nur ansehbar (Forge nur fuer den Host, Nutzer 25.12.)"} ({cn})')
        await H.evaluate("document.querySelector('.anf-tab[data-h=\"knight\"]').click()"); await H.wait_for_timeout(400)
        if TAG: await shot(H, f'/tmp/anomaly/{TAG}_host_forge_all.png')
        if TAG: await shot(G, f'/tmp/anomaly/{TAG}_guest_forge.png')
        # Host wertet eine Gast-Karte (Gladiator) auf
        await H.evaluate("(()=>{ const c=document.querySelector('.anf-grid .anf-cw.can .card'); c && c.click(); })()"); await H.wait_for_timeout(500)
        await H.evaluate("(()=>{ const b=document.getElementById('uppYes'); b && b.click(); })()"); await H.wait_for_timeout(3000); await idle(H); await idle(G)
        up = await H.evaluate("[S.event && S.event.upgrades, JSON.stringify(S.event && S.event.upBy || {}), S.phase]")
        check((up[0] == 1 and up[1] == '{"knight":1}') or up[2] == 'combat', f'Forge: Host wertet Gast-Held auf {up}')
        check(await H.evaluate("stateHash()") == await G.evaluate("stateHash()"), 'Forge: stateHash gleich (Host-Upgrade)')
        if up[2] != 'combat':
            await G.evaluate("document.querySelector('.anf-tab[data-h=\"singer\"]').click()"); await G.wait_for_timeout(400)
            await G.evaluate("(()=>{ const c=document.querySelector('.anf-grid .anf-cw.can .card'); c && c.click(); })()"); await G.wait_for_timeout(500)
            await G.evaluate("(()=>{ const b=document.getElementById('uppYes'); b && b.click(); })()"); await G.wait_for_timeout(3000); await idle(H); await idle(G)
            up = await H.evaluate("[S.event && S.event.upgrades, JSON.stringify(S.event && S.event.upBy || {}), S.phase]")
            gu = await G.evaluate("JSON.stringify(S.event && S.event.upBy || {})")
            check((up[0] == 1 and gu == up[1]) or up[2] == 'combat', f'Forge: Gast kann nicht aufwerten {up} Gast {gu}')
        check(await H.evaluate("stateHash()") == await G.evaluate("stateHash()"), 'Forge: stateHash gleich')
        await H.evaluate("hideAllScreens(); document.querySelectorAll('#upPreview,.gxl,.gxfx').forEach(x=>x.remove())"); await G.evaluate("hideAllScreens(); document.querySelectorAll('#upPreview,.gxl,.gxfx').forEach(x=>x.remove())")
        if up[2] == 'combat': print('Hinweis: Schmied kam zurueck, Claims-Teil startet aus dem Kampf')
        # Kartenraster-Wahlen (Event-Claims), 2 Helden je Spieler
        CASES = [('guild', 'cards', "{kind:'cards', keys:evSpecCards(h, 'rare'), foil:true}"), ('armory', 'upgrade', "{kind:'upgrade'}"), ('guild', 'remove', "{kind:'remove'}"),
                 ('oasis', 'foil', "{kind:'foil', rec:[]}"), ('oasis', 'forage', "{kind:'forage', gold:20, keys:cardPool(h.id, h.spec).filter(k=>CARDS[k].rarity==='uncommon').slice(0,3)}"),
                 ('pawn', 'citPawnCard', "{kind:'citPawnCard'}"), ('replicator', 'citRepC', "{kind:'citRepC'}"), ('replicator', 'citRepO', "{kind:'citRepO'}"),
                 ('replicator', 'citRepR', "{kind:'citRepR'}"), ('fairyring', 'fairySwap', "{kind:'fairySwap'}")]
        MON = "window.__gn=0; window.__mo && window.__mo.disconnect(); window.__mo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.classList && (n.classList.contains('card') || n.classList.contains('ev2-cgrid') || n.classList.contains('cit-cgrid'))) window.__gn++; }))); window.__mo.observe(document.body,{childList:true,subtree:true})"
        for t, kind, P in CASES:
            if os.environ.get('ONLY') and kind not in os.environ['ONLY'].split(','): continue
            biome = {'pawn':'citadel', 'replicator':'citadel', 'oasis':'desert', 'fairyring':'forest'}.get(t, 'mountain')
            js = setev(t, biome); await H.evaluate(js); await G.evaluate(js)
            await H.evaluate("dispatch({t:'room', type:'event'})"); await H.wait_for_timeout(2500); await idle(H); await idle(G)
            et = await H.evaluate("S.event && S.event.type")
            if et != t: check(False, f'{t}/{kind}: Event startet nicht ({et})'); continue
            inj = f"(()=>{{ S.event.pend={{}}; heroList().forEach(h=>{{ S.event.pend[h.id]=[{P}]; }}); showEvent(); }})()"
            await H.evaluate(inj); await G.evaluate(inj); await H.wait_for_timeout(900)
            gH = await H.evaluate(GRID); gG = await G.evaluate(GRID)
            ok = gH and gG and gH[0] in ('assassin', 'eldritch') and gG[0] in ('knight', 'singer') and gH[1] > 0 and gG[1] > 0
            check(ok, f'{t}/{kind}: eigenes Raster Host {gH} Gast {gG}')
            if not ok: continue
            await G.evaluate(MON)
            hc = await H.evaluate("(()=>{ const b=document.querySelector('.ev2-claim #ev2Skip, .ev2-claim #citBack'); if(!b) return false; b.click(); return true; })()"); await H.wait_for_timeout(900)
            gG2 = await G.evaluate(GRID); gn = await G.evaluate("window.__gn")
            check(gG2 == gG and gn == 0, f'{t}/{kind}: Host-Aktion baut Gast-Raster nicht neu ({gG2}, neu {gn})')
            gc = await G.evaluate("(()=>{ const b=document.querySelector('.ev2-claim #ev2Skip, .ev2-claim #citBack'); if(!b) return false; b.click(); return true; })()"); await G.wait_for_timeout(900)
            for _ in range(40):
                g_ = await G.evaluate(GRID)
                if not gc or (g_ and g_[0] != gG[0]): break
                await G.wait_for_timeout(100)
            if os.environ.get('DBG'): print('DBG', gc, await H.evaluate("JSON.stringify(Object.fromEntries(Object.entries(S.event.pend).map(([k,v])=>[k,v.length])))"), await G.evaluate("JSON.stringify(Object.fromEntries(Object.entries(S.event.pend).map(([k,v])=>[k,v.length])))"), await G.evaluate("(document.querySelector('.ev2-claim h2')||{}).textContent"))
            gG3 = await G.evaluate(GRID); gH3 = await H.evaluate(GRID)
            if gc: check(gG3 and gG3[0] != gG[0] and gG3[1] > 0 and gH3 and gH3[1] > 0, f'{t}/{kind}: Gast nach eigenem Schritt beim zweiten Held {gG3}, Host {gH3}')
            check(await H.evaluate("stateHash()") == await G.evaluate("stateHash()"), f'{t}/{kind}: stateHash gleich')
            if TAG and kind == 'upgrade': await shot(G, f'/tmp/anomaly/{TAG}_guest_upgrade.png')
        check(not errs, 'keine Fehler ' + str(errs[:5]))
        await b.close()
    print('ERGEBNIS', 'FAIL' if FAIL else 'OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
