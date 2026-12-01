/* ===== Collector-Edelstein (01.12.): nur in Karten, die Deserves a Beating einlösen (consumeOwed im aktuellen Zustand) =====
   Ohne Einlösung hätte der Edelstein keine Wirkung. Gilt auch für die Prismatic-Fassung (gleicher Typ). */
function collectCashIn(c){ try { return !!(c && stats(c).consumeOwed); } catch(e){ return false; } }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'collectgem') return r;
    return collectCashIn(c) ? '' : 'Cash-in cards only'; }; }
/* Altbestand / Karte hat Einlösung verloren: Collector zurück in den Beutel */
function collectSweep(){
  try { for(const id of Object.keys(S.heroes || {})){ const h = S.heroes[id]; if(!h || !h.deck) continue;
    for(const c of h.deck){ if(!c.gems || !c.gems.some(g => g.type === 'collectgem' && !g.rune) || collectCashIn(c)) continue;
      h.gems = h.gems || []; c.gems = c.gems.filter(g => { if(g.type !== 'collectgem' || g.rune) return true; h.gems.push(g); return false; }); } } } catch(e){}
}
{ const _sf = startFight; startFight = async function(){ collectSweep(); return _sf.apply(this, arguments); }; }
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return g && !g.rune && g.type === 'collectgem' && typeof r === 'string' ? r + ' (cash-in cards only)' : r; }; }
