/* ---------- Zielbedingungen auf Karten gelten dem gewählten Ziel (01.12.) ----------
   Grau/grün der "If the target …"-Zeilen: beim Ziehen über einen Gegner (oder Helden) zählt genau dieser, auf der Hand ohne Ziel nur,
   wenn es nur ein mögliches Ziel gibt (ein Gegner übrig, Front/Back Attack); sonst grau. Karten ohne Zielwahl (Area, Random) prüfen wie bisher alle Gegner.
   Umsetzung: cardDesc läuft synchron kurz mit eingeschränkter Gegnerliste (S.enemies), damit auch alle alive().some(…)-Bedingungen im Text das Ziel meinen. */
let CND_REAL = null;
const cndDragTgt = () => (typeof DRAG !== 'undefined' && DRAG.active && DRAG.over) ? DRAG.over : null;
function cndRestrict(c){
  const s = stats(c), A = alive(); if(!A.length) return null;
  if(s.atkType === 'back') return [backPrimary(A)];   // 13.12.: Taunt lenkt Back Attacks um
  if(s.atkType === 'front') return A.slice(0, 1);
  if(!needsTarget(s)) return null;
  const t = cndDragTgt(); if(t && !t.hero && A.includes(t)) return [t];
  return A.length === 1 ? A : [];
}
{ const _cd = cardDesc; cardDesc = function(c){
    let R = null;
    try { const hh = heroOfCard(c); if(c && hh && !PREVIEW && inCombat() && (hh.hand || []).some(x => x.id === c.id)) R = cndRestrict(c); } catch(e){}
    if(!R) return _cd.apply(this, arguments);
    const old = S.enemies; CND_REAL = alive().length;
    const rest = old.filter(e => R.includes(e) || e.dead);
    S.enemies = rest.length ? rest : [{dead:true, hp:0, maxHp:1, status:{}, block:0}];
    try { return _cd.apply(this, arguments); } finally { S.enemies = old; CND_REAL = null; } }; }
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'lone' && CND_REAL != null) return CND_REAL === 1;
    if(key === 'lowHero' || key === 'fullHero'){
      const x = CND_CTX;
      if(x && x.live && x.c && !needsTarget(x.s) && heroTargetable(CARDS[x.c.key]) && living().length + (allyGolem() ? 1 : 0) > 1){   // Heldenziel: nur der gewählte Held
        const t = cndDragTgt(); if(!t || !t.hero && t !== allyGolem()) return false;
        return key === 'lowHero' ? t.hp < t.maxHp / 2 : t.hp >= t.maxHp; } }
    return _co.apply(this, arguments); }; }
{ const _dh = dragHighlight; dragHighlight = function(u){
    const ch = DRAG.over !== u; _dh.apply(this, arguments);
    if(!ch || !DRAG.ghost) return;
    try { const h = activeHero(), c = h && h.hand.find(x => x.id === DRAG.cardId); if(!c) return;
      const g = makeCard(c), o = DRAG.ghost; g.className = o.className; g.style.cssText = o.style.cssText;
      o.replaceWith(g); DRAG.ghost = g; } catch(e){} }; }
