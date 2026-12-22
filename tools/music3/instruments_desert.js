/* ===== Musik v3 – Zusatzinstrumente Wüste (The Scorching Sands) =====
   Eigene Datei (Erweiterung über M3.defInst), wird nach instruments.js geladen.
   ney_d    Ney (Rohrflöte): hauchig, weicher Anblas-Scoop, spät einsetzendes Vibrato, viel Atem
   oud_d    Oud: dunkler, weicher Anschlag (Risha), kurzer Korpus-"Plopp", Doppelsaiten
   kanun_d  Kanun: hell gezupft, aber ohne Glanzspitzen (Tiefpass 5,5 kHz) – für Tremolo per '%'
   bordun   Bordun: nasaler Rohrblatt-Orgelpunkt (Arghul/Mizmar-Farbe, sehr weich), 16 kHz
   mirage   Hitze-Flirren: zwei schwebende Sinus-Stimmen mit langsamem Amplituden-Zittern (nie über c6)
   wind_d   Nachtwind über den Dünen (gefiltertes Rauschen, Tonhöhe = Bandmitte, langsame Böen)
   fire     Lagerfeuer-Knistern (4 s, Hann-Fenster: alle 2 s neu anstoßen = gleichmäßiger Teppich)
   riq      Riq (Schellentrommel): Fell + Schellen, weich gefiltert;  riq_s nur Schellen (Ghost/Schütteln)
   bendir   Bendir: tiefe Rahmentrommel mit Schnarrsaite;  tar_low sehr tiefe Rahmentrommel (Boss) */
(function(M3){
'use strict';
const {formantGain, noiseArr, filterChain} = M3.dsp, {mtof, clamp} = M3.util;
const TAU = Math.PI * 2;
const span = (lo, hi, st) => { const a = []; for(let m = lo; m <= hi; m += st) a.push(m); return a; };
const lpw = (fk, fc, p = 2) => 1 / (1 + Math.pow(fk / fc, p));
const fix = (o) => Object.assign({pitched: false, roots: [60]}, o);

/* ---------- Ney ---------- */
const NEY_F = [[700, 500, 0.5], [1500, 900, 0.25]];
M3.defInst('ney_d', {type: 'sus', roots: span(50, 86, 6), sr: 22050, stereo: false, L: 2.5, A: 0.7, attack: 0.07, release: 0.32, gain: 0.88, range: [50, 88],
  voices: (m, l, r) => [{f: mtof(m), amp: 1, vib: [5.4, 18, 0.45], drift: 7, atk: 0.11, scoop: [-28, 0.12],
    harm: (k, f) => [1, 0.18, 0.2, 0.06, 0.07, 0.02, 0.025][k - 1] * formantGain(k * f, NEY_F, 0.6) * lpw(k * f, 3200, 2) || 0,
    onset: (k, f) => (k === 1 ? 0.6 : 0.4 / k) * lpw(k * f, 4000, 2), onsetT: 0.1}],
  noise: (m) => ({amp: 0.05, filt: [['bp', mtof(m) * 1.5, 0.9], ['lp', 3200, 0.7], ['hp', 280, 0.7]], am: [0.7, 0.25]}),   // Atem dezent (war 0,3 = so laut wie der Ton)
  chiff: (m) => ({amp: 0.35, t: 0.035, filt: [['bp', Math.min(3500, mtof(m) * 2.5), 0.9]]})});

/* ---------- Zupfinstrumente ---------- */
M3.defInst('oud_d', {poly: 5, type: 'ks', roots: span(38, 74, 6), sr: 24000, gain: 1.25, range: [38, 79],
  ks: (f, l, r) => ({courses: [0, 3.2], t60: clamp(2.2 * Math.pow(110 / f, 0.4), 0.7, 2.6), bright: 6, pick: 0.2, damp: 0.42, len: 2.6,
    body: [['peak', 105, 1.3, 6], ['peak', 260, 1.6, 4], ['peak', 1100, 1.2, -3], ['peak', 2300, 1, -5], ['lp', 4200, 0.7]],
    post: (x, sr) => { const n = Math.round(0.045 * sr), b = noiseArr(n, r); filterChain(b, [['bp', 190, 1.4]], sr);   // Korpus-Plopp der Risha
      let pk = 0; for(let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
      for(let i = 0; i < n; i++) x[i] += b[i] * pk * 0.45 * Math.exp(-i / sr / 0.012); }})});
M3.defInst('kanun_d', {poly: 10, type: 'ks', roots: span(50, 86, 6), sr: 24000, gain: 1.15, range: [50, 89],
  ks: (f, l, r) => ({courses: [-2, 0, 2.2], t60: clamp(1.8 * Math.pow(220 / f, 0.5), 0.5, 2.2), bright: 8, pick: 0.11, damp: 0.24, len: 2.2,
    body: [['peak', 240, 1.2, 3], ['peak', 2600, 1, 1], ['hp', 100, 0.7], ['lp', 5500, 0.7]]})});

/* ---------- Bordun / Flächen ---------- */
const REED_F = [[420, 260, 0.9], [950, 400, 0.6], [2300, 900, 0.18]];
M3.defInst('bordun', {type: 'sus', roots: span(28, 52, 6), sr: 16000, L: 3.2, A: 0.4, attack: 1.2, release: 2.2, gain: 0.85, range: [26, 56],
  voices: (m, l, r) => [0, 1, 2].map(i => ({f: mtof(m) * Math.pow(2, (i - 1) * 4 / 1200), amp: i === 1 ? 0.7 : 0.5, pan: (i - 1) * 0.5,
    vib: [0.3 + r() * 0.2, 3, 0], drift: 3, atk: 0.3, harm: (k, f) => Math.pow(k, -0.75) * formantGain(k * f, REED_F, 0.08) * lpw(k * f, 1900, 3)})),
  noise: (m) => ({amp: 0.02, filt: [['bp', 900, 0.8], ['lp', 2500, 0.7]], am: [0.5, 0.5]})});
M3.defInst('mirage', {type: 'sus', roots: span(60, 84, 6), sr: 22050, L: 3.0, A: 0.4, attack: 1.4, release: 2.0, gain: 0.5, range: [58, 86],
  voices: (m, l, r) => [-1, 1].map(s => ({f: mtof(m) + s * (1.3 + r() * 0.6), amp: 0.7, pan: s * 0.6, vib: [0.4, 3, 0], drift: 4, atk: 0.8,
    trem: [5.5 + r() * 2, 7.5, 0.35], harm: (k, f) => [1, 0.12, 0.18, 0, 0.05][k - 1] || 0}))});
M3.defInst('wind_d', {type: 'sus', roots: [48, 60, 72], sr: 16000, L: 6, A: 0.5, attack: 2.5, release: 3, gain: 0.36, range: [44, 78],
  voices: (m, l, r) => [{f: mtof(m), amp: 0.0001, harm: () => 0}],
  noise: (m) => ({amp: 1, filt: [['bp', mtof(m) * 2, 3], ['lp', 2000, 0.7], ['hp', 150, 0.7]], am: [1 / 6, 0.96], atk: 1})});

/* ---------- Feuer ---------- */
M3.defInst('fire', fix({poly: 3, type: 'fn', rr: 3, sr: 22050, gain: 0.5, stereo: true,
  gen: (sr, r) => { const N = Math.round(4 * sr), L = new Float32Array(N), R = new Float32Array(N);
    const rum = noiseArr(N, r), hiss = noiseArr(N, r); filterChain(rum, [['lp', 180, 0.7], ['hp', 40, 0.7]], sr); filterChain(hiss, [['bp', 1400, 0.5], ['lp', 3500, 0.7]], sr);
    for(let i = 0; i < N; i++){ const w = 0.5 - 0.5 * Math.cos(TAU * i / N), fl = 0.75 + 0.25 * Math.sin(TAU * 0.7 * i / sr + 1.3) * Math.sin(TAU * 0.23 * i / sr);
      const a = rum[i] * 0.32 * fl * w, b = hiss[i] * 0.02 * fl * w; L[i] = a + b; R[i] = a * 0.9 + b; }   // Brausen leiser, Knacken bleibt
    let t = 0.05; while(t < 3.9){ t += -Math.log(1 - r()) / 7; if(t > 3.95) break;   // Knacken (Poisson, ~7/s)
      const n0 = Math.round(t * sr), len = Math.round((0.002 + r() * 0.006) * sr), fc = 900 + r() * 2600, amp = Math.pow(r(), 2.2) * 0.9 + 0.05, pan = r();
      const b = noiseArr(len * 3, r); filterChain(b, [['bp', fc, 1.1]], sr);
      for(let j = 0; j < len * 3 && n0 + j < N; j++){ const s = b[j] * amp * Math.exp(-j / len); L[n0 + j] += s * (1 - pan * 0.6); R[n0 + j] += s * (0.4 + pan * 0.6); } }
    return [L, R]; }}));

/* ---------- Schlagwerk ---------- */
const jingles = (r, n, amp, lo = 3000, hi = 6400) => { const out = []; for(let j = 0; j < n; j++) out.push([lo + r() * (hi - lo), amp * (0.6 + 0.4 * r()), 0.05 + 0.09 * r(), {delay: r() * 0.018}]); return out; };
M3.defInst('riq', fix({poly: 3, type: 'modal', rr: 4, sr: 24000, gain: 0.42, len: 0.7,
  modes: (f, l, r) => { const b = 230 + r() * 20; return [[b, 0.6, 0.05], [b * 1.58, 0.3, 0.03], ...jingles(r, 14, 0.09)]; },
  exc: () => ({amp: 0.25, t: 0.006, filt: [['bp', 1600, 0.8]]}),
  post: (chs, sr) => chs.forEach(x => filterChain(x, [['lp', 6800, 0.7]], sr))}));
M3.defInst('riq_s', fix({poly: 3, type: 'modal', rr: 4, sr: 24000, gain: 0.26, len: 0.5,
  modes: (f, l, r) => jingles(r, 12, 0.1),
  post: (chs, sr) => chs.forEach(x => filterChain(x, [['lp', 6500, 0.7]], sr))}));
M3.defInst('bendir', fix({poly: 3, type: 'modal', layers: [0.6, 1], rr: 3, sr: 22050, gain: 0.95, len: 1.1,
  modes: (f, l, r) => { const b = 74 + r() * 6, g = {glide: [1.07, 0.03]}; return [[b, 1, 0.24, g], [b * 1.59, 0.35, 0.12, g], [b * 2.14, 0.16, 0.08, g]]; },
  exc: (f, l) => ({amp: l ? 0.34 : 0.2, t: 0.07, atk: 0.002, filt: [['bp', 1500, 0.9], ['lp', 3500, 0.7]]})}));   // Schnarrsaite
M3.defInst('tar_low', fix({poly: 2, type: 'modal', layers: [0.6, 1], rr: 2, sr: 16000, gain: 1.05, len: 2.2,
  modes: (f, l, r) => { const b = 50 + r() * 4, g = {glide: [1.18, 0.05]}; return [[b, 1, 0.5, g], [b * 1.6, 0.3, 0.22, g], [b * 2.3, 0.12, 0.12, g]]; },
  exc: (f, l) => ({amp: l ? 0.3 : 0.14, t: 0.02, filt: [['lp', l ? 900 : 500, 0.7]]})}));
})(typeof module === 'object' && module.exports ? require('./engine.js') : self.M3);
