/* === ENTWURF Beschwörungen von Bossen/Elites (die es beim Normalgegner-Grafiker nicht gibt) ===
   Dort schon vorhanden (tools/enemy_art_draft, enemyArt2): Sprout (Bloodbloom), Night Bat (Vampire Lord), Pebble Golem (Thane), Scarab (Scarab Queen/Khepri).
   Hier neu: Raised Bones (Necromancer), Shadow Imp (Malgrath), Sun-Roller (Khepri Phase 2, st.sunless), Royal Scarab (aus den Eiern der Queen).
   Schildträger (Thane), Phylactery (Lich), Scarab Egg (Queen), Vine Seed (Twins) und Mirage (Djinn) liegen bei ihrem Elite. */
(() => {
const {anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

/* ---------------- Raised Bones ---------------- */
EBA_ART.bones = (st = {}) => { const id = uid('rb', st), BN = '#ece4cc', GR = '#7cff4a';
  const d = defs(lg(id + 'b', '#fbf6e4', '#bcae8a', false) + glowG(id + 'gg', GR, .8) + lg(id + 'rs', '#c8b8a0', '#6a5a48', false) + lg(id + 'sh', '#8a5a30', '#3a200c'));
  const bone = (dd, w = 4.4) => limb(dd, w, `url(#${id}b)`);
  const legs = bone('M50 108 L46 128 L44 146') + bone('M64 108 L68 128 L72 146') + E(42, 148, 7, 3, BN, 1.4) + E(74, 148, 7, 3, BN, 1.4);
  const pelvis = P('M46 102 Q57 96 68 102 L66 112 Q57 116 48 112Z', `url(#${id}b)`, 1.8);
  const spine = bone('M57 100 L57 64', 3.4) + [70, 78, 86].map(y => `<path d="M44 ${y} Q57 ${y - 5} 70 ${y}" stroke="${OL}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M44 ${y} Q57 ${y - 5} 70 ${y}" stroke="${BN}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');
  const backArm = bone('M68 64 L80 82 L86 96', 3.6) + C(87, 98, 3.4, BN, 1.2);
  const shieldS = C(90, 96, 13, `url(#${id}sh)`, 2) + C(90, 96, 4, '#8a8a90', 1.2) + line('M80 90 L100 102', '#2a1406', 1.2, .8);
  const skull = P('M42 46 Q40 24 58 22 Q76 24 74 46 Q72 56 66 58 L50 58 Q44 56 42 46Z', `url(#${id}b)`, 2.2) + glow(51, 42, 8, id + 'gg') + glow(65, 42, 8, id + 'gg')
    + P('M46 38 Q51 34 56 40 Q55 47 50 47 Q46 45 46 38Z', '#14100a', 1.2) + P('M60 40 Q65 34 70 38 Q70 45 66 47 Q61 47 60 40Z', '#14100a', 1.2) + C(51, 42, 1.8, GR, 0) + C(65, 42, 1.8, GR, 0)
    + P('M56 49 L58 52 L60 49Z', '#14100a', .8) + `<path d="M50 56 L66 56 M53 54 v4 M57 54 v4 M61 54 v4" stroke="${OL}" stroke-width="1"/>` + hl('M46 30 Q50 26 56 25', .3);
  const sword = `<g transform="translate(34 92) rotate(-30)">${P('M-2.4 0 L-2.4 -46 L0 -52 L2.4 -46 L2.4 0Z', `url(#${id}rs)`, 1.6)}${line('M-1 -8 l2 -4 M0 -24 l2 -3', '#5a3a20', 1)}${P('M-8 0 L8 0 L7 4 L-7 4Z', '#6a4a2a', 1.4)}${P('M-1.6 4 L1.6 4 L1.6 14 L-1.6 14Z', '#3a2410', 1.2)}</g>`;
  const frontArm = bone('M46 64 L36 80 L34 92', 3.6) + C(34, 93, 3.4, BN, 1.2);
  return svg(116, 156, d + shadow(58, 150, 30, 4) + backArm + shieldS + legs + pelvis + spine + skull + frontArm + sword + anc('bone', 57, 78));
};
EBA_KEYS.bones = 'bones';
EBA_STATES.bones = [['Raised Bones', {}]];

/* ---------------- Shadow Imp (Malgrath) ---------------- */
EBA_ART.imp = (st = {}) => { const id = uid('si', st), VI = '#b45cff';
  const d = defs(lg(id + 'b', '#6a4a9a', '#241038', false) + lg(id + 'w', '#4a2a6a', '#140620') + glowG(id + 'eg', VI, .85) + glowG(id + 'fg', '#c87aff', .7));
  const wing = (flip) => `<g transform="translate(60 54) scale(${flip} 1)">${P('M0 0 Q22 -30 50 -24 L42 -14 L50 -6 L38 -2 L42 8 L26 4 Q12 8 0 8Z', `url(#${id}w)`, 2)}${line('M4 2 L44 -20 M6 4 L40 -4 M8 6 L32 6', '#8a5ac8', 1, .6)}</g>`;
  const body = P('M46 54 Q60 44 74 54 Q80 76 70 92 Q60 98 50 92 Q40 76 46 54Z', `url(#${id}b)`, 2.2) + P('M52 62 Q60 58 68 62 Q66 80 60 84 Q54 80 52 62Z', '#8a6ab8', 0, ' opacity=".5"');
  const tail = `<path d="M70 88 Q92 96 96 80 Q98 72 104 74" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M70 88 Q92 96 96 80 Q98 72 104 74" stroke="#3a1a5a" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + P('M102 68 L112 74 L102 80Z', '#3a1a5a', 1.4);
  const legs = limb('M54 92 L50 106', 4, '#3a1a5a') + limb('M66 92 L70 106', 4, '#3a1a5a') + spike(50, 106, 160, 5, 3, '#1a0a2a') + spike(70, 106, 160, 5, 3, '#1a0a2a');
  const head = C(60, 40, 16, `url(#${id}b)`, 2.2) + P('M46 32 L38 14 L52 28Z', '#e8dcc8', 1.6) + P('M74 32 L82 14 L68 28Z', '#e8dcc8', 1.6) + P('M44 40 L32 36 L44 46Z', `url(#${id}b)`, 1.6)
    + glow(53, 40, 7, id + 'eg') + glow(67, 40, 7, id + 'eg') + E(53, 40, 3.4, 2.6, VI, 1) + E(67, 40, 3.4, 2.6, VI, 1) + C(52, 40, 1.2, '#fff', 0) + C(66, 40, 1.2, '#fff', 0)
    + `<path d="M52 50 Q60 46 68 50" stroke="${OL}" stroke-width="1.8" fill="none"/>` + teeth(54, 49, 12, 3, '#f0e6d8', 3);
  const claws = limb('M48 60 Q36 66 30 60', 3.6, '#3a1a5a') + glow(28, 58, 10, id + 'fg') + `<path d="M24 54 Q28 46 32 54 Q34 50 34 58 Q28 64 24 58Z" fill="#c87aff" stroke="${OL}" stroke-width="1.2"/>` + limb('M72 60 Q82 66 84 74', 3.6, '#3a1a5a');
  return svg(120, 124, d + shadow(60, 118, 22, 3) + wing(-1) + wing(1) + tail + legs + body + head + claws);
};
EBA_KEYS.imp = 'imp';
EBA_STATES.imp = [['Shadow Imp', {}]];

/* ---------------- Sun-Roller (Khepri, Phase 2) ---------------- */
EBA_ART.sunroller = (st = {}) => { const id = uid('sr', st), sl = st.sunless;
  const LA = '#2c4cb0', GD = '#f2c23a';
  const d = defs(lg(id + 's', '#4a6ad8', LA, true, '#14245e') + lg(id + 'gd', '#ffe58a', '#c8901e') + rg(id + 'sun', sl ? '#a8a8b0' : '#fff6c0', sl ? '#4a4a56' : '#ffb21a', .45, .4, .7) + glowG(id + 'sg', '#ffd23a', sl ? 0 : .6) + lg(id + 'lg', '#2a3460', '#0e1430'));
  const legC = `url(#${id}lg)`, leg = dd => limb(dd, 4, legC);
  const ball = glow(30, 72, 30, id + 'sg') + C(30, 72, 20, `url(#${id}sun)`, 2.4) + `<circle cx="30" cy="72" r="14" fill="none" stroke="${sl ? '#3a3a44' : '#e08a10'}" stroke-width="1.2" opacity=".6"/>`
    + (sl ? `<path d="M36 62 A10 10 0 1 0 38 82 A8 8 0 1 1 36 62Z" fill="#d8dce8" stroke="${OL}" stroke-width="1"/>` : hl('M18 66 Q20 58 28 55', .3));
  const legs = leg('M70 82 L62 98') + leg('M84 84 L86 98') + leg('M96 80 L106 96') + leg('M60 70 Q50 64 46 60') + leg('M62 76 Q52 78 48 80');
  /* Käfer steht kopfüber am Ball (Hinterbeine schieben) */
  const shell = P('M54 70 Q58 46 82 44 Q104 46 108 66 Q106 86 82 88 Q60 88 54 70Z', `url(#${id}s)`, 2.2) + `<path d="M84 44 Q84 66 82 88" stroke="${OL}" stroke-width="1.6"/>` + line('M60 76 Q82 84 104 74', GD, 1.4, .9) + hl('M64 56 Q72 48 82 47', .22);
  const head = P('M56 66 Q46 60 44 70 Q46 80 56 78Z', `url(#${id}gd)`, 1.8) + C(52, 68, 2, '#3ad0c0', 0);
  return svg(120, 104, d + shadow(64, 100, 48, 4) + ball + legs + shell + head);
};
EBA_STATES.sunroller = [['Sun-Roller', {}], ['Sunless', {sunless:1}]];

/* ---------------- Royal Scarab (aus den Eiern der Scarab Queen) ---------------- */
EBA_ART.royalscarab = (st = {}) => { const id = uid('rsc', st), TQ = '#3ad0c0';
  const d = defs(lg(id + 's', '#7ae8dc', '#2fc4b8', true, '#126a6e') + lg(id + 'gd', '#ffe58a', '#c8901e') + lg(id + 'lg', '#2a3a78', '#0c1438') + glowG(id + 'tg', TQ, .7));
  const legC = `url(#${id}lg)`, leg = dd => limb(dd, 4.4, legC);
  const legs = leg('M50 78 Q40 88 34 100') + leg('M70 82 L70 102') + leg('M88 78 Q98 88 104 100');
  const shell = P('M36 70 Q38 40 70 36 Q100 40 104 70 Q100 90 70 92 Q40 90 36 70Z', `url(#${id}s)`, 2.4) + `<path d="M70 36 L70 92" stroke="${OL}" stroke-width="1.8"/>` + line('M42 76 Q70 86 100 76', '#e8c050', 1.6, .9) + line('M48 56 Q58 50 66 54 M74 54 Q84 50 94 58', TQ, 1.4, .8) + hl('M46 54 Q54 44 66 41', .22);
  /* Skarabäus-Kopf: Kopfschild (Clypeus) mit gezacktem Vorderrand, zangenartige Mandibeln unten, kurze Keulenfühler */
  const club = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${[-3, 0, 3].map(o => E(x + o * .2, y + o, 3.6, 1.5, '#f2c23a', 1.1)).join('')}</g>`;
  const head = limb('M20 60 Q14 54 13 46', 1.8, '#c8901e') + club(12, 43, -20)
    + P('M27 78 Q17 82 12 90 Q14 93 17 91 Q19 85 28 82Z', '#0c1438', 1.5)
    + P('M21 74 Q9 74 3 82 Q3 86 7 86 Q7 80 13 79 Q17 78 22 79Z', `url(#${id}lg)`, 1.6) + line('M19 75 Q10 76 6 81', '#e8c050', 1, .75)
    + P('M40 56 Q32 46 22 49 L8 50 L15 55 L4 57 L14 61 L3 64 L14 67 L6 72 L16 72 Q20 80 30 80 Q40 78 40 68Z', `url(#${id}lg)`, 2.2)
    + line('M10 51 L15 55 M6 57 L14 61 M5 64 L14 67 M8 71 L16 72', '#e8c050', 1.3, .85) + line('M22 52 Q26 64 22 76', '#3a4c9a', 1.2, .6)
    + glow(28, 63, 7, id + 'tg') + E(28, 63, 3.6, 3, TQ, 1.2) + `<path d="M22 57 L34 61" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>` + hl('M26 52 Q32 50 37 54', .25)
    + `<g transform="translate(30 50)">${P('M-9 0 L-10 -10 L-5 -5 L0 -13 L5 -5 L10 -10 L9 0Z', `url(#${id}gd)`, 1.6)}${C(0, -4, 1.8, TQ, .8)}</g>`;
  return svg(112, 108, d + shadow(62, 102, 44, 4) + legs + shell + head);
};
EBA_STATES.royalscarab = [['Royal Scarab', {}]];
})();
