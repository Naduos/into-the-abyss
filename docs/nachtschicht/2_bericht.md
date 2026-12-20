# Aufgabe 2: Ruckeln mit 4 Helden (Commit 2581b44 auf dev, gepusht)
Messung: Chrome/Playwright, Party Runebinder/Melody/Dreamweaver/Knockout, eigene Zaehl-Instrumentierung (/tmp/night/2/instr.js, perf.py; Daten t1.json vorher, t2.json nachher, Wald-Normalkampf).
Gefunden (Zaehlwerte je Aktion, vorher):
- noscroll.js scan(): alle 700 ms 4 Layout-Lesungen x ~800 Knoten, auch mitten in Animationen -> ~285.000 Layout-Lesungen und ~60 erzwungene Layouts je Gegnerphase, ~90.000 je Kartenspiel.
- perf1218.js SMIL-Sichtbarkeitspruefung (alle 480 ms, rect + 2x getComputedStyle je animiertem SVG) -> groesste Quelle erzwungener Layouts (~100 je Gegnerphase).
- fonts.js fitCardName: Schriftgroessen-Schleife misst jede neu gebaute Handkarte erneut (1 erzwungenes Layout je Schritt).
- links.js: Link-Pfade jedes Bild neu gesetzt, auch ohne Aenderung.
Behoben (nur Darstellung, kein Zustand in S, koop-neutral):
- scan im rAF und nicht waehrend qRunning; seitliches Verschieben setzt jetzt der scroll-Lauscher sofort zurueck.
- SMIL-Pruefung im rAF, waehrend Animationen nur alle ~2 s.
- Kartennamen-Ergebnis gecacht (Name+Schrift+Breite, wird bei Schrift-Nachladen geleert); Namen pixelgleich (Vergleich Schriftgroesse/Polster identisch).
- Link-Pfad nur bei Aenderung schreiben.
Nachher: Layout-Lesungen Gegnerphase 285k -> 9k, Kartenspiel 94k -> 4,5k; erzwungene Layouts Gegnerphase 202/218 -> 146/131, Karte spielen 93 -> 71, Karten ziehen 22 -> 8. Zeitwerte wegen Parallel-Sim nicht belastbar.
Optik: /tmp/night/2_vorher.png, /tmp/night/2_nachher.png (gleich).
Offen:
- Gemessen nur Wald-Normalkampf (Vorher/Nachher) und Kampfstart Berge; die Messlaeufe ueber alle Bosse wurden durch den Neustart abgebrochen. Ommathra-Start ueber BIOMES.citadel.boss='ommathra' klappte im Messskript nicht (alt und neu gleich: Phase 'fight' ohne Gegner) -> eigener Start-Weg noetig.
- Weitere Posten (nicht angefasst): AX.box-Lesungen bei Effekten, fitEnemySide, soulHud setzt bei jedem renderHand innerHTML (4 Helden x 3 renderHand je Karte), renderHand 3x je Kartenspiel, fitCardDesc/cpCheck-rAF-Wiederholungen fuer abgehaengte Karten (~700 rAF/2 s im Leerlauf, billig).
- Hinweis: Soulbinder ist laut CLAUDE.md gesperrt; Runebinder nur per dispatch getestet.

## Teil 2, 20.12.
Messwerkzeug: `tests/perf4h.py` (4 Helden Templar/Melody/Dreamweaver/Knockout, CPU 4x gedrosselt, je Szenario 5 Kartenspiele + 1 Gegnerphase; Hauptthread-Zeit aus dem Chrome-Trace, dazu Zaehler). Szenarien: Wald-Normalkampf, alle 5 Biom-Bosse (Morrgan, Malgrath, Vaelor, Khepri, Gearheart) und Ommathra (Phase 1 und Echo-Phase mit 4 Spiegeln; Start direkt ueber `S.fin` + `startFight('boss')` wie in p7c_echo_t). Vorher = gleicher Stand ohne diese Aenderungen, beide Laeufe gleichzeitig (Rechner stark ausgelastet, daher Thread-Zeit statt Wanduhr).
Gefunden (Profil): cbRefreshPiles (Kartenruecken-Stapel) las nach jedem renderHand und jeder Zaehler-Aenderung Layout (groesster Einzelposten), stats() lief ~18x je Handkarte und renderHand, achHudSync erzwang bei jedem refreshUI ein Layout, fitEnemyName bei jedem updateUnit, AX.box je Funke, fieldGapFit vermass bei jeder Funken-/Text-Aenderung beide Seiten, retrigger (Banner/Treffer) erzwang volles Layout.
Behoben (nur Darstellung, kein Zustand in S): `ev2/c30/perf1220.js` (AX.box je Bild zwischengespeichert; soulHud schreibt nur bei Aenderung; stats-Zwischenspeicher nur waehrend eines renderHand-Laufs, nie in PREVIEW, abschaltbar `PF_NOMEMO`); cardback.js (Stapel im naechsten Bild, erst lesen dann schreiben); achievements.js (achHudSync im rAF); enamefit.js (Namensanpassung im rAF); fieldgap.js (Beobachter ignoriert No-op-Aenderungen und Effekt-Elemente); chain_ui.js (cwUiRefresh baut nicht nochmal auf, wenn seitdem schon renderHand lief); noscroll.js (Scan im Kampf alle ~2 s); c30.py R(): updateUnit schreibt Energie/HP/Block nur bei Aenderung, retrigger mit Stil- statt Layout-Flush.
Ergebnis je Kartenspiel (Mittel ueber 8 Szenarien, 4x Drosselung): Hauptthread-CPU -28 % (z. B. Ommathra-Echo 4275 -> 3196 ms, Wald 3524 -> 2524), laengste Aufgabe -51 % (Mittel 690 -> 340 ms; Ommathra-Echo 863 -> 371, max 1168 -> 588), Layout-Zeit -43 %, Stil -44 %, Layout-Laeufe 60 -> 35, stats-Berechnungen 770 -> 145, getBoundingClientRect 1650 -> 700, renderHand 8,8 -> 6,8, makeCard 36 -> 27. Gegnerphase: CPU -19 %, laengste Aufgabe -59 % (Ommathra-Echo 65,6 s -> 43,5 s CPU, Layout-Laeufe 798 -> 363).
Tests: perf_memo_t (Hand-HTML mit/ohne Zwischenspeicher, 6 Klassen-Kombis x 4 Helden, 396 Vergleiche gleich), tutorial_l1 + tutorial_tips mit TUT_FORCE (gleiches Ergebnis wie ohne Aenderung; die Ueberdeckungs-FAILs der Subklassen-Intros bestehen schon im Vorher-Stand), pile_root_t, enemy_slide_t (keine Verschiebungen), perf4h ohne JS-Fehler in allen 8 Szenarien. Bilder: /tmp/perf/vorher_*.png, /tmp/perf/nachher_*.png (gleich).
Offen: Ommathra-Echo-Vorschau (pvRefresh/inReal) ruft je Karte ~90x updateUnit in der Spiegel-Simulation – gehoert zur Schadensvorschau, nicht angefasst. renderHand laeuft weiter ~7x je Karte (refreshUI aus runQueue/Singer-Huelle); weiteres Zusammenlegen braeuchte Pruefung aller ~56 Stellen, die die Hand direkt danach lesen.
