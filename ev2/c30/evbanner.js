/* 06.12.: Event-Banner ("The Wolf Spirit", "Ambush!", "Smash it!" ...) lagen hinter dem Event-Fenster (#banner z-index 30 < #roomScreen 43).
   Nach dem Klick auf eine Option sah man darum 1,3-1,6 s lang nichts, bis der Kampf startete. Liegt das Event-/Raumfenster offen,
   kommt das Banner jetzt darueber. Reine Anzeige: keine Zustandsaenderung, Ablauf und Koop-Abstimmung unveraendert. */
(function(){
  if(typeof banner !== 'function') return;
  const st = document.createElement('style'); st.textContent = '#banner.ovroom{z-index:44}'; document.head.appendChild(st);
  const _prev = banner;
  banner = function(){
    if(!PREVIEW){ try { const b = document.getElementById('banner'), rs = document.getElementById('roomScreen'); if(b) b.classList.toggle('ovroom', !!(rs && rs.classList.contains('show'))); } catch(e){} }
    return _prev.apply(this, arguments);
  };
})();
