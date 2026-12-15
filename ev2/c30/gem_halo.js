/* ===== Halo-Edelstein (Celestial Mage, 09.12.): jetzt Epic / Legendary / Prismatic =====
   Wirkung (unveraendert im Aufbau): ausserhalb von Wrath heilt die Karte zusaetzlich, im Wrath verursacht sie stattdessen Schaden (Regel 10a).
   Stufen:  Epic 4 Heilung / 8 Schaden,  Legendary 6 / 12,  Prismatic 8 / 16 (Fleeting wie immer ×2).
   Umsetzung: die Grundlogik (m2Post, Kartentext) rechnet 4 * gemHalo bzw. 8 * gemHalo; gemHalo ist der Faktor. Epic = 1 (Grundfall in applySpecGem),
   Legendary 1.5, Prismatic 2 -> hier nur der Zuschlag auf den Faktor (kein zweiter Wirkpfad).
   Prismatic-Deckeffekt: Heilung (Heal, Heal ALL, Heal over Time) ist 10 % staerker pro Kopie (max. 3, also +30 %), im Wrath die daraus entstehende Schadenswirkung.
   Umsetzung ueber stats(): vor der Wrath-Umwandlung (m2StatsHook) werden die Heilwerte der Karte erhoeht, die Umwandlung in Schaden erledigt die vorhandene Logik. */
const HALO_F = {4:1, 5:1.5, 6:2};
{ const T = GEM_TYPES.halogem; if(T){ T.minTier = 4; delete T.maxTier; T.prism = true;
  T.fx = t => `Outside Wrath: heal ${4 * (HALO_F[t] || 1)} – in Wrath: ${8 * (HALO_F[t] || 1)} damage`; } }
try { if(PRISM_TYPES.indexOf('halogem') < 0) PRISM_TYPES.push('halogem'); } catch(e){}
{ const _a = applySpecGem; applySpecGem = function(s, type, t, f){
    const r = _a.apply(this, arguments);
    if(type === 'halogem' && HALO_F[t] > 1 && s.ax && s.ax.gemHalo) s.ax = {...s.ax, gemHalo:s.ax.gemHalo + (HALO_F[t] - 1) * f};
    return r; }; }

gm3Pd('halogem', 'Halo', n => `Your healing is ${10 * n}% stronger, in Wrath the damage it turns into too`);
gmPdIc('halogem');
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){
    try { if(c && s && !c.rune && !c._gmRef && gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdhalogem)){
      const n = gm3Deck(gm3Hero(c), 'halogem'); if(n) gm3Map(s, ['heal', 'hot'], v => gm3Up(v, 10 * n)); }
    } catch(e){ console.error(e); }
    return _sh.apply(this, arguments); }; }
