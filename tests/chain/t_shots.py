import asyncio, json
from cwlib import *
from cwj import HELP
KEYS = [e['key'] for e in json.load(open('/tmp/chainweaver/kern.json')) if e['group'] not in ('passive', 'action', 'basic', 'gift')]
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p, vw=1920, vh=1080); await pg.evaluate(HELP)
        for part, ks in enumerate([KEYS[:22], KEYS[22:]]):
            await pg.evaluate("""(ks) => { document.getElementById('cwShot')?.remove(); const w = document.createElement('div'); w.id = 'cwShot'; w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#14101c;display:flex;flex-wrap:wrap;gap:6px;padding:8px;overflow:hidden';
              for(const k of ks){ const c = {...newCard(k), foil:false}; const d = document.createElement('div'); d.style.cssText = 'width:162px;height:250px;position:relative'; const el = makeCard(c); el.style.cssText = 'position:absolute;left:0;top:0;transform:scale(1.15);transform-origin:0 0;margin:0'; d.appendChild(el); w.appendChild(d); } document.body.appendChild(w); }""", ks)
            await pg.wait_for_timeout(600); await pg.screenshot(path=f'/tmp/chainweaver/ingame_cards_{part+1}.png')
        # Foil + Upgrade Beispiele
        await pg.evaluate("""() => { document.getElementById('cwShot')?.remove(); const w = document.createElement('div'); w.id = 'cwShot'; w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#14101c;display:flex;flex-wrap:wrap;gap:6px;padding:8px';
          for(const k of ['cw_tetherlash', 'cw_overflowinggrace', 'cw_perfectunion']) for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]){ const c = {...newCard(k), ...v}; const d = document.createElement('div'); d.style.cssText = 'width:162px;height:250px;position:relative'; const el = makeCard(c); el.style.cssText = 'position:absolute;left:0;top:0;transform:scale(1.15);transform-origin:0 0;margin:0'; d.appendChild(el); w.appendChild(d); } document.body.appendChild(w); }""")
        await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/chainweaver/ingame_variants.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
