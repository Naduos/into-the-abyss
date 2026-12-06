# Drunk Kung Fu Master: 14 DoT-Utility-Karten (Stand 06.12., im Spiel)

Modul `ev2/c30/drunken.js` (Quelle/Arbeitskopie `tools/drunken_wip/logic.js`, `assemble.py` baut `drunken_new.js` samt Kartenbildern). Eingehängt in `ev2/c30.py`. Alle Karten Subklasse Drunk Kung Fu Master (`drunkmaster`), keine Defensive/Offensive-Stichwörter. "DoT" = Poison oder Burn.

| Karte | Seltenheit, Typ, Kosten | Wirkung (N / Upgrade) |
|---|---|---|
| Sobering Slap | common, Attack, 1 | 1 Schaden 3x auf Zufallsziele, 1 Poison pro Treffer. Danach 1 HP Heilung je 2 Stapel Poison und Burn auf ALLEN Gegnern, max 6 / U 4 Treffer, max 8 |
| Fume Jab | common, Attack, 1 | 1 Schaden 3x, jeder Treffer auf Gegner mit Poison oder Burn gibt 1 Weak / U 4 Treffer |
| Firewater Rinse | common, Attack, 1 | 1 Schaden 3x, 1 Burn pro Treffer; jeder Treffer auf Gegner, der schon Poison oder Burn hat, entfernt 1 Debuff-Stapel vom Helden / U 4 Treffer |
| Prickly Drunk | uncommon, Power, 2 | Trifft ein Gegner mit Poison den Helden: 3 Poison zurück; mit Burn: 3 Burn zurück / U 5 |
| Fume Lure | uncommon, Skill, 1 | 1 Guard, jeder Gegner mit DoT wird getauntet und gibt 1 Guard extra (max 2) / max 3 |
| Fever Sweat | uncommon, Attack, 2 | 2 Schaden 3x, Energie +1 wenn 2+ Treffer auf DoT-Gegner landen / Kosten 1 |
| Tipsy Insight | rare, Power, 2 | zu Rundenbeginn 1 Extrakarte, solange ein Gegner DoT hat / Kosten 1 |
| Pour One Out | rare, Skill, 2 | Block = halbe Stapel (abgerundet, mind. 1) des Gegners mit den meisten / zählt ALLE Gegner |
| Stale Breath | rare, Skill, 2 | 3x 2 Poison auf zufälligen Gegner als Splash Attack / 4x |
| Leeching Fumes | epic, Power, 3 | Poison und Burn ticken beim selben Gegner in einer Runde: Heilung 6, einmal pro Runde / 8 |
| Distill the Venom | epic, Skill, 1 | Poison und Burn eines Gegners weg, temporäre max HP und HP gleich entfernte Stapel (max 12), bis Kampfende / max 16 |
| Drunken Haze | epic, Skill, 2 | Dodge: nächster Angriff eines Gegners mit Poison und Burn wird ausgewichen, bis zum nächsten eigenen Zug / nur Angriffe mit mehr als 10 unblockiertem Schaden |
| Iron Liver | legendary, Power, 3 | Rundenbeginn: 1 Heldendebuff entfernen, 1 Block je 2 DoT-Stapel auf ALLEN Gegnern (max 12) / Kosten 2, max 16 |
| Thousand-Cup Sage | legendary, Attack, 3 | 2 Schaden 6x, 1 Poison pro Treffer; bis zum nächsten Zug machen Gegner mit DoT 25 % weniger Schaden an allen Helden (eigener Status, stapelt mit Weak) / 7 Treffer |

Foil: Zahlen steigen, Prozent max 100 %, Schwellen unverändert; Karten ohne Zahl bekommen Kosten -1 (Pour One Out). Neue Statussymbole: Prickly Drunk, Tipsy Insight, Leeching Fumes, Iron Liver, Dodge, Temporary max HP, Sage's Fumes (Tooltips auf Englisch, Glossar).
Startdeck: -1 Drunken Fist, -1 Hiccup Burst, +1 Sobering Slap, +1 Firewater Rinse. Drunk Master: Poison- und Burn-Edelsteine 50 % häufiger.
Testbericht: `/tmp/drunk/testbericht.md` (301 Prüfungen, 4 Varianten).
