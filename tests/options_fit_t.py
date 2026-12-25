# Optionen-Fenster: Zurueck-Knopf und Diagnose-Link liegen im Rahmen/Bildschirm (1280x720, 1366x768, 1920x1080), Titel und Pausenmenue.
import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests')
from ach_lib import *
Q = """(()=>{ const m=document.querySelector('#menu .mpanel').getBoundingClientRect(), bk=document.getElementById('mBack').getBoundingClientRect(), lg=document.getElementById('optLog').getBoundingClientRect(), vh=innerHeight, f=document.querySelector('#stage')?document.querySelector('#stage').getBoundingClientRect():{bottom:vh};
  return {back_in_panel: bk.bottom <= m.bottom + 12, log_in_panel: lg.bottom <= m.bottom + 1, back_on_screen: bk.bottom <= Math.min(vh, f.bottom) + 1}; })()"""
async def main():
    bad = 0
    for size in [(1280,720),(1366,768),(1920,1080)]:
        p, b, pg, e = await launch(size=size)
        await pg.evaluate("tipsSet('tutAsked',true)")
        await pg.evaluate("document.getElementById('tiOpts').click()"); await pg.wait_for_timeout(900)
        r = await pg.evaluate(Q); ok = all(r.values()); bad += (not ok); print('Titel', size, r, 'OK' if ok else 'FEHLER')
        await pg.evaluate("TT.boot(['knight','mage'])"); await pg.evaluate("openMenu(); document.getElementById('mOptions').click()"); await pg.wait_for_timeout(900)
        r = await pg.evaluate(Q); ok = all(r.values()); bad += (not ok); print('Pause', size, r, 'OK' if ok else 'FEHLER')
        await b.close(); await p.stop()
    sys.exit(1 if bad else 0)
asyncio.run(main())
