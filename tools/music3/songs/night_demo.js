/* Nacht: Vorführung der Zusatzinstrumente (nur Hörprobe, kein Spiel-Lied) */
(function(M3){
M3.defSong('night_demo', {bpm: 90, meter: 4, room: 'night', wet: 0.3, gain: 1,
  tracks: {harpsi: {inst: 'harpsi', vol: 0.8}, cbass: {inst: 'cbass', vol: 0.8, legato: 1}, glass: {inst: 'glass', vol: 0.8, legato: 1},
    fx: {kit: {c: 'crickets', o: 'owl', w: 'wind'}, vol: 0.8}},
  sections: {
    a: {bars: 3, parts: {harpsi: 'mf e4:.5 b4:.5 c5:.5 a4:.5 b4:1 e3+b3+e4:1 | g4:.5 f#4:.5 e4:.5 d#4:.5 e4:2 | r:4 |'}},
    b: {bars: 3, parts: {cbass: 'mf e1:2 b1:2 | e2:2 e1:2 | r:4 |'}},
    c: {bars: 3, parts: {glass: 'mf e4:1 b4:1 c5:1.5 a4:.5 | b4+e5:4 | r:4 |'}},
    d: {bars: 4, parts: {fx: {grid: {c: 'X...', o: '....X...', w: 'X...............'}, step: 1}}},
  },
  form: ['a', 'b', 'c', 'd'], loop: 0});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
