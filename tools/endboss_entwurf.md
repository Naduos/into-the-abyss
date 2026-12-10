# Finaler Endboss + Vorbereitungsraum „Sanctum of the Last Hope“ (Entwurf, Rev. 2)

Stand: 10.12.2026, Rev. 2 nach Nutzer-Entscheidungen. Nur Entwurf, nichts am Spiel geändert. Spieltexte Englisch, Rest Deutsch.
Name des Bosses (final, Nutzer 10.12.): **Ommathra, It That Remembers**.
Quellen der Ist-Werte (gezielt nachgeschlagen): `BOSS_PHASES`/`c3BossThr`/`c3BossCapAt` (`ev2/c30/mech.js`, `bosses2.js`), `roomMult`, `PARTY_HP`/`PARTY_DMG`/`ENEMY_HP_MULT`/`MV`, `victory()`/`runWon()`, `enterMap()`/`showDeeperChoice()`/Aktion `deeper`, `ev2VoteDone`, `cbVotePips`, `enrage.js`, `updateRoomLabel` (`#fightNo`), `recap.js`, `achievements.js` + `ach_defs_core.js`, `difficulty.js`/`hardmods.js`/`hardmode.js`, `lbscore.js`, `mainmenu2.js` (Menü-Auge), `tools/bosssim.js`, `tools/balance_2026-12-08.md`.

---

## Entschieden (Nutzer, 10.12.)
1. **Name (final):** **Ommathra, It That Remembers** (Nachtrag 10.12.).
2. **Vorbereitungsraum:** **keine Heilung**. Pro Held: 1 Karte upgraden, 1 Karte entfernen, dazu ein Shop. Gekaufte Gems kann man direkt im Raum in einem Gem-Fenster fusen und in Karten einsetzen. Name in Richtung „Last Hope“ (Abschnitt 1.3).
3. **Niederlage gegen den Endboss = Run verloren.** Wer tiefer geht, riskiert etwas (Folgen in 1.4).
4. **Gelernte Quelle wieder vorne → zweitbeste Quelle lernen**, sofern sie über dem Mindestwert liegt (3.3).
5. **Achievement 4 = Never Twice.**
6. **„2.5-Modus“ = Score-Faktor ≥ ×2.5** (Kategorie Abyssal) bestätigt.
7. **Phase 2 neu:** Die Echoes spielen echte Karten aus dem Deck ihres Helden, bis 5 Energie verbraucht sind; Powers je nur einmal pro Kampf (4, Phase 2).
8. **Phase 4 neu:** Jedes Lernen stapelt +25 % Resistenz auf die Quelle, Cap 75 % (3.4, Phase 4).
9. **Balance:** Rundenschätzung je Phase und Umgang mit der Eskalation (Enrage) in Abschnitt 5.
10. **Abstimmung nach jedem Biom-Boss im Event-Stil**, nach Raum 40 mit eigener Szene (Abschnitt 1.1/1.2).
11. **Name final:** Ommathra, It That Remembers.
12. **Phase 3 = Reset (Nachtrag 10.12.):** genau **ein Kristall pro Held** (mit mind. einer gelernten Quelle). Zerstört → **alle** Resistenzen gegen diesen Helden zurückgesetzt. Kristalle nehmen von allem vollen Schaden (Memory gilt für sie nicht). Am Lock 25 % (Ende Phase 3) lernt er **nichts**.
13. **Phase 4 live lernen mit DoT und Thorns (Nachtrag 10.12.):** Quellen je Held wie in 3.1 (Karten-Key, je DoT-Art, Thorns, Diener, Cover, Fallen, `fx:`). Zweimal hintereinander dieselbe Top-Quelle → +25 %, Cap 75 %. Runden-Fenster für DoT-Ticks in 3.3b.
14. **Echoes sind echte Spiegel (Nachtrag 10.12.):** Sie haben die Subklassen-Passive ihres Helden und nutzen Thorns, Block-Boni, Strength/Might, DoT-Auftrag, Ressourcen (eigene Zähler) wie der Held. Ziele umgedreht. Tabelle je Subklasse in „Echo-Passiven je Subklasse“ (Phase 2).
15. **Echoes spürbar hart (Nachtrag 10.12.):** Deckel neu: eigener Zug max. **75 %** der max HP des Helden, Rückschläge außerhalb des Zugs max. **50 %** pro Runde, DoT max. **20 Stapel pro Held und Runde**. Genutzt werden auch Invisible, Einfrieren, Buff-Entfernen, Runen, Marks, Deserves a Beating (umgedreht, mit Gegenspiel) sowie Diener (Tidecaller) und Fallen. Nicht genutzt: Karten ziehen, Energie. Schadensfaktor neu **× 0,7** (Begründung bei „Werte“).
16. **Nachtrag 10.12. (Echoes, Eskalation, Raum):** Echo-Regeln gelten **für alle gleich, auch solo** (Faktor 0,7, Echo-HP 54, solo nicht immun). Solange das Echo eines Helden lebt, nimmt Ommathra von diesem Helden **75 % weniger** Schaden. Am Lock 50 % sterben **alle Echoes sofort**. Raumname aus „Sanctum“ + „Last Hope/Last Bastion“ (Empfehlung **Sanctum of the Last Hope**). Eskalation für Ommathra **halb so stark (+5 % je 3 Runden), durchgehend** ohne Reset. Resistenzen nicht zerstörter Kristalle **bleiben** (bestätigt).
17. **Echo-Mechaniken wie beim Helden (Nachtrag 10.12.):** Invisible auf dem Echo: Einzelziel-Angriffe treffen mit **halbem Schaden**. Ice: Echoes legen je Held höchstens **8 Ice pro Runde**; es gilt die echte Spielregel (10 Ice → Frozen, nächster Zug fällt aus, nie zwei Züge hintereinander) → Einfrieren braucht mind. 2 Runden Aufbau. Alle anderen Mechaniken ohne Sonder-Gegenspiel und ohne Sonderdeckel: nur Zielumkehr + allgemeine Obergrenzen (75 % / 50 % / 20 DoT-Stapel).
18. **Obergrenzen unsichtbar (Nachtrag 10.12.):** Faktor 0,7 und die Grenzen 75 % / 50 % / 20 DoT-Stapel / 8 Ice erscheinen **nirgends** als Text, Tooltip oder Statussymbol. Sie wirken nur über die Absichten. Hover über ein Echo zeigt seine Karten dieses Zugs als echte Karten (`makeCard`) mit bereits eingerechneten Werten und umgedrehten Zielen. Es soll sich anfühlen wie gegen sich selbst zu spielen.
19. **Spiegel-Diener wie Tidecaller-Diener (Nachtrag 10.12.):** nicht angreifbar (auch nicht durch Area/Splash), verschwinden nur mit dem Tod des Echos oder am Lock 50 %. Gleiche Regeln wie beim Helden (max. `SERVANT_MAX` = 5, Depth-Kosten, Handeln am Zugende), Darstellung wie beim Helden über dem Echo.
20. **Nachtrag 10.12.:** Raumname final **Sanctum of the Last Hope**. Abstimmung nach Raum 40 **wie nach den anderen Bossen**: der Run endet nur, wenn alle „Leave the Abyss“ wählen, sonst geht es tiefer. **Menü-Auge** bekommt nach dem ersten Sieg über Ommathra eine feine Narbe über dem Lid und blinzelt langsamer (Bild folgt vom grafiker).
21. **Echo-Karten nie 0 (Nachtrag 10.12.):** angezeigter Schaden je Karte mindestens 1; besser: die Grenzen schon bei der Kartenauswahl berücksichtigen, damit keine Karte auf fast nichts schrumpft (Regel „Budget-Planung“ in Phase 2).
22. **Nachtrag 10.12. abends (Nutzer, gilt vor allen älteren Angaben):** Aktiver Deckel je Held im Echo-Zug: **Normal 75 %, Hard 100 %** der max HP. Block/Heilung der Echoes: Normal × 0,75, **Hard nicht reduziert (× 1)**. Echoes übernehmen die Karten **genau wie im Heldendeck, inkl. Gem-Effekte** (Gems wirken und werden auf den Hover-Karten gezeigt). Der Echo-Schaden erscheint als **Schadens-Vorschau auf den getroffenen Helden** (in die bestehende Anzeige „was man abbekommt“ eingerechnet). Raum-40-Szene v4 abgenommen; „Descend Further“ behält sein Bild mit Auge.
22. **Letzte Entscheidungen (Nachtrag 10.12.):** Fortschritts-Rauten **Variante A**; dafür rückt das Affix-Symbol oben etwas nach rechts (alle Affix-Animationen mitziehen, Notiz 10). Team-weite Effekte der Echoes auf Ommathra: **Block und Buffs ja, Heilung nein**. **Reflect gilt auch solo** normal. Damit ist der Entwurf vollständig.
23. **Nachtrag 11.12. (Nutzer, ersetzt den 50-%-Rückschlagdeckel für Thorns und Cover):** Thorns und Cover auf Spiegelbildern haben ein **Stapel-Limit von 30** (Überschuss verfällt, im Tooltip nicht erwähnt); für Thorns und Cover gilt **kein** 50-%-pro-Runde-Deckel mehr (Schaden × 0,7 bleibt). Andere reaktive Effekte (z. B. Fallen) behalten den 50-%-Deckel. Außerdem wirken bei Echoes jetzt gespiegelt: **Taunt** (das tauntende Echo rückt nach vorn, Einzelziel-Angriffe der Helden müssen es treffen, solange der Taunt dauert), **Fallen** (liegen sichtbar unter dem Helden, lösen aus, wenn dieser Held eine Attack-Karte spielt; Werte × 0,7, 50-%-Deckel), **Cover** (greift ein Held Ommathra oder ein Echo mit Cover an, schießt das Echo zuerst auf ihn) und beim **Diss Rapper** Ovation (Echo + Ommathra), Shutdown (alle Helden) und Tumult.

---

## 0. Ist-Stand (kurz)

| Thema | Stand im Code |
|---|---|
| HP-Locks | `c3BossThr`: Bosse mit `BOSS_PHASES` → Locks 66,7/33,3 % (Vaelor 50 %). `c3BossCapAt`: ein Treffer geht nicht unter die Schwelle, jede Schwelle greift einmal (`e._bsUsed`), beim Erreichen **20 % max HP als Shield**. Optik: Ketten + Schloss auf der HP-Leiste, `c3BossChainBreak`, Phasen-Moment `c3BossPhaseFx`. Phase-Enter über `BOSS_PHASES[key][n].enter`. |
| Skalierung | HP = Basis × `roomMult(r,'boss')` × 1,75 × `PARTY_HP` (0,38/1/1,8/2,7) × `easyF` (Hard +5 %). Raum 40: mult 2,185. Aktionen × `MV` 1,45 × mult, Einzelziel × `PARTY_DMG` (0,72/1/1,18/1,42). |
| Basis-HP Bosse | Morrgan 142, Malgrath 130, Vaelor 140, Khepri 150, Gearheart 150. Khepri in Raum 40, 2 Helden ≈ 574 HP, Devour the Sun F20 ≈ 63. |
| **Eskalation (Enrage)** | `ev2/c30/enrage.js`: **alle Gegner** (auch Bosse, Summons) machen **alle 3 Kampfrunden +10 % Schaden, stapelnd, aus `S.round`**: Runde 1–3 +0 %, 4–6 +10 %, 7–9 +20 %, 10–12 +30 % … (unsichtbar, nur in den Absichtszahlen, mind. +1). Anwendung in `c3AtkMod`. Abschaltbar `__ENRAGE_OFF`. |
| Abstimmung nach Biom-Boss | `enterMap()` → `showDeeperChoice()` (nur Raum 10/20/30): **einfaches Overlay** „Biome N cleared!“, Text, zwei Knöpfe **End run** / **Go deeper**, Zähler „Every player votes (n/N)“. Aktion `deeper`: alle Slots müssen stimmen; **Run endet nur, wenn alle „End run“ wählen**, sonst `enterMap()` → `chooseBiome()`. Nach Raum 40: keine Abstimmung, `victory()` → `runWon()`. |
| Event-Abstimmung | `ev2VoteDone` (alle müssen stimmen, Host kann nicht überspringen), Marker `cbVotePips` mit Kartenrücken, Szenenbilder `evscene.js`/`ev_scene_0812.js`, Auswahl-Animation `evoptfx.js`. |
| Schwierigkeit | Easy ×0,6, Normal ×1, Hard ×1,5; Hard-Modifier multiplizieren (5× 1,10, 4× 1,05), max ≈ 2,94. Abyssal = `achMult() >= 2.5`. |
| Leaderboard | `LB_FIGHT_BASE` [100,150,210,280], +4 %/Raum, `LB_TYPE_MULT` n 1 / e 1,6 / b 2,5, Win +500, Clear +1000. Biom-4-Boss ≈ **952**. |
| Sim | `tools/bosssim.js` startet Bosskämpfe mit **Startdecks**; laut `balance_2026-12-08.md` schafft der Bot keinen Sieg und scheitert meist an Raum 10. Für einen Endboss mit Spätspiel-Decks ist das **nicht aussagekräftig** → Abschätzung in Abschnitt 5 rechnerisch. |

---

## 1. Ablauf im Run

```
Raum 10/20/30: Biom-Boss besiegt → Belohnungen → Abstimmung im Event-Stil (1.1): Go deeper / End run
Raum 40:       Biom-Boss besiegt → Belohnungen (wie bisher volle Heilung) → Abstimmung „The Abyss Is Not Done“ (1.2)
      ├ Leave the Abyss  → runWon() wie bisher (Sieg)
      └ Descend Further  → Sanctum of the Last Hope (1.3) → Ommathra
                               ├ Sieg     → Final-Sieg
                               └ Niederl. → Run verloren (1.4)
```

### 1.1 Abstimmung nach jedem Biom-Boss im Event-Stil (Umbau von `showDeeperChoice`)
**Ist:** einfaches Overlay mit zwei Knöpfen (s. o.).
**Neu:** eigener Event-artiger Bildschirm (gleiche Bausteine wie Events, aber kein Event-Eintrag, kein Event-Banner):
- **Startbild:** Szenenbild passend zum **besiegten Boss/Biom** (Tabelle unten), oben Titel, darunter 2 kurze Absätze.
- **Optionen als bebilderte Karten** (Event-Optionskarten, Hover wie Events), je mit kurzer Auswahl-Animation 0,7–1,8 s und leisem eigenem Klang (Regel 16, Rezept `evoptfx.js`).
- **Abstimmungs-Marker** wie bei Events (`cbVotePips`, Kartenrücken auf der gewählten Karte, Spielerfarben). Jeder Spieler muss stimmen, der Host kann nicht überspringen. Bis alle gestimmt haben, kann man die eigene Stimme noch ändern (wie bei Events).
- **Regel bleibt wie heute:** Der Run endet nur, wenn **alle** „End the run“ wählen; sonst geht es weiter. Text dazu in der Fußzeile: „The run only ends if everyone chooses to end it.“ (nur im Koop).
- Solo: direkte Wahl, kein Marker.
- Speichern/Fortsetzen: unverändert über `S.phase = 'deeper'` und `S.deeperVote`.

Titel: **<Biome name> Cleared** (z. B. „The Raging Woods Cleared“).
Optionskarten (für alle Biome gleich):
- **Go Deeper** – „Descend into the next biome.“ Bild: Steinstufen, die in neues Licht/Nebel hinunterführen, Laterne am Rand.
- **End the Run** – „Leave the abyss with your victory.“ Bild: Seil und Strickleiter nach oben, Tageslicht von oben, Rucksack mit Beute.

| Besiegter Boss | Text (EN, 2 Absätze) | Szenenbild für den grafiker |
|---|---|---|
| **Morrgan** (Raging Woods) | The forest falls silent. Morrgan's last shape dissolves into leaves, and the vines finally loosen their grip. / Between the roots, a stair of old stone winds downward. The air rising from it is cold. | Lichtung im Abend-Grün, umgestürzter Totempfahl mit Tiersymbolen (Bär, Wolf, Schlange, Falke), Blätter wirbeln aus. Vordergrund rechts: Wurzeln öffnen sich zu einer Steintreppe ins Dunkel. Farben `#3a7a2a`, `#a8ec7a`, Nebel violett unten. |
| **Malgrath** (Eternal Night) | The Hollow King's crown rolls across the floor and goes dark. For the first time, the moon above the crypt seems to flicker. / Behind the throne, a sealed door has cracked open. Something below is breathing. | Thronsaal, leerer Rüstungshaufen vor dem Thron, zersprungene Krone im Vordergrund, Mondlicht durch ein Fenster. Hinter dem Thron eine aufgebrochene Tür mit violettem Spalt. Farben `#c8b4ff`, `#5a3a9a`, Schwarzblau. |
| **Vaelor** (Shattered Peaks) | The Aegis Colossus kneels and does not rise again. Its crystal eye fades to grey. / Where its shield struck the ground, the mountain has split. A path leads down into the rock. | Bergplateau, der Steinkoloss kniend mit gesenktem Schild, Kristallauge erloschen. Ein frischer Spalt im Fels mit Treppe nach unten, Schneefall. Farben `#d8e2f0`, `#5a6a8a`, Cyan-Reste der Aegis. |
| **Khepri** (Scorching Sands) | The sun disc cracks and sinks into the sand. Dusk settles over the dunes in a single breath. / The sand drains away into a funnel, revealing a buried stair. | Dünen in Dämmerlicht, zerbrochene Sonnenscheibe halb im Sand, Skarabäus-Panzer. In der Mitte ein Sandtrichter mit freigelegter Sandstein-Treppe. Farben `#ffd27a`, `#a8641a`, Himmel orange-violett. |
| **Archimedes Gearheart** (Clockwork Citadel) | The Clockwork King's machine grinds to a halt, and every gear in the city stops with it. / A maintenance hatch hangs open. Brass ladders lead into the dark beneath the city. | Werkhalle mit stillstehendem Riesen-Zahnrad, Gearhearts Maschine rauchend, kleiner Gnom-Hut auf dem Boden. Offene Wartungsluke mit Messingleiter nach unten. Farben `#f0c070`, `#9a5a1a`, Dampf grau. |

Neues Biom → Eintrag in dieser Tabelle gehört in die Biom-Checkliste („Boss-Abstimmungs-Szene“).

### 1.2 Abstimmung nach Raum 40 „The Abyss Is Not Done“ (eigene Szene)
- Gleicher Event-Stil wie 1.1, aber eigener Bildschirm und eigener Klang (tiefer Atem, ferner Glockenschlag).
- **Startbild (für den grafiker):** Zweiteilig in der Tiefe.
  - **Vordergrund (unteres Drittel, warm):** das **Sanctum „Sanctum of the Last Hope“** – ein kleiner Steinbogen auf einem Felsvorsprung, darin eine goldene Laterne und ein leuchtendes Becken, warmes Licht `#ffcf5a` → `#ffe9a8` fällt auf die Stufen davor. Wirkt wie Hoffnung, Schutz, Rast.
  - **Hintergrund (obere zwei Drittel, kalt):** dahinter fällt der Fels ins Bodenlose ab. Schwarz-Violette Leere (`#14061e` → `#3a1a5a`), schwebende Trümmer aller Biome (Ast, Grabstein, Felssplitter, Sandstein, Zahnrad), in der Tiefe nur ein **angedeutetes, riesiges Auge**: ein kaum sichtbarer goldener Spalt (Lidlinie, 1–2 px Gold auf Dunkel), nicht komplett, eher „man glaubt es zu sehen“. Einige blasse Tentakel-Silhouetten im Dunst.
  - Animation: Laternenlicht flackert sanft, Trümmer driften langsam, der Augenspalt öffnet sich **einmal** beim Betreten um 1–2 px und schließt sich wieder. Nur transform/opacity.
- Titel: **The Abyss Is Not Done**
- Text:
  > The last guardian falls, and for a moment the dark is perfectly quiet. Then the floor breathes. Far below, something vast turns its attention toward you.
  >
  > A narrow ledge leads to a small, lit sanctum at the edge of the deep. Beyond it there is only darkness, and whatever has been watching you all along.
- Optionskarten:
  - **Leave the Abyss** – „End the run as a victory.“ Bild: Strickleiter nach oben, Tageslicht.
  - **Descend Further** – „Rest at Sanctum of the Last Hope, then face what waits below. Falling there means losing the run.“ Bild: der Felsvorsprung mit dem Sanctum-Licht, dahinter schwarze Tiefe mit goldenem Spalt.
- **Regel (Nutzer-Entscheidung):** wie nach Raum 10–30: alle müssen stimmen (Host kann nicht überspringen), der Run endet **nur, wenn alle „Leave the Abyss“ wählen**; sonst geht es zum Sanctum of the Last Hope. Fußzeile im Koop: „The run only ends if everyone chooses to leave.“ Umsetzung über die bestehende Aktion `deeper`/`S.deeperVote`.

### 1.3 Vorbereitungsraum „Sanctum of the Last Hope“
**Name (final):** **Sanctum of the Last Hope** (Kurzform „Last Hope“ in HUD-Leiste und Recap erlaubt).

**Inhalt pro Held** (keine Heilung; nach dem Raum-40-Boss sind ohnehin alle voll geheilt):
| Station | Wirkung | Regeln |
|---|---|---|
| **Upgrade** | 1 Karte upgraden | kostenlos, genau einmal, Auswahl wie am Lagerfeuer |
| **Remove** | 1 Karte entfernen | kostenlos, genau einmal, `MIN_DECK` gilt |
| **Shop** | normaler Shop (Karten + Gems, Preise wie im 4. Biom, Inflation-Modifier gilt) | eigenes Angebot je Held; **keine** bezahlte Kartenentfernung im Shop (Remove-Station ersetzt sie) |
| **Gem-Fenster** | Gems fusen und in Karten einsetzen/entfernen | wie die bestehenden Fuse-/Sockel-Fenster (Fragile Gems gilt), auch für gerade gekaufte Gems |

**Layout (ein Bildschirm, kein Wechsel zur Karte):**
- Hintergrund: das Sanctum-Szenenbild (unten), leicht abgedunkelt.
- Oben mittig Titel **Sanctum of the Last Hope**, darunter eine Zeile: „One last rest before the deep. Prepare well.“
- Mitte: **4 Stationen nebeneinander als große Bildkarten** (Event-Optionskarten-Stil), von links nach rechts: **Upgrade** (Amboss mit goldenem Funken), **Remove** (Kerze, deren Flamme eine Karte verbrennt), **Shop** (Laternen-Händlerin am Tisch), **Gem-Fenster** (kleiner Tiegel mit leuchtenden Steinen).
  - Klick öffnet das jeweilige bestehende Fenster als Overlay über der Szene; „Back“ führt zurück zur Stationsreihe.
  - Erledigte Einmal-Stationen (Upgrade/Remove) bekommen einen goldenen Haken und werden leicht gedimmt; Shop/Gem-Fenster bleiben offen.
- Unten rechts: Knopf **Ready** (nicht „Weiter“ für alle). Daneben Hinweis, wenn Upgrade/Remove noch frei sind: „You still have a free upgrade.“ (kein Zwang).
- **Koop:** Alle Helden arbeiten gleichzeitig und unabhängig. Über den Stationen eine schmale Leiste mit den Helden-Porträts; je Held kleine Punkte für Upgrade/Remove und ein „Ready“-Häkchen. Ready kann man zurücknehmen, solange noch nicht alle bereit sind. **Weiter erst, wenn alle Ready sind** (Host kann nicht überspringen).
- Ruhe-Moment: Helden sitzen auf den Stufen vor dem Becken (wie am Lagerfeuer).

**Szenenbild „Sanctum of the Last Hope“ (grafiker):** Kleiner runder Raum aus dunklem violettem Stein (`#2a1840`, Kontur `#0e0414`) am Rand der Tiefe. Mitte: flaches Becken mit ruhig golden leuchtendem Wasser (`#ffcf5a` → `#ffe9a8`), daraus steigen einzelne Lichtfunken. Links eine **Laternen-Händlerin** (Kapuze, Gesicht im Schatten, nur ein freundliches Lächeln und zwei Lichtpunkte als Augen – falls Gesicht sichtbar: Nase mittig zwischen den Augen), vor ihr ein kleiner Tisch mit Karten und Gem-Schalen. Rechts ein Amboss und ein kleiner Gem-Tiegel. Hinten ein hoher Spitzbogen, durch den man in die schwarze Tiefe sieht; ganz weit hinten ein riesiges, **geschlossenes** Auge (nur Lidlinie, kaum sichtbar). Flach, kräftige Farben, dunkle Kontur, sehr dezenter Glanz. Animation: Wasser atmet, Funken steigen, Laterne flackert, das ferne Auge zuckt einmal beim Betreten.

### 1.4 Niederlage gegen den Endboss = Run verloren (Vorschlag für die Folgen)
| Bereich | Festlegung |
|---|---|
| Spielablauf | normaler „Defeat“-Bildschirm/Recap, Run vorbei. |
| Score/Leaderboard | `run.won = false` → **kein Win-Bonus (500), kein Clear-Bonus (1000)**, kein Final-Bonus. **Alle Raum-Punkte bleiben** (Kämpfe 1–40, Nicht-Kampf-Räume, Sanctum of the Last Hope), Tode kosten wie üblich `LB_DEATH_PEN` (max. 40 %). Eintrag zeigt „Fell to Ommathra, Phase N“. |
| Risiko-Rechnung | Abstieg riskiert ≈ 1500 + Todesabzug (× Gesamtfaktor), gewinnt ≈ 2700 (Abschnitt 7). Lohnt sich ab ≈ 40 % Siegchance → echte Entscheidung. |
| Achievements | `runEnd` mit `won:false`. „Run gewinnen“-Achievements: nein. Unterwegs erspielte (Biom-Bosse, Elites, Klassen-Achievements) bleiben, sie werden schon beim Kampf vergeben. |
| Recap | Kopf „Defeat“, Untertitel „The heroes cleared every biome, but fell to Ommathra in the deep.“ Reiseleiste: alle 4 Biom-Boss-Zellen mit Krone, Endboss-Zelle mit Totenkopf (Abschnitt 8.2). |
| Run-Statistik | zählt als verlorener Run (Runs-Zähler, Leaderboard-Filter „Siege“ nicht). |

---

## 2. Der Boss: Name, Titel, Thema
Thema: Das Herz der Abyss ist ein Auge. Es hat den Helden den ganzen Run zugesehen und erinnert sich an alles. **Das Auge im Hauptmenü gehört zu ihm** (goldene Iris `#ffcf5a`, violette Lider). Nach dem ersten Sieg (beschlossen): Menü-Auge mit feiner Narbe über dem Lid, blinzelt langsamer. Gespeichert lokal wie Achievements (z. B. `fin_normal` oder eigener Merker für jeden Sieg auf beliebiger Stufe).

**Name + Titel (final):** **Ommathra, It That Remembers**. Intern `key:'b_ommathra'`, `BOSS_PHASES.b_ommathra` (1–4).

**Boss-Intro (`gxBossIntro`):** Name „Ommathra, It That Remembers“; Text: „For forty rooms you stared into the abyss. It was watching every one of them.“
**Phasen-Momente:** Kettenbruch + `c3BossPhaseFx` (Gold/Violett), kurzer Boss-Banner mit Phasenname (≈ 1,4 s), wie bei den anderen Phasenbossen.

| Phase | Name (EN) | desc (EN) |
|---|---|---|
| 1 (100–75 %) | **The Watching Dark** | It turns its gaze on whoever hurts it most. |
| 2 (75–50 %) | **Reflections** | Every hero faces a reflection that fights with their own cards. |
| 3 (50–25 %) | **Shattered Memories** | What it learned turns to crystal. Break it, and it forgets. |
| 4 (25–0 %) | **The Abyss Stares Back** | It learns as it watches now. Never repeat yourself. |

---

> **Phasenwechsel-Reinigung (Nutzer 10.12., gilt für ALLE Bosse mit Phasen/HP-Locks):** gemeinsame Funktion `c3BossCleanse(e)` in `ev2/c30/mech.js` (Phasen-Bosse über `checkBossPhase`, reine Lock-Bosse beim Erreichen des Locks). Entfernt werden nur Debuffs, die von selbst über Züge verfallen: Poison, Burn, Bleed, Weak, Vulnerable, Ice, Radiant Burn (samt `m2dot`), Scorch (samt `m2scT`), Dream, Brittle (Nutzerliste), Drained, Shaken, Fear, Hunter's Mark, Taunted, Bribed, Exposed, Sealed, Smitten, Dirge, Lightning Rod, Sigil, Portal, Infection/Virulence/Patient Zero (Countdown). Bleiben: Mark (verfällt nie), Deserves a Beating, Death Sentence, Condemned, Forsaken, Starcurse, Dark Constellation, Benediction Burn, Branded (alle kampflang), Pain Chain, Duel, Fallen, gesperrte Boss-Mechaniken (`locked`/`om*`). Unbekannte Status entscheidet der Tooltip-Text (kampflang → bleibt, Zug-/Tick-Abbau → weg, sonst bleibt). Poison bleibt bei Sealed Veins. Keine DoT-Ticks mehr im Memory-Fenster nach dem Reset.

## 3. Kernmechanik „Memory“ (exakte Regeln)

**Kurz:** An den HP-Locks 75 % und 50 % (am Lock 25 % nicht, Phase 3 ist der Reset) merkt sich der Boss **pro Held** die Quelle, mit der dieser Held ihm in der beendeten Phase am meisten Schaden gemacht hat, und nimmt von **dieser Quelle dieses Helden** für den Rest des Kampfes weniger Schaden: **50 %** durch Lock-Lernen, in Phase 4 **+25 % je Lernen bis 75 %**. Unremovable.

### 3.1 Quellen
| Art | Schlüssel | Zählt |
|---|---|---|
| Karte | `card:<Basis-Key>` | Jeder Schaden innerhalb der Aktion einer gespielten Karte (alle Treffer, Splash/Chain/Pierce, Gem-Zusatzschaden, „deal damage equal to X“, Detonationen). **Upgrade, Foil und Gems egal; alle Kopien eines Helden zusammen.** Token-Karten (Spark Arrows, Spirit-Karten …) eigener Key. Nachgespielte/kopierte Karten zählen unter dem Key der nachgespielten Karte. |
| DoT-Art | `dot:poison`, `dot:burn`, `dot:bleed`, `dot:radiant`, weitere je eigener Key | Nur Ticks. Aufteilung anteilig nach aufgetragenen Stapeln (`e.dotBy[key]`, existiert für `dotOwner`); abrunden, Rest an den größten Anteil (Gleichstand: niedrigerer Sitzplatz). Radiant Burn über `q.by`. |
| Thorns | `thorns` | Aller Rückschaden bei Angriffen auf den Helden (Thorns, Counter-Effekte usw.). |
| Diener | `servant:<Art>` | Alle Diener derselben Art eines Helden zusammen. |
| Cover | `cover` | Cover-/Reaktionsschüsse. |
| Fallen | `trap` | Alle Fallen eines Helden. |
| Sonstiges | `fx:<Name>` | Auslöser außerhalb einer Karte (Thundercloud, Sigil, Gem zu Zugbeginn …), Name wie in der Fight History. |
| Ohne Held | – | Affix-, Umgebungs- und Gegnerschaden zählt nie. |

Zuordnung über `S.actor` bzw. Besitzer (DoT `dotBy`, Diener/Fallen/Cover). Relay/Radius: zählt für den Helden, dessen Karte/Effekt den Schaden verursacht.

### 3.2 Zählung
- Nur Schaden am **Boss-Körper** (nicht an Echoes/Shards).
- Wert = was der Boss **tatsächlich verliert** inkl. von Block/Shield aufgefangen, **nach** allen Modifikatoren (auch nach schon gelernter Resistenz). Über ein Lock hinaus gekappter Schaden zählt nicht.
- Zähler je Phase `e.mem.t[ph][hid][src]`, in Phase 4 zusätzlich je Runde `e.mem.r[hid][src]`.

### 3.3 Lernen am HP-Lock (nur Lock 75 % und 50 %)
- **Lock 25 % (Ende Phase 3): kein Lernen.** Die Zähler der Phase 3 werden verworfen; Kristalle, die noch stehen, verschwinden beim Phasenwechsel (Animation 3→4), ihre Resistenzen **bleiben** (siehe Phase 3).
- Zeitpunkt: in der Aktion, die die Schwelle erreicht (auslösender Treffer zählt noch zur alten Phase), vor dem Phase-Enter.
- Für jeden Helden der Gruppe (auch gefallene), in Sitzreihenfolge: Quellen der Phase absteigend sortieren.
- **Mindestwert:** ≥ **3 % der Boss-max-HP** in dieser Phase (Hard 2 %, Easy 5 %).
- **Auswahl:** die höchste Quelle **mit Resistenz 0 %**. Ist die Top-Quelle schon gelernt, wird die **zweitbeste** genommen (dann drittbeste usw.), jeweils nur, wenn sie den Mindestwert erreicht. Erreicht keine ungelernte Quelle den Mindestwert → bei diesem Helden nichts.
- **Gleichstand:** die Quelle, die **zuletzt** Schaden gemacht hat (Aktionsreihenfolge), danach Key alphabetisch (Absicherung).
- Ergebnis: Resistenz dieser Quelle = **50 %**.

### 3.3b Live-Lernen in Phase 4 (Fixation): Quellen und Runden-Fenster
- **Quellen je Held** wie 3.1, **inkl. DoT-Arten und Thorns**: Direkttreffer je Karten-Key, `dot:poison`, `dot:burn`, `dot:bleed`, `dot:radiant` usw. je einzeln, `thorns`, `servant:<Art>`, `cover`, `trap`, `fx:<Name>`.
- **Runden-Fenster:** Ein Fenster läuft vom Auswertungszeitpunkt einer Heldenrunde bis zum Auswertungszeitpunkt der nächsten. **Auswertung = zu Beginn jeder Heldenrunde, nachdem alle Zugbeginn-Effekte (auch DoT-Ticks, die zu Beginn der Heldenrunde fallen) abgehandelt sind**, bevor der erste Held handeln kann. Damit enthält jedes Fenster genau: die Heldenrunde, den folgenden Boss-Zug (inkl. Thorns bei seinen Angriffen und DoT-Ticks zu Beginn/Ende seines Zugs) und die Zugbeginn-Ticks der nächsten Heldenrunde. Jeder Tick fällt so in genau ein Fenster, egal wann die jeweilige DoT-Art tickt.
- **Erstes Fenster:** beginnt mit dem Phasenwechsel 3→4 (Schaden davor gehört zu Phase 3 und wird verworfen). Die erste Auswertung setzt nur eine Fixation, lernen kann er frühestens bei der zweiten.
- **Tick-Zuordnung:** wie 3.1 anteilig nach aufgetragenen Stapeln (`dotBy`), ermittelt zum Zeitpunkt des Ticks.
- **Auswertung je Held:** Quellen des Fensters absteigend; Quellen mit `r` = 75 % überspringen; Mindestwert 1 % Boss-max-HP (sonst Fixation löschen). Top-Quelle **gleich** der aktuellen Fixation → `r` += 25 % (Cap 75 %), Fixation leer. Sonst wird sie die neue Fixation. Gleichstand wie 3.3 (zuletzt schadende Quelle).
- Ein Held kann pro Fenster höchstens einmal lernen.

### 3.4 Wirkung und Stapelung
- Je (Held, Quelle) ein Wert `r` ∈ {0, 25, 50, 75} %. Schaden × (1 − r), runden, mind. 1; nach allen anderen Modifikatoren, vor Block.
- **Lock-Lernen (Lock 75 % und 50 %):** `r` = 50 % (nur ungelernte Quellen, siehe 3.3).
- **Fixation-Lernen (Phase 4):** `r` += 25 %, **Cap 75 %**. Eine neue Quelle startet also bei 25 %, eine schon gelernte steigt von 50 auf 75 %.
- **Vergessen (Phase 3, Kristall eines Helden zerstört):** **alle** `r` dieses Helden = 0 (Liste `R[hid]` geleert, Einträge in `L` als vergessen markiert, für die Achievement-Auswertung).
- Gilt nur für den Boss-Körper und nur für den Helden, der es „beigebracht“ hat.
- Unremovable (`LOCKED_BUFFS`), nicht stehlbar/kopierbar, Cleanse/Purge wirkt nicht.

### 3.5 Anzeige (Regel 11/14)
- **Boss-Status `memory`** (Zahl = Anzahl gelernter Quellen). Symbol: goldenes Auge mit Runenring.
  Tooltip (EN, Beispiel):
  > **Memory 4**: Ommathra takes less damage from sources it remembers. Unremovable.
  > Hero 1: Strike 50%, Poison 75%
  > Hero 2: Arrow Volley 50%, Thorns 25%
  > Learning now: Hero 1 Whirlwind (84), Hero 2 Thorns (40)

  „Learning now“ zeigt live den Kandidaten nach Regel 3.3 (also schon die zweitbeste, wenn die erste gelernt ist); in Phase 3 steht dort „Nothing. It is breaking apart.“; in Phase 4 je Held die aktuelle Fixation und die führende Quelle des laufenden Fensters.
- **Helden-Status `remembered`** (Mechanik-Marker, Unremovable): „Remembered: Ommathra takes 50% less damage from your Strike and 75% less from your Poison.“
- **Karten in der Hand:** gelernte Karten-Keys mit kleinem Augen-Siegel (1–3 Striche = 25/50/75 %), Tooltip „Ommathra remembers this card (50%).“ (sehr empfohlen).
- Kein Schwebetext je Treffer; Lernen = Einmal-Animation (Abschnitt 9).

### 3.6 Koop-Determinismus
Zustand nur am Boss: `e.mem = {t, r, last, R:{hid:{src:pct}}, L:[{h, src, ph, pct}], fix:{hid:src}}`. Fortschreibung nur in `dealDamage`/DoT-Tick innerhalb deterministisch ausgeführter Aktionen, keine Zeitstempel. Zufall nur in den Echo-Absichten über das bestehende `rng()` (wie bei allen Gegnerabsichten). Vorschau (`PREVIEW`) zählt nicht mit.

---

## 4. Phasen

**Werte-Konvention:** Basiswerte × mult × `MV` 1,45 (Einzelziel × `PARTY_DMG`). Boss-mult **fest 2,2**. Klammern = **2 Helden, Normal** ohne Eskalation (Einzelziel × 3,19; Area × 3,19 je Held).
**Keine Oneshots:** größter Einzeltreffer Basis 15 (≈ 48, mit Eskalation in Phase 4 ≈ 58), Khepri in Raum 40 trifft mit bis zu ≈ 63.

### Phase 1 – The Watching Dark (100–75 %) → Aggro durch Schaden
- **Gaze:** Zu Beginn jedes Boss-Zugs: der Held mit dem meisten Schaden am Boss in der letzten Heldenrunde wird **`watched`** (Gleichstand: bisheriges Ziel bleibt, sonst Sitzreihenfolge; Start: vorderster Held). Einzelziel-Angriffe dieser Phase treffen ihn; Taunt lenkt um.
- Zyklus 3: **Piercing Stare** Einzel 15 auf Watched (≈ 48) → **Grasping Dark** Area 7 (≈ 22 je Held) → **Slow Blink** Block 16 (≈ 51), Watched erhält Vulnerable 1.
- Gegenspiel: den Tank vorne liegen lassen, Block/Taunt auf Watched; Schaden schon hier verteilen („Learning now“).
- Solo: Watched ist immer der Held, Slow Blink ohne Vulnerable.

### Phase 2 – Reflections (75–50 %) → Gegen die eigenen Karten
**Enter:** je lebendem Helden ein **Echo of <Subklasse>** (Platzgrenze 5; Escort-Begleiter wird zuerst verdrängt, fehlende Echoes → bestehender Ausgleich in `enemycap.js`).

**Echo (Grundwerte):** HP-Basis 14 × mult × 1,75 ohne Party-Faktor, **≈ 54 für alle Heldenzahlen, auch solo**. Bewusst **nicht** erhöht: Die Echoes sind jetzt gefährlich, das Gegenspiel ist „vorher töten“ – die Helden haben immer eine Heldenrunde, bevor ein Echo zum ersten Mal handelt (es erscheint beim Lock, handelt im folgenden Gegnerzug). Status `reflection` (Unremovable): „Reflection of <Hero>: immune to <Hero>'s damage. While it stands, Ommathra takes 75% less damage from <Hero>.“ (Nur das. Keine Grenzen, kein Faktor; das Zerspringen am Lock 50 % zeigt sich im Spiel, nicht im Text.)
- Koop: immun gegen alle Quellen des eigenen Helden → die anderen Helden müssen es töten. Solo: nicht immun (sonst unschlagbar); alle anderen Echo-Regeln gelten unverändert.
- **Am Lock 50 % (Übergang zu Phase 3) zerspringen alle Echoes sofort**, samt Spiegel-Dienern, Fallen vor Ommathra und laufenden Echo-Effekten (Marks/Owed/Dream/DoT auf Helden bleiben, das sind Debuffs).
- Der Boss belebt mit **Reflect** gefallene Echoes wieder (Zyklus unten), **jedes Echo höchstens einmal**.

**Kartenspiel des Echos (neu, Nutzer-Vorgabe):**
| Regel | Festlegung |
|---|---|
| Kartenquelle | Beim Erscheinen bekommt das Echo einen **Spiegelstapel** = Kopie des aktuellen Run-Decks seines Helden (`h.deck`, inkl. Upgrade/Foil), ohne nicht spiegelbare Karten (siehe unten). Die Kampfstapel des Helden werden nicht angefasst. |
| Auswahl | Spiegelstapel wird beim Erscheinen mit `rng()` gemischt; gezogen wird von oben, leer → neu mischen (wie ein Deck). Absicht wird in `rollIntent` gebildet (gleiche Stelle wie alle Gegnerabsichten) → koop-/replay-sicher. |
| Energie | **5 Energie je Echo und Zug.** Karten nacheinander vom Stapel: passt die Karte (Kosten ≤ Rest), wird sie Teil der Absicht; passt sie nicht, geht sie unter den Stapel (höchstens 3 Fehlversuche, dann Ende). Höchstens **5 Karten** je Zug, davon höchstens **2 mit Kosten 0**. |
| X-Kosten | X = gesamte Rest-Energie; die Karte beendet den Zug. |
| Powers | **Jede Power höchstens einmal pro Kampf** je Echo, danach aus dem Spiegelstapel entfernt. Wirkung immer auf das Echo selbst (z. B. Strength, Thorns, Block pro Zug). Power-Effekte, die nur Helden-Mechanik betreffen, werden vorher gefiltert. |
| Banish/Vanish/Exhaust | Nach Nutzung für diesen Kampf aus dem Spiegelstapel. |
| Zielumkehr | **Gegner-Ziele → Helden:** „ein Gegner“ → eigener Held; „alle Gegner“ → alle Helden; „zufälliger Gegner“ → zufälliger Held (`rng()`); „Gegner mit den meisten HP“ → Held mit den meisten HP; „vorderster Gegner“ → vorderster Held. Pierce/Splash wie gedruckt. Debuffs auf Gegner → auf die getroffenen Helden. **Verbündeten-Ziele → Echo-Seite:** „self“/„Any hero“ (ein Ziel) → das Echo selbst; „all heroes“/team-weite Effekte → das Echo **und** Ommathra, aber für Ommathra nur **Block (× 0,5) und Buffs**, **keine Heilung** (Heilanteile team-weiter Karten wirken nur aufs Echo). Andere Echoes zählen nie als Verbündete (keine Ketten zwischen Echoes). Lifesteal → heilt das Echo. |
| Werte | Das Echo rechnet **wie der Held**: gedruckte Kartenwerte (Upgrade/Foil, **inkl. Runen** der Karte) + **eigene** Buffs (Strength, Might, Payback …) + Passive nach Tabelle. Danach global: **Schaden × 0,7** (für alle Heldenzahlen gleich), DoT-/Status-Stapel × 0,7 (mind. 1), Block/Heilung × 0,75 (Hard: × 1). Gems der Karte wirken wie beim Helden (Nachtrag 22); keine Relikte, keine Buffs des Helden. Eskalation und Hard-Strength wie bei jedem Gegner. **Begründung 0,7:** Ein Spätspiel-Deck macht mit 5 Energie und eigenen Buffs grob 40–70 Schaden; × 0,7 ergibt 28–50 auf den eigenen Helden (≈ 30–50 % seiner max HP), starke Decks liegen am 75-%-Deckel. Das ist spürbar hart und neben Ommathras ≈ 20 pro Held und Runde gefährlich, aber nur, wenn man das Echo handeln lässt. 1,0 würde mit Deckel 75 % praktisch jedes starke Deck zum Fast-Oneshot machen (Ommathra + Echo > 100 % HP in einer Runde); 0,5 (bisher) war laut Nutzer zu nett. Gilt auch solo (Nutzer-Entscheidung, Risiko siehe 5.2). |
| Deckel | **Aktiver Deckel:** aller Schaden, den ein Echo in seinem eigenen Zug macht (Karten, Passive, Diener, Detonationen, Tumult, Doppelspiel …), über alle getroffenen Helden zusammen höchstens **75 % der max HP seines Helden**, vor Block. **Reaktiver Deckel:** Schaden außerhalb seines Zugs (Thorns, Cover, Fallen, Rückschläge) höchstens **50 % der max HP seines Helden pro Runde**, über alle Helden zusammen. **DoT-Deckel:** von allen Echoes zusammen höchstens **20 DoT-Stapel pro Held und Runde** (alle Arten zusammen); Ticks zählen nicht gegen die anderen Deckel. **Unsichtbar:** Die Grenzen werden beim Bilden der Absicht eingerechnet (Kartenwerte werden einfach kleiner angezeigt, nie unter 1; Planung siehe „Budget-Planung“); kein Hinweis, kein Symbol, kein Tooltip. Greifen Grenzen erst bei der Ausführung (reaktive Rückschläge in der Heldenrunde), wird still gekürzt. |
| Gems | **Wirken wie beim Helden** (Nachtrag 22), auf den Hover-Karten sichtbar. |
| Helden-Ressourcen | Das Echo führt **eigene Zähler** (Cheer, Boo, Fury, Momentum, Sanity, Payback, Depth …), Start wie der Held zu Kampfbeginn (meist 0), nie gekoppelt an den Zähler des Helden. Ausnahme **dauerhafte Run-Werte** (Corruption, Gold, aktueller Druiden-Spirit): einmaliger Schnappschuss beim Erscheinen. Karten, die Ressourcen erzeugen/ausgeben, wirken mit den Echo-Zählern. Details je Subklasse in der Tabelle unten. Anzeige: kleiner Zähler-Status am Echo im Stil des Helden-Status (gleiches Symbol, gespiegelt/getönt). |
| Nicht spiegelbar (gefiltert) | Flüche/Hex/Statuskarten/unspielbare Karten; reine Karten für **Ziehen, Energie**, Abwerfen, Hand-Manipulation; Taunt (das Echo zwingt keine Ziele). Zieh-/Energie-Teile einer sonst spiegelbaren Karte entfallen still. Diener-Karten (Tidecaller) und Fallen werden gespiegelt (Tabelle). Bleiben weniger als 3 spiegelbare Karten, füllt das Echo mit **Mirror Strike** (Angriff 6) auf. |
| Absichts-Anzeige | **Über dem Echo:** kleiner Fächer der Kartenbilder (CARD_ART) dieses Zugs plus die üblichen Absichts-Zahlen (Summe Schaden je Ziel, Block, Status-Symbole) wie bei jedem Gegner, bereits mit allen Grenzen eingerechnet. **Hover über das Echo oder den Fächer (Touch: Tippen):** die Karten dieses Zugs als echte Karten, siehe „Hover-Ansicht der Echo-Karten“. |
| Ausführung | Karten nacheinander mit kurzer Animation: Kartenbild fliegt aus dem Echo, dreht sich und wirkt (Angriffsanimation des Helden in gespiegelter, dunkler Form, wenn vorhanden). |


#### Budget-Planung der Echo-Karten (Grenzen in der Auswahl)
Ziel: Die Grenzen sollen in der Absicht nie als „kaputte“ Karte sichtbar werden (Karte mit 1 Schaden o. Ä.). Ablauf in `rollIntent`, deterministisch, Zufall nur über `rng()`:
1. **Budgets bestimmen:** Schaden-Budget = 75 % der max HP des Helden (minus 0), DoT-Budget = 20 Stapel je Held abzüglich dieser Runde schon gelegter Stapel, Ice-Budget = 8 je Held abzüglich schon gelegtem Ice; dazu Energie 5.
2. **Kandidaten ziehen:** Karten vom Spiegelstapel wie bisher. Für jede Karte den **vollen** Wert berechnen (Faktor, Buffs, Passive, umgedrehte Ziele).
3. **Passt nicht → zurücklegen und nachziehen:** Würde eine Karte ihr Budget so überschreiten, dass ihr Hauptwert unter **50 %** ihres vollen Werts fiele (z. B. Angriff 30, Restbudget 10), kommt sie unter den Stapel und die nächste Karte wird geprüft. Höchstens **4 Nachziehversuche** pro Zug (gemeinsam mit den Energie-Fehlversuchen), danach Ende der Planung.
4. **Gleichmäßig kürzen statt die letzte zu kappen:** Überschreitet die fertige Auswahl ein Budget trotzdem, wird der Überschuss **anteilig auf alle Karten dieses Budgets** verteilt (jede Karte × gleicher Faktor, abrunden, Rest zuerst von der größten Karte). So bleiben alle Zahlen im Verhältnis und keine Karte steht bei 1.
5. **Mindestwert:** Jede Schaden machende Karte zeigt und macht **mindestens 1**, jede Status-Karte mindestens 1 Stapel (Regel 5). Fällt eine Karte rechnerisch darunter, wird sie in Schritt 3 übersprungen; nur wenn gar nichts anderes passt, bleibt sie mit 1 stehen.
6. **Karten ohne betroffenes Budget** (Block, Buffs aufs Echo, Powers) laufen immer durch; sie sind die natürliche Füllung, wenn das Schaden-Budget voll ist.
7. **Reaktive Grenze (50 %)** wird nicht geplant (hängt von den Helden ab); dort wird bei der Ausführung still gekürzt, mindestens 1 je Auslösung.
8. **Koop/Replay:** gleiche Reihenfolge (Spiegelstapel + `rng()` in `rollIntent`), gleiche Kürzung bei allen Clients; die Absicht ist fest, sobald sie steht (Änderungen an den Helden-HP danach ändern sie nicht, nur Ziel-Tod führt zum normalen Umzielen).


#### Hover-Ansicht der Echo-Karten
- **Platzierung:** Reihe direkt neben dem Echo, zur Helden-Seite hin (links), vertikal mittig zur Echo-Figur; passt sie nicht, rückt sie nach innen bzw. über das Echo (gleiche Logik wie andere Karten-Tooltips, nie abgeschnitten). Kartengröße wie die Glossar-Vorschau, bei 4–5 Karten leicht überlappend.
- **Karten:** echte Karten über `makeCard` mit dem Kartenbild der Heldenkarte, Upgrade-/Foil-Optik und Runen wie beim Helden; Gems werden gezeigt und wirken (Nachtrag 22).
- **Reihenfolge:** genau die Spielreihenfolge dieses Zugs, die erste Karte am nächsten zum Echo; kleine Ziffer 1–5 unter jeder Karte (nur Zahl). Durch eine Passive zusätzlich ausgeführte Karten (Elemental-Doppelspiel, Spark Arrow, Spirit-Karte) erscheinen als eigene Karte an ihrer Stelle.
- **Kartentext:** normaler Text der Heldenkarte mit **eingerechneten Werten** (Faktor, Echo-Buffs, Passive, Grenzen) und **umgedrehten Zielen**, z. B. „Deal 18 damage to Thornwarden.“, „Deal 9 damage to ALL heroes.“, „Apply 4 Poison to Deadeye.“, „Gain 12 Block.“, „ALL heroes lose their buffs until the end of their next turn.“ Zielzeile: Heldenname bzw. „All heroes“/„Random hero“. Keine Mittelpunkte.
- **Greifen Grenzen:** Die Zahlen sind einfach kleiner (bis 0), in normaler Kartenfarbe (nicht grün/rot wie Buff-/Debuff-Änderungen), ohne Hinweis oder Markierung.
- **Power-Karten:** Power-Rahmen wie beim Helden, unten die normale Zeile **„Once per fight“** (Regel 6, Darstellung wie auf Heldenkarten). Keine weitere Markierung.
- **Kosten:** Energie-/Cheer-/Depth-Kosten bleiben auf der Karte sichtbar wie beim Helden; keine Energieleiste des Echos, keine Erklärung von Zählern oder Grenzen.
- **Nach dem Zug:** leer bis zur neuen Absicht, wie bei normalen Gegnern.

#### Echo-Passiven je Subklasse
Grundsatz: Das Echo ist ein Spiegel. Was der Held Gegnern tut, trifft die Helden; was er für sich/Verbündete tut, tut das Echo für sich (team-weit: für sich und Ommathra, s. Zielumkehr). Auslöser „pro Zug/Runde“ laufen im Echo-Zug, „pro gespielte Karte“ über seine Kartenfolge. **Alle Mechaniken wirken mit ihrer normalen Spielregel**, nur Ziele umgedreht; Begrenzung ausschließlich über die allgemeinen Obergrenzen (Schaden × 0,7, eigener Zug 75 %, Rückschläge 50 % pro Runde, 20 DoT-Stapel pro Held und Runde) und die Ice-Grenze. **Nicht genutzt: Ziehen und Energie.**

**Umgedrehte Mechaniken (auf Helden-Seite neu, je mit Statussymbol und Debuff-Animation `DBF_FX`/`DBF_COL`/Klang nach Regel 12; Wirkung = normale Spielregel):**
| Mechanik | Wirkung (normale Spielregel, umgedreht) |
|---|---|
| **Invisible** (auf dem Echo) | Einzelziel-Angriffe der Helden treffen das Echo mit **halbem Schaden** (Nutzer-Entscheidung; im Spiel sonst 0). Splash, Pierce und Area voll; DoT-Ticks und Thorns normal. Nächster Angriff des Echos +50 %, verbraucht Invisible. |
| **Ice / Frozen** (auf Helden) | Echte Regel: Ice-Stapel auf dem Helden, bei **10 Ice** wird er **Frozen** und **setzt seinen nächsten Zug aus**; nie zwei Züge hintereinander (wie `freezeCD`). **Grenze:** alle Echoes zusammen höchstens **8 Ice pro Held und Runde** → mind. 2 Runden Aufbau. Ice zählt nicht zu den 20 DoT-Stapeln (macht keinen Schaden). |
| **Buffs entfernen** (Celestial-Wrath-Reinigen, Diss-Rapper-Shutdown) | Wie gedruckt bzw. wie die Passive, auf Helden umgedreht (Shutdown: alle Helden 3 Weak × 0,7, verlieren ihre Buffs bis zum Ende ihres nächsten Zugs, Reihenfolge der Helden wird gemischt, `rng()`). Unremovable-Status bleiben unberührt (allgemeine Spielregel). |
| **Runen** (Rift) | Runen auf den Deck-Karten des Helden wirken auf den Echo-Kopien mit (Ziele umgedreht). |
| **Marks** (Deadeye) | Helden-Debuff **Mark N**: der Held nimmt +N % Schaden von jedem Treffer (von allen Gegnern); bleibt bis eine Detonate-Karte des Echos ihn explodieren lässt (Explosion mit Bonus, aktiver Deckel). Dead Center: Crit-Karten des Echos critten gegen Helden mit 20+ Marks. |
| **Deserves a Beating** (Street Fighter) | Helden-Debuff **Deserves a Beating N** durch jeden Echo-Treffer. Trifft danach Ommathra oder ein anderes Echo diesen Helden, wird eingelöst: +1 Schaden je Stapel, Echo **und Ommathra** erhalten 50 % davon als Block (wie „all heroes“ beim Helden, s. Zielumkehr), das Echo erhält ebenso viele Payback. |
| Subklasse | Passive / Ressource beim Echo | Weggelassen |
|---|---|---|
| **Thornwarden** | Holy Retribution: jede Nicht-Angriffskarte +1 Block, +2 Thorns bis zum nächsten Echo-Zug (reaktiver Deckel). | – |
| **Barbarian** | Bloodied Fury nach **eigenen** Echo-HP: unter 75 % +2, unter 50 % +4 weitere, unter 25 % alle Angriffe Crit. | – |
| **Gladiator** | Counterstrike: 50 % des ungenutzten Echo-Blocks am Rundenende als Bonus auf den ersten Angriff im nächsten Echo-Zug. | Warrior's Glory (Run-Wachstum) |
| **Elemental Mage** | Elemental Instability: alle 3 Elemente in einem Echo-Zug → nächste Elementkarte zweimal (1× pro Zug, wie beim Helden). Ice-Karten → **Ice** auf Helden (Grenze 8 pro Runde, s. o.). | – |
| **Druid** | Spirit-Schnappschuss. Wolf +5 gegen Helden mit Weak, Bear: Echo ignoriert die ersten 3 Schaden pro Runde, Deer +4 Heilung aufs Echo unter 50 %, Spider: jeder Treffer 1 Poison. Spirit-Karte des Spirits: das Echo spielt sie zu Beginn seines Zugs gratis mit (zählt nicht gegen 5 Energie). | Raven (Ziehen), Spirit-Wechsel |
| **Celestial Mage** | Wrath wie beim Helden: nach 3 Heil-Effekten im Echo-Zug für den Rest des Zugs invertiert: Heilung → Schaden auf Helden (+50 %), Reinigen → **Buffs der Helden entfernen** (so viele wie die Karte reinigen würde), Schutz → Fluch. Block bleibt Block. | – |
| **Thief** | Greed: +1 pro Treffer je 50 Gold des Helden (Schnappschuss, max. +10). | Gold stehlen |
| **Nightblade** | Stealth-Karten und Shadow Kill (das Echo bringt einen Helden zu Fall) → **Invisible** (s. o., halber Schaden durch Einzelziel). | – |
| **Plaguedoctor** | Poison-Auftrag; Poison auf dem Echo nur 50 %. **Contagion umgedreht:** stirbt ein vergiftetes **Echo**, springt sein Poison auf den nächsten Helden (gegen DoT-Deckel). | Ausbreitung beim Fall eines Helden |
| **Deadeye** | Eigenes **Momentum**. **Marks** + Dead Center (s. o.). **Cover:** Cover-Ladungen; greift ein Held Ommathra an, schießt das Echo auf ihn. **Fallen:** Fallen-Karten legen Fallen vor Ommathra; der nächste Held, der Ommathra trifft, löst sie aus (reaktive Obergrenze). | – |
| **Stormweaver** | Momentum; jede 3. Echo-Karte fügt einen **Spark Arrow** in die Folge (0 Kosten). | – |
| **Rift Architect** | Momentum; **Runen** auf den Karten wirken mit (s. o.). | Rune Forge (Runen neu schmieden) |
| **Knockout Champion** | Eigene **Fury** (+1 je Treffer aufs Echo, Ticks je 1). Bei 10 zu Beginn/Ende des Echo-Zugs **Counter Punch** auf den Helden mit den meisten HP: 10 + 10 % der Echo-max-HP, Zusatzschläge bei 15/20 Fury, heilt das Echo um 10 % des HP-Schadens. | Max-HP-Wachstum, Gems der Counter-Punch-Karte |
| **Drunk Kung Fu Master** | Tipsy Flurry: alle Angriffe treffen **zufällige Helden** (`rng()`). | – |
| **Street Fighter at Night** | **Deserves a Beating** (Owed) auf Helden + **Payback** am Echo (s. o.); Finisher verbrauchen Payback. | – |
| **Cthulhu's Acolyte** | Corruption-Schnappschuss: +1 pro Treffer je 20 Corruption. Eigene **Sanity** 10: pro Echo-Zug −1 je 10 Corruption, bei 0 setzt das Echo einen Zug aus (Corrupted Mind), dann 10. | Ziehen bei Verwandlung |
| **Cthulhu's Dreamweaver** | Helden-Debuff **Dream N** wie beim Helden: ab 4 macht der Held 25 % weniger Schaden, ab 7 nimmt er 25 % mehr; bei **10 Nightmare**: Dream verbraucht, der Held verliert 20 % seiner max HP **ohne Block** (Spielregel; zählt zur 75-%-Obergrenze des Echos). Lingering Dreams: jeder Angriffstreffer von Ommathra/Echoes auf einen Helden mit Dream +1 Dream (1× pro Karte bzw. Angriff). | – |
| **Cthulhu's Tidecaller** | Eigene **Depth** (Start 3, +1 je Echo-Zug, +1 wenn ein Held fällt). Diener-Karten rufen **Spiegel-Diener** (Tabelle unten). | – |
| **Melody** | Karten kosten **Cheer**: 5 Cheer pro Zug als Budget. Pro Echo-Zug wählt es die Melodie, deren Wirkung umgedreht am meisten schadet (feste Reihenfolge, deterministisch). | Cue (Energie), +Cheer durch Verbündete |
| **Diss Rapper** | Eigene **Cheer**/**Boo**. Ovation (10 Cheer): Echo + Ommathra Block 30 % ihrer fehlenden HP (Ommathra × 0,5), Echo und Ommathra +50 % Schaden in dieser Runde. **Shutdown** (10 Boo, s. o.). Tumult (5+5): je Punkt trifft ein zufälliger Held für 4. | – |
| **Pop Idol** | Eigene **Cheer** (+1 je Karte, max. 3 pro Zug, 20 gesamt), je 4 Cheer +1 pro Treffer; **Spotlight auf Ommathra**: auch seine Angriffe +1 je 4 Cheer. Ungeblockte Treffer aufs Echo: −4 Cheer. | – |

**Spiegel-Diener (nur Tidecaller; andere Klassen mit Dienern gibt es derzeit nicht, Soulbinder ist gesperrt):** funktionieren **genau wie die Diener des Helden**: Depth-Kosten wie beim Helden, höchstens **5** (`SERVANT_MAX`, beim 6. wird wie beim Helden einer zurückgeschickt, Wahl deterministisch: der schwächste), handeln am Ende des Echo-Zugs (aktive Obergrenze), sind **nicht angreifbar** (weder Einzelziel noch Area/Splash) und verschwinden nur, wenn das Echo stirbt oder am Lock 50 %. Keine eigenen Gegner (Platzgrenze 5 unberührt). **Darstellung:** wie beim Helden die Diener-Leiste über der Figur (`.servants`: runde 36-px-Plaketten in Reihen, Zähler-Badge mit Depth-Symbol, sitzt ca. 122 px über der Einheit), hier über dem Echo und im Spiegel-Stil getönt (dunkles Violett statt Türkis-Rand). Das ist im Spiel für Helden schon gelöst und kann für das Echo wiederverwendet werden. Werte (× 0,7, upgraded in Klammern):
| Diener | Depth | Wirkung | Schaden (2 Helden, Normal) |
|---|---|---|---|
| Drowned Spawn | 2 | zufälliger Held 7 (9) | ≈ 5 (6) |
| Abyssal Assassin | 4 | hinterster Held 10 (13) | ≈ 7 (9) |
| Abyssal Guardian | 4 | Echo Block 6 (8), Ommathra 2 (3) | – |
| Abyssal Exploder | 4 | nach 2 Echo-Zügen alle Helden 24 (30), dann weg | ≈ 17 (21) je Held |
| Abyssal Healer | 3 | heilt das Echo um 2 (3) | – |
| Leviathan | 8 | alle Helden 14 (18) | ≈ 10 (13) je Held |
| The Sleeping One | 10 | alle Helden 2× 10 (13) | ≈ 2× 7 (9) je Held |
Ein Tidecaller-Echo mit 3–5 Dienern macht so etwa 15–50 Schaden pro Runde zusätzlich (bis zur Obergrenze). Gegenspiel: das Echo zuerst töten (alle Diener verschwinden) oder das Lock 50 % erreichen.

Koop-Determinismus: Alle Echo-Zähler liegen am Echo (`e.echo = {res:{…}, snap:{gold, corr, spirit}}`), werden nur in deterministisch ausgeführten Aktionen geändert; Zufall (Drunken-Ziele, Tumult, Kartenauswahl) nur über `rng()` in Absicht/Ausführung wie bei allen Gegnern. Schnappschüsse werden beim Erscheinen genommen und gespeichert (Rejoin/Log-Nachspielen gleich).
Neue Subklasse → Zeile in dieser Tabelle gehört zur Subklassen-Checkliste („Endboss-Echo“).

**Boss-Zyklus 3:** **Mirror Lance** Pierce 10 (≈ 32, dahinter halb; bewusst schwach, die Spiegelbilder sind das Hauptproblem) → **Shatterglass** Area 6 + Bleed 2 (≈ 19 je Held) → **Reflect**: belebt ein gefallenes Echo (das des Helden mit dem meisten Schaden in dieser Phase; jedes nur einmal), sonst Block 18 + Strength 1.
**Gegenspiel:** Zielabsprache (fremde Echoes töten), Absichts-Fächer lesen und Block passend planen, Area trifft fremde Echoes. Wer ein Deck voller schwerer Angriffe hat, bekommt einen gefährlicheren Spiegel – Echo zuerst töten lassen.
**Solo:** ein Echo, nicht immun; sonst dieselben Werte wie im Koop (HP 54, × 0,7, Deckel 75/50 %, 75 % Schadensminderung für Ommathra, solange es lebt).

### Phase 3 – Shattered Memories (50–25 %) → Reset: Gedächtnis zurückholen vs. Druck
- **Enter:** Echoes zerspringen. **Genau ein Memory Shard (Kristall) pro Held**, der mind. eine gelernte Quelle hat (max. 4). Der Kristall trägt **alle** Erinnerungen an diesen Helden.
- **Kein Lernen in dieser Phase:** Am Lock 25 % lernt er nichts (3.3). Phase 3 ist der Reset.
- **Shard:** HP-Basis 22 × mult × 1,75 (≈ **85**, solo × 0,6 ≈ 51). **Nimmt von allem vollen Schaden** (keine Memory-Resistenz, auch nicht gegen den eigenen Helden; jeder Held darf jeden Kristall angreifen). Status `shard` (Unremovable): „Memory Shard: holds everything Ommathra remembers about <Hero>. Destroy it to make Ommathra forget all of it.“ Zerstört → **alle Resistenzen gegen diesen Helden auf 0**. In Phase 4 kann er neu lernen (nur live über Fixation).
- **Nicht zerstörte Kristalle (Empfehlung):** Beim Wechsel zu Phase 4 werden sie ins Auge gesaugt, **die Resistenzen dieses Helden bleiben bestehen**. Sonst wäre das Zerstören bedeutungslos; so ist die Phase eine echte Entscheidung (Alternative Q4). **Recollection:** am Ende jedes Boss-Zugs je lebendem Shard Block 5 für den Boss (≈ 16).
- Zyklus 3 (Reihenfolge seit 10.12.): **Undertow** Einzel 15 vorderster Held + Brittle 1 (≈ 48) → **Shard Storm** Area 5 ×2, +1 je Treffer pro lebendem Shard → **Recall** Block 14 + Weak 1 alle Helden.
- Gegenspiel: Kristalle brechen (alle Resistenzen gegen den Helden weg, weniger Block, schwächerer Shard Storm) oder direkt aufs Lock. Koop: Helden mit vielen/hohen Resistenzen zuerst; die anderen helfen beim Brechen.
- Anzeige im Kristall: die Symbole aller gespeicherten Quellen als kleiner Ring (max. 4 sichtbar, sonst „+N“).

### Phase 4 – The Abyss Stares Back (25–0 %) → Rotation unter Zeitdruck
- **Fixation:** Auswertung zu Beginn jeder Heldenrunde je Held über das Runden-Fenster (3.3b): Top-Quelle **aller Arten inkl. DoT-Ticks und Thorns**, Quellen mit 75 % übersprungen, Mindestwert 1 % Boss-max-HP (sonst Fixation löschen).
  - Gleich der aktuellen Fixation → **gelernt: +25 % (Cap 75 %)**, Fixation leer.
  - Sonst neue Fixation, Helden-Status **`fixated`** mit Kartenbild/Symbol: „Fixated: Strike. If Strike is again your top damage source this round, Ommathra remembers it better.“
- **Unraveling** (Boss, Unremovable): am Ende jedes Boss-Zugs +1, max. 6: „Unraveling N: takes N×6% more damage.“
- Zyklus 2: **Singularity** Area 7, +1 je weiterer Nutzung (≈ 22, 26, 29 …) → **Abyssal Gaze** Einzel 15 auf den Helden mit dem meisten Schaden der letzten Runde (≈ 48), Taunt lenkt um.
- Gegenspiel: zwei Haupt-Schadensquellen je Held abwechseln, Unraveling ausnutzen. DoT-Decks: Stapel nicht jede Runde nachlegen bzw. in einer Runde mit einer Karte mehr Direktschaden machen als die Ticks; Thorns-Decks: Block/Taunt so legen, dass nicht jede Runde Thorns vorne liegt.

### Hard-Zusätze (über `hardBossIt`, zusätzlich +5 % HP/Schaden)
| Bereich | Zusatz |
|---|---|
| Memory | Mindestwert 2 % (Lock), Fixation unverändert |
| 1 | Piercing Stare + Weak 1 |
| 2 | Echoes mit **6 Energie** statt 5; Reflect belebt bis zu 2 Echoes |
| 3 | Shards +25 % HP (≈ 106), Recollection 6 |
| 4 | Singularity +2 je Nutzung |

Easy: über `easyF`, Memory-Mindestwert 5 %, Echoes 4 Energie.

---

## 5. Werte, Rundenschätzung, Eskalation

### 5.1 Werte je Heldenzahl
**Basis-HP 180** (Rev. 1: 230 – zu lang, siehe 5.2). **Locks 75/50/25 %**, Shield je Lock **5 %** max HP (Standard 20 %; bei 3 Locks + Adds sonst zu zäh).

| Helden | HP Normal | HP Hard | Lock-Shield | Echo HP | Shard HP (N/H) |
|---|---|---|---|---|---|
| 1 | 263 | 276 | 13 | 54 | 51 / 64 |
| 2 | 693 | 728 | 35 | 54 | 85 / 106 |
| 3 | 1247 | 1310 | 62 | 54 | 85 / 106 |
| 4 | 1871 | 1965 | 94 | 54 | 85 / 106 |

| Angriff | Basis | 1 Held | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Piercing Stare / Undertow / Abyssal Gaze | 15 | 34 | 48 | 56 | 68 |
| Mirror Lance (Pierce) | 10 | 23 | 32 | 38 | 45 |
| Area (Grasping Dark 7) | 7 | 22 je Held | 22 | 22 | 22 |
| Echo (5 Energie, Spätspiel-Deck, mit Passive, × 0,7) | – | ≈ 28–50 (× 0,7) | ≈ 28–50 je Echo im eigenen Zug, starke Decks bis 75 % max HP des Helden; reaktiv bis 50 % pro Runde | gleich | gleich |

### 5.2 Rundenschätzung je Phase (rechnerisch)
**Warum keine Sim:** `bosssim.js` kämpft mit Startdecks, der Bot erreicht das Spätspiel nicht (Stand `balance_2026-12-08.md`: kein Sieg, Mauer Raum 10), und der Boss existiert noch nicht. Nach dem Einbau braucht es eine Sim mit vorgefertigten Spätspiel-Decks (Notiz 10).
**Annahme (Eichung):** `LB_AVG_TURNS` setzt Bosse in Akt 4 auf ≈ 10 Runden. Khepri in Raum 40 (2 Helden: 574 HP + 2 × 115 Shield ≈ 804) → Team-Schaden ≈ **40 pro Held und Runde**. Für 1/2/4 Helden 40/80/160. Effizienz-Abzüge durch Memory: P2 −10 %, P3 −18 %, P4 −20 % (nach dem Reset weniger Resistenzen, dafür Live-Lernen) (bei P4 dazu Unraveling Ø +12 %). Echoes werden zuerst getötet (sonst −75 % auf den Boss; am Lock 50 % zerspringen sie ohnehin), in P3 wird etwa die Hälfte der Shards gebrochen, jedes Echo wird einmal wiederbelebt (≈ ein Echo im Schnitt).

| Phase | 1 Held | 2 Helden | 4 Helden |
|---|---|---|---|
| 1 Watching Dark | ≈ 2 | ≈ 2 | ≈ 3 |
| 2 Reflections | ≈ 4 | ≈ 5 | ≈ 5,5 |
| 3 Shattered Memories | ≈ 3 | ≈ 4,5 | ≈ 5,5 |
| 4 Stares Back | ≈ 2,5 | ≈ 3 | ≈ 4 |
| **Gesamt** | **≈ 11** | **≈ 15** | **≈ 18** |
| Raum-40-Boss zum Vergleich | ≈ 7,5 | ≈ 10 | ≈ 13,5 |

→ etwa **1,35–1,5× so lang** wie ein Raum-40-Boss.

**Phase 2 neu bewertet (harte Echoes, × 0,7, Deckel 75/50 %):** Die Rundenzahl ändert sich kaum (Echo-HP gleich), aber der eingehende Schaden steigt deutlich und hängt jetzt stark davon ab, ob die Echoes vor ihrem ersten Zug fallen. Annahme Spätspiel-Held ≈ 100 max HP, Echo ≈ 35 Schaden pro Zug (starke Decks 50–75).
| | 1 Held | 2 Helden | 4 Helden |
|---|---|---|---|
| Echoes, Team-Schaden in Runde 1 | 40 vs. 54 HP (solo, kein Kreuzziel) | 80 vs. 2 × 54 | 160 vs. 4 × 54 |
| Echo-Züge bis alle tot (inkl. je 1 Wiederbelebung) | ≈ 1–2 | ≈ 1–2 | ≈ 2–3 |
| Schaden auf die Gruppe in Phase 2 (Ommathra + Echoes, vor Block) | ≈ 160–210 (Echo × 0,7) | ≈ 300–380 (Rev. 2: ≈ 300) | ≈ 650–800 (Rev. 2: ≈ 560) |
| Spitze auf einen Helden in einer Runde | ≈ 65–75 | ≈ 85 (Echo 35–50 + Ommathra ≈ 40) | ≈ 95 (Echo + Lance + Shatterglass) |
- Ergebnis: Phase 2 ist **≈ +15–40 % härter** als in Rev. 2 und die gefährlichste Phase; ein Echo eines Burst-Decks, das handeln darf, kann einen Helden zusammen mit Ommathra in einer Runde fast töten (Spitze ≈ 85–95 % bei 100 max HP). Lösbar, weil (1) die Helden immer zuerst handeln, (2) die Absicht als Kartenfächer genau zeigt, was kommt, (3) Block/Reinigen/Taunt gegen fast alles helfen.
- **Echo-HP nicht erhöhen.** Höhere HP würden die Echoes zwei Züge handeln lassen und die Phase kippen. Stellschrauben nach der Sim in dieser Reihenfolge: Faktor 0,7 → 0,6; aktiver Deckel 75 % → 60 %; Reflect nur bei 3+ Helden.
- 4 Helden am gefährlichsten (4 Echoes, Ommathra-Lance mit Pierce). Hard (6 Energie) verschärft das um ≈ +20 % Echo-Schaden.

### 5.3 Eskalation (Enrage) – Entscheidung: halbe Rate, durchgehend
- **Ist (alle Gegner):** +10 % Schaden je 3 Kampfrunden, aus `S.round`.
- **Ommathra (Nutzer-Entscheidung):** **+5 % je 3 Runden, durchgehend über den ganzen Kampf** (kein Reset pro Phase): `pct = 5 × floor((S.round − 1) / 3)`. Gilt auch für Echoes, Spiegel-Diener und Shards-Effekte (alles, was zu Ommathra gehört).
| Runden | 1–3 | 4–6 | 7–9 | 10–12 | 13–15 | 16–18 |
|---|---|---|---|---|---|---|
| Bonus | 0 % | +5 % | +10 % | +15 % | +20 % | +25 % |
- **Neu abgeschätzt (Runden aus 5.2):**
| | 1 Held (≈ 11 R.) | 2 Helden (≈ 15 R.) | 4 Helden (≈ 18 R.) |
|---|---|---|---|
| Ø Eskalation über den Kampf | ≈ +7 % | ≈ +10 % | ≈ +12 % |
| Eskalation in Phase 4 | ≈ +12–15 % | ≈ +17–20 % | ≈ +20–25 % |
| Größter Einzeltreffer (Basis 15) | ≈ 34 → 39 | ≈ 48 → 58 | ≈ 68 → 85 |
- Vergleich: Ein Raum-40-Boss mit voller Rate steht nach 10 Runden bei +30 % (Khepri F20 ≈ 82). Ommathras Spitzen bleiben darunter → weiterhin kein Oneshot-Boss.
- **Gesamtschaden auf die Gruppe (2 Helden, vor Block, Überschlag):** P1 ≈ 31/Runde, P2 ≈ 70–75 (Ommathra ≈ 40 + Echoes), P3 ≈ 48, P4 ≈ 55–60 steigend → über ≈ 15 Runden **≈ 870–950** (Raum-40-Khepri inkl. voller Eskalation ≈ 800 in ≈ 10 Runden): **≈ +10–20 % Gesamtschaden** bei etwa gleicher bis niedrigerer Spitze pro Runde. Die Grundwerte bleiben wie in 4 (keine weitere Anhebung nötig).
- 4 Helden tragen die höchste Eskalation (längster Kampf); deren Phase-4-Einzeltreffer ≈ 85 ist der höchste Wert des Kampfes. Falls zu hart: Abyssal Gaze für 4 Helden auf Basis 13.

⚠ **Auffälligkeiten:**
- **Ein-Quellen-Decks** (reines Poison/Thorns) leiden am stärksten, in Phase 4 jetzt besonders (Ticks liegen leicht zweimal hintereinander vorne → +25 % je Runde bis 75 % in 3–4 Runden). Entlastung: Reset in Phase 3 und gezieltes Abwechseln. Im Test beobachten; Stellschraube wäre Mindestwert der Fixation für DoT/Thorns 2 %.
- **Echoes mit Spätspiel-Decks** schwanken stark (Deck mit vielen schweren Angriffen vs. Block-Deck). Der 25-%-Deckel fängt Spitzen; nach dem Einbau Echo-Schaden je Subklasse loggen.
- ⚠ **Risiko Solo Phase 2 (Nutzer-Entscheidung „für alle gleich“):** Der Solo-Held (≈ 40 Schaden/Runde) tötet ein 54-HP-Echo meist **nicht** vor dessen erstem Zug; das Echo trifft mit 0,7 (≈ 28–50, Burst-Decks bis 75 % max HP) plus Ommathra (solo ≈ 15–25). Spitze ≈ 65–75 % der max HP in einer Runde, Reflect kann es einmal zurückholen, und solange es lebt, macht der Held Ommathra nur 25 % Schaden. **Schaffbar mit Block-/Reinigungs-Planung und einem Deck mit 2 Schadensrunden-Burst, aber deutlich die härteste Stelle des Solo-Runs.** Reflect gilt auch solo (Nutzer-Entscheidung). Falls Tests zu viele Solo-Tode zeigen, erst die allgemeinen Stellschrauben (Faktor 0,7 → 0,6, Obergrenze 75 % → 60 %) für alle gemeinsam prüfen.

---

## 6. Run-Sieg und Achievements

### 6.1 Regelung
- `runEnd` bekommt `d.won` (wie bisher) und **`d.fin`** (Boss besiegt). Leave nach Raum 40 oder End nach Raum 10–30: `won:true, fin:false`. Niederlage gegen den Endboss: `won:false, fin:false`.
- Alle „Run gewinnen“-Achievements prüfen künftig **`d.fin`**. Texte bleiben; Galerie-Fußzeile: „Winning a run means defeating Ommathra.“ (Name erst nach dem ersten Treffen sichtbar, vorher „the final foe“.)
- Bereits freigeschaltete bleiben, Zähler (Seasoned) zählen ab jetzt nur Final-Siege.
- Regel 21: Den Endboss gibt es auf allen Stufen inkl. Hard + Modifier → alles erreichbar.

### 6.2 Betroffene Achievements (17 + 1)
| Kategorie | IDs |
|---|---|
| General | `gen_runwin` Out of the Abyss, `gen_10runs` Seasoned, `gen_lean` Lean Machine, `gen_hoarder` Hoarder, `gen_fullhouse` Full House, `gen_solo` Lone Wolf, `gen_nofall` Nobody Left Behind |
| Difficulty | `diff_normal` Initiate, `diff_hard` No Mercy, `diff_hard3` Twisted Fate, `diff_everymod` Every Twist, `diff_5specs` Hardened Roster, `diff_allmods` All Twisted |
| Abyssal | `aby_win` Into the Deep, `aby_solo` Lone Abyss, `aby_nofall` Flawless Descent, `aby_four` Abyssal Fellowship, `aby_allspecs` Master of the Abyss |
| Subclasses | `sp_acolyte_2` Sound Mind |
Nicht betroffen: `gen_allbiomes`, `gen_allbosses`, `aby_bosses`, `diff_bossnofall` (Biom-Bosse aus `BIOMES`); der Endboss kommt **nicht** in `achListBiomeBosses`.

### 6.3 Neue Achievements (alle `hidden` bis zum ersten Treffen)
| ID | Kategorie | Name | Beschreibung (EN) | Symbol |
|---|---|---|---|---|
| `fin_normal` | bosses | **Eye to Eye** | Defeat Ommathra on Normal or higher. | Goldenes Auge mit dunklem Riss durchs Lid, violetter Grund |
| `fin_hard` | difficulty | **Unblinking** | Defeat Ommathra on Hard. | Offenes goldenes Auge, darüber kleine orange Flamme |
| `fin_abyssal` | abyssal | **The Abyss Remembers You** | Defeat Ommathra at ×2.5 or higher. | Violettes Auge mit geschlossenem Runenring, Tag „×2.5“ |
| `fin_never` | bosses | **Never Twice** | Defeat Ommathra without it learning anything from Fixation. | Auge, davor zwei gekreuzte, verschiedenfarbige Karten |
`fin_never`: messbar über `e.mem.L` ohne Eintrag mit `ph:4` (Lock-Lernen und Vergessen spielen keine Rolle). Teamleistung; mit DoT/Thorns in der Fixation schwerer für DoT-/Thorns-Decks, aber erreichbar (abwechseln, Ticks auslaufen lassen), auf Hard unverändert (Hard ändert die Fixation nicht).
- Optionales Zusatz-Achievement (nur Vorschlag, nicht beschlossen): **Clean Slate** – „Destroy every Memory Shard in Shattered Memories.“ Prüfung: in Phase 3 existierte mind. ein Kristall und alle wurden zerstört, bevor das Lock 25 % erreicht ist. Mit der neuen Regel (alle Resistenzen weg) ist das die stärkste Reset-Leistung; auf Hard erreichbar (Kristalle +25 % HP).

---

## 7. Leaderboard
- Neuer Kampftyp **`f`**: `LB_TYPE_MULT.f = 4.0` (Boss 2,5), Basis fest `lbBase(40)` = 380,8. `LB_AVG_TURNS.f = 15`.
- Sanctum of the Last Hope = Nicht-Kampf-Raum: ≈ **190**.
- **`LB_FINAL_BONUS = 1000`** nur bei Sieg (zusätzlich Win 500 + Clear 1000).

| Ereignis (Zeitfaktor 1) | Punkte |
|---|---|
| Biom-4-Boss | ≈ 952 |
| Endboss-Kampf | ≈ **1523** (Zeitfaktor 0,8–1,3: 1218–1980) |
| Final-Bonus | **1000** |
| Sanctum of the Last Hope | 190 |
| **Sieg gesamt** | ≈ **2713** (≈ 2,85× Biom-Boss, ≈ +25 % auf einen vollen Normal-Run) |
| **Niederlage** | +190 (Last Hope), −1500 (Win + Clear fallen weg), Todesabzüge |

---

## 8. Fortschritts-Rauten und Run-Recap

### 8.1 Fortschritts-Rauten (`#fightNo`)
Ist: 4 Gruppen à 10 Perlen (4×9 px), Boss-Raum = Raute 7×7, aktuelle Perle gold.

**Variante A (beschlossen): Coda nach dem Ende** – nach Gruppe IV 6 px Abstand, eigene Gruppe `.rp-fin`:
- **Sanctum of the Last Hope:** runde Perle 5×5, Weißgold `#ffe9a8`.
- **Endboss:** Raute 9×9 mit Lid-Strich und Punkt (Augen-Raute).
- **Verschleiert (vor dem Abstieg):** nur 1-px-Umriss `rgba(180,140,255,.18)`, Augen-Raute atmet (opacity .12 ↔ .24, 5 s). Tooltip „Beyond the last boss, something stirs.“
- **Nach „Descend Further“:** füllt sich in 0,8 s (Perle gold-weiß, Raute violett `#5a2a9a` mit goldenem Punkt); aktuell: Glühen wie `.now`, Raute pulsiert (scale 1 → 1,08, 2,4 s).
- **Erledigt:** Perle `#a8884a`, Raute gold `#d8a83a` mit dunklem Augenschlitz.
- **Leave / Run vorher beendet / vorher verloren:** bleibt verschleiert, Raute mit geschlossenem Lid, keine Animation; Tooltip „The abyss watched you leave.“ (bei Niederlage vorher: kein Tooltip-Satz).
- **Niederlage im Endkampf:** Raute violett mit dunkelrotem Rand.
- Leisten-Tooltip: „Run progress: Sanctum of the Last Hope“ / „Run progress: Final boss“.

**Variante B:** beide direkt an Gruppe IV angehängt (2 px) – liest sich als Fortsetzung, weniger als Bonus erkennbar.
**Variante C:** kleines halb geschlossenes Auge schwebt über der Boss-Raute IV und öffnet sich nach dem Abstieg; Last Hope als goldener Punkt dazwischen – sehr unterschwellig, schwer lesbar.

**Bild (Variante A):** Höhe ≤ 12 px; Raute 9×9, 45°, Kontur 1 px `#0e0414`; Lid-Strich 5×1 px `#ffcf5a`, Punkt 1,5 px (nicht mitgedreht); Perle 5 px `#ffe9a8` mit 1 px Kontur; nur ein 1-px-Lichtpunkt als Glanz. Nur transform/opacity.

### 8.2 Run-Recap (Reiseleiste)
- Fünfter, schmaler Block `.rc-bio.fin` nach I–IV: kleine Zelle (Sanctum of the Last Hope) + große Boss-Zelle; Beschriftung Augen-Glyphe + „The Abyss“ (nach dem Treffen).
- **Nicht erreicht/Leave:** leere Sockel, Endboss-Sockel mit eingeprägtem geschlossenem Auge, gedimmt; bei Leave Tooltip „You left before the final descent.“
- **Sanctum of the Last Hope besucht:** goldene Perle, Tooltip „Sanctum of the Last Hope: upgraded, removed, shopped.“ (nur genutzte Teile nennen).
- **Sieg:** Mini-Porträt (Phase-4-Optik, Auge geschlossen) + Krone, Tooltip „Ommathra, It That Remembers. Defeated in N turns.“.
- **Niederlage:** Totenkopf, Tooltip „Fell to Ommathra, Phase N“; Kopf „Defeat“ (siehe 1.4).
- Untertitel: Final-Sieg „The abyss falls silent. Ommathra is defeated!“; Leave wie bisher; Niederlage „The heroes cleared every biome, but fell to Ommathra in the deep.“
- „Rooms“-Kachel: `40 / 40 +2` nach dem Abstieg.

---

## 9. Optik und Animationen (grafiker)
**Stil:** flach, kräftige Farben, dunkle Kontur (`#0e0414`, 2–3 px), sehr dezenter Glanz. Qualität wie Helden-Avatare. **Kein Gesicht** (Auge in einer Masse) → Nasenregel entfällt; Echoes = getönte Helden-Avatare (Gesichter unverändert), Laternen-Händlerin siehe 1.3.
**Palette:** Iris `#ffcf5a` → `#d89a2a`, Pupille `#0e0414`, Lider `#2a1238`/`#22102e`, Masse `#3a1a5a`/`#14061e`, Gedächtnis-Türkis `#6ae8e0`, Runen `#ffe9a8`. Größe wie Gearheart, Mittelpunkt = Auge.

### Phase 1 – The Watching Dark
Tropfenförmige violette Masse, unten 5–6 schwebende Tentakel-Schleier. Mittig riesiges Auge, **Lider zu 2/3 geschlossen**, Wimpern als dornige schwarze Stränge. 6 dunkle Steinsplitter im Halbkreis. Über dem Auge ein leerer **Runenring mit 8 Kerben**; jede gelernte Quelle füllt eine Kerbe (1/2/3 Striche je 25/50/75 %).
Idle: Atmen (scale Y 1 ↔ 1,03, 3,5 s), Lid-Spalt pulsiert minimal, Pupille folgt dem `watched`-Helden, Blinzeln alle 6–9 s.

### Phase 2 – Reflections
Auge **ganz offen**, silberner Spiegelring in der Iris; aus der Masse wachsen 3–4 schwarze **Spiegelscherben** wie ein Kragen, darin verzerrte Reflexe.
**Echoes:** Helden-Avatar **gespiegelt** (schaut nach rechts), Schwarz-Violett getönt, 60 % Deckkraft auf Türkis-Kontur, goldene Augen, feine Glasrisse. Über jedem Echo der **Karten-Fächer** der Absicht (2–5 Mini-Kartenbilder, leicht aufgefächert, dunkler Glasrahmen statt Kartenfarbe-Rand, damit klar „gespiegelt“).
**Echo-Hover (Bild):** neben dem Echo zur Helden-Seite eine leicht gefächerte Reihe von 2–5 **normalen Spielkarten** (unveränderter Karten-Renderer, Kartenbilder des Helden), ohne Glasrahmen und ohne Warnsymbole, dahinter ein ganz schwacher dunkler Schatten zur Abhebung vom Hintergrund. Unter jeder Karte eine kleine Ziffer (Reihenfolge). Power-Karten mit der normalen Zeile „Once per fight“. Einblenden 150 ms (opacity + 4 px nach oben), Ausblenden 100 ms. Nur der kleine Fächer über dem Echo bleibt im Spiegel-Stil (dunkler Glasrahmen); die große Hover-Ansicht zeigt echte Karten.
Idle: Scherben drehen ±4°, Echoes flackern (opacity .85 ↔ 1).
Echo-Karte spielen: Kartenbild löst sich aus dem Fächer, dreht sich einmal, zerspringt am Ziel in Glas; Angriff in dunkler Spiegel-Version der Helden-Animation, falls vorhanden.

### Phase 3 – Shattered Memories
Scherben weg; **türkiser Riss** quer durch die Iris; Runenring aufgebrochen, Kerben-Lichter lösen sich als Shards.
**Memory Shard:** sechseckiger Kristall (Türkis → Violett `#8a5ad8`, dunkle Kontur), einer pro Held, mit kleinem Farbpunkt/Porträt-Wappen des Helden am Sockel; innen ein kleiner Ring aus den Symbolen aller gespeicherten Quellen (Kartenbilder 14×14 bzw. DoT-/Thorns-Symbole, max. 4, sonst „+N“); dünner Faden zum Boss-Auge.
Idle: Boss pulsiert im Takt der Shards, Lichtpunkte wandern die Fäden entlang (Recollection).

### Phase 4 – The Abyss Stares Back
Lider **reißen auf** zu einem gezackten Rand (Schlund-Portal). Iris weißgold (`#fff2c0`), Pupille als wachsendes **schwarzes Loch** mit violettem Ring. Tentakel peitschen, Partikel werden ins Zentrum gezogen. Unraveling: je Stapel mehr lose Fäden am Rand, Pupille etwas größer (6 Stufen).

### Animationsliste
| Animation | Beschreibung |
|---|---|
| Intro | Schwarz, ein Auge öffnet sich langsam (Bewegung wie Menü-Auge), Masse formt sich, dann Banner. Tiefer Atem + Glasklang. |
| Einzel (Stare, Gaze) | Lid verengt sich, goldener Strahl zum Ziel (0,4 s), Lichtring am Ziel. |
| Multi (Shard Storm) | Kristallsplitter in zwei Wellen auf alle Helden. |
| Area | Grasping: Schatten-Tentakel unter allen Helden. Shatterglass: Glasregen. Singularity: dunkle Ringwelle nach innen (Sog). |
| Pierce | Mirror Lance: Glaslanze durch die Reihe. Undertow: violette Welle zieht den vordersten Helden kurz nach vorn. |
| Block/Recall/Slow Blink | Lider schließen langsam, dunkler Schleier um die Masse. |
| Watched/Fixated | Goldfaden vom Auge zum Helden, Statussymbol. |
| **Lernen** | Kurz Zeitlupe: Kartenbild/Quellensymbol steigt vom Helden auf, wird am Goldfaden ins Auge gezogen, brennt sich als Kerbe in den Runenring (Gold, dann Türkis). Phase 4 (+25 %): bestehende Kerbe bekommt einen weiteren Strich. ≤ 0,9 s je Held, Helden nacheinander, gesamt ≤ 2,5 s. Klang: Glockenschlag + Federkratzen. |
| Vergessen | Kristall zerspringt, **alle** Lichtpunkte darin fliegen zum Helden zurück, alle Kerben dieses Helden im Runenring erlöschen gleichzeitig. Heller Glasbruch + warmer Ton. |
| Echo erscheint/stirbt/kehrt zurück | Glasfläche vor dem Helden, Abbild tritt heraus / zerspringt / setzt sich aus Scherben wieder zusammen. |
| Phase 1→2 | Kettenbruch, Auge reißt auf, Scherben-Kragen wächst. |
| Phase 2→3 | Echoes + Scherben zerspringen, Riss durch die Iris, Shards lösen sich. |
| Phase 3→4 | Kein Lernen-Effekt. Übrige Kristalle werden eingesaugt (ihre Kerben bleiben hell), Lider reißen auf, Hintergrund dunkelt, Partikel-Sog startet. |
| **Tod** | Sog stoppt, Pupille schrumpft auf einen Punkt, letztes langsames Lidschließen, Masse fällt in einen Lichtpunkt, Stille, weißer Blitz; Runen fliegen als Glühwürmchen zu den Helden. Klang: rückwärts Einatmen, Glas-Chime, Stille. **Danach (Nutzer 10.12.):** Einblendung „The abyss falls silent.“, dann ein **langsamer Blackout** (ca. 2,5–3,5 s, sanftes Abdunkeln über alles, Ton blendet mit aus) direkt in den Run-Zusammenfassungs-Screen (Recap), der aus dem Schwarz eingeblendet wird. Kein normaler schneller Siegeswechsel. |
| Hintergrund „The Deep“ | Schwarz-violette Leere, schwebende Trümmer aller Biome; Phase 4: Trümmer driften ins Zentrum. |

**Statussymbole (19×18, Regel 11b):** `memory` Auge + Runenring, `remembered` geschlossenes Auge mit Goldfaden, `gaze` Auge mit Fadenkreuz, `watched` goldene Ziel-Rune, `reflection` Spiegelscherbe, `shard` Kristall, `fixated` Auge mit Mini-Karte, `unraveling` aufgerebelter Knoten. Boss-Status Unremovable; `watched`/`fixated`/`remembered` sind Mechanik-Marker, keine Debuffs.

**Weitere Bilder:** Szenen für die 5 Biom-Abstimmungen (1.1), Szene Raum 40 (1.2), Szene Sanctum of the Last Hope + 4 Stationskarten (1.3), Optionskarten Go Deeper / End the Run / Leave the Abyss / Descend Further, Rauten (8.1).

---

## 10. Notiz für den Umsetzer
- **Nichts eingebaut.** Reihenfolge: (1) Abstimmung im Event-Stil (1.1, gilt sofort auch ohne Endboss) → (2) Raum-40-Abstimmung + Sanctum of the Last Hope → (3) Boss-Mechanik mit Platzhalterbild → (4) Balance → (5) Grafik → (6) Achievements/LB/Recap/Rauten.
- `showDeeperChoice` auf Event-Bausteine umstellen (Szenenbild je `BIOMES[S.biome].boss`, Optionskarten, `evoptfx`, `cbVotePips`); Aktion `deeper` und `S.deeperVote` bleiben, Regel „endet nur einstimmig“ bleibt für Raum 10–30. Raum 40: neuer Zweig in `victory()` statt `runWon()`, Abstimmung mit `caution`-Gleichstand.
- Raumzählung: `ROOMS_PER_RUN` bleibt 40; Zustand `S.fin = {stage:'vote'|'hope'|'boss'|'won'|'lost'|'left'}` statt `S.room` 41/42; Boss-mult fest 2,2.
- Sanctum of the Last Hope: bestehende Fenster wiederverwenden (`showShop`, Upgrade-/Remove-Auswahl vom Lagerfeuer, Gem-Fuse/Sockel); Ready-Logik je Held wie bei `S.post`.
- HP-Locks `[75, 50, 25]`, Shield-Anteil je Boss parametrisieren (heute fest 0,2 in Tooltip und Vergabe).
- Memory-Zählung: `dealDamage` (Boss-Körper), DoT-Tick (`dotBy`), Thorns/Cover/Fallen/Diener, `fx:` über `histBegin`-Label.
- Echoes: Spiegelstapel + Absicht in `rollIntent` mit `rng()`; Filter für nicht spiegelbare Karten als Tabelle (Kartenfelder: draw, energy, summon, trap, cover, taunt, Ressourcen-Felder); Mini-Kartenfächer als Absichts-Element.
- **Affix-Symbol nach rechts (Rauten Variante A):** Position setzt `place()` in `ev2/c30/affixused.js` (`GAP = 20`, links = Ende der linken HUD-Gruppe `#hud > div:first-child`, die `#fightNo` enthält; begrenzt durch `.hudR`). Durch die Coda wird die linke Gruppe ≈ 30 px breiter → das Affix rückt über `place()` automatisch mit; `GAP` ggf. auf 24 erhöhen. Alle Animationen lesen die Position zur Laufzeit über `getBoundingClientRect` des `#biomeLbl .bl-affix` und folgen damit: `afxIc`/`afxPulse`/`afxFly` und `gxAffixFlash` (Quelle `ev2/affix.py`, `ev2/fx4.py`, `ev2/fxtone.py`), Steam-Vents-Badge `ventGauge` (`ev2/c30/citadel_affix.js`, Kind-Element des Affix), Graufärbung „used“ (`ev2/c30/affixused.js`). Trotzdem prüfen: CSS `#biomeLbl.biomeLbl{left:50%;transform:translateX(-50%)}` (Startwert vor `place()`, kurzer Sprung beim Laden), laufende `afxFly`-Orbs während eines Resize. Test: alle 5 Biom-Affixe auslösen, Screenshot vorher/nachher mit 4 Helden und schmalem Fenster.
- Helden-Seite neu nötig (bisher nur für Gegner vorhanden): Ice/Frozen auf Helden (Zug aussetzen, `freezeCD`-Gegenstück, Koop: Held wird im Zug übersprungen, Ready-Logik beachten), Mark, Deserves a Beating, Dream/Nightmare, Shutdown-Buffunterdrückung; je Statussymbol + Debuff-Animation (Regel 12).
- Eskalation: in `enrage.js` für `b_ommathra` und alles, was zu ihm gehört (Echoes, Spiegel-Diener), halbe Rate: `5 × floor((S.round − 1) / 3)`.
- Speichern/Fortsetzen (`C3SV`): Abstimmung, Sanctum of the Last Hope und Endkampf fortsetzbar; `c3SaveDrop` erst beim echten Run-Ende.
- Leaderboard: `lbscore.js` + `tools/lb_sync.py` → Worker; Typ `f`, `fin`-Flag, Verlust-Fall prüfen.
- Achievements: `achRunEnd(won, fin)`, 18 IDs aus 6.2 umstellen; neue nur nach Zustimmung (Regel 21).
- Sim: `bosssim.js` um vorgefertigte Spätspiel-Decks (z. B. Deck-Schnappschüsse aus echten Runs, Raum 40) erweitern; Ziel je 1/2/4 Helden: Runden wie 5.2 ±20 %, Siegquote deutlich unter dem Raum-40-Boss, kein Einzeltreffer > 40 % Helden-max-HP.
- Nach Einbau: `gegnerliste.md` neu (Regel 15), Koop-Test mit 4 Clients (Abstimmung, Echo-Absichten gleich, Memory gleich nach Rejoin), Bilder je Phase zur Freigabe (Regel 17b).

---

## 11. Offene Fragen an den Nutzer
Keine. Alle Fragen sind entschieden (Abschnitt „Entschieden“, Punkte 1–22).

## 12. Einbau-Reihenfolge (Arbeitspakete)
Größen: S ≈ bis ½ Tag, M ≈ 1 Tag, L ≈ 2–3 Tage, XL ≈ 4+ Tage (Agenten-Arbeit inkl. Test). Pfeil = hängt ab von.

| # | Paket | Wer | Abhängig von | Größe | Inhalt |
|---|---|---|---|---|---|
| 1 | Boss-Abstimmung im Event-Stil | umsetzer + grafiker | – | M | `showDeeperChoice` auf Event-Bausteine (1.1), 5 Biom-Szenen + 2 Optionskarten, `evoptfx`, `cbVotePips`. Liefert sofort Nutzen, auch ohne Endboss. |
| 2 | Run-Zustand `S.fin`, Raum-40-Abstimmung, Speichern | umsetzer | 1 | M | Zweig in `victory()`, einstimmige Regel, `C3SV`-Fortsetzen, Niederlage = Loss (1.4), `runWon`/`runLost` mit `fin`. |
| 3 | Sanctum of the Last Hope | umsetzer + grafiker | 2 | L | Stationen-Bildschirm (Upgrade, Remove, Shop, Gem-Fenster), Ready je Held, Szene + Händlerin + Stationskarten, Raum-40-Szene (1.2). |
| 4 | Ommathra-Grundgerüst | umsetzer | 2 | L | Boss-Eintrag, HP/mult 2,2, Locks 75/50/25 mit 5 % Shield (Parameter je Boss), Phasen-Hooks, Absichten P1/P3/P4 ohne Echoes, Eskalation halb, Platzhalterbild. |
| 5 | Memory-System | umsetzer | 4 | XL | Quellen-Zählung (Karten, DoT `dotBy`, Thorns, Diener, Cover, Fallen, `fx:`), Lock-Lernen mit Zweitbester, Fixation-Fenster, Stapelung 25/50/75, Kristalle = Reset je Held, Status `memory`/`remembered`/`fixated`, Augen-Siegel auf Handkarten. Koop-Test. |
| 6 | Helden-Debuffs für Echoes | umsetzer + grafiker | 4 | L | Ice/Frozen auf Helden (Zug aussetzen), Mark, Deserves a Beating, Dream/Nightmare, Shutdown-Unterdrückung; Statussymbole (Regel 11b) + `DBF_FX`/`DBF_COL`/Klang. |
| 7 | Echoes (Phase 2) | umsetzer | 4, 6 | XL | Spiegelstapel, Kartenwahl mit Budget-Planung, Zielumkehr, Werte × 0,7, unsichtbare Obergrenzen, Ressourcen-Zähler + Passiven je Subklasse (Tabelle), Spiegel-Diener (Tidecaller), Reflect, 75 %-Reduktion, Tod am Lock 50 %. Größtes Paket; Subklassen-Tabelle in Teilen abarbeiten (Knight/Mage, Ranger/Assassin, Brawler/Eldritch, Singer). |
| 8 | Echo-Hover + Absichts-Fächer | umsetzer | 7 | M | `makeCard`-Ansicht mit umgerechneten Werten/Zielen, Reihenfolge-Ziffern, „Once per fight“, Mini-Fächer über dem Echo. |
| 9 | Ommathra-Grafik + Animationen | grafiker | 4 (Platzhalter ersetzen) | XL | 4 Phasen-Bilder, Echo-Tönung, Kristalle, Statussymbole, Lern-/Vergessen-Animation, Phasenwechsel, Tod, Hintergrund „The Deep“, Intro. Freigabe je Phase (Regel 17b). Parallel zu 5–8. |
| 10 | Rauten (Variante A) + Affix-Verschiebung | umsetzer + grafiker | 2 | S | `.rp-fin` in `updateRoomLabel`, Zustände; Affix-Symbol nach rechts (Notiz 10). |
| 11 | Recap, Leaderboard, Achievements | umsetzer | 2, 5 | M | Recap-Block „The Abyss“, `lbscore.js` Typ `f` + Bonus + Loss-Regel + Worker-Sync, `d.fin` für 18 Achievements, 4 neue Achievements (hidden), Menü-Auge mit Narbe (Bild vom grafiker). |
| 12 | Balance + Koop-Test | tester | 5, 7, 8 | L | `bosssim.js` mit Spätspiel-Deck-Schnappschüssen (1/2/4 Helden, Normal/Hard, Abyssal-Mods), Ziele aus 5.2/5.3; 4-Client-Koop-Test (Abstimmung, Echo-Absichten identisch, Memory nach Rejoin). |
| 13 | Doku | doku | 11, 12 | S | `gegnerliste.md` neu (Regel 15), `events-uebersicht.md` (Abstimmungs-Szenen), Stand-Doku, Checklisten-Zeilen „Boss-Abstimmungs-Szene“ (Biom) und „Endboss-Echo“ (Subklasse). |

Kritischer Pfad: 2 → 4 → 5 → 7 → 8 → 12. Grafik (9) und Sanctum (3) laufen parallel. Vor Paket 7 dem Nutzer ein frühes Echo-Beispiel (2–3 Subklassen) mit Bild zeigen.
