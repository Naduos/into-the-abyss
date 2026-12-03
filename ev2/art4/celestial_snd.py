# Celestial Mage (ENTWURF) – Klänge, passend zu art4/celestial.js. Dezent, gedämpft, keine hohen Töne.
# Tod 'a4celL' (Lichtform) / 'a4celW' (Wrathform), gemeinsamer Ablauf:
#   0–0,45 s Portal öffnet sich (tiefes, tiefpassgefiltertes Grollen, schwillt an), 0,35 s Hände greifen (dumpfer Griff),
#   0,5 s Ketten rasseln (gefiltert, ≤1,4 kHz), 1,2 s / 1,7 s Ruck nach unten (Schlag + fallender tiefer Ton), 2,4 s Portal schließt (Schlag + Rauschen fällt ab).
#   Licht: 0,58 / 0,8 s zwei weiche Lichtstöße (Akkord A3–E4–A4, leise), 1,1 s Schild zerbricht (kurzes, gefiltertes Klirren).
#   Wrath: 0,45–1,6 s Feuersäule (Rauschen bp 500 Hz) + tiefes Knurren (Sägezahn 70 Hz durch Tiefpass).
# Ruhe-Momente: 'celLight' (weicher Glockenakkord C5/E5/G5, sehr leise), 'celEmber' (Glutknistern tiefpassgefiltert + leises Fauchen),
# Formwechsel: 'celFall' (tiefer Abwärts-Wusch + Knurren), 'celRise' (aufsteigender weicher Akkord).
_cel_common = """
          { const n = noiseSrc(c, t, t + 2.6), x = lp(c, 260), e = gainEnv(c, t, 0.45, 0.11, 1.5, 0.6); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const o1 = osc(c, 'sine', 55, t, t + 2.7), e = gainEnv(c, t, 0.4, 0.05, 1.6, 0.6); o1.frequency.exponentialRampToValueAtTime(42, t + 2.5); o1.connect(e); e.connect(g.sfx); }
          thud(t + 0.38, 0.1);
          for(let i = 0; i < 8; i++){ const tt = t + 0.5 + i * 0.07 + rnd(0, 0.03), n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 700 + rnd(0, 500), 3), y = lp(c, 1400), e = decayEnv(c, tt, 0.002, 0.022, 0.04); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          [1.2, 1.7].forEach((d, i) => { thud(t + d, 0.14 + i * 0.04); const o1 = osc(c, 'triangle', 160, t + d, t + d + 0.5), e = decayEnv(c, t + d, 0.01, 0.03, 0.35); o1.frequency.exponentialRampToValueAtTime(60, t + d + 0.45); o1.connect(e); e.connect(g.sfx); });
          { const n = noiseSrc(c, t + 1.7, t + 2.3), x = lp(c, 600), e = gainEnv(c, t + 1.7, 0.1, 0.05, 0.2, 0.3); x.frequency.setValueAtTime(600, t + 1.7); x.frequency.exponentialRampToValueAtTime(150, t + 2.2); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 2.45, 0.2); { const n = noiseSrc(c, t + 2.45, t + 3.2), x = lp(c, 500), e = decayEnv(c, t + 2.45, 0.01, 0.06, 0.5); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }"""
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4celL:() => {""" + _cel_common + """
          [0.58, 0.8].forEach((d, k) => [57, 64, 69].forEach((m, i) => tone(t + d + i * 0.02, m, 0.5, 0.014 - k * 0.003, 'sine')));
          for(let i = 0; i < 6; i++){ const tt = t + 1.1 + i * 0.03 + rnd(0, 0.015), n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 1100 + rnd(0, 400), 3), y = lp(c, 1700), e = decayEnv(c, tt, 0.002, 0.03 - i * 0.004, 0.045); n.connect(x); x.connect(y); y.connect(e); e.connect(g.sfx); }
          ring(t + 1.11, [523, 784], 0.012, 0.3); },
        a4celW:() => {""" + _cel_common + """
          { const n = noiseSrc(c, t + 0.45, t + 1.8), x = bp(c, 500, 0.8), e = gainEnv(c, t + 0.45, 0.2, 0.06, 0.6, 0.5); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const o1 = osc(c, 'sawtooth', 70, t + 0.55, t + 1.6), x = lp(c, 320), e = gainEnv(c, t + 0.55, 0.15, 0.035, 0.5, 0.35); o1.frequency.exponentialRampToValueAtTime(52, t + 1.5); o1.connect(x); x.connect(e); e.connect(g.sfx); } },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        dream:   () =>""", """        celLight: () => { [523, 659, 784].forEach((f, i) => T(f, f, 0.9, 0.01, 'sine', 0.3 + i * 0.12)); T(262, 262, 1.2, 0.008, 'sine', 0.3); },
        celEmber: () => { for(let i = 0; i < 7; i++) N(700 + rnd(0, 500), 2.5, 0.04, 0.02, 0.1 + i * 0.09 + rnd(0, 0.04)); N(400, 0.7, 0.6, 0.02, 0.05); },
        celFall:  () => { N(500, 0.7, 0.5, 0.04); T(180, 70, 0.6, 0.02, 'sawtooth', 0.05, true); },
        celRise:  () => { [392, 523, 659].forEach((f, i) => T(f * 0.9, f, 0.7, 0.012, 'sine', i * 0.08)); N(1200, 0.8, 0.4, 0.015); },
        dream:   () =>""")
