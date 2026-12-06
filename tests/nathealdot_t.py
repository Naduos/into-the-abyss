# Regression 06.12.: Nature's Healing (Wald-Affix, jede cleanseEvery-te Runde) darf jeden Debuff (auch Poison/Burn) nur EINMAL halbieren (vorher: Schluessel doppelt in HERO_DEBUFF_KEYS+ENEMY_DEBUFFS -> 29 Poison wurde 7).
# Prueft Runde 39/40/41/60 (und 5er-Takt) fuer Gegner und Held.  GAME_URL=file:///... optional.
import asyncio, sys, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = r"""(async (start) => {
  FASTFWD = true; OPT.speed = 50; S.affix = 'naturesHealing';
  const wait = async () => { for(let i = 0; i < 2000 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const h = S.heroes[S.party[0]], e = S.enemies.find(x => !x.dead), every = AFX().cleanseEvery, out = [];
  e.maxHp = e.hp = 99999; h.maxHp = h.hp = 99999; S.round = start;
  Object.assign(e.status, {poison:30, burn:30, weak:8}); Object.assign(h.status, {poison:30, burn:30, weak:8});
  for(let r = 0; r < 3; r++){
    h.hp = 99999; e.hp = 99999; h.block = 0;
    const b = {ep:e.status.poison|0, eb:e.status.burn|0, ew:e.status.weak|0, hp:h.status.poison|0, hb:h.status.burn|0, hw:h.status.weak|0};
    dispatch({t:'end', h:h.id}); await wait();
    for(let k = 0; k < 300 && !(S.phase === 'hero' && !busy()); k++) await new Promise(r => setTimeout(r, 20));
    const a = {ep:e.status.poison|0, eb:e.status.burn|0, ew:e.status.weak|0, hp:h.status.poison|0, hb:h.status.burn|0, hw:h.status.weak|0};
    out.push({round:S.round, cleanse:S.round % every === 0, b, a});
  }
  return {every, out};
})"""
async def main():
  bad = []
  async with async_playwright() as p:
    for start in (38, 39, 40, 59):
      b, pg, errs = await r40.boot(p, party=['knight'], seed=7)
      r = await pg.evaluate(JS + "(%d)" % start); await b.close()
      for s in r['out']:
        B, A = s['b'], s['a']
        for k in ('ep','eb','hp','hb','ew','hw'):  # im Reinigungs-Takt hoechstens einmal halbiert (+Rundenabbau/Rundung), sonst nur normaler Abbau
          if s['cleanse'] and B[k] >= 4:
            if A[k] < B[k] // 2 - 2: bad.append((s['round'], k, 'mehrfach halbiert', B[k], A[k]))
            if A[k] > B[k] // 2 + 2 and k[1] == 'w': bad.append((s['round'], k, 'nicht halbiert', B[k], A[k]))
          elif not s['cleanse'] and B[k] - A[k] > 2: bad.append((s['round'], k, B[k], A[k]))
        print(start, s['round'], s['cleanse'], B, '->', A)
      if errs: bad.append(('errs', errs[:2]))
  print('OK' if not bad else 'FAIL %s' % bad)
asyncio.run(main())
