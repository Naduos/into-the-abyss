import asyncio, sys, json
sys.path.insert(0,"/home/claude/dev/tests/popidol_sup"); from lib import *
JS = r"""async () => {
  const R = []; const ok = (n, c, x) => R.push([c ? 'OK ' : 'FAIL', n, c ? '' : JSON.stringify(x)]);
  const I = T.idol(), K = T.ally(0), G = T.ally(1), M = T.ally(2);
  const hpAll = () => { for(const u of heroList()){ u.hp = u.maxHp; u.block = 0; u.energy = 6; } for(const e of S.enemies){ e.maxHp = e.hp = 9999; } };
  const clear = () => { for(const u of heroList()){ for(const k of ['sgSpotT','sgStarMade','sgSpotlight','weak','power','sgDrawNext','sgFanFav','sgAfterglow','sgResid','sgCrowd','sgShare']) delete u.status[k]; u.bcopy={}; u.bcl={}; } sgS(I).turnCheer = 0; S.sgSpot = []; delete S.piShare; hpAll(); sgS(I).cheer = 8; };
  const VS = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  const exp = {gs:[[1,1],[1,1],[2,2],[2,2]], fw:[[4,4],[6,5],[6,6],[9,8]], pm:[2,2,3,3], solo:[2,3,3,5], gl:[5,7,8,11], br:[2,3,2,3], st:[1,2,1,2], ss:[5,7,8,11], res:[15,10,12,8], ff:[1,1,2,2], ag:[1,1,2,2], cw:[4,4,3,3], cost:{sgguestspot:[1,1,1,1], sgfanwall:[1,1,1,1], sgextset:[0,0,0,0], sgpassmic:[1,0,1,0], sgsolo:[1,1,1,1], sgglowup:[1,1,1,1], sgbigreveal:[0,0,0,0], sgmeetsplit:[3,3,3,3], sgfanfav:[2,1,2,1], sgafterglow:[2,1,2,1], sgstadium:[2,2,1,1], sgshowstop:[2,2,2,2], sgresidency:[3,3,3,3], sgstarmaker:[3,2,2,1], sgcrowdwild:[4,3,4,3]}};
  for(let i=0;i<4;i++){ const [l,v] = VS[i];
    for(const k of PIS_KEYS) ok(`cost ${k} ${l}`, stats(T.mk(k,v)).cost === exp.cost[k][i], stats(T.mk(k,v)).cost);
    // Guest Spot
    clear(); let c0 = sgS(I).cheer; const cg = await T.play(I.id,'sgguestspot',v,K.id); ok(`GS ${l}: rounds ${exp.gs[i][0]} cheer`, T.st(K,'sgSpotT') === exp.gs[i][0] && sgS(I).cheer === c0 + exp.gs[i][1] + 1, [K.status, sgS(I).cheer - c0]);
    ok(`GS ${l}: initiate only upgraded`, !!stats(cg).initiate === !!v.upgraded, stats(cg).initiate);
    // Fan Wall
    clear(); sgSpotSet(K,I); await T.play(I.id,'sgfanwall',v,K.id); ok(`FW ${l}: ${exp.fw[i][0]}+${exp.fw[i][1]}`, K.block === exp.fw[i][0] + exp.fw[i][1], K.block);
    G.block = 0; await T.play(I.id,'sgfanwall',v,G.id); ok(`FW ${l}: non-spot ${exp.fw[i][0]}`, G.block === exp.fw[i][0], G.block);
    // Pass the Mic
    clear(); sgSpotSet(K,I); await T.play(I.id,'sgpassmic',v,G.id); ok(`PM ${l}: old ${exp.pm[i]} rounds`, T.st(K,'sgSpotT') === exp.pm[i] && S.sgSpot[0] === G.id, [K.status, S.sgSpot]);
    // Solo
    clear(); sgSpotSet(K,I); G.status.sgSpotT = 1; await T.play(I.id,'sgsolo',v,null); ok(`Solo ${l}: ${exp.solo[i]} Might`, T.st(K,'power') === exp.solo[i] && T.st(G,'power') === exp.solo[i] && !T.st(M,'power'), [K.status.power, G.status.power, M.status.power]);
    // Glow Up
    clear(); sgSpotSet(K,I); K.status.weak = 2; await T.play(I.id,'sgglowup',v,null); ok(`Glow ${l}: ${exp.gl[i]} Block`, K.block === exp.gl[i] && !K.status.weak, [K.block, K.status]);
    // Big Reveal
    clear(); G.status.sgSpotT = 5; G.energy = 0; const hl = I.hand.length; await T.play(I.id,'sgbigreveal',v,G.id); ok(`BR ${l}: +${exp.br[i]} energy`, G.energy === exp.br[i] && !T.st(G,'sgSpotT'), G.energy);
    // Stadium
    clear(); await T.play(I.id,'sgstadium',v,null); ok(`Stadium ${l}: ${exp.st[i]}`, [K,G,M].every(u=>T.st(u,'sgSpotT')===exp.st[i]) && !T.st(I,'sgSpotT'), [K.status, I.status]);
    // Showstopper 3 rounds total
    clear(); K.status.sgSpotT = 2; G.status.sgSpotT = 1; await T.play(I.id,'sgshowstop',v,M.id); ok(`Show ${l}: ${exp.ss[i]}*3`, M.block === exp.ss[i]*3, M.block);
    // Residency
    clear(); await T.play(I.id,'sgresidency',v,null); ok(`Resid ${l}: ${exp.res[i]}`, sgResidNeed(I) === exp.res[i], sgResidNeed(I));
    // Fan Fav / Afterglow / Crowd status values
    clear(); await T.play(I.id,'sgfanfav',v,null); ok(`FF ${l}: n ${exp.ff[i]}`, T.st(I,'sgFanFav') === exp.ff[i], I.status);
    clear(); await T.play(I.id,'sgafterglow',v,null); G.status.sgSpotT = 3; G.block = 0; await T.play(I.id,'sgbigreveal',{},G.id); ok(`AG ${l}: block ${3*exp.ag[i]+3} draw ${exp.ag[i]}`, G.block === 3*exp.ag[i]+3 && T.st(G,'sgDrawNext') === exp.ag[i], [G.block, G.status]);
    clear(); await T.play(I.id,'sgcrowdwild',v,null); ok(`CW ${l}: cost ${exp.cw[i]}`, sgCrowdCost(I) === exp.cw[i], sgCrowdCost(I));
    // Star Maker
    clear(); await T.play(I.id,'sgstarmaker',v,M.id); ok(`SM ${l}: made`, T.st(M,'sgStarMade') === 1, M.status);
    // Shared
    clear(); sgSpotSet(K,I); G.status.sgSpotT = 1; await T.play(I.id,'sgmeetsplit',v,null); const pct = [20,30,30,45][i]; ok(`Share ${l}: ${pct}%`, S.piShare && S.piShare.pct === pct, S.piShare);
    // Extended Set
    clear(); G.status.sgSpotT = 1; sgS(I).cheer = 6; const dl = I.hand.length; await T.play(I.id,'sgextset',v,null); ok(`Ext ${l}: +1 round, -2 cheer`, T.st(G,'sgSpotT') === 2, G.status);
  }
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await boot(p)
        r = await pg.evaluate(JS)
        bad = [o for o in r if o[0] != 'OK ']
        print(len(r), 'checks', len(bad), 'FAIL'); 
        for o in bad: print(*o)
        print([e for e in errs if 'ERR_FAILED' not in e][:5]); await b.close()
asyncio.run(main())
