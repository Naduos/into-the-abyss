#!/usr/bin/env python3
"""Baut das Artefakt "Abyss Gift Codes" mit der aktuellen Liste der DLC-Skins aus dem Spiel. usage: python3 tools/codes_artefakt/bau.py <spiel.html> <ziel.html>
Danach die Zieldatei in dasselbe Artefakt laden (cloudflare/README.md). Noetig, sobald DLC-Skins dazukommen oder anders heissen."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); await pg.goto('file://' + os.path.abspath(sys.argv[1])); await pg.wait_for_timeout(3000)
    L = await pg.evaluate("()=>skinGroups().flatMap(g=>g.specs).map(h=>({n:h.name,s:skinsOf(h.id).filter(s=>s.unlock&&s.unlock.key&&!s.never).map(s=>[s.unlock.key,s.name])})).filter(h=>h.s.length)"); await b.close()
  assert L and all(h['n'] for h in L), 'Heldennamen fehlen'
  t = open(os.path.dirname(os.path.abspath(__file__)) + '/vorlage.html', encoding='utf8').read().replace('/*DATEN*/', json.dumps(L, ensure_ascii=False).replace('<', '\\u003c')); open(sys.argv[2], 'w', encoding='utf8').write(t); print(len(L), 'Helden', sum(len(h['s']) for h in L), 'Skins:', ', '.join(h['n'] for h in L))
asyncio.run(main())
