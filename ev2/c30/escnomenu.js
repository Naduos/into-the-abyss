/* 07.12. (Nutzer): Im Hauptmenue (kein laufender Run) oeffnet Esc das Pausenmenue nicht mehr – "Quit Game" fuehrte dort nur zurueck ins Hauptmenue.
   Klick auf "Options" im Titelbildschirm oeffnet das Menue weiterhin (nur der Esc-Weg ist gesperrt). */
{ let escNow = false;
  window.addEventListener('keydown', ev => { if(ev.key === 'Escape'){ escNow = true; setTimeout(() => { escNow = false; }, 0); } }, true);
  const _om = openMenu;
  openMenu = function(){ if(escNow && !S.runActive) return; return _om.apply(this, arguments); }; }
