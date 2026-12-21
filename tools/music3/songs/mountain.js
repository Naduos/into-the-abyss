/* ===== The Shattered Peaks (Berge, e-Moll äolisch/dorisch) – Erkundung, Kampf, Boss, Boss Phase 3, Lagerfeuer =====
   Klangfarbe: Hardanger-Fiedel (Resonanzsaiten), Kantele/Leier, Lure (archaische Hörner) mit Bergecho, Hornsatz,
   tiefer Männerchor (Bordun in leeren Quinten, Summen, Kriegsgesang), Kehlgesang mit Obertonpfeifen, Wind,
   große Kriegstrommeln/Taiko, Rahmentrommel; für den Boss (Vaelor, Aegis-Koloss) Kristallklänge (Aegis-Schichten),
   Amboss (Zwerge der Tiefe) und ein chromatisch steigender "Strahl" (Annihilation Beam).
   Instrumente mt_*: instruments_mountain.js, Raum 'peaks' (weites Tal, Bergecho).
   Leitmotiv "Abyss" in e: Frage  e b c a | b   Antwort  g f# e d# | e
     explore: 68 BPM 4/4, 56 Takte (~3:18)  I Wind, Kehlgesang, Lurenruf mit Echo | A Fiedel-Thema (Frage/Antwort) über Quint-Bordun
              | A2 Thema im Horn, Fiedel-Gegenstimme, Leier-Achtel | B Hymnus des Männerchors (G-Dur-Weite, Halbschluss H)
              | C Leitmotiv augmentiert im Lurenhorn über Kehlgesang, Antwort in der Fiedel, Neapolitaner F | D Aufstieg (e-dorisch, Cis)
              | E Höhepunkt: Thema in Hörnern + Chor, Fiedel-Diskant, Trommeln 3+3+2 | F Ausklang: Motiv in der Leier -> Loop A
     fight:   126 BPM 4/4, 56 Takte (~1:47)  3+3+2-Ostinato, Kampfthema aus dem Motiv (synkopiert), Halling-Tanz der Fiedel (leichter),
              Kriegsgesang über Neapolitaner, Ruhe-Insel (Herzschlag, Lure mit Motiv, Echo), Thema voll, offene G-Dur-Weite, Schlusshiebe.
     boss:    5/4 (3+3+2+2 Achtel), 138 BPM, 56 Takte (~2:02)  Koloss-Riff (Motiv im Fünfer), phrygischer Chor, Aegis-Abschnitt
              (Kristall-Ostinato, Amboss, umgekehrtes Motiv), "Strahl": chromatisch steigender Bass, Höhepunkt mit augmentiertem Motiv.
     boss3:   gleiche Takte + Tremolo-Streicher, hoher Chor, Kristall-Splitter, Rahmentrommel-16tel, Lurenrufe.
     camp:    56 BPM E-Dur, 28 Takte (~2:00)  Motiv in Dur (e b c# a | b) in der Leier, Fiedel leise, Summen, Wind, Feuer. */
(function(M3){
const once = (bars, beatsPerBar = 4, step = 0.25) => 'X' + '.'.repeat(Math.round(bars * beatsPerBar / step) - 1);

/* ======================= Erkundung ======================= */
const TH_A = 'b4:1.5 e5:.5 f#5:.75 e5:.25 g5:1 | f#5:1.5 e5:.5 d5:2 | e5:1 b4:1 d5:1.5 b4:.5 | a4:3 r:1 | g4:1.5 a4:.5 b4:1 d5:1 | e5:1 d5:1 c5:1.5 b4:.5 | a4:1 g4:1 f#4:1.5 d4:.5 | e4:4 |';
const TH_AH = 'b4:1.5 e5:.5 f#5:1 g5:1 | f#5:1.5 e5:.5 d5:2 | e5:1 b4:1 d5:1.5 b4:.5 | a4:3 r:1 | g4:1.5 a4:.5 b4:1 d5:1 | e5:1 d5:1 c5:1.5 b4:.5 | a4:1 g4:1 f#4:1.5 d4:.5 | e4:4 |';
const CNT_A = 'g5:2 b5:2 | a5:2 f#5:2 | g5:3 e5:1 | e5:2 f#5:2 | d5:2 g5:2 | g5:2 e5:2 | e5:2 d5:1 c5:1 | b4:4 |';
const A_CH = 'Em | D | Em | Am:2 D:2 | G | C | Am:2 D:2 | Em';
M3.defSong('mountain_explore', {
  bpm: 68, meter: 4, room: 'peaks', wet: 0.34, gain: 0.98,
  tracks: {
    wind:   {inst: 'mt_wind', vol: 0.42, rev: 0.2, legato: 1},
    throat: {inst: 'mt_throat', vol: 0.6, rev: 0.45, legato: 1},
    ovt:    {inst: 'mt_overtone', vol: 1.0, pan: 0.25, rev: 0.6, legato: 1},
    hum:    {inst: 'mt_hum', vol: 0.55, rev: 0.5, attack: 0.5, release: 1.2},
    humB:   {inst: 'mt_hum', vol: 0.5, rev: 0.45, attack: 1.0, release: 1.6, legato: 1},
    fid:    {inst: 'mt_hardanger', vol: 0.9, pan: 0.15, rev: 0.45, legato: 1},
    lyre:   {inst: 'mt_lyre', vol: 0.9, pan: -0.28, rev: 0.45},
    lur:    {inst: 'mt_lur', vol: 0.45, pan: -0.3, rev: 0.75, legato: 1},
    lurE:   {inst: 'mt_lur', vol: 0.26, pan: 0.5, rev: 0.95, lp: 1600, legato: 1},
    horns:  {inst: 'horns', vol: 0.55, pan: -0.25, rev: 0.5, legato: 1, attack: 0.12},
    choir:  {inst: 'choir_male_ah', vol: 0.62, rev: 0.55, legato: 1, attack: 0.2},
    choirO: {inst: 'choir_male', vol: 0.52, rev: 0.55, attack: 0.4, release: 1.2},
    cello:  {inst: 'cello', vol: 0.6, pan: -0.15, rev: 0.4, attack: 0.12, release: 0.8},
    str:    {inst: 'strings', vol: 0.38, rev: 0.5, attack: 0.6, release: 1.2},
    drum:   {inst: 'mt_drum', vol: 0.62, rev: 0.4},
    frame:  {inst: 'mt_frame', vol: 1.0, pan: 0.2, rev: 0.35},
    timp:   {inst: 'timp', vol: 0.5, rev: 0.4},
    tam:    {inst: 'tamtam', vol: 0.28, rev: 0.6},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Em | Em | Em', vol: {wind: [0.6, 1]},
      parts: {
        wind:   'mp e4:8 g4:8',
        throat: 'r:4 | p e2:4~ | e2:4~ | e2:4 |',
        humB:   'r:8 pp e2+b2:8',
        ovt:    'r:4 | r:2 pp b4:2 | e5:3 f#5:1 | e5:2 b4:2 |',
        lur:    'r:4 | r:4 | mp e3:1.5 b3:2.5~ | b3:2 e4:2 |',
        lurE:   'r:4 | r:4 | r:2 p e3:1.5 b3:.5~ | b3:2 r:1 e4:1 |',
      }},
    A: {bars: 8, chords: A_CH,
      parts: {
        fid:    'mp ' + TH_A,
        humB:   'pp e2+b2:32',
        hum:    {pad: {n: 3, range: [47, 62], vel: 0.32}},
        lyre:   {arp: {pat: '0 2 1 2', step: 1, n: 3, range: [55, 74], vel: 0.36}},
        wind:   'pp e4:16 d4:16',
      }},
    A2: {bars: 8, chords: A_CH, vol: {horns: 1.5},
      parts: {
        horns:  {notes: 'mp ' + TH_AH, oct: -1, vel: 1.1},
        fid:    'mp ' + CNT_A,
        lyre:   {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [52, 76], vel: 0.3}},
        cello:  {bass: {pat: '1:2 5:2', lo: 36, vel: 0.42}},
        str:    {pad: {n: 3, range: [55, 69], vel: 0.28}},
        humB:   'pp e2+b2:32',
        drum:   {grid: {mt_drum: 'X.......'}, step: 1, vel: 0.45},
      }},
    B: {bars: 8, chords: 'C | G/B | Am | Em | C | G/B | Am:2 D:2 | Bsus4:2 B:2',
      parts: {
        choir:  'mf g3:2 c4:1.5 b3:.5 | d4:3 b3:1 | c4:1.5 b3:.5 a3:2 | b3:3 g3:1 | e4:2 d4:1 c4:1 | d4:2 b3:2 | c4:1.5 b3:.5 a3:1 d4:1 | e4:2 d#4:2 |',
        choirO: {pad: {n: 2, range: [40, 52], vel: 0.42}},
        horns:  {pad: {n: 3, range: [50, 62], vel: 0.32}},
        str:    {pad: {n: 3, range: [62, 76], vel: 0.26}},
        lyre:   {arp: {pat: '0 1 2 1', step: 1, n: 3, range: [57, 76], vel: 0.3}},
        drum:   {grid: {mt_drum: 'X...'}, step: 1, vel: 0.42},
        timp:   'r:28 p b2:4%',
        wind:   'pp g4:32',
      }},
    C: {bars: 8, chords: 'Em | Am/C | Bsus4:2 B:2 | B | C:2 B:2 | Am:2 B:2 | Em | F:2 Em:2', vol: {wind: [0.7, 1.1]},
      parts: {
        lur:    'mf e3:2 b3:2 | c4:3> a3:1 | b3:4~ | b3:2 r:2 | r:4 | r:4 | r:4 | r:4 |',
        lurE:   'r:4 | r:4 | r:4 | r:1 p a3:1 b3:2 | r:4 | r:4 | r:4 | r:4 |',
        fid:    'r:4 | r:4 | r:4 | r:4 | mp g4:2 f#4:2 | e4:3 d#4:1 | e4:4~ | e4:2 r:2 |',
        throat: 'p e2:32',
        ovt:    'r:4 | r:4 | r:4 | r:2 pp b4:2 | r:4 | r:4 | r:2 e5:2~ | e5:2 r:2 |',
        hum:    {pad: {n: 3, range: [43, 57], vel: 0.3}},
        timp:   'pp e2:4% | r:4 | b2:4% | r:4 | r:4 | r:4 | e2:4% | r:4 |',
        tam:    'mp c4:16 r:16',
        wind:   'p e4:8 f4:8 e4:16',
      }},
    D: {bars: 8, chords: 'Em | A | Em | A | G | D | A:2 C:2 | Bsus4:2 B:2', vol: {str: [0.6, 1.1], drum: [0.6, 1]},
      parts: {
        fid:    'mf e5:1 f#5:1 g5:1 b5:1 | a5:2 e5:1 c#5:1 | b4:1.5 d5:.5 e5:1 g5:1 | f#5:2 e5:1 c#5:1 | d5:1.5 e5:.5 g5:1 b5:1 | a5:3 f#5:1 | e5:1 c#5:1 e5:1 g5:1 | f#5:2 e5:1 d#5:1 |',
        lyre:   {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [52, 76], vel: 0.34}},
        cello:  {bass: {pat: '1:4', lo: 36, vel: 0.45}},
        str:    {pad: {n: 3, range: [55, 72], vel: 0.32}},
        horns:  {pad: {n: 2, range: [52, 64], vel: 0.3}},
        drum:   {grid: {mt_drum: 'X.......x.......'}, step: 0.5, vel: 0.5},
        frame:  {grid: {mt_frame: '..o...o...o.o.o.'}, step: 0.5, vel: 0.7, at: 16},
        timp:   'r:28 mp b2:4%',
      }},
    E: {bars: 8, chords: A_CH,
      parts: {
        horns:  {notes: 'f ' + TH_AH, oct: -1},
        choir:  {notes: 'mf ' + TH_AH, oct: -1},
        fid:    'mf ' + CNT_A,
        lyre:   {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [55, 79], vel: 0.32}},
        str:    {pad: {n: 4, range: [55, 74], vel: 0.36}},
        cello:  {bass: {pat: '1:2 5:2', lo: 36, vel: 0.5}},
        humB:   'p e2+b2:32',
        drum:   {grid: {mt_drum: 'X..x..X.'}, step: 0.5, vel: 0.62},
        frame:  {grid: {mt_frame: '..o..o.o'}, step: 0.5, vel: 0.6},
        timp:   {bass: {pat: '1:2 1:2', lo: 40, vel: 0.45}},
        tam:    'mf c4:32',
      }},
    F: {bars: 4, chords: 'Em:2 Am/C:2 | Bsus4:2 B:2 | C:2 B:2 | Em', vol: {hum: [1, 0.6]},
      parts: {
        lyre:   'mp e4:1 b4:1 c5:1.5 a4:.5 | b4:4 | g4:1 f#4:1 e4:1.5 d#4:.5 | e4:4 |',
        hum:    {pad: {n: 3, range: [45, 59], vel: 0.3}},
        throat: 'pp e2:16',
        ovt:    'r:4 | r:4 | r:4 | pp e5:2 b4:2 |',
        wind:   'p e4:16',
      }},
  },
  form: ['I', 'A', 'A2', 'B', 'C', 'D', 'E', 'F'], loop: 'A',
});

/* ======================= Kampf ======================= */
const FT1 = 'e4:.75 b4:.75 c5:1 a4:.5 b4:1 | c5:.75 g4:.75 e4:1 g4:1.5 | a4:.75 e5:.75 c5:1 b4:.5 a4:1 | b4:2 f#4:1 d#4:1 |';
const FT2 = 'e4:.75 b4:.75 c5:1 a4:.5 b4:1 | e5:.75 c5:.75 g5:1 e5:1.5 | f#5:.75 d5:.75 a5:1 f#5:.5 g5:1 | f#5:2 d#5:1 b4:1 |';
const F_A = 'Em | C | Am | B | Em | C | D | B';
const OST = {arp: {pat: '0> 0 1 0> 0 2 0> 1', step: 0.5, n: 3, range: [40, 59], vel: 0.6, rootLow: true}};
const B8 = {bass: {pat: '1:.5', lo: 28, vel: 0.5}};
const DR_A = {grid: {t: 'X.....X.....X...', d: 'X...............', r: '..o...o...o...o.', f: 'o.o.o.o.o.o.o.o.'}, step: 0.25};
const HALL = 'e5:.5 b4:.5 e5:.5 f#5:.5 g5:.5 f#5:.5 e5:.5 b4:.5 | d5:.5 a4:.5 d5:.5 e5:.5 f#5:.5 e5:.5 d5:.5 a4:.5 | e5:.5 g5:.5 b5:.5 g5:.5 a5:.5 g5:.5 f#5:.5 e5:.5 | f#5:1 d5:.5 a4:.5 d5:1 r:1 | e5:.5 c5:.5 e5:.5 g5:.5 f#5:.5 e5:.5 d5:.5 c5:.5 | d5:.5 a4:.5 f#4:.5 a4:.5 d5:.5 e5:.5 f#5:.5 a5:.5 | g5:1 e5:.5 b4:.5 a4:.5 b4:.5 d5:1 | e5:2 r:2 |';
M3.defSong('mountain_fight', {
  bpm: 126, meter: 4, room: 'peaks', wet: 0.24, gain: 0.53,
  tracks: {
    spic:   {inst: 'spic', vol: 0.42, pan: 0.15, rev: 0.28},
    spicB:  {inst: 'spic', vol: 0.5, pan: -0.1, rev: 0.2},
    fid:    {inst: 'mt_hardanger', vol: 1.2, pan: 0.2, rev: 0.35, legato: 0.98},
    horns:  {inst: 'horns', vol: 0.75, pan: -0.22, rev: 0.4, legato: 0.97, attack: 0.03},
    lur:    {inst: 'mt_lur', vol: 0.6, pan: -0.3, rev: 0.6, legato: 1},
    lurE:   {inst: 'mt_lur', vol: 0.28, pan: 0.5, rev: 0.9, lp: 1600, legato: 1},
    choir:  {inst: 'choir_male_ah', vol: 0.7, rev: 0.45, attack: 0.1, legato: 1},
    choirO: {inst: 'choir_male', vol: 0.55, rev: 0.5, attack: 0.3},
    str:    {inst: 'strings', vol: 0.5, pan: 0.1, rev: 0.4, attack: 0.2},
    trem:   {inst: 'strings_trem', vol: 1.0, rev: 0.5, attack: 0.3},
    lyre:   {inst: 'mt_lyre', vol: 0.7, pan: -0.3, rev: 0.35},
    throat: {inst: 'mt_throat', vol: 0.8, rev: 0.35, legato: 1},
    humB:   {inst: 'mt_hum', vol: 0.45, rev: 0.4, attack: 0.6, legato: 1},
    ovt:    {inst: 'mt_overtone', vol: 1.2, pan: 0.25, rev: 0.6, legato: 1},
    wind:   {inst: 'mt_wind', vol: 0.5, rev: 0.2, legato: 1},
    drums:  {kit: {t: 'taiko', r: 'taiko_rim', d: 'mt_drum', f: 'mt_frame'}, vol: 0.88, rev: 0.26},
    timp:   {inst: 'timp', vol: 0.66, rev: 0.3},
    boom:   {inst: 'boom', vol: 0.5, rev: 0.35},
    tam:    {inst: 'tamtam', vol: 0.3, rev: 0.55},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Em | C | B', vol: {spic: [0.3, 1]},
      parts: {
        spic:  OST,
        boom:  'mf c4:8 r:8',
        lur:   'mf e3:1.5 b3:2.5~ | b3:2 r:2 | r:4 | r:4 |',
        lurE:  'r:2 p e3:1.5 b3:.5~ | b3:2 r:2 | r:4 | r:4 |',
        drums: {grid: {d: 'X.......X....... X.......X....... X.....X.....X... X..X..X.X.X.XXXX', t: '................ ................ ................ ........RRRRRRRR'}, step: 0.25},
        horns: 'r:12 mf b2+f#3+b3:1^ r:1 b2+f#3+b3:1^ b2+d#3+f#3+b3:1^',
        timp:  'r:12 mf b2:4%',
      }},
    A: {bars: 8, chords: F_A,
      parts: {
        horns: {notes: 'mf ' + FT1 + ' ' + FT2, oct: -1},
        fid:   'r:4 | r:4 | r:4 | r:4 | mf ' + FT2,
        spic:  OST, spicB: B8,
        str:   {pad: {n: 2, range: [64, 76], vel: 0.3}},
        drums: Object.assign({}, DR_A, {grid: Object.assign({}, DR_A.grid, {d: 'X...............................'})}),
        timp:  {bass: {pat: '1:1 r:1 1:.5 1:.5 r:1', lo: 40, vel: 0.55}},
      }},
    B: {bars: 8, chords: 'Em | D | Em | D | C | D | Em:2 D:2 | Em',
      parts: {
        fid:    'mf ' + HALL,
        throat: 'p e2:32',
        humB:   'p e2+b2:32',
        lyre:   {arp: {pat: '0 1 2 1', step: 0.5, n: 3, range: [52, 67], vel: 0.38}},
        spicB:  {bass: {pat: '1:1 5:1', lo: 28, vel: 0.45, art: 's'}},
        drums:  {grid: {t: 'X.......X.......', r: '....o.......o.o.', f: 'x.o.x.o.x.o.x.oo'}, step: 0.25},
      }},
    C: {bars: 8, chords: 'Am | Am | Em | Em | F | F | B | B',
      parts: {
        choir:  'f a3:1.5 a3:.5 c4:1 b3:1 | a3:4 | g3:1.5 g3:.5 b3:1 a3:1 | g3:4 | a3:1.5 a3:.5 c4:1 d4:1 | c4:4 | b3:1.5 b3:.5 d#4:1 f#4:1 | f#4:2 d#4:2 |',
        choirO: {pad: {n: 2, range: [40, 52], vel: 0.45}},
        horns:  {pad: {n: 3, range: [50, 64], rhythm: '1.5 .5 2', art: 's', vel: 0.55}},
        spic:   {arp: {pat: '0> 1 2 0> 1 2 0> 1', step: 0.5, n: 3, range: [40, 60], vel: 0.6, rootLow: true}}, spicB: B8,
        drums:  {grid: {t: 'X..x....X..x....', d: 'X...............', r: '....X.......X..o'}, step: 0.25},
        boom:   'r:16 mf c4:8 r:8',
        timp:   'f a2:4 | r:4 | e2:4 | r:4 | f2:4 | r:4 | b2:2 b2:2 | b2:4% |',
      }},
    D: {bars: 8, chords: 'Em | Em | C | C | C:2 B:2 | Em | Am | B', vol: {trem: [0.2, 1.1], spic: [0.4, 1]},
      parts: {
        drums:  {grid: {d: 'X..x............', r: '................ ................ ................ ................ ................ ................ ....o...o...o.o. o.o.o.o.RRRRRRRR'}, step: 0.25},
        lur:    'mf e3:1 b3:1 c4:1.5 a3:.5 | b3:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 |',
        lurE:   'r:4 | r:4 | p c4:1.5 a3:.5 b3:2 | r:4 | r:4 | r:4 | r:4 | r:4 |',
        fid:    'r:4 | r:4 | r:4 | r:4 | mp g4:1 f#4:1 e4:1.5 d#4:.5 | e4:4 | r:4 | r:4 |',
        throat: 'pp e2:24 r:8',
        ovt:    'r:4 | r:4 | r:2 pp e5:2 | b4:4 | r:4 | r:4 | r:4 | r:4 |',
        wind:   'p e4:16 g4:16',
        trem:   {pad: {n: 3, range: [64, 76], vel: 0.38}},
        spic:   {arp: {pat: '0 r 1 r 0 r 2 r', step: 0.5, n: 3, range: [45, 60], vel: 0.45}},
        timp:   'r:24 p a2:4% mf b2:4%',
      }},
    E: {bars: 8, chords: F_A,
      parts: {
        horns:  {notes: 'f ' + FT1 + ' ' + FT2, oct: -1},
        choir:  {notes: 'mf ' + FT1 + ' ' + FT2, oct: -1},
        fid:    'mf ' + FT1 + ' ' + FT2,
        str:    {pad: {n: 3, range: [64, 79], vel: 0.36}},
        spic:   OST, spicB: B8,
        drums:  {grid: {t: 'X.....X.....X...', d: 'X.......x.......', r: '..o...o...o...X.', f: 'o.o.o.o.o.o.o.o.'}, step: 0.25},
        timp:   {bass: {pat: '1:1 r:1 1:.5 1:.5 r:1', lo: 40, vel: 0.62}},
        tam:    'mf c4:32',
      }},
    F: {bars: 8, chords: 'C | G | D | Em | C | G | D | D',
      parts: {
        horns:  'f e4:2 g4:2 | d4:3 b3:1 | a3:1.5 d4:.5 f#4:2 | e4:3 b3:1 | c4:2 e4:2 | d4:2 g4:2 | f#4:2 a4:2 | a4:2 f#4:2 |',
        fid:    {arp: {pat: '0 1 2 3 2 1', step: 0.5, n: 4, range: [67, 83], vel: 0.4, cont: true}},
        choirO: {pad: {n: 3, range: [43, 57], vel: 0.42}},
        str:    {pad: {n: 3, range: [55, 69], vel: 0.32}},
        spicB:  {bass: {pat: '1:1 1:.5 1:.5', lo: 28, vel: 0.5}},
        drums:  {grid: {t: 'X.......X.......', d: 'X...............', f: '....x.......x...'}, step: 0.25},
        timp:   'mf c3:4 | g2:4 | d3:4 | e2:4 | c3:4 | g2:4 | d3:2 d3:2 | d3:4% |',
      }},
    G: {bars: 4, chords: 'Em | C | Am:2 F:2 | B',
      parts: {
        horns:  'f e3+g3+b3:.5^ r:1.5 e3+g3+b3:.5^ r:1.5 | e3+g3+c4:.5^ r:1.5 e3+g3+c4:.5^ r:1.5 | e3+a3+c4:.5^ r:1.5 f3+a3+c4:.5^ r:1.5 | f#3+b3+d#4:1^ f#3+b3+d#4:1^ f#3+b3+d#4:2 |',
        choir:  'f e3:.5^ r:1.5 e3:.5^ r:1.5 | g3:.5^ r:1.5 g3:.5^ r:1.5 | a3:.5^ r:1.5 a3:.5^ r:1.5 | b3:1^ b3:1^ b3:2 |',
        spic:   OST, spicB: B8,
        drums:  {grid: {t: 'X.....X.X.....X.', d: 'X.......X.......', r: '....X.......X.X. ....X.......X.X. ....X..X..X.X.X. XXXXRRRRRRRRRRRR'}, step: 0.25},
        timp:   'f e2:1 r:1 e2:1 r:1 | c3:1 r:1 c3:1 r:1 | a2:1 r:1 f2:1 r:1 | b2:4% |',
        boom:   'r:8 mf c4:8',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'D', 'E', 'F', 'G'], loop: 'A',
});

/* ======================= Boss (Vaelor, der Aegis-Koloss) – 5/4 ======================= */
const BR = 'e3:1 b3:1 c4:1.5 a3:.5 b3:1 | b3:2 g3:1 f#3:1 e3:1 | g3:1 e3:1 c4:1.5 b3:.5 g3:1 | f#3:2.5 d#3:1.5 b2:1 | e4:1 b3:1 c4:1.5 a3:.5 b3:1 | g4:1 f#4:1 e4:1.5 d#4:.5 e4:1 | f4:1.5 e4:.5 c4:1 a3:1 c4:1 | b3:2.5 d#4:1 f#4:1.5 |';
const BA = 'Em:2 Am/C:2 Em:1 | Em | C | B | Em:2 Am/C:2 Em:1 | C:1 D:1 B:2 Em:1 | F | B';
const BOST = {arp: {pat: '0> 0 1 0> 0 2 0> 1 0> 2', step: 0.5, n: 3, range: [40, 59], vel: 0.6, rootLow: true}};
const BB8 = {bass: {pat: '1:.5', lo: 28, vel: 0.52}};
const BDR = {grid: {t: 'X..X..X.X.', d: 'X.........', r: '.o..o...o.'}, step: 0.5};
M3.defSong('mountain_boss', {
  bpm: 138, meter: 5, room: 'peaks', wet: 0.26, gain: 0.48,
  tracks: {
    horns:  {inst: 'horns', vol: 0.72, pan: -0.22, rev: 0.4, legato: 0.97, attack: 0.03},
    lur:    {inst: 'mt_lur', vol: 0.62, pan: 0.25, rev: 0.45, legato: 0.97},
    choir:  {inst: 'choir_male_ah', vol: 0.72, rev: 0.45, attack: 0.1, legato: 1},
    choirO: {inst: 'choir_male', vol: 0.55, rev: 0.5, attack: 0.25},
    throat: {inst: 'mt_throat', vol: 0.8, rev: 0.35, legato: 1},
    fid:    {inst: 'mt_hardanger', vol: 1.1, pan: 0.2, rev: 0.35, legato: 0.98},
    spic:   {inst: 'spic', vol: 0.48, pan: 0.15, rev: 0.26},
    spicB:  {inst: 'spic', vol: 0.56, pan: -0.1, rev: 0.2},
    str:    {inst: 'strings', vol: 0.5, rev: 0.4, attack: 0.2},
    trem:   {inst: 'strings_trem', vol: 0.45, rev: 0.45, attack: 0.25},
    cryst:  {inst: 'mt_crystal', vol: 0.75, pan: 0.3, rev: 0.6, poly: 4},
    drums:  {kit: {t: 'taiko', r: 'taiko_rim', d: 'mt_drum', f: 'mt_frame'}, vol: 0.9, rev: 0.26},
    timp:   {inst: 'timp', vol: 0.7, rev: 0.3},
    anvil:  {inst: 'anvil', vol: 0.6, pan: -0.35, rev: 0.45},
    boom:   {inst: 'boom', vol: 0.55, rev: 0.35},
    tam:    {inst: 'tamtam', vol: 0.34, rev: 0.55},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Em | F | B',
      parts: {
        boom:   'f c4:10 r:10',
        throat: 'mp e2:20',
        cryst:  'mp e5:1.5 b4:1.5 f#5:2 | r:5 | r:5 | r:5 |',
        horns:  'r:5 | r:5 | mf f2+c3+f3:2.5^ f2+c3+f3:2.5^ | b2+f#3+b3:1^ b2+f#3+b3:1^ b2+d#3+f#3+b3:3 |',
        drums:  {grid: {d: 'X......... X......... X....X.... X..X..X.X.', t: '.......... .......... .......... ......RRRR'}, step: 0.5},
        timp:   'r:15 mf b2:5%',
      }},
    A: {bars: 8, chords: BA,
      parts: {
        horns:  'f ' + BR,
        lur:    {notes: 'r:5 | r:5 | r:5 | r:5 | f ' + BR.split('|').slice(4).join('|'), oct: -1},
        spic:   BOST, spicB: BB8,
        choirO: {pad: {n: 2, range: [40, 52], vel: 0.42}},
        drums:  Object.assign({}, BDR, {grid: Object.assign({}, BDR.grid, {f: '..........'})}),
        timp:   {bass: {pat: '1:1.5 1:1.5 1:1 1:1', lo: 40, vel: 0.58}},
      }},
    B: {bars: 8, chords: 'Em | F | Em | F | Dm | F | G | B',
      parts: {
        choir:  'f e3:1 e3:1 f3:1.5 e3:.5 d3:1 | f3:2.5 a3:2.5 | g3:1 g3:1 a3:1.5 g3:.5 f3:1 | c4:2.5 a3:2.5 | d3:1 f3:1 a3:1.5 g3:.5 f3:1 | a3:5 | b3:1 g3:1 d4:1.5 c4:.5 b3:1 | b3:2.5 d#4:2.5 |',
        choirO: {pad: {n: 2, range: [40, 52], vel: 0.45}},
        horns:  {pad: {n: 3, range: [50, 64], rhythm: '1.5 1.5 2', art: 's', vel: 0.55}},
        spic:   {arp: {pat: '0> 1 2 0> 1 2 0> 1 0> 2', step: 0.5, n: 3, range: [40, 60], vel: 0.6, rootLow: true}}, spicB: BB8,
        drums:  {grid: {t: 'X..X..X.X.', d: 'X.........', r: '...o..X...'}, step: 0.5},
        anvil:  {grid: {anvil: 'X...................'}, step: 0.5, vel: 0.55},
        timp:   'f e2:5 | f2:5 | e2:5 | f2:5 | d2:5 | f2:5 | g2:5 | b2:5% |',
      }},
    A2: {bars: 8, chords: BA,
      parts: {
        fid:    'f ' + M3.transpose(BR, 12),
        horns:  {pad: {n: 3, range: [48, 62], rhythm: '1.5 1.5 1 1', art: 'm', vel: 0.55}},
        lur:    {notes: 'f ' + BR, oct: -1},
        choirO: {pad: {n: 2, range: [40, 52], vel: 0.45}},
        spic:   {arp: {pat: '0> 2 1 0> 2 1 0> 2 0> 1', step: 0.5, n: 3, range: [40, 60], vel: 0.6, rootLow: true}}, spicB: BB8,
        drums:  {grid: {t: 'X..X..X.X.', d: 'X.........', r: '.o..o..oX.', f: 'o.o.o.o.o.'}, step: 0.5},
        timp:   {bass: {pat: '1:1.5 1:1.5 1:1 1:1', lo: 40, vel: 0.55}},
      }},
    C: {bars: 8, chords: 'Em | Em | C | C | Em | Em | F | F',
      parts: {
        cryst:  {arp: {pat: '0 2 1 2 0+', step: 1, n: 3, range: [64, 79], vel: 0.42}},
        horns:  'p e4:1 b3:1 a#3:1.5 c#4:.5 b3:1 | r:5 | r:5 | r:5 | e4:1 b3:1 a#3:1.5 c#4:.5 b3:1 | r:5 | f4:1 c4:1 b3:1.5 d4:.5 c4:1 | r:5 |',
        throat: 'p e2:40',
        choirO: {pad: {n: 2, range: [40, 52], vel: 0.36}},
        spic:   {arp: {pat: '0 r 1 r 0 r 2 r 1 r', step: 0.5, n: 3, range: [45, 60], vel: 0.45}},
        drums:  {grid: {d: 'X.........', r: '....o...o.'}, step: 0.5},
        anvil:  {grid: {anvil: 'X.........'}, step: 0.5, vel: 0.45},
        timp:   'p e2:5 | r:5 | c3:5 | r:5 | e2:5 | r:5 | f2:5 | f2:5% |',
      }},
    D: {bars: 8, chords: 'Em | F | D/F# | G | E/G# | Am | A#dim | B', vol: {trem: [0.4, 1.15], drums: [0.75, 1]},
      parts: {
        horns:  'mf b3:5 | c4:5 | d4:5 | d4:5 | f e4:5 | e4:5 | ff e4:5 | d#4:5 |',
        lur:    {notes: 'mf b3:5 | c4:5 | d4:5 | d4:5 | f e4:5 | e4:5 | ff e4:5 | d#4:5 |', oct: -1},
        trem:   {pad: {n: 3, range: [60, 76], vel: 0.42}},
        choir:  {pad: {n: 3, range: [48, 62], vel: 0.5}},
        spicB:  B8,
        spic:   BOST,
        drums:  {grid: {d: 'X......... X......... X....X.... X....X.... X..X..X.X. X..X..X.X. X.X.X.X.X. RRRRRRRRRR', t: '.......... .......... .......... .......... X..X..X.X. X..X..X.X. XXXXXXXXXX XXXXXXXXXX'}, step: 0.5},
        timp:   'mp e2:5 | f2:5 | f#2:5 | g2:5 | g#2:5 | a2:5 | a#2:5 | b2:5% |',
      }},
    E: {bars: 8, chords: 'Em | Am/C | Bsus4:2.5 B:2.5 | F | C:2.5 B:2.5 | Am:2.5 B:2.5 | Em | B',
      parts: {
        choir:  'ff e3:2.5 b3:2.5 | c4:3.5> a3:1.5 | b3:5 | c4:5 | g3:2.5 f#3:2.5 | e3:3.5 d#3:1.5 | e3:5 | f#3:2.5 d#3:2.5 |',
        horns:  'ff e4:2.5 b4:2.5 | c5:3.5> a4:1.5 | b4:5 | c5:5 | g4:2.5 f#4:2.5 | e4:3.5 d#4:1.5 | e4:5 | f#4:2.5 d#4:2.5 |',
        lur:    {notes: 'f e3:2.5 b3:2.5 | c4:3.5 a3:1.5 | b3:5 | c4:5 | g3:2.5 f#3:2.5 | e3:3.5 d#3:1.5 | e3:5 | f#3:2.5 d#3:2.5 |', oct: -1},
        str:    {pad: {n: 3, range: [64, 79], vel: 0.42}},
        spic:   BOST, spicB: BB8,
        drums:  {grid: {t: 'X..X..X.X.', d: 'X....X....', r: '.o..o..oX.', f: 'o.o.o.o.o.'}, step: 0.5},
        boom:   'f c4:15 c4:5 r:20',
        tam:    'mf c4:40',
        timp:   {bass: {pat: '1:1.5 1:1.5 1:1 1:1', lo: 40, vel: 0.66}},
      }},
    F: {bars: 4, chords: 'Em | Em | F | B',
      parts: {
        horns:  'f e3+b3+e4:1^ r:.5 e3+b3+e4:1^ r:.5 e3+b3+e4:1^ r:1 | r:5 | f3+c4+f4:1^ r:.5 f3+c4+f4:1^ r:.5 f3+c4+f4:1^ r:1 | b2+f#3+b3:1^ b2+f#3+b3:1^ b2+d#3+f#3+b3:3 |',
        cryst:  'r:5 | mf e5:1 b4:1 f#5:3 | r:5 | r:5 |',
        spic:   BOST, spicB: BB8,
        drums:  {grid: {t: 'X.X.X..... .......... X.X.X..... X..X..X.X.', d: 'X......... X......... X......... X.X.XRRRRR'}, step: 0.5},
        timp:   'f e2:5 | r:5 | f2:5 | b2:5% |',
        boom:   'f c4:5 r:5 c4:5 r:5',
      }},
  },
  form: ['I', 'A', 'B', 'A2', 'C', 'D', 'E', 'F'], loop: 'A',
});
/* Phase 3: gleiche Takte, mehr Schichten (taktgleicher Wechsel über song.link) */
M3.layer('mountain_boss', 'mountain_boss3', {
  song: {gain: 0.47},
  tracks: {
    trem3:  {inst: 'strings_trem', vol: 0.34, rev: 0.45, attack: 0.15},
    choirH: {inst: 'choir_male_ah', vol: 0.4, rev: 0.55, attack: 0.25},
    cryst3: {inst: 'mt_crystal', vol: 0.5, pan: -0.3, rev: 0.6, poly: 3},
    drums3: {kit: {f: 'mt_frame', r: 'taiko_rim'}, vol: 0.9, rev: 0.22, pan: 0.05},
    lur3:   {inst: 'mt_lur', vol: 0.34, pan: -0.45, rev: 0.8, legato: 1},
  },
  parts: {'*': (k, sec) => ({
    trem3:  {pad: {n: 3, range: [69, 83], vel: 0.4}},
    choirH: k === 'I' || k === 'C' ? null : {pad: {n: 3, range: [57, 68], vel: 0.42}},
    cryst3: k === 'I' ? null : {arp: {pat: '0 2 1 0+ 2', step: 1, n: 3, range: [67, 81], vel: 0.32}},
    drums3: k === 'C' ? {grid: {f: 'o.o.o.o.o.o.o.o.o.oo'}, step: 0.25, vel: 0.7} : {grid: {f: 'x.o.x.o.x.o.x.o.x.oo', r: 'o.......o.......o...'}, step: 0.25, vel: 0.6},
    lur3:   {notes: 'mf e3:2.5 b3:2.5 r:15', rep: Math.max(1, sec.bars / 4)},
  })},
});

/* ======================= Lagerfeuer ======================= */
const CAMP = 'e4:1 b4:1 c#5:1.5 a4:.5 | b4:4 | g#4:1 f#4:1 e4:1.5 d#4:.5 | e4:4 | g#4:1 b4:1 e5:1.5 d#5:.5 | c#5:2 e5:1 c#5:1 | a4:2 f#4:1 d#4:1 | e4:4 |';
const C_A = 'E:2 A/C#:2 | B | C#m:2 B:2 | E | E/G# | A | F#m7:2 B:2 | E';
M3.defSong('mountain_camp', {
  bpm: 56, meter: 4, room: 'peaks', wet: 0.36, gain: 1.4,
  tracks: {
    lyre:   {inst: 'mt_lyre', vol: 0.95, pan: -0.15, rev: 0.45},
    lyreA:  {inst: 'mt_lyre', vol: 0.75, pan: 0.3, rev: 0.5},
    fid:    {inst: 'mt_hardanger', vol: 0.62, pan: 0.2, rev: 0.5, legato: 1, attack: 0.1},
    cello:  {inst: 'cello', vol: 0.72, pan: -0.2, rev: 0.45, legato: 1, attack: 0.1},
    hum:    {inst: 'mt_hum', vol: 0.36, rev: 0.55, attack: 0.7, release: 1.5},
    humB:   {inst: 'mt_hum', vol: 0.42, rev: 0.5, attack: 1.2, release: 2, legato: 1},
    throat: {inst: 'mt_throat', vol: 0.45, rev: 0.5, legato: 1},
    ovt:    {inst: 'mt_overtone', vol: 0.8, pan: 0.25, rev: 0.65, legato: 1},
    wind:   {inst: 'mt_wind', vol: 0.3, rev: 0.2, legato: 1},
    fire:   {inst: 'mt_fire', vol: 1.0, pan: -0.1, rev: 0.12},
  },
  sections: {
    A: {bars: 8, chords: C_A,
      parts: {
        lyre:   'mp ' + CAMP,
        hum:    {pad: {n: 3, range: [47, 61], vel: 0.32}},
        humB:   'pp e2+b2:32',
        wind:   'pp d4:32',
        fire:   {grid: {mt_fire: '.x..o.x.'}, step: 1, vel: 0.8},
      }},
    B: {bars: 8, chords: 'C#m | A | E | B | C#m | A | F#m:2 B:2 | E',
      parts: {
        fid:    'mp c#5:2 e5:1 g#5:1 | a5:2 e5:2 | g#5:1.5 f#5:.5 e5:1 b4:1 | d#5:3 b4:1 | e5:1 c#5:1 g#4:1.5 b4:.5 | a4:2 c#5:1 e5:1 | f#5:1.5 e5:.5 d#5:2 | e5:4 |',
        lyreA:  {arp: {pat: '0 1 2 1', step: 1, n: 3, range: [52, 69], vel: 0.32}},
        hum:    {pad: {n: 3, range: [45, 59], vel: 0.3}},
        cello:  {bass: {pat: '1:4', lo: 36, vel: 0.34}},
        fire:   {grid: {mt_fire: 'x...o...'}, step: 1, vel: 0.8},
      }},
    A2: {bars: 8, chords: C_A,
      parts: {
        cello:  {notes: 'mp ' + CAMP, oct: -1},
        lyreA:  {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [57, 76], vel: 0.26}},
        fid:    'p g#5:4 | f#5:4 | e5:2 d#5:2 | e5:4 | e5:4 | e5:4 | c#5:2 b4:2 | b4:4 |',
        humB:   'pp e2+b2:32',
        wind:   'pp e4:32',
        fire:   {grid: {mt_fire: 'x.o.x...'}, step: 1, vel: 0.8},
      }},
    C: {bars: 4, chords: 'E | A/E | E | E', vol: {wind: [1, 0.7]},
      parts: {
        throat: 'pp e2:16',
        ovt:    'r:2 pp b4:2 | e5:3 g#5:1 | e5:2 b4:2 | r:4 |',
        lyreA:  {arp: {pat: '0 r 1 r', step: 1, n: 3, range: [56, 71], vel: 0.24}},
        lyre:   'r:12 r:2 pp b3:1 d#4:1',
        humB:   'pp e2+b2:16',
        wind:   'pp d4:16',
        fire:   {grid: {mt_fire: 'x...x...'}, step: 1, vel: 0.85},
      }},
  },
  form: ['A', 'B', 'A2', 'C'], loop: 'A',
});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
