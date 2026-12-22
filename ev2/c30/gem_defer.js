/* ===== Gem-Audit 22.12.: Edelsteine auf Karten, deren Schaden erst spaeter oder woanders faellt =====
   Fehler: c3IsDirect (mech.js) hielt acht Karten fuer "macht beim Ausspielen selbst Schaden" (Texte mit "next damage card", "take +2 damage" ...).
   Die Gems liessen sich einsetzen und standen im Text, wirkten aber nie.
   - Bloodlust, Battle Adaptation: Poison/Burn/Ice/... und Vampire gehen auf die verstaerkte(n) naechste(n) Schadenskarte(n), Damage bei Bloodlust als +X dazu.
   - Barbed Knot: Gems wirken, wenn der Knoten platzt (Kante merkt sich die Ladung: e.cr, chain_core.js).
   - Guardian's Oath, On the Take, Greater Inscription, Soul Retribution: Gems ohne moegliche Wirkung sind gesperrt. */
const GDF_NEXT = {bbloodlust:1, gadapt:2}, GDF_OFF = new Set(['guardianoath', 'sfg_take', 'rb_greaterinscription', 'cw_soulretribution']);
for(const k of [...Object.keys(GDF_NEXT), ...GDF_OFF]) C3_DIRECT_CACHE[k] = false;
{ const _ic = c3IsCarrier; c3IsCarrier = function(c){ return !!c && (c.key in GDF_NEXT || (!GDF_OFF.has(c.key) && _ic.apply(this, arguments))); }; }
{ const _ok = c3CarryOk; c3CarryOk = function(c, g){ if(c && GDF_OFF.has(c.key)) return false; return _ok.apply(this, arguments) || !!(c && g && c.key === 'bbloodlust' && g.type === 'damage'); }; }
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.gems && c.gems.length && !s.carryDirect){ const sum = (t, f) => c.gems.filter(g => g && !g.rune && g.type === t).reduce((a, g) => a + f(g.tier) * (g.fleeting ? FLEET_MULT : 1), 0);
      if(c.key === 'bbloodlust'){ const n = sum('damage', t => t); if(n){ s.dmg = 0; s.kx = {...(s.kx || {}), nextDmg:(s.kx && s.kx.nextDmg || 0) + n}; } }
      const v = c.key in GDF_NEXT ? sum('vampire', t => t - 1) : 0; if(v){ const s0 = _st.call(this, {...c, gems:c.gems.filter(g => g.type !== 'vampire')}); s.leech = s0.leech; s.leechCap = s0.leechCap; s.carry = c3CrAdd(s.carry || null, {vamp:v}); } } } catch(e){}
    return s; }; }
{ const _pc = playCard; playCard = async function(h, i, target){
    let s = null, key = '', n0 = 0, q0 = 0;
    try { const c = h && h.hand && h.hand[i]; if(c && c.key in GDF_NEXT){ s = stats(c); key = c.key; n0 = (h.kxNext || []).length; q0 = (h.c3cr && h.c3cr.next || []).length; } } catch(e){}
    const r = await _pc.apply(this, arguments);
    try { if(s && s.carry && (h.kxNext || []).length > n0){ const R = h.c3cr = h.c3cr || {}; if((R.next || []).length <= q0) (R.next = R.next || []).push({p:s.carry, n:GDF_NEXT[key], kx:true}); } } catch(e){}
    return r; }; }
/* Nachteile einer Karte ("Lose X Max HP permanently") wachsen nie durch Edelsteine (Blood Pact machte aus 6 Max HP 8) */
const GDF_COST = {ko_lastresort:'c3n', ko_round1:'c3l'};
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { const f = c && GDF_COST[c.key]; if(f && c.gems && c.gems.length && s.ax && s.ax[f] > 0){ const s0 = _st.call(this, {...c, gems:c.gems.filter(g => g && g.type === 'foilgem')}); if(s0.ax && s.ax[f] > s0.ax[f]) s.ax = {...s.ax, [f]:s0.ax[f]}; } } catch(e){}
    return s; }; }
/* Everyone Has a Price setzt nur den naechsten Zug aus (kein Debuff): Radius waere wirkungslos */
try { C3_RADIUS_NONE.add('sfg_price'); } catch(e){}
