"""20.12.: Ommathra-Echo-Vorschau ohne Anzeige-Aufrufe in PREVIEW (ommathra_echo.js, OM_UIFULL) – Ergebnisse muessen gleich bleiben.
Je Kartenspiel in der Echo-Phase: OMECHO.measure(e) fuer jedes Echo mit altem Weg (OM_UIFULL) und neuem vergleichen; dazu updateUnit-Aufrufe je Messung.
usage: GAME=/tmp/x/g.html python3 tests/om_uiskip_t.py"""
import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'perf4h.py')).read().replace('asyncio.run(main())', '')
g = {'__name__': 'pf'}; sys.argv = sys.argv[:1]; exec(src, g)
from playwright.async_api import async_playwright
CMP = """(async()=>{ const o = {}; let n = 0; const _u = updateUnit; updateUnit = function(){ n++; return _u.apply(this, arguments); };
  try { for(const full of [true, false]){ window.OM_UIFULL = full; n = 0; const r = [];
    for(const e of OMECHO.echoes()) if(e.intent && e.intent.omEcho && !e.intentDone){ const m = await OMECHO.measure(e); r.push(m && JSON.stringify(m)); }
    o[full ? 'alt' : 'neu'] = {r, n}; } } finally { updateUnit = _u; window.OM_UIFULL = false; }
  return {same: JSON.stringify(o.alt.r) === JSON.stringify(o.neu.r), nAlt: o.alt.n, nNeu: o.neu.n, k: o.neu.r.length}; })()"""
async def main():
    async with async_playwright() as p:
        same = 0; diff = 0; nA = nN = 0; errs = []
        for sc in ['ommathra2']:
            b, pg, errs = await g['boot'](p, sc)
            for i in range(14):
                if await pg.evaluate("S.phase") != 'hero': await g['wait_hero'](pg)
                if await pg.evaluate("S.phase") != 'hero': break
                r = await pg.evaluate(CMP); same += r['same']; diff += not r['same']; nA += r['nAlt']; nN += r['nNeu']
                a = await pg.evaluate(g['PICK'])
                if not a: break
                if 'end' in a: await pg.evaluate("dispatch({t:'end', h:'%s'})" % a['end']); await pg.wait_for_timeout(300); await g['wait_hero'](pg); continue
                a.pop('key'); await pg.evaluate("a=>dispatch(a)", a); await pg.wait_for_timeout(100); await g['idle'](pg)
            await b.close()
        print('Messungen gleich:', same, 'abweichend:', diff, '| updateUnit-Aufrufe alt', nA, 'neu', nN, '| Seitenfehler', errs[:2])
        print('OK' if same and not diff and not errs else 'FAIL')
asyncio.run(main())
