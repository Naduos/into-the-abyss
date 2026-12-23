/* === ENTWURF Elites „The Eternal Night“: Vampire Lord, Lich King (+ Phylactery), Necromancer, Phantom Duelist ===
   Vampire Lord: st.fill 0–3 (Blutkelch-Füllstand), st.spill = Kelch kippt.
   Lich King: Seelenfaden nach hinten zum Phylactery; st.hollow = Hollow (durchscheinend), st.free = Phylactery zerbrochen (Faden gerissen).
   Phylactery (eigene Objekt-Einheit): st.crack 0–2.
   Necromancer: st.bones 0 = keine Skelette (keine Fäden), sonst grüne Fäden nach vorn zu den Bones. */
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

/* ---------------- Vampire Lord ---------------- */
EBA_KEYS.vampirelord = 'vampire';
EBA_STATES.vampirelord = [['Kelch leer', {fill:0}], ['1/3', {fill:1}], ['2/3', {fill:2}], ['voll', {fill:3}], ['Spill', {fill:1, spill:1}]];

/* ---------------- Lich King ---------------- */
EBA_ART.lichking = (st = {}) => { const id = uid('lk', st), hol = st.hollow, free = st.free;
  const RB = '#2c2a5a', RBD = '#14122e', VI = '#7a5ad8', BN = '#e8e6f0', IC = '#8ae8ff', SG = '#6aff8a';
  const d = defs(lg(id + 'r', '#4a3c8a', RB, false, RBD) + lg(id + 'rd', '#3a2e6a', '#100c24') + lg(id + 'b', '#f4f4fa', '#b4b0c8', false) + lg(id + 'gd', '#ffe08a', '#b07a1a') + lg(id + 'ic', '#e8fcff', '#5ac8e8')
    + glowG(id + 'eg', IC, .85) + glowG(id + 'og', '#5ab8ff', .7) + glowG(id + 'sg', SG, .6));
  /* Seelenfaden zum Phylactery (hinter ihm, rechts) */
  const thread = free ? `<path d="M100 104 Q118 112 128 104" stroke="${SG}" stroke-width="1.6" fill="none" opacity=".5" stroke-dasharray="3 4"/>` + [[134, 100], [142, 108], [150, 98]].map(([x, y]) => C(x, y, 1.6, SG, 0, ' opacity=".5"')).join('')
    : glow(100, 104, 12, id + 'sg') + C(100, 104, 3, SG, 1);   // Seelenfaden zum Phylactery: Laufzeit-Linie (linkart.js)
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
  const fig = thread + robe + pv('back', 110, 92, backHand) + mantle + pv('head', 86, 70, skull + crown) + pv('arm', 62, 92, staff + hand);
  if(hol) return svg(170, 218, d + shadow(86, 210, 46, 5).replace('opacity=".4"', 'opacity=".2"') + `<g opacity=".42">${fig}</g>` + `<path d="M44 206 Q60 180 86 196 Q112 180 132 206" stroke="${IC}" stroke-width="1.6" fill="none" opacity=".6" stroke-dasharray="4 5"/>` + glow(78, 50, 10, id + 'eg') + glow(96, 50, 10, id + 'eg'));
  return svg(170, 218, d + shadow(86, 210, 52, 6) + fig + anc('soul', 100, 104));
};
EBA_KEYS.lichking = 'lich';
EBA_STATES.lichking = [['Undying', {}], ['Hollow', {hollow:1}], ['Phylactery gebrochen', {free:1}]];

EBA_ART.phylactery = (st = {}) => { const id = uid('ph', st), k = st.crack || 0, SG = '#6aff8a';
  const d = defs(lg(id + 's', '#8a8a9a', '#3a3a4a', false) + lg(id + 'gl', '#c8ffe0', '#3ac86a') + glowG(id + 'sg', SG, .8) + lg(id + 'gd', '#ffe08a', '#b07a1a'));
  return svg(90, 130, d + shadow(45, 124, 30, 4) + P('M18 122 L22 96 L68 96 L72 122Z', `url(#${id}s)`, 2.2) + P('M14 96 L76 96 L72 88 L18 88Z', `url(#${id}s)`, 2) + line('M30 104 L28 118 M60 102 L64 118', '#24242e', 1.2, .8)
    + glow(45, 58, 34 - k * 8, id + 'sg') + P('M36 88 Q28 76 30 60 Q32 44 40 40 L40 30 L50 30 L50 40 Q58 44 60 60 Q62 76 54 88Z', `url(#${id}gl)`, 2.2)
    + `<path d="M45 80 Q36 70 42 60 Q44 66 46 62 Q44 54 50 48 Q50 58 54 64 Q56 74 45 80Z" fill="#eaffd8" opacity="${k === 2 ? .5 : .95}"/>` + P('M37 30 L53 30 L54 24 L36 24Z', `url(#${id}gd)`, 1.6) + C(45, 20, 4, `url(#${id}gd)`, 1.4)
    + (k ? `<path d="M40 46 L46 56 L42 64 L48 72" stroke="${OL}" stroke-width="1.8" fill="none"/>` : '') + (k > 1 ? `<path d="M56 52 L50 62 L56 70 M34 70 L40 76" stroke="${OL}" stroke-width="1.8" fill="none"/>` + [[24, 70], [66, 64]].map(([x, y]) => C(x, y, 2, SG, 0, ' opacity=".7"')).join('') : '')
    + hl('M36 56 Q36 46 40 42', .3) + anc('soul', 45, 62));
};
EBA_STATES.phylactery = [['intakt', {}], ['angeschlagen', {crack:1}], ['fast zerbrochen', {crack:2}]];

/* ---------------- Necromancer ---------------- */
EBA_ART.necromancer = (st = {}) => { const id = uid('nc', st), nb = st.bones == null ? 2 : st.bones;
  const GR = '#7cff4a', GRD = '#2a8a2a', BN = '#ece4cc';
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
  const threads = nb ? glow(42, 118, 14, id + 'gg') : '';   // Fäden zu den Bones: Laufzeit-Linien (linkart.js)
  const frontArm = limb('M62 88 Q46 102 44 116', 7, `url(#${id}rd)`) + `<path d="M38 114 L46 112 M38 120 L46 118 M40 125 L47 121" stroke="${BN}" stroke-width="2.4" stroke-linecap="round"/>`;
  return svg(170, 216, d + shadow(86, 208, 52, 6) + threads + pv('back', 112, 88, staff) + robe + pv('back', 112, 88, backArm) + pv('head', 86, 80, hood) + pv('arm', 62, 88, frontArm) + shards + anc('bone', 42, 118) + anc('bone', 129, 116));
};
EBA_KEYS.necromancer = 'necromancer';
EBA_STATES.necromancer = [['Bone Ward (2 Bones)', {bones:2}], ['3 Bones', {bones:3}], ['keine Bones', {bones:0}]];

/* Phantom Duelist: Bild in eart/rework_1223e.js */
EBA_KEYS.phantomduel = 'phantom';
EBA_STATES.phantomduel = [['Exposed (fest)', {}], ['Phantom-Runde', {phase:1}]];
})();
