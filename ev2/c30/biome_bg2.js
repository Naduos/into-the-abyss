/* ===== BIOME BG 2 (10.12.): neue Kampfhintergründe Wald / Nacht / Berge im Citadel-Standard =====
   Aufbau wie Citadel: Himmel → Wolken → Wahrzeichen → ferne Ebene → Dunst → Mittelebene (Kontur, Schatten, Glanz) → Vordergrund-Kante → Partikel.
   Landschaft steht still, bewegt sind nur kleine Teile (SMIL transform/opacity). Unterkante bei y≈430 trifft den Boden (#floor, eigenes SVG-Bild je Biom).
   Belegte Bänder (SVG-y ≈ Bildschirm-y + 5): Leisten/Absichten 190–350 → Mittelebene dort gedämpft; Figuren stehen auf #floor (ab 430). */
const BB2 = (() => {
const f1 = n => +n.toFixed(1);
/* Wellige Linie y(x) für Hügel; gleiche Funktion setzt Bäume/Steine genau auf die Linie */
const wave = (base, amp, seed, k1 = 2, k2 = 5) => x => base - amp * (.55 + .3 * Math.sin(x / 1280 * Math.PI * 2 * k1 + seed) + .15 * Math.sin(x / 1280 * Math.PI * 2 * k2 + seed * 2.3));
const hillD = (fy, step = 16, y1 = 470) => { let d = `M0 ${y1}`; for(let x = 0; x <= 1280; x += step) d += `L${x} ${f1(fy(x))}`; return d + `L1280 ${y1}Z`; };
/* Blob-Krone: Kreise mit gemeinsamer Kontur (Kontur-Kreise größer darunter), Schatten unten, Glanz oben links */
const blob = (cs, col, sh, hi, O, sw = 3, hiOp = .5) => `<g fill="${O}">${cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + sw}"/>`).join('')}</g>
  <g fill="${col}">${cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
  <g fill="${sh}">${cs.map(([x, y, r]) => `<circle cx="${f1(x + r * .12)}" cy="${f1(y + r * .34)}" r="${f1(r * .7)}"/>`).join('')}</g>
  ${hi ? `<g fill="${hi}" opacity="${hiOp}">${cs.map(([x, y, r]) => `<circle cx="${f1(x - r * .3)}" cy="${f1(y - r * .34)}" r="${f1(r * .42)}"/>`).join('')}</g>` : ''}`;
const sway = (x, y, a, dur, b = 0) => `<animateTransform attributeName="transform" type="rotate" values="${-a} ${x} ${y};${a} ${x} ${y};${-a} ${x} ${y}" dur="${dur}s" begin="-${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
const twinkle = (n, col, ymax, seed = 1, rMax = 1.4) => `<g fill="${col}">${Array.from({length:n}, (_, i) => `<circle cx="${(i * 211 + seed * 97) % 1280}" cy="${(i * 67 + seed * 31) % ymax}" r="${i % 6 ? .8 : rMax}" opacity=".5"><animate attributeName="opacity" values=".12;.75;.12" dur="${2.6 + (i % 4)}s" begin="-${(i % 5) * .7}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
/* Wolken, die als Ganzes langsam durchziehen (eine Transform-Animation je Schicht) */
const clouds = (y, col, op, dur, sc, seed, O, rim) => {
  const one = (x, yy, w) => { const cs = [[0, 0, w * .2], [-w * .24, w * .04, w * .14], [w * .22, w * .03, w * .15], [-w * .08, -w * .08, w * .16], [w * .1, -w * .1, w * .13]].map(([a, b, r]) => [f1(x + a), f1(yy + b), f1(r)]);
    return `<g>${O ? `<g fill="${O}">${cs.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${f1(r + 2)}"/>`).join('')}</g>` : ''}<g fill="${col}">${cs.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}<rect x="${f1(x - w * .38)}" y="${f1(yy)}" width="${f1(w * .76)}" height="${f1(w * .14)}" rx="${f1(w * .07)}"/></g>${rim ? `<g fill="${rim}" opacity=".5">${cs.slice(3).map(([a, b, r]) => `<circle cx="${f1(a - r * .25)}" cy="${f1(b - r * .3)}" r="${f1(r * .45)}"/>`).join('')}</g>` : ''}</g>`; };
  let s = ''; for(let k = 0; k < 5; k++){ const x = (k * 271 + seed * 113) % 1280, w = (150 + (k * 67 + seed * 29) % 120) * sc, yy = y + (k * 31 + seed * 17) % 40 - 20; s += one(x, yy, w) + one(x + 1280, yy, w); }
  return `<g opacity="${op}"><g>${s}<animateTransform attributeName="transform" type="translate" values="0 0;-1280 0" dur="${dur}s" repeatCount="indefinite"/></g></g>`;
};
/* Boden als gezeichnetes SVG (statisch, einmal gemalt) */
/* seltenes Ereignis: Zyklus P Sekunden, Werte an festen Zeitpunkten (Sekunden im Zyklus) */
const ev = (attr, P, pts, extra = '') => `<animate attributeName="${attr}" values="${pts.map(p => p[1]).join(';')}" keyTimes="${pts.map(p => (p[0] / P).toFixed(4)).join(';')}" dur="${P}s" repeatCount="indefinite"${extra}/>`;
const evT = (type, P, pts) => `<animateTransform attributeName="transform" type="${type}" values="${pts.map(p => p[1]).join(';')}" keyTimes="${pts.map(p => (p[0] / P).toFixed(4)).join(';')}" dur="${P}s" repeatCount="indefinite"/>`;
const evM = (path, P, pts, rot = '') => `<animateMotion path="${path}" keyPoints="${pts.map(p => p[1]).join(';')}" keyTimes="${pts.map(p => (p[0] / P).toFixed(4)).join(';')}" calcMode="linear" dur="${P}s" repeatCount="indefinite"${rot ? ` rotate="${rot}"` : ''}/>`;
const floorUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='300' viewBox='0 0 1280 300'>${svg}</svg>`).replace(/'/g, '%27')}")`;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* =============================== WALD – The Raging Woods =============================== */
const FOREST = () => {
  const O = '#13200e';
  // Wahrzeichen: uralter Riesenbaum (fern, dunstig) mit glimmenden Augen in der Rinde
  // Wahrzeichen: uralter Riesenbaum (fern, dunstig, Stamm bis hinter den Hügel) mit glimmenden Augen in der Rinde
  const X = 575, ec = '#43704a', ed = '#3c5e42', eo = '#22402a';
  const elderCrown = [[X, 96, 70], [X - 110, 128, 58], [X + 112, 124, 60], [X - 60, 70, 56], [X + 64, 66, 58], [X - 190, 160, 40], [X + 194, 156, 42], [X - 150, 140, 48], [X + 150, 136, 50], [X, 140, 64]].map(([a, b, r]) => [X + (a - X) * .78, b * .78 + 52, r * .76]);
  const elder = `<g>
    <path d="M${X - 36} 340C${X - 30} 260 ${X - 26} 220 ${X - 40} 168L${X - 14} 160L${X} 180L${X + 16} 158L${X + 42} 168C${X + 28} 220 ${X + 30} 260 ${X + 38} 340Z" fill="${ed}" stroke="${eo}" stroke-width="3"/>
    <path d="M${X - 40} 170C${X - 70} 160 ${X - 110} 162 ${X - 140} 176M${X + 42} 170C${X + 72} 158 ${X + 110} 160 ${X + 144} 172M${X - 20} 166C${X - 40} 130 ${X - 60} 110 ${X - 70} 96M${X + 18} 164C${X + 36} 128 ${X + 56} 108 ${X + 64} 90" stroke="${ed}" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${blob(elderCrown, ec, '#3a6442', '#6e9e70', eo, 2.5, .14)}
    <path d="M${X - 12} 290V220M${X + 14} 292V214" stroke="${eo}" stroke-width="3" opacity=".55"/>
    <path d="M${X - 24} 236q9 -6 18 0M${X + 6} 236q9 -6 18 0" stroke="#2c4a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="#ffd25a"><ellipse cx="${X - 15}" cy="242" rx="5" ry="3"/><ellipse cx="${X + 15}" cy="242" rx="5" ry="3"/>
      <animate attributeName="opacity" values=".2;.85;.85;.2;.2" keyTimes="0;.15;.55;.7;1" dur="9s" repeatCount="indefinite"/></g></g>`;
  // ferne Hügel mit Tannen (Fuß genau auf der Linie)
  const h1 = wave(292, 46, 1.2, 2, 6), h2 = wave(334, 34, 4.1, 3, 7), h3 = wave(374, 22, 2.2, 2, 9);
  const pine = (x, y, s, c, O2, snowless) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path d="M0 -96L22 -54H12L30 -24H16L36 4H-36L-16 -24H-30L-12 -54H-22Z" fill="${c}"${O2 ? ` stroke="${O2}" stroke-width="2.4" stroke-linejoin="round"` : ''}/><rect x="-4" y="4" width="8" height="10" fill="${c}"/></g>`;
  const farPines = [40, 96, 150, 470, 530, 600, 660, 720, 790, 860, 1150, 1210, 1262].map((x, i) => pine(x, h1(x) + 6, .62 + (i % 3) * .12, '#6e9a6a')).join('');
  const midPines = [20, 70, 300, 820, 1100, 1180, 1245].map((x, i) => pine(x, h2(x) + 8, .78 + (i % 2) * .16, '#4c7a48')).join('');
  // Mittelebene: Laubbäume mit Stamm bis zum Boden, Krone wiegt sich leicht (gedämpft hinter Leisten)
  const tree = (x, gy, s, i) => {
    const top = gy - 120 * s, cr = [[0, -26, 40], [-34, -4, 28], [34, -6, 30], [-16, -50, 28], [20, -48, 26], [0, 4, 30]].map(([a, b, r]) => [f1(x + a * s), f1(top + b * s), f1(r * s)]);
    return `<g><path d="M${f1(x - 9 * s)} ${gy}C${f1(x - 7 * s)} ${f1(gy - 50 * s)} ${f1(x - 6 * s)} ${f1(top + 20 * s)} ${f1(x - 3 * s)} ${f1(top)}H${f1(x + 3 * s)}C${f1(x + 6 * s)} ${f1(top + 20 * s)} ${f1(x + 7 * s)} ${f1(gy - 50 * s)} ${f1(x + 9 * s)} ${gy}Z" fill="#4a3420" stroke="${O}" stroke-width="2.4"/>
      <path d="M${f1(x - 3 * s)} ${f1(gy - 30 * s)}V${f1(top + 30 * s)}" stroke="#6a4a2a" stroke-width="${f1(2 * s)}" opacity=".7"/>
      <path d="M${f1(x - 9 * s)} ${gy}q-10 2 -16 0M${f1(x + 9 * s)} ${gy}q10 2 16 0" stroke="#4a3420" stroke-width="4" stroke-linecap="round"/>
      <g>${sway(x, gy, .7, 7 + i % 3, i)}${blob(cr, '#3f7a38', '#2f6230', '#7ab058', O, 2.6, .28)}</g></g>`;
  };
  const midTrees = [[150, 378, 1.02], [1010, 378, 1.1], [1200, 382, .9], [380, 382, .8]].map(([x, y, s], i) => tree(x, y, s, i)).join('');
  // Pilze, Farne, Fels, Baumstamm auf der Mittelebene
  const shroom = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0V-12H4V0Z" fill="#f2e6c8" stroke="${O}" stroke-width="1.6"/><path d="M-13 -11A13 10 0 0 1 13 -11Z" fill="${c}" stroke="${O}" stroke-width="1.8"/><circle cx="-5" cy="-15" r="2" fill="#fff4e0"/><circle cx="4" cy="-17" r="1.6" fill="#fff4e0"/></g>`;
  const fern = (x, y, s, c, b) => `<g transform="translate(${x} ${y}) scale(${s})"><g>${sway(0, 0, 3, 5, b)}${[-50, -25, 0, 25, 50].map(a => `<path d="M0 0Q${f1(Math.sin(a / 57) * 16)} -20 ${f1(Math.sin(a / 57) * 34)} ${f1(-30 + Math.abs(a) * .2)}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g></g>`;
  const rock = (x, y, w, h, c, hi) => `<path d="M${x - w / 2} ${y}L${x - w * .4} ${y - h * .7}L${x - w * .1} ${y - h}L${x + w * .3} ${y - h * .85}L${x + w / 2} ${y}Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x - w * .36} ${y - h * .66}L${x - w * .1} ${y - h * .92}L${x + w * .2} ${y - h * .8}" stroke="${hi}" stroke-width="2" fill="none" opacity=".6"/><path d="M${x - w * .3} ${y - h * .5}q${w * .3} -${h * .25} ${w * .6} -${h * .1}" stroke="#7ab058" stroke-width="4" fill="none" opacity=".7"/>`;
  const log = `<g><path d="M560 384L566 362H700L706 384Z" fill="#5a3e24" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="704" cy="373" rx="8" ry="11" fill="#c8a070" stroke="${O}" stroke-width="2"/><ellipse cx="704" cy="373" rx="4" ry="6" fill="none" stroke="#8a6440" stroke-width="1.4"/><path d="M574 366H690" stroke="#7a5a34" stroke-width="2" opacity=".7"/><path d="M590 364q20 -10 46 -2" stroke="#6aa048" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  const deco = log + rock(880, 387, 50, 18, '#5e6e5e', '#c8d8b8')
    + shroom(612, 362, 1, '#d8402a') + shroom(630, 364, .7, '#e85a3a') + shroom(372, 384, .8, '#d8402a') + shroom(1080, 384, 1, '#e8a03a') + shroom(1096, 385, .65, '#e8a03a')
    + fern(250, 386, 1, '#3a7030', 0) + fern(530, 386, .8, '#4a8238', 1) + fern(930, 386, 1.1, '#3a7030', 2) + fern(1140, 388, .9, '#4a8238', 3);
  // Lichtstrahlen aus der Sonne (nur opacity)
  const rays = [0, 1, 2, 3, 4].map(i => `<path d="M${960 + i * 34} 0L${640 + i * 120} 430L${700 + i * 120} 430L${985 + i * 34} 0Z" opacity=".12"><animate attributeName="opacity" values=".04;.16;.04" dur="${7 + i * 1.3}s" begin="-${i * 2}s" repeatCount="indefinite"/></path>`).join('');
  // Vordergrund: Büsche und Wurzeln nur an den Rändern, Grasbüschel an der Kante
  const bushL = blob([[-10, 372, 46], [40, 392, 34], [-20, 330, 30], [26, 350, 26]], '#24481f', '#1a3a18', '#4a7a32', '#0c1608', 3, .25);
  const bushR = blob([[1290, 366, 48], [1236, 394, 32], [1290, 318, 32], [1252, 346, 26]], '#24481f', '#1a3a18', '#4a7a32', '#0c1608', 3, .25);
  const tufts = Array.from({length:22}, (_, i) => { const x = 20 + i * 59 + (i * 23) % 30, y = 430, c = i % 2 ? '#3e7a2c' : '#4f8a34';
    return `<g>${sway(x, y, 4, 3.5 + (i % 4) * .6, i * .5)}<path d="M${x - 9} ${y}Q${x - 8} ${y - 12} ${x - 13} ${y - 20}Q${x - 3} ${y - 12} ${x - 2} ${y}M${x - 3} ${y}Q${x} ${y - 16} ${x + 2} ${y - 26}Q${x + 4} ${y - 14} ${x + 4} ${y}M${x + 3} ${y}Q${x + 8} ${y - 10} ${x + 14} ${y - 16}Q${x + 10} ${y - 6} ${x + 10} ${y}Z" fill="${c}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/></g>`; }).join('');
  // Partikel: Glühwürmchen, fallende Blätter, Pollen im Licht, zwei Schmetterlinge
  const flies = `<g fill="#eaff8a">${Array.from({length:14}, (_, i) => { const x = (i * 173 + 60) % 1280, y = 300 + (i * 37) % 110;
    return `<circle cx="${x}" cy="${y}" r="2.2" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="${2.4 + (i % 3)}s" begin="-${i * .5}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;${(i % 2 ? 14 : -12)} -10;0 0" dur="${5 + i % 4}s" repeatCount="indefinite"/></circle>`; }).join('')}</g>`;
  const leaves = `<g>${Array.from({length:10}, (_, i) => { const x = (i * 131 + 40) % 1280, d = 11 + (i % 4) * 2;
    return `<path d="M0 0q6-6 12 0q-6 6-12 0Z" fill="${['#9ac04a', '#d8a83a', '#7aa83a'][i % 3]}" stroke="${O}" stroke-width=".8" opacity=".9"><animateMotion path="M${x} -20C${x - 70} 100 ${x + 60} 230 ${x - 30} 440" dur="${d}s" begin="-${(i * 1.7) % d}s" repeatCount="indefinite" rotate="auto"/></path>`; }).join('')}</g>`;
  const pollen = `<g fill="#fff8d0">${Array.from({length:12}, (_, i) => { const x = 700 + (i * 53) % 420, y = 120 + (i * 41) % 260;
    return `<circle cx="${x}" cy="${y}" r="${1 + i % 2 * .6}" opacity=".0"><animate attributeName="opacity" values="0;.8;0" dur="${5 + i % 3}s" begin="-${i * .8}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;-18 22" dur="${5 + i % 3}s" begin="-${i * .8}s" repeatCount="indefinite"/></circle>`; }).join('')}</g>`;
  const fly = (path, dur, b, c) => `<g><animateMotion path="${path}" dur="${dur}s" begin="-${b}s" repeatCount="indefinite"/><g><path d="M0 0L-8 -7L-9 2Z M0 0L8 -7L9 2Z" fill="${c}" stroke="${O}" stroke-width="1"><animateTransform attributeName="transform" type="scale" values="1 1;.25 1;1 1" dur=".32s" repeatCount="indefinite"/></path><path d="M0 -3V3" stroke="${O}" stroke-width="2" stroke-linecap="round"/></g></g>`;
  const birds = `<g>${evT('translate', 24, [[0, '-90 40'], [2, '-90 40'], [12, '1390 0'], [24, '1390 0']])}${[[0, 0], [-18, -8], [-18, 9], [-34, -15], [-34, 17], [-50, -4]].map(([x, y], i) => `<path d="M${x - 7} ${70 + y}q4 -5 7 0q3 -5 7 0" stroke="#24381c" stroke-width="2" fill="none" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="${.5 + i * .04}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
  const dP = Array.from({length:10}, (_, i) => { const x = 624 - i * 10; return `${i ? 'L' : 'M'}${x} ${f1(h2(x) + 2)}`; }).join('');
  const deer = `<g opacity="0">${ev('opacity', 30, [[0, 0], [14, 0], [15, 1], [24.5, 1], [25.5, 0], [30, 0]])}<g>${evM(dP, 30, [[0, 0], [14, 0], [18.5, .55], [21.5, .55], [25.5, 1], [30, 1]])}
    <g fill="#5a3e26" stroke="${O}" stroke-width="1.3" stroke-linejoin="round">
      <path d="M-4 -6l-2 6M8 -6l2 6"><animateTransform attributeName="transform" type="rotate" values="-8 2 -8;8 2 -8;-8 2 -8" dur=".8s" repeatCount="indefinite"/></path>
      <path d="M-2 -6l1 6M10 -6l-1 6" stroke-width="2.4"/>
      <ellipse cx="3" cy="-10" rx="10" ry="5"/>
      <g>${evT('rotate', 30, [[0, '0 -5 -12'], [18.6, '0 -5 -12'], [19.2, '-38 -5 -12'], [21, '-38 -5 -12'], [21.5, '0 -5 -12'], [30, '0 -5 -12']])}<path d="M-5 -12L-10 -20L-15 -19L-12 -23L-8 -23Z"/><path d="M-9 -23l-2 -5l-2 1M-8 -23l1 -5l2 -1" fill="none" stroke="#3a2614" stroke-width="1.2"/></g>
      <circle cx="13" cy="-12" r="1.6" fill="#f0e6d0" stroke="none"/></g></g></g>`;
  const butterflies = fly('M-30 250C200 180 380 300 640 220S1000 160 1320 240', 26, 4, '#ffd84a') + fly('M1320 300C1100 250 900 330 700 270S300 200 -30 280', 31, 12, '#f08ac0');
  return `
    <defs><linearGradient id="f2Sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a6e58"/><stop offset=".45" stop-color="#7fb070"/><stop offset=".8" stop-color="#d8e49a"/><stop offset="1" stop-color="#e8eca8"/></linearGradient>
      <radialGradient id="f2Sun" cx="80%" cy="4%" r="62%"><stop offset="0" stop-color="#fff6c0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffe88a" stop-opacity=".3"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></radialGradient>
      <linearGradient id="f2Haze" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8f0c0" stop-opacity="0"/><stop offset="1" stop-color="#e0ecb8" stop-opacity=".45"/></linearGradient>
      <linearGradient id="f2Shade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#14280e" stop-opacity="0"/><stop offset="1" stop-color="#102008" stop-opacity=".5"/></linearGradient>
      <linearGradient id="f2Ray" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#f2Sky)"/><rect width="1280" height="470" fill="url(#f2Sun)"/>
    <circle cx="1030" cy="34" r="40" fill="#fffbe0" opacity=".9"/><circle cx="1030" cy="34" r="58" fill="#fff6c0" opacity=".25"/>
    ${clouds(70, '#f6f8e0', .55, 260, .9, 2)}
    <path d="${hillD(h1)}" fill="#7aa874"/>${farPines}
    <rect y="150" width="1280" height="200" fill="url(#f2Haze)"/>
    ${elder}
    ${clouds(210, '#f0f4d8', .22, 180, 1.1, 5)}
    <path d="${hillD(h2)}" fill="#5c8a52"/>${midPines}${deer}
    <g fill="url(#f2Ray)">${rays}</g>
    ${midTrees}
    <path d="${hillD(h3)}" fill="#3e6a30"/><path d="${hillD(h3).replace(/L1280 470Z$/, '').replace(/^M0 470/, 'M0 ' + f1(h3(0)))}" fill="none" stroke="#7ab858" stroke-width="2" opacity=".55"/>
    ${deco}
    <rect y="330" width="1280" height="140" fill="url(#f2Shade)"/>
    ${bushL}${bushR}${tufts}
    ${birds}${pollen}${flies}${butterflies}${leaves}`;
};
/* Waldboden: Moos/Gras oben, Erde darunter, Trittsteine, Kleeblätter, Laub (statisch) */
const FOREST_FLOOR = (() => {
  const r = rnd(7); let s = `<defs><linearGradient id='g' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='#4a7a2e'/><stop offset='.25' stop-color='#3a6224'/><stop offset='.6' stop-color='#2a4a1a'/><stop offset='1' stop-color='#182c10'/></linearGradient></defs><rect width='1280' height='300' fill='url(#g)'/>`;
  for(let i = 0; i < 60; i++){ const x = r() * 1280, y = 10 + r() * 200, w = 40 + r() * 90; s += `<ellipse cx='${f1(x)}' cy='${f1(y)}' rx='${f1(w)}' ry='${f1(w * .22)}' fill='${r() < .5 ? '#548a34' : '#2a4818'}' opacity='${f1(.18 + r() * .2)}'/>`; }
  for(const [x, y, w] of []) s += `<ellipse cx='${x}' cy='${y + 4}' rx='${w * .5}' ry='${w * .16}' fill='#0e1a08' opacity='.5'/><ellipse cx='${x}' cy='${y}' rx='${w * .5}' ry='${w * .16}' fill='#7a8a74' stroke='#13200e' stroke-width='2'/><ellipse cx='${x - w * .1}' cy='${y - w * .04}' rx='${w * .26}' ry='${w * .06}' fill='#a8b8a0' opacity='.6'/><path d='M${x - w * .45} ${y + 2}q${w * .2} -${w * .1} ${w * .4} -${w * .04}' stroke='#6aa048' stroke-width='3' fill='none' opacity='.6'/>`;
  for(let i = 0; i < 70; i++){ const x = r() * 1280, y = 6 + r() * 250, c = ['#5a9a38', '#6aaa40', '#4a8a30'][i % 3]; s += `<path d='M${f1(x)} ${f1(y)}l-4 -7l4 2l4 -7l0 8l5 -2Z' fill='${c}' opacity='.75'/>`; }
  for(let i = 0; i < 24; i++){ const x = r() * 1280, y = 20 + r() * 230, c = ['#c8902a', '#b0702a', '#a8a03a'][i % 3]; s += `<path d='M${f1(x)} ${f1(y)}q5 -5 10 0q-5 5 -10 0Z' fill='${c}' opacity='.7' transform='rotate(${Math.round(r() * 180)} ${f1(x + 5)} ${f1(y)})'/>`; }
  for(let i = 0; i < 16; i++){ const x = r() * 1280, y = 30 + r() * 200; s += `<g opacity='.85'><circle cx='${f1(x)}' cy='${f1(y)}' r='2' fill='${i % 2 ? '#fff4c0' : '#f0a0c8'}'/><circle cx='${f1(x)}' cy='${f1(y)}' r='.8' fill='#e8b030'/></g>`; }
  return floorUrl(s);
})();
const FOREST_CSS = `
#floor.bf-forest{background:${FOREST_FLOOR} center top/1280px 300px repeat-x,#182c10!important}
#floor.bf-forest::before{background:linear-gradient(90deg,transparent,#7ab858 25%,#a8d870 50%,#7ab858 75%,transparent)!important;box-shadow:0 0 10px rgba(150,210,100,.35)!important;opacity:.5!important;height:3px!important}
#floor.bf-forest::after{background:radial-gradient(ellipse 60% 45% at 70% 0%,rgba(255,240,170,.14),transparent 70%)!important}`;

/* =============================== NACHT – The Eternal Night =============================== */
const NIGHT = () => {
  const O = '#0a0612';
  // Mond (Wahrzeichen rechts oben) mit Halo, Krater, Wolken ziehen davor
  const M = {x:850, y:96, r:52};
  const moon = `<circle cx="${M.x}" cy="${M.y}" r="${M.r * 3}" fill="url(#n2Glow)"/><circle cx="${M.x}" cy="${M.y}" r="${M.r + 14}" fill="none" stroke="#d8d0ff" stroke-width="1.2" opacity=".18"/>
    <circle cx="${M.x}" cy="${M.y}" r="${M.r}" fill="url(#n2Moon)" stroke="#2a2040" stroke-width="2.5"/>
    <g fill="#bcb2a0" opacity=".55"><circle cx="${M.x - 18}" cy="${M.y - 14}" r="10"/><circle cx="${M.x + 20}" cy="${M.y + 16}" r="7"/><circle cx="${M.x - 6}" cy="${M.y + 26}" r="5"/><circle cx="${M.x + 24}" cy="${M.y - 20}" r="4"/><circle cx="${M.x - 30}" cy="${M.y + 10}" r="3.5"/></g>
    <path d="M${M.x - M.r * .72} ${M.y - M.r * .3}A${M.r * .78} ${M.r * .78} 0 0 1 ${M.x - M.r * .2} ${M.y - M.r * .75}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2.5" stroke-linecap="round"/>`;
  // Kathedrale auf dem Hügel (Mitte, zwischen Helden und Gegnern): Silhouette, Rosette glimmt violett
  const C = 560, cc = '#1c1530', cl = '#3a2c5a';
  const spire = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${300 - y}" fill="${cc}"/><path d="M${x - w / 2 - 4} ${y}L${x} ${y - h}L${x + w / 2 + 4} ${y}Z" fill="${cc}"/><path d="M${x} ${y - h}V${y - h - 14}M${x - 5} ${y - h - 9}H${x + 5}" stroke="${cc}" stroke-width="2.5"/><path d="M${x + w / 2} ${y}V300" stroke="${cl}" stroke-width="1.5" opacity=".7"/>`;
  const win = (x, y, w, h, b) => `<path d="M${x - w / 2} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2}V${y + h}Z" fill="#b07aff" opacity=".6"><animate attributeName="opacity" values=".35;.7;.45;.65;.35" dur="${5 + b}s" begin="-${b}s" repeatCount="indefinite"/></path>`;
  const cath = `<g>
    <path d="M${C - 210} 300L${C - 150} 268L${C - 60} 262L${C + 60} 262L${C + 150} 268L${C + 210} 300Z" fill="${cc}"/>
    <path d="M${C - 120} 300V196L${C} 150L${C + 120} 196V300Z" fill="${cc}"/>
    ${spire(C - 92, 170, 34, 76)}${spire(C + 92, 170, 34, 76)}${spire(C, 124, 44, 62)}${spire(C - 160, 220, 22, 44)}${spire(C + 160, 222, 22, 40)}
    <path d="M${C - 120} 196L${C} 150L${C + 120} 196" fill="none" stroke="${cl}" stroke-width="2" opacity=".8"/>
    <circle cx="${C}" cy="206" r="19" fill="#120c22" stroke="${cl}" stroke-width="2"/>
    <circle cx="${C}" cy="206" r="40" fill="url(#n2Wisp)" opacity="0">${ev('opacity', 23, [[0, 0], [12, 0], [12.3, .7], [12.6, .2], [12.9, .8], [13.8, 0], [23, 0]])}</circle><circle cx="${C}" cy="206" r="15" fill="#c088ff" opacity=".6"><animate attributeName="opacity" values=".4;.75;.5;.7;.4" dur="6s" repeatCount="indefinite"/></circle>
    <path d="M${C} 191V221M${C - 15} 206H${C + 15}M${C - 10} 196L${C + 10} 216M${C + 10} 196L${C - 10} 216" stroke="#120c22" stroke-width="2"/>
    ${win(C - 92, 196, 10, 22, 1)}${win(C + 92, 196, 10, 22, 2.4)}${win(C, 140, 12, 26, 3.1)}${win(C - 50, 236, 9, 18, 1.7)}${win(C + 50, 236, 9, 18, .6)}
    <g stroke="${cc}" stroke-width="3">${[-140, -110, 110, 140].map(d => `<path d="M${C + d} 300L${C + d * .86} 250"/>`).join('')}</g></g>`;
  // Hügel
  const h1 = wave(300, 40, 2.6, 2, 6), h2 = wave(352, 26, 5.2, 3, 8), h3 = wave(392, 14, 1.1, 2, 9);
  // tote Bäume (Wurzeln auf der Linie): Ast-Pfade mit Kontur
  const dead = (x, y, s, c, flip = 1) => { const t = (a, b) => `${f1(x + a * s * flip)} ${f1(y + b * s)}`;
    const d = `M${t(-8, 0)}C${t(-6, -40)} ${t(-10, -80)} ${t(-4, -120)}L${t(-30, -170)}M${t(-6, -100)}L${t(-46, -128)}L${t(-60, -126)}M${t(-38, -122)}L${t(-44, -150)}M${t(-4, -120)}C${t(6, -150)} ${t(2, -170)} ${t(10, -196)}M${t(2, -150)}L${t(34, -172)}L${t(52, -170)}M${t(4, -70)}L${t(36, -96)}L${t(40, -120)}M${t(30, -90)}L${t(56, -94)}`;
    return `<path d="${d}" stroke="${O}" stroke-width="${f1(11 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${f1(7 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${t(-14, 2)}Q${t(-6, -16)} ${t(-6, -40)}L${t(6, -40)}Q${t(6, -14)} ${t(16, 2)}Z" fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`; };
  const farDead = [60, 170, 300, 800, 880, 1160, 1250].map((x, i) => { const s = .32 + (i % 3) * .06, y = h1(x) + 4, k = i % 2 ? -1 : 1;
    return `<path d="M${x} ${f1(y)}V${f1(y - 120 * s)}M${x} ${f1(y - 60 * s)}L${f1(x + 30 * s * k)} ${f1(y - 100 * s)}M${x} ${f1(y - 90 * s)}L${f1(x - 26 * s * k)} ${f1(y - 130 * s)}" stroke="#241c3c" stroke-width="3" stroke-linecap="round"/>`; }).join('');
  const crosses = [140, 230, 700, 760, 960, 1080, 1200].map((x, i) => { const y = h2(x) + 4, s = .7 + (i % 3) * .15;
    return `<path d="M${x} ${f1(y)}V${f1(y - 26 * s)}M${f1(x - 8 * s)} ${f1(y - 18 * s)}H${f1(x + 8 * s)}" stroke="#2c2248" stroke-width="${f1(4 * s)}" stroke-linecap="round"/>`; }).join('');
  // Grabsteine der Mittelebene (Mondlicht rechts oben = Glanzkante rechts)
  const stone = (x, y, w, h, kind, c = '#4a4466') => {
    const hl = `stroke="#a8a0d0" stroke-opacity=".3" stroke-width="2" fill="none"`;
    if(kind === 'cross') return `<path d="M${x - 4} ${y}V${y - h + 14}H${x - 14}V${y - h + 4}H${x - 4}V${y - h - 6}H${x + 4}V${y - h + 4}H${x + 14}V${y - h + 14}H${x + 4}V${y}Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x + 4} ${y - h - 4}V${y - h + 4}H${x + 12}" ${hl}/>`;
    if(kind === 'obel') return `<path d="M${x - w / 2} ${y}L${x - w * .32} ${y - h}L${x} ${y - h - 12}L${x + w * .32} ${y - h}L${x + w / 2} ${y}Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x + w * .32} ${y - h + 2}L${x + w * .46} ${y - 4}" ${hl}/>`;
    return `<path d="M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z" fill="${c}" stroke="${O}" stroke-width="2.2"/><path d="M${x + w * .1} ${y - h + 3}A${w / 2 - 3} ${w / 2 - 3} 0 0 1 ${x + w / 2 - 3} ${y - h + w / 2}V${y - 4}" ${hl}/>
      <path d="M${x - w * .22} ${y - h * .55}H${x + w * .22}M${x - w * .16} ${y - h * .42}H${x + w * .16}" stroke="#2a2440" stroke-width="2" stroke-linecap="round"/>`;
  };
  const stones = [[230, 392, 24, 34, 'round'], [282, 394, 18, 26, 'cross'], [470, 392, 20, 30, 'round'], [690, 394, 22, 38, 'obel'], [742, 394, 20, 26, 'round'], [900, 392, 24, 32, 'cross'], [960, 394, 22, 28, 'round'], [1110, 392, 20, 36, 'obel']]
    .map(([x, y, w, h, k], i) => `<g transform="rotate(${[-4, 3, -2, 5, -3, 2, -5, 3][i]} ${x} ${y})">${stone(x, y, w, h, k)}</g>`).join('');
  // Eisenzaun-Abschnitte (Pfosten mit Speerspitzen, einer schief)
  const fence = (x0, x1, y, lean = 0) => { let p = ''; for(let x = x0; x <= x1; x += 14) p += `M${x} ${y}L${x + lean} ${y - 40}M${x + lean - 3} ${y - 40}L${x + lean} ${y - 47}L${x + lean + 3} ${y - 40}`;
    const d = `${p}M${x0} ${y - 8}H${x1}M${x0 + lean * .8} ${y - 32}H${x1 + lean * .8}`; return `<path d="${d}" stroke="${O}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#3a3256" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`; };
  const fences = fence(330, 430, 396) + fence(560, 640, 396, 3) + fence(1150, 1250, 396, -2);
  // Gruft rechts (Tür glimmt), mit Treppe
  const crypt = `<g><path d="M790 396V340L836 314L882 340V396Z" fill="#3a3456" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M780 342L836 308L892 342" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M780 342L836 308L892 342" fill="none" stroke="#4e4672" stroke-width="4" stroke-linecap="round"/>
    <path d="M820 396V362A16 16 0 0 1 852 362V396Z" fill="#9a62ff" opacity=".55"><animate attributeName="opacity" values=".35;.65;.4;.6;.35" dur="4.4s" repeatCount="indefinite"/></path><path d="M820 396V362A16 16 0 0 1 852 362V396Z" fill="none" stroke="${O}" stroke-width="2"/>
    <rect x="796" y="346" width="10" height="46" fill="#2e2848" stroke="${O}" stroke-width="1.6"/><rect x="866" y="346" width="10" height="46" fill="#2e2848" stroke="${O}" stroke-width="1.6"/>
    <path d="M836 296V308M830 300H842" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M836 296V308M830 300H842" stroke="#4e4672" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M878 344V392" stroke="#a8a0d0" stroke-opacity=".28" stroke-width="2"/></g>`;
  // großer toter Baum links mit schwingender Laterne, Krähe rechts auf dem Ast
  const lantern = `<g>${sway(112, 182, 6, 4.2)}<path d="M112 182V208" stroke="${O}" stroke-width="2"/><g transform="translate(4 -32)"><path d="M100 240H116L114 262H102Z" fill="#2a2238" stroke="${O}" stroke-width="2"/><rect x="103.5" y="243" width="9" height="15" fill="#ffc070"><animate attributeName="opacity" values=".8;1;.7;.95;.8" dur="2.2s" repeatCount="indefinite"/></rect><path d="M98 240H118L108 232Z" fill="#2a2238" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="108" cy="251" r="30" fill="url(#n2Lamp)"/></g></g>`;
  const crow = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k} 1)"><path d="M-10 0Q-6 -10 2 -9L8 -13L9 -9Q12 -6 6 -3L-2 2L-14 4Z" fill="#14101e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="6" cy="-10" r="1.1" fill="#ffd060"><animate attributeName="opacity" values="1;1;0;1" keyTimes="0;.9;.93;1" dur="5s" repeatCount="indefinite"/></circle></g>`;
  // Fledermäuse ziehen über den Himmel (Flügelschlag = scale)
  const bat = (path, dur, b, s) => `<g><animateMotion path="${path}" dur="${dur}s" begin="-${b}s" repeatCount="indefinite"/><g transform="scale(${s})"><path d="M0 0Q-6 -8 -16 -6Q-12 -2 -14 3Q-8 0 -4 4Q-2 1 0 2Q2 1 4 4Q8 0 14 3Q12 -2 16 -6Q6 -8 0 0Z" fill="#0e0a18" stroke="#2c2448" stroke-width="1"><animateTransform attributeName="transform" type="scale" values="1 1;1 -.5;1 1" dur=".36s" repeatCount="indefinite"/></path></g></g>`;
  const bats = bat('M1320 150C1100 90 900 170 700 110S300 60 -40 130', 22, 3, 1) + bat('M1320 190C1150 150 980 220 760 160S380 120 -40 170', 26, 11, .8) + bat('M-40 90C200 40 420 120 640 70S1000 40 1320 100', 30, 18, .7);
  // Nebelbänke am Boden (driften langsam), Irrlichter
  const star = `<g opacity="0">${ev('opacity', 17, [[0, 0], [3, 0], [3.2, 1], [3.9, 1], [4.2, 0], [17, 0]])}<g>${evT('translate', 17, [[0, '0 0'], [3, '0 0'], [4.2, '260 90'], [17, '260 90']])}<path d="M180 46L238 66" stroke="url(#n2Star)" stroke-width="2.2" stroke-linecap="round"/><circle cx="238" cy="66" r="2" fill="#fff"/></g></g>`;
  const owl = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-9 0Q-11 -14 -7 -19H7Q11 -14 9 0Z" fill="#4a3e5a" stroke="${O}" stroke-width="1.6"/><path d="M-5 -2Q0 -9 5 -2" fill="none" stroke="#6a5c80" stroke-width="1.4"/>
    <g>${evT('translate', 19, [[0, '0 0'], [8, '0 0'], [8.4, '-2.5 0'], [9.4, '-2.5 0'], [9.8, '0 0'], [19, '0 0']])}<path d="M-9 -17L-8 -26L-3 -20H3L8 -26L9 -17Q9 -10 0 -10Q-9 -10 -9 -17Z" fill="#54466a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="-3.6" cy="-17" r="3" fill="#ffd25a" stroke="${O}" stroke-width="1"/><circle cx="3.6" cy="-17" r="3" fill="#ffd25a" stroke="${O}" stroke-width="1"/><circle cx="-3.4" cy="-17" r="1.2" fill="${O}"/><circle cx="3.8" cy="-17" r="1.2" fill="${O}"/>
      <path d="M-1 -14L0 -12L1 -14Z" fill="#c89a40"/><g fill="#54466a" opacity="0">${ev('opacity', 6, [[0, 0], [5.6, 0], [5.65, 1], [5.85, 1], [5.9, 0], [6, 0]])}<circle cx="-3.6" cy="-17" r="3.3"/><circle cx="3.6" cy="-17" r="3.3"/></g></g>
    <path d="M-5 0v3M5 0v3" stroke="#c89a40" stroke-width="1.6"/></g>`;
  const fog = Array.from({length:7}, (_, i) => `<ellipse cx="${(i * 197) % 1280}" cy="${400 + (i * 13) % 26}" rx="${140 + (i % 3) * 50}" ry="${16 + i % 3 * 5}" fill="#9a8ad0" opacity=".1"><animateTransform attributeName="transform" type="translate" values="-80 0;80 0;-80 0" dur="${22 + i * 3}s" begin="-${i * 4}s" repeatCount="indefinite"/></ellipse>`).join('');
  const wisps = `<g>${Array.from({length:6}, (_, i) => { const x = [250, 470, 836, 960, 1110, 700][i], y = 380;
    return `<g opacity="0"><animate attributeName="opacity" values="0;.9;.7;0" dur="${7 + i}s" begin="-${i * 1.6}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;${i % 2 ? 12 : -12} -70;${i % 2 ? -6 : 8} -140" dur="${7 + i}s" begin="-${i * 1.6}s" repeatCount="indefinite"/><circle cx="${x}" cy="${y}" r="9" fill="url(#n2Wisp)"/><circle cx="${x}" cy="${y}" r="2.2" fill="#f0e0ff"/></g>`; }).join('')}</g>`;
  // Vordergrund: Grasbüschel, Wurzeln an den Rändern
  const tufts = Array.from({length:18}, (_, i) => { const x = 30 + i * 72 + (i * 29) % 34, y = 430;
    return `<g>${sway(x, y, 4, 4 + (i % 4) * .6, i * .5)}<path d="M${x - 8} ${y}L${x - 12} ${y - 16}L${x - 3} ${y - 5}L${x} ${y - 22}L${x + 3} ${y - 5}L${x + 11} ${y - 15}L${x + 8} ${y}Z" fill="#2a2440" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/></g>`; }).join('');
  return `
    <defs><linearGradient id="n2Sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0c0a1c"/><stop offset=".5" stop-color="#1e1838"/><stop offset=".85" stop-color="#3a2c5c"/><stop offset="1" stop-color="#4a3870"/></linearGradient>
      <radialGradient id="n2Glow"><stop offset="0" stop-color="#e8e0ff" stop-opacity=".3"/><stop offset=".4" stop-color="#b8a8f0" stop-opacity=".1"/><stop offset="1" stop-color="#b8a8f0" stop-opacity="0"/></radialGradient>
      <radialGradient id="n2Moon" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#fffbe8"/><stop offset=".7" stop-color="#ece4c8"/><stop offset="1" stop-color="#c8bea0"/></radialGradient>
      <radialGradient id="n2Lamp"><stop offset="0" stop-color="#ffc070" stop-opacity=".35"/><stop offset="1" stop-color="#ffc070" stop-opacity="0"/></radialGradient>
      <linearGradient id="n2Star" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
      <radialGradient id="n2Wisp"><stop offset="0" stop-color="#d8b0ff" stop-opacity=".9"/><stop offset="1" stop-color="#a060ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="n2Haze" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6a5aa0" stop-opacity="0"/><stop offset="1" stop-color="#6a5aa0" stop-opacity=".3"/></linearGradient>
      <linearGradient id="n2Shade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#05030a" stop-opacity="0"/><stop offset="1" stop-color="#05030a" stop-opacity=".45"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#n2Sky)"/>
    ${twinkle(46, '#fff', 240, 3)}
    ${clouds(70, '#2a2246', .9, 240, .9, 3, null, '#5a4a88')}
    ${moon}${star}
    ${bats}
    <path d="${hillD(h1)}" fill="#2a2244"/>${farDead}
    <rect y="170" width="1280" height="200" fill="url(#n2Haze)"/>
    ${clouds(180, '#3a2e5c', .35, 170, 1.1, 7)}
    ${cath}
    <path d="${hillD(h2)}" fill="#221a38"/>${crosses}
    ${dead(1215, h3(1215) + 4, 1.05, '#2e2644', -1)}
    <path d="${hillD(h3)}" fill="#1c1630"/><path d="${hillD(h3).replace(/L1280 470Z$/, '').replace(/^M0 470/, 'M0 ' + f1(h3(0)))}" fill="none" stroke="#5a4a8a" stroke-width="2" opacity=".5"/>
    ${stones}${fences}${crypt}
    ${dead(70, 396, 1.25, '#2e2644')}${lantern}${owl(138, 182)}${crow(1180, 233, -1)}
    <rect y="330" width="1280" height="140" fill="url(#n2Shade)"/>
    ${fog}${tufts}${wisps}
    <rect width="1280" height="470" fill="#d8ccff" opacity="0" style="mix-blend-mode:screen"><animate attributeName="opacity" values="0;0;.16;.02;.1;0;0" keyTimes="0;0.7;0.7008;0.7025;0.705;0.712;1" dur="95s" repeatCount="indefinite"/></rect>`;
};
/* Nachtboden: alte Friedhofs-Steinplatten in Perspektive (Reihen nach unten größer), Moos in den Fugen */
const NIGHT_FLOOR = (() => {
  const r = rnd(11); let s = `<rect width='1280' height='300' fill='#151022'/>`;
  let y = 0, row = 0;
  for(const h of [30, 38, 48, 60, 76, 100]){
    const w0 = 90 + row * 34; let x = -r() * w0;
    while(x < 1280){ const w = w0 * (.7 + r() * .7), c = ['#241e36', '#28213c', '#211b32', '#2a2340'][Math.floor(r() * 4)], j = () => f1((r() - .5) * 6);
      const g = 3 + row * .6;
      s += `<path d='M${f1(x + g)} ${f1(y + g + +j() / 2)}L${f1(x + w - g)} ${f1(y + g + +j() / 2)}L${f1(x + w - g + +j())} ${f1(y + h - g)}L${f1(x + g + +j())} ${f1(y + h - g)}Z' fill='${c}' stroke='#0d0918' stroke-width='2' stroke-linejoin='round'/>`;
      s += `<path d='M${f1(x + g + 4)} ${f1(y + g + 2)}H${f1(x + w - g - 6)}' stroke='#9a90c8' stroke-opacity='.07' stroke-width='1.5'/>`;
      if(r() < .25) s += `<path d='M${f1(x + w * .3)} ${f1(y + g)}l${f1(w * .08)} ${f1(h * .35)}l${f1(w * .1)} ${f1(h * .2)}' stroke='#0d0918' stroke-width='1.3' fill='none' opacity='.7'/>`;
      if(r() < .4) s += `<path d='M${f1(x + w - g)} ${f1(y + h - g)}q-7 -${f1(2 + row * .5)} -${f1(12 + row * 3)} 0' stroke='#34503a' stroke-width='${f1(2.5 + row * .4)}' fill='none' opacity='.5' stroke-linecap='round'/>`;
      x += w; }
    y += h; row++; }
  s += `<rect width='1280' height='300' fill='url(#v)'/><defs><linearGradient id='v' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='#6a5aa0' stop-opacity='.18'/><stop offset='.35' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#05030a' stop-opacity='.65'/></linearGradient></defs>`;
  return floorUrl(s);
})();
const NIGHT_CSS = `
#floor.bf-night{background:${NIGHT_FLOOR} center top/1280px 300px repeat-x,#0d0a16!important}
#floor.bf-night::before{background:linear-gradient(90deg,transparent,#5a3a8a 30%,#8a6ad0 50%,#5a3a8a 70%,transparent)!important;opacity:.4!important;height:3px!important;box-shadow:0 0 12px #7a4ad0!important}
#floor.bf-night::after{background:radial-gradient(ellipse 60% 40% at 78% 0%,rgba(200,190,255,.08),transparent 70%)!important}`;

/* =============================== BERGE – The Shattered Peaks =============================== */
const MOUNTAIN = () => {
  const O = '#161c2a';
  // Gipfel: Lichtseite links (Sonne links oben), Schattenseite rechts, gezackte Schneekappe auf beiden Seiten
  const peak = (x, ty, wl, wr, by, cl, cs, sl, ss, o, sw = 2, f = .3) => {
    const H = by - ty, rx = x + wr * .12, yl = ty + H * f, lx = x - wl * f, rr = x + wr * f, mx = x + wr * .12 * f;
    const zig = (x0, x1, y, n, a) => { let d = ''; for(let i = 1; i < n; i++){ const t = i / n; d += `L${f1(x0 + (x1 - x0) * t)} ${f1(y + (i % 2 ? a : -a * .3) + (i * 7 % 5))}`; } return d; };
    return `<path d="M${x - wl} ${by}L${x} ${ty}L${x + wr} ${by}Z" fill="${cs}"${o ? ` stroke="${o}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>
      <path d="M${x - wl} ${by}L${x} ${ty}L${rx} ${by}Z" fill="${cl}"/>
      <path d="M${f1(lx)} ${f1(yl)}L${x} ${ty}L${f1(mx)} ${f1(yl)}${zig(mx, lx, yl, 5, 9).replace(/^/, '')}Z" fill="${sl}"/>
      <path d="M${f1(mx)} ${f1(yl)}L${x} ${ty}L${f1(rr)} ${f1(yl)}${zig(rr, mx, yl, 4, 8)}Z" fill="${ss}"/>
      ${o ? `<path d="M${x - wl} ${by}L${x} ${ty}L${x + wr} ${by}" fill="none" stroke="${o}" stroke-width="${sw}" stroke-linejoin="round"/>` : ''}`;
  };
  const far = [[90, 120, 200, 170, 330], [330, 70, 210, 230, 330], [760, 96, 220, 200, 330], [1010, 60, 230, 220, 330], [1230, 130, 160, 200, 330]]
    .map(([x, t, l, r, b]) => peak(x, t, l, r, b, '#9ab0cc', '#7890b4', '#f6f9ff', '#cdd8ee', '#5a6e92', 1.5)).join('');
  const mid = [[40, 200, 150, 130, 360], [230, 170, 150, 160, 360], [880, 190, 150, 140, 360], [1130, 160, 160, 170, 360]]
    .map(([x, t, l, r, b]) => peak(x, t, l, r, b, '#6c7894', '#4c5674', '#eef3fb', '#b4c2dc', O, 2.4, .26)).join('');
  // Wahrzeichen: Tor der Steinriesen (Mitte) – Felswand mit Zwergentor, zwei Wächterstatuen, Runen glimmen
  const G = 575, st = '#8a94aa', sd = '#6c7690', sh = '#a8b2c6';
  const statue = (x, k) => `<g>
    <path d="M${x - 34} 344V250L${x - 26} 226H${x + 26}L${x + 34} 250V344Z" fill="${st}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${x + 8 * k} 228V344" stroke="${sd}" stroke-width="18" opacity=".55"/>
    <path d="M${x - 22} 226L${x - 18} 186H${x + 18}L${x + 22} 226Z" fill="${st}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M${x - 24} 190Q${x} 160 ${x + 24} 190Z" fill="${sd}" stroke="${O}" stroke-width="2.2"/><path d="M${x - 28} 190H${x + 28}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 28} 190H${x + 28}" stroke="${sd}" stroke-width="3" stroke-linecap="round"/>
    <path d="M${x - 16} 208Q${x} 256 ${x + 16} 208Z" fill="${sh}" stroke="${O}" stroke-width="2"/><path d="M${x - 6} 216V238M${x + 6} 216V236" stroke="${sd}" stroke-width="1.6"/>
    <g fill="#8ad8ff"><rect x="${x - 12}" y="198" width="8" height="3.5" rx="1.5"/><rect x="${x + 4}" y="198" width="8" height="3.5" rx="1.5"/><animate attributeName="opacity" values=".35;1;.35" dur="5s" begin="-${k > 0 ? 2.5 : 0}s" repeatCount="indefinite"/></g>
    <path d="M${x} 236V344" stroke="${O}" stroke-width="9"/><path d="M${x} 236V344" stroke="#6a6070" stroke-width="5"/>
    <path d="M${x - 20} 250H${x + 20}L${x + 14} 276H${x - 14}Z" fill="${sd}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M${x - 30} 262H${x + 30}" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M${x - 30} 262H${x + 30}" stroke="${st}" stroke-width="8" stroke-linecap="round"/>
    <path d="M${x - 36} 344H${x + 36}V356H${x - 36}Z" fill="${sd}" stroke="${O}" stroke-width="2"/><path d="M${x - 30} 250V236L${x - 22} 228" stroke="${sh}" stroke-width="2" fill="none" opacity=".45"/></g>`;
  const rune = (x, y, b) => `<path d="M${x} ${y - 6}V${y + 6}M${x - 4} ${y - 2}L${x + 4} ${y + 2}" stroke="#8ad8ff" stroke-width="2" stroke-linecap="round" opacity=".4"><animate attributeName="opacity" values=".25;.9;.25" dur="4s" begin="-${b}s" repeatCount="indefinite"/></path>`;
  const flame = (x, y, b) => `<g><path d="M${x - 9} ${y}H${x + 9}L${x + 6} ${y + 10}H${x - 6}Z" fill="#4a4250" stroke="${O}" stroke-width="2"/><rect x="${x - 2}" y="${y + 10}" width="4" height="${356 - y - 10}" fill="#3a3444" stroke="${O}" stroke-width="1.4"/>
    <g transform="translate(${x} ${y})"><path d="M-7 0Q-8 -12 0 -22Q8 -12 7 0Z" fill="#ff9a3a" stroke="#4a1a08" stroke-width="1.4"><animateTransform attributeName="transform" type="scale" values="1 1;.9 1.15;1.05 .92;1 1" dur="${.9 + b * .2}s" repeatCount="indefinite"/></path><path d="M-3 0Q-3 -7 0 -12Q3 -7 3 0Z" fill="#ffe08a"/></g>
    <circle cx="${x}" cy="${y - 8}" r="26" fill="url(#m2Fire)"><animate attributeName="opacity" values=".8;1;.7;.9;.8" dur="1.6s" repeatCount="indefinite"/></circle></g>`;
  const banner = (x, y, c, b) => `<g><path d="M${x - 16} ${y}H${x + 16}" stroke="${O}" stroke-width="4" stroke-linecap="round"/><g>${sway(x, y, 2.5, 5, b)}<path d="M${x - 13} ${y}H${x + 13}V${y + 46}L${x} ${y + 38}L${x - 13} ${y + 46}Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M${x - 6} ${y + 14}L${x} ${y + 8}L${x + 6} ${y + 14}L${x} ${y + 26}Z" fill="#e8c060" stroke="${O}" stroke-width="1.2"/></g></g>`;
  const ledge = x => `<path d="M${x - 24} 364V250H${x + 24}V364Z" fill="#646e88" stroke="${O}" stroke-width="2.2"/><path d="M${x - 24} 280H${x + 24}M${x - 24} 310H${x + 24}M${x - 24} 340H${x + 24}M${x} 250V280M${x - 10} 280V310M${x + 10} 310V340M${x} 340V364" stroke="#4a5268" stroke-width="1.6"/><path d="M${x - 20} 252V362" stroke="#8a94ac" stroke-width="2" opacity=".5"/><path d="M${x - 30} 238H${x + 30}L${x + 22} 252H${x - 22}Z" fill="#6a748c" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M${x - 28} 239H${x + 28}" stroke="#eef3fb" stroke-width="3" stroke-linecap="round"/>`;
  const gate = `<g>
    <path d="M452 364L460 252L478 204L516 172L575 158L634 172L672 204L690 252L698 364Z" fill="#6c7690" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M478 204L516 172L575 158M486 320L496 270M664 320L672 274" stroke="#8a94ac" stroke-width="2" fill="none" opacity=".7"/><path d="M634 172L672 204L690 252" stroke="#545a72" stroke-width="3" fill="none"/>
    <path d="M516 174Q575 146 634 174L624 182Q575 160 526 182Z" fill="#f0f4fb" stroke="${O}" stroke-width="1.6"/>
    ${banner(548, 186, '#46649e', 0)}${banner(602, 186, '#46649e', 2)}
    ${ledge(486)}${ledge(664)}
    <g transform="translate(486 238) scale(.74) translate(-488 -356)">${statue(488, -1)}</g><g transform="translate(664 238) scale(.74) translate(-662 -356)">${statue(662, 1)}</g>
    <g transform="translate(575 364) scale(.82) translate(-575 -362)">
    <path d="M538 352V262A37 37 0 0 1 612 262V352Z" fill="#2a2230" stroke="${O}" stroke-width="2.4"/>
    <path d="M546 352V264A29 29 0 0 1 604 264V352Z" fill="url(#m2Door)"><animate attributeName="opacity" values=".85;1;.9;.85" dur="3.2s" repeatCount="indefinite"/></path>
    <path d="M575 236V352M546 300H604" stroke="#3a2a20" stroke-width="2.4" opacity=".8"/>
    <path d="M530 262A45 45 0 0 1 620 262" fill="none" stroke="#8a92a8" stroke-width="6"/><path d="M530 262A45 45 0 0 1 620 262" fill="none" stroke="${O}" stroke-width="1.6"/>
    <path d="M530 262A45 45 0 0 1 620 262" fill="none" stroke="#8ad8ff" stroke-width="4" opacity="0">${ev('opacity', 16, [[0, 0], [5, 0], [5.6, .75], [6.4, .2], [7, 0], [16, 0]])}</path>
    ${rune(548, 232, 0)}${rune(575, 222, 1)}${rune(602, 232, 2)}${rune(530, 270, 3)}${rune(620, 270, 1.5)}
    <path d="M520 352H630L640 360H510Z" fill="#7a8296" stroke="${O}" stroke-width="1.8"/>
    ${flame(524, 318, 0)}${flame(626, 318, 1)}</g></g>`;
  // Hügel, Tannen mit Schnee (Fuß auf der Linie)
  const h3 = wave(392, 18, 3.4, 2, 7);
  const spruce = (x, y, s, c, snow) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><rect x="-4" y="-6" width="8" height="12" fill="#3a2a20" stroke="${O}" stroke-width="1.6"/>
    <path d="M0 -100L18 -66H10L26 -40H14L32 -10H-32L-14 -40H-26L-10 -66H-18Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M0 -100L10 -82L4 -84L0 -78L-5 -84L-10 -82ZM-18 -66H18L14 -60L6 -63L0 -58L-7 -63L-14 -60ZM-26 -40H26L21 -34L10 -37L2 -32L-8 -37L-20 -34ZM-32 -10H32L26 -5L12 -8L0 -3L-12 -8L-26 -5Z" fill="${snow}"/></g>`;
  const pines = [[300, 1], [350, .8], [770, .9], [820, 1.1], [1050, .85], [150, .9]].map(([x, s]) => spruce(x, h3(x) + 6, s, '#2e5248', '#eef4fb')).join('');
  // Vordergrund: Felsen mit Schneekappe nur an den Rändern
  const crag = (pts, c, cs) => { const d = 'M' + pts.map(p => p.join(' ')).join('L') + 'Z'; return `<path d="${d}" fill="${c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`; };
  const nearL = crag([[0, 440], [0, 300], [30, 282], [62, 300], [84, 340], [96, 380], [110, 440]], '#3a4256') + `<path d="M0 300L30 282L62 300L56 306L40 298L28 304L12 300L0 306Z" fill="#eef3fb" stroke="${O}" stroke-width="1.6"/><path d="M62 300L84 340L96 380" stroke="#5a6478" stroke-width="3" fill="none"/>`;
  const nearR = crag([[1280, 440], [1280, 280], [1250, 266], [1214, 292], [1196, 340], [1180, 440]], '#3a4256') + `<path d="M1280 280L1250 266L1214 292L1222 296L1236 288L1252 294L1268 288L1280 294Z" fill="#eef3fb" stroke="${O}" stroke-width="1.6"/>`;
  // Partikel: Schneefall (3 Größen), Windböen, Dunst zieht durch die Gipfel, Rauch über den Feuerschalen
  const aval = `<g>${Array.from({length:7}, (_, i) => { const d = i * .35;
    return `<circle cx="0" cy="0" r="${5 + i % 3 * 2}" fill="#f6f9ff" opacity="0">${ev('opacity', 26, [[0, 0], [3 + d, 0], [3.6 + d, .85], [8 + d, .5], [10 + d, 0], [26, 0]])}${evM(`M${316 - i * 2} ${94 + i * 3}L${262 - i * 3} ${158 + i}`, 26, [[0, 0], [3 + d, 0], [8 + d, 1], [26, 1]])}${ev('r', 26, [[0, 4], [3 + d, 4], [9 + d, 14 + i * 2], [26, 14 + i * 2]])}</circle>`; }).join('')}</g>`;
  const eagle = `<g>${evM('M1360 60C1100 40 900 70 820 110A60 40 0 1 1 700 110A60 40 0 1 1 820 110A60 40 0 1 1 700 110C600 90 300 40 -80 70', 22, [[0, 0], [11, 0], [21, 1], [22, 1]], 'auto')}
    <g transform="scale(-1 1)"><path d="M0 0L-14 -5L-22 -2L-12 1L-6 2L4 2L8 0L4 -2Z M-2 0L-8 -12L-4 -1Z M-2 1L-8 12L-4 2Z" fill="#2a2e3a" stroke="#141820" stroke-width="1" stroke-linejoin="round"/></g></g>`;
  const snow = `<g fill="#fff">${Array.from({length:34}, (_, i) => { const x = (i * 97 + 30) % 1320, d = 8 + (i % 5) * 1.6, r = .9 + (i % 3) * .7;
    return `<circle cx="${x}" cy="-10" r="${f1(r)}" opacity="${(.55 + (i % 3) * .15).toFixed(2)}"><animateTransform attributeName="transform" type="translate" values="0 0;${-50 - (i % 4) * 20} 450" dur="${f1(d)}s" begin="-${f1((i * .61) % d)}s" repeatCount="indefinite"/></circle>`; }).join('')}</g>`;
  const gust = `<g stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none">${[0, 1, 2].map(i => `<path d="M0 ${150 + i * 70}q60 -10 120 0t110 -4" opacity="0"><animateTransform attributeName="transform" type="translate" values="1300 0;-260 ${10 + i * 6}" dur="${7 + i * 2}s" begin="${i * 3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.35;.35;0" dur="${7 + i * 2}s" begin="${i * 3}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
  const smoke = [524, 626].map((x, k) => Array.from({length:3}, (_, i) => { const d = 4.6 + i * .5, b = i * d / 3 + k;
    return `<circle cx="${x}" cy="296" r="4" fill="#c8ccd8" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${6 + k * 4} -60" dur="${d}s" begin="-${f1(b)}s" repeatCount="indefinite"/><animate attributeName="r" values="4;10;15" dur="${d}s" begin="-${f1(b)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.35;0" dur="${d}s" begin="-${f1(b)}s" repeatCount="indefinite"/></circle>`; }).join('')).join('');
  return `
    <defs><linearGradient id="m2Sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a4064"/><stop offset=".55" stop-color="#7090b8"/><stop offset="1" stop-color="#d0dcec"/></linearGradient>
      <radialGradient id="m2Sun" cx="18%" cy="18%" r="50%"><stop offset="0" stop-color="#fff8e8" stop-opacity=".55"/><stop offset="1" stop-color="#fff8e8" stop-opacity="0"/></radialGradient>
      <radialGradient id="m2Fire"><stop offset="0" stop-color="#ffb060" stop-opacity=".45"/><stop offset="1" stop-color="#ff9040" stop-opacity="0"/></radialGradient>
      <linearGradient id="m2Door" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4cc80"/><stop offset="1" stop-color="#c8783a"/></linearGradient>
      <linearGradient id="m2Mist" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eef3fb" stop-opacity="0"/><stop offset="1" stop-color="#e0e8f6" stop-opacity=".5"/></linearGradient>
      <linearGradient id="m2Shade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0e1420" stop-opacity="0"/><stop offset="1" stop-color="#0e1420" stop-opacity=".4"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#m2Sky)"/><rect width="1280" height="470" fill="url(#m2Sun)"/>
    <circle cx="230" cy="80" r="30" fill="#fffbf0" opacity=".9"/><circle cx="230" cy="80" r="48" fill="#fff8e8" opacity=".18"/>
    ${clouds(60, '#eef3fb', .55, 240, 1, 8)}
    ${far}${aval}
    <rect y="200" width="1280" height="150" fill="url(#m2Mist)"/>
    ${clouds(250, '#ffffff', .3, 150, 1.2, 4)}
    ${mid}
    ${gate}
    <path d="${hillD(h3)}" fill="#4a5468"/><path d="${hillD(h3).replace(/L1280 470Z$/, '').replace(/^M0 470/, 'M0 ' + f1(h3(0)))}" fill="none" stroke="#eef3fb" stroke-width="4" opacity=".75"/>
    ${pines}${smoke}
    <rect y="330" width="1280" height="140" fill="url(#m2Shade)"/>
    ${nearL}${nearR}
    ${eagle}${gust}${snow}`;
};
/* Bergboden: Felsplatten (Perspektive), Schneereste in den Fugen, oben Schneekante */
const MOUNTAIN_FLOOR = (() => {
  const r = rnd(5); let s = `<rect width='1280' height='300' fill='#262c3a'/>`;
  const ys = [0, 30, 66, 112, 170, 242, 330], NC = 24, xAt = (j, y) => 640 + (j - NC / 2) * 74 * (1 + y / 300 * .9);
  const V = ys.map((y, k) => Array.from({length:NC + 1}, (_, j) => [xAt(j, y) + (k && k < ys.length - 1 ? (r() - .5) * 46 * (1 + k * .25) : (r() - .5) * 30), y + (k && k < ys.length - 1 ? (r() - .5) * (8 + k * 3) : 0)]));
  for(let k = 0; k < ys.length - 1; k++){
    for(let j = 0; j < NC;){ const span = r() < .35 && j < NC - 1 ? 2 : 1;
      const pts = [...V[k].slice(j, j + span + 1), ...V[k + 1].slice(j, j + span + 1).reverse()];
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, g = 3.5 + k * .9;
      const ins = pts.map(([x, y]) => { const dx = cx - x, dy = cy - y, l = Math.hypot(dx, dy) || 1; return [f1(x + dx / l * g), f1(y + dy / l * g * .8)]; });
      const c = ['#4e5668', '#545c70', '#4a5264', '#58607a', '#505a6e'][Math.floor(r() * 5)];
      s += `<path d='M${ins.map(p => p.join(' ')).join('L')}Z' fill='${c}' stroke='#161c2a' stroke-width='2' stroke-linejoin='round'/>`;
      const top = ins.slice(0, span + 1); s += `<path d='M${top.map(p => p.join(' ')).join('L')}' stroke='#e8f0fb' stroke-opacity='.13' stroke-width='1.6' fill='none' transform='translate(0 2)'/>`;
      if(r() < .45){ const bl = ins.slice(span + 1); s += `<path d='M${bl[bl.length - 1].join(' ')}Q${f1(cx)} ${f1(cy + (ins[ins.length - 1][1] - cy) * .55)} ${bl[0].join(' ')}Z' fill='#e8eef8' opacity='.42'/>`; }
      if(r() < .25) s += `<path d='M${f1(cx - 8)} ${f1(cy - 6)}l7 5l-3 7l9 4' stroke='#161c2a' stroke-width='1.3' fill='none' opacity='.7'/>`;
      j += span; } }
  for(let i = 0; i < 26; i++){ const x = r() * 1280, y = 20 + r() * 260, w = 3 + r() * 5; s += `<ellipse cx='${f1(x)}' cy='${f1(y)}' rx='${f1(w)}' ry='${f1(w * .6)}' fill='#6a7288' stroke='#161c2a' stroke-width='1.2'/>`; }
  s += `<rect width='1280' height='300' fill='url(#v)'/><defs><linearGradient id='v' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='#e8f0fb' stop-opacity='.16'/><stop offset='.35' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#0a0e16' stop-opacity='.6'/></linearGradient></defs>`;
  return floorUrl(s);
})();
const MOUNTAIN_CSS = `
#floor.bf-mountain{background:${MOUNTAIN_FLOOR} center top/1280px 300px repeat-x,#1e2230!important}
#floor.bf-mountain::before{background:linear-gradient(90deg,transparent,#c8d4e8 25%,#f4f8ff 50%,#c8d4e8 75%,transparent)!important;opacity:.55!important;height:3px!important;box-shadow:0 0 10px rgba(220,232,255,.4)!important}
#floor.bf-mountain::after{background:radial-gradient(ellipse 50% 40% at 45% 0%,rgba(255,190,110,.08),transparent 70%)!important}`;

return {wave, hillD, blob, sway, twinkle, clouds, floorUrl, rnd, f1, FOREST, FOREST_CSS, NIGHT, NIGHT_CSS, MOUNTAIN, MOUNTAIN_CSS};
})();
BIOME_BG.forest = BB2.FOREST; BIOME_FLOOR.forest = 'bf-forest';
BIOME_BG.night = BB2.NIGHT; BIOME_FLOOR.night = 'bf-night';
BIOME_BG.mountain = BB2.MOUNTAIN; BIOME_FLOOR.mountain = 'bf-mountain';
{ const st = document.createElement('style'); st.id = 'bb2Css'; st.textContent = BB2.FOREST_CSS + BB2.NIGHT_CSS + BB2.MOUNTAIN_CSS; document.head.appendChild(st); }
