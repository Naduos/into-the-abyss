/* ===== Bolster/Equilibrium auch auf Strength auf Karten (17.12., Nutzer: z. B. Call of the Clans und alle anderen) =====
   Call of the Clans (kx.wcStr/wcStr50), Harmonic Lattice (ax.rfHarm = Strength je 4 Momentum), Undefeated (Buff-Stufe = Strength;
   Block bleibt beim Kartenwert, Bolster erhoeht nie Block). */
GM4_B.kx.push('wcStr', 'wcStr50'); GM4_B.ax.push('rfHarm'); GMV_C = null;
/* Undefeated: Block getrennt von der Strength-Stufe merken */
const undefBlk0 = c => { try { const s = stats({...c, gems:(c.gems || []).filter(g => !g || g.rune || !GM4_NAMES[g.type])}); return 8 + ((s.buff && s.buff.n || 3) - 3) * 4; } catch(e){ return 8; } };
{ const _kp = krPost; krPost = async function(h, c){
    try { if(h && c && c.key === 'c3_undefeated' && !PREVIEW) h.c3undefB = (h.c3undefB || 0) + undefBlk0(c); } catch(e){}
    return _kp.apply(this, arguments); }; }
{ const _fs = krFightStart; krFightStart = function(h){ if(h) delete h.c3undefB; return _fs.apply(this, arguments); }; }
const undefBlk = (h, n) => h && h.c3undefB ? h.c3undefB : 8 + (n - 3) * 4;
STATUS.c3undef.tip = (n, u) => `Undefeated (buff): Victory – gain ${n} Strength and ${undefBlk(u, n)} Block.`;
/* 17.12.: Status-Gem (Burn/Poison/Ice …) auf Karten, die denselben Status schon an ALLE Gegner geben: erhoeht die „to ALL enemies“-Zahl statt eine eigene Zeile */
const GEM_ALL_PAIRS = [['burn', 'burnAll'], ['poison', 'poisonAll'], ['ice', 'iceAll'], ['mark', 'markAll'], ['dream', 'dreamAll'], ['weak', 'weakAll'], ['vuln', 'vulnAll']];
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && s && (c.gems || []).length && GEM_ALL_PAIRS.some(([a, b]) => s[a] > 0 && s[b] > 0)){
      const s0 = _st.call(this, {...c, gems:[]});
      for(const [a, b] of GEM_ALL_PAIRS) if(s[a] > 0 && s[b] > 0 && !(s0[a] > 0) && s0[b] > 0){ s[b] += s[a]; s[a] = 0; } } } catch(e){}
    return s; }; }
