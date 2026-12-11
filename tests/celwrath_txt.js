(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage; const rows = [];
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  function reset(wrath){
    h.spec = 'celestial'; h.dead = false; h.maxHp = 100; h.hp = 60; h.block = 0; h.status = {}; h.energy = 10; h.hand = []; h.discard = []; h.vanished = [];
    h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:wrath ? 1 : 0, haloThr:3, lcount:0, spirit:null}; h.m2dot = []; h.m2hot = [];
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 500; e.hp = 500; e.block = 0; e.status = {}; e.passive = {}; e.frozen = false; e.m2dot = []; e.m2bb = null; });
    S.phase = 'hero'; S.active = h.id; S.round = 1;
  }
  const keys = Object.keys(CARDS).filter(k => CARDS[k].char === 'mage' && (CARDS[k].cel || ['holyspark','sacredflame','lightconviction','wrathjudg','wrathheaven','starfall'].includes(k)) && !k.startsWith('__'));
  for(const k of keys) for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]) for(const gem of [0, 2, 3, 4, 5]) for(const rep of (k === 'litanylight' && gem ? [0, 1] : [0])){
    reset(true); const c = {...newCard(k), ...v}; c.gems = []; if(gem) c.gems.push({type:'damage', tier:gem}); if(rep) c.gems.push({type:'cuts', tier:4});
    h.hand.push(c); h.deck.push(c); const e = S.enemies[0];
    const txt = strip(cardDesc(c)); const s = stats(c);
    let pvd = null; try { const pv = await simulatePlay(h.id, c.id, e.id); pvd = pv[e.id] ? pv[e.id].hp : null; } catch(err){ pvd = 'ERR'; }
    const hp0 = e.hp, hh0 = h.hp; const sh = S.enemies.map(u => u.hp);
    dispatch({t:'play', h:h.id, card:c.id, target:e.id}); await wait();
    const dealt = hp0 - e.hp, all = S.enemies.reduce((a, u, i) => a + (sh[i] - u.hp), 0);
    const dot = (e.m2dot || []).map(q => q.n + 'x' + q.left).join(',');
    // Text-Erwartung
    let exp = null; const m = txt.match(/Deal (\d+) damage(?: to ALL enemies)?( twice| (\d+) times)?/);
    if(m){ const hits = m[2] ? (m[3] ? +m[3] : 2) : 1; exp = +m[1] * hits * (s.repeats > 1 ? s.repeats : 1); const mm = txt.match(/full HP: deal (\d+) more/); if(mm) exp += +mm[1]; }
    const tdot = (txt.match(/deal ([\d \/]+) damage to it/) || [])[1] || '';
    rows.push({raw:s.dmg||0, rawHot:(s.ax&&s.ax.hot)||0, hits:s.hits||1, k, name:CARDS[k].name, v:(v.foil ? 'F' : '') + (v.upgraded ? '+' : '') || 'n', gem, rep, txt:txt.slice(0, 160), exp, dealt, all, pvd, dot, tdot, crit:CARDS[k].critIf === 'wrath'});
  }
  // Ausserhalb Wrath: Heiltext unveraendert
  reset(false); const c0 = {...newCard('litanylight')}; c0.gems = [{type:'damage', tier:3}]; h.hand.push(c0);
  rows.push({k:'_nowrath', txt:strip(cardDesc(c0))});
  return rows;
})()
