/* === 08.12. Gegnerbilder-Rework Teil 4 (Stil wie die abgenommenen Bilder: Dust Djinn, Sandworm Ravager, Bat Matriarch, Poacher; Regel 17b, Glanz sehr dezent 1b,
   Nase mittig zwischen den Augen): Mirage Djinn, Colossal Sandworm, Hollow Crown Demon, Cactus Warlord, Khepri (alle Phasen), Scarab Egg, Sun-Roller,
   Royal Scarab, Restless Dead.
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208D auf 0 -> altes Bild. Größe, Farben, Zustände (st), Teile pv(...) und Anker anc(...) wie bisher,
   damit eliteatk.js, enemyart.js (eaState) und die Hired-Blades-Beutel (evPurse, ruft EBA_ART[el] zur Laufzeit) unverändert weiterlaufen.
   Eingehängt in ev2/c30.py direkt nach rework_1208c.js (nach elite/desert.js, summons.js, bosses.js, events.js; vor ebaInstall).
   Restless Dead wird erst später in ev_art_0812.js definiert: deshalb Eigenschaft mit Getter/Setter (Setter merkt sich das alte Bild für Schalter 0). */
const REWORK_1208D = {miragedjinn:1, colossalworm:1, hollowdemon:1, cactuswarlord:1, khepri:1, scarabegg:1, sunroller:1, royalscarab:1, restlessdead:1};
(() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, shade, line, shadow, glow, eye, teeth, spike, svg, uid} = EBA;
const BS = 1.12, bsvg = (w, h, b) => svg(Math.round(w * BS), Math.round(h * BS), b, `0 0 ${w} ${h}`);   // wie bosses.js (Bosse 12 % größer)
const hl = (d, op = .4, w = 1.1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const lump = (rx, ry) => `M${n(-rx)} 0 Q${n(-rx)} ${n(-ry)} 0 ${n(-ry)} Q${n(rx)} ${n(-ry)} ${n(rx)} 0 Q${n(rx)} ${n(ry)} 0 ${n(ry)} Q${n(-rx)} ${n(ry)} ${n(-rx)} 0Z`;

/* ---------- Mirage Djinn (Elite Wüste): Turban mit Wickelfalten, Juwel und Feder, offene Weste, Schärpe, Ohren, Bart, Rauchschweif, Hitzeflimmern ---------- */
const rwMirage = (st = {}) => { const id = uid('md2', st);
  const PU = '#8a4ad8', PUD = '#3a1a7a', PUL = '#c08aff', PK = '#f07ac8', PKD = '#a8287a', GO = '#f2c23a', SA = '#e8d0a0', VS = '#2e1a5e';
  const d = defs(lg(id + 'b', lt(PU, .28), PU, false, PUD) + rg(id + 'hd', lt(PU, .34), mix(PU, PUD, .3), .4, .32, .8) + lg(id + 'ar', lt(PU, .22), mix(PU, PUD, .35), false)
    + lg(id + 'vs', lt(VS, .18), mix(VS, '#000', .35), false) + lg(id + 'gd', '#ffe48a', '#b8861e') + lg(id + 'tb', '#ffb6e2', PKD) + lg(id + 'tb2', mix(PK, PKD, .3), mix(PKD, '#000', .25))
    + rg(id + 'orb', '#fff4d0', '#c89a4a', .4, .35, .8) + glowG(id + 'eg', '#ffe04a', .7) + glowG(id + 'og', SA, .55)
    + `<linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PU}"/><stop offset=".6" stop-color="${PUL}" stop-opacity=".75"/><stop offset="1" stop-color="#e0c8ff" stop-opacity=".15"/></linearGradient>`
    + `<linearGradient id="${id}fade2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PUD}" stop-opacity=".7"/><stop offset="1" stop-color="${PU}" stop-opacity=".1"/></linearGradient>`);
  const G = `url(#${id}gd)`, SK = `url(#${id}b)`, AR = `url(#${id}ar)`;
  /* Hitzeflimmern (Trugbild) – sehr schwach */
  const haze = line('M24 60 q6 -4 12 0 t12 0 M132 50 q6 -4 12 0 t12 0 M20 160 q6 -4 12 0 t12 0 M136 150 q6 -4 12 0 t12 0', SA, 1.2, .35);
  /* Rauchschweif mit Spirale und Sandkörnern */
  const tail = P('M64 126 Q56 152 74 170 Q94 186 88 200 Q86 206 96 206 Q122 198 116 176 Q110 160 100 152 Q116 142 108 126Z', `url(#${id}fade)`, 2.2)
    + P('M74 138 Q66 156 80 168 Q94 178 92 192 Q106 184 100 172 Q92 160 96 142Z', `url(#${id}fade2)`, 0)
    + line('M72 150 Q84 162 98 156 M82 178 Q94 186 104 180', '#fff', 1, .25) + line('M104 132 Q118 148 108 166', SA, 1.6, .55)
    + [[56, 166, 2], [124, 160, 1.6], [62, 190, 1.4], [120, 188, 1.8], [130, 174, 1.2], [70, 200, 1.2]].map(([x, y, r]) => C(x, y, r, SA, .8)).join('');
  /* hinterer Arm: angewinkelt, Faust an der Hüfte, Goldreif */
  const bracer = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P('M-6 -3.6 H6 V3.6 H-6Z', G, 1.3)}${line('M-6 0 H6', '#8a5a10', .8, .7)}</g>`;
  const backArm = limb('M110 84 Q130 92 134 108', 10, mix(PU, PUD, .3)) + limb('M134 108 Q126 118 114 118', 9, mix(PU, PUD, .4)) + bracer(130, 114, 30)
    + E(112, 118, 6, 5.4, mix(PU, PUD, .35), 1.6);
  /* Torso: V-Form, Brust, Bauch, offene Weste, Goldgürtel, Schärpe */
  const torso = P('M58 80 Q64 70 86 68 Q108 70 114 80 Q118 104 108 126 Q86 132 64 126 Q54 104 58 80Z', SK, 2.4)
    + line('M72 90 Q79 95 86 91 Q93 95 100 90 M80 104 H92 M80 113 H92', mix(PU, PUD, .55), 1.3, .7)
    + shade('M102 72 Q112 74 114 80 Q118 104 108 126 Q102 128 98 128 Q108 100 102 72Z', PUD, .4)
    + P('M58 80 Q64 70 74 69 Q71 98 74 124 Q68 124 64 126 Q54 104 58 80Z', `url(#${id}vs)`, 1.8) + P('M114 80 Q108 70 98 69 Q101 98 98 124 Q104 124 108 126 Q118 104 114 80Z', `url(#${id}vs)`, 1.8)
    + line('M74 70 Q71 98 74 123 M98 70 Q101 98 98 123', GO, 1.8) + [[63, 88], [64, 106], [109, 88], [108, 106]].map(([x, y]) => C(x, y, 1.3, GO, .8)).join('')
    + P('M60 116 Q86 124 112 116 L112 126 Q86 134 60 126Z', G, 1.8) + line('M62 121 Q86 128 110 121', '#8a5a10', .9, .6) + C(86, 125, 4.4, PK, 1.4) + C(86, 125, 1.8, '#3ad0c0', 0)
    + P('M96 127 Q102 136 110 140 L106 143 Q98 138 93 130Z', PKD, 1.3) + hl('M63 86 Q61 100 64 112', .35);
  /* Kopf: runder Schädel, spitze Ohren, Augen glühend, Nase mittig zwischen den Augen, Schnurrbart, Kinnbart */
  const ear = (x, s) => P(`M${x} 52 Q${x + s * 14} 44 ${x + s * 16} 38 Q${x + s * 10} 54 ${x + s * 2} 60Z`, `url(#${id}hd)`, 1.8);
  const head = ear(67, -1) + ear(105, 1)
    + P('M66 50 Q66 32 86 31 Q106 32 106 50 Q106 66 98 72 Q86 78 74 72 Q66 66 66 50Z', `url(#${id}hd)`, 2.4)
    + shade('M98 34 Q106 40 106 50 Q106 66 98 72 Q92 75 88 75 Q100 62 98 34Z', PUD, .35)
    + glow(78, 53, 7, id + 'eg') + glow(94, 53, 7, id + 'eg')
    + E(78, 53, 4.2, 3, '#fff3b0', 1.3) + E(94, 53, 4.2, 3, '#fff3b0', 1.3) + C(77, 53.4, 1.6, '#c87a10', 0) + C(93, 53.4, 1.6, '#c87a10', 0)
    + `<path d="M71 47 L82 49.5 M101 47 L90 49.5" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`
    + P('M86 52.5 Q84.4 58 83.6 61.4 Q86 63 88.4 61.4 Q87.6 58 86 52.5Z', mix(PU, PUD, .25), 1.2)
    + P('M86 64 Q78 62 72 66 Q76 70 80 68 Q84 67 86 66.4 Q88 67 92 68 Q96 70 100 66 Q94 62 86 64Z', '#2a1050', 1.4)
    + line('M80 69.6 Q86 71.6 92 69.6', OL, 1.6) + P('M82 72 Q86 86 90 72 Q86 74 82 72Z', '#2a1050', 1.3)
    + C(105, 58, 2.6, G, 1.1) + hl('M72 42 Q76 36 84 35', .35);
  /* Turban: Wickelfalten, Juwel mit Feder, Schweif nach rechts */
  const turban = P('M64 46 Q60 22 86 16 Q112 22 108 46 Q98 40 86 40 Q74 40 64 46Z', `url(#${id}tb)`, 2.4)
    + line('M66 40 Q80 28 104 32 M66 34 Q86 22 104 26 M70 44 Q90 34 106 40', PKD, 1.4, .7)
    + P('M106 38 Q122 30 130 40 Q134 50 126 58 Q124 46 108 46Z', `url(#${id}tb2)`, 1.8) + line('M112 40 Q122 38 126 48', mix(PKD, '#000', .3), 1, .6)
    + P('M88 26 Q92 8 102 2 Q98 14 94 26Z', '#fff4f8', 1.3) + line('M90 24 Q95 12 100 5', '#d8b8c8', .9, .8)
    + P('M80 32 L86 22 L92 32 L86 40Z', G, 1.6) + C(86, 31, 2.8, '#3ad0c0', 1) + C(85.2, 30.2, .8, '#fff', 0, ' opacity=".6"');
  /* vorderer Arm (pv arm): erhoben, Hand formt die Sandkugel */
  const arms = limb('M62 84 Q46 90 40 102', 10, AR) + limb('M40 102 Q36 108 34 114', 9, AR) + bracer(38, 106, 65)
    + glow(34, 104, 15, id + 'og') + C(34, 104, 7.6, `url(#${id}orb)`, 1.6) + line('M29 102 Q34 97 39 102 Q34 109 29 104', '#8a5a2a', 1, .7) + hl('M30 101 Q31 98 34 97.6', .6, 1)
    + P('M28 114 Q26 118 32 120 Q40 120 41 115 Q38 111 33 112Z', AR, 1.5) + line('M31 116 H37', PUD, .8, .6)
    + [[22, 96, 1.4], [46, 96, 1.2], [26, 90, 1], [44, 110, 1]].map(([x, y, r]) => C(x, y, r, SA, .6)).join('');
  const fig = haze + tail + backArm + torso + head + turban + pv('arm', 62, 82, arms);
  return svg(170, 214, d + fig);
};

/* ---------- Colossal Sandworm (Elite Wüste): Ringsegmente mit Rückenplatten und Hakenstacheln, drei Zahnringe, Sandfontäne; burrow/choke ---------- */
const rwWorm = (st = {}) => { const id = uid('cw2', st), bur = st.burrow, ch = st.choke;
  const O = '#c8904a', OD = '#7a4a1e', OL2 = '#e8b878', RU = '#a8442a', SA = '#e0c07a', BN = '#f2ead8';
  const d = defs(lg(id + 'w', OL2, O, false, OD) + lg(id + 'pl', lt(RU, .3), mix(RU, '#000', .4)) + lg(id + 'sa', '#f0d898', '#b8904a') + rg(id + 'lip', lt(O, .22), mix(O, OD, .5), .4, .35, .9)
    + `<clipPath id="${id}cl"><rect x="-20" y="-20" width="230" height="230"/></clipPath>` + lg(id + 'sh', '#9a9aa6', '#4a4a58', false) + lg(id + 'wood', '#9a6a3a', '#4a2a12'));
  const W = `url(#${id}w)`, PL = `url(#${id}pl)`;
  /* Ringsegment: Körper, Rückenplatte oben, Bauchfalte, Rippe */
  const seg = (x, y, r, rot, i) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${P(lump(r, r * .7), W, 2.6)}`
    + shade(`M${n(-r)} 0 Q${n(-r)} ${n(r * .7)} 0 ${n(r * .7)} Q${n(r)} ${n(r * .7)} ${n(r)} 0 Q0 ${n(r * .3)} ${n(-r)} 0Z`, OD, .4)
    + P(`M${n(-r * .9)} ${n(-r * .16)} Q0 ${n(-r * .92)} ${n(r * .9)} ${n(-r * .16)} Q${n(r * .5)} ${n(r * .04)} 0 0 Q${n(-r * .5)} ${n(r * .04)} ${n(-r * .9)} ${n(-r * .16)}Z`, PL, 1.8)
    + line(`M${n(-r * .6)} ${n(-r * .3)} Q0 ${n(-r * .66)} ${n(r * .6)} ${n(-r * .3)}`, '#fff', 1.1, .18)
    + line(`M${n(-r * .72)} ${n(r * .26)} Q0 ${n(r * .5)} ${n(r * .72)} ${n(r * .26)}`, OD, 2, .7)
    + (i % 2 ? line(`M${n(-r * .3)} ${n(-r * .5)} l${n(r * .16)} ${n(r * .14)} l${n(r * .1)} ${n(-r * .1)}`, mix(RU, '#000', .5), 1.3, .8) : '') + '</g>';
  const hook = (x, y, a, l) => { const t = a * Math.PI / 180; return P(`M${n(x - Math.sin(t) * 4.4)} ${n(y + Math.cos(t) * 4.4)} Q${n(x + Math.cos(t) * l * .7)} ${n(y + Math.sin(t) * l * .7)} ${n(x + Math.cos(t + .5) * l)} ${n(y + Math.sin(t + .5) * l)} Q${n(x + Math.cos(t) * l * .4)} ${n(y + Math.sin(t) * l * .4)} ${n(x + Math.sin(t) * 4.4)} ${n(y - Math.cos(t) * 4.4)}Z`, BN, 1.4); };
  const mound = (w, h) => P(`M${90 - w} 214 Q${90 - w * .6} ${214 - h} 90 ${214 - h * 1.1} Q${90 + w * .6} ${214 - h} ${90 + w} 214Z`, `url(#${id}sa)`, 2.2)
    + line(`M${90 - w * .8} 208 Q${90 - w * .5} ${214 - h * .7} ${90 - w * .15} ${214 - h * .55} M${90 + w * .15} ${214 - h * .5} Q${90 + w * .5} ${214 - h * .7} ${90 + w * .8} 208`, '#f6e0a8', 2.4, .9)
    + line(`M${90 - w * .6} 212 Q90 ${214 - h * .3} ${90 + w * .6} 212`, '#9a7440', 1.2, .6)
    + [[90 - w * .7, 210], [90 + w * .65, 209], [90 - w * .3, 212], [90 + w * .3, 211]].map(([x, y]) => C(x, y, 1.6, '#8a6a3a', 0)).join('');
  if(bur) return svg(186, 226, d + shadow(90, 216, 80, 6) + `<ellipse cx="90" cy="212" rx="84" ry="10" fill="none" stroke="#b8904a" stroke-width="1.6" stroke-dasharray="6 6" opacity=".8"/>` + mound(70, 34)
    + [[56, 186, -40], [76, 178, -14], [100, 177, 10], [122, 184, 34]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M-9 8 Q-8 -6 0 -10 Q8 -6 9 8Z', PL, 1.8)}</g>` + hook(x, y - 6, a - 90, 12)).join('')
    + [[30, 200, 2.6], [150, 202, 2.4], [44, 192, 2], [138, 192, 1.8], [90, 168, 2]].map(([x, y, r]) => C(x, y, r, SA, 1)).join(''));
  /* Körper: Segmente vom Sand bis zum Hals (S-Kurve), Rotation folgt der Kurve */
  const pts = [[114, 190, 36], [124, 168, 36], [126, 146, 36], [118, 120, 35], [102, 100, 34], [84, 86, 33]];
  const segs = pts.map(([x, y, r], i) => { const q = pts[Math.min(i + 1, pts.length - 1)], p0 = pts[Math.max(i - 1, 0)];
    const rot = Math.atan2(q[1] - p0[1], q[0] - p0[0]) * 180 / Math.PI + 90 + 50; return seg(x, y, r, rot, i); }).join('');
  const hooks = hook(158, 164, -20, 15) + hook(158, 134, -40, 15) + hook(144, 106, -60, 14) + hook(124, 84, -80, 13);
  const scar = line('M104 160 l12 -8 M108 168 l10 -6 M94 120 l10 -2 l2 6', mix(RU, '#000', .45), 1.6, .8);
  const spray = [[150, 204, 4], [160, 196, 3], [166, 208, 2.6], [36, 204, 3.4], [28, 194, 2.4], [44, 196, 1.8]].map(([x, y, r]) => C(x, y, r, '#e8c88a', 1.2)).join('')
    + line('M146 208 Q156 194 170 188 M40 208 Q32 196 22 190', '#f2d498', 1.6, .8);
  /* Kopf: Halswulst mit Hornplatten, Lippenring, drei Zahnringe, Schlund */
  const hx = 50, hy = 62, R = 30;
  let m = `<g transform="translate(${hx} ${hy}) rotate(-35)">` + E(0, 0, R * .86, R, `url(#${id}lip)`, 2.8) + E(-R * .08, 0, R * .66, R * .8, mix(RU, '#000', .15), 1.5)
    + E(-R * .12, 0, R * .5, R * .62, '#2a0808', 1.2) + E(-R * .14, 0, R * .24, R * .3, '#100202', 0);
  [[.96, 12, .34, BN], [.7, 10, .3, '#e8dcc0'], [.44, 7, .24, '#d8c8a8']].forEach(([rr, k, len, col], j) => { for(let i = 0; i < k; i++){ const t = i / k * Math.PI * 2 + j * .3, cx = -R * .1 + Math.cos(t) * R * rr * .82, cy = Math.sin(t) * R * rr, ix = -R * .12, iy = 0;
    const dx = ix - cx, dy = iy - cy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, w = R * .085;
    m += `<path d="M${n(cx - uy * w)} ${n(cy + ux * w)} L${n(cx + ux * len * R)} ${n(cy + uy * len * R)} L${n(cx + uy * w)} ${n(cy - ux * w)}Z" fill="${col}" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/>`; } });
  m += hl(`M${n(-R * .7)} ${n(-R * .55)} Q${n(-R * .2)} ${n(-R * 1.02)} ${n(R * .45)} ${n(-R * .8)}`, .35) + '</g>';
  const neck = `<g transform="translate(70 74) rotate(-35)">${P(lump(38, 30), W, 2.8)}${shade('M-38 0 Q-38 30 0 30 Q38 30 38 0 Q0 16 -38 0Z', OD, .4)}`
    + `${P('M-30 -14 Q0 -40 30 -14 Q16 -6 0 -6 Q-16 -6 -30 -14Z', `url(#${id}pl)`, 1.8)}${line('M-24 -18 Q0 -34 24 -18', '#fff', 1.1, .18)}</g>`;
  const eyes = [[94, 46], [102, 62], [96, 80]].map(([x, y]) => E(x, y, 4, 3, mix(O, OD, .4), 1.4) + E(x, y, 2.6, 2, '#ffd23a', .8) + C(x - .6, y, .9, OL, 0)).join('');
  const drool = line('M34 86 q-2 7 0 12', '#e8e0d0', 1.6, .7) + C(34, 100, 1.6, '#e8e0d0', 0, ' opacity=".7"');
  const head = neck + eyes + m + drool;
  const choke = ch ? `<g transform="translate(${hx - 4} ${hy}) rotate(-25) scale(1.3)">` + P('M-16 -12 L16 -14 L18 16 Q0 24 -18 16Z', `url(#${id}sh)`, 2.4) + P('M-10 -8 L10 -9 L11 12 Q0 16 -11 12Z', `url(#${id}wood)`, 1.4) + C(0, 2, 3, '#c8a040', 1) + `</g>`
    + `<path d="M98 30 q4 -6 8 0 q4 6 8 0 M104 22 q3 -4 6 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>` + [[30, 36], [24, 50]].map(([x, y]) => C(x, y, 2, '#fff', 1)).join('') : '';
  return svg(186, 226, d + shadow(104, 216, 80, 6) + spray + `<g clip-path="url(#${id}cl)">` + segs + hooks + scar + '</g>' + mound(74, 24) + pv('head', 92, 94, head) + choke);
};

/* ---------- Hollow Crown Demon (Event): sehniger Körper, Ziegenbeine, Schwanz, Flughäute mit Fingerknochen, geriffelte Hörner; Hunger 0/2/4 ---------- */
const rwDemon = (st = {}) => { const id = uid('hd2', st), hu = st.hunger || 0, k = hu >= 4 ? 2 : hu >= 2 ? 1 : 0;
  const R = '#b8302a', RD = '#5a0e14', RL = '#e8604a', BN = '#ece0c4', GD = '#f2c23a';
  const d = defs(lg(id + 'r', RL, R, false, RD) + rg(id + 'hd', lt(R, .3), mix(R, RD, .45), .4, .32, .85) + lg(id + 'rd', '#8a2020', '#3a0608', false) + lg(id + 'w', '#7a1a26', '#2a0408') + lg(id + 'wm', '#b8404a', '#5a0e18')
    + lg(id + 'bn', '#fbf2dc', '#b8a47e') + lg(id + 'hf', '#4a3a34', '#140a08') + lg(id + 'gd', '#ffe58a', '#a8701a')
    + rg(id + 'maw', k === 2 ? '#ffb02a' : '#7a1010', '#1a0204', .5, .45, .7) + glowG(id + 'eg', k === 2 ? '#ff5a1a' : '#ffc23a', .8) + glowG(id + 'mg', '#ff7a1a', .55));
  const RR = `url(#${id}r)`, RDk = `url(#${id}rd)`;
  /* Flügel: Fingerknochen, Flughaut in Bögen, Riss, Daumenkralle */
  const wing = (x, y, s) => { const t = `translate(${x} ${y}) scale(${s} 1)`;
    const memb = 'M0 0 Q14 -40 40 -60 Q58 -66 78 -58 Q70 -48 72 -38 Q62 -36 60 -26 Q50 -26 50 -14 Q40 -12 36 -2 Q20 8 0 10Z';
    return `<g transform="${t}">${P(memb, `url(#${id}w)`, 2.2)}${P('M6 2 Q20 -30 42 -50 Q56 -56 70 -52 Q64 -44 66 -36 Q56 -34 55 -25 Q46 -24 46 -13 Q38 -11 33 -3 Q20 5 6 6Z', `url(#${id}wm)`, 0, ' opacity=".55"')}`
      + `${line('M0 4 Q18 -30 40 -60 M40 -60 L78 -58 M40 -60 L72 -38 M40 -60 L60 -26 M40 -60 L50 -14', '#2a0408', 2.2)}${line('M2 2 Q18 -28 38 -56', '#c86a6a', 1, .35)}`
      + `${P('M40 -60 L44 -70 L46 -60Z', BN, 1)}${line('M58 -40 l6 4 l-2 5', '#1a0204', 1.2, .8)}</g>`; };
  const wings = wing(108, 86, 1) + wing(72, 84, -1);
  /* Schwanz mit Pfeilspitze (hinter den Beinen) */
  const tail = limb('M104 160 Q140 176 146 150 Q150 132 162 128', 5, R) + P('M158 122 L172 122 L166 136 Z', RDk, 1.6);
  /* Ziegenbeine: Oberschenkel, Rückknie, Huf */
  const leg = (x, s, f) => P(`M${x - s * 4} 150 Q${x - s * 24} 166 ${x - s * 12} 180 Q${x - s * 2} 190 ${x - s * 6} 198 L${x - s * 4} 204 L${x + s * 8} 204 L${x + s * 8} 196 Q${x + s * 10} 186 ${x + s * 6} 178 Q${x + s * 16} 166 ${x + s * 14} 150Z`, f, 2.2)
    + line(`M${x - s * 10} 166 Q${x - s * 4} 172 ${x - s * 8} 180`, '#fff', 1, .15)
    + P(`M${x - s * 8} 202 L${x + s * 10} 202 L${x + s * 11} 211 L${x - s * 9} 211Z`, `url(#${id}hf)`, 1.6) + line(`M${x + s * 1} 203 V210`, '#000', 1, .6);
  const legs = leg(80, 1, RDk) + leg(98, -1, RR) + line('M94 170 Q100 176 98 186', RD, 1.4, .5);
  /* hagerer, gebeugter Oberkörper: Schlüsselbein, Rippen (mit Hunger deutlicher), Sehnen */
  const torso = P('M58 92 Q72 82 88 82 Q106 82 120 92 Q122 112 112 130 Q114 150 106 160 Q88 166 70 160 Q62 150 64 130 Q54 112 58 92Z', RR, 2.6)
    + shade('M104 84 Q116 88 120 92 Q122 112 112 130 Q114 150 106 160 Q98 163 92 164 Q110 132 104 84Z', RD, .45)
    + line('M68 94 Q78 98 86 94 M90 94 Q98 98 110 94', RD, 1.6, .7)
    + [0, 1, 2, 3].map(i => line(`M${66 + i} ${104 + i * 7} Q76 ${100 + i * 7} 85 ${106 + i * 7} M${112 - i} ${104 + i * 7} Q102 ${100 + i * 7} 91 ${106 + i * 7}`, RD, 1.5, .3 + k * .25)).join('')
    + line('M88 100 V128', RD, 1.2, .4) + hl('M64 98 Q62 118 66 138', .3);
  /* Bauchschlund */
  const mx = 88, my = 146, rx = [12, 17, 22][k], ry = [2.4, 9, 15][k];
  const maw = k === 0 ? P(`M${mx - rx} ${my} Q${mx} ${my - 4} ${mx + rx} ${my} Q${mx} ${my + 4} ${mx - rx} ${my}Z`, '#2a0408', 1.8) + [-8, -3, 2, 7].map(x => P(`M${mx + x - 2} ${my - 1} L${mx + x} ${my + 2.6} L${mx + x + 2} ${my - 1}Z`, BN, .8)).join('')
    : (k === 2 ? glow(mx, my, 36, id + 'mg') : '') + E(mx, my, rx + 3.4, ry + 3.4, RD, 2.2) + E(mx, my, rx, ry, `url(#${id}maw)`, 1.8)
      + [...Array(k === 2 ? 7 : 5)].map((_, i, A) => { const t = (i + .5) / A.length, x = mx - rx + t * rx * 2, yy = my - ry * Math.sqrt(1 - Math.pow(t * 2 - 1, 2)); return spike(x, yy - 1, 90, ry * .55 + 3, 4, BN); }).join('')
      + [...Array(k === 2 ? 6 : 4)].map((_, i, A) => { const t = (i + .5) / A.length, x = mx - rx + t * rx * 2, yy = my + ry * Math.sqrt(1 - Math.pow(t * 2 - 1, 2)); return spike(x, yy + 1, -90, ry * .45 + 2.6, 4, BN); }).join('')
      + (k === 2 ? P(`M${mx - 6} ${my + 4} Q${mx - 2} ${my + 26} ${mx + 6} ${my + 22} Q${mx + 6} ${my + 10} ${mx + 4} ${my + 4}Z`, '#e0506a', 1.4) : '')
      + `<path d="M${mx - rx * .6} ${my + ry} q-1 ${6 + k * 4} 1 ${8 + k * 6}" stroke="#d8f0c0" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`;
  /* Kopf: Hörner geriffelt, spitze Ohren, Brauenwulst, Wangenknochen, Nase mittig zwischen den Augen */
  const horn = s => { const x = 88 + s * 20; return P(`M${x - s * 2} 46 Q${x + s * 20} 38 ${x + s * 26} 10 Q${x + s * 32} 30 ${x + s * 12} 50 Q${x + s * 6} 52 ${x - s * 2} 46Z`, `url(#${id}bn)`, 2)
    + line(`M${x + s * 6} 46 q${s * 6} -4 ${s * 8} -10 M${x + s * 12} 40 q${s * 5} -4 ${s * 7} -10 M${x + s * 17} 32 q${s * 4} -4 ${s * 5} -9`, '#8a7a5a', 1.2, .8); };
  const ear = s => P(`M${88 + s * 22} 56 Q${88 + s * 38} 50 ${88 + s * 42} 44 Q${88 + s * 34} 62 ${88 + s * 22} 66Z`, `url(#${id}hd)`, 1.8);
  const head = ear(-1) + ear(1) + horn(-1) + horn(1)
    + P('M64 58 Q62 34 88 32 Q114 34 112 58 Q112 72 104 80 Q96 88 88 88 Q80 88 72 80 Q64 72 64 58Z', `url(#${id}hd)`, 2.6)
    + shade('M102 36 Q112 44 112 58 Q112 72 104 80 Q96 88 90 88 Q106 70 102 36Z', RD, .4)
    + shade('M68 66 Q74 72 80 70 Q76 76 70 74Z M108 66 Q102 72 96 70 Q100 76 106 74Z', RD, .5)
    + E(77, 56, 6.4 + k, 4.4 + k * 1.2, '#1a0204', 0) + E(99, 56, 6.4 + k, 4.4 + k * 1.2, '#1a0204', 0)
    + glow(77, 56, 8 + k * 4, id + 'eg') + glow(99, 56, 8 + k * 4, id + 'eg')
    + E(77, 56, 3.6 + k, 2.6 + k * .8, k === 2 ? '#ff7a2a' : '#ffd23a', 1) + E(99, 56, 3.6 + k, 2.6 + k * .8, k === 2 ? '#ff7a2a' : '#ffd23a', 1)
    + C(76, 56, 1 + k * .3, OL, 0) + C(98, 56, 1 + k * .3, OL, 0)
    + P(`M66 ${48 - k} Q76 ${46 - k} 86 ${53 + k} Q76 ${50} 67 ${52 - k}Z M110 ${48 - k} Q100 ${46 - k} 90 ${53 + k} Q100 ${50} 109 ${52 - k}Z`, RD, 1.6)
    + P('M88 55 Q86 62 84 66 Q88 68.6 92 66 Q90 62 88 55Z', mix(R, RD, .3), 1.2) + C(86, 66, .9, '#1a0204', 0) + C(90, 66, .9, '#1a0204', 0)
    + P(`M72 72 Q88 ${76 + k * 3} 104 72 Q100 ${82 + k * 3} 88 ${84 + k * 3} Q76 ${82 + k * 3} 72 72Z`, '#2a0408', 1.6) + teeth(74, 72.4, 28, 3.6 + k, BN, 6)
    + spike(76, 74, 90, 6 + k, 3, BN) + spike(100, 74, 90, 6 + k, 3, BN)
    + (k ? `<path d="M80 ${82 + k * 3} q-1 6 1 ${8 + k * 3}" stroke="#d8f0c0" stroke-width="1.8" fill="none" opacity=".7"/>` : '') + hl('M68 46 Q74 38 84 36', .35);
  /* hohle Krone: Reif ohne Deckel, leere Fassungen, schwebt schief zwischen den Hörnern */
  const crown = `<g transform="translate(88 22) rotate(-8)">${P('M-22 4 L-24 -14 L-14 -6 L-6 -20 L0 -8 L6 -20 L14 -6 L24 -14 L22 4 Q0 10 -22 4Z', `url(#${id}gd)`, 2)}`
    + `${P('M-18 2 Q0 6 18 2 L17 -2 Q0 1 -17 -2Z', '#5a3a0a', 0, ' opacity=".5"')}${[-12, 0, 12].map(x => C(x, -1, 2.8, '#1a0a0a', 1.1)).join('')}${line('M8 -14 L4 -4 L9 2', '#5a3a0a', 1.2, .9)}${hl('M-18 -8 L-14 -4', .5)}</g>`
    + line('M70 30 q-3 -4 0 -8 M106 26 q3 -4 0 -8', GD, 1, .35);
  /* Arme: sehnig, Ellbogen spitz, Krallenhände */
  const hand = (hx, hy, s) => E(hx, hy, 6, 5, RR, 1.8) + [0, 1, 2].map(i => spike(hx, hy, 160 + s * (i - 1) * (18 + k * 8), 13 + k * 3, 3.6, BN)).join('');
  const backArm = limb('M114 98 Q132 112 134 124', 9, mix(R, RD, .35)) + limb('M134 124 Q132 134 128 140', 8, mix(R, RD, .4)) + spike(134, 122, 0, 6, 3, BN) + hand(128, 142, -1);
  const frontArm = limb(`M62 98 Q46 ${104 - k * 2} 40 ${114 - k * 4}`, 10, RR) + limb(`M40 ${114 - k * 4} Q36 ${120 - k * 5} ${34 - k * 2} ${126 - k * 6}`, 9, RR)
    + spike(40, 112 - k * 4, 200, 7, 3, BN) + hand(34 - k * 2, 128 - k * 6, 1) + hl('M58 96 Q48 100 44 106', .3);
  return svg(180, 220, d + shadow(88, 210, 60, 6) + wings + tail + backArm + legs + torso + pv('head', 88, 88, maw + head + crown) + pv('arm', 62, 98, frontArm));
};

/* ---------- Cactus Warlord (Elite Wüste): gerippter Saguaro-Körper (Rippen mit Licht/Schatten, Areolen mit Stachelbüscheln),
   Kampfnarben, Wurzeln im Sandhügel, schmales gezacktes Maul statt Comic-Grinsen, Brauenwulst, glühende Schlitzaugen, Nase mittig.
   Thorns-Stufen wie bisher (th 2–8: Stacheln länger/dichter, ab 7 rot glühend), Teile pv('back') / pv('arm') unverändert. ---------- */
const rwCactus = (st = {}) => { const id = uid('cr2', st), th = st.th == null ? 2 : st.th, lv = th >= 7 ? 3 : th >= 4 ? 2 : 1;
  const G = '#3aa03a', GD = '#165a20', GL = '#86d860', SP = ['#f4ecd0', '#ffd890', '#ff7a4a'][lv - 1];
  const d = defs(lg(id + 'c', GL, G, false, GD) + lg(id + 'r1', lt(GL, .1), G) + lg(id + 'r2', G, mix(G, GD, .5)) + lg(id + 'cb', '#5ab84a', '#2a7a2a', false, '#124a18')
    + lg(id + 'bl', '#ffffff', '#9aa4b4', false) + lg(id + 'gd', '#ffe58a', '#b07a1a') + lg(id + 'sand', '#f0c070', '#b8782a') + rg(id + 'ey', '#fff6a0', '#ff8a1a', .5, .5, .7)
    + glowG(id + 'eg', '#ff4a1a', .55) + glowG(id + 'rg', '#ff3a1a', .45) + lg(id + 'mo', '#5a0a10', '#1a0204'));
  const spines = pts => pts.map(([x, y, a]) => spike(x, y, a, 6 + lv * 3.4, 3.4, SP)).join('');
  /* Areole: weißer Flaum + kleines Stachelbüschel (zählt nicht als Thorns-Stachel) */
  const areole = (x, y) => C(x, y, 1.8, '#f4f0dc', .8) + spike(x, y, -120, 4 + lv, 1.4, SP) + spike(x, y, -60, 4 + lv, 1.4, SP);
  const tf = (x, y, rot, dir) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${dir} 1)">`;
  const blade = (x, y, rot, dir) => tf(x, y, rot, dir) + P('M-3 -13 Q-4 -44 14 -76 Q6 -54 9 -34 Q8 -22 4 -13Z', `url(#${id}bl)`, 1.9) + line('M0 -16 Q0 -44 11 -68', '#fff', 1, .35)
    + line('M4 -30 l3 -2 M6 -44 l3 -2', '#6a7080', 1, .6) + P('M-13 -15 Q0 -10 13 -15 L12 -10 Q0 -6 -12 -10Z', `url(#${id}gd)`, 1.6) + `</g>`;
  const hilt = (x, y, rot, dir) => tf(x, y, rot, dir) + P('M-2.4 -6 L2.4 -6 L2.4 15 L-2.4 15Z', '#4a2a14', 1.4) + line('M-2 4 L2 1 M-2 10 L2 7', '#8a5a2a', 1) + C(0, 18, 3.6, `url(#${id}gd)`, 1.4) + `</g>`;
  const fist = (x, y, sx) => E(x, y, 11, 10, `url(#${id}c)`, 2.2) + `<path d="M${x - 9 * sx} ${y - 4} L${x - 2 * sx} ${y - 4} M${x - 10 * sx} ${y + 1} L${x - 2 * sx} ${y + 1} M${x - 9 * sx} ${y + 6} L${x - 2 * sx} ${y + 6}" stroke="${GD}" stroke-width="1.6" stroke-linecap="round"/>`
    + P(`M${x + 2 * sx} ${y - 8} Q${x + 10 * sx} ${y - 6} ${x + 8 * sx} ${y + 2}`, 'none', 2.2) + hl(`M${x - 6} ${y - 6} Q${x} ${y - 9} ${x + 5} ${y - 7}`, .4);
  /* gerippte Arme */
  const backArm = P('M118 150 Q160 152 158 114 L158 98 L140 98 L140 114 Q138 134 118 134Z', `url(#${id}cb)`, 2.2) + line('M149 100 L149 116 Q148 140 120 142', GD, 1.6, .7)
    + shade('M152 100 L158 100 L158 114 Q160 152 118 150 L118 146 Q152 146 152 114Z', GD, .4) + areole(144, 128) + spines([[158, 112, -10], [140, 146, 70]].concat(lv > 2 ? [[158, 128, 0], [148, 150, 80]] : []));
  const frontArm = P('M62 156 Q20 158 22 120 L22 102 L40 102 L40 120 Q42 140 62 140Z', `url(#${id}c)`, 2.2) + line('M31 104 L31 120 Q32 146 60 148', GD, 1.6, .7)
    + shade('M22 104 L27 104 L27 120 Q28 150 62 152 L62 156 Q20 158 22 120Z', '#fff', .12) + areole(36, 132) + spines([[22, 116, 190], [40, 152, 110]].concat(lv > 2 ? [[22, 132, 180], [30, 154, 130]] : []));
  /* Sandhügel mit Wurzeln */
  const mound = line('M64 202 Q52 206 44 212 M118 202 Q130 206 138 212 M80 204 Q74 210 70 214', '#6a4a1e', 3.4) + line('M64 202 Q52 206 44 212 M118 202 Q130 206 138 212', '#9a6a2e', 1.6)
    + P('M30 214 Q50 196 90 196 Q132 196 152 214Z', `url(#${id}sand)`, 2.2) + line('M44 210 Q60 202 76 204 M104 204 Q120 202 136 210', '#ffe0a0', 1.6, .7) + line('M52 208 Q60 205 68 206 M106 206 Q116 204 124 208', '#8a5a1a', 1.2, .6);
  /* Körper: 5 Rippen mit eigenem Verlauf, Rillen dunkel, Schattenseite rechts */
  const S = 'M60 206 Q54 150 58 106 Q62 66 92 64 Q120 66 124 106 Q128 150 122 206Z';
  const ribs = [[60, 74, 'r2'], [74, 88, 'r1'], [88, 100, 'r1'], [100, 112, 'r2'], [112, 124, 'r2']].map(([a, b, g]) => P(`M${a} 206 Q${a - 3} 140 ${a + 2} ${a < 80 ? 92 : 76} Q${(a + b) / 2} 64 ${b - 2} ${b > 104 ? 92 : 76} Q${b + 3} 140 ${b} 206Z`, `url(#${id}${g})`, 0, ' opacity=".55"')).join('');
  const body = (lv === 3 ? glow(90, 140, 62, id + 'rg') : '') + P(S, `url(#${id}c)`, 2.6) + `<clipPath id="${id}bc"><path d="${S}"/></clipPath><g clip-path="url(#${id}bc)">${ribs}</g>`
    + line('M74 74 Q68 140 72 204 M88 66 Q86 140 88 204 M100 66 Q102 140 100 204 M112 78 Q116 140 112 204', GD, 1.8, .8)
    + shade('M108 70 Q126 92 124 150 L122 204 L112 204 Q120 130 108 70Z', GD, .45) + hl('M64 112 Q62 150 64 186', .35, 1.3) + hl('M80 80 Q78 100 79 118', .25, 1)
    + line('M66 168 l10 -6 M68 176 l8 -4 M114 158 l-8 8', '#d8f0b0', 1.4, .55) + line('M66 168 l10 -6 M114 158 l-8 8', OL, .7, .5)
    + [[81, 152], [94, 170], [107, 186], [80, 186], [94, 140]].map(([x, y]) => areole(x, y)).join('');
  const bodySp = [[58, 124, 190], [58, 156, 180], [60, 186, 178], [124, 122, -10], [126, 156, 0], [123, 186, 2], [66, 80, 225], [118, 82, -45]]
    .concat(lv > 1 ? [[57, 140, 185], [58, 172, 180], [126, 138, -5], [125, 172, 0], [80, 160, 205], [104, 168, -25]] : [], lv > 2 ? [[60, 98, 200], [124, 100, -20], [72, 188, 200], [110, 186, -20], [92, 182, -90], [86, 148, -110]] : []);
  /* Gesicht: Brauenwulst, Schlitzaugen, Nase mittig zwischen den Augen, schmales gezacktes Maul, Wangenschatten */
  const face = glow(77, 108, 11, id + 'eg') + glow(103, 108, 11, id + 'eg')
    + shade('M64 116 Q72 126 80 122 Q74 130 66 126Z M116 116 Q108 126 100 122 Q106 130 114 126Z', GD, .45)
    + P('M66 103 L85 108 Q77 115 68 112Z', `url(#${id}ey)`, 1.5) + P('M114 103 L95 108 Q103 115 112 112Z', `url(#${id}ey)`, 1.5) + E(77, 109, 1.6, 3, OL, 0) + E(103, 109, 1.6, 3, OL, 0)
    + P('M60 96 Q74 95 88 104 L92 104 Q106 95 120 96 L119 101 Q106 102 93 109 L87 109 Q74 102 61 101Z', GD, 2)
    + P('M90 106 Q87.6 113 86.6 118 Q90 120.4 93.4 118 Q92.4 113 90 106Z', mix(G, GD, .35), 1.3)
    + P('M72 128 Q82 124 90 126 Q98 124 108 128 Q104 138 90 138 Q76 138 72 128Z', `url(#${id}mo)`, 2)
    + `<path d="M74 128 L77 133 L80 127 L84 133 L88 126 L92 133 L96 126 L100 133 L103 127 L106 132" fill="none" stroke="#f4ecd8" stroke-width="1.8" stroke-linejoin="round"/>`
    + line('M104 84 L110 106', '#b8e890', 1.2, .5) + line('M104 84 L110 106', OL, .8, .6);
  const crown = `<g transform="rotate(-8 92 64)">` + P('M72 70 L69 46 L79 56 L85 38 L92 54 L100 38 L104 56 L114 46 L112 70Z', `url(#${id}gd)`, 2) + P('M72 66 L112 66 L112 72 L72 72Z', '#c8901e', 1.4)
    + line('M79 56 L80 66 M92 54 L92 66 M104 56 L104 66', '#a8701a', 1, .6) + C(92, 60, 3.6, '#e8302a', 1.2) + C(91, 59, 1, '#fff', 0, ' opacity=".6"') + hl('M76 64 L75 52', .4) + `</g>`;
  return svg(180, 222, d + shadow(90, 214, 62, 6) + pv('back', 118, 142, blade(149, 92, 18, 1) + backArm + hilt(149, 92, 18, 1) + fist(149, 92, -1))
    + pv('arm', 62, 148, blade(31, 96, -18, -1) + frontArm + hilt(31, 96, -18, -1) + fist(31, 96, 1)) + mound + body + spines(bodySp) + face + crown);
};

/* ---------- Käfer-Helfer: Gliederbein mit Gelenkknoten, Flügeldecke mit Rillen ---------- */
const jleg = (pts, w, col, jc) => { let s = '';
  for(let i = 0; i < pts.length - 1; i++) s += limb(`M${n(pts[i][0])} ${n(pts[i][1])} L${n(pts[i + 1][0])} ${n(pts[i + 1][1])}`, w * (1 - .2 * i), col);
  for(let i = 1; i < pts.length - 1; i++) s += C(pts[i][0], pts[i][1], w * .62, jc, 1.3);
  return s; };
const striae = (pts, col, op = .55, w = 1.2) => pts.map(dd => line(dd, col, w, op)).join('');

/* ---------- Khepri (Boss Wüste, alle Phasen): Gliederbeine mit Gelenken und Grabzähnen statt gleich dicker Röhren,
   Flügeldecken mit Rillen, Goldsaum und Lichtkante, Halsschild mit Sonnen-Gravur und Goldrand, Kopfschild mit Rechen-Zähnen.
   Zustände wie bisher: stage 0–2 (Dawn/Zenith/Dusk mit rad 1–3), 3 (Night), 'eclipse'. Anker anc('sun') unverändert. ---------- */
const rwKhepri = (st = {}) => { const id = uid('kh2', st), stage = st.stage == null ? 0 : st.stage, ecl = stage === 'eclipse', night = stage === 3, rad = ecl || night ? 0 : (st.rad || 1), dial = ecl ? -1 : stage;
  const LA = '#2c4cb0', LAD = '#14245e', GD = '#f2c23a', TQ = '#3ad0c0', X = 125;
  const SUN = [['#fff8c8', '#ffc21a', X, 52], ['#fffbe0', '#ffd23a', X, 48], ['#ffd08a', '#e8641a', X, 54], ['#c8502a', '#4a1008', 74, 186]];
  const [s0, s1, sx, sy] = ecl ? ['#2a1a1a', '#050304', X, 46] : SUN[stage], sr = night ? 44 : 36;
  const d = defs(lg(id + 'el', '#6a8af0', LA, false, '#1e348a') + lg(id + 'er', LA, LAD, false) + lg(id + 'pn', '#5a7ae8', LA, true, LAD) + lg(id + 'gd', '#ffe58a', '#c8901e') + lg(id + 'lg', '#3a4888', '#121a3c')
    + lg(id + 'jt', '#6a7ab8', '#1a2450') + rg(id + 'sun', s0, s1, .45, .4, .7) + glowG(id + 'sg', ecl ? '#ff3a1a' : night ? '#a8301a' : stage === 2 ? '#ff8a2a' : '#ffd23a', ecl ? .9 : night ? .4 : .45 + rad * .12)
    + glowG(id + 'eg', ecl ? '#ff2a2a' : '#5ff0e0', night ? .35 : .75));
  const rays = (k, len, col) => { let s = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2 + .2, r0 = sr + 3, w = .09;
      s += `<path d="M${n(sx + Math.cos(a - w) * r0)} ${n(sy + Math.sin(a - w) * r0)} L${n(sx + Math.cos(a) * (r0 + len))} ${n(sy + Math.sin(a) * (r0 + len))} L${n(sx + Math.cos(a + w) * r0)} ${n(sy + Math.sin(a + w) * r0)}Z" fill="${col}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`; } return s; };
  let sun;
  if(ecl) sun = glow(sx, sy, sr * 2.1, id + 'sg') + rays(16, 13, '#e8321a') + C(sx, sy, sr + 4, '#ff5a1a', 2.2) + C(sx, sy, sr, `url(#${id}sun)`, 2.4) + `<circle cx="${sx}" cy="${sy}" r="${sr - 6}" fill="none" stroke="#ff2a1a" stroke-width="1.2" opacity=".6"/>`;
  else sun = glow(sx, sy, sr * (night ? 1.5 : 1.3 + rad * .3), id + 'sg') + (rad >= 2 ? rays(rad === 3 ? 16 : 10, rad === 3 ? 15 : 9, stage === 2 ? '#ff9a3a' : '#ffd23a') : '') + C(sx, sy, sr, `url(#${id}sun)`, 2.6)
    + `<circle cx="${sx}" cy="${sy}" r="${sr - 7}" fill="none" stroke="${night ? '#2a0804' : '#e08a10'}" stroke-width="1.6" opacity=".6"/>` + (night ? '' : hl(`M${sx - 24} ${sy - 12} Q${sx - 18} ${sy - 25} ${sx - 5} ${sy - 30}`, .4, 1.2));
  const legC = `url(#${id}lg)`, JC = `url(#${id}jt)`;
  const both = f => f(-1) + f(1), x = (s, dx) => X + s * dx;
  /* Hinterbeine: kniend (Schenkel, Schiene, Fuß), Grabzähne an der Schiene */
  const hind = both(s => jleg([[x(s, 30), 250], [x(s, 60), 274], [x(s, 86), 281]], 11, legC, JC) + spike(x(s, 86), 281, s < 0 ? 180 : 0, 9, 4, legC)
    + spike(x(s, 72), 276, s < 0 ? 240 : -60, 6, 3, legC));
  const midP = ecl ? [[50, 186], [86, 160], [96, 122]] : night ? [[50, 190], [76, 214], [80, 250]] : [[50, 188], [84, 178], [102, 150]];
  const mid = both(s => { const [a, b, c] = midP; return jleg([[x(s, a[0]), a[1]], [x(s, b[0]), b[1]], [x(s, c[0]), c[1]]], 9, legC, JC)
    + spike(x(s, c[0]), c[1], night ? 90 : s < 0 ? (ecl ? -125 : -150) : (ecl ? -55 : -30), 8, 4, legC); });
  /* Flügeldecken: Rillen, Goldsaum, Lichtkante links, Schattenhälfte rechts */
  const ely = P(`M${X} 164 Q72 166 70 212 Q74 262 ${X} 268Z`, `url(#${id}el)`, 2.6) + P(`M${X} 164 Q178 166 180 212 Q176 262 ${X} 268Z`, `url(#${id}er)`, 2.6)
    + shade(`M${X + 40} 180 Q178 214 168 248 Q150 266 ${X + 4} 266 Q160 250 ${X + 40} 180Z`, LAD, .45)
    + striae(['M100 172 Q86 214 104 258', 'M112 168 Q102 216 114 264', 'M150 172 Q164 214 146 258', 'M138 168 Q148 216 136 264'], night ? '#0c1438' : LAD, .6)
    + striae(['M101 174 Q88 212 104 252', 'M149 174 Q162 212 146 252'], '#9ab0ff', night ? .1 : .25, 1)
    + line(`M76 200 Q74 240 ${X - 4} 264`, GD, 1.8, .9) + line(`M174 200 Q176 240 ${X + 4} 264`, GD, 1.8, .9) + line(`M${X} 166 L${X} 267`, GD, 1.8)
    + (night ? '' : hl('M82 196 Q86 180 102 172', .4, 1.2));
  const dcx = X, dcy = 214, dr = 18, ang = [200, 250, 290, 340].map(a => a * Math.PI / 180);
  const dialSvg = C(dcx, dcy, dr + 5, LAD, 1.8) + C(dcx, dcy, dr + 2, 'none', 0) + `<circle cx="${dcx}" cy="${dcy}" r="${dr + 5}" fill="none" stroke="${GD}" stroke-width="1" opacity=".6"/>`
    + `<path d="M${n(dcx + Math.cos(ang[0]) * dr)} ${n(dcy + Math.sin(ang[0]) * dr)} A${dr} ${dr} 0 0 1 ${n(dcx + Math.cos(ang[3]) * dr)} ${n(dcy + Math.sin(ang[3]) * dr)}" stroke="${GD}" stroke-width="2" fill="none" opacity=".9"/>`
    + ang.map((a, i) => C(dcx + Math.cos(a) * dr, dcy + Math.sin(a) * dr, i === dial ? 3.6 : 2, i === dial ? (i === 3 ? '#8aa0ff' : '#ffe58a') : '#8a6a20', 1)).join('')
    + (ecl ? C(dcx, dcy - dr, 3.6, '#ff3a1a', 1) : `<path d="M${dcx} ${dcy} L${n(dcx + Math.cos(ang[dial]) * (dr - 4))} ${n(dcy + Math.sin(ang[dial]) * (dr - 4))}" stroke="${GD}" stroke-width="2" stroke-linecap="round"/>`) + C(dcx, dcy, 2.4, GD, 1);
  /* Halsschild mit Goldrand und Sonnen-Gravur */
  const pron = P(`M80 166 Q80 134 ${X} 128 Q170 134 170 166 Q150 176 ${X} 172 Q100 176 80 166Z`, `url(#${id}pn)`, 2.6)
    + line(`M86 162 Q84 138 ${X} 133 Q166 138 164 162`, GD, 1.4, .7) + line(`M88 162 Q${X} 172 162 162`, GD, 1.8, .9)
    + shade(`M150 136 Q170 144 170 166 Q160 172 148 172 Q160 156 150 136Z`, LAD, .4)
    + C(X, 152, 6, 'none', 0) + `<circle cx="${X}" cy="152" r="6" fill="none" stroke="${GD}" stroke-width="1.4" opacity=".8"/>`
    + [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2; return line(`M${n(X + Math.cos(a) * 8)} ${n(152 + Math.sin(a) * 8)} L${n(X + Math.cos(a) * 11)} ${n(152 + Math.sin(a) * 11)}`, GD, 1.2, .7); }).join('')
    + (night ? '' : hl('M92 146 Q100 136 116 133', .4, 1.1));
  /* Vorderbeine: Sonne über dem Kopf (Night hängend), Schiene mit Grabzähnen */
  const hand = s => ecl ? [x(s, 40), sy + 14] : [x(s, 36), sy + 12];
  const elb = s => ecl ? [x(s, 92), 104] : night ? [x(s, 64), 186] : [x(s, 82), 116];
  const fore = both(s => { const [hx, hy] = night ? [x(s, 52), 228] : hand(s), [ex, ey] = elb(s), sh = [x(s, 38), 146];
    const teethS = night ? '' : [.3, .5, .7].map(t => { const px = ex + (hx - ex) * t, py = ey + (hy - ey) * t; return spike(px, py, s < 0 ? (ecl ? 200 : 210) : (ecl ? -20 : -30), 8, 4, legC); }).join('');
    return jleg([sh, [ex, ey], [hx, hy]], 11, legC, JC) + teethS
      + (night ? spike(hx, hy, 90, 9, 4, legC) : spike(hx, hy, s < 0 ? -40 : 220, 9, 4, legC) + spike(hx, hy, s < 0 ? -80 : 260, 8, 4, legC)); });
  const ec = ecl ? '#ff3a2a' : night ? '#2a8a80' : TQ;
  const eyeU = (ex, ey, up) => glow(ex, ey, 12, id + 'eg') + E(ex, ey, 6, 5, ec, 1.4) + C(ex, ey + (up ? -2 : 2), 2.3, OL, 0) + C(ex - 1.6, ey - 1.6, 1.1, '#fff', 0, ' opacity=".7"');
  const ant = both(s => night ? line(`M${x(s, 18)} 128 Q${x(s, 34)} 132 ${x(s, 40)} 140`, OL, 2.6) + E(x(s, 42), 142, 4, 5, GD, 1.2)
    : line(`M${x(s, 22)} 120 Q${x(s, 36)} 112 ${x(s, 44)} 104`, OL, 2.8) + `<g transform="rotate(${s * 35} ${x(s, 46)} 100)">` + [-4, 0, 4].map(o => E(x(s, 46), 100 + o, 4.4, 2, GD, 1.1)).join('') + `</g>`);
  const head = night
    ? ant + P(`M100 132 Q98 118 ${X} 114 Q152 118 150 132 L146 146 L140 138 L134 148 L${X} 140 L116 148 L110 138 L104 146Z`, `url(#${id}gd)`, 2.4)
      + shade(`M${X + 8} 116 Q152 118 150 132 L146 146 L140 138 L134 148 L${X} 140Z`, '#8a5a10', .35) + eyeU(106, 128, false) + eyeU(144, 128, false)
    : ant + P(`M100 134 Q92 118 96 104 Q98 96 104 94 Q106 88 112 89 Q116 84 121 86 Q${X} 82 129 86 Q134 84 138 89 Q144 88 146 94 Q152 96 154 104 Q158 118 150 134 Q${X} 141 100 134Z`, `url(#${id}gd)`, 2.4)
      + shade(`M138 89 Q144 88 146 94 Q152 96 154 104 Q158 118 150 134 Q140 138 132 138 Q150 116 138 89Z`, '#8a5a10', .35)
      + line(`M${X} 110 L${X} 89 M${X} 110 L113 92 M${X} 110 L137 92 M${X} 110 L103 99 M${X} 110 L147 99`, '#a8701a', 1.4, .85) + C(X, 110, 3, '#c8901e', 1)
      + eyeU(105, 120, true) + eyeU(145, 120, true) + hl('M106 104 Q112 96 118 94', .4, 1);
  return bsvg(250, 290, d + shadow(X, 281, 92, 8) + sun + hind + mid + ely + dialSvg + fore + pron + head + anc('sun', sx, sy));
};

/* ---------- Scarab Egg: Bernstein-Ei im Sandnest, Adern, Larve als Schatten, Risse je Stufe (crack 0–2) ---------- */
const rwEgg = (st = {}) => { const id = uid('se2', st), k = st.crack || 0;
  const d = defs(rg(id + 'egg', '#fff4c0', '#d8a030', .38, .3, .85) + glowG(id + 'eg', '#ffb02a', .4 + k * .15) + lg(id + 'sand', '#f0d090', '#b8904a') + rg(id + 'in', '#ffd060', '#e08a10', .5, .5, .6));
  const nest = P('M10 88 Q16 76 26 78 Q40 72 54 78 Q64 76 70 88Z', `url(#${id}sand)`, 2) + line('M16 86 Q28 80 40 82 M46 82 Q56 80 64 86', '#8a6a3a', 1.1, .6);
  const egg = E(40, 56, 21, 27, `url(#${id}egg)`, 2.4) + shade('M50 32 Q62 44 60 62 Q58 80 40 83 Q56 70 50 32Z', '#a8641a', .35)
    + P('M34 50 Q40 44 46 50 Q48 60 40 66 Q32 60 34 50Z', '#a8641a', 0, ' opacity=".3"') + line('M36 52 h8 M35 57 h10 M37 62 h6', '#a8641a', 1, .35)
    + line('M24 48 Q32 56 28 70 M54 40 Q48 54 56 66 M30 36 Q34 42 32 50', '#e8701a', 1.3, .6) + hl('M27 44 Q29 36 36 32', .45);
  const cr = k ? `<path d="M30 34 L36 44 L32 50 L40 56" stroke="${OL}" stroke-width="2" fill="none" stroke-linejoin="round"/>` + glow(36, 46, 6, id + 'eg') : '';
  const cr2 = k > 1 ? `<path d="M52 44 L46 54 L52 60 L46 70 M28 66 L36 70" stroke="${OL}" stroke-width="2" fill="none" stroke-linejoin="round"/>` + P('M44 30 L50 24 L54 32 L48 36Z', `url(#${id}egg)`, 1.4)
    + E(38, 50, 3, 2, '#3ad0c0', 0, ' opacity=".9"') + C(37, 49.4, .7, '#fff', 0, ' opacity=".7"') : '';
  return svg(80, 96, d + shadow(40, 90, 26, 4) + glow(40, 58, 26 + k * 6, id + 'eg') + nest + egg + cr + cr2 + P('M18 86 Q26 82 34 86 Q30 90 20 90Z', `url(#${id}sand)`, 1.2));
};

/* ---------- Sun-Roller (Khepri-Beschwörung): Mistkäfer schiebt die Sonnenkugel kopfüber, Gliederbeine, Rillen, Kopfschild ---------- */
const rwRoller = (st = {}) => { const id = uid('sr2', st), sl = st.sunless;
  const LA = '#2c4cb0', LAD = '#14245e', GD = '#f2c23a';
  const d = defs(lg(id + 's', '#5a7ae8', LA, true, LAD) + lg(id + 'gd', '#ffe58a', '#c8901e') + rg(id + 'sun', sl ? '#b8b8c0' : '#fff6c0', sl ? '#4a4a56' : '#ffb21a', .4, .35, .75) + glowG(id + 'sg', '#ffd23a', sl ? 0 : .5)
    + lg(id + 'lg', '#3a4888', '#0e1430') + lg(id + 'jt', '#6a7ab8', '#1a2450'));
  const legC = `url(#${id}lg)`, JC = `url(#${id}jt)`;
  const ball = glow(30, 72, 30, id + 'sg') + C(30, 72, 20, `url(#${id}sun)`, 2.4) + `<circle cx="30" cy="72" r="14" fill="none" stroke="${sl ? '#3a3a44' : '#e08a10'}" stroke-width="1.2" opacity=".6"/>`
    + line('M16 78 Q24 84 34 80 M20 64 Q28 60 38 66', sl ? '#5a5a66' : '#e8a020', 1.1, .6) + shade('M42 62 Q52 74 44 86 Q34 94 22 90 Q40 86 42 62Z', sl ? '#2a2a34' : '#c8641a', .3)
    + (sl ? `<path d="M36 62 A10 10 0 1 0 38 82 A8 8 0 1 1 36 62Z" fill="#d8dce8" stroke="${OL}" stroke-width="1"/>` : hl('M18 66 Q20 58 28 55', .45));
  const legs = jleg([[70, 82], [66, 92], [60, 99]], 5, legC, JC) + jleg([[84, 84], [88, 92], [86, 99]], 5, legC, JC) + jleg([[96, 80], [104, 88], [108, 97]], 5, legC, JC)
    + jleg([[60, 70], [52, 64], [46, 58]], 4.6, legC, JC) + jleg([[62, 76], [54, 80], [48, 80]], 4.6, legC, JC)
    + spike(60, 99, 180, 5, 2.4, legC) + spike(108, 97, 0, 5, 2.4, legC) + spike(46, 58, 220, 5, 2.4, legC);
  const shell = P('M54 70 Q58 46 82 44 Q104 46 108 66 Q106 86 82 88 Q60 88 54 70Z', `url(#${id}s)`, 2.2) + shade('M90 46 Q106 50 108 66 Q106 86 84 88 Q102 72 90 46Z', LAD, .4)
    + `<path d="M84 44 Q84 66 82 88" stroke="${OL}" stroke-width="1.6"/>` + striae(['M66 52 Q60 68 66 82', 'M74 47 Q70 66 74 86', 'M94 48 Q100 66 96 84'], LAD, .55, 1)
    + line('M60 76 Q82 84 104 74', GD, 1.4, .9) + hl('M64 56 Q72 48 82 47', .4);
  const head = P('M56 64 Q50 58 44 62 L40 63 L43 66 L38 68 L43 71 L40 74 L45 76 Q50 80 56 78Z', `url(#${id}gd)`, 1.8) + line('M42 64 L46 66 M40 69 L45 70 M42 74 L46 74', '#a8701a', 1, .8)
    + E(52, 68, 2.6, 2.2, '#3ad0c0', 1) + C(51.4, 67.4, .6, '#fff', 0, ' opacity=".7"') + line('M54 62 Q52 54 48 52', OL, 1.6) + E(47, 51, 2.4, 1.4, GD, .9);
  return svg(120, 104, d + shadow(64, 100, 48, 4) + ball + legs + shell + head);
};

/* ---------- Royal Scarab (aus den Eiern der Scarab Queen): Rillen und Goldsaum auf dem Panzer, Gliederbeine mit Gelenken ---------- */
const rwRoyal = (st = {}) => { const id = uid('rsc2', st), TQ = '#3ad0c0';
  const d = defs(lg(id + 's', '#8af0e4', '#2fc4b8', true, '#126a6e') + lg(id + 'gd', '#ffe58a', '#c8901e') + lg(id + 'lg', '#3a4a88', '#0c1438') + lg(id + 'jt', '#6a7ab8', '#1a2450') + glowG(id + 'tg', TQ, .6));
  const legC = `url(#${id}lg)`, JC = `url(#${id}jt)`;
  const legs = jleg([[50, 78], [40, 90], [34, 101]], 5, legC, JC) + jleg([[70, 82], [72, 92], [70, 102]], 5, legC, JC) + jleg([[88, 78], [98, 88], [104, 100]], 5, legC, JC)
    + spike(34, 101, 180, 5, 2.4, legC) + spike(104, 100, 0, 5, 2.4, legC) + spike(40, 90, 210, 5, 2.4, legC) + spike(98, 88, -30, 5, 2.4, legC);
  const shell = P('M36 70 Q38 40 70 36 Q100 40 104 70 Q100 90 70 92 Q40 90 36 70Z', `url(#${id}s)`, 2.4) + shade('M84 40 Q102 48 104 70 Q100 90 72 92 Q96 76 84 40Z', '#126a6e', .4)
    + `<path d="M70 36 L70 92" stroke="${OL}" stroke-width="1.8"/>` + striae(['M50 46 Q42 66 50 86', 'M60 40 Q56 66 60 90', 'M80 40 Q84 66 80 90', 'M90 46 Q98 66 90 86'], '#126a6e', .5, 1.1)
    + line('M40 76 Q70 88 100 76', '#e8c050', 1.8, .95) + line('M48 56 Q58 50 66 54 M74 54 Q84 50 94 58', TQ, 1.4, .8) + hl('M46 54 Q54 44 66 41', .4);
  const club = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${[-3, 0, 3].map(o => E(x + o * .2, y + o, 3.6, 1.5, '#f2c23a', 1.1)).join('')}</g>`;
  const head = limb('M20 60 Q14 54 13 46', 1.8, '#c8901e') + club(12, 43, -20)
    + P('M27 78 Q17 82 12 90 Q14 93 17 91 Q19 85 28 82Z', '#0c1438', 1.5)
    + P('M21 74 Q9 74 3 82 Q3 86 7 86 Q7 80 13 79 Q17 78 22 79Z', `url(#${id}lg)`, 1.6) + line('M19 75 Q10 76 6 81', '#e8c050', 1, .75)
    + P('M40 56 Q32 46 22 49 L8 50 L15 55 L4 57 L14 61 L3 64 L14 67 L6 72 L16 72 Q20 80 30 80 Q40 78 40 68Z', `url(#${id}lg)`, 2.2)
    + line('M10 51 L15 55 M6 57 L14 61 M5 64 L14 67 M8 71 L16 72', '#e8c050', 1.3, .85) + line('M22 52 Q26 64 22 76', '#3a4c9a', 1.2, .6)
    + glow(28, 63, 7, id + 'tg') + E(28, 63, 3.6, 3, TQ, 1.2) + C(27, 62, .8, '#fff', 0, ' opacity=".7"') + `<path d="M22 57 L34 61" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>` + hl('M26 52 Q32 50 37 54', .4)
    + `<g transform="translate(30 50)">${P('M-9 0 L-10 -10 L-5 -5 L0 -13 L5 -5 L10 -10 L9 0Z', `url(#${id}gd)`, 1.6)}${C(0, -4, 1.8, TQ, .8)}</g>`;
  return svg(112, 108, d + shadow(62, 102, 44, 4) + legs + shell + head);
};

/* ---------- Restless Dead (Diener der Sleepless Bell): zerrissenes Leichentuch mit Falten und Fransen, Binden, Erdflecken,
   verrottender Arm mit Knochenfingern, Grabkreuz und aufbrechender Erdhügel. rise 0..1 und Teile back/head/arm wie bisher. 112×150 ---------- */
const RD = ['#b8d0b8', '#7a9a86', '#3e5a4e'], SHR = ['#f0ecdc', '#c8c0a8', '#8a826c'];
const rwRestless = (st = {}) => { const id = uid('rd2', st), rise = st.rise == null ? 1 : Math.max(0, Math.min(1, st.rise));
  const d = defs(lg(id + 's', RD[0], RD[1], false, RD[2]) + lg(id + 'h', SHR[0], SHR[1], false, SHR[2]) + lg(id + 'hv', SHR[0], SHR[2]) + glowG(id + 'eg', '#9affe8', .8) + lg(id + 'dt', '#6a4a32', '#2a1a10')
    + `<clipPath id="${id}cp"><rect x="-20" y="-40" width="160" height="${n(182 - (rise < 1 ? 6 : 0))}"/></clipPath>`);
  const dy = n((1 - rise) * 128);
  /* Leichentuch: gebeugt, Faltenzüge, Binden quer, zerfetzter Saum */
  const body = P('M40 70 Q56 60 74 66 Q82 90 86 124 L88 132 L82 128 L80 138 L74 130 L68 140 L62 130 L56 139 L50 129 L44 138 L40 128 L34 134 Q34 100 40 70Z', `url(#${id}h)`, 2.2)
    + shade('M74 66 Q82 90 86 124 L88 132 L82 128 L80 138 L74 130 Q76 100 70 68Z', SHR[2], .45)
    + line('M48 74 Q46 100 50 128 M60 68 Q58 100 62 130 M70 70 Q72 100 74 128', SHR[2], 1.2, .55)
    + P('M38 84 Q60 78 82 88 L83 94 Q60 84 38 90Z', `url(#${id}hv)`, 1.3) + P('M36 106 Q60 98 85 110 L85 116 Q60 104 36 112Z', `url(#${id}hv)`, 1.3)
    + line('M44 87 l2 4 M72 91 l1 4 M50 106 l2 5', SHR[2], 1, .7)
    + E(52, 96, 4, 2.6, '#5a4030', 0, ' opacity=".45"') + E(72, 118, 4.4, 3, '#5a4030', 0, ' opacity=".4"') + E(44, 122, 3, 2, '#5a4030', 0, ' opacity=".4"') + hl('M42 78 Q38 100 40 122', .35);
  const backArm = limb('M72 72 Q84 86 80 100', 5, `url(#${id}s)`) + line('M78 100 L80 106 M81 100 L84 105 M76 101 L76 107', RD[2], 1.8);
  /* Kopf: eingefallen, Kapuze aus Leichentuch mit Saum, Nase mittig zwischen den Augen */
  const head = P('M36 56 Q34 30 54 28 Q72 30 72 52 Q70 64 54 68 Q40 66 36 56Z', `url(#${id}h)`, 2.2) + line('M40 40 Q54 32 68 40', SHR[2], 1.1, .6)
    + P('M42 54 Q40 38 54 37 Q66 38 66 52 Q64 62 54 64 Q44 62 42 54Z', `url(#${id}s)`, 1.8) + shade('M60 40 Q66 44 66 52 Q64 62 56 64 Q64 54 60 40Z', RD[2], .4)
    + E(49, 48, 4, 3.6, RD[2], 1) + E(59, 48, 4, 3.6, RD[2], 1) + glow(49, 48, 7, id + 'eg') + glow(59, 48, 7, id + 'eg') + C(48.4, 48, 1.7, '#d8fff4', 0) + C(58.4, 48, 1.7, '#d8fff4', 0)
    + P('M54 47 Q53 51 52.4 54 Q54 55.4 55.6 54 Q55 51 54 47Z', RD[2], .9)
    + P('M47 57 Q54 55 61 57 L60 62 Q54 64 48 62Z', '#1a1410', 1.3) + line('M50 57 L50 60 M53 56.6 L53 59 M57 56.6 L57 60', '#e8e0c8', 1.2)
    + line('M44 42 L52 45 M64 42 L56 45', RD[2], 1.6) + line('M46 52 Q48 56 46 60', RD[2], .9, .5) + hl('M40 44 Q42 34 50 31', .4);
  /* vorderer Arm: zerrissener Ärmel, verrottete Haut, Knochenfinger */
  const frontArm = limb('M44 74 Q30 84 18 82', 5.4, `url(#${id}s)`) + line('M36 80 Q30 82 26 82', RD[2], 1, .6)
    + P('M40 72 Q32 84 30 90 L34 88 L35 93 L39 89 L41 93 Q44 82 48 76Z', `url(#${id}h)`, 1.4)
    + line('M18 82 L9 77 M18 82 L8 82 M18 83 L10 88 M19 80 L14 73', RD[2], 3.6) + line('M18 82 L9 77 M18 82 L8 82 M18 83 L10 88 M19 80 L14 73', '#e8e4d0', 1.5);
  const fig = `<g transform="translate(0 ${dy})">${pv('back', 72, 72, backArm)}${body}${pv('head', 54, 66, head)}${pv('arm', 44, 74, frontArm)}</g>`;
  const cross = P('M90 142 L90 92 L84 92 L84 84 L90 84 L90 76 L98 76 L98 84 L104 84 L104 92 L98 92 L98 142Z', `url(#${id}dt)`, 1.8) + line('M94 80 V138 M86 88 H102', '#2a1a10', 1, .5)
    + line('M92 100 l4 6 M93 118 l3 -4', '#2a1a10', 1, .6) + hl('M91 80 V96', .3);
  const k = Math.min(1, rise * 3), mound = P(`M10 144 Q16 ${n(132 - k * 4)} 30 ${n(134 - k * 6)} Q44 ${n(128 - k * 4)} 58 ${n(132 - k * 6)} Q74 ${n(128 - k * 4)} 86 ${n(134 - k * 4)} Q98 136 102 144Z`, `url(#${id}dt)`, 2)
    + [[22, 132, 4], [40, 128, 3], [66, 128, 3.4], [84, 132, 3]].map(([x, y, r]) => P(`M${x - r} ${y + 2} L${x} ${y - r} L${x + r} ${y + 1}Z`, '#7a5a3a', 1.1)).join('')
    + line('M18 140 Q30 134 44 138 M62 138 Q76 132 92 140', '#8a6a4a', 1.2, .6) + (rise < 1 ? line('M30 136 L36 130 L42 134 M60 134 L66 128 L72 132', '#140c06', 1.4) : '');
  return svg(112, 150, d + `<ellipse cx="56" cy="144" rx="44" ry="5" fill="#000" opacity=".3"/>` + cross + `<g clip-path="url(#${id}cp)">${fig}</g>` + mound);
};


/* ---------- Einschalten ---------- */
const NEW = {miragedjinn:rwMirage, colossalworm:rwWorm, hollowdemon:rwDemon, cactuswarlord:rwCactus, khepri:rwKhepri, scarabegg:rwEgg, sunroller:rwRoller, royalscarab:rwRoyal};
for(const [k, f] of Object.entries(NEW)) if(REWORK_1208D[k]){ EBA_ART[k] = f; if(EBA_KEYS[k]) try { SVG[EBA_KEYS[k]] = f(); } catch(x){} }
if(REWORK_1208D.restlessdead){ let old = EBA_ART.restlessdead;
  Object.defineProperty(EBA_ART, 'restlessdead', {configurable:true, enumerable:true, get:() => rwRestless, set:v => { old = v; }}); }
})();
