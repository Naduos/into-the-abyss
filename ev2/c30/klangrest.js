/* 25.12.: Klaenge, die schon lange aufgerufen, aber nie angelegt wurden (die Stellen blieben stumm, gefunden mit tests/klang_alle_t.py):
   rune  Runebinder: Imprint/Passiv loest aus      chain  Chainweaver: Verbindung, Mend, Essence (leise, o.vol)
   tick  Gearheart: Zahnrad rastet auf der Karte   shatter  Gearheart: Glaskuppel springt     suck  Ommathra: Sog der Singularitaet */
{ const _sfx = AUDIO.sfx, last = {};
  const env = (c, t, a, pk, d) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
  const tone = (c, out, type, f, t, a, pk, d, f1) => { const o = c.createOscillator(), g = env(c, t, a, pk, d); o.type = type; o.frequency.setValueAtTime(f, t); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(g); for(const x of out) if(x) g.connect(x); o.start(t); o.stop(t + a + d + .03); };
  let NB = null; const noise = (c, out, type, f, q, t, a, pk, d, f1) => { if(!NB || NB.sampleRate !== c.sampleRate){ NB = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = NB.getChannelData(0); for(let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = env(c, t, a, pk, d); s.buffer = NB; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if(f1) b.frequency.exponentialRampToValueAtTime(f1, t + a + d); s.connect(b); b.connect(g); for(const x of out) if(x) g.connect(x); s.start(t, Math.random() * .3); s.stop(t + a + d + .03); };
  const K = {
    /* Stein summt, zwei klare Toene */
    rune(c, S, R, t){ tone(c, [S], 'sine', 196, t, .012, .1, .26, 185); [587, 880].forEach((f, i) => { tone(c, [S, R], 'triangle', f, t + .03 + i * .075, .004, .05, .42); tone(c, [S], 'sine', f * 2.01, t + .03 + i * .075, .003, .016, .22); }); noise(c, [S], 'bandpass', 2600, 2, t, .002, .035, .05); },
    /* drei kleine Kettenglieder */
    chain(c, S, R, t, o){ const v = Math.min(1.2, (o.vol || .3) / .3); [0, .055, .125].forEach((d, i) => { const f = [1180, 1420, 1050][i] * (.97 + Math.random() * .06); tone(c, [S, R], 'triangle', f, t + d, .001, .036 * v, .12); tone(c, [S], 'sine', f * 1.57, t + d, .001, .018 * v, .08); noise(c, [S], 'bandpass', 3000, 2, t + d, .001, .03 * v, .025); }); },
    /* Zahnrad rastet ein */
    tick(c, S, R, t){ [0, .05].forEach((d, i) => { noise(c, [S], 'bandpass', i ? 1700 : 2600, 3, t + d, .001, i ? .16 : .1, .03); tone(c, [S], 'triangle', i ? 520 : 900, t + d, .001, i ? .07 : .04, .06); }); },
    /* Glas springt, Scherben fallen */
    shatter(c, S, R, t){ noise(c, [S], 'highpass', 2200, .7, t, .001, .2, .16); tone(c, [S], 'triangle', 1500, t, .001, .06, .12, 700); for(let i = 0; i < 9; i++) tone(c, [S, i % 2 ? R : null], 'sine', 2100 + Math.random() * 2300, t + .05 + i * .045 + Math.random() * .03, .001, .034 * (1 - i * .07), .16); },
    /* Luft wird eingesogen und reisst ab */
    suck(c, S, R, t){ noise(c, [S, R], 'bandpass', 260, 1.6, t, .52, .22, .07, 2400); tone(c, [S], 'sine', 58, t, .5, .22, .12, 120); tone(c, [S], 'sine', 70, t + .58, .003, .26, .3, 36); }
  };
  AUDIO.sfx = function(n, o){ const f = K[n]; if(!f) return _sfx.apply(this, arguments);
    try { if((typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof PREVIEW !== 'undefined' && PREVIEW) || window.__SIM) return; const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return;
      const t = A.ctx.currentTime; if(t - (last[n] === undefined ? -9 : last[n]) < .09) return; last[n] = t; f(A.ctx, A.g.sfx, A.g.sfxRev, t + .005, o || {}); } catch(e){} }; }
