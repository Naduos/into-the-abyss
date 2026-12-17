/* ===== BOSSART5 (17.12.): neue Figuren der 5 Biom-Bosse, vom Nutzer gewählt =====
   Morrgan v2 (Wolf/Bär/Schlange/Falke, Formwechsel morpht), Malgrath v2, Vaelor v2, Khepri Entwurf 1 (Eclipse mit Flügeln aus v2, Farben angepasst, entfalten sich weich),
   Gearheart Entwurf 1 (Körper, Arme, Reactor Core). Gleiche Schnittstelle wie EBA_ART (st -> SVG), gleiche viewBox, Teile (.eaP) und Anker -> Angriffe,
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

/* ===== Malgrath, the Hollow King (Nacht) =====
   Leere gotische Plattenrüstung, innen nur violettes Seelenfeuer; Teile schweben mit kleinen Spalten (Leuchten dazwischen), Krone schwebt über dem Halsloch.
   Schwert (Teil 'arm', Drehpunkt 78/106 wie alt), Dekret-Rolle (.mgScroll, gleiche Lage wie alt -> Brand-Übergang in Phase 3 passt).
   Phase 3: Krone gesprungen und höher, Rüstungsteile weiter auseinander, Seelenfeuer stärker, Umhang zerrissener. */
(() => {
const {lgU, OL, n, mix, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, spike, svg, pv, sm, strands, clip, blurF, soft, F, sway, bob, pulse, anim} = BA5H;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);
const DECREE = {none:'#b81a26', silence:'#7a4cf0', steel:'#4a98c8', fealty:'#d8a828', haste:'#e85a22'};
BA5_ART.malgrath = (st = {}) => { const id = EBA.uid('nmg', st), a = anim(st), p3 = st.phase === 3, sc = DECREE[st.decree || 'none'];
  const VI = '#a24cff', VL = '#d8b0ff', GD = `url(#${id}gd)`, A = `url(#${id}a)`, AV = `url(#${id}av)`, AD = `url(#${id}ad)`;
  const d = defs(lgU(id + 'a', 60, 80, 170, 240, [[0, '#6a7590'], [.45, '#3a4258'], [1, '#161a26']]) + lg(id + 'av', '#4a5470', '#181c2a') + lg(id + 'ad', '#2e3446', '#0c0e16')
    + lg(id + 'cp', '#3e1238', '#14040f') + lg(id + 'ci', '#24081e', '#0a0208') + lg(id + 'gd', '#e8c46a', '#8a5a14', true, '#4a2a06') + lg(id + 'bl', '#c8ccd8', '#5a6274', false) + lg(id + 'pa', '#d8c89e', '#9a8458')
    + glowG(id + 'vg', VI, .7) + glowG(id + 'vs', VI, .45) + glowG(id + 'rg', '#ff3030', .7) + glowG(id + 'sg', sc, .5) + rg(id + 'fl', '#f2e0ff', VI, .5, .7, .8) + blurF(id + 'bl', 3) + blurF(id + 'b6', 7));
  const o = p3 ? 2.2 : 1, f = (dx, dy, x, dur, beg) => `<g transform="translate(${n(dx * o)} ${n(dy * o)})"><g>${x}${a ? bob(['0 0', `0 ${n(-1.4 * o)}`, '0 0'], dur || 3.2, beg || 0) : ''}</g></g>`;
  /* Seelenfeuer-Zunge */
  const flame = (x, y, h, w, k) => `<path d="M${n(x - w)} ${y} Q${n(x - w * 1.1)} ${n(y - h * .5)} ${n(x - w * .2)} ${n(y - h * .7)} Q${n(x + w * .1)} ${n(y - h * .85)} ${n(x)} ${n(y - h)} Q${n(x + w * .5)} ${n(y - h * .6)} ${n(x + w)} ${n(y - h * .35)} Q${n(x + w * 1.2)} ${n(y - h * .1)} ${n(x + w)} ${y}Z" fill="url(#${id}fl)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round" opacity=".95">${a ? `<animateTransform attributeName="transform" type="scale" values="1 1;1.06 .9;.96 1.08;1 1" dur="${(.7 + k * .13).toFixed(2)}s" repeatCount="indefinite" additive="sum"/>` : ''}</path>`;
  const flameAt = (x, y, h, w, k) => `<g transform="translate(${x} ${y})">${flame(0, 0, h, w, k)}</g>`;
  /* gotischer Zierrand (Gold, matt) */
  const trim = (dd, w = 2.4) => `<path d="${dd}" stroke="${OL}" stroke-width="${w + 2.2}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${dd}" stroke="${GD}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  /* ---- Umhang (hinten, zerfetzter Saum; P3 mehr Löcher) ---- */
  const hem = p3 ? 'L196 246 L188 262 L178 244 L168 258 L160 240 L150 262 L140 244 L128 258 L118 242 L106 262 L96 244 L84 256 L76 240 L62 258 L52 242 L38 256' : 'L194 250 L186 262 L174 248 L164 260 L150 248 L138 262 L126 250 L112 262 L100 248 L88 262 L76 250 L62 262 L50 250 L38 258';
  const capeD = `M74 92 Q120 76 168 92 Q192 160 208 254 ${hem} Q54 160 74 92Z`;
  const cape = F(capeD, `url(#${id}cp)`, 2.4) + clip(id + 'cc', capeD, soft('M150 90 Q196 160 212 262 L160 262 Q170 170 140 96Z', '#050003', .6, id + 'b6')
    + line('M96 120 Q88 190 84 250 M112 112 Q108 190 108 256 M146 118 Q154 190 160 250 M132 110 Q134 190 136 256', '#0a0208', 2, .55)
    + line('M92 130 Q86 190 82 246 M150 130 Q158 190 164 246', '#6a2a5a', 1, .35)
    + (p3 ? line('M70 236 L80 214 M170 240 L162 218 M120 248 L116 230', '#000', 1.6, .6) : ''));
  const capeG = `<g>${cape}${a ? `<animateTransform attributeName="transform" type="skewX" values="0;-1.2;0;1;0" dur="5.2s" repeatCount="indefinite"/>` : ''}</g>`;
  /* ---- Beine ---- */
  const greave = (x0, x1, near) => { const g = near ? A : AV, m = (x0 + x1) / 2;
    return P(`M${x0} 196 L${x0 - 2} 238 L${x0 - 10} 254 Q${x0 - 12} 260 ${x0 - 4} 260 L${x1 + 2} 260 L${x1} 238 L${x1 + 1} 196Z`, g, 2.3)
      + P(`M${x0 - 3} 214 Q${m} 204 ${x1 + 4} 214 L${x1 + 2} 228 Q${m} 222 ${x0 - 2} 228Z`, g, 2) + spike(m, 212, -90, 9, 6, AD)
      + line(`M${m} 230 L${m} 252`, '#0c0e16', 1.4, .8) + line(`M${x0 + 3} 200 L${x0 + 2} 236`, '#8a94aa', 1, .3) + trim(`M${x0 - 3} 214 Q${m} 204 ${x1 + 4} 214`, 1.4); };
  const legs = f(0, 3, greave(96, 114, 0) + greave(128, 146, 1) + glow(120, 196, 18, id + 'vs'), 3.6, .4);
  /* ---- Beinschurz (drei Reihen Lamellen) ---- */
  const fauld = [0, 1, 2].map(i => { const y = 168 + i * 10, w = 40 + i * 2;
      return P(`M${120 - w} ${y} L${120 + w} ${y} L${120 + w + 3} ${y + 12} Q120 ${y + 18} ${120 - w - 3} ${y + 12}Z`, i === 1 ? AV : A, 2.1) + trim(`M${120 - w - 2} ${y + 11} Q120 ${y + 17} ${120 + w + 2} ${y + 11}`, 1.2); }).join('')
    + P('M108 172 L132 172 L130 204 L120 212 L110 204Z', AD, 1.8) + trim('M110 174 L110 202 L120 210 L130 202 L130 174', 1.1);
  /* ---- Brustpanzer ---- */
  const torsoD = 'M82 92 Q120 82 158 92 L164 150 Q154 172 120 176 Q86 172 76 150Z';
  const torso = F(torsoD, A, 2.6) + clip(id + 'ct', torsoD, soft('M134 88 Q170 120 160 176 L170 176 L170 88Z', '#05060a', .6, id + 'bl') + soft('M76 150 Q120 184 164 150 L164 180 L76 180Z', '#05060a', .45, id + 'bl')
      + line('M120 96 L120 170', '#0c0e16', 2, .7) + line('M118 98 L118 168', '#8a94aa', 1, .3) + line('M90 112 Q120 122 150 112 M88 134 Q120 144 152 134', '#0c0e16', 1.4, .6))
    + trim('M84 96 Q120 86 156 96', 2) + trim('M78 150 Q86 170 120 174 Q154 170 162 150', 1.6)
    /* Sigill: geteilte Brust, Seelenfeuer scheint durch den Riss */
    + glow(120, 132, 30, id + 'vg') + P('M110 120 L120 108 L130 120 L126 148 L114 148Z', '#14061e', 1.8) + `<path d="M115 124 L120 115 L125 124 L123 144 L117 144Z" fill="${VI}"/>`
    + `<path d="M118 126 L120 120 L122 126 L121 140 L119 140Z" fill="${VL}" opacity=".8">${a ? pulse('opacity', [.5, .95, .5], 2.2) : ''}</path>` + trim('M110 120 L120 108 L130 120 L126 148 L114 148Z', 1.2);
  /* ---- Halsloch mit Seelenfeuer ---- */
  const neck = P('M96 92 Q120 78 144 92 L140 100 Q120 92 100 100Z', AV, 2.2) + E(120, 88, 20, 6.5, '#07040c', 2.2) + glow(120, 80, p3 ? 34 : 26, id + 'vg')
    + flameAt(111, 90, p3 ? 30 : 22, 6.5, 1) + flameAt(128, 90, p3 ? 34 : 26, 7.5, 2) + flameAt(119, 90, p3 ? 24 : 18, 5.5, 3);
  /* ---- Schulterstücke (drei Lamellen, Dorn) ---- */
  const pauld = (x, s, g, k) => f(s * 5, -5, [1, 0].map(i => P(`M${x + s * i * 3} ${96 + i * 9} Q${x + s * (34 + i * 2)} ${90 + i * 8} ${x + s * (42 + i)} ${108 + i * 8} L${x + s * (34 + i)} ${116 + i * 7} Q${x + s * 20} ${108 + i * 7} ${x} ${112 + i * 6}Z`, i ? AV : g, 2.2)
      + trim(`M${x + s * 4} ${104 + i * 9} Q${x + s * 30} ${98 + i * 8} ${x + s * (40 + i)} ${110 + i * 8}`, 1.1)).join('')
    + P(`M${x} 84 Q${x + s * 30} 74 ${x + s * 42} 96 Q${x + s * 44} 110 ${x + s * 36} 116 Q${x + s * 20} 104 ${x} 108Z`, g, 2.5)
    + clip(id + 'cp' + k, `M${x} 84 Q${x + s * 30} 74 ${x + s * 42} 96 Q${x + s * 44} 110 ${x + s * 36} 116 Q${x + s * 20} 104 ${x} 108Z`, soft(`M${x} 100 Q${x + s * 30} 96 ${x + s * 44} 116 L${x + s * 44} 120 L${x} 120Z`, '#05060a', .5, id + 'bl'))
    + trim(`M${x + s * 3} 92 Q${x + s * 26} 82 ${x + s * 38} 98`, 1.6)
    + spike(x + s * 24, 80, -90 - s * 28, 18, 7, AD) + spike(x + s * 34, 86, -90 - s * 52, 12, 5, AD), 3.1, k * .5);
  /* ---- hinterer Arm mit Rolle ---- */
  const backArm = f(6, 0, P('M158 104 Q174 106 178 122 L172 128 Q164 116 154 116Z', AV, 2) + limb('M168 120 Q178 134 176 148', 12, AD) + P('M164 140 Q178 136 186 146 L184 160 Q176 166 166 160Z', AV, 2.1)
    + glow(171, 128, 9, id + 'vs') + line('M168 150 L182 150 M168 155 L182 155', '#0c0e16', 1.1), 3.4, .8);
  const scroll = p3 ? '<g class="mgScrollSlot"></g>' : '<g class="mgScroll">' + P('M170 150 Q186 146 200 152 L204 224 Q190 218 176 222Z', `url(#${id}pa)`, 2) + E(185, 150, 16, 4, '#c8b484', 1.8) + E(190, 224, 15, 4, '#a89060', 1.8)
    + clip(id + 'csr', 'M170 150 Q186 146 200 152 L204 224 Q190 218 176 222Z', soft('M190 150 L206 150 L206 226 L194 220Z', '#3a2a10', .35, id + 'bl'))
    + line('M180 164 L196 166 M180 171 L198 173 M180 178 L196 180 M180 185 L198 187 M180 192 L192 194', '#4a3418', 1.2, .8)
    + glow(190, 208, 18, id + 'sg') + `<g transform="translate(190 208) scale(1.45) translate(-190 -208)"><path d="M182 206 Q184 198 192 200 Q200 202 198 210 Q196 218 188 216 Q180 214 182 206Z" fill="${sc}" stroke="${OL}" stroke-width="1.6"/>`
    + `<path d="M186 208 L188 204 L190 207 L192 203 L194 208Z" fill="${dk(sc, .45)}"/>` + `<path d="M188 216 L186 228 M192 216 L195 227" stroke="${dk(sc, .15)}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
  /* ---- Schwert + Schwertarm (Teil 'arm') ---- */
  const sword = `<g transform="translate(56 0)">` + P('M-6 42 L0 18 L6 42 L6 196 L-6 196Z', `url(#${id}bl)`, 2.1) + `<path d="M-1.5 40 L-1.5 190 L1.5 190 L1.5 40Z" fill="#2a3040" opacity=".7"/>`
    + line('M-4.5 46 L-4.5 192', '#e8ecf4', .8, .35) + `<path d="M-6 150 Q-2 152 0 146 Q2 156 6 152" stroke="#14061e" stroke-width="1" fill="none" opacity=".5"/>`
    + P('M-24 194 Q-12 190 0 196 Q12 190 24 194 L20 204 Q10 200 0 206 Q-10 200 -20 204Z', GD, 2) + spike(-24, 196, 200, 8, 4, GD) + spike(24, 196, -20, 8, 4, GD)
    + P('M-4 204 L4 204 L4 226 L-4 226Z', '#24101e', 1.8) + line('M-4 210 L4 212 M-4 216 L4 218 M-4 222 L4 224', '#5a3a2a', 1, .8)
    + C(0, 232, 7, GD, 2) + C(0, 232, 3.4, '#c81a2a', 0) + C(0, 200, 3.2, VI, 0) + `</g>`;
  const armLimb = f(-6, 2, P('M80 98 Q92 100 92 114 L84 120 Q74 112 72 104Z', A, 2) + limb('M82 112 Q68 146 64 204', 14, A) + glow(74, 150, 8, id + 'vs') + line('M74 130 L66 136 M70 150 L62 154', '#0c0e16', 1.2, .8), 3.2, .2);
  const armFist = f(-6, 2, P('M50 204 Q62 197 72 205 L70 222 Q60 227 50 220Z', A, 2.2) + line('M53 210 L68 210 M53 215 L68 215', '#0c0e16', 1.2) + spike(72, 208, 0, 6, 4, AD), 3.2, .2);
  /* ---- Krone (schwebend) ---- */
  const cy = p3 ? 30 : 40;
  const crown = `<g>` + glow(120, cy + 22, p3 ? 40 : 30, id + 'vg') + `<path d="M108 ${cy + 40} Q112 ${cy + 30} 116 ${cy + 36} M132 ${cy + 40} Q128 ${cy + 30} 124 ${cy + 36}" stroke="${VL}" stroke-width="1.6" fill="none" opacity=".5"/>`
    + `<g transform="translate(120 ${cy})">` + (p3 ? '<g transform="rotate(-6)">' : '<g>')
    + P('M-27 18 L-32 -10 L-20 0 L-15 -14 L-8 -4 L0 -24 L8 -4 L15 -14 L20 0 L32 -10 L27 18Z', GD, 2.4)
    + soft('M2 -20 L30 -8 L26 18 L4 18Z', '#3a2004', .45, id + 'bl') + line('M-20 2 L-18 12 M-8 -2 L-7 12 M8 -2 L7 12 M20 2 L18 12', '#5a3a08', 1, .7)
    + P('M-28 11 L28 11 L28 22 L-28 22Z', GD, 2.2) + line('M-26 16 L26 16', '#5a3a08', 1, .6)
    + [[-32, -10], [-15, -14], [0, -24], [15, -14], [32, -10]].map(([x, y]) => C(x, y, 2.6, '#c8202a', 1.2)).join('')
    + glow(0, 7, 13, id + 'rg') + P('M-6 6 L0 -1 L6 6 L0 14Z', '#a8101e', 1.6) + `<path d="M-2 5 L0 2 L2 5" stroke="#ff9a90" stroke-width=".9" fill="none" opacity=".7"/>`
    + [-17, 17].map(x => E(x, 17, 3, 2.4, '#5a2ab8', 1)).join('') + hl('M-22 14 L-8 14', .18)
    + (p3 ? `<path d="M3 -22 L-2 -6 L4 4 L-3 22" stroke="#14061e" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="M3 -22 L-2 -6 L4 4 L-3 22" stroke="${VL}" stroke-width="1.2" fill="none"/>`
      + `<path d="M4 4 L12 10 L16 20" stroke="#14061e" stroke-width="2.4" fill="none"/><path d="M4 4 L12 10 L16 20" stroke="${VL}" stroke-width=".8" fill="none"/>` : '')
    + `</g></g>` + (p3 ? [[-30, -2, 3], [34, -6, 2.4], [-6, -36, 2]].map(([x, y, r]) => `<path d="M${120 + x} ${cy + y} l${r} ${-r * 1.6} l${r * 1.4} ${r} l${-r * .6} ${r * 1.4}Z" fill="${GD}" stroke="${OL}" stroke-width="1.1"/>`).join('') : '')
    + (a ? bob(['0 0', '0 -3', '0 0'], 2.6) : '') + `</g>`;
  /* ---- Seelenrauch, Bodennebel ---- */
  const wisp = (x, y, k, dl) => `<path d="M${x} ${y} q${-6 * k} -8 0 -16 q${6 * k} -8 0 -16" stroke="${VL}" stroke-width="2.2" fill="none" opacity="0" stroke-linecap="round">${a ? `<animate attributeName="opacity" values="0;.5;0" dur="3s" begin="${dl}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -14" dur="3s" begin="${dl}s" repeatCount="indefinite"/>` : ''}</path>`;
  const mist = `<ellipse cx="122" cy="260" rx="${p3 ? 96 : 86}" ry="10" fill="${VI}" opacity="${p3 ? .4 : .28}" filter="url(#${id}bl)"/>` + glow(120, 160, p3 ? 112 : 96, id + 'vs');
  const p3fx = p3 ? [[70, 100], [170, 98], [120, 180], [96, 204], [150, 198]].map(([x, y]) => glow(x, y, 11, id + 'vg')).join('') : '';
  const gaps = glow(120, 168, 22, id + 'vs') + glow(86, 104, 12, id + 'vs') + glow(156, 104, 12, id + 'vs');
  const upper = torso + p3fx + pauld(84, -1, A, 0) + pauld(156, 1, AV, 1) + neck + backArm + scroll + pv('arm', 78, 106, armLimb + sword + armFist);
  return bsvg(240, 268, d + mist + capeG + legs + gaps + f(0, 1.5, fauld, 3.4, .6) + f(0, 0, upper, 3, 0) + wisp(96, 90, 1, 0) + wisp(146, 90, -1, 1.5)  + crown);
};
BA5_BOSS.malgrath = 'malgrath';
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

/* ===== Khepri, the Sun Devourer (Wüste) =====
   Aufgerichteter Riesen-Skarabäus (Vorderansicht), matter Lapislazuli-Panzer mit Gold-Einlagen, Rechen-Kopfschild mit Zähnen, Kiefer, türkise Augen.
   Hält die Sonne mit den Vorderbeinen über dem Kopf, Mittelbeine in Anbetung. st.stage 0–2 (+ st.rad 1–3 Strahlen), 3 = Night (Sonne sinkt hinter ihm,
   Arme hängen, Kopf gesenkt), 'eclipse' = schwarze Sonne, alle Arme oben, rote Augen. Anker 'sun' wie alt (Solar Beam / Sun Flare / Black Corona). */
(() => {
const {lgU, OL, n, mix, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, spike, svg, pv, anc, sm, strands, clip, blurF, soft, F, sway, bob, pulse, anim, rnd} = BA5H;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);
BA5_ART.khepri = (st = {}) => { const id = EBA.uid('nkh', st), a = anim(st), stage = st.stage == null ? 0 : st.stage, ecl = stage === 'eclipse', night = stage === 3, rad = ecl || night ? 0 : (st.rad || 1), dial = ecl ? -1 : stage, X = 125;
  const GD = '#d4a038', TQ = ecl ? '#ff3a2a' : '#3ad8c8';
  const SUN = [['#fff6c0', '#ffc020', '#e08a10'], ['#ffffff', '#ffe060', '#f0a020'], ['#ffd890', '#f07020', '#a83010'], ['#d0502a', '#801c0a', '#3a0804']];
  const [s0, s1, s2] = ecl ? ['#2a1418', '#0a0406', '#000000'] : SUN[stage], sx = night ? 74 : X, sy = night ? 186 : ecl ? 48 : 52, sr = night ? 44 : 36;
  const sunGlow = ecl ? '#ff2a1a' : night ? '#a8301a' : stage === 2 ? '#ff7a2a' : '#ffd23a';
  const d = defs(lgU(id + 'wg', 125, 40, 125, 220, [[0, '#3a2a7a'], [.6, '#1e1446'], [1, '#3a0a14']]) + lgU(id + 'ch', 60, 110, 190, 280, [[0, ecl ? '#3a3a8a' : '#4a6ad0'], [.5, ecl ? '#1e1e5a' : '#22409a'], [1, ecl ? '#0a0a26' : '#0e1c50']]) + lg(id + 'el', ecl ? '#34348a' : '#3e5ec8', ecl ? '#12124a' : '#16297a', false) + lg(id + 'er', ecl ? '#1a1a56' : '#1e3a96', ecl ? '#08081e' : '#0a1640', false)
    + lg(id + 'gd', '#e8c060', '#8a5a14') + lg(id + 'lg', ecl ? '#2a2a5a' : '#2e3e7a', ecl ? '#0a0a1e' : '#0e1636') + rg(id + 'sun', s0, s1, .42, .38, .75) + rg(id + 'sun2', s1, s2, .5, .5, .6)
    + glowG(id + 'sg', sunGlow, ecl ? .85 : night ? .45 : .4 + rad * .12) + glowG(id + 'eg', TQ, night ? .35 : .75) + glowG(id + 'cor', '#ff3a1a', .7) + blurF(id + 'bl', 3) + blurF(id + 'b6', 6) + blurF(id + 'b2', 1.6));
  const both = f => f(-1) + f(1), x = (s, dx) => n(X + s * dx), LC = `url(#${id}lg)`;
  /* Gelenkbein: Segmente mit Gelenkkugeln, Schienbein mit Zahnreihe (Skarabäus) */
  const seg = (A, B, wa, wb, bulge = 0) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, px = -uy, py = ux, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], wm = (wa + wb) / 2 + bulge;
    const q = (p, w, sg) => `${n(p[0] + px * w * sg)} ${n(p[1] + py * w * sg)}`;
    return `M${q(A, wa / 2, 1)} Q${q(m, wm / 2 + 1, 1)} ${q(B, wb / 2, 1)} L${q(B, wb / 2, -1)} Q${q(m, wm / 2 + 1, -1)} ${q(A, wa / 2, -1)}Z`; };
  const jleg = (pts, w, toothed, s) => { let o = ''; const W = [w * 1.25, w * 1.05, w * .45];
    for(let i = 0; i < pts.length - 1; i++){ const A = pts[i], B = pts[i + 1], wa = W[i] || w * .4, wb = (W[i] || w * .4) * (i === 1 ? 1.15 : .75), sd = seg(A, B, wa, wb, i === 0 ? 3 : 0);
      o += F(sd, LC, 2) + clip(id + 'lg' + (sg++), sd, soft(seg([A[0] + 2, A[1] + 3], [B[0] + 2, B[1] + 3], wa * .6, wb * .6), '#02040e', .5, id + 'b2'))
        + line(`M${n(A[0])} ${n(A[1])} L${n(B[0])} ${n(B[1])}`, '#5a6ab8', .9, .25);
      if(toothed && i === 1){ const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, px = -uy * s, py = ux * s;
        for(let k = 1; k <= 3; k++){ const t = .3 + k * .2; o += spike(A[0] + (B[0] - A[0]) * t + px * wb * .5, A[1] + (B[1] - A[1]) * t + py * wb * .5, Math.atan2(py, px) * 180 / Math.PI + 30 * s * (uy > 0 ? 1 : -1) * 0, 6, 3.4, LC); } }
      if(i) o += C(A[0], A[1], (W[i] || w * .4) * .42, LC, 1.5); }
    const [ex, ey] = pts[pts.length - 1], [fx, fy] = pts[pts.length - 2], ang = Math.atan2(ey - fy, ex - fx) * 180 / Math.PI;
    return o + spike(ex, ey, ang - 28, 8, 3, '#0a0a1a') + spike(ex, ey, ang + 28, 8, 3, '#0a0a1a'); };
  let sg = 0;
  /* ---- Sonne ---- */
  const rays = (k, len, col, rot) => { let s = ''; for(let i = 0; i < k; i++){ const t = i / k * Math.PI * 2 + .2, r0 = sr + 3, w = .085;
      s += `<path d="M${n(sx + Math.cos(t - w) * r0)} ${n(sy + Math.sin(t - w) * r0)} Q${n(sx + Math.cos(t) * (r0 + len * .6))} ${n(sy + Math.sin(t) * (r0 + len * .6))} ${n(sx + Math.cos(t + .03) * (r0 + len))} ${n(sy + Math.sin(t + .03) * (r0 + len))} Q${n(sx + Math.cos(t + w * .4) * (r0 + len * .5))} ${n(sy + Math.sin(t + w * .4) * (r0 + len * .5))} ${n(sx + Math.cos(t + w) * r0)} ${n(sy + Math.sin(t + w) * r0)}Z" fill="${col}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`; }
    return `<g>${s}${a ? `<animateTransform attributeName="transform" type="rotate" values="0 ${sx} ${sy};${rot} ${sx} ${sy}" dur="24s" repeatCount="indefinite"/>` : ''}</g>`; };
  const surf = (k) => { let s = ''; for(let i = 0; i < k; i++){ const t = rnd(i * 3 + 5) * Math.PI * 2, r = rnd(i * 3 + 6) * sr * .7; s += `<ellipse cx="${n(sx + Math.cos(t) * r)}" cy="${n(sy + Math.sin(t) * r)}" rx="${n(3 + rnd(i) * 5)}" ry="${n(2 + rnd(i + 9) * 3)}" fill="${s2}" opacity=".16"/>`; } return s; };
  let sun;
  if(ecl) sun = `<g>${glow(sx, sy, sr * 2.3, id + 'sg')}${a ? pulse('opacity', [.75, 1, .75], 1.6) : ''}</g>` + rays(18, 14, '#c8201a', -360)
    + C(sx, sy, sr + 5, '#ff4a1a', 2.2) + `<circle cx="${sx}" cy="${sy}" r="${sr + 5}" fill="none" stroke="#ffd0a0" stroke-width="1.2" opacity=".6"/>` + C(sx, sy, sr, `url(#${id}sun)`, 2.6)
    + `<circle cx="${sx}" cy="${sy}" r="${sr - 6}" fill="none" stroke="#ff2a1a" stroke-width="1.2" opacity=".55"/>` + `<path d="M${sx - 20} ${sy + 10} Q${sx} ${sy + 26} ${sx + 22} ${sy + 8}" stroke="#ff3a1a" stroke-width="1" fill="none" opacity=".4"/>`;
  else sun = `<g>${glow(sx, sy, sr * (night ? 1.6 : 1.35 + rad * .3), id + 'sg')}${a ? pulse('opacity', [.8, 1, .8], 2.4) : ''}</g>`
    + (rad >= 1 && !night ? rays(rad === 3 ? 16 : rad === 2 ? 12 : 8, rad === 3 ? 18 : rad === 2 ? 11 : 6, stage === 2 ? '#f08030' : stage === 1 ? '#ffe878' : '#ffd040', 360) : '')
    + C(sx, sy, sr, `url(#${id}sun)`, 2.6) + clip(id + 'csn', `M${sx - sr} ${sy} A${sr} ${sr} 0 1 0 ${sx + sr} ${sy} A${sr} ${sr} 0 1 0 ${sx - sr} ${sy}Z`,
      `<circle cx="${sx}" cy="${sy}" r="${sr * .55}" fill="none" stroke="${s1}" stroke-width="5" opacity=".25" filter="url(#${id}b2)"/>` + soft(`M${sx - sr} ${sy + sr * .2} Q${sx} ${sy + sr * 1.2} ${sx + sr} ${sy - sr * .2} L${sx + sr} ${sy + sr} L${sx - sr} ${sy + sr}Z`, s2, .45, id + 'bl'))
    + `<circle cx="${sx}" cy="${sy}" r="${sr - 7}" fill="none" stroke="${night ? '#2a0804' : s2}" stroke-width="1.4" opacity=".5"/>` + (night ? '' : hl(`M${sx - 24} ${sy - 12} Q${sx - 18} ${sy - 25} ${sx - 5} ${sy - 30}`, .2, 1.2));
  /* ---- Beine ---- */
  const hind = both(s => jleg([[+x(s, 26), 244], [+x(s, 66), 254], [+x(s, 74), 276], [+x(s, 94), 280]], 11, 0, s));
  const midP = ecl ? [[46, 186], [84, 164], [98, 124], [92, 106]] : night ? [[46, 190], [74, 212], [82, 244], [90, 262]] : [[46, 188], [84, 180], [102, 150], [98, 132]];
  const mid = both(s => jleg(midP.map(([px, py]) => [+x(s, px), py]), 9, 1, s));
  const foreP = ecl ? [[26, 146], [70, 112], [52, 68], [42, 72]] : night ? [[26, 150], [58, 160], [70, 200], [66, 220]] : [[26, 146], [66, 116], [40, 76], [30, 80]];
  const fore = both(s => jleg(foreP.map(([px, py]) => [+x(s, px), py]), 12, 1, s));
  /* ---- Flügeldecken ---- */
  const elL = `M${X} 166 Q70 168 68 214 Q72 264 ${X} 270Z`, elR = `M${X} 166 Q180 168 182 214 Q178 264 ${X} 270Z`;
  const groove = s => line(`M${x(s, 14)} 176 Q${x(s, 22)} 220 ${x(s, 12)} 262 M${x(s, 30)} 176 Q${x(s, 42)} 220 ${x(s, 26)} 258 M${x(s, 44)} 182 Q${x(s, 54)} 218 ${x(s, 38)} 250`, '#0a1438', 1.3, .55);
  const ely = F(elL, `url(#${id}el)`, 2.6) + F(elR, `url(#${id}er)`, 2.6) + clip(id + 'cel', `${elL} ${elR}`, groove(-1) + groove(1)
      + soft(`M${X + 26} 170 Q190 214 176 262 L${X} 272 L190 272 L190 166Z`, '#04081a', .55, id + 'b6') + soft(`M60 236 Q${X} 290 190 236 L190 290 L60 290Z`, '#04081a', .45, id + 'bl'))
    + both(s => [0, 1, 2, 3, 4, 5].map(i => C(+x(s, 6), 180 + i * 15, 1.5, GD, .8)).join('')) + `<path d="${elL}" fill="none" stroke="#06102e" stroke-width="5" opacity=".45" transform="translate(2 2)"/>`
    + line(`M${X} 168 L${X} 268`, `url(#${id}gd)`, 2.2) + line('M84 188 Q90 230 108 258', `url(#${id}gd)`, 1.6, .9) + line('M166 188 Q160 230 142 258', `url(#${id}gd)`, 1.6, .9)
    + (night ? '' : hl('M82 196 Q86 182 100 174', .15, 1.2));
  /* Sonnenuhr-Intarsie */
  const dcx = X, dcy = 216, dr = 18, ang = [200, 250, 290, 340].map(t => t * Math.PI / 180);
  const dialSvg = C(dcx, dcy, dr + 5, '#0e1c50', 1.8) + `<circle cx="${dcx}" cy="${dcy}" r="${dr + 5}" fill="none" stroke="${GD}" stroke-width="1" opacity=".6"/>`
    + `<path d="M${n(dcx + Math.cos(ang[0]) * dr)} ${n(dcy + Math.sin(ang[0]) * dr)} A${dr} ${dr} 0 0 1 ${n(dcx + Math.cos(ang[3]) * dr)} ${n(dcy + Math.sin(ang[3]) * dr)}" stroke="${GD}" stroke-width="2" fill="none" opacity=".9"/>`
    + ang.map((t, i) => C(dcx + Math.cos(t) * dr, dcy + Math.sin(t) * dr, i === dial ? 3.8 : 2.1, i === dial ? (i === 3 ? '#8aa0ff' : '#ffe08a') : '#7a5a18', 1)).join('')
    + (ecl ? C(dcx, dcy - dr, 3.8, '#ff3a1a', 1) : `<path d="M${dcx} ${dcy} L${n(dcx + Math.cos(ang[dial]) * (dr - 4))} ${n(dcy + Math.sin(ang[dial]) * (dr - 4))}" stroke="${GD}" stroke-width="2.2" stroke-linecap="round"/>`) + C(dcx, dcy, 2.6, GD, 1);
  /* ---- Halsschild mit Auge-des-Ra-Einlage ---- */
  const pronD = `M78 168 Q76 136 ${X} 128 Q174 136 172 168 Q152 180 ${X} 176 Q98 180 78 168Z`;
  const pronSp = both(s => [0, 1, 2].map(i => spike(+x(s, 46 + i * 1.5), 142 + i * 9, s < 0 ? 200 - i * 10 : -20 + i * 10, 8, 4.4, `url(#${id}ch)`)).join(''));
  const pron = pronSp + F(pronD, `url(#${id}ch)`, 2.6) + clip(id + 'cpn', pronD, soft(`M${X + 20} 128 Q180 140 174 172 L190 180 L190 120Z`, '#04081a', .55, id + 'bl') + soft(`M70 162 Q${X} 188 180 162 L180 190 L70 190Z`, '#04081a', .4, id + 'bl'))
    + line(`M86 164 Q${X} 176 164 164`, `url(#${id}gd)`, 1.8, .9) + line(`M90 140 Q${X} 132 160 140`, `url(#${id}gd)`, 1.2, .6)
    + `<path d="M${X - 14} 152 Q${X} 142 ${X + 14} 152 Q${X} 160 ${X - 14} 152Z" fill="none" stroke="${GD}" stroke-width="1.5" opacity=".85"/>` + C(X, 152, 3.2, night ? '#1e3a60' : TQ, 1) + line(`M${X - 4} 158 L${X - 6} 166 M${X + 6} 158 Q${X + 10} 164 ${X + 6} 168`, GD, 1.2, .8);
  /* ---- Kopf: Rechen-Kopfschild, Augen, Kiefer ---- */
  const hy = night ? 128 : 118, tilt = night ? 0 : ecl ? -2 : 0;
  const headD = `M${X - 30} ${hy + 18} Q${X - 34} ${hy - 2} ${X - 22} ${hy - 12} L${X + 22} ${hy - 12} Q${X + 34} ${hy - 2} ${X + 30} ${hy + 18} Q${X} ${hy + 28} ${X - 30} ${hy + 18}Z`;
  const rake = [-20, -12, -4, 4, 12, 20].map((dx, i) => P(`M${X + dx - 4} ${hy - 10} L${X + dx} ${hy - 22 - (i === 2 || i === 3 ? 4 : 0)} L${X + dx + 4} ${hy - 10}Z`, `url(#${id}ch)`, 1.6)).join('');
  const head = `<g transform="rotate(${tilt} ${X} ${hy})">` + both(s => P(`M${x(s, 18)} ${hy + 20} Q${x(s, 20)} ${hy + 32} ${x(s, 8)} ${hy + 34} Q${x(s, 13)} ${hy + 28} ${x(s, 12)} ${hy + 22}Z`, `url(#${id}lg)`, 1.5))
    + rake + F(headD, `url(#${id}ch)`, 2.6) + clip(id + 'chd', headD, soft(`M${X - 30} ${hy + 10} Q${X} ${hy + 30} ${X + 30} ${hy + 10} L${X + 30} ${hy + 30} L${X - 30} ${hy + 30}Z`, '#04081a', .5, id + 'bl'))
    + line(`M${X - 22} ${hy - 6} Q${X} ${hy - 10} ${X + 22} ${hy - 6}`, `url(#${id}gd)`, 1.6, .85) + line(`M${X} ${hy - 4} L${X} ${hy + 14}`, '#0a1438', 1.4, .6)
    + both(s => glow(+x(s, 20), hy + 6, 12, id + 'eg') + E(+x(s, 20), hy + 6, 6, 4.4, '#061418', 1.4) + `<path d="M${x(s, 25)} ${hy + 4} Q${x(s, 20)} ${hy + 1} ${x(s, 15)} ${hy + 6} Q${x(s, 20)} ${hy + 10} ${x(s, 25)} ${hy + 4}Z" fill="${TQ}">${a && !night ? pulse('opacity', [.8, 1, .8], 2.2) : ''}</path>`
      + `<path d="M${x(s, 28)} ${hy - 2} L${x(s, 12)} ${hy + 3}" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`) + `</g>`;
  /* Night: tiefe Schatten, Eclipse: rote Korona hinter dem Körper */
  const corona = ecl ? `<g>${glow(X, 190, 120, id + 'cor')}${a ? pulse('opacity', [.35, .6, .35], 1.8) : ''}</g>` : '';
  const dim = night ? `<rect x="0" y="0" width="250" height="290" fill="#1a0a2a" opacity="0"/>` : '';
  const breathe = a ? bob(['0 0', '0 -1.5', '0 0'], 3.2) : '';
  const sunG = `<g>${sun}${a && !night ? bob(['0 0', '0 -2.5', '0 0'], 3.2, .3) : ''}</g>`;
  /* Eclipse: Flügel (Form aus v2, Farben von Entwurf 1: Indigo-Membran, rote Adern); entfalten sich beim Eintritt einmal weich (SMIL, 1,6 s) */
  const ewing = s => { const r0 = [+x(s, 22), 176], t = (s < 0 ? 180 + 58 : -58) * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t), px = -uy, py = ux, L = 128;
    const p = (u, v) => `${n(r0[0] + ux * u + px * v * s)} ${n(r0[1] + uy * u + py * v * s)}`;
    const dd = `M${p(0, 0)} Q${p(L * .3, -20)} ${p(L * .78, -26)} Q${p(L * 1.02, -18)} ${p(L, 0)} Q${p(L * .8, 16)} ${p(L * .45, 22)} Q${p(L * .18, 18)} ${p(0, 6)}Z`;
    const veins = `M${p(4, 0)} Q${p(L * .5, -8)} ${p(L * .96, -10)} M${p(L * .3, -4)} Q${p(L * .55, 6)} ${p(L * .7, 16)} M${p(L * .55, -6)} Q${p(L * .75, -16)} ${p(L * .86, -22)} M${p(L * .2, 2)} L${p(L * .3, 18)}`;
    const unfold = a ? `<animateTransform attributeName="transform" type="rotate" values="${s * 50} ${r0[0]} ${r0[1]};0 ${r0[0]} ${r0[1]}" dur="1.6s" fill="freeze" calcMode="spline" keySplines=".3 0 .3 1"/>` : '';
    return `<g>${unfold}<g opacity="${a ? 0 : 1}">${a ? `<animate attributeName="opacity" values="0;1" dur="1.2s" fill="freeze"/>` : ''}<g>${P(dd, `url(#${id}wg)`, 2.4, ' fill-opacity=".88"')}${clip(id + 'cw' + s, dd, soft(`M${p(0, 10)} L${p(L, 10)} L${p(L, 30)} L${p(0, 30)}Z`, '#05051a', .45, id + 'bl'))}`
      + `<path d="${veins}" stroke="#d8321e" stroke-width="1.4" fill="none" opacity=".8"/><path d="${dd}" fill="none" stroke="#ff4a1a" stroke-width="1.2" opacity=".55"/>`
      + (a ? sway([0, s * 3, 0], 2.4, r0[0], r0[1], 1.6) : '') + `</g></g></g>`; };
  const wings = ecl ? both(ewing) : '';
  return bsvg(250, 290, d + corona + (night ? sunG : '') + shadow(X, 281, 96, 8) + wings + hind + `<g>${mid}${ely}${dialSvg}${fore}${pron}${head}${breathe}</g>` + (night ? '' : sunG) + dim + anc('sun', sx, sy));
};
BA5_BOSS.khepri = 'khepri';
})();

/* ===== Archimedes Gearheart (Zitadelle): Grundlage = altes Modell, überarbeitet (matter Messing mit Ruß/Öl, schwererer Thron, Ofenrost, finsterer Gnom) ===== */
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, shade, line, shadow, glow, geye, teeth, spike, svg, uid} = EBA;
const {lgU, sm, strands, clip, blurF, soft, F, sway, bob, pulse, rnd} = BA5H;
let hl = EBA.hl; const hl0 = hl; hl = (d, op = .28, w = 1.1) => hl0(d, op * .5, w);   // weniger Glanz (Nutzer: matt)
const BR = ['#e6c47e', '#b88a3c', '#7a5022', '#38220e'], CU = ['#e09a6a', '#b05e32', '#6e341a', '#341408'], AG = ['#dce0e8', '#9aa0ac', '#5a606e', '#2a2e38'];
const U = (id, k) => `url(#${id}${k})`;
/* gemeinsame Verläufe: b Messing quer, bv Messing senkrecht, c Kupfer, s Silber, k Eisen dunkel, w Holz, st Dampf */
const cdefs = id => lg(id + 'b', BR[0], BR[1], false, BR[3]) + lg(id + 'bv', BR[0], BR[2]) + lg(id + 'c', CU[0], CU[1], false, CU[3]) + lg(id + 's', AG[0], AG[1], false, AG[3])
  + lg(id + 'k', '#5a5e6a', '#1e2028') + lg(id + 'w', '#8a5232', '#5a2e18', false, '#2e140a') + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8);
const gearD = (r, k, th) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, p = (rr, aa) => `${n(Math.cos(aa) * rr)} ${n(Math.sin(aa) * rr)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const spinA = (dur, dir = 1) => `<animateTransform attributeName="transform" type="rotate" from="0" to="${dir * 360}" dur="${dur}s" repeatCount="indefinite"/>`;
/* Zahnrad: o.spin Sekunden pro Umdrehung (nur mit anim), o.hole Lochfarbe, o.th Zahnhöhe */
const gear = (x, y, r, k, fill, o = {}) => { const th = o.th || Math.max(2.2, r * .2), sw = o.sw ?? 1.6;
  return `<g transform="translate(${n(x)} ${n(y)})"><g>${P(gearD(r, k, th), fill, sw)}${o.hole === 0 ? '' : C(0, 0, r * .45, o.hole || '#2a1a10', sw * .8)}${C(0, 0, r * .22, o.hub || BR[0], sw * .7)}`
    + `${o.nohl ? '' : hl(`M${n(-r * .7)} ${n(-r * .3)} Q${n(-r * .6)} ${n(-r * .75)} ${n(-r * .2)} ${n(-r * .82)}`, .3, 1)}${o.spin ? spinA(o.spin, o.dir || 1) : ''}</g></g>`; };
const rivets = (pts, col = BR[0], r = 1.8) => pts.map(([x, y]) => C(x, y, r, col, 1)).join('');
const puff = (x, y, r, id, op = .85, col) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, col || `url(#${id}st)`, 1.6, ` opacity="${op}"`)).join('');
/* aufsteigende Dampfwolke (SMIL) */
const risePuff = (x, y, r, id, dur, delay = 0, col) => `<g opacity="0">${puff(x, y, r, id, .9, col)}<animateTransform attributeName="transform" type="translate" values="0 0;-6 -26" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
const sparks = (x, y, s = 1, c = '#ffd84a') => `<g stroke="${c}" stroke-width="${n(1.6 * s)}" stroke-linecap="round">${[[-9, -6], [-4, -11], [5, -10], [10, -3], [-10, 3], [7, 6]].map(([a, b]) => `<path d="M${n(x + a * .35 * s)} ${n(y + b * .35 * s)} L${n(x + a * s)} ${n(y + b * s)}"/>`).join('')}</g>` + C(x, y, 2.6 * s, '#fff6c0', 0);
/* Gewindestange: Stahl mit dunklen Gewinderillen */
const rod = (d, w) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#a8aeb8" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
  + `<path d="${d}" stroke="#4a4e5a" stroke-width="${w}" fill="none" stroke-dasharray="1.3 2.9" opacity=".85"/><path d="${d}" stroke="#fff" stroke-width="${n(w * .18)}" fill="none" opacity=".35" transform="translate(${n(-w * .22)} 0)"/>`;
const ani = st => st.anim !== 0;
const GH_SOCK = [[30, 178], [24, 222], [226, 92], [228, 156]];   // Sockel der 4 Arme (Saw, Cannon, Grabber, Repair)
BA5_ART.gearheart = (st = {}) => { const ph = st.phase || 1, id = uid('gh', st), a = ani(st), dome = st.dome ?? 90, build = st.build || [];
  const d = defs(blurF(id + 'gb', 4) + glowG(id + 'fur', '#ff6a1a', .9) + lg(id + 'fg', '#ffd070', '#c83a0a') + cdefs(id) + lg(id + 'cg', '#5a7ac0', '#26407a', false, '#121e44') + lg(id + 'sh', '#fff6e0', '#e2cfa4') + lg(id + 'ap', '#a8703e', '#6a4020', false, '#3e2410') + rg(id + 'sk', '#e6c6a6', '#a8705a', .4, .35, .85) + lg(id + 'hr', '#ffffff', '#c8ccd6') + rg(id + 'ns', '#c87a6c', '#6e3434', .35, .3, .85) + rg(id + 'gl', '#5a7a8a', '#141e28', .35, .3, .85) + lg(id + 'vl', '#8a4a8e', '#341238')
    + rg(id + 'dm', '#c8fff4', '#4ac8d8', .35, .3, .9) + glowG(id + 'mg', '#6ae0ff', .9) + rg(id + 'ml', '#e8fbff', '#2a9ac8', .4, .35, .8)
    + rg(id + 'rc', '#fff6b0', '#ff5a1a', .45, .45, .7) + glowG(id + 'rg', '#ff5a1a', .9) + glowG(id + 'al', '#ff2a1a', .9) + glowG(id + 'bg', '#ffc84a', .7) + rg(id + 'sm', '#5a5258', '#1e1a1e', .4, .35, .8));
  const B = U(id, 'b'), K = U(id, 'k');
  const soot = (dd, op = .45) => `<path d="${dd}" fill="#120a04" opacity="${op}" filter="url(#${id}gb)"/>`;
  const drip = (x, y, l) => `<path d="M${x - 1.6} ${y} Q${x - 1.8} ${y + l * .7} ${x} ${y + l} Q${x + 1.8} ${y + l * .7} ${x + 1.6} ${y}Z" fill="#1a120a" opacity=".7"/>`;
  const smokeCol = ph === 3 ? U(id, 'sm') : null;
  const chimney = (x, y, w, h) => P(`M${x} ${y} L${x + w} ${y} L${x + w - 2} ${y + h} L${x + 2} ${y + h}Z`, K, 2.2) + P(`M${x - 4} ${y - 6} L${x + w + 4} ${y - 6} L${x + w + 4} ${y + 2} L${x - 4} ${y + 2}Z`, B, 1.8)
    + (a ? risePuff(x + w / 2, y - 12, 7, id, 2.4, 0, smokeCol) + risePuff(x + w / 2, y - 12, 6, id, 2.4, 1.2, smokeCol) : puff(x + w / 2, y - 14, 7, id, .85, smokeCol));
  const boiler = (x, y, w, h) => P(`M${x} ${y + 8} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + 8} L${x + w} ${y + h} L${x} ${y + h}Z`, U(id, 'c'), 2.2) + line(`M${x} ${y + 20} H${x + w} M${x} ${y + h - 12} H${x + w}`, CU[3], 1.6)
    + rivets([[x + 4, y + 24], [x + w - 4, y + 24]], CU[0], 1.4) + hl(`M${x + 4} ${y + 10} L${x + 4} ${y + h - 16}`, .3);
  const cleats = [28, 52, 76, 100, 124, 148, 172, 196, 220].map(x => P(`M${x - 5} 266 L${x} 272 L${x + 5} 266Z`, K, 1.4)).join('');
  const treads = cleats + P('M20 232 Q10 250 28 266 L224 266 Q242 250 232 232Z', K, 2.6) + [40, 72, 104, 136, 168, 200].map(x => C(x, 250, 11, B, 1.8) + C(x, 250, 4, BR[3], 1)).join('')
    + `<path d="M24 234 L228 234" stroke="#8a8e9a" stroke-width="3" stroke-dasharray="5 4"/>` + P('M28 210 L224 210 L232 236 L20 236Z', B, 2.4) + rivets([[40, 222], [80, 222], [160, 222], [200, 222]], BR[0], 1.8)
    /* Feuerrost vorne im Fahrwerk */
    + `<g>${glow(122, 223, 30, id + 'fur')}${a ? pulse('opacity', [.65, 1, .65], 1.4) : ''}</g>` + P('M100 214 L144 214 L142 232 L102 232Z', '#1a0e06', 2) + P('M104 218 L140 218 L138 229 L106 229Z', U(id, 'fg'), 0)
    + [108, 116, 124, 132].map(x => line(`M${x} 216 L${x} 231`, '#2a1608', 3)).join('') + line('M100 214 L144 214', BR[2], 1.6)
    + soot('M20 236 Q120 246 232 236 L232 268 L20 268Z', .35);
  /* Rückenlehne = „Brust“ des Throns mit großem Zahnrad (P3: Klappe offen, Reaktor) */
  const back = P('M130 56 Q178 42 226 58 L228 212 L128 212Z', B, 2.8) + shade('M210 54 Q222 56 226 58 L228 212 L214 212Z', BR[3], .5) + hl('M136 62 L134 200', .2)
    + rivets([[138, 66], [218, 66], [138, 200], [220, 200]], BR[0], 2)
    + soot('M128 150 Q180 170 228 150 L228 212 L128 212Z', .5) + soot('M150 52 Q170 40 196 50 L196 70 L150 70Z', .35) + drip(146, 92, 12) + drip(210, 100, 16) + drip(160, 140, 9);
  const emblem = ph === 3
    ? glow(180, 124, 52, id + 'rg') + C(180, 124, 30, '#2a0a06', 2.4) + `<circle cx="180" cy="124" r="22" fill="url(#${id}rc)" stroke="${OL}" stroke-width="2">${a ? '<animate attributeName="r" values="20;24;20" dur=".7s" repeatCount="indefinite"/>' : ''}</circle>`
      + line('M180 98 L180 150 M154 124 L206 124 M162 106 L198 142 M198 106 L162 142', '#7a2a0a', 2.2, .7)
      + P('M210 92 L238 80 L240 168 L210 156Z', B, 2.2) + gear(226, 124, 12, 10, U(id, 'c'), {th:3, nohl:1})   // aufgeklappte Tür
    : gear(180, 124, 26, 14, U(id, 'c'), {th:5, spin:a ? 9 : 0}) + gear(150, 172, 11, 9, B, {th:3, spin:a ? 4 : 0, dir:-1});
  const sockets = GH_SOCK.map(([x, y], i) => { const b = build.includes(i);
    return C(x, y, 10, B, 2) + C(x, y, 5.6, '#1a1208', 1.2) + (b ? gear(x, y, 8, 8, '#ffd060', {th:2.6, spin:a ? 2 : 0, hole:'#3a2a10'}) + (a ? risePuff(x, y - 8, 5, id, 2, 0) : '') : rod(`M${x} ${y} L${x + (x < 120 ? -12 : 12)} ${y + 2}`, 6)); }).join('');
  /* Sitz, Armlehne mit Hebeln */
  const seat = P('M62 162 L152 162 L158 188 L56 188Z', U(id, 'vl'), 2.2) + P('M58 186 L196 186 L200 212 L54 212Z', B, 2.4) + gear(92, 199, 7, 8, U(id, 'c'), {th:2.2, nohl:1}) + rivets([[70, 199], [116, 199], [140, 199], [184, 199]], BR[0], 1.6);
  const armrest = P('M40 124 L94 118 L98 160 L44 168Z', B, 2.4) + P('M48 130 L88 126 L90 140 L50 144Z', K, 1.4) + C(58, 150, 6, '#f4ecd8', 1.4) + line('M58 150 L61 146', '#c8201a', 1.4)
    + pv('lever', 66, 128, line('M66 128 L60 108', OL, 4) + line('M66 128 L60 108', '#9a9ea8', 2.4) + C(60, 106, 4.4, '#d83a2a', 1.4)) + pv('lever2', 80, 126, line('M80 126 L82 110', OL, 4) + line('M80 126 L82 110', '#9a9ea8', 2.4) + C(82, 108, 4, '#3a8ad8', 1.4));
  /* Archimedes: kleiner, verrückter Gnom-Erfinder (große Nase, riesige Spitzohren, wilder Haarschopf + Bart, Schweißer-Lupenbrille, Grinsen, schiefe Krone, Werkzeuggürtel, Ölflecken) */
  const HR = U(id, 'hr'), SK = U(id, 'sk'), oil = (x, y, rx, ry) => E(x, y, rx, ry, '#1e1812', 0, ' opacity=".55"');
  const lgs = limb('M118 170 L102 174 L100 192', 6, '#5a4a3e') + limb('M128 172 L116 178 L116 194', 5.4, '#44382e')
    + P('M106 190 L106 200 Q92 205 82 201 Q75 197 79 192 Q83 197 89 195 Q96 191 106 190Z', '#5a2e18', 1.6) + C(80, 191, 2.4, BR[1], 1)   // Ringelschuh
    + P('M121 192 L121 200 Q110 204 102 200 Q98 196 101 193 Q106 196 112 194Z', '#4a2412', 1.4);
  const torso = P('M100 128 Q121 118 142 128 L148 176 L96 177Z', U(id, 'cg'), 2.2) + P('M112 124 Q121 121 130 124 L121 150Z', U(id, 'sh'), 1.4) + line('M116 126 L121 132 L126 126', OL, 1, .6) + C(121, 138, 1.7, BR[1], 1) + C(121, 146, 1.7, BR[1], 1) + P('M100 130 L112 162 L104 176 L96 177Z', '#1a2c5a', 1.4) + hl('M104 136 Q101 150 101 166', .2)
    + oil(134, 146, 4, 3) + oil(128, 152, 2, 1.6)
    + P('M100 163 L146 160 L150 186 Q124 190 96 186Z', U(id, 'ap'), 1.8) + line('M101 182 Q124 186 148 182', '#f0d8a8', 1, .55) + P('M114 170 L132 169 L132 179 L114 180Z', '#7a4a24', 1.2) + hl('M102 168 L100 182', .22)
    + P('M97 158 L147 155 L148 164 L97 167Z', '#4a2a14', 1.6) + P('M110 156 L120 156 L120 166 L110 166Z', B, 1.4) + C(115, 161, 1.6, '#4a2a14', 0)
    + P('M128 158 L124 140 L127 139 L132 157Z', '#c8201a', 1.2) + line('M125 140 L122 132', '#b8bec8', 1.8)                     // Schraubenzieher
    + limb('M139 158 L141 136', 3.4, AG[1]) + P('M136 134 Q141 126 146 134 L144 137 L141 133 L138 137Z', AG[1], 1.3)               // Schraubenschlüssel
    + P('M144 160 L150 150 L153 152 L148 162Z', BR[1], 1.2);                                                                     // Ölkännchen-Tülle
  const fArm = limb('M106 134 Q92 142 84 122', 5.6, U(id, 'sh')) + line('M88 128 L84 124', OL, 1, .5) + C(83, 116, 5, SK, 1.6) + line('M80 114 L86 114 M80 118 L86 118', OL, .9, .6) + oil(84, 118, 2, 1.4);
  const laugh = ph === 3;
  const tilt = laugh ? (a ? '<animateTransform attributeName="transform" type="rotate" values="12 120 104;20 120 104;12 120 104" dur=".45s" repeatCount="indefinite"/>' : '') : '';
  const face = `<g${laugh && !a ? ' transform="rotate(16 120 104)"' : ''}>${tilt}`
    + P('M106 70 L96 54 L110 58 L106 40 L120 52 L122 34 L132 50 L144 38 L142 56 L158 50 L148 66 L164 70 L150 80 L162 92 L146 94 L152 108 L136 100Z', HR, 1.8)   // wilder Schopf
    + line('M118 46 L124 56 M140 48 L136 60 M152 72 L142 74', '#9aa0ac', 1.2, .8)
    + P('M105 77 Q94 66 82 48 Q97 55 108 67Z', SK, 1.8) + shade('M104 74 Q96 66 88 55 Q99 62 106 69Z', '#7a4a3a', .55)                 // fernes Ohr
    + P('M102 82 Q102 66 118 64 Q136 64 138 82 Q138 98 124 104 Q106 106 102 94Z', SK, 2.2)
    + P('M134 80 Q152 70 172 48 Q168 74 154 90 Q146 97 134 95Z', SK, 2) + shade('M138 84 Q152 76 164 60 Q158 78 148 88Z', '#7a4a3a', .6) // riesiges Spitzohr
    + C(152, 92, 2, BR[1], 1)                                                                                                     // Ohrring
    + P('M101 92 Q96 104 103 114 Q99 123 108 128 Q110 139 120 136 Q129 141 133 130 Q143 128 141 116 Q147 106 139 96 Q128 104 118 104 Q108 104 101 92Z', HR, 1.8)   // Bart
    + line('M108 112 Q110 120 114 126 M122 110 Q124 120 124 130 M134 106 Q136 114 134 122', '#9aa0ac', 1.1, .8)
    + '<g transform="translate(0 5)">' + (laugh ? P('M101 93 Q114 126 137 95 Q122 101 101 93Z', '#4a0e0a', 1.5) + P('M103 94 Q118 100 135 96 L133 100 Q118 103 105 98Z', '#fff8e8', .8) + P('M110 110 Q118 104 126 110 Q118 116 110 110Z', '#d8484a', 0)
             : P('M100 95 Q114 112 141 89 Q128 99 100 95Z', '#2a0606', 1.6) + `<path d="M103 96 L106 101 L109 97 L112 102 L115 98 L118 102 L121 97 L124 100 L127 95 L130 98 L133 93 L136 95 L139 91" fill="#e8dcc0" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>` + line('M141 89 Q144 86 144 83', OL, 1.4, .8))
    + (laugh ? line('M110 97 L110 101 M116 98 L116 102 M122 98 L122 102 M128 97 L128 101', OL, .8, .7) : '') + '</g>'
    + E(137, 90, 4, 2.6, '#8a4a5a', 0, ' opacity=".35"') + E(99, 89, 3.4, 2.2, '#8a4a5a', 0, ' opacity=".3"') + E(128, 87, 6, 2.2, '#4a2a3a', 0, ' opacity=".35"') + oil(136, 96, 3, 2.2) + oil(114, 69, 2.4, 1.6)
    + P('M103 73 Q120 68 139 75 L139 82 Q120 76 103 80Z', '#5a3a1e', 1.4)                                                         // Brillenband
    + line('M117 79 L120 79', OL, 3) + C(128, 79, 9, B, 2) + C(128, 79, 6, U(id, 'gl'), 1.2) + hl('M125 75 Q127 74 130 75', .55, 1.1)
    + glow(108, 78, 18, id + 'mg') + C(108, 78, 10.5, B, 2) + `<circle cx="108" cy="78" r="7.4" fill="url(#${id}ml)" stroke="${OL}" stroke-width="1.2">${a ? '<animate attributeName="opacity" values="1;.65;1" dur="1.6s" repeatCount="indefinite"/>' : ''}</circle>`
    + C(106, 78, 2.6, OL, 0) + C(105, 77, .9, '#fff', 0) + rivets([[100, 72], [116, 72], [100, 84]], BR[0], 1)
    + line('M100 70 L92 62', OL, 3) + line('M100 70 L92 62', BR[1], 1.6) + C(90, 60, 4, B, 1.4) + C(90, 60, 2.4, '#bff4ff', .8)   // Klapp-Lupe
    + P('M96 64 Q106 62 118 72 Q108 70 99 70Z', HR, 1.4) + P('M120 72 Q132 60 145 62 Q134 66 125 74Z', HR, 1.4)                   // wilde Brauen
    + P('M118 93 Q110 90 104 95 Q99 100 95 96 Q99 104 108 101 Q114 99 118 97 Q122 99 128 101 Q137 104 141 96 Q137 100 132 95 Q126 90 118 93Z', HR, 1.6)   // Schnurrbart
    + line('M108 96 Q104 98 100 98 M128 96 Q132 98 136 98', '#9aa0ac', 1, .8)
    + E(118, 87, 7.4, 6.6, U(id, 'ns'), 2) + hl('M113 84 Q115 82 118 82', .45, 1.1) + C(115.6, 91, 1.3, '#a8403a', 0) + C(120.4, 91, 1.3, '#a8403a', 0)   // Knollennase mittig zwischen den Glaesern
    + `<g transform="rotate(16 124 52)">${P('M109 58 L139 58 L137 48 L111 48Z', B, 1.8)}${[113, 120, 127, 134].map(x => P(`M${x - 3} 49 L${x - 2} 41 L${x + 2} 41 L${x + 3} 49Z`, B, 1.3)).join('')}`
    + `${gear(124, 41, 5, 8, '#ffd060', {th:2, nohl:1})}${C(124, 53, 2, '#3ad8e8', 1)}${C(114, 53, 1.4, '#e8304a', .8)}${C(134, 53, 1.4, '#e8304a', .8)}</g>`
    + '</g>';
  const domeSvg = ph === 2 ? (() => { const cr = Math.round((1 - dome / 90) * 6);
    const cracks = ['M60 120 L76 104 L72 92', 'M190 40 L178 60 L188 72', 'M44 170 L60 160 L56 146', 'M120 22 L128 44 L118 56', 'M216 120 L200 130 L204 146', 'M90 50 L100 66']
      .slice(0, cr).map(c => line(c, '#e8fffc', 1.8, .9)).join('');
    return `<path d="M28 210 Q20 34 128 18 Q236 34 230 210Z" fill="url(#${id}dm)" opacity=".28" stroke="${OL}" stroke-width="2.4"/>` + `<path d="M28 210 Q20 34 128 18 Q236 34 230 210" stroke="#bafff6" stroke-width="1.6" fill="none" opacity=".7"/>`
      + hl('M44 160 Q40 70 100 36', .35, 2) + hl('M56 150 Q54 96 84 62', .2, 1.2) + cracks + P('M24 206 L234 206 L236 214 L22 214Z', B, 1.8); })() : '';
  const alarm = ph === 3 ? [[132, 50], [222, 50]].map(([x, y]) => `<g>${glow(x, y - 6, 16, id + 'al')}${P(`M${x - 7} ${y} L${x - 5} ${y - 12} Q${x} ${y - 16} ${x + 5} ${y - 12} L${x + 7} ${y}Z`, '#ff3a2a', 1.6)}${a ? '<animate attributeName="opacity" values="1;.25;1" dur=".6s" repeatCount="indefinite"/>' : ''}</g>`).join('')
    + [[6, 270], [118, 272], [238, 268]].map(([x, y], i) => P(`M${x} ${y} l9 -6 l6 7 l-6 4Z`, '#c8fff4', 1.2, ' opacity=".7"')).join('') : '';
  const redGlow = ph === 3 ? `<g>${glow(128, 140, 140, id + 'al')}${a ? '<animate attributeName="opacity" values=".55;.15;.55" dur=".7s" repeatCount="indefinite"/>' : ''}</g>` : '';
  const body = chimney(156, 10, 14, 34) + chimney(198, 20, 14, 30) + boiler(146, 38, 30, 52) + boiler(186, 46, 32, 46) + back + emblem
    + treads + seat + pv('gnome', 120, 176, lgs + torso + pv('head', 120, 104, face + anc('mouth', 118, 100)) + pv('arm', 106, 134, fArm + anc('hand', 83, 116))) + armrest + sockets + (domeSvg ? pv('dome', 128, 210, domeSvg) : '') + alarm + GH_SOCK.map(([x, y], i) => anc('arm' + i, x, y)).join('') + anc('core', 180, 124);
  return svg(252, 274, d + `<g opacity=".55">${redGlow}</g>` + shadow(126, 266, 112, 8) + body);
};
/* Arme: eigener Fahrsockel (gleiche Ketten wie der Thron), Schlauch nach hinten zum Thron */
BA5_ART.gearArm = (st = {}) => { const kind = st.kind || 'saw', id = uid('ga' + kind, st), a = ani(st), mk2 = st.mk2, weld = st.weld, dmg = st.dmg;
  const segC = {saw:['#e0584a', '#8a1a14'], cannon:['#5a5e6a', '#1e2028'], grabber:['#ffd040', '#a87a10'], repair:['#5ab86a', '#1e6a32']}[kind];
  const d = defs(cdefs(id) + lg(id + 'g', lt(segC[0], .2), segC[0], false, segC[1]) + glowG(id + 'bl', '#4ac8ff', .9) + glowG(id + 'wd', '#ff8a2a', .9) + glowG(id + 'mz', '#ffb04a', .7));
  const B = U(id, 'b'), G = U(id, 'g');
  const base = P('M16 172 Q8 184 20 196 L100 196 Q112 184 104 172Z', U(id, 'k'), 2.2) + [30, 50, 70, 90].map(x => C(x, 184, 7, B, 1.4) + C(x, 184, 2.4, BR[3], 0)).join('')
    + rod('M86 164 Q100 162 110 154', 5) + P('M36 150 L84 150 L90 174 L30 174Z', B, 2.2) + rivets([[40, 160], [80, 160]], mk2 ? '#ffe060' : BR[0], mk2 ? 2.4 : 1.7)
    + (weld ? line('M30 174 L90 174 M36 150 L84 150', '#ffb04a', 2.6) + glow(60, 150, 12, id + 'wd') : '');
  const stripe = kind === 'grabber' ? (dd, w) => `<path d="${dd}" stroke="#1a1a1a" stroke-width="${w}" fill="none" stroke-dasharray="5 5"/>` : () => '';
  const lower = limb('M60 154 L84 98', 13, G) + stripe('M60 154 L84 98', 13) + line('M66 150 L86 104', '#d8dce4', 2.4, .7);
  const upper = limb('M84 98 L48 62', 11, G) + stripe('M84 98 L48 62', 11);
  const glowLo = mk2 ? line('M64 148 L82 104', '#7ae0ff', 2.6) + glow(72, 124, 18, id + 'bl') : '', glowUp = mk2 ? line('M78 92 L52 66', '#7ae0ff', 2.6) : '';
  const joints = C(84, 98, 9, B, 2) + C(84, 98, 3.4, BR[3], 0) + C(48, 62, 7, B, 1.8) + rivets(mk2 ? [[84, 90], [92, 98], [84, 106], [76, 98]] : [], '#ffe060', 1.6)
    + (weld ? glow(84, 98, 16, id + 'wd') + `<circle cx="84" cy="98" r="10" fill="none" stroke="#ffb04a" stroke-width="2"/>` : '');
  let tool = '';
  if(kind === 'saw') tool = P('M52 28 Q74 34 70 60 L62 58 Q64 40 50 36Z', G, 1.8) + pv('blade', 34, 46, gear(34, 46, 23, 20, U(id, 's'), {th:4.4, hole:'#c83a2a', spin:a ? .6 : 0, dir:-1}));
  if(kind === 'cannon') tool = `<g transform="translate(48 62) rotate(-140)">${P('M-2 -10 L50 -12 L50 12 L-2 10Z', U(id, 'k'), 2.2)}${P('M42 -14 L54 -14 L54 14 L42 14Z', B, 1.8)}${P('M14 -11 L22 -11 L22 11 L14 11Z', B, 1.6)}${E(54, 0, 4, 10, '#0a0a0a', 1.6)}${hl('M4 -6 L40 -8', .3)}</g>`
    + (a ? risePuff(10, 28, 6, id, 2.4, 0, '#8a8a90') : puff(8, 26, 5, id, .7, '#8a8a90'));
  if(kind === 'grabber') tool = P('M36 50 L54 46 L58 66 L40 70Z', U(id, 'k'), 2) + pv('jawU', 38, 56, P('M38 52 Q18 40 10 52 Q16 50 22 54 Q26 58 36 60Z', U(id, 's'), 1.8)) + pv('jawL', 38, 60, P('M38 64 Q20 74 14 66 Q20 66 24 62 Q28 60 36 58Z', U(id, 's'), 1.8))
    + pv('jawT', 42, 50, P('M44 48 Q36 28 22 30 Q28 34 30 40 Q34 46 42 52Z', U(id, 's'), 1.8));
  if(kind === 'repair') tool = P('M30 54 L50 50 L54 66 L34 70Z', U(id, 'k'), 1.8) + P('M32 58 L10 70 L14 74 L34 64Z', U(id, 's'), 1.6) + glow(9, 74, 12, id + 'bl')
    + `<path d="M12 72 L2 80 L8 76 L0 84" stroke="#bff4ff" stroke-width="2.2" fill="none" stroke-linecap="round">${a ? '<animate attributeName="opacity" values="1;.4;1" dur=".25s" repeatCount="indefinite"/>' : ''}</path>`
    + line('M46 70 L44 86', '#6a6e78', 1.4) + P('M36 86 L52 86 L54 100 L34 100Z', U(id, 'c'), 1.6) + P('M52 88 L62 82 L63 85 L54 92Z', U(id, 'c'), 1.2);
  const fx = dmg ? sparks(86, 96, 1) + sparks(50, 60, .7) : '';
  const mkp = mk2 ? P('M44 162 L76 162 L76 170 L44 170Z', '#1a2a3a', 1.2) + line('M48 166 L72 166', '#7ae0ff', 2.4) : '';
  /* Gelenkkette als Teile (eliteatk): arm (Schulter 60,154) > fore (Ellbogen 84,98) > tool (Handgelenk 48,62) */
  return svg(99, 163, d + shadow(60, 198, 50, 5) + base + mkp + pv('arm', 60, 154, lower + glowLo + pv('fore', 84, 98, upper + glowUp + joints + pv('tool', 48, 62, tool + anc('tip', ...({saw:[34, 46], cannon:[6.6, 27.3], grabber:[14, 58], repair:[2, 80]}[kind]))))) + fx + anc('arm', 110, 154), '0 0 124 204');
};
BA5_ART.reactorcore = (st = {}) => { const id = uid('rc', st), ice = st.ice || 0, a = ani(st), slow = 0.7 + ice * .35;
  const d = defs(cdefs(id) + rg(id + 'cr', ice >= 3 ? '#fff6d8' : '#fff6b0', ice >= 3 ? '#e07a4a' : '#ff5a1a', .45, .45, .7) + glowG(id + 'g', ice >= 3 ? '#ff9a6a' : '#ff4a1a', .9) + lg(id + 'i', '#ffffff', '#8ad8ff'));
  const base = P('M16 150 Q8 162 20 174 L100 174 Q112 162 104 150Z', U(id, 'k'), 2.2) + [30, 50, 70, 90].map(x => C(x, 162, 7, U(id, 'b'), 1.4)).join('')
    + P('M30 128 L90 128 L96 152 L24 152Z', U(id, 'b'), 2.2) + `<path d="M32 136 L88 136" stroke="#1a1a1a" stroke-width="6" stroke-dasharray="6 6"/><path d="M32 136 L88 136" stroke="#ffd040" stroke-width="6" stroke-dasharray="6 6" stroke-dashoffset="6"/>`;
  const core = `<g>${glow(60, 78, 58, id + 'g')}${a ? `<animate attributeName="opacity" values="1;.45;1" dur="${slow}s" repeatCount="indefinite"/>` : ''}</g>`
    + `<circle cx="60" cy="78" r="30" fill="url(#${id}cr)" stroke="${OL}" stroke-width="2.4">${a ? `<animate attributeName="r" values="28;31;28" dur="${slow}s" repeatCount="indefinite"/>` : ''}</circle>`;
  const cage = `<ellipse cx="60" cy="78" rx="36" ry="12" fill="none" stroke="${OL}" stroke-width="5"/><ellipse cx="60" cy="78" rx="36" ry="12" fill="none" stroke="${BR[1]}" stroke-width="2.6"/>`
    + [24, 42, 60, 78, 96].map(x => line(`M${x} 38 L${x} 128`, OL, 5) + line(`M${x} 38 L${x} 128`, BR[1], 2.6)).join('')
    + P('M18 30 L102 30 L98 42 L22 42Z', U(id, 'b'), 2) + P('M22 116 L98 116 L102 128 L18 128Z', U(id, 'b'), 2) + rivets([[28, 36], [92, 36], [28, 122], [92, 122]], BR[0], 1.6)
    + line('M60 30 L60 14', OL, 5) + line('M60 30 L60 14', '#8a8e9a', 3) + C(60, 12, 4, '#ff3a2a', 1.4);
  const frost = ice ? [[30, 56, 210], [86, 60, -30], [40, 104, 150], [82, 100, 20]].slice(0, ice).map(([x, y, r]) => spike(x, y, r, 20, 10, U(id, 'i')) + spike(x, y, r + 40, 14, 8, U(id, 'i')) + spike(x, y, r - 40, 13, 8, U(id, 'i'))).join('')
    + C(60, 78, 32, 'none', 0) + `<circle cx="60" cy="78" r="${30 + ice}" fill="#bfefff" opacity="${.08 * ice}"/>` : '';
  return svg(100, 150, d + shadow(60, 176, 48, 4) + base + core + cage + frost, '0 0 120 180');
};
Object.assign(BA5_BOSS, {gearheart:'gearheart', gearArm:'gearheart', reactorcore:'gearheart'});
})();

/* ---- fest einbauen: neue Bilder ersetzen die alten Einträge (eaApply liest EBA_ART zur Laufzeit), Grundbilder SVG[...] neu ---- */
(() => { const oldBear = EBA_ART.morrganBear, sb = EBA_ART.spiritbear;   // Spirit of the Bear (Elite) baut auf dem ALTEN Bären auf und bleibt unverändert
  if(typeof sb === 'function' && typeof oldBear === 'function') EBA_ART.spiritbear = function(){ const cur = EBA_ART.morrganBear; EBA_ART.morrganBear = oldBear; try { return sb.apply(this, arguments); } finally { EBA_ART.morrganBear = cur; } };
  for(const [name, fn] of Object.entries(BA5_ART)){ EBA_ART[name] = fn; try { if(EBA_KEYS[name]) SVG[EBA_KEYS[name]] = fn(); } catch(x){} }
  try { SVG.b_gearheart = EBA_ART.gearheart({phase:1}); SVG.b_gearcore = EBA_ART.reactorcore(); for(const k of ['saw', 'cannon', 'grabber', 'repair']) SVG['b_arm' + k] = EBA_ART.gearArm({kind:k}); } catch(x){} })();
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
  const ghost = (svgEl) => { const r = svgEl.getBoundingClientRect(), g = svgEl.cloneNode(true); g.removeAttribute('data-ea-sig');
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:40;margin:0;transform-origin:50% 96%`;
    document.body.appendChild(g); return g; };
  /* ---- Morrgan: Formwechsel ---- */
  if(typeof shiftForm === 'function'){ const _sf = shiftForm;
    shiftForm = function(e){ let old = null; try { if(on(e) && !off() && e.el){ const s = e.el.querySelector('.sprite > svg'); if(s && s.getBoundingClientRect().width) old = ghost(s); } } catch(x){}
      BA5_SHIFT = true; let r; try { r = _sf.apply(this, arguments); } finally { BA5_SHIFT = false; }
      if(old) try { const D = 760 / spd(), nu = e.el.querySelector('.sprite > svg');
        old.animate([{transform:'scale(1,1)', opacity:1, filter:'blur(0px) saturate(1)'}, {transform:'scale(.9,.82) translateY(4%)', opacity:.85, filter:'blur(.5px) saturate(1.3) hue-rotate(20deg)', offset:.35}, {transform:'scale(.55,.3) translateY(18%)', opacity:0, filter:'blur(3px) saturate(1.6) hue-rotate(40deg)'}], {duration:D, easing:'ease-in', fill:'forwards'}).finished.then(() => old.remove(), () => old.remove());
        setTimeout(() => old.isConnected && old.remove(), D + 400);
        if(nu){ nu.style.transformOrigin = '50% 96%';
          nu.animate([{transform:'scale(.5,.25)', opacity:0, filter:'blur(3px) brightness(1.4)'}, {transform:'scale(.5,.25)', opacity:0, filter:'blur(3px) brightness(1.4)', offset:.3}, {transform:'scale(1.06,1.08)', opacity:1, filter:'blur(.4px) brightness(1.15)', offset:.78}, {transform:'scale(1,1)', opacity:1, filter:'blur(0px) brightness(1)'}], {duration:D * 1.15, easing:'ease-out', fill:'backwards'}); }
        const L = window.EATK_LIB, b = L && L.box(e); if(b){ L.burst(b.cx, b.bot - 10, {n:16, cols:['#6ac04a', '#a8c84a', '#3a7a2a'], shape:'leaf', spd:60, dir:-90, spread:200, grav:-20, size:6, life:900, drag:1.6}); L.ring(b.cx, b.bot - 6, '#7cf07a', b.w * .5, 120, 3, .25); }
      } catch(x){ try { old.remove(); } catch(y){} }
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
