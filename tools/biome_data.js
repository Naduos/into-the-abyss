/* =====================================================================
   BIOME-UPDATE: Angriffsarten, Gegnerklassen, Biome, Affixe
   Neues Biom hinzufügen: Eintrag in BIOMES (Gegner, Elites, Boss, Affixe, Hintergrund, Schrift).
   ===================================================================== */
const ATK_TYPES = {
  normal:{name:'Attack',          desc:'hits one random hero'},
  front: {name:'Front Attack',    desc:'hits the hero in front'},
  back:  {name:'Back Attack',     desc:'hits the hero at the back'},
  aoe:   {name:'Area Attack',     desc:'hits ALL heroes'},
  splash:{name:'Splash Attack',   desc:'hits one random hero and the heroes next to it'},
  pierce:{name:'Piercing Attack', desc:'hits one random hero, and the hero behind it for half damage'},
};
const ENEMY_CLASSES = {
  tank:     {name:'Tank',      pos:0, desc:'Stands in front, taunts and shields its allies.'},
  berserker:{name:'Berserker', pos:1, desc:'Stands in front and attacks almost every turn.'},
  special:  {name:'Specialist',pos:2, desc:'A unique creature of this biome.'},
  archer:   {name:'Archer',    pos:3, desc:'Ranged: strong single shots and piercing arrows.'},
  warlock:  {name:'Warlock',   pos:4, desc:'Curses the heroes with debuffs.'},
  mage:     {name:'Mage',      pos:5, desc:'Area spells and strong bolts.'},
  summoner: {name:'Summoner',  pos:6, desc:'Calls smaller creatures to fight.'},
  healer:   {name:'Healer',    pos:7, desc:'Heals its allies – kill it first.'},
};
const ENEMY_DEBUFFS = ['poison','burn','weak','vulnerable','ice','mark','dream','owed'];
const HERO_DEBUFF_KEYS = ['poison','burn','weak','brittle','drained'];
/* Wie viele Gegner im Normalkampf – weniger Gegner = jeder stärker */
const COUNT_MULT = {1:1.7, 2:1.38, 3:1.14, 4:1.0, 5:0.88};
/* Einzelziel-Angriffe werden mit mehr Helden stärker (sonst verteilt sich der Schaden zu sehr) */
const PARTY_DMG = {1:0.8, 2:1, 3:1.15, 4:1.3};
const BIOME_ROOMS = 15, RUN_BIOMES = 4;

/* ---------- Affixe: gelten im ganzen Biom für Helden UND Gegner ---------- */
const AFFIXES = {
  naturesHealing:{name:"Nature's Healing", icon:'regrowIcon', desc:'Every 5th round, half of all debuffs on heroes and enemies are cleansed.'},
  verdantBloom:  {name:'Verdant Bloom',    icon:'roleHealIcon', desc:'All healing is 25% more effective – for heroes and enemies.'},
  overgrowth:    {name:'Overgrowth',       icon:'roleBuffIcon', desc:'At the start of every fight, one random hero and one random enemy are Overgrown: +25% damage and Block.'},
  bloodMoon:     {name:'Blood Moon',       icon:'drainIcon', desc:'Everyone heals for 15% of the damage they deal to the other side.'},
  restlessDead:  {name:'Restless Dead',    icon:'skullIcon', desc:'In every fight, the first hero and the first enemy that fall rise again with 30% HP.'},
  witchingHour:  {name:'Witching Hour',    icon:'strengthIcon', desc:'Every 4th round, all heroes and enemies deal +2 damage per hit for the rest of the fight.'},
  stoneskin:     {name:'Stoneskin',        icon:'roleGuardIcon', desc:'At the start of every round, every hero and every enemy gains 3 Block.'},
  rockslide:     {name:'Rockslide',        icon:'debuffIcon', desc:'Every 3rd round, falling rocks deal 5 damage to every hero and every enemy.'},
  ironVeins:     {name:'Iron Veins',       icon:'roleGuardIcon', desc:'All Block gained is 25% higher – for heroes and enemies.'},
  scorchingSun:  {name:'Scorching Sun',    icon:'burnIcon', desc:'At the start of every round, every hero and every enemy gains 1 Burn.'},
  sandstorm:     {name:'Sandstorm',        icon:'weakIcon', desc:'Every attack hit has a 15% chance to miss – for heroes and enemies.'},
  shiftingSands: {name:'Shifting Sands',   icon:'weakIcon', desc:'At the start of every round, one random hero and one random enemy become Weak.'},
};
const affixOn = k => !!(S.affix === k && S.enemies && S.enemies.length);

/* ---------- Aktionen der Gegner ----------
   w = Gewicht, if = Bedingung (hurt, debuffed, canSummon, noTaunt), minTier = erst ab Biom-Stufe,
   up = Verstärkungen pro Biom-Stufe (Stufe 1 = 2. Biom des Runs …), werden aufaddiert. */
const mv = (name, o, w = 2) => ({name, w, ...o});
const N = (dmg, o = {}) => ({atk:'normal', dmg, ...o});
const F = (dmg, o = {}) => ({atk:'front', dmg, ...o});
const B = (dmg, o = {}) => ({atk:'back', dmg, ...o});
const A = (dmg, o = {}) => ({atk:'aoe', dmg, ...o});
const SP = (dmg, o = {}) => ({atk:'splash', dmg, ...o});
const P = (dmg, o = {}) => ({atk:'pierce', dmg, ...o});
const UP_ATK = [{dmg:2}, {dmg:2, weak:1}, {dmg:3}], UP_BLK = [{block:3}, {block:2, bulwark:15}, {block:4}], UP_HEAL = [{heal:3}, {heal:2, block:4}, {heal:4}];

/* Klassen-Bausteine (jeder Gegner bekommt seine eigenen Namen und Werte) */
const K = {
  wall:  (name, block, o = {}) => mv(name, {block, up:UP_BLK, ...o}, 2),
  taunt: (name, block, o = {}) => mv(name, {taunt:1, block, if:'noTaunt', up:[{block:2}, {block:3}, {block:3, strength:1}], ...o}, 2),
  bulw:  (name, block, pct, o = {}) => mv(name, {block, bulwark:pct, up:[{block:2}, {bulwark:10}, {block:4}], ...o}, 1),
  heal:  (name, n, o = {}) => mv(name, {healLow:n, if:'hurt', up:UP_HEAL, ...o}, 3),
  healAll:(name, n, o = {}) => mv(name, {healAllies:n, if:'hurt', up:UP_HEAL, ...o}, 2),
  cleanse:(name, o = {}) => mv(name, {cleanse:1, if:'debuffed', minTier:1, block:4, ...o}, 2),
  curse: (name, o) => mv(name, {up:[{block:3}, {dmg:0, weak:1}, {block:4}], ...o}, 2),
  summon:(name, minion, o = {}) => mv(name, {summon:minion, if:'canSummon', cd:2, up:[{block:4}, {rallyStr:1}, {block:5}], ...o}, 3),
  buff:  (name, o) => mv(name, {up:[{block:3}, {strength:1}, {block:4}], ...o}, 1),
  atk:   (name, o, w = 2) => mv(name, {up:UP_ATK, ...o}, w),
};

/* ---------- Gegner-Definitionen ----------
   art = Bauplan für das Modell (siehe ENEMY_ART), passive wie bisher (thorns, armor, regrow, phase …) */
const BIOME_ENEMIES = {
  /* ============ DER WÜTENDE WALD ============ */
  oakshield:   {name:'Oakshield Sapling', cls:'tank', hp:[26,31], art:{body:'sapling', pal:'oak', weapon:'club', off:'shieldBark'},
    moves:[K.wall('Bark Wall', 10), K.taunt('Provoke', 6), K.bulw('Heartwood', 5, 25), K.atk('Branch Bash', F(9)), K.atk('Swipe', N(8))]},
  thornhide:   {name:'Thornhide Bush', cls:'tank', hp:[24,29], passive:{thorns:2}, art:{body:'bush', pal:'thorn', off:'shieldSpike'},
    moves:[K.wall('Spiked Shell', 9), K.taunt('Bramble Taunt', 6), K.atk('Thorn Ram', F(10)), K.atk('Prickle', N(7, {brittle:1}))]},
  dewlily:     {name:'Dewdrop Lily', cls:'healer', hp:[13,16], art:{body:'flower', pal:'lily', weapon:'staffDew'},
    moves:[K.heal('Dew Mend', 9), K.healAll('Morning Dew', 5), K.cleanse('Purify'), K.atk('Dew Splash', SP(5)), K.atk('Petal Slap', N(6), 1)]},
  mossmender:  {name:'Moss Mender', cls:'healer', hp:[14,17], art:{body:'mushroom', pal:'moss', weapon:'staffLeaf'},
    moves:[K.heal('Moss Poultice', 11), K.healAll('Soothing Spores', 4), K.cleanse('Fresh Growth'), K.atk('Spore Splash', SP(4, {poison:1})), K.atk('Cap Bonk', N(6), 1)]},
  nightshade:  {name:'Nightshade', cls:'warlock', hp:[14,18], art:{body:'flower', pal:'nightshade', weapon:'staffSkull'},
    moves:[K.curse('Toxic Bloom', {poison:3}), K.curse('Wilting Curse', {weak:1}), K.atk('Venom Splash', SP(6, {poison:1})), K.atk('Thorn Bolt', N(9))]},
  hexroot:     {name:'Hexroot', cls:'warlock', hp:[15,19], art:{body:'vine', pal:'hexroot', weapon:'wand'},
    moves:[K.curse('Root Hex', {brittle:1, weak:1}), K.atk('Sap Drain', N(7, {drain:1})), K.atk('Hex Splash', SP(6, {weak:1})), K.atk('Strangle', N(10), 1)]},
  sunpetal:    {name:'Sunpetal Sage', cls:'mage', hp:[13,17], art:{body:'flower', pal:'sun', weapon:'staffOrb', orb:'#ffcf4a'},
    moves:[K.atk('Solar Flare', A(5)), K.atk('Sunbeam', N(12)), K.buff('Photosynthesis', {strength:2, block:5})]},
  thistle:     {name:'Thistle Sorcerer', cls:'mage', hp:[14,17], art:{body:'flower', pal:'thistle', weapon:'staffOrb', orb:'#c88aff'},
    moves:[K.atk('Thistle Storm', A(5)), K.atk('Barbed Bolt', N(11, {brittle:1})), K.atk('Spine Nova', A(3, {hits:2}), 1)]},
  reedarcher:  {name:'Reed Archer', cls:'archer', hp:[14,18], art:{body:'vine', pal:'reed', weapon:'bow'},
    moves:[K.atk('Aimed Shot', N(12)), K.atk('Piercing Reed', P(10)), K.atk('Reed Volley', A(3), 1), K.buff('Steady Aim', {strength:2, block:4})]},
  pinesniper:  {name:'Pinecone Sniper', cls:'archer', hp:[15,18], art:{body:'sapling', pal:'pine', weapon:'crossbow'},
    moves:[K.atk('Pinecone Shot', N(11)), K.atk('Needle Pierce', P(10)), K.atk('Cone Burst', A(4), 1)]},
  motherfern:  {name:'Mother Fern', cls:'summoner', hp:[16,20], art:{body:'fern', pal:'fern', weapon:'totem'},
    moves:[K.summon('Sprout Call', 'sprout', {block:4}), K.atk('Frond Lash', A(4)), K.atk('Spore Bolt', N(9)), K.buff('Fern Blessing', {rallyStr:1, block:4})]},
  sporeshaman: {name:'Spore Shaman', cls:'summoner', hp:[15,19], art:{body:'mushroom', pal:'spore', weapon:'staffSkull'},
    moves:[K.summon('Grow Sporelings', 'sprout'), K.atk('Spore Cloud', A(3, {poison:1})), K.atk('Fungal Bolt', N(9))]},
  briarbrute:  {name:'Briar Brute', cls:'berserker', hp:[30,36], art:{body:'bush', pal:'briar', weapon:'axe'},
    moves:[K.atk('Cleave', F(13), 3), K.atk('Impaling Thorn', P(10)), K.atk('Frenzy', F(6, {hits:2})), K.buff('Roar', {strength:2, atk:'normal', dmg:6})]},
  bramblefist: {name:'Bramblefist Vine', cls:'berserker', hp:[27,32], art:{body:'vine', pal:'bramble', weapon:'twinBlades'},
    moves:[K.atk('Twin Lash', F(7, {hits:2}), 3), K.atk('Skewer', P(11)), K.atk('Wild Swing', N(12))]},
  snapjaw:     {name:'Venus Snapjaw', cls:'special', hp:[22,26], passive:{regrow:1}, art:{body:'flytrap', pal:'flytrap'},
    desc:'Specialist: regrows 3 turns after it dies – unless all its allies are dead.',
    moves:[K.atk('Snap', F(12), 3), K.atk('Devour', N(10, {leech:1})), K.buff('Digest', {block:8, strength:1})]},
  sprout:      {name:'Sprout', cls:'minion', minion:true, hp:[8,11], art:{body:'sapling', pal:'sprout', scale:.7},
    moves:[mv('Nibble', N(5)), mv('Leafguard', {block:4}, 1)]},

  /* ============ DIE EWIGE NACHT ============ */
  bonebulwark: {name:'Bone Bulwark', cls:'tank', hp:[25,30], art:{body:'skeleton', pal:'bone', weapon:'sword', off:'shieldRound'},
    moves:[K.wall('Shield Wall', 10), K.taunt('Rattle', 6), K.bulw('Brace', 5, 25), K.atk('Bone Bash', F(9)), K.atk('Rusty Slash', N(8))]},
  gravewarden: {name:'Grave Warden', cls:'tank', hp:[28,33], art:{body:'zombie', pal:'zombie', weapon:'club', off:'shieldTomb'},
    moves:[K.wall('Tombstone Guard', 9, {bulwark:20}), K.taunt('Groan', 5), K.atk('Grave Slam', F(10)), K.atk('Rotten Claw', N(7, {poison:1}))]},
  bloodacolyte:{name:'Blood Acolyte', cls:'healer', hp:[12,15], art:{body:'ghost', pal:'blood', weapon:'chalice'},
    moves:[K.heal('Blood Rite', 10), K.healAll('Dark Communion', 5), K.cleanse('Unholy Cleanse'), K.atk('Blood Splash', SP(5)), K.atk('Bleed', N(6), 1)]},
  plaguenurse: {name:'Plague Nurse', cls:'healer', hp:[14,17], art:{body:'zombie', pal:'nurse', weapon:'lantern', glow:'#8aff6a'},
    moves:[K.heal('Stitch Up', 9), K.healAll('Foul Tonic', 4), K.cleanse('Purge'), K.atk('Bile Splash', SP(5, {poison:1})), K.atk('Scratch', N(6), 1)]},
  gravehexer:  {name:'Grave Hexer', cls:'warlock', hp:[14,17], art:{body:'skeleton', pal:'hexbone', weapon:'staffSkull'},
    moves:[K.curse('Curse of Frailty', {weak:1}), K.curse('Bone Curse', {brittle:1}), K.atk('Necrotic Splash', SP(6)), K.atk('Hex Bolt', N(8, {hex:1}))]},
  moaningwraith:{name:'Moaning Wraith', cls:'warlock', hp:[13,16], art:{body:'ghost', pal:'wraith'},
    moves:[K.curse('Wail', {weak:1, drain:1}), K.atk('Chilling Splash', SP(6, {weak:1})), K.atk('Soul Touch', N(10))]},
  bonemage:    {name:'Bone Mage', cls:'mage', hp:[13,16], art:{body:'skeleton', pal:'bonemage', weapon:'staffOrb', orb:'#b47cff'},
    moves:[K.atk('Bone Storm', A(5)), K.atk('Death Bolt', N(12)), K.buff('Dark Ward', {block:6, strength:1})]},
  banshee:     {name:'Banshee', cls:'mage', hp:[12,15], art:{body:'ghost', pal:'banshee'},
    moves:[K.atk('Shriek', A(5, {weak:1})), K.atk('Spectral Lance', N(13)), K.atk('Keening', A(3, {hits:2}), 1)]},
  skelarcher:  {name:'Skeleton Archer', cls:'archer', hp:[14,17], art:{body:'skeleton', pal:'bone', weapon:'bow'},
    moves:[K.atk('Bone Arrow', N(12)), K.atk('Piercing Shot', P(10)), K.atk('Arrow Rain', A(3), 1)]},
  rotcrossbow: {name:'Rotting Crossbowman', cls:'archer', hp:[15,19], art:{body:'zombie', pal:'zombie', weapon:'crossbow'},
    moves:[K.atk('Bolt', N(11)), K.atk('Heavy Bolt', P(11)), K.atk('Plague Bolt', N(7, {poison:2}))]},
  necrophyte:  {name:'Necrophyte', cls:'summoner', hp:[15,18], art:{body:'skeleton', pal:'necro', weapon:'book'},
    moves:[K.summon('Raise Bats', 'nightbat'), K.atk('Shadow Burst', A(4)), K.atk('Grave Bolt', N(9))]},
  batmother:   {name:'Bat Matriarch', cls:'summoner', hp:[16,20], art:{body:'bat', pal:'batmother', scale:1.15},
    moves:[K.summon('Call the Swarm', 'nightbat'), K.atk('Screech', A(4, {weak:1})), K.atk('Swoop', N(10))]},
  ghoulravager:{name:'Ghoul Ravager', cls:'berserker', hp:[29,34], art:{body:'zombie', pal:'ghoul', weapon:'claws'},
    moves:[K.atk('Rend', F(13), 3), K.atk('Gore', P(10)), K.atk('Frenzy', F(6, {hits:2})), K.buff('Feast', {healSelf:6, strength:1})]},
  bloodbat:    {name:'Blood Bat', cls:'berserker', hp:[24,28], art:{body:'bat', pal:'bloodbat'},
    moves:[K.atk('Dive', F(12), 3), K.atk('Blood Frenzy', F(4, {hits:3})), K.atk('Impale', P(10, {leech:1}))]},
  shade:       {name:'Phantom Shade', cls:'special', hp:[20,24], passive:{phase:1}, art:{body:'ghost', pal:'shade'},
    desc:'Specialist: phases in and out – every other round it is Intangible (takes at most 1 damage per hit).',
    moves:[K.atk('Shadow Strike', B(11), 3), K.atk('Haunt', N(9, {weak:1})), K.buff('Fade', {block:6})]},
  nightbat:    {name:'Vampire Bat', cls:'minion', minion:true, hp:[7,10], art:{body:'bat', pal:'smallbat', scale:.7},
    moves:[mv('Bite', N(5)), mv('Flutter', {block:3}, 1)]},

  /* ============ DIE ZERSPLITTERTEN GIPFEL ============ */
  granitesentinel:{name:'Granite Sentinel', cls:'tank', hp:[30,35], art:{body:'golem', pal:'granite', off:'shieldSlab'},
    moves:[K.wall('Stone Wall', 11), K.taunt('Rumble', 6), K.bulw('Bedrock', 5, 30), K.atk('Slab Smash', F(10)), K.atk('Stone Fist', N(8))]},
  dwarfshieldwall:{name:'Dwarf Shieldwall', cls:'tank', hp:[26,31], art:{body:'dwarf', pal:'shieldwall', weapon:'hammer', off:'shieldTower'},
    moves:[K.wall('Shield Wall', 9, {bulwark:20}), K.taunt('Over Here!', 5), K.atk('Shield Bash', F(9, {brittle:1})), K.atk('Hammer', N(8))]},
  runecleric:  {name:'Runesmith Cleric', cls:'healer', hp:[14,17], art:{body:'dwarf', pal:'cleric', weapon:'staffRune'},
    moves:[K.heal('Rune of Mending', 10), K.healAll('Hearth Blessing', 5), K.cleanse('Purging Rune'), K.atk('Rune Burst', SP(5)), K.atk('Hammer Tap', N(7), 1)]},
  lichengolem: {name:'Lichen Golem', cls:'healer', hp:[16,19], art:{body:'golem', pal:'lichen', scale:.85},
    moves:[K.heal('Lichen Salve', 9), K.healAll('Spring Water', 5), K.cleanse('Moss Scrub'), K.atk('Pebble Splash', SP(6))]},
  obsidianhex: {name:'Obsidian Hexstone', cls:'warlock', hp:[16,20], art:{body:'golem', pal:'obsidian'},
    moves:[K.curse('Cursed Shard', {brittle:1, weak:1}), K.atk('Shadow Quake', SP(7)), K.atk('Obsidian Bolt', N(10))]},
  deephexer:   {name:'Deep Delver Hexer', cls:'warlock', hp:[14,17], art:{body:'dwarf', pal:'delver', weapon:'lantern', glow:'#5aff9a'},
    moves:[K.curse('Mine Gas', {poison:2}), K.curse('Lantern Curse', {weak:1}), K.atk('Blasting Splash', SP(6, {burn:1})), K.atk('Pickaxe', N(9))]},
  runepriest:  {name:'Thunder Rune-Priest', cls:'mage', hp:[13,16], art:{body:'dwarf', pal:'thunder', weapon:'staffOrb', orb:'#7ad8ff'},
    moves:[K.atk('Thunderclap', A(5)), K.atk('Lightning Bolt', N(13)), K.buff('Rune Ward', {block:6, strength:1})]},
  magmagolem:  {name:'Magma Golem', cls:'mage', hp:[17,20], art:{body:'golem', pal:'magma'},
    moves:[K.atk('Eruption', A(5, {burn:1})), K.atk('Magma Bolt', N(11, {burn:1})), K.wall('Cool Down', 8)]},
  dwarfxbow:   {name:'Dwarf Crossbowman', cls:'archer', hp:[15,18], art:{body:'dwarf', pal:'xbow', weapon:'crossbow'},
    moves:[K.atk('Quarrel', N(12)), K.atk('Armor-Piercing Bolt', P(11)), K.atk('Bolt Spray', A(3), 1)]},
  boulderhurler:{name:'Boulder Hurler', cls:'archer', hp:[18,22], art:{body:'golem', pal:'boulder', weapon:'boulder'},
    moves:[K.atk('Boulder', N(13)), K.atk('Rolling Boulder', P(11)), K.atk('Gravel Spray', A(4), 1)]},
  golemshaper: {name:'Golem Shaper', cls:'summoner', hp:[15,18], art:{body:'dwarf', pal:'shaper', weapon:'hammer'},
    moves:[K.summon('Shape Pebble', 'pebble'), K.atk('Stone Shower', A(4)), K.atk('Chisel', N(9))]},
  earthcaller: {name:'Earthcaller', cls:'summoner', hp:[17,20], art:{body:'golem', pal:'earth', weapon:'staffOrb', orb:'#c8a060'},
    moves:[K.summon('Call Pebbles', 'pebble'), K.atk('Tremor', A(4)), K.atk('Stone Spike', N(10))]},
  dwarfslayer: {name:'Dwarf Slayer', cls:'berserker', hp:[27,31], art:{body:'dwarf', pal:'slayer', weapon:'twinAxes'},
    moves:[K.atk('Axe Cleave', F(13), 3), K.atk('Twin Axes', F(6, {hits:2})), K.atk('Hurl Axe', P(10)), K.buff('Battle Rage', {strength:2, atk:'normal', dmg:6})]},
  avalanchegolem:{name:'Avalanche Golem', cls:'berserker', hp:[33,39], art:{body:'golem', pal:'avalanche', scale:1.1},
    moves:[K.atk('Avalanche', F(15), 3), K.atk('Rockslide', P(11)), K.atk('Pummel', F(7, {hits:2}))]},
  crystalgolem:{name:'Crystal Golem', cls:'special', hp:[24,28], passive:{armor:3}, art:{body:'golem', pal:'crystal'},
    desc:'Specialist: Armored (every hit deals 3 less damage) – and it keeps hardening.',
    moves:[K.atk('Crystal Shard', N(11), 3), K.atk('Refract', SP(6)), mv('Harden', {block:8, armorUp:1}, 2)]},
  pebble:      {name:'Pebble Golem', cls:'minion', minion:true, hp:[9,12], art:{body:'golem', pal:'pebble', scale:.62},
    moves:[mv('Pebble Toss', N(5)), mv('Huddle', {block:4}, 1)]},

  /* ============ DIE SENGENDE WÜSTE ============ */
  cactusguard: {name:'Barrel Cactus Guard', cls:'tank', hp:[27,32], passive:{thorns:2}, art:{body:'cactus', pal:'barrel', off:'shieldRound'},
    moves:[K.wall('Spiny Wall', 10), K.taunt('Taunting Spines', 5), K.atk('Needle Ram', F(10)), K.atk('Spine Swipe', N(8))]},
  scarabshield:{name:'Scarab Shieldback', cls:'tank', hp:[28,33], art:{body:'beetle', pal:'scarabblue'},
    moves:[K.wall('Carapace', 9, {bulwark:25}), K.taunt('Click Taunt', 6), K.atk('Horn Charge', F(11)), K.atk('Pinch', N(7))]},
  oasisbloom:  {name:'Oasis Bloom', cls:'healer', hp:[12,15], art:{body:'flower', pal:'oasis', weapon:'staffDew'},
    moves:[K.heal('Oasis Water', 10), K.healAll('Bloom', 5), K.cleanse('Clear Spring'), K.atk('Pollen Splash', SP(5)), K.atk('Thorn', N(6), 1)]},
  aloehealer:  {name:'Aloe Healer', cls:'healer', hp:[14,17], art:{body:'aloe', pal:'aloe'},
    moves:[K.heal('Aloe Balm', 9, {block:3}), K.healAll('Soothing Sap', 4), K.cleanse('Cool Gel'), K.atk('Sap Splash', SP(5, {weak:1}))]},
  scorphexer:  {name:'Scorpion Hexer', cls:'warlock', hp:[15,18], art:{body:'scorpion', pal:'hexscorp'},
    moves:[K.curse('Venom Hex', {poison:3}), K.atk('Sting Splash', SP(6, {poison:1})), K.atk('Paralyzing Sting', N(9, {weak:1}))]},
  dustdjinn:   {name:'Dust Djinn', cls:'warlock', hp:[13,16], art:{body:'djinn', pal:'djinn'},
    moves:[K.curse('Dust Curse', {weak:1, brittle:1}), K.atk('Sand Splash', SP(7)), K.atk('Whirl', N(10))]},
  suncactus:   {name:'Sun Cactus Mage', cls:'mage', hp:[14,17], art:{body:'cactus', pal:'suncactus', weapon:'staffOrb', orb:'#ffb03a'},
    moves:[K.atk('Solar Flare', A(5, {burn:1})), K.atk('Sun Bolt', N(12)), K.buff('Bask', {block:5, strength:1})]},
  dustdevil:   {name:'Dust Devil', cls:'mage', hp:[12,15], art:{body:'whirl', pal:'dust'},
    moves:[K.atk('Sandblast', A(5)), K.atk('Gale Bolt', N(12)), K.buff('Swirl', {block:6, strength:1})]},
  needlecactus:{name:'Needle Cactus', cls:'archer', hp:[15,18], art:{body:'cactus', pal:'needle', weapon:'bow'},
    moves:[K.atk('Needle Shot', N(11)), K.atk('Long Needle', P(11)), K.atk('Needle Spray', A(3), 1)]},
  scorpstinger:{name:'Scorpion Stinger', cls:'archer', hp:[16,19], art:{body:'scorpion', pal:'scorp'},
    moves:[K.atk('Tail Strike', N(11, {poison:1})), K.atk('Impaling Sting', P(10)), K.atk('Barb Rain', A(3), 1)]},
  broodworm:   {name:'Brood Worm', cls:'summoner', hp:[16,20], art:{body:'worm', pal:'brood', scale:.85},
    moves:[K.summon('Spawn Scarabs', 'scarab'), K.atk('Sand Spit', A(4)), K.atk('Bite', N(9))]},
  scarabcaller:{name:'Scarab Caller', cls:'summoner', hp:[15,18], art:{body:'beetle', pal:'scarabgold', weapon:'staffOrb', orb:'#ffd24a'},
    moves:[K.summon('Call Scarab', 'scarab'), K.atk('Dung Bomb', A(4)), K.atk('Mandible', N(9))]},
  saguarobrute:{name:'Saguaro Brute', cls:'berserker', hp:[31,37], passive:{thorns:1}, art:{body:'cactus', pal:'saguaro', weapon:'scimitar', scale:1.1},
    moves:[K.atk('Scimitar Cleave', F(14), 3), K.atk('Spine Impale', P(10)), K.atk('Flurry', F(6, {hits:2}))]},
  sandworm:    {name:'Sandworm Ravager', cls:'berserker', hp:[31,36], art:{body:'worm', pal:'sandworm'},
    moves:[K.atk('Engulf', F(14), 3), K.atk('Burrow Strike', P(11)), K.atk('Thrash', F(5, {hits:3}))]},
  burrower:    {name:'Dune Burrower', cls:'special', hp:[22,26], art:{body:'worm', pal:'burrower', scale:.9},
    desc:'Specialist: burrows into the sand (Intangible), then bursts out behind your lines.',
    ai:e => e.turn % 2 ? {burrow:1, block:6, name:'Burrow'} : {atk:'back', dmg:13, name:'Ambush'}},
  scarab:      {name:'Scarab', cls:'minion', minion:true, hp:[8,11], art:{body:'beetle', pal:'scarab', scale:.6},
    moves:[mv('Pinch', N(5)), mv('Shell', {block:4}, 1)]},
};

/* ---------- Elites (je Biom 4) und Bosse ---------- */
const BIOME_ELITES = {
  /* Wald */
  thornwood:  {name:'Elder Thornwood', hp:105, passive:{thorns:3}, art:{body:'treant', pal:'elder', scale:1.45},
    desc:'An ancient tree. Thorns 3 – and its bark keeps growing spikes.',
    ai:e => [{atk:'front', dmg:16, name:'Root Smash'}, {atk:'aoe', dmg:6, name:'Thorn Barrage'}, {block:18, thornsUp:1, name:'Barkskin'}][(e.turn - 1) % 3]},
  bloodbloom: {name:'Bloodbloom Queen', hp:92, art:{body:'flower', pal:'bloodbloom', weapon:'scepter', crown:1, scale:1.45},
    desc:'Calls Sprouts, heals her court and spreads poisonous pollen.',
    ai:e => { const s = alive().filter(m => m.minion).length;
      if(e.turn % 4 === 1 && s < 2 && alive().length < 5) return {summon:'sprout', block:8, name:'Royal Seedling'};
      if(alive().some(o => o.hp < o.maxHp * .7) && e.turn % 2 === 0) return {healAllies:10, name:'Royal Nectar'};
      return e.turn % 3 ? {atk:'splash', dmg:9, poison:2, name:'Pollen Burst'} : {atk:'aoe', dmg:5, name:'Petal Storm'}; }},
  briarblades:{name:'Briarblade Twins', desc:'Two vine duelists. When one falls, the other flies into a rage.', parts:[
    {key:'briarblade', name:'Briarblade', hp:52, passive:{bond:1}, art:{body:'vine', pal:'briarblade', weapon:'sword', scale:1.15},
      ai:e => e.turn % 2 ? {atk:'pierce', dmg:10, name:'Thorn Lunge'} : {atk:'front', dmg:13, name:'Cross Cut'}},
    {key:'thornblade', name:'Thornblade', hp:52, passive:{bond:1}, art:{body:'vine', pal:'thornblade', weapon:'twinBlades', scale:1.15},
      ai:e => e.turn % 2 ? {atk:'aoe', dmg:5, name:'Whirling Thorns'} : {atk:'back', dmg:11, name:'Backstab'}}]},
  bramblegolem:{name:'Bramble Golem', hp:96, art:'bramble', passive:{thorns:2},
    desc:'A walking thicket. Thorns 2, regrows its bark.',
    ai:e => [{atk:'front', dmg:14, taunt:1, name:'Thorn Hug'}, {atk:'splash', dmg:8, name:'Bramble Burst'}, {healSelf:12, block:8, name:'Regrowth'}][(e.turn - 1) % 3]},
  /* Nacht */
  vampirelord:{name:'Vampire Lord', hp:88, art:'vampire', passive:{lifesteal:1},
    desc:'Heals from all damage it deals and calls bats.',
    ai:e => { if(e.turn % 4 === 3 && alive().length < 5) return {summon:'nightbat', block:10, name:'Bat Swarm'};
      return e.turn % 2 ? {atk:'normal', dmg:13, name:'Drain Bite'} : {atk:'aoe', dmg:4, hits:3, name:'Blood Feast'}; }},
  lichking:   {name:'Lich King', hp:90, art:'lich',
    desc:'Curses your decks with Hex and strikes the weakest link.',
    ai:e => [{hex:2, block:9, name:'Curse of Ages'}, {atk:'back', dmg:15, name:'Soul Spear'}, {atk:'aoe', dmg:7, weak:1, name:'Frost Nova'}][(e.turn - 1) % 3]},
  necromancer:{name:'Necromancer', hp:84, art:'necromancer', passive:{summoner:1},
    desc:'Raises the dead. Kill him and his minions flee.',
    ai:e => { const m = alive().filter(o => o.minion).length;
      if(m < 2 && alive().length < 5) return {summon:'bones', block:8, name:'Raise Dead'};
      return e.turn % 2 ? {healAllies:10, atk:'normal', dmg:7, name:'Dark Mending'} : {atk:'splash', dmg:7, weak:1, name:'Soul Drain'}; }},
  phantomduel:{name:'Phantom Duelist', hp:80, art:'phantom', passive:{phase:1},
    desc:'Phases in and out (Intangible every other round). Lightning-fast thrusts.',
    ai:e => e.turn % 2 ? {atk:'pierce', dmg:15, name:'Lunge'} : {atk:'normal', dmg:5, hits:3, name:'Flurry'}},
  /* Gipfel */
  juggernaut: {name:'Iron Juggernaut', hp:110, art:'juggernaut',
    desc:'A dwarven war machine. Crushes the front line.',
    ai:e => [{atk:'front', dmg:18, name:'Steamroll'}, {block:14, atk:'normal', dmg:7, name:'Grind'}, {atk:'pierce', dmg:10, brittle:1, name:'Piston Punch'}][e.turn % 3]},
  granitetitan:{name:'Granite Titan', hp:118, passive:{armor:3}, art:{body:'golem', pal:'titan', scale:1.5},
    desc:'Armored (every hit deals 3 less damage). Shakes the whole mountain.',
    ai:e => [{atk:'aoe', dmg:7, name:'Earthquake'}, {atk:'front', dmg:16, name:'Titan Fist'}, {block:16, bulwark:30, name:'Stone Skin'}][(e.turn - 1) % 3]},
  dwarfthane: {name:'Dwarf Thane', hp:96, art:{body:'dwarf', pal:'thane', weapon:'hammer', off:'shieldTower', crown:1, scale:1.4},
    desc:'Rallies his clan with the war horn and calls stone golems.',
    ai:e => { if(e.turn % 4 === 1 && alive().length < 5) return {summon:'pebble', rallyStr:1, name:'War Horn'};
      return e.turn % 2 ? {atk:'front', dmg:15, name:'Hammerfall'} : {atk:'pierce', dmg:11, blockAllies:6, name:'Shield Throw'}; }},
  runeshaman: {name:'Storm Rune-Shaman', hp:86, art:{body:'dwarf', pal:'storm', weapon:'staffOrb', orb:'#7ad8ff', scale:1.4},
    desc:'Gathers a storm for two rounds – then unleashes it.',
    ai:e => e.turn % 3 === 0 ? {atk:'aoe', dmg:6, hits:4, name:'Lightning Storm!'} : {block:10, strength:1, atk:'normal', dmg:6, name:`Gather Storm (${e.turn % 3}/2)`}},
  /* Wüste */
  colossalworm:{name:'Colossal Sandworm', hp:112, art:{body:'worm', pal:'colossal', scale:1.5},
    desc:'Burrows into the sand (Intangible), then erupts beneath the heroes.',
    ai:e => [{burrow:1, block:10, name:'Burrow'}, {atk:'aoe', dmg:9, name:'Erupt'}, {atk:'front', dmg:17, leech:1, name:'Devour'}][(e.turn - 1) % 3]},
  scarabqueen:{name:'Scarab Queen', hp:94, art:{body:'beetle', pal:'queen', crown:1, scale:1.45},
    desc:'Lays scarab eggs, sprays acid and hardens her shell.',
    ai:e => { if(e.turn % 3 === 1 && alive().length < 5) return {summon:'scarab', block:10, name:'Hatch Brood'};
      return e.turn % 3 === 2 ? {atk:'splash', dmg:9, poison:2, name:'Acid Spray'} : {block:14, rallyStr:1, atk:'normal', dmg:8, name:'Royal Mandible'}; }},
  cactuswarlord:{name:'Cactus Warlord', hp:104, passive:{thorns:3}, art:{body:'cactus', pal:'warlord', weapon:'twinScimitars', crown:1, scale:1.45},
    desc:'Thorns 3. Whirls his scimitars through your lines.',
    ai:e => [{atk:'aoe', dmg:6, name:'Whirling Scimitars'}, {atk:'pierce', dmg:12, name:'Spine Lance'}, {atk:'front', dmg:7, hits:2, name:'Desert Fury'}][(e.turn - 1) % 3]},
  miragedjinn:{name:'Mirage Djinn', hp:84, passive:{phase:1}, art:{body:'djinn', pal:'mirage', scale:1.4},
    desc:'Phases in and out (Intangible every other round) and strikes from behind.',
    ai:e => [{atk:'aoe', dmg:7, name:'Sand Blast'}, {atk:'back', dmg:13, name:'Mirage Strike'}, {weak:1, brittle:1, block:8, name:'Sandstorm Curse'}][(e.turn - 1) % 3]},
};
const BIOME_BOSSES = {
  /* Wald: Gestaltwandler (Tierformen wie bisher) */
  morrgan: {id:'shifter', key:'wolfform', name:'Morrgan the Shapeshifter', hp:135, boss:true, passive:{interrupt:1},
    desc:'The druid of the raging woods changes between animal forms – Wolf, Bear (Armored), Serpent and Hawk. Every 10 cards your team plays, he interrupts your turn and acts immediately!',
    ai:e => ({wolf:{atk:'back', dmg:4, hits:3, name:'Flanking Pounce'}, bear:{atk:'front', dmg:12, block:14, name:'Maul'},
              serpent:{atk:'splash', dmg:5, poison:3, weak:1, name:'Venom Fang'}, hawk:{atk:'normal', dmg:6, hits:2, brittle:1, name:'Diving Talons'}})[e.form || 'wolf']},
  /* Nacht: der Hohle König mit 3 Phasen */
  malgrath:{id:'boss', key:'boss', name:'Malgrath, the Hollow King', hp:130, boss:true, passive:{summoner:1}, phased:true,
    desc:'The king of the eternal night. Changes his tactics at 2/3 and 1/3 HP.',
    ai:e => { const t = e.turn;
      if(e.phase === 1) return [{atk:'front', dmg:15, name:"Sovereign's Edge"}, {atk:'normal', dmg:10, brittle:1, name:'Dread Command'}, {block:20, strength:2, name:'Iron Will'}][(t - 1) % 3];
      if(e.phase === 2){ const imps = alive().filter(m => m.key === 'imp').length;
        if(imps < 2 && t % 3 === 1) return {summon:'imp', block:12, name:'Call the Shadows'};
        return t % 2 === 0 ? {atk:'aoe', dmg:6, hits:2, burn:3, name:'Hellfire'} : {atk:'pierce', dmg:17, name:'Molten Cleave'}; }
      return t % 2 === 1 ? {block:25, strength:3, name:'Gathering Doom (Cataclysm next!)'} : {atk:'aoe', dmg:22, name:'Cataclysm'}; }},
  /* Gipfel: Aegis-Koloss */
  vaelor:  {id:'aegisboss', key:'aegis', name:'Vaelor, the Aegis Colossus', hp:140, boss:true,
    desc:'The guardian of the peaks raises an Aegis that absorbs damage. Its beam only fires while the Aegis holds – break it!',
    ai:e => { const t = e.turn, low = e.hp < e.maxHp / 2;
      if(t % 3 === 1) return {aegis:low ? 24 : 18, atk:'normal', dmg:8, name:'Raise Aegis'};
      if(t % 3 === 2) return {atk:'pierce', dmg:low ? 30 : 24, needsAegis:true, name:'Annihilation Beam'};
      return {atk:'front', dmg:10, hits:2, brittle:1, name:'Shield Bash'}; }},
  /* Wüste: der Sonnenfresser mit 3 Phasen */
  khepri:  {id:'khepri', key:'khepri', name:'Khepri, the Sun Devourer', hp:145, boss:true, phased:true, art:{body:'khepri', pal:'khepri', scale:1.9},
    desc:'A colossal scarab that swallowed the sun. At 2/3 HP it burrows and calls its brood, at 1/3 HP the eclipse begins.',
    ai:e => { const t = e.turn;
      if(e.phase === 1) return [{atk:'pierce', dmg:16, name:'Solar Beam'}, {atk:'aoe', dmg:7, burn:2, name:'Sun Flare'}, {block:22, name:'Golden Shell'}][(t - 1) % 3];
      if(e.phase === 2) return [{burrow:1, summon:'scarab', block:10, name:'Sand Tomb'}, {atk:'aoe', dmg:7, weak:1, name:'Quicksand'}, {atk:'front', dmg:20, name:'Emerge'}][(t - 1) % 3];
      return t % 2 ? {atk:'aoe', dmg:11, burn:2, name:'Eclipse'} : {atk:'front', dmg:24, leech:1, name:'Devour the Sun'}; }},
};
/* Boss-Phasen (bei 2/3 und 1/3 HP) */
const BOSS_PHASES = {
  boss:  {2:{name:'Wrath', desc:'Malgrath cleanses his wounds, gains 3 Strength and calls Shadow Imps.', enter:async e => { applyStatus(e, 'strength', 3); await sleep(250); for(let k = 0; k < 2 && alive().length < 5; k++) await summonMinion(e, 'imp'); }},
          3:{name:'Desperation', desc:'Malgrath shields himself, feeds on your blood and charges a Cataclysm every other turn.', enter:async e => { gainBlock(e, Math.round(30 * e.mult)); e.passive.lifesteal = 1; }}},
  khepri:{2:{name:'The Burrowing Sun', desc:'Khepri digs into the sand and calls her brood.', enter:async e => { for(let k = 0; k < 2 && alive().length < 5; k++) await summonMinion(e, 'scarab'); }},
          3:{name:'Eclipse', desc:'The sun goes dark. Khepri devours everything.', enter:async e => { applyStatus(e, 'strength', 3); e.passive.lifesteal = 1; }}},
};

/* ---------- Biome ---------- */
const BIOMES = {
  forest:  {name:'The Raging Woods', font:"'Uncial Antiqua', serif", color:'#a8ec7a', glow:'#3a8a2a',
    sub:'The forest has taken up arms. Every flower, bush and vine wants you gone.',
    affixes:['naturesHealing', 'verdantBloom', 'overgrowth'], minion:'sprout', boss:'morrgan',
    normals:['oakshield','thornhide','dewlily','mossmender','nightshade','hexroot','sunpetal','thistle','reedarcher','pinesniper','motherfern','sporeshaman','briarbrute','bramblefist','snapjaw'],
    elites:['thornwood','bloodbloom','briarblades','bramblegolem']},
  night:   {name:'The Eternal Night', font:"'Pirata One', serif", color:'#c8b4ff', glow:'#5a3a9a',
    sub:'The moon never sets here. The dead do not rest.',
    affixes:['bloodMoon', 'restlessDead', 'witchingHour'], minion:'nightbat', boss:'malgrath',
    normals:['bonebulwark','gravewarden','bloodacolyte','plaguenurse','gravehexer','moaningwraith','bonemage','banshee','skelarcher','rotcrossbow','necrophyte','batmother','ghoulravager','bloodbat','shade'],
    elites:['vampirelord','lichking','necromancer','phantomduel']},
  mountain:{name:'The Shattered Peaks', font:"'Germania One', serif", color:'#d8e2f0', glow:'#5a6a8a',
    sub:'Stone giants guard the passes. The dwarves of the deep do not welcome guests.',
    affixes:['stoneskin', 'rockslide', 'ironVeins'], minion:'pebble', boss:'vaelor',
    normals:['granitesentinel','dwarfshieldwall','runecleric','lichengolem','obsidianhex','deephexer','runepriest','magmagolem','dwarfxbow','boulderhurler','golemshaper','earthcaller','dwarfslayer','avalanchegolem','crystalgolem'],
    elites:['juggernaut','granitetitan','dwarfthane','runeshaman']},
  desert:  {name:'The Scorching Sands', font:"'Aladin', serif", color:'#ffd27a', glow:'#a8641a',
    sub:'Endless dunes under a merciless sun. Something moves beneath the sand.',
    affixes:['scorchingSun', 'sandstorm', 'shiftingSands'], minion:'scarab', boss:'khepri',
    normals:['cactusguard','scarabshield','oasisbloom','aloehealer','scorphexer','dustdjinn','suncactus','dustdevil','needlecactus','scorpstinger','broodworm','scarabcaller','saguarobrute','sandworm','burrower'],
    elites:['colossalworm','scarabqueen','cactuswarlord','miragedjinn']},
};
const BIOME_KEYS = Object.keys(BIOMES);
