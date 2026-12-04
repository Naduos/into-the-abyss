# Tidecaller-Tod 'a3flood' (aus art3/snd.py übernommen, 04.12.), passend zu art4/tidecaller.js:
# Flut rauscht hoch, Blasen gluckern, Strudel fließt ab, Krone klimpert aus – Klimpern tiefer und leiser als zuvor (keine grellen Höhen).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a3flood:() => { { const n = noiseSrc(c, t, t + 1.6), x = bp(c, 500, 0.8), e = gainEnv(c, t, 0.5, 0.08, 0.6, 0.4); x.frequency.setValueAtTime(300, t); x.frequency.exponentialRampToValueAtTime(1400, t + 1.3); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 7; i++){ const tt = t + 0.6 + i * 0.13 + rnd(0, 0.05), o = osc(c, 'sine', 500 + rnd(0, 400), tt, tt + 0.08), e = decayEnv(c, tt, 0.002, 0.02, 0.06); o.frequency.exponentialRampToValueAtTime(1200, tt + 0.06); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 9; i++){ const tt = t + 1.8 + i * 0.12, o = osc(c, 'sine', 420 - i * 25, tt, tt + 0.1), e = decayEnv(c, tt, 0.004, 0.03, 0.08); o.frequency.exponentialRampToValueAtTime(140, tt + 0.08); o.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 1.8, t + 2.9), x = lp(c, 500), e = gainEnv(c, t + 1.8, 0.2, 0.05, 0.5, 0.4); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 12; i++){ const tt = t + 2.9 + i * (0.11 - i * 0.006); ring(tt, [1300 + i * 30], 0.01, 0.05); } ring(t + 4.0, [950, 1550], 0.02, 0.4); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
