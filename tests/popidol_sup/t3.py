import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const cheer = () => sgS(I).cheer, setCh = n => { sgS(I).cheer = n; };
  const hpAll = () => { for(const u of heroList()){ u.hp = u.maxHp; } for(const e of S.enemies){ e.maxHp = e.hp = 9999; } };
  hpAll();
  // B. duration + tick: 1 round guest spot ends at start of next round
  setCh(4);
  await T.play(I.id, 'sgguestspot', {}, G.id);
  await T.play(I.id, 'sgextset', {}, null);   // +1 round -> 2
  ok('B ext set 2 rounds', T.st(G,'sgSpotT') === 2, G.status);
  await T.play(I.id, 'sgguestspot', {}, K.id);   // K 1 round
  const r1 = S.round; await T.endRound(); hpAll();
  ok('B round advanced', S.round === r1 + 1, [r1, S.round]);
  ok('B G 1 left', T.st(G,'sgSpotT') === 1, G.status);
  ok('B K ended', !T.st(K,'sgSpotT') && !sgInSpot(K) || (S.sgSpot||[]).includes(K.id), K.status);
  await T.endRound(); hpAll();
  ok('B G ended after 2 rounds', !T.st(G,'sgSpotT'), G.status);
  // C. Extended Set gating
  setCh(1); const hand0 = I.hand.length;
  const cc = T.give(I.id, 'sgextset'); I.energy = 5;
  ok('C blocked reason', c30BlockReason(I, stats(cc)) === 'Needs 2 Cheer', c30BlockReason(I, stats(cc)));
  dispatch({t:'play', h:I.id, card:cc.id, target:null}); await T.wait();
  ok('C not played w/o cheer', I.hand.includes(cc) && cheer() === 1, [cheer(), I.hand.includes(cc)]);
  setCh(5); dispatch({t:'play', h:I.id, card:cc.id, target:null}); await T.wait();
  ok('C played with cheer: -2 +1', !I.hand.includes(cc) && cheer() === 4, cheer());
  // D. Pass the Mic only main
  await T.play(I.id, 'sgguestspot', {}, M.id);   // M timed 1
  const main0 = (S.sgSpot||[])[0]; const old = S.heroes[main0];
  const tgt = [K,G,M].find(u => u.id !== main0 && !T.st(u,'sgSpotT')) ;
  await T.play(I.id, 'sgpassmic', {}, tgt.id);
  ok('D main moved', (S.sgSpot||[]).length === 1 && S.sgSpot[0] === tgt.id, S.sgSpot);
  if(old && old.spec !== 'popidol') ok('D old has 2 timed', T.st(old,'sgSpotT') === 2, old.status);
  ok('D M timed untouched', T.st(M,'sgSpotT') >= 1 || M === tgt, M.status);
  await T.play(I.id, 'sgpassmic', {foil:true}, old && old.id !== I.id ? old.id : K.id);
  // E. Showstopper
  for(const u of [K,G,M]) delete u.status.sgSpotT; for(const u of [K,G,M]) u.block = 0;
  K.status.sgSpotT = 2; G.status.sgSpotT = 3; M.status.sgSpotT = 1;
  await T.play(I.id, 'sgshowstop', {}, M.id);
  ok('E block 5*6=30 on target', M.block === 30, M.block);
  ok('E others no block', K.block === 0 && G.block === 0, [K.block, G.block]);
  ok('E all ended', !T.st(K,'sgSpotT') && !T.st(G,'sgSpotT') && !T.st(M,'sgSpotT'));
  K.block = 0; K.status.sgSpotT = 1; G.status.sgSpotT = 2;
  await T.play(I.id, 'sgshowstop', {upgraded:true, foil:true}, K.id);
  ok('E FU block 11*3=33', K.block === 33, K.block);
  // M. Big Reveal
  M.status.sgSpotT = 3; I.energy = 0; M.energy = 2; const e0 = M.energy;
  await T.play(I.id, 'sgbigreveal', {}, M.id);
  ok('M energy +2 (max2)', M.energy === Math.max(e0, 0) + 2 || M.energy === 4, M.energy);
  ok('M ended', !T.st(M,'sgSpotT'));
  const cb = T.give(I.id, 'sgbigreveal'); const bh = I.hand.length;
  dispatch({t:'play', h:I.id, card:cb.id, target:K.id}); await T.wait();
  ok('M no timed target -> not played', I.hand.includes(cb));
  M.status.sgSpotT = 2; M.energy = 1; await T.play(I.id, 'sgbigreveal', {upgraded:true}, M.id);
  ok('M left 2 -> +2', M.energy === 3, M.energy);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        for o in r: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
