/* === ART3 – Ruhe-Momente und Tode der neu gestalteten Figuren === */
const A3NS = 'http://www.w3.org/2000/svg';
const a3Svg = h => { const sp = AX.sp(h); return sp && sp.querySelector(':scope > svg'); };
const a3Root = svg => svg && (svg.querySelector(':scope > g[transform^="translate(62 157)"]') || svg);
function a3Q(h, sel){ const s = a3Svg(h); return s ? s.querySelector(sel) : null; }
function a3An(el, ox, oy, kf, o){ if(!el) return null; el.style.transformBox = 'view-box'; el.style.transformOrigin = `${ox}px ${oy}px`;
  return el.animate(kf, typeof o === 'number' ? {duration:o, easing:'ease-in-out'} : Object.assign({easing:'ease-in-out'}, o)); }
function a3Add(h, html, cls = '', inside){ const s = a3Svg(h); if(!s) return null; const root = inside ? s.querySelector(inside) || a3Root(s) : a3Root(s);
  const g = document.createElementNS(A3NS, 'g'); g.setAttribute('class', 'a3-tmp ' + cls); g.innerHTML = html; root.appendChild(g); return g; }
const a3Live = h => h && h.el && h.el.isConnected && !h.dead;
const a3Later = (h, ms, f) => setTimeout(() => { if(a3Live(h)) try { f(); } catch(e){ console.warn('a3', e); } }, ms);
const a3Kill = (g, ms) => setTimeout(() => { try { g && g.remove(); } catch(e){} }, ms);
const a3Ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const a3Lerp = (a, b, t) => a + (b - a) * t;
function a3Frames(h, dur, f, done){ const t0 = performance.now();
  const step = now => { if(!h.el || !h.el.isConnected){ done && done(); return; } const t = Math.min(1, (now - t0) / dur); try { f(t); } catch(e){ console.warn('a3', e); return; } if(t < 1) requestAnimationFrame(step); else done && done(); };
  requestAnimationFrame(step); }
const A3BOTTLE_UNUSED = `<path d="M-3 -16 H3 V-9 Q7 -6 7 0 V16 Q7 19 4 19 H-4 Q-7 19 -7 16 V0 Q-7 -6 -3 -9Z" fill="#4a8a3a" stroke="#1e3a14" stroke-width="2"/><rect x="-6" y="0" width="12" height="8" fill="#f2e2b0"/><path d="M-2 -6 V10" stroke="#a8e8a0" stroke-width="1.4" opacity=".6"/>`;
const A3FLAME = c => `<path d="M0 -12 Q7 -5 5 1 Q3 5 0 5 Q-4 5 -5 1 Q-6 -5 -1 -8 Q-1 -3 1 -2 Q2 -7 0 -12Z" fill="${c}"/><path d="M0 -5 Q3 -1 2 2 Q1 4 0 4 Q-2 4 -2 2 Q-2 -1 0 -5Z" fill="#fff2a0"/>`;
/* ======================================================================= Ruhe-Momente */
/* Singer: Ruhe-Momente an die neuen Figuren angepasst */
IDLE.melody = function(h){                                          // flattert ein paar Mal kräftig mit den Flügeln
  const wl = a3Q(h, '.sgm-wingL > path'), wr = a3Q(h, '.sgm-wingR > path'), sp = AX.sp(h); if(!wl || !wr) return null;
  const D = 1500, N = 4, kl = [], kr = [];
  for(let i = 0; i < N; i++){ const o = i / N;
    kl.push({transform:'rotate(0deg)', offset:o}, {transform:'rotate(-30deg)', offset:o + .45 / N, easing:'ease-in'});
    kr.push({transform:'rotate(0deg)', offset:o}, {transform:'rotate(30deg)', offset:o + .45 / N, easing:'ease-in'}); }
  kl.push({transform:'rotate(0deg)', offset:1}); kr.push({transform:'rotate(0deg)', offset:1});
  a3An(wl, 52, 96, kl, {duration:D}); a3An(wr, 72, 96, kr, {duration:D});
  if(sp) sp.animate([{transform:'translateY(0)'}, {transform:'translateY(-6px)', offset:.3}, {transform:'translateY(-8px)', offset:.65}, {transform:'translateY(0)'}], {duration:D, easing:'ease-in-out', composite:'add'});
  [0, 375, 750, 1125].forEach(t => a3Later(h, t + 170, () => AX.sparks(h, ['#fff0a0', '#d8ffb0', '#fff'], 2, {dist:14, sz:3, shape:'glint', dur:500})));
  return null; };
IDLE.dissrapper = function(h){
  const arm = a3Q(h, '.sgr-point'), head = a3Q(h, '.sgr-head');
  a3An(arm, 82, 80, [{transform:'rotate(0deg)'}, {transform:'rotate(-18deg)', offset:.15}, {transform:'rotate(6deg)', offset:.3}, {transform:'rotate(-14deg)', offset:.45}, {transform:'rotate(4deg)', offset:.6}, {transform:'rotate(0deg)'}], 1600);
  a3An(head, 62, 74, [{transform:'rotate(0deg)'}, {transform:'rotate(4deg)', offset:.15}, {transform:'rotate(-2deg)', offset:.3}, {transform:'rotate(4deg)', offset:.45}, {transform:'rotate(0deg)'}], 1600);
  ['YO', 'CHECK', 'IT', 'UH!'].forEach((w, i) => a3Later(h, i * 330, () => AX.icon(h, `<b class="sg-rap-word small">${w}</b>`, [{transform:'translate(20px,0) scale(.5)', opacity:0}, {transform:'translate(44px,-12px) scale(1) rotate(-6deg)', opacity:1, offset:.3}, {transform:'translate(70px,-26px) scale(.9) rotate(-8deg)', opacity:0}], 800, {at:'top', dy:30, z:30})));
  return null; };
/* ======================================================================= Tode */
const a3P = (x, y, k = 1) => [62 + (x - 62) * k + 13, 157 + (y - 157) * k + 8];      // Figur- → Requisiten-Koordinaten
const a3Smil = (attr, vals, dur, begin, extra = '') => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" begin="${begin}s" fill="freeze"${extra}/>`;
const a3SmilT = (type, vals, dur, begin, extra = '') => `<animateTransform attributeName="transform" type="${type}" values="${vals}" dur="${dur}s" begin="${begin}s" fill="freeze"${extra}/>`;
/* Melody: Tod – verpufft in einen Schwarm Musiknoten; eine kleine Note bleibt glimmend am Boden */
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const COL = [['#fff0a0', '#8a6a10'], ['#c8f49a', '#2a6a1a'], ['#ffffff', '#6a6a8a'], ['#ffd0e8', '#8a3a6a'], ['#b8f0e0', '#1a6a5a']];
  let notes = '';
  for(let i = 0; i < 18; i++){ const a = rnd(i, 1) * Math.PI * 2, r0 = 4 + rnd(i, 2) * 14, x0 = 75 + Math.cos(a) * r0 * .8, y0 = 112 + Math.sin(a) * r0 * 1.6,
      dx = Math.cos(a) * (26 + rnd(i, 3) * 34), dy = Math.sin(a) * (18 + rnd(i, 4) * 26) - 26 - rnd(i, 5) * 40, s = .55 + rnd(i, 6) * .45, b = .18 + rnd(i, 7) * .22, d = 1.1 + rnd(i, 8) * .6, rot = (rnd(i, 9) - .5) * 80, [c, st] = COL[i % COL.length];
    notes += `<g opacity="0"><g>${SGN(0, 0, s, c, st)}${a3SmilT('rotate', `0;${rot.toFixed(0)}`, d, b)}</g>${a3SmilT('translate', `${x0.toFixed(1)} ${y0.toFixed(1)};${(x0 + dx * .55).toFixed(1)} ${(y0 + dy * .6).toFixed(1)};${(x0 + dx).toFixed(1)} ${(y0 + dy).toFixed(1)}`, d, b, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .7 .4 1;.4 0 .6 1"')}${a3Smil('opacity', '0;1;1;0', d, b, ' keyTimes="0;.08;.6;1"')}</g>`; }
  const ring = `<circle cx="75" cy="110" r="4" fill="none" stroke="#fff6c8" stroke-width="3" opacity="0">${a3Smil('r', '4;44', .55, .16)}${a3Smil('opacity', '0;.9;0', .55, .16)}${a3Smil('stroke-width', '3;.5', .55, .16)}</circle>
    <circle cx="75" cy="110" r="18" fill="#fff8d0" opacity="0">${a3Smil('opacity', '0;.75;0', .4, .12)}${a3Smil('r', '10;30', .4, .12)}</circle>`;
  const glints = [[50, 80, .5], [104, 70, .7], [66, 52, .9], [92, 128, .6], [40, 118, .8]].map(([x, y, b]) => `<path d="M${x} ${y} l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 l4 -1.4Z" fill="#fff" opacity="0">${a3Smil('opacity', '0;1;0', .6, b)}</path>`).join('');
  const rest = `<g opacity="0">${a3Smil('opacity', '0;.85', .6, 1.3)}${SGN(80, 160, .6, '#fff0a0', '#8a6a10')}<circle cx="78" cy="163" r="7" fill="#fff0a0" opacity=".18"><animate attributeName="opacity" values=".1;.3;.1" dur="2.6s" repeatCount="indefinite"/></circle>
    <path d="M90 150 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1Z" fill="#fff6c8" opacity="0"><animate attributeName="opacity" values="0;.9;0" dur="2.6s" begin="2s" repeatCount="indefinite"/></path></g>`;
  DEATH_PROPS.sgfairy = {b:`<ellipse cx="75" cy="166" rx="22" ry="4" fill="#000" opacity=".25"/>`, f:ring + notes + glints + rest}; }
