/* ---------- 25.12.: Weniger Elemente im Kampf ----------
   Jede Suche im Dokument, jede mitlaufende Elementliste und jede Klassenaenderung weit oben kostet mit der Zahl der Elemente. Im Kampf lagen rund 18000 herum (0.9.26: 6000), zwei Drittel davon unsichtbar:
   Figuren und Szenen des Titelbilds und der geschlossenen Fenster (Heldenwahl, Aufstellung, Belohnung), dazu die vollen Figuren in der 22 px hohen Heldenleiste. Nur Anzeige, kein Spielzustand. */
{
  /* Geschlossenes Fenster: der Inhalt grosser Zeichnungen wartet ausserhalb des Dokuments und kommt vor dem ersten Bild zurueck. Die <svg> selbst bleiben mit ihrer Groesse stehen */
  const L = new Map(), ids = ['titleScreen', 'overlay', 'heroSelect'], zu = e => !e.classList.contains('show'); let licht = null;
  const weg = e => { if(!e._lObs){ e._lObs = 1; new MutationObserver(() => { if(!zu(e)) her(e); }).observe(e, {attributes:true, attributeFilter:['class']}); } for(const s of e.querySelectorAll('svg')){ if(L.has(s) || s.ownerSVGElement || s.getElementsByTagName('*').length < 30) continue; const f = document.createDocumentFragment(); f.append(...s.childNodes); L.set(s, [e, f]); } if(e.id === 'titleScreen') licht = +OPT.light || 0; };
  const her = e => { for(const [s, [w, f]] of L) if(w === e || !s.isConnected){ L.delete(s); if(w !== e) continue; s.prepend(f); if(s._hb && !s._hb.b.length) s._hb = null; } if(e.id === 'titleScreen' && licht != null && licht !== (+OPT.light || 0) && typeof MENUREV !== 'undefined' && MENUREV.lights) MENUREV.lights(); if(e.id === 'titleScreen') licht = null; };
  { const _st = showTitle; showTitle = function(){ const e = document.getElementById('titleScreen'); if(e) her(e); return _st.apply(this, arguments); }; }
  setInterval(() => { try { if(document.hidden || PREVIEW || !S.runActive || qRunning) return; for(const id of ids){ const e = document.getElementById(id); if(!e) continue; if(!zu(e)) e._zuT = 0; else if(!e._zuT) e._zuT = performance.now(); else if(performance.now() - e._zuT > 1500) weg(e); }
    for(const s of L.keys()) if(!s.isConnected) L.delete(s); } catch(x){ console.warn('leicht', x); } }, 700);

  /* Heldenleiste: stehende Figur als ein einziges Bild statt rund 1000 Einzelteilen */
  const B = new Map(), RAND = 8;
  { const _r = renderHeroSwitch; renderHeroSwitch = function(){ const r = _r.apply(this, arguments); if(PREVIEW) return r; try { for(const s of document.querySelectorAll('#heroSwitch .hsw>svg.hr-fig')){ const k = s.dataset.hr + '|' + s.getAttribute('width') + '|' + s.getAttribute('height'); let u = B.get(k);
      if(!u){ const c = s.cloneNode(true), d = document.createElement('div'); d.innerHTML = HR6.pose(c.outerHTML); const g = d.firstElementChild, w = +s.getAttribute('width'), h = +s.getAttribute('height'), [x, y, W, H] = g.getAttribute('viewBox').split(/[ ,]+/).map(Number), z = Math.min(w / W, h / H), a = w + 2 * RAND, b = h + 2 * RAND;
        /* was ueber den Rahmen ragt (Stab, Fluegel), gehoert mit ins Bild: rundum mehr Platz, gleicher Massstab */
        g.setAttribute('width', a); g.setAttribute('height', b); g.setAttribute('viewBox', [x + W / 2 - a / z / 2, y + H / 2 - b / z / 2, a / z, b / z].join(' ')); g.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); u = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(g)); B.set(k, u); }
      const i = new Image(+s.getAttribute('width') + 2 * RAND, +s.getAttribute('height') + 2 * RAND); i.className = 'hsw-fig'; i.alt = ''; i.draggable = false; i.src = u; s.replaceWith(i); } } catch(x){ console.warn('leicht', x); } return r; }; }
  document.head.insertAdjacentHTML("beforeend", "<style>.hsw>.hsw-fig{flex:none;display:block;margin:-8px;pointer-events:none}</style>");
  window.LEICHT = {L, weg, her};
}
