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
