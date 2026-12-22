/* ===== Musik-Engine v3 – Instrumentenbibliothek =====
   Jedes Instrument: M3.defInst(name, {type, roots, sr, layers, rr, gain, attack, release, range, ...Generator-Parameter}).
   Namen, Tonumfang (range, MIDI) und Einsatz stehen in README.md (Tabelle). Neue Instrumente nach demselben Muster
   anlegen; Pegel so wählen, dass mf in der Mitte des Umfangs etwa gleich laut ist wie 'strings'. */
(function(M3){
'use strict';
const {formantGain, Biquad, noiseArr, filterChain} = M3.dsp, {mtof, clamp} = M3.util;
const TAU = Math.PI * 2;
const span = (lo, hi, st) => { const a = []; for(let m = lo; m <= hi; m += st) a.push(m); return a; };
const lpw = (fk, fc, p = 2) => 1 / (1 + Math.pow(fk / fc, p));      // weicher Tiefpass für Obertonkurven

/* Ensemble-Stimmen: n Stimmen, Verstimmung ±spread Cent, Breite, Vibrato-Bereich */
function ensemble(n, f, r, o){
  const vs = [];
  for(let i = 0; i < n; i++){
    const x = n > 1 ? i / (n - 1) * 2 - 1 : 0;
    vs.push(Object.assign({
      f: f * Math.pow(2, ((r() * 2 - 1) * (o.spread || 0)) / 1200),
      amp: 1 / Math.sqrt(n) * (0.85 + 0.3 * r()),
      pan: x * (o.width != null ? o.width : 0.7) + (r() - 0.5) * 0.1,
      vib: [o.vib ? o.vib[0] + r() * (o.vib[1] - o.vib[0]) : 5, o.vdep ? o.vdep[0] + r() * (o.vdep[1] - o.vdep[0]) : 0, o.vdel || 0],
      drift: o.drift || 2,
      delay: (o.stagger || 0) * r(),
      atk: o.atk != null ? o.atk * (0.8 + 0.4 * r()) : 0.06,
      harm: o.harm, onset: o.onset, onsetT: o.onsetT, scoop: o.scoop ? [o.scoop[0] * (0.7 + 0.6 * r()), o.scoop[1]] : null,
      trem: o.trem ? [o.trem[0] + r() * (o.trem[1] - o.trem[0]), o.trem[2]] : null,
    }, o.extra ? o.extra(i, r) : {}));
  }
  return vs;
}

/* ---------- Streicher ---------- */
const STR_BODY = [[290, 180, 1.0], [520, 260, 0.7], [1100, 600, 0.45], [2600, 1400, 0.75], [4200, 1800, 0.22]];
const strHarm = (cut, tilt) => (k, f) => { const fk = k * f; return Math.pow(k, -tilt) * formantGain(fk, STR_BODY, 0.15) * lpw(fk, cut, 3); };
M3.defInst('strings', {type: 'sus', roots: span(36, 96, 6), sr: 24000, L: 2.5, A: 0.5, attack: 0.05, release: 0.55, gain: 1, range: [36, 96],
  voices: (m, l, r) => { const f = mtof(m); return ensemble(7, f, r, {spread: 9, width: 0.75, vib: [4.6, 6.2], vdep: [5, 11], drift: 3, stagger: 0.03, atk: 0.09,
    harm: strHarm(4300, 1.0), onset: strHarm(6500, 0.85), onsetT: 0.14}); },
  noise: (m, l) => ({amp: 0.012, filt: [['hp', 1200, 0.7], ['bp', 2800, 0.8], ['lp', 6000, 0.7]]}),
  chiff: (m, l) => ({amp: 0.05, t: 0.04, filt: [['bp', 2200, 0.8]]})});
M3.defInst('strings_trem', {type: 'sus', roots: span(36, 96, 6), sr: 22050, L: 2.5, A: 0.3, attack: 0.04, release: 0.4, gain: 1, range: [36, 96],
  voices: (m, l, r) => ensemble(7, mtof(m), r, {spread: 10, width: 0.8, vib: [4.6, 6], vdep: [3, 7], drift: 3, atk: 0.04, trem: [11, 14.5, 0.75], harm: strHarm(5000, 0.95)}),
  noise: () => ({amp: 0.02, filt: [['hp', 1300, 0.7], ['bp', 3000, 0.8], ['lp', 6000, 0.7]], am: [12.8, 0.7]})});
M3.defInst('spic', {poly: 3, type: 'sus', roots: span(36, 96, 6), oneShot: {len: 0.5, env: t => (t < 0.006 ? t / 0.006 : 1) * (0.8 * Math.exp(-t / 0.075) + 0.2 * Math.exp(-t / 0.22))},
  attack: 0, release: 0.12, gain: 2.4, range: [36, 96], rr: 2,
  voices: (m, l, r) => ensemble(5, mtof(m), r, {spread: 8, width: 0.7, vdep: [0, 2], drift: 2, atk: 0.004, stagger: 0.012, harm: strHarm(4500, 0.9)}),
  noise: () => ({amp: 0.045, filt: [['hp', 1000, 0.7], ['bp', 2400, 0.8], ['lp', 5500, 0.7]]}),
  chiff: () => ({amp: 0.2, t: 0.015, filt: [['bp', 1800, 1]]})});
const CELLO_BODY = [[210, 140, 1], [410, 220, 0.8], [880, 500, 0.45], [2000, 1200, 0.5], [3300, 1500, 0.28]];
M3.defInst('cello', {type: 'sus', roots: span(36, 76, 5), sr: 24000, stereo: false, L: 2.5, A: 0.75, attack: 0.07, release: 0.45, gain: 1, range: [36, 76],
  voices: (m, l, r) => [{f: mtof(m), amp: 1, vib: [5.6, 14, 0.18], drift: 4, atk: 0.12,
    harm: (k, f) => Math.pow(k, -1) * formantGain(k * f, CELLO_BODY, 0.12) * lpw(k * f, 4600, 3),
    onset: (k, f) => Math.pow(k, -0.8) * formantGain(k * f, CELLO_BODY, 0.2) * lpw(k * f, 6500, 3), onsetT: 0.15},
    {f: mtof(m) * Math.pow(2, 4 / 1200), amp: 0.25, vib: [5.2, 10, 0.2], drift: 3, atk: 0.15, harm: (k, f) => Math.pow(k, -1.2) * lpw(k * f, 3000, 3)}],
  noise: () => ({amp: 0.01, filt: [['hp', 800, 0.7], ['bp', 2200, 0.8], ['lp', 5000, 0.7]]}),
  chiff: () => ({amp: 0.05, t: 0.05, filt: [['bp', 1600, 0.9]]})});
const FID_BODY = [[290, 200, 0.8], [560, 300, 0.7], [1250, 700, 0.5], [2800, 1400, 0.9], [4600, 2000, 0.4]];
const soloStr = (cut, vib) => ({type: 'sus', roots: span(55, 91, 6), stereo: false, L: 2.5, A: 0.75, attack: 0.05, release: 0.4, gain: 0.95, range: [55, 93],
  voices: (m, l, r) => [{f: mtof(m), amp: 1, vib: [vib[0], vib[1], 0.16], drift: 4, atk: 0.07,
    harm: (k, f) => Math.pow(k, -0.9) * formantGain(k * f, FID_BODY, 0.12) * lpw(k * f, cut, 3),
    onset: (k, f) => Math.pow(k, -0.7) * formantGain(k * f, FID_BODY, 0.2) * lpw(k * f, cut * 1.3, 3), onsetT: 0.12}],
  noise: () => ({amp: 0.012, filt: [['hp', 1300, 0.7], ['bp', 3200, 0.8], ['lp', 6500, 0.7]]}),
  chiff: () => ({amp: 0.06, t: 0.035, filt: [['bp', 2600, 0.9]]})});
M3.defInst('violin', soloStr(5000, [5.8, 15]));
M3.defInst('fiddle', Object.assign(soloStr(6500, [6.3, 11]), {attack: 0.02}));       // keltische Fiedel: heller, weniger Vibrato

/* ---------- Pizzicato / Harfe / Zupfinstrumente ---------- */
M3.defInst('pizz', {poly: 6, type: 'modal', roots: span(36, 90, 6), stereo: true, sr: 24000, gain: 0.9, range: [36, 90], rr: 2,
  len: m => clamp(1.4 * Math.pow(130 / mtof(m), 0.5), 0.4, 1.6),
  modes: (f, l, r) => { const out = []; for(let c = 0; c < 3; c++){ const fc = f * Math.pow(2, (r() - 0.5) * 12 / 1200), dl = r() * 0.014, pan = c - 1 + (r() - 0.5) * 0.2;
      const tc = clamp(0.32 * Math.pow(130 / f, 0.5), 0.08, 0.4);
      for(let k = 1; k <= 24; k++) out.push([fc * k, Math.abs(Math.sin(k * Math.PI * 0.21)) / Math.pow(k, 1.3) * formantGain(fc * k, STR_BODY, 0.2), tc / (1 + 0.45 * (k - 1)), {delay: dl, pan: pan * 0.6}]); }
    return out; },
  exc: () => ({amp: 0.05, t: 0.004, filt: [['bp', 1200, 1]]})});
M3.defInst('harp', {poly: 8, type: 'modal', roots: span(31, 91, 6), sr: 24000, gain: 0.85, range: [31, 96],
  len: m => clamp(6 * 1.6 * Math.pow(130 / mtof(m), 0.6), 1.5, 5.5),
  modes: (f, l, r) => { const out = [], tc = clamp(1.6 * Math.pow(130 / f, 0.6), 0.28, 1.15), B = 1.2e-5 * f / 100;
    for(let k = 1; k <= 40; k++){ const fk = f * k * Math.sqrt(1 + B * k * k), a = Math.abs(Math.sin(k * Math.PI * 0.27)) / Math.pow(k, 1.35) * lpw(fk, 4500, 2);
      out.push([fk, a, tc / (1 + 0.22 * (k - 1))]); if(k <= 2) out.push([fk + 0.18 + r() * 0.1, a * 0.3, tc * 0.9]); }
    return out; },
  exc: (f) => ({amp: 0.03, t: 0.003, filt: [['bp', 2400, 1.2]]})});
M3.defInst('oud', {poly: 6, type: 'ks', roots: span(40, 76, 6), gain: 1.2, range: [40, 79],
  ks: (f, l, r) => ({courses: [0, 3.5], t60: clamp(2.4 * Math.pow(110 / f, 0.4), 0.8, 2.8), bright: 7, pick: 0.17, damp: 0.38, len: 3,
    body: [['peak', 120, 1.4, 5], ['peak', 300, 1.8, 3], ['peak', 2300, 1, -4], ['lp', 5200, 0.7]]})});
M3.defInst('kanun', {poly: 8, type: 'ks', roots: span(52, 88, 6), gain: 1.3, range: [50, 91],
  ks: (f, l, r) => ({courses: [-2.5, 0, 2.5], t60: clamp(2 * Math.pow(220 / f, 0.5), 0.6, 2.6), bright: 10, pick: 0.1, damp: 0.18, len: 2.6,
    body: [['peak', 260, 1.2, 3], ['peak', 3200, 1, 2], ['hp', 90, 0.7]]})});
M3.defInst('bouzouki', {poly: 6, type: 'ks', roots: span(48, 84, 6), gain: 1.3, range: [48, 86],       // irische Bouzouki (Wald): Doppelsaiten, metallisch
  ks: (f) => ({courses: [0, 4], t60: clamp(2.2 * Math.pow(200 / f, 0.4), 0.8, 2.6), bright: 11, pick: 0.12, damp: 0.25, len: 2.6,
    body: [['peak', 180, 1.5, 4], ['peak', 2600, 1, 2], ['lp', 7000, 0.7]]})});

/* ---------- Stabspiele / Glocken ---------- */
M3.defInst('celesta', {poly: 6, type: 'modal', roots: span(60, 102, 6), sr: 24000, gain: 0.75, range: [60, 108],
  len: m => clamp(6 * Math.pow(523 / mtof(m), 0.5), 1.2, 6),
  modes: (f, l, r) => { const tc = clamp(0.95 * Math.pow(523 / f, 0.5), 0.25, 1.1);
    return [[f, 1, tc], [f * 1.0009, 0.18, tc * 0.8], [f * 4.0, 0.16, tc * 0.25], [f * 6.1, 0.04, tc * 0.07], [f * 10.3, 0.025, 0.025]]; },
  exc: () => ({amp: 0.035, t: 0.003, filt: [['lp', 2500, 0.7]]})});
M3.defInst('musicbox', {poly: 6, type: 'modal', roots: span(64, 100, 6), gain: 0.7, range: [62, 103],
  len: m => clamp(6 * 1.1 * Math.pow(1046 / mtof(m), 0.5), 1.5, 6),
  modes: (f, l, r) => { const tc = clamp(1.1 * Math.pow(1046 / f, 0.5), 0.35, 1.4);
    return [[f, 1, tc], [f + 0.55 + r() * 0.3, 0.22, tc], [f * 2.0, 0.04, tc * 0.4], [f * 6.27, 0.12, tc * 0.18], [f * 17.55, 0.03, 0.03]]; },
  exc: () => ({amp: 0.06, t: 0.0015, filt: [['hp', 3500, 0.7]]})});
/* Glocke (Kirchenglocke): Schlagton = notierte Tonhöhe; Unterton, Terz (Moll), Quinte, Oktave, Doppel-Moden für Schweben */
const BELL = [[0.5, 0.45, 3.2], [1, 0.55, 2.2], [1.19, 0.42, 1.8], [1.5, 0.16, 1.2], [2.0, 0.62, 1.4], [2.52, 0.12, 0.8], [2.66, 0.2, 0.75], [3.01, 0.16, 0.6], [4.07, 0.12, 0.42], [5.2, 0.06, 0.25], [6.3, 0.035, 0.15]];
M3.defInst('bell', {poly: 3, type: 'modal', roots: span(36, 84, 12), stereo: false, gain: 0.8, range: [33, 88], sr: 24000,
  len: m => clamp(7 * 3.2 * Math.pow(130 / mtof(m), 0.3) * 0.45, 3, 9),
  modes: (f, l, r) => { const s = Math.pow(130 / f, 0.3), out = []; BELL.forEach(([q, a, tc], i) => { const fq = f * q; out.push([fq, a * 0.6, tc * s, {pan: -0.3}], [fq + 0.25 + r() * 0.35, a * 0.45, tc * s * 0.95, {pan: 0.3}]); }); return out; },
  exc: (f) => ({amp: 0.06, t: 0.008, filt: [['bp', Math.min(4000, f * 3), 0.8]]})});
M3.defInst('tubular', {poly: 3, type: 'modal', roots: span(55, 79, 12), gain: 1.0, range: [55, 84],
  len: 5, modes: (f, l, r) => { const tc = 1.2; return [[f, 0.35, tc], [f * 2, 0.15, tc * 0.6], [f * 2.76, 0.5, tc * 0.8], [f * 5.4, 0.45, tc * 0.45], [f * 8.93, 0.15, tc * 0.25], [f * 13.3, 0.03, 0.12]]; },
  exc: () => ({amp: 0.08, t: 0.003, filt: [['bp', 3000, 1]]})});

/* ---------- Chor (Formantsynthese) ---------- */
const VOW = {      // [Frequenz, Bandbreite, Gewicht] – männlich / weiblich
  a: {m: [[650, 90, 1], [1080, 110, 0.5], [2650, 170, 0.28], [2900, 200, 0.22], [3250, 250, 0.1]], f: [[800, 100, 1], [1150, 120, 0.5], [2800, 170, 0.22], [3500, 220, 0.1], [4950, 300, 0.04]]},
  o: {m: [[400, 80, 1], [800, 90, 0.45], [2600, 160, 0.1], [2800, 180, 0.08], [3000, 200, 0.04]], f: [[450, 80, 1], [850, 100, 0.4], [2830, 160, 0.06], [3500, 200, 0.04], [4950, 300, 0.02]]},
  u: {m: [[350, 70, 1], [600, 80, 0.2], [2400, 150, 0.03], [2700, 170, 0.02], [2900, 200, 0.01]], f: [[325, 60, 1], [700, 80, 0.15], [2700, 160, 0.02], [3800, 200, 0.01], [4950, 300, 0.01]]},
  e: {m: [[400, 70, 1], [1700, 100, 0.4], [2600, 160, 0.25], [3200, 200, 0.12], [3580, 250, 0.06]], f: [[350, 60, 1], [2000, 100, 0.35], [2800, 160, 0.25], [3600, 200, 0.1], [4950, 300, 0.04]]},
};
const fmBlend = (vow, f) => { const w = clamp((f - 160) / 160, 0, 1), M = VOW[vow].m, F = VOW[vow].f; return M.map((x, i) => [x[0] * (1 - w) + F[i][0] * w, x[1] * (1 - w) + F[i][1] * w, x[2] * (1 - w) + F[i][2] * w]); };
const choir = (vow, o = {}) => ({type: 'sus', roots: span(o.lo || 40, o.hi || 84, 6), sr: 22050, L: 2.8, A: 0.5, attack: 0.18, release: 0.7, gain: o.gain || 1, range: [o.lo || 40, o.hi || 86],
  voices: (m, l, r) => { const f = mtof(m), fm = o.male ? VOW[vow].m.map(x => x.slice()) : fmBlend(vow, f);
    if(o.dark) fm.forEach(x => { x[0] *= 0.94; });
    const tilt = o.tilt || 1.32;
    return ensemble(o.n || 8, f, r, {spread: 13, width: 0.85, vib: [4.4, 5.8], vdep: [8, 20], drift: 6, stagger: 0.08, atk: 0.2,
      harm: (k, fv) => Math.pow(k, -tilt) * formantGain(k * fv, fm, 0.012) * lpw(k * fv, 5200, 3)}); },
  noise: (m) => { const fm = fmBlend(vow, mtof(m)); return {amp: 0.022, filt: [['bp', fm[1][0], 1.2], ['hp', 300, 0.7]], atk: 0.3}; }});
M3.defInst('choir_ah', choir('a'));
M3.defInst('choir_oo', choir('u', {gain: 1.05}));
M3.defInst('choir_oh', choir('o'));
M3.defInst('choir_male', choir('o', {male: true, lo: 36, hi: 66, dark: true, n: 8}));
M3.defInst('choir_male_ah', choir('a', {male: true, lo: 36, hi: 66, n: 8}));

/* ---------- Orgel (Pfeifenregister als Stimmen) ---------- */
const PRINC = (k, f) => Math.pow(k, -1.45) * (k % 2 ? 1 : 0.85) * lpw(k * f, 6000, 2);
const GEDACKT = (k, f) => (k === 1 ? 1 : k === 3 ? 0.14 : k === 2 ? 0.035 : k === 5 ? 0.04 : 0) * lpw(k * f, 5000, 2);
const FLUTE = (k, f) => (k === 1 ? 1 : k === 2 ? 0.16 : k === 3 ? 0.06 : k === 4 ? 0.02 : 0);
const REED = (k, f) => Math.pow(k, -0.62) * formantGain(k * f, [[1300, 900, 1], [2600, 1200, 0.5]], 0.25) * lpw(k * f, 6200, 3);
function organVoices(ranks, m, r, o = {}){
  const f = mtof(m);
  return ranks.map(([ratio, amp, harm], i) => { let q = ratio; while(f * q > 3600 && q > 2) q /= 2;   // Mixtur repetiert in der Höhe
    return {f: f * q * Math.pow(2, (r() - 0.5) * 2.4 / 1200), amp, harm, pan: ((i % 2) ? 1 : -1) * (0.15 + 0.35 * r()),
      vib: o.trem ? [o.trem[0], o.trem[1], 0] : [5, 0, 0], drift: 0.4, atk: 0.035 + 0.05 * (ratio < 1 ? 1 : 1 / ratio), delay: (ratio < 1 ? 0.02 : 0) + 0.01 * r(),
      trem: o.trem ? [o.trem[0], o.trem[2]] : null}; });
}
M3.defInst('organ', {type: 'sus', roots: span(36, 90, 6), L: 2.5, A: 0.35, attack: 0.02, release: 0.35, gain: 0.85, range: [24, 96],
  voices: (m, l, r) => organVoices([[0.5, 0.42, GEDACKT], [1, 1, PRINC], [1, 0.35, GEDACKT], [2, 0.55, PRINC], [3, 0.2, PRINC], [4, 0.28, PRINC], [6, 0.13, PRINC], [8, 0.1, PRINC], [12, 0.06, PRINC]], m, r),
  noise: () => ({amp: 0.012, filt: [['bp', 1100, 0.5]]}),
  chiff: (m) => ({amp: 0.06, t: 0.03, filt: [['bp', Math.min(5000, mtof(m) * 4), 2]]})});
M3.defInst('organ_soft', {type: 'sus', roots: span(36, 90, 6), sr: 24000, L: 2.5, A: 0.4, attack: 0.03, release: 0.4, gain: 0.85, range: [24, 96],
  voices: (m, l, r) => organVoices([[1, 1, GEDACKT], [2, 0.38, FLUTE], [1, 0.25, FLUTE]], m, r, {trem: [6.0, 4, 0.16]}),
  noise: () => ({amp: 0.02, filt: [['bp', 900, 0.5]]}),
  chiff: (m) => ({amp: 0.12, t: 0.035, filt: [['bp', Math.min(5000, mtof(m) * 3), 2]]})});
M3.defInst('organ_reed', {type: 'sus', roots: span(36, 84, 6), sr: 24000, L: 2.0, A: 0.35, attack: 0.02, release: 0.3, gain: 0.8, range: [30, 90],
  voices: (m, l, r) => organVoices([[1, 1, REED], [1, 0.6, PRINC], [2, 0.3, PRINC], [0.5, 0.3, GEDACKT]], m, r),
  chiff: (m) => ({amp: 0.05, t: 0.02, filt: [['bp', 2000, 1]]})});

/* ---------- Blech ---------- */
const hornHarm = (cut, tilt, bell) => (k, f) => { const fk = k * f; return Math.pow(k, -tilt) * lpw(fk, cut, 3) * (1 + bell * formantGain(fk, [[1100, 700, 1]], 0)); };
M3.defInst('horns', {type: 'sus', roots: span(36, 84, 6), layers: [0.6, 1], sr: 22050, L: 2.0, A: 0.4, attack: 0.04, release: 0.5, gain: 1, range: [34, 80],
  voices: (m, l, r) => ensemble(4, mtof(m), r, {spread: 7, width: 0.6, vdep: [0, 3], drift: 3, stagger: 0.025, atk: l ? 0.06 : 0.1,
    harm: l ? hornHarm(1500, 0.9, 0.6) : hornHarm(780, 1.1, 0.2), onset: hornHarm(l ? 650 : 420, 1.2, 0), onsetT: l ? 0.12 : 0.18, scoop: [-22, 0.08]}),
  noise: (m, l) => ({amp: 0.012, filt: [['bp', 1400, 0.8]]})});
M3.defInst('brass', {type: 'sus', roots: span(36, 84, 6), layers: [0.6, 1], sr: 24000, L: 2.0, A: 0.35, attack: 0.025, release: 0.4, gain: 0.95, range: [34, 82],
  voices: (m, l, r) => ensemble(4, mtof(m), r, {spread: 6, width: 0.6, vdep: [0, 3], drift: 2.5, stagger: 0.02, atk: l ? 0.035 : 0.07,
    harm: l ? (k, f) => Math.pow(k, -0.55) * lpw(k * f, 3400, 2.5) * formantGain(k * f, [[1400, 900, 1], [2700, 1200, 0.4]], 0.35) : hornHarm(1200, 0.95, 0.3),
    onset: hornHarm(l ? 900 : 600, 1.1, 0), onsetT: l ? 0.08 : 0.12, scoop: [-18, 0.06]}),
  noise: () => ({amp: 0.012, filt: [['bp', 1800, 0.8]]})});
M3.defInst('horn_solo', {type: 'sus', roots: span(41, 77, 6), sr: 22050, stereo: false, L: 2.5, A: 0.6, attack: 0.05, release: 0.45, gain: 0.95, range: [41, 77],
  voices: (m, l, r) => [{f: mtof(m), amp: 1, vib: [5, 5, 0.3], drift: 3, atk: 0.09, harm: hornHarm(1100, 1.0, 0.45), onset: hornHarm(500, 1.2, 0), onsetT: 0.15, scoop: [-20, 0.08]}],
  noise: () => ({amp: 0.012, filt: [['bp', 1300, 0.8]]})});

/* ---------- Holzbläser ---------- */
const wind = (h, o) => ({type: 'sus', roots: span(o.lo, o.hi, 6), stereo: false, L: 2.5, A: 0.7, attack: o.attack || 0.04, release: o.release || 0.25, gain: o.gain || 0.9, range: [o.lo, o.hi + 3],
  voices: (m, l, r) => [{f: mtof(m), amp: 1, vib: [o.vib[0], o.vib[1], o.vib[2]], drift: o.drift || 4, atk: o.atk || 0.05, harm: (k, f) => h[k - 1] || 0}],
  noise: (m) => ({amp: o.breath * 0.45, filt: [['bp', mtof(m) * (o.nb || 2), 0.9], ['lp', 4500, 0.7], ['hp', 250, 0.7]]}),   // Atem dezent
  chiff: (m) => ({amp: o.chiff || 0.15, t: 0.025, filt: [['bp', Math.min(6000, mtof(m) * 3), 1.2]]})});
M3.defInst('flute', wind([1, 0.22, 0.08, 0.04, 0.015], {lo: 60, hi: 96, vib: [5.2, 12, 0.25], breath: 0.05, chiff: 0.12}));
M3.defInst('low_whistle', wind([1, 0.12, 0.08, 0.025, 0.012], {lo: 55, hi: 86, vib: [5.0, 10, 0.3], breath: 0.09, chiff: 0.22, nb: 2.2, gain: 0.95}));
M3.defInst('ney', wind([1, 0.32, 0.18, 0.1, 0.05, 0.025], {lo: 52, hi: 84, vib: [5.8, 16, 0.25], breath: 0.22, chiff: 0.3, nb: 1.6, drift: 6, attack: 0.08, gain: 0.95}));
M3.defInst('clarinet', wind([1, 0.03, 0.45, 0.02, 0.22, 0.015, 0.1, 0.01, 0.04], {lo: 50, hi: 86, vib: [5, 4, 0.3], breath: 0.025, chiff: 0.06, gain: 0.85}));

/* ---------- Flächen / Drones ---------- */
M3.defInst('pad', {type: 'sus', roots: span(36, 84, 6), sr: 22050, L: 3.2, A: 0.3, attack: 0.8, release: 1.6, gain: 0.8, range: [30, 90],
  voices: (m, l, r) => ensemble(6, mtof(m), r, {spread: 16, width: 0.9, vib: [0.4, 0.8], vdep: [3, 6], drift: 7, atk: 0.2, harm: (k, f) => (1 / k) * lpw(k * f, 1400, 2.4)}),
  noise: () => ({amp: 0.02, filt: [['bp', 1800, 0.5]], am: [0.4, 0.5]})});
M3.defInst('drone', {type: 'sus', roots: span(24, 54, 6), sr: 16000, L: 3.2, A: 0.3, attack: 2, release: 3, gain: 0.9, range: [24, 60],
  voices: (m, l, r) => ensemble(4, mtof(m), r, {spread: 6, width: 0.6, vdep: [0, 2], drift: 4, atk: 0.2, harm: (k, f) => [1, 0.55, 0.3, 0.18, 0.1, 0.06][k - 1] || 0.02 / k}),
  noise: () => ({amp: 0.05, filt: [['lp', 220, 0.7], ['hp', 30, 0.7]], am: [0.8, 0.6]})});

/* ---------- Schlagwerk ---------- */
const fix = (o) => Object.assign({pitched: false, roots: [60]}, o);
/* Pauke (gestimmt): Hauptmoden 1 : 1,5 : 1,99 : 2,44 : 2,89 + dumpfer Grundmodus */
M3.defInst('timp', {poly: 3, type: 'modal', roots: [38, 43, 48, 53], layers: [0.6, 1], gain: 1.1, range: [36, 57], rr: 2, len: 3.2, sr: 22050,
  modes: (f, l, r) => { const A = l ? [1, 0.55, 0.34, 0.2, 0.12] : [1, 0.32, 0.13, 0.06, 0.025], g = {glide: [1 + 0.02 + 0.01 * r(), 0.09]};
    return [[f, A[0], 0.85, g], [f * 1.504, A[1], 0.55, g], [f * 1.988, A[2], 0.42, g], [f * 2.44, A[3], 0.3, g], [f * 2.89, A[4], 0.2, g], [f * 0.62, 0.5, 0.07], [f * 1.08, 0.15, 0.1]]; },
  exc: (f, l) => ({amp: l ? 0.3 : 0.12, t: 0.012, filt: [['lp', l ? 1600 : 600, 0.7]]})});
M3.defInst('gran_cassa', fix({poly: 2, type: 'modal', layers: [0.6, 1], rr: 3, sr: 22050, gain: 1.1, len: 2.6,
  modes: (f, l, r) => { const b = 42 + r() * 4, g = {glide: [1.07, 0.06]}; return [[b, 1, 0.55, g], [b * 1.62, 0.45, 0.32, g], [b * 2.3, 0.25, 0.2, g], [b * 3.1, 0.12, 0.12, g]]; },
  exc: (f, l) => ({amp: l ? 0.5 : 0.2, t: 0.015, filt: [['lp', l ? 900 : 400, 0.7]]})}));
M3.defInst('taiko', fix({poly: 3, type: 'modal', layers: [0.6, 1], rr: 3, gain: 1.15, len: 2,
  modes: (f, l, r) => { const b = 58 + r() * 6, g = {glide: [1.28, 0.035]}; return [[b, 1, 0.42, g], [b * 1.9, 0.4, 0.22, g], [b * 2.8, 0.2, 0.14, g], [b * 3.7, 0.1, 0.08, g]]; },
  exc: (f, l) => ({amp: l ? 0.9 : 0.35, t: 0.02, filt: [['bp', 700, 0.9]]})}));
M3.defInst('taiko_rim', fix({poly: 2, type: 'modal', rr: 2, gain: 0.6, len: 0.4,
  modes: (f, l, r) => [[1750 + r() * 100, 1, 0.025], [2650, 0.5, 0.015], [4100, 0.2, 0.01]], exc: () => ({amp: 0.6, t: 0.006, filt: [['bp', 3000, 1.2]]})}));
M3.defInst('snare', fix({poly: 3, type: 'fn', layers: [0.55, 1], rr: 3, gain: 0.55,
  gen: (sr, r, m, l) => { const N = Math.round(0.7 * sr), x = new Float32Array(N), nz = noiseArr(N, r);
    filterChain(nz, [['hp', 1800, 0.7], ['bp', l ? 5200 : 3800, 0.6]], sr);
    const f1 = 182 + r() * 10, f2 = 330 + r() * 15; let p1 = 0, p2 = 0;
    for(let i = 0; i < N; i++){ const t = i / sr; p1 += TAU * f1 * (1 + 0.15 * Math.exp(-t / 0.01)) / sr; p2 += TAU * f2 / sr;
      x[i] = Math.sin(p1) * Math.exp(-t / 0.07) * 0.8 + Math.sin(p2) * Math.exp(-t / 0.05) * 0.35 + nz[i] * (l ? 1.1 : 0.7) * Math.exp(-t / (l ? 0.13 : 0.09)) * Math.min(1, t / 0.0015); }
    return x; }}));
M3.defInst('cymbal', fix({poly: 2, type: 'fn', layers: [0.6, 1], stereo: true, gain: 0.5,
  gen: (sr, r, m, l) => { const N = Math.round(4.5 * sr), L = new Float32Array(N), R = new Float32Array(N);
    for(let j = 0; j < 70; j++){ const f = 380 * Math.pow(26, r()), tc = 0.5 + 1.4 * r() * Math.pow(800 / f, 0.3), a = (0.3 + r()) / Math.sqrt(f / 400) * (l || f < 3500 ? 1 : 0.4), pan = r() * 2 - 1;
      let p = r() * TAU; const w = TAU * f / sr, kd = Math.exp(-1 / (tc * sr)); let e = a; const bl = l ? 0.004 : 0.06;
      for(let i = 0; i < N; i++){ const s = Math.sin(p) * e * (1 - Math.exp(-i / (bl * sr))); p += w; e *= kd; L[i] += s * (1 - pan) * 0.5; R[i] += s * (1 + pan) * 0.5; } }
    for(const ch of [L, R]){ const nz = noiseArr(N, r); filterChain(nz, [['hp', 5000, 0.7]], sr); for(let i = 0; i < N; i++) ch[i] += nz[i] * 0.5 * Math.exp(-i / sr / (l ? 1.1 : 0.8)) * (1 - Math.exp(-i / ((l ? 0.002 : 0.05) * sr))); }
    filterChain(L, [['lp', 11000, 0.7]], sr); filterChain(R, [['lp', 11000, 0.7]], sr); return [L, R]; }}));
M3.defInst('tamtam', fix({poly: 2, type: 'modal', stereo: true, gain: 0.75, len: 7, sr: 24000,
  modes: (f, l, r) => { const out = []; for(let j = 0; j < 46; j++){ const fr = 55 * Math.pow(50, Math.pow(r(), 1.3)); out.push([fr, 0.4 / Math.pow(fr / 60, 0.25), 1.2 + 2.6 * r() * Math.pow(120 / fr, 0.2), {bloom: 0.05 + 0.45 * Math.min(1, fr / 1500) * r()}]); } return out; },
  exc: () => ({amp: 0.1, t: 0.03, filt: [['lp', 500, 0.7]]})}));
M3.defInst('boom', fix({poly: 2, type: 'modal', rr: 2, sr: 16000, gain: 1.0, len: 3,                       // tiefer Filmschlag, weich (keine Sub-Explosion)
  modes: (f, l, r) => { const g = {glide: [1.45, 0.12]}; return [[38 + r() * 3, 1, 0.75, g], [76, 0.25, 0.35, g], [118, 0.1, 0.2, g]]; },
  exc: () => ({amp: 0.18, t: 0.05, filt: [['lp', 300, 0.7]]})}));
M3.defInst('bodhran', fix({poly: 3, type: 'modal', layers: [0.6, 1], rr: 4, gain: 1.0, len: 1.2,
  modes: (f, l, r) => { const b = 72 + r() * 14, g = {glide: [1.09, 0.03]}; return [[b, 1, 0.2, g], [b * 1.72, 0.4, 0.1, g], [b * 2.6, 0.2, 0.06, g]]; },
  exc: (f, l) => ({amp: l ? 0.4 : 0.18, t: 0.012, filt: [['lp', l ? 1600 : 900, 0.7]]})}));
M3.defInst('bodhran_hi', fix({poly: 2, type: 'modal', rr: 3, gain: 0.55, len: 0.6,
  modes: (f, l, r) => { const b = 150 + r() * 25; return [[b, 0.7, 0.07], [b * 1.6, 0.4, 0.05]]; }, exc: () => ({amp: 0.4, t: 0.008, filt: [['bp', 1500, 0.8]]})}));
M3.defInst('darb_doum', fix({poly: 3, type: 'modal', rr: 3, gain: 1.0, len: 1.2,
  modes: (f, l, r) => { const b = 92 + r() * 6, g = {glide: [1.05, 0.04]}; return [[b, 1, 0.24, g], [b * 2.02, 0.3, 0.09, g], [b * 3.1, 0.12, 0.05, g]]; },
  exc: () => ({amp: 0.2, t: 0.01, filt: [['lp', 700, 0.7]]})}));
M3.defInst('darb_tek', fix({poly: 3, type: 'modal', rr: 3, gain: 0.55, len: 0.35,
  modes: (f, l, r) => [[690 + r() * 40, 0.8, 0.03], [1620, 0.5, 0.02], [2650, 0.3, 0.012]], exc: () => ({amp: 0.8, t: 0.012, filt: [['bp', 3600, 1]]})}));
M3.defInst('darb_ka', fix({poly: 3, type: 'modal', rr: 3, gain: 0.38, len: 0.3,
  modes: (f, l, r) => [[610 + r() * 40, 0.6, 0.022], [1450, 0.3, 0.015]], exc: () => ({amp: 0.6, t: 0.009, filt: [['bp', 2700, 1]]})}));
M3.defInst('frame', fix({poly: 3, type: 'modal', rr: 3, gain: 0.8, len: 1.2,                    // Daf/Bendir mit Schellen
  modes: (f, l, r) => { const b = 66 + r() * 8; const out = [[b, 1, 0.26], [b * 1.6, 0.3, 0.12]]; for(let j = 0; j < 10; j++) out.push([4200 + r() * 4500, 0.05, 0.05 + 0.06 * r(), {delay: r() * 0.012}]); return out; },
  exc: () => ({amp: 0.25, t: 0.012, filt: [['lp', 1100, 0.7]]})}));
M3.defInst('tick', fix({poly: 2, type: 'modal', rr: 2, gain: 0.45, len: 0.25,
  modes: (f, l, r) => [[1650 + r() * 60, 0.6, 0.02], [3100, 0.3, 0.01]], exc: () => ({amp: 0.3, t: 0.004, filt: [['bp', 2300, 2]]})}));
M3.defInst('anvil', fix({poly: 2, type: 'modal', rr: 2, gain: 0.5, len: 2.5, stereo: true,
  modes: (f, l, r) => { const b = 880 + r() * 30; return [[b, 1, 0.5], [b * 2.76, 0.6, 0.25], [b * 5.4, 0.3, 0.12], [b * 8.9, 0.12, 0.06]]; }, exc: () => ({amp: 0.2, t: 0.004, filt: [['hp', 2000, 0.7]]})}));
M3.defInst('shaker', fix({poly: 2, type: 'fn', rr: 3, gain: 0.3,
  gen: (sr, r) => { const N = Math.round(0.2 * sr), x = noiseArr(N, r); filterChain(x, [['bp', 6500, 0.8]], sr); for(let i = 0; i < N; i++){ const t = i / sr; x[i] *= Math.min(1, t / 0.012) * Math.exp(-t / 0.045); } return x; }}));
})(typeof module === 'object' && module.exports ? require('./engine.js') : self.M3);
