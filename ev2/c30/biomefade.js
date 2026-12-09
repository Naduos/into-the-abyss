/* 08.12.: Titel bleibt einzeilig, auch waehrend der Buchstabenabstand-Animation (biName 30px -> 2px). Vorher brach z. B.
   "The Clockwork Citadel" anfangs in zwei Zeilen um, die Affix-Box stand ~110px tiefer und sprang dann hoch. Flex + center
   haelt die ueberbreite Zeile mittig. Zahnrad der Citadel: eigenes Einblenden bis zur Enddeckkraft + Drehen (biFade hatte citTick ersetzt).
   07.12.: Biom-Intro blitzte den Kampfbildschirm kurz auf (Overlay blendete von opacity 0 ein und gab das Spielfeld dahinter frei).
   Jetzt ist das Overlay sofort deckend schwarz, nur der Inhalt blendet ein. Gilt fuer alle Biome, solo und Koop (nur CSS, kein Sync-Einfluss). */
{ const st = document.createElement('style'); st.id = 'biFadeCss'; st.textContent = `
#biomeIntro.show{animation:none}
#biomeIntro.show > *{animation:biFade .8s ease-out}
#biomeIntro .bi-name{white-space:nowrap;display:flex;justify-content:center}
#biomeIntro.show > .cit-gearw{animation:citGearIn .8s ease-out both}   /* 09.12.: nur Deckkraft auf dem Wrapper, Drehung bleibt ungestoert auf dem SVG */
@keyframes citGearIn{from{opacity:0}to{opacity:.94}}
`; document.head.appendChild(st); }
