/* ===== 14.12.: Anomaly-Transform bekommt einen Klang (bisher stumm). Dezente WebAudio-Folge passend zur Animation von anomalyFx:
   leises, steigendes Ticken je Seltenheits-Puls, helles Rauschen beim Aufblitzen, kleiner Akkord (je Ziel-Seltenheit hoeher) bei der Enthuellung.
   Laeuft nur ueber anomalyFx, das im Koop nur der Besitzer des Helden ausloest (mine(h.id), wie Replicator). Nutzt den Sfx-Bus des Spiels (AUDIO.state). ===== */
{
const aud = () => { try { const A = AUDIO.state; return A && A.ctx && A.g && A.g.sfx ? A : null; } catch(e){ return null; } };
window.ANOM_SND = window.ANOM_SND || {n:0, last:null};
function anomSnd(kind, o = {}){
  ANOM_SND.n++; ANOM_SND.last = kind;
  const A = aud(); if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const env = (t0, a, pk, dec) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(pk, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec); return g; };
  const tone = (f, dur, type, pk, at = 0, f2) => { const os = c.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t + at); if(f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + dur);
    const g = env(t + at, .006, pk, dur); os.connect(g); g.connect(out); if(A.g.sfxRev) g.connect(A.g.sfxRev); os.start(t + at); os.stop(t + at + dur + .1); };
  const noise = (dur, f, q, pk, at, a, dec, f2) => { const n = Math.max(1, Math.floor(c.sampleRate * (dur + .05))), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; const x = c.createBiquadFilter(); x.type = 'bandpass'; x.Q.value = q;
    x.frequency.setValueAtTime(f, t + at); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = env(t + at, a, pk, dec); s.connect(x); x.connect(g); g.connect(out); s.start(t + at); s.stop(t + at + dur + .1); };
  switch(kind){
    case 'tick': { const f = 420 * Math.pow(2, (o.i || 0) / 12 * 0.5); tone(f, .09, 'triangle', .06); tone(f * 2, .06, 'sine', .02); break; }   // leises Weiterzaehlen, steigt langsam
    case 'flash': noise(.5, 500, 1.2, .16, 0, .05, .4, 3200); tone(150, .4, 'sine', .14, 0, 60); break;                                    // Aufblitzen
    case 'reveal': { const base = [392, 440, 494, 523, 587, 659][Math.min(5, o.r || 0)] || 440;                                              // je Seltenheit hoeher
      for(const [m, a] of [[1, 1], [1.25, .7], [1.5, .6], [2, .4]]) tone(base * m, .9, 'sine', .07 * a, 0); tone(base * 4, .5, 'triangle', .02, .02); break; }
  }
}
window.anomSnd = anomSnd;
const _anFx = anomalyFx;
anomalyFx = function(oldC, newC){
  const r = _anFx.apply(this, arguments);
  try { if(PREVIEW || FASTFWD) return r;
    const target = CARDS[newC.key].rarity, upto = RARITY_ORDER.indexOf(target), total = RARITY_ORDER.length * 2 + upto + 1, fast = total - (upto + 1);
    let at = 450; const ov = () => { const e = document.getElementById('anomFx'); return !!(e && e.classList.contains('show')); };
    for(let i = 0; i < total; i++){ const tt = at; setTimeout(() => { if(ov()) anomSnd('tick', {i}); }, tt); at += i >= fast ? 300 : 120; }
    setTimeout(() => { if(ov()) anomSnd('flash'); }, at);
    setTimeout(() => { if(ov()) anomSnd('reveal', {r:upto}); }, at + 380);
  } catch(e){}
  return r; };
}
