# Todes-Klänge der neuen Tode (dezent)
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a3chains:() => { const nz = (tt, f, q, d, a) => { const n = noiseSrc(c, tt, tt + d + 0.05), x = bp(c, f, q), e = decayEnv(c, tt, 0.004, a, d); n.connect(x); x.connect(e); e.connect(g.sfx); };
          for(let i = 0; i < 7; i++) ring(t + 0.03 + i * 0.04, [1800 + rnd(0, 900)], 0.025, 0.08);
          ring(t + 0.32, [700, 1650], 0.05, 0.25); thud(t + 0.55, 0.22);
          { const n = noiseSrc(c, t + 0.55, t + 1.45), x = lp(c, 300), e = gainEnv(c, t + 0.55, 0.2, 0.12, 0.4, 0.3); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 9; i++) ring(t + 1.15 + i * 0.035, [1300 + rnd(0, 1200)], 0.02, 0.1);
          [1.45, 1.6].forEach((b, k) => { for(let i = 0; i < 6; i++) nz(t + b + i * 0.13, 700 + k * 200, 3, 0.08, 0.025 * (1 - i * 0.12)); ring(t + b + 0.85, [2400 + k * 300], 0.015, 0.15); }); },
        a3pages:() => { [0.8, 1.25, 1.7, 1.95].forEach((b, i) => { tone(t + b, [79, 83, 86, 88][i], 0.5, 0.018, 'sine'); });
          for(let i = 0; i < 14; i++){ const tt = t + 2.45 + i * 0.05 + rnd(0, 0.03), n = noiseSrc(c, tt, tt + 0.1), x = hp(c, 2200), e = decayEnv(c, tt, 0.005, 0.03, 0.07); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 3.65, 0.12); ring(t + 3.66, [320], 0.02, 0.15); thud(t + 4.5, 0.18); },
        a3iron:() => { thud(t + 0.35, 0.2); ring(t + 0.75, [520, 1180, 2300], 0.05, 0.6);
          { const n = noiseSrc(c, t + 1.1, t + 2.8), x = bp(c, 4200, 1.2), e = gainEnv(c, t + 1.1, 0.15, 0.03, 0.9, 0.6); n.connect(x); x.connect(e); e.connect(g.sfx); }
          tone(t + 1.3, 40, 1.3, 0.025, 'triangle'); thud(t + 3.5, 0.32); ring(t + 3.52, [180, 410, 960], 0.05, 1.2); },
        a3arrow:() => { { const o = osc(c, 'triangle', 220, t + 0.32, t + 0.6), e = decayEnv(c, t + 0.32, 0.002, 0.07, 0.25); o.frequency.exponentialRampToValueAtTime(120, t + 0.55); o.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 0.34, t + 0.8), x = bp(c, 1800, 2), e = gainEnv(c, t + 0.34, 0.05, 0.03, 0.1, 0.25); x.frequency.setValueAtTime(1600, t + 0.34); x.frequency.exponentialRampToValueAtTime(4200, t + 0.75); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 0.95, 0.28);
          { const n = noiseSrc(c, t + 2.45, t + 3.1), x = bp(c, 3800, 2), e = gainEnv(c, t + 2.45, 0.25, 0.025, 0.05, 0.1); x.frequency.setValueAtTime(4200, t + 2.45); x.frequency.exponentialRampToValueAtTime(1400, t + 3.05); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 3.05, 0.2); { const o = osc(c, 'triangle', 150, t + 3.06, t + 3.9), e = decayEnv(c, t + 3.06, 0.004, 0.05, 0.7), lf = osc(c, 'sine', 18, t + 3.06, t + 3.9), lg = c.createGain(); lg.gain.value = 25; lf.connect(lg); lg.connect(o.frequency); o.connect(e); e.connect(g.sfx); } },
        a3cloak:() => { { const n = noiseSrc(c, t, t + 0.4), x = hp(c, 1500), e = decayEnv(c, t, 0.002, 0.22, 0.25); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          { const n = noiseSrc(c, t + 0.05, t + 1.6), x = lp(c, 200), e = gainEnv(c, t + 0.05, 0.1, 0.12, 0.3, 1); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 9; i++){ const tt = t + 0.7 + i * 0.32 + rnd(0, 0.1), n = noiseSrc(c, tt, tt + 0.03), x = hp(c, 3000), e = decayEnv(c, tt, 0.001, 0.03, 0.02); n.connect(x); x.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 1.75, t + 2.2), x = lp(c, 700), e = gainEnv(c, t + 1.75, 0.08, 0.05, 0.05, 0.25); n.connect(x); x.connect(e); e.connect(g.sfx); } },
        a3split:() => { { const o = osc(c, 'triangle', 300, t, t + 0.75), e = gainEnv(c, t, 0.05, 0.03, 0.5, 0.2), lf = osc(c, 'sine', 11, t, t + 0.75), lg = c.createGain(); lg.gain.value = 80; lf.connect(lg); lg.connect(o.frequency); o.connect(e); e.connect(g.sfx); }
          { const o = osc(c, 'sine', 900, t + 0.7, t + 1.0), e = decayEnv(c, t + 0.7, 0.01, 0.05, 0.25); o.frequency.exponentialRampToValueAtTime(160, t + 0.95); o.connect(e); e.connect(g.sfx); }
          { const o = osc(c, 'sine', 200, t + 0.9, t + 1.15), e = decayEnv(c, t + 0.9, 0.01, 0.04, 0.2); o.frequency.exponentialRampToValueAtTime(700, t + 1.1); o.connect(e); e.connect(g.sfx); }
          thud(t + 1.45, 0.22); thud(t + 2.0, 0.18);
          [1.95, 2.85].forEach(b => { const o = osc(c, 'sine', 1200, t + b, t + b + 0.25), e = decayEnv(c, t + b, 0.005, 0.03, 0.2); o.frequency.exponentialRampToValueAtTime(2600, t + b + 0.2); o.connect(e); e.connect(g.sfx); }); },
        a3flood:() => { { const n = noiseSrc(c, t, t + 1.6), x = bp(c, 500, 0.8), e = gainEnv(c, t, 0.5, 0.08, 0.6, 0.4); x.frequency.setValueAtTime(300, t); x.frequency.exponentialRampToValueAtTime(1400, t + 1.3); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 7; i++){ const tt = t + 0.6 + i * 0.13 + rnd(0, 0.05), o = osc(c, 'sine', 500 + rnd(0, 400), tt, tt + 0.08), e = decayEnv(c, tt, 0.002, 0.02, 0.06); o.frequency.exponentialRampToValueAtTime(1200, tt + 0.06); o.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 9; i++){ const tt = t + 1.8 + i * 0.12, o = osc(c, 'sine', 420 - i * 25, tt, tt + 0.1), e = decayEnv(c, tt, 0.004, 0.03, 0.08); o.frequency.exponentialRampToValueAtTime(140, tt + 0.08); o.connect(e); e.connect(g.sfx); }
          { const n = noiseSrc(c, t + 1.8, t + 2.9), x = lp(c, 500), e = gainEnv(c, t + 1.8, 0.2, 0.05, 0.5, 0.4); n.connect(x); x.connect(e); e.connect(g.sfx); }
          for(let i = 0; i < 12; i++){ const tt = t + 2.9 + i * (0.11 - i * 0.006); ring(tt, [2600 + i * 60], 0.012, 0.05); } ring(t + 4.0, [1900, 3100], 0.025, 0.4); },
        a3idol:() => { { const n = noiseSrc(c, t + 0.15, t + 0.9), x = bp(c, 900, 1), e = gainEnv(c, t + 0.15, 0.4, 0.02, 0.05, 0.1); x.frequency.setValueAtTime(700, t + 0.15); x.frequency.exponentialRampToValueAtTime(2400, t + 0.85); n.connect(x); x.connect(e); e.connect(g.sfx); }
          thud(t + 0.97, 0.16); ring(t + 0.98, [2093], 0.012, 0.9); thud(t + 1.6, 0.24); [76, 72, 67].forEach((m, i) => tone(t + 1.9 + i * 0.18, m, 0.5, 0.018, 'sine')); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
