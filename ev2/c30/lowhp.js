/* Zielmodus "Lowest HP" (20.12.): Karten mit ax.lowHp treffen immer den lebenden Gegner mit den wenigsten aktuellen HP
   (Block zaehlt nicht). Gleichstand: der erste in der Reihe (S.enemies-Reihenfolge, deterministisch, kein Zufall → Koop-sicher).
   Gilt auch gegen Zufallsumlenkung (Drunk-Master-Passiv): swPick liefert das Ziel fuer die vorab gewuerfelten Trefferziele.
   Aktuell: Bottle Smash. */
const lowHpCard = c => { try { const d = c && CARDS[c.key]; return !!(d && d.ax && d.ax.lowHp); } catch(e){ return false; } };
function lowestHpEnemy(A){ let b = null; for(const e of (A || [])){ if(!e || e.dead) continue; if(!b || e.hp < b.hp) b = e; } return b; }
{ const _sp = swPick; swPick = function(c, A){ if(lowHpCard(c)){ const t = lowestHpEnemy(A); if(t) return t; } return _sp.apply(this, arguments); }; }
/* Text: "Deal 8 damage." wird zu "Deal 8 damage to the enemy with the lowest HP." */
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments);
    try { if(lowHpCard(c) && !/lowest HP/.test(out)) out = out.replace(/(Deal (?:<b[^>]*>[^<]*<\/b>|\d+) damage)(?=[ .<])/, '$1 to the enemy with the lowest HP'); } catch(x){}
    return out; }; }
