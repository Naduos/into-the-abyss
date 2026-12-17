# Raumwahl: Boss-Tür zeigt den Boss des aktuellen Bioms
R("  boss:  {name:'Boss',     desc:'A boss you have not fought yet awaits.', icon:()=>SVG.boss.replace('width=\"230\" height=\"252\"','width=\"64\" height=\"70\"')},",
  "  boss:  {name:'Boss',     get desc(){ const T = typeof BIOME_BOSS_T !== 'undefined' && S.biome && BIOMES[S.biome] && BIOME_BOSS_T[BIOMES[S.biome].boss]; return T ? `${T.name} awaits.` : 'A boss you have not fought yet awaits.'; }, icon:()=>bossDoorIcon()},")
R("function enemyArt(art){", """function bossDoorIcon(){                                               // Boss-Tür: Bild des Biom-Bosses
  try { const T = BIOME_BOSS_T[BIOMES[S.biome].boss], svg = T && SVG[T.key];
    if(svg) return svg.replace(/<svg([^>]*?)\\swidth="[^"]*"/, '<svg$1 width="64"').replace(/<svg([^>]*?)\\sheight="[^"]*"/, '<svg$1 height="70"');
  } catch(e){}
  return SVG.boss.replace('width="230" height="252"', 'width="64" height="70"');
}
function enemyArt(art){""")
# Khepri minimal tiefer (schwebte beim Eingraben über dem Boden)
R("(u.minion ? ' minion' : '') + (u.cls ? ' ' + u.cls : '');", "(u.minion ? ' minion' : '') + (u.cls ? ' ' + u.cls : '') + (!isHero && u.key ? ' k-' + u.key : '');")
R("</head>", "<style>#enemySide .unit.k-b_khepri .sprite>svg{translate:0 9px}#enemySide .unit.k-b_khepri{translate:0 30px}</style></head>")
# Schmied (Forge-Event): keine Dornen mehr, dafür jede Runde +2 Strength (stapelt), Start +3
R("""const SMITH = {id:'smith', key:'smith', name:'Furious Blacksmith', hp:85, passive:{thorns:2},
  desc:'He caught you at his anvil. Heats up, hammers hard and sprays molten metal (Burn). His hot apron gives Thorns 2.',
  ai:e => e.turn === 1 ? {strength:2, block:8, name:'Stoke the Forge'}
       : e.turn % 3 === 2 ? {dmg:13, name:'Hammer Blow'}
       : e.turn % 3 === 0 ? {dmg:5, burn:3, name:'Molten Spray'}
       : {block:12, strength:1, name:'Temper'}};""", """const SMITH = {id:'smith', key:'smith', name:'Furious Blacksmith', hp:85,
  desc:'He caught you at his anvil. Heats up more every round (+2 Strength each turn, stacking), hammers hard and sprays molten metal (Burn).',
  ai:e => e.turn === 1 ? {strength:3, block:8, name:'Stoke the Forge'}
       : e.turn % 3 === 2 ? {dmg:13, strength:2, name:'Hammer Blow'}
       : e.turn % 3 === 0 ? {dmg:5, burn:3, strength:2, name:'Molten Spray'}
       : {block:12, strength:2, name:'Temper'}};""")
