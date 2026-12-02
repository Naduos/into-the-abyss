# Plaguedoctor-Tod (dezent): Stoff-Puff, Rauch, Phiole zerspringt (gedämpftes Klirren), Maske schlägt auf, kleines Platschen, Blubbern
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a3plague:() => { { const n = noiseSrc(c, t + 0.3, t + 0.9), x = lp(c, 900), e = gainEnv(c, t + 0.3, 0.06, 0.14, 0.1, 0.4); x.frequency.setValueAtTime(1300, t + 0.3); x.frequency.exponentialRampToValueAtTime(260, t + 0.85); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          for(let i = 0; i < 5; i++){ const tt = t + 0.36 + i * 0.07 + rnd(0, 0.03), n = noiseSrc(c, tt, tt + 0.08), x = bp(c, 700 + rnd(0, 300), 1.5), e = decayEnv(c, tt, 0.004, 0.03, 0.06); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 4; i++){ const tt = t + 0.84 + i * 0.035 + rnd(0, 0.015), n = noiseSrc(c, tt, tt + 0.06), x = bp(c, 1300 + rnd(0, 500), 3), e = decayEnv(c, tt, 0.002, 0.03 - i * 0.005, 0.05); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 0.85, [930, 1470], 0.018, 0.22);
          thud(t + 0.98, 0.14); ring(t + 0.99, [520, 1240], 0.03, 0.12);
          { const n = noiseSrc(c, t + 1.0, t + 1.35), x = bp(c, 900, 1.2), e = decayEnv(c, t + 1.0, 0.006, 0.07, 0.22); x.frequency.setValueAtTime(1200, t + 1.0); x.frequency.exponentialRampToValueAtTime(400, t + 1.3); n.connect(x); x.connect(e); e.connect(g.sfx); }
          [1.5, 1.85, 2.3].forEach((b, i) => { const tt = t + b, o = osc(c, 'sine', 260 + i * 40, tt, tt + 0.09), e = decayEnv(c, tt, 0.003, 0.025, 0.07); o.frequency.exponentialRampToValueAtTime(620 + i * 60, tt + 0.07); o.connect(e); e.connect(g.sfx); }); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
