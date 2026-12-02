# ENTWURF Acolyte-Tod (dezent, tief): nasses Zerfließen (gefiltertes Rauschen), tiefe Blubber, Stoff sackt weich zusammen, Amulett klickt leise auf, tiefes Nachgrollen
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4aco:() => { { const n = noiseSrc(c, t + 0.25, t + 1.25), x = lp(c, 700), e = gainEnv(c, t + 0.25, 0.15, 0.12, 0.35, 0.45); x.frequency.setValueAtTime(700, t + 0.25); x.frequency.exponentialRampToValueAtTime(180, t + 1.2); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          [0.35, 0.52, 0.66, 0.84, 1.0].forEach((b, i) => { const tt = t + b + rnd(0, 0.03), o = osc(c, 'sine', 120 + i * 12, tt, tt + 0.14), e = decayEnv(c, tt, 0.006, 0.07, 0.09); o.frequency.exponentialRampToValueAtTime(260 + i * 20, tt + 0.1); o.connect(e); e.connect(g.sfx); });
          thud(t + 0.85, 0.1);
          ring(t + 1.08, [760, 1140], 0.016, 0.18);
          { const o = osc(c, 'sine', 62, t + 1.1, t + 2.2), e = gainEnv(c, t + 1.1, 0.2, 0.05, 0.3, 0.6); o.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          [1.9, 2.5].forEach((b, i) => { const tt = t + b, o = osc(c, 'sine', 150 + i * 30, tt, tt + 0.1), e = decayEnv(c, tt, 0.004, 0.02, 0.07); o.frequency.exponentialRampToValueAtTime(330, tt + 0.08); o.connect(e); e.connect(g.sfx); }); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
