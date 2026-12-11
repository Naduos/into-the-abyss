(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage, k = S.heroes.knight, rows = [];
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  function reset(wrath){
    for(const u of [h, k]){ u.dead = false; u.maxHp = 100; u.hp = 50; u.block = 0; u.status = {}; u.hand = []; u.discard = []; u.energy = 10; u.m2hot = []; u.m2dot = []; u.c3cr = {}; }
    h.spec = 'celestial'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, haloHeals:0, wrath:wrath ? 1 : 0, haloThr:3, lcount:0, spirit:null};
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 5000; e.hp = 5000; e.block = 0; e.status = {}; e.passive = {}; e.m2dot = []; });
    S.phase = 'hero'; S.active = h.id; S.round = 1; m2Hud(h);
  }
  const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const keys = Object.keys(CARDS).filter(q => CARDS[q].char === 'mage' && !q.startsWith('__') && (CARDS[q].cel || CARDS[q].allyTarget));
  const GEMS = ['poison','burn'];
  const V = [['n',{}],['+',{upgraded:true}],['F',{foil:true}],['F+',{foil:true,upgraded:true}]];
  for(const key of keys){
    const base = newCard(key); const st = stats(base);
    const hh = !!(st.heal || st.healAll || (st.ax && (st.ax.hot || st.ax.hotPct || st.ax.bened || st.ax.hymn || st.ax.regrow || st.ax.constel)));
    if(!hh) continue;
    for(const gt of GEMS){
      const g = {type:gt, tier:3}; const can = canSocket(base, g);
      if(can){ rows.push({key, gt, can}); continue; }
      for(const [kn, v] of V) for(const w of [false, true]){
        reset(w); const c = {...newCard(key), ...v}; c.gems = [{type:gt, tier:3}]; h.hand.push(c); h.deck.push(c);
        const txt = strip(cardDesc(c)); const s = stats(c); const e0 = alive()[0];
        let err = null;
        try { dispatch({t:'play', h:h.id, card:c.id, target: w ? e0.id : k.id}); await wait(); } catch(e){ err = String(e); }
        const sum = u => { const o = {}; for(const q of ['poison','burn','ice']) if(u.status[q]) o[q] = u.status[q]; return JSON.stringify(o); };
        rows.push({key, name:CARDS[key].name, gt, v:kn, w, carry:s.carry ? JSON.stringify(s.carry) : '', txt, en:S.enemies.map(sum).join('|'), hero:sum(h)+sum(k), err});
      }
    }
  }
  return rows;
})()
