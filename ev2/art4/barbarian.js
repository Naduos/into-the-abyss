/* Berserker A2: Variante A ohne Bizeps-Wulst am Axtarm, große Axt aus Variante B mit Blut an der unteren Klingenecke (wie altes Modell). */
/* === Barbarian / Berserker (Neuentwurf 16.12.): wilder Nordkrieger.
   Kupferrote Mähne mit zwei Zöpfen und Knochenperlen, geflochtener Kinnbart, blaue Kriegsbemalung (Raserei: rot), Narbe über der Braue.
   Muskeln mit Licht und Schatten, blaue Knoten-Tätowierung an den Oberarmen, Wolfsfell über der linken Schulter, Brustriemen mit Nieten,
   Gürtel mit Bronzescheibe, Lederkilt mit Fellsaum, Fellstiefel mit Kreuzschnürung. Große Doppelaxt mit Runen und Dorn (für Pierce).
   Raserei-Stufen 1-3 (SPEC_ART.barbarian_1..3): Bemalung rot, Brauen tiefer, Zähne, Adern, Röte, Dampf, glühende Augen, Haar wird zur Flamme, Runen glühen.
   Drehpunkte: Wippen 62/157, Kopf 62/60, Schulter L 42/66, Ellbogen L 32/88, Schulter R 82/66, Ellbogen R 94/88, Griff 101/104. === */
const BB5 = (() => {
  const {OL, f1, P, F, S, limb, lg, rg, CL, shadow} = H5;
  const gl = (d, op = .5, w = 1) => S(d, '#e8d0b8', w, op * .3), spark = () => '';
  const J = {head:[62, 60], shL:[42, 66], elL:[32, 88], haL:[35, 108], shR:[82, 66], elR:[94, 88], haR:[101, 104]};
  const SK = [['#d8aa88', '#b07a58', '#6e4228'], ['#d8a284', '#ac6e50', '#6a3622'], ['#d89278', '#a85a42', '#5e2418'], ['#c87262', '#8e3a2e', '#3e0e0a']];
  const SKO = ['#4a1c08', '#4a1c08', '#4a1406', '#4a0e04'], PROP = {};

  function build(st){
    const id = 'bb' + st, U = s => `url(#${id}${s})`, so = SKO[st], sk = SK[st];
    const paint = st ? (st === 3 ? '#5a0404' : '#8a1410') : '#2a4070', paintD = st ? '#7a0606' : '#123a8a';
    const defs = lg(id + 'Sk', [[0, sk[0]], [.6, sk[1]], [1, sk[2]]]) + lg(id + 'SkA', [[0, sk[0]], [1, sk[2]]], 1, 0) + rg(id + 'SkH', [[0, '#ffe6cc'], [.5, sk[1]], [1, sk[2]]], .4, .3, .85)
      + lg(id + 'Hr', st === 3 ? [[0, '#e0582a'], [.3, '#a01a0a'], [.7, '#4a0604'], [1, '#1a0202']] : [[0, '#b8602e'], [.45, '#8a3a16'], [1, '#3a1006']])
      + lg(id + 'HrB', st === 3 ? [[0, '#a02a10'], [.5, '#4a0804'], [1, '#140202']] : [[0, '#7a2e10'], [1, '#2a0a04']])
      + lg(id + 'Lt', [[0, '#a8724a'], [.5, '#6e4226'], [1, '#3a200e']]) + lg(id + 'LtD', [[0, '#5a3a24'], [1, '#24140a']])
      + lg(id + 'Pl', [[0, '#d8bea0'], [.5, '#8a6a52'], [1, '#3e2a1e']]) + lg(id + 'Fur', [[0, '#e8dccc'], [.45, '#a89888'], [1, '#5a4c44']]) + lg(id + 'FurD', [[0, '#8a7462'], [1, '#3a2c24']])
      + lg(id + 'Br', [[0, '#b8904a'], [.5, '#7a5420'], [1, '#3a2408']]) + lg(id + 'St', [[0, '#c8ccd2'], [.4, '#8a9098'], [.8, '#4e545e'], [1, '#2a2e36']], 1, 0)
      + lg(id + 'Wd', [[0, '#8a5a32'], [.5, '#5e3a1c'], [1, '#2e1a0a']], 1, 0) + rg(id + 'Ir', st >= 2 ? [[0, '#ffd0a0'], [.5, '#e0301a'], [1, '#5a0404']] : [[0, '#ffe0a0'], [.55, '#c8801a'], [1, '#4a2404']], .5, .3, .75)
      + rg(id + 'Gl', [[0, '#ff6a4a', .8], [.45, '#c80a00', .4], [1, '#5a0000', 0]], .5, .5, .5);

    /* ---------- Haare hinten (Mähne über die Schultern) ---------- */
    const maneD = st === 3
      ? 'M62 12 Q44 10 38 24 Q26 22 30 36 Q20 44 30 54 Q24 66 36 72 Q36 82 46 78 L50 60 Q62 66 74 60 L78 78 Q88 82 88 72 Q100 66 94 54 Q104 44 94 36 Q98 22 86 24 Q80 10 62 12Z'
      : 'M62 14 Q46 13 40 26 Q32 32 34 44 Q30 56 36 68 Q38 78 46 78 L50 60 Q62 66 74 60 L78 78 Q86 78 88 68 Q94 56 90 44 Q92 32 84 26 Q78 13 62 14Z';
    const flick = st === 3 ? [[30, 36, -8, -16], [27, 54, -12, -8], [94, 36, 8, -16], [97, 54, 12, -8], [44, 16, -4, -18], [80, 16, 4, -18], [62, 11, 0, -16]]
      .map(([x, y, dx, dy], i) => `<path class="bb-flk" d="M${x - 4} ${y + 2} Q${x + dx * .4} ${y + dy * .5} ${x + dx} ${y + dy} Q${x + dx * .2 + 3} ${y + dy * .4} ${x + 4} ${y + 2}Z" fill="${U('Hr')}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round" style="--d:${(i * .13).toFixed(2)}s"/>`).join('') : '';
    const mane = `<g class="bb-maneW"><g class="bb-mane">${flick}${CL(id + 'cM', maneD, U('HrB'), F('M62 14 Q78 20 84 40 Q88 60 80 78 H96 V10Z', '#000', .22) + S('M40 40 Q38 56 42 70 M84 40 Q86 56 82 70 M46 30 Q42 44 44 58', '#3a0c02', .9, .5), 1.9)}</g></g>`;

    /* ---------- Beine, Fellstiefel ---------- */
    const leg = (x0, x1, x2, cid) => CL(cid, `M${x0} 120 L${x1 - 7.6} 140 H${x1 + 7.6} L${x2} 120Z`, U('SkA'), F(`M${x2 - 4} 120 L${x1 + 3} 141 H${x2 + 6} V120Z`, so, .32) + gl(`M${x0 + 3} 124 L${x1 - 3.4} 136`, .4, 1.1), 1.9);
    const boot = (x, m, cid) => { const X = d => f1(x + m * d);
      return CL(cid + 'b', `M${X(-8.4)} 140 H${X(8.4)} L${X(9)} 150 Q${X(14)} 151 ${X(14.4)} 155 Q${X(14.4)} 157.6 ${X(11)} 157.6 H${X(-9.4)} Q${X(-10.4)} 153 ${X(-9)} 150Z`, U('Lt'),
          F(`M${X(-10)} 152.6 H${X(15)} V158 H${X(-10)}Z`, '#24140a') + S(`M${X(-7)} 143 L${X(7)} 147 M${X(7)} 143 L${X(-7)} 147 M${X(-7)} 147.6 L${X(7)} 151 M${X(7)} 147.6 L${X(-7)} 151`, '#2a1608', 1.1, .9) + gl(`M${X(-6)} 142 V150`, .35, 1), 1.8)
        + CL(cid + 'f', `M${X(-10.4)} 136.6 Q${X(-8)} 133 ${X(-4)} 135 Q${X(0)} 132.4 ${X(4)} 135 Q${X(8)} 133 ${X(10.4)} 136.6 Q${X(11.6)} 141 ${X(8.4)} 143.4 Q${X(4)} 141.6 ${X(0)} 143.6 Q${X(-4)} 141.6 ${X(-8.4)} 143.4 Q${X(-11.6)} 141 ${X(-10.4)} 136.6Z`, U('Fur'),
          S(`M${X(-6)} 136 l-1 4 M${X(-1)} 135 l.4 4.4 M${X(4)} 135.4 l1 4 M${X(8)} 137 l1 3`, '#6a5a4c', .8, .8) + gl(`M${X(-8)} 136 Q${X(-4)} 134.4 ${X(0)} 135.4`, .6, 1), 1.5); };
    const legs = `<g class="bb-legs">${leg(42, 46, 60, id + 'cLL')}${leg(64, 78, 82, id + 'cLR')}${boot(46, -1, id + 'cBL')}${boot(78, 1, id + 'cBR')}</g>`;

    /* ---------- Kilt mit Fellsaum ---------- */
    const kilt = `<g class="bb-kilt">${CL(id + 'cK', 'M39 100 H85 L90 126 L82 124 L78 129 L70 125 L62 130 L54 125 L46 129 L42 124 L34 126Z', U('Lt'),
        S('M47 102 L44 126 M55 102 L54 125 M62 102 V129 M69 102 L70 125 M77 102 L80 126', '#2a1608', 1, .7) + F('M78 100 L90 126 L82 124 L78 129Z', '#000', .25)
        + gl('M50 106 L48 122', .3, 1.1) + gl('M66 106 L66.6 122', .22, 1), 1.9)}
      ${[[45, 113], [58, 116], [73, 116], [83, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${U('Br')}" stroke="${OL}" stroke-width=".5"/>`).join('')}</g>`;
    const belt = `<g class="bb-belt">${P('M38.6 95 Q62 99.6 85.4 95 L85.8 104 Q62 108.6 38.2 104Z', U('LtD'), 1.8)}${S('M40 97.6 Q62 102 84 97.6 M40 102 Q62 106.4 84 102', '#8a6a4a', .6, .7)}
      ${P('M62 91.4 Q72 91.4 72 100 Q72 108.6 62 108.6 Q52 108.6 52 100 Q52 91.4 62 91.4Z', U('Br'), 1.8)}
      ${S('M62 94 Q68 96 68 100 Q66 105 62 106 Q56 104 56 100 Q57 95.6 62 94 M58.6 97.6 Q62 100 65.4 97.6 M58.6 102.6 Q62 100 65.4 102.6', '#6a3a08', 1, .9)}
      <circle cx="62" cy="100" r="1.6" fill="#5a3008"/>${gl('M54.6 95.6 Q57.6 92.4 62 92.6', .8, 1)}${spark(67.6, 94.6, .55, .85)}</g>`;

    /* ---------- Oberkörper ---------- */
    const neck = P('M52.6 52 H71.4 L73 64 Q62 68 51 64Z', U('Sk'), 1.8) + F('M52.6 52 H71.4 L72 59 Q62 63 52 59Z', so, .3) + S('M56.6 62 Q58.6 57 58.2 53 M67.4 62 Q65.4 57 65.8 53', so, .9, .45);
    const torsoD = 'M39.6 64 Q51 58 62 60.6 Q73 58 84.4 64 Q91 73 87 83 Q85 91 85.6 98 H38.4 Q39 91 37 83 Q33 73 39.6 64Z';
    const veins = st >= 2 ? S('M45 70 q3 3 1 7 q-2 3 1 6 M79 70 q-3 3 -1 7 q2 3 -1 6 M57 63 q2 -3 0 -6 M67 63 q-2 -3 0 -6', '#9a1a10', 1.1, st === 3 ? .85 : .55) : '';
    const torsoIn = F('M85 60 Q78 80 83 100 H92 V60Z', so, .32) + F('M35 60 Q42 76 40 100 H33 V60Z', so, .22)
      + S('M45 76 Q53 83.6 61.4 79 M62.6 79 Q71 83.6 79 76', so, 1.3, .75) + F('M46 77 Q53 84 61.4 79.6 Q60 85 54 85.6 Q47.6 84 46 77Z M78 77 Q71 84 62.6 79.6 Q64 85 70 85.6 Q76.4 84 78 77Z', so, .18)
      + S('M62 80 V97 M55.6 88.6 Q58.6 89.6 61.4 89 M62.6 89 Q65.4 89.6 68.4 88.6 M56 93.6 Q59 94.4 61.4 94 M62.6 94 Q65 94.4 68 93.6', so, .9, .45)
      + gl('M46.6 68.4 Q51 66 56.6 67.4', .55, 1.2) + gl('M67 67.4 Q71.6 66.4 76 68', .35, 1) + spark(51.6, 70.6, .45, .8) + veins
      + (st >= 2 ? F(torsoD, '#a01208', st === 3 ? .16 : .08) + F('M58 70 q3 2 1 6 q-3 1 -3 -2Z M70 84 q2 3 0 6 q-2 -2 -1 -4Z', '#5a0404', .8) : '');
    /* Brustriemen mit Nieten (linke Schulter -> rechte Hüfte) */
    const strap = P('M44 63 L50 61 L86 94 L80 98Z', U('LtD'), 1.6) + S('M47 63.6 L83 95.6', '#8a6a4a', .6, .7)
      + [0, 1, 2, 3, 4].map(i => { const x = 50 + i * 7.4, y = 67 + i * 6.6; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.25" fill="${U('St')}" stroke="${OL}" stroke-width=".5"/>`; }).join('');
    /* Wolfsfell über der linken Schulter, mit Krallen */
    /* Fell über der linken Schulter: zottiger Rand, zwei Krallen hängen über der Brust */
    /* Fell: Rand aus weichen Zotteln (Bögen statt Zacken) */
    const PT = [[26, 68], [28.6, 60.4], [33.4, 55.6], [40, 53.4], [47, 53.6], [53, 56], [57.6, 61], [56.6, 66.4], [52.6, 69.4], [49.4, 74], [44.6, 76.4], [40, 75.6], [35.6, 74.6], [31, 72.6]];
    let tuft = `M${PT[0]}`; for(let i = 1; i <= PT.length; i++){ const [x0, y0] = PT[i - 1], [x1, y1] = PT[i % PT.length], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - 42, dy = my - 65, l = Math.hypot(dx, dy) || 1;
      tuft += ` Q${f1(mx + dx / l * 2.6)} ${f1(my + dy / l * 2.6)} ${x1} ${y1}`; }
    tuft = tuft.replace(/,/g, ' ') + 'Z';
    const pelt = `<g class="bb-pelt">${CL(id + 'cP', tuft, U('Pl'),
        S('M33 62 l2.4 4 M39 59 l1.4 4.6 M45.4 58.6 l.4 4.6 M51.6 60.4 l-.8 4.2 M38 67 l1 4 M46 66 l0 4', '#5a4030', .9, .8) + F('M26 68 Q36 68 46 76 Q40 78 35.6 75 Q31 74 26 68Z', '#000', .22)
        + gl('M31 58.6 Q38 54.6 47 55', .55, 1.4) + gl('M33.6 62 Q38.6 59.6 43 60', .3, 1), 1.8)}
      ${P('M44.6 74 Q45 78 46.8 80.2 Q46.8 76.6 47.6 74.4Z M49.6 71.4 Q50.2 75.6 52 77.6 Q51.8 74 52.6 71.6Z', '#f4ecd8', .8)}</g>`;
    const torso = `<g class="bb-tor">${neck}${CL(id + 'cT', torsoD, U('Sk'), torsoIn, 2)}${strap}</g>`;

    /* ---------- Arme ---------- */
    const tat = (x, y, m) => S(`M${x - 6} ${y} Q${x} ${y + 2.6} ${x + 6} ${y} M${x - 6} ${y + 3.4} Q${x} ${y + 6} ${x + 6} ${y + 3.4} M${x - 3} ${y + 1.4} l2 1.4 l2 -1.4 l2 1.4`, st ? '#2c4a9a' : '#2c6ad8', 1, .85);
    const upper = (a, b) => limb(`M${a} L${b}`.replace(/,/g, ' '), 14.6, U('SkA'), so);
    const bicep = (x, m) => P(`M${x} 62 Q${x - m * 11} 62.4 ${x - m * 12.4} 73 Q${x - m * 7} 78 ${x + m * 1} 74 Q${x + m * 4} 67 ${x} 62Z`, U('Sk'), 1.8) + gl(`M${x - m * 3} 64 Q${x - m * 8} 65.6 ${x - m * 9} 71`, .5, 1);
    const bracer = (x0, y0, x1, y1, w) => limb(`M${x0} ${y0} L${x1} ${y1}`, w, U('Lt'), OL) + S(`M${f1(x0 + (x1 - x0) * .3 - 4)} ${f1(y0 + (y1 - y0) * .3)} l8 1 M${f1(x0 + (x1 - x0) * .62 - 4)} ${f1(y0 + (y1 - y0) * .62)} l8 1`, '#2a1608', 1, .8);
    const fist = (x, y, m, cid) => CL(cid, `M${x - 6.4} ${y - 4} Q${x - 7} ${y - 7.6} ${x - 2} ${y - 7.6} H${x + 3} Q${x + 7.4} ${y - 7.2} ${x + 7} ${y - 2} L${x + 6.4} ${y + 3.6} Q${x + 5} ${y + 7.4} ${x} ${y + 7} Q${x - 6} ${y + 7} ${x - 6.6} ${y + 2}Z`, U('Sk'),
      S(`M${x - 5.6} ${y - 2.4} Q${x} ${y - 1.4} ${x + 6} ${y - 2.4} M${x - 5.6} ${y + 1} Q${x} ${y + 2} ${x + 6} ${y + 1}`, so, .9, .6) + F(`M${x + 7} ${y - 6} Q${x + 9} ${y + 2} ${x + 5} ${y + 7.4} H${x + 9} V${y - 8}Z`, so, .3) + gl(`M${x - 4} ${y - 6} Q${x} ${y - 7} ${x + 4} ${y - 6}`, .55, 1), 1.7)
      + P(`M${x - 5.6 * m} ${y + 2.6} Q${x - 1 * m} ${y + 1.2} ${x + 2.6 * m} ${y + 3.4} Q${x + 1.8 * m} ${y + 5.8} ${x - 3 * m} ${y + 5.4}Z`, U('Sk'), 1.1);
    const armL = `<g class="bb-armLW"><g class="bb-armL">${upper(J.shL, J.elL)}${tat(37, 74, 1)}${bicep(42.6, 1)}
      <g class="bb-foreL">${limb('M32 88 L35 106', 12.6, U('SkA'), so)}${bracer(32.4, 91, 34.6, 102, 13.4)}${fist(35, 108, 1, id + 'cFL')}</g></g></g>`;

    /* Doppelaxt: lokales System, Griff im Ursprung, Stiel nach oben (-y), dann rotate(9) */
    const runeOp = [.0, .15, .5, .9][st], runeC = st >= 2 ? '#c81a0a' : '#6a8aa8';
    const bit = m => { const X = v => f1(v * m);
      return CL(id + 'cA' + (m > 0 ? 'R' : 'L'), `M${X(3)} -73 Q${X(11)} -75 ${X(17)} -84 Q${X(27)} -66 ${X(17)} -45 Q${X(11)} -54 ${X(3)} -56Z`, U('St'),
        F(`M${X(14)} -82 Q${X(24)} -66 ${X(15)} -47 L${X(19)} -45 Q${X(29)} -66 ${X(18)} -86Z`, '#d8dce2', .35) + F(`M${X(3)} -60 Q${X(12)} -58 ${X(17)} -45 L${X(3)} -45Z`, '#1a2232', .3)
        + S(`M${X(7)} -70 l${X(3)} 3 l${X(-2)} 3 l${X(3)} 3 M${X(9.6)} -72 l${X(1.6)} 1.6`, '#2a3448', .8, .8)
        + `<path class="bb-rune" d="M${X(7)} -70 l${X(3)} 3 l${X(-2)} 3 l${X(3)} 3" stroke="${runeC}" stroke-width="1.1" fill="none" opacity="${runeOp}" style="filter:drop-shadow(0 0 1.6px ${runeC})"/>`
        + gl(`M${X(15)} -80 Q${X(22)} -67 ${X(16)} -50`, .85, 1), 1.8); };
    /* Blut an der unteren Ecke der rechten Schneide, läuft an der Kante herunter, ein Tropfen hängt */
    const blood = `<path d="M21.6 -60 Q21 -51 17.2 -45.2 Q14 -45.8 14.4 -48.6 Q17.2 -51.4 18 -55.6 Q18.6 -58.6 21.6 -60Z" fill="#8a0c0c" stroke="${OL}" stroke-width=".5"/>
      <path d="M16.6 -45.6 Q18 -42.8 17.4 -40.6 Q16.6 -39.4 16 -40.6 Q15.6 -42.8 16.6 -45.6Z" fill="#a01010" stroke="${OL}" stroke-width=".45"/>
      <path d="M19.6 -56 Q19 -52 16.8 -49" stroke="#c83a2a" stroke-width=".5" fill="none" opacity=".6"/>`;
    const axeIn = `
      ${P('M-2.4 48 H2.4 L2.6 -76 H-2.6Z', U('Wd'), 1.6)}${gl('M-1 44 V-70', .3, .8)}
      ${[30, 22, -6, -14].map(y => P(`M-3 ${y} H3 V${y + 3.6} H-3Z`, U('LtD'), 1)).join('')}
      ${P('M-3.4 46 H3.4 L2.4 52 H-2.4Z', U('St'), 1.3)}
      <g transform="translate(0 -66) scale(1.5) translate(0 66)">${bit(1)}${bit(-1)}${blood}</g>
      ${P('M-4.8 -86 H4.8 V-46 H-4.8Z', U('Br'), 1.6)}${S('M-4.4 -72 H4.4 M-4.4 -57 H4.4', '#5a3008', .8, .8)}${[-75, -54].map(y => `<circle cx="0" cy="${y}" r="1" fill="#fff6c0"/>`).join('')}
      ${P('M-3.4 -86 L0 -104 L3.4 -86Z', U('St'), 1.4)}${gl('M-1 -80 L0 -91', .8, .8)}
      `;
    const axe = `<g class="bb-axe" transform="translate(${J.haR}) rotate(14)">${axeIn}<g class="bb-glint" opacity="0">${spark(14, -78, 1.2, 1)}</g></g>`;
    if(!st){ PROP.axe = axeIn; PROP.defs = defs; PROP.pelt = pelt; }
    const armR = `<g class="bb-armRW"><g class="bb-armR">${upper(J.shR, J.elR)}${tat(87, 74, -1)}
      <g class="bb-foreR">${limb('M94 88 L100 102', 12.6, U('SkA'), so)}${bracer(94.6, 91, 98.8, 100, 13.4)}<g class="bb-wrR">${axe}${fist(101, 104, -1, id + 'cFR')}</g></g></g></g>`;

    /* ---------- Kopf ---------- */
    const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
      if(st === 3) return `<g class="${cls}"><path d="M${X(-3.6)} 40.4 Q${X(0)} 38.6 ${X(3.8)} 40 Q${X(.2)} 42.4 ${X(-3.6)} 40.4Z" fill="#ff2a0a" style="filter:drop-shadow(0 0 2.4px #ff0a00)"/>
        <ellipse cx="${X(.2)}" cy="40.4" rx=".9" ry=".9" fill="#ffd0a0"/><path d="M${X(-4)} 39.6 Q${X(0)} 36.6 ${X(4.2)} 39" stroke="${OL}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;
      return `<g class="${cls}"><path d="M${X(-3.6)} 40.6 Q${X(0)} 38.6 ${X(3.8)} 39.2 Q${X(.6)} 43 ${X(-3.6)} 40.6Z" fill="${st === 2 ? '#e8c8b8' : st === 1 ? '#e0d4c8' : '#d8d0c4'}"/>
        ${st === 2 ? S(`M${X(-3)} 40 l1.4 -.4 M${X(3)} 40.4 l-1.2 -.6`, '#d82a1a', .5, .8) : ''}
        <circle cx="${X(.4)}" cy="40.6" r="${st === 2 ? 1.3 : 1.6}" fill="${U('Ir')}"/><circle cx="${X(.4)}" cy="40.6" r=".6" fill="#140804"/><circle cx="${X(.9)}" cy="40.1" r=".3" fill="#fff" opacity=".7"/>
        <path d="M${X(-4)} 40.4 Q${X(0)} 38.2 ${X(4.2)} 38.8" stroke="${OL}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`; };
    const skull = 'M46 36 Q45.6 19 62 18.6 Q78.4 19 78 36 L77.8 44 Q77.2 52.6 71 56.6 Q62 60.6 53 56.6 Q46.8 52.6 46.2 44Z';
    const skullIn = F('M72 20 Q83 34 77 50 Q73 58 64 60 H86 V18Z', so, .22) + gl('M51.6 25 Q56 21.4 62.6 21.2', .6, 1.6) + spark(54.6, 24, .6, .8)
      + S('M47.6 44 Q50 48 53.6 50 M49 46.4 l1.4 -1 M50.6 48 l1.4 -1', '#5a2a1a', .9, .8) + S('M60 41 L65.4 47', '#5a2a1a', .8, .7) + F('M66 46 Q72 44 76 48 Q72 52 68 51Z', '#000', .18)
      + (st >= 2 ? F('M70 26 q3 1 2 4 q-2 2 -3 0 q-1 -2 1 -4Z M52 47 q2 1 1 3 q-2 1 -2 -1Z M74 48 q2 2 0 5 q-2 -1 -1 -3Z', '#6a0606', st === 3 ? .95 : .75) : '')
      + (st >= 2 ? F(skull, '#8a0a06', st === 3 ? .25 : .12) : '');
    const ears = P('M46.8 36 Q41.6 34.4 41.8 40.4 Q42.2 46.4 47.2 46Z', U('Sk'), 1.6) + P('M77.2 36 Q82.4 34.4 82.2 40.4 Q81.8 46.4 76.8 46Z', U('Sk'), 1.6) + S('M44.2 38.4 Q45.6 40.8 44.4 43.4 M79.8 38.4 Q78.4 40.8 79.6 43.4', so, .9, .6);
    /* Kriegsbemalung: Stirnstrich + zwei Krallenstreifen je Wange (Stufe 0 blau, Raserei rot und mehr Striche) */
    const claw = (x, m) => S(`M${x} 43 l${2.4 * m} 6.4 M${x + 3.4 * m} 42.6 l${2.4 * m} 6.2` + (st >= 2 ? ` M${x - 3 * m} 43.6 l${2 * m} 5` : ''), paint, 1.7, .9);
    const warpaint = `<g class="bb-paint">${claw(50.6, 1)}${claw(73.4, -1)}${S('M62 22.6 V30' + (st ? ' M58 24 L59.4 29.4 M66 24 L64.6 29.4' : ''), paint, 2.2, .9)}${S('M62 23.4 V28', '#fff', .6, .35)}</g>`;
    const browY = [2, 2.8, 3.6, 4.4][st];
    const brows = `<g class="bb-brows">${P(`M48.8 ${33.4 - browY * .3} Q54.4 ${30.6 - browY * .2} 60.2 ${34.6 + browY * .6} L59.6 ${36.8 + browY * .6} Q54.4 ${33.6} 49.2 ${35.6}Z`, '#5a1a06', 1.1)}${P(`M75.2 ${33.4 - browY * .3} Q69.6 ${30.6 - browY * .2} 63.8 ${34.6 + browY * .6} L64.4 ${36.8 + browY * .6} Q69.6 ${33.6} 74.8 ${35.6}Z`, '#5a1a06', 1.1)}
      ${S('M50.6 29.4 l2.6 6.6 M51.4 31.4 l1.6 -.6 M52.2 33.4 l1.6 -.6', '#b05a40', .9, .85)}</g>`;
    const nose = P('M60.6 40.4 Q59 45 57.6 47.4 Q60 49.8 64.4 49 Q66.6 48 66 46.4 Q64.6 44 63.4 40.4Z', U('Sk'), 1.2) + F('M58.4 47.6 Q61 49.2 64 48.6 Q62.6 47.6 60.6 48Z', so, .4) + gl('M61.4 42 L60.6 45.6', .5, .8);
    /* Bart: geflochtener Kinnbart mit Ring, Schnurrbart */
    const beard = `<g class="bb-beard">${CL(id + 'cBd', 'M50.6 50 Q53 58 58 60.6 L59 70 Q62 73.6 65 70 L66 60.6 Q71 58 73.4 50 Q70 55.6 62 56 Q54 55.6 50.6 50Z', U('Hr'), S('M56 58 Q58.6 62 60.6 60 M68 58 Q65.4 62 63.4 60 M60.4 64 L63.6 64.6 M60.4 67 L63.6 67.6', '#5a1606', .8, .7) + gl('M53.4 53.6 Q55.6 57 58 58.4', .4, .9), 1.5)}
      ${P('M59.2 70 H64.8 V73.6 H59.2Z', U('Br'), 1)}${P('M53.6 50.4 Q58 47.6 62 49.4 Q66 47.6 70.4 50.4 Q67 52.6 62 51.4 Q57 52.6 53.6 50.4Z', U('Hr'), 1.2)}</g>`;
    const mouthS = [
      `${S('M57 55.6 Q60 54 62 54.6 Q64.4 54 67 55.8', '#2a0a06', 1.7)}${S('M58.6 57.4 Q62 56.6 65.4 57.4', '#5a2a1a', .7, .6)}`,
      `${P('M56.6 53.6 Q62 52 67.4 53.6 Q66.6 57 62 57 Q57.4 57 56.6 53.6Z', '#2a0404', 1.2)}${F('M57.8 54 Q62 53 66.2 54 L65.8 55.2 Q62 54.4 58.2 55.2Z', '#cfc2b0')}${S('M59.6 54 V55 M61.6 53.6 V54.8 M63.8 53.8 V55', '#6a5a4a', .5)}`,
      `${P('M55.4 52.6 Q62 50.8 68.6 52.6 Q67.6 58.8 62 59 Q56.4 58.8 55.4 52.6Z', '#1e0202', 1.3)}${F('M56.6 53 L58 55.6 L59.2 53.2 L60.8 54.6 L62 52.6 L63.2 54.6 L64.8 53.2 L66 55.6 L67.4 53Z M57.4 57.6 L58.8 55.8 L60.4 57.8 L62 56 L63.6 57.8 L65.2 55.8 L66.6 57.6Z', '#cfc2b0')}`,
      `${P('M53.4 51 Q58 49 62 50.6 Q66 49 70.6 51 Q70 62.6 62 63.6 Q54 62.6 53.4 51Z', '#140000', 1.4)}${F('M55 51.6 L56.4 56.6 L58.2 52 Z M69 51.6 L67.6 56.6 L65.8 52Z M60 51.6 L61 54.4 L62 51.6 L63 54.4 L64 51.6Z M56.6 61 L58 57.6 L59.4 61.4Z M67.4 61 L66 57.6 L64.6 61.4Z', '#d8ccb8')}${F('M58.6 60 Q62 58 65.4 60 Q63.6 62.2 62 62.2 Q60.4 62.2 58.6 60Z', '#7a0610')}`][st];
    const mouth = `<g class="bb-mouth">${mouthS}</g>`;
    const mouthO = `<g class="bb-mouthO" opacity="0">${P('M57.6 52.6 Q62 51 66.4 52.6 Q66.2 58.4 62 58.6 Q57.8 58.4 57.6 52.6Z', '#4a0404', 1.2)}${F('M58.4 53.2 Q62 52.2 65.6 53.2 L65.2 54.4 Q62 53.6 58.8 54.4Z', '#fff4e8')}</g>`;
    const eyesC = `<g class="bb-eyesC" opacity="0">${F('M49.4 36.8 H59.6 V42.4 H49.4Z M64.4 36.8 H74.6 V42.4 H64.4Z', U('SkH'))}${S('M50 40 Q54.4 42 59 39.6 M65 39.6 Q69.6 42 74 40', OL, 1.7)}</g>`;
    /* Haare vorne: wilde Strähnen + zwei Zöpfe mit Knochenperlen */
    const bangs = st === 3
      ? 'M45.6 34 Q42 22 48 16 L46 6 Q54 12 56 12 L56 2 Q62 10 64 10 L68 0 Q71 10 72 12 L80 6 Q78 14 79 18 Q83 24 78.6 34 Q76 26 70 24 Q66 30 60 26 Q54 30 50 25 Q46 28 45.6 34Z'
      : 'M45.4 34 Q42 22 49 16 Q50 10 56 12 Q60 6 66 10 Q72 8 75 14 Q82 18 78.8 34 Q76 25 70 24 Q66 30 60.6 25.6 Q54.6 30 50.4 25 Q46.4 28 45.4 34Z';
    const braid = (x, m) => { const X = d => f1(x + m * d);
      return `<g class="bb-braid">${[0, 1, 2, 3].map(i => P(`M${X(-2.6)} ${46 + i * 5} Q${X(0)} ${43.4 + i * 5} ${X(2.6)} ${46 + i * 5} Q${X(2.8)} ${49.6 + i * 5} ${X(0)} ${50.6 + i * 5} Q${X(-2.8)} ${49.6 + i * 5} ${X(-2.6)} ${46 + i * 5}Z`, U('Hr'), 1.1)).join('')}
        ${P(`M${X(-2)} 66 H${X(2)} L${X(1.6)} 71 H${X(-1.6)}Z`, '#f4ecd8', 1)}${S(`M${X(-2)} 68.4 H${X(2)}`, '#a89a80', .6)}</g>`; };
    const hairF = `<g class="bb-hairF">${CL(id + 'cHF', bangs, U('Hr'), S('M50 24 Q52 20 56 18 M60 22 Q62 16 66 14 M70 22 Q74 18 76 20', st === 3 ? '#ff6a4a' : '#d08050', .8, .35) + F('M70 12 Q82 18 79 34 Q76 25 70 24Z', '#000', .18), 1.8)}${braid(44.6, 1)}${braid(79.4, -1)}</g>`;
    const glow3 = st === 3 ? `<g class="bb-eglow"><circle cx="55" cy="39.6" r="5" fill="${U('Gl')}"/><circle cx="69" cy="39.6" r="5" fill="${U('Gl')}"/></g>` : '';
    const steam = st >= 2 ? `<g class="bb-steam" fill="#fff4ec">${[[52, 18, 0], [74, 16, .8], [63, 10, 1.6]].map(([x, y, b]) => `<circle class="bb-st" cx="${x}" cy="${y}" r="3" opacity="0" style="--d:${b}s"/>`).join('')}</g>` : '';
    const head = `<g class="bb-headW"><g class="bb-head"><g transform="translate(62 60) scale(1.1) translate(-62 -60)">${ears}${CL(id + 'cHd', skull, U('SkH'), skullIn, 2)}${warpaint}${eye(55, -1, 'bb-eyes')}${eye(69, 1, 'bb-eyes')}${glow3}${eyesC}${brows}${nose}${beard}${mouth}${mouthO}${hairF}</g></g>${steam}</g>`;

    /* ---------- Raserei-Aura (Stufe 2: Bodenglut, Stufe 3: Flammen hinter der Figur, Funken) ---------- */
    const aura = st === 3 ? `<g class="bb-aura"><ellipse cx="62" cy="96" rx="46" ry="66" fill="#200003" opacity=".35"/>${[[28, 157, 0, 1], [44, 159, .35, 1.25], [80, 159, .7, 1.2], [96, 157, .2, 1.05], [62, 160, .5, 1.4]].map(([x, y, b, s]) =>
        `<path class="bb-fl" d="M${x - 10} ${y} Q${x - 14} ${y - 26 * s} ${x - 2} ${y - 48 * s} Q${x - 2} ${y - 30 * s} ${x + 5} ${y - 26 * s} Q${x + 4} ${y - 40 * s} ${x + 10} ${y - 54 * s} Q${x + 20} ${y - 26 * s} ${x + 10} ${y}Z" fill="#1a0003" stroke="#b01008" stroke-width="1.4" opacity=".85" style="--d:${b}s"/>`).join('')}</g>` : '';
    const glowG = st >= 2 ? `<ellipse class="bb-gg" cx="62" cy="158" rx="${st === 3 ? 54 : 48}" ry="8" fill="${st === 3 ? '#3a0204' : '#8a1a0a'}" opacity="${st === 3 ? .55 : .22}"/>` : '';
    const embers = st === 3 ? `<g class="bb-emb">${[[34, 140, 0], [88, 130, .5], [46, 110, 1.1], [80, 150, 1.5], [26, 120, .8], [98, 112, 1.9]].map(([x, y, b]) => `<circle class="bb-em" cx="${x}" cy="${y}" r="1.3" fill="#ff3a1a" opacity="0" style="--d:${b}s"/>`).join('')}</g>` : '';

    const body = `${shadow(46, 'a3-sh bb-sh')}${glowG}${aura}<g class="bb-all"><g class="bb-b">${mane}${legs}<g class="bb-up">${kilt}${torso}${belt}${armL}${pelt}${head}${armR}</g></g></g>${embers}`;
    return A3.sv(body, defs);
  }
  return {J, build, PROP};
})();
SPEC_ART.barbarian = BB5.build(0); try { SPEC_ART_BASE.barbarian = SPEC_ART.barbarian; } catch(e){}
for(let st = 1; st <= 3; st++) SPEC_ART['barbarian_' + st] = BB5.build(st);

/* ======================================================================= Barbarian */
const BB5A = {L:{sh:[42, 66], el:[32, 88], gl:[35, 108], up:'.bb-armL', fo:'.bb-foreL'}, R:{sh:[82, 66], el:[94, 88], gl:[101, 104], up:'.bb-armR', fo:'.bb-foreR', wr:'.bb-wrR'}};
function bb5Pose(h, m, n, last){ const {arm, part, OUT, IN, show} = H5A, {armT, face, puff} = H5B, k = last ? 1.15 : 1, R = BB5A.R, L = BB5A.L;
  if(m === 'area'){                        // Erdspalter: hochfedern, Axt weit hinter den Kopf, mit beiden Händen in den Boden
    const D = 860;
    armT(h, R, [[null, 0, null, 0], [[88, 30], .34, 'ease-out', -75], [[108, 104], .52, IN, 150], [[108, 103], .76, null, 148], [null, 1, null, 0]], D);
    arm(h, L, [[null], [[62, 34], .34, 'ease-out'], [[84, 100], .52, IN], [[83, 100], .76], [null, 1]], D);
    part(h, '.bb-all', [62, 157], [[null], ['translateY(-9px) scaleY(1.03)', .34, 'ease-out'], ['translate(5px,3px) scale(1.05,.93)', .52, IN], ['translate(4px,2px) scale(1.03,.95)', .76], [null, 1]], D);
    part(h, '.bb-head', [62, 60], [[null], ['rotate(-7deg)', .34], ['rotate(6deg) translateY(1px)', .52], [null, 1]], D);
    face(h, 'bb', D, .3, .76, false);
    a3Later(h, D * .52, () => puff(h, 132, 156, ['#8a6a4a', '#6a5040', '#a08060'], 9, {dir:-Math.PI / 2, spread:2.6, dist:34, sz:20}));
  } else if(m === 'pierce'){                // Dornstoß: Axt waagrecht, beide Hände am Stiel, Ausfallschritt
    const D = 700;
    armT(h, R, [[null, 0, null, 0], [[82, 84], .24, 'ease-in', 90], [[122, 80], .44, OUT, 90], [[120, 80], .7, null, 90], [null, 1, null, 0]], D);
    arm(h, L, [[null], [[56, 88], .24, 'ease-in'], [[86, 82], .44, OUT], [[85, 82], .7], [null, 1]], D);
    part(h, '.bb-all', [62, 157], [[null], ['translateX(-4px) rotate(-2deg)', .24], ['translateX(11px) rotate(5deg)', .44, OUT], ['translateX(10px) rotate(4deg)', .7], [null, 1]], D);
    part(h, '.bb-head', [62, 60], [[null], ['rotate(-3deg)', .24], ['rotate(5deg)', .44], [null, 1]], D);
    show(h, '.bb-glint', [[0], [1, .42], [0, .62], [0]], D); face(h, 'bb', D, .4, .7, false);
  } else if(m === 'multi' && n % 2 === 0){  // jeder zweite Treffer: Aufwärtshieb aus der Tiefe
    const D = last ? 500 : 400;
    armT(h, R, [[null, 0, null, 0], [[110, 110], .26, 'ease-out', 140], [[114 * (k > 1 ? 1.03 : 1), 50], .54, OUT, 12 * k], [null, 1, null, 0]], D);
    arm(h, L, [[null], [[30, 84], .54], [null, 1]], D);
    part(h, '.bb-all', [62, 157], [[null], ['translateX(1px) rotate(2deg)', .26], [`translateX(${5 * k}px) rotate(${-3 * k}deg)`, .54, OUT], [null, 1]], D);
    part(h, '.bb-head', [62, 60], [[null], ['rotate(-5deg)', .54], [null, 1]], D);
  } else {                                  // Einzel / Multi ungerade: Hieb von oben (Multi kürzer, letzter etwas größer)
    const big = m === 'hit', D = last ? 560 : big ? 580 : 420, up = big ? [90, 34] : [92, 46], ua = big ? -62 : -40;
    armT(h, R, [[null, 0, null, 0], [up, .32, 'ease-out', ua * k], [[116 * (k > 1 ? 1.03 : 1), 96], .52, IN, 108 * k], [[115, 95], .7, null, 104], [null, 1, null, 0]], D);
    arm(h, L, [[null], [[30, 92], .32], [[42, 98], .52], [null, 1]], D);
    part(h, '.bb-all', [62, 157], [[null], ['translateX(-2px) rotate(-2deg)', .32], [`translateX(${7 * k}px) rotate(${5 * k}deg)`, .52, OUT], [`translateX(${6 * k}px) rotate(${4 * k}deg)`, .7], [null, 1]], D);
    part(h, '.bb-head', [62, 60], [[null], ['rotate(-5deg)', .32], ['rotate(6deg)', .52], [null, 1]], D);
    if(big || last) face(h, 'bb', D, .3, .66, false);
    show(h, '.bb-glint', [[0], [1, .5], [0, .66], [0]], D);
  }
}
function bb5Hurt(h, big){ if(h5Off() || !a3Q(h, '.bb-head')) return; const {part} = H5A, {armT, face} = H5B, k = big ? 1.5 : 1, D = big ? 520 : 400;
  part(h, '.bb-all', [62, 157], [[null], [`translateX(${-2.6 * k}px) rotate(${-2.2 * k}deg)`, .18, 'ease-out'], [`translateX(${.8 * k}px) rotate(${.6 * k}deg)`, .5], [null, 1]], D);
  part(h, '.bb-head', [62, 60], [[null], [`rotate(${-8 * k}deg)`, .2], ['rotate(2deg)', .55], [null, 1]], D);
  armT(h, BB5A.R, [[null, 0, null, 0], [[98, 96], .2, null, -10], [null, 1, null, 0]], D);
  face(h, 'bb', D, .06, .5); }
/* Ruhe A: Axt auf die Schulter legen, Nacken knacken lassen, Dampf aus der Nase */
function bb5RestA(h){ const {part} = H5A, {armT} = H5B, D = 3000;
  armT(h, BB5A.R, [[null, 0, null, 0], [[84, 84], .2, 'ease-in-out', 30], [[84, 83], .5, null, 32], [[84, 84], .72, null, 30], [null, .92, null, 0], [null, 1, null, 0]], D);
  part(h, '.bb-head', [62, 60], [[null], [null, .22], ['rotate(-9deg)', .32], ['rotate(-9deg)', .38], ['rotate(8deg)', .5], ['rotate(8deg)', .56], [null, .66], [null, 1]], D);
  part(h, '.bb-all', [62, 157], [[null], ['translateY(-1px)', .32], [null, .45], ['translateY(-1px)', .5], [null, .62], [null, 1]], D);
  a3Later(h, D * .68, () => { const g = a3Add(h, [0, 1].map(i => `<ellipse cx="${60 + i * 5}" cy="49" rx="2.6" ry="1.8" fill="#f2ece6" opacity="0"/>`).join(''), 'bb-puff', '.bb-head'); if(!g) return;
    [...g.children].forEach((c, i) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${(i ? 4 : -4)}px,3px) scale(1.3)`, opacity:.5, offset:.25}, {transform:`translate(${(i ? 12 : -12)}px,8px) scale(2.3)`, opacity:0}], {duration:1100, easing:'ease-out'}); });
    a3Kill(g, 1300); });
  return 'bbshoulder'; }
/* Ruhe B: zweimal mit der Faust auf die Brust schlagen, dann stummer Schrei nach oben */
function bb5RestB(h){ const {part, arm} = H5A, {face} = H5B, D = 2800;
  arm(h, BB5A.L, [[null], [[46, 86], .14], [[54, 78], .22, 'ease-in'], [[47, 85], .33], [[54, 78], .41, 'ease-in'], [[50, 82], .5], [null, .7], [null, 1]], D);
  part(h, '.bb-up', [62, 157], [[null], [null, .2], ['translateY(1px) scale(1.01)', .22], [null, .28], ['translateY(1px) scale(1.01)', .41], [null, .48], ['translateY(-1.6px)', .62], ['translateY(-1.6px)', .82], [null, 1]], D);
  part(h, '.bb-head', [62, 60], [[null], [null, .5], ['rotate(-8deg) translateY(-1px)', .62], ['rotate(-8deg) translateY(-1px)', .82], [null, 1]], D);
  H5A.show(h, '.bb-mouthO', [[0], [0, .58], [1, .62], [1, .82], [0, .86], [0]], D); H5A.show(h, '.bb-mouth', [[1], [1, .58], [0, .62], [0, .82], [1, .86], [1]], D);
  [.22, .41].forEach(o => a3Later(h, D * o, () => { const g = a3Add(h, `<path d="M57 74 L53 70 M59 70 L58 66 M64 72 L66 68" stroke="#fff3d0" stroke-width="1.6" stroke-linecap="round"/>`);
    if(g){ g.animate([{opacity:0}, {opacity:.9, offset:.15}, {opacity:0}], {duration:300}); a3Kill(g, 320); } }));
  a3Later(h, D * .62, () => { const p = a3Pos(h, 62, 40); AX.icon(h, '<svg viewBox="-30 -30 60 60" width="56" height="56"><g fill="none" stroke="#ffe2c0" stroke-width="2.4" stroke-linecap="round" opacity=".8"><path d="M-12-8Q-18 0-12 8"/><path d="M12-8Q18 0 12 8"/><path d="M-19-14Q-27 0-19 14"/><path d="M19-14Q27 0 19 14"/></g></svg>',
    [{transform:'scale(.5)', opacity:0}, {transform:'scale(1)', opacity:.8, offset:.3}, {transform:'scale(1.4)', opacity:0}], 600, {dx:p.dx, dy:p.dy, z:27}); });
  return 'bbchest'; }

/* ---------- Einhaengen ---------- */
H5A.hook('barbarian', bb5Pose); H5HURT.barbarian = bb5Hurt; h5Rest('barbarian', [bb5RestA, bb5RestB]);
DEATH_STYLE.barbarian = 'a5barb';
/* Beim Tod springt das Modell von der Wutstufe aufs Grundmodell: kein Ueberblenden (krSwapFx), sonst liegt das alte Modell ueber dem Zerfall */
try { const _ks = krSwapFx; krSwapFx = function(spr, old){ const el = spr && spr.closest('.unit'), h = el && heroList().find(x => x.el === el);
  if(h && h.dead){ try { old && old.remove(); } catch(e){} return; } return _ks.apply(this, arguments); }; } catch(e){}
/* Tod a5barb: kniet nieder, die Axt faellt und bleibt wie ein Grabmal im Boden stecken, der Koerper glueht auf und zerfaellt zu Asche */
{ const {OL, P, F, S, gl, spark, rnd, f1} = H5, {G, SPL, nc, ground, rise} = H5D, SM = a3Smil, ST = a3SmilT;
  /* ---------- a5barb ---------- */
  { const A = BB5.PROP, a = 172, ra = a * Math.PI / 180, dir = [Math.sin(ra), -Math.cos(ra)], HX = 100, HY = 151.4, gx = f1(HX - 64 * dir[0]), gy = f1(HY - 64 * dir[1]);
    const axe = `<g clip-path="url(#bbdG)"><g transform="translate(101 104)">${ST('translate', `101 104;${f1((101 + +gx) / 2 + 6)} ${f1(Math.min(104, +gy) - 10)};${gx} ${gy};${gx} ${gy}`, .62, .42, ' keyTimes="0;.35;.88;1"' + SPL(3, '.5 0 .8 .6'))}
      <g transform="rotate(9)">${ST('rotate', `9;70;${a + 4};${a - 3};${a}`, .9, .42, ' keyTimes="0;.35;.62;.8;1"')}${nc(A.axe)}</g></g></g>`;
    const thunk = `<g opacity="0">${SM('opacity', '0;1;0', .35, 1.02)}${[-1, 1].map(m => `<path d="M${HX + m * 5} 156 l${m * 7} -4 M${HX + m * 3} 154 l${m * 4} -7" stroke="#d8c8a8" stroke-width="1.4" stroke-linecap="round"/>`).join('')}</g>`
      + [...Array(6)].map((_, i) => rise(HX + (i - 2.5) * 4, 155, '#a89070', 1.02 + i * .02, .6, (i - 2.5) * 5, -8, 1.4, 4, .55)).join('');
    let ash = ''; for(let i = 0; i < 26; i++){ const x = 40 + rnd(i, 1) * 44, y = 40 + rnd(i, 2) * 110, b = 1.35 + rnd(i, 3) * .9, hot = i % 3 === 0;
      ash += rise(x, y, hot ? '#ffb03a' : '#4a4040', b, 1 + rnd(i, 4) * .6, (rnd(i, 5) - .3) * 18, -20 - rnd(i, 6) * 30, hot ? 1 : 1.4, hot ? 1.6 : 3, hot ? .95 : .6); }
    const pile = `<g opacity="0">${SM('opacity', '0;1', .5, 1.7)}<g transform="translate(62 156)"><g transform="scale(1 0)">${ST('scale', '1 0;1 1', .7, 1.7, SPL(1, '.2 .7 .4 1'))}
      ${P('M-26 2 Q-24 -6 -14 -8 Q-6 -14 4 -11 Q14 -12 20 -6 Q28 -3 27 2Z', '#3a3030', 1.6)}${F('M-18 -4 Q-6 -10 6 -8 Q14 -8 18 -4', '#5a4a44', .7)}
      ${[[-12, -4], [-2, -8], [8, -6], [16, -2], [-20, 0]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#ff8a2a" opacity=".2"><animate attributeName="opacity" values=".15;.95;.15" dur="${1.6 + i * .3}s" begin="${2 + i * .2}s" repeatCount="indefinite"/></circle>`).join('')}</g></g></g>`;
    const wisp = `<path d="M60 146 Q56 138 61 132 Q66 126 61 118" stroke="#8a8080" stroke-width="2" fill="none" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;.35;0" dur="3.4s" begin="2.6s" repeatCount="indefinite"/>${`<animateTransform attributeName="transform" type="translate" values="0 0;2 -14" dur="3.4s" begin="2.6s" repeatCount="indefinite"/>`}</path>`;
    const pelt = `<g opacity="0">${SM('opacity', '0;1', .3, 1.75)}<g transform="translate(-4 84) rotate(-6)">${nc(A.pelt)}</g></g>`;
    DEATH_PROPS.a5barb = {b:G(`<ellipse cx="62" cy="157" rx="30" ry="4" fill="#ff5a1a" opacity="0">${SM('opacity', '0;.35;.12', 1.4, 1.2)}</ellipse>`), f:`<defs>${A.defs}${ground('bbdG')}</defs>` + G(pelt + pile + axe + thunk + ash + wisp)}; }
}
/* Klaenge: Tod a5barb, Ruhe bbshoulder (Axt an die Schulter) / bbchest (Brust schlagen) */
{ const {kit, osc, gainEnv, decayEnv, lp, bp, noiseSrc, hz} = HSND5;
Object.assign(HSND5.DEATH, {
    a5barb(c, g, t){ const K = kit(c, g);
      K.chirp(t + .05, 150, 90, .35, .03, 'triangle'); K.thud(t + .62, .22, 90);
      K.thud(t + 1.02, .4, 140); K.nz(t + 1.02, 500, 1, .12, .05); K.ring(t + 1.03, [210, 470], .012, .2);
      for(let i = 0; i < 16; i++) K.nz(t + 1.3 + i * .07 + Math.random() * .05, 900 + Math.random() * 500, 2, .03, .012);
      K.swell(t + 1.35, 300, 900, 1.2, .03); K.swell(t + 2.2, 500, 260, 1.1, .02); K.hum(t + 2.3, 98, 1.2, .01); },
});
Object.assign(HSND5.IDLE, {
    bbshoulder(c, g, t){ const K = kit(c, g); K.nz(t + .55, 400, .8, .12, .03, 'lp'); K.thud(t + .62, .08, 130); [.98, 1.48].forEach(d => K.nz(t + d, 1100, 3, .02, .02)); K.swell(t + 2.05, 900, 500, .5, .02); },
    bbchest(c, g, t){ const K = kit(c, g); [.62, 1.15].forEach(d => K.thud(t + d, .22, 95)); K.swell(t + 1.7, 260, 180, .6, .03, .6); K.chirp(t + 1.72, 130, 100, .5, .012, 'triangle'); },
});
}
