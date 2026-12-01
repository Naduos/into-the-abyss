(async () => {
  // Arcane Focus auf Mehrfach-Heilung (Litany of Light, Twin Stars): Bonus nur EINMAL (1. Tick), auch im Wrath (Heilung -> Schaden, nur 1. Treffer)
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage, k = S.heroes.knight, rows = [], F = 7;
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const reset = () => { for(const u of [h, k]){ u.dead = false; u.maxHp = 100; u.hp = 30; u.block = 0; u.status = {}; u.energy = 10; u.hand = []; u.discard = []; }
    h.spec = 'celestial'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:0, haloThr:3, lcount:0, spirit:null}; h.m2hot = []; h.m2inf = 0; S.affix = null; S.phase = 'hero'; S.active = h.id;
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 500; e.hp = 500; e.block = 0; e.status = {}; }); };
  const run = async (key, v, tier, tgtK, wrath, focus) => {
    reset(); if(wrath){ h.m2.wrath = 99; } if(focus){ h.m2.focusQ = [{v:F, n:1, cr:null}]; h.m2.focus = F; }
    const c = {...newCard(key), ...v}; c.gems = tier ? [{id:9100 + tier, type:'damage', tier}] : []; h.hand.push(c);
    const e0 = S.enemies[0]; const tgt = wrath ? e0 : (tgtK ? k : h);
    let pv = null; try { const p = await simulatePlay(h.id, c.id, tgt.id); pv = wrath ? ((p[e0.id] || {}).hp || 0) : ((p._heal || {})[tgt.id] || 0); } catch(e){ pv = 'ERR'; }
    const v0 = tgt.hp; dispatch({t:'play', h:h.id, card:c.id, target:tgt.id}); await wait();
    const real = wrath ? v0 - e0.hp : tgt.hp - v0;
    const last = S.history[S.history.length - 1]; let hist = 0;
    for(const f of (last && last.fx) || []) if(wrath ? (f.kind === 'dmg' || f.kind === 'damage' || f.kind === 'hit') : (f.kind === 'heal' && f.who === histName(tgt))) hist += f.n;
    return {pv, real, hist, wrathOn: celWrathOn(h)};
  };
  for(const key of ['litanylight', 'twinstars']) for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]) for(const tier of [0, 3]) for(const tgtK of [0, 1]) for(const wrath of [0, 1]) {
    const a = await run(key, v, tier, tgtK, wrath, 0), b = await run(key, v, tier, tgtK, wrath, 1);
    rows.push({key, v:(v.foil ? 'F' : '') + (v.upgraded ? '+' : '') || 'n', tier, ally:tgtK, wrath, wrathOn:b.wrathOn, exp:F, dReal:b.real - a.real, dPv:typeof b.pv === 'number' && typeof a.pv === 'number' ? b.pv - a.pv : 'ERR', dHist:b.hist - a.hist});
  }
  return rows;
})()
