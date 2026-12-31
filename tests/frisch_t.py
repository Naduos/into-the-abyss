#!/usr/bin/env python3
# Neuladen fuer frischen Speicher (ev2/c30/frisch.js): Solo-Run geht nach dem Neuladen auf der Wegwahl unveraendert weiter; nach dem Run landet man im Hauptmenue bzw. in der Heldenwahl.
# Aufruf: GAME=<html> python3 tests/frisch_t.py [erste-gruppe] [raeume]     prueft jeden Raum (FR_TEST.immer), Spielstand vorher und nachher Feld fuer Feld
import asyncio, os, sys, re, json
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); G = os.environ.get('GAME', '/home/claude/src/game.html'); K = int(sys.argv[1]) if len(sys.argv) > 1 else 0; RM = int(sys.argv[2]) if len(sys.argv) > 2 else 12
LK = re.search(r'JS = r"""(.*?)"""', open(os.path.join(H, '..', 'tools/leck/lauf.py')).read(), re.S).group(1).replace('SPECS[i][0].id', '(LK.specs && LK.specs[i] || SPECS[i][0].id)')
SEED = "localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}));"
VOR = SEED + "window.FR_TEST = {ab:0, abRun:0, immer:true}; setInterval(() => document.querySelectorAll('#tipLayer .tipBub').forEach(e => e.remove()), 25);"   # offene Tipps verhindern das Neuladen
# Zustand als Text: Schnappschuss von S und Zufallszahl, dazu was auf dem Schirm steht. Vor dem Neuladen im sessionStorage abgelegt
STAND = r"""window.__stand = () => { const t = c3SnapTake(), f = {}; const o = t.S.$o; for(const k in o) f[k] = JSON.stringify(o[k]); return {hash:t.hash, raum:S.room, phase:S.phase, x:JSON.stringify(t.x), felder:f, schirm:[...document.querySelectorAll('#roomScreen.show button, #roomScreen.show .mp-opt, #roomScreen.show h1')].map(e => e.textContent.trim().slice(0, 60)).join('|'), spieler:document.querySelectorAll('#playerSide .unit').length, zahlen:document.getElementById('hud') ? document.getElementById('hud').innerText.replace(/\s+/g, ' ').slice(0, 200) : ''}; };
 window.__vorher = () => { const n = crMarkClean; crMarkClean = function(){ try { sessionStorage.setItem('t_vor', JSON.stringify(__stand())); sessionStorage.setItem('t_n', 1 + (+sessionStorage.getItem('t_n') || 0)); } catch(e){ sessionStorage.setItem('t_vor', JSON.stringify({fehler:String(e)})); } return n.apply(this, arguments); }; };"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--js-flags=--expose-gc', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width':1280, 'height':720}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200]))
    await pg.add_init_script(VOR); await pg.goto('file://' + os.path.abspath(G)); await pg.wait_for_timeout(1500); bot = open(os.path.join(H, '..', 'tools/sim_bot.js')).read(); geladen = [0]; pg.on('load', lambda *_: geladen.__setitem__(0, geladen[0] + 1))
    async def werkzeug():
      await pg.evaluate("(q) => { for(const s of q) (0, eval)(s); __vorher(); }", [bot, LK, STAND])
    await werkzeug()
    await pg.evaluate("""k => { const alle = Object.keys(HEROES), party = [0, 1, 2, 3].map(i => alle[(k * 4 + i) % alle.length]).filter((x, i, a) => a.indexOf(x) === i); LK.specs = Object.fromEntries(party.map(h => [h, SPECS[h][Math.floor(k * 4 / alle.length) % SPECS[h].length].id])); console.log(1); void LK.run(party, 21 + k); }""", K)
    ok, schlecht, ms, alt = 0, [], [], 0; letzte = -1
    for i in range(4000):
      await pg.wait_for_timeout(120)
      try:
        if await pg.evaluate("!!(window.FRISCH && FRISCH.fertig && !window.__gesehen && (window.__gesehen = 1))"):
          await pg.evaluate("FRISCH.fertig"); await pg.evaluate("(q) => { (0, eval)(q); }", STAND)
          r = await pg.evaluate("""() => { const v = JSON.parse(sessionStorage.getItem('t_vor') || '{}'), n = __stand(), d = []; if(v.fehler) return {d:[v.fehler]}; for(const k of ['hash', 'raum', 'phase', 'x', 'schirm', 'spieler', 'zahlen']) if(JSON.stringify(v[k]) !== JSON.stringify(n[k])) d.push(k + ': ' + String(JSON.stringify(v[k])).slice(0, 160) + ' -> ' + String(JSON.stringify(n[k])).slice(0, 160)); const norm = s => String(s).replace(/"\\$[ir]":\\d+/g, '"$":0'); for(const k of new Set([...Object.keys(v.felder), ...Object.keys(n.felder)])) if(norm(v.felder[k]) !== norm(n.felder[k])) d.push('S.' + k + ': ' + String(v.felder[k]).slice(0, 110) + ' -> ' + String(n.felder[k]).slice(0, 110)); return {d, raum:n.raum, ms:FRISCH.ms, decke:!!document.querySelector('html.frisch'), log:FRISCH.log.slice(-2)}; }""")
          ms.append(r.get('ms')); (schlecht.append((r.get('raum'), r['d'], r.get('log'))) if r['d'] or r.get('decke') else None); ok += not r['d']
          await werkzeug(); await pg.evaluate("void (async () => { LK.weiter = 1; await LK.run([], 0); })()"); continue
        s = await pg.evaluate("[S.room, S.phase, S.runActive]")
      except Exception as e:
        if any(q in str(e) for q in ('context was destroyed', 'navigat', 'is not defined', 'before initialization')): continue
        raise
      if s[0] is None: continue
      if s[0] >= RM or not s[2] and s[0]: break
    print('Gruppe', K, 'neu geladen', len(ms), 'gleich', ok, 'Dauer ms', ms, 'Endstand', s, 'Fehler', err[:4])
    print('  Protokoll', await pg.evaluate("JSON.stringify({log:FRISCH.log.slice(-6), an:FRISCH.an, immer:FRISCH.immer, laeuft:FRISCH.laeuft, raum:FRISCH.raum, mode:S.mode, g:!!NET.g, snapRoom:C3SV.snapRoom, miss:FRISCH.miss})"))
    for x in schlecht[:6]: print('  ABWEICHUNG Raum', x[0], x[2]); [print('     ', d[:330]) for d in x[1][:12]]
    print('ERGEBNIS', 'alles ok' if ok and not schlecht and not err else 'FEHLER'); await b.close()
asyncio.run(main())
