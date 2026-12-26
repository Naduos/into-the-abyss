/* 13.12. Sound-Mix (grafiker): aeusserster AUDIO.sfx-Wrapper fuer alle Klaenge, die ueber AUDIO.sfx laufen
   (auch die spaeter eingehaengten Wrapper wie execfx, ferrycoin, Citadel-Tode, die direkt auf A.g.sfx spielen).
   Pro Aufruf: Pegel-Trim je Klang (Messung Offline-Rendering, Ziel je Kategorie), Lowshelf gegen reinen Tiefbass,
   Obertonschicht fuer basslastige Klaenge (hoerbar auf Laptop-Lautsprechern), Mitten-Schicht je Angriffsart
   (Knacken / Klatschen / Metall / Magie, 0,8-3 kHz), Tiefpass fuer schrille Klaenge.
   Lautstaerke-Regler (Master/SFX/Musik) wirken weiter, alles landet auf dem normalen SFX-Bus. */
const SNDMIX = (() => {
  // Pegelkorrektur in dB (aus tools-Messung 13.12., /tmp/sndmix/bericht.md); Schluessel: name, name:k, atk:k! = letzter Treffer
  const T = {'acwhisper': 7.0, 'atk:axe': 1.5, 'atk:axe!': 1.5, 'atk:beam': 3.0, 'atk:beam!': 2.5, 'atk:bite': 1.0, 'atk:bite!': 2.5, 'atk:chain': 3.5, 'atk:chain!': 3.5, 'atk:claw': 5.5, 'atk:claw!': 5.5, 'atk:dagger': 8.5, 'atk:dagger!': 9.0, 'atk:dream': 5.5, 'atk:dream!': 5.5, 'atk:fire': 2.0, 'atk:fire!': 1.5, 'atk:holy': 6.5, 'atk:holy!': 6.5, 'atk:ice': 7.5, 'atk:ice!': 8.0, 'atk:light': 12.0, 'atk:light!': 12.0, 'atk:vine': 5.0, 'atk:vine!': 5.5, 'atk:maul': 1.5, 'atk:maul!': 1.5, 'atk:ram': 2.5, 'atk:ram!': 3.0, 'atk:peck': 1.5, 'atk:peck!': 2.0, 'atk:venom': 5.0, 'atk:venom!': 5.0, 'atk:water': 3.5, 'atk:water!': 3.0, 'atk:poison': 4.5, 'atk:poison!': 5.0, 'atk:shadow': 5.0, 'atk:shadow!': 5.0, 'atk:spear': 6.0, 'atk:spear!': 6.5, 'atk:tentacle': 4.5, 'atk:tentacle!': 5.0, 'atk:wind': 5.5, 'atk:wind!': 5.5, 'atk:zaparrow': 3.0, 'atk:zaparrow!': 2.5, 'bleed': 12.5, 'block': 12.0, 'card': 1.0, 'coin': 0.0, 'coinloss': 3.0, 'critfx': 14.0, 'cthulhu': -5.0, 'dbf:benedBurn': 7.0, 'dbf:binding': 5.0, 'dbf:bleed': 7.5, 'dbf:brittle': 12.0, 'dbf:burn': 8.5, 'dbf:bwSilenced': 3.5, 'dbf:condemned': 4.0, 'dbf:corruptedMind': 9.0, 'dbf:drained': 8.5, 'dbf:frozen': 5.0, 'dbf:hShut': 12.0, 'dbf:hauled': 6.5, 'dbf:hunted': 6.0, 'dbf:ice': 11.0, 'dbf:mark': 4.5, 'dbf:owed': 11.0, 'dbf:paralyze': 9.0, 'dbf:poison': 5.5, 'dbf:radiance': 7.0, 'dbf:rust': 11.0, 'dbf:scorch': 8.5, 'dbf:sentence': 4.0, 'dbf:sfBribed': 11.0, 'dbf:spotted': 9.0, 'dbf:strings': -2.0, 'dbf:vulnerable': 11.0, 'dbf:weak': 10.5, 'death:citadel': 9.0, 'death:desert': 5.0, 'death:forest': 3.5, 'death:mountain': 4.0, 'death:night': 5.0, 'dottick:burn': 11.5, 'dottick:poison': 11.0, 'ferrycoin': 2.5, 'fuse': -5.5, 'gong': 1.0, 'heal': 5.5, 'heartbeat': 2.0, 'hit': 16.0, 'hit:blocked': 6.0, 'hit:hero': 15.0, 'nfpunch': 12.0, 'poof': -3.0, 'radtick': -2.0, 'register': 3.0, 'rest': 1.5, 'reveal': -0.5, 'roar': -5.0, 'rock': 12.0, 'rumble': 2.5, 'runefusestone': 5.0, 'sandfx': 6.0, 'sell': 2.0, 'sgcheer': 5.5, 'sgfinale': -13.5, 'shuffle': 12.0, 'socket': 1.5, 'swirl': -8.0, 'thdoubles': 1.0, 'upgraded': 2.0, 'upwhoosh': -3.0, 'whoosh': 5.5, 'win': -2.0, 'snow': -8.0, 'suck': -4.0, 'coinclink': 6.0, 'chain': 6.0, 'vine': 6.0, 'blade': 6.0, 'shopsell': 4.0, 'shatter': 4.0, 'campcrk': 6.5, 'campfire': 7.0, 'crackle': 4.0, 'fire': 5.0, 'bump': 3.0, 'smoke': 3.0, 'shine': 3.0, 'hrev:fall': 5.0, 'hrev:crash': 4.0, 'hrev:thunk': 4.0, 'hrev:click': 9.0, 'hrev:tick': 12.0, 'hrev:lock': 5.0, 'hrev:rattle': 5.0, 'hrev:set': 5.0, 'hrev:whet': 5.0, 'hrev:cross': 2.5, 'hrev:swish': 4.5, 'hrev:glint': 4.0, 'hrev:glass': 3.0, 'hrev:clink': 2.5, 'hrev:shatter': 2.5, 'hrev:crystal': 2.0, 'hrev:crack': 6.5, 'hrev:chain': 5.5, 'hrev:snap': 1.0, 'hrev:coin': 1.5, 'hrev:coins': 2.5, 'hrev:flick': 1.5, 'hrev:jingle': 5.0, 'hrev:bell': 2.0, 'hrev:tock': 0.5, 'hrev:tap': 5.5, 'hrev:skitter': 12.0, 'hrev:nock': 12.0, 'hrev:flame': 1.5, 'hrev:burn': 2.0, 'hrev:burst': 4.0, 'hrev:ember': 5.0, 'hrev:zap': 3.0, 'hrev:charge': 1.0, 'hrev:frost': 4.5, 'hrev:freeze': 4.0, 'hrev:drip': 2.0, 'hrev:splash': 1.0, 'hrev:whoosh': 3.0, 'hrev:cloth': 7.5, 'hrev:whirl': 3.0, 'hrev:brush': 10.5, 'hrev:rustle': 12.0, 'hrev:page': 6.5, 'hrev:quill': 12.0, 'hrev:flap': 6.5, 'hrev:wings': 4.5, 'hrev:land': 12.0, 'hrev:thud': 4.0, 'hrev:thud2': 4.0, 'hrev:slump': 4.0, 'hrev:slam': 4.0, 'hrev:hit': 4.0, 'hrev:scrape': 7.5, 'hrev:bump': 4.0, 'hrev:snort': 5.0, 'hrev:hic': 2.0, 'hrev:laugh': 2.5, 'hrev:whisper': 10.5, 'hrev:giggle': 6.0, 'hrev:gasp': 4.5, 'hrev:breath': 5.5, 'hrev:inhale': 5.5, 'hrev:exhale': 7.0, 'hrev:cough': 8.5, 'hrev:hush': 8.0, 'hrev:pff': 7.0, 'hrev:blow': 3.5, 'hrev:clench': 8.0, 'hrev:point': 7.0, 'hrev:jab': 5.0, 'hrev:uppercut': 1.5, 'hrev:cheer': 5.5, 'hrev:ting': 3.0, 'hrev:lift': 11.5, 'hrev:yo': 0.5, 'hrev:uh': 1.5, 'hrev:ha': 1.5, 'hrev:sing': 3.0, 'hrev:trill': 3.0, 'hrev:high': 0.5, 'hrev:lastnote': 0.5, 'hrev:wink': 2.0, 'hrev:toss': 3.5, 'hrev:curtsy': 2.5, 'hrev:sweep': 5.0, 'hrev:feedback': 2.0, 'hrev:water': 2.0, 'hrev:bubble': 1.5, 'hrev:squelch': 1.0, 'hrev:drain': 3.5, 'hrev:rune': 0.5, 'hrev:runes': 2.5, 'hrev:orb': 1.5, 'hrev:orb2': 2.5, 'hrev:light': 0.5, 'hrev:stars': 2.0, 'hrev:star': 1.5, 'hrev:grow': 1.0, 'hrev:bloom': 1.5, 'hrev:smoke': 2.5, 'hrev:warp': 1.0, 'hrev:split': 3.0, 'hrev:join': 1.5, 'hrev:merge': 2.0, 'hrev:flutter': 12.0, 'hrev:shade': 3.0, 'hrev:fade': 2.5, 'hrev:lightoff': 3.5, 'hrev:flicker': 12.0, 'hrev:draw': 2.5, 'hrev:stow': 9.5, 'hrev:thump': 4.0, 'hrev:punch': 4.0, 'hrev:meld': 2.0, 'hrev:dw_grab': 1.5, 'hrev:dw_whimper': 3.0, 'hrev:dw_laugh': 5.0, 'hrev:dw_web': 1.5, 'hrev:dw_whisper': 11.5, 'hrev:dw_ting': 0.5, 'hrev:dw_drip': 0.5, 'hrev:dw_crown': 1.5, 'hrev:kfx_buff_util': 0.5, 'hrev:rfx_burn': 1.0, 'hrev:kfx_flutter': 7.5, 'hrev:kfx_dodge': 4.5};
  // Klangfarbe: ls = Lowshelf dB (unter lsf Hz), ex = Obertonschicht (0..1), lp = Tiefpass Hz
  const EQ = {
    atk: {ls: -5, ex: .35}, hit: {ls: -5, ex: .5}, 'hit:hero': {ls: -5, ex: .5}, critfx: {ls: -4, ex: .45}, nfpunch: {ls: -4, ex: .5},
    rock: {ls: -4, ex: .5}, execfx: {ls: -3, ex: .4}, chainbrk: {ls: -3, ex: .45}, crack: {ls: -3, ex: .45},
    gong: {ls: -7, lsf: 160, ex: .25}, heartbeat: {ls: -3, ex: .9}, rumble: {ls: -4, ex: .9},
    defeat: {ls: -2, ex: .35}, cthulhu: {ls: -3, ex: .3}, roar: {ex: .2}, sgmicdrop: {ls: -3, ex: .4}, rage: {ex: .35},
    'death:desert': {lp: 2600}, sandfx: {lp: 2600}, 'death:mountain': {ls: -3, ex: .4}, 'death:citadel': {ls: -3, ex: .4},
    dbf: {}, 'dbf:sentence': {ex: .5}, 'dbf:condemned': {ex: .5}, 'dbf:binding': {ex: .4}, 'dbf:bwSilenced': {ex: .4}, 'dbf:hShut': {ex: .5},
    'dbf:hunted': {ex: .4}, 'dbf:strings': {ex: .4}, 'dbf:mark': {ex: .3}, runefusestone: {ex: .6}, 'dbf:rust': {lp: 3000}
  };
  // Mitten-Schicht je Angriffsart: [Zeitpunkt des Einschlags s, Art, Grundfrequenz Hz, Pegel]
  const MID = {
    holy: [.11, 'metal', 1180, .5], axe: [.19, 'metal', 980, .6], spear: [.13, 'crack', 1900, .5], fire: [.26, 'magic', 1100, .55],
    claw: [.12, 'crack', 1800, .55],
    beam: [.12, 'magic', 1300, .45], dagger: [.09, 'metal', 2000, .45], shadow: [.22, 'magic', 950, .55], poison: [.11, 'slap', 1200, .5],
    wind: [.14, 'magic', 1400, .45], chain: [.19, 'metal', 1500, .5],
    hammer: [.21, 'metal', 850, .6], 
    tentacle: [.33, 'slap', 900, .6],
    ice: [.2, 'crack', 2100, .45], light: [.04, 'crack', 1700, .5], vine: [.18, 'slap', 1500, .55], maul: [.3, 'slap', 950, .65], ram: [.26, 'metal', 900, .55], peck: [.27, 'crack', 1900, .45], venom: [.26, 'slap', 1300, .5], water: [.22, 'slap', 1000, .55], bite: [.24, 'crack', 1500, .5], 
    blood: [.24, 'slap', 1000, .55], zaparrow: [.19, 'crack', 1800, .5], dream: [.16, 'magic', 1500, .4],
    
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const keyOf = (n, o) => {
    o = o && typeof o === 'object' ? o : {};
    if(n === 'hit') return o.blocked ? 'hit:blocked' : o.hero ? 'hit:hero' : 'hit';
    if(n === 'death') return 'death:' + (o.b || 'forest');
    if(n === 'atk') return 'atk:' + (o.k || 'holy') + (o.last ? '!' : '');
    return o.k ? n + ':' + o.k : n;
  };
  let curve = null;
  function shaperCurve(){
    if(curve) return curve; curve = new Float32Array(1024);
    for(let i = 0; i < 1024; i++){ const x = i / 511.5 - 1, y = Math.tanh(12 * x); curve[i] = y + .3 * y * y; }
    return curve;
  }
  function noise(c, t0, d){ const s = c.createBufferSource(), n = Math.ceil(c.sampleRate * (d + .02)), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for(let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; s.buffer = b; s.start(t0); s.stop(t0 + d + .02); return s; }
  function env(c, t0, a, pk, dec){ const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(pk, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return g; }
  function filt(c, type, f, q){ const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }
  function tone(c, out, type, f, t0, pk, dec, f1){ const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dec * .8);
    const e = env(c, t0, .002, pk, dec); o.connect(e); e.connect(out); o.start(t0); o.stop(t0 + dec + .05); }
  function nz(c, out, t0, type, f, q, pk, dec, a = .001){ const s = noise(c, t0, a + dec), x = filt(c, type, f, q), e = env(c, t0, a, pk, dec); s.connect(x); x.connect(e); e.connect(out); }
  // Mitten-Schichten (alles unter 3 kHz, kurz, keine grellen Toene)
  const LAYER = {
    crack(c, out, t0, f, a){ nz(c, out, t0, 'bandpass', f, 1.6, 1.5 * a, .035); nz(c, out, t0 + .004, 'bandpass', f * .55, 1.1, 1.1 * a, .07); },
    slap(c, out, t0, f, a){ nz(c, out, t0, 'bandpass', f, .9, 1.8 * a, .055); nz(c, out, t0, 'bandpass', f * .6, 1.2, 1.1 * a, .09); tone(c, out, 'triangle', f * .32, t0, .12 * a, .06, f * .2); },
    metal(c, out, t0, f, a){ [[1, .2, .2], [1.47, .12, .14], [2.09, .07, .09]].forEach(([r, p, d]) => tone(c, out, 'triangle', Math.min(2900, f * r), t0, p * a, d));
      nz(c, out, t0, 'bandpass', Math.min(2600, f * 1.6), 2, .9 * a, .02); },
    magic(c, out, t0, f, a){ nz(c, out, t0, 'bandpass', f, 2, 1.3 * a, .09, .006); tone(c, out, 'sine', f * .75, t0, .08 * a, .14, f * .6); }
  };
  let lastHitMid = -1, lastHitC = null;
  function midLayer(c, out, t, n, o){
    o = o && typeof o === 'object' ? o : {};
    if(n === 'atk'){ const m = MID[o.k] || MID.holy, v = o.last ? 1.1 : 1, f = m[2] * rnd(.94, 1.06); LAYER[m[1]](c, out, t + .005 + Math.max(0, m[0] - (o.sh || 0)), f, m[3] * v); if(o.k === 'peck') LAYER.crack(c, out, t + .365 - (o.sh || 0), f * 1.05, m[3] * .8); return; }
    if(n === 'hit' && !o.blocked){ if(c === lastHitC && t - lastHitMid < .045) return; lastHitMid = t; lastHitC = c; LAYER[o.hero ? 'slap' : 'crack'](c, out, t + .005, (o.hero ? 1050 : 1500) * rnd(.9, 1.1), .55); return; }
    if(n === 'critfx'){ LAYER.crack(c, out, t + .02, 1700, .6); LAYER.metal(c, out, t + .03, 1250, .35); return; }
    if(n === 'nfpunch'){ LAYER.slap(c, out, t + .005, 1100, .6); return; }
    if(n === 'rock'){ LAYER.crack(c, out, t + .005, 1200, .55); return; }
    if(n === 'heartbeat'){ [0, .22].forEach((d, i) => nz(c, out, t + .005 + d, 'bandpass', 650, 1.4, i ? .3 : .38, .07, .004)); return; }
  }
  let lastHit = -1e9, lastDot = -1e9;
  function install(){
    /* 26.12. Nutzer: Treffer auf Gegner waren oft nicht zu hoeren. Die neuen Kartenangriffe spielten nur ihr Schwunggeraeusch. Jetzt klingt jeder Treffer in dem Moment, in dem seine Zahl erscheint; Gift, Brand usw. behalten ihren eigenen Klang */
    { const _ft = floatText; floatText = function(u, x, cls){ const r = _ft.apply(this, arguments);
      try { if(!PREVIEW && !FASTFWD && !window.__SIM && u && u.el && (cls === 'dmg' && /^-\d/.test(x) || cls === 'blk' && x === 'Blocked')){ const t = performance.now(); if(!S.dotTick && t - lastHit > 70 && t - lastDot > 150) AUDIO.sfx('hit', {hero:!!u.hero, blocked:cls === 'blk'}); } } catch(e){} return r; }; }
    const _sfx = AUDIO.sfx;
    AUDIO.sfx = function(n, o){
      let A = null; try { A = AUDIO.state; } catch(e){}
      if(n === 'hit') lastHit = performance.now(); else if(n === 'dottick') lastDot = performance.now();
      if(!A || !A.ctx || !A.g || !A.g.sfx || (typeof FASTFWD !== 'undefined' && FASTFWD)) return _sfx.apply(this, arguments);
      const k = keyOf(n, o), kb = k.replace(/!$/, '');
      const db = T[k] !== undefined ? T[k] : T[kb] !== undefined ? T[kb] : (T[n] || 0);
      const eq = EQ[k] || EQ[kb] || EQ[n] || null;
      const mid = n === 'atk' || n === 'hit' || n === 'critfx' || n === 'nfpunch' || n === 'rock' || n === 'heartbeat';
      if(!db && !eq && !mid) return _sfx.apply(this, arguments);
      let r, g0 = A.g;
      try {
        const c = A.ctx, t = c.currentTime, lin = Math.pow(10, db / 20);
        const head = c.createGain(); head.gain.value = lin; let tail = head;
        if(eq && eq.ls){ const f = filt(c, 'lowshelf', eq.lsf || 140, .7); f.gain.value = eq.ls; tail.connect(f); tail = f; }
        if(eq && eq.lp){ const f = filt(c, 'lowpass', eq.lp, .5); tail.connect(f); tail = f; }
        tail.connect(g0.sfx);
        if(eq && eq.ex){ const ws = c.createWaveShaper(); ws.curve = shaperCurve(); const h1 = filt(c, 'highpass', 260, .7), h2 = filt(c, 'highpass', 260, .7), l1 = filt(c, 'lowpass', 1700, .6), ge = c.createGain();
          ge.gain.value = eq.ex * .5; const l0 = filt(c, 'lowpass', 220, .7); head.connect(l0); l0.connect(ws); ws.connect(h1); h1.connect(h2); h2.connect(l1); l1.connect(ge); ge.connect(g0.sfx); }
        let rv = g0.sfxRev; if(rv && lin !== 1){ rv = c.createGain(); rv.gain.value = lin; rv.connect(g0.sfxRev); }
        if(mid) try { midLayer(c, head, t, n, o); } catch(e){}
        A.g = Object.assign({}, g0, {sfx: head, sfxRev: rv});
      } catch(e){ A.g = g0; return _sfx.apply(this, arguments); }
      try { r = _sfx.apply(this, arguments); } finally { A.g = g0; }
      return r;
    };
  }
  // Musik-Amboss (Schmiede-Lied) war schrill: oberster Teilton weg, Rest weicher und mit Tiefpass
  try { AUDIO.extend({inst: H => ({anvil(b, f, t, d, v){ const c = b.ctx, x = H.lp(c, 2800, .5);
    [[1150, 1, .6], [1813, .5, .42], [2560, .2, .26]].forEach(([fr, a, dec]) => { const g = H.decayEnv(c, t, .002, .045 * v * a, dec); H.osc(c, 'sine', fr, t, t + dec + .1).connect(g); g.connect(x); });
    H.out(b, x, .5); }})}); } catch(e){}
  // erst nach allen anderen Skripten einhaengen, damit dieser Wrapper aussen liegt
  if(typeof setTimeout === 'function') setTimeout(() => { try { install(); } catch(e){} }, 0);
  return {T, EQ, MID, keyOf};
})();
