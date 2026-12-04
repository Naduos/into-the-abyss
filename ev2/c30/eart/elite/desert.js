/* === ENTWURF Elites „The Scorching Sands“: Colossal Sandworm, Scarab Queen (+ Scarab Egg), Cactus Warlord, Mirage Djinn ===
   Sandworm: st.burrow = eingegraben (nur Sandhügel, Rücken-Zacken), st.choke = würgt (Schild steckt im Maul).
   Scarab Queen (Variante A Pharaonin): Eiersack hinten, st.lay = Eier glühen; Scarab Egg (eigene Einheit): st.crack 0–2.
   Cactus Warlord: st.th = Thorns 2–8 (Stacheln in 3 Stufen länger, dichter und röter, ab 7 rote Aura).
   Mirage Djinn: echt mit Schatten; st.mirage = Trugbild (flimmert, kein Schatten). */
(() => {
const {anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;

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
/* Variante A „Pharaonin“ (vom Nutzer gewählt): Seitenansicht, Türkis-Panzer mit Goldintarsien, Nemes-Kopftuch mit Uräus, durchscheinender Eiersack hinten */
const TQ = '#2fc4b8', TQD = '#126a6e', LA = '#2a48a8', LAD = '#101e52', GD = '#f2c23a';
const qDefs = id => lg(id + 'tq', '#7ae8dc', TQ, true, TQD) + lg(id + 'la', '#4a6ad8', LA, true, LAD) + lg(id + 'lg', '#2a3a78', '#0c1438') + lg(id + 'gd', '#ffe58a', '#c8901e')
  + rg(id + 'egg', '#fff6c8', '#e0a030', .4, .35, .8) + lg(id + 'sac', '#f4e4c0', '#c8a878') + glowG(id + 'eg', '#ffcf3a', .7) + glowG(id + 'tg', '#5ff0e0', .75)
  + lg(id + 'wg', '#bff6f0', '#5ab8c8') + lg(id + 'ns', '#3a5ad0', '#1a2a7a', false);
const egg = (id, x, y, r, lay, rot = 0) => `<g transform="rotate(${rot} ${x} ${y})">${(lay ? glow(x, y, r * 2.2, id + 'eg') : '')}${E(x, y, r, r * 1.25, `url(#${id}egg)`, 1.5)}${line(`M${n(x - r * .5)} ${n(y - r * .3)} Q${x} ${n(y + r * .3)} ${n(x + r * .5)} ${n(y - r * .2)}`, lay ? '#ff7a2a' : '#c8801a', 1, .9)}<circle cx="${n(x - r * .35)}" cy="${n(y - r * .5)}" r="${n(r * .18)}" fill="#fff" opacity=".55"/></g>`;
const uraeus = (id, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0 Q-4 -6 -2 -12 Q2 -18 -2 -22 Q-8 -20 -8 -14 Q-6 -10 -8 -6', `url(#${id}gd)`, 1.6)}${P('M-2 -22 Q-9 -26 -12 -20 Q-10 -16 -6 -17Z', `url(#${id}gd)`, 1.4)}${C(-8, -20, 1.2, '#e8302a', 0)}</g>`;

EBA_ART.scarabqueen = (st = {}) => { const id = uid('sq', st), lay = st.lay, legC = `url(#${id}lg)`, leg = d => limb(d, 5, legC);
  const d = defs(qDefs(id));
  const farLegs = limb('M92 156 Q82 180 74 210', 4.4, '#0c1430') + limb('M118 158 Q128 184 138 210', 4.4, '#0c1430');
  const sac = (lay ? glow(152, 160, 60, id + 'eg') : '') + P('M120 128 Q160 106 186 138 Q200 168 180 198 Q160 214 134 200 Q116 186 116 158Z', `url(#${id}sac)`, 2.4)
    + (lay ? `<path d="M120 128 Q160 106 186 138 Q200 168 180 198 Q160 214 134 200 Q116 186 116 158Z" fill="#ff9a2a" opacity=".28"/>` + glow(156, 164, 34, id + 'eg') : '')
    + line('M134 120 Q150 160 144 204 M160 112 Q176 150 168 206', '#a8865a', 1.2, .6) + [[140, 146, 8, -10], [162, 140, 7.5, 10], [154, 166, 8.5, 0], [176, 166, 7, 15], [140, 184, 7.5, -5], [164, 190, 7, 5]].map(([x, y, r, a]) => egg(id, x, y, r, lay, a)).join('')
    + hl('M128 134 Q140 118 156 114', .3);
  const shell = P('M48 150 Q46 102 98 92 Q146 94 150 140 Q148 172 100 178 Q56 178 48 150Z', `url(#${id}tq)`, 2.6) + `<path d="M98 92 Q102 136 100 178" stroke="${OL}" stroke-width="2.2" fill="none"/>`
    + P('M50 152 Q100 168 148 148 Q146 172 100 178 Q56 178 50 152Z', `url(#${id}la)`, 1.8) + line('M56 140 Q100 156 146 138', GD, 2.2) + line('M62 120 Q78 106 94 104 M106 104 Q126 106 138 122', GD, 1.6, .9)
    + `<g transform="translate(78 128)">${C(0, 0, 6, `url(#${id}gd)`, 1.4)}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -8 L0 -11" transform="rotate(${a})" stroke="${GD}" stroke-width="1.4"/>`).join('')}</g>`
    + shade('M128 100 Q150 120 150 140 Q148 172 100 178 Q136 150 128 100Z', TQD, .4) + hl('M60 118 Q72 102 90 98', .28, 1.2);
  const nearLegs = leg('M68 164 Q56 186 46 212') + leg('M96 172 Q98 192 92 212') + leg('M124 166 Q140 186 150 212') + [[46, 212], [92, 212], [150, 212]].map(([x, y]) => E(x, y, 4, 2, `url(#${id}gd)`, 1)).join('');
  const thorax = E(56, 136, 22, 20, `url(#${id}la)`, 2.4) + line('M38 128 Q56 118 74 128', GD, 1.8, .9);
  /* Kopf mit Nemes-Kopftuch und Uräus */
  const head = P('M31 150 Q21 154 16 162 Q18 165 21 163 Q23 157 32 154Z', '#0c1438', 1.5)
    + P('M25 146 Q13 146 7 154 Q7 158 11 158 Q11 152 17 151 Q21 150 26 151Z', `url(#${id}lg)`, 1.6) + line('M23 147 Q14 148 10 153', GD, 1, .75)
    + P('M44 122 Q34 114 24 117 L12 118 L20 123 L9 126 L19 130 L8 134 L19 137 L12 142 L20 142 Q24 152 32 152 Q46 148 44 122Z', `url(#${id}gd)`, 2.2)
    + `<clipPath id="${id}nc"><path d="M24 122 Q34 104 54 108 Q64 118 64 148 Q58 156 50 150 L48 132 Q42 122 30 126Z"/></clipPath>`
    + P('M24 122 Q34 104 54 108 Q64 118 64 148 Q58 156 50 150 L48 132 Q42 122 30 126Z', `url(#${id}ns)`, 2.2)
    + `<g clip-path="url(#${id}nc)">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="20" y="${108 + i * 7}" width="50" height="3.2" fill="${GD}"/>`).join('')}</g>`
    + P('M24 122 Q34 104 54 108 Q64 118 64 148 Q58 156 50 150 L48 132 Q42 122 30 126Z', 'none', 2.2) + P('M22 124 Q36 116 50 124 L48 128 Q36 122 24 128Z', `url(#${id}gd)`, 1.4)
    + geye(32, 134, 4.4, 3.6, '#5ff0e0', id + 'tg') + `<path d="M25 129 L39 131" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>` + uraeus(id, 28, 124, .85);
  return svg(196, 222, d + shadow(108, 213, 86, 6) + farLegs + sac + shell + nearLegs + thorax + head);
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
/* Fassung 2: beide Krummsäbel fest in geballten Fäusten (Parierstange über, Knauf unter der Faust), Arme kampfbereit erhoben,
   schwere Brauenwulst, glühende Schlitzaugen, gefletschtes Maul, Zackenkrone, steht im Sandhügel. Thorns: Stacheln länger/dichter, ab 7 rot glühend. */
EBA_ART.cactuswarlord = (st = {}) => { const id = uid('cr', st), th = st.th == null ? 2 : st.th, lv = th >= 7 ? 3 : th >= 4 ? 2 : 1;
  const G = '#3aa03a', GD = '#165a20', GL = '#86d860', SP = ['#f4ecd0', '#ffd890', '#ff7a4a'][lv - 1];
  const d = defs(lg(id + 'c', GL, G, false, GD) + lg(id + 'cb', '#5ab84a', '#2a7a2a', false, '#124a18') + lg(id + 'bl', '#ffffff', '#9aa4b4', false) + lg(id + 'gd', '#ffe58a', '#b07a1a')
    + lg(id + 'sand', '#f0c070', '#b8782a') + rg(id + 'ey', '#fff6a0', '#ff8a1a', .5, .5, .7) + glowG(id + 'eg', '#ff4a1a', .6) + glowG(id + 'rg', '#ff3a1a', .5) + lg(id + 'mo', '#5a0a10', '#1a0204'));
  const spines = pts => pts.map(([x, y, a]) => spike(x, y, a, 6 + lv * 3.4, 3.6, SP)).join('');
  /* Krummsäbel in Faust bei (x,y); dir = -1 Klinge biegt nach links, 1 nach rechts */
  const tf = (x, y, rot, dir) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${dir} 1)">`;
  const blade = (x, y, rot, dir) => tf(x, y, rot, dir) + P('M-3 -13 Q-4 -44 14 -76 Q6 -54 9 -34 Q8 -22 4 -13Z', `url(#${id}bl)`, 1.9) + line('M0 -16 Q0 -44 11 -68', '#fff', 1, .7)
    + P('M-13 -15 Q0 -10 13 -15 L12 -10 Q0 -6 -12 -10Z', `url(#${id}gd)`, 1.6) + `</g>`;
  /* Griff + Knauf vor dem Unterarm, Faust darüber */
  const hilt = (x, y, rot, dir) => tf(x, y, rot, dir) + P('M-2.4 -6 L2.4 -6 L2.4 15 L-2.4 15Z', '#4a2a14', 1.4) + line('M-2 4 L2 1 M-2 10 L2 7', '#8a5a2a', 1) + C(0, 18, 3.6, `url(#${id}gd)`, 1.4) + `</g>`;
  const fist = (x, y, sx) => E(x, y, 11, 10, `url(#${id}c)`, 2.2) + `<path d="M${x - 9 * sx} ${y - 4} L${x - 2 * sx} ${y - 4} M${x - 10 * sx} ${y + 1} L${x - 2 * sx} ${y + 1} M${x - 9 * sx} ${y + 6} L${x - 2 * sx} ${y + 6}" stroke="${GD}" stroke-width="1.6" stroke-linecap="round"/>`
    + P(`M${x + 2 * sx} ${y - 8} Q${x + 10 * sx} ${y - 6} ${x + 8 * sx} ${y + 2}`, 'none', 2.2) + hl(`M${x - 6} ${y - 6} Q${x} ${y - 9} ${x + 5} ${y - 7}`, .3);
  const backArm = P('M118 150 Q160 152 158 114 L158 98 L140 98 L140 114 Q138 134 118 134Z', `url(#${id}cb)`, 2.2) + spines([[158, 112, -10], [140, 146, 70]].concat(lv > 2 ? [[158, 128, 0], [148, 150, 80]] : []));
  const frontArm = P('M62 156 Q20 158 22 120 L22 102 L40 102 L40 120 Q42 140 62 140Z', `url(#${id}c)`, 2.2) + spines([[22, 116, 190], [40, 152, 110]].concat(lv > 2 ? [[22, 132, 180], [30, 154, 130]] : []));
  const mound = P('M30 214 Q50 194 90 194 Q132 194 152 214Z', `url(#${id}sand)`, 2.2) + line('M52 204 Q60 200 68 202 M106 202 Q116 199 124 204', '#8a5a1a', 1.2, .7);
  const body = (lv === 3 ? glow(90, 140, 62, id + 'rg') : '') + P('M60 206 Q54 150 58 106 Q62 66 92 64 Q120 66 124 106 Q128 150 122 206Z', `url(#${id}c)`, 2.6)
    + line('M74 76 Q68 140 72 202 M92 66 L92 204 M110 76 Q114 140 110 202', GD, 1.8, .75) + shade('M108 70 Q126 92 124 150 L122 204 L112 204 Q120 130 108 70Z', GD, .45) + hl('M64 112 Q62 150 64 186', .24, 1.4);
  const bodySp = [[58, 124, 190], [58, 156, 180], [60, 186, 178], [124, 122, -10], [126, 156, 0], [123, 186, 2], [66, 80, 225], [118, 82, -45]]
    .concat(lv > 1 ? [[57, 140, 185], [58, 172, 180], [126, 138, -5], [125, 172, 0], [80, 160, 205], [104, 168, -25]] : [], lv > 2 ? [[60, 98, 200], [124, 100, -20], [72, 188, 200], [110, 186, -20], [92, 182, -90], [86, 148, -110]] : []);
  /* böses Gesicht: Brauenwulst, glühende Schlitzaugen, Narbe, gefletschtes Maul */
  const face = glow(76, 110, 13, id + 'eg') + glow(104, 108, 13, id + 'eg')
    + P('M64 103 L86 110 Q77 119 67 113Z', `url(#${id}ey)`, 1.6) + P('M115 99 L94 110 Q105 117 113 109Z', `url(#${id}ey)`, 1.6) + E(77, 111, 1.8, 3.4, OL, 0) + E(104, 109, 1.8, 3.4, OL, 0)
    + P('M60 94 Q72 94 88 102 L95 101 Q106 92 118 88 L118 95 Q104 101 94 107 L86 107 Q72 101 61 101Z', GD, 2)
    + line('M104 86 L112 112', '#b8e890', 1.4, .55) + line('M104 86 L112 112', OL, .8, .6)
    + P('M64 124 Q78 118 90 121 Q102 117 116 121 Q112 142 90 141 Q70 141 64 124Z', `url(#${id}mo)`, 2.2)
    + teeth(68, 122, 44, 6, '#f4ecd8', 6) + `<path d="M70 137 L74 130 L78 138 M84 140 L88 131 L92 140 M98 139 L102 130 L106 137" fill="#f4ecd8" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`;
  const crown = `<g transform="rotate(-8 92 64)">` + P('M72 70 L69 46 L79 56 L85 38 L92 54 L100 38 L104 56 L114 46 L112 70Z', `url(#${id}gd)`, 2) + P('M72 66 L112 66 L112 72 L72 72Z', '#c8901e', 1.4)
    + C(92, 60, 3.6, '#e8302a', 1.2) + C(91, 59, 1, '#fff', 0, ' opacity=".7"') + hl('M76 64 L75 52', .4) + `</g>`;
  return svg(180, 222, d + shadow(90, 214, 62, 6) + blade(149, 92, 18, 1) + backArm + hilt(149, 92, 18, 1) + fist(149, 92, -1)
    + blade(31, 96, -18, -1) + frontArm + hilt(31, 96, -18, -1) + fist(31, 96, 1) + mound + body + spines(bodySp) + face + crown);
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
