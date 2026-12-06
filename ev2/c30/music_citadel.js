/* ===== Clockwork Citadel – Musikdaten (06.12. bereitgelegt: registriert in SONGS, läuft erst, wenn es das Biom "citadel" gibt) =====
   Gleiche Technik wie die übrigen Biome: prozedural per WebAudio, Noten/Patterns im SONGS-Format,
   Sequenzer = AUDIO.compile/scheduleBar. Keine Audiodateien.

   Lieder (alle 7/8, Gruppierung 2+2+3, G als Grundton, dasselbe Motiv in drei Färbungen):
     citadel        Karte/Erkundung  G-lydisch        200 Achtel/min (Viertel 100)
     citadel_fight  Kampf            G-dorisch        240 Achtel/min (Viertel 120)
     citadel_boss   Archimedes P1/P2 G-harmonisch-Moll 276 Achtel/min (Viertel 138)
     citadel_boss3  Archimedes P3    wie Boss + Alarm-Unterton (gleiches Tempo, weicher Wechsel)
     citadel_amb    Lagerfeuer/Ambient: Uhrticken 1 Hz, Dampf, Zahnrad, fernes Hämmern, Glocke alle 20 s

   Einbau (Vorschlag für den Umsetzer):
     1) In AUDIO vor "return {music, ...}" einfügen und "extend" mit zurückgeben:
          function extend(p){ Object.assign(SC, p.sc || {}); (p.drums || []).forEach(k => DRUMS.add(k));
            Object.assign(INST, p.inst({osc, gainEnv, decayEnv, lp, bp, hp, noiseSrc, out, vibrato, rnd, hz, INST})); }
     2) Nach SONGS:  AUDIO.extend(CITADEL_MUSIC); Object.assign(SONGS, CITADEL_MUSIC.songs);
        SONGS.citadel_boss3 = CITADEL_MUSIC.boss3(SONGS.citadel_boss);
     3) Musikwahl: Karte 'citadel', Kampf 'citadel_fight', Boss 'citadel_boss' (P3 'citadel_boss3'),
        Lagerfeuer 'citadel_amb'. (Derzeit spielt jedes Biom ein Lied überall: AUDIO.music(S.biome).)
     Timp/Toll sind fest auf G bzw. D gestimmt (alle Citadel-Lieder stehen in G). */
const CITADEL_MUSIC = {
  sc: {lyd: [0, 2, 4, 6, 7, 9, 11]},
  drums: ['tick', 'tock', 'gear', 'ratchet', 'steam', 'timp', 'timp5', 'alarm', 'toll', 'hammer', 'squeak'],

  /* Instrumente: (bus, Frequenz, Start, Dauer, Lautstärke) – gleiche Signatur wie INST */
  inst: ({osc, gainEnv, decayEnv, lp, bp, hp, noiseSrc, out, vibrato, rnd}) => {
    const far = (c, a) => { const g = c.createGain(); g.gain.value = a; return g; };
    const I = {
      /* --- Schlagwerk --- */
      tick(b, f, t, d, v){ const c = b.ctx;                      // trockenes Metronom-Ticken (Holz/Messing)
        const g = decayEnv(c, t, 0.001, 0.09 * v, 0.028); osc(c, 'sine', 1650, t, t + 0.08).connect(g);
        const ng = decayEnv(c, t, 0.001, 0.14 * v, 0.012), n = noiseSrc(c, t, t + 0.05), x = bp(c, 2300, 3); n.connect(x); x.connect(ng);
        out(b, g, 0.12); out(b, ng, 0.1); },
      tock(b, f, t, d, v){ const c = b.ctx;                      // tieferes Gegen-Ticken
        const g = decayEnv(c, t, 0.001, 0.1 * v, 0.035); osc(c, 'sine', 1080, t, t + 0.09).connect(g);
        const ng = decayEnv(c, t, 0.001, 0.12 * v, 0.014), n = noiseSrc(c, t, t + 0.05), x = bp(c, 1500, 3); n.connect(x); x.connect(ng);
        out(b, g, 0.12); out(b, ng, 0.1); },
      gear(b, f, t, d, v){ const c = b.ctx;                      // Schraubenschlüssel / Zahnrad-Klonk
        [[310, 1, 0.18], [787, 0.6, 0.12], [1290, 0.35, 0.08], [2010, 0.15, 0.05]].forEach(([fr, a, dec]) => {
          const g = decayEnv(c, t, 0.001, 0.08 * v * a, dec); osc(c, 'triangle', fr, t, t + dec + 0.05).connect(g); out(b, g, 0.35); });
        const ng = decayEnv(c, t, 0.001, 0.06 * v, 0.03), n = noiseSrc(c, t, t + 0.06), x = bp(c, 1800, 1.5); n.connect(x); x.connect(ng); out(b, ng, 0.2); },
      ratchet(b, f, t, d, v){ const c = b.ctx;                   // Ratsche: schnelle Klickfolge
        for(let i = 0; i < 7; i++){ const tt = t + i * 0.016, a = (1 - i * 0.09) * v;
          const ng = decayEnv(c, tt, 0.0005, 0.1 * a, 0.008), n = noiseSrc(c, tt, tt + 0.03), x = bp(c, 2700 - i * 60, 2.2); n.connect(x); x.connect(ng); out(b, ng, 0.15);
          const g = decayEnv(c, tt, 0.0005, 0.03 * a, 0.01); osc(c, 'sine', 900, tt, tt + 0.03).connect(g); out(b, g); } },
      steam(b, f, t, d, v){ const c = b.ctx;                     // Dampfzisch – nur gelegentlich (Zufall), weich gefiltert
        if(Math.random() > (v > 0.9 ? 0.75 : 0.35)) return;
        const n = noiseSrc(c, t, t + 0.9), x = bp(c, 4000, 0.55), x2 = lp(c, 6200), g = gainEnv(c, t, 0.04, 0.06 * v, 0.18, 0.45);
        x.frequency.setValueAtTime(4200, t); x.frequency.exponentialRampToValueAtTime(2500, t + 0.6);
        n.connect(x); x.connect(x2); x2.connect(g); out(b, g, 0.3); },
      timp(b, f, t, d, v, base = 98){ const c = b.ctx;           // Pauke auf G2
        const o = osc(c, 'sine', base * 1.03, t, t + 1.2); o.frequency.exponentialRampToValueAtTime(base, t + 0.08);
        const g = decayEnv(c, t, 0.002, 0.42 * v, 0.85); o.connect(g);
        const g2 = decayEnv(c, t, 0.002, 0.12 * v, 0.45); osc(c, 'sine', base * 1.5, t, t + 0.6).connect(g2);
        const g3 = decayEnv(c, t, 0.002, 0.06 * v, 0.3); osc(c, 'sine', base * 1.99, t, t + 0.4).connect(g3);
        const ng = decayEnv(c, t, 0.001, 0.16 * v, 0.05), n = noiseSrc(c, t, t + 0.1), x = lp(c, 280); n.connect(x); x.connect(ng);
        out(b, g, 0.35); out(b, g2, 0.35); out(b, g3, 0.3); out(b, ng, 0.2); },
      timp5(b, f, t, d, v){ I.timp(b, f, t, d, v, 73.42); },  // Pauke auf D2
      alarm(b, f, t, d, v){ const c = b.ctx;                     // Boss P3: gedämpfte Zwei-Ton-Sirene (D5/Es5), kein greller Ton
        const x = lp(c, 1400, 0.7), g = gainEnv(c, t, 0.05, 0.04 * v, 0.55, 0.3);
        for(const [type, det] of [['triangle', 0], ['sine', 7]]){ const o = osc(c, type, 587.33, t, t + 1.0, det);
          o.frequency.setValueAtTime(587.33, t); o.frequency.linearRampToValueAtTime(622.25, t + 0.3); o.frequency.linearRampToValueAtTime(587.33, t + 0.62); o.connect(x); }
        x.connect(g); out(b, g, 0.35, 0.15); },
      toll(b, f, t, d, v){ const c = b.ctx, x = lp(c, 2200), dist = far(c, 0.45);   // ferne Turmglocke auf G2
        [[1, 0.06, 5], [2, 0.04, 3.5], [2.39, 0.03, 2.6], [3.0, 0.02, 2], [4.16, 0.012, 1.4], [5.4, 0.006, 1]].forEach(([r, a, dec]) => {
          const g = decayEnv(c, t, 0.004, a * v, dec); osc(c, 'sine', 98 * r, t, t + dec + 0.2).connect(g); g.connect(x); });
        x.connect(dist); out(b, dist, 1.5); },
      hammer(b, f, t, d, v){ const c = b.ctx;                    // entferntes Hämmern (2–3 Schläge, nicht immer)
        if(Math.random() > 0.7) return; const k = Math.random() < 0.5 ? 2 : 3, x = lp(c, 1500), dist = far(c, 0.45); x.connect(dist);
        for(let i = 0; i < k; i++){ const tt = t + i * rnd(0.32, 0.4);
          const o = osc(c, 'sine', 140, tt, tt + 0.25), g = decayEnv(c, tt, 0.002, 0.12 * v, 0.12); o.frequency.exponentialRampToValueAtTime(60, tt + 0.1); o.connect(g); g.connect(x);
          [[930, 0.025, 0.22], [1460, 0.012, 0.15]].forEach(([fr, a, dec]) => { const mg = decayEnv(c, tt, 0.001, a * v, dec); osc(c, 'triangle', fr, tt, tt + dec + 0.05).connect(mg); mg.connect(x); }); }
        out(b, dist, 1.3); },
      squeak(b, f, t, d, v){ const c = b.ctx;                    // Zahnrad-Quietschen (mittlere Lage, leise)
        if(Math.random() > 0.6) return; const o = osc(c, 'triangle', 760, t, t + 0.8), x = bp(c, 820, 2), g = gainEnv(c, t, 0.08, 0.02 * v, 0.3, 0.25);
        o.frequency.linearRampToValueAtTime(840, t + 0.2); o.frequency.linearRampToValueAtTime(700, t + 0.55); vibrato(c, o, t, t + 0.8, 11, 25, 0.05);
        o.connect(x); x.connect(g); out(b, g, 0.6); },

      /* --- Tonhöhen-Instrumente --- */
      mbox(b, f, t, d, v){ const c = b.ctx;                      // Spieluhr/Celesta-Zunge
        [[1, 1, 1.3, 0], [1, 0.35, 1.0, 5], [2, 0.22, 0.55, 0], [3, 0.08, 0.3, 0], [5.95, 0.035, 0.12, 0]].forEach(([r, a, dec, det]) => {
          const g = decayEnv(c, t, 0.002, 0.1 * v * a, dec); osc(c, 'sine', f * r, t, t + dec + 0.1, det).connect(g); out(b, g, 0.5, 0.25); });
        const ng = decayEnv(c, t, 0.0005, 0.02 * v, 0.004), n = noiseSrc(c, t, t + 0.02), x = hp(c, 3500); n.connect(x); x.connect(ng); out(b, ng, 0.1); },
      tuba(b, f, t, d, v){ const c = b.ctx, end = t + d + 0.35, x = lp(c, 500, 1.4), g = gainEnv(c, t, 0.035, 0.11 * v, Math.max(0.06, d * 0.8), 0.15);
        x.frequency.setValueAtTime(300, t); x.frequency.linearRampToValueAtTime(1050, t + 0.06); x.frequency.linearRampToValueAtTime(620, t + 0.3);
        for(const det of [-5, 5]){ const o = osc(c, 'sawtooth', f * 0.96, t, end, det); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); o.connect(x); }
        const s = osc(c, 'sine', f, t, end), sg = c.createGain(); sg.gain.value = 1.2; s.connect(sg); sg.connect(x);
        x.connect(g); out(b, g, 0.15); },
      barrel(b, f, t, d, v){ const c = b.ctx, end = t + d + 0.5, x = bp(c, 1100, 0.8), x2 = lp(c, 2800), g = gainEnv(c, t, 0.08, 0.032 * v, d, 0.3), trem = c.createGain();
        const o = osc(c, 'square', f, t, end, -4); o.connect(x); const o2 = osc(c, 'sawtooth', f * 2, t, end, 6), g2 = c.createGain(); g2.gain.value = 0.35; o2.connect(g2); g2.connect(x);
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.6; lg.gain.value = 0.2; l.connect(lg); lg.connect(trem.gain); l.start(t); l.stop(end);
        x.connect(x2); x2.connect(trem); trem.connect(g); out(b, g, 0.5); },
      calliope(b, f, t, d, v){ const c = b.ctx, end = t + d + 0.3, x = lp(c, 3000), g = gainEnv(c, t, 0.025, 0.045 * v, Math.max(0.05, d * 0.7), 0.12);
        const o = osc(c, 'sine', f * 0.94, t, end); o.frequency.exponentialRampToValueAtTime(f, t + 0.06); vibrato(c, o, t, end, 6, 15, 0.05); o.connect(x);
        const o2 = osc(c, 'triangle', f * 2 * 0.94, t, end), g2 = c.createGain(); g2.gain.value = 0.25; o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.06); o2.connect(g2); g2.connect(x);
        const n = noiseSrc(c, t, end), nx = bp(c, f * 2, 4), ng = c.createGain(); ng.gain.value = 0.25; n.connect(nx); nx.connect(ng); ng.connect(x);
        x.connect(g); out(b, g, 0.45, 0.2); },
      drone(b, f, t, d, v){ const c = b.ctx, end = t + d + 2.2, x = lp(c, 480), g = gainEnv(c, t, 1.5, 0.03 * v, d, 2);
        osc(c, 'triangle', f / 2, t, end).connect(x); osc(c, 'sine', f, t, end, 4).connect(x); x.connect(g); out(b, g, 0.8); },
    };
    return I;
  },

  songs: {
    /* Karte/Erkundung: Spieluhr über Drehorgel, Tuba, leises Uhrwerk – G-lydisch, verwundert */
    citadel: {bpm: 200, beats: 7, spb: 2, mres: 2, swing: 0, root: 43, mb: 67, scale: 'lyd', loopBar: 8, bassOct: 0, arpOct: 0,
      inst: {mel: 'mbox', cm: 'pizz', arp: 'mbox', stab: 'pizz', bass: 'tuba', pad: 'barrel'},
      mix: {mel: 1.8, pad: 1.53, bass: 1.62, stab: 1.26, arp: 1.08, cm: 1.08, drum: 1.62, tick: 0.8, tock: 0.8},
      pat: {bass: {a: 'R . . . F . .', b: 'R . F . R . F'}, stab: {a: '. . S . S . .'}, arp: {a: '1 5 8 5 3 5 8', b: '8 5 3 5 1 3 5'},
        drum: {a: {tick: 'x...x...x.....', tock: '..x...x...x.x.'},
               b: {tick: 'x...x...x.....', tock: '..x...x...x.x.', gear: '........x.....', timp: 'x.............'},
               c: {tick: 'X...x...x.....', tock: '..x...x...x.x.', ratchet: '............x.', timp: 'x.......x.....', steam: '..........x...'}}},
      ph: {
        A: {ch: '1 | 2 | 1 | 6 | 2 | 5 | 1 | 1',
            m:  "1 5 1' 5 7 6 5 | 4 - 3 - 2 - 5, | 1 5 1' 5 2' 1' 7 | 6 - 5 - 4 - 3 | 4 6 1' 6 3' 2' 1' | 7 - 5 - 2 - 5 | 1 3 5 1' 7 5 2 | 1 - - - . . ."},
        B: {ch: '6 | 5 | 2 | 5 | 1 | 2 | 5 | 1',
            m:  "3' 3' 2' 3' 1' - - | 7 7 6 7 5 - - | 6 6 5 6 4 - 6 | 5 - - - . 5 7 | 1' 1' 7 1' 2' - 3' | 4' - 3' - 2' - 1' | 7 1' 2' 7 5 - 2' | 1' - - - . . ."},
        C: {ch: '1 | 1 | 2 | 2 | 6 | 6 | 5 | 5'},
      },
      form: [
        {p: 'C', on: 'arp drum', d: 'a'},
        {p: 'A', on: 'mel pad bass drum', d: 'a'},
        {p: 'B', on: 'mel bass stab pad drum', d: 'b', b: 'b'},
        {p: 'C', on: 'arp bass pad drum', a: 'b', d: 'c'},
        {p: 'A', on: 'mel cm bass pad drum', co: -12, d: 'b'},
      ]},

    /* Kampf: gleiches Motiv in G-dorisch, Posaunen-Verdopplung, Dampforgel-Stöße, Pauke, Ratsche */
    citadel_fight: {bpm: 240, beats: 7, spb: 2, mres: 2, swing: 0, root: 43, mb: 67, scale: 'dor', loopBar: 4, bassOct: 0, arpOct: 0,
      inst: {mel: 'mbox', cm: 'brass', arp: 'mbox', stab: 'calliope', bass: 'tuba', pad: 'barrel'},
      mix: {mel: 1.58, pad: 1.12, bass: 1.5, stab: 1.2, arp: 0.9, cm: 1.12, drum: 1.5, tick: 0.75},
      pat: {bass: {a: 'R . F . R F O', b: 'R R F . R . F'}, stab: {a: '. S . S . . S', b: 'S . . . S . .'},
        arp: {a: '1 5 8 5 3 5 8', b: '1 3 5 3 8 5 3'},
        drum: {a: {tick: 'X.x.X.x.X.x.x.', timp: 'x.......x.....', gear: '....x.........'},
               b: {tick: 'X.x.X.x.X.x.x.', timp: 'x...x...x.....', gear: '....x.......x.', ratchet: '............x.', steam: '..........x...'},
               c: {tick: 'X.x.X.x.X.x.xx', timp: 'x...x...x...x.', timp5: '......x.......', gear: '....x.......x.', ratchet: '..x.......x...', steam: '........x.....'}}},
      ph: {
        I: {ch: '1 | 1 | 7 | 5'},
        A: {ch: '1 | 7 | 1 | 4 | 4 | 5 | 1 | 1',
            m:  "1 5 1' 5 7 6 5 | 4 - 3 - 2 - 5, | 1 5 1' 5 2' 1' 7 | 6 - 5 - 4 - 3 | 4 6 1' 6 3' 2' 1' | 7 - 5 - 2 - 5 | 1 3 5 1' 7 5 2 | 1 - - - . . ."},
        B: {ch: '1 | 5 | 4 | 5 | 1 | 4 | 5 | 1',
            m:  "3' 3' 2' 3' 1' - - | 7 7 6 7 5 - - | 6 6 5 6 4 - 6 | 5 - - - . 5 7 | 1' 1' 7 1' 2' - 3' | 4' - 3' - 2' - 1' | 7 1' 2' 7 5 - 2' | 1' - - - . . ."},
        C: {ch: '1 | 1 | 7 | 7 | 4 | 4 | 5 | 5'},
      },
      form: [
        {p: 'I', on: 'arp drum', d: 'a'},
        {p: 'A', on: 'mel bass pad drum', d: 'a'},
        {p: 'A', on: 'mel cm bass stab drum', co: -12, d: 'b'},
        {p: 'B', on: 'mel bass stab pad drum', d: 'b', s: 'b', b: 'b'},
        {p: 'C', on: 'arp bass stab drum', d: 'c', a: 'b'},
        {p: 'A', on: 'mel cm arp bass stab pad drum', co: -12, d: 'c', b: 'b'},
      ]},

    /* Boss Archimedes Gearheart: Motiv in G-harmonisch-Moll, schneller, Blech führt, Spieluhr darüber */
    citadel_boss: {bpm: 276, beats: 7, spb: 2, mres: 2, swing: 0, root: 43, mb: 67, scale: 'hm', loopBar: 4, bassOct: 0, arpOct: 0,
      inst: {mel: 'mbox', cm: 'brass', arp: 'mbox', stab: 'calliope', bass: 'tuba', pad: 'barrel'},
      mix: {mel: 1.35, pad: 1.01, bass: 1.35, stab: 1.08, arp: 0.81, cm: 1.01, drum: 1.35, tick: 0.75},
      pat: {bass: {a: 'R . F . R F O', b: 'R O F O R F O'}, stab: {a: 'S . S . S . S', b: '. S . S . S S'},
        arp: {a: '1 5 8 5 3 5 8', b: '8 7 5 3 1 3 5'},
        drum: {a: {tick: 'X.x.X.x.X.x.x.', timp: 'x.......x.....', ratchet: '............x.'},
               b: {tick: 'X.x.X.x.X.x.x.', timp: 'x...x...x.....', timp5: '......x.......', gear: '....x.......x.', steam: '..........x...'},
               c: {tick: 'X.xxX.x.X.x.xx', timp: 'x...x...x...x.', timp5: '..x...x.......', gear: '....x...x...x.', ratchet: '..x.......x...', steam: '........x.....'}}},
      ph: {
        I: {ch: '1 | 1 | 1 | 57'},
        A: {ch: '1 | 2d | 1 | 6 | 4 | 5 | 1 | 57',
            m:  "1 5 1' 5 7 6 5 | 4 - 3 - 2 - 5, | 1 5 1' 5 2' 1' 7 | 6 - 5 - 4 - 3 | 4 6 1' 6 3' 2' 1' | 7 - 5 - 2 - 5 | 1 3 5 1' 7 5 2 | 1 - - - . . ."},
        B: {ch: '1 | 5 | 4 | 5 | 1 | 4 | 57 | 1',
            m:  "3' 3' 2' 3' 1' - - | 7 7 6 7 5 - - | 6 6 5 6 4 - 6 | 5 - - - . 5 7 | 1' 1' 7 1' 2' - 3' | 4' - 3' - 2' - 1' | 7 1' 2' 7 5 - 2' | 1' - - - . . ."},
        C: {ch: '1 | 6 | 4 | 5 | 1 | 6 | 2d | 57'},
      },
      form: [
        {p: 'I', on: 'bass drum', d: 'a'},
        {p: 'A', on: 'mel bass stab drum', d: 'b'},
        {p: 'A', on: 'mel cm bass stab pad drum', m: 'brass', cm: 'mbox', co: 12, d: 'b'},
        {p: 'B', on: 'mel cm bass stab drum', cm: 'brass', co: -12, d: 'c', b: 'b'},
        {p: 'C', on: 'arp bass stab pad drum', d: 'c', a: 'b', s: 'b'},
        {p: 'B', on: 'mel cm arp bass stab drum', m: 'brass', cm: 'mbox', co: 12, d: 'c', b: 'b'},
        {p: 'A', on: 'mel cm bass stab pad drum', cm: 'brass', co: -12, d: 'b'},
      ]},

    /* Lagerfeuer/Ambient: Uhr (1 Hz), Dampf, Zahnrad-Quietschen, fernes Hämmern, Turmglocke alle 20 s, tiefer Brummton */
    citadel_amb: {bpm: 60, beats: 4, spb: 2, mres: 2, swing: 0, root: 43, mb: 67, scale: 'aeo', loopBar: 0,
      inst: {pad: 'drone'},
      mix: {pad: 1.04, drum: 0.98},
      pat: {drum: {a: {tick: 'x...x...', tock: '..x...x.', steam: '.....x..'},
                   b: {tick: 'x...x...', tock: '..x...x.', squeak: '...x....', hammer: '......x.'},
                   t: {tick: 'x...x...', tock: '..x...x.', toll: 'x.......'}}},
      ph: {F: {ch: '1 | 1 | 1 | 1'}, T: {ch: '1'}},
      form: [
        {p: 'F', on: 'pad drum', d: 'a'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'F', on: 'pad drum', d: 'b'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'F', on: 'pad drum', d: 'a'}, {p: 'T', on: 'pad drum', d: 't'},
        {p: 'F', on: 'pad drum', d: 'b'}, {p: 'T', on: 'pad drum', d: 't'},
      ]},
  },

  /* Boss Phase 3: gleiche Noten/Tempo, Schlagzeug mit Alarm-Unterton (je Takt eine gedämpfte Sirene) */
  boss3(boss){
    const pat = Object.assign({}, boss.pat, {drum: Object.assign({}, boss.pat.drum)});
    for(const k of ['a', 'b', 'c']) pat.drum[k + '3'] = Object.assign({alarm: 'x.............'}, boss.pat.drum[k]);
    return Object.assign({}, boss, {pat, _bars: undefined, form: boss.form.map(s => Object.assign({}, s, {d: (s.d || 'a') + '3'}))});
  },
};
if(typeof module !== 'undefined') module.exports = CITADEL_MUSIC;
