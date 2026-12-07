/* === ENTWURF Bosse: Morrgan (Wolf, Bär, Schlange, Falke), Malgrath, Vaelor, Khepri ===
   Morrgan: Formen wie bisher (graue Wolf, brauner Bär, grüne Schlange, brauner Falke), jetzt groß und kräftig.
     Gemeinsames Erkennungszeichen aller Formen: bernsteinfarbenes Auge, grüne Druiden-Spirale und Blätter im Fell/Gefieder.
     st.shifting = Verwandlungs-Fenster (Blattwirbel um die Füße, Spirale leuchtet stärker).
   Malgrath: leere Rüstung, schwebende Krone, Zepter-Schwert, Dekret-Schriftrolle (st.decree: silence/steel/fealty/haste = Siegelfarbe), st.phase 3 = Krone gesprungen, Teile schweben.
   Vaelor: Steinkoloss mit Rundschild, Aegis-Ringsegmente vor dem Körper (st.layers 0–4), st.charge 0–2 Kristallauge, st.stagger kniend.
   Khepri: aufgerichteter Skarabäus, hält die Sonne über dem Kopf und betet sie an; st.stage 0–2 + st.rad 1–3, 3 = Night (Sonne hinter ihm, Arme hängen), 'eclipse'; Sonnenuhr-Intarsie auf den Flügeldecken. */
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);   // Bosse 12 % größer als bisher
const AMBER = '#ffb21e', RUNE = '#7cf07a';
/* Druiden-Spirale (Morrgans Zeichen) */
const rune = (x, y, s, id, strong) => `${glow(x, y, 11 * s * (strong ? 1.5 : 1), id + 'rg')}<path d="M${x} ${y} m0 0 q${2 * s} ${-1 * s} ${2 * s} ${1.5 * s} q0 ${3 * s} ${-3.5 * s} ${3 * s} q${-4 * s} ${-.5 * s} ${-3.5 * s} ${-4.5 * s} q${.5 * s} ${-5 * s} ${5.5 * s} ${-5 * s} q${6 * s} ${.5 * s} ${5.5 * s} ${6.5 * s}" stroke="${RUNE}" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round" opacity="${strong ? 1 : .85}"/>`;
const runeDefs = id => glowG(id + 'rg', RUNE, .55) + lg(id + 'lf', '#9be66a', '#2f8a3a');
const swirl = (cx, cy, rx, id) => { let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .22}" fill="none" stroke="${RUNE}" stroke-width="2" opacity=".45" stroke-dasharray="10 7"/>`;
  for(let i = 0; i < 9; i++){ const a = i / 9 * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * rx * .22 - 6 - (i % 3) * 9; s += leaf(x, y, i * 40, 1.4, `url(#${id}lf)`); } return s; };

/* ---------------- Wolf ---------------- */
EBA_ART.morrganWolf = (st = {}) => { const id = uid('mw', st);
  const F = '#7f8692', FD = '#4c525e', FL = '#b9bfc9';
  const d = defs(lg(id + 'f', FL, F, true, FD) + lg(id + 'fd', '#5c626e', '#343842') + lg(id + 'm', '#6a707c', '#3a3e48') + runeDefs(id) + glowG(id + 'eg', AMBER, .7));
  const tail = P('M180 98 Q206 84 214 58 Q222 72 218 88 Q228 86 228 96 Q216 112 188 116Z', `url(#${id}m)`, 2.2) + line('M196 100 Q208 92 214 76', FD, 1.4, .8);
  const farLegs = limb('M170 132 Q182 156 174 186', 13, `url(#${id}fd)`) + E(170, 188, 9, 4, '#343842', 1.6) + limb('M84 132 Q90 160 82 186', 12, `url(#${id}fd)`) + E(80, 188, 9, 4, '#343842', 1.6);
  const body = P('M62 100 Q80 74 122 76 Q162 74 188 90 Q206 104 200 126 Q194 146 170 146 Q148 140 128 142 Q100 146 80 138 Q60 126 62 100Z', `url(#${id}f)`, 2.4)
    + shade('M80 134 Q104 142 128 138 Q150 136 168 142 Q150 146 128 144 Q100 148 80 138Z', FD, .5)
    + shade('M100 80 Q150 72 188 90 Q160 84 120 88 Q104 90 100 80Z', FD, .55)
    + line('M128 100 l6 6 M140 96 l6 6 M152 100 l6 6 M118 112 l5 5', FD, 1.4, .7) + hl('M92 84 Q120 78 150 80', .22);
  const nearBack = P('M156 110 Q190 100 202 124 Q206 146 188 156 Q166 158 158 140Z', `url(#${id}f)`, 2.2) + limb('M188 148 Q176 166 184 184', 13, F) + E(180, 188, 11, 4.6, F, 2) + line('M174 186 v3 M180 186 v3', OL, 1.2) + shade('M186 112 Q206 130 196 150 Q192 130 186 112Z', FD, .5);
  const nearFront = P('M80 110 Q102 108 108 130 Q106 144 98 150 Z', `url(#${id}f)`, 2.2) + limb('M96 134 Q102 158 96 184', 14, F) + E(91, 188, 11, 4.6, F, 2) + line('M85 186 v3 M91 186 v3', OL, 1.2);
  const mane = P('M56 70 Q66 56 84 60 Q92 48 106 56 Q118 52 120 66 Q134 70 126 84 Q138 94 124 102 Q130 116 114 116 Q112 130 98 124 Q90 136 80 124 Q68 128 68 116 Q56 110 60 98Z', `url(#${id}m)`, 2.2)
    + line('M84 70 Q90 78 88 86 M100 66 Q106 74 104 84 M112 80 Q116 88 112 96 M94 98 Q98 106 94 114 M108 104 Q110 110 106 116', '#2c3038', 1.3, .8)
    + leaf(78, 62, -70, 1.7, `url(#${id}lf)`) + leaf(108, 58, -20, 1.5, `url(#${id}lf)`) + leaf(116, 112, 60, 1.4, `url(#${id}lf)`);
  const ears = P('M64 74 L68 46 L84 72Z', '#4c525e', 2) + P('M52 74 L52 50 L68 70Z', `url(#${id}m)`, 2) + P('M56 70 L56 58 L63 68Z', '#c98c8c', 0);
  const head = P('M80 84 Q74 66 56 68 Q42 70 36 82 L14 94 Q4 100 8 108 Q12 114 24 112 L46 112 Q66 116 76 104 Q84 96 80 84Z', `url(#${id}f)`, 2.4)
    + P('M10 108 Q26 128 50 122 Q62 118 68 108 L46 112 L24 112Z', '#5a1418', 2) + P('M16 112 Q30 124 48 120 Q58 116 62 110', `url(#${id}f)`, 2)
    + teeth(14, 111, 26, 5, '#f4ecd8', 5) + `<g transform="translate(18 120) scale(1 -1)">${teeth(0, 0, 22, 4, '#f4ecd8', 4)}</g>`
    + E(9, 100, 4.6, 3.4, OL, 0) + shade('M14 96 L36 84 Q46 92 42 100 Q28 104 14 104Z', FL, .45)
    + geye(48, 86, 4.2, 3.2, AMBER, id + 'eg') + `<path d="M40 80 L56 84" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>` + line('M60 98 Q66 104 64 110', FD, 1.3) + hl('M40 76 Q50 70 62 72', .25);
  return bsvg(230, 200, d + shadow(118, 191, 92, 7) + (st.shifting ? swirl(118, 186, 96, id) : '') + tail + farLegs + body + nearBack + pv('arm', 96, 132, nearFront) + rune(150, 110, 1.5, id, st.shifting) + mane + pv('head', 82, 98, ears + head));
};

/* ---------------- Bär ---------------- */
EBA_ART.morrganBear = (st = {}) => { const id = uid('mb', st);
  const F = '#8c5a30', FD = '#583518', FL = '#b57d48', MZ = '#d3ad7c';
  const d = defs(lg(id + 'f', FL, F, false, FD) + lg(id + 'fd', '#6a4322', '#3e2410') + lg(id + 'b', '#c49262', '#94653a') + lg(id + 'mo', '#7cc45a', '#2f6e2a') + runeDefs(id) + glowG(id + 'eg', AMBER, .7));
  const farLeg = P('M96 176 Q78 190 84 212 Q86 222 96 222 L116 222 Q120 216 112 212 L110 186Z', `url(#${id}fd)`, 2.2);
  const farArm = limb('M112 132 Q94 148 74 156', 16, `url(#${id}fd)`) + E(70, 158, 13, 10, '#5a3a1e', 2) + [0, 1, 2, 3].map(i => spike(60 + i * 4, 164, 120 + i * 12, 13, 3.6, '#efe6cf')).join('');
  const body = P('M92 210 Q74 170 84 128 Q92 90 116 76 Q148 66 168 94 Q186 126 178 172 Q172 206 152 214 Q120 222 92 210Z', `url(#${id}f)`, 2.6)
    + P('M98 196 Q88 160 98 128 Q110 110 126 116 Q140 140 136 176 Q132 200 118 206Z', `url(#${id}b)`, 0) + line('M104 140 l6 4 M100 156 l7 3 M104 172 l6 3 M110 188 l6 2', '#7a5230', 1.4, .8)
    + shade('M150 84 Q180 112 178 166 Q174 200 154 212 Q170 170 164 120 Q160 100 150 84Z', FD, .55) + hl('M96 118 Q100 98 112 86', .22);
  const moss = P('M128 74 Q150 64 166 80 Q176 94 174 110 Q166 100 156 104 Q150 90 138 92 Q132 84 124 86Z', `url(#${id}mo)`, 2) + leaf(150, 70, -40, 1.8, `url(#${id}lf)`) + leaf(168, 88, 20, 1.6, `url(#${id}lf)`) + leaf(132, 78, -100, 1.4, `url(#${id}lf)`)
    + `<path d="M134 88 q2 8 -2 14 M160 104 q2 8 -1 12" stroke="#3f8a34" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const nearLeg = P('M128 172 Q160 164 162 196 L162 212 Q166 222 156 222 L126 222 Q118 216 128 212 L126 196Z', `url(#${id}f)`, 2.4) + line('M134 218 v4 M142 218 v4 M150 218 v4', OL, 1.3);
  const nearArm = limb('M134 102 Q100 102 80 128', 21, `url(#${id}f)`) + E(74, 134, 15, 12, F, 2.2) + [0, 1, 2, 3].map(i => spike(62 + i * 5, 141, 118 + i * 11, 15, 4, '#efe6cf')).join('') + line('M96 108 Q108 104 120 104', FD, 1.3, .7);
  const head = C(116, 42, 10, `url(#${id}fd)`, 2.2) + C(116, 42, 5, '#c98c7c', 0) + C(98, 36, 9.5, F, 2.2) + C(98, 36, 4.6, '#c98c7c', 0)
    + P('M124 62 Q120 38 96 38 Q74 40 68 58 L48 66 Q38 72 44 82 Q50 90 64 88 Q82 98 106 92 Q126 84 124 62Z', `url(#${id}f)`, 2.6)
    + P('M44 80 Q50 72 66 72 Q74 78 70 88 Q58 92 48 88Z', MZ, 1.8) + P('M48 86 Q58 102 76 96 L68 88Z', '#5a1418', 2) + teeth(50, 86, 16, 4, '#f4ecd8', 3)
    + E(43, 74, 5.6, 4.4, OL, 0) + geye(84, 58, 4, 3.2, AMBER, id + 'eg') + `<path d="M76 51 L92 55" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/>` + hl('M84 44 Q96 40 108 44', .24);
  return bsvg(230, 230, d + shadow(120, 221, 70, 7) + (st.shifting ? swirl(120, 216, 84, id) : '') + farLeg + farArm + body + rune(118, 156, 1.6, id, st.shifting) + moss + nearLeg + pv('arm', 134, 102, nearArm) + pv('head', 108, 52, head));
};

/* ---------------- Schlange ---------------- */
EBA_ART.morrganSerpent = (st = {}) => { const id = uid('ms', st);
  const G = '#3f9a3e', GD = '#1f5a26', GL = '#8bd864', BL = '#e8e09a';
  const d = defs(lg(id + 'g', GL, G, true, GD) + lg(id + 'gh', GL, GD, false) + lg(id + 'hd', '#5fbf4a', '#2a7030') + runeDefs(id) + glowG(id + 'eg', AMBER, .7));
  const coil = (cx, cy, rx, ry) => `${E(cx, cy, rx, ry, `url(#${id}g)`, 2.4)}${shade(`M${cx - rx} ${cy} Q${cx} ${cy + ry * 1.9} ${cx + rx} ${cy} Q${cx} ${cy + ry * 1.2} ${cx - rx} ${cy}Z`, GD, .5)}${[-.6, -.2, .2, .6].map(t => E(cx + rx * t, cy - ry * .25, 5, 3, GL, 0, ' opacity=".75"')).join('')}`;
  const tail = P('M188 206 Q214 204 220 190 Q226 180 218 176 Q216 190 196 196Z', `url(#${id}g)`, 2);
  const coils = tail + coil(128, 202, 76, 16) + coil(134, 184, 60, 15) + coil(128, 167, 44, 13);
  const neck = limb('M122 164 Q160 128 134 100 Q104 76 104 54', 26, `url(#${id}gh)`)
    + `<path d="M118 160 Q150 128 126 104 Q100 82 98 60" stroke="${BL}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>`
    + line('M114 154 l9 2 M132 136 l9 -1 M138 118 l7 -4 M126 100 l6 -5 M112 86 l7 -3 M104 72 l8 -1', '#b8ae5a', 1.4, .9);
  const hood = P('M120 46 Q140 60 134 92 Q122 102 110 90 Q100 76 96 60 Q84 74 82 62 Q88 42 120 46Z', `url(#${id}hd)`, 2.4) + E(118, 72, 7, 10, GD, 0, ' opacity=".6"');
  const head = P('M112 44 Q108 22 84 22 Q60 24 48 36 L30 42 Q24 50 32 56 L54 62 Q92 70 112 44Z', `url(#${id}g)`, 2.6)
    + P('M30 54 Q50 66 76 62 L54 58Z', BL, 1.6) + spike(42, 56, 100, 9, 3, '#fff6e0') + spike(52, 58, 96, 8, 3, '#fff6e0')
    + `<path d="M30 50 L14 52 L6 46 M14 52 L6 58" stroke="#d8303a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + E(36, 42, 2.4, 1.6, OL, 0) + geye(66, 36, 5, 3.6, AMBER, id + 'eg') + `<path d="M58 29 L76 33" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`
    + line('M80 28 Q92 26 104 32', GD, 1.4) + [[90, 34], [98, 40], [86, 44]].map(([x, y]) => E(x, y, 3.5, 2.4, GL, 0, ' opacity=".8"')).join('') + hl('M58 26 Q74 22 90 24', .25);
  return bsvg(230, 230, d + shadow(128, 220, 86, 7) + (st.shifting ? swirl(128, 214, 92, id) : '') + coils + pv('head', 124, 162, neck + hood + rune(118, 72, 1.3, id, st.shifting) + leaf(122, 42, -70, 1.7, `url(#${id}lf)`) + leaf(130, 50, -30, 1.5, `url(#${id}lf)`) + head));
};

/* ---------------- Falke ---------------- */
EBA_ART.morrganHawk = (st = {}) => { const id = uid('mh', st);
  const B = '#8c5a2c', BD = '#55341a', BL = '#c08a50', CR = '#f1e4c4', Y = '#f0b82a';
  const d = defs(lg(id + 'w', BL, B, true, BD) + lg(id + 'w2', '#a3703c', '#4a2c14') + lg(id + 'c', '#fff6e2', '#d8c29a') + lg(id + 'by', '#ffe07a', '#d9901a') + runeDefs(id) + glowG(id + 'eg', AMBER, .7));
  const feathers = (pts, col) => pts.map(([x, y, a]) => `<path d="M0 0 L22 -4 Q28 0 22 4Z" transform="translate(${x} ${y}) rotate(${a})" fill="${col}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
  const backWing = P('M128 96 Q160 40 222 22 Q230 30 224 40 Q236 44 230 56 Q238 64 226 72 Q232 82 216 84 Q218 96 198 94 Q168 104 142 120Z', `url(#${id}w2)`, 2.2)
    + line('M150 92 Q180 64 214 44 M156 102 Q190 82 222 64 M164 108 Q190 96 210 86', '#3a2210', 1.4, .8);
  const tail = P('M128 140 L118 178 Q132 190 150 186 Q162 178 160 168 L146 136Z', `url(#${id}w)`, 2.2) + line('M128 150 L126 180 M138 146 L138 184 M148 144 L152 178', BD, 1.3, .8);
  const body = P('M94 88 Q124 72 148 90 Q166 114 156 144 Q144 164 120 160 Q96 152 92 128 Q88 104 94 88Z', `url(#${id}w)`, 2.4)
    + P('M100 100 Q112 96 120 108 Q126 128 118 148 Q104 146 100 128Z', `url(#${id}c)`, 1.6) + line('M106 112 l4 3 M104 124 l5 3 M110 134 l5 2 M108 118 l4 2', '#a88c5a', 1.3, .9);
  const legs = limb('M114 146 Q104 160 88 166', 5.5, Y) + limb('M126 148 Q120 166 108 174', 5.5, Y)
    + [[86, 166], [106, 174]].map(([x, y]) => spike(x, y, 200, 9, 3, '#2a2018') + spike(x, y, 160, 9, 3, '#2a2018') + spike(x + 2, y, 120, 7, 2.6, '#2a2018')).join('');
  const frontWing = P('M116 98 Q88 58 40 48 L16 46 L30 56 L6 60 L26 68 L4 76 L28 82 L10 92 L36 94 L26 106 L56 102 Q86 110 118 116Z', `url(#${id}w)`, 2.4)
    + P('M114 100 Q90 72 54 62 Q70 84 72 102 Q96 108 114 110Z', BL, 1.6) + line('M76 72 l-4 10 M90 80 l-4 10 M102 90 l-4 8', BD, 1.3, .8)
    + line('M40 56 L22 64 M44 66 L24 76 M48 78 L26 88 M54 88 L36 100', BD, 1.3, .8)
    + hl('M58 54 Q88 64 108 88', .22) + leaf(60, 100, 160, 1.6, `url(#${id}lf)`) + leaf(74, 106, 170, 1.4, `url(#${id}lf)`);
  const head = P('M128 80 Q130 52 104 46 Q80 44 72 60 Q68 76 80 86 Q102 96 128 80Z', `url(#${id}c)`, 2.4)
    + P('M74 56 Q56 56 50 70 Q52 82 64 82 Q62 72 72 72Z', `url(#${id}by)`, 2) + `<path d="M52 76 Q56 84 64 82" stroke="${OL}" stroke-width="1.4" fill="none"/>`
    + geye(88, 62, 4.2, 3.5, AMBER, id + 'eg') + `<path d="M79 55 L97 58" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/>`
    + P('M118 52 L128 38 L126 54 L138 48 L130 62Z', BD, 1.6) + leaf(120, 48, -110, 1.6, `url(#${id}lf)`) + line('M96 80 Q108 84 118 80', '#c8b088', 1.3);
  return bsvg(240, 220, d + shadow(120, 212, 64, 6) + (st.shifting ? swirl(120, 206, 80, id) : '') + pv('back', 116, 100, backWing) + tail + body + rune(132, 128, 1.3, id, st.shifting) + legs + pv('arm', 116, 104, frontWing) + pv('head', 110, 82, head));
};
Object.assign(EBA_KEYS, {morrganWolf:'wolfform', morrganBear:'bearform', morrganSerpent:'serpentform', morrganHawk:'hawkform'});
EBA_STATES.morrganWolf = [['Wolf', {}], ['Shifting', {shifting:1}]];
EBA_STATES.morrganBear = [['Bear', {}], ['Shifting', {shifting:1}]];
EBA_STATES.morrganSerpent = [['Serpent', {}], ['Shifting', {shifting:1}]];
EBA_STATES.morrganHawk = [['Hawk', {}], ['Shifting', {shifting:1}]];
/* ---------------- Malgrath, the Hollow King ---------------- */
const DECREE = {none:'#c8202a', silence:'#8a5cff', steel:'#5aa8d8', fealty:'#e8b830', haste:'#ff6a2a'};
EBA_ART.malgrath = (st = {}) => { const id = uid('mg', st), p3 = st.phase === 3, sc = DECREE[st.decree || 'none'];
  const ST = '#4c5a7c', STD = '#1c2238', VI = '#b45cff';
  const d = defs(lg(id + 'a', '#7686aa', ST, false, STD) + lg(id + 'av', '#5a6890', '#20263e') + lg(id + 'cp', '#5a1c44', '#1e0a1a') + lg(id + 'gd', '#ffe590', '#c8901e', true, '#8a5a0a')
    + lg(id + 'bl', '#e4e8f0', '#8a94a8', false) + lg(id + 'pa', '#f4e6c0', '#d6bf8a') + glowG(id + 'vg', VI, .75) + glowG(id + 'rg', '#ff3030', .8) + glowG(id + 'sg', sc, .6));
  const o = p3 ? 2 : 1, f = (dx, dy, x) => `<g transform="translate(${dx * o} ${dy * o})">${x}</g>`;   // Geisterrüstung: Teile schweben getrennt (Phase 3 weiter auseinander)
  const EC = '#c89aff', drip = (x, y, l) => `<path d="M${x - 3} ${y} Q${x - 3} ${y + l * .6} ${x} ${y + l} Q${x + 3} ${y + l * .6} ${x + 3} ${y}Z" fill="${EC}" stroke="${OL}" stroke-width="1.2" opacity=".9"/><circle cx="${x}" cy="${y + l + 5}" r="2.2" fill="${EC}" opacity=".8"/>`;
  const wisp = (x, y, k) => `<path d="M${x} ${y} q${-6 * k} ${-8} 0 ${-16} q${6 * k} ${-8} 0 ${-16}" stroke="${EC}" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/>`;
  const cape = P('M74 92 Q120 76 168 92 Q190 160 206 252 L188 244 L176 258 L160 246 L144 260 L128 248 L112 260 L96 246 L80 258 L66 244 L40 254 Q56 160 74 92Z', `url(#${id}cp)`, 2.4)
    + line('M96 120 Q90 190 86 246 M146 120 Q154 190 160 246', '#12060f', 1.6, .7) + shade('M168 92 Q190 160 206 252 L188 244 Q176 170 160 100Z', '#000', .3);
  const legs = f(0, 3, P('M98 186 L94 238 L84 252 Q84 258 92 258 L112 258 L112 238 L114 186Z', `url(#${id}av)`, 2.2) + P('M128 186 L128 238 L128 258 L150 258 Q156 258 154 252 L146 238 L144 186Z', `url(#${id}a)`, 2.2)
    + P('M92 212 L114 210 L114 226 L92 226Z', `url(#${id}a)`, 1.8) + P('M128 210 L148 212 L148 226 L128 226Z', `url(#${id}a)`, 1.8));
  const fauld = P('M84 168 L156 168 L162 196 Q140 204 120 198 Q100 204 78 196Z', `url(#${id}av)`, 2.2) + line('M86 182 L154 182', STD, 1.4) + line('M120 170 L120 198', STD, 1.4);
  const torso = P('M84 92 Q120 82 156 92 L162 150 Q152 172 120 176 Q88 172 78 150Z', `url(#${id}a)`, 2.6)
    + shade('M140 90 Q150 92 156 92 L162 150 Q154 166 136 172 Q148 130 140 90Z', STD, .5)
    + line('M120 98 L120 168 M96 108 Q120 116 144 108', STD, 1.5, .9) + hl('M90 100 Q96 124 92 146', .22)
    + glow(120, 134, 26, id + 'vg') + P('M112 124 L120 114 L128 124 L124 146 L116 146Z', '#2a0a3a', 1.8) + `<path d="M116 128 L120 120 L124 128 L122 142 L118 142Z" fill="${VI}" opacity=".9"/>`;
  const neck = E(120, 86, 22, 7, '#0e0a18', 2.4) + `<ellipse cx="120" cy="86" rx="16" ry="4" fill="${VI}" opacity=".55"/>` + glow(120, 78, 22, id + 'vg');
  const pauld = (x, flip, g) => f(flip * 5, -5, P(`M${x} 84 Q${x + flip * 30} 76 ${x + flip * 40} 96 Q${x + flip * 42} 112 ${x + flip * 34} 118 L${x + flip * 26} 110 L${x + flip * 18} 120 L${x + flip * 10} 108 L${x} 112Z`, g, 2.4)
    + line(`M${x + flip * 4} 96 Q${x + flip * 22} 88 ${x + flip * 36} 100`, '#ffd76a', 1.6, .85) + spike(x + flip * 26, 80, -90 - flip * 30, 14, 6, `url(#${id}av)`));
  const backArm = f(6, 0, limb('M164 108 Q178 130 176 150', 13, `url(#${id}av)`) + P('M168 146 Q182 142 186 154 L182 164 L168 160Z', `url(#${id}av)`, 2));
  const scroll = p3 ? '<g class="mgScrollSlot"></g>' : '<g class="mgScroll">' + P('M170 150 Q186 146 200 152 L204 224 Q190 218 176 222Z', `url(#${id}pa)`, 2) + E(185, 150, 16, 4, '#e8d4a0', 1.8) + E(190, 224, 15, 4, '#cbb27a', 1.8)
    + line('M180 164 L196 166 M180 172 L198 174 M180 180 L196 182 M180 188 L198 190 M180 196 L192 198', '#6a5030', 1.2, .8)
    + glow(190, 208, 20, id + 'sg') + `<g transform="translate(190 208) scale(1.45) translate(-190 -208)"><path d="M182 206 Q184 198 192 200 Q200 202 198 210 Q196 218 188 216 Q180 214 182 206Z" fill="${sc}" stroke="${OL}" stroke-width="1.6"/>`
    + `<path d="M186 208 L188 204 L190 207 L192 203 L194 208Z" fill="${dk(sc, .45)}"/>` + `<path d="M188 216 L186 228 M192 216 L195 227" stroke="${sc}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
  const sword = `<g transform="translate(56 0)">` + P('M-5 40 L0 22 L5 40 L5 196 L-5 196Z', `url(#${id}bl)`, 2) + line('M0 40 L0 192', '#6a7488', 1.2) + P('M-20 196 L20 196 L16 204 L-16 204Z', `url(#${id}gd)`, 2)
    + P('M-4 204 L4 204 L4 226 L-4 226Z', '#3a1a2a', 1.8) + C(0, 232, 7, `url(#${id}gd)`, 2) + C(0, 232, 3.2, '#ff3a3a', 0) + C(0, 200, 3.2, '#b45cff', 0) + `</g>`;
  const armLimb = f(-6, 2, limb('M84 106 Q66 144 62 206', 14, `url(#${id}a)`)), armFist = f(-6, 2, P('M51 206 Q62 199 71 207 L69 222 Q60 226 51 220Z', `url(#${id}a)`, 2.2) + line('M54 212 L67 212 M54 217 L67 217', STD, 1.2));   // Nutzer 05.12.: Schwert vor dem Arm, Faust darueber
  const crownY = p3 ? 34 : 40;
  const crown = glow(120, crownY + 18, 34, id + 'vg') + `<path d="M108 ${crownY + 40} Q112 ${crownY + 30} 116 ${crownY + 36} M132 ${crownY + 40} Q128 ${crownY + 30} 124 ${crownY + 36}" stroke="${VI}" stroke-width="2" fill="none" opacity=".6"/>`
    + `<g transform="translate(120 ${crownY})">` + P('M-26 18 L-30 -10 L-16 2 L-8 -20 L0 -4 L8 -20 L16 2 L30 -10 L26 18Z', `url(#${id}gd)`, 2.4)
    + P('M-26 12 L26 12 L26 22 L-26 22Z', `url(#${id}gd)`, 2.2) + [-30, -8, 8, 30].map((x, i) => C(x, [-10, -20, -20, -10][i], 2.6, '#ff4a3a', 1.2)).join('')
    + glow(0, 6, 14, id + 'rg') + C(0, 6, 6.5, '#d81a2a', 1.8) + C(-2, 4, 2, '#ffb0a0', 0, ' opacity=".7"') + [-16, 16].map(x => E(x, 17, 3, 2.4, '#7a4ad8', 1)).join('')
    + hl('M-22 15 L-6 15', .3) + (p3 ? `<path d="M2 -4 L-3 4 L3 10 L-2 22" stroke="#ff6a3a" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M2 -4 L-3 4 L3 10 L-2 22" stroke="#fff0a0" stroke-width=".9" fill="none"/>` : '') + `</g>`;
  const p3fx = p3 ? [[70, 100], [170, 98], [120, 180], [96, 200], [150, 196]].map(([x, y]) => glow(x, y, 10, id + 'vg')).join('') : '';
  const spirit = `<path d="M96 84 Q120 70 146 84 Q172 110 168 170 Q166 220 152 256 L92 256 Q76 220 74 170 Q70 110 96 84Z" fill="${VI}" opacity=".32"/>` + `<path d="M96 84 Q120 70 146 84 Q172 110 168 170 Q166 220 152 256 L92 256 Q76 220 74 170 Q70 110 96 84Z" fill="none" stroke="#e0c0ff" stroke-width="1.4" opacity=".45"/>`;
  const aura = glow(120, 150, 100, id + 'vg') + spirit + `<ellipse cx="122" cy="260" rx="84" ry="9" fill="${VI}" opacity=".35"/>` + `<path d="M60 260 q10 -6 20 0 q10 6 20 0 M140 260 q10 -6 20 0 q10 6 20 0" stroke="${EC}" stroke-width="2" fill="none" opacity=".6"/>`;
  const ecto = drip(98, 176, 10) + drip(140, 176, 14) + drip(120, 200, 9) + drip(58, 216, 12) + drip(182, 166, 9) + wisp(70, 96, 1) + wisp(176, 92, -1) + wisp(110, 250, 1) + wisp(150, 250, -1);
  const upper = `<g opacity=".82">` + torso + p3fx + pauld(84, -1, `url(#${id}a)`) + pauld(156, 1, `url(#${id}av)`) + neck + backArm + scroll + pv('arm', 78, 106, armLimb + sword + armFist) + `</g>`;
  return bsvg(240, 268, d + aura + `<g opacity=".55">${cape}</g>` + `<g opacity=".78">${legs}${f(0, 1.5, fauld)}</g>` + glow(120, 172, 22, id + 'vg') + upper + ecto + crown);
};
EBA_KEYS.malgrath = 'boss';
EBA_STATES.malgrath = [['Phase 1', {}], ['Silence', {decree:'silence'}], ['Steel', {decree:'steel'}], ['Fealty', {decree:'fealty'}], ['Haste', {decree:'haste'}], ['Phase 3', {phase:3, decree:'haste'}]];

/* ---------------- Vaelor, the Aegis Colossus ---------------- */
EBA_ART.vaelor = (st = {}) => { const id = uid('va', st), L = st.layers == null ? 3 : st.layers, MX = st.max || (L > 3 ? 4 : 3), ch = st.charge || 0, sg = st.stagger;
  const S1 = '#aebdd2', S2 = '#6e7f9c', S3 = '#3c4862', CY = '#5ff0ff';
  const d = defs(lg(id + 's', S1, S2, false, S3) + lg(id + 'sd', '#7a8aa6', '#2e3850') + rg(id + 'sh', '#b8c6da', '#4c5a76', .4, .35, .8) + lg(id + 'gd', '#ffe08a', '#b07a1a')
    + glowG(id + 'cg', CY, .8) + glowG(id + 'eg', CY, ch ? .9 : .5) + glowG(id + 'lr', '#ff3a2a', ch === 2 ? .95 : ch ? .85 : .72) + rg(id + 'lc', '#ffd0b0', '#d8181a', .45, .4, .7));
  const crack = (x) => line(x, '#2a3248', 1.4, .8);
  /* Brustkern: Kristallauge, lädt in 2 Stufen */
  /* Laserkern (rot): lädt in 2 Stufen, durch die Aegis-Schichten sichtbar */
  const LR = '#ff3a2a', core = (x, y) => glow(x, y, 26 + ch * 16, id + 'lr') + C(x, y, 17, '#2a1418', 2.6) + C(x, y, 12, `url(#${id}lc)`, 1.6)
    + `<path d="M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3}Z" fill="${ch === 2 ? '#fff4e0' : ch ? '#ffc0a0' : '#ff8a6a'}" opacity=".9"/>`
    + (ch ? [...Array(ch)].map((_, i) => `<circle cx="${x}" cy="${y}" r="${21 + i * 8}" fill="none" stroke="${LR}" stroke-width="${2.2 - i * .5}" opacity="${.85 - i * .25}"/>`).join('') : '') + `<circle cx="${x - 4}" cy="${y - 4}" r="1.6" fill="#fff" opacity=".6"/>`
    + (ch === 2 ? `<path d="M${x - 17} ${y} L${x - 40} ${y - 2} M${x - 16} ${y - 6} L${x - 34} ${y - 14} M${x - 16} ${y + 6} L${x - 34} ${y + 14}" stroke="#ffb0a0" stroke-width="1.6" opacity=".8" stroke-linecap="round"/>` : '');
  const head = (x, y) => P(`M${x - 18} ${y + 14} L${x - 20} ${y - 10} Q${x} ${y - 22} ${x + 20} ${y - 10} L${x + 18} ${y + 14}Z`, `url(#${id}s)`, 2.4)
    + P(`M${x - 22} ${y - 10} L${x - 30} ${y - 34} L${x - 12} ${y - 16}Z`, '#8ff4ff', 1.8) + P(`M${x + 12} ${y - 16} L${x + 26} ${y - 36} L${x + 20} ${y - 10}Z`, '#6adcf0', 1.8)
    + `<rect x="${x - 15}" y="${y - 3}" width="30" height="6" rx="2" fill="#0e1828" stroke="${OL}" stroke-width="1.4"/>` + glow(x - 4, y, 12, id + 'cg') + `<rect x="${x - 13}" y="${y - 1.5}" width="20" height="3" rx="1.5" fill="${sg ? '#4aa8b8' : CY}"/>`;
  const shield = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">` + C(0, 0, r, `url(#${id}sh)`, 2.6) + C(0, 0, r * .78, 'none', 2) + `<circle r="${r * .78}" fill="none" stroke="${S3}" stroke-width="1.4" stroke-dasharray="4 5" opacity=".7"/>`
    + `<path d="M0 ${-r * .55} L${r * .2} ${-r * .12} L${r * .55} 0 L${r * .2} ${r * .12} L0 ${r * .55} L${-r * .2} ${r * .12} L${-r * .55} 0 L${-r * .2} ${-r * .12}Z" fill="url(#${id}gd)" stroke="${OL}" stroke-width="1.6"/>`
    + C(0, 0, r * .16, CY, 1.4) + crack(`M${r * .5} ${-r * .62} L${r * .3} ${-r * .3} L${r * .42} ${-r * .14}`) + hl(`M${-r * .7} ${-r * .3} Q${-r * .6} ${-r * .62} ${-r * .3} ${-r * .75}`, .22) + `</g>`;
  /* Aegis-Schichten: Ringsegmente vor dem Körper; gebrochene als blasse Splitter */
  const aegis = (cx, cy) => { let s = ''; for(let i = MX - 1; i >= 0; i--){ const rx = 58 + i * 12, ry = 80 + i * 10, a0 = 115 * Math.PI / 180, a1 = 245 * Math.PI / 180;
      const pt = a => `${n(cx + Math.cos(a) * rx)} ${n(cy + Math.sin(a) * ry)}`, arc = `M${pt(a0)} A${rx} ${ry} 0 0 1 ${pt(a1)}`;
      if(i < L) s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${CY}" opacity=".07"/><path d="${arc}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/><path d="${arc}" stroke="${CY}" stroke-width="4.2" fill="none" stroke-linecap="round" opacity=".9"/><path d="${arc}" stroke="#e8ffff" stroke-width="1.1" fill="none" opacity=".7"/>`;
      else s += `<path d="${arc}" stroke="${CY}" stroke-width="2.2" fill="none" stroke-dasharray="7 11" opacity=".35"/>`; }
    return s; };
  if(sg){   // Staggered: kniend, Schild am Boden, Schichten aus
    const body = P('M62 120 L162 116 L176 186 L148 210 L92 212 L58 188Z', `url(#${id}s)`, 2.6) + shade('M146 118 L162 116 L176 186 L148 210 Q160 170 146 118Z', S3, .45)
      + crack('M86 140 L98 156 L92 172 M150 140 L140 160 M120 190 L116 206') + core(116, 162);
    const legs = P('M96 206 L70 230 L64 258 L104 258 L108 232 L120 212Z', `url(#${id}sd)`, 2.4) + P('M132 210 L168 220 L196 248 L196 258 L146 258 L150 244 L128 232Z', `url(#${id}s)`, 2.4);
    const arm = limb('M164 128 Q190 160 186 214', 22, `url(#${id}sd)`) + C(186, 222, 16, `url(#${id}sd)`, 2.4);
    return bsvg(240, 268, d + shadow(124, 260, 96, 8) + arm + legs + body + C(66, 124, 20, `url(#${id}s)`, 2.4) + C(164, 122, 20, `url(#${id}sd)`, 2.4) + head(114, 104)
      + limb('M68 130 Q56 170 60 200', 20, `url(#${id}s)`) + shield(52, 228, 40, -20) + `<path d="M40 236 l-6 8 M70 248 l4 8" stroke="${CY}" stroke-width="2" opacity=".5"/>`);
  }
  const legs = P('M84 186 L78 236 L66 258 L112 258 L110 236 L114 186Z', `url(#${id}sd)`, 2.4) + P('M126 186 L130 236 L126 258 L174 258 L164 236 L160 186Z', `url(#${id}s)`, 2.4)
    + crack('M92 214 L100 222 L96 232 M142 206 L148 216') + line('M66 250 L112 250 M126 250 L174 250', S3, 1.4, .7);
  const backArm = limb('M166 98 Q196 130 194 176', 24, `url(#${id}sd)`) + C(194, 186, 18, `url(#${id}sd)`, 2.4) + line('M186 182 l14 4 M188 190 l12 2', S3, 1.4);
  const body = P('M68 84 L172 84 L184 160 L152 190 L88 190 L56 160Z', `url(#${id}s)`, 2.8) + shade('M150 84 L172 84 L184 160 L152 190 Q168 140 150 84Z', S3, .45)
    + P('M88 162 L152 162 L146 190 L94 190Z', `url(#${id}sd)`, 2) + crack('M80 110 L92 124 L86 138 M156 104 L146 122 M100 176 L106 186 M136 172 L130 184') + hl('M74 92 L66 150', .22) + core(120, 124);
  const shoulders = P('M56 72 Q78 58 98 76 L94 100 Q72 108 56 96Z', `url(#${id}s)`, 2.4) + P('M144 76 Q164 58 186 72 L186 98 Q168 108 148 100Z', `url(#${id}sd)`, 2.4);
  const frontArm = limb('M72 98 Q50 126 58 150', 22, `url(#${id}s)`);
  return bsvg(240, 268, d + shadow(122, 260, 96, 8) + pv('back', 166, 98, backArm) + legs + body + shoulders + head(120, 62) + pv('arm', 72, 98, frontArm + shield(56, 156, 44)) + aegis(122, 132));
};
EBA_KEYS.vaelor = 'aegis';
EBA_STATES.vaelor = [['Aegis 3/3', {}], ['2/3', {layers:2}], ['1/3', {layers:1}], ['4/4 (<50%)', {layers:4, max:4}], ['Charging 1', {layers:2, charge:1}], ['Charging 2', {layers:1, charge:2}], ['Staggered', {layers:0, stagger:1}]];

/* ---------------- Khepri, the Sun Devourer ----------------
   Aufgerichteter Skarabäus (Vorderansicht, kniend auf den Hinterbeinen), hält die Sonne mit beiden Vorderbeinen über dem Kopf
   und betet sie an: Kopf im Nacken, Rechen-Kopfschild und Augen zur Sonne. Mittelbeine in Anbetung erhoben.
   Night: Sonne sinkt hinter ihm, Arme hängen, Kopf gesenkt. Eclipse: hält die schwarze Sonne ekstatisch hoch, alle Arme oben, rote Augen. */
EBA_ART.khepri = (st = {}) => { const id = uid('kh', st), stage = st.stage == null ? 0 : st.stage, ecl = stage === 'eclipse', night = stage === 3, rad = ecl || night ? 0 : (st.rad || 1), dial = ecl ? -1 : stage;
  const LA = '#2c4cb0', LAD = '#14245e', GD = '#f2c23a', TQ = '#3ad0c0', X = 125;
  const SUN = [['#fff8c8', '#ffc21a', X, 52], ['#fffbe0', '#ffd23a', X, 48], ['#ffd08a', '#e8641a', X, 54], ['#c8502a', '#4a1008', 74, 186]];
  const [s0, s1, sx, sy] = ecl ? ['#2a1a1a', '#050304', X, 46] : SUN[stage], sr = night ? 44 : 36;
  const d = defs(lg(id + 'el', '#5a7ae8', LA, false) + lg(id + 'er', LA, LAD, false) + lg(id + 'pn', '#4a6ad8', LA, true, LAD) + lg(id + 'gd', '#ffe58a', '#c8901e') + lg(id + 'lg', '#34407a', '#121a3c')
    + rg(id + 'sun', s0, s1, .45, .4, .7) + glowG(id + 'sg', ecl ? '#ff3a1a' : night ? '#a8301a' : stage === 2 ? '#ff8a2a' : '#ffd23a', ecl ? .9 : night ? .4 : .45 + rad * .12) + glowG(id + 'eg', ecl ? '#ff2a2a' : '#5ff0e0', night ? .35 : .8));
  const rays = (k, len, col) => { let s = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2 + .2, r0 = sr + 3, w = .09;
      s += `<path d="M${n(sx + Math.cos(a - w) * r0)} ${n(sy + Math.sin(a - w) * r0)} L${n(sx + Math.cos(a) * (r0 + len))} ${n(sy + Math.sin(a) * (r0 + len))} L${n(sx + Math.cos(a + w) * r0)} ${n(sy + Math.sin(a + w) * r0)}Z" fill="${col}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`; } return s; };
  let sun;
  if(ecl) sun = glow(sx, sy, sr * 2.1, id + 'sg') + rays(16, 13, '#e8321a') + C(sx, sy, sr + 4, '#ff5a1a', 2.2) + C(sx, sy, sr, `url(#${id}sun)`, 2.4) + `<circle cx="${sx}" cy="${sy}" r="${sr - 6}" fill="none" stroke="#ff2a1a" stroke-width="1.2" opacity=".6"/>`;
  else sun = glow(sx, sy, sr * (night ? 1.5 : 1.3 + rad * .3), id + 'sg') + (rad >= 2 ? rays(rad === 3 ? 16 : 10, rad === 3 ? 15 : 9, stage === 2 ? '#ff9a3a' : '#ffd23a') : '') + C(sx, sy, sr, `url(#${id}sun)`, 2.6)
    + `<circle cx="${sx}" cy="${sy}" r="${sr - 7}" fill="none" stroke="${night ? '#2a0804' : '#e08a10'}" stroke-width="1.6" opacity=".6"/>` + (night ? '' : hl(`M${sx - 24} ${sy - 12} Q${sx - 18} ${sy - 25} ${sx - 5} ${sy - 30}`, .28, 1.2));
  const legC = `url(#${id}lg)`, leg = (dd, w = 9) => limb(dd, w, legC);
  /* Spiegeln an der Mittelachse: f(s) mit s = -1 links, +1 rechts */
  const both = f => f(-1) + f(1), x = (s, dx) => n(X + s * dx);
  /* Hinterbeine: kniend, Knie am Boden, Füße nach außen */
  const hind = both(s => leg(`M${x(s, 30)} 250 Q${x(s, 58)} 258 ${x(s, 62)} 278 L${x(s, 86)} 281`, 10) + spike(+x(s, 86), 281, s < 0 ? 180 : 0, 9, 4, legC));
  /* Mittelbeine: Anbetung (Hände seitlich erhoben), Night hängend, Eclipse weit nach oben */
  const midP = ecl ? [[50, 186], [86, 160], [96, 122]] : night ? [[50, 190], [76, 214], [80, 250]] : [[50, 188], [84, 178], [102, 150]];
  const mid = both(s => { const [a, b, c] = midP; return leg(`M${x(s, a[0])} ${a[1]} Q${x(s, b[0])} ${b[1]} ${x(s, c[0])} ${c[1]}`, 8) + spike(+x(s, c[0]), c[1], night ? 90 : s < 0 ? (ecl ? -125 : -150) : (ecl ? -55 : -30), 8, 4, legC); });
  /* Flügeldecken: zwei Hälften, goldene Naht, Sonnenuhr-Intarsie */
  const ely = P(`M${X} 164 Q72 166 70 212 Q74 262 ${X} 268Z`, `url(#${id}el)`, 2.6) + P(`M${X} 164 Q178 166 180 212 Q176 262 ${X} 268Z`, `url(#${id}er)`, 2.6)
    + shade(`M${X + 40} 180 Q178 214 168 248 Q150 266 ${X + 4} 266 Q160 250 ${X + 40} 180Z`, LAD, .45) + line(`M${X} 166 L${X} 267`, GD, 1.6)
    + line('M84 188 Q90 230 108 256', GD, 1.6, .85) + line('M166 188 Q160 230 142 256', GD, 1.6, .85) + (night ? '' : hl('M84 196 Q88 180 104 172', .22, 1.2));
  const dcx = X, dcy = 214, dr = 18, ang = [200, 250, 290, 340].map(a => a * Math.PI / 180);
  const dialSvg = C(dcx, dcy, dr + 4, LAD, 1.6) + `<path d="M${n(dcx + Math.cos(ang[0]) * dr)} ${n(dcy + Math.sin(ang[0]) * dr)} A${dr} ${dr} 0 0 1 ${n(dcx + Math.cos(ang[3]) * dr)} ${n(dcy + Math.sin(ang[3]) * dr)}" stroke="${GD}" stroke-width="2" fill="none" opacity=".9"/>`
    + ang.map((a, i) => C(dcx + Math.cos(a) * dr, dcy + Math.sin(a) * dr, i === dial ? 3.6 : 2, i === dial ? (i === 3 ? '#8aa0ff' : '#ffe58a') : '#8a6a20', 1)).join('')
    + (ecl ? C(dcx, dcy - dr, 3.6, '#ff3a1a', 1) : `<path d="M${dcx} ${dcy} L${n(dcx + Math.cos(ang[dial]) * (dr - 4))} ${n(dcy + Math.sin(ang[dial]) * (dr - 4))}" stroke="${GD}" stroke-width="2" stroke-linecap="round"/>`) + C(dcx, dcy, 2.4, GD, 1);
  /* Halsschild */
  const pron = P(`M80 166 Q80 134 ${X} 128 Q170 134 170 166 Q150 176 ${X} 172 Q100 176 80 166Z`, `url(#${id}pn)`, 2.6) + line(`M88 162 Q${X} 172 162 162`, GD, 1.8, .9)
    + line(`M${X - 14} 146 Q${X} 138 ${X + 14} 146`, GD, 1.6, .8) + (night ? '' : hl('M92 146 Q100 136 116 133', .22, 1.1));
  /* Vorderbeine: Sonne mit beiden Händen über dem Kopf (Night: hängend) – Schienbein mit Grabzähnen */
  const hand = s => ecl ? [x(s, 40), sy + 14] : [x(s, 36), sy + 12];
  const elb = s => ecl ? [x(s, 92), 104] : night ? [x(s, 64), 186] : [x(s, 82), 116];
  const fore = both(s => { const [hx, hy] = night ? [x(s, 52), 228] : hand(s), [ex, ey] = elb(s), sh = [x(s, 38), 146];
    const teethS = night ? '' : [.35, .6].map(t => { const px = +ex + (hx - ex) * t, py = ey + (hy - ey) * t; return spike(px, py, s < 0 ? (ecl ? 200 : 210) : (ecl ? -20 : -30), 8, 4, legC); }).join('');
    return leg(`M${sh[0]} ${sh[1]} L${ex} ${ey} L${hx} ${hy}`, 10) + teethS
      + (night ? spike(+hx, hy, 90, 9, 4, legC) : spike(+hx, hy, s < 0 ? -40 : 220, 9, 4, legC) + spike(+hx, hy, s < 0 ? -80 : 260, 8, 4, legC)); });
  /* Kopf: im Nacken (Rechen-Kopfschild zeigt nach oben, Pupillen oben) bzw. gesenkt (Night) */
  const ec = ecl ? '#ff3a2a' : night ? '#2a8a80' : TQ;
  const eyeU = (ex, ey, up) => glow(ex, ey, 12, id + 'eg') + E(ex, ey, 6, 5, ec, 1.4) + C(ex, ey + (up ? -2 : 2), 2.3, OL, 0) + C(ex - 1.6, ey - 1.6, 1.1, '#fff', 0, ' opacity=".8"');
  const ant = both(s => night ? line(`M${x(s, 18)} 128 Q${x(s, 34)} 132 ${x(s, 40)} 140`, OL, 2.6) + E(+x(s, 42), 142, 4, 5, GD, 1.2)
    : line(`M${x(s, 22)} 120 Q${x(s, 36)} 112 ${x(s, 44)} 104`, OL, 2.8) + `<g transform="rotate(${s * 35} ${x(s, 46)} 100)">` + E(+x(s, 46), 100, 4, 7, GD, 1.3) + line(`M${x(s, 46) - 3.5} 98 L${+x(s, 46) + 3.5} 98 M${x(s, 46) - 3.5} 102 L${+x(s, 46) + 3.5} 102`, OL, 1) + `</g>`);
  const head = night
    ? ant + P(`M100 132 Q98 118 ${X} 114 Q152 118 150 132 L146 146 L140 138 L134 148 L${X} 140 L116 148 L110 138 L104 146Z`, `url(#${id}gd)`, 2.4) + eyeU(106, 128, false) + eyeU(144, 128, false)
    : ant + P(`M100 134 Q92 118 96 104 Q98 96 104 94 Q106 88 112 89 Q116 84 121 86 Q${X} 82 129 86 Q134 84 138 89 Q144 88 146 94 Q152 96 154 104 Q158 118 150 134 Q${X} 141 100 134Z`, `url(#${id}gd)`, 2.4)
      + line(`M${X} 110 L${X} 89 M${X} 110 L113 92 M${X} 110 L137 92 M${X} 110 L103 99 M${X} 110 L147 99`, '#c8901e', 1.3, .8) + eyeU(105, 120, true) + eyeU(145, 120, true) + hl('M106 104 Q112 96 118 94', .25, 1);
  return bsvg(250, 290, d + shadow(X, 281, 92, 8) + sun + hind + mid + ely + dialSvg + fore + pron + head + anc('sun', sx, sy));
};
EBA_KEYS.khepri = 'b_khepri';
EBA_STATES.khepri = [['Dawn (Radiance 1)', {stage:0, rad:1}], ['Zenith (2)', {stage:1, rad:2}], ['Dusk (3)', {stage:2, rad:3}], ['Night', {stage:3}], ['Eclipse', {stage:'eclipse'}]];
})();
