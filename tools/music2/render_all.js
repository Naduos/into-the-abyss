#!/usr/bin/env node
/* Hörproben für die Musik pro Spielbereich – mit der echten Engine aus der gebauten HTML (AUDIO-Block)
   plus ev2/c30/music_citadel.js + music2_songs.js, offline mit node-web-audio-api -> WAV (32-bit float).
   Aufruf: NODE_PATH=<nwa>/node_modules GAME=<html> node render_all.js OUTDIR job ...
     song:NAME:SEK                einzelnes Lied
     trans:NAME@SEK,NAME@SEK,...:ENDE  Übergänge über den echten Sequenzer (AUDIO.music + pump, Überblendung am Takt)
     check                        Takt-/Notenzahl aller Phrasen prüfen */
const fs = require('fs'), path = require('path');
const wa = require('node-web-audio-api');
Object.assign(globalThis, {OfflineAudioContext: wa.OfflineAudioContext, AudioContext: undefined, webkitAudioContext: undefined});
globalThis.window = globalThis; globalThis.OPT = {}; globalThis.FASTFWD = false;
const GAME = process.env.GAME || '/home/claude/src/game.html', EV = path.join(__dirname, '../../ev2/c30/');
const src = fs.readFileSync(GAME, 'utf8');
let blk = src.slice(src.indexOf('/* === AUDIO START === */'), src.indexOf('/* === AUDIO END === */'));
if(!blk.includes('function extend(p)')) throw new Error('AUDIO ohne extend – Build mit ev2/music2.py nötig');
const data = ['music_citadel.js', 'music2_songs.js'].map(f => fs.readFileSync(EV + f, 'utf8').replace(/if\(typeof module[^\n]*/, '')).join('\n');
const {AUDIO, SONGS} = new Function(blk + '\n' + data + '\n mus2Register(AUDIO, SONGS); return {AUDIO, SONGS};')();

function check(){
  let bad = 0;
  for(const [name, s] of Object.entries(SONGS)){
    const per = s.beats * s.spb / (s.mres || 1);
    for(const [k, ph] of Object.entries(s.ph)){
      const cb = ph.ch.split('|').length;
      if(ph.m){ const mb = ph.m.split('|').map(x => x.trim().split(/\s+/));
        if(mb.length !== cb){ console.log(`${name}.${k}: ${mb.length} Melodietakte, ${cb} Akkordtakte`); bad++; }
        mb.forEach((b, i) => { if(b.length !== per){ console.log(`${name}.${k} Takt ${i + 1}: ${b.length} statt ${per}`); bad++; } }); }
    }
    for(const sec of s.form) if(!s.ph[sec.p]) { console.log(`${name}: Phrase ${sec.p} fehlt`); bad++; }
    try { AUDIO.compile(s); } catch(e){ console.log(name, 'compile', e.message); bad++; }
  }
  console.log(bad ? `check: ${bad} Fehler` : `check ok (${Object.keys(SONGS).length} Lieder)`);
}
function wav(fn, buf){
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, d = Buffer.alloc(n * 8); let pk = 0;
  for(let i = 0; i < n; i++){ pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); d.writeFloatLE(L[i], 8 * i); d.writeFloatLE(R[i], 8 * i + 4); }
  const h = Buffer.alloc(44), sr = buf.sampleRate;
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  fs.writeFileSync(fn, Buffer.concat([h, d])); return pk;
}
/* Echter Sequenzer: AUDIO.state bekommt einen Offline-Kontext, pump läuft alle 0,12 s (wie setInterval im Spiel). */
async function renderLive(plan, secs, sr = 44100){
  const A = AUDIO.state, {graph, pump} = AUDIO._int, ctx = new OfflineAudioContext(2, Math.ceil(sr * secs), sr);
  A.ctx = ctx; A.g = graph(ctx, ctx.destination); A.cur = null; A.old = []; A.want = null; A.g.master.gain.value = 1; A.g.music.gain.value = 1;
  const ev = plan.map(([name, at, opt]) => ({name, at, opt})).sort((a, b) => a.at - b.at), log = [];
  let lastT = 0; const tick = t => { if(t - lastT > 0.5) log.push(`Lücke im Takt-Takt: ${lastT.toFixed(2)} -> ${t.toFixed(2)}`); lastT = t; if(A.cur && A.cur.t < t + 0.3 && t > 1) log.push(`Unterlauf ${t.toFixed(2)}: ${A.cur.name} t=${A.cur.t.toFixed(2)}`); for(const e of ev) if(!e.done && e.at <= t + 1e-6){ e.done = 1; AUDIO.music(e.name, e.opt);
      const c = A.cur; log.push(`${t.toFixed(2)}s -> ${e.name}: Einsatz ${c ? c.t0.toFixed(2) : '-'}s, Takt ${c ? c.bar : '-'}`); } pump(); };
  tick(0);
  for(let t = 0.12; t < secs - 0.2; t += 0.12){ const tt = Math.round(t * sr / 128) * 128 / sr; try { ctx.suspend(tt).then(() => { tick(tt); ctx.resume(); }, () => {}); } catch(e){} }   // einzelne Fehlschläge: Vorlauf 1,5 s deckt ab
  const buf = await ctx.startRendering(); A.ctx = null; return {buf, log};
}
process.on('unhandledRejection', e => console.warn('skip', e && e.message));
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, {recursive: true});
  for(const job of process.argv.slice(3)){
    if(job === 'check'){ check(); continue; }
    const [kind, spec, end] = job.split(':'), t0 = Date.now();
    if(kind === 'song'){
      const {buf} = await renderLive([[spec, 0]], +end); const pk = wav(path.join(out, spec + '.wav'), buf);
      console.log(`${spec}: ${end}s peak ${pk.toFixed(3)} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    } else if(kind === 'trans'){
      const [label, list] = spec.split('='), plan = list.split(',').map(x => { const [n, a, f, k] = x.split('@'); return [n, +a, f ? {fade: +f, skip: !!k} : undefined]; });
      const {buf, log} = await renderLive(plan, +end); const pk = wav(path.join(out, label + '.wav'), buf);
      console.log(`${label}: ${end}s peak ${pk.toFixed(3)}\n  ` + log.join('\n  '));
    }
  }
})().catch(e => { console.error(e); process.exit(1); });
