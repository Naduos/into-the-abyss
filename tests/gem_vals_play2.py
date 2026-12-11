import sys, os, asyncio, json; sys.path.insert(0, '/home/claude/dev/tests')
import r40
from playwright.async_api import async_playwright
JS = r"""async (cases) => {
  FASTFWD = true; OPT.speed = 80;
  const H = heroList()[0], out = [];
  const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  for(const [k, vname, gt, tier, ct] of cases){
    const c = newCard(k); c.upgraded = vname.includes('U'); c.foil = vname.includes('F'); c.gems = gt ? [{type:gt, tier}] : []; H.deck.push(c);
    S.enemies.forEach(e => { e.hp = e.maxHp = 3000; e.status = {}; e.dead = false; e.block = 0; });
    H.maxHp = 200; H.hp = 100; H.status = {}; H.block = 0; H.hand = [c]; H.discard = []; H.draw = []; for(let i = 0; i < 12; i++) H.draw.push(newCard('strike' in CARDS ? 'strike' : H.deck[0].key));
    H.turnPlayed = {}; H.cardsTurn = ct || 0; S.actor = H; S.phase = 'hero'; if(H.sanity != null) H.sanity = 30; H.depth = 0;
    const s = stats(c); H.energy = s.cost; const L = gmvList(s).map(x => x.join(':'));
    let err = null; try { await playCard(H, 0, CARDS[k].allyTarget || CARDS[k].selfOnly ? H : S.enemies[0]); await wait(); } catch(e){ err = String(e); }
    const hs = Object.fromEntries(Object.entries(H.status).filter(([a, b]) => typeof b === 'number' && b));
    out.push({k, v:vname, gt:gt || '-', L, err, energy:H.energy, hand:H.hand.length, hp:H.hp, hs, es:Object.fromEntries(Object.entries(S.enemies[0].status).filter(([a, b]) => typeof b === 'number' && b)), res:{sanity:H.sanity, depth:H.depth, gold:H.gold}});
    H.deck.pop(); }
  return out; }"""
K = ['sgwarmup','sw_gatheringclouds','th2_rabbitsfoot','contamblood','venomprep','bloodletting','callfrombelow','clarity','ko_showboat','ko_crowd','gifthunt','ko_focus','handwraps','ko_gloves','dropguard']
GEMS = [(None,0),('openergem',6),('bloodpactgem',5)]
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['knight'], seed=7, specs={'knight':'templar'})
        keys = set(await pg.evaluate("Object.keys(CARDS)")); cases = []
        for k in K + ['killingrhythm','danceofdeath']:
            if k not in keys: print('missing', k); continue
            for vn in ('N','FU'):
                for g,t in GEMS: cases.append([k, vn, g, t, 4 if k in ('killingrhythm','danceofdeath') else 0])
        res = await pg.evaluate(JS, cases)
        json.dump(res, open(sys.argv[1],'w')); print(len(res), errs[:3]); await b.close()
asyncio.run(main())
