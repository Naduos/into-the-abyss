/* === ENTWURF Biom „The Raging Woods“ (intern forest): Körper sapling, bush, flower, mushroom, vine, fern, flytrap ===
   Normale Gegner: Oakshield Sapling, Thornhide Bush, Dewdrop Lily, Moss Mender, Nightshade, Hexroot, Sunpetal Sage, Thistle Sorcerer,
   Reed Archer, Pinecone Sniper, Mother Fern, Spore Shaman, Briar Brute, Bramblefist Vine, Venus Snapjaw, Thorn Stalker (+ Diener Sprout).
   Design je Gegner wie bisher (Körperform, Palette, Waffe); nur Zeichenstil neu. Kleine Eigenheiten über die Palette (P.id):
   pine = Nadelbaumkrone mit Zapfen, spore = schwebende Sporen, moss = Moosbart, bramble/stalker = Dornen am Rankenkörper. */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, frown, teeth, leaf, tones, grp} = EA2;
const has = (Pl, k) => Pl.id.startsWith('ea2' + k + '_');

/* ---------- Bäumchen (Oakshield Sapling, Pinecone Sniper, Sprout) ---------- */
EA2_BODY.sapling = Pl => { const T = tones(Pl), id = Pl.id, pine = has(Pl, 'pine');
  const d = defs(lg(id + 'tr', T.mL, T.m, false, T.mD) + rg(id + 'cn', T.aL, T.aD, .35, .28, .85) + lg(id + 'cv', T.aL, T.aD));
  const roots = ['M48 136 Q40 140 34 146', 'M54 138 Q52 143 50 147', 'M72 136 Q80 140 86 146', 'M66 138 Q69 143 71 147'].map(x => limb(x, 4.2, T.mD)).join('');
  const trunk = `${P('M45 142 Q42 100 50 64 L70 64 Q78 100 75 142 Q60 146 45 142Z', `url(#${id}tr)`, 2.2)}
    ${shade('M66 66 L70 64 Q78 100 75 142 Q70 144 66 144 Q70 104 66 66Z', T.mD, .6)}
    ${line('M53 104 Q55 118 52 132 M66 110 Q64 122 67 134 M57 70 Q58 76 56 80', dk(Pl.m, .45), 1.2, .7)}
    ${E(62, 120, 3, 4, dk(Pl.m, .55), 1.1)}${hl('M48 96 Q47 112 48 128', .22, 1.1)}`;
  /* Zweihand-Armbrust (Pinecone Sniper): Astarme greifen Schaft und Kolben */
  const two = Pl.two === 'crossbow' ? {at:[75, 110], rot:-4, s:.92, skin:T.m, skinB:T.mD} : null;
  const g2 = two && EA2.grip2(Pl.two, two.at, two.rot, two.s);
  const arms = !two ? grp('ewf', limb('M50 90 Q40 84 29 90', 5.2, T.m) + limb('M40 86 L35 80', 2.6, T.m), [50, 90]) + grp('ewb', limb('M70 86 Q82 78 92 81', 5.2, T.m) + limb('M84 80 L88 73', 2.6, T.m), [70, 86])
    : grp('ewf', limb(`M50 90 Q36 94 ${g2.f[0]} ${g2.f[1]}`, 5.2, T.m) + limb('M43 90 L38 83', 2.6, T.m) + limb(`M70 88 Q92 94 ${g2.b[0]} ${g2.b[1]}`, 5.2, T.m) + limb('M84 87 L89 80', 2.6, T.m), two.at);
  let crown;
  if(pine){
    const tier = (y, w, h) => `${P(`M${60 - w} ${y} Q60 ${y + 5} ${60 + w} ${y} L${60 + w * .55} ${y - h * .5} Q60 ${y - h * 1.05} ${60 - w * .55} ${y - h * .5}Z`, `url(#${id}cv)`, 2)}
      ${shade(`M60 ${y + 3.6} Q${60 + w * .6} ${y + 2.4} ${60 + w} ${y} L${60 + w * .55} ${y - h * .5} Q${60 + w * .3} ${y - h * .2} 60 ${y + 3.6}Z`, T.aD, .5)}`;
    const cone = (x, y) => `${line(`M${x} ${y - 5} v3`, OL, 1.2)}${E(x, y, 3, 4.2, '#8a5a2a', 1.2)}${line(`M${x - 2.2} ${y - 1} h4.4 M${x - 2.2} ${y + 1.6} h4.4`, '#4a2a10', .8)}`;
    crown = `${tier(66, 30, 22)}${tier(48, 25, 22)}${tier(30, 19, 22)}${P('M48 14 Q60 -10 72 14 Q60 18 48 14Z', `url(#${id}cv)`, 2)}
      ${cone(38, 68)}${cone(81, 52)}${cone(64, 70)}${hl('M52 6 Q56 -2 60 -4', .3, 1)}`;
  } else {
    const lobes = [[60, 38, 24], [40, 52, 15], [82, 50, 16], [62, 18, 14], [44, 30, 13], [79, 29, 13]];
    crown = lobes.map(([x, y, r]) => C(x, y, r + 1.1, OL, 0)).join('') + lobes.map(([x, y, r]) => C(x, y, r, `url(#${id}cn)`, 0)).join('') +
      shade('M30 56 Q40 66 52 62 Q62 66 72 62 Q86 66 94 54 Q90 62 80 62 Q66 70 56 64 Q44 70 30 56Z', T.aD, .55) +
      line('M48 40 q4 -4 8 0 M66 30 q4 -4 8 0 M38 54 q3 -3 6 0 M76 48 q3 -3 6 0 M58 54 q3 -3 6 0', T.aD, 1.4, .75) +
      hl('M50 20 Q56 13 64 13', .3, 1.1) + hl('M36 26 Q40 22 44 21', .22, .9);
  }
  const face = `${eye(53, 82, 4.2, Pl.e, -1)}${eye(67, 82, 4.2, Pl.e, 1)}${frown(60, 95, 13, 2.4)}`;
  return {svg:`${d}${shadow(60, 31)}${roots}${trunk}${arms}${crown}${face}`, f:[28, 90], b:[92, 80], h:[60, pine ? 2 : 6], two, pf:two ? two.at : [50, 90], pb:[70, 86]}; };

/* ---------- Busch (Thornhide Bush, Briar Brute) ---------- */
EA2_BODY.bush = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(rg(id + 'bl', T.mL, mix(Pl.m, Pl.d, .2), .36, .28, .9) + lg(id + 'th', lt(Pl.a, .35), mix(Pl.a, Pl.d, .35)));
  const lobes = [[60, 88, 37], [33, 98, 20], [87, 96, 21], [60, 58, 22], [42, 68, 17], [80, 68, 17], [46, 116, 16], [74, 116, 16]];
  const legs = limb('M48 126 L44 143', 5, T.mD) + limb('M72 126 L76 143', 5, T.mD) + E(42, 144, 6, 2.6, T.mD, 1.4) + E(78, 144, 6, 2.6, T.mD, 1.4);
  const thornPts = [[23, 80, -70], [16, 100, -95], [36, 54, -35], [78, 48, 30], [101, 80, 70], [106, 102, 95], [60, 37, 0], [34, 120, -130], [86, 122, 130], [50, 44, -15], [93, 62, 50]];
  const thorns = thornPts.map(([x, y, r]) => `<path d="M-3.4 0 Q0 -11 1 -12 Q1.4 -6 3.4 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="url(#${id}th)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`).join('');
  const blob = thorns + lobes.map(([x, y, r]) => C(x, y, r + 1.2, OL, 0)).join('') + lobes.map(([x, y, r]) => C(x, y, r, `url(#${id}bl)`, 0)).join('');
  const tex = line('M30 92 q4 -4 8 0 M78 86 q4 -4 8 0 M50 60 q4 -4 8 0 M68 66 q3 -3 6 0 M38 72 q3 -3 6 0 M88 106 q3 -3 6 0 M28 108 q3 -3 6 0', T.mD, 1.5, .8) +
    shade('M24 112 Q34 128 60 130 Q86 128 98 112 Q86 124 60 124 Q36 124 24 112Z', T.mD, .6);
  const twigs = line('M30 104 Q40 96 44 84 M40 96 Q34 90 34 82 M88 104 Q80 96 78 82 M80 94 Q88 88 90 80 M58 46 Q60 56 56 64 M62 122 Q60 114 64 108', dk(Pl.m, .45), 1.6, .85);
  const lc = lum(Pl.a2) < .25 ? lt(Pl.a2, .25) : Pl.a2, lv = (x, y, r) => leaf(x, y, r, .72, lc, dk(lc, .4));
  const berries = twigs + [[44, 70, -150], [46, 70, -60], [76, 66, -30], [78, 66, -120], [34, 108, 160], [36, 106, 70], [86, 112, 20], [84, 110, 110], [62, 120, 90], [94, 80, -20], [24, 90, 200]].map(([x, y, r]) => lv(x, y, r)).join('') +
    [[50, 76], [72, 74], [90, 98], [30, 98]].map(([x, y]) => C(x, y, 2.8, Pl.a, 1) + C(x - .9, y - 1, .7, '#fff', 0, ' opacity=".5"')).join('');
  const face = `${E(59, 92, 20, 14, T.mD, 0, ' opacity=".55"')}${eye(50, 88, 5, Pl.e, -1)}${eye(69, 88, 5, Pl.e, 1)}${teeth(59.5, 102, 16, 6, '#f2ead6', 4)}`;
  const arms = limb('M38 98 Q30 100 24 97', 3.6, T.mD) + limb('M84 94 Q92 92 98 90', 3.6, T.mD);
  return {svg:`${d}${shadow(60, 38)}${legs}${blob}${tex}${berries}${face}${hl('M48 40 Q56 35 66 36', .25, 1)}`, f:[22, 96], b:[98, 90], h:[60, 38], pf:[42, 98], pb:[80, 92]}; };

/* ---------- Blume (Dewdrop Lily, Nightshade, Sunpetal Sage, Thistle Sorcerer, Oasis Bloom) ---------- */
EA2_BODY.flower = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'pe', lt(Pl.m, .14), mix(Pl.m, Pl.d, .2)) + lg(id + 'pb', mix(Pl.m, Pl.d, .4), mix(Pl.m, Pl.d, .62)) + rg(id + 'ct', lt(Pl.a2, lum(Pl.a2) < .3 ? .1 : .3), mix(Pl.a2, Pl.d, .25), .4, .35, .75) +
    lg(id + 'lf', T.aL, T.aD) + lg(id + 'st', T.aL, T.aD, false));
  const stem = limb('M60 138 Q53 110 60 74', 8, `url(#${id}st)`) + limb('M50 144 Q54 136 60 138 Q66 136 70 144', 3.4, T.aD);
  const lf = (dd, rib) => P(dd, `url(#${id}lf)`, 1.6) + line(rib, T.aD, 1, .8);
  const leaves = grp('ewf', lf('M58 112 Q40 106 26 92 Q44 90 58 104Z', 'M57 108 Q42 101 30 93'), [58, 108]) + grp('ewb', lf('M61 102 Q80 92 94 82 Q86 100 61 110Z', 'M62 106 Q78 98 90 86'), [61, 106]);
  const back = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(a => `<ellipse cx="60" cy="30" rx="9.5" ry="18" transform="rotate(${a} 60 50)" fill="url(#${id}pb)" stroke="${OL}" stroke-width="1.6"/>`).join('');
  const front = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 60 50)"><ellipse cx="60" cy="27" rx="11" ry="20" fill="url(#${id}pe)" stroke="${OL}" stroke-width="1.8"/><path d="M60 12 L60 36" stroke="${T.mD}" stroke-width="1" opacity=".55"/></g>`).join('');
  const center = `${C(60, 50, 17, `url(#${id}ct)`, 2)}${C(60, 50, 13.6, 'none', 0, ` stroke="${mix(Pl.a2, Pl.d, .4)}" stroke-width="1" stroke-dasharray="1.4 2.2" opacity=".6"`)}`;
  const dark = lum(Pl.a2) < .3;
  const face = `${eye(53, 48, 4, dark ? Pl.e : '#fff', -1)}${eye(67, 48, 4, dark ? Pl.e : '#fff', 1)}${frown(60, 58.5, 11, 2.2)}`;
  return {svg:`${d}${shadow(60, 27)}${stem}${leaves}${back}${front}${center}${face}${hl('M52 12 Q56 8 60 8', .3, .9)}`, f:[26, 92], b:[94, 84], h:[60, 10], pf:[58, 108], pb:[61, 106]}; };

/* ---------- Pilz (Moss Mender, Spore Shaman) ---------- */
EA2_BODY.mushroom = Pl => { const T = tones(Pl), id = Pl.id, spore = has(Pl, 'spore'), moss = has(Pl, 'moss');
  const d = defs(rg(id + 'cap', T.mL, T.mD, .4, .25, .9) + lg(id + 'stk', lt(Pl.a, .2), mix(Pl.a, Pl.d, .3), false) + lg(id + 'gil', mix(Pl.a, Pl.d, .35), mix(Pl.a, Pl.d, .6)));
  const feet = E(48, 140, 8, 5, `url(#${id}stk)`, 1.8) + E(72, 140, 8, 5, `url(#${id}stk)`, 1.8);
  const stalk = `${P('M42 136 Q37 96 48 64 L72 64 Q83 96 78 136 Q60 141 42 136Z', `url(#${id}stk)`, 2.2)}${shade('M70 66 L72 64 Q83 96 78 136 Q74 138 70 138 Q78 100 70 66Z', mix(Pl.a, Pl.d, .4), .5)}
    ${hl('M45 96 Q44 112 46 126', .25, 1.1)}`;
  const arms = grp('ewf', limb('M47 86 Q34 90 27 100', 6, lt(Pl.a, .05)), [47, 86]) + grp('ewb', limb('M73 86 Q87 90 93 98', 6, mix(Pl.a, Pl.d, .2)), [73, 86]);
  const cap = `${P('M10 66 Q14 66 60 78 Q106 66 110 66 Q104 74 60 80 Q16 74 10 66Z', `url(#${id}gil)`, 1.8)}
    ${line('M24 70 L30 75 M38 72 L42 78 M52 74 L54 79 M68 74 L66 79 M82 72 L78 78 M96 70 L90 75', dk(Pl.a, .45), 1, .7)}
    ${P('M10 66 Q12 18 60 13 Q108 18 110 66 Q60 76 10 66Z', `url(#${id}cap)`, 2.6)}${shade('M14 62 Q60 72 106 62 Q108 52 104 44 Q92 64 60 66 Q28 64 16 44 Q12 52 14 62Z', T.mD, .45)}
    ${[[37, 39, 7.4, 6.6], [66, 29, 6.2, 5.4], [89, 47, 8, 7], [51, 57, 5, 4.2], [24, 54, 4.2, 3.8], [78, 23, 3.6, 3.2]].map(([x, y, rx, ry]) => E(x, y, rx, ry, Pl.a2, 1.2) + E(x - rx * .25, y - ry * .3, rx * .45, ry * .3, '#fff', 0, ' opacity=".3"')).join('')}
    ${hl('M28 30 Q40 19 56 17', .28, 1.1)}`;
  const mossBits = moss ? `<path d="M18 68 q2 6 5 1 q2 7 5 1 q3 6 5 1 M84 72 q2 6 5 1 q2 7 5 1 q3 5 5 0" stroke="${T.mD}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : '';
  const spores = spore ? [[18, 30, 2.6], [104, 28, 2.2], [8, 48, 1.8], [112, 50, 2.4], [26, 10, 1.8], [96, 8, 2]].map(([x, y, r]) => C(x, y, r * 2.2, Pl.a2, 0, ' opacity=".18"') + C(x, y, r, Pl.a2, .9)).join('') : '';
  const ec = lum(Pl.e) < .3 ? '#fff' : Pl.e;
  const face = `${eye(52, 94, 4.2, ec, -1)}${eye(68, 94, 4.2, ec, 1)}${frown(60, 107, 12, 2.3)}`;
  return {svg:`${d}${shadow(60, 31)}${feet}${stalk}${arms}${cap}${mossBits}${spores}${face}`, f:[26, 100], b:[94, 98], h:[60, 10], pf:[47, 86], pb:[73, 86]}; };

/* ---------- Ranke (Hexroot, Reed Archer, Bramblefist Vine, Thorn Stalker) ---------- */
EA2_BODY.vine = Pl => { const T = tones(Pl), id = Pl.id, thorny = has(Pl, 'bramble') || has(Pl, 'stalker');
  const d = defs(lg(id + 'vn', T.mL, T.mD, false) + rg(id + 'hd', T.mL, T.mD, .36, .3, .85) + lg(id + 'lf', T.aL, T.aD));
  const S = 'M60 140 Q38 116 60 96 Q82 76 60 56';
  const roots = limb('M40 143 Q50 134 60 140 Q70 134 80 143', 4, T.mD);
  const body = `<path d="${S}" stroke="${OL}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="${S}" stroke="url(#${id}vn)" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M64 138 Q44 116 64 98 Q85 80 64 60" stroke="${T.mD}" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M54 132 Q42 116 54 102" stroke="#fff" stroke-width="1.1" fill="none" opacity=".25" stroke-linecap="round"/>
    ${line('M53 124 l5 -3 M50 112 l6 -1 M62 92 l6 -3 M68 80 l5 -1 M62 66 l5 2', T.mD, 1.2, .8)}`;
  const thorns = thorny ? [[46, 120, -110], [70, 128, 60], [52, 100, -80], [76, 86, 70], [56, 74, -100], [70, 62, 40]].map(([x, y, r]) => `<path d="M-2.6 0 Q0 -8 .6 -9 Q1 -4 2.6 0Z" transform="translate(${x} ${y}) rotate(${r})" fill="${Pl.a}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`).join('') : '';
  const lv = (x, y, r, s) => leaf(x, y, r, s, `url(#${id}lf)`, T.aD);
  const leaves = lv(46, 124, 200, 1.25) + lv(74, 104, -20, 1.2) + lv(52, 80, 230, 1.05) + lv(68, 134, 10, .8);
  const arms = grp('ewf', limb('M51 112 Q36 104 25 92', 5.6, T.m), [51, 112]) + grp('ewb', limb('M71 88 Q86 80 93 70', 5.6, T.mD), [71, 88]);
  const head = `${P('M39 40 Q41 13 60 11 Q81 13 83 40 Q79 61 60 63 Q41 61 39 40Z', `url(#${id}hd)`, 2.4)}${shade('M72 18 Q83 26 83 40 Q79 61 60 63 Q76 52 72 18Z', T.mD, .5)}
    ${limb('M58 12 Q55 3 47 3', 2.4, Pl.a)}${limb('M62 12 Q68 1 76 5', 2.4, Pl.a)}${lv(47, 3, 190, .6)}${lv(76, 5, -30, .6)}${hl('M45 26 Q48 18 55 16', .28, 1)}`;
  const face = `${eye(52, 38, 4.4, Pl.e, -1)}${eye(69, 38, 4.4, Pl.e, 1)}${teeth(60.5, 51, 15, 5.4, '#f2ead6', 4)}`;
  return {svg:`${d}${shadow(60, 30)}${roots}${body}${thorns}${leaves}${arms}${head}${face}`, f:[24, 92], b:[94, 70], h:[60, 4], skin:T.m, pf:[51, 112], pb:[71, 88]}; };

/* ---------- Farn (Mother Fern) ---------- */
EA2_BODY.fern = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'fr', T.aL, T.aD) + lg(id + 'rb', lt(Pl.m, .1), T.mD, false, dk(Pl.d, .1)) + rg(id + 'hd', T.mL, T.mD, .36, .3, .85));
  let frond = `<path d="M60 110 Q58 64 60 16" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M60 110 Q58 64 60 16" stroke="${T.aD}" stroke-width="1.6" fill="none"/>`;
  for(let i = 0; i < 10; i++){ const y = 100 - i * 8.6, s = 1.3 - i * .1, x = 59.4 - (98 - y) * .02;
    frond += `<ellipse cx="${n(x - 6.6 * s)}" cy="${n(y - 2)}" rx="${n(7.4 * s)}" ry="${n(3.6 * s)}" transform="rotate(-24 ${n(x)} ${n(y)})" fill="url(#${id}fr)" stroke="${OL}" stroke-width="1"/>` +
      `<ellipse cx="${n(x + 6.6 * s)}" cy="${n(y - 2)}" rx="${n(7.4 * s)}" ry="${n(3.6 * s)}" transform="rotate(24 ${n(x)} ${n(y)})" fill="url(#${id}fr)" stroke="${OL}" stroke-width="1"/>`; }
  frond += `<path d="M60 16 q3 -5 -1 -7 q-3 1 -1 3" stroke="${OL}" stroke-width="3" fill="none"/><path d="M60 16 q3 -5 -1 -7 q-3 1 -1 3" stroke="${T.aL}" stroke-width="1.4" fill="none"/>`;
  const fronds = [-62, -38, -14, 14, 38, 62].map(a => `<g transform="rotate(${a} 60 112)">${frond}</g>`).join('');
  const robe = `${P('M43 143 Q39 110 48 86 L72 86 Q81 110 77 143 Q60 147 43 143Z', `url(#${id}rb)`, 2.2)}
    ${[50, 58, 66, 74].map((x, i) => P(`M${x - 5} 143 Q${x} ${150 - (i % 2) * 2} ${x + 5} 143`, T.mD, 1.2)).join('')}${line('M53 98 Q51 120 50 138 M67 98 Q69 120 70 138', T.mD, 1.2, .7)}
    ${line('M48 100 Q60 106 72 100', Pl.a2, 2, .8)}${hl('M47 104 Q45 118 46 132', .22, 1)}`;
  const arms = grp('ewf', limb('M47 101 Q35 105 28 112', 6, lt(Pl.m, .05)), [47, 101]) + grp('ewb', limb('M73 101 Q85 103 92 110', 6, T.mD), [73, 101]);
  const head = `${C(60, 76, 18, `url(#${id}hd)`, 2.2)}${shade('M70 62 Q80 72 76 86 Q68 94 58 94 Q74 84 70 62Z', T.mD, .45)}
    <path d="M60 58 Q58 48 63 44 Q68 42 68 47 Q67 51 63 50" stroke="${OL}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M60 58 Q58 48 63 44 Q68 42 68 47 Q67 51 63 50" stroke="${T.aL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    ${leaf(46, 64, 200, .7, `url(#${id}fr)`, T.aD)}${leaf(74, 64, -20, .7, `url(#${id}fr)`, T.aD)}${hl('M48 70 Q50 63 56 60', .28, 1)}`;
  const face = `${eye(53, 76, 3.9, Pl.e, 0)}${eye(67, 76, 3.9, Pl.e, 0)}${line('M49 70.4 L56 72 M71 70.4 L64 72', OL, 1.8)}${frown(60, 87, 10, 2)}`;
  return {svg:`${d}${shadow(60, 40)}${fronds}${robe}${arms}${head}${face}`, f:[28, 112], b:[92, 110], h:[60, 54], pf:[47, 101], pb:[73, 101]}; };

/* ---------- Venusfliegenfalle (Venus Snapjaw) ---------- */
EA2_BODY.flytrap = Pl => { const T = tones(Pl), id = Pl.id;
  const d = defs(lg(id + 'lb', T.mL, T.mD) + lg(id + 'in', lt(Pl.a, .2), mix(Pl.a, '#000', .12)) + lg(id + 'st', T.mL, T.mD, false));
  const stem = limb('M60 138 Q73 110 62 84', 10, `url(#${id}st)`) + limb('M44 144 Q52 134 60 138 Q68 134 76 144', 3.6, T.mD);
  const lf = (dd, rib) => P(dd, `url(#${id}lb)`, 1.6) + line(rib, T.mD, 1, .8);
  const leaves = grp('edp', lf('M61 120 Q40 121 29 108 Q48 102 61 113Z', 'M60 117 Q44 114 33 109'), [60, 116]) + lf('M65 106 Q86 104 97 91 Q78 88 65 99Z', 'M66 103 Q82 99 93 92');
  /* Wimpern entlang des Lappenrands: Punkte (x,y) mit Richtung (Grad) */
  const cil = pts => pts.map(([x, y, a]) => { const r = a * Math.PI / 180, dx = n(Math.cos(r) * 7.5), dy = n(Math.sin(r) * 7.5);
    return `<path d="M${x} ${y} l${dx} ${dy}" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><path d="M${x} ${y} l${n(dx * .92)} ${n(dy * .92)}" stroke="${T.mL}" stroke-width="1.2" stroke-linecap="round"/>`; }).join('');
  const lowJaw = `${cil([[12, 58, 190], [14, 68, 165], [20, 77, 140], [30, 83, 115], [42, 86, 100]])}
    ${P('M66 86 Q16 88 10 54 Q40 44 68 64Z', `url(#${id}lb)`, 2.4)}${P('M63 81 Q24 81 16 58 Q40 51 63 68Z', `url(#${id}in)`, 1.2)}
    ${[[22, 60], [30, 62], [39, 64], [48, 66.6], [56, 69]].map(([x, y]) => P(`M${x} ${y} l2.8 -8.5 l2.8 8.5Z`, Pl.a2, 1)).join('')}`;
  const upJaw0 = `<g transform="rotate(12 68 62)">${cil([[14, 30, 200], [18, 20, 230], [27, 13, 250], [38, 10, 270], [50, 14, 290]])}
    ${P('M66 68 Q14 66 13 26 Q46 12 72 54Z', `url(#${id}lb)`, 2.4)}${P('M64 63 Q22 59 19 32 Q46 23 66 57Z', `url(#${id}in)`, 1.2)}
    ${[[23, 37], [31, 42], [40, 47], [49, 52], [57, 56]].map(([x, y]) => P(`M${x} ${y} l2.8 8.5 l2.8 -8.5Z`, Pl.a2, 1)).join('')}
    ${hl('M24 24 Q36 16 50 20', .28, 1)}</g>`;
  const drip = P('M44 70 Q45 77 43.4 81 Q42 83 41.6 80 Q41 76 44 70Z', lt(Pl.a2, .2), .9, ' opacity=".85"');
  const face = `<g transform="rotate(12 68 62)">${eye(58, 30, 5, Pl.e, 1)}</g>`, upJaw = grp('ewf', upJaw0 + face, [68, 62]);
  return {svg:`${d}${shadow(60, 31)}${stem}${leaves}${lowJaw}${drip}${upJaw}`, f:[30, 108], b:[96, 92], h:[44, 16]}; };
})();

/* ===== 08.12. Neu gezeichnet (Stil wie die neuen Poacher, Regel 17b): Sprout ===== */
(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones, grp} = EA2;
/* ---------- Sprout (Heiler-Diener im Wald): Keimling mit Eichel-Kappe, zwei Keimblättern, Wurzelfüßen;
   hält einen leuchtenden Saft-Tropfen (Sap Mend) ---------- */
EA2_BODY.sproutling = Pl => { const id = Pl.id, GL = '#c8ff8a';
  const d = defs(rg(id + 'b', '#c8f08a', '#5aa82a', .38, .3, .85) + lg(id + 'cap', '#c8904a', '#6a4218') + lg(id + 'lf', '#9ae05a', '#3a7a1a', false) + rg(id + 'dr', '#ffffe0', '#8ae04a', .4, .35, .8));
  const roots = limb('M50 126 Q44 136 36 140 Q32 142 30 146', 4, '#a8743a') + limb('M56 128 Q56 138 52 146', 3.6, '#a8743a')
    + limb('M70 126 Q76 136 86 140 Q90 142 92 146', 4, '#8a5a2a') + limb('M64 128 Q66 138 70 146', 3.6, '#8a5a2a')
    + E(60, 145, 30, 3.4, '#5a3a1a', 0, ' opacity=".5"');
  const body = P('M38 104 Q36 78 60 74 Q84 78 82 104 Q80 128 60 130 Q40 128 38 104Z', `url(#${id}b)`, 2.4)
    + shade('M70 78 Q84 84 82 104 Q80 126 62 130 Q78 112 70 78Z', '#2a5a12', .3)
    + line('M48 112 Q52 116 50 122 M70 108 Q72 114 70 120', '#3a7a1a', 1.2, .6) + hl('M42 96 Q44 84 54 80', .25, 1.2);
  /* Keimblätter oben (wie Ohren), Eichelkappe als Helm */
  const lf = (x, y, rot, s, col) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${P('M0 0 Q8 -12 26 -8 Q18 6 0 0Z', col, 1.6 / s)}${line('M2 -1 Q12 -6 22 -7', '#2a5a12', 1 / s, .7)}</g>`;
  const top = limb('M60 62 Q60 50 62 40', 3, '#6ab83a') + lf(61, 42, -160, 1, `url(#${id}lf)`) + lf(62, 40, -20, 1.05, `url(#${id}lf)`) + C(62, 38, 3.4, '#ffd0e0', 1.2) + C(61, 37.4, 1.2, '#fff', 0);
  const cap = P('M38 76 Q40 56 60 54 Q80 56 82 76 Q60 70 38 76Z', `url(#${id}cap)`, 2.2)
    + [[46, 68], [54, 64], [62, 62], [70, 64], [76, 69], [50, 72], [60, 69], [70, 71]].map(([x, y]) => line(`M${x - 2.4} ${y} l2.4 -2.4 l2.4 2.4`, '#5a3410', 1, .8)).join('')
    + P('M36 76 Q60 68 84 76 Q84 80 80 80 Q60 74 40 80 Q36 80 36 76Z', '#8a5a2a', 1.6) + hl('M44 64 Q50 58 58 57', .22, 1);
  const face = eye(52, 92, 4.6, '#2a3a10', -1) + eye(67, 92, 4.4, '#2a3a10', 1) + P('M58.6 96 Q60 99 61.6 96.6', 'none', 1.3)
    + line('M54 104 Q60 101 66 104', OL, 1.8) + C(46, 100, 3, '#ff9a8a', 0, ' opacity=".35"') + C(73, 100, 2.8, '#ff9a8a', 0, ' opacity=".3"');
  /* Arme: Blatt-Arme; vorn mit leuchtendem Saft-Tropfen */
  const drop = `<circle cx="20" cy="88" r="11" fill="${GL}" opacity=".22"/>` + P('M20 76 Q28 88 26 92 Q24 98 20 98 Q14 98 13 92 Q12 88 20 76Z', `url(#${id}dr)`, 1.6) + C(17.6, 90, 1.6, '#fff', 0, ' opacity=".8"')
    + [[10, 80], [30, 80], [12, 98]].map(([x, y]) => P(`M${x} ${y - 3} l.8 2.2 l2.2 .8 l-2.2 .8 l-.8 2.2 l-.8 -2.2 l-2.2 -.8 l2.2 -.8Z`, '#f8ffd0', 0, ' opacity=".85"')).join('');
  const front = limb('M42 100 Q32 102 26 98', 4.4, '#6ab83a') + lf(24, 100, 160, .55, '#7ac84a') + drop;
  const back = limb('M78 100 Q88 102 94 96', 4.4, '#4a8a2a') + lf(94, 97, -30, .55, '#4a8a2a');
  return {svg:`${d}${shadow(60, 28)}${roots}${grp('ewb', back, [78, 100])}${body}${top}${cap}${face}${grp('ewf', front, [42, 100])}`,
    f:[22, 96], b:[96, 96], h:[60, 54], pf:[42, 100], pb:[78, 100], noHands:1}; };
})();
EA2_ART_FIX.sprout = {body:'sproutling'};
