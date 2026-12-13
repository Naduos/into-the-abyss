# Entwurf: Gladiator-Bulwark-Karten (13.12.2026)

Nutzerauftrag: 2 Gladiator-Karten mit Bulwark 50 % (Rare, Block-Karte, ein Zug) und Bulwark 100 % (Legendary, Power).
Status: **nur Entwurf**, Einbau erst nach OK des Nutzers.

Bilder (echter Renderer, Platzhalter nur auf privater Kopie `/tmp/gladbwk/game.html`):
- `/tmp/gladbwk/cards.png` – beide Karten, je normal / Upgrade / Foil / Foil+Upgrade
- `/tmp/gladbwk/arts.png` – Bildentwürfe groß (SVG-Quelle: `/tmp/gladbwk/arts.py`, Render-Skript `/tmp/gladbwk/render.py`)

## Einordnung Gladiator (Code-Stand)
- Gladiator = Subklasse der Überklasse **Knight** (`SPECS.knight`, Spec-Key `gladiator`), nicht Brawler.
- Passiv **Counterstrike** (`gcounter`): am Rundenende werden 50 % des ungenutzten Blocks Bonusschaden für den ersten Angriff im nächsten Zug. Läuft in `plCounter`, **vor** dem Block-Verfall. Bulwark (Gem) merkt sich in einer Hülle um `plCounter` den Behaltwert → Counterstrike und Bulwark nutzen denselben Restblock doppelt (gewollte Synergie).
- Block-Skalierer, die mit behaltenem Block wachsen: Shieldstrike (100/125 %, verbraucht 50 %), Shield Explosion, Aegis Cataclysm (verbrauchen alles), **Shieldstrike Barrage** (Epic, 100/125 % AoE, verbraucht nichts), **Titan's Shieldstrike** (Legendary, 175/225 %, verbraucht nichts), **Counterhit** (Epic Power, 100/150 % des Restblocks pro Treffer), Crushing/Grand Counter (+50/75 % Block).
- Spec-Gems: Glory, Counter, Arena.
- Bestehende Rare-Block/Defensiv-Karten (2 Energie): Perfect Defense (Block, 25/32 + nächster Angriff +10, beendet Zug), Arena Dominance (Skill, 20/25 + Taunt + Energie), Battle Adaptation (Skill, wahlweise 20/26 Block). Uncommon Unshaken (Block, 2 Energie, 18/24 + bedingt 8). Common Shield Up (1 Energie, 9/13).
- Bestehende Legendaries: King of the Arena (Power 4), Undefeated (Power 4), Final Showdown, Titan's Shieldstrike, Aegis Cataclysm, The People's Champion (Block 4, 35 Block), Sudden Death. Keine Karte im Spiel lässt Block dauerhaft liegen (nur Gegner-Passiv „Thick Hide“ des Spirit Bear) → kein Doppel.

---

## Karte 1: Testudo

- Key: `gtestudo`
- **Subklasse: Gladiator** (Knight)
- Seltenheit: Rare
- Kosten: 2
- Typ: Block (blau), Self only

| Variante | Text |
|---|---|
| Normal | Gain 18 Block.<br>Gain 50% Bulwark. |
| Upgrade | Gain 24 Block.<br>Gain 50% Bulwark. |
| Foil | Gain 27 Block.<br>Gain 75% Bulwark. |
| Foil+Upgrade | Gain 36 Block.<br>Gain 75% Bulwark. |

(Zeile „Self only“ kommt automatisch.)

**Balance:**
- Vergleich: 2× Shield Up (Common) = 18 Block für 2 Energie; Unshaken (Uncommon) 18 + bedingt 8. Bulwark 50 % entspricht dem Epic-Bulwark-Gem und bringt beim Gladiator realistisch etwa +5 bis +12 Block im nächsten Zug (wirkt auf den **gesamten** Restblock, nicht nur auf den Kartenblock). Zusammen liegt die Karte bei etwa 23 bis 30 Block-Wert, also auf Höhe von Perfect Defense (25, aber mit „End your turn“) und Battle Adaptation (20). Passt zum Median.
- Upgrade nur Block (+6, Gladiator-üblich), die Prozentzahl bleibt das Erkennungsmerkmal „50 %“.
- Foil: +50 % auf alles → 27 Block und **75 %** Bulwark (Prozent durch Foil unter 100 %, keine Schwelle betroffen). Foil+Upgrade 36 / 75 %: stark, aber typisch für Foil+Upgrade im Spätspiel.
- Auffälligkeit: keine. Falls zu schwach: 20/26 Block.

**Mehrfachspielen (Regel 10):** Vorschlag: Bulwark **von Karten addiert sich** (2× Testudo im selben Zug = 100 %, max 100), Bulwark von Gems bleibt „höchster Wert gilt“. Am Ende zählt der höhere der beiden Werte: `eff = min(100, max(gemHöchster, kartenSumme))`. Reihenfolge egal, deterministisch. Alternative: auch für Karten „höchster Wert gilt“ (dann bringt die 2. Kopie nur ihren Block) → siehe offene Fragen.

**Edelsteine:**
- **Bulwark-Gem: nicht sockelbar** (`canSocket` → „Already has Bulwark“). Begründung: Rare 40 / Epic 50 % wären wirkungslos, Legendary 60 / Prismatic 70 % fast wirkungslos (Regel 13). Alternative (aufwendiger): Gem hebt Bulwark der Karte um +10/+15/+20/+25 Punkte (max 100).
- Wirken normal: Value (+Block), Protection (+8 Block), Glory (+Block), Knowledge, Infinite, Energy, Haste, Retain, Foil-Gem (→ 75 %), Warding, Second Wind, Stoneskin, Finale, Counter (Gladiator).
- Blood Pact / Opener / Gamble: wirken **nur auf den Block**, nicht auf die Prozentzahl (Prozent skaliert nur durch Foil, damit nie über 100 % und keine Zufallsprozente).
- Radius: die 2 zusätzlichen Helden bekommen Block **und** 50 % Bulwark (gleiche Regel wie beim Bulwark-Gem: jeder, der durch die Karte Block erhält).
- Thousand Cuts: Block 2×, Bulwark nach der Additionsregel 2× 50 = 100 % (falls Addieren gewählt) – ok, da Cuts +1 Kosten und Vanish.

**Status/Tooltip:** derselbe Status `gmBwk` (Anzeige „50%“, Icon `bulwarkIcon`). Intern getrennt zählen (`h.bwkCard` Summe aus Karten, `status.gmBwk` zeigt den effektiven Wert). Tooltip bleibt „Bulwark: you keep X% of your Block at the start of your next turn.“

**Bild:** drei rote römische Scuta mit goldenem Rand und Buckel als Schildwall, darüber ein blauer Bogenpfeil, der zurück auf die Schilde zeigt (Block wird mitgenommen). Dunkelblauer Grund, dunkle Kontur, ein dezenter Glanzstrich.

---

## Karte 2: Unbreachable

- Key: `gunbreach`
- **Subklasse: Gladiator** (Knight)
- Seltenheit: Legendary
- Kosten: 3
- Typ: Power (gelb), `buff:{key:'gBwkPerm', n:30}`

| Variante | Text |
|---|---|
| Normal | Until the end of the fight:<br>Gain 100% Bulwark.<br>Keep at most 30 Block.<br>Vanish |
| Upgrade | … Keep at most 40 Block. |
| Foil | … Keep at most 45 Block. |
| Foil+Upgrade | … Keep at most 60 Block. |

(„Until the end of the fight:“ und „Vanish“ kommen automatisch.)

**Balance:**
- 100 % ohne Obergrenze ist beim Gladiator kaputt: Titan's Shieldstrike (225 %, verbraucht nichts), Shieldstrike Barrage und Counterhit skalieren mit dem Block, der dann jede Runde weiterwächst; Counterstrike gibt zusätzlich jede Runde 50 % des Restblocks als Schaden. Daher **Obergrenze** für den behaltenen Block.
- Wert: Nach 1 bis 2 Zügen startet der Gladiator jeden Zug mit bis zu 30 Block (ca. 3 Energie Block-Karten), sofern er so viel übrig hatte. Realistisch +10 bis +25 Block pro Zug plus Counterstrike-Synergie. Vergleich Legendary-Powers: Heart of the Forest (5 Energie, 5 Heilung + 5 Block für ALLE), Kinetic Bulwark (3), King of the Arena (4). → Legendary-würdig, mit Obergrenze aber nicht endlos.
- Kosten 3 (unter King of the Arena), weil die Karte erst nach einem Aufbau-Zug wirkt.
- Upgrade: Obergrenze +10. Foil: +50 % auf die Obergrenze (45 / 60). Die Obergrenze ist eine **Stärke** (wie „max 30%“ bei Wasting Sickness), keine Bedingungs-Schwelle → Foil darf sie erhöhen. Alle 4 Varianten unterscheiden sich.
- Auffälligkeit: **eher stark** zusammen mit Titan's Shieldstrike (bei Obergrenze 60: 135 Schaden ohne Block-Einsatz). Bewusst so gelassen (zwei Legendaries), Balance-Sim empfohlen.

**Mehrfachspielen (Regel 10):** Obergrenzen **addieren sich** (2× normal = höchstens 60 Block behalten). Statuszahl = Summe. Kein Schalter-Text nötig, stapelt spürbar.

**Zusammenspiel mit Bulwark aus Gems/Testudo:** Es zählt der größere behaltene Betrag: `keep = max(floor(Block × pct / 100), min(Block, Obergrenze))`. Beispiel: 100 Block, Obergrenze 30, Testudo 50 % → 50 behalten. So bleiben Testudo und Bulwark-Gems auch mit Unbreachable nützlich (bei sehr viel Block).

**Edelsteine (Power):**
- Wirken: Knowledge, Infinite, Energy, Haste, Retain, Foil-Gem (Obergrenze +50 %), Overture (Power, sehr passend), Protection/Warding/Second Wind/Stoneskin (Sofortwirkung beim Ausspielen), Finale, Counter.
- Bolster (+55 %) / Equilibrium (+40 %) / Blood Pact (+30 %) / Opener (+25 %): erhöhen die **Obergrenze** (aufrunden). Gamble: Obergrenze einmal beim Ausspielen 65–165 %.
- Value / Glory: Obergrenze +Wert (wie ein Block-Wert).
- Thousand Cuts: wirkt 2× → Obergrenzen addieren sich (wie 2 Kopien), +1 Kosten.
- Radius: Vorschlag **wirkt** (2 Verbündete erhalten den Status mit derselben Obergrenze), siehe offene Fragen. Sonst nicht sockelbar.
- Bulwark-Gem: ist ohnehin nur für Block-Karten.

**Status/Tooltip:** eigener Stapel-Status `gBwkPerm` (Zahl = Obergrenze), Icon = Bulwark-Icon mit kleinem Schloss (eigene Variante, damit nicht mit dem 1-Zug-Status `gmBwk` verwechselbar), Label „Bulwark“. Tooltip: „Bulwark (until the end of the fight): at the start of your turn you keep all your Block, up to X.“ Gehört in `BUFF_LEVEL_KEYS`? Nein, Zahl addiert sich direkt (Wirkung × `bcp()` nicht nötig, da Summenwert). In `into-the-abyss/buffs-mehrfach.md` eintragen (Obergrenzen addieren sich).

**Bild:** Kolosseumsbögen (Sandstein) mit goldenem Lorbeerkranz oben, davor ein großer stahlblauer Turmschild mit blauem Vorhängeschloss (Block ist „eingeschlossen“). Dunkle Kontur, dezenter Glanzstrich.

---

## Notiz für den Umsetzer
- **Hover-Keyword:** Die Karten nutzen „Bulwark“ als allgemeines Keyword. Der vorhandene Glossar-Eintrag heißt „Bulwark (gem)“ und erklärt nur den Gem. Vorschlag: neuer allgemeiner Eintrag `GLOSS_STATUS` „Bulwark“ („At the start of your next turn, keep X% of your Block instead of losing all of it.“) + `KW_TERMS['Bulwark']`; Gem-Eintrag bleibt für den Gem. Achtung: interner Gegner-Status `bulwark` (Schadensabzug) heißt in der Schadensvorschau ebenfalls „Bulwark“ – Keyword-Zuordnung prüfen.
- **Hooks:** alles in einem neuen Modul `ev2/c30/glad_bulwark.js` **nach** `gem_bulwark.js` einhängen:
  - Testudo: `ax:{c3:'gtestudo', gBwk:50}`, `FOIL_FIELDS.ax.push('gBwk')`; nach dem Ausspielen `h.bwkCard = min(100, (h.bwkCard||0) + pct)`, `status.gmBwk = max(gem, bwkCard)`; bei Radius auch die Empfänger. Gem-Hülle in `playCardInner` muss mit `max(status.gmBwk, gemwert)` weiter funktionieren und `bwkCard` nicht überschreiben.
  - Unbreachable: `ax:{c3:'gunbreach', gBwkCap:30}`, `up:{ax:{gBwkCap:10}}`, `FOIL_FIELDS.ax.push('gBwkCap')`, beim Ausspielen `status.gBwkPerm += cap`.
  - `plCounter`-Hülle von gem_bulwark.js erweitern bzw. danach umhüllen: `h.gmBwkKeep = max(floor(block*pct/100), min(block, status.gBwkPerm||0))`; `bwkCard` dort zurücksetzen. Wiederaufschlag in `krTurnStart` ist schon vorhanden (Schwebetext „+X Block“ dort ist ok, echtes Ereignis; bei Unbreachable jeden Zug → evtl. nur Shield-Effekt ohne Schwebetext, Regel 11).
  - `krFightStart`: `bwkCard` und `gBwkPerm` löschen.
  - `canSocket`: Bulwark-Gem auf `gtestudo` → „Already has Bulwark“.
  - `PUNCH_DEAD_GEMS`/Gem-Beschreibungen für Bolster/Value usw. auf der Power prüfen (Regel 13: keine Gems ohne Wirkung zulassen).
- Koop-Determinismus: alle Werte beim Ausspielen bzw. in `plCounter` berechnet, kein Zufall außer Gamble (seeded RNG verwenden).
- Testen: alle 4 Varianten, mit/ohne Bulwark-Gem auf anderer Karte, 2× Testudo, 2× Unbreachable, Unbreachable + Titan's Shieldstrike (Balance-Sim).
- Neues Statussymbol `gBwkPerm` (Bulwark-Icon mit Schloss) mit `tests/stfit_measure.py` auf die Status-Kachel prüfen (Regel 11b), Korrektur über `ST_FIT`.
- Kartenbilder aus `/tmp/gladbwk/arts.py` übernehmen (Keys `gtestudo`, `gunbreach`), Artguard prüfen.

## Offene Fragen an den Nutzer
1. Testudo mehrfach: Soll Bulwark von Karten **addieren** (2 Kopien = 100 % für einen Zug) oder wie beim Gem „höchster Wert gilt“?
2. Unbreachable mit **Obergrenze** (30/40/45/60) einverstanden? Alternativen: ohne Obergrenze, dafür Kosten 4 und Shieldstrike-Karten verbrauchen mehr; oder Obergrenze = Prozent der max HP.
3. Bulwark-Gem auf Testudo: nicht sockelbar (Vorschlag) oder Gem erhöht die 50 % um +10…+25 Punkte?
4. Radius-Gem auf Unbreachable: Verbündete bekommen den Dauer-Bulwark mit (Koop-stark) oder nicht sockelbar?
5. Testudo 18/24 Block ok, oder lieber etwas höher (20/26)?
