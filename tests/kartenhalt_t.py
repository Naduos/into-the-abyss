"""26.12.: Jede veraenderte Karte bleibt ca. 5 s stehen und ist mit einem Klick weg: Anomaly, Forge, Event-Upgrade, Event-Foil, Lagerfeuer.
Aufruf: GAME=/tmp/x/g.html [OUT=ordner] python3 tests/kartenhalt_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); OUT = os.environ.get('OUT'); bad = []
EV = "t => { S.phase = 'event'; S.room = (S.room || 0) + 1; S.event = {type:t, upgrades:0, tries:0, stage:'roll', mods:[]}; showEvent(); }"
HOLD = "() => { window.__w = 0; const t0 = performance.now(); let da = 0; const f = () => { const d = !!document.querySelector('.gx-hold'); if(d && !da) da = performance.now(); if(da && !d){ window.__w = performance.now() - da; return; } if(performance.now() - t0 < 12000) requestAnimationFrame(f); }; f(); }"
C = "S.heroes.knight.deck.find(canUpgrade)"
ACT = {
 'anomaly': "() => { S.event && 0; const c = S.heroes.knight.deck[0], o = {...c}, n = {...S.heroes.knight.deck.find(x => x.key !== c.key)}; anomalyFx(o, n); }",
 'forge': "() => { const c = %s, o = makeCard(c); c.upgraded = true; gxUpgradeFx(o, () => makeCard(c)); }" % C,
 'event_up': "() => { const s = GXS(); %s.upgraded = true; GXE(s, {}); S.event = null; S.phase = 'map'; }" % C,   # Event schliesst direkt nach der Wahl
 'event_foil': "() => { const s = GXS(); S.heroes.knight.deck.find(c => !c.foil).foil = true; GXE(s, {}); }",
 'event_2up': "() => { const s = GXS(); %s.upgraded = true; %s.upgraded = true; GXE(s, {}); }" % (C, C),
 'camp': "() => { const c = %s, o = makeCard(c); c.upgraded = true; S.event = null; S.phase = 'post'; S.post = {}; gxUpgradeFx(o, () => makeCard(c)); }" % C,
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        async def one(n):
            pg = await b.new_page(viewport={'width':1280, 'height':720}); pg.on('pageerror', lambda e: bad.append(n + ' ' + str(e)[:200]))
            await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))")
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(3000)
            await pg.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host'}, party:['knight'], mode:'solo', specs:{knight:'gladiator'}})"); await pg.wait_for_timeout(3500)
            await pg.evaluate("() => { document.querySelectorAll('#biomeIntro').forEach(e => e.remove()); hideOverlay(); }")
            for klick in (False, True):
                if klick: await pg.wait_for_timeout(1500)
                await pg.evaluate(EV, 'anomaly' if n == 'anomaly' else 'forge'); await pg.wait_for_timeout(700)
                await pg.evaluate(HOLD); await pg.evaluate(ACT[n]); await pg.wait_for_timeout(3300)
                if OUT and not klick: await pg.screenshot(path=f'{OUT}/halt_{n}.png')
                if n != 'camp' and await pg.evaluate("[...document.querySelectorAll('.evofx .card')].filter(c => getComputedStyle(c).visibility !== 'hidden').length") != (2 if n == 'event_2up' else 1): bad.append(n + ': alte Karte liegt noch unter der neuen')
                if klick: await pg.mouse.click(200, 600)
                try: await pg.wait_for_function('window.__w > 0', timeout=9000)
                except Exception: bad.append(f'{n}: Halt endet nicht oder fehlt (klick={klick})'); continue
                w = await pg.evaluate('window.__w'); ok = (3000 < w < 4600) if klick else (4900 < w < 9000)
                await pg.wait_for_timeout(1700); rest = await pg.evaluate("document.querySelectorAll('.gx-hold, body > .gxl').length")
                print(n, 'klick' if klick else 'ohne', round(w), 'Rest', rest)
                if not ok or rest: bad.append(f'{n} klick={klick}: {w:.0f} ms, Rest {rest}')
            await pg.close()
        L = list(ACT); await asyncio.gather(*map(one, L[:3])); await asyncio.gather(*map(one, L[3:])); await b.close()
    print('\n'.join('FAIL ' + x for x in bad) or 'kartenhalt ok'); sys.exit(bool(bad))
asyncio.run(main())
