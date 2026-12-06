/* ===================== ENTWURF (nicht eingebaut): Citadel-Event „The Fortune Engine“ (Design: tools/biome_citadel.md 7.6) =====================
   Stil wie die übrigen Citadel-Entwürfe: flach, kräftige Farben, Kontur #1c1014, Verläufe 2–3 Stufen, Glanz nur als feine schwache Linie.
   FORTUNE.scene(st, layout)  komplettes Szenenbild 1280×720 (layout 'event' = Automat rechts wie die übrigen EVBG2-Szenen, 'stage' = Automat Mitte, für die Zieh-Animation)
   FORTUNE.machine(st)        der Automat allein (lokal 0..320 × 0..620, Fuß bei y 620), Zustand st:
     rust 0–6      Rost-Stufe (Flecken wachsen, Manometer wandert nach Rot, kaputte Lampen, ab 4 ruckelnde Walzen, ab 6 tropft rostiges Wasser)
     reels [p0,p1,p2]  Walzenstellung (Symbol-Index auf dem Streifen FORTUNE.STRIP, auch Kommazahlen), blur [b0,b1,b2] 0..1 Bewegungsunschärfe
     lever 0..1    Hebel (0 oben, 1 ganz unten), steam 0..1 Dampfstoß aus den zwei Ventilen
     lamps         'on' | 'run' (laufen im Kreis) | 'off' | 'gold' (blinken gold), t = Zeit in s (für Lauflicht, Tropfen, Rauch)
     brow 0..1     Wahrsagerin hebt die Augenbrauen, win 'pair'|'three'|'jackpot' (Leuchten der Gewinnlinie)
     tray [{k:'coin'|'gem'|'card', p:0..1}]  Gewinne, die in die Schale fallen
     spark 0..1    2× Rust: Knirschen, Funken, Nadel zuckt
     boom 0..1     Explosion (Nadel schlägt an, Nieten springen, Gehäuse platzt, Kopf dreht sich), wreck 1 = Wrack (rauchend)
   FORTUNE.sym(k)             Walzensymbol (coin, gem, card, crown, rust) um (0,0), ±18
   FORTUNE.icon.pull(price) / FORTUNE.icon.walk()   Optionskarten-Bilder (64×64 wie EVI)
   Einbau später: EVBG2.fortune = () => FORTUNE.scene({rust:0}); EVI.fortunePull/fortuneWalk; Automaten-Zustand pro Held im Overlay (ev2-over). */
const FORTUNE = (() => {
const O = '#1c1014';
const BR = ['#ffe8a0', '#e0a845', '#a8702c', '#5e3a18'], CU = ['#f8b080', '#d0703e', '#8a4224', '#4a2014'];
const n = v => (+v).toFixed(1);
const rad = a => a * Math.PI / 180;
const lg = (id, stops, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${stops.map((c, i) => `<stop offset="${n(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, a, b, cx = .4, cy = .35, r = .75) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const glowG = (id, c, op = .8) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".45" stop-color="${c}" stop-opacity="${op * .4}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
const C = (cx, cy, r, fill, sw = 2, x = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ''}${x}/>`;
const E = (cx, cy, rx, ry, fill, sw = 2, x = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${sw ? ` stroke="${O}" stroke-width="${sw}"` : ''}${x}/>`;
const L = (d, col, w = 1.4, op = 1) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hl = (d, op = .25, w = 1.2) => L(d, '#fff', w, op);
const gearD = (r, k, th) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, p = (rr, aa) => `${n(Math.cos(aa) * rr)} ${n(Math.sin(aa) * rr)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const gear = (x, y, r, k, fill, rot = 0, sw = 1.6) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${P(gearD(r, k, Math.max(2, r * .22)), fill, sw)}${C(0, 0, r * .42, '#2a1a10', sw * .8)}${C(0, 0, r * .18, BR[0], sw * .6)}</g>`;
/* deterministischer Zufall */
const rnd = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const blob = (x, y, r, seed, k = 9) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, rr = r * (.78 + rnd(seed + i) * .4); d += `${i ? 'L' : 'M'}${n(x + Math.cos(a) * rr)} ${n(y + Math.sin(a) * rr * .8)}`; } return d + 'Z'; };

/* =============================== Walzensymbole (um 0,0, ±18) =============================== */
const SYMDEFS = lg('fsCoin', ['#fff2b0', '#e8b440', '#9a6418']) + lg('fsGem', ['#c8f0ff', '#3a8af0', '#1a3a9a']) + lg('fsCard', ['#c0304a', '#7a1030', '#40081c'])
  + lg('fsCrown', ['#fff2a8', '#e8b038', '#9a6418']) + lg('fsRust', ['#e89050', '#b0562a', '#5a2410']) + lg('fsNut', ['#c8ccd4', '#7a808c', '#3a3e48']);
const sym = (k) => {
  if(k === 'coin') return P(gearD(15, 16, 3), 'url(#fsCoin)', 1.8) + C(0, 0, 11, 'none', 0, ` stroke="${BR[3]}" stroke-width="1.4"`) + gear(0, 0, 5.4, 8, BR[1], 0, 1.1) + hl('M-10 -6 Q-8 -11 -2 -12', .35, 1.1);
  if(k === 'gem') return P('M-15 -5 L-8 -14 L8 -14 L15 -5 L0 16Z', 'url(#fsGem)', 2) + P('M-15 -5 L15 -5', 'none', 1.2) + L('M-8 -14 L-4 -5 L0 16 M8 -14 L4 -5 L0 16 M-4 -5 L0 -14 L4 -5', '#1a2a6a', 1, .7)
    + P('M-8 -14 L-4 -5 L-15 -5Z', '#a8e0ff', 0, ' opacity=".55"') + hl('M-6 -11 L-3 -7', .7, 1.4);
  if(k === 'card') return `<g transform="rotate(-8)">${P('M-11 -16 H11 Q13 -16 13 -14 V14 Q13 16 11 16 H-11 Q-13 16 -13 14 V-14 Q-13 -16 -11 -16Z', 'url(#fsCard)', 2)}`
    + P('M-9 -12 H9 V12 H-9Z', 'none', 1, ` stroke="${BR[1]}"`) + gear(0, 0, 5.6, 8, BR[1], 0, 1.1) + L('M-9 -12 L-5 -8 M9 -12 L5 -8 M-9 12 L-5 8 M9 12 L5 8', BR[1], 1, .8) + hl('M-10 -13 V-2', .3, 1) + '</g>';
  if(k === 'crown') return P('M-16 12 L-17 -8 L-10 -2 L-8 -12 L-3 -4 L0 -15 L3 -4 L8 -12 L10 -2 L17 -8 L16 12Z', 'url(#fsCrown)', 2)
    + P('M-16 6 H16 V12 H-16Z', BR[2], 1.4) + [-10, -3.4, 3.4, 10].map(x => C(x, 9, 1.4, BR[0], .6)).join('') + C(0, -1, 3.4, '#e83a4a', 1.2) + C(-8, -12, 1.8, BR[0], 1) + C(8, -12, 1.8, BR[0], 1) + C(0, -15, 1.8, BR[0], 1)
    + C(-17, -8, 1.6, BR[0], .9) + C(17, -8, 1.6, BR[0], .9) + hl('M-12 3 L-12 -4', .35, 1);
  if(k === 'rust') { const hex = Array.from({length:6}, (_, i) => `${i ? 'L' : 'M'}${n(Math.cos(rad(i * 60 + 30)) * 16)} ${n(Math.sin(rad(i * 60 + 30)) * 16)}`).join('') + 'Z';
    return P(hex, 'url(#fsNut)', 2) + `<path d="M2 -16 L14 -8 L14 8 L2 16 L-4 10 L2 4 L-2 -2 L4 -8Z" fill="url(#fsRust)"/>` + C(0, 0, 6.6, '#2a1a14', 1.8)
      + P(blob(-8, -6, 3.4, 3, 7), '#c0602a', .8) + P(blob(-7, 8, 2.6, 7, 7), '#c0602a', .8) + P(blob(9, 4, 2.6, 11, 7), '#8a3a14', .8) + P(hex, 'none', 2) + hl('M-12 -6 L-6 -13', .25, 1); }
  return '';
};
const STRIP = ['coin', 'gem', 'card', 'crown', 'coin', 'rust', 'gem', 'card', 'coin', 'crown', 'gem', 'rust'];
const symAt = (k, i0 = 0) => { for(let j = 0; j < STRIP.length; j++){ const i = (i0 + j) % STRIP.length; if(STRIP[i] === k) return i; } return 0; };

/* =============================== Automat =============================== */
const RUSTSPOTS = [[52, 420, 14], [262, 180, 12], [36, 520, 18], [280, 460, 15], [110, 160, 10], [230, 540, 16], [60, 330, 11], [270, 330, 10], [150, 520, 12], [200, 430, 10],
  [44, 120, 10], [282, 100, 11], [96, 450, 9], [244, 370, 12], [170, 30, 9], [120, 395, 8], [300, 560, 14], [22, 230, 9]];
const BULBS = (() => { const pts = [], x0 = 42, x1 = 278, y0 = 192, y1 = 318; for(let i = 0; i < 8; i++){ pts.push([x0 + (x1 - x0) * i / 7, y0]); } for(let i = 1; i < 3; i++) pts.push([x1, y0 + (y1 - y0) * i / 3]);
  for(let i = 7; i >= 0; i--) pts.push([x0 + (x1 - x0) * i / 7, y1]); for(let i = 2; i >= 1; i--) pts.push([x0, y0 + (y1 - y0) * i / 3]); return pts; })();
const BROKEN0 = [5, 13], BROKEN_ADD = [9, 2, 17, 11, 0, 15];
const REEL = {x:[53, 125, 197], w:66, cy:255, H:46, top:202, bot:308};
let MID = 0;
const machine = (st = {}) => {
  const id = 'fm' + (MID++), rust = Math.max(0, Math.min(6, st.rust || 0)), t = st.t || 0, boom = st.boom || 0, wreck = st.wreck || boom > .35;
  const burst = boom > .15 ? (boom - .15) / .85 : 0, pre = boom > 0 && boom <= .15;
  const shake = pre ? Math.sin(t * 90) * 3 : st.spark ? Math.sin(t * 70) * 1.2 : 0;
  const defs = `<defs>${SYMDEFS}${lg(id + 'b', [BR[0], BR[1], BR[2]], false)}${lg(id + 'bd', ['#a8702c', '#e0a845', '#c88a38', '#6a4018'], false)}${lg(id + 'cu', [CU[0], CU[1], CU[3]])}
    ${lg(id + 'wd', ['#6a3a22', '#4a2414', '#2a140a'])}${lg(id + 'pn', ['#2a5a6a', '#1a3448', '#10202e'])}${rg(id + 'fc', '#ffffff', '#ecdccc', .45, .35, .8)}${lg(id + 'tb', ['#8a3aa8', '#5a1a7a', '#3a0e52'])}
    ${lg(id + 'rl', ['#d8ccb4', '#fff8ea', '#fff8ea', '#d8ccb4'])}${glowG(id + 'bg', '#ffd070', .9)}${glowG(id + 'gg', '#fff2a0', 1)}${lg(id + 'rb', ['#ff9a8a', '#d8202a', '#7a0a10'])}
    ${glowG(id + 'wg', '#ffe890', .7)}<clipPath id="${id}win"><rect x="50" y="${REEL.top}" width="220" height="${REEL.bot - REEL.top}" rx="4"/></clipPath></defs>`;
  const dark = wreck ? .55 : 0;
  /* ---- Sockel und Gehäuse */
  const base = P('M6 560 H314 L320 620 H0Z', `url(#${id}wd)`, 2.4) + P('M6 556 H314 V566 H6Z', `url(#${id}b)`, 1.8) + L('M30 590 H290', '#1a0a04', 1.6, .6)
    + [40, 160, 280].map(x => C(x, 600, 3, BR[1], 1.2)).join('');
  const body = P('M20 150 H300 V556 H20Z', `url(#${id}bd)`, 2.6) + P('M34 168 H286 V540 H34Z', 'none', 1.6, ` stroke="${BR[3]}" opacity=".6"`)
    + L('M20 370 H300', BR[3], 2, .7) + L('M20 372 H300', BR[0], 1, .25) + hl('M28 160 V548', .2, 1.4);
  const crest = P('M28 172 V86 Q28 4 160 4 Q292 4 292 86 V172Z', `url(#${id}bd)`, 2.6) + P('M44 168 V92 Q44 22 160 22 Q276 22 276 92 V168Z', `url(#${id}pn)`, 2)
    + Array.from({length:14}, (_, i) => { const a = rad(180 + i * 180 / 13); return C(160 + Math.cos(a) * 124, 88 + Math.sin(a) * 74 + 0, 1.6, BR[0], .8); }).join('').replace(/cy="(-?\d+\.?\d*)"/g, (m, v) => `cy="${n(Math.min(+v, 168))}"`);
  /* ---- Wahrsagerin (gemalte Halbbüste): Turban mit Zahnrad-Brosche, Porzellangesicht mit Riss durch das Lächeln */
  const brow = (st.brow || 0) * 4, tilt = st.headTilt != null ? st.headTilt : wreck ? 24 : 0;
  const stars = [[70, 60], [250, 56], [86, 128], [236, 130], [120, 40], [204, 38]].map(([x, y], i) => L(`M${x - 3} ${y} H${x + 3} M${x} ${y - 3} V${y + 3}`, '#ffe8a0', 1.2, .5)).join('');
  const bust = P('M96 170 Q100 132 132 126 L188 126 Q220 132 224 170Z', `url(#${id}tb)`, 2) + P('M140 126 L160 150 L180 126Z', '#f0e4d4', 1.4) + C(160, 140, 3, BR[1], 1)
    + L('M110 150 Q118 140 128 136 M210 150 Q202 140 192 136', '#2a0a3a', 1.4, .7);
  const face = E(160, 92, 25, 31, `url(#${id}fc)`, 2)
    + L(`M144 ${82 - brow} Q150 ${78 - brow} 156 ${81 - brow}`, '#3a2018', 1.6) + L(`M164 ${81 - brow} Q170 ${78 - brow} 176 ${82 - brow}`, '#3a2018', 1.6)
    + (st.brow ? E(150, 89, 4, 3.4, '#fff', 1.2) + C(149, 89, 2, '#3a2a6a', 0) + E(170, 89, 4, 3.4, '#fff', 1.2) + C(169, 89, 2, '#3a2a6a', 0)
      : L('M145 90 Q150 93 155 90 M165 90 Q170 93 175 90', '#3a2018', 1.6) + L('M145 90 L143 92 M155 90 L157 92 M165 90 L163 92 M175 90 L177 92', '#3a2018', 1, .8))
    + E(145, 100, 4, 2.4, '#f0a0a0', 0, ' opacity=".5"') + E(175, 100, 4, 2.4, '#f0a0a0', 0, ' opacity=".5"')
    + P('M150 106 Q160 113 170 106 Q160 110 150 106Z', '#c8323a', 1.2)
    + L('M178 76 L172 92 L176 98 L164 108 L158 118', '#5a4a44', 1.1)               // Riss durch das Lächeln
    + C(136, 104, 3.4, 'none', 0, ` stroke="${BR[1]}" stroke-width="1.8"`) + C(184, 104, 3.4, 'none', 0, ` stroke="${BR[1]}" stroke-width="1.8"`) + hl('M142 72 Q146 66 152 64', .4, 1.2);
  const turban = P('M132 82 Q128 46 160 42 Q192 46 188 82 Q176 70 160 72 Q144 70 132 82Z', `url(#${id}tb)`, 2) + L('M136 66 Q160 54 184 66 M134 76 Q160 64 186 76', '#3a0e52', 1.4, .8)
    + P('M160 40 Q168 18 186 14 Q176 24 172 40Z', '#3ac8b0', 1.6) + gear(160, 60, 7, 9, BR[1], 0, 1.2) + C(160, 60, 2.6, '#3ac8b0', 1);
  const head = `<g transform="rotate(${tilt} 160 122)">${face}${turban}</g>`;
  const neck = P('M152 118 L168 118 L170 128 L150 128Z', '#ecdccc', 1.4);
  /* ---- Dampfventile oben links/rechts */
  const valve = x => P(`M${x - 6} 36 H${x + 6} V58 H${x - 6}Z`, `url(#${id}b)`, 1.6) + E(x, 34, 10, 3.4, BR[2], 1.6) + gear(x, 28, 6, 7, CU[1], t * 40, 1.1);
  const stm = st.steam ? [44, 276].map((x, j) => Array.from({length:5}, (_, i) => { const k = Math.min(1, st.steam * 1.2 - i * .08); if(k <= 0) return ''; return C(x + (j ? 1 : -1) * k * (10 + i * 8), 24 - k * (20 + i * 14), 7 + k * 10 + i * 2, '#eceef4', 0, ` opacity="${n(.85 * (1 - Math.max(0, st.steam - .6) / .4))}"`); }).join('')).join('') : '';
  /* ---- Walzenfenster */
  const reelsRaw = st.reels || [0, 4, 8], blur = st.blur || [0, 0, 0];
  const reelG = REEL.x.map((x0, i) => { let p = reelsRaw[i]; const b = blur[i] || 0;
    let s = `<rect x="${x0}" y="${REEL.top}" width="${REEL.w}" height="${REEL.bot - REEL.top}" fill="url(#${id}rl)"/>`;
    const base = Math.floor(p);
    for(let k = base - 2; k <= base + 3; k++){ const y = REEL.cy + (k - p) * REEL.H, sk = STRIP[((k % 12) + 12) % 12];
      if(y < REEL.top - 30 || y > REEL.bot + 30) continue;
      if(b > .3) s += `<g transform="translate(${x0 + REEL.w / 2} ${n(y)}) scale(1 ${n(1 + b * .9)})" opacity="${n(1 - b * .55)}">${sym(sk)}</g>`;
      else s += `<g transform="translate(${x0 + REEL.w / 2} ${n(y)})">${sym(sk)}</g>`; }
    if(b > .3) s += Array.from({length:5}, (_, j) => L(`M${x0 + 8 + j * 12} ${REEL.top + 4} V${REEL.bot - 4}`, '#8a7a6a', 1, .18 * b)).join('');
    s += `<rect x="${x0}" y="${REEL.top}" width="${REEL.w}" height="18" fill="#000" opacity=".25"/><rect x="${x0}" y="${REEL.bot - 18}" width="${REEL.w}" height="18" fill="#000" opacity=".25"/>`;
    return s + P(`M${x0} ${REEL.top} H${x0 + REEL.w} V${REEL.bot} H${x0}Z`, 'none', 1.6); }).join('');
  const winGlow = st.win ? `<rect x="50" y="${REEL.cy - 26}" width="220" height="52" fill="url(#${id}wg)" opacity="${st.win === 'jackpot' ? 1 : .7}"/>` : '';
  const window_ = P(`M38 188 H282 V322 H38Z`, `url(#${id}b)`, 2.4) + `<rect x="50" y="${REEL.top}" width="220" height="${REEL.bot - REEL.top}" fill="#1a0e0a"/>`
    + (wreck ? `<g clip-path="url(#${id}win)" opacity=".55">${reelG}</g><rect x="50" y="${REEL.top}" width="220" height="${REEL.bot - REEL.top}" fill="#1a0e0a" opacity=".55"/>`
      : `<g clip-path="url(#${id}win)">${reelG}${winGlow}</g>`)
    + P(`M44 ${REEL.cy} L52 ${REEL.cy - 5} V${REEL.cy + 5}Z`, '#d8202a', 1) + P(`M276 ${REEL.cy} L268 ${REEL.cy - 5} V${REEL.cy + 5}Z`, '#d8202a', 1)
    + L(`M52 ${REEL.cy} H268`, '#d8202a', 1, wreck ? 0 : .35)
    + (wreck ? L('M70 210 L110 250 L96 300 M110 250 L160 236 L200 290 M160 236 L190 206 M200 290 L250 270', '#e8f0ff', 1.4, .7) + P('M62 300 L80 280 L92 304Z', '#c8d8e8', 1, ' opacity=".5"')
      : hl('M56 206 L84 206', .35, 1.4) + `<rect x="50" y="${REEL.top}" width="220" height="${REEL.bot - REEL.top}" fill="#fff" opacity=".04"/>`);
  /* ---- Glühbirnen um das Fenster */
  const broken = new Set([...BROKEN0, ...BROKEN_ADD.slice(0, Math.max(0, rust - 1))]), nb = BULBS.length;
  const bulbs = BULBS.map(([x, y], i) => { let on = st.lamps !== 'off' && !broken.has(i) && !wreck, col = '#ffd070';
      if(st.lamps === 'run') on = on && ((i - Math.floor(t * 14)) % 4 + 4) % 4 === 0;
      if(st.lamps === 'gold'){ on = !broken.has(i) && Math.floor(t * 8) % 2 === 0; col = '#fff2a0'; }
      return (on ? C(x, y, 11, `url(#${id}${st.lamps === 'gold' ? 'gg' : 'bg'})`, 0) : '') + C(x, y, 4.4, on ? (st.lamps === 'gold' ? '#fffbe0' : '#fff2c0') : broken.has(i) ? '#3a2a20' : '#7a6248', 1.3)
        + (broken.has(i) ? L(`M${x - 2} ${y - 2} L${x + 1} ${y + 1} L${x + 3} ${y - 1}`, '#a89080', .8) : ''); }).join('');
  /* ---- Plakette, Münzschlitz, Gewinnschale */
  const plaque = P('M70 330 H250 V362 H70Z', `url(#${id}b)`, 1.8) + `<text x="160" y="344" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-style="italic" fill="${BR[3]}">Every fortune is fair.</text>`
    + `<text x="160" y="356" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-style="italic" fill="${BR[3]}">Not every fortune is kind.</text>` + [76, 244].map(x => C(x, 346, 2, BR[3], 0)).join('');
  const slot = P('M136 388 H184 V420 H136Z', `url(#${id}cu)`, 1.8) + P('M150 396 H170 V412 H150Z', '#1a0a04', 1.2) + L('M160 398 V410', BR[0], 1.4, .6)
    + `<text x="160" y="434" text-anchor="middle" font-family="Georgia,serif" font-size="8" fill="${BR[3]}">INSERT COIN</text>`;
  const trayItems = (st.tray || []).map(({k, p}, i) => { const x = 140 + (i % 4) * 14 - (i > 3 ? 7 : 0), y = 456 + Math.min(1, p) * 48 - (i > 3 ? 6 : 0); return `<g transform="translate(${x} ${n(y)}) scale(.62)" opacity="${n(Math.min(1, p * 4))}">${sym(k)}</g>`; }).join('');
  const tray = P('M96 470 H224 L214 520 Q160 532 106 520Z', `url(#${id}cu)`, 2.2) + P('M116 470 H204 V488 H116Z', '#1a0a04', 1.6) + trayItems
    + hl('M104 478 L110 514', .3, 1.2)
    + P('M96 466 H224 V474 H96Z', CU[1], 1.6);
  /* ---- Rost-Manometer (links seitlich) */
  const nd = st.needle != null ? st.needle : -120 + rust * 34 + (st.spark ? Math.sin(t * 60) * 10 + 14 : 0) + (boom ? 30 : 0);
  const gauge = P('M4 330 H20 V346 H4Z', `url(#${id}b)`, 1.6) + C(0, 338, 26, `url(#${id}b)`, 2.2) + C(0, 338, 20, '#fff8ea', 1.6)
    + `<path d="M${n(Math.cos(rad(150)) * 15)} ${n(338 + Math.sin(rad(150)) * 15)} A15 15 0 0 1 ${n(Math.cos(rad(230)) * 15)} ${n(338 + Math.sin(rad(230)) * 15)}" stroke="#3ab84a" stroke-width="4.4" fill="none"/>`
    + `<path d="M${n(Math.cos(rad(230)) * 15)} ${n(338 + Math.sin(rad(230)) * 15)} A15 15 0 0 1 ${n(Math.cos(rad(310)) * 15)} ${n(338 + Math.sin(rad(310)) * 15)}" stroke="#e8b030" stroke-width="4.4" fill="none"/>`
    + `<path d="M${n(Math.cos(rad(310)) * 15)} ${n(338 + Math.sin(rad(310)) * 15)} A15 15 0 0 1 ${n(Math.cos(rad(390)) * 15)} ${n(338 + Math.sin(rad(390)) * 15)}" stroke="#d8302a" stroke-width="4.4" fill="none"/>`
    + `<g transform="rotate(${n(Math.min(150, nd))} 0 338)"><path d="M0 338 L0 322" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/></g>` + C(0, 338, 2.6, BR[2], 1) + hl('M-14 328 Q-10 322 -4 320', .35, 1);
  /* ---- Hebel rechts (Drehpunkt 304,330): 0 = oben, 1 = unten; Federn-Ruck über st.lever */
  const la = wreck ? 70 : -78 + (st.lever || 0) * 138, lx = 304 + Math.cos(rad(la)) * 128, ly = 330 + Math.sin(rad(la)) * 128;
  const lever = `<path d="M304 330 L${n(lx)} ${n(ly)}" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M304 330 L${n(lx)} ${n(ly)}" stroke="url(#${id}b)" stroke-width="6" stroke-linecap="round"/>`
    + L(`M304 330 L${n(lx)} ${n(ly)}`, '#fff', 1, .2) + C(lx, ly, 17, `url(#${id}rb)`, 2.4) + C(lx - 6, ly - 6, 3.6, '#fff', 0, ' opacity=".4"')
    + P('M298 312 H316 V348 H298Z', `url(#${id}b)`, 2) + C(310, 330, 8, CU[1], 2) + C(310, 330, 3, BR[0], 1);
  /* ---- Rost (Stufe 0–6): erste Flecken schon bei 0, wachsen und werden mehr; ab 6 tropft rostiges Wasser */
  const nSp = 3 + Math.round(rust * 2.5), grow = .7 + rust * .11;
  const rustG = RUSTSPOTS.slice(0, nSp).map(([x, y, r], i) => { const rr = r * grow;
    return `<path d="${blob(x, y, rr * 1.25, i * 13 + 9, 11)}" fill="#c06a30" opacity=".35"/>` + L(`M${n(x)} ${n(y + rr * .5)} Q${n(x + 1.5)} ${n(y + rr * 1.3)} ${n(x - .5)} ${n(y + rr * (1.4 + rust * .25))}`, '#9a4a1c', 2.2, .55)
      + `<path d="${blob(x, y, rr, i * 13 + 1, 11)}" fill="#b8582a" stroke="#5a2410" stroke-width=".9" opacity=".92"/>` + `<path d="${blob(x + rr * .15, y + rr * .1, rr * .5, i * 13 + 5, 9)}" fill="#7a3012" opacity=".75"/>`
      + (rust >= 3 ? C(x - rr * .4, y + rr * .3, 1.2, '#4a1a08', 0) + C(x + rr * .3, y - rr * .35, 1, '#4a1a08', 0) : ''); }).join('');
  const drips = rust >= 6 && !wreck ? [[70, 322], [236, 322], [120, 556]].map(([x, y], j) => { const k = ((t * .7 + j * .37) % 1);
      return P(`M${x - 3} ${y} Q${x} ${y + 8} ${x + 3} ${y}Z`, '#a84a1a', 1) + E(x, y + 6 + k * 60, 2.4, 3.4, '#b85a24', 1, ` opacity="${n(1 - k)}"`); }).join('') : '';
  /* ---- Funken (2× Rust) */
  const sparks = st.spark ? REEL.x.map((x0, i) => Array.from({length:5}, (_, j) => { const a = rad(-160 + j * 35 + i * 10), r = 8 + ((t * 30 + j * 7) % 14);
      return L(`M${n(x0 + REEL.w / 2 + Math.cos(a) * r * .4)} ${n(REEL.bot + Math.sin(a) * r * .4)} L${n(x0 + REEL.w / 2 + Math.cos(a) * r)} ${n(REEL.bot + Math.sin(a) * r)}`, j % 2 ? '#fff4c0' : '#ffb040', 1.6); }).join('')).join('') : '';
  /* ---- Explosion: Nieten, Zahnräder, Münzen, Glassplitter fliegen; Dampfwolke; Blitz */
  let fx = '';
  if(pre) fx += [[30, 160], [290, 160], [30, 545], [290, 545], [160, 370]].map(([x, y], i) => C(x + Math.sin(t * 50 + i) * 2, y, 4 + Math.sin(t * 40 + i) * 2, '#f4f4f8', 1, ' opacity=".8"')).join('');
  if(burst > 0 && burst < 1){ const k = burst, e = 1 - Math.pow(1 - k, 2);
    if(k < .2) fx += C(160, 260, 50 + k * 400, '#fff6d0', 0, ` opacity="${n(.8 - k * 4)}"`);
    if(k < .3){ const r = 40 + k * 500; let d = ''; for(let i = 0; i < 16; i++){ const a = rad(i * 22.5), rr = i % 2 ? r * .55 : r; d += `${i ? 'L' : 'M'}${n(160 + Math.cos(a) * rr)} ${n(260 + Math.sin(a) * rr)}`; }
      fx += `<path d="${d}Z" fill="#ffb040" stroke="${O}" stroke-width="2" opacity="${n(1 - k / .3)}"/>` + C(160, 260, r * .45, '#fff2b0', 0, ` opacity="${n(1 - k / .3)}"`); }
    fx += Array.from({length:12}, (_, i) => { const a = rad(-170 + i * 30 + rnd(i) * 14), v = 110 + rnd(i + 3) * 150, cx = 160 + Math.cos(a) * v * e * 1.5, cy = 260 + Math.sin(a) * v * e - k * 60, r = 18 + k * 34, op = n(.8 * (1 - k));
      return `<g opacity="${op}">` + [[0, 0, 1], [-.6, .25, .7], [.6, .2, .75], [.1, -.45, .7]].map(([dx, dy, s]) => C(cx + dx * r, cy + dy * r, r * s, i % 2 ? '#d8d8e0' : '#c4c0cc', 1.2)).join('') + '</g>'; }).join('').replace(/stroke="#1c1014" stroke-width="1.2"/g, 'stroke="#5a5462" stroke-width="1.2"');
    fx += Array.from({length:16}, (_, i) => { const a = rad(-180 + i * 22 + rnd(i + 9) * 20), v = 160 + rnd(i + 21) * 220, x = 160 + Math.cos(a) * v * e * 1.5, y = 260 + Math.sin(a) * v * e + k * k * 420, r = i * 47 * k;
      const kind = i % 4; return kind === 0 ? gear(x, y, 7 + (i % 3) * 3, 8, `url(#${id}b)`, r, 1.4) : kind === 1 ? `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(.5)">${sym('coin')}</g>`
        : kind === 2 ? C(x, y, 3, BR[1], 1.2) : P(`M${n(x)} ${n(y)} l7 -3 l-2 8Z`, '#d8e8f8', 1, ' opacity=".8"'); }).join(''); }
  /* ---- Wrack: verkohlt, Front aufgerissen, Kopf hängt schief, Rauch steigt */
  const smoke = wreck ? Array.from({length:7}, (_, i) => { const k = ((t * .35 + i / 7) % 1); return C(150 + Math.sin(k * 5 + i) * 18 + k * 40, 180 - k * 220, 10 + k * 26, '#3a3238', 1.4, ` opacity="${n(.85 * (1 - k) * Math.min(1, burst ? burst * 3 : 1))}"`); }).join('') : '';
  const torn = wreck ? P('M20 372 L60 360 L74 390 L112 372 L130 404 L168 380 L196 410 L230 382 L262 400 L300 376 L300 440 L20 440Z', '#2a1810', 2) + L('M40 386 L60 420 M140 410 L150 432 M240 400 L250 430', '#ff8a3a', 1.6, .6)
    + gear(110, 404, 14, 10, BR[2], 20, 1.4) + gear(196, 418, 10, 8, CU[2], 0, 1.4) : '';
  const soot = wreck ? `<path d="M20 150 H300 V556 H20Z M28 172 V86 Q28 4 160 4 Q292 4 292 86 V172Z" fill="#140a08" opacity="${dark}"/>` + P(blob(80, 240, 40, 77, 11), '#0a0606', 0, ' opacity=".5"') + P(blob(250, 470, 34, 81, 11), '#0a0606', 0, ' opacity=".45"') : '';
  const all = `${base}${body}${crest}<g opacity="${wreck ? .9 : 1}">${stars}${bust}${neck}${head}</g>${valve(44)}${valve(276)}${window_}${bulbs}${plaque}${slot}${tray}${rustG}${gauge}${soot}${torn}${lever}${drips}${sparks}`;
  const jitter = shake ? ` transform="translate(${n(shake)} ${n(-Math.abs(shake) * .5)})"` : '';
  return `${defs}<ellipse cx="160" cy="620" rx="180" ry="12" fill="#000" opacity=".45"/><g${jitter}>${all}</g>${stm}${smoke}${fx}`;
};

/* =============================== Szene (Spielhalle) =============================== */
const scene = (st = {}, layout = 'event') => {
  const R = (i) => rnd(i * 7.3 + 1);
  const mx = layout === 'stage' ? 480 : 955, my = layout === 'stage' ? 78 : 122, ms = layout === 'stage' ? 1 : .9;
  /* zugedeckte, kaputte Automaten im Hintergrund */
  const covered = [[110, 330, 150, 300], [300, 380, 120, 250], [1140, 340, 140, 290], [700, 400, 110, 230]].map(([x, y, w, h], i) => {
    const top = y, bot = y + h;
    return `<path d="M${x - w / 2} ${bot} L${x - w / 2 + 6} ${top + 30} Q${x - w / 2 + 10} ${top} ${x} ${top - 6} Q${x + w / 2 - 10} ${top} ${x + w / 2 - 6} ${top + 30} L${x + w / 2} ${bot} Q${x + w / 4} ${bot - 10} ${x} ${bot + 4} Q${x - w / 4} ${bot - 10} ${x - w / 2} ${bot}Z" fill="#6a5a5c" stroke="${O}" stroke-width="2.4"/>`
      + L(`M${x - w / 4} ${top + 12} Q${x - w / 4 - 6} ${(top + bot) / 2} ${x - w / 4 + 4} ${bot - 6} M${x + w / 5} ${top + 8} Q${x + w / 5 + 8} ${(top + bot) / 2} ${x + w / 5} ${bot - 4}`, '#3a2e36', 2, .8)
      + (i === 1 ? `<path d="M${x + w / 2 - 10} ${top + 60} L${x + w / 2 + 14} ${top + 20}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${x + w / 2 - 10} ${top + 60} L${x + w / 2 + 14} ${top + 20}" stroke="#8a6a40" stroke-width="3" stroke-linecap="round"/><circle cx="${x + w / 2 + 14}" cy="${top + 20}" r="7" fill="#7a2a2a" stroke="${O}" stroke-width="2"/>` : '')
      + hl(`M${x - w / 2 + 14} ${top + 30} Q${x - w / 4} ${top + 4} ${x} ${top + 2}`, .12, 1.4); }).join('');
  /* Gaslampen an der Wand (gedimmt) */
  const lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="150" fill="url(#fsLampG)"/><path d="M${x} ${y + 30} V${y + 54}" stroke="${O}" stroke-width="5"/><path d="M${x - 18} ${y + 54} H${x + 18}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 18} ${y + 54} H${x + 18}" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/>`
    + P(`M${x - 12} ${y - 14} H${x + 12} L${x + 9} ${y + 24} H${x - 9}Z`, '#f0d890', 2, ' opacity=".9"') + P(`M${x - 15} ${y - 20} H${x + 15} L${x + 12} ${y - 12} H${x - 12}Z`, '#6a4a2a', 1.8)
    + P(`M${x - 11} ${y + 24} H${x + 11} V${y + 32} H${x - 11}Z`, '#6a4a2a', 1.8) + `<ellipse cx="${x}" cy="${y + 6}" rx="5" ry="8" fill="#ffb040"/>`;
  /* Holzpaneele, Tapete, Boden */
  const panels = Array.from({length:12}, (_, i) => `<rect x="${i * 110}" y="470" width="106" height="120" fill="#3a2418" stroke="${O}" stroke-width="2"/><rect x="${i * 110 + 10}" y="482" width="86" height="96" fill="none" stroke="#5a3a24" stroke-width="2"/>`).join('');
  const wall = Array.from({length:22}, (_, i) => `<path d="M${i * 60 + 30} 0 V470" stroke="#2e1a2a" stroke-width="18" opacity=".5"/>`).join('')
    + Array.from({length:40}, (_, i) => `<path d="M${(i % 10) * 128 + 64} ${Math.floor(i / 10) * 110 + 40} l6 10 l-6 10 l-6 -10Z" fill="#5a3a4a" opacity=".35"/>`).join('');
  const floor = `<rect y="590" width="1280" height="130" fill="url(#fsFloor)"/>` + Array.from({length:16}, (_, i) => `<path d="M${i * 90 - 300 + 640 - 640} 720 L${640 + (i * 90 - 680) * .35} 590" stroke="#1a0e08" stroke-width="2" opacity=".6"/>`).join('')
    + `<path d="M0 590 H1280" stroke="#6a4a2a" stroke-width="3"/>`;
  const dust = Array.from({length:30}, (_, i) => `<circle cx="${n(R(i) * 1280)}" cy="${n(60 + R(i + 50) * 520)}" r="${n(.8 + R(i + 99) * 1.6)}" fill="#ffe8c0" opacity="${n(.15 + R(i + 7) * .3)}"/>`).join('');
  const glowM = `<ellipse cx="${mx + 160}" cy="${my + 260}" rx="260" ry="300" fill="url(#fsMG)"/>`;
  return `<svg viewBox="0 0 1280 720" width="1280" height="720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
    ${lg('fsWall', ['#24142a', '#3a2034', '#2a1620'])}${lg('fsFloor', ['#4a2c1a', '#2a180e', '#140a06'])}${glowG('fsLampG', '#ffb860', .35)}${glowG('fsMG', '#ffd890', .22)}
    <radialGradient id="fsVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient></defs>
    <rect width="1280" height="720" fill="url(#fsWall)"/>${wall}${panels}${lamp(190, 160)}${lamp(600, 140)}${floor}${covered}${glowM}
    <g transform="translate(${mx} ${my}) scale(${ms})">${machine(st)}</g>${dust}<rect width="1280" height="720" fill="url(#fsVig)"/></svg>`;
};

/* =============================== Optionskarten (64×64 wie EVI) =============================== */
const s64 = b => `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${SYMDEFS}${lg('fiB', [BR[0], BR[1], BR[3]], false)}${lg('fiR', ['#ff9a8a', '#d8202a', '#7a0a10'])}${glowG('fiL', '#ffd890', .8)}${lg('fiD', ['#5a3a22', '#3a2214'])}</defs>${b}</svg>`;
const icon = {
  pull:(price = 15) => s64(`<path d="M18 18 A30 30 0 0 1 40 50" stroke="#ffe8a0" stroke-width="2" fill="none" stroke-dasharray="3 4" opacity=".6"/>`
    + P('M8 30 H22 V56 H8Z', 'url(#fiB)', 2) + C(20, 44, 5, CU[1], 1.6)
    + `<path d="M20 44 L44 30" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M20 44 L44 30" stroke="${BR[1]}" stroke-width="3" stroke-linecap="round"/>` + C(46, 29, 8, 'url(#fiR)', 2) + C(43.4, 26.4, 1.8, '#fff', 0, ' opacity=".45"')
    + L('M52 20 L57 16 M54 26 L60 25 M48 15 L50 9', '#fff', 1.4, .6)
    + `<g transform="rotate(-8 18 12)">${P('M6 6 H28 L32 12 L28 18 H6Z', '#f2e6c4', 1.6)}${C(9.5, 12, 1.6, O, 0)}<text x="19" y="15.6" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="10" fill="#5a2a10">${price}</text></g>`),
  walk:() => s64(`<circle cx="32" cy="36" r="30" fill="url(#fiL)"/>` + P('M14 60 V20 Q32 4 50 20 V60Z', 'url(#fiD)', 2.4) + P('M20 60 V24 Q32 12 44 24 V60Z', '#ffe0a0', 1.6)
    + `<path d="M20 60 V24 Q32 12 44 24 V60Z" fill="#fff6d0" opacity=".5"/>` + P('M20 60 V24 Q24 20 28 18 V60Z', '#6a4428', 1.6) + C(25, 42, 1.6, BR[1], .8)
    + L('M44 60 L58 64 M20 60 L4 64', '#ffe0a0', 2, .4)
    + `<path d="M32 4 V8" stroke="${O}" stroke-width="2"/>` + P('M26 16 Q26 8 32 8 Q38 8 38 16 L40 18 H24Z', 'url(#fiB)', 1.6) + C(32, 19.6, 1.8, BR[2], 1)
    + L('M22 12 Q20 14 21 17 M42 12 Q44 14 43 17', '#ffe8a0', 1.2, .8))
};
return {machine, scene, sym, SYMDEFS, STRIP, symAt, icon, REEL};
})();
