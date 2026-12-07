import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const cheer = () => sgS(I).cheer, setCh = n => { sgS(I).cheer = n; };
  const spotId = () => (S.sgSpot||[]).slice();
  ok('start spot on someone', spotId().length === 1, spotId());
  // A. Guest Spot
  setCh(12); let c0 = cheer();
  await T.play(I.id, 'sgguestspot', {}, G.id);
  ok('A guest spot status 1', T.st(G,'sgSpotT') === 1, G.status);
  ok('A in spot', sgInSpot(G));
  ok('A cheer +1 card +1', cheer() === c0 + 2, [c0, cheer()]);
  ok('A star bonus for timed hero = idol bonus', sgStarBonus(G) === Math.floor(cheer()/sgStarPer(I)), [sgStarBonus(G), cheer()]);
  await T.play(I.id, 'sgguestspot', {}, G.id);
  ok('A stacking 2', T.st(G,'sgSpotT') === 2, G.status);
  const before = I.hand.length; await T.play(I.id, 'sgguestspot', {}, I.id);
  ok('A idol target rejected', !T.st(I,'sgSpotT'), I.status);
  ok('A no hero got timed', !T.st(K,'sgSpotT'));
  // foil / upgrade
  await T.play(I.id, 'sgguestspot', {foil:true}, M.id);
  ok('A foil 2 rounds', T.st(M,'sgSpotT') === 2, M.status);
  // J. all spotlight heroes get bonus
  const all = sgSpotAll().map(u => u.id);
  ok('J spot set = main + timed', all.includes(K.id) && all.includes(G.id) && all.length >= 2, all);
  for(const u of sgSpotAll()) if(u.spec!=='popidol') ok('J bonus '+u.id, sgStarBonus(u) === Math.floor(cheer()/sgStarPer(I)), [sgStarBonus(u)]);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        for o in r: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
