# Rift Architect neu: Runen 2.0 + Portale (Übergabe für den Umsetzer, Entwurf 03.12.)

Status: **nur Entwurf**, nichts davon ist eingebaut. Überarbeitet 03.12. nach den Nutzer-Entscheidungen (Abschnitt 0).

## 0. Entscheidungen Nutzer (03.12.)
| # | Entscheidung | Eingearbeitet in |
|---|---|---|
| 1 | Runen werden **nicht überschrieben**. Ein belegter Slot nimmt keine neue Rune. Entfernen nur am **Lagerfeuer** (Option „Unsocket“ nimmt beim Rift Architect auch Runen heraus, Rune zurück in den Beutel). | 1, 2.1, 2.5 (neu), Glossar |
| 2 | **Rune Forge** kann nie aus dem Deck entfernt werden (Shop, Events, Tausch, Verwandeln). | 2.2 |
| 3 | **Keine Start-Runen.** Runen nur über Skills (Rune Forge, Second Forge, Grand Design, Chalk Rune) und den Rune-Gem. | 1, 7 |
| 4b | Nutzer 16:11: Bound Arrow gibt **2 Might** (Foil 3). Entfernte Runen gehen zurück in den Beutel. Wormhole: weitergegebene Karte kostet 0, Power-Karten dürfen weitergegeben werden (außer Runen-erzeugende). | 5 Epic, 2.5 |
| 4 | **Twin Glyph Bow** gestrichen (2 Slots fehleranfällig) → ersetzt durch **Bound Arrow** (Epic, Attack 2, Relay). | 2.1, 5 Epic, 8 |
| 5 | **Allgemeine Regel „Spend all Momentum“ mehrfach:** Gibt eine Karte auf mehreren Wegen Momentum aus (Kartentext + Rune), bekommt man **alle** Boni, jeder Effekt rechnet mit dem vollen Momentum. | 2.1 (Momentum-Regel), 2.3 |
| 6 | **Wormhole** neu: Kosten 3, gibt eine echte Handkarte an einen anderen Helden (keine Runen-erzeugenden Karten), Vanish, verschwindet am Zugende des Empfängers. | 5 Epic |
| 7 | **Living Runes:** max. 2 Karten pro Zug, upgraded 3. | 4, 5 Epic |
| 8 | Neuer Spec-Gem **Mercy Gate** (`relaygem`, Relay-Heilung, ab Uncommon, nur Self-only-Karten), Prismatic nach Regel 13b. | 6 |
| 9 | **Runeheart Bow:** 2 × 3 Schaden, +4-Bonus bleibt (pro Treffer). | 5 Legendary |
| 10 | **Epic-Runen (Twinning) erst ab Akt 2** (`S.biomeIdx > 0`): bei Rune Forge, Second Forge, Grand Design, Chalk Rune. In Akt 1 werden die 5 % Epic proportional auf Common/Uncommon/Rare verteilt (Gewichte 45/30/20 von 95). Deterministisch (gleicher Seed-Wurf, nur die Gewichte ändern sich). Rune-Gem (`runegem`) unverändert (Nutzer entscheidet noch). | `rfForgeOpts`, `rfChalkOpts` |
| 11 | **Rune-Gem (`runegem`) bleibt unverändert** (bewusste Ausnahme zur Regel „Runen nur über Skills“): erste Ausspielung pro Kampf schmiedet eine zufällige Common- oder Uncommon-Rune; die Epic-Sperre in Akt 1 betrifft ihn nicht (er würfelt nie Epic). | `rfRuneGem` |
| – | Bildideen: echte Rifts/Portale in jedem Bild, teils mit Pfeil/Bogen, alle verschieden (alte Ideen wirkten billig). | Spalte „Bild“ überall |

**Subklasse aller Karten in dieser Datei: Rift Architect** (intern `rift`, Klasse Ranger `ranger`, Rolle Archer). Alle Kartenkeys haben das Präfix `ra_`.
Grundlage: Nutzervorgaben (Auftrag 03.12.), Build `dev` vom 03.12., parallel `tools/archer_rework.md` (löscht alle alten Archer-/Rift-Karten, neue allgemeine Archer-Karten `ar_*`) und `tools/stormweaver_rework.md`. Namen und Mechaniken sind gegen beide Dateien und die gebaute HTML geprüft (keine Doppelungen; „Reforge“ und „Prism Guard“ gibt es schon, daher hier „Second Forge“ und „Prism Screen“).
Vorschau (echter `makeCard`-Renderer, Platzhalter-Bilder): alle Karten `/tmp/rift_{common,uncommon,rare,epic,legendary}.png`, alle 10 Runen an Beispielkarten `/tmp/rift_runes.png`, Überblick `/tmp/rift_key.png` (alle Legendaries, Rune Forge, 3 Beispielkarten ohne Rune und mit 2 verschiedenen Runen). Skripte nur zum Nachbauen: `/tmp/rift/render_all.py` (+ `cards.py`), `/tmp/rift/render.py`.

Kosten im 5-Energie-System. „Standard“-Foil = Zahlen ×1,5 aufgerundet (Spielregel `applyFoil`); Schwellen („Spend 3 Momentum“, „per 3 Momentum“, „max 3 per turn“) ändert Foil nie (Regel 8). Karten ohne Zahl werden als Foil 1 Energie billiger.
Bezugswerte (Median aller Spec-Karten, Build 03.12., per Seltenheit/Kosten ausgelesen): Angriff C/U 1 Energie = 6, U 2 = 8, R 2 = 10, R/E/L 3 = 15–16, L 4 = 24; Block C 1 = 6, U 2 = 10, R 2 = 10, E 3 = 18 (Area 8), R 3 Area 5, U 2 Area 5. ⚠ = Risiko, im Sim prüfen. ▽ = eher schwach.

Build-Kürzel: **R** = Runenschmied (Runen sammeln und belohnen), **P** = Portal/Relay (Support), **M** = Momentum (Umwandlung in Schaden, Buffs oder Debuffs), **D** = Draw/Energie/Teamhilfe.
Gem-Kürzel: **Val** Value (`damage`, Einzeltreffer doppelt, Regel 13), **Prot** Protection, **Know** Knowledge, **Ener** Energy, **Inf** Infinite, **Vamp** Vampire, **Light** Lightning, **Cuts** Thousand Cuts (falls vorhanden), **RS** Rift-Shard-Gem (`riftgem`, +Schaden pro Rune im Deck), **Fold** (`foldgem`), **RG** Rune-Gem (`runegem`, neu), **Gate** Gateway-Gem (`gategem`, neu). Burn/Ice/Poison gelten auf allen Angriffen wie üblich.

---

## 1. Löschliste: alle alten Runen (Nutzervorgabe)

Die alten Rift-Karten löscht schon `archer_rework.md` (A). Hier nur, was das **Runensystem** betrifft (Zeilen = gebaute HTML, Quellen per `grep -rn` in `ev2/`):

| Was | Fundstelle (Build) | Tun |
|---|---|---|
| `RUNE_TYPES` (marking, flow, ruin, echo, siphon, precision, growth), `RUNE_ORDER` | Z. 3937–3946 | ersetzen durch neue Tabelle (Abschnitt 2) |
| `RIFT_FINISH` + `riftFinish` (Rift Release) | 3947–3956, 4332, 4355, 4739, 11970, 12100, 12724, 12971 ff. | löschen |
| `rollRune()` | 3957; Aufrufe 4864, 12983, 24301 | ersetzen durch `forgeRune(h, n, pool)` (Auswahl 1 aus n) |
| `runeSVG` + `SVG.runeIcon` (ein Symbol für alle) | 3854, 3958, 11369 | ein Symbol **pro Rune** (`RUNE_TYPES[k].icon`) |
| `stats()`-Block `if(c.rune){…}` + `s.runeFx` | 4346–4353, 4442 (`needsTarget` siphon) | ersetzen durch `applyRune(s, c)` (Abschnitt 2.4) |
| Texte `runeFx` siphon/echo/growth | 4755–4757 | löschen, neue Rune-Texte über `applyRune` |
| Wirkung siphon/echo/growth beim Ausspielen | 12984, 13033–13034 | löschen |
| `makeRune` (Feld, Text, Wirkung) | 4331, 4737, 4754, 12983; Karten `carverune`, `runeward`, `runicbulwark`, `archvision` | ersetzen durch `forge:{n, pick}` |
| `runeScale` (Rift Gate/Shard/Blast, Portal Barrage) | 4331, 4446 (`UP_STATS`), 4743, 12829, 24174 | löschen; `runesInDeck()` bleibt (für `riftgem`, Runeheart Bow) |
| Start-Runen „2 zufällige Runen pro Run“ (`c30Runes`, `applySpec`-Hülle) | 24301 (`ev2/c30/…`, Quelle per grep `c30Runes`) | löschen (Nutzer 03.12.: keine Start-Runen) |
| Gem `runegem` (`gemRune`, `runeGemFight`) | 4697, 4859, 4864, 4913, 20695 | umbauen (Abschnitt 6) |
| Gem `riftgem` (`runeScale` über Gem) | 4217, 4890, 12830, 24127, 24208, 24220, PRISM 27840 | bleibt, zählt neue Runen |
| Gem `foldgem` (`runeTurn`) | 4383, 4698, 4914, 12696, 13442, 20696 | bleibt unverändert |
| Socket-Regel `canSocket0` (`g.rune`: „No Rune slot“/„Rune slot full“) | 4934–4937 | bleibt sinngemäß: belegter Slot → „Rune slot full“ (kein Überschreiben), dazu Kompatibilität (2.3) |
| Socket-Anzeige `rOwner` | 11368–11369 | Regel „welche Karten“ (2.2), Symbol pro Rune |
| Gem-Fenster/Tooltips/Belohnung (`gemTitle`, `gemFx`, Tooltip, Gem-Fenster, Vorschau, Prisma, Belohnungslog) | 4269, 4281, 4295, 16981–16982, 17070, 17113, 17540, 31440, 31451, 31460 | nur Texte, laufen über `RUNE_TYPES[k].name/fx` mit |
| Bestätigung „Runes cannot be taken out again“ | 18505 | Text neu: „Runes can only be taken out at a Campfire.“ (s. 2.5) |
| Gems zurück bei Events (`evGemsBack`) | 14994 | bleibt (Rune kommt in den Beutel zurück) |
| Lagerfeuer „Unsocket“ (`askUnsocket`, Aktion `unsocket`, `campGem`-Knopf, Kartenfilter `c.gems.length`) | 11195–11199, 17061, 18514 ff., 18611 | Runen beim Rift Architect zulassen (2.5) |
| Leaderboard-Wiederherstellung `c.rune = {…type:e[4]}` | 30955 | alte Typen ignorieren (sonst `RUNE_TYPES[x]` undefined) |
| Buddy-Mod `BUDDY_CLASS.rift` (`makeRune`, `runeScale`) | 16299 | neu (Abschnitt 7) |
| Soulforger-Gift `giftrift` (`runeScale:1`) | 5283 | neu (Abschnitt 7) |
| Passiv-/Beschreibungstext `SPECS.ranger` rift | 3930–3933 | neu (Abschnitt 3) |
| Glossar `runeIcon`/„Runes (Rift Architect)“, `KW_TERMS`, `cardKeywords` | 16682, 4557, 11971 | neuer Text (Abschnitt 4) |
| Event-Belohnung `it === 'rune'` | 15304 | prüfen: gibt `evGem(4)`, also einen normalen Gem; nur Name prüfen |
| Quellen mit Bezügen | `ev2/gx.py`, `gems2.py`, `fx3.py`, `anim.py`, `ovtext.py`, `specgems.py`, `c30.py`, `gems2/gems2.js`, `c30/{cards,changes,rewardlog,prismatic,leaderboard}.js` | per grep `rune\|Rune` durchgehen |
| Tests | `tests/c3/gt.js`, `tests/c3/d14.js` | Rune-Keys tauschen |
| **Spielstände** | alte `c.rune.type` / Runen im Beutel | **Migration:** unbekannter Typ → in eine zufällige Common-Rune der neuen Liste umwandeln (sonst Absturz bei `RUNE_TYPES[t].name`) |

---

## 2. Runen 2.0

### 2.1 Grundregeln (Passiv Runecraft)
- **Jede Karte im Deck des Rift Architect hat genau einen Rune-Slot** – auch Archer-Allgemeinkarten und Karten anderer Klassen, die er bekommt. **Kein Slot:** Unplayable-Karten, Flüche/Status-Karten, im Kampf erzeugte Karten (`tmp`, Follow-ups), **Rune Forge** selbst. Keine Karte hat 2 Slots (Twin Glyph Bow gestrichen, Nutzer 03.12.).
- Runen liegen wie Gems im Beutel (`h.gems`, `rune:true`) und werden wie Gems eingesetzt (außerhalb des Kampfes und überall, wo Gems eingesetzt werden dürfen).
- **Kein Überschreiben (Nutzer 03.12.):** Ein belegter Rune-Slot nimmt keine neue Rune (`canSocket`-Grund „Rune slot full“). Bestätigung beim Einsetzen: „Runes can only be taken out at a Campfire.“ Herausnehmen nur am Lagerfeuer (2.5).
- Gibt der Rift eine Karte ab (z. B. Tausch-Events), bleibt die Rune drin, wirkt aber nur, solange der Rift die Karte hat. Ohne Rift-Besitzer zeigt die Karte den Slot nicht.
- **Nie eine Rune ohne Wirkung (Regel 13 sinngemäß):** `canSocket` prüft die Kompatibilität (Spalte „Passt auf“); Gründe als kurzer englischer Text, z. B. „No damage on this card“.
- Reihenfolge der Berechnung: Grundwerte → Upgrade → Foil → **Rune** → Gems/Buffs. Rundung immer `Math.round`, mindestens 1 (Regel 5).
- **Darstellung:** Von der Rune geänderte Zahlen/Wörter in Runen-Violett (`#c9a0ff`), neue Zeilen ebenfalls violett. Momentum-Runen stehen als `cnd(…)` unten (Regel 6), vor Once per fight/Banish/Vanish. Der Runen-Name steht nicht auf der Karte, nur im Socket-Tooltip (Symbol der Rune im Slot).
- **Momentum-Runen** (Impact, Hindrance, Valor) passen jetzt auch auf Karten, die selbst Momentum ausgeben (Sperre „Already spends Momentum“ entfällt).
- **Allgemeine Regel: mehrfaches „Spend all Momentum“ (Nutzer 03.12., gilt für alle Karten, Runen, Gems und Buffs, auch künftige):** Hat eine Karte mehrere Ausgabe-Effekte (z. B. Kartentext + Rune), liest **jeder** Effekt das Momentum, das beim Ausspielen vorhanden war, und bekommt seinen vollen Bonus, als wäre es für jeden Effekt einzeln ausgegeben worden. Danach: enthält einer der Effekte „all“, ist Momentum 0; sonst sinkt es um die **größte** einzelne Ausgabe (Schwellen „Spend 3“ prüfen ebenfalls gegen den Startwert). „Whenever you spend Momentum“-Auslöser (Kinetic Insight) zählen **einmal pro Karte**. Bei Twinning hat die zweite Ausspielung nur das dann vorhandene Momentum (meist 0). Umsetzung: Momentum-Wert vor dem ersten Effekt einfrieren (`s.momSnap`), alle Spend-Effekte lesen ihn, Abzug einmal am Ende. **Reihenfolge (Audit 03.12.):** Momentum, das die Karte selbst gibt (Text, Gems, Runen), wird erst **nach** allen Ausgaben gutgeschrieben; der Typwechsel-Bonus des Ranger-Passivs kommt wie im Build am Ende der Karte. Beispiel: Rift Shot + Impact bei 4 Momentum gibt 4 aus (+8 Schaden), danach +2, danach +1 bei Typwechsel. ⚠ Singularity + Rune of Impact (Abschnitt 5).
  Hover-Text (für `KW_TERMS` „Momentum“, Zusatzsatz): „If a card spends Momentum in several ways, each effect uses all of it.“
- **Eignung allgemein (Audit 03.12., `tools/rift_rune_audit.md` Abschnitt 3):** `fits`/`apply` jeder Rune prüfen eine **Wirkungsbeschreibung** der fertig berechneten Karte (Ziel, Treffer, Schaden, Block, Heilung, Draw, Energy, Buffs, Momentum, Flags), nie Kartennamen oder Listen. Gilt für alle 4 Varianten und für Fremdkarten. Ändert eine Rune das Ziel (Breadth, Focus, Shelter, Mending), wird Gem- und Rune-Eignung (Mercy Gate „nur Self“, Relay) **nach** dem Zielwechsel geprüft, beidseitig. Angriffs-only-Gems über Flag `atkOnly`, nicht über Liste. **Selbsttest vor Abnahme:** alle Karten x Runen x Varianten; `fits` wahr ohne sichtbare Änderung = Fehler. Doppel-Ausspielung (Twinning) zählt für „whenever you play“-Auslöser als **eine** gespielte Karte.
- Runen ändern den **Kartentyp nicht** (Farbe bleibt nach Regel 3, Momentum-Typwechsel zählt den Originaltyp).

### 2.2 Rune Forge (Startdeck, einmal pro Kampf)

| Key | Name | Typ | Kosten | Text | Upgrade | Foil / FU | Gems | Bild |
|---|---|---|---|---|---|---|---|---|
| `ra_runeforge` | **Rune Forge** | Skill, Self, `basic`, `initiate:true`, nicht im Belohnungspool | 1 | Initiate.<br>Forge a Rune: choose 1 of 3.<br>Vanish | Costs 0 | Choose 1 of 4 / FU: Costs 0, choose 1 of 4 | Inf | Amboss vor einem senkrechten, violett glühenden Riss, Sterne darin; der Hammerschlag schleudert eine Rune aus dem Riss |

- **Initiate** (gibt es schon: „always starts the fight in your starting hand“) + **Vanish** → genau einmal pro Kampf, kann nicht ausgenutzt werden (Kopien/Wiederholungen: `forge` zählt höchstens 1× pro Kampf und Karte, wie `runeGemFight`).
- **Forge a Rune:** 3 verschiedene Runen werden gewürfelt (Gewichte: Common 45 %, Uncommon 30 %, Rare 20 %, Epic 5 %), der Spieler wählt 1 (Auswahl-Fenster wie Gem-Wahl). Die Rune kommt in den Beutel. Im Koop wählt nur der Rift-Spieler.
- **Rune Forge kann nie aus dem Deck entfernt werden (Nutzer 03.12.):** Flag `noRemove` wirkt im Shop (Karte entfernen), bei allen Events (entfernen, verwandeln, tauschen, opfern, Golem/Altar usw.), bei Kartentausch mit Mitspielern und bei Wormhole (nicht wählbar). In Auswahlfenstern ausgegraut mit Grund „Rune Forge can't be removed.“ Umsetzer: alle Stellen per grep `removeCard\|transform\|evRemove` prüfen; Zufallsauswahl (z. B. „lose a random card“) überspringt die Karte.

### 2.3 Die 10 Runen

| Key | Name | Seltenheit | Regel (Kurz) | Passt auf (sonst `canSocket`-Grund) | Symbol-Idee (Socket, 13 px) |
|---|---|---|---|---|---|
| `rn_wide` | **Rune of Breadth** | Uncommon | Einzelziel → **alle**: Einzelgegner-Karten treffen **Area** (Schaden und Debuffs ×0,6). „Gain X Block“/Hero-Ziel → **ALL heroes** (×0,6). Eigene Effekte (Momentum, Draw, Energy) bleiben. | Karten mit Einzelgegner-Ziel oder Hero-Ziel/Self-Block. Hero-Ziel nur mit skalierbarem Wert (Block, Heilung, Portal); Karten, die nur eine Karte weitergeben (Wormhole), nie. Nicht: schon Area/ALL, Random, Powers, Karten mit gedrucktem Relay, deren Relay-Wirkung dadurch ALL würde (Crystal Ward, Crystal Mend: „Relay would be useless“). „Already hits ALL“ | Fächer aus 3 Strahlen |
| `rn_focus` | **Rune of Focus** | Common | Alle → **ein Ziel**: Area/ALL-Werte ×1,75 auf das gewählte Ziel (Gegner bzw. Held). Random-Mehrfachtreffer gehen alle auf das gewählte Ziel (Werte gleich). | Area/ALL/Random-Karten. „Already single target“ | Drei Linien laufen in einem Punkt zusammen |
| `rn_shelter` | **Rune of Shelter** | Common | **Schaden → Block**: Der gesamte Schaden der Karte auf ein Ziel (alle Treffer, mit Damage-Gem) wird Block für einen gewählten Helden. Effekte auf Gegner (Mark, Debuffs, Pull/Push) entfallen, eigene bleiben. | Karten mit eigenem Schaden. Nicht mit angriffs-only Gems (Poison, Burn, Ice, Vampire …): „Attack gems on this card“ (und umgekehrt) | Pfeilspitze, die in einen Schild übergeht |
| `rn_mend` | **Rune of Mending** | Uncommon | **Block → Heilung**: „Gain X Block“ wird „The hero heals X×0,5 HP“ (gleiches Ziel bzw. Hero-Ziel bei Self). ALL heroes bleibt ALL. | Karten mit Block. „No Block on this card“ | Schild mit Herz-Riss |
| `rn_relay` | **Rune of Passage** | Rare | Die Karte bekommt **Relay** (Abschnitt 3). | Karten mit mindestens einem **relayable** Effekt: Block, Heilung, Draw, Energy, Might/Strength auf ein einzelnes Held-Ziel (Self oder Any hero), **nicht** ALL heroes, **nicht** Power, nicht reiner Zug-Status, ohne Relay. „Nothing to relay“ (Audit: vorher Passage auf 6 ALL-Karten und 9 Powers/Status ohne Wirkung) | Zwei verbundene Ovale (Portal-Paar) |
| `rn_still` | **Rune of Stillness** | Common | **Retain.** Kostet 1 weniger für jeden Zug, den sie auf der Hand blieb (bis sie gespielt wird, min. 0). | Kosten ≥ 1, kein Retain. „Already has Retain“/„Already costs 0“. Fallen die Kosten später durch Upgrade/Foil auf 0, bleibt die Rune als reines Retain wirksam (Frage 18: auch auf 0-Kosten-Karten erlauben?) | Sanduhr mit Rune |
| `rn_twin` | **Rune of Twinning** | Epic | **Kostet 1 mehr, wird zweimal gespielt** (zweites Mal = gleicher Effekt, gleiches Ziel bzw. neues Zufallsziel). | Nicht: Powers, X-Kosten, Banish-Karten, **rune-erzeugende Karten** (Flag `makesRune`: Forge, Second Forge, Grand Design, Chalk Rune, Rune-Gem), Leihkarten, Wormhole, Karten, deren einziger Effekt „Spend all Momentum“ ist (Harmonic Lattice). „Can't be twinned“ | Zwei gespiegelte Runen |
| `rn_impact` | **Rune of Impact** | Rare | Momentum → **Schaden**: `cnd` „Spend all Momentum: +2 damage per Momentum.“ Area: auf jedes Ziel; Mehrfachtreffer: nur erster Treffer. | Karten mit eigenem Schaden (auch mit Spend, Regel 2.1). „No damage on this card“ | Faust/Hammerkopf mit Pfeil |
| `rn_hinder` | **Rune of Hindrance** | Uncommon | Momentum → **Debuffs**: `cnd` „Spend all Momentum: 1 Weak and 1 Vulnerable per 3 Momentum.“ (auf das Ziel; Karten ohne Gegnerziel: zufälliger Gegner, Text dann „… to a random enemy.“) | Alle spielbaren Karten außer Powers (Frage 17), auch mit Spend (Regel 2.1). **Mehrziel (Vorschlag Audit, Frage 14):** Area/Pierce/ALL = jeder getroffene Gegner, Random = erster Treffer. | Kette mit Gewicht |
| `rn_valor` | **Rune of Valor** | Rare | Momentum → **Buffs**: `cnd` „Spend all Momentum: ALL heroes gain 1 Might per 3.“ (kurz, damit es auf jede Karte passt) | Alle spielbaren Karten außer Powers (auch mit Spend, Regel 2.1). | Flamme in einem Kristall |

Notizen:
- Faktoren gelten auf alle Zahlen der Karte, die das Ziel betreffen (Schaden, Block, Heilung, Mark, Weak/Vulnerable, Portal), nicht auf Momentum/Draw/Energy des Rift.
- Twinning und Relay: beide Ausspielungen relayen (verbrauchen je 1 Portal). ⚠
- Stillness: Zähler steht als kleine Zahl im Kostenfeld (wie Kostenänderung), kein Status.
- Valor/Hindrance unter 3 Momentum: Zeile bleibt grau (`cndOn('mom3')`), Momentum wird **nicht** ausgegeben.

### 2.4 Jede Rune an zwei echten neuen Karten (Text auf der Karte, violett = Rune)

| Rune | Beispiel 1 | Beispiel 2 |
|---|---|---|
| Breadth | **Rift Shot** „Deal 5 damage. Gain 2 Momentum.“ → „Area Attack. Deal **3** damage. Gain 2 Momentum.“ | **Scaffold** (Any hero) „Gain 11 Block.“ → „**ALL heroes** gain **7** Block.“ |
| Focus | **Shard Volley** „Area Attack. Deal 3 damage. Gain 1 Momentum.“ → „Deal **5** damage. Gain 1 Momentum.“ | **Prism Citadel** „ALL heroes gain 10 Block and 2 Portal.“ → „Gain **18** Block and **4** Portal.“ (Any hero) |
| Shelter | **Rift Shot** → „**The hero gains 5 Block.** Gain 2 Momentum.“ (Any hero) | **Glyph Barrage** „Deal 4 damage twice. `cnd` If this card has a Rune: hits 3 times.“ → „**The hero gains 12 Block.**“ (Rune erfüllt die Bedingung) |
| Mending | **Crystal Ward** „Gain 5 Block. Relay.“ → „**The hero heals 3 HP.** Relay.“ | **Scaffold** → „**The hero heals 6 HP.**“ |
| Passage | **Prism Screen** „Gain 5 Block. `cnd` 3+ Momentum: draw 1.“ → „Gain 5 Block. **Relay.** …“ | **Riftwalk** „The hero draws 2 cards.“ → „The hero draws 2 cards. **Relay.**“ |
| Stillness | **Singularity** (3) → „**Retain.** Area Attack. Deal 4 damage …“ + Kosten sinken je Zug (3 → 2 → 1 → 0) | **Crystal Bastion** (3) → „**Retain.** ALL heroes gain 8 Block. Gain 3 Momentum.“ |
| Twinning | **Glint Arrow** (1→**2**) → „Deal 5 damage. Apply 10 Mark. **Played twice.**“ | **Conduit** (1→**2**) → „Gain 1 Energy. Relay. **Played twice.**“ ⚠ |
| Impact | **Rift Shot** → … + `cnd` „**Spend all Momentum: +2 damage per Momentum.**“ | **Shard Volley** → … + `cnd` „**Spend all Momentum: +2 damage per Momentum.**“ (jedes Ziel) |
| Hindrance | **Rift Hook** „Pull. Deal 7 damage.“ + `cnd` „**Spend all Momentum: 1 Weak and 1 Vulnerable per 3 Momentum.**“ | **Crystal Ward** + `cnd` „**Spend all Momentum: 1 Weak and 1 Vulnerable per 3 Momentum to a random enemy.**“ |
| Valor | **Open Portal** + `cnd` „**Spend all Momentum: ALL heroes gain 1 Might per 3.**“ | **Scaffold** „Gain 11 Block.“ + `cnd` (gleich) |

Bilder: `/tmp/rift_runes.png` zeigt jede Rune an einer Karte (Breadth: Trace the Lines, Focus: Shard Volley, Shelter: Rift Shot, Mending: Crystal Ward, Passage: Riftwalk, Stillness: Singularity, Twinning: Glint Arrow, Impact: Rift Lance, Hindrance: Rift Hook, Valor: Scaffold).

### 2.5 Runen entfernen am Lagerfeuer (Nutzer 03.12.)

Es gibt schon die Lagerfeuer-Option **Unsocket** („Take one gem out of a card“, eine von Rest/Unsocket/Upgrade, Code `askUnsocket`, Aktion `unsocket`). Sie wird für den Rift Architect erweitert, keine vierte Option (die Wahl bleibt „eine Option pro Lagerfeuer“).

Ablauf:
1. Lagerfeuer → Held Rift Architect → Knopf **Unsocket**. Untertitel beim Rift: „Take one gem or Rune out of a card“; Hinweis „It goes back into the bag“. Aktiv, wenn mindestens eine Karte einen Gem **oder** eine Rune hat (sonst „No socketed gems or Runes“).
2. Gem-Fenster im Modus `unsocket`: wählbar sind Karten mit Gems oder Rune (Kartenfilter `c.gems.length` um Runen erweitern; Rune Forge hat keinen Slot, taucht nicht auf).
3. Bestätigung `askUnsocket`: Titel „Take a gem or Rune out“, Zeile „You can take out one gem or Rune per Campfire.“ Die Kacheln zeigen Gems und die Rune (Runen-Symbol, Name, Wirkung im Tooltip).
4. Klick auf die Rune → Aktion `unsocket` mit Rune-ID: Rune verlässt die Karte und kommt **zurück in den Beutel** (`h.gems`, `rune:true`), Karte zeigt wieder den leeren Slot. `p.unsocketDone = true` → Rest/Upgrade für diesen Helden gesperrt (wie heute).
5. Danach kann die Rune sofort wieder eingesetzt werden (Socket-Modus ist am Lagerfeuer ohnehin offen), auch auf eine andere Karte.

Notizen: Koop wie heute (jeder Held für sich, `mine(h)`). Im Kampf und im Shop nicht möglich. Vorschlag statt „zurück in den Beutel“: Rune zerbricht (siehe Offene Frage 1).

---

## 3. Zweiter Build: Portal + Relay (Support)

**Idee:** Der Architekt öffnet **Portale** an Helden. Karten mit **Relay** schicken ihre Hilfe (Block, Heilung, Buffs, Karten, Energie) zusätzlich durch jedes Portal. Ganz anders als Cover (Schutzschuss), Whisper, Reverie (Kartenkopien), Combo, Luck, Infection, Spark Arrows: hier wird **Wirkung umgeleitet**, nicht kopiert oder gelagert.

| Begriff | Art | Regel / Tooltip (EN) | Stapelregel (Regel 10) | Symbol |
|---|---|---|---|---|
| **Portal** (`raPortal`) | Helden-Status (Buff, Zahl = Ladungen) | `Portal ${n}: when the Rift Architect plays a card with Relay, this hero also gets its Block, Healing, Buffs, card draw and Energy, and loses 1 Portal. Lasts the whole fight.` | Ladungen addieren sich, max. 9. Cleanse entfernt es nicht. | violettes Oval mit dunklem Kern (wie Platzhalter `portal`) |
| **Relay** (Karten-Keyword) | Hover gelb | `Relay: every other hero with Portal also gets this card's Block, Healing, Buffs, card draw and Energy, and loses 1 Portal. If the Rift Architect has Portal himself, he gets the copy at the start of his next turn.` | – | zwei verbundene Ovale |
| **Time Fold** (`raFold`) | Status am Rift | `Time Fold ${n}: at the start of your turn, ${n} relayed effect(s) arrive.` | Zahl = wartende Effekte, addiert | Sanduhr im Oval |

Feinregeln:
- Relay geht nur von Karten, die der **Rift** spielt (nicht von Karten, die ein Verbündeter per Wormhole bekommen hat). Relayt wird nicht: Schaden, Debuffs, Momentum, Portal selbst, Runen, Kartenerzeugung.
- Ziel-Karten („Any hero“): das Ziel bekommt den Effekt normal; Relay geht an **alle anderen** Helden mit Portal. Kein Held bekommt dieselbe Karte doppelt.
- Relay-Kopien sind keine gespielten Karten (lösen „whenever you play“ nicht aus). Energie bis `MAX_SAVED_ENERGY`, Ziehen bis Handlimit.
- **Solo:** Der Rift kann sich selbst Portal geben → Relay kommt einen Zug später (Time Fold). So funktioniert der Build auch allein, ist aber dort schwächer (Absicht: Support-Build glänzt im Koop).
- **Audit 03.12.:** (a) Pro Held und Ausspielung höchstens eine Lieferung: **ALL heroes schlägt Relay**, ein Held, der den Effekt schon bekommt, wird übersprungen und verliert **kein** Portal (gilt auch nach Breadth/Focus/Mending). (b) Portal wird nur von Helden verbraucht, die tatsächlich etwas bekommen. (c) Relay ist ein Wahrheitswert pro Karte (gedruckt, Passage, Keystone, Beacon ergeben nie doppelte Lieferung). (d) Time-Fold-Ankunft und Relay-Kopien sind **keine gespielten Karten** und lösen weder Relay noch „whenever you play“ aus (keine Schleifen). (e) Relay kopiert die wirksamen Werte **nach** den Runen (Mending: Heilung wird relayt; Shelter: Frage 16). (f) Portal-Überschuss über 9 verfällt. (g) Koop: Relay-Ergebnis als ein Ereignis vom Host, Zufall (Draw fremder Helden, Zufallsziele) nur über den geteilten Zufallsstrom; Time-Fold-Liste, Portal, Stillness-Zähler, zeitweilige Runen, Leihkarten in `stateHash`.
- Kein Schwebetext für Relay (Regel 11): kurzer violetter Funken-Strich vom Rift zum Helden, dann normale Block/Heal-Zahlen.

Passivtext neu (`SPECS.ranger` rift, `passiveName:'Runecraft'`):
> Every card in the Rift Architect's deck has a Rune slot. Rune Forge starts every fight in his hand and forges a Rune: choose 1 of 3. Runes change what a card does.<br>*Momentum (all Rangers): unveränderte Zeile.*

`desc`: „Reshapes his cards with Runes and opens Portals that relay Block, Healing, cards and Energy to his allies. Support or damage – the Runes decide.“
`tag:'Runes'` bleibt. Glossar `runeIcon` neu: `Runes (Rift Architect)`: „Every card of the Rift Architect has a Rune slot. Runes come from Rune Forge and are socketed like gems. A slot with a Rune is full. Runes can only be taken out at a Campfire.“
`KW_TERMS`: `'Portal':['Portals','Portal']`, `'Relay':['Relay']`, Runen wie bisher. Momentum-Hover um den Satz aus 2.1 ergänzen.

---

## 4. Neue Status (für `buffs-mehrfach.md`, Regel 10)

Keine neuen Debuffs (nur Weak, Vulnerable, Push, Pull, Mark – alle mit Animation vorhanden), daher kein neues `DBF_FX` (Regel 12).

| Status | Typ | Tooltip (EN) | Mehrfach (Zeile für `buffs-mehrfach.md`) |
|---|---|---|---|
| `raPortal` | Helden-Status | s. o. | Ladungen addieren (max 9) |
| `raFold` | Status (Rift) | s. o. | Anzahl wartender Effekte addiert |
| `raResonance` Runic Resonance | Power | `Runic Resonance (buff): whenever you play a card with a Rune, gain ${n} Momentum.` | n addiert |
| `raEngine` Perpetual Engine | Power | `Perpetual Engine (buff): at the start of your turn, gain ${n} Momentum.` | n addiert |
| `raInsight` Kinetic Insight | Power | `Kinetic Insight (buff): whenever you spend Momentum, draw ${n} card(s).` | n addiert |
| `raLiving` Living Runes | Power | `Living Runes (buff): whenever you play a card with a Rune, draw 1 card (max ${n} per turn).` | n = Obergrenze; jede Kopie addiert ihre eigene (2 bzw. upgraded 3), z. B. 2 + 3 = 5 |
| `raOpenRift` Open Rift | Power | `Open Rift (buff): at the start of your turn, the hero with the fewest Portal gains ${n} Portal.` | n addiert |
| `raCorridor` Infinite Corridor | Power | `Infinite Corridor (buff): Relay no longer uses up Portal.` | `BUFF_LEVEL_KEYS`: ab 2 Stufen zusätzlich +2 Block auf jedes Relay pro weiterer Stufe (× `bcp()`) |
| `raKeystone` Keystone | Power | `Keystone (buff): your cards with a Rune have Relay.` | `BUFF_LEVEL_KEYS`: ab Stufe 2 gibt jede Rune-Karte zusätzlich +1 Momentum pro weiterer Stufe |
| `raBulwark` Kinetic Bulwark | Power | `Kinetic Bulwark (buff): at the end of your turn, ALL heroes gain Block equal to ${n}× your Momentum.` | n addiert (Faktor) ⚠ |
| `raBeacon` Relay Beacon | Zug-Status | `Relay Beacon: this turn, your cards have Relay.` | 2. Kopie im selben Zug: Relay-Effekte +50 % (aufgerundet) |
| `raWormhole` Wormhole-Karte | Karten-Markierung (kein Status) | Kartenzeile: „Vanish“; Hover „Wormhole: given by the Rift Architect. It vanishes at the end of this turn if not played.“ | – |
| `raHorizon` Event Horizon | Zug-Status (an Helden mit Portal) | `Event Horizon: the next enemy attack on this hero deals no damage. Then the hero loses 1 Portal.` | Zahl = Anzahl verschluckter Angriffe, addiert |
| `raBlueprint` Blueprint | Zug-Status (Rift) | `Blueprint: your next card with a Rune this turn costs ${n} less.` | n addiert |
| `raPhase` Phase Barrier | Status am Ziel | `Phase Barrier: at the start of the Rift Architect's next turn, gain ${n} Block.` | n addiert |

---

## 5. Karten (54 + Rune Forge)

Kartenzahl angeglichen an die erweiterten Klassen (Build 03.12.: Dreamweaver 57, Thief 56, Plaguedoctor 53, Acolyte 50, Nightblade/assassin 66; Deadeye-Entwurf 53, Stormweaver-Entwurf 55): **12 Common, 12 Uncommon, 11 Rare, 11 Epic, 8 Legendary = 54.**
Typen: 16 Attack, 11 Block, 19 Skill, 8 Power (Support-lastig, Absicht). Builds: R 11, P 18, M 18, D 9 (Mehrfachnennung). Bild-Spalte (03.12. neu): jede Idee zeigt einen echten Riss/ein echtes Portal (Sterne/Leere im Inneren, leuchtender Rand), keine zwei gleich.
Spalte Foil: „F / FU“. „Std.“ = ×1,5 aufgerundet.

### Common (12)

| Key | Name | Build | Typ Kosten Ziel | Text (EN) | Upgrade | Foil F / FU | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `ra_riftshot` | **Rift Shot** | M | Attack 1, Enemy | Deal 5 damage. Gain 2 Momentum. | 7 damage | 8 dmg, 3 Mom / 11, 3 | Val×2, Vamp, Light, RS×2, Gate×2 | Violetter Pfeil bricht aus einem gezackten Riss in der Luft, Ränder splittern, Sternenhimmel im Inneren | 5 + 2 Momentum ≈ Median 6; Momentum-Motor des Startdecks. Leinwand für Runen. |
| `ra_shardvolley` | **Shard Volley** | M | Attack 1, Area | Area Attack. Deal 3 damage. Gain 1 Momentum. | 4 damage | 5, 2 Mom / 6, 2 | Val, Light, RS | Fünf Kristallsplitter fächern aus einem flachen, waagerechten Portalspalt | Area C ≈ 3/E. Leinwand für Focus/Impact. |
| `ra_glintarrow` | **Glint Arrow** | R | Attack 1, Enemy | Deal 5 damage. Apply 10 Mark.<br>`cnd(rune)` If this card has a Rune: draw 1 card. | 7 damage | 8 dmg, 15 Mark, draw 2 / 11, 15, 2 | Val×2, Vamp, Light, RS×2, Fold, Gate×2 | Pfeil mit leuchtender Glyphe fliegt auf ein kleines Portal zu, dessen Rand wie eine Zielscheibe aufleuchtet | Mit Rune leicht über Median, ohne Rune Median. |
| `ra_shardfall` | **Shardfall** | M/P | Attack 1, Enemy | Deal 5 damage.<br>`cnd(mom3)` Spend 3 Momentum: ALL heroes gain 4 Block. | 7 damage, 5 Block | 8 / 6 Block; 11 / 8 | Val×2, Vamp, Light, RS×2 | Über drei Schilden reißt ein Deckenportal auf, Kristallregen fällt heraus | Momentum → Teamblock; 3 Mom ≈ 1 Karte. |
| `ra_crystalward` | **Crystal Ward** | P | Block 1, Self | Gain 5 Block. Relay. | 7 Block | 8 / 11 | Prot, Gate | Sechseckiger Kristallschild, in der Mitte dreht ein echtes Mini-Portal mit Sternen | 5 statt 6 als Preis für Relay. |
| `ra_waystone` | **Waystone** | P | Block 1, Any hero | Gain 4 Block. The hero gains 1 Portal. | 6 Block | 6 Block, 2 Portal / 9, 2 | Prot, Gate | Menhir mit einem Durchgang in der Mitte, durch den man in einen Sternenwirbel blickt | Setup-Karte, 4 Block + Ladung. |
| `ra_scaffold` | **Scaffold** | D | Block 2, Any hero | Gain 11 Block. | 14 Block | 17 / 21 | Prot | Kristallgerüst rahmt einen hohen, noch unfertigen Riss wie ein Tor im Bau | 5,5/E, Ally-Ziel. Kurz gehalten, damit Runen-Zeilen Platz haben. |
| `ra_prismscreen` | **Prism Screen** | M | Block 1, Self | Gain 5 Block.<br>`cnd(mom3)` If you have 3 or more Momentum: draw 1 card. | 7 Block | 8, draw 2 / 11, 2 (Schwelle bleibt 3) | Prot, Know | Prisma vor einem runden Portal; das Licht aus dem Portal bricht zu einer Schildfläche | Median 6 −1 + bedingter Draw. |
| `ra_openportal` | **Open Portal** | P | Skill 1, Any hero | The hero gains 2 Portal. Draw 1 card. | 3 Portal | 3, draw 2 / 5, 2 | Know, Gate, Ener, Inf | Zwei Hände ziehen einen leuchtenden Riss auseinander, Funken am Rand | Reines Setup, zieht nach. |
| `ra_measure` | **Measure Twice** | D | Skill 0, Self | Draw 1 card. Relay. | Also: gain 1 Momentum. | Draw 2 / Draw 2, 2 Mom | Know, Gate | Zirkel misst ein auf Pergament gezeichnetes Portal ab, das schon echt aufleuchtet und ins Papier saugt | 0-Kosten-Draw (Median) + Relay = Karten an Verbündete. |
| `ra_tracelines` | **Trace the Lines** | M | Skill 1, Enemy | Apply 1 Weak. Apply 10 Mark. Gain 2 Momentum. | 2 Weak | 2 Weak, 15 Mark, 3 Mom / 3, 15, 3 | Ener, Inf | Leuchtende Messlinien spannen sich aus einem Portal über eine Gegner-Silhouette (Zielraster) | Debuff + Momentum-Aufbau. |
| `ra_blueprint` | **Blueprint** | R | Skill 1, Self | Draw 1 card. The next card with a Rune you play this turn costs 1 less. | Draw 2 cards | Draw 2 / Draw 3 (Rabatt bleibt 1) | Know, Fold | Bauplan-Rolle, aus der ein gezeichnetes Portal plastisch herausbricht | ≈ kostenneutraler Draw für Runen-Decks. |

### Uncommon (12)

| Key | Name | Build | Typ Kosten Ziel | Text (EN) | Upgrade | Foil F / FU | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `ra_gatewayarrow` | **Gateway Arrow** | P | Attack 2, Enemy | Deal 9 damage. The hero with the fewest Portal gains 2 Portal. | 12 damage | 14, 3 Portal / 18, 3 | Val×2, Vamp, Light, RS×2, Gate×2 | Pfeil fliegt in ein Portal hinein und kommt aus einem zweiten Portal daneben wieder heraus | 9 > Median 8, dafür Ziel nicht wählbar. |
| `ra_rifthook` | **Rift Hook** | D | Attack 1, Enemy | Pull. Deal 7 damage. | 10 damage | 11 / 15 | Val×2, Vamp, Light, RS×2 | Kette mit Haken schießt aus einem senkrechten Riss und packt eine Silhouette | Median 6 + Pull (Positionierung, z. B. Heiler nach vorn). |
| `ra_glyphbarrage` | **Glyph Barrage** | R | Attack 2, Enemy | Deal 4 damage twice.<br>`cnd(rune)` If this card has a Rune: hits 3 times. | 5 damage per hit | 6 / 8 per hit (Treffer bleiben) | Val, Vamp, Light, RS, Cuts | Drei Glyphen-Pfeile fliegen hintereinander durch drei gestaffelte Portalringe | 8 ohne, 12 mit Rune (Median 8). |
| `ra_shatterline` | **Shatter Line** | M | Attack 2, Area | Area Attack. Deal 5 damage. Gain 1 Momentum for every enemy hit. | 7 damage | 8 / 11 (1 Mom pro Gegner bleibt) | Val, Light, RS | Der Boden reißt in einer langen Linie auf, aus dem Spalt leuchtet die violette Leere | Area U ≈ 2,5/E + bis 4 Momentum ⚠ leicht über Median. |
| `ra_vectorshift` | **Vector Shift** | M | Block 1, Self | Gain 6 Block. Gain 1 Momentum for every card type you played this turn. | 8 Block | 9 / 12 | Prot | Würfelschild, um den drei Pfeile durch kleine Ein- und Ausgangsportale umgelenkt werden | Median 8 −2, dafür bis 4 Momentum. |
| `ra_anchorpoint` | **Anchor Point** | P | Block 2, Self | Gain 8 Block. Every hero with Portal gains 4 Block. | 10 / 6 Block | 12 / 6; 15 / 9 | Prot, Gate | Kristallanker im Boden, Lichtbänder laufen zu drei schwebenden Portalen | Portal-Lohn ohne Verbrauch. Koop 8+12. |
| `ra_conduit` | **Conduit** | P/D | Skill 1, Self | Gain 1 Energy. Relay. | Also: draw 1 card. | Costs 0 / Costs 0, draw 1 (Ausnahme: keine 2 Energie) | Know, Gate | Kristallpylon zwischen zwei Portalen, ein Energieblitz springt vom einen ins andere | Solo neutral, Koop: Energie weitergeben. ⚠ mit Twinning/Infinite Corridor. |
| `ra_crystalmend` | **Crystal Mend** | P | Skill 1, Any hero | The hero heals 4 HP. Relay. | 6 HP | 6 / 9 | Gate, Ener, Inf | Herzförmiger grüner Kristall schwebt im Zentrum eines violetten Portals | Kleine Heilung, im Koop gestreut. |
| `ra_chalkrune` | **Chalk Rune** | R | Skill 1, Self | Choose a card in your hand without a Rune. Until the end of the fight, it has a random Rune. | Costs 0 | Choose 1 of 2 Runes / Costs 0, 1 of 2 | Inf, Know | Kreide zeichnet einen Kreis auf eine Karte, im Kreis öffnet sich ein echtes Loch ins All | Kampf-Rune, testet Runen ohne Beutel. |
| `ra_kinetictransfer` | **Kinetic Transfer** | M/D | Skill 0, Any hero | Draw 1 card.<br>`cnd(mom4)` Spend 4 Momentum: the hero gains 2 Energy. | Spend 3 Momentum | Draw 2 / Draw 2, Spend 3 (Energie bleibt 2, Schwelle bleibt) | Know | Lichtkugel wird durch ein Portal von einer Hand an eine zweite Hand gereicht | Momentum → Energie für einen Verbündeten. ⚠ Energie |
| `ra_riftwalk` | **Riftwalk** | D | Skill 1, Any hero | The hero draws 2 cards. | 3 cards | 3 / 4 (Ausnahme statt 5) | Know, Gate | Silhouette tritt durch eine Tür aus Licht, dahinter wirbelnde Sterne, Fußspuren davor | Draw 2 für 1 = Median, aber für jeden Helden. |
| `ra_runicresonance` | **Runic Resonance** | R/M | Power 2 | Until the end of the fight: Whenever you play a card with a Rune, gain 1 Momentum. | Costs 1 | gain 2 / Costs 1, gain 2 | Inf | Stimmgabel vor einem Portal, Schallringe lassen den Portalrand sichtbar schwingen | Verbindet R und M. |

### Rare (11)

| Key | Name | Build | Typ Kosten Ziel | Text (EN) | Upgrade | Foil F / FU | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `ra_inscribedbolt` | **Inscribed Bolt** | R | Attack 2, Enemy | Deal 8 damage. +3 damage for every other card with a Rune in your hand. | 11, +4 | 12, +5 / 17, +6 | Val×2, Vamp, Light, RS×2, Fold | Gravierter Bolzen steckt halb in einem Portal, kleine Runen kreisen am Rand | 2 Rune-Karten → 14 (Median 10). |
| `ra_riftlance` | **Rift Lance** | D | Attack 2, Pierce | Piercing Attack. Deal 10 damage. | 13 damage | 15 / 20 | Val, Vamp, Light, RS | Lange Kristalllanze schießt durch zwei hintereinander stehende Portale | Median 10 + Piercing. |
| `ra_refraction` | **Refraction Volley** | M/D | Attack 2, Area | Area Attack. Deal 4 damage. Apply 1 Weak to ALL enemies. | 6 damage | 6, 2 Weak / 9, 2 | Val, Light, RS | Lichtstrahl fällt in ein Portal und kommt als Fächer aus vielen kleinen Portalen wieder heraus | Area + Teamschutz. |
| `ra_mirrorshard` | **Mirror Shard** | P | Block 2, Any hero | Gain 8 Block. If the hero is an ally, you gain 8 Block too. | 11 / 11 | 12 / 17 | Prot | Zwei Schilde stehen sich gegenüber, ein Portal zwischen ihnen spiegelt beide | Koop 16 für 2 ⚠ (Median 10), solo 8 ▽. |
| `ra_phasebarrier` | **Phase Barrier** | D | Block 2, Any hero | Gain 7 Block. At the start of your next turn, the hero gains 7 Block. | 9 / 9 | 11 / 14 | Prot | Schild steckt halb in einem Riss, die zweite Hälfte schimmert zeitversetzt aus dem Riss | 14 über 2 Züge. |
| `ra_portalnetwork` | **Portal Network** | P | Skill 2, ALL heroes | ALL heroes gain 2 Portal. | 3 Portal | 3 / 5 | Gate, Inf, Ener | Vier Portale im Kreis, durch Lichtfäden verbunden, Mitte leuchtet | 8 Ladungen im 4er-Koop. |
| `ra_secondforge` | **Second Forge** | R | Skill 1, Self | Forge a Rune: choose 1 of 2.<br>Vanish | Costs 0 | Choose 1 of 3 / Costs 0, 1 of 3 | Inf | Kleiner Amboss, durch ein Portal dahinter glüht eine zweite Esse | ⚠ Runen-Wirtschaft: +1 Rune je Kampf. Forge zählt max. 1× pro Kampf und Karte. |
| `ra_sanctuary` | **Rift Sanctuary** | D | Skill 2, ALL heroes | ALL heroes heal 4 HP. Cleanse 1 debuff from ALL heroes. | 6 HP | 6 / 9 (Cleanse bleibt 1) | Ener, Inf | Kristallkuppel, durch deren Spitze ein ruhiges türkis-violettes Portal Licht herabgießt | Teamheilung. |
| `ra_displace` | **Displace** | D | Skill 1, Enemy | Push. Apply 2 Vulnerable. | 3 Vulnerable | 3 / 5 | Ener, Inf | Gegner kippt rückwärts in einen Wirbel, der sich am Boden öffnet | Push = vorhandenes Keyword (Hook `c3:'blink'` beim Löschen von Blink Shot behalten!). |
| `ra_perpetual` | **Perpetual Engine** | M | Power 2 | Until the end of the fight: At the start of your turn, gain 2 Momentum. | Costs 1 | gain 3 / Costs 1, gain 3 | Inf | Kristall-Zahnrad greift in den Rand eines Portals und treibt den Wirbel an | Treibstoff für Momentum-Runen. |
| `ra_kineticinsight` | **Kinetic Insight** | M | Power 2 | Until the end of the fight: Whenever you spend Momentum, draw 1 card. | Costs 1 | draw 2 / Costs 1, draw 2 | Inf | Auge im Zentrum eines Portals, Pfeile kreisen um den Rand | Einmal pro Karte, auch wenn sie mehrfach Momentum ausgibt (Regel 2.1). |

### Epic (11)

| Key | Name | Build | Typ Kosten Ziel | Text (EN) | Upgrade | Foil F / FU | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `ra_crystalstorm` | **Crystal Storm** | M | Attack 3, Random | Deal 4 damage to a random enemy 4 times. Apply 5 Mark per hit. | 5 damage per hit | 6, 8 Mark / 8, 8 | Val, Vamp, Light, RS, Cuts | Wirbelsturm aus Kristallsplittern quillt aus einem großen, schiefen Riss | 16 + 20 Mark (Median 16). Leinwand für Focus. |
| `ra_boundarrow` | **Bound Arrow** (ersetzt Twin Glyph Bow) | P | Attack 2, Enemy | Deal 10 damage. Gain 2 Might. Relay. | 13 damage | 15 dmg, 3 Might / 20, 3 | Val×2, Vamp, Light, RS×2, Gate×2 | Bogen schießt einen Pfeil, von dem ein Lichtband zu zwei Portalen abzweigt, aus denen Fäuste (Might) leuchten | Einziger **Angriff mit Relay**: Schaden bleibt beim Rift, die Might (Buff) geht durch jedes Portal (1 Might = +4 auf den nächsten Treffer). Solo 10 + 4 = 14, 4er-Koop 14 + 3×4 = 26 verteilt, kostet 3 Portal. Median Epic 2 ≈ 10–12 (R 2 = 10), leicht darüber, dafür Portal-Verbrauch. Keine Bedingung, keine Sonderslots (nicht fehleranfällig). |
| `ra_breach` | **Through the Breach** | P | Attack 2, Enemy | Deal 8 damage. Every hero with Portal deals 4 damage to the target and loses 1 Portal. | 11, 5 | 12, 6 / 17, 8 | Val×2, Vamp, Light, RS×2 | Fünf Pfeile schießen aus fünf Portalen ringsum auf einen Punkt | Koop 4er: 20 ⚠, solo 12. |
| `ra_eventhorizon` | **Event Horizon** | P | Block 3, Self | Gain 8 Block. Until your next turn, heroes with Portal ignore the first attack and lose 1 Portal. | 12 Block | 12 / 18 | Prot, Gate | Schwarzes Portal mit violettem Ring verschluckt eine Axt, die Klinge ist schon halb verschwunden | ⚠ Stark im Koop (bis 4 Angriffe), dafür Portal-Verbrauch. Bosse: auch Bosse (Offene Frage 5). |
| `ra_crystalbastion` | **Crystal Bastion** | D/M | Block 3, ALL heroes | ALL heroes gain 8 Block. Gain 3 Momentum. | 11 Block | 12, 5 Mom / 17, 5 | Prot | Kristallmauer um einen großen leuchtenden Portalkreis im Boden | Area-Block Median 8 + Momentum. |
| `ra_harmonic` | **Harmonic Lattice** | M/D | Skill 2, ALL heroes | Spend all Momentum: ALL heroes gain 1 Strength per 4 Momentum.<br>Vanish | Costs 1 | Costs 1 / Costs 0 | Inf | Kristallgitter, in seinen vier Knoten pulsieren kleine Portale mit Herzen | ⚠ 8 Momentum = +2 Strength für alle, 1× pro Kampf. |
| `ra_gravitylock` | **Gravity Lock** | M/D | Skill 2, ALL enemies | Apply 2 Vulnerable to ALL enemies. Gain 2 Momentum. | 3 Vulnerable | 3, 3 Mom / 5, 3 | Ener, Inf | Gegner unter einem Deckenportal, aus dem violette Schwerkraftringe herabdrücken | Team-Schaden +33 %. |
| `ra_relaybeacon` | **Relay Beacon** | P | Skill 2, Self | This turn, your cards have Relay. | Costs 1 | Costs 1 / Costs 0 | Inf | Kristallturm mit Portal an der Spitze, Strahlen zu drei weiteren Portalen | ⚠ Portal-Ladungen begrenzen. |
| `ra_wormhole` | **Wormhole** | D | Skill 3, Other hero | Give a card in your hand to another hero. It costs 0 and has Vanish. If not played, it vanishes at the end of the hero's turn. | Costs 2 | Costs 2 / Costs 1 | Inf | Wurmloch-Tunnel in Perspektive, vorne eine Hand mit Karte, am Ende eine zweite Hand, die sie empfängt | Nutzer 03.12.: Kosten 3. Die **echte Karte** wandert (keine Kopie) und kommt nie in Deck/Ablage des Empfängers; für den Rift gilt sie als vanished (nach dem Kampf wieder normal in seinem Deck). Nicht wählbar: Runen-erzeugende Karten (Rune Forge, Second Forge, Grand Design, Chalk Rune, Karten mit Rune-Gem), Wormhole selbst. Rune und Gems der Karte wirken beim Empfänger mit. 3 + 0 Energie für eine Karte = teuer, lohnt bei 2–3-Kosten-Karten oder wenn der Empfänger Energie übrig hat ▽. „It costs 0“ aus dem alten Entwurf übernommen (Offene Frage 6). Solo nicht spielbar (kein anderer Held). |
| `ra_livingrunes` | **Living Runes** | R | Power 3 | Until the end of the fight: Whenever you play a card with a Rune, draw 1 card (max 2 per turn). | Costs 2, max 3 per turn | Costs 2 / Costs 1, max 3 | Inf | Runen mit Wurzeln und Augen kriechen wie Pflanzen aus einem Portal | Nutzer 03.12.: Grenze 2 (upgraded 3). Foil = 1 billiger, Grenze nicht erhöht (Regel 8). Motor des Runen-Decks. |
| `ra_openrift` | **Open Rift** | P | Power 2 | Until the end of the fight: At the start of your turn, the hero with the fewest Portal gains 1 Portal. | Costs 1 | gain 2 / Costs 1, gain 2 | Inf | Riesiger Riss am Nachthimmel über einer Bergsilhouette, Sterne strömen heraus | Portal-Motor. |

### Legendary (8) – je ein Build-Schlüssel

| Key | Name | Build | Typ Kosten Ziel | Text (EN) | Upgrade | Foil F / FU | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `ra_granddesign` | **Grand Design** | R | Skill 2, Self | Forge a Rune 3 times: choose 1 of 3 each time.<br>Banish | Costs 1 | Choose 1 of 4 / Costs 1, 1 of 4 | Inf | Großer Bauplan, auf dem drei Portale gleichzeitig aufreißen und je eine Rune entlassen | 3 Runen für den Run. ⚠ Wirtschaft, aber Banish. |
| `ra_runeheart` | **Runeheart Bow** | R | Attack 3, Enemy | Deal 3 damage twice. +4 damage per hit for every different Rune socketed in your deck. | 4 damage per hit, +5 | 5, +6 / 6, +8 | Val, Vamp, Light, RS, Cuts | Bogen mit Kristallherz, zwei Pfeile fliegen in ein Portal, die Herzfacetten sind Runen | Nutzer 03.12.: 2 × 3, Bonus +4 bleibt (pro Treffer). ⚠ **Deutlich stärker als vorher:** 2 Sorten = 22 (vorher 14), 4 Sorten = 38 (vorher 22), 6 Sorten = 54. Median L3 = 15–16. Runen nicht mehr überschreibbar und nur ~1 pro Kampf → 4–6 Sorten ab Akt 2 realistisch. Mehrfachtreffer: kein doppelter Einzeltreffer-Gem mehr. Alternative mit gleichem Gesamtwert wie bisher: „+2 damage per hit“ (Offene Frage 9). |
| `ra_singularity` | **Singularity** | M | Attack 3, Area | Area Attack. Deal 4 damage.<br>`cnd(mom1)` Spend all Momentum: +3 damage per Momentum. | +4 per Momentum | 6, +5 / 6, +6 | Val, Light, RS | Schwarz-violette Kugel mit Akkretionsring zieht Licht und Splitter in sich hinein | 10 Momentum = 34 auf alle ⚠ (Median L3 16 Einzelziel). ⚠ Mit Rune of Impact (Regel 2.1, beide Boni): 10 Momentum = 4 + 30 + 20 = 54 auf jeden Gegner. Im Sim prüfen; Notbremse wäre Impact nur auf Einzelziel-Karten. |
| `ra_prismcitadel` | **Prism Citadel** | P/D | Block 3, ALL heroes | ALL heroes gain 10 Block and 2 Portal. | 13 Block | 15, 3 Portal / 20, 3 | Prot, Gate | Prisma-Festung, deren Fenster echte Portale mit Sternen sind | Area-Block L ≈ 25/4 = über Median, + 8 Ladungen. |
| `ra_grandnexus` | **Grand Nexus** | D | Skill 2, ALL heroes | ALL heroes gain 1 Energy and draw 2 cards.<br>Vanish | Costs 1 | draw 3 / Costs 1, draw 3 | Know, Inf | Zentrales Portal mit Kristall, vier Strahlen zu vier kleineren Portalen | Reiner Team-Schub, 1× pro Kampf. |
| `ra_infinitecorridor` | **Infinite Corridor** | P | Power 3 | Until the end of the fight: Relay no longer uses up Portal. | Costs 2 | Costs 2 / Costs 1 | Inf | Ineinander liegende Portalringe in Tunnelperspektive, endlos nach hinten | ⚠ Mit Conduit/Measure Twice: jedes Relay an alle. Portal muss trotzdem erst gegeben werden. |
| `ra_keystone` | **Keystone** | R/P | Power 3 | Until the end of the fight: Your cards with a Rune have Relay. | Costs 2 | Costs 2 / Costs 1 | Inf | Schlussstein eines Torbogens, unter dem der Bogen selbst als Portal wirbelt | Brücke R ↔ P. |
| `ra_kineticbulwark` | **Kinetic Bulwark** | M/D | Power 3 | Until the end of the fight: At the end of your turn, ALL heroes gain Block equal to your Momentum. | Costs 2 | Costs 2 / Costs 1 | Inf | Kristallwand kreist um ein Portal, Pfeile prallen an ihr ab | Spannung: Momentum halten = Teamschutz, ausgeben = Schaden. ⚠ 10 Mom = 10 Block je Held je Zug. |

Hover-Keywords je Karte (`c3kw`): Portal, Relay, Rune, Momentum, Mark, Weak, Vulnerable, Might, Strength, Pull, Push, Piercing, Initiate, Vanish, Banish, Cleanse – so wie im Text.

---

## 6. Edelsteine (Regel 13)

| Gem | Status | Regel |
|---|---|---|
| `riftgem` Rift Shard | bleibt | +(t−1) Schaden pro **gesockelter Rune** im Deck, nur Angriffe; Einzeltreffer doppelt. Wirkt jetzt wieder, weil Runen jeden Kampf entstehen. |
| `foldgem` Fold | bleibt | Kostet 1 weniger, wenn du diesen Zug schon eine Karte mit Rune gespielt hast. Nur Karten mit Kosten ≥ 1. |
| `runegem` Rune | umbauen | „The first time this card is played each fight: Forge a Rune (random Common or Uncommon).“ minTier 5. Nicht auf Rune Forge/Second Forge/Grand Design. |
| `relaygem` **Mercy Gate** (neu, Nutzer 03.12.; adj „Merciful“, Farbe Grün-Violett `#8fd6b4`) | neu, `spec:'rift'`, **minTier 2** (Uncommon/blau) | „When played: every hero with Portal heals ${t−1} HP.“ → Uncommon +1, Rare +2, Epic +3, Legendary +4, Prismatic +5. **Nur auf Self-only-Karten** (`selfOnly`/Ziel Self, z. B. Crystal Ward, Measure Twice, Conduit, Blueprint, Prism Screen, Vector Shift, Anchor Point, Rune Forge-artige Skills; nicht auf Powers, nicht auf Karten mit Gegner- oder Heldenziel), sonst `canSocket`-Grund „Only on Self cards“. Kein Einzeltreffer-Doppelwert (keine Angriffe). Verbraucht **kein** Portal. Hat die Karte Relay, kommt die Heilung mit dem Relay an dieselben Helden (nicht doppelt). Der Rift selbst heilt mit, wenn er Portal hat (sofort, nicht über Time Fold). Solo: nur Selbstheilung, wenn der Rift Portal hat ▽ (Absicht: Koop-Gem). **Prismatic (Regel 13b), im Deck:** „At the end of each fight, every hero with Portal heals 3 HP.“ +3 pro Kopie, max 9. Anzeige über Status „Prismatic“. Rune Forge hat keinen Slot für Runen, Gems gehen normal. |
| `gategem` **Gateway** (neu) | neu, minTier 3, `spec:'rift'` | „When played: the hero with the fewest Portal gains 1 Portal.“ Einzeltreffer-Angriffe 2 Portal (Regel 13). Nicht auf Powers. **Prismatic-Stufe (Regel 13b), im Deck:** „At the start of each fight, the hero with the fewest Portal gains 1 Portal.“ (Vorlage `tools/prism_gems_plan.md`) |

Runen und Gems: Shelter verbietet angriffs-only Gems (beidseitig, s. 2.3). Mercy Gate + Rune of Breadth (Self → ALL heroes): Karte ist dann nicht mehr Self-only → Gem und Rune schließen sich aus (beidseitig, Grund „Only on Self cards“). Gem-Spalte der Karten: `Mercy` bei allen Self-Karten mit Kosten ≥ 0 ergänzen (Umsetzer, nach Ziel-Feld). Wormhole ist „Other hero“ → kein Mercy Gate. Mending wandelt den Protection-Gem mit um (+t Block → +t/2 Heilung, min. 1). Breadth/Focus skalieren Gem-Zahlen mit.

---

## 7. Startdeck, Buddy, Gift, Sim-Bot

**Startdeck** (Format `ev2/c30/starters.js`, nutzt die neuen Archer-Grundkarten aus `archer_rework.md`):
```js
['ranger', 'rift', ['ar_loosearrow','ra_riftshot','ra_riftshot','ra_shardvolley','ra_shardfall','ar_crouch','ra_crystalward','ra_waystone','ra_measure','ra_runeforge']],
```
5 Attack, 3 Block, 2 Skill. Zeigt: Rune Forge (Initiate) + Rune-Slots auf allen Karten, Momentum (Rift Shot, Shard Volley, Typwechsel, Ausgabe bei Shardfall), Portal (Waystone) + Relay (Crystal Ward, Measure Twice). Keine Start-Runen (Nutzer 03.12.).

**Buddy** (`BUDDY_CLASS.rift`, 2 Mods, nur bestehende Felder):
`[{add:{blockAll:3}, label:'Crystal Lattice: ALL heroes gain 3 Block'}, {add:{allyDraw:1, block:3}, label:'Riftwalk: an ally draws 1, +3 Block'}]`

**Soulforger-Gift** `giftrift` (eigenes Bild bleibt): Attack 0, „Deal 4 damage. The hero with the fewest Portal gains 1 Portal. Gain 1 Momentum.“ (`runeScale` raus).

**Sim-Bot:** Rune Forge immer zuerst spielen; Rune wählen nach Deck: Support-Deck → Passage/Mending/Shelter/Valor, Schaden → Impact/Focus/Twinning. Einsetzen: Impact auf billige Einzel-Angriffe, Passage auf Block-/Draw-Karten, Breadth auf Scaffold/Trace the Lines. Relay-Karten erst spielen, wenn mindestens 1 anderer Held Portal hat; Portal an Helden ohne Portal verteilen. Momentum-Runen bei ≥ 6 Momentum auslösen, Karten mit eigener Spend-Zeile bevorzugt mit Momentum-Rune belegen (Regel 2.1). Runen nicht auf belegte Slots; am Lagerfeuer nur Unsocket wählen, wenn eine Rune auf einer entfernten/schlechten Karte sitzt (sonst Rest/Upgrade). Mercy Gate auf Relay-Self-Karten. Wormhole nur im Koop, bevorzugt teure Karten an Helden mit freier Energie.

---

## 8. Redundanz-Tabelle (Karte → Rolle, keine zwei gleich)

| Karte | Rolle |
|---|---|
| Rift Shot | Einzel-Angriff + 2 Momentum |
| Shard Volley | Area-Angriff + Momentum |
| Glint Arrow | Angriff + Mark, Draw wenn Rune |
| Shardfall | Angriff, Momentum → Teamblock |
| Crystal Ward | Self-Block mit Relay |
| Waystone | Block + 1 Portal auf Ziel |
| Scaffold | großer Ally-Block (Runen-Leinwand) |
| Prism Screen | Block, Draw ab 3 Momentum |
| Open Portal | Portal-Setup + Draw |
| Measure Twice | 0-Kosten-Draw mit Relay (Karten weitergeben) |
| Trace the Lines | Weak + Mark + Momentum |
| Blueprint | Draw + Rabatt für Rune-Karte |
| Gateway Arrow | Angriff, Portal an Schwächsten (Portal-Zahl) |
| Rift Hook | Angriff + Pull (Positionierung) |
| Glyph Barrage | Mehrfachtreffer, +1 Treffer mit Rune |
| Shatter Line | Area, Momentum pro getroffenem Gegner |
| Vector Shift | Block, Momentum pro Kartentyp |
| Anchor Point | Block, Bonus für alle Portal-Helden (kein Verbrauch) |
| Conduit | Energie mit Relay (Energie weitergeben) |
| Crystal Mend | Heilung mit Relay |
| Chalk Rune | Kampf-Rune auf Handkarte |
| Kinetic Transfer | Momentum → Energie für einen Helden |
| Riftwalk | Draw für beliebigen Helden |
| Runic Resonance | Power: Rune-Karte → Momentum |
| Inscribed Bolt | Schaden pro Rune-Karte auf der Hand |
| Rift Lance | Piercing-Angriff |
| Refraction Volley | Area + Weak für alle |
| Mirror Shard | Block für Verbündeten und sich selbst |
| Phase Barrier | Block jetzt + Block nächster Zug |
| Portal Network | Portal an ALLE |
| Second Forge | zusätzliche Rune pro Kampf |
| Rift Sanctuary | Teamheilung + Cleanse |
| Displace | Push + Vulnerable |
| Perpetual Engine | Power: Momentum pro Zug |
| Kinetic Insight | Power: Spend → Draw |
| Crystal Storm | Random-Mehrfachtreffer + Mark |
| Bound Arrow | Angriff mit Relay (Might an alle Portal-Helden) |
| Through the Breach | Portal → Zusatzschaden (Verbrauch) |
| Event Horizon | Portal → Angriff verschlucken |
| Crystal Bastion | Area-Block + 3 Momentum |
| Harmonic Lattice | Momentum → Strength für alle (1× pro Kampf) |
| Gravity Lock | Vulnerable an ALLE + Momentum |
| Relay Beacon | alle Karten diesen Zug Relay |
| Wormhole | echte Handkarte an Verbündeten weitergeben (3 Energie) |
| Living Runes | Power: Rune-Karte → Draw |
| Open Rift | Power: Portal pro Zug |
| Grand Design | 3 Runen auf einmal (Banish) |
| Runeheart Bow | Schaden pro Runen-Sorte im Deck |
| Singularity | Momentum → Area-Schaden |
| Prism Citadel | Area-Block + Portal an alle |
| Grand Nexus | Energie + Draw für alle |
| Infinite Corridor | Power: Relay ohne Verbrauch |
| Keystone | Power: Rune-Karten haben Relay |
| Kinetic Bulwark | Power: Momentum → Teamblock jeden Zug |

Bewusste Paare: Bound Arrow vs. Rune of Valor (Might ohne Momentum über Portal vs. Might für alle aus Momentum); Bound Arrow vs. Through the Breach (Portal gibt Buff vs. Portal gibt Schaden); Crystal Ward vs. Rune of Passage (Karte hat Relay schon, Rune macht beliebige Karte zur Relay-Karte); Singularity vs. Rune of Impact (Area-Finisher vs. Einzelkarte aufwerten); Harmonic Lattice vs. Rune of Valor (dauerhafte Strength 1×/Kampf vs. Might jederzeit); Second Forge vs. Grand Design vs. Chalk Rune (1 Rune pro Kampf / 3 Runen einmalig / nur Kampf-Rune).

---

## Notiz für den Umsetzer
- Reihenfolge: erst `archer_rework.md` A (Löschung) und die Archer-Grundkarten, dann dieses Dokument. Push-Hook `c3:'blink'` (Blink Shot) und Glossar „Push“ **nicht** mitlöschen (Displace nutzt ihn).
- Neue Logik als Modul `ev2/c30/rift2.js` (+ `rift2_art.js` für 55 Kartenbilder + 10 Runen-Symbole + Portal/Relay/Time-Fold-Icons), eingehängt in `c30.py`. Runen-Effekte zentral in `applyRune(s, c)` nach `applyFoil` im `stats()`; Text über `cardDesc`-Hülle (violette Spans).
- `canSocket`-Hülle für Runen-Kompatibilität (Tabelle 2.3) und für Shelter ↔ angriffs-only Gems.
- Checkliste Subklasse (Nutzer erinnern!): 55 Kartenbilder (eigene, keine doppelten), 10 Runen-Symbole, Startdeck, Passivtext + `SPEC_PASSIVE_ICON` (rift bleibt `runeIcon` oder neues Portal-Symbol), Avatar unverändert, Rollen (Support/Damage), Hover-Keywords Portal/Relay, Status + Glossar (Abschnitt 4), `BUDDY_CLASS`, Soulforger-Gift, Spec-Gems (Abschnitt 6), Angriffs-Animationen (Einzel: Rift Shot; Multi: Glyph Barrage; Area: Shard Volley; Pierce: Rift Lance), Todes-Animation unverändert, Ruhe-Moment, Sim-Bot (Abschnitt 7), Balance-Test.
- Alle Varianten testen (normal, Upgrade, Foil, Foil+Upgrade) **und** jede Rune auf mindestens einer Karte jeder Kompatibilitätsklasse rendern.
- `buffs-mehrfach.md` (Projekt-Dok) um Abschnitt 4 ergänzen; Projekt-Sync macht der Hauptchat.
- Spielstand-Migration für alte Runen (Abschnitt 1, letzte Zeile). Falls ein Zwischenbuild `ra_twinglyph` schon enthielt: Karte in `ra_boundarrow` umwandeln, zweite Rune in den Beutel.
- **Momentum-Regel 2.1** zentral umsetzen (`s.momSnap` im Spielzug, alle Spend-Effekte lesen den Schnappschuss, Abzug einmal) – gilt auch für bestehende Ranger-Karten anderer Subklassen, sobald sie mit Runen/Gems kombiniert werden. Test: Singularity + Impact, Shardfall (Spend 3) + Valor, Kinetic Insight zieht 1×.
- **Wormhole:** Karte aus der Hand des Rift entfernen (für ihn `vanished` bis Kampfende), beim Empfänger als Leihkarte (`c.wormFrom = riftId`, `vanish:true`, Kosten 0) auf die Hand; am Ende des Empfängerzugs aus dessen Hand löschen, nie in dessen Deck/Ablage/Exhaust-Zählung. Netzwerk: Karte über die normale Hand-Synchronisation, Empfänger sieht den Hover „Wormhole“. Nach dem Kampf ist die Karte wieder im Deck des Rift (Deck-Kopie unberührt, nur Kampf-Instanz wandert).
- **Lagerfeuer Unsocket mit Runen** (2.5): `canUnsocket` für Runen nur beim Rift; Texte im Lagerfeuer-Knopf nur beim Rift ändern, andere Helden sehen den alten Text.
- **Rune Forge `noRemove`** an allen Entfern-/Tausch-/Verwandel-Stellen (2.2).
- **Mercy Gate** in `GEMS`, `SPEC_GEMS.rift`, Prismatic-Tabelle (`prismDeckN`), Gem-Bild (eigenes Symbol: Portal-Oval mit Herz).
- Neue Statussymbole (Portal, Time Fold, alle Power-Buffs aus Abschnitt 4) mit `tests/stfit_measure.py` auf die Status-Kachel prüfen, Korrektur über `ST_FIT` (Regel 11b). Kartenbilder und Runen-Symbole mit sehr dezentem Glanz (Regel 1b).
- `riftgem`/`runegem` haben schon Prismatic-Fähigkeiten? Falls nicht: beim Umbau von `runegem` eine „im Deck“-Fähigkeit ergänzen (Regel 13b).

## Offene Fragen
Erledigt durch Nutzer 03.12.: alt 1 (Überschreiben: nein), 2 (Rune Forge nicht entfernbar), 3 (keine Start-Runen), 6 (Wormhole: neu gestaltet, Abschnitt 5).
1. **Rune am Lagerfeuer entfernen:** zurück in den Beutel (Entwurf, wie Gems) oder zerbricht sie? Zurück macht Umbauen leicht, Zerbrechen ist ein echter Preis.
2. **Runen-Seltenheit an Akte koppeln** (Epic-Runen erst ab Akt 2)? Entwurf: feste Gewichte 45/30/20/5.
3. **Event Horizon gegen Bosse:** volle Wirkung oder nur 50 %?
4. **Rune of Shelter/Mending:** Kartentyp bleibt Attack (rot), obwohl die Karte nur Block gibt. Ok, oder Typ umstellen?
5. **Wormhole:** Kostet die gegebene Karte beim Empfänger 0 (Entwurf, aus der alten Fassung) oder ihre normalen Kosten? Mit normalen Kosten wäre Wormhole (3 Energie) sehr schwach ▽. Und: Powers weitergeben erlaubt (Entwurf: ja, Ranger-Buffs wie Momentum laufen beim Nicht-Ranger leer)?
6. **Bound Arrow** als Ersatz ok (Angriff + Might mit Relay)? Alternative: „Deal 10 damage. Gain 6 Block. Relay.“ (Block statt Might, defensiver).
7. **Mercy Gate:** Name ok? Heilung ohne Portal-Verbrauch und auch für den Rift selbst ok?
8. **Momentum-Regel 2.1** gilt auch für Abzug bei festen Schwellen: Momentum sinkt um die größte einzelne Ausgabe (nicht die Summe). Einverstanden?
9. **Runeheart Bow:** +4 **pro Treffer** (Entwurf, wörtlich) verdoppelt den Bonus (4 Sorten = 38 statt 22). Oder +2 pro Treffer (gleicher Gesamtwert wie vorher)?
11. **Anchor Point / Event Horizon / Phase Barrier + Passage** (Audit P3 bis P5): sperren oder Doppelung zulassen? Empfehlung: Anchor Point sperren, Event Horizon prüft Portal vor dem Relay-Verbrauch, Phase Barrier relayt den verzögerten Block nicht.
12. **Breadth auf Mirror Shard** (Rift steckt in ALL, doppelte 8) und auf Relay-Karten: sperren (Empfehlung, Regel in 2.3 eingetragen)?
13. **Hero-Draw/Energy bei Breadth/Focus** skalieren oder unverändert (Empfehlung: unverändert)? Focus auf Gruppeneffekte ohne Ziel ALL (Shardfall-Block, Anchor Point) zulassen (Empfehlung: nein)?
14. **Mehrziel-Definition:** Pierce wie Area, Hindrance auf jeden getroffenen Gegner, Random auf den ersten Treffer; Breadth/Focus auf Pull/Push sperren?
15. **Shelter auf Area:** Block pro Treffer (nicht Summe)? Shelter auf Shatter Line und Through the Breach sperren (Empfehlung: ja)?
16. **Shelter auf Bound Arrow:** neuer Block wird relayt (Sim-Fall) oder Shelter auf Relay-Karten sperren?
17. **Powers:** Twinning, Hindrance, Valor wären wirksam (24 Paare). Ausschluss bewusst oder zulassen?
18. **Stillness auf 0-Kosten-Karten** (Measure Twice, Kinetic Transfer): nur Retain zulassen (Empfehlung: ja)?
19. **Time Fold:** Obergrenze wartender Effekte (Vorschlag 4)?
20. **Wormhole-Leihkarte und Runen:** Runen ruhen (Empfehlung, desync-sicher) oder wirken mit, wie in Abschnitt 5 steht? Momentum-Runen sind bei Nicht-Rangern sonst tot.
21. **Chalk Rune:** Zufallsrune nur aus kompatiblen Runen; zählt sie für Runeheart Bow (Empfehlung: nein)?
10. Balance-Spitzen im Sim prüfen: Singularity + Impact (54 Area), Conduit + Twinning + Infinite Corridor, Kinetic Bulwark, Runeheart Bow spät im Run, Bound Arrow im 4er-Koop.
