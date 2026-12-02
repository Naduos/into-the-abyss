# ENTWURF (nicht eingehängt) Dreamweaver-Tod 'a3dweave', dezent: Traumfaden reißt (weiches, gedämpftes Zupfen), Auflösen (luftiges Rauschen, sinkt, mit Hall),
# tiefer warmer Ton, Traumfänger setzt auf (zwei leise Holz-/Perlenklacks), Stirnreif landet (kurzes, tiefes Metall-Klingen, ohne grelle Höhen)
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a3dweave:() => { { const o = osc(c, 'triangle', 330, t + 0.1, t + 0.5), x = lp(c, 1400), e = decayEnv(c, t + 0.1, 0.003, 0.05, 0.28); o.frequency.exponentialRampToValueAtTime(250, t + 0.4); o.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.1, t + 0.2), x = bp(c, 1100, 2), e = decayEnv(c, t + 0.1, 0.002, 0.03, 0.06); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.3, t + 2.2), x = bp(c, 1600, 1.2), e = gainEnv(c, t + 0.3, 0.4, 0.045, 0.7, 0.6); x.frequency.setValueAtTime(1600, t + 0.3); x.frequency.exponentialRampToValueAtTime(500, t + 2.1); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const o = osc(c, 'sine', 196, t + 0.35, t + 2.4), o2 = osc(c, 'sine', 294, t + 0.35, t + 2.4), e = gainEnv(c, t + 0.35, 0.5, 0.02, 0.7, 0.8); o.frequency.exponentialRampToValueAtTime(147, t + 2.3); o2.frequency.exponentialRampToValueAtTime(220, t + 2.3); o.connect(e); o2.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          for(const ti of [1.04, 1.13]){ const n = noiseSrc(c, t + ti, t + ti + 0.06), x = bp(c, 900 + rnd(0, 200), 3), e = decayEnv(c, t + ti, 0.002, 0.03, 0.05); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 1.93, [520, 1150], 0.018, 0.5); thud(t + 1.93, 0.05); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
