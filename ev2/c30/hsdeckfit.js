/* 06.12.: Heldenwahl, Startdeck-Panel: Karten (inkl. Seltenheits-Raute unter der Karte) werden nie unten abgeschnitten.
   Alte Fassung rechnete Innenabstand des Panels und das Überstehen der Raute nicht mit und passte nur einmal an. */
(function(){
  if(typeof fitStartDeck !== 'function') return;
  const st = document.createElement('style');
  st.textContent = `#heroSelect .hs-deck .cgrid.hs-cards{padding-bottom:22px}
#heroSelect .hs-deck{overflow-x:hidden;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#5a4d70 transparent}
#heroSelect .hs-dhead{padding:6px 14px;gap:14px}
#heroSelect .hs-big,#heroSelect .hs-big svg{width:62px;height:72px}
#heroSelect .hs-dname{flex:1;min-width:0}
#heroSelect .hs-lead{max-width:none;margin:4px 0 0;line-height:1.35}
#heroSelect .hs-dbody{padding:8px 14px 4px;gap:4px}
#heroSelect .hs-passive{font-size:11.5px;line-height:1.32;padding:4px 10px}
#heroSelect .hs-dbody h3{margin:4px 0 0}`;
  document.head.appendChild(st);
  let ro = null;
  const fitRef = () => window.innerHeight * 0.55;   // feste Referenzhoehe je Fenster (Rest scrollt)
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
    grid.style.gridTemplateColumns = 'repeat(5, 140px)';        // immer 5 Karten pro Zeile
    grid.style.zoom = 1;
    const w = grid.offsetWidth, h = grid.offsetHeight;
    const Z = Math.min(1, W / w, fitRef(H) / h);          // gleiche Kartengroesse bei allen Klassen; was nicht passt, wird gescrollt
    grid.style.zoom = Z.toFixed(3);
  };
})();
