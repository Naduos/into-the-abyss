/* === 08.12. Gegnerbilder-Rework Teil 3B (Note-3-Grenzfälle): Candle Imp und Citadel-Gegner (Duelisten, Herald, Blood Acolyte seit 23.12. in rework_1223*.js),
   Blood Acolyte, Oilcan Mechanic, Boiler Imp, Piston Brute, Rust Alchemist.
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208E auf 0 -> altes Bild. Stil wie Steingolems / Steam Dreadnought / Bones / Imp
   (Regel 17b): dunkle Kontur, Schattenseite, Verläufe in 2–3 Stufen, ausgearbeitete Formen, sehr dezenter Glanz (Regel 1b),
   schmale Augen statt Kulleraugen, Nase mittig zwischen den Augen. Identität, Farben, Größen und Gimmicks bleiben:
   Phantom-Runde (halb durchsichtig, Nebelbeine), Riss in der Brust = Exposed, Kerzenflammen um den Hausherrn, Kerze brennt/erloschen.
   Maße und Animations-Gruppen wie bisher: EBA-Bilder (pv 'arm'/'back'), Citadel-Körper (<g class="cwpn cw-…"> mit gleichem Drehpunkt),
   Blood Acolyte als EA2-Körper (Kelch an der vorderen Hand). Eingehängt in ev2/c30.py nach rework_1208d.js (sonst nach rework_1208c.js). */
const REWORK_1208E = {candleimp:0, boilerimp:0, pistonbrute:1};
(() => {
const {pv, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, shade, line, shadow, glow, svg, uid, teeth} = EBA;
const grp = (c, s, p) => EA2.grp(c, s, p);
/* Glanz sehr dezent (Regel 1b) */
const hl = (d, op = .3, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const PF = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
/* schmales Auge (Mandel), Lichtpunkt oben links; rot = Neigung (innen tiefer = böse) */
const neye = (x, y, rot, col, s = 1, pupil = '#1a0e14') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})"><ellipse rx="7" ry="4.6" fill="${col}" opacity=".22"/>`
  + `<path d="M-5 .5 Q0 -3.6 5 .5 Q0 3.2 -5 .5Z" fill="${col}" stroke="${OL}" stroke-width="1.1"/><ellipse cx=".2" cy=".4" rx="1.3" ry="1.7" fill="${pupil}" opacity=".75"/>`
  + `<circle cx="-1.6" cy="-.5" r=".7" fill="#fff" opacity=".85"/></g>`;
/* Nase mittig zwischen den Augen: Nasenwurzel auf Augenhöhe (x, y), Länge l */
const nose = (x, y, l, col, sw = 1.1) => P(`M${n(x - 1)} ${n(y)} Q${n(x - 1.6)} ${n(y + l * .6)} ${n(x - 2.8)} ${n(y + l * .85)} Q${n(x)} ${n(y + l * 1.08)} ${n(x + 2.8)} ${n(y + l * .85)} Q${n(x + 1.6)} ${n(y + l * .6)} ${n(x + 1)} ${n(y)}Z`, col, sw);
const svgW = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">${body}</svg>`;
const old = {};   // alte Bilder (für Vergleich)

/* ====================================================================================================
   Candle Imp (112×124, Boden 118): Wachs-Kobold statt Kerzen-Blob. Gebückter Wachskörper mit Laufnasen, Gesicht ins Wachs
   geschnitzt (schwere Brauen, schmale Glutaugen, Nase mittig, gezacktes Maul mit Glut), Docht mit Flamme auf dem Kopf (Gimmick),
   Messing-Kerzenteller mit Fingerring um die Hüfte, kleine Fledermausflügel, Krallenhände. Erloschen: graues Wachs, Rauch. */
const rwCandle = (st = {}) => { const id = uid('ci3', st), out = st.out;
  const WX = out ? '#cfccd6' : '#f2e0b8', WM = out ? '#a09eac' : '#dcc08a', WD = out ? '#62606e' : '#9a7444', EY = out ? '#9a9aae' : '#ffc83a';
  const d = defs(lg(id + 'w', lt(WX, .35), WX, false, WD) + lg(id + 'wv', lt(WX, .2), WM) + lg(id + 'wg', '#7a2a3a', '#2a0a14') + glowG(id + 'fg', '#ffb02a', .85)
    + glowG(id + 'eg', EY, .7) + lg(id + 'gd', '#f4d070', '#8a6014') + rg(id + 'mo', out ? '#3a3440' : '#ff8a2a', out ? '#140e18' : '#5a1408', .5, .3, .8));
  const W = `url(#${id}w)`, GD = `url(#${id}gd)`;
  /* Flügel: Arm + Fingerknochen + Haut */
  const wing = mr => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(112 - +x)} ${y}`) : s;
    return P(X('M44 56 Q32 42 16 38 Q20 44 17 50 Q24 50 25 56 Q31 55 33 62 Q38 60 44 64Z'), `url(#${id}wg)`, 1.7)
      + line(X('M16 38 L25 56 M16 38 L33 62'), '#9a4a5a', .9, .7) + limb(X('M44 56 Q32 42 16 38'), 1.6, out ? '#5a5060' : '#6a2a3a'); };
  /* Beine (kurz, Krallen) */
  const legs = limb('M48 100 Q44 108 46 114', 5, WD) + limb('M64 100 Q68 108 66 114', 5, mix(WD, '#000', .2))
    + P('M40 117 L44 112 L50 113 L50 117Z', WD, 1.1) + P('M72 117 L68 112 L62 113 L62 117Z', mix(WD, '#000', .2), 1.1);
  /* Körper: eine dicke Kerzensäule (oben Kopf), leicht schief heruntergebrannt, Wachs-Laufnasen */
  const body = P('M39 30 Q56 24 73 30 L76 92 Q66 100 56 100 Q46 100 36 92Z', W, 2.2)
    + PF('M64 28 Q72 29 73 30 L76 92 Q70 97 64 99 Q70 64 64 28Z', mix(WD, '#000', .25), .3)
    + P('M38 58 Q40 72 39 80 Q37 82 36 78 Q36 66 37 58Z', `url(#${id}wv)`, 1) + P('M73 56 Q75 72 74 82 Q72 84 71 80 Q71 68 72 56Z', `url(#${id}wv)`, 1)
    + line('M46 66 Q50 80 48 92 M62 68 Q60 84 62 94 M54 62 Q55 72 54 80', WD, .9, .45) + hl('M42 62 Q41 50 42 40', .4);
  /* Kerzenteller um die Hüfte mit Fingerring */
  const dish = P('M28 90 Q56 82 84 90 L82 97 Q56 105 30 97Z', GD, 1.8) + P('M30 97 Q56 105 82 97 L80 100 Q56 108 32 100Z', '#7a5010', 1.2)
    + `<path d="M82 92 Q96 88 97 96 Q96 104 84 101" stroke="${OL}" stroke-width="4.2" fill="none"/><path d="M82 92 Q96 88 97 96 Q96 104 84 101" stroke="#e0b450" stroke-width="2" fill="none"/>`
    + hl('M34 90 Q46 86 58 86', .35) + P('M40 96 Q41 101 40 104 Q38 101 39 96Z', WX, .9);
  /* Kopf = oberes Kerzenende: geschmolzener Rand mit Laufnasen, Wachs-Spitzen, ins Wachs geschnitztes Gesicht */
  const head = P('M38 30 Q38 20 56 18 Q74 20 74 30 L73 36 Q71 40 70 34 Q68 44 66 36 Q64 40 62 34 Q58 38 56 33 Q52 40 50 34 Q47 44 45 34 Q42 40 39 36Z', lt(WX, .25), 1.6)
    + E(56, 24, 14, 4, `url(#${id}wv)`, 1.1) + PF('M64 19 Q74 22 74 30 L73 36 Q71 40 70 34 Q69 38 67 36 Q70 26 64 19Z', mix(WD, '#000', .2), .25)
    + P('M38.6 26 L33 16 L42 22Z', lt(WX, .1), 1.2) + P('M73.4 26 L79 16 L70 22Z', WM, 1.2)
    + P('M42 44 Q48 40 54.6 43.4 L54.2 45.8 Q48 43.4 42.6 46.6Z', WD, 1) + P('M70 44 Q64 40 57.4 43.4 L57.8 45.8 Q64 43.4 69.4 46.6Z', WD, 1)
    + (out ? '' : glow(49, 48, 6, id + 'eg') + glow(63, 48, 6, id + 'eg')) + neye(49, 48.4, 10, EY, .64, '#2a1006') + neye(63, 48.4, -10, EY, .64, '#2a1006')
    + nose(56, 46.6, 7.6, WM, 1)
    + (out ? P('M49 60 Q56 58 63 60 Q56 62 49 60Z', '#2a2430', 1.1)
      : P('M46.6 57.4 Q56 54 65.4 57.4 Q63 64.6 56 65 Q49 64.6 46.6 57.4Z', `url(#${id}mo)`, 1.3) + P('M48.6 57.6 l1.6 2.8 l1.4 -2.4 M63.4 57.6 l-1.4 2.8 l-1.6 -2.4', '#fff2dc', .7)
        + PF('M53.6 56.6 l1.2 2 l1.2 -2Z M56.8 56.6 l1.2 2 l1 -2Z', '#fff2dc', .9))
    + line('M44 64 Q47 68 52 69 M68 64 Q65 68 60 69', WD, .9, .5);
  /* Docht + Flamme (Gimmick) bzw. Rauch */
  const wick = line('M56 22 Q55 15 57 10', '#2a1a10', 2.2);
  const flame = out ? [0, 1, 2].map(i => `<path d="M57 ${7 - i * 9} q${6 - i * 2} -4 0 -8 q-6 -4 1 -8" stroke="#a8a8b8" stroke-width="${2.2 - i * .5}" fill="none" opacity="${.75 - i * .2}" stroke-linecap="round"/>`).join('')
    : glow(57, 0, 20, id + 'fg') + P('M57 -14 Q47 -2 50 5 Q53 11 57 11 Q62 11 64 5 Q67 -2 57 -14Z', '#ff9a1a', 1.6)
      + PF('M57 -5 Q52 1 54 6 Q57 9 60 5 Q62 -1 57 -10Z', '#fff2a0') + PF('M57 -1 Q55.4 3 57 6 Q58.6 3 57 -1Z', '#ffffff', .8);
  /* Arme mit Krallenhänden */
  const hand = (x, y, mr) => P(`M${x - 3} ${y - 3} Q${x + 3} ${y - 4} ${x + 4} ${y} Q${x + 2} ${y + 4} ${x - 3} ${y + 3}Z`, WX, 1.1)
    + P(`M${x - 3} ${y - 2} l-3 -2 l1 3 M${x - 3} ${y + 1} l-4 0 l3 2`, 'none', .9);
  const backArm = limb('M72 64 Q82 72 84 80', 4, mix(WD, '#000', .15)) + hand(85, 81, 1);
  const frontArm = limb('M40 64 Q30 70 26 78', 4.2, WM) + hand(25, 79, 0);
  return svgW(112, 124, d + shadow(56, 118, 20, 3) + '<g transform="translate(5.6 11.8) scale(.9)">' + wing(0) + wing(1) + legs + grp('ewb', backArm, [72, 64]) + body + dish + grp('edp', head, [56, 44]) + wick + flame + grp('ewf', frontArm, [40, 64]) + '</g>');
};

/* ====================================================================================================
   Citadel (Rahmen -2 -12 124 162, Boden 146). Waffe/Arm als <g class="cwpn cw-…"> mit gleichem Drehpunkt wie bisher. */
const BR = ['#ffe8a0', '#e0a845', '#a8702c', '#5e3a18'], CU = ['#f8b080', '#d0703e', '#8a4224', '#4a2014'], AG = ['#f4f6fa', '#b8bec8', '#6a7080', '#343844'];
const U = (id, k) => `url(#${id}${k})`;
const cdefs = id => lg(id + 'b', BR[0], BR[1], false, BR[3]) + lg(id + 'bv', BR[0], BR[2]) + lg(id + 'c', CU[0], CU[1], false, CU[3]) + lg(id + 's', AG[0], AG[1], false, AG[3])
  + lg(id + 'k', '#5a5e6a', '#1e2028') + lg(id + 'w', '#8a5232', '#5a2e18', false, '#2e140a') + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8);
const WP = (s, kind, x, y) => `<g class="cwpn cw-${kind}" style="transform-origin:${x}px ${y}px">${s}</g>`;
const rivets = (pts, col = BR[0], r = 1.6) => pts.map(([x, y]) => C(x, y, r, col, .9)).join('');
const puff = (x, y, r, fill, op = .85) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, fill, 1.4, ` opacity="${op}"`)).join('');
const risePuff = (x, y, r, fill, dur, delay = 0) => `<g opacity="0">${puff(x, y, r, fill, .9)}<animateTransform attributeName="transform" type="translate" values="0 0;-6 -26" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
const ani = st => st.anim !== 0;
const anim = (a, s) => a ? s : '';
const bob = (a, dy = 1.5, dur = 2) => anim(a, `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-dy};0 0" dur="${dur}s" repeatCount="indefinite"/>`);
const blink = (a, dur = 1.6, lo = .55) => anim(a, `<animate attributeName="opacity" values="1;${lo};1" dur="${dur}s" repeatCount="indefinite"/>`);
const csh = (x = 60, rx = 40) => shadow(x, 146, rx, 6);

/* ---------- Piston Brute (Berserker): gebückter Dampf-Schläger. Kesselbrust aus Panzerplatten mit Feuerrost und Manometer,
   zwei Schlote mit Rauch, kleiner Helmkopf mit Sehschlitzen und Nasensteg, Kolbenarme mit Hydraulik, Panzerfäuste, schwere Beine. */
const rwPiston = (st = {}) => { const id = uid('cpb3', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'g', '#8a9aa6', '#4a5862', true, '#222a32') + lg(id + 'gh', '#7a8a96', '#2e3840', false) + lg(id + 'gd', '#5a6670', '#262e36')
    + glowG(id + 'fg', '#ff7a2a', .8) + rg(id + 'fu', '#fff0a0', '#ff5a10', .45, .45, .75) + rg(id + 'so', '#6a6268', '#24202a', .4, .35, .8) + rg(id + 'dl', '#fffaf0', '#d8d0c0', .4, .35, .8));
  const G = U(id, 'g'), GD = U(id, 'gd');
  const chim = (x, y, h, dl) => P(`M${x} ${y} L${x + 10} ${y} L${x + 9} ${y + h} L${x + 1} ${y + h}Z`, U(id, 'k'), 1.6) + line(`M${x + 2} ${y + 4} V${y + h - 2}`, '#8a8e98', 1, .35)
    + P(`M${x - 2} ${y - 5} L${x + 12} ${y - 5} L${x + 11} ${y + 1} L${x - 1} ${y + 1}Z`, U(id, 'c'), 1.4)
    + (a ? risePuff(x + 5, y - 10, 5, U(id, 'so'), 2.2, dl) : puff(x + 5, y - 11, 5, U(id, 'so'), .85));
  const piston = (x0, y0, x1, y1, w, far) => { const mx = n(x0 + (x1 - x0) * .5), my = n(y0 + (y1 - y0) * .5);
    return limb(`M${x0} ${y0} L${mx} ${my}`, w + 4, far ? GD : G) + line(`M${x0} ${y0} L${mx} ${my}`, OL, 1, .4)
      + limb(`M${n(x0 + (x1 - x0) * .42)} ${n(y0 + (y1 - y0) * .42)} L${x1} ${y1}`, w * .5, '#d8dce4') + line(`M${n(x0 + (x1 - x0) * .45)} ${n(y0 + (y1 - y0) * .45)} L${x1} ${y1}`, '#fff', 1, .3)
      + P(`M${mx - w * .7} ${my - 2} h${w * 1.4} v4 h${-w * 1.4}Z`, U(id, 'c'), 1.2)
      + C(x0, y0, w * .85, U(id, 'c'), 1.8) + C(x0, y0, w * .35, CU[3], .8); };
  const fist = (x, y, s, far) => { const F = far ? GD : G;
    return P(`M${x - 13 * s} ${y - 13 * s} Q${x} ${y - 17 * s} ${x + 13 * s} ${y - 13 * s} L${x + 14 * s} ${y + 6 * s} Q${x} ${y + 12 * s} ${x - 14 * s} ${y + 6 * s}Z`, F, 2)
      + P(`M${x - 14 * s} ${y + 1 * s} Q${x} ${y + 5 * s} ${x + 14 * s} ${y + 1 * s} L${x + 14 * s} ${y + 6 * s} Q${x} ${y + 12 * s} ${x - 14 * s} ${y + 6 * s}Z`, far ? '#2a323a' : U(id, 'gh'), 1.6)
      + line(`M${x - 5 * s} ${y + 3 * s} V${y + 10 * s} M${x + 3 * s} ${y + 3 * s} V${y + 10 * s}`, OL, 1.1, .6)
      + rivets([[x - 9 * s, y - 8 * s], [x, y - 10 * s], [x + 9 * s, y - 8 * s]], BR[1], 1.2) + (far ? '' : hl(`M${x - 10 * s} ${y - 9 * s} Q${x - 4 * s} ${y - 13 * s} ${x + 4 * s} ${y - 13 * s}`, .35)); };
  const backArm = piston(100, 60, 110, 112, 10, 1) + fist(108, 126, .85, 1);
  const leg = (hx, kx, ax, far) => { const F = far ? GD : G;
    return P(`M${hx - 10} 106 L${hx + 10} 106 L${kx + 8} 124 L${kx - 8} 124Z`, F, 2) + line(`M${hx + 6} 108 L${kx + 5} 124`, '#d8dce4', 2.2, .7)
      + C(kx, 126, 7, U(id, 'c'), 1.8) + C(kx, 126, 2.4, CU[3], .8)
      + P(`M${kx - 7} 130 L${kx + 7} 130 L${ax + 7} 138 L${ax - 7} 138Z`, F, 1.8)
      + P(`M${ax - 12} 137 L${ax + 10} 136 L${ax + 12} 146 L${ax - 14} 146Z`, U(id, 'k'), 1.6) + line(`M${ax - 12} 141 H${ax + 11}`, '#8a8e98', 1, .4); };
  const legs = leg(88, 94, 93, 1) + leg(62, 56, 52, 0);
  /* Kesselbrust */
  const torso = P('M28 54 Q34 30 72 28 Q108 28 114 56 Q114 88 98 110 Q80 116 58 112 Q38 92 28 54Z', G, 2.6)
    + PF('M96 32 Q112 42 114 58 Q114 88 98 110 L88 112 Q106 72 96 32Z', '#0e1418', .38)
    + line('M32 66 Q70 58 112 66 M40 92 Q72 98 104 92', OL, 1.4, .55) + line('M33 67.4 Q70 59.4 111 67.4', '#c8d2da', .8, .3)
    + rivets([[36, 64], [50, 61], [64, 59.6], [78, 59.6], [92, 61], [106, 64], [46, 93], [60, 96], [86, 96], [100, 93]], BR[1], 1.3)
    + P('M54 70 L86 70 L84 92 L56 92Z', U(id, 'k'), 1.8) + glow(70, 81, 20, id + 'fg')
    + [60, 66, 72, 78].map(x => line(`M${x} 73 V89`, OL, 2.6) + `<path d="M${x + 3} 73 V89" stroke="url(#${id}fu)" stroke-width="2.4"/>`).join('')
    + `<g>${PF('M57 88 h26 v2 h-26Z', '#ffd060', .7)}${blink(a, 1.1, .3)}</g>`
    + C(96, 46, 7.4, U(id, 'b'), 1.6) + C(96, 46, 5.4, U(id, 'dl'), .9) + line('M96 46 L99.6 42.6', '#c8302a', 1.2) + C(96, 46, 1, OL, 0)
    + P('M40 42 Q58 32 80 32 L80 38 Q58 38 42 48Z', U(id, 'c'), 1.4) + hl('M36 50 Q44 38 60 34', .35, 1.1);
  /* Kopf: Helm mit Sehschlitzen, Nasensteg mittig, Kiefergitter */
  const head = P('M22 56 Q20 38 37 36 Q52 38 52 54 L50 66 Q38 72 25 66Z', G, 2.2) + PF('M44 38 Q52 44 52 54 L50 66 Q46 68 42 69 Q50 54 44 38Z', '#0e1418', .35)
    + P('M24 48 Q37 44 51 48 L50 55 Q37 52 25 55Z', '#16181e', 1.3)
    + glow(30, 51, 6, id + 'fg') + glow(45, 51, 6, id + 'fg') + P('M26.6 50.6 Q30.4 48.6 34 50.4 L33.6 52 Q30 51 27 52.4Z', '#ffb040', .6) + P('M48.4 50.6 Q44.6 48.6 41 50.4 L41.4 52 Q45 51 48 52.4Z', '#ffb040', .6)
    + P('M36 46 L39 46 L39.6 60 Q37.5 61.4 35.4 60Z', U(id, 'c'), 1.1)
    + P('M27 60 Q37.5 64 49 60 L48 67 Q37.5 71 28 67Z', '#2e363e', 1.2) + line('M30 62 V68 M34 63 V69.4 M41 63 V69.4 M45 62 V68', OL, .9, .6)
    + rivets([[27, 42], [47, 42]], BR[1], 1.1) + hl('M25 46 Q27 40 34 38.6', .35);
  const frontArm = piston(36, 64, 22, 114, 11) + fist(18, 128, 1);
  return d + csh(64, 48) + chim(80, 12, 22, 0) + chim(98, 20, 20, .9) + backArm + legs + torso + head + WP(frontArm, 'punch', 36, 64); };

/* ---------- Boiler Imp (Mage): roter Teufelskobold mit umgeschnalltem Kupferkessel als Bauch (Feuertür mit Glut, Nieten, Manometer),
   Dampfpfeife hinter dem Kopf, Hörner, spitze Ohren, schmale Glutaugen, Nase mittig, Reißzähne, Feuerball in der vorderen Klaue. */
const rwBoiler = (st = {}) => { const id = uid('cbi3', st), a = ani(st), RD = '#c0302a', RDd = '#6a1010';
  const d = defs(cdefs(id) + rg(id + 'r', '#ff7a5a', '#8a1a14', .4, .3, .85) + lg(id + 'rl', '#d84a3a', '#7a1410') + rg(id + 'em', '#fff6a0', '#ff4a0a', .5, .4, .7)
    + glowG(id + 'eg', '#ff8a1a', .85) + glowG(id + 'ye', '#ffd040', .7) + rg(id + 'dl', '#fffaf0', '#d8d0c0', .4, .35, .8) + lg(id + 'hn', '#f4e4c8', '#7a6040', false));
  const SK = U(id, 'r');
  const tail = `<path d="M84 122 Q106 126 106 106 Q106 96 112 92" stroke="${OL}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M84 122 Q106 126 106 106 Q106 96 112 92" stroke="${RD}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    + P('M109 84 L120 90 L110 97 L112 91Z', '#8a1a14', 1.3);
  const legs = limb('M52 122 Q44 130 48 140', 5.6, U(id, 'rl')) + limb('M74 122 Q82 130 76 140', 5.6, RDd)
    + P('M38 145 L44 138 L54 140 L53 145Z', '#2a0a08', 1.2) + P('M86 145 L80 138 L70 140 L71 145Z', '#1e0606', 1.2);
  const back = limb('M86 88 Q100 94 100 108', 4.4, RDd) + P('M96 106 l1 6 l2.4 -3 l2.4 3 l.4 -6Z', '#2a0a08', 1);
  /* Kessel-Bauch */
  const boiler = P('M38 84 Q62 76 86 84 L88 118 Q62 128 36 118Z', U(id, 'c'), 2.4) + PF('M76 81 Q86 84 86 84 L88 118 Q82 121 76 122 Q82 100 76 81Z', CU[3], .4)
    + P('M37 92 Q62 86 87 92 L87 97 Q62 91 37 97Z', U(id, 'b'), 1.3) + P('M36.6 110 Q62 116 87.4 110 L87.6 115 Q62 121 36.4 115Z', U(id, 'b'), 1.3)
    + rivets([[42, 93.6], [54, 91.4], [70, 91.4], [82, 93.6], [42, 113], [56, 115.6], [70, 115.6], [82, 113]], BR[0], 1)
    + glow(56, 104, 14, id + 'eg') + P('M47 99 Q56 97 65 99 L64 110 Q56 112 48 110Z', '#2a0806', 1.5)
    + [50, 54, 58, 62].map(x => line(`M${x} 100 V109.6`, U(id, 'em'), 1.6)).join('') + `<g>${PF('M48 106 Q56 108 64 106 L64 109 Q56 111 48 109Z', '#ffcc40', .7)}${blink(a, .9, .35)}</g>`
    + C(78, 102, 4.6, U(id, 'b'), 1.3) + C(78, 102, 3.2, U(id, 'dl'), .7) + line('M78 102 L80 99.6', '#c8302a', 1)
    + hl('M42 88 Q50 83 60 82', .35);
  /* Brust/Schultern über dem Kessel + Gurte */
  const chest = P('M44 66 Q62 58 80 66 Q86 76 84 86 Q62 80 40 86 Q38 76 44 66Z', SK, 2.2) + PF('M72 62 Q84 70 84 86 L78 84 Q80 72 72 62Z', RDd, .35)
    + line('M48 66 L44 90 M76 66 L80 90', '#3a2010', 3.4) + line('M48 66 L44 90 M76 66 L80 90', '#8a5a2a', 1.6);
  /* Dampfpfeife hinter dem Kopf */
  const whistle = P('M78 44 L86 44 L86 62 L78 62Z', U(id, 'b'), 1.5) + P('M75 38 L89 38 L89 44 L75 44Z', U(id, 'c'), 1.3) + P('M78 38 L86 38 L84 30 L80 30Z', U(id, 'b'), 1.3) + line('M78 50 H86', OL, 1, .5)
    + (a ? risePuff(82, 22, 5, U(id, 'st'), 1.6, 0) + risePuff(82, 22, 4, U(id, 'st'), 1.6, .8) : puff(82, 20, 5, U(id, 'st'), .8));
  /* Kopf: Hörner, spitze Ohren, schmale Augen, Nase, Reißzähne */
  const horn = (mr) => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(124 - +x)} ${y}`) : s;
    return P(X('M50 46 Q40 38 38 26 Q46 32 56 41Z'), U(id, 'hn'), 1.5) + line(X('M46 40 L48.6 38 M43 35 L45.6 33.6'), '#7a6040', .8, .8); };
  const head = horn(0) + horn(1) + P('M46 54 L33 48 L38 58 Q42 60 47 60Z', SK, 1.5) + P('M78 54 L91 48 L86 58 Q82 60 77 60Z', SK, 1.5)
    + P('M46 52 Q46 38 62 38 Q78 38 78 52 Q78 64 70 69 Q62 72 54 69 Q46 64 46 52Z', SK, 2.2) + PF('M71 41 Q79 47 77 57 Q75 66 68 69 Q75 56 71 41Z', RDd, .38)
    + glow(55, 53, 6, id + 'ye') + glow(69, 53, 6, id + 'ye') + neye(55, 53, 12, '#ffd040', .7, '#3a0a04') + neye(69, 53, -12, '#ffd040', .7, '#3a0a04')
    + P('M48.6 47.6 Q53 46 58.6 50.4 L58 52 Q53 49 49 50Z', OL, .9) + P('M75.4 47.6 Q71 46 65.4 50.4 L66 52 Q71 49 75 50Z', OL, .9)
    + nose(62, 52, 7, '#8a1a14', 1.1)
    + P('M53 62 Q62 66.6 71 62 Q68 68.6 62 69 Q56 68.6 53 62Z', '#2a0406', 1.2) + P('M54.8 62.8 l1.4 3 l1.4 -2.4 M69.2 62.8 l-1.4 3 l-1.4 -2.4', '#fff0d8', .7)
    + hl('M50 47 Q53 41 59 40', .35);
  const front = limb('M44 72 Q28 76 22 86', 4.6, U(id, 'rl')) + P('M17 80 L22 79 L26 84 L22 89 L16 89Z', '#5a1410', 1.2)
    + `<g>${glow(14, 78, 17, id + 'eg')}${C(14, 78, 6, U(id, 'em'), 1.2)}${PF('M14 70 Q10 75 12 78 Q14 76 15 78 Q18 74 14 70Z', '#ffe080', .85)}${blink(a, .6, .4)}</g>`;
  return d + csh(62, 32) + tail + back + legs + `<g>${whistle}${boiler}${chest}${head}${WP(front, 'throw', 44, 72)}${bob(a, 1.4, 1.2)}</g>`; };

/* ---------- Einschalten ---------- */
const CIT = {pistonbrute:rwPiston, boilerimp:rwBoiler};
for(const [k, f] of Object.entries(CIT)) if(REWORK_1208E[k]){ old[k] = EA2_BODY['cit_' + k]; EA2_BODY['cit_' + k] = () => ({svg:f({}), f:[30, 80], b:[90, 80], h:[60, 20], noHands:true}); }
const EB = {candleimp:rwCandle};
for(const [k, f] of Object.entries(EB)) if(REWORK_1208E[k]){ old[k] = EBA_ART[k]; EBA_ART[k] = f; }
/* falls die Bilder schon installiert sind (Ladereihenfolge): SVG-Einträge neu setzen */
for(const k of Object.keys(EB)) if(REWORK_1208E[k] && EBA_KEYS[k] && typeof SVG !== 'undefined' && SVG[EBA_KEYS[k]] !== undefined) try { SVG[EBA_KEYS[k]] = EBA_ART[k](); } catch(x){}
EBA.rw1208eOld = old;
})();
