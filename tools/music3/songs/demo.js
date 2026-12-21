/* Instrumenten-Vorführung (nur Hörprobe, kein Spiel-Lied): jedes Instrument kurz solo, Reihenfolge wie README-Tabelle */
(function(M3){
const order = ['strings', 'strings_trem', 'spic', 'pizz', 'cello', 'violin', 'fiddle', 'harp', 'celesta', 'musicbox', 'bell', 'tubular',
  'choir_ah', 'choir_oo', 'choir_male', 'organ', 'organ_soft', 'organ_reed', 'horns', 'horn_solo', 'brass', 'flute', 'low_whistle', 'ney', 'clarinet',
  'oud', 'kanun', 'bouzouki', 'pad', 'drone'];
const PH = {   // kurze Phrase je Instrumentgruppe (d-Moll, 2 Takte)
  sus: 'mf d4+f4+a4:4 | c4+e4+a4:2 d4+f4+a4:2 |', mel: 'mf d4:1 a4:1 bb4:1.5 g4:.5 | a4:4 |', low: 'mf d3:1 a3:1 bb3:1.5 g3:.5 | a3:4 |',
  short: 'mf d4:.5 d4:.5 a4:.5 d4:.5 bb4:.5 d4:.5 a4:.5 g4:.5 | f4:.5 d4:.5 e4:.5 c#4:.5 d4:2 |', hi: 'mf d5:1 a5:1 bb5:1.5 g5:.5 | a5:4 |',
  bass: 'mf d2:4 | a1:2 d2:2 |'};
const pick = n => ({strings: PH.sus, strings_trem: PH.sus, spic: PH.short, pizz: PH.short, cello: PH.low, harp: PH.short, celesta: PH.hi, musicbox: PH.hi, bell: 'mf d3:4 | a3:4 |',
  tubular: PH.hi, choir_ah: PH.sus, choir_oo: PH.sus, choir_male: 'mf d3+a3:4 | c3+a3:2 d3+a3:2 |', organ: PH.sus, organ_soft: PH.mel, organ_reed: PH.low, horns: PH.sus, brass: 'f d3+a3+d4:2 c3+a3+e4:2 | d3+a3+f4:4 |',
  oud: PH.short, kanun: PH.short, bouzouki: PH.short, drone: PH.bass, pad: PH.sus}[n] || PH.mel);
const tracks = {}, sections = {}, form = [];
order.forEach((n, i) => { tracks[n] = {inst: n, vol: 0.85, rev: 0.3, legato: 1}; sections['s' + i] = {bars: 3, parts: {[n]: pick(n) + ' r:4 |'}}; form.push('s' + i); });
tracks.perc = {kit: {t: 'timp', g: 'gran_cassa', a: 'taiko', s: 'snare', c: 'cymbal', m: 'tamtam', b: 'bodhran', d: 'darb_doum', k: 'darb_tek', f: 'frame', x: 'tick', v: 'anvil'}, vol: 0.85, rev: 0.25};
sections.perc = {bars: 6, parts: {perc: {grid: {g: 'X...x...........', a: '........X..x....', s: '................................o.o.X.o.o.o.X.R...',
  b: '................................................X.o.X.o.', d: '................................................................X..k',
  k: '................................................................o..Xo.Xo', f: '........................................................................................X...',
  c: '...........................................................................................X', x: '', v: ''}, step: 0.25}}};
tracks.perc2 = {inst: 'timp', vol: 0.8, rev: 0.3};
sections.perc.parts.perc2 = 'mf d2:1 a2:1 d2:1 a2:1 | d2:4% | r:4 | r:4 | r:4 | r:4 |';
form.push('perc');
M3.defSong('demo_instrumente', {bpm: 90, meter: 4, room: 'hall', wet: 0.25, gain: 1, tracks, sections, form, loop: 0});
})(typeof module === 'object' && module.exports ? require('../engine.js') : self.M3);
