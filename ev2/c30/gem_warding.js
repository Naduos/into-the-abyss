/* ===== Warding-Edelstein (09.12., alle Karten, ab Uncommon) =====
   Beim Ausspielen: Ward (neuer Helden-Buff, Stapel = Anzahl; verhindert den naechsten Debuff, der den Helden treffen wuerde, jeder Debuff verbraucht 1 Ward).
   Uncommon/Rare 1 Ward, Epic 1 Ward + 3 Block, Legendary 2 Ward + 3 Block, Prismatic 2 Ward + 5 Block (Block ueber stats(), Vorschau = echt).
   Ward wehrt Debuffs ab, die ueber applyStatus auf den Helden kommen (HERO_DEBUFFS, DEBUFF_SET, Bleed) und nicht vom Helden selbst stammen.
   Unremovable-/Boss-Mechaniken (LOCKED_BUFFS, direkt gesetzte Zustaende wie Frozen oder Gaze) werden nicht beruehrt: sie sind feste Mechaniken, kein Debuff-Treffer.
   Rueckmeldung: Schwebetext 'Blocked' (Immun-Fall, Regel 11), Statussymbol mit Anzahl.
   Prismatic-Deckeffekt: die ersten Debuffs jedes Kampfs, die einen Helden der Gruppe treffen, werden abgewehrt (1 pro Kopie in der Gruppe, max. 3). Zaehler S.gmWdUsed. */
const gmWardV = t => ({ward:t >= 5 ? 2 : 1, blk:t >= 6 ? 5 : t >= 4 ? 3 : 0});
GEM_TYPES.wardinggem = {name:'Warding', minTier:2, noFleet:true, prism:true, color:gmCol('wardinggem', '#58b8ff'), adj:'Warded',
  fx:t => { const v = gmWardV(t); return `When played, gain ${v.ward} Ward${v.blk ? ` and ${v.blk} Block` : ''}`; }};
if(!GEM_ORDER.includes('wardinggem')) GEM_ORDER.push('wardinggem');
try { PUNCH_DEAD_GEMS.wardinggem = 'Never played: Warding does nothing'; } catch(e){}
gm3Pd('wardinggem', 'Warding', n => `The first ${n > 1 ? n + ' debuffs' : 'debuff'} each fight that ${n > 1 ? 'hit' : 'hits'} a hero of your party ${n > 1 ? 'are' : 'is'} warded off`);
gmPdIc('wardinggem');

STATUS.gmWard = {icon:(typeof SVG !== 'undefined' && SVG.wardIcon) ? 'wardIcon' : 'roleGuardIcon', tip:n => `Ward: prevents the next ${n > 1 ? n + ' debuffs' : 'debuff'} that would hit this hero.`};
STATUS_LABEL.gmWard = 'Ward';
try { RADIUS_NO_BUFF.add('gmWard'); } catch(e){}

/* Ausspielen: Ward gewinnen (nie in der Vorschau, dort aendert sich keine Zahl) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, wg = c ? gm3Gems(c, 'wardinggem') : [];
    if(wg.length && !PREVIEW && !h.dead){ const n = wg.reduce((t, g) => t + gmWardV(g.tier).ward, 0); for(const u of gaRecipients(h, c, target)){ if(u.dead) continue; u.status.gmWard = (u.status.gmWard || 0) + n; updateUnit(u); try { AX.flash(u, '#8fd0ff', {b:1.2}); } catch(e){} } }
    return _pc.apply(this, arguments); }; }
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && s && !c.rune && c.gems && c.gems.length){ const b = gm3Gems(c, 'wardinggem').reduce((t, g) => t + gmWardV(g.tier).blk, 0); if(b) s.block = (s.block || 0) + b; } } catch(e){ console.error(e); }
    return s; }; }

const gmPartyDeck = type => Math.min(3, heroList().reduce((t, x) => t + (typeof pdCopies === 'function' ? pdCopies(x, type) : 0), 0));
// jeder Debuff laut Spiel-Kennzeichnung (DEBUFF_SET, HERO_DEBUFF_KEYS, M2_DEBUFF_KEYS, DBF_FX, Bleed), ausser gesperrte Mechaniken (STATUS.locked, LOCKED_BUFFS) und reine Elite-/Boss-Markierungen
const GM_WARD_SKIP = new Set(['spotted', 'mounted', 'stampede']);
const gmIsDebuff = k => { try {
  if(GM_WARD_SKIP.has(k) || (typeof LOCKED_BUFFS !== 'undefined' && LOCKED_BUFFS.has(k)) || (STATUS[k] && STATUS[k].locked)) return false;
  return DEBUFF_SET.has(k) || (typeof HERO_DEBUFF_KEYS !== 'undefined' && HERO_DEBUFF_KEYS.includes(k)) || (typeof M2_DEBUFF_KEYS !== 'undefined' && M2_DEBUFF_KEYS.includes(k)) || !!(typeof DBF_FX !== 'undefined' && DBF_FX[k]) || k === 'bleed';
} catch(e){ return false; } };
{ const _as = applyStatus; applyStatus = function(u, key, n){
    try { if(u && u.hero && !u.dead && n > 0 && u.status && !S.dotTick && !(S.actor && S.actor.hero) && gmIsDebuff(key) && !(typeof LOCKED_BUFFS !== 'undefined' && LOCKED_BUFFS.has(key))){
      let used = false, wdU = false;
      if(u.status.gmWard > 0){ u.status.gmWard--; if(!u.status.gmWard) delete u.status.gmWard; used = true; wdU = true; }
      else if(S.round >= 1 && (S.gmWdUsed || 0) < gmPartyDeck('wardinggem')){ if(!PREVIEW) S.gmWdUsed = (S.gmWdUsed || 0) + 1; used = true; }
      if(used){ if(!PREVIEW){ floatText(u, 'Blocked', 'blk'); try { AX.flash(u, '#8fd0ff', {b:1.25}); } catch(e){} updateUnit(u); if(wdU && typeof sgWardUsed === 'function') sgWardUsed(u, key, n); } return; }
    } } catch(e){ console.error(e); }
    return _as.apply(this, arguments); }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ S.gmWdUsed = 0; delete h.status.gmWard; } } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { t += `|wd${S.gmWdUsed || 0}`; for(const h of heroList()) t += `:${h.status.gmWard || 0}`; } catch(e){} return t; }; }

{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const wg = gm3Gems(c, 'wardinggem'); if(!wg.length) return;
    const n = wg.reduce((t, g) => t + gmWardV(g.tier).ward, 0);
    const md = gaMode(c); L.push(md === 'all' ? `ALL heroes gain <b class="up">${n}</b> Ward.` : md === 'ally' ? `The hero gains <b class="up">${n}</b> Ward.` : `Gain <b class="up">${n}</b> Ward.`);   // der Block steht schon im Kartenwert
  }; }
GLOSS_STATUS.push(['wardIcon', 'Ward', 'Prevents the next debuff that would hit the hero. Each debuff uses up 1 Ward. Stacks. Fixed boss mechanics are not affected.']);
try { KW_SCAN = null; } catch(e){}
