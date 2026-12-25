/* ===== BOSSART5 (17.12.): neue Figuren der 5 Biom-Bosse, vom Nutzer gewählt =====
   Morrgan v2 (Wolf/Bär/Schlange/Falke, Formwechsel morpht), Vaelor v2. Malgrath, Khepri und Gearheart liegen in eart/boss_rev_mk.js und eart/boss_rev_go.js. Gleiche Schnittstelle wie EBA_ART (st -> SVG), gleiche viewBox, Teile (.eaP) und Anker -> Angriffe,
   Sonderaktionen, Effekte am Ziel und Klänge unverändert. Neue Tode für Morrgan, Malgrath, Vaelor, Khepri; Gearheart behält seinen Thron-Zerfall.
   Entwürfe: /tmp/bosse (art = Entwurf 1, art_v2 = v2). */
/* gemeinsame Helfer (matter Malstil: 3-Ton-Verläufe, weiche Schattenflächen, Fell-/Federstriche, Kontur #140d0a, Glanz nur fein) */
const BA5_ART = {}, BA5_BOSS = {};
const BA5H = (() => {
  const {OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, teeth, leaf, spike, svg, pv, anc} = EBA;
  /* deterministischer Zufall */
  const rnd = s => { let x = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  /* glatter geschlossener/offener Pfad durch Punkte (Catmull-Rom -> Bezier) */
  const sm = (pts, closed = true, t = .5) => { const N = pts.length, g = i => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
    let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for(let i = 0; i < (closed ? N : N - 1); i++){ const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3], c2 = [p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3];
      d += ` C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`; }
    return d + (closed ? 'Z' : ''); };
  /* Fell-Umriss: geschlossenes Polygon, an Kanten mit flag 1 Haarbüschel nach außen (pts: [x,y,furFlag]) */
  const fur = (pts, T = 9, D = 6, seed = 1) => { let A = 0; for(let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length]; A += a[0] * b[1] - b[0] * a[1]; }
    const sg = A > 0 ? -1 : 1; let d = `M${n(pts[0][0])} ${n(pts[0][1])}`, q = seed;
    for(let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      if(!a[2]){ const nx = -dy / L * sg, ny = dx / L * sg, bu = a[3] || 0; d += bu ? ` Q${n((a[0] + b[0]) / 2 + nx * bu)} ${n((a[1] + b[1]) / 2 + ny * bu)} ${n(b[0])} ${n(b[1])}` : ` L${n(b[0])} ${n(b[1])}`; continue; }
      const k = Math.max(1, Math.round(L / T)), nx = -dy / L * sg, ny = dx / L * sg, dd = D * (a[2] === 2 ? 1.7 : 1);
      for(let j = 0; j < k; j++){ const f0 = j / k, f1 = (j + 1) / k, r = .65 + rnd(q++) * .7;
        const tip = [a[0] + dx * (f0 + (f1 - f0) * .92) + nx * dd * r, a[1] + dy * (f0 + (f1 - f0) * .92) + ny * dd * r];
        const c = [a[0] + dx * (f0 + (f1 - f0) * .35) + nx * dd * r * .9, a[1] + dy * (f0 + (f1 - f0) * .35) + ny * dd * r * .9];
        const e = [a[0] + dx * f1, a[1] + dy * f1];
        d += ` Q${n(c[0])} ${n(c[1])} ${n(tip[0])} ${n(tip[1])} L${n(e[0])} ${n(e[1])}`; } }
    return d + 'Z'; };
  /* Fellstriche: kurze, leicht gebogene Striche entlang einer Richtung in einem Rechteck-Bereich (matt, ohne Glanz) */
  const strands = (x0, y0, x1, y1, k, ang, len, col, w = 1.1, op = .5, seed = 3) => { let s = ''; const a = ang * Math.PI / 180;
    for(let i = 0; i < k; i++){ const x = x0 + rnd(seed + i * 3) * (x1 - x0), y = y0 + rnd(seed + i * 3 + 1) * (y1 - y0), l = len * (.6 + rnd(seed + i * 3 + 2) * .6);
      s += `M${n(x)} ${n(y)} q${n(Math.cos(a) * l * .5 - Math.sin(a) * 1.5)} ${n(Math.sin(a) * l * .5 + Math.cos(a) * 1.5)} ${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)} `; }
    return `<path d="${s}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round"/>`; };
  /* Fellstriche nur innerhalb eines Pfads (clipPath) */
  const clip = (id, d, body) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
  /* weicher Schatten innerhalb einer Form: dunkle Fläche mit Unschärfe (Filter einmal je Figur) */
  const blurF = (id, s = 3) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
  const soft = (d, col, op, fid) => `<path d="${d}" fill="${col}" opacity="${op}" filter="url(#${fid})"/>`;
  /* matte Form: Füllung + Kontur */
  const F = (d, fill, sw = 2.2, x = '') => P(d, fill, sw, x);
  /* glimmendes Auge (bernstein), tief liegend: dunkle Augenhöhle, Iris, Schlitz */
  const amberEye = (x, y, r, id, slit = 1, col = '#ffb21e') => `${glow(x, y, r * 2.2, id)}${E(x, y, r * 1.35, r * .95, '#1a0d06', 0)}<path d="M${n(x - r * 1.2)} ${n(y + r * .1)} Q${n(x)} ${n(y - r * 1.05)} ${n(x + r * 1.2)} ${n(y - r * .25)} Q${n(x + r * .1)} ${n(y + r * .95)} ${n(x - r * 1.2)} ${n(y + r * .1)}Z" fill="${col}" stroke="${OL}" stroke-width="${n(r * .32)}" stroke-linejoin="round"/>`
    + (slit ? `<path d="M${n(x - r * .05)} ${n(y - r * .6)} Q${n(x - r * .25)} ${n(y)} ${n(x - r * .05)} ${n(y + r * .55)}" stroke="${OL}" stroke-width="${n(r * .42)}" stroke-linecap="round" fill="none"/>` : '')
    + `<circle cx="${n(x - r * .55)}" cy="${n(y - r * .2)}" r="${n(r * .17)}" fill="#fff6d8" opacity=".8"/>`;
  /* SMIL-Hilfen (Idle in der Figur; Teile .eaP selbst nie animieren -> Angriffs-Posen bleiben frei) */
  const sway = (vals, dur, cx = 0, cy = 0, begin = 0) => `<animateTransform attributeName="transform" type="rotate" values="${vals.map(v => `${v} ${cx} ${cy}`).join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.slice(1).map(() => '.45 0 .55 1').join(';')}"/>`;
  const bob = (vals, dur, begin = 0) => `<animateTransform attributeName="transform" type="translate" values="${vals.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.slice(1).map(() => '.45 0 .55 1').join(';')}"/>`;
  const pulse = (attr, vals, dur, begin = 0) => `<animate attributeName="${attr}" values="${vals.join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.slice(1).map(() => '.45 0 .55 1').join(';')}"/>`;
  const anim = st => st.anim !== 0;
  /* Verlauf in Figur-Koordinaten (alle Teile teilen dasselbe Licht): stops [[offset, farbe], …] */
  const lgU = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return {OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, teeth, leaf, spike, svg, pv, anc, rnd, sm, fur, strands, clip, blurF, soft, F, amberEye, sway, bob, pulse, anim, lgU};
})();

/* ===== Morrgan the Shapeshifter (Wald): Wolf, Bär, Schlange, Falke =====
   Gleiche Formen/Farben wie bisher, jetzt düsterer Druiden-Fluch: verfilztes Fell mit Ranken und Blättern, tiefliegende Bernsteinaugen,
   grüne Spirale als gemeinsames Zeichen. Teile/Drehpunkte wie alt (head, arm, back) -> Angriffs-Posen unverändert. */
(() => {
const {lgU, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, teeth, spike, svg, pv, sm, fur, strands, clip, blurF, soft, F, amberEye, sway, bob, pulse, anim} = BA5H;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);
const uid = (k, st) => EBA.uid('n' + k, st);
const AMB = '#ffa818', RUNE = '#6ee070';
/* Spirale: eingebrannt ins Fell (dunkle Rinne + grünes Glimmen) */
const rune = (x, y, s, id, strong, a) => `<g>${glow(x, y, 13 * s * (strong ? 1.5 : 1), id + 'rg')}${a ? pulse('opacity', [.75, 1, .75], 2.6) : ''}</g>`
  + `<path d="M${x} ${y} q${2 * s} ${-1 * s} ${2 * s} ${1.5 * s} q0 ${3 * s} ${-3.5 * s} ${3 * s} q${-4 * s} ${-.5 * s} ${-3.5 * s} ${-4.5 * s} q${.5 * s} ${-5 * s} ${5.5 * s} ${-5 * s} q${6 * s} ${.5 * s} ${5.5 * s} ${6.5 * s}" stroke="#0e2a12" stroke-width="${3.4 * s}" fill="none" stroke-linecap="round" opacity=".75"/>`
  + `<path d="M${x} ${y} q${2 * s} ${-1 * s} ${2 * s} ${1.5 * s} q0 ${3 * s} ${-3.5 * s} ${3 * s} q${-4 * s} ${-.5 * s} ${-3.5 * s} ${-4.5 * s} q${.5 * s} ${-5 * s} ${5.5 * s} ${-5 * s} q${6 * s} ${.5 * s} ${5.5 * s} ${6.5 * s}" stroke="${RUNE}" stroke-width="${1.6 * s}" fill="none" stroke-linecap="round" opacity="${strong ? 1 : .85}"/>`;
const rdefs = id => glowG(id + 'rg', RUNE, .5) + lg(id + 'lf', '#7cba4a', '#2a5a22') + lg(id + 'lf2', '#a8b84a', '#5a6a1a') + blurF(id + 'bl', 3.2) + blurF(id + 'b6', 6) + glowG(id + 'eg', AMB, .75) + glowG(id + 'mist', '#7cf07a', .35);
/* Blatt (matt, mit Mittelrippe) */
const lf = (x, y, r, s, id, alt) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${s})"><path d="M0 0 Q3.2 -3.4 7.4 0 Q3.2 3.4 0 0Z" fill="url(#${id}${alt ? 'lf2' : 'lf'})" stroke="${OL}" stroke-width="${n(.9 / s)}" stroke-linejoin="round"/><path d="M.6 0 L6.4 0" stroke="#1e3a14" stroke-width="${n(.45 / s)}" opacity=".7"/></g>`;
/* Ranke (dornig, um Glieder gewunden) */
const vine = (d, id) => `<path d="${d}" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#3a6a2a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
/* Verwandlung: Blattwirbel + grüner Dunst um die Füße */
const swirl = (cx, cy, rx, id, a) => { let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 1.05}" ry="${rx * .26}" fill="url(#${id}mist)"/>`
  + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .2}" fill="none" stroke="${RUNE}" stroke-width="1.6" opacity=".45" stroke-dasharray="14 9">${a ? `<animate attributeName="stroke-dashoffset" values="0;-46" dur="1.4s" repeatCount="indefinite"/>` : ''}</ellipse>`;
  let L = ''; for(let i = 0; i < 10; i++){ const t = i / 10 * Math.PI * 2, x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * rx * .2 - 6 - (i % 3) * 10; L += lf(x, y, i * 41, 1.5, id, i % 3 === 0); }
  return s + `<g>${L}${a ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="1.6s" repeatCount="indefinite"/>` : ''}</g>`; };
/* Pfote mit Krallen (Seitenansicht, nach links) */
const paw = (x, y, w, col, id) => P(`M${x + w * .55} ${y - 8} Q${x + w * .6} ${y + 2} ${x + w * .45} ${y + 3} L${x - w * .55} ${y + 3} Q${x - w * .75} ${y - 2} ${x - w * .45} ${y - 7} Q${x} ${y - 11} ${x + w * .55} ${y - 8}Z`, col, 2)
  + [0, 1, 2].map(i => spike(x - w * .5 + i * w * .26, y + 2, 160, 6, 2.6, '#d8cfbc')).join('') + line(`M${x - w * .2} ${y - 1} v3 M${x + w * .08} ${y - 1} v3`, OL, 1.1, .8);

/* ---------------- Wolf ---------------- */
BA5_ART.morrganWolf = (st = {}) => { const id = uid('mw', st), a = anim(st);
  const FL = '#9aa2ae', F0 = '#68707e', FD = '#343a46', BEL = '#b2ab9a';
  const d = defs(lgU(id + 'f', 0, 56, 30, 192, [[0, FL], [.45, F0], [1, FD]]) + lg(id + 'fd', '#4e5562', '#22262e') + lg(id + 'm', '#7a8290', '#2e333c', true) + lg(id + 'mz', '#8a92a0', '#4a515e') + lg(id + 'g', '#6a1a1e', '#2a0608') + rdefs(id));
  const tailD = fur([[188, 94, 1], [206, 88, 1], [224, 96, 1], [236, 112, 2], [238, 126, 0], [226, 122, 1], [210, 112, 1], [194, 112, 0]], 7, 4.5, 4);
  const tail = `<g>${F(tailD, `url(#${id}m)`, 2.2)}${clip(id + 'ct', tailD, strands(190, 80, 232, 122, 16, 20, 10, '#22262e', 1.1, .55, 9) + soft('M196 110 Q214 116 232 108 L232 124 L196 124Z', '#11141a', .5, id + 'bl'))}${a ? sway([0, -5, 0], 3.4, 192, 104) : ''}</g>`;
  const farLegs = limb('M170 126 Q186 150 176 184', 13, `url(#${id}fd)`) + paw(176, 188, 18, '#2a2e36', id) + limb('M86 132 Q92 158 84 184', 12, `url(#${id}fd)`) + paw(84, 188, 17, '#2a2e36', id);
  const bodyD = fur([[66, 96, 1], [84, 70, 2], [108, 60, 2], [134, 64, 1], [160, 72, 1], [186, 82, 1], [204, 100, 0, 6], [206, 126, 1], [188, 148, 1], [160, 146, 1], [130, 150, 1], [98, 152, 1], [72, 134, 1]], 8, 5, 7);
  const body = F(bodyD, `url(#${id}f)`, 2.6) + clip(id + 'cb', bodyD,
      soft('M70 130 Q110 162 160 150 Q196 150 210 128 L214 170 L60 170Z', '#14171e', .55, id + 'b6')
    + soft('M120 80 Q170 70 206 104 L208 92 Q170 58 112 60Z', '#14171e', .35, id + 'bl')
    + `<path d="M82 140 Q112 158 150 150 Q176 148 192 140 Q170 156 130 158 Q96 158 82 140Z" fill="${BEL}" opacity=".55"/>`
    + strands(80, 70, 200, 140, 30, 12, 12, '#2a2f38', 1.2, .45, 2) + strands(90, 74, 190, 120, 16, 8, 9, '#c4cad3', .9, .22, 31));
  const hipD = fur([[154, 98, 1], [186, 86, 1], [208, 98, 1], [216, 124, 1], [208, 146, 0], [190, 150, 1], [168, 140, 0]], 7, 4.5, 11);
  const shinD = 'M192 136 Q214 142 212 154 Q206 166 202 184 L186 186 Q188 170 190 160 Q184 150 192 136Z';
  const nearBack = F(shinD, `url(#${id}fd)`, 2.2) + clip(id + 'cs', shinD, strands(186, 140, 212, 184, 8, 100, 8, '#14171e', 1, .5, 5))
    + paw(192, 189, 20, `url(#${id}fd)`, id)
    + F(hipD, `url(#${id}f)`, 2.4) + clip(id + 'ch', hipD, soft('M156 132 Q190 170 220 132 L220 170 L150 170Z', '#14171e', .65, id + 'bl') + soft('M150 100 Q166 120 160 140 L148 140Z', '#14171e', .45, id + 'bl')
      + strands(160, 92, 214, 146, 22, 75, 11, '#2a2f38', 1.2, .55, 17) + strands(176, 92, 206, 120, 8, 60, 8, '#c4cad3', .9, .2, 47));
  const legD = 'M76 102 Q100 96 110 118 Q112 136 104 148 Q100 166 102 184 L86 184 Q88 166 86 150 Q76 130 76 102Z';
  const nearFront = F(legD, `url(#${id}f)`, 2.4) + clip(id + 'cl', legD, soft('M100 110 Q116 140 104 186 L114 186 L114 100Z', '#14171e', .55, id + 'bl') + soft('M80 150 Q94 160 104 150 L104 190 L80 190Z', '#14171e', .35, id + 'bl')
      + strands(80, 104, 108, 180, 14, 95, 10, '#2a2f38', 1.1, .55, 61))
    + P('M104 146 Q112 150 110 158 Q106 154 103 156Z', `url(#${id}fd)`, 1.4) + paw(94, 189, 21, `url(#${id}mz)`, id);
  const maneD = fur([[56, 76, 2], [74, 52, 2], [100, 46, 2], [124, 56, 2], [136, 80, 2], [132, 106, 2], [116, 124, 2], [92, 130, 2], [70, 120, 2], [56, 100, 2]], 9, 5.5, 21);
  const mane = F(maneD, `url(#${id}m)`, 2.4) + clip(id + 'cm', maneD, soft('M60 110 Q96 140 134 104 L140 140 L50 140Z', '#11141a', .55, id + 'bl') + strands(60, 52, 134, 126, 34, 60, 13, '#1c2028', 1.3, .6, 5) + strands(70, 54, 120, 90, 10, 50, 9, '#b8bfc9', .9, .2, 41))
    + lf(80, 56, -110, 1.8, id) + lf(112, 110, 40, 1.5, id);
  const ears = P('M70 76 Q76 56 90 46 Q92 64 88 82Z', '#3a404c', 2.1) + P('M76 72 Q82 58 88 52 Q88 64 86 76Z', '#6a3a3a', 0, ' opacity=".6"') + P('M58 76 Q60 58 72 48 Q76 64 72 80Z', `url(#${id}m)`, 2.1);
  const headD = 'M84 86 Q80 70 62 68 Q48 68 40 78 L18 86 Q6 90 4 98 Q4 104 10 106 L16 106 Q32 104 46 108 Q62 114 76 108 Q86 100 84 86Z';
  const head = ears + P('M8 108 Q14 126 38 126 Q56 124 66 112 L46 108 L16 106Z', `url(#${id}g)`, 2.1)
    + teeth(14, 108, 30, 5, '#e8dfc8', 6) + `<g transform="translate(16 124) scale(1 -1)">${teeth(0, 0, 32, 5, '#e8dfc8', 6)}</g>` + spike(20, 106, 92, 10, 3.6, '#efe7d2') + spike(24, 124, -88, 8, 3.4, '#efe7d2')
    + P('M10 118 Q22 130 42 128 Q56 126 64 116 Q50 124 34 124 Q20 124 10 118Z', `url(#${id}mz)`, 1.8)
    + F(headD, `url(#${id}f)`, 2.6) + clip(id + 'chd', headD, soft('M10 100 Q40 112 84 96 L86 116 L6 116Z', '#14171e', .45, id + 'bl') + strands(40, 68, 84, 100, 14, 170, 9, '#2a2f38', 1.1, .5, 13))
    + line('M22 88 q4 -4 8 -1 M28 84 q4 -4 9 -1 M34 81 q4 -3 8 0', '#2a2f38', 1.3, .85) + line('M14 100 Q30 98 44 104', '#2a2f38', 1.2, .6)
    + E(7, 96, 4.4, 3.4, '#14100e', 0) + C(6, 95, 1, '#6a6a72', 0)
    + amberEye(50, 84, 4.2, id + 'eg') + `<path d="M38 79 Q48 76 60 82" stroke="${OL}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` + hl('M44 72 Q54 68 64 70', .16);
  const headG = `<g>${head}${a ? sway([0, 1.6, 0], 2.8, 82, 98) : ''}</g>`;
  const breathe = a ? `<animateTransform attributeName="transform" type="scale" values="1 1;1.008 1.018;1 1" dur="2.8s" repeatCount="indefinite" additive="sum"/>` : '';
  return bsvg(230, 200, d + shadow(118, 191, 96, 7) + (st.shifting ? swirl(118, 186, 98, id, a) : '') + tail + farLegs
    + `<g transform="translate(0 0)"><g transform-origin="130 190">${body}${breathe}</g></g>` + nearBack + pv('arm', 96, 132, nearFront) + rune(150, 106, 1.5, id, st.shifting, a) + mane + pv('head', 82, 98, headG));
};

/* ---------------- Bär ---------------- */
BA5_ART.morrganBear = (st = {}) => { const id = uid('mb', st), a = anim(st);
  const FL = '#9a6a3e', F0 = '#6e4426', FD = '#36200e', MZ = '#b8946a';
  const d = defs(lgU(id + 'f', 0, 30, 40, 224, [[0, FL], [.5, F0], [1, FD]]) + lg(id + 'fh', FL, F0, false, FD) + lg(id + 'fd', '#5a3820', '#24140a') + lg(id + 'mo', '#5e8a3a', '#24461a') + lg(id + 'mz', '#c8a478', '#8a6a44') + lg(id + 'g', '#6a1a1e', '#2a0608') + lg(id + 'bk', '#5a4630', '#2a2014') + rdefs(id));
  const farLeg = P('M96 176 Q78 190 84 212 Q86 222 96 222 L116 222 Q120 216 112 212 L110 186Z', `url(#${id}fd)`, 2.2);
  const farArm = limb('M112 132 Q94 148 74 156', 17, `url(#${id}fd)`) + E(70, 158, 13, 10, '#3e2614', 2) + [0, 1, 2, 3].map(i => spike(60 + i * 4, 164, 120 + i * 12, 13, 3.6, '#d8cdb4')).join('');
  const bodyD = fur([[92, 210, 1], [76, 172, 1], [82, 130, 1], [94, 96, 2], [118, 74, 2], [146, 70, 2], [168, 92, 1], [182, 126, 1], [182, 172, 1], [168, 204, 1], [146, 216, 0]], 9, 5.5, 3);
  const body = F(bodyD, `url(#${id}fh)`, 2.8) + clip(id + 'cb', bodyD,
      soft('M150 80 Q192 120 180 180 Q172 214 140 222 L196 222 L196 70Z', '#160c04', .6, id + 'b6')
    + soft('M80 190 Q110 226 160 214 L160 232 L70 232Z', '#160c04', .5, id + 'bl')
    + `<path d="M98 196 Q86 160 98 128 Q110 110 126 116 Q140 140 136 176 Q132 200 118 206Z" fill="#a8845a" opacity=".45"/>`
    + strands(84, 80, 180, 210, 34, 95, 13, '#2a1608', 1.3, .5, 4) + strands(92, 90, 150, 160, 16, 100, 10, '#d0a878', .9, .2, 19));
  const moss = P('M120 72 Q148 56 170 76 Q182 92 180 112 Q170 102 158 106 Q150 92 136 94 Q128 84 118 86Z', `url(#${id}mo)`, 2) + strands(124, 64, 176, 104, 14, 90, 6, '#1a3010', 1, .5, 7)
    + lf(150, 66, -40, 1.9, id) + lf(170, 86, 20, 1.6, id, 1) + lf(128, 76, -110, 1.5, id) + lf(176, 104, 60, 1.4, id)
    + vine('M134 88 q4 10 -2 16 q-6 8 2 16', id)
    ;
  const nearLeg = P('M126 172 Q160 162 164 196 L164 212 Q168 222 158 222 L126 222 Q118 216 128 212 L124 196Z', `url(#${id}f)`, 2.4) + soft('M128 200 Q150 214 166 206 L166 224 L124 224Z', '#160c04', .5, id + 'bl')
    + strands(130, 172, 160, 210, 10, 95, 9, '#2a1608', 1.1, .5, 23) + line('M134 218 v4 M142 218 v4 M150 218 v4', OL, 1.3) + [0, 1, 2].map(i => spike(130 + i * 9, 222, 175, 5, 2.4, '#d8cdb4')).join('');
  const armD = fur([[146, 92, 0, 4], [116, 86, 0, 3], [90, 104, 0], [66, 126, 0], [72, 144, 1], [96, 130, 1], [122, 120, 1], [146, 118, 0]], 7, 4.5, 13);
  const nearArm = F(armD, `url(#${id}f)`, 2.5) + clip(id + 'ca', armD, soft('M70 140 Q110 126 150 122 L150 140 L60 150Z', '#160c04', .55, id + 'bl') + strands(70, 88, 146, 130, 22, 160, 11, '#2a1608', 1.2, .55, 29) + strands(96, 88, 140, 104, 6, 165, 9, '#d0a878', .9, .2, 53))
    + E(74, 134, 16, 13, F0, 2.2) + soft('M64 138 Q76 150 90 138 L90 150 L60 150Z', '#160c04', .45, id + 'bl') + [0, 1, 2, 3].map(i => spike(62 + i * 5, 141, 118 + i * 11, 16, 4.2, '#d8cdb4')).join('');
  const headD = 'M126 62 Q122 36 96 36 Q72 38 66 56 L46 64 Q36 72 42 82 Q48 90 62 88 Q80 100 106 92 Q128 84 126 62Z';
  const head = C(116, 40, 10, `url(#${id}fd)`, 2.2) + C(116, 40, 5, '#6a3a32', 0) + C(98, 34, 9.5, F0, 2.2) + C(98, 34, 4.6, '#6a3a32', 0)
    + F(headD, `url(#${id}f)`, 2.8) + clip(id + 'chd', headD, soft('M50 88 Q90 104 128 78 L130 104 L40 104Z', '#160c04', .5, id + 'bl') + strands(70, 36, 126, 90, 18, 150, 9, '#2a1608', 1.1, .5, 37))
    + P('M42 80 Q48 70 66 70 Q76 76 72 88 Q58 94 46 88Z', `url(#${id}mz)`, 1.9)
    + P('M46 86 Q56 104 78 98 L70 88Z', `url(#${id}g)`, 2) + teeth(48, 86, 18, 4.4, '#e8dfc8', 3) + spike(52, 86, 95, 8, 3.2, '#efe7d2') + spike(66, 97, -85, 7, 3, '#efe7d2')
    + line('M50 74 q4 -3 8 0 M56 71 q4 -3 8 0', '#4a2e14', 1.2, .8)
    + E(42, 73, 5.8, 4.4, '#14100e', 0) + amberEye(84, 58, 4.2, id + 'eg') + `<path d="M74 51 Q84 50 94 56" stroke="${OL}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    + lf(110, 30, -80, 1.4, id) + hl('M84 42 Q96 38 108 42', .16);
  const headG = `<g>${head}${a ? sway([0, -1.5, 0], 3.2, 108, 52) : ''}</g>`;
  return bsvg(230, 230, d + shadow(120, 221, 74, 7) + (st.shifting ? swirl(120, 216, 86, id, a) : '') + farLeg + farArm + body + rune(118, 156, 1.6, id, st.shifting, a) + moss + nearLeg + pv('arm', 134, 102, nearArm) + pv('head', 108, 52, headG));
};

/* ---------------- Schlange ---------------- */
BA5_ART.morrganSerpent = (st = {}) => { const id = uid('ms', st), a = anim(st);
  const GL = '#5a9a44', G0 = '#28682e', GD = '#0e3016', BL = '#c8c48a';
  const d = defs(lg(id + 'g', GL, G0, true, GD) + lg(id + 'gh', GL, GD, false) + lg(id + 'hd', '#4a9a40', '#173f1c') + lg(id + 'bl', '#d8d4a0', '#9a9458', false) + lg(id + 'gm', '#6a1a1e', '#2a0608') + rdefs(id));
  const scales = (x0, y0, x1, y1, k, seed) => { let s = ''; for(let i = 0; i < k; i++){ const x = x0 + BA5H.rnd(seed + i) * (x1 - x0), y = y0 + BA5H.rnd(seed + i + 50) * (y1 - y0); s += `M${n(x - 3)} ${n(y)} q3 -3.4 6 0`; }
    return `<path d="${s}" stroke="#0e2a12" stroke-width="1" fill="none" opacity=".55"/>`; };
  const coil = (cx, cy, rx, ry, k) => { const dd = `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
    return E(cx, cy, rx, ry, `url(#${id}g)`, 2.4) + clip(id + 'cc' + k, dd, soft(`M${cx - rx} ${cy + ry * .1} Q${cx} ${cy + ry * 2} ${cx + rx} ${cy} L${cx + rx} ${cy + ry * 2} L${cx - rx} ${cy + ry * 2}Z`, '#06140a', .6, id + 'bl')
      + `<path d="M${cx - rx * .92} ${cy + ry * .25} Q${cx} ${cy + ry * 1.25} ${cx + rx * .92} ${cy + ry * .25} Q${cx} ${cy + ry * .85} ${cx - rx * .92} ${cy + ry * .25}Z" fill="#c8c48a" opacity=".55"/>` + scales(cx - rx * .8, cy - ry * .7, cx + rx * .8, cy + ry * .2, Math.round(rx / 3), k * 31) + [-.55, -.15, .25, .62].map(t => `<path d="M${n(cx + rx * t - 5)} ${n(cy - ry * .2)} l5 -4 l5 4 l-5 4Z" fill="#0f3014" opacity=".55"/>`).join('')); };
  const tail = P('M186 206 Q214 204 222 188 Q228 176 218 172 Q216 186 196 194Z', `url(#${id}g)`, 2) + P('M218 172 Q224 168 228 172 Q226 178 222 176Z', '#8a7a4a', 1.2);
  const coils = tail + coil(128, 202, 78, 16, 1) + coil(134, 184, 62, 15, 2) + coil(128, 167, 46, 13, 3);
  const neckP = 'M122 164 Q160 128 134 100 Q104 76 104 54';
  const neck = limb(neckP, 28, `url(#${id}gh)`) + `<path d="M117 160 Q150 128 126 104 Q100 82 98 60" stroke="url(#${id}bl)" stroke-width="10" fill="none" stroke-linecap="round"/>`
    + line('M112 154 l10 2 M131 136 l10 -1 M138 118 l8 -4 M126 100 l7 -5 M111 86 l8 -3 M103 72 l9 -1', '#7a7440', 1.4, .9)
    + `<path d="${neckP}" stroke="#06140a" stroke-width="9" fill="none" opacity=".35" transform="translate(5 2)" stroke-linecap="round"/>`;
  const hoodD = 'M122 42 Q146 58 140 94 Q128 106 112 94 Q100 78 96 60 Q84 76 80 62 Q86 38 122 42Z';
  const hood = F(hoodD, `url(#${id}hd)`, 2.5) + clip(id + 'chd', hoodD, soft('M116 70 Q136 80 140 100 L100 100Z', '#06140a', .5, id + 'bl') + scales(96, 44, 138, 96, 16, 7))
    + P('M112 56 Q126 64 128 84 Q120 90 112 82 Q106 70 112 56Z', '#c8b060', 1.4, ' opacity=".85"') + `<path d="M116 64 q6 6 4 16" stroke="#0e2a12" stroke-width="2.2" fill="none" opacity=".7"/>`;
  const headD = 'M118 46 Q116 20 92 20 Q72 22 56 30 L22 42 Q12 46 14 52 Q18 58 30 60 L64 66 Q106 74 118 46Z';
  const head = P('M24 58 Q40 70 62 68 L60 64 L30 60Z', '#3a0c10', 1.6) + spike(30, 60, 102, 15, 3.4, '#e8e0c8') + spike(40, 62, 96, 11, 3, '#e8e0c8')
    + F(headD, `url(#${id}g)`, 2.7) + clip(id + 'chh', headD, soft('M20 54 Q70 74 118 48 L118 72 L16 72Z', '#04100a', .55, id + 'bl') + soft('M60 26 Q100 22 118 40 L118 20 L60 20Z', '#04100a', .3, id + 'bl') + scales(60, 30, 112, 58, 12, 17))
    + `<path d="M22 44 Q40 40 58 40 Q74 38 92 36" stroke="#0c2a12" stroke-width="1.4" fill="none" opacity=".7"/>` + `<path d="M18 54 Q40 60 60 62 Q80 64 100 60" stroke="#c8c48a" stroke-width="2.2" fill="none" opacity=".55"/>`
    + E(24, 46, 2, 1.4, OL, 0) + E(36, 48, 1.8, 1.2, '#0a1a0c', 0)
    + P('M50 32 Q66 24 86 30 L84 38 Q68 34 54 40Z', '#123a18', 1.8) + amberEye(68, 41, 4, id + 'eg') + `<path d="M52 34 Q68 30 86 36" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    + lf(124, 40, -70, 1.6, id);
  const tongue = a ? `<g opacity="0"><path d="M16 52 L2 54 L-6 49 M2 54 L-6 60" stroke="#8a1a22" stroke-width="2" fill="none" stroke-linecap="round"/><animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;.6;.65;.7;.75;.8;1" dur="3.4s" repeatCount="indefinite"/></g>` : '';
  const upper = `<g>${neck}${hood}${rune(118, 72, 1.3, id, st.shifting, a)}<g transform="rotate(9 116 48) translate(116 48) scale(1.12) translate(-116 -48)">${head}${tongue}</g>${a ? sway([0, -2.2, 0, 1.4, 0], 4.2, 124, 162) : ''}</g>`;
  return bsvg(230, 230, d + shadow(128, 220, 88, 7) + (st.shifting ? swirl(128, 214, 92, id, a) : '') + coils + pv('head', 124, 162, upper));
};

/* ---------------- Falke ---------------- */
BA5_ART.morrganHawk = (st = {}) => { const id = uid('mh', st), a = anim(st);
  const B0 = '#7a4c24', BD = '#3a2210', BL = '#ad7c48', CR = '#e2d4b0', Y = '#d8a42a';
  const d = defs(lg(id + 'w', BL, B0, true, BD) + lg(id + 'w2', '#8a5a30', '#2e1a0a') + lg(id + 'c', '#efe4c8', '#b8a47a') + lg(id + 'by', '#f0cc5a', '#a8701a') + lg(id + 'tl', '#9a6a3a', '#3a2210') + rdefs(id));
  const quill = (x, y, a, l, w, col) => `<path d="M0 0 Q${l * .5} ${-w} ${l} 0 Q${l * .5} ${w * .8} 0 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" fill="${col}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${n(x)} ${n(y)} l${n(Math.cos(a * Math.PI / 180) * l * .85)} ${n(Math.sin(a * Math.PI / 180) * l * .85)}" stroke="${BD}" stroke-width=".8" opacity=".7"/>`;
  /* Federn: lang, leicht gebogen, matte Verläufe; Schwungfedern ragen aus dem Flügelumriss */
  const fea = (x, y, ang, l, w, col, k = 0) => { const r = ang * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), px = -uy, py = ux;
    const p = (t, o) => `${n(x + ux * l * t + px * o)} ${n(y + uy * l * t + py * o)}`;
    return `<path d="M${p(0, -w * .5)} Q${p(.55, -w * .75)} ${p(1, -w * .1)} Q${p(1.02, w * .2)} ${p(.9, w * .45)} Q${p(.5, w * .7)} ${p(0, w * .5)}Z" fill="${col}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<path d="M${p(.05, 0)} Q${p(.5, -w * .12)} ${p(.92, 0)}" stroke="${k ? '#c8a878' : '#24140a'}" stroke-width=".8" fill="none" opacity=".6"/>`; };
  let bw = ''; for(let i = 0; i < 7; i++) bw += fea(186 + i * 4.5, 52 + i * 5, -62 + i * 11, 48 - i * 2.4, 9, i % 2 ? '#5a3a1c' : `url(#${id}w2)`);
  for(let i = 0; i < 6; i++) bw += fea(150 + i * 8, 104 - i * 8, 30 - i * 4, 28, 9, i % 2 ? '#4a2e16' : `url(#${id}w2)`);
  const backWingD = 'M128 98 Q156 52 196 36 Q212 34 214 48 Q206 66 196 80 Q172 100 144 120Z';
  const backWing = bw + F(backWingD, `url(#${id}w2)`, 2.2) + clip(id + 'cbw', backWingD, strands(136, 36, 214, 118, 16, -50, 12, '#1e1006', 1.1, .55, 3) + soft('M140 112 Q176 92 214 60 L220 120 L130 124Z', '#140a02', .45, id + 'bl'))
    + line('M150 90 Q170 70 196 54 M156 100 Q178 84 200 70', '#1e1006', 1.3, .7);
  let tf = ''; for(let i = 0; i < 5; i++) tf += quill(126 + i * 6, 140, 96 - i * 7 + 10, 44, 6.5, i % 2 ? `url(#${id}tl)` : '#6a4220');
  const bodyD = 'M94 88 Q124 70 150 90 Q168 116 156 146 Q144 166 120 162 Q96 154 92 128 Q88 104 94 88Z';
  const body = tf + F(bodyD, `url(#${id}w)`, 2.5) + clip(id + 'cb', bodyD, soft('M130 96 Q170 120 150 166 L170 170 L170 90Z', '#140a02', .5, id + 'bl') + strands(96, 84, 160, 160, 20, 100, 8, '#2a1608', 1, .5, 7))
    + P('M100 100 Q112 94 122 108 Q128 128 120 150 Q104 148 100 128Z', `url(#${id}c)`, 1.6)
    + line('M106 112 l4 3 M104 124 l5 3 M110 134 l5 2 M108 118 l4 2 M112 142 l4 2', '#7a6440', 1.4, .9);
  const talon = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${spike(0, 0, 200, 11, 3.4, '#241a12')}${spike(0, 0, 160, 11, 3.4, '#241a12')}${spike(2, 0, 120, 9, 3, '#241a12')}${spike(-1, 0, 250, 8, 3, '#241a12')}</g>`;
  const legs = limb('M114 146 Q104 160 88 166', 6, `url(#${id}by)`) + limb('M126 148 Q120 166 108 174', 6, `url(#${id}by)`) + line('M110 152 l-3 3 M104 158 l-3 3 M122 158 l-3 3 M118 164 l-3 3', '#7a4a10', 1.2, .8)
    + talon(86, 166, 0) + talon(106, 174, 0) + P('M110 140 Q118 146 128 144 L126 152 Q116 154 110 148Z', `url(#${id}w)`, 1.4);
  let fw = ''; for(let i = 0; i < 7; i++) fw += fea(52 - i * 1.2, 60 + i * 6.5, 186 + i * 6.5, 50 - i * 3.2, 9.5, i % 2 ? '#6a4220' : `url(#${id}w)`, 1);
  for(let i = 0; i < 6; i++) fw += fea(66 + i * 9, 100 + i * 2.6, 140 - i * 6, 28, 9, i % 2 ? '#5a3818' : `url(#${id}w)`, 1);
  const frontWingD = 'M120 98 Q90 60 52 54 Q38 60 40 74 Q44 92 62 102 Q90 112 122 118Z';
  const frontWing = fw + F(frontWingD, `url(#${id}w)`, 2.5) + clip(id + 'cfw', frontWingD, soft('M60 96 Q90 120 124 112 L124 124 L50 124Z', '#140a02', .5, id + 'bl') + strands(52, 50, 120, 116, 20, 210, 12, '#2a1608', 1.1, .55, 11))
    + P('M116 100 Q94 72 58 64 Q64 84 72 98 Q96 108 116 110Z', BL, 1.5) + line('M66 76 l-2 9 M80 80 l-3 9 M94 86 l-3 9 M106 94 l-3 8', BD, 1.2, .8)
    + lf(80, 104, 160, 1.6, id) + lf(94, 108, 170, 1.4, id, 1) + vine('M104 98 Q92 92 86 100', id);
  const headD = 'M130 80 Q132 50 104 44 Q80 42 72 60 Q68 76 80 86 Q102 96 130 80Z';
  const head = F(headD, `url(#${id}c)`, 2.5) + clip(id + 'chd', headD, soft('M78 84 Q106 96 132 78 L132 96 L70 96Z', '#3a2a14', .45, id + 'bl') + strands(86, 46, 128, 86, 12, 170, 8, '#8a7650', 1, .55, 3))
    + P('M118 48 L134 34 L128 52 L142 46 L132 60 L140 66 L128 66Z', BD, 1.6)
    + P('M74 56 Q54 54 48 70 Q48 84 60 86 Q60 76 66 72 Q70 74 72 72Z', `url(#${id}by)`, 2) + `<path d="M48 74 Q54 86 62 84" stroke="${OL}" stroke-width="1.4" fill="none"/>` + E(62, 62, 1.6, 1.1, OL, 0)
    + P('M78 52 Q92 48 104 56 L100 64 Q90 58 80 62Z', '#4a3418', 1.4, ' opacity=".9"') + amberEye(90, 62, 4.4, id + 'eg') + `<path d="M76 54 Q88 53 102 59" stroke="${OL}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    + lf(120, 48, -110, 1.6, id) + line('M96 80 Q108 84 118 80', '#8a7650', 1.3);
  const hover = a ? bob(['0 0', '0 -4', '0 0'], 1.8) : '';
  const flapB = a ? sway([0, -5, 0], .9, 128, 100) : '', flapF = a ? sway([0, 6, 0], .9, 118, 100) : '';
  return bsvg(240, 220, d + shadow(120, 212, 64, 6) + (st.shifting ? swirl(120, 206, 80, id, a) : '')
    + `<g>${pv('back', 116, 100, `<g>${backWing}${flapB}</g>`)}${body}${rune(132, 128, 1.3, id, st.shifting, a)}${legs}${pv('arm', 116, 104, `<g transform="translate(120 104) rotate(-6) scale(1.22) translate(-120 -104)"><g>${frontWing}${flapF}</g></g>`)}${pv('head', 110, 82, head)}${hover}</g>`);
};
Object.assign(BA5_BOSS, {morrganWolf:'morrgan', morrganBear:'morrgan', morrganSerpent:'morrgan', morrganHawk:'morrgan'});
})();

/* ===== Vaelor, the Aegis Colossus (Gipfel) =====
   Behauener Granit-Koloss mit Schnee auf den Kanten und eingemeißelten Runen (cyan, schwach glimmend), rotes Laser-Herz in der Brust (Strahl-Ursprung 120/124 wie alt),
   Rundschild mit goldenem Stern, Aegis-Schichten als kristalline Energie-Bögen vor dem Körper (st.layers / st.max), st.charge 0–2, st.stagger kniend.
   Teile: back (hinterer Arm, 166/98), arm (vorderer Arm + Schild, 72/98) wie alt. */
(() => {
const {lgU, OL, n, mix, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, spike, svg, pv, sm, strands, clip, blurF, soft, F, sway, bob, pulse, anim, rnd} = BA5H;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);
BA5_ART.vaelor = (st = {}) => { const id = EBA.uid('nva', st), a = anim(st), L = st.layers == null ? 3 : st.layers, MX = st.max || (L > 3 ? 4 : 3), ch = st.charge || 0, sg = st.stagger;
  const CY = '#58e4f4', RU = '#7ae8f0', LR = '#ff3a26', S = `url(#${id}s)`, SD = `url(#${id}sd)`, SN = `url(#${id}sn)`;
  const d = defs(lgU(id + 's', 50, 40, 190, 260, [[0, '#bcc6d4'], [.5, '#808ca0'], [1, '#434c60']]) + lg(id + 'sd', '#76829a', '#323a4c') + lg(id + 'sn', '#f4f8fc', '#b8c8dc') + rg(id + 'sh', '#a8b4c6', '#3a4458', .4, .35, .85)
    + lg(id + 'gd', '#e8c060', '#8a5a14') + glowG(id + 'cg', CY, .75) + glowG(id + 'rn', RU, .35) + glowG(id + 'lr', LR, ch === 2 ? .95 : ch ? .85 : .65) + rg(id + 'lc', '#ffd8c0', '#c8141a', .45, .4, .7)
    + lg(id + 'ae', '#c8fcff', '#38c8e0') + blurF(id + 'bl', 3) + blurF(id + 'b6', 6) + lg(id + 'ms', '#6a8a4a', '#2a4022'));
  /* Steinblock: Füllung + weiche Licht-/Schattenkante innen + Risse */
  const kseed = k => [...String(k)].reduce((s, c) => s + c.charCodeAt(0), 0);
  /* behauene Kante: gerade Pfade (nur M/L) bekommen kleine Absplitterungen */
  const chip = (dd, k) => { if(/[QCA]/.test(dd)) return dd; const v = dd.match(/-?[\d.]+/g).map(Number), pts = []; for(let i = 0; i < v.length; i += 2) pts.push([v[i], v[i + 1]]);
    let q = kseed(k), o = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for(let i = 0; i < pts.length; i++){ const A = pts[i], B = pts[(i + 1) % pts.length], dx = B[0] - A[0], dy = B[1] - A[1], Ln = Math.hypot(dx, dy) || 1, m = Math.max(1, Math.round(Ln / 14));
      for(let j = 1; j <= m; j++){ const t = j / (m + 1), j1 = (rnd(q++) - .5) * 2.6; o += ` L${n(A[0] + dx * t - dy / Ln * j1)} ${n(A[1] + dy * t + dx / Ln * j1)}`; }
      o += ` L${n(B[0])} ${n(B[1])}`; }
    return o + 'Z'; };
  const speck = (x0, y0, x1, y1, k, sd) => { let s1 = '', s2 = ''; for(let i = 0; i < k; i++){ const x = x0 + rnd(sd + i) * (x1 - x0), y = y0 + rnd(sd + i + 99) * (y1 - y0), r = .5 + rnd(sd + i + 7) * .9; const t = `M${n(x)} ${n(y)}h${n(r)}`; if(i % 3) s1 += t; else s2 += t; }
    return `<path d="${s1}" stroke="#1a2030" stroke-width="1.4" stroke-linecap="round" opacity=".35"/><path d="${s2}" stroke="#e4ecf4" stroke-width="1.2" stroke-linecap="round" opacity=".25"/>`; };
  const slab = (dd0, k, fill = S, cr = '') => { const dd = chip(dd0, k), bb = dd.match(/-?[\d.]+/g).map(Number), xs = bb.filter((_, i) => i % 2 === 0), ys = bb.filter((_, i) => i % 2 === 1);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
      return F(dd, fill, 2.5) + clip(id + 'cl' + k, dd, soft(`M${x0 + w * .55} ${y0 - 6} L${x1 + 8} ${y0 - 6} L${x1 + 8} ${y1 + 8} L${x0 - 6} ${y1 + 8} L${x0 - 6} ${y0 + h * .7} Q${x0 + w * .6} ${y0 + h * .75} ${x0 + w * .55} ${y0 - 6}Z`, '#0a0e18', .36, id + 'bl')
        + soft(`M${x0 - 4} ${y0 - 4} L${x0 + w * .5} ${y0 - 4} Q${x0 + w * .2} ${y0 + h * .2} ${x0 - 4} ${y0 + h * .45}Z`, '#d8e2ee', .22, id + 'bl')
        + speck(x0, y0, x1, y1, Math.round(w * h / 60), kseed(k))) + (cr ? line(cr, '#141a26', 1.5, .85) : ''); };
  const snow = (dd) => P(dd, SN, 1.8) + line(dd.replace(/Z$/, ''), '#ffffff', .8, .0);
  const rune = (dd) => `<path d="${dd}" stroke="#0c1622" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".7"/><path d="${dd}" stroke="${RU}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".8">${a ? pulse('opacity', [.45, .9, .45], 3.4) : ''}</path>`;
  const moss = (x, y, w) => `<path d="M${x} ${y} q${w * .25} ${-4} ${w * .5} 0 q${w * .25} ${-3} ${w * .5} 1 l0 3 q${-w * .5} 3 ${-w} 0Z" fill="url(#${id}ms)" stroke="${OL}" stroke-width="1.1"/>`;
  /* Laser-Herz */
  const core = (x, y) => glow(x, y, 26 + ch * 16, id + 'lr') + P(`M${x - 18} ${y - 14} L${x + 18} ${y - 14} L${x + 22} ${y + 6} L${x} ${y + 22} L${x - 22} ${y + 6}Z`, '#1e2230', 2.4)
    + C(x, y, 13, '#1a0c0e', 2.2) + `<circle cx="${x}" cy="${y}" r="10" fill="url(#${id}lc)" stroke="${OL}" stroke-width="1.4">${a ? `<animate attributeName="r" values="9.5;10.6;9.5" dur="${ch ? .6 : 1.8}s" repeatCount="indefinite"/>` : ''}</circle>`
    + `<path d="M${x} ${y - 7} L${x + 2.4} ${y - 2.4} L${x + 7} ${y} L${x + 2.4} ${y + 2.4} L${x} ${y + 7} L${x - 2.4} ${y + 2.4} L${x - 7} ${y} L${x - 2.4} ${y - 2.4}Z" fill="${ch === 2 ? '#fff4e0' : ch ? '#ffc8a8' : '#ff8a6a'}" opacity=".9"/>`
    + (ch ? [...Array(ch)].map((_, i) => `<circle cx="${x}" cy="${y}" r="${19 + i * 8}" fill="none" stroke="${LR}" stroke-width="${2.2 - i * .5}" opacity="${.85 - i * .25}">${a ? `<animate attributeName="r" values="${19 + i * 8};${23 + i * 8};${19 + i * 8}" dur=".7s" repeatCount="indefinite"/>` : ''}</circle>`).join('') : '')
    + (ch === 2 ? `<path d="M${x - 15} ${y} L${x - 40} ${y - 2} M${x - 14} ${y - 6} L${x - 34} ${y - 14} M${x - 14} ${y + 6} L${x - 34} ${y + 14}" stroke="#ffb0a0" stroke-width="1.6" opacity=".8" stroke-linecap="round"/>` : '');
  /* Kopf: Helm-Block mit Visierschlitz und Eis-Hörnern */
  const head = (x, y) => slab(`M${x - 19} ${y + 15} L${x - 22} ${y - 8} L${x - 10} ${y - 20} L${x + 10} ${y - 20} L${x + 22} ${y - 8} L${x + 19} ${y + 15}Z`, 'hd')
    + P(`M${x - 22} ${y - 8} L${x - 34} ${y - 36} L${x - 26} ${y - 30} L${x - 12} ${y - 16}Z`, `url(#${id}ae)`, 1.8) + P(`M${x + 12} ${y - 16} L${x + 28} ${y - 38} L${x + 26} ${y - 26} L${x + 22} ${y - 8}Z`, '#40b8d0', 1.8)
    + line(`M${x - 28} ${y - 28} L${x - 18} ${y - 14}`, '#ffffff', .8, .35)
    + snow(`M${x - 12} ${y - 20} L${x + 12} ${y - 20} L${x + 16} ${y - 15} Q${x} ${y - 13} ${x - 16} ${y - 15}Z`)
    + `<path d="M${x - 16} ${y - 2} L${x + 16} ${y - 2} L${x + 14} ${y + 5} L${x - 14} ${y + 5}Z" fill="#060a12" stroke="${OL}" stroke-width="1.4"/>` + glow(x - 4, y + 1, 13, id + 'cg')
    + `<rect x="${x - 13}" y="${y}" width="22" height="3.2" rx="1.6" fill="${sg ? '#3a8a98' : CY}">${a && !sg ? pulse('opacity', [.75, 1, .75], 2.4) : ''}</rect>` + line(`M${x - 10} ${y + 9} L${x + 10} ${y + 9}`, '#141a26', 1.2, .7);
  const shield = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">` + C(0, 0, r, `url(#${id}sh)`, 2.8)
    + clip(id + 'csh', `M${-r} 0 A${r} ${r} 0 1 0 ${r} 0 A${r} ${r} 0 1 0 ${-r} 0Z`, soft(`M${-r * .1} ${-r * 1.2} L${r * 1.2} ${-r * 1.2} L${r * 1.2} ${r * 1.2} L${-r * 1.2} ${r * 1.2} Q${r * .5} ${r * .4} ${-r * .1} ${-r * 1.2}Z`, '#0a0e18', .5, id + 'bl')
      + strands(-r, -r, r, r, 20, 90, 3, '#1a2030', 1, .35, 77))
    + C(0, 0, r * .8, 'none', 2) + `<circle r="${r * .8}" fill="none" stroke="#2a3244" stroke-width="1.4" stroke-dasharray="4 5" opacity=".7"/>`
    + [0, 60, 120, 180, 240, 300].map(t => { const q = t * Math.PI / 180; return C(Math.cos(q) * r * .9, Math.sin(q) * r * .9, 1.8, '#8a94a8', 1); }).join('')
    + `<path d="M0 ${-r * .58} L${r * .2} ${-r * .14} L${r * .58} 0 L${r * .2} ${r * .14} L0 ${r * .58} L${-r * .2} ${r * .14} L${-r * .58} 0 L${-r * .2} ${-r * .14}Z" fill="url(#${id}gd)" stroke="${OL}" stroke-width="1.7"/>`
    + `<path d="M0 ${-r * .5} L${r * .12} ${-r * .12} L0 0Z M${r * .5} 0 L${r * .12} ${r * .12} L0 0Z" fill="#5a3a08" opacity=".45"/>`
    + glow(0, 0, r * .35, id + 'cg') + C(0, 0, r * .15, CY, 1.4) + line(`M${r * .5} ${-r * .62} L${r * .3} ${-r * .3} L${r * .42} ${-r * .14} M${-r * .6} ${r * .4} L${-r * .36} ${r * .3}`, '#141a26', 1.4, .8)
    + snow(`M${-r * .7} ${-r * .72} Q${-r * .1} ${-r * 1.12} ${r * .6} ${-r * .78} Q${r * .1} ${-r * .9} ${-r * .7} ${-r * .62}Z`) + `</g>`;
  /* Aegis: kristalline Energie-Bögen vor dem Körper; gebrochene Schichten nur als schwache Splitterlinie */
  const aegis = (cx, cy) => { let s = ''; for(let i = MX - 1; i >= 0; i--){ const rx = 58 + i * 12, ry = 80 + i * 10, a0 = 118 * Math.PI / 180, a1 = 242 * Math.PI / 180;
      const pt = (q, k = 1) => `${n(cx + Math.cos(q) * rx * k)} ${n(cy + Math.sin(q) * ry * k)}`, arc = (k = 1) => `M${pt(a0, k)} A${n(rx * k)} ${n(ry * k)} 0 0 1 ${pt(a1, k)}`;
      if(i < L){ const band = `M${pt(a0, 1.045)} A${n(rx * 1.045)} ${n(ry * 1.045)} 0 0 1 ${pt(a1, 1.045)} L${pt(a1, .955)} A${n(rx * .955)} ${n(ry * .955)} 0 0 0 ${pt(a0, .955)}Z`;
        let ticks = ''; for(let j = 1; j < 8; j++){ const q = a0 + (a1 - a0) * j / 8; ticks += `M${pt(q, .955)} L${pt(q, 1.045)} `; }
        s += `<path d="${band}" fill="${CY}" opacity=".22" stroke="${OL}" stroke-width="2"/><path d="${band}" fill="url(#${id}ae)" opacity=".38"/><path d="${ticks}" stroke="#0c3a48" stroke-width="1.2" opacity=".7"/>`
          + `<path d="${arc(1.03)}" stroke="#e8feff" stroke-width="1.1" fill="none" opacity=".75">${a ? pulse('opacity', [.4, .85, .4], 2.6, i * .4) : ''}</path>`; }
      else s += `<path d="${arc()}" stroke="${CY}" stroke-width="2" fill="none" stroke-dasharray="5 9" opacity=".3"/>`; }
    return `<g>${s}${a ? bob(['0 0', '-1.5 0', '0 0'], 3.2) : ''}</g>`; };
  const breathe = a ? bob(['0 0', '0 1.2', '0 0'], 3.6) : '';
  if(sg){   // Staggered: kniend, Schild am Boden, Schichten aus
    const body = slab('M62 120 L162 116 L176 186 L148 210 L92 212 L58 188Z', 'b', S, 'M86 140 L98 156 L92 172 M150 140 L140 160 M120 190 L116 206 M70 160 L84 166')
      + rune('M80 132 L90 132 L90 142 M146 130 L154 136 L148 144') + snow('M64 120 L160 116 L164 124 Q112 126 62 128Z') + core(116, 162);
    const legs = slab('M96 206 L70 230 L64 258 L104 258 L108 232 L120 212Z', 'l1', SD) + slab('M132 210 L168 220 L196 248 L196 258 L146 258 L150 244 L128 232Z', 'l2', S, 'M160 232 L170 244');
    const arm = slab('M160 120 L186 126 L198 170 L194 208 L176 210 L174 170 L158 140Z', 'sa', SD, 'M184 150 L190 160') + slab('M172 204 L200 202 L206 228 L186 236 L170 226Z', 'sf', SD);
    const rubble = [[30, 252, 7], [204, 256, 6], [58, 262, 5], [182, 262, 4]].map(([x, y, r], k) => P(`M${x - r} ${y} L${x - r * .4} ${y - r} L${x + r * .7} ${y - r * .6} L${x + r} ${y}Z`, S, 1.6)).join('');
    return bsvg(240, 268, d + shadow(124, 260, 98, 8) + rubble + arm + legs + `<g>${body}${breathe}</g>` + slab('M50 110 L82 108 L86 134 L54 140Z', 'sh1') + slab('M150 108 L180 110 L180 136 L150 134Z', 'sh2', SD)
      + `<g transform="rotate(8 114 104)">${head(114, 104)}</g>` + slab('M56 124 L80 128 L76 168 L68 204 L50 200 L52 164Z', 'sfa', S, 'M62 150 L70 156') + shield(52, 228, 40, -20) + `<path d="M40 236 l-6 8 M70 248 l4 8" stroke="${CY}" stroke-width="2" opacity=".5"/>`);
  }
  const legs = slab('M84 186 L78 236 L66 258 L112 258 L110 236 L114 186Z', 'l1', SD, 'M92 214 L100 222 L96 232') + slab('M126 186 L130 236 L126 258 L174 258 L164 236 L160 186Z', 'l2', S, 'M142 206 L148 216 M150 240 L160 246')
    + line('M66 250 L112 250 M126 250 L174 250', '#1a2030', 1.4, .7);
  const backArm = slab('M156 92 L184 96 L200 132 L196 176 L180 178 L176 134 L160 116Z', 'ba', SD, 'M186 140 L192 150') + slab('M178 172 L204 170 L210 194 L190 204 L176 194Z', 'bf', SD)
    + line('M184 184 l14 4 M186 192 l12 2', '#141a26', 1.4) + snow('M158 92 L184 96 L188 104 Q172 100 158 100Z');
  const body = `<path d="M70 86 L170 86 L182 160 L152 192 L88 192 L58 160Z" fill="#0c1018" stroke="${OL}" stroke-width="2.6"/>` + glow(120, 140, 50, id + 'rn')
    + slab('M88 160 L152 160 L148 192 L92 192Z', 'bb', SD, 'M110 170 L114 182')
    + slab('M76 124 L164 124 L174 158 L150 168 L90 168 L64 158Z', 'bm', S, 'M90 140 L98 150 M150 136 L144 148 M120 156 L122 166')
    + slab('M68 84 L172 84 L178 124 L150 134 L90 134 L62 124Z', 'bt', S, 'M80 98 L90 110 M160 94 L154 108')
    + rune('M80 104 L90 104 L90 116 M152 102 L160 110 L152 118')
    + snow('M70 84 L170 84 L174 92 Q140 88 120 92 Q96 88 66 92Z') + core(120, 124);
  const shoulders = slab('M52 70 Q76 54 100 74 L96 102 Q72 110 52 96Z', 'sh1', S, 'M66 84 L74 92') + slab('M142 74 Q166 54 190 70 L190 98 Q168 110 146 102Z', 'sh2', SD)
    + snow('M54 70 Q76 54 100 74 L98 80 Q76 66 54 78Z') + snow('M142 74 Q166 54 190 70 L190 76 Q166 64 144 80Z');
  const frontArm = slab('M60 92 L86 96 L82 122 L70 150 L50 148 L56 120Z', 'fa', S, 'M64 112 L72 118');
  return bsvg(240, 268, d + shadow(122, 260, 98, 8) + pv('back', 166, 98, backArm) + `<g>${legs}</g>` + `<g>${body}${shoulders}${head(120, 62)}${breathe}</g>` + pv('arm', 72, 98, frontArm + shield(56, 156, 44)) + aegis(122, 132));
};
BA5_BOSS.vaelor = 'vaelor';
})();

/* ---- fest einbauen: neue Bilder ersetzen die alten Einträge (eaApply liest EBA_ART zur Laufzeit), Grundbilder SVG[...] neu ---- */
(() => { const oldBear = EBA_ART.morrganBear, sb = EBA_ART.spiritbear;   // Spirit of the Bear (Elite) baut auf dem ALTEN Bären auf und bleibt unverändert
  if(typeof sb === 'function' && typeof oldBear === 'function') EBA_ART.spiritbear = function(){ const cur = EBA_ART.morrganBear; EBA_ART.morrganBear = oldBear; try { return sb.apply(this, arguments); } finally { EBA_ART.morrganBear = cur; } };
  for(const [name, fn] of Object.entries(BA5_ART)){ EBA_ART[name] = fn; try { if(EBA_KEYS[name]) SVG[EBA_KEYS[name]] = fn(); } catch(x){} } })();
/* ===== Laufzeit (nur Optik, koop-sicher): weiche Übergänge + Boss-Tode für die neuen Modelle =====
   - Morrgan: Formwechsel morpht (alte Form sinkt in einen Blattwirbel und löst sich auf, neue wächst aus ihm empor) statt hartem Austausch.
   - Bosse ohne BOSS_PHASES-Überblendung (Vaelor-Schichten, Morrgan-Shifting): Bildwechsel blendet weich über.
   - Tod: eigene Abläufe für Morrgan, Malgrath, Vaelor, Khepri (Gearheart behält seinen Thron-Zerfall). Klänge unverändert (bestehendes 'death'). */
let BA5_SHIFT = false;
const BA5FX = (() => {
  const bossOf = e => !e || e.hero ? null : /^(wolf|bear|serpent|hawk)form$/.test(e.key || '') ? 'morrgan' : e.key === 'boss' ? 'malgrath' : e.key === 'aegis' ? 'vaelor' : e.key === 'b_khepri' ? 'khepri' : e.elk === 'gearheart' ? 'gearheart' : null;
  const on = e => bossOf(e);
  const off = () => { try { return (typeof gxOff === 'function' && gxOff()) || PREVIEW || FASTFWD; } catch(x){ return true; } };
  const spd = () => { try { return OPT.speed || 1; } catch(x){ return 1; } };
  /* Klon des Figuren-SVG fest über der Figur (für Morph/Tod) */
  const ghost = (svgEl) => { const r = svgEl.getBoundingClientRect(), g = svgEl.cloneNode(true); g.removeAttribute('data-ea-sig'); g._r = r;
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:40;margin:0;transform-origin:50% 96%`;
    document.body.appendChild(g); return g; };
  /* ---- Morrgan: Formwechsel ---- */
  if(typeof shiftForm === 'function'){ const _sf = shiftForm;
    shiftForm = function(e){ let old = null; try { if(on(e) && !off() && e.el){ const s = e.el.querySelector('.sprite > svg'); if(s && s.getBoundingClientRect().width) old = ghost(s); } } catch(x){}
      BA5_SHIFT = true; let r; try { r = _sf.apply(this, arguments); } finally { BA5_SHIFT = false; }
      if(old) try { RFX.shift(e, {el:old, r:old._r}); } catch(x){}
    return r; }; }
  /* ---- weiche Bildwechsel für Bosse ohne Phasen-Überblendung ---- */
  { const _rw = Element.prototype.replaceWith;
    Element.prototype.replaceWith = function(nu){ let g = null;
      try { const pa = this.parentNode; if(arguments.length === 1 && nu && nu.tagName === 'svg' && this.tagName === 'svg' && pa && pa.classList && pa.classList.contains('sprite') && !this.classList.contains('bph-old') && !off() && !BA5_SHIFT){
          const un = pa.closest('#enemySide .unit.boss'), u = un && (S.enemies || []).find(o => o.el === un);
          if(u && on(u) && !(typeof bphPhased === 'function' && bphPhased(u)) && this.getBoundingClientRect().width) g = ghost(this); } } catch(x){ g = null; }
      const r = _rw.apply(this, arguments);
      if(g){ g.animate([{opacity:1}, {opacity:0}], {duration:380, easing:'ease-in-out', fill:'forwards'}).finished.then(() => g.remove(), () => g.remove()); setTimeout(() => g.isConnected && g.remove(), 800);
        try { nu.animate([{opacity:0}, {opacity:1}], {duration:280, easing:'ease-out'}); } catch(x){} }
      return r; }; }
  /* ---- Boss-Tode ---- */
  const DIE = {
    morrgan(g, b, L){ g.animate([{transform:'none', filter:'none', opacity:1}, {transform:'rotate(-2deg) translateX(-3px)', offset:.12}, {transform:'rotate(2deg) translateX(3px)', offset:.24}, {transform:'scale(1.02,.96)', filter:'saturate(1.2)', offset:.4},
        {transform:'scale(.8,.55) translateY(14%)', filter:'saturate(.6) brightness(.8) blur(1px)', opacity:.7, offset:.75}, {transform:'scale(.6,.15) translateY(40%)', filter:'saturate(.3) blur(3px)', opacity:0}], {duration:1700, easing:'ease-in', fill:'forwards'});
      for(let i = 0; i < 5; i++) L.burst(b.x + b.w * (.25 + i * .12), b.y + b.h * (.45 + (i % 2) * .15), {n:10, cols:['#6ac04a', '#a8c84a', '#3a7a2a', '#8a6a3a'], shape:'leaf', spd:50, dir:-90, spread:220, grav:30, size:6, life:1300, drag:1.4}, 500 + i * 160);
      L.ring(b.cx, b.bot - 6, '#7cf07a', b.w * .6, 900, 4, .25); L.flash(b.cx, b.y + b.h * .5, '#7cf07a', b.w * .5, 1000, .3); },
    malgrath(g, b, L){ g.animate([{transform:'none', opacity:1, filter:'none'}, {transform:'translateY(-2%)', filter:'brightness(1.3) drop-shadow(0 0 10px #a24cff)', offset:.2}, {transform:'translateX(-2px) translateY(-2%)', offset:.3}, {transform:'translateX(2px)', offset:.4},
        {transform:'translateY(6%) scale(1.02,.9)', filter:'brightness(.8) grayscale(.4)', opacity:.9, offset:.7}, {transform:'translateY(20%) scale(1.04,.6)', filter:'grayscale(1) blur(2px)', opacity:0}], {duration:1900, easing:'ease-in', fill:'forwards'});
      L.burst(b.cx, b.y + b.h * .2, {n:4, cols:['#e8c46a', '#8a5a14'], shape:'chip', spd:70, dir:-100, spread:70, grav:220, size:8, life:1400}, 700);
      for(let i = 0; i < 4; i++) L.burst(b.x + b.w * (.3 + i * .14), b.y + b.h * (.35 + (i % 2) * .2), {n:8, cols:['#4a5470', '#2e3446', '#6a7590'], shape:'chip', spd:50, dir:-90, spread:220, grav:260, size:6, life:1100}, 900 + i * 110);
      L.burst(b.cx, b.y + b.h * .3, {n:14, cols:['#a24cff', '#d8b0ff', '#5a1ec8'], shape:'wisp', spd:60, dir:-90, spread:120, grav:-80, size:6, life:1500, spin:0}, 400);
      L.ring(b.cx, b.y + b.h * .3, '#a24cff', b.w * .5, 350, 4); L.flash(b.cx, b.y + b.h * .3, '#d8b0ff', b.w * .5, 350, .4); },
    vaelor(g, b, L){ g.animate([{transform:'none', opacity:1, filter:'none'}, {transform:'translateX(-3px)', offset:.08}, {transform:'translateX(3px)', offset:.16}, {transform:'translateX(-2px)', filter:'brightness(1.2)', offset:.26},
        {transform:'translateY(4%) scale(1.02,.94)', opacity:.95, offset:.5}, {transform:'translateY(18%) scale(1.08,.55)', filter:'blur(1.5px) brightness(.8)', opacity:0}], {duration:1800, easing:'ease-in', fill:'forwards'});
      for(let i = 0; i < 6; i++) L.burst(b.x + b.w * (.2 + i * .12), b.y + b.h * (.25 + (i % 3) * .18), {n:9, cols:['#bcc6d4', '#808ca0', '#434c60'], shape:'chip', spd:46, dir:-90, spread:200, grav:300, size:7, life:1200}, 600 + i * 120);
      L.burst(b.cx, b.bot - 6, {n:14, cols:['#eef2f8', '#bcc6d4', '#8a94a8'], shape:'puff', spd:60, dir:-90, spread:150, grav:-30, size:8, life:1300, spin:0}, 1100);
      L.flash(b.cx, b.y + b.h * .45, '#58e4f4', b.w * .4, 200, .35); L.later(1100, () => L.shake(6, 420)); },
    khepri(g, b, L){ const s = g.querySelector('.ebaAnc[data-k="sun"]'); let sp = null; try { const r = s.getBoundingClientRect(); sp = [r.x, r.y]; } catch(x){}
      g.animate([{transform:'none', opacity:1, filter:'none'}, {transform:'translateY(-1%)', filter:'brightness(1.4)', offset:.15}, {transform:'translateX(-2px)', offset:.25}, {transform:'translateX(2px)', filter:'brightness(.7)', offset:.4},
        {transform:'translateY(12%) scale(1.02,.8)', filter:'brightness(.5) sepia(.6)', opacity:.9, offset:.75}, {transform:'translateY(32%) scale(1.05,.4)', filter:'brightness(.4) sepia(1) blur(1px)', opacity:0}], {duration:2000, easing:'ease-in', fill:'forwards'});
      if(sp){ L.flash(sp[0], sp[1], '#fff4c0', 90, 150, .5); L.ring(sp[0], sp[1], '#ffb030', 90, 150, 4); L.burst(sp[0], sp[1], {n:16, cols:['#ffd860', '#ff9a2a', '#fff4c0'], shape:['ember', 'spark'], spd:80, size:5, grav:40, life:900}, 200); }
      for(let i = 0; i < 4; i++) L.burst(b.x + b.w * (.25 + i * .17), b.bot - 6, {n:10, cols:['#e8c888', '#c89a52', '#a87a3a'], shape:['puff', 'grain'], spd:56, dir:-90, spread:80, grav:160, size:6, life:900, spin:0}, 900 + i * 140);
      L.later(1000, () => L.shake(5, 500)); },
  };
  if(typeof killEnemy === 'function'){ const _ke = killEnemy;
    killEnemy = function(e){ let g = null, k = null, b = null; const was = e && e.dead;
      try { k = on(e); if(k && DIE[k] && !was && !off() && e.el && window.EATK_LIB){ const s = e.el.querySelector('.sprite > svg'); if(s){ b = EATK_LIB.box(e); g = ghost(s); } } } catch(x){ g = null; }
      const r = _ke.apply(this, arguments);
      if(g) try { if(e.el){ const sp = e.el.querySelector('.sprite'); sp.style.transition = 'none'; sp.style.opacity = '0'; setTimeout(() => { sp.style.opacity = ''; sp.style.transition = ''; }, 3000); } DIE[k](g, b, EATK_LIB); setTimeout(() => g.remove(), 2600); } catch(x){ try { g.remove(); } catch(y){} }
      return r; }; }
  return {bossOf, on, DIE};
})();
