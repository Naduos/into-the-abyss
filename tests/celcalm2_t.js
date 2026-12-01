(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage, k = S.heroes.knight, out = {};
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  function reset(heals, halo, wrath){
    for(const u of [h, k]){ u.dead = false; u.maxHp = 100; u.hp = 50; u.block = 0; u.status = {}; u.hand = []; u.discard = []; u.energy = 10; u.m2hot = []; u.m2dot = []; }
    h.spec = 'celestial'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals, haloHeals:halo, wrath:wrath ? 1 : 0, haloThr:3, lcount:0, spirit:null};
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 500; e.hp = 500; e.block = 0; e.status = {}; e.passive = {}; e.m2dot = []; });
    S.phase = 'hero'; S.active = h.id; S.round = 1; m2Hud(h);
  }
  const mk = (key, v, gems) => { const c = {...newCard(key), ...v}; c.gems = gems || []; h.hand.push(c); h.deck.push(c); return c; };
  const V = [['n', {}], ['+', {upgraded:true}], ['F', {foil:true}], ['F+', {foil:true, upgraded:true}]];
  const hotsOn = u => (u.m2hot || []).length;
  // Reihenfolge: Wrath ist beim Heilen schon aus
  out.order = {};
  const _mh = m2Heal; let seen = [];
  m2Heal = function(hh, t, n){ seen.push(h.m2.wrath); return _mh.apply(this, arguments); };
  for(const [kn, v] of V){
    reset(3, 3, true); seen = []; let c = mk('quietvespers', v); dispatch({t:'play', h:h.id, card:c.id, target:k.id}); await wait();
    const qv = {wrathAtHeal:seen.slice(), wrath:h.m2.wrath, halo:h.m2.haloHeals};
    reset(3, 3, true); seen = []; c = mk('atonement', v); dispatch({t:'play', h:h.id, card:c.id}); await wait();
    out.order[kn] = {qv, at:{wrathAtHeal:[...new Set(seen)], wrath:h.m2.wrath, halo:h.m2.haloHeals}};
  }
  m2Heal = _mh;
  // Atonement mit 0 / 1 / 3 Effekten; 3 HoTs auf einem Helden = 1
  out.cnt = {};
  for(const n of [0, 1, 3]){
    reset(n, 0, false); const c = mk('atonement'); const per = stats(c).ax.atone, k0 = k.hp; dispatch({t:'play', h:h.id, card:c.id}); await wait();
    out.cnt[n] = {per, kHeal:k.hp - k0, heals:h.m2.heals, halo:h.m2.haloHeals};
  }
  reset(0, 0, false); { const hot = t => (t.m2hot = t.m2hot || []).push({n:3, pct:0, pow:0, left:3, by:h.id}); hot(h); hot(h); hot(h); m2TeamTurnStart();
    out.hot3 = {heals:h.m2.heals, halo:h.m2.haloHeals}; const c = mk('atonement'); const per = stats(c).ax.atone, k0 = k.hp; h.m2.hotMark = 1; const pv = await simulatePlay(h.id, c.id, null);
    dispatch({t:'play', h:h.id, card:c.id}); await wait(); out.hot3.at = {per, kHeal:k.hp - k0, pvK:pv && pv._heal ? pv._heal[k.id] : null}; }
  // Dawn auf Atonement
  out.dawn = {};
  { const c0 = mk('atonement', {}, []); out.dawn.canSocket = canSocket(c0, {type:'dawngem', tier:5}) || 'ok'; }
  for(const [kn, v] of V) for(const n of [0, 2]){
    reset(n, n, n > 0); const c = mk('atonement', v, [{type:'dawngem', tier:5}]); const txt = String(cardDesc(c)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    dispatch({t:'play', h:h.id, card:c.id}); await wait();
    out.dawn[kn + ':' + n] = {hotM:hotsOn(h), hotK:hotsOn(k), hotN:(h.m2hot[0] || {}).n, line:/Dawn/.test(txt) ? txt.slice(txt.indexOf('Dawn')) : null, halo:h.m2.haloHeals, heals:h.m2.heals};
  }
  // Dawn auf Quiet Vespers (im Wrath): HoT auf Ziel
  reset(3, 3, true); { const c = mk('quietvespers', {}, [{type:'dawngem', tier:5}]); dispatch({t:'play', h:h.id, card:c.id, target:k.id}); await wait(); out.dawn.qv = {hotK:hotsOn(k), hotM:hotsOn(h), wrath:h.m2.wrath, halo:h.m2.haloHeals}; }
  // Reforged Halo: Wrath weg vor allem anderen
  for(const [kn, v] of V){ reset(3, 3, true); const c = mk('reforgedhalo', v); dispatch({t:'play', h:h.id, card:c.id}); await wait(); (out.rh = out.rh || {})[kn] = {wrath:h.m2.wrath, halo:h.m2.haloHeals, hand:h.hand.length}; }
  return out;
})()
