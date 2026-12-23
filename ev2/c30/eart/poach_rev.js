/* ===== 22.12. Wilderer neu gezeichnet (vom Nutzer freigegeben): Brute, Marksman (st.aim = Quarry), Cutthroat, Hedge-Witch =====
   Einbau: in ev2/c30.py NACH eart/rework_1222.js (nutzt dessen Helfer RW22):  _js += '\n' + open(_D + 'eart/poach_rev.js').read()
   Bande: jeder trägt seine Beute (Bär, Fasan und Hase, Fuchs, Hirsch und Krähe), dazu rotes Tuch mit drei Krallenrissen.
   Unverändert: Größe, viewBox, Fußpunkt, Blick nach links, Gruppen .ewf/.ewb (Arm), .eww (Waffe), .ewo (Schild), .edp (Falle), Zustand st.aim. */
(() => {
const {OL, n, mix, lt, dk, lg, rg, defs, P, C, E, limb, hl, line, leaf, grp} = EA2, {uid, form, f, sd, glow, eye, jag} = RW22;
const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const set = (k, fn) => { EBA_ART[k] = (st = {}) => { const s = fn(st || {}); return still ? s.replace(/<animate(?:Transform)?\b[^>]*\/>/g, '') : s; }; };
const wrap = b => EBA.svg(124, 150, b, '-2 -12 124 162');
const floor = (cx, rx) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5" fill="#000" opacity=".36"/>`;
const at = (x, y, r, s, b) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)})${s === 1 ? '' : ` scale(${s})`}">${b}</g>`;
const mv = (t, d, v, b) => `<g>${b}<animateTransform attributeName="transform" type="${t}" dur="${d}s" values="${v}" repeatCount="indefinite" calcMode="spline" keySplines="${v.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"/></g>`;
const RED = '#c8382e', REDD = '#7a1a1c', BONE = '#f2e6c8';
/* Bandenzeichen: drei Krallenrisse */
const claw = (x, y, s, r = 0, c = BONE) => at(x, y, r, s, [-4, 0, 4].map((d, i) => f(`M${d + 1.4} ${i === 1 ? -7 : -5.4} Q${d + 2} 0 ${d - 1.4} ${i === 1 ? 7 : 5.4} Q${d - 1.6} 0 ${d + 1.4} ${i === 1 ? -7 : -5.4}Z`, c)).join(''));
/* Arm aus einem Stück: Schulter S, Ellbogen K, Handgelenk W, halbe Breiten a/b/c; Schatten auf der rechten Seite in der Form */
const arm = (S, K, W, a, b, c, fill, inner = '', sw = 2.2) => { const nr = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / L, -(q[0] - p[0]) / L]; };
  const u = nr(S, K), w = nr(K, W), m0 = [u[0] + w[0], u[1] + w[1]], ml = Math.hypot(...m0) || 1, m = [m0[0] / ml, m0[1] / ml], ik = Math.min(2.3, 2 / ml);
  const o = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k], mid = (p, q, d, k) => o([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d, k), t = p => n(p[0]) + ' ' + n(p[1]);
  /* Knick: außen runder Ellbogen, innen eine Falte */
  const g = (W[0] - K[0]) * u[0] + (W[1] - K[1]) * u[1] > 0 ? 1 : -1, J = q => q === g ? [t(o(K, m, q * b * ik)), ''] : [t(o(K, u, q * b)), ` A${n(b)} ${n(b)} 0 0 ${q > 0 ? 1 : 0} ${t(o(K, w, q * b))}`], jp = J(1), jm = [t(o(K, w, -b)), ` A${n(b)} ${n(b)} 0 0 1 ${t(o(K, u, -b))}`];
  const d = `M${t(o(S, u, a))} Q${t(mid(S, K, u, (a + b) / 2 * 1.12))} ${jp[0]}${jp[1]} Q${t(mid(K, W, w, (b + c) / 2 * 1.14))} ${t(o(W, w, c))} L${t(o(W, w, -c))} Q${t(mid(K, W, w, -(b + c) / 2 * 1.14))} ${g < 0 ? t(o(K, m, -b * ik)) : jm[0] + jm[1]} Q${t(mid(S, K, u, -(a + b) / 2 * 1.12))} ${t(o(S, u, -a))}Z`;
  return form(d, fill, inner, sw); };
/* Faust um einen Griff: vier Finger quer, Daumen darüber; rot = Neigung des Griffs */
const fist = (p, rot, col, s = 1, m = 1) => at(p[0], p[1], rot, 1, `<g transform="scale(${n(s * m)} ${n(s)})">` + form('M-5.6 -5 Q-1 -6.8 5 -5.4 Q7.4 -2.6 6.6 1.4 Q6.4 5 4.4 6 Q0 7 -5 5.8 Q-7.4 3.6 -7 0 Q-7 -3.6 -5.6 -5Z', col, sd('M2.6 -8 Q5 0 2 8 H10 V-8Z', .16) + line('M-7 -2.2 H1.6 M-7.4 .8 H1.8 M-7 3.6 H1.4', '#3a160c', 1, .75), 1.7) + P('M5.8 -3.4 Q2.8 -5 .8 -2.6 Q-.4 0 1.8 1.2 Q4.6 1.6 6.2 0Z', col, 1.2) + '</g>');
const belt = (d, w = 6) => line(d, OL, w + 3.2) + line(d, '#5a341a', w) + line(d, '#8a5a30', w * .3, .6);
/* Fellrand: Zacken entlang einer Linie als geschlossene Form */
const fur = (pts, h, w, back, fill, inner = '', sw = 2.2) => form(`M${pts[0].join(' ')}${jag(pts, h, w)}${back}Z`, fill, inner, sw);
const tufts = (list, c, w = 1.3, op = .7) => line(list.map(([x, y, a = 0]) => `M${x} ${y} q${n(1.6 + a)} 2.4 ${n(1 + a)} 5`).join(' '), c, w, op);
/* Hexenflamme, Fuß bei 0,0 */
const flame = (x, y, s, r = 0) => at(x, y, r, s, mv('scale', 1.7, '1 1;.92 1.08;1.05 .95;.97 1.04;1 1', P('M-8 -3 Q-12 -12 -5 -20 Q-4 -15 -1 -15 Q-3 -25 4 -32 Q4 -24 8 -19 Q9 -21 9 -24 Q14 -14 9 -5 Q5 1 0 1 Q-5 1 -8 -3Z', '#4fd83a', 1.8) + f('M-5 -4 Q-7 -10 -3 -14 Q-1 -10 1 -12 Q0 -18 3 -22 Q3 -16 6 -12 Q8 -7 5 -3 Q2 0 -1 -.6 Q-4 -1 -5 -4Z', '#a8ff6a') + f('M-2 -3 Q-3 -7 0 -10 Q3 -8 3 -4 Q1 -1 -2 -3Z', '#f2ffd0')));

/* ---------------- POACHER BRUTE (Tank): Bärenschädel-Haube, nackter Bauch unter Lederweste, Rundschild, Nagelkeule ---------------- */
set('poachbrute', () => { const u = uid(), SK = `url(#${u}s)`, FU = `url(#${u}f)`, FD = '#4a2a18', skF = '#e0a27c';
  const d = defs(lg(u + 's', '#eab08a', '#c47f58', false) + lg(u + 'f', '#9a6438', '#6a3e22', true, '#472614') + lg(u + 'v', '#7a5030', '#4a2c18', false) + lg(u + 'p', '#5c5660', '#322e38') + lg(u + 'w', '#c08a50', '#7a4c26', false, '#4e2e16')
    + lg(u + 'r', '#dc4a3a', RED, true, REDD) + rg(u + 'i', '#e4e8f0', '#6a7080', .35, .3, .8) + lg(u + 'b', '#a4522a', '#6a2c14') + lg(u + 'pl', '#b87c46', '#8a5830', false, '#5c3618'));
  const back = form('M30 52 Q10 78 23 117 L28 116 L31 129 L36 123 L42 134 L52 126 H76 L84 135 L90 125 L99 130 L102 118 L109 120 Q112 80 92 52Z', FD, sd('M80 50 Q104 80 100 136 H116 V50Z', .3) + tufts([[22, 100], [26, 112], [98, 98], [94, 114], [104, 108]], '#7a4a2a'), 2.2);
  const leg = (x, m) => form(`M${x - 11} 112 L${x + 11} 112 L${x + 10} 136 H${x - 10}Z`, `url(#${u}p)`, sd(`M${x + 3} 110 H${x + 14} V138 H${x + 4}Z`, .28), 2.2)
    + form(`M${x - 11} 135 H${x + 11} L${x + 12} 146.6 H${x - 17} Q${x - 18} 139.6 ${x - 11} 138Z`, '#4a2e1c', sd(`M${x - 18} 143.4 H${x + 14} V148 H${x - 18}Z`, .4), 2.2)
    + form(`M${x - 12.6} 128 Q${x} 124 ${x + 12.6} 128 L${x + 14} 138 L${x + 8} 135.4 L${x + 4} 140 L${x - 1} 136 L${x - 6} 140 L${x - 9} 135.4 L${x - 14.4} 138Z`, FU, sd(`M${x + 4} 124 H${x + 16} V142 H${x + 5}Z`, .22), 2);
  const torso = form('M24 64 Q36 50 60 50 Q86 50 97 64 Q106 92 97 119 Q78 128 60 128 Q40 128 24 119 Q15 92 24 64Z', SK,
      sd('M78 48 Q96 88 76 130 H110 V48Z', .2) + line('M44 80 Q51 85 58 81 M63 81 Q71 85 78 80', '#8a4c30', 1.7, .7) + line('M60 103 q-2 2.4 0 4.4', '#7a3e24', 2, .8) + line('M54 88 l1.6 4 M60 86 v4.6 M66 88 l-1.6 4 M57 93 l1 3.4 M63 93 l-1 3.4', '#7a3018', 1.3, .6)
      + form('M10 50 H44 Q34 88 42 132 H8Z', `url(#${u}v)`, sd('M36 50 Q26 90 34 132 H46 V50Z', .16), 2) + form('M112 50 H78 Q90 88 80 132 H114Z', '#4e2f1a', sd('M100 50 V132 H116 V50Z', .3), 2)
      + `<path d="M39 62 Q32 90 38 120 M84 62 Q92 90 85 120" stroke="#c89a62" stroke-width="1.2" stroke-dasharray="2.6 2.8" fill="none" opacity=".75"/>`, 2.5);
  const sash = form('M19 109 Q58 121 101 109 L99 123 Q60 134 21 123Z', `url(#${u}r)`, sd('M80 104 H106 V136 H76Z', .22) + line('M26 116 Q60 126 96 116', '#7a1a1c', 1.1, .6), 2.2) + form('M50 120 L70 120 L69 140 L64 136 L60 143 L55 136 L51 140Z', `url(#${u}r)`, sd('M62 118 H74 V146 H63Z', .2), 2) + claw(60, 129, .74, 6);
  /* Bärenfalle am Gürtel */
  const trap = [0, 1, 2].map(i => E(93.4 + i * 2.6, 113.4 + i * 4.2, 1.9, 2.7, 'none', 0, ` stroke="${OL}" stroke-width="3.6"`) + E(93.4 + i * 2.6, 113.4 + i * 4.2, 1.9, 2.7, 'none', 0, ' stroke="#98a0ae" stroke-width="1.5"')).join('') + at(101, 130, 12, 1, P('M-12.6 -3 Q-15.4 0 -12.6 3 H12.6 Q15.4 0 12.6 -3Z', '#6a7180', 1.6) + C(0, 0, 10, '#98a0ae', 2) + C(0, 0, 6.6, '#1c1614', 0) + [...Array(8)].map((_, i) => at(0, 0, i * 45 + 22, 1, `<path d="M-1.8 -7 L0 -2.9 L1.8 -7Z" fill="#f2f4f8"/>`)).join('') + C(0, 0, 7.4, 'none', 0, ` stroke="${OL}" stroke-width="1.1"`) + C(0, 0, 1.7, '#98a0ae', 0));
  /* Nagelkeule, Griff in der hinteren Faust */
  const H = [108, 79], R = -3, nail = (x, y, a) => at(x, y, a, 1, P('M-1.8 1.4 L0 -6.4 L1.8 1.4Z', '#dfe4ec', 1.1));
  const club = at(H[0], H[1], R, 1, [[-8.6, -50, -86], [-8.8, -62, -76], [9, -46, 82], [10, -60, 76], [-3.6, -73.6, -18], [6, -72.6, 26]].map(q => nail(...q)).join('')
    + form('M-3 13 L-3.4 -22 Q-10 -36 -9.4 -56 Q-8 -73 1 -74 Q11 -73 11 -56 Q11 -36 3.6 -22 L3.2 13 Q0 15 -3 13Z', `url(#${u}w)`, sd('M4 -76 Q6 -40 0 16 H14 V-76Z', .2) + line('M-3.6 -32 Q-5 -50 -2.6 -64 M3 -28 Q5.4 -46 4 -60', '#4a2a12', 1.3, .65), 2.3)
    + form('M-9.4 -46 Q1 -42 10.6 -46 L10 -38.6 Q1 -35 -8.4 -38.6Z', '#7d8492', line('M-9 -44 Q1 -40 10 -44', '#c8ced8', 1, .5), 1.6) + [[-5.4, -41.6], [1, -40.6], [7, -41.6]].map(([x, y]) => C(x, y, 1.1, '#e4e8f0', .6)).join('') + C(-1, -56, 2.6, '#c8ced8', 1.3) + C(4.6, -66, 2.2, '#c8ced8', 1.2) + C(-4.6, -66.6, 2, '#c8ced8', 1.2) + P('M-4.6 11 H4.8 V16 H-4.6Z', '#5a341a', 1.4));
  const armB = arm([88, 62], [105.4, 101], [108.6, 84], 11.5, 8.6, 6.4, `url(#${u}s)`, sd('M108 60 L106 90 L96 112 H122 V60Z', .2) + line('M95 78 Q100 86 100 92', '#8a4c30', 1.4, .6)) + form('M101.4 88 Q109 91 117 89.6 L116.4 97 Q108 98.6 100 95Z', `url(#${u}r)`, '', 1.7) + claw(108.6, 93.4, .44, 4);
  const armF = arm([36, 70], [15, 86], [27, 102], 12, 9.4, 7, SK, sd('M34 60 Q30 88 20 100 L36 104 V60Z', .16));
  /* Fellkragen mit Pranken über den Schultern (über beiden Armansätzen) */
  const mantle = form('M36 36 Q24 42 14 60 Q10 70 12 79 L18 75 L21 84 L28 77 L33 83 L38 74 L45 78 L50 69 L57 73 L63 69 L70 77 L76 73 L82 81 L88 74 L95 81 L99 73 L106 76 Q108 66 102 57 Q94 42 82 36Z', FU,
    sd('M84 34 Q96 56 94 86 H112 V34Z', .26) + tufts([[24, 58], [20, 66], [32, 62], [40, 60], [88, 56], [94, 64], [82, 64], [30, 50], [86, 46]], '#3a1e0e', 1.4), 2.4);
  /* Gesicht */
  const face = form('M38 32 Q37 18 58 18 Q79 18 78 32 L77 46 Q72 60 58 61 Q43 60 39 46Z', SK, sd('M66 16 Q76 40 64 64 H84 V16Z', .2) + sd('M36 18 H80 V29 Q58 24 36 29Z', .32) + f('M39 44 Q44 41 48 45 L45 50 L39 49Z M77 44 Q72 41 68 45 L71 50 L77 49Z', '#d0604a', .4), 2.2);
  const beard = form('M38 41 Q42 46 46.4 47.6 Q52 45.4 58 48 Q64 45.4 69.6 47.6 Q74 46 78 41 Q82 56 75 66 L71 64 L70 73 L64 69 L58 79 L52 69 L46 73 L45 64 L41 66 Q34 56 38 41Z', `url(#${u}b)`, sd('M66 40 Q76 60 62 80 H86 V40Z', .22) + line('M46 53 Q46 60 48.6 66 M53 57 Q53 65 55 69 M63 57 Q63 65 61.6 70 M70 53 Q70.6 60 68 66', '#4a1c0a', 1.3, .7), 2.2)
    + form('M47.6 51.6 Q58 47.6 68.6 51.2 Q66 58.6 58 58.6 Q50 58.6 47.6 51.6Z', '#4a1210', f('M48 48 H69 L68.4 53 Q58 50.6 48.4 53.2Z', '#f4e8c8') + line('M53 49 V53 M58.4 48.6 V52.4', '#6a3a20', .9, .7) + f('M62 50 h3.4 v4 h-3.4Z', '#4a1210'), 1.6);
  const feat = eye(49.4, 36.6, 5.6, 4, '#7a3e16', 1, {bc:'#5a2410', bw:1.7}) + eye(67, 36.6, 5.4, 4, '#7a3e16', -1, {bc:'#5a2410', bw:1.7})
    + form('M55.6 34.6 Q58.2 33.4 60.6 34.6 L62.2 41 Q66.4 44 63.6 47.4 Q58.4 49.6 53 47.4 Q50 44 54.2 41Z', skF, sd('M60 33 Q62 42 59 50 H70 V33Z', .14) + line('M54.4 39.8 L61.8 38.4', '#8a4028', 1.4, .8) + line('M54.6 46 q1.4 -1.4 2.6 0 M59.8 46 q1.4 -1.4 2.6 0', '#6a2a18', 1.2, .8), 1.7)
    + line('M72 41.4 L73 47.4 M69.8 44.6 l5 -1.2', '#a83a28', 1.5, .85);
  /* Bärenkopf als Haube: Fangzähne über der Stirn */
  const ear = (x, y, m) => form(`M${x - 8} ${y + 7} Q${x - 9.6} ${y - 7} ${x} ${y - 7.6} Q${x + 9.6} ${y - 7} ${x + 8} ${y + 7}Z`, FU, f(`M${x - 4} ${y + 8} Q${x - 5} ${y - 3} ${x + m} ${y - 3.4} Q${x + 5} ${y - 2} ${x + 4} ${y + 8}Z`, '#3e2012'), 2.1);
  const fang = (x, y, w, h) => P(`M${x - w} ${y} Q${x - w * .3} ${n(y + h * .7)} ${n(x)} ${y + h} Q${n(x + w * .7)} ${n(y + h * .6)} ${x + w} ${y}Z`, '#fbf2da', 1.2);
  const bear = ear(37.6, 1.6, 1) + ear(78.6, 1.6, -1) + [[45.4, 22, 2.6, 8.6], [52, 25, 1.9, 5.4], [58, 25.6, 1.9, 5.4], [64, 25, 1.9, 5.4], [70.8, 22, 2.6, 8.6]].map(q => fang(...q)).join('')
    + form('M33 38 Q27 14 38 2 Q46 -7.6 58 -7.6 Q70 -7.6 78 2 Q89 14 83 38 Q80 41 77.6 38 Q79.6 28 74.6 23.4 Q66 26.4 58 26.4 Q50 26.4 41.6 23.4 Q36.6 28 38.4 38 Q36 41 33 38Z', FU, sd('M72 -10 Q80 14 74 44 H92 V-10Z', .28) + tufts([[42, 1], [50, -5], [62, -5], [72, 0], [35, 20], [80, 20], [36, 28], [79, 28]], '#3a1e0e', 1.4), 2.4)
    + form('M45 17 Q44 6.6 58 6 Q72 6.6 71 17 Q70 23.6 58 24.4 Q46 23.6 45 17Z', '#c08e5c', sd('M62 4 Q70 14 62 26 H76 V4Z', .18) + line('M58 14 V21 M51 17.6 h.1 M53.4 20 h.1 M64.4 17.6 h.1 M62.4 20 h.1', '#5a3418', 1.4, .8), 1.8)
    + form('M52.6 8.4 Q58 5 63.4 8.4 Q63 13.4 58 14.4 Q53 13.4 52.6 8.4Z', '#1c1210', hl('M55 8.6 Q57 7.6 59 7.8', .3), 1.4)
    + f('M39.6 8 Q42 14.6 47 13 Q48.6 11.6 47.6 9.6Z M76.4 8 Q74 14.6 69 13 Q67.4 11.6 68.4 9.6Z', '#2a140a') + line('M38.8 6.8 L47.8 10.2 M77.2 6.8 L68.2 10.2', OL, 2.5);
  /* Rundschild */
  const X = 28, Y = 99, S = 25.4, shield = C(X, Y, S, '#7d8492', 2.5) + C(X, Y, S - 4.4, OL, 0) + `<clipPath id="${u}c"><circle cx="${X}" cy="${Y}" r="${S - 5.6}"/></clipPath><g clip-path="url(#${u}c)"><rect x="0" y="70" width="60" height="60" fill="url(#${u}pl)"/>`
    + line(`M${X - 13} 70 V128 M${X - 4.6} 70 V128 M${X + 4.6} 70 V128 M${X + 13} 70 V128`, '#4a2a12', 1.5, .85) + f(`M${X - 22} ${Y - 11} Q${X} ${Y - 17} ${X + 22} ${Y - 9} V${Y + 10} Q${X} ${Y + 17} ${X - 22} ${Y + 12}Z`, RED, .92) + line(`M${X - 22} ${Y - 11} Q${X} ${Y - 17} ${X + 22} ${Y - 9} M${X + 22} ${Y + 10} Q${X} ${Y + 17} ${X - 22} ${Y + 12}`, REDD, 1.3)
    + claw(X, Y, 1.75, 4) + sd(`M${X + 8} 70 Q${X + 17} ${Y} ${X + 2} 126 H60 V70Z`, .2) + '</g>'
    + f(`M${X - S + 1.4} ${Y} A${S - 1.4} ${S - 1.4} 0 0 1 ${X} ${Y - S + 1.4} L${X} ${Y - S + 3} A${S - 3} ${S - 3} 0 0 0 ${X - S + 3} ${Y}Z`, '#d4dae4', .55)
    + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4 + .2; return C(X + Math.cos(a) * (S - 2.6), Y + Math.sin(a) * (S - 2.6), 1.5, '#e4e8f0', .8); }).join('') + line(`M${X - 17} ${Y - 14} l5 7 M${X + 9} ${Y + 16} l-3 -6`, '#2a140a', 1.5, .8);
  return wrap(d + floor(58, 46) + back + leg(43) + leg(78) + torso + sash + grp('edp', trap, [96, 116]) + grp('ewb', grp('eww', club) + armB + fist(H, R, skF, 1.2), [88, 68]) + armF + mantle + face + beard + feat + bear + grp('ewo', shield, [30, 70])); });

/* ---------------- POACHER MARKSMAN (Bogenschütze): lang und schmal, Blätterumhang, Langbogen, Köcher, Hase am Gürtel ---------------- */
set('poacharcher', st => { const u = uid(), aim = !!st.aim, G = `url(#${u}g)`, SK = `url(#${u}s)`, LE = `url(#${u}l)`, skF = '#e8b48e';
  const d = defs(lg(u + 'g', '#7aa844', '#4c7a30', true, '#2c5226') + lg(u + 't', '#9a7a4a', '#6a4e2c', false) + lg(u + 's', '#f0be98', '#cc8a62', false) + lg(u + 'l', '#9a6436', '#5c381c') + lg(u + 'p', '#6a5a4a', '#3a3028') + lg(u + 'w', '#d09a56', '#7a4a20') + lg(u + 'r', '#dc4a3a', RED, true, REDD)
    + glow(u + 'x', '#ff4a2a', .8) + lg(u + 'fe', '#e8a04a', '#8a4a1e'));
  const cape = form('M46 54 Q28 84 26 128 L33 122 L37 133 L44 124 L51 134 L58 126 L66 135 L73 126 L80 134 L86 124 L93 131 L97 121 L102 124 Q100 82 80 54Z', '#2e5426', sd('M76 54 Q94 86 90 136 H106 V54Z', .28) + line('M38 84 Q33 104 34 118 M88 84 Q92 104 91 118', '#1c3818', 1.5, .7), 2.2)
    + [[27, 126, 100], [44, 126, 92], [88, 127, 84], [101, 122, 76]].map(([x, y, r], i) => leaf(x, y - 3, r, .8, i % 2 ? '#c8862e' : '#8ab84a', '#2c4a1a')).join('');
  const shaft = (x, h, c) => line(`M${x} -20 V${-h}`, OL, 3.6) + line(`M${x} -20 V${-h}`, '#d8b47a', 1.7) + P(`M${x} ${-h + 9} L${x - 3.4} ${-h + 5} V${-h - 4} L${x} ${-h} L${x + 3.4} ${-h - 4} V${-h + 5}Z`, c, 1.2);
  const quiver = at(82, 74, 24, 1, shaft(-5, 41, '#f0e4c6') + shaft(5, 42, RED) + shaft(0, 46, RED) + form('M-8.6 -24 H8.6 L6.6 24 Q0 27 -6.6 24Z', LE, sd('M2 -26 H10 V28 H1Z', .24) + line('M-8 -4 H8 M-7 14 H7', '#3a200e', 1.8, .8), 2.1) + form('M-9.4 -26 H9.4 V-19 H-9.4Z', '#c8995a', '', 1.7));
  const boot = (x, dx) => form(`M${x - 7} 122 H${x + 7} L${x + 7.6} 146.6 H${x - 13} Q${x - 14} 140 ${x - 7} 138Z`, LE, sd(`M${x + 1} 120 H${x + 10} V148 H${x}Z`, .24) + sd(`M${x - 15} 144 H${x + 10} V148 H${x - 15}Z`, .35), 2.1) + form(`M${x - 8.6} 119 H${x + 8.6} L${x + 7.6} 126 H${x - 7.6}Z`, '#c08a52', '', 1.7) + line(`M${x - 6} 131 L${x + 6} 129 M${x - 6} 136 L${x + 6} 134`, '#3a200e', 1.3, .75);
  const legs = form('M44 100 L62 100 L58 124 H42Z', `url(#${u}p)`, sd('M54 98 H66 V126 H52Z', .24), 2.1) + form('M62 100 H80 L82 124 H66Z', '#4a3e34', sd('M74 98 H84 V126 H74Z', .24), 2.1) + boot(49) + boot(75);
  const torso = form('M45 60 Q62 54 80 60 Q82 78 79 92 L84 114 L76 111 L71 117 L62 112 L54 117 L48 111 L40 114 L45 92 Q42 78 45 60Z', `url(#${u}t)`, sd('M70 54 Q78 88 72 120 H90 V54Z', .24) + line('M62 60 V92', '#4a3018', 1.6, .8) + line('M58.6 66 l6.8 3 M65.4 66 l-6.8 3 M58.6 74 l6.8 3 M65.4 74 l-6.8 3 M58.6 82 l6.8 3 M65.4 82 l-6.8 3', '#e0bd84', 1.1, .8) + line('M52 98 L50 112 M72 98 L74 112', '#4a3018', 1.3, .6) + belt('M36 91 Q62 100 88 91', 5), 2.3) + form('M56.6 91 h10.8 v9.6 h-10.8Z', '#e0a83a', f('M59.6 94 h4.8 v3.8 h-4.8Z', '#5a341a'), 1.7);
  /* erlegter Hase am Gürtel */
  const HA = '#b89468', hare = at(76, 97, 0, 1, mv('rotate', 3.6, '-3;3;-3', line('M-3 -1 L-4.4 8 L-3 14 M3 -1 L4.4 8 L3 14', OL, 6) + line('M-3 -1 L-4.4 8 L-3 14 M3 -1 L4.4 8 L3 14', HA, 2.8) + form('M-3.4 32 Q-7.6 38 -5.4 47 Q-1.4 43 -.6 34Z', HA, f('M-3.4 35 Q-5.6 39 -4.8 44 Q-2.4 40 -2 35Z', '#e8b49a'), 1.6) + form('M3.4 32 Q7.6 38 5.4 47 Q1.4 43 .6 34Z', '#94714a', '', 1.6)
    + form('M-5 11 Q-8 19 -5 25 H5 Q8 19 5 11 Q0 8.6 -5 11Z', HA, sd('M2 8 Q5 18 1 27 H9 V8Z', .22) + f('M-2 12 Q-4 18 -2 24 Q1.6 18 -2 12Z', '#f0e2c6', .85), 1.8) + form('M-5 27 Q-5 22.6 0 22.6 Q5 22.6 5 27 Q5 34 0 35 Q-5 34 -5 27Z', HA, sd('M1.6 22 Q4 28 1 36 H7 V22Z', .2), 1.7) + line('M-3 27.4 l2.2 1.8 M-.8 27.4 l-2.2 1.8', OL, 1) + line('M-5 2.4 H5', OL, 4.6) + line('M-5 2.4 H5', '#8a5a30', 2.2)));
  /* Umhangkragen mit Blättern: liegt über den Armansätzen */
  const mantle = form('M50 46 Q36 52 31 68 L36 76 L42 71 L47 80 L54 73 L62 82 L70 73 L77 80 L83 71 L89 76 L94 68 Q88 52 76 46Z', G, sd('M76 44 Q88 58 84 86 H98 V44Z', .26) + line('M44 58 Q41 64 41 69 M54 62 L54 70 M70 62 L70 70 M81 58 Q84 64 84 69', '#27481c', 1.4, .7), 2.3)
    + [[36, 73, 118, 0], [47, 77, 96, 1], [62, 79, 90, 0], [77, 77, 84, 1], [90, 73, 62, 0]].map(([x, y, r, q]) => leaf(x, y - 3, r, .82, q ? '#d0902e' : '#9ac850', '#2c4a1a')).join('');
  /* Kopf: spitze Kapuze, Bandentuch, Fasanenfedern */
  const feath = (r, l, c) => at(77, 14, r, 1, mv('rotate', 3.2, '0;4;0', form(`M0 2 Q-5 ${-l * .4} 1 ${-l} Q6.4 ${-l * .5} 3 2Z`, c, line([.3, .5, .7].map(k => `M-3 ${n(-l * k)} L1.6 ${n(-l * k + 3)} L5 ${n(-l * k - .6)}`).join(' '), '#4a2410', 1.5, .75) + line(`M1.4 0 V${-l * .86}`, '#fbe6b8', .8, .8), 1.7)));
  const feathers = feath(62, 31, `url(#${u}fe)`) + feath(38, 24, '#c8542e');
  const hoodB = form('M42 48 Q36 16 56 3 Q66 -4 80 0 Q77 5 80 13 Q90 28 84 48 Q63 62 42 48Z', G, sd('M74 -6 Q84 22 76 60 H94 V-6Z', .28) + line('M58 5 Q66 1 74 3 M54 10 Q64 5 74 9', '#27481c', 1.4, .6), 2.4);
  const face = form('M46.6 30 Q46.4 17.6 61 17.4 Q76 17.6 75.6 30 L74 40 Q70 51.6 61 52 Q51 51.6 48 40Z', SK, sd('M67 14 Q74 36 64 54 H80 V14Z', .2) + sd('M44 14 H78 V26.4 Q61 20 44 26.4Z', .4), 2)
    + form('M49 41.6 Q55 45.6 58 43 Q61 41.4 64 43 Q68 45.6 73.4 41.6 Q72 50 66 53 L61.4 60 L57 53 Q51 50 49 41.6Z', '#7a4a22', sd('M65 40 Q70 50 62 62 H78 V40Z', .24), 1.8) + line(aim ? 'M57 48 H65' : 'M56.4 48.6 Q61 49.4 66 46.4', '#2a0f08', 1.9);
  const feat = (aim ? line('M49.4 32.4 Q53.6 34.8 57.8 32', OL, 2.4) + P('M47.6 28 Q53 25.4 58.6 30.4 Q53 28.8 47.6 28Z', '#5a3214', 1.5) + line('M50.6 36 q3 1.4 6 .2', '#9a5a38', 1, .7) : eye(53.4, 31.6, 5, 3.7, '#3fa030', 1, {bc:'#5a3214', bw:1.4})) + eye(69.2, 31.6, 4.9, aim ? 4.2 : 3.7, '#3fa030', -1, {bc:'#5a3214', bw:1.4})
    + form('M59.6 30.4 Q61.4 29.4 63 30.4 L64.8 38.6 Q63.6 41.4 61.2 41.6 Q58.6 41.4 57.6 38.8Z', skF, sd('M62 28 Q64 36 61.6 43 H68 V28Z', .16), 1.5);
  const hoodF = form('M42 48 Q38 20 54 7.6 Q68 4 78 14 Q88 28 82.6 48 L77 45 Q79 26 72 21 Q61 15.4 50.6 21 Q44.4 28 47.6 45Z', G, sd('M74 4 Q86 26 76 52 H92 V4Z', .22) + line('M53 13 Q62 9.4 71 13', '#c4e08a', 1.1, .35), 2.2);
  const scarf = form('M45.4 50 Q61 60 79 49.4 L81.6 56.4 Q62 69 43 57Z', `url(#${u}r)`, sd('M70 46 Q74 60 68 70 H86 V46Z', .22) + line('M48 56 Q61 63.6 77 55.4', REDD, 1.2, .7), 2.1) + claw(57.4, 59.4, .5, 82);
  /* Langbogen: Griff bei 0,0, Enden bei y -+59; q = Zug der Sehne */
  const bow = (tipx, L) => form(`M-3.6 -7 Q-13 -${n(L * .52)} ${tipx} -${L} L${tipx + 3.6} -${L - 3} Q-6 -${n(L * .5)} 3.4 -7 V7 Q-6 ${n(L * .5)} ${tipx + 3.6} ${L - 3} L${tipx} ${L} Q-13 ${n(L * .52)} -3.6 7Z`, `url(#${u}w)`, line(`M-1 -9 Q-9 -${n(L * .5)} ${tipx + 2} -${L - 4} M-1 9 Q-9 ${n(L * .5)} ${tipx + 2} ${L - 4}`, '#5a3414', 1.1, .6), 1.9)
    + [[1, -1], [1, 1]].map(([, q]) => at(tipx + 1.6, q * (L - 2), q > 0 ? 180 : 0, 1, P('M-3 2 L-2 -4 L3 -2 L2.4 3Z', BONE, 1.2))).join('') + P('M-4.4 -8.6 H4.2 V8.6 H-4.4Z', '#6a3a1c', 1.5) + [-1, 1].map(q => at(tipx * .16 - 3.7, q * L * .455, -q * 5, 1, P('M-4.6 -2.5 H4.6 V2.5 H-4.6Z', RED, 1.4))).join('');
  const str = p => line(p, OL, 2.4, .55) + line(p, '#fbf1d8', 1.1);
  const arrow = (x0, x1, y, bare) => line(`M${x0} ${y} H${x1}`, OL, 4) + line(`M${x0} ${y} H${x1}`, '#d8b47a', 2) + P(`M${x1 - 8} ${y} L${x1 + 2} ${y - 4.4} L${x1} ${y} L${x1 + 2} ${y + 4.4}Z`, '#e4e8f0', 1.4) + (bare ? '' : P(`M${x0 - 1} ${y} L${x0 - 5} ${y - 4} H${x0 + 3.6} L${x0 + 7} ${y} L${x0 + 3.6} ${y + 4} H${x0 - 5}Z`, RED, 1.3));
  const cuff = (p, r, s = 1) => at(p[0], p[1], r, s, form('M-6 -6 H6 L5 6 H-5Z', LE, line('M-6 -2 H6 M-6 2 H6', '#2e180a', 1.1, .8), 1.7));
  let armsLow, armsTop = '', body;
  if(!aim){ const B = [21, 86], A = [100, 97];
    armsLow = grp('ewf', grp('eww', at(B[0], B[1], -3, 1, str('M7 -55 V55') + bow(4.6, 58))) + arm([48, 64], [35, 86], [24, 86.6], 8, 6.4, 4.8, G, sd('M44 60 Q36 86 24 94 H50Z', .14)) + cuff([29.4, 86.6], 88, .92) + fist(B, -3, skF, 1.02), [46, 64])
      + arm([79, 64], [97, 78], [99.6, 93], 8, 6.4, 4.8, '#4c7a30', sd('M88 60 Q100 80 96 98 H110 V60Z', .2)) + cuff([99, 87], -8, .92) + at(A[0], A[1], -70, 1, arrow(26, -22, 0)) + fist(A, 20, skF, 1);
    body = armsLow + mantle; }
  else { const B = [18, 58], K = [56, 51.6];
    armsLow = grp('ewf', grp('eww', at(B[0], B[1], 0, 1, bow(9.6, 55)) ) + arm([52, 66], [40, 62], [23, 59.6], 8, 6.6, 5, G, sd('M52 62 L22 60 V70 H56Z', .16)) + cuff([31, 60.6], 96, .95) + fist([B[0], B[1] + 1.6], 0, skF, 1.04), [46, 64]);
    const top = `M${B[0] + 12} ${B[1] - 53} L${K[0] - 1} ${K[1]} L${B[0] + 12} ${B[1] + 53}`;
    armsTop = grp('ewf', arm([88, 64], [99, 49], [64, 52], 8, 6.6, 4.8, G, sd('M60 54 L98 52 L112 44 V76 H60Z', .2)) + cuff([69.4, 51.6], 88, .95) + `<circle cx="7" cy="${K[1]}" r="8" fill="url(#${u}x)"><animate attributeName="opacity" dur="1.4s" values=".45;.95;.45" repeatCount="indefinite"/></circle>` + grp('eww', str(top) + arrow(K[0] - 2, 6, K[1], 1) ) + fist(K, 90, skF, 1), [46, 64]) + form('M80 54 Q92 57 95 69 L89 76 L83 71 L77 79.6 L70 72 Q72 60 80 54Z', G, sd('M85 50 Q91 64 85 82 H98 V50Z', .24), 2.2) + leaf(89, 72, 66, .82, '#9ac850', '#2c4a1a') + leaf(77.6, 75.6, 92, .82, '#d0902e', '#2c4a1a');
    body = armsLow + mantle; }
  return wrap(d + floor(62, 36) + cape + quiver + legs + torso + hare + body + feathers + hoodB + face + feat + hoodF + scarf + armsTop); });

/* ---------------- POACHER CUTTHROAT (Assassine): tief geduckt, Fuchshaube, Bandentuch als Maske, zwei Häutemesser ---------------- */
set('poachknife', () => { const u = uid(), FX = `url(#${u}f)`, LE = `url(#${u}l)`, SK = '#d8a078', CL = `url(#${u}c)`;
  const d = defs(lg(u + 'f', '#f0913a', '#d2641e', true, '#96400f') + lg(u + 'l', '#8a5a34', '#4e2e18') + lg(u + 'c', '#5a6478', '#3a4254', false, '#272c3a') + lg(u + 'st', '#f4f8fc', '#98a4b6', false) + lg(u + 'r', '#dc4a3a', RED, true, REDD) + lg(u + 's', '#e4b08a', '#b87850', false) + glow(u + 'y', '#ffd23a', .6) + lg(u + 't', '#8f6a4c', '#6a4a34', false));
  const cape = form('M50 66 Q82 58 94 72 Q103 90 101 122 L94 117 L90 128 L82 119 L74 128 L66 118 L48 116Z', '#262b3a', sd('M86 66 Q96 98 92 140 H110 V66Z', .3), 2.2);
  const tail = at(88, 106, 0, 1, mv('rotate', 3, '-5;4;-5', form('M-4 -6 Q8 -10 18 -4 Q31 4 31 18 Q31 27 26 34 Q24 24 17 20 Q6 14 -4 6Z', FX, sd('M-4 4 Q14 10 22 24 L10 24Z', .2) + f('M14 21 Q22 20 34 12 V38 H22Z', '#fbf0dc') + tufts([[8, -3, 1], [15, 0, 1], [21, 6, 1]], '#8a3a10', 1.3), 2.1)));
  const boot = (x, r = 0) => at(x, 140, r, 1, form('M-6.6 -13 H7 L8 6.6 H-14 Q-15 .6 -7 -1.4Z', LE, sd('M2 -14 H10 V8 H1Z', .24) + sd('M-16 4 H10 V8 H-16Z', .35), 2.1) + form('M-8 -15 H8.4 L7.4 -8.6 H-7.4Z', '#b07a48', '', 1.7));
  const thigh = (S, K, W, c) => arm(S, K, W, 10.4, 8.6, 6, c, sd(`M${W[0] + 1} 90 L${K[0] + 4} 126 L${W[0] + 2} 136 H${K[0] + 26} V90Z`, .18));
  const legs = thigh([74, 108], [98, 114], [92, 132], '#5a4234') + boot(93) + thigh([52, 108], [28, 112], [36, 132], `url(#${u}t)`) + boot(36) + P('M20.6 107 Q28 102 35 107 L33.6 117 Q27 120 21.6 116Z', LE, 1.8) + line('M24 108.6 Q28 106.4 32 108.6', '#c89a62', 1.1, .6);
  const torso = form('M34 72 Q56 58 88 72 Q92 92 84 112 Q62 122 44 112 Q32 92 34 72Z', CL, sd('M74 62 Q86 92 70 122 H98 V62Z', .28) + line('M50 78 Q48 96 53 114 M76 78 Q78 96 73 114', '#1c202c', 1.5, .75) + belt('M30 78 Q58 98 94 104', 6), 2.4) + [[47, 88.4, 24], [58, 94.6, 20], [69.6, 99.4, 14]].map(([x, y, r]) => at(x, y, r, 1, P('M-2.3 1 L0 11.6 L2.3 1Z', `url(#${u}st)`, 1.3) + P('M-2.6 -8 H2.6 V1.4 H-2.6Z', '#a8662e', 1.3))).join('')
    + form('M41 106 Q62 116 87 106 L86 114.6 Q62 124 43.4 114.6Z', `url(#${u}r)`, sd('M72 100 H92 V124 H70Z', .22), 2.1) + claw(63, 115, .52, 86) + form('M44 112 L39 131 L45 128 L48.6 134 L53 115Z', `url(#${u}r)`, sd('M48 110 L46 136 H56 V110Z', .18), 1.8);
  /* Häutemesser: Griff bei 0,0, Klinge nach oben, Schneide links */
  const knife = form('M-3.6 -8 Q-13 -20 -8.6 -40 Q-1 -33 3.6 -20 L3.4 -8Z', `url(#${u}st)`, f('M-3.6 -8 Q-13 -20 -8.6 -40 Q-9.4 -22 .4 -8Z', '#fff', .55) + line('M1 -11 Q0 -22 -4.6 -31', '#66738a', 1.2, .8), 1.9) + P('M-6.4 -9.6 H6.4 V-6 H-6.4Z', '#c8923a', 1.5) + P('M-2.7 -6 H2.7 V10 H-2.7Z', '#5a341a', 1.6) + C(0, 11, 2.8, '#c8923a', 1.4);
  const wrapB = (p, r) => at(p[0], p[1], r, 1, form('M-6 -5.4 H6 L5.2 5.4 H-5.2Z', LE, line('M-6 -1.8 H6 M-6 1.8 H6', '#2e180a', 1.1, .8), 1.6));
  const B = [105, 50], A = [19, 97.6];
  const armB = arm([80, 76], [106, 78], [105.6, 56], 9, 7, 4.8, '#3a4254', sd('M90 74 Q108 80 118 50 V94 H90Z', .2)) + wrapB([106, 64], -2) + grp('eww', at(B[0], B[1], -10, 1, knife)) + fist(B, -10, SK, 1);
  const armF = arm([52, 71], [28, 82], [20, 92.4], 9.4, 7.2, 5, CL, sd('M50 80 L26 86 L18 98 L40 100Z', .2)) + wrapB([23.6, 88], 30) + grp('eww', at(A[0], A[1], -163, 1, `<g transform="scale(-1 1)">${knife}</g>`)) + fist(A, 17, SK, 1.04);
  /* Fuchspelz: Kragen über den Schultern, Kopf als Haube */
  const mantle = form('M40 52 Q26 62 25 78 L31 76 L34 85 L40 78 L46 87 L52 79 L59 88 L66 80 L73 86 L78 78 L86 84 L90 75 L97 77 Q97 62 80 52Z', FX, sd('M80 54 Q90 68 84 92 H102 V54Z', .24) + tufts([[33, 68], [40, 71], [48, 74], [76, 70], [84, 68], [68, 74]], '#8a3a10', 1.4), 2.3);
  const face = form('M37 46 Q36 32 55 32 Q74 32 73 46 L70 60 Q64 72 55 72 Q45 72 40 60Z', `url(#${u}s)`, sd('M34 30 H76 V44 Q55 38 34 44Z', .5) + sd('M62 30 Q72 52 60 74 H80 V30Z', .2), 2.1);
  const mask = form('M38.6 54 Q46 57.6 51.4 53 Q55 49.4 58.6 53 Q64 57.6 71.4 54 L69.4 65 Q64 77 55 78 Q45 77 40.6 65Z', `url(#${u}r)`, sd('M62 48 Q70 62 58 80 H78 V48Z', .24) + line('M42 60 Q48 62.6 51 60 M68 60 Q62 62.6 59 60 M55 53 V58', REDD, 1.2, .7), 2.1) + claw(55, 68, .72, 6);
  const eyes = `<ellipse cx="46.6" cy="48" rx="9" ry="7" fill="url(#${u}y)"/><ellipse cx="63.8" cy="48" rx="9" ry="7" fill="url(#${u}y)"/>` + eye(46.8, 48, 5.6, 3.7, '#ffc21a', 1, {bc:'#3a1c10', bw:1.6, white:'#fff2b0'}) + eye(63.8, 48, 5.4, 3.7, '#ffc21a', -1, {bc:'#3a1c10', bw:1.6, white:'#fff2b0'});
  const ear = (x, m) => `<g transform="translate(${x} 24) scale(${m} 1)">` + form('M-9 8 Q-12 -10 -8 -23 Q4 -14 9 4Z', FX, f('M-6 8 Q-8.6 -6 -6.4 -15 Q1 -8 4.6 5Z', '#4a2214') + f('M-12 -24 H4 L-1 -13 Q-7 -15 -12 -13Z', '#2a1a16'), 2.1) + '</g>';
  const fox = ear(38, 1) + ear(72.4, -1) + [[47, 41, 1.9, 5], [63, 41, 1.9, 5]].map(([x, y, w, h]) => P(`M${x - w} ${y} L${x} ${y + h} L${x + w} ${y}Z`, '#fbf2da', 1.2)).join('')
    + form('M33 62 Q25 48 29 37 Q33 23 45 19 Q55 16.4 65 19 Q77 23 81 37 Q85 48 77.4 62 Q74.6 58 74.6 51 Q74 44 68 40.6 L42 40.6 Q36 44 35.6 51 Q35.6 58 33 62Z', FX, sd('M69 14 Q80 36 74 66 H90 V14Z', .24) + f('M26 40 Q34 38 38 43 Q34 52 34 64 H24Z M84 40 Q76 38 72 43 Q76 52 76 64 H86Z', '#fbf0dc', .92) + tufts([[43, 21], [50, 19], [59, 19], [67, 21], [34, 30], [75, 30]], '#8a3a10', 1.4), 2.3)
    + form('M44.6 41.6 Q42 34 47 29 Q50 24 55 24 Q60 24 63 29 Q68 34 65.4 41.6 Q60 45.4 55 45.4 Q50 45.4 44.6 41.6Z', '#fbf0dc', f('M46 24 H64 L58.6 35 Q55 32.6 51.4 35Z', '#e87c2c') + sd('M58 22 Q66 34 60 48 H70 V22Z', .14) + line('M55 40 V45', '#6a3a20', 1.3, .8), 1.8)
    + form('M51 36.4 Q55 33.8 59 36.4 Q58.6 40.8 55 41.6 Q51.4 40.8 51 36.4Z', '#1c1210', hl('M53 36.6 Q54.4 35.8 56 36', .3), 1.4) + f('M35.6 28.6 Q38.4 34.4 43.6 33.4 Q45 32 44.6 30.6Z M74.4 28.6 Q71.6 34.4 66.4 33.4 Q65 32 65.4 30.6Z', '#2a140a') + line('M34.8 27.2 L45 31.4 M75.2 27.2 L65 31.4', OL, 2.4);
  return wrap(d + floor(63, 46) + cape + tail + grp('ewb', armB, [82, 76]) + legs + torso + grp('ewf', armF, [46, 78]) + mantle + face + eyes + mask + fox); });

/* ---------------- POACHER HEDGE-WITCH (Hexe): bucklige Alte im Krähenfeder-Umhang, Hirschschädel-Stab mit grüner Flamme ---------------- */
set('poachhex', () => { const u = uid(), PU = `url(#${u}p)`, SK = `url(#${u}s)`, skF = '#dcbc94';
  const d = defs(lg(u + 'p', '#8a5aa0', '#5e3676', true, '#381c4c') + lg(u + 's', '#ead0a8', '#b8906a', false) + lg(u + 'k', '#8a7a52', '#5a4c32', true, '#383022') + lg(u + 'w', '#a87a4c', '#5a3a20', false) + lg(u + 'b', '#fdf5e0', '#c4ae84') + lg(u + 'r', '#dc4a3a', RED, true, REDD) + lg(u + 'c', '#4a4a62', '#23222f') + lg(u + 'h', '#f0f0ea', '#a8a8a4') + glow(u + 'g', '#7aff4a', .75));
  const skirt = form('M38 82 Q62 72 90 82 Q98 108 104 138 L97 135 L93 144 L85 137 L77 146 L68 138 L60 146 L52 138 L44 145 L37 137 L28 140 Q32 108 38 82Z', `url(#${u}k)`, sd('M80 74 Q94 108 86 148 H110 V74Z', .3) + belt('M24 97 Q64 112 108 97', 5) + line('M50 108 Q46 120 45 136 M66 110 V136 M83 109 Q86 122 87 134', '#2a2216', 1.6, .7), 2.4)
    + form('M70 116 h14 l1 13 h-15Z', '#6a7a3a', '', 1.5) + form('M43 121 l12 -1 v12 h-14Z', '#a0602c', '', 1.5) + `<path d="M71.6 118 h11 l.8 9.6 h-11.6Z M44.6 122.8 l9 -.8 v8.4 h-10.4Z" stroke="#f0dcae" stroke-width="1" stroke-dasharray="2 2" fill="none" opacity=".85"/>`;
  const feet = form('M40 138 Q30 139 27 146.6 H50 V138Z', '#4a2e1c', '', 2) + form('M74 138 L72 146.6 H92 Q92 140 84 138Z', '#4a2e1c', '', 2);
  /* Krähenfedern: Buckel und Umhang */
  const feather = (x, y, r, l = 20, w = 4.6) => at(x, y, r, 1, form(`M0 0 Q${-w} ${n(l * .4)} ${n(-w * .5)} ${n(l * .8)} L.6 ${l} Q${w * 1.1} ${n(l * .7)} ${w * .8} ${n(l * .3)} Q${w * .4} 0 0 0Z`, `url(#${u}c)`, line(`M.4 2 V${n(l * .86)}`, '#8a8ab0', .9, .55), 1.6));
  const cloak = form('M46 58 Q56 38 78 40 Q98 44 100 70 Q100 84 92 98 L40 100 Q34 76 46 58Z', '#2a2838', '', 2.2) + [[40, 88, 14], [51, 92, 6], [63, 93, 0], [75, 92, -6], [87, 90, -10]].map(([x, y, r]) => feather(x, y, r, 24, 5.4)).join('')
    + [[84, 46, -26], [92, 56, -30], [96, 66, -24]].map(([x, y, r]) => feather(x, y, r, 19, 5)).join('');
  const shawl = form('M42 56 Q54 40 76 42 Q92 46 95 66 L89 74 L82 70 L76 80 L68 74 L60 83 L52 75 L44 81 L38 73 L32 76 Q34 64 42 56Z', PU, sd('M76 40 Q88 58 80 84 H100 V40Z', .28) + line('M46 62 Q43 70 44 74 M60 66 V76 M74 62 Q77 70 76 74 M84 54 Q87 60 87 66', '#2a1238', 1.5, .7), 2.3);
  const fringe = [[43, 74, 20], [84, 72, -12], [52, 76, 11], [76, 76, -7], [60, 78, 4], [68, 78, -2]].map(([x, y, r]) => feather(x, y, r, 19.5, 5.4)).join('');
  const sash = form('M58 101 Q66 107 74 102 L77 122 L71 118 L66 125 L61 118 L55 121Z', `url(#${u}r)`, sd('M67 98 L69 128 H80 V98Z', .2), 2) + claw(66, 111.6, .62, 6)
    + at(86, 106, 0, 1, mv('rotate', 3.4, '4;-4;4', line('M0 -2 V5', '#3a2010', 1.6) + P('M-3.4 4.4 A2.3 2.3 0 0 1 0 5.6 A2.3 2.3 0 0 1 3.4 4.4 A2 2 0 0 1 2 8 V15 A2.1 2.1 0 1 1 0 17 A2.1 2.1 0 1 1 -2 15 V8 A2 2 0 0 1 -3.4 4.4Z', BONE, 1.4)))
    + at(46, 107, 0, 1, mv('rotate', 3.9, '-4;4;-4', line('M0 -2 V4', '#3a2010', 1.6) + form('M-3.4 7 Q-3.6 3 0 3 Q3.6 3 3.4 7 L7 9 L6.4 12 L3 11.4 L4.6 20 H1.4 L0 16 L-1.4 20 H-4.6 L-3 11.4 L-6.4 12 L-7 9Z', '#d8b464', line('M-3 10 H3 M-1.6 6.4 h.1 M1.6 6.4 h.1', '#4a2a10', 1.3), 1.5) + P('M-3.6 9.2 H3.6 V11.6 H-3.6Z', RED, 1)));
  /* Kopf weit vorn: krumme Kapuze, wirres weißes Haar, Hakennase, ein trübes Auge */
  const hairB = form('M34 44 Q26 58 30 76 L35 70 L37 80 L43 71 L46 78 L50 66 H64 L67 78 L71 70 L76 77 L77 64 Q80 54 73 42Z', `url(#${u}h)`, sd('M62 40 Q74 58 66 82 H84 V40Z', .22) + line('M35 52 Q32 62 34 70 M41 60 L41 72 M71 52 Q74 62 72 70', '#7a7a80', 1.2, .7), 2.1);
  const face = form('M37 46 Q36 31 53 31 Q71 31 70 46 L68 56 Q62 68 53 72 Q42 68 39 57Z', SK, sd('M61 28 Q70 50 57 74 H78 V28Z', .2) + sd('M34 28 H74 V40 Q53 34 34 40Z', .4) + line('M41 54 q-1 3 1 6 M65.6 53 q1.4 3 0 6 M46 40 q7 -2.4 14 0', '#8a6444', 1.1, .75), 2.1);
  const feat = eye(45.4, 47, 5.4, 4.4, '#5fd83a', 1, {bc:'#c8c8c4', bw:1.4}) + eye(62, 47, 5, 3.4, '#c4ccc8', -1, {bc:'#c8c8c4', bw:1.4, white:'#e8e8dc'}).replace('#120608', '#8f9b96') 
    + form('M44 61 Q52 65 62.4 59.6 Q60 67.6 53 68 Q46.4 67 44 61Z', '#3a0c14', P('M48.6 61.6 l1.4 4 l2 -3.4Z', '#f0dfa8', .8) + P('M54.6 67.4 l1.5 -3.8 l2 3.2Z', '#f0dfa8', .8), 1.6)
    + form('M52 44.4 Q54 43.4 55.8 44.6 Q57.6 50 57.8 54 Q58 57 55 56.8 Q52 62.6 47.4 62 Q47.6 58.6 49.4 55.6 Q51.6 50 52 44.4Z', skF, sd('M54.6 42 Q57 52 50 63 H62 V42Z', .14) + C(51.6, 53.6, 1.3, '#9a5a3a', 0), 1.7) + C(63.6, 57.6, 1.3, '#9a5a3a', .8);
  const hood = [[74, 22, 196], [79, 27, 222], [70, 18, 172]].map(([x, y, r], i) => feather(x, y, r, 25 - i * 2, 4.6)).join('') + form('M33.4 52 Q29 30 43 19 Q52 11 68 9 Q82 6 90 14 Q82 15 80 22 Q80 40 73.6 52 Q72 40 65 36 Q53 32 42 37.4 Q35.6 42 33.4 52Z', PU, sd('M72 4 Q78 26 68 54 H94 V4Z', .28) + line('M46 24 Q58 16 72 16 M40 33 Q54 25 70 29', '#2a1238', 1.4, .6) + line('M44 21.6 Q52 15 62 13', '#c8a0dc', 1.1, .35), 2.4)
    + form('M37.4 37 Q53 27 71 35.6 L72.4 41 Q53 33 36 42.4Z', `url(#${u}r)`, '', 1.8) + claw(53, 34.2, .36, 84);
  /* Stab */
  const X = 17, ant = m => `<g transform="translate(${X} 16) scale(${m * .84} 1)">` + limb('M5 -4 Q12 -6 14 -14 Q15 -20 12 -25 M10.4 -7 Q17 -8 18 -15 M14 -14 L9.4 -19', 2.9, '#e2cfa2') + '</g>';
  const staff = form(`M${X - 2.6} 146 Q${X - 4.4} 110 ${X - 2.4} 84 Q${X - 1} 60 ${X - 3} 36 H${X + 3} Q${X + 4.4} 60 ${X + 2.8} 84 Q${X + 1.4} 110 ${X + 3} 146Z`, `url(#${u}w)`, line(`M${X} 50 Q${X + 1.6} 70 ${X} 96 M${X - 1} 104 V136`, '#3a2010', 1.1, .7), 2)
    + `<circle cx="${X}" cy="12" r="19" fill="url(#${u}g)"/>` + ant(-1) + ant(1) + flame(X, 9, .58)
    + form(`M${X - 8.6} 14 Q${X - 9} 6 ${X} 5.4 Q${X + 9} 6 ${X + 8.6} 14 Q${X + 7} 20 ${X + 5} 24 L${X + 4} 36 Q${X} 39.4 ${X - 4} 36 L${X - 5} 24 Q${X - 7} 20 ${X - 8.6} 14Z`, `url(#${u}b)`, sd(`M${X + 2} 4 Q${X + 6} 20 ${X + 1} 40 H${X + 12} V4Z`, .16) + line(`M${X} 7 V13 M${X - 1.6} 30 L${X - 1} 35 M${X + 1.6} 30 L${X + 1} 35`, '#8a7450', 1.1, .8), 2)
    + [-4.4, 4.4].map(q => P(`M${X + q - 2.7} 17 Q${X + q} 12.6 ${X + q + 2.7} 17 Q${X + q} 21.6 ${X + q - 2.7} 17Z`, '#12240c', 1.2) + C(X + q, 17, 1.4, '#8aff5a', 0)).join('')
    + form(`M${X - 5} 37 H${X + 5} V43 H${X - 5}Z`, `url(#${u}r)`, '', 1.6) + form(`M${X + 2} 42 L${X + 8} 58 L${X + 3.4} 56 L${X + 1} 60 L${X - 1} 43Z`, `url(#${u}r)`, '', 1.5) + line(`M${X - 4} 42 L${X - 7} 51`, OL, 1.5) + P(`M${X - 9.4} 50 L${X - 4.6} 50.6 L${X - 8} 60Z`, BONE, 1.3);
  const F = [X, 88], sleeve = (dd, sx) => form(dd, PU, sx, 2.2);
  const armF = arm([44, 72], [30, 86], [18, 88], 6, 5, 3.6, skF) + sleeve('M50 60 Q34 64 25 79 L26 97 Q36 95 42 90 L56 80Z', sd('M50 64 L36 84 L30 98 L58 92Z', .2) + line('M42 70 Q34 78 31 88', '#2a1238', 1.3, .6)) + fist(F, 0, skF, .98);
  const Q = [108, 78], armB = '' + sleeve('M78 58 Q95 66 101 84 L114 91 Q113 104 97 109 Q84 100 76 84Z', sd('M90 60 Q102 84 94 112 H118 V60Z', .22) + line('M86 74 Q95 84 98 96', '#2a1238', 1.3, .6));
  const palm = at(107.4, 88.4, 26, 1, E(0, 0, 7.4, 3, '#230f30', 1.6)) + flame(Q[0], 77, .74) + form('M104.4 84 L104 94 Q108 97 111.6 94.6 L111.4 84Z', skF, sd('M108 80 V98 H114 V80Z', .18), 1.9) + form('M99.4 77 Q100 73.6 102 74 L103.6 78 Q107 80 112 78 L114.6 73.6 Q117.4 73.6 116.6 78 Q115 86 110 88 H104.6 Q100 85 99.4 77Z', skF, line('M106 79.6 l.6 3 M109.6 79.4 l0 3', '#6a4428', 1.1, .7), 1.8);
  return wrap(d + floor(62, 42) + feet + cloak + skirt + fringe + sash + `<circle cx="108" cy="64" r="14" fill="url(#${u}g)"/>` + armB + palm + grp('ewf', grp('eww', staff) + armF, [46, 66]) + shawl + hairB + face + feat + hood); });
/* Diese Datei lädt nach ebaInstall: Bilder selbst anmelden, sonst sind die Wilderer im Kampf unsichtbar */
for(const k of ['poachbrute', 'poacharcher', 'poachknife', 'poachhex']) lazySvg(EBA_KEYS[k], () => EBA_ART[k]());
})();
