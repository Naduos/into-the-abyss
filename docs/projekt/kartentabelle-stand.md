# Kartentabelle: Stand des Abgleichs

Google Sheet „Into the Abyss – Karten (aktuell)“ (ID 1qUvxEeQlnTqru3-NaXoyK538kstutEHrUvjNSEvMZPs), Werkzeug `tools/cardxl.py`, Referenz `tools/cardxl_ref.json`.

## Abgleich 02.01.2027
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12. Tabelle seit dem Nachtrag vom 01.01. nicht bearbeitet.
- 9 Karten angeglichen. Knockout Champion: Showboat Rare und 3 Energie, Battle Tactics Legendary, Quick Jab und Roaring Crowd 3 Energie, Granite Chin 4 (aufgewertet 3). Nightblade: Shadow Clone 2 Energie, Bleed Out mit 10/10/15/15 Bleed, Reaper's Chain ohne Maximum. Thief: Dead Man's Treasure mit Vanish. Showboat und Battle Tactics stehen jetzt bei ihrer neuen Seltenheit.
- Bilder dieser 9 Karten auf dem Zweig `kartenbilder` erneuert. Übrige ältere Bilder zeigen teils noch alte Motive.

## Abgleich 01.01.2027
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12.
- Export aus 0.9.41 (1257 Karten, 48 Gifts, 31 Blätter) gleich der Referenz vom 31.12.; Tabelle seit dem Abgleich vom 31.12. nicht bearbeitet (Änderungsdatum in Drive). Nichts angeglichen.

## Abgleich 31.12.2026
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12. Tabelle seit 27.12. nicht bearbeitet (Änderungsdatum in Drive), übrige Seiten daher gleich.
- 24 Zellen beim Knockout Champion an 0.9.40 angeglichen: Battle Tactics, Hit Me Baby, Turtle Up, I Knock You Out, Passiv.
- Textfehler im Spiel gefunden und auf dev behoben: Counter Punch (aufgewertet, noch ohne Kampfstil) zeigte 5 bzw. 7 Schaden pro Guard statt 1 und bei Foil 10 statt 15 Grundschaden. Tabelle angeglichen.

## Abgleich 27.12.2026
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12.
- Ganze Tabelle per Download gegen den Export verglichen (1257 Karten, 48 Gifts, 31 Blätter). Curtain Call, A Thousand Sleeping Eyes und das Dreamweaver-Passiv (Nightmare 16 %, Bosse 8 %) standen schon richtig in der Tabelle, nur die Referenz war alt.
- Angeglichen: Kosten 1 bei Crowd Favorite im Startdeck des Gladiators (Zelle war leer).
- Weiter nicht übernommen (Export-Artefakte): „(40)“ bei Belt It Out, Schaden 1 bei Rap Sheet und Exposed.

## Abgleich 26.12.2026
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12.
- Startdeck Gladiator angeglichen: 2× statt 3× Shield Up, neu 1× Challenge the Crowd; Sammelbild `_starter_gladiator.jpg` auf dem Zweig `kartenbilder` neu gezeichnet.
- Merke: Unter dem Startdeck liegt eine Bildzeile (verbundene Zellen, `=IMAGE(…;4;168;Breite)`). `get_values` zeigt Bildzellen als leer. Bei einer Karte mehr erst eine Zeile einfügen, dann schreiben.
- Offen: Die Kartenbilder auf `kartenbilder` stammen vom 18.12. oder früher; Bilder von seither geänderten Karten zeigen alte Texte oder Figuren.

## Abgleich 25.12.2026
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12.
- Export aus Stand 95bda4ba (1257 Karten, 48 Gifts, 31 Blätter) gleich der Referenz vom 24.12.; Tabelle seit dem Abgleich vom 24.12. nicht bearbeitet. Nichts angeglichen.

## Abgleich 24.12.2026
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12.
- Korrektur zum 23.12.: Beim Knockout Champion war „Guard“ zu Unrecht aus der Tabelle entfernt. Der Export hatte einen gewählten Kampfstil erwischt (offensiv zeigt nur Might). 42 Zellen auf 7 Karten zurückgestellt (Feint, Double No Triple, FURY FURY FURY, Second Round, Counter Punch, I Knock You Out, Round One K.O.).
- 12 Zellen ohne momentanen Kampfstand: Cloud Fortress, Static Ward („Now: …“), Remember This („Affects: …“).
- `tools/cardxl.py` liest jetzt immer ohne Kampfstil und lässt den Zustandstext von Remember This weg.
- Weiter nicht übernommen (Export-Artefakte): „(40)“ bei Belt It Out, Schaden 1 bei Rap Sheet und Exposed.

## Abgleich 23.12.2026
- Kartenchanges: keine neuen oder geänderten Zeilen seit 17.12.
- 484 Zellen an den Spielstand angeglichen (Kontrolle per Download: 0 Abweichungen, sonst nichts verändert). Schwerpunkte: „The hero gains X Block“ bei Karten mit Heldenziel, „damage card“ statt „Attack“ bei Barbarian, Warrior und Gladiator, Guard bei 6 Karten des Knockout Champion entfernt, Werte bei Nightblade, Acolyte, Plaguedoctor, Druid und Chainweaver, Passive von Barbarian, Gladiator und Nightblade, ein Barbarian-Gift.
- Keine neuen Karten oder Subklassen, Summe weiter 1257.
- `tools/cardxl.py` lässt den Live-Stand („Now: +2“) der Stormweaver-Karten jetzt weg. Der Export-Diff meldet die 48 Gifts weiter fälschlich als neu (Kopfzeile nicht erkannt), Vergleich lief über die Referenzdatei.
- Nicht übernommen (Export-Artefakte): „(40)“ bei Belt It Out, Zustandstext bei Remember This, Schaden 1 bei Rap Sheet und Exposed.

## Abgleich 20.12.2026
- Quelle: Export aus der gebauten HTML (1257 Karten, 48 Gifts, 31 Karten-Blätter, alle Subklassen inkl. Chainweaver und Runebinder; `SB_LOCKED` in cardxl.py entfernt).
- Karten (Kosten, Werte, Texte, Seltenheit, Ziel, alle 4 Varianten): in allen Blättern deckungsgleich, bis auf 2 Karten in Diss Rapper (Treffer 1 ergänzt: Rap Sheet, Exposed).
- Passiv/Startdeck: 7 Textzellen angeglichen (Knockout Champion Passiv, Thornwarden/Thief/Nightblade/Chainweaver Startdeck-Kurztexte, Dreamweaver Passiv, Diss Rapper Passiv und Punchline).
- Soulforger-Gifts: alle 48 Gifts inkl. Tempered-Spalte deckungsgleich.
- Übersicht: Zeile Runebinder ergänzt, Summe auf 1257, Kopfzeile ohne „gesperrt“, Hinweis 6 aktualisiert.
- Offen: Reihenfolge der Karten in Melody und Diss Rapper weicht vom Spiel ab (nur Sortierung). Bild-Links (IMAGE) für Karten auf GitHub-Zweig `kartenbilder`; es gab keine neuen Karten, daher keine neuen Bilder nötig.
- Nicht übernommen (Export-Artefakte): Zusatz „(40)“ bei Belt It Out, Zustandstext bei Remember This.

## Kartenchanges (Seite 1, unverändert)
Alle Zeilen bis 17.12. haben einen Status: Pop Idol 14.12. (3 umgesetzt, Earworm abgelehnt), Melody 14.12. (8 Karten umgesetzt, Grand Fermata abgelehnt), Soulforger Rework V2 und Prepare-Block 14.12., Chainweaver Rework 15.12., Diss Rapper 17.12. (Prüfungen erledigt, alle Vorschläge umgesetzt). Keine offenen Wünsche.

## Nachtrag 01.01.2027
- Street Fighter at Night: Settle Out of Court (Uncommon, Zeile 19) und Breach of Contract (Rare, Zeile 25) eingetragen, alle 4 Varianten mit Bildern auf dem Zweig `kartenbilder`. Übersicht: 45 Karten, Summe 1259. `tools/cardxl_ref.json` entspricht dem Build mit beiden Karten.
- Soulbinder-Gem-Umbau: Kartentexte ohne Gems unverändert, daher keine Änderung in der Tabelle.
- Thornwarden: Divine Reckoning und Celestial Fortress kosten 3 statt 4, Last Bastion kostet 2 statt 3 und gibt 20/30/30/45 statt 30/40/45/60 Block (Zeilen 36, 41, 42). Bilder auf dem Zweig `kartenbilder` erneuert, `tools/cardxl_ref.json` angepasst.
