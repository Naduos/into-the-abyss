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
Object.assign(IDLE, {
  /* Deadeye: hält den Atem an (Sehne spannt, Fadenkreuz am Auge, Schweißtropfen) */
  deadeye(h){
    const str = a3Q(h, '.de-string'), arr = a3Q(h, '.de-arrow'), draw = a3Q(h, '.de-draw'), body = a3Q(h, '.de-body'); if(!str) return null;
    const D = 3600, opt = {duration:D, easing:'ease-in-out'};
    const tense = [{t:0, x:0}, {t:.14, x:-6}, {t:.6, x:-6}, {t:.68, x:0}, {t:1, x:0}];
    str.animate(tense.map(k => ({d:`path("M108 40 L${70 + k.x} 82 L108 144")`, offset:k.t})), opt);
    [arr, draw].forEach(e => e && e.animate(tense.map(k => ({transform:`translateX(${k.x}px)`, offset:k.t})), opt));
    a3An(body, 50, 150, [{transform:'none'}, {transform:'translateY(-1px)', offset:.14}, {transform:'translateY(-1px)', offset:.6}, {transform:'translateY(1.5px)', offset:.7}, {transform:'none'}], opt);
    const vb = a3Pos(h, 69, 72);
    const ret = `<svg viewBox="-24 -24 48 48" width="46" height="46" style="filter:drop-shadow(0 0 2px #ff2020) drop-shadow(0 1px 1px #000)"><circle r="15" fill="rgba(255,40,40,.12)" stroke="#ff5050" stroke-width="2"/><circle r="9" fill="none" stroke="#ff8080" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M0 -22 V-11 M0 11 V22 M-22 0 H-11 M11 0 H22" stroke="#ff5050" stroke-width="2.2" stroke-linecap="round"/><circle r="2" fill="#ff3a3a"/></svg>`;
    AX.icon(h, ret, [{transform:'scale(2.2) rotate(120deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.2}, {transform:'scale(.9)', opacity:1, offset:.28}, {transform:'scale(1)', opacity:1, offset:.36}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(.6) rotate(-30deg)', opacity:0}], 2200, {dx:vb.dx, dy:vb.dy, z:30});
    AX.icon(h, '<i style="display:block;width:12px;height:12px;border-radius:50%;background:radial-gradient(#fff,#ff3a3a 60%,transparent)"></i>', [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.6)', opacity:1, offset:.5}, {transform:'scale(.6)', opacity:0}], 600, {dx:vb.dx, dy:vb.dy, delay:480, z:31});
    const sw = a3Add(h, `<path d="M0 0 q1.6 2.6 0 4.2 q-1.6 -1.6 0 -4.2Z" fill="#cfeeff" stroke="#5a8aa8" stroke-width=".5"/>`, 'de-sweat');
    if(sw){ sw.firstChild.animate([{transform:'translate(51px,60px)', opacity:0}, {transform:'translate(51px,60px)', opacity:0, offset:.22}, {transform:'translate(51px,61px)', opacity:1, offset:.3}, {transform:'translate(50px,70px)', opacity:1, offset:.52}, {transform:'translate(50px,80px)', opacity:0, offset:.6}, {transform:'translate(50px,80px)', opacity:0}], {duration:D}); a3Kill(sw, D); }
    return 'click'; },
  /* Stormweaver: Mantel weht auf, kleiner Blitz springt von der Bogenspitze in ihr Haar, das sich aufstellt – sie streicht es glatt */
  stormweaver(h){
    const cape = a3Q(h, '.sw-cape'), arm = a3Q(h, '.sw-arm') && a3Q(h, '.sw-arm').previousElementSibling; if(!cape) return null;
    const D = 3400;
    a3An(cape, 52, 72, [{transform:'none'}, {transform:'skewY(-8deg) rotate(6deg) scaleX(1.12)', offset:.12}, {transform:'skewY(4deg) rotate(-3deg) scaleX(1.05)', offset:.24}, {transform:'skewY(-6deg) rotate(4deg) scaleX(1.1)', offset:.36}, {transform:'skewY(1deg)', offset:.55}, {transform:'none'}], {duration:D * .6});
    a3Later(h, 650, () => {
      const z = a3Add(h, `<path d="M100 40 L90 34 L84 40 L76 33 L70 38 L64 36" stroke="#fff6a0" stroke-width="2" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px #ffe14a)" pathLength="100" stroke-dasharray="100"/>`, 'sw-izap');
      if(z){ z.firstChild.animate([{strokeDashoffset:100, opacity:1}, {strokeDashoffset:0, opacity:1, offset:.4}, {strokeDashoffset:0, opacity:0}], {duration:300, fill:'forwards'}); a3Kill(z, 320); }
      const p = a3Pos(h, 64, 38); AX.sparks(h, ['#ffe14a', '#fff'], 6, {dx:p.dx, dy:p.dy, dist:16, sz:3, shape:'glint', dur:420}); AX.flash(h, '#ffe14a', {dur:220});
      const hair = a3Add(h, `<g class="sw-frizz"><path d="M47 44 L44 26 L51 38 L53 20 L58 34 L62 16 L66 34 L71 20 L73 38 L80 26 L77 44 Q62 38 47 44Z" fill="#c8d8ff" stroke="rgba(0,0,0,.3)" stroke-width="1"/><path d="M53 22 l1 4 M62 18 v4 M71 22 l-1 4" stroke="#fff6a0" stroke-width="1"/></g>`, '', '.sw-head');
      if(hair){ a3An(hair.firstChild, 62, 44, [{transform:'scaleY(0)'}, {transform:'scaleY(1.15)', offset:.05, easing:'ease-out'}, {transform:'scaleY(1)', offset:.1}, {transform:'scaleY(1)', offset:.38}, {transform:'scaleY(.65)', offset:.5}, {transform:'scaleY(.65)', offset:.58}, {transform:'scaleY(.3)', offset:.68}, {transform:'scaleY(.3)', offset:.74}, {transform:'scaleY(0)', offset:.82}, {transform:'scaleY(0)'}], {duration:2700, fill:'forwards'}); a3Kill(hair, 2700); }
    });
    if(arm){ const par = arm.parentNode, nxt = arm.nextSibling; par.appendChild(arm);   // Arm für das Glattstreichen vor den Kopf
      const an = a3An(arm, 46, 76, [{transform:'rotate(0deg)'}, {transform:'rotate(0deg)', offset:.42}, {transform:'translate(0,-8px) rotate(-152deg)', offset:.54, easing:'ease-in-out'}, {transform:'translate(2px,-14px) rotate(-170deg)', offset:.62}, {transform:'translate(0,-8px) rotate(-152deg)', offset:.7}, {transform:'translate(2px,-14px) rotate(-170deg)', offset:.78}, {transform:'translate(0,-8px) rotate(-152deg)', offset:.84}, {transform:'rotate(0deg)', offset:.96}, {transform:'rotate(0deg)'}], {duration:D});
      an.onfinish = an.oncancel = () => { try { par.insertBefore(arm, nxt); } catch(e){} }; }
    return 'rustle'; },
  /* Rift Architect: greift in ihr Portal, die Hand kommt aus einem zweiten kleinen Portal hinter ihrem Kopf und tippt ihr auf die Schulter */
  rift(h){
    const svg = a3Svg(h); if(!svg) return null;
    const arm = [...svg.querySelectorAll('.rf-body > g')].find(g => g.querySelector('path[d^="M46 76 Q34 88"]'));
    const D = 3200;
    if(arm){ a3An(arm, 46, 76, [{transform:'none', opacity:1}, {transform:'rotate(12deg) translateY(16px)', opacity:1, offset:.18}, {transform:'rotate(12deg) translateY(30px)', opacity:0, offset:.28}, {transform:'rotate(12deg) translateY(30px)', opacity:0, offset:.78}, {transform:'rotate(12deg) translateY(16px)', opacity:1, offset:.88}, {transform:'none', opacity:1}], {duration:D}); }
    const p = a3Add(h, `<g class="rf-p2"><ellipse cx="86" cy="48" rx="9" ry="9" fill="#05020e" stroke="#b47cff" stroke-width="2"/><ellipse cx="86" cy="48" rx="6" ry="6" fill="none" stroke="#e0c8ff" stroke-width=".8" stroke-dasharray="2 3"><animateTransform attributeName="transform" type="rotate" values="0 86 48;360 86 48" dur="2s" repeatCount="indefinite"/></ellipse></g>
      <g class="rf-hand2"><path d="M86 48 Q84 58 80 66" stroke="#4a2a7a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="79" cy="68" r="5" fill="${'#e8bc96'}"/></g>`, 'rf-tap');
    if(p){ const pt = p.querySelector('.rf-p2'), hd = p.querySelector('.rf-hand2');
      a3An(pt, 86, 48, [{transform:'scale(0)'}, {transform:'scale(0)', offset:.22}, {transform:'scale(1.1)', offset:.3}, {transform:'scale(1)', offset:.34}, {transform:'scale(1)', offset:.74}, {transform:'scale(0)', offset:.84}, {transform:'scale(0)'}], {duration:D, fill:'forwards'});
      hd.style.clipPath = 'circle(60px at 86px 108px)';
      a3An(hd, 86, 48, [{transform:'translate(0,-22px) scale(.3)', opacity:0}, {transform:'translate(0,-22px) scale(.3)', opacity:0, offset:.32}, {transform:'translate(0,-6px) scale(.8)', opacity:1, offset:.4}, {transform:'translate(0,0) scale(1)', offset:.46}, {transform:'translate(0,2px) rotate(-6deg)', offset:.5}, {transform:'translate(0,0)', offset:.55}, {transform:'translate(0,2px) rotate(-6deg)', offset:.6}, {transform:'translate(0,0)', opacity:1, offset:.66}, {transform:'translate(0,-20px) scale(.3)', opacity:0, offset:.76}, {transform:'translate(0,-20px) scale(.3)', opacity:0}], {duration:D, fill:'forwards'});
      a3Kill(p, D);
      [.5, .6].forEach(t => a3Later(h, D * t, () => { const q = a3Pos(h, 76, 72); AX.ring(h, '#e0c8ff', 14, {dx:q.dx, dy:q.dy, dur:260}); })); }
    const q = a3Pos(h, 40, 128); AX.sparks(h, ['#b47cff', '#e0c8ff'], 5, {dx:q.dx, dy:q.dy, dir:-Math.PI / 2, spread:1.6, dist:20, sz:3, shape:'glint', delay:500, dur:500});
    return 'warp'; },
  /* Tidecaller: kleiner Tentakel steigt aus dem Wasser am Saum, tastet nach dem Stab – er tippt ihm auf die Spitze, bis er abtaucht */
  tidecaller(h){
    const tr = a3Q(h, '.td-armR'); const D = 3600;
    const path = A3.taper([84, 156], [80, 136], [100, 132], 6, 1.4, [101, 150]);
    const g = a3Add(h, `<g class="td-tent"><path d="${path}" fill="#2a8a8a" stroke="#0a3a3a" stroke-width="1.2"/>${[[84, 146], [86, 138], [93, 134]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#bff4ff" opacity=".7"/>`).join('')}</g>`, 'td-tentw');
    if(!g) return null; const t = g.firstChild;
    a3An(t, 84, 156, [{transform:'scale(.2,0)'}, {transform:'scale(.6,.6) rotate(-10deg)', offset:.1}, {transform:'scale(1) rotate(6deg)', offset:.2}, {transform:'scale(1) rotate(-4deg)', offset:.3}, {transform:'scale(1) rotate(3deg)', offset:.4},
      {transform:'scale(1) rotate(0deg)', offset:.5}, {transform:'scale(1,.8) rotate(-3deg)', offset:.54}, {transform:'scale(1) rotate(0deg)', offset:.6}, {transform:'scale(1,.8) rotate(-3deg)', offset:.66}, {transform:'scale(1) rotate(0deg)', offset:.72}, {transform:'scale(.9,.3) rotate(-8deg)', offset:.84}, {transform:'scale(.2,0)'}], {duration:D, fill:'forwards'});
    a3Kill(g, D);
    if(tr) a3An(tr, 78, 74, [{transform:'none'}, {transform:'none', offset:.42}, {transform:'translateY(-8px)', offset:.48}, {transform:'translateY(-1px)', offset:.53}, {transform:'translateY(-8px)', offset:.6}, {transform:'translateY(-1px)', offset:.65}, {transform:'translateY(-2px)', offset:.72}, {transform:'none'}], {duration:D});
    [.53, .65].forEach(k => a3Later(h, D * k, () => { const p = a3Pos(h, 100, 152); AX.sparks(h, ['#bff4ff', '#5ac8f0'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2, dist:14, sz:3, shape:'drop', grav:40, dur:400}); }));
    a3Later(h, D * .82, () => { const p = a3Pos(h, 84, 154); AX.sparks(h, ['#bff4ff', '#5ac8f0'], 5, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2, dist:18, sz:3, shape:'drop', grav:40, dur:450}); });
    return 'squelch'; },
});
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
IDLE.popidol = function(h){                                         // singt ins Mikro, Hüftschwung, Haar schwingt mit, am Ende ein Zwinkern
  const arm = a3Q(h, '.sgp-micarm'), hip = a3Q(h, '.sgp-hiparm'), head = a3Q(h, '.sgp-head'), mouth = a3Q(h, '.sgp-mouth-sing ellipse'), body = a3Q(h, '.sgp-body'), hair = a3Q(h, '.sgp-hairback'), eye = a3Q(h, '.sgp-eyeR'); if(!head) return null;
  const D = 2800;
  a3An(arm, 77, 76, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.2}, {transform:'rotate(2deg)', offset:.45}, {transform:'rotate(-4deg)', offset:.7}, {transform:'none'}], D);
  a3An(hip, 48, 77, [{transform:'none'}, {transform:'rotate(5deg)', offset:.3}, {transform:'rotate(-3deg)', offset:.62}, {transform:'none'}], D);
  a3An(head, 62, 74, [{transform:'rotate(0deg)'}, {transform:'rotate(-6deg)', offset:.2}, {transform:'rotate(-3deg)', offset:.4}, {transform:'rotate(-7deg)', offset:.6}, {transform:'rotate(4deg)', offset:.85}, {transform:'rotate(0deg)'}], D);
  if(mouth) a3An(mouth, 62, 72, [{transform:'scale(1)'}, {transform:'scale(1.5,1.9)', offset:.15}, {transform:'scale(1.2,1.4)', offset:.35}, {transform:'scale(1.6,2)', offset:.55}, {transform:'scale(1.2,1.4)', offset:.75}, {transform:'scale(1)'}], D);
  if(body) a3An(body, 62, 156, [{transform:'none'}, {transform:'translateX(-1.5px) rotate(-2deg)', offset:.28}, {transform:'translateX(1.5px) rotate(2deg)', offset:.62}, {transform:'none'}], D);
  if(hair) a3An(hair, 62, 52, [{transform:'none'}, {transform:'skewX(3deg)', offset:.32}, {transform:'skewX(-3deg)', offset:.66}, {transform:'none'}], D);
  if(eye) a3An(eye, 68, 60.4, [{transform:'none'}, {transform:'none', offset:.8}, {transform:'scaleY(.1)', offset:.84}, {transform:'scaleY(.1)', offset:.9}, {transform:'none', offset:.94}, {transform:'none'}], D);
  const p = a3Pos(h, 72, 64);
  [0, 420, 840, 1260, 1680].forEach((t, i) => a3Later(h, 250 + t, () => AX.icon(h, sgNoteHtml(['#ffa8dc', '#7ad8ff', '#d8c8ff'][i % 3], i % 2), [{transform:'translate(0,0) scale(.4)', opacity:0}, {transform:`translate(${14 + i * 3}px,-16px) scale(1) rotate(${i % 2 ? 10 : -10}deg)`, opacity:1, offset:.35}, {transform:`translate(${30 + i * 4}px,-44px) scale(.8)`, opacity:0}], 1300, {dx:p.dx, dy:p.dy, z:30})));
  for(let i = 0; i < 5; i++) a3Later(h, 300 + i * 420, () => AX.sparks(h, ['#ffa8dc', '#7ad8ff', '#fff'], 2, {dx:p.dx, dy:p.dy, dist:18, sz:3, shape:'glint', dur:500}));
  a3Later(h, D * .84, () => AX.sparks(h, ['#fff', '#7ad8ff'], 2, {at:'top', dx:6, dy:22, dist:10, sz:3, shape:'glint', dur:450}));
  return null; };
sgIdolGesture = function(h){
  if(h.spec !== 'popidol') return; const svg = a3Svg(h); if(!svg) return;
  const arm = svg.querySelector('.sgp-micarm'), sing = svg.querySelector('.sgp-mouth-sing'), smile = svg.querySelector('.sgp-mouth-smile');
  if(h._sgGest && performance.now() - h._sgGest < 900) return; h._sgGest = performance.now();
  a3An(arm, 77, 76, [{transform:'rotate(0deg)'}, {transform:'rotate(-38deg) translate(2px,-8px)', offset:.22, easing:'ease-out'}, {transform:'rotate(-38deg) translate(2px,-8px)', offset:.75}, {transform:'rotate(0deg)'}], 1100);
  if(sing && smile){ sing.animate([{opacity:1}, {opacity:0, offset:.12}, {opacity:0, offset:.85}, {opacity:1}], {duration:1100}); smile.animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:0}], {duration:1100}); }
  setTimeout(() => { if(h.el) AX.sparks(h, ['#ff9ae0', '#5ad8ff', '#fff'], 6, {at:'top', dx:14, dy:4, dist:26, sz:3, shape:'glint', dur:600}); }, 240);
};
/* ======================================================================= Tode */
Object.assign(DEATH_STYLE, {deadeye:'a3arrow', stormweaver:'a3cloak', rift:'a3split', tidecaller:'a3flood'});
const a3P = (x, y, k = 1) => [62 + (x - 62) * k + 13, 157 + (y - 157) * k + 8];      // Figur- → Requisiten-Koordinaten
const a3Smil = (attr, vals, dur, begin, extra = '') => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" begin="${begin}s" fill="freeze"${extra}/>`;
const a3SmilT = (type, vals, dur, begin, extra = '') => `<animateTransform attributeName="transform" type="${type}" values="${vals}" dur="${dur}s" begin="${begin}s" fill="freeze"${extra}/>`;
{
  /* Deadeye: schießt im Fallen einen letzten Pfeil senkrecht nach oben – er landet Sekunden später neben ihr und bleibt zitternd stecken */
  const arrow = `<path d="M0 -40 V0" stroke="#d8c8a8" stroke-width="2.2"/><path d="M-4 -34 L0 -44 L4 -34Z" fill="#d7dde4" stroke="#3a3a3a" stroke-width=".6"/><path d="M-3.5 0 L0 -6 L3.5 0 M-3.5 -4 L0 -10 L3.5 -4" stroke="#c0392b" stroke-width="2" fill="none"/>`;
  DEATH_PROPS.a3arrow = {b:`<ellipse cx="80" cy="168" rx="62" ry="7" fill="#000" opacity=".35"/>`,
    f:`<g opacity="0"><g transform="translate(121 84)">${arrow.replace('M0 -40 V0', 'M0 -40 V6')}</g>${a3Smil('opacity', '0;1;1;0', .5, .32, ' keyTimes="0;.05;.9;1"')}${a3SmilT('translate', '0 0;0 -320', .5, .32, ' calcMode="spline" keySplines=".4 0 1 1"')}</g>
      <clipPath id="a3deClip"><rect x="-50" y="-500" width="260" height="636"/></clipPath><g clip-path="url(#a3deClip)"><g opacity="0"><g transform="translate(62 104)"><g><g transform="rotate(180)">${arrow}</g>${a3SmilT('rotate', '0;9;-7;5;-3;2;-1;0', .9, 3.05)}</g></g>${a3Smil('opacity', '0;1', .02, 2.75)}${a3SmilT('translate', '0 -330;0 0', .3, 2.75, ' calcMode="spline" keySplines=".5 0 1 1"')}</g></g>
      <g opacity="0" fill="#c0392b">${[[54, 146], [70, 148], [60, 152]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}${a3Smil('opacity', '0;.8;0', .5, 3.05)}</g>`};
  /* Stormweaver: Blitz trifft sie, weiße Silhouette – nur der Mantel hängt leer in der Luft und fällt in sich zusammen, Funken laufen über den Stoff */
  const bolt = `<path d="M70 -60 L58 -10 L74 -6 L56 40 L72 44 L60 96" stroke="#fffbe0" stroke-width="5" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px #ffe14a) drop-shadow(0 0 12px #9ad0ff)"/><path d="M70 -60 L58 -10 L74 -6 L56 40 L72 44 L60 96" stroke="#fff" stroke-width="2" fill="none"/>`;
  const spark = (x, y, b, rep) => `<path d="M${x} ${y} l3 -4 l-2 -1 l4 -5" stroke="#ffe14a" stroke-width="1.4" fill="none" opacity="0" style="filter:drop-shadow(0 0 2px #ffe14a)">${a3Smil('opacity', '0;1;0', .25, b, rep ? ` repeatCount="${rep}"` : '')}</path>`;
  DEATH_PROPS.a3cloak = {b:`<ellipse cx="75" cy="168" rx="56" ry="8" fill="#1a1410" opacity="0">${a3Smil('opacity', '0;.6', .3, .1)}</ellipse>`,
    f:`<g opacity="0">${bolt}${a3Smil('opacity', '0;1;.2;1;0', .45, 0, ' keyTimes="0;.1;.3;.45;1"')}</g>
      <rect x="-200" y="-200" width="550" height="560" fill="#fff" opacity="0">${a3Smil('opacity', '0;.35;0', .3, .05)}</rect>
      ${[[42, 110, .7], [60, 124, 1], [30, 138, 1.25], [50, 96, 1.5], [66, 140, 1.8], [56, 160, 2.3], [76, 162, 2.6], [44, 158, 3]].map(([x, y, b]) => spark(x, y, b, 1)).join('')}${spark(60, 160, 3.4, 2)}`};
  /* Rift Architect: Portal flackert und schließt sich um ihre Hüfte; Oberkörper fällt hier, die Beine fallen seitlich aus einem zweiten Portal; beide Portale schrumpfen zu Punkten */
  const legs = `<path d="M-8 -30 L-9 0 M8 -30 L9 0" stroke="#22143a" stroke-width="10" stroke-linecap="round"/><path d="M-16 -2 h13 l1 8 h-15Z M3 -2 h13 l2 8 h-15Z" fill="#1a0a2a"/><path d="M-16 -2 h13 M3 -2 h13" stroke="#e0c8ff" stroke-width="2"/><path d="M-14 -34 H14 L13 -26 H-13Z" fill="#2a1a4a" stroke="#180a30" stroke-width="1.5"/>`;
  DEATH_PROPS.a3split = {b:`<ellipse cx="75" cy="168" rx="58" ry="6" fill="#000" opacity=".3"/>
      <g transform="translate(75 136)"><g><ellipse rx="42" ry="12" fill="#05020e" stroke="#b47cff" stroke-width="2.5"/><ellipse rx="30" ry="7" fill="none" stroke="#7a4aff" stroke-width="1.2" stroke-dasharray="4 5"/>${a3Smil('opacity', '1;.3;1;.2;1;.4;1', .7, 0)}${a3SmilT('scale', '1 1;1 1;.45 .8;.45 .8;0 0', 2.1, 0, ' keyTimes="0;.33;.45;.8;1" calcMode="spline" keySplines="0 0 1 1;.5 0 .5 1;0 0 1 1;.6 0 1 1"')}</g></g>`,
    f:`<g transform="translate(75 136)"><path d="M-42 0 Q-38 12 0 13 Q38 12 42 0 Q38 8 0 9 Q-38 8 -42 0Z" fill="#b47cff" stroke="#180a30" stroke-width="1.5">${a3SmilT('scale', '1 1;1 1;.45 .8;.45 .8;0 0', 2.1, 0, ' keyTimes="0;.33;.45;.8;1" calcMode="spline" keySplines="0 0 1 1;.5 0 .5 1;0 0 1 1;.6 0 1 1"')}</path></g>
      <path d="M75 131 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z" fill="#fff" opacity="0">${a3Smil('opacity', '0;1;0', .5, 2.05)}</path>
      <g transform="translate(128 58)"><g><ellipse rx="16" ry="5" fill="#05020e" stroke="#b47cff" stroke-width="2"/>${a3SmilT('scale', '0 0;1 1;1 1;0 0', 2, .9, ' keyTimes="0;.12;.7;1"')}</g></g>
      <clipPath id="a3rfClip"><rect x="80" y="58" width="90" height="140"/></clipPath>
      <g clip-path="url(#a3rfClip)"><g opacity="0"><g transform="translate(128 20)"><g>${legs}${a3SmilT('rotate', '0;0;84;90', .9, 1.15, ' keyTimes="0;.35;.85;1"')}</g></g>${a3Smil('opacity', '0;1', .01, 1.15)}${a3SmilT('translate', '0 0;0 30;0 130;0 136', .9, 1.15, ' keyTimes="0;.3;.85;1" calcMode="spline" keySplines=".3 0 .7 1;.5 0 1 1;.3 0 .7 1"')}</g></g>
      <path d="M128 53 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z" fill="#fff" opacity="0">${a3Smil('opacity', '0;1;0', .5, 2.85)}</path>`};
  /* Tidecaller: Flut steigt bis nur noch die Krone herausschaut, fließt im Strudel ab, die Krone dreht sich darauf wie auf einem Abfluss und bleibt liegen */
  const crP = a3P(62, 36, 1.1);
  const crown = `<g transform="translate(${-62} ${-36})"><path d="M48 44 L50 28 L55 40 L59 24 L63 38 L68 25 L70 40 L75 30 L76 44 Q62 36 48 44Z" fill="#e8442a" stroke="#120e08" stroke-width="1.4"/></g>`;
  const wave = (y, c, op, d, ph) => `<path d="M-40 ${y} q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V${y + 200} H-40Z" fill="${c}" opacity="${op}">${a3SmilT('translate', `${ph} 0;${ph - 32} 0`, d, 0, ' repeatCount="indefinite"')}</path>`;
  const lvl = (b) => a3SmilT('translate', `0 0;0 ${(crP[1] + 12 - 168).toFixed(0)};0 ${(crP[1] + 12 - 168).toFixed(0)};0 0`, 3, b, ' keyTimes="0;.45;.62;1" calcMode="spline" keySplines=".3 0 .6 1;0 0 1 1;.5 0 .7 1"');
  DEATH_PROPS.a3flood = {b:`<ellipse cx="75" cy="166" rx="40" ry="7" fill="#1a6a8a" opacity="0">${a3Smil('opacity', '0;.5', .4, 3)}</ellipse>`,
    f:`<clipPath id="a3tdClip"><path d="M30 172 Q30 140 36 100 Q40 46 75 40 Q110 46 114 100 Q120 140 120 172Z"/></clipPath>
      <g clip-path="url(#a3tdClip)"><g>${wave(168, '#1a8aa8', .8, 1.6, 0)}${wave(172, '#3ab8d8', .45, 2.2, -10)}${lvl(0)}</g></g>
      <g opacity="0">${[[60, 150, 0], [82, 140, .3], [70, 120, .6], [90, 96, .9]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#d8fbff" stroke-width="1"><animate attributeName="cy" values="${y};${y - 50}" dur="1s" begin="${b}s" repeatCount="2"/></circle>`).join('')}${a3Smil('opacity', '0;1;1;0', 1.6, .2)}</g>
      <g transform="translate(75 164)" opacity="0"><g fill="none" stroke="#8ae8ff" stroke-width="2">${[22, 15, 8].map((r, i) => `<path d="M${-r} 0 A${r} ${r * .3} 0 1 1 ${r * .7} ${r * .2}" opacity="${.9 - i * .2}"/>`).join('')}${a3SmilT('rotate', '0;-1080', 2, 1.8)}</g>${a3Smil('opacity', '0;1;1;0', 2.2, 1.7, ' keyTimes="0;.15;.8;1"')}${a3SmilT('scale', '1 1', .1, 0)}</g>
      <g opacity="0"><g transform="translate(${crP[0]} ${crP[1]})"><g><g transform="scale(1.1)">${crown}</g>${a3SmilT('rotate', '0;0;-720;-1260;-1420;-1440', 3.2, .4, ' keyTimes="0;.42;.7;.88;.96;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .6 1;.4 0 .6 1;.3 0 .7 1;.3 0 .7 1"')}${a3SmilT('scale', '1 1;1 1;1 .6;1 .45', 3.2, .4, ' keyTimes="0;.62;.8;1" additive="sum"')}</g></g>${a3Smil('opacity', '0;1', .01, 0)}${a3SmilT('translate', `0 0;0 0;0 ${(160 - crP[1]).toFixed(0)};8 ${(160 - crP[1]).toFixed(0)};-6 ${(162 - crP[1]).toFixed(0)};4 ${(163 - crP[1]).toFixed(0)};2 ${(163 - crP[1]).toFixed(0)}`, 3, 1.35, ' keyTimes="0;.18;.5;.62;.76;.9;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"')}</g>`};
}
/* Tod: JS-Teil (SMIL der Figur anhalten) */
const _a3SD = syncDeath;
syncDeath = function(u, el){
  const prev = el.dataset.death || '';
  _a3SD(u, el);
  const st = el.dataset.death || ''; if(prev === st) return;
  const sp = el.querySelector('.sprite'), svg = sp && sp.querySelector(':scope > svg'); if(!svg) return;
  if(!st){ try { svg.unpauseAnimations(); } catch(e){} return; }
  if(['a3cloak', 'a3split', 'a3arrow'].includes(st)){ try { svg.pauseAnimations(); svg.setCurrentTime(0); } catch(e){} }
};
/* Pop Idol: Tod – Mic Drop, danach fällt sie selbst um */
DEATH_STYLE.popidol = 'a3idol';
DEATH_PROPS.a3idol = {b:`<ellipse cx="75" cy="168" rx="56" ry="6" fill="#000" opacity=".35"/>`,
  f:`<g opacity="0"><g><g>${SGMIC(0, 0, .85, -16, '#e8f6ff', '#f6c8ec')}${a3SmilT('rotate', '0;160;250;262;258', 1, .15, ' keyTimes="0;.6;.85;.93;1"')}</g>${a3SmilT('translate', '82 70;92 46;110 158;112 152;113 158', 1, .15, ' keyTimes="0;.22;.82;.9;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 1 .7;.3 0 .7 1;.4 0 1 1"')}</g>${a3Smil('opacity', '0;1', .01, .15)}</g>
    <g fill="none" stroke="#ffa8dc" stroke-width="1.6" stroke-linecap="round" opacity="0"><path d="M120 146 q5 4 0 9 M125 142 q8 7 0 15"/>${a3Smil('opacity', '0;1;0;1;0', 1, .97)}</g>
    <g fill="#fff">${[[60, 150, 1.9], [90, 156, 2.2], [76, 140, 2.5]].map(([x, y, b]) => `<path d="M${x} ${y} l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1Z" opacity="0">${a3Smil('opacity', '0;.9;0', .8, b)}</path>`).join('')}</g>`};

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
