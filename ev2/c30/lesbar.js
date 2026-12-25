/* 13.12.: Lesbarkeit im Kampf (nur Optik, keine Spiellogik, Koop unberuehrt)
   Nutzer 13.12.: Randlicht (dunkle Biome) und neuer Eisblock fuer Frozen wieder entfernt (alter Stand war besser).
   Behalten: 4) tote Helden ohne Energie-Kugeln, 5) Block-Schild groesser. */
(() => {
  const st = document.createElement('style');
  st.id = 'lesbar-css';
  st.textContent = `
/* 4) Tote Helden: keine Energie-Kugeln */
.unit.player.dead .energy,.unit.player.dead .energy *{visibility:hidden!important;animation:none!important}

/* 5) Block-Schild groesser */
`;
  document.head.appendChild(st);

})();
