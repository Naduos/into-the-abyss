# ENTWURF (nicht eingehängt) – Elemental-Mage-Tod „a4elem“, dezent, Pegel wie a3plague:
# 0–0,5 s leises Knistern (Blitzseite entlädt sich, gedämpft, keine hohen Spitzen), 0,3 s Flammen-Fauchen fällt ab,
# 0,55 s Eis zerspringt (gefiltertes Klirren + leiser Glasklang), 1,35 s Krone schlägt auf (dumpfer Schlag + kleiner Goldklang).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4elem:() => {
          for(let i = 0; i < 8; i++){ const tt = t + 0.05 + i * 0.06 + rnd(0, 0.03), n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 1500 + rnd(0, 600), 2.5), e = decayEnv(c, tt, 0.002, 0.055 - i * 0.005, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.25, t + 0.95), x = lp(c, 1200), e = gainEnv(c, t + 0.25, 0.05, 0.16, 0.12, 0.45); x.frequency.setValueAtTime(1400, t + 0.25); x.frequency.exponentialRampToValueAtTime(220, t + 0.9); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          for(let i = 0; i < 6; i++){ const tt = t + 0.55 + i * 0.03 + rnd(0, 0.015), n = noiseSrc(c, tt, tt + 0.06), x = bp(c, 1200 + rnd(0, 600), 3), e = decayEnv(c, tt, 0.002, 0.065 - i * 0.008, 0.05); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 0.56, [880, 1320], 0.024, 0.3);
          thud(t + 1.35, 0.16); ring(t + 1.36, [660, 990], 0.022, 0.18); ring(t + 1.62, [700], 0.01, 0.12); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
