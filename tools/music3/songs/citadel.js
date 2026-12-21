/* ===== Citadel (Kathedrale/Festung, c-Moll) – Erkundung, Kampf, Boss, Boss Phase 3, Lagerfeuer =====
   Klangfarbe: Orgel (Flöten-/Prinzipalregister, Zungen), Männerchor (Organum in Quarten), Blech, Pauken, Streicher,
   dazu Uhrwerk-Ticken und Röhrenglocken als Gruß an das Uhrwerk-Thema des Bosses (Archimedes).
   Leitmotiv "Abyss" in c: Frage  c g ab f | g   Antwort  eb d c b | c
     explore: 74 BPM 4/4, 66 Takte (~3:34)  I Uhr+Glocke | A Prozessions-Thema (Orgel-Flöte) | B Choral der Mönche (Organum)
              | C Streicher/Hörner nach Es-Dur | A2 Thema im Solohorn + Streicher-Kontrapunkt | D Uhrwerk-Zwischenspiel (g-Moll,
              Pizzicato 3+3+2, Glockenspiel mit Motiv in g) | E Majestät: Motiv augmentiert in Blech+Chor über Des (Neapolitaner), volle Orgel
              | F Ausklang -> Loop zu A
     fight:   132 BPM 4/4, 56 Takte (~1:42)  Ostinato (Spiccato) + 8tel-Bässe, Kampfthema aus dem Motiv (synkopiert), Mönchschor-Abschnitt
              mit Orgel-Zungen-Stößen, heroisches Motiv in Es-Dur, Abbau mit Herzschlag-Pauken, Höhepunkt, lyrische As-Dur-Insel, Wende.
     boss:    7/8 (2+2+3), 144 BPM, 64 Takte (~1:33)  Uhrwerk-Takt für Archimedes; Phrygisch (Des), Motiv in Blech/Orgel, Mönchschor,
              Uhrwerk-Abschnitt mit Amboss, umgekehrtes Motiv, Höhepunkt mit Chor.
     boss3:   gleiche Takte wie boss (taktgleicher Wechsel) + Tremolo-Streicher, hoher Chor, Glockenschläge, 16tel-Trommeln.
     camp:    56 BPM, C-Dur, 28 Takte (~2:00)  Motiv in Dur (c g a f | g), Cello, Orgel mit Tremulant, Harfe, Chor "oo". */
(function(M3){
const once = (bars, beatsPerBar = 4, step = 0.25) => 'X' + '.'.repeat(Math.round(bars * beatsPerBar / step) - 1);

/* ---------------- Erkundung ---------------- */
const THEME = 'g4:2 c5:1 d5:1 | eb5:3 c5:1 | f5:1.5 eb5:.5 d5:1 c5:1 | b4:3 g4:1 | c5:1 eb5:1 g5:1.5 f5:.5 | ab5:2 g5:1 f5:1 | ab5:1 f5:1 d5:1.5 b4:.5 | c5:4 |';
const A_CH = 'Cm | Ab | Fm | G | Cm/Eb | Fm | Dm7b5:2 G7:2 | Cm';
M3.defSong('citadel_explore', {
  bpm: 74, meter: 4, room: 'hall', wet: 0.36, gain: 0.84,
  tracks: {
    organS: {inst: 'organ_soft', vol: 1.1, pan: -0.12, rev: 0.5, legato: 1},
    organP: {inst: 'organ_soft', vol: 0.65, pan: 0.12, rev: 0.5, attack: 0.08, release: 0.6},
    organ:  {inst: 'organ', vol: 0.5, rev: 0.5, attack: 0.05, release: 0.7},
    pedal:  {inst: 'organ', vol: 0.55, rev: 0.45, attack: 0.08, release: 0.7},
    choirM: {inst: 'choir_male', vol: 0.75, rev: 0.6, legato: 1, attack: 0.22, release: 0.9},
    choirMA:{inst: 'choir_male_ah', vol: 0.62, rev: 0.55, legato: 1, attack: 0.2},
    choirO: {inst: 'choir_oh', vol: 0.45, rev: 0.6, attack: 0.7, release: 1.5},
    trem:   {inst: 'strings_trem', vol: 0.3, rev: 0.6, attack: 0.9, release: 1.3},
    vln:    {inst: 'strings', vol: 0.7, pan: 0.2, rev: 0.45, legato: 1, attack: 0.09},
    str:    {inst: 'strings', vol: 0.42, rev: 0.5, attack: 0.45, release: 1.0},
    bass:   {inst: 'strings', vol: 0.48, pan: -0.05, rev: 0.35, attack: 0.15, release: 0.8},
    pizz:   {inst: 'pizz', vol: 0.62, pan: -0.2, rev: 0.4},
    horn:   {inst: 'horn_solo', vol: 0.85, pan: -0.25, rev: 0.45, legato: 1},
    horns:  {inst: 'horns', vol: 0.5, pan: -0.3, rev: 0.5, legato: 1, attack: 0.1},
    brass:  {inst: 'brass', vol: 0.55, pan: 0.1, rev: 0.45, legato: 1},
    tub:    {inst: 'tubular', vol: 0.9, pan: 0.3, rev: 0.55},
    harp:   {inst: 'harp', vol: 0.55, pan: 0.35, rev: 0.45},
    timp:   {inst: 'timp', vol: 0.6, rev: 0.4},
    bell:   {inst: 'bell', vol: 0.42, rev: 0.6, pan: -0.15},
    tick:   {inst: 'tick', vol: 0.6, pan: 0.25, rev: 0.3},
    tam:    {inst: 'tamtam', vol: 0.34, rev: 0.6},
  },
  sections: {
    I: {bars: 4, chords: 'Cm | Cm | Ab/C | G/C', vol: {organP: [0.4, 1]},
      parts: {
        pedal:  'p c2:16',
        organP: {pad: {n: 3, range: [55, 70], vel: 0.4}},
        tick:   {grid: {tick: 'xo'}, step: 1, vel: 0.8},
        bell:   'mp c3:16',
      }},
    A: {bars: 8, chords: A_CH,
      parts: {
        organS: {notes: 'mp ' + THEME, oct: -1},
        organP: {pad: {n: 3, range: [46, 60], vel: 0.38}},
        pedal:  {bass: {pat: '1:4', lo: 36, vel: 0.5}},
        tick:   {grid: {tick: 'x...'}, step: 1, vel: 0.5},
      }},
    B: {bars: 8, chords: 'C5 | C5 | Ab | Eb | Fm | Cm | Ab:2 Bb:2 | C5',
      parts: {
        choirM: ['mp c3:1 eb3:1 f3:1 g3:1 | g3:2 ab3:1 g3:1 | f3:1 eb3:1 f3:1 ab3:1 | g3:2 f3:1 eb3:1 | f3:1 ab3:1 c4:1.5 bb3:.5 | g3:3 eb3:1 | eb3:1 c3:1 d3:1 f3:1 | c3:4 |',
                 {notes: 'mp c3:4 | eb3:2 c3:2 | c3:2 f3:2 | eb3:4 | c3:2 f3:2 | eb3:3 c3:1 | c3:2 bb2:2 | c3:4 |', vel: 0.85}],
        organP: {pad: {n: 2, range: [43, 55], vel: 0.32}},
        pedal:  'pp c2:32',
        trem:   {pad: {n: 2, range: [72, 84], vel: 0.3}},
        bell:   'p c3:16 c3:16',
      }},
    C: {bars: 8, chords: 'Eb | Bb/D | Cm | Ab | Fm:2 Bb:2 | Eb:2 Eb/G:2 | Ab:2 Fm/Ab:2 | G:2 G7:2',
      parts: {
        vln:   'mf bb4:1.5 g4:.5 eb5:2 | f5:2 d5:1 bb4:1 | c5:1 eb5:1 g5:2 | ab5:2 g5:1 eb5:1 | f5:2 d5:2 | eb5:1 g5:1 bb5:1.5 ab5:.5 | c6:2 ab5:1 f5:1 | g5:2 f5:1 d5:1 |',
        str:   {pad: {n: 3, range: [55, 70], vel: 0.36}},
        horns: {pad: {n: 2, range: [46, 58], vel: 0.4}},
        pizz:  {bass: {pat: '1:1 5:1 8:1 5:1', lo: 36, vel: 0.55}},
        bass:  {bass: {pat: '1:4', lo: 36, vel: 0.42}},
        harp:  {arp: {pat: '0 1 2 3 2 1 2 3', step: 0.5, n: 4, range: [55, 79], vel: 0.34}},
        timp:  'mp eb2:4 | r:4 | r:4 | r:4 | p f2:4 | r:4 | r:4 | g2:4% |',
      }},
    A2: {bars: 8, chords: A_CH,
      parts: {
        horn:   {notes: 'mf ' + THEME, oct: -1},
        vln:    'mp g5:2 f5:1 eb5:1 | c5:2 eb5:1 ab5:1 | ab5:2 g5:1 f5:1 | d5:1 g5:1 f5:1 d5:1 | eb5:2 g5:2 | f5:2 c6:2 | ab5:2 g5:1 f5:1 | eb5:2 c5:2 |',
        organP: {pad: {n: 3, range: [46, 60], vel: 0.32}},
        pedal:  {bass: {pat: '1:4', lo: 36, vel: 0.45}},
        pizz:   {bass: {pat: '1:2 5:2', lo: 36, vel: 0.45}},
      }},
    D: {bars: 8, chords: 'Gm | Eb | Cm | D | Gm | Eb | Cm/Eb:2 D:2 | G',
      parts: {
        pizz:  {arp: {pat: '0> 1 2 0> 1 2 0> 1', step: 0.5, n: 3, range: [55, 70], vel: 0.5}},
        tub:   'mp d5:1 bb4:1 c5:1 g4:1 | r:4 | eb5:1 c5:1 d5:1 g4:1 | r:4 | g4:1 d5:1 eb5:1.5 c5:.5 | d5:4 | bb4:1 a4:1 g4:1.5 f#4:.5 | g4:4 |',
        tick:  {grid: {tick: 'xo'}, step: 1, vel: 0.8},
        bass:  {bass: {pat: '1:4', lo: 36, vel: 0.4}},
        trem:  {pad: {n: 2, range: [62, 74], vel: 0.3}},
      }},
    E: {bars: 8, chords: 'Cm | Db | Cm/G:2 G:2 | G:2 G7:2 | Ab:2 Bb:2 | Fm:3 G:1 | Cm:2 Ab:2 | Fm:2 G:2',
      parts: {
        brass:   {notes: 'f c4:2 g4:2 | ab4:3> f4:1 | g4:4~ | g4:4 | eb4:2 d4:2 | c4:3 b3:1 | c4:4 | c4:2 b3:2 |', oct: -1},
        horns:   'f c4:2 g4:2 | ab4:3> f4:1 | g4:4~ | g4:4 | eb4:2 d4:2 | c4:3 b3:1 | c4:4 | c4:2 b3:2 |',
        choirMA: {notes: 'mf c4:2 g4:2 | ab4:3 f4:1 | g4:4~ | g4:4 | eb4:2 d4:2 | c4:3 b3:1 | c4:4 | c4:2 b3:2 |', oct: -1},
        organ:   {pad: {n: 4, range: [52, 72], vel: 0.55}},
        pedal:   {bass: {pat: '1:4', lo: 36, vel: 0.6}},
        vln:     {arp: {pat: '0 1 2 3 2 1 2 3', step: 0.5, n: 4, range: [67, 86], vel: 0.42}},
        bass:    {bass: {pat: '1:2', lo: 36, vel: 0.55}},
        timp:    'f c3:4 | db3:4 | g2:2 g2:2 | g2:2 g2:1 g2:1 | ab2:2 bb2:2 | f2:3 g2:1 | c3:2 ab2:2 | f2:2 g2:2% |',
        tam:     'mf c4:32',
        bell:    'mf c3:32',
      }},
    F: {bars: 6, chords: 'Cm:2 Fm/C:2 | Cm | Ab:2 G:2 | Cm | Ab/C | G', vol: {organP: [1, 0.7]},
      parts: {
        organS: 'mp c4:1 g4:1 ab4:1.5 f4:.5 | g4:4 | eb4:1 d4:1 c4:1.5 b3:.5 | c4:4 | r:4 | r:4 |',
        organP: {pad: {n: 3, range: [46, 60], vel: 0.35}},
        choirO: {pad: {n: 3, range: [55, 67], vel: 0.3}},
        pedal:  'p c2:24',
        harp:   {arp: {pat: '0 r 1 r 2 r 1 r', step: 0.5, n: 3, range: [55, 72], vel: 0.3}},
        tick:   {grid: {tick: 'xo'}, step: 1, vel: 0.5},
        bell:   'r:16 p c3:8',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'A2', 'D', 'E', 'F'], loop: 'A',
});

/* ---------------- Kampf ---------------- */
const FT1 = 'c4:.75 g4:.75 ab4:1 f4:.5 g4:1 | ab4:.75 eb4:.75 c4:1 eb4:1.5 | f4:.75 c5:.75 ab4:1 g4:.5 f4:1 | g4:2 d4:1 b3:1 |';
const FT2 = 'c4:.75 g4:.75 ab4:1 f4:.5 g4:1 | c5:.75 ab4:.75 eb5:1 c5:1.5 | d5:.75 bb4:.75 f5:1 d5:.5 eb5:1 | d5:2 b4:1 g4:1 |';
const F_A = 'Cm | Ab | Fm | G | Cm | Ab | Bb | G';
const OST = {arp: {pat: '0> 0 1 0 2 0 1 0', step: 0.5, n: 3, range: [43, 62], vel: 0.6, rootLow: true}};
const B8 = {bass: {pat: '1:.5', lo: 36, vel: 0.55}};
M3.defSong('citadel_fight', {
  bpm: 132, meter: 4, room: 'hall', wet: 0.26, gain: 0.5,
  tracks: {
    spic:    {inst: 'spic', vol: 0.56, pan: 0.15, rev: 0.3},
    spicB:   {inst: 'spic', vol: 0.5, pan: -0.1, rev: 0.22},
    vln:     {inst: 'strings', vol: 0.7, pan: 0.22, rev: 0.4, legato: 1, attack: 0.05},
    trem:    {inst: 'strings_trem', vol: 0.5, rev: 0.5, attack: 0.3},
    horns:   {inst: 'horns', vol: 0.75, pan: -0.25, rev: 0.4, legato: 0.97, attack: 0.03},
    brass:   {inst: 'brass', vol: 0.66, pan: 0.1, rev: 0.35, legato: 0.95},
    choirMA: {inst: 'choir_male_ah', vol: 0.72, rev: 0.45, attack: 0.1, legato: 1},
    choirM:  {inst: 'choir_male', vol: 0.65, rev: 0.5, attack: 0.3},
    reed:    {inst: 'organ_reed', vol: 0.6, rev: 0.45},
    timp:    {inst: 'timp', vol: 0.72, rev: 0.3},
    drums:   {kit: {k: 'gran_cassa', s: 'snare', c: 'cymbal'}, vol: 0.75, rev: 0.28},
    tick:    {inst: 'tick', vol: 0.28, pan: 0.3, rev: 0.25},
  },
  sections: {
    I: {bars: 4, chords: 'Cm | Cm | Ab | G', vol: {spic: [0.35, 1]},
      parts: {
        spic:  OST,
        timp:  'p c3:2 c3:2 | c3:1 c3:1 c3:1 c3:1 | mp ab2:.5 ab2:.5 ab2:.5 ab2:.5 ab2:.5 ab2:.5 ab2:.5 ab2:.5 | f g2:4% |',
        drums: {grid: {k: '................ ................ X.......x....... X...x...X...xxxx'}, step: 0.25},
        brass: 'r:12 mf g2+d3+g3:1^ r:1 g2+d3+g3:1^ g2+d3+g3:1^',
      }},
    A: {bars: 8, chords: F_A,
      parts: {
        horns: 'mf ' + FT1 + ' ' + FT2,
        brass: {notes: 'r:4 | r:4 | r:4 | r:4 | mf ' + FT2, oct: -1},
        spic:  OST, spicB: B8,
        vln:   {pad: {n: 2, range: [67, 79], vel: 0.32}},
        timp:  {bass: {pat: '1:1 r:1 1:.5 1:.5 r:1', lo: 43, vel: 0.6}},
        drums: {grid: {k: 'X.......x.....x. X.......x.......', s: '....o.......X...', c: once(8)}, step: 0.25},
      }},
    B: {bars: 8, chords: 'Fm | Fm | Cm | Cm | Db | Db | G | G',
      parts: {
        choirMA: 'mf f3:1.5 f3:.5 ab3:1 g3:1 | f3:4 | eb3:1.5 eb3:.5 g3:1 f3:1 | eb3:4 | f3:1.5 f3:.5 ab3:1 bb3:1 | ab3:4 | g3:1.5 g3:.5 b3:1 d4:1 | d4:2 b3:2 |',
        choirM:  {pad: {n: 2, range: [43, 55], vel: 0.45}},
        reed:    {pad: {n: 3, range: [53, 67], rhythm: '1.5 .5 2', art: 's', vel: 0.6}},
        spic:    {arp: {pat: '0> 1 2 1 0> 1 2 1', step: 0.5, n: 3, range: [43, 63], vel: 0.6, rootLow: true}}, spicB: B8,
        brass:   {bass: {pat: '1:4', lo: 36, vel: 0.5}},
        drums:   {grid: {k: 'X..x....X..x....', s: '....o.......X..o'}, step: 0.25},
        timp:    'f f2:4 | r:4 | c3:4 | r:4 | db3:4 | r:4 | g2:2 g2:2 | g2:4% |',
      }},
    C: {bars: 8, chords: 'Eb | Ab | Eb/Bb:2 Bb:2 | Bb:2 Bb7:2 | Ab:2 Eb/G:2 | Fm:3 Bb:1 | Eb:2 Cm:2 | G',
      parts: {
        horns:   'f eb4:2 bb4:2 | c5:3> ab4:1 | bb4:4~ | bb4:4 | ab4:2 g4:2 | f4:3 d4:1 | eb4:4 | r:4 |',
        brass:   'f eb3:2 bb3:2 | c4:3> ab3:1 | bb3:4~ | bb3:4 | ab3:2 g3:2 | f3:3 d3:1 | eb3:4 | g2:.5^ g2:.5^ g2:1^ b2:1^ d3:1^ |',
        choirMA: {pad: {n: 3, range: [48, 64], vel: 0.5}},
        vln:     {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.25, n: 4, range: [67, 86], vel: 0.36}},
        spic:    OST, spicB: B8,
        timp:    {bass: {pat: '1:2 1:1 1:1', lo: 43, vel: 0.62}},
        drums:   {grid: {k: 'X.......X.......', s: '....X.......X...', c: once(8)}, step: 0.25},
      }},
    D: {bars: 8, chords: 'Cm | Cm | Ab | Ab | Fm | Fm | G | G', vol: {trem: [0.3, 1], spic: [0.5, 1]},
      parts: {
        timp:   'mp c3:.75 c3:1.25 r:2 | c3:.75 c3:1.25 r:2 | ab2:.75 ab2:1.25 r:2 | ab2:.75 ab2:1.25 r:2 | f2:.75 f2:1.25 r:2 | f2:.75 f2:1.25 r:2 | g2:.75 g2:1.25 r:2 | g2:1 g2:1 g2:1 g2:1 |',
        trem:   {pad: {n: 3, range: [67, 79], vel: 0.4}},
        brass:  'p c3:8 ab2:8 f2:8 g2:8',
        horns:  'mp c4:1 g4:1 ab4:1.5 f4:.5 g4:4 r:24',
        spic:   {arp: {pat: '0 r 1 r 0 r 2 r', step: 0.5, n: 3, range: [48, 62], vel: 0.5}},
        tick:   {grid: {tick: 'x.o.'}, step: 0.5, vel: 0.8},
        choirM: {pad: {n: 2, range: [43, 55], vel: 0.35}},
        drums:  {grid: {k: 'X...x...X...x...', s: 'RRRRRRRRRRRRRRRR'}, step: 0.25, at: 24},
      }},
    E: {bars: 8, chords: F_A,
      parts: {
        horns:   'f ' + FT1 + ' ' + FT2,
        brass:   {notes: 'f ' + FT1 + ' ' + FT2, oct: -1},
        choirMA: {notes: 'mf ' + FT1 + ' ' + FT2, oct: -1},
        vln:     {arp: {pat: '0 1 2 3 2 1 2 3', step: 0.5, n: 4, range: [67, 86], vel: 0.45}},
        reed:    {pad: {n: 3, range: [55, 67], vel: 0.42}},
        spic:    OST, spicB: B8,
        timp:    {bass: {pat: '1:1 r:1 1:.5 1:.5 r:1', lo: 43, vel: 0.7}},
        drums:   {grid: {k: 'X.......x.....x. X.....x.x.......', s: '....X.......X...', c: once(4)}, step: 0.25},
      }},
    F: {bars: 8, chords: 'Ab | Eb/G | Fm | Cm | Db | Ab/C | Bb | G',
      parts: {
        vln:    'mf c5:1.5 eb5:.5 ab5:2 | g5:2 bb5:1 g5:1 | ab5:1.5 g5:.5 f5:1 c5:1 | eb5:3 g4:1 | ab4:1.5 db5:.5 f5:2 | eb5:2 c5:1 ab4:1 | bb4:1 d5:1 f5:1 bb5:1 | g5:2 d5:1 b4:1 |',
        horns:  {pad: {n: 3, range: [50, 62], vel: 0.4}},
        choirM: {pad: {n: 2, range: [43, 55], vel: 0.35}},
        spic:   {arp: {pat: '0 1 2 1', step: 0.5, n: 3, range: [55, 67], vel: 0.45}}, spicB: B8,
        drums:  {grid: {k: 'X...............', s: '........X.......'}, step: 0.25},
      }},
    G: {bars: 4, chords: 'Cm | Ab | Fm:2 Db:2 | G',
      parts: {
        horns: 'f c4+eb4+g4:.5^ r:1.5 c4+eb4+g4:.5^ r:1.5 | ab3+c4+eb4:.5^ r:1.5 ab3+c4+eb4:.5^ r:1.5 | f3+ab3+c4:.5^ r:1.5 f3+ab3+db4:.5^ r:1.5 | g3+b3+d4:1^ g3+b3+d4:1^ g3+b3+d4:2 |',
        brass: {notes: 'f c4+eb4+g4:.5^ r:1.5 c4+eb4+g4:.5^ r:1.5 | ab3+c4+eb4:.5^ r:1.5 ab3+c4+eb4:.5^ r:1.5 | f3+ab3+c4:.5^ r:1.5 f3+ab3+db4:.5^ r:1.5 | g3+b3+d4:1^ g3+b3+d4:1^ g3+b3+d4:2 |', oct: -1},
        spic:  OST, spicB: B8,
        drums: {grid: {k: 'X.....X.X.....X.', s: '....X.......X.X. ....X.......X.X. ....X..X..X.X.X. XXXXRRRRRRRRRRRR'}, step: 0.25},
        timp:  'f c3:1 r:1 c3:1 r:1 | ab2:1 r:1 ab2:1 r:1 | f2:1 r:1 db3:1 r:1 | g2:4% |',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'D', 'E', 'F', 'G'], loop: 'A',
});

/* ---------------- Boss (Archimedes) – 7/8 ---------------- */
const BM = 'c4:1 g4:1 ab4:1.5 | f4:1 g4:2.5 | eb4:1 db4:1 c4:1.5 | bb3:1 c4:2.5 | c5:1 g4:1 ab4:1.5 | g4:1 eb5:2.5 | db5:1 c5:1 bb4:1.5 | b4:1 g4:2.5 |';
const BA = 'Cm | Cm | Ab:2 Fm:1.5 | Bbm:1 Cm:2.5 | Cm | Cm | Db | G';
const BOST = {arp: {pat: '0> 1 0> 1 0> 1 2', step: 0.5, n: 3, range: [43, 63], vel: 0.6, rootLow: true}};
const BB8 = {bass: {pat: '1:.5', lo: 36, vel: 0.55}};
M3.defSong('citadel_boss', {
  bpm: 144, meter: 3.5, room: 'hall', wet: 0.28, gain: 0.47,
  tracks: {
    organ:   {inst: 'organ', vol: 0.55, rev: 0.45, attack: 0.03},
    pedal:   {inst: 'organ', vol: 0.5, rev: 0.4},
    reed:    {inst: 'organ_reed', vol: 0.42, rev: 0.4},
    choirM:  {inst: 'choir_male', vol: 0.55, rev: 0.5, attack: 0.25},
    choirMA: {inst: 'choir_male_ah', vol: 0.72, rev: 0.45, attack: 0.1, legato: 1},
    choirO:  {inst: 'choir_oo', vol: 0.4, rev: 0.6, attack: 0.5},
    brass:   {inst: 'brass', vol: 0.68, pan: 0.1, rev: 0.35, legato: 0.96},
    horns:   {inst: 'horns', vol: 0.7, pan: -0.25, rev: 0.4, legato: 0.97, attack: 0.03},
    spic:    {inst: 'spic', vol: 0.68, pan: 0.15, rev: 0.28},
    spicB:   {inst: 'spic', vol: 0.6, pan: -0.1, rev: 0.2},
    timp:    {inst: 'timp', vol: 0.75, rev: 0.3},
    drums:   {kit: {k: 'gran_cassa', s: 'snare', c: 'cymbal'}, vol: 0.75, rev: 0.28},
    anvil:   {inst: 'anvil', vol: 0.3, pan: -0.3, rev: 0.4},
    tick:    {inst: 'tick', vol: 0.3, pan: 0.3, rev: 0.25},
    boom:    {inst: 'boom', vol: 0.55, rev: 0.35},
    tam:     {inst: 'tamtam', vol: 0.38, rev: 0.55},
  },
  sections: {
    I: {bars: 4, chords: 'Cm | Cm | Db | G',
      parts: {
        organ: 'f c3+g3+c4+eb4:3.5 | c3+g3+c4+eb4:3.5 | db3+ab3+db4+f4:3.5 | d3+g3+b3+d4:3.5 |',
        pedal: 'f c2:7 db2:3.5 g2:3.5',
        boom:  'f c4:7 c4:7',
        tick:  {grid: {tick: 'x.x.x.. x.x.x.. xxx.x.x xxxxxxx'}, step: 0.5},
        timp:  'r:10.5 mf g2:3.5%',
      }},
    A: {bars: 8, chords: BA,
      parts: {
        brass: {notes: 'f ' + BM, oct: -1},
        horns: 'f ' + BM,
        organ: {pad: {n: 4, range: [48, 67], rhythm: '2 1.5', vel: 0.5}},
        pedal: {bass: {pat: '1:3.5', lo: 36, vel: 0.55}},
        spic:  BOST, spicB: BB8,
        timp:  {bass: {pat: '1:1 1:1 1:1.5', lo: 43, vel: 0.6}},
        drums: {grid: {k: 'X.x.X..', s: '....X.o', c: once(8, 3.5, 0.5)}, step: 0.5},
      }},
    B: {bars: 8, chords: 'Fm | Fm | Cm | Cm | Db | Db | G | G',
      parts: {
        choirMA: 'f f3:1 f3:1 ab3:1.5 | g3:3.5 | eb3:1 eb3:1 g3:1.5 | f3:3.5 | f3:1 ab3:1 db4:1.5 | c4:3.5 | b3:1 d4:1 b3:1.5 | g3:3.5 |',
        choirM:  {pad: {n: 2, range: [41, 53], vel: 0.45}},
        organ:   {pad: {n: 3, range: [55, 70], rhythm: '1 1 1.5', art: 's', vel: 0.55}},
        brass:   {bass: {pat: '1:3.5', lo: 36, vel: 0.55}},
        spic:    {arp: {pat: '0> 1 2 0> 1 0> 1', step: 0.5, n: 3, range: [43, 63], vel: 0.6, rootLow: true}}, spicB: BB8,
        drums:   {grid: {k: 'X..X.X.', s: '..o.X..'}, step: 0.5},
        anvil:   {grid: {anvil: 'X.............'}, step: 0.5, vel: 0.6},
        timp:    'f f2:3.5 | r:3.5 | c3:3.5 | r:3.5 | db3:3.5 | r:3.5 | g2:3.5 | g2:3.5% |',
      }},
    C: {bars: 8, chords: 'Ab | Ab | Bb | Bb | Cm | Cm | Db | G',
      parts: {
        horns: 'mf c4:3.5 | g4:3.5 | ab4:3.5 | f4:3.5 | g4:3.5~ | g4:3.5 | ab4:3.5 | g4:3.5 |',
        tick:  {grid: {tick: 'xoxoxox'}, step: 0.5, vel: 0.8},
        anvil: {grid: {anvil: 'X......'}, step: 0.5, vel: 0.45},
        spic:  {arp: {pat: '0 2 1 2 0 2 1', step: 0.5, n: 3, range: [55, 70], vel: 0.5, art: 's'}}, spicB: BB8,
        organ: {pad: {n: 3, range: [48, 62], vel: 0.4}},
        drums: {grid: {k: 'X......', s: '...o..o'}, step: 0.5},
        timp:  'p ab2:3.5 | r:3.5 | bb2:3.5 | r:3.5 | c3:3.5 | r:3.5 | db3:3.5 | g2:3.5% |',
      }},
    A2: {bars: 8, chords: BA,
      parts: {
        horns:  'f ' + BM,
        brass:  {pad: {n: 3, range: [46, 58], rhythm: '1 1 1.5', art: 'm', vel: 0.55}},
        choirM: {pad: {n: 2, range: [43, 55], vel: 0.45}},
        organ:  {pad: {n: 4, range: [55, 72], vel: 0.45}},
        pedal:  {bass: {pat: '1:3.5', lo: 36, vel: 0.5}},
        spic:   {arp: {pat: '0> 2 1 2 0> 2 1', step: 0.5, n: 3, range: [43, 63], vel: 0.6, rootLow: true}}, spicB: BB8,
        timp:   {bass: {pat: '1:1 1:1 1:1.5', lo: 43, vel: 0.55}},
        drums:  {grid: {k: 'X..X.X.', s: '..o.X.o'}, step: 0.5},
      }},
    H: {bars: 8, chords: 'Cm | Cm | Db | Db | Cm | Cm | Db | G',
      parts: {
        reed:   {arp: {pat: '0 1 0 2 0 1 2', step: 0.5, n: 3, range: [48, 60], vel: 0.5}},
        choirO: {pad: {n: 3, range: [55, 67], vel: 0.35}},
        timp:   {notes: 'mp c3:1 c3:1 r:1.5 |', rep: 8},
        tick:   {grid: {tick: 'xoxoxox'}, step: 0.5, vel: 0.7},
        horns:  'p c4:1 g3:1 f#3:1.5 | a3:1 g3:2.5 | r:3.5 | r:3.5 | c4:1 g3:1 f#3:1.5 | a3:1 g3:2.5 | r:3.5 | r:3.5 |',
        pedal:  {bass: {pat: '1:3.5', lo: 36, vel: 0.4}},
        drums:  {grid: {k: 'X......'}, step: 0.5},
        boom:   'mp c4:28',
      }},
    D: {bars: 8, chords: BA,
      parts: {
        choirMA: {notes: 'f ' + BM, oct: -1},
        brass:   {notes: 'f ' + BM, oct: -1},
        horns:   'f ' + BM,
        organ:   {pad: {n: 4, range: [52, 72], rhythm: '2 1.5', vel: 0.6}},
        pedal:   {bass: {pat: '1:3.5', lo: 36, vel: 0.6}},
        spic:    BOST, spicB: BB8,
        timp:    {bass: {pat: '1:1 1:1 1:.5 1:.5 1:.5', lo: 43, vel: 0.7}},
        drums:   {grid: {k: 'X.x.X.x', s: '....X.o', c: once(4, 3.5, 0.5)}, step: 0.5},
        tam:     'mf c4:28',
      }},
    F: {bars: 8, chords: 'Fm | Db | Ab | Eb | Fm | Db | G | G',
      parts: {
        horns:   'f ab4:3.5 | f4:3.5 | eb4:2 c4:1.5 | g4:3.5 | ab4:2 c5:1.5 | db5:3.5 | b4:2 d5:1.5 | g4:3.5 |',
        choirMA: {pad: {n: 3, range: [48, 64], vel: 0.55}},
        choirM:  {pad: {n: 2, range: [41, 53], vel: 0.45}},
        organ:   {pad: {n: 4, range: [55, 74], vel: 0.5}},
        pedal:   {bass: {pat: '1:3.5', lo: 36, vel: 0.6}},
        spicB:   BB8,
        drums:   {grid: {k: 'X......', s: '....X..'}, step: 0.5},
        boom:    'mf c4:7 r:7 c4:7 r:7',
        timp:    {bass: {pat: '1:2 1:1.5', lo: 43, vel: 0.6}},
      }},
    E: {bars: 4, chords: 'Db | Db | G | G',
      parts: {
        brass: 'f db3+f3+ab3:1^ db3+f3+ab3:1^ db3+f3+ab3:1.5^ | db3+f3+ab3:1^ db3+f3+ab3:1^ db3+f3+ab3:1.5^ | d3+g3+b3:1^ d3+g3+b3:1^ d3+g3+b3:1.5^ | d3+g3+b3:3.5 |',
        horns: 'f ab4:1^ ab4:1^ ab4:1.5^ | ab4:1^ ab4:1^ f4:1.5^ | g4:1^ g4:1^ b4:1.5^ | d5:3.5 |',
        spic:  BOST, spicB: BB8,
        drums: {grid: {k: 'X.x.X.. X.x.X.. X.X.X.X XXXXXXX', s: '....X.o ....X.o ..X.X.X RRRRRRR'}, step: 0.5},
        timp:  'f db3:1 db3:1 db3:1.5 | db3:1 db3:1 db3:1.5 | g2:3.5% | g2:3.5% |',
        boom:  'r:10.5 f c4:3.5',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'A2', 'H', 'D', 'F', 'E'], loop: 'A',
});
/* Phase 3: gleiche Takte, mehr Schichten (Wechsel taktgleich über song.link) */
M3.layer('citadel_boss', 'citadel_boss3', {
  song: {gain: 0.48},
  tracks: {
    trem:   {inst: 'strings_trem', vol: 0.36, rev: 0.45, attack: 0.15},
    choirA: {inst: 'choir_ah', vol: 0.45, rev: 0.55, attack: 0.25},
    bell:   {inst: 'bell', vol: 0.4, rev: 0.55, pan: 0.15},
    drums2: {kit: {k: 'gran_cassa', s: 'snare'}, vol: 0.45, rev: 0.22, pan: 0.05},
  },
  parts: {'*': (k, sec) => ({
    trem:   {pad: {n: 3, range: [72, 86], vel: 0.42}},
    choirA: k === 'H' || k === 'I' ? null : {pad: {n: 4, range: [60, 79], vel: 0.42}},
    bell:   {notes: 'mf c3:7', rep: Math.max(1, sec.bars / 2)},
    drums2: k === 'H' ? {grid: {s: 'o.o.o.o.o.o.oo'}, step: 0.25, vel: 0.7} : {grid: {k: '..x...x', s: 'oooooooooooooo'}, step: 0.25, vel: 0.6},
  })},
});

/* ---------------- Lagerfeuer ---------------- */
const CAMP = 'c3:1 g3:1 a3:1.5 f3:.5 | g3:4 | e3:1 d3:1 c3:1.5 b2:.5 | c3:4 | e3:1 g3:1 c4:1.5 b3:.5 | a3:2 c4:1 a3:1 | f3:2 d3:1 b2:1 | c3:4 |';
const C_A = 'C:2 F/A:2 | G | Am:2 G:2 | C | C/E | F | Dm7:2 G:2 | C';
M3.defSong('citadel_camp', {
  bpm: 56, meter: 4, room: 'hall', wet: 0.4, gain: 1.25,
  tracks: {
    organS: {inst: 'organ_soft', vol: 0.5, rev: 0.5, attack: 0.25, release: 1.2},
    cello:  {inst: 'cello', vol: 0.85, pan: -0.2, rev: 0.4, legato: 1, attack: 0.08},
    harp:   {inst: 'harp', vol: 0.5, pan: 0.3, rev: 0.45},
    choir:  {inst: 'choir_oo', vol: 0.48, rev: 0.6, legato: 1, attack: 0.4, release: 1.4},
    bell:   {inst: 'bell', vol: 0.3, rev: 0.65, pan: -0.25},
    str:    {inst: 'strings', vol: 0.3, rev: 0.55, attack: 0.9, release: 1.5},
  },
  sections: {
    A: {bars: 8, chords: C_A,
      parts: {
        cello:  'mp ' + CAMP,
        organS: {pad: {n: 3, range: [55, 69], vel: 0.38}},
        harp:   {arp: {pat: '0 1 2 1', step: 1, n: 3, range: [60, 76], vel: 0.33}},
        bell:   'pp c4:32',
      }},
    B: {bars: 8, chords: 'Am | Em/G | F | C/E | Dm7 | Am/C | Bb:2 F/A:2 | G',
      parts: {
        choir:  'p e4:2 a4:2 | g4:3 e4:1 | f4:2 a4:1 c5:1 | g4:4 | f4:2 e4:1 d4:1 | e4:3 c4:1 | d4:2 c4:2 | b3:4 |',
        cello:  {bass: {pat: '1:4', lo: 36, vel: 0.42}},
        organS: {pad: {n: 3, range: [52, 64], vel: 0.33}},
        harp:   {arp: {pat: '0 1 2 3', step: 1, n: 4, range: [55, 79], vel: 0.3}},
      }},
    A2: {bars: 8, chords: C_A,
      parts: {
        harp:   [{notes: 'mp ' + CAMP, oct: 2}, {arp: {pat: '0 1 2 1', step: 1, n: 3, range: [48, 64], vel: 0.26}}],
        cello:  {bass: {pat: '1:4', lo: 36, vel: 0.4}},
        choir:  {pad: {n: 3, range: [55, 67], vel: 0.3}},
        organS: {pad: {n: 3, range: [52, 64], vel: 0.3}},
        str:    {pad: {n: 3, range: [60, 72], vel: 0.3}},
      }},
    C: {bars: 4, chords: 'F/C | C | Fm/C | C',
      parts: {
        organS: {pad: {n: 3, range: [52, 67], vel: 0.33}},
        harp:   {arp: {pat: '0 r 1 r', step: 1, n: 3, range: [55, 72], vel: 0.28}},
        cello:  'p c3:16',
        bell:   'r:8 pp c4:8',
      }},
  },
  form: ['A', 'B', 'A2', 'C'], loop: 'A',
});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
