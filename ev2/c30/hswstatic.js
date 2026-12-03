/* 03.12.: Heldenwechsel-Leiste (#heroSwitch, Mini-Figuren 18x22) zeigt Standbilder statt animierter Modelle.
   Entfernt <animate*>/<set>-Elemente und CSS-Animationen in den Mini-SVGs; spart Rechenzeit, optisch fast gleich. */
(function(){
  if(typeof renderHeroSwitch !== 'function') return;
  const _rhsStatic = renderHeroSwitch;
  renderHeroSwitch = function(){
    const r = _rhsStatic.apply(this, arguments);
    try {
      const box = document.getElementById('heroSwitch');
      if(box) box.querySelectorAll('.hsw svg').forEach(sv => {
        if(sv.dataset.still) return;
        sv.querySelectorAll('animate, animateTransform, animateMotion, set').forEach(a => a.remove());
        if(sv.pauseAnimations) try { sv.pauseAnimations(); sv.setCurrentTime && sv.setCurrentTime(0); } catch(e){}
        sv.dataset.still = '1';
      });
    } catch(e){}
    return r;
  };
})();
