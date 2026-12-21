/* Hörprobe der Berg-Instrumente (instruments_mountain.js), je Instrument kurz solo – kein Spiel-Lied */
(function(M3){
const L = [
  ['mt_hardanger', 'mf b4:1.5 e5:.5 f#5:.75 e5:.25 g5:1 | f#5:1.5 e5:.5 d5:2 |'],
  ['mt_lyre', 'mf e4:.5 b4:.5 e5:.5 g5:.5 f#5:.5 d5:.5 b4:.5 a4:.5 | e4+b4+e5:4 |'],
  ['mt_throat', 'mf e2:8 |'],
  ['mt_overtone', 'mf b4:1 e5:1 f#5:1 e5:1 | b5:2 e5:2 |'],
  ['mt_hum', 'mf e2+b2+e3+g3:4 | d2+a2+d3+f#3:4 |'],
  ['mt_lur', 'mf e3:1.5 b3:2.5 | f e4:2 b3:2 |'],
  ['mt_wind', 'mf e4:4 g4:4 |'],
  ['mt_crystal', 'mf e5:1 b4:1 f#5:1 g5:1 | e5+b5:4 |'],
];
const tracks = {}, sections = {}, form = [];
L.forEach(([n, ph], i) => { tracks[n] = {inst: n, vol: 0.85, rev: 0.35, legato: 1}; sections['s' + i] = {bars: 3, parts: {[n]: ph + ' r:4 |'}}; form.push('s' + i); });
tracks.perc = {kit: {d: 'mt_drum', f: 'mt_frame', t: 'taiko', r: 'taiko_rim', x: 'mt_fire'}, vol: 0.85, rev: 0.25};
sections.perc = {bars: 4, parts: {perc: {grid: {d: 'X.......x.......', f: '................x.o.x.o.X.o.o.o.', t: '................................X..x..X.X.......', r: '', x: '................................................X...............'}, step: 0.25}}};
form.push('perc');
M3.defSong('demo_mountain', {bpm: 80, meter: 4, room: 'peaks', wet: 0.3, gain: 1, tracks, sections, form, loop: 0});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
