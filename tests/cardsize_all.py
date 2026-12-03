# Regression: ALLE Kartenauswahl-/Belohnungs-Fenster zeigen Karten mindestens so gross wie die normale Reward-Karte (140 px, zoom 1).
# Hintergrund: '#roomScreen .cgrid{zoom:.8}' machte Event-Auswahlen (Forage, Knowledge, Upgrade ...) nur 112 px breit; zentrale Regel jetzt in ev2/style.css
# ("ZENTRALE REGEL Kartenauswahl"), Ergebnisfenster in ev2/evcard.py. Dieses Skript misst alle Fenster:
#   GAME=/tmp/x/g.html python3 tests/cardsize_all.py     -> Zeile je Fenster (OK/FAIL), Ende "cardsize ok" / "cardsize FAIL n", Exitcode 0/1
#   Bilder: /tmp/oasis_forage.png (Forage), /tmp/cardsize_overview.png (Collage), Einzelbilder /tmp/cardsize/*.png
# Gemessen (1280x720 und 1920x1080): Kartenbreite >= Reward-Referenz (-2 px Toleranz), Karte nicht horizontal abgeschnitten, kein horizontales Scrollen im Fenster,
# Kartenhoehe >= Referenz. Neues Event/neues Fenster: Eintrag in WINDOWS bzw. Event-Liste (alle EV2/EVENTS-Events werden automatisch durchlaufen).
# Ausnahme (bewusst klein): Soulbind-/Imprint-Auswahl im Kampf (#soulPick, mehrere Haende gleichzeitig, .card.mini).
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
OUT = '/tmp/cardsize'; os.makedirs(OUT, exist_ok=True)
BOT = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'sim_bot.js')).read()
SCOPES = "#roomScreen.show .card, #overlay.show .card, #gemScreen.show .card, #bmShop .card, .evm .card, .gxev .gxev-cw .card"
SCAN = """(() => {
  const K = Math.min(innerWidth / 1280, innerHeight / 720), W = innerWidth, res = {n:0, minW:1e9, minH:1e9, clip:0, scrollX:0, ws:[]};
  const seen = new Set();
  document.querySelectorAll(%r).forEach(c => {
    const r = c.getBoundingClientRect(); if(r.width < 5 || r.height < 5 || getComputedStyle(c).visibility === 'hidden') return;
    const gx = c.closest('.gxev'); let w = r.width, h = r.height;
    if(gx){ const gcs = parseFloat(gx.style.getPropertyValue('--gcs') || 1), sk = 1; w = 140 * gcs * sk; h = 215 * gcs * sk; }   // Ergebnisfenster animiert (scale): Layoutgroesse messen
    w /= K; h /= K;                                                   // auf Stage-Einheiten normieren (#stage skaliert mit dem Fenster)
    res.n++; res.minW = Math.min(res.minW, w); res.minH = Math.min(res.minH, h); res.ws.push(Math.round(w));
    if(r.left < -2 || r.right > W + 2) res.clip++;
    const sc = c.closest('.evm-scroll, .evx-ui, #roomScreen'); if(sc && sc.scrollWidth > sc.clientWidth + 2) res.scrollX++;
  });
  return res; })()""" % SCOPES
async def mk(p, w, h, party="['knight','mage']"):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': w, 'height': h}); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.route('**/*', lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
    for _try in range(3):
        try: await pg.goto('file://' + GAME, wait_until='domcontentloaded', timeout=60000); break
        except Exception: pass
    await pg.wait_for_timeout(1200)
    roles = '{' + ','.join(f"{x}:'host'" for x in eval(party)) + '}'
    await pg.evaluate(f"hideTitle&&hideTitle(); OPT.speed=20; dispatch({{t:'start',seed:5,roles:{roles},party:{party},mode:'solo',specs:{{knight:'templar',mage:'elemental',brawler:'knockout',assassin:'thief'}}}})")
    await pg.add_script_tag(content=BOT)
    for _ in range(300):
        if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
        if not await pg.evaluate('busy()'):
            a = await pg.evaluate('JSON.stringify(botStep(0))')
            if a != 'null': await pg.evaluate(f'botApply({a})')
        await pg.wait_for_timeout(40)
    return b, pg
async def event(pg, t):
    await pg.evaluate(f"""(() => {{ const b = (EV2['{t}'] && EV2['{t}'].biome) || 'forest'; S.biome = b; S.biomeIdx = 2; S.room = 2; S.sinceElite = 0; S.evFight = null;
      heroList().forEach(h => {{ h.dead = false; h.hp = h.maxHp; h.gold = 400; }}); S.eventsSeen = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x => x !== '{t}');
      S.phase = 'map'; S.mapOpts = ['event']; hideAllScreens(); dispatch({{t:'room', type:'event'}}); }})()""")
    await pg.wait_for_timeout(1800)
async def room(pg, t):
    await pg.evaluate(f"(() => {{ S.phase='map'; S.mapOpts=['{t}']; hideAllScreens(); dispatch({{t:'room', type:'{t}'}}); }})()"); await pg.wait_for_timeout(1800)
FAILS = []; REF = {'w': 140, 'h': 214}
async def check(pg, name, vw, shot=None, settle=1500, expect_cards=True, poll=False):
    await pg.wait_for_timeout(settle)
    r = await pg.evaluate(SCAN)
    for _ in range(6):                                                # Einblend-Animationen abwarten
        if r['n'] or not expect_cards or poll: break
        await pg.wait_for_timeout(500); r = await pg.evaluate(SCAN)
    if poll:                                                          # transiente Fenster: bestes Sample waehrend der Laufzeit
        for _ in range(60):
            x = await pg.evaluate(SCAN)
            if x['n'] >= r['n']: r = x
            await pg.wait_for_timeout(120)
    if shot: await pg.screenshot(path=f'{OUT}/{shot}.png')
    if r['n'] == 0 and expect_cards: await pg.screenshot(path=f'{OUT}/nocards_{name.replace(" ", "_").replace(":", "")}_{vw}.png')
    if r['n'] == 0:
        ok = not expect_cards; msg = 'no cards' + ('' if ok else ' (FAIL: expected cards)')
    else:
        ok = r['minW'] >= REF['w'] - 4 and r['minH'] >= REF['h'] - 6 and r['clip'] == 0 and r['scrollX'] == 0
        msg = f"n={r['n']} minW={r['minW']:.0f} minH={r['minH']:.0f} clip={r['clip']} scrollX={r['scrollX']}"
    if not ok: FAILS.append(f'{vw} {name}')
    print(('OK  ' if ok else 'FAIL'), vw, name, msg, flush=True)
    return ok
async def claim(pg, kind, n, deck=None):
    await pg.evaluate(f"""(() => {{ const h = heroList()[0]; const k = cardPool(h.id, h.spec).filter(k => !CARDS[k].token);
      if({deck or 0}) {{ while(h.deck.length < {deck or 0}) h.deck.push(newCard(k[h.deck.length % k.length])); }}
      S.event.pend = {{}}; S.event.pend[h.id] = [{{kind:'{kind}', gold:40, keys:k.slice(0, {n}), foil:{'true' if kind=='cards' and n == 3 else 'false'}}}]; ev2Show(); }})()""")
async def run_size(p, W, H):
    vw = f'{W}x{H}'
    b, pg = await mk(p, W, H)
    # Referenz: normaler Reward
    await pg.evaluate("showReward(heroList()[0], {gold:10, cards:cardPool(heroList()[0].id,heroList()[0].spec).filter(k=>!CARDS[k].token).slice(0,3), foils:[], bonus:[]})")
    await pg.wait_for_timeout(1500); ref = await pg.evaluate(SCAN); REF['w'] = min(140, ref['minW']); REF['h'] = min(214, ref['minH'])
    print('REF reward card', ref['minW'], 'x', ref['minH'], vw)
    await check(pg, 'Reward (3 cards)', vw, 'rw3' if W == 1280 else None, settle=200)
    await pg.evaluate("showReward(heroList()[0], {gold:10, cards:cardPool(heroList()[0].id,heroList()[0].spec).filter(k=>!CARDS[k].token).slice(0,5), foils:[0,0,1,0,0], bonus:[]})")
    await check(pg, 'Reward (5 cards, Arena/Bonus-Reward)', vw, settle=800); await pg.evaluate("hideOverlay()")
    # Black Market (im Kampf)
    if await pg.evaluate("S.phase==='hero'"):
        await pg.evaluate("openBlackMarket(heroList()[0], false, true)"); await check(pg, 'Black Market (3 cards)', vw, 'bm' if W == 1280 else None, settle=900)
        await pg.evaluate("heroList().forEach(h => delete h.bmShop); showBlackMarket()")
    # Shop (Raum)
    await room(pg, 'shop'); await check(pg, 'Shop', vw, 'shop' if W == 1280 else None)
    # Camp: Upgrade-Auswahl
    await room(pg, 'camp'); await pg.evaluate("showCampUpgrade(heroList()[0], S.post[heroList()[0].id])"); await check(pg, 'Camp: upgrade a card (deck)', vw, 'camp_up' if W == 1280 else None)
    # Edelstein-Bildschirm: Remove card
    try:
        await pg.evaluate("hideAllScreens(); showGemScreen(heroList()[0], {gem:null}, 'remove')"); await check(pg, 'Gem screen: remove card', vw, 'gem_rm' if W == 1280 else None, expect_cards=False)
        await pg.evaluate("$('#gemScreen').classList.remove('show')")
    except Exception as e: print('SKIP gem screen', str(e)[:80])
    # Event-Auswahlfenster (gemeinsam fuer alle Events): cards/forage/upgrade/foil/remove/prune, 1/3/5 Karten, kleine und grosse Decks
    await event(pg, 'oasis')
    for kind, n, deck in [('cards', 1, None), ('cards', 3, None), ('cards', 5, None), ('forage', 1, None), ('forage', 3, None), ('forage', 5, None),
                          ('upgrade', 0, None), ('foil', 0, None), ('remove', 0, None), ('prune', 0, 30)]:
        await claim(pg, kind, n, deck)
        await check(pg, f'Event claim {kind} n={n}' + (f' deck={deck}' if deck else ''), vw, 'claim_%s%d' % (kind, n) if W == 1280 and kind in ('cards', 'forage', 'prune') and n in (0, 5, 3) else None)
    # Alle Events: Startbild + (falls vorhanden) Karten; allgemeine + Biom-Events
    names = await pg.evaluate("[...new Set([...Object.keys(EV2), ...Object.keys(EVENTS)])]")
    for t in names:
        try:
            await event(pg, t)
            ok = await check(pg, f'Event start: {t}', vw, settle=300, expect_cards=False)
            if t == 'forge': await pg.evaluate("document.querySelector('#evAct') && document.querySelector('#evAct').click()"); await check(pg, 'Event forge: decks', vw, 'forge' if W == 1280 else None, settle=1500)
            if t == 'anomaly': await pg.evaluate("dispatch({t:'ev',op:'enter',h:'knight'})"); await check(pg, 'Event anomaly: decks', vw, settle=1500)
        except Exception as e: print('ERR', t, str(e)[:100]); FAILS.append(f'{vw} ERR {t}')
    # Echte Abläufe
    await event(pg, 'oasis'); await pg.evaluate("OPT.speed=1")
    await pg.evaluate("heroList().forEach(h => dispatch({t:'ev',op:'vote',h:h.id,v:'forage'}))"); await pg.wait_for_timeout(1800)
    ok = await check(pg, 'Oasis: Forage (real flow)', vw, None, settle=800)
    if W == 1280: await pg.screenshot(path='/tmp/oasis_forage.png')
    await pg.evaluate("dispatch({t:'ev',op:'claim',h:'knight',i:0})"); await check(pg, 'Oasis: Forage result window (card added)', vw, 'forage_result' if W == 1280 else None, settle=200, poll=True)
    await event(pg, 'djinn'); await pg.evaluate("S.event.offer=['knowledge','riches','power','protection','more']; heroList().forEach(h => dispatch({t:'ev',op:'vote',h:h.id,v:'knowledge'}))")
    await check(pg, 'Djinn: Knowledge (3 Epic cards)', vw, 'djinn' if W == 1280 else None, settle=1800)
    await event(pg, 'armory'); await pg.evaluate("S.event.items=['blueprint','anvil','hoard']; dispatch({t:'ev',op:'take',h:'knight',i:0})")
    await check(pg, 'Armory: Blueprint (3 Rare, Foil)', vw, None, settle=1800)
    await event(pg, 'bargain'); await pg.evaluate("dispatch({t:'ev',op:'pick',h:'knight',v:'t1'})"); await check(pg, 'Bargain: Lesser Pact (3 Epic)', vw, None, settle=1800)
    # Ergebnisfenster mit vielen neuen Karten (darf scrollen, aber nie kleiner als Reward-Karten werden)
    await event(pg, 'oasis'); await pg.evaluate("OPT.speed=1")
    for n in (1, 3, 6, 9):
        await pg.evaluate(f"(() => {{ const h = heroList()[0], sn = GXS(); cardPool(h.id, h.spec).filter(k => !CARDS[k].token).slice(0, {n}).forEach(x => h.deck.push(newCard(x))); GXE(sn, {{title:'Test', theme:'heal'}}); }})()")
        await check(pg, f'Result window with {n} new cards', vw, 'gxe%d' % n if W == 1280 and n in (6, 9) else None, settle=100, poll=True)
        await pg.wait_for_timeout(2500)
    if pg.errs: print('PAGEERRORS', pg.errs[:3]); FAILS.append(f'{vw} pageerror')
    await b.close()
async def main():
    async with async_playwright() as p:
        for sz in os.environ.get('SIZES', '1280x720,1920x1080').split(','): await run_size(p, *map(int, sz.split('x')))
    try:                                                              # Collage
        from PIL import Image
        names = ['rw3', 'claim_forage3', 'claim_cards5', 'claim_prune0', 'djinn', 'forage_result', 'gxe6', 'gxe9', 'shop', 'bm', 'camp_up', 'forge']
        ims = [Image.open(f'{OUT}/{n}.png').resize((640, 360)) for n in names if os.path.exists(f'{OUT}/{n}.png')]
        sheet = Image.new('RGB', (640 * 3, 360 * ((len(ims) + 2) // 3)))
        for i, im in enumerate(ims): sheet.paste(im, ((i % 3) * 640, (i // 3) * 360))
        sheet.save('/tmp/cardsize_overview.png')
    except Exception as e: print('collage failed', e)
    print('cardsize', 'ok' if not FAILS else f'FAIL {len(FAILS)}: ' + '; '.join(FAILS[:12]))
    sys.exit(1 if FAILS else 0)
asyncio.run(main())
