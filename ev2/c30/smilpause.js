/* 03.12.: Leistung beim Kampfstart.
   1) SMIL-Animationen (<animate>/<animateTransform> in den Helden-/Gegner-Modellen) laufen in Chromium auch in
      ausgeblendeten Bildschirmen weiter (Titel, Wand, Biom-Intro, Heldenwahl …) und kosten jeden Frame Stil-Neuberechnung.
      Unsichtbare SVGs (display:none oder ausserhalb des Bildes) werden per IntersectionObserver angehalten und beim
      Sichtbarwerden fortgesetzt. Nur rein optisch, kein Spielzustand. Fremde pause/unpause-Aufrufe (tote Einheiten,
      Tarn-Zustaende) haben Vorrang: dann fasst dieser Teil das SVG nicht mehr an.
   2) renderHeroSwitch baute bei jedem refreshUI die animierten Mini-Modelle neu (5x pro Kampfstart); jetzt nur bei Aenderung. */
(function(){
  if(typeof IntersectionObserver !== 'function' || typeof SVGSVGElement !== 'function') return;
  const P = SVGSVGElement.prototype, pause0 = P.pauseAnimations, unpause0 = P.unpauseAnimations;
  if(!pause0 || !unpause0) return;
  // Fremde Aufrufe übernehmen die Kontrolle über dieses SVG
  P.pauseAnimations = function(){ this._spOwn = 0; return pause0.call(this); };
  P.unpauseAnimations = function(){ this._spOwn = 0; return unpause0.call(this); };
  const seen = new WeakSet();
  const io = new IntersectionObserver(list => {
    for(const en of list){
      const s = en.target;
      if(!s.isConnected){ io.unobserve(s); seen.delete(s); if(s._spOwn){ s._spOwn = 0; try { unpause0.call(s); } catch(e){} } continue; }
      try {
        if(!en.isIntersecting){ if(!s.animationsPaused()){ pause0.call(s); s._spOwn = 1; } }
        else if(s._spOwn){ s._spOwn = 0; unpause0.call(s); }
      } catch(e){}
    }
  });
  const rootOf = el => { let s = el.ownerSVGElement; while(s && s.ownerSVGElement) s = s.ownerSVGElement; return s; };
  const SEL = 'animate,animateTransform,animateMotion,set';
  const scan = n => {
    if(n.nodeType !== 1 || !n.querySelector) return;
    const own = n.tagName === 'animate' || n.tagName === 'animateTransform' || n.tagName === 'animateMotion' ? [n] : [];
    for(const a of own.concat([...n.querySelectorAll(SEL)])){
      const r = rootOf(a);
      if(r && !seen.has(r)){ seen.add(r); io.observe(r); }
    }
  };
  const mo = new MutationObserver(ms => { for(const m of ms) for(const n of m.addedNodes) scan(n); });
  const go = () => { scan(document.documentElement); mo.observe(document.documentElement, {childList:true, subtree:true}); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

(function(){
  if(typeof renderHeroSwitch !== 'function') return;
  const _rhs = renderHeroSwitch;
  let key = null;
  renderHeroSwitch = function(){
    if(PREVIEW) return _rhs.apply(this, arguments);
    const box = $('#heroSwitch'); if(!box) return _rhs.apply(this, arguments);
    const list = S.phase === 'hero' ? heroList().filter(x => mine(x.id) && !x.dead) : [];
    const k = list.length < 2 ? '' : list.map(x => [x.id, x.spec, S.active === x.id, !!x.turnDone, heroLabel(x.id), ((x.spec && SPEC_ART[x.spec]) || SVG[clsOf(x.id)] || '').length].join('|')).join(';');
    if(k === key && box.childElementCount === (k ? list.length : 0)) return;
    key = k;
    return _rhs.apply(this, arguments);
  };
})();
