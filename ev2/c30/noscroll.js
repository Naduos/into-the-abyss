/* 06.12.: Keine sichtbaren Scrollbalken im ganzen Spiel (Rad/Touch scrollen weiter), nie horizontal scrollen.
   - Balken: scrollbar-width:none + ::-webkit-scrollbar (WebView2 = Chromium); gilt auch fuer Elemente mit eigenem "scrollbar-width:thin".
   - Horizontal: overflow-x:hidden auf allen Bildschirm-Containern (ein Container mit overflow-y:auto bekommt sonst automatisch overflow-x:auto).
     Breite Deko wird dadurch nur abgeschnitten; Inhalt bricht um (min-width:0 in Flex-Zeilen/Grids der Raum-Bildschirme).
   - Hinweis "mehr Inhalt": Ausblend-Verlauf unten an scrollbaren Raum-Bildschirmen (Shop/Event/Deck), solange noch Inhalt unterhalb liegt. */
(function(){
  if(window.__noscroll) return; window.__noscroll = 1;
  const st = document.createElement('style');
  st.id = 'noscrollCss';
  st.textContent = `
*{scrollbar-width:none!important;-ms-overflow-style:none!important}
*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
html,body,#stage{overflow-x:hidden!important}
#roomScreen,#roomScreen.shop,#roomScreen.event,#roomScreen.map,#gemScreen,#heroSelect,#heroSelect .hs-grid,#heroSelect .hs-deck,#heroSelect .hs-cards,
.ev2 .ev2-scroll,#lbWin .lb-body,#rsDeck .lb-body,#glossary,.glossBody,#deckWin,#invWin{overflow-x:hidden!important}
#roomScreen.shop > *,#roomScreen.event > *{max-width:100%;box-sizing:border-box}
#roomScreen.scrollmore::after{content:'';position:sticky;display:block;left:0;right:0;bottom:-14px;height:34px;margin:0 -36px -14px;flex:none;pointer-events:none;background:linear-gradient(rgba(8,5,12,0),rgba(8,5,12,.95));z-index:6}`;
  document.head.appendChild(st);
  // Alle Container mit vertikalem Scrollen: horizontal sperren (auch spaeter erzeugte)
  function lockX(el){
    const cs = getComputedStyle(el);
    if((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cs.overflowX !== 'hidden' && cs.overflowX !== 'clip') el.style.setProperty('overflow-x', 'hidden', 'important');
    if(el.scrollLeft) el.scrollLeft = 0;
  }
  // 07.12. (Perf): SVG-Innenleben kann nie scrollen -> nicht pruefen (Kampf: ~70 % der #stage-Knoten); unsichtbarer Tab: gar nicht
  function scan(){ if(document.hidden || (typeof DRAG !== 'undefined' && (DRAG.down || DRAG.active))) return;   /* 18.12.: nicht waehrend des Kartenziehens (erzwingt sonst Layout der ganzen Buehne) */
  document.querySelectorAll('#stage *:not(svg):not(svg *)').forEach(e => { if(e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) lockX(e); }); }
  function more(){
    const r = document.getElementById('roomScreen'); if(!r) return;
    r.classList.toggle('scrollmore', r.classList.contains('show') && r.scrollHeight - r.scrollTop - r.clientHeight > 12);
  }
  /* 19.12. (Perf, 4 Helden): Pruefung im naechsten Bild (rAF) statt mitten im Takt -> das Layout, das sie liest, ist dasselbe, das das Bild ohnehin braucht (kein zusaetzliches erzwungenes Layout).
     Waehrend Animationen laufen (Aktionsschlange, Gegnerphase) keine Ganz-Buehnen-Pruefung; seitliches Verschieben setzt der scroll-Lauscher sofort zurueck. */
  let scanQ = false;
  let scanN = 0;   /* 20.12.: im Kampf nur jede ~2,1 s (scan liest Masse aller Elemente der Buehne; seitliches Verschieben faengt der scroll-Lauscher sofort ab) */
  setInterval(() => { if(scanQ) return; scanQ = true; requestAnimationFrame(() => setTimeout(() => { scanQ = false;   /* nach dem Bild: Seite ist fertig gerechnet, Messen erzwingt nichts */ try { const fight = typeof S !== 'undefined' && S && (S.phase === 'hero' || S.phase === 'enemy' || S.phase === 'fight');
    if(!(typeof qRunning !== 'undefined' && qRunning) && (!fight || ++scanN % 3 === 0)) scan(); more(); } catch(e){} }, 0)); }, 700);
  document.addEventListener('scroll', ev => { more(); const t = ev.target; if(t && t.nodeType === 1 && t.scrollLeft) lockX(t); }, true);
})();
