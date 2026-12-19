/* ===== 18.12.: Leistung (Ruckeln beim Kartenziehen in vollen Kaempfen, z. B. Archimedes mit 4 Armen) =====
   Messung: SMIL-Animationen kosteten ~30 % CPU – davon 133 im versteckten Titelbildschirm und 177 im Hintergrund (#wall).
   - Versteckter Titelbildschirm: SVG-Animationen pausiert, solange er nicht sichtbar ist.
   - Waehrend eine Karte gezogen wird: Hintergrund-Animationen kurz angehalten (faellt nicht auf, spart die meiste Rechenzeit beim Ziehen).
   - renderHand in der Vorschau-Simulation sofort beenden (alle Huellen sparen). */
(() => {
  const vis = el => !!(el && el.offsetParent !== null && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
  const setP = (root, pause) => { if(!root) return; if(root._pfP === pause) return; root._pfP = pause; root.querySelectorAll('svg').forEach(s => { if(s.ownerSVGElement) return; try { pause ? s.pauseAnimations() : s.unpauseAnimations(); } catch(e){} }); };
  let n = 0, perfSvgs = null, pend = false;   /* 19.12.: Sichtbarkeitspruefung im naechsten Bild (rAF) -> kein erzwungenes Zusatz-Layout */
  setInterval(() => { try {
    const drag = typeof DRAG !== 'undefined' && (DRAG.active || DRAG.down);
    const wall = document.getElementById('wall'); if(wall && wall._pfP && !drag) wall._pfP = null;   /* neue Hintergruende nach Biomwechsel wieder erfassen */
    setP(wall, !!drag);
    if(++n % 4 === 0 && !pend && (n % 16 === 0 || !(typeof qRunning !== 'undefined' && qRunning))){   /* waehrend Animationen nur alle ~2 s */ pend = true; requestAnimationFrame(() => { pend = false; try { const t = document.getElementById('titleScreen'); setP(t, !vis(t));
      /* alle anderen animierten SVGs ausserhalb des Bildes (versteckte Fenster, Intro-Buehne ...) ebenfalls anhalten */
      if(n % 16 === 0 || !perfSvgs) perfSvgs = [...document.querySelectorAll('svg')].filter(s => !s.ownerSVGElement && s.querySelector('animate,animateTransform,animateMotion') && !s.closest('#wall,#titleScreen'));
      for(const s of perfSvgs){ if(!s.isConnected) continue; const r = s.getBoundingClientRect(), hid = !r.width || !r.height || s.closest('[style*="display: none"],.hidden') || !vis(s); try { if(hid && !s.animationsPaused()) s.pauseAnimations(); else if(!hid && s.animationsPaused() && !s._pfKeep) s.unpauseAnimations(); } catch(e){} } } catch(e){} }); }
  } catch(e){} }, 120);
})();
{ const _rh = renderHand; renderHand = function(){ if(PREVIEW) return; return _rh.apply(this, arguments); }; }
