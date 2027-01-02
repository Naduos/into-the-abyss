#!/usr/bin/env python3
"""Austausch der fuenf Soulforger-Skins (02.01.2027): alte Auswahl und alte Schalter werden genau einmal auf den neuen Skin desselben Platzes umgestellt.
GAME=/tmp/x/S.html python3 tests/skins_tausch_t.py [bild.png]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; BILD = sys.argv[1] if len(sys.argv) > 1 else ''
TAUSCH = {'s8':'s12', 's3':'s10', 's2':'s11', 's9':'s14', 's10':'s15'}
async def main():
  bad = []
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND'])
    async def auf(pg):
      await pg.goto('file://' + GAME); await pg.wait_for_function("typeof skinSel === 'function' && typeof metaLoad === 'function' && typeof HATK === 'object'"); await pg.wait_for_timeout(1500)
    for alt, neu in list(TAUSCH.items()) + [('', '')]:
      c = await b.new_context(viewport={'width':1280, 'height':720}); pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
      await auf(pg); ach = {'s8':'nmw_soulforger', 's3':'nmh_soulforger'}.get(alt)
      # Spielstand wie vor dem Austausch
      await pg.evaluate("""([alt, ach]) => { const d = metaLoad(); delete d.skSwap; d.skins = alt ? {soulforger:alt, templar:'s2'} : {}; d.keys = ['templar_s2', ...(alt && !ach ? ['soulforger_' + alt] : [])]; if(ach){ const a = achLoad(); a.got[ach] = Date.now(); achSave(); } metaFlush(); }""", [alt, ach])
      await pg.wait_for_timeout(500)
      for runde in (1, 2):   # zweiter Start: nicht noch einmal tauschen (s3 -> s10 -> s15)
        await auf(pg); r = await pg.evaluate("({sel:skinSel('soulforger'), t:skinSel('templar'), keys:metaLoad().keys, sw:metaLoad().skSwap, name:(skinDef('soulforger', skinSel('soulforger')) || {}).name, liste:skinsOf('soulforger').map(x => x.name)})")
        print(alt or '-', '->', runde, json.dumps(r))
        if r['sel'] != neu: bad.append(f'{alt}: {r["sel"]} statt {neu} (Start {runde})')
        if alt and r['t'] != 's2': bad.append(f'{alt}: Thornwarden-Skin weg')
        if r['sw'] != 1 or len(r['liste']) != 6: bad.append(f'{alt}: Liste {r["liste"]}')
        await pg.wait_for_timeout(500)
      bad += errs; await c.close()
    await b.close()
  print('skins_tausch', 'ok' if not bad else 'FEHLER', *bad, sep='\n  '); sys.exit(bool(bad))
asyncio.run(main())
