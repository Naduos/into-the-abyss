async ({char, keys}) => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes[char]; const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const alive0 = () => S.enemies.filter(e => !e.dead);
  function reset(){
    for(const u of Object.values(S.heroes)){ u.dead = false; u.maxHp = 100; u.hp = 100; u.block = 0; u.status = {}; u.hand = []; u.discard = []; u.energy = 10; u.bcl = {}; u.bcopy = {}; u.bfoil = {}; u.c3fx = {}; u.kxTurn = {}; u.kxRage = 0; u.kxNext = []; u.servants = []; u.gold = 0;
      u.draw = Array.from({length:30}, () => newCard(u.deck[0].key)); }
    S.enemies.forEach(e => { e.dead = false; e.maxHp = 5000; e.hp = 5000; e.block = 0; e.status = {}; e.passive = {}; });
    S.sgSpot = []; for(const u of Object.values(S.heroes)) if(u.status) delete u.status.sgSpotlight;
    S.phase = 'hero'; S.active = h.id; S.round = 1; S.m2lh = {};
    try { if(h.spec === 'popidol' || h.char === 'singer'){ const g = sgS(h); g.cheer = 0; g.boo = 0; } } catch(e){}
    if(h.m2){ h.m2.icBonus = 0; h.m2.lcount = 0; h.m2.lq = []; }
  }
  const play = async (c, tgt) => { h.hand.push(c); h.energy = 10; dispatch({t:'play', h:h.id, card:c.id, target:(tgt || h).id}); await wait(); };
  const txt = c => makeCard(c).querySelector('.cdesc').textContent;
  const W = {one:1, two:2, three:3, four:4};
  const firstAtk = (pred) => Object.keys(CARDS).find(k => { const d = CARDS[k]; return d.spec === h.spec && d.type === 'attack' && d.dmg > 0 && !d.aoe && !d.hits && pred(d); });
  const M = {
    sgstagepres: { exp: t => { const x = +t.match(/gives \+(\d+) damage/)[1], per = +t.match(/per (\d+) Cheer/)[1]; return {bonus: Math.floor(14 / per) * x}; },
      run: async c => { const ak = firstAtk(d => !d.sgEncore && !(d.ax && (d.ax.sgEncore || d.ax.sgCheer))) ; const e = alive0()[0];
        const hit = async ch => { e.hp = 5000; e.block = 0; e.status = {}; sgS(h).cheer = ch; const a = newCard(ak); await play(a, e); return 5000 - e.hp; };
        await play(c); const d0 = await hit(0), d1 = await hit(14); sgS(h).cheer = 14; return {bonus: d1 - d0, fnBonus: sgStarBonus(h), ak}; } },
    sgcharttopper: { exp: t => ({gain: +t.match(/Gain (\d+) Cheer at the start/)[1], max: +t.match(/max Cheer is (\d+)/)[1]}),
      run: async c => { const base = async on => { if(on){ await play(c); } sgS(h).cheer = 0; S.phase = 'hero'; await startTeamTurn(); await wait(); return sgS(h).cheer; };
        const b0 = await base(false); reset(); const b1 = await base(true); return {gain: b1 - b0, max: sgIdolMax(h)}; } },
    sgprismatic: { exp: t => ({spots: Math.min(Object.keys(S.heroes).length, 1 + +t.match(/on (\d+) more hero/)[1])}),
      run: async c => { await play(c); S.sgSpot = []; for(const u of Object.values(S.heroes)) sgSpotSet(u, h); return {spots: (S.sgSpot || []).length}; } },
    sgsuperstar: { exp: t => ({less: +t.match(/costs (\d+) less/)[1]}),
      run: async c => { const ek0 = Object.keys(CARDS).find(k => CARDS[k].ax && CARDS[k].ax.sgEncore); CARDS.__enc = {...CARDS[ek0], ax:{...CARDS[ek0].ax, sgEncore:8}}; const ek = '__enc'; const ec = newCard(ek);
        const c0 = sgEncCost(h, ec); await play(c); return {less: c0 - sgEncCost(h, ec), ek, c0}; } },
    c3_apex: { exp: t => { const x = t.match(/attacks (\w+) more/)[1]; return {extra: W[x] || +x}; },
      run: async c => { const cnt = async () => { h.servants = []; alive0().forEach(e => { e.hp = 5000; e.block = 0; e.status = {}; }); summonServant(h, 'spawn', {atk:100}); const sv = servantsOf(h)[0]; sv.bw = 0; await servantsActInner(h); const L = alive0(); const tot = L.reduce((a, e) => a + 5000 - e.hp, 0); h.servants = []; return tot; };
        const a0 = await cnt(); await play(c); const a1 = await cnt(); return {extra: a0 ? Math.round((a1 - a0) / a0) : -1}; } },
    th2_ladyluck: { exp: t => { const m = t.match(/roll a ([\d, or]+),/)[1].match(/\d+/g).map(Number); return {upto: Math.max(...m)}; },
      run: async c => { await play(c); const keep = rng; let upto = 0; try { for(let r = 1; r <= 6; r++){ rng = () => (r - 1) / 6 + 0.01; h.thLuck = 0; h.thRigged = 0; const o = thRollCalc(h, {noLuck:true}); if(o.conv) upto = r; else break; } } finally { rng = keep; } return {upto}; } },
    goldenempire: { exp: t => { const a = +t.match(/Gain (\d+) Gold per card/)[1], m = t.match(/\+(\d+) damage per hit per (\d+) Gold, \+(\d+) more/); return {gold:a, bonus200: Math.floor(200 / +m[2]) * +m[1] + +m[3], bonus150: Math.floor(150 / +m[2]) * +m[1]}; },
      run: async c => { await play(c); const bk = Object.keys(CARDS).find(k => CARDS[k].spec === h.spec && CARDS[k].type === 'block' && !(CARDS[k].ax && Object.keys(CARDS[k].ax).some(q => /gold|spend/i.test(q))) && !CARDS[k].gold);
        h.gold = 0; await play(newCard(bk)); const gold = h.gold; h.gold = 200; const b200 = empireBonus(h); h.gold = 150; const b150 = empireBonus(h); return {gold, bonus200:b200, bonus150:b150}; } },
    avatarrage: { exp: t => ({per: +t.match(/Attacks \+(\d+) damage per threshold/)[1], thr: t.match(/thresholds (\d+)%/)[1] | 0}),
      run: async c => { h.hp = 100; try { await play(c, alive0()[0]); } catch(e){} if(!h.status.avatarRage){ h.hp = 100; await play(c); } h.hp = 1; const d1 = krPassiveDmg(h); const keep = h.status.avatarRage; delete h.status.avatarRage; const d0 = krPassiveDmg(h); h.status.avatarRage = keep; return {per: Math.round((d1 - d0) / 3), thr: krThr(h)[0]}; } },
    infcircuit: { exp: t => ({hits: +t.match(/gains \+(\d+) hits/)[1], thr: +t.match(/same enemy (\d+) times/)[1]}),
      run: async c => { await play(c); const e = alive0()[0]; const lk = Object.keys(CARDS).find(k => CARDS[k].spec === 'elemental' && CARDS[k].el === 'light' && CARDS[k].dmg > 0 && !CARDS[k].aoe);
        const thr = h.status.infCircuit; S.m2lh = {[e.id]: thr - 1}; h.m2.icBonus = 0; await play(newCard(lk), e); const ib = h.m2.icBonus || 0;
        const c2 = newCard(lk), s2 = stats(c2), h0 = s2.hits || 1; h.m2.lcount = 1000; m2Pre(h, c2, s2, cardD(c2), e, e); return {hits: (s2.hits || 1) - h0, ib, thr}; } },
    stormengine: { exp: t => ({hits: +t.match(/gains \+(\d+) hits/)[1], every: +t.match(/Every (\d)/)[1]}),
      run: async c => { await play(c); const e = alive0()[0]; const lk = Object.keys(CARDS).find(k => CARDS[k].spec === 'elemental' && CARDS[k].el === 'light' && CARDS[k].dmg > 0 && !CARDS[k].aoe);
        const n = h.status.stormEngine; const c2 = newCard(lk), s2 = stats(c2), h0 = s2.hits || 1; h.m2.icBonus = 0; h.m2.lq = []; h.m2.lcount = n - 1; m2Pre(h, c2, s2, cardD(c2), e, e); return {hits: (s2.hits || 1) - h0, every:n}; } },
  };
  const GENERIC = GEM_ORDER.filter(t => !Object.values(SPEC_GEMS).some(v => v.includes(t)));
  const rows = [];
  for(const key of keys){ const d0 = CARDS[key], m = M[key]; const gl = [...GENERIC, ...((SPEC_GEMS[d0.spec]) || [])].filter(g => GEM_TYPES[g]);
    for(const v of ['N', 'U', 'F', 'FU']){
      const mk = gems => ({...newCard(key), upgraded: v.includes('U'), foil: v[0] === 'F', gems});
      for(const gg of [null, ...gl.flatMap(t => [{t, tier:3}, {t, tier:6}])]){
        const row = {key, v, gem: gg ? gg.t + ':' + gg.tier : '-'};
        try { const gem = gg ? {id:5000 + rows.length, type:gg.t, tier:gg.tier} : null; const c = mk(gem ? [gem] : []);
          if(gem){ const sk = canSocket(mk([]), gem); if(sk){ continue; } }
          const t = txt(c); row.txt = t.slice(29, 200); reset(); row.got = await m.run(c);
          if(/–/.test(t)){ const lo = m.exp(t.replace(/(\d+)–(\d+)/g, '$1').replace(/one|two/, 'one')), hi = m.exp(t.replace(/(\d+)–(\d+)/g, '$2')); row.exp = {lo, hi}; row.ok = Object.keys(lo).every(q => row.got[q] >= Math.min(lo[q], hi[q]) && row.got[q] <= Math.max(lo[q], hi[q])); }
          else { row.exp = m.exp(t); row.ok = Object.keys(row.exp).every(q => row.exp[q] === row.got[q]); }
          if(gg && gg.t === 'cuts'){ row.ok = 'cuts'; }
        } catch(e){ row.err = String(e).slice(0, 200); row.ok = false; }
        rows.push(row); } }
    // Stapeln: Grundkarte + Karte mit Bolster (falls sockelbar)
    try { const bol = ['bolstergem', 'bloodpactgem'].find(t => !canSocket(newCard(key), {id:1, type:t, tier:6}));
      if(bol && key !== 'sgcharttopper' && key !== 'c3_apex'){ reset(); const a = newCard(key), b = {...newCard(key), gems:[{id:77, type:bol, tier:6}]};
        await play(a); const keepRun = m.run; const r = await m.run(b); rows.push({key, v:'stack N+' + bol, gem:'-', got:r, bcl: JSON.stringify(h.bcl[d0.buff.key])}); } } catch(e){ rows.push({key, v:'stack', err:String(e).slice(0, 200)}); }
  }
  return rows; }
