# Metaprogression (Talentbaum) – Einbauplan

Stand 20.12., erarbeitet im Fork-Chat mit dem Nutzer. Weiterplanung im Hauptchat.
- Entwurf, interaktiv: Artefakt „Talentbaum Entwurf“ (https://claude.ai/artifact/MZeCEku1GD1mwMb4Znbf38). Quelle: `docs/entwuerfe/talentbaum/index.html`.
- Baumdaten maschinenlesbar: `docs/entwuerfe/talentbaum/treedata.json` (nodes mit id/x/y/kind/cost/name/desc, edges, classes = Subklassen-Boni).
- Verlauf der Entwürfe: `docs/entwuerfe/metaprogression.md`.
- Bild: `bilder/meta/talentbaum_subklassen.png`.

## 1. Grundsystem (Vorgaben des Nutzers)
- **Konto-XP:** gelten für das ganze Konto. Jedes Konto-Level gibt 1 Punkt, höchstens **25 Punkte**.
- **Punkte je Subklasse:** Jede der 24 Subklassen hat ihren eigenen Baum und darf alle Konto-Punkte frei verteilen. Der Baum ist für alle gleich, nur die 4 Klassenknoten unterscheiden sich je Subklasse.
- **Größe:** Im Baum stecken 109 Punkte. Man kann also nie alles nehmen.
- **XP pro Run** = Score / Teiler (`lbscore.js`). Hard, Nightmare und Modifikatoren geben damit automatisch mehr.
  - Niederlage: XP halbiert.
  - Kein neuer Knopf (Nutzer 20.12.): Die bestehende Wahl nach dem Biom-Boss („End the Run“ statt tiefer gehen, Aktion 'deeper') beendet den Run freiwillig mit voller XP.
- **Achievements geben XP:** leicht 1×, mittel 2×, schwer 3× eine Grundmenge, „nicht abartig viel“. Die XP stehen bei der Belohnung im Achievement-Fenster.
- **Level-Kurve:** steigend, Level 25 nach etwa 40–60 Runs (Nutzer 20.12.: passt). Dabei einrechnen, dass Hard/Nightmare/Modifikatoren mehr XP geben und Achievements zusätzlich XP bringen: auch ein Spieler, der viel Hard spielt und Achievements sammelt, soll nicht viel schneller als ~40 Runs ans Ziel kommen. Teiler und Kurve per Sim festlegen.
- **Rückwirkend (Nutzer 20.12.: ja):** Bestehende Spielstände bekommen beim ersten Start die XP für bereits erreichte Achievements (und, falls Daten vorhanden, für frühere Runs aus der Rangliste/Statistik).
- **Endloses Leveln (Nutzer 20.12.):** Leveln ist endlos, Talentpunkte nur bis Level 25 (`metaPoints = min(25, lvl)`). Ab Level 25 steigt die XP-Kurve stark an (`metaXpStep`). Level über 25 geben keine Punkte, später kosmetische Belohnungen (Platzhalter `META_COSMETIC_LVL`).
- **Level-Achievements (General, ohne XP, fest Level 5/15/25):** Novice Delver (5), Seasoned Delver (15), Abyss-Touched (25). Der Name „First Steps“ ist schon vergeben (Win your first fight), daher „Novice Delver“.
- **Später, gemerkt:** Kosmetik als Belohnung bei bestimmten Leveln (Kartenrücken, Avatar-Rahmen).

- **XP-Kurve (Nutzer 20.12.):** Stufe n→n+1 kostet 51 + 16·n XP, aufgerundet auf glatte Zehner (60, 70, 90 … 440), Level 25 bei 6200 XP (frühe Level leichter); danach deutlich steiler, endlos, keine Punkte über 25. Run-XP = Score / 75, Tod halbiert. Achievements 10 / 25 / 50 XP (Level-Achievements ohne XP).
- **Frühes „End the Run“ (Nutzer 20.12.):** Beenden nach einem Biom-Boss vor Raum 40 gibt volle XP, aber ohne Sieg-Bonus im Score. So lohnt tiefer gehen weiter (Tod am nächsten Boss gibt mehr als frühes Beenden). Voller Sieg ab Raum 40 mit Bonus.

## 2. Designregeln des Baums (vom Nutzer festgelegt)
- **Fünf Bereiche:** Vitality (oben, geteilt in Leben links und Block rechts, je ein Keystone), Strength, Fortune, Craft, Support. Der Bereich „Craft“ heißt im Spiel **Artifice** (Nutzer 20.12.); intern bleiben die Knoten-IDs (C…).
- **Knotenarten:** klein = 1 Punkt, Notable/Klasse/Junction = 2, Keystone = 3.
- **Kleine Knoten geben minimale Boni** (z. B. +1 max HP) und führen zu den größeren hin.
- **Zwischen zwei mittleren oder großen Knoten liegt immer ein kleiner.**
- **Keystones liegen weit außen,** mit nur einem Zugang.
- **Zwischen je zwei Nachbarbereichen liegt eine Junction** (mittlerer Knoten).
- **Keine „erstes Mal pro Kampf“-Boni.** Ausnahmen:
  - Runde 1: +1 Karte, +1 Energie oder Block.
  - Ausdrücklich vom Nutzer gewünschte Ausnahme: Barbarian-Vitality „einmal pro Kampf“.
- **Flat-Boni nach Gem-Regel:** Es gibt nur einen Knoten je Art, Sharpen für Schaden, Bulwark für Block, Soothe für Heilung. Jeder gibt +1 pro Treffer bzw. je Ziel, bei Einzeltreffer bzw. einzelnem Helden +2. Mehr gibt es nicht.
- **Reforge-Knoten** sind immer mittlere Knoten.
- **Card Remove** passiert nach dem Kampf, nicht im Shop. Kosten: `removeCost`, 50 Gold + 25 für jedes frühere Remove.

## 3. Knoten (alle gleich für jede Subklasse)
| id | Bereich | Name | Art | Kosten | Wirkung |
|---|---|---|---|---|---|
| `V1` | Vitality | +1 Max HP | klein | 1 | +1 max HP. |
| `VH1` | Vitality (Leben) | +1 Max HP | klein | 1 | +1 max HP. |
| `VB1` | Vitality (Block) | Brace | klein | 1 | Runde 1 jedes Kampfes: +2 Block. |
| `VC` | Vitality | Class | Klasse | 2 | Subklassen-Bonus (Tabelle unten) |
| `VHN` | Vitality (Leben) | Toughness | Notable | 2 | +4 max HP. |
| `VH2` | Vitality (Leben) | +1 Max HP | klein | 1 | +1 max HP. |
| `VHN2` | Vitality (Leben) | Vigor | Notable | 2 | Rasten am Lagerfeuer heilt 10 % mehr. |
| `VH3` | Vitality (Leben) | +1 Max HP | klein | 1 | +1 max HP. |
| `VHK` | Vitality (Leben) | Hardy | Keystone | 3 | Zu Beginn jedes Bioms: +3 max HP für den Rest des Runs. |
| `VBN` | Vitality (Block) | Drilled | Notable | 2 | Beim Run-Start wird 1 zufällige Block-Karte im Startdeck aufgewertet. |
| `VB2` | Vitality (Block) | Brace | klein | 1 | Runde 1 jedes Kampfes: +2 Block. |
| `VBN2` | Vitality (Block) | Bulwark | Notable | 2 | Block-Karten geben +1 Block je Ziel. Block auf einen einzelnen Helden: +2 (wie bei Gems). |
| `VB3` | Vitality (Block) | Brace | klein | 1 | Runde 1 jedes Kampfes: +1 Block. |
| `VBK` | Vitality (Block) | Steadfast | Keystone | 3 | Am Ende des Zuges bleiben bis zu 5 Block erhalten. |
| `M1` | Strength | Bloodletting | klein | 1 | Tötet der Held einen Gegner, heilt er 1 HP. |
| `M2L` | Strength | +1 Max HP | klein | 1 | +1 max HP. |
| `M2R` | Strength | +1 Max HP | klein | 1 | +1 max HP. |
| `MNL` | Strength | Sharpen | Notable | 2 | Angriffe machen +1 Schaden pro Treffer. Einzeltreffer-Angriffe: +2 (wie bei Gems). |
| `MM3` | Strength | Battle-Tested | Notable | 2 | Beim Run-Start wird 1 zufällige Attack im Startdeck aufgewertet. |
| `MCR` | Strength | Class | Klasse | 2 | Subklassen-Bonus (Tabelle unten) |
| `M4` | Strength | +1 Max HP | klein | 1 | +1 max HP. |
| `MN2` | Strength | Executioner | Notable | 2 | Gegner unter 25 % HP bekommen von Angriffen +1 Schaden pro Treffer, bei Einzeltreffern +2. |
| `M5` | Strength | +1 Max HP | klein | 1 | +1 max HP. |
| `MK` | Strength | Ambush | Keystone | 3 | Runde 1 jedes Kampfes: +1 Energie. |
| `F1` | Fortune | +10 Gold | klein | 1 | +10 Startgold. |
| `F2L` | Fortune | +10 Gold | klein | 1 | +10 Startgold. |
| `F2R` | Fortune | Bounty | klein | 1 | +5 Gold nach jedem Elite-Kampf. |
| `FNL` | Fortune | Prospector | Notable | 2 | Einmal pro Biom: Der nächste gefundene Gem ist eine Stufe höher. |
| `FM3` | Fortune | Keen Eye | Notable | 2 | Je Kartenbelohnung 5 %: eine Karte wird zu einer Karte der nächsten Seltenheit, mit Animation (Nutzer 01.01.2027). |
| `FCR` | Fortune | Gem Sense | Notable | 2 | Jeder erhaltene Gem: 10 % Chance auf eine Stufe höher, höchstens Legendary, mit Animation (Nutzer 01.01.2027). |
| `F4` | Fortune | +10 Gold | klein | 1 | +10 Startgold. |
| `FN2` | Fortune | Haggler | Notable | 2 | Alle Shop-Preise −20 % (Nutzer 01.01.2027). |
| `F5` | Fortune | +10 Gold | klein | 1 | +10 Startgold. |
| `FK` | Fortune | Spoils of War | Keystone | 3 | Das erste Elite jedes Bioms gibt zusätzlich 1 Gem, mindestens Rare (Epic und Legendary wie beim normalen Elite-Drop; Nutzer 01.01.2027). |
| `C1` | Craft | Cheap Remove | klein | 1 | Card Remove nach dem Kampf kostet 5 Gold weniger. |
| `C2L` | Craft | +1 Reroll | klein | 1 | Einmal mehr pro Run: eine Kartenbelohnung neu würfeln. |
| `C2R` | Craft | +1 Reroll | klein | 1 | Einmal mehr pro Run: eine Kartenbelohnung neu würfeln. |
| `CNL` | Craft | Thrift | Notable | 2 | Jedes weitere Card Remove wird nur 15 statt 25 Gold teurer. |
| `CM3` | Craft | Reforge | Notable | 2 | Beim Run-Start: 1 Startkarte transformieren (Auswahl 1 aus 3, höchstens Uncommon). |
| `CCR` | Craft | Class | Klasse | 2 | Gleich für alle: 1 Startkarte bekommt einen passenden Uncommon-Gem. |
| `C4` | Craft | Cheap Remove | klein | 1 | Card Remove nach dem Kampf kostet 5 Gold weniger. |
| `CN2` | Craft | Greater Reforge | Notable | 2 | Beim Run-Start: 2 weitere Startkarten transformieren, gleiche Regeln wie Reforge. |
| `C5` | Craft | +1 Reroll | klein | 1 | Einmal mehr pro Run: eine Kartenbelohnung neu würfeln. |
| `CK` | Craft | Purge | Keystone | 3 | 1 kostenloses Card Remove pro Biom. |
| `CCF` | Craft | Cleansing Fire | Notable | 2 | Am Lagerfeuer gibt es zusätzlich den Knopf „Remove a card“ (statt Rasten oder Upgrade). |
| `S1` | Support | +1 Max HP | klein | 1 | +1 max HP. |
| `S2L` | Support | +1 Max HP | klein | 1 | +1 max HP. |
| `S2R` | Support | +1 Max HP | klein | 1 | +1 max HP. |
| `SNL` | Support | Campfire Tales | Notable | 2 | Rastet der Held am Lagerfeuer, heilen auch alle anderen Helden 10 %. |
| `SM3` | Support | Practiced | Notable | 2 | Beim Run-Start wird 1 zufällige Skill im Startdeck aufgewertet. |
| `SCR` | Support | Class | Klasse | 2 | Subklassen-Bonus (Tabelle unten) |
| `S4` | Support | +1 Max HP | klein | 1 | +1 max HP. |
| `SN2` | Support | Soothe | Notable | 2 | Heilungen geben +1 HP je Ziel. Heilung auf einen einzelnen Helden: +2 (wie bei Gems). |
| `S5` | Support | +1 Max HP | klein | 1 | +1 max HP. |
| `SK` | Support | Overflow | Keystone | 3 | Überheilung auf einen Helden wird zu Block (höchstens 5 pro Zug). |
| `JVMa` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JVM` | Junction | Vanguard | Junction | 2 | Tötet der Held einen Gegner, bekommt er 2 Block. |
| `JVMb` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JMFa` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JMF` | Junction | Plunder | Junction | 2 | +15 Gold nach jedem Elite-Kampf. |
| `JMFb` | Junction | +5 Gold | klein | 1 | +5 Startgold. |
| `JFCa` | Junction | +5 Gold | klein | 1 | +5 Startgold. |
| `JFC` | Junction | Layaway | Junction | 2 | Im Shop eine Karte oder einen Gem einfrieren: Sie erscheint im nächsten Shop wieder. |
| `JFCb` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JCSa` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JCS` | Junction | Second Wind | Junction | 2 | Wertet der Held am Lagerfeuer eine Karte auf, heilt er zusätzlich 8 HP. |
| `JCSb` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JSVa` | Junction | +1 Max HP | klein | 1 | +1 max HP. |
| `JSV` | Junction | Lifebond | Junction | 2 | +3 max HP. Heilung, die der Held bekommt, +1. |
| `JSVb` | Junction | +1 Max HP | klein | 1 | +1 max HP. |

Verbindungen stehen in `treedata.json` (`edges`). Startknoten ist `start`.

## 4. Klassenknoten je Subklasse
- **Craft/Support** (`CCR`): für alle gleich, 1 Startkarte bekommt beim Run-Start einen passenden Uncommon-Gem. „Passend“ heißt: ein Gem, der auf der Karte wirkt (Regel 13), bevorzugt aus `SPEC_GEMS` der Subklasse.
- **Vitality** (`VC`): defensiv für den eigenen Helden.
- **Strength/Fortune** (`MCR`): offensiv.
- **Support/Vitality** (`SCR`): schützt bzw. stärkt andere Helden.

| Klasse | Subklasse | Vitality (VC) | Offensiv (MCR) | Support/Vitality (SCR) |
|---|---|---|---|---|
| Knight | Thornwarden | Blockt der Thornwarden einen Angriff vollständig, heilt er 1 HP. | +1 Thorns pro Runde. | Gibt der Thornwarden einem Helden Block, heilt dieser Held 1 HP. |
| Knight | Barbarian | Bringt ein Gegnerangriff den Barbarian unter 25 % HP, bekommt er 5 Block (einmal pro Kampf). | Unter 50 % HP: Angriffe +1 Schaden mehr, unter 25 % HP +2. | Seine Skill-Heilkarten heilen ihn um 1 mehr, unter 50 % HP um 2, unter 25 % HP um 3. |
| Knight | Gladiator | Am Ende jeder Runde bleiben 2 Block erhalten. | Bonusschaden aus seinem Passiv +2. | Block-Karten des Gladiators auf andere Helden geben +1 Block. |
| Mage | Elemental Mage | Spielt der Mage alle 3 Elemente in einem Zug: +3 Block. | Fire-Karten geben 1 Burn mehr, Lightning-Karten machen +1 Schaden. | Ice-Karten geben 1 Ice-Stack mehr. |
| Mage | Druid | Wechselt der Druide den Spirit: +2 Block. | Wolf-Spirit: +1 Schaden mehr gegen Weak-Gegner. Spider-Spirit-Karte: +1 Poison. | Bear-Spirit: Jeder Held ignoriert 4 statt 3 Schaden pro Runde. Deer-Spirit: Heilung auf Helden unter 50 % HP +1. |
| Mage | Celestial Mage | Heilt der Celestial sich selbst, entfernt das zusätzlich 1 Stack eines Debuffs. | Wrath: +60 % statt +50 % Schaden. | Heilungen (auch Heilung über Zeit) auf Helden unter 50 % HP +1, unter 25 % HP +2. |
| Assassin | Thief | Runde 1: +1 Block je 50 Gold (höchstens 5). | +5 Gold nach jedem Kampf. | Klaut der Thief einen Buff, klaut er wenn möglich auch 5 Block vom selben Gegner. |
| Assassin | Nightblade | Tötet der Nightblade einen Gegner, heilt er 5 HP. | Angriffe aus Invisible: +3 Schaden. | Tötet der Nightblade einen Gegner, zieht der Held mit den wenigsten Handkarten 1 Karte (bei Gleichstand zufällig). |
| Assassin | Plaguedoctor | Poison auf dem Plaguedoctor macht 1 Schaden weniger. | Karten, die Poison geben, geben 1 Poison mehr. Karten, die Virulence geben, geben 1 Virulence mehr. | Poison auf anderen Helden macht 1 Schaden weniger (mindestens 1). |
| Ranger | Deadeye | Cover-Karten geben 1 Cover mehr. | Marks: Gegner nehmen bis zu 35 % statt 30 % mehr Schaden (bei 35 Marks). | Gegner mit 10+ Marks machen 1 Schaden weniger pro Treffer. |
| Ranger | Stormweaver | Spark Arrows geben dem Stormweaver 1 Block. | Spark Arrows: +1 Schaden und +1 Thundercloud. | Jede 3. Karte pro Zug gibt dem Helden mit den wenigsten HP 1 Block. |
| Ranger | Rift Architect | Block-Karten mit Rune geben +1 Block. | Karten mit Rune: +1 Schaden pro Treffer. | Rune Forge heilt alle Helden um 1. |
| Brawler | Knockout Champion | Counter Punch heilt 15 % statt 10 % des Schadens. | Counter Punch +3 Schaden. | Feuert der Counter Punch, bekommen alle anderen Helden 3 Block. |
| Brawler | Drunk Kung Fu Master | Jeder 5. Treffer pro Zug gibt ihr 2 Block. | Angriffe +1 Schaden gegen Gegner, die in diesem Zug schon getroffen wurden. | Jeder 5. Treffer pro Zug gibt dem Helden mit den wenigsten HP 2 Block. |
| Brawler | Street Fighter at Night | Bekommt er Payback-Stacks, bekommt er auch 1 Block pro Stack (höchstens 5). | Finisher +4 Schaden. | Beim Einlösen von Deserves a Beating bekommen alle Helden 60 % statt 50 % als Block. |
| Soulbinder | Chainweaver | Schließt ein Soulbind ab: +2 Block. | Schließt ein Soulbind ab: +1 Strength. | Soul Mend heilt 3 statt 2. |
| Soulbinder | Runebinder | Imprints, die Block verbessern, verbessern ihn um 1 mehr. | Edge gibt +1 Schaden mehr. | Imprints, die Heilung verbessern, verbessern sie um 1 mehr. |
| Soulbinder | Soulforger | Kampfbeginn: 10 Block in Runde 1 und 5 vorbereiteter Block für Runde 2 (Nutzer 01.01.2027). | Karten mit Prepare: +2 Schaden. | In Danger: +4 statt +3 Block. |
| Eldritch | Cthulhu's Acolyte | Bekommt er Corrupted Mind, erhält er 5 Block. | Ab 50 Corruption: +1 Schaden pro Treffer, ab 100 Corruption +2. | Bei jeder Transformation heilt er sich um 5. |
| Eldritch | Cthulhu's Dreamweaver | Löst ein Gegner Nightmare aus, bekommt der Dreamweaver 4 Block. | Nightmare macht 3 Schaden mehr. | Gegner mit 4+ Dream machen 1 Schaden weniger pro Treffer. |
| Eldritch | Cthulhu's Tidecaller | Guardian-Servants geben dem Tidecaller 2 Block mehr. | Startet jeden Kampf mit 4 statt 3 Depth. | Healer-Servants heilen +1. |
| Singer | Melody | Lament gibt allen Helden 5 statt 4 Block. | Cue gibt zusätzlich 1 Strength. | Melancholy entfernt 2 statt 1 Debuff-Stack. |
| Singer | Diss Rapper | Löst Shutdown aus: Der Diss Rapper bekommt 5 Block. | Tumult: Jeder Treffer macht 5 statt 4 Schaden. | Ovation: Block in Höhe von 35 % statt 30 % des fehlenden HP. |
| Singer | Pop Idol | Ungeblockte Treffer kosten nur 3 statt 4 Cheer. | Jeder Kampf startet mit 2 Cheer. | Runde 1: Der Verbündete im Spotlight bekommt 3 Block. |

**Beim Einbau prüfen:** Existieren die Mechaniken genau so? Betroffen sind Ice-Stacks beim Elemental Mage, Cover beim Deadeye, Buff-Klauen beim Thief, Imprint-Arten beim Runebinder, Melancholy/Lament/Cue bei Melody und Thundercloud beim Stormweaver. Wo nicht, dem Nutzer eine Alternative vorschlagen, nicht still ändern.

## 5. Technik
### Modul und Daten
- Neues Modul `ev2/c30/meta.js` (+ `meta.css`), eingehängt in `ev2/c30.py`.
- Baumdaten als Konstante `META_TREE` aus `treedata.json`, nur id/Kosten/Kanten/Wirkungsschlüssel. Englische Spieltexte neu schreiben; die deutschen Texte oben sind nur die Vorlage.
- **Speicher:** `localStorage` Schlüssel `abyssMeta`, nach dem Muster von `ACH_KEY` in `achievements.js` (Version, Laden mit try/catch, verzögertes Speichern).
  - Inhalt: `{{v:1, xp, lvl, alloc:{{<specId>:[nodeIds]}}}}`.
  - XP und Level gelten für das Konto, `alloc` gilt je Subklasse.

### Koop und Determinismus (wichtig)
- Die Talente jedes Helden reisen in der Start-Aktion mit:
  - `dispatch({{t:'start', …, meta:{{<heroId>:[nodeIds]}}}})` an beiden Stellen (Koop `hostCommit` ca. Zeile 26509, Solo ca. 27599 der gebauten HTML).
  - Der Gast schickt seine Auswahl bei der Heldenwahl an den Host (wie `specs`/`spirits`).
- Alle Wirkungen lesen nur `S.meta[hero.id]`, nie `localStorage`. Sonst gibt es einen Desync.
- Zufall (Reforge-Auswahl, zufällige Upgrade-Karte, Gem-Wahl) nur über den Seed-RNG.
- XP-Vergabe ist lokal je Spieler und ändert den Spielzustand nicht.

### Hooks (Wrapper-Muster, letzte Fassung gilt, mit `tools/fn.py def` prüfen)
- **Run-Start:**
  - Max HP, Startgold, Reforge-Auswahl (1 aus 3, höchstens Uncommon), Upgrades (Battle-Tested, Drilled, Practiced), Uncommon-Gem.
  - Reroll-Zähler setzen.
- **Kampfstart / Runde 1:** Brace-Block, Ambush +1 Energie (Grenze `MAX_SAVED_ENERGY` beachten), Subklassen-Boni für Runde 1.
- **Schaden, Block, Heilung:** Sharpen, Bulwark, Soothe, Executioner nach Gem-Regel (Einzel ×2). An der Stelle einhängen, wo die Gems wirken, damit es nicht doppelt rechnet. Mehrfachtreffer und Area testen.
- **Kill:** Bloodletting (1 HP), Vanguard (2 Block).
- **Zugende:** Steadfast (bis zu 5 Block bleiben erhalten), Overflow (Überheilung wird zu Block, höchstens 5 pro Zug).
- **Biom-Start:** Hardy (+3 max HP), Prospector-Zähler, Purge (1 kostenloses Remove).
- **Elite-Sieg:** Bounty, Plunder, Spoils of War (nur das erste Elite je Biom).
- **Shop:** Haggler (−20 %, mit `dmPriceMul` verrechnen), Layaway (Karte oder Gem einfrieren, im nächsten Shop wieder da, koop-synchron).
- **Remove:**
  - `removeCost` wrappen: Cheap Remove −5 je Knoten, Thrift +15 statt +25.
  - Purge-Gutschein.
  - Cleansing Fire: neuer Knopf am Lagerfeuer, Muster wie `campGem`/`campChoice`.
- **Lagerfeuer:** Vigor (+10 % Rast-Heilung), Campfire Tales (andere Helden heilen 10 %), Second Wind (Upgrade heilt 8 HP).
- **Kartenbelohnung:** Reroll-Knopf (Zähler je Run), Keen Eye (5 % je Belohnung). Gem-Drops: Gem Sense (10 % Stufe höher).
- **Events:** Wayfarer (−25 % Schaden bei „Take damage …“).
- **Run-Ende:** Score → XP (halbiert bei Niederlage); „End the Run“ nach dem Biom-Boss zählt als freiwilliges Ende mit voller XP.
- **Achievements:** XP bei Freischaltung, Anzeige der XP im Achievement-Fenster.
- **Statussymbole:** Laufende Wirkungen bekommen ein Statussymbol (Regel 11), z. B. Steadfast, Overflow. Sie sind gesperrt (Unremovable).
- **Rangliste:** keine Änderung (Nutzer 20.12.): Runs mit Talenten werden weder gekennzeichnet noch getrennt gewertet.

### UI
- Menüpunkt **„Talents“** im Hauptmenü und ein Knopf in der Heldenwahl beim jeweiligen Helden.
- Bildschirm wie im Artefakt:
  - Baum in Spieloptik mit Subklassenwahl, Punktezähler x / verfügbar und „Reset“.
  - Tooltip mit Wirkung und Kosten.
  - Klassenknoten golden, Keystones groß, Junctions lila.
- **Klicklogik:**
  - Ein Klick auf einen erreichbaren Knoten setzt einen Punkt, deutlich sichtbar (Farbe, Leuchten, kurze Animation nur über transform/opacity) und mit Klang.
  - Ein zweiter Klick entfernt den Punkt, außer ein anderer gesetzter Knoten hängt daran (Hinweis statt Entfernen).
- Konto-Level und XP-Balken im Talent-Bildschirm und auf dem Run-Ende-Screen.

## 6. Abnahme (Pflicht, Nutzer 20.12.)
1. **Jeder Knoten einzeln auf jeder Klasse getestet:** Klappt er, tut er genau, was er soll?
   - Testskript `tests/meta_nodes_t.py` mit Matrix Knoten × Subklasse und Vorher/Nachher-Messwert.
   - Klassenknoten je Subklasse einzeln.
   - Mehrfachtreffer, Area, Einzelziel prüfen.
   - Ein Koop-Test (2 Spieler, verschiedene Talente, Hash bleibt gleich).
2. **Optisch ansprechend:**
   - Gut gestaltet, nichts überlappt.
   - Bilder bei 1280×720 und 1920×1080 nach `bilder/meta/`.
   - Automatische Überlappungsmessung (Texte, Knoten, Tooltips).
3. **Funktional:**
   - Dort, wo man es sucht.
   - Gesetzte Knoten deutlich sichtbar.
   - Zweiter Klick entfernt.
   - Freie Punkte immer sichtbar.
4. **Balance-Sim:** voller Baum gegen keinen Baum, Ziel höchstens +10–15 Prozentpunkte Siegquote auf Normal.
5. **Regel 21:** Achievements müssen auch ohne Talente erreichbar bleiben.

## 7. Vorschlag Ablauf (Agenten)
1. `sucher`: genaue Hook-Stellen (Start-Aktion, Schaden/Block/Heilung bei Gems, Lagerfeuer, Shop, Belohnung, Remove, Run-Ende, Achievements).
2. `umsetzer`: `meta.js` mit Speicher, Start-Aktion, allgemeinen Knoten.
3. `grafiker`: Talent-Bildschirm in Spieloptik, Knotensymbole, Klick-Animation, Klang.
4. `umsetzer`: Subklassen-Knoten (nach Mechanik-Prüfung).
5. `tester`: Matrix-Test, Koop-Test, Bilder, Überlappung.
6. Sim-Balance, dann XP-Kurve festlegen.

## 8. Offene Fragen an den Nutzer
- XP-Teiler und Level-Kurve, Grundmenge für Achievement-XP.
- (geklärt 20.12.: kein Retire-Knopf, Kurve ok mit Hard/Achievements eingerechnet, rückwirkende XP ja, Rangliste unverändert)
