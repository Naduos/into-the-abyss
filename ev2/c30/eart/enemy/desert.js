/* === ENTWURF Biom „The Scorching Sands“ (intern desert): Körper cactus, beetle, aloe, scorpion, djinn, whirl, worm (flower aus forest.js) ===
   Normale Gegner: Barrel Cactus Guard, Scarab Shieldback, Oasis Bloom, Aloe Healer, Scorpion Hexer, Dust Djinn, Sun Cactus Mage, Dust Devil,
   Needle Cactus, Scorpion Stinger, Brood Worm, Scarab Caller, Saguaro Brute, Sandworm Ravager, Dune Burrower, Dune Stalker (+ Diener Scarab).
   Design wie bisher: Kakteen im Tontopf mit Blüte (a2), Skarabäen, Aloe-Rosette, Skorpione mit Gliederschwanz, Dschinn mit Turban,
   Sandwirbel, Sandwürmer mit Rundmaul. Braucht common.js und (für Oasis Bloom) forest.js. */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones, grp} = EA2;
const pot = id => `${defs(lg('ea2Pot', '#e08a4a', '#9a4a1e'))}${P('M36 135 Q60 128 84 135 L80 146 H40Z', 'url(#ea2Pot)', 1.8)}${P('M34 132 H86 V137 H34Z', '#c8743a', 1.6)}${line('M42 141 H78', '#7a3410', 1, .5)}`;

/* ---------- Kaktus (Barrel Cactus Guard, Sun Cactus Mage, Needle Cactus, Saguaro Brute) ---------- */
EA2_BODY.cactus = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'cb', T.mL, T.m, false, T.mD) + rg(id + 'fl', lt(Pl.a2, .3), mix(Pl.a2, Pl.d, .25), .5, .4, .7));
  const CB = `url(#${id}cb)`;
  const arm = (dd, w) => `<path d="${dd}" stroke="${OL}" stroke-width="${w + 3.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${dd}" stroke="${CB}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const arms = grp('ewf', arm('M44 82 H29 Q20 82 20 72 V56', 13) + line('M22 70 V60 M26 80 H40', T.mD, 1.2, .6), [44, 82]) + grp('ewb', arm('M76 96 H91 Q100 96 100 86 V70', 13) + line('M98 84 V74 M94 94 H80', T.mD, 1.2, .6), [76, 96]);
  const trunk = `${P('M40 50 Q40 30 60 30 Q80 30 80 50 V134 H40Z', CB, 2.4)}${line('M50 37 V132 M60 32 V133 M70 37 V132', T.mD, 1.4, .55)}${hl('M44 46 Q44 38 50 34', .28, 1)}`;
  const sp = [[40, 46], [80, 50], [39, 106], [81, 114], [44, 124], [16, 64], [24, 57], [96, 78], [104, 74], [80, 72], [41, 66], [60, 42], [52, 90], [70, 98], [60, 118]];
  const spines = `<g stroke="${Pl.a}" stroke-width="1.5" stroke-linecap="round">${sp.map(([x, y]) => `<path d="M${x} ${y} l-4.4 -3 M${x} ${y} l4.4 -3 M${x} ${y} v-4.6"/>`).join('')}</g>${sp.map(([x, y]) => C(x, y, 1.1, mix(Pl.a, Pl.d, .5), 0)).join('')}`;
  const flower = `<g transform="translate(60 27)">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-6" rx="4.2" ry="6.6" transform="rotate(${a})" fill="url(#${id}fl)" stroke="${OL}" stroke-width="1.3"/>`).join('')}${C(0, 0, 3.4, '#fff1a0', 1.1)}</g>`;
  const face = `${eye(52, 60, 4.2, '#fff', -1)}${eye(68, 60, 4.2, '#fff', 1)}${frown(60, 73, 13, 2.4)}`;
  return {svg:`${d}${shadow(60, 31)}${pot(id)}${arms}${trunk}${spines}${grp('edp', flower, [60, 27])}${face}`, f:[20, 56], b:[100, 70], h:[60, 18], pf:[44, 82], pb:[76, 96]}; };

/* ---------- Skarabäus (Scarab Shieldback, Scarab Caller, Scarab) ---------- */
EA2_BODY.beetle = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(rg(id + 'sh', lt(Pl.m, .3), mix(Pl.m, Pl.d, .4), .4, .25, .85) + rg(id + 'hd', lt(Pl.d, .25), Pl.d, .4, .3, .8));
  const leg = (dd, far) => limb(dd, far ? 3.4 : 4, far ? dk(Pl.d, .2) : lt(Pl.d, .12));
  const legs = leg('M40 106 L28 124 L20 142', 0) + leg('M56 110 L52 128 L48 144', 0) + leg('M76 108 L84 126 L92 142', 1) + leg('M90 102 L104 118 L110 136', 1);
  const shell = `${E(66, 84, 44, 32, `url(#${id}sh)`, 2.6)}${line('M66 53 V115', OL, 2.4)}
    ${shade('M66 116 Q96 114 108 92 Q110 80 104 70 Q104 100 66 108Z', Pl.d, .35)}
    ${line('M40 66 Q54 58 63 63 M70 62 Q86 58 96 70', Pl.a, 3.4, .85)}${line('M44 92 Q52 100 62 102 M72 102 Q88 100 98 90', Pl.a, 2, .5)}
    ${hl('M38 74 Q42 62 54 58', .3, 1.2)}${hl('M76 58 Q86 59 92 64', .22, 1)}`;
  const head = `${limb('M15 80 Q5 64 13 52', 2.6, Pl.a)}${limb('M22 76 Q20 60 28 52', 2.2, Pl.a)}${E(29, 88, 18, 16, `url(#${id}hd)`, 2.2)}
    ${limb('M14 96 Q4 100 2 108', 2.6, lt(Pl.d, .12))}${limb('M18 101 Q12 108 14 114', 2.6, lt(Pl.d, .12))}
    ${eye(21, 84, 3.8, lum(Pl.e) < .3 ? '#ffe9b0' : Pl.e, -1)}${eye(32, 82, 3.2, lum(Pl.e) < .3 ? '#ffe9b0' : Pl.e, 1)}${hl('M20 76 Q26 72 32 73', .25, 1)}`;
  return {svg:`${d}${shadow(62, 43)}${legs}${shell}${grp('ewf', head, [46, 90])}`, f:[14, 104], b:[92, 66], h:[66, 52], pf:[46, 90]}; };

/* ---------- Aloe (Aloe Healer) ---------- */
EA2_BODY.aloe = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'lf', T.mL, T.mD) + rg(id + 'bl', T.mL, T.mD, .4, .3, .85));
  const lf = a => `<g transform="rotate(${a} 60 136)"><path d="M60 136 Q49 92 60 30 Q71 92 60 136Z" fill="url(#${id}lf)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60 128 Q57 90 60 40" stroke="${T.mD}" stroke-width="1" fill="none" opacity=".6"/>${C(60, 70, 1.8, Pl.a, 0)}${C(60, 96, 1.8, Pl.a, 0)}
    <path d="M56.2 62 l-2.4 -1.6 M63.8 62 l2.4 -1.6" stroke="${Pl.a}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  const leaves = grp('ewf', lf(-70), [60, 136]) + [-48, 70, 48].map(lf).join('') + [-24, 24, 0].map(lf).join('');
  const stalk = `${limb('M60 32 V12', 2.4, mix(Pl.m, Pl.d, .2))}${[[60, 8], [56, 14], [64, 15], [60, 19]].map(([x, y]) => E(x, y, 2.6, 3.6, Pl.a2, 1)).join('')}`;
  const face = `${E(60, 102, 18, 16, `url(#${id}bl)`, 2.2)}${eye(53, 100, 3.8, '#fff', 0)}${eye(67, 100, 3.8, '#fff', 0)}${line('M49 95 L56 96.4 M71 95 L64 96.4', OL, 1.6)}
    ${P('M54 109 Q60 114 66 109', 'none', 2)}${hl('M47 96 Q49 90 55 88', .3, 1)}`;
  return {svg:`${d}${shadow(60, 35)}${pot(id)}${grp('edp', stalk, [60, 14])}${leaves}${face}`, f:[22, 104], b:[98, 100], h:[60, 26], pf:[60, 136]}; };

/* ---------- Skorpion (Scorpion Hexer, Scorpion Stinger, Dune Stalker) ---------- */
EA2_BODY.scorpion = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(rg(id + 'sg', T.mL, mix(Pl.m, Pl.d, .35), .38, .3, .85) + lg(id + 'cl', lt(Pl.a, .2), mix(Pl.a, Pl.d, .35)));
  const SG = `url(#${id}sg)`;
  const legs = [['M50 116 L40 132 L36 142', 0], ['M62 118 L58 134 L56 144', 0], ['M76 118 L82 134 L86 144', 1], ['M88 114 L98 130 L104 140', 1]].map(([p, f]) => limb(p, 3, f ? mix(Pl.m, Pl.d, .5) : mix(Pl.m, Pl.d, .2))).join('');
  /* Schwanz als Kette von Segmenten entlang einer Kurve */
  const tp = 'M86 104 Q112 96 112 70 Q112 40 90 28 Q78 24 70 31';
  const tail = `<path d="${tp}" stroke="${OL}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="${tp}" stroke="${SG}" stroke-width="13.4" fill="none" stroke-linecap="round"/>
    <path d="${tp}" stroke="${mix(Pl.m, Pl.d, .55)}" stroke-width="13.4" fill="none" stroke-dasharray="1.6 8.4" opacity=".8"/><path d="M104 92 Q112 80 110 62" stroke="#fff" stroke-width="1" fill="none" opacity=".22" stroke-linecap="round"/>
    <path d="M90 28 Q100 32 106 44" stroke="${mix(Pl.m, Pl.d, .5)}" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round"/>`;
  const sting = `${P('M72 26 Q57 25 55 41 Q63 38 70 37Z', lt(Pl.a2, .1), 1.8)}<circle cx="57" cy="40" r="5" fill="${Pl.e}" opacity=".25"/>${C(57.6, 39.6, 2.6, Pl.e, 1)}`;
  const body = `${E(68, 106, 30, 16, SG, 2.6)}${line('M56 93 V119 M68 91 V121 M80 93 V119', mix(Pl.m, Pl.d, .5), 1.4, .7)}${hl('M48 100 Q56 92 70 91', .28, 1)}`;
  const claw = (arm, pin) => limb(arm, 6.4, Pl.m) + P(pin, `url(#${id}cl)`, 1.8);
  const claws = grp('ewb', claw('M40 104 Q26 98 18 88', 'M18 88 Q3 82 6 69 Q14 73 18 79 Q20 69 28 70 Q28 82 18 88Z'), [40, 104]) + grp('edp', claw('M42 112 Q26 116 16 112', 'M16 112 Q1 112 2 99 Q10 101 14 105 Q14 95 22 96 Q24 108 16 112Z'), [30, 108]);
  const head = `${E(42, 104, 11.4, 10, SG, 2.2)}${glowEye(38, 100, 2.4, 2.4, Pl.e)}${glowEye(45.4, 99, 2.4, 2.4, Pl.e)}${line('M35 96 L40 97.6 M48 95 L43 97', OL, 1.4)}`;
  return {svg:`${d}${shadow(62, 45)}${legs}${grp('ewf', tail + sting, [86, 104])}${body}${claws}${head}`, f:[18, 88], b:[90, 60], h:[42, 92], pf:[86, 104], pb:[40, 104]}; };

/* ---------- Dschinn (Dust Djinn) ---------- */
EA2_BODY.djinn = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'bd', T.mL, T.mD) + lg(id + 'tl', T.m, lt(Pl.m, .45)) + rg(id + 'hd', T.mL, T.m, .4, .32, .8) + lg(id + 'tb', '#ffffff', lt(Pl.a2 === '#ffffff' ? '#d8dce8' : Pl.a2, .1)));
  const tail = `${P('M48 96 Q28 116 52 128 Q72 136 60 145 Q86 136 75 119 Q65 108 76 96Z', `url(#${id}tl)`, 2, ' fill-opacity=".92"')}${line('M54 108 Q46 118 56 124 M66 112 Q72 122 66 130', T.mD, 1.2, .5)}`;
  const torso = `${P('M40 52 Q60 44 80 52 L76 100 H44Z', `url(#${id}bd)`, 2.2)}${P('M44 54 L52 52 L54 98 H45Z', mix(Pl.m, Pl.d, .45), 1.4)}${P('M76 54 L68 52 L66 98 H75Z', mix(Pl.m, Pl.d, .6), 1.4)}${line('M53 54 L55 97 M67 54 L65 97', Pl.a, 1.4, .9)}
    ${P('M43 70 H77 V76 H43Z', 'url(#ea2Gold)', 1.4)}${C(60, 73, 2.4, '#d8304a', 1)}${hl('M46 60 Q45 72 46 84', .25, 1)}`;
  const arms = grp('ewf', limb('M42 56 Q26 62 22 78', 9.4, T.mL) + C(22, 80, 4.6, T.m, 1.5) + P('M18 72 H27 V76 H18Z', 'url(#ea2Gold)', 1.2), [42, 56]) +
    grp('ewb', limb('M78 56 Q94 62 98 78', 9.4, T.mD) + C(98, 80, 4.6, T.mD, 1.5) + P('M93 72 H102 V76 H93Z', 'url(#ea2Gold)', 1.2), [78, 56]);
  const head = `${C(60, 35, 16, `url(#${id}hd)`, 2.2)}${P('M42 30 Q41 8 60 8 Q79 8 78 30 Q60 23 42 30Z', `url(#${id}tb)`, 2)}${line('M45 22 Q60 16 75 22', '#a8b0c0', 1.2, .7)}
    ${C(60, 18, 4, Pl.a, 1.4)}${C(59, 17, 1.2, '#fff', 0, ' opacity=".6"')}${limb('M78 24 Q90 19 93 30', 3.4, '#ffffff')}
    ${eye(53, 35, 3.4, Pl.e, -1, {noPupil:1})}${eye(67, 35, 3.4, Pl.e, 1, {noPupil:1})}${P('M52 43 Q60 49 68 43', 'none', 2)}${P('M54 47 Q60 60 66 47 Q60 51 54 47Z', '#1a1a1a', 0, ' opacity=".7"')}`;
  return {svg:`${d}${shadow(60, 20)}${tail}${torso}${arms}${head}`, f:[22, 80], b:[98, 80], h:[60, 6], fly:1, pf:[42, 56], pb:[78, 56]}; };

/* ---------- Sandwirbel (Dust Devil) ---------- */
EA2_BODY.whirl = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'm', T.mL, T.mD) + lg(id + 'a', lt(Pl.a, .2), mix(Pl.a, Pl.d, .3)));
  const bands = [[18, 30, 102, 1], [24, 50, 96], [30, 70, 90], [36, 88, 84], [42, 104, 78], [48, 118, 72], [54, 130, 66]].map(([x, y, x2, top], i) =>
    top ? P(`M${x} ${y} Q60 14 ${x2} ${y} Q60 46 ${x} ${y}Z`, `url(#${id}m)`, 2) :
    P(`M${x} ${y} Q60 ${y + 11} ${x2} ${y} Q60 ${y - 13} ${x} ${y}Z`, `url(#${id}${i % 2 ? 'a' : 'm'})`, 1.8, ' fill-opacity=".95"') + line(`M${x + 6} ${y + 1} Q60 ${y + 7} ${x2 - 6} ${y + 1}`, T.mD, 1, .5)).join('');
  const streaks = limb('M30 36 Q14 48 28 62', 2.2, Pl.a2) + limb('M92 40 Q108 54 92 66', 2.2, Pl.a2) + limb('M40 90 Q26 100 38 112', 2.2, Pl.a2);
  const grit = [[16, 44], [104, 34], [22, 96], [98, 92], [12, 70], [108, 74], [30, 124], [90, 118]].map(([x, y], i) => C(x, y, 1.4 + (i % 3) * .5, i % 2 ? Pl.a : Pl.a2, .9)).join('');
  const ec = lum(Pl.e) < .3 ? '#fff' : Pl.e;
  const face = `${eye(50, 54, 4.4, ec, -1)}${eye(70, 54, 4.4, ec, 1)}${E(60, 70, 7, 4.4, '#2a1a0a', 1.4)}`;
  /* Fuß des Wirbels steht auf dem Boden: Spitze bis y≈145, Staubring am Boden */
  const foot = `${P('M54.6 130 Q58 140 59.4 146 Q61 140 65.4 130 Q60 134 54.6 130Z', `url(#${id}m)`, 1.6)}
    ${E(60, 144.6, 15, 3.4, Pl.a, 1.4, ' fill-opacity=".9"')}${line('M47 143 Q53 139 60 140.6 M66 141 Q71 140 74 142', T.mD, 1.1, .7)}
    ${[[40, 141, 1.6], [80, 140, 1.4], [44, 136, 1.1], [77, 135, 1.2]].map(([x, y, r]) => C(x, y, r, Pl.a2, .8)).join('')}`;
  return {svg:`${d}${shadow(60, 22)}${foot}${bands}${streaks}${grit}${face}${hl('M30 28 Q44 22 58 21', .3, 1)}`, f:[26, 62], b:[94, 66], h:[60, 20]}; };

/* ---------- Sandwurm (Brood Worm, Sandworm Ravager, Dune Burrower) ---------- */
EA2_BODY.worm = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'wb', T.mL, T.mD, false) + lg('ea2Sand', '#e8c07a', '#b88a4a'));
  const path = 'M78 140 Q92 100 80 70 Q66 40 44 34';
  const mound = `${E(60, 140, 52, 10, 'url(#ea2Sand)', 2)}${line('M14 138 Q30 128 46 136 M74 136 Q90 126 106 138', '#f2d498', 2.6)}${[[22, 142], [96, 141], [36, 145], [86, 145]].map(([x, y]) => C(x, y, 1.4, '#8a6a3a', 0)).join('')}`;
  const body = `<path d="${path}" stroke="${OL}" stroke-width="43" fill="none" stroke-linecap="round"/><path d="${path}" stroke="url(#${id}wb)" stroke-width="38" fill="none" stroke-linecap="round"/>
    ${[[84, 124], [87, 104], [84, 84], [74, 64], [60, 48]].map(([x, y]) => line(`M${x - 18} ${y - 4} Q${x} ${y + 8} ${x + 18} ${y - 2}`, mix(Pl.m, Pl.d, .55), 2, .75) + line(`M${x - 16} ${y - 1} Q${x} ${y + 10} ${x + 16} ${y + 1}`, '#fff', .9, .18)).join('')}
    ${line('M88 118 Q97 104 95 92', Pl.a, 4.4, .55)}${hl('M70 128 Q78 106 72 86', .22, 1.2)}`;
  const mouth = `<g transform="rotate(-30 36 32)">${E(36, 32, 16.5, 20.5, Pl.a2, 2.6)}${E(34, 32, 12, 15, mix(Pl.a2, '#000', .3), 1.2)}${E(34, 32, 8.6, 11.6, '#1a0606', 0)}</g>
    <g>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M34 32 l-1.8 -12.6 l4.6 4.4Z" transform="rotate(${a - 30} 34 32)" fill="#f2ead8" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>`).join('')}</g>`;
  return {svg:`${d}${mound}${body}${grp('ewf', mouth, [36, 32])}`, f:[30, 80], b:[96, 90], h:[44, 12], noHands:1, pf:[36, 32]}; };
})();

/* ===== 08.12. Neu gezeichnet (Stil wie die neuen Poacher, Regel 17b): Dune Burrower, Scarab ===== */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones, grp} = EA2;
/* ---------- Dune Burrower: gepanzerter Grab-Wurm mit Sichel-Mandibeln (Hinterhalt), Rückenflosse wie ein Sandhai,
   bricht mit Sandfontäne aus dem Hügel ---------- */
EA2_BODY.burrowmaw = Pl => { const id = Pl.id, RB = '#7a2a1a';
  const d = defs(lg(id + 'pl', '#e8c890', '#a87a4a', true, '#5a3a18') + lg(id + 'sg', '#c89a62', '#6a4a22', false) + lg('ea2Sand', '#e8c07a', '#b88a4a') + rg(id + 'hd', '#e8cc98', '#8a5e30', .35, .3, .85) + lg(id + 'md', '#f4ead2', '#d8c49a', true, '#6a2a14'));
  const mound = E(64, 140, 52, 10, 'url(#ea2Sand)', 2) + line('M18 138 Q32 128 48 136 M78 136 Q94 126 110 138', '#f2d498', 2.6)
    + [[22, 142], [100, 141], [38, 145], [90, 145]].map(([x, y]) => C(x, y, 1.4, '#8a6a3a', 0)).join('');
  /* Sandfontäne beim Ausbrechen */
  const spray = [[96, 120, 4], [104, 112, 3], [110, 124, 2.6], [88, 112, 2.4], [100, 102, 2], [114, 108, 1.8], [30, 128, 2.6], [24, 120, 2]].map(([x, y, r]) => C(x, y, r, '#e8c88a', 1.2)).join('')
    + line('M92 124 Q100 110 112 104 M86 128 Q90 116 96 108', '#f2d498', 1.6, .8);
  /* Segmente: von unten rechts nach oben links */
  const segs = [[82, 128, 19], [80, 108, 18], [72, 90, 17], [60, 76, 16]];
  const body = segs.map(([x, y, r], i) => P(lump2(x, y, r, r * .78), `url(#${id}sg)`, 2.2) + P(`M${x - r * .9} ${y - r * .3} Q${x} ${y - r * 1.05} ${x + r * .9} ${y - r * .3} Q${x + r * .6} ${y + r * .1} ${x} ${y + r * .05} Q${x - r * .6} ${y + r * .1} ${x - r * .9} ${y - r * .3}Z`, `url(#${id}pl)`, 1.6)
    + line(`M${x - r * .7} ${y - r * .1} Q${x} ${y + r * .3} ${x + r * .7} ${y - r * .1}`, RB, 2, .8)).join('');
  /* Rückenflosse (Sandhai) auf den mittleren Segmenten */
  const fin = P('M74 74 Q82 52 98 46 Q92 62 94 80 Q86 76 74 74Z', `url(#${id}pl)`, 2) + line('M80 72 Q86 60 94 52', RB, 1.4, .7) + hl('M78 70 Q84 56 94 49', .2, 1);
  const spikes = [[90, 98], [94, 118], [84, 84]].map(([x, y]) => P(`M${x} ${y} l9 -3 l-6 7Z`, '#f2e2c0', 1.2)).join('');
  /* Kopf mit Augenreihe und Sichel-Mandibeln (Gruppe ewf, Drehpunkt Hals) */
  const head = P('M24 52 Q28 36 46 36 Q62 38 66 54 Q66 68 52 72 Q34 72 26 64 Q22 58 24 52Z', `url(#${id}hd)`, 2.4)
    + P('M30 42 Q44 32 60 44 Q50 42 44 46 Q36 44 30 42Z', '#c89a5a', 1.4) + line('M34 46 Q46 40 58 48', RB, 2, .85)
    + [[36, 52, 2.6], [43, 50, 2.2], [49, 49, 1.8]].map(([x, y, r]) => C(x, y, r + 1, OL, 0) + C(x, y, r, '#ffd23a', 0) + C(x - .6, y - .6, r * .35, '#fff', 0, ' opacity=".8"')).join('')
    + line('M32 48 L40 50', OL, 1.8)
    + P('M28 62 Q32 72 44 72 Q38 64 28 62Z', '#2a0a0a', 1.2) + P('M31 65 l2 3 l1.6 -2.4 l2 3 l1.4 -2.4 l2 2.6', '#f2ead8', .7)
    + P('M28 60 Q12 58 6 70 Q4 80 12 86 Q11 77 16 71 Q22 66 31 65Z', `url(#${id}md)`, 1.8) + P('M38 68 Q24 74 20 88 Q21 96 29 97 Q26 88 31 81 Q36 75 43 72Z', `url(#${id}md)`, 1.8)
    + line('M14 72 l3 1.4 M25 84 l3 .6', '#8a7050', 1, .7) + hl('M30 44 Q38 38 48 38', .22, 1);
  return {svg:`${d}<g transform="translate(64 146) scale(1.15) translate(-64 -146)">${shadow(64, 44)}${spray}${fin}${spikes}${body}${mound}${grp('ewf', head, [58, 70])}</g>`,
    f:[16, 80], b:[96, 90], h:[44, 30], noHands:1, pf:[58, 70]}; };
const lump2 = (cx, cy, rx, ry) => `M${cx - rx} ${cy} Q${cx - rx} ${cy - ry} ${cx} ${cy - ry} Q${cx + rx} ${cy - ry} ${cx + rx} ${cy} Q${cx + rx} ${cy + ry} ${cx} ${cy + ry} Q${cx - rx} ${cy + ry} ${cx - rx} ${cy}Z`;

/* ---------- Scarab (Berserker-Diener): Nashornkäfer im Ansturm, großes Horn nach vorn, Goldbänder,
   Sonnenscheibe auf dem Panzer (Khepri), rote Wut-Augen ---------- */
EA2_BODY.hornscarab = Pl => { const id = Pl.id, GO = '#e0b040';
  const d = defs(rg(id + 'sh', '#6ae0c8', '#1a5a4a', .38, .26, .9) + rg(id + 'hd', '#3a8a7a', '#0a2a22', .4, .3, .85) + lg(id + 'hn', '#3a4a48', '#0e1a18', false) + rg(id + 'sun', '#fff2a0', '#e0a020', .4, .35, .8));
  const leg = (dd, far) => limb(dd, far ? 3.4 : 4.2, far ? '#0a2a22' : '#1e4a40');
  const legs = leg('M44 112 L30 126 L22 142', 0) + leg('M58 116 L54 132 L46 144', 0) + leg('M78 114 L88 130 L96 144', 1) + leg('M92 108 L106 120 L112 138', 1)
    + line('M22 142 l-4 2 M46 144 l-4 1 M96 144 l4 1 M112 138 l4 2', OL, 2);
  const shell = E(72, 92, 38, 28, `url(#${id}sh)`, 2.6) + line('M72 64 V120', OL, 2.4)
    + shade('M72 120 Q100 118 108 96 Q110 84 104 74 Q104 104 72 112Z', '#0a2a22', .35)
    + line('M44 82 Q58 70 70 72 M74 72 Q92 70 104 84', GO, 3, .9) + line('M44 82 Q58 70 70 72 M74 72 Q92 70 104 84', OL, .8, .5)
    + C(88, 96, 7.6, `url(#${id}sun)`, 1.6) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M88 86.4 l1.4 -3.4 l1.4 3.4Z" transform="rotate(${a} 88 96)" fill="${GO}" stroke="${OL}" stroke-width=".6"/>`).join('')
    + line('M52 100 Q60 108 68 110', GO, 1.6, .6) + hl('M46 76 Q52 68 62 66', .25, 1.2);
  /* Kopf + Horn als Gruppe (stößt beim Angriff), Augen rot */
  const head = E(38, 98, 16, 14, `url(#${id}hd)`, 2.2)
    + P('M30 90 Q22 76 12 66 Q6 60 2 62 Q8 66 10 74 Q14 84 22 94Z', `url(#${id}hn)`, 2) + P('M10 66 l-6 -5 l5 1Z', '#e8dcc0', 1) + hl('M24 84 Q16 74 8 66', .2, 1)
    + P('M42 86 Q44 76 50 72 Q50 80 48 88Z', `url(#${id}hn)`, 1.6)
    + eye(32, 98, 3.4, '#ff4a2a', -1) + eye(41, 96, 3, '#ff4a2a', 1)
    + P('M24 104 l-6 2 l5 2Z M28 108 l-5 4 l6 0Z', '#e8dcc0', 1) + line('M26 104 Q34 108 44 106', OL, 1.4);
  const puffs = [[106, 130, 4], [114, 124, 3], [100, 138, 3]].map(([x, y, r]) => C(x, y, r, '#e8d0a0', 1.2, ' opacity=".85"')).join('');
  return {svg:`${d}${shadow(66, 44)}${puffs}${legs}${shell}${grp('ewf', head, [50, 98])}`, f:[10, 70], b:[100, 70], h:[72, 62], pf:[50, 98], noHands:1}; };
})();
EA2_ART_FIX.burrower = {body:'burrowmaw', scale:1};   // taucht nur halb auf: etwas größer, damit er neben den anderen nicht verschwindet
EA2_ART_FIX.scarab = {body:'hornscarab'};
