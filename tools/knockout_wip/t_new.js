// Verhalten der neuen Karten in Szenarien. Arg: {style}. Ergebnis: {name:{ok:bool, got, exp}}
(async (arg) => {
  const h = S.heroes.brawler, out = {}; const style = arg.style || null; if(style) h.koStyle = style; else delete h.koStyle;
  const sleep = ms => new Promise(r => setTimeout(r, ms)); const wq = async () => { for(let i = 0; i < 800 && busy(); i++) await sleep(20); };
  const V = {N:{}, U:{upgraded:true}, F:{foil:true}, FU:{upgraded:true, foil:true}};
  const reset = (st = {}, o = {}) => { for(const k of Object.keys(h.status)) delete h.status[k]; h.status.fury = 0; Object.assign(h.status, st);
    for(const k of Object.keys(h)) if(/^ko[A-Z]/.test(k) && k !== 'koStyle') delete h[k]; h.guardLock = false; h.block = 0; h.hp = h.maxHp = 100; h.energy = 10;
    h.discard = []; h.hand = []; h.draw = [1,2,3,4,5,6,7].map(i => newCard(i % 2 ? 'ironjaw' : 'grit')); for(const e of S.enemies){ e.hp = e.maxHp = 900; e.block = 0; e.status = {}; e.dead = false; }
    S.active = h.id; S.phase = 'hero'; Object.assign(h, o); };
  const play = async (k, v, tgt) => { const c = {...newCard(k), ...V[v]}; c.gems = []; h.hand.push(c); const s = stats(c);
    const t = tgt || (s.ax && s.ax.needT ? S.enemies[0].id : h.id); await dispatch({t:'play', h:h.id, card:c.id, target:t}); await wq(); return {c, s}; };
  const rec = (n, ok, got, exp) => { out[n] = {ok:!!ok, got, exp}; };
  const D = style === 'def';
  const fury = x => x;   // Fury aus Guard (DEF): +1 je Guard
  // Rope-a-Dope
  for(const v of ['N', 'U', 'F', 'FU']){ reset({weak:2, poison:3, burn:1}); const {s} = await play('ko_rope', v);
    const g = s.guard; rec('rope ' + v, h.status.guard === g && h.status.taunt === (v === 'U' || v === 'FU' ? 2 : 1) && (['weak', 'poison', 'burn'].filter(k => h.status[k]).length === 1) && (h.status.fury || 0) === (D ? g : 0), {g:h.status.guard, taunt:h.status.taunt, left:['weak', 'poison', 'burn'].filter(k => h.status[k]), f:h.status.fury}, {g, taunt:(v === 'U' || v === 'FU') ? 2 : 1}); }
  // Cover Up
  for(const v of ['N', 'U', 'F', 'FU']){ for(const pre of [0, 3, 9]){ reset({guard:pre}); const {s} = await play('ko_cover', v); const G = pre + s.ax.c3g, blk = Math.min(s.ax.c3m, 2 * G);
    rec(`cover ${v} pre${pre}`, h.status.guard === G && h.block === blk && (h.status.fury || 0) === (D ? s.ax.c3g : 0), {g:h.status.guard, b:h.block, f:h.status.fury}, {g:G, b:blk}); } }
  // Thick Skin: Status + Wirkung zu Beginn des naechsten Zuges
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_skin', v); const n = s.buff.n; const ok1 = h.status.toughen === n;
    h.status.guard = 0; h.status.fury = 0; h.turnDone = false; const r0 = S.round; await dispatch({t:'end', h:h.id}); for(let i = 0; i < 400 && !(S.phase === 'hero' && S.round > r0 && !busy()); i++) await sleep(50);
    rec('skin ' + v, ok1 && h.status.guard === n && (h.status.fury || 0) >= (D ? n : 0), {toughen:n, g:h.status.guard, f:h.status.fury, rd:S.round - r0}, {g:n}); }
  // Turtle Up
  for(const v of ['N', 'U', 'F', 'FU']){ for(const pre of [0, 3, 8]){ reset({guard:pre}); const {s} = await play('ko_turtle', v); const g1 = pre + 1, ex = Math.min(s.ax.c3m, g1), tot = g1 + ex;
    rec(`turtle ${v} pre${pre}`, h.status.guard === tot && (h.status.fury || 0) === (D ? 1 + ex : 0), {g:h.status.guard, f:h.status.fury}, {g:tot, f:D ? 1 + ex : 0}); } }
  // Tough as Nails
  for(const v of ['N', 'U', 'F', 'FU']){ reset({guard:4}); const {s} = await play('ko_nails', v); const n = s.buff.n; h.hp = 50; const f0 = h.status.fury || 0; const e = S.enemies[0]; const pa = S.actor; S.actor = e; dealDamage(h, 10); dealDamage(h, 10); S.actor = pa;
    rec('nails ' + v, h.status.koNails === n && h.hp >= 50 + 2 * n - 20 + 0 && h.status.guard === 2, {n:h.status.koNails, hp:h.hp, g:h.status.guard}, {n}); }
  // Granite Chin
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_granite', v); const n = s.buff.n; h.status.fury = 0; applyStatus(h, 'guard', 2);
    rec('granite ' + v, h.status.koGranite === n && h.status.guard === 2 + n && (h.status.fury || 0) === (D ? 2 + n : 0), {n:h.status.koGranite, g:h.status.guard, f:h.status.fury}, {g:2 + n}); }
  // Come and Get It
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_comeget', v); const g = s.guard; const f1 = h.status.fury || 0; const e = S.enemies[0]; const pa = S.actor; S.actor = e; dealDamage(h, 5); dealDamage(h, 5); S.actor = pa;
    const lockOk = h.guardLock === true && h.status.koCome === 1 && h.status.taunt >= 1;
    const r0 = S.round; h.turnDone = false; await dispatch({t:'end', h:h.id}); for(let i = 0; i < 400 && !(S.phase === 'hero' && S.round > r0 && !busy()); i++) await sleep(50);
    rec('comeget ' + v, lockOk && h.status.guard >= g + 2 && !h.guardLock && !h.status.koCome, {g:h.status.guard, lock:lockOk, after:[h.guardLock, h.status.koCome], f1}, {g:g + 2}); }
  // Jump Rope, Showboat, Crowd
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_jumprope', v); rec('jump ' + v, h.status.fury === (D ? 0 : s.fury) && h.hand.length === s.draw, {f:h.status.fury, hand:h.hand.length}, {f:D ? 0 : s.fury, draw:s.draw});
    reset(); const b = await play('ko_showboat', v); rec('showboat ' + v, h.status.guard === b.s.guard && h.status.combo === 1 && (h.status.power || 0) === (b.s.power || 0) && (h.status.fury || 0) === (D ? b.s.guard : 0), {g:h.status.guard, combo:h.status.combo, p:h.status.power, f:h.status.fury}, {g:b.s.guard, p:b.s.power});
    reset(); const cr = await play('ko_crowd', v); rec('crowd ' + v, h.status.power === cr.s.power && h.status.reach === 1 && (h.status.fury || 0) === 0, {p:h.status.power, reach:h.status.reach, f:h.status.fury}, {p:cr.s.power}); }
  // Big Talk
  for(const v of ['N', 'U']){ for(const pre of [0, 9]){ reset({fury:pre}); const en0 = h.energy; const {s} = await play('ko_bigtalk', v); const f = pre + (D ? 0 : s.fury), cost = s.cost; rec(`bigtalk ${v} pre${pre}`, h.status.fury === f && h.energy === en0 - cost + (f >= 10 ? 1 : 0), {f:h.status.fury, en:h.energy}, {f, en:en0 - cost + (f >= 10 ? 1 : 0)}); } }
  // Second Round: Fury bleibt nach dem Schlag
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_round2', v); const keep = s.ax.c3k; const had = h.status.koKeep === keep; h.status.fury = 12; await checkPunchInner(h); await wq();
    rec('round2 ' + v, had && h.status.fury === keep && !h.status.koKeep, {had, f:h.status.fury}, {keep}); }
  // Unleash: Ziel waehlen
  for(const v of ['N', 'U']){ reset({fury:D ? 15 : 13}); const e1 = S.enemies[0], e2 = S.enemies[S.enemies.length - 1]; e1.hp = e1.maxHp = 800; e2.hp = e2.maxHp = 300; const c = {...newCard('ko_unleash'), ...V[v]}; c.gems = []; h.hand.push(c);
    const need = !!stats(c).ax.needT; await dispatch({t:'play', h:h.id, card:c.id, target:e2.id}); await wq();
    const foc = h.koFocus === e2.id; const hp0 = e2.hp; h.status.fury = 16; await checkPunchInner(h); await wq();
    rec('unleash ' + v, need && foc && e2.hp < hp0, {need, foc, hpAfter:e2.hp, hp0}, {}); }
  { reset({fury:2}); const c = newCard('ko_unleash'); h.hand.push(c); const need = !!stats(c).ax.needT; await dispatch({t:'play', h:h.id, card:c.id, target:h.id}); await wq(); rec('unleash low fury (no target)', !need && !h.koFocus && h.hand.length === 0, {need, focus:h.koFocus, f:h.status.fury}, {}); }
  // Megaton: Zusatztreffer je 5 Fury
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_megaton', v); const m = s.ax.c3m; const had = h.status.koMega === m; h.status.fury = 20; for(const e of S.enemies){ e.hp = e.maxHp = 9000; }
    const e = koTarget(h); const nh = []; const dd = dealDamage; dealDamage = function(t){ if(t === e) nh.push(1); return dd.apply(this, arguments); };
    try { await checkPunchInner(h); await wq(); } finally { dealDamage = dd; }
    const exp = (1 + Math.min(m, 4)) * 2;   // 20 Fury: Schlag + Overcharged-Zusatzschlag (120 %), je (1+extra) Treffer
    rec('megaton ' + v, had && nh.length === exp, {had, hits:nh.length}, {hits:exp}); }
  // Muscle Memory
  for(const v of ['N', 'U', 'F', 'FU']){ reset(); const {s} = await play('ko_muscle', v); const n = s.buff.n; applyStatus(h, 'power', 2); applyStatus(h, 'power', 1);
    rec('muscle ' + v, h.status.koMuscle === n && h.status.power === 3 + 2 * n, {n:h.status.koMuscle, p:h.status.power}, {p:3 + 2 * n}); }
  // Stapeln (zwei Kopien)
  { reset(); await play('ko_granite', 'N'); await play('ko_granite', 'N'); applyStatus(h, 'guard', 1); rec('granite x2 stacks', h.status.koGranite === 2 && h.status.guard === 3, {n:h.status.koGranite, g:h.status.guard}, {}); }
  { reset(); await play('ko_muscle', 'N'); await play('ko_muscle', 'N'); applyStatus(h, 'power', 1); rec('muscle x2 stacks', h.status.koMuscle === 2 && h.status.power === 3, {n:h.status.koMuscle, p:h.status.power}, {}); }
  return out; })
