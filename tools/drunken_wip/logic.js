/* === DRUNK KUNG FU MASTER: 14 DoT-Utility-Karten (WIP-Modul, noch NICHT in c30.py eingehaengt) ===
   Karten als normale CARDS-Eintraege mit ax.c3 (Handler in C3H), Status mit Symbol, Glossar, Startdeck und Gem-Gewichte.
   Einhaengen nach Freigabe: dieses Modul (assembliert aus logic.js + arts.js) nach ev2/c30/ kopieren und in c30.py eintragen. */
{
const DOT = e => e && !e.hero && !e.dead && ((e.status.poison || 0) > 0 || (e.status.burn || 0) > 0);
const DOTn = e => (e.status.poison || 0) + (e.status.burn || 0);
const live = () => CND_CTX && CND_CTX.live;
const V = (x, b, k) => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
const PW = t => `<b class="buffline">Until the end of the fight:</b> ${t}`;
const pl = (n, w) => n === 1 ? `1 ${w}` : `${n} ${w}s`;
const dmzDebuffOff = h => { const ks = HERO_DEBUFF_KEYS.concat(['bleed']).filter(k => (h.status[k] || 0) > 0); if(!ks.length) return false;
  const k = ks[Math.floor(rng() * ks.length)]; h.status[k]--; if(!h.status[k]) delete h.status[k]; if(!PREVIEW) updateUnit(h); return true; };

/* ---------- Status-Symbole ---------- */
Object.assign(SVG, {
  dmzPricklyIcon: KRI('<g stroke="#ffcf3a" stroke-width="3.4" stroke-linecap="round">' + [-80, -50, -20, 10, 40, 70].map(a => `<path transform="rotate(${a} 20 24)" d="M20 24 V4"/>`).join('') + '</g><circle cx="20" cy="25" r="12" fill="#c86a2a" stroke="#3a1a08" stroke-width="2.2"/><path d="M12 22 Q14 17 19 16" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>'),
  dmzInsightIcon: KRI('<path d="M2 22 Q20 4 38 22 Q20 38 2 22Z" fill="#f4eaff" stroke="#2a1a4a" stroke-width="2.4"/><circle cx="20" cy="22" r="8" fill="#8a4aff" stroke="#2a1a4a" stroke-width="2"/><circle cx="20" cy="22" r="3.4" fill="#120824"/><circle cx="17.5" cy="19.5" r="1.5" fill="#fff"/><path d="M20 3 L23 9 H17Z" fill="#ffd24a" stroke="#6a4a08" stroke-width="1.4"/>'),
  dmzLeechIcon: KRI('<path d="M20 36 Q3 25 4 14 Q5 6 12 6 Q17 6 20 11 Q23 6 28 6 Q35 6 36 14 Q37 25 20 36Z" fill="#e8344a" stroke="#4a0a14" stroke-width="2.4"/><path d="M9 14 Q10 10 14 9" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/><path d="M14 22 Q20 14 26 22 Q22 28 14 22Z" fill="#7cff3a" stroke="#1a4a0a" stroke-width="1.6"/>'),
  dmzLiverIcon: KRI('<path d="M5 20 Q6 8 20 8 Q34 8 35 18 Q36 30 24 32 Q14 34 8 28 Q5 25 5 20Z" fill="#8a96a4" stroke="#1c2230" stroke-width="2.4"/><path d="M9 14 Q14 10 22 10" stroke="#fff" stroke-width="1.8" fill="none" opacity=".5" stroke-linecap="round"/><g fill="#3a424a"><circle cx="13" cy="20" r="1.8"/><circle cx="22" cy="18" r="1.8"/><circle cx="29" cy="22" r="1.8"/><circle cx="19" cy="26" r="1.8"/></g><path d="M20 32 Q20 37 24 37" stroke="#7cff3a" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  dmzDodgeIcon: KRI('<ellipse cx="14" cy="22" rx="8" ry="12" fill="#c8b8ff" opacity=".35" stroke="#7a5aff" stroke-width="1.6" stroke-dasharray="3 2.5"/><ellipse cx="23" cy="20" rx="8" ry="12" fill="#e8dcff" opacity=".6" stroke="#8a6aff" stroke-width="1.8"/><circle cx="29" cy="15" r="5.6" fill="#f4eaff" stroke="#2a1a4a" stroke-width="2"/><path d="M6 33 Q18 38 34 31 M30 27 L35 31 L29 35" stroke="#5ac8ff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  dmzTempIcon: KRI('<path d="M20 35 Q4 24 5 14 Q6 6 13 6 Q18 6 20 11 Q22 6 27 6 Q34 6 35 14 Q36 24 20 35Z" fill="#ff7a9a" fill-opacity=".55" stroke="#ff3a5a" stroke-width="2.6" stroke-dasharray="4 3"/><path d="M17 15 H23 V19 H27 V25 H23 V29 H17 V25 H13 V19 H17Z" fill="#ffffff" stroke="#6a1a2a" stroke-width="1.6" stroke-linejoin="round"/>'),
  dmzSageIcon: KRI('<path d="M20 4 L34 10 V20 Q34 32 20 37 Q6 32 6 20 V10Z" fill="#6a3aa8" stroke="#1a0a3a" stroke-width="2.4"/><path d="M12 11 Q14 9 18 8" stroke="#fff" stroke-width="1.8" fill="none" opacity=".5" stroke-linecap="round"/><path d="M20 12 V27 M14 21 L20 28 L26 21" stroke="#ffe27a" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
});
Object.assign(STATUS, {
  dmzPrickly:{icon:'dmzPricklyIcon', tip:n => `Prickly Drunk (buff): whenever an enemy with Poison hits you, apply ${n} Poison to it. Whenever an enemy with Burn hits you, apply ${n} Burn to it.`},
  dmzInsight:{icon:'dmzInsightIcon', tip:n => `Tipsy Insight (buff): at the start of your turn, if an enemy has Poison or Burn, draw ${pl(n, 'extra card')}.`},
  dmzLeech:{icon:'dmzLeechIcon', tip:n => `Leeching Fumes (buff): whenever Poison and Burn both deal damage to the same enemy in a round, heal ${n} HP (once per round).`},
  dmzLiver:{icon:'dmzLiverIcon', tip:(n, u) => { const c = c3Cps(u, 'dmzLiver'); return `Iron Liver (buff): at the start of your turn, remove ${pl(c, 'debuff')}, then gain 1 Block per 2 Poison and Burn on ALL enemies${c > 1 ? ` (×${c})` : ''} (max ${n}).`; }},
  dmzDodge:{icon:'dmzDodgeIcon', tip:(n, u) => { const L = (u && u.dmzDodgeL) || [], all = L.length && L.every(x => x > 0);
    return `Dodge ×${n}: the next ${n > 1 ? n + ' attacks' : 'attack'} from an enemy with Poison and Burn ${all ? `that would deal more than ${Math.min(...L)} unblocked damage ` : ''}${n > 1 ? 'are' : 'is'} dodged completely: no damage and no effects on you (no debuffs). Smaller attacks go through${all ? '' : ' (only with a damage limit)'}. Lasts until your next turn.`; }},
  dmzTemp:{icon:'dmzTempIcon', tip:n => `Temporary max HP +${n}: your max HP is ${n} higher until the end of the fight.`},
  dmzSage:{icon:'dmzSageIcon', tip:n => `Sage's Fumes: enemies with Poison or Burn deal ${n}% less damage to you until the Brawler's next turn. Stacks with Weak.`},
});
Object.assign(STATUS_LABEL, {dmzPrickly:'Prickly Drunk', dmzInsight:'Tipsy Insight', dmzLeech:'Leeching Fumes', dmzLiver:'Iron Liver', dmzDodge:'Dodge', dmzTemp:'Temporary max HP', dmzSage:"Sage's Fumes"});
GLOSS_STATUS.push(
  ['dmzDodgeIcon', 'Dodge', 'The next attack from the named enemies is dodged completely: no damage and no effects on the hero (no debuffs). Only attacks that deal damage count, and one Dodge dodges the whole attack, even if it has several hits. Lasts until the hero\'s next turn.'],
  ['dmzTempIcon', 'Temporary max HP', 'Raises max HP (and current HP) until the end of the fight. Gone after the fight; HP above the normal max HP is lost with it.'],
);
KW_TERMS['Temporary max HP'] = ['temporary max HP'];
try { KW_SCAN = null; } catch(e){}

/* ---------- Karten ---------- */
const C = {};
const base = {char:'brawler', spec:'drunkmaster', costConverted:true, dm:true};
const poisonOrBurn = 'Poison or Burn';
const cnd1 = (on, t) => cnd(!!(live() && on), t);
C.dmx_sober = {name:'Sobering Slap', rarity:'common', cost:1, type:'attack', dmg:1, hits:3, poison:1, random:true, ax:{c3:'dmzsober', dmzHealMax:6}, up:{hits:1, ax:{dmzHealMax:2}}, upText:'4 hits, max 8 heal',
  c3kw:['Poison', 'Burn'], c3txt:(s, x, b) => [`Then heal 1 HP per 2 Poison and Burn on ALL enemies (max ${V(x, b, 'dmzHealMax')}).`]};
C.dmx_jab = {name:'Fume Jab', rarity:'common', cost:1, type:'attack', dmg:1, hits:3, random:true, ax:{c3:'dmzjab'}, up:{hits:1}, upText:'4 hits',
  c3kw:['Poison', 'Burn', 'Weak'], c3txt:() => [cnd1(alive().some(DOT), `Every hit on an enemy with ${poisonOrBurn} applies 1 Weak.`)]};
C.dmx_rinse = {name:'Firewater Rinse', rarity:'common', cost:1, type:'attack', dmg:1, hits:3, burn:1, random:true, ax:{c3:'dmzrinse'}, up:{hits:1}, upText:'4 hits',
  c3kw:['Poison', 'Burn'], c3txt:() => [cnd1(alive().some(DOT), `Every hit on an enemy that already has ${poisonOrBurn}: remove 1 of your debuffs.`)]};
C.dmx_prickly = {name:'Prickly Drunk', rarity:'uncommon', cost:2, type:'buff', ax:{c3:'dmzprickly', dmzN:3}, up:{ax:{dmzN:2}}, upText:'5 Poison and Burn',
  c3kw:['Poison', 'Burn'], c3txt:(s, x, b) => [PW(`Whenever an enemy with Poison hits you, apply ${V(x, b, 'dmzN')} Poison to it. Whenever an enemy with Burn hits you, apply ${V(x, b, 'dmzN')} Burn to it.`)]};
C.dmx_lure = {name:'Fume Lure', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, guard:1, ax:{c3:'dmzlure', dmzLureMax:2}, up:{ax:{dmzLureMax:1}}, upText:'max 3 more Guard',
  c3kw:['Poison', 'Burn', 'Taunted'], c3txt:(s, x, b) => [`Every enemy with ${poisonOrBurn} is Taunted, +1 Guard each (max ${V(x, b, 'dmzLureMax')}).`]};
C.dmx_fever = {name:'Fever Sweat', rarity:'uncommon', cost:2, type:'attack', dmg:2, hits:3, random:true, ax:{c3:'dmzfever'}, up:{cost:-1}, upText:'−1 cost',
  c3kw:['Poison', 'Burn'], c3txt:() => [cnd1(alive().some(DOT), `If 2+ hits land on enemies with ${poisonOrBurn}: gain 1 Energy.`)]};
C.dmx_insight = {name:'Tipsy Insight', rarity:'rare', cost:2, type:'buff', ax:{c3:'dmzinsight', dmzDraw:1}, up:{cost:-1}, upText:'−1 cost',
  c3kw:['Poison', 'Burn'], c3txt:(s, x, b) => [PW(`At the start of your turn, if an enemy has ${poisonOrBurn}, draw <b${x.dmzDraw > b('dmzDraw') ? ' class="up"' : ''}>${x.dmzDraw}</b> extra card${x.dmzDraw > 1 ? 's' : ''}.`)]};
C.dmx_pour = {name:'Pour One Out', rarity:'rare', cost:2, type:'skill', allyTarget:true, ax:{c3:'dmzpour'}, up:{ax:{dmzAll:1}}, upText:'counts ALL enemies',
  c3kw:['Poison', 'Burn', 'Block'], c3txt:(s, x) => [`The hero gains Block equal to half the Poison and Burn on ${x.dmzAll ? '<b class="up">ALL enemies</b>' : 'the enemy with the most stacks'} (rounded down, min 1).`]};
C.dmx_stale = {name:'Stale Breath', rarity:'rare', cost:2, type:'skill', ax:{c3:'dmzstale', dmzSBp:2, dmzSBn:3}, up:{ax:{dmzSBn:1}}, upText:'4 times',
  c3kw:["Poison", "Splash Attack"], c3txt:(s, x, b) => [`Apply ${V(x, b, 'dmzSBp')} Poison to a random enemy ${V(x, b, 'dmzSBn')} times, as a Splash Attack.`]};
C.dmx_leech = {name:'Leeching Fumes', rarity:'epic', cost:3, type:'buff', ax:{c3:'dmzleech', dmzLeechN:6}, up:{ax:{dmzLeechN:2}}, upText:'heal 8',
  c3kw:['Poison', 'Burn'], c3txt:(s, x, b) => [PW(`Whenever Poison and Burn both deal damage to the same enemy in a round, heal ${V(x, b, 'dmzLeechN')}. Once per round.`)]};
C.dmx_distill = {name:'Distill the Venom', rarity:'epic', cost:1, type:'skill', ax:{c3:'dmzdistill', needT:1, dmzTempMax:12}, up:{ax:{dmzTempMax:4}}, upText:'max 16',
  c3kw:['Poison', 'Burn', 'Temporary max HP'], c3txt:(s, x, b) => [`Choose an enemy: remove its Poison and Burn. Until the end of the fight, gain 1 temporary max HP per stack removed and heal that much (max ${V(x, b, 'dmzTempMax')}).`]};
C.dmx_haze = {name:'Drunken Haze', rarity:'epic', cost:2, type:'skill', selfOnly:true, ax:{c3:'dmzhaze', dmzThr:0}, up:{ax:{dmzThr:10}}, upText:'only big attacks',
  c3kw:['Poison', 'Burn', 'Dodge'], c3txt:(s, x) => [x.dmzThr ? `Dodge the next attack from an enemy with Poison and Burn that would deal <b class="up">more than ${x.dmzThr} unblocked damage</b>.` : 'Dodge the next attack from an enemy with Poison and Burn.']};
C.dmx_liver = {name:'Iron Liver', rarity:'legendary', cost:3, type:'buff', ax:{c3:'dmzliver', dmzLiverMax:12}, up:{cost:-1, ax:{dmzLiverMax:4}}, upText:'−1 cost, max 16',
  c3kw:['Poison', 'Burn', 'Block'], c3txt:(s, x, b) => [PW(`At the start of your turn, remove 1 of your debuffs, then gain 1 Block per 2 Poison and Burn on ALL enemies (max ${V(x, b, 'dmzLiverMax')}).`)]};
C.dmx_sage = {name:'Thousand-Cup Sage', rarity:'legendary', cost:3, type:'attack', dmg:2, hits:6, poison:1, random:true, ax:{c3:'dmzsage', dmzPct:25}, up:{hits:1}, upText:'7 hits',
  c3kw:['Poison', 'Burn'], c3txt:(s, x, b) => [`Until your next turn: enemies with ${poisonOrBurn} deal ${V(x, b, 'dmzPct')}% less damage to ALL heroes.`]};
FOIL_FIELDS.ax.push('dmzHealMax', 'dmzN', 'dmzDraw', 'dmzSBp', 'dmzLeechN', 'dmzTempMax', 'dmzLiverMax', 'dmzPct');
FOIL_PCT.add('dmzPct');
GEM_FLEX.blk.fields.push('dmzLiverMax'); GEM_FLEX.pois.fields.push('dmzSBp');
for(const k in C){ const d = C[k]; Object.assign(d, base); d.art = () => SVG['card_' + k] || SVG.bottle; CARDS[k] = d; }
window.DMZ_KEYS = Object.keys(C);
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments); try { if(c && c.key === 'dmx_stale') out = out.replace('<span class="tgt">Self only</span>', '<span class="tgt">Random enemy</span>'); } catch(x){} return out; }; }

/* ---------- Karten-Handler ---------- */
const hitT = (K, t) => { (K.dmzN = K.dmzN || {}); };
C3H.dmzsober = {post:async (h, c, s) => { const n = alive().reduce((a, e) => a + DOTn(e), 0), v = Math.min(s.ax.dmzHealMax, Math.floor(n / 2)); if(v > 0) heal(h, v); }};
C3H.dmzjab = {onHit:(h, s, t) => { if(t && !t.dead && t.hp > 0 && DOT(t)) applyStatus(t, 'weak', 1); }};
C3H.dmzrinse = {onHit:(h, s, t, K) => { if(t && DOT(t) && !t.dead) K.dmzC = (K.dmzC || 0) + 1; },
  post:async (h, c, s, d, K) => { for(let i = 0; i < (K.dmzC || 0); i++) if(!dmzDebuffOff(h)) break; }};
C3H.dmzfever = {onHit:(h, s, t, K) => { if(t && DOT(t)) K.dmzC = (K.dmzC || 0) + 1; },
  post:async (h, c, s, d, K) => { if((K.dmzC || 0) >= 2) c3Energy(h, 1); }};
C3H.dmzlure = {post:async (h, c, s) => {
  const L = alive().filter(DOT); if(!L.length) return;
  if(formationLiving()[0] !== h){ if(!PREVIEW) floatText(h, 'Taunt fails – not in front', 'status-f'); return; }
  for(const t of L){ t.status.taunted = Math.max(t.tauntGlobal ? 0 : (t.status.taunted || 0), 1); t.tauntBy = h.id; t.dmTaunt = true; delete t.tauntGlobal; if(!PREVIEW) updateUnit(t); }
  if(!PREVIEW) floatText(L[0], 'Taunted!', 'status-f');
  applyStatus(h, 'guard', Math.min(L.length, s.ax.dmzLureMax)); }};
C3H.dmzinsight = {post:async (h, c, s) => { buffApply(h, 'dmzInsight', s.ax.dmzDraw); }};
C3H.dmzprickly = {post:async (h, c, s) => { buffApply(h, 'dmzPrickly', s.ax.dmzN); }};
C3H.dmzleech = {post:async (h, c, s) => { buffApply(h, 'dmzLeech', s.ax.dmzLeechN); }};
C3H.dmzliver = {post:async (h, c, s) => { buffApply(h, 'dmzLiver', s.ax.dmzLiverMax); }};
C3H.dmzpour = {post:async (h, c, s, d, K) => { const u = K.c3r || h; const A = alive();
  const n = s.ax.dmzAll ? A.reduce((a, e) => a + DOTn(e), 0) : Math.max(0, ...A.map(DOTn));
  if(n > 0) gainBlock(u, Math.max(1, Math.floor(n / 2)), true); }};
C3H.dmzstale = {post:async (h, c, s) => {
  for(let i = 0; i < s.ax.dmzSBn; i++){ const A = alive(); if(!A.length) break; const p = pick(A), j = A.indexOf(p);
    for(const t of [A[j - 1], p, A[j + 1]].filter(Boolean)) applyStatus(t, 'poison', s.ax.dmzSBp);
    if(i < s.ax.dmzSBn - 1) await sleep(220); } }};
C3H.dmzdistill = {post:async (h, c, s, d, K) => {
  const t = K.c3t; if(!t || t.hero || t.dead) return;
  const n = DOTn(t); if(!n) return;
  delete t.status.poison; delete t.status.burn; if(!PREVIEW){ updateUnit(t); floatText(t, `Distilled ${n}`, 'heal-f'); }
  const g = Math.min(n, s.ax.dmzTempMax); if(g <= 0 || h.dead) return;
  h.maxHp += g; h.hp += g; h.dmzTemp = (h.dmzTemp || 0) + g; h.status.dmzTemp = h.dmzTemp; if(!PREVIEW) updateUnit(h); }};
C3H.dmzhaze = {post:async (h, c, s) => { (h.dmzDodgeL = h.dmzDodgeL || []).push(s.ax.dmzThr || 0); h.dmzDodgeBy = h.id; h.status.dmzDodge = h.dmzDodgeL.length; if(!PREVIEW) updateUnit(h); }};
C3H.dmzsage = {post:async (h, c, s) => { for(const u of living()){ u.status.dmzSage = Math.min(75, (u.status.dmzSage || 0) + s.ax.dmzPct); u.dmzSageBy = h.id; if(!PREVIEW) updateUnit(u); } }};

/* ---------- Temporaere max HP: Kampfende / Kampfstart ---------- */
const dmzTempOff = h => { if(h.dmzTemp){ h.maxHp = Math.max(1, h.maxHp - h.dmzTemp); h.hp = Math.min(h.hp, h.maxHp); delete h.dmzTemp; delete h.status.dmzTemp; if(!PREVIEW) updateUnit(h); } };
{ const _fe = krFightEnd; krFightEnd = function(h){ try { dmzTempOff(h); } catch(e){} return _fe.apply(this, arguments); };
  const _fs = krFightStart; krFightStart = function(h){ try { dmzTempOff(h); h.dmzDodgeL = []; h.dmzLeechR = 0; delete h.status.dmzDodge; delete h.status.dmzSage; } catch(e){} return _fs.apply(this, arguments); }; }
/* Dodge und Sage's Fumes enden zu Beginn des Zugs des Wirkenden */
{ const _ts = dmTurnStart; dmTurnStart = function(h){ try {
    for(const u of heroList()){ if(u.dmzSageBy === h.id && u.status.dmzSage){ delete u.status.dmzSage; delete u.dmzSageBy; if(!PREVIEW) updateUnit(u); } }
    if(h.dmzDodgeL && h.dmzDodgeL.length){ h.dmzDodgeL = []; delete h.status.dmzDodge; if(!PREVIEW) updateUnit(h); }
  } catch(e){ console.error(e); } return _ts.apply(this, arguments); }; }

/* ---------- Rundenbeginn: Tipsy Insight, Iron Liver ---------- */
{ const _ad = m2AfterDraw; m2AfterDraw = function(){ const r = _ad.apply(this, arguments);
  try { for(const h of living()){
      if(h.status.dmzInsight && alive().some(DOT)) drawCards(h, h.status.dmzInsight);
      if(h.status.dmzLiver){ const c = c3Cps(h, 'dmzLiver'); for(let i = 0; i < c; i++) if(!dmzDebuffOff(h)) break;
        const n = alive().reduce((a, e) => a + DOTn(e), 0), b = Math.min(h.status.dmzLiver, Math.floor(n / 2) * c); if(b > 0) gainBlock(h, b, true); }
    } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Leeching Fumes: Poison UND Burn ticken beim selben Gegner in derselben Runde ---------- */
{ const _lh = loseHP; loseHP = function(t, amount, cls){ const r = _lh.apply(this, arguments);
  try { if(S.dotTick && t && !t.hero && amount > 0 && (cls === 'burn-f' || cls === 'poison-f')){
      const rec = t.dmzDot && t.dmzDot.r === S.round ? t.dmzDot : (t.dmzDot = {r:S.round});
      rec[cls === 'burn-f' ? 'burn' : 'poison'] = 1;
      if(rec.burn && rec.poison && !rec.done){ rec.done = 1;
        for(const u of living()) if(u.status.dmzLeech && u.dmzLeechR !== S.round){ u.dmzLeechR = S.round; const pa = S.actor; S.actor = u; heal(u, u.status.dmzLeech); S.actor = pa; } } } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Prickly Drunk: Gegner mit Poison/Burn trifft den Helden ---------- */
{ const _po = plOnHit; plOnHit = function(h, dealt, b0, e){ const had = e && !e.hero ? {p:e.status.poison || 0, b:e.status.burn || 0} : null; const r = _po.apply(this, arguments);
  try { if(had && h && h.hero && h.status.dmzPrickly && !e.dead && e.hp > 0){ const n = h.status.dmzPrickly, pa = S.actor; S.actor = h;
      if(had.p) applyStatus(e, 'poison', n); if(had.b) applyStatus(e, 'burn', n); S.actor = pa; } } catch(x){ console.error(x); }
  return r; }; }

/* ---------- Sage's Fumes: eigener Schadens-Multiplikator (stapelt mit Weak) ---------- */
{ const _gm = c3GuardMul; c3GuardMul = function(e, h){ let m = _gm.apply(this, arguments);
  try { if(h && h.hero && e && !e.hero && h.status.dmzSage && DOT(e)) m *= 1 - h.status.dmzSage / 100; } catch(x){}
  return m; }; }

/* ---------- Dodge ---------- */
let DZ = null;                                                            // laufende Gegneraktion: {e, dec:Map(Held -> bool)}
{ const _ea = enemyAction; enemyAction = async function(e){ const prev = DZ; DZ = {e, dec:new Map()}; try { return await _ea.apply(this, arguments); } finally { DZ = prev; } }; }
function dmzActDmg(e, it, h, m){                                          // Schaden der ganzen Aktion nach Block (Guard, Vulnerable, Reduktion eingerechnet)
  let b = h.block || 0, g = h.status.guard || 0, tot = 0, pct = m2DrPct(h);
  for(let k = 0; k < (it.hits || 1); k++){
    let v = c3SwingVal(e, it, k); if(m !== 1) v = Math.max(1, Math.round(v * m)); v = Math.round(v * c3GuardMul(e, h));
    if(h.status.vulnerable && v > 0) v = Math.round(v * VULN_MULT);
    if(pct && v > 0) v = Math.round(v * (1 - pct / 100));
    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); if(!h.guardLock) g--; }
    const a = Math.min(b, v); b -= a; tot += v - a; }
  return tot;
}
function dmzDodges(e, it, h, m){
  if(DZ && DZ.e === e && DZ.dec.has(h)) return DZ.dec.get(h);
  const L = h.dmzDodgeL; if(!L || !L.length) return false;
  const dmg = dmzActDmg(e, it, h, m);
  let best = -1; L.forEach((thr, i) => { if((thr === 0 || dmg > thr) && (best < 0 || thr > L[best])) best = i; });
  const yes = best >= 0;
  if(DZ && DZ.e === e){ DZ.dec.set(h, yes);
    if(yes){ L.splice(best, 1); if(L.length) h.status.dmzDodge = L.length; else delete h.status.dmzDodge; if(!PREVIEW){ floatText(h, 'Dodged', 'blk'); updateUnit(h); try { retrigger(h.el, 'dodge'); } catch(x){} } } }
  return yes;
}
{ const _at = atkTargets; atkTargets = function(e, it){ const L = _at.apply(this, arguments);
  try { if(!it || !it.dmg || !e || e.hero || !((e.status.poison || 0) > 0 && (e.status.burn || 0) > 0)) return L;
    return L.filter(([h, m]) => !dmzDodges(e, it, h, m)); } catch(x){ console.error(x); return L; } }; }

/* ---------- Startdeck und Gem-Gewichte ---------- */
{ const sp = SPECS.brawler.find(x => x.id === 'drunkmaster');
  sp.starter = ['drunkenfist', 'dmoopsie', 'hiccupburst', 'chaser', 'sturdybody', 'ironjaw', 'grit', 'provoke', 'dmx_sober', 'dmx_rinse']; }
{ const DMZ_GEM_W = 1.5;                                                  // Drunk Master: Poison- und Burn-Edelsteine +50 % Gewicht
  const _rg = rollGem; rollGem = function(kind = 'gem', h = null){
    if(!(h && h.spec === 'drunkmaster')) return _rg.apply(this, arguments);
    const tier = RARITY_ORDER.indexOf(kind === 'arena' ? rollRarity(true) : dropRarity(kind)) + 1;
    if(SPEC_GEMS[h.spec] && tier >= 2 && rng() < SPEC_GEM_CHANCE){
      const sk = SPEC_GEMS[h.spec].filter(k => gemFits(k, tier));
      if(sk.length){ const st = pick(sk); return {id:uid++, type:st, tier, fleeting:GEM_TYPES[st].onlyFleet || (!GEM_TYPES[st].noFleet && rng() < FLEET_CHANCE)}; } }
    const types = GEM_ORDER.filter(t => gemFits(t, tier));
    const w = t => t === 'poison' || t === 'burn' ? DMZ_GEM_W : 1;
    let r = rng() * types.reduce((a, t) => a + w(t), 0), type = types[types.length - 1];
    for(const t of types){ r -= w(t); if(r < 0){ type = t; break; } }
    return {id:uid++, type, tier, fleeting:!GEM_TYPES[type].noFleet && rng() < FLEET_CHANCE}; }; }
}
