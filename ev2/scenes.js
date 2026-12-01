/* ---------- Szenen der neuen Events (SVG 1280×720, Zufall nur über evRand) ---------- */
const EVBG2 = {};
const ev2Svg = (defs, body) => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${defs}
  <radialGradient id="e2Vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient></defs>${body}<rect width="1280" height="720" fill="url(#e2Vig)"/></svg>`;
const ev2Trees = (R, n, y0, col, hMin, hMax) => { let s = ''; for(let i = 0; i < n; i++){ const x = R() * 1280, h = hMin + R() * (hMax - hMin), w = h * .32;
  s += `<path d="M${x.toFixed(0)} ${y0} L${(x + w * .12).toFixed(0)} ${(y0 - h * .35).toFixed(0)} L${(x - w / 2).toFixed(0)} ${(y0 - h * .35).toFixed(0)} L${x.toFixed(0)} ${(y0 - h).toFixed(0)} L${(x + w / 2).toFixed(0)} ${(y0 - h * .35).toFixed(0)} L${(x - w * .12).toFixed(0)} ${(y0 - h * .35).toFixed(0)}Z" fill="${col}"/>`; } return s; };
const ev2Motes = (R, n, col, x0 = 0, x1 = 1280, y0 = 80, y1 = 640) => { let s = ''; for(let i = 0; i < n; i++) s += `<circle class="ev-mote" cx="${(x0 + R() * (x1 - x0)).toFixed(0)}" cy="${(y0 + R() * (y1 - y0)).toFixed(0)}" r="${(1 + R() * 2).toFixed(1)}" fill="${col}" style="animation-delay:-${(R() * 9).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s"/>`; return s; };
const ev2Fog = (y, col, op) => `<ellipse cx="640" cy="${y}" rx="900" ry="70" fill="${col}" opacity="${op}"/>`;

/* --- Wald: Quelle unter dem ältesten Baum --- */
EVBG2.spring = () => { const R = evRand(301);
  return ev2Svg(`<linearGradient id="spSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061410"/><stop offset="1" stop-color="#0e2a1a"/></linearGradient>
   <radialGradient id="spGlow" cx="640" cy="560" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7dff8a" stop-opacity=".55"/><stop offset=".5" stop-color="#2aa85a" stop-opacity=".18"/><stop offset="1" stop-color="#0a2a14" stop-opacity="0"/></radialGradient>
   <radialGradient id="spPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d8ffd8"/><stop offset=".35" stop-color="#6aff8a"/><stop offset="1" stop-color="#0e5a2a"/></radialGradient>
   <linearGradient id="spBark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a120a"/><stop offset=".5" stop-color="#3a2a18"/><stop offset="1" stop-color="#140e08"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#spSky)"/>${ev2Trees(R, 22, 560, '#0a1e12', 200, 360)}${ev2Fog(520, '#2a6a4a', .18)}${ev2Trees(R, 12, 620, '#06140c', 260, 420)}
   <g transform="translate(1075 175) scale(.74) translate(-640 0)"><path d="M560 560 Q540 380 560 200 Q520 120 440 80 L470 70 Q560 110 590 170 Q600 90 560 0 L720 0 Q680 90 690 170 Q720 110 810 70 L840 80 Q760 120 720 200 Q740 380 720 560Z" fill="url(#spBark)" stroke="#060402" stroke-width="3"/>
   <ellipse cx="520" cy="60" rx="230" ry="120" fill="#0c2616"/><ellipse cx="780" cy="40" rx="240" ry="130" fill="#0e2a18"/><ellipse cx="650" cy="-30" rx="280" ry="130" fill="#10301c"/>
   <ellipse cx="560" cy="110" rx="140" ry="60" fill="#14381f" opacity=".8"/><ellipse cx="740" cy="100" rx="150" ry="60" fill="#14381f" opacity=".8"/>
   <path d="M600 520 Q590 400 610 280 M680 520 Q690 400 670 300" stroke="#0a0604" stroke-width="4" fill="none" opacity=".7"/>
   <path d="M560 540 Q470 560 380 620 Q460 600 540 580 M720 540 Q810 560 900 620 Q820 600 740 580 M600 560 Q560 620 500 680 M680 560 Q720 620 790 690" stroke="#2a1e10" stroke-width="18" fill="none" stroke-linecap="round"/>
   </g><rect y="590" width="1280" height="130" fill="#071a0e"/>
   <g transform="translate(1075 175) scale(.74) translate(-640 0)"><circle cx="640" cy="560" r="420" fill="url(#spGlow)" class="shx-lglow"/>
   <ellipse cx="640" cy="600" rx="170" ry="34" fill="url(#spPool)"/><ellipse cx="640" cy="600" rx="170" ry="34" fill="none" stroke="#bfffc8" stroke-width="2" opacity=".6"/>
   <ellipse cx="610" cy="594" rx="60" ry="8" fill="#fff" opacity=".35"/></g>
   ${ev2Motes(R, 40, '#b8ff9a', 0, 1280, 200, 620)}`); };

/* --- Wald: Blutwurzel-Altar --- */
EVBG2.altar = () => { const R = evRand(302); let gems = '';
  [[560, 430, '#3aff8a'], [640, 410, '#5aa8ff'], [720, 432, '#c86aff'], [600, 460, '#ffd23a'], [680, 462, '#ff5a5a']].forEach(([x, y, c], i) => gems += `<g class="shx-glint" style="animation-delay:-${i}s"><circle cx="${x}" cy="${y}" r="26" fill="${c}" opacity=".25"/></g><path d="M${x} ${y - 14} l12 10 l-12 18 l-12 -18z" fill="${c}" stroke="#1a0606" stroke-width="2"/><path d="M${x} ${y - 14} l-4 10 l4 18" stroke="#fff" stroke-width="1.5" opacity=".6" fill="none"/>`);
  let drips = ''; for(let i = 0; i < 9; i++){ const x = 520 + R() * 240; drips += `<path class="ev-drip" d="M${x.toFixed(0)} 500 q3 10 0 18 q-3 -8 0 -18z" fill="#a01a1a" style="animation-delay:-${(R() * 4).toFixed(1)}s"/>`; }
  return ev2Svg(`<linearGradient id="alSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140608"/><stop offset="1" stop-color="#2a0e10"/></linearGradient>
   <radialGradient id="alGlow" cx="640" cy="440" r="380" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff3a3a" stop-opacity=".45"/><stop offset="1" stop-color="#3a0a0a" stop-opacity="0"/></radialGradient>
   <linearGradient id="alStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5058"/><stop offset="1" stop-color="#241e26"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#alSky)"/>${ev2Trees(R, 24, 560, '#1a080a', 200, 380)}${ev2Fog(540, '#5a1a1a', .2)}${ev2Trees(R, 10, 640, '#0e0406', 260, 460)}
   <rect y="600" width="1280" height="120" fill="#120406"/>
   <g transform="translate(150 255) scale(.6) translate(-640 0)"><circle cx="640" cy="440" r="380" fill="url(#alGlow)" class="shx-lglow"/>
   <path d="M470 600 L500 500 L780 500 L810 600Z" fill="url(#alStone)" stroke="#120a10" stroke-width="3"/><rect x="480" y="486" width="320" height="22" rx="4" fill="#6a5e66" stroke="#120a10" stroke-width="3"/>
   <path d="M520 560 l20 -20 m40 30 l14 -24 m70 22 l-10 -26 m60 24 l16 -18" stroke="#120a10" stroke-width="2" opacity=".6"/>
   <path d="M500 490 Q460 400 520 360 Q540 420 560 440 M780 490 Q820 400 760 360 Q740 420 720 440 M560 486 Q600 380 640 370 Q680 380 720 486" stroke="#5a0e14" stroke-width="16" fill="none" stroke-linecap="round"/>
   <path d="M500 490 Q460 400 520 360 M780 490 Q820 400 760 360 M560 486 Q600 380 640 370 Q680 380 720 486" stroke="#a02028" stroke-width="5" fill="none" opacity=".7"/>
   ${gems}${drips}</g>${ev2Motes(R, 26, '#ff7a6a', 0, 1280, 260, 600)}`); };

/* --- Wald: Geisterjagd --- */
EVBG2.hunt = () => { const R = evRand(303); let tracks = '';
  /* Vier Fährten liegen flach auf dem Waldboden: sie beginnen vorne in der Mitte und laufen auseinander in den Wald */
  const paw = (x, y, c, s, r) => `<g transform="translate(${x} ${y}) scale(${s} ${s * .55}) rotate(${r})" fill="${c}" opacity="${(.45 + s * .35).toFixed(2)}"><ellipse cx="0" cy="6" rx="7" ry="6"/><circle cx="-8" cy="-4" r="3"/><circle cx="-3" cy="-8" r="3"/><circle cx="3" cy="-8" r="3"/><circle cx="8" cy="-4" r="3"/></g>`;
  const bear = (x, y, c, s, r) => `<g transform="translate(${x} ${y}) scale(${s} ${s * .55}) rotate(${r})" fill="${c}" opacity="${(.45 + s * .35).toFixed(2)}"><path d="M-11 4 Q-12 -6 0 -6 Q12 -6 11 4 Q10 14 0 14 Q-10 14 -11 4Z"/><circle cx="-11" cy="-10" r="3.4"/><circle cx="-5" cy="-14" r="3.4"/><circle cx="2" cy="-15" r="3.4"/><circle cx="9" cy="-13" r="3.4"/><circle cx="13" cy="-7" r="3"/></g>`;
  const feather = (x, y, c, s, r) => `<g transform="translate(${x} ${y}) scale(${s} ${s * .6}) rotate(${r})" opacity="${(.45 + s * .35).toFixed(2)}"><path d="M0 14 Q-9 0 0 -16 Q9 0 0 14Z" fill="${c}"/><path d="M0 18 V-14" stroke="#0a1a16" stroke-width="1.4"/><path d="M0 4 l-6 -4 M0 -4 l6 -4 M0 8 l6 -3" stroke="#0a1a16" stroke-width="1"/></g>`;
  /* Wolf: Pfoten · Bär: breite Tatzen · Schlange: geschlängelte Spur · Falke: verstreute Federn – alle flach auf dem Boden, von vorne in den Wald */
  [['#ff6a5a', 90, paw], ['#5a8aff', 470, bear], null, ['#ffd25a', 1190, feather]].forEach((T, k) => { if(!T) return; const [c, ex, f] = T;
    const n = f === feather ? 6 : 9;
    for(let i = 0; i < n; i++){ const t = i / (n - 1), x = 640 + (ex - 640) * t + (f === feather ? (R() - .5) * 40 : (i % 2 ? 9 : -9)) * (1 - t * .6), y = 712 - t * 136, sc = 1.5 - t * 1.05;
      tracks += f(x.toFixed(0), y.toFixed(0), c, sc.toFixed(2), f === feather ? (R() * 160 - 80).toFixed(0) : Math.atan2(-136, ex - 640) * 180 / Math.PI + 90); } });
  { let d = '', w = ''; for(let i = 0; i <= 40; i++){ const t = i / 40, bx = 640 + (820 - 640) * t, y = 712 - t * 136, amp = 26 * (1 - t * .75), x = bx + Math.sin(t * 14) * amp; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `; }
    tracks += `<path d="${d}" stroke="#7dff6a" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/><path d="${d}" stroke="#d8ffd0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/>`; }
  const wolf = `<g transform="translate(30 590) scale(.85)" fill="#8afff0" opacity=".28" class="shx-lglow">
    <path d="M0 0 L6 -42 Q4 -70 30 -78 L96 -82 Q122 -84 132 -98 L140 -120 L148 -100 L160 -104 L156 -86 Q176 -80 174 -68 L150 -62 Q138 -50 130 -46 L126 0 L116 0 L114 -40 L60 -42 L52 0 L42 0 L40 -40 L20 -44 L12 0Z"/></g>`;
  const perch = `<g transform="translate(1180 588)"><path d="M-20 0 L-12 -150 Q-30 -170 -56 -176 M-12 -150 L-8 -176 Q4 -186 20 -180 M-8 -120 Q20 -128 46 -126" stroke="#061412" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M-26 0 L-14 -152 L-2 -150 L6 0Z" fill="#061412"/>
    <g transform="translate(30 -128)" fill="#8afff0" opacity=".3" class="shx-lglow"><path d="M0 0 Q-6 -24 4 -40 Q10 -52 22 -50 L32 -44 L22 -40 Q30 -22 22 0 L16 14 L10 2Z"/><path d="M4 -34 Q-24 -30 -40 -6 Q-18 -16 4 -14Z"/></g></g>`;
  return ev2Svg(`<linearGradient id="huSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08141a"/><stop offset="1" stop-color="#16302a"/></linearGradient>
   <linearGradient id="huGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14302a"/><stop offset="1" stop-color="#081410"/></linearGradient>
   <radialGradient id="huMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f0fff8"/><stop offset="1" stop-color="#8ad8c8" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#huSky)"/><circle cx="980" cy="120" r="120" fill="url(#huMoon)" opacity=".6"/><circle cx="980" cy="120" r="42" fill="#e8fff4"/>
   ${ev2Trees(R, 26, 575, '#0c2420', 200, 360)}${ev2Fog(560, '#5adcc8', .12)}
   <path d="M0 572 Q320 560 640 568 Q960 558 1280 572 V720 H0Z" fill="url(#huGround)"/>
   ${tracks}${wolf}${perch}${ev2Motes(R, 26, '#bfffee', 0, 1280, 80, 560)}`); };

/* --- Wald: Der gefangene Hirsch --- */
EVBG2.stag = () => { const R = evRand(304); let grass = '';
  for(let i = 0; i < 70; i++){ const x = R() * 1280, y = 590 + R() * 125, h = 6 + R() * 10; grass += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-3 -${h.toFixed(0)} M${x.toFixed(0)} ${y.toFixed(0)} l3 -${(h * .8).toFixed(0)}" stroke="#1e3a2c" stroke-width="2"/>`; }
  return ev2Svg(`<linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1a24"/><stop offset="1" stop-color="#24382e"/></linearGradient>
   <linearGradient id="stGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2e24"/><stop offset="1" stop-color="#0a140e"/></linearGradient>
   <radialGradient id="stGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f0faff" stop-opacity=".35"/><stop offset="1" stop-color="#f0faff" stop-opacity="0"/></radialGradient>
   <radialGradient id="stFire" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb04a" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#stSky)"/>${ev2Trees(R, 24, 585, '#132a22', 200, 360)}${ev2Fog(570, '#8ab8a8', .12)}
   <path d="M0 580 Q300 570 640 578 Q980 568 1280 580 V720 H0Z" fill="url(#stGround)"/>${grass}
   <g transform="translate(150 640)"><ellipse cx="0" cy="-10" rx="170" ry="110" fill="url(#stFire)" class="shx-lglow"/><ellipse cx="0" cy="4" rx="34" ry="8" fill="#000" opacity=".5"/>
    <path d="M-22 2 L22 -4 M-20 -4 L24 2" stroke="#3a2412" stroke-width="6" stroke-linecap="round"/><path class="ev-flame" d="M-12 0 Q-20 -30 -2 -52 Q0 -30 10 -38 Q8 -14 14 0Z" fill="#ffb04a"/><path d="M-5 0 Q-8 -16 0 -26 Q4 -14 6 0Z" fill="#fff0b0"/>
    <g fill="#06100a"><path d="M-82 4 q6 -62 18 -70 q12 8 18 70z"/><circle cx="-64" cy="-74" r="12"/><path d="M-60 -60 L-30 -50" stroke="#06100a" stroke-width="7"/>
     <path d="M52 4 q6 -66 18 -74 q12 8 18 74z"/><circle cx="70" cy="-78" r="12"/><path d="M80 -84 L96 -118" stroke="#06100a" stroke-width="4"/><path d="M60 -50 L30 -40" stroke="#06100a" stroke-width="7"/></g></g>
   <ellipse cx="1130" cy="620" rx="200" ry="110" fill="url(#stGlow)"/>
   <g transform="translate(1030 438) scale(.74)">
    <ellipse cx="124" cy="272" rx="120" ry="14" fill="#000" opacity=".45"/>
    <path d="M60 170 L56 266 M80 170 L84 268 M170 170 L166 266 M188 168 L196 264" stroke="#e8eef2" stroke-width="11" stroke-linecap="round"/>
    <path d="M40 120 Q60 80 130 86 Q200 82 214 120 Q220 170 180 180 L70 182 Q36 176 40 120Z" fill="#f4f8fa" stroke="#8aa0aa" stroke-width="2"/>
    <path d="M190 110 Q214 60 236 40 Q252 46 248 60 Q236 76 226 110Z" fill="#f4f8fa" stroke="#8aa0aa" stroke-width="2"/>
    <ellipse cx="244" cy="44" rx="20" ry="13" fill="#f4f8fa" stroke="#8aa0aa" stroke-width="2"/><circle cx="250" cy="40" r="3" fill="#1a2a30"/>
    <path d="M232 30 Q220 0 236 -30 M236 -10 Q250 -20 252 -36 M226 18 Q200 -6 206 -34 M210 -14 Q196 -18 190 -32 M246 28 Q262 6 256 -18" stroke="#e8e0c8" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M48 250 q8 -6 18 0 q-8 6 -18 0z" fill="none" stroke="#8a6a3a" stroke-width="4"/><path d="M50 252 Q0 262 -54 270" stroke="#8a6a3a" stroke-width="3" fill="none"/>
    <path d="M-60 278 L-52 244" stroke="#4a3018" stroke-width="7" stroke-linecap="round"/><ellipse cx="-58" cy="279" rx="12" ry="3" fill="#000" opacity=".5"/>
    <path d="M60 254 q6 6 0 12" stroke="#c01a1a" stroke-width="3"/>
   </g>${ev2Motes(R, 22, '#e8fff4', 0, 1280, 80, 560)}`); };

/* --- Nacht: Der dunkle Handel --- */
EVBG2.bargain = () => { const R = evRand(305); let stars = ''; for(let i = 0; i < 60; i++) stars += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 300).toFixed(0)}" r="${(R() * 1.4 + .3).toFixed(1)}" fill="#e8d8ff" opacity="${(.3 + R() * .6).toFixed(2)}"/>`;
  let candles = ''; [[70, 600], [150, 630], [1030, 640], [1250, 610]].forEach(([x, y], i) => candles += `<rect x="${x - 6}" y="${y - 40}" width="12" height="40" fill="#d8ccb0"/><path class="ev-flame" style="animation-delay:-${i * .3}s" d="M${x} ${y - 40} q-7 -12 0 -24 q7 12 0 24z" fill="#b07aff"/><circle cx="${x}" cy="${y - 50}" r="30" fill="#9a5aff" opacity=".18" class="shx-lglow"/>`);
  return ev2Svg(`<linearGradient id="baSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0414"/><stop offset="1" stop-color="#1e0e2e"/></linearGradient>
   <radialGradient id="baGlow" cx="640" cy="360" r="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b07aff" stop-opacity=".45"/><stop offset="1" stop-color="#2a0a4a" stop-opacity="0"/></radialGradient>
   <linearGradient id="baRobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a3a"/><stop offset="1" stop-color="#08040e"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#baSky)"/>${stars}<circle cx="220" cy="120" r="54" fill="#e8dcff" opacity=".85"/><circle cx="240" cy="110" r="50" fill="#1a0e28"/>
   <path d="M0 560 L120 420 L150 440 L170 380 L230 380 L250 430 L300 560Z M980 560 L1040 400 L1080 410 L1090 360 L1150 370 L1160 420 L1280 560Z" fill="#120a1c"/>
   <rect y="560" width="1280" height="160" fill="#0c0614"/>
   <circle cx="1130" cy="380" r="300" fill="url(#baGlow)" class="shx-lglow"/>
   <g transform="translate(1060 168) scale(.92)">
    <path d="M10 460 Q0 260 40 160 Q60 110 80 110 Q100 110 120 160 Q160 260 150 460Z" fill="url(#baRobe)" stroke="#5a3a8a" stroke-width="2"/>
    <path d="M40 160 Q80 100 120 160 Q110 200 80 204 Q50 200 40 160Z" fill="#06020a"/>
    <path d="M44 110 L40 70 L58 92 L70 56 L80 88 L90 56 L102 92 L120 70 L116 110Z" fill="none" stroke="#e8c86a" stroke-width="4"/>
    <circle cx="68" cy="160" r="4" fill="#d8a8ff"/><circle cx="92" cy="160" r="4" fill="#d8a8ff"/>
    <path d="M40 240 Q0 300 -20 300 Q-30 300 -30 290 M120 240 Q160 300 190 296" stroke="#2a1a3a" stroke-width="18" fill="none" stroke-linecap="round"/>
    <path d="M186 290 l14 -24 l6 4 l-12 24z" fill="#e8c86a"/><circle cx="196" cy="262" r="10" fill="none" stroke="#e8c86a" stroke-width="3"/>
   </g>${candles}${ev2Motes(R, 30, '#c8a8ff')}`); };

/* --- Gipfel: Einsturzgefährdete Mine --- */
EVBG2.mine = () => { const R = evRand(306); let dust = ''; for(let i = 0; i < 14; i++){ const x = 420 + R() * 440; dust += `<circle class="ev-fall" cx="${x.toFixed(0)}" cy="60" r="${(1 + R() * 2).toFixed(1)}" fill="#a89070" style="animation-delay:-${(R() * 4).toFixed(1)}s"/>`; }
  return ev2Svg(`<linearGradient id="miRock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2420"/><stop offset="1" stop-color="#14100c"/></linearGradient>
   <radialGradient id="miDark" cx="640" cy="400" r="260" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#050302"/><stop offset="1" stop-color="#1a1410" stop-opacity="0"/></radialGradient>
   <radialGradient id="miLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc870" stop-opacity=".6"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
   <linearGradient id="miWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a3018"/><stop offset=".5" stop-color="#6a4626"/><stop offset="1" stop-color="#3a2412"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#miRock)"/>
   ${Array.from({length:30}, () => `<path d="M${(R() * 1280).toFixed(0)} ${(R() * 720).toFixed(0)} l${(R() * 40 - 20).toFixed(0)} ${(R() * 30).toFixed(0)} l${(R() * 30).toFixed(0)} ${(R() * 10 - 5).toFixed(0)}" stroke="#3a322a" stroke-width="2" fill="none"/>`).join('')}
   <path d="M420 720 L470 170 L810 170 L860 720Z" fill="url(#miDark)"/>
   <path d="M430 720 L476 180 M850 720 L804 180" stroke="url(#miWood)" stroke-width="34"/><rect x="440" y="150" width="400" height="40" fill="url(#miWood)" stroke="#1a0e06" stroke-width="3"/>
   <path d="M500 720 L560 360 M780 720 L720 360 M560 360 H720" stroke="#3a2412" stroke-width="18"/><path d="M520 400 l200 0" stroke="#2a1a0c" stroke-width="10" transform="rotate(4 620 400)"/>
   <path d="M600 720 L630 420 M680 720 L650 420" stroke="#6a6e78" stroke-width="5"/>${Array.from({length:8}, (_, i) => `<path d="M${592 + i * 3} ${700 - i * 36} H${688 - i * 3}" stroke="#3a2412" stroke-width="6"/>`).join('')}
   <g><path d="M1060 150 V250" stroke="#1a120a" stroke-width="3"/><circle cx="1060" cy="290" r="150" fill="url(#miLamp)" class="shx-lglow"/><rect x="1044" y="250" width="32" height="44" rx="6" fill="#ffcf6a"/><rect x="1044" y="250" width="32" height="44" rx="6" fill="none" stroke="#2a1a0a" stroke-width="4"/></g>
   ${dust}`); };

/* --- Gipfel: Gildenhaus --- */
EVBG2.guild = () => { const R = evRand(307);
  return ev2Svg(`<linearGradient id="guWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2420"/><stop offset="1" stop-color="#3a3028"/></linearGradient>
   <radialGradient id="guFire" cx="640" cy="620" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb04a" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
   <pattern id="guStone" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#3a322a"/><path d="M0 0H120M0 30H120M60 0V30M0 30V60M120 30V60" stroke="#1e1a16" stroke-width="3"/></pattern>`,
  `<rect width="1280" height="720" fill="url(#guStone)"/><rect width="1280" height="720" fill="#120c08" opacity=".35"/>
   <path d="M340 720 V220 Q640 40 940 220 V720" fill="#1a140e" stroke="#4a3e32" stroke-width="14"/><path d="M380 720 V240 Q640 90 900 240 V720" fill="#0e0a06"/>
   <g stroke="#6a4a2a" stroke-width="10"><path d="M80 120 V720 M240 120 V720 M80 200 H240 M80 360 H240 M80 520 H240 M80 200 L240 360 M240 360 L80 520"/>
    <path d="M1040 140 V720 M1200 140 V720 M1040 220 H1200 M1040 380 H1200 M1040 540 H1200 M1200 220 L1040 380 M1040 380 L1200 540"/></g>
   ${Array.from({length:6}, (_, i) => `<path d="M${400 + i * 90} 250 h60 v30 h-60z" fill="#c8a060" opacity=".35"/>`).join('')}
   <path d="M560 150 h160 v40 h-160z" fill="#5a2a1a" stroke="#e8b84a" stroke-width="3"/><path d="M576 170 h128" stroke="#e8b84a" stroke-width="2" stroke-dasharray="6 6"/>
   <circle cx="640" cy="620" r="460" fill="url(#guFire)" class="shx-lglow"/>
   <rect y="620" width="1280" height="100" fill="#1e160e"/>
   <g transform="translate(930 420) rotate(-6)"><rect width="180" height="230" rx="8" fill="#5a2a1a" stroke="#1a0a06" stroke-width="4"/><rect x="14" y="14" width="152" height="202" fill="#e8d8b0"/>${Array.from({length:11}, (_, i) => `<path d="M26 ${34 + i * 17} h${100 + (i * 37) % 30}" stroke="#7a6a4a" stroke-width="2"/>`).join('')}</g>
   ${ev2Motes(R, 24, '#ffd890')}`); };

/* --- Gipfel: Kristallriese --- */
EVBG2.golem = () => { const R = evRand(308); let snow = ''; for(let i = 0; i < 50; i++) snow += `<circle class="ev-snow" cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 720).toFixed(0)}" r="${(1 + R() * 2.4).toFixed(1)}" fill="#fff" opacity=".8" style="animation-delay:-${(R() * 8).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s"/>`;
  const cr = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 L18 -70 L36 0Z" fill="#8fe8ff" stroke="#2a6a8a" stroke-width="3"/><path d="M18 -70 L18 0" stroke="#e8ffff" stroke-width="2" opacity=".7"/></g>`;
  return ev2Svg(`<linearGradient id="goSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2a40"/><stop offset="1" stop-color="#5a7090"/></linearGradient>
   <radialGradient id="goGlow" cx="640" cy="430" r="340" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8fe8ff" stop-opacity=".45"/><stop offset="1" stop-color="#8fe8ff" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#goSky)"/>
   <path d="M0 420 L180 200 L300 330 L440 140 L600 360 L760 160 L920 340 L1080 180 L1280 400 V720 H0Z" fill="#8aa0b8"/><path d="M180 200 L220 250 L160 260Z M440 140 L490 200 L410 210Z M760 160 L810 220 L730 220Z M1080 180 L1120 230 L1060 240Z" fill="#fff"/>
   <path d="M0 520 Q320 470 640 500 Q960 470 1280 520 V720 H0Z" fill="#dce8f4"/>
   <circle cx="1100" cy="420" r="300" fill="url(#goGlow)" class="shx-lglow"/>
   <g transform="translate(935 250) scale(.95)">
    <path d="M20 330 L40 150 Q90 60 170 60 Q250 60 300 150 L320 330Z" fill="#5a8aaa" stroke="#1a3a5a" stroke-width="4"/>
    <path d="M80 160 L120 100 L170 150 L210 96 L260 160 L230 240 L110 240Z" fill="#8fe8ff" stroke="#2a6a8a" stroke-width="3" opacity=".9"/>
    <circle cx="130" cy="150" r="10" fill="#2a4a6a"/><circle cx="210" cy="150" r="10" fill="#2a4a6a"/><circle cx="130" cy="150" r="4" fill="#bff4ff" class="shx-eye"/><circle cx="210" cy="150" r="4" fill="#bff4ff" class="shx-eye"/>
    ${cr(30, 120, 1, -30)}${cr(270, 120, 1.1, 24)}${cr(140, 70, .8, -6)}
   </g>
   <path d="M300 600 Q640 540 980 600 L1000 720 H280Z" fill="#eef4fa"/><path d="M380 590 Q640 560 900 590" stroke="#c8d8e8" stroke-width="6" fill="none"/>
   ${snow}`); };

/* --- Gipfel: Lawine --- */
EVBG2.avalanche = () => { const R = evRand(309); let snow = ''; for(let i = 0; i < 70; i++) snow += `<circle class="ev-snow" cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 720).toFixed(0)}" r="${(1 + R() * 2.6).toFixed(1)}" fill="#fff" opacity=".85" style="animation-delay:-${(R() * 8).toFixed(1)}s;animation-duration:${(4 + R() * 4).toFixed(1)}s"/>`;
  let rocks = ''; for(let i = 0; i < 16; i++){ const x = 300 + R() * 680, y = 330 + R() * 220, s = 10 + R() * 26; rocks += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${s.toFixed(0)} -${(s * .6).toFixed(0)} l${(s * .9).toFixed(0)} ${(s * .5).toFixed(0)} l-${(s * .4).toFixed(0)} ${(s * .7).toFixed(0)}z" fill="#5a5e68" stroke="#2a2e36" stroke-width="2"/>`; }
  return ev2Svg(`<linearGradient id="avSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3446"/><stop offset="1" stop-color="#8a98ac"/></linearGradient>
   <linearGradient id="avSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8fc"/><stop offset="1" stop-color="#b8c8d8"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#avSky)"/>
   <path d="M0 360 L200 100 L380 300 L520 60 L700 320 L860 80 L1060 300 L1280 120 V720 H0Z" fill="#6a7890"/>
   <path d="M520 60 L640 220 L560 180 L470 200Z M860 80 L960 200 L880 190 L820 150Z" fill="#fff"/>
   <path d="M220 720 L300 340 Q420 260 640 280 Q860 260 980 340 L1060 720Z" fill="url(#avSnow)"/>
   <path d="M300 340 Q420 300 520 330 Q600 290 700 320 Q820 290 980 340" stroke="#fff" stroke-width="8" fill="none"/>${rocks}
   <path d="M0 620 L220 560 L240 720 H0Z M1280 620 L1060 560 L1040 720 H1280Z" fill="#3a4250"/>
   <path class="ev-slide" d="M700 20 Q760 90 740 160 Q800 120 860 160 Q820 60 760 10Z" fill="#fff" opacity=".7"/>
   ${snow}`); };

/* --- Gipfel: Verlassene Waffenkammer (Schätze kommen als HTML darüber) --- */
EVBG2.armory = () => { const R = evRand(310);
  return ev2Svg(`<pattern id="arStone" width="100" height="50" patternUnits="userSpaceOnUse"><rect width="100" height="50" fill="#2e2822"/><path d="M0 0H100M0 25H100M50 0V25M0 25V50M100 25V50" stroke="#16120e" stroke-width="3"/></pattern>
   <linearGradient id="arFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a221a"/><stop offset="1" stop-color="#0e0a06"/></linearGradient>
   <radialGradient id="arLight" cx="640" cy="120" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd890" stop-opacity=".35"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#arStone)"/><rect width="1280" height="720" fill="#0a0604" opacity=".3"/>
   <path d="M560 0 L720 0 L1000 720 L280 720Z" fill="url(#arLight)"/>
   <!-- Waffenständer an der Wand -->
   <g stroke="#5a3a1e" stroke-width="8"><path d="M60 180 H360 M60 300 H360"/><path d="M920 180 H1220 M920 300 H1220"/></g>
   ${[90, 150, 210, 270, 330].map((x, i) => `<path d="M${x} 170 L${x} 320" stroke="#8a8e98" stroke-width="5"/><path d="M${x - 10} ${i % 2 ? 170 : 160} l10 -26 l10 26z" fill="#b8bcc6"/>`).join('')}
   ${[950, 1010, 1070, 1130, 1190].map((x, i) => i % 2 ? `<rect x="${x - 4}" y="170" width="8" height="150" fill="#6a4a2a"/><path d="M${x + 2} 176 q24 -6 26 18 q-4 20 -26 14z" fill="#9a9ea8" stroke="#3a3e48" stroke-width="2"/>` : `<path d="M${x - 22} 190 Q${x} 160 ${x + 22} 190 V250 Q${x} 280 ${x - 22} 250Z" fill="#5a3a1e" stroke="#2a1a0c" stroke-width="3"/><circle cx="${x}" cy="220" r="8" fill="#c8a040"/>`).join('')}
   <!-- Boden, Tisch, Regal -->
   <rect y="520" width="1280" height="200" fill="url(#arFloor)"/><path d="M0 520 H1280" stroke="#4a3a2a" stroke-width="4"/>
   <rect x="400" y="400" width="480" height="22" rx="4" fill="#6a4426" stroke="#2a180a" stroke-width="3"/><path d="M420 422 V520 M860 422 V520 M440 422 V500 M840 422 V500" stroke="#4a2e16" stroke-width="12"/>
   <rect x="760" y="330" width="230" height="14" fill="#5a3a1e" stroke="#2a180a" stroke-width="2"/>
   <!-- gefallene Zwerge am Eingang -->
   <g opacity=".85"><path d="M40 650 q40 -20 90 -6 q40 10 60 0 l6 14 q-60 18 -150 6z" fill="#4a4e58"/><circle cx="50" cy="640" r="16" fill="#d8ccb4"/><path d="M34 630 q16 -20 32 0z" fill="#8a8e98"/>
    <path d="M1180 660 q-40 -16 -90 -4 l-4 14 q50 10 100 0z" fill="#4a4e58"/><circle cx="1200" cy="648" r="15" fill="#d8ccb4"/><path d="M1110 640 l-30 -40 l8 -4 l30 40z" fill="#9a9ea8"/></g>
   ${ev2Motes(R, 26, '#ffe2a8', 300, 980, 60, 520)}`); };

/* ---------- Schätze der Waffenkammer (schwarz umrandet, liegen in der Szene) ---------- */
const ARMORY_ART = {
  plate:`<svg viewBox="0 0 90 90" width="90" height="90"><path d="M45 84 V60" stroke="#3a2412" stroke-width="6"/><path d="M28 86 h34" stroke="#3a2412" stroke-width="6" stroke-linecap="round"/>
    <path d="M18 18 Q45 6 72 18 L76 36 Q72 64 45 72 Q18 64 14 36Z" fill="#9aa2b0" stroke="#000" stroke-width="3.5"/><path d="M45 12 V70" stroke="#5a606c" stroke-width="3"/><path d="M24 30 Q45 24 66 30" stroke="#d8dce4" stroke-width="3" fill="none"/>
    <path d="M10 22 Q2 30 6 42 L16 38Z M80 22 Q88 30 84 42 L74 38Z" fill="#7a828e" stroke="#000" stroke-width="3"/><circle cx="45" cy="44" r="6" fill="#e8b84a" stroke="#000" stroke-width="2"/></svg>`,
  rune:`<svg viewBox="0 0 90 90" width="80" height="80"><ellipse cx="45" cy="80" rx="28" ry="6" fill="#000" opacity=".4"/><path d="M20 78 L26 20 Q45 8 64 20 L70 78Z" fill="#5a5e6a" stroke="#000" stroke-width="3.5"/>
    <path d="M48 26 L36 50 H46 L40 70 L56 44 H46 L52 26Z" fill="#9ad8ff" stroke="#1a4a6a" stroke-width="2" class="shx-glint"/><circle cx="45" cy="48" r="26" fill="#5ab8ff" opacity=".18"/></svg>`,
  blueprint:`<svg viewBox="0 0 90 90" width="90" height="90"><path d="M10 26 L76 18 L80 66 L14 74Z" fill="#2a5a9a" stroke="#000" stroke-width="3.5"/><path d="M20 34 L68 28 M22 46 L54 42 M24 58 L64 52" stroke="#bfe0ff" stroke-width="2"/>
    <path d="M44 40 l10 -2 l2 10 l-10 2z" fill="none" stroke="#bfe0ff" stroke-width="2"/><rect x="4" y="22" width="12" height="56" rx="6" fill="#d8c8a0" stroke="#000" stroke-width="3" transform="rotate(-6 10 50)"/></svg>`,
  hoard:`<svg viewBox="0 0 100 90" width="100" height="90"><path d="M10 50 Q50 30 90 50 L86 82 H14Z" fill="#6a3a1a" stroke="#000" stroke-width="3.5"/><path d="M10 50 Q50 34 90 50" stroke="#c8902a" stroke-width="5" fill="none"/>
    <ellipse cx="50" cy="46" rx="34" ry="12" fill="#ffd23a" stroke="#000" stroke-width="3"/>${[[30, 40], [46, 34], [62, 38], [40, 44], [58, 46], [70, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3" fill="#ffe27a" stroke="#8a5a0a" stroke-width="1.4"/>`).join('')}
    <rect x="44" y="58" width="12" height="14" rx="2" fill="#c8902a" stroke="#000" stroke-width="2"/></svg>`,
  anvil:`<svg viewBox="0 0 100 90" width="100" height="84"><path d="M30 60 L36 48 H64 L70 60 V78 H30Z" fill="#3a3e48" stroke="#000" stroke-width="3.5"/><path d="M8 30 H80 Q94 32 96 42 Q80 44 72 48 H28 Q20 42 8 40Z" fill="#5a5e6a" stroke="#000" stroke-width="3.5"/>
    <path d="M30 36 l6 -4 l6 4 l-6 4z M48 36 l6 -4 l6 4 l-6 4z" fill="#7affd8" class="shx-glint"/><path d="M18 34 H76" stroke="#9aa0ac" stroke-width="2"/></svg>`,
  lantern:`<svg viewBox="0 0 80 100" width="70" height="88"><circle cx="40" cy="58" r="34" fill="#ffc870" opacity=".25" class="shx-lglow"/><path d="M28 18 Q40 4 52 18" stroke="#000" stroke-width="4" fill="none"/>
    <rect x="22" y="24" width="36" height="8" rx="3" fill="#3a2a1a" stroke="#000" stroke-width="3"/><rect x="24" y="32" width="32" height="44" rx="6" fill="#ffd270" stroke="#000" stroke-width="3.5"/>
    <path d="M24 46 H56 M24 60 H56 M40 32 V76" stroke="#3a2a1a" stroke-width="3"/><rect x="20" y="76" width="40" height="10" rx="3" fill="#3a2a1a" stroke="#000" stroke-width="3"/></svg>`,
  ale:`<svg viewBox="0 0 90 100" width="84" height="94"><ellipse cx="45" cy="18" rx="30" ry="9" fill="#8a5a2a" stroke="#000" stroke-width="3.5"/><path d="M15 18 Q8 52 15 86 Q45 96 75 86 Q82 52 75 18" fill="#9a6230" stroke="#000" stroke-width="3.5"/>
    <path d="M11 38 Q45 46 79 38 M11 66 Q45 74 79 66" stroke="#3a3e48" stroke-width="6" fill="none"/><path d="M28 22 V84 M45 26 V88 M62 22 V84" stroke="#6a3e18" stroke-width="2"/><rect x="40" y="48" width="10" height="10" rx="2" fill="#c8a040" stroke="#000" stroke-width="2"/></svg>`,
  map:`<svg viewBox="0 0 100 80" width="100" height="80"><path d="M8 16 L36 8 L64 16 L92 8 L92 64 L64 72 L36 64 L8 72Z" fill="#e8d8a8" stroke="#000" stroke-width="3.5"/><path d="M36 8 V64 M64 16 V72" stroke="#a88a5a" stroke-width="2"/>
    <path d="M18 54 Q30 30 46 40 Q60 50 74 28" stroke="#a01a1a" stroke-width="3" fill="none" stroke-dasharray="5 4"/><path d="M70 22 l8 8 m0 -8 l-8 8" stroke="#a01a1a" stroke-width="3"/><path d="M20 26 l6 -8 l6 8z" fill="#6a7a8a"/></svg>`,
};
