#!/usr/bin/env node
/* Rendert Lieder mit der echten Musik-Engine des Spiels (AUDIO-Block aus der gebauten HTML) plus
   Citadel-Entwurf offline mit node-web-audio-api (deutlich schneller als headless Chromium) -> WAV (32-bit float, kein Abschneiden).
   Aufruf: NODE_PATH=<dir>/node_modules GAME=<html> node render_music.js OUTDIR name[:sek|:loop2] ...
   loop2 = Intro + 2 Loop-Durchläufe + 3 s (zum Prüfen der Nahtstelle). */
const fs = require('fs'), path = require('path');
const wa = require('node-web-audio-api');
Object.assign(globalThis, {OfflineAudioContext: wa.OfflineAudioContext, AudioContext: wa.AudioContext});
globalThis.window = globalThis; globalThis.OPT = {}; globalThis.FASTFWD = false;
const GAME = process.env.GAME || '/home/claude/src/game.html';
const src = fs.readFileSync(GAME, 'utf8');
let blk = src.slice(src.indexOf('/* === AUDIO START === */'), src.indexOf('/* === AUDIO END === */'));
blk = blk.replace('  return {music, sfx,', `  function extend(p){ Object.assign(SC, p.sc || {}); (p.drums || []).forEach(k => DRUMS.add(k));
    Object.assign(INST, p.inst({osc, gainEnv, decayEnv, lp, bp, hp, noiseSrc, out, vibrato, rnd, hz, INST})); }
  return {extend, _int: {graph, songBus, scheduleBar, setDelayTime}, music, sfx,`);
blk = blk.replace(/if\(A\.ok && typeof addEventListener[\s\S]*?\n  \}\n/, '');   // keine Live-Wiedergabe
const draft = fs.readFileSync(path.join(__dirname, 'citadel_music.js'), 'utf8').replace(/if\(typeof module[^\n]*/, '');
const {AUDIO, SONGS} = new Function(blk + '\n' + draft + `
  AUDIO.extend(CITADEL_MUSIC); Object.assign(SONGS, CITADEL_MUSIC.songs); SONGS.citadel_boss3 = CITADEL_MUSIC.boss3(SONGS.citadel_boss);
  return {AUDIO, SONGS};`)();

/* Wie AUDIO.renderSong, aber Takte schrittweise einplanen (suspend/resume) – sonst wächst die Rechenzeit
   mit der Zahl vorab geplanter Knoten stark an. Klanglich identisch. */
async function renderInc(name, secs, sr = 44100){
  const {graph, songBus, scheduleBar, setDelayTime} = AUDIO._int, song = SONGS[name], bs = AUDIO.compile(song);
  const ctx = new OfflineAudioContext(2, Math.ceil(sr * secs), sr), g = graph(ctx, ctx.destination);
  g.master.gain.value = 1; g.music.gain.value = 1; setDelayTime(g, song);
  const bus = songBus(ctx, g); let t = 0.05, i = 0;
  const fill = until => { while(t < Math.min(until, secs)){ t += scheduleBar(bus, song, bs[i], t); i++; if(i >= bs.length) i = song.loopBar || 0; } };
  fill(3);
  for(let k = 1; k * 2 < secs - 1; k++){ const at = k * 2; ctx.suspend(at).then(() => { fill(at + 4); ctx.resume(); }, () => fill(secs)); }
  return ctx.startRendering();
}
(async () => {
  const outDir = process.argv[2]; fs.mkdirSync(outDir, {recursive: true});
  for(const job of process.argv.slice(3)){
    const [name, arg = 'loop2'] = job.split(':'), s = SONGS[name], bars = AUDIO.compile(s), bd = s.beats * 60 / s.bpm, lb = s.loopBar || 0;
    const intro = lb * bd, loop = (bars.length - lb) * bd, secs = arg === 'loop2' ? intro + 2 * loop + 3 : +arg;
    const t0 = Date.now(), buf = await renderInc(name, secs), L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length;
    const data = Buffer.alloc(n * 8); let pk = 0;
    for(let i = 0; i < n; i++){ pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
      data.writeFloatLE(L[i], 8 * i); data.writeFloatLE(R[i], 8 * i + 4); }
    const h = Buffer.alloc(44), sr = buf.sampleRate;
    h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
    h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
    const fn = path.join(outDir, name + '.wav'); fs.writeFileSync(fn, Buffer.concat([h, data]));
    console.log(`${name}: ${secs.toFixed(1)}s peak ${pk.toFixed(3)} intro ${intro.toFixed(2)}s loop ${loop.toFixed(2)}s (${((Date.now() - t0) / 1000).toFixed(0)}s) -> ${fn}`);
  }
})().catch(e => { console.error(e); process.exit(1); });
