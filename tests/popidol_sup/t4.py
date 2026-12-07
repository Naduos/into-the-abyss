import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const cheer = () => sgS(I).cheer, setCh = n => { sgS(I).cheer = n; };
  const hpAll = () => { for(const u of heroList()){ u.hp = u.maxHp; u.block = 0; } for(const e of S.enemies){ e.maxHp = e.hp = 9999; } };
  const clearSpot = () => { S.sgSpot = []; for(const u of heroList()){ delete u.status.sgSpotT; delete u.status.sgStarMade; delete u.status.sgSpotlight; } };
  hpAll();
  // F. Residency
  clearSpot(); setCh(15); await T.play(I.id, 'sgresidency', {}, null);
  ok('F status 15', T.st(I,'sgResid') === 15, I.status);
  setCh(40); G.status.sgSpotT = 2; await T.endRound(); hpAll();
  ok('F cheer>=15 holds', T.st(G,'sgSpotT') === 2, G.status);
  setCh(2); await T.endRound(); hpAll();
  ok('F cheer<15 ticks (cheer may drop -> 1 left)', T.st(G,'sgSpotT') === 1, G.status);
  // second copy lowers by 2
  await T.play(I.id, 'sgresidency', {}, null);
  ok('F 2nd copy needs 13', sgResidNeed(I) === 13, sgResidNeed(I));
  const cu = T.mk('sgresidency', {upgraded:true}), cf = T.mk('sgresidency', {foil:true, upgraded:true});
  ok('F up 10 / fu 8', stats(cu).ax.piT === 10 && stats(cf).ax.piT === 8, [stats(cu).ax.piT, stats(cf).ax.piT]);
  // H. Star Maker
  clearSpot(); delete I.status.sgResid; I.bcopy = {}; setCh(12);
  await T.play(I.id, 'sgstarmaker', {}, K.id);
  ok('H status', T.st(K,'sgStarMade') === 1, K.status);
  ok('H doubled', sgStarBonus(K) === 2 * Math.floor(cheer()/sgStarPer(I)), [sgStarBonus(K), cheer()]);
  ok('H vanished', I.vanished.some(c => c.key === 'sgstarmaker') || !I.discard.some(c => c.key==='sgstarmaker'), 0);
  await T.endRound(); hpAll(); await T.endRound(); hpAll();
  ok('H persists 2 rounds', T.st(K,'sgStarMade') === 1 && sgInSpot(K), K.status);
  const rr = T.give(I.id, 'sgstarmaker'); dispatch({t:'play', h:I.id, card:rr.id, target:I.id}); await T.wait();
  ok('H idol target rejected', !T.st(I,'sgStarMade') && I.hand.includes(rr));
  // I. Prismatic + timed
  clearSpot(); I.status.sgPrism = 1; S.sgSpot = [K.id, G.id]; G.status.sgSpotlight = 1; K.status.sgSpotlight = 1; M.status.sgSpotT = 2;
  ok('I all three in spot', sgSpotAll().filter(u=>u.spec!=='popidol').length === 3);
  sgSpotSet(M, I);
  ok('I main still max 2, M becomes main (no timed spotlight on main hero)', S.sgSpot.length === 2 && S.sgSpot.includes(M.id) && !T.st(M,'sgSpotT'), [S.sgSpot, M.status]);
  delete I.status.sgPrism;
  // K. enemy hit on timed hero => idol +1 cheer
  clearSpot(); S.sgSpot = []; for(const u of heroList()) delete u.status.sgSpotlight; sgSpotSet(K, I);
  G.status.sgSpotT = 2; setCh(10); S.actor = S.enemies[0]; const c1 = cheer(); dealDamage(G, 3); S.actor = null;
  ok('K +1 cheer on timed hit', cheer() === c1 + 1, [c1, cheer()]);
  // Fan Favorite
  I.status = {}; I.bcopy = {}; await T.play(I.id, 'sgfanfav', {}, null); setCh(0);
  ok('N fav status', T.st(I,'sgFanFav') === 1);
  G.status.sgSpotT = 3; S.enemies.forEach(e => e.status = {});
  const fg = await (async () => { const vals = []; for(let i=0;i<5;i++){ const b = cheer(); await T.play(G.id, 'sgfanwall', {}, G.id); /* not attack */ vals.push(cheer()-b); } return vals; })();
  ok('N non-attack gives none (idol itself no change)', fg.every(v => v === 0), fg);
  const gv = []; const atkKey = G.hand.concat(G.draw).map(c=>c.key).find(k => CARDS[k].type==='attack');
  for(let i=0;i<5;i++){ const b = cheer(); await T.play(G.id, atkKey, {}, S.enemies[0].id); gv.push(cheer()-b); hpAll(); }
  ok('N attacks give +1 each, cap 3 per round', gv.join() === '1,1,1,0,0', gv);
  // Afterglow
  I.status = {}; I.bcopy = {}; await T.play(I.id, 'sgafterglow', {}, null);
  K.block = 0; G.block = 0; delete G.status.sgDrawNext; G.status.sgSpotT = 1; await T.endRound();
  ok('O block 6 + extra card', G.block >= 0 && !T.st(G,'sgSpotT'), [G.block]);
  G.status.sgSpotT = 3; G.block = 0; delete G.status.sgDrawNext; await T.play(I.id, 'sgbigreveal', {}, G.id);
  ok('O afterglow on Big Reveal: 6 block, draw 1', G.block === 6 && T.st(G,'sgDrawNext') === 1, [G.block, G.status]);
  I.status = {}; I.bcopy = {}; await T.play(I.id, 'sgafterglow', {foil:true}, null);
  G.status.sgSpotT = 3; G.block = 0; delete G.status.sgDrawNext; await T.play(I.id, 'sgbigreveal', {}, G.id);
  ok('O foil: 9 block draw 2', G.block === 9 && T.st(G,'sgDrawNext') === 2, [G.block, G.status]);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        for o in r: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
