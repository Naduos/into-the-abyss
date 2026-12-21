/* === Drunk Kung Fu Master (Neuentwurf 16.12.): beschwipste Kung-Fu-Meisterin.
   Haarknoten mit rotem Band, Rauschwangen, halb geschlossene Augen, breites Grinsen. Weißes Wickel-Oberteil mit schwarzer Borte und roten Knebelknöpfen,
   rote Schärpe mit Knoten und zwei Enden, weite schwarze Hose mit Wickelbändern, Stoffschuhe. Rechts die Kürbisflasche (roter Lack, Goldband, Korken, Quaste),
   links die „Weinbecher-Hand“ des Betrunkenen Stils. Haltung: S-Kurve, Kopf schief, rechter Fuß auf Zehenspitzen.
   Drehpunkte: Schwanken 62/157, Kopf 63/58, Schulter L 44/67, Ellbogen L 31/88, Schulter R 81/67, Ellbogen R 95/82, Hand R 103.6/63.6. === */
const DK5 = (() => {
  const {OL, f1, P, F, S, gl, limb, lg, rg, CL, shadow, spark} = BR5;
  const SKO = '#5a2414';
  const J = {sw:[62, 157], head:[63, 58], shL:[44, 67], elL:[31, 88], hL:[37.4, 74.6], shR:[81, 67], elR:[95, 82], hR:[103.6, 63.6]};
  const defs = lg('dkSk', [[0, '#ffdcc0'], [1, '#e8a888']]) + lg('dkSkA', [[0, '#f8c8a6'], [1, '#d8906c']], 1, 0)
    + lg('dkTop', [[0, '#ffffff'], [.6, '#eceef6'], [1, '#c2c6d8']]) + lg('dkPant', [[0, '#3a3a48'], [.5, '#22222c'], [1, '#0c0c12']])
    + lg('dkRed', [[0, '#ff5a52'], [.5, '#e0262e'], [1, '#86080e']]) + lg('dkHair', [[0, '#3e3a5a'], [.5, '#1c1a2c'], [1, '#08070e']])
    + lg('dkGourd', [[0, '#ff6a4a'], [.45, '#d42a1e'], [1, '#6e0a08']], 1, 0) + lg('dkGold', [[0, '#fff2b0'], [.5, '#f0c040'], [1, '#9a6a10']])
    + rg('dkIris', [[0, '#ffd2a0'], [.55, '#b0602a'], [1, '#4a1a08']], .5, .3, .75) + lg('dkShoe', [[0, '#3a3a44'], [1, '#0a0a0e']]);

  /* ---------- Beine: weite Hose, Wickelbänder, Stoffschuhe (rechts auf Zehenspitzen) ---------- */
  const pantL = 'M47.4 100 Q40.4 114 40.6 128 Q40.6 136 43 141 L55.6 141 Q56.4 130 60 118 L62 104Z';
  const pantR = 'M76.6 100 Q83.6 113 83 126 Q82.6 134 80.4 139.6 L68.4 140 Q67.6 128 64.4 118 L62 104Z';
  const wrap = (x0, x1, y0, y1) => CL('dkcW' + x0, `M${x0} ${y0} H${x1} L${f1(x1 - .8)} ${y1} H${f1(x0 + .8)}Z`, 'url(#dkTop)',
      S([0, 1, 2, 3].map(i => `M${f1(x0 - 1)} ${f1(y0 + 2 + i * 2.6)} L${f1(x1 + 1)} ${f1(y0 + i * 2.6)}`).join(' '), '#9aa0b8', .8, .8), 1.4);
  const legs = `<g class="dk-legs">
    ${CL('dkcPL', pantL, 'url(#dkPant)', F('M54 100 Q58 116 55.6 141 H50 Q52 120 48 100Z', '#000', .3) + gl('M45 110 Q42.6 122 44 136', .25, 1.1) + S('M47 126 Q51 130 54.6 128', '#5a5a70', .8, .5), 2)}
    ${wrap(43.4, 55.4, 139, 149)}<g transform="rotate(7 66 104)">${CL('dkcPR', pantR, 'url(#dkPant)', F('M83 100 Q86 120 80.4 140 H76 Q81 120 76 100Z', '#000', .3) + gl('M70 112 Q73.6 124 72 136', .2, 1) + S('M70 124 Q74 128 78 125', '#5a5a70', .8, .5), 2)}${wrap(68.6, 80.2, 138.4, 147.6)}
    ${CL('dkcFL', 'M43.8 149 H55.6 Q57.4 153 56.6 157.2 H40 Q37.6 157 38.2 154.4 Q39.4 150.6 43.8 149Z', 'url(#dkShoe)', F('M37 155 H58 V158 H37Z', '#f4f0e6') + gl('M41 152 Q45 150.6 49 151', .5, 1), 1.6)}
    ${CL('dkcFR', 'M69.6 147.6 H80.4 Q83.4 150 84.6 154 Q85 157.4 81.6 157.4 H74.6 Q70 155.6 69.6 151Z', 'url(#dkShoe)', F('M68 155 H86 V158 H68Z', '#f4f0e6') + gl('M73 150.6 Q77.6 150 81 152', .5, 1), 1.6)}</g></g>`;

  /* ---------- Oberkörper: Wickeloberteil, Schärpe mit Knoten und Enden ---------- */
  const neck = P('M57.6 54 H68.4 V65 Q63 67.4 57.6 65Z', 'url(#dkSk)', 1.5) + F('M57.6 54 H68.4 V59.6 Q63 62.6 57.6 59.6Z', SKO, .28);
  /* v2: athletischer V-Oberkörper, Brustwickel (flach, wie Kampfsport-Bandage), bauchfrei mit Bauchmuskeln */
  const top = 'M39.6 66.4 Q51 60.6 62 62.4 Q73 60.6 84.4 66.4 Q86.6 75 81.4 84.6 Q77.8 92 76.8 100 H47.2 Q46.2 92 42.6 84.6 Q37.4 75 39.6 66.4Z';
  const topIn = F('M86 62 Q79 80 78 102 H88Z', SKO, .26) + F('M38 62 Q45 80 46 102 H36Z', SKO, .16)
    + S('M62 86 Q61.8 89 62 91', SKO, .8, .2) + S('M53.4 86.6 Q55.4 90.6 54.6 95 M70.6 86.6 Q68.6 90.6 69.4 95', SKO, 1, .38) + S('M59.6 93.4 Q62 95.4 64.4 93.4', SKO, 1.1, .55)
    + F('M45 84 Q49 92 48.6 100 L51.6 100 Q51 91 48 84Z M79 84 Q75 92 75.4 100 L72.4 100 Q73 91 76 84Z', SKO, .14) 
    + S('M52.6 65 Q57 66 60 64.6 M64 64.6 Q67 66 71.4 65', SKO, .9, .5) + gl('M48 68 Q45 74 46.6 80', .4, 1);
  const wrapD = 'M42.6 67.6 Q62 63 81.4 67.6 L80.4 82 Q62 85.4 43.6 82Z';
  const chest = CL('dkcCh', wrapD, 'url(#dkTop)', S('M40 71 Q62 65 84 71.4 M40 75.6 Q62 69.6 84 76 M40 80 Q62 74.4 84 80.4', '#9aa0b4', .9, .8) + S('M44 70 Q62 74 80 68 M44 77.6 Q62 81.4 80 75.6', '#b8bccc', .7, .6)
      + F('M76 64 Q84 72 82 86 H86 V62Z', '#6a7090', .35) + F('M40 64 Q44 72 43 86 H38 V62Z', '#6a7090', .2), 1.8) + P('M71 81 L74 80.6 L73 84.4 L71.2 84Z', 'url(#dkTop)', .9);
  const sash = `<g class="dk-sash" transform="translate(0 2)">${CL('dkcSa', 'M46.4 95 Q63 98.4 79.6 95 L80.6 104.4 Q63 107.6 45.4 104.4Z', 'url(#dkRed)', F('M44 102 Q63 106 82 102 V108 H44Z', '#000', .25) + gl('M48 97.4 Q63 100.4 78 97.4', .45, 1) + S('M47 100.6 Q63 103.6 79.6 100.4', '#8a0a10', .7, .7), 1.9)}
    <g class="dk-tails">${P('M75.8 103 Q78.6 114 76 126 L81 127.6 Q84 114 80.4 102.6Z', 'url(#dkRed)', 1.5)}${P('M78.6 103.4 Q85 112 86.4 121.6 L90.8 119.6 Q88.4 108.6 81.6 102.2Z', 'url(#dkRed)', 1.5)}
      ${S('M76.4 126.4 l1 2 M78 126.8 l.8 2.2 M79.6 127.4 l.6 2 M87 121.4 l1.4 1.6 M88.6 120.8 l1.4 1.6', '#e0262e', 1, .9)}${gl('M78.6 106 Q80.6 114 78.8 124', .4, .8)}</g>
    ${P('M73.4 98.6 Q77.4 96.4 81.4 98.6 Q83 102 81.2 105.4 Q77.2 107.4 73.4 105.2 Q71.8 102 73.4 98.6Z', 'url(#dkRed)', 1.5)}${gl('M74.6 99.8 Q77.4 98.6 80 100', .55, .8)}</g>`;

  const torso = `<g class="dk-tor">${neck}${CL('dkcT', top, 'url(#dkSk)', topIn, 2)}${chest}${sash}</g>`;
  /* ---------- Arme: kurze weite Ärmel, links Weinbecher-Hand, rechts die Kürbisflasche ---------- */
  const sleeve = (d, cls) => `<g class="${cls}">${P(d, 'url(#dkTop)', 1.7)}</g>`;
  const armL = `<g class="dk-armL">${limb('M44 67 L31 88', 11, 'url(#dkSkA)', SKO)}${S('M39.6 74 Q35 79 33.6 84', SKO, 1, .35)}
    <g class="dk-foreL">${limb('M31 88 L37.4 74.6', 8.8, 'url(#dkSkA)', SKO)}${S('M32.6 84 L38.2 86.6 M33.6 81.6 L39 84.2', OL, 2.8)}${S('M32.6 84 L38.2 86.6 M33.6 81.6 L39 84.2', '#ece8de', 1.5)}
      <g class="dk-cup">${P('M32.6 69.6 Q36.4 65.6 41.8 67.6 Q45 72 42 76.8 Q37.4 79.6 33.6 76.6 Q31 73 32.6 69.6Z', 'url(#dkSk)', 1.5)}
        <ellipse cx="38.6" cy="70.6" rx="2.4" ry="1.8" fill="#b8664a" stroke="${SKO}" stroke-width=".9"/>${S('M33.6 73.4 Q37.6 76.4 42 74.6 M34.4 75.8 Q37.6 78 41 76.6', SKO, .75, .8)}${S('M40.6 69.6 Q43.4 70.4 43 73', SKO, .7, .7)}${gl('M34 69.2 Q36.6 67 39.6 67.4', .55, .8)}</g></g>
    </g>`;
  /* Kürbisflasche (lokal um 0/0 = Griff an der Taille), Korken, Goldband, Schnur mit Quaste */
  const gourd = `<g class="dk-gourd">${CL('dkcG', 'M0 -14.4 Q4.6 -14.6 4.8 -10 Q8.6 -7.6 8 -2.6 Q7.6 .8 4.2 1.8 Q10.4 4.4 10.4 11.2 Q10 19.6 0 20 Q-10 19.6 -10.4 11.2 Q-10.4 4.4 -4.2 1.8 Q-7.6 .8 -8 -2.6 Q-8.6 -7.6 -4.8 -10 Q-4.6 -14.6 0 -14.4Z', 'url(#dkGourd)',
      F('M-11 6 Q-6 14 0 20 H-12Z', '#000', .2) + F('M2 4 Q10 8 9 18 L12 18 L12 2Z', '#000', .22) + gl('M-5.4 6 Q-7.4 11 -5 15.6', .75, 1.4) + gl('M-3.6 -8 Q-5.4 -4.6 -3.8 -1.4', .7, 1.1), 1.7)}
    ${P('M-4.6 .6 Q0 2.4 4.6 .6 L4.4 3.2 Q0 5 -4.4 3.2Z', 'url(#dkGold)', 1.1)}${P('M-2.6 -14 Q-2.8 -18.6 0 -18.6 Q2.8 -18.6 2.6 -14Z', '#c8945a', 1.1)}${gl('M-1.2 -17 V-14.6', .5, .6)}
    <g class="dk-tassel">${S('M3.4 2.4 Q7 8 6 14', OL, 2)}${S('M3.4 2.4 Q7 8 6 14', '#e0262e', .9)}${P('M4.4 13 L7.6 13 L8.8 19.6 L3.2 19.6Z', '#ffd04a', 1)}${S('M5 15 V19 M6 15 V19.4 M7 15 V19', '#a87a10', .5)}</g></g>`;
  const armR = `<g class="dk-armR">${limb('M81 67 L95 82', 11, 'url(#dkSkA)', SKO)}${S('M86 72 Q90.6 75.6 92.6 79', SKO, 1, .35)}
    <g class="dk-foreR">${limb('M95 82 L103.6 63.6', 8.8, 'url(#dkSkA)', SKO)}${S('M97.4 70.4 L103 73 M96.4 72.8 L102 75.4', OL, 2.8)}${S('M97.4 70.4 L103 73 M96.4 72.8 L102 75.4', '#ece8de', 1.5)}
      <g class="dk-gW"><g class="dk-gA"><g transform="translate(104.4 62.6) rotate(-16)">${gourd}</g></g></g>
      ${P('M99.6 61.4 Q103.4 58.4 107.8 60.6 L107.6 66.4 Q103.4 68.4 99.6 66.2Z', 'url(#dkSk)', 1.4)}${S('M101.6 61.2 V66.4 M103.8 60.6 V67 M105.8 61 V66.8', SKO, .7, .8)}</g>
    </g>`;

  /* ---------- Kopf (leicht schief): Knoten mit Band, Pony, Rauschwangen, halbe Lider, Grinsen ---------- */
  const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
    return `<g class="${cls}"><path d="M${X(-3.6)} 44 Q${X(0)} 40.6 ${X(3.8)} 43.4 Q${X(.2)} 46.6 ${X(-3.6)} 44Z" fill="#fff"/>
      <circle cx="${X(.2)}" cy="44" r="2.2" fill="url(#dkIris)"/><circle cx="${X(.2)}" cy="44.2" r=".9" fill="#1a0804"/><circle cx="${X(1)}" cy="44.6" r=".55" fill="#fff"/>
      <path d="M${X(-4.2)} 43.2 Q${X(0)} 40.6 ${X(4.4)} 42.8 L${X(4.2)} 43.6 Q${X(0)} 42.8 ${X(-4)} 44.2Z" fill="url(#dkSk)"/>
      <path d="M${X(-4.2)} 43.6 Q${X(0)} 42.4 ${X(4.4)} 43.2 L${X(5.2)} 42.4" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>${S(`M${X(-3)} 46.4 Q${X(0)} 47.4 ${X(3)} 46.4`, SKO, .6, .5)}</g>`; };
  const face = 'M49 40 Q49 26.4 63 25.6 Q77 26.4 77 40 L76.6 46 Q75.6 54 69.8 57.8 Q63 61.6 56.2 57.8 Q50.4 54 49.4 46Z';
  const faceIn = F('M76 34 Q80 48 70 60 H82 V30Z', SKO, .16) + `<ellipse cx="53.6" cy="50.6" rx="4.6" ry="2.6" fill="#ff5a6a" opacity=".55"/><ellipse cx="72.4" cy="50.6" rx="4.6" ry="2.6" fill="#ff5a6a" opacity=".55"/>`
    + `<ellipse cx="62.6" cy="47.6" rx="2" ry="1.2" fill="#ff6a6a" opacity=".4"/>` + gl('M52 31 Q56.6 27.6 62 27.6', .3, 1.2)
    + [[51, 49.6], [53.4, 51.4], [55.4, 49.8], [70.4, 49.8], [72.6, 51.4], [74.8, 49.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".35" fill="#fff" opacity=".6"/>`).join('');
  const hairBack = P('M47 44 Q44.6 30 52 24.4 Q58 20.4 64 20.6 Q74 21 78.6 28.4 Q82 36 79.4 46 L77 52 L76 40 L50 40 L49 52Z', 'url(#dkHair)', 1.8);
  const bun = `<g class="dk-bun">${S('M51.6 10.4 L64 21 M75.4 11.8 L62 21.6', OL, 2.6)}${S('M51.6 10.4 L64 21 M75.4 11.8 L62 21.6', '#f0dca0', 1.1)}<circle cx="51.6" cy="10.4" r="1.5" fill="url(#dkRed)" stroke="${OL}" stroke-width=".7"/><circle cx="75.4" cy="11.8" r="1.5" fill="url(#dkRed)" stroke="${OL}" stroke-width=".7"/>${CL('dkcB', 'M53.4 22 Q53 12.6 62.6 11.4 Q72.4 11.4 72.4 20.6 Q72 25.4 63 26 Q54 25.6 53.4 22Z', 'url(#dkHair)', S('M56 18 Q62 14 70 17 M56.4 21.6 Q63 18 70.6 21', '#5a5888', .8, .6) + gl('M56.4 15.6 Q60.6 12.8 66 13.4', .55, 1.3), 1.7)}
    </g>`;
  const ribbon = `<g class="dk-rib">${P('M66.6 23 Q71.4 18 76 21.4 Q74.4 25.6 68.6 25.6Z', 'url(#dkRed)', 1.2)}${P('M66.6 23 Q70.6 28.6 68.6 33.4 L71.6 33.8 Q73.4 27.6 68.6 24.6Z', 'url(#dkRed)', 1.1)}
    <g class="dk-ribT">${P('M68.6 25 Q76.4 26.6 80.6 34.6 L77.6 36 Q74.6 29.6 68.6 26.6Z', 'url(#dkRed)', 1.1)}</g><circle cx="67.6" cy="24.2" r="1.9" fill="url(#dkRed)" stroke="${OL}" stroke-width="1"/>${gl('M70 21.6 Q72.6 20.6 74.4 21.8', .55, .7)}</g>`;
  const fringe = CL('dkcHF', 'M48.4 42 Q47.6 29.4 57 26.8 Q63 25.4 69 26.8 Q78.4 29.4 77.6 42 Q75.4 35.6 70.4 33.4 Q68.6 37 63.6 38.4 Q65.6 35 65 32.8 Q60 36.6 54 36.6 Q57 34.6 57.6 32.4 Q51.6 35.6 48.4 42Z', 'url(#dkHair)',
      gl('M52 31 Q57 27.6 64 27.6', .5, 1.2) + S('M58 29 Q55 33 53 36 M68 29.6 Q71 32 73 35', '#4a4870', .8, .6), 1.6);
  const strand = `<g class="dk-strand">${P('M48.6 40 Q45.6 48 47.4 56.6 Q48.4 50 50.4 46 Z', 'url(#dkHair)', 1)}</g>`;
  const ears = P('M49.6 42.6 Q45.8 41.8 46 46 Q46.4 50 50.2 50Z', 'url(#dkSk)', 1.4) + P('M76.4 42.6 Q80.2 41.8 80 46 Q79.6 50 75.8 50Z', 'url(#dkSk)', 1.4) + `<circle cx="47.6" cy="50.4" r="1" fill="url(#dkGold)" stroke="${OL}" stroke-width=".5"/>`;
  const brows = S('M51.6 38.2 Q55 36.2 58.8 37.6 M67.2 37.6 Q71 36.2 74.4 38.2', '#2a1a2a', 1.6);
  const mouth = `<g class="dk-mouth">${P('M57 52 Q63 51.4 69 51.6 Q67.6 57.6 63 57.8 Q58.4 57.6 57 52Z', '#8a1e2a', 1.2)}${F('M58 52.2 Q63 51.8 68 52 L67.6 53.6 Q63 53.2 58.4 53.6Z', '#fff')}${F('M60.4 56 Q63 54.4 65.8 56 Q63.6 57.4 60.4 56Z', '#ff7a8a')}</g>`;
  const mouthO = `<g class="dk-mouthO" opacity="0">${P('M60.4 53 Q63 51.6 65.6 53 Q65.4 56.4 63 56.6 Q60.6 56.4 60.4 53Z', '#8a1e2a', 1)}</g>`;
  const eyesC = `<g class="dk-eyesC" opacity="0">${F('M50.6 40 H59.6 V47 H50.6Z M66.4 40 H75.4 V47 H66.4Z', 'url(#dkSk)')}${S('M51.4 44.2 Q55.2 46.6 59 44.2 M67 44.2 Q70.8 46.6 74.6 44.2', OL, 1.6)}</g>`;
  const head = `<g class="dk-headW"><g class="dk-head">${hairBack}${bun}${ears}${CL('dkcFa', face, 'url(#dkSk)', faceIn, 1.9)}${eye(55.4, -1, 'dk-eyes')}${eye(70.6, 1, 'dk-eyes')}${eyesC}
    ${brows}${S('M63.4 45.6 Q64.4 48.4 62.6 49.4', SKO, 1.1)}${mouth}${mouthO}${fringe}${ribbon}${strand}</g></g>`;
  const bub = `<g class="dk-bub">${[[86, 36, 2.6, 0], [90, 28, 1.8, 1], [84.6, 22, 1.3, 2]].map(([x, y, r, i]) => `<g class="dk-b${i}"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" fill-opacity=".25" stroke="#ffffff" stroke-opacity=".8" stroke-width=".7"/><circle cx="${f1(x - r * .35)}" cy="${f1(y - r * .35)}" r="${f1(r * .3)}" fill="#fff" opacity=".9"/></g>`).join('')}</g>`;

  const body = `${shadow(40)}<g class="dk-sw"><g class="dk-body">${legs}${torso}${armL}<g transform="rotate(7 63 58)">${head}</g>${armR}</g></g>${bub}`;
  return {J, svg:A3.sv(body, defs), gourd, defs};
})();
SPEC_ART.drunkmaster = DK5.svg; try { SPEC_ART_BASE.drunkmaster = DK5.svg; } catch(e){}

/* ======================================================================= Drunk Kung Fu Master */
const DK5A = {L:{sh:[44, 67], el:[31, 88], gl:[37.4, 72.6], up:'.dk-armL', fo:'.dk-foreL'}, R:{sh:[81, 67], el:[95, 82], gl:[103.6, 63.6], up:'.dk-armR', fo:'.dk-foreR'}};
function dk5Pose(h, m, n, last){ const {arm, part, OUT, IN} = BR5A, k = last ? 1.18 : 1, R = DK5A.R, L = DK5A.L;
  if(m === 'area'){                        // Kreisel: dreht sich torkelnd einmal herum (Spiegeln), Flasche fliegt im Bogen
    const D = 760;
    part(h, '.dk-body', [62, 157], [[null], ['translateX(-4px) rotate(-9deg) skewX(4deg)', .22, 'cubic-bezier(.3,0,.5,1)'], ['translateX(6px) rotate(13deg) skewX(-7deg)', .48, 'cubic-bezier(.12,.85,.25,1)'], ['translateX(5px) rotate(11deg) skewX(-6deg)', .6], ['translateX(-1px) rotate(-3deg)', .82, 'cubic-bezier(.3,0,.3,1)'], [null, 1]], D);
    arm(h, R, [[null], [[118, 60], .3], [[116, 70], .6], [null, 1]], D);
    arm(h, L, [[null], [[12, 72], .3], [[16, 80], .6], [null, 1]], D);
    part(h, '.dk-head', [63, 58], [[null], ['rotate(-10deg)', .3], ['rotate(12deg)', .62], [null, 1]], D);
  } else if(m === 'pierce'){                 // tiefer Ausfall, Flasche stößt gerade nach vorn, Körper zittert nach
    const D = 680;
    part(h, '.dk-body', [62, 157], [[null], ['translate(-2px,3px) rotate(-6deg)', .2], ['translate(10px,5px) rotate(12deg)', .4, OUT], ['translate(9px,5px) rotate(10deg)', .6], ['translate(4px,2px) rotate(3deg)', .8], [null, 1]], D);
    arm(h, R, [[null], [[92, 70], .2], [[126, 72], .4, OUT], [[124, 72], .62], [null, 1]], D);
    arm(h, L, [[null], [[20, 64], .4], [null, 1]], D);
    part(h, '.dk-head', [63, 58], [[null], ['rotate(-8deg)', .4], ['rotate(-4deg)', .66], [null, 1]], D);
  } else {                                   // Einzel / Multi: Schwanken in den Schlag, abwechselnd Becher-Hand und Flasche
    const D = last ? 440 : m === 'hit' ? 420 : 330, odd = m === 'hit' || n % 2 === 1, s = odd ? 1 : -1;
    part(h, '.dk-body', [62, 157], [[null], [`rotate(${-4 * s}deg)`, .16], [`translateX(${3 * k}px) rotate(${(odd ? 9 : 5) * k}deg)`, .42, OUT], [null, 1]], D);
    if(odd) arm(h, L, [[null], [[30, 70], .16], [[74 + 4 * k, 70], .42, OUT], [null, 1]], D);
    else arm(h, R, [[null], [[100, 50], .16], [[120 * (k > 1 ? 1.02 : 1), 64], .42, OUT], [null, 1]], D);
    part(h, '.dk-head', [63, 58], [[null], [`rotate(${odd ? -9 : 6}deg)`, .42], [null, 1]], D);
  }
}
function dk5Hurt(h, big){ if(br5Off() || !a3Q(h, '.dk-head')) return; const {part, wince} = BR5A, k = big ? 1.5 : 1, D = big ? 600 : 460;
  part(h, '.dk-body', [62, 157], [[null], [`rotate(${-5 * k}deg)`, .16, 'ease-out'], [`rotate(${3 * k}deg)`, .42], [`rotate(${-1.4 * k}deg)`, .7], [null, 1]], D);
  part(h, '.dk-head', [63, 58], [[null], [`rotate(${-10 * k}deg)`, .2], ['rotate(6deg)', .5], [null, 1]], D);
  wince(h, 'dk', D); }
/* Ruhe A: großer Schluck aus der Flasche (Kopf in den Nacken), dann ein Hickser mit Hüpfer und Blase */
function dk5RestA(h){ const {part, arm} = BR5A, D = 3000;
  /* Flasche vor dem Gesicht: Hand auf Mundhöhe rechts vom Kopf, Korken zeigt zum Mund (Arm liegt in der Zeichnung vor dem Kopf) */
  arm(h, DK5A.R, [[null], [[88, 52], .18], [[81, 56], .3], [[81.6, 56.4], .42], [[81, 56], .54], [[88, 54], .64], [null, .76], [null, 1]], D);
  part(h, '.dk-gA', [104.4, 62.6], [[null], ['rotate(4deg)', .18], ['rotate(23deg)', .3], ['rotate(30deg)', .38], ['rotate(24deg)', .46], ['rotate(31deg)', .52], ['rotate(10deg)', .64], [null, .76], [null, 1]], D);
  part(h, '.dk-head', [63, 58], [[null], ['rotate(-6deg)', .2], ['rotate(-10deg) translateY(-1px)', .32], ['rotate(-12deg) translateY(-1px)', .54], [null, .68], ['translateY(-2px) rotate(4deg)', .78], [null, .86], [null, 1]], D);
  part(h, '.dk-body', [62, 157], [[null], [null, .74], ['translateY(-5px) scaleY(1.02)', .78, 'ease-out'], ['translateY(.6px) scaleY(.985)', .84, 'ease-in'], [null, .9], [null, 1]], D);
  BR5A.show(h, '.dk-eyesC', [[0], [1, .18], [1, .6], [0, .66], [0]], D); BR5A.show(h, '.dk-eyes', [[1], [0, .18], [0, .6], [1, .66], [1]], D);
  BR5A.show(h, '.dk-mouthO', [[0], [1, .74], [1, .84], [0, .9], [0]], D); BR5A.show(h, '.dk-mouth', [[1], [0, .74], [0, .84], [1, .9], [1]], D);
  a3Later(h, D * .78, () => { const g = a3Add(h, `<g><circle cx="74" cy="44" r="3.6" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width=".8"/><circle cx="72.8" cy="42.8" r="1" fill="#fff"/></g>`);
    if(g){ g.animate([{transform:'translate(0,0) scale(.3)', opacity:0}, {transform:'translate(4px,-6px) scale(1)', opacity:1, offset:.35}, {transform:'translate(8px,-16px) scale(1.25)', opacity:0}], {duration:800, easing:'ease-out'}); a3Kill(g, 820); } });
  return 'dkswig'; }
/* Ruhe B: Torkelt zur Seite, fängt sich im Kranich-Stand (ein Bein, Arme weit), kehrt zurück */
function dk5RestB(h){ const {part, arm} = BR5A, D = 3200;
  part(h, '.dk-body', [62, 157], [[null], ['translateX(-6px) rotate(-9deg)', .18], ['translateX(4px) rotate(10deg)', .34], ['translateX(2px) rotate(3deg)', .44], ['translateX(2px) translateY(-2px) rotate(0deg)', .52], ['translateX(2px) translateY(-2px) rotate(-1deg)', .76], [null, .9], [null, 1]], D);
  part(h, '.dk-legs', [62, 120], [[null], [null, .44], ['translateY(-1px)', .52], ['translateY(-1px)', .76], [null, .9], [null, 1]], D);
  arm(h, DK5A.L, [[null], [[24, 60], .2], [[18, 66], .36], [[14, 58], .52], [[15, 58], .76], [null, .9], [null, 1]], D);
  arm(h, DK5A.R, [[null], [[108, 72], .2], [[112, 52], .36], [[114, 50], .52], [[113, 50], .76], [null, .9], [null, 1]], D);
  part(h, '.dk-head', [63, 58], [[null], ['rotate(10deg)', .18], ['rotate(-10deg)', .34], ['rotate(4deg)', .52], ['rotate(4deg)', .76], [null, .9], [null, 1]], D);
  return 'dkstumble'; }

/* ---------- Einhaengen ---------- */
H5A.hook('drunkmaster', dk5Pose); H5HURT.drunkmaster = dk5Hurt; h5Rest('drunkmaster', [dk5RestA, dk5RestB]);
DEATH_STYLE.drunkmaster = 'a5drunk';
/* Tod a5drunk: torkelt, Flasche faellt, prallt ab, rollt aus, Weinpfuetze, sie loest sich in Blaeschen auf */
{ const {OL, P, F, S, gl, spark, rnd, f1} = BR5, {G, SPL, nc, ground, rise} = H5D, SM = a3Smil, ST = a3SmilT;
  /* ---------- a5drunk: Flasche fällt, prallt ab, rollt aus, Wein-Pfütze; Bläschen aus der Figur; Haarband segelt herab; ein Bläschen steigt immer wieder aus der Flasche ---------- */
  { const gourd = `<g opacity="0">${SM('opacity', '0;1', .02, 1.12)}<g>${ST('translate', '104.4 62.6;105 60;106 146.6;108 140;109 146.6;112 147;114 147', 1.25, 1.12, ' keyTimes="0;.06;.3;.4;.5;.75;1"' + SPL(6, '.45 0 .7 .7'))}
      <g>${ST('rotate', '-16;-22;40;60;72;86;84', 1.25, 1.12, ' keyTimes="0;.06;.3;.4;.5;.75;1"')}${DK5.gourd}</g></g></g>`;
    const puddle = `<ellipse cx="132" cy="157.4" rx="0" ry="0" fill="#c0202a" opacity=".55">${SM('rx', '0;9', .6, 2.3)}${SM('ry', '0;2', .6, 2.3)}</ellipse><ellipse cx="130" cy="156.8" rx="0" ry=".5" fill="#fff" opacity=".4">${SM('rx', '0;3', .6, 2.4)}</ellipse>`;
    const bub = (x, y, r, b, d, dx) => `<g opacity="0">${SM('opacity', '0;.95;.8;0', d, b, ' keyTimes="0;.15;.7;1"')}<g>${ST('translate', `${x} ${y};${f1(+x + +dx)} ${f1(y - 30 - r * 6)}`, d, b, SPL(1, '.2 .6 .4 1'))}
      <circle r="${r}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".85" stroke-width=".7"/><circle cx="${f1(-r * .35)}" cy="${f1(-r * .35)}" r="${f1(r * .3)}" fill="#fff"/></g></g>`;
    let bubs = ''; for(let i = 0; i < 22; i++){ const y = 150 - (i / 22) * 90 + rnd(i, 1) * 10; bubs += bub(f1(46 + rnd(i, 2) * 34), f1(y), f1(1 + rnd(i, 3) * 2.2), f1(1.6 + (i / 22) * .6 + rnd(i, 4) * .2), f1(1 + rnd(i, 5) * .7), f1((rnd(i, 6) - .5) * 14)); }
    const rib = `<g opacity="0">${SM('opacity', '0;1;1', 1.4, 2.0, ' keyTimes="0;.05;1"')}<g>${ST('translate', '68 25;60 60;72 100;62 138;66 155', 1.4, 2.0, ' keyTimes="0;.25;.5;.78;1"' + SPL(4))}
      <g>${ST('rotate', '0;-30;25;-20;70', 1.4, 2.0, ' keyTimes="0;.25;.5;.78;1"')}${P('M0 0 Q6 -4 10 0 Q6 3 0 0Z M0 0 Q2 6 0 11 L2.6 11.4 Q4 5 1 0Z', 'url(#dkRed)', 1)}</g></g></g>`;
    const loop = `<g opacity="0">${SM('opacity', '0;1', .01, 3.2)}<circle cx="131" cy="143" r="1.6" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width=".6" opacity="0">
      <animate attributeName="opacity" values="0;.9;0" dur="2.4s" begin="3.2s" repeatCount="indefinite"/><animate attributeName="cy" values="144;128" dur="2.4s" begin="3.2s" repeatCount="indefinite"/><animate attributeName="r" values="1;2.2" dur="2.4s" begin="3.2s" repeatCount="indefinite"/></circle></g>`;
    DEATH_PROPS.a5drunk = {b:G(puddle), f:`<defs>${DK5.defs}</defs>` + G(gourd + bubs + rib + loop)}; }
}
/* Klaenge: Tod a5drunk, Ruhe dkswig (grosser Schluck + Hickser) / dkstumble (torkeln, Kranich-Stand) */
{ const {kit, osc, gainEnv, decayEnv, lp, bp, noiseSrc, hz} = HSND5;
Object.assign(HSND5.DEATH, {
    a5drunk(c, g, t){ const K = kit(c, g);
      K.chirp(t + .9, 430, 260, .14, .03, 'triangle');
      K.chirp(t + 1.15, 300, 180, .2, .012, 'triangle');
      K.thud(t + 1.47, .16); K.chirp(t + 1.47, 260, 200, .22, .03); K.thud(t + 1.62, .07); K.chirp(t + 1.62, 280, 220, .12, .015);
      { const n = noiseSrc(c, t + 1.68, t + 2.4), x = lp(c, 320), e = gainEnv(c, t + 1.68, .05, .05, .45, .2); n.connect(x); x.connect(e); e.connect(g.sfx); }
      [1.8, 2.0, 2.18].forEach((d, i) => K.chirp(t + d, 240 - i * 10, 190, .08, .012));
      { const n = noiseSrc(c, t + 2.3, t + 2.8), x = bp(c, 700, .8), e = gainEnv(c, t + 2.3, .08, .012, .2, .2); n.connect(x); x.connect(e); e.connect(g.sfx); }
      for(let i = 0; i < 9; i++){ const tt = t + 1.65 + i * .13 + Math.random() * .04; K.chirp(tt, 420 + Math.random() * 180, 820, .07, .012 * (1 - i * .07), 'sine', true); } },
});
Object.assign(HSND5.IDLE, {
    dkswig(c, g, t){ const K = kit(c, g); [.75, .98, 1.22].forEach((d, i) => { K.chirp(t + d, 210 - i * 15, 120, .16, .03); K.nz(t + d, 380, 2, .1, .012); });
      K.chirp(t + 2.34, 430, 270, .13, .03, 'triangle'); K.chirp(t + 2.5, 600, 900, .07, .008, 'sine', true); },
    dkstumble(c, g, t){ const K = kit(c, g); [.25, .55, 1.0].forEach(d => K.nz(t + d, 380, 1, .08, .03, 'lp'));
      { const o = osc(c, 'triangle', 290, t + .35, t + 1.2), e = gainEnv(c, t + .35, .1, .01, .5, .2); o.frequency.linearRampToValueAtTime(420, t + .75); o.frequency.linearRampToValueAtTime(300, t + 1.15); o.connect(e); e.connect(g.sfx); }
      K.thud(t + 1.65, .08); K.ring(t + 1.7, [784], .005, .4); K.nz(t + 2.95, 380, 1, .06, .02, 'lp'); },
});
}
