window.TH = {
 VAR: ['base','block12','vuln','taunt','invis','intang','dots','enemyStr','guard','block200','bulwark','thorns'],
 CV: ['none','evuln','eblock','hstr','gem','low','gemlow'],
 cardVar(cv, h, c, t){ const E = alive(); let gem = null;
  if(cv === 'evuln') E.forEach(e => e.status.vulnerable = 2);
  if(cv === 'eblock') E.forEach(e => e.block = 15);
  if(cv === 'hstr') h.status.strength = 3;
  if(cv === 'gem' || cv === 'gemlow'){ const T = Object.keys(GEM_TYPES), o = (S.round * 7 + h.id.length * 3 + (c.id|0)) % T.length;
   for(let k = 0; k < T.length && !gem; k++){ const ty = T[(o + k) % T.length], G = GEM_TYPES[ty]; if(!G || G.rune) continue; const g = {type:ty, tier:Math.max(G.minTier || 1, 3 + (k % 3))};
    try { if(canSocket(c, g) === ''){ c.gems = [g]; gem = ty + ':' + g.tier; } } catch(x){} } }
  if(cv === 'low' || cv === 'gemlow'){ const s = stats(c), est = Math.max(1, (s.dmg || 0) * (s.hits || 1));
   for(const e of E){ const T = typeof c3BossThr === 'function' ? c3BossThr(e) : null;
    if(e.boss && T && T.length && cv === 'low'){ const v = Math.floor(e.maxHp * T[T.length - 1] / 100); e.hp = Math.max(1, v + 2); }
    else e.hp = Math.max(1, Math.min(e.hp, Math.round(est * .8))); } }
  E.forEach(updateUnit); heroList().forEach(updateUnit); return gem; },
 cardUndo(h){ alive().forEach(e => { delete e.status.vulnerable; e.block = 0; }); delete h.status.strength; },
 snap(){ return heroList().map(h => ({id:h.id, hp:h.hp, block:h.block||0, dead:!!h.dead})); },
 reset(){ for(const h of heroList()){ h.dead = false; h.maxHp = 600; h.hp = 600; h.block = 0; h.status = {}; h.turnDone = false; } },
 apply(v){ const L = formationLiving(), E = alive();
  const all = f => L.forEach(f);
  if(v==='block12') all(h => h.block = 12);
  if(v==='block200') all(h => h.block = 200);
  if(v==='vuln') all(h => h.status.vulnerable = 2);
  if(v==='taunt' && L[0]) L[0].status.taunt = 1;
  if(v==='invis' && L[1]) L[1].status.invis = 1;
  if(v==='intang' && L[0]) L[0].status.intangible = 1;
  if(v==='dots') all(h => { h.status.poison = 5; h.status.burn = 4; h.status.bleed = 3; });
  if(v==='enemyStr') E.forEach(e => { e.status.strength = (e.status.strength||0) + 3; e.status.weak = 1; });
  if(v==='guard') all(h => h.status.guard = 2);
  if(v==='bulwark') all(h => { h.status.bulwark = 30; h.block = 5; });
  if(v==='thorns') all(h => { h.status.thorns = 3; h.block = 8; });
  all(updateUnit); E.forEach(updateUnit); updateIncoming();
 },
 undo(v){ if(v==='enemyStr') alive().forEach(e => { e.status.strength = Math.max(0,(e.status.strength||0)-3); if(!e.status.strength) delete e.status.strength; delete e.status.weak; }); },
 async waitHero(){ for(let i=0;i<400 && (busy() || S.phase!=='hero');i++){ if(S.phase==='won'||S.phase==='defeat'||S.phase==='post') return false; await sleep(50);} return S.phase==='hero'; },
 async run(opt){ const out = []; const nV = TH.VAR.length; const rounds = opt.rounds || nV; const tag = opt.tag;
  for(let r=0; r<rounds; r++){
   if(!(await TH.waitHero())) { out.push({tag, r, err:'phase '+S.phase}); break; }
   TH.reset();
   if(opt.boss){ const e = S.enemies.find(x => x.boss && !x.dead); if(e){ const ph = Math.min(2, Math.floor(r / nV)); const frac = [1, .6, .3][ph]; e.hp = Math.ceil(e.maxHp*frac); try { await checkBossPhase(e); } catch(x){} await TH.waitHero(); } }
   else alive().forEach(e => { e.hp = e.maxHp; });
   const v = TH.VAR[r % nV];
   TH.apply(v); if(opt.hex){ for(const u of formationLiving()){ u.hand = u.hand.filter(c => c.key !== 'hex'); for(let k = 0; k < 2; k++) u.hand.push(newCard('hex')); } renderHand(); updateIncoming(); } await sleep(30);
   const cards = [];
   if(opt.cards){ const hs = heroList().filter(h => !h.dead); for(let i=0;i<hs.length;i++){ const h = hs[i];
     try { const cand = h.hand.filter(c => { const s = stats(c); return s.dmg > 0 && !CARDS[c.key].unplayable; }); if(!cand.length){ cards.push({hero:h.id, none:1}); continue; }
      const c = cand[(r + i) % cand.length], E = alive(); if(!E.length) break; const t = E[(r + i) % E.length]; h.energy = 10; h.turnDone = false; S.phase = 'hero';
      const cv = TH.CV[(r * 3 + i) % TH.CV.length], gem = TH.cardVar(cv, h, c, t);
      for(let k=0;k<200 && (busy() || PREVIEW);k++) await sleep(30);
      const sim = await simulatePlay(h.id, c.id, t.id, null);
      const b = new Map(S.enemies.map(e => [e.id, {hp:e.hp, blk:e.block||0, dead:!!e.dead}])); const hp0 = heroList().map(u => u.hp);
      S.actor = h; const idx = h.hand.indexOf(c); let tg = needsTarget(stats(c)) ? t : null; { const tt0 = tauntEnemy(); if(tg && !tg.hero && stats(c).dmg && tt0 && tt0 !== tg) tg = tt0; }   // wie execute('play'): Taunt lenkt um
      await playCard(h, idx, tg);
      for(let k=0;k<200 && (busy() || PREVIEW);k++) await sleep(30); await sleep(60); S.actor = null;
      const real = {}; for(const e of S.enemies){ const q = b.get(e.id); if(!q) continue; real[e.id] = {hp: Math.max(0, q.hp - Math.max(0,e.hp)), dead: !!e.dead || e.hp <= 0}; }
      const simO = {}; for(const e of S.enemies){ const q = sim[e.id]; if(q) simO[e.id] = {hp:q.hp, dead:q.dead}; }
      const hurtR = {}; heroList().forEach((u,k) => { if(hp0[k] > u.hp) hurtR[u.id] = hp0[k] - Math.max(0,u.hp); });
      cards.push({hero:h.id, card:c.key, up:!!c.up, foil:!!c.foil, tgt:t.name, tid:t.id, cv, gem, boss:!!t.boss, nm:(t.nmAfx||[]).join('+'), sim:simO, real, hurtSim:sim._hurt||{}, hurtReal:hurtR, simKeys:Object.keys(sim).length});
     } catch(x){ cards.push({hero:h.id, err:String(x).slice(0,120)}); } h.turnDone = false; TH.cardUndo(h); }
     for(const e of alive()) if(e.hp > e.maxHp) e.hp = e.maxHp; await TH.waitHero(); heroList().forEach(updateUnit); alive().forEach(updateUnit); updateIncoming(); await sleep(30); }
   const pre = heroList().map(h => { const n = incomingFor(h); const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); const tip = box ? (box.dataset.tip||'') : '';
     const m = tip.match(/Incoming this round: (\d+) damage/); return {id:h.id, n, hits:(h._incHits||[]).slice(), tipN: m ? +m[1] : (box && box.innerHTML ? -1 : 0), kind: box ? (box.className.match(/safe|broken|hit/)||[''])[0] : '', skull: !!(box && box.querySelector('.dpk')), hp:h.hp, block:h.block||0}; });
   const intents = alive().map(e => e.name + ':' + (e.intent ? (e.intent.name||'') : '-') + (e.intent && e.intent.dmg ? ' d'+e.intent.dmg+'x'+(e.intent.hits||1)+(e.intent.atk?' '+e.intent.atk:'') : ''));
   const rnd0 = S.round; let snap = null; const _sr = startRound;
   startRound = async function(){ if(!snap) snap = TH.snap(); startRound = _sr; return _sr.apply(this, arguments); };
   S.phase = 'hero'; let thrown = null;
   if(opt.hex) try { for(const u of heroList()) if(!u.dead){ S.actor = u; await finishHeroTurn(u); S.actor = null; } } catch(x){ thrown = 'hex ' + String(x); }
   try { await enemyTurn(); } catch(x){ thrown = String(x); }
   startRound = _sr; if(!snap) snap = TH.snap();
   const real = heroList().map(h => { const s = snap.find(q => q.id===h.id) || {hp:h.hp, block:h.block, dead:h.dead}; const p = pre.find(q => q.id===h.id); return {id:h.id, dHp:p.hp - s.hp, dBlk:p.block - s.block, dead:s.dead}; });
   out.push({tag, r, v, intents, pre, real, thrown, round:rnd0, cards, hex:!!opt.hex});
   TH.undo(v);
   if(S.phase==='won'||S.phase==='defeat'||S.phase==='post') break;
  }
  return out; }
};
