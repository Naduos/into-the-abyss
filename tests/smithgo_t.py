"""26.12.: Forge: der Kampf gegen den Schmied startet erst nach der Upgrade-Anzeige, bei Host und Gast zugleich; bis dahin bleibt der Event-Bildschirm stehen. KLICK=1 beendet die Anzeige frueher.
GAME=/tmp/x/g.html [OUT=ordner] python3 tests/smithgo_t.py"""
import os, asyncio, time
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menues_t.py'); exec(open(__file__).read().replace('asyncio.run(main())', ''))
OUT = os.environ.get('OUT', '')
async def runde(S, klick):
    for pg in S.values(): await pg.evaluate("()=>{ document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); hideOverlay(); S.phase='event'; S.room=(S.room||0)+1; S.event={type:'forge',upgrades:5,tries:0,stage:'roll',mods:[]}; _seed=4711; showEvent(); }")
    H = S['host']; await H.wait_for_timeout(900); await H.evaluate("dispatch({t:'ev', op:'forgeview', open:true})"); await H.wait_for_timeout(2200)
    for pg in S.values(): await pg.evaluate("()=>{ window.__z=[]; const t0=performance.now(); clearInterval(window.__zi); window.__zi=setInterval(()=>__z.push([Date.now(), S.phase, document.querySelector('#roomScreen, .anf')&&document.querySelector('.anf')?1:0, document.querySelector('body > .evofx')?1:0, performance.now()<gxEvUntil?1:0]),40); }")
    n0 = await H.evaluate("()=>{ const h=heroList().find(h=>h.deck.some(canUpgrade)), c=h.deck.find(canUpgrade), oe=makeCard(c); dispatch({t:'ev',op:'forge',h:h.id,card:c.id,stat:'up'}); gxUpgradeFx(oe,()=>{ const n=h.deck.find(x=>x.id===c.id); return n&&n.upgraded?makeCard(n):null; }); return 1; }")
    await H.wait_for_timeout(1500)
    if OUT:
        for k, pg in S.items(): await pg.screenshot(path=f'{OUT}/smith_{k}_waehrend.png')
    if klick: await H.mouse.click(640, 340)
    await H.wait_for_timeout(10500 if not klick else 5000); R = {}
    for k, pg in S.items():
        z = await pg.evaluate("()=>{ clearInterval(__zi); return __z; }"); k0 = next((x for x in z if x[1] != 'event'), None); weg = next((x for x in z if not x[2]), None); an = [x[0] for x in z if x[3] or x[4]]
        R[k] = dict(kampf=k0 and k0[0], weg=weg and weg[0], anzeige_ende=an[-1] if an else None, start=z[0][0], gegner=await pg.evaluate("()=>S.enemies.map(e=>e.key||e.name).join()"), hash=await pg.evaluate("stateHash()"), smith=await pg.evaluate("S.event&&S.event.smith"))
        if OUT: await pg.screenshot(path=f'{OUT}/smith_{k}_danach.png')
    return R
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); S = await koop(b)
        for klick in (0, 1):
            R = await runde(S, klick); h, g = R['host'], R[[k for k in R if k != 'host'][0]]; ms = lambda x, t: None if x[t] is None else x[t] - h['start']; print('Klick' if klick else 'ohne Klick', {k: {t: ms(x, t) for t in ('anzeige_ende', 'weg', 'kampf')} | {'gegner': x['gegner']} for k, x in R.items()})
            for k, x in R.items():
                if not x['kampf'] or 'smith' not in (x['gegner'] or ''): bad.append(f'{k}: kein Kampf gegen den Schmied')
                elif x['weg'] < h['anzeige_ende'] - 120 : bad.append(f'{k}: Bildschirm verschwindet vor dem Ende der Anzeige')
            if h['kampf'] and g['kampf'] and abs(h['kampf'] - g['kampf']) > 900: bad.append('nicht gleichzeitig')
            if h['hash'] != g['hash']: bad.append('Stand verschieden')
        bad += [e for pg in S.values() for e in pg.err]; await b.close()
    print('ERGEBNIS', 'alles ok' if not bad else 'FAIL', bad)
asyncio.run(main())
