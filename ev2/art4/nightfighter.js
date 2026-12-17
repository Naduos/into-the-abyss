/* === Street Fighter at Night v2 (16.12., nach Feedback): böser, matter, Charakter des alten Modells.
   Geschlossener dunkler Anzug, Hemd und Krawatte korrekt, Arme hängen schwer herab: links der Koffer (blutbespritzt), rechts die Faust mit Schlagring.
   Tief gezogene Brauen, Augen im Schatten, schmale Schlitze, verächtlicher Mund, genähter Schnitt auf der Wange mit Blut, Bartschatten.
   Neonkante nur noch schwach (Nachtlicht). Drehpunkte: Kopf 62/58, Schulter L 43/65, Ellbogen L 36/88, Schulter R 81/65, Ellbogen R 90/86, Faust 98/105.6. === */
const SF5 = (() => {
  const {OL, f1, P, F, S, gl, limb, lg, CL, shadow, spark, neon, rg} = BR5;
  const NM = '#ff3ad8', NC = '#3ae8ff', SKO = '#3e1a0a', BL = '#9a1018';
  const J = {head:[62, 58], shL:[43, 65], elL:[36, 88], hL:[32.6, 105], shR:[81, 65], elR:[90, 86], fist:[98, 105.6]};
  const defs = lg('sfSk', [[0, '#e6b28c'], [1, '#bc7c54']]) + lg('sfSkA', [[0, '#dca480'], [1, '#b47048']], 1, 0)
    + lg('sfSuit', [[0, '#30375a'], [.6, '#1c2038'], [1, '#0e1020']]) + lg('sfSuitL', [[0, '#3a4268'], [1, '#1a1e36']]) + lg('sfSlv', [[0, '#2a3050'], [1, '#141830']], 1, 0)
    + lg('sfPant', [[0, '#1e2238'], [1, '#0a0c16']]) + lg('sfShirt', [[0, '#e4e6ee'], [1, '#a4aabe']]) + lg('sfTie', [[0, '#c4222c'], [1, '#64080e']])
    + lg('sfHair', [[0, '#262a40'], [1, '#05060a']]) + lg('sfCase', [[0, '#7e4a28'], [.55, '#5a3218'], [1, '#2e170a']])
    + lg('sfBrass', [[0, '#e2c060'], [.5, '#c4922a'], [1, '#6e4608']]) + lg('sfShoe', [[0, '#26262e'], [1, '#060608']])
    + rg('sfIris', [[0, '#d8a040'], [.6, '#8a4a10'], [1, '#2a1004']], .5, .35, .7);
  const blood = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q-1.8 .6 -2.2 2.6 q.8 1.6 1.8 .4 q.6 2.4 1.4 .4 q1 -1.6 .6 -3.4Z" fill="${BL}" stroke="#3a0406" stroke-width=".5"/>`;

  /* ---------- Beine ---------- */
  const pants = 'M45 114 L43 148.6 H56.4 L60.6 121 H63.4 L67.6 148.6 H81 L79 114Z';
  const legs = `<g class="sf-legs">${CL('sfcP', pants, 'url(#sfPant)', F('M60.6 121 L56.4 149 H50.4 L54.4 120Z', '#000', .35) + F('M79 112 L81 149 H75.4 L75.6 112Z', '#000', .3) + S('M50 118 L48.8 146 M74 124 L74.8 146', '#3a4260', .8, .5), 2)}
    ${CL('sfcSL', 'M41.6 147.6 H57 Q58.6 152 57.8 157 H38.6 Q35.4 157 36 153.4 Q37 149.4 41.6 147.6Z', 'url(#sfShoe)', S('M40 151.6 Q44 150 48.6 150.6', '#5a5a6a', .8, .7), 1.8)}
    ${CL('sfcSR', 'M82.4 147.6 H67 Q65.4 152 66.2 157 H85.4 Q88.6 157 88 153.4 Q87 149.4 82.4 147.6Z', 'url(#sfShoe)', S('M84 151.6 Q80 150 75.4 150.6', '#5a5a6a', .8, .7), 1.8)}</g>`;

  /* ---------- Oberkörper: geschlossenes Sakko ---------- */
  const neck = P('M56.4 51 H67.6 V63.4 Q62 65.4 56.4 63.4Z', 'url(#sfSk)', 1.6) + F('M56.4 51 H67.6 V58.6 Q62 61.6 56.4 58.6Z', SKO, .38);
  const jacketD = 'M41.4 62 Q52 57.6 62 59 Q72 57.6 82.6 62 Q86.6 80 85.6 117.4 Q74 121 62 118.6 Q50 121 38.4 117.4 Q37.4 80 41.4 62Z';
  const stripes = [...Array(14)].map((_, i) => `M${f1(37 + i * 3.6)} 56 L${f1(36 + i * 3.6)} 122`).join(' ');
  const jacket = CL('sfcJ', jacketD, 'url(#sfSuit)', S(stripes, '#7a84b8', .4, .13) + F('M36 58 Q44 88 42 122 H34Z', '#000', .3) + F('M88 58 Q80 88 82 122 H90Z', '#000', .38)
      + F('M62 84 L60 119 H64Z', '#000', .3) + S('M44 106.6 H54 M70 106.6 H80', '#060810', 1.2, .8) + S('M45 90 Q50 94 56 92 M79 90 Q74 94 68 92', '#060810', .8, .45) + S('M62 103 L60.6 119', '#060810', 1.2), 2.2);
  const shirt = P('M55.4 60.4 L62 85 L68.6 60.4 Q62 58.4 55.4 60.4Z', 'url(#sfShirt)', 1.3) + F('M55.4 60.4 L58 70 L62 66Z', '#8a90a8', .4)
    + P('M55.2 59.8 L58.6 67 L62 63.4 L57.6 58.6Z', 'url(#sfShirt)', 1.1) + P('M68.8 59.8 L65.4 67 L62 63.4 L66.4 58.6Z', 'url(#sfShirt)', 1.1);
  const tie = `<g class="sf-tie">${P('M59.8 63.4 L64.2 63.4 L63.4 67.4 L60.6 67.4Z', 'url(#sfTie)', 1.1)}${CL('sfcT', 'M60.6 67.4 L63.4 67.4 L65.2 82 L62 86 L58.8 82Z', 'url(#sfTie)', S('M58 72 L66 69 M58 77 L66 74 M58 82 L66 79', '#4a0408', 1, .5), 1.2)}</g>`;
  const lapels = P('M55.4 60.4 L62 85 L58.4 87.4 L49.6 72.6 L52.8 68.6 L48.6 65.4 Q50.8 61.6 55.4 60.4Z', 'url(#sfSuitL)', 1.3)
    + P('M68.6 60.4 L62 85 L65.6 87.4 L74.4 72.6 L71.2 68.6 L75.4 65.4 Q73.2 61.6 68.6 60.4Z', 'url(#sfSuitL)', 1.3)
    + S('M54 63 L56.6 72', '#6a74a0', .7, .5) + `<circle cx="62" cy="91.4" r="1.5" fill="#06080e" stroke="#4a5274" stroke-width=".5"/><circle cx="62" cy="99" r="1.5" fill="#06080e" stroke="#4a5274" stroke-width=".5"/>`;
  const rimT = '';
  const torso = `<g class="sf-tor">${neck}${jacket}${shirt}${tie}${lapels}${rimT}</g>`;

  /* ---------- Koffer (blutbespritzt), linker Arm hängt ---------- */
  const caseG = `${S('M26.6 109.6 Q26.6 103.6 32 103.6 Q37.4 103.6 37.4 109.6', OL, 4.2)}${S('M26.6 109.6 Q26.6 103.6 32 103.6 Q37.4 103.6 37.4 109.6', '#4a2610', 2.2)}
    ${CL('sfcCa', 'M19.4 109 H44.6 Q47.6 109 47.6 112 V128 Q47.6 131.4 44.4 131.4 H19.6 Q16.4 131.4 16.4 128 V112 Q16.4 109 19.4 109Z', 'url(#sfCase)',
      F('M16 123 H48 V132 H16Z', '#000', .28) + S('M18.8 113.6 H45.2', '#1e0c04', 1.3) + S('M39 119 l3 2.4 M37.6 122.4 l2.2 1.4 M22 124 l2 1', '#1e0c04', .8, .6) + F('M16.4 109 H21 V113 H16.4Z M43 109 H47.6 V113 H43Z', '#a8822a', .9), 1.9)}
    ${P('M30 111.6 H34 V115 H30Z', 'url(#sfBrass)', .9)}${blood(17.6, 125)}${blood(45, 110, .9)}${blood(44.6, 126)}${blood(25, 129.6, .7)}`;
  const armL = `<g class="sf-armL">${limb('M43 65 L36 88', 12.6, 'url(#sfSlv)')}${S('M40.4 69 Q37.4 77 36.2 84', '#4a5276', .8, .45)}
    <g class="sf-foreL">${limb('M36 88 L33.6 101', 11.2, 'url(#sfSlv)')}${S('M36 88 L33.6 101', '#000', 3, .15)}
      ${P('M28.4 100 L38.4 101.6 L37.8 104.8 L27.8 103.2Z', 'url(#sfShirt)', 1.1)}
      <g class="sf-caseW"><g class="sf-case">${caseG}
        ${P('M27.8 102.6 Q32 100.2 36.2 102.6 L36.4 106.8 Q32 109 27.6 106.8Z', 'url(#sfSkA)', 1.3)}${S('M29.8 103.4 V107.2 M32 103 V108 M34.2 103.4 V107.2', SKO, .75, .8)}
      </g></g></g></g>`;
  /* ---------- rechter Arm hängt, Faust mit Schlagring (Blut an den Ringen) ---------- */
  const fist = `${CL('sfcF', 'M91.4 101.6 Q91.4 98.6 94.4 98.6 H101.6 Q104.6 98.6 104.6 101.6 V109 Q104.6 112.4 101.2 112.4 H94.8 Q91.4 112.4 91.4 109Z', 'url(#sfSkA)',
      F('M91 108 H105 V113 H91Z', SKO, .3) + S('M94.8 106.6 V111.6 M98 106.8 V112 M101.2 106.6 V111.6', SKO, .8, .8), 1.6)}
    <g class="sf-kn">${P('M90.4 101.4 Q90.4 99.6 92.4 99.6 H103.6 Q105.6 99.6 105.6 101.4 V105.2 Q105.6 107 103.6 107 H92.4 Q90.4 107 90.4 105.2Z', 'url(#sfBrass)', 1.3)}
      ${[0, 1, 2, 3].map(i => `<circle cx="${f1(93 + i * 3.35)}" cy="103.3" r="1.35" fill="#1a1006" stroke="#5a3a08" stroke-width=".5"/>`).join('')}${S('M92.4 100.6 H103.6', '#fff0b0', .7, .3)}${blood(101.6, 106.2, .8)}${blood(95, 106.6, .6)}
      <g class="sf-glint" opacity="0">${spark(105, 100, .9, 1)}</g></g>`;
  const armR = `<g class="sf-armR">${limb('M81 65 L90 86', 12.6, 'url(#sfSlv)')}${S('M83.6 68 Q87.6 76 89.4 83', '#000', 2.4, .3)}
    <g class="sf-foreR">${limb('M90 86 L96.2 98.4', 11.2, 'url(#sfSlv)')}${P('M90.2 97 L100.6 96 L100.8 99.4 L90.6 100.4Z', 'url(#sfShirt)', 1.1)}${fist}</g></g>`;

  /* ---------- Kopf: Augen im Schatten, finsterer Blick ---------- */
  const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
    return `<g class="${cls}"><path d="M${X(-3.6)} 42.2 Q${X(0)} 40 ${X(3.8)} 41 Q${X(.4)} 43.8 ${X(-3.6)} 42.2Z" fill="#ece6dc"/>
      <circle cx="${X(.6)}" cy="41.9" r="1.55" fill="url(#sfIris)"/><circle cx="${X(.6)}" cy="41.9" r=".7" fill="#0e0602"/><circle cx="${X(1.1)}" cy="41.4" r=".35" fill="#fff" opacity=".7"/>
      <path d="M${X(-4)} 42 Q${X(0)} 39.6 ${X(4.2)} 40.4" stroke="${OL}" stroke-width="1.9" fill="none" stroke-linecap="round"/></g>`; };
  const face = 'M48 36 Q48 22.6 62 22 Q76 22.6 76 36 L75.6 45 Q74.4 52 69.4 56 Q62 59.8 54.6 56 Q49.6 52 48.4 45Z';
  const faceIn = F('M73 28 Q80 44 70 58 H80 V26Z', SKO, .3) + F('M48 44 Q51 56.6 62 59.6 Q73 56.6 76 44 Q72 52.6 62 54 Q52 52.6 48 44Z', '#2a2e44', .34)
    + F('M49.6 35.6 Q55 37.4 60.6 39.6 L61 42.8 Q55 41 49.6 40.6Z M74.4 35.6 Q69 37.4 63.4 39.6 L63 42.8 Q69 41 74.4 40.6Z', SKO, .42)
    ;
  const hair = CL('sfcH', 'M46.8 38 Q45 24 51.6 18.6 Q58.6 13.8 66.6 14.6 Q76 15.8 78.2 23.6 Q79.4 30 77.4 38 Q76.4 30.6 72.6 28.2 Q66 26.8 60.6 27.4 Q56 26.4 51.6 29.6 Q48 32.6 46.8 38Z', 'url(#sfHair)',
      S('M50.4 26 Q56.6 20.4 66.6 19.6 M53 29.4 Q61 24 72.6 23.6', '#3a4060', .8, .7) + S('M58 18 Q54 22 53 27', '#05060a', 1, .8) + gl('M54.6 19.6 Q61 16.4 69 17.4', .5, 1.2), 1.8);
  const ears = P('M48.2 38.6 Q44.4 37.8 44.6 42.4 Q45 46.6 48.8 46.6Z', 'url(#sfSk)', 1.5) + P('M75.8 38.6 Q79.6 37.8 79.4 42.4 Q79 46.6 75.2 46.6Z', 'url(#sfSk)', 1.5) + S('M46.6 40.8 Q47.6 42.4 46.8 44.4 M77.4 40.8 Q76.4 42.4 77.2 44.4', SKO, .8, .6);
  const brows = `<g class="sf-brows">${P('M49.4 34.6 Q55 34.4 61 38.8 L60.4 40.4 Q55 37.4 49.6 37Z', '#0c0a12', 1)}${P('M74.6 34.6 Q69 34.4 63 38.8 L63.6 40.4 Q69 37.4 74.4 37Z', '#0c0a12', 1)}</g>`;
  const nose = S('M62.6 41.6 Q64.6 46.6 62.2 48.4 Q60.6 48.8 60 47.8', SKO, 1.2);
  const scar = `${S('M69.4 43.6 L72.8 51', '#8a2a22', 1.2)}${S('M69.6 45.6 l1.6 -.6 M70.6 47.6 l1.6 -.6 M71.6 49.6 l1.6 -.6', '#2a0a06', .7)}${blood(72.6, 51.4, .55)}`;
  const mouth = `<g class="sf-mouth">${S('M56.6 54 Q58 52.2 62 52.2 Q65.6 52.2 67.6 53.6', '#2a0e06', 1.6)}${S('M59.6 55.4 Q62 56.2 64.4 55.4', '#9a5a3a', .8, .5)}</g>`;
  const mouthO = `<g class="sf-mouthO" opacity="0">${P('M58.4 52.2 Q62 50.4 65.6 52.2 Q64.6 55.8 62 55.8 Q59.4 55.8 58.4 52.2Z', '#4a1010', .9)}${F('M59.6 52.2 Q62 51.2 64.4 52.2 L64 53 Q62 52.4 60 53Z', '#e8e0d0')}</g>`;
  const eyesC = `<g class="sf-eyesC" opacity="0">${F('M50.4 39.6 H59.8 V44.2 H50.4Z M64.2 39.6 H73.6 V44.2 H64.2Z', 'url(#sfSk)')}${S('M51 42.4 Q55 44 59 42 M65 42 Q69 44 73 42.4', OL, 1.6)}</g>`;
  const rimH = '';
  const head = `<g class="sf-headW"><g class="sf-head">${ears}${CL('sfcFa', face, 'url(#sfSk)', faceIn, 2)}${eye(55.4, -1, 'sf-eyes')}${eye(68.6, 1, 'sf-eyes')}${eyesC}
    ${brows}${nose}${scar}${mouth}${mouthO}${hair}<g class="sf-strand"></g>${rimH}</g></g>`;

  const body = `${shadow(42)}<g class="sf-all">${legs}<g class="sf-breath">${torso}${armL}${armR}${head}</g></g>`;
  return {J, svg:A3.sv(body, defs), defs, caseG};
})();
SPEC_ART.nightfighter = SF5.svg; try { SPEC_ART_BASE.nightfighter = SF5.svg; } catch(e){}

/* ======================================================================= Street Fighter at Night */
const SF5A = {L:{sh:[43, 65], el:[36, 88], gl:[32.6, 105], up:'.sf-armL', fo:'.sf-foreL'}, R:{sh:[81, 65], el:[90, 86], gl:[98, 105.6], up:'.sf-armR', fo:'.sf-foreR'}};
function sf5Pose(h, m, n, last){ const {arm, part, OUT, IN} = BR5A, k = last ? 1.18 : 1, R = SF5A.R, L = SF5A.L;
  if(m === 'area'){                       // Koffer-Rundumschlag: ausholen, weiter Bogen über die Gegnerseite, nachfedern
    const D = 720;
    arm(h, L, [[null], [[40, 20, 'r'], .22, 'ease-out'], [[-128, -10, 'r'], .5, IN], [[-122, -6, 'r'], .62], [null, 1]], D);
    part(h, '.sf-case', [32, 104], [[null], ['rotate(18deg)', .22], ['rotate(-70deg)', .5], ['rotate(-40deg)', .64], [null, 1]], D);
    part(h, '.sf-all', [62, 157], [[null], ['translateX(-2px) rotate(-3deg)', .22], ['translateX(4px) rotate(5deg)', .5, OUT], ['translateX(2px) rotate(2deg)', .7], [null, 1]], D);
    part(h, '.sf-head', [62, 58], [[null], ['rotate(-6deg)', .22], ['rotate(7deg)', .5], [null, 1]], D);
    arm(h, R, [[null], [[96, 80], .3], [null, 1]], D);
  } else if(m === 'pierce'){                // Ausfallschritt mit geradem Stoß, Faust bleibt kurz stehen
    const D = 640;
    arm(h, R, [[null], [[84, 70], .2, 'ease-in'], [[124, 66], .38, OUT], [[123, 66], .68], [null, 1]], D);
    part(h, '.sf-all', [62, 157], [[null], ['translateX(-2px) rotate(-2deg)', .2], ['translateX(8px) rotate(6deg)', .38, OUT], ['translateX(7px) rotate(5deg)', .68], [null, 1]], D);
    part(h, '.sf-head', [62, 58], [[null], ['rotate(-4deg)', .38], [null, 1]], D);
    arm(h, L, [[null], [[24, 98], .38], [null, 1]], D);
    BR5A.show(h, '.sf-glint', [[0], [1, .36], [0, .6], [0]], D);
  } else if(m === 'multi' && n % 2 === 0){  // jeder zweite Treffer: Koffer von unten nach vorn
    const D = last ? 420 : 340;
    arm(h, L, [[null], [[-62 * k, 8, 'r'], .4, OUT], [null, 1]], D);
    part(h, '.sf-case', [32, 104], [[null], [`rotate(${-30 * k}deg)`, .4], [null, 1]], D);
    part(h, '.sf-all', [62, 157], [[null], [`translateX(${2 * k}px) rotate(${3 * k}deg)`, .4], [null, 1]], D);
  } else {                                  // Jab (Einzel, Multi ungerade; letzter etwas größer)
    const D = last ? 420 : m === 'hit' ? 380 : 320;
    arm(h, R, [[null], [[92, 68], .14, 'ease-in'], [[122, 62 + (n % 3) * 3], .4, OUT], [null, 1]], D);
    part(h, '.sf-all', [62, 157], [[null], [`translateX(${5 * k}px) rotate(${4 * k}deg)`, .4, OUT], [null, 1]], D);
    part(h, '.sf-head', [62, 58], [[null], [`rotate(${-3 * k}deg)`, .4], [null, 1]], D);
    part(h, '.sf-case', [32, 104], [[null], ['rotate(10deg)', .45], [null, 1]], D);
    BR5A.show(h, '.sf-glint', [[0], [1, .4], [0, .7], [0]], D);
  }
}
function sf5Hurt(h, big){ if(br5Off() || !a3Q(h, '.sf-head')) return; const {part, wince} = BR5A, k = big ? 1.5 : 1, D = big ? 520 : 400;
  part(h, '.sf-all', [62, 157], [[null], [`translateX(${-3 * k}px) rotate(${-2.6 * k}deg)`, .18, 'ease-out'], [`translateX(${.8 * k}px) rotate(${.8 * k}deg)`, .5], [null, 1]], D);
  part(h, '.sf-head', [62, 58], [[null], [`rotate(${-8 * k}deg)`, .2], ['rotate(2deg)', .55], [null, 1]], D);
  part(h, '.sf-case', [32, 104], [[null], ['rotate(-12deg)', .25], ['rotate(5deg)', .6], [null, 1]], D);
  wince(h, 'sf', D); }
/* Ruhe A: Nacken knacken links/rechts (Knack-Striche), Krawatte geradeziehen */
function sf5RestA(h){ const {part, arm} = BR5A, D = 2600;
  part(h, '.sf-head', [62, 58], [[null], ['rotate(15deg)', .14], ['rotate(17deg)', .22], ['rotate(-15deg)', .4], ['rotate(-17deg)', .48], [null, .62], [null, 1]], D);
  arm(h, SF5A.R, [[null], [null, .64], [[68, 72], .76], [[67, 70], .86], [null, 1]], D);
  part(h, '.sf-tie', [61.4, 68], [[null], [null, .7], ['translate(1px,1px) rotate(5deg)', .76], ['translateY(-1px)', .86], [null, 1]], D);
  [[.18, 1], [.44, -1]].forEach(([o, s]) => a3Later(h, D * o, () => { const x = 62 + s * 13; const g = a3Add(h, `<path d="M${x} 52 l${s * 4} -3 M${x + s} 56 l${s * 5} 0 M${x} 60 l${s * 4} 3" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`);
    if(g){ g.animate([{opacity:0}, {opacity:.95, offset:.15}, {opacity:0}], {duration:320}); a3Kill(g, 340); } }));
  return 'sfcrack'; }
/* Ruhe B: Blick auf die Uhr, Seufzer-Hauch, Schlagring anhauchen und am Revers polieren → Glanz */
function sf5RestB(h){ const {part, arm} = BR5A, D = 3400;
  arm(h, SF5A.L, [[null], [[44, 74], .14], [[45, 73], .34], [null, .46], [null, 1]], D);
  part(h, '.sf-case', [32, 104], [[null], ['rotate(146deg)', .14], ['rotate(164deg)', .34], [null, .46], [null, 1]], D);
  part(h, '.sf-head', [62, 58], [[null], ['rotate(-8deg) translateY(1px)', .14], ['rotate(-8deg) translateY(1px)', .34], ['rotate(4deg)', .5], ['rotate(10deg)', .6], ['rotate(-6deg)', .78], [null, .9], [null, 1]], D);
  arm(h, SF5A.R, [[null], [null, .46], [[74, 56], .56], [[75, 56], .62], [[73, 76], .7], [[79, 80], .74], [[73, 77], .78], [[79, 81], .82], [null, .92], [null, 1]], D);
  a3Later(h, D * .4, () => { const [x, y] = [70, 54]; const g = a3Add(h, `<g fill="#e8f0ff" opacity=".7">${[0, 1, 2].map(i => `<circle cx="${x + i * 3}" cy="${y - i}" r="${1.6 + i * .5}"/>`).join('')}</g>`);
    if(g){ g.animate([{opacity:0, transform:'translate(0,0)'}, {opacity:.7, offset:.2}, {opacity:0, transform:'translate(8px,-4px)'}], {duration:700}); a3Kill(g, 720); } });
  a3Later(h, D * .58, () => { const g = a3Add(h, `<g fill="#e8f0ff">${[0, 1].map(i => `<circle cx="${77 + i * 2.6}" cy="${60 - i}" r="${1.4 + i * .4}"/>`).join('')}</g>`);
    if(g){ g.animate([{opacity:0}, {opacity:.6, offset:.3}, {opacity:0}], {duration:500}); a3Kill(g, 520); } });
  BR5A.show(h, '.sf-glint', [[0], [0, .88], [1, .92], [0, .98], [0]], D);
  a3Later(h, D * .9, () => AX.sparks(h, ['#fff6c0', '#ffe066', '#fff'], 5, Object.assign({dist:16, sz:3, shape:'glint', dur:420}, (() => { const p = a3Pos(h, 98, 66); return {dx:p.dx, dy:p.dy}; })())));
  return 'sfwatch'; }

/* ---------- Einhaengen ---------- */
H5A.hook('nightfighter', sf5Pose); H5HURT.nightfighter = sf5Hurt; h5Rest('nightfighter', [sf5RestA, sf5RestB]);
DEATH_STYLE.nightfighter = 'a5night';
/* Tod a5night: Treffer, sinkt aufs Knie, geht aus wie eine Leuchtreklame; Koffer faellt und springt auf, Scheine rutschen heraus, Schlagring klirrt */
{ const {OL, P, F, S, gl, spark, rnd, f1} = BR5, {G, SPL, nc, ground, rise} = H5D, SM = a3Smil, ST = a3SmilT;
  /* ---------- a5night: Koffer fällt, springt auf, Scheine rutschen heraus; Schlagring klirrt; Neon-Streifen; Neonschein am Boden ---------- */
  { const bill = (i, x0, y0, x1, y1, r1, b) => `<g opacity="0">${SM('opacity', '0;1', .05, b)}<g>${ST('translate', `${x0} ${y0};${f1((x0 + x1) / 2)} ${f1(Math.min(y0, y1) - 8)};${x1} ${y1}`, .7, b, ' keyTimes="0;.4;1"' + SPL(2))}
      <g>${ST('rotate', `0;${r1 * .5};${r1}`, .7, b, ' keyTimes="0;.4;1"')}${P('M-6 -3 H6 V3 H-6Z', '#d8eccc', .8)}<ellipse rx="1.8" ry="1.6" fill="none" stroke="#3a6a3a" stroke-width=".6"/>${S('M-4.6 -1.6 H-3 M3 1.6 H4.6', '#3a6a3a', .6)}</g></g></g>`;
    const closed = `<g>${SM('opacity', '0;1;1;0', 1.3, 0, ' keyTimes="0;.38;.98;1"')}<g>${ST('translate', '0 0;-1 -2;-3 25.6;-3 21.6;-3 25.6', .8, .5, ' keyTimes="0;.12;.55;.72;1"' + SPL(4, '.5 0 .8 .6'))}
      <g>${ST('rotate', '0 31 104;4 31 104;-6 31 104;2 31 104;0 31 104', .8, .5, ' keyTimes="0;.12;.55;.72;1"')}${SF5.caseG}</g></g></g>`;
    const open = `<g opacity="0">${SM('opacity', '0;1', .02, 1.3)}<g transform="translate(-3 25.6)">
      <g>${ST('translate', '0 4;0 -1.6;0 0', .28, 1.3, SPL(2))}${P('M17.2 113.6 L19.6 98.4 H42.4 L44.8 113.6Z', '#5a2e14', 1.6)}${P('M20.4 112 L22 100.6 H40 L41.6 112Z', '#2a1408', .8)}${gl('M21 99.8 H40.6', .35, .8)}</g>
      <g transform="translate(0 0)">${P('M15.4 113.6 H46.6 V128 Q46.6 131.4 43.4 131.4 H18.6 Q15.4 131.4 15.4 128Z', 'url(#sfCase)', 1.8)}${F('M15.4 124 H46.6 V128 Q46.6 131.4 43.4 131.4 H18.6 Q15.4 131.4 15.4 128Z', '#000', .22)}
        ${P('M23 113.6 H27 V117 H23Z M35 113.6 H39 V117 H35Z', 'url(#sfBrass)', .9)}${P('M19 112.8 L21 109.4 H41 L43 112.8Z', '#d8eccc', 1)}${S('M23 111 H39', '#3a6a3a', .6, .7)}</g></g></g>`;
    const bills = [bill(0, 25, 133, 4, 154, -70, 1.45), bill(1, 32, 133, 50, 155, 60, 1.55), bill(2, 28, 133, 36, 147, 160, 1.7)];
    const kn = `<g opacity="0">${SM('opacity', '0;1', .02, .62)}<g>${ST('translate', '0 0;2 -3;5 49;7 45;8 49', .7, .62, ' keyTimes="0;.12;.62;.78;1"' + SPL(4, '.5 0 .8 .6'))}
      <g>${ST('rotate', '0 98 103.3;14 98 103.3;170 98 103.3;190 98 103.3;180 98 103.3', .7, .62, ' keyTimes="0;.12;.62;.78;1"')}${P('M90.4 101.4 Q90.4 99.6 92.4 99.6 H103.6 Q105.6 99.6 105.6 101.4 V105.2 Q105.6 107 103.6 107 H92.4 Q90.4 107 90.4 105.2Z', 'url(#sfBrass)', 1.3)}
      ${[0, 1, 2, 3].map(i => `<circle cx="${f1(93 + i * 3.35)}" cy="103.3" r="1.3" fill="#2a1a08"/>`).join('')}</g></g>
      <g opacity="0">${SM('opacity', '0;1;0', .4, 1.06)}${spark(104, 148, 1.2, 1, '#fff6c0')}</g></g>`;
    const scan = [...Array(6)].map((_, i) => { const y = 34 + i * 19, b = 1.25 + rnd(i, 1) * .9, c = i % 2 ? '#ff3ad8' : '#3ae8ff';
      return `<rect x="38" y="${y}" width="48" height="1.6" rx=".8" fill="${c}" opacity="0" style="filter:drop-shadow(0 0 2px ${c})">${SM('opacity', '0;.8;0;.55;0', .5, b)}${ST('translate', `0 0;${f1((rnd(i, 2) - .5) * 14)} 0`, .5, b)}</rect>`; }).join('');
    const glow = `<ellipse cx="28" cy="157.6" rx="20" ry="2.6" fill="#ff3ad8" opacity="0">${SM('opacity', '0;.32', .5, 2.3)}<animate attributeName="fill" values="#ff3ad8;#3ae8ff;#ff3ad8" dur="5s" begin="2.8s" repeatCount="indefinite"/></ellipse>`;
    DEATH_PROPS.a5night = {b:'', f:`<defs>${SF5.defs}</defs>` + G(closed + open + bills.join('') + kn)}; }
}
/* Klaenge: Tod a5night, Ruhe sfcrack (Knoechel knacken) / sfwatch (Blick auf die Uhr) */
{ const {kit, osc, gainEnv, decayEnv, lp, bp, noiseSrc, hz} = HSND5;
Object.assign(HSND5.DEATH, {
    a5night(c, g, t){ const K = kit(c, g);
      { const o = osc(c, 'sawtooth', 98, t + .05, t + 2.4), x = lp(c, 520), e = gainEnv(c, t + .05, .05, .02, 1.9, .3), am = c.createGain(); am.gain.value = 1;
        [[.2, .25], [.32, 1], [.5, .3], [.58, 1], [1.3, .2], [1.42, 1], [1.6, .1], [1.72, .8], [1.9, 0], [2.0, .5], [2.1, 0]].forEach(([d, v]) => am.gain.setValueAtTime(v, t + d)); o.connect(x); x.connect(am); am.connect(e); e.connect(g.sfx); }
      [.2, .5, 1.3, 1.6, 1.9, 2.1].forEach(d => K.nz(t + d, 2200, 2, .025, .018));
      K.thud(t + .32, .12); K.thud(t + .92, .3); K.ring(t + .93, [180, 390], .03, .16); K.thud(t + 1.08, .1);
      K.ring(t + 1.1, [880, 1240], .012, .14); K.ring(t + 1.2, [940], .008, .1);
      K.nz(t + 1.3, 1800, 3, .03, .03); K.ring(t + 1.3, [520], .01, .08);
      [1.45, 1.55, 1.7].forEach((d, i) => { const x = K.nz(t + d, 1500 - i * 200, .9, .22, .02); x.frequency.exponentialRampToValueAtTime(700, t + d + .2); });
      K.ring(t + 2.25, [659], .007, .6); },
});
Object.assign(HSND5.IDLE, {
    sfcrack(c, g, t){ const K = kit(c, g); K.nz(t + .45, 2400, 4, .025, .05); K.nz(t + .5, 2100, 4, .02, .035); K.nz(t + 1.15, 2300, 4, .025, .05); K.nz(t + 1.2, 2000, 4, .02, .035);
      { const n = noiseSrc(c, t + 1.9, t + 2.5), x = bp(c, 800, .7), e = gainEnv(c, t + 1.9, .15, .012, .1, .3); n.connect(x); x.connect(e); e.connect(g.sfx); } },
    sfwatch(c, g, t){ const K = kit(c, g); [.55, .8, 1.05].forEach(d => K.nz(t + d, 1900, 6, .012, .012));
      { const n = noiseSrc(c, t + 1.3, t + 1.9), x = bp(c, 700, .7), e = gainEnv(c, t + 1.3, .1, .016, .15, .35); n.connect(x); x.connect(e); e.connect(g.sfx); }
      [2.5, 2.64, 2.78].forEach(d => K.nz(t + d, 1200, 1.5, .06, .01)); K.ring(t + 3.05, [1175], .007, .5); },
});
}
