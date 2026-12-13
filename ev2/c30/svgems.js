/* ===== Summon-Karten: Edelsteine wirken wie auf einer Einzelziel-Angriffskarte (13.12.) =====
   Vorher: Damage-Gem nur einfach (+t), Lightning einfach, Burn/Poison/Ice nur als Text (Carry wurde nie vom Diener zugefügt).
   Jetzt: (1) Damage-Gem auf Diener-Werten (atk/blk/blkO) doppelt, Lightning-Bonus doppelt (Poison/Burn/Ice kommen schon doppelt aus stats).
   (2) Die Gem-Wirkung (stats.carry) wird beim Beschwören am Diener gespeichert (sv.cr, je Diener eigener Wert) und bei jedem Treffer des Dieners zugefügt (svHit -> S._c3cc -> c3CarryHit).
   (2b) Mehrfachtreffer-Diener (Sleeper) bekommen KEINE Verdopplung; Leviathan/Exploder doppelt wie normale Flaechenkarten (Nutzer 13.12. abends): Damage/Value, Lightning, Poison/Burn/Ice wirken einfach (Nutzerentscheidung 13.12.). Healer/Guardian: Value-Gem doppelt (Heilung/Block), Block-Gem einfach.
   (3) Text auf Karte und im Diener-Tooltip. Schwellen bleiben unberührt, Foil steckt schon in den Werten. */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && s && s.summon && SERVANTS[s.summon] && (c.gems || []).length && !s._svg){
      s._svg = 1;
      const area = (SERVANTS[s.summon].hits || 1) > 1;   // nur Mehrfachtreffer (Sleeper, 2 Treffer): Gems einfach; Leviathan/Exploder wie normale Flaechenkarten doppelt (Nutzer 13.12. abends)
      if(!area && (c.gems || []).some(g => g && g.type === 'damage' && !g.rune)){
        const s0 = _st.call(this, {...c, gems:c.gems.filter(g => !(g && g.type === 'damage' && !g.rune))}), P = typeof PW !== 'undefined' ? PW[c.key] : null;
        if(s.ax && s0.ax) for(const k in s.ax) if(k.startsWith('pw_sv_')){ const dl = (s.ax[k] || 0) - (s0.ax[k] || 0); if(dl > 0) s.ax[k] += dl; }
        if(P && P.summon && s.ax){ const pv = {}; for(const id in P.vals) pv[id] = s.ax[pwName(P.key, id)] || 0; s.summonPv = pv; }
      }
      if(area){
        if(s.carry && s.gemX2 && s._gemDD){ const r = {...s.carry}; for(const p in s._gemDD){ const k = p === 'kx.bleed' ? 'bleed' : p; if(r[k]) r[k] = Math.max(0, r[k] - s._gemDD[p]); }
          s.carry = Object.values(r).some(v => v > 0) ? r : null; }
      } else if(s.carry && s.carry.light) s.carry = {...s.carry, light:s.carry.light * 2};
    } } catch(e){ console.error(e); }
    return s; }; }
let SVGEM_CR = null;
{ const _ss = summonServant; summonServant = function(h, key){
    const n = _ss.apply(this, arguments);
    try { if(SVGEM_CR && n && SVGEM_CR.key === key && n.atk > 0) n.cr = {...SVGEM_CR.p}; } catch(e){}
    return n; }; }
{ const _pc = playCard; playCard = async function(h, i){
    const c = h && h.hand && h.hand[i], prev = SVGEM_CR; SVGEM_CR = null;
    try { const d = c && CARDS[c.key]; if(d && d.summon){ const s = stats(c); if(s.carry) SVGEM_CR = {key:d.summon, p:{...s.carry}}; } } catch(e){}
    try { return await _pc.apply(this, arguments); } finally { SVGEM_CR = prev; } }; }
{ const _sh = svHit; svHit = function(h, sv, e, dmg){
    if(!(sv && sv.cr) || PREVIEW) return _sh.apply(this, arguments);
    const pv = S._c3cc; S._c3cc = c3CrAdd(c3CrAdd(null, pv), sv.cr);
    try { return _sh.apply(this, arguments); } finally { S._c3cc = pv; } }; }
{ const _sx = svText; svText = function(key, up, sv){
    let t = _sx.apply(this, arguments);
    try { if(sv && sv.cr){ const L = C3_CARRY_TXT(sv.cr); if(sv.cr.light) L.push(`+0–${sv.cr.light} damage`); if(L.length) t += ` Applies ${L.join(', ')} per hit.`; } } catch(e){}
    return t; }; }
{ const _cl = c3CarryLine; c3CarryLine = function(s){
    const r = _cl.apply(this, arguments);
    return s && s.summon && typeof r === 'string' ? r.replace(/^Attacks it boosts also apply /, 'Its attacks also apply ').replace(/^Attacks it boosts also deal /, 'Its attacks also deal ') : r; }; }
