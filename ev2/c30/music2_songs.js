/* ===== Musik pro Spielbereich (06.12.) – Lieder + Instrumente =====
   Je Biom fünf Rollen (Tabelle MUS2_ROLE in music2.js):
     explore  Karte/Erkundung/Shop/Event   – neu, ruhiger, gleiches Tempo/Tonart wie das Kampflied
     fight    Kampf + Elite                – das bisherige Biom-Lied (unverändert)
     boss     Boss Phase 1/2               – neu, schneller, gleiches Motiv/Tonart
     boss3    Boss Phase 3                 – Boss + Chor + tiefe Schläge, gleiche Takte (läuft ab demselben Takt weiter)
     camp     Lagerfeuer-Ambient            – neu, 60 BPM, Brummton + Natur-Geräusche + Motiv-Splitter
   Format wie SONGS (siehe Kopf von SONGS). mus2Register() hängt alles an AUDIO/SONGS. */
const MUSIC2 = {
  drums: ['wind', 'gust', 'leaves', 'owl', 'wolf', 'drip', 'sand', 'boom', 'creak', 'faranvil', 'fardum', 'nbell'],
  inst: ({osc, gainEnv, decayEnv, lp, bp, hp, noiseSrc, out, vibrato, rnd}) => {
    const far = (c, a) => { const g = c.createGain(); g.gain.value = a; return g; };
    const I = {
      /* --- Tonhöhen-Instrumente --- */
      glass(b, f, t, d, v){ const c = b.ctx, end = t + d + 1.2, x = lp(c, 2400), g = gainEnv(c, t, 0.09, 0.075 * v, d, 0.9), trem = c.createGain();   // Glasharmonika
        osc(c, 'sine', f, t, end).connect(x); const o2 = osc(c, 'sine', f * 2, t, end, 3), g2 = c.createGain(); g2.gain.value = 0.18; o2.connect(g2); g2.connect(x);
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 4.2; lg.gain.value = 0.12; l.connect(lg); lg.connect(trem.gain); l.start(t); l.stop(end);
        x.connect(trem); trem.connect(g); out(b, g, 0.8, 0.3); },
      hornf(b, f, t, d, v){ const c = b.ctx, end = t + d + 0.6, x = lp(c, 500, 1), g = gainEnv(c, t, 0.1, 0.075 * v, d, 0.4);   // weiches Horn
        x.frequency.setValueAtTime(320, t); x.frequency.linearRampToValueAtTime(1150, t + 0.14); x.frequency.linearRampToValueAtTime(820, t + 0.5);
        for(const det of [-5, 5]){ const o = osc(c, 'sawtooth', f, t, end, det); vibrato(c, o, t, end, 4.8, 7, 0.45); o.connect(x); }
        const s = osc(c, 'sine', f, t, end), sg = c.createGain(); sg.gain.value = 0.8; s.connect(sg); sg.connect(x);
        x.connect(g); out(b, g, 0.7, 0.15); },
      ney(b, f, t, d, v){ const c = b.ctx, end = t + d + 0.5, g = gainEnv(c, t, 0.12, 0.11 * v, d, 0.35), x = lp(c, 2300);   // hauchige Rohrflöte
        const o = osc(c, 'triangle', f * 0.985, t, end); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); vibrato(c, o, t, end, 4.8, 14, 0.3);
        const o2 = osc(c, 'sine', f, t, end); vibrato(c, o2, t, end, 4.8, 14, 0.3);
        const br = noiseSrc(c, t, end), bx = bp(c, f * 1.5, 2.2), bg = c.createGain(); bg.gain.value = 0.3; br.connect(bx); bx.connect(bg); bg.connect(x);
        o.connect(x); o2.connect(x); x.connect(g); out(b, g, 0.7, 0.3); },
      strings(b, f, t, d, v){ const c = b.ctx, end = t + d + 1, x = lp(c, 1500, 0.6), g = gainEnv(c, t, 0.22, 0.032 * v, d, 0.6);   // Streicher-Ensemble
        for(const det of [-12, -4, 4, 12]){ const o = osc(c, 'sawtooth', f, t, end, det); vibrato(c, o, t, end, 5 + det / 30, 8, 0.3); o.connect(x); }
        x.connect(g); out(b, g, 0.65); },
      hum(b, f, t, d, v){ const c = b.ctx, end = t + d + 2.2, x = lp(c, 460), g = gainEnv(c, t, 1.5, 0.032 * v, d, 2);   // Brummton (Lagerfeuer)
        osc(c, 'triangle', f / 2, t, end).connect(x); osc(c, 'sine', f, t, end, 4).connect(x); x.connect(g); out(b, g, 0.8); },

      /* --- Geräusche / Schlagwerk (Tonhöhe fest) --- */
      wind(b, f, t, d, v){ const c = b.ctx, n = noiseSrc(c, t, t + 6.5), x = bp(c, rnd(380, 620), 0.9), g = gainEnv(c, t, 2, 0.055 * v, 1.4, 2.8);
        x.frequency.setValueAtTime(x.frequency.value, t); x.frequency.linearRampToValueAtTime(rnd(300, 800), t + 5);
        const x2 = lp(c, 1400); n.connect(x); x.connect(x2); x2.connect(g); out(b, g, 0.4); },
      gust(b, f, t, d, v){ const c = b.ctx, n = noiseSrc(c, t, t + 6), x = bp(c, 420, 1.4), g = gainEnv(c, t, 1.6, 0.06 * v, 1, 2.6);   // Bergwind mit leisem Heulen
        x.frequency.setValueAtTime(420, t); x.frequency.linearRampToValueAtTime(rnd(800, 1000), t + 2); x.frequency.linearRampToValueAtTime(380, t + 5);
        const w = bp(c, 600, 7), wg = c.createGain(); wg.gain.value = 0.5; w.frequency.setValueAtTime(560, t); w.frequency.linearRampToValueAtTime(rnd(640, 720), t + 2.2); w.frequency.linearRampToValueAtTime(520, t + 5);
        n.connect(x); x.connect(g); n.connect(w); w.connect(wg); wg.connect(g); out(b, g, 0.5); },
      leaves(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.6) return;   // Blätterrascheln
        const n = noiseSrc(c, t, t + 1.4), x = bp(c, rnd(1800, 2600), 0.7), x2 = lp(c, 3800), g = gainEnv(c, t, 0.35, 0.03 * v, 0.2, 0.6);
        n.connect(x); x.connect(x2); x2.connect(g); out(b, g, 0.4); },
      owl(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.55) return;   // ferner Kauz, zwei tiefe Rufe
        const x = lp(c, 900), dist = far(c, 0.6); x.connect(dist);
        [[0, 0.32, 380, 345], [0.55, 0.7, 372, 330]].forEach(([dt, len, f0, f1]) => { const tt = t + dt, o = osc(c, 'sine', f0, tt, tt + len + 0.2), g = gainEnv(c, tt, 0.06, 0.05 * v, len * 0.6, len * 0.4);
          o.frequency.linearRampToValueAtTime(f1, tt + len); o.connect(g); g.connect(x); });
        out(b, dist, 1.2, 0.25); },
      wolf(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.4) return;   // sehr fernes Heulen
        const x = lp(c, 1000), dist = far(c, 0.5), g = gainEnv(c, t, 0.5, 0.03 * v, 1.6, 1.2); x.connect(g); g.connect(dist);
        for(const [type, k] of [['sine', 1], ['triangle', 2.003]]){ const o = osc(c, type, 300 * k, t, t + 3.6);
          o.frequency.linearRampToValueAtTime(430 * k, t + 0.9); o.frequency.linearRampToValueAtTime(410 * k, t + 1.9); o.frequency.linearRampToValueAtTime(290 * k, t + 3.2);
          vibrato(c, o, t, t + 3.6, 5.2, 14, 0.6); const kg = c.createGain(); kg.gain.value = k > 1 ? 0.15 : 1; o.connect(kg); kg.connect(x); }
        out(b, dist, 1.4); },
      drip(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.55) return;   // Tropfen in der Höhle
        const fr = rnd(820, 1050), o = osc(c, 'sine', fr * 1.4, t, t + 0.25), g = decayEnv(c, t, 0.002, 0.035 * v, 0.1); o.frequency.exponentialRampToValueAtTime(fr, t + 0.04); o.connect(g); out(b, g, 1.1, 0.3); },
      sand(b, f, t, d, v){ const c = b.ctx, n = noiseSrc(c, t, t + 6), x = hp(c, 700), x2 = lp(c, 2600), g = gainEnv(c, t, 1.8, 0.03 * v, 1.2, 2.6);   // Sandwehen
        x2.frequency.setValueAtTime(1800, t); x2.frequency.linearRampToValueAtTime(2800, t + 2.5); x2.frequency.linearRampToValueAtTime(1600, t + 5.5);
        n.connect(x); x.connect(x2); x2.connect(g); out(b, g, 0.35); },
      boom(b, f, t, d, v){ const c = b.ctx, o = osc(c, 'sine', 74, t, t + 1.3), g = decayEnv(c, t, 0.004, 0.62 * v, 0.95); o.frequency.exponentialRampToValueAtTime(40, t + 0.5); o.connect(g);   // tiefer Schlag
        const ng = decayEnv(c, t, 0.002, 0.2 * v, 0.14), n = noiseSrc(c, t, t + 0.25), x = lp(c, 260); n.connect(x); x.connect(ng); out(b, g, 0.45); out(b, ng, 0.3); },
      creak(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.45) return;   // knarrender Ast
        const o = osc(c, 'sawtooth', rnd(85, 110), t, t + 1.6), x = bp(c, 520, 3), g = gainEnv(c, t, 0.25, 0.022 * v, 0.6, 0.5);
        o.frequency.linearRampToValueAtTime(o.frequency.value * 0.82, t + 1.2); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 23; lg.gain.value = 0.6; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(t + 1.6);
        o.connect(x); x.connect(g); out(b, g, 0.5); },
      faranvil(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.6) return;   // ferne Schmiede, 2–3 Schläge
        const k = Math.random() < 0.5 ? 2 : 3, x = lp(c, 1700), dist = far(c, 0.4); x.connect(dist);
        for(let i = 0; i < k; i++){ const tt = t + i * rnd(0.45, 0.55);
          [[880, 0.03, 0.5], [1390, 0.016, 0.32], [1960, 0.008, 0.22]].forEach(([fr, a, dec]) => { const g = decayEnv(c, tt, 0.001, a * v, dec); osc(c, 'sine', fr, tt, tt + dec + 0.05).connect(g); g.connect(x); }); }
        out(b, dist, 1.4); },
      fardum(b, f, t, d, v){ const c = b.ctx; if(Math.random() > 0.6) return;   // ferne Trommel (Karawane)
        const x = lp(c, 600), dist = far(c, 0.5); x.connect(dist);
        [0, 0.42, 0.63].forEach((dt, i) => { const tt = t + dt, o = osc(c, 'sine', 118, tt, tt + 0.5), g = decayEnv(c, tt, 0.002, (i ? 0.3 : 0.45) * v, 0.3); o.frequency.exponentialRampToValueAtTime(70, tt + 0.18); o.connect(g); g.connect(x); });
        out(b, dist, 1.3); },
      nbell(b, f, t, d, v){ const c = b.ctx, x = lp(c, 2000), dist = far(c, 0.45);   // ferne Turmglocke auf C
        [[1, 0.06, 5], [2, 0.035, 3.5], [2.4, 0.025, 2.6], [3.0, 0.016, 2], [4.2, 0.008, 1.4]].forEach(([r, a, dec]) => {
          const g = decayEnv(c, t, 0.004, a * v, dec); osc(c, 'sine', 130.81 * r, t, t + dec + 0.2).connect(g); g.connect(x); });
        x.connect(dist); out(b, dist, 1.5); },
    };
    return I;
  },

  songs: {
    /* ---------------- Ewige Nacht (c-Moll harmonisch, 116 BPM, Swing) ---------------- */
    /* Erkundung: Glasharmonika + Orgelfläche, Ride-Becken, halbe Bewegung */
    night_explore: {gain: -3.3, bpm: 116, beats: 4, spb: 4, mres: 2, swing: 0.75, root: 48, mb: 60, scale: 'hm', loopBar: 4, arpOct: -12,
      inst: {mel: 'glass', cm: 'celesta', arp: 'celesta', stab: 'pizz', bass: 'bass', pad: 'pad'},
      mix: {mel: 1.1, pad: 0.85, ch: 0.6, bass: 0.85, stab: 0.6, arp: 0.45, cm: 0.5, drum: 0.65},
      pat: {bass: {a: 'R - - - - - - -', b: 'R - - - F - - -'}, stab: {a: '. . S . . . . .'},
        arp: {a: '1 . 5 . 8 . 5 .', b: '8 . . 5 . . 3 .'},
        drum: {a: {ride: 'x.......x.......'}, b: {ride: 'x...x.x.x...x.x.', brush: '............x...'}}},
      ph: {
        I: {ch: '1 | 1 | 4 | 57'},
        E: {ch: '1 | 1 | 4 | 4 | 6 | 2d | 1 | 57',
            m:  "5 - - 6 5 - 3 - | 1 - - - - - . . | 4 - - 5 4 - 6 - | 1' - - - 7 - . . | 6 - - 1' 6 - 4 - | 2 - - - 7, - . . | 3 - - 2 1 - 5, - | 2 - - - 7, - . ."},
        F: {ch: '6 | 6 | 3+ | 3+ | 4 | 4 | 57 | 57',
            m:  "1' - - - - - 7 6 | 6 - - - - - . . | 5 - - - 7 - - - | 3' - - - - - . . | 4' - - - 3' - 1' - | 6 - - - - - . . | 7 - - - 2' - - - | 5 - - - - - . ."},
        A: {ch: '1 | 1 | 4 | 4 | 6 | 57 | 1 | 57',
            m:  "5 . 5 6 5 . 3 . | 1 . 7, . 1 - . . | 4 . 4 5 4 . 6 . | 1' - 7 . 6 - . . | 1' . 1' 2' 1' . 6 . | 7 - 5 . 2 . 4 . | 3 . 2 . 1 . 5, . | 2 . 4 . 7 - . ."},
      },
      form: [
        {p: 'I', on: 'pad arp', a: 'b'},
        {p: 'E', on: 'mel pad bass'},
        {p: 'E', on: 'mel pad bass arp drum', d: 'a'},
        {p: 'F', on: 'mel ch bass drum', d: 'a'},
        {p: 'A', on: 'mel pad bass stab drum', m: 'celesta', d: 'b'},
        {p: 'E', on: 'mel cm pad bass drum', cm: 'glass', co: -12, d: 'a'},
        {p: 'F', on: 'mel pad arp', a: 'b', v: 0.9},
      ]},

    /* Boss (Malgrath): gleiches Motiv, 132 BPM, Orgel führt, Streicher, Kick/Snare treibend */
    night_boss: {gain: 5.5, bpm: 132, beats: 4, spb: 4, mres: 2, swing: 0.35, root: 48, mb: 60, scale: 'hm', loopBar: 4, arpOct: -12,
      inst: {mel: 'organ', cm: 'strings', arp: 'celesta', stab: 'pizz', bass: 'bass', pad: 'pad'},
      mix: {mel: 1, pad: 0.6, ch: 0.8, bass: 1, stab: 0.9, arp: 0.5, cm: 0.8, drum: 1},
      pat: {bass: {a: 'R . R . F . R .', b: 'R R F O R . A .'}, stab: {a: 'S . . S . . S .', b: 'S . S . . S . S'},
        arp: {a: '1 3 5 8 5 3 1 3', b: '8 7 5 3 1 3 5 7'},
        drum: {a: {kick: 'X.......X.......', snare: '....X.......X...', ride: 'x.x.x.x.x.x.x.x.'},
               b: {kick: 'X.....x.X.......', snare: '....X.......X.xx', hat: 'x.x.x.x.x.x.x.x.', tom: '..............x.'},
               c: {kick: 'X..x..x.X..x....', snare: '....X.......X.XX', tom: '..........x.x.xx', ride: 'x...x...x...x...', boom: 'X...............'}}},
      ph: {
        I: {ch: '1 | 6 | 2d | 57'},
        X: {ch: '1 | 6 | 2d | 57 | 1 | 6 | 4 | 57',
            m:  "1' . 7 . 1' . 5 . | 6 . 5 . 6 . 1' . | 2' . 1' . 7 . 6 . | 7 - - - 5 - . . | 1' . 7 . 1' . 3' . | 1' . 7 . 6 . 4 . | 6 . 5 . 4 . 2 . | 7, - 2 - 5 - 7 -"},
        A: {ch: '1 | 1 | 4 | 4 | 6 | 57 | 1 | 57',
            m:  "5 . 5 6 5 . 3 . | 1 . 7, . 1 - . . | 4 . 4 5 4 . 6 . | 1' - 7 . 6 - . . | 1' . 1' 2' 1' . 6 . | 7 - 5 . 2 . 4 . | 3 . 2 . 1 . 5, . | 2 . 4 . 7 - . ."},
        B: {ch: '6 | 6 | 3+ | 3+ | 4 | 4 | 57 | 57',
            m:  "1' - - - 3' - 2' 1' | 6 - - - - - . . | 5 - - - 7 - 5 . | 3' - - - - - . . | 4' - 3' - 1' - 6 - | 4 - - - - - . . | 7 - 2' - 4' - 5' - | 6' - 5' - 4' - 2' -"},
      },
      form: [
        {p: 'I', on: 'bass drum pad', d: 'a'},
        {p: 'X', on: 'mel bass stab drum', d: 'a'},
        {p: 'A', on: 'mel cm bass stab drum', d: 'b'},
        {p: 'X', on: 'mel ch bass stab arp drum', m: 'lead', d: 'b', b: 'b'},
        {p: 'B', on: 'mel cm ch bass stab drum', d: 'c', s: 'b'},
        {p: 'X', on: 'mel cm arp bass stab pad drum', d: 'c', b: 'b'},
        {p: 'A', on: 'mel ch bass stab drum', m: 'lead', d: 'b'},
      ]},

    /* Lagerfeuer: Brummton auf C, Wind, Kauz, fernes Heulen, Turmglocke, Motiv-Splitter auf der Glasharmonika */
    night_amb: {gain: 3, bpm: 60, beats: 4, spb: 2, mres: 2, swing: 0, root: 48, mb: 60, scale: 'hm', loopBar: 0,
      inst: {mel: 'glass', pad: 'hum'},
      mix: {mel: 0.5, pad: 1, drum: 0.9},
      pat: {drum: {a: {wind: 'x.......'}, b: {owl: '....x...'}, c: {wind: 'x.......', wolf: '.....x..'}, t: {nbell: 'x.......'}}},
      ph: {F: {ch: '1 | 1 | 6 | 1'}, T: {ch: '1'},
        M: {ch: '1 | 1 | 6 | 1', m: "5 - - 6 | 5 - - - | 1' - - 6 | 5 - - -"},
        N: {ch: '4 | 4 | 57 | 1', m: "4 - 6 - | 1' - - - | 7 - - 2' | 1' - - -"}},
      form: [
        {p: 'F', on: 'pad drum', d: 'a'}, {p: 'M', on: 'pad mel drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'c'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'N', on: 'pad mel drum', d: 'a'}, {p: 'F', on: 'pad drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'a'}, {p: 'T', on: 'pad drum', d: 't'},
      ]},

    /* ---------------- Wütende Wälder (D-dorisch, 6/8, 76 BPM) ---------------- */
    /* Erkundung: Flöte eine Oktave tiefer, Harfen-Arpeggien, kaum Trommel */
    forest_explore: {gain: -4, bpm: 76, beats: 2, spb: 3, swing: 0, root: 50, mb: 62, scale: 'dor', loopBar: 4, arpOct: -12,
      inst: {mel: 'flute', cm: 'harp', arp: 'harp', stab: 'harp', bass: 'bass', pad: 'pad'},
      mix: {mel: 0.95, pad: 0.8, ch: 0.55, bass: 0.75, arp: 0.65, cm: 0.6, drum: 0.6},
      pat: {bass: {a: 'R - - - - -', b: 'R - - F - -'}, stab: {a: 'S . . . . .'}, arp: {a: '1 . 5 . 8 .', b: '1 5 8 . 5 .', c: '8 5 3 1 . .'},
        drum: {a: {shaker: '..x..x'}, b: {frame: 'x.....', shaker: '..x..x'}}},
      ph: {
        C: {ch: '1 | 3 | 7 | 1'},
        E: {ch: '1 | 7 | 1 | 4 | 1 | 7 | 4 5 | 1',
            m:  "5 - - - - 6 | 7 - - 6 - 5 | 3 - - 4 - 5 | 4 - - - - . | 5 - - - - 6 | 7 - - 1' - 2' | 1' - - 7 - 5 | 1 - - - - ."},
        G: {ch: '3 | 7 | 4 | 1 | 3 | 7 | 5 | 5',
            m:  "3' - - - 2' - | 7 - - 4 - - | 6 - - - 1' - | 1' - - - - . | 3' - - - 4' - | 2' - - - 7 - | 7 - - - 2' - | 1' - - 7 6 5"},
      },
      form: [
        {p: 'C', on: 'arp pad', a: 'a'},
        {p: 'E', on: 'mel arp pad'},
        {p: 'E', on: 'mel arp bass drum', d: 'a'},
        {p: 'G', on: 'mel cm bass pad drum', d: 'a', co: -12},
        {p: 'C', on: 'arp ch', a: 'c'},
        {p: 'E', on: 'mel arp bass pad drum', m: 'harp', d: 'b', b: 'b'},
        {p: 'G', on: 'mel ch arp bass', a: 'b'},
        {p: 'E', on: 'mel pad bass', v: 0.9},
      ]},

    /* Boss (Morrgan): D-äolisch (dunkler), 88 BPM, Streicher, Rahmentrommel + tiefe Schläge */
    forest_boss: {gain: -1.3, bpm: 88, beats: 2, spb: 3, swing: 0, root: 50, mb: 74, scale: 'aeo', loopBar: 4, arpOct: -12,
      inst: {mel: 'flute', cm: 'strings', arp: 'harp', stab: 'pizz', bass: 'bass', pad: 'pad'},
      mix: {mel: 0.95, pad: 0.6, ch: 0.8, bass: 1, arp: 0.6, cm: 0.85, stab: 0.8, drum: 1},
      pat: {bass: {a: 'R . R F . R', b: 'R R F O . F'}, stab: {a: 'S . . S . .', b: 'S . S S . S'}, arp: {a: '1 3 5 8 5 3', b: '8 5 3 5 8 5'},
        drum: {a: {frame: 'X.xX.x', shaker: 'xxxxxx'},
               b: {frame: 'X.xX.x', boom: 'X.....', shaker: 'xxxxxx', tom: '....xx'},
               c: {frame: 'XxxXxx', boom: 'X..X..', tom: '.xx.xx', shaker: 'xxxxxx'}}},
      ph: {
        I: {ch: '1 | 6 | 7 | 5M'},
        X: {ch: '1 | 1 | 6 | 7 | 1 | 1 | 4 | 5M',
            m:  "1' - 7 1' - 5 | 1' - 7 1' - 2' | 3' - 2' 1' - 6 | 7 - 6 5 - 7 | 1' - 7 1' - 5 | 1' - 7 1' - 3' | 2' - 1' 7 - 6 | #7 - - 5 - -"},
        A: {ch: '1 | 7 | 1 | 4 | 1 | 7 | 6 5M | 1',
            m:  "5 - 4 5 - 6 | 7 - 6 5 - 4 | 3 - 4 5 - 1' | 7 - 6 4 - 2 | 5 - 4 5 - 6 | 7 - 1' 2' - 7 | 6 - 4 5 - #7 | 1' - - - - ."},
        B: {ch: '3 | 7 | 4 | 1 | 3 | 7 | 5M | 1',
            m:  "3' - - 2' 1' 7 | 1' - - 5 - - | 6 - - 2' - 1' | 1' - - 5 - - | 3' - - 4' 3' 2' | 2' - - 1' - 7 | 1' - - #7 - 2' | 1' - 7 6 - 5"},
      },
      form: [
        {p: 'I', on: 'bass drum pad', d: 'a'},
        {p: 'X', on: 'mel bass stab drum', d: 'a'},
        {p: 'A', on: 'mel cm bass stab drum', d: 'b'},
        {p: 'X', on: 'mel ch arp bass drum', d: 'b', b: 'b'},
        {p: 'B', on: 'mel cm ch bass stab drum', d: 'c', s: 'b'},
        {p: 'A', on: 'mel cm arp bass stab pad drum', d: 'c', b: 'b'},
      ]},

    /* Lagerfeuer: Brummton auf D, Blätter, Kauz, knarrende Äste, Harfen-Splitter des Jig-Motivs */
    forest_amb: {gain: 1.6, bpm: 60, beats: 4, spb: 2, mres: 2, swing: 0, root: 50, mb: 62, scale: 'dor', loopBar: 0,
      inst: {mel: 'harp', pad: 'hum'},
      mix: {mel: 0.55, pad: 1, drum: 0.9},
      pat: {drum: {a: {wind: 'x.......', leaves: '...x....'}, b: {owl: '..x.....', leaves: '......x.'}, c: {creak: 'x.......', leaves: '....x...'}, t: {wind: 'x.......'}}},
      ph: {F: {ch: '1 | 1 | 7 | 1'}, T: {ch: '1'},
        M: {ch: '1 | 1 | 7 | 1', m: "5 - 4 5 | 6 - - - | 7 - 6 5 | 1 - - -"},
        N: {ch: '3 | 7 | 4 | 1', m: "3' - 2' 1' | 7 - - - | 6 - 1' - | 1' - - -"}},
      form: [
        {p: 'F', on: 'pad drum', d: 'a'}, {p: 'M', on: 'pad mel drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'c'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'N', on: 'pad mel drum', d: 'a'}, {p: 'F', on: 'pad drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'c'}, {p: 'T', on: 'pad drum', d: 't'},
      ]},

    /* ---------------- Zerbrochene Gipfel (a-Moll äolisch, 96 BPM) ---------------- */
    /* Erkundung: weiches Horn, Chorfläche, eine Taiko pro Takt */
    mountain_explore: {gain: -4.2, bpm: 96, beats: 4, spb: 4, mres: 2, swing: 0.15, root: 45, mb: 57, scale: 'aeo', loopBar: 4,
      inst: {mel: 'hornf', cm: 'choir', arp: 'pluck', stab: 'stab', bass: 'bass', pad: 'pad'},
      mix: {mel: 1, pad: 0.8, ch: 0.7, bass: 0.8, arp: 0.45, cm: 0.6, drum: 0.7},
      pat: {bass: {a: 'R - - - - - - -', b: 'R - - - O - - -'}, stab: {a: '. . . . . . . .'}, arp: {a: '1 . 5 . 8 . 5 .'},
        drum: {a: {taiko: 'x...............'}, b: {taiko: 'x.......x.......'}}},
      ph: {
        I: {ch: '1 | 6 | 4 | 5M'},
        E: {ch: '1 | 1 | 6 | 7 | 1 | 4 | 6 | 5M',
            m:  "1 - - - 3 - 5 - | 5 - - - 4 - 3 - | 3 - - - 1 - 6, - | 7, - - - 2 - - - | 1 - - - 3 - 5 - | 6 - - - 4 - 1' - | 1' - - 7 6 - - - | 5 - - - #7, - - -"},
        H: {ch: '6 | 7 | 1 | 1 | 6 | 7 | 5M | 5M',
            m:  "1' - - - - - 6 - | 2' - - - - - 7 - | 3' - - 2' 1' - - - | 5 - - - - - . . | 1' - - - - - 6 - | 7 - - - 2' - - - | #7 - - - 2' - - - | 5' - - - - - . ."},
      },
      form: [
        {p: 'I', on: 'pad ch'},
        {p: 'E', on: 'mel pad bass'},
        {p: 'E', on: 'mel pad bass arp drum', d: 'a'},
        {p: 'H', on: 'mel ch bass drum', d: 'b'},
        {p: 'I', on: 'arp pad'},
        {p: 'E', on: 'mel cm pad bass drum', co: 12, d: 'a'},
        {p: 'H', on: 'mel pad bass', v: 0.9},
      ]},

    /* Boss: 108 BPM, Blech + Chor, Streicherfläche, Taiko/Snare/Amboss, tiefe Schläge */
    mountain_boss: {gain: 2.4, bpm: 108, beats: 4, spb: 4, mres: 2, swing: 0.1, root: 45, mb: 57, scale: 'aeo', loopBar: 4,
      inst: {mel: 'brass', cm: 'choir', arp: 'pluck', stab: 'stab', bass: 'bass', pad: 'strings'},
      mix: {mel: 1, pad: 0.75, ch: 0.9, bass: 1.05, stab: 0.8, arp: 0.5, cm: 0.8, drum: 1.05},
      pat: {bass: {a: 'R . R . O . R .', b: 'R R . R F . O .'}, stab: {a: '. S . S . S . S', b: 'S . S . . S . S'},
        arp: {a: '1 3 5 3 1 3 5 3', b: '1 5 8 5 1 5 8 5'},
        drum: {a: {taiko: 'X.......X.......', snare: '....x.......x...', anvil: 'x...............'},
               b: {taiko: 'X.....x.X.....x.', snare: '....x.......x.xx', anvil: 'x.......x.......', boom: 'X...............'},
               c: {taiko: 'X.x.X...X.x.X...', snare: 'x.x.x.x.xxxxXXXX', anvil: 'x...x...........', boom: 'X.......X.......'}}},
      ph: {
        I: {ch: '1 | 1 | 6 | 5M'},
        X: {ch: '1 | 6 | 4 | 5M | 1 | 6 | 7 | 5M',
            m:  "1' - 1' - 7 - 6 - | 1' - - - 6 - - - | 4 - 4 - 6 - 1' - | #7 - - - 5 - - - | 1' - 1' - 2' - 3' - | 1' - - - 6 - - - | 7 - 7 - 2' - 7 - | #7 - - - 5 - #7, -"},
        A: {ch: '1 | 1 | 6 | 7 | 1 | 1 | 4 | 5M',
            m:  "1 - - 1 3 - 5 - | 5 - - 4 3 - 2 - | 1' - - 1' 6 - 3 - | 7 - - 2' 7 - 5 - | 1 - - 1 3 - 5 - | 1' - - 7 6 - 5 - | 4 - - 6 1' - 6 - | 5 - - - #7 - 5 -"},
        B: {ch: '6 | 6 | 3 | 3 | 4 | 4 | 5M | 5M',
            m:  "1' - - - 3' - - - | 3' - 2' - 1' - - - | 5 - - - 7 - 3' - | 3' - - - - - . . | 4' - - - 3' - 1' - | 6 - - - 4 - - - | #7 - - - 2' - 5' - | 4' - 3' - 2' - #7 -"},
      },
      form: [
        {p: 'I', on: 'bass drum pad', d: 'a'},
        {p: 'X', on: 'mel bass stab drum pad', d: 'a'},
        {p: 'A', on: 'mel cm bass stab drum', co: 12, d: 'b'},
        {p: 'X', on: 'mel ch bass stab arp drum', d: 'b', b: 'b'},
        {p: 'B', on: 'mel ch bass stab drum pad', d: 'c', b: 'b'},
        {p: 'X', on: 'mel cm ch bass stab drum', co: -12, d: 'c', s: 'b'},
      ]},

    /* Lagerfeuer: Bergwind, Tropfen, ferne Schmiede, Hornrufe aus dem Marsch-Motiv */
    mountain_amb: {gain: 0.9, bpm: 60, beats: 4, spb: 2, mres: 2, swing: 0, root: 45, mb: 57, scale: 'aeo', loopBar: 0,
      inst: {mel: 'hornf', pad: 'hum'},
      mix: {mel: 0.5, pad: 1, drum: 0.9},
      pat: {drum: {a: {gust: 'x.......', drip: '...x....'}, b: {drip: '..x...x.', faranvil: '.....x..'}, c: {gust: 'x.......'}, t: {gust: '....x...', drip: 'x.......'}}},
      ph: {F: {ch: '1 | 1 | 6 | 1'}, T: {ch: '1'},
        M: {ch: '1 | 1 | 6 | 1', m: "1 - - 3 | 5 - - - | 6 - 5 - | 3 - - -"},
        N: {ch: '4 | 4 | 5M | 1', m: "4 - 6 - | 1' - - - | #7 - - - | 1' - - -"}},
      form: [
        {p: 'F', on: 'pad drum', d: 'a'}, {p: 'M', on: 'pad mel drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'c'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'N', on: 'pad mel drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'a'}, {p: 'F', on: 'pad drum', d: 'b'}, {p: 'T', on: 'pad drum', d: 't'},
      ]},

    /* ---------------- Wüste (E-phrygisch-dominant, 102 BPM) ---------------- */
    /* Erkundung: Ney-Flöte, Oud-Tupfer, leise Darbuka */
    desert_explore: {gain: -7.5, bpm: 102, beats: 4, spb: 4, mres: 2, swing: 0.2, root: 40, mb: 64, scale: 'phd', loopBar: 4, bassOct: 0,
      inst: {mel: 'ney', cm: 'oud', arp: 'oud', stab: 'oud', bass: 'bass', pad: 'pad'},
      mix: {mel: 0.95, pad: 0.7, ch: 0.55, bass: 0.75, arp: 0.6, cm: 0.6, drum: 0.6},
      pat: {bass: {a: 'R - - - - - - -', b: 'R - - - R - - -'}, stab: {a: 'S . . . . . . .'}, arp: {a: '1 . . 5 . . 3 .', b: '1 . 3 . 5 . 8 .'},
        drum: {a: {dum: 'X...............', ka: '..........x.....'}, b: {dum: 'X.......x.......', ka: '...x......x...x.', tamb: '..x...........x.'}}},
      ph: {
        C: {ch: '1 | 1 | 2 | 1'},
        E: {ch: '1 | 2 | 1 | 1 | 7 | 2 | 1 | 1',
            m:  "5 - - - 6 5 3 - | 2 - - - 1 - - - | 1 - 2 3 4 - - - | 3 - - - - - . . | 7 - - - 6 5 4 - | 6 - - - 5 4 3 - | 2 - - 1 7, - - - | 1 - - - - - . ."},
        N: {ch: '4 | 4 | 7 | 7 | 2 | 2 | 1 | 1',
            m:  "1' - - - - - 7 6 | 6 - - - - - . . | 4 - - 5 6 - - - | 4 - - - - - . . | 6 - - - 1' - - - | 6 - - - 5 4 3 - | 2 - - - 1 - - - | 1 - - - - - . ."},
      },
      form: [
        {p: 'C', on: 'arp pad'},
        {p: 'E', on: 'mel pad bass'},
        {p: 'E', on: 'mel arp bass drum pad', d: 'a'},
        {p: 'N', on: 'mel ch bass drum', d: 'b'},
        {p: 'C', on: 'arp bass drum', a: 'b', d: 'a'},
        {p: 'E', on: 'mel cm pad bass drum', co: -12, d: 'b'},
        {p: 'N', on: 'mel pad bass arp', v: 0.9},
      ]},

    /* Boss: 116 BPM, Rohrblatt führt, Streicher, Darbuka verdichtet + tiefe Schläge */
    desert_boss: {gain: -1, bpm: 116, beats: 4, spb: 4, mres: 2, swing: 0.12, root: 40, mb: 64, scale: 'phd', loopBar: 4, bassOct: 0,
      inst: {mel: 'reed', cm: 'strings', arp: 'oud', stab: 'oud', bass: 'bass', pad: 'pad'},
      mix: {mel: 0.95, pad: 0.55, ch: 0.8, bass: 1, arp: 0.7, cm: 0.8, stab: 0.8, drum: 1.05},
      pat: {bass: {a: 'R . R R . . F .', b: 'R R . R F . O .'}, stab: {a: 'S . . S . . S .', b: 'S . S . S . S .'},
        arp: {a: '1 3 5 8 7 5 3 1', b: '1 . 1 3 5 . 3 1'},
        drum: {a: {dum: 'X.....x.x.......', tek: '..x...x.....x...', ka: '.x.x.x...x.x.x.x', tamb: 'x.x.x.x.x.x.x.x.'},
               b: {dum: 'X..x..x.X.......', tek: '..x...x...x...xx', ka: '.x.x.x.x.x.x.x.x', boom: 'X...............', tamb: 'x.x.x.x.x.x.x.x.'},
               c: {dum: 'X..x..x.X..x..x.', tek: '..x.x.x...x.xxxx', ka: '.x.x.x.x.x.x.x.x', boom: 'X.......X.......', tom: '............xxxx'}}},
      ph: {
        I: {ch: '1 | 2 | 1 | 2'},
        X: {ch: '1 | 2 | 1 | 7 | 1 | 2 | 7 | 1',
            m:  "1' . 7 . 1' . 6 . | 6 . 5 . 6 . 2' . | 1' . 7 . 6 . 5 . | 4 - - - 6 - - - | 3' . 2' . 3' . 1' . | 2' . 1' . 7 . 6 . | 7 . 6 . 5 . 4 . | 3 - 2 - 1 - - -"},
        A: {ch: '1 | 2 | 1 | 2 | 7 | 2 | 1 | 1',
            m:  "5 - 6 5 3 - 2 1 | 2 - 3 2 1 - 7, - | 1 - 2 3 4 - 3 2 | 3 - 2 - 1 - - - | 7 - 6 5 4 - 5 6 | 6 - 5 4 3 - 2 - | 1 - 2 1 7, - 1 2 | 1 - - - . . . ."},
        B: {ch: '4 | 4 | 7 | 7 | 2 | 2 | 1 | 1',
            m:  "1' - - 7 6 - 5 - | 6 - 5 - 4 - - - | 4 - 5 6 7 - 6 - | 4 - - - - - . . | 6 - 7 1' 2' - 1' 7 | 6 - - - 3 - 4 - | 5 - 4 3 2 - 1 - | 2 - - - 1 - - -"},
      },
      form: [
        {p: 'I', on: 'bass drum pad', d: 'a'},
        {p: 'X', on: 'mel bass stab drum', d: 'a'},
        {p: 'A', on: 'mel cm bass stab drum', co: -12, d: 'b'},
        {p: 'X', on: 'mel ch arp bass drum', d: 'b', b: 'b'},
        {p: 'B', on: 'mel cm ch bass stab drum', d: 'c', s: 'b'},
        {p: 'X', on: 'mel cm arp bass stab pad drum', co: -12, d: 'c', b: 'b'},
      ]},

    /* Lagerfeuer: Sandwehen, Wind, ferne Karawanentrommel, Ney-Splitter */
    desert_amb: {gain: -0.3, bpm: 60, beats: 4, spb: 2, mres: 2, swing: 0, root: 40, mb: 64, scale: 'phd', loopBar: 0, bassOct: 0,
      inst: {mel: 'ney', pad: 'hum'},
      mix: {mel: 0.5, pad: 1, drum: 0.9},
      pat: {drum: {a: {sand: 'x.......'}, b: {wind: 'x.......', fardum: '....x...'}, c: {sand: 'x.......', fardum: '......x.'}, t: {wind: 'x.......'}}},
      ph: {F: {ch: '1 | 1 | 2 | 1'}, T: {ch: '1'},
        M: {ch: '1 | 1 | 2 | 1', m: "5 - 6 5 | 3 - - - | 4 - 3 2 | 1 - - -"},
        N: {ch: '4 | 7 | 2 | 1', m: "1' - 7 6 | 4 - - - | 6 - 5 4 | 3 - 2 1"}},
      form: [
        {p: 'F', on: 'pad drum', d: 'a'}, {p: 'M', on: 'pad mel drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'c'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'N', on: 'pad mel drum', d: 'a'}, {p: 'F', on: 'pad drum', d: 'b'}, {p: 'F', on: 'pad drum', d: 'c'}, {p: 'T', on: 'pad drum', d: 't'},
      ]},
  },

  /* Boss Phase 3: gleiche Takte/Tempo, Chor auf jeder Melodie-Stelle, tiefe Schläge auf 1 und 3, Schlagzeug etwas lauter */
  boss3(boss){
    const pat = Object.assign({}, boss.pat, {drum: Object.assign({}, boss.pat.drum)}), n = boss.beats * boss.spb, hit = 'X' + '.'.repeat(n / 2 - 1);
    for(const k of Object.keys(boss.pat.drum)) pat.drum[k + '3'] = Object.assign({}, boss.pat.drum[k], {boom: boss.beats % 2 ? 'X' + '.'.repeat(n - 1) : hit + hit});
    const mix = Object.assign({}, boss.mix, {ch: (boss.mix.ch || 0.8) * 1.1, drum: (boss.mix.drum || 1) * 1.06});
    return Object.assign({}, boss, {pat, mix, _bars: undefined,
      form: boss.form.map(s => Object.assign({}, s, {d: (s.d || 'a') + '3', on: / mel/.test(' ' + s.on) && !/\bch\b/.test(s.on) ? s.on + ' ch' : s.on}))});
  },
};
/* Alles anmelden (Spiel: music2.js; Hörproben: tools/music2/render_all.js). Mehrfacher Aufruf schadet nicht. */
function mus2Register(AU, SG){
  if(SG.night_explore && SG.night_boss3) return;
  AU.extend(CITADEL_MUSIC); Object.assign(SG, CITADEL_MUSIC.songs); SG.citadel_boss3 = CITADEL_MUSIC.boss3(SG.citadel_boss);
  for(const s of Object.values(MUSIC2.songs)) if(s.gain && !s._g){ s._g = 1; const f = Math.pow(10, s.gain / 20);   // Pegel (dB) auf alle Spuren
    for(const k of ['mel', 'cm', 'arp', 'stab', 'bass', 'pad', 'ch', 'drum']) s.mix[k] = +((s.mix[k] ?? 1) * f).toFixed(3); }
  AU.extend(MUSIC2); Object.assign(SG, MUSIC2.songs);
  for(const b of ['night', 'forest', 'mountain', 'desert']) SG[b + '_boss3'] = MUSIC2.boss3(SG[b + '_boss']);
  for(const b of ['night', 'forest', 'mountain', 'desert', 'citadel']){ SG[b + '_boss'].link = b + '_boss3'; SG[b + '_boss3'].link = b + '_boss'; }
}
