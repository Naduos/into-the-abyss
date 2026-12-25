"""Bilder je Sekunde auf dem Schirm an allen Orten (Ruhe).  GAME=x.html python3 tests/fluessig_orte_t.py [ort ...]     Orte wie in takt_alle_t.py. Soll: ueberall mindestens 30, bei auffaelliger Bewegung rund 60"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); W = sys.argv[1:]; sys.argv = sys.argv[:1]
import takt_alle_t as T, fluessig_t as F
from playwright.async_api import async_playwright
async def eins(p, o, sem):
    async with sem:
        b, pg, err = await T.auf(p, T.GAME, o); c = await pg.context.new_cdp_session(pg); r = await F.spur(c, pg, 3000); await b.close(); print(f'{"ok  " if r[0] >= 30 else "ZU WENIG"} {o:16s} Bilder/s {r[0]:3d}  laengste Luecke {r[1]} ms  Luecken>40ms {r[2]}  {err or ""}', flush=True); return r[0] >= 30
async def main():
    async with async_playwright() as p:
        sem = asyncio.Semaphore(3); R = await asyncio.gather(*[eins(p, o, sem) for o in (W or T.ALLE)]); print('ok' if all(R) else 'FEHLER')
asyncio.run(main())
