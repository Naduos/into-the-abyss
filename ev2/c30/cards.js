/* === Kartenänderungen 30.11. – Teil 3: neue Karten (Schlüssel c3_…) === */
const C3V = (x, b, k) => m2v(x[k], b(k));
const C3K = (on, t) => cnd(on, t);
const c3Spirit = sp => { const h = c3Live(); return !!(h && h.m2 && h.m2.spirit === sp); };
function c3Add(cards, char, spec){
  for(const k in cards){ if(CARDS[k]) console.warn('duplicate card key', k);
    const d = cards[k]; d.char = char; d.costConverted = true; d.c3 = true; if(spec && !d.spec) d.spec = spec; if(char === 'knight') d.kr = true;
    if(!d.art) d.art = () => SVG['card_' + k] || SVG.sword(.9);
    CARDS[k] = d; }
}
/* ---------- Fallen ---------- */
const c3TrapCard = (key) => ({needT:1, c3:'trap', c3trap:key});
Object.assign(C3_TRAPS, {
  tripwire:{stack:true, name:'Tripwire', tip:t => `When this enemy attacks: it takes ${t.n} damage and the attack deals 25% less.`,
    prev:(e, v) => Math.round(v * .75),
    fire:async (h, e, t) => { c3OwnerHit(h, e, t.n); if(!e.dead){ e.c3atkMul = (e.c3atkMul ?? 1) * .75; if(!PREVIEW) updateUnit(e); } }},
  snare:{stack:true, name:'Snare Purse', tip:t => `When this enemy attacks: steal ${t.n} Gold and apply 1 Weak (already affects that attack).`,
    prev:(e, v) => e.status.weak ? v : Math.round(v * WEAK_MULT),
    fire:async (h, e, t) => { c3Gold(h, t.n); if(!e.dead) applyStatus(e, 'weak', 1); }},
  spring:{stack:true, name:'Spring Blade', tip:t => `When this enemy attacks: it takes ${t.n} damage. If that kills it: +${t.m} Gold.`,
    fire:async (h, e, t) => { c3OwnerHit(h, e, t.n); if(e.dead || e.hp <= 0) c3Gold(h, t.m); }},
  decoy:{stack:true, name:'Decoy Chest', tip:t => `When this enemy makes a single-target attack: the attack is cancelled, you gain Gold equal to the damage prevented (max ${t.q}).`,
    prev:(e, v) => e.intent && INVIS_SINGLE.has(atkOf(e.intent) || 'normal') ? 0 : v,
    fire:async (h, e, t, ctx) => {
      if(!ctx.single){ (e.c3traps = e.c3traps || []).push(t); if(!PREVIEW) floatText(e, 'Decoy ignored (not single-target)', 'status-f'); return; }
      const it = ctx.it, v = attackValue(e, it.dmg); let sum = 0;
      for(const [u, m] of atkTargets(e, it)) if(!u.dead) sum += (m === 1 ? v : Math.max(1, Math.round(v * m))) * (it.hits || 1);
      if(!PREVIEW) floatText(e, 'Attack cancelled!', 'crit-f');
      c3Gold(h, Math.min(t.q, sum)); return 'cancel'; }},
  house:{stack:true, name:'House of Traps', tip:t => `When this enemy attacks: it takes ${t.n} damage, you steal ${t.m} Gold and it gets 2 Vulnerable.`,
    fire:async (h, e, t) => { c3OwnerHit(h, e, t.n); c3Gold(h, t.m); if(!e.dead) applyStatus(e, 'vulnerable', 2); }},
});
C3H.trap = {
  post:async (h, c, s, d, K) => { const x = s.ax, k = x.c3trap, v = {n:x.c3n || 0, m:x.c3m || 0, q:x.c3q || 0};
    const L = x.c3all ? alive() : [K.c3t && !K.c3t.hero && !K.c3t.dead ? K.c3t : null].filter(Boolean);
    for(const e of L){ c3SetTrap(h, e, k, v); if(L.length > 1 && !PREVIEW) await sleep(160); } }};
const c3TrapTxt = (pre, body) => (s, x, b) => [`<b>Trap</b>${pre}. When triggered: ${body(s, x, b)}`];

/* ======================= KNIGHT ======================= */
c3Add({
  c3_scentblood:{name:'Scent of Blood', rarity:'uncommon', cost:2, type:'buff', buff:{key:'c3scent', n:3}, buffText:'Your Attacks deal +3 damage per hit against Bleeding enemies.', up:{buffN:1}, upText:'+4 damage', c3kw:['Bleed']},
  c3_tearopen:{name:'Tear Open', rarity:'rare', cost:2, type:'attack', atk:'front', dmg:6, kx:{bleed:3}, ax:{c3:'tearopen'}, up:{dmg:2, kx:{bleed:1}}, upText:'8 damage, 4 Bleed',
    c3txt:() => ["Then double the target's Bleed."]},
}, 'knight', 'barbarian');
C3H.tearopen = {post:async (h, c, s, d, K) => { for(const t of K.c3hits) if(!t.dead && t.status.bleed){ t.status.bleed *= 2; if(!PREVIEW){ floatText(t, `Bleed ×2 → ${t.status.bleed}`, 'bleed-f'); updateUnit(t); } } }};
c3Add({
  c3_mendbulwark:{name:'Mending Bulwark', rarity:'common', cost:1, type:'skill', heal:4, allyTarget:true, ax:{c3:'mendbulwark', c3n:3}, up:{heal:2, ax:{c3n:1}}, upText:'Heal 6, +4',
    c3txt:(s, x, b) => [C3K(!!(CND_CTX && CND_CTX.live && living().some(u => u.block > 0)), `If the target has Block: heal ${C3V(x, b, 'c3n')} more.`)]},
  c3_sanctshield:{name:'Sanctified Shield', rarity:'uncommon', cost:2, type:'block', block:9, allyTarget:true, ax:{c3:'sanctshield', c3q:8}, up:{block:3, ax:{c3q:2}}, upText:'12 Block, max 10',
    c3txt:(s, x, b) => [`At the start of your next turn: heal it 1 HP for every 2 Block it still has (max ${C3V(x, b, 'c3q')}).`]},
  c3_shieldmercy:{name:'Shield of Mercy', rarity:'rare', cost:2, type:'skill', ax:{c3:'shieldmercy', c3q:12}, up:{ax:{c3q:4}}, upText:'Up to 16',
    c3txt:(s, x, b) => [`Consume up to ${C3V(x, b, 'c3q')} of your Block: heal ALL heroes for half the Block consumed.`]},
}, 'knight', 'templar');
C3H.mendbulwark = {pre0:(h, c, s, d, t, r) => { const u = r || h; if((u.block || 0) > 0) s.heal += s.ax.c3n; }};
C3H.sanctshield = {post:async (h, c, s, d, K) => { const u = K.c3r || h; if(!u.dead){ u.c3sanct = {by:h.id, max:s.ax.c3q, r:S.round}; if(!PREVIEW) updateUnit(u); } }};
C3H.shieldmercy = {need:h => (h.block || 0) > 0 ? '' : 'You have no Block',
  post:async (h, c, s, d, K) => { const n = Math.min(s.ax.c3q, h.block || 0); if(!n) return; h.block -= n; if(!PREVIEW){ floatText(h, `−${n} Block`, 'blk'); updateUnit(h); }
    const v = Math.floor(n / 2); if(v > 0){ if(!PREVIEW) await sleep(200); living().forEach(u => heal(u, v)); } }};
c3Add({
  c3_crowdpleaser:{name:'Crowd Pleaser', rarity:'common', cost:1, type:'attack', dmg:7, ax:{c3:'crowdpleaser', c3n:6, c3m:12}, up:{dmg:3, ax:{c3n:2, c3m:4}}, upText:'10 damage, 8 / 16 Gold', c3kw:['Counterstrike (Gladiator)'],
    c3txt:(s, x, b) => [C3K(null, `If it kills an enemy: gain ${C3V(x, b, 'c3n')} Gold – ${C3V(x, b, 'c3m')} Gold if this Attack had your Counterstrike bonus.`)]},
  c3_prizefighter:{name:'Prize Fighter', rarity:'uncommon', cost:2, type:'buff', buff:{key:'c3prize', n:10}, buffText:'Whenever an Attack with your Counterstrike bonus kills an enemy, gain 10 Gold.', up:{buffN:5}, upText:'15 Gold', c3kw:['Counterstrike (Gladiator)']},
  c3_sponsor:{name:"Sponsor's Favor", rarity:'rare', cost:1, type:'skill', selfOnly:true, block:12, ax:{spend:15}, kx:{nextDmg:8}, up:{block:4, kx:{nextDmg:2}}, upText:'16 Block, +10'},
}, 'knight', 'gladiator');
C3H.crowdpleaser = {post:async (h, c, s, d, K) => { if(K.killed) c3Gold(h, K.gcUsed ? s.ax.c3m : s.ax.c3n); }};

/* ======================= MAGE ======================= */
c3Add({
  c3_overflow:{name:'Overflowing Light', rarity:'epic', cost:3, type:'skill', allyTarget:true, exhaust:true, ax:{c3:'overflow', c3p:50, c3q:30}, up:{ax:{c3p:25, c3q:10}}, upText:'75%, max 40', c3kw:['Radiance'],
    c3txt:(s, x, b) => [`For this fight, ${C3V(x, b, 'c3p')}% of the target's overheal becomes <b>Radiance</b> (max ${C3V(x, b, 'c3q')}): bonus damage on its next Attack's first hit.`]},
  c3_patientlight:{name:'Patient Light', rarity:'uncommon', cost:1, type:'skill', heal:5, allyTarget:true, cel:true, ax:{retain:1, c3ret:'heal', c3n:2, c3q:6}, up:{heal:2}, upText:'Heal 7',
    c3txt:(s, x, b) => [`+${C3V(x, b, 'c3n')} heal per turn retained (max +${C3V(x, b, 'c3q')}).${s.c3retN ? ` <b class="up">Retained: ${s.c3retN}</b>` : ''}`]},
  c3_slowsunrise:{name:'Slow Sunrise', rarity:'rare', cost:2, type:'skill', allyTarget:true, cel:true, ax:{retain:1, c3:'sunrise', hot:2, hotT:4, c3n:2}, up:{ax:{hot:1}}, upText:'3 / 5 / 7 / 9',
    txt:(s, x, b) => { const v = [0, 1, 2, 3].map(i => x.hot + i * x.c3n); return [s.wrathConv ? `At the start of the next 4 enemy turns deal <b${x.hot > b('hot') ? ' class="up"' : ''}>${v.join(' / ')}</b> damage to it.` : `At the start of your next 4 turns, heal the target <b${x.hot > b('hot') ? ' class="up"' : ''}>${v.join(', ')}</b> HP.`]; }},
}, 'mage', 'celestial');
C3H.overflow = {post:async (h, c, s, d, K) => { const u = K.c3r && K.c3r.hero ? K.c3r : h; const o = u.c3ovl || {p:0, q:0};
  u.c3ovl = {p:Math.max(o.p, s.ax.c3p), q:Math.max(o.q, s.ax.c3q)}; u.status.c3ovl = u.c3ovl.p; if(!PREVIEW) updateUnit(u); }};
C3H.sunrise = {};
/* 09.12.: Foil Hymn of Dawn / Starlight Constellation: Hauptwert x1,5 (aufgerundet) */
{ const _af = applyFoil; applyFoil = function(s, d){
    const r = _af.apply(this, arguments);
    if(s && s.ax && s.ax.hymn) s.ax = {...s.ax, hymn:Math.ceil(s.ax.hymn * 1.5)};
    if(s && s.ax && s.ax.constelV) s.ax = {...s.ax, constelV:Math.ceil(s.ax.constelV * 1.5)};
    return r; }; }
/* 09.12.: Overflowing Light Foil: Prozent +25 (max 100), Radiance-Max x1.5 (Foil+Upgrade 100 % / max 60) */
{ const _af = applyFoil; applyFoil = function(s, d){
    const r = _af.apply(this, arguments);
    if(s && s.ax && s.ax.c3 === 'overflow') s.ax = {...s.ax, c3p:Math.min(100, s.ax.c3p + 25), c3q:Math.ceil(s.ax.c3q * 1.5)};
    return r; }; }
c3Add({
  c3_grove:{name:'Sacred Grove', rarity:'rare', cost:2, type:'skill', ax:{c3:'grove', c3p:30}, up:{ax:{c3p:10}}, upText:'40%',
    c3txt:(s, x, b) => ['Transform your Spirit into <b>Deer Spirit</b>.', `Until your next turn, ALL heroes below 50% HP take ${C3V(x, b, 'c3p')}% less damage.`]},
  c3_omen:{name:'Feathered Omen', rarity:'uncommon', cost:1, type:'skill', draw:1, ax:{c3:'omen'}, up:{block:3}, upText:'Also gain 3 Block',
    c3txt:(s) => [C3K(c3Spirit('raven'), `In Raven Spirit: ALL heroes draw ${s && s.draw > 1 ? '<b class="up">' + s.draw + '</b> cards' : '1 card'} instead.`)]},
  c3_crows:{name:'Murder of Crows', rarity:'epic', cost:2, type:'skill', ax:{c3:'crows', c3n:4}, up:{ax:{c3n:1}}, upText:'5 damage',
    c3txt:(s, x, b) => ['Transform your Spirit into <b>Raven Spirit</b>.', `Deal ${C3V(x, b, 'c3n')} damage to a random enemy for each card in your hand.`]},
}, 'mage', 'druid');
C3H.grove = {post:async (h, c, s, d, K) => { m2SetSpirit(h, 'deer'); S.c3grove = {pct:s.ax.c3p, r:S.round}; heroList().forEach(x => { x.status.c3grove = s.ax.c3p; if(!PREVIEW) updateUnit(x); }); }};
/* 24.12. (Nutzer): Call of the Wolf/Deer und Eternal Spring verwandeln VOR Schaden und Heilung, der neue Spirit zaehlt also schon fuer die Karte selbst (Wolf +5 gegen Weak, Hirsch +4 unter 50 % HP). m2Post verwandelt dann nicht noch einmal */
const M2_FIRST = new Set(['callwolf', 'calldeer', 'eternalspring']);
{ const _mp = m2Pre; m2Pre = function(h, c, s){
    if(s && s.ax && s.ax.spirit && c && M2_FIRST.has(c.key) && h && h.m2){ const k = s.ax.spirit; s.ax = {...s.ax, spirit:null}; const r = _mp.apply(this, arguments); m2SetSpirit(h, k); return r; }
    return _mp.apply(this, arguments); }; }
C3H.omen = {pre0:(h, c, s) => { if(h.m2 && h.m2.spirit === 'raven'){ s.c3omenAll = s.draw; s.draw = 0; } },
  post:async (h, c, s) => { if(s.c3omenAll) living().forEach(u => drawCards(u, s.c3omenAll)); }};
C3H.crows = {post:async (h, c, s, d, K) => { m2SetSpirit(h, 'raven');
  for(let r = 0; r < Math.max(1, s.repeats || 1) && !h.dead; r++){ const n = h.hand.length; if(r && !PREVIEW) await sleep(220);   // Thousand Cuts: Krähen mehrfach
  if(!PREVIEW && n && !r) floatText(h, `${n} crows!`, 'crit-f');
  for(let i = 0; i < n && alive().length; i++){ const e = pick(alive()); if(!PREVIEW) try { c3CrowFx(h, e); } catch(x){} c3OwnerHit(h, e, s.ax.c3n); if(!PREVIEW) await sleep(140); } } }};

/* ======================= ASSASSIN ======================= */
c3Add({
  c3_tripwire:{name:'Tripwire', rarity:'common', cost:1, type:'skill', ax:{...c3TrapCard('tripwire'), c3n:8}, up:{ax:{c3n:3}}, upText:'11 damage', c3kw:['Trap'], foilAx:['c3n'],
    txt:c3TrapTxt('', (s, x, b) => `the enemy takes ${C3V(x, b, 'c3n')} damage and this attack deals 25% less damage.`)},
  c3_snarepurse:{name:'Snare Purse', rarity:'uncommon', cost:1, type:'skill', ax:{...c3TrapCard('snare'), c3n:12}, up:{ax:{c3n:4}}, upText:'16 Gold', c3kw:['Trap'], foilAx:['c3n'],
    txt:c3TrapTxt('', (s, x, b) => `steal ${C3V(x, b, 'c3n')} Gold and apply 1 Weak (it already affects this attack).`)},
  c3_springblade:{name:'Spring Blade', rarity:'rare', cost:2, type:'skill', ax:{...c3TrapCard('spring'), c3n:16, c3m:15}, up:{ax:{c3n:5}}, upText:'21 damage', c3kw:['Trap'], foilAx:['c3n', 'c3m'],
    txt:c3TrapTxt('', (s, x, b) => `the enemy takes ${C3V(x, b, 'c3n')} damage. If this kills it: gain ${C3V(x, b, 'c3m')} Gold.`)},
  c3_decoychest:{name:'Decoy Chest', rarity:'epic', cost:2, type:'skill', exhaust:true, ax:{...c3TrapCard('decoy'), c3q:25}, up:{ax:{c3q:15}}, upText:'Max 40', c3kw:['Trap'], foilAx:['c3q'],
    txt:c3TrapTxt('', (s, x, b) => `if it is a single-target attack, it is cancelled. Gain Gold equal to the damage prevented (max ${C3V(x, b, 'c3q')}).`)},
  c3_houseoftraps:{name:'House of Traps', rarity:'legendary', cost:3, type:'skill', exhaust:true, ax:{c3:'trap', c3trap:'house', c3all:1, c3n:10, c3m:10}, up:{ax:{c3n:4}}, upText:'14 damage', c3kw:['Trap', 'Vulnerable'], foilAx:['c3n', 'c3m'],
    txt:(s, x, b) => [`Set a <b>Trap</b> on ALL enemies. When triggered: ${C3V(x, b, 'c3n')} damage, steal ${C3V(x, b, 'c3m')} Gold and apply 2 Vulnerable.`]},
  c3_stickyfingers:{name:'Sticky Fingers', rarity:'uncommon', cost:1, type:'skill', draw:1, c3steal:true, ax:{needT:1, c3:'sticky', c3n:2}, up:{ax:{c3n:1}}, upText:'Up to 3 stacks',
    txtPre:(s, x, b) => [`Steal up to ${C3V(x, b, 'c3n')} stacks of one buff from an enemy.`]},
  c3_grandtheft:{name:'Grand Theft', rarity:'epic', cost:2, type:'skill', c3steal:true, ax:{needT:1, c3:'grand', c3n:10}, up:{cost:-1}, upText:'Costs 1',
    txt:(s, x, b) => ['Steal one whole buff from an enemy (all its stacks).', C3K(null, `If you stole something: gain ${C3V(x, b, 'c3n')} Gold.`)]},
}, 'assassin', 'thief');
function c3StealBuff(h, t, maxN){                                        // wie Plunder; maxN = höchstens so viele Stapel (null = ganz)
  const L = dmStealable(t); if(!L.length){ if(!PREVIEW) floatText(t, 'Nothing to steal', 'status-f'); return 0; }
  const order = ['strength', 'etaunt', 'bulwark', 'intangible', 'thorns'];
  const k = L.slice().sort((a, b) => (order.includes(a) ? order.indexOf(a) : 9) - (order.includes(b) ? order.indexOf(b) : 9))[0];
  const whole = maxN == null || k === 'intangible' || k === 'bulwark' || (STATUS[k] && STATUS[k].flag);
  const n = whole ? t.status[k] : Math.min(maxN, t.status[k]);
  if(whole || t.status[k] <= n) delete t.status[k]; else t.status[k] -= n;
  if(k === 'intangible' && t.burrowed){ const hole = t.burrowHole; t.burrowed = false; t.burrowHole = false; if(hole && !PREVIEW) try { gxBurrowFx(t, false); } catch(e){} }
  if(k === 'etaunt'){ h.status.taunt = (h.status.taunt || 0) + n; if(!PREVIEW) setTimeout(() => living().forEach(syncRage), 0); }
  else if(k === 'intangible'){ h.status.intangible = 1; if(t.passive && t.passive.phase) t.phaseSkip = 1; }
  else applyStatus(h, k, n);
  if(!PREVIEW){ updateUnit(t); updateUnit(h); floatText(t, `${STATUS_LABEL[k === 'etaunt' ? 'taunt' : k] || k}${n > 1 && !whole ? ' ×' + n : ''} stolen!`, 'status-f'); }
  return n;
}
C3H.sticky = {post:async (h, c, s, d, K) => { const t = K.c3t; if(t && !t.hero && !t.dead) c3StealBuff(h, t, s.ax.c3n); }};
C3H.grand = {post:async (h, c, s, d, K) => { const t = K.c3t; if(t && !t.hero && !t.dead && c3StealBuff(h, t, null)) c3Gold(h, s.ax.c3n); }};
c3Add({
  c3_twistknife:{name:'Twist the Knife', rarity:'common', cost:1, type:'attack', atk:'back', dmg:5, ax:{c3:'twist', c3n:3, c3q:9}, up:{dmg:2, ax:{c3n:1, c3q:3}}, upText:'7 damage, +4 (max +12)', c3kw:['Vulnerable'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'c3n')} damage per Vulnerable on the target (max +${C3V(x, b, 'c3q')}).`]},
  c3_exposedthroat:{name:'Exposed Throat', rarity:'rare', cost:2, type:'attack', atk:'back', dmg:13, ax:{c3:'exposed'}, up:{dmg:4}, upText:'17 damage', c3kw:['Vulnerable'],
    c3txt:() => [C3K(c3Live() && alive().length ? (backPrimary(alive()).status.vulnerable || 0) > 0 : null, 'If the target is Vulnerable: gain 1 Energy and draw 1 card.')]},
  c3_openseason:{name:'Open Season', rarity:'epic', cost:2, type:'buff', buff:{key:'c3open', n:4}, buffText:'Whenever one of your Back Attack cards hits a Vulnerable enemy, gain 4 Block (once per card).', up:{buffN:2}, upText:'6 Block', c3kw:['Back Attack', 'Vulnerable']},
  c3_bleedout:{name:'Bleed Out', rarity:'epic', cost:2, type:'attack', atk:'back', dmg:10, kx:{bleed:10}, ax:{c3:'bleedout'}, up:{dmg:3}, upText:'13 damage', c3kw:['Bleed'],   // 02.01. Nutzer: zuerst 10 Bleed, dann der Treffer
    c3fix:(s, x, L) => { const i = L.findIndex(t => /^Apply .* Bleed\.$/.test(t)); if(i > 0) L.unshift(L.splice(i, 1)[0]); },
    c3txt:() => ['Then the target takes damage equal to its Bleed. The Bleed stays.']},
}, 'assassin', 'assassin');
C3H.twist = {hit:(h, s, t) => Math.min(s.ax.c3q, s.ax.c3n * (t.status.vulnerable || 0))};
C3H.exposed = {hit:(h, s, t, K) => { if((t.status.vulnerable || 0) > 0) K.c3vul = true; return 0; },
  post:async (h, c, s, d, K) => { if(K.c3vul){ c3Energy(h, 1); drawCards(h, 1); } }};
C3H.bleedout = {pre:(h, c, s, d, t, r, K) => { const n = s.kx && s.kx.bleed || 0; if(n){ K.boB = n; K.boT = new Set(); s.kx = {...s.kx, bleed:0}; } },   // Bleed steht schon, wenn der Schaden berechnet wird
  hit:(h, s, t, K) => { if(K.boB && !K.boT.has(t) && t.hp > 0 && !t.dead){ K.boT.add(t); (K.bled || (K.bled = new Set())).add(t); applyStatus(t, 'bleed', K.boB); } return 0; },
  post:async (h, c, s, d, K) => { for(const t of K.c3hits) if(!t.dead && (t.status.bleed || 0) > 0){ const pa = S.actor; S.actor = h; loseHP(t, t.status.bleed, 'bleed-f'); S.actor = pa; if(t.hp <= 0) killEnemy(t); if(!PREVIEW) await sleep(200); } }};
c3Add({
  c3_sealedveins:{name:'Sealed Veins', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'sealed', c3n:2, selfPoison:2}, up:{ax:{c3n:1}}, upText:'3 rounds', c3kw:['Sealed Veins', 'Poison'],
    txtPre:(s, x, b) => [`For ${C3V(x, b, 'c3n')} rounds, Poison on enemies can't be removed or reduced by enemy effects.`]},
}, 'assassin', 'deathbringer');
C3H.sealed = {post:async (h, c, s) => { const u = S.round + s.ax.c3n - 1; S.c3sealed = {until:Math.max(u, S.c3sealed ? S.c3sealed.until : 0)}; c3SealedSync(); }};

/* SOULBINDER: alle Karten entfernt (07.12., Soulforger-Rework). Neue Soulforger-Karten: c30/sforge_cards.js */

/* ======================= ELDRITCH ======================= */
c3Add({
  c3_sweetdreams:{name:'Sweet Dreams', rarity:'common', cost:1, type:'skill', block:5, allyTarget:true, ax:{c3:'sweet'}, up:{block:2}, upText:'7 Block',
    c3txt:() => ['At the start of the next round it draws 1 extra card.']},
  c3_daydream:{name:'Daydream', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, ax:{c3:'daydream', c3n:2}, up:{ax:{c3n:1}}, upText:'3 Dream', c3kw:['Dream (Dreamweaver)'],
    c3txt:(s, x, b) => ["The hero's next card this turn costs 1 less.", `If it is an Attack: it applies ${C3V(x, b, 'c3n')} Dream.`]},
  c3_dreamcatcher:{name:'Dreamcatcher', rarity:'rare', cost:2, type:'buff', buff:{key:'c3dcatch', n:3}, buffText:'Whenever an enemy has a Nightmare, heal ALL heroes 3 HP.', up:{buffN:2}, upText:'5 HP', c3kw:['Dream (Dreamweaver)']},
  c3_sharedvision:{name:'Shared Vision', rarity:'rare', cost:2, type:'skill', drawAll:1, ax:{c3:'vision'}, up:{cost:-1}, upText:'Costs 1', c3kw:['Dream (Dreamweaver)'],
    c3txt:() => [C3K(c3Live() ? alive().some(e => (e.status.dream || 0) >= 7) : null, 'If any enemy has 7+ Dream: ALL heroes also gain 1 Energy.')]},
  c3_guardsleep:{name:'Guardian of Sleep', rarity:'epic', cost:3, type:'skill', allyTarget:true, ax:{c3:'guard', c3p:40, c3n:2}, up:{ax:{c3n:1}}, upText:'3 Dream', c3kw:['Dream (Dreamweaver)'],
    c3txt:(s, x, b) => [`Until your next turn: enemies with Dream deal ${C3V(x, b, 'c3p')}% less damage to the hero and gain ${C3V(x, b, 'c3n')} Dream when they attack it.`]},
}, 'eldritch', 'dreamweaver');
C3H.sweet = {post:async (h, c, s, d, K) => { const u = K.c3r && K.c3r.hero ? K.c3r : h; applyStatus(u, 'sgDrawNext', 1); if(!PREVIEW) updateUnit(u); }};
C3H.daydream = {post:async (h, c, s, d, K) => { const u = K.c3r && K.c3r.hero ? K.c3r : h; u.c3day = {n:s.ax.c3n, r:S.round}; if(!PREVIEW){ updateUnit(u); if(u === viewHero()) renderHand(); } }};
C3H.vision = {post:async () => { if(alive().some(e => (e.status.dream || 0) >= 7)) living().forEach(u => c3Energy(u, 1)); }};
C3H.guard = {post:async (h, c, s, d, K) => { const u = K.c3r && K.c3r.hero ? K.c3r : h; u.c3guard = {pct:s.ax.c3p, dream:s.ax.c3n, r:S.round}; u.status.c3guard = s.ax.c3p; if(!PREVIEW) updateUnit(u); }};
c3Add({
  c3_thickhide:{name:'Thick Hide', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'hide', c3n:3}, up:{ax:{c3n:2}}, upText:'+5 attack', c3kw:['Servant (Tidecaller)'],
    c3txt:(s, x, b) => [`Your strongest Servant gets +${C3V(x, b, 'c3n')} attack. You gain Block equal to half its attack.`]},
  c3_apex:{name:'Apex Predator', rarity:'rare', cost:2, type:'buff', buff:{key:'c3apex', n:1}, buffText:'While you have exactly 1 Servant, it attacks one more time each turn.', up:{cost:-1}, upText:'Costs 1', c3kw:['Servant (Tidecaller)']},
  c3_consumebrood:{name:'Consume the Brood', rarity:'epic', cost:2, type:'skill', ax:{c3:'consumebrood', c3n:4}, up:{ax:{c3n:4}}, upText:'+8 attack', c3kw:['Servant (Tidecaller)', 'Depth (Tidecaller)'],
    c3txt:(s, x, b) => [`Your strongest Servant devours all your other Servants: it gains their combined attack +${C3V(x, b, 'c3n')}.`, 'Gain 1 Depth for each Servant devoured.']},
}, 'eldritch', 'tidecaller');
const c3Strongest = h => svStrongest(h) || servantsOf(h)[0];   // Diener-Typ-Rang (svStrongest), Fallback: irgendein Diener
C3H.hide = {need:h => servantsOf(h).length ? '' : 'You have no Servants',
  post:async (h, c, s) => { const sv = c3Strongest(h); if(!sv) return; sv.atk = (sv.atk || 0) + s.ax.c3n; if(!PREVIEW) floatText(h, `${SERVANTS[sv.key].name} +${s.ax.c3n}`, 'gold-f'); gainBlock(h, Math.floor(sv.atk / 2), true); updateUnit(h); }};
/* 13.12. (Nutzer-OK): Consume the Brood Foil = Kosten -1 UND mehr Bonus (c3n x1,5, mind. +1: 4 -> 6, mit Upgrade 8 -> 12) */
{ const _afCB = applyFoil; applyFoil = function(s, d){
    if(s.ax && s.ax.c3 === 'consumebrood'){ const c0 = s.cost, n = s.ax.c3n, r = _afCB.call(this, s, d);
      s.ax = {...s.ax, c3n:Math.max(n + 1, Math.round(n * 1.5))}; s.cost = Math.max(0, c0 - 1); s.foilCost = true; delete s.foilDraw; return r; }
    return _afCB.apply(this, arguments); }; }
C3H.consumebrood = {need:h => servantsOf(h).length >= 2 ? '' : 'You need at least 2 Servants',
  post:async (h, c, s) => { const sv = c3Strongest(h); if(!sv) return; const rest = servantsOf(h).filter(x => x !== sv); if(!rest.length) return;
    const add = rest.reduce((a, x) => a + (x.atk || 0), 0) + s.ax.c3n; h.servants = [sv]; sv.atk = (sv.atk || 0) + add;
    if(!PREVIEW) floatText(h, `${SERVANTS[sv.key].name} devours ${rest.length}! +${add}`, 'crit-f'); gainDepth(h, rest.length); updateUnit(h); }};

/* 09.12. (Nutzer): Sleep Paralysis (Cthulhu's Dreamweaver) ist jetzt Epic */
CARDS.sleepparalysis.rarity = 'epic';
/* 18.12.: Rundengebundene Helden-Effekte nicht in den naechsten Kampf mitnehmen (z. B. Sanctified Shield: Rundenstempel des alten Kampfs blieb haengen) */
{ const _fs = krFightStart; krFightStart = function(h){ try { if(h){ for(const k of ['c3sanct', 'c3day', 'c3guard', 'c3feintR', 'c3feintCrit', 'mcCt', 'mfxOv', 'mfxLb', 'c3ovl', 'rfFold', 'kxEndure', 'kxMoc', '_mcInv']) delete h[k]; } if(S){ delete S.c3heat; delete S.c3tight; delete S.sgRequiem; delete S.sgBlind; delete S.c3sealed; delete S.c3grove; }   /* Rundenmarken enden mit dem Kampf (S.round beginnt neu bei 1) */ } catch(e){} return _fs.apply(this, arguments); }; }
