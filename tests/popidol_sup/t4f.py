import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const cheer = () => sgS(I).cheer, setCh = n => { sgS(I).cheer = n; };
  const hpAll = () => { for(const u of heroList()){ u.hp = u.maxHp; u.block = 0; } for(const e of S.enemies){ e.maxHp = e.hp = 9999; } };
  const clearSpot = () => { for(const u of heroList()){ delete u.status.sgSpotT; delete u.status.sgStarMade; } };
  hpAll();
  // F. Residency
  clearSpot(); setCh(15); await T.play(I.id, 'sgresidency', {}, null);
  ok('F status 15', T.st(I,'sgResid') === 15, I.status);
  setCh(15); G.status.sgSpotT = 2; sgSpotTTick();
  ok('F cheer>=15 holds', T.st(G,'sgSpotT') === 2, G.status);
  setCh(14); sgSpotTTick();
  ok('F cheer<15 ticks', T.st(G,'sgSpotT') === 1, G.status);
  sgSpotTTick(); ok('F ends', !T.st(G,'sgSpotT'));
  // second copy lowers by 2
  await T.play(I.id, 'sgresidency', {}, null);
  ok('F 2nd copy needs 13', sgResidNeed(I) === 13, sgResidNeed(I));
  const cu = T.mk('sgresidency', {upgraded:true}), cf = T.mk('sgresidency', {foil:true, upgraded:true});
  ok('F up 10 / fu 8', stats(cu).ax.piT === 10 && stats(cf).ax.piT === 8, [stats(cu).ax.piT, stats(cf).ax.piT]);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        for o in r: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
