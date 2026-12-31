#!/usr/bin/env python3
# Neuladen nach dem Run (ev2/c30/frisch.js): Hauptmenue, Hinweistext, neue Heldenwahl mit gemerkter Gruppe, Koop und Seiten ohne Alter bleiben unberuehrt.
# Aufruf: GAME=<html> python3 tests/frisch_titel_t.py [bildordner]
import asyncio, os, sys
from playwright.async_api import async_playwright
G = os.environ.get('GAME', '/home/claude/src/game.html'); Z = sys.argv[1] if len(sys.argv) > 1 else ''
SEED = "localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}));"
START = """async t => { dispatch({t:'start', seed:t, roles:{knight:'host', mage:'host'}, party:['knight', 'mage'], specs:{knight:'templar', mage:'elemental'}, mode:'solo', difficulty:'normal', diffMods:[], dm:1}); for(let i = 0; i < 100 && !S.runActive; i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 1400)); return S.runActive; }"""
ENDE = "resetRunState(); document.getElementById('playerSide').innerHTML = ''; S.runActive = false; S.mode = 'solo';"
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--js-flags=--expose-gc', '--host-resolver-rules=MAP * ~NOTFOUND']); o = {}
    async def seite(vor):
      pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page(); pg.fehler = []; pg.on('pageerror', lambda e: pg.fehler.append(str(e)[:200])); await pg.add_init_script(SEED + vor); await pg.goto('file://' + os.path.abspath(G)); await pg.wait_for_timeout(1200); await pg.evaluate('window.__alt = 1'); return pg
    async def fertig(pg, name):
      await pg.wait_for_function("!window.__alt && window.FRISCH && FRISCH.fertig && !FRISCH.laeuft", timeout=30000); await pg.wait_for_timeout(700)
      if Z: os.makedirs(Z, exist_ok=True); await pg.screenshot(path=f'{Z}/{name}.png')
      return await pg.evaluate("({titel:!!document.querySelector('#titleScreen.show'), wahl:!!document.querySelector('#heroSelect.show'), text:(document.querySelector('#titleScreen .err') || {}).textContent || '', team:JSON.stringify(HSEL.team), decke:!!document.getElementById('frDecke') || document.documentElement.classList.contains('frisch'), sichtbar:getComputedStyle(document.body).visibility, run:!!S.runActive, ms:FRISCH.ms, alive:JSON.parse(localStorage.getItem(CR.ALIVE_KEY) || '{}').clean})")
    pg = await seite('window.FR_TEST = {ab:0, abRun:1e12};')
    o['startbild bleibt'] = await pg.evaluate("window.__alt === 1 && !!document.querySelector('#titleScreen.show')")
    await pg.evaluate(START, 5); await pg.evaluate(ENDE + "showTitle()"); r = await fertig(pg, 'titel'); print('Titel', r); o['titel'] = r['titel'] and not r['wahl'] and not r['decke'] and r['sichtbar'] == 'visible' and not r['run']
    await pg.evaluate('window.__alt = 1'); await pg.evaluate(START, 6); await pg.evaluate(ENDE + "achToast(ACH_DEFS[3]); showTitle('Test message.')"); r = await fertig(pg, 'hinweis'); await pg.wait_for_timeout(900); o['achievement kommt mit'] = await pg.evaluate("document.querySelector('#achToasts .ach-tst b')?.textContent === ACH_DEFS[3].name"); print('Hinweis', r); o['hinweis'] = r['titel'] and r['text'] == 'Test message.'
    await pg.evaluate('window.__alt = 1'); await pg.evaluate(START, 7); await pg.evaluate("HSEL.team = {knight:'gladiator', singer:'melody'}; HSEL.order = ['singer', 'knight']; restartRun()"); r = await fertig(pg, 'wahl'); print('Wahl', r); o['heldenwahl'] = r['wahl'] and 'gladiator' in r['team'] and not r['decke']
    await pg.evaluate('window.__alt = 1'); await pg.evaluate("showTitle()"); await pg.wait_for_timeout(1500); o['ohne run kein neuladen'] = await pg.evaluate("window.__alt === 1")
    print('Fehler', pg.fehler); o['keine fehler'] = not pg.fehler
    pg = await seite('window.FR_TEST = {ab:6e5, abRun:9e5};'); await pg.evaluate(START, 8); await pg.evaluate(ENDE + "showTitle()"); await pg.wait_for_timeout(1500); o['junge seite bleibt'] = await pg.evaluate("window.__alt === 1 && !!document.querySelector('#titleScreen.show')")
    pg = await seite('window.FR_TEST = {ab:0, abRun:0};'); await pg.evaluate(START, 9); await pg.evaluate(ENDE + "NET.g = {emit(){}, leave(){}}; showTitle()"); await pg.wait_for_timeout(1500); o['koop bleibt'] = await pg.evaluate("window.__alt === 1")
    print(o); print('ERGEBNIS', 'alles ok' if all(o.values()) else 'FEHLER ' + ', '.join(k for k, v in o.items() if not v)); await b.close()
asyncio.run(main())
