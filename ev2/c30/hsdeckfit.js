/* 06.12.: Heldenwahl, Startdeck-Panel: Karten (inkl. Seltenheits-Raute unter der Karte) werden nie unten abgeschnitten.
   Alte Fassung rechnete Innenabstand des Panels und das Überstehen der Raute nicht mit und passte nur einmal an. */
(function(){
  if(typeof fitStartDeck !== 'function') return;
  const st = document.createElement('style');
  st.textContent = '#heroSelect .hs-deck .cgrid.hs-cards{padding-bottom:22px}';
  document.head.appendChild(st);
  let ro = null;
  fitStartDeck = function(deck){
    if(!deck) return;
    const grid = deck.firstElementChild; if(!grid) return;
    if(!deck._fitRO && typeof ResizeObserver === 'function'){
      deck._fitRO = true;
      ro = new ResizeObserver(() => { if(!deck._fitBusy){ deck._fitBusy = true; try { fitStartDeck(deck); } finally { setTimeout(() => { deck._fitBusy = false; }, 0); } } });
      ro.observe(deck);
    }
    const cs = getComputedStyle(deck);
    const W = deck.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const H = deck.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    if(W <= 0 || H <= 0) return;
    grid.style.zoom = 1;
    const w = grid.offsetWidth, h = grid.offsetHeight;
    grid.style.zoom = Math.min(1, W / w, H / h).toFixed(3);
  };
})();
