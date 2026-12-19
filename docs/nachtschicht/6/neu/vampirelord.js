/* ===== 19.12. Nachtschicht Grafik: Vampire Lord neu (ersetzt den Eintrag in ev2/c30/eart/elite/night.js) =====
   Gleiche Schnittstelle: EBA_ART.vampirelord(st) 170x216, Boden y=208; st.fill 0–3 (Blutkelch), st.spill (Kelch kippt).
   Teile wie vorher: pv('back',106,88) hinterer Arm, pv('head',86,80) Kragen+Kopf, pv('arm',66,88) Arm+Kelch.
   Neu: Fledermausflügel-Umhang mit Rippen und glänzendem Blutfutter, Wams mit Goldstickerei und Knopfleiste, Halstuch mit Rubinbrosche,
   hoher Kragen mit Goldsaum, Haar mit Witwenspitze und Silbersträhne, spitze Ohren, Wangenschatten, Klauenhandschuh, verzierter Kelch.
   Leerlauf (SMIL, aus bei anim:0): Umhang weht, Augen glimmen, Blut im Kelch schwappt, Brosche funkelt. */
(() => {
const {pv, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const RD = ['#e8384e', '#a8142a', '#4a0410'], CP = ['#3a2638', '#1e121e', '#0a060a'], SU = ['#4a3e54', '#2a2232', '#120e16'], SK = ['#fbf8fc', '#dcd4e4', '#a49cb4'], GD = ['#ffe9a0', '#d8a038', '#7a4a10'];

EBA_ART.vampirelord = (st = {}) => { const id = uid('vl', st), F = st.fill == null ? 1 : st.fill, sp = st.spill, an = st.anim !== 0;
  const d = defs(lg(id + 'cp', CP[0], CP[1], false, CP[2]) + lg(id + 'ci', RD[0], RD[1], false, RD[2]) + lg(id + 'su', SU[0], SU[1], false, SU[2]) + lg(id + 'sk', SK[0], SK[1], false, SK[2])
    + lg(id + 'gd', GD[0], GD[1], false, GD[2]) + lg(id + 'bl', '#ff3a50', '#7a0618') + lg(id + 'hr', '#3a3044', '#0e0a12') + glowG(id + 'eg', '#ff2a3a', .8) + glowG(id + 'rb', '#ff4a5a', .7));
  /* Fledermausflügel-Umhang: Außenseite, Blutfutter, Rippen; weht */
  const capeOut = 'M58 70 Q30 80 16 120 L26 116 L18 150 L32 140 L30 176 L46 160 L52 206 L120 206 L126 160 L142 176 L140 140 L154 150 L146 116 L156 120 Q140 80 112 70Z';
  const capeIn = 'M62 78 Q40 92 30 124 L38 120 L32 146 L42 140 L42 168 L54 156 L58 200 L112 200 L116 156 L128 168 L128 140 L138 146 L132 120 L140 124 Q130 92 108 78Z';
  const cape = `<g>${an ? `<animateTransform attributeName="transform" type="skewX" ${spl('0;1.4;0;-1.2;0', 4.4)}/>` : ''}`
    + P(capeOut, `url(#${id}cp)`, 2.4) + P(capeIn, `url(#${id}ci)`, 1.6)
    + line('M62 80 Q40 104 26 118 M62 82 Q42 120 32 144 M64 86 Q48 130 42 166 M108 80 Q130 104 144 118 M108 82 Q128 120 138 144 M106 86 Q122 130 128 166', '#5a0818', 1.5, .75)
    + hl('M40 110 Q36 130 36 150', .3, 1.4) + hl('M132 110 Q136 130 136 150', .18, 1.2) + '</g>';
  const legs = P('M66 160 L62 204 L82 204 L84 162Z', `url(#${id}su)`, 2) + P('M88 162 L90 204 L110 204 L104 160Z', `url(#${id}su)`, 2)
    + P('M56 202 L84 202 L85 210 L54 210Z', '#0e0a10', 1.6) + P('M88 202 L114 202 Q118 204 118 210 L88 210Z', '#0e0a10', 1.6) + hl('M60 206 L70 206', .35, 1) + hl('M92 206 L102 206', .3, 1);
  /* Wams: Goldstickerei, Knopfleiste, Gürtel */
  const body = P('M62 80 Q86 72 108 80 L112 164 Q86 170 60 164Z', `url(#${id}su)`, 2.4) + shade('M100 80 L108 80 L112 164 L102 166Z', SU[2], .5)
    + P('M76 80 L86 124 L96 80Z', '#f6f0f6', 1.6) + line('M80 86 Q86 96 92 86 M81 94 Q86 104 91 94', '#c8bcd0', 1, .9)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.5;1;.5', 2.2)}/>` : ''}${glow(86, 104, 8, id + 'rb')}</g>` + P('M86 98 L91 104 L86 110 L81 104Z', `url(#${id}ci)`, 1.4) + C(84.8, 102.6, 1, '#fff', 0, ' opacity=".8"')
    + line('M86 124 L86 160', '#0a080c', 1.4) + [130, 140, 150].map(y => C(90, y, 1.8, `url(#${id}gd)`, .8)).join('')
    + line('M68 96 Q72 120 68 150 M104 96 Q100 120 104 150', GD[1], 1.3, .85) + [[70, 108], [70, 132], [102, 108], [102, 132]].map(([x, y]) => `<path d="M${x - 3} ${y} Q${x} ${y - 4} ${x + 3} ${y} Q${x} ${y + 4} ${x - 3} ${y}Z" fill="none" stroke="${GD[1]}" stroke-width="1"/>`).join('')
    + P('M60 154 Q86 160 112 154 L112 161 Q86 167 60 161Z', '#140e16', 1.4) + P('M82 154 L90 154 L90 162 L82 162Z', `url(#${id}gd)`, 1.1) + hl('M66 90 Q64 120 66 150', .18);
  /* hoher Kragen mit Goldsaum */
  const collar = P('M54 80 Q46 50 56 36 Q66 56 72 70 L100 70 Q106 56 116 36 Q126 50 118 80 Q100 70 86 72 Q72 70 54 80Z', `url(#${id}ci)`, 2.2)
    + P('M58 76 Q52 54 58 44 Q64 60 70 70Z', '#2a0810', 0) + line('M56 78 Q48 52 56 38 M116 78 Q124 52 116 38', GD[1], 1.6, .9) + hl('M110 44 Q118 54 116 70', .3, 1.1);
  /* Kopf: Witwenspitze, Silbersträhne, spitze Ohren, Wangenschatten */
  const head = P('M70 62 Q66 36 86 30 Q106 36 102 62 Q96 76 86 78 Q76 76 70 62Z', `url(#${id}sk)`, 2.4)
    + shade('M70 56 Q74 66 80 70 Q74 70 71 62Z', SK[2], .5) + shade('M102 56 Q98 66 92 70 Q98 70 101 62Z', SK[2], .5)
    + P('M66 48 Q68 20 86 17 Q106 20 106 48 Q100 36 93 34 L86 46 L79 34 Q72 36 66 48Z', `url(#${id}hr)`, 2) + line('M96 22 Q102 30 102 42', '#c8c0d8', 1.6, .85)
    + hl('M74 26 Q80 21 88 20', .3, 1.2)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.55;1;.55', 2.4)}/>` : ''}${glow(78, 52, 7, id + 'eg')}${glow(94, 52, 7, id + 'eg')}</g>` + eye(78, 52, 3.6, '#e8203a') + eye(94, 52, 3.6, '#e8203a')
    + line('M84 56 L83 61 L86 62', SK[2], 1.1)
    + `<path d="M79 66 Q86 63 93 66" stroke="${OL}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` + P('M80.6 65.6 L82.2 71.4 L83.8 66Z', '#fff', .9) + P('M88.4 66 L90 71.4 L91.6 65.6Z', '#fff', .9)
    + P('M70 52 L63 40 L72 46Z', `url(#${id}sk)`, 1.4) + P('M102 52 L109 40 L100 46Z', `url(#${id}sk)`, 1.4);
  /* hinterer Arm mit Klauenhand */
  const backArm = limb('M106 88 Q118 112 112 132', 7, `url(#${id}su)`) + P('M108 130 l4 11 M112 130 l4 10 M116 128 l3 9', 'none', 1.6) + E(112, 132, 5.4, 5, '#2a222e', 1.6) + C(110.6, 130.6, 1.2, '#5a4a66', 0);
  /* Blutkelch, Füllstand 0–3, schwappt */
  const lvY = [0, 7, 3, -1][F], rot = sp ? -38 : 0, rx = 12.5 - (8 - lvY) * .12;
  const chalice = `<g transform="translate(40 112) rotate(${rot}) scale(1.5)">` + P('M-14 -16 Q-14 4 0 6 Q14 4 14 -16Z', `url(#${id}gd)`, 2)
    + (F ? `<path d="M${-13 + (8 - lvY) * .1} ${lvY - 6} Q0 ${lvY - 3} ${13 - (8 - lvY) * .1} ${lvY - 6} Q13 4 0 5 Q-13 4 ${-13 + (8 - lvY) * .1} ${lvY - 6}Z" fill="url(#${id}bl)"/>`
      + `<ellipse cx="0" cy="${lvY - 6}" rx="${n(rx)}" ry="2.2" fill="#ff4a5a" stroke="${OL}" stroke-width=".8">${an && !sp ? `<animate attributeName="ry" ${spl('2.2;1.4;2.6;2.2', 2.6)}/>` : ''}</ellipse>` : '')
    + E(0, -16, 14, 3.4, 'none', 2) + line('M-13 -14 Q0 -10 13 -14', GD[0], .9, .8)
    + P('M-2 6 L2 6 L3 18 L-3 18Z', `url(#${id}gd)`, 1.6) + E(0, 11, 3.6, 1.6, `url(#${id}gd)`, 1) + E(0, 20, 9, 3, `url(#${id}gd)`, 1.6)
    + C(0, -6, 2.6, '#e8203a', 1) + C(-.8, -6.8, .7, '#fff', 0) + C(-8, -8, 1.4, '#3a8aff', .8) + C(8, -8, 1.4, '#3a8aff', .8)
    + hl('M-10 -12 Q-9 -2 -4 2', .35) + `</g>`;
  const spill = sp ? `<path d="M26 104 Q16 112 18 128 Q20 140 14 150" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M26 104 Q16 112 18 128 Q20 140 14 150" stroke="#c8203a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    + [[10, 162, 3], [22, 170, 2.4], [6, 178, 2], [18, 186, 2.6]].map(([x, y, r]) => C(x, y, r, '#c8203a', 1.2)).join('') + E(16, 204, 14, 3, '#8a0a1e', 1.2) : '';
  /* vorderer Arm: Ärmel mit Rüschenmanschette, Klauenhandschuh */
  const frontArm = limb('M66 88 Q48 100 44 122', 7, `url(#${id}su)`) + P('M38 116 Q44 112 52 118 L50 124 Q44 120 40 122Z', '#f0eaf0', 1.2) + E(44, 124, 5.6, 5, '#2a222e', 1.6) + C(42.6, 122.6, 1.2, '#5a4a66', 0);
  return svg(170, 216, d + shadow(86, 208, 56, 6) + cape + legs + body + pv('back', 106, 88, backArm) + pv('head', 86, 80, collar + head) + pv('arm', 66, 88, frontArm + chalice + spill));
};
EBA_KEYS.vampirelord = 'vampire';
EBA_STATES.vampirelord = [['Kelch leer', {fill:0}], ['1/3', {fill:1}], ['2/3', {fill:2}], ['voll', {fill:3}], ['Spill', {fill:1, spill:1}]];
try { SVG.vampire = EBA_ART.vampirelord(); } catch(x){}
})();
