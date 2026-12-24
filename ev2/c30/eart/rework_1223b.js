/* ===== 23.12. Gegnerbilder Gruppe B, Nacht =====
   Geladen in ev2/c30.py nach eart/rework_1222.js; braucht EA2, RW22, EBA_ART, EBA.
   Groesse, viewBox, Fusspunkt, Blickrichtung und Gruppen (ewf/ewb/edp/eww/ewo, eaP back/head/arm) wie bisher.
   Bewegliche Teile innerhalb einer Gruppe tragen data-r. Die passenden Gelenke fuer die Angriffe (ENATK.RIG, ENFX.EL.DEF) stehen
   ganz unten und werden gesetzt, sobald enemy_atk geladen ist; enemy_atk selbst bleibt unveraendert. */
const KEYS_1223B = 'batmother bloodbat nightbat bonebulwark gravehexer bonemage necrophyte moaningwraith banshee shade bloodacolyte vampirelord'.split(' ');
const RW23B = (() => {
  const {OL, n, mix, lt, dk, lg, rg, defs, P, C, E, line, limb} = EA2, {uid, form, f, sd, glow, cloud, jag} = RW22;
  const pp = a => 'M' + a.map(p => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
  /* Form mit offenem Ansatz: Fuellung d, Umriss nur entlang o (kein Strich, wo das Teil in den Koerper uebergeht) */
  const open = (d, o, fill, inner = '', sw = 2.2) => { const id = uid(); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/>${inner ? `<g clip-path="url(#${id})">${inner}</g>` : ''}<path d="${o}" fill="none" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`; };
  const at = (x, y, r, s, h) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${s})">${h}</g>`;
  /* Teil data-r, dessen eigene Koordinaten um [x, y] gegen die Lage im Bild verschoben sind (die Zuege rechnen mit den frueheren Punkten) */
  const part = (nm, s, [x, y] = [0, 0], x2 = '') => `<g transform="translate(${x} ${y})"><g data-r="${nm}"${x2}><g transform="translate(${-x} ${-y})">${s}</g></g></g>`;
  /* Seelenlicht in einer Augenhoehle */
  const soul = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${n(r * 2.1)}" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${n(x - r * .25)}" cy="${n(y - r * .25)}" r="${n(r * .45)}" fill="#fff" opacity=".85"/>`;
  /* Knochen mit Gelenkkoepfen von (x1,y1) nach (x2,y2), w = halbe Schaftbreite */
  const bone = (x1, y1, x2, y2, w, c, cd = '#a4936c') => { const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, k = w * 1.75, l = n(L);
    const d = `M${n(k * .5)} ${n(-w)} Q${n(L / 2)} ${n(-w * .72)} ${n(L - k * .5)} ${n(-w)} A${n(k * .62)} ${n(k * .62)} 0 1 1 ${n(L + k * .3)} 0 A${n(k * .62)} ${n(k * .62)} 0 1 1 ${n(L - k * .5)} ${n(w)} Q${n(L / 2)} ${n(w * .72)} ${n(k * .5)} ${n(w)} A${n(k * .62)} ${n(k * .62)} 0 1 1 ${n(-k * .3)} 0 A${n(k * .62)} ${n(k * .62)} 0 1 1 ${n(k * .5)} ${n(-w)}Z`;
    return `<g transform="translate(${n(x1)} ${n(y1)}) rotate(${n(a)})">${form(d, c, f(`M${-k * 2} ${n(w * .15)} H${n(L + k * 2)} V${k * 2} H${-k * 2}Z`, cd, .55), 1.9)}</g>`; };
  const flame = (x, y, s, c1, c2) => at(x, y, 0, s, P('M0 0 Q-5 -3 -3.6 -8 Q-2.6 -11 0 -15 Q1 -11 3.4 -9 Q5.4 -3 0 0Z', c1, 1.3 / s) + f('M0 -1.4 Q-2.4 -3.4 -1.6 -6 Q-.8 -8 .2 -9.6 Q.8 -7 1.8 -6 Q2.6 -3 0 -1.4Z', c2));
  const shadow = (cx, rx, op = .36) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5.4" fill="#000" opacity="${op}"/>`;
  const grp = (c, s, p) => EA2.grp(c, s, p);
  /* feste Kinder: 0 defs, 1 Schatten, danach die Teile in der angegebenen Reihenfolge */
  const fig = (d, sh, ...K) => `${defs(d)}${sh}${K.join('')}`, G = s => `<g>${s}</g>`;
  const reg = (k, scale, fly, body) => { const b = 'r23b_' + k;
    EA2_BODY[b] = () => { const o = body(uid()); return {svg:o.svg, f:[18, 90], b:[100, 86], h:o.h || [60, 6], pf:o.pf, pb:o.pb, noHands:1, ...(fly ? {fly:1} : {})}; }; if(fly) EA2_BODY_FLY[b] = 1;
    const x = {body:b, ...(scale ? {scale} : {})}; EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), ...x}; for(const e of [typeof BIOME_ENEMIES !== 'undefined' && BIOME_ENEMIES[k], typeof MINIONS !== 'undefined' && MINIONS[k]]) if(e && e.art) Object.assign(e.art, x); };
  return {pp, open, at, part, soul, bone, flame, shadow, fig, G, grp, reg};
})();

(() => {
const {OL, n, mix, lt, dk, lg, rg, defs, P, C, E, limb, line, leaf} = EA2, {uid, form, f, sd, glow, cloud, jag, eye, gl, maw} = RW22, {pp, open, at, part, soul, bone, flame, shadow, fig, G, grp, reg} = RW23B;

/* ---------- Fledermaeuse ----------
   Fluegel: W = {s:Schulter, e:Ellbogen, w:Handgelenk, tips:[...], b:Ansatz am Koerper}; Flughaut, Fingerknochen, Unterarm mit Fell */
const wing = (W, o) => { const {s, e, w, tips, b} = W, q = (a, c, k) => { const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2; return `Q${n(mx + (w[0] - mx) * k)} ${n(my + (w[1] - my) * k)} ${c[0]} ${c[1]}`; };
  /* o.tear: Riss je Hautfeld, eingeschnitten zum Handgelenk hin */
  const seg = (a, c, k, tr) => { if(!tr) return q(a, c, k); const m = u => [a[0] * (1 - u) ** 2 + c[0] * u * u + 2 * u * (1 - u) * ((a[0] + c[0]) / 2 * (1 - k) + w[0] * k), a[1] * (1 - u) ** 2 + c[1] * u * u + 2 * u * (1 - u) * ((a[1] + c[1]) / 2 * (1 - k) + w[1] * k)], p = m(tr[0] - .1), z = m(tr[0] + .12), g = m(tr[0]), e = [g[0] + (w[0] - g[0]) * tr[1], g[1] + (w[1] - g[1]) * tr[1]];
    return `Q${n((a[0] + p[0]) / 2 + (w[0] - p[0]) * k * .3)} ${n((a[1] + p[1]) / 2 + (w[1] - p[1]) * k * .3)} ${n(p[0])} ${n(p[1])} L${n(e[0])} ${n(e[1])} L${n(z[0])} ${n(z[1])} Q${n((c[0] + z[0]) / 2 + (w[0] - z[0]) * k * .3)} ${n((c[1] + z[1]) / 2 + (w[1] - z[1]) * k * .3)} ${c[0]} ${c[1]}`; };
  const T = o.tear || [], sc = o.sc || .3, edge = tips.slice(1).map((t, i) => seg(tips[i], t, sc, T[i])).join(' ') + ' ' + seg(tips[tips.length - 1], b, sc * 1.1, T[tips.length - 1]);
  const mem = `M${s} Q${n((s[0] + e[0]) / 2 + (o.bx || 0))} ${n((s[1] + e[1]) / 2 - 2)} ${e} Q${n((e[0] + w[0]) / 2 - (o.bx || 0) * .4)} ${n((e[1] + w[1]) / 2)} ${w} L${tips[0]} ${edge}Z`;
  const folds = tips.slice(1).map((t, i) => { const p = tips[i], mx = (p[0] + t[0]) / 2, my = (p[1] + t[1]) / 2; return f(`M${w} L${t} ${q(t, p, sc).replace(/^Q/, 'Q')} Z`, i % 2 ? o.m2 : o.m1, .55) + f(`M${w} L${t} L${n(t[0] + (mx - t[0]) * .5)} ${n(t[1] + (my - t[1]) * .5)}Z`, '#0c0414', .26); }).join('');
  const D = (a, c, w0, w1) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), x = -(c[1] - a[1]) / L, y = (c[0] - a[0]) / L; return [[a[0] + x * w0, a[1] + y * w0], [c[0] + x * w1, c[1] + y * w1], [c[0] - x * w1, c[1] - y * w1], [a[0] - x * w0, a[1] - y * w0]]; };
  const ar = D(s, e, o.a0 || 6, o.a1 || 4), fo = D(e, w, o.a1 || 4, 2.6);
  const fing = t => { const a = D(w, t, 1.9, .5); return P(`M${a[0]} L${a[1]} L${a[2]} L${a[3]}Z`, o.bone, 1.5); };
  const arm = `M${ar[0]} L${ar[1]} L${fo[1]} Q${w[0]} ${n(w[1] - 3)} ${fo[2]} L${ar[2]} L${ar[3]}Z`, aO = `M${ar[0]} L${ar[1]} L${fo[1]} Q${w[0]} ${n(w[1] - 3)} ${fo[2]} L${ar[2]} L${ar[3]}`;
  return form(mem, o.mem, folds + (o.holes || ''), 2.3) + (o.cut || '')
    + tips.slice(1).map((t, i) => fing(t)).join('') + fing(tips[0])
    + open(arm, aO, o.arm, sd(`M${ar[0]} L${ar[1]} L${fo[1]} L${w} L${e} L${s}Z`, .22) + (o.fur || ''), 2)
    + P(`M${w[0] + 3.4 * o.dir} ${w[1] + 2} Q${w[0] + 4 * o.dir} ${w[1] - 7} ${w[0] - 5 * o.dir} ${w[1] - 12} Q${w[0] - 1 * o.dir} ${w[1] - 5} ${w[0] - 3.4 * o.dir} ${w[1] + 2} Q${w[0]} ${w[1] + 4} ${w[0] + 3.4 * o.dir} ${w[1] + 2}Z`, o.claw || '#f4e8d0', 1.5); };
const mirX = (W, c = 120) => Object.fromEntries(Object.entries(W).map(([k, v]) => [k, k === 'tips' ? v.map(p => [c - p[0], p[1]]) : [c - v[0], v[1]]]));
/* Fledermaus-Kralle: drei Zehen */
const talon = (x, y, r, s, c, cl = '#f4e8d0') => at(x, y, r, s, P('M-2.6 -12 L-3 0 L3 0 L2.6 -12Z', c, 1.7) + [-24, 0, 24].map(a => `<g transform="rotate(${a})">${P('M-1.7 -1 Q-2.4 5 .4 9 Q2.2 5 1.7 -1Z', cl, 1.3)}</g>`).join('') + C(0, -.6, 3.2, c, 1.6));

/* ===== Bat Matriarch (Summoner): grosse, alte Koenigin. Fluegel haengen wie ein Mantel, Silbermaehne, Ohrringe, zwei Junge klammern sich an ihr Fell ===== */
reg('batmother', 1.15, 1, u => { const FU = `url(#${u}f)`, HD = `url(#${u}h)`, SV = `url(#${u}s)`, MD = '#2c2038';
  const d = lg(u + 'f', '#7a6394', '#3c2c50') + rg(u + 'h', '#8d75a8', '#4a3762', .4, .3, .85) + lg(u + 's', '#f1ebfa', '#a294ba') + lg(u + 'm', '#6d4a96', '#33204e') + lg(u + 'n', '#5a3c7e', '#291a40') + rg(u + 'b', '#b094c8', '#6a4f86', .4, .3, .9);
  const W = {s:[45, 74], e:[25, 50], w:[14, 16], tips:[[4, 1], [-7, 48], [-3, 86], [15, 113]], b:[46, 98]};
  const fur = line('M42 66 l-3 5 M36 60 l-3 5 M31 53 l-3 4', '#b9a4d0', 1.3, .5);
  const wL = wing(W, {dir:-1, sc:.24, bx:-3, a0:8, a1:5, mem:`url(#${u}m)`, m1:'#8a62b8', m2:'#6c489a', bone:'#c9b6dc', arm:FU, fur}), wR = wing(mirX(W), {dir:1, sc:.24, bx:3, a0:8, a1:5, mem:`url(#${u}n)`, m1:'#7452a0', m2:'#58397e', bone:'#a794bd', arm:FU});
  /* Junges: Kopf und zwei Krallen, schaut aus dem Fell */
  const kid = (x, y, r, s) => at(x, y, r, s, P('M-9 -2 Q-13 -11 -9.6 -17 Q-3 -13 -1 -7Z', `url(#${u}b)`, 1.7) + P('M9 -2 Q13 -11 9.6 -17 Q3 -13 1 -7Z', `url(#${u}b)`, 1.7) + f('M-7.6 -5 Q-9.8 -10 -8.6 -13.4 Q-5 -11 -3.6 -7Z', '#d58aa8', .9) + f('M7.6 -5 Q9.8 -10 8.6 -13.4 Q5 -11 3.6 -7Z', '#d58aa8', .7)
    + form('M-10 1 Q-10 -9 0 -9 Q10 -9 10 1 Q9 10 0 10 Q-9 10 -10 1Z', `url(#${u}b)`, sd('M4 -10 Q8 2 0 12 H14 V-10Z', .22), 1.8)
    + C(-4.4, 0, 3, '#ffd06a', 1.2) + C(3.8, 0, 3, '#ffd06a', 1.2) + C(-5.1, .3, 1.4, '#160a08', 0) + C(3.1, .3, 1.4, '#160a08', 0) + C(-5.6, -.9, .7, '#fff', 0) + C(2.6, -.9, .7, '#fff', 0) + P('M-1.7 3 Q-.3 2 1.1 3 L-.3 4.6Z', '#2a1420', .9) + P('M-2.2 6 l.8 2.4 l.8 -2.2Z', '#fff', .7)
    + P('M-9 9 q-2 -4 1 -5 q3 0 3 5 q-1 2 -4 0Z', '#5a4470', 1.4) + P('M9 9 q2 -4 -1 -5 q-3 0 -3 5 q1 2 4 0Z', '#4a3660', 1.4));
  const feet = talon(50, 113, 14, 1, '#5a4474') + talon(69, 113, -12, 1, '#48365e');
  const bd = 'M42 68 Q60 58 79 68 Q87 84 80 100 Q72 112 60 113 Q47 112 41 100 Q34 84 42 68Z';
  const body = form(bd, FU, sd('M72 60 Q82 92 58 116 H92 V60Z', .24) + line('M50 100 l2 5 M58 103 l1 5 M68 101 l-1 5', '#b9a4d0', 1.3, .4), 2.4)
    + kid(46, 103, -10, .98) + kid(72, 102, 10, .9)
    /* Silbermaehne ueber der Brust */
    + form('M38 60 L34 68 L39 69 L34 78 L41 78 L39 88 L46 85 L48 91 L53 87 L58 97 L62 88 L67 92 L69 87 L77 91 L76 81 L84 82 L79 73 L87 72 L81 62 Q60 50 38 60Z', SV, sd('M72 54 Q78 76 62 100 H94 V54Z', .2) + line('M45 72 l-1 7 M52 76 l0 8 M60 78 l0 9 M67 76 l1 7 M74 71 l2 6', '#6f5f88', 1.5, .6), 2.2);
  const ear = (m, c) => { const X = v => m > 0 ? v : 113 - v; return form(`M${X(42)} 46 Q${X(26)} 28 ${X(30)} 2 Q${X(48)} 10 ${X(55)} 34Z`, HD, f(`M${X(43)} 41 Q${X(32)} 26 ${X(34)} 9 Q${X(45)} 17 ${X(50)} 34Z`, c) + line(`M${X(36)} 18 L${X(42)} 21 M${X(37)} 26 L${X(44)} 28`, '#5a2c50', 1.3, .6), 2.2) + C(X(32.4), 27, 3, 'none', 2.6) + `<circle cx="${X(32.4)}" cy="27" r="3" fill="none" stroke="#ffcf5a" stroke-width="1.5"/>`; };
  const mou = P('M43.6 65.6 Q53 71 64 65.6 Q63 74.6 54 75.4 Q45 74.6 43.6 65.6Z', '#3a0a18', 1.7) + P('M45.6 67 L48 74 L50.6 68.6Z', '#fff6ea', 1) + P('M57 68.6 L59.4 74 L61.8 67Z', '#fff6ea', 1);
  const head = ear(-1, '#a8688e') + ear(1, '#c47aa0')
    + form('M36 48 Q36 30 56 29 Q77 30 77 49 Q78 60 70 68 Q62 76 52 75 Q42 74 38 64 Q35 57 36 48Z', HD, sd('M68 28 Q78 54 54 80 H86 V28Z', .22), 2.4)
    /* Silberschopf und Wangenfell */
    + form('M46 34 L42 24 L50 27 L52 15 L58 24 L65 16 L66 28 L73 25 L68 36 Q62 34 58 45 L54 52 L51 44 Q49 36 46 34Z', SV, sd('M60 14 L58 40 L54 54 H80 V14Z', .16), 2)
    + form('M36 54 L30 60 L37 61 L33 69 L41 67 L43 74 Q42 64 36 54Z', SV, '', 1.7) + form('M77 54 L84 59 L77 61 L81 68 L73 67 L71 73 Q71 62 77 54Z', '#b4a6ca', '', 1.7)
    + eye(43.6, 53, 6.6, 5, '#ff6a2a', 1, {brow:0, white:'#ffe9b8'}) + eye(64.4, 53, 6.6, 5, '#ff6a2a', -1, {brow:0, white:'#ffe9b8'})
    + P('M34 45 Q42 43.6 50.6 51.4 L49.6 53.6 Q42 48.6 35 49.4Z', MD, 1.5) + P('M74.4 45 Q66 43.6 57.6 51.4 L58.6 53.6 Q66 48.6 73.6 49.4Z', MD, 1.5)
    + '\u0001' + P('M51.6 52 Q53.8 50.4 56 52 Q57 58 60.4 62 Q60 67 53.8 67.6 Q47.4 67 47 62 Q50.6 58 51.6 52Z', '#6f5a88', 1.6) + P('M49 61.4 Q53.8 58.2 58.6 61.4 Q57.4 65.4 53.8 65.6 Q50.2 65.4 49 61.4Z', '#2a1626', 1.3) + line('M51.4 61.4 q2 -1.2 3 -.8', '#c49ab8', 1, .7);
  return {svg:fig(d, shadow(60, 24, .32), grp('ewb', wR, [75, 74]), grp('ewf', wL, [45, 74]), G(feet), G(body), grp('edp', head.replace('\u0001', part('mou', mou)), [58, 66])), pf:[45, 74], pb:[75, 74], h:[58, 14]}; });

/* ===== Blood Bat (Berserker): stuerzt sich nach vorn, Kopf tief, aufgerissenes Maul, zerfetzte Fluegel steil nach oben ===== */
reg('bloodbat', 0, 1, u => { const FU = `url(#${u}f)`, HD = `url(#${u}h)`, DK = '#3a0610';
  const d = lg(u + 'f', '#c22f40', '#5e0f1e') + rg(u + 'h', '#dd4252', '#8a1626', .4, .3, .85) + lg(u + 'm', '#ff6a4e', '#8a1024') + lg(u + 'n', '#d8413e', '#640a1c');
  const L = {s:[54, 66], e:[37, 42], w:[19, 21], tips:[[13, 3], [-8, 20], [-10, 47], [2, 70]], b:[46, 82]}, R = {s:[76, 66], e:[95, 43], w:[103, 21], tips:[[109, 3], [126, 21], [128, 51], [115, 84]], b:[82, 96]};
  const wL = wing(L, {dir:-1, sc:.4, a0:7, a1:4.4, mem:`url(#${u}n)`, m1:'#e8584a', m2:'#b02a36', bone:'#f0d2c0', arm:FU, tear:[, [.5, .42], [.45, .3], 0]}), wR = wing(R, {dir:1, sc:.4, a0:8, a1:5, mem:`url(#${u}m)`, m1:'#ff8060', m2:'#c23440', bone:'#ffe6d2', arm:FU, tear:[[.55, .3], [.5, .45], [.5, .32], [.5, .25]]});
  const feet = part('fl', talon(56, 112, 26, 1.12, '#a8283a')) + part('fr', talon(77, 112, -8, 1.12, '#84192c'));
  const body = form('M44 64' + jag([[44, 62], [56, 56], [70, 54], [84, 62], [91, 78], [89, 94], [80, 106]], 5, 8) + ' Q70 114 58 108 Q48 102 44 90 Q38 76 44 64Z', FU, sd('M78 50 Q86 90 60 116 H100 V50Z', .24)
      + f('M44 72 L50 76 L54 72 L58 78 L63 74 L66 80 Q70 92 64 104 Q54 104 48 92 Q43 82 44 72Z', '#f0707a', .8) + line('M52 84 l3 3 M58 88 l3 3 M54 94 l3 3 M60 98 l2 3', DK, 1.5, .5) + line('M76 70 l5 3 M74 82 l6 2 M72 94 l5 1', '#ff8a8a', 1.5, .4), 2.5);
  const ear = (dd, inn, l) => form(dd, HD, f(inn, '#ffa09a', .85) + line(l, DK, 1.3, .6), 2.2);
  const mou = form('M8 66 Q26 75 46 65 Q48 82 38 92 Q28 99 18 92 Q7 84 8 66Z', '#3a030c', f('M14 88 Q24 78 38 86 Q34 98 26 99 Q16 97 14 88Z', '#e8485a') + line('M26 84 V94', '#8a1424', 1.4, .6), 2.2)
    + P('M10 68 L13.4 82 L18.4 71Z', '#fff3e2', 1.4) + P('M36 71 L41 82.4 L45 67.4Z', '#fff3e2', 1.4) + P('M21 71.6 L23 76.6 L25 72Z', '#fff3e2', 1) + P('M29 72 L31 76.6 L33 71.4Z', '#fff3e2', 1) + P('M16 92.6 L19.4 84.6 L22 94.6Z', '#fff3e2', 1.2) + P('M32 95 L35.4 85.4 L38.4 91.6Z', '#fff3e2', 1.2)
    + P('M22.4 94.8 Q26.6 97.4 30.6 95.4 Q30 101 28.8 102 Q28.6 107 26.8 107.4 Q24.8 107 25 101 Q22.4 99 22.4 94.8Z', '#ff2a3e', 1.2);
  const head = ear('M42 46 Q46 24 66 16 L63 26 L70 26 Q66 42 54 54Z', 'M46 45 Q50 30 61 22 L59 30 L64 30 Q60 41 53 48Z', 'M53 32 l5 3') + ear('M12 44 Q4 24 14 8 L18 17 L24 13 Q32 28 29 42Z', 'M14.6 40 Q9 26 14.6 15 L18 23 L22.6 19 Q27 30 25 40Z', 'M14 28 l6 2')
    + form('M6 56 Q6 38 24 35 Q46 33 53 48 L60 50 L54 55 L61 61 L53 63 L57 71 L48 70 Q46 73 41 72 Q26 77 12 72 Q5 66 6 56Z', HD, sd('M42 32 Q54 54 34 80 H66 V32Z', .2) + f('M10 60 Q26 52 46 60 L46 76 H8Z', '#f0606a', .5), 2.4)
    + P('M20 37 L17 27 L24 31 L28 22 L32 31 L40 27 L38 37 Q29 33 20 37Z', '#8e1a2a', 1.8)
    + eye(15.4, 55, 7, 5.4, '#ffb01e', 1, {brow:0, white:'#fff4b0'}) + eye(38.6, 55, 7.4, 5.6, '#ffb01e', -1, {brow:0, white:'#fff4b0'})
    + P('M4 45 Q14 45 23 55 L21.4 58 Q13 50.6 5 51Z', DK, 1.6) + P('M51 44.6 Q40 45 31 55 L32.6 58 Q41 50.6 50 51Z', DK, 1.6)
    /* Nase mittig, darueber zwei Falten */
    + P('M24.6 54 H29.4 Q31 59 34 62.6 Q33 68 27 68.4 Q21 68 20 62.6 Q23 59 24.6 54Z', '#a81e30', 1.7) + P('M22 62 Q24.6 58.4 27 61 Q29.4 58.4 32 62 Q31 66.4 27 66.4 Q23 66.4 22 62Z', '#33060e', 1.3) + line('M23.6 52 q3.4 -2 6.8 0 M24 48.6 q3 -1.8 6 0', DK, 1.5, .7);
  const dn = s => `<g transform="translate(0 8)">${s}</g>`;   /* ganze Figur etwas tiefer: Fluegelspitzen bleiben unter dem Lebensbalken */
  return {svg:fig(d, shadow(60, 22, .3), grp('ewb', dn(wR), [76, 74]), grp('ewf', dn(wL), [54, 74]), G(dn(feet)), G(dn(body)), grp('edp', `<g transform="translate(9 15)">${part('head', part('mou', mou, [-33, 14]) + head, [-33, 14])}</g>`, [50, 80])), pf:[54, 74], pb:[76, 74], h:[36, 22]}; });

/* ===== Vampire Bat (Diener): kleine, runde Fellkugel mit Riesenohren, einfach gezeichnet ===== */
reg('nightbat', .7, 1, u => { const FU = `url(#${u}f)`;
  const d = rg(u + 'f', '#7b5a80', '#3a2440', .38, .3, .9) + lg(u + 'm', '#f2505c', '#8a1430') + lg(u + 'n', '#c83a4c', '#6a0e26');
  const W = {s:[43, 68], e:[24, 50], w:[14, 36], tips:[[7, 26], [-3, 58], [12, 82]], b:[44, 88]};
  const o = {sc:.34, a0:5.4, a1:4, bone:'#53365a', arm:'#53365a', claw:'#ffe9cf'};
  const wL = wing(W, {...o, dir:-1, mem:`url(#${u}m)`, m1:'#ff7a78', m2:'#d23a4c'}), wR = wing(mirX(W), {...o, dir:1, mem:`url(#${u}n)`, m1:'#e85a62', m2:'#a82a40'});
  const ear = m => { const X = v => m > 0 ? v : 120 - v; return form(`M${X(38)} 52 Q${X(22)} 24 ${X(28)} -4 Q${X(50)} 6 ${X(58)} 40Z`, FU, f(`M${X(40)} 45 Q${X(29)} 24 ${X(32.6)} 6 Q${X(46)} 15 ${X(51)} 40Z`, m > 0 ? '#ff8a92' : '#d4606e'), 2.6); };
  const feet = talon(50, 103, 10, 1.05, '#53365a', '#ffe9cf') + talon(70, 103, -10, 1.05, '#442a4a', '#ffe9cf');
  const ball = 'M34 66' + jag([[34, 66], [36, 50], [48, 40], [60, 37], [72, 40], [84, 50], [87, 66], [82, 84], [70, 96], [58, 99], [46, 95], [36, 83], [34, 66]], 4.4, 10) + 'Z';
  const head = ear(-1) + ear(1) + form(ball, FU, sd('M76 34 Q92 74 52 104 H98 V34Z', .22) + f('M44 80 L49 84 L53 79 L58 85 L63 79 L68 84 L73 79 Q74 92 60 98 Q46 94 44 80Z', '#b48ab4', .7), 2.6)
    + eye(47, 61, 9, 7.6, '#ffcf2e', 1, {brow:0, white:'#fff8d6', sw:1.8}) + eye(71, 61, 9, 7.6, '#ffcf2e', -1, {brow:0, white:'#fff8d6', sw:1.8})
    + P('M34 48 Q46 48 56.6 59 L55 62.6 Q45 54 35 54Z', '#24122a', 1.6) + P('M84 48 Q72 48 61.4 59 L63 62.6 Q73 54 83 54Z', '#24122a', 1.6)
    + P('M55 66.4 Q59 62.6 63 66.4 Q62 70.6 59 70.8 Q56 70.6 55 66.4Z', '#24101e', 1.5) + form('M47 72.6 Q59 78 71 72.6 Q69 83 59 83.6 Q49 83 47 72.6Z', '#4a0a18', f('M52 82 Q59 77 66 82 L60 86Z', '#ef6272'), 1.9) + P('M49.6 74 L52.4 81.6 L55.6 75.4Z', '#fff', 1.2) + P('M62.4 75.4 L65.6 81.6 L68.4 74Z', '#fff', 1.2);
  return {svg:fig(d, shadow(60, 24, .32), grp('ewb', wR, [76, 70]), grp('ewf', wL, [44, 70]), G(feet), grp('edp', head, [60, 72])), pf:[44, 70], pb:[76, 70], h:[60, 0]}; });

/* ---------- Knochenfiguren ----------
   Schaedel, (0,0) = Nasenwurzel; o: w Breite, j Kieferhoehe, gap Maul offen, c/cd Knochenfarben, e Augenlicht, an Zornwinkel, k = Zusatz auf dem Schaedel */
const skull = (x, y, s, o) => { const w = o.w || 1, X = v => n(v * w), a = o.an ?? 3, g = o.gap ?? 2, j = o.j || 9, tx = [-9, -5.4, -1.8, 1.8, 5.4, 9];
  const sock = m => `M${X(-15.6 * m)} ${n(-1 - a * .7)} Q${X(-13 * m)} ${n(-8 - a * .4)} ${X(-6 * m)} ${n(-5.4 + a * .5)} Q${X(-2 * m)} ${n(-3 + a)} ${X(-3 * m)} ${n(2 + a * .3)} Q${X(-5 * m)} 7.4 ${X(-10.4 * m)} 7 Q${X(-16.6 * m)} 6 ${X(-15.6 * m)} ${n(-1 - a * .7)}Z`;
  const jaw = `M${X(-12.6)} ${n(13 + g)} Q${X(-13.6)} ${n(18 + g + j * .4)} ${X(-8)} ${n(19 + g + j)} Q0 ${n(21 + g + j)} ${X(8.4)} ${n(19 + g + j)} Q${X(14)} ${n(18 + g + j * .4)} ${X(13)} ${n(13 + g)} L${X(9.6)} ${n(18 + g)} H${X(-9.6)}Z`;
  const up = `M${X(-22)} -3 Q${X(-23)} -27 0 -28 Q${X(24)} -27 ${X(23)} -4 Q${X(22.6)} 4 ${X(18.6)} 8 Q${X(19.6)} 12.6 ${X(14)} 14 L${X(11.6)} 19 Q0 21.6 ${X(-11)} 19 L${X(-13.4)} 14 Q${X(-19)} 12.6 ${X(-18)} 8 Q${X(-22)} 4 ${X(-22)} -3Z`;
  return at(x, y, o.r || 0, s, (o.under || '') + `<g data-r="jaw">${f(`M${X(-10)} 14 H${X(10)} V${n(20 + g)} H${X(-10)}Z`, '#1c0f10')}${form(jaw, o.cd, tx.slice(0, 5).map(t => P(`M${X(t + .2)} ${n(19 + g)} L${X(t + .6)} ${n(15 + g)} Q${X(t + 1.8)} ${n(14 + g)} ${X(t + 3)} ${n(15 + g)} L${X(t + 3.4)} ${n(19 + g)}Z`, '#f8f0d8', .8)).join(''), 2.1)}</g>`
    + form(up, o.c, sd(`M${X(12)} -30 Q${X(22)} -4 ${X(4)} 24 H${X(30)} V-30Z`, .17) + f(`M${X(-18)} 8 Q${X(-10)} 12 ${X(-13)} 15 L${X(-20)} 14Z M${X(18.6)} 8 Q${X(10)} 12 ${X(13)} 15 L${X(20)} 14Z`, o.cd, .8) + (o.k || ''), 2.3)
    + P(sock(1), '#1c0f14', 1.5) + P(sock(-1), '#1c0f14', 1.5) + soul(X(-8.6), 1.6, 2.9, o.e) + soul(X(8.8), 1.6, 2.9, o.e)
    + P(`M0 4 Q${X(-4)} 7 ${X(-3.6)} 11 Q${X(-1.8)} 12.4 0 10.6 Q${X(1.8)} 12.4 ${X(3.6)} 11 Q${X(4)} 7 0 4Z`, '#1c0f14', 1.1)
    + line(tx.map(t => `M${X(t)} 15.4 V19.6`).join(' ') + ` M${X(-11)} 15 Q0 17.4 ${X(11.4)} 15`, '#5c4a34', 1.3, .85)); };
const leafF = (x, y, r) => at(x, y, r, 1, P('M0 0 Q3 -5 12 -2 Q16 0 12 2 Q4 5 0 0Z', '#2c2846', 1.3) + line('M1 0 H12', '#8a80b8', .9, .7));
const BC = u => lg(u + 'k', '#fbf4de', '#cdbd95') + lg(u + 'q', '#d9cba6', '#9c8a62');
/* Knochenhand, die einen senkrechten Stab umgreift: Handruecken und vier Finger vor dem Stiel */
const grip = (x, y, s, c, cd, r = 0) => at(x, y, r, s, form('M2 -8.6 Q9 -9.6 11 -4 Q12.4 4 9 8 Q4 10 1 8Z', cd, '', 1.8) + [-6.8, -2.4, 2, 6.2].map((q, i) => P(`M4 ${q - 2.2} Q-2 ${q - 3} -5.6 ${q - 1.6} Q-7.4 ${q + .4} -5.4 ${q + 1.7} Q-1 ${q + 2.4} 4.6 ${q + 2.1} Q6 ${q} 4 ${q - 2.2}Z`, i === 3 ? cd : c, 1.4)).join('') + P('M8 -9 Q3 -13.4 -2 -12 Q-3.4 -10.4 -1.6 -9.2 Q3 -9 6 -5Z', c, 1.4));

/* ===== Bone Bulwark (Tank): breiter Knochenwall. Turmschild mit Ochsenschaedel, Hoernerhelm, Panzer aus Rippen ===== */
reg('bonebulwark', 0, 0, u => { const B = `url(#${u}k)`, Q = `url(#${u}q)`, IR = `url(#${u}i)`, WD = `url(#${u}w)`, RU = '#b5642c', ID = '#2e2f3a';
  const d = BC(u) + lg(u + 'i', '#8d93a2', '#4a4d5b') + lg(u + 'w', '#7c5230', '#432817') + lg(u + 'l', '#a35c33', '#5a2d17') + lg(u + 'v', '#e3e7ee', '#8f96a4', false);
  const rivet = (x, y, r = 1.9) => C(x, y, r, '#c3c9d6', 1.1);
  /* rostiges Breitschwert, Griff frueher (92,82), 18 Grad; steht jetzt neben dem Koerper frei in der ausgestreckten Hand (106,98) */
  const sword = part('swi', at(106, 97, 18, 1, form('M-6.4 -10 L-6.8 -50 L-4 -54 L-6.6 -58 L0 -72 L7 -60 L4.6 -44 L6.8 -40 L6.4 -10Z', `url(#${u}v)`, f('M0 -74 V-8 H10 V-74Z', '#5c6474', .45) + f('M-7 -34 Q0 -30 -2 -22 Q2 -16 -7 -14Z M7 -56 Q1 -52 3 -46 Q0 -42 7 -40Z', RU, .85) + line('M0 -62 V-12', ID, 1.6, .5), 2.2)
    + P('M-13 -11 Q0 -7 13 -11 L14.4 -5 Q0 -1 -14.4 -5Z', Q, 1.8) + P('M-2.8 -4 H2.8 V13 H-2.8Z', '#4a2a18', 1.6) + C(0, 15.4, 4, Q, 1.7)), [15, 15]);
  const armB = bone(89, 66, 95, 87, 5, Q) + bone(95, 87, 105, 96, 4.4, Q) + sword + form('M101 91 Q107 88.6 112.6 91.6 Q115.6 97 112.6 103 Q106 105.6 100.6 102.4 Q98 96 101 91Z', B, line('M101 95 q6 -1.6 12.4 .4 M100.8 99 q6 -1.4 12.4 .4', '#5c4a34', 1.5, .8), 2)
    + form('M74 58 Q80 42 96 46 Q109 52 109 68 Q100 64 94 71 Q86 64 77 70 Q72 64 74 58Z', IR, sd('M98 42 Q100 62 88 76 H114 V42Z', .24) + line('M78 61 Q92 53 107 62', ID, 1.6, .7) + f('M80 49 Q88 46 90 51 Q85 57 79 55Z', RU, .7), 2.3)
    + P('M84 48 L88 30 L93.6 46.6Z', B, 1.8) + P('M97 48.6 L107 34 L106 55Z', Q, 1.8) + rivet(82, 57) + rivet(102, 58);
  const leg = (x, b, m) => bone(x, 104, x + m, 124, 5.4, b) + form(`M${x + m - 9} 122 Q${x + m} 117 ${x + m + 9} 122 L${x + m + 8} 137 H${x + m - 8}Z`, IR, sd(`M${x + m + 2} 116 V140 H${x + m + 12} V116Z`, .25) + f(`M${x + m - 6} 128 q4 -2 5 3 q-3 3 -5 0Z`, RU, .7), 2)
    + form(`M${x + m + 9} 136 Q${x + m} 133 ${x + m - 9} 136 Q${x + m - 19} 138 ${x + m - 18} 146 H${x + m + 10}Z`, IR, sd(`M${x + m} 132 V148 H${x + m + 12} V132Z`, .25), 2.1);
  const LL = leg(50, B, -1), LR = leg(80, Q, 3);
  const rib = (y, a, c) => limb(`M65 ${y} Q${65 - a * .9} ${y - 7} ${65 - a} ${y + 6}`, 4.6, '#eadfbf') + limb(`M65 ${y} Q${65 + a * .9} ${y - 7} ${65 + a} ${y + 6}`, 4.6, '#cbbb93');
  const body = form('M42 62 Q65 50 90 62 Q95 80 87 98 Q66 106 45 98 Q37 80 42 62Z', '#2a1a1e', '', 2.4) + `<circle cx="65" cy="78" r="13" fill="#ff3a2a" opacity=".16"/>`
    + rib(91, 18) + rib(81, 22) + rib(71, 23) + form('M60.4 60 H69.6 L68.4 92 L65 96 L61.6 92Z', B, line('M61 70 h8 M61.6 80 h7 M62 88 h6', '#5c4a34', 1.4, .7), 2)
    /* Guertel mit Beckenplatte */
    + form('M42 96 Q65 104 89 96 L91 107 Q80 109 79 118 L66 113 L53 118 Q51 109 40 107Z', `url(#${u}l)`, sd('M74 94 Q80 108 72 120 H94 V94Z', .22) + line('M44 105 Q65 111 88 105', '#e0a05e', 1.4, .6), 2.2) + form('M58 97 H73 V108 L65.6 113 L58 108Z', IR, f('M66 96 V114 H76 V96Z', '#0c0414', .22), 1.9) + rivet(65.6, 104, 2.4)
    + form('M52 60 Q65 53 80 60 L77 67 Q65 62 55 67Z', IR, '', 2);
  const horn = m => { const X = v => m > 0 ? v : 132 - v; return form(`M${X(48)} 33 Q${X(32)} 35 ${X(27)} 22 Q${X(24)} 11 ${X(31)} -4 Q${X(32)} 10 ${X(39)} 14 Q${X(46)} 17 ${X(52)} 19Z`, m > 0 ? B : Q, line(`M${X(43)} 34 Q${X(42)} 24 ${X(47)} 17 M${X(36)} 33 Q${X(34)} 22 ${X(39)} 14 M${X(28)} 24 Q${X(30)} 16 ${X(34)} 11`, '#6f5b3c', 1.6, .7), 2.3); };
  const head = horn(1) + horn(-1) + skull(65, 40, .9, {w:1.1, j:11, gap:1, an:4, c:B, cd:Q, e:'#ff3a26'})
    + form('M41 35 Q39 9 65 7 Q92 9 90 35 L81 38 L70 33 L69 47 L65.4 52 L61.6 47 L61 33 L50 38Z', IR, sd('M76 4 Q86 24 72 52 H94 V4Z', .24) + f('M46 18 Q54 13 58 18 Q54 26 47 25Z M78 26 q6 -3 9 2 q-3 6 -8 4Z', RU, .75) + line('M43 29 Q65 21 88 29', ID, 1.7, .65), 2.4) + P('M61 7.6 Q65 3 70 7.6 L69 31 L65.4 34 L62 31Z', IR, 1.7) + [47, 55.6, 75.6, 84].map((x, i) => rivet(x, [30, 27, 27, 30][i], 1.7)).join('');
  const armF = form('M22 62 Q28 45 45 47 Q58 51 57 68 Q48 63 41 70 Q32 65 25 72 Q21 68 22 62Z', IR, sd('M46 44 Q48 62 36 76 H62 V44Z', .2) + line('M25 64 Q40 55 56 63', ID, 1.6, .7) + f('M44 52 q6 -2 8 4 q-5 4 -8 0Z', RU, .7), 2.3) + P('M30 53 L31 35 L40 48.6Z', B, 1.8) + P('M44 48.6 L52 36 L53 54Z', B, 1.8) + rivet(30, 62) + rivet(50, 60);
  /* Turmschild */
  const S = 'M3 60 Q3 54 9 53 Q31 47 53 53 Q59 54 59 60 L58 122 Q50 138 31 143 Q12 138 4 122Z', oxh = m => { const X = v => m > 0 ? v : 62 - v; return form(`M${X(22)} 78 Q${X(10)} 80 ${X(9)} 69 Q${X(9)} 62 ${X(13)} 57 Q${X(14)} 67 ${X(20)} 69 L${X(25)} 71Z`, m > 0 ? B : Q, line(`M${X(17)} 78 Q${X(16)} 72 ${X(19)} 68`, '#6f5b3c', 1.4, .7), 1.9); };
  const shield = P('M10 55 L12 42 L18 52.6Z', B, 1.8) + P('M27 51 L31 34 L35.4 51Z', B, 1.9) + P('M44 52.6 L50 42 L52 55Z', Q, 1.8)
    + form(S, IR, sd('M40 44 Q50 90 24 146 H64 V44Z', .2), 2.6) + form('M10 63 Q31 56 52 63 L51 119 Q45 131 31 135.6 Q17 131 11 119Z', WD, line('M21 58 V134 M31 56 V138 M41 58 V134', '#2a170c', 1.7, .75) + sd('M42 54 Q48 96 28 138 H58 V54Z', .2) + f('M10 98 H52 V103 H10Z', '#241309', .35), 1.8)
    + [[8, 66], [7.8, 84], [8.4, 104], [15, 129], [54, 66], [54.2, 84], [53.8, 104], [47, 129]].map(p => rivet(...p)).join('')
    /* gekreuzte Knochen und Ochsenschaedel */
    + bone(17, 121, 45, 101, 3, B) + bone(45, 121, 17, 101, 3, Q) + oxh(1) + oxh(-1)
    + form('M31 65 Q45 65 45 76 Q44 84 40 88 L38 104 Q37 111 31 112 Q25 111 24 104 L22 88 Q18 84 17 76 Q17 65 31 65Z', B, sd('M37 62 Q42 90 28 116 H50 V62Z', .17), 2.2) + P('M20 78 Q24 75.6 29 81 Q28 87 23.4 86.4 Q19.6 84 20 78Z', '#1c0f14', 1.3) + P('M42 78 Q38 75.6 33 81 Q34 87 38.6 86.4 Q42.4 84 42 78Z', '#1c0f14', 1.3) + soul(24.6, 82, 1.9, '#ff3a26') + soul(37.6, 82, 1.9, '#ff3a26')
    + P('M27 98 Q30 95.6 30.4 101 Q29 105.6 27 103Z', '#1c0f14', 1) + P('M35 98 Q32 95.6 31.6 101 Q33 105.6 35 103Z', '#1c0f14', 1) + line('M31 67 V74 L29 78', '#8a7850', 1.5, .8);
  return {svg:fig(d, shadow(62, 46), grp('ewb', armB, [90, 62]), G(LL), G(LR), G(body), grp('edp', head, [65, 58]), grp('ewf', armF, [42, 62]), `<g class="ewo">${shield}</g>`), pf:[42, 62], pb:[90, 62], h:[65, 0]}; });

/* ===== Grave Hexer (Warlock): buckliger Totenbeschwoerer. Kerzen und Grabstein auf dem Buckel, Schaedelstab, Hexenpuppe an Faeden ===== */
reg('gravehexer', 0, 0, u => { const B = `url(#${u}k)`, Q = `url(#${u}q)`, RB = `url(#${u}r)`, RD = `url(#${u}d)`, WX = '#fff0cf', PU = '#c47aff', DK = '#1c0c30';
  const d = BC(u) + lg(u + 'r', '#8d52c4', '#37195c') + lg(u + 'd', '#5d3488', '#22103c') + lg(u + 's', '#474064', '#1f1a34') + lg(u + 'g', '#a3a5b4', '#5c5e70') + glow(u + 'c', '#ffc24a', .7) + glow(u + 'p', PU, .7) + lg(u + 'w', '#7a5540', '#3a2418', false);
  const candle = (x, y, h, w = 4, r = 0) => at(x, y, r, 1, `<circle cx="0" cy="${-h - 8}" r="13" fill="url(#${u}c)"/>` + form(`M${-w} 2 V${-h} Q0 ${-h - 2.4} ${w} ${-h} V2 Q0 5 ${-w} 2Z`, WX, f(`M${w * .3} ${-h - 3} V6 H${w + 2} V${-h - 3}Z`, '#c89a5a', .4), 1.7) + P(`M${-w - .4} ${-h + 1} Q0 ${-h - 4} ${w + .4} ${-h + 1} L${w} ${-h + 7} Q${w * .6} ${-h + 9} ${w * .3} ${-h + 4} Q${-w * .1} ${-h + 3} ${-w * .3} ${-h + 9} Q${-w * .8} ${-h + 10} ${-w * .9} ${-h + 4}Z`, '#fff8e4', 1.2) + flame(0, -h - 1, .82, '#ffb52e', '#fff4b8'));
  /* hinterer Arm haelt die Puppe an Faeden */
  const back = limb('M100 86 L110 87', 4, '#d9cba6') + open('M84 66 Q100 66 107 78 Q109 84 107 90 Q109 97 104 102 Q101 96 96 98 Q88 94 80 88Z', 'M88 66 Q101 67 107 78 Q109 84 107 90 Q109 97 104 102 Q101 96 96 98 Q90 96 84 91', RD, sd('M80 88 Q100 90 108 78 V104 H80Z', .22) + line('M90 76 Q98 80 104 86', DK, 1.6, .5), 2.2)
    + P('M107 81 Q112 78 118 82 Q120 88 117 91 Q111 92 107 89Z', B, 1.6) + ['M109 89 Q105 93 107 99', 'M113 91 Q112 96 113 101', 'M117 90 Q120 95 118 100'].map(q => limb(q, 1.9, '#efe4c4')).join('');
  const doll = line('M107 99 L108 112 M113 101 V110 M118 100 L119 116', '#e8dcc0', 1.1, .9) + at(113, 120, 4, 1, form('M-5 -8 Q-6 -15 0 -15.4 Q6 -15 5 -8 L3 -5 L10 -3 L9 1 L4 .4 L5 11 L1.4 11.4 L0 5 L-2 11.4 L-5.4 11 L-4 .4 L-9 2 L-10 -2 L-3 -5Z', '#d8b27c', f('M1 -18 V14 H12 V-18Z', '#8a5a2a', .35), 1.7) + line('M-3.6 -12 l2.4 2.4 M-1.2 -12 l-2.4 2.4 M1.4 -12 l2.4 2.4 M3.8 -12 l-2.4 2.4', OL, 1.1) + line('M-2 -7.4 h4', OL, 1) + P('M-1.6 -2 l1.6 -1.6 l1.6 1.6 l-1.6 2.4Z', '#e83a5a', .9) + line('M-6 -14 L-1 -1', '#c8ccd8', 1.3) + C(-6.4, -14.6, 1.5, '#e83a5a', .8));
  const foot = (x, c) => form(`M${x + 8} 138 Q${x} 134 ${x - 6} 138 Q${x - 14} 140 ${x - 13} 146 H${x + 9}Z`, c, line(`M${x - 8} 141 l-1 5 M${x - 4} 140 l-1 6`, '#5c4a34', 1.3, .8), 1.9);
  /* Kutte: gebeugter Ruecken, zerfetzter Saum */
  const RB0 = 'M38 66 Q44 48 62 38 Q84 28 98 46 Q108 62 104 92 L110 134 L101 129 L97 142 L88 131 L80 143 L72 131 L63 143 L55 131 L46 142 L40 130 L30 135 Q36 112 34 92 Q32 76 38 66Z';
  const body = form(RB0, RB, sd('M88 26 Q100 90 78 146 H116 V26Z', .24) + f('M46 88 Q58 96 60 142 L42 142 Q40 110 46 88Z', '#a86ae0', .35) + line('M62 92 Q66 116 63 136 M80 88 Q86 112 82 134 M44 98 Q42 116 38 128 M94 84 Q100 108 99 126', DK, 1.7, .5), 2.5)
    + at(-14, 3, 0, 1, form('M80 112 L95 109 L97 123 L83 126Z', '#5a8a4a', line('M84 110 L87 126 M80 118 L98 115', '#3a6030', 1.2, .6), 1.5) + line('M79 113 l4 1 M80 120 l4 1 M96 111 l-3 2 M97 119 l-3 1 M86 124 l0 3 M92 123 l0 3', '#f0e0b0', 1.4))
    /* Grabstein und Kerzen auf dem Buckel */
    + at(88, 45, 20, 1, form('M-12 6 V-14 Q-12 -25 0 -25 Q12 -25 12 -14 V6Z', `url(#${u}g)`, f('M4 -28 V8 H16 V-28Z', '#14142a', .26) + line('M-9 -2 l5 -3 l-1 -5', '#3a3c4c', 1.4, .8), 2.1) + line('M0 -20 V-8 M-4.4 -16 H4.4', '#33354a', 2.4))
    + candle(67, 40, 13, 4.2, -4) + candle(101, 53, 10, 4, 14) + candle(77, 39, 7, 3.6, 4)
    /* Rabenfedern um die Schultern */
    + form('M35 72 Q44 48 66 42 Q90 38 104 60 L108 78 L99 73 L99 87 L90 78 L87 92 L78 82 L73 95 L66 85 L59 96 L53 86 L45 94 L42 83 L33 88Z', `url(#${u}s)`, sd('M88 36 Q100 66 76 98 H112 V36Z', .25) + line('M50 62 Q46 72 45 84 M62 60 Q58 74 59 88 M75 58 Q74 74 74 88 M88 60 Q90 72 88 84', '#8a80b8', 1.4, .5), 2.2);
  const ms = (x, y, r) => at(x, y, r, 1, form('M-5 -1 Q-5 -6.4 0 -6.4 Q5 -6.4 5 -1 Q5 2 3 3 L2.6 6 H-2.6 L-3 3 Q-5 2 -5 -1Z', '#f3e8cc', '', 1.4) + C(-2, -.6, 1.4, '#1c0f14', 0) + C(2, -.6, 1.4, '#1c0f14', 0));
  const head = f('M58 62 Q66 52 72 62 L70 82 Q60 86 54 80Z', '#160a22') + `<circle cx="47" cy="60" r="30" fill="url(#${u}p)" opacity=".5"/>` + skull(48, 58, .98, {r:-7, w:.94, j:12, gap:4, an:4, c:B, cd:Q, e:PU, k:line('M6 -28 L3 -20 L8 -15 L5 -10', '#6a5636', 1.6, .9)})
    + at(1, -4, 0, 1, candle(44, 34, 13, 5, -7) + P('M31 40 Q36 31 45 32 Q56 31 61 40 Q60 44 57.6 41 Q55 38.6 53 43 L52.6 48 Q50.6 51 49 47 Q48 40 45 41 Q42 41 41 46 Q38.6 48 38 43 Q35.6 39.6 34 42 Q31.6 44 31 40Z', '#fff4d8', 1.6))
    + line('M40 90 Q58 104 80 84', '#5a3a22', 1.8) + ms(57, 99.4, 2) + ms(70.6, 95.4, -12);
  /* Schaedelstab: steht auf dem Boden */
  const staff = limb('M14 28 Q12 60 14.6 90 Q16 120 14 145', 4.2, `url(#${u}w)`) + line('M12.6 44 q3 2 3.4 0 M12.8 62 q3 2 3.4 0 M14 112 q3 2 3.4 0', '#2a160c', 1.3, .7) + line('M8 36 Q3 44 5 54 M20 36 Q26 42 24 52', '#5a3a22', 1.5) + leafF(5, 54, 100) + leafF(24, 52, 80)
    + form('M7 32 Q14 28 21 32 L20 39 Q14 42 8 39Z', '#8a3a4a', '', 1.6) + `<circle cx="14" cy="14" r="23" fill="url(#${u}p)" opacity=".7"/>` + skull(14, 15, .66, {w:.98, j:4, gap:.6, an:4, c:B, cd:Q, e:PU, under:P('M-15 -20 Q-26 -26 -23 -44 Q-12 -38 -6 -27Z', Q, 2.4) + P('M15 -20 Q26 -26 23 -44 Q12 -38 6 -27Z', Q, 2.4)});
  const arm = limb('M32 106 L18 105', 4.6, '#efe4c4') + open('M42 88 Q52 94 50 106 Q46 117 37 119 L26 121 Q28 114 23 112 Q27 107 21 101 Q29 91 42 88Z', 'M50 100 Q48 115 37 119 L26 121 Q28 114 23 112 Q27 107 21 101 Q28 91 40 88', RB, sd('M50 88 Q54 108 26 124 H60 V88Z', .2) + line('M40 97 Q34 102 30 109', DK, 1.6, .5), 2.3);
  return {svg:fig(d, shadow(64, 46), G(foot(50, B)), G(foot(82, Q)), G(body), `<g>${part('doll', doll, [37, 4])}</g>`, grp('ewb', back, [88, 76]), grp('edp', head, [62, 74]), grp('ewf', arm + `<g class="eww">${part('st', staff, [8.4, -7])}</g>` + grip(14, 105, 1, '#f5ebd0', '#cdbd95'), [42, 92])), pf:[42, 92], pb:[88, 76], h:[56, 10]}; });

/* ===== Bone Mage (Mage): grosser, aufrechter Sternenmagier. Hoher Hut mit breiter Krempe, Samtrobe mit Sternbildern, schwebende Knochen ===== */
reg('bonemage', 0, 0, u => { const B = `url(#${u}k)`, Q = `url(#${u}q)`, RB = `url(#${u}r)`, RD = `url(#${u}d)`, GO = `url(#${u}g)`, VI = '#a88cff', DK = '#0c1038', ST = '#ffe28a';
  const d = BC(u) + lg(u + 'r', '#3f58d4', '#1a2068') + lg(u + 'd', '#2c3da0', '#131848') + lg(u + 'g', '#ffe48a', '#c08a26') + lg(u + 'v', '#7a4ed8', '#34206e') + rg(u + 'o', '#f6eeff', '#8450f0', .38, .32, .85) + glow(u + 'p', '#a070ff', .75) + lg(u + 'w', '#e8dcb8', '#a8966c', false);
  const star = (x, y, r, c = ST, w = 0) => { const p = []; for(let i = 0; i < 10; i++){ const a = i * 36 - 90, q = i % 2 ? r * .44 : r; p.push([x + Math.cos(a * Math.PI / 180) * q, y + Math.sin(a * Math.PI / 180) * q]); } return w ? P(pp(p), c, w) : f(pp(p), c); };
  const con = (pts, s = 1) => line('M' + pts.map(p => p.join(' ')).join('L'), ST, 1, .55) + pts.map((p, i) => i % 2 ? C(p[0], p[1], 1.2 * s, '#fff4c8', 0) : star(p[0], p[1], 2.8 * s)).join('');
  const foot = (x, c) => form(`M${x + 9} 137 Q${x - 2} 134 ${x - 9} 139 Q${x - 18} 139 ${x - 17} 134 Q${x - 22} 142 ${x - 16} 146 H${x + 9}Z`, c, sd(`M${x} 132 V148 H${x + 12} V132Z`, .2), 1.9);
  const back = form('M74 62 Q88 58 96 66 L117 84 Q116 101 106 106 Q96 92 84 88 Q76 84 74 62Z', RD, sd('M96 60 Q108 82 98 108 H120 V60Z', .2) + con([[84, 72], [92, 78], [99, 86]], .8), 2.3) + line('M116 86 Q114 98 106 103.6', '#ffd86a', 2.4) + P('M116.4 84.6 Q109 86 105.4 92 Q103 99 106 105 Q114.6 99 116.4 84.6Z', '#0a0c26', 1.7)
    + limb('M110 94 L110.4 80', 4.2, '#d9cba6') + P('M104 78 Q110 81 116 77 Q117 71 113 69 Q107 68 104 72Z', B, 1.6) + ['M105 72 Q101 67 102 61', 'M108.6 69.6 Q107 63 108 57', 'M112 69.6 Q113 63 115 58', 'M115.4 73 Q119 70 120 65'].map(q => limb(q, 1.9, '#efe4c4')).join('')
    + `<g data-r="orbit"><circle cx="108" cy="42" r="19" fill="url(#${u}p)"/>${bone(97, 48, 106, 34, 2.5, B)}${bone(113, 26, 119, 38, 2.2, Q)}${bone(110, 50, 121, 47, 2.2, B)}${star(109, 42, 4.4, '#fff4c8', 1.2)}</g>`;
  const RB0 = 'M42 62 Q60 54 80 62 Q86 78 85 98 Q88 122 98 139 Q80 146 60 145 Q40 146 22 139 Q33 120 36 98 Q36 78 42 62Z';
  const body = form(RB0, RB, sd('M76 54 Q84 100 70 148 H102 V54Z', .22) + f('M40 70 Q44 100 36 144 H24 V70Z', '#5e78f0', .35) + line('M46 98 Q43 122 37 140 M76 98 Q80 122 86 140', DK, 1.8, .5) + con([[42, 116], [49, 124], [45, 133]], .9) + con([[76, 110], [82, 119], [79, 129], [87, 134]], .9), 2.5)
    /* Mittelbahn mit Goldkante, darin die Rippen */
    + form('M50 58 L60 96 L71 58Z', '#140c20', bone(60, 62, 60, 92, 2.4, Q) + [66, 73.6, 81].map((y, i) => limb(`M60 ${y} Q${52 + i} ${y - 3} ${50 + i * 2.4} ${y + 3}`, 2.6, '#eadfbf') + limb(`M60 ${y} Q${68 - i} ${y - 3} ${70 - i * 2.4} ${y + 3}`, 2.6, '#cbbb93')).join(''), 1.8)
    + form('M52 100 H69 L74 144.6 Q60 146 46 144.6Z', `url(#${u}v)`, sd('M62 98 V148 H78 V98Z', .2), 1.8) + line('M54.4 104 L49.6 142 M66.6 104 L71 142', '#ffd86a', 1.8) + star(60.4, 113, 4.6, ST, 1.1) + P('M63.6 121 A6 6 0 1 0 63.6 132 A7.6 7.6 0 0 1 63.6 121Z', ST, 1.1) + line('M24 137.6 Q40 142.4 60 142 Q80 142.4 96 137.6', '#ffd86a', 2.2)
    + form('M41 94 Q60 101 82 94 L83 102 Q60 109 40 102Z', GO, sd('M66 92 V110 H86 V92Z', .22), 2) + star(60.6, 101.6, 4.6, '#c6a4ff', 1.4)
    /* hoher Kragen */
    + form('M39 66 Q36 50 40 43 Q46 58 60 68 Q74 58 82 43 Q86 50 83 66 Q72 70 60 82 Q50 70 39 66Z', `url(#${u}v)`, sd('M70 42 Q76 60 60 84 H90 V42Z', .2), 2.2) + line('M40.6 47 Q46 62 60 72 Q75 62 81.4 47', '#ffd86a', 1.7);
  const head = skull(60, 42, .86, {w:.92, j:13, gap:2.4, an:2.4, c:B, cd:Q, e:VI}) + f('M36 26 Q60 34 86 26 L82 38 Q60 32 40 38Z', '#0c0820', .55)
    + form('M35 24 Q42 4 52 -7 Q62 -17 80 -11 Q88 -7 90 2 Q82 -3 77 1 Q80 12 86 24 Q60 34 35 24Z', RB, sd('M66 -16 Q82 4 66 34 H96 V-16Z', .24) + line('M72 -8 Q66 -4 77 2 M64 -9 Q58 -2 68 4', DK, 1.6, .5) + con([[52, 6], [59, 11], [67, 8]], .9), 2.4) + line('M90 2 V7', OL, 2.4) + star(90, 11.6, 5, ST, 1.4)
    + form('M36.6 17 Q60 26 84.4 17 L86.6 25 Q60 35 34 25Z', GO, sd('M66 14 V36 H90 V14Z', .2), 1.8) + P('M55.6 21 L60.6 17 L65.6 21 L60.6 30Z', '#b48cff', 1.5)
    + form('M16 24 Q34 24 60 29 Q88 24 104 22 Q106 29 94 33 Q60 42 28 35 Q14 32 16 24Z', RB, sd('M18 30 Q60 40 104 26 V42 H18Z', .26), 2.4) + line('M20 26 Q40 28 60 32 Q86 28 101 25', '#ffd86a', 1.5, .9);
  /* Stab aus Wirbeln, Kugel in einer Knochenklaue */
  const V = y => P(`M7 ${y - 2.6} Q12 ${y - 4.4} 17 ${y - 2.6} L20 ${y - .6} L17 ${y + 2.6} Q12 ${y + 4} 7 ${y + 2.6} L4 ${y - .6}Z`, `url(#${u}w)`, 1.4), staff = limb('M12 34 V144', 3, '#8c7a54') + [44, 53, 62, 71, 108, 117, 126, 135].map(V).join('') + `<circle cx="12" cy="17" r="23" fill="url(#${u}p)"/>`
    + P('M4 38 Q-5 26 0 11 Q3 20 8 27 L10 36Z', Q, 1.7) + P('M20 38 Q29 26 24 11 Q21 20 16 27 L14 36Z', Q, 1.7) + C(12, 17, 10, `url(#${u}o)`, 1.9) + star(12.6, 18, 3.4, '#ffffff') + P('M9 38 L10 25 L14 25 L15 38Z', B, 1.5) + form('M5 35 H19 L17.6 41 H6.4Z', GO, '', 1.6);
  const arm = form('M44 62 Q55 68 52 80 Q48 92 38 99 L23 114 Q21 100 14 96 Q19 84 28 78 Q34 66 44 62Z', RB, sd('M50 60 Q54 84 24 116 H60 V60Z', .18) + con([[42, 74], [35, 82], [38, 92]], .8), 2.3) + P('M14.6 96 Q22 96 24.6 103 Q25.4 109 23 113 Q15.6 107 14.6 96Z', '#0a0c26', 1.6) + line('M15 97.4 Q16.6 106 22.6 111', '#ffd86a', 2.2) + limb('M22 104 L16 92', 4.4, '#efe4c4');
  return {svg:fig(d, shadow(60, 44), grp('ewb', back, [80, 66]), G(foot(50, '#4a2c86')), G(foot(80, '#33206a')), G(body), grp('edp', head, [60, 62]), grp('ewf', arm + `<g class="eww">${part('st', staff, [6.4, -4])}</g>` + grip(12, 89, .92, '#f5ebd0', '#cdbd95'), [44, 66])), pf:[44, 66], pb:[80, 66], h:[60, -8]}; });

/* ===== Necrophyte (Summoner): Totengewaechs. Riesiger Leuchtpilz waechst aus dem Schaedel, Wurzelbeine, Keimling im Brustkorb, Moosumhang, Grabbuch ===== */
reg('necrophyte', 0, 0, u => { const B = `url(#${u}k)`, Q = `url(#${u}q)`, CP = `url(#${u}c)`, MO = `url(#${u}m)`, MI = '#5affa0', RT = '#7d5b3a', RT2 = '#573c27', DK = '#0c2a1c';
  const d = lg(u + 'k', '#f4f2d6', '#b9bf92') + lg(u + 'q', '#cfcfa6', '#8a926a') + lg(u + 'c', '#4ff0a8', '#0f7a62') + lg(u + 'm', '#7cb84a', '#2c6034') + lg(u + 'g', '#dff8d8', '#8ac8a0') + glow(u + 'p', MI, .7) + lg(u + 'b', '#3e6a4c', '#1a3626') + lg(u + 'h', '#4c8a40', '#1c4428');
  const mush = (x, y, r, s) => at(x, y, r, s, form('M-2.6 2 Q-1.6 -4 -2.4 -9 H2.8 Q2.2 -4 3 2Z', '#e6f2d2', '', 1.6 / s) + form('M-10 -8 Q-9 -20 0 -20.6 Q9.6 -20 10.4 -8 Q0 -4 -10 -8Z', CP, sd('M3 -22 Q8 -12 2 -4 H14 V-22Z', .2), 1.8 / s) + C(-3.6, -13.4, 1.9, '#d4ffe4', 0) + C(3, -16, 1.4, '#d4ffe4', 0) + C(5.6, -10.6, 1.2, '#d4ffe4', 0));
  /* hinterer Arm: Wurzelarm, winkt aus der Erde herauf */
  const back = ['M108.6 67 Q102 60 101 51', 'M109.4 66 Q108 58 109 48', 'M111 67 Q115 60 118 52', 'M111 71 Q118 68 122 63'].map(q => limb(q, 2.5, RT)).join('') + limb('M80 70 Q92 88 103 86 Q111 82 110 68', 7, RT) + line('M88 80 Q96 86 102 83 Q107 79 107 71', '#a8835a', 1.5, .7) + leaf(106, 84, 30, .95, '#6fc04a', '#2a6a2a') + leaf(97, 84, 80, .7, '#6fc04a', '#2a6a2a');
  const LL = limb('M50 104 Q42 118 45 130', 8, RT) + ['M45 128 Q36 136 24 144', 'M45 129 Q42 138 38 146', 'M46 128 Q52 138 54 146'].map(q => limb(q, 4.4, RT)).join('') + limb('M52 106 Q48 120 49 132', 2.6, '#9a7750') + leaf(43, 118, 170, .8, '#6fc04a', '#2a6a2a') + line('M32 138 q-3 4 -8 5', '#a8835a', 1.2, .6);
  const LR = limb('M72 104 Q82 116 78 130', 8, RT2) + ['M78 128 Q88 137 99 143', 'M78 129 Q82 139 85 146', 'M77 128 Q70 138 68 146'].map(q => limb(q, 4.4, RT2)).join('') + limb('M70 106 Q76 120 75 132', 2.6, RT);
  const rb = (y, a) => limb(`M53 ${y + 3} Q${61 - a * .9} ${y - 5} ${61 - a} ${y + 6}`, 4, '#e6e6c2') + limb(`M69 ${y + 3} Q${61 + a * .9} ${y - 5} ${61 + a} ${y + 6}`, 4, '#bcc296');
  const body = form('M40 64 Q61 54 82 64 Q86 82 78 98 Q61 104 44 98 Q36 82 40 64Z', '#101c16', `<circle cx="61" cy="80" r="24" fill="url(#${u}p)"/>`, 2.3)
    /* Keimling als Herz */
    + rb(93, 15) + rb(83, 18) + rb(72, 19) + limb('M61 97 Q59 90 61.6 84', 2.4, '#4aa04a') + form('M54 82 Q53 72 61.4 67 Q69.6 72 68.6 82 Q61 88 54 82Z', '#d8ffe2', f('M61 64 V90 H72 V64Z', '#3ad88a', .6) + line('M61 70 V84', '#1f9a5a', 1.3, .7), 1.8) + leaf(60.6, 91, -165, .85, '#9aff9a', '#2a8a4a') + leaf(60.8, 90, -15, .85, '#9aff9a', '#2a8a4a') + limb('M44 72 Q50 82 46 92 Q48 98 54 100', 2.6, RT) + limb('M79 70 Q72 80 77 90', 2.4, RT2)
    + form('M44 96 Q61 103 78 96 Q80 106 72 110 L61 107 L50 111 Q42 106 44 96Z', B, sd('M66 94 V114 H82 V94Z', .2) + f('M50 102 q4 -3 6 1 q-3 4 -6 1Z M67 102 q4 -3 6 1 q-3 4 -6 1Z', '#1c1a14'), 2.1) + leaf(50, 108, 100, 1, '#6fc04a', '#2a6a2a') + leaf(70, 108, 70, 1.1, '#4e9a3c', '#1a5a2a')
    /* Moosumhang */
    + form('M32 78 Q32 60 48 56 Q61 51 76 56 Q92 60 92 78 L94 104 L87 98 L84 110 L79 98 L77 86 Q74 72 66 67 Q61 65 56 67 Q48 72 45 86 L43 98 L38 110 L35 97 L28 103Z', MO, sd('M80 52 Q92 80 84 114 H100 V52Z', .22) + line('M38 68 q4 -4 8 0 M35 80 q3 -3 6 0 M82 68 q4 -4 8 0 M84 80 q3 -3 6 0 M35 91 q3 -3 5 0 M84 92 q3 -3 5 0 M52 61 q4 -4 8 0 M66 60 q4 -3 8 1', '#c8ec7c', 1.6, .55), 2.3);
  const shrooms = mush(83, 61, 10, .86) + mush(91, 68, 26, .62);
  const head = form('M55 50 H67 V66 H55Z', Q, line('M55 58 h12', '#4a4c30', 1.5, .8), 1.8) + skull(60, 42, .9, {w:.96, j:10, gap:3, an:1.6, c:B, cd:Q, e:MI, k:line('M-20 4 Q-14 -8 -16 -20 M18 6 Q15 -8 18 -18 M2 -6 Q4 -14 0 -22', '#3e8a4c', 1.8, .8) + f('M-22 -4 q5 1 6 8 q-3 4 -6 2Z M14 -14 q6 -2 9 4 v8 q-7 0 -9 -12Z', '#7cb84a', .85)})
    /* Pilzhut: Lamellen, Kappe, Tupfen */
    + `<circle cx="60" cy="14" r="44" fill="url(#${u}p)" opacity=".55"/>` + form('M20 22 Q38 32 60 32 Q82 32 101 21 Q92 38 60 38 Q30 38 20 22Z', `url(#${u}g)`, line('M30 27 L38 38 M38 30 L45 39 M47 31 L52 40 M56 32 L58 40 M65 32 L64 40 M74 31 L70 40 M83 29 L77 38 M92 26 L84 37', '#3f8a68', 1.5, .8), 2)
    + form('M16 22 Q15 4 34 -5 Q58 -16 84 -5 Q104 4 105 21 Q84 31 60 30 Q36 31 16 22Z', CP, sd('M78 -12 Q98 8 70 36 H110 V-12Z', .22) + f('M16 22 Q36 31 60 30 Q84 31 105 21 V36 H16Z', '#0a4a42', .3), 2.5)
    + [[36, 8, 6.4, 4.8, -24], [58, -1, 7, 4.6, 0], [80, 7, 5.6, 4.6, 26], [49, 19, 4.6, 3.6, 0], [70, 20, 3.8, 3, 8], [93, 15, 3, 3.4, 30], [25, 18, 2.8, 2.8, -20]].map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="#d8ffe6" stroke="${DK}" stroke-width="1.2"/>`).join('')
    + line('M27 28 Q26 34 28 39 M94 27 Q97 33 95 39', '#3f8a68', 1.7) + C(28, 41, 2, '#b8ffd0', 1) + C(95, 41, 2, '#b8ffd0', 1);
  /* Grabbuch auf der offenen Hand */
  const book = at(18, 78, -10, 1, `<circle cx="0" cy="-14" r="20" fill="url(#${u}p)"/>` + form('M-23 -8 Q-11 -13 0 -7 Q11 -13 23 -8 L22 11 Q10 6 0 12 Q-10 6 -22 11Z', `url(#${u}b)`, '', 2.2) + form('M-20 -11 Q-9 -16 0 -9.4 V8.6 Q-9 2.4 -19.6 7Z', '#f2ecc8', sd('M-6 -16 L0 -10 V10 L-5 6Z', .14), 1.6) + form('M20 -11 Q9 -16 0 -9.4 V8.6 Q9 2.4 19.6 7Z', '#dcd8ac', '', 1.6) + line('M-16 -7 q5 -2.4 11 0 M-16 -2.6 q5 -2.4 11 0 M-15.6 1.8 q4 -2 8 -.4', '#5a7a4a', 1.4, .9)
    + `<g transform="translate(10.6 -3)">${line('M0 5 V-3 M0 1 Q-4 -1 -4.4 -5 M0 0 Q4 -2 4.6 -6', '#2a9a5a', 1.7)}${C(0, -4.4, 1.7, '#2a9a5a', 0)}</g>` + P('M-3 9 L-2.4 20 L.4 16.6 L3 20 L2.6 9Z', '#d8504a', 1.2)) + flame(17, 58, .95, '#4af09a', '#eafff0') + C(8, 52, 1.8, '#a8ffcc', 0) + C(27, 49, 1.5, '#a8ffcc', 0);
  const arm = bone(38, 68, 30, 86, 4, B) + bone(30, 86, 21, 92, 3.4, B) + limb('M38 74 Q28 78 32 88', 2, '#4e9a3c') + leaf(31, 78, 200, .75, '#6fc04a', '#2a6a2a'), hand = P('M26 94 Q18 99 8 95 Q5 92 9 90 L24 87 Q29 90 26 94Z', B, 1.7) + ['M12 95 L8 88', 'M18 97 L15 89', 'M23.4 95 L23 88'].map(q => limb(q, 2.2, '#efeccc')).join('');
  return {svg:fig(d, shadow(60, 42), grp('ewb', back, [82, 66]), G(LL), G(LR), G(body), G(shrooms), grp('edp', head, [60, 60]), grp('ewf', arm + `<g class="eww">${part('st', book, [0, 4])}</g>` + hand, [40, 66])), pf:[40, 66], pb:[82, 66], h:[60, -6]}; });

/* ---------- Geister ---------- */
const lgo = (id, st) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
/* ===== Moaning Wraith (Warlock): schwerer, zerfliessender Kettengeist. Haengendes Klagegesicht, gefangene Seelen im Leib, Schloss und Eisenkugel ===== */
reg('moaningwraith', 0, 1, u => { const BD = `url(#${u}b)`, AR = `url(#${u}a)`, IR = `url(#${u}i)`, DK = '#123a5c', ID = '#232a38';
  const d = lgo(u + 'b', [[0, '#c9f1ff'], [.42, '#6fbbe4'], [.8, '#2f6ea6'], [1, '#1d4a7c', .9]]) + `<linearGradient id="${u}a"><stop offset="0" stop-color="#bfebff"/><stop offset=".6" stop-color="#8fd0f0"/><stop offset="1" stop-color="#8fd0f0" stop-opacity="0"/></linearGradient>` + lg(u + 'c', '#6eb2d8', '#2b6394') + lg(u + 'i', '#8a94a8', '#3c4456') + glow(u + 'g', '#d8fbff', .85) + lg(u + 'm', '#0a1a30', '#1c4a74');
  const link = (x, y, r, s = 1) => at(x, y, r, s, `<ellipse rx="4.6" ry="2.7" fill="none" stroke="${OL}" stroke-width="4.4"/><ellipse rx="4.6" ry="2.7" fill="none" stroke="#97a2b8" stroke-width="1.9"/>`);
  const chain = (p, s = 1) => p.map(([x, y], i) => { const q = p[i + 1] || p[i - 1], a = Math.atan2(q[1] - y, q[0] - x) * 180 / Math.PI; return link(x, y, a, s); }).join('');
  const cuff = (x, y, r) => at(x, y, r, 1, form('M-7.6 -4.6 Q0 -7 7.6 -4.6 L7.4 4.6 Q0 7 -7.4 4.6Z', IR, f('M2 -8 V8 H10 V-8Z', '#0c0414', .3), 1.9) + C(-3, 0, 1.3, '#c9d2e2', .8));
  /* hinterer Arm: haengt unter der Last der Eisenkugel */
  const back = open('M78 58 Q98 58 104 76 Q107 88 105 97 Q101 101 96 97 Q96 84 82 82Z', 'M80 58 Q98 58 104 76 Q107 88 105 97 Q101 101 96 97 Q96 84 84 82', `url(#${u}c)`, sd('M98 60 Q104 80 98 102 H112 V60Z', .2), 2.3) + ['M97 97 Q94 103 96 109', 'M101 99 Q100 106 101 112', 'M104.6 97 Q107 102 106 108'].map(q => limb(q, 3, '#5a9ecb')).join('') + cuff(101, 90, 6)
    + chain([[108, 95], [111, 102], [111.6, 109]], .9) + form('M99 124 A12.6 12.6 0 1 1 124.2 124 A12.6 12.6 0 1 1 99 124Z', IR, sd('M116 108 Q124 126 104 140 H128 V108Z', .3) + line('M103 118 Q106 113.6 110 113', '#dfe6f2', 1.6, .6) + f('M112 130 l5 -2 l1 4 l-4 2Z', '#a5673a', .7), 2.3) + P('M107 114 Q111.6 109 116 114Z', '#5a6478', 1.7);
  /* Leib: Buckel, zaeh herabhaengende Tropfen, Schweif rollt sich nach hinten */
  const BO = 'M26 50 Q26 18 54 11 Q86 6 94 38 Q98 60 88 84 Q80 102 84 114 Q90 126 102 122 Q108 119 104 113 Q113 114 111 125 Q106 141 86 141 Q66 140 60 122 Q57 114 54.6 116 Q54 127 50.6 127 Q47 127 47 115 Q46 107 43 107 Q41.6 114 38.6 114 Q35.6 113 36 103 Q35 97 33 96 Q30.6 102 28 100 Q25 96 28 84 Q30 72 27 64 Q26 57 26 50Z';
  const body = form(BO, BD, sd('M74 4 Q100 50 72 96 Q68 120 88 146 H124 V4Z', .17) + f('M30 46 Q32 22 52 16 Q40 28 38 48 Q37 66 34 80 Q30 62 30 46Z', '#ffffff', .22)
      + `<circle cx="58" cy="92" r="22" fill="url(#${u}g)"/>` + line('M40 88 Q42 100 47 110 M70 78 Q66 100 72 122 M82 62 Q82 78 76 92 M66 122 Q72 134 88 135', DK, 1.8, .4), 2.5)
    /* gefangene Seelen, die im Leib treiben */
    + [[72, 96, .74, 14], [66, 116, .56, -8]].map(([x, y, s, r]) => at(x, y, r, s, `<path d="M-8 2 Q-9 -10 0 -10.6 Q9 -10 8 2 Q8 10 3 15 Q4 9 0 10 Q-4 10 -3 15 Q-8 10 -8 2Z" fill="#e8fcff" opacity=".6"/>` + E(-3.2, -2, 1.8, 2.6, DK, 0) + E(3.2, -2, 1.8, 2.6, DK, 0) + E(0, 4.6, 1.8, 3, DK, 0))).join('')
    /* Kette mit Schloss quer ueber den Leib */
    + chain([[31, 91], [38.6, 95], [46.6, 98.4]], .96) + chain([[90, 74], [83, 80.6], [75.6, 86.4], [67.6, 91.6]], .96)
    + `<path d="M52.6 96 V91.6 Q53 86.4 57.6 86.4 Q62.2 86.4 62.6 91.6 V96" fill="none" stroke="${OL}" stroke-width="5.4"/><path d="M52.6 97 V91.6 Q53 86.4 57.6 86.4 Q62.2 86.4 62.6 91.6 V97" fill="none" stroke="#b8c2d4" stroke-width="2.3"/>` + form('M48.6 95.6 Q57.6 93.4 66.6 95.6 L66 108.6 Q57.6 112 49.2 108.6Z', IR, f('M60 92 V114 H70 V92Z', '#0c0414', .28), 2.1) + P('M57.6 98.6 a2.4 2.4 0 0 1 1.5 4.2 l.9 4 h-4.8 l.9 -4 a2.4 2.4 0 0 1 1.5 -4.2Z', '#bff6ff', 1.1);
  /* Gesicht: aus der Masse gezogen, schwere Lider, tropfende Augen */
  const mou = form('M44 60 Q46 51 55.6 51 Q65 51 67 60 Q69.6 72 65 80 Q60 86.4 53 84 Q43 80 44 60Z', `url(#${u}m)`, `<circle cx="55.6" cy="77" r="12" fill="url(#${u}g)" opacity=".7"/>`, 2.2) + ['M49 53.4 Q51.6 66 48.4 80', 'M61.6 53 Q59 64 63 80.6'].map(q => line(q, OL, 4) + line(q, '#a8e0f8', 1.9)).join('');
  const drop = (x, y, l) => P(`M${x - 2} ${y} Q${x - 1.6} ${y + l * .5} ${x - 2.4} ${y + l} A2.7 2.7 0 1 0 ${x + 2.4} ${y + l} Q${x + 1.6} ${y + l * .5} ${x + 2} ${y}Z`, '#e6fbff', 1.3);
  const sock = 'M31 37 Q32 30 40 31.6 Q48.4 34 50 41 Q50 49 42.6 50 Q34 50 32 44 Q30.6 41 31 37Z', sockR = 'M81 36 Q80 29 72 31 Q63 34 61.6 41 Q61.6 49 69 50 Q77.6 49.6 80 43.6 Q81.4 40 81 36Z';
  const face = drop(38, 47, 14) + drop(75.4, 47, 11) + P(sock, '#0c2038', 2) + P(sockR, '#0c2038', 2) + soul(41, 42, 4, '#dffbff') + soul(70.6, 41.6, 4, '#dffbff')
    + form('M27.6 37 Q33 25.4 46 25 Q52.6 26 51.6 38 Q44 32.6 38 34 Q32 35 27.6 37Z', '#9fdcf6', '', 1.9) + form('M84.6 36 Q79 24.4 66 24.6 Q59.4 25.6 60.4 38 Q68 32 74 33 Q80 34 84.6 36Z', '#7cc2e6', '', 1.9)
    + P('M54 38 Q55.8 36.8 57.6 38 Q58 43.6 61 47 Q58 49.6 55.8 49 Q53.4 49.6 50.8 47 Q53.6 43.6 54 38Z', '#8fd2f0', 1.5) + line('M46 21 Q55 17.6 65 21 M49 16.6 Q56 14.4 63 16.6', DK, 1.6, .45);
  /* vorderer Arm: streckt sich flehend aus, abgerissene Kette */
  const arm = open('M40 72 Q32 63 22 66 Q12 71 10 80 Q16 85 23 82 Q29 82 33 88 L40 92Z', 'M35.6 68.6 Q29 63.6 22 66 Q12 71 10 80 Q16 85 23 82 Q29 82 33 88', AR, sd('M33 80 Q24 76 12 82 V94 H33Z', .14) + f('M20 71 Q26 66 34 70 Q26 70 22 76Z', '#ffffff', .3), 2.3)
    + ['M12 74 Q4 70 -3 72', 'M10 77.6 Q2 77.6 -4 82', 'M12 81 Q6 85 4 92', 'M17 83 Q16 89 18 94'].map(q => limb(q, 3.2, '#aee2f8')).join('') + cuff(23, 71.6, -64) + chain([[27, 83], [27.6, 90], [26, 96.6]], .84) + P('M22.6 100 Q24 98 28 99 L27 103Z', '#97a2b8', 1.4);
  return {svg:fig(d, shadow(66, 28, .3), grp('ewb', back, [84, 66]), G(body), grp('edp', part('mou', mou, [-4, 6]) + face, [56, 44]), grp('ewf', arm, [36, 78])), pf:[36, 78], pb:[84, 66], h:[58, 6]}; });

/* ===== Banshee (Mage): schreiende Frauengestalt. Haar wie Flammen im Sturm, zerrissenes Brautkleid, Krallenhaende ===== */
reg('banshee', 0, 1, u => { const HA = `url(#${u}h)`, HB = `url(#${u}k)`, GW = `url(#${u}g)`, SK = `url(#${u}s)`, DK = '#3a3f78';
  const d = lg(u + 'h', '#d6fff4', '#3fb6a8') + lg(u + 'k', '#8fe6d6', '#1f7a80') + lgo(u + 'g', [[0, '#ffffff'], [.5, '#d5d3fb'], [.85, '#8f8bd6'], [1, '#6a66b8', .92]]) + lg(u + 's', '#f3fffb', '#b9d8dc') + lg(u + 'v', '#b9b4ee', '#5a56a4') + lg(u + 'c', '#7a72c8', '#3f3a86');
  /* Haar: hintere Maehne, Straehnen steil nach oben und hinten gerissen */
  const hair = form('M42 40 Q34 22 44 4 Q46 14 52 14 Q50 0 62 -11 Q61 2 68 6 Q74 -8 90 -10 Q82 2 84 11 Q96 0 112 4 Q100 12 98 22 Q110 18 121 26 Q108 30 103 39 Q113 40 120 50 Q106 48 100 53 Q106 60 107 70 Q94 60 86 62 Q82 74 70 72 L48 60Z', HB, f('M48 44 Q42 24 47 12 Q50 22 56 20 Q56 6 61 -2 Q62 10 72 13 Q78 0 86 -5 Q78 8 82 18 Q94 8 106 7 Q94 16 92 27 Q104 23 114 27 Q100 32 96 42 Q106 43 113 48 Q98 46 90 54 Q78 62 60 60Z', '#7fe0cf', .55) + line('M58 24 Q62 12 60 2 M70 26 Q74 10 84 0 M78 32 Q90 18 104 9 M82 42 Q96 32 112 28 M80 50 Q96 44 110 47', '#125a62', 1.7, .55), 2.5);
  const claw = q => q.map(([a, c]) => limb(a, 2.4, '#e6f8f6') + P(c, '#2c2f5e', 1)).join('');
  const back = open('M74 66 Q88 72 96 62 Q101 54 103 46 L110 49 Q108 62 100 72 Q90 82 76 78Z', 'M76 67 Q88 72 96 62 Q101 54 103 46 M110 49 Q108 62 100 72 Q90 82 78 78', SK, sd('M78 80 Q100 76 108 48 V84Z', .2), 2.1) + form('M96 54 Q104 53 110 58 L112 74 L105 70 L102 80 L97 71 L90 76Z', `url(#${u}v)`, '', 1.9)
    + claw([['M103 45 Q98 40 97 33', 'M95.6 34 L96 27 L98.6 33.6Z'], ['M106 44 Q105 37 107 30', 'M105.6 31 L108 24 L108.8 31Z'], ['M109 45 Q112 39 116 35', 'M114.6 34.6 L119.6 30 L117.6 37Z'], ['M110 49 Q115 48 119 48', 'M118 46.4 L124 47 L118.6 49.8Z']]) + C(106.6, 47.4, 4.4, '#e6f8f6', 1.7) + f('M104 47 h5 v4 h-5Z', '#e6f8f6');
  /* Kleid: Mieder, schmale Taille, Saum vom Sturm nach hinten gezogen */
  const GO = 'M44 62 Q58 56 74 62 Q77 78 71 92 Q80 104 90 114 Q100 124 112 127 Q104 131 97 129 Q101 137 110 141 Q96 143 88 134 Q86 142 90 148 Q78 145 74 135 Q70 142 63 146 Q62 138 60 133 Q54 141 44 143 Q49 134 48 128 Q41 134 32 133 Q42 118 46 104 L48 92 Q41 78 44 62Z';
  const gown = form(GO, GW, sd('M66 56 Q74 90 74 150 H116 V56Z', .14) + line('M54 98 Q50 116 46 128 M60 98 Q62 118 61 132 M66 98 Q74 118 84 132 M68 96 Q84 112 98 126', DK, 1.8, .42) + f('M48 98 Q46 116 38 130 L46 128 Q54 112 54 98Z', '#ffffff', .4), 2.5)
    + form('M45 64 Q50 70 59 71 Q68 70 73.6 64 Q76 78 70 90 L59.6 97 L49 90 Q42.6 78 45 64Z', `url(#${u}c)`, sd('M64 60 V100 H80 V60Z', .22), 2.1) + line('M54 74 L65 78 M65 74 L54 78 M54.6 81 L64.6 85 M64.6 81 L54.6 85', '#e8e6ff', 1.5) + P('M46 88 Q59.6 99 73 88 L72 94 Q60 103 47.4 94Z', '#ecebff', 1.7) + form('M69 92 Q80 94 88 104 Q80 103 78 106 Q82 114 90 119 Q78 118 72 108 Q68 100 66 96Z', '#ecebff', '', 1.7);
  const mou = P('M52 44 Q52 37.4 60 37.4 Q68 37.4 68 44 Q68.6 56 60 59 Q51.4 56 52 44Z', '#14122c', 2) + f('M55 54 Q60 49 65 54 Q62.6 57.4 60 57.6 Q57.4 57.4 55 54Z', '#8a5a9a') + P('M54 41 Q60 38.4 66 41 L64.6 44.4 L62.6 42 L60 44.6 L57.4 42 L55.4 44.4Z', '#ffffff', .9);
  const head = f('M54 52 H66 V68 H54Z', '#b9d8dc') + line('M54 54 V66 M66 54 V66', OL, 2.2) + f('M53 64 Q60 69 67 64 V68 H53Z', '#b9d8dc') + `<g transform="translate(-2 0) rotate(-6 60 40)">` + form('M41 28 Q40 10 60 8 Q80 10 79 28 Q79 46 71 57 Q65 65 60 65 Q55 65 49 57 Q41 46 41 28Z', SK, sd('M68 6 Q82 34 60 68 H84 V6Z', .16) + f('M44 40 Q49 44 50 54 L46 52Z M76 40 Q71 44 70 54 L74 52Z', '#8fb6c0', .7), 2.3)
    /* tiefe Augen, verlaufene Schminke */
    + f('M43 26 Q50 21 57.4 28 Q57 35 51 35.4 Q50.6 42 49 46 Q48 41 47.6 35 Q43.4 33 43 26Z', '#23264e') + f('M77 26 Q70 21 62.6 28 Q63 35 69 35.4 Q69.4 42 71 46 Q72 41 72.4 35 Q76.6 33 77 26Z', '#23264e') + soul(50.6, 29, 2.9, '#8affea') + soul(69.4, 29, 2.9, '#8affea')
    + P('M42 22.6 Q49 17 58 24.6 L57 27 Q49 21.6 43 25Z', '#3fb6a8', 1.5) + P('M78 22.6 Q71 17 62 24.6 L63 27 Q71 21.6 77 25Z', '#3fb6a8', 1.5) + P('M59 28.6 H61 L63 35 Q60 37 57 35Z', '#d5ecec', 1.2)
    + part('mou', mou) + '</g>'
    /* Haar vorn, Schleierreif */
    + form('M56 6 Q42 8 37 24 Q35 38 38 48 Q33 56 24 58 Q29 50 28 42 Q22 46 16 45 Q26 36 28 24 Q32 6 50 2 Q66 -2 76 9 Q84 20 81 34 Q80 44 86 52 Q76 50 74 40 Q76 20 66 11 Q58 14 51 20 Q47 24 43 27 Q46 12 56 6Z', HA, line('M52 6 Q36 12 32 28 Q32 40 30 50 M66 6 Q80 16 78 36', '#2a8a86', 1.6, .55), 2.3);
  const arm = open('M50 62 Q38 62 30 70 L20 71 L21 78 Q34 80 42 76 L52 78Z', 'M48 62 Q38 62 30 70 L20 71 M21 78 Q34 80 42 76 L49 77.4', SK, sd('M20 80 Q40 78 54 72 V86 H20Z', .2), 2.1) + form('M50 60 Q38 59 33 66 Q29 76 32 86 L37 80 L40 92 L45 82 L51 88 L54 74Z', `url(#${u}v)`, f('M50 60 Q42 62 40 90 L32 86 Q28 66 40 60Z', '#ffffff', .22), 2)
    + claw([['M19 71 Q12 66 6 66', 'M8 64.4 L-1 64 L7.4 68.2Z'], ['M18 74 Q10 72 3 74', 'M5 72.4 L-4 75.6 L4.6 76.4Z'], ['M18 77 Q11 79 7 84', 'M6.6 81.6 L2 89 L9.6 85Z'], ['M21 78 Q19 83 20 88', 'M18.4 86 L20 94 L22 86Z']]) + C(20, 74.4, 4.6, '#e6f8f6', 1.7) + f('M20 71.4 H26 V77.6 H20Z', '#e6f8f6');
  return {svg:fig(d, shadow(64, 28, .3), G(hair), grp('ewb', back, [76, 70]), G(gown), grp('edp', head, [60, 58]), grp('ewf', arm, [50, 68])), pf:[50, 68], pb:[76, 70], h:[62, -4]}; });

/* ===== Phantom Shade (Assassin): geduckter Schattenklingen-Moerder. Totenmaske, peitschende Kapuzenspitze, zwei Sichelklingen, Nachbild (Phase) ===== */
reg('shade', 0, 1, u => { const CL = `url(#${u}c)`, CB = `url(#${u}b)`, BL = `url(#${u}l)`, SC = `url(#${u}s)`, VI = '#a274ff', DK = '#0b0914';
  const d = lgo(u + 'c', [[0, '#5b4f8e'], [.4, '#352e5a'], [.8, '#1c1836'], [1, '#141028', .6]]) + lg(u + 'b', '#3b3362', '#17132c') + lg(u + 'l', '#f3ebff', '#8f62ea') + lg(u + 's', '#b98aff', '#5a2cc0', false) + lg(u + 'm', '#fbf6ff', '#c3b2e4') + glow(u + 'g', VI, .6);
  const BO = 'M22 58 Q20 34 40 22 Q56 13 76 13 Q98 12 115 -2 Q113 14 101 24 Q93 30 90 38 Q98 54 93 72 Q88 88 94 102 Q101 114 116 116 Q106 124 92 121 Q94 132 106 137 Q86 141 73 129 Q66 121 63 112 Q60 126 46 133 Q50 122 48 113 Q38 121 26 120 Q37 108 38 94 Q26 92 18 97 Q24 84 24 74 Q22 66 22 58Z';
  const echo = `<path d="${BO}" fill="${VI}" opacity=".16" transform="translate(15 -3)"/><path d="${BO}" fill="none" stroke="${VI}" stroke-width="1.5" opacity=".4" transform="translate(15 -3)"/><path d="${BO}" fill="${VI}" opacity=".2" transform="translate(8 -1)"/>`;
  const wisp = (x, y, s, r) => at(x, y, r, s, P('M-9 2 Q-8 -6 0 -5 Q6 -4 4 1 Q1 3 0 0 Q-4 0 -3 4 Q0 9 8 6 Q4 12 -3 10 Q-9 8 -9 2Z', '#2c264c', 1.5 / s));
  const fog = [wisp(28, 136, .8, -10), wisp(112, 128, .7, 14), wisp(76, 143, .66, 6)].join('');
  /* Sichelklinge: Griff (0,0), Schneide nach unten */
  const blade = `${P('M-1 -5 Q-12 -9 -22 -4 Q-33 3 -35 17 Q-28 8 -19 6 Q-9 4 0 4.6Z', BL, 2)}${f('M-2 3.4 Q-12 2.6 -20 4.6 Q-29 7 -33 14 Q-29 2 -19 -1 Q-10 -2 -2 -.6Z', '#5a2cc0', .55)}${line('M-6 -3.6 Q-16 -6 -24 -.6', '#ffffff', 1.4, .8)}${P('M-3 -7 L2 -6.4 L3.4 6 L-2 6.6Z', '#4a3a86', 1.6)}`;
  const back = open('M82 58 Q96 60 103 48 L110 53 Q106 70 86 74Z', 'M84 58 Q96 60 103 48 M110 53 Q106 70 88 74', CB, sd('M88 74 Q104 68 110 52 V80Z', .3), 2.2) + at(108, 47, 131, .84, blade) + P('M100 48 Q102 42 108 42 Q114 44 113 50 Q111 55 105 54Z', '#4a4078', 1.8) + line('M103 46 l6 6 M106.6 43.6 l5 5', OL, 1.2, .7);
  const scarf = form('M78 62 Q92 64 100 74 Q110 84 123 80 Q118 90 107 91 Q112 96 119 96 Q108 103 98 96 Q88 88 76 78Z', SC, sd('M78 72 Q98 82 112 100 H70Z', .22) + line('M84 68 Q96 76 104 86', '#3c1a90', 1.6, .6), 2.2);
  const body = form(BO, CL, sd('M84 10 Q96 34 78 60 Q80 100 96 142 H124 V10Z', .24) + f('M26 58 Q24 38 42 27 Q34 40 33 58 Q33 72 29 86Z', '#8d7dcc', .4) + line('M50 88 Q50 104 48 116 M66 86 Q64 104 68 118 M80 78 Q76 100 90 120 M96 16 Q84 22 82 34', DK, 1.8, .6), 2.5)
    + form('M30 68 Q46 80 66 74 Q80 70 86 58 L88 70 Q80 84 62 88 Q44 90 31 82Z', SC, sd('M66 60 Q74 80 50 94 H92 V60Z', .22) + line('M36 76 Q52 84 70 79 M42 82 Q56 86 72 82', '#3c1a90', 1.6, .6), 2.2)
    + `<path d="M27 52 Q28 36 42 31 Q58 27 68 36 Q74 46 69 60 Q62 74 48 74 Q34 72 28 62Z" fill="${DK}"/>` + line('M27 52 Q28 36 42 31 Q58 27 68 36 Q74 46 69 60', '#7a68c0', 1.6, .8);
  /* Totenmaske */
  const eyes = `<circle cx="47" cy="50" r="22" fill="url(#${u}g)" opacity=".7"/>` + form('M30 47 Q32 36 46 34.6 Q61 34 64 46 Q65 58 57 67 Q50 74 46 74 Q41 73 36 66 Q29.6 57 30 47Z', `url(#${u}m)`, sd('M52 32 Q62 50 46 78 H70 V32Z', .17), 2.2)
    + P('M46 53 L48 53 L49.4 60 Q47 62 44.8 60Z', '#a894cc', 1.1) + '<g data-r="eyes">' + P('M31.6 46 Q39 45 45 53.6 Q39 57.6 34.6 53.6Z', '#1a0e30', 1.5) + P('M62.6 45 Q54 44.6 48.6 53.6 Q55 57.6 59.6 53Z', '#1a0e30', 1.5) + `<path d="M34 48.4 Q39 48.4 42.6 53 Q38.6 54.6 35.6 52Z" fill="#c79bff"/><path d="M60.2 47.8 Q55 48 51 53 Q55.4 54.6 58.6 51.6Z" fill="#c79bff"/><circle cx="38" cy="51" r="1" fill="#fff"/><circle cx="55.6" cy="51" r="1" fill="#fff"/></g>` + line('M41 65.6 Q46.6 63 53 65.4', '#4a3668', 1.7) + line('M50 35 L48.4 41 L51.6 45', '#6a5490', 1.4, .9) + f('M36 58 L38 66 L40 58.4Z M55 58.4 L56.4 65.4 L58.6 57.6Z', VI, .85);
  const arm = `<g transform="translate(-3 7)">` + open('M40 72 Q28 68 21 75 L26 85 Q34 84 44 88Z', 'M38 71.4 Q28 68 21 75 M26 85 Q34 84 41 87', CB, sd('M22 86 Q36 82 46 76 V92 H22Z', .3), 2.2) + form('M42 66 Q30 64 27 74 L31 90 L36 84 L41 95 L48 84Z', CL, f('M42 66 Q34 68 34 84 L30 88 Q24 70 34 66Z', '#8d7dcc', .35), 2.2) + at(20, 77.4, -8, .8, blade) + P('M14 76 Q16 70.6 22 71 Q27.6 74 26.6 80.6 Q24 85.6 18 84 Q14 81 14 76Z', '#4a4078', 1.8) + line('M15.6 75.6 l7 2.4 M15.6 79.6 l6.4 1.8', OL, 1.2, .7) + '</g>';
  return {svg:fig(d, shadow(66, 28, .3), G(fog), G(echo), grp('ewb', back, [84, 66]), G(scarf), G(body), grp('edp', eyes, [48, 54]), grp('ewf', arm, [38, 84])), pf:[38, 84], pb:[84, 66], h:[56, 6]}; });

/* ===== Blood Acolyte (Healer): Blutpriesterin. Goldener Dornenkranz mit Tropfen, weisse Stola, Kelch erhoben, Blutkugel ueber der Hand ===== */
reg('bloodacolyte', 0, 0, u => { const RB = `url(#${u}r)`, RD = `url(#${u}d)`, GO = `url(#${u}g)`, IV = `url(#${u}i)`, SK = `url(#${u}s)`, DK = '#3a0610', BL = '#ff3148';
  const d = lg(u + 'r', '#dc3348', '#6c0e20') + lg(u + 'd', '#9c1c30', '#420814') + lg(u + 'g', '#ffe596', '#bd8322') + lg(u + 'i', '#fff8ea', '#d8c3b0') + lg(u + 's', '#ffeadf', '#d8ad9f') + rg(u + 'o', '#ff93a0', '#b80a24', .36, .3, .85) + glow(u + 'p', BL, .65) + lg(u + 'u', '#4c1826', '#1e070e');
  const drop = (x, y, s = 1, r = 0) => at(x, y, r, s, P('M0 -7 Q5.4 -.6 5 2.6 A5 5 0 0 1 -5 2.6 Q-5.4 -.6 0 -7Z', `url(#${u}o)`, 1.4 / s) + f('M-2.8 1.6 Q-2.8 -.8 -.8 -2.8 Q-1.4 1 -1.6 3.4Z', '#ffd6da', .85));
  const foot = (x, c) => form(`M${x + 8} 137 Q${x} 134 ${x - 7} 138 Q${x - 14} 140 ${x - 13} 146 H${x + 9}Z`, c, '', 1.9);
  /* hinterer Arm: offene Hand, darueber die Blutkugel */
  const back = open('M78 62 Q92 62 99 74 L116 82 Q117 97 107 104 Q98 92 86 90 Q78 84 78 62Z', 'M80 62 Q92 62 99 74 L116 82 Q117 97 107 104 Q98 92 86 90', RD, sd('M94 64 Q106 82 98 106 H122 V64Z', .22) + line('M90 72 Q98 82 104 94', DK, 1.7, .5), 2.3) + line('M114.6 83 Q115 95 107 102', '#ffd86a', 2.2)
    + open('M104 88 L103 76 L110 75 L113 86Z', 'M104 88 L103 76 M110 75 L113 86', SK, '', 1.9) + form('M100 74 Q98 69 101 67 Q108 70 115 65.6 Q119 67.6 116 72 Q112 78 106 78.4 Q101.6 78 100 74Z', SK, sd('M108 66 V80 H120 V66Z', .16), 1.8) + line('M103 70 Q102 65 103.4 61.6', OL, 4.4) + line('M103 70 Q102 65 103.4 61.6', '#f6d6c8', 2.2) + line('M114 68.6 Q117.4 65 117.6 61', OL, 4.4) + line('M114 68.6 Q117.4 65 117.6 61', '#e8c0b2', 2.2)
    + `<g data-r="orb"><circle cx="110" cy="51" r="18" fill="url(#${u}p)"/>${C(110, 52, 8, `url(#${u}o)`, 1.9)}${f('M104.6 51 Q105 47 108.6 46.4 Q106.6 49 106.8 52Z', '#ffd6da', .85)}${drop(99.6, 45, .5, -40)}${drop(119.6, 42, .5, 36)}${drop(110, 37.6, .56)}</g>`;
  const RO = 'M42 62 Q60 54 78 62 Q85 80 86 98 Q90 122 100 138 Q80 145 60 144 Q40 145 20 138 Q31 120 34 98 Q35 80 42 62Z';
  const body = form(RO, RB, sd('M74 54 Q82 100 70 148 H104 V54Z', .23) + f('M40 74 Q40 108 28 142 H18 V74Z', '#ff6a72', .28) + line('M44 100 Q41 122 34 139 M78 100 Q82 122 88 139 M39 90 Q36 112 27 134', DK, 1.8, .5), 2.5)
    + form('M52 100 L46 144 Q60 146 75 144 L69 100Z', `url(#${u}u)`, '', 1.7)
    /* Stola */
    + form('M46 60 Q52 78 53 96 L49 134 L55.6 130 L61 135 L61.4 84Z', IV, line('M50 126 L60.6 127', '#d29a3a', 2.2) + line('M48.6 62 Q54.6 78 55.4 96 L52 126', '#d29a3a', 1.3, .8), 2) + form('M75 60 Q69 78 68 96 L72.4 134 L66 130 L61 135 L60.6 84Z', IV, sd('M68 58 L64 138 H80 V58Z', .12) + line('M61.6 127 L71.6 126', '#d29a3a', 2.2) + line('M72.4 62 Q66.6 78 66 96 L69.4 126', '#d29a3a', 1.3, .8), 2)
    + drop(56, 112, .7) + drop(66, 112, .7)
    /* Dornengurt mit Phiolen */
    + form('M35.6 93 Q60 102 85.4 93 L86.6 101 Q60 110 34 101Z', GO, sd('M66 90 V112 H92 V90Z', .22) + line('M42 95.6 l2 7 M50 97.4 l1 7 M72 97.4 l-1 7 M79 95.6 l-2 7', '#7a4e12', 1.5, .8), 2) + [[80, 101, 8], [88, 98, -6]].map(([x, y, r]) => at(x, y, r, 1, line('M0 0 V4', '#7a4e12', 1.6) + form('M-3 3 H3 V7 Q5.4 9 5.2 13 Q4.6 18 0 18 Q-4.6 18 -5.2 13 Q-5.4 9 -3 7Z', '#f2d6d8', f('M-6 10 Q0 8.4 6 10 V20 H-6Z', '#d8142e'), 1.6) + P('M-2.6 1 H2.6 V4 H-2.6Z', '#8a5a32', 1.2))).join('') + drop(60.6, 101.4, .82)
    + line('M22 136.6 Q40 141.6 60 141 Q80 141.6 98 136.6', '#ffd86a', 2.2);
  /* Kranz aus Dornen, dahinter schwacher Schein */
  const thorn = [...Array(12)].map((_, i) => { const a = i * 30 - 90, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return i > 3 && i < 9 ? '' : at(60 + c * 31, 33 + s * 31, a + 90, 1, P('M-3.8 1.6 Q-1.4 -5 1 -11.6 Q1.8 -4 3.8 1.6Z', GO, 1.6)); }).join('');
  const halo = `<circle cx="60" cy="33" r="42" fill="url(#${u}p)" opacity=".38"/>` + thorn + `<circle cx="60" cy="33" r="31" fill="none" stroke="${OL}" stroke-width="7.6"/><circle cx="60" cy="33" r="31" fill="none" stroke="#e9b848" stroke-width="3.6"/><path d="M33 20 A30 30 0 0 1 52 5" fill="none" stroke="#fff0b8" stroke-width="1.4" stroke-linecap="round"/>` + drop(31, 47, .72) + drop(89, 47, .72);
  const head = halo + form('M34 66 Q32 40 38 24 Q46 4 63 4 Q80 7 84 26 Q88 44 86 66 Q74 77 60 76 Q45 77 34 66Z', RB, sd('M70 0 Q86 34 66 80 H92 V0Z', .22) + f('M38 60 Q36 36 46 18 Q42 36 43 58Z', '#ff7a80', .4), 2.5)
    + form('M42 50 Q40 20 59 17 Q79 19 78 48 Q78 66 60 71 Q43 67 42 50Z', '#2a0810', '', 1.8)
    + form('M45 40 Q46 25 60 24.6 Q74 25 74.6 40 Q75 53 68 61 Q62 67 58.6 67 Q54 66.6 49.6 60 Q45 52 45 40Z', SK, sd('M66 22 Q74 44 58 70 H80 V22Z', .14) + f('M44 24 H76 V32 Q60 25 44 33Z', '#5a1222', .35), 2)
    + form('M44 38 Q42 26 58 20 Q54 28 49 35 Q48 48 45.6 54 Q43 46 44 38Z', '#4a1420', '', 1.5) + form('M75.6 38 Q77 26 60 20 Q66 27 71 35 Q71.6 48 74 54 Q76.4 46 75.6 38Z', '#37101a', '', 1.5)
    /* Blutstreifen ueber den Augen, goldene Augen */
    + f('M46 38.6 Q60 35 74 38.6 L73.4 47 Q60 43.6 47 47Z', '#c4142c', .85) + eye(52.4, 42.6, 5, 3.8, '#ffb61e', 1, {bc:'#3a0c16', white:'#fff6dc'}) + eye(66.6, 42.6, 5, 3.8, '#ffb61e', -1, {bc:'#3a0c16', white:'#fff6dc'})
    + line('M51.6 47.6 V53', '#c4142c', 1.9) + line('M67.4 47.6 V55', '#c4142c', 1.9) + C(51.6, 53.6, 1.4, '#c4142c', 0) + C(67.4, 55.6, 1.4, '#c4142c', 0)
    + line('M59 43.6 L57.4 51.2 Q59.4 53 61.8 51.6', '#9a5a50', 1.6) + P('M54.6 58 Q57.4 55.8 59.4 57 Q61.6 55.8 64.2 58 Q59.6 62 54.6 58Z', '#a8142a', 1.2)
    /* Halstuch der Kutte */
    + form('M36 64 Q46 74 60 74 Q74 74 84.6 64 L88 72 Q74 86 60 86 Q45 86 32.4 72Z', RB, sd('M68 62 V90 H94 V62Z', .2) + line('M40 72 Q60 84 82 71', DK, 1.6, .5), 2.2) + P('M60 73.6 L66.4 80 L60 87 L53.6 80Z', GO, 1.6) + drop(60, 80.4, .58);
  /* Kelch: Griff bei (18,82) */
  const cup = `<circle cx="16" cy="56" r="21" fill="url(#${u}p)" opacity=".75"/>` + form('M1 48 Q1 67 11 71 L13 78 L9 90 Q17 93.6 25 90 L20 78 L22 71 Q32 67 32 48Z', GO, sd('M20 44 Q24 70 16 94 H36 V44Z', .24) + line('M4 60 Q16 66 29 60', '#7a4e12', 1.5, .8) + f('M4.6 52 Q5.4 62 11 67 Q7.6 60 7.6 52Z', '#fff4c8', .7), 2.2) + E(16.5, 48, 15.6, 4.6, `url(#${u}o)`, 2.1) + f('M6 47.4 Q11 44.8 17 45.2 Q11 47.4 8.6 49.2Z', '#ffc4ca', .85) + P('M26 50.6 Q28.4 54 27.6 60 Q27 64.4 25 64.4 Q23.2 64 23.6 59 Q23.6 54 21.6 51.8Z', '#e01c34', 1.4) + C(10, 61.6, 2.3, '#ff4a5c', 1.1) + C(17, 63.4, 2.3, '#ff4a5c', 1.1) + drop(12, 35, .6) + drop(21, 29, .5);
  const arm = form('M42 64 Q53 70 51 84 Q48 99 38 107 L27 113 Q27 104 20 98 Q21 88 27 80 Q34 68 42 64Z', RB, sd('M50 62 Q54 88 28 116 H58 V62Z', .18) + line('M41 76 Q34 86 30 98', DK, 1.7, .5), 2.3) + P('M21 97 Q27.4 97 29.4 104 Q29.8 109 27.6 112.4 Q21 107 21 97Z', DK, 1.6) + line('M21.4 98.6 Q22.6 106 27.4 110.8', '#ffd86a', 2.1) + open('M28 107 L23 96 L14 86 L20 81 L30 92Z', 'M27 105 L22 96 L14 86 M20 81 L28 92 L29.6 98', SK, '', 1.9);
  const fing = [78, 81.8, 85.4].map((y, i) => P(`M22 ${y - 2} Q15 ${y - 2.8} 11.6 ${y - 1.2} Q10 ${y + .6} 12 ${y + 1.8} Q17 ${y + 2.4} 22 ${y + 1.9}Z`, i ? '#f0cbbd' : '#ffe2d6', 1.3)).join('') + P('M20 78 Q24.6 75.6 26.6 79 L26.4 88 Q22.6 90 20.6 87Z', '#f0cbbd', 1.5);
  return {svg:fig(d, shadow(60, 44), `<g>${foot(50, '#4a1622')}</g>`, `<g>${foot(80, '#33101a')}</g>`, grp('ewb', back, [82, 66]), G(body), grp('edp', head, [60, 72]), grp('ewf', arm + `<g class="eww">${part('st', cup, [2.8, -9])}</g>` + fing, [44, 68])), pf:[44, 68], pb:[82, 66], h:[60, -8]}; });

/* ===== Vampire Lord (Elite): 170x216, Boden y=208. st.fill 0-3 (Blutkelch), st.spill (Kelch kippt). Teile: Umhang, Beine, Rumpf, back, head, arm (darin cu = Hand mit Kelch) ===== */
if(typeof EBA !== 'undefined') EBA_ART.vampirelord = (st = {}) => { const u = uid(), {pv, svg} = EBA, F = st.fill == null ? 1 : st.fill, sp = st.spill;
  const an = st.anim !== 0 && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches), spl = (v, s) => `values="${v}" dur="${s}s" repeatCount="indefinite" calcMode="spline" keySplines="${v.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
  const CO = `url(#${u}c)`, LI = `url(#${u}l)`, CT = `url(#${u}t)`, VE = `url(#${u}v)`, GO = `url(#${u}g)`, SK = `url(#${u}s)`, BO = `url(#${u}b)`, DK = '#14060c', GL = '#ffd86a';
  const d = defs(lg(u + 'c', '#4a2f56', '#150b1c') + lg(u + 'l', '#ff3a50', '#6a0818') + lg(u + 'k', '#5c0e22', '#26050f') + lg(u + 'w', '#6e1228', '#2c0612') + lg(u + 't', '#51405f', '#1e1526') + lg(u + 'v', '#b51a30', '#5c0a1a') + lg(u + 'g', '#ffe89c', '#b87a1e') + lg(u + 's', '#f8f1fa', '#bfb0cc') + lg(u + 'b', '#3b2f45', '#120c17') + lg(u + 'h', '#3e3350', '#110b18') + rg(u + 'o', '#ff8a96', '#b8081f', .36, .3, .85) + glow(u + 'p', '#ff2a42', .75) + lg(u + 'q', '#ff4058', '#8a0618') + lg(u + 'j', '#fdf6ff', '#c9bcd4'));
  const mX = v => 172 - v, pts = (s, m) => m > 0 ? s : s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${n(172 - +x)} ${y}`);
  /* Umhang: Fluegelspitzen ueber den Schultern, Rippen, Blutfutter */
  const half = m => { const q = s => pts(s, m), out = q('M84 70 Q60 62 46 52 Q30 40 22 16 Q14 34 10 58 Q2 80 -4 112 Q4 106 11 108 Q4 132 4 158 Q12 149 20 150 Q18 174 24 196 Q34 184 42 184 Q46 196 54 206 L86 206Z');
    const inn = q('M84 76 Q58 72 42 58 Q30 48 25 34 Q19 50 17 68 Q10 86 6 102 Q14 98 20 102 Q13 126 13 146 Q22 139 29 143 Q27 164 31 182 Q40 173 47 176 Q50 190 57 200 L86 200Z');
    return form(out, CO, q('M22 16 Q14 34 10 58') ? line(q('M22 18 Q32 46 50 58'), '#8a6a9a', 1.6, .5) : '', 2.8) + form(inn, m > 0 ? `url(#${u}w)` : `url(#${u}k)`, ['M25 36 Q38 70 74 82 Q30 84 8 100', 'M74 82 Q40 104 15 144', 'M76 88 Q50 124 32 180'].map(s => line(q(s), '#1c0208', 3, .6)).join('') + line(q('M60 96 Q56 150 62 200'), '#1c0208', 2.4, .5) + f(q('M20 60 Q34 78 58 84 Q30 88 14 96Z'), '#c0304a', m > 0 ? .3 : .2), 1.9)
      + P(q('M18 20 Q16 6 26 -2 Q25 8 31 16 Q27 24 18 20Z'), GO, 1.9); };
  const cape = `<g>${an ? `<animateTransform attributeName="transform" type="skewX" ${spl('0;1.1;0;-1;0', 4.6)}/>` : ''}${half(1)}${half(-1)}</g>`;
  const leg = m => { const q = s => pts(s, m), c = m > 0 ? BO : '#17101d'; return form(q('M64 158 Q60 178 63 196 L83 196 Q84 178 85 158Z'), CT, sd(q('M78 150 V200 H90 V150Z'), .24), 2.3) + form(q('M61 176 Q72 183 84.4 176 L84 200 Q85 205 84 208 H48 Q48 200 60 197Z'), c, line(q('M64 184 Q72 188 82 184'), '#6a5878', 1.5, .6), 2.4) + line(q('M61.6 178 Q72 185 84 178'), GL, 2); };
  /* Rock: schwere Schoesse, Weste mit Goldknoepfen, Schaerpe */
  const body = form('M58 86 Q86 74 114 86 Q120 108 114 134 L126 184 Q116 190 104 186 L98 162 L86 152 L74 162 L68 186 Q56 190 46 184 L58 134 Q52 108 58 86Z', CT, sd('M106 76 Q114 120 100 192 H132 V76Z', .28) + f('M60 92 Q58 118 64 132 L54 178 L48 182 L58 134 Q52 108 58 86Z', '#8a7398', .35), 2.8)
    + line('M49 181 Q58 185.6 66.6 182.6 L72.4 160 M123 181 Q114 185.6 105.4 182.6 L99.6 160', GL, 2) + [[62, 160, 0], [59.6, 169, 0], [110, 160, 0], [112.4, 169, 0]].map(([x, y, r]) => at(x, y, r, 1, C(0, 0, 2.1, GO, 1.2))).join('')
    + form('M70 84 Q86 80 102 84 L101 136 L86 154 L71 136Z', VE, sd('M86 78 V158 H108 V78Z', .2) + line('M76 96 Q80 102 76 108 Q80 114 76 120 M96 96 Q92 102 96 108 Q92 114 96 120', GL, 1.5, .8), 2.2) + [110, 120, 130].map(y => C(86, y, 2.3, GO, 1.3)).join('')
    + form('M58 86 L73 82 L80 118 L70 130 Q66 104 58 98Z', CT, line('M71 84 L77.6 117 L70.6 126', GL, 1.7), 2) + form('M114 86 L99 82 L92 118 L102 130 Q106 104 114 98Z', '#2a1f33', line('M101 84 L94.4 117 L101.4 126', GL, 1.7), 2)
    + form('M63 132 Q86 142 109 132 L111 142 Q86 153 61 142Z', LI, sd('M92 128 V156 H116 V128Z', .24) + line('M66 138 Q86 147 106 138', '#5a0614', 1.5, .6), 2.2) + form('M77.4 136.6 H94.6 L92.6 150 L86 154.6 L79.4 150Z', GO, sd('M87 134 V158 H98 V134Z', .2), 2) + P('M86 139 L90 144.6 L86 150 L82 144.6Z', LI, 1.3)
    /* Halstuch mit Rubin, dessen Glut mit dem Kelch waechst */
    + form('M76 80 Q86 76 96 80 L99 96 L93 94 L92 106 L86 101 L80 106 L79 94 L73 96Z', `url(#${u}j)`, line('M82 84 L80 98 M90 84 L92 98 M86 84 V98', '#8f80a0', 1.4, .7), 2) + `<circle cx="86" cy="86" r="${[0, 11, 15, 20][F]}" fill="url(#${u}p)"/>` + P('M86 78.4 L92.6 86 L86 94 L79.4 86Z', GO, 1.7) + P('M86 81.4 L90 86 L86 91 L82 86Z', F ? `url(#${u}o)` : '#5a1622', 1.1);
  const pad = m => { const q = s => pts(s, m); return form(q('M44 98 Q42 82 56 76 Q68 73 76 82 Q72 92 62 94 Q54 96 50 104Z'), GO, sd(q('M60 70 Q66 88 46 108 H80 V70Z'), m > 0 ? .16 : .3) + line(q('M49 96 Q52 85 71 82'), '#7a4a10', 1.7, .8), 2.2) + P(q('M44.6 97 Q41 104 43 110 Q48 106 50.4 103Z'), GO, 1.6); };
  /* hinterer Arm: Klaue mit langen Naegeln */
  const nail = (a, b) => limb(a, 3.8, '#dcd0e4') + P(b, '#c0142c', 1.3);
  const back = open('M100 90 Q116 84 126 96 Q134 110 127 124 L114 127 Q117 112 106 106Z', 'M104 88.6 Q117 85 126 96 Q134 110 127 124 L114 127 Q117 114 109 108', `url(#${u}b)`, sd('M122 88 Q128 108 116 130 H138 V88Z', .3), 2.5) + form('M110 118 Q120 114 130 117 L129 127 Q119 130 110 128Z', `url(#${u}j)`, line('M115 118 V128 M120.6 117 V128 M126 117.6 V127', '#8f80a0', 1.3, .7), 2)
    + form('M111 127 Q119 124 126 127 Q128 134 124 139 Q117 142 112 138 Q109 132 111 127Z', SK, sd('M120 124 V142 H130 V124Z', .14), 2) + nail('M112.6 136 Q109 142 110 147', 'M108 146 L109.6 156 L112.6 146.4Z') + nail('M116.6 138.6 Q115 145 116 150', 'M113.8 149.6 L116.6 160 L118.6 149Z') + nail('M121 138.4 Q121.4 145 122.4 149', 'M120 149 L123.6 158.6 L124.8 148Z') + nail('M124.6 135.6 Q128 140 128 144', 'M126 144 L129.6 152.6 L130.4 142.8Z') + pad(-1);
  /* Kragen und Kopf */
  const col = form('M58 86 Q44 56 48 20 Q60 40 72 60 Q86 70 100 60 Q112 40 124 20 Q128 56 114 86 Q100 78 86 84 Q72 78 58 86Z', CO, '', 2.7) + form('M63 80 Q51 56 52.6 33 Q62 50 72 64 Q86 74 100 64 Q110 50 119.4 33 Q121 56 109 80 Q98 74 86 80 Q74 74 63 80Z', LI, sd('M92 20 V90 H126 V20Z', .24) + line('M66 78 Q56 60 56 44 M106 78 Q116 60 116 44', '#5a0614', 2, .6), 1.9) + line('M50 26 Q48 56 60 82 M122 26 Q124 56 112 82', GL, 1.9);
  const ear = m => { const q = s => pts(s, m); return form(q('M67 58 Q58 50 50 34 Q62 38 69 46Z'), m > 0 ? SK : '#c8b9d4', f(q('M66 54 Q60 48 56 41 Q63 44 68 49Z'), '#b58a9c', .8), 2); };
  const head = ear(1) + ear(-1) + form('M65 44 Q66 22 86 21 Q106 22 107 44 Q107 58 100 68 Q92 79 86 80 Q79 79 72 68 Q65 58 65 44Z', SK, sd('M96 18 Q106 48 84 84 H112 V18Z', .15) + f('M66 50 Q72 58 75 69 L70 66Z M106 50 Q100 58 97 69 L102 66Z', '#9a86ae', .7), 2.5)
    + f('M66 44 Q74 41 82 47 Q80 54 73 53 Q68 51 66 44Z M106 44 Q98 41 90 47 Q92 54 99 53 Q104 51 106 44Z', '#7a4a72', .55)
    + eye(75.6, 48.6, 6.2, 4.6, '#f01c38', 1, {bc:'#1a1020', bw:1.6, white:'#fff2ee'}) + eye(96, 48.6, 6.2, 4.6, '#f01c38', -1, {bc:'#1a1020', bw:1.6, white:'#fff2ee'}) + `<g>${an ? `<animate attributeName="opacity" ${spl('.3;.8;.3', 2.6)}/>` : ''}<circle cx="74.6" cy="49" r="7" fill="url(#${u}p)" opacity=".5"/><circle cx="94.4" cy="49" r="7" fill="url(#${u}p)" opacity=".5"/></g>`
    + form('M84.4 47 Q86 45.8 87.6 47 Q88.4 55 91 59 Q88 62.4 84.4 61.6 Q81.4 61 81.4 58.4 Q83.8 54 84.4 47Z', '#ece2f0', f('M86.6 46 Q88 56 86 62 H93 V46Z', '#9a86ae', .5), 1.5)
    + form('M74.6 66 Q80 63.4 85.4 65 Q91 63.2 97.4 65.4 Q95 72.6 86.4 73 Q77.6 73 74.6 66Z', '#4a0614', '', 1.8) + P('M77.4 65.6 L79.6 72.6 L82.2 65.4Z', '#fff', 1.1) + P('M89.6 65.2 L92 72.6 L94.4 65.4Z', '#fff', 1.1) + P('M82 77 Q86 74.6 90 77 L87.6 85 L86 88 L84.4 85Z', `url(#${u}h)`, 1.5)
    /* Haar: Witwenspitze, glatt nach hinten, silberne Schlaefen */
    + form('M63 48 Q58 14 86 10 Q114 14 109 48 Q105 37 98 32 Q91 31 86 42 Q81 31 74 32 Q67 37 63 48Z', `url(#${u}h)`, line('M72 30 Q74 19 84 13 M80 32 Q82 20 88 13 M92 32 Q92 20 90 13 M101 31 Q100 20 94 14', '#76688c', 1.6, .55) + f('M63 48 Q60 34 65 25 Q66 32 69 36Z M109 48 Q112 34 107 25 Q106 32 103 36Z', '#cfc6dc'), 2.4);
  /* Kelch (Gimmick): grosse helle Glasschale mit Goldrand, Fuellstand leer / Drittel / zwei Drittel / laeuft ueber, helle Oberkante; beim Verschuetten bleibt der Blutspiegel waagerecht; um 1,1 vergroessert um die Hand */
  const lv = [0, 101, 89, 78][F], bowl = 'M15 74 Q12 102 31 113 Q40 117 49 113 Q68 102 65 74Z', wx = y => { const t = Math.max(0, (y - 74) / 41); return 25.5 * Math.sqrt(Math.max(.12, 1 - t * t * .86)); };
  const gob = `<g data-r="gob"${sp ? ' transform="rotate(-28 42 122)"' : ''}><g transform="translate(40 126) scale(1.1) translate(-40 -126)">` + `<path d="M14.4 80 Q14 103 31 113 Q40 117 49 113 Q66 103 65.6 80" fill="none" stroke="#e6d8f4" stroke-width="6.4"/>`
    + form(bowl, F ? '#cfc6e6' : '#d8d0ec', (sp ? `<g transform="rotate(28 40 87)">${f('M-20 87 H110 V170 H-20Z', `url(#${u}q)`)}<ellipse cx="38" cy="87" rx="31" ry="3.4" fill="#ffb0b4" stroke="${DK}" stroke-width="1.3"/></g>` : F ? f(`M8 ${lv} H72 V124 H8Z`, `url(#${u}q)`) : f('M27 107 Q40 113 53 107 V124 H27Z', '#9a5a78', .8)) + sd('M52 70 Q60 100 42 120 H72 V70Z', .13) + f('M19.6 80 Q19 98 27 106 Q25.6 94 26 80Z', '#ffffff', .55), 2.4)
    + (F && !sp ? `<ellipse cx="40" cy="${lv}" rx="${n(wx(lv) - 1.4)}" ry="3.6" fill="#ffb0b4" stroke="${DK}" stroke-width="1.3">${an ? `<animate attributeName="ry" ${spl('3.6;2.6;4.1;3.6', 2.6)}/>` : ''}</ellipse>` : '')
    + form('M12 70 Q40 77 68 70 L67 77 Q40 84 13 77Z', GO, sd('M48 66 V88 H72 V66Z', .2), 2.1) + [20, 40, 60].map((x, i) => C(x, [75, 77.6, 75][i], 2.4, `url(#${u}o)`, 1.2)).join('')
    + form('M28 109 Q40 118 52 109 Q48 119 44.6 121 L45 134 Q54 136 57 141 Q40 146 23 141 Q26 136 35 134 L35.4 121 Q32 119 28 109Z', GO, sd('M41 108 V150 H60 V108Z', .24), 2.2)
    /* voll: Blut quillt ueber den Rand */
    + (F > 2 ? P('M15 72 Q14 62 24 65 Q30 58 38 64 Q46 57 53 64 Q64 61 65.6 72 Q40 78.6 15 72Z', '#ff3a52', 1.9) + line('M22 68 Q30 63 37 67', '#ffc0c4', 1.8, .8) + P('M57 73 Q64 74 63.6 84 Q63.6 93 60.4 93 Q57.4 93 57.6 85 Q57.4 79 53 76Z', '#ff3a52', 1.6) + P('M14 73 Q13 82 15 88 Q17.4 90 18.6 86 Q18.4 79 21 75Z', '#ff3a52', 1.6) + [[29, 53, 3], [47, 47, 2.4]].map(([x, y, r]) => C(x, y, r, `url(#${u}o)`, 1.2)).join('') : '') + '</g></g>';
  const spill = sp ? form('M-3 99 Q4 92 13 95 Q8 108 9 124 Q10 142 5 158 Q0 165 -3 157 Q-5 140 -4 126 Q-6 110 -3 99Z', `url(#${u}q)`, line('M3 99 Q0 112 1 130', '#ff9aa4', 1.8, .7), 2.1) + [[2, 172, 3.2], [8, 182, 2.4], [-3, 188, 2.4], [4, 199, 2.8]].map(([x, y, r]) => C(x, y, r, `url(#${u}o)`, 1.4)).join('') + P('M-14 217 Q-10 212 3 212.6 Q18 211 24 216.4 Q18 221.4 3 220.6 Q-10 221.6 -14 217Z', '#b80a22', 1.7) : '';
  const hand = form('M47 114 Q55 113 57 120 Q58 129 53 134 Q46 136 43 132Z', SK, '', 1.9) + [117, 122, 127, 131.6].map((y, i) => P(`M49 ${y - 2.6} Q38 ${y - 3.6} 33 ${y - 1.6} Q30.4 ${y + .6} 33 ${y + 2} Q41 ${y + 2.8} 49 ${y + 2.4}Z`, i > 2 ? '#d0c2dc' : '#f3eaf6', 1.6) + f(`M35.4 ${y - 2} Q32 ${y - 1.4} 32 ${y + .4} Q32.4 ${y + 1.4} 35.4 ${y + 1.4}Z`, '#c0142c')).join('');
  const arm = open('M74 90 Q57 84 48 98 Q42 107 38 111 L38 128 Q54 131 63 121 Q67 113 74 108Z', 'M70 88 Q57 85 48 98 Q42 107 38 111 L38 128 Q54 131 63 121 Q67 113 71 110', CO, sd('M72 92 Q62 104 58 116 Q54 122 45 123 V134 H80 V92Z', .24) + f('M55 96 Q50 106 52 116 Q56 104 62 94Z', '#a68ab2', .35), 2.5) + pad(1) + part('cu', `<g transform="translate(-13 -2)">${gob}<g transform="translate(-11 -5)">${spill}</g>${hand}</g>`, [-13, -2]) + form('M29 105 Q34 103 39 106 L39.6 126 Q34 129.6 28.4 126.6Z', `url(#${u}j)`, line('M30 111 H38.6 M29.6 116 H39 M29.6 121 H39', '#8f80a0', 1.3, .7), 2);
  return svg(170, 216, d + EBA.shadow(86, 208, 62, 6.4) + cape + G(leg(1)) + G(leg(-1)) + G(body) + pv('back', 112, 92, back) + pv('head', 86, 80, col + head) + pv('arm', 60, 92, arm)); };
})();
/* Schon angelegte Grundbilder (SVG[...]) neu setzen. */
if(typeof lazySvg === 'function' && typeof SVG !== 'undefined') try {
  for(const k of KEYS_1223B){ if(EBA_ART[k] && EBA_KEYS[k]) lazySvg(EBA_KEYS[k], () => EBA_ART[k]()); else { const e = (typeof BIOME_ENEMIES !== 'undefined' && BIOME_ENEMIES[k]) || (typeof MINIONS !== 'undefined' && MINIONS[k]); if(e && e.art && ('b_' + k) in SVG) lazySvg('b_' + k, () => enemyArt(e.art)); } }
} catch(x){}
/* ===== Gelenke fuer die Angriffe (ersetzt nur die Zerlegung dieser zwoelf Figuren; Zuege und Zeiten bleiben die aus enemy_atk) =====
   Teile unter sub (data-r) rechnen in den frueheren Koordinaten: der Zeichner verschiebt sie mit part(...), o ist der Drehpunkt in diesen alten Koordinaten. */
if(typeof window !== 'undefined'){ const _r23b = () => { const A = window.ENATK, X = window.ENFX || (typeof ENFX !== 'undefined' ? ENFX : null); if(!A) return;
  const {RIG, CLIP} = A, q = s => v => [v.querySelector(`[data-r=${s}]`)], on = k => RIG[k], set = (k, n, p, sub, o) => { if(on(k)) RIG[k] = {n, sh:'1', o:o || [60, 146], p, sub:sub || {}}; };
  set('batmother', 7, {bat:{i:'5', o:[60, 78]}, feet:{i:'4', o:[60, 104], up:'bat'}, wB:{i:'2', o:[75, 76], up:'bat'}, wF:{i:'3', o:[45, 76], up:'bat'}, head:{i:'6', o:[58, 70], up:'bat'}}, {mou:{pick:q('mou'), o:[54, 66]}});
  set('bloodbat', 7, {bat:{i:'5-6', o:[64, 86]}, feet:{i:'4', o:[66, 112], up:'bat'}, wB:{i:'2', o:[77, 76], up:'bat'}, wF:{i:'3', o:[53, 76], up:'bat'}}, {head:{pick:q('head'), o:[78, 54]}, mou:{pick:q('mou'), o:[60, 55]}});
  set('nightbat', 6, {bat:{i:'', o:[60, 74]}, feet:{i:'4', o:[60, 96], up:'bat'}, wB:{i:'2', o:[77, 70], up:'bat'}, wF:{i:'3', o:[43, 70], up:'bat'}, head:{i:'5', o:[60, 72], up:'bat'}});
  set('bonebulwark', 9, {tor:{i:'5', o:[64, 104]}, armB:{i:'2', o:[90, 62], up:'tor'}, legF:{i:'3', o:[50, 106], up:null}, legB:{i:'4', o:[80, 106], up:null}, head:{i:'6', o:[65, 58], up:'tor'}, armF:{i:'7', o:[42, 62], up:'tor'}, shl:{i:'8', o:[30, 84], up:'armF'}}, {sw:{pick:q('swi'), o:[92, 82]}});
  set('gravehexer', 9, {legF:{i:'2', o:[50, 141], up:null}, legB:{i:'3', o:[82, 141], up:null}, tor:{i:'4', o:[66, 128]}, armB:{i:'5-6', o:[90, 78], up:'tor'}, head:{i:'7', o:[64, 78], up:'tor'}, armF:{i:'8', o:[42, 94], up:'tor'}}, {doll:{pick:q('doll'), o:[76, 95]}, st:{pick:q('st'), o:[5.6, 112]}});
  set('bonemage', 8, {armB:{i:'2', o:[80, 68], up:'tor'}, legF:{i:'3', o:[50, 141], up:null}, legB:{i:'4', o:[80, 141], up:null}, tor:{i:'5', o:[60, 128]}, head:{i:'6', o:[60, 62], up:'tor'}, armF:{i:'7', o:[45, 68], up:'tor'}}, {st:{pick:q('st'), o:[5.6, 93]}});
  set('necrophyte', 9, {armB:{i:'2', o:[82, 72], up:'tor'}, legF:{i:'3', o:[50, 106], up:null}, legB:{i:'4', o:[72, 106], up:null}, tor:{i:'5', o:[61, 108]}, mush:{i:'6', o:[84, 66], up:'tor'}, head:{i:'7', o:[60, 62], up:'tor'}, armF:{i:'8', o:[39, 68], up:'tor'}}, {st:{pick:q('st'), o:[17, 88]}});
  set('moaningwraith', 6, {armB:{i:'2', o:[84, 68]}, face:{i:'4', o:[56, 48]}, armF:{i:'5', o:[37, 79]}}, {mou:{pick:q('mou'), o:[60, 46]}});
  set('banshee', 7, {hair:{i:'2', o:[64, 34], up:'head'}, armB:{i:'3', o:[77, 71]}, head:{i:'5', o:[60, 60]}, armF:{i:'6', o:[50, 69]}}, {mou:{pick:q('mou'), o:[60, 39]}});
  set('shade', 9, {fog:{i:'2', o:[74, 146], up:null}, echo:{i:'3', o:[62, 80]}, armB:{i:'4', o:[86, 67]}, armF:{i:'8', o:[38, 84]}}, {eyes:{pick:q('eyes'), o:[47, 51]}}, [62, 146]);
  set('bloodacolyte', 8, {feet:{i:'2-3', o:[60, 144], up:null}, armB:{i:'4', o:[81, 68], up:'tor'}, tor:{i:'5', o:[60, 136]}, head:{i:'6', o:[60, 74], up:'tor'}, armF:{i:'7', o:[43, 70], up:'tor'}}, {st:{pick:q('st'), o:[14.2, 91]}});
  /* Blood Bat schaut nach vorn statt aus dem Bild: beim Biss kippt er mit dem Maul zum Ziel (umgekehrte Drehung), beim Durchbohren rollt er um die Flugachse */
  if(on('bloodbat') && CLIP.bloodbat && !CLIP.bloodbat.r23b){ const mul = (K, f) => K && K.map(a => [a[0], a[1] * f, ...a.slice(2)]), M = new Map(), C = CLIP.bloodbat, IM = C.impale;
    const fix = c => { if(Array.isArray(c)) return c.map(x => fix(x)); if(!M.has(c)){ const t = {...c.tr}, r = c === IM; if(t['bat.r']) t['bat.r'] = mul(t['bat.r'], r ? -.16 : -.55); if(t['head.r']) t['head.r'] = mul(t['head.r'], -.5);
        /* nach oben schlagen die Fluegel flacher, und er steigt weniger hoch: der Lebensbalken bleibt frei */
        if(t['wF.r']) t['wF.r'] = t['wF.r'].map(a => [a[0], a[1] > 0 ? a[1] * .35 : a[1], ...a.slice(2)]); if(t['wB.r']) t['wB.r'] = t['wB.r'].map(a => [a[0], a[1] < 0 ? a[1] * .35 : a[1], ...a.slice(2)]); if(t.hop) t.hop = t.hop.map(a => [a[0], a[1] > 6 ? 6 + (a[1] - 6) * .25 : a[1], ...a.slice(2)]); if(r){ const sx = t['bat.sx']; t['bat.sx'] = t['bat.sy']; t['bat.sy'] = sx; } M.set(c, {...c, tr:t}); } return M.get(c); };
    for(const k of Object.keys(C)) C[k] = fix(C[k]); Object.defineProperty(C, 'r23b', {value:1}); }
  /* Stab steht senkrecht statt schraeg: beim Ausholen kippt er nur wenig nach hinten, das Gesicht bleibt frei; die Hexenpuppe haengt immer nach unten */
  for(const k of ['gravehexer', 'bonemage', 'bloodacolyte']) if(on(k) && CLIP[k] && !CLIP[k].r23b){ const C = CLIP[k], M = new Map(), val = (K, t) => K ? A.val(K, t) : 0, times = (...L) => [...new Set(L.flatMap(K => (K || []).map(a => a[0])))].sort((a, b) => a - b), ez = (K, t) => { const a = (K || []).find(x => x[0] === t); return a && a[2]; };
    const fix = c => { if(!c || !c.tr) return c; if(!M.has(c)){ const t = {...c.tr}, a = t['armF.r'], s = t['st.r'], b = t['armB.r'], d = t['doll.r'];
        if(a || s){ const T = times(a, s), P = T.map(x => { const u = val(a, x), w = u + val(s, x), v = u > 0 ? u * .5 : u; return [x, v, (w > 0 ? w * .3 : w * .9) - v, ez(a, x) || ez(s, x)]; }); t['armF.r'] = P.map(p => [p[0], p[1], p[3]]); t['st.r'] = P.map(p => [p[0], p[2], p[3]]); }
        if(k === 'gravehexer' && b) t['doll.r'] = times(b, d).map(x => [x, val(d, x) - val(b, x) * .95, ez(b, x) || ez(d, x)]); M.set(c, {...c, tr:t}); } return M.get(c); };
    for(const m of Object.keys(C)) C[m] = Array.isArray(C[m]) ? C[m].map(fix) : fix(C[m]); Object.defineProperty(C, 'r23b', {value:1}); }
  const D = X && X.EL && X.EL.DEF && X.EL.DEF.vampirelord;
  /* Drain Bite: der Arm mit dem Kelch bleibt aussen neben dem Koerper statt vor der Brust */
  if(D && D.clip && D.clip.drainbite && !D.clip.drainbite.r23b){ const c = D.clip.drainbite, am = [[-200, 0], [-70, 8, 'o'], [0, 9], [90, 4], [130, -22, 'q'], [300, -20], [430, 0]], cu = [[-200, 0], [0, -6], [90, -4], [130, -12, 'q'], [300, -11], [430, 0]]; D.clip.drainbite = {...c, r23b:1, tr:{...c.tr, 'am.r':am, 'cu.r':cu}}; }
  if(D) D.rig = () => ({n:9, sh:'1', o:[86, 206], p:{cp:{i:'2', o:[86, 80], up:'tor'}, lF:{i:'3', o:[74, 164], up:null}, lB:{i:'4', o:[98, 164], up:null}, tor:{i:'5', o:[86, 164]}, bk:{i:'6', o:[115, 95], up:'tor'}, hd:{i:'7', o:[86, 78], up:'tor'}, am:{i:'8', o:[61, 95], up:'tor'}}, sub:{cu:{pick:q('cu'), o:[46, 124]}}});
}; if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _r23b); else _r23b(); }
