/* === ENTWURF Biom „The Shattered Peaks“ (intern mountain): Körper golem, dwarf ===
   Normale Gegner: Granite Sentinel, Dwarf Shieldwall, Runesmith Cleric, Lichen Golem, Obsidian Hexstone, Deep Delver Hexer,
   Thunder Rune-Priest, Magma Golem, Dwarf Crossbowman, Boulder Hurler, Golem Shaper, Earthcaller, Dwarf Slayer, Avalanche Golem,
   Crystal Golem, Dwarf Cutthroat (+ Diener Pebble Golem).
   Design wie bisher: Golems aus Steinblöcken (Rumpf m, Arme/Kopf a, leuchtende Risse a2, Schlitzaugen e),
   Zwerge mit Stahlhelm, großem Bart (a2), Kittel (a), Gürtel mit Goldschnalle.
   Kleine Eigenheiten: lichen = Moosflecken, crystal = Kristallzacken, avalanche = Schneekappe, magma = glühende Risse, obsidian = Splitterkanten. */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, tones} = EA2;
const has = (Pl, k) => Pl.id.startsWith('ea2' + k + '_');

/* Steinblock mit abgeschrägten Ecken: helle Oberkante, dunkle rechte Seite */
const block = (x, y, w, h, fill, dark, c = 3.4, sw = 2.2) => {
  const p = `M${x + c} ${y} H${x + w - c} L${x + w} ${y + c} V${y + h - c} L${x + w - c} ${y + h} H${x + c} L${x} ${y + h - c} V${y + c}Z`;
  return P(p, fill, sw) + shade(`M${x + w - c * 1.6} ${y + 1.4} L${x + w - .8} ${y + c} V${y + h - c} L${x + w - c} ${y + h - .8} H${x + w - c * 1.6}Z`, dark, .45) +
    line(`M${x + c + 1} ${y + 1.8} H${x + w - c * 1.8}`, '#fff', 1, .22); };

/* ---------- Golem (Granite Sentinel, Lichen, Obsidian, Magma, Boulder Hurler, Earthcaller, Avalanche, Crystal, Pebble) ---------- */
EA2_BODY.golem = Pl => { const T = tones(Pl), id = Pl.id;
  const lichen = has(Pl, 'lichen'), crystal = has(Pl, 'crystal'), snow = has(Pl, 'avalanche'), magma = has(Pl, 'magma'), obs = has(Pl, 'obsidian');
  const M = `url(#${id}m)`, A = `url(#${id}a)`, MD = dk(Pl.d, .1), AD = mix(Pl.a, Pl.d, .55);
  const d = defs(lg(id + 'm', lt(Pl.m, .2), mix(Pl.m, Pl.d, .2)) + lg(id + 'a', lt(Pl.a, .2), mix(Pl.a, Pl.d, .2)));
  const legs = block(38, 108, 18, 34, M, MD) + block(64, 108, 18, 34, M, MD) + line('M42 124 h10 M68 128 h10', MD, 1.2, .6);
  const torso = `${P('M28 50 H92 L98 113 Q60 120 22 113Z', M, 2.6)}${shade('M80 50 H92 L98 113 Q90 115 84 116Z', MD, .45)}
    ${P('M34 56 H86 L84 64 H36Z', lt(Pl.m, .12), 0, ' opacity=".35"')}
    ${line('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94 M60 98 L64 108', MD, 2.6)}${line('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94', Pl.a2, magma ? 1.8 : 1.2, .9)}
    ${magma ? `${line('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94', Pl.a2, 5, .25)}` : ''}${hl('M31 60 L28 92', .2, 1.1)}`;
  const arm = (x, flip) => block(x, 52, 20, 44, A, AD, 4) + block(x - 2, 92, 24, 16, M, MD, 4) + line(`M${x + 4} 70 h12 M${x + 3} 82 h8`, AD, 1.2, .7);
  const head = `${P('M44 22 H76 L80 50 H40Z', A, 2.2)}${shade('M70 22 H76 L80 50 H72Z', AD, .5)}${line('M46 25 H70', '#fff', 1, .22)}
    <rect x="44" y="31" width="13" height="6.4" rx="1.4" fill="#120a08"/><rect x="63" y="31" width="13" height="6.4" rx="1.4" fill="#120a08"/>
    <rect x="42" y="29" width="17" height="10.4" rx="3" fill="${Pl.e}" opacity=".22"/><rect x="61" y="29" width="17" height="10.4" rx="3" fill="${Pl.e}" opacity=".22"/>
    <rect x="45.4" y="32" width="10.4" height="4.6" rx="1" fill="${Pl.e}"/><rect x="64.2" y="32" width="10.4" height="4.6" rx="1" fill="${Pl.e}"/>${line('M47 33.4 h4 M65.8 33.4 h4', '#fff', 1, .6)}${line('M47 28 L56 31 M73 28 L64 31', OL, 2)}${line('M51 44 h18', OL, 2.4)}`;
  let extra = '';
  const moss = (x, y, k) => { const pts = [[0, 0, 3.6], [-4, 1, 2.8], [4, 1.2, 3], [-1.6, -2.6, 2.6], [2.4, -2.2, 2.4]].slice(0, k);
    return pts.map(([a, b, r]) => C(x + a, y + b, r + 1, OL, 0)).join('') + pts.map(([a, b, r]) => C(x + a, y + b, r, Pl.a2, 0)).join('') + pts.map(([a, b, r]) => C(x + a - .8, y + b - .8, r * .35, lt(Pl.a2, .45), 0)).join('') + line(`M${x - 3} ${y + 3.4} q3 4 6 0`, mix(Pl.a2, Pl.d, .5), 1.2, .8); };
  if(lichen) extra += moss(34, 60, 5) + moss(86, 102, 4) + moss(58, 101, 5) + moss(16, 58, 3) + moss(48, 23, 3) + moss(104, 70, 3);
  if(crystal) extra += [[32, 50, -20, 14], [40, 46, -6, 18], [88, 50, 20, 14], [80, 46, 6, 18], [60, 20, 0, 12]].map(([x, y, r, h]) => `<g transform="translate(${x} ${y}) rotate(${r})">${P(`M-4 0 L-3 -${h * .7} L0 -${h} L3 -${h * .7} L4 0Z`, lt(Pl.a, .3), 1.4)}${line(`M0 -${h} V0`, Pl.a2, .9, .6)}</g>`).join('');
  if(snow) extra += P('M42 24 Q44 15 52 18 Q58 13 64 18 Q72 14 78 23 L76 26 Q68 22 60 25 Q52 22 44 26Z', '#ffffff', 1.6) + P('M8 56 Q12 48 20 52 Q26 48 32 54 L30 57 Q20 53 10 58Z', '#ffffff', 1.4) + P('M88 56 Q92 48 100 52 Q106 48 112 54 L110 57 Q100 53 90 58Z', '#ffffff', 1.4);
  if(obs) extra += [[26, 70, -30], [94, 66, 30], [60, 50, 0]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-3 0 L0 -9 L3 0Z', lt(Pl.m, .25), 1.2)}</g>`).join('');
  const dots = `<g fill="${Pl.a2}" opacity=".85">${C(34, 64, 2.4, Pl.a2, 0)}${C(86, 104, 2, Pl.a2, 0)}${C(58, 104, 2.4, Pl.a2, 0)}</g>`;
  return {svg:`${d}${shadow(60, 41)}${legs}${torso}${arm(10)}${arm(90)}${head}${lichen ? '' : dots}${extra}`, f:[20, 100], b:[100, 100], h:[60, 20]}; };

/* ---------- Zwerg (Shieldwall, Runesmith Cleric, Deep Delver Hexer, Thunder Rune-Priest, Crossbowman, Golem Shaper, Slayer, Cutthroat) ---------- */
EA2_BODY.dwarf = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'tu', lt(Pl.a, .16), mix(Pl.a, Pl.d, .4)) + lg(id + 'bd', lt(Pl.a2, .2), mix(Pl.a2, Pl.d, .3)) + rg(id + 'sk', lt(Pl.m, .15), mix(Pl.m, Pl.d, .2), .4, .35, .8) +
    lg(id + 'hm', '#d2d6de', '#6a707c') + lg(id + 'bt', '#5a3a22', '#24160c'));
  const TU = `url(#${id}tu)`, TD = mix(Pl.a, Pl.d, .5);
  const legs = `${P('M40 118 H56 V140 H40Z', TU, 1.8)}${P('M64 118 H80 V140 H64Z', TD, 1.8)}${P('M34 145 Q34 136 42 136 H56 V145Z', `url(#${id}bt)`, 1.8)}${P('M86 145 Q86 136 78 136 H64 V145Z', `url(#${id}bt)`, 1.8)}`;
  const body = `${P('M28 76 Q60 63 92 76 L93 122 H27Z', TU, 2.4)}${shade('M80 70 Q88 72 92 76 L93 122 H84Z', '#000', .22)}
    ${P('M27 105 H93 V114 H27Z', '#3a2616', 1.6)}${P('M53 103 H67 V116 H53Z', 'url(#ea2Gold)', 1.5)}${P('M57 107 H63 V112 H57Z', '#3a2616', 0, ' opacity=".6"')}
    ${line('M36 82 Q34 96 34 104 M84 82 Q86 96 86 104', TD, 1.2, .7)}${hl('M31 82 Q30 92 30 100', .2, 1)}`;
  /* Zweihand-Armbrust: vordere Hand am Schaft, hintere am Kolben/Abzug, beide Fäuste gleich über der Waffe */
  const two = Pl.two === 'crossbow' ? {at:[76, 101], rot:-4, s:.92, fs:1.25, skin:`url(#${id}sk)`, skinB:mix(Pl.m, Pl.d, .25)} : null;
  const g2 = two && EA2.grip2(Pl.two, two.at, two.rot, two.s);
  const arms = !two ? limb('M31 80 Q19 88 17 101', 11, lt(Pl.a, .08)) + limb('M89 80 Q101 88 103 101', 11, TD) + line('M20 92 l8 3 M100 92 l-8 3', OL, 1.2, .6) +
    C(16, 104, 6.4, `url(#${id}sk)`, 1.8) + C(104, 104, 6.4, mix(Pl.m, Pl.d, .25), 1.8)
    : limb(`M89 80 Q104 98 ${g2.b[0]} ${g2.b[1]}`, 11, TD) + limb(`M31 80 Q18 96 ${g2.f[0]} ${g2.f[1]}`, 11, lt(Pl.a, .08)) + line('M21 90 l8 3 M99 92 l-8 3', OL, 1.2, .6);
  const face = `${C(60, 54, 20, `url(#${id}sk)`, 2.2)}${E(39.6, 56, 3.4, 5, mix(Pl.m, Pl.d, .15), 1.5)}${E(80.4, 56, 3.4, 5, mix(Pl.m, Pl.d, .25), 1.5)}`;
  const beard = `${P('M39 57 Q36 92 60 104 Q84 92 81 57 Q71 66 60 66 Q49 66 39 57Z', `url(#${id}bd)`, 2)}
    ${line('M48 72 Q50 86 55 96 M60 70 V100 M72 72 Q70 86 65 96', mix(Pl.a2, Pl.d, .5), 1.3, .65)}
    ${P('M57 96 H63 L62 101 H58Z', 'url(#ea2Gold)', 1)}${P('M46 63 Q53 60 60 64 Q67 60 74 63 Q68 68 60 66 Q52 68 46 63Z', `url(#${id}bd)`, 1.5)}${hl('M44 70 Q45 80 50 88', .25, 1)}`;
  const eyes = `${eye(52, 56.4, 3.2, '#fff', -1)}${eye(68, 56.4, 3.2, '#fff', 1)}${E(60, 61.6, 5, 4, mix(Pl.m, '#c05040', .25), 1.4)}${E(58.6, 60.4, 1.4, 1, '#fff', 0, ' opacity=".35"')}`;
  const helm = `${P('M38 50 Q39 25 60 24 Q81 25 82 50Z', `url(#${id}hm)`, 2.2)}${P('M57.6 24.4 H62.4 V50 H57.6Z', '#8a909c', 1.2)}${P('M35 46.4 H85 Q86 49 85 51.4 H35 Q34 49 35 46.4Z', '#8a909c', 1.8)}
    ${P('M57.6 51 H62.4 L61.6 58 H58.4Z', '#9aa0ac', 1.2)}${[42, 50, 70, 78].map(x => C(x, 49, 1.1, '#3a3e48', 0)).join('')}${hl('M44 40 Q46 31 54 28', .32, 1)}`;
  return {svg:`${d}${shadow(60, 36)}${legs}${body}${arms}${face}${beard}${eyes}${helm}`, f:[16, 104], b:[104, 104], h:[60, 24], skin:`url(#${id}sk)`, two}; };
})();
