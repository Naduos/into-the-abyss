/* ===== Skins Nightblade (intern assassin): assassin_s1 Variante, assassin_s2 Thema, assassin_s3 Prestige. ENTWURF 31.12., nicht eingehaengt =====
   Braucht hero_rev/core.js und hero_rev/assassin.js. Bewegung, Gelenke und Clips kommen aus HR6.FIG.assassin, hier stehen nur Zeichnung und zusaetzliche lose Teile.
   Teilenamen (data-hp), Drehpunkte, Handpunkte, Griffmitte und Klingenlaenge (Spitze 53) wie in der Vorlage, damit Angriffe und Kartenanimationen passen. Doku: docs/projekt/skins.md
   Die Figur bleibt gesichtslos: dunkle Leere mit denselben zwei schmalen Augen an denselben Punkten [70.4, 50.6] [87.6, 50].
   Die Verlaeufe nbrB und nbrG stehen zusaetzlich in defs, weil der Doppelgaenger in hero_atk/assassin.js (shadeTpl) sie unter diesem Namen sucht. */
/* BS = reine Haltung der Vorlage: den Zusatz der Angriffe (HATK.reg, merkt sich die alte als _hs) bekommt der Skin beim Einhaengen selbst, sonst liefe er doppelt */
(() => { const HR = HR6, B = HR.FIG.assassin; if(!B) return;
const {n, dk, F, P, L, C, EL, sd, hl, at, grad, form, seg, on, part, reg} = HR, BS = B._hs || B.solve, J = B.J, LN = HR.OL, W2 = Math.PI * 2, hid = {op:0};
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
/* Punkte auf einem Bogen A-M-Z */
const bogen = (A, M, Z, k, f) => [...Array(k)].map((_, i) => { const t = k > 1 ? i / (k - 1) : .5, x = (1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * M[0] + t * t * Z[0], y = (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * M[1] + t * t * Z[1]; return [i, f(x, y, t, i)]; }).sort((a, b) => Math.abs(b[0] - (k - 1) / 2) - Math.abs(a[0] - (k - 1) / 2)).map(q => q[1]).join('');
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
    + [...Array(20)].map((_, i) => part('sm' + i, o.rauch(i), hid)).join('') + part('deye', augen(o.auge, 12), hid) + part('spark', F('M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z', '#fff') + L('M-7 -8 L-11 -13 M7 -7 L12 -11 M2 9 L4 15 M-8 6 L-13 9', o.auge, 1.6), hid);
  return m.replace(/ID_/g, id); };
function skin(key, svg, o = {}){ const f = {...B, key, svg, lag:{...B.lag, ...(o.lag || {})}, solve:o.extra ? c => { const T = BS(c); o.extra(T, c, k => c[k] || 0); return T; } : BS};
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
   3 Prestige: The Last Rose. Kapuze und Umhang aus schwarzen, samtigen Bluetenblaettern mit scharfem Rubinrand, Dornenranken aus Weissgold, Klingen aus dunklem Glas mit Rubinader; er zerfaellt in Bluetenblaetter, eine Rose bleibt auf dem Griff
   ===================================================================================================================== */
{ const SA = '#352a40', SAl = '#6a5878', SAd = '#17101f', RU = '#f5213f', RUl = '#ff8e98', RUd = '#8a0f30', RUt = '#4a0a22', WG = '#fff0c4', WGm = '#d6b36a', WGd = '#86703f';
/* Blattrand: umgeschlagene dunkelrote Lippe, aussen scharf leuchtend */
const rand = (e, k = 1) => L(e, RUd, 5 * k + 1.4) + L(e, RU, 4.6) + L(e, RUl, 2.8);
/* Bluetenblatt, waechst aus 0,0 nach +y; l lang, w halbe Breite, m = -1 gespiegelt */
const blatt = (x, y, a, l, w, o = {}) => { const m = o.m || 1, X = v => n(v * w * m), Y = v => n(v * l), r = `M${X(-1.04)} ${Y(.42)} C${X(-1.16)} ${Y(.62)} ${X(-.84)} ${Y(.8)} ${X(-.4)} ${Y(.89)} Q${X(-.08)} ${Y(.95)} ${X(.1)} ${Y(1.13)} Q${X(.2)} ${Y(.94)} ${X(.5)} ${Y(.86)} C${X(.94)} ${Y(.76)} ${X(1.12)} ${Y(.56)} ${X(.98)} ${Y(.34)}`;
  return at(x, y, a, 1, form(`M0 ${-3} C${X(-.5)} ${Y(-.02)} ${X(-.92)} ${Y(.18)} ${r.slice(1)} C${X(.84)} ${Y(.14)} ${X(.5)} ${Y(-.02)} 0 -3Z`, o.f || g('c'), (o.sh === 0 ? '' : F(`M${X(.14)} -4 Q${X(.6)} ${Y(.5)} ${X(.1)} ${Y(1.1)} H${X(1.6)} V-4Z`, SAd, .34)) + L(`M${X(-.1)} ${Y(.16)} Q${X(-.34)} ${Y(.46)} ${X(-.3)} ${Y(.78)}${o.ad === 0 ? '' : ` M${X(.12)} ${Y(.18)} Q${X(.42)} ${Y(.46)} ${X(.4)} ${Y(.72)}`}`, SAl, 1.4, .6) + rand(r, o.k), o.sw || 2.2)); };
/* Ranke aus Weissgold: d Verlauf, dorn = [[x, y, Winkel, Laenge]] */
const ranke = (d, dorn = [], w = 2.6) => dorn.map(([x, y, a, l = 5.4]) => at(x, y, a, 1, P(`M-2.2 .6 Q-.6 ${-l * .5} .6 ${-l} Q1 ${-l * .4} 2.2 .6Z`, WG, 1.4))).join('') + L(d, LN, w + 2.5) + L(d, WGm, w) + dorn.map(([x, y, a, l = 5.4]) => at(x, y, a, 1, F(`M-1.9 1 Q-.5 ${n(-l * .5)} .6 ${-l} Q.8 ${n(-l * .4)} 1.9 1Z`, WG))).join('') + L(d, WG, w * .5);
/* Rose von vorn: f aussen, i innen */
const rose = (x, y, s) => at(x, y, 0, s, [18, 90, 162, 234, 306].map(a => at(0, 0, a, 1, form('M-3 0 Q-11 -4 -8.4 -11 Q-4 -15.4 1 -14 Q8.6 -13.6 9.4 -8 Q9 -2 3 0Z', '#b3163a', L('M-8.4 -11 Q-4 -15.4 1 -14 Q8.6 -13.6 9.4 -8', RUl, 4) + sd('M-9 -3 Q0 -9 10 -3 V2 H-9Z', .3), 1.9 / s))).join('') + [50, 170, 290].map(a => at(0, 0, a, 1, form('M-3 1 Q-7.6 -4 -4.4 -8.4 Q2 -10.6 6 -6.6 Q7 -1 3 1Z', '#7c0d2b', L('M-4.4 -8.4 Q2 -10.6 6 -6.6', RU, 3.4), 1.6 / s))).join('') + C(0, 0, 3.6, '#4a0619', 1.5 / s) + L('M-1.6 .6 Q-.6 -2 1.4 -.6 Q2 1.4 0 1.6', RUl, 1.1));
const einzel = (i, k = 1) => at(0, 0, 0, k, form(i % 2 ? 'M0 9 Q-9 4 -8.4 -3 Q-6 -9 .6 -7.4 Q8 -9 9 -2 Q8.4 5 0 9Z' : 'M-9 3 Q-7 -6 1 -7 Q8 -7.4 10 -1 Q6 6 -1 6.6 Q-6 7 -9 3Z', i % 3 ? g('c') : '#a3143a', L(i % 2 ? 'M-8.4 -3 Q-6 -9 .6 -7.4 Q8 -9 9 -2' : 'M1 -7 Q8 -7.4 10 -1 Q6 6 -1 6.6', RU, 4.2) + L('M0 5 Q-1 0 1 -4', i % 3 ? SAl : RUt, 1.2, .8), 1.7));
const OP = 'M60 76 Q49 61 55 43.6 Q62 28 80 20.6 Q97 33 99.4 50 Q100 65 91.4 76 Q74 82 60 76Z';
const opt = {glow:['#ff8a9c', '#ff1f48'], auge:'#ffd2d8', klinge:[[0, '#4a3850'], [.5, '#241a2e'], [1, '#120a18']], g:'#2e2436', gl:'#55445e',
  defs:grad('ID_c', [[0, '#66557a'], [.4, '#3b3048'], [1, '#231a2c']]) + grad('ID_K', [[0, '#3a2c46'], [1, '#1b1322']]) + grad('ID_V', [[0, '#26060f'], [.55, '#0a0206'], [1, '#040103']]) + grad('ID_l', [[0, '#43344e'], [1, '#1d1524']]) + grad('ID_r', [[0, '#c01c42'], [1, '#5a0a24']]),
  dunst:() => schwade('#4a1a34'), rauch:i => i % 4 === 3 ? puff(i, '#241a2c', '#3c2c46', '#241a2c', '#3c2c46') : einzel(i, 1 + (i % 3) * .14),
  cape0:blatt(48, 80, 44, 78, 15) + blatt(52, 80, 24, 70, 17, {m:-1}),
  cape2:blatt(82, 80, -22, 69, 16),
  cape1:blatt(67, 82, 1, 62, 24, {f:g('r'), m:-1}),
  bein:{tr:'#3a2e46', sk:'#2c2236', thIn:q => L(`M${q(.1, .62)} L${q(.7, .6)}`, SAl, 1.4, .8), shIn:q => L(`M${q(.1, .6)} L${q(.7, .55)}`, SAl, 1.3, .7),
    foot:stiefel('#33283e', '#7a688a', RUd, (x, y) => F(`M${x + 12} ${y - 2} Q${x + 9.6} ${y + 2} ${x + 11.6} 158 H${x + 24} V${y - 2}Z`, WGm) + L(`M${x + 12.4} ${y - 1} Q${x + 10} ${y + 2} ${x + 11.6} 157`, LN, 1.2))},
  torso:form('M44 80 Q51 71 68 71 Q84 71 89 80 Q88 97 78 112 Q60 119 44 111 Q39 95 44 80Z', g('l'), sd('M76 68 Q84 92 70 118 H98 V68Z', .24) + L('M58 84 Q60 98 57 112 M74 84 Q74 98 69 112', SAd, 1.6, .9) + L('M47 84 Q45 94 48 104', SAl, 1.5, .8), 2.3)
    + ranke('M41.6 104 Q47 99.6 52 103.6 Q57 108 62.4 105 Q68 101 73 104 Q78 106 83 101', [], 2.1) + ranke('M42 100 Q47 105.6 52.6 105 Q57 101.6 62 104 Q68 107.6 73 102.6 Q78 99.6 83 103.4', [[47.4, 102.2, -14, 6.6], [54.6, 105.4, 194, 6.6], [70.4, 104.2, 168, 6.6], [76.6, 101.4, 14, 6.6]], 2.1) + form('M62.4 97.4 L68.6 105 L62.4 114 L56.2 105Z', RU, F('M62.4 96 L70 105 L62.4 115Z', RUd, .6) + L('M59.4 104.2 L62.2 101', '#fff', 1.4, .7), 2) ,
  /* Knospe an einer Ranke */
  bag:ranke('M78 104 Q80.4 111 78.6 118', [], 1.3) + form('M78.6 117 Q72.6 121 74.6 128 Q78 132 82 128.6 Q85 121 78.6 117Z', g('r'), L('M78 119 Q76 125 79.4 130 M80 120 Q82 125 80 130', RUl, 1.2, .8), 1.8),
  sk0:blatt(49, 108, 34, 43, 13.6, {m:-1}),
  sk1:blatt(76, 109, -26, 34, 10.6),
  arm:(a, b, s) => seg(a, b, 8, 7, SA, {sh:s === 'L' ? 1 : 0, so:.24, in:q => L(`M${q(.5, .8)} Q${q(.62, .1)} ${q(.54, -.7)}`, SAd, 1.4, .8) + L(`M${q(.1, s === 'L' ? .6 : -.62)} L${q(.9, s === 'L' ? .6 : -.6)}`, SAl, 1.4, .8)}),
  fore:(a, b, s) => seg(a, b, 7.2, 5.8, '#2c2236', {join:1, sh:s === 'R' ? -1 : 1, so:.2}) + quer(a, b, .56, ranke('M-7 -5 Q0 -5.6 6.4 3.4 M6.8 -5 Q0 -5 -6 3.8', [[-6.8, -4.4, -70, 5], [6.8, -4.4, 70, 5]], 2.1)),
  /* Schulter: zwei Blaetter in Achsen des Oberarms */
  lob:q => { const e = `M${q(4, -13)} Q${q(16, -15)} ${q(21, -7.6)} Q${q(23, -1)} ${q(27, 1)} Q${q(23, 3)} ${q(20.6, 8.4)} Q${q(15, 15.6)} ${q(3, 13.6)}`; return form(`M${q(-10, -6)} Q${q(-6, -12)} ${e.slice(1)} Q${q(-8, 12)} ${q(-10, 7)} Q${q(-13, 1)} ${q(-10, -6)}Z`, g('c'), L(`M${q(-2, 0)} Q${q(6, 1)} ${q(13, 0)}`, SAl, 1.4, .7) + rand(e, .8), 2.3); },
  mant:blatt(42, 74, 60, 27, 9) + blatt(92, 74, -60, 23, 9, {m:-1}) + blatt(50, 75, 33, 28, 10.6, {m:-1}) + blatt(83, 75, -33, 26, 10.6) + blatt(67, 76, 2, 27, 12),
  head:/* Knospe: drei aeussere Blaetter, davor die Kapuze */ (() => { const eB = 'M42 28 Q46 8 58 -5 Q82 0 98 24', eL = 'M52 82 Q31 70 30 48 Q29.6 34 33 26 Q32 18 23.6 11.4 Q42 9 54 27', eR = 'M88 82 Q108 68 108.6 47 Q108.8 32 105 22 Q96 20 90 27', eF = 'M45 46 Q50 24 80 8.6 Q100 24 104 48';
    return form(`${eB} L92 50 H50Z`, g('K'), L('M59 2 Q58 14 62 26', SAl, 1.4, .7) + rand(eB, .9), 2.3) + form(`${eR} Q96 50 88 82Z`, g('c'), rand(eR, .9), 2.3) + form(`${eL} Q44 50 52 82Z`, g('c'), L('M38 22 Q34 44 42 66', SAl, 1.5, .75) + rand(eL, .9), 2.3)
      + form(`M50 82 Q40 66 ${eF.slice(1)} Q104 68 93.6 80 Q70 91 50 82Z`, g('c'), sd('M90 6 Q104 42 90 90 H112 V6Z', .22) + sd('M42 70 Q68 96 102 70 V94 H42Z', .2) + L('M50 46 Q55 29 72 18 M48.6 58 Q49 70 56 79', SAl, 1.7, .8) + rand(eF, .7), 2.4); })()
    + leere({d:OP, au:'#ffd0d8', grd:RU, lid:'#0a0206'}) + L(OP, LN, 5) + L(OP, RU, 2.3) + L('M58.6 72 Q51.6 59 57.4 44.6 Q64 30.6 79 24', RUl, 1.1)
    + ranke('M51.6 80.6 Q55 87.6 60.4 85.4 Q66 85.6 72 89.6 Q78 85 83 86.6 Q90 86 93 78.6', [], 2) + ranke('M52 84 Q57.4 83.4 61 87.4 Q66 90.6 72 87.6 Q78 90 83.4 84.6 Q88 82 93.4 82', [[58, 86.2, 204, 6.4], [87, 85, 154, 6.4]], 2) + form('M72 81 Q78.6 84 78 90.6 Q75 96.4 72 98 Q69 96.4 66 90.6 Q65.4 84 72 81Z', RU, F('M72 80 V99 H80 V80Z', RUd, .6) + L('M69 87 Q69.6 84.6 71.6 83.8', '#fff', 1.4, .7), 2),
  /* Klinge aus dunklem Glas, Rubinader, Parierstange aus Dornen */
  dolch:id => form('M-4 9 Q-6.4 24 -4 38 L1 53 L4.8 37 Q6 22 4 9Z', g('B'), F('M-8 8 Q-7 30 -3 42 L1 55 L-.4 38 Q-2.6 24 -2 8Z', '#b8a4c8', .75) + L('M.8 11 Q2.4 20 .6 28 Q-.6 34 1.2 42', RU, 2) + L('M1.6 21 L4.6 17 M.6 30 L3.8 27', RU, 1.2) + L('M.8 11 Q2.4 20 .6 28 Q-.6 34 1.2 42', RUl, .8) + part('sh' + id, L('M-3 14 Q-4 24 -2.8 34', '#fff', 1.4, .9), {op:.35}), 1.9)
    + form('M-2.4 -10 H2.4 V7 H-2.4Z', RUt, L('M-3 -6 l6 2.4 M-3 -2.4 l6 2.4 M-3 1.2 l6 2.4', WGm, 1.1), 1.7) + form('M0 4 Q-5 2.4 -11.4 5.6 Q-8.6 6.6 -7.4 9.8 Q-3.6 8 0 9.8 Q3.6 8 7.4 9.8 Q8.6 6.6 11.4 5.6 Q5 2.4 0 4Z', WG, sd('M0 2 V12 H13 V2Z', .16), 1.8) + C(0, -11.4, 2.7, RUd, 1.6),
  fetzen:at(-1, -6, 0, 1, ranke('M2 10 Q9 5 2 0 Q-5 -4 -1 -9', [[5.6, 5, 84, 4.4], [-3, -4, -80, 4.4]], 2) + at(-2, -16, -8, 1, form('M-6 6 Q-18 6 -20 -2 Q-12 -3 -4 2Z', '#3c5a3e', L('M-17 0 Q-10 1 -5 4', '#7fa07c', 1.1), 1.7) + form('M6 6 Q17 7 20 0 Q12 -3 4 2Z', '#3c5a3e', L('M17 1 Q10 2 5 4', '#7fa07c', 1.1), 1.7) + rose(0, -4, 1.02))),
  boden:[[70, 154, 2, .8], [89, 153.2, 3, .74], [140, 154, 1, .7]].map(([x, y, i, s]) => at(x, y, i * 24, [s, s * .55], einzel(i))).join('')};
skin('assassin_s3', () => bau('nb3', opt).replace('<g data-hp="spark"', part('blt', opt.boden, hid) + '<g data-hp="spark"'), {
  extra(T, c, v){ haengt(T, [77, 107], [79, 130]); T.blt = {op:Math.min(1, Math.max(0, v('scr') * 1.6))}; }}); }

if(typeof window !== 'undefined') (window.HERO_SKINS = window.HERO_SKINS || {}).assassin = [
  {key:'assassin_s1', name:'Cinderstalker', kind:'variant', text:'He walked out of the fire that took the whole guild. The fire came along.', note:4.7},
  {key:'assassin_s2', name:'Oni of the Quiet Blade', kind:'theme', text:'Nobody has ever heard him draw. A few have seen the mask.', note:4.8},
  {key:'assassin_s3', name:'The Last Rose', kind:'prestige', text:'One rose for every name on the list. This one is still in bloom.', note:4.8}];
})();
