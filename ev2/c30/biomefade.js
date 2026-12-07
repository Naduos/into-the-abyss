/* 07.12.: Biom-Intro blitzte den Kampfbildschirm kurz auf (Overlay blendete von opacity 0 ein und gab das Spielfeld dahinter frei).
   Jetzt ist das Overlay sofort deckend schwarz, nur der Inhalt blendet ein. Gilt fuer alle Biome, solo und Koop (nur CSS, kein Sync-Einfluss). */
{ const st = document.createElement('style'); st.id = 'biFadeCss'; st.textContent = `
#biomeIntro.show{animation:none}
#biomeIntro.show > *{animation:biFade .8s ease-out}
`; document.head.appendChild(st); }
