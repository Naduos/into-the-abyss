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
  P.pauseAnimations = function(){ if(this._fl) this._fl.forEach(a => a.pause()); if(this._tk){ this._tk = 0; svgs.delete(this); } return pa0.call(this); };
  P.unpauseAnimations = function(){ if(this._fl) this._fl.forEach(a => { if(a.playState === 'paused') a.play(); }); return un0.call(this); };
  /* filter gehoert nicht dazu: eine laufende Leucht-Animation (Ring der Melody) erzwang 60 Hauptbilder je Sekunde */
  const GPU = /^(transform|opacity|translate|scale|rotate|offset|computedOffset|easing|composite)$/;
  const SVG = /^(transform|opacity|offset|computedOffset|easing|composite)$/;   // auch in SVG eigene Ebene (Chrome), kostet kein Hauptbild
  /* Dauerbewegung, die der Haupt-Thread rechnen muss? */
  function schwer(a){ let v = kl.get(a); if(v !== undefined) return v; v = false; try { const e = a.effect, t = e && e.target; if(t && e.getComputedTiming().iterations === Infinity && t.closest('#stage')){ const G2 = t.ownerSVGElement ? SVG : GPU; v = e.getKeyframes().some(k => Object.keys(k).some(p => !G2.test(p))); } } catch(x){} kl.set(a, v); return v; }
  /* Hintergruende (Kampf, Lager, Laden, Event): was sich je Schritt weiter als FLINK Bildpunkte bewegt (Voegel, Fledermaeuse, Sandkoerner), laeuft als Transform-Animation auf der Grafikkarte, mit vollen 60 Bildern und ohne Hauptbild.
     Bleibt nur Langsames uebrig, genuegen diesem Bild 15 Schritte je Sekunde, gemeinsam mit den Figuren (_lang). Geht ein flinkes Teil nicht zu wandeln, bleibt es bei 30 */
  const FLINK = 1.5, BG = '#wall svg,.shx-bg svg,.evx-bg svg', zahl = v => (v || '').trim().split(/[\s,]+/).map(Number), sek = v => { const m = /^\s*([-+]?[\d.]+)(ms|s)?\s*$/.exec(v || ''); return m ? m[1] * (m[2] === 'ms' ? .001 : 1) : NaN; };
  /* Blinken und Glimmen der Hintergruende (opacity): SMIL holt sich je Teil den fertigen Stil und rechnet ihn dafuer neu, bei 40 Teilen 40-mal je Schritt. Dieselbe Kurve hier selbst gerechnet und am Stueck geschrieben: einmal */
  const zeit = (c, x) => { if(x <= 0 || x >= 1) return x <= 0 ? 0 : 1; let a = 0, b = 1, u = x; for(let i = 0; i < 18; i++){ u = (a + b) / 2; const w = 1 - u; 3 * w * w * u * c[0] + 3 * w * u * u * c[2] + u * u * u < x ? a = u : b = u; } const w = 1 - u; return 3 * w * w * u * c[1] + 3 * w * u * u * c[3] + u * u * u; };
  function blink(s){ const O = s._op = []; for(const a of [...s.querySelectorAll('animate[attributeName="opacity"]')]){ const e = a.parentNode; if(a.ownerSVGElement !== s || e.closest('defs,clipPath,mask,pattern,symbol') || e.style.opacity || e.querySelectorAll(':scope>animate[attributeName="opacity"],:scope>set').length !== 1) continue;
      const D = sek(a.getAttribute('dur')), bg = a.getAttribute('begin') ? sek(a.getAttribute('begin')) : 0, w = a.getAttribute('values'), V = (w ? w.split(';').filter(x => x.trim()) : [a.getAttribute('from'), a.getAttribute('to')]).map(x => x == null ? NaN : +x), n = V.length, K = a.getAttribute('keyTimes') ? a.getAttribute('keyTimes').split(';').map(Number) : null, m = a.getAttribute('calcMode') || 'linear', sp = m === 'spline' ? (a.getAttribute('keySplines') || '').split(';').map(zahl).filter(x => x.length === 4) : null;
      if(!(D > 0) || isNaN(bg) || n < 2 || V.some(isNaN) || K && (K.length !== n || K[0] !== 0 || K.some(isNaN) || m !== 'discrete' && K[n - 1] !== 1) || !/^(linear|spline|discrete)$/.test(m) || sp && sp.length !== n - 1 || a.getAttribute('repeatCount') !== 'indefinite' || a.hasAttribute('additive') || a.hasAttribute('accumulate') || a.hasAttribute('end') || a.hasAttribute('repeatDur') || getComputedStyle(e).animationName !== 'none') continue;
      a.remove(); O.push({e, D, bg, V, n, sp, z:m === 'discrete', K:K || V.map((_, i) => m === 'discrete' ? i / n : i / (n - 1)), v:null}); } blinke(s); }
  function blinke(s){ const t = s._tt; for(const o of s._op){ if(t < o.bg) continue; const p = ((t - o.bg) / o.D) % 1, K = o.K, V = o.V; let i = o.n - 1; while(i > 0 && K[i] > p) i--; let v = V[i];
      if(!o.z && i < o.n - 1 && K[i + 1] > K[i]){ const x = (p - K[i]) / (K[i + 1] - K[i]); v += (V[i + 1] - v) * (o.sp ? zeit(o.sp[i], x) : x); } if(o.v == null || Math.abs(v - o.v) > .004 || v !== o.v && (v <= 0 || v >= 1)) o.e.style.opacity = o.v = +v.toFixed(3); } }
  function flink(s){ s._bg = 1; const jetzt = s._tt, F = s._fl = []; let rest = 0; blink(s);
    for(const a of [...s.querySelectorAll('animateTransform,animateMotion,animate')]){ if(a.ownerSVGElement !== s) continue; const e = a.parentNode, at = a.getAttribute('attributeName') || '', tr = a.tagName === 'animateTransform', mo = a.tagName === 'animateMotion'; if(!tr && !mo && !/^(cx|cy|x|y|x1|x2|y1|y2|d|points|r)$/.test(at) || e.closest('defs,clipPath,mask,pattern,symbol')) continue;
      try { const D = sek(a.getAttribute('dur')), w = a.getAttribute('values'), typ = a.getAttribute('type') || 'translate'; let V = w ? w.split(';').map(x => x.trim()).filter(Boolean) : [a.getAttribute('from'), a.getAttribute('to')], K = a.getAttribute('keyTimes') ? a.getAttribute('keyTimes').split(';').map(Number) : null, bb = null;
        if(mo){ const p = a.getAttribute('path'); if(!p){ rest = 9; continue; } const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', p); const l = q.getTotalLength(), N = Math.max(12, Math.min(90, Math.ceil(l / 12))); V = [...Array(N + 1)].map((_, i) => { const z = q.getPointAtLength(l * i / N); return z.x.toFixed(2) + ' ' + z.y.toFixed(2); }); K = null; }
        else if(/^(d|points|r)$/.test(at)) continue;   // Verformungen: klein, laufen mit dem Rest
        V = V.map(zahl); if(!(D > 0) || V.length < 2 || V.some(x => x.some(isNaN))){ rest = 9; continue; } const n = V.length; if(!K || K.length !== n) K = V.map((_, i) => i / (n - 1));
        const hebel = i => { const A = V[i], B = V[i + 1]; if(mo || tr && typ === 'translate') return Math.hypot(B[0] - A[0], (B[1] || 0) - (A[1] || 0)); if(!tr) return Math.abs(B[0] - A[0]); bb = bb || e.getBBox(); const X = Math.max(Math.abs(bb.x - (A[1] || 0)), Math.abs(bb.x + bb.width - (A[1] || 0))), Y = Math.max(Math.abs(bb.y - (A[2] || 0)), Math.abs(bb.y + bb.height - (A[2] || 0)));
          return typ === 'rotate' ? Math.abs(B[0] - A[0]) * Math.PI / 180 * Math.hypot(X, Y) : Math.hypot((B[0] - A[0]) * Math.max(Math.abs(bb.x), Math.abs(bb.x + bb.width)), ((B[1] == null ? B[0] : B[1]) - (A[1] == null ? A[0] : A[1])) * Math.max(Math.abs(bb.y), Math.abs(bb.y + bb.height))); };
        const S = V.slice(1).map((_, i) => K[i + 1] > K[i] ? hebel(i) / ((K[i + 1] - K[i]) * D) / 15 : 0), v = Math.max(...S); if(v <= FLINK) continue;
        const cm = a.getAttribute('calcMode') || (mo ? 'paced' : 'linear'), bg = a.getAttribute('begin') ? sek(a.getAttribute('begin')) : 0, eins = [...e.children].filter(x => /^animate(Transform|Motion)$/.test(x.tagName)).length === 1;
        if(!tr && !mo || !eins || isNaN(bg) || a.getAttribute('repeatCount') !== 'indefinite' || a.getAttribute('additive') === 'sum' || a.getAttribute('accumulate') === 'sum' || mo && (a.getAttribute('rotate') || a.getAttribute('keyPoints') || cm !== 'paced' || e.getAttribute('transform')) || !/^(linear|spline|paced)$/.test(cm) || cm === 'paced' && tr || !/^(translate|rotate|scale)$/.test(typ)){ rest = Math.max(rest, v); continue; }
        const sp = cm === 'spline' ? (a.getAttribute('keySplines') || '').split(';').map(x => zahl(x)).filter(x => x.length === 4) : null; if(sp && sp.length !== n - 1){ rest = Math.max(rest, v); continue; }
        const T = x => mo || typ === 'translate' ? `translate(${x[0]}px,${x[1] || 0}px)` : typ === 'scale' ? `scale(${x[0]},${x[1] == null ? x[0] : x[1]})` : `translate(${x[1] || 0}px,${x[2] || 0}px) rotate(${x[0]}deg) translate(${-(x[1] || 0)}px,${-(x[2] || 0)}px)`;
        const k = V.map((x, i) => ({transform:T(x), offset:K[i], easing:sp && sp[i] ? `cubic-bezier(${sp[i].join(',')})` : 'linear'})); if(K[0] !== 0 || K[n - 1] !== 1){ rest = Math.max(rest, v); continue; }
        /* Chrome gibt ein Teil, dessen Transform schon SMIL bewegt hat, nicht an die Grafikkarte: eine frische Huelle traegt die Bewegung */
        a.remove(); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); if(e.hasAttribute('transform')){ g.setAttribute('transform', e.getAttribute('transform')); e.removeAttribute('transform'); } e.replaceWith(g); g.appendChild(e);
        const z = g.animate(k, {duration:D * 1000, iterations:Infinity, delay:bg > jetzt ? (bg - jetzt) * 1000 : 0, id:'flink'}); if(bg <= jetzt) z.currentTime = (jetzt - bg) * 1000; F.push(z);
      } catch(x){ rest = 9; } }
    s._lang = rest <= FLINK; }
  api.flink = flink; api.blinke = blinke;
  const sicht = e => !e.checkVisibility || e.checkVisibility({checkVisibilityCSS:true});
  /* Deckender Raum (Lager, Laden, Event, Karte): Kampfbuehne und Hintergrund dahinter sieht niemand. Unsichtbar schalten, dann stehen auch Figuren, Licht und Unschaerfe still. Groessen bleiben messbar.
     Aufdecken sofort beim Klassenwechsel (vor dem naechsten Bild), zudecken erst im naechsten Durchgang */
  let zu = false; const voll = id => { const t = document.getElementById(id); if(!t || !t.classList.contains('show')) return false; const c = getComputedStyle(t); return c.display !== 'none' && +c.opacity === 1 && !/^rgba|^transparent|\//.test(c.backgroundColor); };   // Titelbild und Heldenwahl decken alles darunter ganz zu
  const deckt = () => { if(voll('titleScreen') || voll('heroSelect')) return true; const r = document.getElementById('roomScreen'); if(!r || !r.classList.contains('show')) return false; const c = getComputedStyle(r); if(c.display === 'none' || +c.opacity < 1) return false; const q = r.querySelector(':scope > .shx-bg'); return !/^rgba|^transparent|\//.test(c.backgroundColor) || !!q && !!q.firstElementChild && q.offsetWidth >= 1280 && q.offsetHeight >= 720 && +getComputedStyle(q).opacity === 1; };
  let wahl = false;
  function raum(nurAuf){ const st = document.getElementById('stage'), z = deckt(), w = z && voll('heroSelect'); if(st && w !== wahl && !(nurAuf && w)){ wahl = w; st.classList.toggle('hw-zu', w); const e = document.getElementById('heroSelect'); if(e && !e._tkObs){ e._tkObs = 1; new MutationObserver(() => raum(true)).observe(e, {attributes:true, attributeFilter:['class', 'style']}); } if(!w && typeof HR6 !== 'undefined' && HR6.wach) HR6.wach(); } if(!st || z === zu || nurAuf && z) return; zu = z; st.classList.toggle('rm-zu', z); if(!z){ sehen(); if(typeof HR6 !== 'undefined' && HR6.wach) HR6.wach(); } }
  /* Schon angehaltene Bewegungen verdoppeln in Chrome die Hauptbilder: wegen Unsichtbarkeit wird ganz abgebrochen und spaeter an derselben Stelle fortgesetzt */
  const halt = s => s._fl && s._fl.forEach(a => { if(a.playState !== 'idle'){ a._t = a.currentTime; a.cancel(); } }), los = s => s._fl && s._fl.forEach(a => { if(a.playState !== 'running'){ if(a.playState === 'idle') a.currentTime = a._t; a.play(); } });
  const sehen = () => { for(const s of svgs){ const w = !sicht(s); if(w !== !!s._weg) w ? halt(s) : los(s); s._weg = w; } for(const [a, r] of an) r.weg = !!(a.effect && a.effect.target) && !sicht(a.effect.target); };
  function scan(){ if(!api.on) return; raum(); sehen();
    for(const e of document.querySelectorAll('#stage ' + SEL.replace(/,/g, ',#stage '))){ const s = e.ownerSVGElement; /* auch ein verschachteltes <svg> hat seine eigene Uhr */ if(!s || s._tk || s._pfKeep || s._c3still || ap0.call(s)) continue; s._tk = 1; s._tt = s.getCurrentTime(); pa0.call(s); svgs.add(s); if(!s._bg && s.matches(BG)) flink(s); }
    for(const s of document.querySelectorAll(BG)) if(s._fl && !s._tk && !s._pfKeep && !s._c3still && !ap0.call(s)){ s._tk = 1; s._tt = s.getCurrentTime(); pa0.call(s); svgs.add(s); s._weg = false; los(s); }   // wieder eingehaengter Hintergrund
    for(const a of document.getAnimations()) if(a.playState === 'running' && !an.has(a) && schwer(a)) nimm(a); }
  function nimm(a){ const t = a.currentTime; if(t == null) return; a.pause(); a.currentTime = t; an.set(a, {t:+t}); }
  /* Einmalige Clips (Ruhe-Momente der Helden) mit 30 statt 60 Schritten: Chrome rechnet SVG-Gruppen auf dem Haupt-Thread, nicht auf der Grafikkarte */
  api.lauf = L => { if(api.on) for(const a of L) try { if(an.has(a) || a.playState !== 'running') continue; nimm(a); const r = an.get(a); if(r) r.ende = a.effect.getComputedTiming().endTime; } catch(e){} };
  function tick(){ const now = performance.now(); let dt = Math.min(250, now - last); last = now;
    /* Schafft der Rechner die 30 Schritte ohnehin nicht (Schritte kommen im Mittel spaeter als 45 ms), reicht jeder zweite: dann faellt die Hintergrundbewegung mit der Heldenbewegung zusammen */
    mittel += (dt - mittel) * .05; if(mittel > 45){ lahm = 1; bis = now + 20000; } else if(lahm && now > bis) lahm = 0; api.lahm = lahm; setTimeout(tick, G - (performance.now() % G) + 1); if(document.hidden || !api.on) return; if(api.n++ % 15 === 0) scan();
    if(lahm){ rest += dt; if(Math.round(now / G) % 2) return; dt = Math.min(400, rest); rest = 0; }
    const zwei = !lahm && Math.round(now / G) % 2;
    for(const s of svgs){ if(!s.isConnected || !s._tk){ svgs.delete(s); if(!s.isConnected){ if(s._tk) un0.call(s); halt(s); } s._tk = 0; continue; }   // sonst fordern Endlos-Bewegungen an ausgetauschten Hintergruenden weiter 60 Hauptbilder an
      if(s._spOwn || s._weg) continue; if(!ap0.call(s)) pa0.call(s); s._tt += dt / 1000; if(!(zwei && s._lang)){ s.setCurrentTime(s._tt); if(s._op) blinke(s); } }
    for(const [a, r] of an){ if(a.playState !== 'paused'){ an.delete(a); continue; } if(r.weg && !r.ende) continue; r.t += dt; if(r.ende && r.t >= r.ende){ an.delete(a); a.finish(); continue; } a.currentTime = r.t; } }
  { const st = document.createElement('style'); st.textContent = '#stage.hw-zu>#titleScreen{visibility:hidden!important}#stage.rm-zu>#arena,#stage.rm-zu>#wall{visibility:hidden!important}#stage.rm-zu #ltFx{display:none!important}#stage.rm-zu>#roomScreen{backdrop-filter:none!important}'; document.head.appendChild(st);
    for(const r of [document.getElementById('roomScreen'), document.getElementById('titleScreen')]) if(r) new MutationObserver(() => raum(true)).observe(r, {attributes:true, attributeFilter:['class', 'style']}); }
  last = performance.now(); setTimeout(tick, G);
  return api;
})();
window.TAKT = TAKT;
