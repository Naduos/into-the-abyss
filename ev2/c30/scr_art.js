/* ===== SCR_ART (25.12.): Szenen fuer die ueberarbeiteten Bildschirme: Edelsteinhoehle (Gem Found), Schmiede (Aufwerten), Tutorial-Bilder.
   Nur Anzeige, Zufall nur aus EVART.mk (eigener Startwert). Zeichenflaeche 1280 x 720, unten verankert (hohe Fenster: Wand laeuft nach oben weiter). Bilder werden einmal gebaut und wiederverwendet. ===== */
const SCRA = (() => {
const {mk, OL, f, crv, poly, P, L, EL, RC, G, at, union, taper} = EVART;
const X = (S, d, fill, inner = '', sw = 3, ol = OL) => P(d, fill, 0) + (inner ? `<g ${S.clip(d)}>${inner}</g>` : '') + P(d, 'none', sw, ol);
const wrap = S => { const s = S.end(0); return s.replace('preserveAspectRatio="xMidYMid slice"', 'preserveAspectRatio="xMidYMax slice" class="scr-svg"'); };
const VIO = ['#d9a8ff', '#9a55e8', '#5c2aa8'], TEA = ['#a8fff0', '#35c8c0', '#157a8a'], PNK = ['#ffb8e4', '#e8559a', '#92286c'], BLU = ['#b4dcff', '#4a94f0', '#2450a8'], GOL = ['#ffe9a0', '#f0b43a', '#9a6418'];
/* Kristall: sechseckige Saeule mit drei sichtbaren Flaechen, r = Neigung */
const crystal = (x, yb, w, h, r, c, sw = 3) => { const a = -w * .5, b = w * .5, m1 = -w * .16, m2 = w * .24, t = h * .27;
  const o = `M${f(a)} 0L${f(a)} ${f(-h + t)}L${f(w * .06)} ${f(-h)}L${f(b)} ${f(-h + t * .82)}L${f(b)} 0L${f(m2)} ${f(w * .16)}L${f(m1)} ${f(w * .18)}Z`;
  return G(P(o, c[1], 0) + P(`M${f(a)} 0L${f(a)} ${f(-h + t)}L${f(m1)} ${f(-h + t * 1.22)}L${f(m1)} ${f(w * .18)}Z`, c[0], 0) + P(`M${f(m2)} ${f(w * .16)}L${f(m2)} ${f(-h + t * 1.12)}L${f(b)} ${f(-h + t * .82)}L${f(b)} 0Z`, c[2], 0)
    + P(`M${f(a)} ${f(-h + t)}L${f(w * .06)} ${f(-h)}L${f(m1)} ${f(-h + t * 1.22)}Z`, '#fff', 0, '', 'opacity=".34"') + P(`M${f(w * .06)} ${f(-h)}L${f(b)} ${f(-h + t * .82)}L${f(m2)} ${f(-h + t * 1.12)}Z`, c[2], 0, '', 'opacity=".55"')
    + L(`M${f(m1)} ${f(w * .18)}V${f(-h + t * 1.22)}L${f(w * .06)} ${f(-h)}L${f(m2)} ${f(-h + t * 1.12)}V${f(w * .16)}M${f(m1)} ${f(-h + t * 1.22)}L${f(m2)} ${f(-h + t * 1.12)}`, OL, 1.4, .45) + P(o, 'none', sw), `translate(${f(x)} ${f(yb)}) rotate(${r})`); };
const cluster = (x, yb, z, list, ex = '') => at(x, yb, z, list.map(q => crystal(...q)).join('') + ex);
const rockTop = (S, pts, fill, sw = 3) => { const d = 'M-20 -40' + pts.map(p => `L${p[0]} ${p[1]}`).join('') + 'L1300 -40Z'; return P(d, fill, sw); };
/* Felswand aus zusammenhaengenden Dreiecksflaechen; Farbe je Flaeche nach Lage zum Licht (von oben links) */
const mesh = (S, x0, y0, x1, y1, q, cols, op) => { const nx = Math.ceil((x1 - x0) / q), ny = Math.ceil((y1 - y0) / (q * .8)), p = [], by = cols.map(() => '');
  for(let j = 0; j <= ny; j++) for(let i = 0; i <= nx; i++) p.push([x0 + (i + S.R(-.36, .36)) * q, y0 + (j + S.R(-.36, .36)) * q * .8]);
  for(let j = 0; j < ny; j++) for(let i = 0; i < nx; i++){ const k = j * (nx + 1) + i, a = p[k], b = p[k + 1], c = p[k + nx + 1], d = p[k + nx + 2], t = S.R() < .5; (t ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]]).forEach((w, n) => { by[Math.min(cols.length - 1, Math.floor(S.R() * cols.length))] += poly(w); }); }
  return by.map((d, i) => P(d, cols[i], .8, cols[i], `opacity="${op}"`)).join(''); };

/* ---------- Edelsteinhoehle ---------- */
const PX = 1137;   // Mitte des Sockels
function cave(){
  const S = mk(4711), OUT = '#0f0720';
  S.add(`<rect x="-20" y="-500" width="1320" height="1240" fill="#1c1040"/>`, `<rect x="-20" width="1320" height="720" fill="${S.V('#1c1040', [.3, '#2b1a5e'], [.62, '#3a2472'], '#1a1036')}"/>`);
  S.add(mesh(S, -60, -20, 1340, 620, 96, ['#4a3196', '#1e1146', '#3a2578', '#2a1a5c', '#5a3eae'], .42));
  /* ferner Durchgang mit tuerkisem Licht */
  S.add(S.glow(1040, 380, 300, 280, '#58e0e0', .34), S.glow(300, 420, 380, 260, '#8a5cff', .3));
  S.add(P('M930 640Q905 520 960 420Q985 330 1070 318Q1180 300 1236 392Q1276 480 1268 640Z', S.V('#3f93a8', [.5, '#2c5e8e'], '#1f2f66'), 3, OUT), P('M962 640Q950 540 996 450Q1020 380 1080 372Q1160 360 1200 430Q1236 510 1226 640Z', S.V('#8fe6e0', [.55, '#4aa8c0'], '#2c5e8e'), 0, '', 'opacity=".55"'));
  S.add([[1000, 600, 26, 90, -8], [1024, 606, 18, 60, 10], [1236, 600, 24, 96, 8], [1212, 606, 16, 56, -8]].map(q => crystal(...q, ['#8fd8e8', '#4a90b8', '#2c5a90'], 2)).join(''));
  /* Drusen in der Wand */
  [[92, 214, 1, VIO], [1010, 236, .8, GOL]].forEach(([x, y, z, c]) => S.add(at(x, y, z, P('M-34 6L-22 -20L6 -26L34 -10L30 16L4 26L-20 22Z', '#120826', 3, OUT) + S.glow(0, 0, 34, 26, c[1], .5) + G([[-13, 14, 12, 26, -20, c], [12, 14, 12, 28, 18, c], [0, 18, 14, 34, 0, c]].map(q => crystal(...q)).join('')))));
  /* Boden */
  const fl = 'M-20 596Q160 580 330 594T690 590T1010 600T1300 588V760H-20Z';
  S.add(X(S, fl, S.V('#4a3488', [.35, '#33225f'], '#160c2c'), Array.from({length:15}, (_, i) => { const x = S.R(-20, 1280), y = 612 + S.R(0, 96), w = S.R(70, 170), k = (y - 596) / 120; return P(poly([[x, y], [x + w * .5, y - 7 - 8 * k], [x + w, y + 1], [x + w * .8, y + 11 + 10 * k], [x + w * .2, y + 12 + 10 * k]]), i % 2 ? '#5a42a0' : '#281a50', 0, '', 'opacity=".5"'); }).join('') + EL(PX, 676, 230, 46, S.rad([[0, '#c79aff', .5], [1, '#c79aff', 0]])), 3.4, OUT));
  S.add(G([[0, 0, 26, 92, 0, VIO], [26, 0, 20, 62, -16, PNK], [-24, 0, 20, 58, 16, VIO]].map(q => crystal(...q)).join(''), 'translate(1198 86) rotate(180)'), '');
  /* Decke mit Tropfsteinen */
  const st = [[-20, 60], [30, 92], [52, 168], [76, 96], [150, 70], [205, 104], [226, 152], [250, 98], [340, 62], [430, 74], [470, 108], [500, 72], [640, 56], [720, 66], [756, 96], [790, 64], [900, 58], [968, 84], [992, 186], [1020, 92], [1070, 66], [1120, 74], [1150, 124], [1176, 78], [1222, 96], [1246, 210], [1276, 120], [1300, 130]];
  S.add(rockTop(S, st, S.V('#130a28', '#2c1b58'), 3.4), L('M52 168L46 90M226 152L222 92M992 186L986 84M1246 210L1240 100M1150 124L1146 76', '#5a42a0', 2.4, .7), L('M58 150L66 100M998 166L1010 100M1252 190L1266 126', '#0c0618', 3, .6));
  /* Felsen links und rechts */
  S.add(P('M-30 760V430Q10 440 26 500L52 520L60 580L98 610L104 660L150 690L156 760Z', S.H('#1d1140', '#3a2670'), 3.4, OUT), L('M20 520L34 590L74 622L86 690M52 520L30 560', '#5a42a0', 2.4, .6));
  S.add(P('M1310 760V300Q1276 330 1272 400L1252 440L1260 520L1236 560L1244 620L1216 660L1226 760Z', S.H('#3a2670', '#1d1140'), 3.4, OUT), L('M1272 402L1284 470L1262 560L1272 640M1252 440L1276 470', '#5a42a0', 2.4, .6));
  /* Kristallgruppen */
  S.add(S.glow(60, 640, 190, 150, '#c07aff', .5), cluster(64, 700, 1, [[-52, 6, 34, 110, -26, VIO], [44, 8, 32, 104, 24, PNK], [-22, 4, 42, 176, -10, VIO], [24, 8, 40, 140, 12, VIO], [0, 16, 30, 84, 2, TEA], [70, 20, 22, 54, 34, TEA]]));
  S.add(S.glow(1250, 660, 170, 130, '#5ce0e8', .5), cluster(1252, 716, .95, [[-46, 6, 28, 84, -28, BLU], [-14, 4, 40, 158, -8, TEA], [26, 6, 38, 120, 14, TEA], [0, 14, 26, 66, 0, PNK], [-62, 16, 18, 40, -38, PNK]]));
  /* Kleine Steine und Edelsteine am Boden */
  [[930, 676, 34, 16], [980, 704, 52, 22], [1024, 662, 26, 12], [186, 700, 44, 20]].forEach(q => S.add(S.rock(q[0], q[1], q[2], q[3], ['#7a60c0', '#4a3488', '#2a1a54'], {sw:2.6})));
  [[958, 682, 11, PNK], [1002, 678, 9, GOL], [1046, 700, 12, BLU], [218, 706, 10, GOL]].forEach(q => S.add(EL(q[0], q[1] + q[2], q[2] * .9, 3, '#000', 0, '', 'opacity=".4"') + S.gem(q[0], q[1], q[2], q[3], 0)));
  /* Sockel */
  S.add(S.glow(PX, 420, 190, 190, '#e2c0ff', .42), pedestal(S));
  S.add(S.motes(9, '#e8c8ff', 1000, 1270, 230, 640, 2, 1));
  return wrap(S); }
function pedestal(S){ const y = 508, st = ['#a99ac8', '#7a6a9c', '#4a3c6a', '#2c2146'];
  let g = EL(PX, 702, 132, 18, '#000', 0, '', 'opacity=".45"');
  const step = (yb, h, w, k) => X(S, `M${PX - w} ${yb}V${yb - h}H${PX + w}V${yb}Q${PX} ${yb + 10} ${PX - w} ${yb}Z`, S.H(st[0], [.3, st[1]], [.75, st[2]], st[3]), L(`M${PX - w} ${yb - h + 5}H${PX + w}`, '#d6caf0', 3, .55) + L(`M${PX - w * k} ${yb - h}v${h + 8}M${PX + w * k * .7} ${yb - h}v${h + 8}`, OL, 2, .5));
  g += step(700, 26, 116, .42) + step(676, 22, 92, .3);
  const sh = `M${PX - 58} ${y + 34}L${PX - 48} ${y + 70}Q${PX - 44} 610 ${PX - 64} 656H${PX + 64}Q${PX + 44} 610 ${PX + 48} ${y + 70}L${PX + 58} ${y + 34}Z`;
  g += X(S, sh, S.H(st[0], [.28, st[1]], [.72, st[2]], st[3]), P(`M${PX - 24} ${y + 30}Q${PX - 22} 610 ${PX - 28} 660H${PX + 24}Q${PX + 20} 610 ${PX + 22} ${y + 30}Z`, st[1], 0, '', 'opacity=".55"') + L(`M${PX - 24} ${y + 30}Q${PX - 22} 610 ${PX - 28} 660M${PX + 22} ${y + 30}Q${PX + 20} 610 ${PX + 24} 660`, OL, 2, .5) + L(`M${PX - 60} ${y + 42}H${PX + 60}`, OL, 8, .35)
    + L(`M${PX - 42} 600l6 18M${PX + 40} 580l-5 16l6 12`, OL, 2, .6));
  /* Augenrune */
  g += L(`M${PX - 13} 600Q${PX} 584 ${PX + 13} 600Q${PX} 616 ${PX - 13} 600Z`, OL, 5.5) + P(`M${PX - 13} 600Q${PX} 584 ${PX + 13} 600Q${PX} 616 ${PX - 13} 600Z`, '#2a1248', 2.4, '#d9a8ff') + P(`M${PX} 591Q${PX + 5} 600 ${PX} 609Q${PX - 5} 600 ${PX} 591Z`, '#e8c4ff', 0);
  g += step(y + 38, 20, 80, .5) + X(S, `M${PX - 88} ${y + 20}V${y + 4}H${PX + 88}V${y + 20}Q${PX} ${y + 30} ${PX - 88} ${y + 20}Z`, S.H(GOL[0], [.35, GOL[1]], GOL[2]), L(`M${PX - 88} ${y + 8}H${PX + 88}`, '#fff4c8', 2.4, .6)) + EL(PX, y + 4, 88, 15, S.V('#6a5890', '#8f80b8'), 3) + EL(PX, y + 3, 64, 10, S.rad([[0, '#ffe8ff'], [.5, '#c896ff'], [1, '#6a4a9c']]), 2.4);
  [[-60, 13], [-30, 17], [0, 18], [30, 17], [60, 13]].forEach(q => { g += EL(PX + q[0], y + q[1] - 1, 4, 4, '#a64ae0', 1.8) + EL(PX + q[0] - 1, y + q[1] - 2, 1.2, 1.2, '#fff'); });
  return g; }

/* ---------- Schmiede ---------- */
function smithy(){
  const S = mk(99), IR = ['#8c93a6', '#5b6174', '#343848'], WD = ['#a87444', '#7a4c28', '#472812'], FX = 1112;
  S.add('<rect x="-20" y="-500" width="1320" height="560" fill="#1d141f"/>', S.wall(-20, 0, 1300, 600, 46, ['#3c2c38', '#4a3843', '#2c1f2b'], {line:'#1a1018', sw:2.6}), `<rect x="-20" width="1320" height="620" fill="${S.V('rgba(14,8,18,.75)', [.4, 'rgba(14,8,18,.25)'], 'rgba(14,8,18,.1)')}"/>`);
  S.add(S.glow(FX, 450, 420, 340, '#ff8a2e', .5), S.floor(604, ['#5a3d34', '#2a1a1c'], 700, 200, {}));
  S.add(`<rect x="-20" y="604" width="1320" height="136" fill="${S.lin([[0, '#1a0f16', .75], [.6, '#1a0f16', .3], [1, '#1a0f16', 0]], 0, 0, 1, 0)}"/>`, L('M-20 604H1300', OL, 3.4));
  /* Esse: gemauerter Bogen, Rauchfang, Glut */
  const ar = `M${FX - 96} 566V470Q${FX - 96} 388 ${FX} 388Q${FX + 96} 388 ${FX + 96} 470V566Z`;
  S.add(X(S, `M${FX - 60} -60H${FX + 60}L${FX + 128} 330H${FX - 128}Z`, S.H('#6a5a66', [.4, '#54444f'], '#352733'), L(`M${FX - 99} 160H${FX + 99}M${FX - 107} 220H${FX + 107}M${FX - 120} 276H${FX + 120}M${FX - 30} 100V160M${FX + 34} 160V220M${FX - 46} 220V276M${FX + 20} 276V330M${FX + 74} 220V276`, '#22161f', 3, .8), 3.4));
  /* Deckenbalken */
  S.add(X(S, 'M-20 -40H1300V72H-20Z', S.V(WD[2], WD[1]), L('M-20 18H1300M-20 46H1300', WD[2], 3, .8), 3.4), [120, 520, 920].map(x => X(S, `M${x} -40H${x + 40}V96L${x + 20} 108L${x} 96Z`, S.H(WD[1], WD[2]), L(`M${x + 14} -40V96`, WD[2], 2.4, .8))).join(''));
  S.add(X(S, `M${FX - 150} 604V344H${FX + 150}V604Z`, S.H('#7a6470', [.5, '#5e4a56'], '#3a2a36'), S.wall(FX - 150, 344, FX + 150, 604, 34, ['#6d5763', '#80697a', '#53404c'], {line:'#281a24', sw:2.8}), 3.6), RC(FX - 162, 326, 324, 24, S.H('#9a8492', '#5a4754'), 3.4, 4), L(`M${FX - 156} 332H${FX + 154}`, '#d0bccb', 2.4, .5));
  let vo = ''; for(let i = 0; i <= 10; i++){ const a = Math.PI * (1 - i / 10), c = Math.cos(a), s = Math.sin(a), r1 = 97, r2 = 126; vo += L(`M${f(FX + c * r1)} ${f(470 - s * 82)}L${f(FX + c * r2)} ${f(470 - s * 110)}`, OL, 2.6, .8); }
  S.add(P(`M${FX - 126} 566V470Q${FX - 126} 360 ${FX} 360Q${FX + 126} 360 ${FX + 126} 470V566H${FX + 96}V470Q${FX + 96} 388 ${FX} 388Q${FX - 96} 388 ${FX - 96} 470V566Z`, S.V('#a08896', '#6a5460'), 3), vo);
  S.add(X(S, ar, S.V('#2a0c10', [.5, '#7a1f12'], '#e8641e'), S.glow(FX, 566, 130, 130, '#ffc050', .95) + S.flame(FX - 46, 552, .95) + S.flame(FX + 44, 552, 1.05) + S.flame(FX, 556, 1.55) + [-80, -56, -30, -4, 22, 48, 74].map((x, i) => P(poly([[FX + x - 17, 570], [FX + x - 12, 551 - i % 2 * 5], [FX + x + 2, 545 - i % 3 * 3], [FX + x + 15, 553], [FX + x + 18, 570]]), i % 2 ? '#3a1a1a' : '#e2521c', 2.4)).join(''), 3.4));
  S.add(RC(FX - 134, 562, 268, 22, S.H('#9a8492', '#5a4754'), 3.2, 3), L(`M${FX - 128} 567H${FX + 126}`, '#ffc88a', 2.6, .6));
  /* Amboss auf dem Holzklotz */
  const AX = 1072, AY = 610;
  S.add(EL(AX, 700, 96, 14, '#000', 0, '', 'opacity=".45"'), X(S, `M${AX - 54} 634Q${AX - 50} 668 ${AX - 60} 696Q${AX} 712 ${AX + 60} 696Q${AX + 50} 668 ${AX + 54} 634Z`, S.H(WD[0], [.45, WD[1]], WD[2]), L(`M${AX - 30} 640Q${AX - 26} 670 ${AX - 32} 702M${AX - 4} 640V706M${AX + 24} 640Q${AX + 22} 672 ${AX + 30} 702`, WD[2], 2.6, .8) + L(`M${AX - 60} 658Q${AX} 672 ${AX + 60} 658M${AX - 62} 682Q${AX} 696 ${AX + 62} 682`, '#4a4e60', 7)), EL(AX, 634, 54, 11, '#c08c58', 3));
  const an = `M${AX - 88} ${AY - 44}Q${AX - 62} ${AY - 52} ${AX - 44} ${AY - 54}H${AX + 66}V${AY - 32}H${AX + 40}Q${AX + 22} ${AY - 16} ${AX + 26} ${AY + 4}L${AX + 46} ${AY + 14}V${AY + 26}H${AX - 42}V${AY + 14}L${AX - 22} ${AY + 4}Q${AX - 18} ${AY - 14} ${AX - 40} ${AY - 26}Q${AX - 74} ${AY - 30} ${AX - 88} ${AY - 44}Z`;
  S.add(X(S, an, S.V(IR[0], [.45, IR[1]], IR[2]), P(`M${AX - 44} ${AY - 56}H${AX + 70}V${AY - 45}H${AX - 60}Z`, '#c4cada', 0) + P(`M${AX + 8} ${AY - 34}Q${AX + 2} ${AY - 8} ${AX + 10} ${AY + 30}H${AX + 70}V${AY - 34}Z`, '#1a1626', 0, '', 'opacity=".3"') + L(`M${AX + 40} ${AY - 34}Q${AX + 26} ${AY - 18} ${AX + 28} ${AY + 4}`, '#ff9a4a', 3, .7), 3.4));
  /* gluehende Klinge auf dem Amboss, Hammer lehnt am Klotz */
  S.add(S.glow(AX + 4, AY - 62, 84, 26, '#ffa040', .7), P(`M${AX - 66} ${AY - 58}L${AX - 46} ${AY - 65}H${AX + 34}V${AY - 53}H${AX - 46}Z`, S.H('#fff2b0', [.5, '#ffb03a'], '#e0501c'), 2.8), P(`M${AX + 34} ${AY - 67}H${AX + 42}V${AY - 51}H${AX + 34}Z`, IR[1], 2.6), P(`M${AX + 42} ${AY - 62}H${AX + 70}V${AY - 56}H${AX + 42}Z`, WD[1], 2.4));
  S.add(EL(1196, 700, 40, 8, '#000', 0, '', 'opacity=".4"'), G(P('M-6 -86H6L7 4H-7Z', S.H(WD[0], WD[2]), 3) + X(S, 'M-34 -122H26L34 -112V-94L26 -84H-34Z', S.V(IR[0], [.5, IR[1]], IR[2]), P('M-36 -122H30V-114H-36Z', '#c4cada', 0) + L('M-22 -122V-84', OL, 2.4, .7), 3.2) + L('M-6 -30H6M-6 -22H6M-6 -14H6', '#2c1a10', 2.6), 'translate(1196 694) rotate(14)'));
  /* Wassereimer, Barren */
  S.add(EL(970, 702, 40, 7, '#000', 0, '', 'opacity=".4"'), X(S, 'M936 646H1000L992 700Q968 708 944 700Z', S.H(WD[0], [.5, WD[1]], WD[2]), L('M952 646L956 704M968 646V706M984 646L980 704', WD[2], 2.2, .8) + L('M934 662H1002M938 688H998', '#6a7084', 6)), EL(968, 646, 32, 7, S.H('#5aa8c8', '#2c5a80'), 3));
  [[1246, 700], [1262, 686]].forEach((q, i) => S.add(P(`M${q[0] - 30} ${q[1]}L${q[0] - 22} ${q[1] - 14}H${q[0] + 20}L${q[0] + 28} ${q[1]}Z`, S.V('#d8a050', '#8a5a20'), 2.8)));
  /* Glut und Funken */
  S.add(S.motes(10, '#ffb860', 960, 1260, 240, 620, 2.2, 1));
  S.add(`<rect x="-20" width="1320" height="720" fill="${S.rad([[.5, '#0a0410', 0], [1, '#0a0410', .6]], .84, .6, .95)}"/>`);
  return wrap(S); }
/* ---------- Tutorial: Uebungsplatz (Barbar und Strohpuppe) und Lesepult ---------- */
const small = (S, h) => wrap(S).replace('viewBox="0 0 1280 720"', `viewBox="0 0 520 ${h}"`).replace('xMidYMax slice', 'xMidYMid slice');
const dummy = (S, x, yb, z) => { const ST = ['#f0cc74', '#d09a42', '#8e6026'], WD = ['#a87444', '#7a4c28', '#472812'];
  return at(x, yb, z, EL(0, 0, 40, 7, '#000', 0, '', 'opacity=".4"') + P('M-6 2V-50H6V2Z', S.H(WD[0], WD[2]), 3) + P('M-30 4L-4 -16L4 -16L30 4L22 6L0 -8L-22 6Z', WD[1], 3)
    + P('M-74 -96L-70 -108L70 -108L74 -96Z', S.V(WD[0], WD[1]), 3) + [-1, 1].map(q => P(`M${q * 74} -92L${q * 92} -84L${q * 84} -98L${q * 96} -102L${q * 83} -106L${q * 90} -118L${q * 74} -110Z`, ST[0], 2.6) + RC(q > 0 ? 62 : -72, -111, 10, 18, '#7a2430', 2.4, 2)).join('')
    + X(S, 'M-30 -120Q-42 -80 -30 -42Q0 -32 30 -42Q42 -80 30 -120Q0 -130 -30 -120Z', ST[0], P('M8 -130Q24 -80 6 -34H50V-130Z', ST[1], 0) + L('M-22 -112Q-28 -80 -22 -46M-10 -116Q-14 -80 -8 -40M4 -116V-40M16 -114Q22 -80 16 -42', ST[2], 2, .75), 3.2) + P('M-28 -42L-34 -28L-20 -36L-14 -24L-4 -36L6 -24L12 -36L24 -26L28 -42Q0 -32 -28 -42Z', ST[1], 2.8)
    + L('M-36 -58Q0 -46 36 -58M-34 -112Q0 -102 34 -112', OL, 8) + L('M-36 -58Q0 -46 36 -58M-34 -112Q0 -102 34 -112', '#b08850', 4)
    + EL(0, -82, 21, 21, '#f6ecd8', 3) + EL(0, -82, 14, 14, '#d23c3c', 0) + EL(0, -82, 8, 8, '#f6ecd8', 0) + EL(0, -82, 3.6, 3.6, '#d23c3c', 0)
    + X(S, 'M-22 -128Q-30 -164 0 -168Q30 -164 22 -128Q0 -118 -22 -128Z', '#d8b98a', P('M6 -172Q18 -146 4 -118H34V-172Z', '#a88450', 0) + L('M-22 -136Q0 -126 22 -136', '#7a2430', 6), 3.2) + L('M-14 -154l8 8M-6 -154l-8 8M7 -154l8 8M15 -154l-8 8M-8 -136Q0 -142 9 -135', OL, 2.8)
    + P('M-26 -158Q-24 -182 0 -184Q24 -182 26 -158Q0 -150 -26 -158Z', S.H('#9aa0b4', [.5, '#6c7288'], '#444a60'), 3) + L('M-26 -159Q0 -151 26 -159', '#c8cede', 2.6, .7)); };
function yard(){
  const S = mk(5150), h = 176;
  S.add(`<rect width="520" height="${h}" fill="${S.V('#2a2f6a', [.45, '#7a4a86'], [.8, '#e8965a'], '#f0b468')}"/>`, S.glow(262, 118, 190, 92, '#ffd890', .8), EL(262, 118, 24, 24, '#fff0c0', 0));
  S.add(P('M-10 124Q40 92 88 108T190 96T300 112T410 92T530 108V180H-10Z', '#5a3f78', 2.4), P('M-10 134Q60 112 140 124T300 122T440 116T530 126V180H-10Z', '#3e3462', 2.4));
  /* Palisade */
  for(let x = -8; x < 530; x += 21){ const y = 84 + (x * 7 % 9), g = x > 232 && x < 300; if(!g) S.add(P(`M${x} 142V${y + 11}L${x + 10} ${y}L${x + 20} ${y + 11}V142Z`, x % 2 ? '#7c5234' : '#6c462c', 2.6), L(`M${x + 6} ${y + 18}V138`, '#4a2c1a', 1.8, .7)); }
  S.add(P('M-10 104H230V112H-10ZM318 104H530V112H316Z', '#8e6240', 2.4));
  S.add(X(S, 'M-10 138Q130 130 262 134T530 137V190H-10Z', S.V('#a8744a', '#5e3a2a'), EL(262, 164, 210, 14, '#c89262', 0, '', 'opacity=".5"') + [[60, 156, 22], [178, 168, 30], [330, 152, 18], [452, 166, 26]].map(q => EL(q[0], q[1], q[2], 3.4, '#4e2e22', 0, '', 'opacity=".5"')).join(''), 2.8));
  S.add(S.torch(100, 104, .62), S.torch(424, 104, .62));
  /* Waffenstaender */
  S.add(at(462, 156, .62, EL(0, 2, 64, 8, '#000', 0, '', 'opacity=".35"') + P('M-60 0V-66H-50V0ZM50 0V-66H60V0Z', '#7a4c28', 3) + P('M-66 -62H66V-52H-66Z', '#a87444', 3) + P('M-34 -6V-96L-28 -112L-22 -96V-6Z', S.H('#e8ecf6', '#8c93a6'), 3) + P('M-42 -24H-14V-16H-42Z', '#e0a42a', 2.6) + L('M14 -2V-104', OL, 8) + L('M14 -2V-104', '#a87444', 4) + P('M4 -100Q-8 -112 4 -128L14 -118L24 -128Q36 -112 24 -100Z', '#8c93a6', 3)));
  S.add(EL(36, 164, 30, 5, '#000', 0, '', 'opacity=".3"'), at(36, 162, .8, S.barrel(0, 0, 44, 52)));
  S.add(dummy(S, 338, 162, .74));
  let bar = ''; try { bar = EVART.foe(SPEC_ART.barbarian, 206, 168, 124); } catch(e){}
  S.add(EL(206, 166, 44, 6, '#000', 0, '', 'opacity=".35"'), bar);
  return small(S, h); }
function lectern(){
  const S = mk(77), h = 176, WD = ['#a87444', '#7a4c28', '#472812'];
  S.add(S.wall(-10, -10, 530, 190, 30, ['#33285a', '#40336e', '#271d48'], {line:'#170f2e', sw:2.2}), `<rect width="520" height="${h}" fill="${S.rad([[0, '#ffb85a', .42], [.5, '#ff8a3a', .1], [1, '#0a0418', .55]], .5, .5, .62)}"/>`);
  const shelf = (x0, x1, y, seed) => { const pal = [['#c0405a', '#7a2038'], ['#3f7ad0', '#234680'], ['#3f9a62', '#22583a'], ['#d8a038', '#8a5f1c'], ['#8a55d0', '#4c2a80']]; let x = x0 + 6, g = '', i = seed; while(x < x1 - 16){ const w = 9 + (i * 5 % 7), hh = 26 + (i * 7 % 12), c = pal[i % 5]; g += RC(x, y - hh, w, hh, S.H(c[0], c[1]), 2.2, 1) + RC(x + 1.5, y - hh + 6, w - 3, 2.6, '#f0c860', 0); x += w; i++; } return g + P(`M${x0} ${y}H${x1}V${y + 7}H${x0}Z`, S.V(WD[0], WD[1]), 2.6); };
  S.add(RC(14, 14, 140, 170, '#1e1420', 3), shelf(14, 154, 62, 1), shelf(14, 154, 112, 4), shelf(14, 154, 162, 2), RC(366, 14, 140, 170, '#1e1420', 3), shelf(366, 506, 62, 3), shelf(366, 506, 112, 6), shelf(366, 506, 162, 5));
  S.add(P('M-10 170H530V190H-10Z', '#22183c', 2.8), S.glow(260, 86, 170, 90, '#ffd890', .55));
  S.add(P('M246 178L250 128H270L274 178Z', S.H(WD[0], WD[2]), 3), P('M214 182Q260 160 306 182Z', WD[1], 3), P('M184 122L336 122L322 138H198Z', S.V(WD[0], WD[1]), 3));
  /* offenes Buch */
  S.add(P('M160 118Q160 126 170 125Q220 116 260 130Q300 116 350 125Q360 126 360 118V60H160Z', '#5a2a9a', 3.2), P('M168 114Q218 104 260 122V58Q218 40 168 52Z', S.H('#fff4d8', [.8, '#f0dcb0'], '#c4a470'), 2.8), P('M352 114Q302 104 260 122V58Q302 40 352 52Z', S.H('#c4a470', [.2, '#f0dcb0'], '#fff4d8'), 2.8));
  S.add(L('M182 66Q214 58 246 68M182 78Q214 70 246 80M182 90Q214 82 246 92M182 102Q206 95 228 100', '#a8885c', 2.6), L('M274 98Q306 86 338 94M274 108Q300 98 326 102', '#a8885c', 2.6), at(306, 72, .7, P('M-13 -14Q0 -14 0 -19Q0 -14 13 -14V0Q12 13 0 19Q-12 13 -13 0Z', '#4a94f0', 0) + P('M0 -19Q0 -14 13 -14V0Q12 13 0 19Z', '#2450a8', 0) + L('M0 -13V13M-9 -3H9', '#e0ecff', 3) + P('M-13 -14Q0 -14 0 -19Q0 -14 13 -14V0Q12 13 0 19Q-12 13 -13 0Z', 'none', 3)), P('M256 122V146L262 138L268 146V120Z', '#d8344a', 2.4));
  S.add(S.candle(146, 170, 34), S.candle(128, 172, 22), S.candle(376, 170, 34), S.candle(394, 172, 22), S.motes(7, '#ffe0a0', 190, 330, 20, 90, 1.8, 1));
  return small(S, h); }
/* Hammer trifft den Amboss, Funken (Aufwerten, Mitte) */
const box = (S, w, h) => wrap(S).replace('viewBox="0 0 1280 720"', `viewBox="0 0 ${w} ${h}"`).replace('xMidYMax slice', 'xMidYMid meet');
function strike(){ const S = mk(31), IR = ['#a4abbe', '#5f667a', '#343848'], WD = ['#b07c48', '#7a4c28', '#472812'];
  S.add(S.glow(62, 66, 58, 40, '#ffb040', .7));
  S.add(X(S, 'M10 74Q26 70 36 70H100V86H86Q74 96 78 110L92 118V128H32V118L46 110Q50 98 38 90Q18 86 10 74Z', S.V(IR[0], [.4, IR[1]], IR[2]), P('M30 68H104V76H34Z', '#cfd5e4', 0) + P('M70 84Q64 104 72 132H110V84Z', '#1a1626', 0, '', 'opacity=".3"'), 3.2));
  S.add(P('M40 66L48 61H78V69H48Z', S.H('#fff2b0', [.5, '#ffb03a'], '#e0501c'), 2.4));
  S.add(G(P('M20 -5H78Q82 -5 82 0Q82 5 78 5H20Z', S.V(WD[0], WD[2]), 3) + X(S, 'M-10 -16H16V-10H22V10H16V22L10 28H-6L-10 22Z', S.H(IR[0], [.5, IR[1]], IR[2]), P('M-12 18H20V30H-12Z', '#cfd5e4', 0, '', 'opacity=".6"'), 3), 'translate(60 32) rotate(-24)'));
  S.add(L('M36 54L26 44M30 62L16 58M88 56L100 48M92 64L108 62M80 48L86 38', OL, 5.5) + L('M36 54L26 44M30 62L16 58M88 56L100 48M92 64L108 62M80 48L86 38', '#ffd870', 2.8));
  return box(S, 118, 134); }
/* Schale mit violettem Feuer (Karte entfernen) */
function brazier(){ const S = mk(32), FC = ['#7a3ae0', '#c07aff', '#f4dcff'];
  S.add(S.glow(90, 92, 88, 88, '#b46aff', .6), S.flame(58, 128, 1.15, FC), S.flame(124, 128, 1.2, FC), S.flame(90, 132, 1.9, FC));
  S.add(X(S, 'M22 122H158Q152 160 116 170H64Q28 160 22 122Z', S.H('#8c93a6', [.5, '#5b6174'], '#343848'), L('M34 136H146', '#e0a42a', 5) + P('M112 120H170V176H100Z', '#1a1626', 0, '', 'opacity=".3"'), 3.4), RC(16, 114, 148, 13, S.H('#ffe08a', [.5, '#eeb23c'], '#a86c1c'), 3.2, 5));
  return box(S, 180, 176); }
/* Zange haelt einen Edelstein (Entsockeln) */
function pliers(){ const S = mk(33), IR = ['#c4cada', '#7c8398', '#444a60'], half = q => P(`M${q * 3} -8Q${q * 20} 14 ${q * 9} 44L${q * 3} 41Q${q * 8} 16 ${q * -5} 4Z`, S.V(IR[0], IR[1]), 3) ;
  S.add(S.glow(90, 128, 70, 60, '#5ce0e8', .5), S.gem(90, 128, 30, TEA, 0));
  S.add(at(90, 82, 1.1, L('M-4 -4Q-26 -30 -20 -70M4 -4Q26 -30 20 -70', OL, 15) + L('M-4 -4Q-26 -30 -20 -70M4 -4Q26 -30 20 -70', '#c0405a', 9) + L('M-6 -8Q-24 -32 -19 -66', '#f08a9a', 2.4, .6) + half(1) + G(half(1), 'scale(-1 1)') + EL(0, -2, 8, 8, IR[1], 3) + EL(0, -2, 2.6, 2.6, IR[2], 0)));
  return box(S, 180, 176); }
const C = {}, get = k => C[k] || (C[k] = ({cave, smithy, yard, lectern, strike, brazier, pliers})[k]());
return {X, wrap, crystal, cluster, cave:() => get('cave'), smithy:() => get('smithy'), yard:() => get('yard'), lectern:() => get('lectern'), strike:() => get('strike'), brazier:() => get('brazier'), pliers:() => get('pliers'), raw:{cave, smithy, yard, lectern, strike, brazier, pliers}, PX};
})();
