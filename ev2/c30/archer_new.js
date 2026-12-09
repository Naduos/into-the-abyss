/* ===== Deadeye 09.12.: Fire Discipline (Rare Skill) + Ballista Shot (Legendary Attack, ex Held Breath) ===== */
/* Fire Discipline: Momentum auf 0, ALLE Helden bekommen Cover/Safeguard pro Momentum (+ flache Watchful-Cover, auch bei Momentum 0) */
C3H.firedisc = {pre:(h, c, s, d, t, r, K) => { K.fdM = h.status.momentum || 0; h.status.momentum = 0; if(!PREVIEW) updateUnit(h); },
  post:async (h, c, s, d, K) => { const M = K.fdM || 0, x = s.ax, cv = x.fdCov * M + (x.fdFlat || 0), sg = (x.fdSg || 0) * M;
    for(const u of living()){ if(cv > 0) deGive(h, u, cv); if(sg > 0) deGiveSg(u, sg); } }};
/* Ballista Shot: Momentum immer weg, Crit statt x2 jetzt x(2+Momentum): Faktor (2+M)/2 vor dem Crit-x2 aus playCard (wie Headshot hsTriple) */
C3H.ballista = {pre:(h, c, s, d, t, r, K) => { K.hbM = h.status.momentum || 0; h.status.momentum = 0; if(!PREVIEW) updateUnit(h); }};
{ const _hit = krHit; krHit = function(h, s, t, K, amount){
    const a = _hit.apply(this, arguments);
    try { if(s.ax && s.ax.c3 === 'ballista' && s.crit && K.hbM > 0 && deCritOk(h, t, K)) { const m = K.hbM; K.hbM = 0; return Math.round(a * (2 + m) / 2); } } catch(e){}   // nur der erste Treffer (Thousand Cuts: Wiederholungen ohne Momentum)
    return a; }; }
/* Edelsteine: Ballista Shot trifft ein Ziel (kein Radius); Fire Discipline hat keinen Gegnertreffer */
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    if(c.key === 'de_ballista' && g.type === 'radius') return 'Momentum shot hits one target only';
    if(c.key === 'de_firedisc' && ['poison', 'burn', 'ice', 'lightning', 'markgem', 'snipergem', 'vampire', 'radius'].includes(g.type)) return 'No enemy hit on this card';
    return r; }; }
/* Kartenbilder */
{ const A = (typeof DE_NEW_ARTS !== 'undefined') ? DE_NEW_ARTS : {};
  for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; } }
