/* Entwurf 16.12., Runde 3 (Area/Splash/Front im alten Stil veredelt, Heal allies neu); Runde 2 (Grafiker): Gegner-Absichtssymbole, alle ANGRIFFE ROT (wie alter Satz), Unterscheidung nur ueber Silhouette + kleine Merkmale.
   Stil wie statusicons2.js: viewBox 40x40, dunkle Kontur, kraeftiges Rot mit Schattenhaelfte (Facette) und dezenter Glanzlinie.
   Angriffe: Schwert (Normal), Axt (Front), Kris-Dolch (Back), Klingenfaecher + Wellenring (Area), Einschlagstern + Spritzer (Splash),
   Pfeil durch zwei Ringe (Pierce), Doppel-Echo (Multi). Front/Back tragen zusaetzlich eine kleine Zielmarke (3 Rauten, helle = Ziel; rechts = vorderster Held).
   Nicht-Angriffe: bisherige Farben (Block blau, Heal gruen, Buff orange, Rally gold, Debuff lila, Drain blau, Cleanse tuerkis, Taunt orange, Charge cyan).
   Einbau: Datei als Modul in ev2/c30/ (z. B. intenticons2.js) nach bosses2.js einhaengen. IN2_PICK waehlt die Variante. */
const IN2 = (() => {
  const O = '#1c0405';
  const R = '#f0342c', RL = '#ff8070', RD = '#a3121a', RDD = '#5c0a0e', GRIP = '#3a0a0c';
  const P = (d, f, w = 2.2, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"${x}/>`;
  const F = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`;
  const K = (d, w = 2.2) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`;
  /* Flaeche mit Schatten-Facette: Grundfarbe, Schattenteil, Kontur oben drauf */
  const PS = (d, f, sd, sf, w = 2.2) => F(d, f) + F(sd, sf) + K(d, w);
  const L = (d, w, c, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const LL = (d, w, c) => L(d, w + 3, O) + L(d, w, c);
  const G = (d, w = 1.2, o = .6) => L(d, w, '#fff', ` opacity="${o}"`);
  const C = (x, y, r, f, w = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${O}" stroke-width="${w}"/>`;
  const T = (t, inner) => `<g transform="${t}">${inner}</g>`;
  const star = (cx, cy, r1, r2, n, rot = 0) => { let d = ''; for(let i = 0; i < n * 2; i++){ const a = Math.PI * i / n - Math.PI / 2 + rot, r = i % 2 ? r2 : r1;
    d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  const spark = (x, y, r) => `M${x} ${y - r}Q${x + r * .22} ${y - r * .22} ${x + r} ${y}Q${x + r * .22} ${y + r * .22} ${x} ${y + r}Q${x - r * .22} ${y + r * .22} ${x - r} ${y}Q${x - r * .22} ${y - r * .22} ${x} ${y - r}Z`;

  /* ---------- Angriffs-Bausteine (alle rot) ---------- */
  // Schwert senkrecht, Spitze oben, Mitte x=20
  const sword = P('M20 1.8L23.8 7V24.5H16.2V7Z', R, 0) + F('M20 1.8L23.8 7V24.5H20Z', RD) + K('M20 1.8L23.8 7V24.5H16.2V7Z')
    + G('M18.2 8V21', 1.3) + PS('M10.5 24.2H29.5L28.4 28.2H11.6Z', R, 'M20 24.2H29.5L28.4 28.2H20Z', RD)
    + P('M18 28.2H22V33.6H18Z', GRIP) + C(20, 36, 2.8, R, 2) + G('M18.9 35L19.6 34.4', 1);
  // Kris (gewellte Klinge, alter Back-Charakter)
  const kris = PS('M20 1.5Q24.2 5.2 22.2 9.2Q25.4 12.8 22 16.4Q24.6 20 22.8 24H17.2Q15.4 20 18 16.4Q14.6 12.8 17.8 9.2Q15.8 5.2 20 1.5Z', R,
      'M20 1.5Q24.2 5.2 22.2 9.2Q25.4 12.8 22 16.4Q24.6 20 22.8 24H20Z', RD)
    + G('M18.9 6Q17.8 8.4 19.2 10.4Q17.6 13 19.2 15.6', 1.1) + PS('M12 24H28L27 27.6H13Z', R, 'M20 24H28L27 27.6H20Z', RD)
    + P('M18 27.6H22V33H18Z', GRIP) + C(20, 35.4, 2.6, R, 2);
  // Axt (alter Front-Charakter): Stiel diagonal, Kopf links oben
  const axe = P('M17.8 7H22.2L23.2 38H16.8Z', '#6a1a10', 2) + L('M18.4 31H21.6M18.3 34H21.7', 1.1, O)
    + PS('M18 6.5C9.5 3 2.5 9 2.5 18C2.5 23.5 4.8 27 8.2 29L18 21Z', R, 'M2.5 18C2.5 23.5 4.8 27 8.2 29L18 21L10 17Z', RD)
    + L('M5.6 11.5C4 15.5 4.2 20.5 6.4 24.6', 1.6, RL) + G('M7.8 9.8C6.6 12.4 6.2 15 6.4 17.2', 1.1)
    + PS('M22 9.5L31.5 6.8L29.2 14.6L22 16Z', R, 'M22 12.8L30.4 10.7L29.2 14.6L22 16Z', RD, 1.8) + P('M16.6 17.6H23.4V21.6H16.6Z', RDD, 1.8)
    + P('M17.8 7L20 1.8L22.2 7Z', R, 1.8);
  // Zielmarke: 3 Rauten unten, sel = Index(e) der hellen (0 hinten/links ... 2 vorne/rechts)
  const mark = sel => [0, 1, 2].map(i => { const x = 8 + i * 12, on = sel.includes(i), r = on ? 4.4 : 2.8;
    return P(`M${x} ${35 - r}L${x + r} 35L${x} ${35 + r}L${x - r} 35Z`, on ? '#ffe0d4' : RDD, on ? 2 : 1.5); }).join('');
  // Wellenring (Area): flache Ellipse unten
  const ring = (cy, rx, ry, c = R) => `<ellipse cx="20" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${O}" stroke-width="5"/><ellipse cx="20" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="2.2"/>`;
  const arrowL = (y, x0, x1) => LL(`M${x0} ${y}H${x1}`, 2.4, RDD)
    + PS(`M1.5 ${y}L12.5 ${y - 6.2}L10.4 ${y}L12.5 ${y + 6.2}Z`, R, `M1.5 ${y}L12.5 ${y + 6.2}L10.4 ${y}Z`, RD, 2) + G(`M4.6 ${y - 1}L9.6 ${y - 3.8}`, 1)
    + PS(`M${x1 - 6} ${y}L${x1 + 1} ${y - 6}L${x1 + 3.5} ${y - 6}L${x1 - 1.5} ${y}Z`, R, `M${x1 - 6} ${y}L${x1 - 1.5} ${y}L${x1 + 1} ${y - 3}Z`, RD, 1.6)
    + PS(`M${x1 - 6} ${y}L${x1 + 1} ${y + 6}L${x1 + 3.5} ${y + 6}L${x1 - 1.5} ${y}Z`, R, `M${x1 - 6} ${y}L${x1 - 1.5} ${y}L${x1 + 1} ${y + 3}Z`, RD, 1.6);
  const pierced = (x, y) => PS(`M${x - 2} ${y - 9}L${x + 2} ${y - 9}L${x + 2} ${y + 9}L${x - 2} ${y + 9}Z`, RD, `M${x} ${y - 9}L${x + 2} ${y - 9}L${x + 2} ${y + 9}L${x} ${y + 9}Z`, RDD, 1.8);

  /* ---------- Nicht-Angriffs-Bausteine ---------- */
  // Plakette (veredelte Fassung der alten Kreis-Symbole): Ring in Farbe, dunkles Inneres, Schatten unten rechts, Glanzbogen oben links
  const badge = (ring, inner, shade) => C(20, 20, 17.5, ring, 2.4) + F('M33.4 11.4A15.6 15.6 0 0 1 11.4 33.4A17.5 17.5 0 0 0 33.4 11.4Z', shade)
    + C(20, 20, 12.6, inner, 1.8) + G('M7 15.5Q9.4 8.6 16 6.4', 1.5, .55);
  const upArrow = (f, sf) => PS('M20 7.5L29 17.5H23.6V31H16.4V17.5H11Z', f, 'M20 7.5L29 17.5H23.6V31H20Z', sf, 2) + G('M17.8 19V28', 1.1);
  const downArrow = (f, sf) => PS('M20 32.5L29 22.5H23.6V9H16.4V22.5H11Z', f, 'M20 32.5L29 22.5H23.6V9H20Z', sf, 2) + G('M17.8 11V21', 1.1);
  const shieldD = 'M20 2.5L34.5 7.5C34.5 22 29.5 31.5 20 37.5C10.5 31.5 5.5 22 5.5 7.5Z';
  const shield = (f, sf) => PS(shieldD, f, 'M20 2.5L34.5 7.5C34.5 22 29.5 31.5 20 37.5Z', sf, 2.4)
    + L('M20 6.5L30.6 10.2C30.4 21 26.6 28.6 20 33.2C13.4 28.6 9.6 21 9.4 10.2Z', 1.3, '#cfe6ff', ' opacity=".55"') + G('M10.6 11.6C10.8 17.4 12.4 22.2 15 26', 1.3);
  const crossD = (s = 1, dx = 0, dy = 0) => `translate(${20 + dx} ${20 + dy}) scale(${s}) translate(-20 -20)`;
  const cross = (f, sf) => PS('M15 4.5H25V15H35.5V25H25V35.5H15V25H4.5V15H15Z', f, 'M20 4.5H25V15H35.5V25H25V35.5H20Z', sf, 2.4) + G('M17.2 7.5V14M7.5 17.2H13', 1.3);
  const plusS = (x, y, r, f) => P(`M${x - r * .38} ${y - r}H${x + r * .38}V${y - r * .38}H${x + r}V${y + r * .38}H${x + r * .38}V${y + r}H${x - r * .38}V${y + r * .38}H${x - r}V${y - r * .38}H${x - r * .38}Z`, f, 1.6);
  const chevU = (y, f, sf) => PS(`M20 ${y}L34 ${y + 13}H27L20 ${y + 6.5}L13 ${y + 13}H6Z`, f, `M20 ${y}L34 ${y + 13}H27L20 ${y + 6.5}Z`, sf);
  const chevD = (y, f, sf) => PS(`M20 ${y + 13}L34 ${y}H27L20 ${y + 6.5}L13 ${y}H6Z`, f, `M20 ${y + 13}L34 ${y}H27L20 ${y + 6.5}Z`, sf);
  const bolt = (f, sf) => PS('M23 4L11 21.5H18.5L15.5 36L29.5 16.5H21.5Z', f, 'M23 4L21.5 16.5H29.5L15.5 36L18.5 21.5Z', sf, 2) + G('M20.4 7.6L14.6 16.6', 1.1);
  const loopArrow = (c, sc) => L('M31.5 13.5A13 13 0 1 0 33 22', 8.4, O) + L('M31.5 13.5A13 13 0 1 0 33 22', 4.6, c)
    + L('M14 30.6A12.2 12.2 0 0 0 31.8 23', 2, sc) + P('M27.4 7.6L36.8 9.4L34.6 18.4Z', c, 2);


  /* ---------- Runde 3 ---------- */
  // Front: Original-Axt (Pfad des alten Symbols), nur mit dunkler Kontur, Schattenteil, Glanz
  const AXD = 'M170.9 173.9C172.7 167.3 174.1 161.8 173.9 161.6C173.7 161.5 171.8 160.3 169.7 159.1C165.1 156.3 158.2 148 154 140.2C145 123.5 108 45.6 108 43.4C108 43.3 110.3 42.4 113.2 41.4C121.1 38.8 131.6 39.2 138.6 42.4L144.2 45L143.8 37.2C143.3 27.3 140.1 20.1 132.6 12.4L127 6.6L124.6 9.8C119.3 17.1 109.8 22.4 101 23.2C97.6 23.5 97.5 23.4 97.4 20C97.2 12.6 97.6 12.9 91.8 14.7C85.9 16.4 75.5 21.4 74.5 22.9C73.6 24.5 76.2 27.8 78 27.3C79.1 27 79.9 27.6 80.3 28.9C81.2 32.3 77.7 33.5 66.5 33.5C57.2 33.5 56.1 33.2 50.2 30.2C43.3 26.6 36.3 20.7 32 14.8L29.2 11L26.7 17.8C22.9 28.1 21.7 35.9 22.2 46.3C23.9 77.5 52.3 105.9 81.8 106C84.6 106 87 105.8 87 105.5C87 105.2 85.9 102.8 84.6 100.2C78.9 89 77.3 75.6 80.5 66C82.4 60.4 88.3 53 89.8 54.5C91.2 56 107.4 91.2 129 139.6C136.1 155.5 138.2 163.1 137.9 172.3L137.7 179.2L146.1 182.5C152.3 184.9 156.2 185.8 161.1 185.9L167.6 186L170.9 173.9Z', AXE_EDGE = 'M68.3 93C45.2 84.8 28.7 57.8 31.7 33.2C32.8 24.3 33.4 23 35.2 24.8C35.9 25.5 36.4 30 36.5 36.7C36.5 45.2 37 48.8 38.8 53.8C43.9 68.2 54.7 80.6 67.5 86.7C71.3 88.5 75 90 75.7 90C76.4 90 77 90.4 77 90.9C77 91.4 77.3 92.5 77.6 93.4C78.4 95.6 75 95.4 68.3 93Z';
  const oldAxe = (x = '') => `<svg x="0" y="0" width="40" height="40" viewBox="-1 -4 198 198"><defs><clipPath id="in2AxH"><path d="M0 0H190V58L120 92L70 112L0 112Z"/></clipPath><clipPath id="in2AxS"><path d="M0 62L120 62L120 92L70 112L0 112Z"/></clipPath><clipPath id="in2AxSt"><path d="M100 50L190 50L190 190L130 190Z"/></clipPath></defs>`
    + `<path d="${AXD}" fill="${O}" stroke="${O}" stroke-width="13" stroke-linejoin="round"/>`
    + `<path d="${AXD}" fill="#7a1a12"/><path d="${AXD}" fill="#4e0c0a" clip-path="url(#in2AxSt)"/>`
    + `<path d="${AXD}" fill="${R}" clip-path="url(#in2AxH)"/><path d="${AXD}" fill="${RD}" clip-path="url(#in2AxS)"/>`
    + `<path d="M84 58L106 47" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M118 108L140 98M128 130L150 120" stroke="${O}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
    + `<path d="${AXE_EDGE}" fill="#ffb0a6"/><path d="M112 18Q124 16 130 24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>`
    + `<path d="M91.4 34.5C91 33.6 91.2 32.4 91.8 31.8C93.3 30.3 96.2 31.7 95.8 33.7C95.4 36 92.2 36.6 91.4 34.5Z" fill="${O}"/>${x}</svg>`;
  // Area: alte Komet-/Tropfenklingen (3 Stueck), veredelt
  const comet = (tx, ty, tip1, tip2, cx, cy, r) => {
    const d = `M${tx} ${ty}L${tip1}L${tip2}Z`;
    return F(d, R) + F(`M${tx} ${ty}L${tip1}L${(cx + 0)} ${cy}Z`, RD) + K(d, 1.9)
      + PS(`M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`, R, `M${cx + r * .8} ${cy - r * .6}A${r} ${r} 0 0 1 ${cx - r * .6} ${cy + r * .8}A${r * 1.05} ${r * 1.05} 0 0 0 ${cx + r * .8} ${cy - r * .6}Z`, RD, 2)
      + C(cx - r * .32, cy - r * .32, r * .34, RL, 0); };
  const k = 40 / 28;
  const S = (x, y) => (x * k).toFixed(1) + ' ' + (y * k).toFixed(1);
  const aoeOld = comet(...S(8, 20.1).split(' ').map(Number), S(12.8, 5.5), S(2.6, 16.9), 5.3 * k, 18.5 * k, 3.5 * k)
    + comet(...S(24.2, 19.6).split(' ').map(Number), S(27.8, 7.8), S(19.4, 16.8), 21.8 * k, 18.2 * k, 3.1 * k)
    + comet(...S(16.6, 24.5).split(' ').map(Number), S(22.7, 6.1), S(9.8, 20.7), 13.2 * k, 22.6 * k, 4.3 * k)
    + G(`M${S(7.3, 17.2)}L${S(11.3, 8.1)}`, 1, .5) + G(`M${S(15.6, 21)}L${S(20.8, 9.4)}`, 1.1, .5) + G(`M${S(23.5, 17.1)}L${S(26.6, 9.9)}`, 1, .5);
  // Splash: alter 8-zackiger Stern, veredelt
  const SPD = 'M20 1.4L24 10.7L33.1 6.9L29.3 16L38.6 20L29.3 24L33.1 33.1L24 29.3L20 38.6L16 29.3L6.9 33.1L10.7 24L1.4 20L10.7 16L6.9 6.9L16 10.7Z';
  const SPS = 'M20 20L33.1 6.9L29.3 16L38.6 20L29.3 24L33.1 33.1L24 29.3L20 38.6Z';
  const splashOld = (sc = 1) => T(`translate(20 20) scale(${sc}) translate(-20 -20)`, PS(SPD, R, SPS, RD, 2.2)
    + C(20, 20, 7.2, RL, 1.8) + F('M25.1 14.9A7.2 7.2 0 0 1 14.9 25.1A7.2 7.2 0 0 0 25.1 14.9Z', '#e85a4a') + C(20, 20, 3, '#ffd6cc', 0)
    + G('M14.2 11.4L16.8 13.6', 1.2) + G('M17.4 17.6L18.6 16.6', 1.1));
  const plusP = (x, y, r, f, sf, w = 1.8) => { const a = r * .4;
    const d = `M${x - a} ${y - r}H${x + a}V${y - a}H${x + r}V${y + a}H${x + a}V${y + r}H${x - a}V${y + a}H${x - r}V${y - a}H${x - a}Z`;
    const sd = `M${x} ${y - r}H${x + a}V${y - a}H${x + r}V${y + a}H${x + a}V${y + r}H${x}Z`;
    return PS(d, f, sd, sf, w) + G(`M${x - a * .45} ${y - r * .75}V${y - a * 1.1}`, 1, .6); };
  const V = {
    /* ===== Angriffe (rot) ===== */
    normal:{A:T('rotate(45 20 20)', sword),
            B:L('M6.5 31.5Q10 13 31 5.5', 5.6, O) + L('M6.5 31.5Q10 13 31 5.5', 2.6, RL, ' opacity=".9"') + T('rotate(45 20 20) translate(1.5 1.5) scale(.92) translate(1.7 1.7)', sword)},
    front: {A:oldAxe(), B:L('M3.5 29Q4 9 23 3.5', 5.4, O) + L('M3.5 29Q4 9 23 3.5', 2.4, RL, ' opacity=".9"') + T('translate(21 21) scale(.94) translate(-20 -20)', oldAxe())},
    back:  {A:T('rotate(-135 20 20) translate(20 20) scale(1.12) translate(-20 -19.5)', kris),
            B:T('translate(0 -4) rotate(-135 20 18) translate(20 18) scale(.92) translate(-20 -18)', kris) + mark([0])},
    aoe: {A:T("translate(20 20) scale(.9) translate(-20 -19)", aoeOld), B:[-34, 34, 0].map((a, i) => T(`rotate(${a} 20 36)`, comet(20, 26 - (i > 1 ? 2 : 0), '17.4 2', '23.4 4.6', 20, 29 - (i > 1 ? 2 : 0), i > 1 ? 5.6 : 4.6))).join('')},
    splash: {A:splashOld(1), B:T('translate(0 -3)', splashOld(.8)) + T('translate(-12.5 11) scale(.36)', PS(SPD, R, SPS, RD, 4)) + T('translate(26 11) scale(.36)', PS(SPD, R, SPS, RD, 4))}, /* unten gesetzt */
    pierce:{A:pierced(16, 20) + pierced(25, 20) + arrowL(20, 6, 34),
            /* 25.12.: heller Schaft, grosse Spitze und helle Federn, damit der Pfeil auf der dunkelroten Kachel lesbar ist */
            B:LL('M10 18H33', 3.2, '#ffd9c8') + PS('M1.4 18L15.500 8.800L12.800 18L15.500 27.200Z', '#ff5a4c', 'M1.4 18L15.500 27.200L12.800 18Z', '#c41c22', 2.2) + G('M5.800 16.800L12.200 12.600', 1.2)
              + PS('M26.500 18L33 10.600L38.800 10.600L33 18Z', '#ffb4a4', 'M26.500 18H33L35.900 14.300Z', '#f0605a', 1.8) + PS('M26.500 18L33 25.400L38.800 25.400L33 18Z', '#ffb4a4', 'M26.500 18H33L35.900 21.700Z', '#d8403e', 1.8)
              + LL('M18 31.500H31', 1.8, '#ff9a8a') + LL('M19 5.500H28', 1.8, '#ff9a8a')},
    /* ===== Nicht-Angriffe (bisherige Farben) ===== */
    block: {A:shield('#2f7fd6', '#1c5aa6') + C(20, 18.5, 3.2, '#e6edf4', 1.8),
            B:C(20, 20, 17, '#b8c6d4', 2.4) + F('M32 9A16 16 0 0 1 9 32A17 17 0 0 0 32 9Z', '#7e90a4') + C(20, 20, 12, '#2f7fd6', 1.8) + F('M28.4 11.6A12 12 0 0 1 11.6 28.4A11.4 11.4 0 0 0 28.4 11.6Z', '#1c5aa6') + C(20, 20, 4, '#e6edf4', 1.8) + G('M9.5 13.5Q12 9 17 7.4', 1.4)},
    guard: {A:shield('#2f7fd6', '#1c5aa6') + LL('M13.5 18.5L18.4 23.4L27 13.4', 2.6, '#eaf6ff'),
            B:T('translate(-6.5 -3) scale(.72) translate(6 4)', shield('#3a9ae0', '#1f6eb8')) + T('translate(9.5 9.5) scale(.72)', shield('#2f7fd6', '#1c5aa6'))},
    buff:  {A:badge('#ff8a1e', '#4a1f06', '#c25a0a') + upArrow('#ffb03a', '#e07812'),
            B:chevU(16, '#ff8a1e', '#d0600c') + chevU(4.5, '#ffc23a', '#e0961a') + P(spark(33, 31, 4.6), '#fff2b0', 1.6)},
    rally: {A:badge('#ffc23a', '#4a3006', '#c78a12') + T('translate(20 18.5) scale(.6) translate(-20 -20)', upArrow('#ffd75a', '#e7a826'))
             + T('translate(12.4 22) scale(.36) translate(-20 -20)', upArrow('#ffd75a', '#e7a826')) + T('translate(27.6 22) scale(.36) translate(-20 -20)', upArrow('#ffd75a', '#e7a826')),
            B:P('M8.4 3H11.6V38H8.4Z', '#8a5428', 2) + C(10, 3.2, 2.4, '#ffc23a', 1.6) + PS('M11.6 5.5H35L30 12.5L35 19.5H11.6Z', '#ffb03a', 'M11.6 12.5H30L35 19.5H11.6Z', '#e08a14')
             + PS('M23 7.4L27.6 12.2H25.2V16.6H20.8V12.2H18.4Z', '#fff2c0', 'M23 7.4L27.6 12.2H25.2V16.6H23Z', '#ffd36a', 1.4)},
    debuff:{A:badge('#a35cf0', '#2a0f40', '#6e30b8') + downArrow('#c08aff', '#8a48d8'),
            B:chevD(5.5, '#7a3ad6', '#5a22a8') + chevD(18, '#b06cff', '#8a48d8')},
    drain: {A:badge('#3a8ef0', '#0c2448', '#2160b8') + T('translate(20 19) scale(.62) translate(-20 -20)', bolt('#ffd23a', '#e0a412'))
             + P('M15.5 27.5H24.5L20 34.5Z', '#ff5a4a', 1.6),
            B:C(19, 19, 14, '#2a6ee6') + F('M29 9A14 14 0 0 1 9 29A14 14 0 0 0 29 9Z', '#1c4ea8') + C(19, 19, 8, '#5aa8ff', 0) + C(19, 19, 3.8, '#d8f0ff', 0)
             + L('M14 6.5L18.2 14.2L14.2 18.4L19.6 27', 1.8, O) + P('M28.5 26H36V31.5H39L32.2 38.5L25.4 31.5H28.5Z', '#ff5a4a', 1.8)},
    heal:  {A:badge('#3ccf5a', '#0c3a18', '#22963e') + T(crossD(.56), cross('#7af08a', '#3cb85a')),
            B:T(crossD(.98), cross('#3ccf5a', '#24a043'))},
    healAll: {A:plusP(20, 14.5, 12, '#3ccf5a', '#24a043', 2.2) + plusP(8.4, 30, 6.8, '#7af08a', '#3cb85a') + plusP(31.6, 30, 6.8, '#7af08a', '#3cb85a'),
             B:plusP(20, 11.5, 9, '#3ccf5a', '#24a043', 2) + plusP(10.5, 28, 9, '#3ccf5a', '#24a043', 2) + plusP(29.5, 28, 9, '#3ccf5a', '#24a043', 2)},
    cleanse:{A:badge('#3fd6e6', '#08323a', '#1f9aaa') + P(spark(19, 21, 10), '#eafeff', 1.8) + P(spark(27.5, 11.5, 3.8), '#9ff4ff', 1.4),
             B:PS('M20 3.5C26 12 31 17.5 31 24C31 30.5 26 35.5 20 35.5C14 35.5 9 30.5 9 24C9 17.5 14 12 20 3.5Z', '#5ae0f0', 'M20 35.5C26 35.5 31 30.5 31 24C31 19.6 28.8 15.6 25.8 11.4C27 17 26.5 27 20 35.5Z', '#2aaabe')
               + P(spark(19, 24, 6.2), '#ffffff', 1.4) + P(spark(32.5, 8, 4.2), '#ffffff', 1.3)},
    taunt: {A:badge('#ff6a2a', '#4a1006', '#c2400e') + P('M11.5 14.5L18 17.6L17 19.6ZM28.5 14.5L22 17.6L23 19.6Z', '#ffd0a0', 1.4)
             + P('M13.5 26.5C15 22.6 25 22.6 26.5 26.5C25 29.6 15 29.6 13.5 26.5Z', '#ffd0a0', 1.6) + L('M15 26.3H25', 1, O),
            B:C(20, 20, 15.5, '#ff6a2a') + F('M31 9.5A15.5 15.5 0 0 1 9.5 31A15.5 15.5 0 0 0 31 9.5Z', '#d24a14') + C(20, 20, 15.5, 'none')
             + P('M9.5 14L17 17.6L16 19.4ZM30.5 14L23 17.6L24 19.4Z', O, 1.2) + P('M12.5 24.5C14 21.5 26 21.5 27.5 24.5C27 30.5 13 30.5 12.5 24.5Z', '#3a0a0a', 1.6)
             + P('M14.5 24H25.5V25.6H14.5Z', '#fff', 0) + G('M9 12.5Q11.6 7.4 17 6', 1.3)},
    charge:{A:PS('M20 2L35 20L20 38L5 20Z', '#3fc8f0', 'M20 2L35 20L20 38Z', '#1f86b8', 2.4) + PS('M20 9L29 20L20 31L11 20Z', '#0c2a40', 'M20 9L29 20L20 31Z', '#08202f', 1.6)
             + C(20, 20, 4.6, '#eafcff', 1.6) + G('M9 19L18 8', 1.3) + L('M20 0V2M20 38V40', 2, '#ffd23a'),
            B:P('M9 3.5H31V7.5C31 13 23.5 16.5 23.5 20C23.5 23.5 31 27 31 32.5V36.5H9V32.5C9 27 16.5 23.5 16.5 20C16.5 16.5 9 13 9 7.5Z', '#cfe4f4')
             + F('M12.4 10H27.6C26.6 13 21.6 15.6 20 18C18.4 15.6 13.4 13 12.4 10Z', '#ffc23a') + F('M20 23C22 25.5 27.4 28 28 33.6H12C12.6 28 18 25.5 20 23Z', '#ffc23a')
             + G('M12.2 6.4V8.6', 1.2) + P('M7 2H33V5H7ZM7 35H33V38H7Z', '#8a5428', 1.6)},
  };
  return V;
})();
/* Auswahl nach Vergleich (varianten.png). */
const IN2_PICK = {normal:'A', front:'A', back:'A', aoe:'A', splash:'A', pierce:'B', block:'A', guard:'A', buff:'A', rally:'A', debuff:'A', drain:'A', heal:'A', healAll:'A', cleanse:'A', taunt:'B', charge:'A'};
let _in2N = 0;
/* clipPath-IDs (in2Ax*) pro Ausgabe eindeutig, damit mehrere Gegner gleichzeitig die Axt zeigen koennen */
const in2Uniq = h => { if(h.indexOf('in2Ax') < 0) return h; const n = ++_in2N; return h.replace(/in2Ax(\w+)/g, 'in2Ax$1_' + n); };
const in2Svg = (k, w, v) => in2Uniq(`<svg width="${w}" height="${w}" viewBox="0 0 40 40">${IN2[k][v || IN2_PICK[k]]}</svg>`);
/* Mehrfachtreffer: Symbol als Doppel-Echo (hinten dunkler), ×N bleibt daneben. Variante B: Dreifach-Echo. */
const IN2_MULTI = 'A';
const in2Multi = (k, w, v) => in2Uniq((v || IN2_MULTI) === 'A'
  ? `<svg width="${w}" height="${w}" viewBox="-3 -2 44 42"><g opacity=".5" transform="translate(-4 -1) scale(.9)">${IN2[k][IN2_PICK[k]]}</g><g transform="translate(3 2) scale(.92)">${IN2[k][IN2_PICK[k]]}</g></svg>`
  : `<svg width="${w}" height="${w}" viewBox="-5 -3 48 44"><g opacity=".35" transform="translate(-6 -2) scale(.84)">${IN2[k][IN2_PICK[k]]}</g><g opacity=".6" transform="translate(-1 0) scale(.88)">${IN2[k][IN2_PICK[k]]}</g><g transform="translate(5 3) scale(.9)">${IN2[k][IN2_PICK[k]]}</g></svg>`);

/* ---------- Einbau (laeuft nur, wenn das Spiel geladen ist) ---------- */
function in2Install(){
  if(typeof ATK_SVG === 'undefined') return;
  const OLDATK = {}; for(const k of ['normal', 'front', 'back', 'aoe', 'splash', 'pierce']) OLDATK[k] = ATK_SVG[k](.95);
  for(const k of ['normal', 'front', 'back', 'aoe', 'splash', 'pierce']) ATK_SVG[k] = s => in2Svg(k, Math.round(28 * s));
  for(const k in ATK_SVG) SVG['atkKw_' + k] = ATK_SVG[k](.8);
  const OLD = {shield:[SVG.shield(.62), SVG.shield(.5)]};
  const one = (k, w) => in2Svg(k, w);
  const _ih = intentHTML;
  intentHTML = function(e){
    const r = _ih.apply(this, arguments), it = e && e.intent; if(!it || !r || !r.html) return r;
    try {
      const sw = (html, from, to) => html.split(from).join(to);
      const seq = (html, from, list) => { let i = 0; return html.split(from).reduce((a, b, j) => j ? a + (list[i++] || list[list.length - 1] || from) + b : b, ''); };
      for(const [key, w] of [['html', 22], ['tipHtml', 17]]){
        let h = r[key]; if(!h) continue;
        const grow = []; if(it.cleanse) grow.push('cleanse'); if(it.cleanseHalf) grow.push('cleanse'); if(it.healAllies) grow.push('healAll');
        if(grow.length) h = seq(h, SVG.regrowIcon, grow.map(k => one(k, w)));
        if(SVG.roleGuardIcon) h = sw(h, SVG.roleGuardIcon, one('guard', w));
        if(SVG.roleHealIcon) h = sw(h, SVG.roleHealIcon, one('heal', w));
        if(SVG.buffIcon) h = sw(h, SVG.buffIcon, one('buff', w));
        if(SVG.roleBuffIcon) h = sw(h, SVG.roleBuffIcon, one('rally', w));
        if(SVG.debuffIcon && key === 'html') h = sw(h, SVG.debuffIcon, one('debuff', w));
        if(SVG.drainIcon) h = sw(h, SVG.drainIcon, one('drain', w));
        if(SVG.tauntIcon) h = sw(h, SVG.tauntIcon, one('taunt', w));
        if(SVG.chargingIcon) h = sw(h, SVG.chargingIcon, one('charge', w));
        h = sw(h, OLD.shield[0], one('block', 24)); h = sw(h, OLD.shield[1], one('block', 17));
        r[key] = h;
      }
      if(it.dmg && it.hits > 1){ const type = (r.html.match(/class="ip atk at-([a-z]+)/) || [])[1];
        if(type && IN2[type]) r.html = r.html.replace(ATK_SVG[type](.95), in2Multi(type, 30)); }
    } catch(x){}
    return r; };
}
if(typeof window !== 'undefined' && typeof intentHTML === 'function') in2Install();
