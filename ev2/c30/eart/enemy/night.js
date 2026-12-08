/* === ENTWURF Biom „The Eternal Night“ (intern night): Körper skeleton, zombie, ghost, bat ===
   Normale Gegner: Bone Bulwark, Grave Warden, Blood Acolyte, Plague Nurse, Grave Hexer, Moaning Wraith, Bone Mage, Banshee,
   Skeleton Archer, Rotting Crossbowman, Necrophyte, Bat Matriarch, Ghoul Ravager, Blood Bat, Phantom Shade, Crypt Stalker (+ Diener Vampire Bat).
   Design wie bisher: Skelette mit Robe in Palettenfarbe (außer Paletten-Akzent #7a6a52 = ohne Robe), Zombies mit zerrissenem Hemd,
   Geister als Tuch mit hohlen Augen, Fledermäuse. Kleine Eigenheiten: nurse = Haube mit rotem Kreuz, banshee = wehendes Haar. */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, tones, grp} = EA2;
const has = (Pl, k) => Pl.id.startsWith('ea2' + k + '_');

/* Knochen-Glied: Linie mit Gelenkknubbeln an beiden Enden */
const bone = (x0, y0, x1, y1, w, col) => limb(`M${x0} ${y0} L${x1} ${y1}`, w, col) + C(x0, y0, w * .62, col, 1.3) + C(x1, y1, w * .62, col, 1.3);

/* ---------- Skelett (Bone Bulwark, Grave Hexer, Bone Mage, Skeleton Archer, Necrophyte, Crypt Stalker) ---------- */
EA2_BODY.skeleton = Pl => { const T = tones(Pl), id = Pl.id, robe = Pl.a !== '#7a6a52';
  const B = `url(#${id}bn)`, BS = mix(Pl.m, Pl.d, .35);
  const d = defs(rg(id + 'sk', lt(Pl.m, .35), mix(Pl.m, Pl.d, .3), .38, .3, .85) + lg(id + 'bn', lt(Pl.m, .2), mix(Pl.m, Pl.d, .25), false) +
    lg(id + 'rb', lt(Pl.a, .18), mix(Pl.a, '#000', .4)));
  const legs = bone(50, 106, 48, 124, 4.6, Pl.m) + bone(48, 124, 46, 140, 4.2, Pl.m) + bone(70, 106, 72, 124, 4.6, BS) + bone(72, 124, 74, 140, 4.2, BS) +
    P('M36 145 Q38 139 47 140 L50 145Z', Pl.m, 1.5) + P('M84 145 Q82 139 73 140 L70 145Z', BS, 1.5);
  const pelvis = P('M44 98 Q60 108 76 98 L73 110 Q60 116 47 110Z', B, 1.7) + E(53, 106, 2.6, 2, '#1a1010', 0) + E(67, 106, 2.6, 2, '#1a1010', 0);
  const spine = [62, 70, 78, 86, 94].map(y => `<rect x="56.6" y="${y}" width="6.8" height="5.6" rx="2" fill="${B}" stroke="${OL}" stroke-width="1.2"/>`).join('');
  const ribs = [[64, 16], [73, 17], [82, 15]].map(([y, w]) => `<path d="M58 ${y} Q${60 - w} ${y - 6} ${60 - w - 1} ${y + 4}" stroke="${OL}" stroke-width="6.2" fill="none" stroke-linecap="round"/><path d="M58 ${y} Q${60 - w} ${y - 6} ${60 - w - 1} ${y + 4}" stroke="${Pl.m}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
    `<path d="M62 ${y} Q${60 + w} ${y - 6} ${60 + w + 1} ${y + 4}" stroke="${OL}" stroke-width="6.2" fill="none" stroke-linecap="round"/><path d="M62 ${y} Q${60 + w} ${y - 6} ${60 + w + 1} ${y + 4}" stroke="${BS}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('');
  const robeSvg = robe ? `${P('M38 58 Q60 54 82 58 L88 114 L82 110 L77 118 L70 111 L63 119 L56 111 L49 118 L43 110 L32 114Z', `url(#${id}rb)`, 2)}
    ${P('M46 58 L60 76 L74 58Z', '#1a1214', 1.2)}
    ${line('M36 104 L84 104', Pl.a2, 2.2, .9)}${[[80, 12], [88, 13], [96, 12]].map(([y, w]) => line(`M58 ${y} Q${60 - w} ${y - 5} ${60 - w - 1} ${y + 3} M62 ${y} Q${60 + w} ${y - 5} ${60 + w + 1} ${y + 3}`, lt(Pl.a, .3), 2.2, .55)).join('')}${line('M60 78 V100', lt(Pl.a, .3), 2.4, .55)}
    ${shade('M74 58 L82 58 L88 114 L82 110 L77 118 Q80 88 74 58Z', '#000', .25)}${hl('M41 66 Q38 86 37 104', .2, 1)}` : '';
  const sternum = robe ? '' : `${ribs}${P('M57 60 H63 L62 88 H58Z', B, 1.3)}`;
  const shoulders = limb('M38 59 L82 59', 5, Pl.m) + C(38, 59, 4, Pl.m, 1.3) + C(82, 59, 4, BS, 1.3);
  const arms = grp('ewf', bone(38, 60, 31, 74, 4, Pl.m) + bone(31, 74, 26, 84, 3.6, Pl.m), [38, 60]) + grp('ewb', bone(82, 60, 89, 72, 4, BS) + bone(89, 72, 92, 82, 3.6, BS), [82, 60]);
  const neck = `<rect x="56.4" y="48" width="7.2" height="9" rx="2" fill="${B}" stroke="${OL}" stroke-width="1.2"/>`;
  const skull = `${P('M40 30 Q40 9 60 9 Q80 9 80 30 Q80 40 74 43 L72 52 Q60 56 48 52 L46 43 Q40 40 40 30Z', `url(#${id}sk)`, 2)}
    ${shade('M72 14 Q80 20 80 30 Q80 40 74 43 L72 52 Q66 54 62 54 Q76 40 72 14Z', Pl.d, .22)}
    ${P('M45 29 Q46 22 53 23 Q58 25 57 31 Q55 37 49 36 Q44 35 45 29Z', '#160c0c', 0)}${P('M63 31 Q62 25 67 23 Q74 22 75 29 Q76 35 71 36 Q65 37 63 31Z', '#160c0c', 0)}
    ${glowEye(51, 30, 2.4, 2.4, Pl.e)}${glowEye(69, 30, 2.4, 2.4, Pl.e)}${P('M60 36 L57 42 H63Z', '#160c0c', 0)}
    ${P('M48 46 H72 L71 52 Q60 55 49 52Z', mix(Pl.m, Pl.d, .15), 1.2)}${line('M53 46 V52.6 M57 46 V53.4 M61 46 V53.6 M65 46 V53.2 M69 46 V52.4', Pl.d, 1.1)}
    ${line('M43 34 Q44 40 47 42 M77 34 Q76 40 73 42', Pl.d, 1, .5)}${hl('M46 19 Q50 13 57 12', .32, 1)}`;
  return {svg:`${d}${shadow(60, 32)}${legs}${pelvis}${robe ? '' : spine}${sternum}${robeSvg}${shoulders}${arms}${neck}${grp('edp', skull, [60, 32])}`, f:[26, 84], b:[92, 82], h:[60, 10], skin:Pl.m, pf:[38, 60], pb:[82, 60]}; };

/* ---------- Zombie (Grave Warden, Plague Nurse, Rotting Crossbowman, Ghoul Ravager) ---------- */
EA2_BODY.zombie = Pl => { const T = tones(Pl), id = Pl.id, nurse = has(Pl, 'nurse'), ghoul = has(Pl, 'ghoul');
  const d = defs(rg(id + 'hd', T.mL, mix(Pl.m, Pl.d, .35), .38, .3, .85) + lg(id + 'sh', lt(Pl.a, .15), mix(Pl.a, Pl.d, .4)) + lg(id + 'pt', lt(Pl.a2, .1), mix(Pl.a2, Pl.d, .35), false));
  const legs = limb('M51 106 L45 140', 9, `url(#${id}pt)`) + limb('M69 106 L75 140', 9, mix(Pl.a2, Pl.d, .35)) +
    P('M36 145 Q37 138 46 139 L48 145Z', T.m, 1.5) + P('M84 145 Q83 138 74 139 L72 145Z', T.mD, 1.5) + line('M44 128 l4 -2 M72 120 l5 1', OL, 1.2, .7);
  const shirt = `${P('M38 60 Q60 52 82 60 L85 110 L77 104 L71 113 L63 104 L55 113 L47 104 L35 110Z', `url(#${id}sh)`, 2.2)}
    ${shade('M72 58 L82 60 L85 110 L77 104 L74 108 Q78 84 72 58Z', '#000', .22)}${line('M50 64 L60 82 L56 88 L68 100 M66 66 l-4 6 l6 2 l-4 6', mix(Pl.a, '#000', .45), 1.4, .85)}
    ${E(46, 92, 4, 3, T.mD, 1.1)}${line('M43 91 l6 2', OL, .8, .6)}${hl('M41 66 Q39 84 38 100', .2, 1)}
    ${nurse ? `${P('M53 70 H67 V84 H53Z', '#f2eee8', 1.2)}${P('M58 72 H62 V76 H65 V79 H62 V82 H58 V79 H55 V76 H58Z', Pl.a2, 0)}` : ''}`;
  /* Zweihandwaffe: beide Arme vor dem Körper zur Waffe (Hackbeil schräg hochgerissen, Armbrust waagrecht im Anschlag) */
  const two = Pl.two === 'cleaver' ? {at:[66, 104], rot:-52, skin:T.m, skinB:T.mD, claw:1} : Pl.two === 'crossbow' ? {at:[70, 93], rot:-4, skin:T.m, skinB:T.mD} : null;
  const g2 = two && EA2.grip2(Pl.two, two.at, two.rot);
  const arms = !two ? grp('ewf', limb('M39 64 Q27 72 23 86', 8.4, T.m) + C(23, 87, 4.6, T.m, 1.5) + line('M30 70 l3 3 M28 74 l4 0', OL, 1, .6), [39, 64]) + grp('ewb', limb('M81 64 Q93 74 96 88', 8.4, T.mD) + C(96, 89, 4.6, T.mD, 1.5), [81, 64])
    : grp('ewf', Pl.two === 'cleaver' ? limb(`M81 64 Q96 98 ${g2.b[0]} ${g2.b[1]}`, 8.4, T.mD) + limb(`M39 64 Q30 84 ${g2.f[0]} ${g2.f[1]}`, 8.4, T.m) + line('M30 70 l3 3 M28 74 l4 0', OL, 1, .6)
    : limb(`M81 64 Q92 86 ${g2.b[0]} ${g2.b[1]}`, 8.4, T.mD) + limb(`M39 64 Q26 76 ${g2.f[0]} ${g2.f[1]}`, 8.4, T.m) + line('M30 70 l3 3 M28 74 l4 0', OL, 1, .6), two.at);
  const head = `${P('M41 30 Q41 9 62 9 Q81 11 81 32 Q81 55 60 55 Q41 53 41 30Z', `url(#${id}hd)`, 2.2)}
    ${shade('M74 14 Q81 20 81 32 Q81 55 60 55 Q78 44 74 14Z', T.mD, .5)}
    ${nurse ? `${P('M42 22 Q44 6 62 6 Q80 6 80 22 Q62 16 42 22Z', '#f2eee8', 1.6)}${P('M59 8 H64 V11 H67 V15 H64 V18 H59 V15 H56 V11 H59Z', Pl.a2, .8)}`
      : `${limb('M47 16 Q55 6 68 8 Q76 10 78 16', 3.2, '#3a2a1a')}${line('M52 12 l-2 -5 M60 9 l1 -5 M70 10 l3 -4', '#3a2a1a', 1.6)}`}
    ${line('M70 22 l4 5 M73 20.6 l-4 8 M71 23 l3 -1 M70 26 l3 -1', OL, 1.2)}${eye(52, 31, 5, '#f4f0e0', 0)}${eye(68, 32, 3.8, '#f4f0e0', 0)}
    ${line('M46 25 L57 27 M64 27.6 L72 26', OL, 1.8)}
    ${ghoul ? teeth(59, 45, 18, 7, '#ece2cc', 5) : `${P('M50 44 Q58 40 69 46 Q60 50 50 44Z', '#3a0a0a', 1.6)}${line('M55 43 v2.6 M62 43.4 v2.8', '#ece2cc', 1.6)}`}
    ${hl('M46 20 Q50 14 57 12', .28, 1)}`;
  return {svg:`${d}${shadow(60, 32)}${legs}${shirt}${arms}${head}`, f:[22, 88], b:[96, 88], h:[60, 8], two, pf:two ? two.at : [39, 64], pb:[81, 64]}; };
EA2_ART_FIX.ghoulravager = {weapon:'cleaver'};   // Ghoul Ravager: grobes Knochen-Hackbeil statt Klauen

/* ---------- Geist (Blood Acolyte, Moaning Wraith, Banshee, Phantom Shade) ---------- */
EA2_BODY.ghost = Pl => { const T = tones(Pl), id = Pl.id, banshee = has(Pl, 'banshee'), dark = lum(Pl.m) < .25;
  const d = defs(lg(id + 'gh', lt(Pl.m, .25), mix(Pl.m, Pl.d, .25), true, mix(Pl.m, Pl.d, .65)) + rg(id + 'gl', lt(Pl.a, .2), Pl.m, .5, .4, .7));
  const hair = banshee ? [['M34 30 Q20 46 18 76 Q16 92 10 104', 3.6], ['M40 20 Q26 36 26 64 Q24 86 18 98', 3], ['M84 26 Q100 44 100 72 Q102 90 108 100', 3.6], ['M80 18 Q94 34 94 58', 3]].map(([p, w]) => limb(p, w, lt(Pl.a, .3))).join('') : '';
  const body = `${P('M28 46 Q28 7 60 7 Q92 7 92 46 L94 104 Q87 95 80 110 Q72 98 64 121 Q56 104 48 125 Q42 104 34 113 Q30 96 26 104Z', `url(#${id}gh)`, 2.4, ' fill-opacity=".95"')}
    ${shade('M76 12 Q92 22 92 46 L94 104 Q87 95 80 110 Q86 60 76 12Z', Pl.d, .3)}
    ${line('M44 84 Q46 100 42 114 M60 90 Q62 104 60 116 M74 86 Q76 98 76 106', Pl.d, 1.2, .45)}${hl('M36 40 Q36 18 58 15', .3, 1.2)}`;
  const arms = grp('ewf', limb('M31 60 Q19 66 14 80', 8, lt(Pl.m, .1)) + P('M10 80 Q12 74 16 76 Q19 80 16 84Z', lt(Pl.m, .1), 1.3), [31, 60]) +
    grp('ewb', limb('M89 60 Q101 64 106 76', 8, mix(Pl.m, Pl.d, .3)) + P('M110 76 Q108 70 104 72 Q101 76 104 80Z', mix(Pl.m, Pl.d, .3), 1.3), [89, 60]);
  const sock = dark ? '#06060c' : '#0e0c18';
  const face = `${E(60, 44, 24, 18, `url(#${id}gl)`, 0, ' opacity=".45"')}${P('M41 44 Q41 33 48 33 Q55 34 55 44 Q55 55 48 55 Q41 54 41 44Z', sock, 1.2)}${P('M65 44 Q65 34 72 33 Q79 33 79 44 Q79 54 72 55 Q65 55 65 44Z', sock, 1.2)}
    ${glowEye(47, 44, 2.8, 3.2, Pl.e)}${glowEye(71, 44, 2.8, 3.2, Pl.e)}${P('M50 66 Q50 56 58 56 Q66 57 66 67 Q65 80 58 80 Q50 79 50 66Z', sock, 1.2)}
    ${line('M42 30 L54 36 M78 30 L66 36', OL, 2)}`;
  return {svg:`${d}${shadow(60, 22)}${hair}${body}${arms}${face}`, f:[14, 80], b:[106, 76], h:[60, 6], fly:1, pf:[31, 60], pb:[89, 60]}; };

/* ---------- Fledermaus (Bat Matriarch, Blood Bat, Vampire Bat) ---------- */
EA2_BODY.bat = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'wg', lt(Pl.m, .12), mix(Pl.m, Pl.d, .5)) + rg(id + 'bd', T.mL, mix(Pl.m, Pl.d, .4), .4, .3, .85) + rg(id + 'bl', lt(Pl.a, .2), mix(Pl.a, Pl.m, .3), .5, .3, .8));
  const wing = (m) => { const f = m ? (s => s.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(120 - +x)} ${y}`)) : (s => s);
    return `${P(f('M50 66 Q32 32 3 39 Q14 51 9 64 Q21 59 25 72 Q35 65 40 79Z'), `url(#${id}wg)`, 2)}
      ${line(f('M48 64 Q30 40 5 40 M46 68 Q30 56 10 63 M44 72 Q34 66 26 71'), m ? mix(Pl.m, Pl.d, .7) : mix(Pl.m, Pl.d, .55), 1.8)}
      ${line(f('M48 64 Q30 40 5 40'), '#fff', .8, .2)}${C(m ? 120 - 4 : 4, 39.5, 1.6, Pl.a2, .8)}`; };
  const ears = P('M46 60 L43 39 L55 53Z', `url(#${id}bd)`, 1.8) + P('M74 60 L77 39 L65 53Z', `url(#${id}bd)`, 1.8) + P('M47 55 L45.6 45 L51 52Z', Pl.a, 0, ' opacity=".7"') + P('M73 55 L74.4 45 L69 52Z', Pl.a, 0, ' opacity=".7"');
  const body = `${E(60, 79, 18, 24, `url(#${id}bd)`, 2.2)}${E(60, 86, 10.5, 14, `url(#${id}bl)`, 0, ' opacity=".75"')}
    ${line('M54 84 l2 3 M60 88 l2 3 M64 82 l2 3 M56 94 l2 3', mix(Pl.m, Pl.d, .5), 1, .6)}${hl('M47 70 Q49 62 56 59', .28, 1)}`;
  const face = `${eye(53, 67, 4, Pl.e, -1)}${eye(67, 67, 4, Pl.e, 1)}${E(60, 73, 2.6, 1.6, mix(Pl.m, '#000', .5), 0)}
    ${P('M54 76 l2.4 6.4 l2.4 -6.4Z', Pl.a2, .9)}${P('M61.2 76 l2.4 6.4 l2.4 -6.4Z', Pl.a2, .9)}${line('M53 76 Q60 79 67 76', OL, 1.6)}`;
  const feet = line('M53 101 l-2 8 M51 109 l-2 2 M51 109 l1 2.6 M67 101 l2 8 M69 109 l2 2 M69 109 l-1 2.6', OL, 2.6);
  return {svg:`${d}${shadow(60, 22)}${grp('ewf', wing(0), [50, 70])}${grp('ewb', wing(1), [70, 70])}${feet}${body}${ears}${face}`, f:[24, 72], b:[96, 72], h:[60, 42], fly:1, pf:[50, 70], pb:[70, 70]}; };

/* ---------- Kultist (Blood Acolyte) – menschlicher Blut-Akolyth: steht auf dem Boden, kein Flieger ----------
   Behält Farbe und Wiedererkennung des alten roten „Geistes“: rote Kapuzenrobe mit gezacktem Saum, Gesicht im Kapuzenschatten
   mit leuchtenden Augen und offenem Mund, Kelch in der Hand. Datensatz: art.body 'ghost' -> 'cultist' (EA2_ART_FIX). */
EA2_BODY.cultist = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'rb', lt(Pl.m, .2), mix(Pl.m, Pl.d, .3), true, mix(Pl.m, Pl.d, .6)) + rg(id + 'in', mix(Pl.m, '#000', .55), '#0e0608', .5, .45, .7));
  const feet = P('M44 146 Q44 140 51 140 L54 146Z', '#2a1a1c', 1.5) + P('M76 146 Q76 140 69 140 L66 146Z', '#1a1012', 1.5);
  const robe = `${P('M38 52 Q60 42 82 52 L90 136 L84 132 L79 142 L72 135 L66 144 L60 136 L54 144 L48 135 L41 142 L36 132 L30 136Z', `url(#${id}rb)`, 2.4)}
    ${shade('M74 50 Q80 51 82 52 L90 136 L84 132 L79 142 Q82 92 74 50Z', Pl.d, .35)}${line('M48 70 Q46 100 44 130 M60 64 V136 M72 70 Q74 100 76 130', Pl.d, 1.3, .5)}
    ${P('M38 96 H82 L82.6 103 H37.4Z', mix(Pl.d, '#000', .2), 1.4)}${P('M56.6 95 H63.4 V104 H56.6Z', 'url(#ea2Gold)', 1.2)}${hl('M41 62 Q39 84 38 104', .22, 1)}`;
  const arms = grp('ewf', limb('M40 60 Q28 68 24 82', 8.6, lt(Pl.m, .1)) + C(23, 85, 4.2, '#e8c8b4', 1.4), [40, 60]) + grp('ewb', limb('M80 60 Q92 70 95 84', 8.6, mix(Pl.m, Pl.d, .35)) + C(95, 87, 4.2, '#d8b8a4', 1.4), [80, 60]);
  const hood = `${P('M34 52 Q32 8 60 7 Q88 8 86 52 Q80 60 60 61 Q40 60 34 52Z', `url(#${id}rb)`, 2.4)}${shade('M74 12 Q88 22 86 52 Q80 58 72 60 Q82 36 74 12Z', Pl.d, .35)}
    ${P('M42 50 Q40 20 60 18 Q80 20 78 50 Q70 56 60 56 Q50 56 42 50Z', `url(#${id}in)`, 1.6)}
    ${glowEye(51, 36, 2.8, 3.2, Pl.e)}${glowEye(69, 36, 2.8, 3.2, Pl.e)}${line('M45 29 L56 33 M75 29 L64 33', OL, 2)}
    ${P('M55.4 45 Q55.4 41 60 41 Q64.6 41 64.6 45 Q64.4 51 60 51 Q55.6 51 55.4 45Z', '#05020a', 1)}${hl('M40 34 Q41 18 54 12', .28, 1.1)}`;
  return {svg:`${d}${shadow(60, 30)}${feet}${robe}${arms}${hood}`, f:[22, 86], b:[96, 86], h:[60, 4], pf:[40, 60], pb:[80, 60]}; };
EA2_ART_FIX.bloodacolyte = {body:'cultist'};
})();

/* ===== 08.12. Neu gezeichnet (Stil wie die neuen Poacher, Regel 17b): Phantom Shade, Vampire Bat ===== */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones, grp} = EA2;
/* ---------- Phantom Shade: zerrissener Schattenmantel mit Kapuze, violetter Randschein, Nachbild = Phase-Gimmick ---------- */
EA2_BODY.shadewraith = Pl => { const id = Pl.id, VI = '#a88aff', VL = '#d8c8ff';
  const d = defs(lg(id + 'c', '#56507a', '#2a273e', true, '#0e0c18') + rg(id + 'v', '#000', '#06050c', .5, .4, .8) + lg(id + 'ar', '#4a4568', '#1a1828', false)
    + rg(id + 'gw', VI, '#2a1a4a', .5, .5, .6));
  const cloakD = 'M40 30 Q42 8 62 6 Q84 8 86 32 Q92 52 96 76 Q100 96 108 118 Q98 112 94 124 Q88 112 82 132 Q76 116 70 138 Q64 120 58 132 Q54 114 48 124 Q46 108 38 112 Q40 90 36 70 Q34 48 40 30Z';
  /* Nachbild (Phase): versetzte, durchscheinende Kopie hinter der Figur */
  const after = `<g opacity=".28" transform="translate(9 -3)"><path d="${cloakD}" fill="none" stroke="${VI}" stroke-width="2" stroke-dasharray="5 4"/></g>`
    + `<g opacity=".16" transform="translate(17 -6)"><path d="${cloakD}" fill="${VI}"/></g>`;
  const cloak = P(cloakD, `url(#${id}c)`, 2.4) + shade('M74 12 Q86 20 86 32 Q92 52 96 76 Q100 96 108 118 Q98 112 94 124 Q90 80 74 12Z', '#06050c', .35)
    + line('M48 70 Q50 96 46 114 M62 80 Q64 104 60 128 M76 76 Q80 98 80 126', '#0a0914', 1.6, .6)
    + line('M40 30 Q34 48 36 70 Q40 90 38 112', VI, 1.4, .55) + line('M62 7 Q44 10 41 30', VL, 1, .4)
    + [[52, 132, 3], [66, 144, 2.4], [86, 140, 2.2], [100, 130, 1.8]].map(([x, y, r]) => C(x, y, r, '#2a273e', 1, ' opacity=".7"')).join('');
  /* Kapuze mit Leere und Augen */
  const hood = P('M44 34 Q46 16 62 14 Q78 16 80 36 Q78 52 62 56 Q46 52 44 34Z', `url(#${id}v)`, 1.8)
    + `<ellipse cx="62" cy="38" rx="14" ry="12" fill="url(#${id}gw)" opacity=".35"/>`
    + glowEye(54, 37, 3.4, 2.2, Pl.e, -12) + glowEye(69, 37, 3.2, 2.1, Pl.e, 12)
    + P('M55 47 Q62 44 69 47 L67 50 L64 47.6 L62 51 L60 47.6 L57 50Z', '#c8b8f0', .9, ' opacity=".55"')
    + line('M44 34 Q46 16 62 14', VL, 1, .35);
  /* Arme: lange Schattenkrallen */
  const claw = (x, y, rot, col) => `<g transform="translate(${x} ${y}) rotate(${rot})">${[-5, 0, 5].map(dx => P(`M${dx - 1.6} 0 Q${dx - 1} 8 ${dx + .4} 15 Q${dx + 1.6} 8 ${dx + 1.8} 0Z`, col, 1.1)).join('')}</g>`;
  const front = limb('M42 56 Q28 66 20 84', 9, '#3a3654') + P('M12 80 Q18 74 26 80 Q28 88 20 92 Q12 90 12 80Z', '#3a3654', 1.4)
    + claw(16, 90, 40, '#d8c8ff') + line('M42 58 Q30 66 22 82', VI, 1, .5);
  const back = limb('M84 56 Q98 64 104 80', 8, '#1e1c2e') + P('M100 80 Q106 74 112 80 Q112 88 104 90 Q98 88 100 80Z', '#1e1c2e', 1.4) + claw(108, 88, -30, '#9a88c8');
  const wisps = [[24, 116, 3], [14, 100, 2], [106, 58, 2.4], [30, 40, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2}" fill="${VI}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="${VL}" opacity=".6"/>`).join('');
  return {svg:`${d}${shadow(66, 24)}${after}${grp('ewb', back, [84, 56])}${cloak}${hood}${wisps}${grp('ewf', front, [42, 56])}`,
    f:[16, 90], b:[108, 88], h:[62, 6], fly:1, pf:[42, 56], pb:[84, 56], noHands:1}; };
EA2_BODY_FLY.shadewraith = 1;

/* ---------- Vampire Bat (Diener des Vampire Lord): Flügel mit blutrotem Innenfutter wie der Umhang des Lords,
   goldenes Halsband mit Rubin, lange Fangzähne mit Blutstropfen (Blood Bite) ---------- */
EA2_BODY.vampbat = Pl => { const id = Pl.id, RD = '#b01a2a';
  const d = defs(lg(id + 'wo', '#4a3048', '#1a0e1a') + lg(id + 'wi', '#d8303e', '#5a0a14') + rg(id + 'bd', '#5a4258', '#1e121e', .4, .3, .85) + rg(id + 'fz', '#8a6a7a', '#3a2a3a', .5, .3, .8));
  const wing = m => { const X = x => m ? n(120 - x) : x;
    const pts = s => s.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${X(+x)} ${y}`);
    const outer = pts('M50 70 Q40 40 20 28 Q8 22 0 30 Q6 40 2 50 Q12 48 14 58 Q22 54 24 66 Q32 62 36 76 Q42 72 46 82Z');
    const inner = pts('M48 72 Q38 46 20 33 Q12 30 7 33 Q11 41 8 47 Q16 47 18 55 Q25 53 27 63 Q34 61 37 72 Q42 70 45 78Z');
    return P(outer, `url(#${id}wo)`, 2) + `<path d="${inner}" fill="url(#${id}wi)" opacity="${m ? .55 : .85}"/>`
      + line(pts('M48 70 Q34 44 20 30 M46 74 Q30 56 14 56 M44 78 Q34 68 24 64'), '#1a0a14', 1.8)
      + P(pts('M20 28 L17 22 L22 25Z'), '#e8dcc8', .9) + hl(pts('M44 62 Q36 44 22 32'), .18, 1); };
  const ears = P('M48 58 L42 30 L58 50Z', `url(#${id}bd)`, 1.8) + P('M72 58 L78 30 L62 50Z', `url(#${id}bd)`, 1.8)
    + P('M49 54 L45.6 38 L54 50Z', '#c83a4a', 0, ' opacity=".7"') + P('M71 54 L74.4 38 L66 50Z', '#c83a4a', 0, ' opacity=".55"');
  const body = E(60, 80, 17, 22, `url(#${id}bd)`, 2.2) + P('M48 72 Q52 66 60 70 Q68 66 72 72 Q70 82 66 78 Q62 86 60 80 Q57 86 54 78 Q50 82 48 72Z', `url(#${id}fz)`, 1.2)
    + shade('M66 62 Q78 70 76 84 Q72 98 62 101 Q72 86 66 62Z', '#0a040a', .35) + hl('M47 72 Q48 64 54 60', .22, 1);
  /* Halsband mit Rubin = Bindung an den Vampire Lord */
  const collar = P('M46 70 Q60 76 74 70 L74 74 Q60 80 46 74Z', '#e0b040', 1.4) + P('M57 75 L60 71.6 L63 75 L60 79Z', RD, 1) + C(59.2, 74.4, .7, '#ffd0d0', 0);
  const face = P('M48 52 Q60 44 72 52 Q74 62 66 68 Q60 70 54 68 Q46 62 48 52Z', `url(#${id}bd)`, 1.8)
    + eye(54, 57, 3.6, '#ff3a3a', -1) + eye(66, 57, 3.6, '#ff3a3a', 1)
    + P('M57.4 60 Q60 58.6 62.6 60 Q62 63 60 63.6 Q58 63 57.4 60Z', '#2a1420', 1) + C(59, 61.4, .6, '#000', 0) + C(61, 61.4, .6, '#000', 0)
    + line('M53 65 Q60 68 67 65', OL, 1.6) + P('M55 65.6 l1.4 6.4 l1.8 -6Z', '#fff6ea', .9) + P('M61.8 65.8 l1.8 6.4 l1.4 -6.6Z', '#fff6ea', .9)
    + P('M56.4 72.6 Q55.6 75 56.6 76 Q57.8 75 57.2 72.6Z', RD, .7);
  const feet = line('M54 100 l-2 7 M52 107 l-2.4 2 M52 107 l1 2.6 M66 100 l2 7 M68 107 l2.4 2 M68 107 l-1 2.6', OL, 2.6);
  return {svg:`${d}${shadow(60, 22)}${grp('ewb', wing(1), [70, 72])}${grp('ewf', wing(0), [50, 72])}${feet}${body}${collar}${ears}${face}`,
    f:[20, 60], b:[100, 60], h:[60, 40], fly:1, pf:[50, 72], pb:[70, 72], noHands:1}; };
EA2_BODY_FLY.vampbat = 1;
})();
EA2_ART_FIX.shade = {body:'shadewraith'};
EA2_ART_FIX.nightbat = {body:'vampbat'};
