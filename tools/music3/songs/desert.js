/* ===== The Scorching Sands (Wüste, E-Hijaz) – Erkundung, Kampf, Boss (Khepri), Boss Phase 3, Lagerfeuer =====
   Grundton E für alle Rollen. Maqam-Farben: Hijaz auf E (E F G# A B C D), Kurd auf E (E F G A B C D) für die dunklen
   Stellen, Hijaz auf A (A Bb C# D E F G) als Ausweichung in den Samai-Teilen. Bordun (Orgelpunkt) statt Funktionsharmonik,
   Akkorde nur als leise Streicher-/Chorfarbe. Klang: Oud (Risha), Kanun (Tremolo über '%'), Ney, Streicher-Unisono mit Cello,
   Männerchor (Summen), Darbuka/Riq/Bendir/tiefe Rahmentrommel, Hitze-Flirren (mirage), Nachtwind, Feuer.
   Leitmotiv "Abyss" als Hijaz-Variante:  Frage  e b c a | b    Antwort (Hijaz, große Terz + kleine Sekunde)  g# f e d | e
     explore: 84 BPM, 4/4 mit Samai-Teilen in 10/8 (3+2+2+3), ~3:05  I Wind+Ney-Ruf | A Thema (Oud) | A' Ney + Oud-Heterophonie
              | B Samai: Streicher-Unisono, Ausweichung nach A-Hijaz, dann Motiv | C Taqsim (Oud solo, Kurd -> Hijaz, Kanun antwortet)
              | D Aufbau: Motiv augmentiert in Streichern + Männerchor über F (bII) | B2 Samai mit Ney | A2 Tutti, verziert | E Ausklang
     fight:   116 BPM, 4/4 + 7/8-Teil, ~1:55  Saidi/Maqsum, Oud-Ostinato, synkopiertes Motiv im Streicher-Unisono, 7/8 Dialog
              Oud/Ney, Ruhe-Insel (Ney über Herzschlag-Bendir), Aufbau mit Kanun-Tremolo, Tutti mit Chor, Wende über F.
     boss:    9/8 Aksak (2+2+2+3), 132 BPM, ~1:54  Khepri: Sonne + Skarabäen. Sonnenaufgangs-Schwellungen (Streicher/Chor/Tamtam),
              "Skarabäen-Schwarm" (Ka/Riq-Klicken, Kanun-Tremolo-Ostinato), Umkehrung des Motivs (Ney), Höhepunkt im Chor.
     boss3:   gleiche Takte + Tremolo-Streicher hoch, Chor "ah", Riq-16tel, tiefe Schläge, Hitze-Flirren.
     camp:    60 BPM, E-Dur mit Hijaz-Schatten (F), ~2:00  Motiv in Dur (e b c# a | b), Oud gezupft, Ney, Kanun, Wind, Feuer. */
(function(M3){
const once = (bars, beatsPerBar = 4, step = 0.25) => 'X' + '.'.repeat(Math.round(bars * beatsPerBar / step) - 1);
const rest = (bars, m = 4) => Array(bars).fill('r:' + m).join(' | ') + ' |';
const KIT = {d: 'darb_doum', t: 'darb_tek', k: 'darb_ka', r: 'riq', s: 'riq_s'};
const LOW = {b: 'bendir', l: 'tar_low', f: 'frame'};

/* ---------------- Erkundung ---------------- */
// Thema (Hijaz auf E): Frage endet auf F (bII, offen), Antwort fällt über g# f in den Grundton
const THEME = 'e4:1.5 f4:.5 g#4:1 a4:1 | b4:2 a4:.5 g#4:.5 f4:.5 g#4:.5 | a4:1.5 g#4:.5 f4:1 e4:1 | f4:3 r:1 | e4:.5 f4:.5 g#4:.5 a4:.5 b4:1 c5:1 | d5:1.5 c5:.5 b4:1 a4:1 | g#4:1 a4:.5 g#4:.5 f4:1.5 g#4:.5 | e4:4 |';
// gleiche Linie, verziert (Vorschläge, Umspielungen, Tremolo auf langen Tönen) – Heterophonie
const THEME_ORN = 'e4:1 f4:.25 e4:.25 f4:.5 g#4:1 a4:1 | b4:1.5% c5:.25 b4:.25 a4:.5 g#4:.5 f4:.5 g#4:.5 | a4:1 b4:.25 a4:.25 g#4:.5 f4:.5 e4:.5 f4:.5 e4:.5 | f4:2.5% g#4:.25 f4:.25 e4:1 | e4:.25 f4:.25 g#4:.5 a4:.5 b4:.25 a4:.25 b4:1 c5:1 | d5:1% e5:.25 d5:.25 c5:.5 b4:1 a4:1 | g#4:.5 b4:.5 a4:.5 g#4:.5 f4:1 g#4:.25 f4:.25 e4:.5 | e4:3% r:1 |';
const A_CH = 'E | E | Dm:2 E:2 | F | E:2 Am:2 | Dm:2 Am:2 | E:2 Dm:2 | E';
// Samai (10/8 = 5 Viertel, 3+2+2+3 Achtel): A-Hijaz, dann das Motiv in E
const SAMAI = 'a3:1.5 bb3:1 c#4:1.5 d4:1 | e4:2 f4:.5 e4:.5 d4:1 c#4:1 | d4:1.5 c#4:1 bb3:1.5 a3:1 | bb3:3 a3:2 | e4:1.5 b4:1 c5:1.5 a4:1 | b4:5 | g#4:1.5 f4:1 e4:1.5 d4:1 | e4:5 |';
const SAMAI_ORN = 'a4:1.5 bb4:.5 a4:.5 c#5:1.5 d5:1 | e5:1.5% f5:.25 e5:.25 f5:.5 e5:.5 d5:1 c#5:1 | d5:1 e5:.25 d5:.25 c#5:1 bb4:1.5 a4:1 | bb4:2.5% c#5:.5 a4:2 | e4:1.5 b4:1 c5:1 d5:.25 c5:.25 a4:1 | b4:3.5% c5:.5 b4:1 | g#4:1.5 f4:1 e4:1 f4:.25 e4:.25 d4:1 | e4:4% r:1 |';
const SAM_CH = 'A | Dm:3 A:2 | Gm:3 A:2 | Bb:3 A:2 | Am | E | E:3 Dm:2 | E';
const SAM_GRID = {d: 'X....xX...', t: '...x...x..', k: '.o..o...oo', s: '..o..o..o.'};
const MAQ = {d: 'X.......X.......', t: '..x...x.....x...', k: '....o.....o...o.'};
const MAQ_S = {s: '..o...o...o...o.', r: 'x...............'};

M3.defSong('desert_explore', {
  bpm: 84, meter: 4, room: 'open', wet: 0.3, gain: 1.0,
  tracks: {
    oud:    {inst: 'oud_d', vol: 0.95, pan: -0.18, rev: 0.32},
    oud2:   {inst: 'oud_d', vol: 0.55, pan: 0.25, rev: 0.3},
    ney:    {inst: 'ney_d', vol: 0.85, pan: 0.12, rev: 0.45, legato: 1, attack: 0.08},
    kanun:  {inst: 'kanun_d', vol: 1.1, pan: 0.32, rev: 0.38},
    vln:    {inst: 'strings', vol: 0.62, pan: 0.15, rev: 0.4, legato: 1, attack: 0.08},
    vc:     {inst: 'cello', vol: 0.62, pan: -0.15, rev: 0.38, legato: 1, attack: 0.08},
    str:    {inst: 'strings', vol: 0.3, rev: 0.5, attack: 0.7, release: 1.2},
    choir:  {inst: 'choir_male', vol: 0.5, rev: 0.55, attack: 0.5, release: 1.2},
    bord:   {inst: 'bordun', vol: 0.42, rev: 0.4},
    mir:    {inst: 'mirage', vol: 0.34, pan: 0.1, rev: 0.6},
    wind:   {inst: 'wind_d', vol: 0.42, rev: 0.4},
    perc:   {kit: KIT, vol: 0.72, pan: 0.05, rev: 0.22},
    low:    {kit: LOW, vol: 0.85, rev: 0.25},
    tam:    {inst: 'tamtam', vol: 0.22, rev: 0.6},
  },
  sections: {
    I: {bars: 4, chords: 'E | E | Dm/E | E', vol: {bord: [0.3, 1], wind: [1, 0.5]},
      parts: {
        wind: 'pp e4:16',
        bord: 'p e1+e2:16',
        mir:  {pad: {n: 2, range: [71, 83], vel: 0.32}},
        ney:  'r:2 mp e5:2~ | e5:1 f5:.5 e5:.5 d5:1 c5:1 | b4:3.5 c5:.25 b4:.25 | a4:1 g#4:1 f4:1 e4:1 |',
        kanun:'r:4 | r:4 | r:4 | r:3 p e4:.25 f4:.25 g#4:.25 a4:.25 |',
        low:  {grid: {b: '................................................X...............'}, step: 0.25, vel: 0.6},
      }},
    A: {bars: 8, chords: A_CH,
      parts: {
        oud:  {notes: 'mf ' + THEME, oct: -1},
        bord: 'p e1+e2:32',
        str:  {pad: {n: 2, range: [52, 64], vel: 0.32}},
        perc: {grid: Object.assign({}, MAQ, {k: '....o.........o.'}), step: 0.25, vel: 0.55},
        low:  {grid: {b: 'x...............'}, step: 0.25, vel: 0.55},
        kanun:'r:4 | r:4 | r:4 | r:2 p f5:.25 e5:.25 d5:.25 c5:.25 b4:.5 a4:.5 | r:4 | r:4 | r:4 | r:2 p e5:.5 b4:.5 g#4:.5 e4:.5 |',
      }},
    A1: {bars: 8, chords: A_CH,
      parts: {
        ney:  'mf ' + THEME,
        oud:  {notes: 'mp ' + THEME_ORN, oct: -1},
        bord: 'p e1+e2:32',
        str:  {pad: {n: 3, range: [52, 67], vel: 0.32}},
        kanun:{arp: {pat: '0 1 2 1 0 1 2 1', step: 0.5, n: 3, range: [64, 79], vel: 0.3}},
        perc: {grid: Object.assign({}, MAQ, MAQ_S), step: 0.25, vel: 0.6},
        low:  {grid: {b: 'x.......x.......'}, step: 0.25, vel: 0.5},
      }},
    B: {bars: 8, meter: 5, chords: SAM_CH,
      parts: {
        vln:  {notes: 'mf ' + SAMAI},
        vc:   {notes: 'mf ' + SAMAI, oct: -1},
        oud:  {arp: {pat: '0> 1 2 0> 1 0> 1 2 1 0', step: 0.5, n: 3, range: [52, 67], vel: 0.42}},
        bord: 'p a1+a2:20 e1+e2:20',
        choir:{pad: {n: 2, range: [45, 57], vel: 0.32}},
        perc: {grid: SAM_GRID, step: 0.5, vel: 0.6},
        low:  {grid: {b: 'x.........', f: '.....x....'}, step: 0.5, vel: 0.5},
        tam:  'r:20 p e3:20',
      }},
    C: {bars: 8, chords: 'E | E | E | E | E | E | E | E',
      parts: {
        oud:  'mf e3:1/3 f3:1/3 g3:1/3 a3:2.5% g3:.5 | f3:.25 g3:.25 f3:.5 e3:3 | r:.5 b3:.5 c4:1/3 b3:1/3 a3:1/3 b3:2% | c4:.5 d4:.5 e4:1.5 d4:.25 c4:.25 b3:.5 a3:.5 | g3:.5 a3:.5 b3:.5 c4:.5 b3:.25 a3:.25 g3:.5 f3:1 | e3:3% r:1 | e3:.25 f3:.25 g#3:.5 a3:.5 b3:.5 c4:.5 b3:.5 a3:.25 g#3:.25 a3:.5 | g#3:1 f3:1 e3:2% |',
        kanun:'r:4 | r:2.5 p e5:.25 d5:.25 c5:.5 b4:.5 | r:4 | r:4 | r:4 | r:3 mp g4:.25 a4:.25 b4:.25 c5:.25 | r:4 | r:3 p b4:.25 a4:.25 g#4:.25 f4:.25 |',
        bord: 'p e1+e2:32',
        mir:  {notes: 'pp e5+b5:32', vel: 0.8},
        wind: 'pp e4:32',
      }},
    D: {bars: 8, chords: 'Am | F | E | E | E:2 Dm:2 | Dm:3 E7:1 | E | E', vol: {vln: [0.6, 1], choir: [0.5, 1.1], kanun: [0.6, 1]},
      parts: {
        vln:   'mf e4:2 b4:2 | c5:3 a4:1 | b4:4~ | b4:4 | g#4:2 f4:2 | e4:3 d4:1 | e4:4~ | e4:4 |',
        vc:    {notes: 'mf e4:2 b4:2 | c5:3 a4:1 | b4:4~ | b4:4 | g#4:2 f4:2 | e4:3 d4:1 | e4:4~ | e4:4 |', oct: -1},
        choir: {pad: {n: 3, range: [43, 60], vel: 0.42}},
        oud:   {notes: 'mp e3:.5 e3:.5 f3:.5 e3:.5 g#3:.5 e3:.5 f3:.5 e3:.5 |', rep: 8},
        kanun: {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [64, 81], vel: 0.32}},
        ney:   'r:4 | r:4 | r:2 mp b4:.5 c5:.5 d5:1 | c5:1 b4:1 a4:1 g#4:1 | r:4 | r:4 | r:2 e5:.5 f5:.5 e5:.5 d5:.5 | c5:1 b4:1 g#4:1 e4:1 |',
        bord:  'p e1+e2:32',
        perc:  {grid: {d: 'X.....X.X.......', t: '..x.........x...', k: '....o.o...o.o.oo', s: '..o...o...o...o.'}, step: 0.25, vel: 0.62},
        low:   {grid: {l: 'X...............................', b: '........x.......x.......x.......'}, step: 0.25, vel: 0.6},
        tam:   'r:16 mp e3:16',
      }},
    B2: {bars: 8, meter: 5, chords: SAM_CH,
      parts: {
        ney:  {notes: 'mf ' + SAMAI_ORN, oct: -1},
        oud:  {notes: 'mp ' + SAMAI, oct: -1},
        str:  {pad: {n: 3, range: [52, 67], vel: 0.32}},
        kanun:{arp: {pat: '0> 1 2 1 0 1 2 1 0 1', step: 0.5, n: 3, range: [64, 79], vel: 0.3}},
        bord: 'p a1+a2:20 e1+e2:20',
        perc: {grid: SAM_GRID, step: 0.5, vel: 0.62},
        low:  {grid: {b: 'x.........', f: '.....x....'}, step: 0.5, vel: 0.5},
      }},
    A2: {bars: 8, chords: A_CH,
      parts: {
        oud:  {notes: 'mf ' + THEME_ORN, oct: -1},
        ney:  'mf ' + THEME,
        vln:  {notes: 'mp ' + THEME, oct: -1},
        vc:   {notes: 'mp ' + THEME, oct: -1},
        oud2: {notes: 'mp e3:.5 e3:.5 f3:.5 e3:.5 g#3:.5 e3:.5 f3:.5 e3:.5 |', rep: 8, oct: -1},
        kanun:{arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [64, 81], vel: 0.3}},
        choir:{pad: {n: 2, range: [45, 57], vel: 0.3}},
        bord: 'p e1+e2:32',
        perc: {grid: {d: 'X.......X.......', t: '..x...x.....x...', k: '....o.o...o...oo', s: '..o...o...o...o.', r: 'x.......x.......'}, step: 0.25, vel: 0.62},
        low:  {grid: {b: 'x.......x.......', l: once(4)}, step: 0.25, vel: 0.55},
      }},
    E: {bars: 4, chords: 'E | Dm/E | E | E', vol: {bord: [1, 0.6]},
      parts: {
        ney:  'mp e4:1 b4:1 c5:1.5 a4:.5 | b4:4 | p g#4:1 f4:1 e4:1.5 d4:.5 | e4:4 |',
        kanun:{arp: {pat: '0 r 1 r 2 r 1 r', step: 0.5, n: 3, range: [64, 76], vel: 0.26}},
        bord: 'p e1+e2:16',
        mir:  {pad: {n: 2, range: [71, 83], vel: 0.3}},
        wind: 'pp e4:16',
        low:  {grid: {b: 'x...............'}, step: 0.25, vel: 0.45},
      }},
  },
  form: ['I', 'A', 'A1', 'B', 'C', 'D', 'B2', 'A2', 'E'], loop: 'A',
});

/* ---------------- Kampf ---------------- */
const FT1 = 'e4:.75 b4:.75 c5:1 a4:.5 b4:1 | c5:.75 a4:.75 f4:1 g#4:1.5 | a4:.75 e5:.75 d5:1 c5:.5 b4:1 | c5:1 b4:1 a4:1 g#4:1 |';
const FT2 = 'g#4:.75 f4:.75 e4:1 d4:.5 e4:1 | f4:.75 g#4:.75 a4:1 b4:1.5 | c5:.75 b4:.75 a4:1 g#4:.5 f4:1 | e4:4 |';
const F_A = 'Am | F:2 E:2 | Am:2 Dm:2 | E | E | Dm:2 E:2 | Am:2 E:2 | E';
const RIFF = {notes: 'e3:.5 e3:.25 e3:.25 f3:.5 e3:.5 g#3:.5 e3:.5 f3:.25 e3:.25 d3:.5 |'};   // Oud-Ostinato
const SAIDI = {d: 'X.....X.X.......', t: '..X.........X...', k: '.o..o.....o.o.oo', s: 'o.o.o.o.o.o.o.o.'};
const F_LOW = {l: 'X.......x.......', b: '....x.......x...'};
M3.defSong('desert_fight', {
  bpm: 116, meter: 4, room: 'open', wet: 0.24, gain: 0.7,
  tracks: {
    vln:   {inst: 'strings', vol: 0.66, pan: 0.15, rev: 0.32, legato: 0.97, attack: 0.04},
    vc:    {inst: 'cello', vol: 0.66, pan: -0.15, rev: 0.3, legato: 0.97, attack: 0.05},
    trem:  {inst: 'strings_trem', vol: 0.36, rev: 0.45, attack: 0.3},
    oud:   {inst: 'oud_d', vol: 0.9, pan: -0.25, rev: 0.25},
    riff:  {inst: 'oud_d', vol: 0.55, pan: -0.3, rev: 0.22},
    ney:   {inst: 'ney_d', vol: 1.1, pan: 0.15, rev: 0.4, legato: 1},
    kanun: {inst: 'kanun_d', vol: 1.1, pan: 0.32, rev: 0.3},
    choir: {inst: 'choir_male_ah', vol: 0.6, rev: 0.45, legato: 1, attack: 0.12},
    hum:   {inst: 'choir_male', vol: 0.45, rev: 0.5, attack: 0.4},
    bord:  {inst: 'bordun', vol: 0.34, rev: 0.35},
    mir:   {inst: 'mirage', vol: 0.34, rev: 0.6},
    perc:  {kit: KIT, vol: 0.95, rev: 0.2},
    low:   {kit: LOW, vol: 0.9, rev: 0.22},
    tam:   {inst: 'tamtam', vol: 0.26, rev: 0.55},
  },
  sections: {
    I: {bars: 4, chords: 'E | E | F | E', vol: {trem: [0.3, 1]},
      parts: {
        trem: {pad: {n: 2, range: [52, 64], vel: 0.45}},
        bord: 'mp e1+e2:16',
        riff: {notes: 'r:4 | r:4 | mf ' + RIFF.notes + ' ' + RIFF.notes},
        perc: {grid: {d: 'X...............X...............X.....X.X.......X.X.X.X.XXXXXXXX', t: '..........................................X...............', k: '................................................oooooooo........'}, step: 0.25, vel: 0.7},
        low:  {grid: {l: 'X...............X...............X.......X.......X...X...X.X.X.X.'}, step: 0.25, vel: 0.7},
      }},
    A: {bars: 8, chords: F_A,
      parts: {
        vln:  'mf ' + FT1 + ' ' + FT2,
        vc:   {notes: 'mf ' + FT1 + ' ' + FT2, oct: -1},
        riff: Object.assign({rep: 8}, RIFF),
        bord: 'p e2:32',
        kanun:'r:4 | r:4 | r:4 | r:3 mp e5:1% | r:4 | r:4 | r:4 | r:2 b4:.25 c5:.25 b4:.25 a4:.25 g#4:.25 f4:.25 e4:.5 |',
        perc: {grid: SAIDI, step: 0.25, vel: 0.68},
        low:  {grid: F_LOW, step: 0.25, vel: 0.65},
      }},
    B: {bars: 8, meter: 3.5, chords: 'Am | E | E:2 Dm:1.5 | E | F | E | Am:2 Dm:1.5 | E',
      parts: {
        oud:  'mf e4:1 b4:1 c5:1.5 | a4:1 b4:2.5 | g#4:1 f4:1 e4:1.5 | d4:1 e4:2.5 | ' + rest(4, 3.5),
        ney:  rest(4, 3.5) + ' mf f5:1 e5:1 d5:1.5 | c5:1 b4:2.5 | c5:1 b4:1 a4:1 g#4:.5 | a4:1 g#4:1 f4:.5 e4:1 |',
        kanun:{arp: {pat: '0> 1 0> 1 0> 1 2', step: 0.5, n: 3, range: [57, 72], vel: 0.38}},
        vc:   {bass: {pat: '1:1 1:1 5:1.5', lo: 40, vel: 0.5}},
        hum:  {pad: {n: 2, range: [45, 57], vel: 0.35}},
        bord: 'p e2:28',
        perc: {grid: {d: 'X...x..', t: '..X...x', k: '.o.o.o.', s: 'ooooooo'}, step: 0.5, vel: 0.62},
        low:  {grid: {b: 'X......', l: '....x..'}, step: 0.5, vel: 0.55},
      }},
    A2: {bars: 8, chords: F_A,
      parts: {
        ney:  'mf ' + FT1 + ' ' + FT2,
        oud:  {notes: 'mf ' + FT1 + ' ' + FT2, oct: -1},
        vln:  {pad: {n: 3, range: [55, 69], rhythm: '1.5 1.5 1', art: 'm', vel: 0.42}},
        vc:   {bass: {pat: '1:.75 1:.75 1:.5 5:1 1:1', lo: 40, vel: 0.5}},
        bord: 'p e2:32',
        perc: {grid: {d: 'X..X..X.X.......', t: '..........X.X...', k: '.o..o.o..o..o.oo', s: 'o.o.o.o.o.o.o.o.', r: 'x...x...x...x...'}, step: 0.25, vel: 0.66},
        low:  {grid: F_LOW, step: 0.25, vel: 0.6},
        tam:  'mp e3:32',
      }},
    C: {bars: 8, chords: 'E | E | Dm | Dm | Am | F | E | E',
      parts: {
        ney:  'mp b4:3 c5:1 | b4:2 a4:1 g#4:1 | a4:4~ | a4:2 r:2 | e5:3 f5:1 | e5:2 d5:1 c5:1 | b4:4~ | b4:3 r:1 |',
        trem: {pad: {n: 3, range: [55, 67], vel: 0.3}},
        mir:  {pad: {n: 2, range: [71, 83], vel: 0.3}},
        bord: 'p e2:32',
        kanun:'r:4 | r:4 | r:2 pp a4:.5 d5:.5 f5:1% | r:4 | r:4 | r:2 a4:.5 c5:.5 f5:1% | r:4 | r:2 p e4:.25 f4:.25 g#4:.25 a4:.25 b4:.25 c5:.25 d5:.25 e5:.25 |',
        low:  {grid: {b: 'X..x............'}, step: 0.25, vel: 0.5},
      }},
    D: {bars: 8, chords: 'Am | Am | F | F | Dm | Dm | E | E', vol: {trem: [0.4, 1], perc: [0.6, 1], kanun: [0.6, 1]},
      parts: {
        kanun:{notes: 'mf ' + FT1.replace(/(b4:1|g#4:1\.5|e4:4)/g, '$1%') + ' ' + FT2},
        trem: {pad: {n: 3, range: [52, 67], vel: 0.42}},
        hum:  {pad: {n: 2, range: [43, 55], vel: 0.4}},
        riff: Object.assign({rep: 8}, RIFF),
        bord: 'p e2:32',
        perc: {grid: {d: 'X.......X.......', t: '..x...x.....x...', k: 'o.o.o.o.o.o.o.o.'}, step: 0.25, vel: 0.62},
        low:  {grid: {l: 'X...............', b: '........x.......'}, step: 0.25, vel: 0.6, at: 0},
      }},
    E: {bars: 8, chords: F_A,
      parts: {
        vln:   'f ' + FT1 + ' ' + FT2,
        vc:    {notes: 'f ' + FT1 + ' ' + FT2, oct: -1},
        choir: {notes: 'mf ' + FT1 + ' ' + FT2, oct: -1},
        ney:   {notes: 'mf ' + FT1 + ' ' + FT2},
        riff:  Object.assign({rep: 8}, RIFF),
        kanun: {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [64, 81], vel: 0.34}},
        bord:  'mp e2:32',
        perc:  {grid: Object.assign({}, SAIDI, {r: 'x.......x.......'}), step: 0.25, vel: 0.72},
        low:   {grid: {l: 'X.......x.......', b: '....x.......x...', f: once(4)}, step: 0.25, vel: 0.68},
        tam:   'mf e3:16 r:16',
      }},
    F: {bars: 4, chords: 'F | F | E | E',
      parts: {
        vln:  'f f4:.5^ r:1 f4:.5^ r:1 f4:1 | g#4:.5^ r:1 a4:.5^ r:1 b4:1 | c5:.5^ r:1 b4:.5^ r:1 a4:1 | g#4:2 f4:1 e4:1 |',
        vc:   {notes: 'f f3:.5^ r:1 f3:.5^ r:1 f3:1 | f3:.5^ r:1 f3:.5^ r:1 f3:1 | e3:.5^ r:1 e3:.5^ r:1 e3:1 | e3:4 |'},
        choir:{pad: {n: 3, range: [45, 60], vel: 0.5}},
        riff: Object.assign({rep: 4}, RIFF),
        bord: 'mp f1+f2:8 e1+e2:8',
        perc: {grid: {d: 'X.....X.....X...', t: '....X.....X...X.', k: 'oo.o.oo.o.oo.ooo', s: 'o.o.o.o.o.o.o.o. o.o.o.o.o.o.o.o. o.o.o.o.o.o.o.o. XXXXXXXXXXXXXXXX'}, step: 0.25, vel: 0.7},
        low:  {grid: {l: 'X.....X.....X...', b: '................ ................ ................ X.X.X.X.XXXXXXXX'}, step: 0.25, vel: 0.68},
      }},
  },
  form: ['I', 'A', 'B', 'A2', 'C', 'D', 'E', 'F'], loop: 'A',
});

/* ---------------- Boss (Khepri) – 9/8 Aksak 2+2+2+3 ---------------- */
const BM = 'e4:1 b4:1 c5:1 a4:1.5 | b4:1 c5:.5 b4:.5 a4:1 g#4:1.5 | a4:1 f4:1 g#4:1 e4:1.5 | f4:3 e4:1.5 | e5:1 b4:1 c5:1 a4:1.5 | d5:1 c5:1 b4:1 a4:1.5 | g#4:1 f4:1 e4:1 d4:1.5 | e4:4.5 |';
const BA = 'Am | E | Dm:2 E:2.5 | F:3 E:1.5 | Am | Dm:2 Am:2.5 | E:2 Dm:2.5 | E';
const AKS = {d: 'X...X....', t: '..X...x..', k: '.o.o...oo', s: 'o.o.o.ooo'};
const B_RIFF = {notes: 'e3:.5 e3:.5 f3:.5 e3:.5 g#3:.5 e3:.5 f3:.5 e3:.5 d3:.5 |'};
const SCARAB = {k: 'oxoxoxoxooxoxoxoxo', s: 'ooooooooooooooooo.', t: '....X........X....'};   // Skarabäen-Schwarm (16tel-Klicken)
M3.defSong('desert_boss', {
  bpm: 132, meter: 4.5, room: 'open', wet: 0.26, gain: 0.66,
  tracks: {
    vln:   {inst: 'strings', vol: 0.68, pan: 0.15, rev: 0.32, legato: 0.97, attack: 0.04},
    vc:    {inst: 'cello', vol: 0.68, pan: -0.15, rev: 0.3, legato: 0.97, attack: 0.05},
    str:   {inst: 'strings', vol: 0.4, rev: 0.45, attack: 0.5, release: 1.0},
    choir: {inst: 'choir_male_ah', vol: 0.66, rev: 0.45, legato: 1, attack: 0.12},
    hum:   {inst: 'choir_male', vol: 0.5, rev: 0.5, attack: 0.35},
    oud:   {inst: 'oud_d', vol: 0.9, pan: -0.25, rev: 0.25},
    riff:  {inst: 'oud_d', vol: 0.55, pan: -0.3, rev: 0.22},
    kanun: {inst: 'kanun_d', vol: 1.1, pan: 0.3, rev: 0.3},
    ney:   {inst: 'ney_d', vol: 1.05, pan: 0.1, rev: 0.45, legato: 1},
    bord:  {inst: 'bordun', vol: 0.38, rev: 0.35},
    timp:  {inst: 'timp', vol: 0.62, rev: 0.3},
    perc:  {kit: KIT, vol: 0.95, rev: 0.2},
    low:   {kit: LOW, vol: 0.9, rev: 0.22},
    boom:  {inst: 'boom', vol: 0.5, rev: 0.35},
    tam:   {inst: 'tamtam', vol: 0.32, rev: 0.55},
  },
  sections: {
    I: {bars: 4, chords: 'E | E | F | E', vol: {str: [0.2, 1.1], hum: [0.3, 1]},
      parts: {
        str:  {pad: {n: 3, range: [52, 68], vel: 0.5}},
        hum:  {pad: {n: 2, range: [40, 52], vel: 0.45}},
        bord: 'mf e1+e2:18',
        tam:  'mp e3:18',
        perc: {grid: {k: '.................. ..........oooooooo oxoxoxoxoxoxoxoxox oxoxoxoxoxoxoxoxox', t: '.................. .................. ....X........X.... ....X..X..X..X.XX.'}, step: 0.25, vel: 0.65},
        low:  {grid: {l: 'X................. X................. X........X........ X...X...X.X.X.X.XX'}, step: 0.25, vel: 0.7},
        boom: 'r:13.5 f e4:4.5',
      }},
    A: {bars: 8, chords: BA,
      parts: {
        vln:  'f ' + BM,
        vc:   {notes: 'f ' + BM, oct: -1},
        riff:  Object.assign({rep: 8}, B_RIFF),
        str:  {pad: {n: 3, range: [52, 67], rhythm: '2 2.5', art: '', vel: 0.38}},
        bord: 'mp e1+e2:36',
        timp: {bass: {pat: '1:1 1:1 1:1 1:1.5', lo: 40, vel: 0.5}},
        perc: {grid: AKS, step: 0.5, vel: 0.7},
        low:  {grid: {l: 'X...x....', b: '........x'}, step: 0.5, vel: 0.65},
      }},
    B: {bars: 8, chords: 'Am | Am | F | F | Dm | Dm | E | E', vol: {str: [0.5, 1.2], choir: [0.7, 1.1]},
      parts: {     // Sonnenaufgang: Kurd-Farbe, Chor singt die Antwort augmentiert, Streicher schwellen an
        choir: 'mf a3:3 g3:1.5 | f3:4.5 | a3:3 c4:1.5 | b3:4.5 | a3:2 f3:1 d3:1.5 | e3:4.5 | f3:3 g#3:1.5 | e3:4.5 |',
        hum:   {pad: {n: 2, range: [40, 52], vel: 0.42}},
        str:   {pad: {n: 4, range: [55, 74], vel: 0.42}},
        kanun: {arp: {pat: '0> 1 0> 1 0> 1 2 1 2', step: 0.5, n: 3, range: [64, 79], vel: 0.38}},
        vc:    {bass: {pat: '1:1 1:1 1:1 5:1.5', lo: 40, vel: 0.52}},
        bord:  'mp e1+e2:36',
        perc:  {grid: {d: 'X........', t: '....X..x.', k: '.o.o..o.o'}, step: 0.5, vel: 0.6},
        low:   {grid: {l: 'X........', b: '....x....'}, step: 0.5, vel: 0.6},
        tam:   'r:9 mf e3:9 r:9 e3:9',
      }},
    C: {bars: 8, chords: 'E | E | E | E | F | F | E | E',
      parts: {     // Skarabäen-Schwarm
        perc:  {grid: SCARAB, step: 0.25, vel: 0.7},
        kanun: {notes: 'mf e4:.25 f4:.25 e4:.25 f4:.25 g#4:.25 f4:.25 e4:.25 f4:.25 e4:.25 f4:.25 e4:.25 f4:.25 g#4:.25 f4:.25 e4:.25 f4:.25 e4:.25 d4:.25 |', rep: 8},
        vc:    'mf e2:1 e2:1 e2:1 e2:1.5 | e2:1 e2:1 e2:1 f2:1.5 | e2:1 e2:1 e2:1 e2:1.5 | e2:1 e2:1 e2:1 d2:1.5 | f2:1 f2:1 f2:1 f2:1.5 | f2:1 f2:1 f2:1 g2:1.5 | e2:1 e2:1 e2:1 e2:1.5 | e2:4.5 |',
        hum:   {pad: {n: 2, range: [40, 52], vel: 0.4}},
        oud:   'r:4.5 | r:4.5 | mf b3:1 c4:1 b3:1 a3:1.5 | g#3:4.5% | r:4.5 | r:4.5 | c4:1 b3:1 a3:1 g#3:1.5 | f3:1 g#3:1 e3:2.5% |',
        bord:  'mp e1+e2:36',
        low:   {grid: {l: 'X........', b: '......x.x'}, step: 0.5, vel: 0.6},
      }},
    A2: {bars: 8, chords: BA,
      parts: {
        vln:   'f ' + BM,
        vc:    {notes: 'f ' + BM, oct: -1},
        choir: {notes: 'mf ' + BM, oct: -1},
        riff:   Object.assign({rep: 8}, B_RIFF),
        kanun: {arp: {pat: '0 1 2 1 0 1 2 1 2', step: 0.5, n: 3, range: [64, 79], vel: 0.34}},
        bord:  'mp e1+e2:36',
        timp:  {bass: {pat: '1:1 1:1 1:1 1:1.5', lo: 40, vel: 0.55}},
        perc:  {grid: Object.assign({}, AKS, {r: 'x...x....'}), step: 0.5, vel: 0.72},
        low:   {grid: {l: 'X...x....', b: '..x...x.x'}, step: 0.5, vel: 0.65},
      }},
    H: {bars: 8, chords: 'E | E | E | E | E | E | F | E',
      parts: {     // Umkehrung des Motivs in der Ney, Herzschlag, Flirren
        ney:  'mp e5:1 b4:1 a#4:1 c#5:1.5 | b4:4.5 | r:4.5 | r:4.5 | e5:1 b4:1 a#4:1 c#5:1.5 | b4:3 c5:1.5 | b4:1 a4:1 g#4:1 f4:1.5 | e4:4.5 |',
        str:  {pad: {n: 2, range: [55, 67], vel: 0.32}},
        hum:  {pad: {n: 2, range: [40, 52], vel: 0.38}},
        kanun:'r:4.5 | r:4.5 | p e5:.5 b4:.5 a#4:.5 c#5:.5 b4:2.5% | r:4.5 | r:4.5 | r:4.5 | r:4.5 | r:4.5 |',
        bord: 'mp e1+e2:36',
        low:  {grid: {b: 'X.x......'}, step: 0.5, vel: 0.5},
        perc: {grid: {k: '...o....o', s: '.o.o.o.o.'}, step: 0.5, vel: 0.45},
        boom: 'mp e4:18 r:18',
      }},
    D: {bars: 8, chords: BA, vol: {choir: [0.9, 1.15]},
      parts: {
        choir: {notes: 'f ' + BM, oct: -1},
        vln:   'f ' + BM,
        vc:    {notes: 'f ' + BM, oct: -1},
        ney:   {notes: 'mf ' + BM},
        str:   {pad: {n: 4, range: [55, 74], vel: 0.44}},
        riff:   Object.assign({rep: 8}, B_RIFF),
        bord:  'f e1+e2:36',
        timp:  {bass: {pat: '1:1 1:1 1:.5 1:.5 1:1.5', lo: 40, vel: 0.62}},
        perc:  {grid: Object.assign({}, AKS, {r: 'x.x.x.x..'}), step: 0.5, vel: 0.75},
        low:   {grid: {l: 'X...x...x', b: '..x...x..', f: once(4, 4.5, 0.5)}, step: 0.5, vel: 0.7},
        tam:   'mf e3:36',
      }},
    E: {bars: 4, chords: 'F | F | E | E',
      parts: {
        vln:   'f f4:1^ f4:1^ f4:1^ a4:1.5^ | c5:1^ b4:1^ a4:1^ f4:1.5^ | g#4:1^ g#4:1^ g#4:1^ b4:1.5^ | e5:4.5 |',
        vc:    'f f2:1^ f2:1^ f2:1^ f2:1.5^ | f2:1^ f2:1^ f2:1^ f2:1.5^ | e2:1^ e2:1^ e2:1^ e2:1.5^ | e2:4.5 |',
        choir: {pad: {n: 3, range: [45, 60], vel: 0.55}},
        riff:   Object.assign({rep: 4}, B_RIFF),
        bord:  'f f1+f2:9 e1+e2:9',
        perc:  {grid: {d: 'X...X...X X...X...X X.X.X.X.X XXXXXXXXX', t: '..X...X.. ..X...X.. ......... .........', k: '.o.o.o.oo .o.o.o.oo .o.o.o.o. .........'}, step: 0.5, vel: 0.75},
        low:   {grid: {l: 'X...x...x X...x...x X.X.X.X.X X........'}, step: 0.5, vel: 0.7},
        boom:  'r:13.5 f e4:4.5',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'A2', 'H', 'D', 'E'], loop: 'A',
});
/* Phase 3: gleiche Takte, mehr Schichten (Wechsel taktgleich über song.link) */
M3.layer('desert_boss', 'desert_boss3', {
  song: {gain: 0.66},
  tracks: {
    trem:  {inst: 'strings_trem', vol: 0.34, rev: 0.45, attack: 0.15},
    choirA:{inst: 'choir_ah', vol: 0.4, rev: 0.55, attack: 0.25},
    mir2:  {inst: 'mirage', vol: 0.18, rev: 0.6},
    perc2: {kit: {r: 'riq', s: 'riq_s', k: 'darb_ka'}, vol: 0.45, pan: -0.1, rev: 0.2},
    boom2: {inst: 'boom', vol: 0.4, rev: 0.3},
  },
  parts: {'*': (k, sec) => ({
    trem:   {pad: {n: 3, range: [67, 81], vel: 0.42}},
    choirA: k === 'H' || k === 'I' || k === 'C' ? null : {pad: {n: 3, range: [60, 76], vel: 0.4}},
    mir2:   {pad: {n: 2, range: [71, 83], vel: 0.35}},
    perc2:  k === 'H' ? {grid: {s: 'o.o.o.o.o.o.o.o.oo'}, step: 0.25, vel: 0.7} : {grid: {r: 'x...x...x...x...x.', s: '.o.o.o.o.o.o.o.o.o', k: '..o...o...o...o.oo'}, step: 0.25, vel: 0.6},
    boom2:  k === 'H' ? null : {notes: 'mp e4:9', rep: Math.max(1, sec.bars / 2)},
  })},
});

/* ---------------- Lagerfeuer ---------------- */
const CAMP = 'e3:1 b3:1 c#4:1.5 a3:.5 | b3:4 | g#3:1 f#3:1 e3:1.5 d#3:.5 | e3:4 | g#3:1 b3:1 e4:1.5 d#4:.5 | c#4:2 e4:1 c#4:1 | a3:2 f#3:1 d#3:1 | e3:4 |';
const C_A = 'E:2 A/C#:2 | E | E:2 B:2 | E | E/G# | A | F#m7:2 B:2 | E';
M3.defSong('desert_camp', {
  bpm: 60, meter: 4, room: 'open', wet: 0.36, gain: 2.1,
  tracks: {
    oud:   {inst: 'oud_d', vol: 1.1, pan: -0.2, rev: 0.4},
    ney:   {inst: 'ney_d', vol: 0.7, pan: 0.15, rev: 0.55, legato: 1, attack: 0.12},
    kanun: {inst: 'kanun_d', vol: 0.85, pan: 0.3, rev: 0.45},
    vc:    {inst: 'cello', vol: 0.45, pan: -0.1, rev: 0.45, legato: 1, attack: 0.15},
    bord:  {inst: 'bordun', vol: 0.32, rev: 0.45},
    mir:   {inst: 'mirage', vol: 0.2, rev: 0.7},
    wind:  {inst: 'wind_d', vol: 0.42, pan: 0, rev: 0.45},
    fire:  {inst: 'fire', vol: 0.7, pan: -0.15, rev: 0.12},
    low:   {kit: LOW, vol: 0.4, rev: 0.3},
  },
  sections: {
    A: {bars: 8, chords: C_A,
      parts: {
        oud:  'mp ' + CAMP,
        kanun:{arp: {pat: '0 1 2 1', step: 1, n: 3, range: [64, 76], vel: 0.3}},
        bord: 'pp e1+e2:32',
        wind: 'pp e4:16 d4:16',
        fire: {grid: {fire: 'x.'}, step: 1, vel: 0.8},
      }},
    B: {bars: 8, chords: 'Am | E | Dm | E | Am | F | Dm:2 E:2 | E',
      parts: {     // Nacht kippt nach Hijaz (F) – Ney über Bordun
        ney:  'p e4:2 a4:2 | g#4:3 f4:1 | f4:2 a4:1 d5:1 | b4:4 | c5:2 b4:1 a4:1 | a4:3 g#4:.5 f4:.5 | f4:2 g#4:1 f4:1 | e4:4 |',
        oud:  {arp: {pat: '0 r 1 2', step: 1, n: 3, range: [52, 64], vel: 0.32}},
        vc:   {bass: {pat: '1:4', lo: 36, vel: 0.38}},
        bord: 'pp e1+e2:32',
        mir:  {pad: {n: 2, range: [71, 81], vel: 0.3}},
        wind: 'pp a4:16 e4:16',
        fire: {grid: {fire: 'x.'}, step: 1, vel: 0.8},
        low:  {grid: {b: 'x...............'}, step: 0.5, vel: 0.35},
      }},
    A2: {bars: 8, chords: C_A,
      parts: {
        ney:  {notes: 'p ' + CAMP, oct: 1},
        oud:  {arp: {pat: '0 1 2 1', step: 1, n: 3, range: [52, 67], vel: 0.32}},
        kanun:'r:4 | r:2 pp b4:.5 c#5:.5 b4:1 | r:4 | r:2 g#4:.5 a4:.5 g#4:1 | r:4 | r:4 | r:4 | r:2 b4:.5 g#4:.5 e4:1 |',
        vc:   {bass: {pat: '1:4', lo: 36, vel: 0.36}},
        bord: 'pp e1+e2:32',
        wind: 'pp e4:16 b3:16',
        fire: {grid: {fire: 'x.'}, step: 1, vel: 0.8},
      }},
    C: {bars: 6, chords: 'E | E | Dm/E | Dm/E | E | E',
      parts: {
        kanun:'pp e4:1 b4:1 c5:1.5 a4:.5 | b4:4 | r:4 | g#4:1 f4:1 e4:1.5 d4:.5 | e4:4 | r:4 |',
        bord: 'pp e1+e2:24',
        mir:  {pad: {n: 2, range: [71, 81], vel: 0.26}},
        wind: 'pp e4:12 g4:12',
        fire: {grid: {fire: 'x.'}, step: 1, vel: 0.8},
      }},
  },
  form: ['A', 'B', 'A2', 'C'], loop: 'A',
});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
