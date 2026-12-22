/* === Event-Gegner (eingebaut 05.12., Laufzeit-Zustände in c30/enemyart.js) (Gimmick sichtbar, Regel 17b) ===
   Furious Blacksmith (st.heat 0–2: Hammer glüht, 1 = Thief markiert, 2 = Wut/Stärke hoch), Hollow Crown Demon (st.hunger 0/2/4: Bauchschlund + Augen),
   Crystal Giant (st.light 0/10/20: Kristallkern), Spirit of the Bear (st.hide 0–2: Rindenpanzer = Thick Hide/Block),
   Spirit-Hunt-Overlays auf enemyArt2 (Wolf: st.pack 0–2, Falke: st.up = Updraft, Schlange um den Spore Shaman = Serpent Heart),
   Poachers (Brute, Marksman st.aim = Quarry, Cutthroat, Hedge-Witch), Master of the House (Phantom Duelist, Manor) + Candle Imp (st.out = erloschen),
   Hired Blades: evPurse(svg, elk, desperate) = Goldbeutel am Biom-Elite, Herald of the Crown (Malgraths Imp mit Fanfare und Wappenrock).
   Laden nach: tools/enemy_art_draft/common.js + forest.js + mountain.js (enemyArt2, DWARF_HEAD), elite common.js, night.js (phantomduel),
   summons.js (imp), bosses.js (morrganBear), desert.js (Elites für den Beutel).
   EBA_KEYS = echte Ersetzungen; EVA_OLD = altes Bild nur für Vergleichsbilder; EVA_NEWKEY = Vorschlag für neue Schlüssel (Einbau). */
const EVA_OLD = {}, EVA_NEWKEY = {};
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid} = EBA;
const rad = a => a * Math.PI / 180;
/* Punkt auf einem Griff: Ursprung o, Drehung rot (Grad, 0 = senkrecht nach oben), Abstand t */
const pt = (o, rot, t) => [o[0] + Math.sin(rad(rot)) * t, o[1] - Math.cos(rad(rot)) * t];
/* Faust quer um einen Griff (gleiche Form für beide Hände) */
const fist = (at, rot, col, s = 1) => `<g transform="translate(${n(at[0])} ${n(at[1])}) rotate(${n(rot)}) scale(${s})">${P('M-5.4 -4 Q0 -5.6 5.4 -4 Q7 0 5.4 4 Q0 5.6 -5.4 4 Q-7 0 -5.4 -4Z', col, 1.5)}${line('M-4.8 -1.3 H4.8 M-4.8 1.5 H4.8', OL, .9, .6)}</g>`;
/* Funke (4 Zacken) */
const spark = (x, y, r, c = '#ffe27a') => `<path d="M${n(x)} ${n(y - r)} L${n(x + r * .25)} ${n(y - r * .25)} L${n(x + r)} ${n(y)} L${n(x + r * .25)} ${n(y + r * .25)} L${n(x)} ${n(y + r)} L${n(x - r * .25)} ${n(y + r * .25)} L${n(x - r)} ${n(y)} L${n(x - r * .25)} ${n(y - r * .25)}Z" fill="${c}" stroke="${OL}" stroke-width=".7"/>`;
/* SVG-String: Teile hinter (nach dem öffnenden Tag) bzw. vor die Figur legen */
const wrap = (s, behind = '', front = '') => { const i = s.indexOf('>') + 1, j = s.lastIndexOf('</svg>'); return s.slice(0, i) + behind + s.slice(i, j) + front + s.slice(j); };
/* Farben umfärben: map = {alt:neu} oder Funktion(hex) */
const recolor = (s, map) => s.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, c => { const k = c.toLowerCase(); return typeof map === 'function' ? map(k) : (map[k] || c); });
/* Verlaufs-IDs eindeutig machen (gleiche Basis in zwei Varianten nebeneinander) */
const reid = (s, pre) => s.replace(/id="([^"]+)"/g, `id="${pre}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`);
const lum = c => { c = c.replace('#', ''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); return (r * .3 + g * .59 + b * .11) / 255; };
/* Geisterfarben: Helligkeit -> Blauverlauf (Kontur bleibt dunkel) */
const ghostCol = (lo, mid, hi) => c => { if(c === OL || c === '#000' || c === '#000000') return c; const L = Math.min(1, lum(c) * 1.15 + .08); return L < .5 ? mix(lo, mid, L * 2) : mix(mid, hi, (L - .5) * 2); };

/* =============== 1. Furious Blacksmith =============== */
EBA_ART.smith = (st = {}) => { const id = uid('fs', st), h = st.heat || 0;
  const SK = '#e8a882', SKD = '#a8603a', LE = '#8a5228', LED = '#4a2810';
  const d = defs(lg(id + 'sk', '#f6c8a4', SK, false, SKD) + lg(id + 'ap', '#a8683a', LE, true, LED) + lg(id + 'pt', '#4a4038', '#1e1a16') + lg(id + 'wd', '#9a6a3a', '#4a2a12', false)
    + lg(id + 'st', '#aab0bc', '#3a3e4a', false) + lg(id + 'hot', h >= 2 ? '#ffffff' : '#ffe08a', h >= 1 ? '#ffa02a' : '#ff6a1a', false, h >= 2 ? '#ff5a1a' : '#a82a10')
    + glowG(id + 'hg', h >= 2 ? '#ffd23a' : '#ff7a1a', h ? .85 : .6) + glowG(id + 'cg', '#ff5a1a', .7) + rg(id + 'coal', '#fff0a0', '#d8401a', .45, .4, .7)
    + lg(id + 'an', '#7a808c', '#2a2c34') + lg(id + 'br', '#ffd88a', '#a8701a'));
  /* Esse (Kohlebecken) hinten rechts */
  const forge = P('M128 182 L168 182 L162 208 L134 208Z', `url(#${id}an)`, 2.2) + line('M132 192 H164', '#1a1a20', 1.4, .7) + glow(148, 180, 26, id + 'cg')
    + [[134, 180, 5], [143, 177, 6], [153, 178, 5.5], [162, 181, 4.5], [148, 182, 4]].map(([x, y, r]) => C(x, y, r, `url(#${id}coal)`, 1.4)).join('')
    + P('M140 176 Q144 164 148 172 Q152 160 156 174Z', '#ffb02a', 1.2) + P('M144 176 Q147 168 150 174Z', '#fff2a0', 0) + P('M140 176 Q144 164 148 172 Q152 160 156 174Z', 'none', '#140d0a', 1.2);
  const legs = P('M60 176 L56 202 L82 202 L82 178Z', `url(#${id}pt)`, 2.2) + P('M90 178 L90 202 L114 202 L112 176Z', `url(#${id}pt)`, 2.2)
    + P('M50 200 L84 200 L84 210 L46 210Z', '#2a1a10', 1.8) + P('M88 200 L120 200 L122 210 L88 210Z', '#2a1a10', 1.8);
  const torso = P('M44 112 Q84 94 124 112 L128 172 Q86 186 42 172Z', `url(#${id}sk)`, 2.6) + line('M70 116 Q84 124 98 116', SKD, 1.4, .7)
    + shade('M110 106 L124 112 L128 172 Q118 176 110 176 Q118 140 110 106Z', SKD, .4);
  const apron = P('M58 110 Q85 104 112 110 L120 196 Q86 206 50 196Z', `url(#${id}ap)`, 2.4) + line('M58 112 L70 100 M112 112 L100 100', LED, 3) + line('M46 152 L124 152', '#3a1c0a', 3)
    + P('M70 156 L96 156 L94 176 L72 176Z', LED, 1.6) + line('M78 154 L74 138 M84 154 L86 140', '#4a4e58', 2.4) /* Zange in der Tasche */
    + [[64, 128, 4], [104, 140, 3], [62, 186, 3.4], [108, 182, 4.2]].map(([x, y, r]) => C(x, y, r, '#2a1608', 0, ' opacity=".55"')).join('') + hl('M56 120 Q54 160 56 190', .18);
  const look = {skin:SK, beard:'#2e2420', beardD:'#0e0a08', hair:'#2e2420', W:19, jaw:'square', bst:'braid', st:'walrus', nose:'broad', brow:'angry', helm:'bald', mouth:'snarl', age:1, scar:1, eye:{c:h >= 2 ? '#ff4a1a' : '#c8501a', glow:h >= 2 ? 1 : 0}};
  const head = typeof DWARF_HEAD !== 'undefined' ? DWARF_HEAD.draw(EBA, id, look, 85, 84, 1.38) : C(85, 80, 26, SK);
  /* Schmiedebrille auf der Stirn */
  const goggles = '';   // Nutzer 05.12.: nur eine Brille (die aus DWARF_HEAD)
    + hl('M72 54 l2 -1.4 M92 54 l2 -1.4', .5, .9);
  const rage = h >= 2 ? E(70, 92, 7, 4, '#ff3a2a', 0, ' opacity=".35"') + E(100, 92, 7, 4, '#ff3a2a', 0, ' opacity=".35"')
    + [[60, 40, -20], [110, 40, 20]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${C(0, 0, 5, '#f4f4f8', 1.4)}${C(-3, -7, 4, '#f4f4f8', 1.2)}${C(2, -13, 3, '#f4f4f8', 1)}</g>`).join('') : '';
  /* Hammer mit beiden Händen, Kopf hinten oben (Schwung) */
  const O = [58, 180], R = 40, f1 = pt(O, R, 22), f2 = pt(O, R, 46);
  const hammer = `<g transform="translate(${O[0]} ${O[1]}) rotate(${R})"><g transform="scale(1.15)">${P('M-3.2 4 L-3.2 -108 L3.2 -108 L3.2 4Z', `url(#${id}wd)`, 1.8)}${glow(0, -118, h >= 2 ? 46 : h ? 34 : 24, id + 'hg')}`
    + `${P('M-24 -130 L24 -130 L24 -106 L-24 -106Z', `url(#${id}st)`, 2.4)}${P(h >= 1 ? 'M-24 -130 L24 -130 L24 -106 L-24 -106Z' : 'M-24 -116 L24 -116 L24 -106 L-24 -106Z', `url(#${id}hot)`, 0, ` opacity="${h >= 2 ? 1 : h ? .9 : .85}"`)}`
    + `${P('M-24 -130 L24 -130 L24 -106 L-24 -106Z', 'none', 2.4)}${P('M-5 -132 L5 -132 L5 -104 L-5 -104Z', '#3a3e4a', 1.4)}${hl('M-20 -127 H-8', h ? .5 : .3)}</g></g>`;
  const sparks = (h ? [[160, 60, 4], [124, 56, 3.4], [164, 104, 3], [150, 44, 2.6]] : [[160, 64, 3]]).concat(h >= 2 ? [[112, 40, 3.2], [140, 30, 3.6], [150, 160, 3]] : []).map(([x, y, r]) => spark(x, y, r)).join('');
  const backArm = limb(`M120 116 Q128 146 ${n(f2[0] + 3)} ${n(f2[1] + 2)}`, 13, `url(#${id}sk)`);
  const frontArm = limb(`M50 118 Q42 152 ${n(f1[0] - 3)} ${n(f1[1] + 2)}`, 14, `url(#${id}sk)`) + line('M44 132 Q46 140 50 144', SKD, 1.2, .7);
  const anvil = P('M2 184 Q12 182 18 182 L52 182 L52 190 L44 192 L42 200 L50 208 L14 208 L22 200 L20 192 Q8 190 2 184Z', `url(#${id}an)`, 2.2) + hl('M10 184 L48 184', .3);
  return svg(172, 216, d + shadow(86, 208, 74, 6) + forge + legs + torso + apron + backArm + head + goggles + rage + pv('arm', 50, 118, hammer + frontArm + fist(f2, R, SK, 1.4) + fist(f1, R, SK, 1.4)) + anvil + sparks);
};
EBA_KEYS.smith = 'smith';
EBA_STATES.smith = [['Glühend', {}], ['Grudge: Thief markiert', {heat:1}], ['Wut (Str hoch)', {heat:2}]];

/* =============== 2. Hollow Crown Demon =============== */
EBA_ART.hollowdemon = (st = {}) => { const id = uid('hd', st), hu = st.hunger || 0, k = hu >= 4 ? 2 : hu >= 2 ? 1 : 0;
  const R = '#b8302a', RD = '#5a0e14', RL = '#e8604a', BN = '#ece0c4', GD = '#f2c23a';
  const d = defs(lg(id + 'r', RL, R, false, RD) + lg(id + 'rd', '#8a2020', '#3a0608') + lg(id + 'w', '#6a1420', '#2a0408') + lg(id + 'wm', '#a8303a', '#4a0a14') + lg(id + 'bn', '#fbf2dc', '#b8a47e')
    + lg(id + 'gd', '#ffe58a', '#a8701a') + rg(id + 'maw', k === 2 ? '#ffb02a' : '#7a1010', '#1a0204', .5, .45, .7) + glowG(id + 'eg', k === 2 ? '#ff5a1a' : '#ffc23a', .85) + glowG(id + 'mg', '#ff7a1a', .6));
  const wing = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)">${P('M0 0 Q30 -60 74 -54 L64 -38 L76 -24 L58 -16 L66 0 L44 2 Q22 14 0 12Z', `url(#${id}w)`, 2.2)}${P('M4 4 Q30 -44 64 -46 L56 -34 L66 -22 L50 -16 L56 -2 L40 0 Q22 10 4 8Z', `url(#${id}wm)`, 0, ' opacity=".7"')}${line('M2 2 L64 -48 M4 6 L66 -22 M6 8 L56 -2', '#2a0408', 1.4, .8)}</g>`;
  const wings = wing(110, 86, 1) + wing(70, 84, -1);
  const legs = P('M70 160 Q56 176 66 190 L56 206 L76 208 L82 192 Q86 176 84 160Z', `url(#${id}rd)`, 2.2) + P('M98 160 Q118 176 108 190 L116 206 L96 208 L92 192 Q88 176 92 160Z', `url(#${id}r)`, 2.2)
    + P('M52 204 L78 204 L76 212 L50 212Z', '#1a0a0a', 1.6) + P('M94 204 L120 204 L122 212 L96 212Z', '#1a0a0a', 1.6);
  /* hager: Rippen werden mit dem Hunger deutlicher */
  const torso = P('M58 92 Q88 80 118 92 L116 140 Q112 166 88 168 Q64 166 60 140Z', `url(#${id}r)`, 2.6) + shade('M106 88 L118 92 L116 140 Q112 166 96 168 Q112 130 106 88Z', RD, .45)
    + [0, 1, 2].map(i => line(`M${66 + i} ${100 + i * 8} Q76 ${96 + i * 8} 84 ${102 + i * 8} M${110 - i} ${100 + i * 8} Q100 ${96 + i * 8} 92 ${102 + i * 8}`, RD, 1.6, .35 + k * .25)).join('') + hl('M64 98 Q62 120 66 140', .2);
  /* Bauchschlund */
  const mx = 88, my = 146, rx = [12, 17, 22][k], ry = [2.4, 9, 15][k];
  const maw = k === 0 ? P(`M${mx - rx} ${my} Q${mx} ${my - 4} ${mx + rx} ${my} Q${mx} ${my + 4} ${mx - rx} ${my}Z`, '#2a0408', 1.8) + [-8, -3, 2, 7].map(x => P(`M${mx + x - 2} ${my - 1} L${mx + x} ${my + 2.6} L${mx + x + 2} ${my - 1}Z`, BN, .8)).join('')
    : (k === 2 ? glow(mx, my, 36, id + 'mg') : '') + E(mx, my, rx + 3, ry + 3, RD, 2.2) + E(mx, my, rx, ry, `url(#${id}maw)`, 1.8)
      + [...Array(k === 2 ? 7 : 5)].map((_, i, A) => { const t = (i + .5) / A.length, x = mx - rx + t * rx * 2, yy = my - ry * Math.sqrt(1 - Math.pow(t * 2 - 1, 2)); return spike(x, yy - 1, 90, ry * .55 + 3, 4, BN); }).join('')
      + [...Array(k === 2 ? 6 : 4)].map((_, i, A) => { const t = (i + .5) / A.length, x = mx - rx + t * rx * 2, yy = my + ry * Math.sqrt(1 - Math.pow(t * 2 - 1, 2)); return spike(x, yy + 1, -90, ry * .45 + 2.6, 4, BN); }).join('')
      + (k === 2 ? P(`M${mx - 6} ${my + 4} Q${mx - 2} ${my + 26} ${mx + 6} ${my + 22} Q${mx + 6} ${my + 10} ${mx + 4} ${my + 4}Z`, '#e0506a', 1.4) : '')
      + `<path d="M${mx - rx * .6} ${my + ry} q-1 ${6 + k * 4} 1 ${8 + k * 6}" stroke="#d8f0c0" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`;
  const head = P('M62 62 Q60 34 88 30 Q114 34 112 62 Q108 80 88 84 Q66 80 62 62Z', `url(#${id}r)`, 2.6)
    + P('M66 44 Q48 34 44 12 Q56 26 72 34Z', `url(#${id}bn)`, 2) + P('M108 44 Q126 34 128 12 Q118 26 102 34Z', `url(#${id}bn)`, 2)
    + E(76, 56, 6 + k, 4 + k * 1.2, '#1a0204', 0) + E(98, 56, 6 + k, 4 + k * 1.2, '#1a0204', 0)
    + glow(76, 56, 8 + k * 4, id + 'eg') + glow(98, 56, 8 + k * 4, id + 'eg') + E(76, 56, 3.4 + k, 2.4 + k * .8, k === 2 ? '#ff7a2a' : '#ffd23a', 1) + E(98, 56, 3.4 + k, 2.4 + k * .8, k === 2 ? '#ff7a2a' : '#ffd23a', 1)
    + C(75, 56, .9 + k * .3, OL, 0) + C(97, 56, .9 + k * .3, OL, 0)
    + `<path d="M66 ${46 - k} L84 ${51 + k} M108 ${46 - k} L92 ${51 + k}" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
    + P(`M72 68 Q88 ${74 + k * 3} 104 68 Q100 ${78 + k * 3} 88 ${80 + k * 3} Q76 ${78 + k * 3} 72 68Z`, '#2a0408', 1.6) + teeth(74, 68, 28, 3.6 + k, BN, 6)
    + (k ? `<path d="M80 ${78 + k * 3} q-1 6 1 ${8 + k * 3}" stroke="#d8f0c0" stroke-width="1.8" fill="none" opacity=".7"/>` : '') + hl('M68 46 Q74 38 84 36', .22);
  /* hohle Krone: Reif ohne Deckel, leere Fassungen, schwebt schief über den Hörnern */
  const crown = `<g transform="translate(88 22) rotate(-8)">${P('M-22 4 L-24 -14 L-14 -6 L-6 -20 L0 -8 L6 -20 L14 -6 L24 -14 L22 4 Q0 10 -22 4Z', `url(#${id}gd)`, 2)}`
    + `${P('M-18 2 Q0 6 18 2 L17 -2 Q0 1 -17 -2Z', '#5a3a0a', 0, ' opacity=".5"')}${[-12, 0, 12].map(x => C(x, -1, 2.8, '#1a0a0a', 1.1)).join('')}${line('M8 -14 L4 -4 L9 2', '#5a3a0a', 1.2, .9)}${hl('M-18 -8 L-14 -4', .4)}</g>`;
  const arm = (dd, hx, hy, s) => limb(dd, 10, `url(#${id}r)`) + [0, 1, 2].map(i => spike(hx, hy, 160 + s * (i - 1) * (18 + k * 8), 12 + k * 3, 3.6, BN)).join('');
  const backArm = arm('M114 98 Q132 118 128 140', 128, 142, -1);
  const frontArm = arm(`M62 98 Q42 ${112 - k * 4} ${34 - k * 2} ${128 - k * 6}`, 34 - k * 2, 128 - k * 6, 1);
  return svg(180, 220, d + shadow(88, 210, 60, 6) + wings + backArm + legs + torso + pv('head', 88, 88, maw + head + crown) + pv('arm', 62, 98, frontArm));
};
EBA_KEYS.hollowdemon = 'b_demon';
EBA_STATES.hollowdemon = [['Hunger 0', {}], ['Hunger 2', {hunger:2}], ['Hunger 4+', {hunger:4}]];

/* =============== 3. Crystal Giant =============== */
EBA_ART.crystalgiant = (st = {}) => { const id = uid('cg', st), L = st.light || 0, k = L >= 20 ? 2 : L >= 10 ? 1 : 0;
  const CB = '#6aa8e0', CBD = '#22407a', CBL = '#d4eeff', CV = '#8a6ad8';
  const core = ['#9ad8ff', '#e8fbff', '#fffbe0'][k];
  const d = defs(lg(id + 'c', CBL, CB, false, CBD) + lg(id + 'cd', '#5a86c8', '#1a2a5a') + lg(id + 'cv', '#c8b4ff', CV, false, '#3a2470') + rg(id + 'core', '#ffffff', k === 2 ? '#ffc83a' : k ? '#5ae0ff' : '#4a88c8', .45, .4, .75)
    + glowG(id + 'kg', k === 2 ? '#fff2a0' : '#8ae8ff', [.4, .75, .95][k]) + glowG(id + 'eg', '#bff4ff', .85));
  /* Facette: Fläche + helle Kante + dunkle Seite */
  const facet = (dd, fill = `url(#${id}c)`, sw = 2.4) => P(dd, fill, sw);
  const cl = (x, y, a, h, w, fill = `url(#${id}c)`) => `<g transform="translate(${x} ${y}) rotate(${a})">${P(`M${-w} 0 L${-w * .8} ${-h * .7} L0 ${-h} L${w * .8} ${-h * .7} L${w} 0Z`, fill, 1.8)}${line(`M0 ${-h} L0 0`, CBD, 1, .5)}${line(`M${-w * .6} ${-h * .66} L0 ${-h * .94}`, '#fff', 1, .35)}</g>`;
  const crack = dd => `<path d="${dd}" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="${dd}" stroke="${k ? core : '#3a5a9a'}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`;
  const legs = facet('M64 166 L56 208 L94 210 L92 170Z', `url(#${id}cd)`) + facet('M106 170 L104 210 L142 208 L136 166Z');
  const backArm = facet('M146 76 L174 90 L176 140 L150 146Z', `url(#${id}cd)`) + facet('M146 140 L182 136 L186 172 L152 178Z', `url(#${id}cd)`) + cl(170, 138, 30, 18, 6, `url(#${id}cv)`);
  const body = facet('M44 76 L100 58 L156 76 L148 158 L100 178 L52 158Z') + shade('M128 66 L156 76 L148 158 L118 172 Q140 120 128 66Z', CBD, .4)
    + line('M100 58 L100 92 M44 76 L70 104 L100 92 L130 104 L156 76 M70 104 L66 150 M130 104 L134 150 M66 150 L100 178 L134 150', CBD, 1.4, .55) + hl('M52 84 L60 140', .2);
  /* Kern: Rhombus in der Brust, Strahlen ab 10 Licht */
  const rays = k ? [...Array(k === 2 ? 12 : 8)].map((_, i, A) => { const a = i / A.length * Math.PI * 2 + .2, r0 = 20, r1 = k === 2 ? 62 : 40; return `<path d="M${n(100 + Math.cos(a) * r0)} ${n(124 + Math.sin(a) * r0)} L${n(100 + Math.cos(a + .08) * r1)} ${n(124 + Math.sin(a + .08) * r1)} L${n(100 + Math.cos(a - .08) * r1)} ${n(124 + Math.sin(a - .08) * r1)}Z" fill="${core}" opacity="${k === 2 ? .55 : .35}"/>`; }).join('') : '';
  const coreG = glow(100, 124, [24, 44, 66][k], id + 'kg') + rays + P('M100 100 L116 124 L100 150 L84 124Z', `url(#${id}core)`, 2.4) + P('M100 106 L110 124 L100 142 L90 124Z', core, 0, ` opacity="${[.3, .7, .95][k]}"`)
    + crack('M84 124 L72 116 L66 128 M116 124 L128 118 L134 130 M100 150 L96 162 L104 170') + (k === 2 ? crack('M100 100 L92 84 L100 72 M70 104 L58 96') : '');
  const head = facet('M78 60 L84 30 L100 22 L116 30 L122 60 L100 70Z') + P('M84 42 L116 42 L114 50 L86 50Z', '#1a2a5a', 1.6) + glow(92, 46, 9, id + 'eg') + glow(108, 46, 9, id + 'eg')
    + E(92, 46, 4.4, 2.2, '#bff4ff', 1) + E(108, 46, 4.4, 2.2, '#bff4ff', 1) + cl(92, 28, -20, 16, 5) + cl(106, 26, 12, 20, 5.4, `url(#${id}cv)`);
  const shoulders = cl(50, 82, -40, 26, 8) + cl(62, 72, -18, 30, 7, `url(#${id}cv)`) + cl(142, 72, 22, 28, 8) + cl(154, 80, 44, 22, 7, `url(#${id}cv)`);
  const frontArm = facet('M48 80 L20 94 L16 138 L42 144Z') + facet('M6 140 L46 136 L50 176 L10 180Z') + line('M8 156 L48 152', CBD, 1.2, .6) + cl(14, 140, -40, 16, 6) + hl('M22 100 L20 132', .25);
  const sparkle = k === 2 ? [[30, 40], [168, 50], [20, 196], [176, 196], [140, 20]].map(([x, y]) => spark(x, y, 4.4, '#fff6c0')).join('') : k ? [[30, 44], [168, 54]].map(([x, y]) => spark(x, y, 3.4, '#e8fbff')).join('') : '';
  return svg(192, 222, d + shadow(100, 212, 80, 7) + pv('back', 150, 72, backArm) + legs + body + coreG + shoulders + head + pv('arm', 48, 80, frontArm) + anc('core', 100, 124) + sparkle);
};
EBA_KEYS.crystalgiant = 'b_crystalgiant';   // eigener Schlüssel: b_crystalgolem bleibt der normale Crystal Golem
EBA_STATES.crystalgiant = [['Light 0', {}], ['Light 10', {light:10}], ['Light 20 (voll)', {light:20}]];

/* =============== 4. Spirit of the Bear =============== */
/* Geisterform von Morrgans Bär (gleiche Silhouette, Geisterblau), Thick Hide = Rindenplatten, die mit dem Block wachsen */
EBA_ART.spiritbear = (st = {}) => { const id = uid('sbr', st), hd = st.hide || 0;
  const base = typeof EBA_ART.morrganBear === 'function' ? reid(EBA_ART.morrganBear({}), id) : svg(230, 230, '');
  let s = recolor(base, ghostCol('#14325a', '#4a9ad0', '#e8fbff'));
  const dd = defs(lg(id + 'bk', '#a8784a', '#4a2a12') + lg(id + 'bk2', '#8a6034', '#3a200c') + glowG(id + 'sg', '#9af0ff', .6) + glowG(id + 'hg', '#c8ff9a', .55) + lg(id + 'mist', '#e8fbff', '#9ad8ff'));
  const behind = dd + glow(120, 140, 110, id + 'sg');
  /* Nebel an den Pfoten + aufsteigende Geisterfäden */
  const mist = [[96, 222, 26], [128, 224, 30], [160, 222, 22], [70, 166, 14]].map(([x, y, r]) => E(x, y, r, r * .35, `url(#${id}mist)`, 0, ' opacity=".55"')).join('')
    + [[150, 70], [176, 100], [124, 60]].map(([x, y], i) => `<path d="M${x} ${y} q${6 - i * 3} -10 0 -18 q-6 -8 2 -16" stroke="#c8f4ff" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"/>`).join('');
  const bark = (x, y, a, w, h) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.55)">${P(`M${-w} ${-h * .2} L${-w * .7} ${-h} L${w * .5} ${-h * .9} L${w} ${-h * .1} L${w * .7} ${h} L${-w * .6} ${h * .9}Z`, `url(#${id}bk)`, 2)}`
    + `${line(`M${-w * .5} ${-h * .7} Q${-w * .2} 0 ${-w * .4} ${h * .7} M${w * .2} ${-h * .8} Q${w * .4} 0 ${w * .1} ${h * .8}`, '#3a200c', 1.2, .8)}${C(w * .4, -h * .5, 2.4, '#6ac84a', 1)}</g>`;
  const plates = hd ? [[146, 96, -24, 15, 12], [168, 126, 8, 13, 14], [170, 160, 22, 12, 13]].concat(hd >= 2 ? [[104, 110, -14, 12, 9], [122, 80, -40, 12, 9], [150, 192, 10, 13, 10]] : []).map(p => bark(...p)).join('') : '';
  const shimmer = hd ? `<ellipse cx="124" cy="140" rx="${hd >= 2 ? 100 : 88}" ry="${hd >= 2 ? 92 : 84}" fill="none" stroke="#c8ff9a" stroke-width="${hd >= 2 ? 3 : 2}" stroke-dasharray="10 8" opacity=".55"/>` + glow(156, 136, hd >= 2 ? 50 : 34, id + 'hg') : '';
  s = wrap(s, behind, shimmer + plates + mist);
  return s.replace(/<svg width="\d+" height="\d+"/, '<svg width="234" height="234"');
};
EBA_KEYS.spiritbear = 'b_spiritbear'; EVA_OLD.spiritbear = 'bearform'; EVA_NEWKEY.spiritbear = 'b_spiritbear (bearform bleibt Morrgan)';
EBA_STATES.spiritbear = [['Spirit of the Bear', {}], ['Thick Hide (Block)', {hide:1}], ['Thick Hide (viel Block)', {hide:2}]];

/* =============== 5. Spirit-Hunt-Overlays auf enemyArt2 (viewBox -2 -12 124 162, Boden y=146) =============== */
const ea2 = k => (typeof enemyArt2 === 'function' && typeof BIOME_ENEMIES !== 'undefined' && BIOME_ENEMIES[k]) ? enemyArt2(typeof ea2Art === 'function' ? ea2Art(k) : BIOME_ENEMIES[k].art) : (typeof SVG !== 'undefined' && SVG['b_' + k]) || svg(124, 150, '');
/* Geister liegen HINTER der Figur (06.12.): das Modell bleibt ganz sichtbar, vorn nur Bodennebel/Aufwind am Fuß.
   Wolfsgeist: Geisterwolfskopf hinter der Schulter, Flammenaura; pack = weitere Treffer auf Prey in der Runde (0/+2/+4) */
EBA_ART.wolfstalker = (st = {}) => { const id = uid('wsp', st), p = st.pack || 0;
  const dd = defs(lg(id + 'w', '#e8fbff', '#6ab4e8') + glowG(id + 'a', '#7ad0ff', [.38, .5, .66][p]) + glowG(id + 'e', p >= 2 ? '#ff6a4a' : '#bff4ff', .9));
  const head = `<g transform="translate(104 28) scale(${.86 + p * .04})" opacity="${[.8, .86, .92][p]}">${P('M30 26 Q36 8 26 -6 L32 -32 L17 -15 L12 -34 L1 -13 Q-8 -12 -14 -8 L-40 -2 Q-47 0 -45 5 L-31 8 L-39 15 L-14 16 L-6 20 L-2 14 L4 26 L10 18 L16 30 L20 20Z', `url(#${id}w)`, 1.6)}`
    + `${P('M-34 8 L-31 13 L-28 8Z M-33 15 L-30 10.6 L-27 15Z', '#ffffff', .8)}${E(-44, 2.4, 2.6, 2, '#16243e', 0)}${line('M28 -26 L19 -14 M13 -28 L7 -14', '#5a9ad0', 1.1, .8)}${line('M-12 4 Q4 4 14 -2 M-4 12 Q8 12 18 6', '#5a9ad0', 1.1, .7)}`
    + `${glow(-11, -4, 9, id + 'e')}${P('M-17 -4 Q-11 -8 -5 -5 Q-11 -2 -17 -4Z', p >= 2 ? '#ff7a5a' : '#ffffff', 1)}${line('M-19 -9 L-5 -9', OL, 1.8)}</g>`;
  const aura = glow(60, 80, 66, id + 'a') + [[20, 146, 22], [60, 148, 30], [98, 146, 22]].map(([x, y, r]) => E(x, y, r, r * .24, '#bfe8ff', 0, ' opacity=".45"')).join('')
    + [[14, 128], [106, 124]].map(([x, y], i) => `<path d="M${x} ${y} q${4 - i * 8} -10 0 ${-16 - p * 4} q-5 -8 2 ${-14 - p * 4}" stroke="#cff4ff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`).join('');
  const claws = p ? [0, 1, 2].map(i => line(`M${112 + i * 5} ${84 + i * 2} l-5 ${14 + p * 3}`, '#cff4ff', 2.2, .75)).join('') : '';
  return wrap(ea2('thornstalker'), dd + aura + head + claws, '');
};
EVA_OLD.wolfstalker = 'b_thornstalker';
EBA_STATES.wolfstalker = [['Wolf Spirit', {}], ['Pack Hunt +2', {pack:1}], ['Pack Hunt +4', {pack:2}]];

/* Falkengeist: Geisterflügel an den Schultern; up = Updraft bereit (Flügel hoch, Aufwind hinter der Figur) */
const falconWrap = (k, st, wx, wy) => { const id = uid('fsp' + k, st), up = st.up;
  const dd = defs(lg(id + 'f', '#fffbe8', '#e8b84a') + lg(id + 'f2', '#ffeec0', '#c88a2a') + glowG(id + 'a', '#ffe08a', up ? .55 : .34));
  const feathers = (s) => `<g transform="translate(${wx} ${wy}) scale(${s} 1) rotate(${up ? -38 : 8})" opacity=".85">${P('M0 0 Q20 -26 58 -30 Q50 -22 54 -17 Q44 -13 48 -7 Q38 -4 40 1 Q28 3 28 7 Q14 10 0 8Z', `url(#${id}f)`, 1.6)}`
    + `${line('M8 -2 Q30 -20 52 -24 M10 2 Q30 -10 46 -10 M10 5 Q24 2 36 2', '#b8862a', 1.1, .75)}${P('M0 0 Q14 -12 30 -14 Q22 -6 20 2 Q10 6 0 8Z', `url(#${id}f2)`, 1.3)}</g>`;
  const wind = up ? [0, 1, 2].map(i => `<path d="M${18 + i * 4} ${146 - i * 2} q${36 - i * 6} -8 ${72 - i * 8} 0 q-30 -12 -${50 - i * 6} -${26 + i * 12}" stroke="#fff4c8" stroke-width="${2.2 - i * .4}" fill="none" opacity="${.75 - i * .2}" stroke-linecap="round"/>`).join('')
    + [[8, 40, -30], [112, 30, 20], [4, 100, 10]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M0 0 Q4 -8 0 -16 Q-4 -8 0 0Z', '#fff4c8', 1, ' opacity=".9"')}</g>`).join('') : '';
  return wrap(ea2(k), dd + glow(wx, wy, 56, id + 'a') + wind + feathers(1) + feathers(-1), '');
};
EBA_ART.falconarcher = (st = {}) => falconWrap('reedarcher', st, 62, 56);
EBA_ART.falconsniper = (st = {}) => falconWrap('pinesniper', st, 60, 58);
EVA_OLD.falconarcher = 'b_reedarcher'; EVA_OLD.falconsniper = 'b_pinesniper';
EBA_STATES.falconarcher = [['Falcon Spirit', {}], ['Updraft (weicht aus)', {up:1}]];
EBA_STATES.falconsniper = [['Falcon Spirit', {}], ['Updraft (weicht aus)', {up:1}]];

/* Schlangengeist hinter dem Spore Shaman (Serpent Heart): Leib windet sich hinter der Figur, Kopf ragt rechts über den Hut,
   Herz-Juwel leuchtet am Hals; vorn nur die Schwanzspitze am Boden. Modell bleibt frei. */
EBA_ART.serpentshaman = (st = {}) => { const id = uid('ssp', st);
  const G = '#7aff9a';
  const dd = defs(lg(id + 's', '#d8ffe0', '#3ac86a', false, '#1a6a3a') + lg(id + 'b', '#c8ffd4', '#2fae5a') + glowG(id + 'h', G, .9) + glowG(id + 'a', '#5aff8a', .3));
  const body = 'M10 140 Q40 150 76 144 Q108 138 116 116 Q124 94 112 78 Q100 60 112 44 Q122 30 114 14 Q110 6 102 2';
  const sn = `<g opacity=".84"><path d="${body}" stroke="${OL}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${body}" stroke="url(#${id}b)" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${body}" stroke="#eaffef" stroke-width="1.2" fill="none" opacity=".35" stroke-dasharray="3 7" transform="translate(-1.5 -1.5)"/>`
    + line('M30 145 l3 -4 M50 147 l3 -4 M72 144 l3 -4 M96 138 l3 -4 M114 104 l4 -2 M108 70 l4 -2 M116 34 l4 -1', '#1a6a3a', 1.2, .7)
    + `<g transform="translate(94 -2) rotate(-8)">${P('M-15 1 Q-13 -8 -1 -9.5 Q11 -10 15 -1 Q14 8 2 8.5 Q-11 8.5 -15 1Z', `url(#${id}s)`, 1.8)}`
    + `${line('M-15 2 L-23 2 L-27 -1 M-23 2 L-27 5', '#ff5a6a', 1.3)}${E(-5, -3, 2.6, 2, '#eaffb0', .9)}${C(-5.6, -3, .9, OL, 0)}${hl('M-6 -7 Q1 -8.5 8 -6.5', .4)}</g></g>`;
  const heart = glow(110, 30, 11, id + 'h') + P('M110 36 L104.5 29.5 Q103 25.5 106.5 25 Q108.6 25 110 27.6 Q111.4 25 113.5 25 Q117 25.5 115.5 29.5Z', G, 1.3) + hl('M105.6 28 l1.6 -1.2', .6);
  const tip = `<path d="M10 140 Q2 144 6 148 Q10 150 14 147" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".84"/><path d="M10 140 Q2 144 6 148 Q10 150 14 147" stroke="url(#${id}b)" stroke-width="4" fill="none" stroke-linecap="round" opacity=".84"/>`;
  return wrap(ea2('sporeshaman'), dd + glow(64, 84, 66, id + 'a') + sn + heart, tip);
};
EVA_OLD.serpentshaman = 'b_sporeshaman';
EBA_STATES.serpentshaman = [['Serpent Heart (Coiling Venom)', {}]];

/* =============== 6. Poachers (Menschen, viewBox wie Normalgegner) =============== */
/* 07.12. neu gezeichnet: gemeinsame Bande = karminrotes Tuch mit knochenweißem Krallenzeichen, Reißzahn-Kette, Leder/Moos-Töne.
   Brute = Tank (Rundschild mit Bandenzeichen .ewo, Nagelkeule hinten .ewb/.eww), Marksman = Langbogen + Köcher (st.aim = Quarry),
   Cutthroat = geduckt mit zwei Häutemessern, Hedge-Witch = Hirschschädel-Stab + grüne Hexenflamme.
   Arme/Waffen als Gruppen .ewf/.ewb (Drehpunkt), Waffe .eww, Schild .ewo, Todes-Teil .edp – Animation in c30/enemyfx.js */
const EG = (c, b, p) => EA2.grp(c, b, p);
const VB = '-2 -12 124 162';
const hsvg = body => svg(124, 150, body, VB);
const gsh = (cx = 60, rx = 30) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5.5" fill="#000" opacity=".38"/>`;
const pelt = (x, y, s, col = '#c8782a') => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0 Q-4 10 -2 22 Q0 28 4 22 Q6 10 4 0Z', col, 1.4)}${P('M-2 18 Q0 28 4 22 Q3 20 1 19Z', '#f4ead8', 0)}</g>`;
const GR = '#b02c28', GRD = '#5e1416', BONE = '#efe4c8', BONED = '#b8a47e';
/* Bandenzeichen: drei Krallen-Risse */
const claw = (x, y, s = 1, rot = 0, c = BONE) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})">${[-3.6, 0, 3.6].map((dx, i) => { const h = i === 1 ? 6 : 4.8; return P(`M${dx - .4} ${-h} Q${dx + 2.6} ${-h * .2} ${dx + .2} ${h} Q${dx - .6} ${h * .1} ${dx - 1.4} ${-h * .7}Z`, c, .7); }).join('')}</g>`;
/* Reißzahn-Kette entlang einer Kurve */
const fangs = (a, c, b, k = 5, s = 1) => { const q = t => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  let o = line(`M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`, '#3a2414', 1.4);
  for(let i = 1; i <= k; i++){ const [x, y] = q(i / (k + 1)), big = i === Math.ceil(k / 2); const w = (big ? 2 : 1.4) * s, h = (big ? 6.5 : 4.4) * s;
    o += P(`M${n(x - w)} ${n(y)} Q${n(x - w * .4)} ${n(y + h * .7)} ${n(x + w * .2)} ${n(y + h)} Q${n(x + w * .5)} ${n(y + h * .5)} ${n(x + w)} ${n(y)}Z`, big ? '#fff6dc' : BONE, .8); }
  return o; };
/* Naht-Stiche */
const stitch = (d, c = '#2a160a', w = 1.1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-dasharray="2 2.2" stroke-linecap="round" opacity=".8"/>`;
/* Gesicht im Halbprofil (Blick nach links): o.jaw, o.nose ('broken'|'hook'|'sharp'), o.mouth ('grin'|'snarl'|'smirk'|'crone'|none),
   o.ec Iris, o.squint (vorderes Auge zu), o.milky (hinteres Auge trüb), o.stub Bartschatten, o.scar, o.lines Falten, o.noMouth */
const face2 = (x, y, r, sk, o = {}) => { const skD = mix(sk, '#4a1a10', .32), j = o.jaw || 1;
  let s = P(`M${x - r * .98} ${y - r * .2} Q${x - r} ${y - r * 1.12} ${x + r * .08} ${y - r * 1.1} Q${x + r * 1.06} ${y - r * 1.02} ${x + r} ${y - r * .05} Q${x + r * (.95 + (j - 1) * .5)} ${y + r * .8} ${x + r * .2} ${y + r * 1.08} Q${x - r * .55 * j} ${y + r * 1.12} ${x - r * .92 * j} ${y + r * .5}Z`, sk, 1.8);
  s += shade(`M${x + r * .45} ${y - r * 1.02} Q${x + r * 1.06} ${y - r * .8} ${x + r} ${y} Q${x + r * .9} ${y + r * .8} ${x + r * .2} ${y + r * 1.06} Q${x + r * .72} ${y + r * .2} ${x + r * .45} ${y - r * 1.02}Z`, skD, .4);
  if(o.stub) s += shade(`M${x - r * .92 * j} ${y + r * .45} Q${x - r * .4} ${y + r * .3} ${x - r * .1} ${y + r * .42} Q${x + r * .5} ${y + r * .3} ${x + r * .92} ${y + r * .3} Q${x + r * .9} ${y + r * .8} ${x + r * .2} ${y + r * 1.06} Q${x - r * .55 * j} ${y + r * 1.1} ${x - r * .92 * j} ${y + r * .45}Z`, o.stub, .5);
  /* Ohr */
  if(!o.noEar) s += P(`M${x + r * .86} ${y - r * .22} Q${x + r * 1.34} ${y - r * .3} ${x + r * 1.16} ${y + r * .3} Q${x + r * 1.04} ${y + r * .46} ${x + r * .86} ${y + r * .32}Z`, sk, 1.3) + line(`M${x + r * .98} ${y - r * .1} Q${x + r * 1.18} ${y - r * .08} ${x + r * 1.04} ${y + r * .22}`, skD, 1);
  /* Augen + Brauen (innen = zwischen den Augen, böse = innen tief) */
  const er = r * .19, e1 = [x - r * .5, y - r * .2], e2 = [x + r * .14, y - r * .18], ec = o.ec || '#5a3a1a';
  const eyeO = (p, closed, milky) => closed ? line(`M${n(p[0] - er * 1.2)} ${n(p[1] + er * .2)} Q${n(p[0])} ${n(p[1] - er * .5)} ${n(p[0] + er * 1.2)} ${n(p[1] + er * .1)}`, OL, 1.6)
    : E(p[0], p[1], er * 1.05, er * .8, '#fff6e4', 1.3) + (milky ? C(p[0] - er * .15, p[1] + er * .05, er * .62, '#c8d0c4', 0) + C(p[0] - er * .2, p[1], er * .25, '#e8eee4', 0)
      : C(p[0] - er * .3, p[1] + er * .05, er * .6, ec, 0) + C(p[0] - er * .36, p[1] + er * .05, er * .28, OL, 0) + C(p[0] - er * .55, p[1] - er * .25, er * .15, '#fff', 0))
      + `<path d="M${n(p[0] - er * 1.1)} ${n(p[1] - er * .1)} Q${n(p[0])} ${n(p[1] - er * .95)} ${n(p[0] + er * 1.1)} ${n(p[1] - er * .2)}" stroke="${OL}" stroke-width="1.4" fill="none"/>`;
  if(o.eyes !== false) s += eyeO(e1, o.squint) + eyeO(e2, false, o.milky);
  const bw = r * (o.bw || .16), bc = o.bc || OL;
  s += `<path d="M${n(e1[0] - er * 1.5)} ${n(e1[1] - er * 1.7)} L${n(e1[0] + er * 1.3)} ${n(e1[1] - er * (o.calm ? 1.4 : .9))}" stroke="${bc}" stroke-width="${n(bw)}" stroke-linecap="round"/>`
    + `<path d="M${n(e2[0] - er * 1.1)} ${n(e2[1] - er * (o.calm ? 1.4 : .95))} L${n(e2[0] + er * 1.6)} ${n(e2[1] - er * 1.9)}" stroke="${bc}" stroke-width="${n(bw)}" stroke-linecap="round"/>`;
  if(o.lines) s += line(`M${n(e2[0] + er * 1.4)} ${n(e2[1] + er * .3)} l${n(er * .9)} ${n(er * .6)} M${n(e2[0] + er * 1.4)} ${n(e2[1] - er * .2)} l${n(er)} ${n(-er * .1)} M${n(x - r * .35)} ${n(y - r * .78)} q${n(r * .3)} ${n(-r * .08)} ${n(r * .6)} 0`, skD, .9, .9);
  /* Nase: mittig zwischen/unter den Augen (nx = Augenmitte), Spitze leicht nach links (Blickrichtung) */
  const N = o.nose || 'sharp', nx = (e1[0] + e2[0]) / 2, nt = y - r * .02;
  if(N === 'hook') s += P(`M${n(nx + r * .04)} ${n(nt)} Q${n(nx - r * .4)} ${n(y + r * .12)} ${n(nx - r * .28)} ${n(y + r * .5)} Q${n(nx - r * .12)} ${n(y + r * .58)} ${n(nx)} ${n(y + r * .44)} Q${n(nx + r * .16)} ${n(y + r * .5)} ${n(nx + r * .2)} ${n(y + r * .34)} Q${n(nx + r * .14)} ${n(y + r * .1)} ${n(nx + r * .04)} ${n(nt)}Z`, sk, 1.3)
    + C(nx - r * .2, y + r * .16, r * .07, mix(sk, '#3a2a10', .45), .6) + line(`M${n(nx - r * .06)} ${n(y + r * .4)} q${n(r * .06)} ${n(r * .04)} ${n(r * .1)} 0`, skD, .8, .8);
  else if(N === 'broken') s += P(`M${n(nx + r * .04)} ${n(nt)} L${n(nx - r * .16)} ${n(y + r * .1)} L${n(nx - r * .06)} ${n(y + r * .18)} L${n(nx - r * .28)} ${n(y + r * .38)} Q${n(nx - r * .02)} ${n(y + r * .52)} ${n(nx + r * .22)} ${n(y + r * .36)} Q${n(nx + r * .16)} ${n(y + r * .1)} ${n(nx + r * .04)} ${n(nt)}Z`, sk, 1.3)
    + line(`M${n(nx - r * .12)} ${n(y + r * .12)} l${n(r * .1)} ${n(r * .06)}`, skD, .9) + line(`M${n(nx - r * .08)} ${n(y + r * .4)} q${n(r * .07)} ${n(r * .05)} ${n(r * .13)} 0`, skD, .8, .8);
  else s += P(`M${n(nx + r * .02)} ${n(nt)} L${n(nx - r * .2)} ${n(y + r * .34)} Q${n(nx - r * .02)} ${n(y + r * .44)} ${n(nx + r * .16)} ${n(y + r * .34)} Q${n(nx + r * .12)} ${n(y + r * .1)} ${n(nx + r * .02)} ${n(nt)}Z`, sk, 1.3)
    + line(`M${n(nx - r * .06)} ${n(y + r * .33)} q${n(r * .05)} ${n(r * .04)} ${n(r * .1)} 0`, skD, .8, .8);
  if(o.scar) s += line(`M${n(e2[0] - er * .2)} ${n(e2[1] - er * 3)} L${n(e2[0] + er * 1.2)} ${n(e2[1] + er * 2.2)}`, '#9a3a2a', 1.3, .9) + line(`M${n(e2[0])} ${n(e2[1] - er * 2)} l${n(er * .9)} ${n(-er * .3)} M${n(e2[0] + er * .6)} ${n(e2[1] + er * .6)} l${n(er * .9)} ${n(-er * .3)}`, '#9a3a2a', .8, .8);
  /* Mund */
  const M = o.noMouth ? '' : o.mouth || 'flat', my = y + r * .62;
  if(M === 'grin') s += P(`M${x - r * .78} ${my - r * .06} Q${x - r * .2} ${my + r * .06} ${x + r * .32} ${my - r * .2} Q${x + r * .1} ${my + r * .3} ${x - r * .3} ${my + r * .26} Q${x - r * .66} ${my + r * .2} ${x - r * .78} ${my - r * .06}Z`, '#4a1a14', 1.3)
    + P(`M${x - r * .7} ${my - r * .02} Q${x - r * .2} ${my + r * .07} ${x + r * .26} ${my - r * .14} L${x + r * .2} ${my + r * .04} Q${x - r * .2} ${my + r * .16} ${x - r * .66} ${my + r * .08}Z`, '#f4ead0', .8) + line(`M${x - r * .36} ${my + r * .02} v${n(r * .12)} M${x - r * .02} ${my - r * .04} v${n(r * .14)}`, OL, .8)
    + P(`M${x - r * .5} ${my + .2} h${n(r * .16)} v${n(r * .1)} h${n(-r * .16)}Z`, '#4a1a14', 0);
  else if(M === 'snarl') s += P(`M${x - r * .74} ${my} Q${x - r * .3} ${my - r * .12} ${x + r * .2} ${my - r * .04} Q${x - r * .2} ${my + r * .2} ${x - r * .74} ${my}Z`, '#4a1a14', 1.3) + line(`M${x - r * .6} ${my} H${x + r * .05}`, '#f4ead0', 1.1);
  else if(M === 'smirk') s += line(`M${x - r * .7} ${my + r * .06} Q${x - r * .3} ${my + r * .1} ${x + r * .08} ${my - r * .12}`, OL, 1.6) + line(`M${x + r * .06} ${my - r * .14} l${n(r * .1)} ${n(-r * .04)}`, OL, 1.2);
  else if(M === 'crone') s += P(`M${x - r * .8} ${my - r * .04} Q${x - r * .2} ${my + r * .14} ${x + r * .3} ${my - r * .12} Q${x - r * .1} ${my + r * .42} ${x - r * .8} ${my - r * .04}Z`, '#3a1010', 1.3)
    + P(`M${x - r * .42} ${my + r * .04} l${n(r * .1)} ${n(r * .2)} l${n(r * .1)} ${n(-r * .18)}Z`, '#e8dcb0', .7) + line(`M${x - r * .9} ${my - r * .2} q${n(-r * .1)} ${n(r * .25)} ${n(r * .02)} ${n(r * .4)}`, skD, 1, .8);
  else if(M === 'flat') s += line(`M${x - r * .7} ${my} Q${x - r * .3} ${my - r * .06} ${x + r * .05} ${my + r * .04}`, OL, 1.6);
  return s;
};
/* Krähenfeder (Spule unten bei x,y, Drehung r) */
const feather = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0 0 Q-4 -8 -2 -18 Q0 -24 2 -18 Q4 -8 0 0Z', '#232030', 1)}${line('M0 -1 Q0 -10 .2 -20', '#6a6a7e', .7)}${line('M-2.6 -10 l1.4 1 M2.4 -12 l-1.4 1', '#0e0c14', .7)}</g>`;
const boot = (x, w, col, cuff) => P(`M${x - w * .5} 136 L${x + w * .5} 136 L${x + w * .55} 147 L${x - w * .9} 147 Q${x - w * 1.05} 142 ${x - w * .5} 141Z`, col, 1.6) + (cuff ? P(`M${x - w * .62} 132 L${x + w * .62} 132 L${x + w * .58} 139 L${x - w * .6} 139Z`, cuff, 1.4) : '') + line(`M${x - w * .85} 145.6 H${x + w * .5}`, '#0a0604', 1.4, .6);

/* ---------------- Poacher Brute: Tank mit Rundschild (Bandenzeichen) und Nagelkeule, Bärenfell-Haube ---------------- */
EBA_ART.poachbrute = (st = {}) => { const id = uid('pbr', st);
  const SK = '#d99872', LE = '#6e4626', FU = '#7a5236';
  const d = defs(lg(id + 'l', '#8e6038', LE, false, '#3a2210') + lg(id + 'fu', '#a27a52', FU, true, '#3e2614') + lg(id + 'wd', '#b88650', '#5c3a1a', false) + lg(id + 'pl', '#a8784a', '#6a4422', false, '#4a2c14')
    + lg(id + 'p', '#5e5248', '#2a2420') + rg(id + 'ir', '#d4d8e0', '#5a5e6a', .35, .3, .8) + lg(id + 'r', '#d0443a', GR, true, GRD));
  /* Bärenfell-Umhang hinter dem Körper */
  const cape = P('M18 58 Q16 92 22 118 L30 110 L36 120 L40 70Z', `url(#${id}fu)`, 2) + P('M102 58 Q106 92 100 120 L92 112 L86 122 L80 70Z', `url(#${id}fu)`, 2);
  const legs = P('M38 108 L34 134 L54 134 L56 110Z', `url(#${id}p)`, 2) + P('M64 110 L66 134 L86 134 L84 108Z', `url(#${id}p)`, 2)
    + line('M36 116 L54 120 M35 124 L54 128 M66 118 L85 114 M66 126 L86 122', '#1e1814', 1.6, .7) + boot(46, 22, '#3a2414', `url(#${id}fu)`) + boot(77, 22, '#3a2414', `url(#${id}fu)`);
  /* Lederwams, Querriemen mit Nieten, karminrote Schärpe mit Bandenzeichen */
  const torso = P('M26 56 Q60 44 94 56 L98 112 Q60 122 22 112Z', `url(#${id}l)`, 2.4) + shade('M82 52 L94 56 L98 112 L84 116Z', '#2a1408', .4)
    + stitch('M40 62 Q38 86 40 104 M80 62 Q82 86 80 104') + line('M30 60 L90 100', OL, 6.4) + line('M30 60 L90 100', '#4a2c16', 4)
    + [[40, 66.6], [55, 76.6], [70, 86.6], [84, 96]].map(([x, y]) => C(x, y, 1.3, '#c8ccd4', .7)).join('')
    + P('M22 98 Q60 108 98 98 L99 112 Q60 122 21 112Z', `url(#${id}r)`, 2) + claw(46, 108, .85, -8) + P('M30 104 L22 128 L30 126 L34 132 L38 108Z', `url(#${id}r)`, 1.6) + line('M28 112 L26 124', GRD, 1, .6)
    + P('M54 100 h12 v12 h-12Z', '#c8a040', 1.5) + P('M57 103 h6 v6 h-6Z', '#6a4a1a', 1);
  /* Bärenfalle am Gürtel (Todes-Teil) */
  const trap = `<g transform="translate(96 112)">${line('M-6 -8 L0 0', '#6a6a72', 1.6)}${C(0, 9, 9, 'none', 0, ` stroke="${OL}" stroke-width="4.4"`)}${C(0, 9, 9, 'none', 0, ' stroke="#9aa0aa" stroke-width="2.2"')}${[...Array(9)].map((_, i) => { const a = i / 9 * Math.PI * 2; return spike(Math.cos(a) * 9, 9 + Math.sin(a) * 9, a * 180 / Math.PI + 180, 4.4, 2.6, '#e0e4ea'); }).join('')}${C(0, 9, 2.4, '#6a6e78', 1)}</g>`;
  /* Kopf: Bärenkopf-Haube mit Schnauze und Zähnen über der Stirn */
  const FL = '#b8946a';
  const mantle = P('M44 28 Q32 38 21 52 Q23 60 29 57 L34 62 L39 55 L45 57 L50 44Z', `url(#${id}fu)`, 2) + P('M74 28 Q88 38 99 52 Q97 60 91 57 L86 62 L81 55 L75 57 L70 44Z', `url(#${id}fu)`, 2)
    + line('M30 48 l4 3 M38 42 l3 4 M90 48 l-3 4 M82 42 l-3 4', '#3e2614', 1, .7);
  /* Bärenfell hängt hinten vom Kopf (hinter dem Kopf), Bärenkopf-Mütze sitzt oben AUF dem Kopf, Stirn darunter frei */
  const peltBack = P('M64 14 Q84 14 88 34 Q88 42 84 46 L80 40 L76 46 L72 34 Q70 24 64 22Z', `url(#${id}fu)`, 2) + line('M78 24 l3 5 M83 32 l2 4', '#3e2614', 1, .6);
  const cap = P('M43 7 Q40 -3 47 -4 Q53 -3 52 4Z', `url(#${id}fu)`, 1.6) + P('M45 3 Q45 -1 47.4 -1 Q49.4 1 49 4Z', '#5a3420', 0)
    + P('M66 4 Q68 -5 74 -3 Q76 3 72 8Z', `url(#${id}fu)`, 1.6)
    + P('M40 25 C35 10 45 1 59 1 C73 1 82 10 78 25 Q59 18 40 25Z', `url(#${id}fu)`, 2)
    + line('M58 5 l-2 4 M65 5 l0 4 M71 8 l1 4 M50 8 l-1 4', '#3e2614', 1, .6) + hl('M48 6 Q57 2 66 3', .14)
    /* Schnauze nach vorn über der Stirn, Oberkiefer-Zähne */
    + P('M48 11 Q36 9 27 13 Q21 16 22 20 Q25 24 31 23 Q39 24 47 22Z', `url(#${id}fu)`, 1.8) + P('M27 15 Q23 17 23 19.6 Q26 22.6 31 21.6 Q33 17 27 15Z', FL, 1)
    + P('M22 15.6 Q21 19 23.6 19.8 Q26 18.8 25.4 15.8 Q23.6 14.4 22 15.6Z', '#1e120a', 1) + teeth(28, 23.4, 16, 4, '#f2ead6', 4)
    + E(45, 13, 1.8, 1.5, '#1e120a', .6) + C(44.6, 12.6, .5, '#fff', 0) + `<path d="M41.6 11 Q44.6 9 47.6 10.6" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  const capShadow = shade('M44 22.6 Q59 17.6 75 22.6 Q59 21.6 44 25.4Z', '#2a1408', .35);
  const head = peltBack + face2(58, 34, 15, SK, {jaw:1.25, nose:'broken', mouth:'grin', stub:'#5a3420', scar:1, ec:'#4a2a1a'}) + capShadow + cap;
  /* Reißzahn-Kette */
  const neck = fangs([46, 50], [60, 62], [74, 50], 5, 1.1);
  /* Rundschild vorne (vordere Hand): Planken, Eisenrand, Buckel, Bandenzeichen rot */
  const SC = [30, 92], SR = 25;
  const shield = `<g>${C(SC[0], SC[1], SR, `url(#${id}pl)`, 2.4)}${line(`M${SC[0] - 13} ${SC[1] - 21} V${SC[1] + 21} M${SC[0]} ${SC[1] - 25} V${SC[1] + 25} M${SC[0] + 13} ${SC[1] - 21} V${SC[1] + 21}`, '#4a2c14', 1.3, .8)}`
    + `${C(SC[0], SC[1], SR - 1.6, 'none', 0, ` stroke="#7a7e88" stroke-width="3.2"`)}${C(SC[0], SC[1], SR - 3.4, 'none', 0, ` stroke="${OL}" stroke-width=".9" opacity=".6"`)}`
    + [0, 60, 120, 180, 240, 300].map(a => C(SC[0] + Math.cos(rad(a)) * (SR - 1.6), SC[1] + Math.sin(rad(a)) * (SR - 1.6), 1.2, '#d4d8e0', .6)).join('')
    + `${P(`M${SC[0] - 13} ${SC[1] - 12} Q${SC[0] + 6} ${SC[1] - 18} ${SC[0] + 14} ${SC[1] + 2} Q${SC[0] + 6} ${SC[1] + 16} ${SC[0] - 12} ${SC[1] + 13} Q${SC[0] - 18} ${SC[1]} ${SC[0] - 13} ${SC[1] - 12}Z`, GR, 1.2, ' opacity=".9"')}`
    + `${claw(SC[0] + 1, SC[1], 1.6, -14)}${C(SC[0] + 10, SC[1] - 12, 4.2, `url(#${id}ir)`, 1.4)}`
    + `${line(`M${SC[0] - 16} ${SC[1] + 6} l8 4 M${SC[0] + 6} ${SC[1] + 18} l3 -6`, '#3a2210', 1.2, .7)}${hl(`M${SC[0] - 19} ${SC[1] - 10} Q${SC[0] - 14} ${SC[1] - 20} ${SC[0] - 4} ${SC[1] - 23}`, .22, 1.3)}</g>`;
  const frontArm = limb('M32 62 Q22 74 26 88', 12, SK) + line('M24 70 l4 2 M23 75 l4 1', '#8a5a3a', 1, .6);
  const shieldGrp = frontArm + shield;
  /* Nagelkeule über der hinteren Schulter */
  const O = [88, 60], hand = [98, 53], R = 13;   /* Keule ganz im viewBox (rechts <=122, oben >=-12), auch für Vorschau-Boxen mit overflow:hidden */
  const club = `<g transform="translate(${hand[0]} ${hand[1]}) rotate(${R})">${P('M-3 10 L-3.8 -26 Q-10 -36 -8 -54 Q0 -70 9 -56 Q12 -36 4.6 -26 L3 10Z', `url(#${id}wd)`, 2)}`
    + `${P('M-4 4 h8 v6 h-8Z', '#3a2414', 1.2)}${line('M-3 -16 L3 -13 M-3 -20 L3 -17', '#3a2414', 1.4)}`
    + [[-7, -40, 180], [-6, -50, 200], [7, -46, 0], [8, -36, -10], [2, -60, -80]].map(([x, y, a]) => spike(x, y, a, 6, 2.2, '#c8ccd4')).join('')
    + `${line('M-1 -6 Q0 -24 -2 -36', '#3a220e', 1, .5)}${hl('M-5 -36 Q-6 -50 0 -60', .22)}</g>`;
  const backArm = limb(`M88 60 Q106 70 ${hand[0]} ${hand[1] + 2}`, 11, SK) + line('M98 68 l3 -3', '#8a5a3a', 1, .6);
  const clubGrp = backArm + EG('eww', club) + fist(hand, R, SK, 1.15) + P(`M94 64 l9 2 l-1 5 l-9 -2Z`, `url(#${id}r)`, 1.2);
  return hsvg(d + gsh(58, 36) + cape + legs + torso + EG('edp', trap, [96, 116]) + EG('ewb', clubGrp, O) + mantle + neck + head + EG('ewo', shieldGrp, [32, 62]));
};
EBA_KEYS.poachbrute = 'b_poachbrute';
EBA_STATES.poachbrute = [['Poacher Brute', {}]];

/* ---------------- Poacher Marksman: Kapuze mit Laubfransen, Langbogen, Köcher, erlegter Fasan am Gürtel ---------------- */
EBA_ART.poacharcher = (st = {}) => { const id = uid('pma', st), aim = st.aim;
  const SK = '#e0a884', CL = '#4e7430', CLD = '#1e3a14';
  const d = defs(lg(id + 'c', '#6a9440', CL, false, CLD) + lg(id + 'h', '#7a5a34', '#3a2410') + lg(id + 'wd', '#b88a50', '#5a3818') + lg(id + 'p', '#6a5038', '#2a2016') + lg(id + 'lj', '#8a6440', '#4a2c16', false)
    + lg(id + 'r', '#d0443a', GR, true, GRD) + glowG(id + 'g', '#ff3a2a', .7));
  /* Köcher auf dem Rücken */
  const quiver = `<g transform="translate(86 70) rotate(22)">${[-4, -1, 2, 5].map((x, i) => line(`M${x} -30 L${x + (i - 1.5) * .6} -42`, '#d8c8a8', 1.4) + P(`M${x + (i - 1.5) * .6 - 2.2} -40 L${x + (i - 1.5) * .6} -48 L${x + (i - 1.5) * .6 + 2.2} -40 L${x + (i - 1.5) * .6} -38Z`, i % 2 ? '#e8e0cc' : GR, .8)).join('')}`
    + `${P('M-8 -32 L8 -32 L6 22 L-6 22Z', `url(#${id}h)`, 1.8)}${line('M-7 -24 H7 M-6 14 H6', '#2a1608', 1.6)}${stitch('M-4 -20 V12')}${claw(1, -4, .7, 0)}</g>`;
  const legs = P('M46 104 L42 134 L56 134 L57 106Z', `url(#${id}p)`, 2) + P('M64 106 L68 134 L82 134 L78 104Z', `url(#${id}p)`, 2)
    + line('M44 118 L56 120 M44 126 L56 128 M66 120 L80 118 M67 128 L81 126', '#3a2a1a', 1.2, .8) + boot(50, 16, '#3a2414', `url(#${id}lj)`) + boot(76, 16, '#3a2414', `url(#${id}lj)`);
  /* Wams + Ghillie-Umhang mit Laubfransen */
  const torso = P('M40 54 Q61 46 82 54 L86 108 Q62 116 38 108Z', `url(#${id}c)`, 2.2) + shade('M74 52 L82 54 L86 108 L76 110Z', CLD, .4)
    + line('M38 94 H86', '#2a1a0e', 3.8) + P('M57 91 h8 v7 h-8Z', '#c8a040', 1.2) + line('M44 60 L80 92', '#3a2410', 3) + stitch('M48 98 L46 108 M74 98 L76 108');
  const ghillie = P('M36 52 Q61 40 86 52 L90 74 L84 70 L82 80 L76 72 L72 80 L66 72 L60 78 L54 70 L48 78 L44 70 L38 76 L34 70Z', `url(#${id}c)`, 2)
    + [[40, 72, 120], [50, 76, 80], [62, 74, 100], [74, 76, 70], [84, 72, 60]].map(([x, y, r], i) => leaf(x, y, r, 1.2, i % 2 ? '#7aa448' : '#a87a2a')).join('');
  /* Fasan am Gürtel (Beute) */
  /* erlegter Hase am Gürtel (kopfüber an den Hinterläufen) */
  const HA = '#a88a6a', HAD = '#6e5640';
  const bird = `<g transform="translate(44 94) rotate(4)">${line('M-3 0 H3', '#3a2410', 2)}${limb('M-1.6 1 L-3 12', 2.4, HA)}${limb('M1.6 1 L3 12', 2.4, HA)}`
    + `${P('M-6 12 Q-7 22 -3 28 Q0 30 3 28 Q7 22 6 12 Q0 9 -6 12Z', HA, 1.4)}${shade('M2 11 Q7 16 5 24 Q3 28 1 29 Q4 20 2 11Z', HAD, .5)}${P('M-2 14 Q0 22 -1 27 Q-3 22 -2 14Z', '#f2ead8', 0, ' opacity=".7"')}`
    + `${P('M-4 27 Q-5 33 0 34 Q5 33 4 27Z', HA, 1.3)}${P('M-3 32 Q-6 40 -4 46 Q-2 46 -1 40 L-.6 33Z', HA, 1.1)}${P('M1 33 Q3 40 3 45 Q5 45 5 39 Q4 34 2.6 32Z', HAD, 1.1)}${C(-1.6, 30.6, .8, OL, 0)}${C(0, 34.4, .7, '#3a2018', 0)}</g>`;
  /* Kopf mit Kapuze */
  const hoodBack = P('M44 40 Q42 12 62 10 Q82 12 80 40 L84 54 Q62 58 40 54Z', `url(#${id}c)`, 2.2);
  const head = face2(60, 34, 12.5, SK, {nose:'sharp', mouth:aim ? 'flat' : 'smirk', ec:'#3a6a2a', squint:aim, stub:'#8a5a3a'})
    + P('M44 36 Q42 12 62 12 Q80 14 78 34 Q74 22 62 21 Q50 22 46 34Z', `url(#${id}c)`, 1.8) + line('M50 18 Q62 14 72 20', CLD, 1.1, .6)
    + P('M70 14 Q86 -4 100 -6 Q90 4 74 20Z', '#e8d8a8', 1.2) + line('M74 18 L96 -4', '#a89060', .8) + line('M80 10 l-2 -4 M86 4 l-2 -4 M90 0 l-1 -4', '#a89060', .7)
    /* Halstuch der Bande */
    + P('M48 44 Q60 52 74 44 L76 50 Q62 58 46 50Z', `url(#${id}r)`, 1.6) + P('M68 50 L76 60 L72 60 L70 54Z', `url(#${id}r)`, 1.2) + claw(56, 49, .5, -80)
    + (aim ? glow(50.5, 30, 5, id + 'g') : '');
  /* Bogen: gesenkt in der vorderen Hand; Quarry: gespannt, Pfeil zielt nach links, roter Ziel-Strahl */
  const bowAt = aim ? [16, 62] : [24, 92], bowS = aim ? 1.08 : 1;
  const bow = `<g transform="translate(${bowAt[0]} ${bowAt[1]}) scale(${bowS})${aim ? '' : ' rotate(-8)'}">${P('M2 -46 Q-18 0 2 46 L5.4 45 Q-12 0 5.4 -45Z', `url(#${id}wd)`, 1.6)}`
    + `${P('M0 -46 l4 -2 l1.6 3 Z M0 46 l4 2 l1.6 -3Z', BONE, .8)}${P('M-5.6 -6 H2 V6 H-5.6Z', '#3a2410', 1)}${line('M-5 -3 H1.6 M-5 0 H1.6 M-5 3 H1.6', '#6a4a2a', .7)}${hl('M-3 -30 Q-10 -14 -9 0', .18)}</g>`;
  const top = [bowAt[0] + 5.2 * bowS - (aim ? 0 : 6.4), bowAt[1] - 45 * bowS], bot = [bowAt[0] + 5.2 * bowS + (aim ? 0 : 6.4), bowAt[1] + 45 * bowS];
  const string = aim ? line(`M${n(top[0])} ${n(top[1])} L56 60 L${n(bot[0])} ${n(bot[1])}`, '#efe6cc', 1.1) : line(`M${n(top[0])} ${n(top[1])} L${n(bot[0])} ${n(bot[1])}`, '#efe6cc', 1.1);
  const arrow = aim ? line('M56 60 H0', OL, 3) + line('M56 60 H0', '#9a7444', 1.6) + P('M-8 60 L1 56.6 L1 63.4Z', '#c8ccd4', 1.1) + P('M56 60 L62 56 L64 56.6 L59 60 L64 63.4 L62 64Z', GR, .9)
    + glow(-4, 60, 9, id + 'g') + `<circle cx="-4" cy="60" r="6.4" fill="none" stroke="#ff3a2a" stroke-width="1.5"/><path d="M-4 50 v5 M-4 65 v5" stroke="#ff3a2a" stroke-width="1.5"/>` : '';
  const bracer = (x, y, rot) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot})">${P('M-4.6 -5 H4.6 V5 H-4.6Z', `url(#${id}lj)`, 1.2)}${line('M-4.6 -1.6 H4.6 M-4.6 1.6 H4.6', '#2a1608', .8)}</g>`;
  const frontArm = aim ? limb(`M44 58 L${bowAt[0] + 6} ${bowAt[1]}`, 7.4, `url(#${id}c)`) + bracer(28, 61, 90) + fist([bowAt[0] + 2, bowAt[1]], 0, SK)
    : limb(`M42 58 Q32 74 ${bowAt[0] + 2} ${bowAt[1]}`, 7.4, `url(#${id}c)`) + bracer(31, 80, 30) + fist([bowAt[0] + 1, bowAt[1]], -8, SK);
  const backArm = aim ? limb('M78 58 Q70 60 58 60', 7.4, `url(#${id}c)`) + fist([56, 60], 90, SK)
    : limb('M80 58 Q90 76 84 90', 7.4, `url(#${id}c)`) + `<g transform="translate(84 92) rotate(-30)">${line('M0 -14 V12', OL, 2.6)}${line('M0 -14 V12', '#9a7444', 1.4)}${P('M-2.2 -14 L0 -19 L2.2 -14Z', '#c8ccd4', .8)}${P('M0 12 l-2.4 4 M0 12 l2.4 4', GR, 0)}${P('M-2.4 8 L0 12 L2.4 8 L2.4 14 L0 11 L-2.4 14Z', GR, .8)}</g>` + C(84, 92, 4.2, SK, 1.4);
  return hsvg(d + gsh(62, 28) + quiver + legs + torso + bird + ghillie + hoodBack + head + backArm + EG('ewf', EG('eww', bow + string) + arrow + frontArm, [42, 58]));
};
EBA_KEYS.poacharcher = 'b_poacharcher';
EBA_STATES.poacharcher = [['Poacher Marksman', {}], ['Quarry: zielt', {aim:1}]];

/* ---------------- Poacher Cutthroat: geduckt, Kapuze, Bandentuch als Maske, zwei Häutemesser, Wurfmesser-Gurt ---------------- */
EBA_ART.poachknife = (st = {}) => { const id = uid('pct', st);
  const SK = '#c8946e', HO = '#4a3a34', HOD = '#1a1210';
  const d = defs(lg(id + 'h', '#6a5650', HO, false, HOD) + lg(id + 'p', '#3a3030', '#161212') + lg(id + 'st', '#f4f7fb', '#8a93a2', false) + lg(id + 'lt', '#7a4a2a', '#3a2010')
    + lg(id + 'r', '#d0443a', GR, true, GRD) + glowG(id + 'y', '#ffc83a', .55));
  const legs = P('M40 104 L24 122 L32 134 L46 134 L40 124 L54 108Z', `url(#${id}p)`, 2) + P('M66 106 L88 120 L84 134 L96 134 L100 118 L78 102Z', `url(#${id}p)`, 2)
    + line('M30 122 L42 114 M86 118 L96 124', '#3a2e2a', 1.4, .8) + boot(38, 16, '#241614', `url(#${id}lt)`) + boot(91, 16, '#241614', `url(#${id}lt)`);
  /* Lederweste mit Wurfmesser-Gurt, Felle am Gürtel */
  const torso = P('M36 58 Q60 50 84 58 L86 106 Q62 112 36 106Z', `url(#${id}h)`, 2.2) + shade('M76 56 L84 58 L86 106 L78 108Z', HOD, .4)
    + line('M40 60 L82 96', OL, 6) + line('M40 60 L82 96', '#5a3418', 4)
    + [[50, 68.6], [60, 77], [70, 85.6]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(40)">${P('M-1.6 -2 L1.6 -2 L1.2 -9 L0 -12 L-1.2 -9Z', `url(#${id}st)`, .8)}${P('M-1.4 -2 h2.8 v4 h-2.8Z', '#2a1a10', .6)}</g>`).join('')
    + line('M36 96 H86', '#1a0e0a', 3.4) + C(62, 96, 2.8, '#9aa0aa', 1) + pelt(80, 96, .85, '#d87a2a') + pelt(72, 98, .7, '#8a6a4a') + pelt(44, 98, .7, '#e8e0d0');
  /* Kapuze mit zerfranstem Saum */
  const hood = P('M38 42 Q38 10 62 10 Q84 12 84 42 L90 60 L84 56 L80 62 L74 56 Q62 62 50 56 L44 62 L40 56 L34 60Z', `url(#${id}h)`, 2.2);
  const head = hood + glow(52, 32, 10, id + 'y') + face2(58, 34, 12.5, SK, {ec:'#e8b83a', noMouth:1, nose:'sharp', bw:.2})
    /* Bandentuch als Maske */
    + P('M44 36 Q58 44 72 36 L73 48 Q66 54 58 54 Q50 54 44 48Z', `url(#${id}r)`, 1.6) + P('M70 44 L80 52 L76 54 L72 50Z', `url(#${id}r)`, 1.2) + claw(56, 46, .6, -80) + line('M46 38 Q58 45 71 38', '#e8685a', .8, .5)
    + P('M40 28 Q60 16 82 28 L82 22 Q60 8 38 22Z', `url(#${id}h)`, 1.4) + hl('M44 18 Q56 12 70 14', .16);
  /* zwei Häutemesser, umgekehrt gegriffen */
  const knife = (at, rot, flip) => `<g transform="translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${flip} 1)">${P('M-2.4 -7 L-2.4 9 L2.4 9 L2.4 -7Z', `url(#${id}lt)`, 1.2)}${line('M-2.4 -3 H2.4 M-2.4 1 H2.4 M-2.4 5 H2.4', '#1a0e06', .7)}${P('M-5 9 H5 V11.6 H-5Z', '#9aa0aa', 1)}`
    + `${P('M-3 11.6 Q-16 22 -11 42 Q-8 36 -4 32 Q-2 24 3 11.6Z', `url(#${id}st)`, 1.4)}${line('M-2 14 Q-8 24 -8 34', '#7a8290', .7, .7)}${hl('M-6 18 Q-11 26 -10 36', .3)}${P('M-10 38 L-11 42 L-8 39Z', '#8a2a20', 0)}</g>`;
  const fa = [26, 82], ba = [94, 80];
  const wrap2 = (p, r) => `<g transform="translate(${p[0]} ${p[1]}) rotate(${r})">${P('M-4 -3.4 H4 V3.4 H-4Z', `url(#${id}lt)`, 1)}</g>`;
  const backArm = limb(`M80 62 Q96 68 ${ba[0]} ${ba[1]}`, 7, `url(#${id}h)`) + wrap2([90, 72], 60);
  const frontArm = limb(`M42 62 Q28 70 ${fa[0]} ${fa[1]}`, 7, `url(#${id}h)`) + wrap2([32, 72], -60);
  return hsvg(d + gsh(62, 36) + legs + EG('ewb', backArm + knife(ba, 20, -1) + fist(ba, 0, SK), [80, 62]) + torso + head + EG('ewf', frontArm + EG('eww', knife(fa, -20, 1)) + fist(fa, 0, SK), [42, 62]));
};
EBA_KEYS.poachknife = 'b_poachknife';
EBA_STATES.poachknife = [['Poacher Cutthroat', {}]];

/* ---------------- Poacher Hedge-Witch: gebeugte Alte, Federkapuze, Hirschschädel-Stab mit Amuletten, grüne Hexenflamme ---------------- */
EBA_ART.poachhex = (st = {}) => { const id = uid('phw', st);
  const SK = '#d4b494', SH = '#5e3a5e', SHD = '#24102a', G = '#8aff5a';
  const d = defs(lg(id + 's', '#7e5480', SH, false, SHD) + lg(id + 'sk', '#6e6446', '#3a3222', true, '#241e14') + lg(id + 'wd', '#8a6a4a', '#3a2818', false) + lg(id + 'bn', '#fbf2dc', BONED)
    + lg(id + 'r', '#d0443a', GR, true, GRD) + glowG(id + 'g', G, .8) + lg(id + 'hr', '#e4e4dc', '#9a9a92'));
  /* Rock mit Fell-Flicken und Saum */
  const skirt = P('M34 84 Q60 76 88 84 L96 138 Q90 142 84 138 Q78 144 70 140 Q62 146 54 140 Q46 144 40 139 Q32 142 26 138Z', `url(#${id}sk)`, 2.2)
    + P('M40 102 h14 l-2 12 h-12Z', '#8a5a2a', 1.2) + stitch('M40 102 h14 l-2 12 h-12Z', '#e8d8a8', .8) + P('M68 112 h13 l1 11 h-14Z', '#4a5a2a', 1.2) + stitch('M68 112 h13 l1 11 h-14Z', '#e8d8a8', .8)
    + pelt(56, 116, .8, '#a8682a') + shade('M78 84 L88 84 L96 138 L86 140Z', '#000', .25);
  const feet = P('M44 136 Q34 138 32 146 L50 146 L52 138Z', '#3a2818', 1.6) + P('M70 138 L72 146 L88 146 Q88 140 82 136Z', '#3a2818', 1.6);
  /* Schultertuch (Federn) + Bandenschärpe */
  const shawl = P('M30 56 Q60 42 90 56 L92 92 L84 86 L78 96 L70 88 L60 98 L50 88 L42 96 L36 86 L28 92Z', `url(#${id}s)`, 2.2) + line('M44 58 L40 84 M60 54 L60 86 M76 58 L80 84', SHD, 1.2, .5)
    + [[36, 60, 200], [44, 54, 230], [80, 54, 300], [88, 60, 330]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${P('M0 0 Q4 -3 12 0 Q4 3 0 0Z', '#1e1a26', .8)}${line('M1 0 H11', '#4a4a5a', .5)}</g>`).join('')
    + P('M32 80 Q60 90 90 78 L92 86 Q60 98 30 88Z', `url(#${id}r)`, 1.6) + claw(66, 87, .55, -84) + P('M84 84 L90 100 L86 100 L84 90Z', `url(#${id}r)`, 1.2)
    /* Strohpuppe und Knochen am Gürtel */
    + `<g transform="translate(46 92)">${line('M0 0 V6', '#3a2410', 1)}${C(0, 9, 3, '#c8a860', 1)}${P('M-1.6 11 L-4 22 L4 22 L1.6 11Z', '#c8a860', 1)}${line('M-5 14 H5', '#a8884a', 1.6)}${line('M-1.4 8.6 h.6 M1 8.6 h.6', OL, .8)}${line('M-1 16 L1 18 M1 16 L-1 18', GR, .8)}</g>`
    + `<g transform="translate(80 94) rotate(-10)">${line('M0 0 V8', '#3a2410', 1)}${P('M-1.4 8 L1.4 8 L1.2 18 L-1.2 18Z', BONE, .8)}${C(-1.4, 8.4, 1.6, BONE, .7)}${C(1.4, 8.4, 1.6, BONE, .7)}${C(-1.4, 18, 1.6, BONE, .7)}${C(1.4, 18, 1.6, BONE, .7)}</g>`;
  /* Kopf: Hakennase, trübes Auge, Zahnlücken-Grinsen, Haarsträhnen, Kapuze mit Federn */
  const hair = P('M40 30 Q34 46 38 60 L42 50 L44 58 L46 42Z', `url(#${id}hr)`, 1.4) + P('M70 30 Q80 42 78 56 L74 48 L72 56 L68 40Z', `url(#${id}hr)`, 1.4);
  const head = hair + face2(54, 34, 13, SK, {ec:'#6aff4a', nose:'hook', mouth:'crone', milky:1, lines:1, bc:'#8a8a84', bw:.18})
    + feather(70, 14, 28, 1.1) + feather(64, 10, 6, 1) + feather(74, 22, 52, .9) + P('M36 32 Q34 8 56 6 Q78 8 76 32 Q78 44 74 50 Q72 30 60 20 Q46 18 38 34Z', `url(#${id}s)`, 2) + C(37, 40, 1.4, '#7a5a3a', .6);
  /* Stab mit Hirschschädel und Geweih, Amulette */
  const sx = 18;
  const staff = P(`M${sx - 2.6} 146 Q${sx - 4} 90 ${sx - 2} 34 L${sx + 2} 34 Q${sx} 90 ${sx + 2.6} 146Z`, `url(#${id}wd)`, 1.6) + line(`M${sx - 1} 60 l2 4 M${sx - 1} 100 l2 -3`, '#2a1808', 1)
    + glow(sx, 18, 18, id + 'g') + P(`M${sx - 8} 14 Q${sx - 9} 4 ${sx} 3 Q${sx + 9} 4 ${sx + 8} 14 L${sx + 4} 30 Q${sx} 32 ${sx - 4} 30Z`, `url(#${id}bn)`, 1.5)
    + E(sx - 3.4, 13, 2.4, 2.8, '#1a0a0a', 0) + E(sx + 3.4, 13, 2.4, 2.8, '#1a0a0a', 0) + C(sx - 3.4, 13.4, 1.1, G, 0) + C(sx + 3.4, 13.4, 1.1, G, 0) + line(`M${sx - 1.4} 22 L${sx - .4} 26 M${sx + 1.4} 22 L${sx + .4} 26`, '#5a4a30', 1)
    + line(`M${sx} 4 V10`, '#b8a47e', .8)
    + limb(`M${sx - 6} 6 L${sx - 14} -4 L${sx - 22} -3 M${sx - 14} -4 L${sx - 15} -12 M${sx - 10} 1 L${sx - 7} -7`, 2.2, '#ece0c4') + limb(`M${sx + 6} 6 L${sx + 14} -4 L${sx + 22} -3 M${sx + 14} -4 L${sx + 15} -12 M${sx + 10} 1 L${sx + 7} -7`, 2.2, '#ece0c4')
    + line(`M${sx - 3} 34 L${sx - 7} 50 M${sx + 3} 34 L${sx + 7} 46`, '#5a4a2a', 1) + P(`M${sx - 9} 50 L${sx - 5} 50 L${sx - 7} 58Z`, BONE, .8) + C(sx + 7, 48, 2.2, GR, .8)
    + P(`M${sx - 4} 34 h8 v4 h-8Z`, GR, 1) + line(`M${sx + 2} 38 l2 8`, GR, 1.4);
  const frontArm = limb(`M36 62 Q26 66 ${sx + 2} 70`, 7, `url(#${id}s)`) + fist([sx, 70], 0, SK);
  /* hintere Hand: Hexenflamme mit Rune */
  const backArm = limb('M84 62 Q100 58 102 46', 7, `url(#${id}s)`) + glow(104, 34, 16, id + 'g')
    + P('M97 38 Q98 24 103 30 Q104 18 109 30 Q113 22 112 36 Q112 44 104 45 Q97 45 97 38Z', G, 1.2) + P('M101 38 Q102 32 104 34 Q106 28 108 36 Q108 41 104 41 Q101 41 101 38Z', '#e8ffc8', 0)
    + spark(96, 22, 2.6, G) + spark(112, 16, 2, '#d8ffb0') + P('M98 46 q3 -4 6 -2 l4 -2 q2 2 -1 5 q-4 3 -9 -1Z', SK, 1.3) + line('M100 44 l-1 -2 M103 43 l-1 -3', OL, .8);
  return hsvg(d + gsh(58, 32) + skirt + feet + backArm + shawl + head + EG('ewf', EG('eww', staff) + frontArm, [36, 62]));
};
EBA_KEYS.poachhex = 'b_poachhex';
EBA_STATES.poachhex = [['Poacher Hedge-Witch', {}]];

/* =============== 7. Master of the House + Candle Imp =============== */
const MANOR = {'#c8d6ff':'#e4d8f2', '#6a8ad8':'#8a74b4', '#2a3a7a':'#3a2456', '#7a8ac8':'#76609a', '#243066':'#281a40', '#3a3a8a':'#8a1a2e', '#141440':'#2a060e',
  '#8ae8ff':'#ffd27a', '#3a8ad8':'#c8701a', '#cff6ff':'#fff2c8', '#b8ccff':'#e8d8ff', '#9ab8ff':'#c8b0e8', '#b8d8ff':'#d8c8f0', '#141436':'#1a0e2a', '#1a1a3a':'#1a0e2a', '#2a2a5a':'#3a2a4a', '#a8b4c8':'#c8bca8'};
EBA_ART.masterhouse = (st = {}) => { const id = uid('mh', st), ph = st.phase, cand = st.candle;
  const base = typeof EBA_ART.phantomduel === 'function' ? reid(EBA_ART.phantomduel(ph ? {phase:1} : {}), id) : svg(170, 216, '');
  const s = recolor(base, MANOR);
  const dd = defs(lg(id + 'gd', '#ffe58a', '#a8701a') + glowG(id + 'cf', '#ffb02a', .8) + lg(id + 'lc', '#ffffff', '#d8d0e0'));
  /* Spitzen-Jabot, Epauletten, Kette mit Hausschlüssel */
  const op = ph ? ' opacity=".6"' : '';
  const extra = `<g${op}>${P('M78 66 Q84 62 90 66 L94 74 L88 72 L92 82 L84 78 L80 86 L78 76 L72 80 L76 70Z', `url(#${id}lc)`, 1.6)}`
    + `${P('M58 70 Q66 62 76 68 L74 76 Q64 74 58 78Z', `url(#${id}gd)`, 1.6)}${line('M60 78 l0 5 M64 77 l0 6 M68 76 l0 6 M72 76 l0 5', '#c8901e', 1.4)}`
    + `${P('M94 68 Q104 62 112 70 L112 78 Q104 74 96 76Z', `url(#${id}gd)`, 1.6)}`
    + `<path d="M66 128 Q84 140 104 128" stroke="${OL}" stroke-width="3" fill="none"/><path d="M66 128 Q84 140 104 128" stroke="#f2c23a" stroke-width="1.6" fill="none" stroke-dasharray="2.4 1.4"/>`
    + `<g transform="translate(86 136) rotate(20)">${C(0, 0, 3.4, 'none', 0, ` stroke="${OL}" stroke-width="3"`)}${C(0, 0, 3.4, 'none', 0, ' stroke="#f2c23a" stroke-width="1.6"')}${P('M-1.2 3 L1.2 3 L1.2 14 L4 14 L4 16.4 L1.2 16.4 L1.2 18 L-1.2 18Z', `url(#${id}gd)`, 1)}</g></g>`;
  /* Phantom-Runde verlängert: zwei Kerzenflammen kreisen um ihn (solange ein Candle Imp brennt) */
  const flames = cand ? [[40, 60], [140, 150]].map(([x, y]) => glow(x, y, 16, id + 'cf') + P(`M${x} ${y - 12} Q${x - 7} ${y - 2} ${x - 4} ${y + 4} Q${x} ${y + 8} ${x + 4} ${y + 4} Q${x + 7} ${y - 2} ${x} ${y - 12}Z`, '#ffb02a', 1.3) + P(`M${x} ${y - 5} Q${x - 3} ${y + 1} ${x} ${y + 4} Q${x + 3} ${y + 1} ${x} ${y - 5}Z`, '#fff2a0', 0)).join('')
    + `<ellipse cx="88" cy="110" rx="62" ry="70" fill="none" stroke="#ffd27a" stroke-width="1.4" stroke-dasharray="3 7" opacity=".6"/>` : '';
  return wrap(s, dd, extra + flames);
};
EBA_KEYS.masterhouse = 'masterhouse'; EVA_OLD.masterhouse = 'phantom'; EVA_NEWKEY.masterhouse = 'efk2 master: SVG-Variante von phantom (Manor)';
EBA_STATES.masterhouse = [['Exposed', {}], ['Phantom', {phase:1}], ['Phantom 2 Runden (Kerze brennt)', {phase:1, candle:1}]];

EBA_ART.candleimp = (st = {}) => { const id = uid('ci', st), out = st.out;
  const WX = out ? '#c8c4d0' : '#f4e4c0', WXD = out ? '#6a6878' : '#b8945a';
  const d = defs(lg(id + 'w', lt(WX, .2), WX, false, WXD) + lg(id + 'wg', '#6a2a3a', '#2a0a14') + glowG(id + 'fg', '#ffb02a', .85) + glowG(id + 'eg', out ? '#8a8aa0' : '#ffd23a', .8) + lg(id + 'gd', '#e8c060', '#8a6014'));
  const wing = flip => `<g transform="translate(56 66) scale(${flip} 1)">${P('M0 0 Q18 -24 40 -18 L34 -10 L40 -2 L30 0 L32 8 L18 4 Q8 8 0 6Z', `url(#${id}wg)`, 1.8)}${line('M4 2 L36 -14 M6 4 L32 0', '#8a3a4a', 1, .6)}</g>`;
  /* Wachskörper mit Tropfen, Kerzenteller als Gürtel */
  const body = P('M40 50 L72 50 L74 96 Q56 104 38 96Z', `url(#${id}w)`, 2.2) + P('M40 50 Q44 58 46 52 Q48 64 52 54 Q56 58 60 52 Q64 66 66 52 Q70 58 72 50Z', WX, 1.4)
    + P('M44 60 Q46 74 44 80 Q41 76 42 62Z', lt(WX, .3), 1, ' opacity=".9"') + P('M68 58 Q70 70 68 74 Q66 70 66 60Z', lt(WX, .3), 1, ' opacity=".9"')
    + P('M32 94 Q56 88 80 94 L78 100 Q56 106 34 100Z', `url(#${id}gd)`, 1.8) + P('M76 96 Q90 92 92 100 Q90 108 80 104', 'none', 2) + line('M76 96 Q90 92 92 100 Q90 108 80 104', '#e8c060', 1.4);
  const face = glow(50, 70, 7, id + 'eg') + glow(64, 70, 7, id + 'eg') + E(50, 70, 3.4, 2.6, out ? '#9a9ab0' : '#ffd23a', 1) + E(64, 70, 3.4, 2.6, out ? '#9a9ab0' : '#ffd23a', 1)
    + C(49, 70, 1, OL, 0) + C(63, 70, 1, OL, 0) + `<path d="M46 64 L54 67 M68 64 L60 67" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`
    + (out ? `<path d="M50 84 Q57 80 64 84" stroke="${OL}" stroke-width="1.8" fill="none"/>` : `<path d="M48 80 Q57 88 66 80" stroke="${OL}" stroke-width="1.8" fill="#4a1410"/>` + teeth(51, 80, 12, 3, '#fff4e0', 3))
    + P('M40 52 L34 40 L46 48Z', WXD, 1.4) + P('M72 52 L78 40 L66 48Z', WXD, 1.4);
  const wick = line('M56 50 Q55 44 57 40', '#2a1a10', 2);
  const flame = out ? [0, 1, 2].map(i => `<path d="M57 ${38 - i * 10} q${6 - i * 2} -4 0 -9 q-6 -4 1 -9" stroke="#b8b8c8" stroke-width="${2.4 - i * .5}" fill="none" opacity="${.8 - i * .2}" stroke-linecap="round"/>`).join('')
    : glow(57, 28, 22, id + 'fg') + P('M57 8 Q46 24 50 34 Q54 42 57 42 Q62 42 64 34 Q68 24 57 8Z', '#ff9a1a', 1.6) + P('M57 20 Q52 30 54 36 Q57 40 60 36 Q62 30 57 20Z', '#fff2a0', 0);
  const arms = limb('M40 74 Q30 78 28 70', 3.6, WXD) + limb('M72 74 Q82 80 84 72', 3.6, WXD) + C(28, 69, 3, WX, 1.2) + C(84, 71, 3, WX, 1.2);
  return svg(112, 124, d + shadow(56, 118, 20, 3) + wing(-1) + wing(1) + body + arms + face + wick + flame);
};
EBA_KEYS.candleimp = 'candleimp'; EVA_OLD.candleimp = 'imp'; EVA_NEWKEY.candleimp = 'candleimp (e.key bei efk candle umstellen)';
EBA_STATES.candleimp = [['Candle Imp (brennt)', {}], ['erloschen', {out:1}]];

/* =============== 8. Hired Blades: Geldbeutel am Biom-Elite =============== */
/* Anker je Elite (x, y, Maßstab) – Gürtel/Hüfte; Fallback unten links */
const PURSE_AT = {cactuswarlord:[124, 172, 1.6], miragedjinn:[110, 122, 1.4], scarabqueen:[104, 190, 1.4], colossalworm:[128, 152, 1.6]};
const purse = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${line('M-6 -16 Q0 -22 6 -16', '#3a2010', 2)}${P('M-4 -12 Q-14 -4 -13 8 Q-10 20 0 20 Q10 20 13 8 Q14 -4 4 -12Z', `url(#${id}pu)`, 1.8)}`
  + `${P('M-5 -13 L5 -13 L4 -9 L-4 -9Z', '#5a3418', 1.2)}${line('M-6 -11 Q-10 -18 -4 -20 M6 -11 Q10 -18 4 -20', '#c8901e', 1.2)}${C(0, 4, 4.6, `url(#${id}co)`, 1.2)}${line('M-1.4 2 h2.8 M-1.4 6 h2.8', '#a8701a', .9)}`
  + `${C(-6, -14, 3, `url(#${id}co)`, 1)}${C(5, -15, 2.6, `url(#${id}co)`, 1)}${hl('M-9 0 Q-9 -6 -5 -9', .3)}</g>`;
const evPurse = (s, elk, desperate) => { const [x, y, k] = PURSE_AT[elk] || [40, 180, 1], id = 'hb' + elk + (desperate ? 'd' : 'p');
  const dd = defs(lg(id + 'pu', '#b8844a', '#5a3214') + rg(id + 'co', '#fff2a0', '#c8901e', .4, .35, .8) + glowG(id + 'rg', '#ff3a1a', .32));
  const vb = (s.match(/viewBox="([^"]+)"/) || [])[1].split(' ').map(Number), gy = vb[1] + vb[3] - 10, cx = vb[0] + vb[2] / 2;
  if(!desperate) return wrap(s, dd, purse(id, x, y, k));
  /* Desperate: Beutel weg (abgerissene Schnur), Münzen verstreut, rote Wut-Aura */
  const cut = `<g transform="translate(${x} ${y - 16 * k}) scale(${k})">${line('M-6 0 Q0 -6 6 0 L8 6 M-6 0 L-7 5', '#3a2010', 2)}</g>`;
  const coins = [[-46, 2], [-30, 6], [44, 4], [56, 0], [-58, 6]].map(([dx, dy]) => E(cx + dx, gy + dy, 4, 2, `url(#${id}co)`, 1.1)).join('');
  return wrap(s, dd + glow(cx, gy - vb[3] * .45, vb[3] * .55, id + 'rg'), cut + coins);
};
EBA.evPurse = evPurse;
for(const el of Object.keys(PURSE_AT)){
  const nm = 'hired_' + el;
  EBA_ART[nm] = (st = {}) => typeof EBA_ART[el] === 'function' ? evPurse(EBA_ART[el](el === 'cactuswarlord' ? {th:2} : {}), el, st.desperate) : svg(170, 216, '');
  EVA_OLD[nm] = 'b_' + el; EBA_STATES[nm] = [['Well Paid (Beutel)', {}], ['Desperate (Beutel weg)', {desperate:1}]];
}

/* =============== Herald of the Crown (Malgraths Imp mit Fanfare + Wappenrock) =============== */
EBA_ART.herald = (st = {}) => { const id = uid('hc', st);
  const base = typeof EBA_ART.imp === 'function' ? reid(EBA_ART.imp({}), id) : svg(120, 124, '');
  const dd = defs(lg(id + 'gd', '#ffe58a', '#a8701a') + lg(id + 'tb', '#7a2ab0', '#3a0e5a') + glowG(id + 'cg', '#ffd23a', .5));
  /* Wappenrock mit Kronen-Wappen */
  const tabard = P('M48 58 Q60 52 72 58 L70 90 L60 96 L50 90Z', `url(#${id}tb)`, 1.8) + line('M50 62 L70 62', '#f2c23a', 1.4) + P('M54 74 L54 68 L57 71 L60 66 L63 71 L66 68 L66 74Z', `url(#${id}gd)`, 1);
  const crown = `<g transform="translate(60 22)">${P('M-9 2 L-10 -8 L-5 -3 L0 -10 L5 -3 L10 -8 L9 2Z', `url(#${id}gd)`, 1.4)}${C(0, -2, 1.6, '#e8302a', .6)}</g>`;
  /* Fanfare (gehalten in der vorderen Klaue) mit Banner */
  const horn = `<g transform="translate(30 60) rotate(-35)">${glow(-2, -46, 12, id + 'cg')}${P('M-1.6 6 L-1.6 -36 L1.6 -36 L1.6 6Z', `url(#${id}gd)`, 1.2)}${P('M-2 -36 L-8 -48 L8 -48 L2 -36Z', `url(#${id}gd)`, 1.4)}${E(0, -48, 8, 2.4, '#8a5a10', 1.2)}`
    + `${P('M1.6 -30 L18 -30 L18 -12 L10 -16 L1.6 -12Z', `url(#${id}tb)`, 1.3)}${P('M6 -22 L6 -26 L8 -24 L10 -27 L12 -24 L14 -26 L14 -22Z', `url(#${id}gd)`, .8)}</g>` + C(30, 60, 3.6, '#3a1a5a', 1.2);
  return wrap(base, dd, tabard + crown + horn);
};
EBA_KEYS.herald = 'herald'; EVA_OLD.herald = 'imp'; EVA_NEWKEY.herald = 'herald (x.herald: Imp von Malgrath)';
EBA_STATES.herald = [['Herald of the Crown', {}]];
})();
