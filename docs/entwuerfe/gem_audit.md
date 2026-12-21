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

## Offen, nur gemeldet
- (d) nicht setzbar, obwohl moeglich: nicht systematisch bewertet (Sperrzahlen siehe `/tmp/ga/play_report.txt`, z. B. Bolster 132 von 149 gesperrt, weil keine Buffs; Overture nur Powers; Bulwark nur Block).
- Value auf Aegis of the Seraphim erhoeht die Zahl verhinderter Debuffs (3), der Kartentext zeigt "2" (Value-Agent).
- Nicht messbar im Messlauf (bedingt oder Zustand ausserhalb des Snapshots, daher keine Aussage): Haste, Retain, Finale (Zugende/Kampfbeginn), Fold, Relay, Anchor, Rune (Voraussetzungen), Etching/Glyphwork (Imprint-Ladungen), Wild (Auswahlfenster), Encore auf Singer-Karten, Summoning/Depth (Depth noetig), Gamble auf Karten mit Werten 1 bis 2 (Wurf rundet gleich), Foil auf Karten ohne Zahlen (nur Optik).
- Opener auf Karten mit nur Prozentwerten (Vow of Protection, Divine Shield, Angelic Veil, Voltage Surge): kein Bonus, keine Karte gezogen (Opener-Regel: ohne Werte 1 Karte ziehen, Prozent zaehlt offenbar als Wert).
