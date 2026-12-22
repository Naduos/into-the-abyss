/* ===== Musik-Engine v3 – Instrumente für "The Raging Woods" (Wald) =====
   Ergänzt instruments.js (nach ihr laden). Nur Wald-eigene Klänge und speicherschonende Varianten:
     hurdy      Drehleier (Bordun + Melodiesaiten, Rad-Rauschen, kein Vibrato)          38–74 (Umfang 36–77)
     clarsach   keltische Drahtharfe (hell, lang klingend, leichtes Schweben)            43–91
     f_strings  Streicher wie 'strings', nur Stütztöne 36–78 (Wald braucht keine hohen Streicher)
     f_cello    Cello wie 'cello', Stütztöne 36–66
     f_choir    Chor "ah" wie 'choir_ah', Stütztöne 46–76
     f_choiro   Chor "oo" wie 'choir_oo', Stütztöne 46–70
     f_trem     Tremolo-Streicher, Stütztöne 60–84 (nur hohe Flächen im Boss)
     f_spic     Spiccato, Stütztöne 36–66 (tiefe Ostinati)
     f_horns    Hornsatz, Stütztöne 42–66 (Boss: tiefe Hörner)
     logdrum    hohle Holztrommel (Schlitztrommel), tief/hoch: log_lo, log_hi
     bones      Holzklappern ("bones"), kurzer Doppelschlag
     leaves     Laubrascheln (Schlagwerk-Ersatz, sehr leise)
     f_wind     Wind in den Kronen (Rauschen, langsam atmend, beliebig lang)
     f_fire     Lagerfeuer-Knistern (4 s, 3 Varianten)
     owl        Waldkauz, zwei weiche Rufe (tief, kein greller Ton)
   Speicher: Varianten nur mit den Stützton-Bereichen, die die Wald-Lieder brauchen. */
(function(M3){
'use strict';
const {formantGain, noiseArr, filterChain} = M3.dsp, {mtof, clamp} = M3.util;
const TAU = Math.PI * 2;
const span = (lo, hi, st) => { const a = []; for(let m = lo; m <= hi; m += st) a.push(m); return a; };
const lpw = (fk, fc, p = 2) => 1 / (1 + Math.pow(fk / fc, p));
const fix = (o) => Object.assign({pitched: false, roots: [60]}, o);
const variant = (base, name, o) => { const b = M3.INST[base]; if(!b) throw new Error('M3: Basis fehlt ' + base); const d = Object.assign({}, b, o); delete d.name; return M3.defInst(name, d); };

/* ---------- Speicherschonende Varianten (gleicher Klang, weniger Stütztöne) ---------- */
variant('strings', 'f_strings', {roots: span(36, 78, 6), range: [36, 81]});
variant('cello', 'f_cello', {roots: span(36, 66, 5), range: [36, 69]});
variant('choir_ah', 'f_choir', {roots: span(46, 76, 6), range: [44, 79]});
variant('choir_oo', 'f_choiro', {roots: span(46, 70, 6), range: [44, 73]});
variant('strings_trem', 'f_trem', {roots: span(60, 84, 6), range: [58, 87]});
variant('spic', 'f_spic', {roots: span(36, 66, 6), range: [34, 69]});
variant('horns', 'f_horns', {roots: span(42, 66, 6), range: [39, 69]});

/* ---------- Drehleier ----------
   Zwei Melodiesaiten (leicht gegeneinander verstimmt), nasaler Holzkorpus, Rad-Rauschen mit Raddrehung (~6 Hz),
   kein Vibrato, nur leichte Unruhe der Raddrehung (Tremolo 5–6 Hz, 5 %). Als Bordun (e2+b2) und als Melodie. */
const HG_BODY = [[260, 170, 1], [540, 260, 0.55], [1150, 420, 0.75], [2300, 800, 0.4], [3400, 1100, 0.15]];
const hgHarm = (cut) => (k, f) => Math.pow(k, -0.72) * formantGain(k * f, HG_BODY, 0.08) * lpw(k * f, cut, 3);
M3.defInst('hurdy', {type: 'sus', roots: span(38, 74, 6), sr: 22050, L: 2.5, A: 0.4, attack: 0.09, release: 0.45, gain: 0.85, range: [36, 77],
  voices: (m, l, r) => { const f = mtof(m);
    return [{f, amp: 1, pan: -0.2, vib: [5, 0, 0], drift: 1.6, atk: 0.07, harm: hgHarm(3800), onset: hgHarm(5200), onsetT: 0.1, trem: [6.2, 0.05]},
            {f: f * Math.pow(2, 4 / 1200), amp: 0.75, pan: 0.2, vib: [5, 0, 0], drift: 2, atk: 0.08, harm: hgHarm(3400), trem: [5.4, 0.06]}]; },
  noise: () => ({amp: 0.022, filt: [['hp', 700, 0.7], ['bp', 2300, 0.9], ['lp', 5000, 0.7]], am: [6.0, 0.55]}),
  chiff: () => ({amp: 0.07, t: 0.03, filt: [['bp', 1500, 1]]})});

/* ---------- Clàrsach (Drahtharfe) ----------
   Metallsaiten: hellerer Anschlag, längeres Klingen als die Konzertharfe, untere Moden doppelt (Schweben). */
M3.defInst('clarsach', {poly: 8, type: 'modal', roots: span(43, 91, 6), sr: 22050, gain: 0.8, range: [40, 94],
  len: m => clamp(7.5 * Math.pow(200 / mtof(m), 0.45), 2.2, 6),
  modes: (f, l, r) => { const out = [], tc = clamp(2.2 * Math.pow(200 / f, 0.5), 0.55, 2.4), B = 1.6e-5 * f / 100;
    for(let k = 1; k <= 32; k++){ const fk = f * k * Math.sqrt(1 + B * k * k), a = Math.abs(Math.sin(k * Math.PI * 0.18)) / Math.pow(k, 1.2) * lpw(fk, 5200, 2);
      out.push([fk, a, tc / (1 + 0.14 * (k - 1))]); if(k <= 4) out.push([fk * (1 + 0.0011 + 0.0007 * r()), a * 0.32, tc * 0.95]); }
    return out; },
  exc: () => ({amp: 0.04, t: 0.002, filt: [['bp', 2600, 1.2]]})});

/* ---------- Holz-Schlagwerk ---------- */
const LOG = (base) => (f, l, r) => { const b = base * (1 + (r() - 0.5) * 0.03); return [[b, 1, 0.12], [b * 2.47, 0.35, 0.05], [b * 3.9, 0.18, 0.03], [b * 0.5, 0.25, 0.06]]; };
M3.defInst('log_lo', fix({poly: 3, type: 'modal', rr: 3, sr: 22050, gain: 0.9, len: 0.7, modes: LOG(118), exc: () => ({amp: 0.25, t: 0.006, filt: [['bp', 900, 0.9]]})}));
M3.defInst('log_hi', fix({poly: 3, type: 'modal', rr: 3, sr: 22050, gain: 0.7, len: 0.6, modes: LOG(176), exc: () => ({amp: 0.25, t: 0.005, filt: [['bp', 1200, 0.9]]})}));
M3.defInst('bones', fix({poly: 2, type: 'modal', rr: 3, sr: 22050, gain: 0.32, len: 0.18,
  modes: (f, l, r) => { const b = 980 + r() * 90, d = 0.011 + r() * 0.004; return [[b, 1, 0.012], [b * 2.3, 0.45, 0.007], [b, 0.6, 0.012, {delay: d}], [b * 2.3, 0.25, 0.007, {delay: d}]]; },
  exc: () => ({amp: 0.35, t: 0.004, filt: [['bp', 2200, 1], ['lp', 4500, 0.7]]})}));
M3.defInst('leaves', fix({poly: 2, type: 'fn', rr: 3, sr: 22050, gain: 0.25,
  gen: (sr, r) => { const N = Math.round(0.42 * sr), x = noiseArr(N, r); filterChain(x, [['bp', 2100, 0.6], ['lp', 4800, 0.7]], sr);
    const g = new Float32Array(N); let a = 0; for(let i = 0; i < N; i++){ if(r() < 60 / sr) a = 0.5 + r() * 0.5; a *= 0.9992; g[i] = a; }   // körniges Rascheln
    for(let i = 0; i < N; i++){ const t = i / sr; x[i] *= (0.35 + g[i]) * Math.min(1, t / 0.03) * Math.exp(-t / 0.13); } return x; }}));

/* ---------- Natur (Lagerfeuer) ---------- */
/* Wind: nur Rauschen, langsam atmend; Schleife 6,4 s (Atem 2 × je Schleife) */
M3.defInst('f_wind', fix({type: 'sus', sr: 16000, L: 6.4, A: 0.3, attack: 1.5, release: 2.5, gain: 0.4,
  voices: () => [],
  noise: () => ({amp: 0.2, filt: [['hp', 220, 0.7], ['bp', 560, 1.2], ['lp', 1300, 0.7]], am: [0.3125, 0.9], atk: 0.3})}));   // schmaler, atmet mit Lücken
/* Feuer: dumpfes Flammenrauschen + vereinzelte Knackser (tief gefiltert), 4 s mit weichem Ein-/Ausblenden */
M3.defInst('f_fire', fix({poly: 3, type: 'fn', rr: 3, sr: 22050, stereo: true, gain: 0.5,
  gen: (sr, r) => { const N = Math.round(4.2 * sr), L = new Float32Array(N), R = new Float32Array(N);
    for(const ch of [L, R]){ const nz = noiseArr(N, r); filterChain(nz, [['lp', 420, 0.7], ['hp', 60, 0.7]], sr);
      for(let i = 0; i < N; i++) ch[i] = nz[i] * 0.14 * (0.8 + 0.2 * Math.sin(TAU * 0.7 * i / sr + r()));
      const np = 10 + Math.floor(r() * 8);
      for(let j = 0; j < np; j++){ const t0 = Math.floor((0.25 + r() * 3.6) * sr), n = Math.round((0.004 + r() * 0.012) * sr), b = noiseArr(n, r);
        filterChain(b, [['bp', 900 + r() * 1700, 1.2], ['lp', 3500, 0.7]], sr); const a = (0.25 + r() * 0.75) * (r() < 0.2 ? 1.6 : 1);
        for(let i = 0; i < n && t0 + i < N; i++) ch[t0 + i] += b[i] * a * Math.exp(-i / (n * 0.3)); } }
    for(let i = 0; i < N; i++){ const t = i / sr, e = Math.min(1, t / 0.35, (N / sr - t) / 0.35); L[i] *= e; R[i] *= e; }
    return [L, R]; }}));
/* Waldkauz: zwei weiche, tiefe Rufe ("huu … hu-huu"), Atemanteil, leicht fallend */
M3.defInst('owl', fix({poly: 1, type: 'fn', rr: 2, sr: 16000, gain: 0.3,
  gen: (sr, r) => { const N = Math.round(2.0 * sr), x = new Float32Array(N), f0 = 360 + r() * 30, br = noiseArr(N, r); filterChain(br, [['bp', f0 * 1.05, 4]], sr);
    const calls = [[0.0, 0.42, 1.0], [0.85, 0.16, 0.7], [1.08, 0.6, 0.9]]; let p = 0;
    for(let i = 0; i < N; i++){ const t = i / sr; let a = 0, fr = f0;
      for(const [s, d, g] of calls){ if(t >= s && t < s + d){ const u = (t - s) / d; a = g * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.62 ? 1 : Math.max(0, 1 - (u - 0.62) / 0.38)); fr = f0 * (1.02 - 0.06 * u); } }
      p += TAU * fr / sr; x[i] = a * (Math.sin(p) + 0.12 * Math.sin(2 * p) + br[i] * 0.5); }
    filterChain(x, [['lp', 1400, 0.7]], sr); return x; }}));
})(typeof module === 'object' && module.exports ? require('./engine.js') : self.M3);
