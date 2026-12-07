# Regressionstest Energy-/Infinite-Gem (07.12.): echter Kampf, Kosten und Energie vorher/nachher.
# 1) Knockout Foil/Foil+Upgrade (ko_cover, ko_turtle, ko_bigtalk, ko_unleash): Infinite senkt die Kosten (KOV_KEEPCOST).
# 2) Eldritch Restraint: Energy-Gem gesperrt (Corrupted Mind nimmt alle Energie), Infinite erlaubt.
# 3) Thousand Eyes / Mana Flow / Celestial Mend: beide Gems wirken.
# Aufruf: GAME_URL=file:///pfad/g.html python3 tests/gem_energy_infinite_t.py
import sys, os, asyncio; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import r40
from playwright.async_api import async_playwright
JS = r"""async ([sub, cases]) => {
  FASTFWD = true; OPT.speed = 80;
  const H = heroList().find(h => h.spec === sub), out = [];
  const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  for(const [k, u, f, gt] of cases){
    const c = newCard(k); c.upgraded = !!u; c.foil = !!f; c.gems = gt ? [{type:gt, tier:5}] : []; H.deck.push(c);
    S.enemies.forEach(e => { e.hp = e.maxHp = 3000; e.status = {}; e.dead = false; });
    H.energy = 4; H.status = {}; H.hand = [c]; H.discard = []; H.draw = []; for(let i = 0; i < 5; i++) H.draw.push(newCard(H.deck[0].key));
    if(H.m2){ H.m2.tax = 0; H.m2.skillDisc = 0; H.m2.disc2 = 0; } if(H.sanity != null) H.sanity = 30;
    H.turnPlayed = {}; S.actor = H; S.phase = 'hero';
    const cost = stats(c).cost, e0 = H.energy;
    await playCard(H, 0, CARDS[k].allyTarget ? H : S.enemies[0]); await wait();
    out.push({k, v:(u ? 'U' : '') + (f ? 'F' : '') || 'N', gt:gt || '-', cost, spent:e0 - H.energy});
    H.deck.pop();
  }
  return out; }"""
V = [(0, 0), (1, 0), (0, 1), (1, 1)]
async def run(p, cls, sub, keys):
    b, pg, errs = await r40.boot(p, party=[cls, 'knight' if cls != 'knight' else 'mage'], specs={cls: sub}, seed=7)
    cases = [[k, u, f, g] for k in keys for u, f in V for g in (None, 'infinite', 'energy')]
    r = await pg.evaluate(JS, [sub, cases]); extra = None
    if sub == 'acolyte':
        extra = await pg.evaluate("(()=>{const c=newCard('eldritchrestraint');c.gems=[];return [canSocket(c,{type:'energy',tier:5}),canSocket(c,{type:'infinite',tier:5})]})()")
    await b.close(); return r, extra, errs
async def main():
    fails = []
    async with async_playwright() as p:
        for cls, sub, keys in [('brawler', 'knockout', ['ko_cover', 'ko_turtle', 'ko_bigtalk', 'ko_unleash']),
                               ('eldritch', 'acolyte', ['thousandeyes']), ('mage', 'celestial', ['manaflow', 'celmend'])]:
            r, extra, errs = await run(p, cls, sub, keys)
            if errs: fails.append(f'{sub} JS-Fehler {errs[:2]}')
            base = {(x['k'], x['v']): x for x in r if x['gt'] == '-'}
            for x in r:
                b0 = base[(x['k'], x['v'])]
                if x['gt'] == 'infinite' and not (x['cost'] == max(0, b0['cost'] - 1) and x['spent'] == b0['spent'] - 1 and b0['cost'] > 0):
                    fails.append(f"Infinite {x['k']} {x['v']}: Kosten {b0['cost']}->{x['cost']}, Energie {b0['spent']}->{x['spent']}")
                if x['gt'] == 'energy' and x['spent'] != b0['spent'] - 1 and not (b0['spent'] < 0):
                    fails.append(f"Energy {x['k']} {x['v']}: Energieverbrauch {b0['spent']}->{x['spent']}")
            if extra is not None and not (extra[0] and not extra[1]):
                fails.append(f'Eldritch Restraint canSocket energy/infinite: {extra}')
            print(sub, len(r), 'Faelle')
    print('FAIL' if fails else 'OK', *fails, sep='\n')
    sys.exit(1 if fails else 0)
asyncio.run(main())
