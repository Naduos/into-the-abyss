# Elemental-Mage-Tod 'a5elemB' (dezent, gedämpft, keine hohen Töne), passend zu art4/elemental.js:
# 0,12 s Blitz schlägt in den Boden (dumpfer Schlag + leises, tiefpassgefiltertes Knistern bis 0,5 s), 0,55 s Eisseite und Eisstab zerspringen
# (gefiltertes Klirren, tiefer Glasklang), 0,55–1,1 s Mantel sinkt zusammen (weiches Stoffrauschen, fällt ab), 1,35 s Krone schlägt auf (Schlag + kleiner tiefer Goldklang).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a5elemB:() => {
          thud(t + 0.12, 0.16); { const n = noiseSrc(c, t + 0.12, t + 0.3), x = lp(c, 700), e = decayEnv(c, t + 0.12, 0.004, 0.05, 0.14); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 7; i++){ const tt = t + 0.16 + i * 0.05 + rnd(0, 0.025), n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 900 + rnd(0, 400), 2.2), y = lp(c, 1500), e = decayEnv(c, tt, 0.002, 0.03 - i * 0.003, 0.035); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 6; i++){ const tt = t + 0.55 + i * 0.035 + rnd(0, 0.015), n = noiseSrc(c, tt, tt + 0.06), x = bp(c, 950 + rnd(0, 450), 2.6), y = lp(c, 1600), e = decayEnv(c, tt, 0.002, 0.045 - i * 0.006, 0.05); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          ring(t + 0.56, [520, 780], 0.018, 0.35);
          { const n = noiseSrc(c, t + 0.58, t + 1.15), x = lp(c, 900), e = gainEnv(c, t + 0.58, 0.12, 0.05, 0.15, 0.3); x.frequency.setValueAtTime(900, t + 0.58); x.frequency.exponentialRampToValueAtTime(260, t + 1.1); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          thud(t + 1.35, 0.15); ring(t + 1.36, [420, 630], 0.02, 0.22); ring(t + 1.6, [460], 0.008, 0.14); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
