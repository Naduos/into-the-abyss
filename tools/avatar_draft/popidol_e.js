/* === ENTWURF E (05.12.) Pop Idol "Retro-80s-Disco", nicht eingebaut. Braucht popidol_base.js.
   Große gefönte platinblonde Haare mit türkisem Stirnband und Stern, blauer Glitzer-Overall mit weißem Spitzkragen,
   breite Holo-Schulterpolster, pinker Gürtel, Schlaghosen, weiße Plateauschuhe. Mikro mit Discokugel-Kopf (Bildseite links),
   rechte Hand zeigt schräg nach oben (Disco-Pose). Discokugel-Ohrringe. Drehpunkte: micarm 47/80, hiparm 77/79, Kopf 62/70. === */
const B4_PI_E = (() => {
const B = PIDB('pe'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('peHr', '#fff4d4', '#e8b868') + B.lg('peHrB', '#f4dca4', '#c89040') + B.lg('peSuit', '#4c7ef6', '#2236a4') + B.lg('peShoe', '#ffffff', '#d4dcef')
  + `<radialGradient id="peBall" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#c4ccdc"/><stop offset="1" stop-color="#7a86a4"/></radialGradient>`;
const hairBack = `<g class="sgp-hairback">${P('M42 52 Q30 30 50 20 Q62 14 74 20 Q94 30 82 52 Q92 68 87 86 Q80 78 78 66 L46 66 Q44 78 37 86 Q32 68 42 52Z', u('HrB'), 1.9)}
  <path d="M38 60 Q36 72 39 80 M86 60 Q88 72 85 80 M48 24 Q42 30 40 40 M76 24 Q82 30 84 40" stroke="#fff8e4" stroke-width="1" fill="none" opacity=".4" stroke-linecap="round"/></g>`;
const hairFront = `<g class="sgp-hairfront">${P('M44.6 54 Q39 32 62 26 Q85 32 79.4 54 Q77 44 71 40.4 Q66 45 62 41 Q58 45 53 40.4 Q47 44 44.6 54Z', u('Hr'), 1.9)}
  <path d="M53 40.4 Q50 34 54 30 M71 40.4 Q74 34 70 30" stroke="${OL}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M45.4 41 Q62 32.6 78.6 41" stroke="${OL}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M45.4 41 Q62 32.6 78.6 41" stroke="${TQ}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  ${star(62, 36.4, .75, GD, 1)}</g>`;
const ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#peBall)" stroke="${OL}" stroke-width="1"/><path d="M${f1(x - r)} ${y} H${f1(x + r)} M${x} ${f1(y - r)} V${f1(y + r)} M${f1(x - r * .8)} ${f1(y - r * .5)} H${f1(x + r * .8)} M${f1(x - r * .8)} ${f1(y + r * .5)} H${f1(x + r * .8)}" stroke="#6a7698" stroke-width=".45"/><circle cx="${f1(x - r * .35)}" cy="${f1(y - r * .35)}" r="${f1(r * .22)}" fill="#fff" opacity=".8"/>`;
const earrings = `<path d="M50.2 58 V60.4 M73.8 58 V60.4" stroke="${OL}" stroke-width=".9"/>${ball(50.2, 62.2, 1.9)}${ball(73.8, 62.2, 1.9)}`;
const sparkle = (() => { let o = ''; for(let i = 0; i < 18; i++){ const x = 50 + (i * 37 % 24), y = 80 + (i * 29 % 70); o += `<circle cx="${x}" cy="${y}" r=".55" fill="#fff" opacity="${i % 3 ? .3 : .55}"/>`; } return o; })();
const flare = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(52.4)} 100 L${X(61.8)} 100 L${X(60.8)} 128 L${X(63)} 151 L${X(47.4)} 151 L${X(53.6)} 128Z`, u('Suit'), 1.8)
    + `<path d="M${X(57.4)} 104 L${X(57)} 128 L${X(55.4)} 148" stroke="#16286e" stroke-width=".9" fill="none" opacity=".6"/>`
    + P(`M${X(47)} 151 L${X(63.4)} 151 L${X(63.4)} 156.6 L${X(46)} 156.6Z`, u('Shoe'), 1.5) + `<path d="M${X(46.6)} 153.8 L${X(63.4)} 153.8" stroke="${PK}" stroke-width="1.6"/>`; };
const legs = `<g class="pi-legs">${flare(false)}${flare(true)}</g>`;
const pad = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(40.6)} 83 Q${X(39.6)} 75.4 ${X(47.6)} 74.4 L${X(56.4)} 75.4 L${X(55.4)} 81.4 Q${X(48)} 84.6 ${X(40.6)} 83Z`, u('HoloV'), 1.7)
    + `<path d="M${X(43)} 77.6 Q${X(47)} 76 ${X(52)} 76.6" stroke="#fff" stroke-width=".9" fill="none" opacity=".4"/>`; };
const torso = `<g class="pi-tor">${P('M50.6 78 Q62 74 73.4 78 L72.4 100.4 H51.6Z', u('Suit'), 1.8)}
  ${P('M57.6 75.2 L62 86 L51.6 79.6Z', '#fff', 1.4)}${P('M66.4 75.2 L62 86 L72.4 79.6Z', '#fff', 1.4)}
  ${P('M51.4 95.2 Q62 97.4 72.6 95.2 L72.8 100.6 Q62 102.6 51.2 100.6Z', PK, 1.5)}${star(62, 98, .7, GD, .8)}</g>`;
const discoMic = `<g class="sgp-mic"><path d="M48.8 80.4 L52.4 71.6" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M48.8 80.4 L52.4 71.6" stroke="#e8eefc" stroke-width="3.4" stroke-linecap="round"/>
  ${ball(53.8, 68, 4.2)}</g>`;
const armMic = `<g class="sgp-micarm">${limb('M46.6 81 Q40.4 88.6 42 93.4 Q46 88 48.8 82', 5.4, u('Suit'))}${cuff(44, 89.6, 47.6, 91.4, PK)}${discoMic}${hand(48.8, 81.4, 3.1)}</g>`;
const armUp = `<g class="sgp-hiparm">${limb('M77.4 80 Q83.4 77 86.4 71.4 Q89 66 91.2 62.6', 5.4, u('Suit'))}${cuff(87.6, 66.6, 91.2, 68.4, PK)}
  ${limb('M92.6 60 L95.6 55.4', 1.8, '#ffdcc4')}${hand(91.8, 61.6, 3.1)}</g>`;
const body = `${B.shadow(36)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${legs}<g class="pi-sparkle">${sparkle}</g>${torso}${B.neck(null)}${pad(false)}${pad(true)}
  ${B.head('', hairFront, earrings)}${armMic}${armUp}${B.glints([[70, 90, 0], [55, 120, 1.1], [68, 140, 2.2], [98, 50, 2.9]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
