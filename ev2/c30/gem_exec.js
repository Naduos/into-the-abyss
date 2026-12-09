/* ===== Execution-Edelstein (Nightblade, 09.12.) =====
   Epic: die Karte bekommt Assassinate (bisherige Wirkung, unveraendert: s.crit, bei Nightblade-Karten wird daraus s.assn).
   Legendary: Assassinate + 10 % Schaden. Prismatic: Assassinate + 20 % Schaden. Nur Angriffe.
   Hat die Karte schon Assassinate: kein doppeltes Keyword (Flag), Schadensbonus greift trotzdem; Epic waere dort wirkungslos (Regel 13) und wird abgelehnt.
   Prismatic-Deckeffekt: Assassinate-Karten des Helden verursachen +10 % Schaden pro Kopie (max. 3, prismdeck.js-Muster ueber gm3Pd).
   Prozente aller Quellen addieren sich und runden je Wert einmal, mindestens +1 (gm3Up, wie Opener/Blood Pact). Vorschau = echter Schaden, da Wirkung in stats(). */
const gmExV = t => t >= 6 ? 20 : t >= 5 ? 10 : 0;
{ const T = GEM_TYPES.critgem; if(T){ T.minTier = 4; delete T.maxTier; delete T.noCrit; T.prism = true;
  T.fx = t => t >= 5 ? `Card gains Assassinate, +${gmExV(t)}% damage` : 'Card gains Assassinate'; } }
try { if(PRISM_TYPES.indexOf('critgem') < 0) PRISM_TYPES.push('critgem'); } catch(e){}
try { if(typeof PUNCH_DEAD_GEMS !== 'undefined') PUNCH_DEAD_GEMS.critgem = 'Never played: Execution does nothing'; } catch(e){}
gm3Pd('critgem', 'Execution', n => `Your Assassinate cards deal ${10 * n}% more damage`);

/* Epic auf einer Karte, die schon Assassinate hat (Karte, Upgrade, Shadow- oder anderer Execution-Edelstein): kein Effekt -> nicht einsetzbar */
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r || !c || !g || g.rune || g.type !== 'critgem' || (g.tier || 0) >= 5) return r;
      const d = CARDS[c.key]; if(!d) return r;
      if(d.crit || d.assn || (c.upgraded && d.up && (d.up.crit || d.up.assn)) || (c.gems || []).some(x => x && !x.rune && (x.type === 'shadowgem' || x.type === 'critgem') && x !== g)) return 'Already has Assassinate';
    } catch(e){ console.error(e); }
    return r; }; }

/* Schaden-Bonus in stats(): Karten-Edelsteine + Deckeffekt (nur wenn die Karte Assassinate hat) */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && s && !c.rune){
      let pct = gm3Gems(c, 'critgem').reduce((t, g) => t + gmExV(g.tier || 0), 0);
      if(s.assn && gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdcritgem)){
        const n = gm3Deck(gm3Hero(c), 'critgem'); if(n) pct += 10 * n; }
      if(pct > 0) gm3Map(s, ['dmg'], v => gm3Up(v, pct));
    } } catch(e){ console.error(e); }
    return s; }; }
try { KW_SCAN = null; } catch(e){}
