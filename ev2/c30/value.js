/* ===== Value-Edelstein (01.12.) – ersetzt den Damage-Edelstein (interner Typ bleibt 'damage') =====
   Gleiche Werte wie vorher (+Stufe pro Wert, Fleeting doppelt, Angriffe mit einem Treffer doppelt beim Schaden).
   Erhöht jetzt jeden Schadens-, Block- und Heilwert der Karte; passt damit auch auf Block-, Heil-, Skill- und Power-Karten. */
Object.assign(GEM_TYPES.damage, {name:'Value', adj:'Potent', fx:t => `+${t} to every Damage, Block and Heal value on the card, +${5 * t}% to every “% more damage” bonus, ×2 on single-hit Attacks`});
// Fleeting: gleiche Formulierung mit doppelten Werten (vorher fiel der Text auf den alten Damage-Text zurück)
{ const _gfV = gemFx; gemFx = function(g){ if(g && !g.rune && g.type === 'damage' && g.fleeting){ const t = g.tier * FLEET_MULT; return `+${t} to every Damage, Block and Heal value on the card, +${5 * t}% to every “% more damage” bonus, ×2 on single-hit Attacks, card gains Vanish`; } return _gfV(g); }; }
const C3_VAL_HEAL_AX = ['sgHeal', 'sgHealAll'];
const C3_VAL_HOT_AX = ['hot', 'regrow', 'gemHot', 'deerRegrow'];                // flache Heil-über-Zeit-Werte (hymn läuft schon über GEM_FLEX; Prozent-HoTs hotPct bleiben unverändert)
function c3ValueParts(s){                                                   // was die Karte an Block/Heilung hat
  const x = s.ax || {}, B = !!(s.block > 0 || s.blockAll > 0 || gemFlexHas(s, 'blk')), H = !!(s.heal > 0 || s.healAll > 0 || C3_VAL_HEAL_AX.some(k => x[k] > 0) || C3_VAL_HOT_AX.some(k => x[k] > 0));
  const xk = s.kx || {}, P = !!(['amp', 'dbPct', 'lo50Pct', 'lostPct'].some(k => x[k] > 0 || xk[k] > 0));   // bedingte %-Schaden-Boni (13.12.)
  return {B, H, P};
}
{ const _stV = stats; stats = function(c){
    const s = _stV.apply(this, arguments);
    try {
      if(!c || !c.gems || !c.gems.length || !s) return s;
      let v = 0; for(const g of c.gems) if(g && !g.rune && g.type === 'damage') v += g.tier * (g.fleeting ? 2 : 1);
      if(!v) return s;
      // Value wirkt nur auf Werte der Karte selbst (Grundwerte inkl. Upgrade/Foil), nie auf Block/Heilung, die erst ein anderer Edelstein liefert (02.12.)
      const b = _stV.call(this, {...c, gems:[]}), bx = b.ax || {};
      if(b.block > 0 && s.block > 0) s.block += v; else if(b.blockAll > 0 && s.blockAll > 0) s.blockAll += v; else if(gemFlexHas(b, 'blk') && gemFlexHas(s, 'blk')){ const pf = s._flex; s._flex = {blk:v}; gemFlexApply(s); s._flex = pf; }
      if(b.wrathConv && b.dmg > 0 && s.wrathConv && s.dmg > 0 && !(CARDS[c.key].dmg > 0)) s.dmg += v;      // Wrath: in Schaden gewandelte Heilung trägt den Value-Bonus mit
      if(b.heal > 0 && s.heal > 0) s.heal += v; else if(b.healAll > 0 && s.healAll > 0) s.healAll += v;
      else { const x = s.ax; if(x) for(const k of C3_VAL_HEAL_AX) if(bx[k] > 0 && x[k] > 0){ s.ax = {...x, [k]:x[k] + v}; break; } }
      { const x = s.ax; if(x){ const o = {}; for(const k of C3_VAL_HOT_AX) if(bx[k] > 0 && x[k] > 0) o[k] = x[k] + v; if(Object.keys(o).length) s.ax = {...x, ...o}; } }   // Heilung über Zeit: jeder Tick +v
    } catch(e){}
    return s; }; }
function c3ValTableOk(c){ const d = CARDS[c.key]; if(!d || d.curse) return false;
  const rs = [d.cw && d.cw.r, d.sf && d.sf.r, d.sb && d.sb.r].filter(Boolean), tc = {...c, gems:[{type:'damage', tier:1}]};
  return rs.some(r => r.slots && c3ValSlotAdd(r, tc, 0, null).some(a => a > 0)); }
{ const _csV = canSocket; canSocket = function(c, g){
    let r = _csV.apply(this, arguments);
    try { if(r && g && g.type === 'damage' && !g.rune && /damage/i.test(r) && c){
        const d = CARDS[c.key]; if(d && !C3_ATKGEM_NONE.has(c.key)){ const s = stats({...c, gems:[]}); const P = c3ValueParts(s); if(P.B || P.H || P.P) r = ''; } } }
    catch(e){}
    try { if(r && g && g.type === 'damage' && !g.rune && c && c3ValTableOk(c)){ r = ''; (window.VC_OPENED = window.VC_OPENED || {})[c.key] = 'table'; } } catch(e){}   // Tabellen-Karten (Chainweaver/Soulforger/Runebinder) mit flachem Block-/Heilwert im Text, z. B. Steady Weave
    if(r && /damage/i.test(r) && g && g.type === 'damage') r = 'No Damage, Block or Heal on this card';
    return r; }; }
/* Edelsteine ohne Wirkung (Audit 01.12.): Flüche nehmen keine Edelsteine; Lightning wirkt nicht auf Elemental Fusion */
{ const _csN = canSocket; canSocket = function(c, g){
    const r = _csN.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    const d = CARDS[c.key] || {};
    if(d.curse || c.key === 'hex') return 'Curses cannot hold gems';
    if(g.type === 'lightning' && c.key === 'efusion') return 'No Lightning effect on this card';
    if(g.type === 'energy' && d.sanityAll) return 'Corrupted Mind takes all Energy';   // Eldritch Restraint: kostet ALLE Sanity -> Corrupted Mind setzt Energie immer auf 0 (Audit 07.12.)
    return r; }; }
/* Strength-Power-Karten (Anthem, Bottomless Gourd): kein Value-/Status-Edelstein mehr – war zu stark */
GEM_FLEX.dmg.buffs = GEM_FLEX.dmg.buffs.filter(k => k !== 'strength');

/* 17.12.: Value auch auf zweite, eigenständige Werte der Tabellen-Karten (Soulbinder/Soulforger/Chainweaver), z. B. Soul Lash "lowest HP gains {1} Block".
   Erkennung über die Textvorlage: "{i} damage/Block/HP" oder "Heal {i}". Nicht: Boni ("{i} more", "per", "for each", %), Kosten ("Lose {i} HP"), Schwellen ("at least {i}").
   skip = Slots, die schon als Kartenwert (dmg/block/heal) laufen und daher über stats erhöht werden. */
function c3ValGemV(c){ let v = 0; if(c && c.gems) for(const g of c.gems) if(g && !g.rune && g.type === 'damage') v += g.tier * (g.fleeting ? FLEET_MULT : 1); return v; }
function c3ValSlotAdd(r, c, vi, skip){
  const v = c3ValGemV(c), add = r.slots.map(() => 0); if(!v) return add;
  for(const l of r.lines){ const t = Array.isArray(l) ? l[vi | 0] : l; if(!t) continue;
    t.replace(/\{(\d+)\}/g, (m, i, at) => { i = +i; if(skip && skip[i] != null) return m;
      const bef = t.slice(Math.max(0, at - 14), at), aft = t.slice(at + m.length, at + m.length + 22);
      const ok = /^\s*(damage|Block|HP)\b/.test(aft) || /(Heal|heals?)\s*$/.test(bef);
      const no = /^(%|\s*(more|per|for|times|hits?|Max)\b)/.test(aft) || /^\s*(damage|Block|HP)\s+(per|for every|for each)\b/.test(aft) || /(Lose|lose|least|below|above|max|up to|every)\s*$/.test(bef);
      if(ok && !no) add[i] = v; return m; }); }
  return add; }
function c3ValSlots(r, vi, c, skip){ const a = c3ValSlotAdd(r, c, vi, skip); return r.slots.map((x, i) => x[vi | 0] + a[i]); }
/* aktuelle Karte waehrend cardDesc (fuer Kartentexte ohne Kartenzugriff, z. B. Evergreen Ballad) */
{ const _cdC = cardDesc; cardDesc = function(c){ const o = window.__c3DescCur; window.__c3DescCur = c; try { return _cdC.apply(this, arguments); } finally { window.__c3DescCur = o; } }; }
