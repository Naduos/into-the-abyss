/* === ENTWURF v2 A (nicht eingehängt): Elemental Mage (intern elemental) – schlanker Sturmkönig, beschwört mit beiden Händen ===
   Robe links Gold/Blitz, rechts Eis, klare Mittelnaht; große Flammenkrone; linke Hand Blitzbündel, rechte Hand Eiskristalle, dazwischen schwebt ein Feuerball.
   Alte Klassen el-crown / el-crown-fl / el-bolt / el-robe / el-frost / el-pauldron bleiben, damit elCastFx greift. Braucht A3 (art3/lib.js) und a3*-Helfer (art3/anim.js). */
const E5A = (() => {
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
const {sv, lg, shadow} = A3, {OL, tongue} = E5A;
const SKIN = '#f0c8a6', HAIR = 'url(#e5aHair)';
const defs = lg('e5aYel', '#ffe680', '#c8901a') + lg('e5aYelS', '#e8b440', '#9a6610') + lg('e5aIce', '#f2fcff', '#88c6ec') + lg('e5aIceS', '#c4e8fa', '#5a9ccc') + lg('e5aHair', '#ffffff', '#c2cad6') + E5A.grads('e5a') +
  `<radialGradient id="e5aGlowY"><stop offset="0" stop-color="#ffe94a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe94a" stop-opacity="0"/></radialGradient>
   <radialGradient id="e5aGlowB"><stop offset="0" stop-color="#a8f0ff" stop-opacity=".45"/><stop offset="1" stop-color="#a8f0ff" stop-opacity="0"/></radialGradient>
   <radialGradient id="e5aGlowF" cx=".5" cy=".75"><stop offset="0" stop-color="#ffb43a" stop-opacity=".4"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>`;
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
const collar = `<g class="el-pauldron e5a-colL"><path d="M57 76 L47.5 69 L50.4 66.4 L42 54 L52.4 62.4 L54.6 59.6 L58.4 74Z" fill="url(#e5aYel)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M47 59 L52 64.6" stroke="#fff4c0" stroke-width=".8" opacity=".7"/></g>
  <g class="el-pauldron e5a-colR"><path d="M68 76 L77 70 L79 58 L83 50 L82.6 62 L87 56 L80.6 73 L66 75Z" fill="url(#e5aCry)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M79 60 L78 68 M83 52 L81 62" stroke="#3a7ab0" stroke-width=".7"/></g>`;
/* Arme: schlank, Glockenärmel, offene Hände */
const arm = (side) => { const L = side < 0, sh = L ? 51 : 73, x1 = L ? 44 : 80, hx = L ? 35 : 89, fill = L ? 'url(#e5aYelS)' : 'url(#e5aIceS)', cuff = L ? 'url(#e5aYel)' : 'url(#e5aIce)';
  const d = `M${sh} 78 Q${x1} 88 ${hx + (L ? 4 : -4)} 101`;
  const cf = L ? `M44.5 95 L33 101.5 L37.6 108 L46 101Z` : `M79.5 95 L91 101.5 L86.4 108 L78 101Z`;
  const tips = L ? `<path d="M34 102.5 L31.4 106 L35.6 105 Z M37 106 L36.4 110 L39.4 106.4Z" fill="url(#e5aYel)" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/>`
                 : `<path d="M88 105.4 L88.6 111 L86.2 106.6Z M84.8 107.4 L84.6 111.6 L83 107.6Z" fill="#e2f8ff" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/>`;
  return `<g class="e5a-arm${L ? 'L' : 'R'}"><path d="${d}" stroke="${OL}" stroke-width="9.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${fill}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="${cf}" fill="${cuff}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>${tips}
    <ellipse cx="${hx}" cy="104" rx="4.2" ry="3.4" fill="${SKIN}" stroke="${OL}" stroke-width="1.2"/><path d="M${hx + (L ? 3 : -3)} 102.6 Q${hx + (L ? 5.4 : -5.4)} 100.4 ${hx + (L ? 4.6 : -4.6)} 98.8" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${hx + (L ? 3 : -3)} 102.6 Q${hx + (L ? 5.4 : -5.4)} 100.4 ${hx + (L ? 4.6 : -4.6)} 98.8" stroke="${SKIN}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M${hx - 2.4} 102.4 Q${hx} 103.4 ${hx + 2.4} 102.4" stroke="#c08a6a" stroke-width=".8" fill="none"/></g>`; };
/* Blitzbündel über der linken Hand */
const jag = (a, l) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), p = (k, o) => `${(c * k - s * o).toFixed(1)} ${(s * k + c * o).toFixed(1)}`; return `M${p(2, 0)} L${p(l * .45, 1.8)} L${p(l * .6, -1.5)} L${p(l, .5)}`; };
const bundle = [[-90, 12], [-25, 10], [-155, 10], [30, 8], [150, 8]];
const ltn = `<g class="e5a-ltn"><g transform="translate(34 92)"><circle r="11" fill="url(#e5aGlowY)"/>
  <g class="e5a-ltnA">${bundle.map(([a, l]) => `<path d="${jag(a, l)}" stroke="#9a6408" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}${bundle.map(([a, l]) => `<path d="${jag(a, l)}" stroke="#fff8c8" stroke-width="1.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</g>
  <circle r="4.2" fill="#fff07a" stroke="${OL}" stroke-width="1.1"/><circle r="2.2" fill="#fffde8"/></g></g>`;
/* Eiskristalle über der rechten Hand */
const cr = (x, y, h, w, r) => `<path d="M0 ${-h} L${w} ${-h * .55} L${w * .8} 0 L${-w * .8} 0 L${-w} ${-h * .55}Z" transform="translate(${x} ${y}) rotate(${r})" fill="url(#e5aCry)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 ${-h} L0 0" transform="translate(${x} ${y}) rotate(${r})" stroke="#3a7ab0" stroke-width=".6" opacity=".7"/>`;
const ice = `<g class="e5a-ice"><g transform="translate(89 100)"><circle cy="-7" r="11" fill="url(#e5aGlowB)"/>
  <g class="e5a-iceA">${cr(-3.6, -1, 9, 2.6, -22)}${cr(3.8, -1, 8, 2.4, 20)}${cr(0, -1.4, 15, 3.4, 0)}<path d="M-1.4 -12 L-.6 -14" stroke="#fff" stroke-width=".8" opacity=".6"/></g></g></g>`;
/* Feuerball schwebt zwischen den Händen */
const fire = `<g class="e5a-fire"><g transform="translate(62 96)"><circle r="13" fill="url(#e5aGlowF)"/><g class="e5a-fireA">${E5A.fireball('e5a')}</g></g></g>`;
/* Flammenkrone: 7 Zungen, jede flackert einzeln */
const fl = (x, h, w, lean, k, inner) => `<g class="e5a-t e5a-t${k}"><path d="${tongue(h, w, lean)}" transform="translate(${x} 0)" fill="url(#e5aF1)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>${inner ? `<path d="${tongue(h * .6, w * .55, lean * .6)}" transform="translate(${x} -.5)" fill="url(#e5aF2)"/>` : ''}</g>`;
const flames = `<g class="e5a-flw"><g class="el-crown-fl e5a-flames" transform="translate(62 42)"><ellipse cy="-14" rx="22" ry="20" fill="url(#e5aGlowF)"/>
  ${fl(-12.5, 18, 8, -5, 1, 0)}${fl(12.5, 18, 8, 5, 2, 0)}${fl(-8.5, 26, 9.5, -4, 3, 1)}${fl(8.5, 26, 9.5, 4, 4, 1)}${fl(-4, 32, 10, -2, 5, 1)}${fl(4, 31, 10, 2.5, 6, 1)}${fl(0, 38, 11, .5, 7, 1)}
</g></g>`;
const head = `<g class="e5a-head">
  <ellipse cx="62" cy="57" rx="12.5" ry="14" fill="${SKIN}" stroke="${OL}" stroke-width="1.7"/>
  <path d="M49.8 54 Q50.6 45 62 44 Q73.4 45 74.2 54 Q69 49.6 62 49.6 Q55 49.6 49.8 54Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.2"/>
  <path d="M52 53.6 Q55.6 52.4 59.6 55.4 M72 53.6 Q68.4 52.4 64.4 55.4" stroke="#e4e8ee" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M52 53.6 Q55.6 52.4 59.6 55.4 M72 53.6 Q68.4 52.4 64.4 55.4" stroke="${OL}" stroke-width=".8" stroke-linecap="round" fill="none" opacity=".6"/>
  <path d="M53 58.6 Q56 56.6 59 58.6 Q56 60.4 53 58.6Z M65 58.6 Q68 56.6 71 58.6 Q68 60.4 65 58.6Z" fill="#fff" stroke="${OL}" stroke-width=".9"/>
  <circle class="e5a-eyeL" cx="56.2" cy="58.5" r="1.45" fill="#f2b81e"/><circle class="e5a-eyeR" cx="67.8" cy="58.5" r="1.45" fill="#3ab4e8"/><circle cx="56.2" cy="58.5" r=".6" fill="${OL}"/><circle cx="67.8" cy="58.5" r=".6" fill="${OL}"/>
  <path d="M62 59 Q60.4 63.6 61.4 64.4 Q62.4 65 63.6 64.2" stroke="#b07a5a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path class="e5a-beard" d="M50.4 62 Q51 70 55 74 Q57.4 82 62 90 Q66.6 82 69 74 Q73 70 73.6 62 Q70 67.6 66 66.6 Q62 68.4 58 66.6 Q54 67.6 50.4 62Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M55.4 66.4 Q58.6 64.4 62 66 Q65.4 64.4 68.6 66.4 Q65.6 68.6 62 67.6 Q58.4 68.6 55.4 66.4Z" fill="#f4f6fa" stroke="${OL}" stroke-width="1"/>
  <path d="M59.6 72 L61.2 84 M64.4 72 L62.8 83" stroke="#aab4c4" stroke-width=".8" fill="none"/>
  <g class="el-crown e5a-crown">${E5A.crown('e5a')}</g>
</g>`;
const body = `${shadow(34)}
<g class="e5a-body">
<path class="e5a-hairB" d="M50 50 Q44 64 44 78 Q44 86 49 86 Q51 80 51 72 Q51 62 52 56Z M74 50 Q80 64 80 78 Q80 86 75 86 Q73 80 73 72 Q73 62 72 56Z" fill="${HAIR}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
${collar}
<g class="e5a-ltSide"><path class="el-robe" d="${robeL}" fill="url(#e5aYel)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>${folds}${bolts}</g>
<g class="e5a-iceSide"><path class="el-frost" d="${robeR}" fill="url(#e5aIce)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>${facets}</g>
<g class="e5a-mid"><path d="M60.6 72 H63.4 V156 L62 157.6 L60.6 156Z" fill="url(#e5aGold)" stroke="${OL}" stroke-width="1.1"/>
  <path d="M50.4 104 Q62 106.6 73.6 104 L73.8 107.6 Q62 110.2 50.2 107.6Z" fill="url(#e5aGold)" stroke="${OL}" stroke-width="1.1"/></g>
${arm(-1)}${arm(1)}
${head}
${flames}
${ltn}${ice}${fire}
</g>`;
SPEC_ART.elemental = sv(body, defs); try { SPEC_ART_BASE.elemental = SPEC_ART.elemental; } catch(e){}
try { SVG.mage = SPEC_ART.elemental; } catch(e){}
})();

/* ---------- Ruhe-Moment: Blitz und Eis lösen sich aus den Händen, kreisen einmal eng um den Feuerball und kehren zurück ---------- */
IDLE.elemental = function(h){
  const L = a3Q(h, '.e5a-ltn'), I = a3Q(h, '.e5a-ice'), F = a3Q(h, '.e5a-fire'), fw = a3Q(h, '.e5a-flw'); if(!L || !I || !F) return null;
  const D = 2600, CX = 62, CY = 95, R = 15, N = 20, t0 = .2, t1 = .78;
  const orbit = (hx, hy, a0) => { const kf = [{transform:'none', offset:0}];
    for(let i = 0; i <= N; i++){ const u = i / N, a = a0 + u * Math.PI * 2, x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R * .55;
      kf.push({transform:`translate(${(x - hx).toFixed(1)}px,${(y - hy).toFixed(1)}px) scale(.78)`, offset:+(t0 + (t1 - t0) * u).toFixed(3)}); }
    kf.push({transform:'none', offset:1}); return kf; };
  a3An(L, 34, 92, orbit(34, 92, Math.PI), {duration:D, easing:'ease-in-out'});
  a3An(I, 89, 93, orbit(89, 93, 0), {duration:D, easing:'ease-in-out'});
  a3An(F, 62, 96, [{transform:'none'}, {transform:'translateY(-3px) scale(1.12)', offset:.22}, {transform:'translateY(-3px) scale(1.2)', offset:.5}, {transform:'translateY(-3px) scale(1.12)', offset:.78}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  if(fw) a3An(fw, 62, 42, [{transform:'none'}, {transform:'scale(1.08,1.16)', offset:.5}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  const aL = a3Q(h, '.e5a-armL'), aR = a3Q(h, '.e5a-armR');
  a3An(aL, 51, 78, [{transform:'none'}, {transform:'rotate(-7deg)', offset:.25}, {transform:'rotate(-7deg)', offset:.75}, {transform:'none'}], D);
  a3An(aR, 73, 78, [{transform:'none'}, {transform:'rotate(7deg)', offset:.25}, {transform:'rotate(7deg)', offset:.75}, {transform:'none'}], D);
  a3Later(h, D * .5, () => { const p = a3Pos(h, 62, 95); AX.sparks(h, ['#fff6b0', '#bff2ff', '#ffb43a'], 6, {dx:p.dx, dy:p.dy, dist:16, sz:2.4, shape:'glint', dur:520}); });
  return 'sparkle'; };

/* ---------- Tod: Blitzseite entlädt sich, Eisseite zerspringt, Feuerball verlischt, Flammen werden Rauch, Krone fällt und bleibt liegen ---------- */
DEATH_STYLE.elemental = 'a5elemA';
{ const OL = E5A.OL, TI = .55, TC = .7, LAND = 1.35;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, P = (x, y) => a3P(x, y);
  const defs = `<defs>${E5A.grads('e5aD')}<linearGradient id="e5aDIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#6ab8e8"/></linearGradient></defs>`;
  let shards = '';
  for(let i = 0; i < 15; i++){ const [x, y] = P(64 + rnd(i, 1) * 26, 74 + rnd(i, 2) * 80), dx = 6 + rnd(i, 3) * 24, gy = 164 + rnd(i, 4) * 6, peak = -10 - rnd(i, 5) * 16, r = (rnd(i, 6) - .5) * 400, s = .6 + rnd(i, 7) * .8, d = .55 + rnd(i, 8) * .3, keep = i % 3 === 0;
    shards += `<g opacity="0">${a3Smil('opacity', keep ? '0;1;1' : '0;1;1;0', keep ? .02 : d + .25, TI, keep ? '' : ` keyTimes="0;.04;.75;1"`)}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      ${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${(x + dx * .5).toFixed(1)} ${(y + peak).toFixed(1)};${(x + dx).toFixed(1)} ${gy.toFixed(1)}`, d, TI, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}
      <g transform="scale(${s.toFixed(2)})"><path d="M0 -4 L2.6 1 L.4 4 L-2.4 1.6Z" fill="url(#e5aDIce)" stroke="${OL}" stroke-width=".8" stroke-linejoin="round">${a3SmilT('rotate', `0;${r.toFixed(0)}`, d, TI)}</path></g></g></g>`; }
  const [fx, fy] = P(78, 112);
  const frost = [0, 1, 2, 3].map(i => `<circle cx="${(fx + (rnd(i, 9) - .5) * 16).toFixed(0)}" cy="${(fy + (rnd(i, 10) - .5) * 44).toFixed(0)}" r="3" fill="#e2f6ff" opacity="0">${a3Smil('r', '3;13', .8, TI)}${a3Smil('opacity', '0;.5;0', .8, TI, ' keyTimes="0;.15;1"')}</circle>`).join('');
  const zap = (pts, b) => `<path d="M${pts.map(p => P(...p).join(' ')).join(' L')}" stroke="#fffbe0" stroke-width="1.5" fill="none" stroke-linejoin="round" opacity="0" style="filter:drop-shadow(0 0 2px #ffd23a)">${a3Smil('opacity', '0;1;.1;1;0', .32, b, ' keyTimes="0;.1;.35;.5;1"')}</path>`;
  const zaps = zap([[34, 92], [28, 104], [33, 106], [24, 122]], .15) + zap([[48, 116], [42, 130], [47, 132], [38, 158]], .28) + zap([[44, 96], [34, 112], [39, 114], [30, 130]], .4) + zap([[54, 128], [50, 144], [55, 145], [51, 160]], .5);
  const motes = [...Array(9)].map((_, i) => { const [x, y] = P(34 + rnd(i, 11) * 26, 80 + rnd(i, 12) * 70), b = .45 + rnd(i, 13) * .5;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.3" fill="#fff07a" opacity="0">${a3Smil('opacity', '0;1;0', .9, b)}${a3SmilT('translate', `0 0;${((rnd(i, 14) - .5) * 16).toFixed(0)} -30`, .9, b)}</circle>`; }).join('');
  /* Feuerball: sinkt, wird kleiner und verpufft in einem Rauchwölkchen */
  const [bx, by] = P(62, 96);
  const ballSmoke = [0, 1, 2].map(i => `<circle cx="${bx + (i - 1) * 4}" cy="${by + 8}" r="2" fill="#5a5a66" opacity="0">${a3Smil('r', '2;8', 1, .6 + i * .08)}${a3Smil('opacity', '0;.5;0', 1, .6 + i * .08, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${(i - 1) * 4} -18`, 1, .6 + i * .08)}</circle>`).join('');
  const [cx0, cy0] = P(62, 44), [cx1, cy1] = P(70, 158), fall = LAND - TC, fdur = fall + .35, fk = (fall / fdur).toFixed(2);
  const smoke = [...Array(9)].map((_, i) => { const b = TC - .3 + rnd(i, 15) * .4, d = 1 + rnd(i, 16) * .6, r1 = 6 + rnd(i, 17) * 7;
    return `<circle cx="${(cx0 + (rnd(i, 18) - .5) * 18).toFixed(1)}" cy="${(cy0 - 10 - rnd(i, 19) * 16).toFixed(1)}" r="2" fill="${i % 2 ? '#4a4a56' : '#6a6a78'}" opacity="0">${a3Smil('r', `2;${r1.toFixed(1)}`, d, b)}${a3Smil('opacity', '0;.55;0', d, b, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${((rnd(i, 20) - .5) * 14).toFixed(0)} ${(-14 - rnd(i, 21) * 16).toFixed(0)}`, d, b)}</circle>`; }).join('');
  const wisp = `<g opacity="0">${a3Smil('opacity', '0;.45', .6, LAND + .3)}<path d="M0 0 Q-3 -6 0 -12 Q3 -18 0 -24" stroke="#8a8a98" stroke-width="1.8" fill="none" stroke-linecap="round" transform="translate(${cx1} ${cy1 - 6})"><animateTransform attributeName="transform" type="translate" values="${cx1} ${cy1 - 6};${cx1 + 1} ${cy1 - 8};${cx1} ${cy1 - 6}" dur="2.4s" begin="${LAND + .3}s" repeatCount="indefinite"/></path></g>`;
  const crownFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, TC)}<g transform="translate(${cx0} ${cy0})">${a3SmilT('translate', `${cx0} ${cy0};${cx0 + 1} ${cy0 - 2};${cx1} ${cy1};${cx1 + 1} ${cy1 - 2.5};${cx1} ${cy1}`, fdur, TC, ` keyTimes="0;.14;${fk};.86;1" calcMode="spline" keySplines=".2 .6 .4 1;.5 0 .9 .4;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;-6;24;16;20', fdur, TC, ` keyTimes="0;.14;${fk};.86;1"`)}<g transform="translate(-62 -44)">${E5A.crown('e5aD')}</g><circle r="1.2" fill="#ff9a2a" opacity="0">${a3Smil('opacity', '0;1;0', .7, LAND + .1)}</circle></g></g></g>`;
  DEATH_PROPS.a5elemA = {b:`<ellipse cx="75" cy="166" rx="40" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;.1" dur=".6s" begin=".9s" fill="freeze"/></ellipse>`,
    f:`${defs}${frost}${zaps}${motes}${ballSmoke}${smoke}${shards}${crownFall}${wisp}`};
}
