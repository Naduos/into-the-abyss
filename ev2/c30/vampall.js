/* ===== Vampire-Gem auf allen Karten mit eigenem Schaden (17.12., Nutzer: „darf auf alle Karten, die Schaden machen“) =====
   Powers/Beschwörungen, deren Schaden später kommt (Spirit Wolf, Hour of Awakening, Embrace the Void, Exploder, Awakening,
   Dream Within a Dream, Sore Loser, Hot Dice, Counterhit, Heart of the Abyss): Lebensraub wandert als carry.vamp mit
   und heilt bei jedem Treffer dieses Effekts (max 10 pro Auslösung). Karten, die nur andere Angriffe verstärken, bleiben gesperrt. */
const VAMP_EXTRA = {dw2_dreamwithin:'dwDreamIn', th2_soreloser:'thSore', th2_hotdice:'thHotDice', gcounterhit:'counterhit', heartabyss:'heartabyss'};
C3_CARRY_DIRECT.push('dwDreamIn', 'thSore', 'thHotDice', 'counterhit', 'heartabyss', 'awakening');
const vampOk = c => { const d = c && CARDS[c.key]; return !!(d && (VAMP_EXTRA[c.key] || ((d.summon || (d.buff && C3_CARRY_DIRECT.includes(d.buff.key))) && c3IsCarrier(c)))); };   /* nur Karten mit eigenem Schaden, keine reinen Verstaerker */
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r && g && g.type === 'vampire' && !g.rune && vampOk(c) && /^(Attacks only|No own damage on this card)$/.test(r)) return null; } catch(e){}
    return r; }; }
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && s && !s.carryDirect && (c.gems || []).some(g => g && g.type === 'vampire' && !g.rune) && vampOk(c)){
      const v = c.gems.filter(g => g && g.type === 'vampire' && !g.rune).reduce((a, g) => a + (g.tier - 1) * (g.fleeting ? FLEET_MULT : 1), 0);
      if(v > 0){ s.carry = c3CrAdd(s.carry || null, {vamp:v}); s.leech = 0; s.leechCap = 0; } } } catch(e){}
    return s; }; }
/* The Awakening: Gem-Ladung geht auf The Sleeping One über */
{ const _ca = checkAwaken; checkAwaken = function(h){
    const prev = SVGEM_CR; try { const P = c3CrGet(h, 'awakening'); if(P) SVGEM_CR = {key:'sleeper', p:{...P}}; } catch(e){}
    try { return _ca.apply(this, arguments); } finally { SVGEM_CR = prev; } }; }
