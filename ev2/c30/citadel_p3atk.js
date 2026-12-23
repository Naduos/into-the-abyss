/* ===== CITADEL PHASE 3 (06.12., Umbau 07.12.): Todes- und Phasen-Animationen der Citadel-Elites, des Bosses und der Berge-Elite Grimhorn (Angriffe: enemy_atk/elite_ct*.js, elite_md*.js, boss_b_cast.js) =====
   Bausteine: eliteatk.js (EATK_LIB). Die Figuren (eart/elite/citadel.js, mountain.js) haben herausgelöste Teile (EBA.pv):
   Twins arm/back/head/hands/gear/legF/legB · Great Clock pend/bell/dial/min/hour · Marionettist cross/arm/back/head/legF/legB ·
   Gearheart gnome>head/arm, lever, lever2, dome · Arme arm>fore>tool (+ blade, jawU/jawL/jawT) · Dreadnought arm/back/head/chim/needle/legF/legB ·
   Grimhorn head>trunk, legF/legB/legF2/legB2 · Reiter arm>spear, horn, head, shield. Ankerpunkte (.ebaAnc) in den Teilen geben Start-/Trefferpunkte.
   - Tod: die Figur wird als Kopie über das Kampffeld gelegt (Original-Sprite unsichtbar) und zerlegt sich dort Teil für Teil (rig).
     Twins: Zahnräder springen heraus · Clock: Zifferblatt zerspringt · Marionettist: Fäden reißen, er sackt zusammen ·
     Boss: Arm bricht je Art, Phase 2 Dome steigt, Phase 3 Dome zerspringt + Reparaturarm reißt ab, Finale Thron kippt, Gnom fliegt mit Rauch davon ·
     Dreadnought: Kessel platzt · Grimhorn: Mammut sinkt, Reiter springt ab (oder fällt herunter).
   Rein optisch (Koop-sicher): liest nur S, schreibt nie in den Spielzustand; Math.random nur für Partikel. */
(() => {
const L = window.EATK_LIB; if(!L) return;
const {pose, fx, burst, flash, ring, box, shake, later, tw, SH, E, seg, n, R, OL} = L;
const off = () => { try { return typeof gxOff === 'function' ? gxOff() : !!PREVIEW; } catch(x){ return true; } };
const spd = () => (typeof OPT !== 'undefined' && OPT.speed) || 1;
const sprSvg = u => u && u.el && (u.el.querySelector('.sprite > svg') || u.el.querySelector('.sprite svg'));
const ancIn = (root, k) => { const a = root && root.querySelector(`.ebaAnc[data-k="${k}"]`); if(!a) return null; const r = a.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const ancPt = (u, k) => ancIn(sprSvg(u), k);
const ease = E.io, eo = E.o, ei = E.i;
const BR = ['#ffe8a0', '#e0a845', '#a8702c'], CU = ['#f8b080', '#d0703e', '#8a4224'], AG = ['#f4f6fa', '#b8bec8', '#6a7080'];
const ST = ['#eef0f4', '#c8ccd8', '#a8acb8'], SP = ['#ffd860', '#ffa030', '#fff4c0'], TH = ['#ffe48a', '#e8b440', '#fff6c8'], FIRE = ['#ffd060', '#ff7a2a', '#e8402a'];
const SNOW = ['#eef6ff', '#bcd4ea', '#8a9ab0'], CYAN = ['#c8fff4', '#4ac8d8', '#ffffff'];

/* ---------- zusätzliche Partikel-Formen ---------- */
const gearD = (r, k = 8) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, p = (rr, aa) => `${n(Math.cos(aa) * rr)} ${n(Math.sin(aa) * rr)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r * 1.3, a - w * .35)}L${p(r * 1.3, a + w * .35)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
SH.gear = (s, c) => `<path d="${gearD(s)}" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><circle r="${n(s * .38)}" fill="#2a1a10"/>`;
SH.rivet = (s, c) => `<circle r="${n(s * .55)}" fill="${c}" stroke="${OL}" stroke-width="1"/><circle cx="${n(-s * .18)}" cy="${n(-s * .18)}" r="${n(s * .18)}" fill="#fff" opacity=".6"/>`;
SH.plate = (s, c) => `<path d="M${-s} ${-s * .7} L${s * .9} ${-s * .8} L${s} ${s * .6} L${-s * .8} ${s * .7}Z" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="${n(-s * .5)}" cy="${n(-s * .35)}" r="${n(s * .16)}" fill="#ffe8a0"/>`;

/* ---------- Klang (dezent, Pegel wie p3Sfx/citSfx) ---------- */
const S3 = k => { if(!off()) try { P3.p3Sfx(k); } catch(x){} };
const CS = k => { if(!off()) try { citSfx(k); } catch(x){} };
const SN = (k, o) => { if(!off()) L.snd(k, o); };
function sx(kind){
  if(off()) return; let A0; try { A0 = citAud(); } catch(x){ return; } if(!A0) return; const c = A0.ctx, t = c.currentTime + .01, out = A0.g.sfx;
  const noise = (dur, type, f, q, pk, a, dec, at = 0, f2) => { const s = citNoise(c, t + at, dur), x = c.createBiquadFilter(); x.type = type; x.frequency.setValueAtTime(f, t + at); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t + at + dur); x.Q.value = q || 1; const g = citEnv(c, t + at, a, pk, dec); s.connect(x); x.connect(g); g.connect(out); };
  const tone = (f, dur, type, pk, at = 0, f2) => { const os = c.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t + at); if(f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = citEnv(c, t + at, .004, pk, dur); os.connect(g); g.connect(out); os.start(t + at); os.stop(t + at + dur + .1); };
  switch(kind){
    case 'spring': tone(170, .34, 'triangle', .11, 0, 480); tone(240, .28, 'sine', .05, .06, 160); noise(.05, 'bandpass', 1600, 3, .06, .001, .05); break;   // Feder springt
    case 'shatter': noise(.3, 'bandpass', 2200, 1.2, .16, .002, .28); [980, 1240, 1120].forEach((f, i) => tone(f, .25, 'sine', .035, .03 + i * .06, f * .96)); tone(90, .3, 'sine', .16, 0, 50); break;
    case 'burst': tone(70, .7, 'sine', .34, 0, 32); noise(.9, 'lowpass', 900, .7, .3, .004, .8); noise(.8, 'bandpass', 2000, .8, .14, .05, .7, .08); break;   // Kessel platzt
    case 'stomp': tone(62, .3, 'sine', .3, 0, 38); noise(.22, 'lowpass', 420, 1, .2, .002, .2); break;
    case 'thud': tone(110, .2, 'sine', .2, 0, 60); noise(.12, 'lowpass', 600, 1, .12, .002, .1); break;
    case 'break': noise(.18, 'bandpass', 1400, 2.5, .2, .001, .16); tone(240, .25, 'square', .05, 0, 120); tone(80, .3, 'sine', .18, .02, 45); break;
    case 'creak': tone(95, .6, 'sawtooth', .06, 0, 62); noise(.5, 'bandpass', 500, 4, .08, .05, .45); break;
    case 'whee': tone(380, .7, 'triangle', .07, 0, 760); noise(.6, 'highpass', 2400, .8, .06, .05, .55); break;       // Gnom fliegt davon (Dampfpfeife, leise)
    case 'rumble': tone(52, .5, 'sine', .3, 0, 34); noise(.5, 'lowpass', 300, 1, .2, .02, .45); break;
  }
}

/* ---------- Bausteine ---------- */
/* Teil eines lebenden Sprites ein-/ausblenden (Speer im Flug, Greifer an der Kette) */
const partEl = (u, k) => { const s = sprSvg(u); return s ? [...s.querySelectorAll(`.eaP[data-p="${k}"]`)] : []; };

/* Gearheart lacht (Phasenwechsel) */
const laughPose = (e, ms = 560, k = 1) => pose(e, [[80, {p:{head:{r:10 * k}, arm:{r:-30}}}], [160, {p:{head:{r:-4 * k}}}], [240, {p:{head:{r:12 * k}}}], [320, {p:{head:{r:-2 * k}}}], [400, {p:{head:{r:10 * k}}}]], ms);

/* ======================================================================================
   TOD: Figur als Kopie über dem Kampffeld, Teile einzeln (rig)
   keys: [[ms, {x,y,r,sx,sy,op, p:{teil:{r,x,y,op}}}], …] – fehlende Werte vom vorigen Schlüssel; e:'i' = beschleunigt (Fall)
   ====================================================================================== */
function rig(e, ms, keys, o = {}){
  const s = sprSvg(e); if(!s) return null; const r = s.getBoundingClientRect(); if(!r.width) return null;
  const hold = document.createElement('div'); hold.className = 'cit3die';
  hold.style.cssText = `position:fixed;left:${n(r.x)}px;top:${n(r.y)}px;width:${n(r.width)}px;height:${n(r.height)}px;pointer-events:none;z-index:9990`;
  const cs = s.cloneNode(true); cs.removeAttribute('style'); cs.style.cssText = `width:${n(r.width)}px;height:${n(r.height)}px;display:block;overflow:visible;transform-origin:${o.origin || '50% 100%'}`;
  cs.querySelectorAll('.eaP').forEach(g => { g.removeAttribute('transform'); g.style.opacity = ''; });
  hold.appendChild(cs); document.body.appendChild(hold);
  const sp = e.el.querySelector('.sprite'); if(sp) sp.style.visibility = 'hidden';
  const parts = {}; cs.querySelectorAll('.eaP').forEach(g => (parts[g.dataset.p] = parts[g.dataset.p] || []).push(g));
  const org = k => (parts[k][0].dataset.o || '0 0').split(' ').map(Number);
  const Z = () => ({x:0, y:0, r:0, sx:1, sy:1, op:1, p:{}});
  const K = [[0, Z()]]; let last = K[0][1];
  for(const [t, q] of keys){ const nq = {x:last.x, y:last.y, r:last.r, sx:last.sx, sy:last.sy, op:last.op, e:q.e, p:{}};
    for(const [k, v] of Object.entries(last.p)) nq.p[k] = Object.assign({}, v);
    for(const k of ['x', 'y', 'r', 'sx', 'sy', 'op']) if(q[k] != null) nq[k] = q[k];
    if(q.p) for(const [k, v] of Object.entries(q.p)) nq.p[k] = Object.assign({r:0, x:0, y:0, op:1}, nq.p[k] || {}, v);
    K.push([t, nq]); last = nq; }
  const api = {hold, svg:cs, r, parts, pt:k => ancIn(cs, k), done:false};
  const ovl = () => { const ov = document.getElementById('overlay'); return ov && getComputedStyle(ov).display !== 'none'; };
  tw(ms, (p, msE) => { const t = p * ms; let i = 0; while(i < K.length - 2 && t > K[i + 1][0]) i++;
      const [ta, a] = K[i], [tb, b] = K[Math.min(i + 1, K.length - 1)], f0 = tb > ta ? seg(t, ta, tb) : 1, f = b.e === 'i' ? ei(f0) : b.e === 'o' ? eo(f0) : ease(f0);
      const L1 = k => a[k] + (b[k] - a[k]) * f;
      cs.style.transform = `translate(${n(L1('x'))}px,${n(L1('y'))}px) rotate(${n(L1('r'))}deg) scale(${L1('sx').toFixed(3)},${L1('sy').toFixed(3)})`;
      hold.style.opacity = ovl() ? 0 : n(L1('op'));
      for(const k of new Set([...Object.keys(a.p), ...Object.keys(b.p)])){ if(!parts[k]) continue; const P0 = a.p[k] || {r:0, x:0, y:0, op:1}, P1 = b.p[k] || {r:0, x:0, y:0, op:1}, O = org(k);
        const v = {r:P0.r + (P1.r - P0.r) * f, x:P0.x + (P1.x - P0.x) * f, y:P0.y + (P1.y - P0.y) * f, op:P0.op + (P1.op - P0.op) * f};
        for(const g of parts[k]){ g.setAttribute('transform', `translate(${n(v.x)} ${n(v.y)}) rotate(${n(v.r)} ${O[0]} ${O[1]})`); g.style.opacity = n(Math.max(0, v.op)); } }
      if(o.frame) try { o.frame(t, api); } catch(x){} },
    () => { api.done = true; hold.remove(); if(sp && !o.keepHidden) sp.style.visibility = ''; if(o.done) try { o.done(api); } catch(x){} });
  return api;
}
/* Zifferblatt in Keile zerlegen: Kopien des Teils mit Keil-Clip, fliegen nach außen */
function shatter(api, part, cx, cy, Rr, N, t0, ms){
  const gs = api.parts[part]; if(!gs) return; const g = gs[0], par = g.parentNode, uid = 'cs' + Math.random().toString(36).slice(2, 8), NSv = 'http://www.w3.org/2000/svg';
  let defs = api.svg.querySelector('defs'); if(!defs){ defs = document.createElementNS(NSv, 'defs'); api.svg.prepend(defs); }
  const W = [];
  for(let i = 0; i < N; i++){ const a0 = i / N * Math.PI * 2 + R(-.1, .1), a1 = (i + 1) / N * Math.PI * 2, rr = Rr * 1.6;
    const cp = document.createElementNS(NSv, 'clipPath'); cp.id = uid + i; cp.innerHTML = `<path d="M${cx} ${cy} L${n(cx + Math.cos(a0) * rr)} ${n(cy + Math.sin(a0) * rr)} L${n(cx + Math.cos((a0 + a1) / 2) * rr * 1.1)} ${n(cy + Math.sin((a0 + a1) / 2) * rr * 1.1)} L${n(cx + Math.cos(a1) * rr)} ${n(cy + Math.sin(a1) * rr)}Z"/>`; defs.appendChild(cp);
    const w = document.createElementNS(NSv, 'g'); w.setAttribute('clip-path', `url(#${cp.id})`); const inner = document.createElementNS(NSv, 'g'); inner.innerHTML = g.innerHTML; w.appendChild(inner);
    const wrap = document.createElementNS(NSv, 'g'); wrap.appendChild(w); wrap.style.opacity = 0; par.appendChild(wrap);
    const am = (a0 + a1) / 2; W.push({wrap, dx:Math.cos(am) * R(40, 80), dy:Math.sin(am) * R(30, 60) - R(20, 50), rot:R(-260, 260)}); }
  later(t0, () => { g.style.visibility = 'hidden'; W.forEach(q => q.wrap.style.opacity = 1);
    tw(ms, p => { for(const q of W){ const x = q.dx * eo(p), y = q.dy * eo(p) + 160 * p * p; q.wrap.setAttribute('transform', `translate(${n(x)} ${n(y)}) rotate(${n(q.rot * p)} ${cx} ${cy})`); q.wrap.style.opacity = n(1 - seg(p, .6, 1)); } }); });
}
const figToScr = (api, x, y) => { const vb = (api.svg.getAttribute('viewBox') || '0 0 100 100').split(/[ ,]+/).map(Number), k = api.r.width / vb[2]; return [api.r.x + (x - vb[0]) * k, api.r.y + (y - vb[1]) * k]; };
const gearsOut = (x, y, k = 1, cols = BR.concat(CU[1]), delay = 0) => burst(x, y, {n:Math.round(9 * k), cols, shape:['gear', 'gear', 'spark'], spd:70 * k, dir:-90, spread:220, grav:200, size:5 * k, life:900, spin:1.2}, delay);
const puffs = (x, y, k = 1, delay = 0, cols = ST) => burst(x, y, {n:Math.round(8 * k), cols, shape:'puff', spd:36 * k, dir:-90, spread:140, grav:-50, size:6 * k, life:900, spin:0, drag:1.4}, delay);

const DIE = {};
/* Zwilling: Feder schnappt, Brustzahnrad und Kopf springen heraus, Beine knicken weg */
DIE.twin = e => { const tick = e.elk === 'tick';
  const api = rig(e, 1200, [[90, {x:3, p:{gear:{r:300}, hands:{r:400}}}], [150, {x:-3, r:-2}],
    [420, {y:8, r:tick ? 6 : -6, sy:.9, p:{gear:{x:-50, y:-110, r:900}, head:{y:-46, r:-30}, arm:{r:tick ? 60 : -40}, back:{r:-40}, legF:{r:24}, legB:{r:-20}, hands:{r:900}}, e:'o'}],
    [820, {y:26, r:tick ? 10 : -10, sx:1.05, sy:.74, p:{gear:{x:-80, y:120, r:1500, op:0}, head:{y:60, x:-14, r:-110}, arm:{r:tick ? 90 : -70}, legF:{r:40}, legB:{r:-36}}, e:'i'}],
    [1200, {y:30, sy:.72, op:0}]]);
  if(!api) return; S3('dieTw'); later(140, () => sx('spring'));
  later(150, () => { const c0 = figToScr(api, 78, 106); gearsOut(c0[0], c0[1], 1.1, (tick ? CU : AG).concat(BR[1])); flash(c0[0], c0[1], '#fff4c0', 30, 0, .5); later(120, () => puffs(c0[0], c0[1] - 20, .7)); }); };
/* Great Clock: Zeiger rasen, Zifferblatt zerspringt, Glocke und Pendel fallen, Gehäuse sackt */
DIE.clock = e => {
  const api = rig(e, 1300, [[80, {x:-4, r:-1.2, p:{min:{r:-540}, hour:{r:-260}, pend:{r:30}}}], [160, {x:4, r:1.2, p:{pend:{r:-40}}}], [260, {x:-3, p:{min:{r:-1080}, hour:{r:-520}, pend:{r:24}}}],
    [700, {y:10, sy:.92, p:{bell:{y:60, x:20, r:60, op:.8}, pend:{y:30, r:-60, op:.6}}, e:'i'}], [1000, {y:24, sx:1.04, sy:.82, op:.8, p:{bell:{y:150, x:30, r:120, op:0}, pend:{y:70, op:0}}, e:'i'}], [1300, {y:30, sy:.8, op:0}]]);
  if(!api) return; S3('dieClock'); later(300, () => sx('shatter'));
  shatter(api, 'dial', 88, 60, 35, 8, 300, 900);
  later(300, () => { const c0 = figToScr(api, 88, 60); flash(c0[0], c0[1], '#fff4c0', 50, 0, .55); burst(c0[0], c0[1], {n:12, cols:['#fffaf0', '#ecdcb8', '#e0a845'], shape:['shard', 'chip'], spd:80, size:4.4, grav:180, life:800}); gearsOut(c0[0], c0[1] + 50, .9);
    for(let i = 0; i < 2; i++) ring(c0[0], c0[1], '#ffd860', 50 + i * 20, i * 140, 3); shake(4, 240); }); };
/* Marionettist: Fäden reißen, Kreuz fällt, Glied für Glied sackt er zusammen */
DIE.mario = e => { const sv = sprSvg(e), eyes = [0, 1, 2, 3].map(i => ancIn(sv, 's' + i)).filter(Boolean);
  const api = rig(e, 1400, [[110, {y:-4, p:{cross:{y:-10, r:-6}}}], [300, {y:2, p:{cross:{y:40, r:30, op:.9}, head:{r:-26}, arm:{r:-60}, back:{r:34}}, e:'i'}],
    [560, {y:22, r:-5, sy:.9, p:{cross:{y:160, x:16, r:80, op:0}, head:{r:-40}, arm:{r:-84}, back:{r:52}, legF:{r:22}, legB:{r:-18}}, e:'i'}],
    [900, {y:52, r:-9, sx:1.04, sy:.76, p:{head:{r:-52, y:6}, legF:{r:38}, legB:{r:-34}}, e:'i'}], [1150, {y:54, r:-10, sy:.75}], [1400, {op:0}]]);
  if(!api) return; S3('snap'); later(140, () => S3('dieMr'));
  eyes.forEach(([x, y], i) => { later(i * 25, () => { flash(x, y, '#fff6c8', 14, 0, .7); burst(x, y, {n:5, cols:TH, shape:'spark', spd:46, size:3, grav:160, life:520}); }); });
  fx(900, p => { let s = ''; eyes.forEach(([x, y], i) => { const f = seg(p, i * .03, .7 + i * .03), yy = y + 200 * f * f, op = 1 - f; if(f <= 0 || f >= 1) return;
      s += `<path d="M${n(x)} ${n(yy - 60 * (1 - f) - 10)} Q${n(x + 8 * Math.sin(p * 9 + i))} ${n(yy - 20)} ${n(x - 4)} ${n(yy)}" stroke="${OL}" stroke-width="2.6" fill="none" opacity="${n(.6 * op)}"/><path d="M${n(x)} ${n(yy - 60 * (1 - f) - 10)} Q${n(x + 8 * Math.sin(p * 9 + i))} ${n(yy - 20)} ${n(x - 4)} ${n(yy)}" stroke="#ffe48a" stroke-width="1.2" fill="none" opacity="${n(op)}"/>`; }); return s; });
  later(880, () => { const c0 = figToScr(api, 92, 240); burst(c0[0], c0[1], {n:8, cols:['#c8bca8', '#a89a88'], shape:'puff', spd:30, dir:-90, spread:160, grav:-20, size:5, life:700, spin:0}); sx('thud'); }); };
/* Arm des Bosses: bricht je Art auseinander (Phase 1: danach bleibt der Neubau-Schatten) */
DIE.arm = (e, o = {}) => { const kind = (e.elk || '').slice(3);
  const tool = kind === 'saw' ? {tool:{r:-20}, blade:{x:160, y:40, r:-1400, op:0}} : kind === 'cannon' ? {tool:{y:90, x:-20, r:-70, op:0}} : kind === 'grabber' ? {tool:{y:96, r:40, op:0}, jawU:{r:40}, jawL:{r:-40}} : {tool:{r:-30, y:60, op:0}};
  const api = rig(e, o.ms || 1000, [[80, {x:-3, p:{fore:{r:10}, tool:{r:kind === 'repair' ? 20 : 6}}}], [160, {x:3, p:{fore:{r:-6}, tool:{r:kind === 'repair' ? -20 : 0}}}],
    [520, {y:6, p:Object.assign({arm:{r:18}, fore:{r:56}}, tool), e:'i'}], [800, {y:14, sy:.9, p:{arm:{r:30}, fore:{r:80}}, e:'i'}], [o.ms || 1000, {op:0}]]);
  if(!api) return; if(!o.quiet){ sx('break'); if(kind === 'saw') later(160, () => S3('saw')); }
  later(150, () => { const j = figToScr(api, 84, 98); burst(j[0], j[1], {n:8, cols:SP, shape:'spark', spd:60, size:3.4, grav:160, life:500}); puffs(j[0], j[1], .7, 60, ['#6a6a70', '#9a9aa0', '#3a3a40']);
    const t = figToScr(api, 48, 62); if(kind === 'cannon') flash(t[0], t[1], '#ffb040', 24, 0, .5); if(kind === 'repair') burst(t[0], t[1], {n:8, cols:['#bff4ff', '#fff'], shape:'spark', spd:50, size:3, grav:80, life:420}); gearsOut(j[0], j[1], .6); }); };
/* Boss-Finale: Thron rüttelt, Gnom schießt mit Rauchfahne davon, der Thron kippt nach hinten weg */
DIE.boss = e => {
  const api = rig(e, 1900, [[100, {x:-4, r:-1}], [200, {x:4, r:1}], [300, {x:-4, r:-1, p:{head:{r:14}}}], [420, {x:2, r:0}],
    [460, {p:{gnome:{y:-30, x:6, r:-10}}}], [1300, {p:{gnome:{y:-300, x:170, r:540, op:.9}}, e:'o'}],
    [900, {x:20, r:10, p:{dome:{op:0}}}], [1500, {x:36, y:26, r:56, op:.9, e:'i'}], [1900, {x:44, y:40, r:66, op:0}]], {origin:'85% 100%', frame:(t, api) => {
      if(t > 460 && t < 1300 && !api._g){ api._g = 1; } if(t > 470 && t < 1250 && (api._last || 0) + 40 < t){ api._last = t; const g = api.pt('mouth'); if(g) burst(g[0] + 6, g[1] + 20, {n:2, cols:['#5a5258', '#8a8288', '#c8ccd8'], shape:'puff', spd:10, dir:90, spread:60, grav:-20, size:6, life:700, spin:0, drag:1}); } }});
  if(!api) return; S3('dieBoss'); later(440, () => { sx('whee'); S3('laugh'); }); later(820, () => sx('creak'));
  const b = api.r; for(let i = 0; i < 5; i++) later(i * 110, () => { const x = b.x + b.width * (.2 + (i * 37 % 60) / 100), y = b.y + b.height * (.3 + (i * 23 % 40) / 100); flash(x, y, '#ffb050', 40, 0, .45); burst(x, y, {n:8, cols:i % 2 ? FIRE : BR, shape:['plate', 'spark', 'gear'], spd:60, size:5, grav:160, life:700}); });
  later(1400, () => { puffs(b.x + b.width * .7, b.y + b.height * .95, 1.4); shake(6, 360); }); shake(5, 500); };
/* Dreadnought: Druck steigt, Kessel platzt – Schornstein und Kopf fliegen, Panzer sackt in Dampf zusammen */
DIE.dread = e => {
  const api = rig(e, 1400, [[80, {x:-2, p:{needle:{r:120}, chim:{y:-3}}}], [160, {x:2, p:{needle:{r:60}, chim:{y:0}}}], [240, {x:-3, p:{needle:{r:300}, chim:{y:-5}}}], [330, {x:3, sx:1.03, p:{needle:{r:420}}}], [420, {x:0, sx:1.06, sy:1.03}],
    [520, {y:-4, sx:1, sy:1, p:{chim:{y:-150, x:30, r:160}, head:{y:-80, x:-10, r:-50}, arm:{y:30, x:-20, r:-40}, back:{y:20, r:30}, needle:{r:900}}, e:'o'}],
    [950, {y:22, sy:.8, sx:1.06, p:{chim:{y:120, x:60, r:340, op:0}, head:{y:110, x:-30, r:-160, op:.4}, arm:{y:70, x:-30, r:-70}, back:{y:60, r:60}, legF:{r:16}, legB:{r:-14}}, e:'i'}], [1400, {y:28, sy:.76, op:0}]]);
  if(!api) return; CS('hiss'); later(430, () => sx('burst'));
  later(440, () => { const c0 = figToScr(api, 94, 110), b = api.r; flash(c0[0], c0[1], '#ffd8a0', 90, 0, .6); ring(c0[0], c0[1], '#eef0f4', 110, 0, 5); shake(9, 420);
    burst(c0[0], c0[1], {n:16, cols:['#a4aab8', '#7a8090', '#e0a845', '#c8703a'], shape:['plate', 'rivet', 'gear', 'chip'], spd:110, size:5, grav:200, life:900});
    for(let i = 0; i < 4; i++) puffs(b.x + b.width * (.2 + i * .2), b.y + b.height * (.3 + (i % 2) * .3), 1.5, i * 70); }); };
/* Grimhorn: Vorderbeine knicken ein, das Mammut sinkt nach vorn auf die Knie und zur Seite */
DIE.mammoth = e => {
  const api = rig(e, 1500, [[160, {x:-4, r:-3, p:{head:{r:-10}, trunk:{r:-14}}}], [480, {y:16, r:-8, p:{legF:{r:-50, y:-6}, legF2:{r:-44, y:-6}, head:{r:-22}, trunk:{r:-24}}, e:'i'}],
    [800, {y:30, r:-5, sy:.92, p:{legF:{r:-70, y:-10}, legF2:{r:-60, y:-10}, legB:{r:30}, legB2:{r:26}, head:{r:-30, y:8}, trunk:{r:-30}}, e:'i'}], [1150, {y:34, r:-4, sy:.9}], [1500, {op:0}]]);
  if(!api) return; SN('roar'); later(480, () => sx('stomp')); later(800, () => sx('stomp'));
  later(470, () => { const b = api.r; burst(b.x + b.width * .35, b.y + b.height * .95, {n:12, cols:SNOW.concat(['#a89a88']), shape:'puff', spd:50, dir:-90, spread:160, grav:-10, size:6, life:900, spin:0}); shake(5, 300); });
  later(790, () => { const b = api.r; puffs(b.x + b.width * .6, b.y + b.height * .95, 1.2, 0, SNOW); }); };
/* Reiter: im Sattel getroffen fällt er rückwärts herunter, zu Fuß kippt er nach vorn */
DIE.rider = (e, o = {}) => { const mt = o.mounted;
  const api = mt ? rig(e, 1200, [[120, {y:-6, r:-10, p:{arm:{r:-50}, shield:{r:20}}}], [700, {x:80, y:120, r:120, p:{arm:{r:-90}, shield:{r:40, y:20}, head:{r:20}}, e:'i'}], [1200, {x:90, y:130, r:130, op:0}]], {origin:'50% 80%'})
    : rig(e, 1200, [[120, {x:4, r:4, p:{head:{r:10}}}], [500, {y:10, r:-12, p:{arm:{r:-40}, shield:{y:30, x:-10, r:-30}, head:{r:-16}}, e:'i'}], [800, {y:18, r:-70, sy:.95, p:{shield:{y:50, x:-20, r:-60}}, e:'i'}], [1200, {op:0}]], {origin:'30% 100%'});
  if(!api) return; S3('klonk'); later(mt ? 700 : 800, () => { sx('thud'); const b = api.r; puffs(b.x + b.width * (mt ? 1 : .2), b.y + b.height, .8, 0, ['#e8e4dc', '#c8c0b0']); }); };

function dieKey(e){ const k = e.elk || ''; if(k === 'tick' || k === 'tock') return 'twin'; if(k === 'greatclock') return 'clock'; if(k === 'marionettist') return 'mario';
  if(/^arm(saw|cannon|grabber|repair)$/.test(k)) return 'arm'; if(k === 'gearheart') return 'boss'; if(k === 'juggernaut') return 'dread'; if(k === 'grimhorn') return 'mammoth'; if(k === 'grimrider') return 'rider'; return null; }
window.CIT3_DIE = true;   // ersetzt p3Die/bossDie und die alten Ganzkörper-Tode (citadel_p3/boss/elites fragen das ab)
let DYSND = 0;
{ const _ke = killEnemy;
  killEnemy = function(e){
    const was = !e || e.dead; let key = null, pre = {};
    try { if(!was && !off() && e.el && !PREVIEW) key = dieKey(e);
      if(key === 'boss') pre.L = (S.enemies || []).filter(o => o !== e && !o.dead && (/^arm/.test(o.elk || '') || o.elk === 'gearcore'));
      if(key === 'mammoth'){ const rd = (S.enemies || []).find(o => o.elk === 'grimrider' && !o.dead && o.elv && o.elv.mnt); if(rd && rd.el) pre.rd = [rd, rd.el.getBoundingClientRect()]; }
      if(key === 'rider') pre.mounted = !!(e.elv && e.elv.mnt); } catch(x){ key = null; }
    if(key) DYSND++;
    let r; try { r = _ke.apply(this, arguments); } finally { if(key) DYSND--; }
    try { if(key && e.dead && !e.regrowIn){ DIE[key](e, pre);
        if(key === 'boss') (pre.L || []).forEach((o, i) => later(120 + i * 90, () => { if(o.elk === 'gearcore'){ const api = rig(o, 900, [[300, {y:8, p:{}}], [900, {y:20, sy:.8, op:0}]]); const b = api && api.r; if(b){ flash(b.x + b.width / 2, b.y + b.height / 2, '#ffd060', 50, 0, .5); puffs(b.x + b.width / 2, b.y + b.height * .4, 1); } }
          else DIE.arm(o, {quiet:i > 0, ms:900}); }));
        if(key === 'mammoth' && pre.rd) riderJump(pre.rd[0], pre.rd[1]); } } catch(x){ console.error('cit3 die', x); }
    return r; }; }
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(nm){ if(nm === 'death' && DYSND > 0) return; return _sfx.apply(this, arguments); }; }
/* Reiter springt vom fallenden Mammut auf seinen eigenen Platz */
function riderJump(rd, from){ if(!rd || !rd.el || off()) return;
  requestAnimationFrame(() => { try { const k = (typeof stageScale === 'function' ? stageScale() : 1) || 1, to = rd.el.getBoundingClientRect(), dx = (from.x - to.x) / k, dy = (from.y - to.y) / k;
    rd.el.animate([{translate:`${n(dx)}px ${n(dy)}px`, rotate:'0deg'}, {translate:`${n(dx * .5)}px ${n(Math.min(dy, 0) * .5 - 90)}px`, rotate:'-14deg', offset:.45}, {translate:'0px 0px', rotate:'0deg'}], {duration:620 / spd(), easing:'cubic-bezier(.3,.4,.5,1)'});
    later(600, () => { sx('thud'); const b = box(rd); if(b) puffs(b.cx, b.bot - 4, .8, 0, SNOW); }); } catch(x){} }); }

/* ---------- Boss-Phasen: Schweißfunken + Dome steigt (P2), Dome zerspringt + Reparaturarm reißt ab (P3) ---------- */
try { const PH = BOSS_PHASES.b_gearheart;
  const _p2 = PH[2].enter; PH[2].enter = async function(b){
    if(!off()) try { for(const o of (S.enemies || [])) if(/^arm/.test(o.elk || '') && !o.dead){ const j = ancPt(o, 'tip'), q = box(o); if(!q) continue; const J = L.figPt(o, 84, 98, 'arm');
        for(let i = 0; i < 4; i++) later(i * 90, () => { flash(J[0], J[1], '#ffb04a', 22, 0, .6); burst(J[0], J[1], {n:6, cols:['#ffb04a', '#fff2b0', '#bff4ff'], shape:'spark', spd:50, size:3, grav:140, life:420}); }); }
      laughPose(S.enemies.find(o => o.elk === 'gearheart'), 700); } catch(x){}
    const r = await _p2.apply(this, arguments);
    if(!off()) try { const bd = S.enemies.find(o => o.elk === 'gearheart'), g = partEl(bd, 'dome')[0];
      if(g){ g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%'; g.animate([{transform:'scale(.15,.05)', opacity:0}, {transform:'scale(1.06,1.04)', opacity:1, offset:.7}, {transform:'none', opacity:1}], {duration:620 / spd(), easing:'ease-out'}); S3('dome');
        const b = box(bd); if(b) later(380, () => { ring(b.cx, b.y + b.h * .5, '#9ae8f0', b.w * .6, 0, 3); burst(b.cx, b.y + b.h * .2, {n:10, cols:CYAN, shape:'spark', spd:40, size:3, grav:40, life:520}); }); } } catch(x){}
    return r; };
  const _p3 = PH[3].enter; PH[3].enter = async function(b){
    if(!off()) try { const bd = b || S.enemies.find(o => o.elk === 'gearheart'), q = box(bd);
      if(q){ sx('shatter'); flash(q.cx, q.y + q.h * .45, '#c8fff4', q.w * .7, 0, .45);
        for(let i = 0; i < 14; i++){ const a = Math.PI * (1.05 + i / 13 * .9), x = q.cx + Math.cos(a) * q.w * .46, y = q.y + q.h * .78 + Math.sin(a) * q.h * .72;
          burst(x, y, {n:2, cols:CYAN, shape:'shard', spd:60, dir:a * 180 / Math.PI, spread:50, grav:260, size:6, life:900}); } }
      const rp = S.enemies.find(o => o.elk === 'armrepair' && !o.dead);
      if(rp){ const api = rig(rp, 900, [[120, {x:-4, r:-4}], [900, {x:240, y:-260, r:420, op:0, e:'i'}]], {origin:'50% 60%', frame:(t, api) => { if((api._l || 0) + 60 < t){ api._l = t; const p = api.pt('arm'); if(p) burst(p[0], p[1], {n:2, cols:['#5a5258', '#8a8288'], shape:'puff', spd:10, dir:90, spread:60, grav:-20, size:5, life:600, spin:0}); } }});
        if(api){ later(60, () => { const p = api.pt('arm'); if(p){ burst(p[0], p[1], {n:10, cols:SP.concat(['#5ab86a']), shape:['spark', 'plate'], spd:70, size:4, grav:180, life:600}); } }); } }
      if(bd) later(200, () => laughPose(bd, 900, 1.4)); } catch(x){ console.error('p3 fx', x); }
    return _p3.apply(this, arguments); };
} catch(x){ console.error('cit3 phases', x); }
})();
