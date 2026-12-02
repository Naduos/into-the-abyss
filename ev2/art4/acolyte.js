/* === Cthulhu's Acolyte – ENTWURF art4 (noch nirgends eingehängt) ===
   Zerlumpte violett-braune Kapuzenrobe, Gürtel mit Anhängern, Pentagramm-Amulett. 4 Verwandlungsstufen (Aussehen = TIER[corruptStage]):
   1 Mensch mit Kapuze, 2 Gesichts- und Fingertentakel, 3 Tentakelhände + Rückententakel, 4 Tentakelkopf, große Tentakelarme.
   Ruhe-Moment je Stufe, Tod: Körper zerfließt zu Tinte, Robe und Amulett bleiben liegen. */
(() => {
const {sv, lg, shadow, taper} = A3;
const OL = '#170b18', GL = '#7dffb0', GO = '#d6a84a', GOD = '#7a5420';
const TIER = [1, 1, 2, 3, 4];                                       // corruptStage 0..4 → Aussehen 1..4 (0 und 1 teilen die Form, 1 mit glimmendem Amulett)
const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
const bz = (P, t) => { const u = 1 - t; return [0, 1].map(i => u*u*u*P[0][i] + 3*u*u*t*P[1][i] + 3*u*t*t*P[2][i] + t*t*t*P[3][i]); };
const f1 = v => v.toFixed(1);
const SPL = ' calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"';
/* Tentakel: verjüngter Strang mit dunkler Kontur, Saugnäpfe auf einer Seite, sehr schwache Glanzlinie; pendelt langsam um die Wurzel */
function tent(id, P, w0, o = {}){
  const side = o.side || 1, n = o.cups == null ? 4 : o.cups, w1 = (o.w1 || .9) * 1.3, sw = o.sw == null ? 3 : o.sw; w0 *= 1.55;
  const at = t => { const a = bz(P, Math.max(0, t - .01)), b = bz(P, Math.min(1, t + .01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, p = bz(P, t), w = (w0 * (1 - t) + w1 * t) / 2; return {p, nx:-dy / l, ny:dx / l, w}; };
  let cups = '';
  for(let i = 0; i < n; i++){ const t = .2 + i * (.55 / Math.max(1, n - 1)), q = at(t); cups += `<ellipse cx="${f1(q.p[0] + q.nx * side * q.w * .5)}" cy="${f1(q.p[1] + q.ny * side * q.w * .5)}" rx="${f1(q.w * .34)}" ry="${f1(q.w * .26)}" fill="#e8c4e4" stroke="${OL}" stroke-width=".5"/>`; }
  const hl = [.12, .3, .48, .62].map(t => { const q = at(t); return f1(q.p[0] - q.nx * side * q.w * .45) + ' ' + f1(q.p[1] - q.ny * side * q.w * .45); }).join(' L');
  const [x, y] = P[0], a = o.sway == null ? 4 : o.sway, d = o.dur || 6, b = o.beg || 0;
  return `<g class="${o.cls || ''}"><g>${sw ? `<animateTransform attributeName="transform" type="rotate" values="0 ${x} ${y};${a} ${x} ${y};0 ${x} ${y};${-a * .6} ${x} ${y};0 ${x} ${y}" dur="${d}s" begin="${-b}s" repeatCount="indefinite"${SPL}/>` : ''}
    <path d="${taper(P[0], P[1], P[2], w0, w1, P[3])}" fill="url(#${id}T)" stroke="${OL}" stroke-width="${o.ol || 1.7}" stroke-linejoin="round"/>${cups}
    <path d="M${hl}" stroke="#f0d0f0" stroke-width=".7" fill="none" opacity=".22" stroke-linecap="round"/></g></g>`; }

/* Kapuze wächst mit der Stufe: eng am Kopf (k=0) bis zur weiten Form in Stufe 4 (k=1); gleiche Befehlsfolge, Zahlen werden interpoliert */
const HK = [0, 0, .3, .62, 1];
const lerpPath = (a, b, k) => { const na = a.match(/-?[\d.]+/g), nb = b.match(/-?[\d.]+/g); let i = 0; return a.replace(/-?[\d.]+/g, () => { const v = +na[i] + (+nb[i] - +na[i]) * k; i++; return +v.toFixed(1); }); };
const HOOD_O = ['M62 26 Q71 25 77 31 Q84 41 84 56 Q84 69 80 77 Q71 82 62 81 Q53 82 44 77 Q40 69 40 56 Q40 41 47 31 Q53 25 62 26Z', 'M62 14 Q73 13 81 22 Q91 34 91 54 Q91 68 85 77 Q73 82 62 81 Q51 82 39 77 Q33 68 33 54 Q33 34 43 22 Q51 13 62 14Z'];
const HOOD_I = ['M62 37 Q74 38 75 53 Q75 67 69 75 Q62 78 55 75 Q49 67 49 53 Q50 38 62 37Z', 'M62 28 Q77 29 79 50 Q79 66 70 75 Q62 78 54 75 Q45 66 45 50 Q47 29 62 28Z'];
const HOOD_TIP = ['M60 28 Q65 19 74 21 Q69 23 67 30Z', 'M60 16 Q66 5 78 8 Q72 10 70 18Z'];
const OPEN4 = 'M62 22 Q81 23 82 48 Q82 64 72 75 L52 75 Q42 64 42 48 Q43 23 62 22Z';
const hoodGeo = T => { const k = HK[T], ki = Math.min(1, k / .62); return {o:lerpPath(HOOD_O[0], HOOD_O[1], k), i:T === 4 ? OPEN4 : lerpPath(HOOD_I[0], HOOD_I[1], ki), tip:lerpPath(HOOD_TIP[0], HOOD_TIP[1], k), top:T === 4 ? 22 : 37 - 9 * ki}; };
function acolyte(st){
  const T = TIER[st], id = 'a4ac' + st, HG = hoodGeo(T);
  const skin = ['', '#dcc0a4', '#c4aeb6', '#a688aa', '#8a5292'][T], skin2 = ['', '#a8846a', '#8a7286', '#6a4a72', '#5a2a64'][T];
  const defs = lg(id + 'R', '#6e4666', '#3a2236') + lg(id + 'H', '#7a5272', '#3a2236') + lg(id + 'S', '#553450', '#2a1626') + lg(id + 'U', '#a89070', '#5a4634') + lg(id + 'T', '#ac6cb0', '#4e2258', false) +
    lg(id + 'K', skin, skin2) + lg(id + 'Sh', '#140a14', 'rgba(20,10,20,0)') +
    `<radialGradient id="${id}G"><stop offset="0" stop-color="${GL}" stop-opacity=".7"/><stop offset="1" stop-color="${GL}" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="${id}C"><path d="${HG.i}"/></clipPath>`;
  const tn = (P, w0, o) => tent(id, P, w0, o);
  /* --- Rückententakel (hinter allem) --- */
  const back = T === 3 ? tn([[46, 80], [28, 74], [12, 56], [24, 40]], 6.4, {cls:'ac4-tb', side:-1, sway:5, dur:6.4}) + tn([[78, 80], [96, 74], [112, 56], [100, 40]], 6.4, {cls:'ac4-tb', side:1, sway:-5, dur:7, beg:2})
    : T === 4 ? tn([[48, 82], [16, 80], [-6, 50], [12, 20]], 8.4, {cls:'ac4-tb', side:-1, sway:4, dur:7, cups:5}) + tn([[76, 82], [108, 80], [130, 50], [112, 20]], 8.4, {cls:'ac4-tb', side:1, sway:-4, dur:7.6, beg:2.4, cups:5})
      + tn([[50, 96], [26, 98], [4, 100], [2, 84]], 6, {cls:'ac4-tb', side:1, sway:-5, dur:5.6, beg:1}) + tn([[74, 96], [98, 98], [120, 100], [122, 84]], 6, {cls:'ac4-tb', side:-1, sway:5, dur:6, beg:3})
      + tn([[34, 150], [20, 152], [4, 150], [6, 138]], 6, {cls:'ac4-tg', side:1, sway:-4, dur:5.2, beg:.6}) + tn([[90, 150], [104, 152], [120, 150], [118, 138]], 6, {cls:'ac4-tg', side:-1, sway:4, dur:5.8, beg:2})
    : '';
  /* --- Robe mit zerlumptem Saum --- */
  let hem = '';
  for(let i = 0; i <= 15; i++){ const x = 23 + i * 5.2 + (rnd(i, 3) - .5) * 1.6, y = i % 2 ? 144 + rnd(i, 1) * 4 : 152 + rnd(i, 2) * 5; hem += ` L${f1(x)} ${f1(y)}`; }
  const robe = `<path d="M42 70 Q33 80 31 98 Q28 124 22 150${hem.replace(/^ L/, ' L')} Q96 124 93 98 Q91 80 82 70Z" fill="url(#${id}R)" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M42 110 Q38 126 35 140 M83 110 Q87 126 89 140" stroke="#1e0f1c" stroke-width="1.3" fill="none" opacity=".4" stroke-linecap="round"/>`;
  let uh = ''; for(let i = 0; i <= 5; i++){ const x = 50 + i * 4.8, y = i % 2 ? 148 : 153 + rnd(i, 5) * 2; uh += ` L${f1(x)} ${f1(y)}`; }
  const under = `<path d="M55 104 Q53 128 50 151${uh.replace(/^ L/, ' L')} Q71 128 69 104Z" fill="url(#${id}U)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M58 112 Q57 130 56 148 M65 112 Q66 130 67 148" stroke="#4a3826" stroke-width="1.1" fill="none" opacity=".7"/>`;
  /* Gürtel mit Anhängern: Knochenmarke links, Phiole rechts, Stoffstreifen */
  const belt = `<path d="M37 100 Q62 107 87 100 L87 106 Q62 113 37 106Z" fill="#5a3a24" stroke="${OL}" stroke-width="1.6"/>
    <path d="M39 103 Q62 109.5 85 103" stroke="#7a5638" stroke-width=".8" fill="none" opacity=".6"/>
    <g class="ac4-charmL"><path d="M45 107 Q44 113 45 118" stroke="#3a2618" stroke-width="1.2" fill="none"/><path d="M41 118 h8 l-1 4 q-3 2 -6 0Z" fill="#e4d8bc" stroke="${OL}" stroke-width="1.1"/><circle cx="43.6" cy="120" r=".9" fill="${OL}"/><circle cx="46.4" cy="120" r=".9" fill="${OL}"/>
      <animateTransform attributeName="transform" type="rotate" values="0 45 107;3 45 107;0 45 107;-2 45 107;0 45 107" dur="5s" repeatCount="indefinite"${SPL}/></g>
    <g class="ac4-charmR"><path d="M79 107 Q80 112 80 116" stroke="#3a2618" stroke-width="1.2" fill="none"/><path d="M78.4 116 h3.2 v2 q3 1.5 3 5 q0 4 -4.6 4 q-4.6 0 -4.6 -4 q0 -3.5 3 -5Z" fill="#2a1a30" stroke="${OL}" stroke-width="1.1"/><path d="M76.6 122.5 q3.4 -1.4 6.8 0 q0 3.6 -3.4 3.6 q-3.4 0 -3.4 -3.6Z" fill="#9a5ab0"/><path d="M77.6 120.6 q.6 -1.2 1.6 -1.6" stroke="#fff" stroke-width=".7" opacity=".3" fill="none"/>
      <animateTransform attributeName="transform" type="rotate" values="0 79 107;-3 79 107;0 79 107;2 79 107;0 79 107" dur="5.6s" begin="-1.4s" repeatCount="indefinite"${SPL}/></g>
    <path d="M52 108 l-1 14 l2.4 -2 l1.6 3 l1 -15Z" fill="#4a2c44" stroke="${OL}" stroke-width="1"/>
    <rect x="58.5" y="103.6" width="7" height="6.4" rx="1.2" fill="${GO}" stroke="${OL}" stroke-width="1.2"/><rect x="60.5" y="105.4" width="3" height="2.8" fill="#5a3a24"/>`;
  /* Umhang über den Schultern, ausgefranst */
  let sh = ''; for(let i = 0; i <= 10; i++){ const x = 89 - i * 5.4, y = i % 2 ? 90 + rnd(i, 7) * 2 : 96 + rnd(i, 8) * 3; sh += ` L${f1(x)} ${f1(y)}`; }
  const shawl = `<path d="M37 72 Q62 64 87 72 Q92 82 89 91${sh} Q32 82 37 72Z" fill="url(#${id}S)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44 78 Q46 86 44 92 M80 78 Q78 86 80 92 M62 76 V86" stroke="#1e0f1c" stroke-width="1.1" fill="none" opacity=".5"/>`;
  /* --- Ärmel und Hände --- */
  const sleeveL = `<path d="M43 74 Q31 84 28 104 Q26 116 24 124 L28 122 L31 125 L35 122 L39 125 L42 122 Q41 106 46 90Z" fill="url(#${id}R)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 94 Q32 106 31 118" stroke="#1e0f1c" stroke-width="1.1" fill="none" opacity=".5"/>`;
  const sleeveR = `<path d="M81 74 Q94 82 99 98 Q101 106 102 113 L98 112 L95 115 L91 112 L87 114 Q86 100 78 90Z" fill="url(#${id}R)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M90 90 Q95 100 97 110" stroke="#1e0f1c" stroke-width="1.1" fill="none" opacity=".5"/>`;
  const hand = (x, y, flip) => `<path d="M${x - 5.5} ${y - 3} Q${x - 6.5} ${y + 7} ${x} ${y + 8} Q${x + 6.5} ${y + 7} ${x + 5.5} ${y - 3}Z" fill="url(#${id}K)" stroke="${OL}" stroke-width="1.5"/><path d="M${x + flip * 4.5} ${y - 1} q${flip * 4} 1 ${flip * 3} 5.5" stroke="${OL}" stroke-width="1.3" fill="url(#${id}K)"/><path d="M${x - 1.6} ${y + 2} v3 M${x + 1.2} ${y + 2} v3.4" stroke="${OL}" stroke-width=".7" opacity=".6"/>`;
  const fingers = (x, y, s) => [-1, 0, 1].map(k => tn([[x + k * 2.6, y + 3], [x + k * 3.6, y + 8], [x + k * 2 + s * 2, y + 12], [x + k * 5 - s * 1.5, y + 15 + Math.abs(k) * -1.5]], 2.6, {cls:'ac4-th', side:s, cups:0, w1:.6, ol:1.2, sway:6, dur:3.6 + k * .4, beg:k + 1})).join('');
  const clusterL = T === 3 ? [[-1, 26], [0, 30], [1, 24]].map(([k, L], i) => tn([[33 + k * 3, 122], [30 + k * 6, 122 + L * .4], [36 + k * 8, 122 + L * .7], [30 + k * 9, 122 + L]], 4.4, {cls:'ac4-th', side:k || 1, cups:3, sway:6, dur:4.4 + i * .5, beg:i})).join('') : '';
  const clusterR = T === 3 ? [[-1, 22], [0, 28], [1, 24]].map(([k, L], i) => tn([[95 + k * 3, 113], [98 + k * 6, 113 + L * .4], [92 + k * 8, 113 + L * .7], [98 + k * 9, 113 + L]], 4.4, {cls:'ac4-th', side:-(k || 1), cups:3, sway:-6, dur:4.6 + i * .5, beg:i + .7})).join('') : '';
  const bigL = T === 4 ? tn([[32, 120], [22, 134], [8, 146], [12, 132]], 7.4, {cls:'ac4-th', side:1, cups:4, sway:4, dur:5.4}) + tn([[35, 122], [36, 136], [44, 150], [36, 154]], 6.4, {cls:'ac4-th', side:-1, cups:4, sway:-3, dur:6, beg:1.5}) : '';
  const bigR = T === 4 ? tn([[96, 112], [106, 126], [118, 140], [114, 126]], 7.4, {cls:'ac4-th', side:-1, cups:4, sway:-4, dur:5.8, beg:.8}) + tn([[93, 114], [92, 130], [84, 146], [92, 152]], 6.4, {cls:'ac4-th', side:1, cups:4, sway:3, dur:6.2, beg:2.2}) : '';
  const handL = T === 1 ? hand(33, 125, -1) : T === 2 ? hand(33, 125, -1) + fingers(33, 128, 1) : clusterL + bigL + `<ellipse cx="33" cy="122" rx="6" ry="3" fill="#2a1626" stroke="${OL}" stroke-width="1"/>`;
  const handR = T === 1 ? hand(95, 116, 1) : T === 2 ? hand(95, 116, 1) + fingers(95, 119, -1) : clusterR + bigR + `<ellipse cx="95" cy="113" rx="6" ry="3" fill="#2a1626" stroke="${OL}" stroke-width="1"/>`;
  /* --- Amulett: Kette, Goldring mit Pentagramm, kleiner Stein; Schein wächst mit der Stufe (dezent) --- */
  const pent = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; return f1(Math.cos(a) * 4.4) + ' ' + f1(Math.sin(a) * 4.4); });
  const gOp = [0, .28, .36, .46, .56][st];
  const amulet = `<path d="M52 75 Q55 84 62 88 Q69 84 72 75" stroke="${GOD}" stroke-width="1.2" fill="none" stroke-dasharray="1.6 1"/>
    <g class="ac4-amu" transform="translate(62 92)"><circle class="ac4-amg" r="11" fill="url(#${id}G)" opacity="${gOp}">${st ? `<animate attributeName="opacity" values="${gOp};${(gOp * 1.4).toFixed(2)};${gOp}" dur="3.2s" repeatCount="indefinite"/>` : ''}</circle>
      <circle r="6.6" fill="#1e1020" stroke="${OL}" stroke-width="2.4"/><circle r="6.6" fill="none" stroke="${GO}" stroke-width="1.5"/>
      <path class="ac4-pent" d="M${pent.join(' L')}Z" fill="none" stroke="${st ? '#c8ffd8' : GO}" stroke-width=".9" stroke-linejoin="round"${st ? ` style="filter:drop-shadow(0 0 1.2px ${GL})"` : ''}/>
      <circle r="1.3" fill="${st ? GL : '#7a3a8a'}"/><path d="M-4.6 -3 Q-3.6 -4.8 -1.8 -5.6" stroke="#fff" stroke-width=".7" fill="none" opacity=".35"/></g>`;
  /* --- Kopf in der Kapuze --- */
  const eyeGlow = (x, y, r) => `<ellipse class="ac4-eye" cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * .7)}" fill="${GL}" style="filter:drop-shadow(0 0 2px ${GL})"/>`;
  let face = '', ftent = '', hoodTent = '';
  if(T === 1) face = `<ellipse cx="62" cy="57" rx="12.5" ry="16" fill="url(#${id}K)"/>
      <circle cx="56.5" cy="55" r="1.8" fill="${st ? '#3a8a5a' : '#2a1a14'}"/><circle cx="67.5" cy="55" r="1.8" fill="${st ? '#3a8a5a' : '#2a1a14'}"/>${st ? `<circle class="ac4-eye" cx="56.5" cy="55" r=".8" fill="${GL}"/><circle class="ac4-eye" cx="67.5" cy="55" r=".8" fill="${GL}"/>` : `<circle cx="57" cy="54.4" r=".5" fill="#fff"/><circle cx="68" cy="54.4" r=".5" fill="#fff"/>`}
      <path d="M52.5 51.5 Q56 50 59.5 51.5 M64.5 51.5 Q68 50 71.5 51.5" stroke="#4a2e22" stroke-width="1.2" fill="none"/><path d="M62 57 Q61 61 62.6 62" stroke="#a07a60" stroke-width="1" fill="none"/>
      <path d="M58.5 66 Q62 67.4 65.5 66" stroke="#7a3a34" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  else if(T === 2){ face = `<ellipse cx="62" cy="55.5" rx="13" ry="16" fill="url(#${id}K)"/>${eyeGlow(56.5, 54.5, 2.3)}${eyeGlow(67.5, 54.5, 2.3)}
      <path d="M53 58.5 Q55 60 57 59.4 M71 58.5 Q69 60 67 59.4 M50 62 Q52 60 51 57" stroke="#6a4a6a" stroke-width=".8" fill="none" opacity=".7"/><path d="M52.5 51 Q56 49.6 59.5 51.5 M64.5 51.5 Q68 49.6 71.5 51" stroke="#3a2232" stroke-width="1.2" fill="none"/>`;
    ftent = [[57, -1, 15, 0], [62, 0, 18, 1.2], [67, 1, 15, 2.1]].map(([x, k, L, b]) => tn([[x, 63], [x + k * 2, 63 + L * .4], [x - k * 3 + 1, 63 + L * .75], [x + k * 2 - 2, 63 + L]], 3.8, {cls:'ac4-tf', side:k || 1, cups:3, w1:.7, ol:1.4, sway:5, dur:4.6, beg:b})).join(''); }
  else if(T === 3){ face = `<ellipse cx="62" cy="53" rx="14.5" ry="17" fill="url(#${id}K)"/><path d="M52 44 Q56 40 62 41 Q68 40 72 44" stroke="${skin2}" stroke-width="1.4" fill="none" opacity=".6"/>${eyeGlow(56, 52, 2.8)}${eyeGlow(68, 52, 2.8)}
      <path d="M51 48.5 Q55.5 46.5 59.5 49 M64.5 49 Q68.5 46.5 73 48.5" stroke="#3a1a36" stroke-width="1.3" fill="none"/>`;
    ftent = [[53, -1, 32, -11, 0], [62, 0, 18, 0, 1.6], [71, 1, 32, 11, 3.2], [57.5, -1, 24, -4, .8], [66.5, 1, 24, 4, 2.4]].map(([x, k, L, dx, b]) =>
      tn([[x, 61], [x + dx * .2, 61 + L * .45], [x + dx * .9, 61 + L * .7], [x + dx * .7 - k * 4, 61 + L]], 4.6, {cls:'ac4-tf', side:k || 1, cups:3, w1:.8, ol:1.5, sway:4, dur:5.2, beg:b})).join(''); }
  else { face = `<path d="M62 24 Q80 24 81 46 Q82 58 74 66 L50 66 Q42 58 43 46 Q44 24 62 24Z" fill="url(#${id}K)"/>
      ${[[54, 34, 2.2], [69, 31, 1.6], [74, 42, 1.8], [50, 44, 1.4], [62, 30, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b07ab6" opacity=".7"/>`).join('')}
      <path d="M49 50 Q55 46 59 50 M65 50 Q69 46 75 50" stroke="#2a0e2e" stroke-width="2.2" fill="none"/>${eyeGlow(55, 52.5, 3.2)}${eyeGlow(69, 52.5, 3.2)}`;
    ftent = [[51, -1, 40, -16, 0], [56, -1, 32, -7, 1], [62, 0, 22, 0, 2], [68, 1, 32, 7, 3], [73, 1, 40, 16, 4]].map(([x, k, L, dx, b]) =>
      tn([[x, 60], [x + dx * .15, 60 + L * .45], [x + dx * .95, 60 + L * .72], [x + dx * .7 - k * 6, 60 + L]], 5.4, {cls:'ac4-tf', side:k || 1, cups:4, w1:.9, ol:1.6, sway:4, dur:5.6, beg:b})).join('');
    hoodTent = tn([[46, 34], [38, 20], [30, 8], [19, 11]], 5.4, {cls:'ac4-tt', side:1, cups:3, sway:5, dur:6.4}) + tn([[78, 34], [86, 20], [94, 8], [105, 11]], 5.4, {cls:'ac4-tt', side:-1, cups:3, sway:-5, dur:6.8, beg:2}); }
  const opening = HG.i;
  const hood = `<path d="${HG.tip}" fill="url(#${id}H)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="${HG.o}" fill="url(#${id}H)" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="${lerpPath('M45 36 Q42 46 43 58 M79 36 Q82 46 81 58', 'M40 30 Q36 42 37 56 M84 30 Q88 42 87 56', HK[T])}" stroke="#2a1626" stroke-width="1.2" fill="none" opacity=".55"/>
    <path d="${opening}" fill="#140a14" stroke="${OL}" stroke-width="2"/>
    <g clip-path="url(#${id}C)">${face}<rect x="40" y="${HG.top - 1}" width="44" height="${T === 4 ? 14 : 12}" fill="url(#${id}Sh)"/></g>
    <path d="${opening}" fill="none" stroke="#8a6684" stroke-width="1" opacity=".35" transform="translate(0 -1)"/>
    <path d="${lerpPath('M49 32 Q53 28 58 27', 'M47 24 Q52 18 58 17', HK[T])}" stroke="#fff" stroke-width=".8" fill="none" opacity=".18" stroke-linecap="round"/>`;
  const head = `<g class="ac4-head">${hood}${ftent}</g>`;
  /* Funken / Glimmen ab Stufe 2: zwei grüne Pünktchen steigen langsam am Amulett auf */
  const motes = T >= 2 ? `<g fill="${GL}">${[[56, 96, 0], [69, 92, 1.6]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.1" opacity="0"><animate attributeName="cy" values="${y};${y - 14}" dur="3.2s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="3.2s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>` : '';
  const body = `${shadow(T === 4 ? 50 : 42)}<g class="ac4-body">${back}${hoodTent}${robe}${under}${belt}${shawl}
    <g class="ac4-armL">${sleeveL}${handL}</g><g class="ac4-armR">${sleeveR}${handR}</g>${amulet}${head}${motes}</g>`;
  return sv(body, defs);
}
for(let st = 0; st <= 4; st++){ SPEC_ART['acolyte_' + st] = acolyte(st); try { SPEC_ART_BASE['acolyte_' + st] = SPEC_ART['acolyte_' + st]; } catch(e){} }
SPEC_ART.acolyte = SPEC_ART.acolyte_0; try { SPEC_ART_BASE.acolyte = SPEC_ART.acolyte_0; SVG.eldritch = SPEC_ART.acolyte_2; } catch(e){}

/* ---------- Ruhe-Moment je Stufe ----------
   1: senkt den Kopf zum stillen Gebet, hebt die Hand, das Amulett glimmt auf
   2: dazu kräuseln sich die Gesichtstentakel, die Fingertentakel tasten
   3: die Rückententakel strecken sich langsam aus und rollen sich wieder ein
   4: die Kopftentakel heben sich, die großen Arme tasten über den Boden, die Augen glühen auf */
IDLE.acolyte = function(h){
  const st = (() => { try { return corruptStage(h); } catch(e){ return 0; } })(), T = TIER[st], D = 3400;
  const head = a3Q(h, '.ac4-head'), amg = a3Q(h, '.ac4-amg'), amu = a3Q(h, '.ac4-amu'), armR = a3Q(h, '.ac4-armR'); if(!head) return null;
  a3An(head, 62, 78, [{transform:'none'}, {transform:'rotate(-3deg) translate(0,1.5px)', offset:.25}, {transform:'rotate(-3deg) translate(0,1.5px)', offset:.7}, {transform:'none'}], D);
  if(T <= 2 && armR) a3An(armR, 82, 76, [{transform:'none'}, {transform:'rotate(-12deg)', offset:.28}, {transform:'rotate(-10deg)', offset:.68}, {transform:'none'}], D);
  if(amg) amg.animate([{opacity:amg.getAttribute('opacity')}, {opacity:.85, offset:.35}, {opacity:.6, offset:.55}, {opacity:.85, offset:.7}, {opacity:amg.getAttribute('opacity')}], D);
  if(amu){ const p = amu.querySelector('.ac4-pent'); if(p) p.animate([{stroke:GO}, {stroke:'#e8fff0', offset:.35}, {stroke:'#e8fff0', offset:.7}, {stroke:p.getAttribute('stroke')}], D); }
  [...(a3Svg(h) || document).querySelectorAll('.ac4-eye')].forEach(e => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; e.animate([{transform:'none'}, {transform:'scale(1.35)', opacity:1, offset:.4}, {transform:'scale(1.1)', offset:.6}, {transform:'scale(1.35)', offset:.72}, {transform:'none'}], D); });
  const sw = (sel, ox, oy, a, k = 1) => { const svg = a3Svg(h); if(!svg) return; [...svg.querySelectorAll(sel)].forEach((g, i) => { const bb = g.getBBox(), s = (bb.x + bb.width / 2 < 62 ? -1 : 1), r = a * s * (i % 2 ? .8 : 1);
      const [x, y] = ox != null ? [ox, oy] : [bb.x + bb.width / 2 + (s < 0 ? bb.width * .3 : -bb.width * .3), bb.y + bb.height * .9];
      a3An(g, x, y, [{transform:'none'}, {transform:`rotate(${r}deg) scale(${k})`, offset:.35}, {transform:`rotate(${r * .6}deg) scale(${k})`, offset:.6}, {transform:'none'}], {duration:D, delay:i * 90}); }); };
  if(T === 2){ sw('.ac4-tf', 62, 63, 10); sw('.ac4-th', null, null, 14); }
  if(T === 3){ sw('.ac4-tf', 62, 61, 8); sw('.ac4-th', null, null, 10); const svg = a3Svg(h); if(svg) [...svg.querySelectorAll('.ac4-tb')].forEach((g, i) => a3An(g, i ? 78 : 46, 80, [{transform:'none'}, {transform:`rotate(${i ? 14 : -14}deg) scale(1.08)`, offset:.4}, {transform:`rotate(${i ? 6 : -6}deg) scale(1.04)`, offset:.65}, {transform:'none'}], {duration:D, delay:i * 160})); }
  if(T === 4){ sw('.ac4-tf', 62, 60, 7, 1.04); sw('.ac4-tt', null, null, 12); const svg = a3Svg(h); if(svg){ [...svg.querySelectorAll('.ac4-th')].forEach((g, i) => a3An(g, [32, 35, 96, 93][i], [120, 122, 112, 114][i], [{transform:'none'}, {transform:`rotate(${[-8, 6, 8, -6][i]}deg)`, offset:.3}, {transform:`rotate(${[4, -3, -4, 3][i]}deg)`, offset:.55}, {transform:`rotate(${[-6, 4, 6, -4][i]}deg)`, offset:.75}, {transform:'none'}], {duration:D, delay:i * 120}));
      [...svg.querySelectorAll('.ac4-tb')].forEach((g, i) => a3An(g, [48, 76, 50, 74][i], [82, 82, 96, 96][i], [{transform:'none'}, {transform:`rotate(${[-9, 9, 7, -7][i]}deg)`, offset:.4}, {transform:'none'}], {duration:D, delay:i * 140})); } }
  /* grüne Funken steigen vom Amulett auf (Stufe 1 nur einer, dann mehr) */
  a3Later(h, D * .3, () => { const p = a3Pos(h, 62, 92); AX.sparks(h, [GL, '#c8ffd8'], T, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:.9, dist:22, sz:3, grav:-8, dur:1300}); });
  return 'squelch'; };

/* ---------- Tod: Körper zerfließt zu violetter Tinte, Robe sackt als Haufen zusammen, das Amulett fällt darauf und glimmt nach ---------- */
/* Je Stufe eigener Tod (gleiche Grundidee Tinte): DEATH_STYLE hängt nur an der Spec, darum setzt die Hülle um syncDeath vor dem Aufruf den Stil passend zur Stufe */
DEATH_STYLE.acolyte = 'a4aco1';
{ const _sd = syncDeath;
  syncDeath = function(u, el){ if(u && u.spec === 'acolyte' && u.dead && el && !el.dataset.death) try { DEATH_STYLE.acolyte = 'a4aco' + TIER[corruptStage(u)]; } catch(e){} return _sd.apply(this, arguments); }; }
/* Stufe 1: menschlich – sackt in die Knie, zerfließt, eine Hand versinkt zuletzt in der kleinen Pfütze
   Stufe 2: dazu kringeln sich zwei dünne Fingertentakel aus der Tinte
   Stufe 3: größere Pfütze, zwei Tentakel mit Saugnäpfen tasten heraus und sinken zurück
   Stufe 4: große Pfütze, Tintenranke (wie im ersten Entwurf) */
function a4AcoDeath(T){
  const T0 = .3, LAND = 1.08, [ax, ay] = a3P(62, 92), gx = 75, gy = 160, PS = [0, [.95, .95], [1.08, 1], [1.2, 1.08], [1.3, 1.15]][T], ND = [0, 5, 7, 9, 9][T], GLO = [0, .16, .22, .28, .32][T];
  const ddefs = `<defs>${lg('a4dT', '#ac6cb0', '#4e2258', false)}</defs>`;
  const pool = `<g transform="translate(${gx} 165) scale(${PS[0]} ${PS[1]})"><g transform="scale(0)">${a3SmilT('scale', '0 0;1.08 1.08;1 1', .9, .45, ' keyTimes="0;.75;1" calcMode="spline" keySplines=".2 .7 .4 1;.4 0 .6 1"')}
      <path d="M-40 0 Q-42 -6 -28 -7 Q-18 -10 -4 -8 Q10 -11 24 -8 Q41 -7 41 -1 Q43 5 28 7 Q14 9 0 7.5 Q-16 9 -30 7 Q-42 6 -40 0Z" fill="#2a1032" stroke="${OL}" stroke-width="1.6"/>
      <path d="M-30 -2 Q-12 -6 6 -4.5" stroke="#8a4a9a" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="20" ry="3.4" fill="none" stroke="#6a3a7a" stroke-width=".8" opacity="0"><animate attributeName="rx" values="6;30" dur="3.4s" begin="${LAND + .8}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;0" dur="3.4s" begin="${LAND + .8}s" repeatCount="indefinite"/></ellipse></g></g>`;
  const drips = [...Array(ND)].map((_, i) => { const x = 50 + rnd(i, 1) * 52, y = 70 + rnd(i, 2) * 60, b = T0 + rnd(i, 3) * .5, d = .5 + rnd(i, 4) * .25;
    return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.8" ry="2.6" fill="#3a1648" stroke="${OL}" stroke-width=".5" opacity="0">${a3Smil('opacity', '0;1;1;0', d, b, ' keyTimes="0;.1;.85;1"')}${a3SmilT('translate', `0 0;0 ${f1(163 - y)}`, d, b, ' calcMode="spline" keySplines=".6 0 .9 .6"')}</ellipse>`; }).join('');
  const pile = `<g opacity="0">${a3Smil('opacity', '0;1', .3, .78)}<g transform="translate(${gx} ${gy})"><g transform="scale(1 .3)">${a3SmilT('scale', '1 .3;1.04 1.08;1 1', .45, .78, ' keyTimes="0;.7;1"')}
      <path d="M-34 4 Q-36 -4 -26 -8 Q-18 -16 -4 -13 Q8 -18 18 -12 Q32 -10 34 -2 Q37 4 30 6 L-30 6 Q-36 6 -34 4Z" fill="#4a2c44" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-10 5 Q-8 -4 -2 -9 Q4 -4 6 5Z" fill="#8a7456" stroke="${OL}" stroke-width="1.4"/>
      <path d="M-22 -6 Q-16 -2 -18 4 M14 -10 Q18 -4 16 4 M24 -8 Q28 -2 26 4" stroke="#1e0f1c" stroke-width="1.2" fill="none" opacity=".6"/>
      <path d="${T === 1 ? 'M-34 4 Q-37 -6 -30 -10 Q-22 -11 -20 -3 Q-22 4 -34 4Z' : 'M-36 4 Q-40 -8 -30 -12 Q-20 -14 -18 -4 Q-20 4 -36 4Z'}" fill="#5e3a58" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="${T === 1 ? 'M-31 1 Q-29 -6 -25 -6 Q-23 -1 -26 2Z' : 'M-32 0 Q-30 -8 -24 -8 Q-22 -2 -26 2Z'}" fill="#140a14"/>
      <path d="M8 -6 Q18 -2 28 -6 L29 -3 Q18 1 8 -3Z" fill="#5a3a24" stroke="${OL}" stroke-width="1"/>
      <path d="M-28 -9 Q-24 -12 -20 -12" stroke="#fff" stroke-width=".7" fill="none" opacity=".16"/></g></g></g>`;
  const ex = gx + 4, ey = gy - 8, fall = LAND - T0, fdur = fall + .28, fk = (fall / fdur).toFixed(2);
  const pent = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; return f1(Math.cos(a) * 4.4) + ' ' + f1(Math.sin(a) * 4.4); }).join(' L');
  const amu = `<g opacity="0">${a3Smil('opacity', '0;1', .01, T0)}<g transform="translate(${ax} ${ay})">${a3SmilT('translate', `${ax} ${ay};${ex} ${ey};${ex + .5} ${ey - 2.5};${ex} ${ey}`, fdur, T0, ` keyTimes="0;${fk};.86;1" calcMode="spline" keySplines=".4 0 .8 .4;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;24;18;20', fdur, T0, ` keyTimes="0;${fk};.86;1"`)}
      <circle r="11" fill="#7dffb0" opacity="0"><animate attributeName="opacity" values="0;${GLO};0" dur="3.6s" begin="${LAND + .4}s" repeatCount="indefinite"/></circle>
      <circle r="6.6" fill="#1e1020" stroke="${OL}" stroke-width="2.4"/><circle r="6.6" fill="none" stroke="${GO}" stroke-width="1.5"/>
      <path d="M${pent}Z" fill="none" stroke="${T === 1 ? GO : '#c8ffd8'}" stroke-width=".9" stroke-linejoin="round"/><circle r="1.3" fill="${T === 1 ? '#7a3a8a' : GL}"/></g></g></g>`;
  const splash = [[-1, 1], [1, .9], [-.4, 1.4], [.5, 1.3], [1.4, .7], [-1.3, .7]].slice(0, T + 2).map(([s, k], i) => `<circle cx="${gx + s * 18}" cy="163" r="1.7" fill="#3a1648" stroke="${OL}" stroke-width=".5" opacity="0">${a3Smil('opacity', '0;1;1;0', .45, .72, ' keyTimes="0;.05;.8;1"')}${a3SmilT('translate', `0 0;${f1(s * 7 * k)} ${f1(-9 * k)};${f1(s * 12 * k)} 3`, .45, .72, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</circle>`).join('');
  /* aus der Pfütze steigen, kurz verweilen, zurücksinken (Skalierung von der Pfützenkante aus) */
  const rise = (x, y, b, d, art) => `<g transform="translate(${x} ${y})"><g transform="scale(1 0)">${a3SmilT('scale', '1 0;1 1;1 1;1 0', d, b, ' keyTimes="0;.3;.62;1" calcMode="spline" keySplines=".2 .7 .4 1;.4 0 .6 1;.5 0 .8 .5"')}${art}</g></g>`;
  let extra = '';
  if(T === 1){   // Hand greift kurz aus der Tinte und versinkt; drei Blasen
    extra = rise(gx + 30, 167, 1.35, 1.7, `<g transform="scale(1.3)"><path d="M-3.4 0 L-3.6 -8 Q-5.6 -10 -5 -13 L-3.4 -11.6 L-3.2 -15.6 Q-2 -17 -1 -15.6 L-.8 -12 L-.2 -16.6 Q1 -18 2 -16.6 L1.8 -11.6 L2.8 -15 Q4 -16.2 4.8 -14.6 L4 -8 L3.6 0Z" fill="#dcc0a4" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3.6 0 L3.8 0 L3.6 -3 Q0 -2 -3.4 -3Z" fill="#3a1648"/></g>`)
      + [[gx - 18, 1.6], [gx + 12, 2.3], [gx - 4, 3.1]].map(([x, b]) => `<circle cx="${x}" cy="165" r="0" fill="none" stroke="#9a6aaa" stroke-width=".9"><animate attributeName="r" values="0;2.4;2.4;0" keyTimes="0;.35;.4;.41" dur="2.8s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('');
  } else if(T === 2){   // zwei dünne Fingertentakel kringeln sich
    extra = rise(gx - 37, 167, 1.3, 1.7, tent('a4d', [[0, 0], [-3, -9], [5, -16], [-2, -22]], 3.8, {sw:0, cups:0, w1:.6, ol:1.1}))
      + rise(gx + 37, 167, 1.6, 1.6, tent('a4d', [[0, 0], [3, -8], [-4, -14], [2, -20]], 3.6, {sw:0, cups:0, w1:.6, ol:1.1, side:-1}));
  } else if(T === 3){   // zwei Tentakel mit Saugnäpfen tasten aus der Tinte
    extra = rise(gx - 40, 168, 1.3, 1.9, tent('a4d', [[0, 0], [-8, -13], [6, -26], [-3, -34]], 5.6, {sw:0, cups:3}))
      + rise(gx + 40, 168, 1.55, 1.8, tent('a4d', [[0, 0], [8, -12], [-5, -24], [4, -31]], 5.2, {sw:0, cups:3, side:-1}));
  } else {
    extra = rise(gx + 30, 166, 1.7, 1.3, `<path d="M-2.4 0 Q-4 -8 0 -14 Q4 -19 1 -22 Q-1 -20 1.6 -15 Q-1 -9 2.4 0Z" fill="#4a1e5a" stroke="${OL}" stroke-width="1.1"/>`);
  }
  return {b:`<ellipse cx="75" cy="168" rx="46" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".5s" begin=".5s" fill="freeze"/></ellipse>`,
    f:`${ddefs}${pool}${drips}${pile}${splash}${extra}${amu}`};
}
for(let T = 1; T <= 4; T++) DEATH_PROPS['a4aco' + T] = a4AcoDeath(T);
})();
