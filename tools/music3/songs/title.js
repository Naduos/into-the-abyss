/* ===== Titel / Hauptmenü – "Into the Abyss" (d-Moll, 63 BPM, 4/4, ca. 2:40, Loop ab A) =====
   Stellt das Leitmotiv "Abyss" vollständig vor:
     Frage   d a bb g | a      (1 5 b6 4 | 5)   – Aufstieg zur Quinte, Seufzer b6->5 über die 4 zurück
     Antwort f e d c# | d      (b3 2 1 7 | 1)   – Abstieg in die Tiefe, Leitton -> Grundton
   Form: I Intro (Glocke, Drone, Chor-Ahnung, Celesta-Splitter) – A Cello solo stellt das Motiv vor –
         A2 Violinen übernehmen, Cello mit Gegenstimme, Chor – B Paralleldur F, neues Thema (Violinen + Chor), Neapolitaner Eb –
         C Höhepunkt: Motiv augmentiert in Chor + Hörnern über Eb (bII), Violinen-Gegenstimme, Harfe 16tel, Pauken, Tamtam –
         D Coda: Motiv als Erinnerung in der Celesta, Halbschluss A/D -> Loop zu A. */
(function(M3){
M3.defSong('title', {
  bpm: 63, meter: 4, room: 'title', wet: 0.34, gain: 0.69,
  tracks: {
    drone:  {inst: 'drone', vol: 0.42, rev: 0.25},
    bell:   {inst: 'bell', vol: 0.5, rev: 0.55, pan: -0.12},
    cello:  {inst: 'cello', vol: 0.95, pan: -0.22, rev: 0.4, legato: 1, attack: 0.07},
    vln:    {inst: 'strings', vol: 0.78, pan: 0.18, rev: 0.45, attack: 0.1, legato: 1},
    str:    {inst: 'strings', vol: 0.5, rev: 0.5, attack: 0.55, release: 1.2},
    bass:   {inst: 'strings', vol: 0.55, pan: -0.06, rev: 0.32, attack: 0.18, release: 0.9},
    choir:  {inst: 'choir_oo', vol: 0.5, rev: 0.6, attack: 0.8, release: 1.6},
    choirA: {inst: 'choir_ah', vol: 0.6, rev: 0.6, attack: 0.3, release: 1.2, legato: 1},
    harp:   {inst: 'harp', vol: 0.52, pan: 0.34, rev: 0.45},
    cel:    {inst: 'celesta', vol: 0.45, pan: 0.28, rev: 0.55},
    horns:  {inst: 'horns', vol: 0.62, pan: -0.3, rev: 0.5, attack: 0.12, legato: 1},
    timp:   {inst: 'timp', vol: 0.62, rev: 0.4},
    tam:    {inst: 'tamtam', vol: 0.4, rev: 0.6},
  },
  sections: {
    I: {bars: 4, chords: 'Dm | Gm/D | Bb/D | A/D',
      vol: {str: [0.35, 1]},
      parts: {
        drone: 'p d2:16',
        bell:  'mp d3:12 p d3:4',
        str:   {pad: {n: 4, range: [50, 69], vel: 0.4}},
        bass:  'p d2:16',
        choir: 'r:8 pp d4+g4+bb4:4 c#4+e4+a4:4',
        cel:   'r:14 pp a5:.5 bb5:1.5',
      }},
    A: {bars: 8, chords: 'Dm:2 Gm/Bb:2 | Asus4:2 A:2 | Bb:2 A7:2 | Dm:2 Dm/C:2 | Gm:2 C:2 | F:3 Bb:1 | Gm:2 A7:2 | Dm:2 A:2',
      parts: {
        cello: 'mp d3:1 a3:1 bb3:1.5> g3:.5 | a3:4 | f3:1 e3:1 d3:1.5 c#3:.5 | d3:3 r:1 | bb3:1 c4:1 d4:1.5 e4:.5 | f4:2 e4:1 d4:1 | e4:1.5 d4:.5 c#4:1 e4:1 | d4:2 r:1 a3:1 |',
        harp:  {arp: {pat: '0 1 2 3 2 1 2 1', step: 0.5, n: 4, range: [50, 72], vel: 0.48}},
        str:   {pad: {n: 4, range: [50, 70], vel: 0.4}},
        bass:  {bass: {pat: '1:4', lo: 36, vel: 0.5}},
        bell:  'p d3:32',
      }},
    A2: {bars: 8, chords: 'Dm:2 Gm/Bb:2 | Asus4:2 A:2 | Bb:2 A7:2 | Dm:2 Dm/C:2 | Gm:2 C:2 | F:3 Bb:1 | Gm:2 A7:2 | Dm:2 A:2',
      parts: {
        vln:   'mf d4:1 a4:1 bb4:1.5> g4:.5 | a4:4 | f4:1 e4:1 d4:1.5 c#4:.5 | d4:3 r:1 | bb4:1 c5:1 d5:1.5 e5:.5 | f5:1.5 g5:.5 a5:1 bb5:1 | g5:1.5 f5:.5 e5:1 c#5:1 | d5:2 r:1 a4:1 |',
        cello: 'mp f3:2 g3:2 | e3:4 | d3:2 c#3:2 | d3:2 c3:2 | bb2:2 c3:2 | a2:3 bb2:1 | g2:2 a2:2 | d3:2 a2:2 |',
        choir: {pad: {n: 3, range: [57, 72], vel: 0.42}},
        harp:  {arp: {pat: '0 2 1 3 2 1 0 1', step: 0.5, n: 4, range: [52, 74], vel: 0.45}},
        horns: {pad: {n: 2, range: [53, 64], vel: 0.34}},
        str:   {pad: {n: 4, range: [48, 67], vel: 0.38}},
        bass:  {bass: {pat: '1:4', lo: 36, vel: 0.42}},
        timp:  'r:28 p a2:4%',
      }},
    B: {bars: 8, chords: 'F | C/E | Dm:2 Dm/C:2 | Bb | Gm7:2 C:2 | F/A:2 Bb:2 | Gm:2 Eb:2 | A7sus4:2 A7:2',
      vol: {vln: [0.9, 1.05]},
      parts: {
        vln:    'mf c5:1.5 a4:.5 f5:2 | e5:3 d5:.5 c5:.5 | d5:1.5 e5:.5 f5:1 a5:1 | f5:3 d5:.5 bb4:.5 | d5:2 e5:2 | f5:1.5 e5:.5 d5:2 | d5:1 bb4:1 eb5:1> g5:1 | e5:2 d5:1 c#5:1 |',
        choirA: {notes: 'p c5:1.5 a4:.5 f5:2 | e5:3 d5:.5 c5:.5 | d5:1.5 e5:.5 f5:1 a5:1 | f5:3 d5:.5 bb4:.5 | d5:2 e5:2 | f5:1.5 e5:.5 d5:2 | d5:1 bb4:1 eb5:1 g5:1 | e5:2 d5:1 c#5:1 |', oct: -1},
        cello:  'mp a3:2 c4:2 | g3:4 | f3:2 a3:2 | d4:2 bb3:2 | bb3:2 g3:2 | a3:2 f3:2 | g3:2 bb3:2 | a3:2 g3:2 |',
        cel:    {arp: {pat: '3 r 2 r 1 r 2 r', step: 0.5, n: 4, range: [72, 86], vel: 0.36}},
        harp:   {arp: {pat: '0 1 2 3 4 3 2 1', step: 0.5, n: 5, range: [45, 72], vel: 0.42}},
        str:    {pad: {n: 4, range: [48, 66], vel: 0.42}},
        bass:   {bass: {pat: '1:2 5:2', lo: 36, vel: 0.5}},
        horns:  {pad: {n: 2, range: [50, 62], vel: 0.42}, chords: 'Gm7:2 C:2 | F/A:2 Bb:2 | Gm:2 Eb:2 | A7sus4:2 A7:2', at: 16},
        timp:   'r:28 mp a2:4%',
      }},
    C: {bars: 8, chords: 'Dm | Eb | Dm/A:2 A:2 | A:2 A7:2 | Bb:2 C:2 | Gm:3 A:1 | Dm:2 F/C:2 | Bb:2 A7:2',
      parts: {
        choirA: 'f d4:2 a4:2 | bb4:3> g4:1 | a4:4~ | a4:4 | f4:2 e4:2 | d4:3 c#4:1 | d4:4~ | d4:2 c#4:2 |',
        horns:  'f d4:2 a4:2 | bb4:3> g4:1 | a4:4~ | a4:4 | f4:2 e4:2 | d4:3 c#4:1 | d4:4~ | d4:2 c#4:2 |',
        vln:    'mf f5:2 a5:2 | g5:2 bb5:2 | a5:2 e5:2 | c#6:2 g5:2 | bb5:2 g5:2 | bb5:2 g5:1 e5:1 | f5:2 a5:2 | f5:2 e5:2 |',
        harp:   {arp: {pat: '0 1 2 3 4 5 4 3 2 1 2 3 4 3 2 1', step: 0.25, n: 6, range: [45, 81], vel: 0.4}},
        str:    {pad: {n: 5, range: [48, 72], vel: 0.56}},
        bass:   {bass: {pat: '1:2', lo: 36, vel: 0.62}},
        cello:  {bass: {pat: '1:2 8:2', lo: 38, vel: 0.5}},
        timp:   'f d2:4 | eb2:4 | a2:4 | a2:2 a2:1 a2:1 | bb2:2 c3:2 | g2:3 a2:1 | d2:4 | mf a2:4% |',
        tam:    'mf d4:32',
        bell:   'mf d3:32',
      }},
    D: {bars: 6, chords: 'Dm | A/D | Bb/D | Dm | Gm/D | A/D',
      vol: {str: [0.9, 0.6]},
      parts: {
        cel:   'mp d5:1 a5:1 bb5:1.5 g5:.5 | a5:4 | f5:1 e5:1 d5:1.5 c#5:.5 | d5:4 | r:4 | r:4 |',
        harp:  {arp: {pat: '0 r 1 r 2 r 1 r', step: 0.5, n: 3, range: [50, 69], vel: 0.34}},
        str:   {pad: {n: 4, range: [50, 69], vel: 0.36}},
        drone: 'p d2:24',
        choir: 'r:16 pp d4+g4+bb4:4 c#4+e4+a4:4',
        bell:  'r:16 p d3:8',
        timp:  'r:20 pp a2:4%',
      }},
  },
  form: ['I', 'A', 'A2', 'B', 'C', 'D'], loop: 'A',
});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
