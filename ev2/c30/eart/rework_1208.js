/* === 08.12. Gegnerbilder-Rework: blockige Steingolems der Shattered Peaks neu gezeichnet (Stil wie Pebble Golem, Regel 17b) ===
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208 auf 0 setzen -> altes Bild (EA2_BODY.golem) kommt zurück.
   Eingehängt in ev2/c30.py (vor der EA2_ART_FIX-Übernahme in enemyart.py). Figuren: Felsbrocken mit abgerundeten Ecken,
   dunkle Kontur, Schattenseite, helle Kanten, leuchtende Augen mit Nase mittig, Glanzlinien. Gruppen ewf/ewb/edp/eww/ewo für enemyfx.js. */
const REWORK_1208 = {earthcaller:1, granitesentinel:1, lichengolem:1, obsidianhex:1, magmagolem:1, boulderhurler:1, avalanchegolem:1, crystalgolem:1};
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

/* ===== Earthcaller (Caster): erdbrauner Lehm-Golem mit Moos-/Grasmantel, Bernstein-Runen, Wurzelstab mit Bernstein-Kugel ===== */
EA2_BODY.rw_earthcaller = Pl => { const id = Pl.id, st = '#8e6a46', G = '#6a9a3a', GL = '#9ac85a', AM = '#ffb43a', AMl = '#ffe07a';
  const grass = (x, y, s = 1, col = G) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-5 0 Q-6 -6 -9 -9 Q-3 -7 -2 -2 Q-1 -9 1 -12 Q2 -6 1 -2 Q4 -7 8 -8 Q5 -4 5 0Z', col, 1.1)}${line('M-1 -3 Q0 -7 1 -10', lt(col, .35), .8, .7)}</g>`;
  /* Moosmantel über den Schultern, hängende Wurzeln */
  const mantle = P('M30 62 Q34 50 46 50 Q60 56 74 50 Q88 50 94 62 Q90 70 82 66 Q76 74 68 68 Q60 76 52 68 Q44 74 38 66 Q32 70 30 62Z', `url(#${id}gm)`, 2)
    + line('M36 63 Q44 66 50 62 M66 64 Q74 66 82 61', mix(G, '#000', .35), 1.2, .7) + hl('M40 54 Q50 52 56 56', .35, 1.1)
    + line('M44 70 Q43 80 46 86 M72 68 Q74 78 71 84 M58 72 Q58 78 60 82', '#5a3a1e', 1.6, .9);
  const runes = seam('M54 86 L60 80 L66 86 L60 94Z M60 94 V104', AM, AMl, 2) + seam('M40 76 l3 6 l-3 6', AM, AMl, 1.6) + seam('M82 76 l-3 6 l3 6', AM, AMl, 1.6);
  /* Wurzelstab: knorrig, Wurzelkrallen halten die Bernsteinkugel (eww, Mündung = Kugel) */
  const staff = `<g class="eww">${P('M15 146 Q12 120 16 100 Q19 78 14 56 Q11 42 14 30 L19 30 Q17 44 20 58 Q24 80 21 102 Q18 122 20 146Z', `url(#${id}wd)`, 1.8)}`
    + line('M16 120 q2 -4 0 -8 M18 74 q-2 -5 0 -9', '#3a220e', 1, .7)
    + `<circle cx="16" cy="18" r="17" fill="${AM}" opacity=".18"/><circle cx="16" cy="18" r="11" fill="${AM}" opacity=".22"/>${C(16, 18, 8.4, `url(#${id}orb)`, 1.6)}`
    + hl('M11.4 15 Q12 11 15.6 10.4', .7, 1.2)
    + P('M10 32 Q4 26 7 16 Q8 22 12 26Z M22 32 Q28 26 25 16 Q24 22 20 26Z M14 31 Q13 28 16 26 Q19 28 18 31Z', `url(#${id}wd)`, 1.3)
    + leaf(20, 40, -30, .85, GL, '#2a5a1a') + leaf(14, 46, 200, .7, G, '#2a5a1a') + `</g>`;
  const fist = `${rock([[6, 96], [14, 90], [26, 91], [30, 100], [28, 110], [18, 114], [7, 110]], {sf:`url(#${id}af)`, sd:`url(#${id}ad)`, edge:lt(st, .45)}, 6, .78)}${line('M16 93 L17 112 M22 93 L23 111', mix(st, '#000', .5), 1.3, .8)}`;
  return golem(Pl, {st, eye:AMl, r:7, hx:58, hy:40, brow:'#5a7a2a',
    defs:lg(id + 'gm', '#8ac04a', '#4a7a28') + lg(id + 'wd', '#9a6a3a', '#4a2a12', false) + rg(id + 'orb', '#fff6c8', '#d8801a', .38, .32, .8),
    under:`<ellipse cx="60" cy="144" rx="52" ry="7" fill="${AM}" opacity=".12"/>`,
    torsoX:runes + mantle + grass(40, 52, .9) + grass(86, 56, .8, GL) + moss([[46, 110, 1.8], [80, 104, 1.5]], GL),
    headX:P(`M42 30 Q44 18 56 18 Q66 14 74 24 Q76 30 72 30 Q66 24 58 26 Q50 24 46 32Z`, `url(#${id}gm)`, 1.8) + grass(50, 22, .8, GL) + grass(64, 20, .95) + grass(72, 26, .6, GL) + leaf(74, 26, -20, .8, GL, '#2a5a1a')
      + seam('M53 54 h10', AM, AMl, 1.4),
    mouth:'',
    front:staff + rock([[14, 58], [22, 48], [35, 46], [44, 55], [41, 70], [31, 76], [18, 73]], {sf:`url(#${id}af)`, sd:`url(#${id}ad)`, edge:lt(st, .45)}, 7)
      + rock([[18, 74], [28, 72], [34, 78], [30, 94], [20, 96], [15, 88]], {sf:`url(#${id}af)`, sd:`url(#${id}ad)`, edge:lt(st, .45)}, 5) + fist
      + moss([[26, 50, 3], [32, 49, 2.4], [20, 53, 2]], G) + grass(28, 48, .75, GL),
    pf:[30, 60], f:[16, 100],
    backX:moss([[96, 50, 2.6], [102, 51, 2]], G) + seam('M102 104 l-3 6', AM, AMl, 1.4),
    over:`<g>${C(30, 138, 1.6, AM, 0, ' opacity=".7"')}${C(92, 134, 1.3, AM, 0, ' opacity=".6"')}</g>`}); };

/* ===== Granite Sentinel (Tank): breiter Granit, blaue Runennähte, runde Steinplatte als Schild (ewo) ===== */
EA2_BODY.rw_granitesentinel = Pl => { const id = Pl.id, st = '#8c8c96', BL = '#5aa8ff', BLl = '#bfe4ff';
  const [ds, S] = tones(id, 's', '#9a9aa4');
  const shield = `<g class="ewo">${rock([[2, 70], [14, 62], [32, 62], [42, 72], [44, 104], [38, 128], [22, 136], [6, 130], [0, 108]], S, 10, .84)}`
    + seam('M22 80 V118 M22 86 L31 94 L22 101 M22 101 L13 109', BL, BLl, 2) + crack('M8 76 l6 6 l-2 6 M36 116 l-5 6', mix('#9a9aa4', '#000', .55)) + hl('M8 72 Q16 66 28 66', .4, 1.3) + `</g>`;
  return golem(Pl, {st, eye:'#7ad8ff', r:8, defs:ds,
    torsoX:seam('M44 70 L52 82 L47 96 M80 64 L73 79 L81 92', BL, BLl, 1.6) + crack('M60 104 L64 114 M36 92 l4 6', mix(st, '#000', .55)) + hl('M34 66 Q30 80 32 94', .3, 1.1),
    headX:crack('M66 24 l3 6', mix(st, '#000', .5)),
    front:rock([[12, 58], [20, 48], [34, 45], [44, 54], [41, 70], [30, 77], [16, 74]], tones(id, 'a', st)[1], 7) + shield, pf:[28, 60], f:[20, 100]}); };

/* ===== Lichen Golem: grauer Fels, dick mit Flechten/Moos bewachsen, Pilzchen, hängendes Moos ===== */
EA2_BODY.rw_lichengolem = Pl => { const id = Pl.id, st = '#8c8c80', G = '#7aa84a', GL = '#c8e07a';
  const shroom = (x, y, s, col = '#e0a85a') => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-1.6 0 V-5 H1.6 V0Z', '#efe6cc', 1)}${P('M-6 -5 Q-6 -11 0 -11 Q6 -11 6 -5Z', col, 1.2)}${C(-2, -8, .9, '#fff3d0', 0)}${C(2.2, -7, .7, '#fff3d0', 0)}</g>`;
  const drip = (x, y, L) => `<path d="M${x} ${y} q-2 ${L * .5} 0 ${L}" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x} ${y} q-2 ${L * .5} 0 ${L}" stroke="${G}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  return golem(Pl, {st, eye:'#c8ff7a', r:9, hy:41, brow:'#5a7a3a',
    torsoX:moss([[38, 62, 4.6], [46, 58, 3.6], [34, 70, 3], [84, 60, 3.6], [90, 66, 2.6], [70, 104, 3.4], [76, 100, 2.6], [46, 106, 2.4]], G) + moss([[58, 80, 2.6], [64, 86, 2], [52, 88, 1.6]], GL)
      + drip(40, 66, 10) + drip(86, 68, 8) + shroom(44, 56, .9) + shroom(88, 58, .7, '#d8784a'),
    headX:moss([[50, 26, 3.4], [58, 24, 4], [66, 26, 3], [72, 30, 2.2]], G) + moss([[55, 22, 1.6], [62, 21.5, 1.4]], GL) + shroom(64, 22, .8),
    frontX:moss([[24, 48, 3.4], [31, 47, 2.6], [18, 51, 2.2], [10, 104, 2.4]], G) + drip(16, 74, 8),
    backX:moss([[96, 50, 3], [104, 52, 2.4]], G) + moss([[112, 104, 2]], GL)}); };

/* ===== Obsidian Hexstone (Warlock): schwarzes Vulkanglas, kantige Facetten, violette Fluchnähte, Glasglanz, schwebende Hex-Splitter ===== */
EA2_BODY.rw_obsidianhex = Pl => { const id = Pl.id, st = '#3a3550', PU = '#c84aff', PUl = '#f0b8ff';
  const tx = (pts, inner, cx, cy) => { const a = inner[0], b = inner[Math.floor(inner.length / 2)];
    return line(`M${n(a[0] + (cx - a[0]) * .3)} ${n(a[1] + (cy - a[1]) * .3)} L${n(cx)} ${n(cy)} L${n(b[0] + (cx - b[0]) * .4)} ${n(b[1] + (cy - b[1]) * .4)}`, '#000', 1.1, .35); };
  const shard = (x, y, rot, h, w = 4) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P(`M${-w} 0 L${-w * .6} ${-h * .65} L0 ${-h} L${w * .7} ${-h * .6} L${w} 0Z`, `url(#${id}sh)`, 1.4)}${line(`M0 ${-h} L${-w * .2} -1`, PUl, .9, .55)}</g>`;
  const fl = (x, y, s, dur) => `<g transform="translate(${x} ${y}) scale(${s})"><g>${P('M0 -7 L4 0 L0 7 L-4 0Z', `url(#${id}sh)`, 1.2)}${line('M0 -5 V5', PUl, .8, .7)}<animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="${dur}s" repeatCount="indefinite"/></g></g>`;
  return golem(Pl, {st, eye:'#e08aff', r:3, tn:{lt:.2, edge:'#b8a8e0', eo:.9}, tx, brow:'#22202e', nose:'#4a4462',
    defs:lg(id + 'sh', '#e8b8ff', '#7a2ab8', true, '#3a1060'),
    torsoX:seam('M42 66 L50 80 L44 96 M80 62 L72 78 L80 94 M60 98 L62 112', PU, PUl, 1.6) + hl('M33 62 L30 84', .55, 1.4) + hl('M48 52 L58 54', .5, 1.2)
      + `<circle cx="60" cy="84" r="9" fill="${PU}" opacity=".25"/>` + seam('M60 77 L66 84 L60 91 L54 84Z', PU, PUl, 1.6),
    headX:shard(48, 26, -18, 11) + shard(60, 23, 0, 14) + shard(71, 26, 20, 10) + hl('M46 30 L52 24', .55, 1.2),
    frontX:shard(22, 50, -30, 12) + shard(32, 46, -8, 9) + hl('M6 108 L10 100', .5, 1.2),
    backX:shard(98, 50, 26, 11) + shard(106, 56, 40, 8),
    over:fl(8, 40, 1, 2.2) + fl(112, 34, .8, 2.8) + fl(104, 82, .7, 2.5)}); };

/* ===== Magma Golem: dunkler Basalt mit glühenden Lavanähten, Lava schimmert zwischen den Brocken, glühender Kopfscheitel ===== */
EA2_BODY.rw_magmagolem = Pl => { const id = Pl.id, st = '#4e3228', OR = '#ff7a1a', YE = '#ffcf3a';
  const ember = (x, y, r, dur, dl) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${YE}" opacity="0"><animate attributeName="cy" values="${y};${y - 18}" dur="${dur}s" begin="${dl}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${dl}s" repeatCount="indefinite"/></circle>`;
  /* Lava unter den Brocken: glühende Silhouette, die an den Fugen durchscheint */
  const under = `<path d="M36 62 Q60 48 88 62 L86 96 Q60 114 38 96Z" fill="${OR}" stroke="${OL}" stroke-width="2.4"/><path d="M40 66 Q60 54 84 66 L82 94 Q60 110 42 94Z" fill="${YE}" opacity=".55"/>`;
  return golem(Pl, {st, eye:'#ffe07a', r:7, tn:{lt:.1, dk:.6, edge:'#a8705a'}, brow:'#2a1a14', nose:'#5e3c30',
    defs:rg(id + 'lv', '#fff2a0', OR, .5, .5, .7),
    under:`<ellipse cx="60" cy="144" rx="50" ry="8" fill="${OR}" opacity=".22"/>` + under,
    torso:[[30, 60], [44, 50], [60, 53], [78, 48], [94, 60], [93, 82], [86, 100], [74, 115], [57, 119], [44, 114], [35, 100], [30, 81]],
    torsoX:seam('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94 M58 98 L62 110 M52 80 H70', OR, YE, 2.4) + `<circle cx="60" cy="86" r="7" fill="url(#${id}lv)" stroke="${OL}" stroke-width="1.6"/>`,
    headMid:P('M47 28 Q50 18 58 21 Q62 15 68 21 Q74 20 74 28 Q66 25 60 28 Q53 25 47 28Z', `url(#${id}lv)`, 1.6)
      + P('M52 27 q1 5 -1 8 q-2 -3 1 -8Z M67 27 q1.6 4 0 7 q-2 -3 0 -7Z', OR, 1),
    mouth:`<path d="M51 54 Q57 51 63 54 Q57 56.6 51 54Z" fill="${YE}" stroke="${OL}" stroke-width="1.6"/>`,
    frontX:seam('M8 112 L20 108 L26 120 M20 60 L30 66', OR, YE, 1.8),
    backX:seam('M100 104 L110 110', OR, YE, 1.6),
    over:ember(40, 46, 1.6, 1.8, 0) + ember(84, 50, 1.3, 2.2, .7) + ember(62, 20, 1.5, 1.6, 1.1) + ember(20, 96, 1.2, 2, .4)}); };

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

/* ===== Avalanche Golem: frostblauer Fels mit dicken Schneekappen, Eiszapfen, kaltem Atem ===== */
EA2_BODY.rw_avalanchegolem = Pl => { const id = Pl.id, st = '#9fb0c6', SN = `url(#${id}sn)`, IC = '#bfe8ff';
  const snow = d => P(d, SN, 1.8) + `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6" transform="translate(-.8 -.8)"/>`;
  const icicles = (pts) => pts.map(([x, y, h]) => P(`M${x - 2.4} ${y} L${x} ${y + h} L${x + 2.4} ${y}Z`, IC, 1.1)).join('');
  return golem(Pl, {st, eye:'#5ad8ff', r:8, tn:{lt:.22, edge:'#f2f8ff'}, brow:'#6a7e98', nose:'#b8c8da',
    defs:lg(id + 'sn', '#ffffff', '#d4e4f4'),
    torsoX:crack('M42 68 L50 80 L45 94 M80 64 L73 78 L80 92', '#5a6e88') + seam('M58 84 l4 -6 l4 6 l-4 6Z', '#5ad8ff', '#d8f6ff', 1.4)
      + snow('M28 62 Q30 50 42 50 Q50 46 58 52 Q66 46 76 50 Q90 48 96 60 Q92 66 86 62 Q80 68 72 62 Q64 68 56 62 Q48 68 40 62 Q34 68 28 62Z')
      + icicles([[36, 64, 7], [46, 65, 9], [62, 65, 6], [74, 64, 10], [88, 63, 7]]),
    headX:snow('M40 30 Q40 18 52 18 Q58 12 66 17 Q76 16 78 28 Q72 25 66 28 Q58 24 50 29 Q44 26 40 30Z') + icicles([[46, 30, 5], [70, 29, 6]]),
    frontX:snow('M10 58 Q12 46 24 46 Q32 42 40 50 Q44 56 38 58 Q30 54 22 58 Q16 54 10 58Z') + snow('M2 104 Q4 94 14 94 Q24 90 32 98 Q34 104 30 104 Q20 100 12 104 Q6 102 2 104Z') + icicles([[16, 59, 6], [30, 59, 7]]),
    backX:snow('M84 54 Q88 44 98 44 Q108 44 112 56 Q104 54 96 56 Q90 52 84 54Z'),
    over:`<g opacity=".55"><circle cx="40" cy="58" r="2.4" fill="#fff"/><circle cx="34" cy="54" r="1.6" fill="#fff"/><circle cx="28" cy="51" r="1.1" fill="#fff"/></g>`,
    pebbles:E(28, 145, 6, 1.8, '#eef6ff', 1) + C(98, 145, 2.2, '#dfeaf6', 1.1)}); };

/* ===== Crystal Golem: durchscheinender blauer Kristall, Facetten, Kristallsäulen aus Schultern und Kopf, weißes Leuchten ===== */
EA2_BODY.rw_crystalgolem = Pl => { const id = Pl.id, st = '#6abce8', CL = '#dff6ff';
  const tx = (pts, inner, cx, cy) => line(inner.filter((_, i) => i % 2 === 0).map(p => `M${n(cx)} ${n(cy)} L${n(p[0] + (cx - p[0]) * .15)} ${n(p[1] + (cy - p[1]) * .15)}`).join(' '), '#ffffff', .9, .3)
    + `<path d="M${n(inner[0][0] + 3)} ${n(inner[0][1] + 3)} L${n(cx)} ${n(cy)} L${n(inner[1][0])} ${n(inner[1][1] + 3)}Z" fill="#fff" opacity=".18"/>`;
  const col = (x, y, rot, h, w = 5) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P(`M${-w} 0 L${-w} ${-h * .72} L0 ${-h} L${w} ${-h * .72} L${w} 0Z`, `url(#${id}cr)`, 1.5)}`
    + `<path d="M0 ${-h} L${w} ${-h * .72} L${w} 0 L0 0Z" fill="#1a4a6a" opacity=".28"/>${line(`M${-w * .5} -2 L${-w * .5} ${-h * .7}`, '#fff', 1, .6)}</g>`;
  return golem(Pl, {st, eye:'#ffffff', r:3.4, tn:{lt:.3, dk:.45, edge:'#ffffff', eo:.85}, tx, brow:'#2a6a9a', nose:'#a8e0ff',
    defs:lg(id + 'cr', '#f2fcff', '#7ac8f0', false, '#3a8ac8'),
    under:`<ellipse cx="60" cy="90" rx="46" ry="52" fill="${CL}" opacity=".12"/>`,
    torsoX:`<path d="M48 70 L60 62 L72 70 L66 90 L54 90Z" fill="#fff" opacity=".22" stroke="#2a6a9a" stroke-width="1.2"/>` + seam('M60 66 L67 76 L60 86 L53 76Z', '#bfe8ff', '#ffffff', 1.2)
      + hl('M34 64 L31 86', .6, 1.4),
    headBack:col(48, 26, -16, 12, 3.6) + col(60, 24, 0, 16, 4.2) + col(71, 26, 18, 11, 3.4),
    headX:hl('M46 30 L52 24', .6, 1.2),
    frontX:hl('M5 110 L8 102', .6, 1.3), backX:'',
    under2:'', over:'',
    legX:'', pebbles:C(26, 144, 2.4, '#bfe8ff', 1.2) + P('M96 146 L99 138 L102 146Z', '#bfe8ff', 1.1),
    front:col(22, 50, -26, 18, 5) + col(32, 47, -6, 13, 4) + rock([[12, 58], [20, 48], [34, 45], [44, 54], [41, 70], [30, 77], [16, 74]], {...tones(id, 'a', st, {lt:.3, dk:.45, edge:'#fff', eo:.85})[1], x:tx}, 3.4)
      + rock([[14, 76], [24, 72], [34, 77], [32, 97], [22, 100], [14, 95]], {...tones(id, 'a', st, {lt:.3, dk:.45, edge:'#fff'})[1], x:tx}, 3)
      + rock([[2, 104], [11, 95], [27, 94], [35, 103], [35, 122], [28, 134], [12, 135], [2, 126]], {...tones(id, 'a', st, {lt:.3, dk:.45, edge:'#fff', eo:.85})[1], x:tx}, 3.4, .78) + hl('M5 110 L8 102', .6, 1.3),
    back:col(100, 50, 28, 15, 4.4) + rock([[94, 70], [104, 68], [110, 74], [109, 94], [97, 95]], {...tones(id, 'b', mix(st, '#000', .16))[1]}, 3)
      + rock([[91, 100], [99, 92], [112, 92], [119, 102], [118, 118], [110, 128], [96, 126], [90, 114]], {...tones(id, 'b', mix(st, '#000', .16))[1]}, 3.4, .78)
      + rock([[84, 52], [92, 46], [104, 48], [112, 58], [106, 72], [90, 72]], {...tones(id, 'b', mix(st, '#000', .16))[1]}, 3.4)}); };

/* Boulder Hurler braucht die Hinterarm-Verläufe (b) – golem() legt sie an; Earthcaller/Boulder nutzen Pl.id + 'b...' */
/* Einschalten: Körper + Maßstab je Gegner (Maßstäbe wie bisher) */
const SC = {lichengolem:.85, avalanchegolem:1.1};
for(const [k, on] of Object.entries(REWORK_1208)) if(on && EA2_BODY['rw_' + k]) EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:'rw_' + k, ...(SC[k] ? {scale:SC[k]} : {})};
})();
