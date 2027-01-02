# Kosmetik-UI (cosm.js): Reiter, Auswahl, Speicherung, Freischaltung, Ueberlauf; Bilder nach /home/claude/dev/bilder/cosmetics_ui/
# Aufruf (private Kopie!): GAME=/tmp/cz/g.html python3 tests/cosm_ui_t.py [--shots]
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/cz/g.html'); OUT = '/home/claude/dev/bilder/cosmetics_ui/'; SHOTS = '--shots' in sys.argv
os.makedirs(OUT, exist_ok=True)
fails = []
INIT = """localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}));
if(!localStorage.getItem('abyssMeta')) localStorage.setItem('abyssMeta', JSON.stringify({v:1,xp:%d,lvl:0,alloc:{},retro:true,ach:{},runs:12,uiSeen:99,look:%s}));
localStorage.setItem('abyssName','Nadu');"""
# harte Elemente: Text, der abgeschnitten wird (ohne gewollte Ellipsen) bzw. ueber den Rahmen ragt
PROBE = r"""((sel) => { const out = []; const nm = e => '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0] + ':' + (e.textContent || '').trim().slice(0, 20);
  document.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); if(r.width < 2) return; const cs = getComputedStyle(e);
    if(cs.textOverflow !== 'ellipsis' && !e.querySelector('svg') && e.scrollWidth > e.clientWidth + 1 && cs.overflow !== 'visible' && e.clientWidth > 0) out.push('abgeschnitten ' + nm(e)); });
  const box = document.querySelector('#achWin .ach-box, #muLvl .mu-box'); if(box){ const F = box.getBoundingClientRect(); document.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); if(r.width > 1 && (r.right > F.right + 1 || r.left < F.left - 1 || r.bottom > F.bottom + 1 && !e.closest('.ach-body,.cz-rg,.mu-grid'))) out.push('ausserhalb ' + nm(e)); }); }
  return out; })"""
SEL = '#achWin .cz-tabs *, #achWin .cz-prev *, #achWin .cz-sub button, #achWin .cz-areas *, #achWin .cz-it, #achWin .cz-it *, #muLvl .cz-nx *, #muLvl .cz-pp, #muLvl .cz-rt *, #muLvl .cz-sw *'
async def page(b, W, H, lvl, look='{}'):
    pg = await b.new_page(viewport={'width':W, 'height':H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(INIT % (0, look)); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2300)
    await pg.evaluate(f"(()=>{{const d=metaLoad(); d.xp=metaXpForLevel({lvl}); d.lvl={lvl}; d.uiSeen=99; metaFlush(); try{{muTitle();mm2BadgeBack();}}catch(e){{}} }})()"); pg.errs = errs
    return pg
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # Kurve + Freischaltung
        pg = await page(b, 1280, 720, 5)
        for lv, exp in [(24, None), (26, None), (27, None)]:
            await pg.evaluate(f"(()=>{{const d=metaLoad(); d.lvl={lv}; }})()")
            got = await pg.evaluate("Object.keys(COSM_ICONS).filter(k => cosmAvail('icon', k))")
            if exp is None: exp = await pg.evaluate(f"['abyss_eye'].concat(Object.keys(COSM_ICONS).filter(k => k !== 'abyss_eye' && !COSM_ICONS[k].cls && COSM_ICONS[k].lvl <= {lv}))")
            if sorted(got) != sorted(exp): fails.append(f'Freischaltung Level {lv}: {got} != {exp}')
        if await pg.evaluate("[cosmStars(60), cosmStars(69), cosmStars(70), cosmStars(110), cosmStars(300)]") != [0, 0, 1, 5, 5]: fails.append('Sterne-Tabelle')
        if await pg.evaluate("[cosmTitleDef('e115').name, cosmTitleDef('e125').name, cosmTitleDef('e120'), cosmTitleDef('x')]") != ['the Eternal', 'the Eternal II', None, None]: fails.append('endlose Titel')
        rw = await pg.evaluate("cosmRewards(60).filter(r => r.lvl <= 60).map(r => r.lvl + r.kind)")
        miss = await pg.evaluate("Array.from({length:35}, (_, i) => i + 26).filter(l => !cosmRewards(60).some(r => r.lvl === l))")
        print('Level 26-60 ohne Belohnung:', miss); print('Anzahl Belohnungen 26-60:', len(rw))
        await pg.close()
        for W, H in [(1280, 720), (1920, 1080), (2560, 1440)]:
            tag = f'{W}x{H}'; shot = lambda pg, n: pg.screenshot(path=f'{OUT}{n}_{tag}.png') if SHOTS else asyncio.sleep(0)
            pg = await page(b, W, H, 52, '{"icon":"crowned","frame":"gold","title":"t50"}')
            await shot(pg, 'hauptmenue')
            # Spielerlevel-Fenster ueber 25
            await pg.click('#mm2Badge .mu-pbox'); await pg.wait_for_timeout(400)
            await pg.click('#muLvl .cz-sw button[data-v=r]'); await pg.wait_for_timeout(450); await shot(pg, 'level_ueber25')
            r = await pg.evaluate(PROBE, SEL); fails.extend(f'{tag} Level52: {x}' for x in r[:5])
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
            # Cosmetics ueber das Profilsymbol
            await pg.click('#mm2Badge .mm2-back'); await pg.wait_for_timeout(500)
            if not await pg.evaluate("ACHW.cat === 'backs' && ACHW.cbTab === 'prof' && !!document.querySelector('#achWin .pf')"): fails.append(tag + ' Klick aufs Symbol oeffnet Cosmetics nicht')
            await pg.click('#achWin .cz-tb[data-t=cosm]'); await pg.wait_for_timeout(300)
            for sub in ['icon', 'title', 'frame', 'camp']:
                await pg.click(f'#achWin .cz-sub button[data-k={sub}]'); await pg.wait_for_timeout(450); await shot(pg, 'cosm_' + sub)
                r = await pg.evaluate(PROBE, SEL); fails.extend(f'{tag} {sub}: {x}' for x in r[:5])
            # Auswahl: Symbol waehlen, gesperrtes nicht
            await pg.click('#achWin .cz-sub button[data-k=icon]'); await pg.wait_for_timeout(300)
            await pg.click('#achWin .cz-it[data-id=moonfang]'); await pg.wait_for_timeout(200)
            if await pg.evaluate("cosmLook().icon") != 'moonfang': fails.append(tag + ' Auswahl Symbol')
            await pg.click('#achWin .cz-it[data-id=voidstar]'); await pg.wait_for_timeout(150)
            if await pg.evaluate("cosmLook().icon") != 'moonfang': fails.append(tag + ' gesperrtes Symbol gewaehlt')
            if await pg.evaluate("metaFlush(), JSON.parse(localStorage.getItem('abyssMeta')).look.icon") != 'moonfang': fails.append(tag + ' Speicherung look.icon')
            if await pg.evaluate("document.querySelector('#achWin .cz-it[data-id=voidstar]').classList.contains('lock')") is not True: fails.append(tag + ' Sperre fehlt')
            await pg.click('#achWin .cz-areas button[data-a=back]'); await pg.wait_for_timeout(400); await shot(pg, 'reiter_cardbacks')
            if not await pg.evaluate("document.querySelectorAll('#achWin .g-back .cz-it').length>5"): fails.append(tag + ' Reiter Card backs leer')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
            if await pg.evaluate("document.querySelector('#mm2Badge .mm2-back').dataset.cz.split('|')[0]") != 'moonfang': fails.append(tag + ' Hauptmenue zeigt neues Symbol nicht')
            # Spielerkarte schlank: Stift direkt hinter dem Namen, nichts ragt aus der Karte, keine Rahmen an Heldenbildern
            bw = await pg.evaluate("(()=>{ const b = document.getElementById('mm2Badge').getBoundingClientRect(), i = document.getElementById('tiName').getBoundingClientRect(), pen = document.querySelector('#mm2Badge .mm2-pen').getBoundingClientRect(); return [Math.round(b.width), pen.left - i.right, [...document.querySelectorAll('#mm2Badge *')].filter(e => !e.closest('svg') && e.getBoundingClientRect().right > b.right + 1).length]; })()")
            if bw[2]: fails.append(f'{tag} Spielerkarte: Inhalt ragt heraus {bw}')
            if bw[1] > 40 * W / 1280: fails.append(f'{tag} Stift zu weit vom Namen {bw}')
            if await pg.evaluate("document.querySelectorAll('.cz-hf, .cz-pf').length"): fails.append(tag + ' Rahmen an Heldenbildern')
            if pg.errs: fails.append(tag + ' Fehler ' + '; '.join(pg.errs[:3]))
            await pg.close()
            # unter Level 25
            pg = await page(b, W, H, 12)
            await pg.click('#mm2Badge .mu-pbox'); await pg.wait_for_timeout(400); await pg.click('#muLvl .cz-sw button[data-v=r]'); await pg.wait_for_timeout(450); await shot(pg, 'level_unter25')
            r = await pg.evaluate(PROBE, SEL); fails.extend(f'{tag} Level12: {x}' for x in r[:5])
            if pg.errs: fails.append(tag + ' Fehler12 ' + '; '.join(pg.errs[:3]))
            await pg.close()
        await b.close()
    print('cosm_ui:', 'OK' if not fails else f'{len(fails)} Fehler')
    for f in fails: print(' -', f)
asyncio.run(main())
