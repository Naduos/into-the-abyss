/* ===== Rift Architect: Portale, Relay, Momentum-Regel, Statuspowers, Gems (tools/rift_rework.md) ===== */
{
const RK = '#0a0614';
const RFI = b => `<svg width="18" height="18" viewBox="0 0 40 40">${b}</svg>`;
const OV = (fill, rim = '#e0c8ff') => `<ellipse cx="20" cy="20" rx="11" ry="16" fill="${fill}" stroke="${RK}" stroke-width="2"/><ellipse cx="20" cy="20" rx="7" ry="12" fill="#150a2a" stroke="${rim}" stroke-width="1.4"/>`;
const ST = '<circle cx="18" cy="15" r="1" fill="#fff"/><circle cx="22" cy="22" r="1.2" fill="#fff"/><circle cx="19" cy="27" r=".9" fill="#fff"/>';
Object.assign(SVG, {
  raPortalIcon: RFI(OV('#7a4ae0') + ST),
  raFoldIcon: RFI(OV('#5a3ab8') + `<path d="M14 11 H26 L20 20 L26 29 H14 L20 20Z" fill="#ffe08a" stroke="${RK}" stroke-width="1.6" stroke-linejoin="round"/>`),
  raResonanceIcon: RFI(`<path d="M13 5 V17 Q13 24 20 24 Q27 24 27 17 V5 M20 24 V36" stroke="${RK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M13 5 V17 Q13 24 20 24 Q27 24 27 17 V5 M20 24 V36" stroke="#d8c0ff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M6 12 Q3 20 6 28 M34 12 Q37 20 34 28" stroke="#b47cff" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  raEngineIcon: RFI(`<circle cx="20" cy="20" r="12" fill="#6a4ac0" stroke="${RK}" stroke-width="2.4" stroke-dasharray="5 3"/><circle cx="20" cy="20" r="9" fill="#8a6ae0" stroke="${RK}" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="#150a2a" stroke="#e0c8ff" stroke-width="1.4"/>`),
  raInsightIcon: RFI(`<path d="M3 20 Q20 5 37 20 Q20 35 3 20Z" fill="#efe4ff" stroke="${RK}" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="#7a4ae0" stroke="${RK}" stroke-width="1.8"/><circle cx="20" cy="20" r="3.4" fill="#150a2a"/>`),
  raLivingIcon: RFI(`<path d="M20 3 L35 11 L33 31 L20 37 L7 31 L5 11Z" fill="#3a2a5a" stroke="#b47cff" stroke-width="2.4"/><path d="M20 30 V17 M20 22 Q27 20 28 14 M20 25 Q13 23 12 17" stroke="#7aff9a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
  raOpenRiftIcon: RFI(`<path d="M22 2 L16 14 L23 18 L15 38 L26 21 L19 17Z" fill="#9a6aff" stroke="${RK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="29" cy="12" r="1.3" fill="#fff"/><circle cx="9" cy="26" r="1.3" fill="#fff"/>`),
  raCorridorIcon: RFI(`<ellipse cx="20" cy="20" rx="16" ry="16" fill="#5a3ab8" stroke="${RK}" stroke-width="2"/><ellipse cx="20" cy="20" rx="11" ry="11" fill="#7a4ae0" stroke="${RK}" stroke-width="1.6"/><ellipse cx="20" cy="20" rx="6" ry="6" fill="#9a6aff" stroke="${RK}" stroke-width="1.4"/><circle cx="20" cy="20" r="2.4" fill="#150a2a"/>`),
  raKeystoneIcon: RFI(`<path d="M10 6 H30 L26 34 H14Z" fill="#8a7ab0" stroke="${RK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 12 L25 20 L20 28 L15 20Z" fill="#b47cff" stroke="${RK}" stroke-width="1.4"/>`),
  raBulwarkIcon: RFI(`<path d="M5 8 H35 V32 H5Z" fill="#6a7ab8" stroke="${RK}" stroke-width="2.2"/><path d="M5 16 H35 M5 24 H35 M15 8 V16 M25 16 V24 M15 24 V32" stroke="${RK}" stroke-width="1.6"/><ellipse cx="20" cy="20" rx="5" ry="8" fill="#7a4ae0" stroke="${RK}" stroke-width="1.4"/>`),
  raBeaconIcon: RFI(`<path d="M15 36 L18 14 H22 L25 36Z" fill="#a898d0" stroke="${RK}" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="10" r="5" fill="#d8b8ff" stroke="${RK}" stroke-width="1.8"/><path d="M8 6 L12 8 M32 6 L28 8 M6 14 L11 13 M34 14 L29 13" stroke="#e0c8ff" stroke-width="2" stroke-linecap="round"/>`),
  raHorizonIcon: RFI(`<ellipse cx="20" cy="20" rx="16" ry="9" fill="#0a0614" stroke="#b47cff" stroke-width="2.6"/><ellipse cx="20" cy="20" rx="8" ry="4" fill="#000" stroke="#e0c8ff" stroke-width="1.2"/>`),
  raBlueprintIcon: RFI(`<rect x="6" y="8" width="28" height="24" rx="3" fill="#3a5ab8" stroke="${RK}" stroke-width="2.2"/><ellipse cx="20" cy="20" rx="6" ry="9" fill="none" stroke="#d8e4ff" stroke-width="1.8"/><path d="M9 12 H17 M9 28 H17" stroke="#d8e4ff" stroke-width="1.4"/>`),
  raPhaseIcon: RFI(`<path d="M20 4 L34 9 V20 Q34 31 20 37 Q6 31 6 20 V9Z" fill="#3a74d8" stroke="${RK}" stroke-width="2" stroke-linejoin="round" stroke-dasharray="4 2"/><path d="M20 4 V37" stroke="#e0c8ff" stroke-width="1.6"/>`),
  raPrismIcon: RFI(`<path d="M20 4 L35 32 H5Z" fill="#f4f0ff" stroke="${RK}" stroke-width="2" stroke-linejoin="round"/><path d="M20 10 L29 28 H11Z" fill="#b47cff" opacity=".7"/>`),
  raRelayKw: `<svg width="22" height="22" viewBox="0 0 40 40"><ellipse cx="11" cy="20" rx="7" ry="12" fill="#7a4ae0" stroke="${RK}" stroke-width="2"/><ellipse cx="29" cy="20" rx="7" ry="12" fill="#7a4ae0" stroke="${RK}" stroke-width="2"/><path d="M14 20 H26" stroke="#e0c8ff" stroke-width="3" stroke-linecap="round"/></svg>`,
  raPortalKw: `<svg width="22" height="22" viewBox="0 0 40 40">${OV('#7a4ae0') + ST}</svg>`,
});
GLOSS_STATUS.push(
  ['raPortalKw', 'Portal', 'A hero status (max 9). When the Rift Architect plays a card with Relay, a hero with Portal also gets its Block, Healing, Might, card draw and Energy, and loses 1 Portal. It lasts the whole fight.'],
  ['raRelayKw', 'Relay', 'Every other hero with Portal also gets this card\'s Block, Healing, Might, card draw and Energy, and loses 1 Portal. If the Rift Architect has Portal himself, he gets the copy at the start of his next turn.'],
  ['raFoldIcon', 'Time Fold', 'Relayed effects that wait for the Rift Architect. They arrive at the start of his turn (max 4).']);
Object.assign(KW_TERMS, {'Portal':['Portals', 'Portal'], 'Relay':['Relay'], 'Time Fold':['Time Fold']});
try { KW_SCAN = null; } catch(e){}
{ const e = GLOSS_STATUS.find(x => x[1] === 'Runes (Rift Architect)'); if(e) e[2] = 'Every card of the Rift Architect has a Rune slot. Runes come from Rune Forge and other Rift cards and are socketed like gems. A slot with a Rune is full. Runes can only be taken out at a Campfire.'; }
{ const e = GLOSS_STATUS.find(x => x[1] === 'Momentum (Archer)'); if(e && !/several ways/.test(e[2])) e[2] += ' If a card spends Momentum in several ways, each effect uses all of it.'; }
const PW = (k, icon, tip) => { STATUS[k] = {icon, tip}; };
PW('raPortal', 'raPortalIcon', n => `Portal ${n} (max 9): when the Rift Architect plays a card with Relay, this hero also gets its Block, Healing, Might, card draw and Energy, and loses 1 Portal. Lasts the whole fight.`);
PW('raFold', 'raFoldIcon', n => `Time Fold ${n}: at the start of your turn, ${n} relayed effect${n > 1 ? 's' : ''} arrive.`);
PW('raResonance', 'raResonanceIcon', n => `Runic Resonance (power): whenever you play a card with a Rune, gain ${n} Momentum.`);
PW('raEngine', 'raEngineIcon', n => `Perpetual Engine (power): at the start of your turn, gain ${n} Momentum.`);
PW('raInsight', 'raInsightIcon', n => `Kinetic Insight (power): whenever you spend Momentum, draw ${n} card${n > 1 ? 's' : ''}.`);
PW('raLiving', 'raLivingIcon', n => `Living Runes (power): whenever you play a card with a Rune, draw 1 card (max ${n} per turn).`);
PW('raOpenRift', 'raOpenRiftIcon', n => `Open Rift (power): at the start of your turn, the hero with the fewest Portal gains ${n} Portal.`);
PW('raCorridor', 'raCorridorIcon', (n, u) => { const k = (u && u.bcopy && u.bcopy.raCorridor) || 1; return `Infinite Corridor (power): Relay no longer uses up Portal.${k > 1 ? ` Every Relay also gives +${2 * (k - 1)} Block.` : ''}`; });
PW('raKeystone', 'raKeystoneIcon', (n, u) => { const k = (u && u.bcopy && u.bcopy.raKeystone) || 1; return `Keystone (power): your cards with a Rune have Relay.${k > 1 ? ` Each also gives ${k - 1} Momentum.` : ''}`; });
PW('raBulwark', 'raBulwarkIcon', n => `Kinetic Bulwark (power): at the end of your turn, ALL heroes gain Block equal to ${n > 1 ? n + '× ' : ''}your Momentum.`);
PW('raBeacon', 'raBeaconIcon', () => 'Relay Beacon: this turn, your cards have Relay. Your 2nd Relay this turn gives +50%.');
PW('raHorizon', 'raHorizonIcon', n => `Event Horizon: until the Rift Architect's next turn, the next ${n > 1 ? n + ' enemy attacks' : 'enemy attack'} on this hero ${n > 1 ? 'are' : 'is'} ignored completely: no damage and no effects on the hero (no debuffs). Only attacks that deal damage count; enemy skills, curses and buffs are not blocked and do not use it up. The hero loses 1 Portal each time. Disappears if the Rift Architect dies.`);
PW('raBlueprint', 'raBlueprintIcon', n => `Blueprint: your next card with a Rune this turn costs ${n} less.`);
PW('raPhase', 'raPhaseIcon', n => `Phase Barrier: at the start of the Rift Architect's next turn, gain ${n} Block.`);
PW('raPrismMercy', 'raPrismIcon', n => `Prismatic Mercy Gate (in your deck): at the end of each fight, every hero with Portal heals ${n} HP.`);
PW('raPrismGate', 'raPrismIcon', n => `Prismatic Gateway (in your deck): at the start of each fight, the hero with the fewest Portal gains ${n} Portal.`);
STATUS.raBeacon.flag = true; STATUS.raPrismMercy.locked = STATUS.raPrismGate.locked = true;
Object.assign(STATUS_LABEL, {raPortal:'Portal', raFold:'Time Fold', raResonance:'Runic Resonance', raEngine:'Perpetual Engine', raInsight:'Kinetic Insight', raLiving:'Living Runes', raOpenRift:'Open Rift', raCorridor:'Infinite Corridor', raKeystone:'Keystone', raBulwark:'Kinetic Bulwark', raBeacon:'Relay Beacon', raHorizon:'Event Horizon', raBlueprint:'Blueprint', raPhase:'Phase Barrier', raPrismMercy:'Prismatic Mercy Gate', raPrismGate:'Prismatic Gateway'});
const RA_POWERS = ['raResonance', 'raEngine', 'raInsight', 'raLiving', 'raOpenRift', 'raCorridor', 'raKeystone', 'raBulwark'];
try { RA_POWERS.concat(['raPortal', 'raFold', 'raBeacon', 'raHorizon', 'raBlueprint', 'raPhase']).forEach(k => RADIUS_NO_BUFF.add(k)); } catch(e){}
BUFF_LEVEL_KEYS.raCorridor = 'max'; BUFF_LEVEL_KEYS.raKeystone = 'max';
try { ['raPrismMercy', 'raPrismGate'].forEach(k => LOCKED_BUFFS && LOCKED_BUFFS.add && LOCKED_BUFFS.add(k)); } catch(e){}
FOIL_FIELDS.ax.push('rfPortal', 'rfPortalAll', 'rfFewest', 'rfDraw', 'rfShard', 'rfAnchor', 'rfPhase', 'rfBreach', 'rfInscribed', 'rfPSdraw', 'rfHeart', 'rfSing', 'rfAllDraw', 'rfHeartB');

/* ---------- Helfer ---------- */
const rfIs = h => !!(h && h.spec === 'rift');
const portalOf = u => (u && u.status && u.status.raPortal) || 0;
const rfFx = (u, n = 6) => { if(PREVIEW || !u || !u.el) return; try { AX.sparks(u, ['#c9a0ff', '#fff', '#7a4ae0'], n, {dist:26, sz:3, shape:'glint', delay:0, dur:420}); } catch(e){} };
const rfFewest = () => { const L = living(); return L.slice().sort((a, b) => portalOf(a) - portalOf(b) || L.indexOf(a) - L.indexOf(b))[0] || null; };
function rfPortalAdd(u, n){ if(!u || u.dead || !(n > 0)) return; applyStatus(u, 'raPortal', n); rfFx(u); if(!PREVIEW) updateUnit(u); }
{ const _as = applyStatus; applyStatus = function(u, key, n){
    if(key === 'raPortal' && u && n > 0){ n = Math.min(n, 9 - portalOf(u)); if(n <= 0) return; }
    if(key === 'raFold' && u && n > 0){ n = Math.min(n, 4 - ((u.status && u.status.raFold) || 0)); if(n <= 0) return; }
    return _as.call(this, u, key, n); }; }
const rfLose = (u, n = 1) => { const v = portalOf(u) - n; if(v > 0) u.status.raPortal = v; else delete u.status.raPortal; if(!PREVIEW) updateUnit(u); };
const rfDiffRunes = h => { const s = new Set(); (h.deck || []).forEach(c => { if(c.rune && !c.rune.temp){ const k = rfRuneKey(c.rune); if(k) s.add(k); } }); return s.size; };
const rfAddDmg = (s, v, n = 1) => { if(!(v > 0)) return; if(s.rfShelter){ v = rfSc(v, s.rfCF || 1) * n; if(s.rfRnd) s.rfRndV += v; else if(s.rfTgt === 'all') s.blockAll = (s.blockAll || 0) + v * Math.max(1, s.rfShH || 1); else s.block += v * Math.max(1, s.rfShH || 1); } else s.dmg += v * n; };
const rfT = h => h.rfT || (h.rfT = {types:[], liv:0, rel:0});

/* ---------- Bedingungen fuer Kartentexte ---------- */
{ const _co = cndOn; cndOn = function(key, n){ const x = CND_CTX;
    if(key === 'rfRune') return !!(x && x.live && x.c && x.c.rune);
    if(key === 'rfMom') return !!(x && x.live && x.h && (x.h.status.momentum || 0) >= n);
    return _co.apply(this, arguments); }; }

/* ---------- Momentum-Regel: jeder Effekt liest das volle Momentum, Abzug einmal ---------- */
{ const _pre = krPre; krPre = function(h, c, s, d, target, recipient){
    const K = _pre.apply(this, arguments);
    try {
      const x = s.ax || {}, mom = h.status.momentum || 0; let all = false, max = 0, n = 0;
      K.rfM0 = mom; K.rfBonus = 0;
      if(x.rfSing && mom >= 1){ if(s.rfShelter) rfAddDmg(s, x.rfSing, mom); else K.rfBonus += x.rfSing * mom; all = true; n++; }
      if(x.rfHarm && mom >= 4){ K.rfHarm = Math.floor(mom / 4) * x.rfHarm; all = true; n++; }
      if(x.rfShard && mom >= 3){ K.rfShardOn = true; max = Math.max(max, 3); n++; }
      if(x.rfKT && mom >= (x.rfKTneed || 4)){ K.rfKTOn = true; max = Math.max(max, x.rfKTneed || 4); n++; }
      if(s.rfRn && mom >= s.rfSpend){
        K.rfRn = s.rfRn; K.rfRnMom = mom; all = true; n++;
        if(s.rfRn === 'impact') K.rfBonus += (s.rfRnV || 4) * mom;
      }
      if(n) K.rfSp = {all, max, n};
      K.rfSeen = new Set();
    } catch(e){ console.error(e); }
    return K; }; }
function rfMomApply(h, K, m0){                                            // nach dem Abzug des Standardcodes (R-Haken in playCardInner)
  const p = K && K.rfSp; if(!p) return;
  const cur = h.status.momentum || 0, stock = m0 - cur, want = p.all ? m0 : Math.max(p.max, stock), fin = Math.max(0, m0 - want);
  if(fin) h.status.momentum = fin; else delete h.status.momentum;
  if(!PREVIEW){ updateUnit(h); if(want > stock) floatText(h, `Momentum ×${want}!`, 'crit-f'); }
  K.rfSpent = want;
}
{ const _hit = krHit; krHit = function(h, s, t, K, amount){
    amount = _hit.apply(this, arguments);
    try { if(K.rfBonus > 0 && s.dmg > 0 && !(K.rfSeen.has(t))){ K.rfSeen.add(t); amount += K.rfBonus; } } catch(e){}
    return amount; }; }

/* ---------- Relay ---------- */
function rfVals(s, K){
  const v = {block:0, heal:0, draw:0, energy:0, power:0};
  if(s.rfTgt !== 'all' && !s.rfShelter){ v.block = s.block || 0; v.heal = s.heal || 0; }       // Shelter: der neue Block bleibt beim Ziel, nur Might/Draw/Energy gehen durch das Portal
  v.draw = (s.draw || 0) + (s.allyDraw || 0); v.energy = s.energy || 0; v.power = s.power || 0;
  return v;
}
const rfEmpty = v => !(v.block || v.heal || v.draw || v.energy || v.power);
function rfGive(u, v, from){
  if(v.block) gainBlock(u, v.block, true);
  if(v.heal){ const pa = S.actor; S.actor = from || null; heal(u, v.heal); S.actor = pa; }
  if(v.draw) drawCards(u, v.draw);
  if(v.energy) c3Energy(u, v.energy);
  if(v.power) applyStatus(u, 'power', v.power);
  rfFx(u);
}
function rfRelayRun(h, c, s, K){
  const T = rfT(h); T.rel++;
  if((s.ax || {}).rfAnchor) return;                                                    // Anchor Point gibt Portal-Helden den Block schon selbst (keine Doppelzaehlung)
  const v0 = rfVals(s, K), cor = h.status.raCorridor, k = cor ? (h.bcopy && h.bcopy.raCorridor) || 1 : 0;
  const v = {...v0}; if(k > 1) v.block += Math.round(2 * (k - 1) * ((h.bfoil && h.bfoil.raCorridor) || 1));
  if(h.status.raBeacon && T.rel >= 2) for(const q in v) v[q] = Math.ceil(v[q] * 1.5);
  if(rfEmpty(v)) return;
  const rec = K.c3r || h;
  const all = s.blockAll > 0 || s.healAll > 0 || s.rfTgt === 'all';
  for(const u of living()){
    if(u === h || u === rec || portalOf(u) <= 0) continue;
    if(all) continue;
    globalThis.rfGive(u, v, h); if(!cor) rfLose(u);
  }
  if(!all && portalOf(h) > 0 && !rfEmpty(v)){                                       // eigenes Portal: Kopie kommt zu Beginn des naechsten Zuges (auch Solo, auch bei Selbstkarten)
    const q = (h.rfFold = h.rfFold || []); if(q.length < 4){ q.push({...v}); h.status.raFold = q.length; if(!cor) rfLose(h); rfFx(h, 3); }
  }
}
function rfFoldArrive(h){
  const q = h.rfFold || []; if(!q.length) return;
  h.rfFold = []; delete h.status.raFold;
  for(const v of q) rfGive(h, v, h);
  if(!PREVIEW) updateUnit(h);
}

/* ---------- Haken: Zugbeginn, Zugende, Karte gespielt ---------- */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(heroList().some(u => u.status.raHorizon > 0) && !heroList().some(u => rfIs(u) && !u.dead))      // Rift Architect tot: Event Horizon verschwindet zu Beginn des nächsten Heldenzugs
        for(const u of heroList()) if(u.status.raHorizon){ delete u.status.raHorizon; if(!PREVIEW) updateUnit(u); } } catch(e){ console.error(e); }
    try { if(h && !h.dead){
      const T = h.rfT = {types:[], liv:0, rel:0};
      if(rfIs(h)){
        if(S.round === 1) rfStartFight(h);
        for(const u of heroList()) if(u.status.raHorizon){ delete u.status.raHorizon; if(!PREVIEW) updateUnit(u); }
        delete h.status.raBeacon; delete h.status.raBlueprint;
        globalThis.rfFoldArrive(h);
        if(h.status.raEngine) gainMomentum(h, h.status.raEngine);
        if(h.status.raOpenRift) rfPortalAdd(rfFewest(), h.status.raOpenRift);
      }
      if(!PREVIEW) updateUnit(h); } } catch(e){ console.error(e); }
    return r; }; }
function rfStartFight(h){
  const dk = h.deck || [], cnt = t => Math.min(3, dk.filter(c => (c.gems || []).some(g => !g.rune && g.type === t && g.tier >= 6)).length);
  const g = cnt('gategem'), m = cnt('relaygem');
  if(g){ h.status.raPrismGate = g; rfPortalAdd(rfFewest(), g); }
  if(m) h.status.raPrismMercy = 3 * m;
}
{ const _v = victory; victory = async function(){
    try { for(const h of heroList()){ const n = h.status && h.status.raPrismMercy; if(n && !h.dead) for(const u of living()) if(portalOf(u) > 0) heal(u, n); } } catch(e){}
    return _v.apply(this, arguments); }; }
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){
    try {
      if(h.hand.some(c => c.wormFrom)){ h.hand = h.hand.filter(c => !c.wormFrom); if(!PREVIEW) renderHand(); }
      if(rfIs(h) && !h.dead && h.status.raBulwark){ const m = h.status.momentum || 0, n = Math.round(m * h.status.raBulwark); if(n > 0) living().forEach(u => gainBlock(u, n, true)); }
      if(rfIs(h)){ delete h.status.raBeacon; delete h.status.raBlueprint; }
    } catch(e){ console.error(e); }
    return _f.apply(this, arguments); }; }

/* ---------- Event Horizon ---------- */
let _rfHzE = null;                                                       // Gegner, dessen Aktion gerade läuft (nur für den Horizon-Filter)
{ const _ea = enemyAction; enemyAction = async function(e){ try { for(const u of heroList()) delete u.rfHzCur; } catch(x){}   // Merker 'dieser Gegner hat diese Runde schon getroffen' gilt nur pro Aktion (sonst wird eine 2. Aktion desselben Gegners auch ignoriert)
    const prev = _rfHzE; _rfHzE = e;
    try { return await _ea.apply(this, arguments); } finally { _rfHzE = prev; try { for(const u of heroList()) delete u.rfHzCur; } catch(x){} } }; }
/* Ignorierter Angriff = komplett ignoriert: Debuffs des Angriffs (Weak, Poison, Brittle, Burn, Vulnerable, Drained) und Furor-Gewinn
   'Treffer erlitten' entfallen für den Helden, dessen Horizon den Angriff dieses Gegners schluckt. Eigene Effekte des Gegners (Block, Buffs, Heilung) bleiben. */
const rfHzIgn = u => !!(_rfHzE && u && u.hero && u.rfHzCur === _rfHzE.id + ':' + S.round);
{ const _as = applyStatus; applyStatus = function(u, key, n){
    try { if(rfHzIgn(u) && n > 0 && HERO_DEBUFF_KEYS.includes(key)) return; } catch(x){}
    return _as.apply(this, arguments); }; }
{ const _gf = gainFury; gainFury = function(h, n, why){
    try { if(why === 'hit' && rfHzIgn(h)) return; } catch(x){}
    return _gf.apply(this, arguments); }; }
{ const _gm = c3GuardMul; c3GuardMul = function(e, h){ let m = _gm.apply(this, arguments);
    try { if(h && h.hero && e && !e.hero && (h.status.raHorizon > 0 || h.rfHzCur === e.id + ':' + S.round)) m = 0; } catch(x){}
    return m; }; }
{ const _ah = c3AfterHit; c3AfterHit = function(e, h){ _ah.apply(this, arguments);
    try { if(h && h.hero && e && h.status.raHorizon > 0 && h.rfHzCur !== e.id + ':' + S.round){ h.rfHzCur = e.id + ':' + S.round; const v = h.status.raHorizon - 1; if(v > 0) h.status.raHorizon = v; else delete h.status.raHorizon; if(portalOf(h)) rfLose(h); if(!PREVIEW){ updateUnit(h); floatText(h, 'Absorbed', 'blk'); } } } catch(x){}
  }; }

/* ---------- Karte gespielt: Runen, Relay, Power-Statuses ---------- */
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      const x = s.ax || {}, T = rfT(h);
      if(c.rune && !h.dead){
        if(h.status.raResonance) gainMomentum(h, h.status.raResonance);
        if(h.status.raLiving && T.liv < h.status.raLiving){ T.liv++; drawCards(h, 1); }
        if(h.status.raBlueprint){ delete h.status.raBlueprint; if(!PREVIEW) updateUnit(h); }
        const ks = h.status.raKeystone; if(ks && h.bcopy && h.bcopy.raKeystone > 1) gainMomentum(h, h.bcopy.raKeystone - 1);
      }
      if(K.rfSp && K.rfSpent > 0 && h.status.raInsight) drawCards(h, h.status.raInsight);
      if(K.rfRn && !h.dead){
        if(K.rfRn === 'hinder'){ const w = (s.rfRnB || 0) + Math.floor(K.rfRnMom / (s.rfRnV || 3)); let L = (K.c3hits || []).filter(e => !e.dead); if(s.random) L = L.slice(0, 1);
          if(!L.length){ const e = K.c3t && !K.c3t.hero && !K.c3t.dead ? K.c3t : (alive().length ? pick(alive()) : null); if(e) L = [e]; }
          for(const e of L){ applyStatus(e, 'weak', w); applyStatus(e, 'vulnerable', w); } }
        if(K.rfRn === 'valor'){ const w = (s.rfRnB || 0) + Math.floor(K.rfRnMom / (s.rfRnV || 3)); if(w) living().forEach(u => applyStatus(u, 'power', w)); }
      }
      if(K.rfHarm) living().forEach(u => applyStatus(u, 'strength', K.rfHarm));
      if(K.rfShardOn) living().forEach(u => { if(s.rfMend) rfHealU(u, rfSc(x.rfShard, s.rfCF), h); else gainBlock(u, x.rfShard, true); });
      if(K.rfKTOn){ const u = K.c3r || h; c3Energy(u, x.rfKT); }
      if(!T.types.includes(d.type)) T.types.push(d.type);
      if(rfIs(h) && !c.wormFrom && s.rfRelay && !h.dead){ for(let i = 0; i < Math.max(1, s.repeats || 1); i++) globalThis.rfRelayRun(h, c, s, K); }
      for(let q = 0, n = Math.max(1, s.repeats || 1); q < n; q++){       // Twinning: Gem-Nacheffekte je Wiederholung
        if(x.rfMercy){ for(const u of living()) if(portalOf(u) > 0) heal(u, x.rfMercy); }
        if(x.rfGate && !h.dead){ rfPortalAdd(rfFewest(), x.rfGate); }
      }
      if(!PREVIEW) updateUnit(h);
    } catch(e){ console.error(e); }
    return r; }; }

/* ---------- Foil-Sonderfaelle ---------- */
{ const _af = applyFoil; applyFoil = function(s, d){
    const dd = d || {}; if(!dd.rfFoil && !dd.rfKeep) return _af.apply(this, arguments);
    const o = {cost:s.cost, draw:s.draw, up:!!s.upgraded, momentum:s.momentum, energy:s.energy, allyDraw:s.allyDraw};
    _af.apply(this, arguments);
    s.cost = o.cost; delete s.foilCost; if(s.foilDraw){ s.draw = o.draw; delete s.foilDraw; }
    for(const k of dd.rfKeep || []) if(k !== 'cost' || true) s[k] = o[k];
    if(dd.rfFoil) dd.rfFoil(s, o); }; }

/* ---------- Edelsteine: Mercy Gate (relaygem), Gateway (gategem) ---------- */
Object.assign(GEM_TYPES, {
  relaygem:{name:'Mercy Gate', spec:'rift', minTier:2, color:'#8fd6b4', adj:'Merciful', fx:t => t >= 6 ? 'When played: every hero with Portal heals 5 HP. Only on Self cards' : `When played: every hero with Portal heals ${t - 1} HP. Only on Self cards`},
  gategem:{name:'Gateway', spec:'rift', minTier:3, color:'#a070ff', adj:'Gated', fx:t => t >= 6 ? 'When played: the hero with the fewest Portal gains 1 Portal (2 on single-hit Attacks)' : 'When played: the hero with the fewest Portal gains 1 Portal (2 on single-hit Attacks)'},
});
{ const L = SPEC_GEMS.rift = SPEC_GEMS.rift || []; ['relaygem', 'gategem'].forEach(k => { if(!L.includes(k)) L.push(k); }); L.sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); }
try { ['relaygem', 'gategem'].forEach(k => { if(!PRISM_TYPES.includes(k)) PRISM_TYPES.push(k); GEM_TYPES[k].prism = true; }); } catch(e){}
GEM_TYPES.relaygem.rfSelfOnly = true;
GEM_TYPES.runegem.fx = () => 'The first time this card is played each fight: forge a random Common or Uncommon Rune';
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.gems && c.gems.length){
      const x = {...(s.ax || {})}; let ch = false;
      for(const g of c.gems){ if(g.rune) continue; const f = g.fleeting ? FLEET_MULT : 1;
        if(g.type === 'relaygem' && g.tier >= 2){ x.rfMercy = (x.rfMercy || 0) + (g.tier - 1) * f; ch = true; }
        if(g.type === 'gategem' && g.tier >= 3){ const single = CARDS[c.key].type === 'attack' && s.dmg > 0 && !s.aoe && !s.random && (s.hits || 1) <= 1; x.rfGate = (x.rfGate || 0) + (single && g.tier < 6 ? 2 : 1); ch = true; } }
      if(ch){ s.ax = x; if(!x.c3) x.c3 = 'rf'; } } } catch(e){ console.error(e); }
    return s; }; }
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){
    const r = _dp.apply(this, arguments);
    try { const x = s.ax || {};
      if(x.rfMercy) L.push(`Every hero with Portal heals <b class="up">${x.rfMercy}</b> HP.`);
      if(x.rfGate) L.push(`The hero with the fewest Portal gains <b class="up">${x.rfGate}</b> Portal.`);
      if(x.rfRune && !L.some(l => /^Relay\.$/.test(l))) L.push('Relay.');
      const rnd = !needsTarget(s) && !s.dmg && !s.aoe;
      const rfx = h => h.replace('class="cnd', 'class="cnd rfx');   // markiert die Runen-Zeile: passt sie nicht auf die Karte, wird sie zum "+"-Abzeichen (runes2.js)
      if(s.rfRn === 'impact') L.push(rfx(cnd(cndOn('rfMom', 1), `Spend all Momentum: +${s.rfRnV || 4} damage per Momentum on the first hit per target.`)));
      if(s.rfRn === 'hinder') L.push(rfx(cnd(cndOn('rfMom', s.rfSpend), `Spend all Momentum: ${s.rfRnB || 1} Weak and Vulnerable${s.rfRnB ? ', +1 more' : ''} per ${s.rfRnV || 3} Momentum${rnd ? ' on a random enemy' : ' on each enemy hit'}.`)));
      if(s.rfRn === 'valor') L.push(rfx(cnd(cndOn('rfMom', s.rfSpend), `Spend all Momentum: ALL heroes gain ${s.rfRnB ? s.rfRnB + ' Might, +1 more' : '1 Might'} per ${s.rfRnV || 3} Momentum.`))); } catch(e){}
    return r; }; }
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments);
    try { if(s.rfRelay) add('Relay'); if(s.ax && (s.ax.rfRelay || s.ax.rfPortal || s.ax.rfPortalAll || s.ax.rfFewest || s.ax.rfGate || s.ax.rfMercy)) add('Portal'); } catch(e){}
    return r; }; }
Object.assign(globalThis, {rfT, rfIs, portalOf, rfFx, rfFewest, rfLose, rfDiffRunes, rfAddDmg, rfEmpty, rfVals, rfGive, rfRelayRun, rfFoldArrive});   // Relay-Animation (relay_fx.js) umhuellt diese ueber globalThis
}
