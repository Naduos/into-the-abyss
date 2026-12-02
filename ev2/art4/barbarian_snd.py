# ENTWURF Barbarian-Tod „a4barb“ (dezent, nicht eingehängt): tiefes, gepresstes Ausatmen/Grollen beim Aufflammen,
# leises Glutknistern, weiches Zerbröseln zu Asche (Rauschen, das nach unten wandert), Axt-Dorn fährt dumpf in den Boden
# (tiefer Schlag + kurzer, tiefer Stahlton), kippt bei 3,0 s um (kleiner, dumpfer Aufprall mit leisem Stahlklang), danach vereinzelt verglimmendes Knistern. Keine hohen, grellen Töne; Pegel wie a3plague.
# Wird wie plaguedoc_snd.py mit R(alt, neu) in die hdeath-Tabelle eingesetzt.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4barb:() => { const nz = (tt, d, f, q, a, typ = 'bp') => { const n = noiseSrc(c, tt, tt + d + 0.05), x = typ === 'lp' ? lp(c, f) : bp(c, f, q), e = decayEnv(c, tt, 0.004, a, d); n.connect(x); x.connect(e); e.connect(g.sfx); };
          { const o = osc(c, 'triangle', 92, t + 0.02, t + 0.75), e = gainEnv(c, t + 0.02, 0.08, 0.03, 0.3, 0.3); o.frequency.exponentialRampToValueAtTime(58, t + 0.7); o.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.02, t + 0.8), x = lp(c, 420), e = gainEnv(c, t + 0.02, 0.1, 0.07, 0.3, 0.35); x.frequency.setValueAtTime(520, t + 0.02); x.frequency.exponentialRampToValueAtTime(200, t + 0.75); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 10; i++) nz(t + 0.15 + i * 0.085 + rnd(0, 0.04), 0.03, 1100 + rnd(0, 700), 3, 0.018);
          { const n = noiseSrc(c, t + 1.0, t + 2.2), x = lp(c, 900), e = gainEnv(c, t + 1.0, 0.25, 0.06, 0.5, 0.45); x.frequency.setValueAtTime(950, t + 1.0); x.frequency.exponentialRampToValueAtTime(260, t + 2.1); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 8; i++) nz(t + 1.05 + i * 0.13 + rnd(0, 0.05), 0.05, 500 + rnd(0, 300), 1.5, 0.022);
          thud(t + 1.68, 0.26); ring(t + 1.69, [196, 470], 0.03, 0.45); nz(t + 1.68, 0.18, 380, 0, 0.06, 'lp');
          thud(t + 3.0, 0.14); ring(t + 3.01, [262, 640], 0.022, 0.3); nz(t + 3.0, 0.12, 420, 0, 0.04, 'lp'); ring(t + 3.13, [262, 640], 0.009, 0.18);   // Axt kippt um, schlägt flach auf, kleiner Nachhüpfer
          for(let i = 0; i < 5; i++) nz(t + 2.3 + i * 0.28 + rnd(0, 0.1), 0.025, 1000 + rnd(0, 500), 3, 0.012 * (1 - i * 0.15)); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
