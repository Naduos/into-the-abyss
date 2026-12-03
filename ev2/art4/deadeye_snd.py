# ENTWURF Deadeye-Tod „a4leaf“ (dezent, noch nicht eingehängt): Laser erlischt (kurzes, tiefes Abfallen statt Piepen),
# Laub raschelt (weiche Rauschbündel), Monokel klickt auf (leises, tiefes Metall-Tock), Bogen fällt dumpf.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4leaf:() => { { const o = osc(c, 'sine', 520, t, t + 0.35), e = decayEnv(c, t, 0.005, 0.018, 0.28); o.frequency.exponentialRampToValueAtTime(140, t + 0.3); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 9; i++){ const tt = t + 0.65 + i * 0.13 + rnd(0, 0.06), n = noiseSrc(c, tt, tt + 0.16), x = bp(c, 1600 + rnd(0, 900), 1.6), y = lp(c, 2600), e = gainEnv(c, tt, 0.03, 0.016 * (1 - i * 0.07), 0.04, 0.08); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          for(const [ti, a] of [[0.98, 0.03], [1.12, 0.012]]){ ring(t + ti, [760, 1240], a, 0.08); }
          thud(t + 1.0, 0.16); ring(t + 1.005, [230, 470], 0.018, 0.2); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
