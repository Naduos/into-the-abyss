/* ===== Clockwork Citadel – PHASE 2 (06.12.): 16 normale Gegner + Diener Drone (Design tools/biome_citadel.md, Abschnitte 2 und 3) =====
   Eingefügt von ev2/citadel_enemies.py direkt VOR "const BT = {};" -> die normale Schleife baut SVG['b_<key>'], BT[<key>] und MINIONS.drone.
   Figuren: ev2/c30/eart/enemy/citadel.js (Körper 'cit_<key>'), Angriffs-/Todes-Animationen + Klänge + Rust-Absicht: ev2/c30/citadel_fx.js.
   Werte = Basiswerte (1. Biom, 1 Held); up-Stufen wie bei den anderen Biomen über die K-Bausteine.
   rust:n im Move = n Rust auf die Ziele (eigene Move-Eigenschaft, Absicht + Anwendung in citadel_fx.js). */
const CIT_NORMALS = ['brassgolem','gatehouse','sawrunner','pistonbrute','clockspider','springheel','rivetgunner','harpooner',
  'rustalchemist','smogweaver','teslacoil','boilerimp','workmaster','assemblyline','oilcan','steammedic'];
{ const ca = k => ({body:'cit_' + k, pal:'citadel'});
  Object.assign(BIOME_ENEMIES, {
  /* ============ DIE UHRWERK-ZITADELLE ============ */
  brassgolem:   {name:'Brass Golem', cls:'tank', hp:[30,35], passive:{armor:2}, art:ca('brassgolem'),
    moves:[K.wall('Brass Bulwark', 8, {bulwark:20}), K.taunt('Clang!', 6), K.atk('Hammer Arm', F(10))]},
  gatehouse:    {name:'Gatehouse Automaton', cls:'tank', hp:[28,33], art:ca('gatehouse'),
    moves:[K.wall('Shutters Down', 10), K.taunt('Halt!', 5), K.atk('Portcullis Slam', F(9, {brittle:1}))]},
  sawrunner:    {name:'Sawrunner', cls:'berserker', hp:[29,34], art:ca('sawrunner'),
    moves:[K.atk('Buzzsaw', F(13), 3), K.atk('Saw Frenzy', F(4, {hits:3})), K.buff('Rev Up', {block:4, strength:1})]},
  pistonbrute:  {name:'Piston Brute', cls:'berserker', hp:[32,37], art:ca('pistonbrute'),
    moves:[K.atk('Piston Slam', F(14), 3), K.atk('Double Stroke', F(7, {hits:2})), K.atk('Ramrod', P(11))]},
  clockspider:  {name:'Clockwork Spider', cls:'assassin', hp:[19,23], art:ca('clockspider'),
    moves:[K.atk('Needle Bite', B(12), 3), K.atk('Wire Snare', B(5, {weak:1, cd:3})), mv('Skitter into the Gears', {block:4, vanish:1, cd:3}, 1)]},
  springheel:   {name:'Spring-Heel Stalker', cls:'assassin', hp:[20,24], art:ca('springheel'),
    moves:[K.atk('Spring Leap', B(13), 3), K.atk('Rusty Shiv', N(7, {rust:2})), mv('Smoke Puff', {block:4, vanish:1, cd:3}, 1)]},
  rivetgunner:  {name:'Rivet Gunner', cls:'archer', hp:[15,18], art:ca('rivetgunner'),
    moves:[K.atk('Rivet Shot', N(12)), K.atk('Through-Rivet', P(11)), K.atk('Rivet Spray', SP(3), 1)]},
  harpooner:    {name:'Steam Harpooner', cls:'archer', hp:[16,19], art:ca('harpooner'),
    moves:[K.atk('Harpoon', N(12)), K.atk('Chain Harpoon', P(10)), K.atk('Scattershot', SP(4), 1)]},
  rustalchemist:{name:'Rust Alchemist', cls:'warlock', hp:[14,18], art:ca('rustalchemist'),
    moves:[K.curse('Corroding Mist', {atk:'aoe', rust:2}), K.atk('Acid Flask', SP(6, {rust:1})), K.atk('Vial Toss', N(9))]},
  smogweaver:   {name:'Smog Weaver', cls:'warlock', hp:[15,18], art:ca('smogweaver'),
    moves:[K.curse('Choking Smog', {atk:'aoe', poison:1}), K.atk('Soot Splash', SP(6, {weak:1})), K.atk('Gas Jet', N(9))]},
  teslacoil:    {name:'Tesla Coil', cls:'mage', hp:[13,17], art:ca('teslacoil'),
    moves:[K.atk('Arc Storm', A(5)), K.atk('Lightning Arc', N(12)), K.buff('Capacitor', {block:6, strength:1})]},
  boilerimp:    {name:'Boiler Imp', cls:'mage', hp:[14,17], art:ca('boilerimp'),
    moves:[K.atk('Scald', A(5, {burn:1})), K.atk('Steam Bolt', N(11)), K.wall('Pressure Valve', 7)]},
  workmaster:   {name:'Workmaster', cls:'summoner', hp:[16,20], art:ca('workmaster'),
    moves:[K.summon('Assemble Drone', 'drone', {block:4}), K.atk('Wrench Throw', N(9)), mv('Tune-Up', {block:4, rallyStr:1, up:[{block:3}, {block:2}, {block:4}]}, 2)]},
  assemblyline: {name:'Assembly Line', cls:'summoner', hp:[17,20], art:ca('assemblyline'),
    moves:[K.summon('Print Drone', 'drone'), K.atk('Spark Shower', A(4)), K.atk('Conveyor Slam', N(10))]},
  oilcan:       {name:'Oilcan Mechanic', cls:'healer', hp:[14,17], art:ca('oilcan'),
    moves:[K.heal('Oil Up', 9, {cleanse:1}), K.cleanse('Grease the Gears'), K.atk('Spanner Tap', N(7))]},
  steammedic:   {name:'Steam Medic', cls:'healer', hp:[15,18], art:ca('steammedic'),
    moves:[K.healAll('Warm Steam', 4, {up:[{heal:3}, {heal:2, cleanse:1}, {heal:4}]}), K.purge('Descale'), K.atk('Bellows Puff', SP(5))]},
  drone:        {name:'Drone', cls:'archer', minion:true, hp:[8,11], art:{...ca('drone'), scale:.72},
    moves:[K.atk('Zap', N(5)), K.atk('Needle Drop', P(4)), mv('Hover', {block:4}, 1)]},
  });
  /* Biom-Eintrag (Phase 1) – falls schon da, Listen hier setzen; citadel_fx.js setzt sie zur Sicherheit noch einmal */
  if(typeof BIOMES !== 'undefined' && BIOMES.citadel){ BIOMES.citadel.normals = CIT_NORMALS.slice(); BIOMES.citadel.minion = 'drone'; }
}
