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
    + P('M140 176 Q144 164 148 172 Q152 160 156 174Z', '#ffb02a', 1.2) + P('M144 176 Q147 168 150 174Z', '#fff2a0', 0);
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
/* 06.12.: Arme/Waffen als Gruppen .ewf/.ewb (Drehpunkt), Waffe .eww, Todes-Teil .edp – Angriffs-/Todes-Animation in c30/enemyfx.js */
const EG = (c, b, p) => EA2.grp(c, b, p);
const VB = '-2 -12 124 162';
const hsvg = body => svg(124, 150, body, VB);
const gsh = (cx = 60, rx = 30) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5.5" fill="#000" opacity=".38"/>`;
/* Gesicht (Blick nach links): Ohr rechts, Nase links */
const face = (id, x, y, r, sk, o = {}) => { const skD = mix(sk, '#5a2a1a', .3);
  return P(`M${x - r} ${y - r * .2} Q${x - r} ${y - r * 1.1} ${x} ${y - r * 1.1} Q${x + r} ${y - r * 1.1} ${x + r} ${y - r * .1} Q${x + r * .9} ${y + r * .9} ${x} ${y + r} Q${x - r * .8} ${y + r * .9} ${x - r} ${y - r * .2}Z`, sk, 1.8)
    + P(`M${x + r * .85} ${y - r * .2} Q${x + r * 1.3} ${y - r * .2} ${x + r * 1.1} ${y + r * .3} Q${x + r} ${y + r * .4} ${x + r * .85} ${y + r * .3}Z`, skD, 1.3)
    + shade(`M${x + r * .5} ${y - r} Q${x + r} ${y - r * .6} ${x + r * .9} ${y + r * .4} Q${x + r * .6} ${y + r * .9} ${x + r * .2} ${y + r} Q${x + r * .7} ${y} ${x + r * .5} ${y - r}Z`, skD, .35)
    + (o.mask ? '' : P(`M${x - r * .78} ${y - r * .05} L${x - r * 1.18} ${y + r * .3} L${x - r * .72} ${y + r * .36}Z`, skD, 1.2))
    + (o.eyes === false ? '' : eye(x - r * .48, y - r * .26, r * .2, o.ec || '#5a3a1a', true) + eye(x + r * .12, y - r * .24, r * .2, o.ec || '#5a3a1a', true))
    + (o.mask || o.noMouth ? '' : line(`M${x - r * .6} ${y + r * .58} Q${x - r * .3} ${y + r * .5} ${x - r * .05} ${y + r * .62}`, OL, 1.6));
};
const boots = (x1, x2, col = '#3a2414') => P(`M${x1 - 10} 138 L${x1 + 6} 138 L${x1 + 6} 147 L${x1 - 12} 147Z`, col, 1.6) + P(`M${x2 - 8} 138 L${x2 + 8} 138 L${x2 + 9} 147 L${x2 - 9} 147Z`, col, 1.6);
const pelt = (x, y, s, col = '#c8782a') => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0 Q-4 10 -2 22 Q0 28 4 22 Q6 10 4 0Z', col, 1.4)}${P('M-2 18 Q0 28 4 22 Q3 20 1 19Z', '#f4ead8', 0)}</g>`;

EBA_ART.poachbrute = (st = {}) => { const id = uid('pbr', st);
  const SK = '#d89a76', TU = '#6a4a2a', FU = '#8a6a4a';
  const d = defs(lg(id + 't', '#8a6038', TU, false, '#3a2410') + lg(id + 'fu', '#b4946a', FU, true, '#4a3420') + lg(id + 'wd', '#a87a46', '#5a3818', false) + lg(id + 'p', '#5a5048', '#2a2420') + lg(id + 'st', '#c8ccd4', '#5a5e6a'));
  const legs = P('M36 104 L34 140 L52 140 L54 106Z', `url(#${id}p)`, 2) + P('M64 106 L68 140 L86 140 L84 104Z', `url(#${id}p)`, 2) + boots(40, 76);
  const torso = P('M24 54 Q60 40 96 54 L98 108 Q60 118 22 108Z', `url(#${id}t)`, 2.4) + line('M22 96 H98', '#2a1408', 4) + C(60, 96, 3.6, '#c8a040', 1.2) + shade('M84 50 L96 54 L98 108 L86 110Z', '#2a1408', .4);
  /* Fellumhang über den Schultern mit Wolfskopf */
  const fur = P('M20 60 Q24 40 60 38 Q96 40 100 60 L94 70 L88 62 L80 72 L70 62 L60 72 L50 62 L40 72 L32 62 L26 70Z', `url(#${id}fu)`, 2) + P('M84 40 Q96 30 104 38 L108 34 L108 44 Q106 52 96 52Z', `url(#${id}fu)`, 1.8) + E(98, 42, 1.6, 1.2, OL, 0);
  /* Bärenfalle am Gürtel */
  const trap = `<g transform="translate(96 108)">${line('M-8 -12 L0 -2', '#6a6a72', 1.6)}${C(0, 6, 9, 'none', 0, ` stroke="${OL}" stroke-width="4"`)}${C(0, 6, 9, 'none', 0, ' stroke="#9aa0aa" stroke-width="2"')}${[...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2; return spike(Math.cos(a) * 9, 6 + Math.sin(a) * 9, a * 180 / Math.PI + 180, 4, 2.6, '#d8dce4'); }).join('')}</g>`;
  const head = face(id, 58, 28, 17, SK, {ec:'#4a2a1a'}) + P('M44 36 Q50 50 60 47 Q70 46 74 36 Q66 42 58 42 Q50 42 44 36Z', '#5a3a22', 0, ' opacity=".55"') + P('M43 24 Q44 10 58 10 Q72 10 73 22 L70 18 Q58 14 46 20Z', '#3a2414', 1.4) /* Kopftuch */
    + `<path d="M44 34 Q50 46 60 44 Q68 44 72 36" fill="none" stroke="#3a2414" stroke-width="3" stroke-dasharray="1 2.4"/>` + line('M66 22 l4 8', '#a84a3a', 1.4, .8);
  /* Keule beidhändig, Kopf schräg nach vorn oben */
  const O = [80, 110], R = -38, f1 = pt(O, R, 12), f2 = pt(O, R, 32);
  const club = `<g transform="translate(${O[0]} ${O[1]}) rotate(${R})">${P('M-3.4 8 L-4.2 -50 Q-10 -60 -8 -82 Q0 -98 9 -84 Q12 -62 5 -50 L3.4 8Z', `url(#${id}wd)`, 2)}`
    + [[-4, -70], [5, -78], [3, -60], [-5, -84]].map(([x, y]) => spike(x, y, x < 0 ? 180 : 0, 5, 2.6, '#c8ccd4')).join('') + `${line('M-1 -20 Q0 -40 -2 -56', '#3a220e', 1, .5)}${hl('M-6 -64 Q-6 -80 0 -88', .3)}</g>`;
  const backArm = limb(`M88 60 Q100 84 ${n(f1[0] + 2)} ${n(f1[1])}`, 10, SK);
  const frontArm = limb(`M30 62 Q24 84 ${n(f2[0] - 2)} ${n(f2[1] + 2)}`, 11, SK) + line('M26 70 l3 3', mix(SK, '#000', .3), 1.2, .6);
  return hsvg(d + gsh(58, 34) + legs + torso + EG('edp', trap, [96, 112]) + EG('ewf', backArm, O) + fur + head + EG('ewf', EG('eww', club) + frontArm + fist(f1, R, SK, 1.1) + fist(f2, R, SK, 1.1), O));
};
EBA_KEYS.poachbrute = 'b_poachbrute';
EBA_STATES.poachbrute = [['Poacher Brute', {}]];

EBA_ART.poacharcher = (st = {}) => { const id = uid('pma', st), aim = st.aim;
  const SK = '#e0aa86', CL = '#3a6a2a', CLD = '#1a3a14';
  const d = defs(lg(id + 'c', '#5a8a3a', CL, false, CLD) + lg(id + 'h', '#7a5a34', '#3a2410') + lg(id + 'wd', '#a87a46', '#5a3818') + lg(id + 'p', '#6a5038', '#2a2016') + glowG(id + 'r', '#ff3a2a', .7));
  const legs = P('M44 102 L40 140 L54 140 L56 104Z', `url(#${id}p)`, 2) + P('M64 104 L70 140 L84 140 L78 102Z', `url(#${id}p)`, 2) + boots(46, 76);
  const quiver = `<g transform="translate(84 74) rotate(20)">${P('M-6 -30 L6 -30 L5 20 L-5 20Z', `url(#${id}h)`, 1.8)}${[-3, 0, 3].map(x => line(`M${x} -30 L${x} -40`, '#d8c8a8', 1.4) + P(`M${x - 2} -40 L${x} -46 L${x + 2} -40Z`, '#c83a2a', .8)).join('')}</g>`;
  const torso = P('M38 52 Q60 44 84 52 L88 106 Q62 114 36 106Z', `url(#${id}c)`, 2.2) + line('M36 92 H88', '#2a1a0e', 3.4) + shade('M76 50 L84 52 L88 106 L78 108Z', CLD, .4) + pelt(42, 92, .9, '#a8642a');
  const hat = P('M38 22 Q60 16 84 22 Q80 26 60 25 Q42 26 38 22Z', '#4a3420', 1.6) + P('M46 22 Q48 6 62 6 Q74 8 74 22Z', '#5a4028', 1.8) + P('M72 14 Q90 2 98 6 Q88 10 74 18Z', '#e8d8a8', 1.2) + line('M74 16 L94 6', '#a89060', .8);
  const head = face(id, 60, 32, 13, SK, {ec:'#3a6a2a'}) + (aim ? line('M47 26 L56 29', OL, 2.4) : '') + hat + line('M48 40 Q54 46 66 44', '#6a4a2a', 2.6, .9);
  /* Bogen: normal gesenkt in der vorderen Hand; Quarry: gespannt, Pfeil zielt nach links, roter Ziel-Strahl */
  const bowAt = aim ? [16, 62] : [26, 96], bowS = aim ? 1 : .9;
  const bow = `<g transform="translate(${bowAt[0]} ${bowAt[1]}) scale(${bowS})${aim ? '' : ' rotate(-12)'}">${P('M2 -40 Q-16 0 2 40 L5 39 Q-11 0 5 -39Z', `url(#${id}wd)`, 1.6)}${P('M-1 -5 H5 V5 H-1Z', '#3a2410', 1)}</g>`;
  const string = aim ? line(`M${bowAt[0] + 3} ${bowAt[1] - 39} L56 60 L${bowAt[0] + 3} ${bowAt[1] + 39}`, '#efe6cc', 1.1) : line(`M${bowAt[0] + 2} ${bowAt[1] - 36} L${bowAt[0] + 10} ${bowAt[1] + 34}`, '#efe6cc', 1.1);
  const arrow = aim ? line('M56 60 H0', OL, 3) + line('M56 60 H0', '#9a7444', 1.6) + P('M-8 60 L1 56.6 L1 63.4Z', '#c8ccd4', 1.1) + P('M56 60 L62 56 L64 56.6 L59 60 L64 63.4 L62 64Z', '#c83a2a', .9)
    + glow(-4, 60, 9, id + 'r') + `<circle cx="-4" cy="60" r="6.4" fill="none" stroke="#ff3a2a" stroke-width="1.5"/><path d="M-4 50 v5 M-4 65 v5" stroke="#ff3a2a" stroke-width="1.5"/>` + glow(53, 29, 5, id + 'r') : '';
  const frontArm = aim ? limb(`M44 58 L${bowAt[0] + 6} ${bowAt[1]}`, 7.4, `url(#${id}c)`) + fist([bowAt[0] + 2, bowAt[1]], 0, SK) : limb(`M42 58 Q34 80 ${bowAt[0] + 2} ${bowAt[1]}`, 7.4, `url(#${id}c)`) + fist([bowAt[0] + 1, bowAt[1]], -12, SK);
  const backArm = aim ? limb('M78 58 Q70 60 58 60', 7.4, `url(#${id}c)`) + fist([56, 60], 90, SK) : limb('M80 58 Q88 80 82 92', 7.4, `url(#${id}c)`) + C(82, 94, 4, SK, 1.4);
  return hsvg(d + gsh(60, 28) + quiver + legs + torso + head + backArm + EG('ewf', EG('eww', bow + string) + arrow + frontArm, [42, 58]));
};
EBA_KEYS.poacharcher = 'b_poacharcher';
EBA_STATES.poacharcher = [['Poacher Marksman', {}], ['Quarry: zielt', {aim:1}]];

EBA_ART.poachknife = (st = {}) => { const id = uid('pct', st);
  const SK = '#c8946e', HO = '#4a2a2a', HOD = '#1e0e10';
  const d = defs(lg(id + 'h', '#6a3a3a', HO, false, HOD) + lg(id + 'p', '#3a3030', '#161212') + lg(id + 'st', '#f2f5fa', '#8a93a2', false) + lg(id + 'lt', '#7a4a2a', '#3a2010'));
  /* geduckt: Knie gebeugt */
  const legs = P('M40 104 L24 122 L34 140 L46 140 L40 124 L54 108Z', `url(#${id}p)`, 2) + P('M66 106 L88 120 L82 140 L94 140 L100 118 L78 102Z', `url(#${id}p)`, 2) + boots(36, 88, '#241614');
  const torso = P('M36 58 Q60 50 84 58 L86 106 Q62 112 36 106Z', `url(#${id}h)`, 2.2) + line('M36 96 H86', '#1a0e0a', 3) + C(62, 96, 2.6, '#9aa0aa', 1) + pelt(80, 96, .8, '#d87a2a') + pelt(72, 98, .7, '#8a6a4a');
  const hood = P('M40 40 Q40 12 62 12 Q82 14 82 40 L86 58 Q62 64 38 58Z', `url(#${id}h)`, 2.2);
  const head = hood + face(id, 58, 36, 12.5, SK, {mask:1, ec:'#e8b83a'}) + P('M45 38 Q58 46 71 38 L72 50 Q58 56 44 50Z', '#2a1a1a', 1.6) + line('M48 46 H68', '#4a2a2a', 1, .7)
    + P('M42 26 Q60 18 80 28 L80 22 Q60 10 40 22Z', `url(#${id}h)`, 1.4);
  /* zwei Häutemesser, umgekehrt gegriffen, beide Fäuste gleich */
  const knife = (at, rot, flip) => `<g transform="translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${flip} 1)">${P('M-2.4 -6 L-2.4 10 L2.4 10 L2.4 -6Z', `url(#${id}lt)`, 1.2)}${P('M-3 10 Q-14 22 -10 38 Q-4 28 3 12Z', `url(#${id}st)`, 1.4)}${hl('M-6 18 Q-10 26 -9 32', .4)}</g>`;
  const fa = [26, 82], ba = [94, 80];
  const backArm = limb(`M80 62 Q96 68 ${ba[0]} ${ba[1]}`, 7, `url(#${id}h)`);
  const frontArm = limb(`M42 62 Q28 70 ${fa[0]} ${fa[1]}`, 7, `url(#${id}h)`);
  return hsvg(d + gsh(60, 34) + legs + EG('ewb', backArm + knife(ba, 20, -1) + fist(ba, 0, SK), [80, 62]) + torso + head + EG('ewf', frontArm + EG('eww', knife(fa, -20, 1)) + fist(fa, 0, SK), [42, 62]));
};
EBA_KEYS.poachknife = 'b_poachknife';
EBA_STATES.poachknife = [['Poacher Cutthroat', {}]];

EBA_ART.poachhex = (st = {}) => { const id = uid('phw', st);
  const SK = '#d8b494', SH = '#6a3a6a', SHD = '#2a102a', G = '#8aff5a';
  const d = defs(lg(id + 's', '#8a5a8a', SH, false, SHD) + lg(id + 'sk', '#7a6a4a', '#3a3020') + lg(id + 'wd', '#8a6a4a', '#3a2818') + lg(id + 'bn', '#fbf2dc', '#b8a47e') + glowG(id + 'g', G, .8));
  const skirt = P('M34 84 Q60 76 88 84 L96 140 Q60 148 26 140Z', `url(#${id}sk)`, 2.2) + line('M30 120 L94 122', '#2a2010', 1.4, .6) + [[40, 104, '#8a3a2a'], [74, 112, '#3a5a2a'], [56, 130, '#6a5a2a']].map(([x, y, c]) => P(`M${x} ${y} h12 v10 h-12Z`, c, 1.2)).join('');
  const shawl = P('M30 56 Q60 42 90 56 L92 92 L80 86 L70 96 L60 86 L50 96 L40 86 L28 92Z', `url(#${id}s)`, 2.2) + line('M44 58 L40 84 M60 54 L60 86 M76 58 L80 84', SHD, 1.2, .5);
  const head = face(id, 54, 34, 13, SK, {ec:'#6aff4a', noMouth:1}) + line('M44 40 Q48 42 52 40', '#6a3a2a', 1.4) + P('M42 33 L36 40 L42 39Z', mix(SK, '#5a2a1a', .3), 1.2) + C(38, 40, 1.6, '#6a4a2a', .6)
    + P('M40 28 Q36 12 54 10 Q74 10 74 30 Q80 40 78 52 L70 40 L66 50 L62 36 Q54 22 44 30Z', '#c8c8c0', 1.6) + line('M48 16 Q60 14 70 22', '#8a8a84', 1, .7);
  /* Stab mit Hirschschädel und Geweih, Amulette */
  const sx = 20;
  const staff = P(`M${sx - 2.4} 140 L${sx - 2} 34 L${sx + 2} 34 L${sx + 2.4} 140Z`, `url(#${id}wd)`, 1.6)
    + glow(sx, 22, 16, id + 'g') + P(`M${sx - 8} 16 Q${sx - 8} 6 ${sx} 6 Q${sx + 8} 6 ${sx + 8} 16 L${sx + 4} 30 L${sx - 4} 30Z`, `url(#${id}bn)`, 1.5)
    + E(sx - 3, 16, 2.2, 2.6, '#1a0a0a', 0) + E(sx + 3, 16, 2.2, 2.6, '#1a0a0a', 0) + C(sx - 3, 16, 1, G, 0) + C(sx + 3, 16, 1, G, 0)
    + limb(`M${sx - 6} 8 L${sx - 14} -4 L${sx - 20} -2 M${sx - 14} -4 L${sx - 14} -12`, 2.2, '#ece0c4') + limb(`M${sx + 6} 8 L${sx + 14} -4 L${sx + 20} -2 M${sx + 14} -4 L${sx + 14} -12`, 2.2, '#ece0c4')
    + line(`M${sx - 3} 34 L${sx - 6} 48 M${sx + 3} 34 L${sx + 6} 46`, '#5a4a2a', 1) + P(`M${sx - 8} 48 L${sx - 4} 48 L${sx - 6} 56Z`, '#e8d8a8', .8) + C(sx + 6, 48, 2, '#c83a2a', .8);
  const frontArm = limb(`M36 62 Q26 66 ${sx} 70`, 7, `url(#${id}s)`) + fist([sx, 70], 0, SK);
  const backArm = limb('M84 62 Q100 58 102 44', 7, `url(#${id}s)`) + glow(104, 38, 14, id + 'g') + P('M98 40 Q100 28 104 34 Q106 24 110 36 Q112 44 104 46 Q98 46 98 40Z', G, 1.2) + C(102, 44, 4, SK, 1.4);
  return hsvg(d + gsh(58, 32) + skirt + backArm + shawl + head + EG('ewf', EG('eww', staff) + frontArm, [36, 62]));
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
