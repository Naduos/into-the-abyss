/* ===== Thornwarden (intern templar), Modell 6, ENTWURF 22.12. (nicht eingehaengt). Braucht hero_rev/core.js =====
   Grundidee wie bisher: dunkle Vollplatte, knochenfarbene Bruststuecke, riesige rechte Schulter, Goldrisse, Kreuzschild mit Dornen, Kriegshammer, rotbrauner Wappenrock.
   Hammer und Schild stehen in Ruhe fest auf dem Boden (plR/plL = 1). Klassen pl-* und pl-dent bleiben fuer Runen-Leuchten und Dellen erhalten.
   Dornen-Stufen (u.status.thorns ab 5, 15, 30, 60 = Stufe 1..4): HR6.templarThorns(svg, stufe). Stufe 0 = Grundmodell ohne Zusatz. Beschreibung: README.md. */
(() => { const HR = HR6;
const {n, lt, dk, F, P, L, C, EL, sd, hl, at, grad, form, seg, tent, chain, on, body, skirt, part, reg} = HR;
const ST = '#36404c', STd = '#212830', STl = '#5a687a', BO = '#cdc9b8', BOd = '#96927f', GO = '#d9a94a', GOl = '#ffe39a', RE = '#93302c', LN = HR.OL;
const U = -7, J = {pel:[62, 101], neck:[67, 55], shR:[36, 65], elR:[20, 88], haR:[16, 111], shL:[91, 64], elL:[104, 83], haL:[108, 104], hipR:[52, 105], knR:[47, 128], anR:[45, 150], hipL:[75, 105], knL:[81, 128], anL:[83, 150]};   // U = Oberkoerper-Zeichnung ist 7 Einheiten tiefer notiert
const HB = [16, 157], SB = [108, 157];                    // Fusspunkte von Hammer und Schild
/* Goldriss: dunkle Fuge, Goldader, darueber die Leuchtfassung (Deckkraft-Spur gold) */
const crack = (d, w = 1.7) => L(d, LN, w + 1.7) + part('goldb', L(d, GO, w), {cls:'pl-gold'}) + part('gold', L(d, GOl, w * .9) + L(d, '#ffd76a', w * 3, .3), {op:0});
const riv = (l, c = '#e9e5d4', r = 1.25) => l.map(([x, y]) => C(x, y, r, c, .9)).join('');
/* Dorn: Ansatz x,y, Richtung a (0 = oben), Laenge, Breite */
const thorn = (x, y, a, l, w, c = BO) => at(x, y, a, 1, P(`M${-w} 1.4 Q${n(-w * .5)} ${n(-l * .5)} ${n(w * .35)} ${-l} Q${n(w * .55)} ${n(-l * .4)} ${w} 1.4Z`, c, 1.3) + F(`M${n(w * .25)} 1 Q${n(w * .3)} ${n(-l * .4)} ${n(w * .35)} ${n(-l * .9)} Q${n(w * .5)} ${n(-l * .4)} ${n(w * .9)} 1Z`, '#08020e', .28));
/* ---- Dornen-Stufen ---- Jeder Zusatzdorn haengt fest an seinem Koerperteil (gleiche Gruppe, HINTER der Plattenkante gezeichnet: Ansatz verdeckt) und waechst aus seinem Fusspunkt.
   sc = Groesse je Stufe 1..4 (0 = noch nicht da). Ohne Skript und auf Stufe 0 unsichtbar. */
const gr0 = (x, y, a, sc, b, dn) => `<g transform="translate(${n(x)} ${n(y)})${a ? ` rotate(${n(a)})` : ''}"><g class="pl-th" data-th="${sc.join()}"${dn == null ? '' : ` data-dn="${dn}"`} style="transform:scale(0);display:none">${b}</g></g>`;
/* gebogener Dorn: l Laenge, w halbe Breite am Ansatz, b Biegung der Spitze */
const td = (l, w, b) => { const c = `M${-w} 3 C${n(-w * .82)} ${n(-l * .22)} ${n(b * .28 - w * .5)} ${n(-l * .62)} ${n(b)} ${-l} C${n(b * .5 + w * .34)} ${n(-l * .6)} ${n(w * .72)} ${n(-l * .24)} ${w} 3Z`;
  return F(c, 'url(#tplN)') + F(`M${n(w * .14)} 3 C${n(w * .1)} ${n(-l * .25)} ${n(b * .4)} ${n(-l * .62)} ${n(b)} ${-l} C${n(b * .5 + w * .34)} ${n(-l * .6)} ${n(w * .72)} ${n(-l * .24)} ${w} 3Z`, '#3a1a06', .34) + L(c, LN, 1.5); };
const tn = (x, y, a, l, w, b, sc, hp) => gr0(x, y, a, sc, hp ? part(hp, td(l, w, b)) : td(l, w, b));
/* Stufe 3 und 4: dieselben Stacheln wie davor, nur viel mehr und wild durcheinander (Winkel, Laenge und Biegung ohne Ordnung, viele kreuzen sich). Wurzel immer hinter der Plattenkante.
   Eintrag: x, y, Winkel, Laenge, halbe Breite, Biegung, Groesse Stufe 3, Groesse Stufe 4, 1 = hintere Reihe (dunkler, zuerst gezeichnet) */
const wl = (l, k = 1.22) => l.map(([x, y, a, ln, w0, b, s3, s4, d]) => { const w = w0 * k; return d ? tn(x, y, a, ln, w, b, [0, 0, s3, s4]).replace('#tplN', '#tplM') : tn(x, y, a, ln, w, b, [0, 0, s3, s4]); }).join('');
const WILD = {
  pau: wl([[25, 50, -50, 33, 4.4, 6, .74, 1.05, 1], [33, 48, -27, 31, 4.4, -5, 0, 1.08, 1], [14, 66, -48, 28, 4.2, -6, 0, 1.05, 1], [14, 62, -101, 25, 4.1, 5, .78, 1.05, 1], [17, 82, -64, 22, 3.8, -4, .8, 1.08, 1], [38, 48, -2, 20, 3.8, -5, .8, 1.1, 1],
    [33, 47, 13, 21, 3.9, -5, 0, 1.1], [19.6, 53, -33, 15, 3.5, -3, .9, 1.15], [13, 69, -64, 19, 3.8, 5, 0, 1.12], [12.6, 72, -116, 15, 3.4, -4, .85, 1.12], [16.6, 88, -124, 13, 3.2, 3, .85, 1.15]]),
  helm: wl([[51.6, 35, -80, 13, 3.4, 3, 0, 1.1, 1], [51.6, 31, -52, 21, 4, 4, .74, 1.08], [88.4, 34, 82, 12, 3.3, -3, 0, 1.1, 1], [88, 29, 50, 21, 4, -4, .74, 1.08]]),
  reif: wl([[64, 25, -22, 18, 3, -4, .8, 1.08, 1], [76, 23.6, 13, 20, 3.1, -4, 0, 1.08, 1], [85, 25.4, 34, 13, 2.8, 3, .8, 1.05, 1]]),
  arm: wl([[13.6, 94, -48, 15, 3.3, -3, .8, 1.1, 1], [11.2, 102, -104, 14, 3.1, -3, 0, 1.12, 1]]),
  ham: hx => wl([[hx - 11, 143, -50, 20, 3.8, -4, .8, 1.08, 1], [hx - 12, 147, -96, 24, 4, 4, 0, 1.04, 1], [hx - 11, 152, -70, 18, 3.6, 4, .8, 1.05, 1], [hx - 5, 139, -20, 13, 3.2, 3, 0, 1.1, 1]]),
  shR: wl([[101, 61, 8, 17, 3.6, 3, .8, 1.1, 1], [115, 60, -14, 26, 4, 6, 0, 1.06, 1], [118, 61, 41, 28, 4.2, -6, .76, 1.06, 1], [129, 70, 28, 20, 3.8, 4, 0, 1.1, 1], [130, 80, 58, 32, 4.4, 7, .74, 1.05, 1], [130.4, 90, 112, 17, 3.8, 5, .8, 1.08, 1], [130, 108, 64, 30, 4.3, -7, 0, 1.06, 1], [128, 117, 126, 16, 3.6, -4, .85, 1.08, 1], [124.6, 128, 88, 21, 3.8, 5, 0, 1.08, 1], [119, 139, 136, 16, 3.5, -3, .8, 1.1, 1],
    [130, 76, 92, 15, 3.4, -3, .85, 1.15], [130.6, 97, 84, 17, 3.7, 4, .85, 1.12], [121.6, 136, 112, 13, 3.3, 3, .85, 1.12]]),
  knee: k => wl([[k[0] - 5.6, k[1] - 3, -44, 10, 2.8, 1.6, .8, 1.1], [k[0] + 5.4, k[1] - 3.6, 38, 11, 2.8, -1.6, 0, 1.1]])
};
/* Ranken fuer den Dornenwall: Wurzel hinter dem Schildrand, je drei Glieder */
const VN = [[[104, 63], [99, 45], [105, 27], [120, 26]], [[123, 68], [140, 60], [147, 42], [134, 32]], [[128, 98], [145, 100], [155, 86], [146, 73]], [[122, 128], [136, 136], [147, 127], [143, 114]]].map((p, vi) => { const sg = tent(p, 4.3, 1, 3, '#b08c36', {side:vi ? 1 : -1, sw:1.8, top:'#ffe08a', belly:'#6a4c1c'});
  const bz = t => [0, 1].map(i => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]), o = vi ? 1 : -1;
  sg.forEach((q, i) => { q.svg = [.12, .55].map(f => { const t = (i + f + .1) / 3, a = bz(t), b = bz(t + .02), d = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + (o * (f < .3 ? 1 : -1) > 0 ? 180 : 0), w = 4.3 - 3.3 * Math.pow(t, .85), r = (d - 90) * Math.PI / 180; return thorn(a[0] + Math.cos(r) * w * .5, a[1] + Math.sin(r) * w * .5, d, 8 - i * 1.4, 2.3 - i * .25, BO); }).join('') + q.svg; }); return sg; });
const up = (b, y = U) => `<g transform="translate(0 ${y})">${b}</g>`;
const plate = (d, c, inner, sw) => form(d, c, inner, sw);

function svg(){ const g = k => `url(#tpl${k})`;
  const defs = `<defs>${grad('tplS', [[0, STl], [.45, ST], [1, STd]])}${grad('tplB', [[0, '#e6e2d2'], [.5, BO], [1, BOd]])}${grad('tplC', [[0, '#6a2530'], [1, '#34121c']])}${grad('tplT', [[0, '#b23c34'], [1, '#6e2022']])}${grad('tplH', [[0, '#7a5638'], [.5, '#5c3d27'], [1, '#37231a']], 0)}${grad('tplN', [[0, '#ffdf8e'], [.5, GO], [1, '#94671f']])}${grad('tplM', [[0, '#cf9c42'], [.5, '#9c6a20'], [1, '#54360f']])}${grad('tplG', [[0, '#ffe29a', .9], [.4, '#ffc24a', .4], [1, '#ffb030', 0]], 1, 1)}</defs>`;
  /* Umhang: drei Bahnen, von aussen nach innen */
  const cape = [
    ['cape0', 'M34 57 Q20 86 12 128 Q8 142 5 151 Q12 147 17 152 Q23 146 30 151 Q36 118 50 59Z', 'M22 96 Q15 124 12 150 M36 74 Q27 112 24 150'],
    ['cape2', 'M88 57 Q100 80 104 118 Q107 138 111 150 Q104 146 98 151 Q93 146 86 150 Q84 110 74 59Z', 'M92 80 Q98 112 99 148'],
    ['cape1', 'M42 55 Q30 98 26 150 Q35 146 42 152 Q52 146 62 152 Q72 146 90 151 Q90 100 86 55Z', 'M48 78 Q40 112 41 149 M62 80 V150 M78 80 Q82 118 80 148']]
    .map(([k, d, f]) => part(k, form(d, g('C'), sd(k === 'cape1' ? 'M60 60 L66 156 H92 Q96 100 88 60Z' : k === 'cape0' ? 'M50 60 Q34 100 30 156 H40 V60Z' : 'M74 60 L84 156 H92 Q94 100 84 60Z', .34) + L(f, '#1c0810', 1.6, .55)))).join('');
  /* Beine */
  const leg = s => { const h = J['hip' + s], k = J['kn' + s], a = J['an' + s], m = s === 'R' ? 0 : 1, x = a[0], y = a[1];
    return part('thigh' + s, seg(h, k, 11, 9.4, g('S'), {sh:-1, in:q => L(`M${q(.35, 1)} Q${q(.5, 0)} ${q(.35, -1)}`, LN, 1.1, .7)}))
      + part('shank' + s, seg(k, [a[0], a[1] - 3], 9.6, 7.8, g('B'), {join:1, bulge:1.12, sh:-1, so:.24, in:q => L(`M${q(.1, -.1)} L${q(.95, -.15)}`, '#6e6a5a', 1.2, .9) + L(`M${q(.82, 1)} Q${q(.9, 0)} ${q(.82, -1)}`, LN, 1.2, .8) + hl(`M${q(.3, .55)} L${q(.72, .5)}`, 1.3, .3)}))
      + part('foot' + s, form(`M${x - 9} ${y - 5} Q${x} ${y - 8} ${x + 9} ${y - 5} L${x + 12} ${y - 1} Q${x + 17} ${y + 1} ${x + 17.5} ${y + 5.6} Q${x + 17.5} 157 ${x + 15} 157 H${x - 10} Q${x - 12} 157 ${x - 11.6} ${y + 3}Z`, g('S'), sd(`M${x - 14} ${y + 3.6} H${x + 20} V160 H${x - 14}Z`, .3) + L(`M${x - 10} ${y + .4} Q${x + 1} ${y - 3} ${x + 12} ${y + .4} M${x + 5} ${y + 5} Q${x + 8} ${y} ${x + 13} ${y + .4}`, LN, 1.2, .8) + hl(`M${x - 7} ${y - 3} Q${x} ${y - 5.4} ${x + 7} ${y - 3}`, 1.1, .22)))
      + part('knee' + s, WILD.knee(k) + form(`M${k[0] - 9.6} ${k[1] - 3} Q${k[0]} ${k[1] - 11.4} ${k[0] + 9.6} ${k[1] - 3} L${k[0] + 7.6} ${k[1] + 5} Q${k[0]} ${k[1] + 9.6} ${k[0] - 7.6} ${k[1] + 5}Z`, g('B'), sd(`M${k[0] + 2} ${k[1] - 14} L${k[0] + 2} ${k[1] + 12} H${k[0] + 14} V${k[1] - 14}Z`, .2) + hl(`M${k[0] - 6} ${k[1] - 3} Q${k[0] - 3} ${k[1] - 6.6} ${k[0]} ${k[1] - 7}`, 1.2, .35)) + thorn(k[0] + .4, k[1] - .4, m ? 24 : 8, 6.4, 2.5, GO)); };
  /* Schurz: Plattenrock und Wappenrock */
  const tab = part('tab', form('M50 97 L47 138 L53 133.4 L58 141 L64 134.6 L70 142.4 L76 134.4 L82 138 L80 97Z', g('T'), sd('M68 100 L73 146 H88 V100Z', .24) + sd('M46 97 H84 V107 Q65 112 46 107Z', .3) + L('M56 107 L54.6 134 M74 107 L76.4 134', '#4e1518', 1.3, .7) + at(64.6, 121.6, 0, .9, F('M-1.9 -8 H1.9 V-1.9 H8 V1.9 H1.9 V8.4 H-1.9 V1.9 H-8 V-1.9 H-1.9Z', '#d9c9a0', .9))))
    + part('hips', up(plate('M40 103 L36.6 119 Q44 124.6 52.6 121.4 L55 106Z', g('S'), L('M38 111 Q46 115.6 54 112.6', LN, 1.4) + L('M38.6 112.6 Q46 117 53.6 114', STl, 1, .8)) + plate('M89 103 L93 119 Q85 124.6 76.6 121.4 L74 106Z', g('S'), L('M76 112.6 Q84 115.6 92 111', LN, 1.4) + sd('M84 100 V128 H96 V100Z', .22))));
  /* Rumpf */
  const torso = part('torso', up(plate('M38 68 Q50 58 67 59.4 Q86 58 97 67 Q98.6 86 92 107 Q65 113 41 107 Q35 86 38 68Z', g('S'), sd('M80 56 Q90 82 82 114 H102 V56Z', .3) + L('M42 92 Q66 101 93 92 M42.6 98.6 Q66 107 92 98.6', LN, 1.7) + L('M43 93.8 Q66 102.8 92 93.8 M43.6 100.4 Q66 108.8 91 100.4', STl, 1, .7))
    + plate('M47 69 Q58 63.4 72 64.4 Q84 63.4 91 68.4 Q93 82 87 92.6 Q71 98.6 53 92.6 Q45.6 82 47 69Z', g('B'), sd('M73 60 L72 100 H96 V60Z', .24) + L('M73 64 Q74.4 80 72 95.6', '#5e5a4c', 1.5) + L('M50 88 Q58 91.4 70.6 92', '#7c7868', 1.1, .8) + hl('M51.6 72 Q50.8 78 52.6 83', 1.6, .34) + C(84.6, 87, 1.2, '#4a463a') + L('M54 80 l5 2.6 M80 73 l4.4 -1.8', '#6e6a5a', 1.2, .8), 2)
    + crack('M59.4 65 L63.4 72 L59 78.6 L65.6 85.6 L62.4 95') + crack('M84 66 L80.6 74.4 L85.4 80', 1.3)
    + form('M40.4 102 Q65 109 92.6 102 L92 109.4 Q65 116 41 109.4Z', '#4a2f20', sd('M40 107.4 Q65 114 93 107 V118 H40Z', .3) + L('M42 104 Q65 110.6 91 104', '#8a6242', 1, .7), 2) + form('M58.4 102.4 H71.6 L73 108.8 L71.6 115 H58.4 L57 108.8Z', g('B'), sd('M66 100 H75 V118 H66Z', .22), 1.8) + P('M63.6 105.4 L66.4 105.4 L65.8 112.4 H64.2Z M61.4 107.4 H68.6 V109 H61.4Z', GO, .7)));
  /* Schildarm (hinter Brust und Schild) */
  const armL = part('armL', seg(J.shL, J.elL, 9.4, 8, g('S'))) + part('foreL', seg(J.elL, J.haL, 8, 7, g('S'), {join:1}));
  const pauL = part('pauL', up(plate('M80 70 Q82 58 94 58.4 Q106 60 107.4 74 Q106 82 100 84.4 Q88 84 80.6 77Z', g('S'), sd('M97 54 V90 H112 V54Z', .28) + L('M81 74 Q92 80.6 106.4 77', LN, 1.5) + L('M81.4 75.8 Q92 82.4 105.6 79', STl, 1, .8)) + plate('M82.6 67.6 Q86 60 94.4 61 Q103 62.4 104.6 71 Q93 74.6 82.6 67.6Z', g('B'), sd('M96 58 V80 H110 V58Z', .22) + hl('M86.6 66 Q89.6 62.8 94 63.2', 1.2, .3), 1.8)));
  /* Kopf */
  const head = part('head', up(WILD.helm + form('M50 52 Q67 62 87 52 L90 62 Q68 74 47 62Z', g('S'), sd('M72 48 V78 H94 V48Z', .28) + L('M49 58.4 Q68 69.4 88.6 58.4', LN, 1.5) + L('M49 60 Q68 71 88.6 60', STl, 1, .75), 2.1)
    + form('M47.6 32 Q46 10.6 66.4 9 Q88.6 9.4 90 31 L90.4 46 Q88 57.4 75.4 60.6 Q58.4 60 50.4 50.6Z', g('S'), sd('M47 8 H56 Q51 30 54 62 H44Z', .26) + sd('M79 8 Q88 28 84 62 H96 V8Z', .22) + L('M53 40 q-1.6 0 -1.6 0 M53.4 46 h.1', LN, 1.6) + hl('M54.6 22.4 Q57.4 14.6 65 12.8', 1.6, .26), 2.4)
    + form('M58 28.4 Q74 21.6 89.4 28 L89.8 46 Q87.4 56 75.6 58.8 Q64.4 57.4 59 50.6Z', g('B'), sd('M76.4 20 V62 H94 V20Z', .22) + sd('M57 27 Q74 20.4 91 27 V31 Q74 25 57 31.6Z', .22) + hl('M61 41.4 Q60.6 46.4 62.8 49.8', 1.4, .36), 2)
    + form('M58.4 32.6 Q74.4 29.4 89.8 32.4 V39.6 Q75 37 58.6 40Z', '#0a0609', part('eye', EL(67.4, 36, 4.6, 2.1, '#e0982a') + EL(67.8, 36, 2.6, 1.3, '#fff0b8') + EL(82, 35.6, 4.2, 2.1, '#e0982a') + EL(81.8, 35.6, 2.4, 1.3, '#fff0b8')), 1.7)
    + form('M73.6 27 L78.2 27 L78 41.4 L77.4 58 L74.6 58.2 L73.6 41.4Z', GO, sd('M76 24 V60 H80 V24Z', .3), 1.5)
    + F('M64.4 44 h2.6 v1.7 h-2.6Z M64.8 48 h2.6 v1.7 h-2.6Z M68.4 45.2 h2.4 v1.7 h-2.4Z M68.6 49.2 h2.4 v1.7 h-2.4Z M81.2 44.8 h2.4 v1.7 h-2.4Z M81 48.8 h2.4 v1.7 h-2.4Z M85 43.6 h2.2 v1.7 h-2.2Z M84.6 47.6 h2.2 v1.7 h-2.2Z', '#1a1418')
    /* Dornenreif */
    + WILD.reif + tn(59.6, 25.6, -26, 13, 2.7, -1, [0, .95, 1.03, 1.12]) + tn(69.8, 23.4, -5, 15, 2.9, 0, [0, .97, 1.08, 1.22]) + tn(80.4, 23.6, 13, 13, 2.7, 1, [0, .95, 1.03, 1.12])
    + thorn(55.6, 27, -34, 9, 2.5, GO) + thorn(64, 23.6, -14, 10, 2.6, GO) + thorn(84.4, 23.8, 20, 9.4, 2.5, GO) + thorn(75.4, 22, 4, 11.4, 2.8, GO)
    + form('M49 26.4 Q70 17.4 90 25.4 L90.2 29.6 Q71 21.8 49 31Z', GO, sd('M76 16 V34 H94 V16Z', .26) + L('M54 27.4 l3 -2.6 M61 25 l3 -2.4 M68 23.6 l3 -2 M79 23.4 l3 .4 M85 25 l2.6 1', '#7a521a', 1.2, .9), 1.7)
    + crack('M60.4 10.8 L63.4 15.6 L60.6 20', 1.2)));
  /* Hammerarm */
  const cuff = (x, y) => form(`M${x - 8.4} ${y - 9} Q${x} ${y - 12.6} ${x + 8.8} ${y - 8.4} L${x + 7.4} ${y - 1} Q${x} ${y - 3.6} ${x - 6.8} ${y - 1.4}Z`, g('B'), sd(`M${x + 1} ${y - 14} V${y} H${x + 12} V${y - 14}Z`, .22) + L(`M${x - 7.8} ${y - 6.4} Q${x} ${y - 9.6} ${x + 8.2} ${y - 6}`, '#6e6a5a', 1.1), 1.9);
  const armR = part('armR', seg(J.shR, J.elR, 10.4, 8.8, g('S'), {sh:-1, in:q => L(`M${q(.62, 1)} Q${q(.74, 0)} ${q(.62, -1)}`, LN, 1.2, .8)}));
  const foreR = part('foreR', WILD.arm + tn(12, 99, -72, 11, 3, 2.4, [0, .8, 1, 1.2]) + tn(10.4, 106, -84, 11, 3, 2.4, [0, 0, .85, 1.1]) + seg(J.elR, J.haR, 8.8, 7.6, g('S'), {join:1, sh:-1}) + at(J.haR[0], J.haR[1], 10, 1, cuff(0, 0)));
  const elbR = part('elbR', up(form('M11.4 90 Q17 82 26.4 85.6 Q30.6 91.4 27.6 98.6 Q19 102.6 12.4 98Z', g('B'), sd('M21 80 V104 H34 V80Z', .22) + hl('M14.6 91 Q17.6 87 21.4 87', 1.2, .34), 2), -5)), elbD = part('elbD', up(thorn(13.4, 93.4, -78, 8, 2.7, GO), -5));   // Dorn eigenes Teil: steht immer an der Aussenseite des Knicks
  const hx = J.haR[0], hy = J.haR[1];
  const hammer = `<g class="pl-hammer">${form(`M${hx - 3.4} 82 H${hx + 3.4} V142 H${hx - 3.4}Z`, g('H'), L(`M${hx - 3.4} 93 l6.8 3 M${hx - 3.4} 97.4 l6.8 3 M${hx - 3.4} 101.8 l6.8 3 M${hx - 3.4} 121 l6.8 3 M${hx - 3.4} 125.4 l6.8 3`, '#24140e', 1.5, .85), 2)}
    ${form(`M${hx - 4.8} 77.4 Q${hx} 72.4 ${hx + 4.8} 77.4 L${hx + 4.2} 83 H${hx - 4.2}Z`, g('B'), sd(`M${hx + .6} 70 V86 H${hx + 8} V70Z`, .24), 1.8)}
    ${WILD.ham(hx)}${tn(hx - 12, 145, -78, 17, 3.6, 2, [0, .8, .95, 1.1])}${tn(hx - 12, 150.4, -103, 17, 3.6, -2, [0, 0, .85, 1.1])}${tn(hx - 10, 138, -34, 12, 3.2, 2, [0, 0, .8, 1.1])}
    ${thorn(hx - 13, 142.4, -66, 9.6, 3.2)}${thorn(hx - 14, 147.6, -92, 11.6, 3.4)}${thorn(hx - 13, 152.6, -116, 9.6, 3.2)}
    ${form(`M${hx - 15} 138 L${hx - 12} 135.4 H${hx + 9} L${hx + 12} 138 V154.6 L${hx + 9} 157 H${hx - 12} L${hx - 15} 154.6Z`, g('S'), sd(`M${hx - 18} 150 H${hx + 16} V160 H${hx - 18}Z`, .32) + hl(`M${hx - 11} 138.2 H${hx + 7}`, 1.3, .28))}
    ${form(`M${hx + 9.4} 134.4 H${hx + 16} Q${hx + 18} 134.4 ${hx + 18} 137 V155 Q${hx + 18} 157 ${hx + 16} 157 H${hx + 9.4}Z`, g('B'), sd(`M${hx + 14} 130 V160 H${hx + 20} V130Z`, .26), 2)}
    ${form(`M${hx - 6} 133.4 H${hx + 5} L${hx + 6} 138 H${hx - 7}Z`, g('B'), '', 1.7)}
    <g class="pl-rune" fill="none" stroke="#8d7a52" stroke-width="1.5" stroke-linecap="round"><path d="M${hx - 9.6} 142 v9 M${hx - 9.6} 146.4 l4 -3.6 M${hx - 9.6} 147 l4 3.6 M${hx - 1} 142 l3 4.6 l-3 4.6 M${hx + 5.4} 142 v9"/></g>${part('gold', `<path d="M${hx - 9.6} 142 v9 M${hx - 9.6} 146.4 l4 -3.6 M${hx - 9.6} 147 l4 3.6 M${hx - 1} 142 l3 4.6 l-3 4.6 M${hx + 5.4} 142 v9" fill="none" stroke="${GOl}" stroke-width="1.6" stroke-linecap="round"/>`, {op:0})}</g>`;
  /* Panzerhand greift um den Stiel: vier Finger quer, Daumen von rechts darueber */
  const fist = form(`M${hx - 7.4} ${hy - 5.6} Q${hx - 1} ${hy - 8.4} ${hx + 6.4} ${hy - 6} Q${hx + 9.2} ${hy - 2} ${hx + 8} ${hy + 3.4} Q${hx + 7} ${hy + 7.6} ${hx + 1} ${hy + 8} Q${hx - 5} ${hy + 8.4} ${hx - 7.6} ${hy + 6} Q${hx - 9.4} ${hy} ${hx - 7.4} ${hy - 5.6}Z`, g('S'), sd(`M${hx + 2} ${hy - 10} Q${hx + 5} ${hy} ${hx} ${hy + 10} H${hx + 12} V${hy - 10}Z`, .24) + L(`M${hx - 9} ${hy - 1.8} H${hx + 2.4} M${hx - 9} ${hy + 1.8} H${hx + 2.4} M${hx - 8} ${hy + 5.2} H${hx + 1.6}`, LN, 1.3, .85) + hl(`M${hx - 6} ${hy - 4.4} Q${hx - 2} ${hy - 6} ${hx + 2} ${hy - 5.4}`, 1.1, .3), 2)
    + form(`M${hx + 7.4} ${hy - 4.4} Q${hx + 2.4} ${hy - 5.6} ${hx + .6} ${hy - 1.6} Q${hx + 1.4} ${hy + 2} ${hx + 5} ${hy + 1.6} Q${hx + 8.4} ${hy + 1} ${hx + 8} ${hy - 2}Z`, ST, '', 1.4) + riv([[hx - 5.6, hy - 3.4], [hx - 6.4, hy + .2], [hx - 6, hy + 3.6]], '#a9b6c4', .9);
  const handR = part('handR', fist);
  /* grosse Schulter: Kuppel und zwei Lamellen */
  const pauR = part('pauR', up(WILD.pau + tn(16, 87, -98, 12, 3.2, 2, [0, 0, .8, 1.1]) + tn(12.6, 66, -76, 15, 3.8, 3, [0, .95, 1.02, 1.12]) + tn(17.6, 54, -47, 16, 4, 3, [.88, 1.04, 1.12, 1.22]) + tn(43.6, 47.6, 5, 12, 3.3, -1.4, [0, .7, .9, 1]) + tn(26, 48, -23, 18, 4.2, 2.6, [.88, 1.06, 1.16, 1.3]) + tn(35.6, 45.6, -4, 19, 4.2, 0, [.88, 1.06, 1.16, 1.3]) + form('M14 82 Q30 90 54 78 L52.6 87.6 Q32 98.4 16.6 91.6Z', g('S'), sd('M36 76 V102 H60 V76Z', .24) + L('M15.6 84.6 Q32 92.6 53.4 81.2', STl, 1, .8)) + form('M11.6 74 Q30 83 57.4 69.6 L55.4 80.6 Q32 92.4 14 85Z', g('S'), sd('M38 66 V96 H62 V66Z', .24) + L('M12.8 76.8 Q32 86 57 72.6', STl, 1.1, .8))
    + form('M10.4 74.6 Q6.6 58.6 18 48.4 Q31 39.4 46.4 44 Q58.4 49.4 60 63.6 L58.6 71.6 Q33 84.4 10.4 74.6Z', g('B'), sd('M44 38 Q54 56 46 82 H66 V38Z', .24) + sd('M8 70 Q32 80 62 66 V84 H8Z', .16) + hl('M15.6 61 Q18.6 51.6 29.4 47.6', 2, .24) + L('M12.4 70.4 Q33 79.4 58.8 67.2', '#6e6a5a', 1.5) + L('M22 60 q3.4 3.4 7.6 2.2 M47.6 54.6 l3.8 3.8', '#77735f', 1.6, .9), 2.5) + riv([[15.4, 68.2], [24, 71.6], [34, 72.6], [44.4, 70.6], [54.6, 66]])
    + crack('M34.6 43.4 L39 51 L34.4 57 L41 63.6 L38.6 68')));
  /* Schild */
  const sh = 'M84.6 61 Q97 60.6 108 53.4 Q119 60.6 131.6 61 Q135 88 131.4 114 Q126 138 108 157 Q90 138 84.8 114 Q81 88 84.6 61Z', si = 'M90.4 66.4 Q99.6 65.6 108 60.6 Q116.6 65.6 126 66.4 Q128.6 90 125.6 112.6 Q121 132 108 147.6 Q95 132 90.6 112.6 Q87.6 90 90.4 66.4Z';
  const shield = part('shield', `<g class="pl-shield">${WILD.shR}${tn(97.4, 62, -13, 14, 3.6, 1, [.96, 1.02, 1.1, 1.22], 'tsh')}${tn(119, 62, 15, 14, 3.6, -1, [.96, 1.02, 1.1, 1.22], 'tsh')}${tn(108, 58, 0, 18, 4, 0, [0, 1, 1.16, 1.32], 'tsh')}${tn(128, 65, 42, 15, 3.7, -2.6, [0, .92, 1.04, 1.16])}${tn(131.4, 88, 84, 13, 3.5, -2, [0, .95, 1.05, 1.16])}${tn(128, 120, 112, 14, 3.5, -2, [0, .92, 1.02, 1.15])}${tn(87.6, 92, -88, 9, 2.9, 1, [0, .8, .95, 1.05])}${thorn(131.4, 72, 74, 9, 3)}${thorn(132, 104, 100, 10, 3.1)}${thorn(84.6, 108, -98, 8.4, 2.9)}${thorn(123, 134, 128, 9, 3)}
    ${form(sh, g('B'), sd('M108 50 L108 160 H140 V50Z', .2) + sd('M80 120 Q96 150 108 160 H134 V120 Q122 146 108 152 Q92 140 80 116Z', .16), 2.6)}${form(si, g('S'), F('M108 56 V152 H86 V56Z', '#ffffff', .07) + sd('M108 56 V152 H132 V56Z', .26)
      + [[1, 0], [-1, 216]].map(([m, x]) => `<g transform="translate(${x} 0) scale(${m} 1)">${L('M95 63 Q100.6 73 95.6 83 Q91.4 91 95 99.6 Q100.4 110 97.4 120 Q96.8 127 104 138', '#171116', 4)}${L('M95 63 Q100.6 73 95.6 83 Q91.4 91 95 99.6 Q100.4 110 97.4 120 Q96.8 127 104 138', '#8a7440', 2.2)}${P('M98 70 l5.4 -2.4 l-4 5.6Z M95.2 83 l5.6 1 l-4.8 3.4Z M93.6 95 l-4 3 l5 1.4Z M98.8 109 l5.4 -1.4 l-4.4 5Z M97.2 121 l-4.6 1.4 l5 3Z', '#c0a050', .9)}</g>`).join(''), 1.8)}
    <g class="pl-dents"><path class="pl-dent" d="M112.6 122 l3 2.4 l-2.4 3Z"/><path class="pl-dent" d="M112 72 l-3 3.4 l3.6 1Z"/><path class="pl-dent" d="M102.4 126 l-1.4 4 l3.4 -.6Z"/></g>
    <g class="pl-crest">${C(108, 96, 15.4, BOd, 2)}${C(108, 96, 12, '#1d222a', 1.6)}${form('M105.6 85.4 H110.4 V93.6 H118.6 V98.4 H110.4 V106.6 H105.6 V98.4 H97.4 V93.6 H105.6Z', g('B'), sd('M108 82 V110 H122 V82Z', .22), 1.4)}${crack('M101 84.6 L106.4 92.4 L103.6 96.4 L111 101 L108.6 107.6', 1.6)}</g>
    ${L('M86.8 66 Q86 80 86.6 94', '#fff', 1.4, .3)}${riv([[88, 74], [87.6, 100], [129, 74], [129, 100], [108, 57.4], [93, 126], [123.4, 126]])}</g>
    `);
  const fx = part('ring', EL(HB[0], 156, 30, 5.4, 'none', 0, ` stroke="${GOl}" stroke-width="1.6"`), {op:0}) + part('crk', at(HB[0], 156.4, 0, 1, [['M-3 0 L-12 2.4 L-19 .4 L-29 3', 0], ['M3 0 L12 2.8 L19 .4 L30 2.6', 0], ['M-12 2.4 L-15 6 M12 2.8 L16 6.4', 0]].map(([d]) => L(d, '#17100e', 3) + L(d, '#ffc85a', 1.3)).join('')), {op:0});
  const dust = part('dust', [[-16, 0, 5], [-8, -3, 4], [15, -1, 5.4], [8, -4, 3.6], [23, 1, 3.4], [-24, 1, 3.4]].map(([x, y, r]) => C(HB[0] + x, 154 + y, r, '#8a7a66') + C(HB[0] + x - r * .2, 153.4 + y - r * .2, r * .6, '#b4a48c')).join(''), {op:0});
  return defs + `<g class="pl-sh a3-sh">${EL(62, 157.4, 60, 6.4, '#000', 0, ' opacity=".4"')}</g>` + part('all', '') + cape + armL + leg('L') + leg('R') + tab + torso + pauL + head + fx + part('hamH', hammer) + armR + foreR + elbR + elbD + handR + pauR + VN.map((v, i) => [2, 1, 0].map(j => part(`v${i}${j}`, v[j].svg, {op:0})).join('')).join('') + shield + dust; }

/* ---------- Steuerung ---------- */
const JR = {...J, haL:null};
function solve(c){ let T = body(J, c, {plR:1, plL:1}); for(let i = 0; i < 40 && T.kneeR.P[1] > 146.6; i++){ c = {...c, frx:(c.frx || 0) - .7}; T = body(J, c, {plR:1, plL:1}); }   // Knie bleibt auf dem Boden
  const H = T.torso, g = k => c[k] || 0;
  /* Hammer: sitzt in der Hand (dro = 1: losgelassen, faellt nach eigenen Spuren) */
  const R = T.handR; if(c.dro){ T.hamH = {p:HB, P:[HB[0] + g('mx'), HB[1] + g('my')], a:g('ma')}; } else T.hamH = {p:R.p, P:R.P, a:R.a};
  /* Hammerarm: die Hand (und mit ihr der Hammer) bleibt, wo sie ist; der Ellbogen haengt darunter bzw. dahinter, der Oberarm steht nie waagerecht ueber einem haengenden Unterarm (Regel 1h). Schildarm wie gezeichnet */
  const p0 = T.pauR.a + .3 * Math.max(0, Math.min(30, ((T.armR.a + 540) % 360) - 192)), u0 = Math.max(0, Math.min(1, (T.armR.P[1] + 22 - R.P[1]) / 26)), up = u0 * u0 * (3 - 2 * u0);   // Hand auf Schulterhoehe und darueber: die Platte kippt mit hoch
  HR6.arms(T, JR, {R:{lo:36, hi:190}}); const nz = x => ((x + 540) % 360 + 360) % 360 - 180, a1 = nz(HR6.ang(T.armR.P, T.foreR.P) - HR6.ang(J.shR, J.elR)), a2 = HR6.elle(T, 'R'); T.elbR = {p:J.elR, P:T.foreR.P, a:a1 + nz(a2 - a1) / 2}; const sd = Math.max(-1, Math.min(1, (24 - nz(a2 - a1)) / 18)); T.elbD = {...T.elbR, a:T.elbR.a + 22 * (1 - sd), sx:sd};
  if(!c.dro){ const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, q = nz(R.a + 90 - Math.atan2(R.P[1] - T.foreR.P[1], R.P[0] - T.foreR.P[0]) * 180 / Math.PI), w = sm((32 - R.P[1] + T.armR.P[1]) / 12) * sm((4 - R.P[0] + T.armR.P[0]) / 12) * sm((12 - q) / 26) * sm((q + 75) / 20);   // gehobene Hand: der Stiel liegt quer in der Faust, nie in einer Linie mit dem Unterarm (Regel 1f); im Treffer und in Ruhe unveraendert
    R.a -= w * Math.max(0, 48 + q); T.hamH.a = R.a; } T.pauR.a = g('tw') * .8 + g('par') + a1 * .16;
  T.pauR.a += .3 * Math.max(0, Math.min(30, a1 - 12)); T.pauR.a += (p0 - T.pauR.a) * up;   // Oberarm kommt hoch: die Platte kippt mit, der Arm bleibt unter ihrer Kante
  T.tsh = {p:[0, 0], P:[0, 0], a:0, sx:1 - g('tsr'), sy:1 - g('tsr')};   // Dornen der oberen Schildkante, weichen im Eid dem gesenkten Haupt
  R.a = c.dro ? g('ha') : R.a; T.shield = {p:J.haL, P:T.handL.P, a:T.handL.a}; delete T.handL; delete T.elbL;
  T.tab = skirt(64, 157, 99, g('hx'), g('hy'), g('cloth') * .7);
  const cp = [[40, 57], [64, 55], [86, 57]]; cp.forEach((p, i) => { T['cape' + i] = {p, P:on(H, p), a:H.a * .3, sy:Math.max(.2, (152 - on(H, p)[1]) / (152 - p[1])) + g('lift'), sx:1 + g('spread'), k:-g('cape') * [1, .7, .9][i] + (c.cw ? c.cw[i] : 0)}; });
  const gr = g('gr'), gro = g('gro'); VN.forEach((v, i) => { const q = Math.max(.03, Math.min(1, gr * 1.35 - i * .07)), m = i ? 1 : -1, cu = (1 - q) * 46 * m; chain(T, T.shield, 'v' + i, v.map(x => x.p), [cu * .3 + Math.sin(c.t * 2.6 + i) * 2.4, cu + Math.sin(c.t * 3 + i * 1.7) * 4.5, cu + Math.sin(c.t * 3.4 + i * 2.1) * 7], q); [0, 1, 2].forEach(j => T['v' + i + j].op = q < .12 ? 0 : gro); });
  T.gold = {op:g('gold')}; T.goldb = {op:1 - g('god')}; T.eye = {op:c.eye == null ? 1 : 1 + c.eye}; T.dust = {p:HB, P:[HB[0] + g('dux'), HB[1]], a:0, sx:.4 + g('dus'), sy:.4 + g('dus') * .9, op:g('duo')}; T.ring = {p:[HB[0], 156], P:[HB[0], 156], a:0, sx:.2 + g('rs'), sy:.2 + g('rs'), op:g('ro')}; T.crk = {p:[HB[0], 156], P:[HB[0] + g('cx'), 156], a:0, sx:.15 + g('cs'), sy:1, op:g('co')};
  return T; }
const W = Math.PI * 2;
const FIG = {key:'templar', T:4, J, solve, svg, arms:1,
  breath(c, k){ const s = Math.sin(c.ph * W), b = (1 - Math.cos(c.ph * W)) / 2; c.hy = (c.hy || 0) - .25 * b * k; c.ts = (c.ts || 0) + .016 * b * k; c.sur = (c.sur || 0) + .55 * b * k; c.sul = (c.sul || 0) + .35 * b * k; c.hdy = (c.hdy || 0) + .3 * b * k; c.hd = (c.hd || 0) + .9 * Math.sin(c.ph * W - .9) * k; c.tw = (c.tw || 0) + .35 * s * k;
    c.cw = [0, 1, 2].map(i => (1.5 + (i === 0 ? .7 : 0)) * Math.sin(c.ph * W - .8 - i * .7) * k); c.gold = (c.gold || 0) + (.12 + .16 * b) * k; },
  lag:{cape:{src:c => (c.hx || 0) + (c.tw || 0) * .8, w:7, z:.34, g:1.5}, cloth:{src:c => (c.hx || 0), w:9, z:.4, g:1.1}},
  clips:{}};
const C_ = FIG.clips;
/* Ruhe 1: hebt den Hammer mit dem ganzen Koerper und setzt ihn schwer auf, Gold laeuft durch die Risse */
C_.slam = {D:3.4, ev:[[1.52, 'thud']], tr:{
  hy:[[0, 0], [.45, 2.4], [1.1, -1.2, 's'], [1.36, -1.6], [1.52, 4.4, 'i'], [1.75, 3], [2.5, 2.4], [3.2, 0]], hx:[[0, 0], [.45, 1.6], [1.15, 3], [1.4, 3], [1.54, -2.4, 'i'], [2.4, -1.6], [3.2, 0]],
  tw:[[0, 0], [.45, -3.6], [1.15, 5.4, 's'], [1.36, 6], [1.52, -5.4, 'i'], [1.75, -3.6], [2.5, -3], [3.2, 0]], hd:[[0, 0], [.45, -5], [1.15, 4], [1.38, 3], [1.56, -5, 'i'], [2.4, -5], [3.2, 0]],
  ry:[[0, 0], [.42, 0], [1.15, -21, 's'], [1.36, -22.6], [1.52, 0, 'i'], [1.62, -1.6, 'o'], [1.72, 0, 'i'], [3.4, 0]], rx:[[0, 0], [.42, 0], [1.15, -9, 's'], [1.36, -9], [1.52, 0, 'i'], [3.4, 0]], ra:[[0, 0], [.42, 0], [1.15, 12, 's'], [1.36, 14], [1.52, 0, 'i'], [1.62, 1, 'o'], [1.72, 0], [3.4, 0]],
  gold:[[0, 0], [1.3, .2], [1.56, .9], [2.2, .7], [3.3, 0]], eye:0,
  dus:[[1.5, 0], [2.3, .95, 'o'], [3.4, .95]], duo:[[1.5, 0], [1.54, .75], [2.3, 0], [3.4, 0]], rs:[[1.5, 0], [2.3, 1.1, 'o'], [3.4, 1.1]], ro:[[1.5, 0], [1.54, .9], [2.3, 0], [3.4, 0]], cs:[[1.5, 0], [1.72, .9, 'o'], [3.4, .9]], co:[[1.5, 0], [1.54, 1], [2.5, .8], [3.2, 0], [3.4, 0]]}};
/* Ruhe 2: Dornenwall. Zieht den Schild hoch und stemmt sich dagegen, leuchtende Ranken wachsen hinter dem Rand hervor, dann rammt er ihn auf den Boden und sie schnellen zurueck */
C_.thorns = {D:5, ev:[[1, 'grow'], [3.62, 'thud']], tr:{
  hx:[[0, 0], [.5, 2.2], [1.1, -3.2, 's'], [3, -3.4], [3.36, -4.4], [3.62, 3.4, 'i'], [4, 2.2], [4.8, 0]], hy:[[0, 0], [.5, 3], [1.1, 1.2, 's'], [3, 1.6], [3.36, -.6], [3.62, 5, 'i'], [3.85, 3.2, 'o'], [4.8, 0]],
  tw:[[0, 0], [.5, 4], [1.1, -5.4, 's'], [3, -5.8], [3.36, -7.6], [3.62, 6.4, 'i'], [4, 4], [4.8, 0]], hd:[[0, 0], [.5, 3], [1.2, 2, 's'], [1.9, 8], [2.5, -1], [3.1, 0], [3.36, 4], [3.66, -3, 'i'], [4.8, 0]], hdx:[[0, 0], [1.2, 0], [1.7, 1.6], [2.3, 1.6], [2.8, 0], [5, 0]],
  ly:[[0, 0], [.5, 0], [1.1, -12, 's'], [3, -12.4], [3.36, -16], [3.62, 0, 'i'], [3.72, -1.4, 'o'], [3.82, 0, 'i'], [5, 0]], lx:[[0, 0], [.5, 0], [1.1, 3, 's'], [3, 3], [3.36, 2], [3.62, 0, 'i'], [5, 0]], la:[[0, 0], [.5, 0], [1.1, -7, 's'], [2, -5.6], [3, -7], [3.36, -9], [3.62, 0, 'i'], [5, 0]],
  gr:[[0, 0], [.9, 0], [2, 1, 'o'], [3.4, 1], [3.72, .02, 'i'], [5, 0]], gro:[[0, 0], [.9, 0], [.96, 1], [3.66, 1], [3.74, 0], [5, 0]], gold:[[0, 0], [.8, .1], [1.5, .85], [2.2, .55], [2.9, .8], [3.6, 1], [4.8, 0]], eye:0,
  dus:[[3.6, 0], [4.4, .85, 'o'], [5, .85]], duo:[[3.6, 0], [3.64, .7], [4.4, 0], [5, 0]], dux:92, cs:[[3.6, 0], [3.8, .55, 'o'], [5, .55]], co:[[3.6, 0], [3.64, 1], [4.3, .7], [4.8, 0], [5, 0]], cx:92}};
/* Ruhe 3: Eid. Senkt das Haupt hinter dem Schild, die Risse gluehen auf, dann richtet er sich ruhig auf */
C_.oath = {D:4.4, ev:[[1.5, 'glow']], tr:{ tsr:[[0, 0], [.25, 0], [.7, 1, 's'], [2.5, 1], [3, 0, 'b'], [4.4, 0]],
  hy:[[0, 0], [.9, 4.4, 's'], [2.2, 4.8], [3, .3, 's'], [3.4, .3], [4.2, 0]], hx:[[0, 0], [.9, 2.4, 's'], [2.2, 2.6], [3, .8, 's'], [4.2, 0]],
  tw:[[0, 0], [.9, 6.4, 's'], [2.2, 7], [3, -1, 's'], [3.4, -.8], [4.2, 0]], hd:[[0, 0], [1, 9, 's'], [2.2, 10], [3, -6, 's'], [3.5, -4], [4.2, 0]], hdy:[[0, 0], [1, 1.8], [2.2, 2], [2.75, 0], [4.4, 0]],
  gold:[[0, 0], [1, .5], [1.5, .9], [1.9, .45], [2.4, 1], [3, 1], [4.2, 0]], eye:[[0, 0], [.9, 0], [1.1, -.75], [2.2, -.75], [2.6, 0], [4.4, 0]]}};
/* Tod: Treffer, der Hammer entgleitet und kippt um, er sinkt auf ein Knie, dann auf beide, das Haupt faellt gegen den stehenden Schild, Gold und Augen erloeschen */
C_.death = {D:3.6, hold:true, calm:[[0, 0], [1.4, 1]], ev:[[1, 'thud'], [1.3, 'clank'], [2.3, 'thud']], tr:{
  hx:[[0, 0], [.18, -4, 'o'], [.55, -2.6], [1, 3, 'i'], [1.6, 2], [2.3, .6, 'i'], [2.6, 1]], hy:[[0, 0], [.18, .8, 'o'], [.55, 1], [1, 20, 'i'], [1.12, 18.6, 'o'], [1.75, 17], [2.3, 25.6, 'i'], [2.46, 24.6, 'o'], [2.7, 25]],
  tw:[[0, 0], [.18, -7, 'o'], [.55, -5], [1, 5, 'i'], [1.2, 3], [1.75, 0], [2.3, 10, 'i'], [2.46, 8.4], [2.8, 9.4]], hd:[[0, 0], [.18, -12, 'o'], [.6, -8], [1, 6], [1.2, 11], [1.75, -4], [1.9, -4], [2.34, 16, 'i'], [2.5, 12], [2.9, 15]], hdy:[[0, 0], [1.75, 0], [2.34, 4.6, 'i'], [3.6, 5]], hdx:[[0, 0], [1.75, 0], [2.34, -4.4], [3.6, -4.4]],
  frx:[[0, 0], [.55, 0], [1, 20, 'i'], [3.6, 20]], fry:[[0, 0], [.55, 0], [.9, -7, 'i'], [1, -6.4], [3.6, -6.4]], fra:[[0, 0], [.55, 0], [1, -40, 'i'], [3.6, -40]],
  rx:[[0, 0], [.2, -5], [.5, -4], [1, 6, 'i'], [1.7, 9], [2.3, 7, 'i'], [2.46, 5], [3.6, 6]], ry:[[0, 0], [.2, -8], [.5, -2], [1, 24, 'i'], [1.7, 22], [2.3, 31, 'i'], [2.46, 30], [3.6, 30.6]], pfr:[[0, 0], [.3, 0], [.5, 1], [3.6, 1]], ha:[[0, 0], [.4, 12], [1, 24], [2.3, -8], [3.6, -8]],
  dro:[[0, 0], [.3, 1, 'h'], [3.6, 1]], ma:[[0, 0], [.3, 0], [.55, 4], [1.28, 91, 'i'], [1.4, 86, 'o'], [1.52, 90, 'i'], [3.6, 90]], mx:[[0, 0], [.3, 0], [1.28, -8], [3.6, -8]], my:[[0, 0], [.3, 0], [1.28, -18, 'i'], [3.6, -18]],
  ly:[[0, 0], [.18, -1.6], [.4, 0, 'i'], [3.6, 0]], la:[[0, 0], [.18, -3], [.4, 0, 'i'], [2.3, 0], [2.42, 2, 'o'], [2.7, 1.2], [3.6, 1.2]],
  gold:[[0, 0], [.1, .8], [.5, .1], [.7, .6], [1.2, .05], [1.6, .5], [2.4, 0], [3.6, 0]], god:[[0, 0], [1.6, 0], [2.6, .68], [3.6, .68]], eye:[[0, 0], [1.2, 0], [1.35, -.7], [1.5, -.2], [1.9, -.1], [2.4, -1], [3.6, -1]]},
  fn(c, t){ const d = t > 1 ? Math.min(1, (t - 1) / .9) : 0; c.dux = 32; c.dus = (1 - Math.pow(1 - d, 3)) * 1.1; c.duo = d > 0 && d < 1 ? .7 * (1 - d) : 0; }};
const art = reg(FIG); if(typeof window !== 'undefined') (window.HR_ART = window.HR_ART || {}).templar = art;
/* Dornen-Stufe setzen. o.now = ohne Bewegung (Neuaufbau). Mehrstufige Spruenge laufen in einem Zug, gestaffelt; zurueck ziehen sie sich beschleunigt in die Platte. */
HR.templarThorns = (svg, st, o = {}) => { if(!svg) return 0; st = Math.max(0, Math.min(4, st | 0)); const old = +svg.dataset.thorn || 0; if(st === old && !o.now) return 0; svg.dataset.thorn = st; svg.querySelectorAll('[data-hp^="v"]').forEach(e => { e.style.visibility = st > 2 ? 'hidden' : ''; });   /* ab Stufe 3 keine Ranken im Dornenwall, nur Stacheln */ const up = st > old, now = o.now || HR.still(); let end = 0, m = 0;
  svg.querySelectorAll('.pl-th').forEach(e => { const to = st ? +e.dataset.th.split(',')[st - 1] : 0, run = e._a; let from = e._s || 0; if(run){ if(run.playState !== 'finished'){ const cs = getComputedStyle(e), q = e.dataset.o ? [0, cs.opacity] : cs.transform.match(/matrix\(([-\d.e]+)/); if(q) from = +q[1]; } run.cancel(); e._a = null; } e._s = to; if(to === from) return;
    const S = e.dataset.o ? v => ({opacity:v}) : v => ({transform:`scale(${n(v)})`}); Object.assign(e.style, S(to)); if(now){ e.style.display = to ? '' : 'none'; return; }
    e.style.display = ''; const dn = +e.dataset.dn, d = isNaN(dn) ? (m++ % 6) * 28 : (up ? 140 + dn * 110 : (1 - dn) * 60), D = up ? isNaN(dn) ? 420 : 620 : 260; end = Math.max(end, d + D);
    const a = e._a = e.animate(up ? [{...S(from), easing:'cubic-bezier(.2,.7,.3,1)'}, {...S(to * 1.07), offset:.64, easing:'ease-in-out'}, S(to)] : [{...S(from), easing:'cubic-bezier(.5,0,.9,.5)'}, S(to)], {duration:D, delay:d, fill:'backwards', id:'st'});
    a.onfinish = () => { if(e._a === a){ e._a = null; if(!to) e.style.display = 'none'; } }; });
  return end; };
HR.templarThornStage = v => v >= 60 ? 4 : v >= 30 ? 3 : v >= 15 ? 2 : v >= 5 ? 1 : 0;
/* Tod: die Dornen ziehen sich beim ersten Treffer zurueck, bevor das Haupt auf den Schild faellt */
const play0 = HR.play; HR.play = (svg, name, o = {}) => { const ms = play0(svg, name, o); if(name === 'death' && svg && svg.dataset.hr === 'templar') HR.templarThorns(svg, 0, {now:o.end}); return ms; };
})();
