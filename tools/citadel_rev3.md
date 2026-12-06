# Citadel – Rev. 3 (Kurzfassung, 06.12.)

Volltext: `tools/biome_citadel.md` (Abschnitte 4.1, 4.4, 7, 11, 12). Nur Entwurf, kein Code.

## Umgesetzt wie entschieden
- **Iron Juggernaut heißt jetzt „The Steam Dreadnought“** (Messing-Design), überall im Entwurf umbenannt. Neuer Text: „A brass war engine on legs. Boiler pressure builds each turn until Full Steam, then it must vent. Ice cools the boiler.“ Der interne Key bleibt `juggernaut`.
- **Angenommen:** Grand Marionettist, alle Gegner, Archimedes als Gnom, Build your Buddy nur noch im Citadel.
- **Brass Grandmaster:** nicht gewählt, als solcher markiert.

## The Great Clock – Chime zieht jetzt auch nur 1 Hour ab
- Neu: **Start 2, max 3**, nach dem Toll wieder 2 (vorher Start 3, max 4, nach dem Toll 3). Midnight Toll bleibt Area 22. Zurückdrehen bleibt: (3 + Heldenzahl) Einzeltreffer, höchstens 1× pro Runde. „Letzte Chance“ bleibt.
- Mit den alten Werten wäre die Uhr jetzt zu leicht (mittel −8 %). Mit den neuen Werten liegt „mittel“ wieder genau bei **1 Toll pro Kampf (+2 %)**.
- Gefühl: Wer perfekt spielt, pendelt zwischen 2 und 3. **Nach dem ersten Fehler** sinkt die Uhr dauerhaft auf 1, ab dann muss jede Runde sitzen.
- Tolls pro Kampf: **1 Held** mittel 1,27 / gut 0,45 · **2 Helden** 1,0 / 0,21 · **4 Helden** 0,87 / 0,04 · ohne Gegenspiel immer 2,0.

## Neuer Event-Elite: The Conductor (Steam Tram, Option „Tunnel!“)
- Vorher nimmt jeder Held Schaden: „Take damage equal to 10% of your max HP.“ Danach Kampf auf dem Tram-Dach, Belohnung wie bei einer Elite.
- **Gimmick „Low Bridge“:** Jede 4. Runde rast die Tram unter einer Brücke durch. In dieser Runde trifft **jede gespielte Attack-Karte den eigenen Helden für 5 Schaden (ignoriert Block)**. Block-, Skill- und Power-Karten sind sicher. Die Runde wird eine Runde vorher angesagt.
- **HP 90, Ablauf:** Ticket Punch (Angriff 11 + Vulnerable 1) → Brake Lever (Front 16) → Mind your Heads! (Block 16, Brücke kommt) → All Aboard! (Area 10).
- **Optik:** Schaffner-Automat in blauer Uniform, statt Kopf eine Signallaterne mit Mütze. Die Linse ist grün, amber beim Ducken und rot in der Brückenrunde. Er hat eine Lochzange und einen Bremshebel. Wenn er stirbt, reißt ihn der Fahrtwind vom Dach.
- **Schwierigkeit:** mittel −6 %, mit Tunnel-Schaden +6 %, ohne Gegenspiel +15 %.

## Events (angenommen)
- **Pawnbroker of Hours:** Eine Karte (nur ohne Upgrade) kommt nach 4 Kämpfen upgegradet zurück. Ein Gem kommt 1 Stufe höher zurück. Ein Legendary-Gem wird heimlich zu Prismatic (gleicher Typ oder ein zufälliger). Prismatic-Gems kann man nicht verpfänden.
- **Steam Tram:** Mitfahren heilt 15 % und überspringt den nächsten Raum. Oder „Tunnel!“ und Kampf gegen den Conductor.
- **Replicator:** wie im Entwurf.
- **Fortune Engine:** Spielautomat im Steampunk-Stil. Der erste Zug kostet 15 Gold, jeder weitere 10 Gold mehr. Mit jedem Zug rostet der Automat mehr. Bei 3 × Rust explodiert er: der Held nimmt 15 % Schaden und darf nicht weiter spielen.

| Zug | Preis | Rust je Walze | 3 gleiche | Paar | Explosion | kumuliert | Erwartungswert netto |
|---|---|---|---|---|---|---|---|
| 1 | 15 | 8 % | 6,0 % | 50,6 % | 0,05 % | 0,05 % | +12 |
| 2 | 25 | 15 % | 4,7 % | 44,4 % | 0,34 % | 0,4 % | −2 |
| 3 | 35 | 22 % | 3,7 % | 38,4 % | 1,1 % | 1,4 % | −16 |
| 4 | 45 | 29 % | 2,8 % | 32,6 % | 2,4 % | 3,9 % | −29 |
| 5 | 55 | 36 % | 2,0 % | 27,2 % | 4,7 % | 8,3 % | −43 |
| 6 | 65 | 43 % | 1,4 % | 22,1 % | 8,0 % | 15,6 % | −57 |

Gewinne: 3 Kronen = 1 von 3 Legendary-Karten · 3 Münzen = 120 Gold · 3 Gems = Epic-Gem · 3 Karten = 1 von 3 Epic-Karten · 2 Kronen = Rare-Gem · 2 Gems = Uncommon-Gem · 2 Karten = 1 von 3 Uncommon-Karten · 2 Münzen = 35 Gold.
Wer möglichst viel herausholen will, bekommt höchstens etwa **+11 Gold pro Held** (bei 2 Zügen). Ab dem 3. Zug ist es reines Zocken, man kann den Automaten also nicht ausnutzen.

- **Szenenbilder:** Für alle 9 Citadel-Events gibt es jetzt eine Beschreibung des Startbilds und Bildideen für jede Optionskarte, genau genug für den Grafiker.

## Offene Fragen (neu)
1. Clock: Werte so ok? Bei „gut“ ist die Uhr jetzt −16 %. Wenn das zu leicht ist, Toll 24 statt 22.
2. Conductor: Gimmick „Low Bridge“ ok? Tunnel-Schaden 10 % ok?
3. Fortune Engine: Soll die Explosion nur den eigenen Automaten zerstören (Vorschlag) oder den Automaten für alle?
4. Pawnbroker: Nur Karten ohne Upgrade (Vorschlag)? Oder kommen upgegradete Karten als Foil zurück? „Pawn an hour“ und die +30 Gold sind gestrichen – ok?
5. Das Citadel hat jetzt 9 Events. Sollen alle in den Pool, oder pro Run zufällig 5–6?
