/* === ENTWURF Elites „The Scorching Sands“: Colossal Sandworm, Scarab Queen (+ Scarab Egg), Cactus Warlord, Mirage Djinn ===
   Sandworm: st.burrow = eingegraben (nur Sandhügel, Rücken-Zacken), st.choke = würgt (Schild steckt im Maul).
   Scarab Queen: Hinterleib als Eiersack mit goldenen Eiern; Scarab Egg (eigene Einheit): st.crack 0–2.
   Cactus Warlord: st.th = Thorns 2–8 (Stacheln in 3 Stufen dichter und röter).
   Mirage Djinn: echt mit Schatten; st.mirage = Trugbild (flimmert, kein Schatten). */
(() => {
const {OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

/* ---------------- Colossal Sandworm ---------------- */
EBA_ART.colossalworm = (st = {}) => { const id = uid('cw', st), bur = st.burrow, ch = st.choke;
  const O = '#c8904a', OD = '#7a4a1e', OL2 = '#e8b878', RU = '#a8442a', SA = '#e0c07a';
  const d = defs(lg(id + 'w', OL2, O, false, OD) + lg(id + 'wd', '#b07a3a', '#5a3214') + rg(id + 'm', '#5a0a10', '#1a0204', .5, .5, .7) + lg(id + 'sa', '#f0d898', '#b8904a') + lg(id + 'sh', '#9a9aa6', '#4a4a58', false) + lg(id + 'wood', '#9a6a3a', '#4a2a12'));
  const mound = (w, h) => P(`M${90 - w} 214 Q${90 - w * .6} ${214 - h} 90 ${214 - h * 1.1} Q${90 + w * .6} ${214 - h} ${90 + w} 214Z`, `url(#${id}sa)`, 2.2) + line(`M${90 - w * .7} 210 Q90 ${214 - h * .6} ${90 + w * .7} 210`, '#b8904a', 1.4, .8);
  if(bur) return svg(186, 226, d + shadow(90, 216, 80, 6) + `<ellipse cx="90" cy="212" rx="84" ry="10" fill="none" stroke="#b8904a" stroke-width="1.6" stroke-dasharray="6 6" opacity=".8"/>` + mound(70, 34)
    + [[60, 184], [80, 178], [100, 178], [120, 184]].map(([x, y]) => P(`M${x - 6} ${y + 6} L${x} ${y - 10} L${x + 6} ${y + 6}Z`, RU, 1.8)).join('') + [[30, 200], [150, 202], [44, 192]].map(([x, y]) => C(x, y, 2.4, SA, 1)).join(''));
  /* Körper: Segmente vom Sand bis zum Kopf (S-Kurve) */
  const pts = [[112, 196, 38], [124, 172, 37], [126, 146, 36], [118, 120, 35], [102, 100, 34], [84, 86, 33]];
  const segs = pts.map(([x, y, r], i) => E(x, y, r, 17, `url(#${id}w)`, 2.6) + shade(`M${x - r} ${y} Q${x} ${y + 22} ${x + r} ${y} Q${x} ${y + 10} ${x - r} ${y}Z`, OD, .45)
    + P(`M${x + r * .2 - 4} ${y - 12} L${x + r * .2} ${y - 22} L${x + r * .2 + 4} ${y - 12}Z`, RU, 1.4) + line(`M${x - r * .7} ${y - 4} Q${x} ${y - 8} ${x + r * .7} ${y - 4}`, OL2, 1.2, .5)).reverse().join('');
  /* Kopf mit rundem Zahnmaul nach links-oben */
  const hx = 50, hy = 62;
  const head = E(hx + 14, hy + 8, 42, 36, `url(#${id}w)`, 2.8) + `<g transform="translate(${hx} ${hy}) rotate(-25) scale(1.35)">` + E(0, 0, 18, 24, RU, 2.4) + E(0, 0, 14, 19, `url(#${id}m)`, 1.8)
    + [...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2; return spike(Math.cos(a) * 14, Math.sin(a) * 19, a * 180 / Math.PI + 180, 7, 3.6, '#f4ecd8'); }).join('')
    + [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 + .2; return spike(Math.cos(a) * 8, Math.sin(a) * 11, a * 180 / Math.PI + 180, 4, 2.4, '#e0d4b8'); }).join('') + `</g>`
    + [[90, 44], [100, 62], [94, 82]].map(([x, y]) => E(x, y, 3.4, 2.6, '#ffd23a', 1.2)).join('') + hl('M70 34 Q84 28 98 36', .25);
  const choke = ch ? `<g transform="translate(${hx - 4} ${hy}) rotate(-25) scale(1.3)">` + P('M-16 -12 L16 -14 L18 16 Q0 24 -18 16Z', `url(#${id}sh)`, 2.4) + P('M-10 -8 L10 -9 L11 12 Q0 16 -11 12Z', `url(#${id}wood)`, 1.4) + C(0, 2, 3, '#c8a040', 1) + `</g>`
    + `<path d="M98 34 q4 -6 8 0 q4 6 8 0 M104 26 q3 -4 6 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>` + [[36, 40], [30, 54]].map(([x, y]) => C(x, y, 2, '#fff', 1)).join('') : '';
  return svg(186, 226, d + shadow(104, 216, 80, 6) + segs + mound(74, 24) + head + choke);
};
EBA_KEYS.colossalworm = 'b_colossalworm';
EBA_STATES.colossalworm = [['Normal', {}], ['Burrow', {burrow:1}], ['Choking', {choke:1}]];

/* ---------------- Scarab Queen ---------------- */
EBA_ART.scarabqueen = (st = {}) => { const id = uid('sq', st), lay = st.lay;
  const PU = '#7a3ab8', PUD = '#341258', PUL = '#b07ae0', TQ = '#3ad0c0';
  const d = defs(lg(id + 'p', PUL, PU, true, PUD) + lg(id + 'pd', '#5a2a8a', '#1e0a34') + lg(id + 'gd', '#ffe58a', '#c8901e') + rg(id + 'egg', '#fff4c0', '#d8a030', .4, .35, .8) + lg(id + 'sac', '#e8c8f0', '#9a6ab0') + glowG(id + 'eg', '#ffd23a', .7) + glowG(id + 'tg', TQ, .7));
  const legC = `url(#${id}pd)`, leg = dd => limb(dd, 5.5, legC);
  const legs = leg('M90 168 Q70 184 60 210') + leg('M110 170 Q114 192 108 212') + leg('M130 166 Q150 184 160 210') + leg('M76 160 Q50 168 40 200');
  /* Eiersack-Hinterleib */
  const sac = (lay ? glow(140, 140, 44, id + 'eg') : '') + P('M112 120 Q150 96 172 124 Q186 150 168 172 Q140 184 116 164Z', `url(#${id}sac)`, 2.4) + line('M128 110 Q140 140 134 172 M150 104 Q160 140 156 176', '#7a4a90', 1.3, .7)
    + [[132, 128, 8], [152, 124, 7.5], [146, 148, 8.5], [164, 146, 7], [130, 152, 7]].map(([x, y, r]) => E(x, y, r, r * 1.2, `url(#${id}egg)`, 1.6) + line(`M${x - r * .5} ${y - r * .2} Q${x} ${y + r * .4} ${x + r * .5} ${y - r * .1}`, lay ? '#ff7a2a' : '#c8801a', 1.1, .9)).join('');
  const shell = P('M64 150 Q62 106 104 98 Q136 100 140 140 Q138 172 104 176 Q70 176 64 150Z', `url(#${id}p)`, 2.6) + `<path d="M104 98 Q104 140 104 176" stroke="${OL}" stroke-width="2"/>`
    + line('M70 146 Q100 156 138 146', '#e8c050', 1.8, .9) + line('M78 120 Q90 112 100 116 M110 116 Q122 112 132 122', TQ, 1.6, .8) + shade('M120 104 Q140 120 140 140 Q138 172 104 176 Q132 150 120 104Z', PUD, .45) + hl('M74 128 Q80 112 94 106', .22);
  const head = P('M30 132 Q30 112 50 108 Q70 110 72 132 Q68 150 50 152 Q32 150 30 132Z', `url(#${id}pd)`, 2.4)
    + P('M34 134 Q18 126 10 108 Q22 118 32 120Z', `url(#${id}gd)`, 1.6) + P('M34 140 Q18 146 8 160 Q22 154 34 148Z', `url(#${id}gd)`, 1.6)
    + glow(42, 128, 9, id + 'tg') + E(42, 128, 5, 4, TQ, 1.4) + C(41, 127, 1.6, '#fff', 0, ' opacity=".7"') + `<path d="M34 120 L50 124" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`
    + limb('M44 110 Q36 92 22 88', 2.2, '#2a1040') + limb('M54 108 Q56 88 46 80', 2.2, '#2a1040') + C(22, 88, 2.6, `url(#${id}gd)`, 1) + C(46, 80, 2.6, `url(#${id}gd)`, 1);
  const crown = `<g transform="translate(52 108)">` + P('M-14 0 L-16 -16 L-8 -8 L0 -20 L8 -8 L16 -16 L14 0Z', `url(#${id}gd)`, 2) + C(0, -6, 2.6, TQ, 1) + `</g>`;
  return svg(186, 222, d + shadow(100, 212, 76, 6) + sac + legs + shell + head + crown);
};
EBA_KEYS.scarabqueen = 'b_scarabqueen';
EBA_STATES.scarabqueen = [['Normal', {}], ['Egg Clutch (legt)', {lay:1}]];

EBA_ART.scarabegg = (st = {}) => { const id = uid('se', st), k = st.crack || 0;
  const d = defs(rg(id + 'egg', '#fff4c0', '#d8a030', .4, .35, .8) + glowG(id + 'eg', '#ffb02a', .5 + k * .15));
  return svg(80, 96, d + shadow(40, 90, 22, 4) + glow(40, 58, 28 + k * 6, id + 'eg') + E(40, 58, 22, 28, `url(#${id}egg)`, 2.4)
    + line('M24 48 Q34 58 30 72 M50 40 Q46 56 56 66', '#e8701a', 1.6, .8) + (k ? `<path d="M30 34 L36 44 L32 50 L40 58" stroke="${OL}" stroke-width="2" fill="none" stroke-linejoin="round"/>` : '')
    + (k > 1 ? `<path d="M52 46 L46 56 L52 62 L46 70 M28 66 L36 70" stroke="${OL}" stroke-width="2" fill="none" stroke-linejoin="round"/>` + E(38, 52, 3, 2, '#3ad0c0', 0, ' opacity=".9"') : '') + hl('M28 44 Q30 36 36 32', .3));
};
EBA_STATES.scarabegg = [['Egg 2', {}], ['Egg 1', {crack:1}], ['schlüpft', {crack:2}]];

/* ---------------- Cactus Warlord ---------------- */
EBA_ART.cactuswarlord = (st = {}) => { const id = uid('cr', st), th = st.th == null ? 2 : st.th, lv = th >= 7 ? 3 : th >= 4 ? 2 : 1;
  const G = '#3a9a3a', GD = '#1a5a22', GL = '#7ad05a', SP = lv === 3 ? '#ffd0a0' : '#f4ecd0';
  const d = defs(lg(id + 'c', GL, G, false, GD) + lg(id + 'bl', '#ffffff', '#a8b0bc', false) + lg(id + 'gd', '#ffe08a', '#b07a1a') + rg(id + 'fl', '#ff8a9a', '#c8203a', .4, .4, .8) + lg(id + 'pot', '#e8b878', '#9a6a3a') + glowG(id + 'rg', '#ff6a3a', .45));
  const spines = (pts) => pts.map(([x, y, a]) => spike(x, y, a, 6 + lv * 3, 3.4, SP)).join('');
  const base = [[50, 120, 190], [118, 120, -10], [52, 150, 185], [116, 150, -5], [62, 90, 220], [106, 90, -40], [84, 72, -90]];
  const extra2 = [[50, 104, 200], [118, 104, -20], [54, 170, 180], [114, 170, 0], [70, 130, 210], [98, 130, -30]];
  const extra3 = [[48, 136, 180], [120, 136, 0], [74, 80, -120], [94, 80, -60], [60, 180, 170], [108, 180, 10], [84, 110, -90], [84, 150, -90]];
  const sp = base.concat(lv > 1 ? extra2 : [], lv > 2 ? extra3 : []);
  const pot = P('M54 196 L114 196 L108 214 L60 214Z', `url(#${id}pot)`, 2.2) + P('M50 188 L118 188 L118 198 L50 198Z', `url(#${id}pot)`, 2);
  const backArm = P('M112 122 Q140 122 142 96 L142 78 Q150 72 156 78 L156 100 Q154 136 116 140Z', `url(#${id}c)`, 2.2) + spines([[150, 84, -30], [154, 104, 0], [136, 130, 30]]);
  const body = P('M50 190 Q46 130 52 96 Q60 66 84 64 Q108 66 116 96 Q122 130 118 190Z', `url(#${id}c)`, 2.6) + line('M68 76 Q62 130 66 188 M84 66 L84 188 M100 76 Q106 130 102 188', GD, 1.8, .8)
    + shade('M100 70 Q116 90 118 190 L104 190 Q110 120 100 70Z', GD, .45) + hl('M58 100 Q54 130 56 160', .2) + (lv === 3 ? glow(84, 130, 40, id + 'rg') : '');
  const face = eye(74, 104, 4.4, '#e8302a') + eye(94, 104, 4.4, '#e8302a') + P('M72 118 Q84 112 96 118 Q92 126 84 125 Q76 126 72 118Z', '#2a0a0a', 1.8) + teeth(74, 117, 20, 3.6, '#f4ecd8', 4)
    + `<path d="M66 96 L80 100 M102 96 L88 100" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/>`;
  /* rote Blüte als Krone */
  const flower = [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="84" cy="52" rx="7" ry="12" transform="rotate(${a} 84 62)" fill="url(#${id}fl)" stroke="${OL}" stroke-width="1.6"/>`).join('') + C(84, 62, 6, `url(#${id}gd)`, 1.6)
    + P('M70 70 L98 70 L96 76 L72 76Z', `url(#${id}gd)`, 1.6);
  const sword = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P('M-3 0 Q-10 -30 -2 -62 Q6 -50 6 -30 Q6 -12 3 0Z', `url(#${id}bl)`, 1.8)}${P('M-10 0 L10 0 L9 5 L-9 5Z', `url(#${id}gd)`, 1.6)}${P('M-2 5 L2 5 L2 15 L-2 15Z', '#4a2a14', 1.3)}${C(0, 17, 3, `url(#${id}gd)`, 1.2)}</g>`;
  const frontArm = P('M54 128 Q28 128 24 104 L24 90 Q16 84 12 92 L12 108 Q14 142 52 146Z', `url(#${id}c)`, 2.2) + spines([[14, 96, 200], [16, 120, 190], [30, 140, 150]]);
  return svg(170, 222, d + shadow(84, 214, 50, 6) + backArm + sword(150, 80, 20) + pot + body + spines(sp) + face + flower + frontArm + sword(18, 90, -30));
};
EBA_KEYS.cactuswarlord = 'b_cactuswarlord';
EBA_STATES.cactuswarlord = [['Thorns 2', {th:2}], ['Thorns 5', {th:5}], ['Thorns 8', {th:8}]];

/* ---------------- Mirage Djinn ---------------- */
EBA_ART.miragedjinn = (st = {}) => { const id = uid('md', st), mir = st.mirage;
  const PU = '#8a4ad8', PUD = '#3a1a7a', PUL = '#c08aff', PK = '#f07ac8';
  const d = defs(lg(id + 'b', PUL, PU, false, PUD) + lg(id + 'tl', PU, '#c8a0ff') + lg(id + 'gd', '#ffe08a', '#b07a1a') + lg(id + 'tb', '#ffb0e0', '#c83a98') + glowG(id + 'eg', '#ffe04a', .8)
    + `<linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PU}"/><stop offset="1" stop-color="#c8a0ff" stop-opacity=".2"/></linearGradient>`);
  const tail = P('M64 128 Q60 160 80 176 Q100 192 96 204 Q120 196 112 176 Q102 156 108 128Z', `url(#${id}fade)`, 2) + `<path d="M80 150 Q84 172 104 186" stroke="${PUL}" stroke-width="1.4" fill="none" opacity=".7"/>`;
  const body = P('M58 76 Q86 64 114 76 L110 130 Q86 140 62 130Z', `url(#${id}b)`, 2.4) + P('M60 112 L112 112 L111 122 L61 122Z', `url(#${id}gd)`, 1.6) + C(86, 117, 4, PK, 1.2)
    + P('M70 76 L86 100 L102 76Z', '#4a1a8a', 1.4) + shade('M100 72 L114 76 L110 130 Q104 132 98 132 Q106 100 100 72Z', PUD, .45) + hl('M64 84 Q62 100 64 116', .2);
  const arms = limb('M62 82 Q40 90 34 112', 8, `url(#${id}b)`) + C(34, 116, 6, PUL, 1.8) + E(34, 104, 6, 3, `url(#${id}gd)`, 1.4)
    + limb('M110 82 Q130 92 132 112', 8, `url(#${id}b)`) + C(132, 116, 6, PUL, 1.8) + E(132, 104, 6, 3, `url(#${id}gd)`, 1.4)
    + glow(34, 128, 12, id + 'eg') + `<path d="M28 132 Q34 120 40 132 Q34 138 28 132Z" fill="#ffe08a" stroke="${OL}" stroke-width="1.2"/>`;
  const head = C(86, 54, 20, `url(#${id}b)`, 2.4) + glow(78, 54, 7, id + 'eg') + glow(94, 54, 7, id + 'eg') + eye(78, 54, 3.8, '#e8b020') + eye(94, 54, 3.8, '#e8b020')
    + `<path d="M78 66 Q86 70 94 66" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>` + P('M72 66 Q86 90 100 66 Q94 80 86 84 Q78 80 72 66Z', '#2a1050', 1.6)
    + P('M64 46 Q64 20 86 18 Q108 20 108 46 Q98 38 86 38 Q74 38 64 46Z', `url(#${id}tb)`, 2.4) + line('M70 34 Q86 26 102 34', '#a82a78', 1.6, .8) + C(86, 32, 4.4, `url(#${id}gd)`, 1.6) + C(86, 32, 2, '#3ad0c0', 0)
    + P('M106 40 Q124 34 128 46 Q118 42 108 48Z', `url(#${id}tb)`, 1.8);
  const fig = tail + body + arms + head;
  if(mir) return svg(170, 214, d + `<g opacity=".6">${fig}</g>` + [[40, 70], [130, 140], [60, 170], [120, 50]].map(([x, y]) => `<path d="M${x - 8} ${y} q4 -3 8 0 q4 3 8 0" stroke="#ffe8c0" stroke-width="1.4" fill="none" opacity=".7"/>`).join('')
    + `<path d="M40 100 q6 -3 12 0 q6 3 12 0 M110 160 q6 -3 12 0 q6 3 12 0" stroke="#ffe8c0" stroke-width="1.2" fill="none" opacity=".6"/>`);
  return svg(170, 214, d + shadow(88, 206, 40, 6) + fig);
};
EBA_KEYS.miragedjinn = 'b_miragedjinn';
EBA_STATES.miragedjinn = [['echt (Schatten)', {}], ['Mirage (kein Schatten)', {mirage:1}]];
})();
