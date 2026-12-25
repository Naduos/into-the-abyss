/* ---------- 25.12.: Gemeinsamer Takt fuer Hintergrund-Bewegung ----------
   Jede dauernd laufende SMIL-Animation (Kampfhintergruende, Gegnerteile) und jede CSS-Dauerbewegung, die der Browser nicht auf der Grafikkarte abspielen kann (Farbverlaeufe, Strichmuster, Filter in SVG),
   erzwang ein volles neues Bild bei jedem Bildschirmtakt (60- bis 144-mal je Sekunde Stil, Zeichenliste, Rastern). Jetzt laufen sie gemeinsam mit 30 Schritten je Sekunde,
   auf denselben Zeitpunkten wie die Heldenbewegung (15 je Sekunde). Dazwischen muss nichts neu gezeichnet werden. Tempo und Bahn bleiben gleich. Nur Optik, kein Spielzustand. */
const TAKT = (() => {
  const FPS = 30, G = 1000 / FPS, SEL = 'animate,animateTransform,animateMotion', P = SVGSVGElement.prototype;
  let rest = 0; const svgs = new Set(), an = new Map(), kl = new WeakMap(); let last = 0, lahm = 0, bis = 0, mittel = G, api = {FPS, n:0, on:true, svgs, an};
  const ap0 = P.animationsPaused, pa0 = P.pauseAnimations, un0 = P.unpauseAnimations;
  /* fuer alle anderen gilt ein getaktetes SVG als laufend; wer es anhaelt, bekommt es ganz (tote Einheit, Frost, Ziehen) */
  P.animationsPaused = function(){ return this._tk && !this._spOwn ? false : ap0.call(this); };
  P.pauseAnimations = function(){ if(this._tk){ this._tk = 0; svgs.delete(this); } return pa0.call(this); };
  P.unpauseAnimations = function(){ return un0.call(this); };
  const GPU = /^(transform|opacity|translate|scale|rotate|filter|backdropFilter|offset|computedOffset|easing|composite)$/;
  const SVG = /^(transform|opacity|offset|computedOffset|easing|composite)$/;   // auch in SVG eigene Ebene (Chrome), kostet kein Hauptbild
  /* Dauerbewegung, die der Haupt-Thread rechnen muss? */
  function schwer(a){ let v = kl.get(a); if(v !== undefined) return v; v = false; try { const e = a.effect, t = e && e.target; if(t && e.getComputedTiming().iterations === Infinity && t.closest('#stage')){ const G2 = t.ownerSVGElement ? SVG : GPU; v = e.getKeyframes().some(k => Object.keys(k).some(p => !G2.test(p))); } } catch(x){} kl.set(a, v); return v; }
  function scan(){ if(!api.on) return;
    for(const e of document.querySelectorAll('#stage ' + SEL.replace(/,/g, ',#stage '))){ let s = e.ownerSVGElement; while(s && s.ownerSVGElement) s = s.ownerSVGElement; if(!s || s._tk || s._pfKeep || s._c3still || ap0.call(s)) continue; s._tk = 1; s._tt = s.getCurrentTime(); pa0.call(s); svgs.add(s); }
    for(const a of document.getAnimations()) if(a.playState === 'running' && !an.has(a) && schwer(a)) nimm(a); }
  function nimm(a){ const t = a.currentTime; if(t == null) return; a.pause(); a.currentTime = t; an.set(a, {t:+t}); }
  function tick(){ const now = performance.now(); let dt = Math.min(250, now - last); last = now;
    /* Schafft der Rechner die 30 Schritte ohnehin nicht (Schritte kommen im Mittel spaeter als 45 ms), reicht jeder zweite: dann faellt die Hintergrundbewegung mit der Heldenbewegung zusammen */
    mittel += (dt - mittel) * .05; if(mittel > 45){ lahm = 1; bis = now + 20000; } else if(lahm && now > bis) lahm = 0; api.lahm = lahm; setTimeout(tick, G - (performance.now() % G) + 1); if(document.hidden || !api.on) return; if(api.n++ % 15 === 0) scan();
    if(lahm){ rest += dt; if(Math.round(now / G) % 2) return; dt = Math.min(400, rest); rest = 0; }
    for(const s of svgs){ if(!s.isConnected || !s._tk){ svgs.delete(s); s._tk = 0; continue; } if(s._spOwn) continue; if(!ap0.call(s)) pa0.call(s); s._tt += dt / 1000; s.setCurrentTime(s._tt); }
    for(const [a, r] of an){ if(a.playState !== 'paused'){ an.delete(a); continue; } r.t += dt; a.currentTime = r.t; } }
  last = performance.now(); setTimeout(tick, G);
  return api;
})();
window.TAKT = TAKT;
