# Melody (16.12., Blütenfee): Tod a4melody (letzter gesungener Ton mit Vibrato verstimmt sich und verklingt, Laubrauschen beim Herabsegeln,
# absteigende Glöckchen beim Auflösen, weicher Aufschlag der Glockenblume, leiser gehaltener Dur-Klang = Fermate), Ruhe mltrill (Triller) / mltwirl (Pirouette).
# Pegel wie a4rune/a4idolM: Töne ~0.01, Rauschen ~0.02-0.03, keine grellen Höhen (max. ~1.3 kHz Glöckchen). Ersetzt den alten Tod sgfairy (singer.py).
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        a4melody:() => {
    { const tt = t + 0.05, o = osc(c, 'triangle', hz(76), tt, tt + 1.25), lf = osc(c, 'sine', 5.5, tt, tt + 1.25), lg2 = c.createGain(), x = lp(c, 1800), e = gainEnv(c, tt, 0.12, 0.016, 0.6, 0.5);
    lg2.gain.value = 0; lg2.gain.linearRampToValueAtTime(9, tt + 0.5); lf.connect(lg2); lg2.connect(o.frequency);
    o.frequency.setValueAtTime(hz(76), tt + 0.55); o.frequency.exponentialRampToValueAtTime(hz(73.5), tt + 1.15); x.frequency.setValueAtTime(1800, tt + 0.6); x.frequency.exponentialRampToValueAtTime(500, tt + 1.2);
    o.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
  { const tt = t + 0.05, o = osc(c, 'sine', hz(64), tt, tt + 1.2), e = gainEnv(c, tt, 0.2, 0.006, 0.5, 0.5); o.frequency.setValueAtTime(hz(64), tt + 0.6); o.frequency.exponentialRampToValueAtTime(hz(62), tt + 1.15); o.connect(e); e.connect(g.sfx); }
  { const n = noiseSrc(c, t + 1.0, t + 2.2), x = bp(c, 900, 1.4), e = gainEnv(c, t + 1.0, 0.35, 0.022, 0.3, 0.5); x.frequency.setValueAtTime(1100, t + 1.0); x.frequency.exponentialRampToValueAtTime(600, t + 2.1); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
  [79, 76, 72, 67].forEach((m, i) => tone(t + 1.8 + i * 0.16, m, 0.55, 0.009, 'triangle'));
  { const tt = t + 2.3, n = noiseSrc(c, tt, tt + 0.08), x = lp(c, 1200), e = decayEnv(c, tt, 0.003, 0.03, 0.07); n.connect(x); x.connect(e); e.connect(g.sfx);
    const og = decayEnv(c, tt + 0.01, 0.002, 0.007, 0.5); osc(c, 'sine', 1175, tt, tt + 0.9).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); }
  [60, 64, 67, 72].forEach((m, i) => { const tt = t + 2.6 + i * 0.04, og = gainEnv(c, tt, 0.4, 0.0065 - i * 0.0008, 0.6, 1.2); osc(c, 'sine', hz(m), tt, tt + 2.4).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); }); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        dream:   () =>""", """        mltrill: () => { [72, 76, 79, 76].forEach((m, i) => { const tt = t + 0.6 + i * 0.32, o = osc(c, 'triangle', hz(m), tt, tt + 0.5), lf = osc(c, 'sine', 6, tt, tt + 0.5), lg2 = c.createGain(), x = lp(c, 1600), e = gainEnv(c, tt, 0.05, 0.007, 0.2, 0.22);
    lg2.gain.value = 6; lf.connect(lg2); lg2.connect(o.frequency); o.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }); },
        mltwirl: () => { { const n = noiseSrc(c, t + 0.4, t + 1.6), x = bp(c, 1000, 1.2), e = gainEnv(c, t + 0.4, 0.4, 0.014, 0.2, 0.5); x.frequency.setValueAtTime(700, t + 0.4); x.frequency.exponentialRampToValueAtTime(1400, t + 1.0); x.frequency.exponentialRampToValueAtTime(800, t + 1.5); n.connect(x); x.connect(e); e.connect(g.sfx);
    [[1.25, 1047], [1.45, 1319]].forEach(([b, f]) => { const og = decayEnv(c, t + b, 0.002, 0.006, 0.4); osc(c, 'sine', f, t + b, t + b + 1).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); }); } },
        dream:   () =>""")
