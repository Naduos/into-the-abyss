/* === ENTWURF Elites „The Shattered Peaks“: Iron Juggernaut, Granite Titan, Dwarf Thane (+ Schildträger), Storm Rune-Shaman ===
   Juggernaut: st.p 0–3 (Manometer-Nadel, Dampfwolke wächst, bei 3 glühen die Nähte), st.vent = Venting (Dampf, überhitzt).
   Granite Titan: st.plates 0–4 (fehlende Platten zeigen glühendes Inneres; 0 = Crumbling).
   Dwarf Thane: Turmschild mit Rune, st.wall = Shield Wall aktiv (Rune leuchtet, Runenlinie nach vorn).
   Shieldbearer: Tank-Diener des Thane (bildet die Shield Wall), großer Turmschild mit derselben Rune.
   Storm Rune-Shaman: st.runes 0–4 (Runensteine kreisen um den Stab, leuchtend = geladen). */
(() => {
const {anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

/* ---------------- Iron Juggernaut ---------------- */
EBA_ART.juggernaut = (st = {}) => { const id = uid('ij', st), vent = st.vent, p = vent ? 0 : (st.p || 0), hot = p >= 3;
  const IR = '#7a8090', IRD = '#363a46', BR = '#d8a040', CU = '#c8703a';
  const d = defs(lg(id + 'i', '#a4aab8', IR, false, IRD) + lg(id + 'id', '#6a7080', '#24262e') + lg(id + 'br', '#ffd88a', '#a8701a') + rg(id + 'g', '#fffaf0', '#d8d0c0', .4, .35, .8)
    + glowG(id + 'hg', '#ff4a1a', .8) + glowG(id + 'vg', '#ff8a2a', .85) + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8));
  const seam = c => hot ? line(c, '#ff5a2a', 2.2) : line(c, IRD, 1.6, .9);
  const cloud = (x, y, r, op = .9) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, `url(#${id}st)`, 1.8, ` opacity="${op}"`)).join('');
  const chimney = P('M128 56 L146 56 L144 96 L130 96Z', `url(#${id}id)`, 2.2) + P('M124 50 L150 50 L150 58 L124 58Z', `url(#${id}br)`, 1.8)
    + (vent ? '' : p ? cloud(140, 34 - p * 4, 6 + p * 3.5) : '');
  const legs = P('M58 168 L52 206 L86 206 L84 168Z', `url(#${id}id)`, 2.4) + P('M98 168 L100 206 L134 206 L126 168Z', `url(#${id}i)`, 2.4) + line('M52 196 L86 196 M100 196 L134 196', IRD, 1.6) + [58, 68, 78, 106, 116, 126].map(x => C(x, 201, 2, CU, 1)).join('');
  const backArm = P('M134 76 L160 84 L164 130 L148 136Z', `url(#${id}id)`, 2.2) + P('M144 132 L170 130 L172 160 L144 162Z', `url(#${id}id)`, 2.4) + line('M150 96 L154 128', BR, 2.4);
  const body = P('M46 70 L140 70 L148 150 L128 172 L60 172 L40 150Z', `url(#${id}i)`, 2.8) + shade('M124 70 L140 70 L148 150 L128 172 L118 172 Q132 120 124 70Z', IRD, .45)
    + P('M46 140 L148 140 L146 150 L42 150Z', `url(#${id}br)`, 1.8) + seam('M60 70 L56 140 M126 70 L132 140 M46 104 L60 104 M128 104 L146 104')
    + [[52, 80], [134, 80], [50, 130], [138, 130], [70, 160], [118, 160]].map(([x, y]) => C(x, y, 2.4, CU, 1.1)).join('') + hl('M50 78 L46 132', .2)
    + (hot ? glow(94, 150, 40, id + 'hg') : '');
  /* Manometer */
  const a = (-200 + p * 73) * Math.PI / 180;
  const gauge = C(92, 106, 22, `url(#${id}br)`, 2.4) + C(92, 106, 16, `url(#${id}g)`, 1.8) + `<path d="M${n(92 + Math.cos(130 * Math.PI / 180) * 13)} ${n(106 + Math.sin(130 * Math.PI / 180) * 13)} A13 13 0 1 1 ${n(92 + Math.cos(50 * Math.PI / 180) * 13)} ${n(106 + Math.sin(50 * Math.PI / 180) * 13)}" stroke="#2a2a2a" stroke-width="1.2" fill="none"/>`
    + `<path d="M${n(92 + Math.cos(20 * Math.PI / 180) * 13)} ${n(106 + Math.sin(20 * Math.PI / 180) * 13)} A13 13 0 0 1 ${n(92 + Math.cos(50 * Math.PI / 180) * 13)} ${n(106 + Math.sin(50 * Math.PI / 180) * 13)}" stroke="#e8302a" stroke-width="3" fill="none"/>`
    + [0, 1, 2, 3].map(i => { const t = (-200 + i * 73) * Math.PI / 180; return `<path d="M${n(92 + Math.cos(t) * 11)} ${n(106 + Math.sin(t) * 11)} L${n(92 + Math.cos(t) * 14)} ${n(106 + Math.sin(t) * 14)}" stroke="#2a2a2a" stroke-width="1.4"/>`; }).join('')
    + `<path d="M92 106 L${n(92 + Math.cos(a) * 12)} ${n(106 + Math.sin(a) * 12)}" stroke="#c8201a" stroke-width="2.4" stroke-linecap="round"/>` + C(92, 106, 2.6, IRD, 1) + hl('M76 98 Q80 90 88 88', .3);
  const head = P('M70 70 Q70 40 94 38 Q118 40 118 70Z', `url(#${id}i)`, 2.6) + P('M76 54 L112 54 L112 62 L76 62Z', '#1a1a1e', 1.8) + glow(90, 58, 14, id + 'vg') + `<rect x="78" y="56" width="26" height="4" rx="2" fill="${vent ? '#ff3a1a' : '#ff9a2a'}"/>`
    + C(94, 38, 4, `url(#${id}br)`, 1.6) + hl('M76 50 Q80 44 88 42', .25);
  const frontArm = P('M48 76 L22 88 L20 128 L38 134Z', `url(#${id}i)`, 2.2) + P('M8 128 L40 126 L42 162 L8 164Z', `url(#${id}i)`, 2.6) + line('M8 140 L42 138 M8 152 L42 150', IRD, 1.4) + line('M30 92 L28 124', BR, 2.4)
    + [[14, 132], [36, 132], [14, 158], [36, 156]].map(([x, y]) => C(x, y, 1.8, CU, 1)).join('');
  const steam = vent ? cloud(140, 30, 18, .95) + cloud(30, 186, 14, .85) + cloud(160, 176, 13, .85) + cloud(96, 22, 12, .8) + glow(94, 110, 46, id + 'hg') : '';
  return svg(184, 216, d + shadow(92, 208, 74, 7) + chimney + backArm + legs + body + gauge + head + frontArm + steam);
};
EBA_KEYS.juggernaut = 'juggernaut';
EBA_STATES.juggernaut = [['Pressure 0', {p:0}], ['1', {p:1}], ['2', {p:2}], ['3 (Full Steam)', {p:3}], ['Venting', {vent:1}]];

/* ---------------- Granite Titan ---------------- */
EBA_ART.granitetitan = (st = {}) => { const id = uid('gt', st), N = st.plates == null ? 4 : st.plates;
  const G = '#8a8a90', GD = '#46464e', GL = '#b4b4ba', LV = '#ff8a2a';
  const d = defs(lg(id + 's', GL, G, false, GD) + lg(id + 'sd', '#76767e', '#34343a') + lg(id + 'pl', '#c4c0b8', '#6a665e', false, '#4a4640') + rg(id + 'lv', '#ffe08a', '#e8501a', .5, .5, .7) + glowG(id + 'lg', LV, .75) + glowG(id + 'eg', '#ffb02a', .85));
  const glowSeam = dd => `<path d="${dd}" stroke="${OL}" stroke-width="3.6" fill="none"/><path d="${dd}" stroke="${LV}" stroke-width="1.8" fill="none"/>`;
  /* Platte i: [Form, Inneres] – Reihenfolge des Abbrechens: Brust rechts, Brust links, Schulter hinten, Schulter vorn */
  const plates = [
    ['M102 92 L134 90 L138 126 L104 130Z', 120, 110], ['M62 92 L98 92 L100 130 L64 126Z', 81, 110],
    ['M128 54 Q154 46 170 64 L168 90 L132 88Z', 150, 70], ['M28 64 Q42 46 70 54 L66 88 L30 90Z', 48, 70]];
  const plateSvg = plates.map(([dd, cx, cy], i) => i < N ? P(dd, `url(#${id}pl)`, 2.6) + line(dd.replace(/Z$/, ''), '#ffffff', .8, .15) + C(cx - 8, cy - 8, 2.2, '#5a5650', 1) + C(cx + 8, cy + 8, 2.2, '#5a5650', 1) + line(`M${cx - 6} ${cy + 2} L${cx} ${cy - 4} L${cx + 4} ${cy + 4}`, '#4a4640', 1.2, .8)
    : glow(cx, cy, 22, id + 'lg') + P(dd, `url(#${id}lv)`, 2.2) + glowSeam(`M${cx - 10} ${cy - 6} L${cx} ${cy + 2} L${cx + 8} ${cy - 8}`)).join('');
  const legs = P('M64 168 L56 210 L96 210 L94 170Z', `url(#${id}sd)`, 2.4) + P('M108 170 L106 210 L146 210 L140 168Z', `url(#${id}s)`, 2.4) + glowSeam('M70 186 L82 192 L78 202') + glowSeam('M126 182 L120 194');
  const backArm = P('M150 70 Q176 74 178 110 L176 150 L154 150 L150 110Z', `url(#${id}sd)`, 2.4) + P('M148 146 L182 144 L184 176 L150 178Z', `url(#${id}sd)`, 2.6) + glowSeam('M160 100 L168 112 L164 124');
  const body = P('M40 70 Q100 50 160 70 L150 160 Q130 176 100 176 Q70 176 50 160Z', `url(#${id}s)`, 2.8) + shade('M134 64 L160 70 L150 160 Q130 176 112 176 Q142 130 134 64Z', GD, .45)
    + glowSeam('M66 140 L80 148 L76 162 M118 140 L132 152 M98 136 L100 150') + hl('M48 80 Q44 110 54 150', .18);
  const head = P('M80 56 L82 32 Q100 24 118 32 L120 56 Q100 64 80 56Z', `url(#${id}s)`, 2.6) + P('M84 40 L116 40 L114 48 L86 48Z', '#2a2a30', 1.6) + glow(92, 44, 10, id + 'eg') + glow(108, 44, 10, id + 'eg') + E(92, 44, 4, 2.4, '#ffb02a', 1) + E(108, 44, 4, 2.4, '#ffb02a', 1);
  const frontArm = P('M44 74 Q18 80 16 116 L14 152 L38 152 L40 112Z', `url(#${id}s)`, 2.4) + P('M6 148 L44 146 L46 182 L8 184Z', `url(#${id}s)`, 2.6) + line('M6 160 L46 158 M8 172 L46 170', GD, 1.4, .8);
  const crumbs = N ? '' : [[30, 200], [160, 204], [118, 198], [20, 186]].map(([x, y], i) => P(`M${x} ${y} l6 -4 l5 4 l-3 5 l-7 0Z`, i % 2 ? '#8a8a90' : '#6a6a70', 1.2)).join('');
  return svg(192, 222, d + shadow(98, 212, 82, 7) + backArm + legs + body + head + frontArm + plateSvg + crumbs);
};
EBA_KEYS.granitetitan = 'b_granitetitan';
EBA_STATES.granitetitan = [['4 Plates', {plates:4}], ['3', {plates:3}], ['2', {plates:2}], ['1', {plates:1}], ['0 (Crumbling)', {plates:0}]];

/* ---------------- Zwerge (Thane, Schildträger, Schamane) ---------------- */
const dwarf = (id, pal, o = {}) => { const {m, md, ml, beard, beardD, skin, helm, helmD} = pal;
  const legs = P('M58 176 L56 204 L80 204 L80 178Z', `url(#${id}cl2)`, 2.2) + P('M90 178 L90 204 L114 204 L112 176Z', `url(#${id}cl)`, 2.2) + P('M50 202 L82 202 L82 210 L48 210Z', '#2a1a10', 1.8) + P('M88 202 L120 202 L122 210 L88 210Z', '#2a1a10', 1.8);
  const body = P('M48 108 Q84 92 122 108 L128 170 Q86 186 42 170Z', `url(#${id}cl)`, 2.6) + shade('M108 102 L122 108 L128 170 Q118 176 110 176 Q118 140 108 102Z', md, .5)
    + P('M44 150 L126 150 L127 162 L43 162Z', '#4a2a14', 1.8) + P('M78 148 L92 148 L92 164 L78 164Z', `url(#${id}gd)`, 1.6) + hl('M52 116 Q48 140 50 160', .18);
  const head = E(85, 78, 24, 22, skin, 2.4) + P(`M58 70 Q60 40 85 36 Q110 40 112 70 L112 74 L58 74Z`, `url(#${id}hm)`, 2.6) + P('M56 70 L114 70 L114 78 L56 78Z', `url(#${id}hm2)`, 2)
    + (o.horns ? P('M58 62 Q40 56 36 36 Q48 48 62 52Z', '#f0e6cc', 2) + P('M112 62 Q130 56 134 36 Q122 48 108 52Z', '#f0e6cc', 2) : '')
    + eye(76, 86, 3.8, pal.eyeC || '#3a7ad8') + eye(94, 86, 3.8, pal.eyeC || '#3a7ad8') + E(85, 94, 5, 4.4, mix(skin, '#c84a3a', .35), 1.6)
    + P('M58 92 Q58 120 70 136 Q78 146 85 150 Q92 146 100 136 Q112 120 112 92 Q104 100 96 98 Q85 104 74 98 Q66 100 58 92Z', `url(#${id}bd)`, 2.4)
    + line('M72 108 Q76 124 80 136 M85 106 L85 142 M98 108 Q94 124 90 136', beardD, 1.4, .8) + P('M74 100 Q85 96 96 100 Q92 104 85 103 Q78 104 74 100Z', beardD, 1.2) + hl('M66 50 Q74 42 84 40', .28);
  return {legs, body, head};
};
const dwarfDefs = (id, pal) => lg(id + 'cl', pal.ml, pal.m, false, pal.md) + lg(id + 'cl2', mix(pal.m, '#000', .2), mix(pal.md, '#000', .3)) + lg(id + 'hm', lt(pal.helm, .3), pal.helmD, false) + lg(id + 'hm2', pal.helm, pal.helmD)
  + lg(id + 'bd', lt(pal.beard, .2), pal.beardD) + lg(id + 'gd', '#ffe08a', '#b07a1a') + lg(id + 'sh', '#9a9aa6', '#4a4a58', false) + lg(id + 'wd', '#9a6a3a', '#4a2a12', false);
const RUNE = '#5ff0ff';
const rune = (x, y, s, on, id) => (on ? glow(x, y, 16 * s, id + 'rg') : '') + `<path d="M${x} ${y - 9 * s} L${x} ${y + 9 * s} M${x} ${y - 9 * s} L${x + 6 * s} ${y - 3 * s} M${x} ${y} L${x - 6 * s} ${y - 6 * s} M${x} ${y + 2 * s} L${x + 6 * s} ${y + 8 * s}" stroke="${on ? RUNE : '#7a8aa0'}" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round"/>`;

EBA_ART.dwarfthane = (st = {}) => { const id = uid('dt', st), wall = st.wall;
  const pal = {m:'#d8a030', md:'#7a5210', ml:'#f0c860', beard:'#d8582a', beardD:'#8a2a10', skin:'#f0c8a0', helm:'#b8bcc8', helmD:'#5a5e6a', eyeC:'#3a6ad8'};
  const d = defs(dwarfDefs(id, pal) + glowG(id + 'rg', RUNE, .75) + lg(id + 'hn', '#f4ead0', '#b8a070'));
  const D = dwarf(id, pal);
  const crown = P('M64 44 L62 26 L72 36 L78 20 L85 34 L92 20 L98 36 L108 26 L106 44Z', `url(#${id}gd)`, 2) + C(85, 38, 3, '#e8302a', 1.2) + [[62, 26], [78, 20], [92, 20], [108, 26]].map(([x, y]) => C(x, y, 2.2, '#e8302a', 1)).join('');
  const hammer = `<g transform="translate(132 112) rotate(14)">${P('M-3 0 L-3 -70 L3 -70 L3 0Z', `url(#${id}wd)`, 1.8)}${P('M-20 -92 L20 -92 L20 -66 L-20 -66Z', `url(#${id}sh)`, 2.4)}${P('M-22 -92 L-16 -92 L-16 -66 L-22 -66Z', `url(#${id}gd)`, 1.6)}${P('M16 -92 L22 -92 L22 -66 L16 -66Z', `url(#${id}gd)`, 1.6)}${rune(0, -79, .7, wall, id)}</g>`;
  const backArm = limb('M118 112 Q134 116 132 112', 9, `url(#${id}cl)`) + C(132, 112, 6, pal.skin, 1.8);
  const horn = P('M110 154 Q126 156 134 170 L128 174 Q120 162 108 162Z', `url(#${id}hn)`, 1.8) + P('M130 168 L138 166 L138 178 L128 176Z', `url(#${id}gd)`, 1.4);
  const shield = P('M14 96 L60 90 L62 186 Q38 196 14 186Z', `url(#${id}sh)`, 2.8) + P('M20 102 L54 98 L56 180 Q38 188 20 180Z', '#6a4a22', 1.6) + line('M20 120 L56 116 M20 160 L56 158', '#3a2410', 1.4, .8)
    + [[22, 106], [52, 102], [22, 176], [52, 174]].map(([x, y]) => C(x, y, 2.2, '#c8a040', 1)).join('') + P('M26 128 L50 126 L50 152 L26 154Z', `url(#${id}gd)`, 1.8) + rune(38, 140, 1, wall, id)
    + hl('M18 104 L18 176', .2);
  const frontArm = limb('M54 116 Q44 130 46 140', 10, `url(#${id}cl)`);
  return svg(170, 216, d + shadow(84, 208, 64, 6) + hammer + backArm + D.legs + D.body + horn + D.head + crown + frontArm + shield + anc('rune', 38, 140) + anc('rune', 128, 164));
};
EBA_KEYS.dwarfthane = 'b_dwarfthane';
EBA_STATES.dwarfthane = [['Shield Wall aus', {}], ['Shield Wall aktiv', {wall:1}]];

/* Schildträger (neuer Tank-Diener des Thane) */
EBA_ART.shieldbearer = (st = {}) => { const id = uid('sb', st), wall = st.wall == null ? 1 : st.wall;
  const pal = {m:'#8a6a4a', md:'#3e2a18', ml:'#b08a62', beard:'#a8784a', beardD:'#5a3a1a', skin:'#e8b890', helm:'#9aa0ac', helmD:'#4a4e5a', eyeC:'#3a6ad8'};
  const d = defs(dwarfDefs(id, pal) + glowG(id + 'rg', RUNE, .75));
  const D = dwarf(id, pal, {horns:1});
  const sh = P('M6 70 L66 64 L70 200 Q38 210 6 200Z', `url(#${id}sh)`, 3) + P('M14 78 L60 74 L62 192 Q38 200 14 192Z', '#5a5e6a', 1.6) + line('M14 104 L60 100 M14 140 L62 138 M14 172 L62 170', '#2a2e38', 1.4, .8)
    + [[16, 82], [58, 78], [16, 188], [58, 186]].map(([x, y]) => C(x, y, 2.6, '#c8a040', 1.2)).join('') + rune(38, 122, 1.2, wall, id)
    + hl('M10 80 L10 190', .2);
  /* Runen-Plakette auf der Schulter (Rückseite, zum Thane hin): Ankerpunkt der Runenlinie */
  const badge = P('M106 112 L124 110 L126 130 L108 132Z', `url(#${id}sh)`, 2) + rune(116, 121, .55, wall, id);
  return svg(150, 216, d + shadow(70, 208, 60, 6) + D.legs + D.body + D.head + badge + sh + anc('rune', 116, 121) + anc('rune', 38, 122));
};
EBA_KEYS.shieldbearer = null;
EBA_STATES.shieldbearer = [['Schildträger (neu)', {}]];

EBA_ART.runeshaman = (st = {}) => { const id = uid('rs', st), R = st.runes || 0;
  const pal = {m:'#2a5ab0', md:'#122a5a', ml:'#4a86d8', beard:'#f0f0f4', beardD:'#9aa0b0', skin:'#f0c8a0', helm:'#b8bcc8', helmD:'#5a5e6a', eyeC:'#5ac8ff'};
  const d = defs(dwarfDefs(id, pal) + glowG(id + 'rg', RUNE, .7) + glowG(id + 'og', '#7ad8ff', .85) + rg(id + 'orb', '#ffffff', '#3aa8ff', .4, .35, .8) + lg(id + 'rs', '#9aa0ac', '#4a4e5a'));
  const D = dwarf(id, pal, {horns:1});
  const sx = 34, sy = 46;
  const staff = limb(`M40 206 L${sx} ${sy + 8}`, 4, `url(#${id}wd)`) + glow(sx, sy, 20 + R * 4, id + 'og') + C(sx, sy, 11, `url(#${id}orb)`, 2.2) + P(`M${sx - 9} ${sy + 8} L${sx} ${sy + 12} L${sx + 9} ${sy + 8} L${sx + 6} ${sy + 16} L${sx - 6} ${sy + 16}Z`, `url(#${id}gd)`, 1.6) + C(sx - 3, sy - 4, 2.2, '#fff', 0, ' opacity=".7"')
    + (R >= 4 ? `<path d="M${sx} ${sy - 12} L${sx - 4} ${sy - 22} L${sx + 2} ${sy - 24} L${sx - 2} ${sy - 34}" stroke="#e8fcff" stroke-width="2" fill="none"/>` : '');
  /* 4 Runensteine auf einer Bahn um den Stab */
  const pos = [[sx - 26, sy + 20], [sx - 18, sy - 18], [sx + 20, sy - 20], [sx + 28, sy + 18]];
  const orbit = `<ellipse cx="${sx}" cy="${sy}" rx="30" ry="22" fill="none" stroke="${RUNE}" stroke-width="1" opacity=".35" stroke-dasharray="3 5"/>`
    + pos.map(([x, y], i) => (i < R ? glow(x, y, 12, id + 'rg') : '') + P(`M${x - 6} ${y - 7} L${x + 6} ${y - 8} L${x + 7} ${y + 6} L${x - 5} ${y + 8}Z`, `url(#${id}rs)`, 1.8)
      + `<path d="M${x - 1} ${y - 5} L${x - 3} ${y + 1} L${x + 2} ${y} L${x} ${y + 5}" stroke="${i < R ? RUNE : '#3a3e48'}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>`).join('');
  const frontArm = limb('M54 116 Q42 124 38 132', 9, `url(#${id}cl)`) + C(38, 132, 6, pal.skin, 1.8);
  const backArm = limb('M116 114 Q130 124 126 140', 9, `url(#${id}cl)`) + C(126, 142, 6, pal.skin, 1.8);
  return svg(170, 216, d + shadow(84, 208, 60, 6) + D.legs + backArm + D.body + D.head + staff + frontArm + orbit);
};
EBA_KEYS.runeshaman = 'b_runeshaman';
EBA_STATES.runeshaman = [['0 Runen', {runes:0}], ['2 Runen', {runes:2}], ['3 Runen', {runes:3}], ['4 Runen', {runes:4}]];
})();
