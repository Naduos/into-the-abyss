/* === ENTWURF Biom „The Eternal Night“ (intern night): Körper skeleton, zombie, ghost, bat ===
   Normale Gegner: Bone Bulwark, Grave Warden, Blood Acolyte, Plague Nurse, Grave Hexer, Moaning Wraith, Bone Mage, Banshee,
   Skeleton Archer, Rotting Crossbowman, Necrophyte, Bat Matriarch, Ghoul Ravager, Blood Bat, Phantom Shade, Crypt Stalker (+ Diener Vampire Bat).
   Design wie bisher: Skelette mit Robe in Palettenfarbe (außer Paletten-Akzent #7a6a52 = ohne Robe), Zombies mit zerrissenem Hemd,
   Geister als Tuch mit hohlen Augen, Fledermäuse. Kleine Eigenheiten: nurse = Haube mit rotem Kreuz. Geister Wraith/Banshee/Shade: eart/ghosts_1220.js. */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, tones, grp} = EA2;
const has = (Pl, k) => Pl.id.startsWith('ea2' + k + '_');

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

/* ---------- Kultist (Blood Acolyte) – menschlicher Blut-Akolyth: steht auf dem Boden, kein Flieger ----------
   Behält Farbe und Wiedererkennung des alten roten „Geistes“: rote Kapuzenrobe mit gezacktem Saum, Gesicht im Kapuzenschatten
   mit leuchtenden Augen und offenem Mund, Kelch in der Hand. Datensatz: art.body 'ghost' -> 'cultist' (EA2_ART_FIX). */
EA2_ART_FIX.bloodacolyte = {body:'cultist'};
})();

/* ===== 08.12. Neu gezeichnet (Stil wie die neuen Poacher, Regel 17b): Vampire Bat ===== */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones, grp} = EA2;
})();
EA2_ART_FIX.nightbat = {body:'vampbat'};
