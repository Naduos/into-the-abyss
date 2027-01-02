/* ===== Event-Options-Animationen (Grafiker, 08.12.; gestrafft 22.12.) =====
   Kurze Auswahl-Animation fuer jede Event-Option: 0,36 bis 0,78 s echte Zeit, das Ergebnis (evgain.js) setzt schon ein, waehrend sie ausklingt.
   Nur Optik: laeuft auf jedem Client (die Aktion wird ueberall ausgefuehrt), nie in PREVIEW/FASTFWD, keine Spiel-Zufaelle (eigener Zufall).
   Haken: ev2Resolve (Abstimmung), ev2HeroPick (pro Held), eventAction (Embrace, Ferry, Fortune, Guild, Golem-Gem, Forge, Anomaly, Buddy), startFight (Arena), citRepAnim (Replicator).
   Motor: eine Zeitleiste (ms) mit zwei Canvas-Ebenen (hinter/vor dem Optionsbild) und DOM-Bild, auch fuer evgain.js; EVOFX.manual + EVOFX.step(ms) fuer Videos mit kontrollierter Uhr.
   Rezepte sind in "Rezeptzeit" geschrieben (Physik in px/s); play() spielt sie schneller ab (PACE: Zielzeit je Rezeptlaenge), Klang-Einsaetze laufen mit.
   Zusaetzlich: ruhiger Hover auf allen Event-Optionskarten (Bild hebt sich leicht an und glimmt). */
const EVOFX = (() => {
const DK = '#140c06';
const on = () => { try { return !PREVIEW && !FASTFWD && !gxOff(); } catch(x){ return false; } };
const E = {manual:false, t:0, items:[], cues:[], waits:[], L:null, back:null, front:null, dom:null, raf:0, last:0, shakeEl:null};
let seed = 1; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const rr = (a, b) => a + rnd() * (b - a);
const ease = {out:p => 1 - Math.pow(1 - p, 3), in:p => p * p * p, io:p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, back:p => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }, sm:p => p * p * (3 - 2 * p)};
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (p, a, b) => cl((p - a) / (b - a));
const env = (p, i = .12, o = .3) => Math.min(cl(p / i), cl((1 - p) / o));

/* ---------------------------------------------------------------- Ebene + Uhr */
function layer(){
  if(E.L && E.L.isConnected) return;
  const L = document.createElement('div'); L.className = 'gxl evofx';
  const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1);
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return {c, g}; };
  E.back = mk(); E.dom = document.createElement('div'); E.dom.style.cssText = 'position:absolute;inset:0'; E.front = mk();
  L.append(E.back.c, E.dom, E.front.c); document.body.appendChild(L); E.L = L;
}
function teardown(){ try { if(E.L) E.L.remove(); } catch(x){} E.L = null; E.items = []; E.cues = []; if(E.shakeEl){ E.shakeEl.style.translate = ''; E.shakeEl = null; } cancelAnimationFrame(E.raf); E.raf = 0; }
function frame(dt){
  E.t += dt; const t = E.t, W = innerWidth, H = innerHeight;
  for(const c of E.cues) if(!c.done && t >= c.at){ c.done = true; try { c.fn(); } catch(x){} }
  E.cues = E.cues.filter(c => !c.done);
  if(E.L){ for(const k of ['back', 'front']){ const g = E[k].g; g.clearRect(0, 0, W, H); }
    for(const it of E.items){ if(t < it.s) continue; const p = cl((t - it.s) / it.d);
      try { if(it.dom) it.f(it.dom, p, t - it.s); else { const g = E[it.front ? 'front' : 'back'].g; g.save(); it.f(g, p, t - it.s); g.restore(); } } catch(x){ it.d = 0; } }
    E.items = E.items.filter(it => { const done = t >= it.s + it.d; if(done && it.dom && it.kill !== false) it.dom.remove(); if(done && it.end) try { it.end(); } catch(x){} return !done; }); }
  for(const w of E.waits) if(t >= w.at){ w.done = true; w.r(); }
  E.waits = E.waits.filter(w => !w.done);
  if(!E.items.length && !E.cues.length && !E.waits.length) teardown();
}
const EVTEMPO = .6;   // 26.12.: alle Event-Animationen gut 50 % laenger als vorher (.92), Nutzer: noch zu schnell
const speed = () => EVTEMPO * Math.min(2, Math.max(1, (typeof OPT !== 'undefined' && +OPT.speed) || 1)) / (typeof gxK === 'function' ? gxK() : 1);   // Spieltempo 1/1,5/2, gxK nur zum Debuggen
const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(x){ return false; } };
function loop(now){ if(E.manual){ E.raf = 0; return; } const dt = Math.min(100, now - (E.last || now)) * speed(); E.last = now; frame(dt); if(E.L || E.waits.length) E.raf = requestAnimationFrame(loop); else E.raf = 0; }
function kick(){ if(!E.manual && !E.raf){ E.last = 0; E.raf = requestAnimationFrame(loop); } }
/* Warten auf eine Stelle der Zeitleiste; Notbremse ueber setTimeout, damit ein Fenster im Hintergrund (keine Bilder) nie haengen bleibt */
const until = at => new Promise(r => { E.waits.push({at, r}); kick(); if(!E.manual) setTimeout(r, (at - E.t) / speed() + 350); });

/* ---------------------------------------------------------------- Partikel-Formen (kraeftig, dunkle Kontur, Glanzlinie) */
const lw = s => Math.max(1.2, s * .16);
const SH = {
  shard(g, s, c, q){ g.beginPath(); q.pts.forEach(([a, r], i) => g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * s, Math.sin(a) * r * s)); g.closePath();
    g.fillStyle = c; g.fill(); g.lineWidth = lw(s) * .8; g.strokeStyle = '#123040'; g.stroke();
    const [a0, r0] = q.pts[0], [a1, r1] = q.pts[1]; g.beginPath(); g.moveTo(Math.cos(a0) * r0 * s * .55, Math.sin(a0) * r0 * s * .55); g.lineTo(Math.cos(a1) * r1 * s * .55, Math.sin(a1) * r1 * s * .55); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1, s * .09); g.stroke(); },
  gem(g, s, c){ const P = [[0, -1], [.8, -.45], [.8, .45], [0, 1], [-.8, .45], [-.8, -.45]];
    g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * s, y * s)); g.closePath(); g.fillStyle = c; g.fill();
    g.beginPath(); g.moveTo(0, -s); g.lineTo(.8 * s, -.45 * s); g.lineTo(0, -.1 * s); g.lineTo(-.8 * s, -.45 * s); g.closePath(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill();
    g.beginPath(); g.moveTo(0, -.1 * s); g.lineTo(0, s); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = Math.max(1, s * .1); g.stroke();
    g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * s, y * s)); g.closePath(); g.strokeStyle = DK; g.lineWidth = lw(s); g.stroke();
    g.beginPath(); g.moveTo(-.45 * s, -.5 * s); g.lineTo(-.15 * s, -.7 * s); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = Math.max(1, s * .09); g.lineCap = 'round'; g.stroke(); },
  coin(g, s, c, q, t){ const k = Math.max(.18, Math.abs(Math.cos(q.ph + t * q.sp))); g.scale(k, 1);
    g.beginPath(); g.arc(0, 0, s, 0, 7); g.fillStyle = '#ffc83a'; g.fill(); g.lineWidth = lw(s); g.strokeStyle = '#4a2a04'; g.stroke();
    g.beginPath(); g.arc(0, 0, s * .62, 0, 7); g.strokeStyle = '#c8861a'; g.lineWidth = Math.max(1, s * .14); g.stroke();
    g.beginPath(); g.arc(-s * .1, -s * .1, s * .78, 3.8, 4.4); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = Math.max(1, s * .14); g.stroke(); },
  mote(g, s, c){ g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(0, 0, 0, 0, 0, s * 2.2); r.addColorStop(0, '#fff'); r.addColorStop(.28, c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, s * 2.2, 0, 7); g.fill(); },
  spark(g, s, c){ g.globalCompositeOperation = 'lighter'; g.beginPath(); for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4, r = i % 2 ? s * .28 : s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(0, 0, s * .22, 0, 7); g.fillStyle = '#fff'; g.fill(); },
  drop(g, s, c){ g.beginPath(); g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * .9, -s * .1, s * .8, s, 0, s); g.bezierCurveTo(-s * .8, s, -s * .9, -s * .1, 0, -s * 1.3); g.fillStyle = c; g.fill(); g.strokeStyle = DK; g.lineWidth = lw(s) * .8; g.stroke();
    g.beginPath(); g.arc(-s * .3, s * .15, s * .18, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); },
  leaf(g, s, c){ g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .75, s, 0); g.quadraticCurveTo(0, s * .75, -s, 0); g.fillStyle = c; g.fill(); g.strokeStyle = DK; g.lineWidth = lw(s) * .8; g.stroke();
    g.beginPath(); g.moveTo(-s * .8, 0); g.lineTo(s * .8, 0); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = Math.max(1, s * .1); g.stroke(); },
  petal(g, s, c){ g.beginPath(); g.ellipse(0, 0, s, s * .55, 0, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(60,10,40,.8)'; g.lineWidth = Math.max(1, s * .12); g.stroke(); },
  flake(g, s, c){ g.strokeStyle = c; g.lineWidth = Math.max(1, s * .22); g.lineCap = 'round'; for(let i = 0; i < 3; i++){ const a = i * Math.PI / 3; g.beginPath(); g.moveTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(-Math.cos(a) * s, -Math.sin(a) * s); g.stroke(); } },
  grain(g, s, c){ g.beginPath(); g.arc(0, 0, s * .6, 0, 7); g.fillStyle = c; g.fill(); },
  puff(g, s, c, q, t, p){ const R = s * (1 + p * 1.6), r = g.createRadialGradient(0, 0, 0, 0, 0, R); r.addColorStop(0, c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); },
  rock(g, s, c, q){ g.beginPath(); q.pts.forEach(([a, r], i) => g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * s, Math.sin(a) * r * s)); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = DK; g.lineWidth = lw(s); g.stroke(); },
  note(g, s, c){ g.fillStyle = c; g.strokeStyle = DK; g.lineWidth = lw(s) * .7; g.beginPath(); g.ellipse(-s * .3, s * .55, s * .45, s * .32, -.4, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(s * .1, s * .45); g.lineTo(s * .1, -s); g.quadraticCurveTo(s * .7, -s * .7, s * .6, -s * .2); g.lineWidth = Math.max(1.5, s * .2); g.strokeStyle = DK; g.stroke(); g.lineWidth = Math.max(1, s * .1); g.strokeStyle = c; g.stroke(); },
  /* Fledermaus von der Seite, Kopf nach rechts (c.burst spiegelt sie in Flugrichtung); beide Fluegel schlagen */
  bat(g, s, c, q, t){ const f = Math.sin(t * .03 + q.ph), L = [];
    const wing = (x, h) => { const p = new Path2D(); p.moveTo(x + s * .3, 0); p.quadraticCurveTo(x + s * .5, -h * .6, x + s * .15, -h); p.quadraticCurveTo(x - s * .05, -h * .68, x - s * .45, -h * .72); p.quadraticCurveTo(x - s * .4, -h * .42, x - s * .8, -h * .22); p.quadraticCurveTo(x - s * .45, -h * .12, x - s * .45, s * .1); p.closePath(); L.push(p); };
    wing(s * .22, s * (.8 + .8 * f)); wing(-s * .1, s * (-.4 + 1.05 * f));
    const b = new Path2D(); b.moveTo(-s * .95, 0); b.quadraticCurveTo(-s * .3, -s * .22, s * .3, -s * .26); b.lineTo(s * .3, -s * .85); b.lineTo(s * .6, -s * .46); b.lineTo(s * .76, -s * .78); b.lineTo(s * .84, -s * .34); b.lineTo(s * 1.12, -s * .14); b.quadraticCurveTo(s * .9, s * .08, s * .6, s * .06); b.quadraticCurveTo(0, s * .32, -s * .95, s * .14); b.closePath(); L.push(b);
    g.strokeStyle = '#05020a'; g.lineWidth = Math.max(1.6, s * .2); g.lineJoin = 'round'; L.forEach(p => g.stroke(p)); g.fillStyle = c; g.fill(L[0]); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(L[0]); g.fillStyle = c; g.fill(L[2]); g.lineWidth = Math.max(.8, s * .08); g.stroke(L[1]); g.fill(L[1]); g.fillStyle = 'rgba(0,0,0,.18)'; g.fill(L[1]);
    g.fillStyle = '#ffd86a'; g.beginPath(); g.arc(s * .74, -s * .2, s * .07, 0, 6.3); g.fill(); },
  card(g, s, c){ const w = s * 1.4, h = s * 2; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, s * .2); g.fillStyle = '#2a2034'; g.fill(); g.lineWidth = lw(s); g.strokeStyle = DK; g.stroke();
    g.beginPath(); g.roundRect(-w / 2 + s * .18, -h / 2 + s * .18, w - s * .36, h * .45, s * .1); g.fillStyle = c; g.fill(); },
  streak(g, s, c){ const L = s * 5, gr = g.createLinearGradient(-L, 0, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, c); g.strokeStyle = gr; g.lineWidth = Math.max(1, s * .3); g.lineCap = 'round'; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, 0); g.stroke(); },
  heart(g, s, c){ g.beginPath(); g.moveTo(0, s * .9); g.bezierCurveTo(-s * 1.3, 0, -s * .7, -s * 1.1, 0, -s * .35); g.bezierCurveTo(s * .7, -s * 1.1, s * 1.3, 0, 0, s * .9); g.fillStyle = c; g.fill(); g.strokeStyle = DK; g.lineWidth = lw(s) * .8; g.stroke();
    g.beginPath(); g.arc(-s * .4, -s * .35, s * .13, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); },
  feather(g, s, c){ g.beginPath(); g.moveTo(0, -s * 1.3); g.quadraticCurveTo(s * .6, 0, 0, s * 1.3); g.quadraticCurveTo(-s * .6, 0, 0, -s * 1.3); g.fillStyle = c; g.fill(); g.strokeStyle = DK; g.lineWidth = lw(s) * .7; g.stroke(); g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.5); g.stroke(); },
  ring(g, s, c){ g.beginPath(); g.arc(0, 0, s, 0, 7); g.strokeStyle = c; g.lineWidth = Math.max(1.2, s * .25); g.stroke(); g.beginPath(); g.arc(-s * .35, -s * .35, s * .15, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); },
  rope(g, s, c){ g.strokeStyle = DK; g.lineWidth = s * .7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.strokeStyle = c; g.lineWidth = s * .45; g.stroke(); },
  rune(g, s, c){ g.globalCompositeOperation = 'lighter'; g.strokeStyle = c; g.lineWidth = Math.max(1.2, s * .18); g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -s * .6); g.lineTo(0, s * .6); g.moveTo(-s * .5, -s * .2); g.lineTo(s * .5, s * .3); g.stroke(); },
};
const POLY = n => { const a0 = rnd() * 6.28; return Array.from({length:n}, (_, i) => [a0 + i * 6.28 / n + rr(-.35, .35), rr(.55, 1)]); };

/* ---------------------------------------------------------------- Bausteine */
function mkCtx(type, key, info = {}){
  const W = innerWidth, H = innerHeight, rs = typeof roomScreen !== 'undefined' ? roomScreen : document.body;
  const sel = info.el || (info.v != null && rs.querySelector(`[data-v="${info.v}"]`)) || null;
  const rect = el => { if(!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); return r.width ? {x:r.left + r.width / 2, y:r.top + r.height / 2, w:r.width, h:r.height} : null; };
  const icEl = sel && sel.querySelector('.ev2-ic svg, .door-ic svg');
  const o = rect(icEl) || rect(sel) || {x:W / 2, y:H * .62, w:64, h:64};
  const chips = [...rs.querySelectorAll('.ev2-hero')].map(rect).filter(Boolean);
  const chip = info.h ? rect(rs.querySelector(`.ev2-hero[data-h="${info.h}"]`)) : null;
  const ac = ((typeof EV2 !== 'undefined' && EV2[type]) || (typeof EVENTS !== 'undefined' && EVENTS[type]) || {}).ac || '#ffd35a';
  const icSrc = icEl ? icEl.outerHTML : (info.icon && typeof EVI !== 'undefined' && EVI[info.icon]) || '';
  const c = {type, key, info, W, H, o, chips, chip, ac, icSrc, mid:{x:W / 2, y:H * .45}, sel};
  c.at = (ms, fn) => { E.cues.push({at:E.t + ms, fn}); };
  c.draw = (s, d, f, front) => { E.items.push({s:E.t + s, d, f, front:front === true, dim:!!(front && front.dim)}); };
  c.domEl = (el, s, d, f, end) => { E.dom.appendChild(el); el.style.opacity = '0'; E.items.push({s:E.t + s, d, f, dom:el, end}); return el; };
  c.z = Math.min(1.5, Math.max(.7, Math.min(W / 1280, H / 720)));
  c.spot = (x, y, s) => { E.spot = {x, y, s, t:performance.now()}; };   // hier springt der Gewinn heraus (evgain.js)
  c.snd = (ms, k) => c.at(ms, () => snd(k));
  /* Abdunkeln (ganzer Bildschirm, hinter allem) */
  c.dim = (a = .35, s = 0, d = 1200, col = '8,6,14') => c.draw(s, d, (g, p) => { g.fillStyle = `rgba(${col},${(a * env(p, .18, .3)).toFixed(3)})`; g.fillRect(0, 0, W, H); }, {dim:true});
  c.glow = (x, y, r, col, s = 0, d = 800, a = .8, front) => c.draw(s, d, (g, p) => { const k = env(p, .25, .55), R = r * (.7 + .3 * ease.out(p)); const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a * k; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); }, front);
  c.ring = (x, y, r0, r1, col, w = 6, s = 0, d = 700, front, sy = 1) => c.draw(s, d, (g, p) => { const q = ease.out(p); g.globalAlpha = (1 - p) * .9; g.strokeStyle = col; g.lineWidth = w * (1 - p * .6); g.beginPath(); g.ellipse(x, y, r0 + (r1 - r0) * q, (r0 + (r1 - r0) * q) * sy, 0, 0, 7); g.stroke(); }, front);
  c.rays = (x, y, n, col, len, s = 0, d = 900, front, rot = 0) => c.draw(s, d, (g, p) => { const k = env(p, .25, .5); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(rot + p * .25);
    for(let i = 0; i < n; i++){ const a = i * 6.283 / n, gr = g.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .55 * k; g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .07) * len, Math.sin(a - .07) * len); g.lineTo(Math.cos(a + .07) * len, Math.sin(a + .07) * len); g.closePath(); g.fill(); } }, front);
  c.wash = (col, a, s = 0, d = 900) => c.draw(s, d, (g, p) => { g.globalAlpha = a * env(p, .2, .45); g.fillStyle = col; g.fillRect(0, 0, W, H); });
  /* Partikel: Ausbruch an einem Punkt */
  c.burst = (x, y, o = {}) => {
    const n = o.n || 12, cols = o.cols || [ac], sh = o.shape || 'spark', life = o.life || 800, s = o.s || 0, P = [];
    for(let i = 0; i < n; i++){ const a = (o.dir != null ? o.dir : 0) + (o.spread != null ? (rnd() - .5) * o.spread : rnd() * 6.283), v = (o.spd || 200) * rr(.45, 1);
      P.push({x:x + (o.jx ? rr(-o.jx, o.jx) : 0), y:y + (o.jy ? rr(-o.jy, o.jy) : 0), vx:Math.cos(a) * v, vy:Math.sin(a) * v, r:rnd() * 6.28, vr:(o.spin != null ? o.spin : 4) * rr(-1, 1), sz:(o.size || 6) * rr(.6, 1.2),
        c:cols[i % cols.length], dl:(o.stagger || 0) * rnd(), lf:life * rr(.7, 1), q:{pts:POLY(sh === 'rock' ? 6 : rnd() < .5 ? 3 : 4), ph:rnd() * 6, sp:rr(.01, .02)}}); }
    const D = life + (o.stagger || 0);
    c.draw(s, D, (g, p, t) => { for(const q of P){ const tt = t - q.dl; if(tt < 0 || tt > q.lf) continue; const u = tt / 1000, k = o.drag || 1.6, f = (1 - Math.exp(-k * u)) / k, pp = tt / q.lf;
      const X = q.x + q.vx * f + (o.wind || 0) * u * u * .5, Y = q.y + q.vy * f + (o.grav || 0) * u * u * .5; g.save(); g.translate(X, Y);
      if(sh === 'bat'){ if(q.vx < 0) g.scale(-1, 1); g.rotate(Math.max(-.7, Math.min(.7, Math.atan2(q.vy, Math.abs(q.vx)) * .6))); }
      else g.rotate(sh === 'streak' ? Math.atan2(q.vy * Math.exp(-k * u) + (o.grav || 0) * u, q.vx * Math.exp(-k * u) + (o.wind || 0) * u) : q.r + q.vr * u);
      g.globalAlpha = Math.min(cl(pp / .08), cl((1 - pp) / (o.fade || .35))) * (o.a || 1); const sc = o.grow ? 1 + o.grow * pp : o.shrink ? 1 - o.shrink * pp : 1;
      SH[sh](g, q.sz * sc, q.c, q.q, tt, pp); g.restore(); } }, o.front);
    return D + s; };
  /* Strom quer ueber den Bildschirm (Wind, Sturm) */
  c.stream = (o = {}) => {
    const n = o.n || 40, sh = o.shape || 'streak', cols = o.cols || [ac], s = o.s || 0, d = o.d || 1000, a = o.ang || 0, sp = o.spd || 1400, P = [];
    const y0 = o.y0 != null ? o.y0 : 0, y1 = o.y1 != null ? o.y1 : H;
    for(let i = 0; i < n; i++) P.push({y:rr(y0, y1), dl:rnd() * d * .7, sz:(o.size || 6) * rr(.6, 1.25), v:sp * rr(.75, 1.2), c:cols[i % cols.length], r:rnd() * 6, vr:rr(-8, 8), wob:rr(0, 6), q:{pts:POLY(rnd() < .5 ? 3 : 4), ph:rnd() * 6, sp:.015}});
    c.draw(s, d, (g, p, t) => { for(const q of P){ const tt = t - q.dl; if(tt < 0) continue; const u = tt / 1000, X = -60 + q.v * u, Y = q.y + Math.tan(a) * q.v * u + Math.sin(u * 7 + q.wob) * (o.wave || 0);
      if(X > W + 80) continue; g.save(); g.translate(o.rtl ? W - X : X, Y); g.rotate(sh === 'streak' ? (o.rtl ? Math.PI : 0) + a : q.r + q.vr * u); g.globalAlpha = (o.a || 1) * env(p, .1, .3); SH[sh](g, q.sz, q.c, q.q, tt, .3); g.restore(); } }, o.front);
    return s + d; };
  /* Aufsteigende/fallende Teilchen ueber eine Breite */
  c.rise = (o = {}) => c.burst(o.x != null ? o.x : W / 2, o.y != null ? o.y : H, Object.assign({dir:o.down ? Math.PI / 2 : -Math.PI / 2, spread:.5, jx:o.w || W * .4, spd:o.spd || 260, drag:.6, stagger:o.stagger || 600, grav:o.down ? 120 : -20}, o));
  /* Das Optionsbild: fliegt von der Karte in die Mitte, Bewegung m(p) -> {x,y,r,s,ry,o}, verblasst */
  c.icon = (o = {}) => {
    if(!c.icSrc) return 0;
    const el = document.createElement('div'); el.className = 'evofx-ic'; el.innerHTML = c.icSrc; const sv = el.firstElementChild; if(sv){ sv.setAttribute('width', 64); sv.setAttribute('height', 64); sv.style.cssText = 'width:100%;height:100%;overflow:visible'; }
    const sz = 64, sc = (o.sc || 2.4) * c.z, to = o.to || c.mid, fi = o.fly || 260, d = o.d || 1300, s = o.s || 0, fo = o.fo || 230, m = o.m || (() => ({}));
    el.style.cssText = `position:absolute;left:0;top:0;width:${sz}px;height:${sz}px;transform-origin:${o.origin || '50% 50%'};filter:drop-shadow(0 6px 10px rgba(0,0,0,.55)) drop-shadow(0 0 14px ${o.glow || ac})`;
    c.domEl(el, s, d, (e, p, t) => { const a = cl(t / fi), b = cl((t - (d - fo)) / fo), q = ease.out(a), mm = m(p, t) || {};
      const x = c.o.x + (to.x - c.o.x) * q + (mm.x || 0), y = c.o.y + (to.y - c.o.y) * q + (mm.y || 0) - b * 10, S = (c.o.w / sz) + (sc - c.o.w / sz) * ease.back(a);
      e.style.transform = `translate(${x - sz / 2}px,${y - sz / 2}px) perspective(400px) rotateY(${mm.ry || 0}deg) rotate(${mm.r || 0}deg) scale(${S * (mm.s || 1) * (1 + b * .08)})`;
      e.style.opacity = String(cl(a * 3) * (1 - b) * (mm.o != null ? mm.o : 1)); });
    return s + d; };
  /* Bildschirm wackelt (CSS translate am Event-Bildschirm, wird danach geleert) */
  c.shake = (amp = 5, s = 0, d = 400) => c.draw(s, d, (g, p) => { const el = rs; E.shakeEl = el; const k = (1 - p) * amp; el.style.translate = p >= 1 ? '' : `${(Math.sin(p * 63) * k).toFixed(1)}px ${(Math.cos(p * 51) * k * .6).toFixed(1)}px`; if(p >= .999) el.style.translate = ''; });
  /* gewaehlte Karte leuchtet kurz auf */
  c.pulse = () => { if(!sel || !sel.isConnected || !sel.animate) return; try { sel.animate([{boxShadow:`0 0 0 0 ${ac}`, filter:'brightness(1)'}, {boxShadow:`0 0 34px 6px ${ac}`, filter:'brightness(1.25)', offset:.25}, {boxShadow:'0 0 0 0 transparent', filter:'brightness(1)'}], {duration:700}); } catch(x){} };
  return c;
}

/* ---------------------------------------------------------------- Klaenge (WebAudio ueber den Sfx-Bus, Pegel wie ev_art_0812) */
function snd(kind){
  if(String(kind).startsWith('sfx:')){ try { AUDIO.sfx(kind.slice(4)); } catch(x){} return; }
  if(kind === 'bell'){ try { EV0812_ART.sfx('bellToll'); } catch(x){} return; }
  let A = null; try { A = citAud(); } catch(x){} if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const Q = .57 / EVTEMPO;   // Klaenge folgen dem Event-Tempo
  const noise = (dur, type, f, q, pk, a, dec, at = 0, f2) => { dur *= Q; a = Math.max(.001, a * Q); dec *= Q; at *= Q; const nn = citNoise(c, t + at, dur), x = c.createBiquadFilter(); x.type = type; x.frequency.setValueAtTime(f, t + at); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t + at + dur); x.Q.value = q || 1; const g = citEnv(c, t + at, a, pk, dec); nn.connect(x); x.connect(g); g.connect(out); };
  const tone = (f, dur, type, pk, at = 0, f2, a = .004) => { dur *= .75; at *= Q; a = Math.max(.003, a * Q); const os = c.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t + at); if(f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = citEnv(c, t + at, a, pk, dur); os.connect(g); g.connect(out); if(A.g.sfxRev) g.connect(A.g.sfxRev); os.start(t + at); os.stop(t + at + dur + .1); };
  switch(kind){
    case 'whoosh': noise(.55, 'bandpass', 380, 1.2, .14, .18, .35, 0, 900); break;
    case 'leave': noise(.6, 'bandpass', 300, 1, .09, .2, .4, 0, 620); break;
    case 'storm': noise(1.3, 'bandpass', 520, 1.1, .16, .35, .9, 0, 1300); noise(1.1, 'lowpass', 380, .7, .12, .3, .8, .1);
      for(let i = 0; i < 6; i++) noise(.05, 'bandpass', 1500 + i * 90, 5, .045, .001, .05, .3 + i * .13); break;
    case 'crack': noise(.06, 'bandpass', 1500, 4, .13, .001, .05); noise(.05, 'bandpass', 1200, 4, .1, .001, .05, .14); tone(150, .15, 'triangle', .05, 0, 120); break;
    case 'shatter': noise(.3, 'bandpass', 1700, 1.8, .2, .001, .28); noise(.2, 'bandpass', 1050, 2.5, .14, .001, .18, .03); noise(.35, 'lowpass', 520, .8, .16, .002, .3);
      for(let i = 0; i < 5; i++) noise(.04, 'bandpass', 1300 + i * 120, 5, .05, .001, .04, .12 + i * .07); tone(230, .25, 'triangle', .05, 0, 170); break;
    case 'gem': tone(587, .5, 'triangle', .055); tone(880, .4, 'sine', .03, .04); break;
    case 'gem2': tone(659, .45, 'triangle', .05); tone(988, .35, 'sine', .022, .04); break;
    case 'chime': [523, 659, 784].forEach((f, i) => tone(f, .7, 'triangle', .04, i * .08)); break;
    case 'rumble': tone(48, .9, 'sine', .22, 0, 36); noise(.8, 'lowpass', 300, .8, .16, .08, .7); break;
    case 'thud': tone(70, .4, 'sine', .3, 0, 40); noise(.25, 'lowpass', 500, .8, .18, .002, .22); break;
    case 'water': tone(320, .14, 'sine', .1, 0, 620, .01); tone(280, .14, 'sine', .08, .16, 560, .01); noise(.4, 'bandpass', 900, 1, .05, .05, .3, .05); break;
    case 'creak': { const os = c.createOscillator(), f = c.createBiquadFilter(), g = citEnv(c, t, .05, .06, .6); os.type = 'sawtooth'; os.frequency.setValueAtTime(85, t); os.frequency.linearRampToValueAtTime(130, t + .5); f.type = 'lowpass'; f.frequency.value = 520; os.connect(f); f.connect(g); g.connect(out); os.start(t); os.stop(t + .8); } break;
    case 'smoke': noise(.9, 'bandpass', 500, .9, .1, .3, .6, 0, 1100); tone(196, .9, 'sine', .05, 0, 294, .3); break;
    case 'unsmoke': noise(.8, 'bandpass', 1000, .9, .1, .25, .5, 0, 420); tone(294, .8, 'sine', .05, 0, 196, .25); break;
    case 'slam': tone(66, .45, 'sine', .32, 0, 38); noise(.3, 'lowpass', 600, .8, .22, .002, .26); break;
    case 'snap': noise(.07, 'bandpass', 1700, 3, .14, .001, .06); tone(170, .12, 'triangle', .07, 0, 110); break;
    case 'clang': tone(330, .35, 'triangle', .06); tone(494, .3, 'triangle', .035, .005); noise(.08, 'bandpass', 1800, 3, .08, .001, .07); break;
    case 'notes': [523, 659, 587, 784].forEach((f, i) => tone(f, .45, 'triangle', .035, i * .14)); break;
    case 'heart': tone(62, .22, 'sine', .3, 0, 44); tone(62, .22, 'sine', .22, .26, 44); break;
    case 'steam': noise(.7, 'bandpass', 1500, .8, .07, .05, .55); noise(.5, 'lowpass', 400, .8, .06, .05, .4, .1); break;
    case 'roar': noise(1.1, 'lowpass', 700, .7, .16, .35, .7); noise(.9, 'bandpass', 480, 1.2, .08, .3, .6, .1); break;
    case 'rift': tone(110, 1, 'sine', .08, 0, 82, .3); tone(166, 1, 'sine', .05, 0, 124, .3); noise(.9, 'bandpass', 420, 1.4, .07, .3, .6); break;
    case 'sand': noise(.9, 'lowpass', 1000, .7, .12, .25, .6); break;
    case 'dark': tone(82, .9, 'sine', .14, 0, 58, .15); noise(.7, 'bandpass', 300, 1.2, .08, .2, .5); break;
    case 'weld': for(let i = 0; i < 3; i++) noise(.05, 'bandpass', 1700 + i * 150, 4, .06, .001, .05, i * .09); break;
    case 'swish': noise(.25, 'bandpass', 700, 1.5, .1, .03, .2, 0, 1500); break;
    case 'hush': noise(.9, 'lowpass', 700, .7, .1, .1, .75, 0, 220); tone(98, .8, 'sine', .06, 0, 70, .05); break;
    /* Bausteine evgain.js: Plopp, Flug, Antippen, Treffer, Zerfall */
    case 'pop': tone(300, .1, 'triangle', .07, 0, 430); noise(.08, 'bandpass', 900, 1.2, .05, .002, .07); break;
    case 'fly': noise(.42, 'bandpass', 420, 1.1, .055, .12, .26, 0, 880); break;
    case 'tap': tone(262, .12, 'triangle', .06, 0, 220); noise(.05, 'lowpass', 700, .8, .07, .001, .05); break;
    case 'hurt': tone(96, .24, 'sine', .22, 0, 58); noise(.2, 'lowpass', 620, .8, .12, .002, .18); break;
    case 'ash': noise(.5, 'bandpass', 640, .9, .1, .05, .4, 0, 260); break;
    case 'tick': [0, .22, .44].forEach(a => noise(.03, 'bandpass', 1200, 6, .08, .001, .03, a)); break;
    case 'heal': tone(392, .6, 'sine', .05, 0, 523, .08); tone(523, .6, 'sine', .035, .1, 659, .08); break;
  }
}

/* ---------------------------------------------------------------- Rezepte */
const R = {};
/* Grundmuster: leichtes Abdunkeln, Bild in die Mitte, Leuchten dahinter */
const base = (c, o = {}) => { const d = o.d || 1300; c.pulse(); c.dim(o.dimA != null ? o.dimA : .5, 0, d, o.dimCol); if(o.glow !== false) c.glow(c.mid.x, c.mid.y, o.gr || 170, o.gc || c.ac, 120, d - 150, o.ga || .55);
  c.icon(Object.assign({d, sc:o.sc || 2.4}, o.ic || {})); return d; };
const M = c => c.mid;
const LEAVE = c => { c.dim(.35, 0, 850); c.stream({n:16, shape:'mote', cols:[c.ac, '#fff'], d:850, spd:900, size:3, a:.8, y0:c.H * .3, y1:c.H * .8}); c.snd(0, 'leave'); return 850; };

/* --- Glass Storm --- */
R['glassstorm.walk'] = c => {
  const d = 1700, m = M(c); c.pulse(); c.dim(.55, 0, d, '10,30,44');
  c.icon({d:1150, sc:2.6, fo:240, m:(p, t) => ({r:-7 * seg(t, 200, 500) + Math.sin(t * .05) * 2 * seg(t, 250, 1000), x:Math.sin(t * .09) * 3 * seg(t, 250, 900)})});
  const cy = ['#bff4ff', '#7ad8f0', '#e8fcff', '#9ae8ff'];
  c.stream({s:120, d:1150, n:120, shape:'shard', cols:cy, size:9, spd:1500, ang:.08, wave:10});
  c.stream({s:200, d:1000, n:50, shape:'shard', cols:cy, size:7, spd:1700, ang:.05, wave:6, y0:c.H * .35, y1:c.H * .6, front:true});
  c.stream({s:80, d:1150, n:46, shape:'streak', cols:['rgba(220,250,255,.9)', 'rgba(140,220,240,.8)'], size:5, spd:2000, ang:.08, a:.7});
  for(const r of (c.chip ? [c.chip] : c.chips)) c.burst(r.x, r.y, {s:520, n:10, shape:'shard', cols:cy, spd:190, size:5, life:560, dir:0, spread:1.6, grav:160});
  /* die Karte bekommt Foil-Schimmer */
  const cw = 78, ch = 108, x = m.x, y = m.y, t0 = 1000, dd = 700;
  c.draw(t0, dd, (g, p) => { const a = env(p, .2, .3), q = ease.back(cl(p / .25)); g.translate(x, y); g.scale(.6 + .4 * q, .6 + .4 * q); g.globalAlpha = a;
    g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 8); g.fillStyle = '#26324a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = DK; g.stroke();
    g.beginPath(); g.roundRect(-cw / 2 + 7, -ch / 2 + 7, cw - 14, ch * .46, 5); g.fillStyle = '#4a6a9a'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
    g.save(); g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 8); g.clip(); const sx = -cw * 1.4 + p * cw * 2.8;
    const gr = g.createLinearGradient(sx - 50, -40, sx + 50, 40); ['rgba(255,120,200,0)', 'rgba(255,140,210,.85)', 'rgba(255,240,150,.9)', 'rgba(140,255,200,.9)', 'rgba(130,200,255,.9)', 'rgba(200,150,255,.85)', 'rgba(200,150,255,0)'].forEach((s, i, A) => gr.addColorStop(i / (A.length - 1), s));
    g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(-cw, -ch, cw * 2, ch * 2); g.restore(); }, true);
  c.burst(x, y, {s:t0 + 230, n:16, shape:'spark', cols:['#ff9ad8', '#fff3a0', '#9affd8', '#9ad8ff'], spd:230, size:6, life:600, front:true});
  c.glow(x, y, 150, 'rgba(255,170,230,.9)', t0 + 150, 560, .6);
  c.snd(0, 'storm'); c.snd(t0 + 200, 'sfx:shine');
  return d; };
R['glassstorm.statue'] = c => {
  const d = 1350, m = M(c); c.pulse(); c.dim(.5, 0, d, '10,30,44');   // die beiden echten Edelsteine springen danach aus den Scherben (evgain.js)
  const T = 640; c.icon({d:T + 20, sc:2.5, fo:30, fly:240, m:(p, t) => { const k = seg(t, 260, T); return {x:Math.sin(t * .9) * 3.5 * k, r:Math.sin(t * .7) * 2 * k}; }});
  /* Risse wachsen ueber die Statue */
  const cracks = [[[0, -60], [-8, -30], [6, -6], [-6, 22], [4, 52]], [[-6, -20], [-30, -10], [-40, 8]], [[6, -6], [28, 6], [34, 30]], [[-6, 22], [-24, 40]]];
  c.draw(260, T - 260, (g, p) => { g.translate(m.x, m.y); g.lineCap = 'round'; g.lineJoin = 'round';
    cracks.forEach((L, i) => { const k = cl(p * 1.6 - i * .2); if(k <= 0) return; const n = 1 + (L.length - 1) * k; g.beginPath(); for(let j = 0; j < Math.ceil(n); j++){ const f = Math.min(1, n - j), P = L[j], Q = L[j - 1] || P; const X = Q[0] + (P[0] - Q[0]) * f, Y = Q[1] + (P[1] - Q[1]) * f; j ? g.lineTo(X, Y) : g.moveTo(P[0], P[1]); }
      g.strokeStyle = '#0c2a3a'; g.lineWidth = 4.5; g.stroke(); g.strokeStyle = 'rgba(220,250,255,.6)'; g.lineWidth = 1.3; g.stroke(); }); }, true);
  c.snd(280, 'crack'); c.snd(520, 'crack');
  /* Zerspringen */
  c.glow(m.x, m.y, 220, 'rgba(200,245,255,.95)', T - 30, 520, .85, true);
  c.ring(m.x, m.y, 30, 220, 'rgba(210,248,255,.9)', 7, T, 520, true);
  c.burst(m.x, m.y, {s:T, n:44, shape:'shard', cols:['#bff4ff', '#7ad8f0', '#e8fcff', '#5ab8e0'], spd:560, size:9, life:900, grav:520, spin:9, jx:30, jy:50, front:true});
  c.burst(m.x, m.y, {s:T, n:18, shape:'spark', cols:['#e8fcff', '#9ae8ff'], spd:420, size:5, life:500, front:true});
  c.shake(5, T, 320); c.snd(T, 'shatter');
  return d; };
R['glassstorm.shelter'] = c => { const d = base(c, {d:1300, gc:'rgba(255,200,120,.9)', ic:{m:(p, t) => ({y:Math.sin(t * .006) * 3})}});
  c.stream({s:60, d:1100, n:40, shape:'grain', cols:['#e8c070', '#c89a50', '#bff4ff'], size:4, spd:1500, y0:0, y1:c.H * .32, ang:.05, a:.8});
  c.stream({s:60, d:1100, n:18, shape:'streak', cols:['rgba(255,230,180,.8)'], size:4, spd:1900, y0:0, y1:c.H * .3, a:.6});
  c.rise({s:500, n:14, shape:'mote', cols:['#9aff9a', '#d8ffb0'], x:c.mid.x, y:c.mid.y + 80, w:90, spd:150, size:4, life:700, stagger:300});
  c.snd(0, 'sand'); c.snd(500, 'heal'); return d; };

/* --- Sleepless Bell --- */
R['sleeplessbell.ring'] = c => {
  const d = 1800, W = c.W, H = c.H, bx = W / 2, by = H * .36; c.pulse(); c.dim(.6, 0, d, '6,4,14');
    const pull = t => 18 * (Math.exp(-Math.pow((t - 260) / 70, 2)) + .8 * Math.exp(-Math.pow((t - 820) / 70, 2)));
  /* Glockenzug: das Bild (Hand am Seil) ruckt zweimal nach unten */
  const swing = t => { const a = t > 300 ? 18 * Math.exp(-(t - 300) / 520) * Math.sin((t - 300) / 115) : 0; const b = t > 860 ? 10 * Math.exp(-(t - 860) / 420) * Math.sin((t - 860) / 115) : 0; return a + b; };
  c.icon({d:1650, sc:2.6, to:{x:bx, y:by}, origin:'50% 12%', glow:'#ffd86a', m:(p, t) => ({r:swing(t), y:pull(t) * .6})});
  /* Schallwellen (tief, golden) */
  for(const [st, n] of [[320, 3], [880, 2]]) for(let i = 0; i < n; i++){ c.ring(bx, by + 20, 50, W * .27, 'rgba(255,216,106,.4)', 9, st + i * 170, 700); c.ring(bx, by + 20, 50, W * .27, 'rgba(255,240,190,.5)', 3, st + i * 170, 700); }
  c.glow(bx, by, 260, 'rgba(255,200,90,.8)', 300, 700, .5); c.glow(bx, by, 200, 'rgba(255,200,90,.7)', 860, 600, .35);
  c.shake(4, 340, 520); c.shake(3, 890, 420);
  /* Graeber beben am unteren Rand */
  const G = [[.12, 1], [.27, .85], [.42, 1.1], [.6, .9], [.76, 1.05], [.9, .8]];
  c.draw(120, 1600, (g, p, t) => { const k = env(p, .12, .22); g.globalAlpha = k;
    G.forEach(([fx, s], i) => { const x = W * fx, y = H - 6, j = (Math.exp(-Math.pow((t + 120 - 420 - i * 30) / 140, 2)) + .7 * Math.exp(-Math.pow((t + 120 - 960 - i * 30) / 140, 2))), dx = Math.sin(t * .09 + i * 2) * 3.5 * j, dr = Math.sin(t * .07 + i) * .06 * j;
      g.save(); g.translate(x + dx, y - j * 3); g.rotate(dr + (i % 2 ? .05 : -.04)); g.scale(s, s);
      g.beginPath(); g.moveTo(-24, 0); g.lineTo(-24, -52); g.quadraticCurveTo(-24, -74, 0, -74); g.quadraticCurveTo(24, -74, 24, -52); g.lineTo(24, 0); g.closePath();
      const gr = g.createLinearGradient(-24, -74, 24, 0); gr.addColorStop(0, '#8a8a9e'); gr.addColorStop(1, '#4a4a5e'); g.fillStyle = gr; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#0c0a14'; g.stroke();
      g.beginPath(); g.moveTo(0, -60); g.lineTo(0, -30); g.moveTo(-10, -50); g.lineTo(10, -50); g.strokeStyle = '#2a2a3a'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(-16, -56); g.quadraticCurveTo(-16, -66, -6, -68); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1.5; g.stroke(); g.restore(); });
    g.fillStyle = '#1a120c'; g.beginPath(); g.moveTo(0, H); for(let x = 0; x <= W; x += 40) g.lineTo(x, H - 8 - Math.sin(x * .02) * 4); g.lineTo(W, H); g.fill(); });
  for(const st of [400, 950]) G.forEach(([fx], i) => c.burst(W * fx, H - 8, {s:st + i * 30, n:5, shape:'puff', cols:['rgba(150,130,110,.55)'], spd:60, size:12, life:600, dir:-Math.PI / 2, spread:2.2, grav:-20}));
  G.forEach(([fx], i) => c.burst(W * fx, H - 12, {s:430 + i * 30, n:4, shape:'rock', cols:['#5a4632', '#3a2a1e'], spd:150, size:3, life:520, dir:-Math.PI / 2, spread:1.2, grav:700}));
  c.snd(300, 'bell'); c.snd(380, 'rumble');
  return d; };
R['sleeplessbell.silence'] = c => { const d = base(c, {d:1300, gc:'rgba(160,140,255,.8)', ic:{m:(p, t) => ({r:Math.sin(t * .04) * 10 * Math.exp(-t / 300)})}});
  for(let i = 0; i < 3; i++) c.draw(300 + i * 160, 600, (g, p) => { const r = 260 * (1 - ease.out(p)) + 40; g.globalAlpha = Math.sin(p * Math.PI) * .6; g.strokeStyle = '#b8a8ff'; g.lineWidth = 5; g.beginPath(); g.arc(c.mid.x, c.mid.y, r, 0, 7); g.stroke(); });
  c.snd(0, 'hush'); return d; };
/* Gebet: Kerzenlicht von oben, Seelenlichter steigen von den Graebern auf */
R['sleeplessbell.pray'] = c => { const d = base(c, {d:1500, dimA:.45, dimCol:'10,8,20', gc:'rgba(255,214,130,.8)', gr:210, ic:{m:(p, t) => ({y:Math.sin(t * .006) * 3})}}), m = M(c);
  c.draw(100, 1300, (g, p) => { const k = env(p, .22, .4), w = 60 + 60 * ease.out(cl(p * 2)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34 * k; const gr = g.createLinearGradient(0, 0, 0, m.y + 130); gr.addColorStop(0, 'rgba(255,240,190,.9)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(m.x - w * .45, 0); g.lineTo(m.x + w * .45, 0); g.lineTo(m.x + w * 1.6, m.y + 130); g.lineTo(m.x - w * 1.6, m.y + 130); g.closePath(); g.fill(); });
  c.rise({s:120, n:26, shape:'mote', cols:['#ffe9a8', '#ffd86a'], x:c.W / 2, y:c.H - 40, w:c.W * .4, spd:420, size:5, life:1000, stagger:320, a:.9});
  c.snd(0, 'chime'); c.snd(500, 'heal'); return d; };
R['sleeplessbell.leave'] = LEAVE;

/* --- Fairy Ring --- */
R['fairyring.dance'] = c => { const d = base(c, {d:1400, gc:'rgba(255,154,216,.9)', ic:{m:(p, t) => ({y:Math.sin(t * .012) * 6, r:Math.sin(t * .008) * 6})}}), m = M(c);
  const N = 12; c.draw(150, 1200, (g, p, t) => { g.globalAlpha = env(p, .15, .3); for(let i = 0; i < N; i++){ const a = i * 6.283 / N + t * .004, x = m.x + Math.cos(a) * 150, y = m.y + 40 + Math.sin(a) * 42, s = 4 + 2 * Math.sin(a);
    g.save(); g.translate(x, y); SH.mote(g, s, i % 2 ? '#ff9ad8' : '#fff3a0'); g.restore(); } });
  c.burst(m.x, m.y, {s:400, n:14, shape:'petal', cols:['#ff9ad8', '#ffd0ec'], spd:220, size:6, life:900, grav:80, front:true});
  c.snd(0, 'chime'); c.snd(500, 'notes'); return d; };
R['fairyring.offer'] = c => { const d = base(c, {d:1300, gc:'rgba(255,200,120,.8)'}), m = M(c);
  c.burst(c.o.x, c.o.y - 30, {n:5, shape:'coin', cols:['#ffc83a'], spd:200, dir:-Math.PI / 2, spread:.8, size:9, life:500, grav:400});
  c.ring(m.x, m.y, 20, 170, 'rgba(255,154,216,.8)', 6, 520, 600); c.burst(m.x, m.y, {s:540, n:18, shape:'spark', cols:['#ff9ad8', '#fff', '#c86aff'], spd:260, size:6, life:600, front:true});
  c.snd(0, 'sfx:coin'); c.snd(540, 'gem'); return d; };
R['fairyring.swap'] = c => { const d = base(c, {d:1200, gc:'rgba(255,154,216,.8)'}), m = M(c);
  c.draw(250, 800, (g, p) => { const a = ease.io(p) * Math.PI; [[0, '#9a9aa8'], [Math.PI, '#ffd23a']].forEach(([o, col]) => { g.save(); g.translate(m.x + Math.cos(a + o) * 110, m.y + Math.sin(a + o) * 34); g.globalAlpha = env(p, .15, .25); SH.card(g, 16, col); g.restore(); }); }, true);
  c.burst(m.x, m.y, {s:950, n:12, shape:'spark', cols:['#ff9ad8', '#fff3a0'], spd:200, size:5, life:500, front:true});
  c.snd(200, 'swish'); c.snd(900, 'chime'); return d; };
R['fairyring.leave'] = LEAVE;

/* --- Forest: Spring, Hunt, Stag, Altar --- */
R['spring.well'] = c => { const d = base(c, {d:1400, gc:'rgba(125,255,138,.8)'}), m = M(c);
  c.burst(m.x, m.y + 40, {s:250, n:22, shape:'drop', cols:['#7ae8ff', '#9affc0'], spd:420, dir:-Math.PI / 2, spread:.9, size:5, life:900, grav:700, front:true});
  c.ring(m.x, m.y + 70, 20, 150, 'rgba(160,255,200,.8)', 4, 250, 700, false, .3);
  c.rise({s:500, n:16, shape:'mote', cols:['#9aff9a', '#e0ffd0'], x:m.x, y:m.y + 90, w:140, spd:200, size:4, life:800, stagger:300});
  c.snd(200, 'water'); c.snd(600, 'heal'); return d; };
R['spring.heart'] = c => { const d = base(c, {d:1300, gc:'rgba(125,255,138,.8)', ic:{m:(p, t) => ({s:1 + .08 * (Math.exp(-Math.pow((t - 350) / 60, 2)) + Math.exp(-Math.pow((t - 620) / 60, 2)))})}}), m = M(c);
  c.ring(m.x, m.y, 60, 200, 'rgba(140,255,150,.7)', 6, 350, 600); c.ring(m.x, m.y, 60, 230, 'rgba(140,255,150,.6)', 5, 620, 600);
  c.burst(m.x, m.y, {s:620, n:12, shape:'leaf', cols:['#5ad86a', '#9aff7a'], spd:260, size:7, life:800, grav:120});
  c.snd(330, 'heart'); return d; };
R['spring.prune'] = c => { const d = base(c, {d:1200, gc:'rgba(125,255,138,.6)'}), m = M(c);
  c.draw(380, 260, (g, p) => { g.globalAlpha = 1 - p * .6; g.strokeStyle = '#fff'; g.lineWidth = 6 * (1 - p); g.lineCap = 'round'; g.beginPath(); g.arc(m.x - 40, m.y + 50, 120, -1.6 + p * .2, -1.6 + 1.6 * ease.out(cl(p * 2))); g.stroke(); }, true);
  c.burst(m.x + 20, m.y, {s:450, n:10, shape:'leaf', cols:['#4ab84a', '#8ad86a', '#8a6a3a'], spd:200, size:6, life:900, grav:380, front:true});
  c.snd(380, 'snap'); return d; };
/* Altar: Schnitt, Blut faellt in die Schale (Menge nach Stufe) */
const ALT = {thin:[8, .16], deep:[14, .22], vein:[22, .3], heart:[32, .38]};
for(const k in ALT) R['altar.' + k] = c => { const [n, a] = ALT[k], d = base(c, {d:1300, gc:'rgba(255,60,70,.75)', ic:{m:(p, t) => ({x:t > 300 && t < 460 ? Math.sin(t * .5) * 5 : 0})}}), m = M(c);
  c.wash('#7a0010', a * .6, 260, 800);
  c.draw(290, 300, (g, p) => { const q = ease.out(cl(p * 2.4)); g.globalAlpha = 1 - p; g.lineCap = 'round'; for(const [w, col] of [[11, DK], [6, '#ff4a5a'], [2, '#ffd8d8']]){ g.strokeStyle = col; g.lineWidth = w * (1 - p * .5); g.beginPath(); g.moveTo(m.x - 80, m.y - 60); g.lineTo(m.x - 80 + 160 * q, m.y - 60 + 120 * q); g.stroke(); } }, true);
  c.burst(m.x, m.y + 6, {s:370, n, shape:'drop', cols:['#c01a2a', '#ff4a5a', '#8a0a18'], spd:260, dir:-Math.PI / 2, spread:2.6, size:6, life:800, grav:1000, spin:.4, front:true});
  c.ring(m.x, m.y + 88, 20, 150 + n * 3, 'rgba(255,60,80,.75)', 5, 620, 560, false, .28);
  c.snd(290, 'swish'); c.snd(380, 'heart'); return d; };
R['altar.none'] = LEAVE;
const HUNT = {wolf:['#ff6a5a', 'streak'], bear:['#5a8aff', 'rock'], serpent:['#7dff6a', 'mote'], falcon:['#ffd25a', 'feather']};
for(const k in HUNT) R['hunt.' + k] = c => { const [col, sh] = HUNT[k], d = base(c, {d:1400, gc:col, ic:{glow:col}}), m = M(c);
  if(k === 'wolf') for(let i = 0; i < 3; i++) c.draw(380 + i * 60, 300, (g, p) => { g.globalAlpha = 1 - p; g.strokeStyle = col; g.lineWidth = 7 * (1 - p * .5); g.lineCap = 'round'; const x = m.x - 40 + i * 40; g.beginPath(); g.moveTo(x - 30, m.y - 70); g.lineTo(x - 30 + 60 * ease.out(cl(p * 3)), m.y - 70 + 140 * ease.out(cl(p * 3))); g.stroke(); }, true);
  if(k === 'bear'){ c.ring(m.x, m.y + 70, 30, 320, col, 8, 420, 700, false, .3); c.shake(5, 420, 360); }
  if(k === 'serpent') c.draw(250, 1000, (g, p, t) => { g.globalAlpha = env(p, .2, .3); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; for(const sd of [-1, 1]){ g.beginPath(); for(let i = 0; i <= 30; i++){ const u = i / 30, a = u * 6.283 + t * .006 * sd; g.lineTo(m.x + Math.cos(a) * (130 + Math.sin(u * 18 + t * .01) * 10), m.y + Math.sin(a) * 60); } g.stroke(); } });
  c.burst(m.x, m.y, {s:420, n:k === 'falcon' ? 14 : 18, shape:sh === 'streak' ? 'spark' : sh, cols:[col, '#fff'], spd:300, size:k === 'falcon' ? 8 : 6, life:850, grav:k === 'bear' ? 500 : 60});
  c.snd(0, 'whoosh'); c.snd(400, k === 'bear' ? 'slam' : k === 'wolf' ? 'swish' : 'chime'); return d; };
R['hunt.leave'] = LEAVE;
R['stag.free'] = c => { const d = base(c, {d:1400, gc:'rgba(232,240,255,.8)'}), m = M(c);
  c.burst(m.x, m.y + 20, {s:380, n:8, shape:'rope', cols:['#a8783a'], spd:340, size:8, life:700, grav:600, front:true});
  c.rise({s:450, n:22, shape:'mote', cols:['#f0faff', '#c8e8ff'], x:m.x, y:m.y + 60, w:160, spd:260, size:4, life:900, stagger:300});
  c.rays(m.x, m.y, 10, 'rgba(240,250,255,.8)', 260, 400, 900);
  c.snd(380, 'snap'); c.snd(500, 'chime'); return d; };
R['stag.trophy'] = c => { const d = base(c, {d:1300, gc:'rgba(255,210,90,.8)'}), m = M(c);
  c.burst(m.x, m.y, {s:350, n:16, shape:'coin', cols:['#ffc83a'], spd:420, dir:-Math.PI / 2, spread:2.4, size:8, life:950, grav:900, front:true});
  c.snd(350, 'sfx:coin'); c.snd(420, 'gem'); return d; };
R['stag.rob'] = c => { const d = base(c, {d:1200, gc:'rgba(255,120,90,.8)'}), m = M(c);
  for(const sd of [-1, 1]) c.draw(200, 400, (g, p) => { const q = ease.in(cl(p * 1.3)); g.translate(m.x + sd * (160 - 150 * q), m.y - 20); g.rotate(sd * (.9 - .5 * q)); g.globalAlpha = env(p, .1, .15);
    g.fillStyle = '#d8dde6'; g.strokeStyle = DK; g.lineWidth = 3; g.beginPath(); g.moveTo(-5, -60); g.lineTo(5, -60); g.lineTo(4, 20); g.lineTo(-4, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7a4a22'; g.fillRect(-14, 20, 28, 7); g.strokeRect(-14, 20, 28, 7); }, true);
  c.burst(m.x, m.y - 30, {s:520, n:16, shape:'spark', cols:['#ffe08a', '#fff'], spd:300, size:6, life:450, front:true}); c.shake(4, 520, 260);
  c.snd(520, 'clang'); return d; };
R['stag.leave'] = LEAVE;

/* --- Night: Bargain, Manor, Embrace --- */
const pact = (k, n, gold) => c => { const d = base(c, {d:1400, dimA:.45, gc:gold ? 'rgba(255,210,60,.85)' : 'rgba(150,60,220,.8)'}), m = M(c);
  c.burst(m.x, m.y, {n:10 + n * 4, shape:'puff', cols:['rgba(120,40,170,.5)', 'rgba(60,10,80,.55)'], spd:-260, size:16, life:900, jx:220, jy:120, drag:1, grow:.2});
  for(let i = 0; i < n; i++) c.burst(m.x + Math.cos(i * 2.1) * 120, m.y + Math.sin(i * 2.1) * 50, {s:300 + i * 80, n:1, shape:'rune', cols:['#c86aff'], spd:10, size:12, life:700, spin:1});
  if(gold){ c.rays(m.x, m.y - 30, 12, 'rgba(255,220,90,.85)', 260, 450, 900); c.burst(m.x, m.y - 40, {s:500, n:16, shape:'spark', cols:['#ffd23a', '#fff'], spd:240, size:6, life:600, front:true}); }
  c.snd(0, 'dark'); c.snd(500, gold ? 'chime' : 'smoke'); return d; };
R['bargain.t1'] = pact('t1', 1); R['bargain.t2'] = pact('t2', 3); R['bargain.t3'] = pact('t3', 5, true);
R['bargain.no'] = c => { const d = 1100; c.pulse(); c.dim(.32, 0, d, '14,6,20'); c.wash('#c0102a', .05, 150, 380); c.shake(5, 200, 400);
  c.burst(c.W / 2, c.H * .45, {s:150, n:20, shape:'puff', cols:['rgba(150,30,60,.3)', 'rgba(50,10,40,.4)'], spd:360, size:20, life:800, grow:.4}); c.snd(150, 'dark'); c.snd(200, 'slam'); return d; };
const MANOR = {candle:['#ffb04a', 'mote'], glint:['#ffd35a', 'coin'], scratch:['#c8b8e8', 'puff'], musicbox:['#ff9ad8', 'note']};
for(const k in MANOR) R['manor.' + k] = c => { const [col, sh] = MANOR[k], d = base(c, {d:1400, dimA:.45, gc:col, ic:{m:(p, t) => ({ry:-62 * ease.io(seg(t, 320, 760))})}}), m = M(c);
  c.glow(m.x + 30, m.y, 200, col, 480, 800, .7, true);
  if(k === 'scratch') for(let i = 0; i < 4; i++) c.draw(300 + i * 70, 320, (g, p) => { g.globalAlpha = 1 - p; g.strokeStyle = '#e8e0f8'; g.lineWidth = 3; g.lineCap = 'round'; const x = m.x - 50 + i * 26; g.beginPath(); g.moveTo(x, m.y - 50); g.lineTo(x + 18 * ease.out(cl(p * 3)), m.y - 50 + 80 * ease.out(cl(p * 3))); g.stroke(); }, true);
  c.burst(m.x + 30, m.y, {s:560, n:sh === 'coin' ? 8 : 14, shape:sh, cols:[col, '#fff'], spd:sh === 'note' ? 160 : 220, dir:sh === 'note' ? -Math.PI / 2 : undefined, spread:sh === 'note' ? 1.6 : undefined, size:sh === 'puff' ? 14 : sh === 'note' ? 9 : 6, life:800, grav:sh === 'coin' ? 500 : -30, front:true});
  c.snd(250, 'creak'); c.snd(600, k === 'musicbox' ? 'notes' : k === 'glint' ? 'sfx:coin' : k === 'scratch' ? 'swish' : 'chime'); return d; };
R['manor.climb'] = c => { const d = base(c, {d:1400, dimA:.5, gc:'rgba(176,138,255,.7)'}), m = M(c);
  c.burst(m.x, m.y - 20, {s:350, n:16, shape:'bat', cols:['#2a1640', '#3a1a5a'], spd:520, dir:-Math.PI / 2, spread:2.6, size:12, life:900, spin:.4, front:true});
  c.snd(250, 'creak'); c.snd(380, 'swish'); return d; };
R['manor.leave'] = LEAVE;
R['embrace.taste'] = c => { const d = base(c, {d:1300, dimA:.45, gc:'rgba(255,60,80,.7)'}), m = M(c);
  c.burst(m.x, m.y, {n:16, shape:'drop', cols:['#c01a2a', '#ff4a5a'], spd:-240, size:5, life:700, jx:180, jy:90, drag:1, front:true});
  c.ring(m.x, m.y, 30, 160, 'rgba(255,60,80,.7)', 5, 650, 550); c.snd(0, 'dark'); c.snd(600, 'heart'); return d; };
R['embrace.embrace'] = c => { const d = base(c, {d:1500, dimA:.55, gc:'rgba(255,40,60,.85)'}), m = M(c);
  c.wash('#6a0010', .3, 300, 900); c.burst(m.x, m.y, {n:22, shape:'drop', cols:['#c01a2a', '#ff4a5a'], spd:-280, size:6, life:700, jx:240, jy:110, drag:1, front:true});
  c.ring(m.x, m.y, 30, 260, 'rgba(255,40,60,.75)', 8, 700, 650); c.burst(m.x, m.y, {s:720, n:12, shape:'bat', cols:['#3a0a1a', '#5a0a20'], spd:520, size:11, life:800, spin:.3, front:true});
  c.snd(0, 'dark'); c.snd(680, 'heart'); return d; };
R['embrace.refuse'] = LEAVE;
/* Faehrmann: die Muenze dreht sich in der Luft und faellt in den schwarzen Fluss */
const FERRYC = {copper:'#ff9a5a', silver:'#d8e4f4', gold:'#ffd35a'};
for(const k in FERRYC) R['ferry.' + k] = c => { const col = FERRYC[k], d = base(c, {d:1300, dimA:.4, gc:col, ga:.45, ic:{glow:col, m:(p, t) => { const q = seg(t, 200, 900); return {y:-70 * Math.sin(q * Math.PI) + 26 * q, ry:720 * ease.io(q)}; }}}), m = M(c);
  for(let i = 0; i < 3; i++) c.ring(m.x, m.y + 104, 14, 170 + i * 30, 'rgba(138,216,200,.7)', 4, 820 + i * 110, 480, false, .26);
  c.burst(m.x, m.y + 96, {s:830, n:12, shape:'drop', cols:['#8ad8c8', '#d8fff6'], spd:250, dir:-Math.PI / 2, spread:1.5, size:4, life:460, grav:900, front:true});
  c.snd(180, 'gem'); c.snd(820, 'water'); return d; };

/* --- Mountain: Mine, Guild, Golem, Avalanche --- */
R['mine.take'] = c => { const d = base(c, {d:1200, gc:'rgba(255,211,90,.8)', ic:{m:(p, t) => ({x:-60 * (1 - ease.out(seg(t, 0, 420))), r:Math.sin(t * .03) * 4 * (1 - seg(t, 200, 520))})}}), m = M(c);
  c.burst(m.x, m.y - 30, {s:420, n:16, shape:'coin', cols:['#ffc83a'], spd:400, dir:-Math.PI / 2, spread:1.9, size:8, life:760, grav:1000, front:true});
  c.burst(m.x, m.y - 30, {s:430, n:7, shape:'gem', cols:['#4ae89a', '#4ab8ff', '#c86aff'], spd:330, dir:-Math.PI / 2, spread:1.7, size:7, life:740, grav:900, spin:2, front:true});
  c.snd(0, 'creak'); c.snd(420, 'sfx:coin'); return d; };
R['mine.leave'] = LEAVE;
R['guild.don'] = c => { const d = 900, o = c.o, pr = (roomScreen.querySelector('.pot-sum svg') || roomScreen.querySelector('.pot-sum') || document.body).getBoundingClientRect(), to = {x:pr.left + pr.width / 2, y:pr.top + pr.height / 2};   // Muenzen in den Topf
  for(let j = 0; j < 4; j++) c.draw(j * 70, 560, (g, p) => { const q = ease.io(p), x = o.x + (to.x - o.x) * q, y = o.y + (to.y - o.y) * q - Math.sin(q * Math.PI) * 90; g.translate(x, y); g.globalAlpha = cl((1 - p) / .15); SH.coin(g, 13 * c.z, '', {ph:j, sp:.02}, p * 560); }, true);
  c.burst(to.x, to.y, {s:560, n:8, shape:'spark', cols:['#ffd35a', '#fff'], spd:140, size:5, life:400, front:true}); c.snd(0, 'sfx:coin'); c.snd(560, 'sfx:coinclink'); return d; };
R['golem.feed'] = c => { const d = base(c, {d:1300, gc:'rgba(143,232,255,.85)', ic:{m:(p, t) => ({s:1 + .05 * Math.sin(t * .015)})}}), m = M(c);
  c.burst(m.x, m.y, {n:18, shape:'spark', cols:['#8fe8ff', '#fff'], spd:-220, size:5, life:700, jx:200, jy:100, drag:1, front:true});
  c.ring(m.x, m.y, 30, 180, 'rgba(143,232,255,.8)', 6, 650, 550); c.snd(0, 'chime'); return d; };
R['golem.gem'] = c => { const d = 1500, z = c.z, m = {x:c.W * .845, y:c.H * .6}, g0 = (S.heroes[c.info.h] || {gems:[]}).gems.find(g => g.id === c.info.gem), o = c.o; c.dim(.3, 0, d);   // der echte Edelstein ploppt auf und fliegt in die Brust des Golems
  const w = document.createElement('div'); w.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0'; w.innerHTML = `<div style="position:absolute;left:-40px;top:-40px">${gemSVG(g0 || {type:'damage', tier:2}, 80)}</div>`;
  c.glow(o.x, o.y - 40 * z, 120 * z, 'rgba(143,232,255,.9)', 0, 700, .5);
  c.domEl(w, 0, 1160, (e, p, t) => { const q = cl((t - 520) / 640), u = q * q * (2.2 - 1.2 * q), k = t < 230 ? .6 + .46 * ease.out(t / 230) : 1.06 - .06 * cl((t - 230) / 150); e.style.opacity = String(Math.min(cl(t / 120), 1 - seg(q, .92, 1)));
    e.style.transform = `translate(${(o.x + (m.x - o.x) * u).toFixed(1)}px,${(o.y - 40 * z + (m.y - o.y + 40 * z) * u - Math.sin(u * Math.PI) * 90 * z).toFixed(1)}px) rotate(${(20 * u).toFixed(1)}deg) scale(${(k * z * (1 - .45 * u)).toFixed(3)})`; });
  c.burst(m.x, m.y, {s:1130, n:16, shape:'shard', cols:['#bff4ff', '#8fe8ff', '#fff'], spd:300, size:6, life:360, grav:300, front:true}); c.ring(m.x, m.y, 20, 150 * z, 'rgba(180,240,255,.8)', 5, 1130, 360);
  c.snd(0, 'pop'); c.snd(560, 'fly'); c.snd(1130, 'gem'); return d; };
R['golem.smash'] = c => { const d = base(c, {d:1300, gc:'rgba(143,232,255,.7)', ic:{m:(p, t) => ({x:t > 300 && t < 520 ? Math.sin(t * .8) * 6 : 0})}}), m = M(c);
  c.burst(m.x, m.y, {s:520, n:26, shape:'shard', cols:['#bff4ff', '#8fe8ff', '#5ab8e0'], spd:460, size:8, life:800, grav:600, front:true}); c.shake(6, 520, 380);
  c.glow(m.x, m.y, 220, 'rgba(200,245,255,.9)', 500, 450, .7, true); c.snd(500, 'slam'); c.snd(520, 'crack'); return d; };
R['golem.leave'] = LEAVE;
R['avalanche.dig'] = c => { const d = base(c, {d:1300, gc:'rgba(216,232,255,.7)', ic:{m:(p, t) => ({r:-22 * Math.exp(-Math.pow((t - 420) / 90, 2))})}}), m = M(c);
  c.burst(m.x + 30, m.y + 40, {s:420, n:20, shape:'puff', cols:['rgba(240,248,255,.7)'], spd:320, dir:-Math.PI / 2, spread:2, size:12, life:800, grav:300, front:true});
  c.burst(m.x + 30, m.y + 40, {s:420, n:14, shape:'rock', cols:['#f2f8ff', '#c8d4e2'], spd:380, dir:-Math.PI / 2, spread:1.8, size:5, life:800, grav:900, front:true});
  c.snd(400, 'thud'); return d; };
R['avalanche.wait'] = c => { const d = base(c, {d:1400, gc:'rgba(216,232,255,.6)', ic:{m:(p, t) => ({r:180 * ease.io(seg(t, 350, 900))})}});
  c.stream({n:60, shape:'flake', cols:['#f2f8ff', '#c8d8f0'], d:1300, spd:500, ang:.6, size:4, a:.85, y0:-c.H * .4, y1:c.H}); c.wash('#a8c0e0', .15, 200, 1000); c.snd(0, 'whoosh'); c.snd(400, 'tick'); return d; };
R['avalanche.long'] = c => { const d = base(c, {d:1400, gc:'rgba(216,232,255,.6)'});
  for(let i = 0; i < 8; i++){ const x = c.W * (.14 + i * .1), y = c.H * .78 - Math.sin(i * .5) * 20; c.draw(250 + i * 90, 900 - i * 60, (g, p) => { g.globalAlpha = env(p, .15, .4) * .8; g.fillStyle = '#e8f0ff'; g.strokeStyle = '#4a5a6e'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + (i % 2 ? 10 : -10), 7, 11, .3, 0, 7); g.fill(); g.stroke(); }); }
  c.stream({n:26, shape:'streak', cols:['rgba(240,248,255,.8)'], d:1200, spd:1400, size:4, a:.6}); c.snd(0, 'whoosh'); return d; };

/* --- Desert: Oasis, Djinn, Caravan, Quicksand --- */
R['oasis.rest'] = c => { const d = base(c, {d:1300, gc:'rgba(255,184,106,.6)'}), m = M(c);
  for(let i = 0; i < 3; i++) c.ring(m.x, m.y + 80, 20, 200, 'rgba(150,220,255,.7)', 4, 300 + i * 200, 800, false, .28);
  c.rise({s:400, n:14, shape:'mote', cols:['#ffd8a0', '#9affb0'], x:m.x, y:m.y + 80, w:180, spd:160, size:4, life:800, stagger:350}); c.snd(250, 'water'); c.snd(500, 'heal'); return d; };
R['oasis.water'] = c => { const d = base(c, {d:1200, gc:'rgba(122,216,240,.7)'}), m = M(c);
  c.burst(m.x, m.y, {n:20, shape:'drop', cols:['#7ae8ff', '#c8f4ff'], spd:-240, size:5, life:700, jx:200, jy:110, drag:1, front:true}); c.ring(m.x, m.y, 20, 140, 'rgba(160,230,255,.8)', 5, 650, 500); c.snd(200, 'water'); return d; };
R['oasis.forage'] = c => { const d = base(c, {d:1200, gc:'rgba(160,220,120,.6)'}), m = M(c);
  c.rise({down:true, n:16, shape:'leaf', cols:['#5ab84a', '#9ad86a', '#c88a3a'], x:m.x, y:-20, w:c.W * .35, spd:120, size:7, life:1100, stagger:300, spin:3}); c.snd(0, 'swish'); c.snd(400, 'chime'); return d; };
R['oasis.scout'] = c => { const d = base(c, {d:1300, gc:'rgba(255,220,150,.6)'}), m = M(c);
  c.draw(250, 900, (g, p) => { const a = -2.2 + p * 1.4, k = env(p, .2, .3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * k; const gr = g.createLinearGradient(m.x, m.y, m.x + Math.cos(a) * 700, m.y + Math.sin(a) * 700); gr.addColorStop(0, 'rgba(255,240,190,.9)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(m.x, m.y); g.arc(m.x, m.y, 700, a - .12, a + .12); g.closePath(); g.fill(); });
  c.burst(m.x, m.y - 160, {s:500, n:10, shape:'spark', cols:['#fff6d0'], spd:200, size:5, life:600, jx:300, jy:60}); c.snd(250, 'swish'); c.snd(600, 'chime'); return d; };
R['oasis.pray'] = c => { const d = base(c, {d:1300, gc:'rgba(255,184,106,.8)'}), m = M(c);
  c.rays(m.x, m.y, 14, 'rgba(255,200,120,.8)', 300, 250, 900); c.burst(m.x, m.y, {s:500, n:10, shape:'heart', cols:['#ff6a6a', '#ffb0a0'], spd:200, dir:-Math.PI / 2, spread:2, size:7, life:800, grav:-60, front:true}); c.snd(300, 'chime'); return d; };
R['oasis.linger'] = c => { const d = base(c, {d:1300, dimA:.45, dimCol:'30,10,40', gc:'rgba(200,120,255,.6)'}); c.stream({n:40, shape:'grain', cols:['#e8c070', '#b88a40'], d:1200, spd:900, size:4, ang:-.05, wave:16, y0:c.H * .5}); c.snd(0, 'sand'); return d; };
R['oasis.leave'] = LEAVE;
const DJ = {riches:['coin', ['#ffc83a']], power:['spark', ['#ffe84a', '#fff']], brilliance:['spark', ['#ff9ad8', '#fff3a0', '#9affd8', '#9ad8ff']], life:['heart', ['#5ad86a', '#ff6a6a']], knowledge:['card', ['#c86aff', '#6a9aff']],
  fortune:['gem', ['#ff4a8a', '#4ae89a', '#4ab8ff']], swiftness:['streak', ['#e8f4ff', '#c8a0ff']], protection:['ring', ['#8ac8ff']], freedom:['rock', ['#8a8a9a', '#5a5a6a']], more:['spark', ['#c86aff', '#ffd35a']]};
const djinn = (k, inward) => c => { const [sh, cols] = DJ[k] || ['spark', ['#c86aff']], d = base(c, {d:1400, dimA:.42, gc:'rgba(200,106,255,.75)', ic:{m:(p, t) => ({y:Math.sin(t * .008) * 5})}}), m = M(c);
  c.draw(0, 1300, (g, p, t) => { g.globalAlpha = env(p, .15, .35) * .7; for(let i = 0; i < 18; i++){ const u = i / 18, a = u * 6.283 * 2 + (inward ? -1 : 1) * t * .004, r = (inward ? 1 - p : p) * 120 + 60 + u * 60;
    g.save(); g.translate(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .45); SH.puff(g, 14 + u * 6, 'rgba(160,80,220,.55)', null, t, .2); g.restore(); } });
  if(k === 'protection') c.ring(m.x, m.y, 40, 150, 'rgba(140,200,255,.9)', 8, 500, 700, true);
  if(k === 'swiftness') c.stream({s:300, n:24, shape:'streak', cols, d:800, spd:2000, size:5, y0:m.y - 140, y1:m.y + 140});
  else if(k !== 'protection' && !inward) c.burst(m.x, m.y, {s:520, n:sh === 'card' ? 6 : sh === 'gem' ? 3 : 16, shape:sh, cols, spd:sh === 'card' ? 220 : 320, size:sh === 'card' ? 12 : sh === 'gem' ? 12 : sh === 'coin' ? 9 : 6, life:800, grav:sh === 'coin' ? 600 : 40, spin:sh === 'card' ? 1.5 : 4, front:true});
  if(k === 'more'){ c.ring(m.x, m.y, 30, 200, 'rgba(200,106,255,.8)', 6, 500, 600); c.ring(m.x, m.y, 30, 200, 'rgba(255,211,90,.8)', 6, 700, 600); }
  c.snd(0, inward ? 'unsmoke' : 'smoke'); c.snd(520, k === 'riches' ? 'sfx:coin' : k === 'fortune' ? 'gem' : k === 'freedom' ? 'snap' : 'chime'); return d; };
for(const k in DJ) R['djinn.' + k] = djinn(k);
R['djinn.undo'] = djinn('undo', true);
R['djinn.stop'] = R['djinn.keep'] = c => { const d = 1000, m = M(c); c.dim(.3, 0, d); c.burst(m.x, m.y, {n:22, shape:'puff', cols:['rgba(160,80,220,.5)', 'rgba(90,40,140,.5)'], spd:320, size:18, life:900, grow:.5}); c.snd(0, 'unsmoke'); return d; };
R['caravan.escort'] = c => { const d = base(c, {d:1300, gc:'rgba(255,210,90,.7)'}); c.stream({n:30, shape:'puff', cols:['rgba(230,190,120,.45)'], d:1200, spd:700, size:14, y0:c.H * .6, y1:c.H, a:.8}); c.snd(0, 'sand'); c.snd(500, 'chime'); return d; };
R['caravan.rob'] = c => { const d = base(c, {d:1200, gc:'rgba(255,154,90,.7)'}), m = M(c); c.wash('#ff6a3a', .12, 200, 600);
  c.burst(m.x, m.y, {s:300, n:18, shape:'coin', cols:['#ffc83a'], spd:460, dir:-Math.PI / 2, spread:2.6, size:8, life:900, grav:900, front:true}); c.snd(300, 'sfx:coin'); return d; };
R['caravan.pass'] = LEAVE;
R['quicksand.rope'] = c => { const d = base(c, {d:1200, gc:'rgba(232,192,112,.6)'}), m = M(c);
  c.draw(200, 800, (g, p) => { const q = ease.out(cl(p * 1.6)), x0 = c.W * .15, y0 = c.H * .2, x1 = x0 + (m.x - x0) * q, y1 = y0 + (m.y - y0) * q; g.globalAlpha = env(p, .05, .25); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 60 * (1 - q), x1, y1); g.strokeStyle = DK; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#c8904a'; g.lineWidth = 4; g.stroke(); }, true);
  c.burst(m.x, m.y + 50, {s:700, n:14, shape:'grain', cols:['#e8c070', '#b88a40'], spd:240, dir:-Math.PI / 2, spread:2, size:4, life:600, grav:500}); c.snd(200, 'swish'); c.snd(700, 'sand'); return d; };
R['quicksand.stranger'] = c => { const d = R['quicksand.rope'](c); c.burst(c.mid.x, c.mid.y, {s:800, n:6, shape:'coin', cols:['#ffc83a'], spd:260, dir:Math.PI, spread:.6, size:7, life:500, front:true}); c.snd(800, 'sfx:coin'); return d; };
R['quicksand.pull'] = c => { const d = base(c, {d:1200, gc:'rgba(232,192,112,.6)', ic:{m:(p, t) => ({y:-30 * ease.out(seg(t, 350, 800)), x:t > 250 && t < 600 ? Math.sin(t * .6) * 3 : 0})}}), m = M(c);
  c.burst(m.x, m.y + 60, {s:600, n:22, shape:'grain', cols:['#e8c070', '#b88a40', '#8a6a30'], spd:300, dir:-Math.PI / 2, spread:2.2, size:4, life:700, grav:700}); c.shake(3, 300, 400); c.snd(300, 'sand'); return d; };
R['quicksand.sacrifice'] = c => { const d = base(c, {d:1300, gc:'rgba(232,192,112,.6)'}), m = M(c);
  c.draw(0, 1200, (g, p, t) => { g.globalAlpha = env(p, .15, .3) * .7; g.translate(m.x, m.y + 90); g.scale(1, .3); for(let i = 0; i < 3; i++){ g.beginPath(); g.arc(0, 0, 60 + i * 40, t * .006 + i, t * .006 + i + 4); g.strokeStyle = i % 2 ? '#b88a40' : '#e8c070'; g.lineWidth = 8; g.stroke(); } });
  c.draw(350, 800, (g, p) => { g.translate(m.x, m.y + 90 - 60 * (1 - ease.in(p))); g.rotate(p * 1.5); g.globalAlpha = 1 - ease.in(p); g.beginPath(); g.rect(-60, 0, 120, 60); g.clip(); SH.card(g, 18, '#c8a0ff'); }, true);
  c.snd(0, 'sand'); return d; };
R['quicksand.none'] = c => { const d = 900; c.dim(.3, 0, d); c.stream({n:30, shape:'grain', cols:['#e8c070', '#b88a40'], d:850, spd:700, size:4, y0:c.H * .55}); c.snd(0, 'sand'); return d; };

/* --- Citadel: Fortune, Pawn, Tram --- */
R['fortune.walk'] = c => { const d = 900; c.dim(.28, 0, d); c.burst(c.o.x, c.o.y, {n:10, shape:'puff', cols:['rgba(200,200,210,.45)'], spd:120, dir:-Math.PI / 2, spread:1.5, size:12, life:800, grav:-40, grow:.6}); c.snd(0, 'steam'); return d; };
R['pawn.card'] = R['pawn.gem'] = c => { const d = base(c, {d:1300, gc:'rgba(240,192,112,.7)'}), m = M(c);
  c.draw(150, 1100, (g, p, t) => { const k = env(p, .15, .3); g.globalAlpha = k; g.translate(m.x, m.y); g.beginPath(); g.arc(0, 0, 150, 0, 7); g.strokeStyle = 'rgba(240,192,112,.7)'; g.lineWidth = 3; g.stroke();
    for(let i = 0; i < 12; i++){ const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * 138, Math.sin(a) * 138); g.lineTo(Math.cos(a) * 150, Math.sin(a) * 150); g.stroke(); }
    const a = -Math.PI / 2 + ease.io(p) * Math.PI * 2; g.strokeStyle = DK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 140, Math.sin(a) * 140); g.stroke(); g.strokeStyle = '#f0c070'; g.lineWidth = 3.5; g.stroke(); });
  c.snd(150, 'tick'); c.snd(800, 'chime'); return d; };
R['pawn.leave'] = LEAVE;
R['tram.ride'] = c => { const d = base(c, {d:1300, gc:'rgba(240,192,112,.6)'}), m = M(c);
  c.burst(m.x - 40, m.y - 60, {n:14, shape:'puff', cols:['rgba(230,230,240,.55)'], spd:160, dir:-Math.PI / 2, spread:1.2, size:14, life:1000, grav:-60, grow:.8, stagger:300});
  c.stream({s:300, n:22, shape:'streak', cols:['rgba(255,230,180,.8)'], d:900, spd:1800, size:4, a:.6, y0:c.H * .55, y1:c.H * .9, rtl:true});
  c.rise({s:600, n:12, shape:'mote', cols:['#9aff9a'], x:m.x, y:m.y + 80, w:120, spd:150, size:4, life:600, stagger:200}); c.snd(0, 'steam'); c.snd(250, 'sfx:ghit'); c.snd(600, 'heal'); return d; };
/* Tunnel: die Woelbung rast heran, Dunkelheit, Funken, Licht am Ende (0,95 s) */
R['tram.tunnel'] = c => { const d = 950, x = c.W / 2, y = c.H * .5, Rm = Math.hypot(c.W, c.H) * .62; c.pulse();
  c.draw(0, d, (g, p, t) => { const k = Math.min(seg(t, 60, 260), 1 - seg(t, 760, d)); const gr = g.createRadialGradient(x, y, 30, x, y, Rm); gr.addColorStop(0, `rgba(20,10,6,${(.7 * k).toFixed(3)})`); gr.addColorStop(.45, `rgba(8,4,3,${(.94 * k).toFixed(3)})`); gr.addColorStop(1, `rgba(4,2,2,${k.toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, 0, c.W, c.H); });
  for(let i = 0; i < 5; i++) c.draw(60 + i * 120, 380, (g, p) => { const q = ease.in(p), r = 60 + (Rm - 60) * q; g.globalAlpha = Math.min(1, p * 5) * (1 - seg(p, .85, 1));
    g.beginPath(); g.arc(x, y + r * .12, r, Math.PI, 0); g.lineTo(x + r, y + r * .8); g.moveTo(x - r, y + r * .12); g.lineTo(x - r, y + r * .8);
    g.lineCap = 'butt'; g.strokeStyle = DK; g.lineWidth = 12 + r * .2; g.stroke(); g.strokeStyle = i % 2 ? '#6a3a26' : '#7e4a30'; g.lineWidth = 5 + r * .15; g.stroke(); g.strokeStyle = 'rgba(255,190,120,.22)'; g.lineWidth = 1.5 + r * .012; g.stroke(); });
  const L = Array.from({length:34}, () => ({a:rnd() * 6.283, s:rnd(), w:rr(1.2, 3.4), c:rnd() < .35 ? '#ffb070' : '#f4e8d8'}));
  c.draw(170, 640, (g, p, t) => { g.lineCap = 'round'; for(const q of L){ const u = (q.s + t / 420) % 1, r0 = 70 + Rm * u * u, r1 = r0 + 30 + 190 * u; g.globalAlpha = env(p, .15, .25) * .6 * Math.min(1, u * 4); g.strokeStyle = q.c; g.lineWidth = q.w; g.beginPath(); g.moveTo(x + Math.cos(q.a) * r0, y + Math.sin(q.a) * r0); g.lineTo(x + Math.cos(q.a) * r1, y + Math.sin(q.a) * r1); g.stroke(); } });
  c.burst(x, y - c.H * .32, {s:330, n:20, shape:'spark', cols:['#fff6b0', '#ff9a3a'], spd:520, dir:Math.PI / 2, spread:2.6, size:5, life:420, grav:700, front:true});
  c.glow(x, y, 330, 'rgba(255,224,170,.95)', 690, 260, .8, true); c.shake(5, 240, 480);
  c.snd(0, 'steam'); c.snd(60, 'rumble'); c.snd(330, 'weld'); return d; };
R['tram.tunnel'].real = true; R['tram.tunnel'].free = 210;   // ab hier (dunkel) laufen die HP-Leisten mit
R['tram.leave'] = c => { const d = 1000; c.dim(.28, 0, d); c.stream({n:20, shape:'puff', cols:['rgba(230,230,240,.5)'], d:950, spd:900, size:16, y0:c.H * .3, y1:c.H * .8, a:.8}); c.snd(0, 'steam'); return d; };

/* Replicator: Maschine klappt auf, Karte in die linke Kammer, Strom, rechts das Ergebnis; die Karte selbst fliegt danach ueber evgain.js weiter (Startpunkt c.spot) */
const REP = (kind, d) => { const f = c => { const m = {x:c.W / 2, y:c.H * .5}, z = c.z * .9, card = c.info.card, hot = kind !== 'careful', MW = 300, MH = 560, P = (x, y) => ({x:m.x + (x - MW / 2) * z, y:m.y + (y - MH / 2) * z});
  c.pulse(); c.dim(.6, 0, d, '10,8,18');
  const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${m.x - MW / 2}px;top:${m.y - MH / 2}px;width:${MW}px;height:${MH}px;transform-origin:50% 50%`;
  el.innerHTML = `<svg viewBox="0 0 ${MW} ${MH}" width="${MW}" height="${MH}" style="overflow:visible"><defs>${citRepMachine.defs || ''}</defs>${citRepMachine({dial:kind === 'careful' || kind === 'recycle' ? -55 : 55})}</svg>`;
  const amp = kind === 'leave' ? 0 : hot ? 3 : 1.6;
  c.domEl(el, 0, d, (e, p, t) => { const a = ease.back(cl(t / 150)), b = cl((t - (d - 150)) / 150), sh = t > 260 && t < 520 ? amp : 0; e.style.opacity = String(cl(t / 90) * (1 - b)); e.style.transform = `translate(${(Math.sin(t * .9) * sh).toFixed(1)}px,${(Math.cos(t * .7) * sh * .6).toFixed(1)}px) scale(${(z * (.86 + .14 * a)).toFixed(3)})`; });
  if(kind === 'leave'){ const off = document.createElement('div'); off.style.cssText = `position:absolute;left:${m.x - MW / 2}px;top:${m.y - MH / 2}px;width:${MW}px;height:${MH}px`; c.glow(m.x, m.y, 240 * z, 'rgba(184,144,255,.8)', 60, 240, .6, true); c.draw(230, d - 230, (g, p) => { g.globalAlpha = .5 * env(p, .3, .5); g.fillStyle = '#0a0812'; g.beginPath(); g.roundRect(P(10, 0).x, P(0, 20).y, 280 * z, 520 * z, 20); g.fill(); }, true); c.snd(60, 'snap'); c.snd(160, 'unsmoke'); return d; }
  const S = .66 * z, L = P(78, 256), Q = P(222, 256), mk = cd => { const w = document.createElement('div'); w.style.cssText = 'position:absolute;left:0;top:0;width:140px;height:214px;transform-origin:50% 50%'; const ce = makeCard(cd); ce.style.margin = '0'; w.appendChild(ce); const bl = document.createElement('i'); bl.style.cssText = 'position:absolute;inset:0;border-radius:10px;background:#120804;opacity:0'; w.appendChild(bl); w.bl = bl; return w; };
  const put = (e, x, y, s, r = 0, sy = 1) => { e.style.transform = `translate(${x - 70}px,${y - 107}px) rotate(${r}deg) scale(${s},${s * sy})`; };
  c.domEl(mk(card), 60, d - 60, (e, p, t) => { t += 60; const q = ease.out(seg(t, 60, 250)); let y = m.y + c.H * .5 + (L.y - m.y - c.H * .5) * q, sy = 1, o = cl((t - 60) / 60), r = 10 * (1 - q);
    if(kind === 'recycle'){ EVOFX.gone = {id:card.id, t:performance.now()}; const u = ease.in(seg(t, 300, 560)); sy = 1 - .94 * u; y += 107 * S * u; if(u >= 1) o = 0; }
    else if(kind === 'fail'){ const u = seg(t, 480, 700); e.bl.style.opacity = String(.85 * cl(u * 1.6)); r = Math.sin(t * .2) * 3 * (u > 0 && u < .5 ? 1 : 0); y += 26 * ease.in(u); o *= 1 - ease.in(u); }
    else o *= 1 - cl((t - (d - 150)) / 110);
    e.style.opacity = String(o); put(e, L.x, y, S, r, sy); });
  c.snd(60, 'swish'); c.snd(250, 'rumble');
  const col = kind === 'careful' ? '#a8dcff' : '#ffb070';
  c.draw(260, 260, (g, p, t) => { const n = Math.floor(t / 36); g.lineCap = 'round'; g.lineJoin = 'round'; for(let i = 0; i < (hot ? 4 : 3); i++){ const y = L.y + (((n * 37 + i * 53) % 100) / 100 - .5) * 150 * z, y2 = Q.y + (((n * 61 + i * 29) % 100) / 100 - .5) * 150 * z; g.beginPath(); g.moveTo(L.x + 30 * z, y); for(let j = 1; j < 6; j++) g.lineTo(L.x + 30 * z + (Q.x - L.x - 60 * z) * j / 6, y + (y2 - y) * j / 6 + (((n * 17 + i * 31 + j * 47) % 21) - 10) * z); g.lineTo(Q.x - 30 * z, y2);
    g.globalAlpha = env(p, .15, .2); g.strokeStyle = DK; g.lineWidth = 7 * z; g.stroke(); g.strokeStyle = col; g.lineWidth = 4 * z; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.3 * z; g.stroke(); } }, true);
  if(kind === 'recycle'){ c.burst(L.x, L.y + 90 * z, {s:320, n:26, shape:'grain', cols:['#efe2bc', '#c8b48a', '#8a6a4a'], spd:230, dir:-Math.PI / 2, spread:2.2, size:5, life:420, grav:900, front:true, stagger:180});
    c.burst(Q.x, Q.y, {s:500, n:9, shape:'coin', cols:['#ffc83a'], spd:320, dir:-Math.PI / 2, spread:1.5, size:8, life:380, grav:900, front:true}); c.glow(Q.x, Q.y, 110 * z, 'rgba(255,220,120,.9)', 480, 240, .7, true); c.snd(320, 'crack'); c.snd(500, 'sfx:coin'); c.spot(Q.x, Q.y, .5); }
  else if(kind === 'fail'){ c.glow(L.x, L.y, 150 * z, 'rgba(255,140,60,.95)', 470, 260, .8, true); c.burst(L.x, L.y, {s:480, n:26, shape:'spark', cols:['#fff6b0', '#ff8a2a'], spd:420, size:5, life:400, grav:700, front:true}); c.burst(L.x, L.y, {s:520, n:10, shape:'puff', cols:['rgba(60,50,50,.55)'], spd:120, dir:-Math.PI / 2, spread:1.6, size:18, life:420, grav:-120, grow:.8, front:true});
    c.shake(5, 480, 220); c.snd(470, 'slam'); c.snd(490, 'crack'); c.spot(L.x, L.y, .5); EVOFX.gone = {id:card.id, t:performance.now()}; }
  else { c.glow(Q.x, Q.y, 170 * z, hot ? 'rgba(255,200,130,.95)' : 'rgba(200,236,255,.95)', 500, 260, .85, true); c.ring(Q.x, Q.y, 30 * z, 150 * z, hot ? 'rgba(255,180,110,.8)' : 'rgba(180,230,255,.8)', 5, 520, 300, true);
    const cp = mk({...card, gems:[], id:'copy', foil:kind === 'careful' ? false : card.foil}); c.domEl(cp, 520, d - 520, (e, p, t) => { e.style.opacity = String(cl(t / 60)); put(e, Q.x, Q.y, S * (.8 + .2 * ease.back(cl(t / 150)))); });
    c.snd(510, 'chime'); c.spot(Q.x, Q.y, S); }
  return d; }; f.real = true; return f; };
R['replicator.do_careful'] = REP('careful', 800); R['replicator.do_ok'] = REP('ok', 800); R['replicator.do_fail'] = REP('fail', 800); R['replicator.do_recycle'] = REP('recycle', 780); R['replicator.leave'] = REP('leave', 460);

/* --- Allgemeine Events --- */
R['forge.swing'] = c => { c.snd(0, 'sfx:hammer'); return 300; };   // die Werkstatt geht sofort auf, nur der Schlag klingt
const ARENA = {easy:['#ffd35a', 12], medium:['#ff9a3a', 18], hard:['#ff4a3a', 26]};
for(const k in ARENA) R['arena.' + k] = c => { const [col, n] = ARENA[k], d = base(c, {d:1300, gc:col}), m = M(c);
  c.ring(m.x, m.y, 40, 300, col, 7, 300, 700); c.rise({s:300, n, shape:'petal', cols:[col, '#fff', '#ffe08a'], x:c.W / 2, y:c.H + 10, w:c.W * .45, spd:520, size:5, life:1000, grav:400, stagger:250, spin:6});
  if(k === 'hard') c.shake(5, 320, 400); c.snd(250, 'roar'); return d; };
R['anomaly.enter'] = c => { const d = 1200, m = {x:c.W / 2, y:c.H * .45}; c.pulse(); c.dim(.4, 0, d, '20,8,40');
  c.draw(0, d, (g, p, t) => { g.globalAlpha = env(p, .2, .35); g.translate(m.x, m.y); g.rotate(t * .004); for(let i = 0; i < 4; i++){ g.rotate(Math.PI / 2); g.beginPath(); for(let j = 0; j <= 30; j++){ const u = j / 30, r = 20 + u * 220; g.lineTo(Math.cos(u * 4) * r, Math.sin(u * 4) * r * .7); } g.strokeStyle = i % 2 ? 'rgba(201,168,255,.8)' : 'rgba(140,90,255,.7)'; g.lineWidth = 6 - i; g.stroke(); } });
  c.burst(m.x, m.y, {n:30, shape:'spark', cols:['#c9a8ff', '#fff', '#8a5aff'], spd:-300, size:5, life:900, jx:320, jy:200, drag:1, stagger:200}); c.glow(m.x, m.y, 180, 'rgba(201,168,255,.9)', 200, 900, .7);
  c.snd(0, 'rift'); return d; };
R['buddy.mod'] = c => { const d = 800, el = (typeof roomScreen !== 'undefined' && roomScreen.querySelector('#buddyPreview .card')) || null, r = el ? el.getBoundingClientRect() : null, x = r ? r.left + r.width / 2 : c.o.x, y = r ? r.top + r.height / 2 : c.o.y;
  c.burst(x, y, {n:18, shape:'spark', cols:['#6fe0d0', '#fff', '#ffe08a'], spd:260, size:5, life:550, grav:300, front:true}); c.glow(x, y, 140, 'rgba(111,224,208,.9)', 0, 500, .6, true); c.snd(0, 'weld'); return d; };
R['buddy.hero'] = c => { const d = 700; c.burst(c.o.x, c.o.y, {n:14, shape:'spark', cols:['#6fe0d0', '#fff'], spd:200, size:5, life:500, front:true}); c.ring(c.o.x, c.o.y, 20, 90, 'rgba(111,224,208,.8)', 4, 0, 500, true); c.snd(0, 'weld'); return d; };

/* ---------------------------------------------------------------- Abspielen */
const own = h => { try { return !h || mine(h.id || h); } catch(x){ return true; } };   // 12.12.: Pro-Held-Wahl: Animation + Klang nur beim Spieler, der diesen Helden steuert
/* Rezepte mit f.real = true sind bereits in echter Zeit geschrieben */
const PACE = d => d <= 1000 ? Math.max(360, d * .42) : Math.min(780, Math.max(560, d * .46));   // echte Laenge je Rezeptlaenge
const TAIL = 130;                                                                                   // so viel frueher setzt das Ergebnis ein
async function play(type, key, info = {}, opt = {}){
  const f = R[type + '.' + key] || R[type + '.*']; if(!f || !on() || (info && info.h && !own(info.h))) return;
  try { layer(); seed = (type + key).split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7) || 1;
    let T; if(!opt.noWait) mkCtx(type, key, info).spot(innerWidth / 2, innerHeight * .45, .45);
    if(calm()){ const c = mkCtx(type, key, info); T = 340; c.dim(.25, 0, T); c.icon({d:T, sc:2, fly:1, fo:120, o:c.mid}); }
    else { const t0 = E.t, a = E.items.length, b = E.cues.length, D = f(mkCtx(type, key, info)) || 600; T = f.real ? D : PACE(D);
      const k = D / T, w = v => t0 + (v - t0) / k;   // Rezeptzeit -> echte Zeit
      if(k !== 1){ for(const it of E.items.slice(a)){ const g = it.f; it.s = w(it.s); it.d /= k; it.f = (x, p, t) => g(x, p, t * k); if(it.dim) it.d += 150; }   // Abdunkeln laeuft nahtlos in die Gewinn-Anzeige ueber
        for(const q of E.cues.slice(b)) q.at = w(q.at); } }
    kick(); if(opt.noWait) return; await until(E.t + (f.free || T - TAIL));
  } catch(x){ console.error('evoptfx', type, key, x); }
}
const BTN_LEAVE = {pass:1, leave:1, none:1, stop:1, keep:1};
function keyFor(ev, v){ const t = ev.type;
  if(t === 'djinn' && /^undo\d/.test(v)) return 'undo';
  if(t === 'mine' && v === 'take' && !ev.depth) return 'leave';
  if(t === 'manor' && /^door\d/.test(v)) return (ev.doors || [])[+v.slice(4)] || v;
  if(BTN_LEAVE[v] && !R[t + '.' + v] && t !== 'djinn') return 'leave';
  return v; }

/* Abstimmung: vor der Wirkung */
{ const _r = ev2Resolve; ev2Resolve = async function(ev, v){ try { if(ev && ev.type && !(ev.type === 'mine' && v === 'dig')) await play(ev.type, keyFor(ev, v), {v}); } catch(x){} return _r.apply(this, arguments); }; }
/* pro Held: vor der Wirkung (Bild der Karte + Heldenchip) */
{ const _hp = ev2HeroPick; ev2HeroPick = async function(ev, h, o){ try { if(ev && o && h && own(h)) await play(ev.type, keyFor(ev, o.id), {v:o.id, h:h.id, icon:o.icon}); } catch(x){} return _hp.apply(this, arguments); }; }
/* weitere Knoepfe */
{ const _ea = eventAction; eventAction = async function(a){
  try { const ev = S.event, t = ev && ev.type, h = a && a.h && S.heroes[a.h];
    if(ev && a){
      if(t === 'embrace' && a.op === 'drink' && h && own(h) && !h.dead && !(ev.picked || {})[h.id] && !(a.v === 'embrace' && h.embrace)) await play(t, a.v, {v:a.v, h:h.id});
      else if(t === 'ferry' && a.op === 'coin' && h && own(h) && !(ev.coins || {})[a.tgt]) await play(t, a.coin, {v:a.coin, h:h.id});
      else if(t === 'fortune' && a.op === 'fwalk' && h && own(h)) await play(t, 'walk', {el:roomScreen.querySelector('.fs-walk, [data-op="fwalk"], #fsWalk')});
      else if(t === 'guild' && a.op === 'donate' && h && !ev.closed && (h.gold || 0) > 0 && a.amt > 0 && own(h)) play(t, 'don', {el:roomScreen.querySelector(`.gdon[data-h="${a.h}"][data-a="${a.amt}"]`)}, {noWait:true});
      else if(t === 'golem' && a.op === 'feedgem' && ev.stage === 'feed' && !ev.fed && h && own(h)) await play(t, 'gem', {h:a.h, gem:a.gem, el:roomScreen.querySelector(`.fdg[data-g="${a.gem}"]`)});
      else if(t === 'forge' && a.op === 'forgeview' && a.open && !ev.view) play(t, 'swing', {el:roomScreen.querySelector('#evAct')}, {noWait:true});
      else if(t === 'anomaly' && a.op === 'enter' && !ev.entered) await play(t, 'enter', {el:roomScreen.querySelector('#evAct')});
      else if(t === 'buddy' && a.op === 'buddymod') play(t, 'mod', {el:roomScreen.querySelector(`.buddyopt[data-i="${a.i}"]`)}, {noWait:true});
      else if(t === 'buddy' && a.op === 'buddyhero' && own(h)) play(t, 'hero', {el:roomScreen.querySelector(`.buddyhero[data-h="${a.h}"]`)}, {noWait:true}); } } catch(x){}
  return _ea.apply(this, arguments); }; }
/* Arena: nach der Abstimmung, vor dem Kampf */
{ const _sf = startFight; startFight = async function(kind){ try { const ev = S.event; if(S.phase === 'event' && ev && ev.type === 'arena' && S.arena && ['normal', 'elite', 'double'].includes(kind)) await play('arena', S.arena, {el:roomScreen.querySelector(`.evx-fight[data-op="${S.arena}"]`)}); } catch(x){} return _sf.apply(this, arguments); }; }

/* ---------------------------------------------------------------- Hover: Bild hebt sich leicht an und glimmt (alle Event-Optionskarten) */
{ const st = document.createElement('style'); st.id = 'evofxCss'; st.textContent = `
.evofx{z-index:9996}
.ev2-obj .ev2-ic,.evx-fight .door-ic{transition:transform .28s cubic-bezier(.3,.7,.4,1),filter .28s}
.ev2-obj:hover:not(:disabled):not(.off) .ev2-ic,.evx-fight:hover .door-ic{transform:translateY(-6px) scale(1.06);animation:evoHov 2.2s ease-in-out .28s infinite}
@keyframes evoHov{0%,100%{filter:drop-shadow(0 8px 8px rgba(0,0,0,.55)) drop-shadow(0 0 6px color-mix(in srgb,var(--ac,#ffd35a) 55%,transparent))}50%{filter:drop-shadow(0 10px 9px rgba(0,0,0,.5)) drop-shadow(0 0 14px color-mix(in srgb,var(--ac,#ffd35a) 85%,transparent))}}
@media (prefers-reduced-motion:reduce){.ev2-obj:hover .ev2-ic,.evx-fight:hover .door-ic{animation:none}}`; document.head.appendChild(st); }

return {leer(){ if(!E.waits.length) teardown(); }, play, R, snd, keyFor, gone:null, takeSpot(){ const q = E.spot; E.spot = null; return q && performance.now() - q.t < 3000 ? q : null; }, setSpot(x, y, s){ E.spot = {x, y, s, t:performance.now()}; }, speed, calm, on, until, ctx:info => { layer(); const c = mkCtx('', '', info); kick(); return c; }, ease, cl, seg, SH, get t(){ return E.t; }, get manual(){ return E.manual; }, set manual(v){ E.manual = !!v; if(!v) kick(); }, step(ms){ frame(ms); }, busy:() => !!(E.items.length || E.waits.length)};
})();

/* 12.12. (Nutzer): Klicksperre 0,4 s nach Betreten eines Events – wer gerade auf "Event" klicken wollte, waehlt sonst sofort eine Option */
(() => {
  let gEv = null, gT = -1e9;
  const _se = showEvent;
  showEvent = function(){ try { if(S.event && S.event !== gEv){ gEv = S.event; gT = performance.now(); } } catch(e){} return _se.apply(this, arguments); };
  const block = e => { try {
    if(performance.now() - gT >= 400) return;
    if(typeof roomScreen === 'undefined' || !roomScreen.classList.contains('event') || !roomScreen.contains(e.target)) return;
    e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault(); } catch(_){} };
  for(const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'touchstart']) document.addEventListener(t, block, true);
})();
