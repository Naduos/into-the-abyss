"""Licht im Kampf (ev2/c30/lightfx.js): Quellen je Hintergrund, Lichtkante/Schatten, Einstellung, Tod, Khepri, Kampfblitz, Wechsel, Groesse, Leck.
   GAME=/pfad/g.html python3 tests/lightfx_t.py [quellen|kampf|leck|rest]   (ohne Angabe alles)"""
import sys, os, asyncio, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
if os.environ.get('GAME'): os.environ['GAME_URL'] = 'file://' + os.environ['GAME']
import cwlib
from playwright.async_api import async_playwright
# erwartete sichtbare Quellen (Fenster der Stadtsilhouetten: Mindestzahl, weil Zug/Kran einzelne verdecken)
EXP = {'glade': {'sun': 1}, 'brook': {}, 'ruin': {'sun': 1}, 'elder': {},
  'graveyard': {'moon': 1, 'win': 7, 'wisp': 2}, 'moor': {'moon': 1, 'win': 1, 'wisp': 3}, 'castle': {'moon': 1, 'win': 2}, 'village': {'moon': 1, 'win': 7, 'lamp': 2, 'face': 1},
  'gate': {'fire': 2, 'crystal': 9}, 'pass': {'sun': 1, 'lamp': 1}, 'lake': {'sun': 1, 'win': 2}, 'summit': {'sun': 1, 'fire': 1},
  'dunes': {'sun': 1}, 'temple': {'sun': 1, 'fire': 2}, 'oasis': {'sun': 1, 'fire': 1}, 'canyon': {'sun': 1},
  'clock': {'clock': 1, 'lava': 1, 'ember': 2, 'face': 5, 'win': '>90'}, 'foundry': {'lava': 6, 'face': '>1', 'win': '>60'}, 'viaduct': {'moon': 1, 'lamp': '>4', 'face': '>1', 'win': '>15'}, 'harbor': {'beacon': 1, 'warn': 1, 'lamp': 2, 'face': '>1', 'win': '>90'},
  'citram': {'spark': 1, 'face': '>0', 'win': '>60'}, 'deep': {'vortex': 1, 'crystal': 1}}
fails = []
def ok(c, t):
    print(('ok   ' if c else 'FAIL ') + t, flush=True)
    if not c: fails.append(t)
async def quiet(pg, ms=300):
    await pg.wait_for_timeout(ms)
    for _ in range(120):
        if not await pg.evaluate("LTFX.busy || (+OPT.light && !LTFX.scene)"): return
        await pg.wait_for_timeout(80)
START = """o => { S.biome = o.b; S.biomeIdx = 0; S.room = o.boss ? 8 : 3; if(o.boss) BIOMES[o.b].boss = o.boss; window.__bgForce = o.v || null; (async () => { await startFight(o.boss ? 'boss' : 'normal'); })(); }"""
async def fight(pg, b, v, boss=None, ms=2600): await pg.evaluate(START, dict(b=b, v=v, boss=boss)); await quiet(pg, ms)
async def open_(p, party, vw=1280, vh=720):
    b, pg, errs = await cwlib.boot(p, party, 21, vw, vh); await pg.route('**/*workers.dev/**', lambda r: r.abort())
    await pg.add_style_tag(content='#tutLayer{display:none!important}'); await pg.evaluate("window.LTDEBUG = 1; LTFX.noEco = 1"); return b, pg, errs
CNT = "() => { const o = {}; LTFX.sources().filter(s => !s.off).forEach(s => o[s.t] = (o[s.t] || 0) + 1); return o; }"
async def quellen(p):
    b, pg, errs = await open_(p, ('mage',)); L = await pg.evaluate("Object.entries(BIOME_VARS).flatMap(([k, l]) => l.map(v => [k, v.id]))")
    ok(len(L) == 20 and all(v in EXP for _, v in L), 'alle Hintergruende haben eine Erwartung')
    await pg.add_style_tag(content='#wall svg *{animation-play-state:paused!important}')
    for k, v in L + [['citram', ''], ['deep', '']]:
        if v: await pg.evaluate("([k, v]) => { window.__bgForce = v; S.biome = k; setBiomeBg(k); }", [k, v])
        else: await pg.evaluate("k => { const w = document.querySelector('#wall'); w.dataset.biome = k; w.dataset.bgvar = ''; w.innerHTML = '<svg class=\"abg\" viewBox=\"0 0 1280 470\" preserveAspectRatio=\"xMidYMid slice\">' + BIOME_BG[k]() + '</svg>'; }", k)
        await quiet(pg, 200); c = await pg.evaluate(CNT); e = EXP[v or k]
        good = set(c) == set(e) and all((c.get(t, 0) > int(n[1:])) if isinstance(n, str) else c.get(t) == n for t, n in e.items()); ok(good, f'Quellen {v or k}: {c}')
        # Lage: Mitte jeder Quelle liegt im gemessenen Element, Scheibe der Sonne = Mittelpunkt der Strahlen
        d = await pg.evaluate("() => { const st = document.querySelector('#stage').getBoundingClientRect(), k = st.width / 1280; document.querySelectorAll('#wall svg').forEach(s => s.pauseAnimations()); return Math.max(0, ...LTFX.sources().map(s => { const r = s.el.getBoundingClientRect(); return Math.hypot((r.left + r.right) / 2 - st.left - s.x * k, (r.top + r.bottom) / 2 - st.top - s.y * k); })); }"); ok(d < .6, f'Lage {v or k}: groesste Abweichung {d:.2f} px')
    ok(not [x for x in errs if 'ERR_FAILED' not in x], 'keine Seitenfehler (Quellen)' + str([x for x in errs if 'ERR_FAILED' not in x][:2])); await b.close()
async def kampf(p):
    b, pg, errs = await open_(p, ('knight', 'mage', 'soulbinder', 'ranger')); await fight(pg, 'forest', 'glade')
    U = "() => { const u = [...document.querySelectorAll('#arena .unit:not(.dead)')]; return [u.length, u.filter(e => e.querySelector('.lt-r')).length, u.filter(e => e.querySelector('.lt-sh')).length, document.querySelectorAll('#ltFx').length]; }"
    u = await pg.evaluate(U); ok(u[0] == u[1] == u[2] and u[3] == 1, f'Kante und Schatten an jeder Figur {u}')
    ok(await pg.evaluate("() => { const l = document.querySelector('#ltFx'), a = document.querySelector('#arena'); return !!(l.compareDocumentPosition(a) & 4) && getComputedStyle(l).zIndex === 'auto' && getComputedStyle(l).pointerEvents === 'none'; }"), 'Lichtebene liegt unter der Arena')
    ok(await pg.evaluate("() => { const s = LTFX.scene.main.x; return [...document.querySelectorAll('#arena .lt-sh')].every(e => { const m = new DOMMatrix(getComputedStyle(e).transform), r = e.parentNode.getBoundingClientRect(), x = (r.left + r.right) / 2; return m.d < 0 && (Math.abs(x - s) < 40 || (x < s ? m.c > 0 : m.c < 0)); }); }"), 'Schatten fallen nach vorn und von der Sonne weg')
    # Einstellung im Kampf
    await pg.evaluate("document.querySelector('#optLight [data-v=\"0\"]').click()"); await pg.wait_for_timeout(200)
    ok(await pg.evaluate("!document.querySelector('#ltFx,#ltOld,.lt-r,.lt-sh,.lt-mv') && !document.querySelector('#stage').dataset.ltr && JSON.parse(localStorage.getItem('dc-options')).light === 0"), 'Off: nichts vom Licht im Bild, gespeichert')
    await pg.evaluate("document.querySelector('#optLight [data-v=\"1\"]').click()"); await quiet(pg); ok(await pg.evaluate("!!document.querySelector('#ltFx') && !document.querySelector('.lt-b,.lt-d,.lt-g,.lt-r') && !!document.querySelector('.lt-sh')"), 'Low: Schatten, feste Ebene, keine Kanten, nichts Bewegtes')
    await pg.evaluate("document.querySelector('#optLight [data-v=\"2\"]').click()"); await quiet(pg); ok(await pg.evaluate("!!document.querySelector('.lt-b') && document.querySelectorAll('.lt-d').length > 1"), 'High: Schimmer und Staub')
    # Kampfblitz
    k = await pg.evaluate("Object.keys(CARDS).reduce((o, c) => { const t = LTFX.kindOf({key:c}); if(t) o[t] = (o[t] || 0) + 1; return o; }, {})"); ok(all(k.get(t, 0) > 5 for t in ('fire', 'bolt', 'holy')), f'Karten je Lichtart {k}')
    r = await pg.evaluate("async () => { const a = LTFX.flash('fire', S.enemies[0]), n = document.querySelectorAll('.lt-fl').length, b = LTFX.flash('bolt', S.enemies[0]); await new Promise(r => setTimeout(r, 1000)); const m = document.querySelectorAll('.lt-fl').length; OPT.flash = 0; const c = LTFX.flash('holy', S.enemies[0]); OPT.flash = 1; const d = LTFX.flash('holy', S.enemies[0]); await new Promise(r => setTimeout(r, 1100)); return [a, n, b, m, c, d, document.querySelectorAll('.lt-fl').length, document.querySelector('#arena').classList.contains('lt-hit')]; }")
    ok(r == [True, 1, False, 0, False, True, 0, False], f'Aufleuchten: einmal, Sperrzeit, Lightning flashes aus, raeumt auf {r}')
    # Tod
    await pg.evaluate("() => { const e = S.enemies[S.enemies.length - 1]; e.hp = 0; killEnemy(e); }"); await quiet(pg, 2600); u = await pg.evaluate(U); ok(u[0] == u[1] == u[2], f'nach dem Tod eines Gegners {u}'); ok(await pg.evaluate("!document.querySelector('.unit.dead .lt-r,.unit.dead .lt-sh')"), 'Toter ohne Lichtkante und Schatten')
    # Fenstergroesse, Biomwechsel
    for vw, vh in ((1024, 768), (1600, 700), (1280, 720)):
        await pg.set_viewport_size(dict(width=vw, height=vh)); await quiet(pg, 700); d = await pg.evaluate("() => { const m = LTFX.scene.main, st = document.querySelector('#stage').getBoundingClientRect(), k = st.width / 1280, r = m.el.getBoundingClientRect(); return Math.hypot((r.left + r.right) / 2 - st.left - m.x * k, (r.top + r.bottom) / 2 - st.top - m.y * k); }"); ok(d < 1, f'Sonne nach Groessenwechsel {vw}x{vh}: {d:.2f} px')
    await fight(pg, 'night', 'village'); ok(await pg.evaluate("LTFX.scene.id === 'village' && LTFX.scene.main.t === 'moon' && document.querySelectorAll('#ltFx').length === 1"), 'Biomwechsel: neue Szene')
    # Khepri
    await fight(pg, 'desert', 'temple', 'khepri', 5000); K = "([s, d]) => { const e = S.enemies.find(x => x.key === 'b_khepri'); e.sunStage = s; if(d) e.status.sunless = 1; else delete e.status.sunless; KHEPRI_BG.sync(); updateUnit(e); }"
    ok('ksun' in await pg.evaluate(CNT), 'Khepri: Licht kommt von ihrer Sonne')
    await pg.evaluate(K, ['night', 1]); await quiet(pg, 1500); c = await pg.evaluate(CNT); ok(await pg.evaluate("document.querySelector('#ltFx').classList.contains('dark') && !document.querySelector('#ltFx .lt-b')") and c == {'fire': 2}, f'Khepri Nacht: Sonne aus, nur Feuerschalen {c}')
    await pg.evaluate(K, ['dawn', 0]); await quiet(pg, 1500); ok(await pg.evaluate("!document.querySelector('#ltFx').classList.contains('dark') && LTFX.scene.main.t === 'ksun'"), 'Khepri Morgen: Licht wieder da')
    # Bosse und Endboss
    for bi, bo in (('forest', 'morrgan'), ('night', 'malgrath'), ('mountain', 'vaelor'), ('citadel', 'gearheart')):
        await fight(pg, bi, None, bo, 4200); u = await pg.evaluate(U); ok(u[1] >= u[0] - 1 and u[3] == 1 and not await pg.evaluate("document.querySelector('#arena').classList.contains('lt-dark')"), f'Boss {bo}: {u}')
    await pg.evaluate("(() => { S.fight = 39; S.room = 40; S.biome = 'citadel'; S.biomeIdx = 3; S.fin = {st:'boss', ready:{}}; startFight('boss'); })()"); await quiet(pg, 6000); ok(await pg.evaluate("LTFX.scene.main && LTFX.scene.main.t === 'vortex'"), 'Endboss: Licht aus dem Strudel')
    ok(not [x for x in errs if 'ERR_FAILED' not in x], 'keine Seitenfehler (Kampf) ' + str([x for x in errs if 'ERR_FAILED' not in x][:3])); await b.close()
async def leck(p):
    b, pg, errs = await open_(p, ('knight', 'mage')); cdp = await pg.context.new_cdp_session(pg); H = []
    async def heap():
        for _ in range(2): await cdp.send('HeapProfiler.collectGarbage')
        m = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; return m['JSHeapUsedSize'] / 1e6, m['Nodes']
    await cdp.send('Performance.enable'); L = await pg.evaluate("Object.entries(BIOME_VARS).flatMap(([k, l]) => l.map(v => [k, v.id]))")
    for i, (k, v) in enumerate(L):
        await fight(pg, k, v, None, 900)
        if i in (4, 19): H.append(await heap())
    st = await pg.evaluate("LTFX.stat()"); print('     Speicher nach 5 und 20 Kaempfen (MB, Knoten):', [(round(a, 1), n) for a, n in H], st)
    ok(st['fig'] <= 48 and st['ray'] <= 5 and await pg.evaluate("document.querySelectorAll('#ltFx').length") == 1, 'Zwischenspeicher begrenzt, eine Lichtebene'); ok(H[1][0] - H[0][0] < 40, f'Speicherzuwachs ueber 15 Kaempfe {H[1][0] - H[0][0]:.1f} MB')
    ok(not [x for x in errs if 'ERR_FAILED' not in x], 'keine Seitenfehler (Leck) ' + str([x for x in errs if 'ERR_FAILED' not in x][:3])); await b.close()
async def rest(p):
    """Bildschirme nach dem Kampf ohne Reste, weniger Bewegung, Sparmodus ohne Sprung"""
    b, pg, errs = await open_(p, ('knight', 'mage')); await pg.evaluate("LTFX.noEco = 1"); await fight(pg, 'desert', 'temple')
    ok(await pg.evaluate("!!document.querySelector('#ltFx') && !!document.querySelector('.lt-r')"), 'Kampf: Licht da')
    for ph in ('event', 'shop', 'camp'):
        await pg.evaluate("""k => { S.enemies = []; S.fightKind = null; if(k === 'event'){ S.phase = 'event'; } else S.phase = 'post'; if(k !== 'event') for(const id of S.party) S.post[id] = {kind:k, ready:false}; try { render(); } catch(e){ window.__re = String(e); } }""", ph)
        await pg.wait_for_timeout(3000)
        r = await pg.evaluate("() => ({rest:!document.querySelector('#ltFx') || document.querySelector('#ltFx').classList.contains('rest'), fl:document.querySelectorAll('.lt-fl').length, hit:document.querySelector('#arena').classList.contains('lt-hit'), n:document.querySelectorAll('#ltFx').length, old:document.querySelectorAll('#ltOld').length, run:document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#ltFx')).length})")
        ok(r['rest'] and not r['fl'] and not r['hit'] and r['n'] <= 1 and not r['old'] and not r['run'], f'{ph}: Licht ruht, keine Reste {r}')
    await pg.emulate_media(reduced_motion='reduce'); await fight(pg, 'mountain', 'gate')
    r = await pg.evaluate("() => ({run:document.getAnimations().filter(a => a.animationName && a.effect.target.closest && a.effect.target.closest('#ltFx')).length, g:document.querySelectorAll('.lt-g').length, r:document.querySelectorAll('.lt-r').length, fl:/\\blf[12]\\b/.test(document.querySelector('#arena').className)})")
    ok(not r['run'] and r['g'] == 2 and r['r'] > 5 and not r['fl'], f'weniger Bewegung: Licht da, nichts bewegt sich {r}')
    await pg.emulate_media(reduced_motion='no-preference'); await fight(pg, 'forest', 'glade', None, 3500)
    # Sparmodus: Helligkeit der Szene in feinen Schritten verfolgen
    import io
    from PIL import Image, ImageChops, ImageStat
    await pg.evaluate("() => { document.querySelectorAll('svg').forEach(s => s.pauseAnimations && s.pauseAnimations()); const s = document.createElement('style'); s.textContent = '#arena,#hud,.fx,#weather{visibility:hidden!important}'; document.head.appendChild(s); }")
    shot = lambda: pg.screenshot(clip={'x': 0, 'y': 0, 'width': 1280, 'height': 440}); I = []
    async def im(): return Image.open(io.BytesIO(await shot())).convert('L').resize((64, 22), Image.BOX)
    await im(); await pg.wait_for_timeout(1500); I.append(await im()); await pg.wait_for_timeout(350); I.append(await im()); await pg.evaluate("LTFX.goEco()")
    for _ in range(9): await pg.wait_for_timeout(350); I.append(await im())
    st = [ImageStat.Stat(ImageChops.difference(a, c)).extrema[0][1] for a, c in zip(I, I[1:])]; ok(max(st) <= 9, f'Sparmodus: groesster Schritt je Bild {max(st)} von 255 {st}')
    ok(not [x for x in errs if 'ERR_FAILED' not in x], 'keine Seitenfehler (Rest) ' + str([x for x in errs if 'ERR_FAILED' not in x][:3])); await b.close()
async def main():
    W = sys.argv[1:] or ['quellen', 'kampf', 'leck', 'rest']; F = {'quellen': quellen, 'kampf': kampf, 'leck': leck, 'rest': rest}
    async with async_playwright() as p:
        for w in W: await F[w](p)
    print('ERGEBNIS', 'ok' if not fails else f'{len(fails)} Fehler: ' + '; '.join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
