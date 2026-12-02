# ENTWURF Chainweaver-Tod a4chain (dezent): Ketten spannen sich (kurzes Rasseln), Nebel weht, Ketten fallen klirrend auf einen Haufen, zwei Kugeln plumpsen und rollen
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4chain:() => { const nz = (tt, f, q, d, a) => { const n = noiseSrc(c, tt, tt + d + 0.05), x = bp(c, f, q), e = decayEnv(c, tt, 0.003, a, d); n.connect(x); x.connect(e); e.connect(g.sfx); };
          for(let i = 0; i < 5; i++) nz(t + 0.05 + i * 0.05, 1300 + rnd(0, 300), 3, 0.04, 0.022);
          { const n = noiseSrc(c, t + 0.55, t + 1.6), x = lp(c, 500), e = gainEnv(c, t + 0.55, 0.3, 0.04, 0.3, 0.45); x.frequency.setValueAtTime(400, t + 0.55); x.frequency.exponentialRampToValueAtTime(1100, t + 1.1); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          for(let i = 0; i < 9; i++) nz(t + 1.05 + i * 0.045 + rnd(0, 0.03), 1000 + rnd(0, 600), 2.5, 0.05, 0.02 - i * 0.0012);
          thud(t + 1.1, 0.1);
          [1.49, 1.6].forEach((b, i) => { thud(t + b, 0.12); ring(t + b + 0.01, [480 + i * 90], 0.014, 0.18); });
          { const n = noiseSrc(c, t + 1.7, t + 2.4), x = bp(c, 500, 1.5), e = gainEnv(c, t + 1.7, 0.05, 0.012, 0.3, 0.3); n.connect(x); x.connect(e); e.connect(g.sfx); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
