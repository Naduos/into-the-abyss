/* === ENTWURF Elites „The Raging Woods“: Elder Thornwood, Bloodbloom Queen, Briarblade Twins, Bramble Golem ===
   Thornwood: st.rings 0–3 (Jahresringe auf der Schnittfläche glühen, Dornenkranz dichter), st.burn = Glutpunkte.
   Bloodbloom: st.root = Bloodroot aktiv (Wurzeln pulsieren nach links zu den Helden).
   Briarblade/Thornblade: Ranke am Handgelenk (Entwined), st.seed N = Vine Seed (Dornenkapsel mit N Blättern).
   Bramble Golem: st.grip = hält Rankenkokon, st.broken = Ranke gerissen. */
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

/* ---------------- Elder Thornwood ---------------- */
EBA_ART.thornwood = (st = {}) => { const id = uid('tw', st), R = st.rings == null ? 1 : st.rings;
  const W = '#6a4426', WD = '#3a2412', WL = '#946238', M = '#4f9a3a', AM = '#ffb43a';
  const d = defs(lg(id + 'w', WL, W, false, WD) + lg(id + 'wd', '#5a3a20', '#2a180a') + rg(id + 'cn', '#7cc450', '#2a5a22', .4, .3, .8) + lg(id + 'mo', '#8ad05a', '#3a7a2a')
    + glowG(id + 'ag', AM, .75) + glowG(id + 'eg', '#ffd040', .8) + glowG(id + 'fg', '#ff6a1a', .8) + rg(id + 'cut', '#d8b880', '#a07848', .45, .4, .7));
  const roots = P('M44 206 Q30 210 18 216 L30 216 Q42 214 52 212Z', `url(#${id}wd)`, 1.8) + P('M120 206 Q140 208 160 216 L146 217 Q132 214 118 213Z', `url(#${id}wd)`, 1.8) + P('M70 210 Q68 214 62 218 L78 218 Q80 214 82 211Z', `url(#${id}w)`, 1.8);
  const backArm = limb('M118 104 Q146 96 156 70', 11, `url(#${id}wd)`) + limb('M150 80 L166 74', 5, `url(#${id}wd)`) + limb('M156 70 L160 52', 5, `url(#${id}wd)`) + leaf(160, 52, -80, 1.6, `url(#${id}mo)`) + leaf(166, 74, -20, 1.5, `url(#${id}mo)`);
  const canopy = [[56, 40, 26], [92, 30, 30], [122, 46, 24], [40, 66, 20], [74, 58, 26], [110, 66, 22]].map(([x, y, r]) => C(x, y, r, `url(#${id}cn)`, 2.4)).join('')
    + [[50, 36], [88, 22], [120, 40], [70, 52]].map(([x, y]) => E(x, y, 7, 4, '#9ad868', 0, ' opacity=".5"')).join('');
  const trunk = P('M50 210 Q56 170 52 132 Q46 98 58 74 L112 74 Q124 100 118 134 Q114 172 122 210 Q86 216 50 210Z', `url(#${id}w)`, 2.6)
    + shade('M100 76 L112 74 Q124 100 118 134 Q114 172 122 210 L106 212 Q104 160 108 120 Q110 96 100 76Z', WD, .55)
    + line('M62 92 Q58 120 64 150 M72 160 Q70 186 74 206 M108 150 Q112 178 110 204 M96 80 Q100 92 96 104', WD, 1.6, .8) + hl('M58 100 Q54 126 58 150', .2);
  /* Schnittfläche mit Jahresringen */
  const cut = glow(86, 166, 18 + R * 6, id + 'ag') + E(86, 166, 20, 17, `url(#${id}cut)`, 2.4)
    + [16, 12, 8].map((r, i) => `<ellipse cx="86" cy="166" rx="${r}" ry="${r * .85}" fill="none" stroke="${i < R ? AM : '#6a4422'}" stroke-width="${i < R ? 3.2 : 1.6}"/>${i < R ? `<ellipse cx="86" cy="166" rx="${r}" ry="${r * .85}" fill="none" stroke="#fff0b0" stroke-width=".8" opacity=".8"/>` : ''}`).join('')
    + C(86, 166, 3, R ? '#ffe08a' : '#8a6a3a', 1) + line('M86 166 L98 154', '#6a4a20', 1.2, .6);
  const face = P('M64 98 Q86 92 106 98 L104 104 Q86 100 66 104Z', WD, 1.6) + glow(74, 112, 12, id + 'eg') + glow(98, 112, 12, id + 'eg')
    + E(74, 112, 6, 4.5, '#2a1406', 1.6) + E(98, 112, 6, 4.5, '#2a1406', 1.6) + E(73, 112, 3.4, 2.6, '#ffd040', 0) + E(97, 112, 3.4, 2.6, '#ffd040', 0)
    + P('M70 132 Q86 124 102 132 Q96 140 86 138 Q76 140 70 132Z', '#1a0c04', 1.8) + teeth(74, 131, 22, 4, '#d8c49a', 4)
    + `<path d="M64 104 L84 110 M108 104 L90 110" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`;
  /* Dornenkranz: dichter mit mehr Ringen */
  const nT = 5 + R * 3, crown = [...Array(nT)].map((_, i) => { const a = 200 + i * (140 / (nT - 1)); const r = a * Math.PI / 180; return spike(86 + Math.cos(r) * 34, 78 + Math.sin(r) * 10, a, 12 + (i % 2) * 4, 5, '#d8b060'); }).join('')
    + `<path d="M50 78 Q86 66 122 78" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 78 Q86 66 122 78" stroke="#5a3a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const moss = P('M52 132 Q50 120 58 116 Q64 128 60 140Z', `url(#${id}mo)`, 1.6) + P('M114 120 Q122 128 118 146 Q112 138 112 128Z', `url(#${id}mo)`, 1.6);
  const frontArm = limb('M58 104 Q30 110 22 138', 12, `url(#${id}w)`) + limb('M24 132 L10 148', 5, `url(#${id}w)`) + limb('M22 138 L20 158', 5, `url(#${id}w)`) + limb('M26 136 L32 156', 5, `url(#${id}w)`) + spike(30, 118, 220, 9, 4, '#d8b060') + spike(42, 108, 250, 9, 4, '#d8b060');
  const embers = st.burn ? [[60, 150], [112, 170], [70, 196], [104, 110], [30, 124], [146, 90]].map(([x, y], i) => glow(x, y, 9, id + 'fg') + C(x, y, 2 + (i % 2), '#ffb030', 1)).join('')
    + `<path d="M92 214 Q88 200 96 192 Q98 202 104 196 Q108 208 102 214Z" fill="#ff8a1a" stroke="${OL}" stroke-width="1.4"/>` : '';
  return svg(180, 224, d + shadow(88, 216, 74, 7) + roots + pv('back', 118, 104, backArm) + canopy + crown + trunk + moss + cut + face + pv('arm', 58, 104, frontArm) + embers);
};
EBA_KEYS.thornwood = 'b_thornwood';
EBA_STATES.thornwood = [['1 Ring', {rings:1}], ['2 Rings', {rings:2}], ['3 Rings', {rings:3}], ['Burning', {rings:2, burn:1}]];

/* ---------------- Bloodbloom Queen ---------------- */
EBA_ART.bloodbloom = (st = {}) => { const id = uid('bq', st), on = st.root;
  const RD = '#c8203a', RDD = '#6a0a1c', RL = '#f05a6a', G = '#3a8a3a', GD = '#1a4a22';
  const d = defs(lg(id + 'p', RL, RD, true, RDD) + lg(id + 'pb', '#b01a30', '#4a0614') + lg(id + 'st', '#6ac04a', GD, false) + rg(id + 'f', '#fff0a8', '#e8a820', .4, .35, .8)
    + lg(id + 'gd', '#ffe58a', '#c8901e') + lg(id + 'rt', '#8a1a2a', '#3a0610') + glowG(id + 'rg', '#ff2a4a', .7));
  const RT = '#8a1a2a';   // Wurzelfarbe = Farbe der Laufzeit-Ranke (links.js), damit sie nahtlos aus ihr herauswächst
  const roots = (on ? glow(60, 212, 20, id + 'rg') : '') + limb('M90 212 Q70 220 44 220 L22 222', 2.6, `url(#${id}rt)`) + limb('M100 210 Q120 214 142 216', 3, `url(#${id}rt)`)
    + (on ? limb('M86 208 Q74 210 64 213 L56 214', 4, RT) + `<path d="M86 208 Q74 210 64 213 L56 214" stroke="#e8405a" stroke-width="1" fill="none" stroke-dasharray="3 5" opacity=".85"/>` : limb('M84 210 Q60 208 40 214 Q20 218 6 214', 3.4, `url(#${id}rt)`));
  const leaves = P('M90 170 Q60 156 44 170 Q62 182 90 178Z', `url(#${id}st)`, 2) + P('M96 186 Q124 168 144 180 Q124 194 96 192Z', `url(#${id}st)`, 2) + line('M88 174 Q66 168 50 170 M98 188 Q120 180 138 180', GD, 1.2);
  const stem = P('M84 212 Q80 170 90 120 L102 120 Q96 170 102 212Z', `url(#${id}st)`, 2.4) + P('M74 212 Q92 202 112 212Z', GD, 2);
  const pet = (a, rl, w, g) => `<path d="M0 0 Q${-w} ${-rl * .45} ${-w * .3} ${-rl} Q0 ${-rl * 1.08} ${w * .3} ${-rl} Q${w} ${-rl * .45} 0 0Z" transform="translate(92 96) rotate(${a})" fill="${g}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
  const petals = [...Array(8)].map((_, i) => pet(i * 45 + 22, 52, 22, `url(#${id}pb)`)).join('') + [...Array(8)].map((_, i) => pet(i * 45, 44, 20, `url(#${id}p)`)).join('')
    + [...Array(8)].map((_, i) => `<path d="M0 -14 L0 -36" transform="translate(92 96) rotate(${i * 45})" stroke="${RDD}" stroke-width="1.2" opacity=".6"/>`).join('');
  const face = C(92, 96, 20, `url(#${id}f)`, 2.4) + eye(84, 94, 4, '#c8203a') + eye(100, 94, 4, '#c8203a') + `<path d="M84 106 Q92 102 100 106" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>` + hl('M78 86 Q84 80 92 79', .3);
  /* Krone aus goldenen Staubgefäßen */
  const crown = [-18, -9, 0, 9, 18].map((x, i) => limb(`M${92 + x * .5} 76 L${92 + x} ${54 - (i % 2 ? 0 : 6)}`, 2.2, '#e8b830') + C(92 + x, 52 - (i % 2 ? 0 : 6), 4, `url(#${id}gd)`, 1.6)).join('');
  const scepter = limb('M26 200 L30 66', 3.6, `url(#${id}gd)`) + C(30, 58, 9, RD, 2) + [0, 72, 144, 216, 288].map(a => `<ellipse cx="30" cy="50" rx="3" ry="6" transform="rotate(${a} 30 58)" fill="${RL}" stroke="${OL}" stroke-width="1"/>`).join('') + C(30, 58, 4, `url(#${id}gd)`, 1.2);
  const arm = limb('M88 140 Q56 150 32 140', 4.6, `url(#${id}st)`) + E(31, 140, 5, 5, '#4a9a3a', 1.6);
  return svg(180, 226, d + shadow(92, 216, 60, 6) + roots + stem + leaves + pv('head', 94, 124, petals + crown + face) + pv('arm', 88, 140, scepter + arm) + anc('root', 56, 214));
};
EBA_KEYS.bloodbloom = 'b_bloodbloom';
EBA_STATES.bloodbloom = [['Normal', {}], ['Bloodroot', {root:1}]];

/* ---------------- Briarblade Twins ---------------- */
const twin = (name, pal) => (st = {}) => { const id = uid(name, st), {m, dk2, lt2, acc, blade2} = pal, side = pal.side;
  const d = defs(lg(id + 'v', lt2, m, false, dk2) + lg(id + 'c', mix(acc, '#000', .1), mix(acc, '#000', .55)) + lg(id + 'bl', '#f4f6fa', '#9aa4b4', false) + glowG(id + 'vg', '#9dff6a', .6) + lg(id + 'gd', '#ffe08a', '#b07a1a'));
  if(st.seed){ const k = st.seed;
    return svg(150, 186, d + shadow(76, 178, 30, 5) + glow(76, 150, 30, id + 'vg') + P('M58 176 Q50 146 76 124 Q102 146 94 176 Q76 184 58 176Z', `url(#${id}v)`, 2.4)
      + [[60, 150, 200], [92, 150, -20], [64, 132, 230], [88, 132, -50], [76, 124, -90], [56, 166, 180], [96, 166, 0]].map(([x, y, a]) => spike(x, y, a, 9, 5, '#e8d49a')).join('')
      + line('M76 130 Q70 152 76 176 M66 140 Q64 158 68 174 M86 140 Q88 158 84 174', dk2, 1.4, .8)
      + [...Array(3)].map((_, i) => leaf(64 + i * 12, 118 - (i === 1 ? 6 : 0), -120 + i * 30, 1.6, i < k ? '#7ce05a' : '#4a5a3a')).join(''));
  }
  const body = limb('M72 178 Q60 150 74 128 Q90 106 76 84', 15, `url(#${id}v)`) + line('M70 170 Q64 150 76 130 Q88 110 78 90', lt(m, .35), 2, .5)
    + [[66, 160, 200], [84, 128, -10], [70, 140, 200], [82, 104, -20], [68, 112, 210]].map(([x, y, a]) => spike(x, y, a, 8, 4, '#e8d49a')).join('');
  const feet = P('M56 180 Q72 172 90 180Z', dk2, 2) + leaf(52, 178, 180, 1.8, `url(#${id}v)`) + leaf(92, 178, 0, 1.8, `url(#${id}v)`);
  const cape = P('M60 66 Q76 58 96 66 L104 120 L94 112 L88 124 L80 110 L72 122 L66 108 L56 116Z', `url(#${id}c)`, 2.2);
  const head = P('M60 70 Q58 44 78 38 Q98 42 96 70 Q88 82 78 82 Q66 82 60 70Z', `url(#${id}v)`, 2.4) + P('M58 52 Q76 22 100 50 Q92 40 78 42 Q66 44 58 52Z', `url(#${id}c)`, 2)
    + spike(80, 36, -100, 12, 5, '#e8d49a') + spike(92, 42, -60, 10, 4, '#e8d49a') + spike(66, 40, -130, 10, 4, '#e8d49a')
    + eye(70, 62, 3.8, pal.eye) + eye(86, 62, 3.8, pal.eye) + `<path d="M70 74 Q78 70 86 74" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>` + teeth(71, 73, 14, 3, '#f2ead6', 3);
  const sword = (x, y, rot, l = 52) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P(`M-3 0 L-3 ${-l} L0 ${-l - 8} L3 ${-l} L3 0Z`, `url(#${id}bl)`, 1.8)}${P('M-11 0 L11 0 L9 5 L-9 5Z', `url(#${id}gd)`, 1.6)}${P('M-2 5 L2 5 L2 16 L-2 16Z', '#4a2a14', 1.4)}${C(0, 18, 3, `url(#${id}gd)`, 1.2)}</g>`;
  /* Entwined-Ranke am Handgelenk: läuft zum Zwilling (side = Richtung) */
  const tether = [46, 104].map(x => glow(x, 112, 10, id + 'vg') + `<circle cx="${x}" cy="112" r="6.5" fill="none" stroke="#7ce05a" stroke-width="2.2"/>`).join('');   // Ranke zum Zwilling: Laufzeit-Linie (links.js)
  const _oldTether = limb(`M${side < 0 ? 46 : 104} 112 Q${side < 0 ? 26 : 124} 124 ${side < 0 ? -4 : 154} 112`, 2.6, '#7ce05a') + `<path d="M${side < 0 ? 46 : 104} 112 Q${side < 0 ? 26 : 124} 124 ${side < 0 ? -4 : 154} 112" stroke="#e4ffc8" stroke-width=".9" fill="none" opacity=".8"/>`
    + leaf(side < 0 ? 24 : 124, 118, side < 0 ? 160 : 20, 1.3, '#7ce05a');
  const wL = E(46, 112, 4.5, 4.5, m, 1.6), wR = E(104, 112, 4.5, 4.5, m, 1.6);
  const arms = pal.twin
    ? pv('arm', 66, 86, limb('M66 86 Q48 96 46 112', 5, `url(#${id}v)`) + sword(46, 112, -30) + wL) + pv('back', 88, 88, limb('M88 88 Q106 98 104 112', 5, `url(#${id}v)`) + sword(104, 112, 24) + wR)
    : pv('back', 88, 88, limb('M88 88 Q110 92 108 116', 5, `url(#${id}v)`) + wR) + pv('arm', 66, 86, limb('M66 86 Q48 96 46 112', 5, `url(#${id}v)`) + sword(46, 112, -24, 62) + wL);
  return svg(150, 186, d + shadow(76, 180, 34, 5) + body + feet + cape + head + tether + arms + anc('vine', 46, 112) + anc('vine', 104, 112));
};
EBA_ART.briarblade = twin('bb', {m:'#4c9a3a', dk2:'#20501e', lt2:'#8ad05a', acc:'#3a7a5a', eye:'#e8302a', side:1});
EBA_ART.thornblade = twin('tb', {m:'#8a4a2a', dk2:'#4a200e', lt2:'#c0784a', acc:'#7a2a2a', eye:'#ffcc2a', side:-1, twin:1});
EBA_KEYS.briarblade = 'b_briarblade'; EBA_KEYS.thornblade = 'b_thornblade';
EBA_STATES.briarblade = [['Entwined', {}], ['Vine Seed 2', {seed:2}], ['Seed 1', {seed:1}]];
EBA_STATES.thornblade = [['Entwined', {}], ['Vine Seed 2', {seed:2}]];

/* ---------------- Bramble Golem ---------------- */
EBA_ART.bramblegolem = (st = {}) => { const id = uid('bg', st), grip = st.grip && !st.broken, br = st.broken;
  const B = '#6a4a22', BD = '#3a2610', G = '#3e8a34', GD = '#1c4a1a', TH = '#e0b050';
  const d = defs(lg(id + 'b', '#8a6434', B, false, BD) + rg(id + 'g', '#6ab84a', GD, .4, .3, .85) + lg(id + 'v', '#6ab84a', '#24561e', false) + glowG(id + 'eg', '#9dff4a', .8) + lg(id + 'ck', '#a8c870', '#4a6a2a'));
  const thorns = pts => pts.map(([x, y, a]) => spike(x, y, a, 10, 5, TH)).join('');
  const legs = P('M64 176 L56 214 L84 214 L84 180Z', `url(#${id}b)`, 2.2) + P('M108 178 L106 214 L136 214 L128 176Z', `url(#${id}b)`, 2.2) + line('M62 196 L80 194 M112 196 L130 194', BD, 1.4);
  const backArm = limb('M140 100 Q164 126 158 164', 13, `url(#${id}b)`) + C(158, 170, 11, `url(#${id}b)`, 2) + thorns([[154, 120, -10], [164, 146, 0]]);
  const body = P('M50 92 Q48 60 84 50 Q126 46 146 76 Q160 110 148 150 Q136 186 96 188 Q58 186 48 150 Q40 120 50 92Z', `url(#${id}b)`, 2.6)
    + P('M54 96 Q60 64 92 58 Q130 58 140 90 Q120 78 96 80 Q70 82 54 96Z', `url(#${id}g)`, 2) + shade('M130 70 Q160 110 148 150 Q136 186 100 188 Q140 150 130 70Z', BD, .5)
    + line('M62 120 Q80 130 76 160 M100 110 Q120 130 112 170 M84 96 Q92 112 88 128 M130 120 Q138 140 132 160', GD, 2.4, .9) + line('M62 120 Q80 130 76 160 M100 110 Q120 130 112 170', '#5aa84a', 1, .7)
    + thorns([[52, 110, 190], [50, 140, 180], [146, 96, -20], [150, 128, 0], [72, 180, 110], [120, 184, 70], [80, 52, -100], [114, 50, -70]]) + leaf(66, 70, -120, 2, `url(#${id}g)`) + leaf(126, 64, -40, 2, `url(#${id}g)`) + hl('M58 100 Q54 120 58 140', .2);
  const face = P('M68 96 Q96 88 124 96 L120 104 Q96 98 72 104Z', BD, 1.6) + geye(82, 110, 6, 5, '#9dff4a', id + 'eg') + geye(110, 110, 6, 5, '#9dff4a', id + 'eg')
    + `<path d="M72 102 L90 108 M120 102 L102 108" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>` + P('M82 128 Q96 122 110 128 Q104 136 96 134 Q88 136 82 128Z', '#1a0e04', 1.8) + teeth(84, 127, 24, 4, '#d8c49a', 4);
  /* überlange Greif-Ranke (vorne) */
  let arm;
  if(br) arm = limb('M58 106 Q36 110 28 126', 10, `url(#${id}v)`) + P('M22 122 L28 134 L32 124 L36 134 L38 122Z', '#c8e07a', 1.4) + [[14, 132], [10, 146], [24, 148], [6, 120]].map(([x, y], i) => P(`M${x} ${y} l6 -3 l2 6 l-5 2Z`, i % 2 ? '#8a6434' : '#6ab84a', 1.1)).join('') + limb('M12 200 Q22 190 30 200', 4, '#4a6a2a');
  else if(grip) arm = limb('M58 106 Q22 104 14 134 Q10 160 26 170', 10, `url(#${id}v)`)
    + P('M4 150 Q2 122 20 116 Q42 120 42 150 Q40 186 22 192 Q4 186 4 150Z', `url(#${id}ck)`, 2.4) + line('M6 132 Q24 140 40 130 M4 150 Q24 160 42 148 M6 168 Q24 176 40 166 M10 184 Q24 188 34 182', '#2a4a18', 2, .9) + thorns([[4, 140, 180], [42, 160, 0], [10, 176, 200]])
    + E(22, 124, 7, 5, '#5a4a30', 1.4, ' opacity=".7"');
  else arm = limb('M58 106 Q22 104 14 136 Q10 160 24 176', 10, `url(#${id}v)`) + limb('M24 176 L14 190 M24 176 L28 194 M24 176 L36 186', 4, `url(#${id}v)`) + thorns([[30, 108, -90], [14, 130, 180], [16, 158, 190]]);
  return svg(184, 222, d + shadow(96, 214, 72, 7) + pv('back', 140, 100, backArm) + legs + body + face + pv('arm', 58, 106, arm));
};
EBA_KEYS.bramblegolem = 'bramble';
EBA_STATES.bramblegolem = [['Normal', {}], ['Bramble Grip', {grip:1}], ['Grip broken', {broken:1}]];
})();
