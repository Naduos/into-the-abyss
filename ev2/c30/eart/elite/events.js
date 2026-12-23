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
EBA_KEYS.hollowdemon = 'b_demon';
EBA_STATES.hollowdemon = [['Hunger 0', {}], ['Hunger 2', {hunger:2}], ['Hunger 4+', {hunger:4}]];

/* =============== 3. Crystal Giant =============== */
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
/* Geister liegen HINTER der Figur (06.12.): das Modell bleibt ganz sichtbar, vorn nur Bodennebel/Aufwind am Fuß.
   Wolfsgeist: Geisterwolfskopf hinter der Schulter, Flammenaura; pack = weitere Treffer auf Prey in der Runde (0/+2/+4) */
EVA_OLD.wolfstalker = 'b_thornstalker';
EBA_STATES.wolfstalker = [['Wolf Spirit', {}], ['Pack Hunt +2', {pack:1}], ['Pack Hunt +4', {pack:2}]];

EVA_OLD.falconarcher = 'b_reedarcher'; EVA_OLD.falconsniper = 'b_pinesniper';
EBA_STATES.falconarcher = [['Falcon Spirit', {}], ['Updraft (weicht aus)', {up:1}]];
EBA_STATES.falconsniper = [['Falcon Spirit', {}], ['Updraft (weicht aus)', {up:1}]];

/* Schlangengeist hinter dem Spore Shaman (Serpent Heart): Leib windet sich hinter der Figur, Kopf ragt rechts über den Hut,
   Herz-Juwel leuchtet am Hals; vorn nur die Schwanzspitze am Boden. Modell bleibt frei. */
EVA_OLD.serpentshaman = 'b_sporeshaman';
EBA_STATES.serpentshaman = [['Serpent Heart (Coiling Venom)', {}]];

/* =============== 6. Poachers: Bilder in eart/poach_rev.js =============== */
EBA_KEYS.poachbrute = 'b_poachbrute';
EBA_STATES.poachbrute = [['Poacher Brute', {}]];

EBA_KEYS.poacharcher = 'b_poacharcher';
EBA_STATES.poacharcher = [['Poacher Marksman', {}], ['Quarry: zielt', {aim:1}]];

EBA_KEYS.poachknife = 'b_poachknife';
EBA_STATES.poachknife = [['Poacher Cutthroat', {}]];

EBA_KEYS.poachhex = 'b_poachhex';
EBA_STATES.poachhex = [['Poacher Hedge-Witch', {}]];

/* =============== 7. Candle Imp (Master of the House: Bild in eart/rework_1223e.js) =============== */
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
EBA_KEYS.herald = 'herald'; EVA_OLD.herald = 'imp'; EVA_NEWKEY.herald = 'herald (x.herald: Imp von Malgrath)';
EBA_STATES.herald = [['Herald of the Crown', {}]];
})();
