/* ===== Plunder-Edelstein (Thief, 09.12.): jetzt Legendary und Prismatic =====
   Legendary (unveraendert): Kill -> 1 zufaelliger Edelstein ins Inventar des Helden (axGemFor, normale Drop-Chancen).
   Prismatic: Kill -> 2 zufaellige Edelsteine (s.lootGem = 2, Text "create 2 random gems"; case in specgems.py). Zufall ueber rng() im echten Ablauf (nicht in der Vorschau).
   Prismatic-Deckeffekt: Edelstein-Funde (rollGem: Kampfbelohnung, Plunder, Lagerfeuer-Lantern usw.) fuer den Helden mit der Karte im Deck bekommen
   +2 Prozentpunkte pro Kopie (max. 3 Kopien, also +6) Wahrscheinlichkeit auf eine hoehere Seltenheit: der Anteil wird von der niedrigsten moeglichen Stufe
   auf die hoeheren Stufen verteilt (im Verhaeltnis ihrer Chancen). Gleiche Anzahl rng()-Aufrufe wie vorher, nur andere Gewichte -> koop-deterministisch.
   Kopien zaehlen aus dem Stammdeck (pdCopies), nicht aus dem Kampfstatus, weil Belohnungen nach dem Kampf gewuerfelt werden. */
{ const T = GEM_TYPES.lootgem; if(T){ T.prism = true; T.fx = t => t >= 6 ? 'Kill: create 2 random gems' : 'Kill: create a random gem'; } }
try { if(PRISM_TYPES.indexOf('lootgem') < 0) PRISM_TYPES.push('lootgem'); } catch(e){}
try { if(typeof PUNCH_DEAD_GEMS !== 'undefined') PUNCH_DEAD_GEMS.lootgem = 'Never played: Plunder does nothing'; } catch(e){}
const PLUNDER_PP = 2;   // Prozentpunkte pro Kopie
gm3Pd('lootgem', 'Plunder', n => `Gems you find have a ${PLUNDER_PP * n}% better chance to be of a higher rarity`);
let PLUNDER_CTX = 0;   // Prozentpunkte waehrend eines rollGem-Aufrufs
function plunderShift(w, pp){   // w: Gewichte je Stufe; verschiebt pp % der Gesamtmasse von der niedrigsten Stufe mit Chance auf die hoeheren
  const tot = w.reduce((a, b) => a + b, 0), i0 = w.findIndex(v => v > 0);
  if(!(pp > 0) || i0 < 0 || i0 >= w.length - 1) return w;
  const up = w.slice(i0 + 1).reduce((a, b) => a + b, 0); if(!(up > 0)) return w;
  const mv = Math.min(w[i0], tot * pp / 100), o = w.slice(); o[i0] -= mv;
  for(let i = i0 + 1; i < w.length; i++) o[i] += mv * w[i] / up;
  return o;
}
{ const _rg = rollGem; rollGem = function(kind, h){
    const prev = PLUNDER_CTX; PLUNDER_CTX = 0;
    try { const n = h && h.deck ? pdCopies(h, 'lootgem') : 0; if(n) PLUNDER_CTX = PLUNDER_PP * n; } catch(e){}
    try { return _rg.apply(this, arguments); } finally { PLUNDER_CTX = prev; } }; }
/* Gewichte der Wurf-Tabelle fuer die Dauer des Wurfs ersetzen (danach sofort zurueck), die Wurflogik bleibt die vorhandene */
{ const _dr = dropRarity; dropRarity = function(kind){
    if(!PLUNDER_CTX) return _dr.apply(this, arguments);
    const rows = DROP[kind], i = Math.min(rows.length - 1, S.biomeIdx || 0), old = rows[i];
    rows[i] = plunderShift(old, PLUNDER_CTX);
    try { return _dr.apply(this, arguments); } finally { rows[i] = old; } }; }
{ const _rr = rollRarity; rollRarity = function(elite){      // Arena-Belohnung wuerfelt ueber rollRarity(true) (ELITE_CHANCE)
    if(!PLUNDER_CTX || !elite) return _rr.apply(this, arguments);
    const old = {...ELITE_CHANCE}, w = plunderShift(RARITY_ORDER.map(r => ELITE_CHANCE[r]), PLUNDER_CTX);
    RARITY_ORDER.forEach((r, i) => { ELITE_CHANCE[r] = w[i]; });
    try { return _rr.apply(this, arguments); } finally { Object.assign(ELITE_CHANCE, old); } }; }
