# ENTWURF Gladiator-Tod (dezent, nicht eingehängt): kurzes Rüstungsklirren, Sand rieselt (weiches, gedämpftes Rauschen),
# Helm schlägt dumpf auf und rollt aus (kleine Bronze-Tocks), Schild fällt flach auf (dumpfer Schlag, tiefer Bronzeklang) und tanzt aus.
# Wird wie nightblade_snd.py mit R(alt, neu) in die hdeath-Tabelle eingesetzt.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a3glad:() => { { const n = noiseSrc(c, t + 0.02, t + 0.3), x = bp(c, 1700, 2.5), e = decayEnv(c, t + 0.02, 0.01, 0.035, 0.18); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.3, t + 2.3), x = bp(c, 2000, 0.9), y = lp(c, 2600), e = gainEnv(c, t + 0.3, 0.4, 0.028, 0.6, 0.9); x.frequency.setValueAtTime(2200, t + 0.3); x.frequency.exponentialRampToValueAtTime(1100, t + 2.2); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          for(const [ti, a] of [[0.85, 0.11], [1.19, 0.05]]){ thud(t + ti, a); ring(t + ti + 0.004, [430, 1020], a * 0.22, 0.22); }
          for(let i = 0; i < 4; i++){ const tt = t + 1.26 + i * 0.075, n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 700 + rnd(0, 200), 2), e = decayEnv(c, tt, 0.004, 0.012 * (1 - i * 0.18), 0.04); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 1.41, 0.2); ring(t + 1.415, [180, 410, 690], 0.035, 0.55);
          for(const [ti, a] of [[1.56, 0.016], [1.75, 0.011], [1.94, 0.007], [2.1, 0.004]]) ring(t + ti, [300, 720], a, 0.12); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
