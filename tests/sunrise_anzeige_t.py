"""31.12. (Nutzer): Slow Sunrise muss am Statussymbol zeigen, dass der Wert steigt, und immer den naechsten Wert (Hover = Vorschau = wirklicher Schaden).   GAME=/tmp/x/g.html python3 tests/sunrise_anzeige_t.py [bildordner]"""
import asyncio, os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ach_lib as A
JS = r"""async () => { const out = [], W = m => new Promise(r => setTimeout(r, m)); window.__sl = () => {};
  await TT.boot(['mage', 'knight'], {specs:['celestial', 'templar']}); await TT.fight('fight', {biome:'forest', room:3}); OPT.speed = 1; OPT.tips = 0; document.querySelectorAll('#tipBox button').forEach(b => b.click());
  const e = S.enemies.find(x => !x.dead), h = S.heroes.mage, k = S.heroes.knight; e.maxHp = e.hp = 400; k.hp = Math.max(1, k.maxHp - 40);
  const tip = (u, s) => { const x = u.el.querySelector('.statuses .s-' + s); return x ? (x.dataset.tip || '') : ''; }, pf = (u, s) => !!u.el.querySelector('.statuses .s-' + s + ' .sr-up');
  const zeil = (u, s) => { const x = u.el.querySelector('.statuses .s-' + s), d = document.createElement('div'); d.innerHTML = decodeURIComponent(x && x.dataset.tiph || ''); return [...d.querySelectorAll('.zgt>div')].map(z => z.querySelector('span').textContent + ' ' + z.querySelector('em').textContent).join(', '); };
  const setz = (u, f, ns) => { u[f] = ns.map(([n, left, c3step]) => ({n, left, by:'mage', ...(c3step ? {c3step} : {})})); (f === 'm2dot' ? m2DotStatus : m2HotStatus)(u); };
  setz(e, 'm2dot', [[5, 4, 3]]); setz(k, 'm2hot', [[3, 4, 2]]); await W(500);
  out.push(['Gegner Start 5/8/11/14', /5 \/ 8 \/ 11 \/ 14/.test(tip(e, 'radiance')) && pf(e, 'radiance'), tip(e, 'radiance')]); out.push(['Held Start 3/5/7/9', /3 \/ 5 \/ 7 \/ 9/.test(tip(k, 'hot')) && pf(k, 'hot'), tip(k, 'hot')]);
  if(window.BILD) await window.bild('start');
  for(const [w, t] of [[5, '8 / 11 / 14'], [8, '11 / 14'], [11, '14']]){ const v = e.hp + (e.block || 0); m2EnemyTick(e); await W(300); const d = v - e.hp - (e.block || 0); out.push(['Tick ' + w, d === w && e.status.radiance === +t.split(' ')[0] && tip(e, 'radiance').includes(t) && pf(e, 'radiance') === t.includes('/'), d + ' Schaden, Status ' + e.status.radiance + ', ' + tip(e, 'radiance')]); if(window.BILD && w === 5) await window.bild('nach1'); }
  m2EnemyTick(e); await W(300); out.push(['danach weg', !e.status.radiance && !tip(e, 'radiance'), '']);
  setz(e, 'm2dot', [[5, 3, 3], [4, 2, 0]]); await W(300); out.push(['mit zweitem Burn 9/12/11', tip(e, 'radiance').includes('9 / 12 / 11'), tip(e, 'radiance')]);
  setz(e, 'm2dot', [[4, 2, 0]]); await W(300); out.push(['ohne Anstieg unveraendert', !pf(e, 'radiance') && /takes 4 damage at the start of its turn|Takes 4 damage/i.test(tip(e, 'radiance')), tip(e, 'radiance')]);
  setz(e, 'm2dot', [[11, 2, 3], [8, 3, 3], [8, 3, 0], [5, 2, 0]]); setz(k, 'm2hot', [[3, 4, 2], [4, 2, 0]]); await W(300); out.push(['Zeilen je Zug', zeil(e, 'radiance') === 'Next turn 32, In 2 turns 38, In 3 turns 22' && zeil(k, 'hot') === 'Next turn 7, In 2 turns 9, In 3 turns 7, In 4 turns 9', zeil(e, 'radiance') + ' / ' + zeil(k, 'hot')]); if(window.BILD) await window.bild('zeilen');
  setz(e, 'm2dot', [[14, 1, 3]]); await W(300); out.push(['ein Zug', zeil(e, 'radiance') === 'Next turn 14', zeil(e, 'radiance')]);
  return out; }"""
async def main():
    p, b, pg, errs = await A.launch(); await pg.goto('file://' + A.GAME); await pg.wait_for_timeout(1500); await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS); O = sys.argv[1] if len(sys.argv) > 1 else ''
    async def bild(n):
        for w, s in (('gegner', '.unit.enemy .s-radiance'), ('held', '.unit.player .s-hot')):
            l = pg.locator(s).first; await l.hover(force=True); await pg.wait_for_timeout(900); q = await l.bounding_box(); await pg.screenshot(path=f'{O}/sunrise_{w}_{n}.png', clip={'x':max(0, min(740, q['x'] - 260)), 'y':max(0, min(390, q['y'] - 170)), 'width':540, 'height':330})
    if O: os.makedirs(O, exist_ok=True); await pg.expose_function('bild', bild); await pg.evaluate('window.BILD = 1')
    R = await pg.evaluate(JS); bad = sum(not o for _, o, _ in R)
    for n, o, w in R: print('OK  ' if o else 'FAIL', n, w[:300])
    print('ERGEBNIS', 'FAIL' if bad else 'alles ok', errs[:3]); await b.close(); await p.stop(); sys.exit(1 if bad else 0)
asyncio.run(main())
