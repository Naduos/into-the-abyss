/* ===== Into the Abyss – Musik-Engine v3 (Entwurf, 21.12.) =====
   Hochwertigere prozedurale Musik ohne Audiodateien:
   1) "Synthetische Samples": jedes Instrument wird beim Start je Stützton (meist alle 6 Halbtöne) einmal
      in reinem JS berechnet (Wavetable-Ensembles mit Vibrato/Drift, Formanten, Bogen-/Atemrauschen,
      Modal-Synthese für Glocken/Harfe/Pauken, Karplus-Strong für Zupfinstrumente). Gehaltene Klänge sind
      exakt periodisch über die Schleifenlänge L (alle Frequenzen/LFOs auf Vielfache von 1/L gerundet)
      -> nahtlose Loops ohne Überblendung.
   2) Abspielen: AudioBufferSourceNode (+playbackRate) -> Gain-Hüllkurve -> Spur (Panorama, Hall-Send)
      -> Lied-Bus -> Master (EQ, sanfte Sättigung, Kompressor, Limiter, Soft-Clip <= -1 dBFS).
      Pro Note nur 2 Knoten -> wenig CPU.
   3) Faltungshall mit generierter Impulsantwort je Raum (hall, cave, open, forest, room).
   4) Notenformat für Komponisten: Notenzeilen ("d4:1 a4:1 bb4:1.5> ..." mit Taktstrich-Prüfung),
      Akkordfolgen ("Dm | Bb | Gm:2 A7:2"), Generatoren (pad mit Stimmführung, bass/fig, arp, Schlagzeug-Raster),
      Abschnitte + Form + Loop-Punkt. Doku: tools/music3/README.md
   Läuft im Browser (window.M3) und in Node (require) – in Node nur Noten/Samples, kein WebAudio. */
(function(root, factory){
  const M = factory();
  if(typeof module === 'object' && module.exports) module.exports = M; else root.M3 = M;
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';
const M3 = {version: 3, INST: {}, SONGS: {}, ROOMS: {}, log: (...a) => { if(M3.debug) console.log('[M3]', ...a); }};
const TAU = Math.PI * 2;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
function rng(seed){ let a = (seed >>> 0) || 0x9e3779b9; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s){ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const gauss = r => { let u = 0; for(let i = 0; i < 4; i++) u += r(); return (u - 2) * 1.732; };   // ~N(0,1), begrenzt
M3.util = {mtof, clamp, rng, hashStr, gauss};

/* ---------------- DSP-Bausteine (reines JS) ---------------- */
class Biquad {                                             // RBJ-Kochbuch, Direktform I
  constructor(type, f, Q, sr, db = 0){
    const w = TAU * clamp(f, 5, sr * 0.49) / sr, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * (Q || 0.707)), A = Math.pow(10, db / 40);
    let b0, b1, b2, a0, a1, a2;
    if(type === 'lp'){ b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if(type === 'hp'){ b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if(type === 'bp'){ b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if(type === 'peak'){ b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; }
    else if(type === 'ls' || type === 'hs'){ const s = type === 'ls' ? 1 : -1, sq = 2 * Math.sqrt(A) * al;
      b0 = A * ((A + 1) - s * (A - 1) * cw + sq); b1 = s * 2 * A * ((A - 1) - s * (A + 1) * cw); b2 = A * ((A + 1) - s * (A - 1) * cw - sq);
      a0 = (A + 1) + s * (A - 1) * cw + sq; a1 = -s * 2 * ((A - 1) + s * (A + 1) * cw); a2 = (A + 1) + s * (A - 1) * cw - sq; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  run(x){ const {b0, b1, b2, a1, a2} = this; let {x1, x2, y1, y2} = this;
    for(let i = 0; i < x.length; i++){ const xi = x[i], y = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = xi; y2 = y1; y1 = y; x[i] = y; }
    Object.assign(this, {x1, x2, y1, y2}); return x; }
  mag(f, sr){ const w = TAU * f / sr, c1 = Math.cos(w), c2 = Math.cos(2 * w), s1 = Math.sin(w), s2 = Math.sin(2 * w);   // Betrag bei f
    const nr = this.b0 + this.b1 * c1 + this.b2 * c2, ni = -(this.b1 * s1 + this.b2 * s2), dr = 1 + this.a1 * c1 + this.a2 * c2, di = -(this.a1 * s1 + this.a2 * s2);
    return Math.sqrt((nr * nr + ni * ni) / (dr * dr + di * di)); }
}
/* Filterkette auf Array; periodic=true: zweimal durchlaufen (eingeschwungen), damit periodisches Rauschen periodisch bleibt */
function filterChain(x, chain, sr, periodic){
  chain.forEach(([type, f, Q, db]) => { const bq = new Biquad(type, f, Q, sr, db); if(periodic){ bq.run(Float32Array.from(x)); } bq.run(x); });
  return x;
}
function noiseArr(n, r){ const a = new Float32Array(n); for(let i = 0; i < n; i++) a[i] = r() * 2 - 1; return a; }
function rms(a, s = 0, e = a.length){ let q = 0; for(let i = s; i < e; i++) q += a[i] * a[i]; return Math.sqrt(q / Math.max(1, e - s)); }
/* Wavetable aus Harmonischen-Amplituden (Index 1..K), zufällige Phasen (Ensemble klingt so breiter) */
const TBL = 4096;
function makeTable(amps, r){
  const t = new Float32Array(TBL + 1), K = amps.length - 1;
  for(let k = 1; k <= K; k++){ const a = amps[k]; if(!a) continue;
    const ph = r ? r() * TAU : 0, w = TAU * k / TBL; let c = Math.cos(ph), s = Math.sin(ph); const cw = Math.cos(w), sw = Math.sin(w);
    for(let i = 0; i < TBL; i++){ t[i] += a * s; const c2 = c * cw - s * sw; s = s * cw + c * sw; c = c2; } }
  t[TBL] = t[0]; return t;
}
/* Formant-/Resonanzkurve: Summe von Glockenkurven (f, Bandbreite, Gewicht) + Boden */
function formantGain(f, fm, floor = 0.02){ let g = floor; for(const [fc, bw, w] of fm){ const x = (f - fc) / (bw / 2); g += w / (1 + x * x); } return g; }
M3.dsp = {Biquad, filterChain, noiseArr, rms, makeTable, formantGain};

/* ---------------- Sample-Generatoren ---------------- */
const BLK = 64;                                            // Steuerraster (Phase/Amplitude linear interpoliert)
/* Gehaltener Klang (Streicher, Chor, Orgel, Blech, Holz, Pads).
   def.voices(midi, layer, r) -> [{f, amp, pan, harm(k,f)->amp, onset?(k,f), onsetT, vib:[rate, cents, delay], drift, scoop:[cents, t],
                                    trem:[rate, depth], delay, atk}]
   Rückgabe: {ch:[L,R], sr, loopStart, loopEnd} – Schleife exakt periodisch. */
function genSustain(def, midi, sr, layer, seed){
  const r = rng(seed), stereo = def.stereo !== false;
  const B = BLK, Ls = Math.round((def.L || 2.5) * sr / B) * B, L = Ls / sr, As = def.oneShot ? 0 : Math.round((def.A || 0.5) * sr / B) * B;
  const N = def.oneShot ? Math.round(def.oneShot.len * sr / B) * B : As + Ls, NC = N / B;
  const outL = new Float32Array(N), outR = stereo ? new Float32Array(N) : outL;
  const q = x => Math.max(1, Math.round(x * L)) / L;       // auf Vielfache von 1/L runden
  const vs = def.voices(midi, layer, r);
  const maxH = def.maxH || 0.37 * sr;                      // Platz für playbackRate bis ~1.19 ohne Aliasing
  for(const v of vs){
    const f = q(v.f), K = Math.min(400, Math.floor(maxH / f)); if(K < 1) continue;
    const amps = new Float32Array(K + 1); for(let k = 1; k <= K; k++) amps[k] = v.harm(k, f);
    const tb = makeTable(amps, r), tk = 0.3 / (rms(tb, 0, TBL) || 1); for(let i = 0; i <= TBL; i++) tb[i] *= tk;   // je Stimme Effektivwert 0,3 (v.amp gewichtet)
    let to = null; if(v.onset){ const a2 = new Float32Array(K + 1); for(let k = 1; k <= K; k++) a2[k] = v.onset(k, f); to = makeTable(a2, r); const k2 = 0.3 / (rms(to, 0, TBL) || 1); for(let i = 0; i <= TBL; i++) to[i] *= k2; }
    const onT = v.onsetT || 0.08;
    const [vr, vc, vd] = v.vib || [5, 0, 0], vRate = q(vr), vDep = vc * Math.LN2 / 1200, vPh = r() * TAU, vDel = vd || 0;
    const dr = v.drift || 0, d1 = q(0.4 + r() * 0.4), d2 = q(1.1 + r() * 0.7), dp1 = r() * TAU, dp2 = r() * TAU, dDep = dr * Math.LN2 / 1200;
    const [sc, st] = v.scoop || [0, 0.05], scD = sc * Math.LN2 / 1200;
    const [tr, td] = v.trem || [0, 0], tRate = tr ? q(tr) : 0, tPh = r() * TAU;
    const atk = v.atk != null ? v.atk : (def.atk != null ? def.atk : 0.05), dl = v.delay || 0;
    const ampA = v.amp != null ? v.amp : 1, pan = v.pan || 0, gl = Math.cos((pan + 1) * Math.PI / 4) * ampA, gr = Math.sin((pan + 1) * Math.PI / 4) * ampA;
    const env = def.oneShot ? def.oneShot.env : null;
    // Steuerpunkte: Phase (Trapez-Integration der Frequenz), Amplitude, Onset-Mischung
    const ph = new Float64Array(NC + 1), am = new Float32Array(NC + 1), mx = new Float32Array(NC + 1);
    let prevF = 0;
    for(let c = 0; c <= NC; c++){
      const t = c * B / sr;
      const vDepT = vDel ? vDep * clamp((t - vDel) / 0.35, 0, 1) : vDep;
      let fr = f * (1 + vDepT * Math.sin(TAU * vRate * t + vPh) + dDep * (Math.sin(TAU * d1 * t + dp1) + 0.6 * Math.sin(TAU * d2 * t + dp2)));
      if(scD && t < st){ const u = 1 - t / st; fr *= 1 + scD * u * u; }
      if(c > 0) ph[c] = ph[c - 1] + (prevF + fr) * 0.5 * B / sr; prevF = fr;
      let a = t < dl ? 0 : (atk > 0 ? clamp((t - dl) / atk, 0, 1) : 1); a = a * a * (3 - 2 * a);
      if(tRate) a *= 1 - td * 0.5 * (1 - Math.cos(TAU * tRate * t + tPh));
      if(env) a *= env(t);
      am[c] = a; mx[c] = to ? clamp(1 - t / onT, 0, 1) : 0;
    }
    // Abtastwerte
    for(let c = 0; c < NC; c++){
      const p0 = ph[c], dp = (ph[c + 1] - p0) / B, a0 = am[c], da = (am[c + 1] - a0) / B, m0 = mx[c], dm = (mx[c + 1] - m0) / B;
      if(a0 === 0 && am[c + 1] === 0) continue;
      const o = c * B;
      for(let i = 0; i < B; i++){
        let p = p0 + dp * i; p -= Math.floor(p); const x = p * TBL, xi = x | 0, fr = x - xi;
        let s = tb[xi] + (tb[xi + 1] - tb[xi]) * fr;
        const m = m0 + dm * i; if(m > 0) s += m * (to[xi] + (to[xi + 1] - to[xi]) * fr - s);
        s *= a0 + da * i;
        outL[o + i] += s * gl; if(stereo) outR[o + i] += s * gr;
      }
    }
  }
  // Rauschen (Bogen/Atem/Wind): periodisch über L, je Kanal eigenes Rauschen (Breite)
  if(def.noise){ const nz = def.noise(midi, layer); if(nz && nz.amp){
    for(let chn = 0; chn < (stereo ? 2 : 1); chn++){
      const per = noiseArr(Ls, r); filterChain(per, nz.filt, sr, true); const k = nz.amp / (rms(per) || 1);
      const out = chn ? outR : outL, nr = nz.am ? q(nz.am[0]) : 0, nd = nz.am ? nz.am[1] : 0, nph = r() * TAU, natk = nz.atk || 0.04;
      for(let n = 0; n < N; n++){ const t = n / sr; let a = clamp(t / natk, 0, 1);
        if(nr) a *= 1 - nd * 0.5 * (1 - Math.cos(TAU * nr * t + nph));
        if(def.oneShot) a *= def.oneShot.env(t);
        out[n] += per[((n - As) % Ls + Ls) % Ls] * k * a * (stereo ? 0.75 : 1); } } } }
  // Anblas-/Ansprachegeräusch (nur im Einschwingteil)
  if(def.chiff){ const ch = def.chiff(midi, layer); if(ch && ch.amp){ const n = Math.min(N, Math.round(ch.t * 4 * sr));
    for(let chn = 0; chn < (stereo ? 2 : 1); chn++){ const x = noiseArr(n, r); filterChain(x, ch.filt, sr); const k = ch.amp / (rms(x, 0, Math.min(n, Math.round(ch.t * sr))) || 1);
      const out = chn ? outR : outL; for(let i = 0; i < n; i++){ const t = i / sr; out[i] += x[i] * k * Math.min(1, t / 0.004) * Math.exp(-t / ch.t) * (stereo ? 0.8 : 1); } } } }
  // Pegel: Effektivwert des Schleifenteils auf festen Wert (Instrumente untereinander vergleichbar, def.gain regelt)
  const ref = def.oneShot ? Math.max(peak(outL), stereo ? peak(outR) : 0, 1e-9) / 3.5 : Math.max(rms(outL, As, N), 1e-9);   // Kurztöne: Spitze 0,7
  const k = 0.2 / ref; for(let n = 0; n < N; n++){ outL[n] *= k; if(stereo) outR[n] *= k; }
  return {ch: stereo ? [outL, outR] : [outL], sr, loopStart: def.oneShot ? 0 : As / sr, loopEnd: def.oneShot ? 0 : N / sr};
}

/* Modal-Synthese (Glocken, Celesta, Harfe, Pauken, Trommeln):
   def.modes(f, layer, r, midi) -> [[freq, amp, decay, {atk, glide:[ratio, t], pan}], ...]; def.exc -> Rauschanteil */
function genModal(def, midi, sr, layer, seed){
  const r = rng(seed), f = mtof(midi), stereo = !!def.stereo;
  const len = typeof def.len === 'function' ? def.len(midi, layer) : (def.len || 2);
  const N = Math.round(len * sr), L = new Float32Array(N), R = stereo ? new Float32Array(N) : L;
  const modes = def.modes(f, layer, r, midi);
  for(const md of modes){
    const [fr, amp, dec, o = {}] = md; if(fr >= 0.45 * sr || fr <= 0 || !amp) continue;
    const atk = o.atk || 0.0015, dly = Math.round((o.delay || 0) * sr), n = Math.min(N - dly, Math.round((dec * 7 + atk) * sr)), [gr, gt] = o.glide || [1, 0.05];
    let p = r() * TAU; const pan = o.pan != null ? o.pan : (stereo ? (r() - 0.5) * 0.8 : 0), pl = Math.cos((pan + 1) * Math.PI / 4), pr = Math.sin((pan + 1) * Math.PI / 4);
    const kd = Math.exp(-1 / (dec * sr)); let e = 1; const bl = o.bloom || 0;   // bloom: Anschwellen (Gong)
    for(let i = 0; i < n; i++){
      const t = i / sr; const g = gr !== 1 ? 1 + (gr - 1) * Math.exp(-t / gt) : 1;
      p += TAU * fr * g / sr; const a = (t < atk ? t / atk : 1) * (bl ? (1 - Math.exp(-t / bl)) : 1);
      const s = Math.sin(p) * amp * e * a; e *= kd;
      if(stereo){ L[i + dly] += s * pl; R[i + dly] += s * pr; } else L[i + dly] += s;
    }
  }
  if(def.exc){ const ex = def.exc(f, layer, r, midi); if(ex && ex.amp){ const n = Math.min(N, Math.round(ex.t * 8 * sr));
    for(let chn = 0; chn < (stereo ? 2 : 1); chn++){ const x = noiseArr(n, r); filterChain(x, ex.filt, sr); const k = ex.amp / (rms(x) || 1), out = chn ? R : L;
      for(let i = 0; i < n; i++){ const t = i / sr; out[i] += x[i] * k * Math.min(1, t / (ex.atk || 0.0008)) * Math.exp(-t / ex.t); } } } }
  if(def.post) def.post(stereo ? [L, R] : [L], sr, f, layer, r);
  fadeTail(L, sr); if(stereo) fadeTail(R, sr);
  const pk = Math.max(peak(L), stereo ? peak(R) : 0) || 1, k = 0.7 / pk;   // Schlag-/Zupfklänge: Spitzenwert normiert
  for(let i = 0; i < N; i++){ L[i] *= k; if(stereo) R[i] *= k; }
  return {ch: trimTail(stereo ? [L, R] : [L], sr), sr, loopStart: 0, loopEnd: 0};
}
/* Ausklang kürzen: ab der Stelle, nach der nichts mehr über -54 dB (bezogen auf den Spitzenwert) liegt */
function trimTail(chs, sr){
  const pk = Math.max(...chs.map(peak)) || 1, th = pk * 0.002; let last = 0;
  chs.forEach(a => { for(let i = a.length - 1; i > last; i--) if(Math.abs(a[i]) > th){ last = i; break; } });
  const n = Math.min(chs[0].length, last + Math.round(0.03 * sr));
  return chs.map(a => { const b = a.slice(0, n); fadeTail(b, sr); return b; });
}
M3.dsp.trimTail = trimTail;
function peak(a){ let p = 0; for(let i = 0; i < a.length; i++){ const v = Math.abs(a[i]); if(v > p) p = v; } return p; }
function fadeTail(a, sr){ const n = Math.min(a.length, Math.round(0.03 * sr)); for(let i = 0; i < n; i++) a[a.length - 1 - i] *= i / n; }

/* Karplus-Strong (Oud, Kanun, Pizzicato-Ergänzung): erweitert mit Allpass-Feinstimmung, Dämpfung je Frequenz,
   Anzupfstelle, mehreren Saiten (Chöre) und Korpus-Resonanzen. def.ks(f, layer, r) -> {courses:[cents], t60, bright, pick, body:[[type,f,Q,db]], len} */
function genKS(def, midi, sr, layer, seed){
  const r = rng(seed), f0 = mtof(midi), P = def.ks(f0, layer, r, midi), len = P.len || 3, N = Math.round(len * sr);
  const out = new Float32Array(N);
  (P.courses || [0]).forEach((cents, ci) => {
    const f = f0 * Math.pow(2, cents / 1200), D = sr / f - 0.5, Di = Math.floor(D) - 1, fr = D - Di - 0.5;   // Schleifenverzögerung inkl. Tiefpass (0,5 Samples)
    const ap = (1 - fr) / (1 + fr), buf = new Float32Array(Di + 2), loss = Math.pow(10, -3 / (P.t60 * f));   // Verlust je Umlauf (t60)
    // Anregung: gefiltertes Rauschen, Anzupfstelle als Kammfilter
    const ex = noiseArr(Di + 1, r); filterChain(ex, [['lp', Math.min(sr * 0.45, f * (P.bright || 8)), 0.6]], sr);
    const pk = Math.max(1, Math.round((P.pick || 0.13) * (Di + 1))); for(let i = ex.length - 1; i >= pk; i--) ex[i] -= ex[i - pk];
    for(let i = 0; i < Di + 1; i++) buf[i] = ex[i];
    let idx = 0, last = 0, apx = 0, apy = 0; const b = P.damp != null ? P.damp : 0.5, delay = ci * Math.round(sr * 0.006 * r());
    for(let n = 0; n < N - delay; n++){
      const x = buf[idx];
      const lpv = (1 - b) * x + b * last; last = x;                     // Dämpfung (einfacher Tiefpass)
      const y = ap * (lpv - apy) + apx; apx = lpv; apy = y;           // Allpass-Feinstimmung
      buf[idx] = y * loss; idx++; if(idx > Di) idx = 0;
      out[n + delay] += x * (1 / (ci + 1));
    }
  });
  if(P.body) filterChain(out, P.body, sr);
  if(P.post) P.post(out, sr, f0, r);
  // Anschlag weich (kein Knacken), Ausklang
  const na = Math.round(0.001 * sr); for(let i = 0; i < na; i++) out[i] *= i / na; fadeTail(out, sr);
  const pk = peak(out) || 1; for(let i = 0; i < N; i++) out[i] *= 0.7 / pk;
  return {ch: trimTail([out], sr), sr, loopStart: 0, loopEnd: 0};
}
/* Freie Generatoren (Schlagwerk): def.gen(sr, r, midi, layer) -> Float32Array | [L,R] */
function genFn(def, midi, sr, layer, seed){
  const r = rng(seed); let ch = def.gen(sr, r, midi, layer); if(!Array.isArray(ch)) ch = [ch];
  ch.forEach(a => fadeTail(a, sr)); const pk = Math.max(...ch.map(peak)) || 1; ch.forEach(a => { for(let i = 0; i < a.length; i++) a[i] *= 0.7 / pk; });
  return {ch: trimTail(ch, sr), sr, loopStart: 0, loopEnd: 0};
}
const GEN = {sus: genSustain, modal: genModal, ks: genKS, fn: genFn};
M3.gen = GEN;

/* ---------------- Instrument-Bibliothek / Sample-Bank ---------------- */
/* M3.defInst(name, def): def.type in sus|modal|ks|fn, def.roots (MIDI-Stützpunkte), def.sr, def.layers (Velocity-Schwellen, z. B. [0.6, 1]),
   def.rr (Round-Robin-Varianten), def.gain, def.attack/def.release (Abspiel-Hüllkurve), def.range [lo, hi] (Hinweis für Komponisten) */
M3.defInst = (name, def) => { M3.INST[name] = Object.assign({name, sr: 32000, layers: [1], rr: 1, gain: 1, attack: 0.01, release: 0.4}, def); return M3.INST[name]; };
const BANK = {};                                            // name -> {items: {key: sample}, bytes}
function sampleKey(root, layer, rr){ return root + ':' + layer + ':' + rr; }
function genItem(def, root, layer, rr){
  const seed = hashStr(def.name + '|' + root + '|' + layer + '|' + rr);
  return GEN[def.type](def, root, def.sr, layer, seed);
}
/* Synchron alle Samples eines Instruments (Node/Tests) */
M3.buildInst = name => {
  const def = M3.INST[name]; if(!def) throw new Error('M3: Instrument fehlt: ' + name);
  if(BANK[name] && BANK[name].done) return BANK[name];
  const b = BANK[name] = {items: {}, bytes: 0, done: false};
  for(const root of def.roots) for(let l = 0; l < def.layers.length; l++) for(let q = 0; q < def.rr; q++){
    const s = genItem(def, root, l, q); b.items[sampleKey(root, l, q)] = s; b.bytes += s.ch.length * s.ch[0].length * 4; }
  b.done = true; return b;
};
/* Asynchron (Browser): verteilt die Arbeit, damit die Oberfläche flüssig bleibt; onProgress(0..1).
   Mit M3.remote (Web-Worker-Pool, siehe ev2/c30/music3.js) rechnet ein Hintergrund-Thread; sonst in M3.sliceMs-Häppchen im Hauptthread.
   Fertige Samples werden gleich zu AudioBuffern gemacht (Rohdaten frei, kein Hänger beim ersten Anspielen). */
M3.sliceMs = 6; M3.remote = null;
const PEND = {};
function warm(s){ if(typeof AudioBuffer === 'function') abuf(null, s); }
function itemBytes(s){ return s.ch ? s.ch.length * s.ch[0].length * 4 : 0; }
M3.prepare = async (names, onProgress) => {
  names = [...new Set(names)].filter(n => !(BANK[n] && BANK[n].done));
  const jobs = []; names.forEach(n => { const def = M3.INST[n]; if(!def) { console.warn('M3: Instrument fehlt', n); return; }
    BANK[n] = BANK[n] || {items: {}, bytes: 0, done: false};
    for(const root of def.roots) for(let l = 0; l < def.layers.length; l++) for(let q = 0; q < def.rr; q++) if(!BANK[n].items[sampleKey(root, l, q)]) jobs.push([n, root, l, q, BANK[n]]); });
  let i = 0;
  const put = (n, b, k, s) => { if(BANK[n] !== b || b.items[k]) return; s.bytes = itemBytes(s); warm(s); b.items[k] = s; b.bytes += s.bytes; };
  if(M3.remote){
    let failed = false; const R = M3.remote;
    const one = async () => { while(i < jobs.length && !failed){ const [n, root, l, q, b] = jobs[i++], k = sampleKey(root, l, q), pk = n + '|' + k;
      if(BANK[n] !== b || b.items[k]) continue;
      try { const s = await (PEND[pk] || (PEND[pk] = R(n, root, l, q).finally(() => { delete PEND[pk]; }))); put(n, b, k, s); }
      catch(e){ console.warn('M3: Worker-Fehler', e); failed = true; return; }
      if(onProgress) onProgress(i / jobs.length); } };
    await Promise.all([one(), one()]);
    if(failed){ if(M3.remote === R) M3.remote = null; return M3.prepare(names, onProgress); }
  } else {
    let t0 = Date.now();
    for(const [n, root, l, q, b] of jobs){
      const k = sampleKey(root, l, q);
      if(BANK[n] === b && !b.items[k]) put(n, b, k, genItem(M3.INST[n], root, l, q));
      i++; if(Date.now() - t0 > M3.sliceMs){ if(onProgress) onProgress(i / jobs.length); await new Promise(res => setTimeout(res, 0)); t0 = Date.now(); }
    }
  }
  names.forEach(n => { const b = BANK[n], def = M3.INST[n]; if(b && def && Object.keys(b.items).length >= def.roots.length * def.layers.length * def.rr) b.done = true; }); if(onProgress) onProgress(1);
};
/* Ein Sample in einem Hintergrund-Thread berechnen (Web Worker ruft das auf) */
M3.genItem = (name, root, l, q) => genItem(M3.INST[name], root, l, q);
M3.unload = names => names.forEach(n => delete BANK[n]);   // Instrumente eines anderen Bioms freigeben
M3.bankBytes = () => Object.values(BANK).reduce((a, b) => a + b.bytes, 0);
M3.bankInfo = () => Object.fromEntries(Object.entries(BANK).map(([k, b]) => [k, b.bytes]));
M3.songInsts = name => { const s = M3.SONGS[name]; if(!s) return []; const out = new Set();
  Object.values(s.tracks).forEach(t => { if(t.inst) out.add(t.inst); if(t.kit) Object.values(t.kit).forEach(i => out.add(i)); }); return [...out]; };
/* AudioBuffer-Zwischenspeicher (AudioBuffer ist kontextunabhängig) */
function abuf(ctx, s){
  if(s._ab) return s._ab;
  const ab = typeof AudioBuffer === 'function' ? new AudioBuffer({numberOfChannels: s.ch.length, length: s.ch[0].length, sampleRate: s.sr}) : ctx.createBuffer(s.ch.length, s.ch[0].length, s.sr);
  s.ch.forEach((a, i) => ab.copyToChannel(a, i)); if(!M3.keepRaw) s.ch = s.ch.map(() => null);   // Rohdaten freigeben (nur noch AudioBuffer)
  return (s._ab = ab);
}
function pickSample(name, midi, vel, rrCounter){
  const def = M3.INST[name], b = BANK[name]; if(!def || !b) return null;
  let root = def.roots[0], best = 1e9; for(const x of def.roots){ const d = Math.abs(midi - x) + (x > midi ? 0.1 : 0); if(d < best){ best = d; root = x; } }
  let l = def.layers.findIndex(th => vel <= th + 1e-6); if(l < 0) l = def.layers.length - 1;
  const q = def.rr > 1 ? rrCounter % def.rr : 0;
  const s = b.items[sampleKey(root, l, q)]; return s ? {s, rate: def.pitched === false ? 1 : Math.pow(2, (midi - root) / 12), def} : null;
}

/* ---------------- Räume (Faltungshall) ---------------- */
/* t60 je Band [tief, mittel, hoch] in s, pre = Vorverzögerung, er = frühe Reflexionen, echo = spätes Einzelecho */
M3.ROOMS = {
  hall:   {t60: [5.2, 4.2, 2.0], pre: 0.032, er: [16, 0.11, 0.55], len: 5.0, width: 1},    // Kathedrale/Festung
  cave:   {t60: [3.4, 2.7, 1.1], pre: 0.014, er: [24, 0.07, 0.8], echo: [0.19, 0.16], len: 4.5, width: 0.9},
  open:   {t60: [1.7, 1.4, 0.8], pre: 0.012, er: [6, 0.05, 0.3], echo: [0.36, 0.12], len: 2.6, width: 1},   // Berge/Wüste
  forest: {t60: [2.3, 1.8, 0.8], pre: 0.018, er: [20, 0.09, 0.45], len: 3.2, width: 1},
  room:   {t60: [1.3, 1.0, 0.6], pre: 0.008, er: [10, 0.03, 0.5], len: 1.8, width: 0.8},
  title:  {t60: [6.0, 4.8, 2.3], pre: 0.04, er: [12, 0.12, 0.4], len: 5.5, width: 1},   // groß, weich
};
const IRC = {};
function makeIR(sr, room){
  const R = M3.ROOMS[room] || M3.ROOMS.hall, N = Math.round(R.len * sr), r = rng(hashStr('ir' + room + sr)), chs = [];
  for(let c = 0; c < 2; c++){
    const x = new Float32Array(N), lo = noiseArr(N, r), mid = noiseArr(N, r), hi = noiseArr(N, r);
    filterChain(lo, [['lp', 350, 0.7]], sr); filterChain(mid, [['hp', 350, 0.7], ['lp', 3200, 0.7]], sr); filterChain(hi, [['hp', 3200, 0.7], ['lp', 9000, 0.7]], sr);
    const pre = Math.round(R.pre * sr), k = R.t60.map(t => 6.9078 / (t * sr));
    for(let n = pre; n < N; n++){ const m = n - pre, fi = Math.min(1, m / (0.06 * sr));  // weicher Einsatz der Fahne
      x[n] = (lo[n] * Math.exp(-k[0] * m) * 1.3 + mid[n] * Math.exp(-k[1] * m) + hi[n] * Math.exp(-k[2] * m) * 0.7) * fi * fi; }
    const [ne, span, ea] = R.er; for(let i = 0; i < ne; i++){ const t = R.pre * 0.5 + r() * span, n = Math.round(t * sr); if(n < N) x[n] += (r() < 0.5 ? -1 : 1) * ea * (1 - t / (span + R.pre)) * 6; }
    if(R.echo){ const n = Math.round((R.echo[0] + c * 0.013) * sr); for(let i = 0; i < 600 && n + i < N; i++) x[n + i] += R.echo[1] * 10 * Math.exp(-i / 120) * (r() * 2 - 1); }
    for(let i = 0; i < Math.min(N, 64); i++) x[i] *= i / 64; fadeTail(x, sr);
    chs.push(x);
  }
  let e = 0; chs.forEach(x => { for(let i = 0; i < N; i++) e += x[i] * x[i]; }); const g = 1 / Math.sqrt(e / 2);
  chs.forEach(x => { for(let i = 0; i < N; i++) x[i] *= g; });
  if(R.width < 1){ const w = R.width; for(let i = 0; i < N; i++){ const m = (chs[0][i] + chs[1][i]) / 2, s = (chs[0][i] - chs[1][i]) / 2 * w; chs[0][i] = m + s; chs[1][i] = m - s; } }
  return chs;
}
function irBuffer(ctx, room){
  const key = room + ':' + ctx.sampleRate; if(IRC[key]) return IRC[key];
  const chs = makeIR(ctx.sampleRate, room), b = ctx.createBuffer(2, chs[0].length, ctx.sampleRate); chs.forEach((x, i) => b.copyToChannel(x, i));
  return (IRC[key] = b);
}
M3.makeIR = makeIR;

/* ---------------- Notenformat ---------------- */
const PC = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11};
/* Tonname -> MIDI: c4 = 60, "bb3" = B-Moll? nein: Ton B, Vorzeichen b (= Bb3), "f#2", "ebb4" (doppel-b) */
function pitch(s){
  const m = /^([a-gA-G])(##|bb|#|b|x)?(-?\d)$/.exec(s); if(!m) throw new Error('M3: Tonname? ' + s);
  const acc = {'#': 1, '##': 2, x: 2, b: -1, bb: -2}[m[2]] || 0; return PC[m[1].toLowerCase()] + acc + 12 * (+m[3] + 1);
}
const DYN = {ppp: 0.22, pp: 0.32, p: 0.44, mp: 0.56, mf: 0.68, f: 0.8, ff: 0.92, fff: 1};
const NOTE_RE = /^([a-gA-G](?:##|bb|#|b|x)?-?\d(?:\+[a-gA-G](?:##|bb|#|b|x)?-?\d)*|r)(?::(\d*\.?\d+(?:\/\d+)?))?([>^._~%]*)(?:@(\d*\.?\d+))?$/;
function parseDur(s){ if(!s) return null; if(s.includes('/')){ const [a, b] = s.split('/'); return +a / +b; } return +s; }
/* Notenzeile -> Ereignisse. Zeichen:
   Ton "d4", Akkord "d3+a3+f4", Pause "r"; Dauer ":2" (Schläge, auch ":1.5", ":1/3"; gilt weiter bis zur nächsten Angabe);
   Zusätze: > Akzent, ^ Marcato, . staccato, _ tenuto, ~ Bindebogen (gleicher Ton danach = Haltebogen), % Wirbel/Tremolo;
   @0.7 Lautstärke-Faktor für diese Note; Dynamik pp p mp mf f ff (gilt weiter); "|" Taktstrich (wird geprüft). */
function parseNotes(str, o = {}){
  const meter = o.meter || 4, ev = [], toks = str.trim().split(/\s+/).filter(Boolean);
  let t = 0, dur = 1, vel = o.vel != null ? o.vel : DYN.mf, barStart = 0, barNo = 1, pend = null;
  for(const tok of toks){
    if(tok === '|'){ if(Math.abs(t - barStart - meter) > 1e-6 && o.check !== false) M3.warn(`${o.where || ''}: Takt ${barNo} hat ${+(t - barStart).toFixed(3)} statt ${meter} Schlägen`); barStart = t; barNo++; continue; }
    if(DYN[tok] != null){ vel = DYN[tok]; continue; }
    const m = NOTE_RE.exec(tok); if(!m){ M3.warn(`${o.where || ''}: unbekanntes Zeichen "${tok}"`); continue; }
    const d = parseDur(m[2]); if(d != null) dur = d;
    const mods = m[3] || '', vf = m[4] != null ? +m[4] : 1;
    if(m[1] === 'r'){ t += dur; pend = null; continue; }
    const ps = m[1].split('+').map(pitch);
    let v = vel * vf; if(mods.includes('>')) v *= 1.2; if(mods.includes('^')) v *= 1.32;
    const art = mods.includes('.') ? 's' : mods.includes('^') ? 'm' : mods.includes('_') ? 't' : mods.includes('~') ? 'l' : '';
    if(pend && pend.ps.join() === ps.join()){ pend.evs.forEach(e => { e.d += dur; e.art = art || e.art; }); }   // Haltebogen
    else { const evs = ps.map(p => ({t, d: dur, m: p, v: Math.min(1, v), art, roll: mods.includes('%')})); ev.push(...evs); pend = null; if(mods.includes('~')) pend = {ps, evs}; }
    if(pend && !mods.includes('~')) pend = null; else if(pend && mods.includes('~')) pend.ps = ps;
    t += dur;
  }
  if(o.check !== false && toks.includes('|') && toks[toks.length - 1] !== '|' && Math.abs(t - barStart - meter) > 1e-6 && t - barStart > 0) M3.warn(`${o.where || ''}: letzter Takt ${barNo} hat ${+(t - barStart).toFixed(3)} statt ${meter} Schlägen`);
  ev.len = t; return ev;
}
M3.warnings = []; M3.warn = msg => { M3.warnings.push(msg); if(typeof console !== 'undefined') console.warn('[M3] ' + msg); };
M3.pitch = pitch; M3.parseNotes = parseNotes;
/* Notenzeile transponieren (Halbtöne), z. B. Leitmotiv in andere Tonart */
const NAMES_SHARP = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'ab', 'a', 'bb', 'b'];
M3.nameOf = m => NAMES_SHARP[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
M3.transpose = (str, n) => str.replace(/(^|[\s+])([a-gA-G](?:##|bb|#|b|x)?-?\d)(?=[\s:+>^._~%@|]|$)/g, (all, pre, p) => pre + M3.nameOf(pitch(p) + n));

/* Akkordsymbole: "Dm", "Bb", "A7", "Gm/Bb", "Fmaj7", "Esus4", "C#dim", "Dm(add9)" -> {root, pcs, bass, iv} */
const QUAL = {'': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], dim7: [0, 3, 6, 9], aug: [0, 4, 8],
  sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], m6: [0, 3, 7, 9], 6: [0, 4, 7, 9], 9: [0, 4, 7, 10, 14],
  m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], 5: [0, 7], m7b5: [0, 3, 6, 10], '7b9': [0, 4, 7, 10, 13], mmaj7: [0, 3, 7, 11]};
const CH_RE = /^([A-G])(#|b)?(maj9|maj7|mmaj7|m7b5|madd9|m9|m7|m6|m|dim7|dim|aug|sus2|7sus4|sus4|add9|7b9|9|7|6|5)?(?:\/([A-G])(#|b)?)?$/;
function chord(sym){
  const m = CH_RE.exec(sym); if(!m) throw new Error('M3: Akkord? ' + sym);
  const root = (PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, iv = QUAL[m[3] || ''];
  const bass = m[4] ? (PC[m[4].toLowerCase()] + (m[5] === '#' ? 1 : m[5] === 'b' ? -1 : 0) + 12) % 12 : root;
  return {sym, root, iv, pcs: [...new Set(iv.map(i => (root + i) % 12))], bass};
}
/* Akkordfolge: Takte mit "|", im Takt mehrere Akkorde (gleich verteilt oder mit ":Schläge"), "%" = wie voriger Takt */
function parseChords(str, meter, where){
  const out = []; let t = 0, prevBar = null;
  str.split('|').map(s => s.trim()).filter(s => s.length).forEach((bar, bi) => {
    if(bar === '%' && prevBar) bar = prevBar; prevBar = bar;
    const toks = bar.split(/\s+/), given = toks.map(x => { const p = x.split(':'); return p[1] ? parseDur(p[1]) : null; });
    const rest = meter - given.reduce((a, b) => a + (b || 0), 0), nFree = given.filter(x => x == null).length;
    if(rest < -1e-6 || (nFree === 0 && Math.abs(rest) > 1e-6)) M3.warn(`${where || ''}: Akkordtakt ${bi + 1} passt nicht zu ${meter} Schlägen`);
    toks.forEach((x, i) => { const sym = x.split(':')[0], d = given[i] != null ? given[i] : rest / nFree;
      if(sym === '-' && out.length) out[out.length - 1].d += d; else out.push(Object.assign(chord(sym), {t, d}));
      t += d; });
  });
  return out;
}
M3.chord = chord; M3.parseChords = parseChords;
/* Stimmführung: wählt für jeden Akkord n Töne in [lo, hi] mit möglichst kleinen Bewegungen zum Vorgänger,
   vollständigem Akkord (Grundton, Terz, Septime vor Quinte), ohne verdoppelte Terz und ohne Matsch in der Tiefe. */
function voiceChord(ch, n, lo, hi, prev, opt = {}){
  const avail = []; for(let p = lo; p <= hi; p++) if(ch.pcs.includes(p % 12)) avail.push(p);
  const third = ch.iv.find(i => i === 3 || i === 4), sev = ch.iv.find(i => i === 10 || i === 11), need = [ch.root];
  if(third != null) need.push((ch.root + third) % 12); if(sev != null) need.push((ch.root + sev) % 12);
  if(ch.iv.includes(2) || ch.iv.includes(14)) need.push((ch.root + 2) % 12); if(ch.iv.includes(5)) need.push((ch.root + 5) % 12);
  let best = null, bc = 1e9; const center = opt.center || (lo + hi) / 2;
  const combo = (start, pick) => {
    if(pick.length === n){
      const pcs = pick.map(p => p % 12); let c = 0;
      need.forEach(x => { if(!pcs.includes(x)) c += x === ch.root ? 9 : 14; });
      if(n >= 3 && ch.iv.includes(7) && !pcs.includes((ch.root + 7) % 12)) c += 3;   // Quinte erwünscht, aber verzichtbar
      if(third != null){ const tp = (ch.root + third) % 12; if(pcs.filter(x => x === tp).length > 1) c += 5; }
      for(let i = 1; i < n; i++){ const gap = pick[i] - pick[i - 1]; if(gap < 3 && pick[i - 1] < 55) c += 6; if(gap === 0) c += 50; if(gap > 12 && i > 1) c += 4; if(gap < 2) c += 2; }
      if(opt.top != null) c += Math.abs(pick[n - 1] - opt.top) * 1.5;
      if(opt.rootLow && pick[0] % 12 !== ch.bass) c += 40;          // tiefste Stimme = Basston (Ostinati)
      if(prev && prev.length === n){ for(let i = 0; i < n; i++) c += Math.abs(pick[i] - prev[i]) * 0.9; }
      else c += Math.abs(pick.reduce((a, b) => a + b, 0) / n - center) * 0.6;
      if(c < bc){ bc = c; best = pick.slice(); }
      return;
    }
    for(let i = start; i < avail.length; i++){ pick.push(avail[i]); combo(i + 1, pick); pick.pop(); }
  };
  combo(0, []);
  return best || avail.slice(0, n);
}
M3.voiceChord = voiceChord;

/* Generatoren für Teile, die aus den Akkorden folgen.
   pad:  {pad: {n: 4, range: [52, 76], rhythm: 'd'|"Notenwerte z. B. '2 1 1'", vel}}
   bass: {bass: {pat: "1:2 5:1 8:1", lo: 36}} – Ziffern = Akkordstufen (1 Bass/Grundton, 3, 5, 7, 8 = Oktave, 9, 4, 6), "r" Pause; Muster beginnt je Akkord neu
   fig:  wie bass, beliebige Lage (lo)
   arp:  {arp: {pat: '0 1 2 3 2 1', step: 0.5, n: 4, range: [55, 79], cont: false}} – Indizes in den (stimmgeführten) Akkord, "0+" = Oktave höher, "b" = Basston */
function degreeToPc(ch, d){
  const iv = ch.iv; const third = iv.find(i => i === 3 || i === 4) ?? 4, fifth = iv.find(i => i === 6 || i === 7 || i === 8) ?? 7, sev = iv.find(i => i === 10 || i === 11) ?? 10;
  const map = {1: 0, 3: third, 5: fifth, 7: sev, 8: 12, 9: 14, 2: 2, 4: 5, 6: third === 3 ? 8 : 9, b7: 10, b6: 8, b2: 1, 10: third + 12, 12: fifth + 12};
  return map[d];
}
function genFromChords(kind, spec, chords, sec){
  const ev = [], vel = spec.vel != null ? spec.vel : DYN.mf;
  if(kind === 'pad'){
    let prev = spec.start || null; const [lo, hi] = spec.range || [52, 76], n = spec.n || 4, last = [];
    chords.forEach(ch => {
      const vo = voiceChord(ch, n, lo, hi, prev, spec); prev = vo;
      const rh = spec.rhythm && spec.rhythm !== 'd' ? spec.rhythm.split(/\s+/).map(parseDur) : [ch.d];
      let t = 0, i = 0; while(t < ch.d - 1e-6){ const d = Math.min(rh[i % rh.length], ch.d - t);
        vo.forEach((p, j) => { const lp = last[j];   // gemeinsame Töne halten (weniger Stimmen, echtes Legato)
          if(!spec.rhythm && spec.tie !== false && lp && lp.m === p && Math.abs(lp.t + lp.d - (ch.t + t)) < 1e-6) lp.d += d;
          else ev.push(last[j] = {t: ch.t + t, d, m: p, v: vel * (j === n - 1 ? 1.05 : 1) * (i ? 0.85 : 1), art: spec.art || 'l'}); });
        t += d; i++; }
    });
  } else if(kind === 'bass' || kind === 'fig'){
    const lo = spec.lo != null ? spec.lo : (kind === 'bass' ? 36 : 48);
    const pat = parseNotesDeg(spec.pat || '1:4');
    chords.forEach(ch => {
      const bpc = spec.root ? ch.root : ch.bass; let base = lo + ((bpc - lo) % 12 + 12) % 12;   // Basston in [lo, lo+11]
      let t = 0; for(let k = 0; t < ch.d - 1e-6; k++){
        const p = pat[k % pat.length], d = Math.min(p.d, ch.d - t);
        if(p.deg != null){ const rootP = base - ((bpc - ch.root + 12) % 12), m = p.deg === '1' ? base : rootP + degreeToPc(ch, p.deg);
          ev.push({t: ch.t + t, d, m: m + (p.oct || 0) * 12, v: vel * p.vf, art: p.art}); }
        t += d; if(!spec.loopPat && t >= ch.d) break;
      }
    });
  } else if(kind === 'arp'){
    let prev = null; const [lo, hi] = spec.range || [55, 79], n = spec.n || 4, step = spec.step || 0.5, toks = spec.pat.split(/\s+/);
    let gi = 0;
    chords.forEach(ch => {
      const vo = voiceChord(ch, n, lo, hi, prev, spec); prev = vo; let t = 0, k = spec.cont ? gi : 0;
      while(t < ch.d - 1e-6){ const tk = toks[k % toks.length]; k++; gi++;
        if(tk !== 'r' && tk !== '.'){ let m; if(tk[0] === 'b'){ const blo = spec.blo != null ? spec.blo : 36; m = blo + ((ch.bass - blo) % 12 + 12) % 12; }
          else { const i = parseInt(tk, 10), up = (tk.match(/\+/g) || []).length - (tk.match(/-$/) ? 1 : 0); m = vo[Math.min(i, vo.length - 1)] + 12 * up; }
          const acc = tk.includes('>') ? 1.25 : (spec.accEvery && k % spec.accEvery === 1 ? 1.12 : 1);
          ev.push({t: ch.t + t, d: Math.min(step * (spec.hold || 1), ch.d - t + (spec.ring ? step * 2 : 0)), m, v: vel * acc, art: spec.art || ''}); }
        t += step; }
    });
  }
  return ev;
}
function parseNotesDeg(str){                                // Stufenmuster: "1:2 5 8:.5> r:1"
  let dur = 1; return str.trim().split(/\s+/).map(tk => { const m = /^(b?\d+|r)(?::(\d*\.?\d+(?:\/\d+)?))?([>.^_,']*)$/.exec(tk); if(!m) throw new Error('M3: Stufe? ' + tk);
    if(m[2]) dur = parseDur(m[2]); const mods = m[3] || '';
    return {deg: m[1] === 'r' ? null : m[1], d: dur, vf: mods.includes('>') ? 1.2 : mods.includes('^') ? 1.3 : 1, art: mods.includes('.') ? 's' : '', oct: (mods.match(/'/g) || []).length - (mods.match(/,/g) || []).length}; });
}
/* Schlagzeug-Raster: {grid: {kick: 'X...x...', snare: '....X...'}, step: 0.25} – X laut, x normal, o leise (Ghost), R Wirbel, f Vorschlag, . Pause; kürzer = wiederholt */
function genGrid(spec, beats, sec){
  const ev = [], step = spec.step || 0.25;
  Object.entries(spec.grid).forEach(([drum, pat]) => {
    const p = pat.replace(/[\s|]/g, ''); if(!p.length) return; const nSteps = Math.round(beats / step);
    for(let i = 0; i < nSteps; i++){ const c = p[i % p.length], t = i * step; if(c === '.' || c === '-') continue;
      const v = {X: 1, x: 0.74, o: 0.42, R: 0.6, f: 0.8}[c] ?? 0.7; const vv = v * (spec.vel != null ? spec.vel : 1);
      if(c === 'R'){ const n = Math.max(3, Math.round(step * 60 / sec.bpm / 0.045)); for(let j = 0; j < n; j++) ev.push({t: t + step * j / n, d: step / n, m: 60, v: vv * (0.75 + 0.25 * j / n), inst: drum, roll: false}); }
      else { if(c === 'f') ev.push({t: t - 0.03 * sec.bpm / 60, d: 0.1, m: 60, v: vv * 0.45, inst: drum}); ev.push({t, d: step, m: 60, v: vv, inst: drum}); }
    }
  });
  return ev;
}

/* ---------------- Lieder kompilieren ---------------- */
/* Lied: {bpm, meter, room, wet, gain, tracks: {name: {inst | kit, vol, pan, rev, oct, legato, attack, release, hum, lp}},
          sections: {A: {bars, chords, bpm?, meter?, from?: 'A', parts: {track: part | [parts]}, vol: {track: v | [v0, v1]}}},
          form: ['A', 'B', ...], loop: Index oder Abschnittsname in form, link: anderes Lied gleicher Bauart (Boss -> Boss Phase 3)}
   Teil: Notenzeile | {notes, tr, oct, vel, at, rep} | {pad|bass|fig|arp: {...}} | {grid: {...}, step} | function(ctx) -> Teil */
function compileSection(song, name){
  const def0 = song.sections[name]; if(!def0) throw new Error('M3: Abschnitt fehlt: ' + name);
  const def = def0.from ? Object.assign({}, song.sections[def0.from], def0, {parts: Object.assign({}, (song.sections[def0.from] || {}).parts, def0.parts)}) : def0;
  const meter = def.meter || song.meter || 4, bpm = def.bpm || song.bpm, bars = def.bars, beats = bars * meter;
  const where = `${song.name}/${name}`;
  const chords = def.chords ? parseChords(def.chords, meter, where) : [];
  if(def.chords){ const cl = chords.reduce((a, c) => a + c.d, 0); if(Math.abs(cl - beats) > 1e-6) M3.warn(`${where}: Akkorde ${cl} Schläge, Abschnitt ${beats}`); }
  const sec = {name, bpm, meter, bars, beats, chords, events: [], vol: def.vol || {}, dur: beats * 60 / bpm};
  const addPart = (track, part, o = {}) => {
    if(part == null || part === false) return;
    if(Array.isArray(part)) return part.forEach(p => addPart(track, p, o));
    if(typeof part === 'function') return addPart(track, part({chords, beats, meter, bars, M3, sec}), o);
    if(typeof part === 'string') part = {notes: part};          // (Achtung: String.prototype.at existiert)
    let ev;
    const tr = (part.tr || 0) + (part.oct || 0) * 12, at = part.at || 0, vf = part.vel != null && part.notes ? part.vel : 1;
    if(part.notes) ev = parseNotes(part.notes, {meter, where: where + '/' + track, vel: part.dyn != null ? DYN[part.dyn] : undefined});
    else if(part.grid) ev = genGrid(part, beats, sec);
    else { const k = ['pad', 'bass', 'fig', 'arp'].find(k => part[k]); if(!k) throw new Error(`M3: Teil? ${where}/${track}`);
      const chs = part.chords ? parseChords(part.chords, meter, where) : chords; ev = genFromChords(k, part[k], chs, sec); }
    const len = ev.len != null ? ev.len : beats, rep = part.rep || 1;
    for(let r = 0; r < rep; r++) ev.forEach(e => { const t = e.t + at + r * len; if(t < beats - 1e-6) sec.events.push(Object.assign({}, e, {t, m: e.m + tr, v: e.v * vf, track})); });
    if(part.notes){ const tot = at + len * rep; if(tot > beats + 1e-6) M3.warn(`${where}/${track}: ${tot} Schläge > Abschnitt ${beats}`); }
  };
  Object.entries(def.parts || {}).forEach(([track, part]) => { if(!song.tracks[track]) M3.warn(`${where}: Spur "${track}" fehlt in tracks`); addPart(track, part); });
  sec.events.sort((a, b) => a.t - b.t);
  sec.barIdx = []; let j = 0; for(let b = 0; b <= bars; b++){ while(j < sec.events.length && sec.events[j].t < b * meter - 1e-9) j++; sec.barIdx.push(b === 0 ? 0 : j); }
  sec.barIdx[bars] = sec.events.length;
  return sec;
}
function compile(song){
  if(song._c) return song._c;
  M3.warnings.length = 0;
  const secs = {}; song.form.forEach(n => { if(!secs[n]) secs[n] = compileSection(song, n); });
  const form = song.form.map(n => secs[n]);
  const loop = typeof song.loop === 'string' ? song.form.indexOf(song.loop) : (song.loop || 0);
  const total = form.reduce((a, s) => a + s.dur, 0), loopT = form.slice(0, loop).reduce((a, s) => a + s.dur, 0);
  return (song._c = {form, loop, total, loopT, warnings: M3.warnings.slice()});
}
M3.compile = compile;
M3.defSong = (name, song) => { song.name = name; M3.SONGS[name] = song; delete song._c; return song; };
/* Variante mit zusätzlichen Schichten (Boss -> Boss Phase 3): gleiche Abschnitte/Takte, extra Spuren und Teile */
M3.layer = (baseName, name, extra) => {
  const b = M3.SONGS[baseName], s = Object.assign({}, b, {tracks: Object.assign({}, b.tracks, extra.tracks), sections: {}, link: baseName}, extra.song || {});
  Object.entries(b.sections).forEach(([k, sec]) => { const add = (extra.parts || {})[k] || (extra.parts || {})['*'] || {};
    s.sections[k] = Object.assign({}, sec, {parts: Object.assign({}, sec.parts, typeof add === 'function' ? add(k, sec) : add), vol: Object.assign({}, sec.vol, (extra.vol || {})[k])}); });
  b.link = name; return M3.defSong(name, s);
};
M3.songLength = name => compile(M3.SONGS[name]).total;

/* ---------------- Abspielen (WebAudio) ---------------- */
const VEL = v => Math.pow(clamp(v, 0, 1), 1.4);
/* Master-Kette. mode 'full' (Hörproben/eigenständig): EQ, Sättigung, Kompressor, Limiter, Soft-Clip;
   mode 'light' (im Spiel vor AUDIO-Musikbus, der selbst Kompressor/Limiter hat): nur EQ + sanfter Kompressor */
function masterChain(ctx, dest, mode = 'full'){
  const inp = ctx.createGain(), ls = ctx.createBiquadFilter(), hs = ctx.createBiquadFilter(), mud = ctx.createBiquadFilter();
  ls.type = 'lowshelf'; ls.frequency.value = 110; ls.gain.value = 1.5;
  mud.type = 'peaking'; mud.frequency.value = 320; mud.Q.value = 0.9; mud.gain.value = -1.5;
  hs.type = 'highshelf'; hs.frequency.value = 9500; hs.gain.value = -1;
  inp.connect(ls); ls.connect(mud); mud.connect(hs);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 2.2; comp.attack.value = 0.03; comp.release.value = 0.3;
  if(mode === 'light'){ hs.connect(comp); comp.connect(dest); return {inp, comp}; }
  const sat = ctx.createWaveShaper(), cv = new Float32Array(4096); for(let i = 0; i < 4096; i++){ const x = i / 2047.5 - 1; cv[i] = Math.tanh(x * 1.15) / Math.tanh(1.15); }
  sat.curve = cv; sat.oversample = '2x';
  const pre = ctx.createGain(); pre.gain.value = 0.5; const post = ctx.createGain(); post.gain.value = 2;   // Sättigung nur an den Spitzen
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12;
  const clip = ctx.createWaveShaper(), cc = new Float32Array(4096), C = 0.891;   // weiches Abschneiden: nie über -1 dBFS
  for(let i = 0; i < 4096; i++){ const x = (i / 2047.5 - 1) * 1.5, a = Math.abs(x); cc[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + (C - 0.7) * Math.tanh((a - 0.7) / (C - 0.7))); }
  clip.curve = cc; const cin = ctx.createGain(); cin.gain.value = 1 / 1.5;
  hs.connect(pre); pre.connect(sat); sat.connect(post); post.connect(comp); comp.connect(lim); lim.connect(cin); cin.connect(clip); clip.connect(dest);
  return {inp, comp, lim};
}
M3.masterChain = masterChain;

class Engine {
  /* ctx: AudioContext/OfflineAudioContext; dest: Ziel (z. B. AUDIO-Musikbus); opt.master: 'full'|'light'|'none' */
  constructor(ctx, dest, opt = {}){
    this.ctx = ctx; this.opt = opt; this.rr = 0;
    const mode = opt.master || 'full';
    if(mode === 'none'){ this.out = ctx.createGain(); this.out.connect(dest); } else { this.mc = masterChain(ctx, dest, mode); this.out = this.mc.inp; }
    this.out.gain.value = opt.volume != null ? opt.volume : 0.45;   // Grundpegel: Lieder liegen damit bei etwa -16 LUFS (song.gain gleicht aus)
    this.r = rng(opt.seed || 12345);
  }
  /* Lied-Instanz anlegen (noch ohne Einplanung) */
  instance(name){
    const song = M3.SONGS[name]; if(!song) throw new Error('M3: Lied fehlt ' + name);
    const C = compile(song), ctx = this.ctx;
    const out = ctx.createGain(); out.gain.value = 0; out.connect(this.out);
    const songG = ctx.createGain(); songG.gain.value = song.gain != null ? song.gain : 1; songG.connect(out);
    const rev = ctx.createConvolver(); rev.normalize = false; rev.buffer = irBuffer(ctx, song.room || 'hall');
    const wet = ctx.createGain(); wet.gain.value = song.wet != null ? song.wet : 0.3; rev.connect(wet); wet.connect(songG);
    const tracks = {};
    Object.entries(song.tracks).forEach(([tn, td]) => {
      const inp = ctx.createGain(), lvl = ctx.createGain(); lvl.gain.value = td.vol != null ? td.vol : 1;
      let node = inp; if(td.lp){ const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = td.lp; f.Q.value = 0.5; node.connect(f); node = f; }
      if(td.hp){ const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = td.hp; f.Q.value = 0.5; node.connect(f); node = f; }
      node.connect(lvl);
      const pan = ctx.createStereoPanner(); pan.pan.value = td.pan || 0; lvl.connect(pan); pan.connect(songG);
      const send = ctx.createGain(); send.gain.value = td.rev != null ? td.rev : 0.35; pan.connect(send); send.connect(rev);
      tracks[tn] = {def: td, inp, lvl, base: td.vol != null ? td.vol : 1};
    });
    return {name, song, C, out, songG, rev, tracks, fi: 0, ei: 0, t: 0, nodes: [out, songG, rev, wet], hist: [], voices: {}};
  }
  /* Spurlautstärken je Abschnitt (Zahl oder [von, bis] als Rampe über den Abschnitt) */
  sectionVol(I, sec, tSec, tNow){
    const ctx = this.ctx;
    Object.entries(I.tracks).forEach(([tn, tr]) => {
      const v = sec.vol[tn], p = tr.lvl.gain, a = v == null ? tr.base : (Array.isArray(v) ? v[0] : v) * tr.base, ts = Math.max(tNow, ctx.currentTime);
      p.cancelScheduledValues(ts); p.setTargetAtTime(a, ts, 0.08);
      if(Array.isArray(v)){ p.setValueAtTime(a, ts + 0.4); p.linearRampToValueAtTime(v[1] * tr.base, tSec + sec.dur); }
    });
  }
  /* Einen Takt einplanen */
  scheduleBar(I, fi, bar, t0){
    const sec = I.C.form[fi], spb = 60 / sec.bpm, b0 = bar * sec.meter, ev = sec.events;
    for(let i = sec.barIdx[bar], e = sec.barIdx[bar + 1]; i < e; i++) this.note(I, ev[i], t0 + (ev[i].t - b0) * spb, spb);
    return t0 + sec.meter * spb;
  }
  note(I, e, t, spb){
    const tr = I.tracks[e.track]; if(!tr) return; const td = tr.def;
    const instName = e.inst ? (td.kit ? td.kit[e.inst] : e.inst) : td.inst; if(!instName) return;
    const r = this.r, hum = td.hum != null ? td.hum : (td.kit ? 0.004 : 0.008);
    const m = e.m + (td.oct || 0) * 12 + (td.tr || 0);
    let v = e.v * (1 + gauss(r) * (td.vj != null ? td.vj : 0.05)); v = clamp(v, 0.05, 1);
    if(e.roll){ const n = Math.max(2, Math.round(e.d * spb / 0.055)); for(let i = 0; i < n; i++) this.note(I, Object.assign({}, e, {roll: false, d: e.d / n, v: e.v * (0.55 + 0.25 * r() + (i === 0 ? 0.25 : 0)), art: ''}), t + i * e.d * spb / n, spb); return; }
    const ps = pickSample(instName, m, v, this.rr++); if(!ps) return;
    const {s, rate, def} = ps, ctx = this.ctx;
    t = Math.max(t + gauss(r) * hum, ctx.currentTime + 0.005);
    const src = ctx.createBufferSource(); src.buffer = abuf(ctx, s); src.playbackRate.value = rate * (td.detune ? Math.pow(2, gauss(r) * td.detune / 1200) : 1);
    const amp = VEL(v) * (def.gain || 1) * (td.gain || 1);
    if(!(s.loopEnd > 0) && src.buffer.duration < 0.8 && !(def.choke || td.choke)){   // kurze Schläge: gemeinsamer Lautstärke-Knoten je 1,5 dB (spart CPU)
      const k = Math.round(20 * Math.log10(Math.max(amp, 1e-4)) / 1.5), bk = tr.bk || (tr.bk = {});
      let g = bk[k]; if(!g){ g = bk[k] = ctx.createGain(); g.gain.value = Math.pow(10, k * 1.5 / 20); g.connect(tr.inp); }
      src.connect(g); src.start(t); return; }
    const g = ctx.createGain();
    src.connect(g); g.connect(tr.inp);
    const leg = td.legato != null ? td.legato : 0.94;
    let ds = e.d * spb * (e.art === 's' ? 0.42 : e.art === 'm' ? 0.7 : e.art === 't' ? 1 : e.art === 'l' ? 1.04 : leg);
    if(e.art === 'l') ds += 0.06;
    const atk = e.art === 's' || e.art === 'm' ? Math.min(td.attack ?? def.attack, 0.02) : (td.attack ?? def.attack), rel = td.release ?? def.release;
    if(s.loopEnd > 0){
      src.loop = true; src.loopStart = s.loopStart; src.loopEnd = s.loopEnd;
      const te = t + Math.max(ds, atk + 0.02);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + atk);
      g.gain.setValueAtTime(amp, te); g.gain.setTargetAtTime(0, te, rel / 4);
      src.start(t); src.stop(te + rel * 1.6 + 0.05);
    } else {
      g.gain.value = amp; src.start(t);
      const lim = td.poly ?? def.poly;                       // Stimmenbegrenzung je Spur+Instrument (spart CPU, wie Abdämpfen)
      if(lim){ const key = e.track + '|' + instName, q = (I.voices[key] = I.voices[key] || []);
        while(q.length && q[0].end <= t) q.shift();
        while(q.length >= lim){ const o = q.shift(); o.g.gain.setTargetAtTime(0, Math.max(t, o.t0 + 0.02), 0.035); try { o.src.stop(Math.max(t, o.t0 + 0.02) + 0.2); } catch(err){} }
        q.push({src, g, t0: t, end: t + src.buffer.duration / src.playbackRate.value}); }
      if(def.choke || td.choke){ const te = t + Math.max(ds, 0.03); g.gain.setValueAtTime(amp, te); g.gain.setTargetAtTime(0, te, (td.release ?? def.release) / 4); src.stop(te + (td.release ?? def.release) * 1.6 + 0.05); }
    }
  }
  /* Einplanen bis 'until' (Echtzeit: wiederholt aufrufen, taktweise). Hält Verlauf der Taktanfänge für Überblendungen */
  pump(I, until){
    while(I.t < until){
      const sec = I.C.form[I.fi];
      if(I.bar === 0 || I.volPend){ this.sectionVol(I, sec, I.t - I.bar * sec.meter * 60 / sec.bpm, I.t); I.volPend = false; }
      I.hist.push([I.t, I.fi, I.bar]); if(I.hist.length > 300) I.hist.splice(0, 100);
      I.t = this.scheduleBar(I, I.fi, I.bar, I.t);
      I.bar++; if(I.bar >= sec.bars){ I.bar = 0; I.fi++; if(I.fi >= I.C.form.length) I.fi = I.C.loop; }
    }
  }
  start(name, t, o = {}){
    const I = this.instance(name); I.t = t; I.fi = o.fi || 0; I.bar = o.bar || 0; I.volPend = true; return I;
  }
  /* Takt/Schlaggrenzen der laufenden Instanz ab Zeit t: {t, fi, bar} */
  nextBar(I, t){ return I.hist.find(h => h[0] >= t - 1e-4); }
  release(I, when){ setTimeoutSafe(() => I.nodes.forEach(n => { try { n.disconnect(); } catch(e){} }), when); }
}
function setTimeoutSafe(f, s){ if(typeof setTimeout === 'function') setTimeout(f, s * 1000); }
M3.Engine = Engine;

/* Überblendung: gleiche Leistung (sin/cos) bzw. gleiche Amplitude (lin, für taktgleiche Varianten) */
function fadeParam(p, dir, t, dur, ctx, lin, top = 1){
  const now = ctx.currentTime; t = Math.max(now, t);
  const v0 = dir ? 0 : p.value;
  if(p.cancelAndHoldAtTime){ try { p.cancelAndHoldAtTime(t); } catch(e){ p.cancelScheduledValues(t); } } else p.cancelScheduledValues(t);
  p.setValueAtTime(dir ? 0 : v0, t);
  for(let i = 1; i <= 16; i++){ const x = i / 16, g = lin ? (dir ? x : 1 - x) : (dir ? Math.sin(x * Math.PI / 2) : Math.cos(x * Math.PI / 2));
    p.linearRampToValueAtTime(Math.max(0, dir ? g * top : g * v0), t + dur * x); }
}
/* ---------------- Regie: entspricht AUDIO.music(name, {fade, skip}) ----------------
   - Wechsel auf der nächsten Taktgrenze des laufenden Lieds (Mitte der Blende auf dem Taktstrich; ist der Takt
     weiter als 2,6 s weg, auf der nächsten Schlaggrenze), gleiche Leistung.
   - Verknüpfte Lieder (song.link, z. B. Boss <-> Boss Phase 3) laufen ab derselben Abschnitts-/Taktposition weiter (kurze lineare Blende).
   - skip: Intro überspringen (beginnt am Loop-Punkt).
   - Noch nicht berechnete Instrumente: werden vorbereitet (M3.prepare), das alte Lied läuft so lange weiter. */
class Director {
  constructor(ctx, dest, opt = {}){
    this.eng = new Engine(ctx, dest, opt); this.ctx = ctx; this.cur = null; this.old = []; this.want = null; this.opt = opt;
    if(opt.realtime !== false && typeof setInterval === 'function') this.timer = setInterval(() => this.tick(), 120);
  }
  tick(now = this.ctx.currentTime, ahead = 1.6){
    if(this.cur) this.eng.pump(this.cur, now + ahead);
    this.old = this.old.filter(o => { if(now > o.end + 6){ o.nodes.forEach(n => { try { n.disconnect(); } catch(e){} }); Object.values(o.tracks).forEach(t => { try { t.inp.disconnect(); } catch(e){} }); return false; }
      this.eng.pump(o, Math.min(now + ahead, o.end + 0.5)); return true; });
  }
  async music(name, opt = {}){
    this.want = name; this.wantOpt = opt;
    if(name && M3.SONGS[name]){ const need = M3.songInsts(name).filter(n => !(BANK[n] && BANK[n].done)); if(need.length){ await M3.prepare(need); if(this.want !== name) return; } }
    this._switch(name, opt);
  }
  _switch(name, opt, now = this.ctx.currentTime){
    const c = this.cur; if(c && c.name === name) return;
    if(!name || !M3.SONGS[name]){ if(c){ fadeParam(c.out.gain, 0, now, opt.fade || 2.2, this.ctx); c.end = now + (opt.fade || 2.2); this.old.push(c); this.cur = null; } return; }
    const s = M3.SONGS[name], ctx = this.ctx;
    if(!c){ const I = this.eng.start(name, now + 0.12, opt.skip ? {fi: compile(s).loop} : {}); fadeParam(I.out.gain, 1, now + 0.02, opt.fadeIn || 1.2, ctx, true); this.cur = I; this.tick(now); return; }
    const cont = s.link === c.name || M3.SONGS[c.name].link === name, F = cont ? 0.9 : (opt.fade || 2.4);
    this.eng.pump(c, now + 3);
    let h = this.eng.nextBar(c, now + 0.25 + (cont ? 0.1 : F * 0.5));
    let tb = h ? h[0] : c.t;
    if(!cont && tb - now > 2.6){ const sec = c.C.form[h ? h[1] : c.fi]; const bt = 60 / sec.bpm; const prevBar = c.hist.filter(x => x[0] <= now).pop() || h || c.hist[0]; if(prevBar){ tb = prevBar[0] + Math.ceil((now + 0.25 + F * 0.5 - prevBar[0]) / bt) * bt; h = null; } }
    let o = {};
    if(cont && h){ o = {fi: h[1], bar: h[2]}; }
    else if(opt.skip) o = {fi: compile(s).loop};
    const I = this.eng.start(name, tb, o);
    const fs = Math.max(now + 0.02, tb - (cont ? 0.15 : F * 0.5));
    fadeParam(I.out.gain, 1, fs, F, ctx, cont); fadeParam(c.out.gain, 0, fs, F, ctx, cont); c.end = fs + F;
    this.old.push(c); this.cur = I; this.tick(now);
  }
  volume(v){ this.eng.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  dispose(){ if(this.timer) clearInterval(this.timer); }
}
M3.Director = Director;

/* ---------------- Offline-Rendering (Hörproben, Messung) ----------------
   M3.render(name, secs, {sr, from: Abschnittsindex}) -> AudioBuffer; M3.renderSwitch(a, b, tSwitch, secs) -> Überblendung testen */
M3.render = async (name, secs, o = {}) => {
  const sr = o.sr || 44100; await M3.prepare(M3.songInsts(name));
  const ctx = new OfflineAudioContext(2, Math.ceil(secs * sr), sr), eng = new Engine(ctx, ctx.destination, {master: o.master || 'full'});
  const I = eng.start(name, 0.05, {fi: o.from || 0}); I.out.gain.value = 1; eng.pump(I, secs);
  return ctx.startRendering();
};
M3.renderSwitch = async (a, b, tSwitch, secs, o = {}) => {
  const sr = o.sr || 44100; await M3.prepare([...M3.songInsts(a), ...M3.songInsts(b)]);
  const ctx = new OfflineAudioContext(2, Math.ceil(secs * sr), sr), d = new Director(ctx, ctx.destination, {realtime: false, master: 'full'});
  d._switch(a, {}, 0); d.tick(0, tSwitch + 4);
  // Wechsel zum Zeitpunkt tSwitch simulieren: Director rechnet mit "now" = tSwitch
  const fake = tSwitch; d._switch(b, o.opt || {}, fake); d.tick(fake, secs - fake);
  return ctx.startRendering();
};
return M3;
});
