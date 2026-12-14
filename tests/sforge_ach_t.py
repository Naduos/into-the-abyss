"""Soulforger-Achievements. GAME_URL=file:///tmp/x/g.html python3 tests/sforge_ach_t.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = await pg.evaluate("""() => { const d = ACH_DEFS.filter(x => /soulforger/.test(x.id)).map(x => x.id + ':' + !!ACH_ICONS[x.id]);
          const before = [achGot('sp_soulforger_1'), achGot('sp_soulforger_2')];
          sfAchCount('block', 60); const mid = achGot('sp_soulforger_1'); sfAchCount('block', 40); sfAchCount('gifts', 19); const m2 = achGot('sp_soulforger_2'); sfAchCount('gifts', 1);
          return {d, before, mid, m2, after:[achGot('sp_soulforger_1'), achGot('sp_soulforger_2')], off:achOff()}; }""")
        print(json.dumps(R), errs[:3]); await b.close()
asyncio.run(main())
