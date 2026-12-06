/* ===== CITADEL PHASE 3 (06.12., Umbau 07.12.): Angriffs- und Todes-Animationen der Citadel-Elites, des Bosses und der Berge-Elite Grimhorn =====
   Rahmen: eliteatk.js (EATK / EATK_LIB). Die Figuren (eart/elite/citadel.js, mountain.js) haben herausgelöste Teile (EBA.pv):
   Twins arm/back/head/hands/gear/legF/legB · Great Clock pend/bell/dial/min/hour · Marionettist cross/arm/back/head/legF/legB ·
   Gearheart gnome>head/arm, lever, lever2, dome · Arme arm>fore>tool (+ blade, jawU/jawL/jawT) · Dreadnought arm/back/head/chim/needle/legF/legB ·
   Grimhorn head>trunk, legF/legB/legF2/legB2 · Reiter arm>spear, horn, head, shield. Ankerpunkte (.ebaAnc) in den Teilen geben Start-/Trefferpunkte.
   - Jede Absicht hat eine eigene Bewegung + Treffer im Thema + Klang. Zeitplan wie eliteatk (Ausholen 0–60 ms, Treffer 130 ms) – Kampftempo unverändert.
   - Tod: die Figur wird als Kopie über das Kampffeld gelegt (Original-Sprite unsichtbar) und zerlegt sich dort Teil für Teil (rig).
     Twins: Zahnräder springen heraus · Clock: Zifferblatt zerspringt · Marionettist: Fäden reißen, er sackt zusammen ·
     Boss: Arm bricht je Art, Phase 2 Dome steigt, Phase 3 Dome zerspringt + Reparaturarm reißt ab, Finale Thron kippt, Gnom fliegt mit Rauch davon ·
     Dreadnought: Kessel platzt · Grimhorn: Mammut sinkt, Reiter springt ab (oder fällt herunter).
   Rein optisch (Koop-sicher): liest nur S, schreibt nie in den Spielzustand; Math.random nur für Partikel. */
(() => {
const L = window.EATK_LIB, A = window.EATK; if(!L || !A) return;
const {pose, fx, burst, flash, ring, wave, box, proj, shake, later, tw, impact, figPt, SH, E, seg, cl, n, R, rad, OL} = L;
const off = () => { try { return typeof gxOff === 'function' ? gxOff() : !!PREVIEW; } catch(x){ return true; } };
const spd = () => (typeof OPT !== 'undefined' && OPT.speed) || 1;
const sprSvg = u => u && u.el && (u.el.querySelector('.sprite > svg') || u.el.querySelector('.sprite svg'));
const ancIn = (root, k) => { const a = root && root.querySelector(`.ebaAnc[data-k="${k}"]`); if(!a) return null; const r = a.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const ancPt = (u, k) => ancIn(sprSvg(u), k);
const heroes = () => L.heroes();
const chest = h => { const b = box(h); return b ? [b.cx, b.y + b.h * .45] : null; };
const ease = E.io, eo = E.o, ei = E.i;
const BR = ['#ffe8a0', '#e0a845', '#a8702c'], CU = ['#f8b080', '#d0703e', '#8a4224'], AG = ['#f4f6fa', '#b8bec8', '#6a7080'];
const ST = ['#eef0f4', '#c8ccd8', '#a8acb8'], SP = ['#ffd860', '#ffa030', '#fff4c0'], TH = ['#ffe48a', '#e8b440', '#fff6c8'], FIRE = ['#ffd060', '#ff7a2a', '#e8402a'];
const SNOW = ['#eef6ff', '#bcd4ea', '#8a9ab0'], CYAN = ['#c8fff4', '#4ac8d8', '#ffffff'];

/* ---------- zusätzliche Partikel-Formen ---------- */
const gearD = (r, k = 8) => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, p = (rr, aa) => `${n(Math.cos(aa) * rr)} ${n(Math.sin(aa) * rr)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r * 1.3, a - w * .35)}L${p(r * 1.3, a + w * .35)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
SH.gear = (s, c) => `<path d="${gearD(s)}" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><circle r="${n(s * .38)}" fill="#2a1a10"/>`;
SH.note = (s, c) => `<ellipse cx="${n(-s * .3)}" cy="${n(s * .7)}" rx="${n(s * .62)}" ry="${n(s * .46)}" fill="${c}" stroke="${OL}" stroke-width="1"/><path d="M${n(s * .28)} ${n(s * .7)} L${n(s * .28)} ${n(-s * 1.1)} L${n(s * .9)} ${n(-s * .6)}" stroke="${OL}" stroke-width="${n(Math.max(1, s * .28))}" fill="none" stroke-linecap="round"/>`;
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
    case 'tick': tone(900, .05, 'triangle', .06); noise(.03, 'bandpass', 2400, 3, .06, .001, .03); break;                                   // Degen-Ticken
    case 'spring': tone(170, .34, 'triangle', .11, 0, 480); tone(240, .28, 'sine', .05, .06, 160); noise(.05, 'bandpass', 1600, 3, .06, .001, .05); break;   // Feder springt
    case 'swish': noise(.26, 'bandpass', 420, 1.6, .12, .03, .22, 0, 1300); break;                                                    // Pendel/Stoßzahn-Schwung
    case 'cogs': for(let i = 0; i < 4; i++){ noise(.04, 'bandpass', 1500 + i * 120, 4, .09, .001, .04, i * .05); tone(330 - i * 20, .06, 'triangle', .04, i * .05); } break;
    case 'shatter': noise(.3, 'bandpass', 2200, 1.2, .16, .002, .28); [980, 1240, 1120].forEach((f, i) => tone(f, .25, 'sine', .035, .03 + i * .06, f * .96)); tone(90, .3, 'sine', .16, 0, 50); break;
    case 'burst': tone(70, .7, 'sine', .34, 0, 32); noise(.9, 'lowpass', 900, .7, .3, .004, .8); noise(.8, 'bandpass', 2000, .8, .14, .05, .7, .08); break;   // Kessel platzt
    case 'stomp': tone(62, .3, 'sine', .3, 0, 38); noise(.22, 'lowpass', 420, 1, .2, .002, .2); break;
    case 'thud': tone(110, .2, 'sine', .2, 0, 60); noise(.12, 'lowpass', 600, 1, .12, .002, .1); break;
    case 'chain': for(let i = 0; i < 5; i++) noise(.035, 'bandpass', 1900 + (i % 2) * 300, 5, .08, .001, .035, i * .04); break;
    case 'break': noise(.18, 'bandpass', 1400, 2.5, .2, .001, .16); tone(240, .25, 'square', .05, 0, 120); tone(80, .3, 'sine', .18, .02, 45); break;
    case 'creak': tone(95, .6, 'sawtooth', .06, 0, 62); noise(.5, 'bandpass', 500, 4, .08, .05, .45); break;
    case 'whee': tone(380, .7, 'triangle', .07, 0, 760); noise(.6, 'highpass', 2400, .8, .06, .05, .55); break;       // Gnom fliegt davon (Dampfpfeife, leise)
    case 'rumble': tone(52, .5, 'sine', .3, 0, 34); noise(.5, 'lowpass', 300, 1, .2, .02, .45); break;
    case 'zap': for(let i = 0; i < 4; i++) noise(.03, 'bandpass', 1700, 2, .07, .001, .03, i * .07); tone(160, .3, 'sawtooth', .04, 0, 220); break;
    case 'whoosh': noise(.4, 'bandpass', 300, 1.2, .14, .05, .34, 0, 900); break;
  }
}

/* ---------- Bausteine ---------- */
/* Spur eines Teil-Punkts (z. B. Pendelgewicht) für ms */
function trail(e, part, fx_, fy, col, ms = 320, w = 8){ let pts = [];
  fx(ms, p => { if(p < .15 || p > .7){ if(p > .7 && pts.length < 2) return ''; } else pts.push(figPt(e, fx_, fy, part)); if(pts.length < 2) return '';
    const d = 'M' + pts.map(q => `${n(q[0])} ${n(q[1])}`).join(' L'), op = 1 - seg(p, .5, 1);
    return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${n(.22 * op)}"/><path d="${d}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="${n(.4 * op)}"/>`; }); }
/* drehendes Zahnrad-Geschoss */
function gearShot(A0, B, ms, o = {}, delay = 0){ const s = o.size || 6, c = o.col || BR[1], arc = o.arc || 30;
  fx(ms, p => { const q = p, x = A0[0] + (B[0] - A0[0]) * q, y = A0[1] + (B[1] - A0[1]) * q - Math.sin(q * Math.PI) * arc;
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(p * 900)})">${SH.gear(s, c)}</g>`; }, delay); }
/* Dampfstrahl (Kegel aus Wolken) von A nach B */
function steamJet(A0, B, ms, o = {}, delay = 0){ const N = o.n || 9, w = o.w || 30, cols = o.cols || ST;
  const P = Array.from({length:N}, (_, i) => ({f:i / N, dy:R(-1, 1), s:R(.7, 1.2), c:cols[i % cols.length]}));
  fx(ms, p => { let s = ''; for(const q of P){ const f = seg(p, q.f * .45, q.f * .45 + .55); if(f <= 0 || f >= 1) continue; const k = eo(f);
      const x = A0[0] + (B[0] - A0[0]) * k, y = A0[1] + (B[1] - A0[1]) * k + q.dy * w * k, r = (4 + w * .45 * k) * q.s;
      s += `<g transform="translate(${n(x)} ${n(y)})" opacity="${n(.9 * (1 - f * f))}">${SH.puff(r * .55, q.c)}</g>`; } return s; }, delay); }
/* Schockwelle als Halbkreis-Bogen (Glockenschlag, Dome-Puls) */
function arcs(x, y, R1, col, ms = 520, k = 3, delay = 0, dir = 180){
  fx(ms, p => { let s = ''; for(let i = 0; i < k; i++){ const f = seg(p, i * .18, .6 + i * .18); if(f <= 0 || f >= 1) continue; const r = 18 + R1 * eo(f), op = 1 - f;
      const a0 = rad(dir - 55), a1 = rad(dir + 55), d = `M${n(x + Math.cos(a0) * r)} ${n(y + Math.sin(a0) * r)} A${n(r)} ${n(r)} 0 0 1 ${n(x + Math.cos(a1) * r)} ${n(y + Math.sin(a1) * r)}`;
      s += `<path d="${d}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${n(.45 * op)}"/><path d="${d}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${n(.9 * op)}"/>`; }
    return s; }, delay); }
/* Teil eines lebenden Sprites ein-/ausblenden (Speer im Flug, Greifer an der Kette) */
const partEl = (u, k) => { const s = sprSvg(u); return s ? [...s.querySelectorAll(`.eaP[data-p="${k}"]`)] : []; };
function hidePart(u, k, ms, delay = 0){ if(off()) return; later(delay, () => { const els = partEl(u, k); els.forEach(g => g.style.opacity = 0); later(ms, () => els.forEach(g => g.style.opacity = '')); }); }
const fn = (f, o = {}) => Object.assign({t:'fn', fn:f}, o);
const big = c => c.last && c.N > 1 ? 1.15 : 1;

/* ======================================================================================
   Gearwork Twins (Tick = Kupfer, Ausfall nach vorn / Tock = Silber, hohe Garde)
   ====================================================================================== */
const twinMoves = tick => { const col = tick ? CU[1] : AG[1], hi = tick ? CU[0] : AG[0], M3 = tick ? CU : AG;
  const thrust = (c, L0 = 56) => tick
    ? pose(c.e, [[60, {x:8, r:4, p:{arm:{r:-28}, back:{r:18}, legF:{r:-10}, head:{r:4}}}], [118, {x:-L0 * big(c), r:-6, p:{arm:{r:16, x:-4}, back:{r:-24}, legF:{r:24}, legB:{r:-16}, head:{r:-6}}}], [220, {x:-L0 * .9, r:-5, p:{arm:{r:12}}}]], 470)
    : pose(c.e, [[60, {x:6, y:-8, r:5, p:{arm:{r:-40}, back:{r:20}, legB:{r:-12}, head:{r:6}}}], [118, {x:-L0 * big(c), y:2, r:-7, p:{arm:{r:72}, back:{r:-20}, legF:{r:20}, legB:{r:-10}, head:{r:-8}}}], [220, {x:-L0 * .9, r:-6, p:{arm:{r:64}}}]], 470);
  const tipTrail = c => { let pts = []; fx(300, p => { if(p > .15 && p < .55){ const a = ancPt(c.e, 'tip'); if(a) pts.push(a); } if(pts.length < 2) return ''; const d = 'M' + pts.map(q => `${n(q[0])} ${n(q[1])}`).join(' L'), op = 1 - seg(p, .45, 1);
    return `<path d="${d}" stroke="${hi}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${n(.3 * op)}"/><path d="${d}" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="${n(.6 * op)}"/>`; }); };
  const IMP = {cols:[hi, col, '#fff4c0'], shape:['gear', 'spark', 'spark'], n:9, spd:48, size:4, slash:'#f4f6fa', clawAng:tick ? 8 : -40, ring:hi,
    extra:(h, b) => { flash(b.cx, b.y + b.h * .42, '#fff', 18, 0, .5); }};
  return {
    pincer:fn(c => { thrust(c); tipTrail(c); sx('tick'); later(90, () => sx('tick')); }, {snd:'atk:dagger', imp:IMP}),
    crossfire:fn(c => { thrust(c, 40); later(70, () => { const a = ancPt(c.e, 'tip'), T = (c.T.length ? c.T : heroes().slice(0, 1)).map(box).filter(Boolean); if(!a || !T.length) return;
        const last = T.sort((p, q) => p.x - q.x)[0]; proj(a, [last.x - 50, last.y + last.h * .45], 70, {kind:'beam', col:hi, size:4}); }); },
      {snd:'atk:spear', imp:Object.assign({}, IMP, {slash:hi, clawAng:0, shape:['spark', 'gear']})}),
    mainspring:fn(c => { pose(c.e, [[120, {y:6, sy:.94, sx:1.04, p:{back:{r:tick ? 40 : -40}, gear:{r:tick ? 360 : -360}, hands:{r:360}}}], [300, {y:2, sy:.98, p:{back:{r:tick ? -10 : 10}, gear:{r:tick ? 720 : -720}, hands:{r:720}}}],
          [480, {y:-6, sy:1.05, p:{gear:{r:tick ? 1080 : -1080}, hands:{r:1080}, arm:{r:tick ? -14 : 14}}}]], 700);
        const b = box(c.e); if(!b) return; S3('ratchet');
        later(180, () => { const g = ancPt(c.e, 'sync') || [b.cx, b.cy]; ring(g[0], g[1], hi, 30, 0, 3); burst(g[0], g[1], {n:8, cols:M3.concat('#fff4c0'), shape:['gear', 'spark'], spd:34, size:3.4, grav:-20, life:520});
          fx(560, p => L.shell(b, p, {kind:'hex', col:hi, n:10})); }); }),
  }; };
A.ticktwin = {moves:twinMoves(true)}; A.tocktwin = {moves:twinMoves(false)};

/* ======================================================================================
   The Great Clock
   ====================================================================================== */
A.greatclock = {moves:{
  pendulumswing:fn(c => {
    pose(c.e, [[70, {x:6, r:3, p:{pend:{r:-34}}}], [125, {x:-34, r:-5, p:{pend:{r:96}, dial:{r:-6}}}], [240, {x:-30, r:-4, p:{pend:{r:78}}}], [400, {x:-6, p:{pend:{r:-22}}}]], 600);
    trail(c.e, 'pend', 88, 160, '#f4e0a0', 360, 12); sx('swish'); },
    {snd:'atk:hammer', imp:{cols:BR.concat('#fff4c0'), shape:['gear', 'chip', 'spark'], n:11, spd:54, size:4.8, shake:4, ring:'#f4e0a0', claws:'#f4e0a0', clawN:1, clawAng:20}}),
  cogspit:fn(c => {
    pose(c.e, [[60, {x:6, r:2, p:{dial:{r:8, y:-3}, min:{r:-180}, hour:{r:-90}}}], [115, {x:-18, r:-3, p:{dial:{r:-10, y:2}, min:{r:-360}, hour:{r:-180}}}], [220, {x:-14, p:{dial:{r:-6}, min:{r:-540}, hour:{r:-260}}}]], 470);
    later(55, () => { const A0 = figPt(c.e, 88, 72, 'dial'), T = c.T.length ? c.T : heroes().slice(0, 1); const main = T[0], b = main && box(main); if(!b) return;
      for(let i = 0; i < 3; i++) gearShot([A0[0] + R(-6, 6), A0[1] + R(-4, 4)], [b.cx + R(-8, 8), b.y + b.h * .42 + R(-8, 8)], 76, {size:5 + i, col:[BR[1], CU[1], AG[1]][i], arc:24 + i * 10}, i * 8);
      for(const h of heroes()) if(!T.includes(h) && Math.abs(heroes().indexOf(h) - heroes().indexOf(main)) === 1){ const q = box(h); if(q) gearShot(A0, [q.cx, q.y + q.h * .5], 96, {size:3.6, col:BR[0], arc:46}); } });
    sx('cogs'); },
    {snd:'atk:hammer', imp:{cols:BR.concat(CU[1]), shape:['gear', 'gear', 'chip'], n:10, spd:46, size:4.4, grav:180, ring:'#c8a050'}}),
  chime:fn(c => {
    pose(c.e, [[110, {y:2, sy:.98, p:{bell:{r:16}}}], [230, {p:{bell:{r:-14}}}], [350, {p:{bell:{r:10}}}], [470, {p:{bell:{r:-6}}}]], 640);
    const a = ancPt(c.e, 'bellc'), b = box(c.e); if(!a || !b) return;
    for(let i = 0; i < 3; i++) later(i * 120, () => { burst(a[0], a[1] - 6, {n:2, cols:['#ffd860', '#fff4c0'], shape:'note', spd:30, dir:-90, spread:120, grav:-70, size:6, life:900, spin:.1, drag:1}); ring(a[0], a[1], '#ffe08a', 22 + i * 8, 0, 2.2); });
    fx(640, p => L.shell(b, p, {kind:'hex', col:'#c8a050', n:11})); }),
  midnighttoll:fn(c => {
    pose(c.e, [[60, {y:-6, sy:1.03, p:{bell:{r:-30}, min:{r:0}, hour:{r:0}}}], [120, {y:6, sy:.9, sx:1.05, p:{bell:{r:34}}}], [260, {y:2, sy:.97, p:{bell:{r:-22}}}], [420, {p:{bell:{r:12}}}]], 620);
    later(110, () => { const a = ancPt(c.e, 'bellc'), [x0, x1, y] = L.lineX(); if(!a) return; shake(9, 360);
      arcs(a[0], a[1], Math.max(120, a[0] - x0 + 40), '#ffe08a', 620, 4, 0, 180); flash(a[0], a[1], '#fff4c0', 60, 0, .4);
      wave(a[0] - 40, x0, y, 420, {n:12, shape:'note', cols:['#ffd860', '#fff4c0', '#e0a845'], size:5, h:46}); }); },
    {imp:{cols:['#ffe08a', '#fff4c0', '#c8a050'], shape:['note', 'spark'], n:8, spd:40, size:4.6, grav:-40, ring:'#ffe08a', spin:.2}}),
}};
A.greatclock.moves.toll = A.greatclock.moves.midnighttoll;
/* Toll: Glocke holt schon während der Vorwarnung (citClockToll, 500 ms) aus, Zeiger drehen auf Mitternacht */
const tollWind = e => pose(e, [[120, {p:{bell:{r:-18}, min:{r:-120}, hour:{r:-60}}}], [240, {p:{bell:{r:20}, min:{r:-240}, hour:{r:-120}}}], [360, {p:{bell:{r:-24}}}], [470, {p:{bell:{r:26}}}]], 640);

/* ======================================================================================
   The Grand Marionettist
   ====================================================================================== */
let CURTAIN = 0;
A.marionettist = {moves:{
  tangle:fn(c => {
    pose(c.e, [[60, {x:4, r:3, p:{cross:{r:14, y:-4}, arm:{r:-16}}}], [118, {x:-22, r:-4, p:{cross:{r:-26, x:-6, y:2}, arm:{r:22}, head:{r:-6}}}], [300, {x:-18, p:{cross:{r:-20}}}]], 520);
    if(c.k) return; S3('pluck');
    const T = (c.T.length ? c.T : heroes().slice(0, 1)).slice(0, 4);
    fx(520, p => { const a = ancPt(c.e, 'xc'); if(!a) return ''; let s = '';
      T.forEach((h, i) => { const b = box(h); if(!b) return; const B = [b.cx, b.y + b.h * .45], f = eo(seg(p, 0, .24)), tip = [a[0] + (B[0] - a[0]) * f, a[1] + (B[1] - a[1]) * f], op = 1 - seg(p, .78, 1);
        const sag = (1 - f) * 18 + 6, d = `M${n(a[0])} ${n(a[1])} Q${n((a[0] + tip[0]) / 2)} ${n((a[1] + tip[1]) / 2 + sag)} ${n(tip[0])} ${n(tip[1])}`;
        s += `<path d="${d}" stroke="${OL}" stroke-width="3.4" fill="none" opacity="${n(.7 * op)}"/><path d="${d}" stroke="#ffe48a" stroke-width="1.6" fill="none" opacity="${n(op)}"/>`;
        const w = seg(p, .22, .6); if(w > 0){ const rx = b.w * .34, ry = b.h * .12, L0 = 2 * Math.PI * rx * 1.6;
          for(let k = 0; k < 2; k++){ const y = B[1] - 10 + k * 18; s += `<ellipse cx="${n(B[0])}" cy="${n(y)}" rx="${n(rx * (1.5 - w * .5))}" ry="${n(ry)}" fill="none" stroke="${OL}" stroke-width="3" stroke-dasharray="${n(L0 * w)} ${n(L0)}" opacity="${n(.7 * op)}"/>`
            + `<ellipse cx="${n(B[0])}" cy="${n(y)}" rx="${n(rx * (1.5 - w * .5))}" ry="${n(ry)}" fill="none" stroke="#ffe48a" stroke-width="1.5" stroke-dasharray="${n(L0 * w)} ${n(L0)}" opacity="${n(op)}"/>`; } } });
      return s; }); },
    {snd:'atk:wind', imp:{cols:TH, shape:['spark', 'spark', 'chip'], n:8, spd:40, size:3.6, grav:60}}),
  jig:fn(c => {
    pose(c.e, [[40, {y:-12, r:3, p:{legF:{r:-26}, legB:{r:16}, cross:{r:10, y:-6}, arm:{r:-30}, head:{r:6}}}], [118, {x:-50, y:2, r:-7, p:{legF:{r:-62}, legB:{r:12}, cross:{r:-12}, arm:{r:34}, head:{r:-6}}}],
                   [230, {x:-46, y:-8, p:{legF:{r:10}, legB:{r:-22}, cross:{r:12}}}], [330, {x:-30, y:0, p:{legF:{r:-24}, legB:{r:14}, cross:{r:-10}}}], [430, {x:-14, y:-6, p:{legF:{r:12}, legB:{r:-14}}}]], 620);
    S3('pluck'); later(240, () => S3('pluck'));
    later(260, () => { const b = box(c.e); if(b) fx(520, p => L.shell(b, p, {kind:'hex', col:'#d83a3a', n:9})); }); },
    {snd:'atk:dagger', imp:{cols:['#e8404a', '#ffe48a', '#5a0812'], shape:['spark', 'chip'], n:10, spd:50, size:4.2, slash:'#ffe48a', clawAng:-20, shake:2}}),
  curtaincall:fn(c => { const it = c.it || {}, N = Math.max(0, (it.cc || []).filter(([a]) => S.heroes[a] && !S.heroes[a].dead).length), T0 = 380, step = 330;
    const K = [[200, {y:-6, r:6, p:{cross:{r:-24, y:-14}, arm:{r:-30}, head:{r:6}}}], [T0 - 20, {y:-8, r:8, p:{cross:{r:-30, y:-18}}}]];
    for(let i = 0; i < N; i++){ const t = T0 + i * step; K.push([t + 60, {y:-2, r:2, p:{cross:{r:-4, y:-4}, arm:{r:10}}}], [t + 200, {y:-8, r:8, p:{cross:{r:-30, y:-18}, arm:{r:-26}}}]); }
    const tE = T0 + N * step + 120; K.push([tE, {y:0, r:-12, p:{head:{r:-22}, cross:{r:6}, arm:{r:30}}}], [tE + 280, {y:0, r:-12, p:{head:{r:-22}, cross:{r:6}, arm:{r:30}}}]);   // Verbeugung
    pose(c.e, K, tE + 560); CURTAIN = performance.now() + (tE + 200) / spd();
    const b = box(c.e); if(b) later(tE, () => burst(b.cx, b.y + b.h * .2, {n:10, cols:['#e8404a', '#ffe48a', '#fff6c8'], shape:'petal', spd:30, dir:-90, spread:160, grav:60, size:4, life:900, spin:.4, drag:1})); }),
}};
A.marionettist.moves.curtain = A.marionettist.moves.curtaincall;
/* Curtain Call: Treffer der gezogenen Helden als Fadenruck statt Schwert */
{ const _sf = slashFx; slashFx = function(u){
    try { if(CURTAIN > performance.now() && u && u.hero && !off()){ impact(u, {last:true, N:1, k:0}, {cols:['#ffe48a', '#e8404a', '#fff6c8'], shape:['spark', 'chip'], n:9, spd:44, size:4, slash:'#ffe48a', clawAng:-60, ring:'#ffe48a'}, 0); return; } } catch(x){}
    return _sf.apply(this, arguments); }; }

/* ======================================================================================
   Archimedes Gearheart: Thron (Gnom) und Arme
   ====================================================================================== */
const laughPose = (e, ms = 560, k = 1) => pose(e, [[80, {p:{head:{r:10 * k}, arm:{r:-30}}}], [160, {p:{head:{r:-4 * k}}}], [240, {p:{head:{r:12 * k}}}], [320, {p:{head:{r:-2 * k}}}], [400, {p:{head:{r:10 * k}}}]], ms);
const missingSock = () => { const k = ['saw', 'cannon', 'grabber', 'repair'].findIndex(x => { const a = (S.enemies || []).find(o => o.elk === 'arm' + x); return !a || a.dead; }); return k < 0 ? 1 : k; };
A.gearheart = {moves:{
  directing:fn(c => { pose(c.e, [[90, {p:{lever:{r:-38}, arm:{r:-34}, head:{r:8}}}], [200, {p:{lever:{r:-38}, lever2:{r:30}, head:{r:-4}}}], [320, {p:{lever2:{r:30}, head:{r:10}}}], [440, {p:{head:{r:0}}}]], 620);
    S3('laugh'); later(90, () => sx('tick')); later(200, () => sx('tick')); }),
  steamjet:fn(c => { const k = missingSock();
    pose(c.e, [[60, {x:6, r:2, p:{arm:{r:-20}, head:{r:6}}}], [118, {x:-14, r:-2, p:{arm:{r:12}}}], [240, {x:-10}]], 480);
    later(40, () => { const a = ancPt(c.e, 'arm' + k), h = c.T[0] || heroes()[0], B = h && chest(h); if(a && B) steamJet(a, B, 260, {n:10, w:26}); }); CS('steam'); },
    {imp:{cols:ST, shape:'puff', n:8, spd:40, size:5, grav:-40, spin:0}}),
  domepulse:fn(c => { pose(c.e, [[80, {y:-4, sy:1.02}], [140, {y:2, sy:.97}]], 420); S3('dome');
    later(60, () => { const b = box(c.e), [x0] = L.lineX(); if(!b) return; flash(b.cx, b.y + b.h * .5, '#c8fff4', b.w * .7, 0, .35); arcs(b.x + b.w * .2, b.y + b.h * .55, Math.max(140, b.x - x0 + 60), '#9ae8f0', 520, 3, 0, 180); }); },
    {imp:{cols:CYAN, shape:['shard', 'spark'], n:8, spd:44, size:4, grav:40, ring:'#9ae8f0'}}),
  sparkspray:fn(c => { pose(c.e, [[60, {y:-6, sy:1.03, p:{head:{r:12}}}], [118, {y:4, sy:.95, p:{head:{r:-4}}}]], 440); S3('hiss');
    later(40, () => { const a = ancPt(c.e, 'core'); if(!a) return; burst(a[0], a[1], {n:14, cols:SP, shape:'spark', spd:70, dir:-120, spread:90, grav:120, size:4, life:500});
      for(const h of (c.T.length ? c.T : heroes())){ const B = chest(h); if(B) proj(a, B, 90, {kind:'ember', col:'#ffb040', size:5, arc:70}); } }); },
    {snd:'atk:fire', imp:{cols:SP.concat(FIRE), shape:['spark', 'ember'], n:9, spd:44, size:4, grav:80}}),
  flail:fn(c => { pose(c.e, [[60, {x:10, r:3, p:{head:{r:-8}, arm:{r:-40}}}], [118, {x:-70 * big(c), r:-5, sy:.97, p:{head:{r:12}, arm:{r:30}}}], [230, {x:-60, r:-4}]], 500);
    later(110, () => { const b = box(c.e); if(b) burst(b.x + b.w * .2, b.bot - 6, {n:8, cols:ST, shape:'puff', spd:40, dir:-150, spread:60, grav:-30, size:5, life:560, spin:0}); }); },
    {snd:'atk:maul', imp:{cols:BR.concat(SP), shape:['plate', 'gear', 'spark'], n:12, spd:56, size:5, shake:5, ground:'#e0a845'}}),
  meltdown:fn(c => { pose(c.e, [[60, {y:-6, sy:1.04, p:{head:{r:16}}}], [118, {y:8, sy:.88, sx:1.06, p:{head:{r:-10}}}], [240, {y:4, sy:.95, p:{head:{r:14}}}], [360, {p:{head:{r:-6}}}]], 600); sx('rumble');
    later(100, () => { const a = ancPt(c.e, 'core') || [box(c.e).cx, box(c.e).cy], [x0, x1, y] = L.lineX(); flash(a[0], a[1], '#fff4c0', 140, 0, .55); ring(a[0], a[1], '#ff5020', 160, 0, 5); shake(12, 520);
      burst(a[0], a[1], {n:22, cols:FIRE.concat('#fff4c0'), shape:['ember', 'spark', 'plate'], spd:120, size:6, grav:120, life:800});
      wave(a[0] - 60, x0, y, 460, {n:16, shape:'ember', cols:FIRE, size:8, h:56}); }); },
    {imp:{cols:FIRE.concat('#fff4c0'), shape:['ember', 'spark'], n:10, spd:50, size:5, grav:-30, ring:'#ff7a2a'}}),
}};
Object.assign(A.gearheart.moves, {direct:A.gearheart.moves.directing, jet:A.gearheart.moves.steamjet, pulse:A.gearheart.moves.domepulse, spark:A.gearheart.moves.sparkspray});

/* Greifarm: Klaue fliegt an der Kette zum Ziel, packt zu und hält, bis die Aufstellung wechselt (haul) – dann zurück */
let HAUL = null;
function haulMove(c){
  const e = c.e, h = c.T[0] || heroes()[heroes().length - 1]; if(!h) return;
  pose(e, [[60, {x:8, r:2, p:{arm:{r:14}, fore:{r:24}, jawU:{r:24}, jawL:{r:-24}, jawT:{r:16}}}], [120, {x:-24, r:-3, p:{arm:{r:-22}, fore:{r:-30}}}], [700, {x:-24, r:-3, p:{arm:{r:-22}, fore:{r:-30}}}]], 1000);
  sx('chain'); const H = HAUL = {e, h, t0:performance.now(), state:'fly', rel:0, pull:0, end:0};
  later(55, () => partEl(e, 'tool').forEach(g => g.style.opacity = 0));
  const front = heroes()[0], solo = !front || front === h;
  const sp = () => h.el && h.el.querySelector('.sprite'), k = () => (typeof stageScale === 'function' ? stageScale() : 1) || 1;
  /* Held wird nach vorn gezogen (rein optisch), bis arrangePlayerSide ihn wirklich umstellt */
  later(170, () => { if(HAUL !== H) return; const fb = front && box(front), hb = box(h); if(!fb || !hb) return; const dx = solo ? -18 : (fb.cx - hb.cx) * .72;
    tw(solo ? 160 : 340, p => { if(HAUL !== H || H.state !== 'fly') return;   // 07.12.: nach flip/release nie wieder schreiben (sonst blieb der Sprite um dx versetzt)
      const s = sp(); if(s) s.style.translate = `${n(dx * eo(p) / k())}px 0px`; H.pull = dx * eo(p); },
      () => { if(solo) later(140, () => release(H)); }); });
  later(solo ? 700 : 1500, () => release(H));
  fx(4000, p => { if(H.end) return ''; const a = ancPt(e, 'tip'); if(!a) return ''; const now = (performance.now() - H.t0) * spd(); let pos;
    const hb = box(h); const B = hb ? [hb.cx + (H.state === 'flip' ? 0 : 0), hb.y + hb.h * .42] : a;
    if(now < 125) pos = [a[0] + (B[0] - a[0]) * eo(seg(now, 60, 125)), a[1] + (B[1] - a[1]) * eo(seg(now, 60, 125))];
    else if(H.state !== 'back') pos = B;
    else { const f = seg((performance.now() - H.rel) * spd(), 0, 220); pos = [H.relP[0] + (a[0] - H.relP[0]) * ei(f), H.relP[1] + (a[1] - H.relP[1]) * ei(f)];
      if(f >= 1){ H.end = 1; partEl(e, 'tool').forEach(g => g.style.opacity = ''); if(HAUL === H) HAUL = null; const s = sp(); if(s) s.style.translate = ''; return ''; } }
    if(H.state !== 'back') H.lastP = pos;
    const closed = now > 125 && H.state !== 'back', open = closed ? 4 : 18, ang = Math.atan2(pos[1] - a[1], pos[0] - a[0]) * 180 / Math.PI;
    const d = `M${n(a[0])} ${n(a[1])} L${n(pos[0])} ${n(pos[1])}`;
    return `<path d="${d}" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="#9aa2b2" stroke-width="2.6" stroke-dasharray="4 3" stroke-linecap="round"/>`
      + `<g transform="translate(${n(pos[0])} ${n(pos[1])}) rotate(${n(ang + 180)})"><path d="M-6 -7 L8 -9 L10 8 L-4 10Z" fill="#3a3e48" stroke="${OL}" stroke-width="1.6"/>`
      + `<g transform="rotate(${-open})"><path d="M-4 -4 Q-24 -16 -30 -4 Q-24 -6 -18 -2 Q-14 2 -4 2Z" fill="#c8ccd6" stroke="${OL}" stroke-width="1.4"/></g>`
      + `<g transform="rotate(${open})"><path d="M-4 4 Q-22 16 -28 6 Q-22 6 -18 2 Q-14 -2 -4 -2Z" fill="#c8ccd6" stroke="${OL}" stroke-width="1.4"/></g><path d="M-4 0 L6 0" stroke="#ffd040" stroke-width="2"/></g>`; });
}
function release(H){ if(!H || H.state === 'back') return; H.state = 'back'; H.rel = performance.now(); H.relP = H.lastP || [0, 0];
  const s = H.h.el && H.h.el.querySelector('.sprite'); if(s && s.style.translate){ const k = (typeof stageScale === 'function' ? stageScale() : 1) || 1, dx = H.pull;
    tw(200, p => { s.style.translate = p >= 1 ? '' : `${n(dx * (1 - eo(p)) / k)}px 0px`; }); H.pull = 0; } }
{ const _ap = arrangePlayerSide;
  arrangePlayerSide = function(){
    const H = HAUL; if(!H || H.state === 'back' || off()) return _ap.apply(this, arguments);
    const k = (typeof stageScale === 'function' ? stageScale() : 1) || 1, hs = heroList().filter(o => o.el), before = new Map(hs.map(o => [o, o.el.getBoundingClientRect()]));
    const r = _ap.apply(this, arguments);
    try { H.state = 'flip'; const s = H.h.el.querySelector('.sprite'); const pull = H.pull || 0; if(s) s.style.translate = ''; H.pull = 0;
      for(const o of hs){ const a = before.get(o), b = o.el.getBoundingClientRect(); let dx = a.x - b.x + (o === H.h ? pull : 0), dy = a.y - b.y; if(Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
        o.el.animate([{translate:`${n(dx / k)}px ${n(dy / k)}px`}, {translate:'0px 0px'}], {duration:280 / spd(), easing:'cubic-bezier(.3,.6,.4,1)'}); }
      later(300, () => release(H)); } catch(x){ console.error('haul flip', x); }
    return r; }; }

const armMoves = {
  buzzsaw:fn(c => { pose(c.e, [[60, {x:10, r:3, p:{arm:{r:16}, fore:{r:30}, blade:{r:-360}}}], [118, {x:-70 * big(c), r:-6, p:{arm:{r:-26}, fore:{r:-40}, blade:{r:-900}}}], [260, {x:-62, r:-5, p:{arm:{r:-24}, fore:{r:-34}, blade:{r:-1620}}}]], 520);
    S3('saw'); later(125, () => { const a = ancPt(c.e, 'tip'); if(a) for(let i = 0; i < 4; i++) later(i * 40, () => burst(a[0] - 8, a[1] + 14, {n:5, cols:SP, shape:'spark', spd:60, dir:150, spread:70, grav:160, size:3.4, life:360})); }); },
    {imp:{cols:AG.concat('#ffd860', '#c8203a'), shape:['spark', 'chip'], n:11, spd:54, size:4.2, claws:'#e8ecf0', clawN:3, clawAng:-25, shake:3}}),
  backrowshell:fn(c => { pose(c.e, [[60, {x:6, p:{fore:{r:14}, tool:{r:-6}}}], [100, {x:14, r:3, p:{fore:{r:10}, tool:{x:7, y:6}}}], [220, {x:8, p:{fore:{r:4}, tool:{x:2, y:2}}}]], 460);
    later(95, () => { const a = ancPt(c.e, 'tip'); if(!a) return; flash(a[0], a[1], '#ffd060', 26, 0, .55); burst(a[0], a[1], {n:7, cols:['#6a6a70', '#9a9aa0', '#3a3a40'], shape:'puff', spd:30, dir:-140, spread:80, grav:-50, size:5, life:700, spin:0, drag:1.4});
      S3('cannon'); for(const h of (c.T.length ? c.T : heroes().slice(-1))){ const B = chest(h); if(B) proj(a, B, 30, {kind:'orb', col:'#3a3e48', col2:'#ffb040', size:6, arc:90}); } }); },
    {imp:{cols:FIRE.concat(['#3a3e48', '#ffd860']), shape:['puff', 'chip', 'spark'], n:12, spd:56, size:5, grav:40, ring:'#ff7a2a', shake:4, spin:0}}),
  haulin:fn(c => haulMove(c), {imp:{cols:['#c8ccd6', '#ffd040', '#fff4c0'], shape:['spark', 'chip'], n:8, spd:40, size:4, slash:'#ffd040', clawAng:90, extra:() => S3('grab')}}),
  patchup:fn(c => { const arms = ['saw', 'cannon', 'grabber', 'repair'].map(k => (S.enemies || []).find(o => o.elk === 'arm' + k)).filter(a => a && !a.dead && a !== c.e && a.hp < a.maxHp).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp);
    const tg = arms[0] || (S.enemies || []).find(o => o.elk === 'gearheart' && !o.dead) || c.e;
    pose(c.e, [[100, {x:-8, p:{arm:{r:-14}, fore:{r:-22}, tool:{r:-8}}}], [180, {p:{tool:{r:6}}}], [260, {p:{tool:{r:-8}}}], [340, {p:{tool:{r:6}}}], [420, {p:{tool:{r:-4}}}]], 640);
    later(90, () => { const a = ancPt(c.e, 'tip'), b = box(tg); if(!a || !b) return; const B = [b.cx, b.y + b.h * .5];
      for(let i = 0; i < 4; i++) later(i * 80, () => { proj(a, [B[0] + R(-10, 10), B[1] + R(-10, 10)], 70, {kind:'bolt', col:'#bff4ff', size:3}); burst(B[0], B[1], {n:5, cols:['#ffb04a', '#fff4c0', '#bff4ff'], shape:'spark', spd:40, size:3, grav:120, life:360}); });
      later(300, () => { ring(B[0], b.bot - 4, '#5ab86a', b.w * .45, 0, 3, .3); burst(B[0], b.bot - 10, {n:8, cols:['#5ab86a', '#c0ffd0'], shape:'ember', spd:22, dir:-90, spread:80, grav:-80, size:3, life:560, spin:0, drag:1}); }); });
    sx('zap'); }),
};
Object.assign(armMoves, {shell:armMoves.backrowshell, haul:armMoves.haulin, patch:armMoves.patchup});
A.gearArm = {moves:armMoves};
A.reactorcore = {moves:{}};

/* ======================================================================================
   The Steam Dreadnought (Figur juggernautBrass)
   ====================================================================================== */
const IRON = ['#8a8e9a', '#5a5e6a', '#ffb050'];
const chimPuff = (e, k = 1) => { const a = ancPt(e, 'chim'); if(a) burst(a[0], a[1], {n:Math.round(6 * k), cols:ST, shape:'puff', spd:36 * k, dir:-95, spread:50, grav:-60, size:5 * k, life:700, spin:0, drag:1.4}); };
A.juggernautBrass = {moves:{
  grind:fn(c => { pose(c.e, [[60, {x:6, r:2, p:{arm:{r:18}}}], [118, {x:-40, r:-4, p:{arm:{r:-14}}}], [180, {x:-38, p:{arm:{r:8}}}], [240, {x:-36, p:{arm:{r:-12}}}], [300, {x:-30, p:{arm:{r:4}}}]], 520);
    CS('gear'); later(125, () => { const a = ancPt(c.e, 'fist'); if(a) for(let i = 0; i < 3; i++) later(i * 60, () => burst(a[0], a[1], {n:6, cols:SP, shape:'spark', spd:56, dir:-150, spread:80, grav:160, size:3.4, life:360})); }); },
    {snd:'atk:hammer', imp:{cols:IRON.concat(SP), shape:['spark', 'chip', 'gear'], n:10, spd:50, size:4.4, shake:2}}),
  pistonpunch:fn(c => { pose(c.e, [[60, {x:10, r:3, p:{arm:{x:14, y:2, r:8}, head:{r:4}}}], [105, {x:-22, r:-3, p:{arm:{x:-44, y:-2, r:-4}, head:{r:-4}}}], [240, {x:-18, p:{arm:{x:-34}}}]], 480);
    later(95, () => { const el = figPt(c.e, 40, 100, 'arm'); burst(el[0], el[1], {n:6, cols:ST, shape:'puff', spd:40, dir:-60, spread:70, grav:-40, size:5, life:600, spin:0, drag:1.4}); CS('hiss');
      const a = ancPt(c.e, 'fist'), T = (c.T.length ? c.T : heroes().slice(0, 2)).map(box).filter(Boolean); if(a && T.length){ const last = T.sort((p, q) => p.x - q.x)[0]; proj(a, [last.x - 50, a[1] + (last.y + last.h * .45 - a[1]) * .7], 80, {kind:'beam', col:'#eef0f4', size:8}); } }); },
    {snd:'atk:ram', imp:{cols:ST.concat(IRON), shape:['puff', 'chip', 'spark'], n:10, spd:50, size:4.6, ring:'#eef0f4', spin:0}}),
  steamroll:fn(c => { pose(c.e, [[50, {x:8, y:-4, r:4, p:{legF:{r:-18}, legB:{r:14}, arm:{r:14}}}], [90, {x:-50, y:0, r:-2, p:{legF:{r:16}, legB:{r:-18}}}], [125, {x:-100 * big(c), y:2, r:-5, sy:.97, p:{legF:{r:-10}, legB:{r:12}, arm:{r:-10}}}], [240, {x:-92, p:{legF:{r:4}, legB:{r:-4}}}]], 540);
    chimPuff(c.e, 1.2); later(60, () => chimPuff(c.e)); CS('steam');
    later(110, () => { const b = box(c.e); if(b){ burst(b.x + b.w * .3, b.bot - 4, {n:8, cols:['#a89a88', '#7a6e60', '#d8ccb8'], shape:'puff', spd:46, dir:-150, spread:70, grav:60, size:5, life:560, spin:0}); shake(5, 240); } }); },
    {snd:'atk:maul', imp:{cols:IRON.concat(['#a89a88']), shape:['plate', 'chip', 'spark'], n:13, spd:58, size:5.2, shake:4, ground:'#a89a88'}}),
  fullsteam:fn(c => { pose(c.e, [[60, {x:12, y:-4, r:5, p:{needle:{r:150}, chim:{y:-5}, head:{r:6}}}], [118, {x:-40, r:-5, p:{needle:{r:150}, chim:{y:2}, head:{r:-6}, arm:{x:-16}}}], [300, {x:-34, p:{needle:{r:110}}}]], 560);
    chimPuff(c.e, 1.4); CS('steam');
    later(70, () => { const a = figPt(c.e, 92, 58, 'head'), T = (c.T.length ? c.T : heroes().slice(0, 2)).map(box).filter(Boolean); if(!T.length) return; const last = T.sort((p, q) => p.x - q.x)[0];
      steamJet([a[0] - 10, a[1] + 30], [last.x - 30, last.y + last.h * .45], 360, {n:14, w:40}); }); },
    {snd:'atk:fire', imp:{cols:ST.concat(['#ffb050']), shape:['puff', 'puff', 'spark'], n:10, spd:48, size:5, grav:-30, spin:0}}),
  venting:fn(c => { pose(c.e, [[100, {y:-4, r:-2, p:{chim:{y:-8}, needle:{r:-60}, head:{r:-8}}}], [200, {y:2, r:2, p:{chim:{y:0}}}], [300, {y:-3, r:-2, p:{chim:{y:-7}}}], [420, {y:0, r:1, p:{chim:{y:0}, needle:{r:-140}}}]], 640);
    CS('steam'); const b = box(c.e); if(!b) return; chimPuff(c.e, 1.6); later(150, () => chimPuff(c.e, 1.3)); later(300, () => chimPuff(c.e, 1.1));
    for(const [fx_, fy, d] of [[48, 150, 200], [140, 150, -20], [92, 172, 90]]) later(80, () => { const q = figPt(c.e, fx_, fy, null); burst(q[0], q[1], {n:6, cols:ST, shape:'puff', spd:40, dir:d, spread:60, grav:-40, size:5, life:700, spin:0, drag:1.4}); }); }),
}};

/* ======================================================================================
   Grimhorn & Brann (Berge): Mammut + Reiter
   ====================================================================================== */
A.grimhorn = {follow:e => (S.enemies || []).filter(o => o !== e && !o.dead && o.elk === 'grimrider' && o.elv && o.elv.mnt), moves:{
  trample:fn(c => { pose(c.e, [[70, {x:10, y:-8, r:9, p:{legF:{r:-34}, legF2:{r:-28}, head:{r:12}, trunk:{r:14}}}], [125, {x:-84 * big(c), y:4, r:-4, sy:.98, p:{legF:{r:14}, legF2:{r:10}, head:{r:-8}, trunk:{r:-10}}}],
                         [230, {x:-74, r:-2, p:{legF:{r:4}, head:{r:-4}}}]], 520);
    sx('stomp'); later(120, () => { const h = c.T[0], b = h && box(h); shake(5, 260); if(b){ wave(b.x + b.w * 1.1, b.x - b.w * .1, b.bot, 320, {n:9, shape:'chip', cols:SNOW.concat(['#8a8a94']), size:6, h:30}); burst(b.cx, b.bot - 4, {n:9, cols:SNOW, shape:'puff', spd:50, dir:-90, spread:150, grav:80, size:5, life:560, spin:0}); } }); },
    {snd:'atk:ram', imp:{cols:SNOW.concat(['#8a8a94', '#efe6cf']), shape:['puff', 'chip'], n:12, spd:56, size:5, ground:'#bcd4ea', spin:0}}),
  gore:fn(c => { const s = c.k % 2 ? -1 : 1;
    pose(c.e, [[60, {x:8, r:3, p:{head:{r:16 * s}, trunk:{r:10}}}], [118, {x:-64 * big(c), r:-6, p:{head:{r:-20 * s}, trunk:{r:-14}}}], [220, {x:-56, p:{head:{r:-12 * s}}}]], 440); },
    {snd:'atk:spear', imp:{cols:['#c8203a', '#8a1a2a', '#efe6cf'], shape:['drop', 'chip'], n:9, spd:52, size:4.4, slash:'#efe6cf', clawAng:-30}}),
  tusksweep:fn(c => { pose(c.e, [[70, {x:8, r:4, p:{head:{r:22}, trunk:{r:16}}}], [125, {x:-40, r:-5, p:{head:{r:-26}, trunk:{r:-20}}}], [240, {x:-34, p:{head:{r:-18}}}]], 480); sx('swish');
    later(100, () => { const T = (c.T.length ? c.T : heroes().slice(0, 2)).map(box).filter(Boolean); if(!T.length) return; const x0 = Math.min(...T.map(b => b.x)) - 20, x1 = Math.max(...T.map(b => b.x + b.w)) + 10, y = Math.max(...T.map(b => b.y + b.h * .55));
      fx(320, p => { const f = eo(seg(p, 0, .6)), op = 1 - seg(p, .5, 1), d = `M${n(x1)} ${n(y - 30)} Q${n((x0 + x1) / 2)} ${n(y + 30)} ${n(x1 + (x0 - x1) * f)} ${n(y - 30 + 20 * f)}`;
        return `<path d="${d}" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity="${n(.25 * op)}"/><path d="${d}" stroke="#efe6cf" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="${n(.8 * op)}"/>`; }); }); },
    {snd:'atk:maul', imp:{cols:SNOW.concat(['#efe6cf']), shape:['puff', 'chip'], n:10, spd:50, size:4.6, slash:'#efe6cf', clawAng:15, spin:0}}),
  bellow:fn(c => { pose(c.e, [[140, {x:6, y:-4, r:5, p:{head:{r:16}, trunk:{r:30}}}], [460, {x:4, r:4, p:{head:{r:18}, trunk:{r:34}}}]], 700); const b = box(c.e); if(!b) return;
    later(140, () => { const a = ancPt(c.e, 'trunk') || [b.x + b.w * .1, b.y + b.h * .4]; for(let i = 0; i < 3; i++) ring(a[0], a[1], '#bcd4ea', 36 + i * 16, i * 110, 3);
      burst(a[0], a[1], {n:10, cols:SNOW, shape:'puff', spd:60, dir:200, spread:60, grav:-20, size:5, life:620, spin:0, drag:1.4}); });
    fx(560, p => L.shell(b, p, {kind:'hex', col:'#bcd4ea', n:9})); SN('roar'); }),
}};
A.grimhorn.moves.sweep = A.grimhorn.moves.tusksweep;
A.grimrider = {moves:{
  spotprey:fn(c => { pose(c.e, [[60, {x:4, r:3, p:{arm:{r:24}}}], [118, {x:-10, r:-3, p:{arm:{r:-30}}}]], 420); hidePart(c.e, 'spear', 380, 60);
    later(60, () => { const a = ancPt(c.e, 'spear'), h = c.T[0], B = h && chest(h); if(a && B){ proj(a, B, 70, {kind:'spine', col:'#e8ecf4', col2:'#8a5a2a', size:9}); later(70, () => { const b = box(h); if(b) ring(b.cx, b.y + b.h * .45, '#e0503a', 26, 0, 2.6); }); } }); },
    {snd:'atk:spear', imp:{cols:['#e8ecf4', '#c8203a'], shape:['spark', 'drop'], n:8, spd:46, size:4}}),
  speartoss:fn(c => { pose(c.e, [[60, {x:6, r:4, p:{arm:{r:36}, shield:{r:-8}}}], [112, {x:-16, r:-5, p:{arm:{r:-50}, shield:{r:8}}}], [240, {x:-12, p:{arm:{r:-40}}}]], 480); hidePart(c.e, 'spear', 420, 60);
    later(62, () => { const a = ancPt(c.e, 'spear'), T = (c.T.length ? c.T : heroes().slice(0, 2)).map(box).filter(Boolean); if(!a || !T.length) return; const last = T.sort((p, q) => p.x - q.x)[0];
      const B = [last.x - 60, a[1] + (last.y + last.h * .45 - a[1]) * .8], ang = Math.atan2(B[1] - a[1], B[0] - a[0]) * 180 / Math.PI;
      fx(110, p => { const x = a[0] + (B[0] - a[0]) * p, y = a[1] + (B[1] - a[1]) * p; return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})"><path d="M-60 0 L0 0" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M-60 0 L0 0" stroke="#8a5a2a" stroke-width="3"/>`
        + `<path d="M0 -5 L20 0 L0 5 L3 0Z" fill="#e8ecf4" stroke="${OL}" stroke-width="1.4"/><path d="M-62 -4 L-54 0 L-62 4Z" fill="#c84a3a" stroke="${OL}" stroke-width="1"/><path d="M-40 0 L-8 0" stroke="#fff" stroke-width="1" opacity=".4"/></g>`; }); }); },
    {snd:'atk:spear', imp:{cols:['#e8ecf4', '#c8203a', '#8a7a58'], shape:['spark', 'drop'], n:9, spd:50, size:4.4, slash:'#e8ecf4', clawAng:0}}),
  axechop:fn(c => { pose(c.e, [[60, {x:6, y:-8, r:5, p:{arm:{r:40}}}], [118, {x:-60 * big(c), y:2, r:-8, p:{arm:{r:-60}, shield:{r:10}}}], [220, {x:-54, p:{arm:{r:-50}}}]], 460); },
    {snd:'atk:axe', imp:{cols:['#e8ecf4', '#c8203a'], shape:['spark', 'drop'], n:10, spd:52, size:4.6, slash:'#e8ecf4', clawAng:-50, shake:2}}),
  shieldup:fn(c => { pose(c.e, [[120, {y:4, sy:.95, p:{shield:{x:-6, y:-12, r:-12}, head:{r:-6}}}], [420, {y:3, sy:.96, p:{shield:{x:-6, y:-12, r:-12}}}]], 640); const b = box(c.e); if(b) fx(620, p => L.shell(b, p, {kind:'stone', col:'#8a7a58', n:9})); SN('block'); }),
  warhorn:fn(c => { pose(c.e, [[140, {y:-4, r:-4, p:{horn:{x:-24, y:-58, r:-70}, head:{r:-8}}}], [520, {y:-5, r:-4, p:{horn:{x:-24, y:-58, r:-70}, head:{r:-8}}}]], 760);
    later(160, () => { for(let i = 0; i < 3; i++) later(i * 120, () => { const a = ancPt(c.e, 'hornM'); if(a){ ring(a[0], a[1], '#ffd860', 24 + i * 12, 0, 3); arcs(a[0], a[1], 50, '#ffd860', 400, 1, 0, 0); } }); }); }),
}};
Object.assign(A.grimrider.moves, {spot:A.grimrider.moves.spotprey, spear:A.grimrider.moves.speartoss, axe:A.grimrider.moves.axechop, shield:A.grimrider.moves.shieldup, horn:A.grimrider.moves.warhorn});

/* Vorlauf vor eliteatk: Glocke holt aus, sobald der Mitternachtsschlag beginnt */
{ const _ea = enemyAction;
  enemyAction = async function(e){ try { if(e && e.elk === 'greatclock' && e.intent && e.intent.elx === 'toll' && !off()) tollWind(e); } catch(x){} return _ea.apply(this, arguments); }; }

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
const sOrigin = (api, k) => { const g = api.parts[k] && api.parts[k][0]; if(!g) return null; const [x, y] = (g.dataset.o || '0 0').split(' ').map(Number); return figToScr(api, x, y); };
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
