/* ===== Rift Architect: Runentabelle (ersetzt die alten Runen an ihrer Stelle im Quelltext, siehe ev2/rift.py) ===== */
const RUNE_TYPES = {
  rn_wide:   {name:'Rune of Breadth',   rarity:'uncommon', fx:'Single target becomes ALL: attacks hit ALL enemies, Block, healing and Portal reach ALL heroes. 60% strength.'},
  rn_focus:  {name:'Rune of Focus',     rarity:'common',   fx:'ALL becomes a single target: Area and ALL effects hit one chosen target at 175% strength.'},
  rn_shelter:{name:'Rune of Shelter',   rarity:'common',   fx:'Damage becomes Block: all of the card\'s damage is given as Block to a chosen hero.'},
  rn_mend:   {name:'Rune of Mending',   rarity:'uncommon', fx:'Block becomes healing: the card\'s Block is healed at two thirds instead.'},
  rn_relay:  {name:'Rune of Passage',   rarity:'rare',     fx:'The card gains Relay.'},
  rn_still:  {name:'Rune of Stillness', rarity:'common',   fx:'The card gains Retain and costs 1 less for every turn it stays in your hand.'},
  rn_twin:   {name:'Rune of Twinning',  rarity:'epic',     fx:'The card costs 1 more and is played twice.'},
  rn_impact: {name:'Rune of Impact',    rarity:'rare',     fx:'Spend all Momentum: +2 damage per Momentum.'},
  rn_hinder: {name:'Rune of Hindrance', rarity:'uncommon', fx:'Spend all Momentum: 1 Weak and 1 Vulnerable per 3 Momentum.'},
  rn_valor:  {name:'Rune of Valor',     rarity:'rare',     fx:'Spend all Momentum: ALL heroes gain 1 Might per 3 Momentum.'},
};
for(const k in RUNE_TYPES) RUNE_TYPES[k].key = k;
const RUNE_ORDER = Object.keys(RUNE_TYPES);
const RUNE_WEIGHT = {common:45, uncommon:30, rare:20, epic:5};
/* alte Runen aus Spielstaenden/Ranglisten: auf eine Common-Rune der neuen Liste abbilden (kein Absturz bei RUNE_TYPES[typ]) */
const RUNE_LEGACY = ['marking', 'flow', 'ruin', 'echo', 'siphon', 'precision', 'growth'], RUNE_COMMON = ['rn_focus', 'rn_shelter', 'rn_still'];
RUNE_LEGACY.forEach((k, i) => { RUNE_TYPES[k] = RUNE_TYPES[RUNE_COMMON[i % 3]]; });   // alte Runen in Spielstaenden/Ranglisten: kein Absturz, wirken als Common-Rune
/* ---------- Symbole (Socket 13 px, Kachel 34 px): RA_RUNE_ICONS aus rift_art.js ---------- */
const runeSVG = (g, size = 16) => { if(typeof runeStoneSVG === 'function' && g && RUNE_TYPES[g.type]) return runeStoneSVG(RUNE_TYPES[g.type].key, size); const k = g && g.type ? (RUNE_TYPES[g.type] || {}).key : null, ic = (typeof RA_RUNE_ICONS !== 'undefined' && RA_RUNE_ICONS[k]) || '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 22 22">${ic}</svg>`; };
