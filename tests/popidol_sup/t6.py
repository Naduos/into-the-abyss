import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const hpAll = () => { for(const u of heroList()){ u.hp = u.maxHp; u.block = 0; } for(const e of S.enemies){ e.maxHp = e.hp = 9999; } };
  const clear = () => { for(const u of heroList()){ delete u.status.sgSpotT; delete u.status.sgStarMade; delete u.status.sgSpotlight; delete u.status.weak; } S.sgSpot = []; delete S.piShare; hpAll(); };
  const hit = (t, n) => { S.actor = S.enemies[0]; const d = dealDamage(t, n); S.actor = null; return d; };
  clear(); sgSpotSet(K, I); G.status.sgSpotT = 2; M.status.sgSpotT = 2;
  await T.play(I.id, 'sgmeetsplit', {}, null);
  ok('status on idol', T.st(I,'sgShare') === 20, I.status); ok('S.piShare', S.piShare && S.piShare.pct === 20 && S.piShare.round === S.round);
  const hp = [K,G,M].map(u => u.hp); const r = hit(K, 30);
  // 12.12.: die Idol steht dauerhaft im Spotlight (sgSpotIdol) und teilt mit: 4 Spotlight-Helden
  ok('3 heroes + idol: 24/4=6 each', [K,G,M].every((u,i) => hp[i] - u.hp === 6), [K,G,M].map((u,i)=>hp[i]-u.hp));
  hpAll(); const hi = I.hp; hit(I, 10); ok('idol (perm spot) shares: 8/4=2', hi - I.hp === 2, hi - I.hp);
  hpAll(); G.block = 5; const hb = [K.hp, G.hp, M.hp]; hit(M, 30);
  ok('block on own share (G 6-5=1)', hb[1] - G.hp === 1 && hb[0] - K.hp === 6 && hb[2] - M.hp === 6, [hb[0]-K.hp, hb[1]-G.hp, hb[2]-M.hp]);
  hpAll(); delete M.status.sgSpotT; const h2 = [K.hp, G.hp]; hit(G, 25); ok('2 heroes + idol 20 -> 7/7', h2[0]-K.hp === 7 && h2[1]-G.hp === 7, [h2[0]-K.hp, h2[1]-G.hp]);
  hpAll(); M.status.sgSpotT = 2; S.sgSpot = [K.id, I.id]; I.status.sgSpotlight = 1; const h4 = [K,G,M,I].map(u => u.hp); hit(G, 40);
  ok('4 heroes 32/4=8 each', [K,G,M,I].every((u,i) => h4[i] - u.hp === 8), [K,G,M,I].map((u,i)=>h4[i]-u.hp));
  clear(); sgSpotSet(K, I); S.piShare = {round:S.round, pct:20}; const k0 = K.hp; hit(K, 30); ok('K + idol: 24/2=12', k0 - K.hp === 12, k0 - K.hp);
  clear(); sgSpotSet(K, I); G.status.sgSpotT = 2; S.piShare = {round:S.round, pct:20}; const d0 = [K.hp, G.hp]; S.dotTick = true; S.actor = S.enemies[0]; dealDamage(K, 10); S.dotTick = false; S.actor = null;
  ok('DoT not split/reduced', d0[0]-K.hp === 10 && d0[1] === G.hp, [d0[0]-K.hp, d0[1]-G.hp]);
  clear(); sgSpotSet(K, I); G.status.sgSpotT = 2; M.status.sgSpotT = 2; S.piShare = {round:S.round, pct:20}; const a0 = [K,G,M].map(u=>u.hp); for(const u of [K,G,M]) hit(u, 20);
  ok('area 20 on all 3 (+idol): 3x4=12 each', [K,G,M].every((u,i)=>a0[i]-u.hp === 12), [K,G,M].map((u,i)=>a0[i]-u.hp));
  const r0 = S.round; await T.endRound(); hpAll();
  ok('expires at next round', !S.piShare && !T.st(I,'sgShare'), [S.piShare, I.status]);
  clear(); sgSpotSet(K, I); G.status.sgSpotT = 2; M.status.sgSpotT = 2; await T.play(I.id,'sgmeetsplit',{},null); const c0 = sgS(I).cheer; hit(K, 30); ok('cheer +1 once', sgS(I).cheer === c0 + 1, [c0, sgS(I).cheer]);
  hpAll(); G.hp = 3; K.hp = K.maxHp; hit(K, 30); ok('G dies by share', G.hp <= 0, G.hp); checkHeroDeaths(); await T.wait(); ok('G dead flag', G.dead, 0);
  clear(); sgSpotSet(K, I); M.status.sgSpotT = 2; S.piShare = {round:S.round, pct:20}; await T.play(I.id, 'sgshowstop', {}, K.id); K.block = 0; const k1=[K.hp,M.hp]; hit(K, 20);
  // 14.12.: Showstopper beendet alle Spotlights ausser dem der Idol -> K und M nicht mehr im Spotlight, K voller Treffer
  ok('after showstopper K out of spot', k1[0]-K.hp === 20 && k1[1] === M.hp, [k1[0]-K.hp, M.hp]);
  const v = ['N','U','F','FU'].map((l,i)=>stats(T.mk('sgmeetsplit', [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}][i])).ax.piP); ok('values 20/30/30/45', v.join() === '20,30,30,45', v);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        for o in r: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
