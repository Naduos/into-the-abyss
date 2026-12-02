/* === ENTWURF (nicht eingehängt): Elemental Mage (intern elemental) als Sturmkönig ===
   Robe links Blitz (gelb), rechts Eis, Flammenkrone; linke Hand Blitzkugel, rechte Hand Eiskristall.
   Alte Klassen el-crown / el-crown-fl / el-bolt / el-robe / el-frost / el-pauldron bleiben erhalten, damit elCastFx weiter greift.
   Braucht A3 (art3/lib.js) und a3*-Helfer (art3/anim.js). */
const E4 = (() => {
  const OL = '#0a0a12';
  /* Flammenzunge: Fuß bei (0,0), Spitze nach oben, Höhe h, Breite w */
  const tongue = (h, w, lean = 0) => `M${-w / 2} 0 C${-w * .62} ${-h * .3} ${lean - w * .34} ${-h * .55} ${lean} ${-h} C${lean + w * .14} ${-h * .62} ${w * .62} ${-h * .42} ${w / 2} 0 Q0 ${h * .08} ${-w / 2} 0Z`;
  const flameDefs = id => `<radialGradient id="${id}F1" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#ffd23a"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#d8300e"/></radialGradient>
    <radialGradient id="${id}F2" cx=".5" cy=".9" r=".85"><stop offset="0" stop-color="#fff6c0"/><stop offset=".5" stop-color="#ffd84a"/><stop offset="1" stop-color="#ff9a24"/></radialGradient>`;
  /* Krone (ohne Flammen), Mittelpunkt Kopf oben (62,47) */
  const crown = id => `<path d="M48.5 51 L48 43.5 L51.5 37.5 L54.5 43 L58 34 L62 41.5 L66 34 L69.5 43 L72.5 37.5 L76 43.5 L75.5 51 Q62 54 48.5 51Z" fill="url(#${id}Gold)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M49 47.5 Q62 50 75 47.5" stroke="#8a5a10" stroke-width="1.2" fill="none"/>
    <path d="M62 44.6 L64.2 47.6 L62 50.6 L59.8 47.6Z" fill="#ff5a1e" stroke="${OL}" stroke-width="1"/><circle cx="53.6" cy="48.4" r="1.6" fill="#ffe23a" stroke="${OL}" stroke-width=".8"/><circle cx="70.4" cy="48.4" r="1.6" fill="#7fe4ff" stroke="${OL}" stroke-width=".8"/>
    <path d="M51 44.5 Q53 43.6 55 44.2" stroke="#fff6cc" stroke-width=".9" fill="none" opacity=".6" stroke-linecap="round"/>`;
  const goldDefs = id => `<linearGradient id="${id}Gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe78a"/><stop offset=".55" stop-color="#e8b030"/><stop offset="1" stop-color="#a06a12"/></linearGradient>`;
  /* Eiskristall: Mittelpunkt (0,0) */
  const crystal = id => `<path d="M0 -13 L5.5 -4 L4.5 8 L0 13 L-4.5 8 L-5.5 -4Z" fill="url(#${id}Cry)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M0 -13 L0 13 M-5.5 -4 L0 -1 L5.5 -4 M-4.5 8 L0 5 L4.5 8" stroke="#2a78b4" stroke-width=".8" fill="none" opacity=".75"/>
    <path d="M-2.6 -6 L-1.4 -9.4" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>`;
  const cryDefs = id => `<linearGradient id="${id}Cry" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#a6ecff"/><stop offset="1" stop-color="#3a96d8"/></linearGradient>`;
  return {OL, tongue, flameDefs, crown, goldDefs, crystal, cryDefs};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, tongue} = E4;
const SKIN = '#e8b896', HAIR = 'url(#e4Hair)';
const defs = lg('e4Yel', '#fff27e', '#e0a012') + lg('e4YelD', '#f0c22a', '#b8780a') + lg('e4Ice', '#eafcff', '#62b8ea') + lg('e4IceD', '#a8e4fa', '#3a8ccc') +
  lg('e4Hair', '#ffffff', '#c4ccd8') + E4.goldDefs('e4') + E4.cryDefs('e4') + E4.flameDefs('e4') +
  `<radialGradient id="e4Orb" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fffef0"/><stop offset=".4" stop-color="#fff07a"/><stop offset="1" stop-color="#e8a010"/></radialGradient>
  <radialGradient id="e4GlowY"><stop offset="0" stop-color="#ffe94a" stop-opacity=".5"/><stop offset=".6" stop-color="#ffe94a" stop-opacity=".14"/><stop offset="1" stop-color="#ffe94a" stop-opacity="0"/></radialGradient>
  <radialGradient id="e4GlowB"><stop offset="0" stop-color="#9ff0ff" stop-opacity=".5"/><stop offset=".6" stop-color="#9ff0ff" stop-opacity=".14"/><stop offset="1" stop-color="#9ff0ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="e4GlowF" cx=".5" cy=".7"><stop offset="0" stop-color="#ffb43a" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>`;
/* Blitz-Zickzack als Streifen auf der gelben Robe (statisch) + Leuchtkopie (el-bolt, normal unsichtbar) */
const zz = ['M52 86 L47 98 L52 99.5 L45 114', 'M47 120 L41 132 L46 133 L37 150', 'M57 116 L54 126 L58 127 L53 140'];
const bolts = zz.map(d => `<path d="${d}" stroke="#9a5a06" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#fffbe0" stroke-width="1.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('') +
  zz.map(d => `<path class="el-bolt" d="${d}" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffe94a)"/>`).join('');
/* Eisfacetten auf der rechten Robenhälfte */
const facets = `<path d="M64 84 L74 82 L70 98Z M66 104 L78 100 L76 118 L66 116Z M70 124 L84 120 L88 142 L74 140Z M64 132 L70 128 L72 146 L64 150Z" fill="#c8f2ff" opacity=".55"/>
  <path d="M72 100 L80 98 L82 112Z M80 126 L90 132 L92 150 L84 146Z" fill="#3a8ccc" opacity=".35"/>
  <path d="M64 84 L74 82 L70 98 M66 104 L78 100 L76 118 L66 116 M70 124 L84 120 L88 142 L74 140 M64 132 L70 128 L72 146" stroke="#2a6a9e" stroke-width=".8" fill="none" opacity=".7"/>`;
const hemL = 'L34 157 L37.5 151 L42 158 L46 152 L50.5 158.5 L54.5 152.5 L58.5 157.5 L62 153';
const robeL = `M62 77 Q50 76 45.5 82 Q41 112 30 152 ${hemL} Z`, robeR = 'M62 77 Q74 76 78.5 82 Q83 112 96 151 L93 159 L89 152.5 L85.5 161 L81 153 L77 160 L73 153.5 L69 161 L65.5 153 L62 156 Z';
/* Arme: linker Arm (Blitz) hebt die Kugel seitlich, rechter Arm (Eis) hält den Kristall seitlich */
const armL = `<g class="e4-armL"><path d="M48 84 Q38 90 31 94" stroke="${OL}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M48 84 Q38 90 31 94" stroke="url(#e4YelD)" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M35 87 L23.5 92 L28 103 L38 97Z" fill="url(#e4Yel)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M26 95 L35 91" stroke="#9a5a06" stroke-width="1" opacity=".7"/>
  <circle cx="27" cy="93" r="4.6" fill="${SKIN}" stroke="${OL}" stroke-width="1.4"/><path d="M23.5 91 Q24 88.6 26.4 88.4" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
const armR = `<g class="e4-armR"><path d="M76 84 Q86 90 93 94" stroke="${OL}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M76 84 Q86 90 93 94" stroke="url(#e4IceD)" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M89 87 L100.5 92 L96 103 L86 97Z" fill="url(#e4Ice)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M96 103 L95 107.5 L93.5 102.6 M91 101 L89.6 105 L88.8 100.2" stroke="${OL}" stroke-width="1.2" fill="#d8f6ff" stroke-linejoin="round"/>
  <circle cx="97" cy="93" r="4.6" fill="${SKIN}" stroke="${OL}" stroke-width="1.4"/><path d="M100.5 91 Q100 88.6 97.6 88.4" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
/* Blitzkugel über der linken Hand */
const sparkArm = (a, l) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), p = (k, o) => `${(c * k - s * o).toFixed(1)} ${(s * k + c * o).toFixed(1)}`;
  return `M${p(6, 0)} L${p(6 + l * .4, 1.6)} L${p(6 + l * .6, -1.4)} L${p(6 + l, .4)}`; };
const orbL = `<g class="e4-orbL"><g class="e4-orbLin" transform="translate(23 79)">
  <circle r="12" fill="url(#e4GlowY)"/>
  <g class="e4-sparks">${[[-150, 7], [-40, 8], [20, 6], [100, 7], [200, 6]].map(([a, l]) => `<path d="${sparkArm(a, l)}" stroke="#fff6b0" stroke-width="1.3" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 1.5px #ffd23a)"/>`).join('')}</g>
  <circle r="6.2" fill="url(#e4Orb)" stroke="${OL}" stroke-width="1.8"/>
  <path d="M-1.6 -3.6 L1 -.6 L-1 .4 L1.8 3.6" stroke="#b86a00" stroke-width="1.2" fill="none" stroke-linejoin="round"/>
  <circle cx="-2.4" cy="-2.6" r="1" fill="#fff" opacity=".7"/></g>
  <path class="e4-arc" d="M24.6 86 L26 88 L24.2 89 L26 91" stroke="#fff6b0" stroke-width="1.1" fill="none" style="filter:drop-shadow(0 0 1.5px #ffd23a)"/></g>`;
/* Eiskristall über der rechten Hand, schwebt */
const orbR = `<g class="e4-orbR"><g class="e4-orbRin" transform="translate(99 77)">
  <circle r="13" fill="url(#e4GlowB)"/><g class="e4-cry">${E4.crystal('e4')}</g>
  <path d="M-9 6 l1.6 0 M-8.2 5.2 l0 1.6 M8 -7 l1.6 0 M8.8 -7.8 l0 1.6" stroke="#e8fbff" stroke-width=".9" opacity=".8"/></g></g>`;
/* Flammenkrone */
const flames = `<g class="e4-flw"><g class="el-crown-fl e4-flames" transform="translate(62 45)">
  <ellipse cx="0" cy="-10" rx="20" ry="16" fill="url(#e4GlowF)"/>
  <g class="e4-flB"><path d="${tongue(17, 9, -6)}" transform="translate(-11 0)" fill="url(#e4F1)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="${tongue(17, 9, 6)}" transform="translate(11 0)" fill="url(#e4F1)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/></g>
  <g class="e4-flM"><path d="${tongue(24, 11, -3)}" transform="translate(-5 0)" fill="url(#e4F1)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="${tongue(24, 11, 3)}" transform="translate(5 0)" fill="url(#e4F1)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="${tongue(31, 13, 1)}" fill="url(#e4F1)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/></g>
  <g class="e4-flI"><path d="${tongue(19, 7, 1)}" transform="translate(0 -1)" fill="url(#e4F2)"/><path d="${tongue(12, 5, -2)}" transform="translate(-7 -1)" fill="url(#e4F2)"/><path d="${tongue(12, 5, 2)}" transform="translate(7 -1)" fill="url(#e4F2)"/></g>
</g>`;
const head = `<g class="e4-head">
  <ellipse cx="62" cy="60" rx="13.5" ry="15" fill="${SKIN}" stroke="${OL}" stroke-width="2"/>
  <path d="M49 56 Q50 47 62 46 Q74 47 75 56 Q70 52 62 52 Q54 52 49 56Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.4"/>
  <path d="M51.5 56.5 L59.5 59 M72.5 56.5 L64.5 59" stroke="#d8dee8" stroke-width="3" stroke-linecap="round"/><path d="M51.5 56.5 L59.5 59 M72.5 56.5 L64.5 59" stroke="${OL}" stroke-width="1" stroke-linecap="round" opacity=".5"/>
  <ellipse class="e4-eyeL" cx="56" cy="61.6" rx="2.4" ry="1.7" fill="#ffe94a" style="filter:drop-shadow(0 0 1.6px #ffd23a)"/><ellipse class="e4-eyeR" cx="68" cy="61.6" rx="2.4" ry="1.7" fill="#9ff0ff" style="filter:drop-shadow(0 0 1.6px #6fdcff)"/>
  <path d="M62 62 Q60.6 66 62.8 67" stroke="#b8805e" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <path class="e4-beard" d="M50 66 Q51 74 55 78 Q57 86 62 94 Q67 86 69 78 Q73 74 74 66 Q70 72 66 71 Q62 73 58 71 Q54 72 50 66Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M55 70 Q58 68.5 62 70 Q66 68.5 69 70 Q66 72.5 62 71.4 Q58 72.5 55 70Z" fill="#eef2f8" stroke="${OL}" stroke-width="1.2"/>
  <path d="M59 77 L61 88 M65 77 L63 87" stroke="#aab4c4" stroke-width=".9" fill="none"/>
  <g class="el-crown e4-crown">${E4.crown('e4')}</g>
</g>`;
const body = `${shadow(40)}
<g class="e4-body">
<path class="e4-hairB" d="M48 52 Q42 66 40 80 Q38 88 44 90 Q48 86 50 80 Q50 70 51 60Z M76 52 Q82 66 84 80 Q86 88 80 90 Q76 86 74 80 Q74 70 73 60Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
<g class="e4-ltSide"><path class="el-robe" d="${robeL}" fill="url(#e4Yel)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M45 84 Q41 112 32 150 L36 150 Q44 114 48 86Z" fill="#c8860a" opacity=".45"/>${bolts}</g>
<g class="e4-iceSide"><path class="el-frost" d="${robeR}" fill="url(#e4Ice)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>${facets}</g>
<g class="e4-mid"><path d="M59.8 78 H64.2 V154 L62 156 L59.8 154Z" fill="url(#e4Gold)" stroke="${OL}" stroke-width="1.4"/>
<path d="M45 105 Q62 108 79 105 L79.6 112 Q62 115 44.4 112Z" fill="#2a2240" stroke="${OL}" stroke-width="1.6"/>
<path d="M62 104.6 L66 108.8 L62 113 L58 108.8Z" fill="#ff7a1a" stroke="${OL}" stroke-width="1.3"/><path d="M60.8 107.4 L62 106.2" stroke="#ffe0a0" stroke-width=".9" stroke-linecap="round"/></g>
${armL}${armR}
<g class="el-pauldron e4-pauL"><path d="M35 84 Q36 75 46 74 Q55 74 56 81 Q50 87 35 84Z" fill="url(#e4Yel)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M39 77 L32 67.5 L37 68 L32.5 58 L44.5 71.5 L39.5 71 L44 76Z" fill="#fff07a" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M39 80 Q45 77 52 78.6" stroke="#9a5a06" stroke-width="1" fill="none"/></g>
<g class="el-pauldron e4-pauR"><path d="M68 81 Q69 74 78 74 Q88 75 89 84 Q78 87 68 81Z" fill="url(#e4Ice)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M75 75 L78.5 56 L83 74Z M81 76 L91.5 60 L89 78Z M70.5 76 L69.5 64 L74.5 75Z" fill="url(#e4Cry)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M78.4 61 L79.4 69" stroke="#fff" stroke-width=".8" opacity=".55"/></g>
${head}
${flames}
${orbL}${orbR}
</g>`;
SPEC_ART.elemental = sv(body, defs); try { SPEC_ART_BASE.elemental = SPEC_ART.elemental; } catch(e){}
try { SVG.mage = SPEC_ART.elemental; } catch(e){}
})();

/* ---------- Ruhe-Moment: Blitzkugel, Eiskristall und ein Flammenball aus der Krone kreisen einmal zwischen den Händen und kehren zurück ---------- */
IDLE.elemental = function(h){
  const oL = a3Q(h, '.e4-orbL'), oR = a3Q(h, '.e4-orbR'), fl = a3Q(h, '.e4-flw'); if(!oL || !oR) return null;
  const D = 2800, CX = 62, CY = 100, RX = 33, RY = 9, N = 18, t0 = .16, t1 = .82;
  /* Kreisbahn (vorn, flach); jedes Element startet um 120° versetzt */
  const path = (hx, hy, a0, k0) => { const kf = [{transform:'none', offset:0}];
    for(let i = 0; i <= N; i++){ const u = i / N, a = a0 + u * Math.PI * 2, x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY, s = .82 + Math.sin(a) * .1;
      kf.push({transform:`translate(${(x - hx).toFixed(1)}px,${(y - hy).toFixed(1)}px) scale(${(s * k0).toFixed(2)})`, offset:+(t0 + (t1 - t0) * u).toFixed(3)}); }
    kf.push({transform:'none', offset:1}); return kf; };
  a3An(oL, 26, 80, path(26, 80, Math.PI, 1), {duration:D, easing:'ease-in-out'});
  a3An(oR, 99, 77, path(99, 77, Math.PI * 1.667, 1), {duration:D, easing:'ease-in-out'});
  /* Flammenball: löst sich aus der Krone, kreist mit und kehrt in die Krone zurück */
  const fb = a3Add(h, `<g class="e4-fball" transform="translate(62 30)"><circle r="8" fill="#ffb43a" opacity=".3"/><path d="${E4.tongue(14, 11, 1)}" transform="translate(0 6)" fill="#ff7a1a" stroke="${E4.OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="${E4.tongue(9, 6, 0)}" transform="translate(0 5.4)" fill="#ffd84a"/><path d="${E4.tongue(5, 3, 0)}" transform="translate(0 5)" fill="#fff6c0"/></g>`, 'e4-idleF');
  if(fb){ const g = fb.firstElementChild || fb; const kf = path(62, 30, Math.PI * .333, 1).map((k, i, arr) => i === 0 || i === arr.length - 1 ? Object.assign({}, k, {transform:'scale(.3)', opacity:0}) : Object.assign({}, k, {opacity:1}));
    a3An(fb, 62, 30, kf, {duration:D, easing:'ease-in-out'}); a3Kill(fb, D + 60); }
  if(fl) a3An(fl, 62, 45, [{transform:'none'}, {transform:'scale(1.12,1.22)', offset:.1}, {transform:'scale(.92,.86)', offset:.22}, {transform:'scale(.96,.9)', offset:.78}, {transform:'scale(1.1,1.18)', offset:.9}, {transform:'none'}], D);
  /* Hände folgen leicht */
  const aL = a3Q(h, '.e4-armL'), aR = a3Q(h, '.e4-armR');
  a3An(aL, 48, 84, [{transform:'none'}, {transform:'rotate(-10deg)', offset:.16}, {transform:'rotate(-6deg)', offset:.5}, {transform:'rotate(-10deg)', offset:.82}, {transform:'none'}], D);
  a3An(aR, 76, 84, [{transform:'none'}, {transform:'rotate(10deg)', offset:.16}, {transform:'rotate(6deg)', offset:.5}, {transform:'rotate(10deg)', offset:.82}, {transform:'none'}], D);
  a3Later(h, D * .84, () => { const p = a3Pos(h, 62, 100); AX.sparks(h, ['#fff6b0', '#bff2ff', '#ffb43a'], 5, {dx:p.dx, dy:p.dy, dist:16, sz:2.5, shape:'glint', dur:520}); });
  return 'sparkle'; };

/* ---------- Tod: Eisseite zersplittert, Blitzseite entlädt sich, Krone erlischt zu Rauch und fällt ---------- */
DEATH_STYLE.elemental = 'a4elem';
{ const OL = E4.OL, TI = .55, TC = .7, LAND = 1.35;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const P = (x, y) => a3P(x, y);
  const defs = `<defs>${E4.goldDefs('e4D')}${E4.cryDefs('e4D')}<linearGradient id="e4DIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#5ab4e8"/></linearGradient></defs>`;
  /* Eissplitter: fliegen aus der rechten Robenhälfte, ein paar bleiben liegen */
  let shards = '';
  for(let i = 0; i < 14; i++){ const [x, y] = P(66 + rnd(i, 1) * 28, 82 + rnd(i, 2) * 70), dx = 8 + rnd(i, 3) * 26, gy = 164 + rnd(i, 4) * 6, peak = -10 - rnd(i, 5) * 16, r = (rnd(i, 6) - .5) * 400, s = .7 + rnd(i, 7) * .9, d = .55 + rnd(i, 8) * .3, keep = i % 3 === 0;
    shards += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="0">${a3Smil('opacity', keep ? '0;1;1' : '0;1;1;0', keep ? .02 : d + .25, TI, keep ? '' : ` keyTimes="0;.04;.75;1"`)}
      ${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${(x + dx * .5).toFixed(1)} ${(y + peak).toFixed(1)};${(x + dx).toFixed(1)} ${(keep ? gy : gy).toFixed(1)}`, d, TI, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}
      <g transform="scale(${s.toFixed(2)})"><path d="M0 -4 L2.6 1 L.4 4 L-2.4 1.6Z" fill="url(#e4DIce)" stroke="${OL}" stroke-width=".9" stroke-linejoin="round">${a3SmilT('rotate', `0;${r.toFixed(0)}`, d, TI)}</path></g></g>`; }
  /* Frostpuff beim Zerspringen */
  const [fx, fy] = P(80, 112);
  const frost = [0, 1, 2, 3].map(i => `<circle cx="${(fx + (rnd(i, 9) - .5) * 18).toFixed(0)}" cy="${(fy + (rnd(i, 10) - .5) * 40).toFixed(0)}" r="3" fill="#dff6ff" opacity="0">${a3Smil('r', '3;14', .8, TI)}${a3Smil('opacity', '0;.55;0', .8, TI, ' keyTimes="0;.15;1"')}</circle>`).join('');
  /* Entladung der Blitzseite: Zickzacks zucken nach außen und in den Boden, dann Funken nach oben */
  const zap = (pts, b) => `<path d="M${pts.map(p => P(...p).join(' ')).join(' L')}" stroke="#fffbe0" stroke-width="1.6" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffd23a)">${a3Smil('opacity', '0;1;.1;1;0', .32, b, ' keyTimes="0;.1;.35;.5;1"')}</path>`;
  const zaps = zap([[44, 92], [36, 104], [41, 106], [30, 122]], .2) + zap([[48, 120], [40, 134], [46, 136], [36, 158]], .3) + zap([[40, 100], [28, 108], [32, 112], [18, 116]], .42) + zap([[52, 130], [48, 146], [53, 147], [49, 160]], .5);
  const motes = [...Array(9)].map((_, i) => { const [x, y] = P(34 + rnd(i, 11) * 26, 84 + rnd(i, 12) * 66), b = .5 + rnd(i, 13) * .5;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.4" fill="#fff07a" opacity="0">${a3Smil('opacity', '0;1;0', .9, b)}${a3SmilT('translate', `0 0;${((rnd(i, 14) - .5) * 16).toFixed(0)} -30`, .9, b)}</circle>`; }).join('');
  /* Krone: Flammen erlöschen (Rauch), Krone fällt, schlägt auf, kippelt und bleibt liegen; ein dünner Rauchfaden steigt weiter */
  const [cx0, cy0] = P(62, 47), [cx1, cy1] = P(70, 158), fall = LAND - TC, fdur = fall + .35, fk = (fall / fdur).toFixed(2);
  const smoke = [...Array(8)].map((_, i) => { const b = TC - .25 + rnd(i, 15) * .4, d = 1 + rnd(i, 16) * .6, r1 = 6 + rnd(i, 17) * 6;
    return `<circle cx="${(cx0 + (rnd(i, 18) - .5) * 16).toFixed(1)}" cy="${(cy0 - 8 - rnd(i, 19) * 12).toFixed(1)}" r="2" fill="${i % 2 ? '#4a4a56' : '#6a6a78'}" opacity="0">${a3Smil('r', `2;${r1.toFixed(1)}`, d, b)}${a3Smil('opacity', '0;.6;0', d, b, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${((rnd(i, 20) - .5) * 14).toFixed(0)} ${(-14 - rnd(i, 21) * 16).toFixed(0)}`, d, b)}</circle>`; }).join('');
  const wisp = `<path d="M0 0 Q-3 -6 0 -12 Q3 -18 0 -24" stroke="#8a8a98" stroke-width="2" fill="none" stroke-linecap="round" opacity="0" transform="translate(${cx1} ${cy1 - 6})">${a3Smil('opacity', '0;.45', .6, LAND + .3)}<animateTransform attributeName="transform" type="translate" values="${cx1} ${cy1 - 6};${cx1 + 1} ${cy1 - 8};${cx1} ${cy1 - 6}" dur="2.4s" begin="${LAND + .3}s" repeatCount="indefinite"/></path>`;
  const ember = `<circle cx="0" cy="0" r="1.2" fill="#ff9a2a" opacity="0">${a3Smil('opacity', '0;1;0', .7, LAND + .1)}</circle>`;
  const crownFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, TC)}<g transform="translate(${cx0} ${cy0})">${a3SmilT('translate', `${cx0} ${cy0};${cx0 + 1} ${cy0 - 2};${cx1} ${cy1};${cx1 + 1} ${cy1 - 2.5};${cx1} ${cy1}`, fdur, TC, ` keyTimes="0;.14;${fk};.86;1" calcMode="spline" keySplines=".2 .6 .4 1;.5 0 .9 .4;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', `0;-6;24;16;20`, fdur, TC, ` keyTimes="0;.14;${fk};.86;1"`)}<g transform="translate(-62 -47)">${E4.crown('e4D')}</g>${ember}</g></g></g>`;
  const glints = [[60, 160], [84, 165]].map(([x, y], i) => `<path d="M${x} ${y - 3} L${x + 1} ${y} L${x} ${y + 3} L${x - 1} ${y}Z" fill="#fff" opacity="0">${a3Smil('opacity', '0;.8;0', .5, LAND + .5 + i * .4)}</path>`).join('');
  DEATH_PROPS.a4elem = {b:`<ellipse cx="75" cy="166" rx="44" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;.12" dur=".6s" begin=".9s" fill="freeze"/></ellipse>`,
    f:`${defs}${frost}${zaps}${motes}${smoke}${shards}${crownFall}${wisp}${glints}`};
}
