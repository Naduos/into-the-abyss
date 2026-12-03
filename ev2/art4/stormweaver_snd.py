# ENTWURF Stormweaver-Tod „a4storm“ (dezent, noch nicht eingehängt): kurzes, gedämpftes Entladungsknistern, leises tiefes Grollen,
# Windstoß (Rauschen, sinkender Bandpass) beim Verwehen, Bogen fällt (dumpfer Holzschlag) und knistert zweimal leise nach.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4storm:() => { for(let i = 0; i < 7; i++){ const tt = t + 0.04 + i * 0.06 + rnd(0, 0.03), n = noiseSrc(c, tt, tt + 0.04), x = bp(c, 2400 + rnd(0, 600), 1.5), y = lp(c, 3200), e = decayEnv(c, tt, 0.001, 0.03, 0.035); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t, t + 1.4), x = lp(c, 160), e = gainEnv(c, t, 0.08, 0.09, 0.3, 0.9); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.45, t + 1.9), x = bp(c, 900, 0.8), y = lp(c, 1800), e = gainEnv(c, t + 0.45, 0.35, 0.03, 0.4, 0.7); x.frequency.setValueAtTime(1100, t + 0.45); x.frequency.exponentialRampToValueAtTime(380, t + 1.8); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          thud(t + 1.08, 0.14); ring(t + 1.085, [320, 610], 0.02, 0.18);
          for(const ti of [1.4, 1.9]){ const n = noiseSrc(c, t + ti, t + ti + 0.05), x = bp(c, 2200, 2), y = lp(c, 3000), e = decayEnv(c, t + ti, 0.001, 0.012, 0.04); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
