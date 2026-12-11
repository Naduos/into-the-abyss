import sys, os, asyncio, json; sys.path.insert(0, '/home/claude/dev/tests')
import r40
from playwright.async_api import async_playwright
JS = r"""async (cases) => {
  FASTFWD = true; OPT.speed = 80;
  const H = heroList()[0], out = [];
  const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  let sc = document.getElementById('gemScreen'); if(sc) sc.classList.remove('show');
  for(let [k, vname, gt, tier, pre] of cases){
    const c = newCard(k); c.upgraded = vname.includes('U'); c.foil = vname.includes('F'); c.gems = gt ? [{type:gt, tier}] : []; H.deck.push(c);
    S.enemies.forEach(e => { e.hp = e.maxHp = 3000; e.status = {}; e.dead = false; e.block = 0; });
    const E = S.enemies[0];
    H.energy = 0; H.status = {}; H.block = 0; H.maxHp = 200; H.hp = (pre && pre._low) ? 40 : 100; if(pre) pre = {...pre}; if(pre) delete pre._low; Object.assign(E.status, pre || {}); H.hand = [c]; H.discard = []; H.draw = []; for(let i = 0; i < 12; i++) H.draw.push(newCard('strike' in CARDS ? 'strike' : H.deck[0].key));
    if(H.m2){ H.m2.tax = 0; H.m2.skillDisc = 0; H.m2.disc2 = 0; }
    H.turnPlayed = {}; H.cardsTurn = 0; S.actor = H; S.phase = 'hero';
    const s = stats(c), cost = s.cost; H.energy = cost; const sd = JSON.parse(JSON.stringify({dmg:s.dmg, hits:s.hits, block:s.block, blockAll:s.blockAll, heal:s.heal, healAll:s.healAll, draw:s.draw, wa:s.weakAll, energy:s.energy, weak:s.weak, vuln:s.vuln, poison:s.poison, burn:s.burn, ice:s.ice, mark:s.mark, guard:s.guard, power:s.power, thorns:s.thorns, selfDmg:s.selfDmg, ax:s.ax, kx:s.kx, buff:s.buff}));
    const hp0 = E.hp, e0 = H.energy, h0 = H.hp;
    let err = null; try { await playCard(H, 0, CARDS[k].allyTarget || CARDS[k].selfOnly ? H : E); await wait(); } catch(e){ err = String(e); }
    const st = {}; for(const x of ['weak','vuln','poison','burn','ice','mark']) st[x] = E.status[x] || 0;
    const hs = {}; for(const x of ['guard','power','thorns','momentum']) hs[x] = H.status[x] || 0;
    out.push({k, v:vname, gt:gt || '-', tier, exp:sd, err, act:{hpLoss:hp0 - E.hp, energy:H.energy - e0 + cost, heroHp:H.hp - h0, block:H.block, hand:H.hand.length, ...st, hs, est:Object.fromEntries(Object.entries(E.status).filter(([a, b]) => typeof b === 'number')), hbuff:Object.fromEntries(Object.entries(H.status).filter(([a, b]) => typeof b === 'number'))}, gam:c.gamLast || null});
    H.deck.pop();
  }
  return out; }"""
CARDS0 = [('cheapshot',[]),('dirtytrick',[]),('manaflow',[]),('ironjaw',[]),('giftfury',[]),('giftsteel',[]),('chokehold',[]),('gifthunt',[]),('giftvenom',[]),('giftelements',[]),('icebath',[]),('evade',[]),('curfew',[]),('smokebomb',[]),('smite',[]),('venomfang',[]),('battlerhythm',[]),('retribution',[]),('handdivine',[])]
CARDS = [('throatslit',[]),('embershot',[]),('frostneedle',[]),('taintneedle',[]),('wildcharge',['_low']),('bloodfeast',['_low']),('warpath',['_low']),('bloodforblood',['_low']),('de_signal',[]),('de_sentry',[]),('healingrain',[]),('raveninsight',[])]
GEMS = [(None,0),('openergem',3),('openergem',6),('bloodpactgem',2),('bloodpactgem',5),('gamblegem',4),('damage',3),('protection',3)]
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['knight'], seed=7, specs={'knight':'templar'})
        cases = []
        for k,_ in CARDS:
            pass
        for k,_ in CARDS:
            if k not in (await pg.evaluate("Object.keys(CARDS)")): print('missing', k); continue
            pre = {'_low':1} if '_low' in _ else {}
            for vn in ('N','FU'):
                for g,t in GEMS: cases.append([k, vn, g, t, pre])
        res = await pg.evaluate(JS, cases)
        json.dump({'res':res,'errs':errs[:10]}, open(sys.argv[1],'w'))
        print(len(res), 'errs', errs[:3]); await b.close()
asyncio.run(main())
