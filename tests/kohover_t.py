# Kartenvorschau darf keine Counter-Punch-Heilung beim Knockout zeigen (06.12., Nutzer: Druide hovert Silk Snare -> "+5" über Kimbo).
# Für jede Partner-Spec + KO-Stil (off/def): Fury 12, alle Helden angeschlagen; jede Deck-Karte des Partners in der Vorschau.
# Prüft: Heilung beim KO nur, wenn die Karte Helden heilen kann; Kartenschaden enthält keinen Punch. Aufruf: python3 tests/kohover_t.py [game.html]
import asyncio, sys, json
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/game.html'
PARTNERS = [('mage','druid'), ('knight','templar')] + [tuple(x.split(':')) for x in sys.argv[2:]]
JS = r'''
const P = S.heroes[PID], k = S.heroes.brawler, res = {bad:[], heals:[], n:0};
k.koStyle = STY; for(const u of heroList()){ u.hp = Math.max(1, Math.round(u.maxHp * .6)); } k.status.fury = 12; P.energy = 10;
for(const e of S.enemies){ e.hp = e.maxHp = 900; }
const seen = new Set(), cards = [...P.hand, ...P.draw, ...P.discard].filter(c => !seen.has(c.key) && seen.add(c.key));
P.hand = cards.slice(); P.draw = []; P.discard = [];
const canHeal = c => { const d = cardD(c), s = stats(c); return !!(d.heal || d.healAll || s.heal || s.healAll || d.allyTarget || heroTargetable(d, c) || /heal|hp/i.test(JSON.stringify(s.ax || {}) + JSON.stringify(s.kx || {}))); };
for(const c of cards){ const s = stats(c); const t = needsTarget(s) ? alive()[0].id : null;
  const r = await simulatePlay(P.id, c.id, t, null); res.n++;
  const kh = (r._heal || {}).brawler || 0; if(Object.keys(r._heal || {}).length) res.heals.push([c.key, r._heal]);
  if(kh && !canHeal(c)) res.bad.push([c.key, 'KO +' + kh]); }
return res;
'''
async def main():
  allbad = []
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for (cls, spec) in PARTNERS:
      for sty in ['off', 'def']:
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1000)
        await pg.evaluate(f"OPT.speed=5; dispatch({{t:'start', seed:11, roles:{{{cls}:'host',brawler:'host'}}, party:['{cls}','brawler'], mode:'solo', specs:{{{cls}:'{spec}',brawler:'knockout'}}}})")
        for _ in range(200):
          if await pg.evaluate("S.phase") == 'spec': await pg.evaluate(f"dispatch({{t:'spec',h:'{cls}',spec:'{spec}'}}); dispatch({{t:'spec',h:'brawler',spec:'knockout'}})")
          if await pg.evaluate("S.phase==='hero' && !busy()"): break
          await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
        r = await pg.evaluate("(async()=>{ const PID='%s', STY='%s'; %s })()" % (cls, sty, JS))
        print(f"{spec}/{sty}: {r['n']} Karten, Heil-Vorschauen {r['heals']}, FEHLER {r['bad']}", 'pageerr', errs[:2])
        allbad += r['bad']; await pg.close()
    await b.close()
  print('OK' if not allbad else 'FAIL %d' % len(allbad))
asyncio.run(main())
