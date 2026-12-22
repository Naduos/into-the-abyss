/* === PALADIN-NEUAUFLAGE (29.11.2026): 39 Karten, Dornen, Taunt (nur von vorne), Schutzeffekte. Präfix pl === */
krAdd({
  // Common
  shieldfaith:  {name:'Shield of Faith',     rarity:'common', cost:1, type:'block', block:8, selfOnly:true, up:{block:3}, upText:'11 Block'},
  pholystrike:  {name:'Holy Strike',         rarity:'common', cost:1, type:'attack', dmg:7, up:{dmg:3}, upText:'10 damage', artFrom:'holystrike'},
  retribution:  {name:'Retribution',         rarity:'common', cost:1, type:'skill', thorns:5, selfOnly:true, up:{thorns:3}, upText:'8 Thorns', artFrom:'thornshield'},
  protectweak:  {name:'Protect the Weak',    rarity:'common', cost:1, type:'block', block:7, allyTarget:true, up:{block:3}, upText:'10 Block', artFrom:'blessedward'},
  tauntpresence:{name:'Taunting Presence',   rarity:'common', cost:2, type:'skill', block:5, selfOnly:true, kx:{taunt:1}, up:{block:3, kx:{taunt:1}}, upText:'2 turns, 8 Block', artFrom:'rally'},
  playonhands:  {name:'Lay on Hands',        rarity:'common', cost:1, type:'skill', heal:6, allyTarget:true, up:{heal:3}, upText:'Heal 9', artFrom:'layhands'},
  blessedarmor: {name:'Blessed Armor',       rarity:'common', cost:1, type:'block', block:6, thorns:3, selfOnly:true, up:{block:3, thorns:2}, upText:'9 Block, 5 Thorns', artFrom:'counter'},
  smite:        {name:'Smite',               rarity:'common', cost:1, type:'attack', dmg:6, kx:{debuffBonus:4}, up:{dmg:2, kx:{debuffBonus:2}}, upText:'8 damage, +6', artFrom:'hallowstrike'},
  vowprotect:   {name:'Vow of Protection',   rarity:'common', cost:1, type:'skill', allyTarget:true, kx:{drTarget:25}, up:{kx:{drTarget:10}}, upText:'35%', artFrom:'vigil'},
  shieldbash:   {name:'Shield Bash',         rarity:'common', cost:1, type:'attack', dmg:6, kx:{blk5Bonus:6}, up:{dmg:3, kx:{blk5Bonus:2}}, upText:'9 damage, +8', artFrom:'bash'},
  // Uncommon
  consecground: {name:'Consecrated Ground',  rarity:'uncommon', cost:2, type:'block', block:16, thorns:6, selfOnly:true, up:{block:6, thorns:3}, upText:'22 Block, 9 Thorns', artFrom:'consecrate'},
  pdivineshield:{name:'Divine Shield',       rarity:'uncommon', cost:2, type:'skill', allyTarget:true, kx:{drTarget:35}, up:{kx:{drTarget:15}}, upText:'50%', artFrom:'divineshield'},
  holychains:   {name:'Holy Chains',         rarity:'uncommon', cost:2, type:'skill', block:12, selfOnly:true, kx:{taunt:2}, up:{block:6, kx:{taunt:1}}, upText:'3 turns, 18 Block', artFrom:'penance'},
  retribaura:   {name:'Retributive Aura',    rarity:'uncommon', cost:2, type:'buff', buff:{key:'thornAmp', n:50}, buffText:'Your Thorns deal 50% more damage.', up:{buffN:25}, upText:'75%'},
  exorcism:     {name:'Exorcism',            rarity:'uncommon', cost:2, type:'attack', dmg:14, kx:{removeBuff:1}, up:{dmg:5, kx:{removeBuff:1}}, upText:'19 damage, 2 buffs', artFrom:'judgelight'},
  shieldfaithful:{name:'Shield of the Faithful', rarity:'uncommon', cost:2, type:'block', blockAll:7, kx:{selfBlock:6}, up:{blockAll:3, kx:{selfBlock:4}}, upText:'10 + 10', artFrom:'shieldwall'},
  holyrecovery: {name:'Holy Recovery',       rarity:'uncommon', cost:2, type:'skill', heal:12, allyTarget:true, kx:{cleanseTgt:1}, up:{heal:4, kx:{cleanseTgt:1}}, upText:'Heal 16, 2 stacks', artFrom:'martyr'},
  spikedfortress:{name:'Spiked Fortress',    rarity:'uncommon', cost:2, type:'block', block:14, thorns:9, selfOnly:true, up:{block:5, thorns:4}, upText:'19 Block, 13 Thorns', artFrom:'spikedwall'},
  enduringthorns:{name:'Enduring Thorns',    rarity:'uncommon', cost:2, type:'buff', buff:{key:'enduring', n:1}, buffText:'Your Thorns no longer disappear at the start of your turn.', buffTextUp:'Your Thorns no longer disappear at the start of your turn and <b class="up">gain +2 whenever you end your turn</b>.', up:{buffN:1}, upText:'+2 Thorns per turn'},
  // Rare
  judgmentdivine:{name:'Judgment of the Divine', rarity:'rare', cost:3, type:'attack', dmg:22, kx:{thorn10Pct:50}, up:{dmg:8, kx:{thorn10Pct:25}}, upText:'30 damage, +75%', artFrom:'crusade'},
  fortressfaith:{name:'Fortress of Faith',   rarity:'rare', cost:3, type:'block', block:30, thorns:15, selfOnly:true, up:{block:10, thorns:5}, upText:'40 Block, 20 Thorns', artFrom:'fortress'},
  guardianoath: {name:"Guardian's Oath",     rarity:'rare', cost:2, type:'buff', allyTarget:true, kx:{oath:1}, up:{initiate:true}, upText:'Initiate', artFrom:'holyoath'},
  holyreversal: {name:'Holy Reversal',       rarity:'rare', cost:2, type:'attack', dmg:12, kx:{thornsDmgPct:100, consumeThorns:100}, up:{dmg:4, kx:{thornsDmgPct:25}}, upText:'16 damage, 125%', artFrom:'shieldstrike'},
  divineprotect:{name:'Divine Protection',   rarity:'rare', cost:4, type:'block', blockAll:10, kx:{drAll:15}, up:{blockAll:3, kx:{drAll:5}}, upText:'13 Block, 20%', artFrom:'lightbulwark'},
  sacredvow:    {name:'Sacred Vow',          rarity:'rare', cost:2, type:'skill', block:18, selfOnly:true, kx:{taunt:2, vowHeal:3}, up:{block:8, kx:{vowHeal:2}}, upText:'26 Block, heal 5', artFrom:'prayershield'},
  radiantexorc: {name:'Radiant Exorcism',    rarity:'rare', cost:2, type:'attack', dmg:18, kx:{removeBuff:99, critIfRemoved:1}, up:{dmg:6}, upText:'24 damage', artFrom:'radiance'},
  thornedhalo:  {name:'Thorned Halo',        rarity:'rare', cost:3, type:'buff', buff:{key:'thornHalo', n:25}, buffText:'Whenever you gain Block, gain Thorns equal to 25% of it.', up:{buffN:15}, upText:'40%', artFrom:'thornhalo'},
  // Epic
  aegiscrusader:{name:'Aegis of the Crusader', rarity:'epic', cost:3, type:'block', blockAll:15, kx:{selfThorns:12}, up:{blockAll:6, kx:{selfThorns:6}}, upText:'21 Block, 18 Thorns', artFrom:'crusadewall'},
  divinebastion:{name:'Divine Bastion',      rarity:'epic', cost:3, type:'buff', buff:{key:'divBastion', n:20}, buffText:'Whenever you gain Block, heal yourself for 20% of it.', up:{buffN:10}, upText:'30%', artFrom:'bastion'},
  unbreakfaith: {name:'Unbreakable Faith',   rarity:'epic', cost:3, type:'buff', buff:{key:'unbreak', n:1}, buffText:'Whenever you fall below 50% HP (once per turn): gain 15 Block and 10 Thorns.', buffTextUp:'Whenever you fall below 50% HP (once per turn): gain <b class="up">20</b> Block and <b class="up">15</b> Thorns.', up:{buffN:1}, upText:'20 Block, 15 Thorns'},
  pheavenwrath: {name:"Heaven's Wrath",      rarity:'epic', cost:3, type:'attack', dmg:25, kx:{perFive:2}, up:{dmg:7, kx:{perFive:1}}, upText:'32 damage, +3', artFrom:'heavenwrath'},
  sacredsanct:  {name:'Sacred Sanctuary',    rarity:'epic', cost:4, type:'skill', kx:{drAll:50}, up:{kx:{drAll:15}}, upText:'65%', artFrom:'sanctum'},
  thornsjudg:   {name:'Thorns of Judgment',  rarity:'epic', cost:3, type:'attack', aoe:true, kx:{thornAoe:100, consumeThorns:50}, up:{kx:{thornAoe:50, consumeThorns:-25}}, upText:'150%, consume 25%'},
  lastbastion:  {name:'Last Bastion',        rarity:'epic', cost:3, type:'skill', block:30, selfOnly:true, kx:{taunt:1, bastionThorns:8}, up:{block:10, kx:{bastionThorns:4}}, upText:'40 Block, 12 Thorns', artFrom:'sanctuary'},
  // Legendary
  handdivine:   {name:'Hand of the Divine',  rarity:'legendary', cost:4, type:'block', blockAll:25, healAll:15, up:{blockAll:8, healAll:5}, upText:'33 Block, heal 20', artFrom:'holylight'},
  retribincarn: {name:'Retribution Incarnate', rarity:'legendary', cost:4, type:'buff', buff:{key:'retInc', n:1}, buffText:'Whenever you gain Thorns, gain 50% more. Your Thorns deal double damage. Gain 5 Thorns at the start of each turn.', buffTextUp:'Whenever you gain Thorns, gain <b class="up">75%</b> more. Your Thorns deal double damage. Gain <b class="up">7</b> Thorns at the start of each turn.', up:{buffN:1}, upText:'+75%, 7 Thorns', artFrom:'holyavenger'},
  celestialfort:{name:'Celestial Fortress',  rarity:'legendary', cost:4, type:'buff', buff:{key:'celFort', n:1}, buffText:'Whenever you Taunt, ALL heroes gain 10 Block. Whenever you gain Block, gain 5 Thorns.', buffTextUp:'Whenever you Taunt, ALL heroes gain <b class="up">15</b> Block. Whenever you gain Block, gain <b class="up">7</b> Thorns.', up:{buffN:1}, upText:'15 Block, 7 Thorns'},
  divinereckon: {name:'Divine Reckoning',    rarity:'legendary', cost:4, type:'attack', aoe:true, dmg:35, kx:{thornsDmgPct:150, consumeThorns:100}, up:{dmg:10, kx:{thornsDmgPct:50}}, upText:'45 damage, 200%', artFrom:'aegis'},
  avatarguard:  {name:'Avatar of the Guardian', rarity:'legendary', cost:4, type:'buff', buff:{key:'guardAvatar', n:1}, buffText:'Taunts last 1 turn longer. You gain 50% more Block. Whenever an ally takes damage, gain 5 Thorns. Whenever you are hit, heal 5 HP.', buffTextUp:'Taunts last <b class="up">2</b> turns longer. You gain <b class="up">75%</b> more Block. Whenever an ally takes damage, gain <b class="up">8</b> Thorns. Whenever you are hit, heal <b class="up">8</b> HP.', up:{buffN:1}, upText:'+2 turns, 75%, 8, 8', artFrom:'archangel'},
}, 'templar');
{ const P = SPECS.knight.find(x => x.id === 'templar');
  P.starter = ['pholystrike','pholystrike','playonhands','shieldfaith','shieldfaith','smite','blessedarmor','protectweak','retribution','tauntpresence'];
  HEROES.knight.starter = P.starter.slice();
  const G = SPECS.knight.find(x => x.id === 'gladiator');
  G.passiveName = 'Counterstrike';
  G.passive = 'At the end of his turn, 33% of his Block turns into bonus damage for his first Attack of the next turn (added once, to its first hit).';
}
/* ---------- Mechanik ---------- */
const plThornsOf = h => h.status.thorns || 0;
function plEnemyBuffs(e){ return Object.keys(e.status || {}).filter(k => (e.status[k] || 0) > 0 && STATUS[k] && !DEBUFF_SET.has(k) && !isLockedBuff(e, k)); }   // ohne feste Mechaniken (Unremovable)
function plTaunt(h, n){                                                 // Taunt nur von der vordersten Position
  if(formationLiving()[0] !== h){ if(!PREVIEW) floatText(h, 'Taunt fails – not in front', 'status-f'); return false; }
  const av = h.status.guardAvatar ? (h.status.guardAvatar >= 2 ? 2 : 1) * bcp(h, 'guardAvatar') : 0;
  h.status.taunt = Math.max(h.status.taunt || 0, n + av);
  if(!PREVIEW){ floatText(h, 'Come at me!', 'dmg'); updateUnit(h); setTimeout(() => living().forEach(syncRage), 0); }
  if(h.status.celFort) living().forEach(x => gainBlock(x, (h.status.celFort >= 2 ? 15 : 10) * bcp(h, 'celFort'), true));
  return true;
}
function plDr(u, pct){ const cur = u.m2dr && u.m2dr.until >= (S.round || 1) ? u.m2dr.pct : 0; u.m2dr = {pct:Math.max(cur, pct), until:S.round || 1}; if(!PREVIEW){ floatText(u, `−${pct}% damage`, 'blk'); updateUnit(u); } }
function plPre(h, c, s, d, target, recipient, K){
  const x = s.kx || {};
  K.recipient = recipient; K.thorns0 = plThornsOf(h); K.blk0 = h.block;
  glPre(h, c, s, d, target, K);
  if(x.removeBuff && target && !target.hero && !target.dead){
    const L = plEnemyBuffs(target).slice(0, x.removeBuff);
    L.forEach(k => delete target.status[k]);
    if(L.includes('intangible') && target.passive && target.passive.phase) target.phaseSkip = 1;
    if(L.includes('intangible') && target.burrowed){ const hole = target.burrowHole; target.burrowed = false; target.burrowHole = false; if(hole && !PREVIEW) try { gxBurrowFx(target, false); } catch(e){} }   // aus dem Boden geholt if(target.status.etaunt === undefined) setTimeout(() => living().forEach(syncRage), 0);
    K.removed = L.length;
    if(L.length && !PREVIEW){ floatText(target, `${L.map(k => STATUS_LABEL[k] || k).join(', ')} removed`, 'status-f'); updateUnit(target); try { plExorciseFx(target); } catch(e){} }
  }
}
function plHit(h, s, t, K, amount){
  const x = s.kx || {};
  if(x.blk5Bonus && K.blk0 >= 5) amount += x.blk5Bonus;
  if(x.thornsDmgPct && K.thorns0) amount += Math.round(K.thorns0 * x.thornsDmgPct / 100);
  if(x.perFive) amount += x.perFive * Math.floor((K.thorns0 + K.blk0) / 5);
  if(x.thorn10Pct && K.thorns0 >= 10) amount = Math.round(amount * (1 + x.thorn10Pct / 100));
  if(h.status.gcounter && !K.gcUsed){ amount += h.status.gcounter; K.gcUsed = true; delete h.status.gcounter; if(!PREVIEW){ floatText(h, 'Counterstrike!', 'crit-f'); updateUnit(h); } }
  if(x.critIfRemoved && K.removed){ K.crit2 = true; }
  return amount;
}
async function plPost(h, c, s, d, K){
  const x = s.kx || {}, r = K.recipient || h;
  if(x.taunt && plTaunt(h, x.taunt)){
    if(x.vowHeal) h.status.vowHeal = Math.max(h.status.vowHeal || 0, x.vowHeal);
    if(x.bastionThorns) h.status.bastionThorns = Math.max(h.status.bastionThorns || 0, x.bastionThorns);
    if(!PREVIEW) updateUnit(h);
  }
  if(x.drTarget) plDr(r, x.drTarget);
  if(x.drAll) living().forEach(u => plDr(u, x.drAll));
  if(x.selfBlock) gainBlock(h, x.selfBlock, true);
  if(x.selfThorns) applyStatus(h, 'thorns', x.selfThorns);
  if(x.cleanseTgt) for(let i = 0; i < x.cleanseTgt; i++){ const ks = HERO_DEBUFF_KEYS.concat(['bleed']).filter(k => (r.status[k] || 0) > 0); if(!ks.length) break; const k = ks[Math.floor(rng() * ks.length)]; r.status[k]--; if(!r.status[k]) delete r.status[k]; updateUnit(r); }   // je Stapel ein zufälliger Debuff
  if(x.consumeThorns && h.status.thorns){ const left = Math.round(h.status.thorns * (100 - x.consumeThorns) / 100); if(left > 0) h.status.thorns = left; else delete h.status.thorns; if(!PREVIEW){ floatText(h, 'Thorns consumed', 'status-f'); updateUnit(h); } }
  if(x.oath && r && r !== h){ r.kxOath = h.id; if(!PREVIEW){ floatText(r, "Guardian's Oath", 'blk'); try { plOathFx(h, r); } catch(e){} } }
  else if(x.oath && !PREVIEW) floatText(h, 'Choose an ally', 'status-f');
  await glPost(h, c, s, d, K);
}
function plThornDmg(h){ let v = h.status.thorns || 0; if(h.status.thornAmp) v = Math.round(v * (1 + h.status.thornAmp / 100)); if(h.status.retInc) v *= 1 + bcp(h, 'retInc'); return v; }
function plThornsIn(u, n){ return u.hero && n > 0 && u.status.retInc ? Math.round(n * (1 + (u.status.retInc >= 2 ? .75 : .5) * bcp(u, 'retInc'))) : n; }
function plBlockIn(u, amount){ return u.hero && u.status.guardAvatar ? Math.round(amount * (1 + (u.status.guardAvatar >= 2 ? .75 : .5) * bcp(u, 'guardAvatar'))) : amount; }
function plBlockAfter(u, amount){                                       // Thorned Halo, Divine Bastion, Celestial Fortress
  if(!u.hero || amount <= 0 || u._plBA) return; u._plBA = true;
  try {
    if(u.status.thornHalo){ const t = Math.round(amount * u.status.thornHalo / 100); if(t) applyStatus(u, 'thorns', t); }
    if(u.status.celFort) applyStatus(u, 'thorns', (u.status.celFort >= 2 ? 7 : 5) * bcp(u, 'celFort'));
    if(u.status.divBastion){ const v = Math.round(amount * u.status.divBastion / 100); if(v) heal(u, v); }
    glBlockAfter(u, amount);
  } finally { u._plBA = false; }
}
/* Gegner trifft einen Helden: Guardian's Oath (Schaden teilen), Sacred Vow, Last Bastion, Avatar of the Guardian */
function plSplit(h, v){
  const p = h.kxOath && S.heroes[h.kxOath];
  if(!p || p === h || p.dead || h.dead || v <= 1) return null;
  const a = Math.ceil(v / 2); return {p, a, b:v - a};
}
function plOnHit(h, dealt, b0, e){
  if(h.dead) return;
  glOnHit(h, e, b0); dmHeroHit(h, e, b0);
  if(h.status.taunt && h.status.vowHeal) heal(h, h.status.vowHeal);
  if(h.status.taunt && h.status.bastionThorns) applyStatus(h, 'thorns', h.status.bastionThorns);
  if(h.status.guardAvatar) heal(h, (h.status.guardAvatar >= 2 ? 8 : 5) * bcp(h, 'guardAvatar'));
  if(dealt > 0) living().filter(x => x !== h && x.status.guardAvatar).forEach(x => applyStatus(x, 'thorns', (x.status.guardAvatar >= 2 ? 8 : 5) * bcp(x, 'guardAvatar')));
}
function plTurnStart(h){                                                // Dornen/Taunt zu Beginn des eigenen Zuges
  if(!h.status.enduring) delete h.status.thorns;
  if(h.status.taunt){ h.status.taunt--; if(h.status.taunt <= 0){ delete h.status.taunt; delete h.status.vowHeal; delete h.status.bastionThorns; } }
  if(h.status.retInc && !h.dead) applyStatus(h, 'thorns', (h.status.retInc >= 2 ? 7 : 5) * bcp(h, 'retInc'));
}
function plTeamTurnEnd(){ dmTeamTurnEnd(); for(const h of living()) if((h.status.enduring || 0) >= 2) applyStatus(h, 'thorns', 2 * bcp(h, 'enduring')); }
function plHpCross(h, p0, p1){
  if(h.status.unbreak && p0 >= 50 && p1 < 50 && !(h.kxTurn = h.kxTurn || {}).unbreak){ h.kxTurn.unbreak = 1; const up = h.status.unbreak >= 2, c = bcp(h, 'unbreak'); if(!PREVIEW) floatText(h, 'Unbreakable Faith!', 'crit-f'); gainBlock(h, (up ? 20 : 15) * c); applyStatus(h, 'thorns', (up ? 15 : 10) * c); }
}
/* Gladiator: Counterstrike – am Ende des EIGENEN Zuges (finishHeroTurn, vor dem Gegnerzug): 33 % des Blocks (Klassenknoten MCR: 40 %) → Bonusschaden für den ersten Angriff.
   plCounter bleibt als Haken zu Rundenbeginn (Block-Erhalt-Wrapper: Bulwark, Steadfast, Klassenknoten), berechnet aber nichts mehr. */
function plCounter(h){}
function plCounterPct(h){ try { if(typeof mcHas === 'function' && mcHas(h, 'MCR', 'gladiator')) return 40; } catch(e){} return 33; }
function plCounterEnd(h){
  if(h.spec !== 'gladiator' || h.dead) return;
  const v = Math.floor((h.block || 0) * plCounterPct(h) / 100) + (h.gcBonus || 0); h.gcBonus = 0;
  if(v > 0){ h.status.gcounter = v; if(!PREVIEW){ floatText(h, `Counterstrike +${v}`, 'gold-f'); try { plCounterFx(h); } catch(e){} } } else delete h.status.gcounter;
}
/* ---------- Kartentext ---------- */
function plDescPre(c, s, d, L){
  const x = s.kx || {};
  if(x.taunt) L.push(`<b>Taunt</b> all enemies for <b${x.taunt > ((d.kx || {}).taunt || 0) ? ' class="up"' : ''}>${x.taunt}</b> turn${x.taunt > 1 ? 's' : ''}.`);
  glDescPre(c, s, d, L);
  if(x.thornAoe) L.push(`Deal damage equal to <b${x.thornAoe > (d.kx.thornAoe) ? ' class="up"' : ''}>${x.thornAoe}%</b> of your Thorns to ALL enemies.`);
}
function plDescPost(c, s, d, L){
  const x = s.kx || {}, b = k => (d.kx || {})[k] || 0, v = k => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
  const live = CND_CTX && CND_CTX.live && CND_CTX.h, H = live ? CND_CTX.h : null;
  if(x.selfBlock) L.push(`You gain ${v('selfBlock')} more Block.`);
  if(x.selfThorns) L.push(`You gain ${v('selfThorns')} Thorns.`);
  if(x.drTarget) L.push(`The chosen hero takes ${v('drTarget')}% less damage this turn.`);
  if(x.drAll) L.push(`ALL heroes take ${v('drAll')}% less damage this turn.`);
  if(x.blk5Bonus) L.push(cnd(!!H && H.block >= 5, `If you have at least 5 Block: +${v('blk5Bonus')} damage.`));
  if(x.removeBuff) L.push(x.removeBuff >= 99 ? 'Remove ALL buffs from the target.' : `Remove ${v('removeBuff')} buff${x.removeBuff > 1 ? 's' : ''} from the target.`);
  if(x.critIfRemoved) L.push(cnd(!!(CND_CTX && CND_CTX.live && cndTargets().some(e => plEnemyBuffs(e).length > 0)), 'If a buff is removed: <b>Crit</b>.'));
  if(x.cleanseTgt) L.push(x.cleanseTgt > 1 ? `Remove ${v('cleanseTgt')} stacks of random debuffs.` : `Remove one stack of a random debuff.`);
  if(x.thorn10Pct) L.push(cnd(!!H && (H.status.thorns || 0) >= 10, `If you have at least 10 Thorns: +${v('thorn10Pct')}% damage.`));
  if(x.thornsDmgPct) L.push(`Plus ${v('thornsDmgPct')}% of your Thorns as damage${s.aoe ? ' to each enemy' : ''}.`);
  if(x.perFive) L.push(`+${v('perFive')} damage for every 5 Thorns and Block you have.`);
  if(x.consumeThorns) L.push(x.consumeThorns >= 100 ? 'Consume all your Thorns.' : `Consume <b${x.consumeThorns < b('consumeThorns') ? ' class="up"' : ''}>${x.consumeThorns}%</b> of your Thorns.`);
  if(x.vowHeal) L.push(`While Taunting: whenever you are hit, heal ${v('vowHeal')} HP.`);
  if(x.bastionThorns) L.push(`While Taunting: gain ${v('bastionThorns')} Thorns whenever you are hit.`);
  glDescPost(c, s, d, L);
  if(x.oath) L.push("<b class=\"buffline\">Until the end of the fight:</b> choose an ally – whenever it takes damage, the damage is split equally between it and the Thornwarden.");
}
function plKeywords(c, s, d, add){
  const x = s.kx || {};
  if(x.taunt) add('Taunt');
  if(x.selfThorns || x.thorn10Pct || x.thornsDmgPct || x.thornAoe || x.bastionThorns || x.perFive || (s.buff && ['thornAmp','enduring','thornHalo','retInc','celFort','guardAvatar','unbreak'].includes(s.buff.key))) add('Thorns');
  if(x.critIfRemoved) add('Crit');
  if(x.drTarget || x.drAll) add('Damage Reduction');
  glKeywords(c, s, d, add);
}

function glDmgPre(h, s, d){                                             // Schaden aus Block / Dornen vor allem anderen festlegen
  const x = s.kx || {};
  if(x.thornAoe){ s.dmg = Math.round((h.status.thorns || 0) * x.thornAoe / 100); if(!s.dmg && !PREVIEW) floatText(h, 'No Thorns', 'status-f'); }
  if(x.blockDmgPct){ s.dmg = Math.round(h.block * x.blockDmgPct / 100); if(!s.dmg && !PREVIEW) floatText(h, 'No Block', 'status-f');
    if(x.eatBlock && h.block){ h.block = 0; if(!PREVIEW){ floatText(h, 'Block consumed', 'blk'); updateUnit(h); } } }
}
