# ENTWURF Runebinder-Tod a4rune (dezent): Tattoos glimmen auf (weicher Ton), Glyphen strömen ins Buch (sanftes Rauschen + drei leise Töne),
# Brille klickt am Boden, Seite blättert, Buch klappt zu und fällt dumpf
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4rune:() => { tone(t + 0.1, 64, 0.6, 0.012, 'triangle');
          { const n = noiseSrc(c, t + 0.65, t + 2.2), x = bp(c, 700, 1.2), e = gainEnv(c, t + 0.65, 0.4, 0.03, 0.6, 0.5); x.frequency.setValueAtTime(600, t + 0.65); x.frequency.exponentialRampToValueAtTime(1100, t + 1.6); x.frequency.exponentialRampToValueAtTime(500, t + 2.1); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          [67, 70, 74].forEach((m, i) => tone(t + 1.4 + i * 0.4, m, 0.45, 0.011, 'triangle'));
          ring(t + 1.46, [900], 0.008, 0.12);
          { const n = noiseSrc(c, t + 1.95, t + 2.15), x = bp(c, 1800, 1.5), e = decayEnv(c, t + 1.95, 0.02, 0.018, 0.12); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 2.25, t + 2.35), x = lp(c, 1100), e = decayEnv(c, t + 2.25, 0.002, 0.06, 0.06); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 2.68, 0.18); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
