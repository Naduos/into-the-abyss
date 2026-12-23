/* === 08.12. Gegnerbilder-Rework: blockige Steingolems der Shattered Peaks neu gezeichnet (Stil wie Pebble Golem, Regel 17b) ===
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208 auf 0 setzen -> altes Bild (EA2_BODY.golem) kommt zurück.
   Eingehängt in ev2/c30.py (vor der EA2_ART_FIX-Übernahme in enemyart.py). Figuren: Felsbrocken mit abgerundeten Ecken,
   dunkle Kontur, Schattenseite, helle Kanten, leuchtende Augen mit Nase mittig, Glanzlinien. Gruppen ewf/ewb/edp/eww/ewo für enemyfx.js. */
const REWORK_1208 = {granitesentinel:1, boulderhurler:1};
(() => {
const {OL, n, mix, lt, dk, lg, rg, defs, P, C, E, line, shadow, grp, leaf} = EA2;
const rpoly = (pts, r) => { const k = pts.length; let s = '';
  for(let i = 0; i < k; i++){ const p = pts[i], a = pts[(i + k - 1) % k], b = pts[(i + 1) % k];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), ra = Math.min(r, da * .45), rb = Math.min(r, db * .45);
    s += (i ? ' L' : 'M') + n(p[0] + (a[0] - p[0]) * ra / da) + ' ' + n(p[1] + (a[1] - p[1]) * ra / da) + ` Q${n(p[0])} ${n(p[1])} ${n(p[0] + (b[0] - p[0]) * rb / db)} ${n(p[1] + (b[1] - p[1]) * rb / db)}`; }
  return s + 'Z'; };
const cen = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
/* Fels: dunkler Sockel, Frontfläche oben-links versetzt, helle Kanten oben/links (Punkte im Uhrzeigersinn) */
const rock = (pts, T, r = 6, k = .8) => { const [cx, cy] = cen(pts);
  const inner = pts.map(([x, y]) => [cx + (x - cx) * k - 1.4, cy + (y - cy) * k - 1.8]);
  let e = ''; inner.forEach((p, i) => { const q = inner[(i + 1) % inner.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), t = Math.min(.3, r * .9 / L);
    if(-dx / L < -.35 || dy / L < -.6) e += `M${n(p[0] + dx * t)} ${n(p[1] + dy * t)} L${n(q[0] - dx * t)} ${n(q[1] - dy * t)} `; });
  return P(rpoly(pts, r), T.sd, 2.4) + `<path d="${rpoly(inner, r * .8)}" fill="${T.sf}"/>` + (e ? line(e, T.edge, 1.5, T.eo || .75) : '') + (T.x ? T.x(pts, inner, cx, cy) : ''); };
const tones = (id, k, st, o = {}) => { const dkk = o.dk || .5;
  const d = lg(id + k + 'f', lt(st, o.lt ?? .14), mix(st, '#000', .12)) + lg(id + k + 'd', mix(st, '#000', dkk * .6), mix(st, '#000', dkk));
  return [d, {sf:`url(#${id}${k}f)`, sd:`url(#${id}${k}d)`, edge:o.edge || lt(st, .45), eo:o.eo}]; };
/* Leuchtnaht (Risse, Runen) */
const seam = (d, col, hot, w = 2.2) => `<path d="${d}" stroke="${OL}" stroke-width="${n(w + 2.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${col}" stroke-width="${n(w + 4)}" fill="none" opacity=".22" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${hot || lt(col, .5)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const crack = (d, col) => line(d, col, 1.6, .85);
/* Leuchtauge, Lichtpunkt oben links */
const geye = (x, y, rot, col, s = 1) => { const L = lt(col, .6); return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="0" rx="8.6" ry="5.8" fill="${col}" opacity=".38"/>`
  + `<path d="M-5.6 .4 Q0 -4.8 5.6 .4 Q0 3.6 -5.6 .4Z" fill="#0e0c14" stroke="${OL}" stroke-width="1"/><path d="M-4.4 .4 Q0 -3.4 4.4 .4 Q0 2.6 -4.4 .4Z" fill="${col}"/>`
  + `<ellipse cx="-.3" cy="0" rx="2.8" ry="1.5" fill="${L}"/><circle cx="-1.3" cy="-.5" r=".6" fill="#fff"/></g>`; };
const moss = (pts, G) => pts.map(([x, y, r]) => E(x, y, r * 1.25 + 1.1, r * .8 + 1.1, OL, 0)).join('') + pts.map(([x, y, r]) => E(x, y, r * 1.25, r * .8, G, 0)).join('')
  + pts.map(([x, y, r]) => E(x - r * .35, y - r * .3, r * .5, r * .28, lt(G, .4), 0)).join('');
/* Glanz sehr dezent (Regel 1b): Deckkraft gedämpft */
const hl = (d, op = .45, w = 1.2) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;

/* ---------- Grundfigur: Kopf (edp), Rumpf, Beine, Arme (ewf vorn / ewb hinten) ----------
   o: st Steinfarbe, eye Augenfarbe, r Eckenradius, glow Leuchtfarbe, und Zusatz-Schichten je Gegner. */
const golem = (Pl, o) => { const id = Pl.id, st = o.st, r = o.r ?? 7;
  const [d1, T] = tones(id, 'a', st, o.tn || {}), [d2, BK] = tones(id, 'b', mix(st, '#000', .16), {...(o.tn || {}), edge:mix(st, '#fff', .12)});
  if(o.tx) T.x = BK.x = o.tx;
  const CR = mix(st, '#000', .55), hx = o.hx ?? 58, hy = o.hy ?? 40, sh = o.sh || 0, hs = o.hs || 1;
  const legs = rock([[36, 120], [47, 115], [57, 120], [59, 146], [32, 146], [34, 132]], BK, 5) + rock([[62, 119], [74, 115], [84, 121], [88, 146], [60, 146], [61, 132]], T, 5)
    + line('M66 134 l10 1', CR, 1.3, .7);
  const T0 = o.torso || [[28, 58 + sh], [44, 49 + sh], [61, 52 + sh], [79, 48 + sh], [96, 59 + sh], [95, 82], [88, 101], [75, 117], [56, 121], [43, 116], [33, 101], [28, 80]];
  const torso = rock(T0, T, r + 2, .84) + (o.torsoX || '');
  const headPts = (o.head || [[-16, -6], [-8, -14], [4, -16], [15, -11], [19, 3], [14, 15], [2, 19], [-11, 17], [-18, 7]]).map(([x, y]) => [hx + x * hs, hy + y * hs]);
  const brow = o.brow ?? mix(st, '#000', .25);
  const head = (o.headBack || '') + rock(headPts, T, r * .85) + (o.headMid || '')
    + P(`M${hx - 17} ${hy - 2} L${hx - 15} ${hy - 8} L${hx - 3} ${hy - 5} L${hx - 2} ${hy + .5} Q${hx - 9} ${hy - 2} ${hx - 17} ${hy - 2}Z`, brow, 1.6)
    + P(`M${hx + 15} ${hy - 1} L${hx + 13} ${hy - 7} L${hx + 1} ${hy - 5} L${hx} ${hy + .5} Q${hx + 7} ${hy - 1.6} ${hx + 15} ${hy - 1}Z`, mix(brow, '#000', .12), 1.6)
    + geye(hx - 9, hy + 4, 6, o.eye) + geye(hx + 7, hy + 4, -6, o.eye)
    + P(`M${hx - 1} ${hy + 1} L${hx + 2} ${hy + 9} Q${hx - 1} ${hy + 11} ${hx - 4} ${hy + 9}Z`, o.nose || lt(st, .08), 1.4)
    + (o.mouth ?? line(`M${hx - 7} ${hy + 15} Q${hx - 1} ${hy + 13.4} ${hx + 5} ${hy + 15}`, OL, 2.2)) + (o.headX || '');
  const front = o.front || (rock([[12, 58], [20, 48], [34, 45], [44, 54], [41, 70], [30, 77], [16, 74]], T, 7) + rock([[14, 76], [24, 72], [34, 77], [32, 97], [22, 100], [14, 95]], T, 5)
    + rock([[2, 104], [11, 95], [27, 94], [35, 103], [35, 122], [28, 134], [12, 135], [2, 126]], T, 7, .78) + line('M4 110 L12 111 M3 118 L12 119 M4 126 L12 126.6', CR, 1.4, .8) + (o.frontX || ''));
  const back = o.back || (rock([[94, 70], [104, 68], [110, 74], [109, 94], [97, 95]], BK, 5) + rock([[91, 100], [99, 92], [112, 92], [119, 102], [118, 118], [110, 128], [96, 126], [90, 114]], BK, 7, .78)
    + rock([[84, 52], [92, 46], [104, 48], [112, 58], [106, 72], [90, 72]], BK, 7) + (o.backX || ''));
  const pf = o.pf || [28, 60], pb = o.pb || [96, 62];
  const pebbles = o.pebbles ?? (C(26, 145, 2.6, T.sd, 1.3) + C(98, 145, 2.2, T.sd, 1.3) + C(104, 143, 1.6, T.sd, 1.1));
  return {svg:`${defs(d1 + d2 + (o.defs || ''))}${o.under || ''}${shadow(60, o.shw || 42)}${grp('ewb', back, pb)}${legs}${o.legX || ''}${torso}${grp('edp', head, [hx, hy + 4])}${pebbles}${grp('ewf', front, pf)}${o.over || ''}`,
    f:o.f || [18, 118], b:[104, 112], h:[hx, hy - 16], pf, pb, noHands:1}; };

/* ===== Granite Sentinel (Tank): breiter Granit, blaue Runennähte, runde Steinplatte als Schild (ewo) ===== */
EA2_BODY.rw_granitesentinel = Pl => { const id = Pl.id, st = '#8c8c96', BL = '#5aa8ff', BLl = '#bfe4ff';
  const [ds, S] = tones(id, 's', '#9a9aa4');
  const shield = `<g class="ewo">${rock([[2, 70], [14, 62], [32, 62], [42, 72], [44, 104], [38, 128], [22, 136], [6, 130], [0, 108]], S, 10, .84)}`
    + seam('M22 80 V118 M22 86 L31 94 L22 101 M22 101 L13 109', BL, BLl, 2) + crack('M8 76 l6 6 l-2 6 M36 116 l-5 6', mix('#9a9aa4', '#000', .55)) + hl('M8 72 Q16 66 28 66', .4, 1.3) + `</g>`;
  return golem(Pl, {st, eye:'#7ad8ff', r:8, defs:ds,
    torsoX:seam('M44 70 L52 82 L47 96 M80 64 L73 79 L81 92', BL, BLl, 1.6) + crack('M60 104 L64 114 M36 92 l4 6', mix(st, '#000', .55)) + hl('M34 66 Q30 80 32 94', .3, 1.1),
    headX:crack('M66 24 l3 6', mix(st, '#000', .5)),
    front:rock([[12, 58], [20, 48], [34, 45], [44, 54], [41, 70], [30, 77], [16, 74]], tones(id, 'a', st)[1], 7) + shield, pf:[28, 60], f:[20, 100]}); };

/* ===== Boulder Hurler (Werfer): sandbrauner Fels, riesiger Wurfarm hält einen Brocken über der Schulter (eww) ===== */
EA2_BODY.rw_boulderhurler = Pl => { const id = Pl.id, st = '#a08e7a';
  const [dbb, BB] = tones(id, 'k', '#8c8278', {dk:.55});
  const T = tones(id, 'a', st)[1];
  const boulder = `<g class="eww">${rock([[-4, 22], [4, 6], [20, 0], [36, 6], [42, 22], [36, 38], [20, 44], [2, 40]], BB, 12, .82)}`
    + crack('M10 14 l6 6 l-2 7 M28 30 l6 -3', mix('#8c8278', '#000', .55)) + moss([[18, 6, 2.4], [24, 5, 1.8]], '#8aa84a') + hl('M6 12 Q12 6 20 5', .5, 1.3) + `</g>`;
  const front = rock([[12, 58], [20, 48], [34, 45], [44, 54], [41, 70], [30, 77], [16, 74]], T, 7)
    + rock([[10, 46], [18, 42], [28, 48], [26, 62], [14, 64], [8, 56]], T, 5) + boulder
    + rock([[2, 34], [12, 28], [26, 30], [30, 40], [26, 50], [12, 52], [3, 46]], T, 6, .78) + line('M8 34 L9 46 M15 32 L16 49', mix(st, '#000', .5), 1.3, .8);
  return golem(Pl, {st, eye:'#ffb03a', r:8, defs:dbb, hx:60,
    torsoX:crack('M40 64 L50 78 L45 92 M82 62 L74 76 L80 90 M60 100 L64 112', mix(st, '#000', .55)) + hl('M33 64 Q30 78 32 90', .3, 1.1)
      + `<g fill="${mix(st, '#000', .3)}">${C(70, 96, 1.4, mix(st, '#000', .3), 0)}${C(48, 74, 1.2, mix(st, '#000', .3), 0)}</g>`,
    front, pf:[30, 60], f:[16, 40],
    back:rock([[94, 70], [106, 66], [114, 74], [112, 96], [98, 97]], BK(id, st), 5) + rock([[90, 100], [100, 90], [114, 90], [121, 102], [120, 120], [111, 130], [96, 128], [89, 114]], BK(id, st), 8, .78)
      + rock([[84, 52], [92, 45], [106, 47], [114, 58], [108, 73], [90, 73]], BK(id, st), 7)}); };
const BK = (id, st) => ({sf:`url(#${id}bf)`, sd:`url(#${id}bd)`, edge:mix(mix(st, '#000', .16), '#fff', .12)});

/* Boulder Hurler braucht die Hinterarm-Verläufe (b) – golem() legt sie an; Earthcaller/Boulder nutzen Pl.id + 'b...' */
/* Einschalten: Körper + Maßstab je Gegner (Maßstäbe wie bisher) */
const SC = {};
for(const [k, on] of Object.entries(REWORK_1208)) if(on && EA2_BODY['rw_' + k]) EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:'rw_' + k, ...(SC[k] ? {scale:SC[k]} : {})};
})();
