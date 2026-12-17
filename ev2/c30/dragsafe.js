/* 17.12. (Nutzer): Kartenziehen ohne Loslassen-Ereignis (Screenshot-Werkzeug, Fensterwechsel, Alt-Tab) liess die gezogene Karte
   als Geist auf dem Bildschirm stehen. Abbruch, sobald das Fenster den Fokus verliert, unsichtbar wird oder die Maus ohne gedrueckte Taste bewegt wird.
   Ausserdem: Geist-Karten ohne laufendes Ziehen werden entfernt. Rein Oberflaeche, kein Spielzustand. */
{ const cancel = () => { try { if(DRAG.down || DRAG.active) dragEnd({clientX:-1, clientY:-1}, true); } catch(e){} sweep(); };
  const sweep = () => { try { if(DRAG.ghost && !DRAG.active && !DRAG.down){ DRAG.ghost.remove(); DRAG.ghost = null; } } catch(e){} };
  addEventListener('blur', cancel);
  document.addEventListener('visibilitychange', () => { if(document.hidden) cancel(); });
  addEventListener('pointermove', ev => { if((DRAG.active || DRAG.down) && ev.pointerType === 'mouse' && ev.buttons === 0) cancel(); }, true);
  addEventListener('pointerdown', () => setTimeout(sweep, 0), true);
  addEventListener('keydown', ev => { if(ev.key === 'Escape' && DRAG.active) cancel(); }, true); }
