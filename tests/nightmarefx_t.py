"""Dream und Nightmare auf Gegnern (ev2/c30/nightmarefx.js) im echten Kampf.
   GAME=/pfad/g.html python3 tests/nightmarefx_t.py [gegner ...]      ohne Angabe: Auswahl aus normal, klein, Flieger, Elites, alle Bosse, Ommathra
   Je Figur: Dream 2, 5, 9 (Dauerzustand), Nightmare und verstaerkter Nightmare in 50-ms-Schritten. Fehler, wenn Mond, Hoerner, Tentakel oder Fuss die HP-Leiste, Statussymbole oder das Namensschild beruehren.
   Danach die Ablaeufe: Tod am Nightmare, Entfernen, Schadenszeit bei Tempo 1/2, Held als Ziel, mehrere zugleich, Reste im DOM. BILD=ordner speichert Bilder. JS=datei laedt eine Entwurfsfassung dazu."""
import re, sys, os, asyncio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import standhoehe_t as T
from playwright.async_api import async_playwright
START = """async a => { OPT.speed = 50; OPT.tips = 0; hideTitle(); const [P, SP] = a; dispatch({t:'start', seed:101, roles:Object.fromEntries(P.map(i => [i, 'host'])), party:P, specs:SP, mode:'solo'}); await new Promise(r => setTimeout(r, 300));
  S.phase = 'fight'; S.formation = S.party.slice(); hideAllScreens(); S.biome = 'night'; S.biomeIdx = 1; S.room = 3; S.fight = 2; S.biomeFor = 3; document.querySelectorAll('#overlay,#banner,#biomeIntro').forEach(e => e.classList.remove('show')); await Promise.race([startFight('normal'), new Promise(r => setTimeout(r, 2500))]); OPT.speed = 1; try { IDLE_ST.next = 1e15; } catch(e){} }"""
LIB = r"""(() => { const vis = e => { let o = 1; for(; e && !e.classList?.contains('unit'); e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  window.NFX = {
    /* Punkte aller gezeichneten Formen gegen Leisten, Symbole, Namensschilder */
    hit(){ const out = {}, U = S.enemies.filter(e => !e.dead && e.el), B = []; U.forEach(e => { e.el.querySelectorAll('.bars .hp, .statuses .status, .intent .ip').forEach(x => { const r = x.getBoundingClientRect(); if(r.width) B.push([x.className.split(' ')[0], r]); }); const q = e.el.querySelector('.uname').getBoundingClientRect(); B.push(['Name', {left:q.left + 1, right:q.right - 1, top:q.top + 2, bottom:q.bottom}]); });
      document.querySelectorAll('.drfx .drf > svg, .drfx > svg.drf-p, .drfx-l .drf > svg').forEach(v => { if(vis(v.parentElement) < .12) return; const hinten = !!v.closest('.drfx-b, .sprite > .drfx-l'); v.querySelectorAll('path,circle,ellipse').forEach(p => { if(p.getAttribute('fill') === 'none' && p.getAttribute('stroke') === 'none') return; const M = p.getScreenCTM(), L = p.getTotalLength(); for(let i = 0; i <= 28; i++){ const q = p.getPointAtLength(L * i / 28).matrixTransform(M);
        for(const [n, r] of B) if(!(n === 'Name' && hinten) && q.x > r.left && q.x < r.right && q.y > r.top && q.y < r.bottom){ const d = Math.min(q.y - r.top, r.bottom - q.y); out[n] = Math.max(out[n] || 0, +d.toFixed(1)); } } }); }); return out; },
    async burst(e, boost){ document.querySelectorAll('.drfx-l').forEach(x => x.remove()); S.enemies.forEach(x => { delete x.status.dream; }); e.status.dream = 9; updateUnit(e); if(boost) e.nmBoost = 1.5; e.maxHp = e.hp = Math.max(e.hp, 4000); const hp = e.hp; nightmare(e); document.querySelectorAll('.drfx').forEach(x => x.remove()); const max = {}; let n = 0;
      const A = document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.drfx-l')); A.forEach(a => a.pause()); n = A.length;
      for(let t = 0; t <= 1600; t += 50){ A.forEach(a => { const E = a.effect.getComputedTiming().endTime; a.currentTime = Math.min(t, E - .5); a.effect.target.style.visibility = t >= E ? 'hidden' : ''; }); const h = NFX.hit(); for(const k in h) if(!(max[k] && max[k][0] >= h[k])) max[k] = [h[k], t]; if(t === (NFX.at || -1)) await NFX.snap(); }
      A.forEach(a => a.cancel()); document.querySelectorAll('.drfx-l').forEach(x => x.remove()); return {n, max}; },
    rest:() => document.querySelectorAll('.drfx-l,.drfx').length }; })()"""
SETS = ['oakshield', 'dewlily', 'reedarcher', 'pebble', 'bloodbat', 'drone', 'moaningwraith', 'phantomduel', 'masterhouse', 'vampirelord', 'smith', 'wolfform', 'serpentform', 'malgrath1', 'malgrath3', 'vaelor', 'khepri1', 'khepri3', 'gearheart1', 'gearheart2', 'ommathra', 'omshard']
async def main():
    F = []; L = sys.argv[1:] or SETS; bild = os.environ.get('BILD'); bild and os.makedirs(bild, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); c = await b.new_context(viewport={'width': 1280, 'height': 720}); await c.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
        await c.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], off:true, tutAsked:true, tutDone:true})); }catch(e){}")
        pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: 'drfx' in m.text and errs.append(m.text[:200]))
        await pg.goto('file://' + os.environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(2500)
        for f in filter(None, os.environ.get('JS', '').split(',')): await pg.add_script_tag(content=open(f).read())
        await pg.evaluate(START, [['eldritch', 'knight'], {'eldritch': 'dreamweaver', 'knight': 'templar'}]); await pg.wait_for_timeout(1500); await pg.evaluate(LIB)
        async def shot(n):
            if bild: await pg.screenshot(path=f'{bild}/{n}.png', clip=dict(x=520, y=30, width=760, height=490))
        for k in L:
            try:
                base = k[:-1] if k[-1] in '123' else k
                if base in ('khepri', 'gearheart'):
                    await pg.evaluate(T.BOSS, [base, 1]); await T.warten(pg)
                    for q in range(2, int(k[-1]) + 1): await pg.evaluate(T.PHASE, q)
                    await pg.wait_for_timeout(900)
                elif k in ('ommathra', 'omshard'): await pg.evaluate(T.OMM, k)
                else: await pg.evaluate(T.MK, k)
                await pg.wait_for_timeout(500); R = {}; fly = ['', '+Phantom'] if k in ('phantomduel', 'masterhouse') else ['']
                for fl in fly:
                    if fl: await pg.evaluate("() => { S.enemies.forEach(e => { e.status.dream = 9; updateUnit(e); }); S.enemies.forEach(e => { e.status.intangible ? delete e.status.intangible : e.status.intangible = 1; updateUnit(e); }); }"); await pg.wait_for_timeout(1400); R['Wechsel'] = await pg.evaluate('NFX.hit()')
                    for d in (2, 5, 9):
                        await pg.evaluate("d => S.enemies.forEach(e => { if(!e.dead){ e.status.dream = d; e.status.weak = 1; updateUnit(e); } })", d); await pg.wait_for_timeout(500); R[f'{d}{fl}'] = await pg.evaluate('NFX.hit()')
                    await shot(k + fl)
                    for j, i in ((0, 'Boss'), (1, 'Boss'), (0, -1), (1, -1)):
                        r = await pg.evaluate("a => { const E = S.enemies.filter(e => !e.dead); return NFX.burst(a[1] === 'Boss' ? E.find(e => e.boss) || E[0] : E.at(a[1]), a[0]); }", [j, i]); R[('Rift' if j else 'Nightmare') + ('' if i == 'Boss' else ' letzter') + fl] = r['max'] if r['n'] else 'nichts abgespielt'
                bad = {a: v for a, v in R.items() if v}; print(('FAIL ' if bad else 'ok   ') + k, bad or '', flush=True); bad and F.append(k)
            except Exception as e: F.append(k); print('FAIL', k, str(e)[:200].replace('\n', ' '), flush=True)
        if not sys.argv[1:]:
            async def t(name, js, arg=None):
                r = await pg.evaluate(js, arg); ok = r is True or (isinstance(r, list) and r[0]); print(('ok   ' if ok else 'FAIL ') + name, '' if r is True else r, flush=True); ok or F.append(name)
            FOES = "() => { hideAllScreens(); S.phase = 'hero'; S.over = false; const side = document.getElementById('enemySide'); S.enemies.forEach(e => e.el && e.el.remove()); S.enemies.length = 0; for(const k of ['oakshield', 'reedarcher', 'dewlily', 'oakshield', 'reedarcher']){ const e = makeEnemy(BT[k], 1); e.maxHp = e.hp = 500; S.enemies.push(e); side.appendChild(buildUnit(e, false)); updateUnit(e); } fitEnemySide(); }"
            await pg.evaluate(FOES); W = "const w = ms => new Promise(r => setTimeout(r, ms)), E = S.enemies;"
            await t('entfernt: Effekt weg', f"async () => {{ {W} addDream(E[0], 8); addDream(E[1], 5); await w(300); const a = NFX.rest(); delete E[0].status.dream; updateUnit(E[0]); applyStatus(E[1], 'dream', -5); if(!E[1].status.dream) delete E[1].status.dream; updateUnit(E[1]); await w(2900); return [a === 4 && NFX.rest() === 0, a, NFX.rest()]; }}")
            await t('fuenf zugleich', f"async () => {{ {W} E.forEach(e => {{ e.hp = 500; addDream(e, 9); }}); await w(200); E.forEach(e => addDream(e, 1)); await w(300); const n = document.querySelectorAll('.drfx-l').length, h = E.map(e => e.hp).join(); await w(3000); return [h === '400,400,400,400,400' && n === 10 && NFX.rest() === 0, h, n, NFX.rest()]; }}")
            for sp in (1, 2): await t(f'Schadenszeit Tempo {sp}', f"async sp => {{ {W} OPT.speed = sp; E[2].hp = 500; E[2].status.dream = 9; const t0 = performance.now(); addDream(E[2], 1); const h = E[2].hp, d = performance.now() - t0; await w(2800); OPT.speed = 1; return [h === 400 && NFX.rest() === 0, h, 'sofort, ' + d.toFixed(0) + ' ms']; }}", sp)
            await t('Tod am Nightmare', f"async () => {{ {W} const e = E[3]; e.hp = 40; e.status.dream = 9; updateUnit(e); addDream(e, 1); const n = document.querySelectorAll('.drfx-l').length; await w(500); const d = e.dead; await w(3500); return [d && NFX.rest() === 0, 'tot ' + d, 'Ebenen ' + n, 'Rest ' + NFX.rest(), 'Bild ' + !!(e.el && e.el.isConnected)]; }}")
            await t('Held als Ziel', f"async () => {{ {W} const h = heroList()[1]; h.maxHp = h.hp = 100; h.status.dream = 3; hdbNightmare(h); const n = document.querySelectorAll('.drfx-l').length, hp = h.hp; await w(3000); return [n === 2 && hp < 100 && !h.status.dream && NFX.rest() === 0, n, hp, NFX.rest()]; }}")
            await t('Vorschau zeigt nichts', "() => { const o = PREVIEW; PREVIEW = true; try { S.enemies[0].status.dream = 9; updateUnit(S.enemies[0]); nightmareSkull(S.enemies[0]); } finally { PREVIEW = o; } const n = NFX.rest(); delete S.enemies[0].status.dream; return n === 0; }")
            for q in (0, 1, 2):
                await pg.evaluate("q => { OPT.light = q; S.enemies.filter(e => !e.dead).forEach((e, i) => { e.status.dream = [2, 5, 9, 9][i]; updateUnit(e); }); }", q); await pg.wait_for_timeout(700); await shot(f'licht{q}'); r = await pg.evaluate('NFX.hit()'); print('ok   ' if not r else 'FAIL ', f'Licht {q}', r); r and F.append(f'licht{q}')
            await pg.emulate_media(reduced_motion='reduce'); await pg.wait_for_timeout(300)
            await t('reduzierte Bewegung', "() => { const n = document.getAnimations().filter(a => a.effect.target && a.effect.target.closest && a.effect.target.closest('.drfx')).length; return [n === 0, n]; }"); await shot('ruhig')
        if errs: F.append('Konsole'); print('Fehler:', errs[:4])
        await b.close()
    print('FEHLER:' if F else 'alles ok', ', '.join(F)); sys.exit(1 if F else 0)
if __name__ == '__main__': asyncio.run(main())
