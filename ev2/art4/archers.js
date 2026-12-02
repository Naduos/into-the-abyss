/* === ENTWURF 02.12.: Archer-Subklassen (Ranger) neu gezeichnet im Stil von Plaguedoctor/Nightblade (dunkle Kontur, Materialverläufe, Gurte/Schnallen, sehr dezenter Glanz).
       Gleiche Grundidee, Farben und Haltung wie bisher: Deadeye kniet und zielt (schwarz/gold, rotes Zielfernrohr-Monokel), Stormweaver steht breit mit wehendem Sturmmantel
       (blau, Blitze, hellblaues Haar), Rift Architect schwebt halb in einem Portal (violett, Leere-Kugel am Bogen).
       Je Spec: Ruhe-Moment (IDLE) und Tod (DEATH_STYLE + DEATH_PROPS + archers.css). NICHT eingehängt – nur Entwurf. === */
const A4AR = (() => {
  const OL = '#0b0a10';
  const ln = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
  const limb = (d, fill, w) => ln(d, OL, w + 2.6) + ln(d, fill, w);                        // Glied mit dunkler Kontur
  const hand = (x, y, fill, r = 4.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${OL}" stroke-width="1.3"/><path d="M${x - 2.6} ${y - 1.8} Q${x - .8} ${y - 3.4} ${x + 1.4} ${y - 3}" stroke="#fff" stroke-width=".7" fill="none" opacity=".28"/>`;
  /* Auge mit Blick nach rechts (Figuren schauen zum Gegner) */
  const eye = (x, cy, iris, o = {}) => o.closed ? `<path d="M${x - 3} ${cy + .2} Q${x} ${cy + 1.8} ${x + 3} ${cy + .2}" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="${cy}" rx="2.6" ry="${o.ry || 2.9}" fill="#fff" stroke="${OL}" stroke-width=".9"/><ellipse cx="${x + .5}" cy="${cy + .3}" rx="1.8" ry="${(o.ry || 2.9) - .6}" fill="${iris}"/>
      <circle cx="${x + .6}" cy="${cy + .5}" r=".9" fill="${OL}"/><circle cx="${x + 1.1}" cy="${cy - .7}" r=".55" fill="#fff" opacity=".9"/><path d="M${x - 3.2} ${cy - 2} Q${x} ${cy - 3.8} ${x + 3.2} ${cy - 2}" stroke="${OL}" stroke-width="1.3" fill="none"/>`;
  const faceBase = (cy, sk) => `<ellipse cx="62" cy="${cy}" rx="12.4" ry="13.8" fill="url(#${sk})" stroke="${OL}" stroke-width="1.4"/>
    <path d="M51.6 ${cy + 5} Q54 ${cy + 11} 60 ${cy + 13}" stroke="#b07a58" stroke-width="1" fill="none" opacity=".35"/><path d="M63.6 ${cy + 3} Q65.4 ${cy + 6} 63.4 ${cy + 7}" stroke="#b07a58" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  /* Köcher: Lederrohr mit Metallbändern, drei Pfeile mit Federn */
  const quiver = (x, y, r, fl, flD, band, gid) => `<g class="a4-quiv"><g transform="translate(${x} ${y}) rotate(${r})">
    ${[-4, 0, 4].map((dx, i) => `<path d="M${dx * .9} -14 L${dx * 1.5} -30" stroke="${OL}" stroke-width="2.6"/><path d="M${dx * .9} -14 L${dx * 1.5} -30" stroke="#d8c8a0" stroke-width="1.2"/>
      <path d="M${dx * 1.5 - 2.6} ${-28 + i % 2} L${dx * 1.5} -38 L${dx * 1.5 + 2.6} ${-28 + i % 2} L${dx * 1.5} -31Z" fill="${fl}" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/><path d="M${dx * 1.5} -37 V-31" stroke="${flD}" stroke-width=".7"/>`).join('')}
    <path d="M-6.4 -16 Q-8 6 -4.4 22 L4.4 22 Q8 6 6.4 -16Z" fill="url(#${gid})" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="0" cy="-16" rx="6.6" ry="2" fill="#2a1a10" stroke="${OL}" stroke-width="1.2"/>
    <path d="M-6.8 -11 Q0 -9 6.8 -11 L6.8 -8 Q0 -6 -6.8 -8Z M-5.6 15 Q0 17 5.6 15 L5.2 18 Q0 20 -5.2 18Z" fill="${band}" stroke="${OL}" stroke-width=".9"/>
    <path d="M-3.4 -5 Q-4.6 4 -2.6 13" stroke="#000" stroke-width=".7" fill="none" stroke-dasharray="1.6 1.6" opacity=".45"/><path d="M-4.6 -6 Q-5.4 2 -3.6 12" stroke="#fff" stroke-width=".7" fill="none" opacity=".16"/></g></g>`;
  /* Recurve-Bogen: Griff (gx, gy), Wurfarme als Kegelkurven, Spitzen biegen nach vorne; liefert Pfad + Sehnenpunkte */
  const bow = (gx, gy, half, bulge, back, gid, wrap, tip, cls = '') => {
    const T = A3.taper, top = [gx - back + 3, gy - half], bot = [gx - back + 3, gy + half];
    const lim = s => T([gx, gy + s * 5], [gx + bulge * .35, gy + s * half * .42], [gx - back, gy + s * half * .86], 5.4, 1.5, [top[0], gy + s * half]);
    return {top, bot, svg:`<g class="${cls}"><path d="${lim(-1)}" fill="url(#${gid})" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="${lim(1)}" fill="url(#${gid})" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M${gx + 1.4} ${gy - 8} Q${gx + bulge * .35 + 1} ${gy - half * .42} ${gx - back + 1.6} ${gy - half * .8}" stroke="#fff" stroke-width=".7" fill="none" opacity=".18"/>
      <circle cx="${top[0]}" cy="${top[1]}" r="1.9" fill="${tip}" stroke="${OL}" stroke-width=".9"/><circle cx="${bot[0]}" cy="${bot[1]}" r="1.9" fill="${tip}" stroke="${OL}" stroke-width=".9"/>
      <rect x="${gx - 3.2}" y="${gy - 7}" width="6.4" height="14" rx="2" fill="${wrap}" stroke="${OL}" stroke-width="1.2"/><path d="M${gx - 3} ${gy - 3.4} H${gx + 3} M${gx - 3} ${gy} H${gx + 3} M${gx - 3} ${gy + 3.4} H${gx + 3}" stroke="#000" stroke-width=".7" opacity=".5"/></g>`};
  };
  const arrow = (x0, y0, x1, y1, fl, cls) => { const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, L = Math.hypot(x1 - x0, y1 - y0);
    return `<g class="${cls}"><g transform="translate(${x0} ${y0}) rotate(${a.toFixed(1)})"><path d="M0 0 H${L - 6}" stroke="${OL}" stroke-width="3"/><path d="M0 0 H${L - 6}" stroke="#d8c8a0" stroke-width="1.5"/>
      <path d="M${L - 8} -3 L${L} 0 L${L - 8} 3 L${L - 6.6} 0Z" fill="#c8d0dc" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M1 -1 L-3 -4.4 L7 -4 L9 -.6Z M1 1 L-3 4.4 L7 4 L9 .6Z" fill="${fl}" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/></g></g>`; };
  const boot = (x, gid, cuff, toe = 1) => `<path d="M${x} 139 H${x + 10} V151 Q${x + 10 + 5 * toe} 152 ${x + 10 + 6 * toe} 157 H${x - 1} Q${x - 2} 148 ${x} 144Z" fill="url(#${gid})" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M${x - .6} 138.6 H${x + 10.6} V142.4 H${x - .6}Z" fill="${cuff}" stroke="${OL}" stroke-width="1"/><path d="M${x + 1.4} 145 V153" stroke="#fff" stroke-width=".7" opacity=".14"/>`;
  const buckle = (x, y, c) => `<rect x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8" rx=".8" fill="none" stroke="${OL}" stroke-width="2.4"/><rect x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8" rx=".8" fill="none" stroke="${c}" stroke-width="1.1"/>`;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {OL, ln, limb, hand, eye, faceBase, quiver, bow, arrow, boot, buckle, rnd};
})();

/* ================================================================ Deadeye: kniet und zielt ================================================================ */
(() => {
const {sv, lg, shadow} = A3, {OL, ln, limb, hand, eye, faceBase, quiver, bow, arrow, buckle} = A4AR, GOLD = '#c9a24a';
const defs = lg('deSk', '#f4cfab', '#d9a17a') + lg('deCape', '#34343e', '#0e0e12') + lg('deTun', '#3a3a44', '#16161c') + lg('dePant', '#2c2c34', '#111116') + lg('deLeath', '#7a5434', '#2e1e12') +
  lg('deBoot', '#3a2a1e', '#120c08') + lg('deHood', '#3a3a46', '#121216') + lg('deBow', '#5a5262', '#141218', false) + lg('deHair', '#7a4e2a', '#3e240e') + lg('deGold', '#f0d48a', '#9a7428') +
  `<radialGradient id="deLens" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".45" stop-color="#e01a1a"/><stop offset="1" stop-color="#4a0404"/></radialGradient>`;
const B = bow(116, 89, 54, 10, 12, 'deBow', '#5a3a22', GOLD, 'de-limbs');
B.svg = B.svg.replace('stroke="#fff" stroke-width=".7" fill="none" opacity=".18"', `stroke="${GOLD}" stroke-width=".8" fill="none" opacity=".7"`);
const N = [72, 87];                                                     // Nockpunkt / Zughand
const cape = `<g class="de-cape"><path d="M47 82 Q28 104 21 141 L26 138 L30 145 L36 139 L42 146 L48 140 L55 143 L63 138 Q73 112 72 84Z" fill="url(#deCape)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M42 96 Q32 114 27 134" stroke="#5a5a6a" stroke-width=".9" fill="none" opacity=".35"/><path d="M50 100 Q46 120 44 140" stroke="#000" stroke-width="1" fill="none" opacity=".5"/></g>`;
const legs = `<g class="de-legs">
  ${limb('M52 124 L42 146', 'url(#dePant)', 10)}${limb('M41 148 L25 151', 'url(#dePant)', 9)}
  <path d="M27 144 L15 146 Q11 150 13 156.6 L28 156.6 Q30 150 27 144Z" fill="url(#deBoot)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M26.6 143.6 L28.6 156" stroke="${GOLD}" stroke-width="1.4"/>
  <ellipse cx="42" cy="147.6" rx="5.6" ry="4.6" fill="url(#deLeath)" stroke="${OL}" stroke-width="1.2"/><path d="M39 146 Q41.6 144.4 44.4 145.4" stroke="#fff" stroke-width=".6" fill="none" opacity=".2"/>
  ${limb('M60 124 Q71 119 80 123', 'url(#dePant)', 11)}${limb('M81 125 L84 146', 'url(#dePant)', 10)}
  <path d="M77 141 H89 L91 151 Q97 152 98 157 H76 Q75 148 77 141Z" fill="url(#deBoot)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M76.6 141 H89.4 V144.6 H76.6Z" fill="url(#deGold)" stroke="${OL}" stroke-width=".9"/>
  <ellipse cx="80.4" cy="123.6" rx="5.4" ry="5" fill="url(#deLeath)" stroke="${OL}" stroke-width="1.2"/></g>`;
const torso = `<g class="de-torso">
  <path d="M46 114 L78 114 L83 133 L75 130 L71 136 Q62 138 54 136 L50 130 L41 133Z" fill="url(#deCape)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M43 131 L50 128.6 L54 134 Q62 136 70 134 L74 128.6 L81 131" stroke="${GOLD}" stroke-width=".9" fill="none" opacity=".75"/>
  <path d="M48 84 Q62 79 75 84 L77 117 L47 117Z" fill="url(#deTun)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M57 86 L62 92 L67 86" stroke="${GOLD}" stroke-width="1" fill="none"/><path d="M51 88 Q50 100 50.6 112" stroke="#6a6a7a" stroke-width=".8" fill="none" opacity=".35"/>
  <path d="M49.6 86 L76.4 110" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M49.6 86 L76.4 110" stroke="url(#deLeath)" stroke-width="3"/>${buckle(60.6, 96, GOLD)}
  <path d="M46.4 112.6 H78 V118.6 H46.4Z" fill="#24160e" stroke="${OL}" stroke-width="1.2"/><rect x="58.6" y="111.6" width="7.6" height="8" rx="1.2" fill="url(#deGold)" stroke="${OL}" stroke-width="1"/>
  <path d="M68.4 113 H75 V122 Q71.7 124 68.4 122Z" fill="url(#deLeath)" stroke="${OL}" stroke-width="1.1"/></g>`;
const bowG = `<g class="de-bow">${B.svg}
  <path class="de-string" d="M${B.top[0]} ${B.top[1]} L${N[0]} ${N[1]} L${B.bot[0]} ${B.bot[1]}" stroke="#efe6cf" stroke-width="1.1" fill="none"/>
</g>`, arrG = arrow(N[0] - 2, N[1], 138, 86, '#c0392b', 'de-arrow');
const armR = `<g class="de-armR">${limb('M74 87 Q92 87 109 90', 'url(#deTun)', 8.4)}
  <path d="M95.6 85.4 L105 86.4 L104.6 93.6 L95.2 92.8Z" fill="url(#deLeath)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="98" cy="87.6" r=".7" fill="${GOLD}"/><circle cx="102.4" cy="88" r=".7" fill="${GOLD}"/>
  ${hand(113, 90, '#2c2a30', 4.8)}</g>`;
const draw = `<g class="de-draw">${limb('M50 90 Q37 86 45 81 Q57 80 68 86', 'url(#deTun)', 8.4)}</g>`, drawH = `<g class="de-drawH">${hand(N[0], N[1], '#2c2a30', 4.6)}</g>`;
const head = `<g class="de-head">
  <path d="M44 90 Q35 74 39 58 Q43 41 58 38 L66 36.6 Q68 40 70 40.4 Q83 44 85 58 Q88 74 80 90 Q62 96 44 90Z" fill="url(#deHood)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M43 76 Q40 62 46 51" stroke="#6a6a7a" stroke-width=".9" fill="none" opacity=".35"/>
  <path d="M47.4 84 Q44 64 56 55 Q62 52 68 55 Q80 64 76.6 84 Q62 90 47.4 84Z" fill="#08080b"/>
  ${faceBase(70, 'deSk')}
  <path d="M49.4 67 Q49 55 62 54 Q75 55 74.6 67 Q72 61.4 66.6 60 Q63.6 64 57 60.6 Q52.6 62.6 49.4 67Z" fill="url(#deHair)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M55 57.6 Q60 56.2 64 56.8" stroke="#c88a4e" stroke-width=".8" fill="none" opacity=".45"/>
  <path d="M47.6 84 Q43.6 64 56 54.4 M76.4 84 Q80.4 64 68 54.4" stroke="${GOLD}" stroke-width=".9" fill="none" opacity=".7"/>
  ${eye(56, 70.4, '#4a2a14', {closed:1})}<path d="M52.4 66.2 Q55.6 66.8 59 65.8" stroke="#3e240e" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M58 79.6 Q61 80.4 64 79.4" stroke="#7a3a2a" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
/* Zielfernrohr-Monokel: Messingring, rotes Glas mit Fadenkreuz, Rohr bis zur Kapuze */
const scope = `<g class="de-scope">
  <path d="M73 69 L83 65.6" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="M73 69 L83 65.6" stroke="url(#deGold)" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="68" cy="70.6" r="6.6" fill="url(#deGold)" stroke="${OL}" stroke-width="1.4"/>
  <g class="de-ring"><path d="M68 64.4 V65.8 M74.2 70.6 H72.8 M68 76.8 V75.4 M61.8 70.6 H63.2" stroke="${OL}" stroke-width="1"/></g>
  <g class="de-lens"><circle cx="68" cy="70.6" r="4.3" fill="url(#deLens)" stroke="${OL}" stroke-width="1"/>
    <path d="M68 67.4 V73.8 M64.8 70.6 H71.2" stroke="#ffd0c8" stroke-width=".5" opacity=".7"/><circle cx="66.6" cy="69.2" r=".9" fill="#fff" opacity=".5"/></g></g>`;
const body = `${shadow(44)}<g class="de-fig">${cape}${quiver(30, 97, -24, '#c0392b', '#6a1010', '#c9a24a', 'deLeath')}${legs}${torso}${draw}${bowG}${armR}${arrG}${head}${scope}${drawH}</g>`;
SPEC_ART.deadeye = sv(body, defs); try { SPEC_ART_BASE.deadeye = SPEC_ART.deadeye; } catch(e){}
try { ART_ANIM.deadeye = ''; SVG.ranger = SPEC_ART.deadeye; } catch(e){}
A4AR.de = {B, N};
})();

/* ================================================================ Stormweaver: breiter Stand, wehender Sturmmantel ================================================================ */
(() => {
const {sv, lg, shadow} = A3, {OL, ln, limb, hand, eye, faceBase, quiver, bow, boot, buckle} = A4AR, Y = '#ffe14a', TR = '#9fd0ff';
const defs = lg('swSk', '#f4cfab', '#d9a17a') + lg('swCape', '#2e4688', '#0e1634') + lg('swTun', '#3e64b8', '#1c2e66') + lg('swPant', '#24305e', '#10162e') + lg('swLeath', '#6a4a30', '#2a1a10') +
  lg('swBoot', '#2a3048', '#0c0e18') + lg('swHair', '#eef4ff', '#9ab4e8') + lg('swSteel', '#c8d8f0', '#56688c') + lg('swBow', '#5a86d8', '#1a2c66', false) + lg('swGold', '#fff0a0', '#c89a10');
const B = bow(108, 100, 60, 10, 10, 'swBow', '#2a2030', Y, 'sw-limbs');
const bolt = (x, y, s, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 L5 -8 L2 -8 L6 -16 L-1 -6 L2 -6Z" fill="${Y}" stroke="#5a4200" stroke-width="1"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const hemL = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
const cape = `<g class="sw-cape"><path d="M47 71 Q24 86 10 114 Q0 134 -6 154 L1 149 L5 156 L12 148 L18 154 L23 145 L30 149 Q36 128 50 110 L60 73Z" fill="url(#swCape)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M43 80 Q24 100 7 138" stroke="${TR}" stroke-width=".9" fill="none" opacity=".3"/><path d="M52 86 Q36 110 26 142" stroke="#000" stroke-width="1" fill="none" opacity=".4"/>
  ${bolt(13, 136, .7, .9)}${bolt(29, 112, .55, .9)}</g>`;
const legs = `<g class="sw-legs">${limb('M55 118 L44 141', 'url(#swPant)', 9.4)}${limb('M69 118 L81 141', 'url(#swPant)', 9.4)}${boot(38, 'swBoot', 'url(#swSteel)')}${boot(76, 'swBoot', 'url(#swSteel)')}</g>`;
const torso = `<g class="sw-torso">
  <path d="M46 104 L78 104 L86 124 L79 121 L74 127 L68 122 L62 128 L56 122 L50 127 L45 121 L38 124Z" fill="url(#swTun)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M41 121.6 L45.4 119 L50 124.6 L56 119.4 L62 125.4 L68 119.4 L74 124.6 L78.6 119 L83 121.6" stroke="${Y}" stroke-width=".9" fill="none" opacity=".8"/>
  <path d="M47 70 Q62 65 77 70 L78 106 L46 106Z" fill="url(#swTun)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M56.6 72 L62 78 L67.4 72" stroke="${TR}" stroke-width="1" fill="none"/><path d="M50 74 Q49 88 49.6 102" stroke="#8ab0ff" stroke-width=".8" fill="none" opacity=".3"/>
  <path d="M48 73 L77 94" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M48 73 L77 94" stroke="url(#swLeath)" stroke-width="3"/>${buckle(58, 80.4, '#c8d8f0')}
  <path d="M45 101.6 H79 V107 H45Z" fill="#141a34" stroke="${OL}" stroke-width="1.2"/>${bolt(60, 112, .62)}</g>`;
const armL = `<g class="sw-armL">${limb('M47.4 74 Q37 87 36.4 101', 'url(#swTun)', 8)}
  <path d="M32 94 L41 95.4 L40.4 101.6 L31.6 100.4Z" fill="url(#swSteel)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>${hand(36.4, 105, 'url(#swSk)', 4.6)}</g>`;
const bowG = `<g class="sw-bow">${B.svg}<path class="sw-string" d="M${B.top[0]} ${B.top[1]} L${B.top[0]} ${B.bot[1]}" stroke="#eef2ff" stroke-width="1.1"/>
  <g class="sw-zap"><path d="M${B.top[0] + 4} ${B.top[1] + 6} l-3 6 l5 1.6 l-4 7" stroke="${Y}" stroke-width="1.4" fill="none" stroke-linejoin="round"><animate attributeName="opacity" values="0;0;1;0;.8;0;0" keyTimes="0;.5;.53;.57;.6;.64;1" dur="2.6s" repeatCount="indefinite"/></path>
  <path d="M${B.bot[0] + 4} ${B.bot[1] - 22} l-4 6 l5 1.4 l-3 7" stroke="#fff4a0" stroke-width="1.3" fill="none" stroke-linejoin="round"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.2;.23;.28;1" dur="3.4s" repeatCount="indefinite"/></path></g></g>`;
const armR = `<g class="sw-armR">${limb('M77 74 Q95 84 104 97', 'url(#swTun)', 8)}
  <path d="M74 68.6 Q84 66 86.6 75 Q82 80.6 75.4 79Z" fill="url(#swSteel)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>${bolt(78.6, 78.4, .4)}
  <path d="M94.6 87 L102.4 92.6 L99 98.4 L91.6 93Z" fill="url(#swSteel)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>${hand(108, 100, 'url(#swSk)', 4.8)}</g>`;
/* Haar: lange hellblaue Strähnen wehen nach links (Wind) */
const T = A3.taper, strand = (p0, p1, p2, w, c = 'url(#swHair)') => `<path d="${T(p0, p1, p2, w, .6)}" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`;
const hairB = `<g class="sw-hairB">${strand([56, 48], [36, 44], [22, 56], 9)}${strand([52, 54], [36, 58], [26, 72], 9)}${strand([50, 62], [40, 72], [34, 88], 8)}${strand([52, 70], [46, 82], [42, 96], 6)}
  <path d="M46 50 Q34 49 27 55 M46 58 Q36 62 31 69 M47 66 Q41 74 38 82" stroke="#7a94c8" stroke-width=".8" fill="none" opacity=".55"/>
  ${strand([72, 50], [82, 64], [80, 86], 7)}</g>`;
const head = `<g class="sw-head">${faceBase(61, 'swSk')}
  <path d="M48.6 60 Q46 46 60 44 Q74 43 76.4 58 Q72 51.4 66 50.4 Q60 55 52.6 53 Q51 55.4 48.6 60Z" fill="url(#swHair)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M50 52 Q42 48 34 50 Q40 54 44 56" fill="url(#swHair)" stroke="${OL}" stroke-width="1" stroke-linejoin="round" class="sw-strand"/>
  <path d="M49 54.4 Q62 49.4 76 54" stroke="${OL}" stroke-width="2.8" fill="none"/><path d="M49 54.4 Q62 49.4 76 54" stroke="url(#swSteel)" stroke-width="1.5" fill="none"/>${bolt(60.6, 55.6, .36)}
  ${eye(56.6, 62, '#2a62c8')}${eye(68, 62, '#2a62c8')}
  <path d="M58.6 70 Q62 72 65.6 69.6" stroke="#9a4040" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
const body = `${shadow(48)}<g class="sw-fig">${cape}${quiver(33, 87, -22, Y, '#8a6a00', '#c8d8f0', 'swLeath')}${hairB}${legs}${torso}${armL}${bowG}${armR}${head}</g>`;
SPEC_ART.stormweaver = sv(body, defs); try { SPEC_ART_BASE.stormweaver = SPEC_ART.stormweaver; } catch(e){}
try { ART_ANIM.stormweaver = ''; } catch(e){}
A4AR.sw = {B};
})();

/* ================================================================ Rift Architect: schwebt halb in ihrem Portal ================================================================ */
(() => {
const {sv, lg, shadow} = A3, {OL, ln, limb, hand, eye, faceBase, quiver, bow, buckle} = A4AR, V = '#b47cff', TR = '#e0c8ff';
const defs = lg('rfSk', '#f4cfab', '#d9a17a') + lg('rfCape', '#3e2470', '#120828') + lg('rfRobe', '#5e369a', '#22103e') + lg('rfLeath', '#5a3a5a', '#22121e') + lg('rfHair', '#f4e8ff', '#b494e0') +
  lg('rfBow', '#c8a0ff', '#4a2490', false) + lg('rfGold', '#f0e0ff', '#8a6ac8') + lg('rfRim', '#d8b4ff', '#6a3ab8') +
  `<radialGradient id="rfVoid" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#030108"/><stop offset=".6" stop-color="#1e0a44"/><stop offset=".9" stop-color="#6a34c8"/><stop offset="1" stop-color="#b47cff"/></radialGradient>
  <radialGradient id="rfOrb" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#3a1a6a"/><stop offset=".7" stop-color="#05020e"/><stop offset="1" stop-color="#000"/></radialGradient>
  <clipPath id="rfClip"><rect x="-30" y="-40" width="200" height="168"/></clipPath>`;
const B = bow(108, 98, 54, 10, 10, 'rfBow', '#2a1440', TR, 'rf-limbs');
const portalB = `<g class="rf-portal"><ellipse cx="62" cy="128" rx="54" ry="20" fill="${V}" opacity=".12"/>
  <ellipse cx="62" cy="128" rx="44" ry="12.4" fill="url(#rfVoid)" stroke="${OL}" stroke-width="1.8"/>
  <ellipse class="rf-swirl" cx="62" cy="128" rx="33" ry="8.4" fill="none" stroke="${V}" stroke-width="1.1" stroke-dasharray="5 6" opacity=".8"/>
  <ellipse class="rf-swirl2" cx="62" cy="128" rx="20" ry="5" fill="none" stroke="${TR}" stroke-width=".8" stroke-dasharray="3 5" opacity=".6"/></g>`;
const portalF = `<g class="rf-rim"><path d="M18 128 Q22 141.4 62 142.4 Q102 141.4 106 128 Q102 137.6 62 138.4 Q22 137.6 18 128Z" fill="url(#rfRim)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M30 136 Q46 139.6 62 139.8" stroke="#fff" stroke-width=".7" fill="none" opacity=".25"/></g>`;
const cape = `<path d="M43 70 Q25 100 28 128 L96 128 Q100 100 81 70Z" fill="url(#rfCape)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M38 86 Q30 104 31 124" stroke="${TR}" stroke-width=".8" fill="none" opacity=".25"/>${[[34, 108], [90, 100], [88, 120]].map(([x, y]) => `<path d="M${x} ${y - 2.4} L${x + .7} ${y - .7} L${x + 2.4} ${y} L${x + .7} ${y + .7} L${x} ${y + 2.4} L${x - .7} ${y + .7} L${x - 2.4} ${y} L${x - .7} ${y - .7}Z" fill="${TR}" opacity=".5"/>`).join('')}`;
const robe = `<path d="M47 70 Q62 65 77 70 L82 130 L42 130Z" fill="url(#rfRobe)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M57 72 L62 78 L67 72" stroke="${TR}" stroke-width="1" fill="none"/><path d="M62 107 V130" stroke="${TR}" stroke-width="1" opacity=".55"/><path d="M58.4 107 L56 130 M65.6 107 L68 130" stroke="#000" stroke-width=".9" opacity=".4"/>
  <path d="M50 74 Q49 90 48.6 104" stroke="#a080e0" stroke-width=".8" fill="none" opacity=".3"/>
  <path d="M48 73 L77 94" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M48 73 L77 94" stroke="url(#rfLeath)" stroke-width="3"/>${buckle(58, 80.4, TR)}
  <path d="M44.6 101 H79.4 V107 H44.6Z" fill="#160a2c" stroke="${OL}" stroke-width="1.2"/><path d="M62 99 L66.4 104 L62 109 L57.6 104Z" fill="url(#rfGold)" stroke="${OL}" stroke-width="1"/>`;
const armL = `<g class="rf-armL">${limb('M47.4 74 Q37 88 37 102', 'url(#rfRobe)', 8)}<path d="M32.6 95 L41.6 96 L41 102 L32.4 101Z" fill="url(#rfGold)" stroke="${OL}" stroke-width="1"/>${hand(37, 105.4, 'url(#rfSk)', 4.6)}</g>`;
const bowG = `<g class="rf-bow">${B.svg}<path d="M${B.top[0]} ${B.top[1]} L${B.top[0]} ${B.bot[1]}" stroke="#f4ecff" stroke-width="1.1"/>
  <g class="rf-orb"><circle cx="116" cy="98" r="5.4" fill="url(#rfOrb)" stroke="${V}" stroke-width="1.6"/><circle cx="116" cy="98" r="3" fill="none" stroke="${TR}" stroke-width=".6" stroke-dasharray="1.6 2" opacity=".8"/></g></g>`;
const armR = `<g class="rf-armR">${limb('M77 74 Q95 84 104 96', 'url(#rfRobe)', 8)}<path d="M94.6 86.6 L102.4 92.4 L99 98 L91.6 92.6Z" fill="url(#rfGold)" stroke="${OL}" stroke-width="1"/>${hand(108, 98, 'url(#rfSk)', 4.8)}</g>`;
const hairB = `<path d="M48 54 Q38 70 40 98 Q44 92 48 96 Q46 80 52 70Z M76 54 Q86 70 84 98 Q80 92 76 96 Q78 80 72 70Z" fill="url(#rfHair)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M44 66 Q41 80 42 92 M80 66 Q83 80 82 92" stroke="#9a7ac8" stroke-width=".8" fill="none" opacity=".6"/>`;
const head = `<g class="rf-head">${faceBase(61, 'rfSk')}
  <path d="M48.4 62 Q45 45 62 43.4 Q79 45 75.6 62 Q73 52 66 50 Q63 54 57 51.6 Q50.6 54 48.4 62Z" fill="url(#rfHair)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M54 47 Q60 45 66 45.6" stroke="#fff" stroke-width=".8" fill="none" opacity=".35"/>
  <path class="rf-gem" d="M62 44.6 L64.6 48.4 L62 52.4 L59.4 48.4Z" fill="${V}" stroke="${OL}" stroke-width="1"/>
  ${eye(56.6, 62, '#7a3ad0')}${eye(68, 62, '#7a3ad0')}
  <path d="M58.8 70.2 Q62 71.8 65.4 70" stroke="#9a4060" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
const motes = `<g class="rf-motes" fill="${TR}">${[[28, 122, 0], [96, 120, .8], [62, 116, 1.6], [44, 124, 2.2]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.3"><animate attributeName="cy" values="${y};${y - 20}" dur="2.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="2.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
const body = `<ellipse class="a3-sh" cx="62" cy="158" rx="36" ry="5" fill="#2a0a5a" opacity=".45"/>
<g class="rf-fig"><g class="rf-float">${portalB}
  <g clip-path="url(#rfClip)"><g class="rf-sink">${cape}${quiver(30, 92, -18, V, '#4a1a8a', TR, 'rfLeath')}${hairB}${robe}${armL}<g class="rf-armRb">${armR}</g>${head}</g></g>
  ${bowG}${portalF}${motes}</g></g>`;
SPEC_ART.rift = sv(body, defs); try { SPEC_ART_BASE.rift = SPEC_ART.rift; } catch(e){}
try { ART_ANIM.rift = ''; } catch(e){}
A4AR.rf = {B};
})();

/* ================================================================ Ruhe-Momente ================================================================ */
/* Deadeye: Zielfernrohr stellt scharf (Ring dreht, Glas zoomt), zieht die Sehne noch etwas weiter, hält den Atem – atmet aus und lässt locker */
IDLE.deadeye = function(h){
  const str = a3Q(h, '.de-string'), arr = a3Q(h, '.de-arrow'), dr = a3Q(h, '.de-drawH'), da = a3Q(h, '.de-draw'), ring = a3Q(h, '.de-ring'), lens = a3Q(h, '.de-lens'), fig = a3Q(h, '.de-fig'), hd = a3Q(h, '.de-head'), sc = a3Q(h, '.de-scope'); if(!str) return null;
  const D = 3000, {B, N} = A4AR.de, P = x => `path("M${B.top[0]} ${B.top[1]} L${N[0] + x} ${N[1]} L${B.bot[0]} ${B.bot[1]}")`;
  const K = [[0, 0], [.08, 0], [.34, -7], [.7, -7], [.82, 0], [1, 0]];
  str.animate(K.map(([o, x]) => ({d:P(x), offset:o})), {duration:D, easing:'ease-in-out'});
  [arr, dr].forEach(e => e && e.animate(K.map(([o, x]) => ({transform:`translateX(${x}px)`, offset:o})), {duration:D, easing:'ease-in-out'}));
  if(da) da.animate(K.map(([o, x]) => ({transform:`translateX(${x * .6}px)`, offset:o})), {duration:D, easing:'ease-in-out'});
  a3An(ring, 68, 70.6, [{transform:'none'}, {transform:'none', offset:.1}, {transform:'rotate(90deg)', offset:.3}, {transform:'rotate(90deg)', offset:.75}, {transform:'rotate(0deg)', offset:.9}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  a3An(lens, 68, 70.6, [{transform:'none', filter:'none'}, {transform:'none', offset:.14}, {transform:'scale(1.2)', filter:'brightness(1.35)', offset:.34}, {transform:'scale(1.12)', filter:'brightness(1.2)', offset:.4}, {transform:'scale(1.12)', filter:'brightness(1.2)', offset:.72}, {transform:'none', filter:'none', offset:.88}, {transform:'none', filter:'none'}], {duration:D});
  const breath = [{transform:'none'}, {transform:'translateY(-1px)', offset:.3}, {transform:'translateY(-1px)', offset:.7}, {transform:'translateY(1.2px)', offset:.82}, {transform:'none'}];
  [hd, sc].forEach(e => a3An(e, 62, 90, breath, {duration:D, easing:'ease-in-out'}));
  a3An(fig, 62, 157, [{transform:'none'}, {transform:'scaleY(1.008)', offset:.3}, {transform:'scaleY(1.008)', offset:.7}, {transform:'scaleY(.994)', offset:.82}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  const p = a3Pos(h, 68, 70.6); AX.icon(h, '<i style="display:block;width:10px;height:10px;border-radius:50%;background:radial-gradient(#ffd8d0,#ff3a3a 55%,transparent 72%)"></i>', [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.2)', opacity:.85, offset:.45}, {transform:'scale(.5)', opacity:0}], 520, {dx:p.dx, dy:p.dy, delay:D * .32, z:30});
  return 'click'; };
/* Stormweaver: hebt den Bogen leicht, zupft die Sehne – sie schwingt nach, ein Funke läuft die Sehne hinab, das Haar knistert kurz hoch */
IDLE.stormweaver = function(h){
  const str = a3Q(h, '.sw-string'), bw = a3Q(h, '.sw-bow'), ar = a3Q(h, '.sw-armR'), hb = a3Q(h, '.sw-hairB'), hd = a3Q(h, '.sw-head'), al = a3Q(h, '.sw-armL'); if(!str) return null;
  const D = 2800, {B} = A4AR.sw, x0 = B.top[0], y0 = B.top[1], y1 = B.bot[1], ym = (y0 + y1) / 2, S = dx => `path("M${x0} ${y0} Q${x0 + dx} ${ym} ${x0} ${y1}")`;
  const lift = [{transform:'none'}, {transform:'rotate(-5deg)', offset:.18}, {transform:'rotate(-5deg)', offset:.75}, {transform:'none'}];
  [bw, ar].forEach(e => a3An(e, 77, 74, lift, {duration:D, easing:'ease-in-out'}));
  a3An(al, 47, 74, [{transform:'none'}, {transform:'rotate(-24deg)', offset:.2}, {transform:'rotate(-58deg)', offset:.3}, {transform:'rotate(-30deg)', offset:.4}, {transform:'none', offset:.62}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  const v = [0, 0, -7, 5, -4, 3, -2, 1, 0, 0], o = [0, .3, .33, .37, .41, .45, .5, .55, .6, 1];
  str.animate(v.map((dx, i) => ({d:S(dx), offset:o[i]})), {duration:D});
  a3Later(h, D * .33, () => {
    const z = a3Add(h, `<path d="M${x0} ${y0} V${y1}" stroke="#fff6b0" stroke-width="2.2" stroke-linecap="round" pathLength="100" stroke-dasharray="10 100" style="filter:drop-shadow(0 0 2px ${'#ffe14a'})"/>`, 'sw-izap', '.sw-bow');
    if(z){ z.firstChild.animate([{strokeDashoffset:10, opacity:1}, {strokeDashoffset:-100, opacity:1, offset:.85}, {strokeDashoffset:-100, opacity:0}], {duration:520, fill:'forwards'}); a3Kill(z, 540); }
    [[x0, y0], [x0, y1]].forEach(([x, y], i) => { const p = a3Pos(h, x, y); AX.sparks(h, ['#ffe14a', '#fff'], 4, {dx:p.dx, dy:p.dy, dist:12, sz:2.6, shape:'glint', delay:i * 420, dur:360}); });
  });
  a3An(hb, 50, 60, [{transform:'none'}, {transform:'none', offset:.34}, {transform:'rotate(5deg) scale(1.04)', offset:.42}, {transform:'rotate(-2deg)', offset:.56}, {transform:'none', offset:.72}, {transform:'none'}], {duration:D});
  a3An(hd, 62, 74, [{transform:'none'}, {transform:'rotate(-3deg)', offset:.3}, {transform:'rotate(-3deg)', offset:.6}, {transform:'none', offset:.8}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  return 'zaparrow'; };
/* Rift Architect: kleines Portal öffnet sich neben der freien Hand, ein violetter Pfeil gleitet heraus, sie fängt ihn, dreht ihn einmal und schickt ihn zurück */
IDLE.rift = function(h){
  const al = a3Q(h, '.rf-armL'), sw = a3Q(h, '.rf-swirl'), orb = a3Q(h, '.rf-orb'); if(!al) return null;
  const D = 3400, PX = 16, PY = 118;
  const g = a3Add(h, `<g class="rf-mini"><ellipse cx="${PX}" cy="${PY}" rx="13" ry="5" fill="#b47cff" opacity=".25"/><ellipse cx="${PX}" cy="${PY}" rx="9.5" ry="3.4" fill="url(#rfVoid)" stroke="#e0c8ff" stroke-width="1.4"/></g>
    <clipPath id="rfMiniC"><rect x="-20" y="-40" width="140" height="${PY + 40}"/></clipPath>
    <g clip-path="url(#rfMiniC)"><g class="rf-marrow"><path d="M${PX} ${PY + 12} V${PY - 14}" stroke="#0b0a10" stroke-width="3"/><path d="M${PX} ${PY + 12} V${PY - 14}" stroke="#f6eeff" stroke-width="1.6"/>
      <path d="M${PX - 3} ${PY - 12} L${PX} ${PY - 20} L${PX + 3} ${PY - 12}Z" fill="#f0e0ff" stroke="#0b0a10" stroke-width="1" style="filter:drop-shadow(0 0 2px #b47cff)"/>
      <path d="M${PX - 3.4} ${PY + 12} L${PX} ${PY + 6} L${PX + 3.4} ${PY + 12} L${PX} ${PY + 9}Z" fill="#7a3ad0" stroke="#0b0a10" stroke-width=".8"/></g></g>`, 'rf-idle');
  if(!g) return null;
  const mp = g.querySelector('.rf-mini'), ma = g.querySelector('.rf-marrow');
  a3An(mp, PX, PY, [{transform:'scale(0)'}, {transform:'scale(1.15)', offset:.1}, {transform:'scale(1)', offset:.14}, {transform:'scale(1)', offset:.8}, {transform:'scale(1.1)', offset:.86}, {transform:'scale(0)', offset:.94}, {transform:'scale(0)'}], {duration:D, fill:'forwards'});
  a3An(ma, PX, PY, [{transform:'translateY(26px)', opacity:1}, {transform:'translateY(26px)', offset:.12}, {transform:'translateY(0)', offset:.3, easing:'ease-out'},
    {transform:'translate(20px,-8px) rotate(0deg)', offset:.4}, {transform:'translate(20px,-8px) rotate(360deg)', offset:.6, easing:'ease-in-out'}, {transform:'translate(0,0) rotate(360deg)', offset:.7},
    {transform:'translateY(26px) rotate(360deg)', offset:.86, easing:'ease-in'}, {transform:'translateY(26px) rotate(360deg)'}], {duration:D, fill:'forwards'});
  a3An(al, 47, 74, [{transform:'none'}, {transform:'none', offset:.2}, {transform:'rotate(8deg)', offset:.32}, {transform:'rotate(8deg)', offset:.66}, {transform:'none', offset:.8}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  if(orb) a3An(orb, 116, 98, [{transform:'none'}, {transform:'scale(1.3)', offset:.12}, {transform:'none', offset:.3}, {transform:'none', offset:.84}, {transform:'scale(1.3)', offset:.9}, {transform:'none'}], {duration:D});
  [.1, .86].forEach(t => a3Later(h, D * t, () => { const p = a3Pos(h, PX, PY); AX.sparks(h, ['#b47cff', '#e0c8ff'], 5, {dx:p.dx, dy:p.dy, dist:14, sz:2.6, shape:'glint', dur:420}); }));
  a3Kill(g, D + 40);
  return 'warp'; };

/* ================================================================ Tode ================================================================ */
Object.assign(DEATH_STYLE, {deadeye:'a4de', stormweaver:'a4sw', rift:'a4rf'});
{ const {rnd} = A4AR;
  /* Feder (Deadeye schwarz mit rotem Kiel, Stormweaver hellblau) */
  const feather = (c, k, s = 1) => `<g transform="scale(${s})"><path d="M0 -7 Q4 -3 2.6 4 L0 7 L-2.6 4 Q-4 -3 0 -7Z" fill="${c}" stroke="#0b0a10" stroke-width=".7" stroke-linejoin="round"/><path d="M0 -6 V8" stroke="${k}" stroke-width=".8"/><path d="M0 -2 L2.4 -4 M0 1 L2.6 -1 M0 -1 L-2.4 -3 M0 2 L-2.6 0" stroke="#000" stroke-width=".4" opacity=".4"/></g>`;
  const flock = (n, cols, box, dir, tBeg, tSpan, seed) => { let o = '';
    for(let i = 0; i < n; i++){ const fy = box[3] - rnd(i, seed) * (box[3] - box[1]), [x, y] = a3P(box[0] + rnd(i, seed + 1) * (box[2] - box[0]), fy), lvl = (box[3] - fy) / (box[3] - box[1]),
        b = tBeg + lvl * tSpan + rnd(i, seed + 2) * .2, d = 1.4 + rnd(i, seed + 3) * .8, dx = dir * (24 + rnd(i, seed + 4) * 40), dy = -26 - rnd(i, seed + 5) * 40, r0 = (rnd(i, seed + 6) - .5) * 120, r1 = r0 + (rnd(i, seed + 7) - .5) * 240,
        [c, k] = cols[i % cols.length], s = .7 + rnd(i, seed + 8) * .5;
      o += `<g opacity="0">${a3Smil('opacity', '0;1;.9;0', d, b, ' keyTimes="0;.12;.6;1"')}${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${(x + dx * .45).toFixed(1)} ${(y + dy * .35 - 4).toFixed(1)};${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`, d, b, ' keyTimes="0;.4;1" calcMode="spline" keySplines=".2 .6 .4 1;.3 .2 .6 1"')}
        <g>${a3SmilT('rotate', `${r0.toFixed(0)};${((r0 + r1) / 2 + 30).toFixed(0)};${r1.toFixed(0)}`, d, b)}${feather(c, k, s)}</g></g>`; }
    return o; };
  /* Deadeye: Körper zerfällt von unten nach oben in schwarze Rabenfedern, Bogen und Pfeil fallen und bleiben liegen, das Monokel fällt zuletzt, das Glas glimmt nach */
  const deF = flock(26, [['#1a1a20', '#c0392b'], ['#2a2a34', '#7a1a1a'], ['#101014', '#c9a24a']], [32, 40, 92, 156], -1, .35, .9, 3);
  DEATH_PROPS.a4de = {b:`<ellipse cx="78" cy="166" rx="58" ry="6" fill="#000" opacity=".3"/>`, f:deF};
  /* Stormweaver: zwei Blitzzuckungen, dann reißt der Sturm Mantel und Körper als hellblaue Federn und Stofffetzen nach links fort; der Bogen fällt, ein letzter Funke */
  const scrap = c => `<path d="M-4 -3 L4 -4 L3 3 L-3 4Z" fill="${c}" stroke="#0b0a10" stroke-width=".7" stroke-linejoin="round"/>`;
  let swS = '';
  for(let i = 0; i < 10; i++){ const [x, y] = a3P(44 + rnd(i, 31) * 34, 64 + rnd(i, 32) * 80), b = .55 + rnd(i, 33) * .5, d = 1 + rnd(i, 34) * .5, dx = -50 - rnd(i, 35) * 40, dy = -20 - rnd(i, 36) * 30;
    swS += `<g opacity="0">${a3Smil('opacity', '0;1;0', d, b, ' keyTimes="0;.15;1"')}${a3SmilT('translate', `${x.toFixed(0)} ${y.toFixed(0)};${(x + dx).toFixed(0)} ${(y + dy).toFixed(0)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}<g>${a3SmilT('rotate', `0;${(rnd(i, 37) * 500 - 250).toFixed(0)}`, d, b)}${scrap(i % 2 ? '#2e4688' : '#3e64b8')}</g></g>`; }
  const sparks = [[62, 60, .05], [80, 90, .12], [46, 110, .3], [70, 130, .36], [104, 70, .18]].map(([x, y, b]) => { const [px, py] = a3P(x, y);
    return `<path d="M${px} ${py - 6} l-3 5 l4 1 l-3 6" stroke="#ffe14a" stroke-width="1.4" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffe14a)">${a3Smil('opacity', '0;1;0;.8;0', .3, b)}</path>`; }).join('');
  const swF = flock(16, [['#dce8ff', '#5a86d8'], ['#9ab4e8', '#2e4688'], ['#eef4ff', '#ffe14a']], [40, 46, 86, 150], -1, .55, .5, 11);
  const [fzx, fzy] = a3P(70, 156);
  const fizz = `<path d="M${fzx - 30} ${fzy - 2} l6 -3 l5 3 l6 -3 l5 3 l6 -3" stroke="#fff4a0" stroke-width="1.3" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffe14a)">${a3Smil('opacity', '0;1;0;.7;0', .5, 1.75)}</path>`;
  DEATH_PROPS.a4sw = {b:`<ellipse cx="78" cy="166" rx="56" ry="6" fill="#000" opacity=".3"/>`, f:sparks + swS + swF + fizz};
  /* Rift Architect: Portal flammt auf, sie sinkt hinein, violette Splitter wirbeln in den Strudel; der Bogen fällt, das Portal schließt sich darunter */
  let shards = '';
  const [cx, cy] = a3P(62, 128);
  for(let i = 0; i < 18; i++){ const [x, y] = a3P(40 + rnd(i, 41) * 44, 50 + rnd(i, 42) * 76), b = .3 + rnd(i, 43) * .9, d = .8 + rnd(i, 44) * .4, s = .6 + rnd(i, 45) * .7, sw = (rnd(i, 46) - .5) * 40;
    shards += `<g opacity="0">${a3Smil('opacity', '0;1;1;0', d, b, ' keyTimes="0;.15;.75;1"')}${a3SmilT('translate', `${x.toFixed(0)} ${y.toFixed(0)};${(x + sw).toFixed(0)} ${(y + (cy - y) * .4).toFixed(0)};${cx} ${cy}`, d, b, ' keyTimes="0;.5;1" calcMode="spline" keySplines=".3 0 .6 1;.5 0 1 1"')}
      <g>${a3SmilT('rotate', `0;${(sw * 9).toFixed(0)}`, d, b)}<path d="M0 ${-3.4 * s} L${1.8 * s} 0 L0 ${3.4 * s} L${-1.8 * s} 0Z" fill="${i % 3 ? '#b47cff' : '#e0c8ff'}" stroke="#0b0a10" stroke-width=".6"/></g></g>`; }
  const flash = `<ellipse cx="${cx}" cy="${cy}" rx="30" ry="8" fill="#e0c8ff" opacity="0" style="filter:blur(2px)">${a3Smil('opacity', '0;.7;0', .5, .05)}</ellipse>
    <ellipse cx="${cx}" cy="${cy}" rx="10" ry="3" fill="none" stroke="#e0c8ff" stroke-width="2" opacity="0">${a3Smil('opacity', '0;.9;0', .5, 2.05)}${a3Smil('rx', '6;40', .5, 2.05)}${a3Smil('ry', '2;10', .5, 2.05)}</ellipse>`;
  DEATH_PROPS.a4rf = {b:`<ellipse cx="78" cy="166" rx="52" ry="6" fill="#000" opacity=".28"/>`, f:shards + flash};
}
