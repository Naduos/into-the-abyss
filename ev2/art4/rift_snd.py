# ENTWURF Rift-Architect-Tod „a4rift“ (dezent, noch nicht eingehängt): Sog (tiefer Dreieckston gleitet nach unten + rückwärts anschwellendes Rauschen),
# Kristalle zerspringen (wenige kurze, gedämpfte Glasklänge, nicht schrill), Portal implodiert (weicher tiefer Schlag), leiser Nachklang der Rune.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4rift:() => { { const o = osc(c, 'triangle', 280, t, t + 1.4), x = lp(c, 900), e = gainEnv(c, t, 0.3, 0.035, 0.6, 0.4); o.frequency.exponentialRampToValueAtTime(70, t + 1.3); o.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.1, t + 1.35), x = bp(c, 700, 1), e = gainEnv(c, t + 0.1, 1.05, 0.03, 0.05, 0.1); x.frequency.setValueAtTime(400, t + 0.1); x.frequency.exponentialRampToValueAtTime(1400, t + 1.25); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 6; i++){ const tt = t + 1.32 + i * 0.035 + rnd(0, 0.02); ring(tt, [1100 + rnd(0, 500), 1900 + rnd(0, 300)], 0.012, 0.16); }
          { const n = noiseSrc(c, t + 1.32, t + 1.6), x = hp(c, 1800), y = lp(c, 4000), e = decayEnv(c, t + 1.32, 0.002, 0.03, 0.18); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          thud(t + 1.95, 0.16); ring(t + 2.0, [392, 588], 0.012, 1.2); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
