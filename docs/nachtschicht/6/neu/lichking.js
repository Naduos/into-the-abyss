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
  /* Seelenstein an der Brust + Faden zum Phylactery (Linie selbst: links.js) */
  const soul = free
    ? P('M96 100 L100 96 L104 100 L100 108Z', '#2a3a2e', 1.4) + line('M98 99 L101 102 L99 105', '#0a140c', .9) + [[118, 98], [126, 106], [134, 96]].map(([x, y]) => C(x, y, 1.5, SG, 0, ' opacity=".45"')).join('')
      + `<path d="M104 104 Q114 110 122 104" stroke="${SG}" stroke-width="1.4" fill="none" opacity=".45" stroke-dasharray="3 4"/>`
    : `<g>${an ? `<animate attributeName="opacity" ${spl('.7;1;.7', 2.2)}/>` : ''}${glow(100, 104, 13, id + 'sg')}</g>` + P('M95 103 L100 96 L105 103 L100 111Z', '#9affb0', 1.4) + P('M100 96 L105 103 L100 104Z', '#e8ffe8', 0, ' opacity=".7"');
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
