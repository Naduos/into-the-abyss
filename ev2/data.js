/* ===================== EVENT-GEGNER (Wilderer, Geister, Dämon, Kristallriese) ===================== */
Object.assign(EPAL, {
  poachTank:{m:'#d8a880', d:'#24180e', a:'#5a4a2e', a2:'#8a3a22', e:'#fff0c0'}, poachArch:{m:'#c89a70', d:'#1e140a', a:'#3a5a2a', a2:'#6a4a22', e:'#fff0c0'},
  poachAss:{m:'#b08a64', d:'#120c08', a:'#2a2a2e', a2:'#5a1a1a', e:'#ffd23a'}, poachLock:{m:'#c8a07a', d:'#1a1018', a:'#3a2244', a2:'#9a6ad8', e:'#d8a8ff'},
});
/* 05.12.: alte Wilderer-/Dämon-Körper entfernt – Figuren in c30/eart/elite/events.js */
Object.assign(BIOME_ENEMIES, {
  poachbrute:  {name:'Poacher Brute', cls:'tank', hp:[30,35], art:{body:'poacher', pal:'poachTank', weapon:'club', off:'shieldRound'},
    desc:'A poacher with a stolen shield and a heavy club.',
    moves:[K.wall('Hide Behind Shield', 10), K.taunt('Come Get Some', 6), K.atk('Club Smash', F(10)), K.atk('Bash', N(8))]},
  poacharcher: {name:'Poacher Marksman', cls:'archer', hp:[15,18], art:{body:'poacher', pal:'poachArch', weapon:'bow'},
    desc:'Shoots anything that moves – stags, spirits or heroes.',
    moves:[K.atk('Aimed Shot', N(12)), K.atk('Barbed Arrow', P(10)), K.atk('Arrow Rain', A(3), 1)]},
  poachknife:  {name:'Poacher Cutthroat', cls:'assassin', hp:[19,23], art:{body:'poacher', pal:'poachAss', weapon:'twinBlades'},
    desc:'Skins prey for a living. Prefers it still breathing.',
    moves:[K.atk('Skinning Knife', B(12)), K.atk('Flay', B(5, {hits:2})), K.atk('Dirty Cut', N(7, {poison:2})),
      mv('Into the Brush', {block:4, vanish:1, cd:3}, 1)]},
  poachhex:    {name:'Poacher Hedge-Witch', cls:'warlock', hp:[15,18], art:{body:'poacher', pal:'poachLock', weapon:'staffSkull'},
    desc:'Brews curses from what the others leave behind.',
    moves:[K.curse('Rotten Charm', {weak:1, brittle:1}), K.atk('Bone Splash', SP(6, {poison:1})), K.atk('Hex Bolt', N(9))]},
});
/* Geist des Bären (Spirit Hunt) und Kristallriese (Crystal Golem: Smash it) – eigene Vorlagen ohne Pool */
const EV_SPIRIT_BEAR = {key:'b_spiritbear', name:'Spirit of the Bear', hp:[80,92], cls:'tank', ecls:'tank', passive:{},
  desc:'One of Morrgan\'s shapes, roaming without him. Slow, heavy and stubborn.',
  ai:e => e.turn % 3 === 1 ? {atk:'front', dmg:12, name:'Crushing Paw'} : e.turn % 3 === 2 ? {block:14, taunt:1, name:'Stand Your Ground'} : {atk:'front', dmg:12, block:6, name:'Maul'}};
const EV_DEMON = {id:'demon', key:'b_demon', name:'Hollow Crown Demon', hp:110, passive:{},
  desc:'You refused his bargain. He only strikes the front – but every round he grows stronger.',
  ai:e => ({atk:'front', dmg:9 + 3 * (e.turn - 1), strength:e.turn > 1 ? 1 : 0, name:['Claw', 'Rend', 'Crush', 'Devour', 'Unmake'][Math.min(4, e.turn - 1)]})};
const EV_CRYSTAL_GIANT = {key:'b_crystalgiant', name:'Crystal Giant', hp:[78,90], passive:{armor:3},
  desc:'Half-buried and very much awake. Armor 3.',
  ai:e => e.turn % 2 ? {atk:'front', dmg:11, name:'Crystal Fist'} : {atk:'splash', dmg:6, name:'Refract'}};
