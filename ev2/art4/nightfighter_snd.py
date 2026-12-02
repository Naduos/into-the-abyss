# Street Fighter at Night (02.12.): Tod b4night – Neonröhren-Brummen mit Aussetzern (tief, 100 Hz), Koffer-Aufprall + Schnapp-Klick, Schlagring klirrt (zwei kurze, gedämpfte Metallticks).
# Ruhe: crack (vorhanden).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        b4night:() => { { const o = osc(c, 'sawtooth', 100, t, t + 1.4), x = lp(c, 500), e = gainEnv(c, t, 0.05, 0.022, 0.9, 0.3), am = c.createGain(); am.gain.value = 1;
            [[0.18, 0.2], [0.36, 0.08], [0.52, 0.16], [0.66, 0], [0.72, 0.1], [0.9, 0]].forEach(([d, v]) => am.gain.setValueAtTime(v * 5, t + d)); o.connect(x); x.connect(am); am.connect(e); e.connect(g.sfx); }
          for(const d of [0.16, 0.36, 0.66]){ const n = noiseSrc(c, t + d, t + d + 0.04), x = bp(c, 2400, 2), e = decayEnv(c, t + d, 0.002, 0.02, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 0.68, 0.2); ring(t + 0.7, [190, 420], 0.03, 0.15); thud(t + 1.1, 0.14);
          { const n = noiseSrc(c, t + 1.14, t + 1.18), x = bp(c, 2000, 4), e = decayEnv(c, t + 1.14, 0.002, 0.04, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 0.95, [1250, 2900], 0.03, 0.12); ring(t + 1.12, [1350, 3100], 0.018, 0.1); ring(t + 1.22, [1300], 0.01, 0.08); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
