# ENTWURF (nicht eingehängt) – Klänge zur Brawler-Neufassung, dezent, Pegel wie a3nblade/kodaze.
# Tod Drunk Master (b4drunk): Schluckauf-Hicks, Kalebasse klopft hohl auf (2x), gluckerndes Auslaufen, weiches Blasen-Perlen, zuletzt ein leises „Plopp“.
# Tod Street Fighter (b4night): Neonröhren-Brummen mit Aussetzern (tief, 100 Hz), Koffer-Aufprall + Schnapp-Klick, Schlagring klirrt (zwei kurze, gedämpfte Metallticks).
# Tod KO-Variante: Klang bleibt kodaze (abgesegnet); Goldstaub nur optisch.
# Ruhe: gloves (zwei dumpfe Leder-Klatscher), gulp (Schluck + Hicks), crack (vorhanden).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        b4drunk:() => { { const o = osc(c, 'triangle', 420, t + 0.05, t + 0.2), e = decayEnv(c, t + 0.05, 0.005, 0.03, 0.1); o.frequency.exponentialRampToValueAtTime(260, t + 0.18); o.connect(e); e.connect(g.sfx); }
          for(const [ti, f, a] of [[0.95, 230, 0.16], [1.1, 260, 0.08]]){ thud(t + ti, a); const o = osc(c, 'sine', f, t + ti, t + ti + 0.25), e = decayEnv(c, t + ti, 0.003, 0.03, 0.18); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 6; i++){ const tt = t + 1.25 + i * 0.11 + rnd(0, 0.03), o = osc(c, 'sine', 380 + rnd(0, 160), tt, tt + 0.08), e = decayEnv(c, tt, 0.004, 0.018 * (1 - i * 0.12), 0.06); o.frequency.exponentialRampToValueAtTime(700, tt + 0.06); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 10; i++){ const tt = t + 0.8 + i * 0.12 + rnd(0, 0.05), o = osc(c, 'sine', 900 + rnd(0, 500), tt, tt + 0.06), e = decayEnv(c, tt, 0.004, 0.008, 0.05); o.frequency.exponentialRampToValueAtTime(1500, tt + 0.05); o.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const tt = t + 3.1, o = osc(c, 'sine', 500, tt, tt + 0.1), e = decayEnv(c, tt, 0.003, 0.025, 0.06); o.frequency.exponentialRampToValueAtTime(900, tt + 0.05); o.connect(e); e.connect(g.sfx); } },
        b4night:() => { { const o = osc(c, 'sawtooth', 100, t, t + 1.4), x = lp(c, 500), e = gainEnv(c, t, 0.05, 0.022, 0.9, 0.3), am = c.createGain(); am.gain.value = 1;
            [[0.18, 0.2], [0.36, 0.08], [0.52, 0.16], [0.66, 0], [0.72, 0.1], [0.9, 0]].forEach(([d, v]) => am.gain.setValueAtTime(v * 5, t + d)); o.connect(x); x.connect(am); am.connect(e); e.connect(g.sfx); }
          for(const d of [0.16, 0.36, 0.66]){ const n = noiseSrc(c, t + d, t + d + 0.04), x = bp(c, 2400, 2), e = decayEnv(c, t + d, 0.002, 0.02, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 0.68, 0.2); ring(t + 0.7, [190, 420], 0.03, 0.15); thud(t + 1.1, 0.14);
          { const n = noiseSrc(c, t + 1.14, t + 1.18), x = bp(c, 2000, 4), e = decayEnv(c, t + 1.14, 0.002, 0.04, 0.03); n.connect(x); x.connect(e); e.connect(g.sfx); }
          ring(t + 0.95, [1250, 2900], 0.03, 0.12); ring(t + 1.12, [1350, 3100], 0.018, 0.1); ring(t + 1.22, [1300], 0.01, 0.08); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        chime:   () => {""", """        gloves:  () => { [0.45, 0.75].forEach(d => { N(380, 1.2, 0.07, 0.05, d); T(140, 90, 0.08, 0.02, 'sine', d, false); }); },
        gulp:    () => { [0.62, 0.86].forEach(d => T(300, 180, 0.09, 0.02, 'sine', d, false)); T(420, 260, 0.12, 0.018, 'triangle', 2.05, false); },
        chime:   () => {""")
