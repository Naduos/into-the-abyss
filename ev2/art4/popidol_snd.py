# Pop Idol (05.12., Modell M): Tod a4idolM (Schreck-Hauch, Kopfhörer klacken auf, weiche tiefpassgefilterte Rückkopplung, Mikro schlägt auf,
# Strahler geht mit tiefem Abwärts-Sweep aus, drei leise absteigende Töne), Ruhe pmnod (gedämpfter Beat aus den Kopfhörern).
# Pegel wie die übrigen Heldentode (thud ~0.1, Ringe/Töne ~0.01) bzw. Ruhe-Geräusche (~0.02), keine grellen Höhen.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4idolM:() => { { const n = noiseSrc(c, t + 0.02, t + 0.3), x = bp(c, 1100, 1.2), e = decayEnv(c, t + 0.02, 0.03, 0.03, 0.22); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(const [ti, a, f] of [[0.86, 0.035, 1600], [0.98, 0.022, 1300]]){ const n = noiseSrc(c, t + ti, t + ti + 0.05), x = bp(c, f, 2), e = decayEnv(c, t + ti, 0.001, a, 0.035); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const tt = t + 0.9, o = osc(c, 'sine', 1080, tt, tt + 0.75), lf = osc(c, 'sine', 7, tt, tt + 0.75), lg2 = c.createGain(), x = lp(c, 1500), e = gainEnv(c, tt, 0.18, 0.009, 0.27, 0.29);
            lg2.gain.value = 16; lf.connect(lg2); lg2.connect(o.frequency); o.frequency.setValueAtTime(1080, tt); o.frequency.linearRampToValueAtTime(1200, tt + 0.4); o.frequency.exponentialRampToValueAtTime(820, tt + 0.72); o.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 1.42, 0.11); thud(t + 1.56, 0.04);
          { const tt = t + 1.85, o = osc(c, 'sawtooth', 220, tt, tt + 0.5), x = lp(c, 600), e = decayEnv(c, tt, 0.01, 0.025, 0.42); o.frequency.exponentialRampToValueAtTime(48, tt + 0.45); o.connect(x); x.connect(e); e.connect(g.sfx); }
          [64, 60, 57].forEach((m, i) => tone(t + 2.05 + i * 0.2, m, 0.6, 0.01)); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        dream:   () =>""", """        pmnod:   () => { const L = lp(c, 900); L.connect(g.sfx);
          for(let i = 0; i < 6; i++){ const tt = t + 0.7 + i * 0.38, b = osc(c, 'sine', 120, tt, tt + 0.35), e = decayEnv(c, tt, 0.004, i % 2 ? 0.016 : 0.024, 0.22); b.frequency.exponentialRampToValueAtTime(45, tt + 0.2); b.connect(e); e.connect(L);
            if(i % 2) T(2400, 2400, 0.04, 0.003, 'triangle', tt - t + 0.19, false); } },
        dream:   () =>""")
