/* === 08.12. Gegnerbilder-Rework Teil 3B (Note-3-Grenzfälle): Phantom Duelist, Master of the House, Candle Imp, Herald of the Crown,
   Blood Acolyte, Oilcan Mechanic, Boiler Imp, Piston Brute, Rust Alchemist.
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208E auf 0 -> altes Bild. Stil wie Steingolems / Steam Dreadnought / Bones / Imp
   (Regel 17b): dunkle Kontur, Schattenseite, Verläufe in 2–3 Stufen, ausgearbeitete Formen, sehr dezenter Glanz (Regel 1b),
   schmale Augen statt Kulleraugen, Nase mittig zwischen den Augen. Identität, Farben, Größen und Gimmicks bleiben:
   Phantom-Runde (halb durchsichtig, Nebelbeine), Riss in der Brust = Exposed, Kerzenflammen um den Hausherrn, Kerze brennt/erloschen.
   Maße und Animations-Gruppen wie bisher: EBA-Bilder (pv 'arm'/'back'), Citadel-Körper (<g class="cwpn cw-…"> mit gleichem Drehpunkt),
   Blood Acolyte als EA2-Körper (Kelch an der vorderen Hand). Eingehängt in ev2/c30.py nach rework_1208d.js (sonst nach rework_1208c.js). */
const REWORK_1208E = {phantomduel:1, masterhouse:1, candleimp:0, herald:1, bloodacolyte:1, oilcan:1, boilerimp:0, pistonbrute:1, rustalchemist:1};
(() => {
const {pv, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, shade, line, shadow, glow, svg, uid, teeth} = EBA;
const grp = (c, s, p) => EA2.grp(c, s, p);
/* Glanz sehr dezent (Regel 1b) */
const hl = (d, op = .3, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const PF = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
const lgo = (id, st, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
/* schmales Auge (Mandel), Lichtpunkt oben links; rot = Neigung (innen tiefer = böse) */
const neye = (x, y, rot, col, s = 1, pupil = '#1a0e14') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})"><ellipse rx="7" ry="4.6" fill="${col}" opacity=".22"/>`
  + `<path d="M-5 .5 Q0 -3.6 5 .5 Q0 3.2 -5 .5Z" fill="${col}" stroke="${OL}" stroke-width="1.1"/><ellipse cx=".2" cy=".4" rx="1.3" ry="1.7" fill="${pupil}" opacity=".75"/>`
  + `<circle cx="-1.6" cy="-.5" r=".7" fill="#fff" opacity=".85"/></g>`;
/* Nase mittig zwischen den Augen: Nasenwurzel auf Augenhöhe (x, y), Länge l */
const nose = (x, y, l, col, sw = 1.1) => P(`M${n(x - 1)} ${n(y)} Q${n(x - 1.6)} ${n(y + l * .6)} ${n(x - 2.8)} ${n(y + l * .85)} Q${n(x)} ${n(y + l * 1.08)} ${n(x + 2.8)} ${n(y + l * .85)} Q${n(x + 1.6)} ${n(y + l * .6)} ${n(x + 1)} ${n(y)}Z`, col, sw);
const svgW = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">${body}</svg>`;
const old = {};   // alte Bilder (für Vergleich)

/* ====================================================================================================
   Phantom Duelist / Master of the House (170×216, Boden 208, Blick nach links)
   Gerüsteter Fechter: geschlossener Helm mit leuchtendem Sehschlitz und Federbusch, Brustpanzer mit Grat, geschichtete Schulter-
   stücke, Beintaschen, Kniekacheln, Beinschienen, spitze Schuhe, Umhang mit Falten. Exposed: leuchtender Riss in der Brust.
   Phantom-Runde: halb durchsichtig, Beine lösen sich in Nebel auf, kalter Schein. Teile für eliteatk.js wie bisher:
   pv('arm', 66, 82) Arm + Rapier (Spitze ~ (8, 62)), pv('back', 102, 82) erhobener hinterer Arm. */
const DUEL = {L:'#d8e2ff', M:'#6a8ad8', D:'#2a3a7a', DD:'#141a40', CL:'#3a3a8a', CD:'#141440', PL:'#8ae8ff', PD:'#3a8ad8', GL:'#8ae8ff', GW:'#e6fbff', TR:'#d8c070', TD:'#8a6a20', MI:'#9ab8ff', IN:'#141436'};
const MANOR = {L:'#efe4f8', M:'#8a74b4', D:'#3a2456', DD:'#1c1030', CL:'#8a1a2e', CD:'#2a060e', PL:'#ffd27a', PD:'#c8701a', GL:'#ffd27a', GW:'#fff6d8', TR:'#f2c23a', TD:'#8a5a10', MI:'#c8b0e8', IN:'#1a0e2a'};
const duelFig = (id, C0, ph, extra = {}) => {
  const A = `url(#${id}a)`, AD = `url(#${id}ad)`, AS = `url(#${id}as)`;
  const d = defs(lg(id + 'a', C0.L, C0.M, false, C0.D) + lg(id + 'ad', mix(C0.M, C0.L, .1), mix(C0.D, C0.DD, .4), false) + lg(id + 'as', mix(C0.M, C0.L, .35), C0.D)
    + lg(id + 'cl', C0.CL, C0.CD) + lg(id + 'cl2', mix(C0.CL, C0.CD, .45), C0.CD) + lg(id + 'bl', '#ffffff', '#9aa4b8', false) + lg(id + 'pl', lt(C0.PL, .3), C0.PD)
    + lg(id + 'tr', lt(C0.TR, .35), C0.TD) + glowG(id + 'cg', C0.GL, .85) + glowG(id + 'au', C0.MI, .4)
    + lgo(id + 'fade', [[0, C0.MI, .75], [.55, C0.MI, .35], [1, C0.MI, 0]]));
  const TR = `url(#${id}tr)`;
  /* Umhang hinten: zwei Bahnen mit Falten, Saum leicht zerrissen */
  const cape = P('M92 70 Q122 78 132 120 Q138 146 140 168 L130 162 L126 176 L116 164 L110 172 Q104 120 96 100Z', `url(#${id}cl)`, 2.2)
    + PF('M108 82 Q126 100 130 140 L126 160 Q120 120 104 92Z', C0.CD, .45) + line('M104 90 Q118 122 120 160 M114 84 Q128 110 132 150', C0.CD, 1.2, .7)
    + hl('M98 74 Q116 80 124 98', .25);
  /* Beine: Beintaschen, Kniekacheln mit Flügel, Beinschienen, spitze Schuhe (Ausfallschritt) */
  const leg = (hx, kx, ky, ax, back) => { const F = back ? AD : A, s = back ? 1 : -1;
    return P(`M${hx - 11} 136 Q${hx} 133 ${hx + 11} 136 Q${(hx + kx) / 2 + 11} ${ky - 18} ${kx + 8} ${ky - 4} L${kx - 8} ${ky - 4} Q${(hx + kx) / 2 - 10} ${ky - 18} ${hx - 11} 136Z`, F, 2)                                   // Oberschenkel
      + P(`M${kx - 7} ${ky + 2} L${kx + 7} ${ky + 2} Q${(kx + ax) / 2 + 8} ${ky + 12} ${ax + 5.6} 198 L${ax - 5.6} 198 Q${(kx + ax) / 2 - 8} ${ky + 12} ${kx - 7} ${ky + 2}Z`, F, 2)                                    // Schiene
      + line(`M${n((kx + ax) / 2 - 1)} ${ky + 8} L${ax} 194`, C0.D, 1.1, .6)
      + E(kx, ky - 1, 7.6, 6.4, back ? AD : AS, 1.8) + P(`M${kx + s * 6} ${ky - 6} q${s * 7} 4 ${s * 3} 11 q${-s * 2} -5 ${-s * 5} -6Z`, F, 1.4) + C(kx, ky - 1, 2, C0.TR, .9)
      + P(`M${ax - 6} 196 L${ax + 7} 196 L${ax + 8} 206 L${ax - 13} 207 Q${ax - 10} 201 ${ax - 6} 196Z`, back ? C0.DD : C0.IN, 1.6)
      + line(`M${ax - 5} 200 H${ax + 6}`, C0.D, 1, .7); };
  const legs = ph ? P('M62 136 Q56 166 76 184 Q94 200 124 198 Q104 190 102 172 Q104 154 110 136Z', `url(#${id}fade)`, 0)
      + line('M70 150 Q76 178 112 194 M92 146 Q96 170 120 186', lt(C0.MI, .3), 1.3, .55) + line('M66 160 q-6 8 0 16 M114 150 q6 10 0 18', C0.MI, 1.1, .4)
    : leg(100, 110, 172, 118, 1) + leg(72, 62, 170, 52, 0);
  /* Beintaschen (Rock aus Platten) */
  const tassets = P('M60 126 L108 126 L112 146 Q98 150 86 146 Q74 150 58 146Z', AD, 2) + line('M62 136 Q86 142 110 136', C0.DD, 1.2, .8)
    + line('M84 128 L86 146', C0.DD, 1.1, .7) + [[66, 131], [80, 133], [94, 133], [104, 131]].map(([x, y]) => C(x, y, 1.3, C0.TR, .7)).join('');
  /* Brustpanzer mit Mittelgrat und Bauchreifen */
  const torso = P('M62 74 Q84 64 106 74 Q112 96 106 118 L104 128 Q84 134 64 128 L62 118 Q56 96 62 74Z', A, 2.4)
    + PF('M92 70 Q104 72 106 74 Q112 96 106 118 L104 128 Q96 130 90 131 Q102 100 92 70Z', C0.DD, .3)
    + line('M84 70 Q82 96 84 122', C0.D, 1.3, .7) + hl('M68 80 Q64 96 67 112', .4)
    + P('M63 114 Q84 121 105 114 L104 121 Q84 128 64 121Z', AD, 1.5) + P('M64 121 Q84 128 104 121 L104 128 Q84 134 64 128Z', AS, 1.4)
    + P('M62 126 Q84 132 106 126 L107 131 Q84 137 61 131Z', TR, 1.3) + P('M80 127 h8 v7 h-8Z', TR, 1.2) + C(84, 130.5, 1.6, C0.D, .7)
    + (ph ? '' : glow(78, 98, 16, id + 'cg') + `<path d="M72 82 L80 94 L74 102 L82 114" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linejoin="round"/>`
      + `<path d="M72 82 L80 94 L74 102 L82 114" stroke="${C0.GW}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>` + line('M80 94 L86 92 M74 102 L69 104', C0.GW, .9, .8));
  /* Kragen + Schulterstücke (geschichtete Platten) */
  const gorget = P('M70 66 Q84 60 98 66 L100 74 Q84 70 68 74Z', AD, 1.8) + line('M72 70 Q84 66 96 70', C0.DD, 1, .6);
  const pauld = (x, y, back) => { const F = back ? AD : A;
    return P(`M${x - 14} ${y + 2} Q${x - 12} ${y - 12} ${x} ${y - 12} Q${x + 12} ${y - 12} ${x + 14} ${y + 2} Q${x} ${y - 2} ${x - 14} ${y + 2}Z`, F, 2)
      + P(`M${x - 15} ${y + 2} Q${x} ${y - 3} ${x + 15} ${y + 2} L${x + 14} ${y + 8} Q${x} ${y + 3} ${x - 14} ${y + 8}Z`, back ? `url(#${id}cl2)` : AS, 1.6)
      + P(`M${x - 14} ${y + 8} Q${x} ${y + 3} ${x + 14} ${y + 8} L${x + 12} ${y + 13} Q${x} ${y + 9} ${x - 12} ${y + 13}Z`, F, 1.4)
      + C(x, y - 5, 1.4, C0.TR, .7) + (back ? '' : hl(`M${x - 9} ${y - 3} Q${x - 6} ${y - 10} ${x + 1} ${y - 10}`, .4)); };
  /* Helm (geschlossen): Visier mit leuchtendem Schlitz, Atemlöcher, Kammgrat, Federbusch */
  const helm = P('M86 24 Q106 26 104 52 L104 60 Q96 68 86 68 Q74 68 66 60 L66 50 Q64 26 86 24Z', A, 2.4)
    + PF('M94 27 Q106 34 104 54 L104 60 Q98 65 92 66 Q100 46 94 27Z', C0.DD, .32)
    + P('M66 44 Q86 40 104 44 L104 52 Q86 49 66 52Z', C0.IN, 1.6)
    + glow(80, 47, 10, id + 'cg') + P('M70 46.2 Q80 44.6 92 46 L92 48.4 Q80 47.4 70 48.8Z', C0.GW, 0) + line('M71 47.4 Q80 46 91 47.2', C0.GL, .8, .9)
    + P('M66 52 Q86 49 104 52 L103 58 Q86 54 67 58Z', AS, 1.4) + [72, 76, 80].map(x => E(x, 61, .9, 1.6, C0.IN, 0)).join('')
    + line('M86 26 Q85 36 86 44', C0.D, 1.4, .8) + line('M86 52 L86 66', C0.D, 1.2, .7) + hl('M70 36 Q72 30 79 27', .45)
    + P('M84 25 Q90 8 112 6 Q122 6 128 12 Q118 12 116 18 Q124 20 126 28 Q114 24 108 28 Q112 34 110 40 Q102 30 96 30Z', `url(#${id}pl)`, 2)
    + line('M94 24 Q104 14 120 10 M98 28 Q108 22 118 22', C0.PD, 1.1, .8) + P('M82 24 h8 v5 h-8Z', TR, 1.2);
  /* Rapier mit Korb (wie bisher gedreht, Spitze oben links) */
  const rapier = `<g transform="translate(44 106) rotate(-42) scale(.8)">${P('M-1.7 0 L-1.4 -72 L0 -80 L1.4 -72 L1.7 0Z', `url(#${id}bl)`, 1.4)}${line('M0 -4 L0 -66', '#8a94a8', .8, .7)}`
    + `<path d="M-11 4 Q-13 -5 0 -3 Q13 -5 11 4" stroke="${OL}" stroke-width="4.6" fill="none"/><path d="M-11 4 Q-13 -5 0 -3 Q13 -5 11 4" stroke="${C0.TR}" stroke-width="2.4" fill="none"/>`
    + `<path d="M-8 3 Q-6 12 0 14 Q6 12 8 3" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M-8 3 Q-6 12 0 14 Q6 12 8 3" stroke="${C0.TR}" stroke-width="1.6" fill="none"/>`
    + `${P('M-2.2 2 L2.2 2 L2 15 L-2 15Z', C0.IN, 1.2)}${line('M-2 5 L2 7 M-2 9 L2 11', C0.TR, .8, .8)}${C(0, 17, 3.2, TR, 1.2)}</g>`;
  /* vorderer Arm: Armschiene, Ellbogenkachel, Panzerhandschuh */
  const arm = P('M64 80 Q56 88 52 96 L60 100 Q64 92 70 86Z', A, 1.8) + E(55, 98, 5.6, 5, AS, 1.6) + P('M52 100 Q46 104 42 108 L48 112 Q52 106 58 102Z', A, 1.8)
    + P('M38 102 Q44 100 49 104 L48 111 Q42 113 38 110Z', AD, 1.6) + line('M40 104 L46 106 M39 107 L46 109', C0.DD, .8, .7);
  const backArm = P('M100 80 Q112 84 118 78 L120 84 Q112 92 100 88Z', AD, 1.8) + E(118, 80, 5, 4.6, AD, 1.5) + P('M116 76 Q120 70 122 64 L127 66 Q125 74 121 80Z', AD, 1.7)
    + P('M119 58 Q125 56 128 60 L127 67 Q122 68 119 65Z', AD, 1.5);
  const fig = cape + legs + tassets + pv('back', 102, 82, backArm + pauld(106, 80, 1)) + torso + gorget + (extra.chest || '') + helm + (extra.head || '')
    + pv('arm', 66, 82, pauld(64, 80, 0) + arm + rapier + (extra.arm || ''));
  if(ph) return d + glow(86, 110, 80, id + 'au') + shadow(90, 208, 40, 5).replace('opacity=".4"', 'opacity=".16"') + `<g opacity=".58">${fig}</g>`
    + [[44, 140], [132, 116], [112, 190], [38, 70], [142, 60]].map(([x, y], i) => C(x, y, 2 - (i % 2) * .6, lt(C0.MI, .4), 0, ' opacity=".6"')).join('');
  return d + shadow(86, 208, 46, 6) + fig;
};
const rwDuel = (st = {}) => { const id = uid('pd3', st); return svg(170, 216, duelFig(id, DUEL, st.phase)); };
/* Master of the House: gleiche Figur in Hausfarben (Violett/Gold/Bordeaux), Spitzen-Jabot, goldene Epauletten mit Fransen,
   Kette mit Hausschlüssel; verlängerte Phantom-Runde (Candle Imp brennt): zwei Kerzenflammen kreisen um ihn. */
const rwMaster = (st = {}) => { const id = uid('mh3', st), ph = st.phase, cand = st.candle;
  const dd = defs(lg(id + 'gd', '#ffe58a', '#a8701a') + glowG(id + 'cf', '#ffb02a', .8) + lg(id + 'lc', '#ffffff', '#d4c8e0'));
  const G = `url(#${id}gd)`;
  const chest = P('M78 66 Q84 62 90 66 L95 73 L89 72 L93 81 L85 77 L81 86 L79 76 L73 80 L77 71Z', `url(#${id}lc)`, 1.5) + line('M80 72 Q84 74 88 72 M81 77 Q84 79 87 77', '#a898b8', .8, .8)
    + `<path d="M66 124 Q84 136 104 124" stroke="${OL}" stroke-width="3" fill="none"/><path d="M66 124 Q84 136 104 124" stroke="#f2c23a" stroke-width="1.6" fill="none" stroke-dasharray="2.4 1.4"/>`
    + `<g transform="translate(88 132) rotate(20)">${C(0, 0, 3.4, 'none', 0, ` stroke="${OL}" stroke-width="3"`)}${C(0, 0, 3.4, 'none', 0, ' stroke="#f2c23a" stroke-width="1.6"')}${P('M-1.2 3 L1.2 3 L1.2 14 L4 14 L4 16.4 L1.2 16.4 L1.2 18 L-1.2 18Z', G, 1)}</g>`;
  const epau = (x, y) => P(`M${x - 13} ${y - 2} Q${x} ${y - 12} ${x + 13} ${y - 2} L${x + 12} ${y + 3} Q${x} ${y - 3} ${x - 12} ${y + 3}Z`, G, 1.5)
    + line([-10, -6, -2, 2, 6, 10].map(k => `M${x + k} ${y + 2} l0 6`).join(' '), '#c8901e', 1.4) + line([-10, -6, -2, 2, 6, 10].map(k => `M${x + k} ${y + 2} l0 6`).join(' '), OL, .5, .5);
  const flames = cand ? [[40, 60], [140, 150]].map(([x, y]) => glow(x, y, 16, id + 'cf') + P(`M${x} ${y - 12} Q${x - 7} ${y - 2} ${x - 4} ${y + 4} Q${x} ${y + 8} ${x + 4} ${y + 4} Q${x + 7} ${y - 2} ${x} ${y - 12}Z`, '#ffb02a', 1.3) + P(`M${x} ${y - 5} Q${x - 3} ${y + 1} ${x} ${y + 4} Q${x + 3} ${y + 1} ${x} ${y - 5}Z`, '#fff2a0', 0)).join('')
    + `<ellipse cx="88" cy="110" rx="62" ry="70" fill="none" stroke="#ffd27a" stroke-width="1.4" stroke-dasharray="3 7" opacity=".6"/>` : '';
  return svg(170, 216, dd + duelFig(id, MANOR, ph, {chest, arm:epau(64, 70), head:''}).replace('</defs>', '</defs>') + (ph ? `<g opacity=".6">${epau(106, 70)}</g>` : epau(106, 70)) + flames);
};

/* ====================================================================================================
   Candle Imp (112×124, Boden 118): Wachs-Kobold statt Kerzen-Blob. Gebückter Wachskörper mit Laufnasen, Gesicht ins Wachs
   geschnitzt (schwere Brauen, schmale Glutaugen, Nase mittig, gezacktes Maul mit Glut), Docht mit Flamme auf dem Kopf (Gimmick),
   Messing-Kerzenteller mit Fingerring um die Hüfte, kleine Fledermausflügel, Krallenhände. Erloschen: graues Wachs, Rauch. */
const rwCandle = (st = {}) => { const id = uid('ci3', st), out = st.out;
  const WX = out ? '#cfccd6' : '#f2e0b8', WM = out ? '#a09eac' : '#dcc08a', WD = out ? '#62606e' : '#9a7444', EY = out ? '#9a9aae' : '#ffc83a';
  const d = defs(lg(id + 'w', lt(WX, .35), WX, false, WD) + lg(id + 'wv', lt(WX, .2), WM) + lg(id + 'wg', '#7a2a3a', '#2a0a14') + glowG(id + 'fg', '#ffb02a', .85)
    + glowG(id + 'eg', EY, .7) + lg(id + 'gd', '#f4d070', '#8a6014') + rg(id + 'mo', out ? '#3a3440' : '#ff8a2a', out ? '#140e18' : '#5a1408', .5, .3, .8));
  const W = `url(#${id}w)`, GD = `url(#${id}gd)`;
  /* Flügel: Arm + Fingerknochen + Haut */
  const wing = mr => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(112 - +x)} ${y}`) : s;
    return P(X('M44 56 Q32 42 16 38 Q20 44 17 50 Q24 50 25 56 Q31 55 33 62 Q38 60 44 64Z'), `url(#${id}wg)`, 1.7)
      + line(X('M16 38 L25 56 M16 38 L33 62'), '#9a4a5a', .9, .7) + limb(X('M44 56 Q32 42 16 38'), 1.6, out ? '#5a5060' : '#6a2a3a'); };
  /* Beine (kurz, Krallen) */
  const legs = limb('M48 100 Q44 108 46 114', 5, WD) + limb('M64 100 Q68 108 66 114', 5, mix(WD, '#000', .2))
    + P('M40 117 L44 112 L50 113 L50 117Z', WD, 1.1) + P('M72 117 L68 112 L62 113 L62 117Z', mix(WD, '#000', .2), 1.1);
  /* Körper: eine dicke Kerzensäule (oben Kopf), leicht schief heruntergebrannt, Wachs-Laufnasen */
  const body = P('M39 30 Q56 24 73 30 L76 92 Q66 100 56 100 Q46 100 36 92Z', W, 2.2)
    + PF('M64 28 Q72 29 73 30 L76 92 Q70 97 64 99 Q70 64 64 28Z', mix(WD, '#000', .25), .3)
    + P('M38 58 Q40 72 39 80 Q37 82 36 78 Q36 66 37 58Z', `url(#${id}wv)`, 1) + P('M73 56 Q75 72 74 82 Q72 84 71 80 Q71 68 72 56Z', `url(#${id}wv)`, 1)
    + line('M46 66 Q50 80 48 92 M62 68 Q60 84 62 94 M54 62 Q55 72 54 80', WD, .9, .45) + hl('M42 62 Q41 50 42 40', .4);
  /* Kerzenteller um die Hüfte mit Fingerring */
  const dish = P('M28 90 Q56 82 84 90 L82 97 Q56 105 30 97Z', GD, 1.8) + P('M30 97 Q56 105 82 97 L80 100 Q56 108 32 100Z', '#7a5010', 1.2)
    + `<path d="M82 92 Q96 88 97 96 Q96 104 84 101" stroke="${OL}" stroke-width="4.2" fill="none"/><path d="M82 92 Q96 88 97 96 Q96 104 84 101" stroke="#e0b450" stroke-width="2" fill="none"/>`
    + hl('M34 90 Q46 86 58 86', .35) + P('M40 96 Q41 101 40 104 Q38 101 39 96Z', WX, .9);
  /* Kopf = oberes Kerzenende: geschmolzener Rand mit Laufnasen, Wachs-Spitzen, ins Wachs geschnitztes Gesicht */
  const head = P('M38 30 Q38 20 56 18 Q74 20 74 30 L73 36 Q71 40 70 34 Q68 44 66 36 Q64 40 62 34 Q58 38 56 33 Q52 40 50 34 Q47 44 45 34 Q42 40 39 36Z', lt(WX, .25), 1.6)
    + E(56, 24, 14, 4, `url(#${id}wv)`, 1.1) + PF('M64 19 Q74 22 74 30 L73 36 Q71 40 70 34 Q69 38 67 36 Q70 26 64 19Z', mix(WD, '#000', .2), .25)
    + P('M38.6 26 L33 16 L42 22Z', lt(WX, .1), 1.2) + P('M73.4 26 L79 16 L70 22Z', WM, 1.2)
    + P('M42 44 Q48 40 54.6 43.4 L54.2 45.8 Q48 43.4 42.6 46.6Z', WD, 1) + P('M70 44 Q64 40 57.4 43.4 L57.8 45.8 Q64 43.4 69.4 46.6Z', WD, 1)
    + (out ? '' : glow(49, 48, 6, id + 'eg') + glow(63, 48, 6, id + 'eg')) + neye(49, 48.4, 10, EY, .64, '#2a1006') + neye(63, 48.4, -10, EY, .64, '#2a1006')
    + nose(56, 46.6, 7.6, WM, 1)
    + (out ? P('M49 60 Q56 58 63 60 Q56 62 49 60Z', '#2a2430', 1.1)
      : P('M46.6 57.4 Q56 54 65.4 57.4 Q63 64.6 56 65 Q49 64.6 46.6 57.4Z', `url(#${id}mo)`, 1.3) + P('M48.6 57.6 l1.6 2.8 l1.4 -2.4 M63.4 57.6 l-1.4 2.8 l-1.6 -2.4', '#fff2dc', .7)
        + PF('M53.6 56.6 l1.2 2 l1.2 -2Z M56.8 56.6 l1.2 2 l1 -2Z', '#fff2dc', .9))
    + line('M44 64 Q47 68 52 69 M68 64 Q65 68 60 69', WD, .9, .5);
  /* Docht + Flamme (Gimmick) bzw. Rauch */
  const wick = line('M56 22 Q55 15 57 10', '#2a1a10', 2.2);
  const flame = out ? [0, 1, 2].map(i => `<path d="M57 ${7 - i * 9} q${6 - i * 2} -4 0 -8 q-6 -4 1 -8" stroke="#a8a8b8" stroke-width="${2.2 - i * .5}" fill="none" opacity="${.75 - i * .2}" stroke-linecap="round"/>`).join('')
    : glow(57, 0, 20, id + 'fg') + P('M57 -14 Q47 -2 50 5 Q53 11 57 11 Q62 11 64 5 Q67 -2 57 -14Z', '#ff9a1a', 1.6)
      + PF('M57 -5 Q52 1 54 6 Q57 9 60 5 Q62 -1 57 -10Z', '#fff2a0') + PF('M57 -1 Q55.4 3 57 6 Q58.6 3 57 -1Z', '#ffffff', .8);
  /* Arme mit Krallenhänden */
  const hand = (x, y, mr) => P(`M${x - 3} ${y - 3} Q${x + 3} ${y - 4} ${x + 4} ${y} Q${x + 2} ${y + 4} ${x - 3} ${y + 3}Z`, WX, 1.1)
    + P(`M${x - 3} ${y - 2} l-3 -2 l1 3 M${x - 3} ${y + 1} l-4 0 l3 2`, 'none', .9);
  const backArm = limb('M72 64 Q82 72 84 80', 4, mix(WD, '#000', .15)) + hand(85, 81, 1);
  const frontArm = limb('M40 64 Q30 70 26 78', 4.2, WM) + hand(25, 79, 0);
  return svgW(112, 124, d + shadow(56, 118, 20, 3) + '<g transform="translate(5.6 11.8) scale(.9)">' + wing(0) + wing(1) + legs + grp('ewb', backArm, [72, 64]) + body + dish + grp('edp', head, [56, 44]) + wick + flame + grp('ewf', frontArm, [40, 64]) + '</g>');
};

/* ====================================================================================================
   Herald of the Crown (Malgraths Imp, 120×124 wie Shadow Imp): Körper wie der neue Imp, dazu Wappenrock mit Kronen-Wappen,
   kleine Goldkrone zwischen den Hörnern, Fanfare mit Banner in der vorderen Klaue (statt Feuer). Gruppen wie Imp (ewf/ewb/edp). */
const rwHerald = (st = {}) => { const id = uid('hc3', st), VI = '#b45cff', SK = '#5a3a86', SKd = '#2a1446', HN = '#efe2c8';
  const d = defs(rg(id + 'b', '#8a64c0', SKd, .4, .3, .85) + rg(id + 'h', '#9470cc', '#34185a', .4, .3, .85) + lg(id + 'w', '#4a2a6a', '#14061e')
    + lg(id + 'hn', '#fff6e4', '#b8a888', false) + glowG(id + 'eg', VI, .8) + lg(id + 'gd', '#ffe58a', '#a8701a') + lg(id + 'tb', '#8a3ac8', '#2e0a4a') + lg(id + 'tb2', '#6a2a9a', '#22083a')
    + glowG(id + 'cg', '#ffd23a', .45));
  const GD = `url(#${id}gd)`;
  const wing = mr => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(120 - +x)} ${y}`) : s;
    const fing = 'M30 34 L12 44 M30 34 L20 52 M30 34 L30 58';
    return P(X('M54 56 Q44 42 30 34 L10 30 Q16 38 12 44 Q20 44 20 52 Q28 50 30 58 Q38 56 40 64 Q46 60 54 64Z'), `url(#${id}w)`, 1.9)
      + `<path d="${X(fing)}" stroke="${OL}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="${X(fing)}" stroke="#8a6ab8" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
      + limb(X('M54 56 Q44 42 30 34 L10 30'), 1.8, mr ? '#5a3a86' : '#7a58aa') + P(X('M29 33 Q27 27 31 25 Q31 29 33 32Z'), HN, .9); };
  const tail = `<path d="M68 90 Q88 100 96 86 Q100 76 106 76" stroke="${OL}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M68 90 Q88 100 96 86 Q100 76 106 76" stroke="${SK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    + P('M103 70 L115 76 L103 82 L106 76Z', '#3a1a5a', 1.4);
  const legs = limb('M54 90 Q48 96 52 106', 4.4, SKd) + limb('M66 90 Q72 96 68 106', 4.4, '#3a1a5a')
    + P('M47 108 L50 104 L56 106 L55 109Z', '#1a0a2a', 1.1) + P('M73 108 L70 104 L64 106 L65 109Z', '#1a0a2a', 1.1);
  /* Körper + Wappenrock (Saum mit Zacken, Goldborte, Kronen-Wappen) */
  const body = P('M47 58 Q60 50 73 58 Q78 74 71 90 Q60 96 49 90 Q42 74 47 58Z', `url(#${id}b)`, 2.2)
    + P('M49 60 Q60 55 71 60 L72 92 L67 98 L63 93 L60 99 L57 93 L53 98 L48 92Z', `url(#${id}tb)`, 1.7)
    + PF('M64 58 Q71 60 71 60 L72 92 L67 98 L65 95 Q70 76 64 58Z', '#14061e', .3)
    + line('M50 63 Q60 58.6 70 63', '#f2c23a', 1.4) + line('M49 89 L53 94 L57 90 L60 95 L63 90 L67 94 L71 89', '#c8901e', 1, .9)
    + P('M54 70 Q54 80 60 84 Q66 80 66 70Z', '#f2c23a', 1.1) + P('M55.6 72 Q55.8 79 60 82 Q64.2 79 64.4 72Z', '#5a1a8a', 0)
    + P('M56.4 77 L56.4 73 L58.2 75 L60 72 L61.8 75 L63.6 73 L63.6 77Z', GD, .8) + hl('M51 64 Q50 72 51 80', .3);
  const backArm = limb('M72 62 Q82 68 84 76', 3.6, '#3a1a5a') + P('M82 76 l1 5 l2 -3 l2 3 l0 -5Z', '#1a0a2a', 1);
  const horn = mr => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(120 - +x)} ${y}`) : s;
    return P(X('M48 32 Q40 24 40 12 Q46 18 54 27Z'), `url(#${id}hn)`, 1.6) + line(X('M44.6 26 L47.6 24 M42.6 21 L45.6 19.6 M41.4 16.4 L44 15.4'), '#8a7a5a', .9, .8); };
  const head = horn(0) + horn(1)
    + P('M44 40 L32 33 L36 44 Q40 46 45 46Z', `url(#${id}h)`, 1.5) + P('M76 40 L88 33 L84 44 Q80 46 75 46Z', `url(#${id}h)`, 1.5)
    + P('M44 40 Q44 24 60 24 Q76 24 76 40 Q76 52 68 56 Q60 59 52 56 Q44 52 44 40Z', `url(#${id}h)`, 2.2)
    + PF('M70 28 Q77 34 75 44 Q73 52 66 56 Q73 44 70 28Z', '#14061e', .32)
    + glow(53, 40, 6, id + 'eg') + glow(67, 40, 6, id + 'eg') + neye(53, 40, 12, VI, .72, '#1a0626') + neye(67, 40, -12, VI, .72, '#1a0626')
    + P('M46.6 34.6 Q51 33 56.6 37.4 L56 39 Q51 36 47 37Z', OL, .9) + P('M73.4 34.6 Q69 33 63.4 37.4 L64 39 Q69 36 73 37Z', OL, .9)
    + nose(60, 39, 7, '#4a2a76', 1.1)
    + P('M52 50 Q60 54 68 50 Q65.6 55.6 60 56 Q54.4 55.6 52 50Z', '#1a0410', 1.2) + P('M53.6 50.8 l1.3 2.6 l1.3 -2.2 M66.4 50.8 l-1.3 2.6 l-1.3 -2.2', '#f6ecdc', .7) + P('M52 50 Q60 54 68 50 Q65.6 55.6 60 56 Q54.4 55.6 52 50Z', 'none', '#140d0a', 1.2)
    /* Goldkrone zwischen den Hörnern */
    + P('M50 27 L48.6 17 L54 22 L60 14 L66 22 L71.4 17 L70 27 Q60 24.6 50 27Z', GD, 1.4) + C(60, 22.6, 1.7, '#e8302a', .7) + C(48.6, 17, 1.2, '#f2c23a', .6) + C(71.4, 17, 1.2, '#f2c23a', .6)
    + hl('M52 25 Q56 23.6 60 23.4', .35);
  /* Fanfare mit Banner in der vorderen Klaue */
  const horn2 = `<g transform="translate(30 60) rotate(-35)">${glow(-2, -46, 12, id + 'cg')}${P('M-1.6 6 L-1.6 -36 L1.6 -36 L1.6 6Z', GD, 1.2)}${P('M-2 -36 L-8 -48 L8 -48 L2 -36Z', GD, 1.4)}${E(0, -48, 8, 2.4, '#8a5a10', 1.2)}`
    + `${P('M1.6 -31 L19 -31 L19 -12 L10.4 -16.4 L1.6 -12Z', `url(#${id}tb2)`, 1.3)}${line('M1.6 -28.6 H19', '#f2c23a', 1)}${P('M6.4 -21 L6.4 -25 L8.4 -23 L10.4 -26 L12.4 -23 L14.4 -25 L14.4 -21Z', GD, .8)}${C(0, 2, 2.2, GD, 1)}</g>`;
  const frontArm = limb('M49 62 Q38 68 32 64', 3.8, '#3a1a5a') + horn2 + P('M28 66 Q26 61 30 59 L34 61 Q35 65 32 67Z', '#3a1a5a', 1.2);
  return svgW(120, 124, d + `<ellipse cx="60" cy="118" rx="22" ry="3.5" fill="#000" opacity=".35"/>`
    + grp('ewb', wing(1), [66, 56]) + wing(0) + tail + legs + grp('ewb', backArm, [72, 62]) + body + grp('edp', head, [60, 46]) + grp('ewf', frontArm, [49, 62])); };

/* ====================================================================================================
   Blood Acolyte (EA2-Körper, Rahmen -2 -12 124 162, Boden 146): Kapuzenrobe mit Faltenwurf und gezacktem Saum, dunkle Stola mit
   Blutstropfen-Zeichen, Strickgürtel mit Blutphiolen, hageres bleiches Gesicht im Kapuzenschatten (Glutaugen, Nase, Blutmale).
   Kelch an der vorderen Hand (f) wie bisher über art.weapon 'chalice'. */
EA2_BODY.rw_acolyte = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, EYc = Pl.e || '#ffd24a', SKN = '#e6d2c4', SKd = '#a88a80';
  const d = defs(lg(id + 'rb', lt(M, .22), mix(M, Dk, .3), true, mix(M, Dk, .62)) + lg(id + 'rs', mix(M, Dk, .35), mix(M, Dk, .7)) + rg(id + 'in', mix(M, '#000', .6), '#0a0406', .5, .4, .7)
    + lg(id + 'st', '#3a1218', '#14060a') + rg(id + 'sk', '#f4e4d8', SKd, .45, .35, .8) + rg(id + 'vi', '#ff6a6a', '#7a0a14', .4, .35, .8));
  const RB = `url(#${id}rb)`;
  const feet = P('M43 146 Q43 139 51 139 L55 146Z', '#2a1a1c', 1.5) + P('M77 146 Q77 139 69 139 L65 146Z', '#1a1012', 1.5);
  /* Robe: Faltenwurf (Licht-/Schattenbahnen), gezackter Saum */
  const robe = P('M38 50 Q60 40 82 50 Q88 92 92 136 L85 131 L80 142 L73 134 L66 144 L60 135 L54 144 L47 134 L40 142 L35 131 L28 136 Q32 92 38 50Z', RB, 2.4)
    + PF('M72 48 Q82 50 82 50 Q88 92 92 136 L85 131 L80 142 Q84 94 72 48Z', Dk, .38)
    + PF('M45 104 Q42 120 40 140 L35 131 L28 136 Q32 110 36 98Z', Dk, .22)
    + line('M48 104 Q46 120 47 134 M56 106 Q56 122 54 144 M66 106 Q68 124 66 144 M75 104 Q78 118 80 140', Dk, 1.2, .55)
    + line('M51 106 Q50 120 51 132 M70 106 Q72 120 72 132', lt(M, .3), .9, .35)
    /* Stola */
    + P('M52 54 Q56 52 58 54 L57 132 L53 136 L50 132Z', `url(#${id}st)`, 1.4) + P('M62 54 Q64 52 68 54 L70 132 L67 136 L63 132Z', `url(#${id}st)`, 1.4)
    + [[54, 74], [66, 74], [53.6, 118], [66.6, 118]].map(([x, y]) => P(`M${x} ${y - 4} Q${x + 2.6} ${y} ${x + 2} ${y + 1.6} Q${x} ${y + 3.4} ${x - 2} ${y + 1.6} Q${x - 2.6} ${y} ${x} ${y - 4}Z`, '#c8303a', .7)).join('')
    + line('M52 132 L53 136 L57 132 M63 132 L67 136 L70 132', '#c8a040', 1, .9)
    /* Strickgürtel mit Knoten und Phiolen */
    + `<path d="M38 96 Q60 102 84 96" stroke="${OL}" stroke-width="4.6" fill="none"/><path d="M38 96 Q60 102 84 96" stroke="#c8a878" stroke-width="2.6" fill="none" stroke-dasharray="2.2 1.2"/>`
    + `<path d="M46 99 Q44 108 46 116 M48 99 Q50 108 48 114" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M46 99 Q44 108 46 116 M48 99 Q50 108 48 114" stroke="#c8a878" stroke-width="1.6" fill="none"/>`
    + C(47, 99.6, 2.6, '#b89868', 1.2)
    + [[74, 101, 8], [80, 99.6, 10]].map(([x, y, h]) => line(`M${x} ${y} L${x} ${y + 3}`, '#3a2414', 1.2) + P(`M${x - 2.4} ${y + 3} h4.8 v${h - 3} q0 2.4 -2.4 2.4 q-2.4 0 -2.4 -2.4Z`, `url(#${id}vi)`, 1.1) + P(`M${x - 1.6} ${y + 2} h3.2 v1.4 h-3.2Z`, '#5a3a20', .7)).join('')
    + hl('M42 60 Q38 82 37 102', .3);
  /* Ärmel weit, bleiche Hände mit Adern */
  const sleeve = (x0, y0, x1, y1, F) => P(`M${x0 - 6} ${y0 - 4} Q${(x0 + x1) / 2} ${y0} ${x1 - 7} ${y1 - 6} L${x1 + 7} ${y1 - 2} Q${(x0 + x1) / 2 + 6} ${y0 + 10} ${x0 + 6} ${y0 + 6}Z`, F, 2);
  const fArm = sleeve(40, 60, 26, 80, RB) + P('M17 78 Q26 72 34 80 L30 84 Q24 82 20 82Z', mix(M, Dk, .4), 1.4)
    + E(23, 85, 4.4, 4, `url(#${id}sk)`, 1.4) + line('M20 87 l-2 2 M23 88 l-1 3', SKd, .8, .8);
  const bArm = sleeve(80, 60, 94, 80, `url(#${id}rs)`) + P('M86 80 Q94 74 102 80 L100 84 Q94 82 88 84Z', mix(M, Dk, .55), 1.4) + E(96, 87, 4.2, 4, SKd, 1.4);
  /* Kapuze mit Spitze, Gesicht im Schatten */
  const hood = P('M34 52 Q30 16 50 8 Q58 2 64 6 Q90 12 86 52 Q80 60 60 61 Q40 60 34 52Z', RB, 2.4) + PF('M70 10 Q90 18 86 52 Q80 58 72 60 Q84 34 70 10Z', Dk, .38)
    + line('M50 10 Q42 24 40 46 M76 18 Q80 30 80 48', Dk, 1, .5)
    + P('M42 50 Q40 22 60 19 Q80 22 78 50 Q70 57 60 57 Q50 57 42 50Z', `url(#${id}in)`, 1.6);
  /* 08.12. Nutzerwunsch: Gesicht der alten Fassung (EA2_BODY.cultist) im neuen Körper – Glutaugen im Kapuzenschatten, finstere Brauen,
     offener dunkler Mund. OLD_FACE = 0 -> bleiches Gesicht der Rework-Fassung. */
  const OLD_FACE = 1, GE = EA2.glowEye;
  const faceOld = GE(51, 36.4, 2.8, 3.2, EYc) + GE(69, 36.4, 2.8, 3.2, EYc) + line('M45 29.4 L56 33.4 M75 29.4 L64 33.4', OL, 2)
    + P('M55.4 45.4 Q55.4 41.4 60 41.4 Q64.6 41.4 64.6 45.4 Q64.4 51.4 60 51.4 Q55.6 51.4 55.4 45.4Z', '#05020a', 1);
  const faceNew = P('M48 34 Q48 26 60 25 Q72 26 72 34 Q72 46 66 52 Q60 56 54 52 Q48 46 48 34Z', `url(#${id}sk)`, 1.6)
    + PF('M48 32 Q50 27 60 25.6 Q70 27 72 32 Q66 30 60 30 Q54 30 48 32Z', '#0a0406', .55)
    + PF('M66 30 Q72 34 71 42 Q69 49 64 52 Q69 42 66 30Z', '#5a3a3a', .3)
    + P('M49.6 36 Q54 33.6 58 36.4 L57.6 38 Q54 36 50 37.6Z', '#2a0a0e', .8) + P('M70.4 36 Q66 33.6 62 36.4 L62.4 38 Q66 36 70 37.6Z', '#2a0a0e', .8)
    + neye(54, 39.4, 8, EYc, .58, '#3a0a06') + neye(66, 39.4, -8, EYc, .58, '#3a0a06')
    + nose(60, 38.6, 7, '#d8bcae', 1) + line('M52 43 Q51 47 53 50 M68 43 Q69 47 67 50', '#a8202a', 1.2, .8)
    + P('M55.6 49.4 Q60 48.4 64.4 49.4 Q60 51.6 55.6 49.4Z', '#3a0a10', 1) + line('M60 50.6 L60 54', '#a8202a', 1, .7);
  const face = OLD_FACE ? faceOld : faceNew;
  return {svg:`${d}${shadow(60, 146, 30, 6)}${feet}${grp('ewb', bArm, [80, 60])}${robe}${hood}${grp('edp', face, [60, 40])}${grp('ewf', fArm, [40, 60])}`,
    f:[22, 86], b:[96, 86], h:[60, 4], pf:[40, 60], pb:[80, 60]}; };

/* ====================================================================================================
   Citadel (Rahmen -2 -12 124 162, Boden 146). Waffe/Arm als <g class="cwpn cw-…"> mit gleichem Drehpunkt wie bisher. */
const BR = ['#ffe8a0', '#e0a845', '#a8702c', '#5e3a18'], CU = ['#f8b080', '#d0703e', '#8a4224', '#4a2014'], AG = ['#f4f6fa', '#b8bec8', '#6a7080', '#343844'];
const U = (id, k) => `url(#${id}${k})`;
const cdefs = id => lg(id + 'b', BR[0], BR[1], false, BR[3]) + lg(id + 'bv', BR[0], BR[2]) + lg(id + 'c', CU[0], CU[1], false, CU[3]) + lg(id + 's', AG[0], AG[1], false, AG[3])
  + lg(id + 'k', '#5a5e6a', '#1e2028') + lg(id + 'w', '#8a5232', '#5a2e18', false, '#2e140a') + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8);
const WP = (s, kind, x, y) => `<g class="cwpn cw-${kind}" style="transform-origin:${x}px ${y}px">${s}</g>`;
const rivets = (pts, col = BR[0], r = 1.6) => pts.map(([x, y]) => C(x, y, r, col, .9)).join('');
const puff = (x, y, r, fill, op = .85) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, fill, 1.4, ` opacity="${op}"`)).join('');
const risePuff = (x, y, r, fill, dur, delay = 0) => `<g opacity="0">${puff(x, y, r, fill, .9)}<animateTransform attributeName="transform" type="translate" values="0 0;-6 -26" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
const ani = st => st.anim !== 0;
const anim = (a, s) => a ? s : '';
const bob = (a, dy = 1.5, dur = 2) => anim(a, `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-dy};0 0" dur="${dur}s" repeatCount="indefinite"/>`);
const blink = (a, dur = 1.6, lo = .55) => anim(a, `<animate attributeName="opacity" values="1;${lo};1" dur="${dur}s" repeatCount="indefinite"/>`);
const csh = (x = 60, rx = 40) => shadow(x, 146, rx, 6);

/* ---------- Piston Brute (Berserker): gebückter Dampf-Schläger. Kesselbrust aus Panzerplatten mit Feuerrost und Manometer,
   zwei Schlote mit Rauch, kleiner Helmkopf mit Sehschlitzen und Nasensteg, Kolbenarme mit Hydraulik, Panzerfäuste, schwere Beine. */
const rwPiston = (st = {}) => { const id = uid('cpb3', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'g', '#8a9aa6', '#4a5862', true, '#222a32') + lg(id + 'gh', '#7a8a96', '#2e3840', false) + lg(id + 'gd', '#5a6670', '#262e36')
    + glowG(id + 'fg', '#ff7a2a', .8) + rg(id + 'fu', '#fff0a0', '#ff5a10', .45, .45, .75) + rg(id + 'so', '#6a6268', '#24202a', .4, .35, .8) + rg(id + 'dl', '#fffaf0', '#d8d0c0', .4, .35, .8));
  const G = U(id, 'g'), GD = U(id, 'gd');
  const chim = (x, y, h, dl) => P(`M${x} ${y} L${x + 10} ${y} L${x + 9} ${y + h} L${x + 1} ${y + h}Z`, U(id, 'k'), 1.6) + line(`M${x + 2} ${y + 4} V${y + h - 2}`, '#8a8e98', 1, .35)
    + P(`M${x - 2} ${y - 5} L${x + 12} ${y - 5} L${x + 11} ${y + 1} L${x - 1} ${y + 1}Z`, U(id, 'c'), 1.4)
    + (a ? risePuff(x + 5, y - 10, 5, U(id, 'so'), 2.2, dl) : puff(x + 5, y - 11, 5, U(id, 'so'), .85));
  const piston = (x0, y0, x1, y1, w, far) => { const mx = n(x0 + (x1 - x0) * .5), my = n(y0 + (y1 - y0) * .5);
    return limb(`M${x0} ${y0} L${mx} ${my}`, w + 4, far ? GD : G) + line(`M${x0} ${y0} L${mx} ${my}`, OL, 1, .4)
      + limb(`M${n(x0 + (x1 - x0) * .42)} ${n(y0 + (y1 - y0) * .42)} L${x1} ${y1}`, w * .5, '#d8dce4') + line(`M${n(x0 + (x1 - x0) * .45)} ${n(y0 + (y1 - y0) * .45)} L${x1} ${y1}`, '#fff', 1, .3)
      + P(`M${mx - w * .7} ${my - 2} h${w * 1.4} v4 h${-w * 1.4}Z`, U(id, 'c'), 1.2)
      + C(x0, y0, w * .85, U(id, 'c'), 1.8) + C(x0, y0, w * .35, CU[3], .8); };
  const fist = (x, y, s, far) => { const F = far ? GD : G;
    return P(`M${x - 13 * s} ${y - 13 * s} Q${x} ${y - 17 * s} ${x + 13 * s} ${y - 13 * s} L${x + 14 * s} ${y + 6 * s} Q${x} ${y + 12 * s} ${x - 14 * s} ${y + 6 * s}Z`, F, 2)
      + P(`M${x - 14 * s} ${y + 1 * s} Q${x} ${y + 5 * s} ${x + 14 * s} ${y + 1 * s} L${x + 14 * s} ${y + 6 * s} Q${x} ${y + 12 * s} ${x - 14 * s} ${y + 6 * s}Z`, far ? '#2a323a' : U(id, 'gh'), 1.6)
      + line(`M${x - 5 * s} ${y + 3 * s} V${y + 10 * s} M${x + 3 * s} ${y + 3 * s} V${y + 10 * s}`, OL, 1.1, .6)
      + rivets([[x - 9 * s, y - 8 * s], [x, y - 10 * s], [x + 9 * s, y - 8 * s]], BR[1], 1.2) + (far ? '' : hl(`M${x - 10 * s} ${y - 9 * s} Q${x - 4 * s} ${y - 13 * s} ${x + 4 * s} ${y - 13 * s}`, .35)); };
  const backArm = piston(100, 60, 110, 112, 10, 1) + fist(108, 126, .85, 1);
  const leg = (hx, kx, ax, far) => { const F = far ? GD : G;
    return P(`M${hx - 10} 106 L${hx + 10} 106 L${kx + 8} 124 L${kx - 8} 124Z`, F, 2) + line(`M${hx + 6} 108 L${kx + 5} 124`, '#d8dce4', 2.2, .7)
      + C(kx, 126, 7, U(id, 'c'), 1.8) + C(kx, 126, 2.4, CU[3], .8)
      + P(`M${kx - 7} 130 L${kx + 7} 130 L${ax + 7} 138 L${ax - 7} 138Z`, F, 1.8)
      + P(`M${ax - 12} 137 L${ax + 10} 136 L${ax + 12} 146 L${ax - 14} 146Z`, U(id, 'k'), 1.6) + line(`M${ax - 12} 141 H${ax + 11}`, '#8a8e98', 1, .4); };
  const legs = leg(88, 94, 93, 1) + leg(62, 56, 52, 0);
  /* Kesselbrust */
  const torso = P('M28 54 Q34 30 72 28 Q108 28 114 56 Q114 88 98 110 Q80 116 58 112 Q38 92 28 54Z', G, 2.6)
    + PF('M96 32 Q112 42 114 58 Q114 88 98 110 L88 112 Q106 72 96 32Z', '#0e1418', .38)
    + line('M32 66 Q70 58 112 66 M40 92 Q72 98 104 92', OL, 1.4, .55) + line('M33 67.4 Q70 59.4 111 67.4', '#c8d2da', .8, .3)
    + rivets([[36, 64], [50, 61], [64, 59.6], [78, 59.6], [92, 61], [106, 64], [46, 93], [60, 96], [86, 96], [100, 93]], BR[1], 1.3)
    + P('M54 70 L86 70 L84 92 L56 92Z', U(id, 'k'), 1.8) + glow(70, 81, 20, id + 'fg')
    + [60, 66, 72, 78].map(x => line(`M${x} 73 V89`, OL, 2.6) + `<path d="M${x + 3} 73 V89" stroke="url(#${id}fu)" stroke-width="2.4"/>`).join('')
    + `<g>${PF('M57 88 h26 v2 h-26Z', '#ffd060', .7)}${blink(a, 1.1, .3)}</g>`
    + C(96, 46, 7.4, U(id, 'b'), 1.6) + C(96, 46, 5.4, U(id, 'dl'), .9) + line('M96 46 L99.6 42.6', '#c8302a', 1.2) + C(96, 46, 1, OL, 0)
    + P('M40 42 Q58 32 80 32 L80 38 Q58 38 42 48Z', U(id, 'c'), 1.4) + hl('M36 50 Q44 38 60 34', .35, 1.1);
  /* Kopf: Helm mit Sehschlitzen, Nasensteg mittig, Kiefergitter */
  const head = P('M22 56 Q20 38 37 36 Q52 38 52 54 L50 66 Q38 72 25 66Z', G, 2.2) + PF('M44 38 Q52 44 52 54 L50 66 Q46 68 42 69 Q50 54 44 38Z', '#0e1418', .35)
    + P('M24 48 Q37 44 51 48 L50 55 Q37 52 25 55Z', '#16181e', 1.3)
    + glow(30, 51, 6, id + 'fg') + glow(45, 51, 6, id + 'fg') + P('M26.6 50.6 Q30.4 48.6 34 50.4 L33.6 52 Q30 51 27 52.4Z', '#ffb040', .6) + P('M48.4 50.6 Q44.6 48.6 41 50.4 L41.4 52 Q45 51 48 52.4Z', '#ffb040', .6)
    + P('M36 46 L39 46 L39.6 60 Q37.5 61.4 35.4 60Z', U(id, 'c'), 1.1)
    + P('M27 60 Q37.5 64 49 60 L48 67 Q37.5 71 28 67Z', '#2e363e', 1.2) + line('M30 62 V68 M34 63 V69.4 M41 63 V69.4 M45 62 V68', OL, .9, .6)
    + rivets([[27, 42], [47, 42]], BR[1], 1.1) + hl('M25 46 Q27 40 34 38.6', .35);
  const frontArm = piston(36, 64, 22, 114, 11) + fist(18, 128, 1);
  return d + csh(64, 48) + chim(80, 12, 22, 0) + chim(98, 20, 20, .9) + backArm + legs + torso + head + WP(frontArm, 'punch', 36, 64); };

/* ---------- Rust Alchemist (Warlock): gebückter Alchemist im Flickenmantel mit Rostflecken, Kapuze, Gasmaske mit Messingbrillen und
   Filter-Rüssel (Nase mittig), Rückentrage mit Kupferkolben und Schlauch, Phiolen am Gürtel, glühende Flasche in der erhobenen Hand. */
const rwRust = (st = {}) => { const id = uid('cra3', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'co', '#9a8a54', '#5e4e2a', false, '#2e2414') + lg(id + 'cd', '#6a5a34', '#2e2414') + rg(id + 'li', '#ffc070', '#c0501a', .4, .4, .8)
    + glowG(id + 'lg', '#ff8a2a', .8) + rg(id + 'ln', '#ffe8a0', '#c87a10', .4, .35, .8) + rg(id + 'gm', '#9a9ea8', '#3a3e48', .4, .3, .85) + lg(id + 'lt', '#8a5a34', '#3a2010'));
  const CO = U(id, 'co');
  const flask = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${P('M-3 -14 L3 -14 L3 -6 Q10 -2 10 5 Q10 13 0 13 Q-10 13 -10 5 Q-10 -2 -3 -6Z', '#d8f0f0', 1.4)}${P('M-9 3 Q0 0 9 3 Q10 12 0 12 Q-10 12 -9 3Z', U(id, 'li'), 0)}${P('M-4 -16 L4 -16 L4 -13 L-4 -13Z', '#6a3a1a', 1)}${hl('M-6 0 Q-6 -3 -3 -5', .5)}</g>`;
  /* Rückentrage: Kupferkolben mit Schlauch zur Maske */
  const pack = P('M84 44 Q100 40 108 50 L110 96 Q100 102 88 98Z', U(id, 'lt'), 1.8) + E(100, 62, 11, 16, U(id, 'c'), 1.8) + PF('M104 48 Q112 60 108 76 Q104 70 104 48Z', CU[3], .4)
    + P('M96 44 h8 v-8 h-8Z', U(id, 'b'), 1.3) + C(100, 34, 3, U(id, 'c'), 1.2) + line('M92 60 Q100 56 108 60 M92 68 Q100 64 108 68', CU[3], 1, .6) + hl('M93 54 Q95 49 99 48', .35)
    + `<path d="M98 82 Q76 92 62 74 Q56 66 50 66" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M98 82 Q76 92 62 74 Q56 66 50 66" stroke="#4a4e58" stroke-width="2.6" fill="none" stroke-dasharray="1.6 1.4" stroke-linecap="round"/>`;
  const legs = limb('M62 112 L56 136', 5.4, '#3a3020') + limb('M80 112 L86 136', 5.4, '#2a2418')
    + P('M42 134 Q46 130 60 132 L61 146 L39 146Q38 140 42 134Z', '#2a1a10', 1.6) + P('M80 132 Q94 130 98 134 L101 146 L79 146Z', '#1e140c', 1.6) + line('M42 140 H60 M80 140 H99', '#5a3a20', 1, .6);
  /* Mantel mit Falten, Flicken, Rostflecken */
  const rust = [[58, 72, 4, 3], [80, 64, 5, 3.4], [70, 104, 3.4, 2.6], [88, 116, 4.4, 3], [54, 122, 3, 2.2], [92, 88, 3, 2.2]].map(([x, y, rx, ry]) => E(x, y, rx, ry, '#b8541a', 0, ' opacity=".75"') + E(x + .8, y + .8, rx * .5, ry * .5, '#6a2a0a', 0, ' opacity=".6"')).join('');
  const coat = P('M44 62 Q58 34 86 40 Q102 50 100 82 L100 124 L96 132 L92 128 L86 136 L80 130 L72 137 L66 131 L58 137 L52 130 L48 134 L48 96 Q40 80 44 62Z', CO, 2.2)
    + PF('M88 44 Q102 52 100 82 L100 124 L96 132 L92 128 L88 132 Q96 90 88 44Z', '#1e180c', .4)
    + line('M56 100 Q54 116 56 132 M66 98 Q66 116 66 130 M78 98 Q80 116 80 130 M90 96 Q92 112 92 128', '#2e2414', 1.2, .55)
    + P('M76 78 L90 76 L91 90 L77 92Z', '#7a6a3a', 1.2) + line('M77 79 l2 2 M80 78 l2 2 M90 80 l-2 2 M89 89 l-2 -2', '#2e2414', .8, .8) + rust
    + P('M48 104 L100 102 L100 110 L48 112Z', '#4a2e14', 1.4) + P('M58 103 h7 v9 h-7Z', U(id, 'b'), 1.1)
    + flask(72, 118, .5) + flask(84, 117, .45) + flask(94, 116, .4) + hl('M50 70 Q52 54 62 46', .3);
  /* Kapuze + Gasmaske */
  const hood = P('M40 56 Q40 30 62 26 Q82 28 84 50 Q80 64 62 66 Q44 66 40 56Z', CO, 2) + PF('M72 30 Q84 36 84 50 Q80 62 70 65 Q80 50 72 30Z', '#1e180c', .4);
  const mask = P('M32 50 Q32 34 47 32 Q62 34 63 50 Q62 60 48 63 Q34 62 32 50Z', U(id, 'gm'), 2) + PF('M54 34 Q63 40 63 50 Q62 58 52 62 Q60 50 54 34Z', '#14161c', .35)
    + C(40, 46, 5.6, BR[2], 1.6) + C(40, 46, 3.9, U(id, 'ln'), 1) + C(55, 46, 5.6, BR[2], 1.6) + C(55, 46, 3.9, U(id, 'ln'), 1)
    + PF('M36.6 44 Q40 42.6 43.4 44 Q40 43.4 36.6 45Z', '#ffffff', .6) + PF('M51.6 44 Q55 42.6 58.4 44 Q55 43.4 51.6 45Z', '#ffffff', .6)
    + P('M36 41 Q40 38.6 45 40.6 M60 41 Q55 38.6 50 40.6', 'none', 1.3)
    + P('M45.6 44 L49.4 44 L50.6 58 L44.4 58Z', '#5a5e68', 1.2)
    + P('M42 57 Q47.5 54 53 57 L52 66 Q47.5 69 43 66Z', '#4a4e58', 1.5) + E(47.5, 70, 6.4, 4.4, '#6a6e78', 1.6) + E(47.5, 70, 3.6, 2.4, '#2a2e38', 0) + line('M43 68.4 H52 M42.6 71 H52.4', '#8a8e98', .8)
    + rivets([[34, 48], [61, 48]], BR[1], 1);
  const arm = limb('M54 66 Q36 76 26 68', 5.6, '#6a5a32') + P('M28 62 Q22 62 18 66 L22 72 Q26 70 30 70Z', '#4a3a1a', 1.4) + C(21, 69, 4.2, '#4a4e58', 1.2) + flask(17, 56, 1, -10)
    + `<g>${glow(17, 60, 14, id + 'lg')}${blink(a, 1.4, .5)}</g>`
    + (a ? `<g>${C(15, 40, 2, '#e8a060', 1)}<animateTransform attributeName="transform" type="translate" values="0 6;0 -6" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.2s" repeatCount="indefinite"/></g>` : C(15, 40, 2, '#e8a060', 1));
  return d + csh(68, 38) + pack + legs + coat + hood + mask + WP(arm, 'throw', 54, 66); };

/* ---------- Boiler Imp (Mage): roter Teufelskobold mit umgeschnalltem Kupferkessel als Bauch (Feuertür mit Glut, Nieten, Manometer),
   Dampfpfeife hinter dem Kopf, Hörner, spitze Ohren, schmale Glutaugen, Nase mittig, Reißzähne, Feuerball in der vorderen Klaue. */
const rwBoiler = (st = {}) => { const id = uid('cbi3', st), a = ani(st), RD = '#c0302a', RDd = '#6a1010';
  const d = defs(cdefs(id) + rg(id + 'r', '#ff7a5a', '#8a1a14', .4, .3, .85) + lg(id + 'rl', '#d84a3a', '#7a1410') + rg(id + 'em', '#fff6a0', '#ff4a0a', .5, .4, .7)
    + glowG(id + 'eg', '#ff8a1a', .85) + glowG(id + 'ye', '#ffd040', .7) + rg(id + 'dl', '#fffaf0', '#d8d0c0', .4, .35, .8) + lg(id + 'hn', '#f4e4c8', '#7a6040', false));
  const SK = U(id, 'r');
  const tail = `<path d="M84 122 Q106 126 106 106 Q106 96 112 92" stroke="${OL}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M84 122 Q106 126 106 106 Q106 96 112 92" stroke="${RD}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    + P('M109 84 L120 90 L110 97 L112 91Z', '#8a1a14', 1.3);
  const legs = limb('M52 122 Q44 130 48 140', 5.6, U(id, 'rl')) + limb('M74 122 Q82 130 76 140', 5.6, RDd)
    + P('M38 145 L44 138 L54 140 L53 145Z', '#2a0a08', 1.2) + P('M86 145 L80 138 L70 140 L71 145Z', '#1e0606', 1.2);
  const back = limb('M86 88 Q100 94 100 108', 4.4, RDd) + P('M96 106 l1 6 l2.4 -3 l2.4 3 l.4 -6Z', '#2a0a08', 1);
  /* Kessel-Bauch */
  const boiler = P('M38 84 Q62 76 86 84 L88 118 Q62 128 36 118Z', U(id, 'c'), 2.4) + PF('M76 81 Q86 84 86 84 L88 118 Q82 121 76 122 Q82 100 76 81Z', CU[3], .4)
    + P('M37 92 Q62 86 87 92 L87 97 Q62 91 37 97Z', U(id, 'b'), 1.3) + P('M36.6 110 Q62 116 87.4 110 L87.6 115 Q62 121 36.4 115Z', U(id, 'b'), 1.3)
    + rivets([[42, 93.6], [54, 91.4], [70, 91.4], [82, 93.6], [42, 113], [56, 115.6], [70, 115.6], [82, 113]], BR[0], 1)
    + glow(56, 104, 14, id + 'eg') + P('M47 99 Q56 97 65 99 L64 110 Q56 112 48 110Z', '#2a0806', 1.5)
    + [50, 54, 58, 62].map(x => line(`M${x} 100 V109.6`, U(id, 'em'), 1.6)).join('') + `<g>${PF('M48 106 Q56 108 64 106 L64 109 Q56 111 48 109Z', '#ffcc40', .7)}${blink(a, .9, .35)}</g>`
    + C(78, 102, 4.6, U(id, 'b'), 1.3) + C(78, 102, 3.2, U(id, 'dl'), .7) + line('M78 102 L80 99.6', '#c8302a', 1)
    + hl('M42 88 Q50 83 60 82', .35);
  /* Brust/Schultern über dem Kessel + Gurte */
  const chest = P('M44 66 Q62 58 80 66 Q86 76 84 86 Q62 80 40 86 Q38 76 44 66Z', SK, 2.2) + PF('M72 62 Q84 70 84 86 L78 84 Q80 72 72 62Z', RDd, .35)
    + line('M48 66 L44 90 M76 66 L80 90', '#3a2010', 3.4) + line('M48 66 L44 90 M76 66 L80 90', '#8a5a2a', 1.6);
  /* Dampfpfeife hinter dem Kopf */
  const whistle = P('M78 44 L86 44 L86 62 L78 62Z', U(id, 'b'), 1.5) + P('M75 38 L89 38 L89 44 L75 44Z', U(id, 'c'), 1.3) + P('M78 38 L86 38 L84 30 L80 30Z', U(id, 'b'), 1.3) + line('M78 50 H86', OL, 1, .5)
    + (a ? risePuff(82, 22, 5, U(id, 'st'), 1.6, 0) + risePuff(82, 22, 4, U(id, 'st'), 1.6, .8) : puff(82, 20, 5, U(id, 'st'), .8));
  /* Kopf: Hörner, spitze Ohren, schmale Augen, Nase, Reißzähne */
  const horn = (mr) => { const X = s => mr ? s.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${n(124 - +x)} ${y}`) : s;
    return P(X('M50 46 Q40 38 38 26 Q46 32 56 41Z'), U(id, 'hn'), 1.5) + line(X('M46 40 L48.6 38 M43 35 L45.6 33.6'), '#7a6040', .8, .8); };
  const head = horn(0) + horn(1) + P('M46 54 L33 48 L38 58 Q42 60 47 60Z', SK, 1.5) + P('M78 54 L91 48 L86 58 Q82 60 77 60Z', SK, 1.5)
    + P('M46 52 Q46 38 62 38 Q78 38 78 52 Q78 64 70 69 Q62 72 54 69 Q46 64 46 52Z', SK, 2.2) + PF('M71 41 Q79 47 77 57 Q75 66 68 69 Q75 56 71 41Z', RDd, .38)
    + glow(55, 53, 6, id + 'ye') + glow(69, 53, 6, id + 'ye') + neye(55, 53, 12, '#ffd040', .7, '#3a0a04') + neye(69, 53, -12, '#ffd040', .7, '#3a0a04')
    + P('M48.6 47.6 Q53 46 58.6 50.4 L58 52 Q53 49 49 50Z', OL, .9) + P('M75.4 47.6 Q71 46 65.4 50.4 L66 52 Q71 49 75 50Z', OL, .9)
    + nose(62, 52, 7, '#8a1a14', 1.1)
    + P('M53 62 Q62 66.6 71 62 Q68 68.6 62 69 Q56 68.6 53 62Z', '#2a0406', 1.2) + P('M54.8 62.8 l1.4 3 l1.4 -2.4 M69.2 62.8 l-1.4 3 l-1.4 -2.4', '#fff0d8', .7)
    + hl('M50 47 Q53 41 59 40', .35);
  const front = limb('M44 72 Q28 76 22 86', 4.6, U(id, 'rl')) + P('M17 80 L22 79 L26 84 L22 89 L16 89Z', '#5a1410', 1.2)
    + `<g>${glow(14, 78, 17, id + 'eg')}${C(14, 78, 6, U(id, 'em'), 1.2)}${PF('M14 70 Q10 75 12 78 Q14 76 15 78 Q18 74 14 70Z', '#ffe080', .85)}${blink(a, .6, .4)}</g>`;
  return d + csh(62, 32) + tail + back + legs + `<g>${whistle}${boiler}${chest}${head}${WP(front, 'throw', 44, 72)}${bob(a, 1.4, 1.2)}</g>`; };

/* ---------- Oilcan Mechanic (Healer): Ölkannen-Automat statt Blob. Grüne, verbeulte Emaille-Kanne als Rumpf mit Messingreifen,
   Ausguss vorn (tropft), Kuppelkopf mit Schraubdeckel, Gesichtsplatte mit schmalen Linsen, Nasenbolzen mittig, Gittermaul,
   Gelenkarme mit Schraubenschlüssel und Ölkännchen, kurze Gelenkbeine, Ölpfütze. */
const rwOil = (st = {}) => { const id = uid('coc3', st), a = ani(st);
  const d = defs(cdefs(id) + lg(id + 'g', '#7ad8a0', '#2a8a50', false, '#0e4a26') + lg(id + 'gv', '#5ab880', '#0e4a26') + rg(id + 'ol', '#5a4a2a', '#0a0806', .35, .3, .8)
    + glowG(id + 'eg', '#c8ff8a', .7) + rg(id + 'ln', '#f0ffd0', '#7ad84a', .4, .35, .8));
  const GN = U(id, 'g');
  const puddle = E(54, 145, 30, 4, U(id, 'ol'), 1.2) + E(46, 144, 8, 1.2, '#8a7a4a', 0, ' opacity=".5"');
  const legs = limb('M50 126 L48 134 L46 140', 5, '#3a3e48') + limb('M74 126 L76 134 L78 140', 5, '#2e3238') + C(48, 133, 3.4, U(id, 's'), 1.1) + C(76, 133, 3.4, AG[2], 1.1)
    + P('M36 145 Q36 138 46 138 L52 140 L52 145Z', U(id, 'b'), 1.4) + P('M88 145 Q88 138 78 138 L72 140 L72 145Z', BR[2], 1.4);
  const handle = P('M86 74 Q112 72 110 100 Q108 116 90 114 L90 108 Q102 108 102 98 Q102 82 86 82Z', U(id, 'b'), 1.8) + hl('M92 76 Q104 76 107 88', .3);
  const back = limb('M86 96 Q100 106 100 118', 4, '#2e3238') + C(86, 96, 3.6, AG[2], 1) + C(100, 120, 3.4, AG[2], 1)
    + `<g transform="translate(103 122) rotate(-20)">${P('M-4 0 Q-6 8 -4 12 L4 12 Q6 8 4 0Z', U(id, 'b'), 1.2)}${P('M-1.2 -8 L1.2 -8 L1.6 0 L-1.6 0Z', AG[1], 1)}${P('M-3 4 h6 v4 h-6Z', '#2a8a50', .8)}</g>`;
  /* Rumpf: Kanne mit Beulen, Reifen, Nieten, Ölspuren */
  const can = P('M32 88 Q32 70 62 68 Q92 70 92 88 L92 118 Q92 130 62 130 Q32 130 32 118Z', GN, 2.4) + PF('M80 72 Q92 76 92 88 L92 118 Q92 128 78 129 Q88 104 80 72Z', '#0a3a1a', .4)
    + P('M31 96 Q62 102 93 96 L93 102 Q62 108 31 102Z', U(id, 'b'), 1.4) + P('M32 116 Q62 122 92 116 L92 121 Q62 127 32 121Z', U(id, 'b'), 1.3)
    + rivets([[36, 100], [50, 103], [74, 103], [88, 100], [38, 119.6], [62, 123], [86, 119.6]], BR[0], 1)
    + PF('M66 80 Q72 84 70 90 Q66 86 66 80Z', '#0e4a26', .5) + line('M66 80 Q72 84 70 90', '#9af0b8', .8, .4)
    + E(70, 112, 6, 2.6, '#1a1408', 0, ' opacity=".45"') + P('M74 104 Q76 110 74 114 Q72 110 72 106Z', '#1a1408', 0, ' opacity=".6"')
    + hl('M38 84 Q40 76 48 73', .35, 1.1);
  /* Kopf: Kuppel mit Schraubdeckel, Gesichtsplatte */
  const head = P('M40 70 Q40 46 62 44 Q84 46 84 70Z', U(id, 'gv'), 2.2) + PF('M74 48 Q84 54 84 70 L76 70 Q80 58 74 48Z', '#0a3a1a', .4)
    + P('M55 46 L69 46 L68 38 L56 38Z', U(id, 'b'), 1.5) + line('M57 41 H67 M57 43.6 H67', BR[3], .8, .7) + C(62, 35, 3, BR[1], 1.2)
    + P('M42 54 Q62 49 82 54 L81 70 Q62 74 43 70Z', '#2e3238', 1.6)
    + glow(52, 59, 6, id + 'eg') + glow(72, 59, 6, id + 'eg')
    + P('M45.6 59.6 Q52 55 58.4 59.6 Q52 63 45.6 59.6Z', U(id, 'ln'), 1.2) + P('M78.4 59.6 Q72 55 65.6 59.6 Q72 63 78.4 59.6Z', U(id, 'ln'), 1.2)
    + line('M45 56 Q51 53 58 56.6 M79 56 Q73 53 66 56.6', BR[1], 1.4) + C(51, 59.2, 1.1, '#0e3a10', 0) + C(73, 59.2, 1.1, '#0e3a10', 0)
    + P('M60.6 58 L63.4 58 L64.2 65 L59.8 65Z', BR[2], 1) + C(62, 58.6, 1, BR[0], .5)
    + P('M53 66.4 Q62 69 71 66.4 L70 70.4 Q62 72.6 54 70.4Z', '#14161c', 1) + line('M56 67.2 V71 M59 67.8 V71.8 M62 68 V72 M65 67.8 V71.8 M68 67.2 V71', AG[2], .8)
    + rivets([[45, 66], [79, 66]], BR[0], .9) + hl('M45 62 Q46 52 54 49', .3);
  /* Ausguss vorn (tropft) */
  const spout = P('M40 96 L8 78 L5 82 L36 102Z', U(id, 'b'), 1.8) + E(6.4, 80, 2.4, 3, '#1a1408', 1) + hl('M14 81 L34 93', .3)
    + (a ? `<g>${P('M6 85 Q3 90 6 92 Q9 90 6 85Z', U(id, 'ol'), .9)}<animateTransform attributeName="transform" type="translate" values="0 0;0 54" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.6s" repeatCount="indefinite"/></g>` : P('M6 85 Q3 90 6 92 Q9 90 6 85Z', U(id, 'ol'), .9));
  const wrench = `<g transform="translate(22 114) rotate(-20)">${P('M-2.4 0 L2.4 0 L2.6 -26 L-2.6 -26Z', U(id, 's'), 1.4)}${line('M-1 -3 V-23', '#fff', .7, .3)}${P('M-6.4 -26 Q-8.6 -37 0 -39 L-1 -32 L2 -32 L3 -39 Q10.6 -37 6.4 -26Z', U(id, 's'), 1.4)}</g>`;
  const front = limb('M38 108 Q26 116 22 112', 4.4, '#3a3e48') + C(38, 108, 3.6, AG[2], 1) + wrench + P('M17 110 Q22 106 27 110 L26 116 Q21 118 17 115Z', AG[1], 1.2);
  return d + puddle + csh(62, 30) + handle + back + legs + `<g>${can}${head}${spout}${bob(a, 1, 1.8)}</g>` + WP(front, 'slash', 38, 108); };

/* ---------- Einschalten ---------- */
const CIT = {pistonbrute:rwPiston, rustalchemist:rwRust, boilerimp:rwBoiler, oilcan:rwOil};
for(const [k, f] of Object.entries(CIT)) if(REWORK_1208E[k]){ old[k] = EA2_BODY['cit_' + k]; EA2_BODY['cit_' + k] = () => ({svg:f({}), f:[30, 80], b:[90, 80], h:[60, 20], noHands:true}); }
if(REWORK_1208E.bloodacolyte) EA2_ART_FIX.bloodacolyte = {...(EA2_ART_FIX.bloodacolyte || {}), body:'rw_acolyte'};
const EB = {phantomduel:rwDuel, masterhouse:rwMaster, candleimp:rwCandle, herald:rwHerald};
for(const [k, f] of Object.entries(EB)) if(REWORK_1208E[k]){ old[k] = EBA_ART[k]; EBA_ART[k] = f; }
/* falls die Bilder schon installiert sind (Ladereihenfolge): SVG-Einträge neu setzen */
for(const k of Object.keys(EB)) if(REWORK_1208E[k] && EBA_KEYS[k] && typeof SVG !== 'undefined' && SVG[EBA_KEYS[k]] !== undefined) try { SVG[EBA_KEYS[k]] = EBA_ART[k](); } catch(x){}
EBA.rw1208eOld = old;
})();
