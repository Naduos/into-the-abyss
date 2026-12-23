/* ===== 19.12. Nachtschicht Grafik: Lich King + Phylactery neu (ersetzt die Einträge in ev2/c30/eart/elite/night.js) =====
   Gleiche Schnittstelle: EBA_ART.lichking(st) 170x218, Boden y=210; st.hollow (Hollow, durchscheinend), st.free (Phylactery zerbrochen).
   Teile wie vorher: pv('back',110,92) hintere Hand, pv('head',86,70) Schädel+Krone, pv('arm',62,92) Stab+Hand; Anker 'soul' 100,104 (Seelenstein an der Brust).
   EBA_ART.phylactery(st) 90x130, st.crack 0–2, Anker 'soul' 45,62.
   Neu: Frost-Krone mit Edelstein, Schädel mit Wangenknochen/Riss/Kiefer, Augenflammen, Eis-Schulterplatten, offene Robe mit Rippen,
   Runen-Saum, zerfetzter Umhang, Stab mit Klauenfassung und Eiskristall. Leerlauf (SMIL, aus bei anim:0): Augenflammen flackern,
   Kristall pulsiert, Frostfunken steigen, Umhang weht, Seelenstein pulsiert. */
(() => {
const {pv, anc, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const RB = ['#6a5ab8', '#3a2f78', '#17123a'], RD = ['#3e3274', '#211a48', '#0c0920'], BN = ['#f6f4fc', '#c6c0d8', '#7a7496'], GD = ['#ffe9a0', '#d8a038', '#7a4a10'];
const IC = ['#f0feff', '#8ae8ff', '#2a8ac8'], SG = '#6aff8a';
/* Frostfunke, steigt auf */
const mote = (x, y, r, dur, beg, an, c = IC[1]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${an ? 0 : .6}">${an ? `<animate attributeName="cy" values="${y};${y - 34}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>` : ''}</circle>`;
/* Augenflamme (Mitte x,y), lodert nach oben-rechts */
const eyeFlame = (x, y, an, beg, c = IC[1]) => `<g transform="translate(${x} ${y})"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;.85 1.18;1.06 .92;1 1', 1.1, beg)}/>` : ''}`
  + `<path d="M-3 1 Q-4 -4 0 -9 Q1 -5 3 -6 Q4 -1 3 1 Q0 3.4 -3 1Z" fill="${c}" opacity=".9"/><path d="M-1.4 .6 Q-1.6 -2.4 .4 -5 Q1.6 -2 1.6 .4 Q0 1.6 -1.4 .6Z" fill="#fff"/></g></g>`;

EBA_ART.lichking = (st = {}) => { const id = uid('lk', st), hol = st.hollow, free = st.free, an = st.anim !== 0;
  const d = defs(lg(id + 'r', RB[0], RB[1], false, RB[2]) + lg(id + 'rd', RD[0], RD[1], false, RD[2]) + lg(id + 'cp', '#2a2250', '#0a0818') + lg(id + 'b', BN[0], BN[1], false, BN[2])
    + lg(id + 'gd', GD[0], GD[1], false, GD[2]) + lg(id + 'ic', IC[0], IC[1], false, IC[2]) + lg(id + 'icv', IC[0], IC[2]) + lg(id + 'wd', '#5a4a6a', '#2a2036', false, '#140e1c')
    + rg(id + 'cr', '#ffffff', IC[1], .4, .35, .8) + glowG(id + 'eg', IC[1], .85) + glowG(id + 'og', '#5ab8ff', .7) + glowG(id + 'sg', SG, .7));
  /* zerfetzter Umhang hinter der Figur, weht */
  const capeD = 'M60 74 Q40 110 34 160 Q30 190 36 206 L46 196 L52 208 L62 198 L72 206 L100 206 L110 198 L120 208 L128 196 L138 206 Q142 170 134 130 Q126 96 112 74Z';
  const cape = `<g>${an ? `<animateTransform attributeName="transform" type="skewX" ${spl('0;1.6;0;-1;0', 4.2)}/>` : ''}${P(capeD, `url(#${id}cp)`, 2.2)}`
    + line('M48 120 L42 196 M128 120 L132 196', '#3a3070', 1.4, .7) + '</g>';
  /* Seelenstein an der Brust + Faden zum Phylactery (Linie selbst: linkart.js) */
  const soul = free
    ? P('M96 100 L100 96 L104 100 L100 108Z', '#2a3a2e', 1.4) + line('M98 99 L101 102 L99 105', '#0a140c', .9) + [[118, 98], [126, 106], [134, 96]].map(([x, y]) => C(x, y, 1.5, SG, 0, ' opacity=".45"')).join('')
      + `<path d="M104 104 Q114 110 122 104" stroke="${SG}" stroke-width="1.4" fill="none" opacity=".45" stroke-dasharray="3 4"/>`
    : `<g>${an ? `<animate attributeName="opacity" ${spl('.7;1;.7', 2.2)}/>` : ''}${glow(100, 104, 13, id + 'sg')}</g>` + P('M95 103 L100 96 L105 103 L100 111Z', '#9affb0', 1.4) + P('M100 96 L105 103 L100 104Z', '#e8ffe8', 0, ' opacity=".7"') + P('M95 103 L100 96 L105 103 L100 111Z', 'none', '#140d0a', 1.4);
  /* Robe: offene Front mit Rippen, Goldsaum, Runen am Saum */
  const hemD = 'L124 199 L116 208 L106 199 L96 209 L86 200 L76 209 L66 199 L57 207 L42 206';
  const robe = P(`M58 76 Q86 66 112 76 Q124 130 136 204 ${hemD} Q48 130 58 76Z`, `url(#${id}r)`, 2.4)
    + shade('M104 78 Q124 130 136 204 L124 199 Q116 132 104 78Z', RB[2], .55) + shade('M58 80 Q50 130 44 200 L52 202 Q54 130 64 82Z', RB[2], .35)
    + P('M74 84 Q86 80 98 84 L96 150 Q86 154 76 150Z', '#0e0a1e', 1.8)
    + `<path d="M86 86 L86 148" stroke="${BN[1]}" stroke-width="2.6" stroke-dasharray="3 1.4"/>`
    + [94, 102, 110, 118, 126].map((y, i) => line(`M85 ${y} Q${79 - i * .2} ${y + 1} 77 ${y + 5} M87 ${y} Q${93 + i * .2} ${y + 1} 95 ${y + 5}`, BN[1], 2.1)).join('')
    + line('M74 84 Q74 120 76 150 M98 84 Q98 120 96 150', GD[1], 2.2) + line('M74 84 Q74 120 76 150 M98 84 Q98 120 96 150', GD[0], .7, .7)
    + P('M62 150 Q86 158 112 150 L114 158 Q86 166 60 158Z', `url(#${id}gd)`, 1.6) + C(86, 158, 4.4, `url(#${id}b)`, 1.3) + C(84.6, 157.4, 1, '#14122a', 0) + C(87.4, 157.4, 1, '#14122a', 0)
    + [52, 64, 78, 94, 108, 122].map((x, i) => `<path d="M${x} ${190 + (i % 2) * 2} l2 -5 l2 5 m-4 -2 l4 0" stroke="${IC[1]}" stroke-width="1.1" fill="none" opacity=".8"/>`).join('')
    + line('M48 184 Q86 194 128 184', GD[1], 1.6, .8) + hl('M62 96 Q56 140 52 180', .16)
    + line('M68 160 Q66 176 64 196 M106 160 Q110 178 112 198', RB[2], 1.6, .6) + hl('M70 162 Q68 178 67 194', .12, 1.4);
  /* Schulterplatten: Knochenkuppel mit Eisdornen */
  const pauld = (x, s) => P(`M${x - 14 * s} 84 Q${x - 12 * s} 66 ${x + 4 * s} 64 Q${x + 16 * s} 68 ${x + 16 * s} 82 Q${x} 88 ${x - 14 * s} 84Z`, `url(#${id}b)`, 2)
    + line(`M${x - 12 * s} 82 Q${x} 86 ${x + 14 * s} 80`, GD[1], 2) + [[-6, 66, -110], [2, 63, -90], [10, 66, -70]].map(([dx, y, a]) => `<path d="M${x + dx * s - 3} ${y + 2} L${x + dx * s + Math.cos(a * Math.PI / 180) * 12 * s} ${y + Math.sin(a * Math.PI / 180) * 12} L${x + dx * s + 3} ${y + 2}Z" fill="url(#${id}icv)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`).join('')
    + hl(`M${x - 8 * s} 72 Q${x - 4 * s} 67 ${x + 2 * s} 67`, .35);
  const mantle = P('M50 76 Q86 58 122 76 L126 96 L116 90 L110 102 L100 92 L86 104 L72 92 L62 102 L56 90 L46 96Z', `url(#${id}rd)`, 2.2) + line('M54 80 Q86 66 118 80', GD[1], 1.6, .9)
    + pauld(56, 1) + pauld(116, -1);
  /* Schädel: Wangenknochen, Stirnriss, getrennter Kiefer, Augenflammen */
  const skull = P('M68 58 Q64 28 86 26 Q108 28 104 58 Q103 64 98 66 L74 66 Q69 64 68 58Z', `url(#${id}b)`, 2.4)
    + shade('M96 30 Q108 34 104 58 Q103 64 98 66 L94 66 Q102 50 96 30Z', BN[2], .45) + shade('M70 58 Q74 52 78 60 L74 66 Q70 64 70 58Z', BN[2], .4)
    + line('M92 30 L89 37 L93 41', BN[2], 1.2)
    + glow(78, 49, 11, id + 'eg') + glow(95, 49, 11, id + 'eg')
    + P('M71 46 Q77 41 84 47 Q82 55 76 55 Q70 53 71 46Z', '#100e24', 1.4) + P('M89 47 Q96 41 102 46 Q102 53 96 55 Q90 55 89 47Z', '#100e24', 1.4)
    + eyeFlame(77.4, 50, an, 0) + eyeFlame(95, 50, an, -.4)
    + P('M84 56 L86.6 61 L89.2 56Z', '#100e24', 1)
    + P('M74 66 L98 66 Q97 74 86 75 Q75 74 74 66Z', `url(#${id}b)`, 1.8) + `<path d="M76 66.4 L96 66.4 M79 64.6 v4.4 M83 64.6 v4.8 M87 64.6 v4.8 M91 64.6 v4.8 M95 64.6 v4" stroke="${OL}" stroke-width="1.1"/>`
    + hl('M72 42 Q74 32 82 29', .4, 1.2);
  /* Krone: Gold mit Eiszacken und Saphir */
  const crown = P('M67 38 L65 20 L73 29 L77 10 L83 26 L87 2 L91 26 L97 10 L101 29 L109 20 L107 38 Q87 33 67 38Z', `url(#${id}gd)`, 2)
    + [[77, 10, 10], [87, 2, 13], [97, 10, 10]].map(([x, y, h]) => P(`M${x - 3.4} ${y + 8} L${x} ${y - h + 4} L${x + 3.4} ${y + 8}Z`, `url(#${id}icv)`, 1.2) + hl(`M${x - 1} ${y + 5} L${x} ${y - h + 7}`, .55, .8)).join('')
    + line('M68 34 Q87 29 106 34', GD[2], 1.2, .8) + P('M83 31 L87 26 L91 31 L87 36Z', '#3a9aff', 1.2) + C(86, 30, .9, '#fff', 0) + C(73, 33, 1.6, '#c8203a', .8) + C(101, 33, 1.6, '#c8203a', .8);
  /* Stab: knorriges Holz, Goldbänder, Klauenfassung, Eiskristall */
  const staff = limb('M34 206 Q37 140 40 56', 4, `url(#${id}wd)`) + [70, 120, 170].map(y => P(`M${33 + (206 - y) * .04} ${y - 2} l${8} 0 l0 4 l-8 0Z`, `url(#${id}gd)`, 1)).join('')
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.6;1;.6', 2.4)}/>` : ''}${glow(41, 38, 24, id + 'og')}</g>`
    + P('M41 16 Q53 30 47 46 Q41 54 35 46 Q29 30 41 16Z', `url(#${id}cr)`, 1.8) + line('M41 18 L41 50 M35 34 L47 34', '#fff', .8, .5)
    + limb('M34 58 Q28 44 34 36', 2.2, `url(#${id}gd)`) + limb('M48 58 Q54 44 48 36', 2.2, `url(#${id}gd)`) + P('M31 56 L51 56 L49 62 L33 62Z', `url(#${id}gd)`, 1.4)
    + hl('M37 28 Q38 22 41 20', .7, 1);
  const motes = [[30, 40, 1.4, 2.6, 0], [52, 30, 1.1, 3, -1.2], [44, 54, 1.2, 2.2, -.6], [26, 60, 1, 3.4, -2]].map(([x, y, r, du, b]) => mote(x, y, r, du, b, an)).join('');
  /* Knochenhand am Stab */
  const fing = 'M36 114 L44 112 M36 120 L44 118 M38 126 L45 122';
  const hand = limb('M62 92 Q48 108 44 118', 6.4, `url(#${id}rd)`) + P('M40 108 L50 110 L48 120 L40 118Z', '#2a2050', 1.4)
    + `<path d="${fing}" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="${fing}" stroke="${BN[1]}" stroke-width="2.4" stroke-linecap="round"/>`;
  const backHand = limb('M110 92 Q122 110 116 128', 6.4, `url(#${id}rd)`) + `<path d="M112 128 L110 136 M116 130 L116 138 M120 128 L122 135" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M112 128 L110 136 M116 130 L116 138 M120 128 L122 135" stroke="${BN[1]}" stroke-width="2.2" stroke-linecap="round"/>`
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.3;.8;.3', 2.8)}/>` : ''}<path d="M116 142 q-4 6 0 12 q4 6 0 12" stroke="${IC[1]}" stroke-width="1.6" fill="none" opacity=".7"/></g>`;
  const fig = cape + robe + soul + pv('back', 110, 92, backHand) + mantle + pv('head', 86, 70, skull + crown) + pv('arm', 62, 92, staff + hand) + motes;
  if(hol) return svg(170, 218, d + shadow(86, 210, 46, 5).replace('opacity=".4"', 'opacity=".2"') + `<g opacity=".42">${fig}</g>`
    + `<path d="M44 206 Q60 180 86 196 Q112 180 132 206" stroke="${IC[1]}" stroke-width="1.6" fill="none" opacity=".6" stroke-dasharray="4 5"/>` + glow(78, 49, 11, id + 'eg') + glow(95, 49, 11, id + 'eg') + anc('soul', 100, 104));
  return svg(170, 218, d + shadow(86, 210, 54, 6) + fig + anc('soul', 100, 104));
};
EBA_KEYS.lichking = 'lich';
EBA_STATES.lichking = [['Undying', {}], ['Hollow', {hollow:1}], ['Phylactery gebrochen', {free:1}]];

/* ---------------- Phylactery: Steinsockel mit Runen, Goldkäfig um das Seelengefäß, wirbelnde Seelenflamme ---------------- */
EBA_ART.phylactery = (st = {}) => { const id = uid('ph', st), k = st.crack || 0, an = st.anim !== 0;
  const d = defs(lg(id + 's', '#a4a4b8', '#5a5a70', false, '#2a2a3a') + lg(id + 'st', '#7a7a90', '#3a3a4c') + rg(id + 'gl', '#e8fff0', '#3ac86a', .4, .35, .8) + glowG(id + 'sg', SG, .8)
    + lg(id + 'gd', GD[0], GD[1], false, GD[2]));
  const fl = k === 2 ? .45 : .95;
  const flame = `<g transform="translate(45 72)"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;.9 1.12;1.05 .94;1 1', 1.4)}/>` : ''}`
    + `<path d="M0 10 Q-13 0 -4 -14 Q-1 -7 1 -11 Q-2 -21 6 -28 Q6 -16 11 -9 Q14 4 0 10Z" fill="#b8ffc8" stroke="#2a9a4a" stroke-width="1" opacity="${fl}"/><path d="M0 7 Q-7 0 -1 -9 Q1 -4 3 -7 Q7 1 0 7Z" fill="#fff" opacity="${fl}"/></g></g>`;
  const swirl = an && k < 2 ? `<g transform="translate(45 64)"><g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="6s" repeatCount="indefinite"/>${C(12, 0, 1.6, '#c8ffd8', 0, ' opacity=".8"')}${C(-10, 6, 1.2, '#c8ffd8', 0, ' opacity=".7"')}${C(2, -13, 1.1, '#c8ffd8', 0, ' opacity=".7"')}</g></g>` : '';
  const pedestal = P('M16 124 L20 100 L70 100 L74 124Z', `url(#${id}s)`, 2.2) + P('M12 100 L78 100 L74 90 L16 90Z', `url(#${id}st)`, 2) + P('M10 124 L80 124 L80 128 L10 128Z', '#2a2a3a', 1.6)
    + shade('M58 100 L70 100 L74 124 L62 124Z', '#14141e', .4) + line('M16 94 L74 94', '#c8c8d8', 1, .5)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.5;1;.5', 2.6)}/>` : ''}${[[30, 112], [45, 110], [60, 112]].map(([x, y]) => `<path d="M${x - 3} ${y - 4} L${x} ${y + 4} L${x + 3} ${y - 4} M${x - 3} ${y} L${x + 3} ${y}" stroke="${SG}" stroke-width="1.3" fill="none"/>`).join('')}</g>`
    + (k > 1 ? line('M24 102 L28 112 L24 120', '#14141e', 1.4) : '');
  const vessel = P('M34 88 Q24 74 27 58 Q30 42 39 38 L39 30 L51 30 L51 38 Q60 42 63 58 Q66 74 56 88Z', `url(#${id}gl)`, 2.2);
  /* Goldkäfig: zwei Bögen + Querband */
  const cage = line('M34 86 Q24 62 40 38 M56 86 Q66 62 50 38', OL, 3.6) + line('M34 86 Q24 62 40 38 M56 86 Q66 62 50 38', GD[1], 1.8)
    + P('M26 74 Q45 80 64 74 L63 78 Q45 84 27 78Z', `url(#${id}gd)`, 1.3) + C(45, 80, 2.4, '#c8203a', 1) + C(44.4, 79.4, .7, '#fff', 0);
  const cap = P('M36 30 L54 30 L56 23 L34 23Z', `url(#${id}gd)`, 1.6) + P('M38 23 Q45 10 52 23Z', `url(#${id}gd)`, 1.4) + C(45, 14, 2.6, SG, 1);
  const cracks = (k ? `<path d="M39 46 L45 56 L41 63 L47 72" stroke="${OL}" stroke-width="1.8" fill="none"/>` : '')
    + (k > 1 ? `<path d="M58 52 L52 60 L57 70 M32 70 L38 76" stroke="${OL}" stroke-width="1.8" fill="none"/>` + [[22, 70], [68, 62], [16, 50]].map(([x, y]) => C(x, y, 2, SG, 0, ' opacity=".7"')).join('') + P('M60 86 l4 4 l-5 1Z', '#c8ffd8', .9) : '');
  return svg(90, 130, d + shadow(45, 125, 34, 4) + pedestal + `<g>${an ? `<animate attributeName="opacity" ${spl('.75;1;.75', 2)}/>` : ''}${glow(45, 62, 36 - k * 8, id + 'sg')}</g>`
    + vessel + flame + swirl + cage + cap + cracks + hl('M33 58 Q33 46 38 42', .4, 1.2) + anc('soul', 45, 62));
};
EBA_STATES.phylactery = [['intakt', {}], ['angeschlagen', {crack:1}], ['fast zerbrochen', {crack:2}]];
try { SVG.lich = EBA_ART.lichking(); SVG.b_phylactery = EBA_ART.phylactery(); } catch(x){}
})();
/* ===== 19.12. Nachtschicht Grafik: Necromancer neu (ersetzt den Eintrag in ev2/c30/eart/elite/night.js) =====
   Gleiche Schnittstelle: EBA_ART.necromancer(st) 170x216, Boden y=208; st.bones 0–3 (Zahl der Bones: Knochensplitter + Leuchten an der Hand).
   Teile wie vorher: pv('back',112,88) Stab + hinterer Arm, pv('head',86,80) Kapuze, pv('arm',62,88) vordere Hand; Anker 'bone' 42,118 und 129,116.
   Neu: Rippen-Brustpanzer mit Schädelspange, Knochen-Schulterstück mit Schädel, zerfetzte Robe mit Runensaum, Gürtel mit Kettenbuch und Schädeln,
   Stab mit Widderschädel und Seelenflamme. Leerlauf (SMIL, aus bei anim:0): Flamme flackert, Handzauber pulsiert, Splitter schweben, Bodennebel wabert. */
(() => {
const {pv, anc, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const RB = ['#4a4256', '#26202e', '#0e0b12'], HD = ['#3a3246', '#1a1520', '#060408'], BN = ['#fbf5e0', '#d2c6a2', '#8a7c58'], GR = '#7cff4a', GRD = '#2a8a2a', LT = ['#7a4a2a', '#4a2a16', '#24140a'];
const flame = (x, y, s, an, beg) => `<g transform="translate(${x} ${y}) scale(${s})"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;.86 1.16;1.06 .92;1 1', 1.2, beg)}/>` : ''}`
  + `<path d="M0 6 Q-9 0 -4 -10 Q-1 -5 0 -8 Q-2 -16 4 -22 Q4 -12 8 -6 Q10 3 0 6Z" fill="#b8ff8a" stroke="#1a6a1a" stroke-width="1"/><path d="M0 4 Q-5 0 -1 -7 Q1 -3 3 -5 Q6 1 0 4Z" fill="#f4ffe0"/></g></g>`;
const bone = (x, y, a, id, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M-6 -1.6 L6 -1.6 L6 1.6 L-6 1.6Z', `url(#${id}b)`, 1.1)}${C(-6, -1.6, 1.8, BN[1], 1)}${C(-6, 1.6, 1.8, BN[1], 1)}${C(6, -1.6, 1.8, BN[1], 1)}${C(6, 1.6, 1.8, BN[1], 1)}</g>`;

EBA_ART.necromancer = (st = {}) => { const id = uid('nc', st), nb = st.bones == null ? 2 : st.bones, an = st.anim !== 0;
  const d = defs(lg(id + 'r', RB[0], RB[1], false, RB[2]) + lg(id + 'rd', HD[0], HD[1], false, HD[2]) + lg(id + 'b', BN[0], BN[1], false, BN[2]) + lg(id + 'bv', BN[0], BN[2])
    + lg(id + 'lt', LT[0], LT[1], false, LT[2]) + lg(id + 'g', '#a8ff7a', '#2a9a2a') + glowG(id + 'gg', GR, .75) + glowG(id + 'mist', '#5aff6a', .45) + lg(id + 'ir', '#8a8a96', '#3a3a44'));
  /* Bodennebel */
  const mist = `<g>${an ? `<animate attributeName="opacity" ${spl('.5;.9;.5', 3.2)}/>` : ''}${E(86, 204, 62, 9, `url(#${id}mist)`, 0)}</g>`;
  /* Stab mit Widderschädel + Seelenflamme (hinten) */
  const staff = limb('M134 206 L128 56', 4.6, `url(#${id}bv)`) + [84, 112, 140, 168].map(y => E(129 + (206 - y) * .04, y, 4.6, 2.4, BN[1], 1.2)).join('')
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.6;1;.6', 1.8)}/>` : ''}${glow(128, 34, 24, id + 'gg')}</g>`
    + flame(128, 30, 1, an, 0)
    + P('M117 50 Q116 38 128 36 Q140 38 139 50 Q137 58 128 60 Q119 58 117 50Z', `url(#${id}b)`, 1.8)
    + limb('M121 40 Q115 30 121 22', 2.6, `url(#${id}bv)`) + limb('M135 40 Q141 30 135 22', 2.6, `url(#${id}bv)`) + C(121, 22, 1.8, BN[0], 1) + C(135, 22, 1.8, BN[0], 1)
    + P('M121 56 L135 56 Q134 63 128 64 Q122 63 121 56Z', `url(#${id}b)`, 1.4) + line('M123 58 L133 58', OL, .8)
    + E(123.4, 48, 2.6, 2.4, '#0a140a', 1) + E(132.6, 48, 2.6, 2.4, '#0a140a', 1) + C(123, 48, 1.1, GR, 0) + C(132.2, 48, 1.1, GR, 0) + line('M124 56 L132 56', OL, 1);
  const backArm = limb('M112 88 Q126 98 128 114', 7.4, `url(#${id}rd)`) + `<path d="M124 112 L122 120 M128 114 L128 122 M132 112 L134 119" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M124 112 L122 120 M128 114 L128 122 M132 112 L134 119" stroke="${BN[1]}" stroke-width="2.2" stroke-linecap="round"/>`;
  /* Robe: zerfetzter Saum mit Runen */
  const hem = 'L124 200 L116 207 L106 199 L96 207 L86 200 L76 207 L66 199 L56 206 L44 200';
  const robe = P(`M56 72 Q86 60 116 72 Q126 130 132 206 ${hem} Q46 130 56 72Z`, `url(#${id}r)`, 2.4)
    + shade('M106 74 Q126 130 132 206 L124 200 Q116 130 106 74Z', '#000', .35) + shade('M56 80 Q50 130 44 200 L52 202 Q54 130 62 84Z', '#000', .22)
    + P('M78 128 L86 206 L94 128Z', `url(#${id}rd)`, 0) + line('M78 130 L85 204 M94 130 L87 204', GRD, 1.4, .9) + line('M58 90 L52 186 M114 90 L120 186', GRD, 1.6, .7)
    + line('M62 150 Q60 176 58 196 M110 150 Q114 176 116 196', RB[2], 1.6, .7) + hl('M60 96 Q54 140 50 186', .14)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.55;1;.55', 2.6, -.8)}/>` : ''}${[52, 64, 78, 94, 108, 120].map((x, i) => `<path d="M${x} ${192 + (i % 2) * 2} l2 -5 l2 5 m-4 -2 l4 0" stroke="${GR}" stroke-width="1.1" fill="none"/>`).join('')}</g>`
    + line('M48 186 Q86 196 126 186', GRD, 1.6, .9);
  /* Rippen-Brustpanzer mit Schädelspange */
  const ribs = P('M68 82 Q86 76 104 82 L102 120 Q86 126 70 120Z', '#100c14', 1.8)
    + line('M86 84 L86 120', BN[1], 2.4)
    + [88, 96, 104, 112].map((y, i) => line(`M85 ${y} Q${76 - i} ${y + 1} 73 ${y + 6} M87 ${y} Q${96 + i} ${y + 1} 99 ${y + 6}`, BN[1], 2.2)).join('')
    + hl('M76 90 Q74 98 75 106', .35, 1);
  /* Gürtel, Kettenbuch, Schädelchen */
  const belt = P('M60 120 Q86 128 112 120 L112 128 Q86 136 60 128Z', `url(#${id}lt)`, 1.6) + line('M60 124 Q86 132 112 124', '#9a6a3a', .9, .7)
    + P('M80 122 Q86 118 92 122 Q93 130 86 132 Q79 130 80 122Z', `url(#${id}b)`, 1.4) + C(83.6, 125, 1.3, '#0a140a', 0) + C(88.4, 125, 1.3, '#0a140a', 0) + C(83.6, 125, .6, GR, 0) + C(88.4, 125, .6, GR, 0)
    + line('M102 128 Q104 136 100 140', '#8a8a96', 1.6) + P('M92 140 L108 138 L110 156 L94 158Z', `url(#${id}lt)`, 1.6) + P('M95 141 L106 140 L107 154 L96 156Z', '#2a160a', 0, ' opacity=".5"')
    + `<path d="M98 146 l3 -2 l3 2 l-3 2Z" fill="${GR}" opacity=".85"/>` + line('M108 139 L110 157', '#e8dcb8', 1.6)
    + [[66, 134], [74, 137]].map(([x, y]) => line(`M${x} ${y - 6} L${x} ${y - 2}`, '#4a2a16', 1) + P(`M${x - 3.4} ${y + 1} Q${x - 3.4} ${y - 3} ${x} ${y - 3} Q${x + 3.4} ${y - 3} ${x + 3.4} ${y + 1} Q${x + 2} ${y + 4} ${x} ${y + 4} Q${x - 2} ${y + 4} ${x - 3.4} ${y + 1}Z`, `url(#${id}b)`, 1) + C(x - 1.2, y, .8, OL, 0) + C(x + 1.2, y, .8, OL, 0)).join('');
  /* Schulterstück mit Schädel (vordere Schulter) + Knochenkette */
  const shoulder = P('M48 86 Q46 70 62 66 Q76 66 78 80 Q66 86 48 86Z', `url(#${id}rd)`, 2) + P('M52 78 Q50 66 62 64 Q74 66 72 78 Q70 84 62 84 Q54 84 52 78Z', `url(#${id}b)`, 1.6)
    + E(58, 74, 2.6, 2.4, '#0a140a', 1) + E(66, 74, 2.6, 2.4, '#0a140a', 1) + C(57.6, 74, 1, GR, 0) + C(65.6, 74, 1, GR, 0) + line('M58 81 L66 81 M60 79.6 v2.8 M62 79.6 v2.8 M64 79.6 v2.8', OL, .8)
    + hl('M56 68 Q60 65 64 65', .5, 1) + [[86, 70], [94, 70], [102, 71], [109, 74]].map(([x, y]) => C(x, y, 2.4, BN[1], 1)).join('');
  /* Kapuze mit Schädelgesicht, Augenflammen */
  const hood = P('M54 72 Q50 26 86 16 Q122 26 118 72 Q106 86 86 86 Q66 86 54 72Z', `url(#${id}rd)`, 2.4)
    + shade('M100 22 Q122 30 118 72 Q112 80 104 82 Q114 50 100 22Z', HD[2], .5) + hl('M62 40 Q68 26 82 21', .2, 1.2)
    + P('M64 68 Q62 38 86 32 Q110 38 108 68 Q98 78 86 78 Q74 78 64 68Z', '#050307', 1.6)
    + P('M72 52 Q72 38 86 36 Q100 38 100 52 Q99 58 95 60 L77 60 Q73 58 72 52Z', `url(#${id}b)`, 1.8) + shade('M93 38 Q101 42 100 52 Q99 58 95 60 L92 60 Q98 48 93 38Z', BN[2], .4)
    + glow(80, 50, 9, id + 'gg') + glow(93, 50, 9, id + 'gg') + E(80, 50, 3.8, 3.2, '#0a0a0a', 1) + E(93, 50, 3.8, 3.2, '#0a0a0a', 1)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.7;1;.7', 1.6)}/>` : ''}${C(79.4, 50, 1.8, GR, 0)}${C(92.4, 50, 1.8, GR, 0)}</g>`
    + P('M84.6 54 L86.6 57.6 L88.6 54Z', '#0a0a0a', .8)
    + P('M77 60 L95 60 Q94 67 86 68 Q78 67 77 60Z', `url(#${id}b)`, 1.6) + `<path d="M79 60.6 L93 60.6 M81.6 59 v4 M84.4 59 v4.4 M87.2 59 v4.4 M90 59 v4" stroke="${OL}" stroke-width="1"/>`
    + line('M60 66 L56 74 M112 66 L116 74', HD[2], 1.4, .8);
  /* vordere Knochenhand mit pulsierendem Zauber (Fäden zu den Bones: linkart.js) */
  const cast = nb ? `<g>${an ? `<animate attributeName="opacity" ${spl('.55;1;.55', 1.5)}/>` : ''}${glow(42, 118, 16, id + 'gg')}</g>`
    + (an ? `<g transform="translate(42 118)"><g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="3.2s" repeatCount="indefinite"/>${C(9, 0, 1.4, GR, 0)}${C(-6, 7, 1.1, '#d8ffc0', 0)}${C(-4, -8, 1.2, GR, 0)}</g></g>` : '') : '';
  const fing = 'M38 114 L46 112 M38 120 L46 118 M40 125 L47 121';
  const frontArm = limb('M62 88 Q46 102 44 116', 7.4, `url(#${id}rd)`) + `<path d="${fing}" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="${fing}" stroke="${BN[1]}" stroke-width="2.4" stroke-linecap="round"/>` + cast;
  /* schwebende Knochensplitter (mehr Bones = mehr Splitter) */
  const SH = [[40, 80, 30], [138, 96, -20], [30, 150, 60], [146, 150, 10], [58, 30, -40]].slice(0, 2 + Math.min(nb, 3));
  const shards = SH.map(([x, y, a], i) => `<g>${an ? `<animateTransform attributeName="transform" type="translate" ${spl(`0 0;0 ${i % 2 ? 3 : -3};0 0`, 2.4 + i * .3, -i * .5)}/>` : ''}${bone(x, y, a, id)}</g>`).join('');
  return svg(170, 216, d + shadow(86, 208, 52, 6) + mist + pv('back', 112, 88, staff) + robe + ribs + belt + pv('back', 112, 88, backArm) + pv('head', 86, 80, hood) + shoulder + pv('arm', 62, 88, frontArm) + shards
    + anc('bone', 42, 118) + anc('bone', 129, 116));
};
EBA_KEYS.necromancer = 'necromancer';
EBA_STATES.necromancer = [['Bone Ward (2 Bones)', {bones:2}], ['3 Bones', {bones:3}], ['keine Bones', {bones:0}]];
try { SVG.necromancer = EBA_ART.necromancer(); } catch(x){}
})();
/* ===== 19.12. Nachtschicht Grafik: Bramble Golem neu (ersetzt den Eintrag in ev2/c30/eart/elite/forest.js) =====
   Gleiche Schnittstelle: EBA_ART.bramblegolem(st) 184x222, Boden y=214; st.grip (Bramble Grip: Ranken-Kokon), st.broken (Griff gebrochen, Ranke zerfetzt).
   Teile wie vorher: pv('back',140,100) hinterer Wurzelarm, pv('arm',58,106) Greif-Ranke.
   Neu: Baumstumpf-Kern mit Rindenmaserung und Astloch, umwickelt von Dornenranken mit Glanz, Moosmähne mit Blättern, Pilzen und Beeren,
   geschnitztes Gesicht mit tiefen Augenhöhlen, Wurzelfüße mit Zehen, Keulenfaust mit Dornen.
   Leerlauf (SMIL, aus bei anim:0): Augen glimmen, Blätter rascheln, Körper atmet, ein Blatt fällt. */
(() => {
const {pv, OL, n, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, leaf, spike, svg, uid} = EBA;
const spl = (vals, dur, beg = 0) => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"`;
const BK = ['#a07a46', '#6a4a22', '#2e1c0a'], VN = ['#8ad05a', '#3e8a34', '#1a4418'], MS = ['#7ac85a', '#3a8a2e', '#1a4a16'], TH = '#f0d08a';

EBA_ART.bramblegolem = (st = {}) => { const id = uid('bg', st), grip = st.grip && !st.broken, br = st.broken, an = st.anim !== 0;
  const d = defs(lg(id + 'b', BK[0], BK[1], false, BK[2]) + lg(id + 'bv', BK[0], BK[2]) + rg(id + 'g', MS[0], MS[2], .4, .3, .85) + lg(id + 'v', VN[0], VN[1], false, VN[2])
    + glowG(id + 'eg', '#b4ff5a', .85) + lg(id + 'ck', '#b4d47a', '#5a7a2a', false, '#2a4a14') + lg(id + 'mu', '#ff8a6a', '#b8302a'));
  const thorns = (pts, l = 10, w = 5) => pts.map(([x, y, a]) => spike(x, y, a, l, w, TH)).join('');
  /* Ranke mit Glanzlinie */
  const vine = (dd, w) => limb(dd, w, `url(#${id}v)`) + `<path d="${dd}" stroke="#d8ffb0" stroke-width="${n(w * .22)}" fill="none" opacity=".45" stroke-linecap="round" transform="translate(-.6 -.8)"/>`;
  /* Wurzelfüße */
  const foot = (x, s) => P(`M${x - 12} 176 L${x - 14} 206 Q${x - 22 * s} 212 ${x - 26 * s} 214 L${x + 16 * s} 214 Q${x + 18} 206 ${x + 12} 178Z`, `url(#${id}b)`, 2.2)
    + line(`M${x - 6} 182 Q${x - 8} 196 ${x - 6} 208 M${x + 4} 182 Q${x + 6} 196 ${x + 4} 208`, BK[2], 1.2, .7)
    + limb(`M${x - 6} 210 Q${x - 18 * s} 212 ${x - 30 * s} 206`, 3, `url(#${id}bv)`) + limb(`M${x + 6} 210 Q${x + 16 * s} 214 ${x + 26 * s} 210`, 2.6, `url(#${id}bv)`);
  const legs = foot(70, 1) + foot(118, -1);
  /* hinterer Wurzelarm mit Dornenfaust */
  const backArm = limb('M140 100 Q166 124 158 162', 13, `url(#${id}b)`) + line('M146 104 Q164 126 158 156', BK[2], 1.3, .7)
    + vine('M146 108 Q162 118 156 132 Q150 146 162 152', 3.4)
    + P('M146 160 Q148 176 158 180 Q172 178 172 164 Q170 152 158 150 Q148 150 146 160Z', `url(#${id}b)`, 2) + line('M152 166 Q160 170 168 164', BK[2], 1.2, .8)
    + thorns([[154, 120, -10], [164, 146, 0], [170, 160, -20], [160, 180, 70]]);
  /* Körper: Stumpf-Kern, Maserung, Astloch */
  const bodyD = 'M50 92 Q48 60 84 50 Q126 46 146 76 Q160 110 148 150 Q136 186 96 188 Q58 186 48 150 Q40 120 50 92Z';
  const body = `<g transform="translate(96 188)"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;1.012 .99;1 1', 3.4)}/>` : ''}<g transform="translate(-96 -188)">`
    + P(bodyD, `url(#${id}b)`, 2.6) + shade('M130 70 Q160 110 148 150 Q136 186 100 188 Q140 150 130 70Z', BK[2], .5) + shade('M52 100 Q46 130 54 160 Q60 130 62 100Z', BK[2], .25)
    + line('M66 108 Q62 130 68 152 Q70 166 66 178 M80 104 Q76 130 82 156 M118 106 Q124 130 118 160 M132 112 Q138 136 132 162', BK[2], 1.4, .55)
    + P('M120 150 Q128 144 134 152 Q132 162 124 162 Q118 158 120 150Z', BK[2], 1.6) + E(126, 154, 3, 4, '#140a02', 0)
    /* Ranken um den Körper */
    + vine('M46 140 Q76 150 110 146 Q134 142 152 126', 5.4) + vine('M56 168 Q86 162 114 176 Q130 182 140 170', 4.4) + vine('M140 92 Q132 110 142 126', 3)
    + thorns([[52, 110, 190], [50, 128, 180], [146, 96, -20], [150, 112, 0], [72, 182, 110], [120, 186, 70], [64, 146, -100], [96, 148, -80], [126, 140, -60], [100, 170, -70], [76, 166, -110]], 9, 4.4)
    + hl('M58 100 Q54 120 58 140', .2)
    + `</g></g></g>`;
  /* Moosmähne mit Blättern, Pilzen, Beeren; Blätter rascheln */
  const moss = P('M50 98 Q50 62 90 54 Q130 52 146 84 Q138 78 130 86 Q124 74 112 82 Q104 70 92 80 Q80 70 72 84 Q62 76 56 92Z', `url(#${id}g)`, 2.2)
    + [[60, 90], [74, 84], [88, 80], [104, 80], [118, 84], [132, 88]].map(([x, y], i) => `<path d="M${x} ${y} q-1 ${3 + i % 3} 1 ${5 + i % 2 * 2}" stroke="${MS[1]}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')
    + hl('M64 70 Q80 58 100 58', .3, 1.4);
  const leaves = `<g>${an ? `<animateTransform attributeName="transform" type="rotate" ${spl('0 96 60;1.6 96 60;0 96 60;-1.2 96 60;0 96 60', 3)}/>` : ''}`
    + leaf(62, 64, -140, 2.4, `url(#${id}v)`) + leaf(76, 52, -110, 2.2, `url(#${id}v)`) + leaf(118, 52, -60, 2.4, `url(#${id}v)`) + leaf(136, 66, -30, 2.2, `url(#${id}v)`)
    /* Pilze */
    + P('M106 54 Q106 44 114 44 Q122 44 122 54Z', `url(#${id}mu)`, 1.4) + P('M112 54 L116 54 L116 60 L112 60Z', '#f4ecd8', 1.1) + C(111, 49, 1.2, '#fff', 0) + C(117, 48, 1, '#fff', 0)
    + P('M124 60 Q124 54 129 54 Q134 54 134 60Z', `url(#${id}mu)`, 1.2) + P('M128 60 L130.4 60 L130.4 64 L128 64Z', '#f4ecd8', 1)
    /* Beeren */
    + [[70, 60], [74, 64], [66, 66]].map(([x, y]) => C(x, y, 2.6, '#5a1a4a', 1) + C(x - .8, y - .8, .8, '#e8a0d8', 0)).join('') + '</g>';
  /* Gesicht: Brauenwulst, tiefe Höhlen, glimmende Augen, Holzzähne */
  const face = P('M66 98 Q96 88 126 98 L122 106 Q96 98 70 106Z', BK[2], 1.6)
    + E(82, 112, 9, 7.4, '#140a02', 1.6) + E(110, 112, 9, 7.4, '#140a02', 1.6)
    + `<g>${an ? `<animate attributeName="opacity" ${spl('.6;1;.6', 2.2)}/>` : ''}${glow(82, 112, 14, id + 'eg')}${glow(110, 112, 14, id + 'eg')}</g>`
    + E(81, 112, 4.6, 3.6, '#c8ff6a', 1) + E(109, 112, 4.6, 3.6, '#c8ff6a', 1) + E(79.6, 111, 1.6, 1.2, '#fff', 0) + E(107.6, 111, 1.6, 1.2, '#fff', 0)
    + `<path d="M70 102 L92 108 M122 102 L100 108" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
    + P('M80 130 Q96 122 112 130 Q106 140 96 138 Q86 140 80 130Z', '#140a02', 1.8)
    + P('M84 130 L87 135 L90 129 L93 135 L96 128 L99 135 L102 129 L105 135 L108 130', '#d8c49a', 1);
  /* Greif-Ranke vorn */
  let arm;
  if(br) arm = vine('M58 106 Q36 110 28 126', 10) + P('M22 122 L28 134 L32 124 L36 134 L38 122Z', '#c8e07a', 1.4)
    + [[14, 132], [10, 146], [24, 148], [6, 120]].map(([x, y], i) => P(`M${x} ${y} l6 -3 l2 6 l-5 2Z`, i % 2 ? BK[0] : VN[0], 1.1)).join('')
    + leaf(16, 160, 40, 1.6, `url(#${id}v)`) + leaf(30, 176, 120, 1.4, `url(#${id}v)`) + limb('M12 200 Q22 190 30 200', 4, `url(#${id}bv)`);
  else if(grip) arm = vine('M58 106 Q22 104 14 134 Q10 160 26 170', 10)
    + P('M4 150 Q2 122 20 116 Q42 120 42 150 Q40 186 22 192 Q4 186 4 150Z', `url(#${id}ck)`, 2.4)
    + vine('M6 132 Q24 140 40 130', 2.4) + vine('M4 150 Q24 160 42 148', 2.4) + vine('M6 168 Q24 176 40 166', 2.4) + vine('M10 184 Q24 188 34 182', 2)
    + thorns([[4, 140, 180], [42, 160, 0], [10, 176, 200], [40, 136, -20]]) + hl('M10 128 Q8 144 10 160', .3, 1.4)
    + E(22, 124, 7, 5, '#5a4a30', 1.4, ' opacity=".7"');
  else arm = vine('M58 106 Q22 104 14 136 Q10 160 24 176', 10) + vine('M24 176 L14 190', 4) + vine('M24 176 L28 194', 4) + vine('M24 176 L36 186', 4)
    + thorns([[30, 108, -90], [14, 130, 180], [16, 158, 190], [40, 104, -80]]) + leaf(20, 120, 200, 1.6, `url(#${id}v)`);
  /* fallendes Blatt */
  const fall = an ? `<g opacity="0">${leaf(0, 0, 30, 1.4, `url(#${id}v)`)}<animateTransform attributeName="transform" type="translate" values="150 70;158 120;146 170;154 206" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="5s" repeatCount="indefinite"/></g>` : '';
  return svg(184, 222, d + shadow(96, 214, 74, 7) + pv('back', 140, 100, backArm) + legs + body + moss + leaves + face + pv('arm', 58, 106, arm) + fall);
};
EBA_KEYS.bramblegolem = 'bramble';
EBA_STATES.bramblegolem = [['Normal', {}], ['Bramble Grip', {grip:1}], ['Grip broken', {broken:1}]];
try { SVG.bramble = EBA_ART.bramblegolem(); } catch(x){}
})();
