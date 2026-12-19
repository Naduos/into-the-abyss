/* ===== 19.12. Nachtschicht Grafik: Bramble Golem neu (ersetzt den Eintrag in ev2/c30/eart/elite/forest.js) =====
   Gleiche Schnittstelle: EBA_ART.bramblegolem(st) 184x222, Boden y=214; st.grip (Bramble Grip: Ranken-Kokon), st.broken (Griff gebrochen, Ranke zerfetzt).
   Teile wie vorher: pv('back',140,100) hinterer Wurzelarm, pv('arm',58,106) Greif-Ranke.
   Neu: Baumstumpf-Kern mit Rindenmaserung und Astloch, umwickelt von Dornenranken mit Glanz, Moosmähne mit Blättern, Pilzen und Beeren,
   geschnitztes Gesicht mit tiefen Augenhöhlen, Wurzelfüße mit Zehen, Keulenfaust mit Dornen.
   Leerlauf (SMIL, aus bei anim:0): Augen glimmen, Blätter rascheln, Körper atmet, ein Blatt fällt. */
(() => {
const {pv, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, leaf, spike, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const BK = ['#a07a46', '#6a4a22', '#2e1c0a'], VN = ['#8ad05a', '#3e8a34', '#1a4418'], MS = ['#7ac85a', '#3a8a2e', '#1a4a16'], TH = '#f0d08a';

EBA_ART.bramblegolem = (st = {}) => { const id = uid('bg', st), grip = st.grip && !st.broken, br = st.broken, an = st.anim !== 0;
  const d = defs(lg(id + 'b', BK[0], BK[1], false, BK[2]) + lg(id + 'bv', BK[0], BK[2]) + rg(id + 'g', MS[0], MS[2], .4, .3, .85) + lg(id + 'v', VN[0], VN[1], false, VN[2])
    + glowG(id + 'eg', '#b4ff5a', .85) + lg(id + 'ck', '#b4d47a', '#5a7a2a', false, '#2a4a14') + lg(id + 'mu', '#ff8a6a', '#b8302a'));
  const thorns = (pts, l = 10, w = 5) => pts.map(([x, y, a]) => spike(x, y, a, l, w, TH)).join('');
  /* Ranke mit Glanzlinie */
  const vine = (dd, w) => limb(dd, w, `url(#${id}v)`) + `<path d="${dd}" stroke="#d8ffb0" stroke-width="${n(w * .22)}" fill="none" opacity=".45" stroke-linecap="round" transform="translate(-.6 -.8)"/>`;
  /* Wurzelfüße */
  const foot = (x, s) => P(`M${x - 12} 176 L${x - 14} 206 Q${x - 22 * s} 212 ${x - 26 * s} 214 L${x + 16 * s} 214 Q${x + 18} 206 ${x + 12} 178Z`, `url(#${id}b)`, 2.2)
    + line(`M${x - 6} 182 Q${x - 8} 196 ${x - 6} 208 M${x + 4} 182 Q${x + 6} 196 ${x + 4} 208`, BK[2], 1.2, .7)
    + limb(`M${x - 6} 210 Q${x - 18 * s} 212 ${x - 30 * s} 206`, 3, `url(#${id}bv)`) + limb(`M${x + 6} 210 Q${x + 16 * s} 214 ${x + 26 * s} 210`, 2.6, `url(#${id}bv)`);
  const legs = foot(70, 1) + foot(118, -1);
  /* hinterer Wurzelarm mit Dornenfaust */
  const backArm = limb('M140 100 Q166 124 158 162', 13, `url(#${id}b)`) + line('M146 104 Q164 126 158 156', BK[2], 1.3, .7)
    + vine('M146 108 Q162 118 156 132 Q150 146 162 152', 3.4)
    + P('M146 160 Q148 176 158 180 Q172 178 172 164 Q170 152 158 150 Q148 150 146 160Z', `url(#${id}b)`, 2) + line('M152 166 Q160 170 168 164', BK[2], 1.2, .8)
    + thorns([[154, 120, -10], [164, 146, 0], [170, 160, -20], [160, 180, 70]]);
  /* Körper: Stumpf-Kern, Maserung, Astloch */
  const bodyD = 'M50 92 Q48 60 84 50 Q126 46 146 76 Q160 110 148 150 Q136 186 96 188 Q58 186 48 150 Q40 120 50 92Z';
  const body = `<g transform="translate(96 188)"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;1.012 .99;1 1', 3.4)}/>` : ''}<g transform="translate(-96 -188)">`
    + P(bodyD, `url(#${id}b)`, 2.6) + shade('M130 70 Q160 110 148 150 Q136 186 100 188 Q140 150 130 70Z', BK[2], .5) + shade('M52 100 Q46 130 54 160 Q60 130 62 100Z', BK[2], .25)
    + line('M66 108 Q62 130 68 152 Q70 166 66 178 M80 104 Q76 130 82 156 M118 106 Q124 130 118 160 M132 112 Q138 136 132 162', BK[2], 1.4, .55)
    + P('M120 150 Q128 144 134 152 Q132 162 124 162 Q118 158 120 150Z', BK[2], 1.6) + E(126, 154, 3, 4, '#140a02', 0)
    /* Ranken um den Körper */
    + vine('M46 140 Q76 150 110 146 Q134 142 152 126', 5.4) + vine('M56 168 Q86 162 114 176 Q130 182 140 170', 4.4) + vine('M140 92 Q132 110 142 126', 3)
    + thorns([[52, 110, 190], [50, 128, 180], [146, 96, -20], [150, 112, 0], [72, 182, 110], [120, 186, 70], [64, 146, -100], [96, 148, -80], [126, 140, -60], [100, 170, -70], [76, 166, -110]], 9, 4.4)
    + hl('M58 100 Q54 120 58 140', .2)
    + `</g></g></g>`;
  /* Moosmähne mit Blättern, Pilzen, Beeren; Blätter rascheln */
  const moss = P('M50 98 Q50 62 90 54 Q130 52 146 84 Q138 78 130 86 Q124 74 112 82 Q104 70 92 80 Q80 70 72 84 Q62 76 56 92Z', `url(#${id}g)`, 2.2)
    + [[60, 90], [74, 84], [88, 80], [104, 80], [118, 84], [132, 88]].map(([x, y], i) => `<path d="M${x} ${y} q-1 ${3 + i % 3} 1 ${5 + i % 2 * 2}" stroke="${MS[1]}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')
    + hl('M64 70 Q80 58 100 58', .3, 1.4);
  const leaves = `<g>${an ? `<animateTransform attributeName="transform" type="rotate" ${spl('0 96 60;1.6 96 60;0 96 60;-1.2 96 60;0 96 60', 3)}/>` : ''}`
    + leaf(62, 64, -140, 2.4, `url(#${id}v)`) + leaf(76, 52, -110, 2.2, `url(#${id}v)`) + leaf(118, 52, -60, 2.4, `url(#${id}v)`) + leaf(136, 66, -30, 2.2, `url(#${id}v)`)
    /* Pilze */
    + P('M106 54 Q106 44 114 44 Q122 44 122 54Z', `url(#${id}mu)`, 1.4) + P('M112 54 L116 54 L116 60 L112 60Z', '#f4ecd8', 1.1) + C(111, 49, 1.2, '#fff', 0) + C(117, 48, 1, '#fff', 0)
    + P('M124 60 Q124 54 129 54 Q134 54 134 60Z', `url(#${id}mu)`, 1.2) + P('M128 60 L130.4 60 L130.4 64 L128 64Z', '#f4ecd8', 1)
    /* Beeren */
    + [[70, 60], [74, 64], [66, 66]].map(([x, y]) => C(x, y, 2.6, '#5a1a4a', 1) + C(x - .8, y - .8, .8, '#e8a0d8', 0)).join('') + '</g>';
  /* Gesicht: Brauenwulst, tiefe Höhlen, glimmende Augen, Holzzähne */
  const face = P('M66 98 Q96 88 126 98 L122 106 Q96 98 70 106Z', BK[2], 1.6)
    + E(82, 112, 9, 7.4, '#140a02', 1.6) + E(110, 112, 9, 7.4, '#140a02', 1.6)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.6;1;.6', 2.2)}/>` : ''}${glow(82, 112, 14, id + 'eg')}${glow(110, 112, 14, id + 'eg')}</g>`
    + E(81, 112, 4.6, 3.6, '#c8ff6a', 1) + E(109, 112, 4.6, 3.6, '#c8ff6a', 1) + E(79.6, 111, 1.6, 1.2, '#fff', 0) + E(107.6, 111, 1.6, 1.2, '#fff', 0)
    + `<path d="M70 102 L92 108 M122 102 L100 108" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
    + P('M80 130 Q96 122 112 130 Q106 140 96 138 Q86 140 80 130Z', '#140a02', 1.8)
    + P('M84 130 L87 135 L90 129 L93 135 L96 128 L99 135 L102 129 L105 135 L108 130', '#d8c49a', 1);
  /* Greif-Ranke vorn */
  let arm;
  if(br) arm = vine('M58 106 Q36 110 28 126', 10) + P('M22 122 L28 134 L32 124 L36 134 L38 122Z', '#c8e07a', 1.4)
    + [[14, 132], [10, 146], [24, 148], [6, 120]].map(([x, y], i) => P(`M${x} ${y} l6 -3 l2 6 l-5 2Z`, i % 2 ? BK[0] : VN[0], 1.1)).join('')
    + leaf(16, 160, 40, 1.6, `url(#${id}v)`) + leaf(30, 176, 120, 1.4, `url(#${id}v)`) + limb('M12 200 Q22 190 30 200', 4, `url(#${id}bv)`);
  else if(grip) arm = vine('M58 106 Q22 104 14 134 Q10 160 26 170', 10)
    + P('M4 150 Q2 122 20 116 Q42 120 42 150 Q40 186 22 192 Q4 186 4 150Z', `url(#${id}ck)`, 2.4)
    + vine('M6 132 Q24 140 40 130', 2.4) + vine('M4 150 Q24 160 42 148', 2.4) + vine('M6 168 Q24 176 40 166', 2.4) + vine('M10 184 Q24 188 34 182', 2)
    + thorns([[4, 140, 180], [42, 160, 0], [10, 176, 200], [40, 136, -20]]) + hl('M10 128 Q8 144 10 160', .3, 1.4)
    + E(22, 124, 7, 5, '#5a4a30', 1.4, ' opacity=".7"');
  else arm = vine('M58 106 Q22 104 14 136 Q10 160 24 176', 10) + vine('M24 176 L14 190', 4) + vine('M24 176 L28 194', 4) + vine('M24 176 L36 186', 4)
    + thorns([[30, 108, -90], [14, 130, 180], [16, 158, 190], [40, 104, -80]]) + leaf(20, 120, 200, 1.6, `url(#${id}v)`);
  /* fallendes Blatt */
  const fall = an ? `<g opacity="0">${leaf(0, 0, 30, 1.4, `url(#${id}v)`)}<animateTransform attributeName="transform" type="translate" values="150 70;158 120;146 170;154 206" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="5s" repeatCount="indefinite"/></g>` : '';
  return svg(184, 222, d + shadow(96, 214, 74, 7) + pv('back', 140, 100, backArm) + legs + body + moss + leaves + face + pv('arm', 58, 106, arm) + fall);
};
EBA_KEYS.bramblegolem = 'bramble';
EBA_STATES.bramblegolem = [['Normal', {}], ['Bramble Grip', {grip:1}], ['Grip broken', {broken:1}]];
try { SVG.bramble = EBA_ART.bramblegolem(); } catch(x){}
})();
