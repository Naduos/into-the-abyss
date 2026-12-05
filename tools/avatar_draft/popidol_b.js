/* === ENTWURF B (05.12.) Pop Idol "Glam/Diva", nicht eingebaut. Braucht popidol_base.js.
   Große platin-lavendel Locken , goldenes Stern-Diadem, langes blau-türkises Pailletten-Bühnenkleid mit Neckholder
   und seitlichem Schlitz (nur Wade sichtbar), weiße Handschuhe, Handmikro mit Kabel bis zum Boden, andere Hand elegant ausgestreckt.
   Drehpunkte: micarm 52/79, hiparm 72/79, Kopf 62/70. === */
const B4_PI_B = (() => {
const B = PIDB('pb'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('pbHr', '#fbf4ff', '#c4b0f0') + B.lg('pbHrB', '#e4d8fa', '#9a84d8') + B.lg('pbGown', '#3c74f0', '#16b4c4') + B.lg('pbBod', '#3a68e8', '#2a52c8')
  + B.lg('pbGold', '#fff0a0', '#e0a830') + B.lg('pbShoe', '#ffffff', '#b8c4dc');
/* Locken: Kreise entlang einer Kontur (Kopf-Koordinaten) */
const curls = (pts, fill) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${OL}" stroke-width="1.6"/>`).join('');
const backPts = [[44.6, 40, 6.4], [42.4, 52, 6.6], [42, 64, 6.6], [43.4, 76, 6.4], [46, 87, 6], [79.4, 40, 6.4], [81.6, 52, 6.6], [82, 64, 6.6], [80.6, 76, 6.4], [78, 87, 6], [52, 29, 6.4], [62, 26.4, 6.8], [72, 29, 6.4]];
const hairBack = `<g class="sgp-hairback">${P('M45 36 Q62 22 79 36 L82 88 Q62 96 42 88Z', u('HrB'), 1.6)}${curls(backPts, u('HrB'))}
  <path d="M38 60 Q36 68 38 76 M86 60 Q88 68 86 76" stroke="#fff" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/></g>`;
const frontPts = [[48.4, 41, 4.4], [54.4, 35.6, 4.6], [62, 33.8, 4.8], [69.6, 35.6, 4.6], [75.6, 41, 4.4]];
const hairFront = `<g class="sgp-hairfront">${P('M45.6 50 Q45 34 62 30.6 Q79 34 78.4 50 Q74 41 62 40.6 Q50 41 45.6 50Z', u('Hr'), 1.6)}${curls(frontPts, u('Hr'))}
  ${curls([[46.4, 50, 3.8], [77.6, 50, 3.8]], u('Hr'))}${gl('M52 31.6 Q55 29.6 58.4 30.4', .4, 1)}
  <g class="pi-tiara">${P('M49 32.6 Q62 26.4 75 32.6 L74.4 35 Q62 29 49.6 35Z', u('Gold'), 1.3)}${star(62, 25.4, 1.25, u('Gold'), 1)}<circle cx="62" cy="25.8" r="1.3" fill="${PK}" stroke="${OL}" stroke-width=".6"/>
  ${star(54, 29.6, .55, '#fff', .8)}${star(70, 29.6, .55, '#fff', .8)}</g></g>`;
/* Kleid */
const seq = (() => { let o = ''; for(let i = 0; i < 26; i++){ const t = (i * 37 % 26) / 26, y = 100 + (i * 53 % 54), w = 8 + (y - 97) * .28, x = 62 + (t - .5) * 2 * w; o += `<circle cx="${f1(x)}" cy="${y}" r=".65" fill="#fff" opacity="${(i % 3 ? .35 : .6)}"/>`; } return o; })();
const gown = `<g class="pi-skirtW"><g class="pi-skirt">${P('M54.6 96 L69.4 96 Q71 118 77.6 144 Q81.6 152 81.4 156.6 L42.6 156.6 Q42.4 152 46.4 144 Q53 118 54.6 96Z', u('Gown'), 1.8)}
  ${seq}<path d="M58 99 Q55 124 50 150 M66 99 Q68 120 71.6 140" stroke="#0e3a8a" stroke-width="1" fill="none" opacity=".5"/>
  <path d="M44.4 152 Q62 155.2 79.6 152" stroke="${u('Holo')}" stroke-width="2.2" fill="none"/>
  ${P('M67.6 120 Q70.6 138 75.2 156.6 L63.8 156.6 Q66.4 138 67.6 120Z', '#18246a', 1.5)}
  ${limb('M67.2 128 L67.8 150', 4.2, '#ffdcc4')}${P('M64.6 149.4 L70.6 149.4 Q74.6 151.6 75 156.6 L64.4 156.6Z', u('Shoe'), 1.4)}<path d="M69.6 150 L70.4 156.6" stroke="${OL}" stroke-width="1.2"/>
  ${P('M48 154 Q50.6 151.6 54.6 153 L55 156.6 L47.6 156.6Z', u('Shoe'), 1.3)}${gl('M56.4 102 Q54.4 120 50.6 138', .3, 1)}</g></g>`;
const torso = `<g class="pi-tor">${P('M53.8 77 Q62 74.6 70.2 77 L69.4 97.6 H54.6Z', u('Bod'), 1.7)}${seq.replace(/cy="(\d+)"/g, (m, y) => `cy="${78 + (+y - 100) * .34}"`).replace(/cx="([\d.]+)"/g, (m, x) => `cx="${f1(62 + (+x - 62) * .45)}"`)}
  <path d="M56.4 77.6 L59.6 71.4 M67.6 77.6 L64.4 71.4" stroke="${OL}" stroke-width="2.6"/><path d="M56.4 77.6 L59.6 71.4 M67.6 77.6 L64.4 71.4" stroke="#7ab4ff" stroke-width="1.2"/>
  ${P('M54.2 94.6 Q62 96.4 69.8 94.6 L70 98.6 Q62 100.2 54 98.6Z', u('Holo'), 1.4)}${star(62, 96.8, .62, u('Gold'), .8)}</g>`;
const cable = `<path class="pi-cable" d="M50.2 78.6 Q44 96 39.8 118 Q36 142 44.8 155.4" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M50.2 78.6 Q44 96 39.8 118 Q36 142 44.8 155.4" stroke="#4a4e6a" stroke-width="1" fill="none" stroke-linecap="round"/>`;
const armMic = `<g class="sgp-micarm">${limb('M52.8 79 Q45.6 86.4 46 91.6 Q49 84 51.4 76.6', 4.2, '#ffdcc4')}${limb('M46.2 89.6 Q49 83 51 77.6', 4.6, '#fff')}${cuff(45.6, 88.4, 48.4, 89.8, '#e4ecff')}
  ${B.handMic(51.4, 75.6, 54.2, 68.2)}${hand(51.4, 76.6, 3)}</g>`;
const armOut = `<g class="sgp-hiparm">${limb('M71.4 79 Q78 84 80.6 89.4', 4.2, '#ffdcc4')}${limb('M80.4 89.2 Q84.6 92.4 88 94.6', 4.6, '#fff')}${cuff(79.4, 91, 81.6, 88.2, '#e4ecff')}
  ${P('M87 92 Q91.6 91 93.6 93.4 L93.2 95 L89.4 97.6 Q86.6 97 87 92Z', '#ffdcc4', 1.2)}<path d="M90.4 92.4 L92.8 91 M91.4 94 L94 93.2" stroke="${OL}" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
const earring = `${star(50, 60.8, .42, u('Gold'), .7)}${star(74, 60.8, .42, u('Gold'), .7)}`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${gown}${torso}${B.neck('#7ab4ff')}${cable}${armOut}
  ${B.head('', hairFront, earring)}${armMic}${B.glints([[71, 112, 0], [52, 130, 1.1], [64, 86, 2.2], [75, 146, 2.9]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
