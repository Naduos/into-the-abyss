/* 20.12. (Nutzer): Tooltips ueber Status-Symbolen (#tip, data-tip) wachsen mit der Spielflaeche mit, so gross wie die
   Keyword-Erklaerungen an den Karten (#kwPanel, 11.5 px in Buehnen-Pixeln). #tip ist position:fixed in Bildschirm-Pixeln,
   deshalb Skalierung ueber die CSS-Eigenschaft scale (Ursprung oben links): left/top bleiben gleich, getBoundingClientRect
   liefert die skalierte Groesse, die Positionierung in showTip passt also weiter. Nie kleiner als bisher (mind. 1). */
(function(){
  const st = document.createElement('style');
  st.textContent = '#tip{transform-origin:0 0;scale:var(--tipz,1)}';
  document.head.appendChild(st);
  const upd = () => { try { const s = document.getElementById('stage'); if(!s) return;
    const sc = s.getBoundingClientRect().width / 1280; document.documentElement.style.setProperty('--tipz', Math.max(1, sc * 11.5 / 13).toFixed(3)); } catch(e){} };
  addEventListener('resize', () => requestAnimationFrame(upd)); upd(); setTimeout(upd, 500); setTimeout(upd, 2000);
})();
