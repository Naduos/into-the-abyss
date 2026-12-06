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
/* ---------- Stufen (Seltenheiten) der Runen mit Zahlenwert: Index 0..3 = Common..Epic, null = Stufe gibt es nicht (nie unter der Basis-Seltenheit).
   Runen ohne lv (alte Spielstaende, Ranglisten) gelten als ihre Basis-Stufe. Hinder/Valor: [fester Anteil, je N Momentum]. ---------- */
const RUNE_RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
const RUNE_VAL = {
  rn_wide:[null, .6, .65, .75, .85], rn_focus:[1.75, 1.9, 2.1, 2.3, 2.5], rn_shelter:[1, 1.1, 1.25, 1.4, 1.6], rn_mend:[null, 2/3, .75, 5/6, 1],
  rn_impact:[null, null, 2, 3, 4], rn_hinder:[null, [0, 3], [0, 2], [1, 2], [2, 2]], rn_valor:[null, null, [0, 3], [0, 2], [1, 2]],
  rn_relay:[null, null, 1, null, null], rn_still:[1, null, null, null, null], rn_twin:[null, null, null, 1, 1],
};
const rfBaseLv = k => RUNE_RAR.indexOf((RUNE_TYPES[k] || {}).rarity || 'common');
const rfLevels = k => (RUNE_VAL[k] || []).map((v, i) => v == null ? -1 : i).filter(i => i >= 0 && i >= rfBaseLv(k));
const rfLv = g => { const k = g && g.type, b = rfBaseLv(k); return g && Number.isInteger(g.lv) && g.lv >= b && g.lv <= 4 && (RUNE_VAL[k] || [])[g.lv] != null ? g.lv : b; };
const runeRarOf = g => RUNE_RAR[rfLv(g)];
/* Wert der Rune auf Karte c (ohne Rune oder bei Probe: Basis-Stufe) */
const rfRv = (c, k) => { const g = c && c.rune; return (RUNE_VAL[k] || [])[g && g.type === k ? rfLv(g) : rfBaseLv(k)]; };
const rfPct = v => Math.round(v * 100) + '%';
const RF_FRAC = {'0.6667':'two thirds', '0.7500':'three quarters', '0.8333':'five sixths'};
const RUNE_FXTXT = {
  rn_wide:v => `Single target becomes ALL: attacks hit ALL enemies, Block, healing and Portal reach ALL heroes. ${rfPct(v)} strength.`,
  rn_focus:v => `ALL becomes a single target: Area and ALL effects hit one chosen target at ${rfPct(v)} strength.`,
  rn_shelter:v => `Damage becomes Block: all of the card's damage is given as Block to a chosen hero at ${rfPct(v)} strength.`,
  rn_mend:v => `Block becomes healing: the card's Block is healed ${v >= 1 ? 'in full' : 'at ' + (RF_FRAC[v.toFixed(4)] || rfPct(v))} instead.`,
  rn_relay:() => 'The card gains Relay.',
  rn_still:() => 'The card gains Retain and costs 1 less for every turn it stays in your hand.',
  rn_twin:(v, lv) => lv >= 4 ? 'The card is played twice.' : 'The card costs 1 more and is played twice.',
  rn_impact:v => `Spend all Momentum: +${v} damage per Momentum.`,
  rn_hinder:v => `Spend all Momentum: ${v[0] ? `${v[0]} Weak and Vulnerable, plus 1 more per ${v[1]} Momentum` : `1 Weak and 1 Vulnerable per ${v[1]} Momentum`}.`,
  rn_valor:v => `Spend all Momentum: ALL heroes gain ${v[0] ? `${v[0]} Might, plus 1 more` : '1 Might'} per ${v[1]} Momentum.`,
};
const runeFx = (k, lv) => { const v = (RUNE_VAL[k] || [])[lv == null ? rfBaseLv(k) : lv]; return RUNE_FXTXT[k] ? RUNE_FXTXT[k](v, lv == null ? rfBaseLv(k) : lv) : (RUNE_TYPES[k] || {}).fx; };
const runeFxOf = g => g && g.rune && RUNE_TYPES[g.type] ? runeFx(RUNE_TYPES[g.type].key, rfLv(g)) : '';
for(const k in RUNE_TYPES) RUNE_TYPES[k].fx = runeFx(k);   // Anzeige ohne Instanz: Basis-Stufe
const RUNE_ORDER = Object.keys(RUNE_TYPES);
const RUNE_WEIGHT = {common:45, uncommon:30, rare:20, epic:5, legendary:2};
/* alte Runen aus Spielstaenden/Ranglisten: auf eine Common-Rune der neuen Liste abbilden (kein Absturz bei RUNE_TYPES[typ]) */
const RUNE_LEGACY = ['marking', 'flow', 'ruin', 'echo', 'siphon', 'precision', 'growth'], RUNE_COMMON = ['rn_focus', 'rn_shelter', 'rn_still'];
RUNE_LEGACY.forEach((k, i) => { RUNE_TYPES[k] = RUNE_TYPES[RUNE_COMMON[i % 3]]; });   // alte Runen in Spielstaenden/Ranglisten: kein Absturz, wirken als Common-Rune
/* ---------- Symbole (Socket 13 px, Kachel 34 px): RA_RUNE_ICONS aus rift_art.js ---------- */
const runeSVG = (g, size = 16) => { if(typeof runeStoneSVG === 'function' && g && RUNE_TYPES[g.type]) return runeStoneSVG(RUNE_TYPES[g.type].key, size, {rar:runeRarOf(g)}); const k = g && g.type ? (RUNE_TYPES[g.type] || {}).key : null, ic = (typeof RA_RUNE_ICONS !== 'undefined' && RA_RUNE_ICONS[k]) || '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 22 22">${ic}</svg>`; };
