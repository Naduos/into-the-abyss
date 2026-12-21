/* ===== The Eternal Night (Mond, Untote, Vampirhof; notiert in e-Moll, klingend es-Moll, siehe NIGHT_TR am Ende) – Erkundung, Kampf, Boss, Boss Phase 3, Lagerfeuer =====
   Klangfarbe (gotisch, klar anders als Titel/Citadel): Spieluhr, Cembalo, Glasharmonika, Solo-Violine, gemischter Chor (Aah/Ooh),
   Tremolo-/Pizzicato-/Spiccato-Streicher, tiefe Kontrabässe, Totenglocke; Hörner nur für den Hohlen König.
   Leitmotiv "Abyss" in e:  Frage  e b c a | b   Antwort  g f# e d# | e
     explore: Valse macabre, 3/4, 126 BPM (Ausklang 108), 112 Takte (~2:50)
              I Mitternacht (Glocke, Wind, Glas, Motiv in der Spieluhr) | A Walzer der Spieluhr (Motiv = Walzerthema, 16 Takte Periode)
              | A2 Solo-Violine, Spieluhr-Gegenstimme | B "Mondlicht" in G-Dur: Chor-Melodie, Cembalo-Brechungen, Glas
              | C Danse macabre: Umkehrung des Motivs (e h ais | cis h) in tiefen Streichern, Cembalo-Achtel, Pauke
              | A3 Tutti-Walzer (Streicher, Chor, Spieluhr) | D Höhepunkt: Motiv augmentiert in Chor + Hörnern über F (Neapolitaner)
              | E Die Spieluhr läuft ab (langsamer, Halbschluss) -> Loop zu A
     fight:   4/4, 148 BPM, 72 Takte (~1:57)  Spiccato-Ostinato 3+3+2, Motiv synkopiert (Violinen/Hörner), Cembalo-Toccata,
              Chor-Psalm, heroisches G-Dur-Thema, Ruhe-Insel mit Spieluhr (Motiv in 4/4), Aufbau mit augmentiertem Motiv, Tutti, Steigerung.
     boss:    Malgrath, der Hohle König – höfische Polonaise in 3/4, 138 BPM, 72 Takte (~1:34): Dekret-Fanfare (Hörner), Polonaise-Rhythmus,
              Chor "Rex" (phrygisch), Dekret-Zwischenspiel (Ruf und Antwort), Hinrichtung als Hemiole mit Totenglocke, Motiv augmentiert über F.
     boss3:   gleiche Takte (taktgleicher Wechsel) + hohe Tremolo-Streicher, Sopran-Chor, Totenglocke, 16tel-Trommeln, Spieluhr-Splitter.
     camp:    Wiegenlied in E-Dur, 3/4, 66 BPM, 48 Takte (~2:11): Motiv in Dur (e h cis a | h), Spieluhr, Glas, Violine, Chor "oo",
              dazu Grillen, Waldkauz und Nachtwind. */
(function(M3){
const NN = M3.nameOf;
/* Walzer-Begleitung: Bass auf 1, Akkord auf 2 und 3 (staccato); bass/chords einzeln abschaltbar */
const waltz = (o = {}) => ctx => {
  const [lo, hi] = o.range || [52, 64], n = o.n || 3, blo = o.lo || 40, s = [o.dyn || 'p']; let prev = null;
  ctx.chords.forEach(ch => { const vo = M3.voiceChord(ch, n, lo, hi, prev, {}); prev = vo;
    const b = blo + ((ch.bass - blo) % 12 + 12) % 12;
    for(let t = 0; t < ch.d - 1e-6; t += 1){ const beat = Math.round((ch.t + t) % ctx.meter);
      if(beat === 0) s.push(o.chordsOnly ? 'r:1' : NN(b) + ':1' + (o.bassArt || '.'));
      else s.push(o.bassOnly ? 'r:1' : vo.map(NN).join('+') + ':1.' + (beat === 1 && o.acc2 ? '>' : '')); } });
  return {notes: s.join(' ')};
};
const nb = s => s.replace(/\|/g, ' ');            // Taktstriche entfernen (Teil beginnt nicht am Abschnittsanfang)

/* ================= Erkundung: Valse macabre ================= */
const THEME = 'e4:2 b4:1 | c5:2 a4:1 | b4:3~ | b4:1 a4:1 f#4:1 | g4:2 f#4:1 | e4:2 d#4:1 | e4:3~ | e4:2 g#4:1 | a4:2 c5:1 | d5:2 c5:1 | b4:2 d5:1 | e5:2 b4:1 | c5:1 b4:1 a4:1 | a4:2 c5:1 | b4:1.5 a4:.5 d#4:1 | e4:3 |';
const TH_CH = 'Em | Am/C | B7/D# | B7 | Em/G | B7sus4:2 B7:1 | Em | Em:2 E7/G#:1 | Am | D7 | G | Cmaj7 | Am7 | F#m7b5 | B7 | Em';
const B_MEL = 'b4:2 d5:1 | a4:3 | g4:2 b4:1 | f#4:3 | e4:1 g4:1 c5:1 | b4:2 a4:1 | a4:2 g4:1 | f#4:3 | b4:2 d5:1 | d#5:2 b4:1 | e5:3 | d5:2 b4:1 | c5:2 b4:1 | a4:2 e4:1 | c5:1 a4:1 d#4:1 | f#4:3 |';
const B_CH = 'G | D/F# | Em | Bm | C | G/B | Am7 | D | G | B7/F# | Em | Em/D | Cmaj7 | Am/C | F#m7b5:2 B7:1 | B7';
const C_MEL = 'e4:1 b3:1 a#3:1 | c#4:2 b3:1 | e4:1 b3:1 a#3:1 | c#4:1 d4:1 d#4:1 | e4:1 c4:1 a3:1 | f4:2 c4:1 | b3:1 d#4:1 f#4:1 | a4:2 r:1 | e4:1 b3:1 a#3:1 | c#4:2 b3:1 | g4:1 e4:1 d#4:1 | c#4:2 b3:1 | c4:1 e4:1 a4:1 | a4:1.5 g4:.5 f4:1 | e4:2 d#4:1 | e4:3 |';
const C_CH = 'Em | Em6 | Em | Em6 | Am | F | B7 | B7 | Em | Em6 | Em | Em6 | Am/C | F | B7sus4:2 B7:1 | Em';
const D_AUG = 'e4:3 | b4:3 | c5:3~ | c5:1.5 a4:1.5 | b4:3~ | b4:3 | g4:3 | f#4:3 | e4:3~ | e4:1.5 d#4:1.5 | e4:3~ | e4:3 | r:3 | r:3 | r:3 | r:3 |';
const D_CH = 'Em | G/D | F | F | B7 | B7 | C | D | Cmaj7 | Am:1.5 B7:1.5 | Em | Em | Em | Cmaj7/E | Am/E | Em';
M3.defSong('night_explore', {
  bpm: 126, meter: 3, room: 'night', wet: 0.36, gain: 1,
  tracks: {
    mbox:   {inst: 'n_mbox', vol: 0.92, pan: 0.18, rev: 0.5},
    vln:    {inst: 'violin', vol: 1.0, pan: -0.15, rev: 0.45, legato: 1, attack: 0.06},
    strm:   {inst: 'strings', vol: 0.62, pan: 0.05, rev: 0.45, legato: 1, attack: 0.08},
    low:    {inst: 'strings', vol: 0.62, pan: -0.12, rev: 0.4, legato: 0.86, attack: 0.04},
    str:    {inst: 'strings', vol: 0.36, rev: 0.5, attack: 0.5, release: 1.1},
    trem:   {inst: 'strings_trem', vol: 0.24, rev: 0.55, attack: 0.8, release: 1.2},
    pizz:   {inst: 'pizz', vol: 0.38, pan: -0.15, rev: 0.4},
    cb:     {inst: 'cbass', vol: 0.5, rev: 0.35, attack: 0.15, release: 0.8},
    harpsi: {inst: 'harpsi', vol: 0.7, pan: 0.3, rev: 0.4},
    choir:  {inst: 'choir_oo', vol: 0.4, rev: 0.6, attack: 0.7, release: 1.5},
    choirA: {inst: 'choir_ah', vol: 0.56, rev: 0.55, legato: 1, attack: 0.25, release: 1.0},
    glass:  {inst: 'glass', vol: 0.42, pan: 0.1, rev: 0.6},
    horns:  {inst: 'n_horns', vol: 0.5, pan: -0.28, rev: 0.5, legato: 1, attack: 0.12},
    bell:   {inst: 'bell', vol: 0.38, rev: 0.6, pan: -0.15},
    timp:   {inst: 'timp', vol: 0.5, rev: 0.4},
    tam:    {inst: 'tamtam', vol: 0.3, rev: 0.6},
    wind:   {inst: 'wind', vol: 0.45, rev: 0.3},
  },
  sections: {
    I: {bars: 8, chords: 'Em | Em | Am/E | Em | Cmaj7/E | Am/E:1.5 Em:1.5 | B7/D# | B7', vol: {glass: [0.3, 1]},
      parts: {
        bell:  'mp e3:12 p e3:12',
        wind:  'mp c4:6 c4:6 c4:6 c4:6',
        cb:    'pp e1:18 d#1:6',
        glass: {pad: {n: 3, range: [64, 76], vel: 0.32}},
        mbox:  'r:3 | r:3 | r:3 | r:3 | p e5:1 b5:1 c6:1 | a5:1.5 b5:1.5~ | b5:3 | r:3 |',
        trem:  'r:18 pp b3+d#4+a4:6',
      }},
    A: {bars: 16, chords: TH_CH,
      parts: {
        mbox:  'mp ' + THEME,
        pizz:  waltz({range: [50, 62], lo: 40}),
        cb:    {bass: {pat: '1:3', lo: 28, vel: 0.38}},
        str:   {pad: {n: 3, range: [52, 64], vel: 0.3}},
        glass: 'r:45 pp b5:3',
      }},
    A2: {bars: 16, chords: TH_CH,
      parts: {
        vln:    'mp ' + THEME,
        mbox:   {arp: {pat: 'r 2 1 r 0 r', step: 0.5, n: 3, range: [74, 86], vel: 0.3}},
        pizz:   waltz({range: [50, 62], lo: 40, bassOnly: true}),
        harpsi: waltz({range: [52, 64], chordsOnly: true}),
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.4}},
        str:    {pad: {n: 3, range: [55, 67], vel: 0.28}},
      }},
    B: {bars: 16, chords: B_CH, vol: {choirA: [0.85, 1]},
      parts: {
        choirA: 'mp ' + B_MEL,
        glass:  {notes: 'r:24 pp ' + nb(B_MEL.split('|').slice(8).join('|'))},
        harpsi: {arp: {pat: '0 1 2 1 2 1', step: 0.5, n: 3, range: [52, 67], vel: 0.32}},
        trem:   {pad: {n: 3, range: [67, 79], vel: 0.26}},
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.36}},
        pizz:   waltz({range: [50, 62], lo: 40, bassOnly: true, dyn: 'pp'}),
      }},
    C: {bars: 16, chords: C_CH,
      parts: {
        low:    'mf ' + C_MEL,
        harpsi: {arp: {pat: '0> 1 2 1 0 2', step: 0.5, n: 3, range: [60, 74], vel: 0.42}},
        pizz:   waltz({range: [50, 62], lo: 40, dyn: 'mp', acc2: true}),
        cb:     {bass: {pat: '1:1 r:2', lo: 28, vel: 0.5}},
        timp:   {notes: 'p e2:3 | r:3 | e2:3 | r:3 | a2:3 | f2:3 | b2:3 | b2:1 b2:1 b2:1 | e2:3 | r:3 | e2:3 | r:3 | a2:3 | f2:3 | b2:3 | e2:3 |'},
        choir:  {pad: {n: 3, range: [55, 67], vel: 0.26}},
        mbox:   'r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | p a5:1 r:2 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | e5:1 r:2 |',
      }},
    A3: {bars: 16, chords: TH_CH, vol: {strm: [0.85, 1.05]},
      parts: {
        strm:   'mf ' + THEME,
        choirA: {pad: {n: 3, range: [55, 67], vel: 0.32}},
        mbox:   {arp: {pat: 'r 2 1 r 0 r', step: 0.5, n: 3, range: [74, 86], vel: 0.3}},
        pizz:   waltz({range: [50, 62], lo: 40, bassOnly: true, dyn: 'mp'}),
        harpsi: waltz({range: [52, 64], chordsOnly: true, dyn: 'mp'}),
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.46}},
        timp:   {notes: 'p e2:3', rep: 16},
        bell:   'mp e3:24 p e3:24',
      }},
    D: {bars: 16, chords: D_CH,
      parts: {
        choirA: 'f ' + D_AUG,
        strm:   'mf ' + D_AUG,
        horns:  {notes: 'mf ' + D_AUG, oct: -1},
        trem:   {pad: {n: 3, range: [67, 79], vel: 0.36}},
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.55}},
        timp:   'mf e2:3 | r:3 | f2:3 | r:3 | b2:3% | b2:3% | c3:3 | d3:3 | c3:3 | r:3 | e2:3% | e2:3 | r:3 | r:3 | r:3 | r:3 |',
        bell:   'mf e3:18 g3:18 r:12',
        tam:    'r:6 mf c4:42',
        mbox:   'r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | p e5:1 b4:1 g4:1 | c5:2 b4:1 | a4:2 c5:1 | b4:3 |',
        glass:  'r:36 p b4+e5+g5:12',
      }},
    E: {bars: 8, bpm: 108, chords: 'Cmaj7 | Am7 | F#m7b5 | B7 | Em/G | Cmaj7 | Am6 | B7', vol: {glass: [1, 0.7]},
      parts: {
        mbox:  'mp g5:2 e5:1 | c5:3 | a5:2 f#5:1 | d#5:3 | e5:1 g5:1 b5:1 | b5:2 g5:1 | f#5:1.5 e5:.5 c5:1 | b4:3 |',
        glass: {pad: {n: 3, range: [57, 69], vel: 0.3}},
        cb:    {bass: {pat: '1:3', lo: 28, vel: 0.32}},
        wind:  'p c4:12 c4:12',
      }},
  },
  form: ['I', 'A', 'A2', 'B', 'C', 'A3', 'D', 'E'], loop: 'A',
});

/* ================= Kampf ================= */
const T1 = 'e4:.75 b4:.75 c5:1 a4:.5 b4:1 | r:.5 b4:.5 e5:.5 d5:.5 b4:1 g4:1 | a4:.75 e5:.75 f5:1 d5:.5 e5:1 | d#5:.5 e5:.5 f#5:.5 e5:.5 d#5:1 b4:1 | c5:.75 g4:.75 e4:1 g4:.5 c5:1 | a4:.75 e4:.75 c4:1 e4:.5 a4:1 | a4:.75 c5:.75 f5:1 e5:.5 c5:1 | b4:2 d#5:1 f#5:1 |';
const T1_CH = 'Em | Em | Am:1.5 Dm/A:1.5 Am:1 | B7 | C | Am | F | B7';
const T2 = 'd5:2 b4:1 d5:1 | a5:3 f#5:1 | g5:2 e5:1 g5:1 | e5:3 c5:1 | c5:1 e5:1 a5:1.5 g5:.5 | e5:2 b4:1 e5:1 | c5:1.5 b4:.5 a4:1 c5:1 | b4:4 |';
const OST = {arp: {pat: '0> 1 2 0> 1 2 0> 1', step: 0.5, n: 3, range: [50, 65], vel: 0.6, rootLow: true}};
const B8 = {bass: {pat: '1:.5', lo: 40, vel: 0.5}};
M3.defSong('night_fight', {
  bpm: 148, meter: 4, room: 'night', wet: 0.26, gain: 0.58,
  tracks: {
    spic:   {inst: 'spic', vol: 0.4, pan: 0.15, rev: 0.28},
    spicB:  {inst: 'spic', vol: 0.42, pan: -0.1, rev: 0.2},
    cb:     {inst: 'cbass', vol: 0.7, rev: 0.25, attack: 0.05},
    vln:    {inst: 'strings', vol: 0.85, pan: 0.2, rev: 0.38, legato: 1, attack: 0.05},
    low:    {inst: 'strings', vol: 0.8, pan: -0.15, rev: 0.32, legato: 0.95, attack: 0.04},
    trem:   {inst: 'strings_trem', vol: 0.36, rev: 0.45, attack: 0.25},
    horns:  {inst: 'n_horns', vol: 0.66, pan: -0.25, rev: 0.4, legato: 0.97, attack: 0.03},
    choirA: {inst: 'choir_ah', vol: 0.72, rev: 0.45, attack: 0.1, legato: 1},
    choir:  {inst: 'choir_oo', vol: 0.45, rev: 0.5, attack: 0.35},
    harpsi: {inst: 'harpsi', vol: 0.85, pan: 0.32, rev: 0.3},
    mbox:   {inst: 'n_mbox', vol: 0.7, pan: 0.15, rev: 0.5},
    pizz:   {inst: 'pizz', vol: 0.55, pan: -0.2, rev: 0.35},
    glass:  {inst: 'glass', vol: 0.35, rev: 0.55},
    timp:   {inst: 'timp', vol: 0.68, rev: 0.3},
    drums:  {kit: {k: 'gran_cassa', s: 'snare'}, vol: 0.62, rev: 0.25},
    tam:    {inst: 'tamtam', vol: 0.3, rev: 0.55},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Em | C | B7', vol: {spic: [0.3, 1], trem: [0.4, 1]},
      parts: {
        spic:   OST,
        trem:   {pad: {n: 3, range: [64, 76], vel: 0.4}},
        cb:     'p e1:8 c2:4 b1:4',
        timp:   'p e2:4% | e2:4% | mp c3:4% | f b2:1 b2:1 b2:.5 b2:.5 b2:1 |',
        drums:  {grid: {k: '................ ................ X............... X.....X.X...X.X.', s: '................ ................ ................ ........o.o.RRRR'}, step: 0.25},
        choirA: 'r:12 f b3+d#4+f#4:1^ r:1 b3+d#4+f#4:2',
      }},
    A: {bars: 8, chords: T1_CH,
      parts: {
        vln:   'mf ' + T1,
        horns: {notes: 'r:16 mf ' + nb(T1.split('|').slice(4).join('|')), oct: -1},
        spic:  OST, spicB: B8,
        cb:    {bass: {pat: '1:4', lo: 28, vel: 0.45}},
        trem:  {pad: {n: 2, range: [67, 79], vel: 0.28}},
        timp:  {bass: {pat: '1:1.5 1:1.5 5:1', lo: 40, vel: 0.55}},
        drums: {grid: {k: 'X.....X.....x...', s: '........o.....o.', }, step: 0.25},
      }},
    A2: {bars: 8, chords: T1_CH,
      parts: {
        low:    {notes: 'mf ' + T1, oct: -1},
        horns:  {notes: 'mp ' + T1, oct: -1},
        harpsi: {arp: {pat: '0 1 2 1', step: 0.25, n: 3, range: [64, 79], vel: 0.38}},
        spic:   OST, spicB: B8,
        choir:  {pad: {n: 3, range: [55, 67], vel: 0.3}},
        timp:   {bass: {pat: '1:1.5 1:1.5 5:1', lo: 40, vel: 0.55}},
        drums:  {grid: {k: 'X.....X.....x...', s: '........X.....o.', }, step: 0.25},
      }},
    B: {bars: 8, chords: 'Am | Dm | Em | C | F | Dm/F | B7sus4 | B7',
      parts: {
        choirA: 'f a3:1 c4:1 e4:1.5 d4:.5 | f4:2 e4:1 d4:1 | e4:1 g4:1 b4:1.5 a4:.5 | g4:3 e4:1 | f4:1 a4:1 c5:1.5 b4:.5 | a4:2 f4:1 d4:1 | e4:2 f#4:1 e4:1 | d#4:4 |',
        choir:  {pad: {n: 2, range: [45, 57], vel: 0.4}},
        harpsi: {arp: {pat: '0 1 2 0+ 2 1 0 1', step: 0.5, n: 3, range: [57, 72], vel: 0.42}},
        spic:   {arp: {pat: '0> 1 2 1 0> 1 2 1', step: 0.5, n: 3, range: [45, 62], vel: 0.55, rootLow: true}}, spicB: B8,
        cb:     {bass: {pat: '1:4', lo: 28, vel: 0.45}},
        timp:   'f a2:4 | d3:4 | e2:4 | c3:4 | f2:4 | f2:4 | b2:2 b2:2 | b2:4% |',
        drums:  {grid: {k: 'X.......X.......', s: '....o.......o...'}, step: 0.25},
      }},
    C: {bars: 8, chords: 'G | D/F# | Em | C | Am | Em/G | Am | B7',
      parts: {
        vln:   'mf ' + T2,
        horns: {pad: {n: 3, range: [50, 64], vel: 0.45}},
        choir: {pad: {n: 3, range: [55, 69], vel: 0.32}},
        spic:  OST, spicB: B8,
        cb:    {bass: {pat: '1:4', lo: 28, vel: 0.45}},
        timp:  {bass: {pat: '1:2 1:1 5:1', lo: 40, vel: 0.55}},
        drums: {grid: {k: 'X.......X.......', s: '....o.......X...', c: ''}, step: 0.25},
        tam:   'mp c4:32',
      }},
    D: {bars: 8, chords: 'Em:2 Am/C:2 | Em/B | Am7:2 B7:2 | Em | Em:2 Am/C:2 | G | Am6:2 B7:2 | B7', vol: {trem: [0.5, 0.9]},
      parts: {
        mbox:  'mp e5:1 b5:1 c6:1.5 a5:.5 | b5:4 | g5:1 f#5:1 e5:1.5 d#5:.5 | e5:4 | e5:1 b5:1 c6:1.5 a5:.5 | b5:2 g5:2 | f#5:1 e5:1 c5:1.5 d#5:.5 | b4:4 |',
        pizz:  {arp: {pat: '0 1 2 1', step: 1, n: 3, range: [50, 62], vel: 0.42}},
        glass: {pad: {n: 3, range: [60, 72], vel: 0.3}},
        trem:  {pad: {n: 2, range: [52, 64], vel: 0.24}},
        cb:    'pp e1:32',
        timp:  'r:16 mp e2:.75 e2:1.25 r:2 e2:.75 e2:1.25 r:2 e2:.75 e2:1.25 r:2 e2:1 e2:1 b2:1 b2:1',
      }},
    E: {bars: 8, chords: 'Em | Em/D | Am/C | Em/B | C | B7/D# | Am:2 F:2 | B7', vol: {choir: [0.5, 1], trem: [0.4, 1], spic: [0.6, 1]},
      parts: {
        horns:  'mp e4:4 | b4:4 | c5:3 a4:1 | b4:4 | mf g4:4 | f#4:4 | e4:2 a4:2 | b4:4 |',
        choir:  {pad: {n: 3, range: [52, 67], vel: 0.42}},
        trem:   {pad: {n: 3, range: [64, 79], vel: 0.42}},
        spic:   [{arp: {pat: '0> 1 2 0> 1 2 0> 1', step: 0.5, n: 3, range: [48, 62], vel: 0.5, rootLow: true}, chords: 'Em | Em/D | Am/C | Em/B'},
                 {arp: {pat: '0> 1 2 0> 1 2 0> 1', step: 0.5, n: 3, range: [55, 70], vel: 0.6}, chords: 'C | B7/D# | Am:2 F:2 | B7', at: 16}],
        spicB:  B8,
        cb:     {bass: {pat: '1:4', lo: 28, vel: 0.5}},
        timp:   'mp e2:4 | d3:4 | c3:4 | b2:4 | c3:1 c3:1 c3:1 c3:1 | b2:1 b2:1 b2:1 b2:1 | a2:.5 a2:.5 a2:.5 a2:.5 f2:.5 f2:.5 f2:.5 f2:.5 | b2:4% |',
        drums:  {grid: {k: 'X...............', s: '................ ................ ................ ................ ........o.....o. ....o...o...o.o. o.o.o.o.o.o.o.o. RRRRRRRRRRRRRRRR'}, step: 0.25},
      }},
    F: {bars: 8, chords: T1_CH,
      parts: {
        vln:    'f ' + T1,
        choirA: {notes: 'mf ' + T1, oct: -1},
        horns:  {notes: 'f ' + T1, oct: -1},
        harpsi: {arp: {pat: '0 1 2 1', step: 0.25, n: 3, range: [64, 79], vel: 0.36}},
        spic:   OST, spicB: B8,
        cb:     {bass: {pat: '1:4', lo: 28, vel: 0.55}},
        timp:   {bass: {pat: '1:1.5 1:1.5 5:1', lo: 40, vel: 0.65}},
        drums:  {grid: {k: 'X.....X.....x...', s: '....o...X.....o.'}, step: 0.25},
        tam:    'mf c4:32',
      }},
    G: {bars: 8, chords: 'Em | C | F | B7 | Em | C | F | B7',
      parts: {
        choirA: 'f e4:4 | e4:4 | f4:4 | f#4:4 | g4:4 | g4:4 | a4:4 | b4:4 |',
        horns:  {pad: {n: 3, range: [48, 62], rhythm: '1.5 1.5 1', art: 'm', vel: 0.62}},
        trem:   {pad: {n: 3, range: [67, 81], vel: 0.42}},
        spic:   OST, spicB: B8,
        cb:     {bass: {pat: '1:4', lo: 28, vel: 0.55}},
        timp:   {bass: {pat: '1:1.5 1:1.5 1:1', lo: 40, vel: 0.68}},
        drums:  {grid: {k: 'X.....X.....X...', s: '....o.....o.X...'}, step: 0.25},
      }},
    H: {bars: 4, chords: 'Em | Em | Em | B7',
      parts: {
        spic:  OST, spicB: B8,
        horns: 'r:12 f b2+f#3+b3:1^ r:.5 b2+f#3+b3:.5^ b2+d#3+a3:2',
        cb:    'mp e1:12 b1:4',
        timp:  'f e2:1 r:1 e2:1 r:1 | e2:1 r:1 e2:.5 e2:.5 r:1 | e2:1 e2:1 e2:1 e2:1 | b2:.5 b2:.5 b2:.5 b2:.5 b2:2% |',
        drums: {grid: {k: 'X.....X.....X... X.....X.X....... X...X...X...X... X.X.X.X.XXXXXXXX', s: '................ ........o.....o. ....o...o...o.o. RRRRRRRRRRRRRRRR'}, step: 0.25},
        choir: {pad: {n: 3, range: [52, 64], vel: 0.35}},
      }},
  },
  form: ['I', 'A', 'A2', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], loop: 'A',
});

/* ================= Boss: Malgrath, der Hohle König – höfische Polonaise ================= */
const BM = 'e4:1 b4:1 c5:.75 a4:.25 | b4:2 g4:.5 b4:.5 | c5:1 e5:1 d5:.75 c5:.25 | b4:2 f#4:.5 a4:.5 | g4:1.5 a4:.5 g4:1 | f4:1.5 g4:.5 f4:1 | e4:2 d4:1 | e4:3 |';
const BM2 = 'e4:1 b4:1 c5:.75 a4:.25 | b4:2 g4:.5 b4:.5 | c5:1 e5:1 d5:.75 c5:.25 | b4:2 f#4:.5 a4:.5 | g4:1.5 a4:.5 g4:1 | f4:1.5 g4:.5 f4:1 | e4:2 d#4:1 | b3:3 |';
const BM_CH = 'Em | Em/G | Am | B7 | C | F | Am:2 Dm:1 | Em';
const BM2_CH = 'Em | Em/G | Am | B7 | C | F | Am:2 B7:1 | B7';
const POL = '.5 .25 .25 .5 .5 .5 .5';                  // Polonaise-Rhythmus
const BPOL = {pad: {n: 2, range: [52, 64], rhythm: POL, art: 's', vel: 0.6}};
const BB = {bass: {pat: '1:.5', lo: 40, vel: 0.5}};
M3.defSong('night_boss', {
  bpm: 138, meter: 3, room: 'night', wet: 0.27, gain: 0.54,
  tracks: {
    horns:  {inst: 'n_horns', vol: 0.68, pan: -0.25, rev: 0.4, legato: 0.97, attack: 0.03},
    vln:    {inst: 'strings', vol: 0.9, pan: 0.2, rev: 0.36, legato: 1, attack: 0.05},
    spic:   {inst: 'spic', vol: 0.42, pan: 0.12, rev: 0.26},
    spicB:  {inst: 'spic', vol: 0.45, pan: -0.1, rev: 0.2},
    cb:     {inst: 'cbass', vol: 0.7, rev: 0.25, attack: 0.05},
    trem:   {inst: 'strings_trem', vol: 0.34, rev: 0.45, attack: 0.2},
    choirA: {inst: 'choir_ah', vol: 0.8, rev: 0.45, attack: 0.1, legato: 1},
    choir:  {inst: 'choir_oo', vol: 0.7, rev: 0.55, attack: 0.4},
    harpsi: {inst: 'harpsi', vol: 0.9, pan: 0.3, rev: 0.3},
    timp:   {inst: 'timp', vol: 0.7, rev: 0.3},
    drums:  {kit: {k: 'gran_cassa', s: 'snare'}, vol: 0.62, rev: 0.25},
    bell:   {inst: 'bell', vol: 0.55, rev: 0.55, pan: -0.15},
    tam:    {inst: 'tamtam', vol: 0.34, rev: 0.55},
    glass:  {inst: 'glass', vol: 0.6, rev: 0.6},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Em | F | B7',
      parts: {
        horns: 'f e3+e4:1 b3+b4:1 c4+c5:.75 a3+a4:.25 | b3+b4:3 | c4+f4+a4:1^ c4+f4+a4:.5^ c4+f4+a4:.5^ c4+f4+a4:1^ | b3+d#4+f#4:3 |',
        tam:   'mf c4:12',
        bell:  'mf e3:6 b2:6',
        cb:    'f e1:6 f1:3 b1:3',
        trem:  {pad: {n: 3, range: [55, 67], vel: 0.42}},
        timp:  'f e2:3 | r:3 | f2:1 f2:.5 f2:.5 f2:1 | b2:3% |',
      }},
    A: {bars: 16, chords: BM_CH + ' | ' + BM2_CH,
      parts: {
        horns:  {notes: 'f ' + BM + ' ' + BM2, oct: -1},
        vln:    {notes: 'r:24 mf ' + nb(BM2)},
        spic:   BPOL, spicB: BB,
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.5}},
        timp:   {bass: {pat: '1:.5 1:.25 1:.25 5:.5 1:.5 1:1', lo: 40, vel: 0.55}},
        drums:  {grid: {k: 'X...........', s: '..oo..o...o.'}, step: 0.25},
      }},
    B: {bars: 8, chords: 'Em | Em | F | C/E | Dm/F | Em | F | B7',
      parts: {
        choirA: 'f e4:1 f4:1 g4:1 | e4:3 | f4:1 g4:1 a4:1 | g4:2 e4:1 | d4:1 e4:1 f4:1 | e4:3 | f4:1 a4:1 c5:1 | b4:3 |',
        choir:  {pad: {n: 2, range: [43, 55], vel: 0.42}},
        harpsi: {arp: {pat: '0 1 2 1', step: 0.25, n: 3, range: [60, 76], vel: 0.4}},
        spic:   BPOL, spicB: BB,
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.5}},
        timp:   'f e2:3 | r:3 | f2:3 | r:3 | f2:3 | e2:3 | f2:3 | b2:3% |',
        drums:  {grid: {k: 'X.....X.....', s: '..o.....X...'}, step: 0.25},
      }},
    C: {bars: 8, chords: 'Em | Em | F | Dm:1 Em:2 | Em | Em | F | B7', vol: {trem: [0.5, 0.9]},
      parts: {
        horns: 'mp e4:1 b4:1 c5:.75 a4:.25 | b4:3 | r:3 | r:3 | e4:1 b4:1 c5:.75 a4:.25 | b4:3 | r:3 | r:3 |',
        choir: 'r:3 | r:3 | mp g4:1 f4:1 e4:1 | d4:1 e4:2 | r:3 | r:3 | a4:1 g4:1 f4:1 | d#4:3 |',
        trem:  {pad: {n: 2, range: [52, 64], vel: 0.32}},
        cb:    'p e1:18 f1:3 b1:3',
        timp:  {notes: 'mp e2:.5 e2:.5 r:2', rep: 8},
        glass: 'r:3 | r:3 | pp c5+e5:3 | r:3 | r:3 | r:3 | a4+c5:3 | r:3 |',
        bell:  'r:12 p e3:12',
      }},
    A2: {bars: 16, chords: BM_CH + ' | ' + BM2_CH,
      parts: {
        vln:    'mf ' + BM + ' ' + BM2,
        horns:  {pad: {n: 3, range: [48, 60], rhythm: '1.5 1.5', vel: 0.45}},
        choirA: {pad: {n: 3, range: [55, 67], vel: 0.36}},
        harpsi: {arp: {pat: '0 1 2 1', step: 0.25, n: 3, range: [64, 79], vel: 0.34}},
        spicB:  BB,
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.5}},
        timp:   {bass: {pat: '1:.5 1:.25 1:.25 5:.5 1:.5 1:1', lo: 40, vel: 0.58}},
        drums:  {grid: {k: 'X.....X.....', s: '..oo..o...X.'}, step: 0.25},
      }},
    D: {bars: 8, chords: 'Em | Em | C | C | F | F | B7 | B7',
      parts: {     // Hinrichtung: Hemiole (2+2+2 über zwei Takte), Totenglocke
        horns:  {pad: {n: 3, range: [46, 60], rhythm: '1.5 .5 1.5 .5 1.5 .5', art: 'm', vel: 0.66}},
        choirA: 'f e4:3~ | e4:3 | e4:3~ | e4:3 | f4:3~ | f4:3 | f#4:3~ | f#4:3 |',
        spic:   {arp: {pat: '0> 1 0> 1 0> 1', step: 0.5, n: 2, range: [52, 64], vel: 0.6, rootLow: true}}, spicB: BB,
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.55}},
        timp:   'f e2:2 e2:2 e2:2 c3:2 c3:2 c3:2 f2:2 f2:2 f2:2 b2:2 b2:2 b2:2',
        drums:  {grid: {k: 'X.......X.......X.......', s: '.'.repeat(72) + 'R'.repeat(24)}, step: 0.25},
        bell:   'f e3:6 e3:6 c3:6 b2:6',
        tam:    'r:12 mf c4:12',
      }},
    E: {bars: 8, chords: 'Em | Em/D | F | F | B7 | B7 | C:1.5 Dm:1.5 | Em',
      parts: {
        choirA: 'f e4:3 | b4:3 | c5:3~ | c5:1.5 a4:1.5 | b4:3~ | b4:3 | g4:1.5 f4:1.5 | e4:3 |',
        horns:  {notes: 'f e4:3 | b4:3 | c5:3~ | c5:1.5 a4:1.5 | b4:3~ | b4:3 | g4:1.5 f4:1.5 | e4:3 |', oct: -1},
        vln:    {arp: {pat: '0 1 2 1 2 1', step: 0.5, n: 3, range: [67, 81], vel: 0.42}},
        trem:   {pad: {n: 3, range: [52, 67], vel: 0.42}},
        spic:   BPOL, spicB: BB,
        cb:     {bass: {pat: '1:3', lo: 28, vel: 0.58}},
        timp:   'f e2:3 | d3:3 | f2:3% | f2:3 | b2:3% | b2:3% | c3:1.5 d3:1.5 | e2:3 |',
        drums:  {grid: {k: 'X.....X.....', s: '..oo..o...X.'}, step: 0.25},
        tam:    'r:6 mf c4:18',
      }},
    F: {bars: 4, chords: 'Em | C | F | B7',
      parts: {
        horns:  'f e3+g3+b3:1^ r:.5 e3+g3+b3:.5^ e3+g3+b3:1^ | e3+g3+c4:1^ r:.5 e3+g3+c4:.5^ e3+g3+c4:1^ | f3+a3+c4:1^ r:.5 f3+a3+c4:.5^ f3+a3+c4:1^ | f#3+b3+d#4:3 |',
        spic:   BPOL, spicB: BB,
        cb:     'f e1:3 c2:3 f1:3 b1:3',
        timp:   'f e2:1 r:.5 e2:.5 e2:1 | c3:1 r:.5 c3:.5 c3:1 | f2:1 r:.5 f2:.5 f2:1 | b2:3% |',
        drums:  {grid: {k: 'X.....X.....X.....X.....X.....X.....X.X.X.X.X.X.', s: '.'.repeat(36) + 'R'.repeat(12)}, step: 0.25},
      }},
  },
  form: ['I', 'A', 'B', 'C', 'A2', 'D', 'E', 'F'], loop: 'A',
});
/* Phase 3: gleiche Takte, mehr Schichten (Wechsel taktgleich über song.link) */
M3.layer('night_boss', 'night_boss3', {
  song: {gain: 0.55},
  tracks: {
    trem2:  {inst: 'strings_trem', vol: 0.3, rev: 0.45, attack: 0.15},
    sop:    {inst: 'choir_ah', vol: 0.4, rev: 0.55, attack: 0.25},
    bell2:  {inst: 'bell', vol: 0.36, rev: 0.55, pan: 0.2},
    drums2: {kit: {k: 'gran_cassa', s: 'snare'}, vol: 0.42, rev: 0.22, pan: 0.05},
    mbox:   {inst: 'n_mbox', vol: 0.42, pan: 0.3, rev: 0.6},
  },
  parts: {'*': (k, sec) => ({
    trem2:  {pad: {n: 2, range: [72, 84], vel: 0.44}},
    sop:    k === 'C' || k === 'I' ? null : {pad: {n: 3, range: [64, 76], vel: 0.4}},
    bell2:  {notes: 'mf e3:6', rep: Math.max(1, sec.bars / 2)},
    drums2: k === 'C' ? {grid: {s: 'o.o.o.o.o.o.'}, step: 0.25, vel: 0.7} : {grid: {k: '......x.....', s: 'o.o.ooo.o.oo'}, step: 0.25, vel: 0.65},
    mbox:   k === 'C' || k === 'D' ? {notes: 'p e5:1 b5:1 c6:.75 a5:.25 | b5:3 |', rep: sec.bars / 2} : null,
  })},
});

/* ================= Lagerfeuer: Wiegenlied der ewigen Nacht (E-Dur) ================= */
const CAMP = 'e4:2 b4:1 | c#5:2 a4:1 | b4:3~ | b4:2 r:1 | g#4:2 f#4:1 | e4:2 d#4:1 | e4:3~ | e4:3 | c#5:2 e5:1 | b4:2 g#4:1 | a4:2 c#5:1 | b4:3 | a4:1 g#4:1 f#4:1 | g#4:2 e4:1 | f#4:2 d#4:1 | e4:3 |';
const CAMP_CH = 'E | A/C# | E/B | B7 | E/G# | B7sus4:2 B7:1 | E | E | A | E/G# | F#m7 | B7 | F#m7 | C#m | B7 | E';
M3.defSong('night_camp', {
  bpm: 66, meter: 3, room: 'night', wet: 0.4, gain: 1.5,
  tracks: {
    mbox:   {inst: 'n_mbox', vol: 0.62, pan: 0.18, rev: 0.55},
    vln:    {inst: 'violin', vol: 0.62, pan: -0.18, rev: 0.5, legato: 1, attack: 0.1},
    glass:  {inst: 'glass', vol: 0.5, rev: 0.6},
    str:    {inst: 'strings', vol: 0.3, rev: 0.55, attack: 0.9, release: 1.5},
    choir:  {inst: 'choir_oo', vol: 0.28, rev: 0.6, attack: 0.8, release: 1.5},
    cb:     {inst: 'cbass', vol: 0.36, rev: 0.4, attack: 0.3, release: 1},
    pizz:   {inst: 'pizz', vol: 0.4, pan: -0.2, rev: 0.45},
    crick:  {inst: 'crickets', vol: 0.5, rev: 0.25},
    owl:    {inst: 'owl', vol: 0.4, pan: 0.55, rev: 0.6},
    wind:   {inst: 'wind', vol: 0.45, rev: 0.3},
  },
  sections: {
    A: {bars: 16, chords: CAMP_CH,
      parts: {
        mbox:  'mp ' + CAMP,
        glass: {pad: {n: 3, range: [56, 68], vel: 0.3}},
        cb:    {bass: {pat: '1:3', lo: 28, vel: 0.3}},
        crick: {grid: {crickets: 'x.....o.....x...'}, step: 1, vel: 0.8},
        wind:  {notes: 'p c4:6', rep: 8},
        owl:   'r:30 mp c4:18',
      }},
    B: {bars: 16, chords: 'C#m | A | E/G# | B | C#m | F#m7 | A | B7 | E | B/D# | C#m | G#m | A | E/G# | F#m7 | B7',
      parts: {
        vln:   'mp g#4:2 e4:1 | c#5:3 | b4:2 g#4:1 | f#4:3 | e4:1 g#4:1 c#5:1 | a4:2 c#5:1 | e5:2 c#5:1 | b4:2 a4:1 | g#4:2 b4:1 | f#4:2 d#4:1 | e4:1 g#4:1 c#5:1 | b4:3 | a4:2 c#5:1 | b4:2 e4:1 | f#4:1 a4:1 c#5:1 | b4:3 |',
        choir: {pad: {n: 3, range: [55, 67], vel: 0.3}},
        pizz:  {arp: {pat: '0 1 2', step: 1, n: 3, range: [48, 60], vel: 0.3}},
        cb:    {bass: {pat: '1:3', lo: 28, vel: 0.3}},
        crick: {grid: {crickets: '..x.......o...x.'}, step: 1, vel: 0.8},
        wind:  {notes: 'p c4:6', rep: 8},
        owl:   'r:21 mp c4:27',
      }},
    A2: {bars: 12, chords: 'E | A/C# | E/B | B7 | E/G# | B7sus4:2 B7:1 | E | E | A | E/G# | F#m7:2 B7:1 | E',
      parts: {
        glass: {notes: 'mp e4:2 b4:1 | c#5:2 a4:1 | b4:3~ | b4:2 r:1 | g#4:2 f#4:1 | e4:2 d#4:1 | e4:3~ | e4:3 | c#5:2 e5:1 | b4:2 g#4:1 | a4:2 d#4:1 | e4:3 |', oct: 0},
        mbox:  {arp: {pat: 'r 2 1 0 1 2', step: 0.5, n: 3, range: [76, 88], vel: 0.22}},
        str:   {pad: {n: 3, range: [52, 64], vel: 0.28}},
        cb:    {bass: {pat: '1:3', lo: 28, vel: 0.28}},
        crick: {grid: {crickets: 'x.......o.......'}, step: 1, vel: 0.8},
        wind:  {notes: 'p c4:6', rep: 6},
      }},
    C: {bars: 4, chords: 'A/E | E | Am/E | E', vol: {glass: [1, 0.6]},
      parts: {
        glass: {pad: {n: 3, range: [56, 68], vel: 0.28}},
        mbox:  'r:3 | p b4:1 e5:1 g#5:1 | r:3 | b5:3 |',
        cb:    'pp e1:12',
        crick: {grid: {crickets: 'x.....'}, step: 1, vel: 0.8},
        wind:  {notes: 'p c4:6', rep: 2},
      }},
  },
  form: ['A', 'B', 'A2', 'C'], loop: 'A',
});

/* Grundton: notiert in e-Moll / E-Dur, klingend einen Halbton tiefer (es-Moll / Es-Dur), damit sich die Nacht tonal von
   Wald, Bergen und Wüste (alle auf E) abhebt. Transposition je Spur (tr), jedes Spur-Objekt nur einmal (Boss3 teilt Spuren). */
const NIGHT_TR = -1, seen = new Set();
['night_explore', 'night_fight', 'night_boss', 'night_boss3', 'night_camp'].forEach(n => Object.values(M3.SONGS[n].tracks).forEach(td => {
  if(seen.has(td) || !td.inst) return; seen.add(td); td.tr = (td.tr || 0) + NIGHT_TR; }));
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
