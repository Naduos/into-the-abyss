/* ===== Musik-Engine v3 – Instrumente für das Berg-Biom (The Shattered Peaks) =====
   Eigene Datei (Erweiterung über M3.defInst / M3.ROOMS, engine.js und instruments.js bleiben unverändert).
   Namen mit Vorsilbe mt_ (keine Kollision mit anderen Biomen):
     mt_hardanger  Hardanger-Fiedel: nasal, mit Resonanzsaiten-Schimmer (reine, nicht vibrierende Teiltöne mit langsamem Einsatz)
     mt_lyre       Kantele/Leier (gezupft, Karplus-Strong, zwei Saiten je Ton, lang klingend)
     mt_throat     Kehlgesang-Bordun (tiefe Stimme mit Untertono­ktave wie Kargyraa, enger Oberton-Formant)
     mt_overtone   Obertonpfeifen (fast reiner Sinus mit Atem) – Melodie auf den Teiltönen des Borduns
     mt_hum        tiefer Männerchor summend ("mm", geschlossener Mund)
     mt_lur        archaisches Horn (Lure/Bukkehorn): zwei Spieler, rau, starker Ansatz-Glide, Atem
     mt_wind       Wind (gefiltertes Rauschen, langsame Böen; Tonhöhe = Mittenfrequenz des Heulens)
     mt_drum       große Kriegstrommel (tiefer als Taiko, länger klingend)
     mt_frame      Rahmentrommel (Runentrommel), mittel, trocken
     mt_crystal    Kristall/Glas (Aegis-Schichten des Bosses), weich angeschlagen, inharmonisch, dezent
     mt_fire       Lagerfeuer-Knistern (frei generiert, leise)
   Raum: M3.ROOMS.peaks (weites Tal mit deutlichem Bergecho). */
(function(M3){
'use strict';
const {formantGain, noiseArr, filterChain} = M3.dsp, {mtof, clamp} = M3.util;
const span = (lo, hi, st) => { const a = []; for(let m = lo; m <= hi; m += st) a.push(m); return a; };
const lpw = (fk, fc, p = 2) => 1 / (1 + Math.pow(fk / fc, p));
const fix = (o) => Object.assign({pitched: false, roots: [60]}, o);
function ensemble(n, f, r, o){
  const vs = [];
  for(let i = 0; i < n; i++){
    const x = n > 1 ? i / (n - 1) * 2 - 1 : 0;
    vs.push({f: f * Math.pow(2, ((r() * 2 - 1) * (o.spread || 0)) / 1200), amp: 1 / Math.sqrt(n) * (0.85 + 0.3 * r()),
      pan: x * (o.width != null ? o.width : 0.7) + (r() - 0.5) * 0.1,
      vib: [o.vib ? o.vib[0] + r() * (o.vib[1] - o.vib[0]) : 5, o.vdep ? o.vdep[0] + r() * (o.vdep[1] - o.vdep[0]) : 0, o.vdel || 0],
      drift: o.drift || 2, delay: (o.stagger || 0) * r(), atk: o.atk != null ? o.atk * (0.8 + 0.4 * r()) : 0.06,
      harm: o.harm, onset: o.onset, onsetT: o.onsetT, scoop: o.scoop ? [o.scoop[0] * (0.7 + 0.6 * r()), o.scoop[1]] : null});
  }
  return vs;
}

/* ---------- Raum: weites Tal, langer weicher Nachhall, Bergecho ~0,45 s ---------- */
M3.ROOMS.peaks = {t60: [3.4, 2.7, 1.2], pre: 0.028, er: [5, 0.14, 0.22], echo: [0.46, 0.16], len: 4.2, width: 1};

/* ---------- Hardanger-Fiedel ---------- */
const HB_BODY = [[300, 200, 0.75], [620, 320, 0.6], [1250, 520, 0.55], [2900, 1000, 1.0], [4200, 1400, 0.3]];
M3.defInst('mt_hardanger', {type: 'sus', roots: span(55, 91, 6), sr: 24000, stereo: false, L: 2.5, A: 0.75, attack: 0.04, release: 0.5, gain: 0.95, range: [55, 93],
  voices: (m, l, r) => { const f = mtof(m);
    const main = {f, amp: 1, vib: [5.9, 9, 0.22], drift: 4, atk: 0.06,
      harm: (k, fv) => Math.pow(k, -0.88) * formantGain(k * fv, HB_BODY, 0.12) * lpw(k * fv, 5600, 3),
      onset: (k, fv) => Math.pow(k, -0.7) * formantGain(k * fv, HB_BODY, 0.2) * lpw(k * fv, 7000, 3), onsetT: 0.1};
    // Resonanzsaiten: reine Teiltöne 1, 2, 3, leicht verstimmt (Schweben), ohne Vibrato, schwellen langsam an
    const sym = [1, 2, 3].map(h => ({f: f * h + 0.4 + 0.4 * r(), amp: 0.075 / h, vib: [5, 0, 0], drift: 0.3, atk: 0.45 + 0.2 * r(), harm: k => k === 1 ? 1 : 0}));
    return [main, ...sym]; },
  noise: () => ({amp: 0.02, filt: [['hp', 1300, 0.7], ['bp', 3100, 0.8], ['lp', 6200, 0.7]]}),
  chiff: () => ({amp: 0.06, t: 0.03, filt: [['bp', 2600, 0.9]]})});

/* ---------- Kantele/Leier ---------- */
M3.defInst('mt_lyre', {poly: 8, type: 'ks', roots: span(45, 81, 6), sr: 24000, gain: 1.15, range: [43, 86],
  ks: (f, l, r) => ({courses: [0, 1.6], t60: clamp(3.2 * Math.pow(220 / f, 0.4), 1.2, 4.2), bright: 7.5, pick: 0.21, damp: 0.24, len: 3.6,
    body: [['peak', 210, 1.2, 4], ['peak', 980, 1.3, 2], ['peak', 3000, 1, -3], ['lp', 6000, 0.7], ['hp', 70, 0.7]]})});

/* ---------- Kehlgesang ---------- */
M3.defInst('mt_throat', {type: 'sus', roots: [36, 42, 48, 54], sr: 16000, stereo: false, L: 3.2, A: 0.6, attack: 0.5, release: 1.1, gain: 0.9, range: [33, 57],
  voices: (m, l, r) => { const f = mtof(m), fm = [[460, 110, 1], [1100, 140, 0.45], [990, 45, 1.1], [2450, 220, 0.12]];
    return [{f, amp: 1, vib: [4.3, 5, 0.6], drift: 3, atk: 0.35, harm: (k, fv) => Math.pow(k, -0.55) * formantGain(k * fv, fm, 0.01) * lpw(k * fv, 3800, 3)},
      {f: f / 2, amp: 0.3, vib: [4.3, 5, 0.6], drift: 3, atk: 0.5, harm: (k, fv) => Math.pow(k, -1.1) * formantGain(k * fv, fm, 0.02) * lpw(k * fv, 2200, 3)}]; },
  noise: () => ({amp: 0.012, filt: [['bp', 1100, 1.2], ['hp', 300, 0.7]], atk: 0.4})});
M3.defInst('mt_overtone', {type: 'sus', roots: span(62, 86, 6), sr: 16000, stereo: false, L: 2.5, A: 0.6, attack: 0.18, release: 0.6, gain: 0.55, range: [60, 88],
  voices: (m, l, r) => [{f: mtof(m), amp: 1, vib: [4.8, 5, 0.45], drift: 3, atk: 0.14, harm: k => [1, 0.06, 0.025][k - 1] || 0}],
  noise: (m) => ({amp: 0.012, filt: [['bp', mtof(m), 4], ['lp', 4000, 0.7]]})});

/* ---------- Summender Männerchor ---------- */
const HUM = [[255, 70, 1], [900, 160, 0.05], [2200, 220, 0.025]];
M3.defInst('mt_hum', {type: 'sus', roots: span(33, 63, 6), sr: 16000, L: 2.8, A: 0.5, attack: 0.3, release: 0.9, gain: 1.0, range: [31, 66],
  voices: (m, l, r) => ensemble(7, mtof(m), r, {spread: 12, width: 0.85, vib: [4.3, 5.6], vdep: [6, 14], drift: 6, stagger: 0.08, atk: 0.25,
    harm: (k, fv) => Math.pow(k, -1.25) * formantGain(k * fv, HUM, 0.015) * lpw(k * fv, 2600, 3)}),
  noise: () => ({amp: 0.01, filt: [['bp', 300, 1.0]], atk: 0.3})});

/* ---------- Lure / Bukkehorn ---------- */
const lurHarm = (cut, tilt, bell) => (k, f) => { const fk = k * f; return Math.pow(k, -tilt) * lpw(fk, cut, 3) * (1 + bell * formantGain(fk, [[620, 380, 1], [1500, 700, 0.5]], 0)); };
M3.defInst('mt_lur', {type: 'sus', roots: span(40, 76, 6), layers: [0.6, 1], sr: 22050, stereo: false, L: 2.2, A: 0.55, attack: 0.07, release: 0.6, gain: 1.0, range: [38, 78],
  voices: (m, l, r) => ensemble(2, mtof(m), r, {spread: 9, width: 0.35, vdep: [0, 4], drift: 6, stagger: 0.04, atk: l ? 0.08 : 0.13,
    harm: l ? lurHarm(1800, 0.85, 0.9) : lurHarm(950, 1.05, 0.6), onset: lurHarm(l ? 700 : 480, 1.2, 0.2), onsetT: l ? 0.13 : 0.2, scoop: [-42, 0.14]}),
  noise: (m, l) => ({amp: l ? 0.03 : 0.024, filt: [['bp', 1200, 0.9], ['lp', 4000, 0.7]]})});

/* ---------- Wind ---------- */
M3.defInst('mt_wind', {type: 'sus', roots: [52, 68], sr: 12000, L: 8, A: 1.0, attack: 1.6, release: 2.6, gain: 0.8, range: [40, 80],
  voices: () => [],
  noise: (m) => ({amp: 0.3, filt: [['bp', mtof(m) * 1.6, 1.6], ['lp', 2600, 0.7], ['hp', 120, 0.7]], am: [0.125, 0.75], atk: 0.8})});

/* ---------- Schlagwerk ---------- */
M3.defInst('mt_drum', fix({poly: 3, type: 'modal', layers: [0.6, 1], rr: 3, sr: 22050, gain: 1.15, len: 2.4,
  modes: (f, l, r) => { const b = 45 + r() * 4, g = {glide: [1.2, 0.05]};
    return [[b, 1, 0.6, g], [b * 1.58, 0.5, 0.34, g], [b * 2.14, 0.3, 0.22, g], [b * 2.92, 0.15, 0.13, g], [b * 3.6, 0.08, 0.08, g]]; },
  exc: (f, l) => ({amp: l ? 0.55 : 0.22, t: 0.018, filt: [['lp', l ? 1100 : 550, 0.7]]})}));
M3.defInst('mt_frame', fix({poly: 3, type: 'modal', rr: 4, layers: [0.6, 1], sr: 22050, gain: 0.85, len: 1.1,
  modes: (f, l, r) => { const b = 104 + r() * 12, g = {glide: [1.06, 0.02]}; return [[b, 1, 0.16, g], [b * 1.52, 0.5, 0.1, g], [b * 2.31, 0.28, 0.06], [b * 3.08, 0.14, 0.04]]; },
  exc: (f, l) => ({amp: l ? 0.45 : 0.25, t: 0.01, filt: [['bp', l ? 1500 : 1000, 0.8]]})}));
M3.defInst('mt_crystal', {poly: 5, type: 'modal', roots: span(60, 84, 12), sr: 22050, stereo: true, gain: 0.6, range: [55, 90],
  len: m => clamp(4 * Math.pow(523 / mtof(m), 0.4), 2.2, 4),
  modes: (f, l, r) => { const tc = clamp(1.4 * Math.pow(523 / f, 0.4), 0.6, 1.8), out = [];
    [[1, 1, 1], [2.32, 0.28, 0.5], [4.25, 0.1, 0.25], [6.63, 0.03, 0.12]].forEach(([q, a, d]) => { out.push([f * q, a * 0.7, tc * d, {pan: -0.4, atk: 0.004}], [f * q + 0.6 + r() * 0.5, a * 0.5, tc * d * 0.9, {pan: 0.4, atk: 0.004}]); });
    return out; },
  exc: () => ({amp: 0.02, t: 0.002, filt: [['bp', 2500, 1]]})});
M3.defInst('mt_fire', fix({poly: 2, type: 'fn', rr: 3, gain: 0.3, stereo: true, sr: 22050,
  gen: (sr, r) => { const N = Math.round(2.6 * sr), L = new Float32Array(N), R = new Float32Array(N);
    for(const ch of [L, R]){ const nz = noiseArr(N, r); filterChain(nz, [['lp', 500, 0.7], ['hp', 60, 0.7]], sr);   // leises Brausen
      for(let i = 0; i < N; i++){ const t = i / sr; ch[i] = nz[i] * 0.35 * Math.min(1, t / 0.6) * Math.min(1, (N - i) / sr / 0.6); } }
    const pops = 14 + Math.floor(r() * 8);
    for(let p = 0; p < pops; p++){ const at = Math.floor((0.2 + r() * 2.2) * sr), n = Math.floor((0.006 + r() * 0.016) * sr), x = noiseArr(n, r), fc = 600 + r() * 1100;
      filterChain(x, [['bp', fc, 1.2]], sr); const a = (0.25 + r() * 0.75) * (r() < 0.15 ? 1.6 : 1), pan = r();
      for(let i = 0; i < n && at + i < N; i++){ const e = Math.exp(-i / (n * 0.25)) * a; L[at + i] += x[i] * e * (1 - pan) * 1.5; R[at + i] += x[i] * e * pan * 1.5; } }
    return [L, R]; }}));
})(typeof module === 'object' && module.exports ? require('./engine.js') : self.M3);
