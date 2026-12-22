# Prismatic-Edelsteine: Deck-Bonus (Entwurf) + Test der aktuellen Wirkung

Stand: Build `/home/claude/src/game.html` vom 02.12. 15:55 (Zweig `dev`), getestet auf privater Kopie `/tmp/pz/game.html` (Playwright, 4er-Partys, Gegner 300 HP, Energie 10).
Bild: `/tmp/prism_gems.png` (echte `gemSVG(…, tier 6)`-Grafiken aus dem Spiel, je eine Zeile Bonus-Text).
Testskripte/Rohdaten: `/tmp/pzs/` (`harn.js`, `tgt*.js`, `show_A.txt`, `show_B.txt`, `tgt*_out.txt`).

## 1. Fehlerliste (Test der AKTUELLEN Prismatic-Wirkung)

| # | Gem | Fehler | Beobachtung | Ort |
|---|---|---|---|---|
| F1 | **Pressure** (`depthgem`, Cthulhu's Tidecaller) | **×2 bei Einzeltreffer-Angriffen wirkt nicht auf den Schaden; Kartentext falsch** | Eldritch Bite (10 dmg, 1 Treffer), Depth 3: ohne Gem 10, Legendary 16, Prismatic **19** (erwartet 10 + 2×3×3 = 28). Kartentext zeigt gleichzeitig „Deal 19 damage. +6 damage per Depth“ – die +6 sind verdoppelt, der Schaden nicht. Betrifft alle Stufen, nicht nur Prismatic. | `ev2/gems2/gems2.js:94` (`c3GemDouble`: `s.perDepth += D.perDepth`) läuft erst, nachdem Basis-`stats()` `perDepth × Depth` schon in `s.dmg` addiert hat (gebaute HTML Zeile 4189: `if(s.perDepth) s.dmg += s.perDepth * (eh.status.depth || 0)`). Rift Shard (`runeScale`) hat das Problem nicht, weil dort erst beim Treffer gerechnet wird. |
| K1 | Virulent (`virulgem`) | kosmetisch | Kartentext: „Apply **+10** Virulence“ (Plus-Zeichen, andere Debuff-Gems ohne Plus) und steht hinter „Draw 1 card“. | Textaufbau Virulence (plague.js) |
| K2 | Debt (`debtgem`), Lightning | kosmetisch | Einzeltreffer-Karten zeigen „+10 Deserves a Beating **per hit**“ bzw. „+0–22 damage **per hit**“, obwohl nur ein Treffer. | Gem-Textzeile (gems2/Kartentext) |

Sonst keine Fehler, keine JS-Fehler (`window.__errs` leer).

## 2. Übersicht: alle 37 Prismatic-fähigen Edelsteine

Stapelregel allgemein (Regel 10): Kopien **addieren**, Deckel = 3 Kopien (bei Prozent/Zähleffekten 2). „Kopie“ = Karte im **Stammdeck** (`h.deck`) mit gesockeltem Prismatic-Gem dieses Typs; erzeugte Karten nur in Hand/Ziehstapel zählen nicht (so verhält sich Lucky heute schon).

| Gem (Name im Spiel) | Klasse / **Subklasse** | Prismatic-Wirkung jetzt (Stufe 6) | Test: ok/Fehler + Beobachtung | Deck-Bonus neu (Text englisch) | Stapeln | Risiko |
|---|---|---|---|---|---|---|
| Potent Value (`damage`) | alle | +6 auf jeden Damage/Block/Heal-Wert, ×2 Damage bei Einzeltreffer | ok: Heavy Strike 8 → 20 (6×2); Block-Skill +6 | Your first Attack each fight deals +4 damage. | +4/Kopie, max +12 | gering |
| Guarded Protection (`protection`) | alle | +6 Block | ok: +6 Block (Attack und Skill) | Fight start: gain 4 Block. | +4/Kopie, max 12 | gering |
| Poison (`poison`) | alle | +6 Poison, ×2 Einzeltreffer/Einzelziel-Skill | ok: Attack 12, Skill (Chokehold) 12 | Fight start: apply 2 Poison to ALL enemies. | +2/Kopie, max 6 | gering |
| Blazing Burn (`burn`) | alle | +6 Burn, ×2 wie oben | ok: 12 Burn | Your first Attack each turn applies +2 Burn. | +2/Kopie, max 6 | mittel (jeden Zug) |
| Frost Ice (`ice`) | alle | +5 Ice, ×2 wie oben | ok: 10 Ice → Ziel sofort Frozen (Ice 0, `frozen=true`) = normale Frost-Schwelle | Whenever an enemy becomes Frozen, gain 4 Block. | +4/Kopie, max 12 | gering |
| Shocking Lightning (`lightning`) | alle | +0–11 Extraschaden, ×2 Einzeltreffer | ok: Text +0–22, Stichprobe +22 | Start of your turn: deal 2 damage to a random enemy. | +2/Kopie, max 6 | gering |
| Flurry Thousand Cuts (`cuts`) | alle | Karte wirkt 3×, Vanish, **ohne** +1 Kosten | ok: 3×8 = 24, Kosten 1 (Legendary 2), Karte in Vanish | Whenever one of your cards Vanishes, draw 1 card (once per turn). | nicht stapelbar (1×/Zug) | gering |
| Holy (`holygem`) | Knight / **Thornwarden** | +6 Thorns | ok: +6 Thorns | Fight start: gain 3 Thorns. | +3/Kopie, max 9 | gering |
| Aegis (`aegisgem`) | Knight / **Thornwarden** | +5 Block an Held mit wenigsten HP | ok: +5 Block | The first time each ally drops below 50% HP in a fight, they gain 6 Block. | +6/Kopie, max 12 | gering |
| Bleeding Bleed (`bleedgem`) | Knight / **Barbarian** | +10 Bleed, ×2 | ok: 20 Bleed | Fight start: apply 4 Bleed to a random enemy. | +4/Kopie, max 12 | gering |
| Glorious Glory (`glorygem`) | Knight / **Gladiator** | +5 Damage und +5 Block, ×2 Damage | ok: 8 → 18 dmg, +5 Block | Kill: gain 5 Block. | +5/Kopie, max 15 | gering |
| Countering Counter (`countergem`) | Knight / **Gladiator** | nächster Counterstrike +9 | ok: `gcBonus` +9 (Verbrauch beim Counterstrike nicht geprüft, Basismechanik) | Fight start: your next Counterstrike deals +6. | +6/Kopie, max 18 | gering |
| Greedy Greed (`goldgem`) | Assassin / **Thief** | stiehlt 18–30 Gold | ok: +26/+27 Gold | Gold from fights +10%. | +10 %/Kopie, max 30 % | mittel (Wirtschaft) |
| Fenced Fence (`fencegem`) | Assassin / **Thief** | Kill: +25 Gold | ok: Kill +25 (Legendary 20) | Shop prices for you −10%. | +10 %/Kopie, max 20 % | mittel (Wirtschaft) |
| Lucky (`luckgem`) | Assassin / **Thief** | +2 Luck, max Luck 6 solange im Deck (nur Roll-Karten) | ok: max 5 → 6 mit Karte im Deck, zurück auf 5 nach Entfernen; Karte nur in Hand: 5; Legendary: 5; `thLuckAdd` deckelt bei 6; Tooltip „max 6“ | **unverändert**: max Luck 6 (ist schon der Deck-Bonus) | kein Stapeln (Deckel 6) | – |
| Shadow (`shadowgem`) | Assassin / **Executioner** | Assassinate, +4 Damage, ×2 | ok: 7 → 15, Text „Assassinate“ | Eingebaut (22.12.): The first Attack you play while Invisible each fight does not use it up (per copy, max 3). | +6/Kopie, max 18 | gering |
| Toxic Toxin (`toxingem`) | Assassin / **Plaguedoctor** | +7 Poison, ×2 | ok: 14 (Attack und Skill) | Whenever a Poisoned enemy dies, heal 3 HP. | +3/Kopie, max 9 | gering |
| Pestilent Virulent (`virulgem`) | Assassin / **Plaguedoctor** | +5 Virulence, ×2 | ok: 10 Virulence (+3 Infect); Text kosmetisch (K1) | Fight start: apply 3 Virulence to a random enemy. | +3/Kopie, max 9 | gering |
| Pyre (`pyregem`) | Mage / **Elemental Mage** | 5 Burn an ALLE | ok: 5 an alle 3 Gegner | Burn ticks on enemies deal +1 damage. | +1/Kopie, max 2 | mittel (skaliert mit Gegnerzahl) |
| Glacier (`glaciergem`) | Mage / **Elemental Mage** | 5 Ice an ALLE | ok: 5 an alle 3 Gegner | Fight start: gain 3 Ice Armor. | +3/Kopie, max 9 | gering |
| Flowing Flow (`flowgem`) | Ranger / **Stormweaver** | +5 Momentum | ok: +5 | Fight start: gain 2 Momentum. | +2/Kopie, max 6 | gering |
| Riftbound Rift Shard (`riftgem`) | Ranger / **Rift Architect** | +5 Damage pro Rune im Deck, ×2 | ok: 3 Runen → +30 (10×3) | Counts as 1 extra Rune for per-Rune effects. | +1/Kopie, max 2 | mittel (wirkt auf alle Rune-Karten) |
| Indebted Debt (`debtgem`) | Brawler / **Street Fighter at Night** | +5 Deserves a Beating, ×2 | ok: 10 (Attack und Skill); Text kosmetisch (K2) | Fight start: apply 3 Deserves a Beating to a random enemy. | +3/Kopie, max 9 | gering |
| Collecting Collector (`collectgem`) | Brawler / **Street Fighter at Night** | Einlösen: +5 Gold pro Stapel (nur Einlöse-Karten) | ok: 10 Stapel → +50 Gold (Legendary 40) | Whenever you cash in Deserves a Beating, heal 2 HP. | +2/Kopie, max 6 | gering |
| Resonant Resonance (`linkgem`) | Soulbinder / **Chainweaver** | +6 Block, alle verbundenen Handkarten resonieren | ok: +6 Block, `resonateAll` gesetzt (Resonanz im Kampf nicht einzeln geprüft) | Whenever one of your cards Resonates, gain 2 Block. | +2/Kopie, max 6 | gering |
| Etched Etching (`etchgem`) | Soulbinder / **Runebinder** | Imprint auf Handkarte: +5 Damage oder Block | ok: Imprint `edge` n=5 auf Handkarte | Your Imprints get +1. | +1/Kopie, max 2 | gering |
| Warding Ward (`wardgem`) | Soulbinder / **Runebinder** | Imprint auf Handkarte: +5 Block | ok: Imprint `ward` n=5 | Fight start: Imprint a random card in your hand: +4 Block. | +4/Kopie, max 8 | gering |
| Corrupted Corruption (`corruptgem`) | Eldritch / **Cthulhu's Acolyte** | +5 Corruption, bei 100: +10 Damage (×2) bzw. +10 Block | ok: +5 Corruption; bei 100: +20 dmg | Fight start: gain 5 Corruption. | +5/Kopie, max 15 | mittel (Corruption = Risiko-Ressource) |
| Lucid Clarity (`claritygem`) | Eldritch / **Cthulhu's Acolyte** | +4 Sanity | ok: 10 → 14 | End of fight: restore 2 Sanity. | +2/Kopie, max 6 | gering |
| Purified Purity (`puritygem`) | Eldritch / **Cthulhu's Acolyte** | −4 Corruption | ok: 50 → 46 | The first time you reach 0 Corruption in a fight, gain 6 Block. | +6/Kopie, max 12 | gering |
| Dreaming Dream (`dreamgem`) | Eldritch / **Cthulhu's Dreamweaver** | +5 Dream, ×2 | ok: 10 Dream → löst sofort den Dream-Ausbruch aus (60 Schaden, Dream 0) = normale Schwelle | Fight start: apply 2 Dream to ALL enemies. | +2/Kopie, max 6 | gering (bleibt unter Schwelle 10) |
| Lulling Lull (`lullgem`) | Eldritch / **Cthulhu's Dreamweaver** | Gegner mit 7+ Dream verlieren 4 Strength | ok: −4 Strength (Legendary −3) | Fight start: the enemy with the most HP loses 1 Strength. | +1/Kopie, max 3 | gering |
| Echoing Reverie (`reveriegem`) | Eldritch / **Cthulhu's Dreamweaver** | Reverie, kostet 1 weniger | ok: Kosten 2 → 1 bzw. 1 → 0, Reverie +1 | Fight start: gain 1 Reverie. | +1/Kopie, max 2 | mittel (Wert von Reverie prüfen) |
| Pressurized Pressure (`depthgem`) | Eldritch / **Cthulhu's Tidecaller** | +3 Damage pro Depth, ×2 laut Text | **Fehler F1**: ×2 fehlt im Schaden | Fight start: gain 1 Depth. | +1/Kopie, max 3 | gering |
| Blooming Grove (`naturegem`) | Mage / **Druid** | heilt ALLE Helden 5 | ok: alle 4 Helden +5 | End of fight: ALL heroes heal 2 HP. | +2/Kopie, max 6 | gering |
| Dawnlit Dawn (`dawngem`) | Mage / **Celestial Mage** | HoT 5 für 2 Züge (im Wrath Radiant Burn), nur Heilkarten | ok: HoT n=5, 2 Züge (Legendary 4) | Fight start: Heal over Time 3 for 2 turns. | +3/Kopie, max 6 | gering |
| Harmonic Harmony (`harmonygem`) | Singer / **Melody** | Ziel (oder du) bekommt zusätzlich 10 Block | ok: +10 Block | The first card each turn you play on an ally gives them +3 Block. | +3/Kopie, max 9 | gering |

Nicht Prismatic-fähig (zur Vollständigkeit): Foil, Halo, Spirit (`maxTier` 4) sowie alle übrigen Spec-Gems ohne `prism`-Flag (z. B. Blood, Rage, Mark, Fury, Swig, Gift, Distort, Summon, Wild, Wrath, Crit, Loot, Blight, Storm). Golem-Herz würfelt nur die 7 allgemeinen (`prismPool`).

## 3. Balance-Begründung (kurz)

- Alle Boni liegen bei etwa 1/3 bis 1/2 der Prismatic-Kartenwirkung **einmal pro Kampf** (oder kleine Werte pro Zug). Damit ist ein Prismatic-Gem im Deck spürbar, ersetzt aber nie das Sockeln selbst.
- Pro-Zug-Effekte (Burn, Lightning, Harmony, Cuts) bewusst sehr klein bzw. 1×/Zug.
- Wirtschaft (Greed, Fence) mit 30 % bzw. 20 % gedeckelt; im Koop nur für den eigenen Helden.
- Jeder Bonus wirkt nur für die Subklasse, die den Gem überhaupt sockeln kann; allgemeine Gems nutzen nur Dinge, die jede Klasse hat (Attack, Block, Gegner-Status, Vanish). Damit nie ein Bonus ohne Wirkung (Regel 13).
- Doppelungen vermieden: gleiche Belohnung (z. B. Block) nur bei unterschiedlichen Auslösern (Kampfstart, Frozen, Kill, Resonanz, 0 Corruption, Verbündeter unter 50 %).

## 4. Darstellung

- **Statussymbol am Helden** (Regel 11): ein gemeinsames Symbol „Prismatic“ (Regenbogen-Edelstein, `prismGemShape`), Zahl = Anzahl aktiver Prismatic-Boni. Tooltip: eine Zeile pro Gem, z. B. „Holy ×2: Fight start: gain 6 Thorns.“ Kein Buff, nicht entfernbar (wie `LOCKED_BUFFS`, Tooltip-Zusatz „Unremovable“).
- Kampfstart-Effekte zeigen sich über den normalen Status (Thorns, Momentum, Depth …), kein Schwebetext. Heilung/Block bei Ereignissen nutzt die normalen Heil-/Block-Zahlen.
- **Gem-Tooltip** (`pz-tip`): neue Zeile unter der Wirkung, z. B. „Prismatic: while in your deck, Fight start: gain 3 Thorns.“ Lucky bekommt dieselbe Form („Prismatic: while in your deck, max Luck is 6.“) statt des Zusatzes im `fx`-Text.

## Notiz für den Umsetzer

- Hilfsfunktion `prismDeckN(h, type)` = Zahl der Karten in `h.deck` mit Prismatic-Gem (`tier >= 6`, kein `rune`) dieses Typs, gedeckelt laut Tabelle. Lucky nutzt heute eigene Logik (`thLuckMax`, `ev2/c30/lucky.js:29`), beim Umbau auf die Hilfsfunktion umstellen.
- Fleeting-Prismatic: Lucky zählt heute auch flüchtig (Test `maxFleeting` = 6, praktisch egal wegen `noFleet`). Für andere Gems festlegen (siehe Fragen).
- Neue Logik als Modul `ev2/c30/prismdeck.js`, eingehängt in `c30.py`. Neue Status-Einträge + `GLOSS_STATUS` + Kartenbild/Icon; neue Buffs in Projekt-Dok `buffs-mehrfach.md` eintragen.
- Fehler F1 vor dem Deck-Bonus für Pressure beheben (nicht Teil dieses Entwurfs).
- Alle Varianten testen: 1, 2, 3, 4 Kopien (Deckel), Gem entfernt (Bonus weg), Karte entfernt/verwandelt, Respec.
- Bild für den Nutzer: `/tmp/prism_gems.png`.

## Offene Fragen

1. Zählt ein **Fleeting** Prismatic-Gem für den Deck-Bonus (bis er verschwindet)?
2. Stapeldeckel 3 Kopien (Prozent/Zähler 2) in Ordnung, oder lieber gar kein Stapeln (wie Lucky)?
3. Lucky: bei 2 Kopien max Luck 7, oder bleibt 6 der Deckel (Vorschlag: bleibt 6)?
4. Fence „Shop −10 %“: gilt auch für Kartenentfernen/Upgrade im Shop?
5. Pyre „Burn ticks +1“: auch auf Burn von Mitspielern (Vorschlag: ja, ist Gegner-Eigenschaft) oder nur eigener Burn?
6. Reverie und Ice Armor: Wert von 1 Reverie / 3 Ice Armor zu Kampfbeginn bitte mit Sim prüfen (Status-Bedeutung nicht im Detail nachgeschlagen).
7. Celestial-Regel 10a: Dawn-HoT zu Kampfbeginn ist unbedingt, deshalb keine Wrath-Umwandlung. Einverstanden?
