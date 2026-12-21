/* ===== Gem-Audit 21.12.: Sockel-Sperren fuer Gems ohne Wirkung (tests/gem_audit_t.py, docs/entwuerfe/gem_audit.md) ===== */
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r || !c || !g || g.rune) return r;
      /* Lull wirkt auf getroffene Gegner (Ziel, Nachbarn oder ALLE): Karten ohne Gegnerbezug (Heilen/Ziehen/Block) sperren */
      if(g.type === 'lullgem'){ const s = stats({...c, gems:[]}); if(!needsTarget(s) && !s.aoe && !s.dreamAll) return 'Needs an enemy target'; }
      /* Fold senkt die Kosten: auf 0-Kosten-Karten ohne Wirkung */
      if(g.type === 'foldgem'){ const s = stats({...c, gems:[]}); if(typeof s.cost === 'number' && s.cost <= 0) return 'Already costs 0'; }
    } catch(e){}
    return r; }; }
/* Radius ohne Wirkung (Messlauf 21.12., 805 Karten, alle Helden-Haende/Energie gemessen): Spezialkarten ohne Schaden-/Heil-/Block-/Buff-Kanal */
try { for(const k of ['massfling', 'ac2_swallow', 'bb_openveins', 'db2_feverbreak', 'db2_plaguebell', 'spreadinfect', 'chokeslam', 'de_readfield', 'de_rhythmhunt', 'dropguard', 'knockout', 'ko_focus', 'dw2_awakenedmind', 'prepare', 'sgstepinto']) C3_RADIUS_NONE.add(k); } catch(e){}
