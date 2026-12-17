/* === Helden-Modelle 5 (Einbau 17.12.): gemeinsame Basis fuer Street Fighter at Night, Drunk Kung Fu Master, Barbarian (Berserker), Cthulhu's Acolyte.
   Zusammengelegt aus den Entwuerfen brw_base (BR5/BR5A) und h2_base (H5/H5A): ein Zeichen-Helfer H5, matte Fassung BR5 fuer die Brawler
   (Glanzlinien und Funkelpunkte gedaempft), ein Animations-Helfer H5A (= BR5A), Werkzeug-Arm/Gesicht H5B, Tod-Helfer H5D, Klang-Baukasten HSND5.
   Grundsatz: CSS-Dauer-Idle nur auf Huellen, Aktionen (WAAPI) nur auf innere Gruppen. viewBox -13 -8 150 176, Boden y 157. === */
const H5 = (() => {
  const OL = '#140a12', f1 = v => (+v).toFixed(1);
  const P = (d, fill, sw = 1.8, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const F = (d, fill, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const S = (d, col, w = 1, op = 1) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const gl = (d, op = .55, w = 1) => S(d, '#fff', w, op);
  const limb = (d, w, col, ol = OL) => S(d, ol, w + 3.2) + S(d, col, w);
  const stops = st => st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
  const lg = (id, st, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(st)}</linearGradient>`;
  const lgU = (id, st, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(st)}</linearGradient>`;
  const rg = (id, st, cx = .5, cy = .4, r = .65) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(st)}</radialGradient>`;
  /* Form mit Füllung, darin per clipPath beschnittene Schatten/Lichter, Kontur obenauf */
  const CL = (id, d, fill, inner = '', sw = 1.8, cls = '') => `<g${cls ? ` class="${cls}"` : ''}><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/></g>`;
  const shadow = (rx = 40, cls = 'a3-sh') => `<ellipse class="${cls}" cx="62" cy="158" rx="${rx}" ry="6" fill="#000" opacity=".4"/>`;
  /* Funkelstern (Glanzpunkt) */
  const spark = (x, y, s = 1, op = .9, c = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 L.7 -.7 L3 0 L.7 .7 L0 3 L-.7 .7 L-3 0 L-.7 -.7Z" fill="${c}" opacity="${op}"/>`;
  /* Neon-Kante: breiter weicher Schein + heller Kern */
  const neon = (d, c, w = 1.1) => S(d, c, w * 3.4, .22) + S(d, c, w, .95);
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {OL, f1, P, F, S, gl, limb, lg, lgU, rg, CL, shadow, spark, neon, rnd};
})();
/* Teil-Animation mit Drehpunkt in viewBox-Koordinaten; mehrere Elemente gleicher Klasse */
/* Brawler-Fassung: matter (Glanzlinien ~32 %, Funkelpunkte ~40 %, Neon duenner) */
const BR5 = Object.assign({}, H5, {
  gl:(d, op = .55, w = 1) => H5.S(d, '#fff', w * .85, +(op * .32).toFixed(2)),
  spark:(x, y, s = 1, op = .9, c = '#fff') => `<path style="opacity:${(op * .4).toFixed(2)}" transform="translate(${x} ${y}) scale(${s})" d="M0 -3 L.7 -.7 L3 0 L.7 .7 L0 3 L-.7 .7 L-3 0 L-.7 -.7Z" fill="${c}"/>`,
  neon:(d, c, w = 1.1) => H5.S(d, c, w * 2.6, .12) + H5.S(d, c, w * .8, .7)});
const h5An = (h, sel, ox, oy, kf, o) => { const sv = a3Svg(h); if(!sv) return; sv.querySelectorAll(sel).forEach(e => a3An(e, ox, oy, kf, o)); };
const h5Off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof gxOff === 'function' && gxOff());
const H5A = (() => {
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nrm = a => { while(a > 180) a -= 360; while(a < -180) a += 360; return a; };
  /* 2-Glied-IK: Drehung Schulter/Ellbogen (Grad), damit die Hand T erreicht */
  function ik(sh, el, gl, T){
    const L1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), L2 = Math.hypot(gl[0] - el[0], gl[1] - el[1]);
    let d = Math.hypot(T[0] - sh[0], T[1] - sh[1]); d = Math.max(Math.abs(L1 - L2) + .01, Math.min(L1 + L2 - .01, d));
    const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), b = ang(sh, T), e0 = ang(sh, el);
    const cand = [b + a, b - a].sort((x, y) => Math.abs(nrm((x - e0) * 180 / Math.PI)) - Math.abs(nrm((y - e0) * 180 / Math.PI)))[0];
    const E = [sh[0] + Math.cos(cand) * L1, sh[1] + Math.sin(cand) * L1];
    const r1 = nrm((cand - e0) * 180 / Math.PI), r2 = nrm((ang(E, T) - ang(el, gl)) * 180 / Math.PI - r1);
    return [r1, r2]; }
  const EZ = 'cubic-bezier(.35,0,.25,1)', OUT = 'cubic-bezier(.15,.7,.3,1)', IN = 'cubic-bezier(.55,0,.85,.4)';
  /* Arm über Zielpunkte führen: seq = [[T | null | [r1, r2, 'r'], offset, easing]] */
  function arm(h, A, seq, D){
    const R = seq.map(([T]) => !T ? [0, 0] : T[2] === 'r' ? [T[0], T[1]] : ik(A.sh, A.el, A.gl, T));
    const mk = i => seq.map(([, o, e], k) => Object.assign({transform:`rotate(${R[k][i].toFixed(1)}deg)`}, o != null ? {offset:o} : {}, {easing:e || EZ}));
    h5An(h, A.up, ...A.sh, mk(0), {duration:D, easing:'linear'}); h5An(h, A.fo, ...A.el, mk(1), {duration:D, easing:'linear'}); }
  /* Teil mit Keyframes [transform, offset, easing] */
  function part(h, sel, o, seq, D){ h5An(h, sel, o[0], o[1], seq.map(([t, off, e]) => Object.assign({transform:t || 'none'}, off != null ? {offset:off} : {}, {easing:e || EZ})), {duration:D, easing:'linear'}); }
  function show(h, sel, seq, D){ const sv = a3Svg(h); if(!sv) return; sv.querySelectorAll(sel).forEach(e => e.animate(seq.map(([v, off]) => Object.assign({opacity:v}, off != null ? {offset:off} : {})), {duration:D})); }
  /* kurzer Gesichtswechsel: Augen zu + Mund O für D ms */
  function wince(h, p, D, at = .06, to = .6){ show(h, `.${p}-eyesC`, [[0], [1, at], [1, to], [0, Math.min(1, to + .1)], [0]], D); show(h, `.${p}-eyes`, [[1], [0, at], [0, to], [1, Math.min(1, to + .1)], [1]], D);
    show(h, `.${p}-mouthO`, [[0], [1, at], [1, to], [0, Math.min(1, to + .1)], [0]], D); show(h, `.${p}-mouth`, [[1], [0, at], [0, to], [1, Math.min(1, to + .1)], [1]], D); }
  /* Vorlagen-Effekt am Helden (Pixelversatz aus viewBox-Punkt) */
  const at = (h, x, y) => a3Pos(h, x, y);
  const mode = (h, m, n) => m === 'pierce' ? 'pierce' : m === 'area' ? 'area' : ((h._gxHitsTotal || 0) > 1 || n > 1) ? 'multi' : 'hit';
  function hook(spec, pose){ const F = typeof ATK_FX !== 'undefined' && ATK_FX[spec]; if(!F || F._h5) return; F._h5 = 1;
    for(const m of ['hit', 'area', 'pierce']){ const f0 = F[m]; if(!f0) continue;
      F[m] = function(h, t, n, last){ try { if(!h5Off() && h && h.spec === spec && a3Svg(h)) pose(h, mode(h, m, n || 1), n || 1, !!last); } catch(e){ console.warn('h5 pose ' + spec, e); } return f0.apply(this, arguments); }; } }
  return {ik, arm, part, show, wince, at, hook, EZ, OUT, IN};
})();

const BR5A = H5A, br5An = h5An, br5Off = h5Off;
const H5B = (() => {
  const {ik, part, show, EZ} = H5A;
  /* Arm mit Werkzeug: seq = [[T|null, offset, easing, Werkzeugwinkel]]; der Winkel ist absolut (0 = Ruhehaltung), das Handgelenk gleicht die Armdrehung aus */
  function armT(h, A, seq, D){
    const R = seq.map(([T]) => !T ? [0, 0] : T[2] === 'r' ? [T[0], T[1]] : ik(A.sh, A.el, A.gl, T));
    const kf = f => seq.map(([, o, e], k) => Object.assign({transform:f(k)}, o != null ? {offset:o} : {}, {easing:e || EZ}));
    h5An(h, A.up, ...A.sh, kf(k => `rotate(${R[k][0].toFixed(1)}deg)`), {duration:D, easing:'linear'});
    h5An(h, A.fo, ...A.el, kf(k => `rotate(${R[k][1].toFixed(1)}deg)`), {duration:D, easing:'linear'});
    if(A.wr) h5An(h, A.wr, ...A.gl, kf(k => `rotate(${((seq[k][3] || 0) - R[k][0] - R[k][1]).toFixed(1)}deg)`), {duration:D, easing:'linear'}); }
  /* Gesicht kurz wechseln (Klassen p-eyes/p-eyesC, p-mouth/p-mouthO) */
  function face(h, p, D, a, b, eyes = true, mouth = true){
    if(eyes){ show(h, `.${p}-eyesC`, [[0], [1, a], [1, b], [0, Math.min(1, b + .08)], [0]], D); show(h, `.${p}-eyes`, [[1], [0, a], [0, b], [1, Math.min(1, b + .08)], [1]], D); }
    if(mouth){ show(h, `.${p}-mouthO`, [[0], [1, a], [1, b], [0, Math.min(1, b + .08)], [0]], D); show(h, `.${p}-mouth`, [[1], [0, a], [0, b], [1, Math.min(1, b + .08)], [1]], D); } }
  /* Element mit eigenem (inline) Drehpunkt animieren, ohne den Drehpunkt zu überschreiben (Tentakel) */
  function own(h, sel, kf, o){ const sv = a3Svg(h); if(!sv) return; sv.querySelectorAll(sel).forEach((e, i) => { try { e.animate(typeof kf === 'function' ? kf(e, i) : kf, Object.assign({easing:EZ}, o, {delay:(o.delay || 0) + (o.stagger || 0) * i})); } catch(x){} }); }
  /* Rauch/Staub am Helden (viewBox-Punkt) */
  const puff = (h, x, y, cols, n, o = {}) => { const p = a3Pos(h, x, y); AX.sparks(h, cols, n, Object.assign({dx:p.dx, dy:p.dy, dist:26, sz:14, shape:'dust', grow:true, dur:620}, o)); };
  return {armT, face, own, puff};
})();

/* ---------- Einhaengen: Haltungen (ATK_FX), Treffer-Reaktion (dealDamage), Ruhe-Momente A/B im Wechsel (IDLE) ---------- */
const H5HURT = {};
{ const _d = dealDamage; dealDamage = function(t, amount){ const f = t && t.hero && !t.dead && H5HURT[t.spec];
    const r = _d.apply(this, arguments);
    if(f && !t.dead && r > 0) try { f(t, r >= 12); } catch(e){} return r; }; }
function h5Rest(spec, fns){ IDLE[spec] = h => { if(!a3Svg(h)) return null; const f = fns[((h._h5r = (h._h5r || 0) + 1) - 1) % fns.length]; const key = f(h);
    try { if(h.hero && key) AUDIO.sfx('idle', {k:key}); } catch(e){} return key; }; }

/* ---------- Tod-Helfer (SMIL-Requisiten in Figur-Koordinaten ueber translate(13 8)) ---------- */
const H5D = (() => { const {f1} = H5, SM = a3Smil, ST = a3SmilT;
  const G = s => `<g transform="translate(13 8)">${s}</g>`;
  const SPL = (n, s = '.45 0 .55 1') => ` calcMode="spline" keySplines="${Array(n).fill(s).join(';')}"`;
  const nc = s => s.replace(/ class="[^"]*"/g, '');
  const ground = id => `<clipPath id="${id}"><rect x="-40" y="-40" width="220" height="198"/></clipPath>`;
  const rise = (x, y, c, b, d, dx = 0, dy = -30, r0 = 1.2, r1 = 4, op = .7) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r0}" fill="${c}" opacity="0">${SM('opacity', `0;${op};0`, d, b)}${SM('r', `${r0};${r1}`, d, b)}${ST('translate', `0 0;${f1(dx)} ${f1(dy)}`, d, b, SPL(1, '.2 .6 .4 1'))}</circle>`;
  return {G, SPL, nc, ground, rise};
})();

/* ---------- Klang-Baukasten: Pegel Toene ~0.01-0.03, Rauschen ~0.02-0.05, keine grellen Hoehen.
   Die Spec-Module tragen ihre Klaenge in HSND5.DEATH (hdeath-Tabelle) und HSND5.IDLE (Idle-Klaenge) ein; hero5_snd.py haengt beide Tabellen ein. ---------- */
const HSND5 = (() => { const NB = new WeakMap();
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const osc = (c, type, f, t, end) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end); return o; };
  const gainEnv = (c, t, a, peak, hold, rel) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + rel); return g; };
  const decayEnv = (c, t, a, peak, dec) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; };
  const flt = (type, c, f, q) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const lp = (c, f, q = 0.7) => flt('lowpass', c, f, q), bp = (c, f, q = 1) => flt('bandpass', c, f, q);
  const noiseSrc = (c, t, end) => { let b = NB.get(c); if(!b){ b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NB.set(c, b); }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.start(t, Math.random()); s.stop(end); return s; };
  const kit = (c, g) => ({
    thud:(tt, a = .4, f = 110) => { const b = osc(c, 'sine', f, tt, tt + .4), bg = decayEnv(c, tt, .003, a, .16); b.frequency.exponentialRampToValueAtTime(40, tt + .2); b.connect(bg); bg.connect(g.sfx);
      const n = noiseSrc(c, tt, tt + .1), x = lp(c, 600), ng = decayEnv(c, tt, .001, a * .5, .06); n.connect(x); x.connect(ng); ng.connect(g.sfx); },
    ring:(tt, fs, a, d) => fs.forEach((f, i) => { const og = decayEnv(c, tt, .001, a / (i + 1), d); osc(c, 'sine', f, tt, tt + d * 3).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); }),
    nz:(tt, f, q, d, a, type = 'bp') => { const n = noiseSrc(c, tt, tt + d + .05), x = type === 'lp' ? lp(c, f) : bp(c, f, q), e = decayEnv(c, tt, .004, a, d); n.connect(x); x.connect(e); e.connect(g.sfx); return x; },
    swell:(tt, f0, f1, d, a, q = .8) => { const n = noiseSrc(c, tt, tt + d + .05), x = bp(c, f0, q), e = gainEnv(c, tt, d * .45, a, d * .5, d * .5); x.frequency.setValueAtTime(f0, tt); x.frequency.exponentialRampToValueAtTime(f1, tt + d); n.connect(x); x.connect(e); e.connect(g.sfx); },
    chirp:(tt, f0, f1, d, a, type = 'sine', rev = false) => { const o = osc(c, type, f0, tt, tt + d + .05), e = decayEnv(c, tt, .005, a, d); o.frequency.exponentialRampToValueAtTime(f1, tt + d * .9); o.connect(e); e.connect(g.sfx); if(rev) e.connect(g.sfxRev); },
    hum:(tt, f, d, a) => { const o = osc(c, 'triangle', f, tt, tt + d + .1), x = lp(c, 420), e = gainEnv(c, tt, d * .3, a, d * .5, d * .4), lf = osc(c, 'sine', 5, tt, tt + d + .1), lg = c.createGain(); lg.gain.value = f * .02; lf.connect(lg); lg.connect(o.frequency); o.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); },
  });
  const DEATH = {}, IDLE = {};
  const deathK = (c, g, t) => { const o = {}; for(const k in DEATH) o[k] = () => DEATH[k](c, g, t); return o; };
  const idleK = (c, g, t) => { const o = {}; for(const k in IDLE) o[k] = () => IDLE[k](c, g, t); return o; };
  return {hz, osc, gainEnv, decayEnv, lp, bp, noiseSrc, kit, DEATH, IDLE, deathK, idleK};
})();
