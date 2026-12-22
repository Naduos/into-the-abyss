/* ===== Musik v3 – Zusatzinstrumente für "The Eternal Night" (Biom night) =====
   Wird nach engine.js + instruments.js geladen (Erweiterung über M3.defInst / M3.ROOMS, keine Änderung am Kern).
     harpsi    Cembalo (Karplus-Strong, 8'+4'-Register, Kiel-Anriss, kurzer Nachklang)            36–84
     cbass     Kontrabass-Gruppe (dunkel, 4 Pulte, sehr tiefe Lage für Pedaltöne)                    28–60
     glass     Glasharmonika / "Orgel-Hauch": fast reine Sinusklänge mit Schweben, weicher Einsatz   55–91
     crickets  Grillen (leise, tiefer gefiltert, keine grellen Höhen) – Lagerfeuer
     owl       Waldkauz (zweisilbiger Ruf "hu – huhuu") – Lagerfeuer
     n_horns, n_mbox  Hornsatz/Spieluhr aus instruments.js mit niedrigerer Abtastrate (Speicher)
     wind      Nachtwind (8 s, langsames An-/Abschwellen, dunkel) – Lagerfeuer, Erkundungs-Intro
   Raum: M3.ROOMS.night – gotische Gruft/Schlosshalle (lang, dunkle Höhen). */
(function(M3){
'use strict';
const {formantGain, noiseArr, filterChain} = M3.dsp, {mtof, clamp} = M3.util;
const TAU = Math.PI * 2;
const span = (lo, hi, st) => { const a = []; for(let m = lo; m <= hi; m += st) a.push(m); return a; };
const lpw = (fk, fc, p = 2) => 1 / (1 + Math.pow(fk / fc, p));

M3.ROOMS.night = {t60: [4.6, 3.5, 1.5], pre: 0.03, er: [18, 0.1, 0.5], len: 4.6, width: 1};

/* Cembalo: zwei Saitenchöre (8' leicht verstimmt + 4'), heller Kielanriss nahe dem Steg, Resonanzboden */
M3.defInst('harpsi', {poly: 8, type: 'ks', roots: span(36, 84, 6), sr: 24000, gain: 0.8, range: [36, 86],
  ks: (f, l, r) => ({courses: [0, 2.5, 1200], t60: clamp(3.2 * Math.pow(110 / f, 0.45), 0.7, 3.4), bright: 16, pick: 0.08, damp: 0.12, len: 2.4,
    body: [['peak', 180, 1.4, 3], ['peak', 900, 1.2, 2], ['peak', 3200, 1, -3], ['lp', 6200, 0.7], ['hp', 70, 0.7]]})});

/* Kontrabässe: weiche Ensemble-Fläche, viel Grundton, Korpus tief */
const CB_BODY = [[110, 90, 1], [240, 160, 0.8], [620, 400, 0.4], [1500, 900, 0.3]];
const cbHarm = cut => (k, f) => Math.pow(k, -1.05) * formantGain(k * f, CB_BODY, 0.18) * lpw(k * f, cut, 3);
M3.defInst('cbass', {type: 'sus', roots: span(28, 58, 6), sr: 16000, L: 2.5, A: 0.5, attack: 0.1, release: 0.6, gain: 1.05, range: [28, 60],
  voices: (m, l, r) => { const f = mtof(m), vs = [];
    for(let i = 0; i < 4; i++) vs.push({f: f * Math.pow(2, (r() * 2 - 1) * 7 / 1200), amp: 0.5 * (0.85 + 0.3 * r()), pan: (i / 3 * 2 - 1) * 0.5,
      vib: [4.2 + r() * 1.2, 4 + r() * 5, 0.25], drift: 3, atk: 0.1 * (0.8 + 0.4 * r()), delay: 0.03 * r(), harm: cbHarm(2400), onset: cbHarm(3800), onsetT: 0.15});
    return vs; },
  noise: () => ({amp: 0.012, filt: [['hp', 500, 0.7], ['bp', 1400, 0.8], ['lp', 3500, 0.7]]}),
  chiff: () => ({amp: 0.05, t: 0.05, filt: [['bp', 900, 0.9]]})});

/* Glasharmonika: Grundton + schwache Obertöne, zwei leicht verstimmte Gläser (langsames Schweben), Reibegeräusch */
M3.defInst('glass', {type: 'sus', roots: span(55, 91, 6), sr: 16000, L: 2.5, A: 0.6, attack: 0.35, release: 1.2, gain: 0.7, range: [55, 93],
  voices: (m, l, r) => { const f = mtof(m), h = (k) => [1, 0.12, 0.05, 0.02][k - 1] || 0;
    return [{f, amp: 1, pan: -0.25, vib: [0.5, 2, 0], drift: 1, atk: 0.3, harm: h},
            {f: f * Math.pow(2, 3.5 / 1200), amp: 0.7, pan: 0.25, vib: [0.4, 2, 0], drift: 1, atk: 0.4, harm: h, trem: [1.3, 0.25]}]; },
  noise: (m) => ({amp: 0.006, filt: [['bp', mtof(m) * 2, 1.5], ['lp', 5000, 0.7]], atk: 0.4})});

/* Speicher-sparende Fassungen vorhandener Instrumente (Biom-Budget <= 60 MB): gleicher Klang, niedrigere Abtastrate */
M3.defInst('n_horns', Object.assign({}, M3.INST.horns, {sr: 16000}));          // Hornsatz: Obertöne liegen ohnehin < 6 kHz
M3.defInst('n_mbox', Object.assign({}, M3.INST.musicbox, {sr: 24000}));        // Spieluhr: ohne den grellsten Teilton (> 12 kHz)

/* ---- Nachtgeräusche (Lagerfeuer) ---- */
const fx = (o) => Object.assign({pitched: false, roots: [60], layers: [1], rr: 1}, o);
/* Grillen: Pulszüge eines gedämpften Trägers (~3,1 kHz statt hell zirpend), weich bandbegrenzt */
M3.defInst('crickets', fx({poly: 3, type: 'fn', rr: 2, stereo: true, sr: 22050, gain: 0.35,
  gen: (sr, r) => { const N = Math.round(3.2 * sr), L = new Float32Array(N), R = new Float32Array(N);
    for(let c = 0; c < 2; c++){ const f = 2900 + r() * 400, pan = c ? 0.65 : -0.55, rate = 22 + r() * 6, chirps = 3 + Math.floor(r() * 3);
      let t0 = 0.05 + r() * 0.4;
      for(let ch = 0; ch < chirps; ch++){ const pulses = 3 + Math.floor(r() * 2), a0 = 0.5 + 0.5 * r();
        for(let p = 0; p < pulses; p++){ const st = Math.round((t0 + p / rate) * sr), len = Math.round(0.022 * sr);
          for(let i = 0; i < len && st + i < N; i++){ const t = i / sr, e = Math.sin(Math.PI * i / len) ** 2 * a0, s = Math.sin(TAU * f * t + c) * e;
            L[st + i] += s * (1 - pan) * 0.5; R[st + i] += s * (1 + pan) * 0.5; } }
        t0 += 0.35 + r() * 0.35; } }
    filterChain(L, [['lp', 4200, 0.7]], sr); filterChain(R, [['lp', 4200, 0.7]], sr); return [L, R]; }}));
/* Waldkauz: "hu" (kurz) – Pause – "huhuu" mit leichtem Tonhöhenbogen, gehauchter Ton */
M3.defInst('owl', fx({poly: 1, type: 'fn', sr: 22050, gain: 0.5,
  gen: (sr, r) => { const N = Math.round(2.6 * sr), x = new Float32Array(N), nz = noiseArr(N, r); filterChain(nz, [['bp', 420, 3]], sr);
    const calls = [[0.05, 0.32, 1], [0.95, 0.14, 0.7], [1.13, 0.75, 1]];
    let ph = 0;
    for(let n = 0; n < N; n++){ const t = n / sr; let e = 0, fr = 0;
      for(const [st, d, a] of calls){ if(t >= st && t < st + d){ const u = (t - st) / d; e = a * Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.35) ; fr = 395 * (1 + 0.06 * Math.sin(Math.PI * u) - 0.04 * u); } }
      ph += TAU * (fr || 395) / sr; x[n] = (Math.sin(ph) + 0.12 * Math.sin(2 * ph)) * e * 0.8 + nz[n] * e * 0.9; }
    return x; }}));
/* Nachtwind: dunkles Rauschen, Bandpass wandert langsam, An-/Abschwellen über 8 s (überlappend gespielt = durchgehend) */
M3.defInst('wind', fx({poly: 2, type: 'fn', stereo: true, sr: 16000, gain: 0.26,
  gen: (sr, r) => { const N = Math.round(8 * sr), out = [];
    for(let c = 0; c < 2; c++){ const x = noiseArr(N, r), y = new Float32Array(N); let lp1 = 0, lp2 = 0, bp1 = 0, bp2 = 0; const ph = r() * TAU;
      for(let n = 0; n < N; n++){ const t = n / sr, fc = 380 + 260 * Math.sin(TAU * 0.11 * t + ph) + 120 * Math.sin(TAU * 0.37 * t + c), w = TAU * fc / sr, q = 0.35;
        // Zustandsvariables Filter (Bandpass), langsam wandernd
        const hp = x[n] - lp1 - q * bp1; bp1 += w * hp; lp1 += w * bp1; lp2 += (bp1 - lp2) * 0.2;
        const sw = Math.sin(Math.PI * t / 8); y[n] = lp2 * sw * sw * (0.8 + 0.2 * Math.sin(TAU * 0.23 * t + ph)); }
      out.push(y); }
    return out; }}));
})(typeof module === 'object' && module.exports ? require('./engine.js') : self.M3);
