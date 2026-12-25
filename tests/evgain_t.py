"""Event-Gewinnanzeige (ev2/c30/evgain.js) und Auswahl-Animationen (evoptfx.js).
Aufruf: GAME=/tmp/x/g.html python3 tests/evgain_t.py   (private Kopie, nie src/game.html)
Prueft je Event-Option: Zeiten, keine Seitenfehler, nichts bleibt liegen; dazu Doppelklick, reduzierte Bewegung, Tempo 2, FASTFWD, Zustand unabhaengig von der Anzeige.
Die Uhr ist kuenstlich (page.clock), die Zeiten haengen also nicht von der Rechnerlast ab."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/evgain/g.html')
ONLY = sys.argv[1].split(',') if len(sys.argv) > 1 else None
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
MAX_FX, MAX_BARS = 4600, 2100     # ms: Klick bis letzte Anzeige weg; HP-Leisten allein (26.12.: EVTEMPO .6 statt .92)
MAX_HOLD = 10500                  # veraenderte Karte (Upgrade, Foil, Anomaly) bleibt 5 s stehen
OK, BAD = [], []
def chk(n, c, info=''):
    (OK if c else BAD).append(n)
    if not c: print('FEHLER', n, info, flush=True)
SEL = '.ev2-obj, .ev2-vbtn, .ev2-hbtn, .ar-item'
SET = """([t, bi]) => { S.biome = bi; S.biomeIdx = 2; S.room = 12; S.biomeFor = null; S.sinceElite = 0; S.forcedFights = 0; S.forcedElite = false; (S.enemies || []).forEach(e => e.dead = true); hideAllScreens();
  heroList().forEach(h => { h.dead = false; h.hp = Math.round(h.maxHp * .8); h.gold = 400; }); if(!S.heroes.knight.gems.length) S.heroes.knight.gems.push(evGem(2));
  S.eventsSeen = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x => x !== t); S.event = null; S.post = {}; S.phase = 'map'; S.mapOpts = ['event']; dispatch({t:'room', type:'event'}); }"""
LEFT = "() => document.querySelectorAll('body > .gxl, body > .gxfx, body > .gxpoof').length"
# Event/Karte: jede Effektebene zaehlt. Ist der Kampf schon da, zaehlt nur die Event-Animation selbst (Kampfbeginn hat eigene Ebenen).
REST = "() => document.querySelectorAll(['event', 'map'].includes(S.phase) ? 'body > .gxl, body > .gxfx, body > .gxpoof, .evofx' : '.evofx').length"
SNAP = "() => JSON.stringify(heroList().map(h => [h.id, h.hp, h.maxHp, h.gold, h.deck.map(c => [c.key, !!c.upgraded, !!c.foil]), h.gems.map(g => [g.type, g.tier])]))"
async def fresh(b, errs, speed=1, calm=False, pre=''):
    ctx = await b.new_context(viewport={'width':1280, 'height':720}, reduced_motion='reduce' if calm else 'no-preference'); pg = await ctx.new_page(); pg.set_default_timeout(120000); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
    await pg.clock.install()
    await pg.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true})); }catch(e){}")
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    await pg.evaluate("OPT.speed=%s; dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host'}, party:['knight','mage'], mode:'solo', specs:{knight:'gladiator',mage:'elemental'}})" % speed)
    await pg.clock.run_for(4000); await pg.clock.pause_at(await pg.evaluate('Date.now() + 2000'))   # Uhr anhalten: Zeit laeuft nur mit run_for
    if pre: await pg.evaluate(pre)
    return ctx, pg
async def idle(pg, lim=6000):
    t = 0
    while t < lim and (await pg.evaluate('busy()') or await pg.evaluate(LEFT)): await pg.clock.run_for(100); t += 100
    return t
async def opts(pg): return await pg.evaluate("s => { window.__o = [...roomScreen.querySelectorAll(s)].filter(x => !x.disabled && !x.classList.contains('off') && x.getBoundingClientRect().width > 20); return __o.map(x => x.dataset.v || x.dataset.i || x.id); }", SEL)
async def opened(pg, t, bi):
    await pg.evaluate(SET, [t, bi]); await pg.clock.run_for(1500); await idle(pg); return await pg.evaluate("S.phase === 'event' && S.event && S.event.type") == t
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']); errs = []; T = {}
        ctx, pg = await fresh(b, errs)
        chk('EVGAIN da', await pg.evaluate("typeof EVGAIN !== 'undefined' && typeof EVOFX !== 'undefined'"))
        chk('alte Fenster weg', await pg.evaluate("typeof gxPart === 'undefined' && typeof gxBloodFx === 'undefined' && !document.getElementById('anomFx')"))
        L = await pg.evaluate("[...Object.entries(BIOME_EVENTS).flatMap(([b, l]) => l.map(t => [t, b]))].filter(([t]) => EV2[t])")
        if ONLY: L = [x for x in L if x[0] in ONLY]
        # 1) jede Option: Zeit bis alles weg, nichts bleibt liegen
        for t, bi in L:
            k = 0; n = 1
            while k < n:
                try:
                    if await pg.evaluate("S.phase") not in ('event', 'map') or await pg.evaluate('busy()'): await ctx.close(); ctx, pg = await fresh(b, errs)
                    if not await opened(pg, t, bi): chk(f'{t} offen', False); break
                    names = await opts(pg); n = min(len(names), 8)
                    if k >= n: break
                    await pg.evaluate("k => { __o[k].click(); }", k); ms = 0; quiet = 0; last = 0; held = False
                    while ms < 12000 and quiet < 400:
                        await pg.clock.run_for(50); ms += 50; held = held or await pg.evaluate("!!document.querySelector('.gx-hold')")
                        if await pg.evaluate(REST): quiet = 0; last = ms
                        else: quiet += 50
                    T[f'{t}.{names[k]}'] = last; lim = MAX_HOLD if held else 4900 if t in ('fortune',) or names[k] == 'tunnel' else MAX_FX
                    chk(f'{t}.{names[k]} Zeit', last <= lim, f'{last} ms')
                    chk(f'{t}.{names[k]} Rest', not await pg.evaluate(REST))
                except Exception as e: chk(f'{t}.{k}', False, str(e)[:200]); await ctx.close(); ctx, pg = await fresh(b, errs)
                k += 1
        # 2) HP-Leisten allein und Karte/Gem allein
        await ctx.close(); ctx, pg = await fresh(b, errs)
        r = await pg.evaluate("(() => { const s = GXS(); heroList().forEach(h => { h.hp -= 9; }); return GXE(s, {theme:'snow'}); })()"); chk('HP-Leisten kurz', 0 < r <= MAX_BARS, r); await idle(pg)
        r = await pg.evaluate("(() => { const s = GXS(), h = S.heroes.knight; h.gems.push(evGem(3)); h.deck.push(newCard(h.deck[0].key)); return GXE(s, {}); })()"); chk('Karte+Gem kurz', 0 < r <= 3000, r); await idle(pg)
        r = await pg.evaluate("GXE(GXS(), {title:'x', notes:['nur ein Hinweis']})"); chk('nur Hinweis zeigt etwas', r > 0, r); await pg.clock.run_for(4000); chk('Hinweis weg', not await pg.evaluate("document.querySelectorAll('.evg-note').length"))
        chk('nichts geaendert -> 0', await pg.evaluate("GXE(GXS(), {})") == 0)
        # 3) Doppelklick: genau eine Wirkung
        for t, bi, v in (('altar', 'forest', 'thin'), ('glassstorm', 'desert', 'statue'), ('fairyring', 'forest', 'offer')):
            if not await opened(pg, t, bi): chk(f'{t} offen (Doppelklick)', False); continue
            a = await pg.evaluate("heroList().map(h => h.gems.length).reduce((x, y) => x + y)")
            await pg.evaluate("v => { const q = () => roomScreen.querySelector(`.ev2-obj[data-v=\"${v}\"]`); q().click(); q().click(); }", v); await pg.clock.run_for(60)
            await pg.evaluate("v => { const e = roomScreen.querySelector(`.ev2-obj[data-v=\"${v}\"]`); if(e) e.click(); }", v); await pg.clock.run_for(1400)
            d = await pg.evaluate("heroList().map(h => h.gems.length).reduce((x, y) => x + y)") - a; await idle(pg)
            chk(f'{t}.{v} Doppelklick', d == (2 if t == 'glassstorm' else 1), f'{d} Edelsteine')
        # 4) Zustand haengt nicht an der Anzeige: normal, Tempo 2, reduziert, FASTFWD ergeben dasselbe
        await ctx.close(); res = {}
        for nm, sp, calm, pre in (('normal', 1, False, ''), ('tempo2', 2, False, ''), ('ruhig', 1, True, ''), ('schnelllauf', 1, False, 'FASTFWD = true')):
            ctx, pg = await fresh(b, errs, sp, calm, pre); out = []
            for t, bi, v in (('altar', 'forest', 'deep'), ('glassstorm', 'desert', 'statue'), ('spring', 'forest', 'well'), ('djinn', 'desert', 'riches')):
                await pg.evaluate(SET, [t, bi]); await pg.clock.run_for(1500); await idle(pg)
                await pg.evaluate("v => { const e = roomScreen.querySelector(`.ev2-obj[data-v=\"${v}\"]`); if(e) e.click(); }", v); await pg.clock.run_for(5000); await idle(pg)
                if nm == 'schnelllauf': chk(f'FASTFWD {t} ohne Anzeige', not await pg.evaluate("document.querySelectorAll('.evofx, .evg-note').length"))
                out.append(await pg.evaluate(SNAP))
            res[nm] = out; await ctx.close()
        for nm in res: chk(f'Zustand {nm}', res[nm] == res['normal'], [i for i, (x, y) in enumerate(zip(res[nm], res['normal'])) if x != y])
        chk('keine Seitenfehler', not errs, errs[:5]); await b.close()
        print('Zeiten:', json.dumps(T)); print(f'{len(OK)} ok, {len(BAD)} Fehler', BAD); sys.exit(1 if BAD else 0)
asyncio.run(main())
