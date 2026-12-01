# 29.11.: Sound-Mischung
# - jede Auslösung leicht anders: zufällige Tonhöhe ±5 % (±85 Cent) und Lautstärke ±10 % → wirkt wie mehrere Varianten
# - Obergrenze gleichzeitiger Sounds mit Vorrang (Treffer > Heilen/Block/Karten > Status/Kleinkram)
# - Musik wird bei großen Treffern, Krits und Boss-Momenten kurz leiser (Ducking)
# - Karten-Sound leiser, wenn direkt ein Angriff folgt
# - weniger „piepsig“: jede Auslösung läuft über Tiefpass 4,2 kHz + Absenkung bei 3 kHz (Glocken/Zischen)

rep("""  function sfx(kind, opt){
    if(FASTFWD || !A.ctx || !SFX[kind]) return;
    const t = A.ctx.currentTime;""", """  const SFX_PRIO = {atk:3, hit:3, critfx:3, firepunch:3, nfpunch:3, nfsweep:3, rock:3, hdeath:3, death:3, roar:3, ehit:3, boss:3,
                    heal:2, block:2, card:2, dbf:2, dottick:2, coin:2, orb:1, amb:1, click:1, bump:1, shine:1, swirl:1, socket:2, reveal:2};
  const SFX_LEN = {amb:2.5, roar:2.2, boss:2.5, rock:1, hdeath:1.4, win:3, defeat:3};
  let sfxVoices = [];
  function duckMusic(t, depth = .5, hold = .3){ const d = A.g && A.g.duck; if(!d) return; d.gain.cancelScheduledValues(t); d.gain.setTargetAtTime(depth, t, .03); d.gain.setTargetAtTime(1, t + hold, .28); }
  function sfx(kind, opt){
    if(FASTFWD || !A.ctx || !SFX[kind]) return;
    const t = A.ctx.currentTime;
    { const pr = SFX_PRIO[kind] || 2; sfxVoices = sfxVoices.filter(v => v.end > t);           // Obergrenze: höchstens 8 gleichzeitig, Kleinkram zuerst weglassen
      if(sfxVoices.length >= (pr >= 3 ? 10 : pr === 2 ? 8 : 5)) return;
      sfxVoices.push({end:t + (SFX_LEN[kind] || .5), pr}); }
    if(kind === 'critfx' || kind === 'firepunch' || kind === 'roar' || kind === 'boss' || (kind === 'rock' && opt && opt.big) || (kind === 'atk' && opt && opt.last) || (kind === 'nfpunch' && opt && opt.big) || kind === 'hdeath' || (kind === 'ehit' && opt && opt.boss)) duckMusic(t, kind === 'roar' || kind === 'boss' ? .35 : .55, kind === 'roar' || kind === 'boss' ? 1.6 : .3);""")
rep("""    try { SFX[kind](A.ctx, A.g, t + 0.005, opt); } catch(e){}
  }""", """    const c = A.ctx, cents = (Math.random() * 2 - 1) * 85, made = [], mk0 = c.createOscillator, mk1 = c.createBufferSource;
    const bus = c.createGain(), lpf = c.createBiquadFilter(), pk = c.createBiquadFilter();
    bus.gain.value = (0.9 + Math.random() * 0.2) * (kind === 'card' && opt === 'attack' ? 0.55 : 1);   // Karte + gleich folgender Angriff: Karte leiser
    lpf.type = 'lowpass'; lpf.frequency.value = 3600; lpf.Q.value = .4; pk.type = 'peaking'; pk.frequency.value = 3000; pk.Q.value = .9; pk.gain.value = -6;
    bus.connect(lpf); lpf.connect(pk); pk.connect(A.g.sfx);
    const G = Object.assign({}, A.g, {sfx:bus});
    c.createOscillator = function(){ const o = mk0.call(c); made.push(o); return o; };
    c.createBufferSource = function(){ const o = mk1.call(c); made.push(o); return o; };
    try { SFX[kind](c, G, t + 0.005, opt); } catch(e){}
    finally { c.createOscillator = mk0; c.createBufferSource = mk1; }
    made.forEach(o => { try { if(o.detune) o.detune.value += cents; else if(o.playbackRate) o.playbackRate.value *= Math.pow(2, cents / 1200); } catch(e){} });
  }""")
# Ducking-Knoten zwischen Musik und Master
rep("    master.connect(comp); comp.connect(out); music.connect(master);\n",
    "    master.connect(comp); comp.connect(out); const duck = ctx.createGain(); music.connect(duck); duck.connect(master);\n")
rep("    return {master, music, sfx, rev, dly, sfxRev, comp};", "    return {master, music, sfx, rev, dly, sfxRev, comp, duck};")
# weniger Glocken/Zischen: Krit ohne Klingeltöne (stattdessen tiefer Wumms), Schild-Klirren tiefer und dumpfer, Klick tiefer
rep("x = bp(c, 2500, 1.5), ng = decayEnv(c, t, 0.001, 0.35, 0.09); x.frequency.setValueAtTime(5000, t); x.frequency.exponentialRampToValueAtTime(1200, t + 0.15);",
    "x = bp(c, 1400, 1.2), ng = decayEnv(c, t, 0.001, 0.22, 0.09); x.frequency.setValueAtTime(2400, t); x.frequency.exponentialRampToValueAtTime(600, t + 0.15);")
rep("      (o.a ? [[1760, 0.07], [2640, 0.05], [3520, 0.03]] : [[1320, 0.06], [1980, 0.04]]).forEach(([f, a]) => { const og = decayEnv(c, t + 0.01, 0.001, a, 0.35); osc(c, 'sine', f, t, t + 0.5).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });",
    "      { const w = osc(c, 'triangle', o.a ? 260 : 220, t + 0.03, t + 0.45), wg = decayEnv(c, t + 0.03, 0.004, 0.16, 0.22); w.frequency.exponentialRampToValueAtTime(o.a ? 110 : 90, t + 0.3); const wl = lp(c, 900); w.connect(wl); wl.connect(wg); wg.connect(g.sfx); wg.connect(g.sfxRev); }   // tiefer Nachklang statt Glocken")
rep("        [[523, 1], [1340, 0.6], [2210, 0.4], [3170, 0.25]].forEach(([f, a]) => { const og = decayEnv(c, t, 0.001, 0.09 * a, rnd(0.25, 0.4)); osc(c, 'sine', f * pitch, t, t + 0.6).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });",
    "        [[330, 1], [790, 0.45], [1240, 0.2]].forEach(([f, a]) => { const og = decayEnv(c, t, 0.001, 0.08 * a, rnd(0.16, 0.26)); osc(c, 'triangle', f * pitch, t, t + 0.4).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });   // dumpfes Schild-Klonk")
rep("      const o = osc(c, 'sine', 1800, t, t + 0.04), og = decayEnv(c, t, 0.001, 0.05, 0.025); o.frequency.exponentialRampToValueAtTime(900, t + 0.03);",
    "      const o = osc(c, 'sine', 720, t, t + 0.04), og = decayEnv(c, t, 0.001, 0.045, 0.025); o.frequency.exponentialRampToValueAtTime(380, t + 0.03);")
# Angriffs-Klingeltöne: alles über 1,4 kHz eine Oktave tiefer, Rechteck -> Dreieck, kürzer
rep("a * v / (i + 1) * (f > 1400 ? 0.45 : 1), d); /* hohe Klingeltöne gedämpft */ osc(c, type, f, t0, t0 + d + 0.05)",
    "a * v / (i + 1) * (f > 1400 ? 0.4 : 0.8), d * 0.75); /* hohe Klingeltöne gedämpft + tiefer */ osc(c, type === 'square' ? 'triangle' : type, f > 1400 ? f / 2 : f, t0, t0 + d + 0.05)")
# Glocken/Funkeln eine Oktave tiefer, Münze weicher
rep("[72, 76, 79, 84, 88].forEach((m, k) => { const tt = t + k * 0.055", "[60, 64, 67, 72, 76].forEach((m, k) => { const tt = t + k * 0.055")
rep("const f = rnd(1900, 2600); [[1, 0.09], [2.4, 0.05], [3.9, 0.025]]", "const f = rnd(950, 1250); [[1, 0.08], [2.4, 0.035], [3.9, 0.012]]")
rep("[84, 91, 96].forEach((m, k) => { const tt = t + 0.08 + k * 0.07", "[72, 79, 84].forEach((m, k) => { const tt = t + 0.08 + k * 0.07")
rep("osc(c, 'sine', hz(86 + i * 2 + (i % 2) * 3)", "osc(c, 'sine', hz(74 + i * 2 + (i % 2) * 3)")
rep("[79, 83, 86, 91].forEach((m, k) => { const tt = t + 0.25 + k * 0.06", "[67, 71, 74, 79].forEach((m, k) => { const tt = t + 0.25 + k * 0.06")
rep("[84, 88, 91, 96].forEach((m, k) => { const tt = t + 0.5 + k * 0.08", "[72, 76, 79, 84].forEach((m, k) => { const tt = t + 0.5 + k * 0.08")
rep("osc(c, 'square', 3900, t, t + 0.7)", "osc(c, 'triangle', 3900, t, t + 0.7)")
