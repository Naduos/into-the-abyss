/* Acolyte v3: Stufen 0/1 wie v2; Stufen 2/3 nach dem alten Modell (Gesicht füllt die Öffnung, glühende Mandelaugen ohne Ring, dicke Gesichtstentakel, Stufe 3 große Rückententakel-Bögen), düster und matt. */
/* === Cthulhu's Acolyte v2 (16.12.): düster und matt, Grundlage altes Modell (spitze Kapuze, Kutte mit Zackensaum, Pentagramm-Amulett, Gürtel mit Schädel-Amulett und Phiole). Ab Stufe 0 böse: Gesicht im Kapuzenschatten, eingefallene Wangen, fanatisch aufgerissene Augen mit Stecknadel-Pupillen, Kultmal auf der Stirn, blutrote Stola mit Runen, Ritualdolch. Alte Notiz v1:: fünf Stufen derselben Figur (SPEC_ART.acolyte_0..4, Stufe = corruptStage).
   Immer gleich: pflaumenfarbene Kutte mit Goldborte, Schal, Messing-Amulett mit Ältestenzeichen, Gürtel mit Knochen-Amulett und Phiole,
   verbotenes Buch in der linken Hand (Auge auf dem Einband). Was sich steigert:
   0 junger Kultist, menschliche Augen, Buch mit Kette und Schloss verschlossen, Auge zu.
   1 Augen leuchten grün, Adern an den Schläfen, Schloss gesprungen, Auge halb offen, grüne Fingerspitzen, Runen an der Borte glimmen.
   2 Haut fahl-lila, Augen ganz grün, drei kleine Gesichtstentakel, Finger werden zu Tentakeln, Tentakelspitzen unter dem Saum, Schleimtropfen.
   3 Haut violett, Kopf größer, fünf Gesichtstentakel, Hände als Tentakelbündel, zwei große Rückententakel, Bodensiegel, Buchauge weit offen.
   4 Kapuze zerrissen, Cthulhu-Kopf mit vier Augen, lange Gesichtstentakel, kleine Hautflügel, viele Tentakel, Buch schwebt offen mit leuchtenden Seiten.
   Drehpunkte: Wippen 62/157, Kopf 62/76, Schulter L 44/74, Ellbogen L 36/96, Schulter R 80/74, Ellbogen R 89/96. === */
const AC5 = (() => {
  const {OL, f1, P, F, S, limb, lg, rg, CL, shadow, rnd} = H5;
  const gl = (d, op = .5, w = 1) => S(d, '#c8b0c8', w, op * .3), spark = () => '';
  const J = {head:[62, 76], shL:[44, 74], elL:[36, 96], haL:[37, 116], shR:[80, 74], elR:[89, 96], haR:[93, 116]};
  const GL = '#5aff9a', GLD = '#1a8a4a';
  const SKIN = [['#a8968e', '#54403e'], ['#a09490', '#4e4044'], ['#b0a0b6', '#5a4866'], ['#9878a8', '#46285c'], ['#74428a', '#2a0e3e']];
  const tw = (P0, P1, P2, P3, w0, w1) => A3.taper(P0, P1, P2, w0, w1, P3);
  /* Tentakel mit Saugnäpfen und Glanz; Hülle schwingt per CSS um den Ansatz */
  function tn(id, pts, w0, o = {}){
    const [p0, p1, p2, p3] = pts, side = o.side || 1, n = o.cups == null ? 4 : o.cups, w1 = o.w1 || 1;
    const bz = t => { const u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); };
    const nrm = t => { const a = bz(Math.max(0, t - .01)), b = bz(Math.min(1, t + .01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    let cups = ''; for(let i = 0; i < n; i++){ const t = .22 + i * (.56 / Math.max(1, n - 1)), q = bz(t), nn = nrm(t), w = (w0 * (1 - t) + w1 * t) / 2 * .62, r = Math.max(.5, w * .42);
      cups += `<ellipse cx="${f1(q[0] + nn[0] * side * w)}" cy="${f1(q[1] + nn[1] * side * w)}" rx="${f1(r)}" ry="${f1(r * .8)}" fill="#c8a0c4" stroke="${OL}" stroke-width=".4" opacity=".7"/>`; }
    const hl = [.1, .3, .5, .68].map(t => { const q = bz(t), nn = nrm(t), w = (w0 * (1 - t) + w1 * t) / 2 * .5; return f1(q[0] - nn[0] * side * w) + ' ' + f1(q[1] - nn[1] * side * w); }).join(' L');
    const tip = o.glow ? `<circle cx="${f1(p3[0])}" cy="${f1(p3[1])}" r="${f1(w1 * .9 + .6)}" fill="${GL}" opacity=".8" style="filter:drop-shadow(0 0 1.6px ${GL})"/>` : '';
    return `<g class="ac5-tw ${o.cls || ''}" style="transform-origin:${f1(p0[0])}px ${f1(p0[1])}px;--a:${o.sway == null ? 5 : o.sway}deg;--t:${o.dur || 5}s;--d:${-(o.beg || 0)}s">
      <path d="${tw(p0, p1, p2, p3, w0, w1)}" fill="url(#${id}T)" stroke="${OL}" stroke-width="${o.ol || 1.6}" stroke-linejoin="round"/>${cups}
      <path d="M${hl}" stroke="#fff" stroke-width=".8" fill="none" opacity=".3" stroke-linecap="round"/>${tip}</g>`; }

  function build(st){
    const id = 'ac5' + st, U = s => `url(#${id}${s})`, sk = SKIN[st];
    const defs = lg(id + 'R', [[0, '#4e2e48'], [.5, '#2e1a2c'], [1, '#120810']]) + lg(id + 'Rd', [[0, '#2e1a2c'], [1, '#0a040a']]) + lg(id + 'Sh', [[0, '#442840'], [1, '#160a16']])
      + lg(id + 'U', [[0, '#6e604c'], [.5, '#4a3e30'], [1, '#221a12']]) + lg(id + 'K', [[0, sk[0]], [1, sk[1]]]) + rg(id + 'KH', [[0, sk[0]], [1, sk[1]]], .45, .55, .8)
      + lg(id + 'T', [[0, '#9a6aaa'], [.5, '#5e2e70'], [1, '#2a0e36']], 1, 0) + lg(id + 'Go', [[0, '#b8985a'], [.5, '#7a5e2a'], [1, '#2e200a']]) + lg(id + 'Bl', [[0, '#6a1a22'], [1, '#22060a']]) + lg(id + 'Hs', [[0, '#000', .9], [1, '#000', 0]])
      + lg(id + 'Bk', [[0, '#3e5a4a'], [.5, '#20342a'], [1, '#0c1410']]) + lg(id + 'Pg', [[0, '#fffbe8'], [1, '#d8cca8']]) + lg(id + 'W', [[0, '#7a3a8a'], [1, '#2a0a34']])
      + rg(id + 'G', [[0, GL, .75], [.5, GL, .25], [1, GL, 0]], .5, .5, .5) + rg(id + 'Ey', [[0, '#ffffff'], [.35, '#c8ffd8'], [.7, GL], [1, GLD]], .5, .45, .6)
      + rg(id + 'Ir', [[0, '#d8a880'], [.6, '#6a3a1a'], [1, '#2a1006']], .5, .3, .75) + rg(id + 'IrG', [[0, '#e8fff0'], [.5, GL], [1, '#0a5a2a']], .5, .35, .7);

    /* ---------- Hinten: Bodensiegel, Flügel, Rückententakel ---------- */
    const sigil = st >= 3 ? `<g class="ac5-sig" opacity="${st === 4 ? .75 : .5}"><ellipse cx="62" cy="157" rx="${st === 4 ? 56 : 48}" ry="8" fill="none" stroke="${GL}" stroke-width="1.2" style="filter:drop-shadow(0 0 2px ${GL})"/>
      <ellipse cx="62" cy="157" rx="${st === 4 ? 46 : 39}" ry="6.2" fill="none" stroke="${GL}" stroke-width=".7" stroke-dasharray="3 2.4"/>${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3, r = st === 4 ? 51 : 43.6; return `<circle cx="${f1(62 + Math.cos(a) * r)}" cy="${f1(157 + Math.sin(a) * r * .15)}" r="1.2" fill="${GL}"/>`; }).join('')}</g>` : '';
    const aura = st >= 1 ? `<ellipse class="ac5-aura" cx="62" cy="150" rx="${[0, 34, 40, 48, 58][st]}" ry="${[0, 8, 10, 12, 16][st]}" fill="${U('G')}" opacity="${[0, .25, .35, .45, .6][st]}"/>` : '';
    const wing = m => { const X = d => f1(62 + m * d);
      return `<g class="ac5-wing" style="transform-origin:${X(14)}px 72px;--m:${m}">${P(`M${X(14)} 74 Q${X(28)} 44 ${X(52)} 30 Q${X(56)} 44 ${X(60)} 52 Q${X(52)} 54 ${X(50)} 62 Q${X(44)} 62 ${X(40)} 70 Q${X(32)} 70 ${X(26)} 80Z`, U('W'), 1.8)}
        ${S(`M${X(14)} 74 L${X(52)} 30 M${X(20)} 72 L${X(60)} 52 M${X(22)} 74 L${X(50)} 62 M${X(24)} 76 L${X(40)} 70`, '#1a0420', 1.1, .8)}${S(`M${X(30)} 46 Q${X(40)} 38 ${X(50)} 33`, GL, .8, .5)}</g>`; };
    const wings = '';
    const back = st === 3 ? tn(id, [[48, 86], [22, 80], [12, 58], [24, 36]], 8.4, {cls:'ac5-tb', side:-1, sway:5, dur:5.6, cups:4}) + tn(id, [[76, 86], [102, 80], [112, 58], [100, 36]], 8.4, {cls:'ac5-tb', side:1, sway:-5, dur:6, beg:1.2, cups:4})
      : st === 4 ? tn(id, [[48, 86], [18, 84], [-4, 56], [12, 24]], 8.6, {cls:'ac5-tb', side:-1, sway:5, dur:6.4, cups:5, glow:1}) + tn(id, [[76, 86], [106, 84], [128, 56], [112, 24]], 8.6, {cls:'ac5-tb', side:1, sway:-5, dur:6.8, beg:1, cups:5, glow:1})
        + tn(id, [[46, 70], [30, 50], [24, 30], [40, 14]], 6.4, {cls:'ac5-tb', side:-1, sway:4, dur:6, beg:.3, cups:4}) + tn(id, [[78, 70], [94, 50], [100, 30], [84, 14]], 6.4, {cls:'ac5-tb', side:1, sway:-4, dur:6.2, beg:1.5, cups:4})
        + tn(id, [[50, 100], [26, 104], [6, 104], [2, 86]], 6.4, {cls:'ac5-tb', side:1, sway:-6, dur:5.4, beg:.6}) + tn(id, [[74, 100], [98, 104], [118, 104], [122, 86]], 6.4, {cls:'ac5-tb', side:-1, sway:6, dur:5.8, beg:2})
      : '';
    /* Tentakelspitzen unter dem Saum (ab Stufe 2) */
    const hemT = st >= 3 ? [[34, 146, -1, 10 + st * 3], [50, 150, -1, 7 + st * 2], [76, 150, 1, 7 + st * 2], [90, 146, 1, 10 + st * 3]].slice(st === 3 ? 1 : 0, st === 3 ? 3 : 4)
      .map(([x, y, m, L], i) => tn(id, [[x, y], [x + m * L * .4, y + 6], [x + m * L * .9, y + 8], [x + m * L, y + 2]], 4.6 + st * .4, {cls:'ac5-tg', side:-m, cups:2, sway:m * 6, dur:4.6, beg:i * .7, w1:.8, ol:1.3})).join('') : '';

    /* ---------- Kutte ---------- */
    let hem = ''; for(let i = 0; i <= 15; i++){ const x = 23 + i * 5.2 + (rnd(i, 3) - .5) * 1.6, y = (i % 2 ? 146 : 152) + rnd(i, 1) * (st >= 3 ? 6 : 3); hem += ` L${f1(x)} ${f1(y)}`; }
    const robeD = `M42 70 Q33 80 31 98 Q28 124 22 150${hem} Q96 124 93 98 Q91 80 82 70Z`;
    const trim = S(`M23.6 149${hem.replace(/L(\S+) (\S+)/g, (m, x, y) => `L${x} ${f1(+y - 3.4)}`)}`, U('Go'), 1.6, .95);
    const runes = st >= 1 ? `<g class="ac5-runes">${[30, 41, 52, 72, 83, 94].map((x, i) => `<path d="M${x} ${142 + (i % 2) * 2} l1.6 -3 l1.6 3 M${x + 1.6} ${139 + (i % 2) * 2} v-2" stroke="${GL}" stroke-width=".9" fill="none" opacity="${[0, .5, .65, .8, 1][st]}" style="filter:drop-shadow(0 0 1.4px ${GL})"/>`).join('')}</g>` : '';
    const robe = CL(id + 'cR', robeD, U('R'), F('M82 70 Q91 80 93 98 Q96 124 100 148 L104 160 H80 Q84 120 78 90Z', '#000', .28) + S('M40 106 Q36 124 33 142 M84 106 Q88 124 91 142 M46 96 Q44 120 42 146', '#1e0f1c', 1.2, .45)
      + gl('M38 84 Q34 100 33 118', .25, 1.6) + trim + runes + (st >= 2 ? [[44, 150], [70, 152], [86, 149]].map(([x, y], i) => `<path class="ac5-drip" d="M${x} ${y} q-1.6 4 0 6 q1.6 -2 0 -6Z" fill="#7a3a8a" stroke="${OL}" stroke-width=".5" style="--d:${i * .9}s"/>`).join('') : ''), 2.4);
    let uh = ''; for(let i = 0; i <= 5; i++){ uh += ` L${f1(50 + i * 4.8)} ${f1(i % 2 ? 148 : 153 + rnd(i, 5) * 2)}`; }
    const under = CL(id + 'cU', `M55 104 Q53 128 50 151${uh} Q71 128 69 104Z`, U('U'), S('M58 112 Q57 130 56 148 M65 112 Q66 130 67 148', '#4a3826', 1.1, .7) + gl('M57 108 Q56 120 56 132', .35, 1), 1.8);
    const stole = [[54, 50.6, -1], [70, 73.4, 1]].map(([x, x2, m]) => P(`M${x - 3} 76 L${x + 3} 76 L${x2 + 3.4} 126 L${x2} 130 L${x2 - 3.4} 126Z`, U('Bl'), 1.3) + S(`M${f1(x + (x2 - x) * .45 - 1.4)} 98 l1.4 -2.4 l1.4 2.4 M${f1(x + (x2 - x) * .7 - 1.4)} 110 h2.8 M${f1(x + (x2 - x) * .7)} 108.6 v2.8`, st ? GL : '#a08048', .8, st ? .7 : .8)).join('');
    const belt = P('M37 100 Q62 107 87 100 L87 106 Q62 113 37 106Z', '#5a3a24', 1.6) + S('M39 103 Q62 109.5 85 103', '#8a6a4a', .8, .6)
      + P('M58.5 103.4 H65.5 V110.2 H58.5Z', U('Go'), 1.2) + P('M60.5 105.4 H63.5 V108.2 H60.5Z', '#5a3a24', .6)
      + `<g class="ac5-charm">${S('M46 107 Q45 112 46 116', '#3a2618', 1.2)}${P('M42.4 116 H49.6 L48.8 120 Q46 122 43.2 120Z', '#e8dcc0', 1)}${F('M44.4 117.4 h1 v1 h-1Z M46.6 117.4 h1 v1 h-1Z', '#3a2618')}</g>`
      + `<g class="ac5-vial">${S('M78 107 Q79 111 79 114', '#3a2618', 1.2)}${P('M77.4 114 H80.6 V116 Q83.6 117.6 83.6 121 Q83.6 125 79 125 Q74.4 125 74.4 121 Q74.4 117.6 77.4 116Z', '#d8f0e8', 1)}${F('M75.2 121 Q79 119.4 82.8 121 Q82.6 124.2 79 124.2 Q75.4 124.2 75.2 121Z', GL, .85)}${gl('M76 119 Q76.4 117.6 77.6 117', .8, .7)}</g>`;
    let shh = ''; for(let i = 0; i <= 10; i++){ shh += ` L${f1(89 - i * 5.4)} ${f1(i % 2 ? 90 + rnd(i, 7) * 2 : 96 + rnd(i, 8) * 3)}`; }
    const shawl = CL(id + 'cS', `M37 72 Q62 64 87 72 Q92 82 89 91${shh} Q32 82 37 72Z`, U('Sh'), S('M44 78 Q46 86 44 92 M80 78 Q78 86 80 92 M62 76 V86', '#1e0f1c', 1.1, .5) + gl('M42 73 Q52 69 60 68.6', .4, 1.2)
      + S(`M89 91${shh.replace(/L(\S+) (\S+)/g, (m, x, y) => `L${x} ${f1(+y - 2.4)}`)}`, U('Go'), 1.2, .9), 2.2);

    /* ---------- Amulett: Messingring mit Ältestenzeichen ---------- */
    const gOp = [0, .35, .45, .6, .75][st];
    const amulet = `${S('M52 75 Q55 84 62 88 Q69 84 72 75', '#a0701a', 1.2)}<g class="ac5-amu" transform="translate(62 93)"><circle class="ac5-amg" r="12" fill="${U('G')}" opacity="${gOp}"/>
      <circle r="7" fill="#1e1020" stroke="${OL}" stroke-width="2.2"/><circle r="7" fill="none" stroke="${U('Go')}" stroke-width="1.8"/>
      <path class="ac5-sign" d="M0 -4.8 L2.8 3.9 L-4.6 -1.5 H4.6 L-2.8 3.9Z" stroke="${st ? '#8affb8' : '#a08048'}" stroke-width=".9" fill="none" stroke-linejoin="round"${st ? ` style="filter:drop-shadow(0 0 1.4px ${GL})"` : ''}/>
      ${gl('M-5 -3 Q-3.6 -5.4 -1 -6', .55, .8)}</g>`;

    /* ---------- Rechter Arm: Hand verwandelt sich ---------- */
    const sleeveR = CL(id + 'cAR', 'M81 74 Q94 82 99 98 Q101 106 102 113 L98 112 L95 115 L91 112 L87 114 Q86 100 78 90Z', U('R'), F('M90 80 Q98 92 100 112 L102 113 Q101 100 94 84Z', '#000', .25) + S('M87 113.4 L91 111.6 L95 114.6 L98 111.6 L102 112.6', U('Go'), 1.2, .9) + gl('M84 80 Q90 86 92 94', .3, 1.1), 2.2);
    const sleeveL = CL(id + 'cAL', 'M43 74 Q30 82 25 98 Q23 106 22 113 L26 112 L29 115 L33 112 L37 114 Q38 100 46 90Z', U('R'), F('M30 84 Q26 96 25 110 L22 113 Q24 98 32 84Z', '#000', .2) + S('M22 112.6 L26 111.6 L29 114.6 L33 111.6 L37 113.4', U('Go'), 1.2, .9) + gl('M38 79 Q32 86 30 96', .3, 1.1), 2.2);
    const hand = (x, y, m, cid) => CL(cid, `M${x - 5.4} ${y - 2} Q${x - 6} ${y + 4} ${x - 4.6} ${y + 7.6} Q${x - 3.6} ${y + 9} ${x - 2.4} ${y + 7.8} Q${x - 1.2} ${y + 9.6} ${x + .2} ${y + 8.2} Q${x + 1.6} ${y + 9.4} ${x + 2.8} ${y + 7.6} Q${x + 4.4} ${y + 8.4} ${x + 5} ${y + 6} Q${x + 6} ${y + 2} ${x + 5.6} ${y - 2}Z`, U('K'),
      S(`M${x - 2.4} ${y + 4.6} V${y + 7.6} M${x + .2} ${y + 5} V${y + 8} M${x + 2.8} ${y + 4.6} V${y + 7.4}`, '#000', .6, .3) + gl(`M${x - 3.6} ${y} Q${x - 4} ${y + 3} ${x - 3.4} ${y + 5}`, .45, .8), 1.5)
      + P(`M${x + m * 5} ${y + 1} Q${x + m * 7.6} ${y + 3} ${x + m * 6.4} ${y + 6} Q${x + m * 5} ${y + 5.4} ${x + m * 4.4} ${y + 3.6}Z`, U('K'), 1.1)
      + (st === 1 ? [-2.4, .2, 2.8].map(dx => `<circle cx="${f1(x + dx)}" cy="${f1(y + 8.6)}" r=".9" fill="${GL}" style="filter:drop-shadow(0 0 1.4px ${GL})"/>`).join('') : '');
    const fingers = (x, y, m, L) => [-1, 0, 1].map((k, i) => tn(id, [[x + k * 2.6, y + 4], [x + k * 3.6, y + 4 + L * .4], [x + k * 2.4 + m * 2, y + 4 + L * .75], [x + k * 4.6 - m * 2, y + 4 + L]], 2.6, {cls:'ac5-tf2', side:k || 1, cups:0, w1:.5, ol:1, sway:6, dur:3.6, beg:i * .5})).join('');
    const cluster = (x, y, m, L) => [[-1, 1], [0, 1.15], [1, .9], [m * 1.6, .8]].map(([k, s], i) => tn(id, [[x + k * 2.6, y], [x + k * 5, y + L * s * .4], [x + k * 7 + m * 3, y + L * s * .72], [x + k * 9 - m * 2, y + L * s]], 4.6, {cls:'ac5-tf2', side:k >= 0 ? -1 : 1, cups:2, w1:.7, ol:1.3, sway:7, dur:4.2, beg:i * .6, glow:st === 4 && i === 1})).join('');
    const handR = st <= 1 ? hand(J.haR[0], J.haR[1], 1, id + 'cHR') : st === 2 ? hand(J.haR[0], J.haR[1], 1, id + 'cHR') + fingers(J.haR[0], J.haR[1] + 3, -1, 13)
      : `<ellipse cx="${J.haR[0] + 1}" cy="${J.haR[1] - 2}" rx="6" ry="3" fill="#2a1626" stroke="${OL}" stroke-width="1.2"/>` + cluster(J.haR[0] + 1, J.haR[1] - 1, -1, st === 4 ? 30 : 24);
    const armR = `<g class="ac5-armRW"><g class="ac5-armR">${sleeveR}<g class="ac5-foreR">${handR}</g></g></g>`;

    /* ---------- Linker Arm mit dem verbotenen Buch ---------- */
    /* Ritualdolch (Athame) in der linken Hand, Spitze nach unten; ab Stufe 3 von Tentakeln verschluckt */
    const athame = `<g class="ac5-book" transform="translate(${J.haL[0]} ${J.haL[1] - 1}) rotate(8)">
      ${P('M-1.6 -9 H1.6 L1.4 -2 H-1.4Z', '#1a0e14', 1)}<circle cy="-10.4" r="1.8" fill="${U('Go')}" stroke="${OL}" stroke-width=".7"/>
      ${P('M-4.6 -.6 Q0 1.2 4.6 -.6 L4 1.6 Q0 3 -4 1.6Z', U('Go'), 1)}
      ${P('M-2.4 2 Q-3.6 9 -1.4 15 Q0 20 0 24 Q1.6 18 2.6 13 Q3.4 7 2.4 2Z', '#8a8e96', 1.2)}${F('M0 2 Q1.4 10 0 24 Q1.6 18 2.6 13 Q3.4 7 2.4 2Z', '#2a2e36', .55)}
      ${st ? `<path d="M-1.2 5 Q-2 11 -.4 17" stroke="${GL}" stroke-width=".7" fill="none" opacity="${[0, .5, .7][st] || 0}"/>` : F('M-.8 14 l1.2 1 l-.6 2Z', '#5a0a10', .9)}
      <circle class="ac5-beg" cy="-10.4" r="3.4" fill="${U('G')}" opacity="${st ? .5 : 0}"/></g>`;
    const handL = st <= 1 ? hand(J.haL[0], J.haL[1] - 2, -1, id + 'cHL') : st === 2 ? hand(J.haL[0], J.haL[1] - 2, -1, id + 'cHL') + fingers(J.haL[0], J.haL[1] + 1, 1, 9)
      : `<ellipse cx="${J.haL[0] - 1}" cy="${J.haL[1] - 3}" rx="6" ry="3" fill="#2a1626" stroke="${OL}" stroke-width="1.2"/>` + cluster(J.haL[0] - 1, J.haL[1] - 2, 1, st === 4 ? 24 : 18);
    const armL = `<g class="ac5-armLW"><g class="ac5-armL">${sleeveL}<g class="ac5-foreL">${st <= 2 ? athame : ''}${handL}</g></g></g>`;

    /* ---------- Kopf ---------- */
    const hoodO = ['M62 30 Q72 29 78 35 Q85 45 85 60 Q85 72 81 79 Q72 84 62 83 Q52 84 43 79 Q39 72 39 60 Q39 45 46 35 Q52 29 62 30Z',
      'M62 30 Q72 29 78 35 Q85 45 85 60 Q85 72 81 79 Q72 84 62 83 Q52 84 43 79 Q39 72 39 60 Q39 45 46 35 Q52 29 62 30Z',
      'M62 26 Q73 25 80 32 Q88 43 88 59 Q88 72 83 80 Q72 85 62 84 Q52 85 41 80 Q36 72 36 59 Q36 43 44 32 Q51 25 62 26Z',
      'M62 20 Q75 19 83 28 Q92 40 92 58 Q92 72 86 80 L82 76 L80 82 Q72 85 62 84 Q52 85 44 82 L42 76 L38 80 Q32 72 32 58 Q32 40 41 28 Q49 19 62 20Z',
      'M62 14 Q78 13 87 24 Q97 38 97 58 Q97 74 90 82 L85 77 L83 84 Q72 87 62 86 Q52 87 41 84 L39 77 L34 82 Q27 74 27 58 Q27 38 37 24 Q46 13 62 14Z'][st];
    const openD = ['M62 40 Q74 41 75 56 Q75 70 69 78 Q62 81 55 78 Q49 70 49 56 Q50 41 62 40Z', 'M62 40 Q74 41 75 56 Q75 70 69 78 Q62 81 55 78 Q49 70 49 56 Q50 41 62 40Z',
      'M62 36 Q76 37 77.6 54 Q77.6 70 70 78 Q62 81 54 78 Q46.4 70 46.4 54 Q48 37 62 36Z', 'M62 31 Q78 32 80 52 Q80 69 71 78 Q62 81 53 78 Q44 69 44 52 Q46 32 62 31Z', 'M62 26 Q80 27 83 50 Q83 68 73 78 Q62 82 51 78 Q41 68 41 50 Q44 27 62 26Z'][st];
    const tip = ['M60 31 Q65 22 74 24 Q69 26 67 33Z', 'M60 31 Q65 22 74 24 Q69 26 67 33Z', 'M60 27 Q66 16 77 18 Q71 21 69 29Z', 'M60 21 Q67 7 80 10 Q73 13 71 22Z', 'M60 15 Q68 0 84 4 Q75 7 72 16Z'][st];
    const eyeH = (x, m) => { const X = d => f1(x + m * d);
      if(st <= 1) return `<g class="ac5-eye"><ellipse cx="${X(.2)}" cy="58.6" rx="4.6" ry="3.2" fill="#1a0e14" opacity=".55"/>
        <path d="M${X(-3.4)} 58.6 Q${X(0)} 55.4 ${X(3.6)} 58.2 Q${X(.2)} 61.4 ${X(-3.4)} 58.6Z" fill="${st ? '#d8e8d8' : '#d8d0c4'}"/>
        <circle cx="${X(.2)}" cy="58.4" r="${st ? 1.3 : 1}" fill="${st ? GL : '#c8b870'}"${st ? ` style="filter:drop-shadow(0 0 1.6px ${GL})"` : ''}/><circle cx="${X(.2)}" cy="58.4" r=".45" fill="#000"/>
        <path d="M${X(-3.8)} 58.2 Q${X(0)} 54.8 ${X(4)} 57.6" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round"/>${S(`M${X(-2.8)} 61.6 Q${X(.4)} 62.8 ${X(3.2)} 61.2`, '#3a2228', .8, .7)}</g>`;
      const r = st === 2 ? 2.6 : 3.2, y = st === 2 ? 57.4 : st === 3 ? 55.2 : 52;
      if(st === 4) return `<g class="ac5-eye"><ellipse class="ac5-eg" cx="${X(.2)}" cy="${y}" rx="${r}" ry="${f1(r * .72)}" fill="${U('Ey')}" stroke="${OL}" stroke-width="1" style="filter:drop-shadow(0 0 2px ${GL})"/><ellipse cx="${X(.2)}" cy="${y}" rx=".6" ry="${f1(r * .5)}" fill="#0a2a14" opacity=".7"/></g>`;
      const w = st === 2 ? 3.4 : 3.8;
      return `<g class="ac5-eye"><path class="ac5-eg" d="M${X(-w)} ${y} Q${X(0)} ${f1(y - 2.6)} ${X(w)} ${f1(y - .6)} Q${X(.4)} ${f1(y + 2)} ${X(-w)} ${y}Z" fill="${GL}" style="filter:drop-shadow(0 0 2.2px ${GL})"/><path d="M${X(-w * .5)} ${f1(y - .5)} Q${X(.2)} ${f1(y - 1.6)} ${X(w * .6)} ${f1(y - .8)}" stroke="#e8fff0" stroke-width=".7" fill="none" opacity=".8"/></g>`; };
    const brows = st <= 1 ? S('M51 53.6 Q55 53.2 59.4 55.6 M64.6 55.6 Q69 53.2 73 53.6', '#1a0c10', 1.8) : st === 2 ? S('M51.4 54 Q55 52.6 59 54.4 M65 54.4 Q69 52.6 72.6 54', sk[1], 1.4, .8) : S('M49.6 51.4 Q55 49.4 59.6 52 M64.4 52 Q69 49.4 74.4 51.4', '#2a1236', 1.8, .85);
    const veins = st === 1 ? S('M50.4 56 q-1.4 1.6 -.6 3.4 M73.6 56 q1.4 1.6 .6 3.4 M60 46 q-1 2 0 4', GL, .6, .6) : st === 2 ? S('M50 55 q-1.6 2 -.6 4 q1 1.4 0 3 M74 55 q1.6 2 .6 4 q-1 1.4 0 3', '#3a2a4a', .7, .8) : '';
    const hairF = '';
    const mark = st <= 1 ? `<g class="ac5-mark">${S('M58.6 48 Q62 45.4 65.4 48 Q62 50.6 58.6 48Z M62 50.4 V53 M59.6 50 L58.4 52.4 M64.4 50 L65.6 52.4', st ? GL : '#8a1a22', .9, .95)}<circle cx="62" cy="48" r=".8" fill="${st ? GL : '#8a1a22'}"/></g>` : '';
    const mouth = st === 0 ? `<g class="ac5-mouth">${S('M57.6 69 Q60 68 62 68.6 Q64.6 69 66.6 67.4', '#2a0e14', 1.3)}${S('M58 71.4 Q62 72.4 66 71', '#5a3a3a', .7, .5)}</g>`
      : st === 1 ? `<g class="ac5-mouth">${P('M56.6 67.4 Q62 69.6 67.4 66.8 Q66.2 71.4 62 71.6 Q57.8 71.4 56.6 67.4Z', '#1a0408', 1.1)}${F('M57.6 68 Q62 69.8 66.4 67.6 L66 68.8 Q62 70.4 58 68.8Z', '#c8c0b0')}${S('M59.4 68.4 V69.8 M61.4 68.8 V70.2 M63.4 68.8 V70.2 M65.2 68.2 V69.4', '#6a5a50', .5)}</g>` : '';
    const faceKs = st === 4 ? 'M62 26 Q80 27 83 50 Q83 68 73 78 Q62 82 51 78 Q41 68 41 50 Q44 27 62 26Z' : st <= 2 ? 'M62 40 Q75 41 75.6 56 Q75.6 69 70 75.6 Q62 79 54 75.6 Q48.4 69 48.4 56 Q49 41 62 40Z' : 'M62 33 Q79 34 79.6 52 Q79.6 68 71 76 Q62 79 53 76 Q44.4 68 44.4 52 Q45 34 62 33Z';
    const faceIn = F(faceKs, U('KH')) + F('M70 42 Q78 54 73 70 L76 74 L80 40Z', '#000', .25)
      + (st <= 1 ? S('M51.6 63 Q53.6 67 56 69 M72.4 63 Q70.4 67 68 69', '#3a2228', 1, .55) + S('M62 58.6 Q60.6 63.4 62.4 64.8', '#5a3e3a', 1, .7) : '')
      + (st >= 3 ? [[52, 42, 1.8], [70, 40, 1.4], [74, 50, 1.6], [48, 52, 1.2], [60, 36, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b080c0" opacity=".45"/>`).join('') : '');
    const ftent = st === 2 ? [[56.6, -1, 15, -4, 0], [62, 0, 18, 0, .6], [67.4, 1, 15, 4, 1.2]] : st === 3 ? [[53, -1, 30, -10, 0], [57.5, -1, 24, -4, .8], [62, 0, 20, 0, 1.6], [66.5, 1, 24, 4, 2.4], [71, 1, 30, 10, 3.2]] : st === 4 ? [[50, -1, 42, -16, 0], [55, -1, 36, -7, 1], [62, 0, 26, 0, 2], [69, 1, 36, 7, 3], [74, 1, 42, 16, 4]] : [];
    const fy = st === 2 ? 64 : st === 3 ? 62.4 : 62;
    const faceT = `<g class="ac5-ftW">${ftent.map(([x, k, L, dx, b]) => tn(id, [[x, fy], [x + dx * .2, fy + L * .45], [x + dx * .9, fy + L * .7], [x + dx * .7 - k * 4, fy + L]], st === 2 ? 4.6 : st === 3 ? 5.4 : 5.6, {cls:'ac5-tf', side:k || 1, cups:st === 2 ? 2 : 3, w1:.8, ol:1.4, sway:4, dur:5.2, beg:b})).join('')}</g>`;
    const sc = [1.14, 1.14, 1.1, 1.04, 1][st];
    const extraEyes = st === 4 ? `<g class="ac5-eye"><ellipse class="ac5-eg2" cx="51" cy="41" rx="1.8" ry="1.3" fill="${U('Ey')}" stroke="${OL}" stroke-width=".7"/><ellipse class="ac5-eg2" cx="73" cy="41" rx="1.8" ry="1.3" fill="${U('Ey')}" stroke="${OL}" stroke-width=".7"/></g>` : '';
    const head = `<g class="ac5-headW"><g class="ac5-head"><g transform="translate(62 80) scale(${sc}) translate(-62 -80)">${P(tip, U('Sh'), 2)}${CL(id + 'cH', hoodO, U('Sh'), F('M62 14 Q84 22 92 56 Q92 72 86 84 H100 V10Z', '#000', .35) + S('M45 40 Q41 52 42 66 M79 40 Q83 52 82 66', '#0a040a', 1.2, .55) + gl('M48 36 Q54 31 61 30.6', .35, 1.3), 2.4)}
        ${P(openD, '#0a0408', 2)}<clipPath id="${id}cO"><path d="${openD}"/></clipPath><g clip-path="url(#${id}cO)">${faceIn}${F(st >= 3 ? 'M40 24 H84 V36 Q62 30 40 36Z' : st === 2 ? 'M44 34 H80 V44 Q62 39 44 44Z' : 'M44 38 H80 V52 Q72 46 62 47 Q52 46 44 52Z', '#0a0408', st >= 2 ? .55 : .72)}${F(st >= 3 ? 'M40 38 Q62 30 84 38 V44 Q62 36 40 44Z' : 'M44 50 Q52 44 62 45 Q72 44 80 50 V55 Q72 49 62 50 Q52 49 44 55Z', '#0a0408', .3)}</g>
        ${eyeH(55.6, -1)}${eyeH(68.4, 1)}${extraEyes}${brows}${veins}${mark}${mouth}${S(openD, U('Go'), .7, .25)}</g></g></g>`;
    const eyesC = `<g class="ac5-eyesC" opacity="0">${S(st === 4 ? 'M51.6 52.6 Q55.6 54.4 59.6 52.4 M64.4 52.4 Q68.4 54.4 72.4 52.6' : st >= 2 ? 'M52.6 57.6 Q55.6 59 58.6 57.4 M65.4 57.4 Q68.4 59 71.4 57.6' : 'M52.4 58.6 Q55.6 60.4 59 58.2 M65 58.2 Q68.4 60.4 71.6 58.6', OL, 1.6)}</g>`;
    const motes = st >= 1 ? `<g class="ac5-motes">${[[50, 120, 0], [74, 112, 1.2], [62, 134, 2.1], [40, 100, .6], [86, 96, 1.7]].slice(0, st + 1).map(([x, y, b]) => `<circle class="ac5-mo" cx="${x}" cy="${y}" r="1.2" fill="${GL}" opacity="0" style="--d:${b}s"/>`).join('')}</g>` : '';
    const floatE = st === 4 ? `<g class="ac5-fe">${[[16, 60, 0], [110, 70, 1.4], [8, 120, 2.6], [118, 124, .8]].map(([x, y, b]) => `<g transform="translate(${x} ${y})"><g class="ac5-fei" style="--d:${b}s"><path d="M-3.6 0 Q0 -3 3.6 0 Q0 3 -3.6 0Z" fill="#f4ffe8" stroke="${OL}" stroke-width=".8"/><circle r="1.3" fill="${U('IrG')}"/></g></g>`).join('')}</g>` : '';

    const body = `${shadow(st === 4 ? 52 : 42, 'a3-sh ac5-sh')}${aura}${sigil}<g class="ac5-all"><g class="ac5-b">${wings}${back}${hemT}<g class="ac5-up">${robe}${under}${shawl}${stole}${belt}${amulet}${armR}${head}${faceT}${eyesC}${armL}</g></g></g>${motes}${floatE}`;
    return A3.sv(body, defs);
  }
  return {J, build, GL};
})();
for(let st = 0; st <= 4; st++){ SPEC_ART['acolyte_' + st] = AC5.build(st); try { SPEC_ART_BASE['acolyte_' + st] = SPEC_ART['acolyte_' + st]; } catch(e){} }
SPEC_ART.acolyte = SPEC_ART.acolyte_0; try { SPEC_ART_BASE.acolyte = SPEC_ART.acolyte_0; SVG.eldritch = SPEC_ART.acolyte_0; } catch(e){}

/* ======================================================================= Acolyte */
const AC5A = {L:{sh:[44, 74], el:[36, 96], gl:[37, 116], up:'.ac5-armL', fo:'.ac5-foreL'}, R:{sh:[80, 74], el:[89, 96], gl:[93, 116], up:'.ac5-armR', fo:'.ac5-foreR'}};
const ac5St = h => { try { return corruptStage(h); } catch(e){ return 0; } };
function ac5Glow(h, D, at){ const b = Math.min(1, at + .3); H5A.show(h, '.ac5-amg', [[.5], [1, at], [.5, b], [.5]], D); H5A.show(h, '.ac5-beg', [[.5], [1, at], [.5, b], [.5]], D); }
function ac5Whip(h, D, at, a){ H5B.own(h, '.ac5-tb', e => { const s = parseFloat(e.style.transformOrigin) < 62 ? -1 : 1;
  return [{transform:'none'}, {transform:`rotate(${-s * a * .4}deg)`, offset:at * .6}, {transform:`rotate(${s * a}deg)`, offset:at}, {transform:'none'}]; }, {duration:D, stagger:60}); }
function ac5Pose(h, m, n, last){ const {arm, part, OUT, IN} = H5A, st = ac5St(h), k = last ? 1.15 : 1, R = AC5A.R, L = AC5A.L;
  if(m === 'area'){                        // Ritual: beide Arme hoch, Körper hebt sich, Amulett und Siegel flammen auf
    const D = 900;
    arm(h, L, [[null], [[30, 62], .34, 'ease-out'], [[30, 60], .7], [null, 1]], D);
    arm(h, R, [[null], [[96, 58], .34, 'ease-out'], [[96, 56], .7], [null, 1]], D);
    part(h, '.ac5-all', [62, 157], [[null], ['translateY(-6px)', .34, 'ease-out'], ['translateY(-7px)', .7], [null, 1]], D);
    part(h, '.ac5-head', [62, 76], [[null], ['rotate(-6deg) translateY(-1px)', .34], [null, 1]], D);
    ac5Glow(h, D, .38); if(st >= 3) ac5Whip(h, D, .45, 18);
    a3Later(h, D * .36, () => AX.ring(h, '#5aff9a', 110, {at:'feet', flat:true, dur:700}));
  } else if(m === 'pierce'){                // Stoß: Hand weit vor, Gesichtstentakel strecken sich mit
    const D = 700;
    arm(h, R, [[null], [[96, 100], .22, 'ease-in'], [[128, 88], .44, OUT], [[126, 88], .7], [null, 1]], D);
    part(h, '.ac5-all', [62, 157], [[null], ['translateX(-3px)', .22], ['translateX(9px) rotate(4deg)', .44, OUT], ['translateX(8px) rotate(3deg)', .7], [null, 1]], D);
    if(st >= 2) part(h, '.ac5-ftW', [62, 70], [[null], ['skewX(-18deg) scaleY(1.12)', .44], [null, 1]], D);
    ac5Glow(h, D, .44); if(st >= 3) ac5Whip(h, D, .44, 14);
  } else if(m === 'multi' && n % 2 === 0){  // jeder zweite Treffer: das Buch nach vorn halten, das Auge blitzt
    const D = last ? 520 : 420;
    arm(h, L, [[null], [[60, 100], .28, 'ease-out'], [[82 * (k > 1 ? 1.04 : 1), 96], .5, OUT], [null, 1]], D);
    part(h, '.ac5-all', [62, 157], [[null], [`translateX(${4 * k}px) rotate(${2 * k}deg)`, .5, OUT], [null, 1]], D);
    ac5Glow(h, D, .5);
  } else {                                  // Einzel / Multi ungerade: Hand stößt nach vorn, Fluch fährt hinaus
    const D = last ? 520 : m === 'hit' ? 560 : 400;
    arm(h, R, [[null], [[98, 100], .22, 'ease-in'], [[120 * (k > 1 ? 1.03 : 1), 90], .44, OUT], [[119, 90], .64], [null, 1]], D);
    part(h, '.ac5-all', [62, 157], [[null], ['translateX(-2px)', .22], [`translateX(${5 * k}px) rotate(${3 * k}deg)`, .44, OUT], [null, 1]], D);
    part(h, '.ac5-head', [62, 76], [[null], ['rotate(-3deg)', .22], ['rotate(4deg)', .44], [null, 1]], D);
    ac5Glow(h, D, .44); if(st >= 3) ac5Whip(h, D, .44, 12 * k);
  }
}
function ac5Hurt(h, big){ if(h5Off() || !a3Q(h, '.ac5-head')) return; const {part} = H5A, {face} = H5B, k = big ? 1.5 : 1, D = big ? 520 : 400;
  part(h, '.ac5-all', [62, 157], [[null], [`translateX(${-2.6 * k}px) rotate(${-2.2 * k}deg)`, .18, 'ease-out'], [`translateX(${.8 * k}px)`, .5], [null, 1]], D);
  part(h, '.ac5-head', [62, 76], [[null], [`rotate(${-8 * k}deg)`, .2], ['rotate(2deg)', .55], [null, 1]], D);
  face(h, 'ac5', D, .06, .5, false, false); H5A.show(h, '.ac5-eyesC', [[0], [1, .06], [1, .5], [0, .58], [0]], D); H5A.show(h, '.ac5-eye', [[1], [0, .06], [0, .5], [1, .58], [1]], D);
  if(ac5St(h) >= 3) ac5Whip(h, D, .2, -10); }
/* Ruhe A: im Buch lesen und flüstern, das Buchauge pulsiert, grüne Zeichen steigen auf */
function ac5RestA(h){ const {part, arm} = H5A, st = ac5St(h), D = 3200;
  arm(h, AC5A.L, [[null], [[50, 92], .2, 'ease-out'], [[50, 91], .5], [[50, 92], .74], [null, .92], [null, 1]], D);
  part(h, '.ac5-head', [62, 76], [[null], ['rotate(-5deg) translateY(1.2px)', .24], ['rotate(-3deg) translateY(1.4px)', .4], ['rotate(-6deg) translateY(1.2px)', .6], [null, .86], [null, 1]], D);
  ac5Glow(h, D, .4); ac5Glow(h, D, .62);
  [.32, .46, .6].forEach((o, i) => a3Later(h, D * o, () => { const p = a3Pos(h, 50, 96); AX.sparks(h, ['#5aff9a', '#c8ffd8'], 3, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:.9, dist:30, sz:3, grav:-10, dur:1100}); }));
  return 'acread'; }
/* Ruhe B: Hand öffnet sich, grüne Flamme schwebt darüber, Amulett glüht, Blick nach oben */
function ac5RestB(h){ const {part, arm} = H5A, st = ac5St(h), D = 3000;
  arm(h, AC5A.R, [[null], [[100, 92], .22, 'ease-out'], [[100, 90], .7], [null, .9], [null, 1]], D);
  part(h, '.ac5-head', [62, 76], [[null], ['rotate(4deg) translateY(-.6px)', .25], ['rotate(5deg) translateY(-.6px)', .7], [null, .9], [null, 1]], D);
  ac5Glow(h, D, .3); if(st >= 2) ac5Whip(h, D, .5, 10);
  a3Later(h, D * .2, () => { const g = a3Add(h, `<g transform="translate(104 80)"><circle r="7" fill="#5aff9a" opacity=".25"/><path d="M0 4 Q-4 0 -1 -6 Q0 -2 2 -3 Q4 1 0 4Z" fill="#c8ffd8" stroke="#1a8a4a" stroke-width=".6"/></g>`); if(!g) return;
    g.style.transformBox = 'view-box'; g.style.transformOrigin = '104px 82px';
    g.animate([{opacity:0, transform:'scale(.3)'}, {opacity:1, transform:'scale(1)', offset:.2}, {opacity:1, transform:'scale(1.1) translateY(-2px)', offset:.7}, {opacity:0, transform:'scale(.4) translateY(-6px)'}], {duration:D * .7, easing:'ease-in-out'}); a3Kill(g, D * .72); });
  return 'achum'; }

/* Acolyte v3: organischer Stufenwechsel. Kein hartes Überblenden: beide Gestalten liegen deckungsgleich übereinander, die alte zerfließt langsam,
   die neue quillt mit weichem Easing auf (Kopf/Körper dehnen sich), Tentakel schieben sich aus ihrem Ansatz heraus, Gesichtstentakel wachsen nach unten.
   Behalten: türkiser Schein und Ring am Boden. Klang leise und feucht. */
function ac5SwapFx(spr, old, s0, s1){
  if(gxOff() || !old) return; const nu = spr.querySelector(':scope > svg'); if(!nu) return;
  const el = spr.closest('.unit'), h = el && heroList().find(x => x.el === el), up = s1 > s0, D = 1700, EZ = 'cubic-bezier(.45,0,.25,1)';
  old.style.cssText += ';position:absolute;left:0;right:0;margin:0 auto;bottom:0;pointer-events:none;z-index:0;animation:none';
  spr.insertBefore(old, nu); const nz = nu.style.cssText; nu.style.position = 'relative'; nu.style.zIndex = '1';
  const og = old.querySelector('.ac5-all'), ng = nu.querySelector('.ac5-all');
  const sw = (g, a, b) => g && g.animate([{transform:a}, {transform:b}], {duration:D, easing:EZ});
  [og, ng].forEach(g => { if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = '62px 157px'; } });
  /* Körper atmet einmal tief: die alte Gestalt dehnt sich hin zur neuen, die neue setzt leicht gestaucht ein und entspannt */
  sw(og, 'none', up ? 'scale(1.04,1.05)' : 'scale(.97,.96)');
  sw(ng, up ? 'scale(.97,.96)' : 'scale(1.03,1.04)', 'none');
  old.animate([{opacity:1}, {opacity:1, offset:.7}, {opacity:0}], {duration:D, easing:EZ, fill:'forwards'});
  nu.animate([{opacity:0, filter:'drop-shadow(0 0 0 rgba(90,255,180,0))'}, {opacity:1, filter:'drop-shadow(0 0 7px rgba(90,255,180,.55))', offset:.6}, {opacity:1, filter:'drop-shadow(0 0 0 rgba(90,255,180,0))'}], {duration:D + 500, easing:EZ});
  /* Tentakel schieben sich aus dem Ansatz heraus (nur die, die es in der alten Stufe nicht gab, beim Aufstieg) */
  if(up){ const grow = (sel, d0) => nu.querySelectorAll(sel).forEach((t, i) => { const r0 = old.querySelectorAll(sel).length; if(i < r0 && sel !== '.ac5-tf') return;
      t.animate([{transform:'scale(.05) rotate(-20deg)'}, {transform:'scale(1.06) rotate(4deg)', offset:.7}, {transform:'none'}], {duration:D * .9, delay:d0 + i * 110, easing:'cubic-bezier(.3,.1,.25,1)', fill:'backwards'}); });
    grow('.ac5-tf', 250); grow('.ac5-tb', 400); grow('.ac5-tg', 500); grow('.ac5-tf2', 300); }
  else old.querySelectorAll('.ac5-tw').forEach((t, i) => t.animate([{transform:'none'}, {transform:'scale(.1)'}], {duration:D * .7, delay:i * 60, easing:EZ, fill:'forwards'}));
  setTimeout(() => { old.remove(); nu.style.cssText = nz; }, D + 60);
  if(h){ AX.ring(h, up ? '#5affc8' : '#c8b0ff', 110, {at:'feet', flat:true, dur:1300});
    const p = a3Pos(h, 62, 92); AX.sparks(h, ['#5affc8', '#c8ffe8'], 5, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.4, dist:26, sz:3, grav:-6, dur:1500});
    try { AUDIO.sfx('idle', {k:up ? 'acmorph' : 'acsettle'}); } catch(e){} }
}

/* ---------- Einhaengen ---------- */
H5A.hook('acolyte', ac5Pose); H5HURT.acolyte = ac5Hurt; h5Rest('acolyte', [ac5RestA, ac5RestB]);
/* Stufenwechsel: wechselt das Modell zwischen zwei Stufen (dataset.art acolyte_a -> acolyte_b), weich ueberblenden */
{ const _u = updateUnit;
  updateUnit = function(u){ const el = u && u.el, a0 = el && el.dataset.art, sp = el && el.querySelector('.sprite'), o = sp && sp.querySelector(':scope > svg');
    const r = _u.apply(this, arguments);
    try { const a1 = el && el.dataset.art; if(a0 && a1 && a0 !== a1 && a0.startsWith('acolyte_') && a1.startsWith('acolyte_') && !u.dead && !FASTFWD && o && !o.isConnected) ac5SwapFx(sp, o, +a0.slice(8), +a1.slice(8)); } catch(e){ console.warn('ac5swap', e); }
    return r; }; }
/* Tod je Stufe a5aco1-4 (Stufe 0 und 1 teilen den Tod): zerfliesst zu Tinte, Kutte sackt zusammen, Buch und Amulett fallen, je Stufe Tentakel aus der Pfuetze */
{ const TIER = [1, 1, 2, 3, 4]; DEATH_STYLE.acolyte = 'a5aco1';
  const _sd = syncDeath; syncDeath = function(u, el){ if(u && u.spec === 'acolyte' && u.dead && el && !el.dataset.death) try { DEATH_STYLE.acolyte = 'a5aco' + TIER[corruptStage(u)]; } catch(e){} return _sd.apply(this, arguments); }; }
{ const {OL, P, F, S, gl, spark, rnd, f1} = H5, {G, SPL, nc, ground, rise} = H5D, SM = a3Smil, ST = a3SmilT;
  /* ---------- a5aco1-4 ---------- */
  function acoDeath(T){ const GL = AC5.GL, gx = 62, PS = [0, [.95, .95], [1.06, 1], [1.18, 1.06], [1.3, 1.14]][T];
    const ddefs = `<linearGradient id="a5dT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c48ad0"/><stop offset=".5" stop-color="#8a4a9a"/><stop offset="1" stop-color="#4a1e5a"/></linearGradient>
      <linearGradient id="a5dR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a82"/><stop offset="1" stop-color="#2a1426"/></linearGradient><linearGradient id="a5dBk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e5a4a"/><stop offset="1" stop-color="#0c1410"/></linearGradient>
      <linearGradient id="a5dGo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#e8b84a"/><stop offset="1" stop-color="#5a3a08"/></linearGradient>${ground('a5dG')}`;
    const pool = `<g transform="translate(${gx} 157) scale(${PS[0]} ${PS[1]})"><g transform="scale(0)">${ST('scale', '0 0;1.08 1.08;1 1', .9, .5, ' keyTimes="0;.75;1"' + SPL(2, '.2 .7 .4 1'))}
      <path d="M-40 0Q-42-6-28-7Q-18-10-4-8Q10-11 24-8Q41-7 41-1Q43 5 28 7Q14 9 0 7.5Q-16 9-30 7Q-42 6-40 0Z" fill="#2a1032" stroke="${OL}" stroke-width="1.6"/>
      <path d="M-30-2Q-12-6 6-4.5" stroke="#8a4a9a" stroke-width="1" fill="none" opacity=".4" stroke-linecap="round"/>
      <ellipse rx="20" ry="3.4" fill="none" stroke="${GL}" stroke-width=".7" opacity="0"><animate attributeName="rx" values="6;30" dur="3.4s" begin="1.9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".45;0" dur="3.4s" begin="1.9s" repeatCount="indefinite"/></ellipse></g></g>`;
    const bub = [...Array(3 + T)].map((_, i) => { const x = gx - 26 + rnd(i, 7) * 52; return `<circle cx="${f1(x)}" cy="156" r="0" fill="none" stroke="#9a6aaa" stroke-width=".9"><animate attributeName="r" values="0;2.2;2.2;0" keyTimes="0;.35;.4;.41" dur="${2.4 + rnd(i, 8) * 1.4}s" begin="${1.6 + i * .5}s" repeatCount="indefinite"/></circle>`; }).join('');
    let hem = ''; for(let i = 0; i <= 8; i++) hem += ` L${f1(-30 + i * 7.5)} ${i % 2 ? 4 : 6}`;
    const pile = `<g opacity="0">${SM('opacity', '0;1', .3, .95)}<g transform="translate(${gx + 4} 152)"><g transform="scale(1 .3)">${ST('scale', '1 .3;1.04 1.1;1 1', .5, .95, ' keyTimes="0;.7;1"')}
      ${P(`M-32 4 Q-34 -6 -24 -10 Q-16 -18 -2 -15 Q10 -20 20 -13 Q32 -10 32 0${hem.split(' L').filter(Boolean).reverse().map(q => ' L' + q).join('')}Z`.replace('Z', ' Z'), 'url(#a5dR)', 2.2)}
      ${P('M-8 -14 Q-4 -24 4 -22 Q10 -18 8 -12 Q2 -10 -8 -14Z', '#5a3454', 1.6)}${S('M-30 1 Q-10 -4 10 -2 Q22 -4 30 0', '#e8b84a', 1.2, .9)}${S('M-20 -8 Q-16 -2 -18 3 M14 -10 Q18 -4 16 3', '#1e0f1c', 1.1, .6)}${gl('M-24 -10 Q-16 -15 -6 -15', .3, 1.2)}</g></g></g>`;
    /* Buch: fällt, landet aufgeschlagen, Seiten blättern, das Auge auf der Seite schließt sich */
    /* Ritualdolch fällt aus der Hand und bleibt schräg liegen, die Klinge glimmt kurz nach */
    const book = `<g transform="translate(${T === 4 ? '30 110' : '37 115'})">${ST('translate', `${T === 4 ? '30 110' : '37 115'};34 104;30 154;31 152.6;30 154`, .62, .32, ' keyTimes="0;.25;.78;.88;1"' + SPL(4, '.5 0 .8 .6'))}<g transform="rotate(8)">${ST('rotate', '8;-30;-96;-88;-92', .62, .32, ' keyTimes="0;.25;.78;.88;1"')}
      <g transform="translate(0 -10)">${P('M-1.6 -9 H1.6 L1.4 -2 H-1.4Z', '#1a0e14', 1)}<circle cy="-10.4" r="1.8" fill="url(#a5dGo)" stroke="${OL}" stroke-width=".7"/>${P('M-4.6 -.6 Q0 1.2 4.6 -.6 L4 1.6 Q0 3 -4 1.6Z', 'url(#a5dGo)', 1)}
      ${P('M-2.4 2 Q-3.6 9 -1.4 15 Q0 20 0 24 Q1.6 18 2.6 13 Q3.4 7 2.4 2Z', '#8a8e96', 1.2)}<path d="M-1.2 5 Q-2 11 -.4 17" stroke="${GL}" stroke-width=".8" fill="none" opacity="0">${SM('opacity', '0;.9;0', 1.6, 1.1)}</path></g></g></g>`;
    const pent = `M0 -4.6 V4.6 M0 -1.4 L-3 -4 M0 -1.4 L3 -4 M0 1.6 L-2.6 4 M0 1.6 L2.6 4`;
    const amu = `<g transform="translate(62 93)">${ST('translate', `62 93;68 90;${gx + 8} 152;${gx + 8} 151;${gx + 8} 152`, .62, .42, ' keyTimes="0;.25;.8;.9;1"' + SPL(4, '.5 0 .8 .6'))}<g>${ST('rotate', '0;30;20;22', .62, .42, ' keyTimes="0;.6;.8;1"')}
      <circle r="11" fill="${GL}" opacity="0"><animate attributeName="opacity" values="0;${[0, .16, .22, .28, .34][T]};0" dur="3.6s" begin="1.6s" repeatCount="indefinite"/></circle>
      <circle r="6.6" fill="#1e1020" stroke="${OL}" stroke-width="2.2"/><circle r="6.6" fill="none" stroke="url(#a5dGo)" stroke-width="1.6"/><path d="${pent}" stroke="#c8ffd8" stroke-width=".9" fill="none" stroke-linecap="round"/></g></g>`;
    const tnt = (x, s, L, b, d, m) => `<g clip-path="url(#a5dG)"><g transform="translate(${x} 160)"><g transform="scale(1 0)">${ST('scale', `1 0;1 1;1 1;1 .2`, d, b, ' keyTimes="0;.3;.7;1"' + SPL(3, '.3 .6 .5 1'))}
      <path d="${A3.taper([0, 0], [m * 6, -L * .4], [-m * 6, -L * .75], s, 1.2, [m * 3, -L])}" fill="url(#a5dT)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>${[.25, .45, .62].map(t => `<ellipse cx="${f1(m * 2)}" cy="${f1(-L * t)}" rx="${f1(s * .16)}" ry="${f1(s * .12)}" fill="#f0c8e8" opacity=".8"/>`).join('')}</g></g></g>`;
    const tents = T === 1 ? '' : T === 2 ? tnt(gx - 34, 6, 22, 1.3, 2, 1) + tnt(gx + 36, 5.6, 20, 1.55, 2, -1)
      : T === 3 ? tnt(gx - 40, 8, 34, 1.3, 2.3, 1) + tnt(gx + 40, 7.6, 32, 1.5, 2.3, -1) + tnt(gx - 18, 5, 18, 1.7, 2, -1)
      : tnt(gx - 44, 10, 46, 1.25, 2.6, 1) + tnt(gx + 44, 10, 44, 1.45, 2.6, -1) + tnt(gx - 22, 6.4, 26, 1.6, 2.2, -1) + tnt(gx + 22, 6.4, 24, 1.8, 2.2, 1);
    const peek = T >= 2 ? `<g clip-path="url(#a5dG)"><g transform="translate(${gx + 18} 160)"><g transform="scale(1 0)"><animateTransform attributeName="transform" type="scale" values="1 0;1 1;1 0;1 0" keyTimes="0;.12;.24;1" dur="6s" begin="4.4s" repeatCount="indefinite"/>
      <path d="${A3.taper([0, 0], [3, -6], [-3, -11], 4.4, 1, [1, -15])}" fill="url(#a5dT)" stroke="${OL}" stroke-width="1"/></g></g></g>` : '';
    let drips = ''; for(let i = 0; i < 4 + T * 2; i++){ const x = 40 + rnd(i, 1) * 44, y = 70 + rnd(i, 2) * 60, b = .3 + rnd(i, 3) * .5, d = .5 + rnd(i, 4) * .25;
      drips += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.8" ry="2.6" fill="#3a1648" stroke="${OL}" stroke-width=".5" opacity="0">${SM('opacity', '0;1;1;0', d, b, ' keyTimes="0;.1;.85;1"')}${ST('translate', `0 0;0 ${f1(156 - y)}`, d, b, SPL(1, '.5 0 .9 .5'))}</ellipse>`; }
    return {b:G(`<ellipse cx="62" cy="158" rx="40" ry="5" fill="#000" opacity="0">${SM('opacity', '0;.3', .5, 1)}</ellipse>`), f:`<defs>${ddefs}</defs>` + G(pool + bub + drips + pile + tents + peek + amu + book)}; }
  for(let T = 1; T <= 4; T++) DEATH_PROPS['a5aco' + T] = acoDeath(T);
}
/* Klaenge: Tod a5aco1-4, Ruhe acread (liest im Buch) / achum (Summen), Stufenwechsel acmorph (auf) / acsettle (ab) */
{ const {kit, osc, gainEnv, decayEnv, lp, bp, noiseSrc, hz} = HSND5;
Object.assign(HSND5.DEATH, {
    a5aco(c, g, t, T = 1){ const K = kit(c, g);
      K.chirp(t + .05, 240, 160, .3, .02, 'triangle');
      { const n = noiseSrc(c, t + .35, t + 1.6), x = lp(c, 520), e = gainEnv(c, t + .35, .2, .05, .6, .4); x.frequency.setValueAtTime(520, t + .35); x.frequency.exponentialRampToValueAtTime(160, t + 1.5); n.connect(x); x.connect(e); e.connect(g.sfx); }
      for(let i = 0; i < 6 + T * 2; i++){ const tt = t + .6 + i * .16 + Math.random() * .06; K.chirp(tt, 180 + Math.random() * 160, 420, .06, .014, 'sine', true); }
      K.thud(t + 1.02, .14, 120); K.nz(t + 1.04, 1600, 1.4, .08, .012);
      [1.1, 1.3, 1.5, 1.75].forEach(d => K.nz(t + d, 1500, 1.2, .07, .01));
      K.swell(t + 1.4, 700, 900, 1.6, .016, 3); if(T >= 2) K.hum(t + 1.3, 73, 1.8, .012 + T * .003); },
});
Object.assign(HSND5.IDLE, {
    acread(c, g, t){ const K = kit(c, g); K.nz(t + .6, 1400, 1.2, .1, .012); K.nz(t + .75, 1600, 1.2, .08, .01);
      for(let i = 0; i < 8; i++){ const tt = t + 1.0 + i * .18; K.swell(tt, 700 + (i % 3) * 120, 900 + (i % 2) * 150, .16, .008, 4); } K.hum(t + 1.2, 110, 1.4, .006); },
    achum(c, g, t){ const K = kit(c, g); K.hum(t + .5, 98, 2, .012); K.hum(t + .7, 147, 1.6, .006); K.chirp(t + .62, 300, 520, .3, .006, 'sine', true); },
    acmorph(c, g, t){ const K = kit(c, g); { const n = noiseSrc(c, t, t + .7), x = lp(c, 600), e = gainEnv(c, t, .08, .05, .2, .3); x.frequency.exponentialRampToValueAtTime(180, t + .6); n.connect(x); x.connect(e); e.connect(g.sfx); }
      for(let i = 0; i < 5; i++) K.chirp(t + .1 + i * .09, 200 + i * 40, 420, .06, .012, 'sine', true); K.hum(t + .15, 73, .9, .014); K.swell(t + .2, 500, 900, .6, .012, 3); },
    acsettle(c, g, t){ const K = kit(c, g); K.swell(t, 900, 500, .6, .016, 2); K.ring(t + .1, [392], .005, .4); },
});
}
for(let T = 1; T <= 4; T++) HSND5.DEATH['a5aco' + T] = (c, g, t) => HSND5.DEATH.a5aco(c, g, t, T);
try { HSND5.IDLE.acmorph = (c, g, t) => { const O = (type, f, t0, t1) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.start(t0); o.stop(t1); return o; };
  const env = (t0, a, pk, hold, rel) => { const e = c.createGain(); e.gain.setValueAtTime(.0001, t0); e.gain.linearRampToValueAtTime(pk, t0 + a); e.gain.setValueAtTime(pk, t0 + hold); e.gain.exponentialRampToValueAtTime(.0001, t0 + hold + rel); return e; };
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource(); n.buffer = b; n.start(t); n.stop(t + 2); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(520, t + .8); f.frequency.linearRampToValueAtTime(200, t + 1.7);
  const e = env(t, .6, .035, .9, .7); n.connect(f); f.connect(e); e.connect(g.sfx);
  const o = O('triangle', 62, t, t + 2), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; o.frequency.linearRampToValueAtTime(74, t + 1.6); const e2 = env(t, .5, .014, 1, .6); o.connect(lp); lp.connect(e2); e2.connect(g.sfx); e2.connect(g.sfxRev);
  for(let i = 0; i < 4; i++){ const tt = t + .35 + i * .3, q = O('sine', 170 + i * 25, tt, tt + .2), qe = env(tt, .02, .008, .03, .12); q.frequency.exponentialRampToValueAtTime(300, tt + .12); q.connect(qe); qe.connect(g.sfx); } }; } catch(e){}
