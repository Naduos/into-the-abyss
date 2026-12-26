/* ===== ENEMY_ATK (23.12., Lader: ev2/enemy_atk.py): Angriffe der Gegner, je Gegner und Zug eine eigene Bewegung =====
   Rein optisch und koop-sicher: liest nur S, kein rng(), keine zusätzliche Wartezeit. Schaden bleibt bei 130 ms nach retrigger('lunge').
   Ablauf eines Zugs:  ENATK.ready(e) (vor dem ohnehin vorhandenen sleep(200) der Gegnerrunde): Ausholen, Haltung bleibt stehen
     -> retrigger(e.el,'lunge') = Zeit 0: Schlag, bei 130 ms Schaden -> slashFx(Held) = Treffer genau am getroffenen Helden -> Rückkehr in der vorhandenen Pause.
   Clip: {tr:{spur:[[ms, wert, kurve]]}, D, reach:[teil, x, y], hit(c, u), fx(c)}; Zeiten < 0 = Ausholen, 0 = lunge, 130 = Schaden.
   Spuren: x y r sx sy fl (Figur um den Fußpunkt; fl = Drehung um die eigene Achse), go 0..1 (Weg zum Ziel), hop (Sprunghöhe in px), op (ganze Figur),
           <teil>.r/.x/.y/.sx/.sy/.o (Teile aus RIG). Kurven: l o i io b (über das Ziel hinaus) s (hart).
   Figur: nur transform/opacity; Effekte: Web Animations mit transform/opacity, räumen sich selbst weg. PREVIEW/FASTFWD: nichts. */
const ENATK = window.ENATK = (() => {
  const OL = '#140d0a', NS = 'http://www.w3.org/2000/svg', HIT = 130;
  const off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
  const spd = () => Math.min(8, Math.max(.25, (typeof OPT !== 'undefined' && +OPT.speed) || 1)), T = ms => ms / spd();
  const zz = () => { try { return stageScale(); } catch(x){ return 1; } };
  const n = v => +(+v).toFixed(2), rad = a => a * Math.PI / 180, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const EASE = {l:t => t, o:t => 1 - (1 - t) ** 3, i:t => t * t * t, q:t => t * t, io:t => t * t * (3 - 2 * t), b:t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, s:t => t < 1 ? 0 : 1};
  const RIG = {}, CLIP = {};
  const keyOf = e => { if(!e || e.hero || e.elite || e.boss || e.mirage || typeof e.key !== 'string') return null; const k = e.key.startsWith('b_') ? e.key.slice(2) : e.key; return RIG[k] && CLIP[k] ? k : null; };

  /* ---------- Matrizen ---------- */
  const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  const app = (M, x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  const about = (o, x, y, r, sx, sy) => { const c = Math.cos(rad(r)), s = Math.sin(rad(r)), a = c * sx, b = s * sx, d = -s * sy, e = c * sy; return [a, b, d, e, o[0] + x - a * o[0] - d * o[1], o[1] + y - b * o[0] - e * o[1]]; };
  const ID = [1, 0, 0, 1, 0, 0];

  /* ---------- Figur in Teile zerlegen (einmal je Bild, Zeichenreihenfolge bleibt) ---------- */
  const rng = s => { const o = new Set(); if(s) String(s).split(',').forEach(q => { const [a, b] = q.split('-').map(Number); for(let i = a; i <= (b ?? a); i++) o.add(i); }); return o; };
  const wrap = (nodes, name) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('data-ea', name); nodes[0].before(g); nodes.forEach(x => g.appendChild(x)); return g; };
  const RS = new WeakMap();
  const svgOf = e => e && e.el && e.el.querySelector('.sprite > svg');
  function rig(e){
    const svg = svgOf(e), key = keyOf(e); if(!svg || !key) return null; let R = RS.get(svg); if(R){ R.e = e; return R; }
    const D = RIG[key], lt = x => x.classList.contains('lt-r'), kids = [...svg.children].filter(x => !lt(x));   // .lt-r = Lichtkanten (lightfx), gehören zum Element davor
    if(D.n && kids.length !== D.n) return null;                    // Bild wurde geändert: lieber die alte Fassung zeigen
    const own = new Array(kids.length).fill('body'); kids.forEach((x, i) => { if(x.tagName === 'defs') own[i] = null; });
    for(const i of rng(D.sh ?? '1')) own[i] = 'sh'; for(const [nm, p] of Object.entries(D.p || {})) for(const i of rng(p.i)) own[i] = nm;
    const G = {}; let run = [], cur = null; const flush = () => { if(run.length && cur) (G[cur] = G[cur] || []).push(wrap(run, cur)); run = []; };
    kids.forEach((x, i) => { if(own[i] !== cur){ flush(); cur = own[i]; } if(cur){ run.push(x); for(let y = x.nextElementSibling; y && lt(y); y = y.nextElementSibling) run.push(y); } }); flush();
    const P = {body:{o:D.o || [60, 146]}}; for(const [nm, p] of Object.entries(D.p || {})) P[nm] = {o:p.o, up:p.up === undefined ? 'body' : p.up};
    for(const nm in P){ P[nm].g = G[nm] || []; P[nm].top = true; }
    for(const [nm, p] of Object.entries(D.sub || {})){ const nodes = p.pick(svg); if(!nodes || !nodes.length || nodes.some(x => !x)) return null; P[nm] = {o:p.o, g:[wrap(nodes, nm)]}; }
    for(const [nm, a] of Object.entries(D.add || {})){ const at = a.after ? P[a.after].g[a.idx || 0] : null, g = document.createElementNS(NS, 'g'); g.setAttribute('data-ea', nm); g.innerHTML = typeof a.svg === 'function' ? a.svg(svg) : a.svg;
      if(a.into) (a.first ? P[a.into].g[0].prepend(g) : P[a.into].g[0].append(g)); else if(at) at.after(g); else P[a.before].g[0].before(g); P[nm] = {o:a.o || [0, 0], g:[g], top:!a.into, up:a.up === undefined ? 'body' : a.up, hide:a.hide !== false}; if(a.hide !== false) g.style.display = 'none'; }
    const vb = svg.viewBox.baseVal; R = {e, svg, key, P, sh:G.sh || [], o:D.o || [60, 146], vb:[vb.x, vb.y, vb.width, vb.height], last:{}};
    /* Kette jedes Teils: feste Matrizen und bewegliche Teile von außen nach innen */
    const chain = nm => { const p = P[nm]; if(p.ch) return p.ch; if(p.top) return p.ch = [...(p.up && nm !== 'body' ? chain(p.up) : []), nm]; const c = []; let x = p.g[0].parentNode; const L = [];
      while(x && x !== svg){ if(x.dataset && x.dataset.ea){ L.unshift(...chain(x.dataset.ea)); break; } const t = x.transform && x.transform.baseVal.consolidate(); if(t) L.unshift([t.matrix.a, t.matrix.b, t.matrix.c, t.matrix.d, t.matrix.e, t.matrix.f]); x = x.parentNode; }
      return p.ch = [...L, ...c, nm]; };
    Object.keys(P).forEach(chain); RS.set(svg, R); return R; }

  /* ---------- Spuren ---------- */
  const DEF = k => /(^|\.)(sx|sy|fl|o|op)$/.test(k) ? 1 : 0;
  const val = (K, t) => { if(t <= K[0][0]) return K[0][1]; for(let i = 1; i < K.length; i++) if(t < K[i][0]){ const a = K[i - 1], b = K[i], f = (EASE[b[2]] || EASE.io)((t - a[0]) / (b[0] - a[0])); return lerp(a[1], b[1], f); } return K[K.length - 1][1]; };
  const sample = (c, t) => { const q = {}; for(const k in c.tr) q[k] = val(c.tr[k], t); if(c.fn) c.fn(q, t); return q; };
  const get = (q, k) => q[k] ?? DEF(k);
  const partM = (R, q, nm) => { const p = R.P[nm], g = k => get(q, nm + '.' + k); return about(p.o, g('x'), g('y'), g('r'), g('sx'), g('sy')); };
  const rootM = (R, q) => about(R.o, get(q, 'x'), get(q, 'y') - get(q, 'hop') / (R.k || 1), get(q, 'r'), get(q, 'sx') * get(q, 'fl'), get(q, 'sy'));
  const world = (R, q, nm) => { let M = rootM(R, q); for(const c of R.P[nm].ch) M = mul(M, typeof c === 'string' ? partM(R, q, c) : c); return M; };
  const topM = (R, q, nm) => { let M = rootM(R, q); for(const c of R.P[nm].ch) M = mul(M, partM(R, q, c)); return M; };
  /* Punkt eines Teils (Koordinaten im Teil) -> Bildschirm */
  const measure = R => { const t = R.svg.style.transform; if(t) R.svg.style.transform = 'none'; const r = R.svg.getBoundingClientRect(); if(t) R.svg.style.transform = t; R.r = {x:r.left, y:r.top, w:r.width, h:r.height}; R.k = Math.min(r.width / R.vb[2], r.height / R.vb[3]); R.ox = r.left + (r.width - R.vb[2] * R.k) / 2; R.oy = r.top + (r.height - R.vb[3] * R.k) / 2;   // viewBox wird eingepasst und mittig gesetzt
    R.css = r.width / (parseFloat(getComputedStyle(R.svg).width) || r.width); };
  const pt = (R, q, nm, x, y) => { const p = app(world(R, q, nm), x, y); return [R.ox + (p[0] - R.vb[0]) * R.k + (q.gx || 0), R.oy + (p[1] - R.vb[1]) * R.k + (q.gy || 0)]; };

  function apply(R, q){
    R.q = q; const w = (el, k, a, v) => { const id = k + a; if(R.last[id] === v) return; R.last[id] = v; if(a === 'transform') v ? el.setAttribute(a, v) : el.removeAttribute(a); else el.style[a] = v; };
    const m = M => M.every((v, i) => Math.abs(v - ID[i]) < 1e-4) ? '' : `matrix(${M.map(v => +v.toFixed(4)).join(' ')})`;
    for(const nm in R.P){ const p = R.P[nm]; if(!p.g.length) continue; const M = m(p.top ? topM(R, q, nm) : partM(R, q, nm)), o = get(q, nm + '.o');
      p.g.forEach((g, i) => { w(g, nm + i, 'transform', M); w(g, nm + i, 'display', p.hide ? (q[nm + '.o'] > 0 ? '' : 'none') : o > 0 ? '' : 'none'); w(g, nm + i, 'opacity', o > 0 && o < 1 ? n(o) : ''); }); }
    const h = get(q, 'hop'), s = cl(1 - h / 140, .45); R.sh.forEach((g, i) => w(g, 'sh' + i, 'transform', m(about(R.o, get(q, 'x'), 0, 0, s, s))));
    const gx = q.gx || 0, gy = q.gy || 0, st = R.svg.style, on = R.on;
    st.transition = on ? 'none' : ''; st.transform = gx || gy ? `translate(${n(gx / R.css)}px,${n(gy / R.css)}px)` : on ? 'none' : ''; const op = get(q, 'op'); st.opacity = op < 1 ? n(op) : ''; }

  /* ---------- Laufwerk ---------- */
  const RUN = new Set(); let raf = 0; const kick = () => { if(!raf) raf = requestAnimationFrame(tick); };
  function tick(){ raf = 0; const now = performance.now(); for(const R of [...RUN]){ try { step(R, now); } catch(x){ console.error('enatk', x); stop(R); } } if(window.KFX) KFX.carry(); if(RUN.size) kick(); }
  function step(R, now){
    const c = R.cur; if(!R.svg.isConnected || !c){ stop(R); return; } const t = (now - c.t0) * spd(), tc = Math.min(t + (c.lim > 0 && t >= 0 ? 10 : 0), c.lim);   // 10 ms Vorlauf: das Bild steht erst nach dem Zeichnen, Kontakt und Schaden fallen so zusammen
   
    let q = sample(c.clip, tc); const go = get(q, 'go'); q.gx = go * (R.G ? R.G[0] : 0); q.gy = go * (R.G ? R.G[1] : 0);
    if(c.from && t - c.s < c.bl){ const f = EASE.io(cl((t - c.s) / c.bl)), a = c.from, z = {}; for(const k of new Set([...Object.keys(a), ...Object.keys(q)])) z[k] = /\.o$/.test(k) ? get(q, k) : lerp(k === 'gx' || k === 'gy' ? a[k] || 0 : get(a, k), k === 'gx' || k === 'gy' ? q[k] || 0 : get(q, k), f); q = z; }
    apply(R, q); while(c.ev.length && c.ev[0][0] <= t){ const f = c.ev.shift()[1]; try { f(); } catch(x){ console.error('enatk', x); } }
    if(t >= c.lim && c.lim < c.clip.D && t > c.lim + 2600) relax(R.e); else if(t >= c.clip.D) stop(R); }
  function start(R, clip, s, lim, bl){ if(!R.on){ measure(R); R.on = true; R.zi = R.e.el.style.zIndex; R.e.el.style.zIndex = 30; }
    R.cur = {clip, s, t0:performance.now() - s / spd(), lim, bl, from:R.q ? {...R.q} : {}, ev:(clip.ev || []).filter(x => x[0] >= s).sort((a, b) => a[0] - b[0])}; RUN.add(R); step(R, performance.now()); kick(); }
  function stop(R){ RUN.delete(R); R.cur = null; R.on = false; R.G = null; if(R.svg.isConnected || R.q){ apply(R, {}); R.svg.style.transition = 'none'; requestAnimationFrame(() => { if(!R.on) R.svg.style.transition = ''; }); } R.q = null; if(R.e.el && R.e.el.style.zIndex == 30) R.e.el.style.zIndex = R.zi || ''; }
  /* zurück in Ruhe aus jeder Haltung (Aktion fiel aus, Gegner gestorben) */
  function relax(e, ms = 180){ const R = RS.get(svgOf(e)); if(!R || !R.on) return; R.G = R.G || [0, 0]; const q = {...R.q}; R.G = null; start(R, {tr:{}, D:ms}, 0, ms, ms); R.cur.from = q; }

  /* ---------- Ziele ---------- */
  /* weicht das Ziel gerade aus (Dodge), geht der Schlag trotzdem dorthin, nur trifft er nicht */
  const tgOf = (e, it) => { try { const L = atkTargets(e, it).filter(([h]) => h && !h.dead && h.el); return L.length || !window.KFX ? L : KFX.dodged(e); } catch(x){ return []; } };
  /* Treffer auf mehrere Helden im selben Takt: alle Figuren einmal zusammen ablesen (gilt nur innerhalb derselben Browser-Aufgabe, solange ist nichts Neues zu sehen), statt nach jedem Treffer alles neu rechnen zu lassen */
  const figOf = u => u && u.el && (u.el.querySelector('.sprite > svg') || u.el.querySelector('.sprite')); let BR = null;
  const rectOf = s => { if(!BR){ BR = new Map(); setTimeout(() => { BR = null; }, 0); for(const h of heroList()){ const q = !h.dead && figOf(h); if(q) BR.set(q, q.getBoundingClientRect()); } } if(!BR.has(s)) BR.set(s, s.getBoundingClientRect()); return BR.get(s); };
  function box(u){ const s = figOf(u); if(!s) return null; const r = rectOf(s); if(!r.width) return null; const w = Math.min(r.width, r.height * .85);
    return {x:r.left, y:r.top, w, h:r.height, cx:r.left + r.width / 2, cy:r.top + r.height * .56, bot:r.top + r.height * .94, front:r.left + r.width / 2 + w * .2, back:r.left + r.width / 2 - w * .2}; }

  /* ---------- Hooks ---------- */
  let CUR = null; const DEB = ['poison', 'weak', 'brittle', 'vulnerable', 'hex', 'burn', 'drain', 'bleed'];
  const isCurse = it => it && !it.dmg && !it.summon && DEB.some(k => it[k] > 0);
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z]+/g, '');
  function pickClip(key, it){ const C = CLIP[key]; if(!it) return null; const s = C[slug(it.name)]; if(s) return s; if(isCurse(it)) return C.curse || null; if(!it.dmg) return null;
    const t = (typeof atkOf === 'function' && atkOf(it)) || 'normal', k = t === 'back' && C.back ? 'back' : t === 'aoe' ? 'area' : t === 'pierce' ? 'pierce' : t === 'splash' ? 'splash' : (it.hits || 1) > 1 ? 'multi' : 'single'; return C[k] || C.single || null; }
  const seq = c => Array.isArray(c) ? c : [c];
  const takes = (e, it) => { const k = keyOf(e); if(off() || !k || !it || !(it.dmg || isCurse(it))) return false; if(!pickClip(k, it)) return false; return !!rig(e); };
  /* 26.12. (Nutzer: Treffer wirken verzögert): Heilt oder schützt der Gegner im selben Zug erst Verbündete, wartet enemyAction so lange vor dem Schlag. Das Ausholen beginnt dann später, statt mitten im Schwung stehen zu bleiben */
  const vorher = it => it.dmg && !it.aegis ? (it.healAllies ? 250 : 0) + (it.healLow ? 200 : 0) + (it.protect ? 200 : 0) + (it.blockAllies ? 200 : 0) + (it.rallyStr ? 250 : 0) : 0;
  /* Zeitpunkt des laufenden Treffers; lead() = ms bis dahin (0 = jetzt), null = gerade kein Schlag. Danach richten sich die Klänge (eliteatk.js, snd) */
  let HITAT = 0, HITN = false; const lead = () => { if(HITN) return 0; const d = HITAT - performance.now(); return HITAT && d > -60 ? Math.max(0, d) : null; };
  function ready(e){ try { const it = e && e.intent; if(e.frozen || e.mindStun || e.intentDone || e.burrowed || !takes(e, it)) return; const R = rig(e), c = seq(pickClip(R.key, it))[0], w = T(vorher(it)); R.G = null; HITAT = 0; start(R, c, -200, 0, 40); if(w) R.cur.t0 += w;
      const cx = ctx(R, it, c, 0, it.hits || 1), cu = R.cur; if(c.pre){ if(w) setTimeout(() => { if(R.cur === cu) c.pre(cx); }, w); else c.pre(cx); } } catch(x){ console.error('enatk ready', x); } }
  function ctx(R, it, clip, k, N){ const tg = tgOf(R.e, it.atk || it.dmg ? it : {...it, atk:'aoe'}), z = zz(); const c = {R, e:R.e, it, clip, k, N, last:N > 1 && k === N - 1, z, s:z * (N > 1 && k === N - 1 ? 1.12 : 1), tg, box, B:tg[0] && box(tg[0][0]), Bs:tg.map(([h]) => box(h)).filter(Boolean)};
    c.pt = (nm, x, y, t = HIT) => { const q = sample(clip, t), go = get(q, 'go'); q.gx = go * (R.G ? R.G[0] : 0); q.gy = go * (R.G ? R.G[1] : 0); return pt(R, q, nm, x, y); }; return c; }
  function strike(e, it, k, N){
    const R = rig(e); if(!R) return false; const L = seq(pickClip(R.key, it)), clip = L[k % L.length]; if(!R.on) measure(R); R.lean = 0;
    R.G = [0, 0]; const c = ctx(R, it, clip, k, N);
    if(clip.reach && c.B){ const q = sample(clip, HIT); q.gx = q.gy = 0; const p = pt(R, q, ...clip.reach), foot = R.oy + (R.o[1] - R.vb[1]) * R.k; const F = clip.at === 'far' ? c.Bs[c.Bs.length - 1] : c.B, X = clip.at === 'back' ? F.back : clip.at === 'mid' || clip.at === 'far' ? F.cx : F.front;
      R.G = [X - p[0] + (clip.dx || 0) * c.z, (c.B.bot - foot) * .9]; if(clip.at === 'back') R.G[0] = Math.max(R.G[0], 58 * c.z - (R.r.x + R.r.w / 2)); }
    const cont = R.cur && R.cur.lim === 0 && k === 0; start(R, clip, 0, clip.D, cont ? 24 : k ? 60 : 46); HITAT = it.dmg ? R.cur.t0 + T(HIT) : 0;
    CUR.c = c; if(clip.fx) clip.fx(c); return true; }
  { const _ea = enemyAction; enemyAction = async function(e){
      const it = e && e.intent; if(!it || !takes(e, it)) { if(it) relax(e); return _ea.apply(this, arguments); }
      const pre = CUR, me = CUR = {e, it, k:0, n:it.hits || 1};
      try { if(isCurse(it) && !e.frozen && !e.mindStun){ if(strike(e, it, 0, 1) && ENEMYFX.CFG[keyOf(e)]) ENEMYFX.snd(CUR.c.clip.snd || 'curse'); }
        return await _ea.apply(this, arguments); }
      finally { const R = RS.get(svgOf(e)); if(R && R.cur && R.cur.lim === 0) relax(e); if(CUR === me) CUR = pre; } }; }
  { const _rt = retrigger; retrigger = function(el, cls){
      try { if(cls === 'lunge' && CUR && el === CUR.e.el && CUR.it.dmg && !off()){ const k = CUR.k++; if(strike(CUR.e, CUR.it, k, CUR.n)){ if(k === 0){ const s = CUR.c.clip.snd || (ENEMYFX.CFG[keyOf(CUR.e)] || {}).snd; if(s) ENEMYFX.snd(s); } return; } } } catch(x){ console.error('enatk strike', x); }
      return _rt.apply(this, arguments); }; }
  { const _sl = slashFx; slashFx = function(u){ try { if(CUR && CUR.c && u && u.hero && CUR.it.dmg && !off()){ const c = CUR.c, b = box(u); if(b && c.clip.hit){ const i = c.tg.findIndex(([h]) => h === u); HITN = true; try { c.clip.hit(c, b, Math.max(0, i), u); } finally { HITN = false; } } return; } } catch(x){ console.error('enatk hit', x); return; } return _sl.apply(this, arguments); }; }
  /* sofort beim Bau zerlegen: lightfx rechnet dann gleich mit der zerlegten Figur, später ändert sich am Aufbau nichts mehr */
  { const _bu = buildUnit; buildUnit = function(u, isHero){ const el = _bu.apply(this, arguments); try { if(!isHero && !PREVIEW && keyOf(u)) rig(u); } catch(x){ console.error('enatk rig', x); } return el; }; }
  { const _ke = killEnemy; killEnemy = function(e){ const r = _ke.apply(this, arguments); try { if(e && e.dead) relax(e, 160); } catch(x){} return r; }; }

  /* Lage eines Gegners, der gerade nicht an seinem Platz steht (wie HATK.at); bx, by = Anteil davon, der im gemessenen Rahmen des Bildes schon steckt; go = läuft gleich los */
  const at = e => { const v = e && e.el && e.el.querySelector('.sprite > svg:not(.bph-old)'), R = v && RS.get(v); if(!R || !R.on || !R.css) return null; const q = R.q || {}, gx = q.gx || 0, gy = q.gy || 0, g = Math.hypot(gx, gy), go = !!(R.G && R.cur && R.cur.clip.tr.go && Math.hypot(...R.G) > 14);
    return g > 6 || go ? {x:gx + (q.x || 0) * R.k, y:gy + (q.y || 0) * R.k - (q.hop || 0), bx:gx, by:gy, g, go, css:R.css, K:R.k / R.css, d:get(q, 'fl') < 0 ? 1 : -1, w:R.vb[2]} : null; };
  return {at, lead, RIG, CLIP, HIT, OL, T, zz, n, cl, lerp, rad, EASE, off, spd, keyOf, rig, start, ready, takes, relax, sample, get, pt, measure, box, val, RS, RUN, rng};
})();
