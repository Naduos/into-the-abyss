/* === 07.12.: DoT-Skalierung der Gegner nach Biom (Nutzerentscheidung) ===
   Poison/Burn/Bleed, die GEGNER auf Helden legen: +1 Stapel pro Biomstufe (Biom 1 +0, Biom 2 +1, Biom 3 +2, Biom 4 +3).
   Intents: Bonus direkt beim Bestimmen des Intents (Anzeige zeigt die erhoehte Zahl); Direktpfade (Death Bloom, hpHit, Serpent, Meltdown) rufen enemyDotBonus().
   Nicht: Scorching Sun (Affix, Khepri Sun-Burn it.sun), Selbst-DoTs, DoTs der Helden auf Gegner. Deterministisch (nur S.biomeIdx). */
function enemyDotBonus(){ try { return Math.max(0, Math.min(3, (S && S.biomeIdx) || 0)); } catch(x){ return 0; } }
{ const _ri = rollIntent; rollIntent = function(e){ const r = _ri.apply(this, arguments);
    try { const it = e && e.intent, b = enemyDotBonus();
      if(it && b > 0 && !it._dotb && !e.hero){
        let ch = false; const o = {...it};
        for(const k of ['poison', 'burn', 'bleed', 'pbleed', 'ppoison']){ if(!(o[k] > 0)) continue; if(k === 'burn' && o.sun) continue; o[k] += b; ch = true; }
        if(ch){ o._dotb = 1; e.intent = o; if(!PREVIEW) updateUnit(e); } } } catch(x){}
    return r; }; }
