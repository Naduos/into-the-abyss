# 29.11.: Angriffs-Animationen für alle Subklassen nach den Night-Fighter-Regeln
# (Einzelhit / Multihit mit wechselnder Seite / Area über alle Ziele / Serien-Ende mit größerem Abschluss + Nachleuchten).
# Jeder Held hat seine eigene Warteschlange, gleichzeitige Angriffe mehrerer Helden laufen übereinander.

# --- Rahmen: Warteschlange pro Held, Serien-Ende für alle Klassen ---
a0 = s.index("let gxAtkQ = null;")
a1 = s.index("function gxAt(el, cls, html)")
s = s[:a0] + r"""const gxAtkQs = new Map();
function gxAtk(h, t){
  if(gxOff() || !t.el || !h._gxCard || !ATK_FX[h.spec]) return false;
  let q = gxAtkQs.get(h);
  if(!q){ q = {h, ts:[], card:h._gxCard, pierce:h._gxAtkType === 'pierce'}; gxAtkQs.set(h, q); requestAnimationFrame(() => requestAnimationFrame(() => { gxAtkQs.delete(h); gxAtkFlush(q); })); }
  if(!q.ts.includes(t)) q.ts.push(t);
  return true;
}
function gxAtkFlush(q){
  const h = q.h, fx = ATK_FX[h.spec], now = performance.now(); if(!fx) return;
  const gap = h._atkLast ? now - h._atkLast : 1e9;
  if(gap > 650) h._atkN = 0; else h._atkGap = gap;
  h._atkN = (h._atkN || 0) + 1; h._atkLast = now; h._atkCard = q.card;
  const live = q.ts.filter(t => t.el && t.el.isConnected); if(!live.length) return;
  const n = h._atkN, pierce = q.pierce && live.length === 2 && !!fx.pierce, area = live.length > 1 && !pierce;
  const last = (h._gxHitsTotal || 0) > 1 && n >= h._gxHitsTotal;     // letzter Treffer eines Multihits: etwas größer, Schlag etwas wuchtiger
  try { pierce ? fx.pierce(h, live, n, last) : area ? fx.area(h, live, n, last) : fx.hit(h, live[0], n, last); } catch(e){ console.warn('atk fx', e); }
}
""" + s[a1:]

# Night Fighter: alter, eigener Area-Abschluss raus (läuft jetzt über fin)
b0 = s.index("      clearTimeout(h._nfFin);")
b1 = s.index("      }, 420);\n", b0) + len("      }, 420);\n")
s = s[:b0] + s[b1:]

# Karte merken, solange ein Held sie ausspielt (nur Kartenangriffe bekommen die Klassen-Animation)
rep("  const c0 = h.hand[i]; const hi = c0 ? histBegin(h, cardName(c0)) : null;",
    "  const c0 = h.hand[i]; const hi = c0 ? histBegin(h, cardName(c0)) : null; const gxPrevCard = h._gxCard; h._gxCard = c0 ? CARDS[c0.key] : null; h._atkN = 0; h._gxHitsTotal = 0; const gxPrevAT = h._gxAtkType; try { h._gxAtkType = c0 ? (stats(c0).atkType || CARDS[c0.key].atk) : null; } catch(e){ h._gxAtkType = c0 && CARDS[c0.key].atk; }")
rep("  try { return await playCardInner(h, i, target); } finally { histEnd(hi); }",
    "  try { return await playCardInner(h, i, target); } finally { histEnd(hi); h._gxCard = gxPrevCard; h._gxAtkType = gxPrevAT; }")

rep("      const hits = s.hitsMax ? rand(s.hitsMin, s.hitsMax) : s.hits;", "      const hits = s.hitsMax ? rand(s.hitsMin, s.hitsMax) : s.hits; h._gxHitsTotal = hits;")
rep("/* ---------- Kampf-Effekte (29.11.) ---------- */", r"""/* ---------- Angriffs-Bausteine ---------- */
const AXT = s => 'translate(-50%,-50%) ' + (s || '');
const AX = {
  K:1,
  sp(t){ return (t.el && t.el.querySelector('.sprite')) || t.el; },
  box(t){ const sp = AX.sp(t), own = sp === t.el;
    return own ? {el:t.el, x:t.el.offsetWidth / 2, y:t.el.offsetHeight * .5, top:0, bot:t.el.offsetHeight, w:t.el.offsetWidth, h:t.el.offsetHeight}
               : {el:t.el, x:sp.offsetLeft + sp.offsetWidth / 2, y:sp.offsetTop + sp.offsetHeight * .5, top:sp.offsetTop, bot:sp.offsetTop + sp.offsetHeight, w:sp.offsetWidth, h:sp.offsetHeight}; },
  sc(t){ const r = t.el.getBoundingClientRect(); return t.el.offsetWidth ? r.width / t.el.offsetWidth : 1; },
  mid(u){ const r = AX.sp(u).getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top + r.height * .5, r}; },
  put(t, html, o = {}){
    const b = AX.box(t), d = document.createElement('i'); d.className = 'ax ' + (o.cls || ''); if(html) d.innerHTML = AX.K !== 1 ? `<span style="display:block;transform:scale(${AX.K})">${html}</span>` : html;
    d.style.left = (b.x + (o.dx || 0)) + 'px'; d.style.top = ((o.at === 'feet' ? b.bot - 4 : o.at === 'top' ? b.top : b.y) + (o.dy || 0)) + 'px';
    if(o.c) d.style.setProperty('--c', o.c); if(o.z) d.style.zIndex = o.z; b.el.appendChild(d); return d; },
  go(d, kf, dur, o = {}){
    kf = kf.map(k => k.transform != null ? Object.assign({}, k, {transform:AXT(k.transform)}) : k);
    const a = d.animate(kf, {duration:dur, delay:o.delay || 0, easing:o.ease || 'ease-out', fill:'both'});
    a.onfinish = () => d.remove(); setTimeout(() => d.remove(), dur + (o.delay || 0) + 300); return a; },
  icon(t, html, kf, dur, o = {}){ return AX.go(AX.put(t, html, o), kf, dur, o); },
  star(n = 8, r1 = 50, r0 = 20, jit = .14){ const p = []; for(let i = 0; i < n * 2; i++){ const a = Math.PI * i / n - Math.PI / 2, r = (i % 2 ? r0 : r1) * (1 + (Math.random() - .5) * jit * 2); p.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1)); } return p.join(' '); },
  burst(t, c, sz = 64, o = {}){
    const rot = Math.random() * 40 - 20, core = o.core || '#fff';
    const d = AX.put(t, `<svg viewBox="-50 -50 100 100" width="${sz}" height="${sz}"><polygon points="${AX.star(o.n || 8, 50, o.r0 || 17)}" fill="${c}"/><polygon points="${AX.star(o.n || 8, 28, 10)}" fill="${core}" opacity=".95"/></svg>`, Object.assign({cls:'ax-g', c, z:26}, o));
    return AX.go(d, [{transform:`scale(.25) rotate(${rot}deg)`, opacity:1}, {transform:`scale(1) rotate(${rot + 14}deg)`, opacity:1, offset:.35}, {transform:`scale(1.25) rotate(${rot + 24}deg)`, opacity:0}], o.dur || 300, o); },
  ring(t, c, sz = 80, o = {}){
    const d = AX.put(t, '', Object.assign({cls:'ax-ring', c}, o)); d.style.width = d.style.height = sz * AX.K + 'px'; const f = o.flat ? ' scaleY(.3)' : '';
    return AX.go(d, [{transform:`scale(.2)${f}`, opacity:1}, {transform:`scale(${o.s || 1.8})${f}`, opacity:0}], o.dur || 420, o); },
  SHAPE:{
    dot:(c, z) => `<b class="ax-dot" style="width:${z}px;height:${z}px;background:${c};box-shadow:0 0 ${z}px ${c}"></b>`,
    shard:(c, z) => `<svg viewBox="-6 -3 12 6" width="${z * 2.4}" height="${z * 1.2}"><path d="M-6 0 L0 -3 L6 0 L0 3Z" fill="${c}" stroke="#fff" stroke-width=".6"/></svg>`,
    coin:(c, z) => `<svg viewBox="-5 -5 10 10" width="${z * 1.6}" height="${z * 1.6}"><circle r="4.3" fill="#f2c14a" stroke="#8a5a10" stroke-width="1.1"/><path d="M-1.5 -2.2 Q1 -2.8 1.6 -.6" stroke="#fff6c0" stroke-width="1" fill="none"/></svg>`,
    drop:(c, z) => `<svg viewBox="-5 -8 10 13" width="${z * 1.4}" height="${z * 1.8}"><path d="M0 -7 Q4 -1 4 1.5 A4 4 0 0 1 -4 1.5 Q-4 -1 0 -7Z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".7"/><circle cx="-1.3" cy="1" r="1" fill="#fff" opacity=".7"/></svg>`,
    leaf:(c, z) => `<svg viewBox="-6 -3 12 6" width="${z * 2.2}" height="${z * 1.1}"><path d="M-6 0 Q0 -4 6 0 Q0 4 -6 0Z" fill="${c}"/><path d="M-5 0 H5" stroke="rgba(0,0,0,.3)" stroke-width=".6"/></svg>`,
    glint:(c, z) => `<svg viewBox="-6 -6 12 12" width="${z * 2.2}" height="${z * 2.2}"><path d="M0 -6 Q.8 -.8 6 0 Q.8 .8 0 6 Q-.8 .8 -6 0 Q-.8 -.8 0 -6Z" fill="${c}"/></svg>`,
    dust:(c, z) => `<b class="ax-dot" style="width:${z}px;height:${z}px;background:radial-gradient(${c},rgba(0,0,0,0) 70%)"></b>`,
    bubble:(c, z) => `<b class="ax-dot" style="width:${z}px;height:${z}px;border:1.5px solid ${c};background:rgba(255,255,255,.15)"></b>`,
  },
  sparks(t, c, k = 8, o = {}){
    const sh = AX.SHAPE[o.shape || 'dot'];
    for(let i = 0; i < k; i++){
      const a = o.dir != null ? o.dir + (Math.random() - .5) * (o.spread || 1.6) : Math.random() * Math.PI * 2, dist = (o.dist || 46) * (.55 + Math.random() * .6);
      const dx = Math.cos(a) * dist, dy = Math.sin(a) * dist, g = o.grav || 0, r = (Math.random() - .5) * (o.spin || 0), z = (o.sz || 5) * (.7 + Math.random() * .6);
      const d = AX.put(t, sh(Array.isArray(c) ? c[i % c.length] : c, z), Object.assign({}, o, {cls:'', c:null}));
      const gr = o.grow ? 2.2 : .4;
      AX.go(d, [{transform:`translate(0px,0px) rotate(${Math.atan2(dy, dx)}rad) scale(1)`, opacity:1},
                {transform:`translate(${dx * .7}px,${dy * .7 + g * .25}px) rotate(${Math.atan2(dy, dx) + r * .5}rad) scale(${o.grow ? 1.5 : .95})`, opacity:o.grow ? .8 : 1, offset:.5},
                {transform:`translate(${dx}px,${dy + g}px) rotate(${Math.atan2(dy, dx) + r}rad) scale(${gr})`, opacity:0}], (o.dur || 380) * (.8 + Math.random() * .4), Object.assign({}, o, {ease:'cubic-bezier(.2,.7,.4,1)'}));
    } },
  flash(t, c, o = {}){ const sp = AX.sp(t); if(!sp) return; const b0 = (t.el && t.el.matches && t.el.matches('.done,.idle,.dead')) ? getComputedStyle(sp).filter : 'none', bs = b0 && b0 !== 'none' ? b0 + ' ' : '';   // ausgegraute Helden bleiben beim Aufleuchten grau
    sp.animate([{filter:b0 || 'none'}, {filter:`${bs}brightness(${o.b || 1.6}) drop-shadow(0 0 ${o.r || 10}px ${c})`, offset:.25}, {filter:b0 || 'none'}], {duration:o.dur || 320, delay:o.delay || 0}); },
  knock(t, px = 6, o = {}){ const sp = AX.sp(t); if(!sp) return; const y = o.y || 0, r = o.rot || 0;
    sp.animate([{transform:'translate(0,0)'}, {transform:`translate(${px}px,${y}px) rotate(${r}deg)`, offset:.3}, {transform:'translate(0,0)'}], {duration:o.dur || 180, delay:o.delay || 0, composite:'add'}); },
  slash(t, c, o = {}){                                               // Sichelhieb: farbige Klinge mit hellem Kern, wird von links nach rechts aufgezogen
    const L = o.len || 120, th = o.th || 10, ang = o.ang || 0, fl = o.flip ? ' scaleX(-1)' : '', core = o.core || '#fff';
    const html = `<svg viewBox="0 0 120 60" width="${L}" height="${L / 2}"><path d="M2 54 Q60 ${-6 - th} 118 54 Q60 ${8 - th * .2} 2 54Z" fill="${c}"/><path d="M14 50 Q60 ${4 - th * .6} 106 50 Q60 ${10} 14 50Z" fill="${core}" opacity=".9"/></svg>`;
    const d = AX.put(t, html, Object.assign({cls:'ax-g', c, z:25}, o));
    return AX.go(d, [{transform:`rotate(${ang}deg)${fl} scale(.9)`, clipPath:'inset(-30% 100% -30% -30%)', opacity:1},
                     {transform:`rotate(${ang}deg)${fl} scale(1)`, clipPath:'inset(-30% -30% -30% -30%)', opacity:1, offset:.45},
                     {transform:`rotate(${ang + 6}deg)${fl} scale(1.05)`, clipPath:'inset(-30% -30% -30% 100%)', opacity:.3}], o.dur || 280, Object.assign({}, o, {ease:'cubic-bezier(.3,0,.3,1)'})); },
  layer(ms){ return gxLayer('', ms); },
  streak(h, t, html, o = {}){                                        // Linie vom Helden zum Ziel (Leuchtspur, Kette …) in einer Bildschirm-Ebene
    const A = AX.mid(h), B = AX.mid(t), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), sc = AX.sc(t);
    const Ly = AX.layer((o.dur || 300) + (o.delay || 0) + 200), d = document.createElement('i'); d.className = 'ax-streak ' + (o.cls || '');
    d.style.cssText = `left:${A.x}px;top:${A.y}px;width:${L}px;height:${(o.h || 12) * sc}px;margin-top:${-(o.h || 12) * sc / 2}px;transform:rotate(${Math.atan2(dy, dx)}rad);--c:${o.c || '#fff'}`;
    d.innerHTML = typeof html === 'function' ? html(L, (o.h || 12) * sc) : (html || ''); Ly.appendChild(d);
    d.animate(o.kf || [{clipPath:'inset(-50% 100% -50% 0)', opacity:1}, {clipPath:'inset(-50% 0 -50% 0)', opacity:1, offset:.5}, {clipPath:'inset(-50% 0 -50% 100%)', opacity:.4}],
              {duration:o.dur || 300, delay:o.delay || 0, easing:o.ease || 'cubic-bezier(.3,0,.4,1)', fill:'both'});
    return d; },
  proj(h, t, html, o = {}){                                          // Geschoss vom Helden zum Ziel (leichter Bogen, optional Spur)
    const A = AX.mid(h), B = AX.mid(t), dx = B.x - A.x + (o.ox || 0), dy = B.y - A.y + (o.oy || 0), sc = AX.sc(t), dur = o.dur || 260, arc = o.arc ?? 30;
    const Ly = AX.layer(dur + (o.delay || 0) + 400), d = document.createElement('i'); d.className = 'ax-proj ' + (o.cls || ''); d.innerHTML = html;
    d.style.cssText = `left:${A.x}px;top:${A.y}px;--c:${o.c || '#fff'}`; Ly.appendChild(d);
    const P = p => [dx * p, dy * p - arc * 4 * p * (1 - p)], kf = [];
    for(let i = 0; i <= 8; i++){ const p = i / 8, [x, y] = P(p), [x2, y2] = P(Math.min(1, p + .05)), r = o.rot ? Math.atan2(y2 - y, x2 - x) : 0;
      kf.push({transform:`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${r}rad) scale(${sc * (o.s0 || .8 + .2 * p)})`, opacity:i === 8 ? .9 : 1}); }
    d.animate(kf, {duration:dur, delay:o.delay || 0, easing:'cubic-bezier(.4,0,.8,.6)', fill:'both'}); setTimeout(() => d.remove(), dur + (o.delay || 0) + 20);
    if(o.trail) for(let i = 1; i < 7; i++) setTimeout(() => {
      const [x, y] = P(i / 7), e = document.createElement('b'); e.className = 'ax-trail'; e.style.cssText = `left:${A.x + x}px;top:${A.y + y}px;background:${o.trail};box-shadow:0 0 8px ${o.trail};width:${10 * sc}px;height:${10 * sc}px`; Ly.appendChild(e);
      e.animate([{transform:'translate(-50%,-50%) scale(1)', opacity:.8}, {transform:'translate(-50%,-50%) scale(.2)', opacity:0}], {duration:260, fill:'forwards'}); }, (o.delay || 0) + dur * i / 7);
    return dur + (o.delay || 0); },
  bolt(h, t, c, o = {}){                                             // Blitz: zackige Linie, zweimal neu gezuckt
    const A = AX.mid(h), B = AX.mid(t), Ly = AX.layer(520 + (o.delay || 0)), sc = AX.sc(t);
    const mk = () => { const n = 9, p = []; for(let i = 0; i <= n; i++){ const f = i / n, j = (i && i < n) ? (Math.random() - .5) * 34 * sc : 0; p.push(`${A.x + (B.x - A.x) * f + j * .3},${A.y + (B.y - A.y) * f + j}`); } return p.join(' '); };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'ax-bolt'); svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight);
    svg.innerHTML = `<polyline points="${mk()}" stroke="${c}" stroke-width="${7 * sc}" fill="none" stroke-linejoin="round" opacity=".75"/><polyline points="${mk()}" stroke="#fff" stroke-width="${2.5 * sc}" fill="none" stroke-linejoin="round"/>`;
    Ly.appendChild(svg); svg.style.opacity = 0;
    setTimeout(() => { svg.style.opacity = 1; }, o.delay || 0);
    setTimeout(() => { svg.querySelectorAll('polyline').forEach(pl => pl.setAttribute('points', mk())); }, (o.delay || 0) + 60);
    setTimeout(() => svg.animate([{opacity:1}, {opacity:0}], {duration:160, fill:'forwards'}), (o.delay || 0) + 120); },
  band(ts, o = {}){                                                  // Area: Band über alle Ziele, gibt die Position jedes Ziels (0..1) zurück
    const rs = ts.map(t => AX.sp(t).getBoundingClientRect()), sc = AX.sc(ts[0]), pad = (o.fin ? 50 : 30) * sc;
    const x0 = Math.min(...rs.map(r => r.left)) - pad, x1 = Math.max(...rs.map(r => r.right)) + pad;
    const y = o.y === 'feet' ? rs.reduce((a, r) => a + r.bottom, 0) / rs.length - 4 * sc : rs.reduce((a, r) => a + r.top + r.height * .5, 0) / rs.length;
    const hh = (o.h || 44) * (o.fin ? 1.5 : 1) * sc * (o.y === 'feet' ? 1.6 : 1), dur = o.dur || 420;
    const Ly = AX.layer(dur + (o.delay || 0) + 200), d = document.createElement('i'); d.className = 'ax-band' + (o.y === 'feet' ? ' feet' : '') + (o.fin ? ' fin' : '') + (o.cls ? ' ' + o.cls : '');
    d.style.cssText = `left:${x0}px;top:${y}px;width:${x1 - x0}px;height:${hh}px;margin-top:${-hh / 2}px;--c1:${o.c1};--c2:${o.c2 || o.c1}`; Ly.appendChild(d);
    d.animate(o.fin ? [{clipPath:'inset(0 100% 0 0)', opacity:1}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.4}, {clipPath:'inset(0 0 0 0)', opacity:0}]
                    : [{clipPath:'inset(0 100% 0 0)', opacity:1}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.55}, {clipPath:'inset(0 0 0 100%)', opacity:.2}],
              {duration:dur, delay:o.delay || 0, easing:'cubic-bezier(.3,0,.3,1)', fill:'both'});
    return rs.map(r => Math.max(0, Math.min(1, (r.left + r.width / 2 - x0) / (x1 - x0)))); },
  afterglow(t, c, delay = 0){                                        // Serien-Ende: großer Ring, weißer Stern, kurzes Aufleuchten
    AX.ring(t, c, 90, {delay, s:2.2, dur:460});
    AX.burst(t, c, 80, {delay, core:'#fff', dur:420});
    AX.flash(t, c, {delay, b:1.7, r:14, dur:460}); AX.knock(t, 10, {delay, dur:220}); },
};
function axSpec(def){                                                // Einheitliche Regeln: hit / area / fin aus einem Kern-Effekt
  const snd = (h, o) => { try { AUDIO.sfx('atk', Object.assign({k:typeof def.snd === 'function' ? def.snd(h) : def.snd}, o)); } catch(e){} };
  return {
    hit(h, t, n, last){ snd(h, {n, last}); AX.K = last ? 1.18 : 1; try { def.core(h, t, {n, delay:0, last}); } finally { AX.K = 1; } },
    area(h, ts, n, last){ snd(h, {n, area:true, last}); if(def.area) return def.area(h, ts, {n, last});
      const fr = def.band ? AX.band(ts, Object.assign({}, def.band(h, n), last ? {fin:true} : {})) : null;
      AX.K = last ? 1.15 : 1; try { ts.forEach((t, i) => def.core(h, t, {n, area:true, i, last, delay:fr ? 50 + 230 * fr[i] : 30 + i * 80})); } finally { AX.K = 1; } },
    pierce(h, ts, n, last){ snd(h, {n, pierce:true, last}); const [a, b] = ts, [c1] = def.cols(h), d2 = def.pierceDelay || 190;
      AX.K = last ? 1.18 : 1; try { def.core(h, a, {n, delay:0, last}); } finally { AX.K = 1; }
      if(!def.travel) AX.streak(a, b, AXS.tracer(c1), {h:9, delay:d2 - 70, dur:220, c:c1});
      AX.K = last ? .95 : .8; try { def.core(h, b, {n, delay:d2, from:a, pierce:true, last}); } finally { AX.K = 1; } },
  };
}
const AXS = {
  cross:`<svg viewBox="-30 -30 60 60" width="56" height="56"><path d="M-4 -27 H4 V-7 H22 V1 H4 V27 H-4 V1 H-22 V-7 H-4Z" fill="#fff8d6"/><path d="M-1.5 -24 H1.5 V24 H-1.5Z M-19 -4.5 H19 V-1.5 H-19Z" fill="#fff"/></svg>`,
  axe:`<svg viewBox="-40 -62 80 124" width="70" height="108"><rect x="-3.5" y="-52" width="7" height="110" rx="3" fill="#7a4a22" stroke="#2a1608" stroke-width="2"/><path d="M3 -50 Q38 -52 40 -20 Q38 8 3 6 Q14 -22 3 -50Z" fill="#c9ced6" stroke="#26262c" stroke-width="2.5"/><path d="M32 -42 Q40 -22 33 -2" stroke="#fff" stroke-width="2.5" fill="none" opacity=".85"/><rect x="-5" y="-12" width="10" height="16" rx="2" fill="#3a2410"/></svg>`,
  crack:`<svg viewBox="-62 -10 124 20" width="132" height="22"><path d="M-60 1 L-44 -3 L-33 2 L-18 -3 L-6 3 L6 -2 L18 3 L31 -3 L45 2 L60 -1 M-18 -3 L-22 -8 M18 3 L24 8 M31 -3 L35 -8" stroke="#1a0a04" stroke-width="4.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-60 1 L-44 -3 L-33 2 L-18 -3 L-6 3 L6 -2 L18 3 L31 -3 L45 2 L60 -1" stroke="#ff8a3a" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>`,
  spear:`<svg viewBox="0 -9 160 18" width="150" height="17"><rect x="0" y="-2.6" width="122" height="5.2" rx="2.5" fill="#8a5a2a" stroke="#2a1608" stroke-width="1.5"/><rect x="104" y="-4" width="8" height="8" rx="1.5" fill="#c9a24a" stroke="#4a3608" stroke-width="1.2"/><path d="M116 -8 L159 0 L116 8 L122 0Z" fill="#efd998" stroke="#4a3608" stroke-width="1.5"/><path d="M122 -1 L155 0" stroke="#fff" stroke-width="1.2" opacity=".8"/></svg>`,
  fireball:`<i class="ax-fb"></i>`,
  shard:`<svg viewBox="-22 -8 44 16" width="44" height="16"><path d="M-20 0 L-5 -7 L20 0 L-5 7Z" fill="#bff4ff" stroke="#fff" stroke-width="1.5"/><path d="M-5 -7 L-2 0 L-5 7" stroke="#6ad0f0" stroke-width="1.2" fill="none"/></svg>`,
  claws:(c) => `<svg viewBox="-50 -50 100 100" width="92" height="92">${[-20, 0, 20].map(x => `<path d="M${x - 14} -42 Q${x + 6} -4 ${x - 4} 42" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x - 14} -42 Q${x + 6} -4 ${x - 4} 42" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}</svg>`,
  vines:`<svg viewBox="-50 -100 100 100" width="120" height="120"><g fill="none" stroke-linecap="round"><path d="M-22 0 C-32 -30 8 -42 -6 -74 C-12 -88 4 -96 7 -86" stroke="#2f7a3a" stroke-width="6"/><path d="M20 0 C30 -24 -6 -46 12 -70 C18 -80 9 -88 2 -82" stroke="#2f7a3a" stroke-width="6"/><path d="M0 0 C-6 -20 9 -36 0 -56" stroke="#3a8a3a" stroke-width="5"/><path d="M-22 0 C-32 -30 8 -42 -6 -74" stroke="#8ae08a" stroke-width="1.6"/><path d="M20 0 C30 -24 -6 -46 12 -70" stroke="#8ae08a" stroke-width="1.6"/></g><g fill="#5ac85a"><ellipse cx="-16" cy="-40" rx="7" ry="3.5" transform="rotate(-30 -16 -40)"/><ellipse cx="17" cy="-52" rx="7" ry="3.5" transform="rotate(25 17 -52)"/><ellipse cx="4" cy="-30" rx="6" ry="3" transform="rotate(-15 4 -30)"/><ellipse cx="-4" cy="-76" rx="6" ry="3" transform="rotate(40 -4 -76)"/></g></svg>`,
  beam:`<i class="ax-beam"></i>`,
  halo:`<svg viewBox="-40 -12 80 24" width="84" height="26"><ellipse rx="34" ry="8" fill="none" stroke="currentColor" stroke-width="4"/><ellipse rx="34" ry="8" fill="none" stroke="#fff" stroke-width="1.4"/></svg>`,
  cross2:(c) => `<svg viewBox="-40 -40 80 80" width="74" height="74"><path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  smoke:`<i class="ax-smoke"></i>`,
  crosshair:(c) => `<svg viewBox="-30 -30 60 60" width="62" height="62"><circle r="19" fill="none" stroke="${c}" stroke-width="3"/><circle r="3" fill="${c}"/><path d="M0 -28 V-12 M0 12 V28 M-28 0 H-12 M12 0 H28" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
  arrow:`<svg viewBox="-30 -6 60 12" width="56" height="12"><path d="M-28 0 H20" stroke="#fff" stroke-width="2.5"/><path d="M14 -5 L28 0 L14 5Z" fill="#fff"/><path d="M-28 -5 L-20 0 L-28 5" stroke="#ff9a9a" stroke-width="2" fill="none"/></svg>`,
  swirl:(c) => `<svg viewBox="-50 -50 100 100" width="104" height="104"><g fill="none" stroke-linecap="round"><path d="M-40 0 A40 22 0 0 1 30 -14" stroke="${c}" stroke-width="5"/><path d="M38 6 A40 22 0 0 1 -26 18" stroke="${c}" stroke-width="4" opacity=".8"/><path d="M-26 -10 A26 14 0 0 1 22 -6" stroke="#fff" stroke-width="2.2"/><path d="M24 4 A26 14 0 0 1 -18 10" stroke="#fff" stroke-width="1.6" opacity=".7"/></g></svg>`,
  portal:`<i class="ax-portal"></i>`,
  crescent:(c) => `<svg viewBox="-20 -30 40 60" width="34" height="52"><path d="M-6 -28 Q22 0 -6 28 Q8 0 -6 -28Z" fill="${c}"/><path d="M-3 -20 Q14 0 -3 20 Q6 0 -3 -20Z" fill="#fff"/></svg>`,
  chain:(L, hh) => `<svg width="${L}" height="${hh}"><line x1="0" y1="${hh / 2}" x2="${L}" y2="${hh / 2}" stroke="#2a5a58" stroke-width="${hh * .7}" stroke-dasharray="${hh * 1.1} ${hh * .45}" stroke-linecap="round"/><line x1="0" y1="${hh / 2}" x2="${L}" y2="${hh / 2}" stroke="#5ff0e0" stroke-width="${hh * .45}" stroke-dasharray="${hh * 1.1} ${hh * .45}" stroke-linecap="round"/><line x1="0" y1="${hh / 2}" x2="${L}" y2="${hh / 2}" stroke="#fff" stroke-width="${hh * .12}" stroke-dasharray="${hh * 1.1} ${hh * .45}" opacity=".8"/></svg>`,
  tracer:(c) => (L, hh) => `<i class="ax-tracer" style="--c:${c}"></i>`,
  rune:(c) => `<svg viewBox="-40 -40 80 80" width="76" height="76"><circle r="32" fill="rgba(40,10,70,.35)" stroke="${c}" stroke-width="3"/><circle r="25" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="4 4"/><path d="M0 -20 V20 M0 -20 L-12 -6 M0 -6 L12 6 M-10 14 L10 14" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M0 -20 V20 M0 -20 L-12 -6 M0 -6 L12 6 M-10 14 L10 14" stroke="${c}" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>`,
  ghammer:`<svg viewBox="-42 -62 84 124" width="60" height="88" opacity=".8"><rect x="-4.5" y="-30" width="9" height="88" rx="3" fill="rgba(255,190,90,.5)" stroke="#ffe0a0" stroke-width="2"/><rect x="-36" y="-58" width="72" height="32" rx="6" fill="rgba(255,176,58,.55)" stroke="#fff1c8" stroke-width="2.5"/><path d="M-30 -50 H30" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-36 -42 H36" stroke="#7ae8ff" stroke-width="1.2" opacity=".6"/></svg>`,
  glove:`<svg viewBox="-38 -26 76 52" width="70" height="48"><rect x="-37" y="-13" width="11" height="26" rx="3" fill="#f4f0e8" stroke="#3a0a06" stroke-width="2"/><path d="M-28 -9 Q-28 -23 -10 -23 H14 Q34 -23 34 0 Q34 23 12 23 H-10 Q-28 23 -28 9Z" fill="#e0342a" stroke="#3a0a06" stroke-width="2.5"/><path d="M-12 -23 Q-18 -6 -4 5 Q6 10 14 6" stroke="#3a0a06" stroke-width="2" fill="none"/><path d="M2 -17 Q18 -19 26 -8" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/></svg>`,
  pow:(sz) => `<svg viewBox="-50 -50 100 100" width="${sz}" height="${sz}"><polygon points="${AX.star(11, 50, 30, .3)}" fill="#ffe14a" stroke="#1a0a00" stroke-width="3.5" stroke-linejoin="round"/><polygon points="${AX.star(11, 30, 17, .3)}" fill="#ff5a2a"/><circle r="9" fill="#fff"/></svg>`,
  palm:(c) => `<svg viewBox="-30 -30 60 60" width="54" height="54"><path d="M-14 22 Q-22 4 -18 -10 Q-16 -18 -10 -16 L-8 -24 Q-4 -30 1 -24 L2 -26 Q7 -31 11 -24 L13 -20 Q18 -24 20 -16 L18 6 Q16 20 4 24Z" fill="${c}" stroke="#0e2a12" stroke-width="2" opacity=".9"/></svg>`,
  tentacle:`<svg viewBox="-20 -100 40 100" width="54" height="134"><defs><linearGradient id="axTg" x1="0" x2="1"><stop offset="0" stop-color="#1e4a30"/><stop offset=".6" stop-color="#3a7a4a"/><stop offset="1" stop-color="#1a3a26"/></linearGradient></defs><path d="M-10 0 C-14 -30 8 -50 -2 -78 C-6 -92 6 -100 10 -92 C4 -82 20 -56 10 0Z" fill="url(#axTg)" stroke="#5aff9a" stroke-width="1.4"/><g fill="#a8ffc8" opacity=".75"><circle cx="5" cy="-12" r="2.4"/><circle cx="6" cy="-28" r="2.1"/><circle cx="5" cy="-44" r="1.8"/><circle cx="3" cy="-60" r="1.5"/></g></svg>`,
  mist:`<i class="ax-mist"></i>`,
  wave:`<svg viewBox="-70 -50 140 80" width="140" height="80"><defs><linearGradient id="axWv" y1="0" y2="1" x1="0" x2="0"><stop offset="0" stop-color="#8ae8ff"/><stop offset=".5" stop-color="#2a9ad0"/><stop offset="1" stop-color="#0e4a7a"/></linearGradient></defs><path d="M-68 28 Q-60 -4 -24 -26 Q8 -44 38 -30 Q52 -22 48 -10 Q40 -22 26 -18 Q42 0 34 28Z" fill="url(#axWv)" opacity=".92"/><path d="M-50 4 Q-30 -22 0 -34 Q26 -42 44 -24" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M26 -18 Q40 -20 48 -10" stroke="#fff" stroke-width="2.5" fill="none"/></svg>`,
};
Object.assign(AXS, {
  jaw:(c) => `<svg viewBox="-32 -14 64 28" width="66" height="29"><path d="M-30 4 Q0 -16 30 4" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-30 4 Q0 -16 30 4" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M-21 -2 L-17 10 L-13 -5Z M-6 -6 L-2 8 L2 -6Z M9 -5 L13 10 L17 -2Z" fill="#fff8f0" stroke="#3a0a0a" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  web:`<svg viewBox="-40 -40 80 80" width="84" height="84"><g fill="none" stroke="#e0ffd8" stroke-width="1.3" opacity=".9">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M0 0 L${(Math.cos(i * Math.PI / 4) * 38).toFixed(1)} ${(Math.sin(i * Math.PI / 4) * 38).toFixed(1)}"/>`).join('')}${[12, 22, 32].map(r => `<polygon points="${[0, 1, 2, 3, 4, 5, 6, 7].map(i => (Math.cos(i * Math.PI / 4) * r).toFixed(1) + ',' + (Math.sin(i * Math.PI / 4) * r).toFixed(1)).join(' ')}"/>`).join('')}</g></svg>`,
  zarrow:`<svg viewBox="-36 -9 72 18" width="70" height="18"><path d="M-34 0 L-24 -4 L-14 3 L-4 -3 L6 2 L14 0" stroke="#8ac8ff" stroke-width="2.4" fill="none" stroke-linejoin="round" opacity=".9"/><path d="M-30 0 H20" stroke="#fff" stroke-width="2.2"/><path d="M16 -6.5 L34 0 L16 6.5 L21 0Z" fill="#e8f8ff" stroke="#5aa0ff" stroke-width="1.4"/><path d="M-30 0 L-35 -5 M-30 0 L-35 5 M-25 0 L-30 -5 M-25 0 L-30 5" stroke="#bfe8ff" stroke-width="1.6"/></svg>`,
  zap:`<svg viewBox="-40 -40 80 80" width="78" height="78"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0 L10 -8 L6 -16 L18 -28" stroke="#bfe8ff" stroke-width="3"/><path d="M0 0 L-12 -4 L-14 -14 L-28 -18" stroke="#bfe8ff" stroke-width="2.6"/><path d="M0 0 L4 12 L-4 20 L2 32" stroke="#bfe8ff" stroke-width="2.6"/><path d="M0 0 L14 6 L22 2 L32 10" stroke="#bfe8ff" stroke-width="2.2"/><path d="M0 0 L10 -8 L6 -16 L18 -28 M0 0 L-12 -4 L-14 -14 L-28 -18 M0 0 L4 12 L-4 20 L2 32 M0 0 L14 6 L22 2 L32 10" stroke="#fff" stroke-width="1"/></g></svg>`,
});
let axTid = 0;
function axTentPath(P, w0, n = 16){                                 // Tentakel-Umriss aus einer Mittellinie (kubische Kurve), läuft spitz zu
  const B = (t, i) => { const u = 1 - t; return u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]; };
  const D = (t, i) => { const u = 1 - t; return 3 * u * u * (P[1][i] - P[0][i]) + 6 * u * t * (P[2][i] - P[1][i]) + 3 * t * t * (P[3][i] - P[2][i]); };
  const L = [], R = [], S = [];
  for(let k = 0; k <= n; k++){ const t = k / n, x = B(t, 0), y = B(t, 1); let dx = D(t, 0), dy = D(t, 1); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = w0 * (1 - t * .88), nx = -dy, ny = dx;
    L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); S.push([x + nx * w * .45, y + ny * w * .45]); }
  const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const body = 'M' + f(L[0]) + L.slice(1).map(p => ' L' + f(p)).join('') + ' L' + R.slice().reverse().map(f).join(' L') + ' Z';
  const suck = 'M' + f(S[1]) + S.slice(2, n - 2).map(p => ' L' + f(p)).join('');
  return [body, suck];
}
function axHoles(t, k, delay, H){                                    // Multihit: drei Löcher im Boden, bleiben bis zum Ende der Serie
  const now = performance.now();
  if(!t._axH || !t._axH.isConnected){
    const hole = x => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="2" rx="${18 * k}" ry="${5.5 * k}" fill="url(#axHg)"/><path d="M${(-15 * k).toFixed(1)} 1 Q0 ${(-5 * k).toFixed(1)} ${(15 * k).toFixed(1)} 1" fill="none" stroke="#5aff9a" stroke-width="1.4" opacity=".75"/></g>`;
    const el = AX.put(t, `<svg viewBox="-110 -40 220 80" width="220" height="80"><defs><radialGradient id="axHg"><stop offset="0" stop-color="#020806"/><stop offset=".55" stop-color="#0a1a12"/><stop offset=".8" stop-color="#2a7a4a" stop-opacity=".9"/><stop offset="1" stop-color="#5aff9a" stop-opacity="0"/></radialGradient></defs>${H.map(hole).join('')}</svg>`, {at:'feet', dy:2, z:21, cls:'ax-holes'}); el.style.transform = 'translate(-50%,-50%)';
    [...el.querySelectorAll('g')].forEach((g, i) => g.animate([{transform:`translate(${H[i]}px,0) scale(0)`, opacity:0}, {transform:`translate(${H[i]}px,0) scale(1)`, opacity:1}], {duration:220, delay:delay + i * 60, fill:'both', easing:'cubic-bezier(.2,1.4,.4,1)'}));
    t._axH = el;
  }
  const el = t._axH; clearTimeout(el._rm);
  el._rm = setTimeout(() => { el.animate([{opacity:1}, {opacity:0}], {duration:300, fill:'forwards'}).onfinish = () => { el.remove(); if(t._axH === el) t._axH = null; }; }, delay + 1300);
}
function axTentacle(t, o){
  const id = 'axT' + (++axTid), sd = o.side || 1, k = o.s || 1, W = 10;
  const xs = o.xs || 1, pose = q => q.map(([x, y]) => [x * sd * k * xs, y * k]);
  const P = [ pose([[0, 0], [0, -4], [1, -8], [2, -12]]),                // nur die Spitze schaut heraus
              pose([[0, 0], [-6, -34], [10, -70], [-2, -104]]),          // richtet sich auf (S-Kurve)
              pose([[0, 0], [-8, -40], [6, -88], [24, -96]]),            // holt aus, Spitze kippt zum Ziel
              pose([[0, 0], [-6, -44], [26, -96], [40, -58]]),           // schlägt aufs Ziel
              pose([[0, 0], [-6, -42], [22, -90], [34, -62]]),           // nachfedern
              pose([[0, 0], [0, -4], [1, -8], [2, -12]]) ];              // zurück in den Boden
  const paths = P.map(p => axTentPath(p, W * k));
  const html = `<svg viewBox="-80 -150 160 300" width="160" height="300"><defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0e2a1c"/><stop offset=".45" stop-color="#2f6a48"/><stop offset=".7" stop-color="#3e8a5a"/><stop offset="1" stop-color="#14382a"/></linearGradient>
    <radialGradient id="${id}h"><stop offset="0" stop-color="#020806"/><stop offset=".55" stop-color="#0a1a12"/><stop offset=".8" stop-color="#2a7a4a" stop-opacity=".9"/><stop offset="1" stop-color="#5aff9a" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="axTh" cx="0" cy="2" rx="${18 * k}" ry="${5.5 * k}" fill="url(#${id}h)"/>
    <path class="axTb" d="${paths[0][0]}" fill="url(#${id})" stroke="#0a1e14" stroke-width="1.6" stroke-linejoin="round"/>
    <path class="axTs" d="${paths[0][1]}" fill="none" stroke="#b8ffd0" stroke-width="${2.6 * k}" stroke-linecap="round" stroke-dasharray="0.1 ${6 * k}" opacity=".75"/>
    <path class="axTr" d="M${(-14 * k).toFixed(1)} 1 Q0 ${(-5 * k).toFixed(1)} ${(14 * k).toFixed(1)} 1" fill="none" stroke="#5aff9a" stroke-width="1.4" opacity=".7"/></svg>`;
  const d = AX.put(t, html, {at:'feet', dx:o.dx || 0, dy:2, z:o.front ? 26 : 22, cls:'ax-tent'});
  const dur = 760, dl = o.delay || 0, offs = [0, .22, .38, .48, .62, 1];
  const kf = i => paths.map((p, j) => ({d:`path("${p[i]}")`, offset:offs[j]}));
  const ease = {easing:'cubic-bezier(.4,0,.3,1)'};
  d.querySelector('.axTb').animate(kf(0).map(x => Object.assign(x, ease)), {duration:dur, delay:dl, fill:'both'});
  d.querySelector('.axTs').animate(kf(1).map(x => Object.assign(x, ease)), {duration:dur, delay:dl, fill:'both'});
  if(o.noHole){ d.querySelector('.axTh').remove(); d.querySelector('.axTr').remove(); }
  else d.querySelector('.axTh').animate([{transform:'scale(0)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.12}, {transform:'scale(1)', opacity:1, offset:.85}, {transform:'scale(.2)', opacity:0}], {duration:dur + 120, delay:dl, fill:'both'});
  if(!o.noHole) d.querySelector('.axTr').animate([{opacity:0}, {opacity:.8, offset:.15}, {opacity:.5, offset:.8}, {opacity:0}], {duration:dur + 120, delay:dl, fill:'both'});
  d.animate([{transform:AXT('')}, {transform:AXT('')}], {duration:dur + 160, delay:dl, fill:'both'}).onfinish = () => d.remove();
  setTimeout(() => d.remove(), dur + dl + 400);
}
const axEl = h => { const d = h._atkCard; if(h.spec === 'fire') return 'fire'; if(h.spec === 'ice') return 'ice'; if(h.spec === 'storm') return 'light';
  if(d && d.el) return d.el; if(d && d.giftEl) return ['fire', 'ice', 'light'][(h._atkN || 0) % 3]; return 'fire'; };
const AX_EL = {fire:['#ff7a1a', '#ffd24a'], ice:['#8fe8ff', '#e8fbff'], light:['#ffe94a', '#bfe8ff']};
const axCel = h => !!(h.m2 && h.m2.wrath) ? ['#ff5a3a', '#ffd76a'] : ['#ffe9a8', '#ffffff'];
const axSpi = h => h.m2 && h.m2.spirit;
const ATK_DEFS = {
  templar:{ cols:() => ['#ffd76a', '#fff3c0'], snd:'holy', band:() => ({c1:'#ffd76a', c2:'#fff6d0', h:46}),
    core(h, t, o){ const c = '#ffd76a', s = o.big ? 1.35 : 1, m = o.n % 2, d = o.delay;
      AX.slash(t, c, {ang:m ? -24 : 18, flip:!m, len:120 * s, th:12, delay:d, dur:280});
      AX.icon(t, AXS.cross, [{transform:'scale(.3)', opacity:0}, {transform:`scale(${s})`, opacity:1, offset:.35}, {transform:`scale(${1.15 * s})`, opacity:0}], 380, {cls:'ax-g', c, delay:d + 110, z:26});
      AX.burst(t, c, 54 * s, {delay:d + 110}); AX.flash(t, c, {delay:d + 110}); AX.knock(t, 6 * s, {delay:d + 110}); } },
  barbarian:{ cols:() => ['#ff6a3a', '#ffb070'], snd:'axe', band:() => ({c1:'#7a4a22', c2:'#ff7a2a', y:'feet', h:26, cls:'rough'}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, m = o.n % 2 ? -1 : 1, d = o.delay;
      AX.icon(t, AXS.axe, [{transform:`translate(${-30 * m}px,-60px) rotate(${-110 * m}deg) scale(${s})`, opacity:0}, {transform:`translate(${-6 * m}px,-18px) rotate(${-40 * m}deg) scale(${s})`, opacity:1, offset:.35}, {transform:`translate(0,-6px) rotate(${12 * m}deg) scale(${s})`, opacity:1, offset:.55}, {transform:`translate(0,-2px) rotate(${14 * m}deg) scale(${s})`, opacity:0}], 360, {delay:d, dy:-8, ease:'cubic-bezier(.5,0,.8,.4)', z:26});
      const hd = d + 190;
      AX.icon(t, AXS.crack, [{transform:`scaleX(.1) scale(${s})`, opacity:1}, {transform:`scaleX(1) scale(${s})`, opacity:1, offset:.25}, {transform:`scaleX(1) scale(${s})`, opacity:0}], 520, {at:'feet', delay:hd, z:4});
      AX.sparks(t, ['#8a6a4a', '#6a5040', '#a08060'], 7, {at:'feet', dir:-Math.PI / 2, spread:2.8, dist:40 * s, sz:18, shape:'dust', grow:true, delay:hd, dur:520});
      AX.burst(t, '#ff6a3a', 50 * s, {delay:hd, dy:6}); AX.flash(t, '#ff8a4a', {delay:hd}); AX.knock(t, 0, {y:7 * s, delay:hd, dur:200}); } },
  gladiator:{ cols:() => ['#e2bd52', '#fff0b0'], snd:'spear', band:() => ({c1:'#e2bd52', c2:'#fff4c8', h:20}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, dy = [0, -14, 12][o.n % 3], d = o.delay, rot = [-4, 6, -8][o.n % 3];
      AX.icon(t, AXS.spear, [{transform:`translate(-150px,${dy}px) rotate(${rot}deg) scale(${s})`, opacity:0}, {transform:`translate(-72px,${dy}px) rotate(${rot}deg) scale(${s})`, opacity:1, offset:.4}, {transform:`translate(-66px,${dy}px) rotate(${rot}deg) scale(${s})`, opacity:1, offset:.6}, {transform:`translate(-120px,${dy}px) rotate(${rot}deg) scale(${s})`, opacity:0}], 340, {delay:d, ease:'cubic-bezier(.2,.9,.3,1)', z:26});
      AX.sparks(t, ['#ffe9a0', '#fff', '#e2bd52'], 9, {dy, dir:Math.PI, spread:1.8, dist:44 * s, sz:4, shape:'shard', delay:d + 130, dur:320});
      AX.burst(t, '#e2bd52', 44 * s, {dy, n:6, delay:d + 130}); AX.flash(t, '#ffe9a0', {delay:d + 130}); AX.knock(t, 8 * s, {delay:d + 130}); } },
  elemental:{ cols:h => AX_EL[axEl(h)], snd:h => axEl(h), travel:true, pierceDelay:240,
    core(h, t, o){ const el = axEl(h), [c1, c2] = AX_EL[el], s = o.big ? 1.35 : 1;
      const impact = d => {
        if(el === 'fire'){ AX.burst(t, '#ff6a1a', 70 * s, {delay:d, core:'#ffe9a0'}); AX.sparks(t, ['#ff9a2a', '#ffd24a', '#ff4a1a'], 10, {dist:48 * s, sz:5, grav:-14, delay:d}); AX.sparks(t, ['#5a4a4a'], 3, {dir:-Math.PI / 2, spread:1.5, dist:30, sz:22, shape:'dust', grow:true, delay:d + 60, dur:520}); }
        else if(el === 'ice'){ AX.ring(t, '#bff4ff', 70 * s, {delay:d, dur:360}); AX.sparks(t, ['#bff4ff', '#fff', '#8fe8ff'], 9, {dist:50 * s, sz:5, shape:'shard', spin:4, grav:20, delay:d}); AX.burst(t, '#8fe8ff', 50 * s, {n:6, r0:10, delay:d, core:'#fff'}); }
        else { AX.burst(t, '#ffe94a', 60 * s, {n:10, r0:10, delay:d, core:'#fff'}); AX.sparks(t, ['#fff', '#ffe94a', '#bfe8ff'], 8, {dist:44 * s, sz:3, delay:d, dur:240}); }
        AX.flash(t, c1, {delay:d}); AX.knock(t, 7 * s, {delay:d}); };
      if(o.fin) return impact(o.delay);
      const src = o.from || h;
      if(el === 'light'){ AX.bolt(src, t, c1, {delay:o.delay}); return impact(o.delay + 40); }
      const dur = AX.proj(src, t, el === 'fire' ? AXS.fireball : AXS.shard, {delay:o.delay, dur:el === 'ice' ? 220 : 280, arc:el === 'ice' ? 8 : 34, rot:true, trail:el === 'fire' ? '#ff7a1a' : '#bff4ff', cls:'ax-g', c:c1, ox:(o.n % 2 ? 1 : -1) * 4});
      impact(dur); } },
  druid:{ cols:h => { const k = axSpi(h); return k && M2_FLASH[k] ? [M2_FLASH[k], '#e8fff8'] : ['#5ad89a', '#c8ffd8']; },
    snd:h => ({wolf:'bite', bear:'maul', deer:'ram', raven:'peck', spider:'venom'})[axSpi(h)] || 'vine', pierceDelay:230,
    core(h, t, o){ const k = axSpi(h), s = o.big ? 1.3 : 1, d = o.delay, m = o.n % 2;
      if(!k || !M2_FLASH[k]){                                        // ohne Geist: Ranken aus dem Boden
        AX.icon(t, AXS.vines, [{transform:`scaleX(${m ? -1 : 1}) scale(${s})`, clipPath:'inset(100% -20% 0 -20%)', opacity:1}, {transform:`scaleX(${m ? -1 : 1}) scale(${s})`, clipPath:'inset(-20% -20% 0 -20%)', opacity:1, offset:.35}, {transform:`scaleX(${m ? -1 : 1}) scale(${s})`, clipPath:'inset(-20% -20% 0 -20%)', opacity:1, offset:.7}, {transform:`scaleX(${m ? -1 : 1}) scale(${s * 1.04})`, clipPath:'inset(-20% -20% 0 -20%)', opacity:0}], 560, {at:'feet', dy:-58 * s, delay:d, z:26, ease:'cubic-bezier(.2,.8,.3,1)'});
        AX.sparks(t, ['#5ac85a', '#8ae08a'], 6, {at:'feet', dy:-20, dir:-Math.PI / 2, spread:2.4, dist:50 * s, sz:5, shape:'leaf', spin:6, grav:16, delay:d + 160, dur:560});
        AX.flash(t, '#5ad89a', {delay:d + 170}); AX.knock(t, 0, {y:-4, rot:m ? 3 : -3, delay:d + 170, dur:240}); return; }
      const c = M2_FLASH[k], head = `<svg viewBox="0 0 54 54" width="${k === 'raven' || k === 'spider' ? 74 : 64}" height="${k === 'raven' || k === 'spider' ? 74 : 64}">${(M2_ART.spirit && M2_ART.spirit[k]) ? M2_ART.spirit[k](c) : ''}</svg>`;
      let hd = d;
      if(k === 'raven'){                                             // Rabe stößt von oben herab
        AX.icon(t, head, [{transform:`translate(${m ? 80 : -80}px,-150px) rotate(${m ? 25 : -25}deg) scale(.7)`, opacity:0}, {transform:`translate(${m ? 26 : -26}px,-56px) rotate(${m ? 12 : -12}deg) scale(.95)`, opacity:.95, offset:.6}, {transform:'translate(0,-4px) scale(1.08)', opacity:.95, offset:.85}, {transform:'translate(0,4px) scale(1.2)', opacity:0}], 320, {cls:'ax-g', c, delay:d, z:27, ease:'cubic-bezier(.5,0,.9,.6)'});
        hd = d + 270;
      } else if(k === 'spider'){                                     // Spinne seilt sich am Faden ab
        AX.icon(t, '<b class="ax-thread"></b>', [{transform:'scaleY(0)', opacity:.9}, {transform:'scaleY(1)', opacity:.9, offset:.55}, {transform:'scaleY(1)', opacity:0}], 460, {dy:-56, delay:d, z:25});
        AX.icon(t, head, [{transform:'translate(0,-92px) scale(.6)', opacity:0}, {transform:'translate(0,-10px) scale(.9)', opacity:.95, offset:.55}, {transform:'translate(0,0) scale(1)', opacity:.9, offset:.75}, {transform:'translate(0,4px) scale(1.1)', opacity:0}], 380, {cls:'ax-g', c, delay:d, z:27, ease:'cubic-bezier(.4,0,.6,1)'});
        hd = d + 260;
      } else if(!o.fin){ AX.icon(t, head, [{transform:'scale(.75)', opacity:0}, {transform:'scale(1)', opacity:.9, offset:.45}, {transform:'scale(1.04)', opacity:.85, offset:.7}, {transform:'scale(1.15)', opacity:0}], 440, {cls:'ax-g', c, delay:d, dy:-6, z:24}); hd = d + 190; }   // Geist erscheint direkt am Ziel (fliegt nicht hin)
      if(k === 'wolf'){                                              // Biss: Kiefer schnappen zu
        [[-1, 'translate(0,-26px)', 'translate(0,-6px)'], [1, 'translate(0,26px) scaleY(-1)', 'translate(0,6px) scaleY(-1)']].forEach(([f, a, b]) =>
          AX.icon(t, AXS.jaw(c), [{transform:`${a} scale(${s})`, opacity:0}, {transform:`${b} scale(${s})`, opacity:1, offset:.45}, {transform:`${b} scale(${s * 1.04})`, opacity:1, offset:.7}, {transform:`${b} scale(${s * 1.1})`, opacity:0}], 300, {cls:'ax-g', c, delay:hd - 120, z:27, ease:'cubic-bezier(.6,0,.9,.5)'}));
        AX.burst(t, c, 50 * s, {delay:hd + 10, n:6, core:'#fff'}); AX.sparks(t, [c, '#fff'], 7, {dist:40 * s, sz:4, delay:hd + 10});
      } else if(k === 'bear'){                                       // Prankenhieb, Boden bebt
        AX.icon(t, AXS.claws(c), [{transform:`rotate(${m ? 22 : -22}deg) scaleX(${m ? -1 : 1}) scale(${1.35 * s})`, clipPath:'inset(-10% -10% 100% -10%)', opacity:1}, {transform:`rotate(${m ? 22 : -22}deg) scaleX(${m ? -1 : 1}) scale(${1.35 * s})`, clipPath:'inset(-10% -10% -10% -10%)', opacity:1, offset:.45}, {transform:`rotate(${m ? 22 : -22}deg) scaleX(${m ? -1 : 1}) scale(${1.4 * s})`, clipPath:'inset(100% -10% -10% -10%)', opacity:.3}], 300, {cls:'ax-g', c:'#6a8aff', delay:hd - 40, z:26, ease:'cubic-bezier(.3,0,.3,1)'});
        AX.ring(t, '#6a8aff', 110 * s, {at:'feet', flat:true, delay:hd + 60, dur:460, s:1.6}); AX.sparks(t, ['#8a7a6a', '#6a5a4a'], 6, {at:'feet', dir:-Math.PI / 2, spread:2.8, dist:34, sz:16, shape:'dust', grow:true, delay:hd + 60, dur:500});
        AX.knock(t, 0, {y:8 * s, delay:hd + 60, dur:220});
      } else if(k === 'deer'){                                       // Geweih-Stoß mit Blüten
        AX.burst(t, c, 56 * s, {delay:hd, n:7, core:'#fff'}); AX.sparks(t, ['#ffb8d8', '#ffe0ee', '#8ae0a0'], 9, {dist:52 * s, sz:5, shape:'leaf', spin:10, grav:14, delay:hd, dur:620});
        AX.knock(t, 13 * s, {delay:hd, dur:240});
      } else if(k === 'raven'){                                      // Schnabelhieb, Federn
        AX.burst(t, c, 46 * s, {delay:hd, n:5, r0:10, core:'#fff'}); AX.burst(t, c, 34 * s, {delay:hd + 90, n:5, r0:10, dx:10, dy:8, core:'#fff'});
        AX.sparks(t, ['#1a2448', '#2a3a7a', '#4a6ab8'], 8, {dist:50 * s, sz:6, shape:'leaf', spin:9, grav:22, delay:hd, dur:640});
      } else if(k === 'spider'){                                     // Netz + Giftbiss
        AX.icon(t, AXS.web, [{transform:'scale(.3) rotate(-30deg)', opacity:0}, {transform:`scale(${s}) rotate(0deg)`, opacity:.85, offset:.35}, {transform:`scale(${1.05 * s}) rotate(4deg)`, opacity:.8, offset:.75}, {transform:`scale(${1.1 * s})`, opacity:0}], 560, {delay:hd - 40, z:24});
        AX.burst(t, c, 46 * s, {delay:hd, n:4, r0:8, core:'#e0ffd0'}); AX.sparks(t, ['#5adc3a', '#2a8a1a', '#b8ff8a'], 6, {dir:Math.PI / 2, spread:1.6, dist:24, sz:6, shape:'drop', grav:38, delay:hd + 60, dur:600});
      }
      AX.flash(t, c, {delay:hd}); if(k !== 'bear' && k !== 'deer') AX.knock(t, 7 * s, {delay:hd}); } },
  celestial:{ cols:axCel, snd:'beam',
    core(h, t, o){ const [c, c2] = axCel(h), s = o.big ? 1.35 : 1, d = o.delay;
      const b = AX.put(t, AXS.beam, {c, dy:-150, z:1}); b.style.setProperty('--c2', c2);
      AX.go(b, [{transform:`scaleX(${.4 * s}) scaleY(0)`, opacity:.85}, {transform:`scaleX(${1.1 * s}) scaleY(1)`, opacity:.85, offset:.3}, {transform:`scaleX(${.8 * s}) scaleY(1)`, opacity:.7, offset:.6}, {transform:`scaleX(0) scaleY(1)`, opacity:0}], 460, {delay:d, ease:'cubic-bezier(.3,0,.3,1)'});
      const hl = AX.put(t, AXS.halo, {at:'feet', z:3}); hl.style.color = c; AX.go(hl, [{transform:'scale(.3)', opacity:0}, {transform:`scale(${s})`, opacity:1, offset:.35}, {transform:`scale(${1.3 * s})`, opacity:0}], 520, {delay:d + 100});
      AX.burst(t, c, 58 * s, {n:6, r0:9, delay:d + 120, core:'#fff'}); AX.sparks(t, [c, '#fff'], 7, {dir:-Math.PI / 2, spread:2, dist:50 * s, sz:4, shape:'glint', delay:d + 120, dur:460, grav:-10});
      AX.flash(t, c, {delay:d + 120, b:1.8}); AX.knock(t, 0, {y:5 * s, delay:d + 120}); } },
  thief:{ cols:() => ['#e8eef8', '#f2c14a'], snd:'dagger', band:() => ({c1:'#c8d4e8', c2:'#ffffff', h:16}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay, c = '#d8e4f8';
      AX.slash(t, c, {ang:-35, len:96 * s, th:6, delay:d, dur:200, core:'#fff'});
      AX.slash(t, c, {ang:35, flip:true, len:96 * s, th:6, delay:d + 80, dur:200, core:'#fff'});
      AX.sparks(t, '#f2c14a', 5 + (o.big ? 3 : 0), {dir:-Math.PI / 2, spread:2.4, dist:42, sz:6, shape:'coin', spin:8, grav:46, delay:d + 160, dur:560});
      AX.sparks(t, '#fff6c0', 4, {dist:30, sz:4, shape:'glint', delay:d + 180, dur:420});
      AX.flash(t, '#fff', {delay:d + 90, b:1.4}); AX.knock(t, 5 * s, {delay:d + 90}); } },
  assassin:{ cols:() => ['#ff3a3a', '#2a0a2a'], snd:'shadow',
    core(h, t, o){ const s = o.big ? 1.35 : 1, d = o.delay, side = o.n % 2 ? -1 : 1;
      for(let i = 0; i < 4; i++) AX.icon(t, AXS.smoke, [{transform:`translate(${side * (40 + i * 6)}px,${-10 + i * 8}px) scale(.3)`, opacity:0}, {transform:`translate(${side * (44 + i * 6)}px,${-12 + i * 8}px) scale(1)`, opacity:.95, offset:.3}, {transform:`translate(${side * (52 + i * 8)}px,${-24 + i * 6}px) scale(1.5)`, opacity:0}], 520, {delay:d + i * 25, z:23});
      AX.slash(t, '#d01a2a', {ang:side > 0 ? 52 : -52, flip:side < 0, len:150 * s, th:9, delay:d + 140, dur:240, core:'#1a0010'});
      AX.slash(t, '#ff6a6a', {ang:side > 0 ? 52 : -52, flip:side < 0, len:110 * s, th:3, delay:d + 160, dur:200});
      AX.sparks(t, ['#ff3a3a', '#8a0a1a'], 6, {dist:36 * s, sz:4, grav:18, delay:d + 230});
      AX.flash(t, '#ff3a3a', {delay:d + 220, b:1.3}); AX.knock(t, -6 * side * s, {delay:d + 220}); } },
  deathbringer:{ cols:() => ['#7cd42a', '#d8ff9a'], snd:'poison', band:() => ({c1:'#4a9a1a', c2:'#b8ff5a', h:36}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay, m = o.n % 2;
      AX.slash(t, '#6ac42a', {ang:m ? -20 : 22, flip:!m, len:116 * s, th:10, delay:d, dur:270, core:'#e0ffb0'});
      AX.sparks(t, ['#7cd42a', '#4a9a1a', '#b8ff5a'], 7, {dir:Math.PI / 2, spread:1.6, dist:26, sz:6, shape:'drop', grav:40, delay:d + 120, dur:620});
      AX.sparks(t, '#b8ff5a', 4, {dir:-Math.PI / 2, spread:1.4, dist:36, sz:7, shape:'bubble', delay:d + 160, dur:600});
      AX.flash(t, '#7cd42a', {delay:d + 110}); AX.knock(t, 6 * s, {delay:d + 110}); } },
  deadeye:{ cols:() => ['#ff5a5a', '#fff0f0'], snd:'arrow', travel:true, pierceDelay:210,
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay, c = '#ff4a4a';
      AX.icon(t, AXS.crosshair(c), [{transform:'scale(1.9) rotate(60deg)', opacity:0}, {transform:`scale(${s}) rotate(0deg)`, opacity:1, offset:.4}, {transform:`scale(${s}) rotate(0deg)`, opacity:1, offset:.75}, {transform:`scale(${1.5 * s})`, opacity:0}], o.fin ? 380 : 360, {delay:d, z:27});
      if(!o.fin) AX.streak(o.from || h, t, AXS.tracer(c), {h:7, delay:d + (o.pierce ? 0 : 140), dur:180, c});
      const hd = d + (o.fin ? 120 : o.pierce ? 110 : 250);
      AX.burst(t, c, 52 * s, {delay:hd, n:5, r0:12}); AX.sparks(t, ['#fff', '#ffb0b0'], 6, {dir:Math.PI, spread:1.6, dist:36, sz:3, delay:hd, dur:260});
      AX.flash(t, c, {delay:hd}); AX.knock(t, 8 * s, {delay:hd}); } },
  stormweaver:{ cols:() => ['#5aa0ff', '#e0f4ff'], snd:'zaparrow', travel:true, pierceDelay:200, band:() => ({c1:'#3a7aff', c2:'#d8f0ff', h:30}),
    core(h, t, o){ const s = o.big ? 1.35 : 1, d = o.delay;      // Blitzpfeil: fliegt mit Funkenspur, schlägt mit Entladung ein
      const hd = o.fin ? d : AX.proj(o.from || h, t, AXS.zarrow, {delay:d, dur:190, arc:10, rot:true, trail:'#8ac8ff', cls:'ax-g', c:'#5aa0ff', ox:-10, oy:(o.n % 3 - 1) * 8});
      AX.burst(t, '#8ac8ff', 58 * s, {delay:hd, n:10, r0:9, core:'#fff', dy:(o.n % 3 - 1) * 8});
      AX.icon(t, AXS.zap, [{transform:`rotate(${Math.random() * 360}deg) scale(${.5 * s})`, opacity:1}, {transform:`rotate(${Math.random() * 360}deg) scale(${s})`, opacity:1, offset:.4}, {transform:`scale(${1.15 * s})`, opacity:0}], 260, {cls:'ax-g', c:'#5aa0ff', delay:hd, z:26});
      AX.sparks(t, ['#fff', '#bfe8ff', '#5aa0ff'], 7, {dist:46 * s, sz:3, delay:hd, dur:240});
      AX.flash(t, '#8ac8ff', {delay:hd, b:1.8}); AX.knock(t, 7 * s, {delay:hd}); } },
  rift:{ cols:() => ['#b47cff', '#f0e0ff'], snd:'portal',
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay, side = o.n % 2 ? 1 : -1, px = side * 58;
      const p = AX.put(t, AXS.portal, {dx:px, z:24}); AX.go(p, [{transform:'scaleY(0) scaleX(.6)', opacity:0}, {transform:`scaleY(${s}) scaleX(1)`, opacity:1, offset:.25}, {transform:`scaleY(${s}) scaleX(1)`, opacity:1, offset:.7}, {transform:'scaleY(0) scaleX(.4)', opacity:0}], 560, {delay:d});
      AX.icon(t, AXS.crescent('#c89aff'), [{transform:`translate(0,0) scaleX(${-side}) scale(${s * .6})`, opacity:0}, {transform:`translate(0,0) scaleX(${-side}) scale(${s})`, opacity:1, offset:.3}, {transform:`translate(${-px * .9}px,0) scaleX(${-side}) scale(${s})`, opacity:1, offset:.75}, {transform:`translate(${-px * 1.1}px,0) scaleX(${-side}) scale(${s * .8})`, opacity:0}], 300, {cls:'ax-g', c:'#b47cff', dx:px, delay:d + 120, z:26, ease:'cubic-bezier(.5,0,.7,1)'});
      AX.burst(t, '#b47cff', 52 * s, {delay:d + 330, core:'#fff'}); AX.sparks(t, ['#d8b8ff', '#fff'], 6, {dir:side > 0 ? Math.PI : 0, spread:1.6, dist:40, sz:4, shape:'glint', delay:d + 330});
      AX.flash(t, '#b47cff', {delay:d + 330}); AX.knock(t, -side * 7 * s, {delay:d + 330}); } },
  chainweaver:{ cols:() => ['#5ff0e0', '#e0fffb'], snd:'chain', travel:true, pierceDelay:200,
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay;
      if(!o.fin) AX.streak(o.from || h, t, AXS.chain, {h:12, delay:d, dur:520, c:'#5ff0e0', kf:[{clipPath:'inset(-50% 100% -50% 0)', opacity:1}, {clipPath:'inset(-50% 0 -50% 0)', opacity:1, offset:.35}, {clipPath:'inset(-50% 0 -50% 0)', opacity:1, offset:.7}, {clipPath:'inset(-50% 0 -50% 0)', opacity:0}]});
      const hd = d + (o.fin ? 0 : 190);
      AX.ring(t, '#5ff0e0', 60 * s, {delay:hd, dur:360}); AX.burst(t, '#5ff0e0', 44 * s, {n:6, delay:hd});
      const sp = AX.sp(t); if(sp) sp.animate([{transform:'translate(0,0)'}, {transform:`translate(${-16 * s}px,2px) rotate(-4deg)`, offset:.35}, {transform:`translate(${-10 * s}px,0) rotate(-2deg)`, offset:.6}, {transform:'translate(0,0)'}], {duration:360, delay:hd, composite:'add'});
      AX.flash(t, '#5ff0e0', {delay:hd}); } },
  runebinder:{ cols:() => ['#b47cff', '#ffd8ff'], snd:'rune',
    core(h, t, o){ const s = o.big ? 1.35 : 1, d = o.delay, c = '#c08aff';
      AX.icon(t, AXS.rune(c), [{transform:'scale(.4) rotate(-80deg)', opacity:0}, {transform:`scale(${s}) rotate(0deg)`, opacity:1, offset:.55}, {transform:`scale(${1.08 * s}) rotate(6deg)`, opacity:1, offset:.85}, {transform:`scale(${1.4 * s}) rotate(10deg)`, opacity:0}], 300, {cls:'ax-g', c, delay:d, z:26, ease:'cubic-bezier(.2,.8,.3,1)'});
      const hd = d + 260;
      AX.burst(t, c, 72 * s, {delay:hd, core:'#fff', n:10}); AX.ring(t, c, 70 * s, {delay:hd, dur:380}); AX.sparks(t, [c, '#fff', '#ffb8ff'], 10, {dist:52 * s, sz:4, delay:hd});
      AX.flash(t, c, {delay:hd, b:1.8}); AX.knock(t, 8 * s, {delay:hd}); } },
  soulforger:{ cols:() => ['#ffb03a', '#7ae8ff'], snd:'hammer', band:() => ({c1:'#ffb03a', c2:'#7ae8ff', y:'feet', h:24}),
    core(h, t, o){ const s = o.big ? 1.35 : 1, d = o.delay, m = o.n % 2 ? -1 : 1;
      AX.icon(t, AXS.ghammer, [{transform:`translate(${-34 * m}px,-50px) rotate(${-95 * m}deg) scale(${s})`, opacity:0}, {transform:`translate(${-14 * m}px,-34px) rotate(${-50 * m}deg) scale(${s})`, opacity:.9, offset:.35}, {transform:`translate(0,-22px) rotate(${8 * m}deg) scale(${s})`, opacity:.95, offset:.55}, {transform:`translate(0,-20px) rotate(${10 * m}deg) scale(${s})`, opacity:0}], 380, {cls:'ax-g', c:'#ffb03a', delay:d, z:26, ease:'cubic-bezier(.5,0,.8,.4)'});
      const hd = d + 210;
      AX.ring(t, '#7ae8ff', 70 * s, {delay:hd, dur:400, dy:-14}); AX.burst(t, '#ffb03a', 60 * s, {delay:hd, dy:-14, core:'#fff6d8'});
      AX.sparks(t, ['#ffd08a', '#7ae8ff', '#fff'], 10, {dy:-14, dist:50 * s, sz:4, grav:20, delay:hd});
      AX.flash(t, '#ffb03a', {delay:hd}); AX.knock(t, 0, {y:8 * s, delay:hd}); } },
  knockout:{ cols:() => ['#ff6a1a', '#ffd24a'], snd:'firepunch', band:() => ({c1:'#ff4a1a', c2:'#ffd24a', y:'feet', h:26}),
    core(h, t, o){ const s = o.big ? 1.25 : 1, d = o.delay, dy = [0, -12, 10][o.n % 3];   // Flammender Knockout-Schlag: Feuerkomet, gewaltiger Einschlag
      AX.icon(t, '<i class="ax-ftrail"></i>', [{transform:`translate(-220px,${dy}px) scaleX(.3)`, opacity:0}, {transform:`translate(-110px,${dy}px) scaleX(1)`, opacity:1, offset:.55}, {transform:`translate(-70px,${dy}px) scaleX(.6)`, opacity:.9, offset:.75}, {transform:`translate(-50px,${dy}px) scaleX(.2)`, opacity:0}], 280, {delay:d, z:25, ease:'cubic-bezier(.5,0,.7,1)'});
      AX.icon(t, AXS.glove, [{transform:`translate(-180px,${dy}px) scale(${.75 * s})`, opacity:0}, {transform:`translate(-42px,${dy}px) scale(${.95 * s})`, opacity:1, offset:.6}, {transform:`translate(-36px,${dy}px) scale(${1 * s})`, opacity:1, offset:.72}, {transform:`translate(-70px,${dy}px) scale(${.85 * s})`, opacity:0}], 320, {cls:'ax-g ax-fire', c:'#ff6a1a', delay:d, z:27, ease:'cubic-bezier(.5,0,.7,1)'});
      const hd = d + 190, ar = $('#arena'), st = $('#stage');
      setTimeout(() => { if(gxOff()) return;
        if(st){ st.classList.add('gx-hitstop'); setTimeout(() => st.classList.remove('gx-hitstop'), 70); }
        if(ar) ar.animate([{transform:'translate(0,0)'}, {transform:`translate(${-9 * s}px,${6 * s}px)`}, {transform:`translate(${8 * s}px,${-5 * s}px)`}, {transform:`translate(${-5 * s}px,${3 * s}px)`}, {transform:'translate(2px,-1px)'}, {transform:'translate(0,0)'}], {duration:340});
        const L = gxLayer('', 360), fl = document.createElement('i'); fl.className = 'ax-kofl'; L.appendChild(fl); fl.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:0}], {duration:340, fill:'forwards'}); }, hd);
      AX.icon(t, '<i class="ax-fball"></i>', [{transform:'scale(.25)', opacity:1}, {transform:`scale(${1.9 * s})`, opacity:1, offset:.28}, {transform:`scale(${2.4 * s})`, opacity:0}], 520, {dy, delay:hd, z:26});
      AX.burst(t, '#ff5a1a', 150 * s, {dy, n:12, r0:30, core:'#fff3c0', delay:hd, dur:440});
      AX.burst(t, '#ffd24a', 90 * s, {dy, n:8, r0:16, core:'#ffffff', delay:hd + 30, dur:340});
      AX.ring(t, '#ffb040', 110 * s, {dy, delay:hd, dur:460, s:2.3}); AX.ring(t, '#ff5a1a', 90 * s, {dy, delay:hd + 90, dur:480, s:2.6});
      AX.ring(t, '#ff7a2a', 150 * s, {at:'feet', flat:true, delay:hd + 40, dur:560, s:2});
      AX.sparks(t, ['#ffd24a', '#ff8a2a', '#ff4a1a', '#fff3c0'], 22, {dy, dist:120 * s, sz:5, grav:34, delay:hd, dur:640});
      AX.sparks(t, ['#5a4a48', '#3a3030', '#6a5040'], 6, {dy:dy - 6, dir:-Math.PI / 2, spread:2.6, dist:46, sz:30, shape:'dust', grow:true, delay:hd + 110, dur:820});
      AX.flash(t, '#ff8a2a', {delay:hd, b:2.2, r:20, dur:420}); AX.knock(t, 24 * s, {delay:hd, dur:320}); } },
  drunkmaster:{ cols:() => ['#7cd47c', '#e0ffe0'], snd:'drunk', band:() => ({c1:'#5aa85a', c2:'#d8ffd8', h:34, cls:'wobble'}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay;
      [[-14, -10, 0], [12, 10, 110]].forEach(([dx, dy, dd], k) => {
        AX.icon(t, AXS.palm('#a8e8a0'), [{transform:`translate(${dx - 40}px,${dy}px) rotate(${k ? 20 : -20}deg) scale(${.6 * s})`, opacity:0}, {transform:`translate(${dx - 8}px,${dy}px) rotate(${k ? -8 : 8}deg) scale(${s})`, opacity:.95, offset:.5}, {transform:`translate(${dx - 4}px,${dy}px) rotate(${k ? -12 : 12}deg) scale(${1.05 * s})`, opacity:0}], 240, {delay:d + dd, z:26});
        AX.burst(t, '#7cd47c', 40 * s, {dx, dy, n:6, delay:d + dd + 110, core:'#fff'}); });
      AX.sparks(t, ['#c8ffd8', '#8affa0', '#fff'], 6, {dist:44 * s, sz:4, shape:'glint', delay:d + 150, dur:480});
      AX.flash(t, '#7cd47c', {delay:d + 110}); const sp = AX.sp(t);
      if(sp) sp.animate([{transform:'rotate(0)'}, {transform:'rotate(-5deg) translateX(5px)', offset:.3}, {transform:'rotate(4deg) translateX(7px)', offset:.6}, {transform:'rotate(0)'}], {duration:360, delay:d + 110, composite:'add'}); } },
  acolyte:{ cols:() => ['#5aff9a', '#2a7a5a'], snd:'tentacle',
    core(h, t, o){ const s = o.big ? 1.25 : 1, d = o.delay, m = o.n % 2 ? -1 : 1, cd = h._atkCard || {};
      const multi = (cd.hits || 1) > 1 || cd.hitsMax || o.n >= 2;
      if(multi){                                                      // Multihit: drei Löcher, pro Treffer ein Tentakel aus einem davon
        const H = [-50, 0, 48]; axHoles(t, 1.15, d, H);
        const one = (i, dl, kk) => axTentacle(t, {dx:H[i], side:i === 0 ? 1 : i === 2 ? -1 : m, xs:i === 1 ? .45 : 1, s:kk * (i === 1 ? 1.1 : 1), delay:dl, front:i !== 2, noHole:true});
        if(o.fin) [0, 2, 1].forEach((i, j) => one(i, d + j * 60, 1.3));     // Abschluss: alle drei schlagen gleichzeitig zu
        else one([0, 2, 1][(o.n - 1) % 3], d + 60, 1.2);
      } else {                                                        // Einzelhit: zwei Tentakel aus eigenen Löchern
        axTentacle(t, {dx:-46 * m, side:m, s:s * 1.3, delay:d, front:true});
        axTentacle(t, {dx:42 * m, side:-m, s:s * 1.1, delay:d + 70, front:false});
      }
      const hd = d + (multi ? 390 : 330);
      AX.sparks(t, ['#5aff9a', '#2a8a5a', '#a8ffc8'], 7, {dist:36 * s, sz:6, shape:'drop', grav:34, delay:hd, dur:520});
      AX.burst(t, '#3ac87a', 48 * s, {delay:hd, n:7, core:'#c8ffe0'}); AX.flash(t, '#5aff9a', {delay:hd}); AX.knock(t, 6 * m, {y:-3, delay:hd}); } },
  dreamweaver:{ cols:() => ['#9a7aff', '#ffd8ff'], snd:'dream', band:() => ({c1:'#6a4ac8', c2:'#d8c0ff', h:54, cls:'airy'}),
    core(h, t, o){ const s = o.big ? 1.35 : 1, d = o.delay;
      for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2, dx = Math.cos(a) * 26, dy = Math.sin(a) * 16;
        AX.icon(t, AXS.mist, [{transform:`translate(${dx * .4}px,${dy * .4}px) scale(.3)`, opacity:0}, {transform:`translate(${dx}px,${dy}px) scale(${s})`, opacity:.85, offset:.4}, {transform:`translate(${dx * 1.5}px,${dy * 1.5 - 8}px) scale(${1.5 * s})`, opacity:0}], 640, {delay:d + i * 30, z:24}); }
      AX.sparks(t, ['#fff', '#ffe9a8', '#d8c0ff'], 7, {dist:48 * s, sz:5, shape:'glint', spin:3, grav:-12, delay:d + 120, dur:620});
      AX.burst(t, '#b89aff', 40 * s, {n:5, r0:10, delay:d + 160, core:'#fff', dur:360});
      AX.flash(t, '#9a7aff', {delay:d + 160, dur:420}); AX.knock(t, 4 * s, {delay:d + 160, dur:260}); } },
  tidecaller:{ cols:() => ['#3ac8e0', '#d8fbff'], snd:'water', band:() => ({c1:'#1a6aa0', c2:'#8ae8ff', y:'feet', h:40, cls:'water'}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay;
      AX.icon(t, AXS.wave, [{transform:`translate(-70px,10px) scale(${.6 * s})`, opacity:0}, {transform:`translate(-20px,0) scale(${s})`, opacity:1, offset:.45}, {transform:`translate(10px,-4px) scale(${1.05 * s})`, opacity:.9, offset:.7}, {transform:`translate(26px,0) scale(${1.1 * s})`, opacity:0}], 460, {at:'feet', dy:-34, delay:d, z:26, ease:'cubic-bezier(.3,.6,.4,1)'});
      const hd = d + 220;
      AX.sparks(t, ['#bff4ff', '#5ac8f0', '#fff'], 10, {dir:-Math.PI / 2, spread:2.2, dist:56 * s, sz:5, shape:'drop', grav:60, delay:hd, dur:600});
      AX.flash(t, '#3ac8e0', {delay:hd}); AX.knock(t, 8 * s, {delay:hd, dur:240}); } },
};
ATK_DEFS.fire = ATK_DEFS.ice = ATK_DEFS.storm = ATK_DEFS.elemental;
for(const k in ATK_DEFS) ATK_FX[k] = axSpec(ATK_DEFS[k]);
ATK_FX.nightfighter.pierce = (h, ts, n, last) => { const [a, b] = ts; ATK_FX.nightfighter.hit(h, a, n, last);
  AX.streak(a, b, AXS.tracer(NF_COL[n % 2]), {h:9, delay:120, dur:220, c:NF_COL[n % 2]}); setTimeout(() => { if(b.el && b.el.isConnected) ATK_FX.nightfighter.hit(h, b, n + 1, last, true); }, 190); };   // 2. Ziel ohne eigenen Schlag-Sound
/* ---------- Kampf-Effekte (29.11.) ---------- */""")

# Klänge: ein Baukasten, je Klasse eine eigene Mischung; Serien-Ende lauter mit Nachhall
rep("    nffinish(c, g, t){", r"""    atk(c, g, t, o = {}){
      const v = o.last ? 0.95 : 0.78;                                  // dezent; letzter Treffer etwas voller …
      const B = c.createGain(), BF = lp(c, o.last ? 2300 : 3400); B.connect(BF); BF.connect(g.sfx);   // … und dumpfer (tieferer Tiefpass), keine grellen Höhen
      const R = c.createGain(); R.gain.value = 0.6; R.connect(g.sfxRev);
      const W = (t0, f0, f1, d, a, q = 1.2) => { const n = noiseSrc(c, t0, t0 + d + 0.05), x = bp(c, f0, q), e = decayEnv(c, t0, d * 0.35, a * v, d * 0.65); x.frequency.setValueAtTime(f0, t0); x.frequency.exponentialRampToValueAtTime(f1, t0 + d); n.connect(x); x.connect(e); e.connect(B); };
      const TH = (t0, f0, f1, d, a, type = 'sine') => { const o1 = osc(c, type, f0, t0, t0 + d + 0.05), e = decayEnv(c, t0, 0.003, a * v, d); o1.frequency.exponentialRampToValueAtTime(f1, t0 + d * 0.6); if(type === 'sine' || type === 'triangle') o1.connect(e); else { const l = lp(c, 2200); o1.connect(l); l.connect(e); } e.connect(B); };
      const RG = (t0, fs, d, a, type = 'sine', rev = true) => fs.forEach((f, i) => { const e = decayEnv(c, t0, 0.002, a * v / (i + 1) * (f > 1400 ? 0.45 : 1), d); /* hohe Klingeltöne gedämpft */ osc(c, type, f, t0, t0 + d + 0.05).connect(e); e.connect(B); if(rev) e.connect(R); });
      const NZ = (t0, f, q, d, a, rev) => { const n = noiseSrc(c, t0, t0 + d + 0.05), x = bp(c, f, q), e = decayEnv(c, t0, 0.001, a * v, d); n.connect(x); x.connect(e); e.connect(B); if(rev) e.connect(R); };
      const K = {
        holy:   () => { W(t, 800, 4000, 0.18, 0.16); TH(t + 0.11, 200, 90, 0.15, 0.25); RG(t + 0.11, [880, 1320, 1760], 0.6, 0.05); },
        axe:    () => { W(t, 300, 1200, 0.2, 0.14, 0.8); TH(t + 0.19, 110, 38, 0.32, 0.5); NZ(t + 0.19, 420, 0.8, 0.26, 0.24); },
        spear:  () => { W(t, 1500, 4200, 0.12, 0.13, 2); NZ(t + 0.13, 3000, 3, 0.08, 0.2); RG(t + 0.13, [1900, 2850], 0.25, 0.04, 'triangle'); TH(t + 0.13, 160, 70, 0.1, 0.2); },
        fire:   () => { W(t, 400, 900, 0.26, 0.12, 0.8); NZ(t + 0.26, 800, 0.7, 0.35, 0.28, true); TH(t + 0.26, 140, 50, 0.3, 0.32); },
        ice:    () => { W(t, 2000, 5000, 0.18, 0.09, 3); RG(t + 0.2, [2637, 3520, 4186], 0.3, 0.05, 'triangle'); NZ(t + 0.2, 5000, 2, 0.1, 0.2); TH(t + 0.2, 180, 80, 0.1, 0.18); },
        light:  () => { NZ(t, 3000, 0.5, 0.14, 0.32); for(let i = 0; i < 4; i++) TH(t + i * 0.025, 1200 + rnd(0, 800), 300, 0.03, 0.08, 'square'); TH(t + 0.04, 90, 40, 0.2, 0.3); },
        vine:   () => { W(t, 200, 600, 0.25, 0.12, 0.7); NZ(t + 0.15, 1200, 4, 0.18, 0.14); TH(t + 0.18, 160, 70, 0.15, 0.24); },
        claw:   () => { W(t, 1000, 3500, 0.1, 0.18, 1.5); W(t + 0.05, 1200, 3800, 0.1, 0.15, 1.5); NZ(t + 0.12, 2500, 1, 0.12, 0.18); TH(t + 0.12, 150, 60, 0.14, 0.22); },
        beam:   () => { TH(t, 300, 1200, 0.22, 0.08, 'triangle'); RG(t + 0.12, [523, 784, 1046, 1568], 0.7, 0.06); TH(t + 0.12, 120, 45, 0.25, 0.36); },
        dagger: () => { W(t, 2000, 6000, 0.08, 0.15, 2); W(t + 0.08, 2200, 6500, 0.08, 0.15, 2); RG(t + 0.17, [2093, 3136], 0.35, 0.035, 'triangle'); TH(t + 0.09, 170, 80, 0.08, 0.16); },
        shadow: () => { W(t, 300, 120, 0.22, 0.14, 0.6); W(t + 0.14, 1800, 7000, 0.1, 0.24, 2); TH(t + 0.22, 90, 38, 0.25, 0.34); },
        poison: () => { W(t, 1500, 4500, 0.12, 0.14, 1.5); TH(t + 0.11, 120, 50, 0.2, 0.28); for(let i = 0; i < 3; i++) TH(t + 0.16 + i * 0.07, 500 + i * 140, 950, 0.06, 0.06); },
        arrow:  () => { NZ(t, 4000, 5, 0.02, 0.16); W(t + 0.14, 3000, 1200, 0.1, 0.13, 2); TH(t + 0.25, 180, 60, 0.12, 0.34); NZ(t + 0.25, 1000, 1, 0.06, 0.2); },
        wind:   () => { W(t, 300, 1500, 0.42, 0.14, 0.6); W(t + 0.1, 600, 2500, 0.36, 0.1, 1); TH(t + 0.14, 130, 70, 0.14, 0.16); },
        portal: () => { TH(t, 220, 880, 0.22, 0.08, 'triangle'); W(t + 0.12, 1800, 6000, 0.12, 0.18, 2); TH(t + 0.33, 100, 45, 0.2, 0.3); RG(t, [330, 495], 0.5, 0.03, 'sine'); },
        chain:  () => { for(let i = 0; i < 5; i++) RG(t + i * 0.035, [1800 + rnd(0, 600), 2700 + rnd(0, 600)], 0.08, 0.05, 'square', false); TH(t + 0.19, 140, 60, 0.2, 0.34); NZ(t + 0.19, 1500, 2, 0.1, 0.2); },
        rune:   () => { TH(t, 300, 700, 0.26, 0.06, 'triangle'); NZ(t + 0.26, 900, 0.7, 0.3, 0.28, true); TH(t + 0.26, 160, 50, 0.3, 0.38); RG(t + 0.26, [660, 990], 0.4, 0.05); },
        hammer: () => { W(t, 250, 900, 0.2, 0.12, 0.8); RG(t + 0.21, [220, 331, 587, 880], 0.9, 0.1, 'triangle'); TH(t + 0.21, 100, 40, 0.3, 0.44); },
        glove:  () => { W(t, 600, 2200, 0.12, 0.12, 1); TH(t + 0.14, 150, 45, 0.25, 0.58); NZ(t + 0.14, 1500, 1, 0.08, 0.28); },
        drunk:  () => { TH(t + 0.11, 180, 60, 0.12, 0.34); TH(t + 0.22, 160, 55, 0.12, 0.34); RG(t + 0.28, [2349, 3520], 0.3, 0.045); W(t, 500, 1500, 0.2, 0.06, 0.8); },
        tentacle: () => { NZ(t, 180, 0.8, 0.3, 0.14); TH(t, 55, 80, 0.35, 0.16, 'sawtooth'); W(t + 0.12, 200, 700, 0.22, 0.1, 0.8); NZ(t + 0.33, 600, 2.5, 0.2, 0.32); TH(t + 0.33, 200, 65, 0.16, 0.3); NZ(t + 0.42, 1400, 3, 0.12, 0.12); },
        firepunch: () => { W(t, 300, 1400, 0.2, 0.16, 0.6); W(t + 0.05, 900, 3000, 0.15, 0.08, 1); TH(t + 0.2, 120, 34, 0.45, 0.7); TH(t + 0.2, 60, 28, 0.6, 0.35); const n = noiseSrc(c, t + 0.2, t + 0.75), x = lp(c, 1400), e = decayEnv(c, t + 0.2, 0.003, 0.4 * v, 0.5); n.connect(x); x.connect(e); e.connect(B); e.connect(R); for(let i = 0; i < 6; i++) W(t + 0.26 + i * 0.05, 2500 + rnd(0, 2000), 1800, 0.03, 0.06, 4); },
        bite:   () => { W(t, 500, 1600, 0.22, 0.1, 0.8); TH(t + 0.24, 260, 90, 0.08, 0.3, 'square'); NZ(t + 0.24, 2200, 2, 0.06, 0.24); TH(t + 0.04, 120, 220, 0.2, 0.1, 'sawtooth'); },
        maul:   () => { W(t, 300, 1200, 0.25, 0.12, 0.8); W(t + 0.22, 900, 2800, 0.12, 0.16, 1.2); TH(t + 0.3, 90, 32, 0.4, 0.5); NZ(t + 0.3, 300, 0.7, 0.3, 0.22); },
        ram:    () => { W(t, 500, 1500, 0.25, 0.1, 0.8); TH(t + 0.26, 160, 60, 0.2, 0.42); RG(t + 0.26, [1568, 2093, 2637], 0.5, 0.035); },
        peck:   () => { W(t, 3000, 900, 0.28, 0.12, 1.5); NZ(t + 0.27, 3500, 4, 0.03, 0.22); NZ(t + 0.36, 3500, 4, 0.03, 0.18); TH(t + 0.27, 300, 120, 0.06, 0.18); },
        venom:  () => { W(t, 1200, 400, 0.26, 0.08, 1); NZ(t + 0.26, 2600, 3, 0.05, 0.2); for(let i = 0; i < 3; i++) TH(t + 0.32 + i * 0.06, 420 + i * 120, 900, 0.06, 0.06); },
        zaparrow: () => { NZ(t, 4000, 5, 0.02, 0.14); W(t + 0.02, 2500, 6000, 0.18, 0.12, 2); NZ(t + 0.19, 3000, 0.6, 0.12, 0.3); for(let i = 0; i < 4; i++) TH(t + 0.19 + i * 0.02, 1500 + rnd(0, 900), 400, 0.025, 0.07, 'square'); TH(t + 0.2, 110, 45, 0.16, 0.26); },
        dream:  () => { RG(t, [1047, 1319, 1568, 2093], 0.8, 0.04); W(t, 800, 2000, 0.4, 0.06, 0.8); TH(t + 0.16, 140, 70, 0.2, 0.2); },
        water:  () => { W(t, 400, 1200, 0.35, 0.16, 0.5); NZ(t + 0.22, 1200, 0.6, 0.35, 0.24, true); for(let i = 0; i < 3; i++) TH(t + 0.28 + i * 0.05, 800 + i * 300, 1400, 0.05, 0.05); },
      };
      (K[o.k] || K.holy)();
      if(o.area) W(t + 0.02, 500, 2600, 0.3, 0.08, 0.9);
      if(o.pierce){ W(t + 0.15, 1500, 5000, 0.14, 0.12, 2); TH(t + 0.22, 130, 55, 0.14, 0.2); }
      // letzter Treffer: nur etwas lauter/tiefer über den Master dieses Sounds (keine zusätzliche, versetzte Schicht)
    },
    nffinish(c, g, t){""")

rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.ax{position:absolute;left:0;top:0;pointer-events:none;z-index:25;display:block;will-change:transform,opacity}
.ax svg{display:block;overflow:visible}
.ax-g{filter:drop-shadow(0 0 5px var(--c)) drop-shadow(0 0 12px var(--c))}
.ax-ring{border-radius:50%;border:3px solid var(--c);box-shadow:0 0 14px var(--c),inset 0 0 10px var(--c)}
.ax-dot{display:block;border-radius:50%}
.ax-fb{display:block;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 60% 45%,#fff 0 16%,#ffe07a 30%,#ff8a1a 55%,rgba(255,60,0,0) 72%);filter:drop-shadow(0 0 8px #ff6a1a) drop-shadow(0 0 16px #ff4a00)}
.ax-proj{position:absolute;pointer-events:none;display:block}
.ax-proj.ax-g{filter:drop-shadow(0 0 6px var(--c)) drop-shadow(0 0 14px var(--c))}
.ax-trail{position:absolute;display:block;border-radius:50%;pointer-events:none;filter:blur(1px)}
.ax-bolt{position:absolute;left:0;top:0;pointer-events:none;overflow:visible;filter:drop-shadow(0 0 6px #ffe94a) drop-shadow(0 0 14px #bfe8ff)}
.ax-streak{position:absolute;display:block;transform-origin:0 50%;pointer-events:none}
.ax-tracer{display:block;width:100%;height:100%;border-radius:4px;background:linear-gradient(90deg,transparent,var(--c) 40%,#fff 92%,#fff);filter:drop-shadow(0 0 6px var(--c))}
.ax-beam{display:block;width:30px;height:300px;opacity:.8;transform-origin:50% 0;border-radius:22px;background:linear-gradient(180deg,rgba(0,0,0,0),var(--c) 35%,var(--c2) 85%,#fff);filter:blur(1px) drop-shadow(0 0 12px var(--c)) drop-shadow(0 0 26px var(--c));mix-blend-mode:screen}
.ax-smoke{display:block;width:44px;height:44px;border-radius:50%;background:radial-gradient(rgba(36,8,48,.95),rgba(60,10,70,.6) 45%,rgba(20,0,30,0) 72%)}
.ax-portal{display:block;width:30px;height:88px;border-radius:50%;background:radial-gradient(ellipse,#12031f 28%,#7a3ad0 52%,#d8b0ff 64%,rgba(180,124,255,0) 74%);filter:drop-shadow(0 0 10px #b47cff) drop-shadow(0 0 20px #8a4aff)}
.ax-line{display:block;width:44px;height:4px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff);box-shadow:0 0 6px #ffe14a}
.ax-tent{filter:drop-shadow(0 0 5px rgba(90,255,154,.35)) drop-shadow(0 3px 3px rgba(0,0,0,.5))}
.ax-ftrail{display:block;width:180px;height:34px;border-radius:17px;background:linear-gradient(90deg,rgba(255,60,0,0),rgba(255,74,26,.75) 40%,#ffb040 78%,#fff3c0);filter:blur(2px) drop-shadow(0 0 10px #ff6a1a);transform-origin:100% 50%}
.ax-fire{filter:drop-shadow(0 0 6px #ff8a2a) drop-shadow(0 0 16px #ff4a1a)}
.ax-kofl{position:absolute;inset:0;background:radial-gradient(circle at 60% 55%,rgba(255,200,120,.28),rgba(255,90,20,.12) 40%,rgba(0,0,0,0) 70%);pointer-events:none}
.ax-fball{display:block;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,#fff6d0 0 14%,#ffd24a 28%,#ff7a1a 50%,rgba(255,60,0,.5) 64%,rgba(255,40,0,0) 72%);filter:blur(1px)}
.ax-thread{display:block;width:2px;height:72px;transform-origin:50% 0;background:linear-gradient(#e8ffe0,rgba(232,255,224,.4));box-shadow:0 0 4px #b8ff8a}
.ax-mist{display:block;width:46px;height:40px;border-radius:50%;background:radial-gradient(rgba(200,170,255,.85),rgba(120,80,220,.45) 45%,rgba(80,40,160,0) 72%);filter:blur(2px)}
.ax-band{position:absolute;border-radius:50%;pointer-events:none;-webkit-mask-image:linear-gradient(180deg,transparent,#000 32%,#000 68%,transparent);mask-image:linear-gradient(180deg,transparent,#000 32%,#000 68%,transparent);background:linear-gradient(90deg,transparent,var(--c1) 25%,#fff 50%,var(--c2) 75%,transparent);filter:blur(1px) drop-shadow(0 0 10px var(--c1)) drop-shadow(0 0 18px var(--c2))}
.ax-band.fin{filter:blur(1px) drop-shadow(0 0 14px var(--c1)) drop-shadow(0 0 28px var(--c2)) brightness(1.3)}
.ax-band.rough{background:linear-gradient(90deg,transparent,var(--c1) 15%,var(--c2) 50%,var(--c1) 85%,transparent);filter:blur(2px) drop-shadow(0 0 8px var(--c2))}
.ax-band.feet{-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 40%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 40%,transparent 100%);filter:blur(2px) drop-shadow(0 0 10px var(--c2))}
.ax-band.airy{background:linear-gradient(90deg,transparent,rgba(255,255,255,.1) 10%,var(--c1) 35%,var(--c2) 55%,rgba(255,255,255,.15) 85%,transparent);filter:blur(4px) drop-shadow(0 0 12px var(--c1))}
.ax-band.water{background:linear-gradient(180deg,#fff,var(--c2) 25%,var(--c1) 70%,transparent);filter:drop-shadow(0 0 10px var(--c2))}
.ax-band.wobble{border-radius:40%}
.ax-band.neon{background:linear-gradient(90deg,transparent,var(--c1) 25%,#fff 50%,var(--c2) 75%,transparent)}""")
