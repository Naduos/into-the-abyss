"""Weniger Elemente im Kampf (ev2/c30/leicht.js) und verdeckte Buehne (takt.js, HR6): Titelbild und geschlossene Fenster lagern ihre Zeichnungen im Kampf aus und haben beim Oeffnen sofort wieder alles;
Heldenleiste zeigt je Held ein Bild, folgt Wechsel und Gestalt; Titelbild ist nach der Heldenwahl sofort wieder sichtbar; Treffer-Clip (spaet) laeuft an, laesst sich abbrechen und beginnt nicht spaeter als der gewoehnliche.
  GAME=/tmp/x/g.html python3 tests/leicht_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
G = os.environ['GAME']; bad = []
def ok(nm, v, extra=''): print('ok  ' if v else 'FAIL', nm, extra); v or bad.append(nm)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); await pg.goto('file://' + os.path.abspath(G)); await pg.wait_for_timeout(5000)
        n0 = await pg.evaluate("document.querySelectorAll('#titleScreen svg').length && [...document.querySelectorAll('#titleScreen svg')].filter(s => !s.childElementCount).length")
        await pg.evaluate("showSoloSelect()"); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""async () => { const v = () => getComputedStyle(document.getElementById('titleScreen')).visibility, o = [document.getElementById('heroSelect') && document.getElementById('heroSelect').classList.contains('show'), v()]; hideHeroSelect(); await 0; await new Promise(r => setTimeout(r, 0)); o.push(v()); return o; }""")
        ok('Titelbild unter der Heldenwahl aus, danach sofort an', r[1] == 'hidden' and r[2] == 'visible' or r[0] is False, r)
        await pg.evaluate("() => { const P = ['knight', 'singer', 'eldritch', 'mage']; dispatch({t:'start', seed:7, roles:Object.fromEntries(P.map(i => [i, 'host'])), party:P, specs:{knight:'templar', singer:'melody', eldritch:'acolyte', mage:'celestial'}, mode:'solo'}); }"); await pg.wait_for_timeout(2500)
        await pg.evaluate("(async()=>{ S.biome='forest'; S.room=2; await startFight('normal'); })()")
        for _ in range(60):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("S.phase==='hero' && !busy() && LEICHT.L.size > 0"): break
        q = await pg.evaluate("[document.querySelectorAll('#stage *').length, LEICHT.L.size, document.querySelectorAll('#heroSwitch .hsw').length, document.querySelectorAll('#heroSwitch img.hsw-fig').length, document.querySelectorAll('#heroSwitch svg.hr-fig').length]")
        ok('Kampf leicht', q[0] < 13000 and q[1] > 0 and q[2] == 4 and q[3] == 4 and q[4] == 0, q)
        ok('Leistenbilder geladen', await pg.evaluate("[...document.querySelectorAll('#heroSwitch img.hsw-fig')].every(i => i.complete && i.naturalWidth > 0)"))
        a = await pg.evaluate("(()=>{ const s=[...document.querySelectorAll('#heroSwitch .hsw')].map(b=>b.querySelector('img').src.length); const h=heroList().find(h=>h.spec==='celestial'); h.spec='elemental'; renderHeroSwitch(); const t=[...document.querySelectorAll('#heroSwitch .hsw')].map(b=>(b.querySelector('img')||{src:''}).src.length); h.spec='celestial'; renderHeroSwitch(); return [s,t]; })()")
        ok('Leiste folgt der Figur', a[0] != a[1] and all(a[1]), a)
        # Treffer-Clip
        h = await pg.evaluate("""async () => { const W = () => new Promise(r => requestAnimationFrame(r)), sv = heroList().find(h => h.spec === 'templar').el.querySelector('svg.hr-fig'), o = {};
          HR6.stop(sv); await W(); HR6.play(sv, 'hurt', {spaet:1}); const t0 = document.timeline.currentTime; o.gleich = sv._hr.an.length; await new Promise(r => setTimeout(r, 0)); await W(); await W(); const a = sv._hr.an[0]; await a.ready; o.an = sv._hr.an.length; o.start = +(a.startTime - t0).toFixed(1);
          HR6.stop(sv); HR6.play(sv, 'hurt', {spaet:1}); HR6.stop(sv); await new Promise(r => setTimeout(r, 60)); o.nachStopp = sv.querySelectorAll('[data-hp]').length && [...sv.querySelectorAll('[data-hp]')].filter(e => e.getAnimations().some(x => x.id === 'hr')).length;
          HR6.play(sv, 'hurt', {}); await W(); await W(); o.teile = [sv._hr.an.length, sv.querySelectorAll('[data-hp]').length]; HR6.stop(sv); return o; }""")
        ok('Treffer-Clip spaet', h['gleich'] == 0 and h['an'] > 5 and -20 < h['start'] < 400 and h['nachStopp'] == 0 and h['an'] <= h['teile'][1], h)
        # Fenster und Titelbild wieder da
        z = await pg.evaluate("""async () => { const leer = q => [...document.querySelectorAll(q + ' svg')].filter(s => !s.childElementCount && LEICHT.L.has(s)).length; const o = [leer('#titleScreen'), leer('#overlay')]; document.getElementById('overlay').classList.add('show'); await 0; o.push(leer('#overlay')); document.getElementById('overlay').classList.remove('show');
          S.runActive = false; showTitle(); await 0; o.push(leer('#titleScreen'), [...document.querySelectorAll('#titleScreen svg')].filter(s => !s.childElementCount).length); return o; }""")
        ok('Zeichnungen sofort zurueck', z[0] + z[1] > 0 and z[2] == 0 and z[3] == 0 and z[4] == n0, z)
        ok('keine Fehler', not errs, errs[:3]); await b.close(); print('OK' if not bad else 'FEHLER ' + ', '.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
