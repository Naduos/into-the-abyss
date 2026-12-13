# Radius-Gem (29.11. abends): wirkt auch auf Block- und Buff-Karten – weitere Helden bekommen den Block bzw. den Buff.
R("  if(g.type === 'radius' && !d.dmg && d.healAll) return 'Already heals ALL';",
  """  if(g.type === 'radius' && !d.dmg && d.healAll) return 'Already heals ALL';
  if(g.type === 'radius' && !d.dmg && d.blockAll && !d.block) return 'Already gives ALL Block';
  if(g.type === 'radius' && !d.dmg){                                       // Radius ohne Schaden: weitere Helden bekommen die Wirkung (Block, Buffs, Guard …)
    if(d.buffAll) return 'Already buffs ALL';
    if(d.buff && d.buff.key && RADIUS_NO_BUFF.has(d.buff.key)) return 'Class-specific buff';
    if(d.type === 'buff' && !(d.buff && d.buff.key) && !d.block) return 'This buff only works for you';
    return ''; }""")
R("  if(t.attackOnly && !d.dmg && !d.blockStrike) return g.type === 'radius' ? 'Attacks or heals only' : 'Attacks only';",
  "  if(t.attackOnly && !d.dmg && !d.blockStrike) return g.type === 'radius' ? 'Attacks, heals, Block or buffs only' : 'Attacks only';")
R("fx:t=>`Hits +${t-2} more enem${t>3?'ies':'y'} (heals: +${t-2} more hero${t>3?'es':''})`},",
  "fx:t=>`Hits +${t-2} more enem${t>3?'ies':'y'} (heals, Block, buffs: +${t-2} more hero${t>3?'es':''})`},")
R("  if(s.heal && !s.dmg && s.extra > 0) L.push(`<b class=\"up\">Also heals ${s.extra} more hero${s.extra > 1 ? 'es' : ''}</b> (lowest HP).`);",
  """  if(s.heal && !s.dmg && s.extra > 0) L.push(`<b class="up">Also heals ${s.extra} more hero${s.extra > 1 ? 'es' : ''}</b> (lowest HP).`);
  if(s.block && !s.heal && !s.dmg && s.extra > 0 && !(s.ax && s.ax.piSpot)) L.push(`<b class="up">${s.extra} more hero${s.extra > 1 ? 'es' : ''} also gain${s.extra > 1 ? '' : 's'} the Block</b> (most threatened).`);
  if(s.buff && !s.buffAll && !s.dmg && s.extra > 0 && !(s.ax && s.ax.piSpot) && !RADIUS_NO_BUFF.has(s.buff.key)) L.push(`<b class="up">${s.extra} more hero${s.extra > 1 ? 'es' : ''} also get${s.extra > 1 ? '' : 's'} this buff.</b>`);
  else if(!s.block && !s.heal && !s.dmg && !s.buff && s.extra > 0 && !(s.ax && s.ax.piSpot) && !(s.ax && s.ax.efuse) && !(s.ax && s.ax.dbGather)) L.push(needsTarget(s) ? `<b class="up">Its debuffs also hit ${s.extra} nearby enem${s.extra > 1 ? 'ies' : 'y'}.</b>` : `<b class="up">${s.extra} more hero${s.extra > 1 ? 'es' : ''} also get${s.extra > 1 ? '' : 's'} its Block and buffs.</b>`);""")
R("function buffApply(u, key, n){", """/* Radius: weitere Helden für Block/Buff – zuerst die mit dem meisten eingehenden Schaden, dann die mit den wenigsten HP */
function radiusHeroes(main, n){
  const inc = u => { try { return typeof incomingFor === 'function' ? incomingFor(u) || 0 : 0; } catch(e){ return 0; } };
  return living().filter(x => x !== main).sort((a, b) => inc(b) - inc(a) || a.hp / a.maxHp - b.hp / b.maxHp).slice(0, n);
}
/* Buffs, die nur mit der Mechanik der eigenen Klasse/Subklasse etwas tun (Knockout-Schlag, Sanity/Corruption, Greed, Diener, Elemente, Geister, Plunder) – kein Radius */
const RADIUS_NO_BUFF = new Set(['maxRange', 'plan', 'training', 'deepmark', 'binding', 'restraint', 'regain', 'voidembrace', 'forbidden', 'dreameater', 'riches', 'empire',
  'instinct', 'awakening', 'commander', 'mutation', 'heartabyss', 'infCircuit', 'stormEngine', 'avatarEl', 'spWolf', 'communion', 'feral', 'avatarWild', 'dmthief', 'soaked']);
function buffApply(u, key, n){""")

# Generisch: Vorher/Nachher am Empfänger – gewonnener Block und neue/höhere Buffs gehen auch an die Radius-Helden
R("  const recipient = (target && target.hero && !target.dead && heroTargetable(d)) ? target : h;",
  "  const recipient = (target && target.hero && !target.dead && heroTargetable(d)) ? target : h;\n  const radSnap = !s.dmg && s.extra > 0 ? {u:recipient, block:recipient.block || 0, st:{...recipient.status}} : null;   // Radius ohne Schaden")
R("  if(!h.dead){ await soulLinkTrigger(h, c, wasResonant); kinship(c); }   // Soulbinder",
  "  if(!h.dead){ await soulLinkTrigger(h, c, wasResonant); kinship(c); }   // Soulbinder\n  if(radSnap && !h.dead) await radiusSpread(h, s, radSnap);")
R("function buffApply(u, key, n){", """const RADIUS_NO_KEYS = new Set(['depth', 'momentum', 'payback', 'paybackNext', 'fury', 'combo', 'corruption', 'hot', 'mutdouble', 'toxmight', 'arcaneOv', 'dmdelay', 'dmcombo', 'krkillgold']);
async function radiusSpread(h, s, snap){                                 // Radius auf Karten ohne Schaden
  const u = snap.u, L = radiusHeroes(u, s.extra); if(!L.length) return;
  const db = (u.block || 0) - snap.block, ds = [];
  for(const k of Object.keys(u.status || {})){ const v = u.status[k], v0 = snap.st[k] || 0;
    if(typeof v === 'number' && v > v0 && STATUS[k] && !DEBUFF_SET.has(k) && !RADIUS_NO_KEYS.has(k) && !RADIUS_NO_BUFF.has(k)) ds.push([k, v - v0]); }
  if(db <= 0 && !ds.length) return;
  await sleep(120);
  for(const x of L){ if(x.dead) continue;
    if(db > 0) gainBlock(x, db, true);
    for(const [k, n] of ds){ if(s.buff && s.buff.key === k) buffApply(x, k, s.buff.n); else if(BUFF_LEVEL_KEYS[k]) buffApply(x, k, n); else applyStatus(x, k, n); }
    retrigger(x.el, 'shield'); updateUnit(x); }
}
function buffApply(u, key, n){""")
# Radius auf Skills gegen einen Gegner (ohne Schaden): neue Debuffs am Ziel gehen auch an die Nachbarn
R("  AX.target = enemyTarget;\n", "  AX.target = enemyTarget;\n  const radE = !s.dmg && s.extra > 0 && enemyTarget ? {u:enemyTarget, st:{...enemyTarget.status}} : null;   // Radius: Debuffs verteilen\n", 1)
R("  if(radSnap && !h.dead) await radiusSpread(h, s, radSnap);", "  if(radSnap && !h.dead) await radiusSpread(h, s, radSnap);\n  if(radE && !h.dead) await radiusSpreadEnemy(h, s, radE);")
R("async function radiusSpread(h, s, snap){", """async function radiusSpreadEnemy(h, s, snap){                          // Radius: Debuffs des Ziels auch auf die Nachbarn
  const t = snap.u, ds = [];
  for(const k of Object.keys(t.status || {})){ const v = t.status[k], v0 = snap.st[k] || 0; if(typeof v === 'number' && v > v0 && DEBUFF_SET.has(k)) ds.push([k, v - v0]); }
  if(!ds.length) return;
  const L = withNeighbors(t, s.extra).filter(x => x !== t && !x.dead); if(!L.length) return;
  await sleep(120);
  const pa = S.actor; S.actor = h;
  for(const e of L) for(const [k, n] of ds){
    if(k === 'scorch'){ e.status.scorch = Math.max(e.status.scorch || 0, t.status.scorch); e.m2scT = Math.max(e.m2scT || 0, t.m2scT || 1); updateUnit(e); }
    else applyStatus(e, k, n); }
  S.actor = pa;
}
async function radiusSpread(h, s, snap){""")
