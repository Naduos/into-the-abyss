#!/usr/bin/env python3
# Fertige Animationen vom Element loesen (ev2/c30/aufraeumen.js): Wirkung bleibt, Wiedereinhaengen stellt her, der Figurentakt laeuft weiter, abgehaengte Elemente werden frei.
# Aufruf: GAME=<html> python3 tests/loesen_t.py
import asyncio, os
from playwright.async_api import async_playwright
G = os.environ.get('GAME', '/home/claude/src/game.html')
JS = r"""async () => { const o = {}, W = ms => new Promise(r => setTimeout(r, ms)), Z = AUFR.zahl; let D = document.createElement('div'); D.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.append(D);
  const mk = () => { const e = document.createElement('i'); e.style.cssText = 'display:block;width:9px;height:9px;background:red'; D.append(e); return e; }, op = e => +getComputedStyle(e).opacity, tr = e => getComputedStyle(e).transform;
  const a = mk(), b = mk(), c = mk(), d = mk(), e = mk(); let fin = 0;
  const A = a.animate([{opacity:0}, {opacity:.5}], 200), B = b.animate([{opacity:1}, {opacity:.3}], {duration:200, fill:'forwards'}), C = c.animate([{transform:'rotate(0deg)'}, {transform:'rotate(360deg)'}], {duration:3000, iterations:Infinity}), E = d.animate([{opacity:0}, {opacity:1}], 14000); E.finished.then(() => fin++);
  const P = e.animate([{opacity:1}, {opacity:.2}], {duration:1000, fill:'forwards'}); P.finish();
  const figs = [...document.querySelectorAll('#playerSide svg.hr-fig')], stand = s => [...s.querySelectorAll('[data-hp]')].map(x => getComputedStyle(x).transform).join('|'); o.figuren = figs.length; const T = figs[0], v = T.parentNode, n = T.nextSibling; HR6.play(T, 'death', {hold:true, end:true}); await W(300); const tot = stand(T);
  T.remove(); c.remove(); d.remove(); e.remove(); await W(13000);
  o.fertigGeloest = A.effect === null; o.endbildBleibt = !!B.effect && Math.abs(op(b) - .3) < .01; o.endlosGeloest = C.effect === null; o.laufendeBleibt = !!E.effect; o.weggehaengtGeloest = P.effect === null;
  v.insertBefore(T, n); D.append(c, d, e); await W(120); o.totSofort = stand(T) === tot; await W(2600); o.totDanach = stand(T) === tot; o.endlosLaeuft = !!C.effect && C.playState === 'running'; const r1 = tr(c); await W(200); o.dreht = r1 !== tr(c); o.endbildZurueck = !!P.effect && Math.abs(op(e) - .2) < .01; o.versprechen = fin === 1;
  const f = () => figs.slice(1).map(stand), x = f(); await W(900); const y = f(); o.andereAtmen = figs.length < 2 || x.some((q, i) => q !== y[i]); o.wieder = Z.wieder >= 3;
  if(typeof gc === 'function'){ let R = []; (() => { for(let i = 0; i < 40; i++){ const q = mk(); q.animate([{opacity:0}, {opacity:1}], {duration:50, fill:'both'}); R.push(new WeakRef(q)); q.remove(); } })(); await W(14000); await gc({type:'major', execution:'async'}); await W(200); o.frei = R.filter(q => !q.deref()).length >= 38; }
  D.remove(); return o; }"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--js-flags=--expose-gc', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width':1280, 'height':720}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200]))
    await pg.goto('file://' + os.path.abspath(G)); await pg.wait_for_timeout(2000)
    await pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'sim_bot.js'))
    await pg.evaluate("""async () => { dispatch({t:'start', seed:5, roles:{knight:'host', mage:'host', brawler:'host'}, party:['knight', 'mage', 'brawler'], specs:{knight:'templar', mage:'elemental', brawler:'knockout'}, mode:'solo', difficulty:'normal', diffMods:[], dm:1});
      for(let i = 0; i < 200 && S.phase !== 'hero'; i++){ await new Promise(r => setTimeout(r, 100)); if(busy() || S.phase === 'hero') continue; try { botDigest(); const a = botStep(0); if(a) botApply(a); } catch(e){} } }""")
    o = await pg.evaluate(JS); schlecht = [k for k, v in o.items() if v is False]; print(o); print('Phase', await pg.evaluate('S.phase'), 'Seitenfehler', err[:4]); print('ERGEBNIS', 'alles ok' if not schlecht and not err and o['figuren'] else 'FEHLER ' + ', '.join(schlecht)); await b.close()
asyncio.run(main())
