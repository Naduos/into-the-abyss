# Thief-Tod (Entwurf, dezent): Ausatmen/Stoffrascheln, Sack schlägt dumpf auf (0,75 s), Laterne klirrt leise und verzischt (0,9 s),
# Münzen klimpern aus dem Sack (ab 1,25 s, tiefe Glöckchen 1,0–1,4 kHz, sehr leise, ohne grelle Höhen), dunkles Schattenrauschen sinkt ab
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a3thief:() => { { const n = noiseSrc(c, t, t + 0.6), x = lp(c, 800), e = gainEnv(c, t, 0.1, 0.04, 0.15, 0.3); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 0.75, 0.22); { const n = noiseSrc(c, t + 0.75, t + 1.05), x = lp(c, 500), e = decayEnv(c, t + 0.75, 0.005, 0.06, 0.25); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 0.9, [620, 1360], 0.014, 0.35); { const n = noiseSrc(c, t + 0.95, t + 1.6), x = bp(c, 2200, 1.2), e = gainEnv(c, t + 0.95, 0.05, 0.008, 0.2, 0.4); x.frequency.exponentialRampToValueAtTime(900, t + 1.55); n.connect(x); x.connect(e); e.connect(g.sfx); }
          [1.25, 1.33, 1.41, 1.35, 1.47, 1.55, 1.57, 1.65].forEach((ti, i) => { const f = 1000 + rnd(0, 400); ring(t + ti, [f, f * 2.4], 0.011, 0.16); ring(t + ti + 0.42 + i * 0.03, [f * .95], 0.006, 0.1); });
          { const n = noiseSrc(c, t + 0.3, t + 2.3), x = lp(c, 600), e = gainEnv(c, t + 0.3, 0.5, 0.05, 0.5, 0.8); x.frequency.setValueAtTime(600, t + 0.3); x.frequency.exponentialRampToValueAtTime(150, t + 2.2); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
