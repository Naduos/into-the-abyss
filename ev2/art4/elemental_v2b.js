/* === ENTWURF v2 B (nicht eingehängt): Elemental Mage (intern elemental) – Sturmkönig mit Königsmantel und Eisstab ===
   Robe links Gold/Blitz, rechts Eis, klare Mittelnaht; große Flammenkrone; linke Hand hebt einen Blitz, rechte Hand hält einen Eisstab, in dessen Kopf eine Flamme brennt.
   Alte Klassen el-crown / el-crown-fl / el-bolt / el-robe / el-frost / el-pauldron bleiben, damit elCastFx greift. Braucht A3 (art3/lib.js) und a3*-Helfer (art3/anim.js). */
const E5B = (() => {
  const OL = '#15121c';
  const tongue = (h, w, lean = 0) => `M${-w / 2} 0 C${-w * .62} ${-h * .3} ${lean - w * .34} ${-h * .55} ${lean} ${-h} C${lean + w * .14} ${-h * .62} ${w * .62} ${-h * .42} ${w / 2} 0 Q0 ${h * .08} ${-w / 2} 0Z`;
  const grads = id => `<linearGradient id="${id}Gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98e"/><stop offset=".55" stop-color="#e2ac36"/><stop offset="1" stop-color="#9a6614"/></linearGradient>
    <radialGradient id="${id}F1" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#ffd23a"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#d0340e"/></radialGradient>
    <radialGradient id="${id}F2" cx=".5" cy=".9" r=".85"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffd84a"/><stop offset="1" stop-color="#ffa02a"/></radialGradient>
    <linearGradient id="${id}Cry" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#b6ecff"/><stop offset="1" stop-color="#4a9ad6"/></linearGradient>`;
  const crown = id => `<path d="M48 48 L47.4 40 L51.2 34.5 L54 39.6 L57.6 31 L62 38.4 L66.4 31 L70 39.6 L72.8 34.5 L76.6 40 L76 48 Q62 51 48 48Z" fill="url(#${id}Gold)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M48.4 44.6 Q62 47 75.6 44.6" stroke="#8a5a10" stroke-width="1" fill="none"/>
    <path d="M62 41.6 L64 44.4 L62 47.2 L60 44.4Z" fill="#ff5a1e" stroke="${OL}" stroke-width=".9"/><circle cx="53.4" cy="45" r="1.4" fill="#ffe23a" stroke="${OL}" stroke-width=".7"/><circle cx="70.6" cy="45" r="1.4" fill="#8fe8ff" stroke="${OL}" stroke-width=".7"/>
    <path d="M50.6 41 Q52.4 40.2 54 40.6" stroke="#fff6cc" stroke-width=".8" fill="none" opacity=".5" stroke-linecap="round"/>`;
  /* Feuerball, Mittelpunkt (0,0) */
  const fireball = id => `<circle r="10" fill="#ff9a2a" opacity=".16"/><path d="${tongue(17, 13, 1.5)}" transform="translate(0 6.5)" fill="url(#${id}F1)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="${tongue(11, 8, 1)}" transform="translate(0 6)" fill="url(#${id}F2)"/><circle cy="2.4" r="2.2" fill="#fffbe0"/>`;
  return {OL, tongue, grads, crown, fireball};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, tongue} = E5B;
const SKIN = '#f0c8a6', HAIR = 'url(#e5bHair)';
const defs = lg('e5bYel', '#ffe680', '#c8901a') + lg('e5bYelS', '#e8b440', '#9a6610') + lg('e5bIce', '#f2fcff', '#88c6ec') + lg('e5bIceS', '#c4e8fa', '#5a9ccc') + lg('e5bHair', '#ffffff', '#c2cad6') + lg('e5bCape', '#3a3672', '#14122a') + lg('e5bShaft', '#d8f4ff', '#5a9ccc', false) + lg('e5bBolt', '#fffbe0', '#f0b828') + E5B.grads('e5b') +
  `<radialGradient id="e5bGlowY"><stop offset="0" stop-color="#ffe94a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe94a" stop-opacity="0"/></radialGradient>
   <radialGradient id="e5bGlowB"><stop offset="0" stop-color="#a8f0ff" stop-opacity=".45"/><stop offset="1" stop-color="#a8f0ff" stop-opacity="0"/></radialGradient>
   <radialGradient id="e5bGlowF" cx=".5" cy=".75"><stop offset="0" stop-color="#ffb43a" stop-opacity=".4"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>`;
/* Robe */
const robeL = 'M62 71 Q53 71 50 75 Q46.5 96 44.5 118 Q41 140 31 156 L35 158.6 L39 154.6 L43 158.6 L47 154.6 L51 158.6 L55 154.6 L59 158.6 L62 155.6Z';
const robeR = 'M62 71 Q71 71 74 75 Q77.5 96 79.5 118 Q83 140 93 156 L90.4 160.6 L87.4 155.6 L84 161.6 L80.6 155.6 L76.8 160.8 L73.2 155.6 L69.4 161 L65.8 155.6 L62 158Z';
const zz = ['M54 80 L50.5 92 L54 92.6 L49 108', 'M50 116 L45.5 130 L49.5 130.6 L42 148', 'M57.5 124 L55 134 L58 134.4 L54.5 146'];
const bolts = zz.map(d => `<path d="${d}" stroke="#9a6408" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/><path d="${d}" stroke="#fff4c0" stroke-width="1.1" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('') +
  zz.map(d => `<path class="el-bolt" d="${d}" stroke="#fff" stroke-width="1.8" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffe94a)"/>`).join('');
const facets = `<path d="M64 78 L72 76 L69 92Z M65 100 L76 96 L75 114 L65 112Z M68 124 L80 120 L84 142 L71 140Z M64 132 L68 128 L70 148 L64 151Z" fill="#d8f6ff" opacity=".5"/>
  <path d="M70 98 L77 96 L78 110Z M79 126 L87 134 L89 151 L82 146Z" fill="#4a8cc4" opacity=".28"/>
  <path d="M64 78 L72 76 L69 92 M65 100 L76 96 L75 114 L65 112 M68 124 L80 120 L84 142 L71 140 M64 132 L68 128 L70 148" stroke="#3a7ab0" stroke-width=".7" fill="none" opacity=".6"/>`;
const folds = `<path d="M47.5 100 Q46 126 37 152 M55 112 Q54 134 52 154" stroke="#a87012" stroke-width=".9" fill="none" opacity=".6"/>`;
/* Kragen hinter dem Kopf: links gezackte Goldplatten, rechts Eisspitzen */
const collar = `<g class="el-pauldron e5b-colL"><path d="M57 76 L47.5 69 L50.4 66.4 L42 54 L52.4 62.4 L54.6 59.6 L58.4 74Z" fill="url(#e5bYel)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M47 59 L52 64.6" stroke="#fff4c0" stroke-width=".8" opacity=".7"/></g>
  <g class="el-pauldron e5b-colR"><path d="M68 76 L77 70 L79 58 L83 50 L82.6 62 L87 56 L80.6 73 L66 75Z" fill="url(#e5bCry)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M79 60 L78 68 M83 52 L81 62" stroke="#3a7ab0" stroke-width=".7"/></g>`;
/* Königsmantel hinter der Figur */
const cape = `<g class="e5b-cape"><path d="M50 73 Q41 75 37.5 88 Q31 120 22 156.5 Q40 160 62 158 Q84 160 102 156.5 Q93 120 86.5 88 Q83 75 74 73Z" fill="url(#e5bCape)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M38 92 Q33 122 26 152 M86 92 Q91 122 98 152" stroke="#e2ac36" stroke-width="1.1" fill="none" opacity=".75"/><path d="M41 86 Q44 78 50 76" stroke="#5a5690" stroke-width=".9" fill="none" opacity=".8"/></g>`;
/* linker Arm erhoben, hält einen Blitz */
const boltD = 'M37.5 25 L45 25 L38.6 42 L44 42 L35.4 60 L40 60 L27.5 87 L31.6 65 L27 65 L32.4 46 L28.4 46Z';
const armL = `<g class="e5b-armL"><path d="M51 78 Q42 76 38 62" stroke="${OL}" stroke-width="9.6" fill="none" stroke-linecap="round"/><path d="M51 78 Q42 76 38 62" stroke="url(#e5bYelS)" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M42.6 70 L35 61.4 L33 74 Q37 76 42 75Z" fill="url(#e5bYel)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M33 74 L31 78.6 L35 75.4Z" fill="url(#e5bYel)" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/>
  <g class="e5b-boltw" transform="translate(-4 5)"><g class="e5b-bolt"><circle cx="36" cy="54" r="15" fill="url(#e5bGlowY)"/><path d="${boltD}" fill="url(#e5bBolt)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M41.6 27.4 L36.4 42.6 M39.6 45 L33.6 58" stroke="#fffde8" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
    <g class="e5b-bspk"><path d="M45 34 L49 32 L48 36 L52 35 M27 52 L23 50 L24.5 54 L21 54 M30 76 L26 78" stroke="#fff6b0" stroke-width="1" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 1.5px #ffd23a)"/></g></g></g>
  <ellipse cx="36" cy="59" rx="4.2" ry="3.8" fill="${SKIN}" stroke="${OL}" stroke-width="1.2"/><path d="M33 58 Q36 56.6 39 58 M33.4 60.4 Q36 59.4 38.8 60.4" stroke="#c08a6a" stroke-width=".7" fill="none"/></g>`;
/* rechter Arm hält den Eisstab; im Stabkopf brennt eine Flamme */
const sfl = `<g class="e5b-sflw"><g transform="translate(93 31)"><circle cy="-5" r="10" fill="url(#e5bGlowF)"/><g class="e5b-sfl"><path d="${tongue(16, 9, 1)}" fill="url(#e5bF1)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="${tongue(10, 5, .6)}" transform="translate(0 -.5)" fill="url(#e5bF2)"/></g></g></g>`;
const staff = `<g class="e5b-staff"><path d="M93 36 L90 158" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M93 36 L90 158" stroke="url(#e5bShaft)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M92.4 60 l-2 3 l3.6 .6Z M91.6 128 l-2 3 l3.6 .6Z" fill="#e2f8ff" stroke="${OL}" stroke-width=".8"/>
  <path d="M93 39 Q84 37 82.6 19 L86 24 Q88.6 30 91.4 31Z M93 39 Q102 37 103.4 19 L100 24 Q97.4 30 94.6 31Z M93 40 L88.6 33 L93 35.4 L97.4 33Z" fill="url(#e5bCry)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M90 40 L96 40 L95 36 L91 36Z" fill="url(#e5bCry)" stroke="${OL}" stroke-width="1.1"/>${sfl}</g>`;
const armR = `<g class="e5b-armR"><path d="M73 78 Q82 88 88 98" stroke="${OL}" stroke-width="9.6" fill="none" stroke-linecap="round"/><path d="M73 78 Q82 88 88 98" stroke="url(#e5bIceS)" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M79.5 91 L90.4 96 L85.6 103 L78 97Z" fill="url(#e5bIce)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M86.6 101.6 L86.8 106.4 L84.8 102.6Z M83 100.6 L82.6 104.4 L81.2 100.4Z" fill="#e2f8ff" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>
  ${staff}<ellipse cx="91" cy="99.6" rx="4" ry="3.6" fill="${SKIN}" stroke="${OL}" stroke-width="1.2"/><path d="M88 98.4 Q91 97.2 94 98.4 M88.2 100.8 Q91 99.8 93.8 100.8" stroke="#c08a6a" stroke-width=".7" fill="none"/></g>`;
/* Flammenkrone: 7 Zungen, jede flackert einzeln */
const fl = (x, h, w, lean, k, inner) => `<g class="e5b-t e5b-t${k}"><path d="${tongue(h, w, lean)}" transform="translate(${x} 0)" fill="url(#e5bF1)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>${inner ? `<path d="${tongue(h * .6, w * .55, lean * .6)}" transform="translate(${x} -.5)" fill="url(#e5bF2)"/>` : ''}</g>`;
const flames = `<g class="e5b-flw"><g class="el-crown-fl e5b-flames" transform="translate(62 42)"><ellipse cy="-14" rx="22" ry="20" fill="url(#e5bGlowF)"/>
  ${fl(-12.5, 18, 8, -5, 1, 0)}${fl(12.5, 18, 8, 5, 2, 0)}${fl(-8.5, 26, 9.5, -4, 3, 1)}${fl(8.5, 26, 9.5, 4, 4, 1)}${fl(-4, 32, 10, -2, 5, 1)}${fl(4, 31, 10, 2.5, 6, 1)}${fl(0, 38, 11, .5, 7, 1)}
</g></g>`;
const head = `<g class="e5b-head">
  <ellipse cx="62" cy="57" rx="12.5" ry="14" fill="${SKIN}" stroke="${OL}" stroke-width="1.7"/>
  <path d="M49.8 54 Q50.6 45 62 44 Q73.4 45 74.2 54 Q69 49.6 62 49.6 Q55 49.6 49.8 54Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.2"/>
  <path d="M52 53.6 Q55.6 52.4 59.6 55.4 M72 53.6 Q68.4 52.4 64.4 55.4" stroke="#e4e8ee" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M52 53.6 Q55.6 52.4 59.6 55.4 M72 53.6 Q68.4 52.4 64.4 55.4" stroke="${OL}" stroke-width=".8" stroke-linecap="round" fill="none" opacity=".6"/>
  <path d="M53 58.6 Q56 56.6 59 58.6 Q56 60.4 53 58.6Z M65 58.6 Q68 56.6 71 58.6 Q68 60.4 65 58.6Z" fill="#fff" stroke="${OL}" stroke-width=".9"/>
  <circle class="e5b-eyeL" cx="56.2" cy="58.5" r="1.45" fill="#f2b81e"/><circle class="e5b-eyeR" cx="67.8" cy="58.5" r="1.45" fill="#3ab4e8"/><circle cx="56.2" cy="58.5" r=".6" fill="${OL}"/><circle cx="67.8" cy="58.5" r=".6" fill="${OL}"/>
  <path d="M62 59 Q60.4 63.6 61.4 64.4 Q62.4 65 63.6 64.2" stroke="#b07a5a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path class="e5b-beard" d="M50.4 62 Q51 70 55 74 Q56 80 62 86 Q68 80 69 74 Q73 70 73.6 62 Q70 67.6 66 66.6 Q62 68.4 58 66.6 Q54 67.6 50.4 62Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M55.4 66.4 Q58.6 64.4 62 66 Q65.4 64.4 68.6 66.4 Q65.6 68.6 62 67.6 Q58.4 68.6 55.4 66.4Z" fill="#f4f6fa" stroke="${OL}" stroke-width="1"/>
  <path d="M59.6 72 L61 81 M64.4 72 L63 80.6" stroke="#aab4c4" stroke-width=".8" fill="none"/>
  <g class="el-crown e5b-crown">${E5B.crown('e5b')}</g>
</g>`;
const body = `${shadow(40)}
<g class="e5b-body">
${cape}
<path class="e5b-hairB" d="M50 50 Q44 64 44 78 Q44 86 49 86 Q51 80 51 72 Q51 62 52 56Z M74 50 Q80 64 80 78 Q80 86 75 86 Q73 80 73 72 Q73 62 72 56Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
${collar}
<g class="e5b-ltSide"><path class="el-robe" d="${robeL}" fill="url(#e5bYel)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>${folds}${bolts}</g>
<g class="e5b-iceSide"><path class="el-frost" d="${robeR}" fill="url(#e5bIce)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>${facets}</g>
<g class="e5b-mid"><path d="M60.6 72 H63.4 V156 L62 157.6 L60.6 156Z" fill="url(#e5bGold)" stroke="${OL}" stroke-width="1.1"/>
  <path d="M50.4 104 Q62 106.6 73.6 104 L73.8 107.6 Q62 110.2 50.2 107.6Z" fill="url(#e5bGold)" stroke="${OL}" stroke-width="1.1"/></g>
${head}
${flames}
${armR}${armL}
</g>`;
SPEC_ART.elemental = sv(body, defs); try { SPEC_ART_BASE.elemental = SPEC_ART.elemental; } catch(e){}
try { SVG.mage = SPEC_ART.elemental; } catch(e){}
})();

/* ---------- Ruhe-Moment: hebt Blitz und Stab, der Blitz zuckt zweimal auf, die Stabflamme und die Krone lodern, Frost glitzert am Stabkopf ---------- */
IDLE.elemental = function(h){
  const aL = a3Q(h, '.e5b-armL'), aR = a3Q(h, '.e5b-armR'), bo = a3Q(h, '.e5b-bolt'), sf = a3Q(h, '.e5b-sflw'), fw = a3Q(h, '.e5b-flw'); if(!aL || !aR) return null;
  const D = 2400;
  a3An(aL, 51, 78, [{transform:'none'}, {transform:'rotate(8deg) translateY(-3px)', offset:.25}, {transform:'rotate(8deg) translateY(-3px)', offset:.7}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  a3An(aR, 73, 78, [{transform:'none'}, {transform:'translateY(-4px)', offset:.25}, {transform:'translateY(-4px)', offset:.7}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  if(bo) bo.animate([{filter:'none'}, {filter:'none', offset:.3}, {filter:'brightness(1.6) drop-shadow(0 0 3px #ffe94a)', offset:.34}, {filter:'none', offset:.4}, {filter:'brightness(1.6) drop-shadow(0 0 3px #ffe94a)', offset:.46}, {filter:'none', offset:.56}, {filter:'none'}], D);
  if(sf) a3An(sf, 93, 33, [{transform:'none'}, {transform:'scale(1.25,1.45)', offset:.4}, {transform:'scale(1.15,1.3)', offset:.65}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  if(fw) a3An(fw, 62, 42, [{transform:'none'}, {transform:'scale(1.08,1.16)', offset:.45}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  a3Later(h, D * .34, () => { const p = a3Pos(h, 32, 53); AX.sparks(h, ['#fff6b0', '#ffe94a'], 5, {dx:p.dx, dy:p.dy, dist:14, sz:2.4, shape:'glint', dur:460}); });
  a3Later(h, D * .4, () => { const p = a3Pos(h, 93, 30); AX.sparks(h, ['#e8fbff', '#9ff0ff'], 5, {dx:p.dx, dy:p.dy, dist:13, sz:2.4, shape:'glint', dur:560}); });
  return 'sparkle'; };

/* ---------- Tod: der Blitz entlädt sich in den Boden, Eisseite und Eisstab zerspringen, Stabflamme und Krone erlöschen zu Rauch, der Mantel sinkt zu einem Haufen, die Krone fällt darauf ---------- */
DEATH_STYLE.elemental = 'a5elemB';
{ const OL = E5B.OL, TI = .55, TC = .7, LAND = 1.35;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, P = (x, y) => a3P(x, y);
  const defs = `<defs>${E5B.grads('e5bD')}<linearGradient id="e5bDIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#6ab8e8"/></linearGradient></defs>`;
  let shards = '';
  for(let i = 0; i < 15; i++){ const [x, y] = P(64 + rnd(i, 1) * 32, (i % 4 === 1 ? 30 : 74) + rnd(i, 2) * 80), dx = 6 + rnd(i, 3) * 24, gy = 164 + rnd(i, 4) * 6, peak = -10 - rnd(i, 5) * 16, r = (rnd(i, 6) - .5) * 400, s = .6 + rnd(i, 7) * .8, d = .55 + rnd(i, 8) * .3, keep = i % 3 === 0;
    shards += `<g opacity="0">${a3Smil('opacity', keep ? '0;1;1' : '0;1;1;0', keep ? .02 : d + .25, TI, keep ? '' : ` keyTimes="0;.04;.75;1"`)}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      ${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${(x + dx * .5).toFixed(1)} ${(y + peak).toFixed(1)};${(x + dx).toFixed(1)} ${gy.toFixed(1)}`, d, TI, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}
      <g transform="scale(${s.toFixed(2)})"><path d="M0 -4 L2.6 1 L.4 4 L-2.4 1.6Z" fill="url(#e5bDIce)" stroke="${OL}" stroke-width=".8" stroke-linejoin="round">${a3SmilT('rotate', `0;${r.toFixed(0)}`, d, TI)}</path></g></g></g>`; }
  const [fx, fy] = P(78, 112);
  const frost = [0, 1, 2, 3].map(i => `<circle cx="${(fx + (rnd(i, 9) - .5) * 16).toFixed(0)}" cy="${(fy + (rnd(i, 10) - .5) * 44).toFixed(0)}" r="3" fill="#e2f6ff" opacity="0">${a3Smil('r', '3;13', .8, TI)}${a3Smil('opacity', '0;.5;0', .8, TI, ' keyTimes="0;.15;1"')}</circle>`).join('');
  const zap = (pts, b) => `<path d="M${pts.map(p => P(...p).join(' ')).join(' L')}" stroke="#fffbe0" stroke-width="1.5" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffd23a)">${a3Smil('opacity', '0;1;.1;1;0', .32, b, ' keyTimes="0;.1;.35;.5;1"')}</path>`;
  const zaps = zap([[30, 60], [24, 92], [30, 94], [22, 158]], .12) + zap([[34, 50], [26, 74], [31, 75], [27, 100]], .22) + zap([[48, 116], [42, 130], [47, 132], [38, 158]], .28) + zap([[44, 96], [34, 112], [39, 114], [30, 130]], .4) + zap([[54, 128], [50, 144], [55, 145], [51, 160]], .5);
  const motes = [...Array(9)].map((_, i) => { const [x, y] = P(34 + rnd(i, 11) * 26, 80 + rnd(i, 12) * 70), b = .45 + rnd(i, 13) * .5;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.3" fill="#fff07a" opacity="0">${a3Smil('opacity', '0;1;0', .9, b)}${a3SmilT('translate', `0 0;${((rnd(i, 14) - .5) * 16).toFixed(0)} -30`, .9, b)}</circle>`; }).join('');
  /* Feuerball: sinkt, wird kleiner und verpufft in einem Rauchwölkchen */
  const [bx, by] = P(93, 22);
  const ballSmoke = [0, 1, 2].map(i => `<circle cx="${bx + (i - 1) * 4}" cy="${by + 8}" r="2" fill="#5a5a66" opacity="0">${a3Smil('r', '2;8', 1, .6 + i * .08)}${a3Smil('opacity', '0;.5;0', 1, .6 + i * .08, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${(i - 1) * 4} -18`, 1, .6 + i * .08)}</circle>`).join('');
  const [cx0, cy0] = P(62, 44), [cx1, cy1] = P(66, 150), fall = LAND - TC, fdur = fall + .35, fk = (fall / fdur).toFixed(2);
  const smoke = [...Array(9)].map((_, i) => { const b = TC - .3 + rnd(i, 15) * .4, d = 1 + rnd(i, 16) * .6, r1 = 6 + rnd(i, 17) * 7;
    return `<circle cx="${(cx0 + (rnd(i, 18) - .5) * 18).toFixed(1)}" cy="${(cy0 - 10 - rnd(i, 19) * 16).toFixed(1)}" r="2" fill="${i % 2 ? '#4a4a56' : '#6a6a78'}" opacity="0">${a3Smil('r', `2;${r1.toFixed(1)}`, d, b)}${a3Smil('opacity', '0;.55;0', d, b, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${((rnd(i, 20) - .5) * 14).toFixed(0)} ${(-14 - rnd(i, 21) * 16).toFixed(0)}`, d, b)}</circle>`; }).join('');
  const wisp = `<g opacity="0">${a3Smil('opacity', '0;.45', .6, LAND + .3)}<path d="M0 0 Q-3 -6 0 -12 Q3 -18 0 -24" stroke="#8a8a98" stroke-width="1.8" fill="none" stroke-linecap="round" transform="translate(${cx1} ${cy1 - 6})"><animateTransform attributeName="transform" type="translate" values="${cx1} ${cy1 - 6};${cx1 + 1} ${cy1 - 8};${cx1} ${cy1 - 6}" dur="2.4s" begin="${LAND + .3}s" repeatCount="indefinite"/></path></g>`;
  const crownFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, TC)}<g transform="translate(${cx0} ${cy0})">${a3SmilT('translate', `${cx0} ${cy0};${cx0 + 1} ${cy0 - 2};${cx1} ${cy1};${cx1 + 1} ${cy1 - 2.5};${cx1} ${cy1}`, fdur, TC, ` keyTimes="0;.14;${fk};.86;1" calcMode="spline" keySplines=".2 .6 .4 1;.5 0 .9 .4;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;-6;24;16;20', fdur, TC, ` keyTimes="0;.14;${fk};.86;1"`)}<g transform="translate(-62 -44)">${E5B.crown('e5bD')}</g><circle r="1.2" fill="#ff9a2a" opacity="0">${a3Smil('opacity', '0;1;0', .7, LAND + .1)}</circle></g></g></g>`;
  const [px, py] = P(62, 158), pile = `<g transform="translate(${px} ${py})"><g transform="scale(0)">${a3SmilT('scale', '1 0;1.05 1.1;1 1', .5, .55, ' keyTimes="0;.7;1"')}
      <path d="M-30 0 Q-28 -8 -18 -9 Q-10 -15 0 -12 Q10 -16 18 -9 Q29 -8 30 0 Q0 4 -30 0Z" fill="#26234a" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-20 -6 Q-10 -10 -2 -8 M6 -9 Q14 -11 22 -5" stroke="#4a4688" stroke-width="1" fill="none"/><path d="M-27 -1 Q0 2 27 -1" stroke="#e2ac36" stroke-width="1" fill="none" opacity=".7"/></g></g>`;
  DEATH_PROPS.a5elemB = {b:`<ellipse cx="75" cy="166" rx="40" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;.1" dur=".6s" begin=".9s" fill="freeze"/></ellipse>`,
    f:`${defs}${frost}${zaps}${motes}${ballSmoke}${smoke}${pile}${shards}${crownFall}${wisp}`};
}
