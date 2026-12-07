/* 08.12. (Nutzer): Grove-Gem (Druide) um 25 % verstaerkt: Heilung an ALLE Helden = (Stufe − 1) × 1,25, gerundet
   (Stufe 3: 2 → 3, Stufe 4: 3 → 4, Stufe 5: 4 → 5). Deck-Effekt (Prismatic) ebenfalls ×1,25. */
const GROVE_MUL = 1.25, groveVal = (t, f = 1) => Math.max(1, Math.round((t - 1) * GROVE_MUL)) * f;
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && c.gems && s && s.healAll != null) for(const g of c.gems){ if(g.type !== 'naturegem') continue; const f = g.fleeting ? FLEET_MULT : 1; s.healAll += groveVal(g.tier, f) - (g.tier - 1) * f; } } catch(e){}
    return s; }; }
try { GEM_TYPES.naturegem.fx = t => `Heal ALL heroes ${groveVal(t)} HP`; } catch(e){}
try { if(typeof PD !== 'undefined' && PD.naturegem){ const P = PD.naturegem, t0 = P.t, r0 = P.run; P.t = n => t0(Math.max(1, Math.round(n * GROVE_MUL))); P.run = (h, n) => r0(h, Math.max(1, Math.round(n * GROVE_MUL))); } } catch(e){}
