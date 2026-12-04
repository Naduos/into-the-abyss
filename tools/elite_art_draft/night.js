/* === ENTWURF Elites „The Eternal Night“: Vampire Lord, Lich King (+ Phylactery), Necromancer, Phantom Duelist ===
   Vampire Lord: st.fill 0–3 (Blutkelch-Füllstand), st.spill = Kelch kippt.
   Lich King: Seelenfaden nach hinten zum Phylactery; st.hollow = Hollow (durchscheinend), st.free = Phylactery zerbrochen (Faden gerissen).
   Phylactery (eigene Objekt-Einheit): st.crack 0–2.
   Necromancer: st.bones 0 = keine Skelette (keine Fäden), sonst grüne Fäden nach vorn zu den Bones.
   Phantom Duelist: st.phase = Phantom-Runde (durchscheinend, Nebelschweif), sonst fest mit leuchtendem Riss (Exposed). */
(() => {
const {OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

/* ---------------- Vampire Lord ---------------- */
EBA_ART.vampirelord = (st = {}) => { const id = uid('vl', st), F = st.fill == null ? 1 : st.fill, sp = st.spill;
  const RD = '#a8142a', RDD = '#4a0410', BK = '#221a26', SK = '#e6e0ea';
  const d = defs(lg(id + 'cp', '#2a1a2a', '#0e080e') + lg(id + 'ci', '#c8203a', '#5a0614') + lg(id + 'su', '#3a3040', '#141018', false) + lg(id + 'sk', '#f4f0f6', '#c4bccc', false)
    + lg(id + 'gd', '#ffe08a', '#b07a1a') + lg(id + 'bl', '#e8203a', '#7a0618') + glowG(id + 'eg', '#ff2a3a', .8));
  /* Fledermausflügel-Umhang */
  const cape = P('M58 70 Q30 80 16 120 L24 118 L18 150 L32 140 L30 176 L46 160 L52 206 L120 206 L126 160 L142 176 L140 140 L154 150 L148 118 L156 120 Q140 80 112 70Z', `url(#${id}cp)`, 2.4)
    + P('M62 78 Q40 92 30 124 L36 122 L32 146 L42 140 L42 168 L54 156 L58 200 L112 200 L116 156 L128 168 L128 140 L138 146 L134 122 L140 124 Q130 92 108 78Z', `url(#${id}ci)`, 1.6)
    + line('M44 104 L54 196 M126 104 L116 196', RDD, 1.4, .7);
  const legs = P('M66 160 L62 204 L82 204 L84 162Z', `url(#${id}su)`, 2) + P('M88 162 L90 204 L110 204 L104 160Z', `url(#${id}su)`, 2) + P('M58 204 L84 204 L84 210 L56 210Z', '#0e0a10', 1.6) + P('M88 204 L114 204 L114 210 L88 210Z', '#0e0a10', 1.6);
  const body = P('M62 80 Q86 72 108 80 L112 164 Q86 170 60 164Z', `url(#${id}su)`, 2.4) + P('M78 80 L86 120 L94 80Z', '#f0eaf0', 1.6) + P('M82 84 L86 100 L90 84Z', RD, 1) + C(86, 104, 3, RD, 1.2)
    + line('M86 122 L86 160', '#0a080c', 1.4) + [130, 142, 154].map(y => C(90, y, 1.6, '#b0a080', 0)).join('') + hl('M66 90 Q64 120 66 150', .18);
  /* hoher Kragen */
  const collar = P('M54 80 Q46 50 56 36 Q66 56 72 70 L100 70 Q106 56 116 36 Q126 50 118 80 Q100 70 86 72 Q72 70 54 80Z', `url(#${id}ci)`, 2.2) + P('M58 76 Q52 54 58 44 Q64 60 70 70Z', '#2a0810', 0);
  const head = P('M70 62 Q66 36 86 30 Q106 36 102 62 Q96 76 86 78 Q76 76 70 62Z', `url(#${id}sk)`, 2.4) + P('M66 46 Q70 20 86 18 Q104 20 106 46 Q100 36 92 34 L86 44 L80 34 Q72 36 66 46Z', '#14101a', 2)
    + glow(78, 52, 7, id + 'eg') + glow(94, 52, 7, id + 'eg') + eye(78, 52, 3.6, '#e8203a') + eye(94, 52, 3.6, '#e8203a')
    + `<path d="M80 66 Q86 63 92 66" stroke="${OL}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` + P('M81 65.5 L82.5 71 L84 66Z', '#fff', .9) + P('M88 66 L89.5 71 L91 65.5Z', '#fff', .9)
    + P('M70 50 L66 44 L72 46Z', `url(#${id}sk)`, 1.4) + P('M102 50 L106 44 L100 46Z', `url(#${id}sk)`, 1.4);
  const backArm = limb('M106 88 Q118 112 112 132', 7, `url(#${id}su)`) + P('M108 130 l4 10 M112 130 l4 9 M116 128 l3 8', 'none', 1.4) + E(112, 132, 5, 5, SK, 1.6);
  /* Blutkelch, Füllstand 0–3 */
  const lvY = [0, 7, 3, -1][F], rot = sp ? -38 : 0;
  const chalice = `<g transform="translate(40 112) rotate(${rot}) scale(1.5)">` + P('M-14 -16 Q-14 4 0 6 Q14 4 14 -16Z', `url(#${id}gd)`, 2)
    + (F ? `<path d="M${-13 + (8 - lvY) * .1} ${lvY - 6} Q0 ${lvY - 3} ${13 - (8 - lvY) * .1} ${lvY - 6} Q13 4 0 5 Q-13 4 ${-13 + (8 - lvY) * .1} ${lvY - 6}Z" fill="url(#${id}bl)"/>` + E(0, lvY - 6, 12.5 - (8 - lvY) * .12, 2.2, '#ff4a5a', .8) : '')
    + E(0, -16, 14, 3.4, 'none', 2) + P('M-2 6 L2 6 L3 18 L-3 18Z', `url(#${id}gd)`, 1.6) + E(0, 20, 9, 3, `url(#${id}gd)`, 1.6) + C(0, -6, 2.4, '#e8203a', 1)
    + hl('M-10 -12 Q-9 -2 -4 2', .3) + `</g>`;
  const spill = sp ? `<path d="M26 104 Q16 112 18 128 Q20 140 14 150" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M26 104 Q16 112 18 128 Q20 140 14 150" stroke="#c8203a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    + [[10, 162, 3], [22, 170, 2.4], [6, 178, 2], [18, 186, 2.6]].map(([x, y, r]) => C(x, y, r, '#c8203a', 1.2)).join('') + E(16, 204, 14, 3, '#8a0a1e', 1.2) : '';
  const frontArm = limb('M66 88 Q48 100 44 122', 7, `url(#${id}su)`) + E(44, 124, 5.5, 5, SK, 1.6);
  return svg(170, 216, d + shadow(86, 208, 54, 6) + cape + legs + body + backArm + collar + head + frontArm + chalice + spill);
};
EBA_KEYS.vampirelord = 'vampire';
EBA_STATES.vampirelord = [['Kelch leer', {fill:0}], ['1/3', {fill:1}], ['2/3', {fill:2}], ['voll', {fill:3}], ['Spill', {fill:1, spill:1}]];

/* ---------------- Lich King ---------------- */
EBA_ART.lichking = (st = {}) => { const id = uid('lk', st), hol = st.hollow, free = st.free;
  const RB = '#2c2a5a', RBD = '#14122e', VI = '#7a5ad8', BN = '#e8e6f0', IC = '#8ae8ff', SG = '#6aff8a';
  const d = defs(lg(id + 'r', '#4a3c8a', RB, false, RBD) + lg(id + 'rd', '#3a2e6a', '#100c24') + lg(id + 'b', '#f4f4fa', '#b4b0c8', false) + lg(id + 'gd', '#ffe08a', '#b07a1a') + lg(id + 'ic', '#e8fcff', '#5ac8e8')
    + glowG(id + 'eg', IC, .85) + glowG(id + 'og', '#5ab8ff', .7) + glowG(id + 'sg', SG, .6));
  /* Seelenfaden zum Phylactery (hinter ihm, rechts) */
  const thread = free ? `<path d="M100 104 Q118 112 128 104" stroke="${SG}" stroke-width="1.6" fill="none" opacity=".5" stroke-dasharray="3 4"/>` + [[134, 100], [142, 108], [150, 98]].map(([x, y]) => C(x, y, 1.6, SG, 0, ' opacity=".5"')).join('')
    : glow(96, 106, 10, id + 'sg') + `<path d="M96 106 Q130 96 150 118 Q160 130 172 124" stroke="${SG}" stroke-width="2.4" fill="none" opacity=".85"/><path d="M96 106 Q130 96 150 118 Q160 130 172 124" stroke="#e0ffe8" stroke-width=".8" fill="none"/>`;
  const robe = P('M58 76 Q86 66 112 76 Q124 130 136 204 L124 198 L116 208 L104 198 L92 210 L80 198 L68 208 L58 198 L42 206 Q48 130 58 76Z', `url(#${id}r)`, 2.4)
    + P('M76 80 L86 200 L96 80Z', `url(#${id}rd)`, 0) + line('M86 84 L86 200', VI, 1.6, .8) + line('M60 150 Q86 160 118 150', '#c8a030', 2, .8)
    + shade('M104 78 Q124 130 136 204 L124 198 Q116 130 104 78Z', RBD, .5) + hl('M62 96 Q56 140 52 180', .18);
  const mantle = P('M50 74 Q86 56 122 74 L126 98 L116 92 L110 104 L100 94 L86 106 L72 94 L62 104 L56 92 L46 98Z', `url(#${id}rd)`, 2.2) + line('M56 80 Q86 68 116 80', VI, 1.4, .7);
  const skull = P('M68 58 Q66 30 86 28 Q106 30 104 58 Q100 72 92 72 L80 72 Q72 72 68 58Z', `url(#${id}b)`, 2.4)
    + glow(78, 50, 10, id + 'eg') + glow(96, 50, 10, id + 'eg') + P('M72 46 Q78 42 84 48 Q82 56 76 56 Q71 54 72 46Z', '#14122a', 1.4) + P('M90 48 Q96 42 102 46 Q102 54 96 56 Q90 56 90 48Z', '#14122a', 1.4)
    + C(78, 50, 2.6, IC, 0) + C(96, 50, 2.6, IC, 0) + P('M84 58 L87 62 L90 58Z', '#14122a', 1) + `<path d="M76 66 L98 66 M80 63 v6 M85 63 v6 M90 63 v6 M95 63 v6" stroke="${OL}" stroke-width="1.3"/>`;
  /* Krone mit Frostzacken */
  const crown = P('M68 36 L66 18 L74 28 L78 10 L84 26 L88 4 L92 26 L98 10 L100 28 L108 18 L106 36Z', `url(#${id}gd)`, 2) + [[78, 10], [88, 4], [98, 10]].map(([x, y]) => P(`M${x - 3} ${y + 6} L${x} ${y - 6} L${x + 3} ${y + 6}Z`, `url(#${id}ic)`, 1.2)).join('') + C(87, 31, 2.6, '#5ab8ff', 1);
  const staff = limb('M34 206 L40 52', 3.6, '#4a3a5a') + glow(41, 40, 20, id + 'og') + P('M41 22 Q52 34 46 46 Q41 52 36 46 Q30 34 41 22Z', `url(#${id}ic)`, 1.8) + P('M32 54 L50 54 L48 60 L34 60Z', `url(#${id}gd)`, 1.4) + C(41, 41, 3.4, '#fff', 0, ' opacity=".7"');
  const hand = limb('M62 92 Q48 108 42 120', 6, `url(#${id}rd)`) + `<path d="M36 116 L44 114 M36 122 L44 120 M38 128 L45 124" stroke="${BN}" stroke-width="2.4" stroke-linecap="round"/><path d="M36 116 L44 114 M36 122 L44 120 M38 128 L45 124" stroke="${OL}" stroke-width=".6" stroke-linecap="round" opacity=".4"/>`;
  const backHand = limb('M110 92 Q122 110 116 128', 6, `url(#${id}rd)`) + C(116, 130, 4, BN, 1.4);
  const fig = thread + robe + backHand + mantle + skull + crown + staff + hand;
  if(hol) return svg(170, 218, d + shadow(86, 210, 46, 5).replace('opacity=".4"', 'opacity=".2"') + `<g opacity=".42">${fig}</g>` + `<path d="M44 206 Q60 180 86 196 Q112 180 132 206" stroke="${IC}" stroke-width="1.6" fill="none" opacity=".6" stroke-dasharray="4 5"/>` + glow(78, 50, 10, id + 'eg') + glow(96, 50, 10, id + 'eg'));
  return svg(170, 218, d + shadow(86, 210, 52, 6) + fig);
};
EBA_KEYS.lichking = 'lich';
EBA_STATES.lichking = [['Undying', {}], ['Hollow', {hollow:1}], ['Phylactery gebrochen', {free:1}]];

EBA_ART.phylactery = (st = {}) => { const id = uid('ph', st), k = st.crack || 0, SG = '#6aff8a';
  const d = defs(lg(id + 's', '#8a8a9a', '#3a3a4a', false) + lg(id + 'gl', '#c8ffe0', '#3ac86a') + glowG(id + 'sg', SG, .8) + lg(id + 'gd', '#ffe08a', '#b07a1a'));
  return svg(90, 130, d + shadow(45, 124, 30, 4) + P('M18 122 L22 96 L68 96 L72 122Z', `url(#${id}s)`, 2.2) + P('M14 96 L76 96 L72 88 L18 88Z', `url(#${id}s)`, 2) + line('M30 104 L28 118 M60 102 L64 118', '#24242e', 1.2, .8)
    + glow(45, 58, 34 - k * 8, id + 'sg') + P('M36 88 Q28 76 30 60 Q32 44 40 40 L40 30 L50 30 L50 40 Q58 44 60 60 Q62 76 54 88Z', `url(#${id}gl)`, 2.2)
    + `<path d="M45 80 Q36 70 42 60 Q44 66 46 62 Q44 54 50 48 Q50 58 54 64 Q56 74 45 80Z" fill="#eaffd8" opacity="${k === 2 ? .5 : .95}"/>` + P('M37 30 L53 30 L54 24 L36 24Z', `url(#${id}gd)`, 1.6) + C(45, 20, 4, `url(#${id}gd)`, 1.4)
    + (k ? `<path d="M40 46 L46 56 L42 64 L48 72" stroke="${OL}" stroke-width="1.8" fill="none"/>` : '') + (k > 1 ? `<path d="M56 52 L50 62 L56 70 M34 70 L40 76" stroke="${OL}" stroke-width="1.8" fill="none"/>` + [[24, 70], [66, 64]].map(([x, y]) => C(x, y, 2, SG, 0, ' opacity=".7"')).join('') : '')
    + hl('M36 56 Q36 46 40 42', .3));
};
EBA_STATES.phylactery = [['intakt', {}], ['angeschlagen', {crack:1}], ['fast zerbrochen', {crack:2}]];

/* ---------------- Necromancer ---------------- */
EBA_ART.necromancer = (st = {}) => { const id = uid('nc', st), nb = st.bones == null ? 2 : st.bones;
  const BK = '#1e1a22', GR = '#7cff4a', GRD = '#2a8a2a', BN = '#ece4cc';
  const d = defs(lg(id + 'r', '#3a3440', '#0e0c12', false) + lg(id + 'rd', '#2a242e', '#08060a') + lg(id + 'b', '#f8f2dc', '#c0b494', false) + lg(id + 'g', '#a8ff7a', '#2a9a2a') + glowG(id + 'gg', GR, .75));
  const robe = P('M56 72 Q86 60 116 72 Q126 130 132 206 L40 206 Q46 130 56 72Z', `url(#${id}r)`, 2.4) + P('M80 80 L86 206 L92 80Z', `url(#${id}rd)`, 0)
    + `<path d="M40 206 L132 206" stroke="${GR}" stroke-width="2.4" opacity=".8"/>` + line('M58 94 L52 200 M114 94 L120 200', GRD, 2, .8) + shade('M106 74 Q126 130 132 206 L118 206 Q116 130 106 74Z', '#000', .35)
    + P('M66 120 L106 120 L104 128 L68 128Z', '#2a242e', 1.6) + C(86, 124, 4, `url(#${id}b)`, 1.2) + hl('M60 90 Q54 140 50 190', .16);
  const hood = P('M56 70 Q52 28 86 18 Q120 28 116 70 Q104 84 86 84 Q68 84 56 70Z', `url(#${id}rd)`, 2.4) + P('M66 66 Q64 38 86 32 Q108 38 106 66 Q98 76 86 76 Q74 76 66 66Z', '#060408', 1.6)
    + P('M72 52 Q72 38 86 36 Q100 38 100 52 Q98 64 86 66 Q74 64 72 52Z', `url(#${id}b)`, 1.8) + glow(80, 50, 8, id + 'gg') + glow(93, 50, 8, id + 'gg')
    + E(80, 50, 3.6, 3, '#0a0a0a', 1) + E(93, 50, 3.6, 3, '#0a0a0a', 1) + C(80, 50, 1.6, GR, 0) + C(93, 50, 1.6, GR, 0) + P('M85 56 L87 59 L89 56Z', '#0a0a0a', .8) + `<path d="M79 62 L95 62 M82 60 v4 M86 60 v4 M90 60 v4" stroke="${OL}" stroke-width="1.1"/>`;
  /* Knochenstab mit Schädel */
  const staff = limb('M134 206 L128 52', 4.4, `url(#${id}b)`) + [80, 110, 140, 170].map(y => E(129 + (206 - y) * .04, y, 4.4, 2.4, BN, 1.2)).join('') + glow(128, 36, 22, id + 'gg')
    + P('M118 38 Q118 22 128 20 Q140 22 140 38 Q138 48 128 50 Q118 48 118 38Z', `url(#${id}b)`, 1.8) + E(124, 36, 2.6, 2.4, GRD, 1) + E(133, 36, 2.6, 2.4, GRD, 1) + C(124, 36, 1.1, GR, 0) + C(133, 36, 1.1, GR, 0)
    + `<path d="M123 45 L134 45" stroke="${OL}" stroke-width="1"/>`;
  const backArm = limb('M112 88 Q126 98 128 114', 7, `url(#${id}rd)`) + C(129, 116, 4.4, BN, 1.4);
  /* kreisende Knochensplitter */
  const shards = [[40, 80, 30], [138, 96, -20], [30, 150, 60], [146, 150, 10], [58, 30, -40]].slice(0, 2 + Math.min(nb, 3)).map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M-6 -1.6 L6 -1.6 L6 1.6 L-6 1.6Z', `url(#${id}b)`, 1.1)}${C(-6, -1.6, 1.8, BN, 1)}${C(-6, 1.6, 1.8, BN, 1)}${C(6, -1.6, 1.8, BN, 1)}${C(6, 1.6, 1.8, BN, 1)}</g>`).join('');
  /* grüne Fäden zu den Skeletten (vorn = links) */
  const threads = nb ? glow(42, 118, 14, id + 'gg') + [...Array(Math.min(nb, 3))].map((_, i) => `<path d="M42 118 Q${20 - i * 6} ${130 + i * 16} ${-6} ${150 + i * 22}" stroke="${GR}" stroke-width="1.8" fill="none" opacity=".8"/><path d="M42 118 Q${20 - i * 6} ${130 + i * 16} ${-6} ${150 + i * 22}" stroke="#eaffd8" stroke-width=".6" fill="none" opacity=".8"/>`).join('') : '';
  const frontArm = limb('M62 88 Q46 102 44 116', 7, `url(#${id}rd)`) + `<path d="M38 114 L46 112 M38 120 L46 118 M40 125 L47 121" stroke="${BN}" stroke-width="2.4" stroke-linecap="round"/>`;
  return svg(170, 216, d + shadow(86, 208, 52, 6) + threads + staff + robe + backArm + hood + frontArm + shards);
};
EBA_KEYS.necromancer = 'necromancer';
EBA_STATES.necromancer = [['Bone Ward (2 Bones)', {bones:2}], ['3 Bones', {bones:3}], ['keine Bones', {bones:0}]];

/* ---------------- Phantom Duelist ---------------- */
EBA_ART.phantomduel = (st = {}) => { const id = uid('pd', st), ph = st.phase;
  const MB = '#6a8ad8', MBD = '#2a3a7a', MBL = '#b8ccff', SV = '#e8eef8';
  const d = defs(lg(id + 'a', '#c8d6ff', MB, false, MBD) + lg(id + 'ad', '#7a8ac8', '#243066') + lg(id + 'cl', '#3a3a8a', '#141440') + lg(id + 'bl', '#ffffff', '#a8b4c8', false) + lg(id + 'pl', '#8ae8ff', '#3a8ad8')
    + glowG(id + 'cg', '#8ae8ff', .85) + lg(id + 'mist', '#b8d8ff', '#b8d8ff') + `<linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ab8ff" stop-opacity=".7"/><stop offset="1" stop-color="#9ab8ff" stop-opacity="0"/></linearGradient>`);
  const cape = P('M96 72 Q124 86 130 150 L118 144 L112 160 L100 140Z', `url(#${id}cl)`, 2.2);
  const legs = ph ? P('M64 140 Q60 170 80 186 Q96 200 120 196 Q100 190 98 172 Q100 156 104 140Z', `url(#${id}fade)`, 0) + `<path d="M70 150 Q74 180 112 194" stroke="${MBL}" stroke-width="1.4" fill="none" opacity=".6" stroke-dasharray="5 5"/>`
    : P('M66 138 L56 178 L48 204 L66 206 L76 176 L84 142Z', `url(#${id}ad)`, 2.2) + P('M88 142 L96 178 L104 204 L122 204 L108 176 L102 138Z', `url(#${id}a)`, 2.2) + P('M44 204 L68 204 L68 210 L42 210Z', '#1a1a3a', 1.6) + P('M100 204 L126 204 L126 210 L100 210Z', '#1a1a3a', 1.6);
  const torso = P('M64 72 Q84 64 104 72 L108 132 Q98 146 84 146 Q70 146 60 132Z', `url(#${id}a)`, 2.4) + line('M84 76 L84 140', MBD, 1.4, .8) + P('M60 128 L108 128 L110 140 Q84 150 58 140Z', `url(#${id}ad)`, 1.8)
    + (ph ? '' : glow(78, 100, 14, id + 'cg') + `<path d="M72 84 L80 96 L74 104 L82 116" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="M72 84 L80 96 L74 104 L82 116" stroke="#cff6ff" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`) + hl('M66 80 Q64 100 66 120', .22);
  const helm = P('M66 56 Q64 26 86 24 Q106 26 104 56 Q96 66 86 66 Q74 66 66 56Z', `url(#${id}a)`, 2.4) + P('M66 44 L104 44 L104 50 L66 50Z', '#141436', 1.6) + glow(78, 47, 8, id + 'cg') + `<rect x="70" y="45.6" width="16" height="2.6" rx="1.2" fill="#cff6ff"/>`
    + line('M86 26 L86 42', MBD, 1.4, .8) + P('M86 24 Q96 4 120 8 Q108 12 112 20 Q100 16 96 26Z', `url(#${id}pl)`, 2) + hl('M70 36 Q72 30 78 28', .3);
  const rapier = `<g transform="translate(44 106) rotate(-42) scale(.8)">${P('M-1.6 0 L-1.4 -70 L0 -78 L1.4 -70 L1.6 0Z', `url(#${id}bl)`, 1.4)}<path d="M-10 4 Q-12 -4 0 -2 Q12 -4 10 4" stroke="${OL}" stroke-width="4.4" fill="none"/><path d="M-10 4 Q-12 -4 0 -2 Q12 -4 10 4" stroke="#d8c070" stroke-width="2.4" fill="none"/>${P('M-2 2 L2 2 L2 14 L-2 14Z', '#2a2a5a', 1.2)}${C(0, 16, 3, '#d8c070', 1.2)}</g>`;
  const arm = limb('M66 82 Q52 96 44 106', 6, `url(#${id}a)`) + C(44, 106, 5, `url(#${id}ad)`, 1.6);
  const backArm = limb('M102 82 Q118 92 122 74', 6, `url(#${id}ad)`) + C(122, 72, 4.4, `url(#${id}ad)`, 1.4);
  const fig = cape + legs + backArm + torso + helm + arm + rapier;
  if(ph) return svg(170, 216, d + shadow(90, 208, 40, 5).replace('opacity=".4"', 'opacity=".18"') + `<g opacity=".55">${fig}</g>` + [[50, 140], [130, 120], [110, 186], [40, 70]].map(([x, y]) => C(x, y, 2, MBL, 0, ' opacity=".6"')).join(''));
  return svg(170, 216, d + shadow(86, 208, 46, 6) + fig);
};
EBA_KEYS.phantomduel = 'phantom';
EBA_STATES.phantomduel = [['Exposed (fest)', {}], ['Phantom-Runde', {phase:1}]];
})();
