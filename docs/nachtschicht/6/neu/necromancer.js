/* ===== 19.12. Nachtschicht Grafik: Necromancer neu (ersetzt den Eintrag in ev2/c30/eart/elite/night.js) =====
   Gleiche Schnittstelle: EBA_ART.necromancer(st) 170x216, Boden y=208; st.bones 0–3 (Zahl der Bones: Knochensplitter + Leuchten an der Hand).
   Teile wie vorher: pv('back',112,88) Stab + hinterer Arm, pv('head',86,80) Kapuze, pv('arm',62,88) vordere Hand; Anker 'bone' 42,118 und 129,116.
   Neu: Rippen-Brustpanzer mit Schädelspange, Knochen-Schulterstück mit Schädel, zerfetzte Robe mit Runensaum, Gürtel mit Kettenbuch und Schädeln,
   Stab mit Widderschädel und Seelenflamme. Leerlauf (SMIL, aus bei anim:0): Flamme flackert, Handzauber pulsiert, Splitter schweben, Bodennebel wabert. */
(() => {
const {pv, anc, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const RB = ['#4a4256', '#26202e', '#0e0b12'], HD = ['#3a3246', '#1a1520', '#060408'], BN = ['#fbf5e0', '#d2c6a2', '#8a7c58'], GR = '#7cff4a', GRD = '#2a8a2a', LT = ['#7a4a2a', '#4a2a16', '#24140a'];
const flame = (x, y, s, an, beg) => `<g transform="translate(${x} ${y}) scale(${s})"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;.86 1.16;1.06 .92;1 1', 1.2, beg)}/>` : ''}`
  + `<path d="M0 6 Q-9 0 -4 -10 Q-1 -5 0 -8 Q-2 -16 4 -22 Q4 -12 8 -6 Q10 3 0 6Z" fill="#b8ff8a" stroke="#1a6a1a" stroke-width="1"/><path d="M0 4 Q-5 0 -1 -7 Q1 -3 3 -5 Q6 1 0 4Z" fill="#f4ffe0"/></g></g>`;
const bone = (x, y, a, id, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M-6 -1.6 L6 -1.6 L6 1.6 L-6 1.6Z', `url(#${id}b)`, 1.1)}${C(-6, -1.6, 1.8, BN[1], 1)}${C(-6, 1.6, 1.8, BN[1], 1)}${C(6, -1.6, 1.8, BN[1], 1)}${C(6, 1.6, 1.8, BN[1], 1)}</g>`;

EBA_ART.necromancer = (st = {}) => { const id = uid('nc', st), nb = st.bones == null ? 2 : st.bones, an = st.anim !== 0;
  const d = defs(lg(id + 'r', RB[0], RB[1], false, RB[2]) + lg(id + 'rd', HD[0], HD[1], false, HD[2]) + lg(id + 'b', BN[0], BN[1], false, BN[2]) + lg(id + 'bv', BN[0], BN[2])
    + lg(id + 'lt', LT[0], LT[1], false, LT[2]) + lg(id + 'g', '#a8ff7a', '#2a9a2a') + glowG(id + 'gg', GR, .75) + glowG(id + 'mist', '#5aff6a', .45) + lg(id + 'ir', '#8a8a96', '#3a3a44'));
  /* Bodennebel */
  const mist = `<g>${an ? `<animate attributeName="opacity" ${spl('.5;.9;.5', 3.2)}/>` : ''}${E(86, 204, 62, 9, `url(#${id}mist)`, 0)}</g>`;
  /* Stab mit Widderschädel + Seelenflamme (hinten) */
  const staff = limb('M134 206 L128 56', 4.6, `url(#${id}bv)`) + [84, 112, 140, 168].map(y => E(129 + (206 - y) * .04, y, 4.6, 2.4, BN[1], 1.2)).join('')
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.6;1;.6', 1.8)}/>` : ''}${glow(128, 34, 24, id + 'gg')}</g>`
    + flame(128, 30, 1, an, 0)
    + P('M117 50 Q116 38 128 36 Q140 38 139 50 Q137 58 128 60 Q119 58 117 50Z', `url(#${id}b)`, 1.8)
    + limb('M121 40 Q115 30 121 22', 2.6, `url(#${id}bv)`) + limb('M135 40 Q141 30 135 22', 2.6, `url(#${id}bv)`) + C(121, 22, 1.8, BN[0], 1) + C(135, 22, 1.8, BN[0], 1)
    + P('M121 56 L135 56 Q134 63 128 64 Q122 63 121 56Z', `url(#${id}b)`, 1.4) + line('M123 58 L133 58', OL, .8)
    + E(123.4, 48, 2.6, 2.4, '#0a140a', 1) + E(132.6, 48, 2.6, 2.4, '#0a140a', 1) + C(123, 48, 1.1, GR, 0) + C(132.2, 48, 1.1, GR, 0) + line('M124 56 L132 56', OL, 1);
  const backArm = limb('M112 88 Q126 98 128 114', 7.4, `url(#${id}rd)`) + `<path d="M124 112 L122 120 M128 114 L128 122 M132 112 L134 119" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M124 112 L122 120 M128 114 L128 122 M132 112 L134 119" stroke="${BN[1]}" stroke-width="2.2" stroke-linecap="round"/>`;
  /* Robe: zerfetzter Saum mit Runen */
  const hem = 'L124 200 L116 207 L106 199 L96 207 L86 200 L76 207 L66 199 L56 206 L44 200';
  const robe = P(`M56 72 Q86 60 116 72 Q126 130 132 206 ${hem} Q46 130 56 72Z`, `url(#${id}r)`, 2.4)
    + shade('M106 74 Q126 130 132 206 L124 200 Q116 130 106 74Z', '#000', .35) + shade('M56 80 Q50 130 44 200 L52 202 Q54 130 62 84Z', '#000', .22)
    + P('M78 128 L86 206 L94 128Z', `url(#${id}rd)`, 0) + line('M78 130 L85 204 M94 130 L87 204', GRD, 1.4, .9) + line('M58 90 L52 186 M114 90 L120 186', GRD, 1.6, .7)
    + line('M62 150 Q60 176 58 196 M110 150 Q114 176 116 196', RB[2], 1.6, .7) + hl('M60 96 Q54 140 50 186', .14)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.55;1;.55', 2.6, -.8)}/>` : ''}${[52, 64, 78, 94, 108, 120].map((x, i) => `<path d="M${x} ${192 + (i % 2) * 2} l2 -5 l2 5 m-4 -2 l4 0" stroke="${GR}" stroke-width="1.1" fill="none"/>`).join('')}</g>`
    + line('M48 186 Q86 196 126 186', GRD, 1.6, .9);
  /* Rippen-Brustpanzer mit Schädelspange */
  const ribs = P('M68 82 Q86 76 104 82 L102 120 Q86 126 70 120Z', '#100c14', 1.8)
    + line('M86 84 L86 120', BN[1], 2.4)
    + [88, 96, 104, 112].map((y, i) => line(`M85 ${y} Q${76 - i} ${y + 1} 73 ${y + 6} M87 ${y} Q${96 + i} ${y + 1} 99 ${y + 6}`, BN[1], 2.2)).join('')
    + hl('M76 90 Q74 98 75 106', .35, 1);
  /* Gürtel, Kettenbuch, Schädelchen */
  const belt = P('M60 120 Q86 128 112 120 L112 128 Q86 136 60 128Z', `url(#${id}lt)`, 1.6) + line('M60 124 Q86 132 112 124', '#9a6a3a', .9, .7)
    + P('M80 122 Q86 118 92 122 Q93 130 86 132 Q79 130 80 122Z', `url(#${id}b)`, 1.4) + C(83.6, 125, 1.3, '#0a140a', 0) + C(88.4, 125, 1.3, '#0a140a', 0) + C(83.6, 125, .6, GR, 0) + C(88.4, 125, .6, GR, 0)
    + line('M102 128 Q104 136 100 140', '#8a8a96', 1.6) + P('M92 140 L108 138 L110 156 L94 158Z', `url(#${id}lt)`, 1.6) + P('M95 141 L106 140 L107 154 L96 156Z', '#2a160a', 0, ' opacity=".5"')
    + `<path d="M98 146 l3 -2 l3 2 l-3 2Z" fill="${GR}" opacity=".85"/>` + line('M108 139 L110 157', '#e8dcb8', 1.6)
    + [[66, 134], [74, 137]].map(([x, y]) => line(`M${x} ${y - 6} L${x} ${y - 2}`, '#4a2a16', 1) + P(`M${x - 3.4} ${y + 1} Q${x - 3.4} ${y - 3} ${x} ${y - 3} Q${x + 3.4} ${y - 3} ${x + 3.4} ${y + 1} Q${x + 2} ${y + 4} ${x} ${y + 4} Q${x - 2} ${y + 4} ${x - 3.4} ${y + 1}Z`, `url(#${id}b)`, 1) + C(x - 1.2, y, .8, OL, 0) + C(x + 1.2, y, .8, OL, 0)).join('');
  /* Schulterstück mit Schädel (vordere Schulter) + Knochenkette */
  const shoulder = P('M48 86 Q46 70 62 66 Q76 66 78 80 Q66 86 48 86Z', `url(#${id}rd)`, 2) + P('M52 78 Q50 66 62 64 Q74 66 72 78 Q70 84 62 84 Q54 84 52 78Z', `url(#${id}b)`, 1.6)
    + E(58, 74, 2.6, 2.4, '#0a140a', 1) + E(66, 74, 2.6, 2.4, '#0a140a', 1) + C(57.6, 74, 1, GR, 0) + C(65.6, 74, 1, GR, 0) + line('M58 81 L66 81 M60 79.6 v2.8 M62 79.6 v2.8 M64 79.6 v2.8', OL, .8)
    + hl('M56 68 Q60 65 64 65', .5, 1) + [[86, 70], [94, 70], [102, 71], [109, 74]].map(([x, y]) => C(x, y, 2.4, BN[1], 1)).join('');
  /* Kapuze mit Schädelgesicht, Augenflammen */
  const hood = P('M54 72 Q50 26 86 16 Q122 26 118 72 Q106 86 86 86 Q66 86 54 72Z', `url(#${id}rd)`, 2.4)
    + shade('M100 22 Q122 30 118 72 Q112 80 104 82 Q114 50 100 22Z', HD[2], .5) + hl('M62 40 Q68 26 82 21', .2, 1.2)
    + P('M64 68 Q62 38 86 32 Q110 38 108 68 Q98 78 86 78 Q74 78 64 68Z', '#050307', 1.6)
    + P('M72 52 Q72 38 86 36 Q100 38 100 52 Q99 58 95 60 L77 60 Q73 58 72 52Z', `url(#${id}b)`, 1.8) + shade('M93 38 Q101 42 100 52 Q99 58 95 60 L92 60 Q98 48 93 38Z', BN[2], .4)
    + glow(80, 50, 9, id + 'gg') + glow(93, 50, 9, id + 'gg') + E(80, 50, 3.8, 3.2, '#0a0a0a', 1) + E(93, 50, 3.8, 3.2, '#0a0a0a', 1)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.7;1;.7', 1.6)}/>` : ''}${C(79.4, 50, 1.8, GR, 0)}${C(92.4, 50, 1.8, GR, 0)}</g>`
    + P('M84.6 54 L86.6 57.6 L88.6 54Z', '#0a0a0a', .8)
    + P('M77 60 L95 60 Q94 67 86 68 Q78 67 77 60Z', `url(#${id}b)`, 1.6) + `<path d="M79 60.6 L93 60.6 M81.6 59 v4 M84.4 59 v4.4 M87.2 59 v4.4 M90 59 v4" stroke="${OL}" stroke-width="1"/>`
    + line('M60 66 L56 74 M112 66 L116 74', HD[2], 1.4, .8);
  /* vordere Knochenhand mit pulsierendem Zauber (Fäden zu den Bones: links.js) */
  const cast = nb ? `<g>${an ? `<animate attributeName="opacity" ${spl('.55;1;.55', 1.5)}/>` : ''}${glow(42, 118, 16, id + 'gg')}</g>`
    + (an ? `<g transform="translate(42 118)"><g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="3.2s" repeatCount="indefinite"/>${C(9, 0, 1.4, GR, 0)}${C(-6, 7, 1.1, '#d8ffc0', 0)}${C(-4, -8, 1.2, GR, 0)}</g></g>` : '') : '';
  const fing = 'M38 114 L46 112 M38 120 L46 118 M40 125 L47 121';
  const frontArm = limb('M62 88 Q46 102 44 116', 7.4, `url(#${id}rd)`) + `<path d="${fing}" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="${fing}" stroke="${BN[1]}" stroke-width="2.4" stroke-linecap="round"/>` + cast;
  /* schwebende Knochensplitter (mehr Bones = mehr Splitter) */
  const SH = [[40, 80, 30], [138, 96, -20], [30, 150, 60], [146, 150, 10], [58, 30, -40]].slice(0, 2 + Math.min(nb, 3));
  const shards = SH.map(([x, y, a], i) => `<g>${an ? `<animateTransform attributeName="transform" type="translate" ${spl(`0 0;0 ${i % 2 ? 3 : -3};0 0`, 2.4 + i * .3, -i * .5)}/>` : ''}${bone(x, y, a, id)}</g>`).join('');
  return svg(170, 216, d + shadow(86, 208, 52, 6) + mist + pv('back', 112, 88, staff) + robe + ribs + belt + pv('back', 112, 88, backArm) + pv('head', 86, 80, hood) + shoulder + pv('arm', 62, 88, frontArm) + shards
    + anc('bone', 42, 118) + anc('bone', 129, 116));
};
EBA_KEYS.necromancer = 'necromancer';
EBA_STATES.necromancer = [['Bone Ward (2 Bones)', {bones:2}], ['3 Bones', {bones:3}], ['keine Bones', {bones:0}]];
try { SVG.necromancer = EBA_ART.necromancer(); } catch(x){}
})();
