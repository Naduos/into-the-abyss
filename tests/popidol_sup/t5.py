import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const cheer = () => sgS(I).cheer, setCh = n => { sgS(I).cheer = n; };
  const hpAll = () => { for(const u of heroList()){ u.hp = u.maxHp; u.block = 0; } for(const e of S.enemies){ e.maxHp = e.hp = 9999; } };
  const clearSpot = () => { S.sgSpot = []; for(const u of heroList()){ delete u.status.sgSpotT; delete u.status.sgStarMade; delete u.status.sgSpotlight; } };
  hpAll();
  // Stadium Lights
  clearSpot(); await T.play(I.id, 'sgstadium', {upgraded:true}, null);
  ok('S all allies 2 rounds, idol none', [K,G,M].every(u => T.st(u,'sgSpotT') === 2) && !T.st(I,'sgSpotT'), [K.status, I.status]);
  // Glow Up / Solo
  K.status.weak = 1; K.block = 0; G.block = 0; delete K.status.power;
  await T.play(I.id, 'sgglowup', {}, null);
  ok('G block 5 on spot heroes + debuff removed', K.block === 5 && G.block === 5 && !K.status.weak, [K.block, K.status]);
  const nonSpot = heroList().filter(u => !sgInSpot(u));
  ok('G non-spot heroes unchanged', nonSpot.every(u => u.block === 0), nonSpot.map(u=>u.block));
  const p0 = T.st(K,'power'); await T.play(I.id, 'sgsolo', {}, null);
  ok('Solo +2 power each spotlight hero', T.st(K,'power') === p0 + 2 && T.st(G,'power') === 2, [K.status, G.status]);
  // Fan Wall
  clearSpot(); S.sgSpot = []; sgSpotSet(K, I); M.block = 0; K.block = 0;
  await T.play(I.id, 'sgfanwall', {}, M.id); ok('W non spot 4', M.block === 4, M.block);
  await T.play(I.id, 'sgfanwall', {}, K.id); ok('W spot 8', K.block === 8, K.block);
  G.status.sgSpotT = 1; G.block = 0; await T.play(I.id, 'sgfanwall', {upgraded:true, foil:true}, G.id); ok('W FU timed 9+8', G.block === 17, G.block);
  // Crowd Goes Wild
  I.status = {}; I.bcopy = {}; await T.play(I.id, 'sgcrowdwild', {}, null);
  ok('C status 4', T.st(I,'sgCrowd') === 4, I.status);
  S.sgSpot = []; clearSpot(); sgSpotSet(K, I); setCh(10); for(const u of heroList()) u.sgCWr = 0;
  const atk = k => { const h = S.heroes[k]; return h.hand.concat(h.draw, h.discard).map(c=>c.key).find(x => CARDS[x].type==='attack' && !CARDS[x].xCost); };
  const ek = atk(K.id), en = S.enemies[0];
  const hp0 = en.hp; await T.play(K.id, ek, {}, en.id); const d1 = hp0 - en.hp; R.push(['INFO', 'after first', JSON.stringify([cheer(), K.sgCWr, en.hp, hp0, K.hand.map(c=>c.key+(c.sgEcho?'*':''))])]);
  ok('C replayed: cheer -4', cheer() <= 7, [cheer(), ek, K.sgCWr, S.round, sgInSpot(K), I.status.sgCrowd, K.hand.length]);
  const hp1 = en.hp; await T.play(K.id, ek, {}, en.id); const d2 = hp1 - en.hp;
  ok('C second attack not replayed (dmg ~ single)', d2 > 0 && d2 * 1.6 < d1 + 1 || d1 >= 1.7 * d2 - 2, [d1, d2]);
  ok('C cheer unchanged by 2nd', cheer() >= 6 && cheer() <= 7, cheer());
  // not enough cheer -> no replay, attack slot consumed
  await T.endRound(); hpAll(); setCh(3); const hp2 = en.hp; const c3 = cheer();
  await T.play(K.id, ek, {}, en.id); ok('C cheer 3<4 no replay', cheer() === c3, [c3, cheer()]);
  setCh(10); await T.play(K.id, ek, {}, en.id); ok('C once per round per hero: no replay after first', cheer() === 10, cheer());
  await T.endRound(); hpAll(); setCh(10);
  // next round: replay again; includes timed hero G
  G.status.sgSpotT = 3; const ga = atk(G.id); const cb = cheer(); await T.play(G.id, ga, {}, S.enemies[0].id);
  ok('C timed hero replays', cheer() <= cb - 4 + 3, [cb, cheer()]);
  // foil / upgrade values
  ok('C foil cost 3', stats(T.mk('sgcrowdwild',{foil:true})).ax.piC === 3 && stats(T.mk('sgcrowdwild',{upgraded:true})).cost === 3);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        for o in r: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
