# ENTWURF 02.12. (nicht eingehängt): Todes-Klänge der Archer-Subklassen, dezent, Pegel wie a3nblade. Einhängen analog ev2/art3/nightblade_snd.py (R-Patch im hdeath-Block).
# a4de  Deadeye: Stoffrascheln, Bogen + Pfeil klappern auf den Boden (zwei Holz-Tocks), weiches Federflattern, leises Glas-Tick des Monokels (kein hoher Ton)
# a4sw  Stormweaver: zwei kurze gedämpfte Knister-Zucker, Windstoß (Rauschen, Tiefpass fällt), Bogen-Tock, kleines Nachknistern
# a4rf  Rift Architect: tiefes Portal-Summen fällt ab, Sog-Rauschen, Bogen-Tock, weiches Zuschnappen des Portals
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4de:() => { { const n = noiseSrc(c, t, t + 0.4), x = lp(c, 900), e = gainEnv(c, t, 0.05, 0.035, 0.1, 0.25); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(const [ti, f] of [[0.95, 420], [1.05, 360]]){ thud(t + ti, 0.1); ring(t + ti + 0.004, [f, f * 2.1], 0.014, 0.12); }
          for(let i = 0; i < 9; i++){ const tt = t + 0.4 + i * 0.11 + rnd(0, 0.05), n = noiseSrc(c, tt, tt + 0.09), x = bp(c, 900 + rnd(0, 500), 1.2), e = decayEnv(c, tt, 0.01, 0.012, 0.07); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 2.0, [1150, 1720], 0.01, 0.18); },
        a4sw:() => { for(const ti of [0.02, 0.14]){ const n = noiseSrc(c, t + ti, t + ti + 0.08), x = bp(c, 1400, 1.4), e = decayEnv(c, t + ti, 0.002, 0.05, 0.06); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.45, t + 1.8), x = lp(c, 1400), e = gainEnv(c, t + 0.45, 0.25, 0.05, 0.4, 0.6); x.frequency.setValueAtTime(1400, t + 0.45); x.frequency.exponentialRampToValueAtTime(260, t + 1.7); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          thud(t + 1.05, 0.12); ring(t + 1.06, [380, 820], 0.012, 0.12);
          for(let i = 0; i < 4; i++){ const tt = t + 1.75 + i * 0.05, n = noiseSrc(c, tt, tt + 0.04), x = bp(c, 1600, 2), e = decayEnv(c, tt, 0.002, 0.012, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); } },
        a4rf:() => { { const o = osc(c, 'triangle', 150, t, t + 1.9), e = gainEnv(c, t, 0.1, 0.03, 1.1, 0.6), lf = osc(c, 'sine', 7, t, t + 1.9), lg = c.createGain(); lg.gain.value = 10; lf.connect(lg); lg.connect(o.frequency); o.frequency.exponentialRampToValueAtTime(55, t + 1.8); o.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const n = noiseSrc(c, t + 0.3, t + 1.8), x = lp(c, 1200), e = gainEnv(c, t + 0.3, 0.3, 0.04, 0.6, 0.5); x.frequency.setValueAtTime(1200, t + 0.3); x.frequency.exponentialRampToValueAtTime(160, t + 1.7); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 1.15, 0.11); ring(t + 1.16, [400, 860], 0.012, 0.12);
          { const o = osc(c, 'sine', 220, t + 2.05, t + 2.4), e = decayEnv(c, t + 2.05, 0.005, 0.035, 0.22); o.frequency.exponentialRampToValueAtTime(70, t + 2.3); o.connect(e); e.connect(g.sfx); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
