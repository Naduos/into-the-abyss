/* ===== The Raging Woods (Wald, e-Moll / E-dorisch) – Erkundung, Kampf, Boss (Morrgan), Boss Phase 3, Lagerfeuer =====
   Klangfarbe keltisch-düster: Low Whistle, Fiedel, Drehleier (Bordun + Melodie), Clàrsach (Drahtharfe), Bouzouki,
   Cello/Streicher, Bodhrán, Holztrommeln, Bones, Laub; Chor nur für Höhepunkte. Grundton E für alle Rollen.
   Leitmotiv "Abyss" in e: Frage  e b c a | b   Antwort  g f# e d# | e
     explore: 70 BPM 4/4 mit Triolen-Wiegen (12/8-Gefühl), ~2:51, Loop ab A
              I Bordun + Wind, Motiv-Frage in der Whistle | A Waldlied (Whistle, E-dorisch) | A2 Cello übernimmt, Whistle-Oberstimme,
              Bodhrán | B Leitmotiv in der Fiedel (äolisch, Neapolitaner F), Harfe bereitet mit Vierteltriolen den Tempowechsel vor |
              C/C2 Slow-Jig 6/8 (punktierte Viertel = 105 = Vierteltriole von vorher): Whistle, dann Fiedel+Whistle, Bouzouki, Holz |
              D Höhepunkt: Motiv augmentiert in Chor + Drehleier über F (bII), Fiedel-Oberstimme | E Ausklang: Motiv leise in der Whistle
     fight:   12/8, punktierte Viertel = 100, ~1:50: Kampfthema aus dem Motiv im Jig-Rhythmus (Fiedel), Ruf und Antwort
              Whistle/Fiedel in G-Dur, Ruhe-Insel (Motiv gedehnt, Herzschlag), Aufbau mit Drehleier-Melodie, Tutti, Hemiolen-Wende.
     boss:    Morrgan der Gestaltwandler – das Metrum wechselt die Gestalt: 9/8 Slip-Jig (Krähe), 6/8 Galopp (Wolf),
              7/8 (Rabe, phrygische Antwort), Umkehrung des Motivs als Verwandlung; Viertel = 148 bleibt gleich. ~1:33
     boss3:   gleiche Takte + hohe Tremolo-Streicher, Chor-Oberstimme, Triolen-Bodhrán, mehr Schläge.
     camp:    3/4, 64 BPM, E-Dur, ~1:52: Motiv in Dur (e b c# a | b) in der Clàrsach, Whistle in cis-Moll, Cello, Fiedel-Brücke,
              dazu Feuerknistern, Wind in den Kronen und ein Waldkauz. */
(function(M3){
const rep = (s, n) => Array(n).fill(s).join('');
const dots = n => '.'.repeat(n);

/* ======================= Erkundung ======================= */
const TA  = 'e4:1 g4:.5 a4:.5 b4:1.5 a4:.5 | d5:1 c#5:.5 b4:.5 a4:2 | g4:1 a4:.5 b4:.5 c5:1 b4:.5 a4:.5 | a4:1.5 g4:.5 f#4:2 | e4:1 g4:.5 a4:.5 b4:1.5 d5:.5 | e5:1.5 d5:.5 b4:1 a4:1 | c5:1 b4:.5 a4:.5 f#4:1 d#4:1 | e4:3 r:1 |';
/* Whistle-Fassung mit "cuts" (kurzer Vorschlag von oben, typisch für Flöte/Whistle) */
const TAw = 'e4:1 g4:.5 a4:.5 c5:.125 b4:1.375 a4:.5 | d5:1 c#5:.5 b4:.5 a4:2 | g4:1 a4:.5 b4:.5 c5:1 b4:.5 a4:.5 | a4:1.5 g4:.5 f#4:2 | e4:1 g4:.5 a4:.5 c5:.125 b4:1.375 d5:.5 | e5:1.5 d5:.5 b4:1 a4:1 | c5:1 b4:.5 a4:.5 f#4:1 d#4:1 | e4:3 r:1 |';
const A_CH = 'Em | D | C | Am:2 B7:2 | Em | G:2 D/F#:2 | Am7:2 B7:2 | Em';
const JIG = 'e4:.5 g4:.5 b4:.5 e5:1 d5:.5 | d5:.5 a4:.5 f#4:.5 d4:1 f#4:.5 | e4:.5 g4:.5 b4:.5 e5:.5 f#5:.5 g5:.5 | f#5:1 e5:.5 d5:.5 b4:.5 a4:.5 | g4:.5 a4:.5 b4:.5 c5:1 b4:.5 | b4:.5 a4:.5 g4:.5 d5:1 b4:.5 | a4:.5 b4:.5 c5:.5 b4:.5 a4:.5 f#4:.5 | e4:1 b3:.5 e4:1.5 | ' +
            'c5:.5 e5:.5 g5:.5 e5:1 c5:.5 | d5:.5 f#5:.5 a5:.5 f#5:1 d5:.5 | e5:.5 g5:.5 b5:.5 g5:1 e5:.5 | f#5:.5 e5:.5 d5:.5 b4:1 a4:.5 | g4:.5 a4:.5 b4:.5 c5:.5 d5:.5 e5:.5 | f#5:1 d5:.5 a4:1 d5:.5 | c5:.5 b4:.5 a4:.5 b4:.5 d#5:.5 f#5:.5 | e5:1.5 r:1.5 |';
const JIG_CH = 'Em | D | Em | D | C | G | Am:1.5 B7:1.5 | Em | C | D | Em | Bm | C | D | Am:1.5 B7:1.5 | Em';
const MOTIF_CH = 'Em:2 Am/C:2 | Bsus4:2 B:2 | C:2 B7:2 | Em';
M3.defSong('forest_explore', {
  bpm: 70, meter: 4, room: 'forest', wet: 0.32, gain: 0.93,
  tracks: {
    hurdy:   {inst: 'hurdy', vol: 0.36, rev: 0.35, attack: 1.2, release: 1.6},
    hurdyM:  {inst: 'hurdy', vol: 0.48, pan: -0.12, rev: 0.4, legato: 1, attack: 0.1},
    whistle: {inst: 'low_whistle', vol: 0.9, pan: -0.15, rev: 0.45, legato: 1, attack: 0.04},
    fiddle:  {inst: 'fiddle', vol: 0.72, pan: 0.22, rev: 0.42, legato: 1},
    cello:   {inst: 'f_cello', vol: 0.85, pan: -0.25, rev: 0.4, legato: 1, attack: 0.08},
    harp:    {inst: 'clarsach', vol: 0.5, pan: 0.3, rev: 0.45},
    bouz:    {inst: 'bouzouki', vol: 0.5, pan: -0.32, rev: 0.3, lp: 3600},
    str:     {inst: 'f_strings', vol: 0.36, rev: 0.5, attack: 0.7, release: 1.3},
    bass:    {inst: 'f_strings', vol: 0.42, pan: -0.05, rev: 0.32, attack: 0.2, release: 0.9},
    jbass:   {inst: 'f_cello', vol: 0.55, pan: -0.1, rev: 0.3},
    choir:   {inst: 'f_choir', vol: 0.46, rev: 0.6, attack: 0.35, release: 1.2, legato: 1},
    drums:   {kit: {k: 'bodhran', t: 'bodhran_hi', l: 'log_lo', h: 'log_hi', b: 'bones', v: 'leaves'}, vol: 0.6, rev: 0.28},
    boom:    {inst: 'boom', vol: 0.4, rev: 0.4},
    wind:    {inst: 'f_wind', vol: 0.5, rev: 0.2, attack: 2.5, release: 3},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Cmaj7/E | Am/E | Bsus4/E',
      parts: {
        hurdy:   'p e2+b2:16',
        wind:    'p c4:16',
        harp:    {arp: {pat: '0 1 2 3 r r', step: 1 / 3, n: 4, range: [52, 74], vel: 0.36}, chords: 'Cmaj7/E | Am/E | Bsus4/E', at: 4},
        whistle: 'r:4 | r:4 | p e4:1 b4:1 c5:1.5> a4:.5 | b4:4 |',
        str:     {pad: {n: 3, range: [55, 69], vel: 0.26}, chords: 'Am/E | Bsus4/E', at: 8},
        drums:   {grid: {v: dots(24) + 'o.......' + '.....o..' + '........'}, step: 1 / 3},
      }},
    A: {bars: 8, chords: A_CH,
      parts: {
        whistle: 'mp ' + TAw,
        harp:    {arp: {pat: '0 1 2 3 2 1', step: 1 / 3, n: 4, range: [45, 69], vel: 0.4}},
        bass:    {bass: {pat: '1:4', lo: 36, vel: 0.42}},
        hurdy:   'pp e2+b2:32',
        str:     {pad: {n: 3, range: [55, 70], vel: 0.28}},
        drums:   {grid: {v: rep('......o.....' + dots(12), 4)}, step: 1 / 3},
      }},
    A2: {bars: 8, chords: A_CH,
      parts: {
        cello:   {notes: 'mf ' + TA, oct: -1},
        whistle: 'r:2 p g5:2 | f#5:3 e5:1 | e5:2 g5:2 | e5:2 d#5:2 | e5:2 b4:2 | b4:2 a4:2 | a4:2 b4:1 a4:1 | g4:4 |',
        harp:    {arp: {pat: '0 2 1 3 2 1', step: 1 / 3, n: 4, range: [52, 74], vel: 0.36}},
        bouz:    {arp: {pat: '0> 1 2 1', step: 1, n: 3, range: [52, 67], vel: 0.42}},
        bass:    {bass: {pat: '1:4', lo: 36, vel: 0.38}},
        hurdy:   'pp e2+b2:32',
        str:     {pad: {n: 3, range: [57, 72], vel: 0.26}},
        drums:   {grid: {k: 'X.....x.....', t: '...o.....o.o'}, step: 1 / 3, vel: 0.75},
      }},
    B: {bars: 8, chords: MOTIF_CH + ' | Am:2 D:2 | G:2 C:2 | F:2 B7:2 | Em:2 B7sus4:1 B7:1',
      parts: {
        fiddle:  'mf e4:1 b4:1 c5:1.5> a4:.5 | b4:4 | g4:1 f#4:1 e4:1.5 d#4:.5 | e4:3 r:1 | c5:1 d5:1 e5:1.5 c5:.5 | b4:1.5 a4:.5 g4:1 e5:1 | a4:1 c5:1 b4:1.5 a4:.5 | g4:2 f#4:2 |',
        cello:   'mp e3:2 c3:2 | b2:4 | c3:2 b2:2 | e3:2 d3:2 | c3:2 d3:2 | g2:2 c3:2 | f2:2 b2:2 | e2:2 b2:2 |',
        str:     {pad: {n: 4, range: [52, 69], vel: 0.32}},
        harp:    [{arp: {pat: '0 1 2 3', step: 1, n: 4, range: [50, 72], vel: 0.34}, chords: MOTIF_CH + ' | Am:2 D:2 | G:2 C:2'},
                  'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | mp a3:2/3 c4 f4 b3 d#4 f#4 | g3 b3 e4 f#4 a4 d#5 |'],
        drums:   [{grid: {k: rep('X..x............', 0) + rep('X..x............', 6) + dots(32)}, step: 0.25, vel: 0.6},
                  {grid: {k: dots(36) + 'o.o.oo' + 'x.x.xX'}, step: 2 / 3, vel: 0.8}],
        wind:    'pp c4:24 r:8',
      }},
    C: {bars: 16, meter: 3, bpm: 210, chords: JIG_CH,
      parts: {
        whistle: 'mf ' + JIG,
        bouz:    {arp: {pat: '0> 1 2', step: 0.5, n: 3, range: [52, 67], vel: 0.5}},
        jbass:   {bass: {pat: '1:1.5. 5:1.5.', lo: 40, vel: 0.5}},
        drums:   {grid: {k: 'X..x..', t: '.oo.oo'}, step: 0.5, vel: 0.85},
        str:     {pad: {n: 3, range: [55, 67], vel: 0.24}},
      }},
    C2: {bars: 16, meter: 3, bpm: 210, chords: JIG_CH,
      parts: {
        whistle: 'mf ' + JIG,
        fiddle:  'mf ' + JIG,
        bouz:    {arp: {pat: '0> 1 2', step: 0.5, n: 3, range: [52, 67], vel: 0.55}},
        jbass:   {bass: {pat: '1:1.5. 5:1.5.', lo: 40, vel: 0.55}},
        hurdy:   'p e2+b2:48',
        drums:   {grid: {k: 'X..x..', t: '.oo.oo', l: 'x.....' + dots(18) + 'x..x..', b: '..o..o' + dots(6)}, step: 0.5, vel: 0.9},
        str:     {pad: {n: 3, range: [55, 69], vel: 0.3}},
      }},
    D: {bars: 8, chords: 'Em | F | Em/B:2 B:2 | B:2 B7:2 | C:2 D:2 | Am:3 B:1 | Em:2 G/D:2 | C:2 B7:2',
      parts: {
        choir:   'f e4:2 b4:2 | c5:3> a4:1 | b4:4~ | b4:4 | g4:2 f#4:2 | e4:3 d#4:1 | e4:4~ | e4:2 d#4:2 |',
        hurdyM:  {notes: 'f e4:2 b4:2 | c5:3> a4:1 | b4:4~ | b4:4 | g4:2 f#4:2 | e4:3 d#4:1 | e4:4~ | e4:2 d#4:2 |', oct: -1},
        fiddle:  'mf g5:2 e5:2 | f5:2 a5:2 | g5:2 f#5:2 | d#5:2 a5:2 | g5:2 a5:2 | c5:2 e5:1 d#5:1 | e5:2 b4:2 | c5:2 b4:2 |',
        harp:    {arp: {pat: '0 1 2 3 4 3', step: 1 / 3, n: 5, range: [45, 77], vel: 0.42}},
        str:     {pad: {n: 4, range: [50, 70], vel: 0.46}},
        bass:    {bass: {pat: '1:2', lo: 36, vel: 0.55}},
        hurdy:   'mf e2+b2:4 r:4 e2+b2:24',
        drums:   {grid: {k: 'X.....x..x..', t: '.oo.oo.oo.oo', l: 'x...........'}, step: 1 / 3},
        boom:    'mf c4:16 c4:16',
      }},
    E: {bars: 6, chords: 'Em:2 Am/C:2 | B7sus4:2 B7:2 | C:2 B7:2 | Em | C/E | B7sus4:2 B7:2', vol: {str: [1, 0.6]},
      parts: {
        whistle: 'mp e5:1 b4:1 c5:1.5 a4:.5 | b4:4 | g4:1 f#4:1 e4:1.5 d#4:.5 | e4:4 | r:4 | r:4 |',
        harp:    {arp: {pat: '0 r 1 r 2 r', step: 1 / 3, n: 3, range: [52, 69], vel: 0.32}},
        str:     {pad: {n: 3, range: [52, 67], vel: 0.3}},
        hurdy:   'p e2+b2:24',
        wind:    'r:8 pp c4:16',
        drums:   {grid: {v: dots(60) + 'o.....' + dots(5) + 'o'}, step: 1 / 3},
      }},
  },
  form: ['I', 'A', 'A2', 'B', 'C', 'C2', 'D', 'E'], loop: 'A',
});

/* ======================= Kampf (12/8) ======================= */
const FT = 'e4:1 e4:.5 b4:1.5 c5:1 a4:.5 b4:1.5 | c5:1 b4:.5 a4:1 g4:.5 f#4:1.5 d4:1.5 | g4:1 f#4:.5 e4:1 d#4:.5 e4:3 | f#4:1 a4:.5 d5:1.5 b4:1 d#5:.5 f#5:1.5 | ' +
           'e5:1 d5:.5 b4:1.5 c5:1 d5:.5 e5:1.5 | g5:1 f#5:.5 e5:1.5 d5:1 b4:.5 g4:1.5 | a4:1 b4:.5 c5:1.5 b4:1 a4:.5 f#4:1.5 | e4:3 r:1.5 b3:.5 d#4:.5 f#4:.5 |';
const F_A = 'Em | C:3 D:3 | Am:1.5 B7:1.5 Em:3 | D:3 B7:3 | Em:3 Am:3 | C:3 G:3 | Am:3 B7:3 | Em:4.5 B7:1.5';
const FOST = {arp: {pat: '0> 1 2', step: 0.5, n: 3, range: [40, 59], vel: 0.58, rootLow: true}};
const FBASS = {bass: {pat: '1:1 1:.5', lo: 36, vel: 0.5}};
const CHOP = {arp: {pat: '0> 1 2', step: 0.5, n: 4, range: [52, 69], vel: 0.48}};
M3.defSong('forest_fight', {
  bpm: 150, meter: 6, room: 'forest', wet: 0.26, gain: 0.78,
  tracks: {
    spic:    {inst: 'f_spic', vol: 0.36, pan: 0.15, rev: 0.25},
    bouz:    {inst: 'bouzouki', vol: 0.56, pan: -0.3, rev: 0.25, lp: 3600},
    fiddle:  {inst: 'fiddle', vol: 0.78, pan: 0.2, rev: 0.36, legato: 0.97, attack: 0.02},
    whistle: {inst: 'low_whistle', vol: 0.85, pan: -0.18, rev: 0.4, legato: 0.98},
    hurdy:   {inst: 'hurdy', vol: 0.34, rev: 0.3, attack: 0.5, release: 1},
    hurdyM:  {inst: 'hurdy', vol: 0.6, pan: -0.1, rev: 0.35, legato: 0.98},
    bass:    {inst: 'f_strings', vol: 0.55, pan: -0.05, rev: 0.25, attack: 0.04, release: 0.4},
    str:     {inst: 'f_strings', vol: 0.38, rev: 0.45, attack: 0.4, release: 1},
    stab:    {inst: 'f_strings', vol: 0.45, rev: 0.35},
    choir:   {inst: 'f_choir', vol: 0.5, rev: 0.5, attack: 0.25, release: 0.9},
    harp:    {inst: 'clarsach', vol: 0.46, pan: 0.32, rev: 0.4},
    drums:   {kit: {k: 'bodhran', t: 'bodhran_hi', l: 'log_lo', h: 'log_hi', b: 'bones'}, vol: 0.8, rev: 0.25},
    boom:    {inst: 'boom', vol: 0.5, rev: 0.35},
  },
  sections: {
    I: {bars: 2, chords: 'Em | Em:3 B7:3', vol: {spic: [0.3, 1]},
      parts: {
        spic:   FOST,
        hurdy:  'mf e2+b2:12',
        boom:   'f c4:6 r:6',
        drums:  {grid: {k: 'X.....X.....' + 'X..X..X.X.XX', t: '...o.....o..' + '.oo.oo.o.o..', h: dots(18) + 'x.x.xx'}, step: 0.5},
      }},
    A: {bars: 8, chords: F_A,
      parts: {
        fiddle: 'mf ' + FT,
        spic:   FOST, bass: FBASS, bouz: CHOP,
        hurdy:  'p e2+b2:48',
        drums:  {grid: {k: 'X..x..X..x..', t: '.oo.o..oo.oo', l: 'x...........' + dots(12)}, step: 0.5},
        boom:   'mf c4:48',
      }},
    B: {bars: 8, chords: 'G | D/F# | Em | C | G | D | C:3 Am:3 | B7',
      parts: {
        whistle: 'mf d5:1.5 b4:1 a4:.5 g4:1.5 b4:1.5 | r:6 | e5:1.5 b4:1 a4:.5 g4:1.5 e4:1.5 | r:6 | d5:1 b4:.5 d5:1.5 g5:1 f#5:.5 d5:1.5 | e5:1 f#5:.5 a5:1.5 f#5:1 e5:.5 d5:1.5 | e5:1 d5:.5 c5:1.5 c5:1 b4:.5 a4:1.5 | b4:1.5 d#5:1.5 f#5:3 |',
        fiddle:  'r:6 | mf a4:1 f#4:.5 d4:1.5 e4:1 f#4:.5 a4:1.5 | r:6 | g4:1 e4:.5 c4:1.5 d4:1 e4:.5 g4:1.5 | b4:1 g4:.5 b4:1.5 d5:1 d5:.5 b4:1.5 | a4:1 d5:.5 f#5:1.5 d5:1 c#5:.5 a4:1.5 | g4:1 g4:.5 e4:1.5 e4:1 d4:.5 c4:1.5 | f#4:1.5 a4:1.5 d#5:3 |',
        harp:    {arp: {pat: '0 1 2 3 2 1', step: 0.5, n: 4, range: [50, 74], vel: 0.38}},
        bouz:    {arp: {pat: '0> r 2', step: 0.5, n: 3, range: [52, 67], vel: 0.42}},
        bass:    {bass: {pat: '1:1.5', lo: 36, vel: 0.45}},
        str:     {pad: {n: 3, range: [55, 69], vel: 0.3}},
        drums:   {grid: {k: 'X.....x.....', t: '.oo.oo.oo.oo', b: '..o..o..o..o'}, step: 0.5, vel: 0.85},
      }},
    C: {bars: 8, chords: 'Em | Cmaj7 | Em/B | B7sus4:3 B7:3 | Em | C:4.5 B7:1.5 | Am:3 F:3 | B7',
      parts: {
        whistle: 'mp e4:3 b4:3 | c5:4.5 a4:1.5 | b4:6~ | b4:6 | g4:3 f#4:3 | e4:4.5 d#4:1.5 | e4:3 c5:3 | b4:6 |',
        harp:    {arp: {pat: '0 1 2 3 2 1', step: 0.5, n: 4, range: [52, 74], vel: 0.32}},
        hurdy:   'pp e2+b2:48',
        str:     {pad: {n: 4, range: [50, 67], vel: 0.3}},
        choir:   {pad: {n: 3, range: [55, 67], vel: 0.26}, chords: 'Am:3 F:3 | B7', at: 36},
        drums:   {grid: {k: 'X..x........'}, step: 0.5, vel: 0.6},
      }},
    D: {bars: 8, chords: F_A, vol: {spic: [0.35, 1], str: [0.6, 1.1]},
      parts: {
        hurdyM:  {notes: 'mf ' + FT, oct: -1},
        spic:    FOST, bass: FBASS,
        str:     {pad: {n: 3, range: [57, 72], vel: 0.36}},
        harp:    {arp: {pat: '0 1 2', step: 0.5, n: 3, range: [57, 72], vel: 0.3}},
        drums:   [{grid: {k: 'X.....X.....', t: rep('.oo.oo.oo.oo', 6) + '.ooooooooooo' + 'oooooooooooo'}, step: 0.5, vel: 0.8},
                  {grid: {t: dots(168) + 'RRRRRRRRRRRR', h: dots(84) + 'x.....x.....' + dots(48) + 'x..x..x.xxxx'}, step: 0.25}],
      }},
    E: {bars: 8, chords: F_A,
      parts: {
        fiddle:  'f ' + FT,
        whistle: 'f ' + FT,
        choir:   {pad: {n: 3, range: [55, 72], vel: 0.42}},
        spic:    FOST, bass: FBASS, bouz: CHOP,
        hurdy:   'mf e2+b2:48',
        drums:   {grid: {k: 'X..x..X..x..', t: '.oo.oooo.ooo', l: 'x.....x.....', h: '...x.....x..'}, step: 0.5},
        boom:    'f c4:24 c4:24',
      }},
    F: {bars: 4, chords: 'C | D | Am:3 B7:3 | B7',
      parts: {
        stab:   'f c3+g3+e4:1^ r:1 c3+g3+e4:1^ r:1 c3+g3+e4:1^ r:1 | d3+a3+f#4:1^ r:1 d3+a3+f#4:1^ r:1 d3+a3+f#4:1^ r:1 | a2+e3+c4:1^ r:1 a2+e3+c4:1^ r:.5 b2+f#3+d#4:1^ r:.5 b2+f#3+d#4:1^ | b2+f#3+d#4+a4:6 |',
        spic:   {arp: {pat: '0> 1', step: 0.5, n: 3, range: [40, 59], vel: 0.6, rootLow: true}},
        bass:   {bass: {pat: '1:1', lo: 36, vel: 0.55}},
        fiddle: 'r:18 mf b4:.5 a4:.5 f#4:.5 d#4:.5 f#4:.5 a4:.5 b4:.5 d#5:.5 f#5:.5 a5:.5 f#5:.5 d#5:.5',
        drums:  {grid: {k: 'X...X...X...X...X...X...X...X...X...X...X...X...X.....X.....X.....X.....', t: '..o...o...o...o...o...o...o...o...o...o...o...o.' + dots(24), h: dots(72) + 'xxxxxxRRRRRR'}, step: 0.25},
        boom:   'f c4:6 c4:6 c4:6 r:6',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'D', 'E', 'F'], loop: 'A',
});

/* ======================= Boss: Morrgan der Gestaltwandler ======================= */
/* Viertel = 148 bleibt, das Metrum verwandelt sich: 9/8 (Krähe) – 6/8 (Wolf) – 7/8 (Rabe). */
const BT = 'e4:1 b4:.5 c5:1 a4:.5 b4:1.5 | g4:1 f#4:.5 e4:1 d#4:.5 e4:1.5 | f4:1 c5:.5 d5:1 b4:.5 c5:1.5 | a4:1 g4:.5 f4:1 e4:.5 f4:1.5 | ' +
           'b4:1 e5:.5 f5:1 d5:.5 e5:1.5 | c5:1 b4:.5 a4:1 g4:.5 f4:1.5 | e4:1 g4:.5 b4:1 c5:.5 a4:1.5 | b4:1.5 a4:.5 g4:.5 f#4:.5 d#4:1.5 |';
const B_A = 'Em | Am:1.5 B7:1.5 Em:1.5 | F | Dm:1.5 C:1.5 F:1.5 | Em | Am:1.5 G:1.5 F:1.5 | Em:3 Am:1.5 | B7';
const B_DRONE = 'e2+b2:9 f2+c3:9 e2+b2:9 e2+b2:4.5 f#2+b2:4.5';   // 8 Takte 9/8
const BOST = {arp: {pat: '0> 1 2', step: 0.5, n: 3, range: [40, 59], vel: 0.6, rootLow: true}};
M3.defSong('forest_boss', {
  bpm: 148, meter: 4.5, room: 'forest', wet: 0.27, gain: 0.63,
  tracks: {
    hurdy:   {inst: 'hurdy', vol: 0.42, rev: 0.3, attack: 0.3, release: 0.8},
    hurdyM:  {inst: 'hurdy', vol: 0.75, pan: -0.12, rev: 0.35, legato: 0.98},
    fiddle:  {inst: 'fiddle', vol: 0.95, pan: 0.2, rev: 0.35, legato: 0.97, attack: 0.02},
    whistle: {inst: 'low_whistle', vol: 0.8, pan: -0.2, rev: 0.4, legato: 0.98},
    cello:   {inst: 'f_cello', vol: 0.62, pan: -0.28, rev: 0.35, legato: 0.98, attack: 0.04},
    horns:   {inst: 'f_horns', vol: 0.66, pan: -0.25, rev: 0.4, legato: 0.98, attack: 0.04},
    choir:   {inst: 'f_choir', vol: 0.62, rev: 0.45, attack: 0.12, legato: 1},
    choirP:  {inst: 'f_choiro', vol: 0.42, rev: 0.55, attack: 0.5},
    spic:    {inst: 'f_spic', vol: 0.37, pan: 0.15, rev: 0.22},
    bass:    {inst: 'f_strings', vol: 0.55, pan: -0.05, rev: 0.22, attack: 0.03, release: 0.35},
    str:     {inst: 'f_strings', vol: 0.4, rev: 0.45, attack: 0.3},
    harp:    {inst: 'clarsach', vol: 0.5, pan: 0.32, rev: 0.4},
    drums:   {kit: {k: 'bodhran', t: 'bodhran_hi', l: 'log_lo', h: 'log_hi', b: 'bones'}, vol: 0.74, rev: 0.24},
    boom:    {inst: 'boom', vol: 0.55, rev: 0.35},
  },
  sections: {
    I: {bars: 4, chords: 'Em | Em | F | B7',
      parts: {
        hurdy: 'f e2+b2:9 f2+c3:4.5 f#2+b2:4.5',
        boom:  'f c4:9 c4:9',
        spic:  {arp: {pat: '0> 1 2', step: 0.5, n: 3, range: [40, 55], vel: 0.55, rootLow: true}, chords: 'F | B7', at: 9},
        drums: {grid: {k: 'X........' + 'X.....X..' + 'X..x..X..' + 'X.xX.xXXX', t: dots(18) + '.oo.oo.oo' + '.o..o.RRR', h: dots(9) + '..x..x..x' + dots(18)}, step: 0.5},
        horns: 'r:9 mf f3+c4:4.5 f#3+b3+d#4:4.5',
      }},
    A: {bars: 8, chords: B_A,
      parts: {
        fiddle: 'f ' + BT,
        spic:   BOST,
        bass:   {bass: {pat: '1:1 1:.5', lo: 36, vel: 0.5}},
        hurdy:  'mf ' + B_DRONE,
        horns:  {pad: {n: 2, range: [47, 60], vel: 0.32}},
        drums:  {grid: {k: 'X..x..x..', t: '.oo.oo.oo', l: 'x........' + dots(27)}, step: 0.5},
        boom:   'mf c4:18 c4:18',
      }},
    B: {bars: 8, meter: 3, chords: 'Em | Am | B | B7 | C | B7 | Em | Em',
      parts: {
        horns:  'f e3:1.5 b3:1.5 | c4:2 a3:1 | b3:3~ | b3:3 | g3:1.5 f#3:1.5 | e3:2 d#3:1 | e3:3~ | e3:1.5 r:1.5 |',
        choir:  {notes: 'f e3:1.5 b3:1.5 | c4:2 a3:1 | b3:3~ | b3:3 | g3:1.5 f#3:1.5 | e3:2 d#3:1 | e3:3~ | e3:1.5 r:1.5 |', oct: 1, vel: 0.85},
        spic:   {arp: {pat: '0> 0 0', step: 0.5, n: 1, range: [40, 52], vel: 0.62, rootLow: true}},
        bass:   {bass: {pat: '1:1.5', lo: 36, vel: 0.55}},
        hurdy:  'mf e2+b2:24',
        drums:  {grid: {k: 'X.xX.x', b: '.o..o.', l: 'x.....' + dots(18)}, step: 0.5},
        boom:   'f c4:12 c4:12',
      }},
    C: {bars: 8, meter: 3.5, chords: 'Em | Dm:1 Em:2.5 | Em | Dm:1 Em:2.5 | C | Dm:1 Em:2.5 | Am | F:2 Em:1.5',
      parts: {
        fiddle: 'mf g4:1 f4:1 e4:1.5 | d4:1 e4:2.5 | b4:1 c5:1 b4:1.5 | a4:1 b4:2.5 | g4:1 f4:1 e4:1.5 | d4:1 e4:2.5 | c5:1 b4:1 a4:1.5 | g4:1 f4:1 e4:1.5 |',
        harp:   {arp: {pat: '0> 1 0> 1 0> 1 2', step: 0.5, n: 3, range: [57, 74], vel: 0.42, cont: true}},
        choirP: {pad: {n: 3, range: [52, 67], vel: 0.32}},
        hurdy:  'p e2+b2:28',
        bass:   {bass: {pat: '1:1', lo: 36, vel: 0.42}},
        drums:  {grid: {k: 'X.x.X..', t: '.o.o.oo', h: '....x..'}, step: 0.5, vel: 0.85},
      }},
    A2: {bars: 8, chords: B_A,
      parts: {
        whistle: 'f ' + BT,
        cello:   {notes: 'mf ' + BT, oct: -1},
        choirP:  {pad: {n: 3, range: [55, 69], vel: 0.38}},
        spic:    BOST,
        bass:    {bass: {pat: '1:1 1:.5', lo: 36, vel: 0.52}},
        hurdy:   'mf ' + B_DRONE,
        horns:   {pad: {n: 2, range: [47, 60], vel: 0.4}},
        drums:   {grid: {k: 'X..x..x..', t: '.oo.oo.oo', b: '..o..o..o', l: 'x........'}, step: 0.5},
        boom:    'mf c4:36',
      }},
    E: {bars: 8, meter: 3, chords: 'Em | C/E | Em | C/E | Em | C/E | F | B7', vol: {str: [0.5, 1.2]},
      parts: {
        hurdyM: 'mp e4:1 b3:.5 a#3:1.5 | c#4:1 b3:2 | r:3 | r:3 | e4:1 b3:.5 a#3:1.5 | c#4:1 b3:2 | r:3 | r:3 |',
        whistle:'r:3 | r:3 | p e5:1 b4:.5 a#4:1.5 | c#5:1 b4:2 | r:3 | r:3 | r:3 | r:3 |',
        str:    {pad: {n: 3, range: [55, 67], vel: 0.3}},
        bass:   'p e2:18 f2:3 b1:3',
        drums:  {grid: {l: 'x..x..', h: dots(36) + '..x..x' + 'x.x.xx'}, step: 0.5, vel: 0.7},
        boom:   'mp c4:24',
      }},
    D: {bars: 8, chords: B_A,
      parts: {
        fiddle:  'f ' + BT,
        whistle: 'f ' + BT,
        choir:   {notes: 'f ' + BT, oct: -1, vel: 0.9},
        horns:   {notes: 'f ' + BT, oct: -1, vel: 0.85},
        str:     {pad: {n: 3, range: [55, 70], vel: 0.45}},
        spic:    BOST,
        bass:    {bass: {pat: '1:1 1:.5', lo: 36, vel: 0.58}},
        hurdy:   'f ' + B_DRONE,
        drums:   {grid: {k: 'X..x..X..', t: '.oo.oo.oo', l: 'x.....x..', h: '...x.....'}, step: 0.5},
        boom:    'f c4:18 c4:18',
      }},
    G: {bars: 8, meter: 3.5, chords: 'Em | F | G | F | Em | F | Dm:2 E:1.5 | E',
      parts: {
        choir:  'f g4:1 f4:1 e4:1.5 | f4:1 a4:2.5 | b4:1 a4:1 g4:1.5 | a4:1 f4:2.5 | g4:1 f4:1 e4:1.5 | f4:1 c5:2.5 | a4:1 d5:1 b4:1.5 | g#4:3.5 |',
        horns:  {pad: {n: 3, range: [47, 62], rhythm: '1 1 1.5', art: 'm', vel: 0.5}},
        fiddle: {arp: {pat: '0 1 0 1 2 1 2', step: 0.5, n: 3, range: [64, 79], vel: 0.42, cont: true}},
        spic:   {arp: {pat: '0> 1 0> 1 0> 1 2', step: 0.5, n: 3, range: [40, 59], vel: 0.6, rootLow: true, cont: true}},
        bass:   {bass: {pat: '1:1 1:1 1:1.5', lo: 36, vel: 0.55}},
        hurdy:  'f e2+b2:3.5 f2+c3:3.5 g2+d3:3.5 f2+c3:3.5 e2+b2:3.5 f2+c3:3.5 d2+a2:2 e2+b2:1.5 e2+b2:3.5',
        drums:  {grid: {k: 'X.x.X..', t: '.o.o.oo', l: 'x......', h: dots(49) + 'x.x.xxx'}, step: 0.5},
        boom:   'f c4:14 c4:14',
      }},
  },
  form: ['I', 'A', 'B', 'C', 'A2', 'E', 'D', 'G'], loop: 'A',
});
/* Phase 3: gleiche Takte (taktgleicher Wechsel über song.link), dazu hohe Tremolo-Streicher, Chor-Oberstimme,
   Triolen-Bodhrán und Schläge auf jeder Zählzeit-Gruppe. */
M3.layer('forest_boss', 'forest_boss3', {
  song: {gain: 0.62},
  tracks: {
    trem:   {inst: 'f_trem', vol: 0.32, rev: 0.45, attack: 0.15},
    choirH: {inst: 'f_choir', vol: 0.4, rev: 0.55, attack: 0.3},
    drums2: {kit: {t: 'bodhran_hi', k: 'bodhran'}, vol: 0.85, rev: 0.2, pan: 0.08},
    boom2:  {inst: 'boom', vol: 0.48, rev: 0.3},
  },
  parts: {'*': (k, sec) => {
    const m = sec.meter || 4.5, bars = sec.bars, bar = Math.round(m * 2);   // Achtel je Takt
    return {
      trem:   k === 'E' ? {pad: {n: 2, range: [64, 76], vel: 0.36}} : {pad: {n: 3, range: [64, 81], vel: 0.42}},
      choirH: k === 'I' || k === 'E' ? null : {pad: {n: 3, range: [62, 76], vel: 0.38}},
      drums2: k === 'E' ? {grid: {t: 'o.o.o.'}, step: 0.25, vel: 0.6} : {grid: {t: rep('o', bar * 2), k: m === 3.5 ? 'x...x...x.....' : (m === 3 ? 'x.....x.....' : 'x.....x.....x.....')}, step: 0.25, vel: 0.55},
      boom2:  {notes: 'mf c4:' + m, rep: bars},
    };
  }},
});

/* ======================= Lagerfeuer (3/4, E-Dur) ======================= */
const CM = 'e4:1 b4:.5 c#5:1 a4:.5 | b4:3 | g#4:1 f#4:.5 e4:1 d#4:.5 | e4:3 | c#5:1 b4:.5 a4:1 g#4:.5 | f#4:1.5 a4:1.5 | g#4:1 e4:.5 f#4:1 d#4:.5 | e4:3 |';
const C_A = 'E:1.5 A:1.5 | B | E:1.5 B7:1.5 | E | A | F#m7:1.5 B7:1.5 | E/G#:1.5 B7:1.5 | E';
M3.defSong('forest_camp', {
  bpm: 64, meter: 3, room: 'forest', wet: 0.36, gain: 1.55,
  tracks: {
    harpM:   {inst: 'clarsach', vol: 0.62, pan: 0.18, rev: 0.45},
    harp:    {inst: 'clarsach', vol: 0.42, pan: -0.2, rev: 0.45},
    whistle: {inst: 'low_whistle', vol: 0.62, pan: -0.15, rev: 0.5, legato: 1, attack: 0.08},
    fiddle:  {inst: 'fiddle', vol: 0.7, pan: 0.22, rev: 0.5, legato: 1, attack: 0.12},
    cello:   {inst: 'f_cello', vol: 0.68, pan: -0.25, rev: 0.45, legato: 1, attack: 0.1},
    str:     {inst: 'f_strings', vol: 0.26, rev: 0.55, attack: 1.0, release: 1.6},
    hurdy:   {inst: 'hurdy', vol: 0.2, rev: 0.4, attack: 2, release: 2.5},
    wind:    {inst: 'f_wind', vol: 0.42, rev: 0.15, attack: 3, release: 3},
    fire:    {inst: 'f_fire', vol: 0.55, rev: 0.05, pan: 0.05},
    owl:     {inst: 'owl', vol: 0.32, rev: 0.6, pan: -0.45},
  },
  sections: {
    I: {bars: 2, chords: 'E | E',
      parts: {
        fire:  {grid: {f_fire: 'x.....'}, step: 0.5},
        wind:  'p c4:6',
        harp:  'r:3 pp e3+b3+g#4:3',
      }},
    A: {bars: 8, chords: C_A,
      parts: {
        harpM: 'mp ' + CM,
        harp:  {arp: {pat: 'b 0 1 2 1 0', step: 0.5, n: 3, range: [52, 66], vel: 0.3, blo: 40}},
        str:   {pad: {n: 3, range: [56, 68], vel: 0.26}},
        hurdy: 'pp e2+b2:24',
        fire:  {grid: {f_fire: 'x.....'}, step: 0.5},
        wind:  'pp c4:24',
        owl:   'r:15 p c4:9',
      }},
    B: {bars: 8, chords: 'C#m | A | E | B | C#m | A | F#m | B7sus4:2 B7:1',
      parts: {
        whistle: 'mp g#4:1.5 e4:.5 c#5:1 | b4:1 a4:1 e4:1 | g#4:1.5 f#4:.5 e4:1 | f#4:3 | g#4:1 b4:1 c#5:1 | e5:1.5 c#5:.5 a4:1 | c#5:1 b4:1 a4:1 | b4:2 a4:1 |',
        harp:    {arp: {pat: 'b 0 1 2 1 0', step: 0.5, n: 3, range: [52, 68], vel: 0.28, blo: 40}},
        cello:   {bass: {pat: '1:3', lo: 37, vel: 0.36}},
        str:     {pad: {n: 3, range: [56, 69], vel: 0.24}},
        fire:    {grid: {f_fire: 'x.....'}, step: 0.5},
      }},
    A2: {bars: 8, chords: C_A,
      parts: {
        cello:  {notes: 'mp ' + CM, oct: -1},
        harpM:  {arp: {pat: '0 1 2 3 2 1', step: 0.5, n: 4, range: [59, 76], vel: 0.26}},
        harp:   {bass: {pat: '1:3', lo: 40, vel: 0.3}},
        whistle:'r:3 | r:3 | r:3 | r:3 | pp e5:3 | c#5:1.5 d#5:1.5 | e5:1.5 d#5:1.5 | e5:3 |',
        str:    {pad: {n: 3, range: [56, 68], vel: 0.24}},
        hurdy:  'pp e2+b2:24',
        fire:   {grid: {f_fire: 'x.....'}, step: 0.5},
        wind:   'pp c4:24',
      }},
    C: {bars: 8, chords: 'A | E/G# | F#m | C#m | D | A/C# | Bsus4:2 B:1 | B7',
      parts: {
        fiddle: 'p c#5:2 e5:1 | b4:2 g#4:1 | a4:1 c#5:1 f#5:1 | e5:2 c#5:1 | f#5:2 d5:1 | e5:1 c#5:1 a4:1 | e5:2 d#5:1 | b4:3 |',
        cello:  'p a2:3 | g#2:3 | f#2:3 | c#3:3 | d3:3 | c#3:3 | b2:3 | b2:3 |',
        harp:   {arp: {pat: '0 1 2 1 2 1', step: 0.5, n: 3, range: [57, 71], vel: 0.26}},
        str:    {pad: {n: 3, range: [55, 67], vel: 0.24}},
        fire:   {grid: {f_fire: 'x.....'}, step: 0.5},
        owl:    'r:12 p c4:12',
      }},
    E: {bars: 6, chords: 'E | A/E | E | A/E | E | E', vol: {str: [1, 0.5]},
      parts: {
        harpM: 'p e4:1 b4:.5 c#5:1 a4:.5 | b4:3 | r:3 | r:3 | r:3 | r:3 |',
        harp:  {arp: {pat: '0 r 1 r 2 r', step: 0.5, n: 3, range: [52, 68], vel: 0.24}},
        str:   {pad: {n: 3, range: [52, 66], vel: 0.24}},
        hurdy: 'pp e2+b2:18',
        fire:  {grid: {f_fire: 'x.....'}, step: 0.5},
        wind:  'pp c4:18',
      }},
  },
  form: ['I', 'A', 'B', 'A2', 'C', 'E'], loop: 'A',
});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
