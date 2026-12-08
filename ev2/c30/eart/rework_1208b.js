/* === 08.12. Gegnerbilder-Rework Teil 2: Granite Titan, Crystal Giant, Steam Dreadnought (+ Eisen-Fassung), Dust Djinn, Brood Worm,
   Sandworm Ravager, Dust Devil (Stil wie die neuen Steingolems/Pebble Golem/Dune Burrower, Regel 17b, Glanz sehr dezent 1b) ===
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208B auf 0 -> altes Bild.
   Elites behalten Teilnamen (pv) und Anker (anc) für eliteatk.js/citadel_p3atk.js, Zustände (plates, light, p/vent) wie bisher.
   Normale Gegner: Gruppen ewf/ewb für enemyfx.js, Maßstab und Fliegen wie bisher. Eingehängt in ev2/c30.py direkt nach rework_1208.js. */
const REWORK_1208B = {granitetitan:1, crystalgiant:1, juggernaut:1, dustdjinn:1, broodworm:1, sandworm:1, dustdevil:1};
(() => {
const B = EBA, {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, shade, line, glow, svg, uid} = B;
/* Glanz sehr dezent (Regel 1b) */
const hl = (d, op = .4, w = 1.2) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const rpoly = (pts, r) => { const k = pts.length; let s = '';
  for(let i = 0; i < k; i++){ const p = pts[i], a = pts[(i + k - 1) % k], b = pts[(i + 1) % k];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), ra = Math.min(r, da * .45), rb = Math.min(r, db * .45);
    s += (i ? ' L' : 'M') + n(p[0] + (a[0] - p[0]) * ra / da) + ' ' + n(p[1] + (a[1] - p[1]) * ra / da) + ` Q${n(p[0])} ${n(p[1])} ${n(p[0] + (b[0] - p[0]) * rb / db)} ${n(p[1] + (b[1] - p[1]) * rb / db)}`; }
  return s + 'Z'; };
const cen = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
/* Fels/Facette: dunkler Sockel, Frontfläche nach oben links versetzt, helle Kanten oben/links. o: sw Kontur, off Versatz */
const rock = (pts, T, r = 6, k = .8, o = {}) => { const [cx, cy] = cen(pts), off = o.off || 1;
  const inner = pts.map(([x, y]) => [cx + (x - cx) * k - 1.6 * off, cy + (y - cy) * k - 2 * off]);
  let e = ''; inner.forEach((p, i) => { const q = inner[(i + 1) % inner.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), t = Math.min(.3, r * .9 / L);
    if(-dx / L < -.35 || dy / L < -.6) e += `M${n(p[0] + dx * t)} ${n(p[1] + dy * t)} L${n(q[0] - dx * t)} ${n(q[1] - dy * t)} `; });
  return P(rpoly(pts, r), T.sd, o.sw || 2.6) + `<path d="${rpoly(inner, r * .8)}" fill="${T.sf}"/>` + (e ? line(e, T.edge, 1.6, T.eo || .7) : '') + (T.x ? T.x(pts, inner, cx, cy) : ''); };
const tones = (id, k, st, o = {}) => { const dkk = o.dk || .5;
  const d = lg(id + k + 'f', lt(st, o.lt ?? .14), mix(st, '#000', .12)) + lg(id + k + 'd', mix(st, '#000', dkk * .6), mix(st, '#000', dkk));
  return [d, {sf:`url(#${id}${k}f)`, sd:`url(#${id}${k}d)`, edge:o.edge || lt(st, .45), eo:o.eo}]; };
const seam = (d, col, hot, w = 2.2) => `<path d="${d}" stroke="${OL}" stroke-width="${n(w + 2.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${col}" stroke-width="${n(w + 4.4)}" fill="none" opacity=".2" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${hot || lt(col, .5)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
/* Leuchtauge (mandelförmig), Lichtpunkt oben links */
const geye = (x, y, rot, col, s = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="6" fill="${col}" opacity=".35"/>`
  + `<path d="M-5.8 .4 Q0 -5 5.8 .4 Q0 3.8 -5.8 .4Z" fill="#0e0c14" stroke="${OL}" stroke-width="1"/><path d="M-4.6 .4 Q0 -3.6 4.6 .4 Q0 2.7 -4.6 .4Z" fill="${col}"/>`
  + `<ellipse cx="-.3" cy="0" rx="2.9" ry="1.5" fill="${lt(col, .6)}"/><circle cx="-1.4" cy="-.6" r=".6" fill="#fff"/></g>`;
/* Gesicht eines Steinriesen: Brauen, Augen, Nase mittig zwischen den Augen (Nasenwurzel auf Augenhöhe), Mund */
const stoneFace = (hx, hy, o) => { const s = o.s || 1, X = v => n(hx + v * s), Y = v => n(hy + v * s);
  return P(`M${X(-19)} ${Y(-2)} L${X(-17)} ${Y(-9)} L${X(-3)} ${Y(-6)} L${X(-2)} ${Y(.5)} Q${X(-10)} ${Y(-2)} ${X(-19)} ${Y(-2)}Z`, o.brow, 1.8)
    + P(`M${X(17)} ${Y(-1)} L${X(15)} ${Y(-8)} L${X(1)} ${Y(-6)} L${X(0)} ${Y(.5)} Q${X(8)} ${Y(-1.6)} ${X(17)} ${Y(-1)}Z`, mix(o.brow, '#000', .12), 1.8)
    + geye(hx - 10 * s, hy + 4 * s, 6, o.eye, s) + geye(hx + 8 * s, hy + 4 * s, -6, o.eye, s)
    + P(`M${X(-1)} ${Y(1)} L${X(2.4)} ${Y(10)} Q${X(-1)} ${Y(12.4)} ${X(-4.4)} ${Y(10)}Z`, o.nose, 1.6)
    + (o.mouth ?? line(`M${X(-8)} ${Y(17)} Q${X(-1)} ${Y(15.2)} ${X(6)} ${Y(17)}`, OL, 2.4)); };

/* =============================== Granite Titan ===============================
   Granitkoloss aus gerundeten Brocken, glühendes Lava-Inneres in Rissen. Stone Plates (st.plates 0–4) = helle, mit Eisenbolzen
   verschraubte Panzerplatten (Brust rechts/links, Schulter hinten/vorn); fehlende Platte zeigt glühende Wunde, 0 = Crumbling (Brocken). */
const titan = (st = {}) => { const id = uid('gt2', st), N = st.plates == null ? 4 : st.plates, LV = '#ff8a2a', LVh = '#ffd27a', st0 = '#8a8a92';
  const [d1, T] = tones(id, 'a', st0, {lt:.16}), [d2, BK] = tones(id, 'b', mix(st0, '#000', .2), {edge:mix(st0, '#fff', .1)}), [d3, PL] = tones(id, 'p', '#c2bcae', {lt:.2, dk:.42, edge:'#f4eee0', eo:.6});
  const d = defs(d1 + d2 + d3 + rg(id + 'lv', '#fff0b0', '#e8501a', .5, .5, .7) + glowG(id + 'lg', LV, .7) + lg(id + 'bo', '#8a8e98', '#3a3e48'));
  const CR = '#3a3a42', crack = dd => line(dd, CR, 1.6, .85);
  const bolt = (x, y) => C(x, y, 2.6, `url(#${id}bo)`, 1.2) + line(`M${n(x - 1.4)} ${n(y)} H${n(x + 1.4)}`, '#1a1a1e', .8, .8);
  /* Platten: [Punkte, Mitte] – Reihenfolge des Abbrechens wie bisher */
  const plates = [
    [[[100, 88], [124, 84], [142, 92], [144, 118], [136, 134], [110, 136], [100, 124]], 122, 110],
    [[[56, 92], [80, 84], [100, 88], [100, 124], [92, 136], [66, 136], [56, 122]], 79, 110],
    [[[124, 56], [146, 42], [170, 50], [178, 70], [170, 92], [140, 94], [128, 80]], 151, 68],
    [[[22, 70], [32, 50], [56, 42], [76, 54], [74, 84], [54, 94], [26, 90]], 48, 68]];
  const jag = (cx, cy, s) => [[-14, -10], [-6, -15], [2, -11], [10, -16], [16, -6], [13, 4], [17, 12], [6, 16], [-2, 12], [-10, 16], [-16, 6], [-13, -2]].map(([x, y]) => [cx + x * s, cy + y * s]);
  const plateSvg = plates.map(([pts, cx, cy], i) => i < N
    ? rock(pts, PL, 9, .82) + bolt(cx - 13, cy - 12) + bolt(cx + 13, cy + 13)
      + line(`M${cx - 15} ${cy - 2} Q${cx} ${cy + 1} ${cx + 15} ${cy - 3} M${cx - 13} ${cy + 9} Q${cx} ${cy + 12} ${cx + 12} ${cy + 8}`, '#6a6456', 1.5, .75)
      + line(`M${cx + 6} ${cy + 15} l4 -4`, '#6a6456', 1.2, .7) + hl(`M${pts[0][0] + 4} ${pts[0][1] - 1} L${pts[1][0]} ${pts[1][1] + 2}`, .5, 1.2)
    : glow(cx, cy, 24, id + 'lg') + P(rpoly(jag(cx, cy, 1.25), 2), '#2e2e34', 2.4) + P(rpoly(jag(cx - .6, cy - .6, 1), 2), `url(#${id}lv)`, 1.2)
      + seam(`M${cx - 9} ${cy - 5} L${cx - 2} ${cy + 2} L${cx + 7} ${cy - 6} M${cx - 2} ${cy + 2} L${cx} ${cy + 9}`, LV, LVh, 1.4)).join('');
  const legs = rock([[58, 166], [74, 160], [94, 166], [98, 208], [54, 208], [56, 186]], BK, 7) + rock([[106, 166], [124, 160], [142, 168], [148, 208], [102, 208], [104, 186]], T, 7)
    + seam('M70 182 L80 188 L76 198', LV, LVh, 1.4) + seam('M128 180 L122 192', LV, LVh, 1.4) + line('M110 196 l14 1 M62 198 l12 0', CR, 1.4, .7);
  const backArm = rock([[146, 64], [166, 60], [180, 74], [178, 100], [154, 102], [148, 84]], BK, 9) + rock([[150, 100], [174, 98], [182, 112], [178, 146], [156, 148], [150, 124]], BK, 7)
    + rock([[144, 146], [160, 138], [182, 140], [190, 156], [186, 176], [166, 182], [148, 176]], BK, 9, .78) + line('M160 150 L162 176 M170 148 L173 176', CR, 1.4, .8)
    + seam('M164 112 L170 122 L166 134', LV, LVh, 1.4);
  const body = rock([[38, 80], [58, 60], [86, 52], [116, 52], [146, 60], [164, 80], [160, 124], [150, 158], [126, 176], [100, 180], [74, 176], [50, 160], [40, 124]], T, 14, .86)
    + [[64, 70], [92, 64], [116, 70], [142, 76], [50, 112], [150, 108], [62, 152], [140, 146], [84, 160], [112, 164], [100, 146], [48, 136]].map(([x, y], i) => C(x, y, i % 3 ? 1.4 : 2, i % 2 ? '#a8a8b0' : '#5a5a62', 0)).join('')
    + seam('M70 140 L82 148 L80 160 M82 148 L94 150 M128 140 L134 152 L146 156', LV, LVh, 1.8) + crack('M88 70 l6 8 l-3 6 M144 126 l6 4') + hl('M46 90 Q42 116 50 146', .35, 1.3);
  const head = rock([[72, 40], [80, 20], [100, 12], [120, 18], [128, 36], [126, 56], [112, 68], [88, 68], [74, 58]], T, 10, .82)
    + stoneFace(100, 38, {brow:'#5a5a62', eye:'#ffb02a', nose:lt(st0, .06), s:1.2, mouth:line('M88 60 L94 58 L100 60 L106 58 L111 60', OL, 2.4)}) + crack('M112 18 l3 7 M80 46 l4 4');
  const frontArm = rock([[18, 70], [40, 62], [52, 76], [48, 108], [24, 112], [16, 92]], T, 9) + rock([[14, 108], [42, 104], [48, 118], [44, 146], [20, 150], [14, 130]], T, 7)
    + rock([[4, 152], [14, 142], [36, 140], [48, 150], [50, 172], [40, 186], [14, 188], [2, 176]], T, 9, .78) + line('M6 160 L16 161 M5 169 L16 170 M6 178 L16 178', CR, 1.5, .85)
    + seam('M30 116 L24 128 L30 138', LV, LVh, 1.4) + hl('M8 158 L10 150', .6, 1.3);
  const crumbs = N ? '' : [[30, 204, 6], [164, 206, 5], [120, 202, 4], [18, 194, 3.4], [82, 206, 3]].map(([x, y, r], i) => rock([[x - r, y + 2], [x - r * .4, y - r], [x + r, y - r * .5], [x + r * .8, y + 2]], i % 2 ? T : BK, 2, .7, {sw:1.6, off:.4})).join('');
  return svg(192, 222, d + B.shadow(98, 210, 84, 7) + pv('back', 150, 72, backArm) + legs + body + pv('head', 100, 58, head) + pv('arm', 44, 76, frontArm) + plateSvg + crumbs);
};

/* =============================== Crystal Giant ===============================
   Riese aus gewachsenen Kristallsäulen, blau mit violetten Drusen. Prisma-Kern in der Brust zeigt Stored Light (0/10/20). */
const spark = (x, y, r, c) => `<path d="M${n(x)} ${n(y - r)} Q${n(x + r * .18)} ${n(y - r * .18)} ${n(x + r)} ${n(y)} Q${n(x + r * .18)} ${n(y + r * .18)} ${n(x)} ${n(y + r)} Q${n(x - r * .18)} ${n(y + r * .18)} ${n(x - r)} ${n(y)} Q${n(x - r * .18)} ${n(y - r * .18)} ${n(x)} ${n(y - r)}Z" fill="${c}" stroke="${OL}" stroke-width=".8"/>`;
const giant = (st = {}) => { const id = uid('cg2', st), L = st.light || 0, k = L >= 20 ? 2 : L >= 10 ? 1 : 0, CB = '#6aaee6', CV = '#9a7ae0';
  const core = ['#9ad8ff', '#e8fbff', '#fff4c0'][k];
  /* Facetten: Fläche + feine Kantenlinien zur Mitte + Lichtkeil */
  const fx = (pts, inner, cx, cy) => line(inner.filter((_, i) => i % 2 === 0).map(p => `M${n(cx)} ${n(cy)} L${n(p[0] + (cx - p[0]) * .12)} ${n(p[1] + (cy - p[1]) * .12)}`).join(' '), '#ffffff', 1, .28)
    + `<path d="M${n(inner[0][0] + 3)} ${n(inner[0][1] + 3)} L${n(cx)} ${n(cy)} L${n(inner[1][0])} ${n(inner[1][1] + 3)}Z" fill="#fff" opacity=".16"/>`;
  const [d1, T] = tones(id, 'a', CB, {lt:.32, dk:.5, edge:'#ffffff', eo:.8}), [d2, BK] = tones(id, 'b', mix(CB, '#1a2a5a', .3), {lt:.2, dk:.5, edge:'#cfe8ff', eo:.6});
  T.x = BK.x = fx;
  const d = defs(d1 + d2 + lg(id + 'cv', '#e0d4ff', CV, false, '#4a2a90') + lg(id + 'cb', '#f2fcff', '#7ac0f0', false, '#2a6ab0')
    + rg(id + 'core', '#ffffff', k === 2 ? '#ffc83a' : k ? '#5ae0ff' : '#4a88c8', .45, .4, .75) + glowG(id + 'kg', k === 2 ? '#fff2a0' : '#8ae8ff', [.35, .7, .9][k]) + glowG(id + 'eg', '#bff4ff', .8));
  /* Kristallsäule: Fuß (0,0), Spitze nach oben, rechte Hälfte dunkler */
  const col = (x, y, a, h, w, f = `url(#${id}cb)`, dkc = '#1a3a6a') => `<g transform="translate(${x} ${y}) rotate(${a})">${P(`M${-w} 0 L${-w} ${n(-h * .7)} L0 ${-h} L${w} ${n(-h * .7)} L${w} 0Z`, f, 1.8)}`
    + `<path d="M0 ${-h} L${w} ${n(-h * .7)} L${w} 0 L0 0Z" fill="${dkc}" opacity=".3"/>${line(`M0 ${-h} V0`, '#fff', .8, .35)}${line(`M${n(-w * .55)} -3 L${n(-w * .55)} ${n(-h * .66)}`, '#fff', 1, .4)}</g>`;
  const druse = (x, y, a, s = 1) => col(x, y, a - 14, 16 * s, 4.4 * s, `url(#${id}cv)`, '#2a1060') + col(x + 4 * s, y + 1, a + 10, 22 * s, 5.4 * s, `url(#${id}cv)`, '#2a1060') + col(x + 9 * s, y + 2, a + 30, 13 * s, 3.8 * s, `url(#${id}cb)`);
  const legs = rock([[60, 166], [76, 158], [94, 166], [98, 208], [54, 208], [56, 186]], BK, 4) + rock([[106, 166], [124, 158], [142, 168], [146, 208], [102, 208], [104, 186]], T, 4)
    + col(64, 206, -24, 12, 3.4) + col(140, 206, 22, 10, 3);
  const backArm = rock([[146, 64], [166, 60], [180, 74], [178, 100], [154, 102], [148, 84]], BK, 4) + rock([[150, 100], [174, 98], [182, 112], [178, 146], [156, 148], [150, 124]], BK, 4)
    + rock([[144, 146], [160, 138], [182, 140], [190, 156], [186, 176], [166, 182], [148, 176]], BK, 4, .78) + druse(170, 106, 34, .8);
  const body = rock([[38, 80], [58, 60], [86, 52], [116, 52], [146, 60], [164, 80], [160, 124], [150, 158], [126, 176], [100, 180], [74, 176], [50, 160], [40, 124]], T, 5, .86)
    + line('M100 56 L100 98 M42 82 L76 104 L100 98 L124 104 L162 82 M76 104 L70 150 M124 104 L132 150 M70 150 L100 176 L132 150', '#1a3a6a', 1.3, .4) + hl('M46 92 L52 140', .4, 1.3);
  const rays = k ? [...Array(k === 2 ? 12 : 8)].map((_, i, A) => { const a = i / A.length * Math.PI * 2 + .2, r0 = 20, r1 = k === 2 ? 60 : 40;
    return `<path d="M${n(100 + Math.cos(a) * r0)} ${n(124 + Math.sin(a) * r0)} L${n(100 + Math.cos(a + .08) * r1)} ${n(124 + Math.sin(a + .08) * r1)} L${n(100 + Math.cos(a - .08) * r1)} ${n(124 + Math.sin(a - .08) * r1)}Z" fill="${core}" opacity="${k === 2 ? .5 : .32}"/>`; }).join('') : '';
  const cr = dd => `<path d="${dd}" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${dd}" stroke="${k ? core : '#3a6aaa'}" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  const coreG = glow(100, 124, [24, 46, 66][k], id + 'kg') + rays + P('M100 98 L84 110 L84 138 L100 152 L116 138 L116 110Z', '#2a4a8a', 2.6)
    + P('M100 102 L87 112 L87 136 L100 148 L113 136 L113 112Z', `url(#${id}core)`, 1.2) + `<path d="M100 102 L113 112 L113 136 L100 148Z" fill="#1a3a6a" opacity="${[.3, .18, .08][k]}"/>`
    + P('M100 110 L108 124 L100 140 L92 124Z', core, 0, ` opacity="${[.35, .75, .95][k]}"`) + line('M100 102 V148 M87 112 L113 136 M113 112 L87 136', '#fff', .8, .3)
    + cr('M84 124 L72 116 L66 128 M116 124 L128 118 L134 130 M100 152 L96 162 L104 170') + (k === 2 ? cr('M100 98 L92 84 L100 72 M76 104 L62 96') : '');
  const head = col(88, 30, -26, 16, 4.4) + col(98, 26, -6, 22, 5) + col(110, 28, 16, 18, 4.6, `url(#${id}cv)`, '#2a1060') + col(118, 34, 34, 11, 3.4)
    + rock([[76, 40], [84, 26], [100, 20], [116, 24], [124, 38], [122, 54], [110, 64], [92, 64], [78, 56]], T, 4, .82)
    + stoneFace(100, 40, {brow:'#2a5a9a', eye:'#d8f8ff', nose:'#b8e4ff', s:1.05, mouth:line('M92 57 L98 55 L104 57 L109 55', '#1a3a6a', 2.2)});
  const shoulders = druse(36, 64, -40, 1.1) + druse(52, 54, -16, 1) + druse(142, 54, 18, 1) + druse(158, 64, 40, .9);
  const frontArm = rock([[18, 70], [40, 62], [52, 76], [48, 108], [24, 112], [16, 92]], T, 4) + rock([[14, 108], [42, 104], [48, 118], [44, 146], [20, 150], [14, 130]], T, 4)
    + rock([[4, 152], [14, 142], [36, 140], [48, 150], [50, 172], [40, 186], [14, 188], [2, 176]], T, 4, .78) + line('M6 160 L16 161 M5 169 L16 170 M6 178 L16 178', '#1a3a6a', 1.4, .7)
    + col(16, 112, -60, 14, 4) + col(12, 150, -70, 12, 3.6, `url(#${id}cv)`, '#2a1060') + hl('M8 158 L10 150', .6, 1.3);
  const sparkle = k === 2 ? [[30, 40], [168, 46], [20, 196], [178, 196], [142, 18]].map(([x, y]) => spark(x, y, 4.4, '#fff6c0')).join('') : k ? [[30, 44], [168, 50]].map(([x, y]) => spark(x, y, 3.4, '#e8fbff')).join('') : '';
  return svg(192, 222, d + B.shadow(100, 210, 82, 7) + `<ellipse cx="100" cy="206" rx="70" ry="6" fill="#9ad8ff" opacity=".12"/>` + pv('back', 150, 72, backArm) + legs + body + coreG + shoulders
    + pv('head', 100, 58, head) + pv('arm', 48, 80, frontArm) + anc('core', 100, 124) + sparkle);
};

/* =============================== Steam Dreadnought (Messing) / Iron Juggernaut (Eisen) ===============================
   Kesselkörper mit Nietbändern, Kuppelhelm mit Sehschlitz, Manometer (Druck 0–3, Nadel = Teil 'needle'), Schornstein mit Dampf,
   Kolbenarme (Hydraulikstange), Feuerrost glüht bei vollem Druck, Venting = Dampfwolken. Teile/Anker wie bisher. */
const PAL_J = {
  iron: {hi:'#c4cad6', m:'#7a8090', dd:'#363a46', pt:'#6a7080', ptd:'#24262e', tr:'#d8a040', trh:'#ffd88a', trd:'#8a5a14', rv:'#c8703a', id:'ij2'},
  brass:{hi:'#fff0b8', m:'#d8a040', dd:'#6a4418', pt:'#b8783a', ptd:'#4a2410', tr:'#d0703e', trh:'#f8b080', trd:'#6a2a10', rv:'#ffe8a0', id:'jb2', gear:1}};
const dread = (st = {}, Q = PAL_J.iron) => { const id = uid(Q.id, st), vent = st.vent, p = vent ? 0 : (st.p || 0), hot = p >= 3;
  const d = defs(lg(id + 'i', Q.hi, Q.m, false, Q.dd) + lg(id + 'iv', lt(Q.m, .2), mix(Q.m, Q.dd, .5)) + lg(id + 'p', lt(Q.pt, .2), Q.ptd, false) + lg(id + 'tr', Q.trh, Q.tr, true, Q.trd)
    + lg(id + 'rod', '#f4f6fa', '#8a909c', false) + rg(id + 'g', '#fffaf0', '#d8d0c0', .4, .35, .8) + glowG(id + 'hg', '#ff4a1a', .75) + glowG(id + 'vg', '#ff8a2a', .8) + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8));
  const I = `url(#${id}i)`, IV = `url(#${id}iv)`, PP = `url(#${id}p)`, TR = `url(#${id}tr)`, ROD = `url(#${id}rod)`;
  const riv = pts => pts.map(([x, y]) => C(x, y, 1.9, Q.rv, 1) + C(x - .5, y - .5, .6, '#fff', 0, ' opacity=".5"')).join('');
  const band = (x0, x1, y, h, q = 0) => P(`M${x0} ${y} Q${(x0 + x1) / 2} ${y + q} ${x1} ${y} L${x1} ${y + h} Q${(x0 + x1) / 2} ${y + h + q} ${x0} ${y + h}Z`, TR, 1.8)
    + riv([...Array(Math.max(2, Math.round((x1 - x0) / 14)))].map((_, i, A) => [x0 + 6 + i * (x1 - x0 - 12) / (A.length - 1), y + h / 2 + q * .35 * (1 - Math.abs(i / (A.length - 1) * 2 - 1))]));
  const seamL = c => hot ? seam(c, '#ff5a2a', '#ffb060', 1.6) : line(c, Q.dd, 1.6, .8);
  const cloud = (x, y, r, op = .9) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, kk]) => C(x + dx, y + dy, r * kk, `url(#${id}st)`, 1.8, ` opacity="${op}"`)).join('');
  /* Schornstein */
  const chimney = P('M128 98 L131 60 L143 60 L146 98Z', PP, 2.2) + line('M137 62 V96', '#000', 1, .2) + band(129, 145, 74, 5) + P('M124 50 Q137 46 150 50 L148 60 Q137 57 126 60Z', TR, 2) + E(137, 50, 13, 3, Q.ptd, 1.4)
    + (vent ? '' : p ? cloud(140, 34 - p * 4, 6 + p * 3.5) : '');
  /* Beine: Oberschenkel-Kolben, Knieschraube, gepanzerter Unterschenkel, breiter Fuß */
  const leg = (x, back) => { const f = back ? IV : I;
    return P(`M${x - 12} 166 L${x + 12} 166 L${x + 10} 182 L${x - 10} 182Z`, PP, 2.2) + C(x, 182, 6, TR, 1.8) + C(x, 182, 2, Q.ptd, 0)
      + P(`M${x - 13} 184 Q${x} 180 ${x + 13} 184 L${x + 15} 198 L${x - 15} 198Z`, f, 2.2) + P(`M${x - 20} 198 Q${x - 18} 193 ${x - 10} 194 L${x + 12} 194 Q${x + 19} 194 ${x + 20} 199 L${x + 20} 207 L${x - 22} 207Z`, PP, 2.2)
      + riv([[x - 14, 202], [x, 202], [x + 14, 202]]) + line(`M${x - 9} 188 L${x + 9} 188`, Q.dd, 1.2, .6); };
  const legs = pv('legF', 71, 168, leg(70, 0)) + pv('legB', 114, 168, leg(116, 1));
  /* hinterer Arm */
  const backArm = C(140, 80, 11, PP, 2.2) + P('M138 84 L152 84 L160 118 L148 122Z', PP, 2.2) + C(154, 120, 7, TR, 1.8)
    + P('M146 124 L162 120 L170 132 L168 152 L146 156Z', IV, 2.2) + P('M144 152 L172 150 L174 164 Q160 170 146 166Z', PP, 2.2) + riv([[152, 130], [164, 128]]) + line('M156 126 L158 148', Q.dd, 1.2, .6);
  /* Kessel */
  const body = P('M50 68 Q48 64 56 64 L132 64 Q140 64 140 70 L148 144 Q150 166 128 172 L62 172 Q40 166 42 144Z', I, 2.8)
    + shade('M122 64 L132 64 Q140 64 140 70 L148 144 Q150 166 128 172 L114 172 Q132 150 130 104 Q128 80 122 64Z', Q.dd, .4)
    + shade('M50 68 Q48 64 56 64 L62 64 Q52 100 54 140 Q56 160 62 172 Q40 166 42 144Z', '#fff', .08)
    + band(48, 140, 76, 8, 4) + band(43, 148, 140, 9, 4)
    + seamL('M58 88 Q56 112 58 136 M132 88 Q136 112 134 136')
    /* Feuerrost unten mittig */
    + P('M76 152 L112 152 L110 166 L78 166Z', Q.ptd, 2) + [82, 90, 98, 106].map(x => `<rect x="${x - 1.6}" y="155" width="3.2" height="8" rx="1.4" fill="${hot ? '#ffb040' : '#140d0a'}"/>`).join('')
    + (hot ? glow(94, 160, 22, id + 'hg') : '') + riv([[54, 98], [54, 126], [136, 98], [138, 126]])
    + P('M118 92 Q128 88 130 98 L126 100 Q124 94 118 96Z', PP, 1.4) + hl('M52 92 Q50 112 52 132', .45, 1.3)
    + (hot ? glow(94, 150, 40, id + 'hg') : '');
  /* Manometer */
  const a = (-200 + p * 73) * Math.PI / 180, cs = (t, r) => [n(92 + Math.cos(t * Math.PI / 180) * r), n(106 + Math.sin(t * Math.PI / 180) * r)];
  const gauge = C(92, 106, 21, TR, 2.4) + riv([[92, 87], [109, 106], [92, 125], [75, 106]]) + C(92, 106, 15.5, `url(#${id}g)`, 1.8)
    + `<path d="M${cs(130, 12).join(' ')} A12 12 0 1 1 ${cs(50, 12).join(' ')}" stroke="#2a2a2a" stroke-width="1.1" fill="none"/>`
    + `<path d="M${cs(20, 12).join(' ')} A12 12 0 0 1 ${cs(50, 12).join(' ')}" stroke="#e8302a" stroke-width="3" fill="none"/>`
    + [0, 1, 2, 3].map(i => { const t = -200 + i * 73; return `<path d="M${cs(t, 10).join(' ')} L${cs(t, 13.4).join(' ')}" stroke="#2a2a2a" stroke-width="1.4"/>`; }).join('')
    + pv('needle', 92, 106, `<path d="M92 106 L${n(92 + Math.cos(a) * 12)} ${n(106 + Math.sin(a) * 12)}" stroke="#c8201a" stroke-width="2.4" stroke-linecap="round"/>`) + C(92, 106, 2.6, Q.ptd, 1) + hl('M78 100 Q81 93 88 91', .5, 1.1);
  /* Kuppelhelm */
  const head = P('M70 72 Q68 42 94 38 Q120 42 118 72Z', I, 2.6) + shade('M104 40 Q120 44 118 72 L106 72 Q110 54 104 40Z', Q.dd, .4)
    + P('M90 38 Q94 30 98 38 L98 66 L90 66Z', TR, 1.6) + P('M74 52 Q94 46 114 52 L114 64 Q94 60 74 64Z', '#1a1a1e', 2) + glow(92, 58, 14, id + 'vg')
    + `<path d="M78 57 Q94 53 110 57" stroke="${vent ? '#ff3a1a' : '#ff9a2a'}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M82 56.4 Q94 53.6 106 56.4" stroke="#ffe0a0" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>`
    + riv([[76, 68], [112, 68], [80, 46], [108, 46]]) + hl('M76 50 Q80 44 87 42', .4, 1.1);
  /* vorderer Kolbenarm mit Hammerfaust */
  const frontArm = C(46, 80, 13, PP, 2.4) + P('M34 74 Q46 62 58 74 L56 84 Q46 78 36 84Z', TR, 1.8)
    + P('M38 88 L50 86 L42 116 L30 114Z', PP, 2.2) + `<path d="M44 92 L33 120" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M44 92 L33 120" stroke="${ROD}" stroke-width="3.2" stroke-linecap="round"/>`
    + C(34, 116, 7, TR, 1.8) + C(34, 116, 2.2, Q.ptd, 0)
    + P('M10 126 Q10 122 16 122 L40 122 Q46 122 46 128 L46 160 Q46 166 40 166 L16 166 Q10 166 10 160Z', I, 2.6) + shade('M34 122 L40 122 Q46 122 46 128 L46 160 Q46 166 40 166 L34 166Z', Q.dd, .4)
    + band(10, 46, 132, 6) + line('M10 150 L46 150 M10 158 L46 158', Q.dd, 1.3, .7) + P('M6 140 L10 140 L10 160 L6 160Z', PP, 1.6) + riv([[16, 156], [40, 156]]) + hl('M14 140 L14 160', .45, 1.2);
  const steam = vent ? cloud(140, 30, 18, .95) + cloud(30, 186, 14, .85) + cloud(160, 176, 13, .85) + cloud(96, 22, 12, .8) + glow(94, 110, 46, id + 'hg') : '';
  const emblem = Q.gear && EBA.cit ? EBA.cit.gear(124, 120, 8, 10, Q.tr, {th:2.6, hole:Q.ptd}) : '';
  /* Dampfleitung vom Kessel zum Schornstein */
  const pipe = `<path d="M128 70 Q132 58 134 52" stroke="${OL}" stroke-width="7" fill="none"/><path d="M128 70 Q132 58 134 52" stroke="${Q.pt}" stroke-width="4" fill="none"/>`;
  return svg(184, 216, d + B.shadow(92, 206, 76, 7) + pv('chim', 137, 96, chimney + anc('chim', 137, 48)) + pv('back', 136, 80, backArm) + legs + pipe + body + gauge + emblem
    + pv('head', 94, 70, head) + pv('arm', 46, 80, frontArm + anc('fist', 25, 146)) + steam);
};

/* ====================================================================== normale Gegner (EA2, Format 124×162, Boden y≈146) */
const A = EA2, {lum} = A;
const AP = A.P, AC = A.C, AE = A.E;
/* Ring-Segment (Wurm): Ellipse mit Rückenplatte oben, Bauchfalte unten */
const lump = (cx, cy, rx, ry, rot = 0) => `M${n(cx - rx)} ${n(cy)} Q${n(cx - rx)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)} Q${n(cx + rx)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy)} Q${n(cx + rx)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)} Q${n(cx - rx)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy)}Z`;
const seg = (x, y, r, rot, f, pl, belly, rib) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${AP(lump(0, 0, r, r * .74), f, 2.2)}`
  + `${AP(`M${n(-r * .92)} ${n(-r * .18)} Q0 ${n(-r * 1.02)} ${n(r * .92)} ${n(-r * .18)} Q${n(r * .55)} ${n(r * .06)} 0 ${n(r * .02)} Q${n(-r * .55)} ${n(r * .06)} ${n(-r * .92)} ${n(-r * .18)}Z`, pl, 1.6)}`
  + `${A.line(`M${n(-r * .7)} ${n(r * .28)} Q0 ${n(r * .62)} ${n(r * .7)} ${n(r * .28)}`, belly, 2.2, .7)}${A.line(`M${n(-r * .6)} ${n(-r * .34)} Q0 ${n(-r * .8)} ${n(r * .6)} ${n(-r * .34)}`, rib, 1.2, .55)}</g>`;
const sandMound = (cx = 60, rx = 52) => AE(cx, 140, rx, 10, 'url(#ea2Sand)', 2) + A.line(`M${cx - 46} 138 Q${cx - 30} 128 ${cx - 14} 136 M${cx + 14} 136 Q${cx + 30} 126 ${cx + 46} 138`, '#f2d498', 2.6)
  + A.line(`M${cx - 38} 144 Q${cx - 24} 140 ${cx - 12} 143 M${cx + 10} 143 Q${cx + 24} 140 ${cx + 36} 144`, '#a07a42', 1.2, .6)
  + [[cx - 38, 142], [cx + 36, 141], [cx - 24, 145], [cx + 26, 145]].map(([x, y]) => AC(x, y, 1.4, '#8a6a3a', 0)).join('');
/* Rundmaul: Lippenring, Zahnringe, Schlund (Gruppe ewf, Drehpunkt Hals) */
const maw = (x, y, r, rot, lip, lipD, rings, o = {}) => { let s = `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot})">`;
  s += AE(0, 0, r * .86, r, lip, 2.6) + AE(-r * .08, 0, r * .66, r * .8, lipD, 1.4) + AE(-r * .12, 0, r * .5, r * .62, '#2a0808', 1.2) + AE(-r * .14, 0, r * .24, r * .3, '#100202', 0);
  rings.forEach(([rr, k, len, col], j) => { for(let i = 0; i < k; i++){ const t = i / k * Math.PI * 2 + j * .3, cx = -r * .1 + Math.cos(t) * r * rr * .82, cy = Math.sin(t) * r * rr, ix = -r * .12 - Math.cos(t) * .1, iy = 0;
    const dx = ix - cx, dy = iy - cy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, w = r * .09 * (o.tw || 1);
    s += `<path d="M${n(cx - uy * w)} ${n(cy + ux * w)} L${n(cx + ux * len * r)} ${n(cy + uy * len * r)} L${n(cx + uy * w)} ${n(cy - ux * w)}Z" fill="${col}" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>`; } });
  s += A.line(`M${n(-r * .7)} ${n(-r * .55)} Q${n(-r * .2)} ${n(-r * 1.02)} ${n(r * .45)} ${n(-r * .8)}`, '#fff', 1.1, .2) + (o.x || '') + '</g>'; return s; };

/* ---------- Brood Worm (Summoner): blasser, weicher Brutwurm mit Ringsegmenten, Eiersäcken auf dem Rücken (Larven sichtbar),
   Fühlerkranz um das Rundmaul, kleine Skarabäen krabbeln aus dem Sand ---------- */
EA2_BODY.rw_broodworm = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, RB = Pl.a2;
  const d = A.defs(A.lg(id + 'sg', lt(M, .22), mix(M, Dk, .45), false) + A.lg(id + 'pl', lt(Pl.a, .25), mix(M, Dk, .2)) + A.lg('ea2Sand', '#e8c07a', '#b88a4a')
    + A.rg(id + 'egg', '#fff6e0', '#e0c89a', .4, .35, .8) + A.rg(id + 'lip', lt(Pl.a, .1), mix(RB, M, .4), .4, .35, .9));
  const SG = `url(#${id}sg)`, PLt = `url(#${id}pl)`;
  const segs = [[80, 128, 18, -8], [84, 110, 17, -16], [78, 92, 16, -30], [66, 78, 15, -42], [52, 66, 14, -52]];
  const body = segs.map(([x, y, r, rot]) => seg(x, y, r, rot, SG, PLt, mix(M, Dk, .5), '#fff')).join('');
  /* Eiersäcke: durchscheinend, Larve als Schatten, Schleimfäden */
  const egg = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${AE(0, 0, r * .8, r, `url(#${id}egg)`, 1.6)}${AP(`M${n(-r * .25)} ${n(r * .4)} Q${n(-r * .4)} 0 0 ${n(-r * .45)} Q${n(r * .35)} 0 ${n(r * .1)} ${n(r * .4)}Z`, mix(Pl.a, Dk, .35), 0, ' opacity=".45"')}`
    + `${AC(-r * .3, -r * .45, r * .16, '#fff', 0, ' opacity=".5"')}</g>`;
  const eggs = A.line('M96 84 q6 6 4 14 M104 104 q4 6 2 12', '#e8d4b0', 1.4, .8) + egg(94, 76, 7, 10) + egg(101, 94, 9, 20) + egg(106, 112, 8, 30) + egg(100, 128, 6.4, 40);
  const scarab = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${A.limb('M-4 2 L-8 6 M0 3 L0 8 M4 2 L8 6', 1, '#3a2a14')}${AE(0, 0, 6, 4.6, '#5a4020', 1.2)}${A.line('M0 -4.4 V4.4', OL, 1)}${AC(-6.4, -.4, 2.6, '#3a2a14', 1)}${A.hl('M-3 -2.6 Q0 -4 2 -3', .25, .8)}</g>`;
  const head = maw(40, 52, 16, -40, `url(#${id}lip)`, mix(RB, '#000', .2), [[.95, 9, .34, '#f2ead8'], [.62, 7, .28, '#e8dcc0']], {tw:1.1})
    + [[-70, 11], [-30, 12], [150, 10], [190, 9]].map(([ang, L]) => { const t = (ang - 40) * Math.PI / 180, x0 = 40 + Math.cos(t) * 14, y0 = 52 + Math.sin(t) * 16;
      return A.limb(`M${n(x0)} ${n(y0)} q${n(Math.cos(t) * L * .7 - 2)} ${n(Math.sin(t) * L * .7)} ${n(Math.cos(t) * L)} ${n(Math.sin(t) * L - 3)}`, 2.6, lt(Pl.a, .1)) + AC(x0 + Math.cos(t) * L, y0 + Math.sin(t) * L - 3, 1.8, RB, .8); }).join('');
  return {svg:`${d}${A.shadow(66, 48)}${body}${eggs}${sandMound(64)}${scarab(24, 136, 1, -10)}${scarab(106, 140, .8, 15)}${A.grp('ewf', head, [52, 66])}`,
    f:[30, 80], b:[96, 90], h:[44, 22], noHands:1, pf:[52, 66]}; };

/* ---------- Sandworm Ravager (Berserker): großer Panzerwurm, dunkelrote Rückenplatten mit Hakenstacheln, Narben,
   aufgerissenes Rundmaul mit drei Zahnringen, bricht mit Sandfontäne aus ---------- */
EA2_BODY.rw_sandworm = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, RB = Pl.a2;
  const d = A.defs(A.lg(id + 'sg', lt(M, .18), mix(M, Dk, .5), false) + A.lg(id + 'pl', lt(RB, .32), mix(RB, '#000', .35), true) + A.lg('ea2Sand', '#e8c07a', '#b88a4a')
    + A.rg(id + 'lip', lt(M, .2), mix(M, Dk, .45), .4, .35, .9));
  const SG = `url(#${id}sg)`, PLt = `url(#${id}pl)`;
  const segs = [[84, 126, 22, -6], [88, 105, 21, -14], [81, 85, 20, -28], [68, 69, 18.5, -42], [52, 57, 17, -54]];
  const spike = (x, y, a, l) => { const t = a * Math.PI / 180; return AP(`M${n(x - Math.sin(t) * 3.6)} ${n(y + Math.cos(t) * 3.6)} Q${n(x + Math.cos(t) * l * .7)} ${n(y + Math.sin(t) * l * .7)} ${n(x + Math.cos(t + .5) * l)} ${n(y + Math.sin(t + .5) * l)} Q${n(x + Math.cos(t) * l * .4)} ${n(y + Math.sin(t) * l * .4)} ${n(x + Math.sin(t) * 3.6)} ${n(y - Math.cos(t) * 3.6)}Z`, '#f2e2c0', 1.3); };
  const spikes = spike(100, 124, -10, 12) + spike(102, 104, -30, 13) + spike(95, 84, -50, 13) + spike(82, 66, -70, 12) + spike(66, 52, -90, 10);
  const body = segs.map(([x, y, r, rot]) => seg(x, y, r, rot, SG, PLt, mix(M, Dk, .55), '#fff')).join('')
    + A.line('M76 120 l10 -6 M80 100 l8 -4 l3 4', mix(RB, '#000', .4), 1.4, .8) + A.hl('M70 132 Q72 116 70 104', .3, 1.2);
  const spray = [[104, 126, 4], [112, 118, 3], [116, 130, 2.6], [98, 116, 2.2], [24, 128, 3], [18, 118, 2.2], [30, 116, 1.8]].map(([x, y, r]) => AC(x, y, r, '#e8c88a', 1.2)).join('')
    + A.line('M98 128 Q106 114 118 108 M28 132 Q22 120 14 114', '#f2d498', 1.6, .8);
  const head = maw(38, 42, 20, -36, `url(#${id}lip)`, mix(RB, '#000', .15), [[.96, 10, .36, '#f2ead8'], [.7, 8, .32, '#e8dcc0'], [.44, 6, .26, '#d8c8a8']])
    + A.line('M30 62 q-2 6 0 10', '#e8e0d0', 1.6, .7) + AC(30, 74, 1.6, '#e8e0d0', 0, ' opacity=".7"');
  return {svg:`${d}${A.shadow(66, 52)}${spray}${body}${spikes}${sandMound(64, 56)}${A.grp('ewf', head, [54, 60])}`,
    f:[30, 80], b:[96, 90], h:[44, 8], noHands:1, pf:[54, 60]}; };

/* ---------- Dust Djinn (Warlock): blauer Dschinn mit Turban (Wickelfalten, Juwel, Feder), offene Goldweste, Schärpe,
   Ohrring, Bart; Unterleib als wirbelnder Rauch-/Sandschweif; vordere Hand formt eine Sandkugel ---------- */
EA2_BODY.rw_dustdjinn = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, GO = Pl.a, SA = '#e8d0a0';
  const d = A.defs(A.lg(id + 'bd', lt(M, .26), mix(M, Dk, .35), false) + A.rg(id + 'hd', lt(M, .32), mix(M, Dk, .25), .4, .32, .8) + A.lg(id + 'tl', lt(M, .1), '#e8d8b8') + A.lg(id + 'tl2', mix(M, Dk, .25), mix(SA, M, .4))
    + A.lg(id + 'tb', '#ffffff', '#c8ccd8') + A.lg(id + 'vs', lt(Dk, .2), mix(Dk, '#000', .3), false) + A.lg(id + 'go', '#ffe48a', '#b8861e') + A.rg(id + 'orb', '#fff4d0', '#c89a4a', .4, .35, .8));
  const G = `url(#${id}go)`;
  /* Rauchschweif mit Spirale */
  const tail = AP('M44 94 Q30 112 46 124 Q60 134 50 142 Q46 146 54 147 Q76 144 74 130 Q72 118 64 112 Q78 106 76 94Z', `url(#${id}tl)`, 2.2, ' fill-opacity=".95"')
    + AP('M52 104 Q42 114 52 122 Q60 128 56 136 Q66 130 62 122 Q56 114 64 106Z', `url(#${id}tl2)`, 1.2, ' opacity=".7"')
    + A.line('M48 116 Q58 122 66 118 M54 132 Q62 136 68 130', '#fff', 1, .35) + A.line('M70 100 Q80 110 72 122', SA, 1.6, .7)
    + [[36, 120, 1.6], [80, 116, 1.3], [40, 136, 1.2], [76, 138, 1.5], [84, 128, 1]].map(([x, y, r]) => AC(x, y, r, SA, .8)).join('');
  /* Torso (V-Form, Brust, Bauch) + offene Weste + Schärpe */
  const torso = AP('M40 58 Q46 50 60 49 Q74 50 80 58 Q84 74 76 96 Q60 100 44 96 Q36 74 40 58Z', `url(#${id}bd)`, 2.2)
    + A.line('M50 66 Q55 70 60 67 Q65 70 70 66 M56 78 H64 M56 86 H64', mix(M, Dk, .5), 1.2, .7)
    + AP('M40 58 Q46 50 54 50 Q52 72 54 96 Q48 96 44 96 Q36 74 40 58Z', `url(#${id}vs)`, 1.8) + AP('M80 58 Q74 50 66 50 Q68 72 66 96 Q72 96 76 96 Q84 74 80 58Z', `url(#${id}vs)`, 1.8)
    + A.line('M54 51 Q52 72 54 95 M66 51 Q68 72 66 95', GO, 1.8) + [[47, 64], [48, 80], [73, 64], [72, 80]].map(([x, y]) => AC(x, y, 1.2, GO, .8)).join('')
    + AP('M42 92 Q60 98 78 92 L78 100 Q60 106 42 100Z', '#c8304a', 1.8) + AC(60, 99, 3, G, 1.2) + AC(60, 99, 1.2, '#3ad8c8', 0)
    + AP('M70 101 Q76 108 82 112 L78 114 Q72 110 68 104Z', '#a82a40', 1.3) + A.hl('M45 64 Q44 76 46 86', .35, 1.1);
  /* Arme: vorn erhoben mit Sandkugel, hinten angewinkelt (Faust an der Hüfte) */
  const bracer = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${AP('M-5 -3 H5 V3 H-5Z', G, 1.3)}${A.line('M-5 0 H5', '#8a5a10', .8, .7)}</g>`;
  const front = A.limb('M44 58 Q32 64 28 76', 9, lt(M, .18)) + A.limb('M28 76 Q24 70 22 64', 8, lt(M, .12)) + bracer(25, 70, 70)
    + `<circle cx="18" cy="56" r="12" fill="${SA}" opacity=".2"/>` + AC(18, 56, 7.4, `url(#${id}orb)`, 1.6) + A.line('M13 54 Q18 49 23 54 Q18 61 13 56', '#8a5a2a', 1, .7) + A.hl('M14 53 Q15 50 18 49.6', .6, 1)
    + AP('M17 63 Q14 66 18 68 Q24 68 26 64 Q24 61 20 62Z', lt(M, .12), 1.4);
  const back = A.limb('M76 58 Q92 64 94 78', 9, mix(M, Dk, .3)) + A.limb('M94 78 Q90 88 80 90', 8, mix(M, Dk, .35)) + bracer(90, 84, -40) + AC(80, 90, 4.6, mix(M, Dk, .3), 1.5);
  /* Kopf: spitze Ohren, Leuchtaugen, Nase mittig zwischen den Augen, Bart, Turban */
  const head = AP('M43 34 L36 30 L44 40Z', mix(M, Dk, .15), 1.4) + AP('M77 34 L84 30 L76 40Z', mix(M, Dk, .3), 1.4)
    + AC(60, 36, 16, `url(#${id}hd)`, 2.2) + AE(78, 38, 1.8, 2.6, G, 1)
    + A.glowEye(53, 36, 3.4, 2.4, Pl.e, 8) + A.glowEye(67, 36, 3.4, 2.4, Pl.e, -8)
    + `<path d="M47 30.4 L57 33.4 M73 30.4 L63 33.4" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`
    + AP('M60 35 L62.6 42 Q60 43.6 57.6 42Z', mix(M, Dk, .2), 1.2)
    + AP('M51 45 Q56 43 60 45 Q64 43 69 45 Q66 47 60 46.4 Q54 47 51 45Z', Dk, 1.2) + A.line('M55 48.6 Q60 50.6 65 48.6', OL, 1.6)
    + AP('M56 51 Q60 52 64 51 L60 60Z', Dk, 1.2)
    + AP('M42 32 Q38 12 60 9 Q82 12 78 32 Q70 26 60 27 Q50 26 42 32Z', `url(#${id}tb)`, 2.2)
    + A.line('M44 26 Q56 18 76 24 M46 20 Q60 12 74 18 M43 30 Q58 22 77 28', '#a8b0c0', 1.2, .75)
    + AP('M60 14 l-4 6 l4 5 l4 -5Z', '#d8304a', 1.3) + AC(60, 20, 2.6, G, 1) + A.hl('M58.6 17 l1.6 -1.6', .7, .8)
    + AP('M62 14 Q66 2 76 0 Q70 6 68 14Z', '#ffffff', 1.3) + A.line('M64 13 Q68 6 74 2', '#a8b0c0', .8, .8)
    + A.hl('M46 22 Q50 16 56 14', .45, 1.1);
  return {svg:`${d}${A.shadow(60, 20)}${A.grp('ewb', back, [76, 58])}${tail}${torso}${head}${A.grp('ewf', front, [44, 58])}`,
    f:[22, 66], b:[90, 84], h:[60, 4], fly:1, pf:[44, 58], pb:[76, 58]}; };

/* ---------- Dust Devil (Mage): verdrehter Sandtrichter aus versetzten Windbändern, Sturmauge oben, wütendes Gesicht mit Nase,
   kreisende Kiesel und Splitter, Fuß wirbelt Staub am Boden auf ---------- */
EA2_BODY.rw_dustdevil = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, AA = Pl.a, A2 = Pl.a2;
  const d = A.defs(A.lg(id + 'm', lt(M, .28), mix(M, Dk, .35), false) + A.lg(id + 'a', lt(AA, .22), mix(AA, Dk, .3), false) + A.lg(id + 'dk', mix(M, Dk, .3), mix(M, Dk, .6), false) + A.rg(id + 'eye', mix(Dk, '#000', .2), mix(M, Dk, .4), .5, .5, .7));
  /* Bänder von oben nach unten: [Mitte x, y, Halbbreite, Dicke] – Mitte pendelt (Verdrehung) */
  const BAND = [[60, 30, 44, 14], [57, 48, 40, 13], [63, 65, 34, 12], [58, 81, 28, 11], [63, 96, 22, 10], [58, 110, 16, 9], [62, 122, 11, 8], [59, 132, 7, 7]];
  const band = ([cx, y, w, t], i) => { const tilt = i % 2 ? 3 : -3, f = `url(#${id}${i % 3 === 1 ? 'a' : 'm'})`;
    return AP(`M${n(cx - w)} ${n(y - tilt)} Q${n(cx - w * .5)} ${n(y - t * .95)} ${n(cx)} ${n(y - t * .7)} Q${n(cx + w * .6)} ${n(y - t * .6 + tilt)} ${n(cx + w)} ${n(y + tilt)} Q${n(cx + w * .4)} ${n(y + t * .7)} ${n(cx - w * .2)} ${n(y + t * .55)} Q${n(cx - w * .8)} ${n(y + t * .35)} ${n(cx - w)} ${n(y - tilt)}Z`, f, 1.9)
      + A.line(`M${n(cx - w * .7)} ${n(y + 1)} Q${n(cx)} ${n(y + t * .35)} ${n(cx + w * .7)} ${n(y + 1 + tilt)}`, mix(M, Dk, .55), 1.1, .6)
      + A.line(`M${n(cx - w * .8)} ${n(y - t * .25)} Q${n(cx - w * .3)} ${n(y - t * .7)} ${n(cx + w * .1)} ${n(y - t * .55)}`, '#fff', 1, .2)
      + `<path d="M${n(cx + w * .35)} ${n(y - t * .55 + tilt * .5)} Q${n(cx + w * .85)} ${n(y)} ${n(cx + w * .5)} ${n(y + t * .55)} Q${n(cx + w)} ${n(y + tilt)} ${n(cx + w * .6)} ${n(y - t * .6 + tilt)}Z" fill="${Dk}" opacity=".22"/>`; };
  const top = AP('M16 28 Q20 16 60 15 Q100 16 104 28 Q96 38 60 38 Q24 38 16 28Z', `url(#${id}m)`, 2) + AE(60, 25, 30, 7, `url(#${id}eye)`, 1.4)
    + A.line('M38 24 Q50 30 66 27 Q76 25 74 22 M46 26 Q58 22 70 25', lt(M, .3), 1.1, .7) + A.hl('M24 24 Q36 18 50 17', .4, 1.1);
  const funnel = AP('M18 30 Q22 60 36 84 Q46 104 52 122 Q55 132 58 138 L62 138 Q66 130 70 120 Q78 100 88 82 Q100 58 102 30 Q60 40 18 30Z', `url(#${id}dk)`, 2.2)
    + A.line('M30 56 Q44 92 56 128 M90 56 Q78 94 66 126', mix(M, Dk, .7), 1.2, .5);
  const bands = funnel + BAND.slice(1).reverse().map((b, j) => band(b, BAND.length - 1 - j)).join('') + top;
  /* Gesicht auf dem 3. Band: Augen, Brauen, Nase mittig, aufgerissener Mund */
  const ec = lum(Pl.e) < .3 ? '#fff6d8' : Pl.e;
  const face = A.eye(51, 52, 4.4, ec, -1) + A.eye(69, 52, 4.4, ec, 1) + AP('M60 51 L62.6 59 Q60 60.4 57.4 59Z', mix(M, Dk, .25), 1.2)
    + AP('M51 66 Q60 61 69 66 Q66 74 60 74 Q54 74 51 66Z', '#2a1a0a', 1.6) + AP('M53 66.4 Q60 63 67 66.4 L65 68 L62 66.6 L60 68.4 L58 66.6 L55 68Z', '#f2ead8', .8)
    + [[57, 71], [62, 70.4]].map(([x, y]) => AC(x, y, 1, A2, 0)).join('');
  /* Windschlieren und kreisende Brocken */
  const streak = (dd, c = A2) => A.limb(dd, 2, c);
  const streaks = streak('M24 36 Q8 50 22 64') + streak('M96 42 Q112 56 98 70') + streak('M34 88 Q20 98 30 112', lt(A2, .2)) + streak('M88 96 Q102 104 90 116', lt(A2, .2));
  const pebble = (x, y, r, c) => AP(`M${n(x - r)} ${n(y)} Q${n(x - r)} ${n(y - r)} ${n(x)} ${n(y - r * .9)} Q${n(x + r)} ${n(y - r * .8)} ${n(x + r * .9)} ${n(y + r * .2)} Q${n(x + r * .5)} ${n(y + r)} ${n(x - r * .2)} ${n(y + r * .8)} Q${n(x - r)} ${n(y + r * .6)} ${n(x - r)} ${n(y)}Z`, c, 1.2);
  const debris = pebble(12, 48, 3.4, '#a8845a') + pebble(108, 60, 3, '#8a6a42') + pebble(18, 100, 2.6, '#c8a870') + pebble(104, 92, 2.4, '#a8845a')
    + AP('M98 30 l6 -3 l1 3 l-5 3Z', '#6a8a3a', 1) + AP('M14 76 l4 -5 l2 2 l-3 5Z', '#d8c8a0', .9)
    + [[16, 40], [104, 36], [24, 94], [96, 86], [10, 70], [110, 76], [30, 122], [90, 118], [40, 140], [82, 138]].map(([x, y], i) => AC(x, y, 1 + (i % 3) * .5, i % 2 ? AA : A2, .7)).join('');
  const foot = AP('M54 136 Q58 142 59.6 147 Q61.4 142 66 136 Q60 139 54 136Z', `url(#${id}dk)`, 1.6) + AE(60, 145, 18, 3.6, AA, 1.4, ' fill-opacity=".9"')
    + A.line('M44 143 Q52 139 60 140.6 M66 141 Q72 139.6 76 142', mix(M, Dk, .4), 1.1, .7)
    + [[38, 141, 1.8], [82, 140, 1.6], [42, 135, 1.2], [79, 134, 1.3], [32, 137, 1]].map(([x, y, r]) => AC(x, y, r, A2, .8)).join('');
  return {svg:`${d}${A.shadow(60, 24)}${foot}${bands}${streaks}${debris}${face}`, f:[26, 62], b:[94, 66], h:[60, 12]}; };

/* ---------- Einschalten ---------- */
const OLD = {granitetitan:EBA_ART.granitetitan, crystalgiant:EBA_ART.crystalgiant, juggernaut:EBA_ART.juggernaut, juggernautBrass:EBA_ART.juggernautBrass};
if(REWORK_1208B.granitetitan) EBA_ART.granitetitan = titan;
if(REWORK_1208B.crystalgiant) EBA_ART.crystalgiant = giant;
if(REWORK_1208B.juggernaut){ EBA_ART.juggernaut = st => dread(st, PAL_J.iron); EBA_ART.juggernautBrass = st => dread(st, PAL_J.brass); }
EA2_BODY_FLY.rw_dustdjinn = 1;
for(const k of ['dustdjinn', 'broodworm', 'sandworm', 'dustdevil']) if(REWORK_1208B[k] && EA2_BODY['rw_' + k]) EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:'rw_' + k};
})();
