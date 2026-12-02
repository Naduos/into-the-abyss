# ENTWURF Soulforger-Tod a4forge (dezent, nur tiefe/mittlere Töne): Glut knistert, Seele weht in den Amboss (weiches Rauschen + tiefer Gleitton),
# Hammer schlägt dumpf auf, Amboss nimmt die Seele auf (leiser Zweiklang) und setzt auf
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4forge:() => { for(let i = 0; i < 6; i++){ const tt = t + 0.12 + i * 0.09 + rnd(0, 0.04), n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 800 + rnd(0, 400), 2), e = decayEnv(c, tt, 0.002, 0.018, 0.04); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.45, t + 1.7), x = lp(c, 400), e = gainEnv(c, t + 0.45, 0.35, 0.05, 0.4, 0.5); x.frequency.setValueAtTime(350, t + 0.45); x.frequency.exponentialRampToValueAtTime(1000, t + 1.0); x.frequency.exponentialRampToValueAtTime(300, t + 1.6); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const o1 = osc(c, 'sine', 330, t + 0.5, t + 1.7), e = gainEnv(c, t + 0.5, 0.3, 0.014, 0.4, 0.45); o1.frequency.exponentialRampToValueAtTime(196, t + 1.6); o1.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          thud(t + 1.1, 0.2); ring(t + 1.11, [360, 820], 0.03, 0.25);
          ring(t + 1.62, [220, 330], 0.016, 0.9);
          thud(t + 2.13, 0.22); ring(t + 2.14, [260, 610], 0.028, 0.5); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
