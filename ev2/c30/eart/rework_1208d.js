/* === 08.12. Gegnerbilder-Rework Teil 4 (Stil wie die abgenommenen Bilder: Dust Djinn, Sandworm Ravager, Bat Matriarch, Poacher; Regel 17b, Glanz sehr dezent 1b,
   Nase mittig zwischen den Augen): Mirage Djinn, Colossal Sandworm, Hollow Crown Demon, Cactus Warlord, Khepri (alle Phasen), Scarab Egg, Sun-Roller,
   Royal Scarab, Restless Dead.
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208D auf 0 -> altes Bild. Größe, Farben, Zustände (st), Teile pv(...) und Anker anc(...) wie bisher,
   damit eliteatk.js, enemyart.js (eaState) und die Hired-Blades-Beutel (evPurse, ruft EBA_ART[el] zur Laufzeit) unverändert weiterlaufen.
   Eingehängt in ev2/c30.py direkt nach rework_1208c.js (nach elite/desert.js, summons.js, bosses.js, events.js; vor ebaInstall).
   Restless Dead wird erst später in ev_art_0812.js definiert: deshalb Eigenschaft mit Getter/Setter (Setter merkt sich das alte Bild für Schalter 0). */
const REWORK_1208D = {miragedjinn:1, colossalworm:1, khepri:1, royalscarab:1, restlessdead:1};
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
const NEW = {miragedjinn:rwMirage, colossalworm:rwWorm, khepri:rwKhepri, royalscarab:rwRoyal};
for(const [k, f] of Object.entries(NEW)) if(REWORK_1208D[k]){ EBA_ART[k] = f; if(EBA_KEYS[k]) try { SVG[EBA_KEYS[k]] = f(); } catch(x){} }
if(REWORK_1208D.restlessdead){ let old = EBA_ART.restlessdead;
  Object.defineProperty(EBA_ART, 'restlessdead', {configurable:true, enumerable:true, get:() => rwRestless, set:v => { old = v; }}); }
})();
