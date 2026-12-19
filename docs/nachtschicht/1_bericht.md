# Aufgabe 1: Bug-/Hänger-Suchlauf (19.12.)

## Umfang
- jsdom-Sim (tools/sim.js + sim_bot.js, Kopie /tmp/night/t1/sim1.js mit Invarianten-Prüfung je Schritt: NaN/negative HP, NaN-Status, Status ohne STATUS-Def, Handkarten ohne Bild, Aktion > 500 ms): 16 komplette Runs, gemischte Gruppen 1-4 Helden, alle 8 Klassen/24 Subklassen gemischt, Biome Forest/Night/Mountain/Desert/Citadel erreicht (teils mit Heil-Cheat GOD für Reichweite). Bot2 (sim_bot2) abgebrochen: zu langsam bei 2 CPUs.
- Gauntlet (neu: tools/gauntlet_sim.js): 46 Einzelkämpfe mit gemischten Gruppen: alle 20 Elites inkl. Grimhorn, Bosse Morrgan/Malgrath/Vaelor/Khepri/Gearheart, Event-Kämpfe Bell Warden (2x), Conductor, Demon, Crystal Giant, 4 Hunts, Master of the House, Poacher, Stag, Hired Blades (2), Smith.
- Playwright (echter Chrome, pageerror/console.error/longtask, Softlock >20 s ohne Zustandsänderung): Ommathra (Finalweg S.fin, 3 Helden, 8 Runden mit Echos), Bell Warden (2 Helden, Sieg), Conductor (4 Helden, Sieg), normaler Runstart. Keine JS-Fehler, kein Softlock.
- Statisch: alle CARDS haben Bild (CARD_ART/art), keine doppelten String-Bilder, alle STATUS haben Tooltip.

## Behoben (Commit c5e4410, dev)
- **Gift/Brand der Gegner wurde NaN**: Im Gegnerzug-DoT-Tick (`loseHP(e, poisonHit(e)) ... e.status.poison--`) kann der Tickschaden die Boss-Reinigung an der HP-Schwelle auslösen (`c3BossCleanse`, z. B. Vaelor 50 %), die `poison` löscht; danach `undefined--` = NaN. Folge: Gift auf dem Boss dauerhaft kaputt (NaN + neue Stapel = NaN, kein Tick mehr). Gleiches Muster beim Brand (`burn--` / `burn += …`).
  Fix in ev2/c30.py: nur zählen, wenn der Status noch da ist. Repro vorher: `B:vaelor mage,knight,brawler 1,0,1 8022` (GT_GOD=1) -> `INV NaNSTAT Vaelor poison` in Runde 15; nachher sauber (Reinigung wirkt weiter wie gewollt).

## Offen / Hinweise
- Lange Haupt-Thread-Blockaden: Playwright meldet in JEDEM Kampf (auch normalen) longtasks 500-1500 ms, die Maschine war mit 2 Sims + Chrome (Software-Rendering, 2 Kerne) voll ausgelastet. Hier nicht aussagekräftig messbar, Ommathra nicht auffälliger als normale Kämpfe.
- Vaelor (erzwungen Stufe 2, 585 HP) mit Starterdeck: Bot kam in 31 Runden nicht unter 257 HP (beide Läufe gleich). Wahrscheinlich Bot/Testaufbau, kein Hänger (Runden liefen weiter).
- Harness-Artefakte (keine Spielfehler): `document` undefined in MutationObserver nach geschlossenem jsdom-Fenster; Hunt-Kämpfe ohne S.event -> evAfterVictory null.hunted; Ommathra über BIOMES.boss statt S.fin -> makeEnemy-Fehler; Canvas null in jsdom.
- Hinweis: Beim Laden meldet console.warn ~40x "card without own art" (Brawler/Thief-Karten) – die Bilder kommen später dazu, Endzustand vollständig. Nur Lograuschen.
Dateien: /tmp/night/t1/ (sim1.js, gauntlet.js, pw/pwfight.py, Ergebnisse oA*.json, gout2.json, vout*.json)
