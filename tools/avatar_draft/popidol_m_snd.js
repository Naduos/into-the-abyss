/* === ENTWURF (05.12.) Klänge Pop Idol Variante M, nicht eingebaut. Eigenständig (nur WebAudio), damit die Vorschau sie offline rendern kann.
   a4idolM (Tod, ~2.6 s): kurzer Schreck-Hauch, Kopfhörer klacken auf den Boden, Mikro-Rückkopplung (weich, tiefpassgefiltert, leise, klingt ab),
     Mikro schlägt auf, Strahler "zzt-aus" (tiefer Abwärts-Sweep), drei leise absteigende Töne.
   pmnod (Ruhe-Moment, ~2.2 s): gedämpfter Beat aus den Kopfhörern (sehr leise Bassdrum + leiser Tick, tiefpassgefiltert).
   Einbau: in die SFX-Tabelle wie ev2/art4/popidol_snd.py (a4idol → a4idolM in hdeath, popwink → pmnod), Pegel ≈ a4idol/popwink.
   Signatur: PM4_SND.x(c, t, out[, rev]) – c = AudioContext, out = Ziel-Knoten (im Spiel g.sfx, rev = g.sfxRev). === */
const PM4_SND = (() => {
  const env = (c, t, a, peak, d, out) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(out); return g; };
  const osc = (c, type, f, t0, t1) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.start(t0); o.stop(t1); return o; };
  const noise = (c, t0, t1) => { const n = Math.ceil((t1 - t0) * c.sampleRate), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; s.start(t0); s.stop(t1); return s; };
  const filt = (c, type, f, q = 1) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const thud = (c, t, a, out) => { const o = osc(c, 'sine', 120, t, t + .35); o.frequency.exponentialRampToValueAtTime(45, t + .2); o.connect(env(c, t, .004, a, .25, out));
    const n = noise(c, t, t + .08), x = filt(c, 'lowpass', 700); n.connect(x); x.connect(env(c, t, .002, a * .4, .07, out)); };
  const click = (c, t, a, f, out) => { const n = noise(c, t, t + .04), x = filt(c, 'bandpass', f, 2); n.connect(x); x.connect(env(c, t, .001, a, .035, out)); };
  return {
    a4idolM(c, t, out, rev = out){
      { const n = noise(c, t + .02, t + .3), x = filt(c, 'bandpass', 1100, 1.2); n.connect(x); x.connect(env(c, t + .02, .03, .045, .22, out)); }     // Schreck-Hauch
      click(c, t + .86, .05, 1800, out); click(c, t + .98, .03, 1500, out);                                                                           // Kopfhörer klacken
      { const tt = t + .9, o = osc(c, 'sine', 1080, tt, tt + .75), lf = osc(c, 'sine', 7, tt, tt + .75), lg = c.createGain(), x = filt(c, 'lowpass', 1700);   // Rückkopplung
        lg.gain.value = 16; lf.connect(lg); lg.connect(o.frequency); o.frequency.linearRampToValueAtTime(1220, tt + .4); o.frequency.exponentialRampToValueAtTime(820, tt + .72);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(.018, tt + .18); g.gain.exponentialRampToValueAtTime(.012, tt + .45); g.gain.exponentialRampToValueAtTime(0.0001, tt + .74);
        o.connect(x); x.connect(g); g.connect(out); }
      thud(c, t + 1.42, .11, out); click(c, t + 1.43, .03, 2400, out); thud(c, t + 1.56, .04, out);                                                  // Mikro schlägt auf
      { const tt = t + 1.85, o = osc(c, 'sawtooth', 220, tt, tt + .5), x = filt(c, 'lowpass', 600); o.frequency.exponentialRampToValueAtTime(48, tt + .45); o.connect(x); x.connect(env(c, tt, .01, .03, .42, out)); click(c, tt + .46, .025, 900, out); }   // Licht aus
      [659, 523, 440].forEach((f, i) => { const tt = t + 2.05 + i * .2, o = osc(c, 'sine', f, tt, tt + .7), e = env(c, tt, .01, .02, .6, out); o.connect(e); if(rev !== out) e.connect(rev); });   // leise absteigende Töne
    },
    pmnod(c, t, out){ const lp = filt(c, 'lowpass', 900); lp.connect(out);
      for(let i = 0; i < 6; i++){ const tt = t + .7 + i * .38; thud(c, tt, i % 2 ? .02 : .03, lp); if(i % 2){ const o = osc(c, 'triangle', 2600, tt + .19, tt + .25); o.connect(env(c, tt + .19, .002, .004, .04, out)); } } },
  };
})();
