/* ===== Spirit-Edelstein ab Epic bis Prismatic (09.12., Druide) =====
   Epic: 1 aktuelle Spirit-Karte (wie bisher), Legendary 2, Prismatic 3. Fleeting verdoppelt (FLEET_MULT) wie bei allen Steinen.
   Spirit Communion verdoppelt die erzeugten Karten schon in m2GenSpirit (Anzahl wird dort gerechnet), hier nichts extra.
   Prismatic-Deckeffekt: In Runde 1 jedes Kampfes pro Kopie im Deck (max. 3, Regel 13b, stapelt) eine zusaetzliche Spirit-Karte. Status pdspiritgem (Anzahl Kopien). */
const gmSpN = t => Math.max(1, t - 3);
Object.assign(GEM_TYPES.spiritgem, {prism:true, fx:t => t <= 4 ? 'Gain your current Spirit Card' : `Gain ${gmSpN(t)} copies of your current Spirit Card`});
delete GEM_TYPES.spiritgem.maxTier;
{ const _kg = krGem; krGem = function(s, type, t, f){
    if(type === 'spiritgem'){ s.ax = {...(s.ax || {}), gemSpirit:((s.ax || {}).gemSpirit || 0) + gmSpN(t) * (f || 1)}; return true; }
    return _kg.apply(this, arguments); }; }
gm3Pd('spiritgem', 'Spirit', n => n === 1 ? 'On turn 1 of each fight, gain a second Spirit Card' : `On turn 1 of each fight, gain ${n} extra Spirit Cards`);
gmPdIc('spiritgem');
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && !h.dead && !PREVIEW && S.round === 1 && h.m2 && h.m2.spirit){
        const n = pdN(h, 'spiritgem'); if(n) m2GenSpirit(h, n); } } catch(e){ console.error(e); }
    return r; }; }
try { PUNCH_DEAD_GEMS.spiritgem = PUNCH_DEAD_GEMS.spiritgem || 'Never played: no Spirit Card gained'; } catch(e){}
try { KW_SCAN = null; } catch(e){}
