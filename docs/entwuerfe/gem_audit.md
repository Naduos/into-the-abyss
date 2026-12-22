# Gem-Audit 21.12.2026 (ohne Value-Gem, das prueft valcards_*)

Skripte: `tests/gem_audit_t.py` (Modi `static`, `play`, `tiers`, `prism`, `pb`, `fix`), `tests/gem_audit_an.py` (Auswertung). Aufruf: `GAME_URL=file:///tmp/xx/g.html python3 tests/gem_audit_t.py <modus>` (private Kopie).
Umfang: statisch 156 686 Kombinationen (alle Karten x 95 Gem-Typen x 4 Varianten x Stufe 2/6, Text- und stats()-Vergleich); dynamisch ausgespielt ca. 370 Karten (je Spec 12, nach Kartenform gestaffelt) x alle setzbaren Gems, danach Nachmessung aller ohne Wirkung; Radius auf allen 805 setzbaren Karten; Stufen 2-6 der Kern-Gems gegen den Gem-Text; alle 63 Prismatic-Deckeffekte; Koop-Hash.

## Fehler und Fixes
| Nr | Klasse | Befund | Fix |
|---|---|---|---|
| 1 | c (fremder Wert) | Protection erhoehte bei Heart of the Forest (Heilung), Dream Within a Dream und Sore Loser (Schaden) auch den Zweitwert, nicht nur den Block | `powerblock.js`/`powerblock.py`/`reverie.js`/`lucky.js`: Zweitwert nur durch Value (`pbv`), Protection nur Block; Text und Tooltip passen |
| 2 | c | Protection auf Aegis of the Seraphim erhoehte die Zahl verhinderter Debuffs (1 auf 5), Text zeigte "2" | `gem_vals.js`: dbBlock nur noch durch Value |
| 3 | b (Text) | Portal Network + Protection: Text zeigte nur "ALL heroes gain 4 Block", Portal-Zeile fehlte (Wirkung war da) | `rift_cards.js`: Portal-Zeile bleibt, wenn der Block nur vom Gem kommt |
| 4 | a/b | Lull wirkte nicht auf "Apply Dream to ALL enemies" (Dreamseed, Lullaby) | `specgems.py`: dreamAll zaehlt wie ALL |
| 5 | a | Lull setzbar auf Heil-/Zieh-Karten ohne Gegner (Lucid Dream, Restful Sleep) | `gem_audit_fix.js`: gesperrt ("Needs an enemy target") |
| 6 | a | Radius setzbar, aber ohne Wirkung: Massfling, Ac2 Swallow, Bb Openveins, Db2 Feverbreak, Db2 Plaguebell, Spreadinfect, Chokeslam, De Readfield, De Rhythmhunt, Dropguard, Knockout, Ko Focus, Dw2 Awakenedmind, Prepare, Sgstepinto | `gem_audit_fix.js`: in `C3_RADIUS_NONE` |
Beim Laden gehen gesperrte Gems per `c3GemSweep` zurueck in den Beutel (bestehende Regel).

## Geprueft ohne Befund
- Kern-Gems nach Stufe 2 bis 6 (Protection, Poison, Burn, Ice, Knowledge, Energy, Vampire, Warding, Second Wind, Stoneskin) liefern exakt die Zahl aus dem Gem-Text (Einzeltreffer x2). Ice Stufe 6 gibt 0 Ice, weil 10 Ice sofort Frozen ergeben (Mechanik).
- Prismatic-Deckeffekte: alle 63 Typen haben Eintrag und Statussymbol; die Effekte bei Kampf-/Zugbeginn/Kampfende und die Debuff-Verstaerker (Poison, Burn, Ice, Bleed, Dream, Virulence) wirken (`tests/gem_audit_t.py prism`). Rift Shard: nur mit Runen im Deck.
- Foil/Schwellen: keine Schwelle der Gem-Zeilen (7+ Dream, 20+ Mark, 50 % HP) aendert sich durch Foil; die einzigen Abweichungen im Vergleich stammen aus Kartenbasiswerten (c3_thumbs, ex_mercystroke), nicht aus Gems. Kein Text mit undefined/NaN.
- Wrath-Gem setzt Wrath (Zustand liegt ausserhalb des Messfensters, per Einzeltest bestaetigt).

| 7 | a | Fold setzbar auf 0-Kosten-Karten (kann nichts senken) | `gem_audit_fix.js`: "Already costs 0" |
| 8 | Value | Value auf Aegis of the Seraphim: Debuff-Zahl ist kein Damage/Block/Heal | war schon in `VC_NO` (valcards.js) gesperrt, Test in valcards_t und `gem_audit_t.py fix` |

## Zustandstests (Modus `scen`, `fix`, Einzelproben)
- Haste: Karte steht in der Starthand-Reihenfolge am Ende (Initiate). Retain: bleibt ueber das Zugende, ohne Gem weg. Finale Stufe 3 und 6: Vormerken am Zugende, Folgezug +1 bzw. +2 Karten, +1 Energie, +10 Block (exakt).
- Summoning: mit Depth wird ein Diener gerufen (Depth -2). Rune: Gem erzeugt eine Rune. Mercy Gate: mit Portal heilen alle Helden mit Portal. Fold: -1 Energie nach Runenkarte. Wrath: setzt Wrath. Wild: oeffnet die Spirit-Auswahl (Codepfad `m2OpenPick`).
- Opener auf Karten mit nur Prozentwerten wirkt (Vow of Protection: Schadensminderung 25 auf 29 Prozent, `kx.drTarget`); der Messlauf sah das nicht, daher keine Sperre.
- Nicht per Spielzug messbar, nur Codepfad geprueft: Etching/Glyphwork (Whitelist je Karte `RB_ETCH_OK`/`RB_GLYPH_OK`, Regel 13 bereits eingebaut), Anchor, Encore.

## Offen, nur gemeldet
- Regel 13 (d), Gem nicht setzbar obwohl moeglich: nicht einzeln bewertet. Sperrzahlen aus dem Messlauf stehen in `tests/gem_audit_an.py`-Ausgabe; auffaellig nur: Bolster/Malice/Equilibrium nur auf Karten mit Stapeln (gewollt), Overture nur Powers, Bulwark nur Block.
- Gamble auf Karten mit Werten 1 bis 2 (Wurf rundet haeufig gleich) und Foil auf Karten ohne Zahlen (nur Optik): kein Fehler, nur schwache Wirkung.

## Vollpruefung 22.12.2026 (jede Karte mit jedem Gem, den die Klasse finden kann)
Umfang: 39 184 Paare ausgespielt (mit und ohne Gem, gleicher Startwert), davon 12 971 gesperrt. Paare ohne sichtbare Wirkung mit Nachlauf (`tests/gem_after_t.py`: Folgekarten, Heilung, HP-Verlust, Zugende, naechste Runde) und Voraussetzungen (`tests/gem_sel_t.py`) nachgeprueft, der Rest einzeln in der passenden Lage nachgespielt.

| Befund | Fix |
|---|---|
| Foil-Gem ohne Wirkung auf Runebinder-Gaben (`sf_gift_rb_off`, `sf_gift_rb_def`) | `rune_gifts.js`: Foil-Gem zaehlt wie Foil |
| Protection auf Quenching Blow und Strike While Hot: Text "Prepare 6 Block", aber kein Block | `sforge_cards.js`: Block wird fuer den Soulforger vorbereitet |
| Radius auf Everyone Has a Price setzbar, aber ohne Wirkung | gesperrt |

Ohne Messunterschied, aber richtig: Haste, Retain, Opener, Finale, Infinite (wirken nur auf Zeitpunkt oder Wiederholung), Karten mit Ausloeser (Counter Punch bei 10 Fury, Celestial Fortress bei Taunt, Unbreakable Faith unter 50 % HP, The Awakening bei 20 Depth, Barbed Knot beim Abschluss, Elemental Resonance je Elementkarte, Kinetic Bulwark am Zugende): alle in der passenden Lage nachgespielt, Wert = Text.
Offen: The Silence mit Foil-Gem kostet 1 weniger, im Kartentext steht dazu nichts (die Kosten auf der Karte zeigen es).
