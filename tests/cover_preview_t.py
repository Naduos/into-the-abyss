"""Cover-Vorschau (Deadeye) bleibt nach Angriff und nach Koop-Resync/Spielstand (c3SnapApply), Zahl == echter Cover-Schaden.
Befund 20.12.: nach einem Angriff auf den Dust Devil war die Cover-Schadensvorschau weg, der Schuss kam trotzdem.
Ursache: cvSim merkte das Ergebnis nach Gegner-Objekt; nach c3SnapApply (Resync) neue Objekte mit gleicher Signatur -> Map fand nichts.
usage: GAME=/tmp/cvp/g.html python3 tests/cover_preview_t.py [bild.png]"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ach_lib
SHOT = sys.argv[1] if len(sys.argv) > 1 else ''
SETUP = """(async()=>{ const cl = id => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === id));
  const P = ['celestial','popidol','deadeye','drunkmaster'];
  await TT.boot(P.map(cl), {specs:P}); await TT.idle();
  const _se = spawnEnemies; spawnEnemies = function(){ const r = _se.apply(this, arguments); r.list = ['scarabshield','needlecactus','dustdevil'].map(k => makeEnemy(BT[k], 1)); r.special = null; return r; };
  try { await TT.fight('normal', {biome:'desert', room:5}); } finally { spawnEnemies = _se; } await TT.idle();
  heroList().forEach(h => { h.maxHp = h.hp = 200; });
  const K = S.heroes.brawler, R = S.heroes.ranger; deGive(R, K, 10);
  window.DDk = () => S.enemies.find(x => x.key === 'b_dustdevil');
  window.SEG = x => { const d = x.el && x.el.querySelector('.hpdot.decov'); return d && d.classList.contains('on') ? +parseFloat(d.style.width).toFixed(2) : 0; };
  window.FIX = () => { for(const x of alive()){ x.intent = {name:'Hit', dmg:3, atk:'normal', hits:1, tgt:K.id}; x.intentDone = false; } const D = DDk(); D.hp = 24; D.intent = {name:'Gale Bolt', dmg:11, atk:'normal', hits:1, tgt:K.id}; for(const x of alive()) updateUnit(x); };
  FIX(); return S.enemies.map(e => e.key).join(); })()"""
STATE = """(()=>{ const D = DDk(); for(const x of alive()) updateUnit(x); const P = deCoverPlan().get(D);
  return {seg:SEG(D), shot:P ? P.shot : null, hp:D.hp, max:D.maxHp}; })()"""
res = []
def chk(n, ok, info=''):
    res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (' | ' + str(info) if info != '' else ''), flush=True)
async def main():
    p, b, pg, errs = await ach_lib.launch()
    E = pg.evaluate
    print(await E(SETUP))
    s0 = await E(STATE)
    chk('Vorschau vor dem Angriff', s0['seg'] > 0 and s0['shot'] == 10, s0)
    # echter Angriff eines Helden auf den Dust Devil
    await E("""(async()=>{ const h = S.heroes.mage, D = DDk(); h.energy = 3; const c = newCard('holyspark'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id, target:D.id}); await TT.idle(); await sleep(60); })()""")
    s1 = await E(STATE)
    chk('Vorschau nach dem Angriff', s1['seg'] > 0 and s1['shot'] == 10 and s1['hp'] < 24, s1)
    # Koop-Resync / Spielstand: Zustand wird als Snapshot neu aufgebaut (neue Objekte, gleiche Werte)
    r = await E("""(async()=>{ const D0 = DDk(); const ok = c3SnapApply(c3SnapTake()); await TT.idle(); await sleep(80); return {ok, same:DDk() === D0}; })()""")
    s2 = await E(STATE)
    chk('Vorschau nach Resync (neue Objekte)', r['ok'] and not r['same'] and s2['seg'] == s1['seg'] and s2['shot'] == 10, [r, s2])
    if SHOT:
        await E("[...document.querySelectorAll('button')].filter(x => /No thanks/.test(x.textContent) && x.offsetParent).forEach(x => x.click())")
        await pg.wait_for_timeout(600)
        await E("document.querySelectorAll('.banner').forEach(x=>x.style.display='none')")
        bar = await pg.query_selector('#enemySide .unit:last-child .hp')
        if bar: await bar.hover(); await pg.wait_for_timeout(500)
        await pg.screenshot(path=SHOT)
    # echter Gegnerzug: Cover-Schaden am Dust Devil == Vorschau
    real = await E("""(async()=>{ const D = DDk(), L = []; const f = deCoverShot;
      deCoverShot = async function(hero, e){ const h0 = e.hp; const r = await f.apply(this, arguments); if(e === D) L.push(h0 - Math.max(0, e.hp)); return r; };
      try { for(const h of heroList()) if(!h.dead) dispatch({t:'end', h:h.id}); for(let i = 0; i < 400 && S.phase === 'hero'; i++) await sleep(25); await TT.idle(); } finally { deCoverShot = f; }
      return L; })()""")
    chk('echter Cover-Schaden == Vorschau', real == [s2['shot']], {'real':real, 'prev':s2['shot']})
    chk('keine JS-Fehler', not errs, errs[:3])
    await b.close(); await p.stop()
    print('ALL OK' if all(res) else 'FAILED'); sys.exit(0 if all(res) else 1)
asyncio.run(main())
