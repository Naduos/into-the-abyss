(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage, k = S.heroes.knight, out = {};
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  function reset(heals, halo, wrath){
    for(const u of [h, k]){ u.dead = false; u.maxHp = 100; u.hp = 50; u.block = 0; u.status = {}; u.hand = []; u.discard = []; u.energy = 10; u.m2hot = []; u.m2dot = []; }
    h.spec = 'celestial'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals, haloHeals:halo, wrath:wrath ? 1 : 0, haloThr:3, lcount:0, spirit:null};
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 500; e.hp = 500; e.block = 0; e.status = {}; e.passive = {}; e.m2dot = []; });
    S.phase = 'hero'; S.active = h.id; S.round = 1; if(typeof m2Hud === 'function') m2Hud(h);
  }
  const mk = (key, v) => { const c = {...newCard(key), ...v}; c.gems = []; h.hand.push(c); h.deck.push(c); return c; };
  const V = [['n', {}], ['+', {upgraded:true}], ['F', {foil:true}], ['F+', {foil:true, upgraded:true}]];
  out.text = {};
  for(const [kn, v] of V) for(const key of ['quietvespers', 'atonement', 'reforgedhalo']){ reset(2, 2, false); const c = mk(key, v); out.text[key + ':' + kn] = strip(cardDesc(c)); }
  out.qv = {};
  for(const [kn, v] of V){
    const r = {};
    reset(3, 3, true); let c = mk('quietvespers', v); const heal = stats(c).heal, tgt = k;
    const pv = await simulatePlay(h.id, c.id, tgt.id); const hp0 = tgt.hp;
    dispatch({t:'play', h:h.id, card:c.id, target:tgt.id}); await wait();
    r.inWrath = {wrath:h.m2.wrath, halo:h.m2.haloHeals, heals:h.m2.heals, healed:tgt.hp - hp0, heal, pv:pv && pv._heal ? pv._heal[tgt.id] || 0 : null};
    const hud = h.el && h.el.querySelector('.m2hud'); r.hudAfter = hud ? strip(hud.dataset.tip || '') : null; r.pips = hud ? hud.querySelectorAll('i.on').length + '/' + hud.querySelectorAll('i').length : null;
    for(let i = 1; i <= 3; i++){ const m = mk('celmend'); dispatch({t:'play', h:h.id, card:m.id, target:k.id}); await wait(); r['mend' + i] = [h.m2.haloHeals, h.m2.wrath]; }
    reset(2, 2, false); c = mk('quietvespers', v); dispatch({t:'play', h:h.id, card:c.id, target:k.id}); await wait();
    r.outside = {wrath:h.m2.wrath, halo:h.m2.haloHeals, heals:h.m2.heals};
    out.qv[kn] = r;
  }
  out.at = {};
  for(const [kn, v] of V){
    const r = {};
    reset(3, 3, true); const c = mk('atonement', v); const per = stats(c).ax.atone;
    const mageHp = h.hp, kHp = k.hp; const pv = await simulatePlay(h.id, c.id, null);
    dispatch({t:'play', h:h.id, card:c.id}); await wait();
    r.inWrath = {per, wrath:h.m2.wrath, halo:h.m2.haloHeals, heals:h.m2.heals, mageHeal:h.hp - mageHp, kHeal:k.hp - kHp, expect:per * 3, pvK: pv && pv._heal ? pv._heal[k.id] || 0 : null, pvM: pv && pv._heal ? pv._heal[h.id] || 0 : null};
    reset(2, 1, false); const c2 = mk('atonement', v); const k0 = k.hp; dispatch({t:'play', h:h.id, card:c2.id}); await wait();
    r.outside = {wrath:h.m2.wrath, halo:h.m2.haloHeals, heals:h.m2.heals, kHeal:k.hp - k0};
    reset(0, 0, false); const c3 = mk('atonement', v); const k1 = k.hp; dispatch({t:'play', h:h.id, card:c3.id}); await wait(); r.zero = {kHeal:k.hp - k1, heals:h.m2.heals, halo:h.m2.haloHeals};
    out.at[kn] = r;
  }
  // Starfall unaffected by reset (outside Wrath: only +perHeal for the card's own heal)
  { reset(2, 2, false); const sf = mk('starfall'); const e = S.enemies[0]; const a = await simulatePlay(h.id, sf.id, e.id);
    const q = mk('quietvespers'); dispatch({t:'play', h:h.id, card:q.id, target:k.id}); await wait();
    const b = await simulatePlay(h.id, sf.id, e.id); out.starfall = {before:a[e.id].hp, after:b[e.id].hp, perHeal:stats(sf).ax.perHeal, heals:h.m2.heals, halo:h.m2.haloHeals}; }
  { reset(2, 2, false); const sf = mk('starfall'); const e = S.enemies[0]; const a = await simulatePlay(h.id, sf.id, e.id);
    const q = mk('atonement'); dispatch({t:'play', h:h.id, card:q.id}); await wait();
    const b = await simulatePlay(h.id, sf.id, e.id); out.starfallAt = {before:a[e.id].hp, after:b[e.id].hp, heals:h.m2.heals}; }
  // gem effects
  out.gemFx = {};
  for(const key of ['quietvespers', 'atonement']) for(const t of ['protection','knowledge','radius','cuts','infinite','energy','haste','foilgem','halogem','damage','dawngem']){
    reset(2, 2, true); const c = mk(key); if(canSocket(c, {type:t, tier:5})) continue; c.gems = [{type:t, tier:5}];
    const e0 = h.energy, hh = h.hand.length, k0 = k.hp, m0 = h.hp, kb = k.block + h.block;
    dispatch({t:'play', h:h.id, card:c.id, target:k.id}); await wait();
    out.gemFx[key + ':' + t] = {kHeal:k.hp - k0, mHeal:h.hp - m0, blk:k.block + h.block - kb, en:h.energy - e0, hand:h.hand.length - hh, wrath:h.m2.wrath, halo:h.m2.haloHeals, cost:stats(c).cost, dmgE:500 - S.enemies[0].hp}; }
  // Reforged Halo
  { reset(2, 2, false); const r = mk('reforgedhalo'); h.m2.haloThr = 5; dispatch({t:'play', h:h.id, card:r.id}); await wait(); out.reforged = {halo:h.m2.haloHeals, thr:h.m2.haloThr, wrath:h.m2.wrath, heals:h.m2.heals};
    reset(3, 3, true); const r2 = mk('reforgedhalo', {upgraded:true}); dispatch({t:'play', h:h.id, card:r2.id}); await wait(); out.reforgedW = {halo:h.m2.haloHeals, wrath:h.m2.wrath, heals:h.m2.heals}; }
  // HoT rule, both counters
  { reset(0, 0, false); const hot = t => (t.m2hot = t.m2hot || []).push({n:3, pct:0, pow:0, left:3, by:h.id}); hot(h); hot(h); hot(h); hot(k); m2TeamTurnStart(); out.hot = {heals:h.m2.heals, halo:h.m2.haloHeals};
    reset(0, 2, false); h.m2.haloHeals = 2; hot(h); m2TeamTurnStart(); out.hotReset = {heals:h.m2.heals, halo:h.m2.haloHeals, wrath:h.m2.wrath}; }
  // gems
  { const gt = ['damage','protection','knowledge','radius','cuts','infinite','energy','haste','retaingem','foilgem','halogem','dawngem','wrathgem'].filter(t => GEM_TYPES[t]); out.gems = {};
    for(const key of ['quietvespers', 'atonement']){ reset(0,0,false); const c = mk(key); out.gems[key] = {}; for(const t of gt) out.gems[key][t] = canSocket(c, {type:t, tier:5}) || 'ok'; } }
  out.gloss = GLOSS_STATUS.find(x => x[0] === 'm2wrathIcon')[2].slice(-90);
  out.kw = ['quietvespers','atonement','reforgedhalo'].map(key => { const c = newCard(key); try { return (cardKeywords(c) || []).map(x => x[0] || x).join('|'); } catch(e){ return 'err ' + e.message; } });
  out.pool = Object.keys(CARDS).filter(q => CARDS[q].spec === 'celestial' && !CARDS[q].c3).length;
  return out;
})()
