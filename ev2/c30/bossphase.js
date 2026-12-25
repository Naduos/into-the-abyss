/* ===== BOSSPHASE (08.12.): Phasenwechsel aller Bosse mit Phasen weich (nur Optik, koop-sicher) =====
   Nutzer: "beim Phasenwechsel springt das neue Leuchten hart an, sobald die Blitz-Animation endet".
   Ursachen: (1) #enemySide .unit.enemy .sprite{transition:opacity .45s} schaltet jede Filter-Ueberblendung ab, die Klasse
   phase2/phase3 setzt das neue Leuchten also schlagartig; (2) Blitz-Animationen auf dem Boss-Sprite (Kettenbruch, Rufen, Treffer)
   ersetzen den Filter und enden auf 'none' -> das Boss-Leuchten faellt kurz weg und springt danach zurueck; (3) der Neuaufbau
   des Boss-Bildes (eaApply) tauscht das SVG hart aus.
   Loesung an EINER Stelle fuer alle Bosse mit Phasen (BOSS_PHASES: Malgrath, Khepri, Gearheart, kuenftige):
   - Filterlisten der Phasen haben dieselbe Reihenfolge (drop-shadow, brightness, contrast, saturate) -> interpolierbar.
   - Eigene Zeitleiste: altes Leuchten bis zum Klassenwechsel, dann neues in 1,3 s (bphBase/c3BossPhaseFx unten).
   - Filter-Blitze auf Boss-Sprites laufen additiv (composite:'add'): sie legen sich auf das Leuchten statt es zu ersetzen.
   - Treffer-Wackeln (CSS hit/hitFlash) auf Bossen ebenfalls additiv (animation-composition), Leuchten bleibt stehen.
   - Neues Boss-Bild: das alte liegt kurz exakt darueber und blendet in 420 ms aus, das neue blendet darunter ein.
   Malgrath Phase 3 (mgscroll.js) steuert sein Leuchten weiter selbst (mgP3/mgP3pre, hoehere Spezifitaet). */
{ const st = document.createElement('style');
  st.textContent = `.unit.boss.phase2 .sprite{filter:drop-shadow(0 0 16px rgba(255,90,30,.8)) brightness(1) contrast(1) saturate(1.2)}
#enemySide .unit.boss.hit .sprite{animation-composition:add}
.sprite > svg.bph-old{position:absolute;pointer-events:none;margin:0}`;
  document.head.appendChild(st); }
const bphPhased = u => !!(u && !u.hero && u.boss && typeof BOSS_PHASES !== 'undefined' && BOSS_PHASES[u.key === 'b_khepri' ? 'khepri' : u.key]);
/* (2) Filter-Blitze auf Boss-Sprites additiv. Nur reine Filter-Keyframes (Transform o. a. bleibt unberuehrt), nur ohne eigenes composite. */
{ const _an = Element.prototype.animate;
  Element.prototype.animate = function(kf, opt){
    try { if(Array.isArray(kf) && kf.length && this.classList && this.classList.contains('sprite') && !this._bphNoAdd && !(opt && typeof opt === 'object' && opt.composite)
        && kf.every(k => k && Object.keys(k).every(p => p === 'filter' || p === 'offset' || p === 'easing')) && kf.some(k => k.filter != null)
        && this.closest && this.closest('#enemySide .unit.boss')){
        opt = typeof opt === 'number' ? {duration:opt, composite:'add'} : Object.assign({}, opt || {}, {composite:'add'}); } } catch(x){}
    return _an.call(this, kf, opt); }; }
/* (1) Leuchten: eine eigene WAAPI-Zeitleiste (replace) vom alten zum neuen Phasenfilter, VOR dem Kettenbruch-Blitz angelegt,
   damit sich der additive Blitz (und spaetere Blitze) darueberlegen. Altes Leuchten bleibt, bis die Klasse wechselt (~1 s),
   dann blendet das neue in 1,3 s ein; am Ende ist der CSS-Wert identisch -> kein Sprung. (CSS-Transitions taugen hier nicht:
   jede Skript-Animation auf filter setzt sie ausser Kraft.) Basiswerte ueber ein unsichtbares Probe-Element ohne Animationen. */
function bphBase(e, ph){
  const sp = e.el.querySelector('.sprite'); if(!sp) return null;
  const cl = e.el.classList, had = ['phase2', 'phase3'].filter(c => cl.contains(c)), pr = document.createElement('div');
  pr.className = String(sp.className).replace(/\bmgP3\w*/g, ''); pr.style.cssText = 'position:absolute;visibility:hidden;width:0;height:0;transition:none;animation:none';
  if(ph != null){ cl.remove('phase2', 'phase3'); if(ph > 1) cl.add('phase' + ph); }
  sp.after(pr); const f = getComputedStyle(pr).filter; pr.remove();
  if(ph != null){ cl.remove('phase2', 'phase3'); had.forEach(c => cl.add(c)); }
  return f; }
{ const _fx = c3BossPhaseFx;
  c3BossPhaseFx = function(e, quick){
    let sp = null, mg = false;
    try { if(!quick && bphPhased(e) && e.el && !gxOff() && !FASTFWD){ sp = e.el.querySelector('.sprite');
        mg = e.key === 'boss' && e.phase === 3;          // Malgrath -> Phase 3: Leuchten steuert mgscroll.js (Schriftrolle), Ablauf dort unveraendert lassen
        if(sp && !mg){ const a = bphBase(e, e.phase - 1), b = bphBase(e, e.phase), D = 2300;
          if(a && b && a !== b) sp.animate([{filter:a}, {filter:a, offset:1000 / D, easing:'ease-in-out'}, {filter:b}], {duration:D, composite:'replace'});
        }
        if(sp && mg) sp._bphNoAdd = true; } } catch(x){}
    const r = _fx.apply(this, arguments);
    if(sp) sp._bphNoAdd = false;
    return r; }; }
/* (3) Bildwechsel: altes SVG kurz exakt darueber, blendet aus. eaApply lebt in einer IIFE (enemyart.js, intern direkt aufgerufen),
   deshalb hier am Austausch selbst: cur.replaceWith(nu) auf dem Figuren-SVG eines Bosses mit Phasen. */
{ const _rw = Element.prototype.replaceWith;
  Element.prototype.replaceWith = function(nu){
    let sp = null, rc = null, cur = this;
    try { const pa = cur.parentNode;
      if(arguments.length === 1 && nu && nu.tagName === 'svg' && cur.tagName === 'svg' && pa && pa.classList && pa.classList.contains('sprite') && !cur.classList.contains('bph-old')
          && !(typeof gxOff === 'function' && gxOff()) && !FASTFWD && !PREVIEW){
        const un = pa.closest('#enemySide .unit.boss'), u = un && (S.enemies || []).find(o => o.el === un);
        if(bphPhased(u)){ sp = pa; rc = cur.getBoundingClientRect(); if(!rc.width) sp = null; } } } catch(x){ sp = null; }
    const r = _rw.apply(this, arguments);
    if(sp) try { if(nu.parentNode === sp){ sp.querySelectorAll(':scope > svg.bph-old').forEach(o => o.remove());
        cur.classList.add('bph-old'); cur.style.left = '0px'; cur.style.top = '0px'; nu.after(cur);
        const z = sp.getBoundingClientRect().width / Math.max(1, sp.offsetWidth) || 1;   // erst schreiben, dann alles auf einmal messen: ein Layout weniger je Bosswechsel
        const a = cur.getBoundingClientRect(), b = nu.getBoundingClientRect(), t = b.width ? b : rc;   // genau auf das neue Bild legen
        cur.style.left = ((t.left - a.left) / z) + 'px'; cur.style.top = ((t.top - a.top) / z) + 'px';
        cur.style.width = (rc.width / z) + 'px'; cur.style.height = (rc.height / z) + 'px';
        const an = cur.animate([{opacity:1}, {opacity:0}], {duration:420, easing:'ease-in-out', fill:'forwards'});
        nu.animate([{opacity:0}, {opacity:1}], {duration:290, easing:'ease-out'});   // neue Teile ausserhalb des alten Umrisses (Strahlen, Schein) kommen ebenfalls weich
        const rm = () => { if(cur.isConnected) cur.remove(); }; an.finished.then(rm, rm); setTimeout(rm, 900); } }
      catch(x){ try { if(cur.classList.contains('bph-old')) cur.remove(); } catch(y){} }
    return r; }; }
