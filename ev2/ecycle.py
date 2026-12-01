# Eternal Cycle (29.11.): aktueller Spirit-Effekt 4×, upgegradet: der upgegradete Spirit-Effekt 4×
R("""  eternalcycle: {name:'Eternal Cycle',     rarity:'legendary', cost:2, type:'skill', ax:{cycle:3}, up:{ax:{cycle:1}}, upText:'4 times',
    txt:(s, x, b) => [`Trigger your current Spirit Card's effect ${m2v(x.cycle, b('cycle'))} times.`]},""",
  """  eternalcycle: {name:'Eternal Cycle',     rarity:'legendary', cost:2, type:'skill', ax:{cycle:4}, up:{ax:{cycleUp:1}}, upText:'Upgraded effect',
    txt:(s, x, b) => [`Trigger your current Spirit Card's ${x.cycleUp ? '<b class="up">upgraded</b> ' : ''}effect ${x.cycle} times.`, x.cycleUp ? 'Upgraded: Wolf 3 damage + 1 Weak · Bear 3 Block + 1 Guard · Deer heal 5 · Spider 5 Poison · Raven draw 1 (+1 Energy at the end).' : '']},""")
R("  if(x.cycle && M.spirit) m2SpiritFx(h, M.spirit, x.cycle);", "  if(x.cycle && M.spirit) await m2SpiritFx(h, M.spirit, x.cycle, !!x.cycleUp);")
R("""function m2SpiritFx(h, k, times){                                       // Eternal Cycle / Avatar of the Wild+: Effekt der Spiritkarte mit klugen Zielen
  for(let i = 0; i < times && !h.dead; i++){
    if(k === 'wolf'){ const L = alive(); const e = L.length ? L.slice().sort((a, b) => m2IntentDmg(b) - m2IntentDmg(a))[0] : null; if(e){ dealDamage(e, 2); if(e.hp <= 0) killEnemy(e); else applyStatus(e, 'weak', 1); } }
    if(k === 'bear'){ const t = living().slice().sort((a, b) => incomingFor(b) - incomingFor(a))[0] || h; applyStatus(t, 'guard', 1); gainBlock(t, 2, true); }
    if(k === 'deer'){ const t = living().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(t) m2Heal(h, t, 3); }
    if(k === 'raven') drawCards(h, 1);
    if(k === 'spider'){ const e = alive().slice().sort((a, b) => b.hp - a.hp)[0]; if(e) applyStatus(e, 'poison', 3); }""",
  """async function m2SpiritFx(h, k, times, up){                             // Eternal Cycle / Avatar of the Wild+: jeder Auslöser wie ein eigener Kartenwurf, Ziele werden verteilt
  const V = up ? {dmg:3, weak:1, block:3, guard:1, heal:5, draw:1, poison:5, energy:1} : {dmg:2, weak:1, block:2, guard:1, heal:3, draw:1, poison:3, energy:0};   // upgegradeter Spirit-Effekt
  const used = new Map();                                                // wie oft wurde ein Ziel in dieser Serie schon getroffen
  const fewest = L => { const m = Math.min(...L.map(u => used.get(u) || 0)); return L.filter(u => (used.get(u) || 0) === m); };
  for(let i = 0; i < times && !h.dead; i++){
    if(i){ await sleep(PREVIEW || FASTFWD ? 0 : 330); if(h.dead) break; }
    try { m2SpiritFlash(h, k); } catch(e){}
    if(k === 'wolf'){ const L = alive(); if(!L.length) break; const C = fewest(L); const m0 = Math.min(...C.map(e => e.status.weak || 0));
      const e = C.filter(x => (x.status.weak || 0) === m0).sort((a, b) => m2IntentDmg(b) - m2IntentDmg(a))[0]; used.set(e, (used.get(e) || 0) + 1);
      dealDamage(e, V.dmg); if(e.hp <= 0) killEnemy(e); else applyStatus(e, 'weak', V.weak); }
    if(k === 'bear'){ const C = fewest(living()); const t = C.slice().sort((a, b) => incomingFor(b) - incomingFor(a))[0] || h; used.set(t, (used.get(t) || 0) + 1); applyStatus(t, 'guard', V.guard); gainBlock(t, V.block, true); }
    if(k === 'deer'){ const t = living().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(t) m2Heal(h, t, V.heal); }
    if(k === 'raven'){ drawCards(h, V.draw); if(V.energy && i === times - 1){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + V.energy); floatText(h, `+${V.energy} Energy`, 'blk'); updateUnit(h); } }
    if(k === 'spider'){ const L = alive(); if(!L.length) break; const e = fewest(L).sort((a, b) => b.hp - a.hp)[0]; used.set(e, (used.get(e) || 0) + 1); applyStatus(e, 'poison', V.poison); }
    if(h.status.spWolf && alive().length){ const e = pick(alive()); floatText(h, 'Spirit Wolf!', 'crit-f'); dealDamage(e, h.status.spWolf); if(e.hp <= 0) killEnemy(e); }   // zählt wie eine gespielte Spiritkarte
  }
}
function m2SpiritFxOld(h, k, times){
  for(let i = 0; i < 0; i++){""")
