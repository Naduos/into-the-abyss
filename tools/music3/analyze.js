/* Messungen im Browser (Render-Harness): Spitzenwert, Lautheit (BS.1770 K-Gewichtung, Gating), Klick-Suche, PCM-Export */
(function(M3){
const {Biquad} = M3.dsp;
M3.measure = (buf, o = {}) => {
  const sr = buf.sampleRate, chs = [0, 1].map(i => buf.getChannelData(Math.min(i, buf.numberOfChannels - 1)));
  let pk = 0; chs.forEach(c => { for(let i = 0; i < c.length; i++){ const v = Math.abs(c[i]); if(v > pk) pk = v; } });
  // K-Gewichtung: Hochregal +4 dB ab 1,68 kHz, Hochpass 38 Hz
  const kw = chs.map(c => { const x = Float32Array.from(c); new Biquad('hs', 1681.97, 0.7072, sr, 4).run(x); new Biquad('hp', 38.13, 0.5003, sr).run(x); return x; });
  const blk = Math.round(0.4 * sr), hop = Math.round(0.1 * sr), L = [];
  for(let s = 0; s + blk <= kw[0].length; s += hop){ let e = 0; for(const x of kw) for(let i = s; i < s + blk; i++) e += x[i] * x[i]; L.push(e / blk); }
  const lufs = z => -0.691 + 10 * Math.log10(z);
  let g = L.filter(z => lufs(z) > -70); const mean = a => a.reduce((p, q) => p + q, 0) / Math.max(1, a.length);
  const rel = lufs(mean(g)) - 10; g = g.filter(z => lufs(z) > rel);
  const I = lufs(mean(g));
  // Kurzzeit-Lautheit (3 s) Verlauf für Dynamik-Angabe
  const st = []; for(let s = 0; s + 30 <= L.length; s += 10) st.push(lufs(mean(L.slice(s, s + 30))));
  const sorted = st.filter(isFinite).sort((a, b) => a - b), q = p => sorted[Math.floor(p * (sorted.length - 1))];
  // Klick-Suche: Anteil hoher Frequenzen (Differenz 2. Ordnung) je 5 ms gegenüber Umgebung
  const clicks = [];
  if(o.clickAt){ const w = Math.round(0.005 * sr), d2 = c => { const y = new Float32Array(c.length); for(let i = 2; i < c.length; i++) y[i] = c[i] - 2 * c[i - 1] + c[i - 2]; return y; }, y = d2(chs[0]);
    o.clickAt.forEach(t => { const c0 = Math.round(t * sr); const fr = []; for(let s = c0 - 200 * w; s < c0 + 200 * w; s += w){ if(s < 0 || s + w > y.length) continue; let e = 0; for(let i = s; i < s + w; i++) e += y[i] * y[i]; fr.push([s / sr, e]); }
      const es = fr.map(x => x[1]).sort((a, b) => a - b), med = es[Math.floor(es.length / 2)] || 1e-12; const near = fr.filter(x => Math.abs(x[0] - t) < 0.15);
      clicks.push({t, ratio: Math.max(...near.map(x => x[1])) / med, maxElsewhere: Math.max(...fr.filter(x => Math.abs(x[0] - t) >= 0.15).map(x => x[1])) / med}); }); }
  return {peakDb: 20 * Math.log10(pk), lufs: I, st10: q(0.1), st90: q(0.9), clicks};
};
M3.toPCM16 = buf => {      // interleaved 16 bit, base64
  const n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(Math.min(1, buf.numberOfChannels - 1)), a = new Int16Array(n * 2);
  for(let i = 0; i < n; i++){ a[2 * i] = Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767))); a[2 * i + 1] = Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767))); }
  const u = new Uint8Array(a.buffer); let s = ''; const CH = 0x8000; for(let i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH));
  return btoa(s);
};
})(self.M3);
