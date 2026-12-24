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
.gx-bshield svg{width:62px;height:71px}
.gx-bshield{filter:drop-shadow(0 0 8px rgba(90,170,255,.9)) drop-shadow(0 1px 1px rgba(8,24,48,.7))!important}
`;
  document.head.appendChild(st);

})();
