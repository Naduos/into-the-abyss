/* ===== Skins Nightblade (intern assassin): assassin_s1 Variante, assassin_s2 Thema, assassin_s3 Prestige. ENTWURF 31.12., nicht eingehaengt =====
   Braucht hero_rev/core.js und hero_rev/assassin.js. Bewegung, Gelenke und Clips kommen aus HR6.FIG.assassin, hier stehen nur Zeichnung und zusaetzliche lose Teile.
   Teilenamen (data-hp), Drehpunkte, Handpunkte, Griffmitte und Klingenlaenge (Spitze 53) wie in der Vorlage, damit Angriffe und Kartenanimationen passen. Doku: docs/projekt/skins.md
   Die Figur bleibt gesichtslos: dunkle Leere mit denselben zwei schmalen Augen an denselben Punkten [70.4, 50.6] [87.6, 50] (s3: Helm mit einem Leuchtschlitz ueber beide Punkte).
   Die Verlaeufe nbrB und nbrG stehen zusaetzlich in defs, weil der Doppelgaenger in hero_atk/assassin.js (shadeTpl) sie unter diesem Namen sucht. */
/* BS = reine Haltung der Vorlage: den Zusatz der Angriffe (HATK.reg, merkt sich die alte als _hs) bekommt der Skin beim Einhaengen selbst, sonst liefe er doppelt */
(() => { const HR = HR6, B = HR.FIG.assassin; if(!B) return;
const {n, F, P, L, C, EL, sd, hl, at, grad, form, seg, on, part, reg} = HR, BS = B._hs || B.solve, J = B.J, LN = HR.OL, W2 = Math.PI * 2, hid = {op:0};
const RR = 33, RL = 201, EY = [[70.4, 50.6], [87.6, 50]];

/* ---------- Gemeinsames ---------- */
const auge = ([x, y], m) => { const X = d => n(x + d * m); return `M${X(-6)} ${n(y + 2.6)} Q${X(-1.6)} ${n(y - 2.8)} ${X(5.6)} ${n(y - 3.6)} Q${X(3.4)} ${n(y + 2.8)} ${X(-1)} ${n(y + 3.4)} Q${X(-4)} ${n(y + 3.6)} ${X(-6)} ${n(y + 2.6)}Z`; };
const augen = (c, r = 11) => EY.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="url(#ID_G)"/>` + F(auge(p, i ? 1 : -1), c) + EL(p[0], p[1] + .4, 2.6, 1.3, '#fff')).join('');
const grinsen = (c, d) => part('grin', F('M63.6 63 Q79 71 95 61.6 Q91 73.6 79 75 Q67.6 74 63.6 63Z', d, .3) + F('M64.4 63.6 L67.4 65 L68 68 L70.4 66 L72 70 L74.6 67 L77 71.2 L79.4 67.4 L82 71 L84.4 67 L87 69.8 L88.6 65.6 L91 67.6 L91.4 64.2 L94.4 62.4 Q91 71.6 79.4 73.4 Q68.4 72.6 64.4 63.6Z', c), hid);
const OPEN = 'M60 75 Q50 60 56 43 Q64 27 83 22.6 Q97 36 98.6 51 Q99 65 91 75 Q74 81 60 75Z';
/* Gesicht: Leere, Grinsen, Augen, Lid; o = {d:Oeffnung, au, gr, grd, lid, ex:Zeichnung ueber den Augen} */
const leere = o => { const d = o.d || OPEN; return F(d, 'url(#ID_V)') + `<clipPath id="ID_F"><path d="${d}"/></clipPath><g clip-path="url(#ID_F)">${o.un || ''}${grinsen(o.au, o.grd)}${part('eyes', augen(o.au))}${part('lid', F('M54 39 H103 V60 H54Z', o.lid || '#05060c') + (o.blink || ''), hid)}${o.ex || ''}</g>`; };
const offen = (g, gl) => [[-31, 3.4, -3.6, 10], [-10, 5, -1.6, 11.4], [9, 5, 1.2, 11], [30, 3.6, 3.8, 9.4]].map(([a, x, y, l]) => at(x, y, a, 1, form(`M-2 -2.3 H${l - 2} Q${l + .8} 0 ${l - 2} 2.3 H-2Z`, g, sd(`M-3 .6 H${l + 2} V4 H-3Z`, .24), 1.6))).join('')
  + form('M-6.4 -5 Q0 -7.4 5.6 -5.6 Q8.4 0 5.8 5.8 Q0 7.6 -6.4 5Z', g, sd('M-8 2 Q2 4 9 0 V9 H-8Z', .26) + L('M3.6 -4.6 Q5.4 0 3.8 4.8', LN, 1.1, .7), 1.8) + at(-1.6, -3.6, -68, 1, form('M-2 -2.4 H6 Q9 0 6 2.4 H-2Z', gl, '', 1.5));
const faust = (g, gl, ex = '') => form('M-6.4 -5.6 Q-1 -7.6 5.6 -5.8 Q8 -2.2 7 2.8 Q6.2 6.6 .6 7 Q-5 7 -7.2 4.6 Q-8.2 -.6 -6.4 -5.6Z', g, sd('M2 -9 Q4.4 0 .6 9 H11 V-9Z', .24) + L('M-8.2 -2.6 H1.8 M-8.4 .8 H2 M-7.6 4.2 H1.6', LN, 1.2, .9) + ex + hl('M-5 -4.8 Q-1 -6.2 3 -5.2', 1, .22), 1.9) + P('M6.6 -4.2 Q2 -5.4 .4 -2 Q1 1.4 4.4 1.2 Q7.6 .8 7.2 -2.2Z', gl, 1.4);
/* quer zum Glied liegende Stulpe, Punkt t auf der Strecke a-b */
const quer = (a, b, t, f) => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return at(x, y, Math.atan2(b[1] - a[1], b[0] - a[0]) / HR.R - 90, 1, f); };
/* Schulterteil in Achsen des Oberarms: q(entlang, quer), quer > 0 = aussen oben */
const lappen = (s, m, f) => { const S = J['sh' + s], K = J['el' + s], l = Math.hypot(K[0] - S[0], K[1] - S[1]), u = [(K[0] - S[0]) / l, (K[1] - S[1]) / l], v = [-u[1] * m, u[0] * m]; return part('lob' + s, f((a, b) => `${n(S[0] + u[0] * a + v[0] * b)} ${n(S[1] + u[1] * a + v[1] * b)}`, s)); };
/* Bein: Oberschenkel, Unterschenkel, Schuh */
const bein = (s, o) => { const h = J['hip' + s], k = J['kn' + s], a = J['an' + s], [x, y] = a, r = o.r || [9, 7.2, 7.4, 5.8];
  return part('thigh' + s, seg(h, k, r[0], r[1], o.tr, {sh:-1, bulge:1.1, in:o.thIn}) + (o.th ? o.th(h, k, s) : '')) + part('shank' + s, seg(k, [a[0], a[1] - 1], r[2], r[3], o.sk || o.tr, {join:1, sh:-1, bulge:1.06, in:o.shIn}) + (o.sh ? o.sh(k, a, s) : '')) + part('foot' + s, o.foot(x, y, s)); };
const stiefel = (c, cl, sole, in2 = () => '') => (x, y) => form(`M${x - 6.4} ${y - 6} L${x + 5.6} ${y - 6.4} Q${x + 8} ${y - 1} ${x + 13} ${y + .8} Q${x + 18} ${y + 2.4} ${x + 21} ${y + 6} Q${x + 20.6} 157 ${x + 18} 157 H${x - 6.6} Q${x - 9.4} 157 ${x - 8.4} ${y + 1}Z`, c, in2(x, y) + F(`M${x - 12} ${y + 4.4} H${x + 24} V160 H${x - 12}Z`, sole) + L(`M${x - 12} ${y + 4.4} H${x + 24}`, LN, 1) + L(`M${x + 6} ${y + 2.6} Q${x + 8} ${y - .2} ${x + 11} ${y + .4}`, cl, 1.2, .9) + hl(`M${x + 11} ${y + 1.2} Q${x + 14} ${y + 1.8} ${x + 17} ${y + 3.4}`, 1, .22), 2.2);
/* Zusammensetzen in der Reihenfolge der Vorlage. ID_ wird je Skin ersetzt */
const bau = (id, o) => { const z = k => o[k] || '', gl = o.glow, G = q => grad(q, [[0, gl[0], .85], [.4, gl[1], .34], [1, gl[1], 0]], 1, 1), Bl = q => grad(q, o.klinge);
  const arm = s => part('arm' + s, o.arm(J['sh' + s], J['el' + s], s)) + part('fore' + s, o.fore(J['el' + s], J['ha' + s], s)) + lappen(s, s === 'R' ? 1 : -1, o.lob);
  const dag = (s, r) => part('dag' + s, at(J['ha' + s][0], J['ha' + s][1], r, 1, o.dolch(s))) + part('hand' + s, at(J['ha' + s][0], J['ha' + s][1], r, s === 'L' ? [-1, 1] : 1, faust(o.g, o.gl, z('knoechel'))));
  const m = `<defs>${o.defs}${G('ID_G')}${G('nbrG')}${Bl('ID_B')}${Bl('nbrB')}</defs><g class="a3-sh">${part('shw', EL(58, 157.4, 60, 6.2, '#000', 0, ' opacity=".4"'))}</g>` + part('dsh', EL(38, 158, 34, 3.4, '#000', 0, ' opacity=".34"') + EL(121, 157.6, 12, 2.8, '#000', 0, ' opacity=".34"'), hid)
    + [0, 1, 2].map(i => part('mi' + i, o.dunst(i), hid)).join('')
    + part('fig', part('cape0', o.cape0) + part('cape2', o.cape2) + z('xCape') + part('cape1', o.cape1) + bein('R', o.bein) + bein('L', o.bein) + z('xBein') + part('sk1', z('sk1')) + part('torso', o.torso) + part('bag', o.bag) + part('sk0', z('sk0')) + arm('L') + arm('R') + part('mant', o.mant) + part('head', o.head))
    + part('hopL', at(J.haL[0], J.haL[1], -56, 1, offen(o.g, o.gl)), hid) + dag('L', RL) + dag('R', RR) + part('scrap', o.fetzen, hid)
    + part('mnd', form('M111 158.6 Q114 154.6 117.6 155.6 Q120 152.6 123 155 Q127.4 154.6 130 158.6 Q121 160.6 111 158.6Z', '#3b3a48', sd('M121 150 V164 H134 V150Z', .3) + L('M114 157 Q116 156 118 156.6', '#6a6a80', 1, .7), 1.6), hid)
    + [...Array(20)].map((_, i) => part('sm' + i, o.rauch(i), hid)).join('') + part('deye', o.deye || augen(o.auge, 12), hid) + part('spark', F('M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z', '#fff') + L('M-7 -8 L-11 -13 M7 -7 L12 -11 M2 9 L4 15 M-8 6 L-13 9', o.auge, 1.6), hid);
  return m.replace(/ID_/g, id); };
function skin(key, svg, o = {}){ const f = {...B, key, svg, clips:{...B.clips, ...(o.clips || {})}, lag:{...B.lag, ...(o.lag || {})}, solve:o.extra ? c => { const T = BS(c); o.extra(T, c, k => c[k] || 0); return T; } : BS};
  for(const k of ['_hs', '_hd', '_fc', '_bk', '_hq', 'html']) delete f[k]; const art = reg(f); if(typeof window !== 'undefined') (window.HR_ART = window.HR_ART || {})[key] = art; }
/* Anhaengsel am Guertel: Drehpunkt q, tiefster Punkt e; kommt es dem Boden zu nah, legt es sich hin statt hindurchzuragen */
const haengt = (T, q, e) => { const d = [e[0] - q[0], e[1] - q[1]], l = Math.hypot(...d), f = Math.atan2(-d[0], d[1]) / HR.R, k = (154.6 - T.bag.P[1]) / l; if(k < Math.cos((T.bag.a + f) * HR.R)) T.bag.a = Math.acos(Math.max(-1, Math.min(1, k))) / HR.R - f; };
const kl = (v, m) => Math.max(-m, Math.min(m, v));
const PUF = ['M-15 5 Q-18 -2 -11 -5 Q-9 -13 0 -11 Q8 -15 12 -7 Q19 -5 16 2 Q15 8 7 7 Q1 11 -5 8 Q-12 10 -15 5Z', 'M-13 6 Q-19 1 -13 -5 Q-12 -12 -4 -11 Q3 -16 9 -9 Q17 -8 15 0 Q17 7 9 8 Q3 12 -4 8 Q-9 11 -13 6Z', 'M-16 3 Q-16 -5 -8 -6 Q-4 -13 4 -10 Q12 -11 13 -4 Q19 1 13 6 Q8 11 1 8 Q-6 11 -10 7 Q-15 7 -16 3Z'],
  PUL = ['M-12 0 Q-13 -4 -8 -5 Q-6 -10 0 -9 Q7 -11 10 -5 Q3 -7 -1 -3 Q-6 -3 -12 0Z', 'M-12 1 Q-14 -3 -10 -5 Q-8 -10 -3 -9 Q3 -12 7 -7 Q1 -7 -2 -3 Q-8 -4 -12 1Z', 'M-13 0 Q-12 -4 -7 -4 Q-3 -10 4 -8 Q9 -8 10 -3 Q4 -5 1 -1 Q-6 -3 -13 0Z'];
const puff = (i, a, b, c, d) => F(PUF[i % 3], i % 3 ? a : c) + F(PUL[i % 3], i % 3 ? b : d);
const schwade = c => `<path d="M-16 0 Q-15 -5 -8 -4.6 Q-4 -9 2 -5.6 Q9 -7.6 11 -2.8 Q16 -3 16 0 Q8 2.6 -2 2 Q-10 2.8 -16 0Z" fill="${c}"/>`;
const g = k => `url(#ID_${k})`;

/* =====================================================================================================================
   1 Variante: Cinderstalker. Aschgrauer Umhang, dessen Saeume verkohlt sind und glimmen: hoher zerrissener Kragen, breite Kapuze mit gespaltener Stirnkante, lange wehende Bahnen, Klingen frisch aus der Esse; Funken und Aschefetzen statt Rauch
   ===================================================================================================================== */
{ const AS = '#a59b92', ASl = '#d2c9bd', ASd = '#645b58', KO = '#2b2020', KOl = '#5a4a46', KOd = '#160f10', GU = '#ff8a2c', GUl = '#ffd27a', GUd = '#c43c12', EI = '#5a5054';
/* verbrannter Rand von A nach Z in k Bissen, Tiefe h (Vorzeichen = Seite des Stoffs), s = Zufall */
const biss = (A, Z, k, h, s) => { let o = '', p = A; const x = Z[0] - A[0], y = Z[1] - A[1], l = Math.hypot(x, y), v = [-y / l, x / l], r = i => Math.sin(i * 12.99 + s * 78.2) * .5; for(let i = 1; i <= k; i++){ const t = i === k ? 1 : (i + r(i) * .8) / k, e = i === k ? 0 : (r(i + 9) * 1.5 + (i % 2 ? .75 : -.75)) * h, q = [A[0] + x * t + v[0] * e, A[1] + y * t + v[1] * e], b = h * (1.7 + r(i + 4) * 2.4); o += ` Q${n((p[0] + q[0]) / 2 + v[0] * b + x / l * r(i + 2) * 5)} ${n((p[1] + q[1]) / 2 + v[1] * b + y / l * r(i + 2) * 5)} ${n(q[0])} ${n(q[1])}`; p = q; } return o; };
/* Rand: versengt, verkohlt, glimmend; e = offene Randlinie, k = Breite */
const glut = (e, k = 1) => L(e, '#7d6a5e', 21 * k, .55) + L(e, KO, 14 * k) + L(e, GUd, 7.2) + L(e, GU, 5.2);
/* Brandloch: glimmender Ring um dunkles Futter */
const loch = (x, y, r, a) => at(x, y, a, r, (d => L(d, '#7d6a5e', .9, .6) + L(d, KO, .62) + F(d, KOd) + L(d, GUd, .3) + L(d, GU, .17))('M-1.1 -.1 Q-.8 -.7 -.2 -.62 Q.5 -.95 .9 -.4 Q1.25 .1 .7 .45 Q.3 .8 -.2 .6 Q-.9 .7 -1.1 -.1Z'));
const riss = d => L(d, KO, 3.6) + L(d, GU, 1.7) + L(d, GUl, .7);
const tuch = (vor, e, nach, f, x = '', k = 1) => form(vor + e.replace(/^M\S+ \S+/, '') + nach, f, x + glut(e, k), 2.3);
/* Bahn: Saumlinie A-Z, vor = Weg zum Punkt A, nach = Weg zurueck */
const bahn = (start, hin, A, Z, k, h, s, her, f, x, w) => { const b = biss(A, Z, k, h, s), e = `M${A[0]} ${A[1]}${b}`; return form(`${start} ${hin} ${A[0]} ${A[1]}${b} ${her}Z`, f, x + glut(e, w), 2.3); };
const OP = 'M61 75.4 Q49 61 53.6 44 Q59.6 29.6 75.4 23.4 L73 18.4 L76 14 L73.6 6.8 L79.8 13 L78.8 17.4 L83.4 21.4 Q97.6 32 100 49 Q101 64 91.4 75.4 Q75 81 61 75.4Z';
const funke = (x, y, r) => C(x, y, r * 1.9, GU).replace('/>', ' fill-opacity=".35"/>') + C(x, y, r, GUl);
const flocke = (i, c) => form(['M-8 -2 Q-3 -7 3 -5 L8 -1 Q4 1 5 5 Q-1 3 -5 6 Q-5 1 -8 -2Z', 'M-6 -5 Q1 -4 6 -6 Q5 0 8 4 Q1 3 -3 6 Q-4 1 -6 -5Z'][i % 2], c, L(['M8 -1 Q4 1 5 5 Q-1 3 -5 6', 'M8 4 Q1 3 -3 6 Q-4 1 -6 -5'][i % 2], GU, 4), 1.5);
const opt = {glow:['#ffb45c', '#ff6a1e'], auge:'#ffe2a0', klinge:[[0, '#fff0b0'], [.4, '#ff9a34'], [1, '#c23512']], g:'#3a2e2e', gl:'#5e4c48',
  defs:grad('ID_c', [[0, ASl], [.45, AS], [1, '#736a66']]) + grad('ID_K', [[0, '#8d847d'], [1, '#564d4b']]) + grad('ID_V', [[0, '#2a130c'], [.55, '#0d0504'], [1, '#040202']]) + grad('ID_l', [[0, '#4d3f3c'], [1, '#231a1a']]) + grad('ID_k', [[0, '#4a3f3d'], [1, '#2a2122']]) + grad('ID_e', [[0, '#3d3438'], [.3, '#6a2a1c'], [.62, '#e2521a'], [1, '#ffb347']]),
  dunst:i => schwade('#5a4038') + funke(i * 5 - 6, -5 - i, 1),
  rauch:i => i % 3 === 0 ? flocke(i, i % 2 ? AS : '#5a504d') : i % 3 === 1 ? puff(i, '#4a3f3e', '#6d605c', '#4a3f3e', '#6d605c') : funke(-7, 3, 1.7) + funke(3, -6, 2.1) + funke(8, 5, 1.4) + funke(-1, 8, 1.2),
  cape0:bahn('M44 78', 'Q22 96 8 118 Q0 132', [-12, 141], [30, 150], 5, -5, 3, 'Q48 118 62 84', g('K'), L('M41 92 Q22 114 6 136 M51 94 Q36 122 22 144', ASd, 1.9, .9) + sd('M60 84 Q50 118 34 154 H60 V84Z', .26)),
  cape2:bahn('M66 84', 'Q74 118', [77, 147], [111, 149], 4, -5, 5, 'Q101 128 98 108 Q94 92 84 80', g('K'), L('M85 92 Q95 118 97 142', ASd, 1.8, .9) + sd('M70 84 Q78 122 86 154 H70Z', .26)),
  /* zwei lange Fetzen im Wind */
  xCape:part('bahn1', bahn('M48 82', 'Q26 92 8 108 Q-6 112', [-19, 112], [-9, 135], 3, -4.6, 5, 'Q16 126 34 112 Q48 100 58 88', g('c'), L('M42 92 Q22 104 2 122', ASd, 1.8, .8), .8)),
  cape1:bahn('M50 80', 'Q40 112', [31, 148], [84, 150], 6, -5, 2, 'Q86 118 80 80', g('k'), L('M54 96 Q48 124 43 143 M66 96 V146 M75 96 Q78 122 76 144', KOd, 1.8, .8), .7),
  bein:{tr:'#3c3233', sk:'#4a3d3b', thIn:q => L(`M${q(.1, .62)} L${q(.7, .6)}`, '#7a6a66', 1.3, .7), th:(h, k) => quer(h, k, .6, form('M-8.6 -2.6 Q0 -4.6 8.6 -2.6 L8 3 Q0 5 -8 3Z', KO, L('M-9 .4 Q0 2.4 9 .4', KOl, 1.1), 1.6)),
    shIn:q => [.2, .42, .64].map(t => L(`M${q(t, 1.2)} L${q(t + .14, -1.2)}`, KOd, 1.5)).join('') + L(`M${q(.05, .55)} L${q(.7, .5)}`, '#8a7872', 1.2, .55), foot:stiefel('#40343a', '#7c6a68', KOd)},
  torso:form('M44 80 Q51 71 68 71 Q84 71 89 80 Q88 97 78 112 Q60 119 44 111 Q39 95 44 80Z', g('l'), sd('M76 68 Q84 92 70 118 H98 V68Z', .28) + L('M47 84 Q45 94 48 104', '#8a7872', 1.4, .6) + riss('M60 92 L65 96 L62.4 100 L69 104'), 2.3)
    + form('M42.6 102.6 Q61 111 81.6 102 L80 111 Q61 119.4 43 112Z', KO, L('M45 105.4 Q61 112.4 79 105', KOl, 1.1), 2) + form('M56 104.6 L69 104.4 L70 116.4 L55.4 116.6Z', EI, sd('M63 103 V118 H72 V103Z', .24) + P('M59.6 108 L65.6 107.8 L66 113 L59.2 113.2Z', GU, 1.3), 1.9),
  bag:form('M73 108 L83.6 105.4 L86 118.4 Q80.4 122.6 74.6 120.6Z', '#4a3a36', sd('M80 104 V124 H90 V104Z', .24) + L('M73 113.4 Q79 115.4 85 112', KOl, 1.3), 1.8),
  sk0:bahn('M45 103', 'Q28 122', [10, 145], [46, 148], 4, -5.4, 6, 'Q56 128 57 108', g('c'), L('M47 111 Q34 128 24 143 M52 114 Q46 130 38 143', ASd, 1.9, .85) + L('M42 109 Q29 124 19 137', '#fff', 1.6, .4) + loch(39.6, 124, 4.6, 30)),
  sk1:bahn('M67 110', 'Q75 124', [79, 143], [98, 144], 3, -5, 4, 'Q92 116 75 106', g('c'), L('M77 112 Q86 122 89 135', ASd, 1.7, .85)),
  arm:(a, b, s) => seg(a, b, 8.2, 7, AS, {sh:s === 'L' ? 1 : 0, so:.26, in:q => L(`M${q(.5, .8)} Q${q(.62, .1)} ${q(.54, -.7)} M${q(.9, .7)} Q${q(.8, 0)} ${q(.86, -.8)}`, ASd, 1.5, .9)}),
  /* Unterarm: verkohlte Wickel mit einem glimmenden Spalt */
  fore:(a, b, s) => seg(a, b, 7.2, 5.8, '#4a3d3b', {join:1, sh:s === 'R' ? -1 : 1, so:.24, in:q => F(`M${q(-.6, 1.5)} L${q(-.6, -1.5)} L${q(.2, -1.5)} L${q(.28, 1.5)}Z`, AS) + L(`M${q(.28, 1.4)} L${q(.2, -1.4)}`, LN, 5) + L(`M${q(.28, 1.4)} L${q(.2, -1.4)}`, GU, 2.4) + [.48, .7].map(t => L(`M${q(t, 1.3)} L${q(t + .12, -1.3)}`, KOd, 1.6)).join('')}),
  lob:q => { const e = `M${q(14, -12.6)} Q${q(14, -8)} ${q(22, -7)} Q${q(15, -2)} ${q(23.6, 1)} Q${q(15, 4)} ${q(21, 9)} Q${q(15, 8)} ${q(12, 13)}`; return form(`M${q(-9, -7)} Q${q(-2, -12.6)} ${e.slice(1)} Q${q(0, 13)} ${q(-9, 9)} Q${q(-13, 1)} ${q(-9, -7)}Z`, g('c'), glut(e, .7), 2.3); },
  /* hoher Kragen: innen dunkel hinter dem Kopf, aussen zwei Aufschlaege, oben zerrissen */
  mant:(() => { const l = biss([14, 42], [44, 36], 2, 5, 3), r = biss([90, 30], [112, 58], 3, 6, 7), eL = biss([31, 96], [66, 104], 3, -4.4, 4), eR = biss([66, 104], [102, 94], 3, -4.4, 6);
    return form(`M30 90 Q14 70 14 42${l} L90 30${r} Q111 78 100 90Z`, g('k'), glut(`M14 42${l}`, .7) + glut(`M90 30${r}`, .7), 2.3)
      + form(`M31 96 Q14 72 14 42 Q21 60 36 70 Q50 84 67 89 L66 104 Q48 106 31 96Z`.replace('L66 104 Q48 106 31 96', `L66 104${biss([66, 104], [31, 96], 3, 4.4, 4)}`), g('c'), glut(`M66 104${biss([66, 104], [31, 96], 3, 4.4, 4)}`, .7) + L('M24 70 Q34 84 46 92 M38 78 Q48 88 58 94', ASd, 1.8, .8) + L('M18.4 56 Q22 68 30 76', '#fff', 1.5, .45), 2.3)
      + form(`M102 94 Q112 78 112 58 Q107 68 98 74 Q86 84 67 89 L66 104${eR}Z`, g('c'), glut(`M66 104${eR}`, .7) + L('M104 76 Q98 85 86 92', ASd, 1.8, .8) + sd('M100 60 Q112 80 96 104 H120 V50Z', .2), 2.3); })(),
  head:(() => { const hi = biss([39, 34], [23.6, 22], 2, 4, 2); return form(`M44 81 Q32 65 34 47 Q35 40 39 34${hi} L28 9.6 Q44 11.4 59 5.6 Q80 .6 93.6 13.6 Q105.6 27 106 47 Q106.4 66 93.6 81 Q68 90 44 81Z`, g('c'), sd('M88 2 Q106 42 90 90 H112 V2Z', .2) + sd('M36 68 Q68 98 104 70 V96 H36Z', .2) + glut(`M39 34${hi} L28 9.6`, .6)
      + L('M46 28 Q40.6 40 41.4 53 M42.4 60 Q44 71 51 79 M33 19 Q42 19 50 14', ASd, 2, .85) + L('M52 16 Q60 10.6 72 10', '#fff', 1.9, .55) + L(OP, '#7d6a5e', 14, .5) + L(OP, KO, 9.6) + L(OP, GUd, 6.4) + L(OP, GU, 4.6)
      + riss('M50 87 L46.4 77.4 L50 71.6 L44.6 64.4 L46.6 58.6 M50 71.6 L54 69'), 2.5)
    + leere({d:OP, au:'#ffd890', grd:'#ff6a1e', lid:'#0d0504'}) + L(OP, LN, 2.2); })(),
  /* Klinge aus der Esse: am Heft dunkles Eisen, zur Spitze gelb gluehend, heisse Schneide */
  dolch:id => form('M-4.6 9 L-4 37 L1.6 53 L5 36 L4.4 9Z', g('e'), F('M1.6 6 L2 38 L1.6 56 H8 V6Z', '#fff3c0', .55) + L('M-1 12 L-.6 30', KO, 1.7, .8) + part('sh' + id, L('M3.2 14 L3.6 35', '#fff', 1.5, .95), {op:.35}), 2)
    + form('M-2.6 -10 H2.6 V7 H-2.6Z', KO, L('M-3 -6 l6 2.4 M-3 -2.4 l6 2.4 M-3 1.2 l6 2.4', KOl, 1.2), 1.7) + form('M-9.4 4 L-7.4 9.8 H7.4 L9.4 4 L4 5.8 H-4Z', EI, sd('M0 3 V12 H12 V3Z', .26), 1.8) + form('M-3.4 -14 H3.4 L4 -9.6 H-4Z', EI, '', 1.6),
  fetzen:(() => { const e = `M-26 -6${biss([-26, -6], [-20, 15], 3, -4, 3)}`; return form(`M4 -4 Q-6 -10 -15 -6 Q-21 -3 ${e.slice(1)} Q-8 14 5 5Z`, g('c'), L('M0 -1 Q-8 -3 -16 1 M0 3 Q-8 4 -13 8', ASd, 1.5, .9) + glut(e, .7), 2); })()};
skin('assassin_s1', () => bau('nb1', opt), {lag:{wehe:{src:c => (c.hx || 0) * 1.2 + (c.tw || 0) * .7, w:5.6, z:.3, g:1.4}},
  extra(T, c, v){ const H = T.torso, q = [48, 86], p = on(H, q); T.bahn1 = {p:q, P:p, a:H.a * .3 + kl(v('wehe') * .9, 12) + 2.2 * Math.sin(c.ph * W2 - 1.4), k:3 * Math.sin(c.ph * W2 - 2.2), sy:Math.max(.3, Math.min(1, (150 - p[1]) / 51)), sx:1 + (c.spread || 0)}; }}); }

/* =====================================================================================================================
   2 Thema: Oni of the Quiet Blade. Schattenkrieger: elfenbeinerne Hoernermaske mit Fangzaehnen, hoher Haarknoten mit wehendem Band, karminroter Kimono, dunkler Hakama, geschnuerte Lackplatten, zwei Kurzschwerter, leere Scheiden am Guertel; beim Tod bleibt die Maske am Griff haengen
   ===================================================================================================================== */
{ const KA = '#a81c30', KAl = '#d8434e', KAd = '#560a1c', NA = '#37324a', NAl = '#6a6288', NAd = '#191525', EB = '#f4e9d2', EBd = '#b59c78', GO = '#e0a93c', GOd = '#8a5a1a', HA = '#2a2538', HAl = '#625a86';
const SL = 'M56.6 43.6 Q66 43.4 77 51.4 L76.4 57.4 Q67 60.4 60.4 55.6 Q56.4 50 56.6 43.6Z', SR = 'M101.4 42.6 Q92 42.6 81 51.2 L81.8 57.2 Q91.6 59.8 98 54.6 Q101.8 49 101.4 42.6Z';
const horn = (d, sch) => form(d, g('h'), sch, 2.1);
/* Maske: Hoerner, Stirnfalten, Augenschlitze, Nase, Maul mit Fangzaehnen; au = Augen im Schlitz, gr = Glut im Maul */
const maske = (au, gr = '') => horn('M58 33 Q50 22 53 7 Q55.6 1 60.4 -3 Q60 8 64 14 Q69 21 71 29Z', L('M52 14 Q57 13 62 9 M53 21 Q59 20 65 16', KAd, 1.5, .8) + sd('M61 -4 Q61 10 72 28 H78 V-4Z', .22)) + horn('M89 29 Q92 20 97 13 Q101 7 100.4 -4 Q106 1 107 8 Q109 23 101 33Z', L('M99 8 Q103 12 108 12 M96 15 Q101 19 107 19', KAd, 1.5, .8) + sd('M104 -4 Q106 14 96 32 H112 V-4Z', .22))
  + form('M54.6 34 Q60 25.6 70 27.4 Q80 32.6 89.6 26.6 Q99.6 25 103.6 34 Q106.4 48 102.4 60 Q100.6 74 91 82.6 Q80 89.6 69 84 Q58 76.6 55.4 61 Q51.6 46 54.6 34Z', g('m'), sd('M96 24 Q102 56 86 90 H110 V24Z', .16) + sd('M54 74 Q80 92 104 70 V94 H54Z', .14)
    + L('M79.4 30 V40 M72 31.4 Q75 36 75.6 42 M87 31 Q84 36 83.4 42', EBd, 1.7, .9) + L('M58.6 62 Q62.6 64 64 68.4 M99.4 61 Q96 63 94.6 67', EBd, 1.7, .9) + L('M58 37 Q61 31.6 67 30.8', '#fff', 1.8, .8), 2.3)
  + P(SL, 'url(#ID_V)', 1.8) + P(SR, 'url(#ID_V)', 1.8) + `<clipPath id="ID_F"><path d="${SL} ${SR}"/></clipPath><g clip-path="url(#ID_F)">${au}</g>` + L(SL, LN, 1.8) + L(SR, LN, 1.8)
  + form('M53.6 41.6 Q57 33.6 66 35.4 Q73.6 38.6 78.4 49.6 Q67 42.6 57 44.6Z', KA, sd('M52 43 Q66 39 79 50 V54 H52Z', .24), 1.7) + form('M104.4 40.4 Q100.6 32.6 92 34.6 Q84.4 38 79.8 49.4 Q91 41.8 101.2 43.6Z', KA, sd('M106 42 Q92 38 79 50 V54 H106Z', .24), 1.7)
  + form('M76.6 54 Q79 50.6 81.6 54 L85.6 61.4 Q83 64.6 79.2 63.6 Q75 64.8 72.6 61.8Z', EB, sd('M79.4 50 L84 66 H90 V50Z', .16), 1.7) + EL(76.2, 62, 1.3, .9, LN) + EL(82.4, 61.8, 1.3, .9, LN)
  + form('M62.6 69 Q70 64.6 79 67.4 Q88 64 97 67.6 Q96.4 77 89 80.6 Q79 77.4 69.6 81.4 Q63.6 77.4 62.6 69Z', '#1c0608', gr + F('M62 66 Q79 62 98 65 L97 69.4 L93 71.6 L90 69 L86.4 72 L83 69.6 L79 72.6 L75 69.8 L71.6 72.4 L68 69.6 L64 71.6Z', EB) + F('M66 84 L69 77.6 L72 80.4 L75.6 76.6 L79 79 L82.6 76.2 L86 79.4 L89.4 76.6 L93 84Z', EB), 1.9)
  + P('M64.6 67.4 L70 66.4 L68.4 77Z', GO, 1.4) + P('M94.6 66.2 L89.2 65.6 L91 76Z', GO, 1.4) + P('M71 82 L76 80 L72.6 72Z', GO, 1.4) + P('M87.6 81.4 L82.8 79.4 L86 71.6Z', GO, 1.4);
/* Lackplatte mit Schnuerung in Oberarmachsen */
const reihe = (q, a, b, w, c) => form(`M${q(a, -w)} Q${q(a + 1.4, 0)} ${q(a, w)} L${q(b, w + .8)} Q${q(b + 2.2, 0)} ${q(b, -w - .8)}Z`, c, L(`M${q(b, -w - 2)} Q${q(b + 2.2, 0)} ${q(b, w + 2)}`, KAl, 5.6) + L(`M${q(b - 3.6, -w)} Q${q(b - 1.4, 0)} ${q(b - 3.6, w)}`, LN, 1.1) + [-.46, .46].map(k => L(`M${q(a, w * k)} L${q(b - 3.4, w * k)}`, EB, 1.7)).join(''), 2);
const falten = (z, c) => L(z, NAd, 1.9, .95) + L(c, NAl, 1.4, .6);
const opt = {glow:['#ffd884', '#ff9a2c'], auge:'#fff0b4', klinge:[[0, '#ffffff'], [.5, '#d8dfea'], [1, '#8d97ad']], g:'#2c2636', gl:'#4a4260', knoechel:L('M-7 -5 L-2 6', KAl, 1.6),
  defs:grad('ID_c', [[0, KAl], [.4, KA], [1, '#741024']]) + grad('ID_K', [[0, '#7e1426'], [1, '#3e0816']]) + grad('ID_n', [[0, '#4a4462'], [1, '#26213a']]) + grad('ID_V', [[0, '#1a0a10'], [1, '#050204']]) + grad('ID_m', [[0, '#fffaf0'], [.55, EB], [1, '#d3bd97']]) + grad('ID_h', [[0, KAl], [.55, KA], [1, KAd]]) + grad('ID_a', [[0, '#3c3650'], [1, HA]]),
  dunst:() => schwade('#3a2438'), rauch:i => puff(i, '#2a1d30', '#43304a', '#5e1424', '#8c2434'),
  /* lange Enden der Schaerpe im Wind */
  cape0:form('M50 96 Q30 100 14 114 Q2 126 -14 126 L-9 133 L-17 139 Q4 142 18 128 Q34 114 54 108Z', g('c'), L('M46 101 Q28 106 14 121 Q4 131 -8 132', KAd, 1.8, .85) + L('M-6 122 Q-3 131 -10 141', GO, 2.2), 2.2) + form('M52 100 Q36 108 26 124 Q18 138 6 145 L13 149 L10 154 Q28 150 36 134 Q42 118 58 110Z', g('K'), L('M50 106 Q38 114 31 128 Q25 140 14 148', '#2a0510', 1.7, .85) + L('M13 140 Q18 146 17 154', GO, 2.2), 2.2),
  cape2:'', xCape:part('saya', form('M54 100 L-6 99.4 Q-11 99.8 -10.6 103.2 Q-10 106.6 -5 106.8 L54 109Z', g('h'), L('M-4 101.6 L46 102.4', '#ff9a94', 1.3, .6) + F('M-13 96 H-5 V110 H-13Z', GO) + L('M-5 97 V110 M9 98 V110 M12.4 98 V110', LN, 1.4), 2.1) + form('M52 106 L-1 116 Q-6 117.6 -5 120.8 Q-3.6 123.8 1 123.2 L55 114.4Z', g('h'), L('M2 117.8 L46 109.6', '#ff9a94', 1.3, .6) + F('M-8 113 L-.4 111 L2.4 126 L-7 127Z', GO) + L('M-.2 113 L2 125 M12 111 L14.6 123 M15.6 111 L18 123', LN, 1.4), 2.1)),
  cape1:form('M48 90 Q42 118 33 146 Q56 151 82 146 Q84 118 80 90Z', g('K'), L('M56 100 L50 146 M66 100 V147 M74 100 L77 146', '#2a0510', 1.8, .8), 2.3),
  bein:{tr:g('n'), sk:g('n'), r:[9.6, 7.3, 7.4, 5.8], thIn:q => L(`M${q(.1, .62)} L${q(.7, .6)}`, NAl, 1.3, .7), shIn:q => F(`M${q(.52, 1.5)} L${q(.52, -1.5)} L${q(1.6, -1.5)} L${q(1.6, 1.5)}Z`, EB) + L(`M${q(.52, 1.4)} L${q(.52, -1.4)}`, LN, 5) + L(`M${q(.52, 1.4)} L${q(.52, -1.4)}`, KA, 2.6) + [.7, .86].map((t, i) => L(`M${q(t, 1.2)} L${q(t + (i % 2 ? -.1 : .1), -1.2)}`, EBd, 1.5)).join(''),
    foot:(x, y) => form(`M${x - 7} ${y - 6} L${x + 6} ${y - 6.4} Q${x + 8} ${y - 1} ${x + 13} ${y + .6} Q${x + 20} ${y + 2} ${x + 21} 157 H${x - 8.6} Q${x - 9} ${y} ${x - 7} ${y - 6}Z`, EB, sd(`M${x - 10} ${y + 1} Q${x} ${y + 4} ${x + 22} ${y + 3} V160 H${x - 10}Z`, .14) + F(`M${x - 12} ${y + 4} H${x + 24} V160 H${x - 12}Z`, HA) + L(`M${x - 12} ${y + 4} H${x + 24}`, LN, 1.3) + L(`M${x + 1} ${y + 4} L${x + 13} ${y - .4} M${x + 17.6} ${y + 1.4} L${x + 14.6} ${y + 4}`, LN, 4) + L(`M${x + 1} ${y + 4} L${x + 13} ${y - .4}`, KA, 2.2), 2.2)},
  torso:form('M43 80 Q51 71 68 71 Q85 71 90 80 Q90 97 82 112 Q62 119 43 111 Q38 95 43 80Z', g('c'), sd('M78 68 Q86 92 74 118 H98 V68Z', .24) + F('M52 72 L68 98 L86 72Z', NAd) + L('M50 72 L70 103 M90 74 L64 104', LN, 6.6) + L('M50 72 L70 103', EB, 4) + L('M90 74 L64 104', EB, 4), 2.3)
    + form('M41 99.6 Q62 108 85 98.6 L83.4 112.6 Q62 121 42 113.4Z', g('a'), sd('M41 109 Q62 117.6 85 108 V124 H41Z', .22) + L('M41.4 106.4 Q62 114.6 84.6 105.4', LN, 4.6) + L('M41.4 106.4 Q62 114.6 84.6 105.4', GO, 2.5), 2.1)
    + form('M60 106 Q53 101.4 51.6 106.6 Q51.4 112 59.6 112.4 Q66 118.6 71.6 113.6 Q74 107.6 66.6 107 Q63.6 103.4 60 106Z', KA, L('M60 108 Q56 106.4 54.6 108 M65.6 110 Q69 109.6 70 111.4', KAd, 1.3), 1.8) + C(63, 109.8, 3, GO, 1.5),
  /* Lackdose mit Goldmond */
  bag:L('M78 107 V113', LN, 3.2) + L('M78 107 V113', GO, 1.5) + form('M72.6 112.6 Q79 110.6 85.4 112.4 L85 126 Q79 128.4 73 126.2Z', g('a'), C(79, 119.6, 3.6, GO) + C(80.6, 118.6, 3, HA) + L('M72 116 Q79 114 86 116', LN, 1.2), 1.8),
  /* Hakama: zwei weite Hosenbeine mit tiefen Falten */
  sk0:form('M44 103 Q27 120 11 143 Q28 151.6 50 148.4 Q59 128 59 108Z', g('n'), sd('M56 104 Q55 130 44 154 H64 V104Z', .24) + falten('M48 110 Q34 126 24 145 M53 113 Q45 130 37 147', 'M45 110 Q31 126 20 142 M50.4 114 Q42 130 33 146') + L('M11 139 Q28 147.6 52 144.4', KA, 4.4) + L('M11 135.4 Q28 144 53 140.8', GO, 1.3), 2.4),
  sk1:form('M66 105 Q84 101 94 116 Q101 131 103 143 Q91 149.6 77 147.6 Q73 126 64 110Z', g('n'), falten('M76 112 Q85 126 87.4 145 M83 112 Q92 124 95.6 143', 'M79 113 Q88 126 90.6 144') + L('M104 139 Q91 145.6 76 143.6', KA, 4.4) + L('M103 135.4 Q91 142 75 140', GO, 1.3), 2.3),
  arm:(a, b, s) => seg(a, b, 8.8, 8, KA, {sh:s === 'L' ? 1 : 0, so:.24, in:q => L(`M${q(.7, .8)} Q${q(.82, .1)} ${q(.74, -.7)}`, KAd, 1.5, .9)}),
  /* Unterarm: Stulpe aus drei Lackschienen, Aermelbund */
  fore:(a, b, s) => seg(a, b, 8, 5.8, HA, {join:1, sh:s === 'R' ? -1 : 1, so:.2, in:q => F(`M${q(-.6, 1.5)} L${q(-.6, -1.5)} L${q(.24, -1.5)} L${q(.24, 1.5)}Z`, KA) + L(`M${q(.24, 1.4)} L${q(.24, -1.4)}`, LN, 1.8)}) + quer(a, b, .66, form('M-7.4 -6 Q0 -8.4 7.4 -6 L6 6.4 Q0 8.6 -6 6.4Z', g('a'), L('M-7 -3.4 Q0 -5.6 7 -3.4', GO, 1.7) + L('M-1.6 -2 L-1.4 5', NAl, 1.4, .8), 1.8)),
  lob:q => reihe(q, 8, 20.6, 14.4, g('a')) + reihe(q, -4, 10, 13.4, g('a')) + form(`M${q(-9.6, -10)} Q${q(-7, 0)} ${q(-9.6, 11)} L${q(-3.6, 13.6)} Q${q(-1, 0)} ${q(-3.6, -13)}Z`, GO, sd(`M${q(-10, -14)} L${q(0, -14)} L${q(0, -3)} L${q(-10, -3)}Z`, .2), 1.8),
  /* dunkles Halstuch in zwei Lagen ueber dem Kimonokragen */
  mant:form('M34 88 Q34 76 48 70 Q67 65 86 70 Q100 76 99 88 Q88 95 78 93 L67 101 L56 93.4 Q44 95 34 88Z', g('c'), L('M40 86 Q42 79 50 75 M92 85 Q91 79 86 75', KAd, 1.7, .8) + sd('M88 68 Q98 80 90 98 H104 V68Z', .2), 2.3) + form('M44 80 Q42 70 52 68 H90 Q99 72 96 81 Q88 91 71 92.4 Q52 91 44 80Z', g('n'), L('M46 78 Q58 87 72 87 Q86 86.4 95 77 M50 87 Q60 83 68 88', NAd, 1.8, .9) + L('M49 82 Q58 88.6 70 89.4', NAl, 1.4, .6), 2.2),
  head:part('band', form('M52 13 Q36 10 24 20 Q12 31 -3 28 L1 35 L-5 40 Q14 44 28 31 Q38 21 53 20Z', g('c'), L('M48 16 Q36 16 26 26 Q14 36 2 35', KAd, 1.7, .85) + L('M6 26 Q9 34 5 42', GO, 2), 2.1) + form('M53 14 Q43 18 38 28 Q32 42 20 48 L26 51 L26 57 Q40 50 45 36 Q49 24 57 20Z', g('K'), L('M52 18 Q45 22 41.6 31 Q37 44 27 51', '#2a0510', 1.6, .85), 2))
    + part('zopf', form('M56 14 Q50 3 40 -2.4 Q27 -8 16 -2 Q5 5 3.4 19 Q9 13.4 14.4 13 Q10 22 13 31 Q18 21 26 17.6 Q25 24 28.6 29 Q32 20 40 17 Q48 15.4 54 20Z', g('a'), L('M52 13 Q42 3 29 2.6 Q17 4 9 12 M52 16 Q42 10 31 11 Q21 15 15 24', HAl, 1.7, .85) + L('M44 1.6 Q33 -3.4 22 .6', '#a8a0cc', 1.4, .5), 2.2))
    + form('M49 78 Q35 62 37 43 Q40 23 56 14 Q72 6 90 13.6 Q105 24 106 45 Q106 62 98 76 Q74 88 49 78Z', g('a'), L('M58 13 Q46 28 44 46 M57 14 Q52 26 51 36 M60 13 Q76 14 90 24 M44 52 Q45 65 52 75', HAl, 1.7, .8) + L('M42 38 Q45 27 52 20.6', '#a8a0cc', 1.6, .5), 2.4)
    + form('M49 11 Q53 5 60 8.6 L63.6 17 Q58 22 51 19Z', KA, L('M50.4 14.6 Q56 14.6 62 11.6', GO, 2.2), 1.9)
    + L('M40 47 Q48 50 57 49', LN, 4.6) + L('M40 47 Q48 50 57 49', KA, 2.4)
    + maske(part('eyes', augen('#ffe79a')) + part('lid', F('M54 38 H106 V62 H54Z', '#0c0406'), hid), part('grin', F('M60 64 H100 V84 H60Z', '#ff5a2a', .75), hid)),
  /* Kurzschwert: leicht gebogen, Haertelinie, rundes Stichblatt, umwickelter Griff */
  dolch:id => form('M-3.6 9 Q-4.2 32 1.6 53 Q5.4 48 4.8 38 Q3.8 24 3.8 9Z', g('B'), F('M-6 8 Q-6.4 34 1.4 56 L2 50 Q-2.6 40 -2 32 Q-3 26 -1.6 22 Q-2.6 15 -1.6 8Z', '#fff', .9) + L('M1.8 10 Q1.8 30 3.8 44', '#6c7690', 1.3, .9) + part('sh' + id, L('M.2 13 Q.2 26 1.6 38', '#fff', 1.5, .9), {op:.35}), 1.9)
    + form('M-2.8 -11.6 H2.8 V6 H-2.8Z', EB, L('M-3 -10.6 L3 -6.4 M3 -10.6 L-3 -6.4 M-3 -5 L3 -.8 M3 -5 L-3 -.8', '#7a1022', 2), 1.8) + form('M-3.4 -13.8 Q0 -15.2 3.4 -13.8 V-10.8 H-3.4Z', GO, '', 1.6) + form('M-8.6 6.8 Q-8.6 3.8 0 3.8 Q8.6 3.8 8.6 6.8 Q8.6 9.8 0 9.8 Q-8.6 9.8 -8.6 6.8Z', GO, sd('M0 2 V12 H10 V2Z', .22) + L('M-5 5.6 Q0 5 4 5.6', '#fff', 1, .5), 1.8),
  /* bleibt zurueck: die Maske an ihrer Schnur */
  fetzen:L('M2 -5 Q-14 0 -30 13 M3 -4 Q3 4 1 14', LN, 4) + L('M2 -5 Q-14 0 -30 13 M3 -4 Q3 4 1 14', KA, 2) + at(-70, -13, 0, .7, maske('').replace(/ID_F/g, 'ID_F2'))};
skin('assassin_s2', () => bau('nb2', opt), {lag:{wehe:{src:c => (c.hx || 0) * 1.2 + (c.tw || 0) * .7 + (c.hd || 0) * .6, w:6, z:.3, g:1.3}},
  extra(T, c, v){ const p = c.ph * W2, w = v('wehe'), H = T.torso; haengt(T, [77, 107], [80, 128]); { /* vorderes Hosenbein folgt dem Knie, wird bei gehobenem Knie weiter statt steif abzustehen, der Saum bleibt ueber dem Boden */
      const s = T.sk1, k = T.shankL.P, r = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / HR.R; q = Math.min(40, r(s.P, k) - r(s.p, J.knL)); s.sx = 1 + Math.min(.42, Math.max(0, -14 - q) * .014); s.a = Math.max(-14, q) - kl(v('cloth') * .5, 5) + .8 * Math.sin(p - 1.6); const S = Math.sin(s.a * HR.R), K = Math.cos(s.a * HR.R); s.sy = Math.max(.3, Math.min(1, ...[[77, 149], [92, 149], [103, 144]].map(([x, y]) => (155.4 - s.P[1] - S * s.sx * (x - s.p[0])) / (K * (y - s.p[1])))) ); }
     T.saya = {p:[56, 106], P:on(H, [56, 106]), a:H.a * .6 + 1.2 * Math.sin(p - 1)};
    T.zopf = {p:[55, 14], P:[55, 14], a:kl(w * .6 - T.head.a * .3 + 1.6 * Math.sin(p - .8), 14)}; T.band = {p:[54, 15], P:[54, 15], a:kl(w * .9 - T.head.a * .5 + 3 * Math.sin(p - 1.5), 20), k:3 * Math.sin(p - 2.3)}; }}); }

/* =====================================================================================================================
   3 Prestige: The Obsidian Sentence. Henker in schlanker Ruestung aus geschliffenem Obsidian: wenige grosse Facetten, feine Platinkanten, hoher spitzer Helm mit einem einzigen Leuchtschlitz, glattes schwarzes Seidentuch, Klingen aus schwarzem Glas.
   Beim Tod laufen leuchtende Risse durch die Platten, dann zerspringt er in Splitter; eine Klinge steckt im Boden, davor liegt der leere Helm und sein Schlitz erlischt
   ===================================================================================================================== */
{ const G0 = '#0a0b15', G1 = '#161523', G2 = '#23213a', G3 = '#56527c', G4 = '#918fba', PT = '#eef2fb', PTd = '#8f9ab8', SE = '#17142a', SEl = '#453b6c', SEd = '#0a0813', LI = '#d9ccff', LIt = '#8a6cff';
const pg = z => 'M' + z.map(p => n(p[0]) + ' ' + n(p[1])).join(' L') + 'Z', zug = z => pg(z).slice(0, -1);
/* Facette (Flaeche ohne Kontur, Rand in eigener Farbe schliesst die Fugen) */
const fc = (z, c) => `<path d="${pg(z)}" fill="${c}" stroke="${c}" stroke-width=".5"/>`;
/* Platinkante aussen an einer Platte (liegt im Beschnitt der Platte, die Kontur kommt zuletzt) und Platinlinie auf der Flaeche */
const kante = (z, w = 1) => { const d = typeof z === 'string' ? z : zug(z); return L(d, PTd, 4.6 + 2 * w) + L(d, PT, 3.4 + 2 * w); };
const linie = (z, w = 1.9) => { const d = typeof z === 'string' ? z : zug(z); return L(d, LN, w + 2.4) + L(d, PT, w); };
const platte = (z, fac, kn = '', sw = 2.2) => form(pg(z), G1, fac.map(f => fc(...f)).join('') + kn, sw);
/* Achsen eines Glieds: q(entlang, quer), quer > 0 = im Bild links bzw. unten */
const achs = (a, b, m = 1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return (s, t) => [a[0] + u[0] * s - u[1] * t * m, a[1] + u[1] * s + u[0] * t * m]; };

/* ---------- Helm ---------- */
const LICHT = 'M55 41 Q64.6 45 73 49 Q77 51 80 52.2 Q82.8 51 86.4 48.8 Q93 45 99.4 42 Q95.8 49.4 89.4 52.4 Q84.6 54.2 80 54.2 Q75.4 54.4 69.6 53.2 Q61 50.2 55 41Z', KERN = 'M60.6 45.6 Q69 48.8 75 51.8 Q71 52.8 67.4 51.4 Q63.6 49.4 60.6 45.6Z M96.6 45.4 Q90.6 48.2 85 51.4 Q88.4 52.2 91 50.8 Q94.4 49 96.6 45.4Z';
const blick = () => `<ellipse cx="70.4" cy="50.4" rx="14" ry="8" fill="url(#ID_G)"/><ellipse cx="87.4" cy="49.8" rx="13" ry="8" fill="url(#ID_G)"/>` + F(LICHT, LI) + F(KERN, '#fff');
const SCHLITZ = [[47, 34], [80, 49], [103, 36], [103, 44], [90, 55.6], [80, 57.6], [69, 56.6], [51, 46]];
const ATEM = 'M62.8 64 L65.4 65.4 L67.8 78.4 L65.4 76.4Z M69.8 66.4 L72.4 67.4 L73.8 82.4 L71.4 80.8Z M95.2 63.4 L93 65 L91 77.4 L93 75.2Z M89.8 66 L87.4 67.2 L86.4 81.4 L88.4 79.8Z';
const helm = (licht, ex = '') => { const st = [80, 47], nu = [80, 57], ki = [82, 95], sp = 'M61 -5.6 Q74 16 80 47', um = 'M61 -5.6 Q68 4 79 10.6 Q93 20 99.6 35 Q102.4 43 101.6 51 L94.6 73.6 L82 95 L65 87.6 L50.6 70.4 L45.2 52 Q44 40 49.4 27 Q57 11 61 -5.6Z';
  return form(um, G2, F('M61 -5.6 Q59.6 16 51 37 L80 50 Q74 16 61 -5.6Z', G3) + F('M61 -5.6 Q63 22 77 46 L80 47 Q74 16 61 -5.6Z', G4, .75) + F(sp + ' L104 34 L104 8 Z', G1) + F('M61 -5.6 Q82 14 92 41 L106 34 V6Z', G0) + L('M61 -5.6 Q68 4 79 10.6 Q93 20 99.6 35', G3, 4.6)
      + fc([[44, 52], [47, 34], [55, 48], [68, 90], [50, 72]], G1) + fc([[55, 46], nu, ki, [67, 90]], G2) + fc([nu, [103, 42], [103, 60], [94.6, 73.6], ki], G0)
      + F(ATEM, '#050409') + `<clipPath id="ID_A"><path d="${ATEM}"/></clipPath><g clip-path="url(#ID_A)">${licht ? part('grin', F('M56 60 H102 V86 H56Z', LI), hid) : ''}</g>`
      + kante([[45.2, 52], [50.6, 70.4], [65, 87.6], ki, [94.6, 73.6], [101.6, 51]], .5) + L(sp, LN, 3.2) + L(sp, PT, 1.5) + L('M80 57 L82 91', LN, 2.8) + L('M80 57 L82 91', PTd, 1.2)
      + `<clipPath id="ID_F"><path d="${pg(SCHLITZ)}"/></clipPath>` + F(pg(SCHLITZ), '#07050f') + `<g clip-path="url(#ID_F)">${licht ? part('eyes', blick()) + part('lid', F('M44 32 H107 V60 H44Z', '#07050f'), hid) : ex}</g>` + L(pg(SCHLITZ), LN, 1.6) + (licht ? part('rs0', riss('M80 58 L74 66 L77 74 L70 82 L71 90 M77 74 L82 79'), hid) : L('M80 58 L74 66 L77 74 L70 82 L71 90 M77 74 L82 79', '#050409', 1.3))
      /* Stirnkante: schmale Obsidianleiste ueber die ganze Helmbreite, oben mit Platin eingefasst; der dunkle Grund laesst den Schlitz leuchten */
      + P('M42 26.6 L80 43 L106 27.6 L106 35 L80 50.4 L42 33.2Z', G1, 1.6) + F('M80 44 L105 29.2 L105 34.4 L80 49.4Z', G0) + L('M42 27.4 L80 43.8 L106 28.4', LN, 4.6) + L('M42 27.4 L80 43.8 L106 28.4', PT, 2.3), 2.4); };

/* Splitter: zwei Facetten und eine helle Kante */
const SPL = [[[-7, 5], [-2, -9], [6, 2]], [[-8, 0], [0, -6], [9, -2], [2, 6]], [[-4, -9], [4, -5], [6, 7], [-3, 4]], [[-9, 3], [3, -5], [8, 4]], [[-5, -5], [5, -8], [3, 8]]];
const splitter = i => { const z = SPL[i % 5]; return form(pg(z), [G2, G1, G3][i % 3], fc([z[0], z[1], [0, 1]], [G4, G3, G2][i % 3]) + (i % 2 ? L(zug([z[z.length - 1], z[0], z[1]]), PT, 3.6) : ''), 1.6); };
const riss = d => L(d, LIt, 3.2, .75) + L(d, '#f4eeff', 1.3);

const opt = {glow:['#e6dcff', '#8f74ff'], auge:LI, klinge:[[0, '#6d6b94'], [.4, '#2a2840'], [1, '#141320']], g:'#2b2942', gl:'#66638c', knoechel:L('M-7.4 -5.6 Q-1 -7.2 6 -5.4', PT, 3.4),
  defs:grad('ID_s', [[0, '#282145'], [.5, SE], [1, '#100d1c']]) + grad('ID_S', [[0, '#14111f'], [1, '#0d0b16']]),
  dunst:() => schwade('#2c2950'), rauch:i => i % 6 === 5 ? form('M-9 -3 Q-3 -7 2 -3 Q6 0 10 -2 Q8 5 2 4 Q-4 1 -8 5Z', SE, L('M-9 -3 Q-3 -7 2 -3 Q6 0 10 -2', PT, 3.4), 1.5) : splitter(i), deye:blick(),
  /* Umhang: eine lange glatte Bahn nach hinten, eine Platinlinie */
  cape0:(() => { const e = 'M46 78 Q34 86 20 98 Q4 112 -22 111 Q-13 134 17 151 Q40 143 52 118'; return form(e + ' Q60 102 64 84Z', g('s'), sd('M66 84 Q60 124 10 156 H70Z', .3) + L('M48 86 Q34 104 6 122', SEl, 1.8, .75) + L('M54 90 Q42 122 18 142', SEl, 1.6, .5) + L('M52 86 Q40 112 8 132', SEd, 1.8, .85) + kante(e, .1), 2.3); })(),
  cape2:'', cape1:form('M48 84 Q42 118 26 148 Q46 154 66 149 Q72 118 80 84Z', g('S'), L('M58 92 Q54 122 46 148', '#2a2344', 1.8, .9) + linie('M22 144.6 Q46 150.4 70 145', 1.5), 2.3),
  bein:{tr:G1, sk:G1, r:[8.4, 6.6, 6.8, 5], thIn:q => F(`M${q(-.4, 1.4)} L${q(-.4, .2)} L${q(1.3, .2)} L${q(1.3, 1.4)}Z`, G2),
    shIn:q => F(`M${q(-.4, 1.4)} L${q(-.4, .15)} L${q(1.3, .15)} L${q(1.3, 1.4)}Z`, G3) + F(`M${q(-.4, -.5)} L${q(-.4, -1.4)} L${q(1.3, -1.4)} L${q(1.3, -.5)}Z`, G0),
    sh:(k, a) => { const q = achs(k, a); return platte([q(-9, .6), q(-2, 7.6), q(5, 5), q(11.4, .4), q(5, -5), q(-2, -7.4)], [[[q(-9, .6), q(-2, 7.6), q(5, 5), q(11.4, .4)], G4], [[q(-9, .6), q(11.4, .4), q(5, -5), q(-2, -7.4)], G2]], kante([q(-2, 7.6), q(5, 5), q(11.4, .4), q(5, -5), q(-2, -7.4)], .4), 2); },
    foot:(x, y) => platte([[x - 6, y - 7], [x + 5, y - 7], [x + 10, y - 1], [x + 21, 157], [x - 8, 157], [x - 8.4, y]], [[[[x - 6, y - 7], [x + 5, y - 7], [x + 3, y + 3], [x - 8.4, y]], G2], [[[x + 5, y - 7], [x + 10, y - 1], [x + 23, 157], [x + 3, y + 3]], G3], [[[x - 8.4, y], [x + 3, y + 3], [x + 23, 157], [x - 8, 157]], G0]], kante([[x - 8, 157], [x + 23, 157]], .3) + '')},
  /* Seidenbahn zwischen den Beinen */
  xBein:part('seide', form('M55 108 H76 Q77.6 124 75 136 L66 151 L57.6 138 Q54.6 124 55 108Z', g('s'), sd('M68 106 Q72 130 64 152 H80 V106Z', .3) + L('M63.6 112 Q62 126 64.4 139', SEl, 1.6, .7) + linie('M58.4 108 Q57.6 124 60.4 136.4 L66 145.4 L72.2 135 Q74.6 124 73 108', 1.4), 2.2)),
  torso:platte([[46, 80], [54, 71], [84, 71], [89, 79], [84, 93], [74.6, 103], [79, 111], [62, 121.6], [43.4, 112], [49, 102.4], [48, 92]], [[[[46, 80], [66, 76], [65, 107], [49, 102.4], [48, 92]], G2], [[[66, 76], [89, 79], [84, 93], [74.6, 103], [65, 107]], G0], [[[43.4, 112], [49, 102.4], [63, 107.6], [62, 121.6]], G3], [[[63, 107.6], [74.6, 103], [79, 111], [62, 121.6]], G1]], linie([[44, 100.6], [63.4, 107], [80, 100.6]], 1.5) + kante([[43.4, 112], [62, 121.6], [79, 111]], .2) + part('rs2', riss('M47 104 L54 110 L52 116 M54 110 L63 108 L67 114 L74 110'), hid)),
  bag:'',
  arm:(a, b, s) => seg(a, b, 7.4, 6.2, '#2a2740', {sh:s === 'L' ? 1 : 0, so:.3, in:q => L(`M${q(.1, s === 'L' ? .6 : -.62)} L${q(.9, s === 'L' ? .6 : -.6)}`, G3, 1.6, .9)}),
  /* Armschiene: Platte mit Spitze zum Ellbogen */
  fore:(a, b, s) => { const m = s === 'R' ? 1 : -1, l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = achs(a, b, m); return seg(a, b, 6.6, 5.2, G1, {join:1, sh:0}) + platte([q(-4, 2), q(5, 8), q(l - 5, 6.6), q(l - 4, -6), q(5, -7)], [[[q(-4, 2), q(5, 8), q(l - 5, 6.6), q(l - 5, 1)], G3], [[q(-4, 2), q(l - 5, 1), q(l - 4, -6), q(5, -7)], G0]], kante([q(-4, 2), q(5, 8)], .1), 2); },
  /* Schulterplatte: gestreckter Schliff in Achsen des Oberarms */
  lob:(q, s) => { const Q = (a, b) => q(a, b).split(' ').map(Number), z = [Q(-11, -2), Q(-5, -13), Q(8, -14.4), Q(25, -4), Q(15, 9.6), Q(-4, 12)]; return platte(z, [[[z[0], z[1], z[2], Q(4, -3)], s === 'R' ? G4 : G2], [[Q(4, -3), z[2], z[3]], s === 'R' ? G3 : G1], [[z[0], Q(4, -3), z[3], z[4], z[5]], s === 'R' ? G1 : G0]], kante([z[2], z[3], z[4], z[5]]) + (s === 'R' ? part('rs3', riss('M' + [[-3, -13], [2, -6], [10, -8], [13, 0], [22, -2]].map(k => q(...k)).join(' L')), hid) : '')); },
  /* Kragenplatte: zwei Haelften, die sich zu einer Spitze schliessen */
  mant:platte([[34, 87], [43, 74], [58, 68], [86, 68], [97, 75], [102, 86], [90, 93], [70, 106], [49, 96]], [[[[43, 74], [58, 68], [72, 68], [70, 106], [49, 96]], G2], [[[34, 87], [43, 74], [49, 96]], G4], [[[43, 74], [60, 90], [49, 96]], G3], [[[72, 68], [86, 68], [97, 75], [102, 86], [90, 93], [70, 106]], G0], [[[102, 86], [90, 93], [70, 106], [84, 84]], G1]], kante([[34, 87], [49, 96], [70, 106], [90, 93], [102, 86]], .8) + part('rs1', riss('M38 78 L46 83 L45 90 L55 93 L57 100 M55 93 L62 86 L70 92 L78 90 L82 97 M70 92 L70 106'), hid), 2.3),
  head:helm(1),
  /* Klinge aus schwarzem Glas, helle Schneide, schmale Parierstange aus Platin */
  dolch:id => form('M-3.4 9 L-4.4 40 L.4 60 L4 42 L3.4 9Z', g('B'), F('M.4 8 V60 L6 44 V8Z', G0, .75) + F('M-6 8 L-1.5 8 L-1.3 40 L.6 62 L-8 44Z', PT) + F('M-1.5 8 L-1.3 40 L.6 62 L.6 8Z', G3) + L('M4.2 8 L4.8 42 L.4 61', G4, 2.6) + part('sh' + id, L('M-3 14 L-3.4 35', '#fff', 1.5, .95), {op:.35}), 1.9)
    + form('M-2.3 -10 H2.3 V7 H-2.3Z', G1, L('M-3 -6 H3 M-3 -2 H3 M-3 2 H3', PTd, 1), 1.6) + form('M-12 4.4 L0 6.4 L12 4.4 L8 8.6 L0 11.4 L-8 8.6Z', PT, F('M0 6 V13 H14 V3Z', PTd, .7), 1.7) + form('M0 -15.6 L3 -11.6 L0 -8.6 L-3 -11.6Z', PT, F('M0 -16 V-8 H4 V-16Z', PTd, .7), 1.5),
  fetzen:helm(0, part('hgl', blick())).replace(/ID_([AF])/g, 'ID_$1h')};
/* Umriss des Helms fuer das Aufliegen am Boden, HM = seine Mitte */
const HU = [[61, -6.6], [79, 10], [99.6, 34], [102.4, 51], [95, 74.4], [82, 96], [64.4, 88.6], [49.8, 71], [44.4, 52], [48.6, 27]], HM = [74, 46], TB = 2.12, RN = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
const tief = (a, s) => Math.max(...HU.map(z => HR.rot([(z[0] - HM[0]) * s, (z[1] - HM[1]) * s], a)[1]));
/* Tod: wie die Vorlage auf das Knie, dann Risse, bei TB zerspringt er. zr = Zeit seit dem Zerspringen */
const TD = B.clips.death, bis = (k, v) => [...TD.tr[k].filter(z => z[0] < 1.9), [TB - .1, v, 's'], [4.2, v]];
const tod = {...TD, ev:[[.98, 'stab'], [1.02, 'thud'], [1.3, 'crack'], [1.7, 'clank'], [1.8, 'crack'], [TB, 'shatter'], [2.52, 'thunk'], [3.45, 'lightoff']], tr:{...TD.tr, hx:bis('hx', 4), hy:bis('hy', 25), tw:bis('tw', 17), hd:bis('hd', 8), hdy:[[0, 0], [1.7, 0], [2, 2], [4.2, 2]],
  ly:[[0, 0], [.16, -14, 'o'], [.55, -16], [.98, 21, 'i'], [1.05, 22.4], [4.2, 22.4]], eoff:[[0, 0], [1.15, 0], [1.2, .7], [1.3, 0], [4.2, 0]], nar:[[0, 0], [.1, -1.4], [.6, 0], [4.2, 0]],
  stich:[[0, 0], [.2, 0], [.6, 1], [4.2, 1]], fade:[[0, 0], [TB, 0], [TB + .03, 1, 'l'], [4.2, 1]], deye:0, smk:0, moff:[[0, 0], [1.6, 0], [2.6, 1], [4.2, 1]], scr:[[0, 0], [TB, 1, 'h'], [4.2, 1]], zr:[[0, 0], [TB, 0], [4.2, 4.2 - TB, 'l']],
  rs1:[[0, 0], [1.28, 0], [1.34, 1, 'o'], [1.7, .7], [2, 1], [4.2, 1]], rs2:[[0, 0], [1.5, 0], [1.56, 1, 'o'], [4.2, 1]], rs3:[[0, 0], [1.62, 0], [1.68, 1, 'o'], [4.2, 1]], rs0:[[0, 0], [1.8, 0], [1.86, 1, 'o'], [4.2, 1]],
  hgl:[[0, 1], [2.95, 1], [3.02, .3], [3.12, .95], [3.24, .2], [3.34, .6], [3.75, 0, 's'], [4.2, 0]]}};
skin('assassin_s3', () => bau('nb3', opt), {clips:{death:tod}, lag:{wehe:{src:c => (c.hx || 0) * 1.1 + (c.tw || 0) * .7, w:5.8, z:.32, g:1.3}},
  extra(T, c, v){ const p = c.ph * W2, H = T.hips, q = [66, 108], P = on(H, q), zr = v('zr'); T.seide = {p:q, P, a:kl(v('wehe') * .7, 11) + 1.2 * Math.sin(p - 1.2), k:kl(v('wehe') * .5, 9) + 1.8 * Math.sin(p - 2), sy:Math.max(.3, Math.min(1, (155 - P[1]) / 44))};
    for(let i = 0; i < 4; i++) T['rs' + i] = {op:v('rs' + i)}; T.hgl = {op:v('hgl')};
    /* laengere Klinge: kommt nur ihre zusaetzliche Laenge dem Boden zu nah, dreht die Hand sie etwas hoeher */
    for(const s of ['R', 'L']){ const D = T['dag' + s], h = T['hand' + s], a = ((D.a + (s === 'R' ? RR : RL)) % 360 + 540) % 360 - 180, y = D.P[1], f = Math.max(155.6 - y, 53 * Math.cos(a * HR.R)) / 60; if(v('d' + s + 'f') || f >= 1 || Math.cos(a * HR.R) <= f) continue; const w = (Math.acos(f) / HR.R * (a < 0 ? -1 : 1) - a) * (1 - v('stich')); D.a += w; h.a += w; }
    if(!(zr > 0)) return;
    /* Helm: kippt frei, schlaegt auf, legt sich auf den Hinterkopf und schwingt aus */
    { const h = T.head, m = on(h, HM), a0 = h.a, u = Math.min(1, zr / .44), aE = -73, a = zr < .44 ? a0 + (aE + 14 - a0) * u * u * (3 - 2 * u) : aE + 14 * Math.exp(-5 * (zr - .44)) * Math.cos(11 * (zr - .44)), s = 1 - .2 * u, y0 = m[1] - 60 * zr + 330 * zr * zr, yB = 157 - tief(a, s) - (zr > .44 ? 7 * Math.max(0, Math.sin((zr - .44) / .2 * Math.PI)) * (zr < .64 ? 1 : 0) : 0);
      T.scrap = {p:HM, P:[m[0] + (80 - m[0]) * (1 - (1 - Math.min(1, zr / .8)) ** 2), Math.min(y0, yB)], a, sx:s, sy:s, op:1}; }
    /* Splitter: aus dem Koerper heraus, Wurf, liegen flach am Boden; einige bleiben. Jeder sechste ist ein Seidenfetzen und segelt */
    for(let i = 0; i < 20; i++){ const r = k => RN(i, k), x0 = 26 + 80 * ((i * .618) % 1), y0 = 92 + (i / 19) * 54 + r(1) * 6, tuch = i % 6 === 5, vx = (x0 - 66) * (1.1 + r(2)) + (r(3) - .5) * 40, vy = tuch ? 40 + r(4) * 30 : 40 + r(4) * 120, g2 = tuch ? 60 : 300, b = 153.6 + r(5) * 2.8, t1 = (vy + Math.sqrt(vy * vy + 4 * g2 * (b - y0))) / (2 * g2), t = Math.min(zr, t1), ab = Math.max(0, zr - t1), s = (tuch ? 1.1 : (1.75 - .5 * r(6)) * (1 - .3 * Math.min(1, zr / .5))), fl = tuch ? 1 : 1 - .6 * Math.min(1, ab / .1);
      const x = kl(x0 + vx * t * (tuch ? .6 : 1) + (tuch ? 6 * Math.sin(zr * 5 + i) : vx * .1 * (1 - Math.exp(-6 * ab))) - 60, 78) + 60, bleibt = !tuch && i % 2 === 0; T['sm' + i] = {p:[0, 0], P:[x, b < y0 ? b : y0 - vy * t + g2 * t * t], a:tuch ? 25 * Math.sin(zr * 4 + i) : ((i % 2 ? 180 : -180) * (1 + (i >> 1) % 2) + (r(7) - .5) * 26) * t / t1, sx:s, sy:s * fl, op:tuch ? Math.max(0, 1 - Math.max(0, zr - .5) / .7) : bleibt ? 1 : Math.max(0, 1 - Math.max(0, ab - .35) / .5)}; } }}); }

if(typeof window !== 'undefined') (window.HERO_SKINS = window.HERO_SKINS || {}).assassin = [
  {key:'assassin_s1', name:'Cinderstalker', kind:'variant', text:'He walked out of the fire that took the whole guild. The fire came along.', note:4.7},
  {key:'assassin_s2', name:'Oni of the Quiet Blade', kind:'theme', text:'Nobody has ever heard him draw. A few have seen the mask.', note:4.8},
  {key:'assassin_s3', name:'The Obsidian Sentence', kind:'prestige', text:'The verdict was cut from black glass. It only needs to be read once.', note:4.8}];
})();
