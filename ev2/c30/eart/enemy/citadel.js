/* === Clockwork Citadel: 16 normale Gegner + Diener Drone (Design tools/biome_citadel.md 2+3, Entwurf tools/elite_art_draft/citadel_normals.js) ===
   Eingebaut 06.12. (Phase 2). Format wie EA2_BODY: Figur im Rahmen viewBox -2 -12 124 162, Boden y≈146, Blick nach links.
   Die Figuren nutzen die Elite-Helfer EBA (eart/elite/common.js, wird erst danach geladen) -> Aufbau erst beim ersten Aufruf (citArtInit).
   Waffe/Arm jeder Figur liegt in <g class="cwpn cw-…"> mit Drehpunkt -> Angriffs-Animation in ev2/c30/citadel_fx.js.
   Stil: flach, kräftige Farben, dunkle Kontur, Verläufe 2–3 Stufen, Glanz sehr dezent. st.anim === 0 schaltet SMIL ab. */
const CIT_ART = {};                                                   // Figuren je Key (Inhalt ohne <svg>), gefüllt beim ersten Aufruf
function citArtInit(){ if(CIT_ART._ok) return CIT_ART; CIT_ART._ok = 1;
const {OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, geye, teeth, spike, uid} = EBA;
/* Messing/Kupfer/Silber-Helfer (gleich wie im Citadel-Elite-Entwurf, hier eigenständig) */
const BR = ['#ffe8a0', '#e0a845', '#a8702c', '#5e3a18'], CU = ['#f8b080', '#d0703e', '#8a4224', '#4a2014'], AG = ['#f4f6fa', '#b8bec8', '#6a7080', '#343844'];
const U = (id, k) => `url(#${id}${k})`;
const cdefs = id => lg(id + 'b', BR[0], BR[1], false, BR[3]) + lg(id + 'bv', BR[0], BR[2]) + lg(id + 'c', CU[0], CU[1], false, CU[3]) + lg(id + 's', AG[0], AG[1], false, AG[3])
  + lg(id + 'k', '#5a5e6a', '#1e2028') + lg(id + 'w', '#8a5232', '#5a2e18', false, '#2e140a') + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8);
const gearD = (r, k, th) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, p = (rr, aa) => `${n(Math.cos(aa) * rr)} ${n(Math.sin(aa) * rr)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const spinA = (dur, dir = 1) => `<animateTransform attributeName="transform" type="rotate" from="0" to="${dir * 360}" dur="${dur}s" repeatCount="indefinite"/>`;
const gear = (x, y, r, k, fill, o = {}) => { const th = o.th || Math.max(2.2, r * .2), sw = o.sw ?? 1.6;
  return `<g transform="translate(${n(x)} ${n(y)})"><g>${P(gearD(r, k, th), fill, sw)}${o.hole === 0 ? '' : C(0, 0, r * .45, o.hole || '#2a1a10', sw * .8)}${C(0, 0, r * .22, o.hub || BR[0], sw * .7)}`
    + `${o.nohl ? '' : hl(`M${n(-r * .7)} ${n(-r * .3)} Q${n(-r * .6)} ${n(-r * .75)} ${n(-r * .2)} ${n(-r * .82)}`, .3, 1)}${o.spin ? spinA(o.spin, o.dir || 1) : ''}</g></g>`; };
const rivets = (pts, col = BR[0], r = 1.8) => pts.map(([x, y]) => C(x, y, r, col, 1)).join('');
const puff = (x, y, r, id, op = .85, col) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, col || `url(#${id}st)`, 1.6, ` opacity="${op}"`)).join('');
const risePuff = (x, y, r, id, dur, delay = 0, col) => `<g opacity="0">${puff(x, y, r, id, .9, col)}<animateTransform attributeName="transform" type="translate" values="0 0;-6 -26" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
const rod = (d, w) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#a8aeb8" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
  + `<path d="${d}" stroke="#4a4e5a" stroke-width="${w}" fill="none" stroke-dasharray="1.3 2.9" opacity=".85"/><path d="${d}" stroke="#fff" stroke-width="${n(w * .18)}" fill="none" opacity=".35" transform="translate(${n(-w * .22)} 0)"/>`;
const ani = st => st.anim !== 0;
CIT_ART.H = {OL, BR, CU, AG, gear, gearD, puff, rivets, P, C, E, defs, lg, rg, cdefs, U, limb, line};   // für Todes-Teile und Projektile (citadel_fx.js)
/* Waffe/Arm als eigene Gruppe: die Angriffs-Animation (citadel_fx.js) bewegt nur sie, Drehpunkt (x, y) in Figur-Koordinaten */
const WP = (s, kind, x, y) => `<g class="cwpn cw-${kind}" style="transform-origin:${x}px ${y}px">${s}</g>`;
const nsvg = b => b;
const sh = (x = 60, rx = 40) => shadow(x, 146, rx, 6);
const anim = (a, s) => a ? s : '';
const bob = (a, dy = 1.5, dur = 2) => anim(a, `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-dy};0 0" dur="${dur}s" repeatCount="indefinite"/>`);
const blink = (a, dur = 1.6, lo = .55) => anim(a, `<animate attributeName="opacity" values="1;${lo};1" dur="${dur}s" repeatCount="indefinite"/>`);
const bolt = (d, col, w = 2, a, dur = .3) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round">${anim(a, `<animate attributeName="opacity" values="1;.2;1;.6;1" dur="${dur}s" repeatCount="indefinite"/>`)}</path>`;
const reg = (k, name, role, f) => { CIT_ART[k] = f; };

/* ---------------------------------------------------------------- Tank: Brass Golem – Kessel auf Stummelbeinen, Bullauge, Dampfhammer */
reg('brassgolem', 'Brass Golem', 'Tank', (st = {}) => { const id = uid('cbg', st), a = ani(st), B = U(id, 'b'), Cu = U(id, 'c');
  const d = defs(cdefs(id) + rg(id + 'kb', BR[0], BR[2], .35, .3, .85) + rg(id + 'ey', '#fff8c0', '#ffb800', .4, .35, .8) + glowG(id + 'eg', '#ffd84a', .8));
  const legs = P('M38 120 L54 120 L54 138 L38 138Z', U(id, 'k'), 1.8) + P('M70 120 L86 120 L86 138 L70 138Z', U(id, 'k'), 1.8)
    + P('M30 136 L58 136 L60 146 L28 146Z', B, 1.8) + P('M66 136 L94 136 L96 146 L64 146Z', B, 1.8);
  const back = limb('M96 74 Q112 88 106 106', 10, U(id, 'k')) + C(96, 74, 8, B, 1.8) + P('M98 104 L116 104 L114 120 L100 120Z', B, 1.8) + line('M102 112 H112', BR[3], 1.4)
    + P('M84 30 L94 30 L94 44 L84 44Z', U(id, 'k'), 1.6) + P('M81 26 L97 26 L97 31 L81 31Z', Cu, 1.4) + anim(a, risePuff(89, 18, 5, id, 2.6));
  const kettle = P('M22 64 Q22 44 62 42 Q102 44 102 64 L104 112 Q104 126 62 126 Q20 126 20 112Z', U(id, 'kb'), 2.4)
    + shade('M88 48 Q102 52 102 64 L104 112 Q104 122 86 125 Q96 100 88 48Z', BR[3], .45)
    + P('M20 76 Q62 84 103 76 L103 86 Q62 94 20 86Z', Cu, 1.6) + P('M21 106 Q62 114 104 106 L104 114 Q62 122 20 114Z', Cu, 1.6)
    + rivets([[28, 82], [44, 86], [62, 88], [80, 86], [96, 82], [28, 111], [46, 115], [64, 117], [82, 115], [98, 111]], CU[0], 1.4)
    + C(62, 100, 8, '#f4ecd8', 1.6) + line('M62 100 L66 95', '#c8201a', 1.4) + line('M57 100 H59 M62 94 V96', OL, .9, .6) + hl('M30 58 Q32 50 44 47', .3, 1.2);
  const head = P('M40 44 Q40 18 62 18 Q84 18 84 44Z', B, 2.2) + shade('M74 20 Q84 26 84 44 L76 44Z', BR[3], .4) + rivets([[46, 40], [62, 40], [78, 40]], BR[0], 1.2)
    + glow(52, 32, 13, id + 'eg') + C(52, 32, 9, U(id, 'c'), 1.8) + C(52, 32, 6, U(id, 'ey'), 1.4) + rivets([[52, 24], [44, 32], [60, 32], [52, 40]], CU[0], .9) + C(50, 30, 1.4, '#fff', 0)
    + line('M66 18 V10', OL, 3.4) + line('M66 18 V10', AG[1], 1.8) + C(66, 9, 2.6, '#e8304a', 1);
  const hammer = limb('M30 66 Q14 74 14 86', 9, U(id, 'k')) + C(30, 66, 8, B, 1.8)
    + rod('M14 86 L14 100', 5) + P('M0 98 L28 98 L28 104 L0 104Z', B, 1.6)
    + P('M-2 104 L30 104 L28 128 L0 128Z', U(id, 's'), 2.2) + P('M-4 124 L32 124 L32 132 L-4 132Z', U(id, 'k'), 1.8) + line('M2 110 H26 M2 118 H26', AG[2], 1.2, .7)
    + hl('M3 108 L3 122', .3) + anim(a, risePuff(30, 100, 4, id, 2, .8));
  return nsvg(d + sh(58, 46) + back + legs + kettle + head + WP(hammer, 'slam', 30, 66)); });

/* ---------------------------------------------------------------- Tank: Gatehouse Automaton – wandelndes Stadttor mit Zinnen, Fallgitter, rote Signallampen */
reg('gatehouse', 'Gatehouse Automaton', 'Tank', (st = {}) => { const id = uid('cgh', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'sg', '#8a92a8', '#4a5066', false, '#2a2e3e') + rg(id + 'lp', '#ffd0c0', '#e0202a', .4, .35, .8) + glowG(id + 'lg', '#ff3a2a', .85) + lg(id + 'in', '#1a0e0a', '#3a2010'));
  const S = U(id, 'sg');
  const legs = P('M32 124 L50 124 L50 140 L32 140Z', U(id, 'k'), 1.8) + P('M72 124 L90 124 L90 140 L72 140Z', U(id, 'k'), 1.8)
    + P('M26 138 L54 138 L56 146 L24 146Z', U(id, 'k'), 1.8) + P('M68 138 L96 138 L98 146 L66 146Z', U(id, 'k'), 1.8);
  const flag = line('M96 4 V-10', OL, 2.4) + line('M96 4 V-10', BR[1], 1.2) + P('M96 -10 L112 -6 L96 -1Z', '#d8303a', 1.2);
  const tower = P('M22 26 L100 26 L102 128 L20 128Z', S, 2.4)
    + [[18, 12, 34], [40, 12, 56], [64, 12, 80], [86, 12, 104]].map(([x0, y, x1]) => P(`M${x0} ${y} L${x1} ${y} L${x1} 28 L${x0} 28Z`, S, 2)).join('')
    + line('M22 50 H100 M22 74 H38 M84 74 H100 M22 98 H38 M84 98 H100 M60 28 V50 M30 50 V74 M92 50 V74 M30 98 V122', '#2a2e3e', 1.2, .55)
    + shade('M88 26 L100 26 L102 128 L90 128Z', '#1a1e2a', .4) + hl('M26 32 V120', .2) + flag;
  const gate = P('M38 124 L38 78 Q60 56 84 78 L84 124Z', U(id, 'in'), 2) + P('M34 124 L34 76 Q60 50 88 76 L88 124 L84 124 L84 78 Q60 58 38 78 L38 124Z', U(id, 'b'), 1.6)
    + `<g>${[44, 52, 60, 68, 76].map(x => line(`M${x} 70 V114`, OL, 3.4) + line(`M${x} 70 V114`, '#8a8e9a', 1.8) + spike(x, 113, 90, 6, 4, '#b8bec8')).join('')}`
    + `${[80, 92, 104].map(y => line(`M40 ${y} H82`, OL, 3.4) + line(`M40 ${y} H82`, '#8a8e9a', 1.8)).join('')}${anim(a, '<animateTransform attributeName="transform" type="translate" values="0 0;0 2;0 0" dur="3s" repeatCount="indefinite"/>')}</g>`
    + rivets([[36, 120], [86, 120], [36, 96], [86, 96]], BR[0], 1.4);
  const lamp = (x, y, dl) => P(`M${x - 8} ${y - 2} Q${x} ${y - 12} ${x + 8} ${y - 2}Z`, U(id, 'k'), 1.4) + `<g>${glow(x, y + 2, 12, id + 'lg')}${anim(a, `<animate attributeName="opacity" values="1;.45;1" dur="1.8s" begin="${dl}s" repeatCount="indefinite"/>`)}</g>` + C(x, y + 2, 5.4, U(id, 'lp'), 1.6) + C(x - 1.6, y, 1.2, '#fff', 0);
  const lamps = lamp(40, 38, 0) + lamp(64, 38, .9);
  const arm = (x0, y0, x1, y1, w) => limb(`M${x0} ${y0} Q${(x0 + x1) / 2 - 4} ${y0 + 8} ${x1} ${y1}`, w, U(id, 'k')) + C(x0, y0, 7, U(id, 'b'), 1.6);
  const fist = (x, y, s) => P(`M${x - 9 * s} ${y - 7 * s} L${x + 9 * s} ${y - 7 * s} L${x + 10 * s} ${y + 8 * s} L${x - 10 * s} ${y + 8 * s}Z`, S, 1.8) + line(`M${x - 8 * s} ${y} H${x + 8 * s}`, OL, 1, .5) + rivets([[x - 5 * s, y - 3 * s], [x + 5 * s, y - 3 * s]], BR[0], 1.1);
  return nsvg(d + sh(60, 48) + arm(98, 64, 110, 96, 8) + fist(110, 100, .8) + legs + tower + gate + lamps + WP(arm(24, 64, 6, 98, 9) + fist(6, 104, 1), 'slam', 24, 64)); });

/* ---------------------------------------------------------------- Berserker: Sawrunner – Strauß-Zweibeiner, Kreissägen als Arme, Auspuff */
reg('sawrunner', 'Sawrunner', 'Berserker', (st = {}) => { const id = uid('csr', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'r', '#ff7a5a', '#c8282a', true, '#6a0e12') + rg(id + 'sw', '#ffffff', '#9aa0ac', .4, .35, .8) + glowG(id + 'eg', '#ff3a2a', .9) + rg(id + 'so', '#4a4448', '#141014', .4, .35, .8));
  const R = U(id, 'r'), saw = (x, y, r, k, dir, far) => gear(x, y, r, k, far ? mix(AG[1], '#000', .2) : U(id, 'sw'), {th:r * .2, hole:'#c8282a', hub:BR[1], spin:a ? .45 : 0, dir});
  const leg = (dd, far) => limb(dd, far ? 4 : 5, far ? '#6a6e78' : '#a8aeb8');
  const legs = leg('M72 96 L86 116 L72 136', 1) + P('M62 140 L80 140 L84 146 L56 146Z', U(id, 'k'), 1.4)
    + leg('M60 96 L74 118 L56 136', 0) + P('M42 140 L60 136 L64 146 L38 146Z', U(id, 'k'), 1.6) + spike(40, 143, 180, 6, 4, AG[1])
    + C(86, 116, 4, BR[1], 1.4) + C(74, 118, 4.6, BR[1], 1.4);
  const pipe = limb('M92 72 Q106 66 106 46', 6, U(id, 'k')) + P('M101 46 L111 46 L113 38 L99 38Z', U(id, 'c'), 1.4)
    + (a ? risePuff(106, 30, 5, id, 1.8, 0, U(id, 'so')) + risePuff(106, 30, 4, id, 1.8, .9, U(id, 'so')) : puff(106, 30, 5, id, .85, U(id, 'so')));
  const body = P('M34 70 Q50 56 80 60 Q100 64 98 80 Q94 96 70 98 Q48 98 36 86Z', R, 2.2) + P('M48 66 Q66 62 84 68 L80 86 Q62 90 48 82Z', U(id, 's'), 1.4)
    + rivets([[54, 70], [66, 68], [78, 72], [56, 80], [70, 82]], BR[0], 1.1) + shade('M84 64 Q100 66 98 80 Q94 96 70 98 Q90 86 84 64Z', '#4a0a0a', .4) + hl('M40 72 Q46 64 56 62', .3);
  const neck = limb('M40 72 Q28 60 28 46', 5, '#a8aeb8') + line('M39 70 Q28 60 29 48', '#4a4e5a', 5, .5);
  const head = P('M18 42 Q22 30 34 32 Q42 36 40 46 Q34 52 22 50 L6 50 Q4 46 18 42Z', R, 2) + P('M6 50 L22 50 Q18 54 8 53Z', U(id, 'k'), 1.4)
    + glow(22, 40, 9, id + 'eg') + P('M15 41 L27 39 L27 42 L16 44Z', '#ffe0a0', 1) + P('M30 34 L36 24 L38 34Z', R, 1.4);
  return nsvg(d + sh(58, 40) + pipe + legs + limb('M50 82 Q40 96 34 104', 4, '#6a6e78') + saw(32, 108, 13, 16, -1, 1) + body + neck + head + WP(limb('M44 76 Q30 80 20 80', 4.6, '#a8aeb8') + saw(16, 80, 17, 18, -1, 0), 'saw', 44, 76)); });

/* ---------------------------------------------------------------- Berserker: Piston Brute – Gorilla-Maschine, Kolben-Fäuste, Schulter-Schornsteine */
reg('pistonbrute', 'Piston Brute', 'Berserker', (st = {}) => { const id = uid('cpb', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'g', '#6a7a84', '#3a4650', true, '#1e2630') + rg(id + 'fu', '#fff0a0', '#ff6a1a', .45, .45, .75) + glowG(id + 'fg', '#ff7a2a', .8) + rg(id + 'so', '#5a5258', '#1a161a', .4, .35, .8));
  const G = U(id, 'g'), chim = (x, y, h) => P(`M${x} ${y} L${x + 10} ${y} L${x + 9} ${y + h} L${x + 1} ${y + h}Z`, U(id, 'k'), 1.6) + P(`M${x - 2} ${y - 4} L${x + 12} ${y - 4} L${x + 12} ${y + 1} L${x - 2} ${y + 1}Z`, U(id, 'c'), 1.4)
    + (a ? risePuff(x + 5, y - 8, 5, id, 2.2, x / 50, U(id, 'so')) : puff(x + 5, y - 9, 5, id, .85, U(id, 'so')));
  const legs = limb('M62 108 Q58 126 54 140', 10, G) + limb('M88 108 Q94 126 92 140', 10, G) + P('M42 138 L62 136 L64 146 L40 146Z', U(id, 'k'), 1.6) + P('M84 138 L102 136 L104 146 L82 146Z', U(id, 'k'), 1.6);
  const piston = (x0, y0, x1, y1, w) => limb(`M${x0} ${y0} L${n(x0 + (x1 - x0) * .5)} ${n(y0 + (y1 - y0) * .5)}`, w + 4, G) + limb(`M${n(x0 + (x1 - x0) * .45)} ${n(y0 + (y1 - y0) * .45)} L${x1} ${y1}`, w * .55, '#d0d4dc') + C(x0, y0, w * .8, U(id, 'c'), 1.8);
  const fist = (x, y, s, far) => P(`M${x - 13 * s} ${y - 12 * s} Q${x} ${y - 16 * s} ${x + 13 * s} ${y - 12 * s} L${x + 14 * s} ${y + 8 * s} Q${x} ${y + 12 * s} ${x - 14 * s} ${y + 8 * s}Z`, far ? dk('#5a6670', .2) : G, 2)
    + line(`M${x - 12 * s} ${y - 2 * s} H${x + 12 * s} M${x - 6 * s} ${y - 13 * s} V${y + 9 * s} M${x + 4 * s} ${y - 14 * s} V${y + 9 * s}`, OL, 1.2, .5) + rivets([[x - 9 * s, y + 4 * s], [x + 9 * s, y + 4 * s]], BR[0], 1.2);
  const backArm = piston(100, 60, 110, 112, 10) + fist(108, 126, .85, 1);
  const torso = P('M30 50 Q44 30 80 30 Q110 32 112 58 Q110 92 96 110 L54 112 Q42 92 30 50Z', G, 2.6) + shade('M96 34 Q110 40 112 58 Q110 92 96 110 L88 110 Q104 70 96 34Z', '#0e1418', .4)
    + P('M54 70 L84 70 L82 92 L56 92Z', U(id, 'k'), 1.8) + glow(69, 81, 18, id + 'fg') + [60, 66, 72, 78].map(x => line(`M${x} 73 V89`, OL, 2.6) + line(`M${x + 3} 73 V89`, '#ffb040', 2.2)).join('')
    + rivets([[38, 54], [50, 42], [70, 36], [90, 38], [104, 50], [60, 102], [88, 102]], BR[0], 1.4) + hl('M36 52 Q44 38 60 34', .25, 1.2);
  const head = P('M24 52 Q24 38 38 38 Q50 40 50 54 L48 64 L26 64Z', G, 2.2) + P('M24 50 L48 50 L47 58 L25 58Z', '#1a1a1e', 1.4) + E(30, 54, 3.4, 2.2, '#ffb040', 1) + E(42, 54, 3, 2, '#ffb040', 1) + line('M26 47 L35 50 M39 50 L47 47', OL, 2.2) + P('M30 62 L44 62 L42 67 L32 67Z', '#3a4650', 1.2)
    + line('M28 62 H46', OL, 1, .5) + rivets([[30, 42], [44, 44]], BR[0], 1.1);
  const frontArm = piston(36, 64, 22, 116, 11) + fist(18, 128, 1);
  return nsvg(d + sh(64, 48) + chim(78, 14, 20) + chim(96, 22, 18) + backArm + legs + torso + head + WP(frontArm, 'punch', 36, 64)); });

/* ---------------------------------------------------------------- Assassin: Clockwork Spider – offenes Uhrwerk, 8 Federbeine, Nadelstachel */
reg('clockspider', 'Clockwork Spider', 'Assassin', (st = {}) => { const id = uid('ccs', st), a = ani(st);
  const d = defs(cdefs(id) + rg(id + 'ab', CU[0], CU[2], .38, .3, .85) + glowG(id + 'eg', '#4affd8', .9) + lg(id + 'nd', '#ffffff', '#8a90a0'));
  const sleg = (dd, far) => limb(dd, far ? 2.6 : 3.4, far ? CU[3] : CU[2]) + `<path d="${dd}" stroke="${far ? CU[2] : CU[0]}" stroke-width="${far ? 1.2 : 1.6}" fill="none" stroke-dasharray="1.6 2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const farLegs = ['M70 98 L88 66 L104 142', 'M80 104 L106 76 L118 140', 'M60 104 L64 72 L80 142', 'M52 108 L42 76 L50 142'].map(x => sleg(x, 1)).join('');
  const nearLegs = ['M54 114 L30 82 L14 144', 'M62 118 L50 86 L36 146', 'M76 120 L92 92 L92 146', 'M90 114 L114 92 L116 146'].map(x => sleg(x, 0)).join('')
    + [[30, 82], [50, 86], [92, 92], [114, 92]].map(([x, y]) => C(x, y, 3, AG[1], 1.2)).join('');
  const abd = C(82, 96, 25, U(id, 'ab'), 2.4) + C(82, 96, 18, '#2a1408', 1.6)
    + gear(76, 92, 9, 10, U(id, 'b'), {th:2.4, spin:a ? 3 : 0, nohl:1}) + gear(90, 104, 7, 9, U(id, 's'), {th:2, spin:a ? 2.4 : 0, dir:-1, nohl:1}) + gear(90, 86, 5, 8, U(id, 'c'), {th:1.8, spin:a ? 1.8 : 0, nohl:1})
    + `<path d="M82 78 A18 18 0 0 1 100 96" stroke="${CU[0]}" stroke-width="1.4" fill="none" opacity=".6"/>` + rivets([[82, 72], [106, 96], [82, 120], [60, 108]], BR[0], 1.3);
  const sting = P('M104 88 Q118 72 112 56 Q108 62 104 64 Q112 72 100 84Z', U(id, 'c'), 1.6) + P('M112 58 L106 40 L116 54Z', U(id, 'nd'), 1.2);
  const head = E(44, 106, 17, 13.5, U(id, 'ab'), 2.4) + P('M30 98 Q44 90 58 98 Q44 96 30 98Z', CU[3], 1) + P('M32 100 Q42 92 56 96', 'none', 1.2) + hl('M38 98 Q44 94 50 95', .3)
    + glow(38, 104, 12, id + 'eg') + [[34, 104, 2.8], [41, 102, 2.4], [37, 110, 2], [45, 108, 1.7]].map(([x, y, r]) => C(x, y, r, '#7affe8', 1) + C(x - r * .3, y - r * .3, r * .3, '#fff', 0)).join('');
  const needle = P('M34 114 L4 122 L34 118Z', U(id, 'nd'), 1.3) + P('M40 116 L18 130 L42 120Z', U(id, 'nd'), 1.2) + C(4, 122, 1.4, '#7affe8', 0);
  return nsvg(d + sh(64, 46) + `<g>${farLegs}${sting}${abd}${nearLegs}${WP(needle, 'thrust', 40, 116)}${head}${bob(a, 1.2, 1.1)}</g>`); });

/* ---------------------------------------------------------------- Assassin: Spring-Heel Stalker – Mantel, Zylinder, Porzellanmaske, Sprungfedern, rostiges Messer */
reg('springheel', 'Spring-Heel Stalker', 'Assassin', (st = {}) => { const id = uid('csh', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'ct', '#5a3a7a', '#2e1a46', true, '#160a24') + rg(id + 'mk', '#ffffff', '#d8d4e0', .4, .3, .85) + lg(id + 'rb', '#e89a5a', '#8a3a14') + glowG(id + 'eg', '#c06aff', .9));
  const coil = (x, y) => `<path d="M${x - 6} ${y} ${[0, 1, 2, 3].map(i => `L${x + 6} ${y + 2 + i * 3.4} L${x - 6} ${y + 3.7 + i * 3.4}`).join(' ')}" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linejoin="round"/>`
    + `<path d="M${x - 6} ${y} ${[0, 1, 2, 3].map(i => `L${x + 6} ${y + 2 + i * 3.4} L${x - 6} ${y + 3.7 + i * 3.4}`).join(' ')}" stroke="${AG[1]}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>` + P(`M${x - 8} ${y + 14} L${x + 8} ${y + 14} L${x + 8} ${y + 17} L${x - 8} ${y + 17}Z`, U(id, 'b'), 1.2);
  const g = `<g>` + limb('M62 104 L58 126', 4, '#2a1a3a') + limb('M72 104 L80 126', 4, '#1e1230') + P('M48 122 L66 122 L66 130 L44 130Z', '#1a1010', 1.6) + P('M72 122 L90 122 L90 130 L70 130Z', '#1a1010', 1.6)
    + coil(57, 129) + coil(80, 129)
    + P('M50 44 Q66 36 82 46 L94 118 Q84 112 76 120 Q66 110 56 120 Q48 112 38 118Z', U(id, 'ct'), 2.2) + shade('M78 46 L94 118 Q86 112 80 118 Q86 80 78 46Z', '#0a0414', .45)
    + P('M54 46 L66 76 L76 46Z', '#e8e0f0', 1.2) + line('M66 50 V74', '#a83a4a', 1.4) + rivets([[66, 82], [66, 92]], BR[1], 1.3) + P('M46 44 Q66 38 84 46 L80 52 Q66 46 50 52Z', '#8a1a2a', 1.4)
    + limb('M80 52 Q96 70 92 88', 4.6, '#2e1a46') + C(92, 90, 4, '#e8e0f0', 1.2)
    + P('M52 32 Q52 16 64 14 Q76 16 76 32 Q76 44 64 46 Q52 44 52 32Z', U(id, 'mk'), 1.8) + glow(58, 28, 9, id + 'eg')
    + P('M54 26 L62 28 L60 31 L55 30Z', '#1a0a24', 1) + P('M66 28 L73 26 L72 30 L67 31Z', '#1a0a24', 1) + C(57, 29, 1, '#d8a0ff', 0) + C(70, 28.5, 1, '#d8a0ff', 0)
    + line('M56 38 Q64 42 72 37', '#b8203a', 1.4) + line('M58 39 L59 37 M62 40 L62 38 M66 40 L66 38 M70 38 L69 36', '#b8203a', .8) + E(57, 34, 2.4, 1.4, '#f0a0b0', 0, ' opacity=".6"') + hl('M55 22 Q58 17 63 16', .45)
    + P('M48 16 L80 16 L82 20 L46 20Z', '#160a24', 1.6) + P('M54 16 L56 -8 L74 -8 L76 16Z', U(id, 'ct'), 1.8) + P('M55 8 L75 8 L75 12 L55 12Z', '#8a1a2a', 1) + gear(72, 10, 3, 6, BR[1], {th:1.4, nohl:1, hole:0})
    + WP(limb('M52 54 Q38 62 28 72', 4.6, '#3a2456') + C(26, 74, 4.2, '#e8e0f0', 1.4)
    + `<g transform="translate(26 74) rotate(-118)">${P('M-2 -4 L2 -4 L2 6 L-2 6Z', '#3a2010', 1)}${P('M-5 -5 L5 -5 L5 -3 L-5 -3Z', BR[2], 1)}${P('M-3 -5 L0 -32 L4 -5Z', U(id, 'rb'), 1.3)}${E(1, -16, 1.6, 2.6, '#6a2a0a', 0)}${E(0, -24, 1, 1.6, '#6a2a0a', 0)}</g>`, 'slash', 52, 54)
    + bob(a, 3, 1.4) + `</g>`;
  return nsvg(d + sh(66, 30) + g); });

/* ---------------------------------------------------------------- Archer: Rivet Gunner – kleiner Arbeiter-Automat, Schweißerbrille, Nietengewehr mit Trommel */
reg('rivetgunner', 'Rivet Gunner', 'Archer', (st = {}) => { const id = uid('crg', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 't', '#5ad0c8', '#1e8a8a', true, '#0e4a4e') + rg(id + 'gl', '#8affa0', '#1a6a3a', .35, .3, .85) + glowG(id + 'mz', '#ffd84a', .6));
  const T = U(id, 't');
  const legs = limb('M56 116 L54 136', 7, '#3a4a54') + limb('M76 116 L80 136', 7, '#2e3a44') + P('M42 134 L62 134 L62 146 L40 146Z', '#3a2010', 1.6) + P('M72 134 L92 134 L94 146 L72 146Z', '#3a2010', 1.6);
  const body = P('M44 78 Q64 70 88 78 L90 118 Q66 124 42 118Z', T, 2.2) + P('M50 92 L82 92 L82 118 Q66 121 50 118Z', '#3a4e8a', 1.6) + line('M54 92 L52 82 M78 92 L80 82', '#3a4e8a', 3) + C(66, 104, 3, BR[1], 1)
    + rivets([[48, 84], [84, 84]], BR[0], 1.2) + shade('M80 76 L90 80 L90 118 L82 119Z', '#0a2a2e', .45) + hl('M48 84 Q47 98 48 110', .25);
  const head = P('M50 66 Q50 44 68 44 Q86 44 86 66 L84 72 L52 72Z', T, 2) + P('M48 50 Q68 36 88 50 L88 56 Q68 46 48 56Z', '#f0c030', 1.6) + line('M68 38 V48', OL, 1.2, .6)
    + P('M48 58 L84 58 L84 64 L48 64Z', '#4a3a2a', 1.2) + C(54, 62, 6.5, BR[1], 1.6) + C(54, 62, 4.6, U(id, 'gl'), 1) + C(68, 62, 6, BR[1], 1.6) + C(68, 62, 4.2, U(id, 'gl'), 1) + C(52.6, 60.6, 1.2, '#fff', 0) + C(66.6, 60.6, 1.1, '#fff', 0)
    + P('M52 70 L70 70 L70 74 L52 74Z', '#2a3a40', 1) + line('M56 70 V74 M61 70 V74 M66 70 V74', OL, .8, .6);
  const gun = P('M30 76 L100 70 L102 84 L32 88Z', U(id, 'b'), 2) + P('M6 74 L32 73 L32 85 L6 84Z', U(id, 'k'), 1.8) + P('M2 72 L8 72 L8 86 L2 86Z', U(id, 'b'), 1.4) + E(2, 79, 2, 4, '#0a0a0a', 1)
    + line('M10 76 H30 M10 82 H30', '#6a6e78', 1, .7) + P('M90 70 L104 64 L108 74 L100 80Z', U(id, 'w'), 1.6)
    + C(64, 96, 11, U(id, 'c'), 2) + C(64, 96, 6, '#2a1408', 1.2) + [0, 60, 120, 180, 240, 300].map(r => { const q = r * Math.PI / 180; return C(64 + Math.cos(q) * 8.5, 96 + Math.sin(q) * 8.5, 1.8, AG[1], .8); }).join('') + rivets([[40, 78], [86, 74]], BR[0], 1.2)
    + anim(a, `<g opacity="0">${glow(0, 79, 10, id + 'mz')}<animate attributeName="opacity" values="0;0;1;0" dur="2.4s" repeatCount="indefinite"/></g>`);
  const arms = limb('M48 84 Q38 94 40 100', 5, '#1e8a8a') + C(40, 92, 4.4, AG[1], 1.2) + limb('M84 84 Q92 94 82 100', 5, '#0e4a4e') + C(78, 94, 4, AG[2], 1.2);
  return nsvg(d + sh(64, 34) + legs + body + head + WP(arms + gun, 'recoil', 64, 84)); });

/* ---------------------------------------------------------------- Archer: Steam Harpooner – Hafen-Automat, Südwester, Ölzeug, Dampf-Harpunenkanone, Kette */
reg('harpooner', 'Steam Harpooner', 'Archer', (st = {}) => { const id = uid('chp', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'y', '#ffe060', '#e8a818', true, '#8a5a08') + rg(id + 'ey', '#e0f8ff', '#3aa8d8', .4, .35, .8) + glowG(id + 'eg', '#5ad8ff', .8));
  const Y = U(id, 'y');
  const legs = limb('M58 116 L54 136', 7, '#3a3e48') + limb('M78 116 L84 136', 7, '#2a2e38') + P('M40 132 L62 132 L64 146 L38 146Z', '#2a2018', 1.6) + P('M74 132 L96 132 L98 146 L72 146Z', '#2a2018', 1.6);
  const coat = P('M46 52 Q66 44 88 52 L96 124 Q66 130 40 124Z', Y, 2.2) + shade('M84 52 L96 124 L86 126 Q90 90 84 52Z', '#6a4206', .4) + line('M66 56 V124', '#8a5a08', 1.4) + rivets([[62, 70], [62, 86], [62, 102]], '#3a2a10', 1.4) + hl('M50 60 Q46 90 46 116', .22);
  const chain = [[86, 56], [82, 64], [77, 72], [72, 80], [66, 88], [60, 95], [54, 102], [48, 109]].map(([x, y], i) => E(x, y, i % 2 ? 2.4 : 4.2, i % 2 ? 4.2 : 2.6, 'none', 0) + `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 2.4 : 4.2}" ry="${i % 2 ? 4.2 : 2.6}" fill="none" stroke="${OL}" stroke-width="3.2"/><ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 2.4 : 4.2}" ry="${i % 2 ? 4.2 : 2.6}" fill="none" stroke="#a8aeb8" stroke-width="1.6"/>`).join('');
  const head = P('M52 46 Q52 26 68 26 Q84 26 84 46 L82 52 L54 52Z', U(id, 'k'), 2) + glow(60, 40, 9, id + 'eg') + C(60, 40, 4.2, U(id, 'ey'), 1.2) + C(72, 40, 3.8, U(id, 'ey'), 1.2)
    + P('M58 47 L76 47 L74 51 L60 51Z', '#6a6e78', 1) + rivets([[56, 46], [80, 46]], BR[1], 1)
    + P('M40 32 Q64 10 92 30 L102 40 Q80 34 66 34 Q54 34 40 38Z', Y, 2) + P('M52 26 Q66 8 82 24Z', Y, 1.8) + line('M50 34 Q66 30 92 34', '#8a5a08', 1.2) + line('M80 34 L74 58', '#5a3a08', 1.4);
  const back = limb('M86 60 Q100 76 92 92', 5.6, '#c88a10') + C(90, 94, 4.6, '#3a3e48', 1.2);
  const cannon = P('M30 86 L90 82 L92 100 L32 102Z', U(id, 'k'), 2.2) + P('M44 82 L52 82 L52 102 L44 102Z', U(id, 'b'), 1.4) + P('M74 81 L82 81 L82 101 L74 101Z', U(id, 'b'), 1.4) + C(86, 108, 6, '#f4ecd8', 1.4) + line('M86 108 L89 104', '#c8201a', 1.2)
    + P('M20 86 L32 86 L32 102 L20 102Z', U(id, 'b'), 1.8) + line('M-6 94 L22 94', OL, 4.4) + line('M-6 94 L22 94', AG[1], 2.4)
    + P('M-6 94 L4 88 L2 94 L4 100Z', U(id, 's'), 1.4) + P('M4 90 L10 86 L8 92Z M4 98 L10 102 L8 96Z', U(id, 's'), 1)
    + (a ? risePuff(56, 78, 4, id, 1.8, .4) : puff(56, 76, 4, id, .7));
  const front = limb('M50 62 Q42 80 46 92', 5.6, '#ffd040') + C(46, 94, 4.6, '#3a3e48', 1.2);
  return nsvg(d + sh(62, 38) + back + legs + coat + chain + head + WP(cannon + front, 'recoil', 60, 94)); });

/* ---------------------------------------------------------------- Warlock: Rust Alchemist – gebeugt, Gasmaske, Rostflecken-Mantel, orange Kolben */
reg('rustalchemist', 'Rust Alchemist', 'Warlock', (st = {}) => { const id = uid('cra', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'co', '#8a7a4a', '#5a4a2a', true, '#2e2414') + rg(id + 'li', '#ffc070', '#c0501a', .4, .4, .8) + glowG(id + 'lg', '#ff8a2a', .8) + rg(id + 'ln', '#ffe8a0', '#c87a10', .4, .35, .8) + rg(id + 'gm', '#8a8e98', '#3a3e48', .4, .3, .85));
  const flask = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${P('M-3 -14 L3 -14 L3 -6 Q10 -2 10 5 Q10 13 0 13 Q-10 13 -10 5 Q-10 -2 -3 -6Z', '#d8f0f0', 1.4)}${P('M-9 3 Q0 0 9 3 Q10 12 0 12 Q-10 12 -9 3Z', U(id, 'li'), 0)}${P('M-4 -16 L4 -16 L4 -13 L-4 -13Z', '#6a3a1a', 1)}${hl('M-6 0 Q-6 -3 -3 -5', .5)}</g>`;
  const legs = limb('M62 112 L56 136', 5.4, '#3a3020') + limb('M80 112 L86 136', 5.4, '#2a2418') + P('M42 134 L60 134 L60 146 L40 146Z', '#2a1a10', 1.6) + P('M80 134 L98 134 L100 146 L78 146Z', '#2a1a10', 1.6);
  const coat = P('M44 62 Q58 34 86 40 Q104 50 100 82 L98 132 Q72 138 50 132 L48 96 Q40 80 44 62Z', U(id, 'co'), 2.2) + shade('M90 44 Q104 52 100 82 L98 132 L88 134 Q96 90 90 44Z', '#1e180c', .4)
    + [[58, 70, 4, 3], [80, 60, 5, 3.4], [70, 100, 3.4, 2.6], [88, 112, 4.4, 3], [56, 120, 3, 2.2], [92, 84, 3, 2.2]].map(([x, y, rx, ry]) => E(x, y, rx, ry, '#b8541a', 0, ' opacity=".8"') + E(x + 1, y + 1, rx * .5, ry * .5, '#6a2a0a', 0, ' opacity=".7"')).join('')
    + P('M48 104 L98 104 L98 112 L48 112Z', '#4a2e14', 1.4) + flask(62, 114, .55) + flask(78, 116, .5) + flask(92, 114, .45) + hl('M50 70 Q52 54 62 46', .2);
  const hood = P('M40 54 Q42 30 62 28 Q80 30 80 50 Q76 62 60 64 Q44 64 40 54Z', U(id, 'co'), 2);
  const mask = P('M34 50 Q34 36 48 34 Q62 36 62 50 Q60 60 48 62 Q36 60 34 50Z', U(id, 'gm'), 2) + C(42, 46, 5.4, BR[2], 1.6) + C(42, 46, 3.8, U(id, 'ln'), 1) + C(55, 45, 5, BR[2], 1.6) + C(55, 45, 3.4, U(id, 'ln'), 1)
    + C(41, 45, 1, '#fff', 0) + C(54, 44, 1, '#fff', 0) + P('M40 56 Q46 54 50 58 L44 72 Q36 72 34 64Z', '#4a4e58', 1.6) + E(39, 70, 6.4, 5, '#6a6e78', 1.6) + E(39, 70, 3.6, 2.6, '#2a2e38', 0)
    + line('M38 67 H42 M37 70 H43 M38 73 H42', '#8a8e98', .8);
  const arm = limb('M54 66 Q34 76 24 70', 5.4, '#6a5a32') + C(22, 70, 4.4, '#4a4e58', 1.2) + flask(18, 56, 1, -10) + `<g>${glow(18, 60, 14, id + 'lg')}${blink(a, 1.4, .5)}</g>`
    + (a ? `<g>${C(16, 40, 2, '#e8a060', 1)}<animateTransform attributeName="transform" type="translate" values="0 6;0 -6" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.2s" repeatCount="indefinite"/></g>` : C(16, 40, 2, '#e8a060', 1));
  return nsvg(d + sh(68, 36) + legs + coat + hood + mask + WP(arm, 'throw', 54, 66)); });

/* ---------------------------------------------------------------- Warlock: Smog Weaver – Gestalt aus Ofenrohren, Schornstein-Kopf mit grünem Rauch, Blasebalg-Hände */
reg('smogweaver', 'Smog Weaver', 'Warlock', (st = {}) => { const id = uid('csw', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'p', '#5a5e6a', '#2a2c34', false, '#14161c') + rg(id + 'sm', '#c8ffb0', '#4a9a3a', .4, .35, .8) + glowG(id + 'eg', '#8aff5a', .95) + lg(id + 'bw', '#a86a3a', '#5a2e14'));
  const Pp = U(id, 'p'), pipe = (dd, w) => limb(dd, w, Pp) + line(dd, '#8a8e9a', 1, .35);
  const flange = (x, y, w, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P(`M${-w} -2.6 L${w} -2.6 L${w} 2.6 L${-w} 2.6Z`, U(id, 'c'), 1.2)}</g>`;
  const bellows = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${P('M0 -2 L-20 -10 L-24 0 L-20 10 L0 2Z', U(id, 'bw'), 1.6)}${line('M-6 -5 L-6 5 M-11 -7 L-11 7 M-16 -8.6 L-16 8.6', '#2e1408', 1, .8)}${P('M-24 -2 L-32 -1 L-32 1 L-24 2Z', U(id, 'b'), 1.1)}${P('M0 -4 L6 -4 L6 4 L0 4Z', U(id, 'b'), 1.2)}</g>`;
  const legs = pipe('M58 98 L54 120 L44 138', 7) + pipe('M72 98 L78 120 L74 138', 7) + flange(54, 120, 6, 10) + flange(78, 120, 6, -10)
    + P('M34 136 L54 136 L54 146 L32 146Z', U(id, 'k'), 1.4) + P('M66 136 L86 136 L88 146 L64 146Z', U(id, 'k'), 1.4);
  const torso = P('M52 56 L78 56 L80 102 L50 102Z', Pp, 2.2) + flange(65, 58, 16) + flange(65, 80, 15) + flange(65, 100, 16) + rivets([[56, 68], [74, 68], [56, 90], [74, 90]], BR[1], 1.1)
    + P('M58 84 L72 84 L72 94 L58 94Z', '#1a1a1a', 1.2) + glow(65, 89, 10, id + 'eg') + line('M60 89 H70', '#8aff5a', 1.6);
  const backArm = pipe('M76 62 L92 76 L96 92', 5) + bellows(98, 96, .8, -100);
  const frontArm = pipe('M54 62 L40 72 L30 70', 5.4) + bellows(28, 70, 1, -10);
  const head = P('M56 56 L54 22 L76 22 L74 56Z', Pp, 2.2) + P('M50 14 L80 14 L80 22 L50 22Z', U(id, 'c'), 1.8) + P('M54 10 L76 10 L76 14 L54 14Z', U(id, 'k'), 1.4)
    + glow(64, 36, 14, id + 'eg') + P('M57 33 L63 35 L62 38 L57 37Z', '#c8ff9a', 1) + P('M66 35 L72 33 L72 37 L67 38Z', '#c8ff9a', 1) + line('M58 46 H72', OL, 1.4, .7) + line('M58 49 H72', OL, 1.2, .5);
  const smoke = a ? [0, .9, 1.8].map(dl => risePuff(65, 2, 6, id, 2.7, dl, U(id, 'sm'))).join('') : puff(64, 0, 7, id, .8, U(id, 'sm')) + puff(58, -10, 5, id, .6, U(id, 'sm'));
  return nsvg(d + sh(62, 30) + backArm + legs + torso + head + smoke + WP(frontArm, 'pump', 54, 62)); });

/* ---------------------------------------------------------------- Mage: Tesla Coil – Kupferspule auf drei Beinen, Glaskugel mit violett-blauen Blitzen */
reg('teslacoil', 'Tesla Coil', 'Mage', (st = {}) => { const id = uid('ctc', st), a = ani(st), hot = st.charged;
  const d = defs(cdefs(id) + rg(id + 'gb', hot ? '#ffffff' : '#e8d8ff', hot ? '#8a6aff' : '#4a3aa8', .4, .35, .8) + glowG(id + 'gg', '#a87aff', hot ? 1 : .85) + lg(id + 'cl', CU[0], CU[1], false, CU[3]));
  const legs = limb('M48 112 L30 142', 4.6, '#4a4e5a') + limb('M72 112 L90 142', 4.6, '#3a3e48') + limb('M60 114 L60 144', 4.6, '#5a5e6a')
    + [[28, 144], [92, 144], [60, 145]].map(([x, y]) => E(x, y, 6, 2.6, U(id, 'b'), 1.4)).join('');
  const base = P('M38 104 L82 104 L86 116 L34 116Z', U(id, 'b'), 2) + rivets([[42, 110], [60, 110], [78, 110]], BR[0], 1.2);
  const coil = P('M46 44 L74 44 L74 104 L46 104Z', U(id, 'cl'), 2.2) + [50, 56, 62, 68, 74, 80, 86, 92, 98].map(y => line(`M46 ${y} H74`, CU[3], 1.4, .8)).join('') + hl('M50 48 V100', .25)
    + P('M40 98 L80 98 L80 104 L40 104Z', U(id, 'k'), 1.4) + P('M40 40 L80 40 L80 46 L40 46Z', U(id, 'k'), 1.4) + P('M44 56 L76 56 L76 62 L44 62Z', U(id, 'b'), 1.2)
    + C(60, 80, 7, U(id, 'k'), 1.6) + glow(60, 80, 10, id + 'gg') + C(60, 80, 4, '#d8c8ff', 1) + C(59, 79, 1.4, '#fff', 0);
  const torus = E(60, 38, 22, 6, U(id, 'b'), 2) + E(60, 37, 16, 3.4, '#3a2410', 0);
  const globe = `<g>${glow(60, 16, hot ? 42 : 34, id + 'gg')}${blink(a, .9, .6)}</g>` + C(60, 16, 18, U(id, 'gb'), 2.2)
    + bolt('M60 16 L52 8 L56 4 L46 -2', '#f0e8ff', 1.8, a, .35) + bolt('M60 16 L70 10 L66 4 L74 0', '#b8f0ff', 1.6, a, .5) + bolt('M60 16 L54 24 L48 22', '#f0e8ff', 1.4, a, .27)
    + C(60, 16, 3.4, '#ffffff', 0) + hl('M48 8 Q52 2 60 1', .5, 1.4)
    + (hot || a ? bolt('M44 10 L34 4 L36 12 L26 8', '#c8b0ff', 1.8, a, .6) + bolt('M76 12 L86 6 L84 14 L94 10', '#c8b0ff', 1.6, a, .45) : '');
  return nsvg(d + sh(60, 36) + legs + base + coil + torus + WP(globe, 'charge', 60, 16)); });

/* ---------------------------------------------------------------- Mage: Boiler Imp – kleiner Kessel mit frechem Gesicht, Ofentür-Mund mit Glut, Pfeife */
reg('boilerimp', 'Boiler Imp', 'Mage', (st = {}) => { const id = uid('cbi', st), a = ani(st);
  const d = defs(cdefs(id) + rg(id + 'r', '#ff8a6a', '#b0281e', .38, .3, .85) + rg(id + 'em', '#fff6a0', '#ff4a0a', .5, .4, .7) + glowG(id + 'eg', '#ff8a1a', .9) + rg(id + 'ey', '#fffbe0', '#ffd040', .4, .35, .8));
  const legs = limb('M50 128 L46 140', 5.4, U(id, 'k')) + limb('M74 128 L78 140', 5.4, U(id, 'k')) + E(42, 142, 9, 4, U(id, 'b'), 1.6) + E(80, 142, 9, 4, U(id, 'b'), 1.6);
  const tail = limb('M88 118 Q110 120 106 100', 3, U(id, 'k')) + P('M106 100 L100 90 L112 94Z', '#d8303a', 1.3);
  const back = limb('M88 94 Q102 98 102 110', 4.4, '#8a1a14') + P('M98 108 L106 108 L108 116 L96 116Z', U(id, 'b'), 1.2);
  const body = C(62, 100, 30, U(id, 'r'), 2.4) + shade('M80 76 Q96 96 84 124 Q72 132 58 130 Q86 118 80 76Z', '#4a0a0a', .4)
    + P('M33 92 Q62 100 91 92 L91 98 Q62 106 33 98Z', U(id, 'b'), 1.4) + rivets([[40, 96], [52, 99], [72, 99], [84, 96]], BR[0], 1.1) + hl('M40 82 Q46 74 56 72', .3, 1.2);
  const face = glow(54, 114, 16, id + 'eg') + P('M40 106 Q54 102 68 106 L66 124 Q54 128 42 124Z', '#2a0806', 1.8) + C(54, 116, 6, U(id, 'em'), 0)
    + `<g>${C(54, 116, 7.5, U(id, 'em'), 0)}${blink(a, .8, .5)}</g>` + teeth(42, 106, 26, 4.4, '#ffe8c0', 5) + line('M44 112 V124 M54 112 V126 M64 112 V124', BR[2], 2.2)
    + E(46, 86, 6, 6.4, U(id, 'ey'), 1.6) + E(64, 85, 5.4, 6, U(id, 'ey'), 1.6) + C(44, 87, 2.4, OL, 0) + C(62, 86, 2.2, OL, 0) + C(43, 85.6, .8, '#fff', 0) + C(61, 84.6, .8, '#fff', 0)
    + P('M38 78 L52 82 L51 79 L39 75Z', OL, 1) + P('M58 80 L71 76 L72 79 L59 82Z', OL, 1);
  const horns = P('M42 76 Q36 64 30 62 Q38 72 36 80Z', U(id, 'b'), 1.4) + P('M82 74 Q88 62 94 60 Q86 70 88 78Z', U(id, 'b'), 1.4);
  const whistle = P('M58 72 L66 72 L66 60 L58 60Z', U(id, 'b'), 1.6) + P('M55 60 L69 60 L69 54 L55 54Z', U(id, 'c'), 1.4) + P('M58 54 L66 54 L64 46 L60 46Z', U(id, 'b'), 1.4) + line('M58 58 H66', OL, 1, .6)
    + (a ? risePuff(62, 38, 5, id, 1.6, 0) + risePuff(62, 38, 4, id, 1.6, .8) : puff(62, 36, 5, id, .8));
  const front = limb('M36 104 Q22 104 20 92', 4.6, '#c0301e') + P('M14 86 L20 84 L26 88 L22 92 L16 94Z', U(id, 'k'), 1.2)
    + `<g>${glow(14, 80, 12, id + 'eg')}${C(14, 80, 4.4, U(id, 'em'), 1.2)}${blink(a, .6, .4)}</g>`;
  return nsvg(d + sh(62, 32) + tail + back + legs + `<g>${body}${horns}${whistle}${face}${WP(front, 'throw', 36, 104)}${bob(a, 1.6, 1.2)}</g>`); });

/* ---------------------------------------------------------------- Summoner: Workmaster – Vorarbeiter, Lederschürze, Brille hochgeschoben, Schraubenschlüssel, Werkzeugkiste mit Drohnenteilen */
reg('workmaster', 'Workmaster', 'Summoner', (st = {}) => { const id = uid('cwm', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'lt', '#a86a3a', '#6a3a18', true, '#3a1e0a') + rg(id + 'hd', BR[0], BR[2], .38, .3, .85) + rg(id + 'gl', '#bfefff', '#2a7aa8', .35, .3, .85) + glowG(id + 'eg', '#5ac8ff', .8) + lg(id + 'tb', '#e04a3a', '#8a1a14'));
  const legs = limb('M58 114 L54 136', 7, U(id, 'k')) + limb('M78 114 L84 136', 7, U(id, 'k')) + P('M40 132 L62 132 L62 146 L38 146Z', '#2a1a10', 1.6) + P('M76 132 L98 132 L100 146 L74 146Z', '#2a1a10', 1.6);
  const box = P('M80 50 L114 46 L116 82 L82 86Z', U(id, 'tb'), 2) + P('M80 50 L114 46 L114 52 L80 56Z', '#5a0e0a', 1.2) + P('M92 44 Q98 38 104 44', 'none', 1.8) + rivets([[86, 80], [110, 76]], BR[0], 1.2)
    + C(96, 42, 8, U(id, 'b'), 1.6) + C(93, 42, 3, '#1a9a4a', 1) + line('M100 34 L110 26', OL, 2) + E(110, 25, 8, 1.8, '#3a3a44', 1)
    + line('M86 46 L82 30', OL, 3) + line('M86 46 L82 30', AG[1], 1.6) + P('M78 28 L86 28 L86 31 L78 31Z', AG[1], 1) + gear(106, 50, 5, 8, U(id, 'c'), {th:1.8, nohl:1, spin:a ? 4 : 0});
  const torso = P('M44 58 Q64 50 86 58 L90 116 Q66 122 42 116Z', U(id, 'b'), 2.2) + P('M48 66 L82 66 L86 120 Q64 124 46 120Z', U(id, 'lt'), 1.8) + line('M50 66 L46 58 M80 66 L84 58', '#3a1e0a', 2.2)
    + P('M56 84 L74 84 L74 96 L56 96Z', '#5a3010', 1.2) + line('M59 88 L71 88', '#2e1408', 1, .6) + shade('M80 58 L88 60 L90 116 L84 118Z', BR[3], .4) + hl('M50 72 Q48 92 49 110', .2);
  const head = P('M48 52 Q46 30 64 28 Q82 30 82 50 L80 58 L50 58Z', U(id, 'hd'), 2) + glow(56, 44, 8, id + 'eg') + C(56, 44, 3, '#bff0ff', 1) + C(70, 44, 2.8, '#bff0ff', 1)
    + P('M44 50 Q50 46 60 50 Q64 47 70 50 Q78 46 82 52 Q72 56 64 53 Q54 57 44 50Z', '#3a3e48', 1.6) + rivets([[64, 32], [78, 40]], BR[0], 1)
    + P('M46 34 Q64 26 82 34 L82 38 Q64 30 46 38Z', '#4a3a2a', 1.2) + C(54, 33, 5.4, BR[1], 1.4) + C(54, 33, 3.6, U(id, 'gl'), .9) + C(68, 32, 5, BR[1], 1.4) + C(68, 32, 3.4, U(id, 'gl'), .9);
  const backArm = limb('M84 66 Q96 82 90 98', 5.4, BR[2]) + C(90, 100, 4.6, AG[2], 1.2);
  const wrench = `<g transform="translate(26 70) rotate(-25)">${P('M-2.8 0 L2.8 0 L3 -40 L-3 -40Z', U(id, 's'), 1.6)}${P('M-8 -40 Q-10 -54 0 -56 L-1 -48 L3 -48 L4 -56 Q12 -54 8 -40Z', U(id, 's'), 1.6)}${P('M-5 2 Q0 8 5 2 L4 10 L-4 10Z', U(id, 's'), 1.4)}${hl('M-1.4 -6 V-36', .4)}</g>`;
  const frontArm = limb('M48 66 Q32 76 28 70', 5.6, BR[1]) + wrench + C(27, 70, 4.8, AG[1], 1.3) + line('M24 68 H30 M24 72 H30', OL, .8, .6);
  return nsvg(d + sh(66, 40) + box + backArm + legs + torso + head + WP(frontArm, 'throw', 48, 66)); });

/* ---------------------------------------------------------------- Summoner: Assembly Line – fahrbares Fließband, Greifarme, Stempel, halbfertige Drohne */
reg('assemblyline', 'Assembly Line', 'Summoner', (st = {}) => { const id = uid('cal', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'y', '#ffe050', '#e0a810') + rg(id + 'dr', BR[0], BR[2], .36, .3, .85) + glowG(id + 'bc', '#ff8a2a', .9) + rg(id + 'bl', '#fff0a0', '#ff6a1a', .4, .35, .8));
  const Y = U(id, 'y'), stripe = (x0, y0, x1, y1) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="#1a1a1a" stroke-width="5" stroke-dasharray="4 4"/>`;
  const wheels = [[18, 136], [56, 136], [94, 136]].map(([x, y]) => C(x, y, 9, U(id, 'k'), 1.8) + C(x, y, 3.4, BR[1], 1) + `<g transform="translate(${x} ${y})"><g>${line('M-6 0 H6 M0 -6 V6', '#8a8e9a', 1.2, .8)}${anim(a, spinA(2, -1))}</g></g>`).join('');
  const chassis = P('M2 112 L110 112 L112 130 L0 130Z', Y, 2.2) + `<path d="M4 124 L108 124" stroke="#1a1a1a" stroke-width="6" stroke-dasharray="6 6"/>` + rivets([[8, 116], [104, 116]], BR[0], 1.2);
  const tower = P('M84 30 L108 30 L110 112 L82 112Z', U(id, 'k'), 2.2) + P('M86 40 L106 40 L106 60 L86 60Z', '#1e2028', 1.2) + C(92, 50, 2.4, '#5aff8a', 1) + C(100, 50, 2.4, '#ff4a3a', 1) + rivets([[88, 104], [104, 104]], BR[0], 1.2)
    + `<g>${glow(96, 22, 14, id + 'bc')}${blink(a, .7, .3)}</g>` + P('M90 30 L102 30 L100 18 Q96 14 92 18Z', U(id, 'bl'), 1.6);
  const belt = P('M2 94 L86 94 L86 110 L2 110Z', '#2a2c34', 2) + [10, 26, 42, 58, 74].map(x => C(x, 102, 6, U(id, 's'), 1.2) + C(x, 102, 1.8, '#2a2c34', 0)).join('')
    + `<path d="M4 94 L84 94" stroke="#6a6e78" stroke-width="2" stroke-dasharray="3 3">${anim(a, '<animate attributeName="stroke-dashoffset" values="0;6" dur=".5s" repeatCount="indefinite"/>')}</path>`;
  const drone = C(30, 80, 13, U(id, 'dr'), 2) + P('M30 67 A13 13 0 0 1 43 80 L30 80Z', '#2a1a10', 1.4) + gear(35, 75, 4, 7, U(id, 'c'), {th:1.6, nohl:1}) + line('M36 79 L41 72', '#c8201a', 1, .9)
    + C(22, 80, 4.4, '#1a9a4a', 1.2) + line('M26 68 L24 58', OL, 2.4) + line('M26 68 L24 58', AG[1], 1.2) + E(24, 57, 10, 1.6, '#3a3a44', 1) + P('M24 92 L36 92 L34 95 L26 95Z', U(id, 'k'), 1);
  const stamp = rod('M58 20 L58 50', 5) + P('M44 12 L72 12 L72 22 L44 22Z', U(id, 'k'), 1.8) + line('M72 17 L86 34', OL, 4) + line('M72 17 L86 34', '#8a8e9a', 2)
    + `<g>${P('M46 50 L70 50 L70 62 L46 62Z', U(id, 'c'), 2)}${P('M48 62 L68 62 L68 66 L48 66Z', '#4a2014', 1.2)}${anim(a, '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 8;0 0" keyTimes="0;.6;.75;1" dur="1.8s" repeatCount="indefinite"/>')}</g>`;
  const claw = (x, y, s) => P(`M${x} ${y} Q${x - 10 * s} ${y + 4} ${x - 12 * s} ${y + 14} Q${x - 6 * s} ${y + 8} ${x - 2 * s} ${y + 8}Z`, U(id, 's'), 1.4) + P(`M${x} ${y} Q${x + 8 * s} ${y + 6} ${x + 6 * s} ${y + 16} Q${x + 2 * s} ${y + 8} ${x - 1 * s} ${y + 8}Z`, U(id, 's'), 1.4);
  const arm1 = limb('M84 70 L62 64 L36 50', 6, Y) + stripe(84, 70, 62, 64) + stripe(62, 64, 36, 50) + C(62, 64, 4.4, U(id, 'b'), 1.4) + C(84, 70, 5, U(id, 'b'), 1.4) + claw(34, 52, 1);
  const arm2 = limb('M84 86 L66 78 L50 84', 5, '#c89010') + C(66, 78, 3.6, U(id, 'b'), 1.2) + claw(48, 84, .8);
  return nsvg(d + sh(56, 56) + tower + stamp + arm2 + chassis + belt + drone + wheels + WP(arm1, 'thrust', 84, 70)); });

/* ---------------------------------------------------------------- Healer: Oilcan Mechanic – rundes Ölkännchen, Tülle als Nase, Schraubenschlüssel + Pinsel, tropft Öl */
reg('oilcan', 'Oilcan Mechanic', 'Healer', (st = {}) => { const id = uid('coc', st), a = ani(st);
  const d = defs(cdefs(id) + rg(id + 'g', '#7ae0a0', '#1e8a4a', .38, .3, .85) + rg(id + 'ol', '#5a4a2a', '#0a0806', .35, .3, .8) + rg(id + 'ey', '#ffffff', '#c8e8ff', .4, .35, .8));
  const puddle = E(52, 145, 28, 4, U(id, 'ol'), 1.2) + E(46, 144, 8, 1.2, '#8a7a4a', 0, ' opacity=".5"');
  const legs = limb('M50 128 L46 140', 5, '#3a3e48') + limb('M74 128 L78 140', 5, '#2e3238') + E(42, 141, 8, 4, U(id, 'b'), 1.4) + E(80, 141, 8, 4, U(id, 'b'), 1.4);
  const handle = P('M84 78 Q110 76 108 102 Q106 118 88 116 L88 110 Q100 110 100 100 Q100 84 84 86Z', U(id, 'b'), 1.8);
  const back = limb('M86 100 Q100 112 98 124', 4, '#2e3238') + `<g transform="translate(98 124) rotate(160)">${P('M-2 0 L2 0 L2 18 L-2 18Z', U(id, 'w'), 1.2)}${P('M-4 18 L4 18 L5 22 L-5 22Z', AG[1], 1)}${P('M-5 22 L5 22 L6 32 Q0 35 -6 32Z', '#3a2a14', 1.2)}</g>`;
  const can = P('M32 92 Q32 74 62 72 Q92 74 92 92 L92 120 Q92 132 62 132 Q32 132 32 120Z', U(id, 'g'), 2.4) + shade('M80 76 Q92 80 92 92 L92 120 Q92 130 78 131 Q88 108 80 76Z', '#0a3a1a', .4)
    + P('M30 104 Q62 110 94 104 L94 110 Q62 116 30 110Z', U(id, 'b'), 1.4) + rivets([[36, 108], [62, 112], [88, 108]], BR[0], 1)
    + P('M44 74 Q62 58 80 74 Q62 70 44 74Z', U(id, 'b'), 1.8) + P('M56 62 L68 62 L68 54 L56 54Z', U(id, 'b'), 1.6) + C(62, 52, 3, BR[1], 1.2) + hl('M38 88 Q40 80 48 77', .3, 1.2)
    + E(70, 120, 6, 3, '#1a1408', 0, ' opacity=".5"') + P('M72 72 Q74 80 72 86 Q70 80 70 74Z', '#1a1408', 0, ' opacity=".6"');
  const face = E(46, 88, 5.4, 6, U(id, 'ey'), 1.6) + E(60, 87, 5, 5.6, U(id, 'ey'), 1.6) + C(44.6, 89, 2.4, OL, 0) + C(58.6, 88, 2.2, OL, 0) + C(43.8, 87.6, .8, '#fff', 0) + C(58, 86.6, .8, '#fff', 0)
    + line('M40 80 Q46 77 51 80 M55 79 Q60 76 65 79', OL, 1.4) + P('M46 104 Q54 110 62 104', 'none', 1.4) + E(40, 98, 3, 1.8, '#ff9a8a', 0, ' opacity=".55"');
  const spout = P('M40 94 L8 74 L5 78 L36 100Z', U(id, 'b'), 1.8) + E(6.4, 76, 2.4, 3, '#1a1408', 1) + hl('M14 76 L34 90', .3)
    + (a ? `<g>${P('M6 81 Q3 86 6 88 Q9 86 6 81Z', U(id, 'ol'), .9)}<animateTransform attributeName="transform" type="translate" values="0 0;0 58" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.6s" repeatCount="indefinite"/></g>` : P('M6 81 Q3 86 6 88 Q9 86 6 81Z', U(id, 'ol'), .9));
  const wrench = `<g transform="translate(22 114) rotate(-20)">${P('M-2.2 0 L2.2 0 L2.4 -26 L-2.4 -26Z', U(id, 's'), 1.4)}${P('M-6 -26 Q-8 -36 0 -38 L-1 -32 L2 -32 L3 -38 Q10 -36 6 -26Z', U(id, 's'), 1.4)}</g>`;
  const front = limb('M36 112 Q24 118 22 112', 4.4, '#3a3e48') + wrench + C(22, 113, 4, AG[1], 1.2);
  return nsvg(d + puddle + sh(62, 30) + handle + back + legs + `<g>${can}${face}${spout}${bob(a, 1, 1.8)}</g>` + WP(front, 'slash', 36, 112)); });

/* ---------------------------------------------------------------- Healer: Steam Medic – hoch und schmal, Blasebalg-Brust, rotes Kreuz-Ventil, Stethoskop, Arztkoffer */
reg('steammedic', 'Steam Medic', 'Healer', (st = {}) => { const id = uid('csm', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'wh', '#ffffff', '#d8d8e0', false, '#9a9aa8') + lg(id + 'bw', '#c88a5a', '#7a4422') + rg(id + 'ey', '#e8fff8', '#4ad8b8', .4, .35, .8) + glowG(id + 'eg', '#5affd0', .8) + lg(id + 'rd', '#ff5a5a', '#b81a24'));
  const W = U(id, 'wh');
  const legs = limb('M56 108 L52 138', 4.6, '#5a5e6a') + limb('M70 108 L76 138', 4.6, '#4a4e5a') + P('M40 136 L58 136 L58 146 L38 146Z', '#2a2c34', 1.4) + P('M70 136 L88 136 L90 146 L68 146Z', '#2a2c34', 1.4) + C(54, 122, 3, BR[1], 1) + C(73, 122, 3, BR[1], 1);
  const bag = limb('M82 64 Q94 80 92 96', 4, '#c8c8d0') + C(92, 98, 3.6, '#5a5e6a', 1.2) + P('M82 102 Q92 96 102 102', 'none', 2) + P('M76 104 L108 104 L110 128 L74 128Z', '#2a1a14', 2) + P('M76 104 L108 104 L108 110 L76 110Z', '#4a2e20', 1.2)
    + P('M89 113 L95 113 L95 116 L98 116 L98 122 L95 122 L95 125 L89 125 L89 122 L86 122 L86 116 L89 116Z', U(id, 'rd'), 1) + C(80, 107, 1.4, BR[1], 0) + C(104, 107, 1.4, BR[1], 0);
  const torso = P('M48 54 L78 54 L80 110 L46 110Z', W, 2.2) + P('M52 64 L74 64 L76 98 L50 98Z', U(id, 'bw'), 1.6)
    + `<g>${line('M52 70 H74 M51 76 H75 M51 82 H75 M50 88 H76 M50 94 H76', '#4a2210', 1.6, .8)}${anim(a, '<animateTransform attributeName="transform" type="scale" values="1 1;1 .94;1 1" dur="2.2s" repeatCount="indefinite" additive="sum"/>')}</g>`
    + P('M50 98 L76 98 L78 104 L48 104Z', U(id, 'b'), 1.2) + shade('M72 54 L78 54 L80 110 L74 110Z', '#6a6a7a', .4) + hl('M51 58 V106', .3);
  const head = P('M52 52 L52 20 Q52 10 64 10 Q76 10 76 20 L76 52Z', W, 2) + shade('M70 12 Q76 14 76 22 L76 52 L71 52Z', '#8a8a9a', .4)
    + glow(58, 32, 10, id + 'eg') + C(58, 32, 5.6, BR[1], 1.4) + C(58, 32, 3.8, U(id, 'ey'), 1) + C(57, 31, 1, '#fff', 0) + C(70, 32, 2.6, '#3a3e48', 1)
    + P('M54 42 L68 42 L68 48 L54 48Z', '#3a3e48', 1.2) + line('M56 42 V48 M60 42 V48 M64 42 V48', '#8a8e98', .9)
    + `<g transform="translate(64 6)">${P('M-3 -9 L3 -9 L3 -3 L9 -3 L9 3 L3 3 L3 9 L-3 9 L-3 3 L-9 3 L-9 -3 L-3 -3Z', U(id, 'rd'), 1.6)}${C(0, 0, 2.4, BR[0], 1)}${anim(a, spinA(6))}</g>` + P('M61 13 L67 13 L67 16 L61 16Z', U(id, 'b'), 1);
  const steth = `<path d="M54 52 Q56 66 64 68 Q72 66 74 52" stroke="${OL}" stroke-width="4" fill="none"/><path d="M54 52 Q56 66 64 68 Q72 66 74 52" stroke="${BR[1]}" stroke-width="2.2" fill="none"/>` + line('M64 68 L62 80', OL, 3.6) + line('M64 68 L62 80', BR[1], 2) + C(62, 82, 4, U(id, 'b'), 1.4) + C(62, 82, 2, AG[1], 0);
  const front = limb('M50 60 Q36 68 30 62', 4.6, '#d8d8e0') + `<g transform="translate(28 60) rotate(-20)">${P('M0 -4 L-16 -6 L-22 -3 L-22 3 L-16 6 L0 4Z', U(id, 'b'), 1.6)}${P('M-22 -4 L-26 -5 L-26 5 L-22 4Z', U(id, 'c'), 1.2)}</g>`
    + C(30, 62, 4.2, '#5a5e6a', 1.2) + (a ? risePuff(2, 52, 4, id, 1.8, .2) : puff(4, 50, 4, id, .7));
  return nsvg(d + sh(64, 34) + bag + legs + torso + steth + head + WP(front, 'pump', 50, 60)); });

/* ---------------------------------------------------------------- Diener: Drone – Messingkugel, zwei Propeller, grünes Linsenauge, Nadelkanone */
reg('drone', 'Drone', 'Archer', (st = {}) => { const id = uid('cdr', st), a = ani(st);
  const d = defs(cdefs(id) + rg(id + 'sp', BR[0], BR[2], .36, .3, .85) + glowG(id + 'eg', '#5aff8a', .9) + rg(id + 'ln', '#e8ffe0', '#1a9a4a', .4, .35, .8));
  const rotor = x => `<g>${C(x, 20, 3, U(id, 'b'), 1.2)}<ellipse cx="${x}" cy="17" rx="17" ry="2.6" fill="#3a3a44" stroke="${OL}" stroke-width="1.2">${a ? '<animate attributeName="rx" values="17;3;17" dur=".22s" repeatCount="indefinite"/>' : ''}</ellipse>`
    + `<ellipse cx="${x}" cy="17" rx="17" ry="2" fill="#c8ccd8" opacity=".25"/></g>`;
  const masts = P('M33 38 L31 20 L37 20 L39 36Z', U(id, 's'), 1.4) + P('M57 36 L59 20 L65 20 L63 38Z', U(id, 's'), 1.4);
  const fins = P('M66 46 L84 38 L80 52 L68 56Z', U(id, 'c'), 1.6) + P('M68 62 L84 70 L74 74 L66 66Z', U(id, 'c'), 1.6);
  const ball = C(48, 56, 23, U(id, 'sp'), 2.6) + shade('M60 38 Q74 56 62 74 Q52 80 42 78 Q64 66 60 38Z', BR[3], .4)
    + P('M25 54 Q48 62 71 54 L71 60 Q48 68 25 60Z', U(id, 'c'), 1.6) + rivets([[32, 59], [44, 62], [56, 62], [66, 58]], BR[0], 1.3) + hl('M34 40 Q40 34 50 34', .3, 1.2);
  const cannon = P('M38 76 Q48 84 58 76 L56 82 Q48 88 40 82Z', U(id, 'k'), 1.6) + P('M42 82 L30 98 L35 101 L48 85Z', U(id, 's'), 1.6) + C(31, 99, 1.6, '#1a1a1a', 0);
  const eye = glow(31, 52, 13, id + 'eg') + C(31, 52, 9, U(id, 'b'), 1.8) + C(31, 52, 6.4, U(id, 'ln'), 1.4) + C(30, 52, 2.6, '#0a3a1a', 0) + C(28.6, 50, 1.2, '#fff', 0);
  const bobA = a ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="2.2s" repeatCount="indefinite"/>' : '';
  return `<g transform="translate(12 36)">${d}${shadow(48, 110, 20, 4)}<g>${masts}${rotor(34)}${rotor(62)}${fins}${ball}${WP(cannon, 'recoil', 48, 80)}${eye}${bobA}</g></g>`; });
return CIT_ART; }

/* Einhängen als Körper: art:{body:'cit_<key>', pal:'citadel'} – ohne Hände/Waffen von enemyArt2 */
EPAL.citadel = {m:'#e0a845', d:'#5e3a18', a:'#d0703e', a2:'#b8bec8', e:'#ffd84a'};
for(const k of ['brassgolem','gatehouse','sawrunner','pistonbrute','clockspider','springheel','rivetgunner','harpooner','rustalchemist','smogweaver','teslacoil','boilerimp','workmaster','assemblyline','oilcan','steammedic','drone'])
  EA2_BODY['cit_' + k] = () => ({svg:citArtInit()[k]({}), f:[30, 80], b:[90, 80], h:[60, 20], noHands:true});
EA2_BODY_FLY.cit_drone = 1;
