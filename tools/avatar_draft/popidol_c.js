/* === ENTWURF C (05.12.) Pop Idol "Idol/Streetstyle", nicht eingebaut. Braucht popidol_base.js.
   Pinke Twin-Tails mit türkisen Spitzen und Stern-Haargummis, Pastell-Holo-Bomberjacke mit türkisen Bündchen und Stern-Patch,
   weißes Shirt, Kopfhörer um den Hals, blaue Shorts über dunkeltürkisen Leggings, klobige Sneaker.
   Pose: Handmikro vor dem Kinn (Bildseite links), Peace-Zeichen neben dem Kopf. Drehpunkte: micarm 49/79, hiparm 75/79, Kopf 62/70. === */
const B4_PI_C = (() => {
const B = PIDB('pc'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('pcHr', '#ff8ac8', '#c8307e') + B.lg('pcHrB', '#f06ab4', '#9a2068') + B.lg('pcShort', '#5a84f4', '#2c48b0')
  + B.lg('pcLeg', '#1e7484', '#0e3a48') + B.lg('pcShoe', '#ffffff', '#d4dcef') + B.lg('pcTee', '#ffffff', '#dfe6f4')
  + `<linearGradient id="pcBomb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8e8ff"/><stop offset=".45" stop-color="#ffb4e0"/><stop offset="1" stop-color="#b8a4ff"/></linearGradient>`;
/* Twin-Tails (Kopf-Koordinaten) */
const tail = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(48)} 34 Q${X(30)} 38 ${X(31)} 62 Q${X(28)} 84 ${X(37)} 102 Q${X(40)} 84 ${X(41)} 66 Q${X(42)} 48 ${X(50)} 40Z`, u('HrB'), 1.8)
    + `<path d="M${X(34.6)} 86 Q${X(35)} 94 ${X(37)} 100" stroke="${TQ}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${X(34)} 50 Q${X(32)} 64 ${X(34)} 78" stroke="#ffd0ea" stroke-width="1" fill="none" opacity=".4" stroke-linecap="round"/>`; };
const hairBack = `<g class="sgp-hairback">${tail(false)}${tail(true)}${P('M46 52 Q42 30 62 27.6 Q82 30 78 52 L74 46 L50 46Z', u('HrB'), 1.8)}</g>`;
const hairFront = `<g class="sgp-hairfront">${P('M46.4 54 Q43.4 30 62 28.6 Q80.6 30 77.6 54 Q76 45 74.6 42 L72 44.6 L70.6 40.6 L66.6 44 L65 40.6 L61 44.2 L59 40.6 L55 44 L53.4 40.6 L50.6 44.6 L49.4 42 Q48 45 46.4 54Z', u('Hr'), 1.9)}
  ${gl('M52 34 Q56 30.6 62 30.4', .35, 1.1)}${star(47.4, 35.4, .8, TQ, 1)}${star(76.6, 35.4, .8, TQ, 1)}</g>`;
const shoe = (cx, s) => { const X = dx => f1(cx + s * dx);
  return P(`M${X(-4.6)} 145 Q${X(0)} 143.4 ${X(4.6)} 145 L${X(5)} 149 Q${X(9.4)} 149.6 ${X(9.6)} 153 L${X(9.6)} 156.6 L${X(-5.4)} 156.6 L${X(-5.2)} 149Z`, u('Shoe'), 1.6)
    + `<path d="M${X(-5.4)} 154 L${X(9.6)} 154" stroke="${TQ}" stroke-width="2.4"/><path d="M${X(-5.4)} 156.6 L${X(9.6)} 156.6" stroke="${OL}" stroke-width="1.6"/>`
    + `<path d="M${X(-3.6)} 150.6 Q${X(2)} 148.4 ${X(7)} 151.4" stroke="${PK}" stroke-width="1.6" fill="none"/>` + star(+X(-1), 147.6, .38, PK, .7); };
const legs = `<g class="pi-legs">${limb('M57.6 106 L57 147', 6, u('Leg'))}${limb('M66.4 106 L67 147', 6, u('Leg'))}${shoe(57, -1)}${shoe(67, 1)}</g>`;
const shorts = `<g class="pi-skirtW"><g class="pi-skirt">${P('M54 95.6 H70 L72.6 111.4 L63.4 112.4 L62 104.6 L60.6 112.4 L51.4 111.4Z', u('Short'), 1.7)}
  <path d="M52 109.4 L60.8 110.2 M63.2 110.2 L72 109.4" stroke="#9ab8ff" stroke-width="1" opacity=".6"/>${P('M53.8 94.6 Q62 96.2 70.2 94.6 L70.4 98.4 Q62 100 53.6 98.4Z', PK, 1.4)}</g></g>`;
const bomb = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(48.4)} 79.6 Q${X(52.6)} 74.6 ${X(58.4)} 75.4 L${X(58.6)} 97 L${X(49.6)} 97.4 Q${X(47.4)} 88 ${X(48.4)} 79.6Z`, u('Bomb'), 1.7); };
const torso = `<g class="pi-tor">${P('M54 76 Q62 73.4 70 76 L69.6 97 H54.4Z', u('Tee'), 1.6)}${star(62, 87, .75, PK, .9)}
  ${bomb(false)}${bomb(true)}<path d="M49.6 96.4 L58.6 96.4 M65.4 96.4 L74.4 96.4" stroke="${OL}" stroke-width="4.4"/><path d="M49.6 96.4 L58.6 96.4 M65.4 96.4 L74.4 96.4" stroke="${TQ}" stroke-width="2.6"/>
  <path d="M51 95.6 L51 97.2 M53 95.6 L53 97.2 M55 95.6 L55 97.2 M57 95.6 L57 97.2 M67 95.6 L67 97.2 M69 95.6 L69 97.2 M71 95.6 L71 97.2 M73 95.6 L73 97.2" stroke="${B.TQD}" stroke-width=".6"/>
  ${star(53.2, 86.4, .7, GD, .9)}<path d="M70.6 82 L72.6 81.4 M70.8 84 L72.8 83.4" stroke="#7a68c8" stroke-width=".8" opacity=".6"/>${gl('M50.6 82 Q50.4 88 51 93', .3, 1)}</g>`;
const collar = `<path d="M55.6 76.4 Q62 79.6 68.4 76.4" stroke="${OL}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M55.6 76.4 Q62 79.6 68.4 76.4" stroke="${TQ}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const phones = `<g class="pi-phones"><path d="M55 74 Q62 81.6 69 74" stroke="${OL}" stroke-width="3" fill="none"/><path d="M55 74 Q62 81.6 69 74" stroke="#e4ecff" stroke-width="1.4" fill="none"/>
  ${P('M51.4 72.4 Q55 70.6 57.4 73.4 L56.8 78 Q53.2 79.6 51.2 77Z', B.BL, 1.4)}${P('M72.6 72.4 Q69 70.6 66.6 73.4 L67.2 78 Q70.8 79.6 72.8 77Z', B.BL, 1.4)}
  <circle cx="54.4" cy="75.2" r="1.3" fill="${PK}"/><circle cx="69.6" cy="75.2" r="1.3" fill="${PK}"/></g>`;
const armMic = `<g class="sgp-micarm">${limb('M48.8 80 Q42.4 87.4 43.4 93 Q47 88 50 81.6', 6, u('Bomb'))}${cuff(45, 89.6, 48.6, 91.4)}
  ${B.handMic(50.4, 80, 53.4, 72.6)}${hand(50, 81, 3.1)}</g>`;
const armPeace = `<g class="sgp-hiparm">${limb('M75.4 80 Q84.6 80.6 85.6 76 Q85.4 70.4 82.6 66.4', 6, u('Bomb'))}${cuff(80.4, 68.6, 84.6, 67)}
  ${limb('M81 62.4 L79.6 56.6', 1.9, '#ffdcc4')}${limb('M83 62.4 L84.8 56.8', 1.9, '#ffdcc4')}${hand(82, 64, 3.1)}</g>`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${legs}${shorts}${torso}${B.neck(null)}${collar}${phones}
  ${B.head('', hairFront)}${armMic}${armPeace}${B.glints([[71, 88, 0], [50, 92, 1.2], [92, 54, 2.4]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
