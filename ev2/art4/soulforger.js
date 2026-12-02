/* === ART4-Entwurf Soulforger: Schmiedin mit geflochtenem Haar, Lederschürze, Stulpenhandschuhe, Hammer; schwebender, türkis leuchtender
       Seelen-Amboss mit Geistergesichtern, glühende Klinge darauf, zwei Geisterschwerter dahinter.
       Ruhe-Moment: Hammerschlag auf die Klinge (Funken, Amboss federt, eine Seele steigt auf). Tod: ihre Seele fährt in den Amboss,
       der Körper verglüht zu Asche, der Hammer fällt; Amboss sinkt zu Boden und bleibt glimmend stehen. (NUR ENTWURF, nicht eingehängt) === */
const SF4 = (() => {
  const OL = '#0b0806', GC = '#6af0e0', GD = '#0c4a48', EMB = '#ff9a3a';
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Hammer: Griff von der Hand (0,0) nach oben (0,-L), Kopf quer – wird per transform gedreht */
  const hammer = (id, L = 30) => `<path d="M0 6 L0 ${-L + 4}" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M0 6 L0 ${-L + 4}" stroke="url(#${id}Wood)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-1.6 -6 V-12 M-1.6 -16 V-20" stroke="#2a1608" stroke-width=".8" opacity=".7"/>
    <path d="M-12 ${-L - 6} H9 Q13 ${-L - 6} 13 ${-L - 2} V${-L + 3} Q13 ${-L + 7} 9 ${-L + 7} H-12 Q-15 ${-L + 7} -15 ${-L + 3} V${-L - 2} Q-15 ${-L - 6} -12 ${-L - 6}Z" fill="url(#${id}Iron)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-15 ${-L - 4} H-17.5 V${-L + 5} H-15 M13 ${-L - 4} H15.5 V${-L + 5} H13" fill="#3e444c" stroke="${OL}" stroke-width="1.4"/>
    <path d="M-4 ${-L - 6} V${-L + 7} M4 ${-L - 6} V${-L + 7}" stroke="#2a2e34" stroke-width="1.2"/>
    <path d="M-11 ${-L - 3.6} H-6" stroke="#e6ecf2" stroke-width="1" opacity=".5" stroke-linecap="round"/>
    <path class="sf-hglow" d="M-14 ${-L + 4.5} H12" stroke="${EMB}" stroke-width="1.4" opacity=".55"/>`;
  /* Amboss-Grundform, Mittelpunkt Oberseite (0,0), Horn nach links */
  const anvilPath = 'M-14 0 H16 Q20 0 20 3 V6 Q20 8 17 8 H12 Q9 9 9 13 V17 Q9 19 13 20 L17 24 H-15 L-11 20 Q-7 19 -7 17 V13 Q-7 9 -10 8 H-14 Q-24 8 -31 2 Q-22 3 -14 0Z';
  return {OL, GC, GD, EMB, P, limb, hammer, anvilPath};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, GC, GD, EMB, P, limb, hammer, anvilPath} = SF4;
const SK = '#d9966c', SKD = '#a8664a', HAIR = '#3a2418', HAIRL = '#6a4430', TUN = '#5c4f45', GLV = '#4a2c18', GLVL = '#7a4e2c';
const defs = lg('sfSk', '#eab48c', '#cc8c64') + lg('sfAp', '#9a6234', '#4e2c14') + lg('sfTun', '#6c5e52', '#3a312a') + lg('sfPant', '#3a302a', '#1e1814') +
  lg('sfBoot', '#4a3020', '#1c120c') + lg('sfGlv', '#6a4226', '#2e1a0e') + lg('sfHair', '#5a3826', '#2a180e') + lg('sfIron', '#9aa2ac', '#4a5058') + lg('sfWood', '#8a5a30', '#4a2c14') +
  `<linearGradient id="sfGh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fffb" stop-opacity=".95"/><stop offset=".45" stop-color="#7af0e2" stop-opacity=".7"/><stop offset="1" stop-color="#1a9a94" stop-opacity=".35"/></linearGradient>
  <linearGradient id="sfGhT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7af0e2" stop-opacity=".55"/><stop offset="1" stop-color="#1a9a94" stop-opacity="0"/></linearGradient>
  <radialGradient id="sfAura"><stop offset="0" stop-color="${GC}" stop-opacity=".38"/><stop offset=".6" stop-color="${GC}" stop-opacity=".12"/><stop offset="1" stop-color="${GC}" stop-opacity="0"/></radialGradient>
  <linearGradient id="sfBlade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a1a"/><stop offset=".55" stop-color="#ffd27a"/><stop offset="1" stop-color="#fff4d0"/></linearGradient>
  <linearGradient id="sfSw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff8f0" stop-opacity=".55"/><stop offset="1" stop-color="#2ab8b0" stop-opacity=".08"/></linearGradient>`;
/* Geisterschwert hinter ihr (Spitze unten), sanft schwebend */
const gsword = (x, y, s, dur, beg) => `<g class="sf-gsw" opacity=".85" style="filter:drop-shadow(0 0 2px #6af0e0)"><g transform="translate(${x} ${y}) scale(${s})"><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" additive="sum"/>
  <path d="M-2.6 -2 L-2.6 36 L0 44 L2.6 36 L2.6 -2Z" fill="url(#sfSw)" stroke="#3ad0c4" stroke-width="1" stroke-opacity=".55"/><path d="M0 0 V38" stroke="#dffffa" stroke-width=".7" opacity=".45"/>
  <path d="M-9 -4 H9 V-1 H-9Z" fill="url(#sfSw)" stroke="#3ad0c4" stroke-width="1" stroke-opacity=".55"/><path d="M0 -4 V-14" stroke="#7af0e2" stroke-width="2.6" stroke-opacity=".35" stroke-linecap="round"/><circle cx="0" cy="-16" r="2.2" fill="url(#sfSw)" stroke="#3ad0c4" stroke-opacity=".5"/></g></g>`;
/* Seelen-Amboss (schwebt rechts vor ihr), Geistergesichter, Seelenschweif darunter, glühende Klinge auf der Bahn */
const ghostFace = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-4 -5 Q0 -8 4 -5 Q5 0 3 4 Q0 6 -3 4 Q-5 0 -4 -5Z" fill="#dffffa" opacity=".45"/><ellipse cx="-1.7" cy="-1.6" rx="1" ry="1.3" fill="${GD}"/><ellipse cx="1.7" cy="-1.6" rx="1" ry="1.3" fill="${GD}"/><ellipse cx="0" cy="2.2" rx=".9" ry="1.3" fill="${GD}"/></g>`;
const AX0 = 106, AY0 = 116;
const anvil = `<g class="sf-anvil"><g class="sf-anvf"><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="3.6s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
  <ellipse cx="${AX0}" cy="${AY0 + 12}" rx="30" ry="22" fill="url(#sfAura)"/>
  <path class="sf-tail" d="M${AX0 - 14} ${AY0 + 23} Q${AX0 - 18} ${AY0 + 32} ${AX0 - 8} ${AY0 + 38} Q${AX0 - 6} ${AY0 + 31} ${AX0} ${AY0 + 29} Q${AX0 + 2} ${AY0 + 37} ${AX0 + 10} ${AY0 + 40} Q${AX0 + 12} ${AY0 + 31} ${AX0 + 16} ${AY0 + 23}Z" fill="url(#sfGhT)"><animate attributeName="opacity" values="1;.55;1" dur="2.4s" repeatCount="indefinite"/></path>
  <g transform="translate(${AX0} ${AY0})"><path d="${anvilPath}" fill="url(#sfGh)" stroke="${GD}" stroke-width="2" stroke-linejoin="round"/>
    ${ghostFace(-1, 15, .9, .8)}${ghostFace(-18, 4, .6, .6)}${ghostFace(13, 15, .55, .5)}
    <path d="M-12 1.6 H15" stroke="#fff" stroke-width=".9" opacity=".45" stroke-linecap="round"/>
    <path d="M-28 2.6 Q-20 4 -14 2" stroke="#e8fffb" stroke-width=".7" opacity=".4" fill="none"/></g>
  <g class="sf-blade"><path d="M${AX0 - 16} ${AY0 - 1.6} L${AX0 + 10} ${AY0 - 3} L${AX0 + 17} ${AY0 - 1} L${AX0 + 10} ${AY0 + .6} L${AX0 - 16} ${AY0}Z" fill="url(#sfBlade)" stroke="#5a1e06" stroke-width="1.1" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #ff9a3a)"/>
    <path d="M${AX0 - 16} ${AY0 - .8} H${AX0 - 24}" stroke="#3a2a20" stroke-width="2.4" stroke-linecap="round"/><path d="M${AX0 - 16} ${AY0 - .8} H${AX0 - 24}" stroke="#6a5040" stroke-width="1" stroke-linecap="round"/>
    <animate attributeName="opacity" values="1;.86;1" dur="1.8s" repeatCount="indefinite"/></g>
  <g fill="${GC}">${[[AX0 - 8, AY0 + 6, 3.2, 0], [AX0 + 9, AY0 + 4, 3.8, 1.6]].map(([x, y, d, b]) => `<circle cx="${x}" cy="${y}" r="1.5" opacity="0"><animate attributeName="cy" values="${y};${y - 26}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>
</g></g>`;
/* Zopf: Glieder entlang einer Linie */
const braid = (pts) => pts.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" transform="rotate(${i % 2 ? 24 : -24} ${x} ${y})" fill="url(#sfHair)" stroke="${OL}" stroke-width="1.3"/><path d="M${x - r * .5} ${y - r * .5} Q${x} ${y - r * .9} ${x + r * .3} ${y - r * .4}" stroke="${HAIRL}" stroke-width=".8" fill="none"/>`).join('');
const body = `${gsword(28, 50, .9, 4.2, 0)}${gsword(100, 34, .72, 5, -1.7)}${shadow(42)}
<g class="sf-body">

<path d="M50 124 L48 146 M68 124 L71 146" stroke="${OL}" stroke-width="12.5" stroke-linecap="round"/><path d="M50 124 L48 146 M68 124 L71 146" stroke="url(#sfPant)" stroke-width="9.5" stroke-linecap="round"/>
${P('M41 140 H55 L56 156 H38 Q37 146 41 140Z', 'url(#sfBoot)', 1.8)}${P('M64 140 H78 Q81 146 82 156 H63Z', 'url(#sfBoot)', 1.8)}<path d="M41 144 H55 M65 144 H78" stroke="#7a5236" stroke-width="1.2"/>
<g class="sf-armL">${limb('M44 76 Q34 88 36 100', 8.5, 'url(#sfSk)')}${P('M31.5 92 Q36 89 41 93 L41.5 104 Q36 107 31 104Z', 'url(#sfGlv)', 1.6)}<path d="M32.5 94 Q36 92 40 94.5" stroke="${GLVL}" stroke-width="1" fill="none"/>
  <circle cx="37" cy="106" r="4.8" fill="url(#sfGlv)" stroke="${OL}" stroke-width="1.6"/></g>
${P('M45 72 Q60 66 77 72 L79 86 Q76 94 77 106 L45 106 Q46 94 43 86Z', 'url(#sfTun)', 2)}
${P('M42 74 Q36 76 35 84 L43 86 Z M77 72 Q83 74 85 82 L77 86Z', 'url(#sfTun)', 1.6)}
${P('M48 80 Q60 76 74 80 L75 104 Q80 120 79 140 Q62 145 45 140 Q43 120 47 104Z', 'url(#sfAp)', 2)}
<path d="M48 80 L45 71 M74 80 L77 71" stroke="${OL}" stroke-width="3.4"/><path d="M48 80 L45 71 M74 80 L77 71" stroke="#6a3c1c" stroke-width="1.8"/>
<path d="M50 84 Q60 81 72 84" stroke="#c88a54" stroke-width=".9" fill="none" stroke-dasharray="2 1.6"/>
${P('M53 113 H69 V124 Q61 127 53 124Z', '#6a3a1a', 1.3)}<path d="M53 116.5 H69" stroke="#c88a54" stroke-width=".8" stroke-dasharray="2 1.5"/>
<g transform="translate(66 111) rotate(14)"><rect x="-1.1" y="-1" width="2.2" height="12" rx="1" fill="#6a4a2a" stroke="${OL}" stroke-width=".6"/><rect x="-3.2" y="-4" width="6.4" height="3.6" rx="1" fill="url(#sfIron)" stroke="${OL}" stroke-width=".8"/></g>
<path d="M47 104 H76" stroke="${OL}" stroke-width="5.4"/><path d="M47 104 H76" stroke="#3a2010" stroke-width="3.4"/><rect x="57.5" y="101.5" width="7" height="5.4" rx="1" fill="none" stroke="#c8a060" stroke-width="1.3"/>
<g fill="#1a0c04" opacity=".35"><circle cx="56" cy="132" r="1.6"/><circle cx="68" cy="128" r="1.1"/><circle cx="62" cy="96" r="1"/></g>

<g class="sf-armR"><g class="sf-upper">${limb('M77.5 76.5 L86.5 88.5', 8.5, 'url(#sfSk)')}<path d="M80 79 Q83.5 82 85.5 86" stroke="#f0bc94" stroke-width=".8" fill="none" opacity=".45"/>
  <g class="sf-fore">${limb('M86.5 88.5 L91 98', 8.5, 'url(#sfSk)')}
  <g class="sf-hammer" transform="translate(92 100) rotate(14)">${hammer('sf')}</g>
  ${P('M84 88 Q89 85 94 88 L95.5 98 Q90 101 85 98.5Z', 'url(#sfGlv)', 1.6)}<path d="M85 90 Q89 88 93 90" stroke="${GLVL}" stroke-width="1" fill="none"/>
  <circle cx="92" cy="100.5" r="5" fill="url(#sfGlv)" stroke="${OL}" stroke-width="1.6"/><path d="M89.2 98.5 Q91.5 97 94 98" stroke="${GLVL}" stroke-width=".9" fill="none"/></g></g></g>
<path d="M56 66 h9 v8 h-9Z" fill="url(#sfSk)" stroke="${OL}" stroke-width="1.4"/><path d="M56 72 Q60.5 75 65 72" stroke="${SKD}" stroke-width="1" fill="none"/>
<path d="M54 73 Q60.5 79 67 73" stroke="#c8b080" stroke-width=".9" fill="none"/><circle cx="60.5" cy="77.3" r="1.3" fill="${GC}" stroke="${GD}" stroke-width=".5"/>
<g class="sf-head">
  <g class="sf-braid">${braid([[47.6, 49.5, 3.6], [46.4, 55.5, 3.8], [45.8, 62, 3.9], [46.2, 68.5, 3.8], [46.6, 75, 3.6], [46.4, 81.5, 3.4], [46.2, 87.5, 3.1], [46.4, 93, 2.8]])}<path d="M44.4 96.6 L46.4 95.2 L48.4 96.6 L47.6 101.6 L45.4 101.6Z" fill="#9a2e1a" stroke="${OL}" stroke-width="1"/>
    <animateTransform attributeName="transform" type="rotate" values="0 47 50;1.5 47 50;0 47 50;-1 47 50;0 47 50" dur="4.6s" repeatCount="indefinite"/></g>
  <path d="M44.6 46.8 Q46.6 43.4 49.6 44.6 L49.4 52 Q46 52.4 44.6 50Z" fill="url(#sfHair)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M47 48 Q46 33 60.5 31 Q75 32 74.5 48 Q74 59 67 65.5 Q61 69.5 55 65.5 Q47.5 59 47 48Z" fill="url(#sfSk)" stroke="${OL}" stroke-width="2"/>
  <path d="M73.5 52 Q75 50 76.5 52 Q76.5 56 74 57" fill="url(#sfSk)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M51.4 47.6 Q54 45.8 57 47 M64.6 47 Q67.6 45.8 70.2 47.6" stroke="${HAIR}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M51.8 51.6 Q54.2 50 56.6 51.6 Q54.2 53.2 51.8 51.6Z M64.6 51.6 Q67 50 69.4 51.6 Q67 53.2 64.6 51.6Z" fill="#fff"/><path d="M51.4 51.4 Q54.2 49.4 57 51.2 M64.4 51.2 Q67.2 49.4 70 51.4" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <circle cx="54.6" cy="51.6" r="1.35" fill="#2a3a4a"/><circle cx="67.4" cy="51.6" r="1.35" fill="#2a3a4a"/><circle cx="55" cy="51.1" r=".4" fill="#fff"/><circle cx="67.8" cy="51.1" r=".4" fill="#fff"/>
  <path d="M61 52 Q60 57 61.5 58.4 Q62.6 58.8 63 58" stroke="${SKD}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M57.6 61.6 Q61 60.8 64.4 61.6 Q61 64.2 57.6 61.6Z" fill="#b8564a" stroke="#6a2a22" stroke-width=".7"/>
  <ellipse cx="53" cy="57" rx="2.4" ry="1.3" fill="#e07a6a" opacity=".35"/><path d="M68.5 56 Q70 57.5 69.4 59" stroke="#3a2418" stroke-width="1.4" opacity=".3" fill="none" stroke-linecap="round"/>
  <path d="M46.5 49 Q44 36 52 31.5 Q60 27.5 69 30.5 Q77.5 34 75.5 48 Q73.5 40 66 38 Q60 39.5 53 37.8 Q48 40.5 46.5 49Z" fill="url(#sfHair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M52 32.5 Q50.5 36 52 39 M57 30 Q55.5 34 57.5 38.6 M63 29.8 Q61.8 34 63.6 38.8 M69 31 Q68 35 69.8 39" stroke="${OL}" stroke-width=".9" fill="none" opacity=".75"/>
  <path d="M53 32 Q56 30.6 58.4 31.3 M64.5 31 Q67 30.8 69.4 32.4" stroke="${HAIRL}" stroke-width=".8" fill="none" opacity=".8"/>
</g>

</g>
${anvil}`;
const art = sv(body, defs, 1.1);
SPEC_ART.soulforger = art; try { SPEC_ART_BASE.soulforger = art; } catch(e){}
})();

/* ---------- Ruhe-Moment: holt aus, schlägt auf die glühende Klinge – Funken, Amboss federt, ein Geistergesicht steigt auf ---------- */
IDLE.soulforger = function(h){
  const arm = a3Q(h, '.sf-armR'), up = a3Q(h, '.sf-upper'), fore = a3Q(h, '.sf-fore'), ham = a3Q(h, '.sf-hammer'), anv = a3Q(h, '.sf-anvil'), bl = a3Q(h, '.sf-blade'), head = a3Q(h, '.sf-head'), bod = a3Q(h, '.sf-body'); if(!up || !fore || !ham) return null;
  /* Gelenkkette Schulter (77.5,76.5) → Ellbogen (86.5,88.5) → Hand (92,100); Winkel: a = Oberarm, e = Ellbogen, w = Hammer im Handgelenk, l = Körperneigung.
     Treffer: a 40, e 0, w 37, l 2.5 (nachgerechnet) → Schlagfläche liegt auf der Klinge über der Ambossmitte (HX, HY). */
  const D = 2600, HIT = .5, HX = 107.5, HY = 113.5;
  const K = [                                                   // [Zeit, a, e, w, l, Kurve bis hierher]
    [0,    0,    0,   14,   0],
    [.30, -112, -58, 128, -2.6, 'io'],                           // Ausholen über die Schulter: Ellbogen führt, Handgelenk läuft nach
    [.38, -116, -62, 136, -3,   'o'],                            // kurzer Halt oben (setzt noch etwas nach)
    [HIT,  40,    0,  37,  2.5, 'in'],                           // Abschlag mit Beschleunigung
    [.56,  37,   -4,  29,  2.1, 'o'],                            // kleiner Rückprall
    [.62,  39,   -1,  34,  2.4, 'io'],
    [.70,  39,   -1,  34,  2.3, 'io'],
    [1,    0,    0,   14,   0,  'io']];
  const ease = {io:t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, o:t => 1 - Math.pow(1 - t, 2), in:t => t * t * t};
  const LAG = [0, .12, .24];                                    // Nachlauf je Glied (Oberarm, Unterarm, Handgelenk) beim Ausholen und Zurückkehren
  const pose = T => { let k = 1; while(k < K.length - 1 && T > K[k][0]) k++; const A = K[k - 1], B = K[k], u = Math.min(1, Math.max(0, (T - A[0]) / (B[0] - A[0]))), c = B[5];
    return [1, 2, 3, 4].map(n => { const lag = c === 'in' || c === 'o' ? 0 : LAG[Math.min(n - 1, 2)] * (n === 4 ? 0 : 1);
      const uu = Math.min(1, Math.max(0, (u - lag) / (1 - lag)));
      const f = c === 'in' ? Math.pow(uu, [1.8, 2, 2.5, 1.6][n - 1]) : ease[c](uu);   // Abschlag: Handgelenk bleibt zurück und peitscht zuletzt nach
      return A[n] + (B[n] - A[n]) * f; }); };
  a3Frames(h, D, T => {
    const [a, e, w, l] = pose(T);
    up.setAttribute('transform', `rotate(${a.toFixed(2)} 77.5 76.5)`); fore.setAttribute('transform', `rotate(${e.toFixed(2)} 86.5 88.5)`);
    ham.setAttribute('transform', `translate(92 100) rotate(${w.toFixed(2)})`);
    if(bod) bod.setAttribute('transform', `rotate(${l.toFixed(2)} 62 156)`);
    if(head) head.setAttribute('transform', `rotate(${(-l * .8).toFixed(2)} 61 66)`);
  }, () => { up.removeAttribute('transform'); fore.removeAttribute('transform'); ham.setAttribute('transform', 'translate(92 100) rotate(14)'); if(bod) bod.removeAttribute('transform'); if(head) head.removeAttribute('transform'); });
  a3Later(h, D * HIT, () => {
    if(anv) a3An(anv, 106, 128, [{transform:'none'}, {transform:'translate(0,3px) scale(1.03,.95)', offset:.25}, {transform:'translate(0,-1px)', offset:.6}, {transform:'none'}], {duration:360});
    if(bl) bl.animate([{filter:'brightness(1.9)'}, {filter:'none'}], {duration:500});
    const p = a3Pos(h, 62 + (HX - 62) * 1.1, 157 + (HY - 157) * 1.1);
    AX.sparks(h, ['#ffd08a', '#ffb03a', '#fff4d0'], 9, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2.4, dist:34, sz:2.6, grav:60, dur:600});
    AX.sparks(h, ['#7af0e2', '#dffffa'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.4, dist:22, sz:2.4, shape:'glint', dur:520});
    /* Seele: kleines Geistergesicht steigt aus dem Amboss auf und verweht */
    const s = a3Add(h, `<g transform="translate(${HX} ${HY + 6})"><g class="sf-soul" opacity="0"><path d="M-5 -6 Q0 -10 5 -6 Q7 0 4 5 Q2 9 0 14 Q-2 9 -4 5 Q-7 0 -5 -6Z" fill="#dffffa" opacity=".8" stroke="#2ab8b0" stroke-width=".8"/>
      <ellipse cx="-2" cy="-2" rx="1.1" ry="1.5" fill="${SF4.GD}"/><ellipse cx="2" cy="-2" rx="1.1" ry="1.5" fill="${SF4.GD}"/><ellipse cx="0" cy="2.6" rx="1" ry="1.5" fill="${SF4.GD}"/></g></g>`, 'sf-soulg');
    if(s){ try { arm.parentNode.insertBefore(s, arm); } catch(e){}   // hinter Arm/Hammer und Amboss: steigt am Trefferpunkt hinter dem Hammerkopf auf
      const g = s.querySelector('.sf-soul'); g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
      g.animate([{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:'translate(-1px,-10px) scale(1)', opacity:.9, offset:.25}, {transform:'translate(3px,-26px) scale(1.05) rotate(6deg)', opacity:.7, offset:.6}, {transform:'translate(-2px,-44px) scale(1.2,1.4)', opacity:0}], {duration:1500, easing:'ease-out', fill:'forwards'});
      a3Kill(s, 1550); }
  });
  return 'anvil'; };

/* ---------- Tod: Seele fährt in den Amboss, Körper verglüht zu Asche, Hammer fällt; der Amboss sinkt zu Boden und glimmt weiter ---------- */
DEATH_STYLE.soulforger = 'a4forge';
{ const K = 1.1, OL = SF4.OL, GD = SF4.GD;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const T0 = .45;                                           // Seele löst sich
  const [ax, ay] = a3P(106, 116, K), gy = 168 - 24 * K;      // Amboss-Oberseite am Boden
  /* Seele: helle Geistgestalt in Körperform, steigt auf und wird in den Amboss gesogen */
  const [sx, sy] = a3P(61, 90, K);
  const soul = `<g opacity="0">${a3Smil('opacity', '0;.85;.85;0', 1.15, T0, ' keyTimes="0;.15;.75;1"')}<g transform="translate(${sx} ${sy})">${a3SmilT('translate', `${sx} ${sy};${sx} ${sy - 14};${ax + 2} ${ay - 18};${ax} ${ay + 2}`, 1.15, T0, ' keyTimes="0;.3;.7;1" calcMode="spline" keySplines=".3 0 .5 1;.4 0 .6 1;.5 0 .9 .6"')}
    <g>${a3SmilT('scale', '1 1;1 1.05;.6 .7;.12 .12', 1.15, T0, ' keyTimes="0;.3;.7;1"')}<g transform="scale(${K})"><path d="M0 -42 Q11 -42 12 -28 Q12 -18 7 -14 Q18 -10 19 6 Q16 26 8 40 Q2 30 0 42 Q-2 30 -8 40 Q-16 26 -19 6 Q-18 -10 -7 -14 Q-12 -18 -12 -28 Q-11 -42 0 -42Z" fill="#c8fff6" opacity=".55" stroke="#4ae0d0" stroke-width="1.2" style="filter:drop-shadow(0 0 4px #6af0e0)"/>
      <ellipse cx="-4" cy="-28" rx="1.8" ry="2.4" fill="${GD}"/><ellipse cx="4" cy="-28" rx="1.8" ry="2.4" fill="${GD}"/></g></g></g></g>`;
  /* Asche-/Glutpartikel, wo der Körper war */
  let ash = '';
  for(let i = 0; i < 22; i++){ const x = 44 + rnd(i, 1) * 52, y = 50 + rnd(i, 2) * 112, b = T0 - .1 + rnd(i, 3) * .7, d = 1 + rnd(i, 4) * .7, c = i % 3 ? '#ffb05a' : '#5a4a40';
    ash += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd(i, 5) * 1.2).toFixed(1)}" fill="${c}" opacity="0">${a3Smil('opacity', '0;.95;0', d, b)}${a3SmilT('translate', `0 0;${((rnd(i, 6) - .5) * 16).toFixed(0)} ${(-18 - rnd(i, 7) * 26).toFixed(0)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  /* Hammer: rutscht aus der Hand, kippt und schlägt flach neben ihr auf (Kopf links) */
  const [hx, hy] = a3P(92, 100, K), HL = .55, HD = .55, lx = 52, ly = 163;
  const ham = `<g opacity="0">${a3Smil('opacity', '0;1', .01, HL)}<g transform="translate(${hx} ${hy})">${a3SmilT('translate', `${hx} ${hy};${hx - 4} ${hy - 4};${lx} ${ly};${lx} ${ly - 3};${lx} ${ly}`, HD + .25, HL, ` keyTimes="0;.18;${(HD / (HD + .25)).toFixed(2)};.86;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5;.3 0 .7 1;.4 0 .8 1"`)}
    <g>${a3SmilT('rotate', '14;-10;-84;-80;-82', HD + .25, HL, ` keyTimes="0;.18;${(HD / (HD + .25)).toFixed(2)};.86;1"`)}<g transform="scale(${K})">${SF4.hammer('sfD')}</g></g></g></g>`;
  const dust = [[-1, 0], [1, .1]].map(([s, b]) => `<ellipse cx="${lx + s * 16}" cy="166" rx="3" ry="2" fill="#8a7a6a" opacity="0">${a3Smil('opacity', '0;.55;0', .6, HL + HD + b)}${a3Smil('rx', '3;12', .6, HL + HD + b)}${a3SmilT('translate', `0 0;${s * 8} -3`, .6, HL + HD + b)}</ellipse>`).join('');
  /* Amboss: nimmt die Seele auf (Aufleuchten), sinkt zu Boden, setzt auf; danach pulsiert ein Gesicht darin */
  const TA = T0 + 1.15, AD = .7;
  const anvArt = `<g transform="scale(${K})"><path d="${SF4.anvilPath}" fill="url(#sfDGh)" stroke="${GD}" stroke-width="2" stroke-linejoin="round"/><path d="M-12 1.6 H15" stroke="#fff" stroke-width=".9" opacity=".45"/>
    <g opacity=".5"><path d="M-4 9 Q0 6 4 9 Q5 14 3 17 Q0 19 -3 17 Q-5 14 -4 9Z" fill="#dffffa"/><ellipse cx="-1.7" cy="12" rx="1" ry="1.3" fill="${GD}"/><ellipse cx="1.7" cy="12" rx="1" ry="1.3" fill="${GD}"/><ellipse cx="0" cy="15.6" rx=".9" ry="1.2" fill="${GD}"/>
      <animate attributeName="opacity" values=".2;.75;.2" dur="2.6s" begin="${(TA + AD).toFixed(2)}s" repeatCount="indefinite"/></g></g>`;
  const anvil = `<g transform="translate(${ax} ${ay})">${a3SmilT('translate', `${ax} ${ay};${ax} ${ay - 3};${ax} ${gy};${ax} ${gy - 2};${ax} ${gy}`, AD, TA, ' keyTimes="0;.2;.75;.88;1" calcMode="spline" keySplines=".3 0 .6 1;.6 0 .9 .5;.3 0 .7 1;.4 0 .8 1"')}
    <ellipse cx="0" cy="${12 * K}" rx="30" ry="20" fill="url(#sfDAura)" opacity=".9"><animate attributeName="opacity" values=".9;1.0;.9;.45;.7;.45" keyTimes="0;.1;.2;.5;.75;1" dur="3s" begin="${TA.toFixed(2)}s" fill="freeze"/></ellipse>
    <circle r="8" fill="#e8fffb" opacity="0">${a3Smil('opacity', '0;.9;0', .5, TA - .05)}${a3Smil('r', '6;26', .5, TA - .05)}</circle>
    ${anvArt}</g>`;
  const ring = `<ellipse cx="${ax}" cy="168" rx="4" ry="1.5" fill="none" stroke="#7af0e2" stroke-width="2" opacity="0">${a3Smil('opacity', '0;.9;0', .5, TA + AD * .75)}${a3Smil('rx', '4;30', .5, TA + AD * .75)}${a3Smil('ry', '1.5;5', .5, TA + AD * .75)}</ellipse>`;
  const motes = [0, 1, 2].map(i => `<circle cx="${ax + (i - 1) * 9}" cy="${gy + 4}" r="1.4" fill="#7af0e2" opacity="0"><animate attributeName="cy" values="${gy + 4};${gy - 22}" dur="2.8s" begin="${(TA + AD + .4 + i * .9).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.8s" begin="${(TA + AD + .4 + i * .9).toFixed(2)}s" repeatCount="indefinite"/></circle>`).join('');
  const pdefs = `<defs>${A3.lg('sfDIron', '#9aa2ac', '#4a5058')}${A3.lg('sfDWood', '#8a5a30', '#4a2c14')}<linearGradient id="sfDGh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8fffb" stop-opacity=".95"/><stop offset=".45" stop-color="#7af0e2" stop-opacity=".7"/><stop offset="1" stop-color="#1a9a94" stop-opacity=".4"/></linearGradient>
    <radialGradient id="sfDAura"><stop offset="0" stop-color="#6af0e0" stop-opacity=".4"/><stop offset=".6" stop-color="#6af0e0" stop-opacity=".12"/><stop offset="1" stop-color="#6af0e0" stop-opacity="0"/></radialGradient></defs>`;
  DEATH_PROPS.a4forge = {b:`<ellipse cx="75" cy="168" rx="44" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".5s" begin=".6s" fill="freeze"/></ellipse><ellipse cx="${ax}" cy="168" rx="24" ry="4.5" fill="#000" opacity="0">${a3Smil('opacity', '0;.38', .4, TA + .3)}</ellipse>`,
    f:`${pdefs}${ash}${ham}${dust}${anvil}${ring}${motes}${soul}`};
}
