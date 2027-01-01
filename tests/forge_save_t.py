#!/usr/bin/env python3
"""Schmiede: aufwerten, bis der Schmied kommt; mitten in der Tuerszene speichern, neu laden, Continue -> der Kampf startet von selbst. Misst nebenbei die Bilder waehrend der Szene.
usage: GAME=/tmp/x.html python3 tests/forge_save_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
async def one(p, t):
    bi = 'forest'; er = []
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--num-raster-threads=1', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width':1280, 'height':720})
    pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
    async def idle():
        await pg.wait_for_timeout(600)
        for i in range(200):
            if not await pg.evaluate("busy() || Q.length"): break
            await pg.wait_for_timeout(100)
    async def d(a): await pg.evaluate("a => dispatch(a)", a); await idle()
    await pg.add_init_script("try{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})) }catch(e){}")
    await pg.goto('file://' + os.environ['GAME'], timeout=90000); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=1")
    await d({'t':'start', 'seed':21, 'roles':{'knight':'host', 'mage':'host'}, 'party':['knight', 'mage'], 'specs':{'knight':'templar', 'mage':'elemental'}, 'mode':'solo'})
    await d({'t':'formation', 'h':'knight', 'order':['knight', 'mage']}); await d({'t':'fready', 'h':'knight'})
    for i in range(12):
        if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
        await d({'t':'biomego', 'h':'knight'})
    await pg.evaluate("""([b, t]) => { S.phase = 'map'; S.enemies = []; S.biome = b; S.biomeIdx = 1; S.biomesSeen = ['forest', b]; S.room = 14; S.mapVote = {}; S.mapOpts = ['event']; S.eventsSeen = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x => x !== t);
      heroList().forEach(h => { h.gold = 200; while(h.deck.length < 15) h.deck.push(newCard(h.deck[h.deck.length % 3].key)); h.gems = [evGem(2), evGem(3)]; }); heroList()[0].paper = {left:2}; C3SV.snapRoom = null; dispatch({t:'room', type:'event', h:'knight'}); }""", [bi, t]); await idle()
    for i in range(5):
        f = await pg.evaluate("""async () => { const h = S.party[0], L = S.heroes[h].deck.filter(canUpgrade), f = []; let on = 1, l = performance.now(); const t = x => { f.push(x - l); l = x; on && requestAnimationFrame(t); }; requestAnimationFrame(t);
          dispatch({t:'ev', op:'forge', h, card:L[0].id}); await new Promise(r => setTimeout(r, 2600)); const sm = S.event && S.event.smith; const sv = []; if(sm) for(let i = 0; i < 30; i++){ c3SaveNow(); sv.push(+!!localStorage.getItem(c3SlotKey())); if(sv[i] || !S.event) break; await new Promise(r => setTimeout(r, 100)); } on = 0; f.splice(0, 2); return {n:f.length, ue20:f.filter(x => x > 20).length, ue34:f.filter(x => x > 34).length, max:Math.round(Math.max(...f)), smith:sm || 0, save:sv.join(''), noch:S.event && S.event.smith, ph:S.phase}; }""")
        print('Aufwertung', i + 1, f)
        if f['smith']: break
        await pg.wait_for_timeout(2600)
    await pg.wait_for_timeout(300); await pg.reload(timeout=90000); await pg.wait_for_timeout(2500); await pg.click('#tiCont', timeout=20000); await pg.wait_for_timeout(500); await pg.click('.c3slot[data-n="1"]', timeout=20000)
    s = []
    for i in range(25):
        await pg.wait_for_timeout(700); s = await pg.evaluate("[S.phase, S.event && S.event.smith, (S.enemies || []).map(e => e.name).join(), !!document.querySelector('#forgeReveal,.fgr')]")
        if s[2]: break
    print('OK    ' if 'Blacksmith' in s[2] and not er else 'FEHLER', 'nach dem Laden Kampf', s, er[:3]); await b.close()
async def main():
    async with async_playwright() as p: await one(p, 'forge')
asyncio.run(main())
