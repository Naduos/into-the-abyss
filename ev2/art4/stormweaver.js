/* === Stormweaver (intern stormweaver) – ENTWURF 03.12., noch NICHT eingehängt ===
       Sturm-Bogenschützin nach Nutzervorlage: aschblondes Haar mit Flechtkranz und Seitenzopf, lose Strähnen wehen im Sturm nach links,
       leuchtend blau-weiße Augen, dunkelblaue Lederrüstung mit Gold-/Bronzebeschlägen (Schulterplatten, Brustplatte mit Blitz-Sigel,
       Panzerschurz), zerfetzter Sturmumhang, Köcher mit Blitzpfeilen, geschwungener Recurve-Bogen, um den kleine Blitze knistern.
       Ruhe-Moment (2 Fassungen): A zieht einen Blitzpfeil aus dem Köcher, Blitz springt auf die Sehne, Haar weht hoch, Pfeil zurück;
       B Sturmruf: Blitz schlägt in die Bogenspitze, Bogen lädt sich auf, Umhang und Haar peitschen.
       Tod: entlädt sich in Blitzen, der Körper verweht als Funken und Fetzen nach links, der Umhang reißt los; nur der Bogen fällt und bleibt knisternd liegen. === */
const SW4 = (() => {
  const OL = '#0a0c14', K = 1.08, GRIP = [99, 98];
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Recurve-Bogen, Griff = (0,0); Bauch zum Gegner (rechts), Sehne links bei x = -10.5 */
  const zig = (d, dur, beg) => `<path d="${d}" stroke="#eaf8ff" stroke-width="1.1" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 1.5px #6ac0ff)"><animate attributeName="opacity" values="0;0;.95;0;.7;0;0" keyTimes="0;.5;.53;.58;.61;.66;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></path>`;
  const bow = (id, zaps = true) => {
    const lim = s => { const p0 = [0, -8 * s], p1 = [11, -27 * s], p2 = [5, -47 * s], p3 = [-10, -55 * s];
      return `<path d="${A3.taper(p0, p1, p2, 6, 2.4, p3)}" fill="url(#${id}Bow)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M1.6 ${-12 * s} C8.6 ${-27 * s} 4.4 ${-42 * s} -5 ${-51 * s}" stroke="url(#${id}Gold)" stroke-width=".9" fill="none" stroke-dasharray="5 2.4"/>
        <path d="M-10 ${-55 * s} Q-14 ${-56 * s} -13 ${-60 * s}" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M-10 ${-55 * s} Q-14 ${-56 * s} -13 ${-60 * s}" stroke="url(#${id}Gold)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M5.6 ${-20 * s} L9.6 ${-26 * s} L6.2 ${-32 * s} L3 ${-27 * s}Z" fill="url(#${id}Gold)" stroke="${OL}" stroke-width=".9"/>`; };
    return `<path class="sw4-str" d="M-10.5 -55 L-10.5 55" stroke="#dfe8f6" stroke-width="1" fill="none"/>
      ${lim(1)}${lim(-1)}
      <rect x="-3.4" y="-10" width="6.8" height="20" rx="2.4" fill="url(#${id}Leath)" stroke="${OL}" stroke-width="1.4"/>
      <path d="M-3.2 -4 H3.2 M-3.2 0 H3.2 M-3.2 4 H3.2" stroke="#1e140c" stroke-width=".8"/>
      <path d="M-3.8 -10 H3.8 M-3.8 10 H3.8" stroke="url(#${id}Gold)" stroke-width="2"/>
      <circle cx="3" cy="-14" r="1.7" fill="#bfe6ff" stroke="${OL}" stroke-width=".7"/>
      ${zaps ? `<g class="sw4-zaps">${zig('M9 -18 l4 -3 l-2.4 -2 l5 -5', 2.3, 0)}${zig('M8 22 l5 2 l-1.4 3 l5 4', 3.1, -1.2)}${zig('M-2 -46 l-3 -4 l2.6 -1 l-2 -6', 2.7, -.6)}${zig('M1 44 l-4 3 l2.4 1.6 l-3 5', 3.6, -2.2)}</g>` : ''}`; };
  const bowDefs = id => A3.lg(id + 'Bow', '#3c3a5a', '#141426', false) + A3.lg(id + 'Gold', '#f2d488', '#8a5e1c') + A3.lg(id + 'Leath', '#6a4a34', '#2a1a10');
  return {OL, K, GRIP, P, limb, bow, bowDefs};
})();
(() => {
const {sv, lg, shadow, taper} = A3, {OL, P, limb, bow, bowDefs} = SW4, [GX, GY] = SW4.GRIP;
const GOLD = 'url(#sw4Gold)', ARM = 'url(#sw4Arm)';
const defs = lg('sw4Arm', '#3c4c72', '#161d34') + lg('sw4ArmD', '#2a3454', '#0e1222') + lg('sw4Gold', '#f0cf7a', '#8a5e1c') + lg('sw4Leath', '#5e4232', '#2a1a10') +
  lg('sw4Sk', '#f0c6a0', '#cc9068') + lg('sw4Hair', '#e6c88a', '#9a7442') + lg('sw4HairD', '#b8955a', '#5e4220') + lg('sw4Cape', '#3a4664', '#10141f') +
  lg('sw4Pant', '#2c2e3e', '#14141c') + lg('sw4Boot', '#3a3a50', '#14121e') + bowDefs('sw4') +
  `<radialGradient id="sw4Eye" cx=".6" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#bfeaff"/><stop offset="1" stop-color="#4aa8ff"/></radialGradient>
  <linearGradient id="sw4Fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6ab8ff"/><stop offset="1" stop-color="#eef8ff"/></linearGradient>`;
/* zerfetzter Saum zwischen x0 und x1 */
const hem = (x0, x1, y, n, a = 6) => { let s = ''; for(let i = 1; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, xm = x0 + (x1 - x0) * (i - .5) / n; s += ` L${xm.toFixed(1)} ${(y - a + (i % 2) * 2).toFixed(1)} L${x.toFixed(1)} ${(y + (i % 3 ? 2 : a)).toFixed(1)}`; } return s; };
/* Sturmumhang hinten, weht nach links */
const cape = `<g class="sw4-cape"><path d="M47 75 Q36 92 27 110 Q18 128 9 144${hem(9, 84, 147, 8, 7)} Q85 116 78 75Z" fill="url(#sw4Cape)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M40 96 Q30 116 22 136 M52 104 Q46 124 40 142" stroke="#0a0e18" stroke-width="1.3" fill="none"/>
  <path d="M30 120 l4 6 l-3 2Z M48 128 l3 5 l-3 1Z" fill="#0a0e18"/>
  <path d="M42 90 Q34 106 27 122" stroke="#8aa4d8" stroke-width=".9" fill="none" opacity=".25"/></g>`;
/* Köcher schräg auf dem Rücken (über der linken Schulter), Blitzpfeile mit leuchtender Befiederung */
const arrowTop = (x, r) => `<g transform="translate(${x} -22) rotate(${r})"><path d="M0 4 V-12" stroke="${OL}" stroke-width="2.6"/><path d="M0 4 V-12" stroke="#c8b48a" stroke-width="1.2"/>
  <path d="M0 -6 L-3 -10 L-3 -16 L0 -12Z M0 -6 L3 -10 L3 -16 L0 -12Z" fill="url(#sw4Fl)" stroke="#1a3a6a" stroke-width=".7"/></g>`;
const quiver = `<g class="sw4-quiv"><g transform="translate(40 76) rotate(-24)">
  ${arrowTop(-3.4, -6)}${arrowTop(0, 2)}${arrowTop(3.4, 9)}
  <path d="M-6 -22 H6 L5 22 Q0 25 -5 22Z" fill="url(#sw4Leath)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M-6.4 -18 H6.4 M-5.6 14 H5.6" stroke="${GOLD}" stroke-width="2.2"/><path d="M-2 -14 V10" stroke="#8a6a50" stroke-width=".8" opacity=".6"/>
  <path d="M-1 -6 l2.4 -3 l-1.2 4 h2 l-3 5 l.8 -4 h-2Z" fill="#bfe6ff" stroke="#1a3a6a" stroke-width=".5"/></g>
  <g fill="#cfeeff" opacity="0" style="filter:drop-shadow(0 0 1.5px #6ac0ff)"><path d="M33 52 l2 -3 l-1 3 l3 -1"/><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.6;.63;.7;1" dur="3.4s" repeatCount="indefinite"/></g></g>`;
/* Beine, Stiefel mit goldenen Kniekacheln */
const legs = `${limb('M53 120 L50 144', 9.5, 'url(#sw4Pant)')}${limb('M70 120 L73 144', 9.5, 'url(#sw4Pant)')}
  ${P('M43 138 H56 L57 156 H39 Q38 146 43 138Z', 'url(#sw4Boot)', 1.8)}${P('M66 138 H79 Q82 146 84 156 H65Z', 'url(#sw4Boot)', 1.8)}
  <path d="M43 143 H56 M67 143 H80" stroke="${GOLD}" stroke-width="1.3"/><path d="M40 152 H56 M66 152 H83" stroke="#5a5a78" stroke-width=".9"/>
  ${P('M44.5 133 Q50 129 56 133 L55.4 140 Q50 142.4 45 140Z', GOLD, 1.4)}${P('M66.5 133 Q72.5 129 78 133 L78 140 Q72.5 142.4 67 140Z', GOLD, 1.4)}
  <path d="M47 134 Q50 132.4 53 133.6 M69 134 Q72 132.4 75 133.6" stroke="#fff3c8" stroke-width=".7" fill="none" opacity=".45"/>`;
/* Panzerschurz aus Lederplatten mit Goldkante */
const tasset = (d, edge) => `${P(d, ARM, 1.6)}<path d="${edge}" stroke="${GOLD}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
const skirt = tasset('M46 106 L42 128 L51.5 130.5 L53.5 107Z', 'M43 126.6 L51 128.8') + tasset('M70 107 L72 130.5 L81.5 128 L78 106Z', 'M72.6 128.8 L80.6 126.6') +
  tasset('M53 107 L52 132 L62 133 L62 108Z', 'M53 130.6 L61 131.4') + tasset('M62 108 L62 133 L71.6 132 L70.6 107Z', 'M63 131.4 L70.6 130.6');
const armL = `<g class="sw4-armL">${limb('M45 78 Q37 92 38 104', 8.5, ARM)}
  ${P('M33.2 95 Q38 92.4 43 95 L43.2 104 Q38 106.6 33 104Z', 'url(#sw4Leath)', 1.5)}<path d="M33.4 97 Q38 95 43 97" stroke="${GOLD}" stroke-width="1.1" fill="none"/><path d="M33.4 102.6 Q38 104.4 43 102.6" stroke="${GOLD}" stroke-width="1.1" fill="none"/>
  <circle cx="38.2" cy="107.6" r="4.9" fill="url(#sw4Leath)" stroke="${OL}" stroke-width="1.5"/><path d="M35.4 106 Q37.6 104.8 40 105.6" stroke="#8a6a50" stroke-width=".8" fill="none"/>
  <g class="sw4-fistz" fill="none" stroke="#dff4ff" stroke-width=".9" style="filter:drop-shadow(0 0 1.4px #6ac0ff)" opacity="0"><path d="M33 110 l-3 3 l2 1 l-3 3 M43 110 l2.4 3.4 l-2 .6 l2 3"/><animate attributeName="opacity" values="0;0;.85;0;.6;0;0" keyTimes="0;.3;.33;.38;.41;.46;1" dur="4.2s" repeatCount="indefinite"/></g></g>`;
const armR = `<g class="sw4-armR">${limb('M78 77 L89 88.5', 8.5, ARM)}${limb('M89 88.5 L97 96', 8.5, ARM)}
  ${P('M87.6 87 Q92 84 96.4 88 L100 96 Q96 99.6 92 97Z', 'url(#sw4Leath)', 1.5)}<path d="M88.6 89 Q92.4 86.6 96 89.6" stroke="${GOLD}" stroke-width="1.1" fill="none"/>
  <circle cx="${GX}" cy="${GY}" r="5" fill="url(#sw4Leath)" stroke="${OL}" stroke-width="1.5"/><path d="M${GX - 3} ${GY - 2.6} Q${GX - .6} ${GY - 3.8} ${GX + 2} ${GY - 3}" stroke="#8a6a50" stroke-width=".8" fill="none"/>
  <path d="M${GX - 3.4} ${GY + .6} H${GX + 2.6} M${GX - 3.2} ${GY + 2.8} H${GX + 2.2}" stroke="${OL}" stroke-width=".8"/></g>`;
const pauldron = (m) => { const f = d => m ? d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(123 - +x).toFixed(1)} ${y}`) : d;
  return `${P(f('M37 87 Q37.4 80 44 80.6 L49.6 83 L46.6 91 Q40.4 92 37 87Z'), ARM, 1.6)}<path d="${f('M37.8 87.6 Q41 90.6 46 90')}" stroke="${GOLD}" stroke-width="1.2" fill="none"/>
    ${P(f('M38 82.4 Q36.6 72 46 69 Q52.6 67.6 54.6 73 L50.6 82.6 Q44 86 38 82.4Z'), ARM, 1.7)}<path d="${f('M39 82 Q44.4 84.8 50 82')}" stroke="${GOLD}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="${f('M41 74 Q45 70.4 50.6 70.6')}" stroke="#9ab0e0" stroke-width=".9" fill="none" opacity=".35" stroke-linecap="round"/><circle cx="${m ? 76.4 : 46.6}" cy="76.4" r="1.3" fill="${GOLD}" stroke="${OL}" stroke-width=".6"/>`; };
const torso = `${P('M45 72 Q61 66 78 72 L80 86 Q77 96 78 108 L45 108 Q46 96 43 86Z', ARM, 2)}
  ${P('M48.4 78 Q61.5 73 74.6 78 L74.6 94 Q61.5 100.6 48.4 94Z', 'url(#sw4ArmD)', 1.4)}<path d="M49.6 79 Q61.5 74.6 73.4 79 L73.4 93.2 Q61.5 99 49.6 93.2Z" stroke="${GOLD}" stroke-width="1.1" fill="none"/>
  <path d="M63.4 78.6 L58.4 87.6 H62.4 L59.4 95.6 L66.6 85 H62.4 L65.4 78.6Z" fill="${GOLD}" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>
  <path d="M51.6 83 Q54.6 81 56 85 M71.4 83 Q68.4 81 67 85 M52 90.6 Q55 92.6 57 90 M71 90.6 Q68 92.6 66 90" stroke="${GOLD}" stroke-width=".7" fill="none" opacity=".8"/>
  <path d="M45.4 98 Q61.5 101 77.6 98" stroke="#0c1020" stroke-width="1" fill="none"/>
  ${skirt}
  <path d="M44.6 106.4 H78.6" stroke="${OL}" stroke-width="5.8"/><path d="M44.6 106.4 H78.6" stroke="url(#sw4Leath)" stroke-width="3.6"/>
  <rect x="58" y="103.4" width="7.4" height="6" rx="1.2" fill="url(#sw4ArmD)" stroke="${GOLD}" stroke-width="1.4"/>
  <path d="M50.6 73.6 L76.6 105" stroke="${OL}" stroke-width="4.6"/><path d="M50.6 73.6 L76.6 105" stroke="url(#sw4Leath)" stroke-width="2.6"/>
  <rect x="62" y="87" width="4.6" height="3.6" rx=".8" transform="rotate(50 64.3 88.8)" fill="none" stroke="${GOLD}" stroke-width="1.1"/>
  ${pauldron(false)}${pauldron(true)}
  ${P('M51.6 71 Q61.5 64.6 71.4 71 L72.4 76 Q61.5 71.4 50.6 76Z', 'url(#sw4ArmD)', 1.5)}<path d="M51.4 75.4 Q61.5 70.8 71.6 75.4" stroke="${GOLD}" stroke-width="1" fill="none"/>`;
/* Zopf aus Gliedern */
const braid = pts => pts.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 1.25).toFixed(2)}" transform="rotate(${i % 2 ? 24 : -24} ${x} ${y})" fill="url(#sw4Hair)" stroke="${OL}" stroke-width="1.2"/><path d="M${(x - r * .5).toFixed(1)} ${(y - r * .5).toFixed(1)} Q${x} ${(y - r * .9).toFixed(1)} ${(x + r * .3).toFixed(1)} ${(y - r * .4).toFixed(1)}" stroke="#f6e2b4" stroke-width=".7" fill="none" opacity=".55"/>`).join('');
/* lose Sturmsträhnen, wehen nach links */
const strand = (p0, p1, p2, w, p3) => `<path d="${taper(p0, p1, p2, w, .5, p3)}" fill="url(#sw4Hair)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`;
const strands = `<g class="sw4-strands"><g>
  ${strand([56, 36], [44, 30], [34, 38], 7, [20, 36])}${strand([52, 42], [40, 38], [32, 48], 6.4, [18, 47])}${strand([50, 50], [42, 54], [34, 58], 4.6, [24, 62])}${strand([58, 33], [50, 27], [40, 29], 4, [30, 27])}
  <path d="M42 31 Q34 31 26 34 M40 44 Q32 44 24 47" stroke="#8a6a3a" stroke-width=".8" fill="none" opacity=".6"/>
  <animateTransform attributeName="transform" type="rotate" values="0 50 44;-3 50 44;1.5 50 44;-2 50 44;0 50 44" dur="2.6s" repeatCount="indefinite"/></g></g>`;
const head = `<g class="sw4-head">
  ${strands}
  <g class="sw4-braid">${braid([[47.4, 54, 3.2], [46.2, 59.6, 3.3], [45.6, 65.4, 3.3], [45.8, 71, 3.1], [46.2, 76.4, 2.9], [46.2, 81.6, 2.6]])}<path d="M44.4 84.4 L46.2 83.2 L48 84.4 L47.4 88.6 L45.2 88.6Z" fill="${GOLD}" stroke="${OL}" stroke-width=".9"/>
    <animateTransform attributeName="transform" type="rotate" values="0 47 52;2 47 52;0 47 52;-1 47 52;0 47 52" dur="3.4s" repeatCount="indefinite"/></g>
  <path d="M47 48 Q46 33 60.5 31 Q75 32 74.5 48 Q74 59 67 65.5 Q61 69.5 55 65.5 Q47.5 59 47 48Z" fill="url(#sw4Sk)" stroke="${OL}" stroke-width="2"/>
  <path d="M73.5 52 Q75 50 76.5 52 Q76.5 56 74 57" fill="url(#sw4Sk)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M51 46.4 Q54.2 45.6 57.6 47.8 M64.4 47.8 Q67.8 45.6 71 46.4" stroke="#6a4a24" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <g class="sw4-eyes" style="filter:drop-shadow(0 0 1.6px #6ac0ff)"><path d="M51.4 51.8 Q54.2 48.4 57.2 51.2 Q54.4 54.2 51.4 51.8Z M64.2 51.2 Q67.2 48.4 70.2 51.8 Q67.2 54.2 64.2 51.2Z" fill="url(#sw4Eye)"/>
    <circle cx="55.4" cy="51.4" r=".9" fill="#fff"/><circle cx="68.4" cy="51.4" r=".9" fill="#fff"/></g>
  <path d="M51 51.2 Q54.2 48 57.4 50.6 M64 50.6 Q67.2 48 70.4 51.2" stroke="${OL}" stroke-width="1" fill="none" stroke-linecap="round"/>
  <path d="M61 52 Q60 57 61.5 58.4 Q62.6 58.8 63 58" stroke="#a8664a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M57.8 61.8 Q61 60.8 64.4 61.6" stroke="#8a3a34" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <ellipse cx="53" cy="57" rx="2.3" ry="1.2" fill="#e07a6a" opacity=".3"/>
  <path d="M46.5 50 Q44 36 52 31.5 Q60 27.5 69 30.5 Q77.5 34 75.5 48 Q74 41 68 38.4 Q64 40.6 58 38.8 Q55 41.6 50 40.6 Q47.6 44 46.5 50Z" fill="url(#sw4Hair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M68 38.4 Q71 42 72 46 M58 38.8 Q56.6 42 57 44.6" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <g class="sw4-crown">${braid([[72.4, 37, 2.3], [70, 33.6, 2.5], [66, 31.4, 2.6], [61.4, 30.6, 2.6], [56.8, 31.2, 2.6], [52.6, 33.2, 2.5], [49.4, 36.4, 2.3]])}</g>
  <path d="M52.6 33.6 Q56 31.8 59 32.4" stroke="#fff3d8" stroke-width=".7" fill="none" opacity=".4"/>
</g>`;
const body = `${cape}${quiver}${shadow(42)}
<g class="sw4-body"><g class="sw4-up">
${armL}
${legs}
${torso}
${P('M56 64 h10 v8.6 h-10Z', 'url(#sw4Sk)', 1.4)}
${head}
</g></g>
<g class="sw4-bow"><g transform="translate(${GX} ${GY})">${bow('sw4')}</g></g>
<g class="sw4-body sw4-bodyR"><g class="sw4-up">${armR}</g></g>`;
SPEC_ART.stormweaver = sv(body, defs, SW4.K); try { SPEC_ART_BASE.stormweaver = SPEC_ART.stormweaver; } catch(e){}
})();

/* ---------- Ruhe-Momente (zwei Fassungen, Zufall): A = Blitzpfeil aus dem Köcher, B = Sturmruf ---------- */
const SW4_IDLE = {
  /* A: greift über die Schulter in den Köcher, zieht einen Blitzpfeil, ein Blitz springt von der Spitze auf die Sehne und läuft sie hinab,
        das Haar weht hoch; der Pfeil wandert zurück in den Köcher */
  A(h){
    const arm = a3Q(h, '.sw4-armL'), st = a3Q(h, '.sw4-strands'), eyes = a3Q(h, '.sw4-eyes'); if(!arm) return null;
    const D = 3600, SH = [45, 78], HD = [38.2, 107.6], [GX, GY] = SW4.GRIP, RQ = 140, RU = 112, AR = -150;
    const ang = [{transform:'rotate(0deg)'}, {transform:`rotate(${RQ}deg)`, offset:.15}, {transform:`rotate(${RQ}deg)`, offset:.2}, {transform:`rotate(${RU}deg)`, offset:.32}, {transform:`rotate(${RU - 3}deg)`, offset:.48}, {transform:`rotate(${RU}deg)`, offset:.62},
      {transform:`rotate(${RQ}deg)`, offset:.75}, {transform:`rotate(${RQ}deg)`, offset:.8}, {transform:'rotate(0deg)', offset:.95}, {transform:'rotate(0deg)'}];
    const par = arm.parentNode, nxt = arm.nextSibling; par.appendChild(arm);              // Arm vor den Kopf/Zopf, solange er oben ist
    const an = a3An(arm, SH[0], SH[1], ang, {duration:D});
    an.onfinish = an.oncancel = () => { try { par.insertBefore(arm, nxt); } catch(e){} };
    /* Pfeil im Arm-Koordinatensystem: Befiederung an der Hand, Spitze Richtung Schulter (steckt im Köcher), oben dreht er sich nach außen */
    const ux = (SH[0] - HD[0]) / 30.4, uy = (SH[1] - HD[1]) / 30.4, L = 34, tx = HD[0] + ux * L, ty = HD[1] + uy * L, fx = HD[0] - ux * 4, fy = HD[1] - uy * 4;
    const ar = a3Add(h, `<path d="M${fx.toFixed(1)} ${fy.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="${SW4.OL}" stroke-width="2.6"/><path d="M${fx.toFixed(1)} ${fy.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="#d8e4f0" stroke-width="1.2"/>
      <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${(Math.atan2(uy, ux) * 57.3 + 90).toFixed(0)})"><path d="M0 -6 L3 0 L0 -1.6 L-3 0Z" fill="#eaf8ff" stroke="#1a3a6a" stroke-width=".7" style="filter:drop-shadow(0 0 2px #6ac0ff)"/></g>
      <g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${(Math.atan2(uy, ux) * 57.3 + 90).toFixed(0)})"><path d="M0 0 L-3 3 L-3 8 L0 5Z M0 0 L3 3 L3 8 L0 5Z" fill="#bfe6ff" stroke="#1a3a6a" stroke-width=".6"/></g>`, 'sw4-iarr', '.sw4-armL');
    if(ar){ a3An(ar, HD[0], HD[1], [{transform:'rotate(0deg)', opacity:0}, {transform:'rotate(0deg)', opacity:0, offset:.17}, {transform:'rotate(0deg)', opacity:1, offset:.2}, {transform:`rotate(${AR}deg)`, opacity:1, offset:.32},
        {transform:`rotate(${AR}deg)`, opacity:1, offset:.62}, {transform:'rotate(0deg)', opacity:1, offset:.75}, {transform:'rotate(0deg)', opacity:0, offset:.8}, {transform:'rotate(0deg)', opacity:0}], {duration:D, fill:'forwards'});
      a3Kill(ar, D + 50); }
    /* Welt-Lage der Pfeilspitze in der Haltephase: erst um die Hand (AR), dann um die Schulter (RU) gedreht */
    const rot = (x, y, cx, cy, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
    const [t1x, t1y] = rot(tx, ty, HD[0], HD[1], AR), [wx, wy] = rot(t1x, t1y, SH[0], SH[1], RU), sx = GX - 10.5, sy = GY - 40;
    a3Later(h, D * .36, () => {
      let d = `M${wx.toFixed(1)} ${wy.toFixed(1)}`; const n = 7; for(let i = 1; i <= n; i++){ const t = i / n, x = wx + (sx - wx) * t, y = wy + (sy - wy) * t - Math.sin(t * Math.PI) * 10 + (i < n ? (i % 2 ? -3 : 3) : 0); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
      const z = a3Add(h, `<path d="${d}" stroke="#6ab8ff" stroke-width="3" fill="none" opacity=".45" style="filter:blur(1px)"/><path d="${d}" stroke="#f4fbff" stroke-width="1.3" fill="none" stroke-linejoin="round"/>`, 'sw4-iz');
      if(z){ z.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:.3, offset:.3}, {opacity:1, offset:.45}, {opacity:0}], {duration:420, fill:'forwards'}); a3Kill(z, 450); }
      AX.flash(h, '#8ac8ff', {dur:200}); SW4_IDLE._run(h, 1300);
      const p = a3Pos(h, 62 + (sx - 62) * SW4.K, 157 + (sy - 157) * SW4.K); AX.sparks(h, ['#eaf8ff', '#8ac8ff'], 5, {dx:p.dx, dy:p.dy, dist:12, sz:2.5, shape:'glint', dur:360}); });
    if(st) a3An(st, 50, 44, [{transform:'none'}, {transform:'none', offset:.34}, {transform:'rotate(9deg) scale(1.05,1.16)', offset:.42}, {transform:'rotate(6deg) scale(1.04,1.12)', offset:.52}, {transform:'rotate(10deg) scale(1.06,1.18)', offset:.6}, {transform:'none', offset:.82}, {transform:'none'}], D);
    if(eyes) eyes.animate([{filter:'drop-shadow(0 0 1.6px #6ac0ff)'}, {filter:'drop-shadow(0 0 1.6px #6ac0ff)', offset:.34}, {filter:'drop-shadow(0 0 3px #8ad0ff) brightness(1.25)', offset:.4}, {filter:'drop-shadow(0 0 1.6px #6ac0ff)', offset:.7}, {filter:'drop-shadow(0 0 1.6px #6ac0ff)'}], D);
    return 'crack'; },
  /* B: Sturmruf – ein Blitz schlägt von oben in die Bogenspitze, der Bogen lädt sich auf (Blitz läuft die Sehne hinab), Umhang und Haar peitschen, Funken am Boden */
  B(h){
    const cape = a3Q(h, '.sw4-cape'), st = a3Q(h, '.sw4-strands'), bow = a3Q(h, '.sw4-bow'), eyes = a3Q(h, '.sw4-eyes'), up = a3Q(h, '.sw4-bodyR .sw4-up'); if(!bow) return null;
    const D = 3000, [GX, GY] = SW4.GRIP, tx = GX - 10, ty = GY - 57;
    if(up) a3An(up, 78, 77, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.2}, {transform:'rotate(-5deg)', offset:.6}, {transform:'none', offset:.85}, {transform:'none'}], D);
    a3An(bow, GX, GY, [{transform:'none'}, {transform:'translate(1px,-4px) rotate(-4deg)', offset:.2}, {transform:'translate(1px,-4px) rotate(-4deg)', offset:.6}, {transform:'none', offset:.85}, {transform:'none'}], D);
    a3Later(h, D * .24, () => {
      const by = ty - 4, d = `M${tx + 6} -8 L${tx - 2} ${by * .3} L${tx + 5} ${by * .4} L${tx - 3} ${by * .7} L${tx + 3} ${by * .78} L${tx} ${by}`;
      const z = a3Add(h, `<path d="${d}" stroke="#6ab8ff" stroke-width="4" fill="none" opacity=".45" style="filter:blur(1.2px)"/><path d="${d}" stroke="#f4fbff" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`, 'sw4-iz');
      if(z){ z.animate([{opacity:0}, {opacity:1, offset:.06}, {opacity:.25, offset:.25}, {opacity:1, offset:.4}, {opacity:0}], {duration:480, fill:'forwards'}); a3Kill(z, 500); }
      AX.flash(h, '#8ac8ff', {dur:240}); const p = a3Pos(h, 62 + (tx - 62) * SW4.K, 157 + (by - 157) * SW4.K); AX.sparks(h, ['#eaf8ff', '#8ac8ff'], 7, {dx:p.dx, dy:p.dy, dist:16, sz:3, shape:'glint', dur:420});
      SW4_IDLE._run(h, 1100);
      bow.animate([{filter:'none'}, {filter:'brightness(1.6) drop-shadow(0 0 2px #6ac0ff)', offset:.1}, {filter:'brightness(1.2) drop-shadow(0 0 1.5px #6ac0ff)', offset:.6}, {filter:'none'}], 1400); });
    a3Later(h, D * .4, () => { const p = a3Pos(h, 62, 156); AX.sparks(h, ['#eaf8ff', '#8ac8ff'], 6, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2.4, dist:16, sz:2.5, shape:'glint', dur:420}); });
    if(cape) a3An(cape, 62, 76, [{transform:'none'}, {transform:'none', offset:.22}, {transform:'skewX(12deg) scaleX(1.1) rotate(3deg)', offset:.32}, {transform:'skewX(4deg) scaleX(1.04)', offset:.44}, {transform:'skewX(9deg) scaleX(1.08) rotate(2deg)', offset:.56}, {transform:'none', offset:.85}, {transform:'none'}], D);
    if(st) a3An(st, 50, 44, [{transform:'none'}, {transform:'none', offset:.22}, {transform:'rotate(8deg) scale(1.06,1.18)', offset:.32}, {transform:'rotate(3deg) scale(1.03,1.08)', offset:.44}, {transform:'rotate(7deg) scale(1.05,1.14)', offset:.56}, {transform:'none', offset:.85}, {transform:'none'}], D);
    if(eyes) eyes.animate([{filter:'drop-shadow(0 0 1.6px #6ac0ff)'}, {filter:'drop-shadow(0 0 1.6px #6ac0ff)', offset:.22}, {filter:'drop-shadow(0 0 3px #8ad0ff) brightness(1.3)', offset:.28}, {filter:'drop-shadow(0 0 1.6px #6ac0ff)', offset:.7}, {filter:'drop-shadow(0 0 1.6px #6ac0ff)'}], D);
    return 'crack'; },
  /* Blitz läuft die Sehne hinab (gemeinsam für A und B) */
  _run(h, T){ const [GX, GY] = SW4.GRIP, x = GX - 10.5;
    const g = a3Add(h, `<path d="M${x} ${GY - 55} L${x} ${GY + 55}" stroke="#bfe6ff" stroke-width="3.4" fill="none" opacity="0" style="filter:blur(1.2px)"/>
      <path d="M${x} ${GY - 55} l-1.6 6 l2.6 5 l-2.4 6 l2.2 6 l-2 6 l2.4 6 l-2.6 6 l2 6 l-2.2 6 l2.4 6 l-2.2 6 l2.6 6 l-2.4 6 l2 6 l-2.2 6 l1.6 6 l-.8 6.4" stroke="#f4fbff" stroke-width="1.3" fill="none" stroke-linejoin="round" pathLength="100" stroke-dasharray="18 120" stroke-dashoffset="18" style="filter:drop-shadow(0 0 1.8px #5ab0ff)"/>`, 'sw4-izap', '.sw4-bow');
    if(!g) return; const [glow, bolt] = g.children;
    bolt.animate([{strokeDashoffset:18, opacity:1}, {strokeDashoffset:-104, opacity:1, offset:.7}, {strokeDashoffset:-104, opacity:0}], {duration:T * .7, easing:'ease-in', fill:'forwards'});
    glow.animate([{opacity:0}, {opacity:.6, offset:.2}, {opacity:.4, offset:.6}, {opacity:0}], {duration:T, fill:'forwards'}); a3Kill(g, T + 50); }
};
IDLE.stormweaver = h => SW4_IDLE[Math.random() < .5 ? 'A' : 'B'](h);

/* ---------- Tod: Entladung (Blitze schlagen aus der Brust), der Körper glüht weiß-blau auf und verweht als Funken/Rüstungsfetzen nach links,
             der Umhang reißt los und fliegt davon; der Bogen fällt und bleibt mit letzten Funken liegen, Brandfleck am Boden ---------- */
DEATH_STYLE.stormweaver = 'a4storm';
{ const K = SW4.K, rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, OL = SW4.OL;
  const [cx, cy] = a3P(62, 90, K);
  /* Entladungsblitze aus der Brust */
  const boltPath = (i, ang, len) => { let x = cx, y = cy, d = `M${x.toFixed(1)} ${y.toFixed(1)}`; const n = 5;
    for(let j = 1; j <= n; j++){ const t = j / n, jx = (rnd(i, j) - .5) * 10 * (j < n ? 1 : 0), jy = (rnd(i, j + 9) - .5) * 10 * (j < n ? 1 : 0);
      x = cx + Math.cos(ang) * len * t + jx; y = cy + Math.sin(ang) * len * t + jy; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
  let bolts = '';
  [[-2.5, 44, .06], [-.5, 40, .1], [.6, 46, .2], [2.3, 42, .16], [-1.3, 50, .3], [1.6, 38, .36], [3.0, 36, .42]].forEach(([a, l, b], i) => { const d = boltPath(i, a, l);
    bolts += `<g opacity="0">${a3Smil('opacity', '0;1;.2;1;0', .32, b, ' keyTimes="0;.1;.4;.55;1"')}<path d="${d}" stroke="#6ab8ff" stroke-width="3.4" fill="none" stroke-linejoin="round" opacity=".45" style="filter:blur(1px)"/><path d="${d}" stroke="#f4fbff" stroke-width="1.4" fill="none" stroke-linejoin="round"/></g>`; });
  const core = `<circle cx="${cx}" cy="${cy}" r="6" fill="#dff4ff" opacity="0" style="filter:blur(3px)">${a3Smil('opacity', '0;.7;.25;.6;0', .6, 0)}${a3Smil('r', '6;20;14;22;10', .6, 0)}</circle>`;
  /* Funken + Fetzen verwehen nach links oben */
  let bits = '';
  for(let i = 0; i < 64; i++){ const fx = 40 + rnd(i, 1) * 46, fy = 30 + rnd(i, 2) * 124, [x, y] = a3P(fx, fy, K), b = .42 + (fy - 30) / 124 * .35 + rnd(i, 3) * .25,
      d = 1 + rnd(i, 4) * .7, dx = -(26 + rnd(i, 5) * 44), dy = -(4 + rnd(i, 6) * 22) + (fy > 120 ? 6 : 0), kind = i % 4,
      c = kind === 0 ? '#eaf8ff' : kind === 1 ? '#8ac8ff' : kind === 2 ? '#2e3a5c' : (fy < 70 ? '#d8b878' : '#b8913e');
    const sh = kind < 2 ? `<circle cx="0" cy="0" r="${(.9 + rnd(i, 7) * 1.1).toFixed(1)}" fill="${c}"${kind === 0 ? ' style="filter:drop-shadow(0 0 1.2px #6ac0ff)"' : ''}/>`
      : `<path d="M-2 -1.4 L2.2 -.6 L1 1.6 L-1.8 1Z" fill="${c}" stroke="${OL}" stroke-width=".4"/>`;
    bits += `<g opacity="0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${a3Smil('opacity', '0;1;1;0', d, b, ' keyTimes="0;.08;.6;1"')}${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${(x + dx * .4).toFixed(1)} ${(y + dy * .3 - 3).toFixed(1)};${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`, d, b, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .5 .5 1;.4 0 .7 1"')}<g>${sh}${a3SmilT('rotate', `0;${((rnd(i, 8) - .5) * 400).toFixed(0)}`, d, b)}</g></g>`; }
  /* Bogen fällt aus der Hand, kippt und liegt flach; letzte Funken */
  const [GX, GY] = SW4.GRIP, [bx, by] = a3P(GX, GY, K), lx = 80, ly = 162, T = .55, F = .55;
  const bowFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, T)}<g transform="translate(${bx} ${by})">${a3SmilT('translate', `${bx} ${by};${bx + 3} ${by - 2};${lx} ${ly};${lx + 1} ${ly - 2.4};${lx} ${ly}`, F + .25, T, ` keyTimes="0;.15;${(F / (F + .25)).toFixed(2)};.88;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;6;-88;-84;-90', F + .25, T, ` keyTimes="0;.15;${(F / (F + .25)).toFixed(2)};.88;1"`)}<g transform="scale(${K})">${SW4.bow('sw4D', false)}</g></g></g></g>`;
  const lastZ = [[-30, -2, 1.4], [16, -3, 1.9], [-6, -4, 2.5], [28, -1, 3.1]].map(([ox, oy, b]) => `<path d="M${lx + ox} ${ly + oy} l2 -3 l-1.4 -.6 l2.4 -3.4" stroke="#eaf8ff" stroke-width="1" fill="none" opacity="0" style="filter:drop-shadow(0 0 1.4px #6ac0ff)">${a3Smil('opacity', '0;1;0;.7;0', .3, b)}</path>`).join('');
  const scorch = `<ellipse cx="75" cy="166" rx="26" ry="5" fill="#141a2a" opacity="0">${a3Smil('opacity', '0;.55', .5, .5)}</ellipse><ellipse cx="75" cy="166" rx="14" ry="2.6" fill="#2a4a7a" opacity="0">${a3Smil('opacity', '0;.5;.15', 1.6, .5)}</ellipse>`;
  DEATH_PROPS.a4storm = {b:scorch + `<defs>${SW4.bowDefs('sw4D')}</defs>${bowFall}`, f:`${core}${bolts}${bits}${lastZ}`};
}
