#!/usr/bin/env python3
"""Laden mitten in den Events vom 01.01.2027: Karte gerade in Auswahl bzw. erster Held fertig -> neu laden -> Continue -> gleicher Zustand, Event laesst sich beenden.
usage: GAME=/tmp/x.html python3 tests/ev_0101_save_t.py [magpie|portrait|giantscales|bureau|derby]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
E = {'magpie':('forest', 'gem', 'pick', 'leave'), 'portrait':('night', 'sit', 'paint', 'frame'), 'giantscales':('mountain', 'purse', 'card', 'rest'), 'bureau':('citadel', 'cosign', 'file', 'number'), 'derby':('desert', 'gold', 'feed', 'polish')}
ST = "JSON.stringify({ph:S.phase, ev:S.event && {t:S.event.type, p:S.event.picks, q:S.event.pend, mq:S.event.mq, gs:S.event.gs, db:S.event.db, bu:S.event.bu, gal:S.event.gal}, h:heroList().map(h => [h.hp, h.maxHp, h.gold, h.deck.length, h.gems.length, h.magpie || 0, h.paper || 0, h.portrait || 0]), g:S.gallery || 0})"
async def one(p, t):
    bi, first, second, rest = E[t]; er = []
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--num-raster-threads=1', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width':1280, 'height':720})
    pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
    async def idle():
        await pg.wait_for_timeout(600)
        for i in range(200):
            if not await pg.evaluate("busy() || Q.length"): break
            await pg.wait_for_timeout(100)
    async def d(a): await pg.evaluate("a => dispatch(a)", a); await idle()
    await pg.add_init_script("try{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})) }catch(e){}")
    await pg.goto('file://' + os.environ['GAME'], timeout=90000); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=20")
    await d({'t':'start', 'seed':21, 'roles':{'knight':'host', 'mage':'host'}, 'party':['knight', 'mage'], 'specs':{'knight':'templar', 'mage':'elemental'}, 'mode':'solo'})
    await d({'t':'formation', 'h':'knight', 'order':['knight', 'mage']}); await d({'t':'fready', 'h':'knight'})
    for i in range(12):
        if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
        await d({'t':'biomego', 'h':'knight'})
    await pg.evaluate("""([b, t]) => { S.phase = 'map'; S.enemies = []; S.biome = b; S.biomeIdx = 1; S.biomesSeen = ['forest', b]; S.room = 14; S.mapVote = {}; S.mapOpts = ['event']; S.eventsSeen = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x => x !== t);
      heroList().forEach(h => { h.gold = 200; while(h.deck.length < 15) h.deck.push(newCard(h.deck[h.deck.length % 3].key)); h.gems = [evGem(2), evGem(3)]; }); heroList()[0].paper = {left:2}; C3SV.snapRoom = null; dispatch({t:'room', type:'event', h:'knight'}); }""", [bi, t]); await idle()
    await d({'t':'ev', 'op':'pick', 'h':'knight', 'v':first})
    if first == 'gem': await d({'t':'ev', 'op':'ev01', 'h':'knight', 'gem':await pg.evaluate("heroList().find(h => h.id === 'knight').gems[1].id")})
    if t == 'derby': await d({'t':'ev', 'op':'dby', 'h':'knight', 'k':'ruby'})
    await d({'t':'ev', 'op':'pick', 'h':'mage', 'v':second}); await pg.evaluate("c3SaveNow()")
    for i in range(50):
        if await pg.evaluate("!!localStorage.getItem(c3SlotKey())"): break
        await pg.wait_for_timeout(200); await pg.evaluate("c3SaveNow()")
    else: print('FEHLER', t, 'kein Spielstand', await pg.evaluate("[S.phase, S.runActive, qRunning, Q.length, !!NET.runStart, C3SV.over, C3SV.resuming]")); return
    a = await pg.evaluate(ST)
    # Chrome verliert bei file:// beim Neuladen manchmal den ganzen localStorage (auch Einstellungen, 01.01.2027 mit Protokoll geprueft: das Spiel loescht nichts). Deshalb den Stand vor dem Spielstart zuruecklegen, falls er fehlt.
    snap = await pg.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage[k]])))")
    await pg.add_init_script("(d => { try { if(!localStorage.getItem('abyssSlot1')) for(const k in d) localStorage.setItem(k, d[k]); } catch(e){} })(" + snap + ")")
    await pg.reload(timeout=90000); await pg.wait_for_timeout(1800);
    if not await pg.evaluate("!!document.querySelector('#tiCont')"): print('FEHLER', t, 'kein Continue', await pg.evaluate("[Object.keys(localStorage).join(), typeof ALOG, JSON.stringify(ALOG.all.slice(-3)).match(/[^\"]*(save|slot|storage)[^\"]*/g), document.querySelector('#title,.title') && document.querySelector('#title,.title').className]")); await pg.screenshot(path=f'/tmp/eva/nosave_{t}.png', timeout=60000); return
    await pg.click('#tiCont', timeout=60000); await pg.wait_for_timeout(400); await pg.click('.c3slot[data-n="1"]', timeout=60000)
    for i in range(400):
        if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
        await pg.wait_for_timeout(100)
    await idle(); z = await pg.evaluate(ST); ok = a == z and t in a
    print('OK    ' if ok else 'FEHLER', t, 'nach dem Laden gleich', '' if ok else f'\n  vor  {a}\n  nach {z}')
    await pg.screenshot(path=f'/tmp/eva/save_{t}.png', timeout=60000)
    c = await pg.evaluate("(() => { const h = heroList().find(h => h.id === 'mage'), q = S.event.pend.mage[0]; return q.ids ? q.ids[0] : h.deck[0].id; })()"); await d({'t':'ev', 'op':'dby' if t == 'derby' else 'ev01', 'h':'mage', 'card':c})
    if t == 'derby': await d({'t':'ev', 'op':'dby', 'h':'mage', 'k':'jade'}); await pg.wait_for_timeout(6000)
    await pg.wait_for_timeout(1500); await idle()
    f = await pg.evaluate("[S.phase, heroList().find(h => h.id === 'mage').deck.length]"); print('OK    ' if f == ['map', 14] and not er else 'FEHLER', t, 'Event endet, Karte entfernt', f, er[:3]); await b.close()
async def main():
    async with async_playwright() as p:
        for t in sys.argv[1:] or list(E): await one(p, t)
asyncio.run(main())
