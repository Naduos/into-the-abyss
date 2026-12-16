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
/* Singer: Ruhe-Moment Diss Rapper (Melody: ev2/art4/melody.js) */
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
