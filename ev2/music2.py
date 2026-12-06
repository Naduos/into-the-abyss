# 06.12.: Musik pro Spielbereich (Erkundung / Kampf / Boss / Boss-Phase 3 / Lagerfeuer) mit taktgenauem Crossfade.
# Wird am Ende von c30.py per exec gestartet. Ändert nur den Sequenzer in AUDIO (mehrere Lieder gleichzeitig,
# Überblendung am Taktende) und hängt die Musikdaten an: c30/music_citadel.js (Citadel, noch ohne Biom),
# c30/music2_songs.js (neue Lieder + Instrumente), c30/music2.js (Wahl des Lieds nach Spielbereich).
_M2 = '/home/claude/ev2/c30/'
R("""  function pump(){
    const c = A.cur; if(!c || !A.ctx) return;
    while(c.t < A.ctx.currentTime + 1.5){
      const bars = compile(SONGS[c.name]);
      c.t += scheduleBar(c.bus, SONGS[c.name], bars[c.bar], c.t);
      c.bar++; if(c.bar >= bars.length) c.bar = SONGS[c.name].loopBar || 0;
    }
  }
  function stop(cur, fade){
    if(!cur) return; const now = A.ctx.currentTime;
    cur.bus.nodes.forEach(n => { n.gain.cancelScheduledValues(now); n.gain.setValueAtTime(n.gain.value, now); n.gain.linearRampToValueAtTime(0, now + fade); });
    setTimeout(() => cur.bus.nodes.forEach(n => { try { n.disconnect(); } catch(e){} }), fade * 1000 + 3500);
  }
  function start(name){
    if(!A.ctx) return;
    if(A.cur && A.cur.name === name) return;
    stop(A.cur, 2.2); A.cur = null;
    if(!name || !SONGS[name]) return;
    const bus = songBus(A.ctx, A.g), now = A.ctx.currentTime;
    bus.out.gain.setValueAtTime(0, now); bus.out.gain.linearRampToValueAtTime(1, now + 1.5);
    setDelayTime(A.g, SONGS[name]);
    A.cur = {name, bus, bar: 0, t: now + 0.25};
    pump();
  }
  function music(name){ A.want = name; if(A.ctx) start(name); }""", """  /* Sequenzer mit Überblendung (06.12.): das alte Lied läuft während der Blende weiter (wird weiter eingeplant),
     das neue setzt auf einer Taktgrenze des alten ein (notfalls Schlaggrenze, wenn der Takt zu lang ist).
     Gleich gebaute Liedpaare (song.link, z. B. Boss -> Boss Phase 3) laufen ab demselben Takt weiter. */
  function pumpOne(c, until){
    const s = SONGS[c.name]; if(!s) return; const bars = compile(s);
    while(c.t < until){
      (c.hist = c.hist || []).push([c.t, c.bar]); if(c.hist.length > 16) c.hist.shift();
      c.t += scheduleBar(c.bus, s, bars[c.bar], c.t);
      c.bar++; if(c.bar >= bars.length) c.bar = s.loopBar || 0;
    }
  }
  function pump(){
    if(!A.ctx) return; const now = A.ctx.currentTime;
    if(A.cur) pumpOne(A.cur, now + 1.5);
    A.old = (A.old || []).filter(o => {
      if(now > o.end + 4){ o.bus.nodes.forEach(n => { try { n.disconnect(); } catch(e){} }); return false; }   // Nachhall abgewartet
      pumpOne(o, Math.min(now + 1.5, o.end)); return true; });
  }
  function fadeBus(bus, dir, t, dur, lin){                // dir 1 = ein, 0 = aus; gleiche Leistung (sin/cos), lin = gleiche Amplitude
    const now = A.ctx.currentTime; t = Math.max(now, t);
    bus.nodes.forEach(n => { const p = n.gain, v0 = dir ? 1 : p.value;
      if(p.cancelAndHoldAtTime){ try { p.cancelAndHoldAtTime(now); } catch(e){ p.cancelScheduledValues(now); } } else p.cancelScheduledValues(now);
      if(dir) p.setValueAtTime(0, now);
      p.setValueAtTime(dir ? 0 : v0, t);
      for(let i = 1; i <= 16; i++){ const x = i / 16, g = lin ? (dir ? x : 1 - x) : (dir ? Math.sin(x * Math.PI / 2) : Math.cos(x * Math.PI / 2));
        p.linearRampToValueAtTime(Math.max(0, g * v0), t + dur * x); } });
  }
  function stop(cur, fade){ if(!cur) return; const now = A.ctx.currentTime; fadeBus(cur.bus, 0, now, fade); cur.end = now + fade; (A.old = A.old || []).push(cur); }
  function start(name, opt){
    if(!A.ctx) return; opt = opt || {};
    if(A.cur && A.cur.name === name) return;
    const now = A.ctx.currentTime, s = SONGS[name];
    let c = A.cur, slot = null; A.cur = null;
    if(c && c.t0 > now + 0.05){                          // Wechsel noch nicht hörbar: dieses Lied fällt weg, das neue übernimmt seinen Einsatz
      fadeBus(c.bus, 0, now, 0.05, true); c.end = now; (A.old = A.old || []).push(c); slot = c.slot; c = null; }
    if(!name || !s){ stop(c, opt.fade || 2.2); return; }
    const bus = songBus(A.ctx, A.g), n = {name, bus, bar: 0};
    if(slot){ n.t = n.t0 = slot.t0; n.slot = slot; fadeBus(bus, 1, slot.fs, slot.fd, slot.lin); }
    else if(!c){ n.t = n.t0 = now + 0.25; fadeBus(bus, 1, now, 1.5, true); }
    else {
      const os = SONGS[c.name], cont = s.link === c.name, F = cont ? 1.2 : (opt.fade || 2.4);
      const bd = os.beats * 60 / os.bpm, early = now + 0.2;
      let st = bd, tb = c.t - Math.floor((c.t - early) / st) * st;
      if(!cont && tb - now > 2.6){ st = 60 / os.bpm; tb = c.t - Math.floor((c.t - early) / st) * st; }
      if(cont){ const h = Math.abs(c.t - tb) < 0.01 ? [c.t, c.bar] : (c.hist || []).find(x => Math.abs(x[0] - tb) < 0.01); if(h && h[1] < compile(s).length) n.bar = h[1]; }
      const fs = Math.max(now + 0.02, tb - (cont ? 0.2 : F * 0.5));   // Mitte der Blende auf dem Taktstrich
      n.t = n.t0 = tb; n.slot = {t0: tb, fs, fd: F, lin: cont};
      fadeBus(bus, 1, fs, F, cont); fadeBus(c.bus, 0, fs, F, cont); c.end = fs + F; (A.old = A.old || []).push(c);
    }
    if(opt.skip && n.bar === 0 && s.loopBar && (c || slot)) n.bar = s.loopBar;   // aus einem anderen Lied: ruhiges Intro überspringen (Kampf setzt voll ein)
    A.g.dly.delayTime.setTargetAtTime(Math.min(1.9, 60 / s.bpm * 0.75), n.t0, 0.1);
    A.cur = n; pump();
  }
  function music(name, opt){ A.want = name; A.wantOpt = opt; if(A.ctx) start(name, opt); }""")
R("""    if(A.want) start(A.want);""", """    if(A.want) start(A.want, A.wantOpt);""")
R("""  return {music, sfx, volumes, resume, renderSong, renderSfx, songLength, compile, get state(){ return A; }};""",
  """  function extend(p){ Object.assign(SC, p.sc || {}); (p.drums || []).forEach(k => DRUMS.add(k));   // weitere Instrumente/Tonleitern (Musik pro Bereich, Citadel)
    Object.assign(INST, p.inst({osc, gainEnv, decayEnv, lp, bp, hp, noiseSrc, out, vibrato, rnd, hz, INST})); }
  return {music, sfx, volumes, resume, renderSong, renderSfx, songLength, compile, extend, _int: {graph, songBus, scheduleBar, setDelayTime, pump}, get state(){ return A; }};""")
_m2js = '\n'.join(open(_M2 + f).read() for f in ['music_citadel.js', 'music2_songs.js', 'music2.js'])
_m2s = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_m2s.end(1)] + '\n/* === MUSIC2 (06.12.) === */\n' + _m2js + '\n' + s[_m2s.end(1):]
