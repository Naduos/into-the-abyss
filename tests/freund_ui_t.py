"""Heldenwahl-Scrollleiste (hsbar.js) und Laeden aller Helden ansehen (shopview.js).
usage: GAME=/tmp/x/g.html python3 tests/freund_ui_t.py   (SHOTS=/ordner speichert Bilder)"""
import asyncio, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import netlock
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, 'coop_desync.py')).read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; STEP = SRC.split('STEP = """')[1].split('"""')[0]
GAME = 'file://' + os.environ.get('GAME', '/home/claude/src/game.html'); SHOTS = os.environ.get('SHOTS'); fails = []; errs = []
def ok(c, t):
    c or fails.append(t); c or print('FAIL', t)
async def shot(pg, n):
    if SHOTS: await pg.mouse.move(2, 2); await pg.wait_for_timeout(350); await pg.screenshot(path=os.path.join(SHOTS, n + '.png'))
NOTUT = "()=>{ OPT.tips=0; const s=document.createElement('style'); s.textContent='#tutLayer{display:none!important}'; document.head.appendChild(s); document.querySelectorAll('button').forEach(b=>{ if(b.textContent.trim()==='No thanks') b.click(); }); }"
# Leiste: Lage und Ueberschneidungen
BAR = """()=>{ const h=document.querySelector('#heroSelect'), g=h.querySelector('.hs-grid'), b=h.querySelector('.hs-sbar:not(.inn)'), R=e=>e.getBoundingClientRect(), vis=e=>e&&e.offsetWidth>0;
 const hit=(a,c)=>Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1, over=g.scrollHeight-g.clientHeight>4;
 const o = vis(b) ? [...h.querySelectorAll('.hs-row,.hs-mini,.hs-cls small,.hs-slots,.hs-detail,.hs-sub,.hs-foot,.hs-left button:not(.hs-sb-btn):not(.hs-mini),.hs-left h2')].filter(e=>vis(e)&&!b.contains(e)).filter(e=>{ const r=R(e), q=R(g); const c={left:r.left,right:r.right,top:e.closest('.hs-grid')?Math.max(r.top,q.top):r.top,bottom:e.closest('.hs-grid')?Math.min(r.bottom,q.bottom):r.bottom}; return c.bottom>c.top&&hit(R(b),c); }).map(e=>e.className) : [];
 const r = vis(b) ? R(b) : null; return {over, bar:!!vis(b), o, w:r?Math.round(r.width):0, inside:r?r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight:true, top:g.scrollTop, max:g.scrollHeight-g.clientHeight}; }"""
TOP = "document.querySelector('#heroSelect .hs-grid').scrollTop"
async def bis(pg, cond, ms=2500):
    try: await pg.wait_for_function(f"(()=>{{ const v={TOP}; return {cond}; }})()", timeout=ms); return True
    except Exception: return False
async def reset(pg): await pg.evaluate("document.querySelector('#heroSelect .hs-grid').scrollTo({top:0,behavior:'instant'})"); await pg.wait_for_timeout(120); await pg.wait_for_function("/translateY\\(0(px)?\\)/.test(document.querySelector('#heroSelect .hs-sbar:not(.inn) .hs-sb-thumb').style.transform)", timeout=4000)     # Griff muss oben gezeichnet sein, sonst trifft der naechste Klick ihn statt der Bahn
async def bedienen(pg, tag, touch=False):
    mx = (await pg.evaluate(BAR))['max']; C = lambda s: pg.evaluate("s=>{ const r=document.querySelector(s).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.top, r.bottom, r.height]; }", s)
    await reset(pg); t = await C('#heroSelect .hs-sbar:not(.inn) .hs-sb-thumb'); k = await C('#heroSelect .hs-sbar:not(.inn) .hs-sb-track')
    if touch:
        s = await pg.context.new_cdp_session(pg); P = lambda ty, y: s.send('Input.dispatchTouchEvent', {'type': ty, 'touchPoints': [] if ty == 'touchEnd' else [{'x': t[0], 'y': y}]})
        await P('touchStart', t[1])
        for i in range(1, 6): await P('touchMove', t[1] + i * k[4] / 5)
        await P('touchEnd', 0)
    else:
        await pg.mouse.move(t[0], t[1]); await pg.mouse.down(); await pg.mouse.move(t[0], t[1] + k[4], steps=5); await pg.mouse.up()
    ok(await bis(pg, f'Math.abs(v-{mx})<=2'), f'{tag} Ziehen bis unten')
    await reset(pg); await pg.mouse.click(k[0], k[3] - 6); ok(await bis(pg, 'v>30'), f"{tag} Klick in die Bahn {await pg.evaluate(TOP)} {await pg.evaluate('([x,y])=>[document.elementFromPoint(x,y).className, JSON.stringify(document.querySelector(\"#heroSelect .hs-sbar:not(.inn) .hs-sb-thumb\").getBoundingClientRect())]',[k[0],k[3]-6])} {k}")
    await reset(pg); await pg.click('#heroSelect .hs-sbar:not(.inn) .hs-sb-btn.down'); ok(await bis(pg, 'v>30'), f'{tag} Pfeil')
    await reset(pg); await pg.mouse.move(k[0], k[1]); await pg.mouse.wheel(0, 200); ok(await bis(pg, 'v>30'), f'{tag} Mausrad auf der Leiste')
    await reset(pg); g = await C('#heroSelect .hs-grid'); await pg.mouse.move(g[0], g[1]); await pg.mouse.wheel(0, 200); ok(await bis(pg, 'v>30'), f'{tag} Mausrad in der Liste')
    await reset(pg); await pg.focus('#heroSelect .hs-sbar:not(.inn)'); await pg.keyboard.press('End'); ok(await bis(pg, f'Math.abs(v-{mx})<=2'), f'{tag} Taste End'); await pg.keyboard.press('Home'); ok(await bis(pg, 'v<2'), f'{tag} Taste Home')
    await pg.evaluate("document.activeElement.blur()"); await pg.keyboard.press('PageDown'); ok(await bis(pg, 'v>30'), f'{tag} Bild-ab ohne Fokus'); await reset(pg)
async def leiste(b, vw, vh, touch):
    c = await b.new_context(viewport={'width': vw, 'height': vh}, has_touch=touch); await netlock.lock(c); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); tag = f'{vw}x{vh}'
    await pg.goto(GAME); await pg.wait_for_timeout(900); await pg.evaluate("OPT.tips=0; showSoloSelect()"); await pg.wait_for_timeout(500); await pg.evaluate(NOTUT); await pg.wait_for_timeout(700)
    r = await pg.evaluate(BAR); ok(r['bar'] == r['over'] and not r['o'] and r['inside'], f'{tag} Leiste genau bei Ueberlauf, nichts ueberlappt {r}'); print(tag, 'Leiste' if r['bar'] else 'keine Leiste (passt)', r['w'])
    await shot(pg, f'hs_{tag}_oben')
    if r['bar']:
        await pg.evaluate("document.querySelector('#heroSelect .hs-grid').scrollTo({top:45,behavior:'instant'})"); await shot(pg, f'hs_{tag}_halb'); await bedienen(pg, tag, touch)
        await pg.click('#heroSelect .hs-chip.heal'); await pg.wait_for_timeout(300)
        for _ in range(30):   # warten, bis die Leiste nachgezogen hat (unter Last dauert das laenger als feste 0,9 s)
            f = await pg.evaluate(BAR)
            if f['bar'] == f['over']: break
            await pg.wait_for_timeout(100)
        f = await pg.evaluate(BAR); ok(f['bar'] == f['over'], f'{tag} Filter: Leiste passt sich an {f}')
        await pg.click('#heroSelect .hs-chip.heal')
        try: await pg.wait_for_function("!document.querySelector('#heroSelect .hs-sbar:not(.inn)').hidden", timeout=4000)
        except Exception: ok(False, f"{tag} Leiste nach Filter zurueck {await pg.evaluate(BAR)} {await pg.evaluate('[HSEL.filter, [...document.querySelectorAll(\"#heroSelect .hs-row.hs-gone\")].length]')}")
    await c.close()
# ---------------------------------------------------------------- Laden
SHOP = """b=>{ const fill=()=>heroList().forEach((h,i)=>{ h.gold=[420,135,260,77][i]; h.gems=[]; for(let k=0;k<3;k++) h.gems.push(rollGem('gem')); });
 S.biome=b==='sanctum'?'citadel':b==='caravan'?'desert':b; S.biomeIdx=b==='sanctum'?3:1; S.enemies=[]; fill();
 if(b==='caravan') return caravanShopOpen(); if(b!=='sanctum') return enterRoom('shop'); S.fin={st:'sanctum',ready:{}}; S.phase='finsanctum'; fin3Init(); fin3View='shop'; const c=fin3Cur(); S.post[c].shopDone=false; hideAllScreens(); fin3Show(); }"""
READY = "!!document.querySelector('#roomScreen.show.sms #shopCards .card') && !busy()"
STATE = "JSON.stringify([stateStr(), S.post, heroList().map(h=>[h.gold, h.gems.length, h.deck.length])])"
VIEW = """()=>{ const r=document.querySelector('#roomScreen'), q=s=>r.querySelector(s), R=e=>e.getBoundingClientRect(), hit=(a,c)=>Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1;
 const tabs=[...r.querySelectorAll('.shs-tab')], P=[...r.querySelectorAll('.shx-panel')].map(R), L=q('#shopLeave');
 const over=[...tabs, L, q('.shx-head h1')].filter(e=>e&&P.some(p=>hit(R(e),p))).length + tabs.filter(t=>hit(R(t),R(L))).length;
 const cut=tabs.filter(t=>{ const b=t.querySelector('.shs-txt b'); return b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+2; }).map(t=>t.dataset.id);
 const tops=new Set([...r.querySelectorAll('#shopCards .shop-item')].map(e=>Math.round(R(e).top)));
 return {tabs:tabs.map(t=>t.dataset.id+':'+t.querySelector('em').textContent), cur:(q('.shs-tab.cur')||{dataset:{}}).dataset.id, view:r.classList.contains('shs-view'), leave:!!(L&&L.disabled), kick:(q('.shx-kick')||{}).textContent, sell:!!q('#shopSell'), back:!!q('.shs-back'), gold:!!q('.shs-gold'), sold:r.querySelectorAll('.shop-item.sold').length, over, cut, rows:tops.size}; }"""
TAB = lambda pg, i: pg.click(f'.shs-tab[data-id="{i}"]')
async def warte(pg, what=READY):
    for _ in range(60):
        if await pg.evaluate(what): return await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ hideOverlay(); postFlow(); }"); await pg.wait_for_timeout(150)
    ok(False, 'Laden erscheint nicht')
async def neu(pg, n):
    P = {'brawler': 'knockout', 'knight': 'templar', 'ranger': 'deadeye', 'mage': 'elemental'} if n == 4 else {'knight': 'templar', 'mage': 'elemental'}
    await pg.goto(GAME); await pg.wait_for_timeout(900); await pg.evaluate(NOTUT); await pg.evaluate("P=>{ OPT.speed=2; OPT.tips=0; dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P}); }", P)
    for _ in range(80):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(150)
    await pg.evaluate(NOTUT)
async def solo(b):
    for n, bi in ((2, 'mountain'), (4, 'caravan'), (2, 'sanctum')):
        c = await b.new_context(viewport={'width': 1280, 'height': 720}); await netlock.lock(c); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); await neu(pg, n)
        await pg.evaluate(SHOP, bi); await warte(pg); v = await pg.evaluate(VIEW); ids = await pg.evaluate("heroList().map(h=>h.id)"); tag = f'solo {n} {bi}'
        a, z = v['cur'], [i for i in ids if i != v['cur']][0]
        ok(len(v['tabs']) == n and not v['view'] and not v['over'] and not v['cut'] and v['rows'] == 1, f'{tag} Reiter {v}')
        await shot(pg, f'laden_{n}_{bi}_eigen'); await pg.evaluate("document.querySelector('.sms .shx-bg').__mark=1"); st = await pg.evaluate(STATE)
        t0 = await pg.evaluate("i=>{ const t=performance.now(); document.querySelector(`.shs-tab[data-id=\"${i}\"]`).click(); document.body.offsetHeight; return performance.now()-t; }", z)
        v = await pg.evaluate(VIEW); ok(v['cur'] == z and not v['view'] and not v['leave'] and v['sell'], f'{tag} eigener zweiter Held: normal einkaufen {v}'); ok(t0 < 600, f'{tag} Umschalten {t0:.0f} ms')
        ok(await pg.evaluate("document.querySelector('.sms .shx-bg').__mark===1"), f'{tag} Szene nicht neu aufgebaut'); print(tag, f'Umschalten {t0:.0f} ms')
        same = st if bi == 'sanctum' else await pg.evaluate(STATE)   # Sanctum: shopDone-Merker wie beim Weg ueber die Station
        ok(same == st, f'{tag} Umschalten aendert nichts')
        g0 = await pg.evaluate("i=>S.heroes[i].gold", z); await pg.evaluate("document.querySelector('#shopSell .gmini, #shopSell .gemtile').click()"); await pg.wait_for_timeout(500); ok(await pg.evaluate("i=>S.heroes[i].gold", z) > g0, f'{tag} fuer den zweiten Helden handeln')
        await pg.click('#shopLeave'); await pg.wait_for_timeout(1200)
        if bi == 'sanctum': ok(await pg.evaluate("S.phase==='finsanctum' && !document.querySelector('.shs-tab') && !!document.querySelector('#sncReady')"), f'{tag} Leave fuehrt zur Stationsreihe'); await c.close(); continue
        v = await pg.evaluate(VIEW); ok(v['cur'] != z and not v['view'], f'{tag} nach Leave weiter beim anderen {v}'); await TAB(pg, z); await pg.wait_for_timeout(300); v = await pg.evaluate(VIEW)
        ok(v['view'] and v['leave'] and not v['sell'] and v['back'] and 'Viewing' in v['kick'] and not v['over'] and v['rows'] == 1, f'{tag} verlassener Laden nur Ansicht {v}'); await shot(pg, f'laden_{n}_{bi}_verlassen')
        st = await pg.evaluate(STATE); await pg.evaluate("()=>document.querySelectorAll('#shopCards .card, #shopGems .gemtile').forEach(e=>e.click())"); await pg.wait_for_timeout(300); ok(await pg.evaluate(STATE) == st, f'{tag} Klick kauft nichts')
        await pg.click('.shs-back'); await pg.wait_for_timeout(300); v = await pg.evaluate(VIEW); ok(not v['view'] and not v['leave'], f'{tag} zurueck {v}')
        await c.close()
async def send(o, m):
    try: await o.evaluate("m=>window.__recv(m)", json.loads(m))
    except Exception: pass
async def koop(b):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pages = {}
    async def mk(name):
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
        async def relay(m):
            for n, o in pages.items():
                if n != name: asyncio.ensure_future(send(o, m))
        await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';"); await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
        await pg.goto(GAME); await pg.wait_for_timeout(1200); pages[name] = pg; return pg
    # Lobby: Heldenwahl als Host und Gast
    H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=2; OPT.tips=0"); await H.evaluate(NOTUT); await H.evaluate("hostGame()"); await H.wait_for_timeout(1200)
    G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=2; OPT.tips=0"); await G.evaluate(NOTUT); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(3500)
    for pg, nm in ((H, 'host'), (G, 'gast')):
        await pg.evaluate("closeMenu()"); await pg.evaluate(NOTUT); await pg.wait_for_timeout(800)
        r = await pg.evaluate("()=>!!document.querySelector('#heroSelect.show')")
        ok(r, f'Koop {nm}: Heldenwahl offen')
        if r:
            r = await pg.evaluate(BAR); ok(r['bar'] and r['over'] and not r['o'] and r['inside'], f'Koop {nm}: Leiste, nichts ueberlappt {r}'); await shot(pg, f'hs_koop_{nm}')
    await ctx.close()
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}); pages.clear()
    P = {'knight': 'templar', 'mage': 'elemental'}; H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=2; OPT.tips=0"); await H.evaluate(NOTUT)
    await H.evaluate("P=>dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P})", P)
    for i in range(80):
        if await H.evaluate("S.phase==='hero' && !busy()"): break
        await H.evaluate(STEP); await H.wait_for_timeout(150)
    await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
    G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=2; OPT.tips=0"); await G.evaluate(NOTUT); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(4000)
    await H.click('.mphero button[data-h="mage"][data-s="g1"]'); await H.wait_for_timeout(1200); await H.evaluate("closeMenu()")
    for pg in (H, G):
        for _ in range(100):
            if await pg.evaluate("!busy()"): break
            await pg.wait_for_timeout(100)
        await pg.evaluate(SHOP, 'forest')
    for pg in (H, G): await warte(pg)
    async def eq(t):
        await H.wait_for_timeout(1200); a, c = await H.evaluate("stateHash()"), await G.evaluate("stateHash()"); ok(a == c, f'stateHash gleich: {t} {a} {c}')
    await eq('Laden offen'); seq = await H.evaluate("NET.seq"); st = await H.evaluate(STATE)
    await TAB(H, 'mage'); await H.wait_for_timeout(400); v = await H.evaluate(VIEW)
    ok(v['view'] and v['cur'] == 'mage' and v['leave'] and not v['sell'] and v['back'] and v['gold'] and 'Elemental Mage' in v['kick'] and not v['over'], f'Koop Ansicht {v}')
    ok(await H.evaluate("NET.seq") == seq and await H.evaluate(STATE) == st, 'Umschalten: kein Netzverkehr, keine Aenderung'); await eq('nach Umschalten'); await shot(H, 'laden_koop_host_sieht_gast')
    card = await H.query_selector('#shopCards .card'); await card.hover(); await H.wait_for_timeout(300)
    await H.evaluate("()=>{ document.querySelectorAll('#shopCards .card, #shopGems .gemtile').forEach(e=>e.click()); document.querySelector('#shopLeave').click(); dispatch({t:'buy', h:'mage', kind:'card', idx:0}); dispatch({t:'buy', h:'mage', kind:'gem', idx:0}); dispatch({t:'sellgem', h:'mage', gem:S.heroes.mage.gems[0].id}); dispatch({t:'shopreroll', h:'mage'}); }")
    await H.wait_for_timeout(600); ok(await H.evaluate(STATE) == st and await H.evaluate("NET.seq") == seq, 'Fremder Held: Kauf, Verkauf, Reroll, Leave auch direkt unmoeglich')
    await G.evaluate("document.querySelector('#shopCards .card').click()"); await eq('Gast kauft, Host sieht zu'); v2 = await H.evaluate(VIEW)
    ok(v2['view'] and v2['cur'] == 'mage' and v2['sold'] == 1 and v2['tabs'] != v['tabs'], f'Verkauft und Gold live {v} {v2}')
    await H.click('.shs-gold'); await H.wait_for_timeout(400); ok(await H.evaluate("!!document.querySelector('#viewer.show .gs-row.shs-to[data-to=mage] .gs-send')"), 'Send Gold aus der Ansicht')
    await H.click('.gs-row.shs-to .gs-send'); await eq('Gold geschickt'); await H.evaluate("hideViewer()"); await H.wait_for_timeout(300); v3 = await H.evaluate(VIEW); ok(v3['view'] and v3['tabs'] != v2['tabs'], f'Ansicht bleibt, Gold neu {v3}')
    await TAB(G, 'knight'); await G.wait_for_timeout(400); await shot(G, 'laden_koop_gast_sieht_host'); ok((await G.evaluate(VIEW))['view'], 'Gast sieht den Laden des Hosts nur an')
    await G.click('.shs-back'); await G.wait_for_timeout(300); await G.click('#shopLeave'); await G.wait_for_timeout(1500); await eq('Gast geht'); v4 = await H.evaluate(VIEW)
    ok(v4['view'] and v4['cur'] == 'mage', f'Laden eines gegangenen Mitspielers bleibt ansehbar {v4}'); await ctx.close()
async def main():
    t = time.time()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        async def alle(*fenster):
            for f in fenster: await leiste(b, *f)
        await asyncio.gather(alle((1280, 720, False), (1366, 768, False), (844, 390, True)), alle((1920, 1080, False), (2560, 1440, False), (390, 844, True)), solo(b), koop(b)); await b.close()
    ok(not errs, f'keine Seitenfehler {errs[:3]}'); print(f'{time.time() - t:.0f} s')
    print('FEHLER:', len(fails), fails[:6]) if fails else print('alles ok'); sys.exit(1 if fails else 0)
asyncio.run(main())
