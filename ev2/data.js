/* ===================== EVENT-GEGNER (Wilderer, Geister, Dämon, Kristallriese) ===================== */
Object.assign(EPAL, {
  poachTank:{m:'#d8a880', d:'#24180e', a:'#5a4a2e', a2:'#8a3a22', e:'#fff0c0'}, poachArch:{m:'#c89a70', d:'#1e140a', a:'#3a5a2a', a2:'#6a4a22', e:'#fff0c0'},
  poachAss:{m:'#b08a64', d:'#120c08', a:'#2a2a2e', a2:'#5a1a1a', e:'#ffd23a'}, poachLock:{m:'#c8a07a', d:'#1a1018', a:'#3a2244', a2:'#9a6ad8', e:'#d8a8ff'},
  demon:{m:'#8a1a1a', d:'#1a0404', a:'#3a0a0a', a2:'#ff7a1a', e:'#ffd23a'}, spiritbear:{m:'#4a8a8a', d:'#0e2a2a', a:'#9ae8e0', a2:'#2a5a5a', e:'#d8fff8'},
});
Object.assign(BODY, {
  /* Wilderer: Mensch mit Kapuze, Umhang, Stiefeln (P.m Haut, P.a Kleidung, P.a2 Umhang/Akzent) */
  poacher:P => ({svg:`${sh(60,30)}<path d="M48 108 L44 140 M72 108 L76 140" stroke="${P.a}" stroke-width="11" stroke-linecap="round"/>
    <path d="M36 142 h16 M68 142 h16" stroke="#2a1a0e" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 70 Q60 58 90 70 L96 124 Q60 132 24 124Z" fill="${P.a2}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M40 70 Q60 62 80 70 L82 114 L38 114Z" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/>
    <rect x="38" y="98" width="44" height="7" fill="#3a2414" stroke="${P.d}" stroke-width="1.5"/><rect x="56" y="96" width="9" height="11" rx="2" fill="#b8a060" stroke="${P.d}"/>
    <path d="M70 104 q8 2 8 10 q-6 4 -12 0z" fill="#6a4a2a" stroke="${P.d}" stroke-width="1.5"/>
    <path d="M42 76 Q24 84 18 100" stroke="${P.a}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M78 76 Q96 84 102 100" stroke="${P.a}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="18" cy="102" r="6" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/><circle cx="102" cy="102" r="6" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/>
    <path d="M36 64 Q34 26 60 22 Q86 26 84 64 Q72 74 60 74 Q48 74 36 64Z" fill="${P.a2}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M44 58 Q46 38 60 36 Q74 38 76 58 Q68 66 60 66 Q52 66 44 58Z" fill="${P.m}" stroke="${P.d}" stroke-width="1.5"/>
    <path d="M44 50 Q60 40 76 50 L76 44 Q60 34 44 44Z" fill="${P.d}" opacity=".55"/>
    ${EYE(53, 51, 2.6, P.e)}${EYE(67, 51, 2.6, P.e)}<path d="M52 61 q8 4 16 0" stroke="${P.d}" stroke-width="2" fill="none"/><path d="M46 58 q14 10 28 0 l-2 6 q-12 6 -24 0z" fill="#5a3a22" opacity=".8"/>`,
    f:[18, 102], b:[102, 102], h:[60, 22]}),
  /* Dämon: Hörner, Flügel, glühende Risse */
  demon:P => ({svg:`${sh(60,38)}<path d="M38 70 Q0 40 2 92 Q14 78 30 88 Q22 70 38 70Z M82 70 Q120 40 118 92 Q106 78 90 88 Q98 70 82 70Z" fill="${P.a}" stroke="${P.d}" stroke-width="2.5"/>
    <path d="M14 60 L30 84 M106 60 L90 84" stroke="${P.d}" stroke-width="2" opacity=".6"/>
    <path d="M46 112 L40 142 M74 112 L80 142" stroke="${P.m}" stroke-width="13" stroke-linecap="round"/><path d="M32 144 h14 M74 144 h14" stroke="${P.d}" stroke-width="6" stroke-linecap="round"/>
    <path d="M32 68 Q60 54 88 68 L84 118 Q60 128 36 118Z" fill="${P.m}" stroke="${P.d}" stroke-width="3"/>
    <path d="M48 80 L56 96 L50 110 M72 78 L64 94 L70 108" stroke="${P.a2}" stroke-width="2.4" fill="none" opacity=".9"/>
    <path d="M36 74 Q18 84 14 102" stroke="${P.m}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M84 74 Q102 84 106 102" stroke="${P.m}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M8 102 l6 -4 l6 4 l-2 6 h-8z M100 102 l6 -4 l6 4 l-2 6 h-8z" fill="${P.d}"/>
    <circle cx="60" cy="48" r="20" fill="${P.m}" stroke="${P.d}" stroke-width="3"/>
    <path d="M44 36 Q30 22 34 8 Q42 24 50 30Z M76 36 Q90 22 86 8 Q78 24 70 30Z" fill="#2a2420" stroke="${P.d}" stroke-width="2"/>
    ${EYE(52, 46, 3.4, P.e)}${EYE(68, 46, 3.4, P.e)}<path d="M50 58 l4 4 l3 -4 l3 4 l3 -4 l4 4 l3 -4" stroke="#fff" stroke-width="2" fill="none"/>`,
    f:[14, 104], b:[106, 104], h:[60, 26]}),
});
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
const EV_SPIRIT_BEAR = {key:'bearform', name:'Spirit of the Bear', hp:[80,92], cls:'tank', ecls:'tank', passive:{},
  desc:'One of Morrgan\'s shapes, roaming without him. Slow, heavy and stubborn.',
  ai:e => e.turn % 3 === 1 ? {atk:'front', dmg:12, name:'Crushing Paw'} : e.turn % 3 === 2 ? {block:14, taunt:1, name:'Stand Your Ground'} : {atk:'front', dmg:12, block:6, name:'Maul'}};
const EV_DEMON = {id:'demon', key:'b_demon', name:'Hollow Crown Demon', hp:110, passive:{},
  desc:'You refused his bargain. He only strikes the front – but every round he grows stronger.',
  ai:e => ({atk:'front', dmg:9 + 3 * (e.turn - 1), strength:e.turn > 1 ? 1 : 0, name:['Claw', 'Rend', 'Crush', 'Devour', 'Unmake'][Math.min(4, e.turn - 1)]})};
SVG.b_demon = enemyArt({body:'demon', pal:'demon', scale:1.15});
const EV_CRYSTAL_GIANT = {key:'b_crystalgolem', name:'Crystal Giant', hp:[78,90], passive:{armor:3},
  desc:'Half-buried and very much awake. Armor 3.',
  ai:e => e.turn % 2 ? {atk:'front', dmg:11, name:'Crystal Fist'} : {atk:'splash', dmg:6, name:'Refract'}};
