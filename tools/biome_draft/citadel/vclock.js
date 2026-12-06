/* Virtuelle Uhr für Bild-für-Bild-Aufnahmen unter Last: Timer, rAF, performance.now, Web-/CSS-Animationen und SVG-SMIL
   laufen nur noch, wenn __vc.tick(ms) aufgerufen wird. Nur für Aufnahme-Skripte (nicht im Spiel). */
(() => {
  const realNow = performance.now.bind(performance); let T = realNow(); const T0 = T;
  let id = 1; const timers = new Map(); let rafs = [];
  window.setTimeout = (f, ms = 0, ...a) => { const k = id++; timers.set(k, {t:T + Math.max(0, +ms || 0), f, a}); return k; };
  window.clearTimeout = k => timers.delete(k);
  window.setInterval = (f, ms = 0, ...a) => { const k = id++; const ivl = Math.max(4, +ms || 0); timers.set(k, {t:T + ivl, f, a, ivl}); return k; };
  window.clearInterval = k => timers.delete(k);
  window.requestAnimationFrame = f => { const k = id++; rafs.push([k, f]); return k; };
  window.cancelAnimationFrame = k => { rafs = rafs.filter(r => r[0] !== k); };
  performance.now = () => T; const dn = Date.now; const d0 = dn(); Date.now = () => d0 + (T - T0);
  const seen = new Map();
  const syncAnims = () => {
    document.getAnimations().forEach(a => {
      let s = seen.get(a); if(!s){ s = {vt:T, ct:a.currentTime || 0}; seen.set(a, s); }
      if(s.done) return;
      try { const t = s.ct + (T - s.vt), end = a.effect ? a.effect.getComputedTiming().endTime : Infinity;
        if(isFinite(end) && t >= end){ s.done = true; a.finish(); return; }      // Ende erreicht: finished-Promise auflösen
        if(a.playState !== 'paused') a.pause(); a.currentTime = t; } catch(e){}
    });
    document.querySelectorAll('svg').forEach(sv => { if(sv.ownerSVGElement) return;
      if(sv.__vt == null){ sv.__vt = T; sv.__ct = sv.getCurrentTime(); sv.pauseAnimations(); }
      try { sv.setCurrentTime(sv.__ct + (T - sv.__vt) / 1000); } catch(e){} });
  };
  window.__vc = {
    tick(ms){
      const end = T + ms;
      for(let guard = 0; guard < 5000; guard++){
        let best = null; for(const [k, v] of timers) if(v.t <= end && (!best || v.t < best[1].t)) best = [k, v];
        if(!best) break;
        const [k, v] = best; T = Math.max(T, v.t);
        if(v.ivl) v.t += v.ivl; else timers.delete(k);
        try { v.f(...v.a); } catch(e){ console.error(e); }
      }
      T = end;
      const r = rafs; rafs = []; r.forEach(([, f]) => { try { f(T); } catch(e){ console.error(e); } });
      syncAnims();
    }
  };
  syncAnims();
})();
