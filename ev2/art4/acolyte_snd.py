# ENTWURF Acolyte-Tod je Stufe (a4aco1..4), dezent und tief: nasses Zerfließen, Blubbern, Stoff sackt weich, Amulett klickt leise, Nachklang je Stufe
# 1 menschlich: leiser Seufzer (gefiltertes Rauschen), kein Grollen, Blasen
# 2 dazu zwei kleine nasse Schnalzer (Fingertentakel)
# 3 tieferes Blubbern, zwei schleimige Wischer (Tentakel tauchen auf/ab)
# 4 wie erster Entwurf: tiefes Nachgrollen
def _aco(T):
    v = 0.09 + 0.01 * T
    body = f"""{{ const n = noiseSrc(c, t + 0.25, t + 1.25), x = lp(c, 700), e = gainEnv(c, t + 0.25, 0.15, {v:.2f}, 0.35, 0.45); x.frequency.setValueAtTime(700, t + 0.25); x.frequency.exponentialRampToValueAtTime(180, t + 1.2); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }}
          [0.35, 0.52, 0.66, 0.84, 1.0].slice(0, {T + 1}).forEach((b, i) => {{ const tt = t + b + rnd(0, 0.03), o = osc(c, 'sine', {150 - T * 10} + i * 12, tt, tt + 0.14), e = decayEnv(c, tt, 0.006, 0.07, 0.09); o.frequency.exponentialRampToValueAtTime({300 - T * 15} + i * 20, tt + 0.1); o.connect(e); e.connect(g.sfx); }});
          thud(t + 0.85, 0.1); ring(t + 1.08, [760, 1140], 0.016, 0.18);"""
    if T == 1: body += """
          { const n = noiseSrc(c, t + 0.05, t + 0.6), x = bp(c, 500, 0.8), e = gainEnv(c, t + 0.05, 0.12, 0.05, 0.1, 0.3); n.connect(x); x.connect(e); e.connect(g.sfx); }
          [1.6, 2.3, 3.1].forEach(b => { const tt = t + b, o = osc(c, 'sine', 180, tt, tt + 0.1), e = decayEnv(c, tt, 0.004, 0.018, 0.07); o.frequency.exponentialRampToValueAtTime(360, tt + 0.08); o.connect(e); e.connect(g.sfx); });"""
    if T == 2: body += """
          [1.45, 1.75].forEach(b => { const tt = t + b, n = noiseSrc(c, tt, tt + 0.08), x = bp(c, 650, 2), e = decayEnv(c, tt, 0.003, 0.035, 0.05); n.connect(x); x.connect(e); e.connect(g.sfx); });"""
    if T == 3: body += """
          [1.35, 1.6].forEach(b => { const tt = t + b, n = noiseSrc(c, tt, tt + 0.5), x = bp(c, 420, 1.2), e = gainEnv(c, tt, 0.12, 0.05, 0.1, 0.25); x.frequency.setValueAtTime(300, tt); x.frequency.exponentialRampToValueAtTime(600, tt + 0.4); n.connect(x); x.connect(e); e.connect(g.sfx); });
          { const o = osc(c, 'sine', 70, t + 1.1, t + 2.0), e = gainEnv(c, t + 1.1, 0.2, 0.035, 0.2, 0.5); o.connect(e); e.connect(g.sfx); }"""
    if T == 4: body += """
          { const o = osc(c, 'sine', 62, t + 1.1, t + 2.2), e = gainEnv(c, t + 1.1, 0.2, 0.05, 0.3, 0.6); o.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
          [1.9, 2.5].forEach((b, i) => { const tt = t + b, o = osc(c, 'sine', 150 + i * 30, tt, tt + 0.1), e = decayEnv(c, tt, 0.004, 0.02, 0.07); o.frequency.exponentialRampToValueAtTime(330, tt + 0.08); o.connect(e); e.connect(g.sfx); });"""
    return f"        a4aco{T}:() => {{ {body} }},\n"
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", ''.join(_aco(T) for T in (1, 2, 3, 4)) + """        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
