/* ---------- Hunter's Mark (Deadeye, markgem): Text, Einschraenkung, Mark auf alle Gegner (11.12.) ----------
   Wirkt auf Angriffe und Skills mit Gegnerbezug: Einzelziel (x2 bei Einzeltreffer/Einzelziel), ALL-Enemy-Skills (Grundwert auf jeden Gegner, z. B. No Man's Land),
   Fallen (Bell Wire, Spring Snare, Bear Trap legen die Mark beim Auslegen), Detonate-Karten (nach der Detonation).
   Neu: Snare Field (Mark beim Auslegen auf ALLE Gegner) und Spotter's Call (Mark auf jeden Gegner, der den Helden angreifen will, wie sc). */
const HM_ALL = new Set(['de_snarefield']), HM_SC = new Set(['de_spottercall']);
const hmN = c => (c.gems || []).filter(g => g && !g.rune && g.type === 'markgem').reduce((a, g) => a + 5 * (g.tier - 1) * (g.fleeting ? FLEET_MULT : 1), 0);
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    if(r && c && g && !g.rune && g.type === 'markgem' && (HM_ALL.has(c.key) || HM_SC.has(c.key)) && /^No .*enemy target on this card$/.test(r)) return '';
    return r; }; }
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.gems && c.gems.length && (HM_ALL.has(c.key) || HM_SC.has(c.key))){
      const n = hmN(c);
      if(n){ const s0 = _st.call(this, {...c, gems:c.gems.filter(g => g.type !== 'markgem')}); s.mark = s0.mark;   // kein Einzelziel-Mark (Karte hat keins)
        if(HM_ALL.has(c.key)) s.markAll = (s.markAll || 0) + n; else s.ax = {...(s.ax || {}), sc:((s.ax && s.ax.sc) || 0) + n}; } } } catch(e){}
    return s; }; }
/* Text: "to each target"; Einschraenkung: Attacks and Skills that target enemies */
const hmFx = s => typeof s === 'string' ? s.replace(/(Apply \+\d+ Mark)(?! to each target)/, '$1 to each target') : s;
GEM_TYPES.markgem.fx = (_f => t => hmFx(_f(t)))(GEM_TYPES.markgem.fx);
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return g && !g.rune && g.type === 'markgem' ? hmFx(r) : r; }; }
{ const _gt = gemTileHTML; gemTileHTML = function(g){ const r = _gt.apply(this, arguments);
    return g && !g.rune && g.type === 'markgem' ? r.replace('Attacks and Skills that hit enemies', 'Attacks and Skills that target enemies') : r; }; }
{ const _gi = ggItem; ggItem = function(t){ const r = _gi.apply(this, arguments);
    return t === 'markgem' && typeof r === 'string' ? r.replace('Attacks and single-target Skills', 'Attacks and Skills that target enemies') : r; }; }
