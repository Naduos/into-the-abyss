# Testbericht Kartencheck, 2026-12-07

Werkzeuge: `tests/allcards_check.py` (+ `.js`) spielt jede Karte in 4 Varianten im Testkampf (1 Held je Subklasse, 3 Gegner mit 900 HP, Energie 10), `tests/allcards_analyze.py` wertet aus, `tests/allcards_ovf.py` misst Textüberlauf nach `fitCardDesc`, `tests/allcards_shot.py` macht Ingame-Bilder. Rohdaten: `/tmp/allcards/raw_*.jsonl`, Befunde: `/tmp/allcards/findings.json`.

Umfang: 1137 Karten (alle CARDS ohne Flüche) x 4 Varianten = 4548 Spielzüge, dazu 4548 Textprüfungen. Hänger: 0. JS-Fehler/Crashs im Spiel: 0. Textüberlauf nach Anpassung: 0 (kein "+ more").
Geprüfte Wirkungen gegen Text (Varianten): Schaden 818, Schaden gegen Stats 806, Block 318, Heilung 218, Ziehen 349, Energie 48, Status 438. Keine Abweichung zwischen Text und echter Wirkung ausser den unten genannten.

| Karte (Subklasse) / Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Gift of Song `giftsong` (Soulforger-Gift, Thornwarden) Foil und Foil+Upgrade | Foil heilt mehr, Text zeigt es | Text "Heal 5 HP" fest eingetragen, Foil heilte real 8, Foil sah aus wie normal | Fehler, behoben (`ev2/singer/data.js`, Text jetzt aus den echten Werten, Foil zeigt "Heal 8") |
| The Forbidden One `forbiddenone` (Acolyte) Foil | Text = Wirkung (0.5 % x1.5 = 0.75 %) | Text "+1.5 %" (Regex verwandelte die 0 in 1), Wirkung 0.75 % (gemessen: Schaden 53 normal, 61 Foil bei 100 Corruption) | Fehler, behoben (`ev2/foilfix.py`, Dezimalwerte x1.5, Foil zeigt "+0.75 %") |
| Alle übrigen 1135 Karten, Text gegen Wirkung (4 Varianten) | gleich | gleich (Abweichungen nur durch Spielmechanik: Back Attack, Area/Splash, Bleed/Ice/Virulence verbrauchen oder begrenzen sich, Klassenpassive) | OK |
| Foil unterscheidet sich von normal | immer | bei allen Karten (nach Fix von `giftsong`) | OK |
| Prozent (Wahrscheinlichkeiten) durch Foil | max. 100 % | keine Karte über 100 % | OK |
| Foil verdoppelt Schwellen | nie | keine Verdopplung | OK |
| " · " als Trenner | keiner | keiner | OK |
| "per hit" bei Mehrfachtreffer mit Status | im Text | überall vorhanden (eine Formulierung unklar, siehe Hinweis 3) | OK |
| Vanish letzte Zeile, Bedingungen vor Once/Banish/Vanish | ja | ja | OK |
| it/they für Einzelhelden | keins | 73 Karten enthalten "it/they/them", alle einzeln gelesen: gemeint sind Gegner, Karten, Werte oder mehrere Helden | OK |
| Textüberlauf (nach fitCardDesc) | keiner | keiner (vor der Anpassung wirken z.B. Bear Spirit und Lightning Rider knapp, das Spiel verkleinert die Schrift selbst) | OK |

## Anweisungen für den Umsetzer (nur offene Punkte, Absicht unklar, nichts davon eindeutig falsch)

1. `ex_mercystroke` und `sq_t_thrust` (Executioner): Upgrade und Foil heben die Execute-Schwelle von 20 % auf 25 %, Foil+Upgrade auf 30 %. Nicht verdoppelt, aber Regel 8 sagt "Foil verdoppelt nie Schwellen". Entscheiden, ob Foil die Schwelle ändern darf; sonst Foil nur Schaden/Boss-Wert erhöhen lassen.
2. `dw2_luciddreamer` (Dreamweaver): Foil senkt die Schwelle "4+ Lucidity" auf "3+ Lucidity". Entscheiden, ob gewollt.
3. `dmx_stale` (Drunkmaster): Text "Apply 2 Poison to a random enemy 3 times, as a Splash Attack." ohne "per hit". Wenn pro Treffer: "Apply 2 Poison per hit" ergänzen.
4. `forbiddenone` (Acolyte): Grundwert ist "+0.5 %" (Dezimalwert), Foil jetzt "+0.75 %". Regel 5 verlangt ganze Werte; wenn gewünscht auf "+1 % per 2 Corruption" o.ä. umformulieren.
5. `gcounterhit` (Gladiator): Foil+Upgrade zeigt "225 %" mit doppeltem `<b class="up">` im HTML (nur Schönheitsfehler, Anzeige ok). Zahl ist Schadensfaktor, keine Chance, daher über 100 % zulässig.
6. Alle Upgrade-gleichen Karten (41 Fälle: Soulforger-Gifte, Spirits `sp_*`, Melody-Token `sgmel_*`, `sgheadphones`, `sgfavourite`, `anchorwill`, `echoingassault`, `dropguard`) sind `noUpgrade`, also gewollt. `dropguard` gehört zum Knockout Champion und wurde nicht angefasst.
7. Testhinweis: der Test misst Text gegen Wirkung nur bei einfachen Sätzen (Deal/Gain Block/Heal/Draw/Energy/Apply). Karten mit Bedingungen, Zählern oder Zufall sind nur auf Crash, Hänger und Textregeln geprüft.

## Bilder (echte Ingame-Karte, 4 Varianten)
`/tmp/allcards/fixed_giftsong.png`, `/tmp/allcards/fixed_forbiddenone.png`. Überlaufprüfung: `/tmp/allcards/before_sp_bear.png`, `/tmp/allcards/before_sw_lightningrider.png`.
