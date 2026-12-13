/* 13.12.: Lesbarkeit im Kampf (nur Optik, keine Spiellogik, Koop unberuehrt)
   Nutzer 13.12.: Randlicht (dunkle Biome) und neuer Eisblock fuer Frozen wieder entfernt (alter Stand war besser).
   Behalten: 2) Crit-Hieb mit dunkler Kontur (Assassinate-Lila bleibt), 4) tote Helden ohne Energie-Kugeln, 5) Block-Schild groesser. */
(() => {
  const st = document.createElement('style');
  st.id = 'lesbar-css';
  st.textContent = `
/* 2) Crit-Hieb: dunkle Kontur als Unterlage, heller Kern als ::after */
.gx-critslash{height:11px!important;border-radius:6px!important;background:linear-gradient(90deg,transparent 2%,rgba(40,14,0,.92) 18%,rgba(40,14,0,.92) 80%,transparent 98%)!important;box-shadow:0 0 14px rgba(255,138,58,.75)!important}
.gx-critslash::after{content:'';position:absolute;left:4%;right:4%;top:2.5px;bottom:2.5px;border-radius:4px;background:linear-gradient(90deg,transparent,#fff 30%,#ffd06a 60%,transparent);box-shadow:0 0 4px #fff}
.gx-critslash.a{background:linear-gradient(90deg,transparent 2%,rgba(30,6,44,.92) 18%,rgba(30,6,44,.92) 80%,transparent 98%)!important;box-shadow:0 0 14px rgba(176,74,255,.75)!important}
.gx-critslash.a::after{background:linear-gradient(90deg,transparent,#fff 30%,#e08aff 60%,transparent)}
.gx-critflash{background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,170,60,.5) 35%,rgba(90,30,0,.18) 52%,transparent 70%)!important}
.gx-critflash.a{background:radial-gradient(circle,rgba(255,255,255,.9),rgba(190,90,255,.55) 35%,rgba(40,0,70,.2) 52%,transparent 70%)!important}

/* 4) Tote Helden: keine Energie-Kugeln */
.unit.player.dead .energy,.unit.player.dead .energy *{visibility:hidden!important;animation:none!important}

/* 5) Block-Schild groesser */
.gx-bshield svg{width:62px;height:71px}
.gx-bshield{filter:drop-shadow(0 0 8px rgba(90,170,255,.9)) drop-shadow(0 1px 1px rgba(8,24,48,.7))!important}
`;
  document.head.appendChild(st);

})();
