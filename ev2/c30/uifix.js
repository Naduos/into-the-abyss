/* ===== UI-Pruefung 06.12. (nur Optik, kein Eingriff in Spielzustand) =====
   1) Verschmelzen (Gem-Bildschirm, Knopf "Fuse -> 1 random <Seltenheit> gem"): das Seltenheits-Wort stand in Seltenheitsfarbe (Gruen/Blau/Lila)
      auf dem goldenen Knopf, im ausgegrauten Zustand praktisch unlesbar -> Wort erbt die dunkle Knopfschrift und bleibt fett.
   2) Namen unter den Gegnern/Verbuendeten: helle Schrift (#cbbfd8) mit duennem Schatten war auf der hellen Wueste (Sand) kaum lesbar
      -> dezente dunkle Plakette hinter dem Namen (Schatten allein reichte nicht). */
{ const st = document.createElement('style');
  st.textContent = `
.gxf-go b{color:inherit!important;font-weight:900}
.unit:not(.player) .uname{text-shadow:0 1px 2px #000,0 0 4px rgba(0,0,0,.95)}
.unit:not(.player):not(.boss) .uname{background:rgba(12,8,20,.58);border-radius:9px;padding:1px 8px;display:inline-block}   /* Bosse: Namensblock bleibt wie er war */
`;
  document.head.appendChild(st); }
