# Drunk Kung Fu Master (02.12.): Tod b4drunk (Hicks, Kalebasse klopft hohl, Gluckern, Blasen, Plopp), Ruhe gulp (Schluck + Hicks). Dezent, Pegel wie a3nblade.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        b4drunk:() => { { const o = osc(c, 'triangle', 420, t + 0.05, t + 0.2), e = decayEnv(c, t + 0.05, 0.005, 0.03, 0.1); o.frequency.exponentialRampToValueAtTime(260, t + 0.18); o.connect(e); e.connect(g.sfx); }
          for(const [ti, f, a] of [[0.95, 230, 0.16], [1.1, 260, 0.08]]){ thud(t + ti, a); const o = osc(c, 'sine', f, t + ti, t + ti + 0.25), e = decayEnv(c, t + ti, 0.003, 0.03, 0.18); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 6; i++){ const tt = t + 1.25 + i * 0.11 + rnd(0, 0.03), o = osc(c, 'sine', 380 + rnd(0, 160), tt, tt + 0.08), e = decayEnv(c, tt, 0.004, 0.018 * (1 - i * 0.12), 0.06); o.frequency.exponentialRampToValueAtTime(700, tt + 0.06); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 10; i++){ const tt = t + 0.8 + i * 0.12 + rnd(0, 0.05), o = osc(c, 'sine', 900 + rnd(0, 500), tt, tt + 0.06), e = decayEnv(c, tt, 0.004, 0.008, 0.05); o.frequency.exponentialRampToValueAtTime(1500, tt + 0.05); o.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const tt = t + 3.1, o = osc(c, 'sine', 500, tt, tt + 0.1), e = decayEnv(c, tt, 0.003, 0.025, 0.06); o.frequency.exponentialRampToValueAtTime(900, tt + 0.05); o.connect(e); e.connect(g.sfx); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        chime:   () => {""", """        gulp:    () => { [0.62, 0.86].forEach(d => T(300, 180, 0.09, 0.02, 'sine', d, false)); T(420, 260, 0.12, 0.018, 'triangle', 2.05, false); },
        chime:   () => {""")
