/* ===== ELITEATK (06.12.): Zeichen-Bausteine (EATK_LIB) und Schutz-Züge ohne Schaden der Event-Elites =====
   Reine Anzeige (Koop-sicher): liest nur S, schreibt nie in den Spielzustand. Alle Angriffe stehen seit 23.12. in enemy_atk/ (ENATK).
   EATK[Figur].moves: Aktionen ohne Schaden, die ENATK nicht übernimmt; laufen parallel zur Spiel-Logik, ohne Wartezeit.
   EATK_LIB benutzen auch citadel_p3.js, citadel_boss.js, citadel_p3atk.js, citadel_conductor.js, bossart5.js, ev_0812.js und enemy_atk/. */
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
/* fx(ms, draw, delay): draw(p) -> SVG-Text je Bild */
function fx(ms, draw, delay = 0){
  if(off()) return; const go = () => { const g = document.createElementNS(NS, 'g'); ov().appendChild(g);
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
  grain:(s, c) => `<circle r="${n(s * .45)}" fill="${c}"/>`,
  leaf:(s, c) => `<path d="M${-s * 1.2} 0 Q0 ${-s * .9} ${s * 1.2} 0 Q0 ${s * .9} ${-s * 1.2} 0Z" fill="${c}" stroke="${OL}" stroke-width="1"/><path d="M${-s} 0 L${s} 0" stroke="${OL}" stroke-width=".6" opacity=".6"/>`,
  spark:(s, c) => `<path d="M${-s * 1.6} 0 L${s * 1.6} 0" stroke="${c}" stroke-width="${n(Math.max(1.2, s * .45))}" stroke-linecap="round"/>`,
  spine:(s, c) => `<path d="M${-s * 1.6} ${-s * .18} L${s * 1.7} 0 L${-s * 1.6} ${s * .18}Z" fill="${c}" stroke="${OL}" stroke-width=".9"/>`,
  puff:(s, c) => `<circle r="${n(s)}" fill="${c}" stroke="${OL}" stroke-width="1.2"/><circle cx="${n(-s * .7)}" cy="${n(s * .25)}" r="${n(s * .7)}" fill="${c}" stroke="${OL}" stroke-width="1.1"/><circle cx="${n(s * .7)}" cy="${n(s * .2)}" r="${n(s * .72)}" fill="${c}" stroke="${OL}" stroke-width="1.1"/>`,
  ember:(s, c) => `<circle r="${n(s * 1.6)}" fill="${c}" opacity=".18"/><circle r="${n(s * .6)}" fill="${c}" stroke="${OL}" stroke-width=".7"/>`,
  wisp:(s, c) => `<path d="M${s} 0 Q0 ${-s * .8} ${-s * 2.2} ${-s * .2} Q${-s * .6} 0 ${-s * 2.2} ${s * .25} Q0 ${s * .8} ${s} 0Z" fill="${c}" stroke="${OL}" stroke-width=".9" opacity=".9"/>`,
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
/* dezentes Rütteln des Kampffelds */
let shk = null;
function shake(px = 3, ms = 180){ if(off()) return; const a = document.getElementById('arena'); if(!a) return; if(shk) RUN.delete(shk);
  shk = tw(ms, p => { const k = (1 - p) * px; a.style.translate = p >= 1 ? '' : `${n(Math.sin(p * 46) * k)}px ${n(Math.cos(p * 38) * k * .6)}px`; }, () => { a.style.translate = ''; shk = null; }); }


/* ---------------- Klang (bestehendes SFX-System, dezent) ---------------- */
const snd = (k, o) => { if(!k || off()) return; try { if(typeof k === 'string' && k.includes(':')){ const [a, b] = k.split(':'), ld = a === 'atk' && window.ENATK && ENATK.lead ? ENATK.lead() : null, im = ld != null && typeof SNDMIX !== 'undefined' && SNDMIX.MID[b] ? SNDMIX.MID[b][0] : 0; AUDIO.sfx(a, Object.assign({k:b}, im * 1000 > ld + 8 ? {sh:im - ld / 1000} : null, o || {})); /* 26.12.: Schlag des Klangs auf den Treffer */ } else AUDIO.sfx(k, o); } catch(x){} };

/* ---------------- Bewegungs-Bausteine: c = {e, it, cfg}, mv = Bewegungsdaten aus EATK ---------------- */
const MOVES = {
  /* Block: duckt sich, Hülle/Schild im Thema baut sich auf */
  guard(c, mv){ const pt = mv.part || 'arm';
    pose(c.e, [[120, {y:6, sy:.93, sx:1.04, r:2, p:{[pt]:{r:mv.up == null ? -25 : mv.up}}}], [420, {y:5, sy:.94, sx:1.03}]], 640);
    const b = box(c.e); if(!b) return; const S = mv.shell || {};
    fx(620, p => shell(b, p, S)); snd(mv.snd || 'block'); },
};
/* Hülle für Block: Sechsecke */
function shell(b, p, S){ const g = E.o(seg(p, 0, .35)), op = 1 - seg(p, .7, 1), cx = b.cx, cy = b.y + b.h * .55, rx = b.w * .5, ry = b.h * .5, c = S.col || '#9ab8d8';
  let s = `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * (.8 + g * .2))}" ry="${n(ry * (.8 + g * .2))}" fill="${c}" opacity="${n(.1 * op)}"/>`;
  const N = S.n || 9;
  for(let i = 0; i < N; i++){ const a = -200 + i * (220 / (N - 1)), f = seg(p, i * .03, .3 + i * .03), x = cx + Math.cos(rad(a)) * rx * (1.4 - .4 * E.o(f)), y = cy + Math.sin(rad(a)) * ry * (1.4 - .4 * E.o(f));
    if(f <= 0) continue; const o = n(op * Math.min(1, f * 2)), rot = a + 90;
    s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" opacity="${o}"><path d="M0 -8 L7 -4 L7 4 L0 8 L-7 4 L-7 -4Z" fill="${c}" fill-opacity=".55" stroke="${OL}" stroke-width="1.4"/></g>`; }
  return s; }
/* ======================================================================================
   Zuordnung Gegner -> Bewegungsdaten (EATK[name], name = Figur aus enemyart.js)
   cfg.moves: Schlüssel = Absichtsname | it.elx | Art (block, buff, summon, special)
   ====================================================================================== */
const EATK = window.EATK = {};
const artName = e => { const s = sprSvg(e), g = s && s.dataset && s.dataset.eaSig; return g ? (g.match(/^[a-zA-Z]+/) || [''])[0] : ''; };
const cfgOf = e => { if(!e || e.hero || e.mirage) return null; const a = artName(e); return EATK[a] ? Object.assign({name:a}, EATK[a]) : null; };
function kindOf(it){ if(!it) return 'special';
  if(it.summon) return 'summon'; if(it.strength || it.rallyStr || it.thornsUp || it.armorUp || it.healSelf || it.healAllies) return it.block && !it.strength && !it.rallyStr ? 'block' : 'buff';
  if(it.block || it.blockAllies || it.aegis || it.protect || it.bulwark || it.taunt) return 'block';
  return 'special'; }
const slug = s => String(s || '').toLowerCase().replace(/[^a-z]+/g, '');
function moveFor(cfg, it){ const M = cfg.moves || {}, k = kindOf(it);
  const fb = k === 'buff' ? ['block'] : k === 'block' ? ['buff'] : [];
  const pick = [it && slug(it.name), it && it.elx, it && it.efx, k, ...fb].find(x => x && M[x]);
  return pick ? M[pick] : null; }

/* Aktion ohne Schaden sofort zeigen, parallel zur Spiel-Logik */
{ const _ea = enemyAction;
  enemyAction = function(e){
    try { const it = e && e.intent; if(it && !it.dmg && !off() && !PREVIEW){ const cfg = cfgOf(e), mv = cfg && !(window.ENATK && ENATK.takes(e, it)) && moveFor(cfg, it);   // neue Fassung: enemy_atk/
        const run = mv && (mv.t === 'fn' ? mv.fn : MOVES[mv.t]); if(run) run({e, it, cfg}, mv); } } catch(x){ console.error('eliteatk', x); }
    return _ea.apply(this, arguments); }; }

/* Bausteine für die Gegner-Dateien */
window.EATK_LIB = {fx, burst, flash, ring, shake, pose, figPt, box, snd, later, tw, SH, E, seg, cl, n, R, rad, OL};
})();

/* ======================================================================================
   Gegner (je Figur aus enemyart.js). Koordinaten in Figur-Einheiten (viewBox der Figur).
   ====================================================================================== */
(() => {
const L = window.EATK_LIB, A = window.EATK; if(!L) return;
const {burst} = L;
/* Die Angriffe der Elites und Event-Elites stehen seit 23.12. in enemy_atk/ (ENATK). Hier bleiben nur die Schutz-Züge ohne Schaden,
   die ENATK nicht übernimmt (weitere: ev_0812.js, ev_art_0812.js, citadel_conductor.js). */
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
