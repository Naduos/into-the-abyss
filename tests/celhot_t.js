(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage, k = S.heroes.knight, out = {};
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  function reset(){
    for(const u of [h, k]){ u.dead = false; u.maxHp = 100; u.hp = 50; u.block = 0; u.status = {}; u.hand = []; u.discard = []; u.energy = 10; u.m2hot = []; u.m2dot = []; }
    h.spec = 'celestial'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:0, haloThr:5, lcount:0, spirit:null};
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 500; e.hp = 500; e.block = 0; e.status = {}; e.passive = {}; e.m2dot = []; });
    S.phase = 'hero'; S.active = h.id; S.round = 1;
  }
  const hot = (t) => { (t.m2hot = t.m2hot || []).push({n:3, pct:0, pow:0, left:3, by:h.id}); };
  reset(); hot(h); hot(h); hot(h); m2TeamTurnStart(); out.threeOnOne = h.m2.heals;
  reset(); hot(h); hot(h); hot(k); hot(k); m2TeamTurnStart(); out.twoHeroes = h.m2.heals;
  reset(); hot(h); h.status.bened = 5; m2TeamTurnStart(); out.hotPlusBenedSame = h.m2.heals;
  // direkte Heilung
  reset(); const c = newCard('celmend'); h.hand.push(c); h.deck.push(c);
  dispatch({t:'play', h:h.id, card:c.id, target:h.id}); await wait(); out.direct = h.m2.heals;
  // Starfall
  out.sf = {};
  for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]){
    const key = (v.foil ? 'F' : '') + (v.upgraded ? '+' : '') || 'n';
    reset(); h.m2.heals = 2; hot(h); hot(h); hot(h); m2TeamTurnStart(); /* heals reset then +1 */ const heals = h.m2.heals;
    const c = {...newCard('starfall'), ...v}; c.gems = []; h.hand.push(c); h.deck.push(c); const e = S.enemies[0];
    const txt = strip(cardDesc(c)); const pv = await simulatePlay(h.id, c.id, e.id); const pvd = pv[e.id] ? pv[e.id].hp : null; const hp0 = e.hp;
    dispatch({t:'play', h:h.id, card:c.id, target:e.id}); await wait();
    out.sf[key] = {heals, txt, pvd, dealt:hp0 - e.hp, pvDealt: pvd == null ? null : hp0 - pvd, perHeal:stats(c).ax.perHeal};
  }
  // Dawn
  const g = {type:'dawngem', tier:1};
  CARDS.__pw = {name:'Test Power', rarity:'rare', cost:1, type:'buff', heal:5, allyTarget:true, cel:true, char:'mage', txt:() => ['x']};
  const pw = newCard('__pw'), hl = newCard('celmend'); h.deck.push(pw, hl);
  out.dawn = {power:canSocket(pw, g), heal:canSocket(hl, g)};
  reset(); pw.gems = [g]; h.gems = []; dawnPowerSweep(); out.sweep = {inCard:pw.gems.length, inBag:h.gems.length}; delete CARDS.__pw;
  out.spassive = specOf('mage','celestial').passive.slice(-60); out.gl = GLOSS_STATUS.find(x => x[0] === 'm2wrathIcon')[2].slice(-60);
  return out;
})()
