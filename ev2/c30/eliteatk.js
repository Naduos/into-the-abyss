/* ===== ELITEATK (06.12.): Angriffs-Animationen der Elite-, Boss- und Event-Elite-Gegner =====
   Reine Anzeige (Koop-sicher): liest nur S, schreibt nie in den Spielzustand. Ablauf wie bisher:
   enemyAction -> retrigger(e.el,'lunge') -> sleep(130) -> dealDamage -> slashFx(Held).
   - retrigger('lunge') eines Gegners mit Eintrag in EATK startet statt des CSS-Ausfalls die eigene Bewegung
     (Körper + herausgelöste Teile .eaP aus eart/elite/*.js: Ausholen, Zuschlagen, Rückfedern) und ggf. Projektil/Welle.
   - slashFx(Held) während eines solchen Angriffs zeigt den Treffer im Thema des Gegners statt des Schwert-Schnitts.
   - Aktionen ohne Schaden (Block, Buff, Beschwörung, Gimmick) laufen parallel zur Spiel-Logik, ohne Wartezeit.
   Zeitplan (bei OPT.speed 1): Ausholen 0–60 ms, Schlag 60–125 ms, Treffer 130 ms, Rückfedern bis ~420 ms – Kampftempo unverändert. */
(() => {
const NS = 'http://www.w3.org/2000/svg', OL = '#140d0a';
const spd = () => (typeof OPT !== 'undefined' && OPT.speed) || 1;
const off = () => { try { return typeof gxOff === 'function' ? gxOff() : !!PREVIEW; } catch(x){ return true; } };
const n = v => (+v).toFixed(1);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => cl((t - a) / (b - a));
const E = {io:x => x * x * (3 - 2 * x), o:x => 1 - (1 - x) * (1 - x), i:x => x * x, o3:x => 1 - Math.pow(1 - x, 3)};
const R = (a, b) => a + Math.random() * (b - a);
const rad = a => a * Math.PI / 180;

/* ---------------- Zeitgeber (rAF, skaliert mit OPT.speed) ---------------- */
const RUN = new Set(); let raf = 0;
const loop = () => { raf = 0; const now = performance.now();
  for(const o of [...RUN]){ const p = cl((now - o.t0) / o.d); try { o.fn(p, now - o.t0); } catch(x){ RUN.delete(o); continue; } if(p >= 1){ RUN.delete(o); try { o.done && o.done(); } catch(x){} } }
  if(RUN.size) raf = requestAnimationFrame(loop); };
const tw = (ms, fn, done) => { const o = {fn, done, d:Math.max(1, ms / spd()), t0:performance.now()}; RUN.add(o); if(!raf) raf = requestAnimationFrame(loop); try { fn(0, 0); } catch(x){} return o; };
const later = (ms, fn) => tw(ms, () => {}, fn);

/* ---------------- Überlagerung (eine SVG-Fläche über dem Kampffeld) ---------------- */
const ov = () => { let s = document.getElementById('eaOv'); if(!s){ s = document.createElementNS(NS, 'svg'); s.id = 'eaOv'; s.setAttribute('class', 'gxl');
    s.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;overflow:visible;z-index:9996'; document.body.appendChild(s); } return s; };
/* fx(ms, draw, delay): draw(p) -> SVG-Text je Bild; under: hinter den Einheiten (Bodeneffekte) */
const UNDER = () => { let s = document.getElementById('eaUnder'); if(!s){ s = document.createElementNS(NS, 'svg'); s.id = 'eaUnder';
    s.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;overflow:visible;z-index:2'; document.body.appendChild(s); } return s; };
function fx(ms, draw, delay = 0, under = false){
  if(off()) return; const go = () => { const g = document.createElementNS(NS, 'g'); (under ? UNDER() : ov()).appendChild(g);
    tw(ms, p => { g.innerHTML = draw(p); }, () => g.remove()); };
  delay > 0 ? later(delay, go) : go(); }

/* ---------------- Geometrie ---------------- */
const sprSvg = u => u && u.el && (u.el.querySelector('.sprite > svg') || u.el.querySelector('.sprite svg'));
const box = u => { const s = sprSvg(u) || (u && u.el); if(!s) return null; const r = s.getBoundingClientRect();
  return {x:r.x, y:r.y, w:r.width, h:r.height, cx:r.x + r.width / 2, cy:r.y + r.height * .5, bot:r.y + r.height * .97, chest:[r.x + r.width / 2, r.y + r.height * .48]}; };
/* Figur-Koordinate (viewBox) -> Bildschirm, mit der aktuellen Pose (Teil-Drehung + Körper) */
function figPt(e, fx_, fy, part){
  const s = sprSvg(e); if(!s) return [0, 0]; const G = geo(e), vb = G.vb, r = G.r;
  let x = fx_, y = fy; const st = PST.get(e);
  if(part && st && st.p[part]){ const q = st.p[part], o = G.o[part] || [x, y]; const c = Math.cos(rad(q.r || 0)), si = Math.sin(rad(q.r || 0)), dx = x - o[0], dy = y - o[1];
    x = o[0] + dx * c - dy * si + (q.x || 0); y = o[1] + dx * si + dy * c + (q.y || 0); }
  const k = r.w / vb[2]; let X = r.x + (x - vb[0]) * k, Y = r.y + (y - vb[1]) * k;
  if(st){ const ox = r.x + r.w / 2, oy = r.y + r.h, c = Math.cos(rad(st.r)), si = Math.sin(rad(st.r)), dx = (X - ox) * st.sx, dy = (Y - oy) * st.sy;
    X = ox + dx * c - dy * si + st.x; Y = oy + dx * si + dy * c + st.y; }
  return [X, Y]; }
/* Grundmaße ohne eigene Transformation (gemerkt bis zum Ende der Bewegung) */
const GEO = new WeakMap();
function geo(e){ let G = GEO.get(e); const s = sprSvg(e);
  if(!G || G.svg !== s){ const vbA = (s.getAttribute('viewBox') || `0 0 ${s.getAttribute('width')} ${s.getAttribute('height')}`).split(/[ ,]+/).map(Number);
    const tr = s.style.transform; s.style.transform = ''; const r = s.getBoundingClientRect(); s.style.transform = tr;
    const o = {}; s.querySelectorAll('.eaP').forEach(g => { if(!o[g.dataset.p]) o[g.dataset.p] = (g.dataset.o || '0 0').split(' ').map(Number); });
    G = {svg:s, vb:vbA, r:{x:r.x, y:r.y, w:r.width, h:r.height}, o}; GEO.set(e, G); }
  return G; }

/* ---------------- Posen: Körper (CSS am Sprite-SVG) + Teile (.eaP, transform-Attribut) ---------------- */
const PST = new WeakMap();   // e -> aktuelle Pose {x,y,r,sx,sy,p:{teil:{r,x,y}}}
const P0 = () => ({x:0, y:0, r:0, sx:1, sy:1, p:{}});
const cp = q => ({x:q.x, y:q.y, r:q.r, sx:q.sx, sy:q.sy, p:Object.fromEntries(Object.entries(q.p).map(([k, v]) => [k, {r:v.r || 0, x:v.x || 0, y:v.y || 0}]))});
function applyPose(e, q){
  const s = sprSvg(e); if(!s) return;
  const rest = !q.x && !q.y && !q.r && q.sx === 1 && q.sy === 1;
  if(rest){ s.style.transform = ''; s.style.transition = ''; s.style.transformOrigin = ''; }
  else { s.style.transition = 'none'; s.style.transformOrigin = '50% 100%'; s.style.transform = `translate(${n(q.x)}px,${n(q.y)}px) rotate(${n(q.r)}deg) scale(${q.sx.toFixed(3)},${q.sy.toFixed(3)})`; }
  const G = geo(e);
  s.querySelectorAll('.eaP').forEach(g => { const v = q.p[g.dataset.p]; const o = G.o[g.dataset.p] || [0, 0];
    if(!v || (!v.r && !v.x && !v.y)) g.removeAttribute('transform'); else g.setAttribute('transform', `translate(${n(v.x || 0)} ${n(v.y || 0)}) rotate(${n(v.r || 0)} ${o[0]} ${o[1]})`); });
}
const ANIM = new WeakMap();
/* keys: [[ms, {x,y,r,sx,sy,p:{arm:{r}}}], …] – fehlende Werte kommen vom vorigen Schlüssel; zuletzt immer Ruhe */
function pose(e, keys, restAt){
  if(off() || !sprSvg(e)) return;
  const prev = ANIM.get(e); if(prev) RUN.delete(prev);
  const start = cp(PST.get(e) || P0()); const K = [[0, start]]; let last = start;
  for(const [t, q] of keys){ const nq = cp(last); for(const k of ['x', 'y', 'r', 'sx', 'sy']) if(q[k] != null) nq[k] = q[k];
    if(q.p) for(const [pn, pv] of Object.entries(q.p)) nq.p[pn] = Object.assign({r:0, x:0, y:0}, nq.p[pn] || {}, pv);
    K.push([t, nq]); last = nq; }
  const end = restAt || (K[K.length - 1][0] + 260); const z = P0(); for(const pn of Object.keys(last.p)) z.p[pn] = {r:0, x:0, y:0}; K.push([end, z]);
  const T = K[K.length - 1][0];
  const o = tw(T, (p, ms) => { const t = p * T; let i = 0; while(i < K.length - 2 && t > K[i + 1][0]) i++;
      const [ta, a] = K[i], [tb, b] = K[i + 1], f = E.io(seg(t, ta, tb)), q = P0();
      for(const k of ['x', 'y', 'r', 'sx', 'sy']) q[k] = a[k] + (b[k] - a[k]) * f;
      for(const pn of new Set([...Object.keys(a.p), ...Object.keys(b.p)])){ const A = a.p[pn] || {r:0, x:0, y:0}, B = b.p[pn] || {r:0, x:0, y:0};
        q.p[pn] = {r:A.r + (B.r - A.r) * f, x:A.x + (B.x - A.x) * f, y:A.y + (B.y - A.y) * f}; }
      PST.set(e, q); applyPose(e, q); },
    () => { PST.delete(e); applyPose(e, P0()); ANIM.delete(e); });
  ANIM.set(e, o);
}

/* ---------------- Formen (Mittelpunkt 0,0) ---------------- */
const SH = {
  chip:(s, c) => `<path d="M${-s} ${-s * .6} L${s * .3} ${-s} L${s} ${-s * .1} L${s * .5} ${s * .8} L${-s * .7} ${s * .6}Z" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`,
  splinter:(s, c) => `<path d="M${-s * 1.4} 0 L${-s * .2} ${-s * .35} L${s * 1.5} ${-s * .08} L${s * .1} ${s * .35}Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`,
  shard:(s, c) => `<path d="M0 ${-s * 1.3} L${s * .55} 0 L0 ${s * 1.3} L${-s * .55} 0Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 ${-s} L0 ${s * .8}" stroke="#fff" stroke-width=".8" opacity=".45"/>`,
  drop:(s, c) => `<path d="M${s * 1.3} 0 Q0 ${-s * .9} ${-s * .7} 0 Q0 ${s * .9} ${s * 1.3} 0Z" fill="${c}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`,
  dot:(s, c) => `<circle r="${n(s * .7)}" fill="${c}" stroke="${OL}" stroke-width=".9"/>`,
  grain:(s, c) => `<circle r="${n(s * .45)}" fill="${c}"/>`,
  leaf:(s, c) => `<path d="M${-s * 1.2} 0 Q0 ${-s * .9} ${s * 1.2} 0 Q0 ${s * .9} ${-s * 1.2} 0Z" fill="${c}" stroke="${OL}" stroke-width="1"/><path d="M${-s} 0 L${s} 0" stroke="${OL}" stroke-width=".6" opacity=".6"/>`,
  petal:(s, c) => `<path d="M${-s} 0 Q${-s * .2} ${-s * .9} ${s * 1.1} ${-s * .2} Q${s * .2} ${s * .6} ${-s} 0Z" fill="${c}" stroke="${OL}" stroke-width="1"/>`,
  spark:(s, c) => `<path d="M${-s * 1.6} 0 L${s * 1.6} 0" stroke="${c}" stroke-width="${n(Math.max(1.2, s * .45))}" stroke-linecap="round"/>`,
  spine:(s, c) => `<path d="M${-s * 1.6} ${-s * .18} L${s * 1.7} 0 L${-s * 1.6} ${s * .18}Z" fill="${c}" stroke="${OL}" stroke-width=".9"/>`,
  bone:(s, c) => `<path d="M${-s} 0 L${s} 0" stroke="${OL}" stroke-width="${n(s * .7)}" stroke-linecap="round"/><path d="M${-s} 0 L${s} 0" stroke="${c}" stroke-width="${n(s * .4)}" stroke-linecap="round"/><circle cx="${n(-s)}" r="${n(s * .32)}" fill="${c}" stroke="${OL}" stroke-width=".8"/><circle cx="${n(s)}" r="${n(s * .32)}" fill="${c}" stroke="${OL}" stroke-width=".8"/>`,
  puff:(s, c) => `<circle r="${n(s)}" fill="${c}" stroke="${OL}" stroke-width="1.2"/><circle cx="${n(-s * .7)}" cy="${n(s * .25)}" r="${n(s * .7)}" fill="${c}" stroke="${OL}" stroke-width="1.1"/><circle cx="${n(s * .7)}" cy="${n(s * .2)}" r="${n(s * .72)}" fill="${c}" stroke="${OL}" stroke-width="1.1"/>`,
  ember:(s, c) => `<circle r="${n(s * 1.6)}" fill="${c}" opacity=".18"/><circle r="${n(s * .6)}" fill="${c}" stroke="${OL}" stroke-width=".7"/>`,
  wisp:(s, c) => `<path d="M${s} 0 Q0 ${-s * .8} ${-s * 2.2} ${-s * .2} Q${-s * .6} 0 ${-s * 2.2} ${s * .25} Q0 ${s * .8} ${s} 0Z" fill="${c}" stroke="${OL}" stroke-width=".9" opacity=".9"/>`,
  feather:(s, c) => `<path d="M${-s * 1.5} 0 Q0 ${-s * .7} ${s * 1.5} 0 Q0 ${s * .5} ${-s * 1.5} 0Z" fill="${c}" stroke="${OL}" stroke-width="1"/><path d="M${-s * 1.6} 0 L${s * 1.4} 0" stroke="${OL}" stroke-width=".7"/>`,
  flake:(s, c) => `<path d="M0 ${-s} L0 ${s} M${-s * .87} ${-s * .5} L${s * .87} ${s * .5} M${-s * .87} ${s * .5} L${s * .87} ${-s * .5}" stroke="${OL}" stroke-width="${n(s * .5)}" stroke-linecap="round"/><path d="M0 ${-s} L0 ${s} M${-s * .87} ${-s * .5} L${s * .87} ${s * .5} M${-s * .87} ${s * .5} L${s * .87} ${-s * .5}" stroke="${c}" stroke-width="${n(s * .25)}" stroke-linecap="round"/>`,
};
/* Partikel-Ausbruch: o = {n, cols, shape, spd, grav, size, spread(Grad), dir(Grad), spin, life, drag} */
function burst(x, y, o = {}, delay = 0){
  const N = o.n || 10, cols = o.cols || ['#ddd'], dir = o.dir == null ? -90 : o.dir, spread = o.spread == null ? 360 : o.spread, sz = o.size || 4, life = o.life || 480;
  const P = Array.from({length:N}, (_, i) => { const a = dir + (spread >= 360 ? i * 360 / N + R(-12, 12) : R(-spread / 2, spread / 2)), v = (o.spd || 60) * R(.55, 1.15);
    return {a, v, s:sz * R(.6, 1.25), c:cols[i % cols.length], rot:R(0, 360), sp:(o.spin == null ? 1 : o.spin) * R(-540, 540), sh:Array.isArray(o.shape) ? o.shape[i % o.shape.length] : (o.shape || 'chip')}; });
  fx(life, p => { let s = ''; const f = 1 - Math.pow(1 - p, o.drag || 2), op = p < .7 ? 1 : 1 - (p - .7) / .3;
    for(const q of P){ const px = x + Math.cos(rad(q.a)) * q.v * f, py = y + Math.sin(rad(q.a)) * q.v * f + (o.grav || 70) * p * p, r = (q.sh === 'drop' || q.sh === 'spark' || q.sh === 'spine') ? q.a + (o.grav ? p * 40 * Math.sign(Math.cos(rad(q.a))) : 0) : q.rot + q.sp * p;
      s += `<g transform="translate(${n(px)} ${n(py)}) rotate(${n(r)}) scale(${n(o.shrink ? 1 - p * .6 : 1)})" opacity="${n(op)}">${SH[q.sh](q.s, q.c)}</g>`; }
    return s; }, delay);
}
/* dezenter Lichtblitz + dünner Ring */
const flash = (x, y, c, r = 26, delay = 0, op = .35) => fx(220, p => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * (.5 + p * .7))}" fill="${c}" opacity="${n(op * (1 - p))}"/>`, delay);
const ring = (x, y, c, r = 34, delay = 0, w = 3, sy = 1) => fx(320, p => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * (.3 + E.o(p) * .9))}" ry="${n(r * sy * (.3 + E.o(p) * .9))}" fill="none" stroke="${OL}" stroke-width="${n(w + 2.4)}" opacity="${n(.55 * (1 - p))}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * (.3 + E.o(p) * .9))}" ry="${n(r * sy * (.3 + E.o(p) * .9))}" fill="none" stroke="${c}" stroke-width="${n(w)}" opacity="${n(.8 * (1 - p))}"/>`, delay);
/* Kratz-/Schnittspuren (n Bögen) */
const claws = (x, y, c, k = 3, ang = 30, len = 46, delay = 0) => fx(300, p => { let s = ''; const g = E.o(seg(p, 0, .4)), op = 1 - seg(p, .5, 1);
  for(let i = 0; i < k; i++){ const o = (i - (k - 1) / 2) * 10, L = len * g; const x0 = x - Math.cos(rad(ang)) * len / 2 + o, y0 = y - Math.sin(rad(ang)) * len / 2 - o * .3;
    const d = `M${n(x0)} ${n(y0)} q${n(Math.cos(rad(ang)) * L / 2 + 6)} ${n(Math.sin(rad(ang)) * L / 2 - 6)} ${n(Math.cos(rad(ang)) * L)} ${n(Math.sin(rad(ang)) * L)}`;
    s += `<path d="${d}" stroke="${OL}" stroke-width="5.4" fill="none" stroke-linecap="round" opacity="${n(op)}"/><path d="${d}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${n(op)}"/>`; }
  return s; }, delay);
/* dezentes Rütteln des Kampffelds */
let shk = null;
function shake(px = 3, ms = 180){ if(off()) return; const a = document.getElementById('arena'); if(!a) return; if(shk) RUN.delete(shk);
  shk = tw(ms, p => { const k = (1 - p) * px; a.style.translate = p >= 1 ? '' : `${n(Math.sin(p * 46) * k)}px ${n(Math.cos(p * 38) * k * .6)}px`; }, () => { a.style.translate = ''; shk = null; }); }

/* ---------------- Projektile / Wellen ---------------- */
/* Projektil von A nach B in ms; kind: orb, spine, bolt, wisp, blade, rock, drop, feather, shard, beam */
function proj(A, B, ms, o = {}, delay = 0){
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, arc = o.arc || 0, c = o.col || '#fff', c2 = o.col2 || c, sz = (o.size || 6) * 1.45;
  const at = p => { const x = A[0] + (B[0] - A[0]) * p, y = A[1] + (B[1] - A[1]) * p - Math.sin(p * Math.PI) * arc; return [x, y]; };
  fx(ms, p => { const q = E.i(p) * .35 + p * .65, [x, y] = at(q), [x0, y0] = at(Math.max(0, q - .18)), k = o.kind || 'orb';
    const tang = arc ? Math.atan2(y - y0, x - x0) * 180 / Math.PI : ang;
    const trail = `<path d="M${n(x0)} ${n(y0)} L${n(x)} ${n(y)}" stroke="${c2}" stroke-width="${n(sz * .9)}" stroke-linecap="round" opacity=".28"/>`;
    if(k === 'orb') return trail + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(sz * 2)}" fill="${c}" opacity=".18"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(sz)}" fill="${c}" stroke="${OL}" stroke-width="1.4"/><circle cx="${n(x - sz * .3)}" cy="${n(y - sz * .3)}" r="${n(sz * .35)}" fill="#fff" opacity=".5"/>`;
    if(k === 'bolt'){ let d = `M${n(A[0])} ${n(A[1])}`; const N = 7; for(let i = 1; i <= N; i++){ const f = i / N * q, [px, py] = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; d += ` L${n(px + (i < N ? R(-9, 9) : 0))} ${n(py + (i < N ? R(-9, 9) : 0))}`; }
      return `<path d="${d}" stroke="${OL}" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".7"/><path d="${d}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>`; }
    if(k === 'beam'){ const w = sz * (p < .2 ? p / .2 : 1);
      return `<path d="M${n(A[0])} ${n(A[1])} L${n(x)} ${n(y)}" stroke="${OL}" stroke-width="${n(w + 4)}" stroke-linecap="round" opacity=".6"/><path d="M${n(A[0])} ${n(A[1])} L${n(x)} ${n(y)}" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round"/><path d="M${n(A[0])} ${n(A[1])} L${n(x)} ${n(y)}" stroke="#fff" stroke-width="${n(w * .3)}" stroke-linecap="round" opacity=".6"/>`; }
    const shp = k === 'blade' ? 'splinter' : k === 'rock' ? 'chip' : k;
    const rot = k === 'blade' || k === 'rock' ? p * 900 : tang;
    return trail + `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${(SH[shp] || SH.dot)(sz, c)}</g>`; }, delay);
}
/* Bodenwelle von x0 nach x1 auf Höhe y (Erdbeben, Sand, Frost, Dornen, Dampf …); kind bestimmt die aufploppenden Formen */
function wave(x0, x1, y, ms, o = {}, delay = 0){
  const N = o.n || 14, cols = o.cols || ['#8a7a6a'], sh = o.shape || 'chip', sz = (o.size || 7) * 1.5, H = (o.h || 26) * 1.5;
  const P = Array.from({length:N}, (_, i) => ({f:i / (N - 1), dx:R(-10, 10), s:sz * R(.7, 1.3), c:cols[i % cols.length], rot:R(0, 360), h:H * R(.6, 1.2)}));
  fx(ms, p => { let s = ''; const front = x0 + (x1 - x0) * Math.min(1, p * 1.25);
    if(o.crest){ s += `<path d="M${n(x0)} ${n(y)} L${n(front)} ${n(y)}" stroke="${o.crest}" stroke-width="5" stroke-linecap="round" opacity="${n(.4 * (1 - p))}"/>`; }
    for(const q of P){ const xx = x0 + (x1 - x0) * q.f + q.dx, t0 = q.f / 1.25, lp = seg(p, t0, t0 + .45); if(lp <= 0 || lp >= 1) continue;
      const up = Math.sin(lp * Math.PI), yy = y - up * q.h;
      if(sh === 'spike' || sh === 'ice'){ const hh = q.h * 1.3 * up, w = q.s * .9; s += `<path d="M${n(xx - w)} ${n(y)} L${n(xx)} ${n(y - hh)} L${n(xx + w)} ${n(y)}Z" fill="${q.c}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>` + (sh === 'ice' ? `<path d="M${n(xx)} ${n(y - hh + 3)} L${n(xx - w * .3)} ${n(y - 2)}" stroke="#fff" stroke-width=".9" opacity=".5"/>` : ''); }
      else s += `<g transform="translate(${n(xx)} ${n(yy)}) rotate(${n(q.rot + lp * 200)})" opacity="${n(1 - lp * .6)}">${SH[sh](q.s, q.c)}</g>`; }
    return s; }, delay);
}
/* Zielpositionen */
const heroes = () => { try { return formationLiving(); } catch(x){ return []; } };
function targetsOf(e, it){ try { return atkTargets(e, it).map(a => a[0]).filter(h => h && !h.dead && h.el); } catch(x){ return []; } }
const lineX = () => { const H = heroes().map(box).filter(Boolean); if(!H.length) return [200, 500, 400]; return [Math.min(...H.map(b => b.x)) - 20, Math.max(...H.map(b => b.x + b.w)) + 10, Math.max(...H.map(b => b.bot))]; };

/* ---------------- Klang (bestehendes SFX-System, dezent) ---------------- */
const snd = (k, o) => { if(!k || off()) return; try { if(typeof k === 'string' && k.includes(':')){ const [a, b] = k.split(':'); AUDIO.sfx(a, Object.assign({k:b}, o || {})); } else AUDIO.sfx(k, o); } catch(x){} };

/* ======================================================================================
   Bewegungs-Bausteine. ctx = {e, it, k (Treffer-Nr.), N (Treffer gesamt), last, T (Ziele), cfg, mv}
   Jeder Baustein bekommt mv (Bewegungsdaten aus EATK) und startet Pose + Effekte; Treffer selbst kommen über imp().
   ====================================================================================== */
const SIDE = (k, mv) => mv.alt ? (k % 2 ? mv.alt : mv.part || 'arm') : (mv.part || 'arm');
const BIG = c => c.last && c.N > 1 ? 1.15 : 1;
const MOVES = {
  /* Nahkampf: Teil holt aus (up), schlägt zu (down), Körper stößt nach vorn (lunge) */
  melee(c, mv){ const pt = SIDE(c.k, mv), up = mv.up == null ? 40 : mv.up, dn = mv.down == null ? -50 : mv.down, L = (mv.lunge == null ? 46 : mv.lunge) * BIG(c), lean = mv.lean == null ? 7 : mv.lean;
    const P = (r, x = 0, y = 0) => ({[pt]:{r, x, y}});
    pose(c.e, [[60, {x:L * .16, y:mv.hop ? -8 : 0, r:lean * .6, sy:1.02, p:P(up, mv.ux || 0, mv.uy || 0)}],
               [118, {x:-L, y:mv.hop ? 4 : 0, r:-lean, sy:.98, p:P(dn, mv.dx || 0, mv.dy || 0)}], [200, {x:-L * .9, r:-lean * .8, p:P(dn * .9)}]], 440);
    if(mv.trail) swingTrail(c, pt, mv); },
  /* Fernkampf: Teil zieht zurück und stößt vor, Projektil vom Griffpunkt zum Ziel */
  shot(c, mv){ const pt = SIDE(c.k, mv), up = mv.up == null ? 24 : mv.up, dn = mv.down == null ? -20 : mv.down;
    pose(c.e, [[55, {x:10, r:4, p:{[pt]:{r:up}}}], [110, {x:-16 * BIG(c), r:-4, p:{[pt]:{r:dn}}}], [190, {x:-12, p:{[pt]:{r:dn * .8}}}]], 400);
    later(55, () => { const A = srcPt(c, mv, pt); const tg = c.T.length ? c.T : heroes().slice(0, 1);
      const list = mv.each ? tg : tg.slice(0, 1);
      for(const h of list){ const b = box(h); if(!b) continue; proj(A, b.chest, 78, Object.assign({}, mv.proj, {size:(mv.proj.size || 6) * BIG(c)})); } });
    if(mv.cast) flash(...srcPt(c, mv, pt), mv.cast, 20, 40, .3); },
  /* Fläche am Boden: Körper hebt sich (Teil hoch) und stampft/schlägt in den Boden, Welle läuft über alle Helden */
  slam(c, mv){ const pt = mv.part || 'arm', up = mv.up == null ? 60 : mv.up, dn = mv.down == null ? -30 : mv.down;
    pose(c.e, [[62, {y:-14, sy:1.05, r:5, p:{[pt]:{r:up, y:-6}}}], [118, {y:6, sy:.9, sx:1.06, r:-3, x:-10, p:{[pt]:{r:dn, y:6}}}], [210, {y:3, sy:.95, sx:1.03}]], 460);
    later(110, () => { const b = box(c.e), [x0, x1, y] = lineX(); if(!b) return; ring(b.x + b.w * .3, b.bot, mv.ringCol || '#d8c8a0', 46, 0, 3, .28); shake(mv.shake == null ? 3 : mv.shake, 200);
      wave(b.x + b.w * .25, x0, y, 380, Object.assign({}, mv.wave)); }); },
  /* Fläche aus der Luft: Teil streckt sich, je Held fällt etwas herab (Blitz, Splitter, Meteor) */
  rain(c, mv){ const pt = mv.part || 'arm';
    pose(c.e, [[60, {y:-6, r:3, sy:1.04, p:{[pt]:{r:mv.up == null ? 70 : mv.up}}}], [120, {y:-4, r:-2, p:{[pt]:{r:mv.down == null ? 80 : mv.down}}}]], 420);
    if(mv.cast) later(30, () => flash(...srcPt(c, mv, pt), mv.cast, 26, 0, .32));
    later(60, () => { for(const h of (c.T.length ? c.T : heroes())){ const b = box(h); if(!b) continue; const B = [b.cx + R(-6, 6), b.y + b.h * .4];
        const A = mv.fromSky ? [B[0] + R(-40, 40), Math.max(0, b.y - 160)] : srcPt(c, mv, pt);
        proj(A, B, 72, Object.assign({}, mv.proj, {size:(mv.proj.size || 6) * BIG(c)})); } }); },
  /* Durchschlag: Stoß nach vorn, ein Strahl/Speer/Druckwelle fliegt durch die Reihe */
  pierce(c, mv){ const pt = mv.part || 'arm', L = (mv.lunge == null ? 30 : mv.lunge);
    pose(c.e, [[60, {x:12, r:5, p:{[pt]:{r:mv.up == null ? 30 : mv.up}}}], [115, {x:-L, r:-6, p:{[pt]:{r:mv.down == null ? -40 : mv.down}}}], [220, {x:-L * .8, p:{[pt]:{r:(mv.down == null ? -40 : mv.down) * .8}}}]], 460);
    later(62, () => { const A = srcPt(c, mv, pt), tg = c.T.length ? c.T : heroes().slice(0, 2); const last = tg.map(box).filter(Boolean).sort((a, b) => a.x - b.x)[0];
      if(!last) return; const B = [last.x - 40, last.y + last.h * .45]; proj(A, [B[0], A[1] + (B[1] - A[1]) * .6], mv.beam ? 120 : 90, Object.assign({}, mv.proj)); }); },
  /* Spritzer (Splash): Stoß/Wurf auf das Ziel, Nachbarn bekommen Tropfen ab */
  spray(c, mv){ MOVES[mv.base || 'shot'](c, Object.assign({}, mv, {each:false})); },
  /* Block: duckt sich, Hülle/Schild im Thema baut sich auf */
  guard(c, mv){ const pt = mv.part || 'arm';
    pose(c.e, [[120, {y:6, sy:.93, sx:1.04, r:2, p:{[pt]:{r:mv.up == null ? -25 : mv.up}}}], [420, {y:5, sy:.94, sx:1.03}]], 640);
    const b = box(c.e); if(!b) return; const S = mv.shell || {};
    fx(620, p => shell(b, p, S)); snd(mv.snd || 'block'); },
  /* Buff: richtet sich auf, Aura-Puls + aufsteigende Funken */
  power(c, mv){ const pt = mv.part || 'arm';
    pose(c.e, [[90, {y:4, sy:.94, r:2}], [210, {y:-10, sy:1.06, r:-2, p:{[pt]:{r:mv.up == null ? 50 : mv.up}}}], [420, {y:-6, sy:1.03}]], 640);
    const b = box(c.e); if(!b) return; later(180, () => { ring(b.cx, b.bot - 4, mv.col || '#ffd860', b.w * .5, 0, 3, .3); burst(b.cx, b.bot - 10, {n:12, cols:mv.cols || [mv.col || '#ffd860'], shape:mv.shape || 'ember', spd:24, dir:-90, spread:120, grav:-90, size:3.4, life:620, spin:0, drag:1}); });
    snd(mv.snd || 'warcry'); },
  /* Beschwörung: Teil hoch, Kreis vor dem Gegner, neue Einheit bekommt ihren Kreis */
  call(c, mv){ const pt = mv.part || 'arm';
    pose(c.e, [[100, {y:-4, r:3, p:{[pt]:{r:mv.up == null ? 70 : mv.up}}}], [300, {y:-8, r:-2, p:{[pt]:{r:(mv.up == null ? 70 : mv.up) + 10}}}]], 620);
    const before = new Set(S.enemies), col = mv.col || '#b070ff';
    const b = box(c.e); if(b) flash(...figPt(c.e, mv.from ? mv.from[0] : 0, mv.from ? mv.from[1] : 0, pt), col, 22, 60, .3);
    let seen = 0; tw(900, () => { if(seen > 3) return; for(const o of S.enemies) if(!before.has(o) && o.el && !CALLED.has(o)){ CALLED.add(o); seen++; const q = box(o); if(!q) continue;
        sigil(q.cx, q.bot - 2, Math.max(30, q.w * .45), col, mv.sig); burst(q.cx, q.bot - 6, {n:10, cols:mv.cols || [col], shape:mv.shape || 'ember', spd:30, dir:-90, spread:100, grav:-60, size:3, life:560, spin:0}); } });
    snd(mv.snd || 'swirl'); },
};
/* Startpunkt von Projektilen: Ankerpunkt der Figur (mv.anc) oder Figur-Koordinate mv.from am Teil */
function srcPt(c, mv, pt){ if(mv.anc){ const a = sprSvg(c.e) && sprSvg(c.e).querySelector(`.ebaAnc[data-k="${mv.anc}"]`); if(a){ const r = a.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; } }
  if(mv.rel){ const b = box(c.e), st = PST.get(c.e) || P0(); if(b) return [b.x + b.w * mv.rel[0] + st.x, b.y + b.h * mv.rel[1] + st.y]; }
  const f = mv.from || [0, 0]; return figPt(c.e, f[0], f[1], mv.fromPart || pt); }
const CALLED = new WeakSet();   // Beschwörungskreis je neuer Einheit nur einmal (nicht im Spielzustand)
/* Schwung-Spur am Waffenende (Bogen hinter dem Teil, dezent) */
function swingTrail(c, pt, mv){ const [fx_, fy] = mv.tip || [0, 0], e = c.e, col = mv.trail; let pts = [];
  fx(300, p => { if(p < .2 || p > .6){ pts = p > .6 ? pts : []; } else pts.push(figPt(e, fx_, fy, pt)); if(pts.length < 2) return '';
    const d = 'M' + pts.map(q => `${n(q[0])} ${n(q[1])}`).join(' L'), op = 1 - seg(p, .45, 1);
    return `<path d="${d}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${n(.22 * op)}"/><path d="${d}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="${n(.35 * op)}"/>`; }); }
/* Hüllen für Block: bark (Rinde), stone (Platten), ice, bone, sand, crystal, shadow, hex (Sechsecke) */
function shell(b, p, S){ const g = E.o(seg(p, 0, .35)), op = 1 - seg(p, .7, 1), cx = b.cx, cy = b.y + b.h * .55, rx = b.w * .5, ry = b.h * .5, c = S.col || '#9ab8d8', k = S.kind || 'hex';
  let s = `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * (.8 + g * .2))}" ry="${n(ry * (.8 + g * .2))}" fill="${c}" opacity="${n(.1 * op)}"/>`;
  const N = S.n || 9;
  for(let i = 0; i < N; i++){ const a = -200 + i * (220 / (N - 1)), f = seg(p, i * .03, .3 + i * .03), x = cx + Math.cos(rad(a)) * rx * (1.4 - .4 * E.o(f)), y = cy + Math.sin(rad(a)) * ry * (1.4 - .4 * E.o(f));
    if(f <= 0) continue; const o = n(op * Math.min(1, f * 2)), rot = a + 90;
    if(k === 'bark') s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" opacity="${o}"><path d="M-9 -6 L9 -7 L10 6 L-8 7Z" fill="${c}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5 -5 L-4 5 M2 -6 L3 6" stroke="${OL}" stroke-width=".9" opacity=".6"/></g>`;
    else if(k === 'stone') s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" opacity="${o}"><path d="M-10 -7 L8 -8 L11 5 L-9 8Z" fill="${c}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-1 -7 L2 0 L-2 7" stroke="${OL}" stroke-width=".9" fill="none" opacity=".6"/></g>`;
    else if(k === 'bone') s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" opacity="${o}">${SH.bone(7, c)}</g>`;
    else if(k === 'sand') s += `<g transform="translate(${n(x)} ${n(y)})" opacity="${n(o * .8)}">${SH.puff(6, c)}</g>`;
    else if(k === 'leaf') s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" opacity="${o}">${SH.leaf(7, c)}</g>`;
    else if(k === 'crystal' || k === 'ice') s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot + 90)})" opacity="${o}">${SH.shard(7, c)}</g>`;
    else s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" opacity="${o}"><path d="M0 -8 L7 -4 L7 4 L0 8 L-7 4 L-7 -4Z" fill="${c}" fill-opacity=".55" stroke="${OL}" stroke-width="1.4"/></g>`; }
  return s; }
/* Beschwörungskreis am Boden */
function sigil(x, y, r, c, kind){ fx(700, p => { const g = E.o(seg(p, 0, .35)), op = 1 - seg(p, .6, 1), rr = r * g;
  let s = `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr)}" ry="${n(rr * .28)}" fill="${c}" opacity="${n(.16 * op)}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr)}" ry="${n(rr * .28)}" fill="none" stroke="${OL}" stroke-width="4" opacity="${n(.6 * op)}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr)}" ry="${n(rr * .28)}" fill="none" stroke="${c}" stroke-width="2" opacity="${n(op)}"/>`;
  for(let i = 0; i < 6; i++){ const a = i * 60 + p * 120, px = x + Math.cos(rad(a)) * rr * .75, py = y + Math.sin(rad(a)) * rr * .21;
    s += kind === 'bone' ? `<g transform="translate(${n(px)} ${n(py)})" opacity="${n(op)}">${SH.bone(4, '#e8e0cc')}</g>` : `<circle cx="${n(px)}" cy="${n(py)}" r="2.2" fill="${c}" stroke="${OL}" stroke-width=".8" opacity="${n(op)}"/>`; }
  return s; }, 0, true); }

/* Treffer im Thema am Helden (statt slashFx). imp = {kind, cols, shape, n, ring, claws, flash, shake} */
function impact(h, c, imp, k){
  const b = box(h); if(!b) return; const [x, y] = [b.cx + R(-5, 5), b.y + b.h * (imp.y || .45)], big = BIG(c) * (imp.scale || 1);
  if(imp.flash !== false) flash(x, y, imp.flashCol || (imp.cols || ['#fff'])[0], 34 * big, 0, .3);
  if(imp.claws) claws(x, y, imp.claws, imp.clawN || 3, imp.clawAng == null ? 35 : imp.clawAng, 64 * big);
  if(imp.slash) claws(x, y, imp.slash, 1, imp.clawAng == null ? 30 : imp.clawAng, 80 * big);
  if(imp.ring) ring(x, y, imp.ring, 40 * big, 0, 3);
  if(imp.ground) ring(b.cx, b.bot, imp.ground, b.w * .55, 0, 3, .28);
  burst(x, y, {n:Math.round((imp.n || 9) * 1.3 * big), cols:imp.cols || ['#ccc'], shape:imp.shape || 'chip', spd:(imp.spd || 46) * 1.7 * big, grav:imp.grav == null ? 140 : imp.grav * 1.6, size:(imp.size || 4) * 1.75 * big,
    dir:imp.dir == null ? 200 : imp.dir, spread:imp.spread == null ? 150 : imp.spread, life:imp.life || 460, spin:imp.spin, shrink:imp.shrink});
  if(imp.extra) try { imp.extra(h, b, x, y, c); } catch(x){}
  if(imp.shake && (c.k === 0 || c.last)) shake(imp.shake, 160);
}

/* ======================================================================================
   Zuordnung Gegner -> Bewegungsdaten (EATK[name], name = Figur aus enemyart.js)
   cfg.moves: Schlüssel = it.elx | Absichtsname | Art (single, multi, area, pierce, splash, block, buff, summon, special)
   ====================================================================================== */
const EATK = window.EATK = {};
const artName = e => { const s = sprSvg(e), g = s && s.dataset && s.dataset.eaSig; return g ? (g.match(/^[a-zA-Z]+/) || [''])[0] : ''; };
const cfgOf = e => { if(!e || e.hero || e.mirage) return null; let a = artName(e); if(!a && e.key && /^b_grim/.test(e.key)) a = e.key.slice(2); return EATK[a] ? Object.assign({name:a}, EATK[a]) : null; };
function kindOf(it){ if(!it) return 'special'; const t = (typeof atkOf === 'function' ? atkOf(it) : it.atk) || 'normal';
  if(it.dmg){ if(t === 'aoe') return 'area'; if(t === 'pierce') return 'pierce'; if(t === 'splash') return 'splash'; if((it.hits || 1) > 1) return 'multi'; return 'single'; }
  if(it.summon) return 'summon'; if(it.strength || it.rallyStr || it.thornsUp || it.armorUp || it.healSelf || it.healAllies) return it.block && !it.strength && !it.rallyStr ? 'block' : 'buff';
  if(it.block || it.blockAllies || it.aegis || it.protect || it.bulwark || it.taunt) return 'block';
  return 'special'; }
const slug = s => String(s || '').toLowerCase().replace(/[^a-z]+/g, '');
function moveFor(cfg, it){ const M = cfg.moves || {}, k = kindOf(it);
  const fb = it && it.dmg ? [(it.hits || 1) > 1 ? 'multi' : null, 'single', 'multi', 'splash', 'pierce', 'area'] : k === 'buff' ? ['block'] : k === 'block' ? ['buff'] : [];
  const pick = [it && slug(it.name), it && it.elx, it && it.efx, k, ...fb].find(x => x && M[x]);
  return pick ? M[pick] : null; }

let CUR = null;   // laufender Angriff {e, it, cfg, mv, k, N, T}
/* Aktion beginnt: Nicht-Schaden-Aktionen sofort zeigen, Angriffe warten auf 'lunge' */
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent; let cfg = null;
    try { if(!off() && it && !PREVIEW) cfg = cfgOf(e); } catch(x){ cfg = null; }
    if(!cfg || (window.ENATK && ENATK.takes(e, it))) return _ea.apply(this, arguments);   // neue Fassung: enemy_atk/
    const mv = moveFor(cfg, it), prev = CUR, me = {e, it, cfg, mv, k:-1, N:it.hits || 1, T:[]};
    CUR = me;
    try { if(mv && !it.dmg){ const run = MOVES[mv.t] || (mv.t === 'fn' && mv.fn); if(run) run(Object.assign({}, me, {k:0, last:true}), mv); }
      else if(mv && it.dmg && mv.pre) mv.pre(me); } catch(x){ console.error('eliteatk', x); }
    try { return await _ea.apply(this, arguments); } finally { if(CUR === me) CUR = prev; }
  }; }
/* Schlag: statt des CSS-Ausfalls die eigene Bewegung */
{ const _rt = retrigger;
  retrigger = function(el, cls){
    try { const c = CUR; if(cls === 'lunge' && c && c.e && c.e.el === el && c.mv && c.it && c.it.dmg && !off()){
        c.k++; const ctx = Object.assign({}, c, {last:c.k >= c.N - 1}); c.T = targetsOf(c.e, c.it); ctx.T = c.T;
        const run = c.mv.t === 'fn' ? c.mv.fn : MOVES[c.mv.t]; if(run){ run(ctx, c.mv); if(c.mv.snd && (c.k === 0 || !c.mv.sndOnce)) snd(c.mv.snd, c.k === 0 ? {} : {}); return; } } } catch(x){ console.error('eliteatk', x); }
    return _rt.apply(this, arguments); }; }
/* Treffer: Thema statt Schwert-Schnitt */
{ const _sf = slashFx;
  slashFx = function(u){
    try { const c = CUR; if(c && c.mv && c.it && c.it.dmg && u && u.hero && !off() && c.mv.imp){ impact(u, Object.assign({}, c, {last:c.k >= c.N - 1}), c.mv.imp, c.k); return; } } catch(x){ console.error('eliteatk', x); }
    return _sf.apply(this, arguments); }; }

/* Bausteine für die Gegner-Dateien */
window.EATK_LIB = {shell, srcPt, MOVES, fx, burst, flash, ring, claws, shake, proj, wave, pose, figPt, box, heroes, lineX, snd, sigil, impact, later, tw, SH, E, seg, cl, n, R, rad, OL};
})();

/* ======================================================================================
   Gegner (je Figur aus enemyart.js). Koordinaten in Figur-Einheiten (viewBox der Figur).
   ====================================================================================== */
(() => {
const L = window.EATK_LIB, A = window.EATK; if(!L) return;
const {burst, ring, box} = L;
/* Die Angriffe der Elites und Event-Elites stehen seit 23.12. in enemy_atk/ (ENATK). Hier bleiben Khepri und die Schutz-Züge ohne Schaden,
   die ENATK nicht übernimmt (weitere: ev_0812.js, ev_art_0812.js, citadel_conductor.js). */
const SAND = ['#e8c888', '#c89a52', '#a87a3a'];
const sandPlume = (x, y, k = 1) => { burst(x, y, {n:12, cols:SAND, shape:['puff', 'grain', 'grain'], spd:60 * k, dir:-90, spread:70, grav:160, size:5 * k, life:640, spin:0}); ring(x, y, '#c89a52', 40 * k, 0, 3, .3); };
/* ---------- Bosse ---------- (Achtung: Schlüssel, die alten Kartennamen gleichen, z. B. cataclysm, in Anführungszeichen – archer_del.py löscht sonst die Zeile) */
const SUNC = ['#ffd860', '#ff9a2a', '#fff4c0'], UMB = ['#2a1a3a', '#7a4ad8', '#d81a2a'];
A.khepri = {moves:{
  risingsun:{t:'power', col:'#ffd860', cols:SUNC, shape:'ember', snd:'atk:fire'},
  emerge:{t:'fn', fn:(c, mv) => { const b = box(c.e); if(b) sandPlume(b.cx, b.bot - 4, 1.4); L.MOVES.melee(c, mv); }, lunge:70, lean:6, hop:1, snd:'atk:maul',
    imp:{cols:SAND.concat(SUNC), shape:['grain', 'ember'], n:12, spd:56, size:5, claws:'#e8b020', clawN:3, shake:4}},
  solarbeam:{t:'pierce', anc:'sun', lunge:24, proj:{kind:'beam', col:'#ffb030', size:16}, beam:1, snd:'atk:beam',
    imp:{cols:SUNC, shape:['ember', 'spark'], n:11, spd:52, size:4.8, grav:-30, ring:'#ffd860'}},
  sunflare:{t:'rain', anc:'sun', cast:'#ffd860', proj:{kind:'orb', col:'#ffb030', col2:'#ffd860', size:9, arc:60}, snd:'atk:fire',
    imp:{cols:SUNC, shape:['ember', 'drop'], n:10, spd:46, size:4.4, grav:-40, ring:'#ff9a2a'}},
  sunset:{t:'melee', lunge:60, lean:6, snd:'atk:maul', imp:{cols:['#ff9a2a', '#7a4ad8', '#2a1a3a'], shape:['ember', 'chip'], n:10, spd:52, size:4.6, claws:'#ff9a2a', clawN:3}},
  sandtomb:{t:'fn', fn:(c) => { L.pose(c.e, [[150, {y:-8, sy:1.04}], [360, {y:40, sy:.75}]], 560); L.later(250, () => { const b = box(c.e); if(b) sandPlume(b.cx, b.bot - 4, 1.6); }); L.snd('sandfx'); }},
  umbralbite:{t:'melee', lunge:80, lean:10, hop:1, snd:'atk:bite', imp:{cols:UMB, shape:['shard', 'drop'], n:11, spd:54, size:4.8, claws:'#d81a2a', clawN:4, clawAng:85, shake:3}},
  blackcorona:{t:'rain', anc:'sun', cast:'#7a4ad8', proj:{kind:'orb', col:'#2a1a3a', col2:'#7a4ad8', size:9, arc:50}, snd:'atk:shadow', imp:{cols:UMB, shape:['shard', 'wisp'], n:10, spd:46, size:4.4, ring:'#7a4ad8'}},
  devourthesun:{t:'slam', ringCol:'#7a4ad8', shake:5, snd:'atk:shadow', wave:{shape:'shard', cols:UMB, n:18, size:6, h:40}, imp:{cols:UMB, shape:['shard', 'drop'], n:12, spd:54, size:5, ring:'#d81a2a'}},
  block:{t:'power', col:'#ffd860', cols:SUNC, shape:'ember'},
}};
const FIRE = ['#ffb030', '#ff6a1a', '#ffe08a'];
/* ---------- Event-Elites: Züge ohne Schaden ---------- */
A.smith = {moves:{
  temper:{t:'fn', fn:(c) => { L.pose(c.e, [[100, {y:-4, p:{arm:{r:30}}}], [180, {y:3, sy:.96, p:{arm:{r:-30}}}], [300, {y:-2, p:{arm:{r:24}}}], [380, {y:3, sy:.96, p:{arm:{r:-30}}}]], 620);
    [180, 380].forEach(t => L.later(t, () => { const [x, y] = L.figPt(c.e, 130, 200, '-'); burst(x, y, {n:10, cols:FIRE, shape:'spark', spd:50, dir:-90, spread:150, grav:120, size:3.4, life:420}); L.snd('hammer'); })); }},
}};
A.spiritbear = {moves:{
  block:{t:'guard', part:'arm', up:20, shell:{kind:'hex', col:'#8af0ff', n:11}, snd:'atk:wind'},
}};
})();
/* ===== /ELITEATK ===== */
