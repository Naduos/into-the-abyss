# Pop Idol (ENTWURF 03.12., v2): Tod a4idol (Schreck-Hauch, Spotlight-Klack aus, Konfetti-Rascheln, Mikro schlägt auf, sehr leise Rückkopplung die abklingt),
# Ruhe popwink (zwei weiche Glitzertöne zum Zwinkern). Dezent, ohne grelle Höhen, Pegel wie b4drunk/a3dweave.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4idol:() => { { const n = noiseSrc(c, t + 0.08, t + 0.35), x = bp(c, 1200, 1.4), e = decayEnv(c, t + 0.08, 0.02, 0.03, 0.2); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(const ti of [0.5, 0.66, 0.98]){ const n = noiseSrc(c, t + ti, t + ti + 0.05), x = lp(c, 900), e = decayEnv(c, t + ti, 0.002, 0.035, 0.04); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const o = osc(c, 'sine', 140, t + 0.98, t + 1.3), e = decayEnv(c, t + 0.98, 0.004, 0.03, 0.2); o.frequency.exponentialRampToValueAtTime(70, t + 1.25); o.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.9, t + 2.6), x = bp(c, 2600, 0.9), e = gainEnv(c, t + 0.9, 0.3, 0.018, 1, 0.5); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 8; i++){ const tt = t + 1.0 + i * 0.14 + rnd(0, 0.05), o = osc(c, 'sine', [660, 784, 880, 988][i % 4], tt, tt + 0.3), e = decayEnv(c, tt, 0.004, 0.008, 0.25); o.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          thud(t + 1.86, 0.12); ring(t + 1.87, [520, 1240], 0.012, 0.25); thud(t + 2.0, 0.05);
          { const tt = t + 1.92, o = osc(c, 'sine', 1180, tt, tt + 1.3), lf = osc(c, 'sine', 6, tt, tt + 1.3), lg2 = c.createGain(), x = lp(c, 1600), e = gainEnv(c, tt, 0.35, 0.007, 0.35, 0.55);
            lg2.gain.value = 14; lf.connect(lg2); lg2.connect(o.frequency); o.frequency.setValueAtTime(1180, tt); o.frequency.linearRampToValueAtTime(1260, tt + 0.5); o.frequency.exponentialRampToValueAtTime(900, tt + 1.25); o.connect(x); x.connect(e); e.connect(g.sfx); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        chime:   () => {""", """        popwink: () => { T(784, 790, 0.18, 0.012, 'sine', 1.1, false); T(1046, 1050, 0.22, 0.01, 'sine', 1.2, false); },
        chime:   () => {""")
