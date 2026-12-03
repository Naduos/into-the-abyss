# Rift Architect: Runen-Audit (Entwurfsprüfung 03.12.)

Geprüft: `tools/rift_rework.md` (Runen 2.0, Portal/Relay) gegen alle 54 Rift-Karten (ohne Rune Forge) und die 8 allgemeinen Archer-Karten `ar_*` (archer_rework.md B). Volle Matrix: `/tmp/rune_matrix.md` (620 Paare, Erzeugerskript `/tmp/rm/gen.py`). Nichts am Spiel geändert. Im Spiel-Build geprüft: Typwechsel-Momentum kommt am Ende der Karte (Build Z. 13040, nach den Karteneffekten).

## 1. Ergebnis in Zahlen (Regeln wie vor der Korrektur)

| | Paare |
|---|---|
| OK (erlaubt, Wirkung, Text eindeutig) | 290 |
| `--` zu Recht gesperrt | 239 |
| **FEHLER** (erlaubt, aber ohne Wirkung) | **17** |
| **Lücke** (Wirkung da, ausgeschlossen) | **26** |
| **unklar / Regelkonflikt** | **48** |

Die 14 Momentum-Reihenfolge-Paare (M1) sind durch die Korrektur in `rift_rework.md` 2.1 jetzt eindeutig; die übrigen Befunde bleiben, soweit unten nicht "korrigiert" steht.

## 2. Befunde (Kennung = Matrix-Spalte `F:`/`L:`/`?:`)

| Id | Art | Paare | Befund | Status |
|---|---|---|---|---|
| P1 | FEHLER | 6 | Passage auf Karten, deren Wirkung schon ALL heroes trifft (Crystal Bastion, Prism Citadel, Rift Sanctuary, Grand Nexus, Harmonic Lattice, Shardfall-Block): Relay hat kein Ziel. | korrigiert (2.3) |
| P2 | FEHLER | 9 | Passage auf allen 8 Powers (zählen als "Buff") und auf Relay Beacon (nur Zug-Status): nichts zu relayen. | korrigiert (2.3) |
| P3 | unklar | 1 | Anchor Point + Passage: Portal-Helden bekommen 4 (Kartentext) und 8 (Relay) = Doppelzählung in einer Karte. | Frage 11 |
| P4 | unklar | 1 | Event Horizon + Passage: Relay verbraucht Portal, Horizon verlangt Portal. Reihenfolge entscheidet über den Schutz. | Frage 11 |
| P5 | unklar | 1 | Phase Barrier + Passage: wird der verzögerte Block (nächster Zug) mit relayt? | Frage 11 |
| B1 | FEHLER | 1 | Breadth auf Wormhole: "Hero-Ziel" laut Regel, aber kein skalierbarer Wert. | korrigiert (2.3) |
| B2 | unklar | 2 | Breadth auf Crystal Ward / Crystal Mend: Wirkung wird ALL, das gedruckte Relay hat dann nichts mehr zu tun (toter Text, Doppelung). | korrigiert (2.3), Frage 12 |
| B3 | unklar | 3 | Breadth/Focus auf Hero-Draw/Energy (Riftwalk, Kinetic Transfer, Grand Nexus): "Draw/Energy bleiben" widerspricht "Faktoren gelten auf alles, was das Ziel betrifft". | Frage 13 |
| B4 | unklar | 6 | Pierce (Rift Lance), Pull (Rift Hook), Push (Displace), Through the Breach (Heldenschaden): Verhalten bei Area/ALL/Mehrziel nicht definiert. | Frage 14 |
| B5 | unklar | 1 | Breadth auf Mirror Shard: ALL heroes enthält den Rift, "you gain 8 too" zählt doppelt. | Frage 12 |
| F1 | unklar | 2 | Focus: Eignung nach Ziel-Feld verfehlt Gruppeneffekte (Shardfall: ALL-Block bei Gegnerziel, Anchor Point: Portal-Helden). Zweites Ziel nötig. | Frage 13 |
| S1 | unklar | 2 | Shelter auf Shatter Line (Momentum pro getroffenem Gegner entfällt) und Through the Breach (Portal-Heldenschaden). | Frage 15 |
| S2 | unklar | 1 | Shelter auf Bound Arrow: wird der neue Block relayt (Block 10 an jeden Portal-Helden)? | Frage 16 |
| S3 | unklar | 5 | Shelter auf Area/Pierce (Shard Volley, Refraction Volley, Singularity, Volley, Rift Lance): Block pro Treffer oder Summe? | Frage 15 |
| T1 | unklar | 1 | Twinning auf Chalk Rune: Regel schließt nur "Forge" aus, Chalk Rune erzeugt aber auch Runen (2 pro Spielen). | korrigiert (2.3) |
| T2 | FEHLER | 1 | Twinning auf Harmonic Lattice: 2. Ausspielung hat kein Momentum mehr, +1 Kosten ohne Gegenwert. | korrigiert (2.3) |
| T3 | Lücke | 8 | Twinning auf Powers ausgeschlossen, obwohl Zahlen sich addieren (Regel 10) und die Wirkung real wäre. | Frage 17 |
| ST1 | Lücke | 2 | Stillness auf 0-Kosten-Karten (Measure Twice, Kinetic Transfer) gesperrt, Retain allein wäre aber echte Wirkung. | Frage 18 |
| M1 | unklar | 14 | Karte, die selbst Momentum gibt (Rift Shot, Shard Volley, Shatter Line, Trace the Lines, Vector Shift, Crystal Bastion, Gravity Lock) plus Momentum-Rune: Ausgabe vor oder nach dem Gewinn? | korrigiert (2.1) |
| M2 | unklar | 8 | Hindrance auf Area/ALL/Random/Pierce: auf welche Gegner wirken die Debuffs? | korrigiert (2.3, Vorschlag), Frage 14 |
| M3 | Lücke | 16 | Hindrance und Valor auf Powers ausgeschlossen, Wirkung wäre real (Momentum wird bei Power-Ausspielung ausgegeben). | Frage 17 |

Gesamt: 17 FEHLER, 26 Lücken (24 davon Powers/0-Kosten, bewusst oder nicht entscheiden), 48 unklare Paare (14 durch M1 behoben).

## 3. Allgemeine Eignungsregel (statt Liste, gilt auch für neue Karten und Fremdkarten)

Grundprinzip: Eignung wird **nie nach Kartenname, Typ-Farbe oder Ziel-Feld allein** geprüft, sondern über eine **Wirkungsbeschreibung** der fertig berechneten Karte (aus `stats()` nach Foil und Upgrade, vor der Rune):

`desc = { tgt, hits[] (Anzahl, Einzel/Mehrfach/Area/Pierce/Random), dmg, block, heal, draw, energy, buffs[], portal, momGain, momSpend[], cost, flags{power, banish, vanish, makesRune, loan, hasRelay, status-only} }`

Jede Rune hat `fits(desc)` (liefert Grund oder null) und `apply(desc)`. Folgende allgemeine Regeln ersetzen die Aufzählungen:

1. **Relay-fähig** (Passage, Keystone, Beacon): `relayable(desc)` = Block, Heilung, Draw, Energy, Might/Strength auf ein **einzelnes Held-Ziel** (Self oder Any hero), nicht ALL heroes, nicht Power, nicht reiner Zug-Status, nicht Karte mit Relay. Portal, Schaden, Debuffs, Momentum, Runen zählen nicht. Passage nur, wenn `relayable` nicht leer ist.
2. **Pro Held und Ausspielung höchstens eine Lieferung.** ALL heroes schlägt Relay: ein Held, der den Effekt schon bekommt, wird beim Relay übersprungen und verliert **kein** Portal. Gilt auch, wenn Breadth/Focus/Mending die Wirkung ändern.
3. **Twinning** nur wenn: kein Power (bis Frage 17 entschieden), kein Banish, kein X, `makesRune` falsch (das Flag deckt Forge, Second Forge, Grand Design, Chalk Rune und Karten mit Rune-Gem ab, statt nur "Forge"), keine Leihkarte (`loan`), und mindestens ein Effekt, der nicht nur aus "Spend all Momentum" besteht. Auslöser ("whenever you play") zählen die Doppel-Ausspielung als **eine** gespielte Karte.
4. **Hero-Ziel-Runen** (Breadth, Mending, Shelter, Focus) nur mit **skalierbarem Wert** auf dem Ziel (Block, Heilung, Portal, Schaden, Debuff-Stärke). Karten, die nur etwas weitergeben (Wormhole), sind nie "Hero-Ziel" im Sinne der Runen.
5. **Zielwechsel zählt für alles andere:** Breadth, Focus, Shelter, Mending ändern das Ziel (Self wird Any hero, Gegner wird Held). Gem- und Rune-Eignung (Mercy Gate "nur Self", Relay, Shelter gegen angriffs-only Gems) wird **nach** dem Zielwechsel geprüft und gilt **beidseitig** (nicht nur bei Breadth).
6. **Momentum-Runen** (Impact, Hindrance, Valor): Eignung = spielbar und Nicht-Power (Impact zusätzlich eigener Schaden). Reihenfolge: Ausgaben lesen den Momentum-Schnappschuss, eigene Gewinne der Karte kommen danach, Typwechsel am Ende (wie im Build).
7. **Angriffs-only-Gems** nicht als Liste, sondern über ein Flag `atkOnly` im Gem (neue Gems werden automatisch erfasst); Shelter prüft dieses Flag in beide Richtungen.
8. **Eignung muss für alle 4 Varianten gelten** (normal, Upgrade, Foil, Foil+Upgrade). Kosten, die durch Upgrade/Foil auf 0 fallen, dürfen eine eingesetzte Rune nicht ungültig machen; Stillness bleibt dann als reines Retain wirksam.

**Selbsttest (Pflicht vor Abnahme, einmal über alle Karten x Runen x Varianten):** `fits` wahr, aber `apply` ändert keine sichtbare Zahl/Zeile => FEHLER. `fits` falsch, aber `apply` mit Gewalt ändert etwas Sinnvolles => Lücke zur Prüfung. Das Skript erzeugt dieselbe Matrix wie `/tmp/rune_matrix.md` automatisch, auch für künftige Karten.

## 4. Relay/Portal-Wechselwirkungen

| Id | Fall | Risiko | Ergebnis / Regel |
|---|---|---|---|
| R1 | Twinning + Relay (Conduit, Measure Twice, Crystal Ward, Crystal Mend, Bound Arrow) | Doppelzählung (gewollt), Balance | md entscheidet: beide Ausspielungen relayen, 2 Portal je Held. Keine Schleife. Mit Infinite Corridor: Energie/Draw für Verbündete jeden Zug, begrenzt durch `MAX_SAVED_ENERGY`/Handlimit. Sim-Fall. |
| R2 | Time Fold (Rift hat selbst Portal) + Relay-Kopien | Endlosschleife | Keine, **wenn** die Ankunft am Zugbeginn keine gespielte Karte ist und nicht erneut relayt. Das muss in der md stehen (ergänzt). Empfehlung: höchstens 4 wartende Effekte, Rest verfällt (Frage 19). Stand im stateHash. |
| R3 | Relay aus mehreren Quellen (gedruckt, Passage, Keystone, Beacon) | Doppelzählung | Relay ist ein Wahrheitswert pro Karte. Nur Beacon-Kopie 2 erhöht (+50 %). Passage unter Keystone/Beacon ist redundant, aber harmlos. Ergänzt. |
| R4 | Shelter/Mending auf Relay-Karte | unklar | Mending: Heilung wird relayt (Beispiel 2.4). Shelter: ungeklärt (S2), Empfehlung: Relay kopiert die **wirksamen** Werte nach der Rune, Bound Arrow + Shelter wäre dann ein Sim-Fall (Block 10 an jeden Portal-Helden). |
| R5 | Breadth/Focus auf Relay-Karte | Doppelzählung | Siehe B2 und Regel 2: Breadth auf Karten mit Relay gesperrt, wenn die Relay-Wirkung dadurch ALL wird. |
| R6 | Event Horizon / Through the Breach verbrauchen Portal, Relay ebenfalls | Reihenfolge | Event Horizon: Relay (Passage/Keystone/Beacon) zuerst, dann Horizon, sonst fehlt Portal. Vorschlag: Horizon prüft Portal **vor** dem Relay-Verbrauch und merkt sich die Helden. Frage 11. |
| R7 | Portal-Obergrenze 9 bei Twinning, Focus (x1,75), Open Rift, Gateway-Gem | Verlust | Überschuss verfällt, Vorschau zeigt gekappte Zahl. |
| R8 | Wormhole-Leihkarte mit Relay/Passage/Momentum-Runen | Regelwiderspruch | md sagt "Rune wirkt beim Empfänger mit" und "Relay nur von Karten, die der Rift spielt". Empfehlung: Leihkarte spielt ohne Rune-Effekte, die Rift-Ressourcen brauchen (Passage, Impact, Hindrance, Valor, Stillness), Anzeige "Rune rests". Frage 20. |
| R9 | Chalk Rune (zeitweilige Rune) | unklar | Zufallsrune muss aus den auf der Karte **möglichen** gezogen werden (Eignung), Karten ohne mögliche Rune nicht wählbar. Zählt für Inscribed Bolt (Hand), nicht für Runeheart Bow (nur dauerhaft gesockelte Runen im Deck). Frage 21. |
| R10 | Desync Koop | Desync | Zufall (Draw für fremde Helden per Relay, Zufallsziele bei Twinning, Chalk-Zufallsrune, Forge-Würfel) nur über den geteilten Zufallsstrom des Hosts, nie lokal; Time-Fold-Liste, Portal pro Held, Stillness-Zähler pro Karte, zeitweilige Runen und Leihkarten in `stateHash` aufnehmen. Relay-Ergebnis als **ein** Ereignis vom Host an alle senden, nicht pro Client neu berechnen. |
| R11 | Doppelte Weitergabe Gem + Relay | Doppelzählung | Mercy Gate und Relay-Heilung: kein Held doppelt (steht in der md). Gateway-Gem + Portal-Karte: Portal addiert sich, gewollt. |
| R12 | Living Runes / Runic Resonance / Kinetic Insight + Twinning | Doppelzählung | Doppel-Ausspielung = eine gespielte Karte für Auslöser (Regel 3). Relay-Kopien und Time-Fold-Ankunft lösen nichts aus. |

Endlosschleifen: keine gefunden, solange (a) Relay-Kopien und Time-Fold-Ankünfte keine gespielten Karten sind, (b) Relay nie Relay auslöst, (c) Twinning-Zweitausspielung nicht erneut verdoppelt. Alle drei Sätze stehen jetzt in der md.

## 5. Weitere Auffälligkeit (außerhalb Runen)

`tools/archer_rework.md` Zeile 307 gibt dem Rift ein anderes Startdeck (3x Loose Arrow, Twin Arrows, Heavy Draw, 3x Crouch, Leather Guard, Scout Ahead) als `rift_rework.md` Abschnitt 7 (mit Rune Forge, Rift Shot usw.). Gilt `rift_rework.md`; die Zeile in der Archer-Datei muss der Umsetzer streichen (nicht von mir geändert).

## 6. Korrekturen in `tools/rift_rework.md` (eindeutige, bereits eingearbeitet)

1. 2.1: Momentum-Reihenfolge (Ausgaben vor eigenen Gewinnen, Typwechsel am Ende).
2. 2.1: neue Zeile "Eignung allgemein" (Regeln 1 bis 8 oben, Kurzform) und Selbsttest.
3. 2.3: Eignungsspalten für Breadth (Hero-Ziel mit skalierbarem Wert, nicht Relay-Karten), Passage (relayable), Twinning (`makesRune`, spend-only), Stillness (Hinweis Retain), Hindrance/Valor (Mehrziel, Vorschlag).
4. 3: Feinregeln zu Portal-Verbrauch nur bei Empfang, ALL schlägt Relay, Time-Fold-Ankunft keine gespielte Karte, Relay aus mehreren Quellen.
5. Offene Fragen 11 bis 21 ergänzt.

## 7. Offene Fragen (Entscheidung des Nutzers)

11. Anchor Point / Event Horizon / Phase Barrier mit Passage: (a) Passage dort sperren, (b) Doppelung zulassen? Empfehlung (a) für Anchor Point (Portal-Helden würden 12 statt 4 bekommen), Event Horizon: Horizon zuerst prüfen, Phase Barrier: verzögerter Block wird nicht relayt.
12. Breadth auf Mirror Shard und auf Relay-Karten (Crystal Ward, Crystal Mend) sperren? Empfehlung: ja (Regel jetzt so eingetragen).
13. Hero-Draw/Energy bei Breadth/Focus: skalieren (Riftwalk "ALL draw 1") oder unverändert? Und Focus auf Gruppeneffekte (Shardfall-Block, Anchor Point) zulassen? Empfehlung: Draw/Energy am Helden skalieren nicht, Focus nur bei Ziel ALL.
14. Mehrziel-Definition (Vorschlag in 2.3 eingetragen): Pierce zählt wie Area ("jedes getroffene Ziel"), Hindrance wirkt auf **jeden** getroffenen Gegner, bei Random auf den ersten Treffer, bei ALL auf alle. Ok? Breadth/Focus auf Pull/Push: sperren?
15. Shelter auf Area: Block = Wert pro Treffer (nicht Summe)? Shelter auf Shatter Line (kein Momentum mehr) und Through the Breach sperren? Empfehlung: Area = Wert pro Treffer, Shatter Line/Breach sperren ("Shelter would remove effects").
16. Shelter auf Bound Arrow: der entstandene Block wird relayt (Empfehlung, aber Sim-Fall) oder Shelter auf Relay-Karten sperren?
17. Powers: Twinning, Hindrance, Valor wären wirksam (24 Paare). Ausschluss bewusst (Balance, Textlänge) oder zulassen? Passage auf Powers bleibt gesperrt.
18. Stillness auf 0-Kosten-Karten (Measure Twice, Kinetic Transfer): nur Retain zulassen? Empfehlung: ja.
19. Time Fold: Obergrenze wartender Effekte (Vorschlag 4)?
20. Wormhole-Leihkarte: Runen ruhen (Empfehlung, desync-sicher) oder wirken wie in der md ("wirken beim Empfänger mit")? Bei Nicht-Rangern ohne Momentum wären Momentum-Runen sonst tot.
21. Chalk Rune: Zufallsrune nur aus kompatiblen; zählt sie für Runeheart Bow (Empfehlung: nein)?
