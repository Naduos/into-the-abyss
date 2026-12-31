/* ===== Skins Stormweaver: stormweaver_s1 Variante, stormweaver_s2 Thema, stormweaver_s3 Prestige. ENTWURF 31.12., nicht eingehaengt =====
   Braucht hero_rev/core.js, deadeye.js (HR6.rng) und stormweaver.js. Bewegung, Gelenke, Clips und Sehne kommen aus HR6.FIG.stormweaver, hier stehen nur Zeichnung und zusaetzliche lose Teile.
   Teilenamen (data-hp), Drehpunkte, Handpunkte, Bogenmasse (Griff 0,0, Sehne bei x -10.4, y +-51, Spitze y +-57) und Pfeillaenge (Nocke 0, Spitze 55) wie in der Vorlage. Doku: docs/projekt/skins.md
   Augenpunkte fuer spaeter wie die Vorlage: [60.4, 48.6] [77.6, 48] */
(() => { const HR = HR6, B = HR.FIG.stormweaver, Q = HR.rng; if(!B || !Q) return;
const {n, lt, dk, F, P, L, C, EL, sd, hl, at, grad, form, seg, on, add, rot, ang, skirt, chain, part, reg} = HR, J = B.J, LN = '#0f0c18', W2 = Math.PI * 2, hid = {op:0};
const SK = '#f2c9a2', LU = 24, LF = 23, LUl = 20, LFl = 18, QM = [25, 66], QA = -36, sf = (d, o, c = '#0c2236') => F(d, c, o);

/* ---------- Gemeinsames ---------- */
const pkt = p => p.map(n).join(' '), qb = (a, m, b) => t => [0, 1].map(i => (1 - t) * (1 - t) * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]);
/* Blatt, Feder oder Splitter laengs der Kurve a-m-b, groesste halbe Breite w bei Anteil q */
const blatt = (a, m, b, w, q = .45, k = 8) => { const f = qb(a, m, b), nr = t => { const p = f(Math.max(0, t - .01)), r = f(Math.min(1, t + .01)), x = r[0] - p[0], y = r[1] - p[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }, br = t => w * (t < q ? .5 + .5 * Math.sin(t / q * Math.PI / 2) : Math.cos((t - q) / (1 - q) * Math.PI / 2) ** .8);
  const s = v => [...Array(k + 1)].map((_, i) => { const t = i / k, p = f(t), z = nr(t), r = br(t) * v; return pkt([p[0] + z[0] * r, p[1] + z[1] * r]); }); return {d:`M${s(1).join(' L')} L${s(-1).reverse().slice(1).join(' L')}Z`, f, p:(t, v) => { const c = f(t), z = nr(t), r = br(t) * v; return pkt([c[0] + z[0] * r, c[1] + z[1] * r]); }}; };
/* Blitz als Linie: Schein und Kern */
const zz = (d, c, w = 1.5, kern = '#f6fffd') => L(d, c, w + 2.6, .4) + L(d, kern, w);
/* Gesicht der Vorlage: Hals, Kopfform, Sturmaugen, Blitzmal, Muender. o.sh = Schatten von Haar, Helm oder Hut, o.au = Farbe der Augen */
const FACE = 'M50.4 45 Q51 29 67 27.4 Q83 28.4 85.4 43.6 Q85.6 52.6 80.6 60.6 Q75 68.2 70 68.4 Q61.4 67.4 55.4 59.6 Q50.8 53 50.4 45Z', AU = [[60.4, 48.6, -1], [77.6, 48, 1]], AD = 'M-5.6 .6 Q-1 -4 5.8 -2.6 Q4.8 2.8 .4 3.6 Q-3.8 3.4 -5.6 .6Z';
const hals = form('M57 58 Q58 67 55 73 Q65 79 76 73 Q73.6 67 74 62Z', SK, sd('M54 60 Q64 72 77 66 V72 Q66 75 54 70Z', .34), 2);
const gesicht = o => form(FACE, 'url(#ID_f)', F(o.sh, dk(SK, .5), .28) + sd('M52 57 Q60 68.6 70 69 L66 73 H48Z', .12), 2.1)
  + part('eyeD', AU.map(([x, y, m]) => at(x, y, 6 * m, [m, 1], form(AD, '#dfe8f2', C(0, 0, 2.6, '#5d7690') + C(0, 0, 1.2, '#1a2430'), 1.2) + L('M-6.4 .8 Q-1.6 -5 6.4 -3.2', LN, 2.1))).join(''), hid)
  + part('eyes', AU.map(([x, y, m]) => `<circle cx="${x}" cy="${y}" r="10.5" fill="url(#ID_e)" fill-opacity=".75"/>` + at(x, y, 6 * m, [m, 1], form(AD, o.au || '#8fd6ff', F('M-4.2 .6 Q-.4 -3 4.6 -2 Q3.4 2 .4 2.6 Q-2.8 2.4 -4.2 .6Z', '#fff'), 1.2) + L('M-6.4 .8 Q-1.6 -5 6.4 -3.2', LN, 2.1))).join(''))
  + part('lid', [[60.4, 48.6, 6.4], [77.6, 48, 6.2]].map(([x, y, r]) => EL(x, y, r, 4.5, dk(SK, .06)) + L(`M${n(x - r)} ${y} Q${x} ${n(y + 4.4)} ${n(x + r)} ${n(y - .4)}`, LN, 1.8)).join(''), hid)
  + F('M69.4 48 L73.4 57.4 Q72 60 68.4 59 Q69 53.4 69.4 48Z', dk(SK, .3), .42) + L('M70 49.8 L73.4 57 Q72.4 59.4 69.4 58.8', '#8a4c34', 1.3) + part('brow', L('M53 41.6 Q59 40.4 66 45 M72.4 44.8 Q78.6 39.6 85 40.6', o.br || '#8a5e24', 2.6))
  + part('mark', L('M57.4 53.6 L54.8 58 L58.4 57.6 L56.4 62', o.ma || '#3f9dff', 3, .35) + L('M57.4 53.6 L54.8 58 L58.4 57.6 L56.4 62', o.mk || '#c9efff', 1.4)) + part('mth', L('M65.8 63.2 Q70.6 62.4 76 62.4', '#8a3a30', 1.9)) + part('mth2', L('M65.4 62 Q71 65.4 76.6 61', '#8a3a30', 1.9), hid) + L('M68.6 66 Q70.6 66.6 73 65.8', dk(SK, .3), .9, .6);
/* Haende: Faust in der Huefte und Hand mit dem Pfeil zwischen den Fingern */
const huefte = (gl, x = '') => form('M-7.4 -5 Q-2 -8 4 -6.8 Q8.4 -5 8.2 -.4 Q8 5 3 6.6 Q-3.4 7.2 -7.4 4.6Z', gl, sd('M-8 1 Q0 5 10 0 V10 H-8Z', .24) + x + L('M3 -6.4 Q5.6 -3 4 .4 M-.8 -6.8 Q1.4 -3 0 .6 M6.6 -4.6 Q8.4 -2 7.4 .8', LN, 1.15, .9), 1.9) + P('M-3 1.6 Q1 -1 5.6 .8 Q6.6 3.4 3.8 4 Q0 4.4 -3 4Z', lt(gl, .1), 1.3);
const greif = (gl, sp = SK, x = '') => form('M-11 -5 Q-5 -7.6 1 -6.6 Q6.6 -5.6 7 -1.6 Q6.8 3.6 2 5.6 Q-5 7.6 -11 5Z', gl, F('M1.6 -9 H9 V9 H1.6Z', sp) + L('M1.6 -8 V8', LN, 1.1) + sd('M-14 2 Q-4 5 8 1 V10 H-14Z', .22) + x + L('M7.4 -2.6 H0 M7 .8 H-.4', LN, 1.1, .9), 1.9) + P('M-3 3.4 Q0 -.4 5.6 .4 Q8.6 1.4 7.4 3.4 Q3 4.6 .4 6.6 Q-3 7 -3 3.4Z', sp, 1.4);
/* Bein: Oberschenkel, Unterschenkel, Fuss, gestreckter Fuss, Knieteil. o.rock = nur der Stiefel, der Rest bleibt unter dem Kleid */
const bein = o => s => { const h = J['hip' + s], k = J['kn' + s], a = J['an' + s], [x, y] = a, m = [(k[0] + x) / 2, (k[1] + y - 1) / 2], str = part('footX' + s, at(x, y, 0, 1, form('M6 -6.6 L-3 -7.4 Q-7.6 -8.4 -9 -5.4 L-20.6 .6 Q-25.4 3.6 -22 6.6 L-19 7 H5.4 Q8 0 6 -6.6Z', o.boot, sd('M8 2.4 Q-8 1.6 -26 5 V10 H8Z', .34) + L('M-8 -3.6 L-21 3', '#120c10', 1.3, .7) + (o.x2 || ''), 2.2)), hid);
  if(o.rock) return part('thigh' + s, '') + part('shank' + s, seg(m, [x, y - 1], 7, 6.2, o.schaft, {join:1, sh:-1})) + part('foot' + s, o.fuss(x, y)) + str + part('knee' + s, '');
  return part('thigh' + s, seg(h, k, 9.4, 7.8, o.hose, {sh:-1, in:q => L(`M${q(.2, .5)} Q${q(.5, .7)} ${q(.8, .45)}`, o.falte, 1.2, .6)})) + part('shank' + s, seg(k, [x, y - 1], o.w1 || 8.2, o.w2 || 6.4, o.schaft, {join:1, sh:-1, bulge:1.1, in:o.in})) + part('foot' + s, o.fuss(x, y)) + str + part('knee' + s, o.knie ? o.knie(k, s) : ''); };
const schuh = (x, y) => `M${x - 6.6} ${y - 6} L${x + 6} ${y - 6.4} Q${x + 8.2} ${y - 1.4} ${x + 13} ${y} Q${x + 18} ${y + 1.6} ${x + 19.4} ${y + 6} Q${x + 19} 157 ${x + 17} 157 H${x - 7} Q${x - 9.2} 157 ${x - 8.4} ${y + 1}Z`;
/* Geflochtener Knoten */
const kn = (x, y, a, r, c, d, h) => at(x, y, a, 1, form(`M${-r} -1.4 Q${-r} -5.8 0 -5.6 Q${r} -5.4 ${r} -.6 Q${n(r * .7)} 5.2 0 5.4 Q${-r} 4.8 ${-r} -1.4Z`, c, L(`M${n(-r + 1.2)} -1 Q0 2 ${n(r - 1.2)} -1.8`, d, 1.2, .9) + L(`M${n(-r * .5)} -3.8 Q0 -4.4 ${n(r * .5)} -3.4`, h, 1, .6), 1.7));
/* Wehende Straehnen: eigene Kurven, Drehpunkte setzt mitHaar() */
const strang = (l, K) => l.map(p => Q.band(p, K)), BR0 = [[50.4, 58], [45, 68], [38.8, 77.6], [32, 86]], BRE = [24.4, 94];
/* Zusammensetzen in der Reihenfolge der Vorlage; x* = eigene Teile an festen Stellen */
const bau = (id, o) => { const z = k => o[k] || '', E = o.ef;
  const bolt = 'M4 -92 L-10 -62 L4 -58 L-8 -32 L5 -28 L0 0', bg = o.bgl || 'M7.4 -37 Q14.6 -22 4 -7 M7.4 37 Q14.6 22 4 7 M7.4 -37 Q2.6 -46 -7 -52 M7.4 37 Q2.6 46 -7 52';
  const s = `<defs>${o.defs}${grad('ID_f', [[0, SK], [1, '#dc9f76']])}${grad('ID_e', [[0, E.h, .95], [.35, E.m, .5], [1, E.t, 0]], 1, 1)}</defs><g class="a3-sh">${EL(62, 157.4, 58, 6.2, '#000', 0, ' opacity=".4"')}</g>`
    + z('xBack') + part('cape0', z('cape0')) + part('cape2', z('cape2')) + part('cape1', z('cape1')) + z('xCape') + [0, 1, 2, 3].map(i => [0, 1, 2].map(j => part(`s${i}${j}`, o.haar && o.haar[i] ? o.haar[i][j].svg : '')).join('')).join('')
    + part('arQ', o.pfeil, hid) + part('quiv', at(QM[0], QM[1], QA, 1, part('qgl', z('qgl')) + o.quiv)) + z('xQuiv') + part('quivF', at(QM[0], QM[1], QA, 1, z('quivF'))) + z('xKrg') + o.leg('R') + o.leg('L') + part('sk2', o.sk2) + part('sk0', o.sk0) + part('sk1', o.sk1) + z('xSk') + part('torso', o.torso) + part('armL', o.arm(LUl, 1, 1)) + part('foreL', o.fore(LFl, 1, 1)) + part('pauL', at(86, 76, 0, [-1, 1], o.pau(1)))
    + part('ring', `<ellipse rx="34" ry="6" fill="none" stroke="${E.m}" stroke-width="1.8"/>`, hid) + Q.bar('st0', E.s, 1.3) + Q.bar('st1', E.s, 1.3) + part('bow', o.bow) + part('bglow', L(bg, E.m, 5, .4) + L(o.bgl2 || bg, '#f4fdff', 1.6), hid) + part('wv', EL(0, 0, 3.4, 6, E.m, 0, ' opacity=".5"') + EL(0, 0, 1.6, 4, '#fff'), hid) + part('handL', o.faust)
    + part('head', o.head) + z('xHead') + part('arr', o.pfeil, hid) + part('armR', o.arm(LU, -1)) + part('pauR', at(45, 76, 0, 1, o.pau(0))) + [3, 2, 1, 0].map(i => part('br' + i, o.zopf ? o.zopf(i) : '')).join('') + z('xZopf') + part('foreR', o.fore(LF, 1)) + part('hrA', o.hrA) + part('hrB', o.hrB, hid)
    + part('orb', `<circle r="14" fill="url(#ID_e)"/>` + C(0, 0, 3.4, '#fff') + zz('M-3 -2 L-9 -6 L-7 -1 L-13 1 M3 1 L8 6 L9 1 L14 3', E.t, 1.2), hid)
    + ['M108 60 L118 66 L113 71 L124 79', 'M100 128 L108 133 L104 138 L115 146', 'M22 96 L14 101 L19 106 L9 113'].map((d, i) => part('zp' + i, zz(d, E.t), hid)).join('')
    + part('bolt', L(bolt, E.t, 12, .28) + F('M10 -96 L-15 -60 L-1 -57 L-13 -31 L2 -27 L0 2 L11 -33 L-1 -37 L11 -63 L-3 -66 L16 -96Z', E.m) + F('M9 -94 L-11 -61.4 L2 -58.6 L-9.4 -32.4 L4 -29 L1 -6 L8 -31.6 L-4 -35.6 L8 -61.4 L-6 -64.6 L13 -94Z', '#fff'), hid)
    + part('gsp', zz('M0 0 L-9 -3 L-13 1 L-24 -2 M0 0 L10 -4 L15 .6 L27 -3 M-3 -1 L-7 -9 L-3 -12 M4 -2 L8 -10 L5 -14', E.t, 1.4), hid) + [0, 1, 2].map(i => part('sp' + i, F('M0 -5 Q.6 -.6 5 0 Q.6 .6 0 5 Q-.6 .6 -5 0 Q-.6 -.6 0 -5Z', E.h), hid)).join('') + [...Array(8)].map((_, i) => part('em' + i, C(0, 0, 3.2, E.t) + C(0, 0, 1.6, '#fff'), hid)).join('');
  return s.replace(/ID_/g, id + '_'); };
const rest = () => { const c = {t:0, ph:0}; B.breath(c, 1); return c; };
/* hero_atk haengt seinen Zusatz an solve (altes als _hs): haengt er schon am Skin, wird die Vorlage ohne ihn gerufen */
function skin(key, zeich, o = {}){ const f = {...B, key, lag:{...B.lag, ...(o.lag || {})}, solve(c){ const T = (this && this._hs && B._hs || B.solve)(c); if(o.extra) o.extra(T, c, k => c[k] || 0); return T; }}; f.svg = () => Q.pose(zeich(), f.solve(rest()));
  for(const k of ['_hd', '_fc', '_bk', '_hq', 'html', '_hs']) delete f[k]; const art = reg(f); if(typeof window !== 'undefined') (window.HR_ART = window.HR_ART || {})[key] = art; }
/* Straehnen neu an den Kopf haengen: H = Kurven, A = [Ausschlag je Glied], drp = wie weit sie bei Flaute fallen */
const mitHaar = (T, c, H, drp, am = [4, 7, 11]) => { const v = k => c[k] || 0, ph = c.ph * W2, wi = v('wind'), wv = 1 + Math.max(-1, wi) * .9, fl = Math.max(0, -wi), cz = Math.max(-13, Math.min(13, v('hair'))), hd = T.head; H.forEach((h, i) => { const f = 2 * ph - i; chain(T, {p:hd.p, P:hd.P, a:hd.a * .5}, 's' + i, h.map(q => q.p), [Math.sin(f) * am[0] * wv - cz * .7 + Math.max(0, wi) * 2 - fl * drp[i][0], Math.sin(f - 1) * am[1] * wv - cz * .5 - fl * drp[i][1], Math.sin(f - 2) * am[2] * wv - cz * .6 - fl * drp[i][2]]); let b = null; h.forEach((q, j) => { const t = T['s' + i + j]; t.P = b ? on(b, q.p) : on(hd, q.p); b = t; }); }); };
/* Anhaengendes bleibt ueber dem Boden: so stauchen, dass sein tiefster Punkt (l unter dem Drehpunkt) hoechstens auf y liegt */
const boden = (t, l, y = 156) => { t.sy = Math.min(t.sy == null ? 1 : t.sy, Math.max(.2, (y - t.P[1]) / l)); return t; };

/* Dasselbe fuer gedrehte Umhaenge: Saumpunkte l (Ruhe) samt Drehung und Scherung */
const saumfrei = (t, l, y = 156) => { const c = Math.cos((t.a || 0) * HR.R), q = Math.sin((t.a || 0) * HR.R), k = Math.tan((t.k || 0) * HR.R); for(const p of l){ const dx = (p[0] - t.p[0]) * (t.sx || 1), dy = p[1] - t.p[1], f = dy * (k * q + c); if(f > 0) t.sy = Math.min(t.sy == null ? 1 : t.sy, Math.max(.2, (y - t.P[1] - dx * q) / f)); } return t; };

/* =====================================================================================================================
   1 Variante: Aurora Valkyrie. Dieselbe Sturmbogenschuetzin im Nordlicht: silberner Fluegelhelm mit offenem hellem Haar, Silberharnisch mit tuerkisem Email, Federplatten auf den Schultern, langer Wappenrock, Umhang als Nordlichtvorhang, Schwingenbogen
   ===================================================================================================================== */
{ const SI = '#c9d6df', SId = '#5f7486', SIl = '#f6fbfd', TU = '#17b3a6', TUd = '#0a4a55', TUl = '#7df0d2', GR = '#6ff7ac', TX = '#0f6a72', HA = '#f1e2bd', HAd = '#b0935f', HAl = '#fffbe9', g = k => `url(#ID_${k})`;
const feder = (a, m, b, w, o = {}) => { const s = blatt(a, m, b, w, .5); return form(s.d, o.c || g('s'), (o.t ? F(`M${s.p(.62, 1.6)} L${s.p(1, 2)} L${s.p(1, -2)} L${s.p(.62, -1.6)} L${s.p(.72, 0)}Z`, o.t) : '') + sf(`M${s.p(0, 0)} L${s.p(.5, 0)} L${s.p(1, 0)} L${s.p(.9, 2)} L${s.p(.5, 2)} L${s.p(0, 2)}Z`, .2) + L(`M${s.p(.08, 0)} Q${s.p(.5, 0)} ${s.p(.86, 0)}`, SId, 1.1, .8), 1.9); };
const HAAR = strang([[[50, 42], [36, 50], [34, 62], [22, 80], 9.6], [[50, 50], [42, 62], [42, 80], [30, 98], 9]], {c:HA, d:'#d2b883', h:HAl, l:HAd});
const stern = (r, q) => 'M' + [...Array(16)].map((_, i) => pkt(rot([i % 2 ? r * q : i % 4 ? r * .62 : r, 0], i * 22.5 - 90))).join(' L') + 'Z';
const lb = s => { const Y = v => n(v * s); /* Schwinge: Bogenruecken und drei Federklingen nach aussen */
  return [[[0, 38], [5, 45], [2, 56.8], 4], [[4, 26], [12, 36], [12.4, 53], 4.6], [[5, 12], [16, 22], [20.4, 42], 5]].map(([a, m, b, w]) => { const y = p => [p[0], p[1] * s]; return feder(y(a), y(m), y(b), w, {t:TU}); }).join('')
    + form(`M-3 ${Y(-7)} L4 ${Y(-7)} Q14.6 ${Y(-22)} 7.4 ${Y(-37)} Q2.6 ${Y(-46)} -6 ${Y(-51)} Q-9.6 ${Y(-53)} -7.6 ${Y(-57)} L-13 ${Y(-55.6)} Q-13.6 ${Y(-49.6)} -8 ${Y(-46.6)} Q-1 ${Y(-42)} 2 ${Y(-35)} Q6.4 ${Y(-22)} -3 ${Y(-7)}Z`, g('s'), L(`M2.4 ${Y(-9)} Q9.6 ${Y(-22)} 4.2 ${Y(-35.6)} Q.6 ${Y(-43.4)} -7 ${Y(-48)}`, TU, 2.2) + L(`M2.4 ${Y(-9)} Q9.6 ${Y(-22)} 4.2 ${Y(-35.6)} Q.6 ${Y(-43.4)} -7 ${Y(-48)}`, TUl, .9), 2.1); };
const PF = L('M0 0 H42', LN, 4) + L('M0 0 H42', '#dfe9ef', 1.8) + form('M2 -.8 L-3 -5.6 L10 -5.2 L15 -.8Z', GR, L('M2 -5 L6 -1 M6 -5 L10 -1', '#e6fff2', 1), 1.4) + form('M2 .8 L-3 5.6 L10 5.2 L15 .8Z', TU, L('M2 5 L6 1 M6 5 L10 1', '#c6fff0', 1), 1.4) + form('M39 0 L42 -5.4 L55 0 L42 5.4Z', '#d8fff0', sf('M36 .2 H56 V8 H36Z', .22), 1.6);
const steck = (x, y, a, s = 1) => at(x, y, a, s, L('M0 8 V-8', LN, 3.8) + L('M0 8 V-8', '#dfe9ef', 1.7) + form('M-.8 -5 L-5.4 -9 L-5 -20 L-.8 -23Z', GR, L('M-5 -12 L-1 -8 M-5 -16 L-1 -12', '#e6fff2', 1), 1.4) + form('M.8 -5 L5.4 -9 L5 -20 L.8 -23Z', TU, L('M5 -12 L1 -8 M5 -16 L1 -12', '#c6fff0', 1), 1.4));
/* Vorhangfalten: helle Bahnen, die von der leuchtenden Saumkante nach oben auslaufen */
const falten = l => l.map(([x, y, x2, y2, w]) => `<path d="M${x} ${y} L${n(x2 - w)} ${y2} H${n(x2 + w)}Z" fill="${g('v')}"/>`).join('');
const cape = (d, saum, fa, dn) => form(d, g('c'), falten(fa) + L(saum, '#d9ffe9', 5.4, .95) + L(dn, '#052a38', 1.7, .7), 2.4);
const opt = {ef:{h:'#e6fff4', m:'#7df5c8', t:'#22d3a8', s:'#dcfff0'},
  defs:grad('ID_s', [[0, SIl], [.5, SI], [1, '#8397a8']]) + grad('ID_a', [[0, '#eef5f8'], [.55, '#b9c8d3'], [1, '#6f8496']]) + grad('ID_t', [[0, '#3fd4bf'], [.5, TU], [1, '#0b6470']]) + grad('ID_c', [[0, '#0b3550'], [.34, '#0d6a78'], [.7, '#1fc19a'], [1, '#79f7b0']]) + grad('ID_v', [[0, '#b8ffe0', 0], [1, '#dcffe9', .55]]) + grad('ID_h', [[0, HAl], [.5, HA], [1, '#c9ab74']]),
  haar:HAAR, pfeil:PF,
  /* Umhang: drei Bahnen mit weich gewelltem Saum */
  cape0:cape('M52 70 Q28 78 12 96 Q-2 110 -18 112 Q-24 122 -14 128 Q-10 134 -14 142 Q-2 148 6 141 Q14 138 20 144 Q40 124 62 86Z', 'M-18 112 Q-24 122 -14 128 Q-10 134 -14 142 Q-2 148 6 141 Q14 138 20 144', [[34, 82, -22, 134, 5], [46, 86, 0, 150, 5]], 'M46 78 Q24 92 0 118 M54 86 Q34 110 12 134'),
  cape2:cape('M84 72 Q99 90 101 116 Q102 134 106 147 Q99 151 95 147 Q90 143 86 148 Q82 153 76 149 Q74 116 68 80Z', 'M106 147 Q99 151 95 147 Q90 143 86 148 Q82 153 76 149', [[88, 84, 99, 154, 4]], 'M84 86 Q92 112 90 140'),
  cape1:cape('M50 72 Q34 98 14 126 Q6 138 2 144 Q8 152 17 148 Q24 145 28 150 Q34 157 44 151 Q50 147 56 151 Q64 156 76 148 Q82 110 80 74Z', 'M2 144 Q8 152 17 148 Q24 145 28 150 Q34 157 44 151 Q50 147 56 151 Q64 156 76 148', [[44, 88, 11, 154, 5], [52, 92, 38, 158, 5], [66, 96, 66, 158, 4]], 'M50 90 Q40 118 24 144 M62 92 Q58 122 50 146'),
  qgl:`<circle cx="0" cy="-14" r="17" fill="url(#ID_e)" fill-opacity=".45"/>`,
  quiv:steck(-5.4, 1, -12) + steck(5.4, 1, 10) + form('M-9 0 L-7.4 54 Q0 61 7.4 54 L9 0Z', g('t'), sf('M1 -4 L1 62 H14 V-4Z', .24) + F('M-12 10 H12 V14 H-12Z M-12 40 H12 V44 H-12Z', SI) + L('M-10 10 H10 M-10 14 H10 M-10 40 H10 M-10 44 H10', LN, 1.1) + L('M-1 18 L-4.4 25 L.6 26 L-3 35', '#d9ffe9', 1.7), 2.3),
  quivF:form('M-10 -2.6 Q0 2 10 -2.6 L9.4 4.4 Q0 8.2 -9.4 4.4Z', g('s'), sf('M2 -4 V10 H14 V-4Z', .24), 1.9),
  leg:bein({hose:TX, falte:'#3fb4b0', schaft:g('a'), boot:g('a'), fuss:(x, y) => form(schuh(x, y), g('a'), sd(`M${x - 12} ${y + 3.4} H${x + 24} V160 H${x - 12}Z`, .26) + L(`M${x - 6.4} ${y - 2.6} Q${x} ${y - 4.2} ${x + 6.6} ${y - 2.8}`, TU, 2) + L(`M${x + 7} ${y + 5} Q${x + 7.6} ${y + .6} ${x + 11.8} ${y} M${x + 12.6} ${y + 5.6} Q${x + 13} ${y + 2} ${x + 15.6} ${y + 1.4}`, SId, 1.3), 2.2), x2:L('M4 -5.8 Q5.6 0 3.8 6', TU, 2),
    in:q => L(`M${q(.2, .1)} L${q(1, .1)}`, SId, 1.3, .8) + L(`M${q(.3, .62)} L${q(.86, .58)}`, '#fff', 1.4, .55), knie:k => feder([k[0] - 1, k[1] + 8.6], [k[0], k[1]], [k[0] + .4, k[1] - 13], 7.4, {c:g('s')}) + form(`M${k[0]} ${k[1] - 4.6} L${k[0] + 3} ${k[1]} L${k[0]} ${k[1] + 4.6} L${k[0] - 3} ${k[1]}Z`, TU, '', 1.3)}),
  /* Wappenrock vorn bis zum Schienbein, seitlich Federplatten */
  sk2:feder([82, 100], [92, 110], [98, 128], 8) + feder([74, 99], [80, 112], [84, 132], 8.4),
  sk0:feder([44, 98], [32, 108], [24, 126], 8) + feder([53, 99], [44, 112], [38, 132], 8.6),
  sk1:form('M51 98 Q48 120 45.4 139 L62.4 149 L79.6 139 Q77.6 118 73.6 98Z', g('t'), sf('M64 94 Q69 122 67 152 H92 V94Z', .2) + L('M45.4 139 L62.4 149 L79.6 139', LN, 9.4) + L('M45.4 139 L62.4 149 L79.6 139', SI, 6.6) + L('M56 104 Q53.4 122 52.4 134', TUd, 1.4, .8) + at(62.6, 126, 0, 1, P(stern(8.4, .34), '#e9fff6', 1.5)), 2.3),
  torso:form('M43 82 Q44 71 62 68.6 Q81 67.6 90 76 Q91 90 80 103 Q62 109 47.4 103 Q42 94 43 82Z', g('s'), sf('M76 64 Q86 88 72 112 H98 V64Z', .2) + L('M46.4 93 Q54 99.4 62 99.6 Q74 99.4 85.6 91', SId, 1.6), 2.3)
    + form('M52 73.6 Q58 71 68 71.4 Q79 70.6 85 74.6 L66 98.6Z', g('t'), sf('M68 66 L66 100 H94 V66Z', .16) + L('M52 73.6 L66 98.6 L85 74.6', '#dff7f4', 2.6), 1.9)
    + P('M74.4 72.4 L60.6 84.8 L67.6 85 L63.4 94.6 L78 81.6 L70.6 81.4 L77.6 72.6Z', '#eafff4', 1.6)
    + form('M46.4 97.6 Q62 104.4 80.6 97.6 L80 105 Q62 111.4 46.6 105Z', TUd, sd('M44 103 Q62 110 82 102.4 V114 H44Z', .24) + L('M48 99.4 Q62 105.6 79 99.6', '#3fb4b0', 1, .8), 2) + at(63.4, 104.6, 0, 1, C(0, 0, 6.4, g('s'), 1.8) + C(0, 0, 3.4, GR, 1.2)),
  arm:(l, s, a) => Q.lim(l, a ? 7.4 : 8, a ? 6.4 : 6.8, TX, {sh:s, so:.26, in:q => L(`M${q(.1, -.6 * s)} L${q(.56, -.58 * s)}`, '#3fb4b0', 1.3, .7) + F(`M${q(.64, 1.3)} L${q(.64, -1.3)} L${q(.82, -1.3)} L${q(.82, 1.3)}Z`, SI) + L(`M${q(.64, 1.3)} L${q(.64, -1.3)} M${q(.82, 1.3)} L${q(.82, -1.3)}`, LN, 1.1)}),
  fore:(l, s, a) => Q.lim(l, a ? 6.4 : 7, a ? 5.4 : 5.9, TX, {join:1, sh:0, in:q => F(`M${q(.3, 1.4)} L${q(.14, 0)} L${q(.3, -1.4)} L${q(1.5, -1.4)} L${q(1.5, 1.4)}Z`, SI) + sf(`M${q(-.4, .2 * s)} L${q(1.5, .2 * s)} L${q(1.5, 1.4 * s)} L${q(-.4, 1.4 * s)}Z`, .24) + L(`M${q(.36, 0)} L${q(1, 0)}`, TU, 2.6) + L(`M${q(.36, -.62 * s)} L${q(.8, -.6 * s)}`, '#fff', 1.3, .6) + L(`M${q(.3, 1.3)} L${q(.14, 0)} L${q(.3, -1.3)}`, LN, 1.5)}),
  /* Schulter: drei Federplatten ueber einer Silberkappe */
  pau:() => feder([2, 6], [-9, 8], [-19.4, 1], 5.4) + feder([4, 1], [-8, 0], [-20.4, -10], 5.6) + form('M-10.4 3 Q-12 -8.4 0 -10.6 Q11 -10.4 13 0 Q12.4 9 4 13 Q-6 12.4 -10.4 3Z', g('s'), sf('M3 -14 Q8 2 0 16 H18 V-14Z', .2) + L('M-9.4 4.6 Q-3 11 4 10.4 Q10 7.4 11.6 1.4', TU, 2.6), 2.2) + form('M1 -6.6 L4.6 -.4 L1 5.8 L-2.6 -.4Z', TU, '', 1.4),
  bow:lb(1) + lb(-1) + form('M-3.6 -10.6 Q1 -13 5 -10.6 V10.6 Q1 13 -3.6 10.6Z', TUd, '', 1.9) + F('M-3.4 -10.4 H5 V-7.6 H-3.4Z M-3.4 7.6 H5 V10.4 H-3.4Z', SI) + L('M-3.4 -7.4 H5 M-3.4 7.4 H5', LN, 1.1),
  faust:Q.fist('#12606a', LN), hrA:huefte('#12606a'), hrB:greif('#12606a'),
  /* Kopf: Haar im Nacken, Gesicht, Haaransatz, Helm mit Schwingen */
  head:form('M48 34 Q37 52 40 72 Q47 82 57 77 L60 40Z', g('h'), L('M49 42 Q43 58 47 75', HAd, 1.4, .8), 2) + form('M84 34 Q94 50 92.4 68 Q88 77 80 74.6 L78 40Z', g('h'), L('M88 46 Q90 60 86 73', HAd, 1.4, .8), 2) + hals
    + gesicht({sh:'M48 26 H88 V42 Q82 37 73 37.4 L67.6 43 L62 38.4 Q58 40 57 48 Q56 56 51 62Z', au:'#8ff5d0', br:'#a5814a', ma:'#22d3a8', mk:'#c9ffe6'})
    + form('M68 28 Q57.6 33.6 56.4 45 Q55.6 56 49 66.4 Q42.6 56 44.4 43 Q47 30 60 25Z', g('h'), L('M62 29 Q52.4 36 51.4 46 Q51 55 48.4 62 M57 29 Q48.6 36 47.6 47', HAd, 1.3, .85), 2) + form('M73 27.4 Q82.4 32 84.6 41.4 Q86.4 50 85 59.4 Q91.4 52 91 41 Q90 30 80 24.4Z', g('h'), L('M80 28.6 Q87 35 87.8 48', HAd, 1.3, .85), 2)
    + feder([87, 30], [99, 28], [106, 14], 4.6, {t:TU}) + feder([87, 26], [98, 21], [103.6, 5], 4.8, {t:TU})
    + form('M42.8 37.6 Q41 20 55 12 Q67 6 80 10.4 Q93.6 16.4 92.6 36.4 Q88.6 31 81.6 30.8 Q75 31 71.8 35.6 L67.8 42.4 L63.6 36 Q59 31.6 52.6 32.6 Q46.6 33.6 42.8 37.6Z', g('s'), sf('M76 4 Q88 20 84 40 H98 V4Z', .2) + L('M42.8 37.6 Q46.6 33.6 52.6 32.6 Q59 31.6 63.6 36 L67.8 42.4 L71.8 35.6 Q75 31 81.6 30.8 Q88.6 31 92.6 36.4', LN, 8.6) + L('M42.8 37.6 Q46.6 33.6 52.6 32.6 Q59 31.6 63.6 36 L67.8 42.4 L71.8 35.6 Q75 31 81.6 30.8 Q88.6 31 92.6 36.4', TU, 5.8) + hl('M50 25 Q52 18.6 58.6 15.4', 1.6, .5), 2.3)
    + form('M63.4 9.4 Q68 5 72.6 8.8 Q74.4 19 71.4 29 L67.6 35 L64 29.4 Q61 19 63.4 9.4Z', g('t'), sf('M68 2 V38 H78 V2Z', .2), 1.9)
    + feder([51, 36], [35, 38], [21, 27], 5) + feder([51, 32], [34, 31], [19.6, 15.6], 5.2, {t:TU}) + feder([51, 27.6], [37, 24], [27, 4], 5.6, {t:TU}) + C(50, 31.4, 5.4, g('s'), 1.9) + C(50, 31.4, 2.6, GR, 1.2),
  };
skin('stormweaver_s1', () => bau('sw1', opt), {extra(T, c, v){ mitHaar(T, c, HAAR, [[4, 6, 6], [2, 4, 4]], [2, 3, 5]); boden(T.sk0, 33); boden(T.sk2, 33); saumfrei(T.cape0, [[-24, 122], [-14, 143], [-2, 147], [6, 142], [20, 145]]); saumfrei(T.cape1, [[2, 145], [10, 151], [28, 151], [36, 155], [56, 152], [66, 155]]); saumfrei(T.cape2, [[106, 148], [99, 151], [86, 149], [80, 152]]); }}); }
/* =====================================================================================================================
   2 Thema: Storm Chaser. Wetterforscherin auf Sturmjagd: gelber Suedwester mit Schutzbrille, knielanger Regenmantel mit Reflexstreifen, Gummistiefel, Barometer und Funkgeraet am Gurt, Windmesser auf dem Geraeterohr, Bogen aus Antennen, Keramikisolatoren und Blitzableitern
   ===================================================================================================================== */
{ const YE = '#ffc91c', YEl = '#ffe25e', YEd = '#c07c08', PT = '#23657a', PTd = '#0d2c3a', PTl = '#5fb0c0', RO = '#e94a2c', ROd = '#8c2014', CU = '#dc8a4c', CUd = '#7a3c1a', CE = '#f4eedf', ST = '#c4ced6', STd = '#5d6a76', RF = '#eef4f4', HA = '#e6bc68', HAd = '#9a6a2c', HAl = '#ffe9ae', g = k => `url(#ID_${k})`, sy = (d, o = .3) => F(d, '#8a4a00', o);
/* Reflexstreifen laengs einer Saumkurve */
const refl = d => L(d, LN, 7.6) + L(d, RF, 5);
const tropf = (x, y, s = 1) => at(x, y, 14, s, F('M0 -3.2 Q2.6 .6 2 2 Q0 4.4 -2 2 Q-2.6 .6 0 -3.2Z', '#fffbe0', .85));
/* Keramikisolator: drei Teller */
const iso = (x, y, a, s = 1) => at(x, y, a, s, [-3.4, 0, 3.4].map((v, i) => form(`M${-[3.6, 4.6, 3.6][i]} ${v - 1.7} H${[3.6, 4.6, 3.6][i]} V${v + 1.7} H${-[3.6, 4.6, 3.6][i]}Z`, CE, sd(`M1 -9 H7 V9 H1Z`, .16), 1.4)).join(''));
const stab = (a, b, w = 1.9, c = ST) => L(`M${pkt(a)} L${pkt(b)}`, LN, w + 2.6) + L(`M${pkt(a)} L${pkt(b)}`, c, w);
/* Wurfarm: gebogenes Antennenrohr mit Querstaeben, am Ende Isolator und Blitzableiter mit Kupferkugel */
const lb = s => { const f = qb([3, 5], [16, 25], [1, 38]), p = q => [q[0], q[1] * s], d = `M2 ${5 * s} Q15.4 ${24 * s} 1 ${39 * s} L-7 ${46 * s}`;
  return [[.3, 13], [.56, 11], [.82, 9]].map(([t, l]) => { const q = f(t), e = [q[0] + l, q[1] + l * .16]; return stab(p([q[0] - 4.4, q[1] - .7]), p(e), 2.2) + C(e[0], e[1] * s, 2.2, RO, 1.4); }).join('')
    + L(d, LN, 7) + L(d, g('m'), 4.2) + L(d, ST, 4) + L(`M2 ${7 * s} Q13.6 ${24 * s} 0 ${38 * s}`, '#fff', 1, .6) + stab([-10.4, 50.4 * s], [-13.4, 57.4 * s], 2.6, CU) + C(-13.8, 58 * s, 3, CU, 1.5) + stab([-5, 45 * s], [-10.4, 51 * s], 2.4) + iso(-7.4, 47.8 * s, -48 * s, .92); };
const PF = L('M0 0 H46', LN, 4.2) + L('M0 0 H46', ST, 2) + form('M2 -.8 L-1 -5.8 H11 L14 -.8Z', YE, F('M3 -7 H6.6 L10 0 H6Z', PTd), 1.4) + form('M2 .8 L-1 5.8 H11 L14 .8Z', '#e9a90e', F('M3 7 H6.6 L10 0 H6Z', PTd), 1.4) + form('M34 -2.4 H40 V2.4 H34Z', CE, '', 1.3) + form('M41 0 L40 -4 L55 0 L40 4Z', CU, sd('M36 .2 H56 V8 H36Z', .24), 1.5);
const steck = (x, y, a) => at(x, y, a, 1, L('M0 8 V-8', LN, 4) + L('M0 8 V-8', ST, 1.9) + form('M-.8 -6 L-5.6 -4 V-18 L-.8 -21Z', YE, F('M-7 -9 L0 -12 V-15.4 L-7 -12.4Z', PTd), 1.4) + form('M.8 -6 L5.6 -4 V-18 L.8 -21Z', '#e9a90e', F('M7 -9 L0 -12 V-15.4 L7 -12.4Z', PTd), 1.4));
const HUB = [-1.6, 24], bootD = (x, y) => `M${x - 7} ${y - 7} H${x + 6.4} Q${x + 7.6} ${y - 2} ${x + 12} ${y - .6} Q${x + 19} ${y + .6} ${x + 19.6} ${y + 5} Q${x + 19.4} 157 ${x + 17.4} 157 H${x - 7.4} Q${x - 9.4} 157 ${x - 8.6} ${y + 1}Z`;
const opt = {ef:{h:'#f2fbff', m:'#7fd0ff', t:'#3f9dff', s:'#eef6fb'},
  defs:grad('ID_y', [[0, '#ffdf50'], [.5, YE], [1, '#f0a810']]) + grad('ID_p', [[0, '#3a8398'], [.5, PT], [1, PTd]]) + grad('ID_m', [[0, ST], [1, STd]]) + grad('ID_l', [[0, '#d9fbff'], [.5, '#58c4e0'], [1, '#1a5e86']]) + grad('ID_h', [[0, HAl], [.45, HA], [1, HAd]]) + grad('ID_o', [[0, '#ff7a4a'], [.5, RO], [1, ROd]]),
  pfeil:PF,
  /* Mantelbahnen hinten: vom Wind nach links geworfen, innen petrolfarbenes Futter */
  cape0:form('M50 92 Q34 104 18 112 Q6 118 -6 116 Q-4 126 2 132 Q8 139 10 145 Q30 142 44 130 L60 100Z', g('p'), sd('M64 96 Q40 118 12 128 L12 150 H66Z', .22) + L('M48 98 Q30 114 4 122 M52 104 Q36 124 14 138', PTd, 1.6, .8) + refl('M-6 116 Q-4 126 2 132 Q8 139 10 145'), 2.3),
  cape1:form('M44 96 L34 138 Q58 145 90 137 L80 96Z', PTd, '', 2.2),
  /* Geraeterohr mit Blitzableiterpfeilen und Mast des Windmessers */
  quiv:at(0, 0, 0, 1, steck(-5.6, 1, -10) + steck(5.6, 1, 10)) + form('M-9.6 0 L-8.6 54 Q0 59 8.6 54 L9.6 0Z', g('o'), sd('M1 -4 L1 62 H14 V-4Z', .24) + F('M-12 14 H12 V22 H-12Z', RF) + L('M-10 14 H10 M-10 22 H10', LN, 1.1) + L('M-10 18 H10', '#aebcc4', 1.2), 2.3),
  quivF:form('M-11 -2.6 Q0 2 11 -2.6 L10.4 4.4 Q0 8.2 -10.4 4.4Z', PTd, sd('M2 -4 V10 H14 V-4Z', .28), 1.9),
  leg:bein({hose:PTd, falte:PTl, schaft:g('p'), boot:g('p'), w1:9, w2:7, fuss:(x, y) => form(bootD(x, y), g('p'), sd(`M${x - 12} ${y + 1.4} H${x + 24} V${y + 4} H${x - 12}Z`, .2) + F(`M${x - 12} ${y + 3.8} H${x + 24} V160 H${x - 12}Z`, CE) + L(`M${x - 12} ${y + 3.8} H${x + 24}`, LN, 1.4) + hl(`M${x + 9.6} ${y + .6} Q${x + 14} ${y + .8} ${x + 16.4} ${y + 2.4}`, 1.2, .3), 2.2), x2:F('M-26 3 L-18 1 L-6 4 H8 V9 H-26Z', CE),
    in:q => F(`M${q(.02, 1.4)} L${q(.02, -1.4)} L${q(.22, -1.4)} L${q(.22, 1.4)}Z`, YE) + L(`M${q(.22, 1.4)} L${q(.22, -1.4)} M${q(.02, 1.4)} L${q(.02, -1.4)}`, LN, 1.3) + hl(`M${q(.34, .6)} L${q(.86, .56)}`, 1.3, .24), knie:() => ''}),
  sk2:form('M69 97 L80 97 Q92 112 99 131 L83 140 Q78 118 66 102Z', g('y'), sy('M66 92 L84 144 H74 L62 98Z', .26) + refl('M79.4 128.6 L96 121') + L('M76.4 114 L87.6 109', LN, 6.4) + L('M76.4 114 L87.6 109', YEl, 3.6), 2.3),
  sk0:form('M46 97 Q30 110 20.6 131 L38 140.6 Q48 122 60 102Z', g('y'), sy('M58 98 Q48 120 42 144 H64 V98Z', .22) + refl('M25.6 121 L42.6 130') + L('M36 110.6 L48 116', LN, 6.4) + L('M36 110.6 L48 116', YEl, 3.6), 2.3),
  sk1:form('M48 98 Q41 118 36.6 138.4 Q58 145.6 87.6 138.4 Q83 116 75 98Z', g('y'), sy('M65 94 Q72 118 70 148 H94 V94Z', .2) + L('M58 104 Q55 122 54 142', YEd, 1.5) + refl('M37.6 127.6 Q60 134.6 86.6 127.6') + C(57.6, 121, 2.5, PT, 1.3) + tropf(70, 119) + tropf(46, 117), 2.3),
  torso:form('M42 82 Q43 71 62 68.6 Q82 67.6 91 76 Q92 90 81 103 Q62 109 46.6 103 Q41 94 42 82Z', g('y'), sy('M76 64 Q86 88 72 112 H98 V64Z', .22) + L('M56.6 76 Q58 90 55.6 104', YEd, 1.6), 2.3)
    + P('M74.4 80.4 L62 90.6 L68.6 91 L64.6 98 L78.6 87.8 L71.6 87.4 L78 80.6Z', PTd, 0) + form('M46 97.4 Q62 104.2 81 97.4 L80.4 105.4 Q62 111.8 46.2 105.4Z', PTd, L('M48 99.6 Q62 105.8 79.4 99.8', PTl, 1, .7), 2),

  arm:(l, s, a) => Q.lim(l, a ? 8 : 8.8, a ? 7.2 : 7.8, YE, {sh:0, in:q => sy(`M${q(-.4, .25 * s)} L${q(1.4, .25 * s)} L${q(1.4, 1.5 * s)} L${q(-.4, 1.5 * s)}Z`, .26) + L(`M${q(.5, .7)} Q${q(.6, .1)} ${q(.54, -.6)}`, YEd, 1.4, .8)}),
  fore:(l, s, a) => Q.lim(l, a ? 7.2 : 7.9, a ? 6.6 : 7.2, YE, {join:1, sh:0, in:q => F(`M${q(.42, 1.4)} L${q(.42, -1.4)} L${q(1.5, -1.4)} L${q(1.5, 1.4)}Z`, PT) + L(`M${q(.42, 1.4)} L${q(.42, -1.4)}`, LN, 1.5) + sy(`M${q(-.4, .25 * s)} L${q(1.4, .25 * s)} L${q(1.4, 1.5 * s)} L${q(-.4, 1.5 * s)}Z`, .26)}),
  pau:() => form('M-12 6 Q-14 -7 -2 -9.4 Q10 -9.6 12.6 0 Q12 8.6 5 12 Q-5 13.4 -12 6Z', g('y'), sy('M3 -14 Q8 2 0 16 H18 V-14Z', .2) + L('M-10.6 4.6 Q-4 10.6 4 9 Q9 6.4 11 1', YEd, 1.5, .9) + hl('M-8 -2 Q-6 -5.6 -2 -6.8', 1.5, .5), 2.2),
  bow:lb(1) + lb(-1) + form('M-4 -11.6 Q1 -14 6 -11.6 V11.6 Q1 14 -4 11.6Z', PTd, '', 1.9) + F('M-3.8 -11.4 H5.8 V-8 H-3.8Z M-3.8 8 H5.8 V11.4 H-3.8Z', YE) + L('M-3.8 -7.8 H5.8 M-3.8 7.8 H5.8', LN, 1.2),
  bgl:'M4 -7 Q16 -24 1 -39 L-9 -49 M4 7 Q16 24 1 39 L-9 49', faust:Q.fist('#1c5264', LN), hrA:huefte('#1c5264'), hrB:greif('#1c5264', '#1c5264'),
  /* Kopf: Nackenklappe des Suedwesters, Gesicht, Haaransatz, Hut mit Schutzbrille */
  head:form('M44 30 Q30 42 20.6 60 Q18 67 24 69 Q38 74 52 72 L70 60 L90 58 Q98 46 92 30Z', PTd, L('M42 38 Q32 50 28 66 M48 44 Q42 58 41 70', '#2b5a6c', 1.5, .8), 2.3) + hals
    + form('M44.6 72.4 Q52 68 57 66.4 L65.6 75 L74.6 66.8 Q82 68 88 73 L81 82 L72.6 77.4 L66 84.4 L58 77.4 L50.6 81.4Z', g('p'), L('M50 72 L54 78 M55 69.6 L61 77 M82 71.6 L78 78 M77 69 L71 76.6', PTd, 1.2, .8), 2)
    + gesicht({sh:'M48 26 H88 V46 Q80 41 70 41.6 Q60 43 57.4 49 Q56 56 51 62Z'})
    + form('M64 32 Q56.6 37 55.6 46 Q55 54 50.4 61 Q45 53 45.4 42 L50 30Z', g('h'), L('M58 34 Q52 40 51 50', HAd, 1.2, .85), 1.8) + form('M77 32 Q83 36 84.6 43 Q86 50 84.8 57 Q89.6 50 89.4 41 L86 31Z', g('h'), '', 1.8)
    /* Krempe: vorn kurz, hinten lang herabgezogen */
    + form('M22.6 61 Q30 40 45 26 L90 26 Q99 32 101 41 Q101.6 45.4 97 44.6 Q83 36.4 67 37.6 Q54 39 47 47.6 Q40 58 29 64.4 Q21.6 67 22.6 61Z', g('y'), sy('M90 24 Q92 34 84 42 H104 V24Z', .16) + L('M25.6 60.6 Q36 53 43.6 43.6 Q52 34.6 67 33.6 Q83 32.6 97 41', YEd, 1.4, .8), 2.4)
    + form('M41.6 33.6 Q40 14 56 6.6 Q68 2.4 79 6 Q94.4 12.6 93.6 32.4 Q80 24.4 66 25.4 Q51 26.6 41.6 33.6Z', g('y'), sy('M74 0 Q88 14 86 40 H100 V0Z', .18) + L('M66 3.6 Q71 12 71 26 M54 7 Q49 16 48.6 30 M80 6 Q86 14 87.6 29', YEd, 1.4, .8) + hl('M50.4 14.6 Q53 10.4 57 8.6', 1.8, .5), 2.4) + tropf(36, 46) + tropf(89, 36, .9)
    /* Schutzbrille am Hut */
    + L('M41.4 29.6 Q52 21 67 20.4 Q83 19.8 94 28', LN, 7.4) + L('M41.4 29.6 Q52 21 67 20.4 Q83 19.8 94 28', PT, 4.4)
    + [[62, 20.4, -4], [80.4, 20, 6]].map(([x, y, a]) => at(x, y, a, 1, form('M-9 -4.6 Q-8.6 -7.4 -5 -7.6 H5 Q8.6 -7.4 9 -4.6 L8.4 4.4 Q7.6 7.4 3.6 7.6 H-3.6 Q-7.6 7.4 -8.4 4.4Z', PTd, '', 1.9) + form('M-6.2 -4 Q-5.8 -5.2 -4 -5.2 H4 Q5.8 -5.2 6.2 -4 L5.8 3.4 Q5.2 5.2 3 5.2 H-3 Q-5.2 5.2 -5.8 3.4Z', g('l'), F('M-3.6 6 L1.6 -6 H4.4 L-.8 6Z', '#fff', .4), 1.2))).join(''),
  zopf:i => { const p = BR0[i], q = BR0[i + 1] || BRE, a = ang(p, q) - 90, m = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], k = (t, da, r) => kn(...m(t), a + da, r, g('h'), HAd, '#fffbe6'); return i === 3 ? at(p[0], p[1], a, 1, form('M-3 3 Q-6 12 -1 19 Q5 12 3 3Z', g('h'), L('M0 5 V14', HAd, 1.1), 1.8) + form('M-4.4 -1 H4.4 V4.6 H-4.4Z', RO, '', 1.6)) : k(.84, 4, 5.4 - i * .5) + k(.36, -4, 5.8 - i * .5); }};
/* Barometer und Funkgeraet am Gurt */
const BA = [64.6, 105.6];
opt.torso += at(80.6, 100, -7, 1, L('M3 0 V-9', LN, 3.8) + L('M3 0 V-9', STd, 1.6) + form('M-5 -1 H5.6 V15 Q0 17 -5 15Z', PTd, F('M-3 1.6 H3.6 V6 H-3Z', '#9fe8c0') + L('M-2.4 9 H3 M-2.4 12 H3', PTl, 1.2), 1.8)) + at(BA[0], BA[1], 0, 1, C(0, 0, 9.6, g('m'), 2) + C(0, 0, 7, '#fdf8ea', 1.2) + L('M-4.6 2.8 A5.4 5.4 0 0 1 1.6 -5.1', PTl, 1.8) + L('M1.6 -5.1 A5.4 5.4 0 0 1 4.6 2.8', RO, 1.8));
opt.nadel = part('nadel', L('M0 1.6 V-4.4', LN, 1.7) + C(0, 0, 1.5, LN));
/* Windmesser: Mast am Rohr, drei Schalen laufen um die Nabe */
opt.xCape = part('mast', at(HUB[0], HUB[1], 0, 1, L('M0 0 L18 42', LN, 5) + L('M0 0 L18 42', ST, 2.4))) + [0, 1, 2].map(i => part('aa' + i, L('M0 0 H14', LN, 4) + L('M0 0 H14', ST, 1.7))).join('') + [0, 1, 2].map(i => part('an' + i, C(0, 0, 5.8, g('o'), 1.9) + EL(.9, 0, 3.4, 4.4, ROd) + hl('M-4 -1.6 Q-3.4 -3.6 -1.6 -4.4', 1.2, .4))).join('') + part('nabe', form('M-3.4 3 V-1 Q0 -5.4 3.4 -1 V3Z', g('m'), '', 1.7));
skin('stormweaver_s2', () => bau('sw2', opt).replace('<g data-hp="armL"', opt.nadel + '<g data-hp="armL"'), {extra(T, c, v){ boden(T.sk0, 41); boden(T.sk2, 40); saumfrei(T.cape0, [[-6, 116], [2, 132], [10, 146]]); const H = T.torso, w = v('wind'), ph = c.ph;
  T.cape0.sy = Math.min(1, T.cape0.sy); T.mast = {p:[46, 92], P:on(H, [46, 92]), a:T.quiv.a}; const h = on(T.mast, HUB), u = v('qg') > 0 ? Math.max(0, c.t - 2.4) : 0, sp = (ph - (u < 1.2 ? u * u / 2.4 : u - .6) / B.T) * 1080 + Math.max(0, w) * 220; T.nabe = {p:[0, 0], P:h, a:T.mast.a}; [0, 1, 2].forEach(i => { const w1 = (sp + 30 + i * 120) * HR.R, q = Math.cos(w1), a = T.mast.a * .4; T['aa' + i] = {p:[0, 0], P:h, a, sx:q, sy:1}; T['an' + i] = {p:[0, 0], P:add(h, rot([16 * q, 4 * Math.sin(w1)], a)), a:a + 16 * q}; });
  T.nadel = {p:[0, 0], P:on(H, BA), a:H.a + 34 + 7 * Math.sin(ph * W2 * 3) + Math.max(-70, Math.min(46, w * 40 - v('zz') * 26))}; }}); }

/* =====================================================================================================================
   3 Prestige: Fulgurite Empress. Bernsteinfarbenes Blitzglas: bodenlanges Gewand aus Elfenbeinseide, vorn geoeffnet ueber einer Bahn aus Glas, in der ein Blitz als Baum eingeschlossen ist; er entspringt der einen schwarzen Perle am Guertel. Stehkragen aus Glassplittern, Weissgold, Hochsteckfrisur, Mantel in tiefer Aubergine, Bogen aus Blitzglas
   ===================================================================================================================== */
{ const WG = '#f2d998', WGd = '#a8875a', WGl = '#fffaea', IV = '#f6f1e6', IVd = '#b3a08c', AU3 = '#4a2244', AUd = '#260e24', AUl = '#8a4f7c', HA = '#f0d596', HAd = '#a87c3c', HAl = '#fff6cf', g = k => `url(#ID_${k})`, sv = (d, o = .2) => F(d, '#3a1a34', o), GL = '#fff3c4', DU = '#5a1f08';
/* Goldkante laengs einer Linie, in der Form beschnitten: dunkle Innenlinie und Gold */
const kante = (d, w = 3.2) => L(d, '#6d4a28', w * 2 + 1.6) + L(d, WG, w * 2 - .4);
/* Blitzbaum (Lichtenberg-Figur): Schein und Kern */
const baum = l => { const d = l.map(([w, ...a]) => [w, 'M' + a.map(pkt).join(' L')]), m = (k, c, o) => d.map(([w, q]) => L(q, c, n(w + k), o)).join(''); return L(d.map(q => q[1]).join(' '), '#fff0a0', 6, .26) + m(1.7, '#ffe07a', 1) + m(0, '#ffffff', 1); };
/* Glassplitter mit Facette und Goldkante */
const splitter = (a, m, b, w, o = {}) => { const s = blatt(a, m, b, w, o.q || .38, 6); return form(s.d, o.c || g('g'), F(`M${s.p(0, 0)} L${s.p(.5, .1)} L${s.p(1, 0)} L${s.p(.9, 2)} L${s.p(.5, 2)} L${s.p(0, 2)}Z`, GL, .42) + (o.in ? o.in(s) : '') + kante(s.d, 1.5), 2); };
const perle = (x, y, r) => C(x, y, r + 2.6, g('w'), 1.8) + C(x, y, r, g('p'), 1.4) + EL(x - r * .32, y - r * .38, r * .3, r * .2, '#e9e4ff', 0, ' opacity=".75"');
const lb = s => { const Y = v => n(v * s), d = `M-3 ${Y(-7)} L5 ${Y(-8)} Q17 ${Y(-22)} 9 ${Y(-38)} Q3.4 ${Y(-47)} -6 ${Y(-51)} L-14.6 ${Y(-57)} Q-13.6 ${Y(-49.6)} -7 ${Y(-46)} Q-1 ${Y(-42)} 2 ${Y(-35)} Q6 ${Y(-22)} -3 ${Y(-7)}Z`, bl = `M1 ${Y(-8)} L6.4 ${Y(-15)} L5.4 ${Y(-19)} L10 ${Y(-25)} L6 ${Y(-30)} L7 ${Y(-36)} L.6 ${Y(-41.6)} L-1.4 ${Y(-46)}`;
  return form(d, g(s > 0 ? 'gl' : 'gm'), L(bl, '#ffe98a', 4.4, .5) + L(bl, '#ffffff', 1.5) + kante(d, 1.2), 2.1) + form(`M-1 ${Y(-45)} L-8 ${Y(-54)} L-16 ${Y(-57.6)} L-13 ${Y(-49)} L-6 ${Y(-42)}Z`, g('w'), sv(`M-16 ${Y(-58)} L-3 ${Y(-43)} L-6 ${Y(-40)} L-18 ${Y(-48)}Z`), 1.8); };
const PF = L('M0 0 H42', LN, 4) + L('M0 0 H42', WG, 1.9) + form('M1 -.8 L-5 -6 L7 -5.4 L15 -.8Z', '#ffd98a', L('M-2 -5 L6 -1', '#fff', 1), 1.4) + form('M1 .8 L-5 6 L7 5.4 L15 .8Z', '#d98324', '', 1.4) + form('M37 0 L42 -5 L55 0 L42 5Z', '#fff2c2', F('M36 .2 H56 V8 H36Z', '#c0701c', .5), 1.6);
const steck = (x, y, a) => at(x, y, a, 1, L('M0 8 V-8', LN, 3.8) + L('M0 8 V-8', WG, 1.8) + form('M-.8 -5 L-5.6 -10 L-4.6 -22 L-.8 -25Z', '#ffd98a', L('M-3.4 -20 V-9', '#fff', 1.1), 1.4) + form('M.8 -5 L5.6 -10 L4.6 -22 L.8 -25Z', '#d98324', '', 1.4));
/* Kragen: Faecher aus Glassplittern hinter dem Kopf */
const KR = [66, 74], fach = [[-80, 34, 5.4], [-57, 44, 6.4], [-32, 55, 7], [58, 40, 6], [34, 52, 6.6]].map(([a, l, w]) => { const r = d => add(KR, rot([0, -d], a)); return splitter(r(10), r(l * .6), r(l + 8), w); }).join('');
const rockL = 'M49 98 Q40 112 30 130 Q20 146 6 157 L46 157 Q52 130 60 102Z', rockR = 'M71 101 Q80 128 84 157 L112 157 Q101 144 94 128 Q86 110 79 98Z', glas = 'M54 100 Q48 130 40 157 H90 Q84 126 74 100Z';
const opt = {ef:{h:'#fffbe8', m:'#ffe59a', t:'#ffb43a', s:'#fffaf0'},
  defs:grad('ID_g', [[0, '#ffd27a'], [.45, '#ec9a34'], [1, '#a9541a']]) + grad('ID_gl', [[0, '#a9541a'], [.5, '#e08c2a'], [1, '#ffcd72']]) + grad('ID_gm', [[0, '#ffcd72'], [.5, '#e08c2a'], [1, '#a9541a']]) + grad('ID_r', [[0, '#8f4212'], [.5, '#cd7420'], [1, '#f6ab42']]) + grad('ID_w', [[0, WGl], [.34, '#f6e3b0'], [.52, '#dcb86f'], [.62, '#f4e0ae'], [1, '#a98247']]) + grad('ID_i', [[0, '#fffdf6'], [.6, IV], [1, '#d8cab6']]) + grad('ID_m', [[0, '#331530'], [.6, AU3], [1, '#6d3560']]) + grad('ID_p', [[0, '#7a7396'], [.35, '#1a1626'], [1, '#040308']], 1, 1) + grad('ID_h', [[0, HAl], [.45, HA], [1, '#c49a54']]),
  pfeil:PF,
  /* Schleppe: Mantel in tiefer Aubergine mit Weissgoldkante */
  cape0:form('M50 74 Q34 96 14 122 Q-4 144 -22 151 Q-25 156 -18 157 L30 157 Q50 130 62 88Z', g('m'), L('M50 84 Q34 116 0 150 M56 92 Q44 124 20 154', AUd, 1.7, .8) + kante('M50 74 Q34 96 14 122 Q-4 144 -22 151 Q-25 156 -18 157 L30 157', 2.2), 2.4),
  cape2:form('M82 74 Q96 98 104 122 Q111 142 120 151 Q121 156 116 157 L82 157 L68 84Z', g('m'), L('M84 90 Q96 122 104 152', AUd, 1.6, .8) + kante('M82 74 Q96 98 104 122 Q111 142 120 151 Q121 156 116 157 L82 157', 2.2), 2.4),
  quiv:steck(-5, 1, -12) + steck(5, 1, 10) + form('M-8.6 0 L-6 52 L0 60 L6 52 L8.6 0Z', g('g'), F('M-12 -4 H-2 L-1 62 H-12Z', GL, .4) + L('M1 6 L-3 16 L2 18 L-2 30 L2 32 L-.6 46', '#ffe98a', 4.4, .5) + L('M1 6 L-3 16 L2 18 L-2 30 L2 32 L-.6 46', '#fff', 1.5), 2.2),
  quivF:form('M-10 -2.6 Q0 2 10 -2.6 L9.4 4 Q0 7.8 -9.4 4Z', g('w'), sv('M2 -4 V10 H14 V-4Z'), 1.9),
  xKrg:part('krg', fach),
  leg:bein({rock:1, schaft:IV, boot:g('i'), fuss:(x, y) => form(schuh(x, y), g('i'), sv(`M${x - 12} ${y + 3.4} H${x + 24} V160 H${x - 12}Z`) + L(`M${x + 6} ${y + 6} Q${x + 12} ${y + 1} ${x + 18} ${y + 3.4}`, WG, 2.2), 2.2)}),
  /* Rock: Glasbahn mit Blitzbaum in der Mitte, darueber zwei Elfenbeinbahnen */
  sk1:form(glas, g('r'), F('M54 100 L63 157 H38Z', GL, .2) + F('M74 98 L69 157 H92Z', DU, .24) + kante('M54 100 Q48 130 40 157', 2.6) + kante('M74 100 Q84 126 90 157', 2.6) + kante('M36 157 H94', 2.4), 2.2),
  xSk:part('blitz', baum([[2.6, [64.4, 106], [62.6, 113], [65.8, 119], [62.4, 126], [65, 132]], [2, [65, 132], [62, 139], [65.4, 145], [63.6, 151.6]], [2, [62.6, 113], [57.8, 119], [57.6, 125], [52.6, 131]], [1.5, [52.6, 131], [52.2, 138], [47.6, 144], [47, 150]], [1.3, [57.6, 125], [58, 133], [54.8, 140], [55.8, 149.6]], [1.1, [52.6, 131], [49.4, 134.6]], [1.1, [54.8, 140], [51.4, 147]], [2, [65.8, 119], [71, 124], [70.8, 130], [75.4, 136]], [1.5, [75.4, 136], [75, 143], [78.6, 147], [79.4, 151]], [1.3, [70.8, 130], [69.4, 139], [72.4, 145], [71.6, 151]], [1.1, [75.4, 136], [79.6, 139]], [1.1, [62, 139], [59.4, 146]]])),
  sk0:form(rockL, g('i'), sv('M58 98 Q50 130 40 160 H64 V98Z', .12) + L('M48 104 Q38 126 20 154 M54 106 Q46 132 34 156', IVd, 1.5, .85) + kante('M4 157 H50', 2.4), 2.3),
  sk2:form(rockR, g('i'), sv('M84 98 Q92 126 104 160 H116 V98Z', .12) + L('M78 104 Q88 130 100 155', IVd, 1.5, .85) + kante('M80 157 H114', 2.4), 2.3),
  torso:form('M44 82 Q45 72 62 69 Q80 68 89 76.6 Q89 90 78 101 L64 108 L49.6 101 Q43 92 44 82Z', g('i'), sv('M76 64 Q84 88 70 112 H98 V64Z', .12), 2.3)
    + form('M52 73 Q58 70.6 66 71 Q78 70.4 83.6 74 Q81 90 65.6 106 Q53 90 52 73Z', g('r'), F('M52 70 L66 108 L46 100Z', GL, .24) + kante('M52 73 Q53 90 65.6 106 Q81 90 83.6 74', 1.9), 1.9)
    + form('M46.6 96 Q56 100.6 64.6 101 Q74 100.6 81 95.6 L80.4 102.4 Q72 107.6 64.6 108 Q56 107.6 47.4 103Z', g('w'), sv('M66 94 V112 H84 V94Z', .16), 2) + perle(64.4, 104, 6),
  arm:(l, s, a) => Q.lim(l, a ? 7 : 7.6, a ? 6 : 6.5, IV, {sh:0, in:q => L(`M${q(.4, .8)} Q${q(.5, 0)} ${q(.44, -.8)}`, IVd, 1.3, .8)}),
  fore:(l, s, a) => Q.lim(l, a ? 6 : 6.5, a ? 5 : 5.4, IV, {join:1, sh:0, in:q => F(`M${q(.24, 1.5)} L${q(.4, 0)} L${q(.24, -1.5)} L${q(1.5, -1.5)} L${q(1.5, 1.5)}Z`, AU3) + sv(`M${q(.1, .25 * s)} L${q(1.4, .25 * s)} L${q(1.4, 1.5 * s)} L${q(.1, 1.5 * s)}Z`, .22) + L(`M${q(.24, 1.4)} L${q(.4, 0)} L${q(.24, -1.4)}`, LN, 5) + L(`M${q(.24, 1.4)} L${q(.4, 0)} L${q(.24, -1.4)}`, WG, 2.6) + L(`M${q(.6, -.5 * s)} L${q(1, -.5 * s)}`, AUl, 1.4, .8)}),
  /* Schulter: ein grosser geschliffener Glassplitter in Weissgold */
  pau:() => splitter([5, 5], [-8, 3], [-21, -12], 7.4, {q:.4}) + form('M-9 2 Q-9 -9 2 -10 L13 -1 Q11.6 8.6 3.4 12.6 Q-5.6 11.6 -9 2Z', g('g'), F('M-9 2 L2 -10 L3 1Z', GL, .5) + F('M3 1 L13 -1 L3.4 12.6Z', DU, .24) + kante('M-9 2 Q-9 -9 2 -10 L13 -1 Q11.6 8.6 3.4 12.6 Q-5.6 11.6 -9 2Z', 1.6), 2.2),
  bow:lb(1) + lb(-1) + form('M-3.6 -10.6 Q1 -13 6 -10.6 V10.6 Q1 13 -3.6 10.6Z', g('w'), '', 1.9),
  bgl:'M9 -36 Q15.6 -22 5 -8 M9 36 Q15.6 22 5 8 M9 -36 Q3 -46 -7 -51 M9 36 Q3 46 -7 51', faust:Q.fist(AU3, LN), hrA:huefte(AU3), hrB:greif(AU3, '#5c2e54'),
  /* Kopf: Haarknoten hinten, Gesicht, glatt zurueckgenommenes Haar, Diadem */
  head:form('M40 24 Q34 10 46 5.6 Q58 1.6 66 9 Q72 17 64 27 Q50 36 40 24Z', g('h'), L('M41 20 Q50 8 62 11 M43 25.6 Q53 14 65.6 17 M49 29 Q56 21 65 22.6', HAd, 1.5, .85) + hl('M44 14 Q48 8.6 54 7.6', 1.5, .5), 2.3) + hals
    + gesicht({sh:'M48 26 H88 V40 Q80 34.6 70 34.8 Q60 37 57.4 47 Q56 56 51 62Z', au:'#ffd27a', ma:'#ffb43a', mk:'#fff3c4'})
    + form('M70 30.6 Q61 32.6 57.4 40 Q55 46 55 52.6 Q53.6 60 50.4 66 Q44 56 44 43 Q45.6 23 63 18.6 Q80 16.4 87.4 29 Q91.4 38 88 54 Q85.6 43.4 81.6 37 Q77.4 31 70 30.6Z', g('h'), F('M78 14 Q94 30 90 54 H86 Q86 38 79 31.4 Q84 26 78 14Z', HAd, .4) + L('M66 21 Q52 26 48.6 40 Q47.4 50 50 60 M73 22.6 Q59 24.6 53.6 36 Q51 44 51.6 52 M79 23.4 Q86.6 30 87.6 40', HAd, 1.4, .85) + hl('M56 26.4 Q52 30 50.6 35', 1.5, .5), 2.2)
    /* Diadem: schmaler Reif mit drei Zacken wie ein Blitzeinschlag */
    + form('M44.4 33 Q52 24.4 61.4 21.6 L63.6 13.4 L66.4 20.4 L70.6 3.6 L74.6 20 L78.4 13 L80 22.4 Q87 26 91 33.4 L89.4 38.6 Q80 27.6 70.6 27 Q56 28 46.4 38.6Z', g('w'), sv('M71 2 V40 H94 V2Z', .1) + L('M47.4 34.6 Q57 25.6 70.6 24.6 Q82 25 89 33.4', WGd, 1.2, .8), 2)
    + form('M70.8 20.6 L74 26.4 L70.8 33.4 L67.6 26.4Z', '#ffb648', F('M71 18 H76 V36 H71Z', DU, .3), 1.5)};
skin('stormweaver_s3', () => bau('sw3', opt), {extra(T, c, v){ const p = c.ph * W2, cl = v('cloth'), H = T.torso, hd = T.head, hx = v('hx'), hy = v('hy'), wi = v('wind'), wv = 1 + Math.max(-1, wi) * .8, S = (k, w, f) => { T[k] = skirt(62, 157, 98, hx, hy, cl * w + f * wv); };
  S('sk1', .3, .4 * Math.sin(p - .6)); S('sk0', .6, .8 * Math.sin(p - 1.2)); S('sk2', .5, .7 * Math.sin(p - 1)); T.sk0.k -= Math.max(0, wi) * 1.2;
  T.blitz = {...T.sk1, op:Math.max(.12, Math.min(1, .86 + .14 * Math.sin(p * 2) + v('zz') * .1) * (1 - .88 * v('qg')))};
  for(const [k, q, w] of [['cape0', [50, 76], 1], ['cape2', [82, 76], .6]]){ const P_ = on(H, q), h = 157 - q[1], sy = (157 - P_[1]) / h; T[k] = {p:q, P:P_, a:0, sx:1 + Math.max(0, 1 - sy) * .2 + Math.max(0, wi) * .06, sy, k:Math.max(-14, Math.min(14, (cl * 1.1 + 1.6 * Math.sin(p - 1.4) * w * wv + Math.max(0, wi) * 3 * w))) + (P_[0] - q[0]) * .4}; }
  T.krg = {p:KR, P:on(H, KR), a:H.a + (hd.a - H.a) * .3}; }}); }
if(typeof window !== 'undefined') (window.HERO_SKINS = window.HERO_SKINS || {}).stormweaver = [
  {key:'stormweaver_s1', name:'Aurora Valkyrie', kind:'variant', text:'Where the sky burns green, she has already loosed.', note:4.7},
  {key:'stormweaver_s2', name:'Storm Chaser', kind:'theme', text:'Everyone else reads the forecast. She goes to meet it.', note:4.8},
  {key:'stormweaver_s3', name:'Fulgurite Empress', kind:'prestige', text:'Lightning struck the sand once. It never got out again.', note:4.8}];
})();
