#!/usr/bin/env python3
"""Character Skins im Koop: Host + 2 Gaeste waehlen Skins. Erwartet: Lobby-Vorschau zeigt je Held den Skin seines Spielers, links die eigene Auswahl, im Run auf allen Rechnern dieselben Figuren, STATE_HASH gleich,
Spielstand behaelt die Skins, danach im Menue wieder die eigene Auswahl.  Alle Skins sind gesperrt, der Test schaltet seine frei.
GAME=/tmp/x/g.html python3 tests/skins_coop_t.py"""
import asyncio, json, os, sys
sys.argv = [sys.argv[0]]
from playwright.async_api import async_playwright
import importlib.util, re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cosm_coop_t.py'), encoding='utf-8').read(); INIT = re.search(r'INIT = """([\s\S]*?)"""', src).group(1)
GAME = os.environ['GAME']; OUT = os.environ.get('OUT', '/home/claude/dev/bilder/skinmenue/'); os.makedirs(OUT, exist_ok=True)
SK = {'host':{'templar':'s3', 'acolyte':'s1'}, 'g1':{'celestial':'s1'}, 'g2':{'deadeye':'s3', 'templar':'s1'}}
TEAM = [('host', 'knight', 'templar'), ('g1', 'mage', 'celestial'), ('g2', 'ranger', 'deadeye')]; fails = []
def ok(c, t): print(('ok   ' if c else 'FAIL ') + t); c or fails.append(t)
FP = "h => { const t = document.createElement('div'); t.innerHTML = h; return t.querySelectorAll('*').length + ':' + [...t.querySelectorAll('path')].slice(0, 400).map(p => (p.getAttribute('d') || '').length).reduce((a, b) => (a * 31 + b) % 1000003, 7); }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pages = {}; errs = []
        async def mk(name):
            pg = await (await b.new_context(viewport={'width':1280, 'height':720})).new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate('m=>window.__recv(m)', json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}'; localStorage.setItem('dc-tips', JSON.stringify({{v:1,seen:[],intro:[],tutAsked:true,tutDone:true}}));")
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
            await pg.evaluate("([n, sk]) => { OPT.name = n; OPT.speed = 25; window.muFreeOwn = () => []; window.__frei = (sp, id) => { const s = skinDef(sp, id); skinKeyAdd(sp + '_' + id); if(s && s.unlock && s.unlock.ach) achLoad().got[s.unlock.ach] = Date.now(); }; for(const s in sk) __frei(s, sk[s]); for(const s in sk) if(!skinSet(s, sk[s])) throw new Error('nicht waehlbar ' + s); }", [name, SK[name]]); pages[name] = pg
        await asyncio.gather(*[mk(n) for n in ('host', 'g1', 'g2')]); H = pages['host']
        await H.evaluate('hostGame()'); await H.wait_for_timeout(700); code = await H.evaluate('NET.code')
        for g in ('g1', 'g2'): await pages[g].evaluate('c => joinGame(c)', code); await pages[g].wait_for_timeout(900)
        for n, hid, sp in TEAM: await pages[n].evaluate("([h, s]) => { HSEL.view = [h, s]; HSEL.ctx.onPick(h, s); }", [hid, sp]); await pages[n].wait_for_timeout(700)
        await H.wait_for_timeout(2500)
        for n, pg in pages.items():
            await pg.screenshot(path=f'{OUT}koop_lobby_{n}.png')
            r = await pg.evaluate("""fp0 => { const fp = eval(fp0), f = e => e ? fp(e.innerHTML) : '', o = {}; for(const s of document.querySelectorAll('.hs-slot[data-view]')) o[s.dataset.view.split(':')[1]] = f(s.querySelector('.hs-art')); const m = {}; document.querySelectorAll('.hs-mini').forEach(x => { m[x.dataset.spec] = f(x.querySelector('.hs-art')); });
              const w = (s, i) => fp(skinSvg(s, i)); return {slot:o, mini:m, soll:{templar:w('templar', 's3'), celestial:w('celestial', 's1'), deadeye:w('deadeye', 's3')}, eigen:Object.fromEntries(['templar', 'celestial', 'deadeye', 'acolyte'].map(s => [s, w(s, skinSel(s))]))}; }""", FP)
            ok(r['slot'] == r['soll'], f'{n}: Team-Vorschau zeigt die Skins der Spieler'); ok(all(r['mini'][s] == v for s, v in r['eigen'].items()), f'{n}: Auswahl links zeigt die eigenen Skins')
        for n in ('g1', 'g2', 'host'): await pages[n].evaluate('HSEL.ctx.onGo()'); await pages[n].wait_for_timeout(500)
        await H.wait_for_timeout(2500); want = {'knight':'s3', 'mage':'s1', 'ranger':'s3'}
        for n, pg in pages.items(): r = await pg.evaluate('[S.runActive, S.skins, SKX.cur.templar, SKX.cur.celestial, SKX.cur.deadeye]'); ok(r == [True, want, 's3', 's1', 's3'], f'{n}: Run mit richtigen Skins {r}')
        STEP = re.search(r'STEP = """([\s\S]*?)"""', src).group(1)
        for _ in range(70):
            for pg in pages.values(): await pg.evaluate(STEP)
            await H.wait_for_timeout(120)
            if await H.evaluate("S.phase==='hero' && S.round>=2"): break
        for _ in range(60):   # erst vergleichen, wenn alle in derselben Runde stehen und nichts mehr laeuft
            if len({json.dumps(await pg.evaluate('[S.phase, S.round, busy()]')) for pg in pages.values()}) == 1 and await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.wait_for_timeout(300)
        await H.wait_for_timeout(600); hs = [await pg.evaluate('[stateHash(), S.phase, S.round]') for pg in pages.values()]; ok(len({json.dumps(x) for x in hs}) == 1, f'Spielstand ueberall gleich {hs[0]}')
        fig = [await pg.evaluate("fp0 => { const fp = eval(fp0); return heroList().map(h => { const s = HRH.svg(h); return [h.spec, s && s.dataset.hr, s && fp(HR_ART[s.dataset.hr])]; }); }", FP) for pg in pages.values()]; ok(fig[0] == fig[1] == fig[2] and all(x[1] for x in fig[0]), f'Figuren ueberall gleich {fig[0]}')
        await asyncio.gather(*[pg.screenshot(path=f'{OUT}koop_kampf_{n}.png') for n, pg in pages.items()])
        for n, pg in pages.items(): await pg.evaluate('recapShow(true, true)')
        await H.wait_for_timeout(1500); await H.screenshot(path=OUT + 'koop_ergebnis.png')
        rc = [await pg.evaluate("fp0 => { const fp = eval(fp0); return [...document.querySelectorAll('.rc-hero .rc-av')].map(x => x.querySelector('svg') ? x.querySelectorAll('svg path').length : 0); }", FP) for pg in pages.values()]; ok(rc[0] == rc[1] == rc[2] and len(rc[0]) == 3, f'Ergebnisbildschirm ueberall gleich {rc[0]}')
        ok(await pages['g2'].evaluate("(() => { S.runActive = false; skinOwn(); return SKX.cur.templar + SKX.cur.deadeye + (SKX.cur.celestial || '-'); })()") == 's1s3-', 'g2: danach wieder eigene Auswahl')
        ok(not errs, 'keine Fehler ' + '; '.join(errs[:4])); await b.close(); print('skins_coop', 'ok' if not fails else f'{len(fails)} FEHLER')
asyncio.run(main())
